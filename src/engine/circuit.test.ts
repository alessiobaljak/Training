import { describe, expect, it } from 'vitest';
import { CIRCUIT_SESSIONS } from '../data/circuit.ts';
import {
  RAMP_MAX_SEC,
  RAMP_MIN_SEC,
  WARMUP_TO_WORK_SEC,
  blockRestSeconds,
  buildGuidedPlan,
  clockOffsets,
  estimatedSeconds,
  etichettaTenuta,
  tenutaDichiarata,
  tenutaMollata,
  isAutoComplete,
  minWorkSeconds,
  stepSeconds,
  workStepCount,
} from './circuit.ts';
import type { GuidedRestStep, GuidedStep } from './circuit.ts';
import type { ProgramBlock, RestPrescription } from '../types/index.ts';

const SUPERSET: RestPrescription = {
  kind: 'superset',
  transitionMinSec: 30,
  transitionMaxSec: 30,
  roundRestSec: 45,
  blockRestSec: 90,
};

const blocco = (patch: Partial<ProgramBlock> = {}): ProgramBlock => ({
  code: 'A1',
  group: 'A',
  pairing: 'superset',
  exercise: 'push-up',
  sets: 3,
  prescription: { kind: 'reps', min: 8, max: 12 },
  reference: 'prova',
  tut: '3-0-1-0',
  rir: '1-2',
  rest: SUPERSET,
  perSide: false,
  ...patch,
});

describe('minWorkSeconds — la durata minima di una serie', () => {
  it('la ricava dal tempo prescritto e dal minimo del range', () => {
    /* 3-0-1-0 sono 4 secondi a ripetizione, per 8 ripetizioni: 32. */
    expect(minWorkSeconds(blocco())).toBe(32);
  });

  it('la raddoppia sugli esercizi per lato', () => {
    /* Il passo copre tutti e due i lati: la serie dura il doppio. */
    expect(minWorkSeconds(blocco({ perSide: true }))).toBe(64);
  });

  it('preferisce il valore dichiarato dalla scheda, e non lo raddoppia', () => {
    expect(minWorkSeconds(blocco({ workSeconds: 30 }))).toBe(30);
    /*
     * Un `workSeconds` dichiarato è il tempo dell'intera stazione, lati
     * compresi: è come la colonna «lavoro» della scheda scrive i suoi numeri
     * («bulgaro 8-10 per gamba, ~100"» sono cinquanta secondi per gamba).
     *
     * Prima questa riga si aspettava 60 e il codice obbediva: il player
     * chiedeva 200 secondi di countdown sul bulgaro e l'orologio della seduta
     * sforava di otto minuti su quaranta. Il test confermava il raddoppio
     * perché era stato scritto guardando il codice invece della scheda.
     */
    expect(minWorkSeconds(blocco({ workSeconds: 30, perSide: true }))).toBe(30);
  });

  it('segue la lateralità del gradino eseguito, non solo quella del blocco', () => {
    /*
     * La scala `hip-thrust` è `[false, false, true, true, true, true]`: chi
     * sale al gradino 3 fa un esercizio monopodalico dentro un blocco che si
     * dichiara bilaterale, e la stazione dura il doppio.
     *
     * Prima il `perSide` eseguito arrivava qui sovrascrivendo quello del
     * blocco, e con un `workSeconds` dichiarato — che hanno tutti e 52 i
     * blocchi — non aveva nessun effetto: il countdown restava 85 secondi su
     * 170 di lavoro vero. L'atleta leggeva «almeno 85"» e si fermava a metà
     * della seconda gamba con il tempo rispettato.
     */
    const bilaterale = blocco({ workSeconds: 85, perSide: false });
    expect(minWorkSeconds(bilaterale, undefined, false)).toBe(85);
    expect(minWorkSeconds(bilaterale, undefined, true)).toBe(170);

    /* E nel verso opposto: un blocco per lato eseguito a due arti dimezza. */
    const perLato = blocco({ workSeconds: 100, perSide: true });
    expect(minWorkSeconds(perLato, undefined, true)).toBe(100);
    expect(minWorkSeconds(perLato, undefined, false)).toBe(50);
  });

  it('usa il minimo del range sulle stazioni a tempo', () => {
    const stazione = blocco({
      exercise: 'hollow-hold',
      prescription: { kind: 'seconds', min: 30, max: 45 },
      tut: 'isometrico',
    });
    expect(minWorkSeconds(stazione)).toBe(30);
  });

  it('restituisce zero quando non è calcolabile, e allora il player cronometra', () => {
    /*
     * «controllato» non è un numero, e un massimale a cedimento non ha un
     * minimo: in questi casi non c'è nessun tempo da rispettare, si tiene
     * finché si tiene. Lo zero è il segnale che il player deve mostrare un
     * cronometro in salita invece di un conto alla rovescia.
     */
    expect(minWorkSeconds(blocco({ tut: 'controllato' }))).toBe(0);
    expect(
      minWorkSeconds(blocco({ exercise: 'dead-hang', prescription: { kind: 'max' }, tut: 'isometrico' })),
    ).toBe(0);
  });
});

describe('blockRestSeconds — la pausa dopo l’ultimo giro', () => {
  it('preferisce la pausa di blocco al recupero di giro', () => {
    expect(blockRestSeconds(blocco())).toBe(90);
  });

  it('ricade sul recupero di giro quando la pausa di blocco non è dichiarata', () => {
    const senza: RestPrescription = {
      kind: 'superset',
      transitionMinSec: 15,
      transitionMaxSec: 20,
      roundRestSec: 90,
    };
    expect(blockRestSeconds(blocco({ rest: senza }))).toBe(90);
  });

  it('su una stazione isolata è il recupero tra le serie', () => {
    expect(blockRestSeconds(blocco({ rest: { kind: 'straight', restSec: 30 } }))).toBe(30);
  });
});

describe('buildGuidedPlan — la sequenza della seduta', () => {
  const seduta = CIRCUIT_SESSIONS[0];
  if (seduta === undefined) throw new Error('Nessuna seduta a circuito.');
  const plan = buildGuidedPlan(seduta, 1);

  it('comincia dal riscaldamento e finisce con una serie', () => {
    expect(plan[0]?.kind).toBe('warmup');
    expect(plan.at(-1)?.kind).toBe('work');
  });

  it('non mette mai due recuperi di fila', () => {
    for (let i = 0; i < plan.length - 1; i += 1) {
      const uno = plan[i];
      const due = plan[i + 1];
      expect(uno?.kind === 'rest' && due?.kind === 'rest', `passi ${String(i)}-${String(i + 1)}`).toBe(
        false,
      );
    }
  });

  it('separa il riscaldamento dal lavoro con la pausa dichiarata', () => {
    /* `findLastIndex` non c'è nella libreria di destinazione: si cerca a ritroso. */
    let ultimoRiscaldamento = -1;
    for (let i = plan.length - 1; i >= 0; i -= 1) {
      if (plan[i]?.kind === 'warmup') {
        ultimoRiscaldamento = i;
        break;
      }
    }
    const dopo = plan[ultimoRiscaldamento + 1];
    expect(dopo?.kind).toBe('rest');
    if (dopo?.kind === 'rest') {
      expect(dopo.seconds).toBe(WARMUP_TO_WORK_SEC);
      expect(dopo.tier).toBe('blocco');
    }
  });

  it('usa la pausa di blocco quando cambia gruppo, non il recupero di giro', () => {
    /*
     * È la ragione per cui questo piano esiste invece di usare direttamente
     * `buildSessionPlan`: quello conosce transizione e recupero di giro, non
     * la pausa tra due tri-set, che è il doppio.
     */
    const lavori = plan.filter((step): step is Extract<GuidedStep, { kind: 'work' }> => step.kind === 'work');
    const indiceA3 = plan.findIndex(
      (step) => step.kind === 'work' && step.blockCode === 'A3' && step.step.setIndex === 3,
    );
    const dopo = plan[indiceA3 + 1];
    expect(dopo?.kind).toBe('rest');
    if (dopo?.kind === 'rest') {
      expect(dopo.tier).toBe('blocco');
      expect(dopo.seconds).toBe(90);
    }
    expect(lavori.length).toBeGreaterThan(0);
  });

  it('la pausa di blocco nomina il blocco che finisce e quello che comincia', () => {
    /*
     * Dopo nove serie del Tri-set A compariva il pull-over al TRX senza che
     * niente avesse detto che un blocco era finito e ne cominciava un altro:
     * a dieci minuti dall'inizio, un esercizio che non ti aspetti sembra
     * un'app che ti ha cambiato la scheda.
     *
     * Il test esiste perché la prima volta la correzione non è entrata nel
     * file — una sostituzione di stringa che non ha trovato il suo bersaglio
     * e non ha detto niente — e il typecheck è passato lo stesso, perché non
     * era cambiato nulla. Un testo si verifica leggendolo, non scrivendolo.
     */
    const pause = plan.filter(
      (step): step is Extract<GuidedStep, { kind: 'rest' }> =>
        step.kind === 'rest' && step.tier === 'blocco',
    );
    /* La prima è quella tra riscaldamento e lavoro: le altre separano blocchi. */
    const traBlocchi = pause.slice(1);
    expect(traBlocchi.length).toBeGreaterThan(0);
    for (const pausa of traBlocchi) {
      expect(pausa.hint, pausa.hint).toMatch(/^(Tri-set|Coppia|Blocco|Finitura)/);
      expect(pausa.hint, pausa.hint).toContain(' finito, ora ');
    }
  });

  it('20.2 · fra un giro e l’altro della finitura c’è la transizione, non un recupero (R20)', () => {
    /*
     * La finitura è una catena continua: 15" per spostarsi tra le stazioni,
     * anche quando ricomincia il giro. Prima fra l'ultima stazione e la prima
     * non c'era nessun passo: posare il kettlebell e ripartire nello stesso
     * istante. Un recupero di giro («Qui recuperi davvero») annullerebbe lo
     * scopo del blocco; una transizione no.
     */
    const dopo = dopoIlPrimoGiro(plan);
    expect(dopo.rest).toMatchObject({
      kind: 'rest',
      tier: 'transizione',
      seconds: 15,
      maxSeconds: 15,
      hint: 'Giro 1 finito. Posa l’attrezzo e prepara la prima stazione.',
    });
    expect(dopo.poi).toMatchObject({ kind: 'work', group: 'F' });
    expect(dopo.poi?.kind === 'work' ? dopo.poi.step.setIndex : null).toBe(2);
  });

  it('apre il giro di prova in un passo per ogni esercizio del blocco', () => {
    const riscaldamenti = plan.filter(
      (step): step is Extract<GuidedStep, { kind: 'warmup' }> => step.kind === 'warmup',
    );
    const rampa = riscaldamenti.filter((step) => step.inRamp);
    const blocchiA = seduta.blocks.filter((block) => block.group === 'A');
    expect(rampa).toHaveLength(blocchiA.length);
    /* Ogni passo nomina il suo esercizio: è la consegna che prima mancava. */
    expect(rampa.map((step) => step.exercise)).toEqual(blocchiA.map((block) => block.exercise));
    for (const passo of rampa) {
      expect(passo.workSeconds).toBeGreaterThanOrEqual(RAMP_MIN_SEC);
      expect(passo.workSeconds).toBeLessThanOrEqual(RAMP_MAX_SEC);
      expect(passo.reps, passo.label).not.toBeNull();
    }
  });

  it('non mette recuperi dentro il giro di prova', () => {
    /* È un giro: tra una stazione e l'altra non ci si ferma. */
    for (let i = 0; i < plan.length - 2; i += 1) {
      const uno = plan[i];
      const due = plan[i + 1];
      if (uno?.kind !== 'warmup' || !uno.inRamp) continue;
      const prossimoRiscaldamento = plan[i + 1];
      if (prossimoRiscaldamento?.kind === 'warmup' && prossimoRiscaldamento.inRamp) {
        expect(due?.kind, `passo ${String(i)}`).not.toBe('rest');
      }
    }
  });

  it('conta le serie di lavoro senza il riscaldamento', () => {
    const serieDaScheda = seduta.blocks.reduce((somma, block) => somma + block.sets, 0);
    expect(workStepCount(plan)).toBe(serieDaScheda);
  });

  it('dà a ogni passo un identificativo diverso', () => {
    expect(new Set(plan.map((step) => step.id)).size).toBe(plan.length);
  });
});

/**
 * Il passo dopo l'ultima stazione del primo giro della finitura, e quello
 * dopo ancora. L'ultima stazione si cerca per posizione, non per codice: la
 * finitura ne ha quattro, e cercare «F4» a mano voleva dire che il test
 * passava anche quando il blocco cambiava numero di stazioni.
 */
function dopoIlPrimoGiro(plan: readonly GuidedStep[]): { rest: GuidedStep | undefined; poi: GuidedStep | undefined } {
  const primoGiro = plan
    .map((step, i) => ({ step, i }))
    .filter(({ step }) => step.kind === 'work' && step.group === 'F' && step.step.setIndex === 1);
  const ultimo = primoGiro.at(-1);
  if (primoGiro.length < 2 || ultimo === undefined) throw new Error('Finitura senza un primo giro.');
  return { rest: plan[ultimo.i + 1], poi: plan[ultimo.i + 2] };
}

describe('R20 · la transizione fra i giri della finitura (B10)', () => {
  const settimanaPiena = CIRCUIT_SESSIONS.map((sessione) => buildGuidedPlan(sessione, 1));

  it('20.1 · a settimana piena e bonus zero ogni seduta cresce di 15″', () => {
    /* La Seduta 3 ha in più la verticale (T-42): 2.178 + 185 = 2.363. */
    expect(settimanaPiena.map((plan) => estimatedSeconds(plan))).toEqual([2320, 2215, 2363, 2383]);
  });

  it('20.2 e 20.3 · lo stesso passo, con lo stesso testo, in tutti e quattro i circuiti', () => {
    for (const [i, plan] of settimanaPiena.entries()) {
      const id = CIRCUIT_SESSIONS[i]?.id ?? String(i);
      const dopo = dopoIlPrimoGiro(plan);
      expect(dopo.rest, id).toMatchObject({
        kind: 'rest',
        tier: 'transizione',
        seconds: 15,
        hint: 'Giro 1 finito. Posa l’attrezzo e prepara la prima stazione.',
      });
      expect(dopo.rest?.kind === 'rest' ? dopo.rest.nextLabel : '', id).toMatch(/giro 2 di 2/);
      expect(dopo.poi?.kind === 'work' ? dopo.poi.step.setIndex : null, id).toBe(2);
    }
  });

  it('20.4 · in scarico la finitura ha un giro solo: nessun passo nuovo, durata invariata', () => {
    const scarico = CIRCUIT_SESSIONS.map((sessione) => buildGuidedPlan(sessione, 6));
    /* In scarico H1 ha una serie: polsi 20″ + 10″, una tenuta da 25″, 45″ prima del Tri-set A. */
    expect(scarico.map((plan) => estimatedSeconds(plan))).toEqual([1635, 1565, 1643, 1678]);
    for (const plan of scarico) {
      expect(plan.some((step) => step.kind === 'rest' && step.hint.startsWith('Giro '))).toBe(false);
    }
  });

  it('20.5 · fra due stazioni diverse c’è sempre un passo di almeno 15″, salvo verso la decompressione', () => {
    for (const sessione of CIRCUIT_SESSIONS) {
      for (const week of [1, 6]) {
        const plan = buildGuidedPlan(sessione, week);
        const lavori = plan
          .map((step, i) => ({ step, i }))
          .filter((x): x is { step: Extract<GuidedStep, { kind: 'work' }>; i: number } => x.step.kind === 'work');
        for (const [k, corrente] of lavori.entries()) {
          const prossimo = lavori[k + 1];
          if (prossimo === undefined) continue;
          if (prossimo.step.blockCode === corrente.step.blockCode) continue;
          if (prossimo.step.group === 'Z') continue;
          const inMezzo = plan.slice(corrente.i + 1, prossimo.i);
          const recupero = inMezzo.reduce((tot, step) => tot + (step.kind === 'rest' ? step.seconds : 0), 0);
          expect(
            recupero,
            `${sessione.id} settimana ${String(week)}: ${corrente.step.blockCode} → ${prossimo.step.blockCode}`,
          ).toBeGreaterThanOrEqual(15);
        }
      }
    }
  });
});

describe('clockOffsets ed estimatedSeconds', () => {
  const seduta = CIRCUIT_SESSIONS[1];
  if (seduta === undefined) throw new Error('Nessuna seduta a circuito.');
  const plan = buildGuidedPlan(seduta, 1);

  it('il primo passo parte da zero e gli scarti crescono', () => {
    const offsets = clockOffsets(plan);
    expect(offsets).toHaveLength(plan.length);
    expect(offsets[0]).toBe(0);
    for (let i = 1; i < offsets.length; i += 1) {
      expect(offsets[i] ?? 0).toBeGreaterThanOrEqual(offsets[i - 1] ?? 0);
    }
  });

  it('la durata totale è la somma dei passi', () => {
    const somma = plan.reduce((totale, step) => totale + stepSeconds(step), 0);
    expect(estimatedSeconds(plan)).toBe(somma);
  });

  it('lo scarico accorcia la seduta', () => {
    /* Settimana 6: metà delle serie, stessa difficoltà. */
    const normale = estimatedSeconds(buildGuidedPlan(seduta, 1));
    const scarico = estimatedSeconds(buildGuidedPlan(seduta, 6));
    expect(scarico).toBeLessThan(normale);
  });
});

describe('isAutoComplete — le stazioni che si chiudono da sole', () => {
  /*
   * Finitura a tempo e decompressione scorrono senza chiedere niente: lì
   * «quanti ne hai fatti» ha una risposta sola, e chiederla undici volte a fine
   * seduta voleva dire undici tocchi per scrivere il numero che la scheda aveva
   * già deciso. Ma la regola deve restare stretta: tutto ciò che la revisione
   * legge si registra a mano.
   */
  it('vale per le stazioni a tempo fisso fuori dalla revisione', () => {
    expect(
      isAutoComplete(
        blocco({
          exercise: 'corda-battaglia-slam',
          prescription: { kind: 'seconds', min: 30, max: 30 },
          excludeFromReview: true,
        }),
      ),
    ).toBe(true);
  });

  it('non vale per una stazione a ripetizioni, anche se è fuori dalla revisione', () => {
    /* Lo swing della finitura: quante ne fai in trenta secondi è un numero vero. */
    expect(
      isAutoComplete(
        blocco({
          exercise: 'kb-swing',
          prescription: { kind: 'reps', min: 15, max: 20 },
          excludeFromReview: true,
        }),
      ),
    ).toBe(false);
  });

  it('non vale per una tenuta con un range, che la revisione giudica', () => {
    /* L'hollow hold da 30-45 secondi: quanti ne hai tenuti decide il gradino. */
    expect(
      isAutoComplete(
        blocco({ exercise: 'hollow-hold', prescription: { kind: 'seconds', min: 30, max: 45 } }),
      ),
    ).toBe(false);
    expect(
      isAutoComplete(
        blocco({ exercise: 'hollow-hold', prescription: { kind: 'seconds', min: 30, max: 30 } }),
      ),
    ).toBe(false);
  });

  it('nel programma vero copre finitura a tempo e decompressione, e nient’altro', () => {
    for (const session of CIRCUIT_SESSIONS) {
      const plan = buildGuidedPlan(session, 1);
      for (const step of plan) {
        if (step.kind !== 'work') continue;
        if (step.group === 'A' || step.group === 'B') {
          expect(step.autoComplete, `${session.id}/${step.blockCode}`).toBe(false);
        }
        /* 21.1 (R21): Z1 scrive il tempo vero e non si chiude da sola; Z2 e Z3 sì. */
        if (step.group === 'Z') {
          const z1 = step.blockCode === 'Z1';
          expect(step.autoComplete, `${session.id}/${step.blockCode}`).toBe(!z1);
          expect(step.recordActual, `${session.id}/${step.blockCode}`).toBe(z1);
          if (z1) expect(step.workSeconds, session.id).toBe(30);
        }
      }
      /* In ogni finitura almeno una stazione scorre e lo swing no. */
      const finitura = plan.filter(
        (step): step is Extract<GuidedStep, { kind: 'work' }> =>
          step.kind === 'work' && step.group === 'F',
      );
      expect(finitura.some((step) => step.autoComplete), session.id).toBe(true);
      for (const step of finitura) {
        if (step.exercise === 'kb-swing') expect(step.autoComplete, session.id).toBe(false);
      }
    }
  });
});

describe('R21 · la tenuta con il tempo vero (B9)', () => {
  it('21.4 e 21.5 · «Ho mollato» scrive i secondi interi; sotto il secondo niente', () => {
    expect(tenutaMollata(12.4)).toBe(12);
    expect(tenutaMollata(29.9)).toBe(29);
    expect(tenutaMollata(1)).toBe(1);
    expect(tenutaMollata(0.6)).toBeNull();
    expect(tenutaMollata(0)).toBeNull();
  });

  it('21.6 · il numero scritto a mano vale solo fra 1 e il bersaglio escluso', () => {
    expect(tenutaDichiarata('18', 30)).toBe(18);
    expect(tenutaDichiarata(' 1 ', 30)).toBe(1);
    expect(tenutaDichiarata('29', 30)).toBe(29);
    for (const fuori of ['', '0', '30', '31', '12.5', '-3', 'abc']) {
      expect(tenutaDichiarata(fuori, 30), fuori).toBeNull();
    }
  });

  it('21.8 · nel riepilogo «12″ su 30″», e «30″» a bersaglio pieno', () => {
    expect(etichettaTenuta(12, 30)).toBe('12″ su 30″');
    expect(etichettaTenuta(30, 30)).toBe('30″');
  });
});

describe('quello che la scheda chiede dentro una pausa', () => {
  /*
   * «A fine terzo giro del Tri-set 1, dentro la pausa di blocco: 2 trazioni
   * negative.» Stava in una nota in fondo alla scheda, dopo la decompressione:
   * durante la seduta la pausa in cui andavano fatte passava con un conto alla
   * rovescia e nient'altro.
   */
  it('la Seduta 1 lo dice nella pausa dopo il Tri-set A, e solo lì', () => {
    const seduta = CIRCUIT_SESSIONS[0];
    if (seduta === undefined) throw new Error('manca la prima seduta');
    const pause = buildGuidedPlan(seduta, 1).filter(
      (step): step is Extract<GuidedStep, { kind: 'rest' }> => step.kind === 'rest',
    );
    const conCompito = pause.filter((step) => step.task !== null);
    expect(conCompito).toHaveLength(1);
    expect(conCompito[0]?.tier).toBe('blocco');
    expect(conCompito[0]?.hint).toMatch(/^Tri-set A finito/);
    expect(conCompito[0]?.task).toMatch(/negative/);
  });

  it('le altre sedute non hanno compiti nelle pause, salvo l’uscita dalla verticale nella 3', () => {
    for (const seduta of CIRCUIT_SESSIONS.slice(1)) {
      const conCompito = buildGuidedPlan(seduta, 1).filter(
        (step): step is GuidedRestStep => step.kind === 'rest' && step.task !== null,
      );
      if (seduta.id !== 'circuito-3') {
        expect(conCompito, seduta.id).toHaveLength(0);
        continue;
      }
      /* T-42: alzarsi piano dopo la testa in giù, nella pausa fra H1 e il Tri-set A. */
      expect(conCompito.map((step) => step.task)).toEqual([
        'Prima in ginocchio per due respiri, poi in piedi. Poi prendi il kettlebell del goblet.',
      ]);
      expect(conCompito[0]?.seconds).toBe(45);
    }
  });
});
