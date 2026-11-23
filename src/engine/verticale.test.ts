import { describe, expect, it } from 'vitest';
import { CIRCUIT_SESSIONS, findCircuitSession } from '../data/circuit.ts';
import { getExercise } from '../data/exercises.ts';
import { PROGRESSION_SCALES, getProgressionStep } from '../data/progressions.ts';
import { buildGuidedPlan, faseTenuta, segnaliTenuta, SALITA_SEC, tenutaConTettoMollata } from './circuit.ts';
import { addDays } from './dates.ts';
import { buildDraftSession, variantNoteAt } from './draft.ts';
import { evaluateProgression, initialExerciseState, startingLevel } from './progression.ts';
import { latestTestResults, resolveBlockRange, testResultSingle } from './ranges.ts';
import { reviewWeek } from './review.ts';
import type { WeeklyReview } from './review.ts';
import { programWeek, weekEndDate } from './schedule.ts';
import {
  NOTE_PRIMA_DEL_VIA,
  TESTO_FINE_SEDUTA_TENUTA,
  TESTO_PIKE_FUORI,
  conIngresso,
  gradinoNelBlocco,
  sedutaPerLeInversioni,
} from './verticale.ts';
import { loggedExercise, sets } from './__fixtures.ts';
import type {
  DecisioneRegistrata,
  ExerciseSlug,
  ExerciseState,
  LevelIndex,
  LoggedExercise,
  LoggedSession,
  ProgramBlock,
  ProgramSession,
} from '../types/index.ts';

/*
 * La verticale nella Seduta 3: R24, R25, R1 riga 3 rev., L15.
 * Specifica: training/reports/2026-11-22-training-verticale.md, prove H.1-H.12.
 */

const VERTICALE = 'verticale-al-muro';
const INIZIO = '2026-03-02';

function sedutaDi(id: string): ProgramSession {
  const s = findCircuitSession(id);
  if (s === undefined) throw new Error(id);
  return s;
}
const S3 = sedutaDi('circuito-3');
const H1 = S3.blocks.find((b) => b.code === 'H1') as ProgramBlock;

let progressivo = 0;
function voceH1(valori: readonly number[], level: LevelIndex, tempo: boolean | null = true): LoggedExercise {
  return { ...loggedExercise(VERTICALE, sets(valori), { blockCode: 'H1', tempoRespected: tempo }), level };
}
function seduta(date: string, voci: readonly LoggedExercise[], sessionId: LoggedSession['sessionId'] = 'circuito-3'): LoggedSession {
  progressivo += 1;
  return {
    id: `${date}-${String(progressivo).padStart(3, '0')}`,
    date,
    week: programWeek(INIZIO, date),
    sessionId,
    status: 'completed',
    exercises: [...voci],
    note: null,
  };
}
const stato = (level: LevelIndex | null): ExerciseState => ({ ...initialExerciseState(getExercise(VERTICALE)), level });

function rivedi(
  week: number,
  sessions: readonly LoggedSession[],
  level: LevelIndex,
  decisioni: readonly DecisioneRegistrata[] = [],
  today = addDays(weekEndDate(INIZIO, week), 1),
): WeeklyReview {
  return reviewWeek({
    week,
    sessions,
    states: new Map([[VERTICALE, stato(level)]]),
    tests: new Map(),
    weekEnd: weekEndDate(INIZIO, week),
    today,
    decisioni,
  });
}

/** La coppia di R8 in settimana 4: mercoledì 18 e mercoledì 25 marzo, più una storia al gradino per R7. */
function coppia(level: LevelIndex, a: readonly number[], b: readonly number[], storia = '2026-03-04'): LoggedSession[] {
  return [
    seduta(storia, [voceH1([25, 25], level)]),
    seduta('2026-03-18', [voceH1(a, level)]),
    seduta('2026-03-25', [voceH1(b, level)]),
  ];
}

describe('T-46 · R1 riga 3 rev. e ingresso a 1', () => {
  it('headDown su tutta la verticale e tutta la spinta verticale, e su nient’altro', () => {
    for (const scala of PROGRESSION_SCALES) {
      for (const step of scala.steps) {
        expect(step.headDown, step.slug).toBe(scala.pattern === 'handstand' || scala.pattern === 'vertical-push');
      }
    }
  });

  it('H.1 · prima Seduta 3, nessuno stato: gradino 1, 2 × 20-30″', () => {
    expect(getExercise(VERTICALE).defaultLevel).toBe(2);
    expect(startingLevel(getExercise(VERTICALE))).toBe(1);
    const lavoro = buildGuidedPlan(S3, 1).filter((s) => s.kind === 'work' && s.blockCode === 'H1');
    expect(lavoro).toHaveLength(2);
    expect(H1.prescription).toEqual({ kind: 'seconds', min: 20, max: 30 });
  });

  it('riga 3 invariata altrove: hip thrust al 2, il pike come prima (ha un test)', () => {
    expect(startingLevel(getExercise('hip-thrust-panca-bilaterale'))).toBe(2);
    const pike = getExercise('pike-pushup-piedi-rialzati');
    expect(startingLevel(pike, latestTestResults([testResultSingle('pike-push-up', '2026-03-01', 0, 15)]))).toBe(
      pike.defaultLevel,
    );
    expect(startingLevel(pike)).toBe(1);
  });

  it('H.2 · stato 3 dallo Shadow, nessuna H1 chiusa: gradino 1 mostrato, e da riscrivere alla chiusura', () => {
    const calcolato = (slug: ExerciseSlug) => initialExerciseState(getExercise(slug));
    const shadow = new Map([[VERTICALE, stato(3)]]);
    const prima = conIngresso(S3, shadow, [], calcolato);
    expect(prima.stati.get(VERTICALE)?.level).toBe(1);
    expect([...prima.daRiscrivere]).toEqual([VERTICALE]);
    /* Una voce dello Shadow non conta: serve H1 della Seduta 3. */
    const nelloShadow = seduta('2026-01-10', [{ ...voceH1([40], 3), blockCode: 'A' }], 'shadow');
    expect(conIngresso(S3, shadow, [nelloShadow], calcolato).stati.get(VERTICALE)?.level).toBe(1);
    /* Dopo la prima H1 chiusa vale lo stato salvato, come per tutti. */
    const dopo = conIngresso(S3, shadow, [seduta('2026-03-18', [voceH1([22, 20], 1)])], calcolato);
    expect(dopo.stati.get(VERTICALE)?.level).toBe(3);
    expect(dopo.daRiscrivere.size).toBe(0);
  });

  it('uno stato sopra il tetto si mostra al tetto', () => {
    expect(gradinoNelBlocco(H1, 6)).toBe(4);
    expect(gradinoNelBlocco(H1, 3)).toBe(3);
    expect(gradinoNelBlocco(H1, null)).toBeNull();
  });
});

describe('T-45 · revisione della verticale (R25)', () => {
  it('H.3 · coppia tutta a 30, tempo sì, 14 giorni al gradino 1: sali 1 → 2', () => {
    const r = rivedi(4, coppia(1, [30, 30], [30, 30]), 1);
    expect(r.verdicts).toEqual([
      expect.objectContaining({
        exercise: VERTICALE,
        kind: 'sali-di-livello',
        title: `Sali al livello 2: ${getProgressionStep('handstand', 2).name}`,
        caution:
          'Al gradino nuovo si riparte da 20″: se non arrivano, scendi prima di cedere e scrivi il tempo vero. È normale perdere qualche secondo.',
      }),
    ]);
    expect(r.verdicts[0]?.stateAfter.level).toBe(2);
  });

  it('H.4 · come H.3 ma 10 giorni al gradino: in attesa (R7)', () => {
    const sedute = [seduta('2026-03-20', [voceH1([30, 30], 1)]), seduta('2026-03-25', [voceH1([30, 30], 1)])];
    const r = rivedi(4, sedute, 1);
    expect(r.verdicts).toHaveLength(0);
    expect(r.inAttesa).toEqual([expect.objectContaining({ exercise: VERTICALE, level: 1 })]);
  });

  it('H.5 · 30, 27 / 30, 30: dentro il range, niente', () => {
    const r = rivedi(4, coppia(1, [30, 27], [30, 30]), 1);
    expect(r.verdicts).toHaveLength(0);
    expect(r.inRange).toContain(getExercise(VERTICALE).name);
  });

  it('H.6 · 18, 15 / 19, 12 al gradino 3: scendi 3 → 2', () => {
    const r = rivedi(4, coppia(3, [18, 15], [19, 12]), 3);
    expect(r.verdicts).toEqual([expect.objectContaining({ kind: 'scendi-di-livello' })]);
    expect(r.verdicts[0]?.stateAfter.level).toBe(2);
  });

  it('H.7 · come H.6 al gradino 1: il testo del gradino 1, stato invariato', () => {
    const r = rivedi(4, coppia(1, [18, 15], [19, 12]), 1);
    const v = r.verdicts[0];
    expect(v?.kind).toBe('range-da-rifare');
    expect(v?.title).toBe('Verticale al muro: sotto i 20″ al gradino 1');
    expect(v?.evidence.endsWith('Sotto il minimo su tutte le serie, al gradino più basso della scala.')).toBe(true);
    expect(v?.change).toBe(
      'Niente da cambiare: non c’è un gradino più facile e non c’è un test da rifare. Resta al gradino 1 e scendi al primo segno, senza forzare.',
    );
    expect(v?.caution).toBe(
      'Se i polsi o le spalle fanno male anche dopo la seduta, fermati e parlane con un medico o un fisioterapista.',
    );
    expect(v?.stateAfter).toEqual(v?.stateBefore);
  });

  it('H.8 · coppia tutta a 30 al gradino 4: leve finite con il testo del 4, nessun 5', () => {
    const r = rivedi(4, coppia(4, [30, 30], [30, 30]), 4);
    expect(r.verdicts).toHaveLength(0);
    expect(r.alMassimo).toEqual([
      expect.objectContaining({
        exercise: VERTICALE,
        motivo: 'leve-finite',
        testo:
          'Verticale al muro: 30″ pieni al gradino 4 in tutte le serie. Qui il blocco si ferma: la verticale libera, i gradini 5 e 6, chiede di saper uscire cadendo di lato, e non posso insegnartelo né controllarlo da un telefono. Resta al 4: se vuoi la verticale libera, impara l’uscita con un istruttore che ti guarda.',
      }),
    ]);
  });

  it('nessun verdetto propone 5 o 6 in H1, in nessuna sequenza di salite accettate', () => {
    let livello: LevelIndex = 1;
    let decisioni: DecisioneRegistrata[] = [];
    let giorno = '2026-03-04';
    const sedute: LoggedSession[] = [];
    for (let giro = 0; giro < 12; giro += 1) {
      /* Due sedute al gradino a 14 giorni, poi la revisione. */
      sedute.push(seduta(giorno, [voceH1([30, 30], livello)]));
      giorno = addDays(giorno, 7);
      sedute.push(seduta(giorno, [voceH1([30, 30], livello)]));
      giorno = addDays(giorno, 7);
      sedute.push(seduta(giorno, [voceH1([30, 30], livello)]));
      const week = programWeek(INIZIO, giorno);
      if ([5, 6, 11, 12, 17, 18].includes(week)) {
        giorno = addDays(giorno, 7);
        continue;
      }
      const r = rivedi(week, sedute, livello, decisioni);
      for (const v of r.verdicts) expect(v.stateAfter.level ?? 0).toBeLessThanOrEqual(4);
      const sali = r.verdicts.find((v) => v.kind === 'sali-di-livello');
      if (sali !== undefined && sali.stateAfter.level !== null) {
        decisioni = [
          ...decisioni,
          { date: addDays(weekEndDate(INIZIO, week), 1), exercise: VERTICALE, decision: 'accepted', stateBefore: sali.stateBefore, stateAfter: sali.stateAfter },
        ];
        livello = sali.stateAfter.level;
      }
      giorno = addDays(giorno, 7);
    }
    expect(livello).toBe(4);
  });

  it('H.11 · fine seduta con 2 serie a 30: nessuna leva, il testo della verticale', () => {
    const exercise = getExercise(VERTICALE);
    const range = resolveBlockRange(H1, exercise, new Map());
    const valutazione = evaluateProgression({
      block: H1,
      exercise,
      state: stato(1),
      logged: voceH1([30, 30], 1),
      range,
      week: 4,
      currentMaxReps: null,
      salita: { consentita: true, inizio: '2026-03-04', dal: '2026-03-18' },
      rientro: null,
      aumentoRecente: null,
    });
    expect(valutazione.suggestion).toBeNull();
    expect(valutazione.blockedReason).toBe(TESTO_FINE_SEDUTA_TENUTA);
    expect(valutazione.blockedReason).not.toMatch(/servono/);
    expect(valutazione.levers.filter((l) => l.lever !== 'reps' && l.available)).toEqual([]);
  });

  it('H.12 · settimana 6: una serie, e nessun aumento dalla coppia (E4)', () => {
    const lavoro = buildGuidedPlan(S3, 6).filter((s) => s.kind === 'work' && s.blockCode === 'H1');
    expect(lavoro).toHaveLength(1);
    const sedute = [
      seduta('2026-03-25', [voceH1([25, 25], 1)]),
      seduta('2026-04-01', [voceH1([30, 30], 1)]),
      seduta('2026-04-08', [voceH1([30], 1)]),
    ];
    const r = rivedi(6, sedute, 1);
    expect(r.verdicts.filter((v) => v.kind === 'sali-di-livello')).toEqual([]);
  });

  it('il push-up S3 A2 e l’hollow hold S3 B3 non cambiano verdetto per il tetto di H1', () => {
    expect(S3.blocks.find((b) => b.code === 'A2')?.maxLevel).toBeUndefined();
    expect(S3.blocks.find((b) => b.code === 'B3')?.maxLevel).toBeUndefined();
    expect(S3.blocks.filter((b) => b.cappedHold === true).map((b) => b.code)).toEqual(['H1']);
  });
});

describe('T-44 · la tenuta con tetto (R25) senza il player', () => {
  it('«Via» ⇒ 5″ per salire, poi il conto da 0; segnali a 20, 25 e 30; fermo a 30', () => {
    expect(SALITA_SEC).toBe(5);
    expect(faseTenuta(0, 30)).toEqual({ fase: 'sali', mancano: 5 });
    expect(faseTenuta(4.2, 30)).toEqual({ fase: 'sali', mancano: 1 });
    expect(faseTenuta(5, 30)).toEqual({ fase: 'tieni', tenuti: 0 });
    expect(faseTenuta(25, 30)).toEqual({ fase: 'tieni', tenuti: 20 });
    expect(faseTenuta(35, 30)).toEqual({ fase: 'tetto' });
    expect(segnaliTenuta(20, 30)).toEqual({ minimo: 20, preavviso: 25, scendi: 30 });
  });

  it('H.9 e H.10 · lasciato correre a 45″ e a 120″ resta 30; «Ho mollato» a 12,7″ è 12, a 0,6″ niente', () => {
    expect(tenutaConTettoMollata(SALITA_SEC + 45, 30)).toBe(30);
    expect(tenutaConTettoMollata(SALITA_SEC + 120, 30)).toBe(30);
    expect(tenutaConTettoMollata(SALITA_SEC + 12.7, 30)).toBe(12);
    expect(tenutaConTettoMollata(SALITA_SEC + 0.6, 30)).toBeNull();
    expect(tenutaConTettoMollata(3, 30)).toBeNull();
    for (let t = 0; t <= 200; t += 0.3) {
      expect(tenutaConTettoMollata(t, 30) ?? 0).toBeLessThanOrEqual(30);
    }
  });

  it('la nota prima del «Via» ha i tre avvisi della specifica', () => {
    expect(NOTE_PRIMA_DEL_VIA).toHaveLength(3);
    expect(NOTE_PRIMA_DEL_VIA[0]).toMatch(/^Fino al primo segno, mai a cedere/);
  });
});

describe('T-47 · «Salta la verticale» (L15)', () => {
  const testaInGiu = (slug: ExerciseSlug): boolean => {
    const pattern = getExercise(slug).pattern;
    return pattern !== null && getProgressionStep(pattern, 1).headDown;
  };

  it('H1 e S2 A1 escono, e nient’altro; i polsi escono con H1', () => {
    for (const session of CIRCUIT_SESSIONS) {
      const ridotta = sedutaPerLeInversioni(session, 'salta', testaInGiu);
      const fuori = session.blocks.filter((b) => !ridotta.blocks.includes(b)).map((b) => `${session.id}/${b.code}`);
      expect(fuori, session.id).toEqual(
        session.id === 'circuito-3' ? ['circuito-3/H1'] : session.id === 'circuito-2' ? ['circuito-2/A1'] : [],
      );
    }
    const s3 = sedutaPerLeInversioni(S3, 'salta', testaInGiu);
    expect(s3.warmupSteps?.some((p) => p.exercise === 'oscillazioni-polsi')).toBe(false);
    expect(s3.pauseTasks?.['H']).toBeUndefined();
  });

  it('la Seduta 3 senza verticale dura quanto prima della verticale, polsi compresi', () => {
    const s3 = sedutaPerLeInversioni(S3, 'salta', testaInGiu);
    const durata = buildGuidedPlan(s3, 1).reduce((t, s) => t + (s.kind === 'rest' ? s.seconds : s.workSeconds), 0);
    expect(durata).toBe(2178);
  });

  it('la Seduta 2 dice perché il pike non c’è', () => {
    const s2 = sedutaPerLeInversioni(sedutaDi('circuito-2'), 'salta', testaInGiu);
    expect(s2.note?.startsWith(TESTO_PIKE_FUORI)).toBe(true);
    expect(s2.blocks.some((b) => b.exercise === 'pike-pushup-piedi-rialzati')).toBe(false);
  });

  it('con «ok» o senza scelta la seduta è quella della scheda, identica', () => {
    for (const session of CIRCUIT_SESSIONS) {
      expect(sedutaPerLeInversioni(session, 'ok', testaInGiu)).toBe(session);
      expect(sedutaPerLeInversioni(session, null, testaInGiu)).toBe(session);
    }
  });
});

describe('T-47 · note per gradino, esclusione in revisione, bozza al tetto', () => {
  it('la nota del gradino 2 non compare al gradino 1, e ogni gradino ha la sua', () => {
    expect(variantNoteAt(H1, 1)).toMatch(/^Mani a terra, a una gamba di distanza dal muro/);
    expect(variantNoteAt(H1, 2)).toMatch(/^Mani a una spanna dal muro, schiena verso il muro/);
    expect(variantNoteAt(H1, 1)).not.toBe(variantNoteAt(H1, 2));
    expect(variantNoteAt(H1, null)).toBeUndefined();
    /* Sopra il tetto vale la nota del tetto. */
    expect(variantNoteAt(H1, 6)).toBe(variantNoteAt(H1, 4));
  });

  it('con la verticale fuori (L15) la revisione non giudica né la verticale né il pike', () => {
    const sedute = coppia(3, [18, 15], [19, 12]);
    const conFuori = reviewWeek({
      week: 4,
      sessions: sedute,
      states: new Map([[VERTICALE, stato(3)]]),
      tests: new Map(),
      weekEnd: weekEndDate(INIZIO, 4),
      today: addDays(weekEndDate(INIZIO, 4), 1),
      decisioni: [],
      fuori: new Set([VERTICALE, 'pike-pushup-piedi-rialzati']),
    });
    expect(conFuori.verdicts).toEqual([]);
    expect(conFuori.pocheProve).toEqual([]);
  });

  it('la bozza nasce al tetto se lo stato è sopra', () => {
    const bozza = buildDraftSession({
      id: 'x',
      date: '2026-03-18',
      week: 3,
      session: S3,
      states: new Map([[VERTICALE, stato(6)]]),
      previous: new Map(),
    });
    expect(bozza.exercises.find((v) => v.blockCode === 'H1')?.level).toBe(4);
  });
});
