import { useEffect, useMemo, useRef, useState } from 'react';
import type React from 'react';
import { getExercise } from '../../data/exercises.ts';
import { repository } from '../../db/repository.ts';
import {
  buildGuidedPlan,
  clockOffsets,
  estimatedSeconds,
  faseTenuta,
  groupLabel,
  segnaliTenuta,
  tenutaConTettoMollata,
  tenutaDichiarata,
  tenutaMollata,
} from '../../engine/circuit.ts';
import {
  BOTTONE_COMINCIO,
  BOTTONE_SALTA,
  NOTE_PRIMA_DEL_VIA,
  TESTO_DOPO_SALTA,
  TESTO_SCHEDA_INVERSIONI,
  TITOLO_SCHEDA_INVERSIONI,
  chiedeLaSchedaInversioni,
  gradinoNelBlocco,
} from '../../engine/verticale.ts';
import type { GuidedRestStep, GuidedStep, GuidedWorkStep } from '../../engine/circuit.ts';
import {
  closeSession,
  effectiveBlock,
  findLoggedExercise,
  isStepLogged,
  markStarted,
  sessionDecisions,
  setTempoRespected,
  setVariant,
  statesToSave,
  statiDaFissare,
  kgDellaVoltaScorsa,
  suggestedSetValue,
  syncStatesFromLog,
  titleAtLevel,
  upsertLoggedSet,
  variantLabelFor,
  variantNoteAt,
  pesoIniziale,
} from '../../engine/draft.ts';
import type { RecordedDecision } from '../../engine/draft.ts';
import { useSessions, useSuggestions } from '../hooks/useData.ts';
import { decadenze, manubrioInAttesa } from '../../engine/decadenza.ts';
import { effectiveTempo, initialExerciseState } from '../../engine/progression.ts';
import { formatNumber } from '../../engine/dates.ts';
import { getLoadAvailability } from '../../engine/loading.ts';
import type { LoadAvailability } from '../../engine/loading.ts';
import { summarizeExercise } from '../../engine/metrics.ts';
import { parseTut, tempoSteps } from '../../engine/notation.ts';
import type { TempoStep } from '../../engine/notation.ts';
import type { ProgressionSuggestion } from '../../engine/progression.ts';
import { formatRange, resolveBlockRange } from '../../engine/ranges.ts';
import type { RangeResolution } from '../../engine/ranges.ts';
import { formatClock, useCountdown, useStopwatch } from '../hooks/useTimers.ts';
import { useWakeLock } from '../hooks/useWakeLock.ts';
import { beep, primeAudio, signalRestOver, vibrate } from '../feedback.ts';
import { ExerciseArt } from '../components/ExerciseArt.tsx';
import { NumberStepper } from '../components/NumberStepper.tsx';
import { Badge, Button, Card, Notice } from '../components/primitives.tsx';
import { navigate } from '../router.ts';
import { SessionSummary } from './SessionSummary.tsx';
import { useSessionDraft } from './useSessionDraft.ts';
import type {
  Exercise,
  ExerciseSlug,
  ExerciseState,
  LevelIndex,
  LoggedExercise,
  LoggedSession,
  LoggedSet,
  OverloadLever,
  ProgramBlock,
  ProgramSession,
  SessionId,
  TestId,
  TestResult,
} from '../../types/index.ts';

/**
 * Il player guidato del circuito.
 *
 * Una sequenza sola, dal riscaldamento all'ultima stazione, e un passo alla
 * volta: non c'è niente da scegliere mentre ci si allena. È l'opposto del
 * player a serie, che mostra tutto insieme e lascia navigare — lì serve,
 * perché una seduta di forza si interrompe e si riprende; qui no, perché un
 * circuito o lo attraversi o non è un circuito.
 *
 * **Il countdown dell'esercizio non taglia la serie.** È un minimo, non un
 * tetto: dice che la serie deve *almeno* durare quel tempo, perché otto
 * ripetizioni a 3-0-1-0 sono trentadue secondi e chiuderle in diciotto vuol
 * dire che il tempo prescritto non c'era. Quando arriva a zero diventa verde e
 * continua a contare in avanti; a fermarlo sei tu, con «Fatto».
 *
 * E siccome lo misura, non c'è più bisogno di chiederlo: `tempoRespected` —
 * il campo che la regola di avanzamento del metodo richiede e che prima si
 * chiedeva a fine seduta, a memoria — qui si ricava dal cronometro.
 *
 * **Si legge nel recupero, non nella serie.** Il recupero mostra già la
 * prossima stazione — figura, numeri, nota della variante, cosa hai fatto la
 * volta scorsa — perché è l'unico momento in cui hai gli occhi liberi. Quando
 * il conto arriva a zero la serie parte da sola: prima serviva un tocco su
 * «Via» a ogni stazione, cioè piegarsi sul telefono due volte per serie con
 * le mani sudate, e il tempo passato a cercare il pulsante non lo contava
 * nessuno. «Via» resta solo dove non sei arrivato camminando: quando riprendi
 * una seduta interrotta o torni indietro di un passo.
 *
 * **Le stazioni a tempo fisso scorrono senza chiedere niente.** I trenta
 * secondi di corda della finitura e le posizioni della decompressione si
 * chiudono allo scadere e si registrano da sole: lì non c'è niente da contare.
 */

/* -------------------------------------------------------------------------- */
/* Segnali                                                                     */
/* -------------------------------------------------------------------------- */

/** Secondi dalla fine a cui avvisare che il tempo sta per scadere. */
const PREAVVISO_SEC = 5;

/**
 * Un bip a cinque secondi dalla fine e uno alla fine.
 *
 * Non di più: in palestra un conto alla rovescia che canta ogni secondo
 * diventa rumore e si impara a non sentirlo.
 */
function useSegnali(remaining: number, attivo: boolean): void {
  const fatto = useRef<number | null>(null);
  useEffect(() => {
    if (!attivo) return;
    if (remaining === PREAVVISO_SEC && fatto.current !== PREAVVISO_SEC) {
      fatto.current = PREAVVISO_SEC;
      beep('tick');
    }
    if (remaining === 0 && fatto.current !== 0) {
      fatto.current = 0;
      vibrate([180, 80, 180]);
      beep('done');
    }
  }, [remaining, attivo]);
}

/* -------------------------------------------------------------------------- */
/* Cronometro grande                                                           */
/* -------------------------------------------------------------------------- */

function Orologio({
  seconds,
  tone,
  caption,
  taglia = 'grande',
}: {
  readonly seconds: number;
  readonly tone: 'neutro' | 'pronto' | 'recupero';
  readonly caption: string;
  /** `media` quando sotto c'è altro da leggere o da riempire. */
  readonly taglia?: 'grande' | 'media';
}) {
  const colore =
    tone === 'pronto' ? 'text-good' : tone === 'recupero' ? 'text-accent' : 'text-ink';
  return (
    <div className="text-center">
      <p
        className={`tabular leading-none font-semibold ${taglia === 'media' ? 'text-7xl' : 'text-[5.5rem]'} ${colore}`}
      >
        {formatClock(Math.abs(seconds))}
      </p>
      <p className={`mt-2 text-sm font-medium ${tone === 'pronto' ? 'text-good' : 'text-dim'}`}>
        {caption}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Intestazione: dove sei, e come stai rispetto all'orologio                   */
/* -------------------------------------------------------------------------- */

/** L'ora di adesso, aggiornata ogni secondo finché serve. */
function useAdesso(attivo: boolean): number {
  const [adesso, setAdesso] = useState(() => Date.now());
  useEffect(() => {
    if (!attivo) return;
    const id = window.setInterval(() => { setAdesso(Date.now()); }, 1000);
    return () => { window.clearInterval(id); };
  }, [attivo]);
  return adesso;
}

/** Oltre questo scarto dal piano, l'intestazione lo dice. */
const SCARTO_DA_DIRE_SEC = 120;

/**
 * Dove sei nella seduta, in parole: il blocco e il giro, non un contatore.
 *
 * Prima qui c'era «3 di 29 serie», e le ventinove contavano anche le tre
 * posizioni di stretching: un numero che non aiutava a capire quanto mancava
 * al blocco e contava come serie una respirazione.
 */
function doveSei(plan: readonly GuidedStep[], index: number, session: ProgramSession): string {
  const step = plan[index];
  if (step === undefined) return '';
  if (step.kind === 'warmup') return 'Riscaldamento';
  const lavoro =
    step.kind === 'work'
      ? step
      : plan.slice(index + 1).find((entry): entry is GuidedWorkStep => entry.kind === 'work');
  if (lavoro === undefined) return 'Fine seduta';
  if (step.kind === 'rest' && plan[index + 1]?.kind === 'warmup') return 'Riscaldamento';
  /* «Finitura», non «Finitura metabolica»: accanto al giro non ci sta. */
  const nome = groupLabel(session, lavoro.group).replace(' metabolica', '');
  return lavoro.step.totalSets > 1
    ? `${nome} · giro ${String(lavoro.step.setIndex)} di ${String(lavoro.step.totalSets)}`
    : nome;
}

function Intestazione({
  dove,
  quota,
  trascorsi,
  previsti,
  sulLavoro,
  onIndietro,
  indietroAttivo,
  onEsci,
}: {
  readonly dove: string;
  /** Avanzamento sul piano, da 0 a 100. */
  readonly quota: number;
  /** Secondi veri dall'inizio. `null` se la seduta non ha un orario d'inizio. */
  readonly trascorsi: number | null;
  /** Secondi a cui il piano mette l'inizio di questo passo. */
  readonly previsti: number;
  /** Si è dentro i tri-set: è lì che l'orologio della scheda ha senso. */
  readonly sulLavoro: boolean;
  readonly onIndietro: () => void;
  readonly indietroAttivo: boolean;
  readonly onEsci: () => void;
}) {
  /*
   * L'orologio della scheda serve a una cosa sola, e la scheda la dice — nel
   * testo originale delle quattro sedute, paragrafo «Come usare l'orologio in
   * palestra», non in `training/` né nel foglio Excel: «se
   * sei in ritardo di più di due minuti stai riposando troppo tra le
   * stazioni; se sei in anticipo di più di due minuti i carichi sono bassi».
   * Sotto i due minuti non si dice niente: è rumore.
   */
  /*
   * Solo il ritardo, perché è l'unico dei due su cui si può fare qualcosa
   * adesso. L'anticipo è un consiglio per la prossima volta — «alza il
   * carico» — e detto durante la seduta era rumore: compariva anche a chi
   * aveva solo saltato un recupero. Quello lo dice il riepilogo.
   */
  const scarto = trascorsi === null || !sulLavoro ? 0 : trascorsi - previsti;
  const avviso =
    scarto >= SCARTO_DA_DIRE_SEC
      ? `${String(Math.floor(scarto / 60))}′ di ritardo: accorcia le transizioni, non i recuperi`
      : null;

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-canvas/95 px-4 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="flex items-center gap-2 py-3">
        <button
          type="button"
          onClick={onIndietro}
          disabled={!indietroAttivo}
          aria-label="Passo precedente"
          className="-ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-2xl text-dim disabled:opacity-30 active:bg-panel"
        >
          ‹
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3 text-xs">
            <span className="truncate font-semibold text-ink">{dove}</span>
            <span className="tabular shrink-0 text-dim">
              {trascorsi === null
                ? `piano ${formatClock(previsti)}`
                : `${formatClock(trascorsi)} · piano ${formatClock(previsti)}`}
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-panel">
            <div
              className="h-full rounded-full bg-accent transition-[width]"
              style={{ width: `${String(quota)}%` }}
            />
          </div>
          {avviso === null ? null : <p className="mt-1.5 text-xs text-warn">{avviso}</p>}
        </div>
        <button
          type="button"
          onClick={onEsci}
          aria-label="Esci dalla seduta"
          className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm text-dim active:bg-panel"
        >
          Esci
        </button>
      </div>
    </header>
  );
}

/* -------------------------------------------------------------------------- */
/* Lettura di una stazione di lavoro                                           */
/* -------------------------------------------------------------------------- */

interface Contesto {
  readonly program: ProgramSession;
  readonly draft: LoggedSession;
  readonly week: number;
  readonly states: ReadonlyMap<ExerciseSlug, ExerciseState>;
  readonly previous: ReadonlyMap<string, LoggedExercise>;
  readonly tests: ReadonlyMap<TestId, TestResult>;
  /** R14d: i manubri scelti e non ancora presi, con il peso di prima e il testo. */
  readonly manubriInAttesa: ReadonlyMap<ExerciseSlug, { readonly B: number; readonly testo: string }>;
}

interface Stazione {
  readonly blocco: ProgramBlock;
  readonly esercizio: Exercise;
  readonly range: RangeResolution;
  readonly load: LoadAvailability;
  readonly gradino: LevelIndex | null;
  readonly titolo: string;
  readonly perSide: boolean;
  /** «6-8 ripetizioni per lato», «30″». */
  readonly prescrizione: string;
  readonly tempo: readonly TempoStep[];
  /** «tienine 1-2 di riserva», o `null` dove la scheda non lo prescrive. */
  readonly riserva: string | null;
  /** Le serie della volta scorsa su questo blocco, in una riga. */
  readonly voltaScorsa: string | null;
}

/**
 * Tutto quello che serve a mostrare una stazione, letto una volta sola.
 *
 * Lo usano due schermate — il recupero che la annuncia e il lavoro che la
 * esegue — e devono dire la stessa cosa: stesso titolo, stesso gradino, stessa
 * figura. Calcolato in due posti avrebbe finito per divergere.
 */
function leggiStazione(step: GuidedWorkStep, contesto: Contesto): Stazione | null {
  const { program, draft, week, states, previous, tests } = contesto;
  /*
   * Il blocco è quello della scheda, non una sua ricostruzione: `effectiveBlock`
   * ci applica sopra l'esercizio davvero scelto, dove la riga ne ammette più di
   * uno.
   */
  const dichiarato = program.blocks.find((entry) => entry.code === step.blockCode);
  if (dichiarato === undefined) return null;
  const blocco = effectiveBlock(dichiarato, draft);
  const esercizio = getExercise(blocco.exercise);
  const range = resolveBlockRange(blocco, esercizio, tests);
  const load = getLoadAvailability(esercizio, week);
  const perSide = step.step.perSide;
  /* R25: in un blocco con tetto uno stato più alto si mostra al tetto. */
  const gradino = gradinoNelBlocco(
    blocco,
    findLoggedExercise(draft, step.blockCode)?.level ?? states.get(esercizio.slug)?.level ?? null,
  );

  /*
   * Il titolo segue il gradino, come la figura: quando il nome dell'esercizio
   * descrive un movimento che non stai facendo, vince il gradino. E l'etichetta
   * si ricalcola dal gradino di adesso invece di leggerla dalla bozza, che la
   * porta dalla seduta scorsa: dopo una salita accettata nella revisione il
   * titolo avrebbe nominato il gradino vecchio sopra la figura del nuovo.
   */
  const titolo = titleAtLevel(esercizio, gradino);

  const unita = esercizio.measurement === 'seconds' ? '' : ' ripetizioni';
  const prescrizione =
    range.kind === 'range'
      ? `${formatRange(range.range, range.unit)}${unita}${perSide ? ' per lato' : ''}`
      : '';

  const riserva = /^\d/.test(blocco.rir) ? `tienine ${blocco.rir} di riserva` : null;

  const passato = previous.get(step.blockCode);
  const riepilogo = passato === undefined ? null : summarizeExercise(passato);
  const voltaScorsa =
    riepilogo === null || riepilogo.sets.length === 0
      ? null
      : `${riepilogo.sets.map((entry) => entry.label).join(' · ')}${
          riepilogo.maxLoadKg > 0 ? ` · ${formatNumber(riepilogo.maxLoadKg)} kg` : ''
        }`;

  return {
    blocco,
    esercizio,
    range,
    load,
    gradino,
    titolo,
    perSide,
    prescrizione,
    /*
     * Il tempo di adesso, con i secondi accettati dalle leve (A18). Prima il
     * player mostrava quello della scheda: dopo «eccentrica da 3" a 4"» la
     * seduta seguente diceva ancora 3".
     */
    tempo: tempoSteps(
      (() => {
        const stato = states.get(esercizio.slug);
        return stato === undefined ? parseTut(blocco.tut) : effectiveTempo(blocco.tut, stato);
      })(),
    ),
    riserva,
    voltaScorsa,
  };
}

/** Il tempo fase per fase: «3″ discesa · 1″ salita». */
function Tempo({ fasi }: { readonly fasi: readonly TempoStep[] }) {
  if (fasi.length === 0) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Tempo della ripetizione">
      {fasi.map((fase) => (
        <span
          key={fase.label}
          className="inline-flex items-baseline gap-1 rounded-full bg-panel/80 px-2.5 py-1 text-xs text-dim"
        >
          <span className="tabular font-semibold text-ink">{fase.value}</span>
          {fase.label}
        </span>
      ))}
    </div>
  );
}

/** I numeri della stazione, uguali nel recupero che la annuncia e nel lavoro. */
function Prescrizione({ stazione }: { readonly stazione: Stazione }) {
  return (
    <>
      <p className="mt-1 text-sm text-dim">
        {[stazione.prescrizione, stazione.riserva].filter((parte) => parte !== null && parte !== '').join(' · ')}
      </p>
      <Tempo fasi={stazione.tempo} />
    </>
  );
}

/**
 * La nota della variante: quello che la figura non dice.
 *
 * Era scritta in arancione piccolo, il colore degli avvisi. Non è un avviso:
 * è l'istruzione più specifica della stazione — «un piede sul box»,
 * «kettlebell in racked» — e va letta come tale.
 */
function NotaVariante({ testo }: { readonly testo: string | undefined }) {
  if (testo === undefined) return null;
  return (
    <p className="mt-3 rounded-2xl glass-tint border-l-4 border-accent bg-accent/10 px-3 py-2 text-sm leading-relaxed">
      {testo}
    </p>
  );
}

/**
 * Il pulsante del passo, sempre a portata: resta attaccato al fondo dello
 * schermo qualunque cosa ci sia sopra.
 *
 * Con la nota della variante, la figura e due contatori per lato, «Fatto»
 * finiva sotto il bordo dello schermo: per chiudere una serie di bulgaro
 * bisognava scorrere, con le mani sudate e il telefono a terra. È l'unico
 * pulsante che in una seduta si preme sessanta volte, e non può mai essere
 * quello che manca.
 */
function Azione({ children }: { readonly children: React.ReactNode }) {
  return (
    <>
      <div className="flex-1" />
      <div className="sticky bottom-0 -mx-4 -mb-4 mt-3 border-t border-line bg-canvas/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
        {children}
      </div>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Il player                                                                   */
/* -------------------------------------------------------------------------- */

/** Secondi di preavviso prima del primo passo: il tempo di posare il telefono. */
const PARTENZA_SEC = 5;

export function GuidedSession({ sessionId }: { readonly sessionId: SessionId }) {
  const state = useSessionDraft(sessionId);
  const { program, draft, week, states, update, confirmExercise, confirmed } = state;

  const plan = useMemo(
    () => buildGuidedPlan(program, week, states),
    [program, week, states],
  );
  const offsets = useMemo(() => clockOffsets(plan), [plan]);
  const durata = useMemo(() => estimatedSeconds(plan), [plan]);

  const [index, setIndex] = useState(0);
  /*
   * Come si è arrivati al passo corrente.
   *
   * `true` quando ci si è arrivati avanzando — un conto finito, un «Fatto»,
   * un recupero saltato — e allora la stazione parte da sola. `false` quando
   * ci si è arrivati in un altro modo: riaprendo una seduta interrotta o
   * tornando indietro. Lì nessuno ha detto «sono pronto», e far partire un
   * cronometro su una schermata appena aperta vuol dire misurare il tempo
   * che serve a capire dove si è.
   */
  const [automatico, setAutomatico] = useState(false);
  const [inPartenza, setInPartenza] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [confermaUscita, setConfermaUscita] = useState(false);
  /* L15: dopo «Salta la verticale» la conferma resta a schermo finché non si tocca «Continua». */
  const [dopoSalta, setDopoSalta] = useState(false);
  /*
   * Le scelte di fine seduta si ricostruiscono da quello che è salvato, non
   * si tengono in memoria: una ricarica fra «Accetto» e «Salva e chiudi»
   * le cancellava (B11). `locali` copre l'istante prima che il database
   * restituisca la scelta appena fatta.
   */
  const registrate = useSuggestions();
  /* R14: le sedute chiuse, per sapere se una scelta è già stata eseguita. */
  const sedutePassate = useSessions();
  const [locali, setLocali] = useState<readonly RecordedDecision[]>([]);
  const posizionato = useRef(false);

  useWakeLock(!showSummary);

  /*
   * Riprendere una seduta interrotta non riparte dal riscaldamento.
   *
   * Si riparte dal primo passo di lavoro non ancora registrato: chi rientra
   * dopo una telefonata trova la stazione in cui era, non quindici schermate
   * da attraversare. Ma solo se c'è qualcosa da riprendere: il primo passo di
   * lavoro non registrato di una seduta vuota è la prima serie, e senza questa
   * condizione una seduta nuova saltava tutto il riscaldamento.
   *
   * Una seduta nuova comincia invece con cinque secondi di preavviso: tra il
   * tocco su «Inizia» e la corda in mano ci sono due metri, e prima il primo
   * conto partiva mentre il telefono era ancora in mano.
   */
  useEffect(() => {
    if (draft === null || posizionato.current || plan.length === 0) return;
    posizionato.current = true;
    const giaCominciata = plan.some(
      (step) => step.kind === 'work' && isStepLogged(draft, step.step),
    );
    if (!giaCominciata) {
      setInPartenza(true);
      return;
    }
    const primo = plan.findIndex(
      (step) => step.kind === 'work' && !isStepLogged(draft, step.step),
    );
    if (primo === -1) setShowSummary(true);
    else setIndex(primo);
  }, [draft, plan]);

  const inCorso = draft !== null && draft.status === 'in-progress' && !showSummary;
  const adesso = useAdesso(inCorso);

  if (state.loading || draft === null) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-lg items-center justify-center px-4">
        <p className="text-dim">Carico…</p>
      </div>
    );
  }

  const scelte = sessionDecisions(draft.id, registrate ?? [], locali, states);

  const chiudi = (): void => {
    /*
     * R14: una scelta accettata e non eseguita si toglie. Lo stato di quegli
     * esercizi e il record `lapsed` si scrivono insieme (L22): mai l'uno
     * senza l'altro.
     */
    const tolte = decadenze(draft, registrate ?? [], sedutePassate ?? [], states);
    const tolti = new Set(tolte.map((d) => d.exercise));
    for (const next of statesToSave(syncStatesFromLog(draft, states), scelte.accepted)) {
      if (tolti.has(next.exercise)) continue;
      confirmExercise(next);
    }
    for (const d of tolte) {
      confirmExercise(d.stato, false);
      void repository.recordDecision(d.record, d.stato);
    }
    /* R9c (B16): un esercizio fatto e mai salvato si fissa, così nessun test lo alza da solo. */
    const giaScritti = new Set([
      ...confirmed,
      ...statesToSave(syncStatesFromLog(draft, states), scelte.accepted).map((x) => x.exercise),
      ...tolti,
    ]);
    for (const fisso of statiDaFissare([draft], giaScritti, (slug) => states.get(slug))) {
      confirmExercise(fisso);
    }
    update((session) => closeSession(session, new Date().toISOString()));
    navigate({ name: 'home' });
  };

  /*
   * Accettare o rimandare una leva a fine seduta.
   *
   * Qui prima c'era una funzione vuota: il riepilogo mostrava «Accetto, dalla
   * prossima volta», il pulsante si premeva e non succedeva niente — né lo
   * stato dell'esercizio cambiava, né la scelta veniva registrata, né la
   * scheda diceva «scelta registrata». È la stessa funzione del player a
   * serie, che la faceva già.
   */
  const decide = (
    blockCode: string,
    lever: OverloadLever,
    suggestion: ProgressionSuggestion,
    accepted: boolean,
  ): void => {
    const block = program.blocks.find((entry) => entry.code === blockCode);
    if (block === undefined) return;
    /* Lo stato di prima della scelta, anche se la schermata è stata ricaricata. */
    const before = scelte.toEvaluate.get(block.exercise) ?? states.get(block.exercise);
    if (before === undefined) return;
    if (scelte.decided.has(`${draft.id}:${blockCode}`)) return;

    /* Lo stato si scrive insieme alla traccia, qui sotto: tutti e due o nessuno. */
    if (accepted) confirmExercise(suggestion.nextState, false);

    const record: RecordedDecision = {
      sessionLogId: draft.id,
      exercise: block.exercise,
      blockCode,
      decision: accepted ? 'accepted' : 'postponed',
      stateBefore: before,
      stateAfter: accepted ? suggestion.nextState : before,
    };
    setLocali((current) => [...current, record]);
    void repository.recordDecision(
      {
        ...record,
        id: `${draft.id}:${blockCode}:${lever}`,
        date: draft.date,
        lever,
      },
      accepted ? suggestion.nextState : null,
    );
  };

  if (showSummary) {
    return (
      <SessionSummary
        program={program}
        draft={draft}
        week={week}
        states={scelte.toEvaluate}
        tests={state.tests}
        decided={scelte.decided}
        plannedSeconds={durata}
        onUpdate={update}
        onDecide={decide}
        onSave={chiudi}
        onBack={() => { setShowSummary(false); }}
      />
    );
  }

  const step = plan[index];
  if (step === undefined) {
    return (
      <div className="mx-auto w-full max-w-lg px-4 py-10">
        <Notice tone="warn">Piano della seduta vuoto.</Notice>
      </div>
    );
  }

  const contesto: Contesto = {
    program,
    draft,
    week,
    states,
    previous: state.previous,
    tests: state.tests,
    manubriInAttesa: new Map(
      program.blocks.flatMap((block) => {
        const attesa = manubrioInAttesa(block.exercise, registrate ?? [], sedutePassate ?? [], states.get(block.exercise), draft.id);
        return attesa === null ? [] : [[block.exercise, attesa] as const];
      }),
    ),
  };

  /*
   * Una funzione qualunque, non una memorizzata: legge `index` dal disegno in
   * cui è nata, e chiamarla due volte dallo stesso passo porta allo stesso
   * posto invece di saltarne uno.
   */
  const avanti = (): void => {
    setAutomatico(true);
    if (index >= plan.length - 1) {
      setShowSummary(true);
      return;
    }
    setIndex(index + 1);
  };

  const indietro = (): void => {
    setAutomatico(false);
    setIndex(Math.max(0, index - 1));
  };

  const inizio = typeof draft.startedAt === 'string' ? Date.parse(draft.startedAt) : Number.NaN;
  const trascorsi =
    Number.isNaN(inizio) || inPartenza ? null : Math.max(0, Math.round((adesso - inizio) / 1000));
  const previsti = inPartenza ? 0 : (offsets[index] ?? 0);
  const quota = durata === 0 ? 0 : Math.min(100, Math.round((previsti / durata) * 100));

  /* Il passo che viene dopo, per il recupero che lo deve annunciare. */
  const prossimo = plan[index + 1];

  /*
   * L15 (T-47): senza una risposta, la seduta con la verticale si apre con la
   * scheda delle controindicazioni. La prima serie di H1 non parte prima.
   */
  const serveLaScheda = state.inversioni === null && chiedeLaSchedaInversioni(program);
  const scegliInversioni = (esito: 'ok' | 'salta'): void => {
    void state.decidiInversioni(esito).then(() => {
      if (esito !== 'salta') return;
      /* Il piano perde verticale e polsi: la posizione si rilegge sul piano nuovo. */
      posizionato.current = false;
      setDopoSalta(true);
    });
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col">
      <Intestazione
        dove={inPartenza ? program.name : doveSei(plan, index, program)}
        quota={quota}
        trascorsi={trascorsi}
        previsti={previsti}
        sulLavoro={!inPartenza && plan.slice(0, index + 1).some((entry) => entry.kind === 'work')}
        onIndietro={indietro}
        indietroAttivo={!inPartenza && index > 0}
        onEsci={() => { setConfermaUscita((valore) => !valore); }}
      />

      {confermaUscita ? (
        <div className="px-4 pt-4">
          <Notice tone="warn">
            Quello che hai registrato resta scritto. Puoi fermarti qui e riprendere più tardi da
            questa stazione, oppure chiudere la seduta così com’è.
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => { navigate({ name: 'home' }); }}>
                Riprendo dopo
              </Button>
              <Button variant="secondary" onClick={() => { setShowSummary(true); }}>
                Chiudi la seduta
              </Button>
              <Button variant="ghost" onClick={() => { setConfermaUscita(false); }}>
                Continua
              </Button>
            </div>
          </Notice>
        </div>
      ) : null}

      <main className="flex flex-1 flex-col px-4 py-4">
        {serveLaScheda || dopoSalta ? (
          <SchedaInversioni
            dopoSalta={dopoSalta}
            onScelta={scegliInversioni}
            onContinua={() => { setDopoSalta(false); }}
          />
        ) : inPartenza ? (
          <PassoRecupero
            key="partenza"
            step={{
              kind: 'rest',
              id: 'partenza',
              order: 0,
              tier: 'transizione',
              seconds: PARTENZA_SEC,
              maxSeconds: PARTENZA_SEC,
              label: 'Si parte',
              hint: 'Posa il telefono dove lo vedi.',
              nextLabel: '',
              task: null,
            }}
            prossimo={step}
            contesto={contesto}
            etichettaSalto="Parti subito"
            onDone={() => {
              update((session) => markStarted(session, new Date().toISOString()));
              setInPartenza(false);
              setAutomatico(true);
            }}
          />
        ) : step.kind === 'warmup' ? (
          <PassoRiscaldamento key={step.id} step={step} autoStart={automatico} onDone={avanti} />
        ) : step.kind === 'rest' ? (
          <PassoRecupero
            key={step.id}
            step={step}
            prossimo={prossimo}
            contesto={contesto}
            onDone={avanti}
          />
        ) : (
          <PassoLavoro
            key={step.id}
            step={step}
            contesto={contesto}
            autoStart={automatico}
            onCommit={(sets, tempoRispettato, etichetta) => {
              update((session) => {
                const conSerie = sets.reduce(
                  (acc, entry) => upsertLoggedSet(acc, step.blockCode, entry),
                  /* Chi riprende una seduta nata prima che l'inizio si segnasse. */
                  markStarted(session, new Date().toISOString()),
                );
                /*
                 * Il gradino a cui la serie è stata fatta (A11). La bozza nasce
                 * con l'etichetta della seduta scorsa, e il player non la
                 * riscriveva mai: diario e riepilogo dicevano per sempre «Liv. 1
                 * · Trazioni assistite» su serie fatte al gradino 3.
                 */
                const conGradino =
                  etichetta === null
                    ? conSerie
                    : setVariant(conSerie, step.blockCode, etichetta.label, etichetta.level);
                /*
                 * Il cronometro può dire soltanto «no» (A12).
                 *
                 * Una serie chiusa prima del minimo è troppo veloce di sicuro:
                 * il cronometro conta anche il tempo prima della prima
                 * ripetizione, quindi sbaglia solo per eccesso. Ma arrivare al
                 * minimo non dimostra di aver tenuto il tempo: il minimo è
                 * calcolato sul minimo del range, e chi chiude il massimo nello
                 * stesso tempo ha accelerato. Prima il player scriveva «sì» da
                 * solo e la regola di avanzamento si fidava: training-quality ha
                 * misurato ritmi al 53-86% del tempo prescritto accettati come
                 * buoni. Il «sì» lo dà l'atleta, come vuole PROGRESSION_RULES §1;
                 * il «no» misurato resta, e basta una serie a darlo.
                 */
                /*
                 * R25: sulla tenuta con tetto il tempo si legge dal valore, non
                 * si chiede: rispettato se ogni serie arriva al minimo.
                 */
                if (step.cappedHold) {
                  const minimo = (() => {
                    const p = program.blocks.find((entry) => entry.code === step.blockCode)?.prescription;
                    return p?.kind === 'seconds' ? p.min : 0;
                  })();
                  const voce = findLoggedExercise(conGradino, step.blockCode);
                  const tutte = voce !== undefined && voce.sets.length > 0 && voce.sets.every((entry) => entry.value >= minimo);
                  return setTempoRespected(conGradino, step.blockCode, tutte);
                }
                return tempoRispettato
                  ? conGradino
                  : setTempoRespected(conGradino, step.blockCode, false);
              });
              avanti();
            }}
          />
        )}
      </main>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Riscaldamento                                                               */
/* -------------------------------------------------------------------------- */

function PassoRiscaldamento({
  step,
  autoStart,
  onDone,
}: {
  readonly step: Extract<GuidedStep, { kind: 'warmup' }>;
  readonly autoStart: boolean;
  readonly onDone: () => void;
}) {
  const countdown = useCountdown(step.workSeconds, { autoStart });
  const fermo = !countdown.running && !countdown.done;
  useSegnali(countdown.remaining, !fermo);

  /*
   * Finito il conto, si va avanti da soli.
   *
   * Prima avanzavano solo i passi a tempo e quelli a ripetizioni aspettavano
   * un tocco — ma mostravano lo stesso conto alla rovescia, che arrivava a
   * zero e scriveva «Fatto» in verde. Una schermata che si dichiara finita e
   * non si muove è un'app che sembra bloccata.
   */
  useEffect(() => {
    if (countdown.done) onDone();
  }, [countdown.done, onDone]);

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="accent">{step.inRamp ? 'Giro di prova' : 'Riscaldamento'}</Badge>
      </div>
      <h2 className="mt-3 text-2xl leading-tight font-semibold">{step.label}</h2>
      {step.reps !== null ? (
        <p className="mt-1 text-sm text-dim">
          {step.reps} ripetizioni{step.perSide ? ' per lato' : ''}
        </p>
      ) : null}

      {step.exercise !== null ? (
        <div className="mt-4">
          <ExerciseArt slug={step.exercise} level={null} caption={false} />
        </div>
      ) : null}

      <p className="mt-4 text-sm leading-relaxed text-dim">{step.hint}</p>

      <div className="flex items-center justify-center py-6">
        <Orologio
          seconds={countdown.remaining}
          tone="neutro"
          caption={
            fermo
              ? 'In pausa'
              : step.reps === null
                ? 'Fino al segnale'
                : 'Falle entro il segnale, poi si va avanti'
          }
        />
      </div>

      <Azione>
        {fermo ? (
          <Button full size="xl" onClick={() => { primeAudio(); countdown.start(); }}>
            Via
          </Button>
        ) : (
          <Button full size="lg" variant="secondary" onClick={() => { primeAudio(); onDone(); }}>
            Avanti
          </Button>
        )}
      </Azione>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Recupero                                                                    */
/* -------------------------------------------------------------------------- */

/** Un gruppo di un blocco solo si conta a serie, non a giri: H1 ha due serie della stessa tenuta. */
function unBloccoSolo(program: ProgramSession, group: string): boolean {
  return program.blocks.filter((block) => block.group === group).length === 1;
}

/** La scheda di ciò che arriva dopo, da leggere mentre il conto scende. */
function Anteprima({
  prossimo,
  contesto,
}: {
  readonly prossimo: GuidedStep | undefined;
  readonly contesto: Contesto;
}) {
  if (prossimo === undefined || prossimo.kind === 'rest') return null;

  if (prossimo.kind === 'warmup') {
    return (
      <Card tone="muted">
        <p className="text-xs font-semibold tracking-wide text-dim uppercase">
          {prossimo.inRamp ? 'Poi · giro di prova' : 'Poi'}
        </p>
        <p className="mt-1 text-lg leading-tight font-semibold">{prossimo.label}</p>
        <p className="mt-1 text-sm text-dim">
          {prossimo.reps === null
            ? `${String(prossimo.workSeconds)}″`
            : `${String(prossimo.reps)} ripetizioni${prossimo.perSide ? ' per lato' : ''}`}
        </p>
        {prossimo.exercise !== null ? (
          <div className="mt-3">
            <ExerciseArt slug={prossimo.exercise} level={null} caption={false} compact />
          </div>
        ) : null}
      </Card>
    );
  }

  const stazione = leggiStazione(prossimo, contesto);
  if (stazione === null) return null;
  return (
    <Card tone="muted">
      <p className="text-xs font-semibold tracking-wide text-dim uppercase">
        Poi · {prossimo.blockCode}
        {prossimo.step.totalSets > 1
          ? ` · ${unBloccoSolo(contesto.program, prossimo.group) ? 'serie' : 'giro'} ${String(prossimo.step.setIndex)} di ${String(prossimo.step.totalSets)}`
          : ''}
      </p>
      <p className="mt-1 text-lg leading-tight font-semibold">{stazione.titolo}</p>
      <Prescrizione stazione={stazione} />
      <div className="mt-3">
        <ExerciseArt slug={stazione.esercizio.slug} level={stazione.gradino} caption={false} compact />
      </div>
      <NotaVariante testo={variantNoteAt(stazione.blocco, stazione.gradino)} />
      {stazione.voltaScorsa === null ? null : (
        <p className="tabular mt-3 text-sm text-dim">
          Volta scorsa: <span className="font-semibold text-ink">{stazione.voltaScorsa}</span>
        </p>
      )}
    </Card>
  );
}

function PassoRecupero({
  step,
  prossimo,
  contesto,
  etichettaSalto = 'Salta il recupero',
  onDone,
}: {
  readonly step: GuidedRestStep;
  readonly prossimo: GuidedStep | undefined;
  readonly contesto: Contesto;
  readonly etichettaSalto?: string;
  readonly onDone: () => void;
}) {
  const countdown = useCountdown(step.seconds, { autoStart: true, onDone: signalRestOver });
  useSegnali(countdown.remaining, true);

  useEffect(() => {
    if (countdown.done) onDone();
  }, [countdown.done, onDone]);

  /*
   * Il livello del recupero è scritto apposta.
   *
   * Una transizione da trenta secondi e un recupero di giro da quarantacinque
   * si assomigliano sul cronometro e non si assomigliano per niente
   * nell'allenamento: il primo è il tempo per spostarsi, il secondo è il
   * recupero vero. Chi li confonde taglia quello sbagliato.
   */
  return (
    <div className="flex flex-1 flex-col">
      <div>
        <Badge tone={step.tier === 'transizione' ? 'neutral' : 'accent'}>{step.label}</Badge>
      </div>

      <div className="py-5">
        <Orologio seconds={countdown.remaining} tone="recupero" caption={step.hint} taglia="media" />
      </div>

      {step.task === null ? null : (
        <div className="mb-3 rounded-2xl glass-tint border border-accent bg-accent/10 p-4">
          <p className="text-xs font-semibold tracking-wide text-accent uppercase">In questa pausa</p>
          <p className="mt-1 text-base leading-snug font-semibold">{step.task}</p>
        </div>
      )}

      <Anteprima prossimo={prossimo} contesto={contesto} />

      <Azione>
        <Button full size="lg" variant="secondary" onClick={() => { primeAudio(); onDone(); }}>
          {etichettaSalto}
        </Button>
      </Azione>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Lavoro                                                                      */
/* -------------------------------------------------------------------------- */

interface PassoLavoroProps {
  readonly step: GuidedWorkStep;
  readonly contesto: Contesto;
  readonly autoStart: boolean;
  readonly onCommit: (
    sets: readonly LoggedSet[],
    tempoRispettato: boolean,
    /** Il gradino a cui la serie è stata fatta, da scrivere nel diario. */
    etichetta: { readonly label: string; readonly level: LevelIndex | null } | null,
  ) => void;
}

function PassoLavoro({ step, contesto, autoStart, onCommit }: PassoLavoroProps) {
  const cronometro = useStopwatch();
  const { start } = cronometro;
  const minimo = step.workSeconds;
  const rimasti = Math.max(0, minimo - cronometro.seconds);
  const raggiunto = minimo === 0 || cronometro.seconds >= minimo;
  useSegnali(rimasti, minimo > 0 && cronometro.running && !step.cappedHold);

  /*
   * Arrivati qui avanzando, la serie è già cominciata. La tenuta di R21 no:
   * dopo la finitura non c'è nessun passo in mezzo, e il conto partiva mentre
   * si andava alla sbarra. Lì il tempo scritto è quello vero, quindi parte al
   * tuo via.
   */
  useEffect(() => {
    /* R25: nemmeno la verticale. Le mani servono a terra, e una salita di fretta è il modo più semplice di sbagliarla. */
    if (autoStart && !step.recordActual && !step.cappedHold) start();
  }, [autoStart, start, step.recordActual, step.cappedHold]);

  const stazione = leggiStazione(step, contesto);
  const etichettaGradino =
    stazione === null || stazione.esercizio.pattern === null || stazione.gradino === null
      ? null
      : {
          label: variantLabelFor(stazione.esercizio, {
            ...initialExerciseState(stazione.esercizio),
            level: stazione.gradino,
          }),
          level: stazione.gradino,
        };
  const perSide = step.step.perSide;
  const passato = contesto.previous.get(step.blockCode);
  const suggerito = suggestedSetValue(passato, step.step.setIndex, perSide ? 'left' : null);
  const suggeritoDestra = suggestedSetValue(passato, step.step.setIndex, perSide ? 'right' : null);
  const minimoRange =
    stazione !== null && stazione.range.kind === 'range' ? stazione.range.range.min : 0;

  const [valore, setValore] = useState(suggerito?.value ?? minimoRange);
  const [sinistra, setSinistra] = useState(suggerito?.value ?? minimoRange);
  const [destra, setDestra] = useState(suggeritoDestra?.value ?? suggerito?.value ?? minimoRange);
  /*
   * Il peso da cui partire è quello dello stato, se c'è (A18): dopo una
   * zavorra o un manubrio accettati, precompilare il peso della volta scorsa
   * faceva salvare il peso vecchio a chi non lo correggeva, e lo stato
   * tornava indietro.
   */
  /*
   * R14d: con un manubrio scelto e non ancora preso, lo stato è il manubrio
   * nuovo. Il campo parte dal peso di prima: lasciato com'è non deve mai
   * alzare un numero.
   */
  const kgDalloStato =
    contesto.manubriInAttesa.get(stazione?.esercizio.slug ?? step.exercise)?.B ??
    contesto.states.get(stazione?.esercizio.slug ?? step.exercise)?.loadKg ??
    0;
  /*
   * Sui manubri lo stato accettato è un tetto, «al massimo +2,5 kg», non il
   * peso che si ha in mano (R14d): precompilarlo faceva registrare 14,5 kg a
   * chi era rimasto a 12, e la leva dopo proponeva 17 (R-7). Lì si parte dal
   * peso della volta scorsa, e il peso vero lo scrive l'atleta. La zavorra
   * invece si aggiunge a passi esatti: lì vale lo stato.
   */
  const [kg, setKg] = useState(
    pesoIniziale(
      stazione?.esercizio.loadPolicy === 'inherent',
      kgDalloStato,
      /* B20: i kg della volta scorsa solo se presi allo stesso gradino. */
      stazione === null
        ? 0
        : kgDellaVoltaScorsa(
            stazione.esercizio,
            passato,
            suggerito?.loadKg ?? 0,
            contesto.states.get(stazione.esercizio.slug)?.level ?? stazione.gradino,
          ),
    ),
  );

  /* La serie è cominciata: da qui in poi comanda la registrazione. */
  const partita = cronometro.running || cronometro.seconds > 0;

  const registra = (valori?: { readonly tutti: number }): void => {
    const comune = { rir: null, loadKg: kg, heartRate: null, note: null } as const;
    const sets: LoggedSet[] = perSide
      ? [
          { setIndex: step.step.setIndex, side: 'left', value: valori?.tutti ?? sinistra, ...comune },
          { setIndex: step.step.setIndex, side: 'right', value: valori?.tutti ?? destra, ...comune },
        ]
      : [{ setIndex: step.step.setIndex, side: null, value: valori?.tutti ?? valore, ...comune }];
    onCommit(sets, raggiunto, etichettaGradino);
  };

  /*
   * Le stazioni a tempo fisso si chiudono da sole allo scadere, con il valore
   * che la scheda prescrive. `chiuso` evita la doppia registrazione: l'effetto
   * gira a ogni ridisegno finché il componente non viene smontato.
   */
  const chiuso = useRef(false);
  const autoCompleta = step.autoComplete && minimo > 0;
  useEffect(() => {
    if (!autoCompleta || !partita || !raggiunto || chiuso.current) return;
    chiuso.current = true;
    onCommit(
      perSide
        ? [
            { setIndex: step.step.setIndex, side: 'left', value: minimo / 2, rir: null, loadKg: 0, heartRate: null, note: null },
            { setIndex: step.step.setIndex, side: 'right', value: minimo / 2, rir: null, loadKg: 0, heartRate: null, note: null },
          ]
        : [{ setIndex: step.step.setIndex, side: null, value: minimo, rir: null, loadKg: 0, heartRate: null, note: null }],
      true,
      null,
    );
  }, [autoCompleta, partita, raggiunto, minimo, perSide, step.step.setIndex, onCommit]);

  /*
   * R21: il dead hang della decompressione scrive il tempo vero. Prima si
   * chiudeva da solo a 30″, anche per chi era sceso a 12: il diario diceva 30
   * a tutti. Allo scadere il conto si ferma e si chiede; prima, «Ho mollato»
   * scrive i secondi tenuti. Niente si scrive da solo, e la domanda vive solo
   * qui: se l'app si chiude con la domanda aperta, Z1 riparte da «Via».
   */
  const tempoVero = step.recordActual && minimo > 0;
  const [domanda, setDomanda] = useState<'nessuna' | 'segnale' | 'quanti'>('nessuna');
  const [dichiarati, setDichiarati] = useState('');
  const { stop } = cronometro;
  useEffect(() => {
    if (!tempoVero || !cronometro.running || !raggiunto) return;
    stop();
    setDomanda('segnale');
  }, [tempoVero, cronometro.running, raggiunto, stop]);
  const scriviTenuta = (tenuti: number): void => {
    if (chiuso.current) return;
    chiuso.current = true;
    onCommit(
      [{ setIndex: step.step.setIndex, side: null, value: tenuti, rir: null, loadKg: 0, heartRate: null, note: null }],
      true,
      null,
    );
  };

  if (stazione === null || stazione.range.kind !== 'range') {
    return <Notice tone="warn">Blocco {step.blockCode} non trovato nella scheda.</Notice>;
  }

  const { blocco, esercizio, load } = stazione;
  const unita = esercizio.measurement === 'seconds' ? 'sec' : 'rip';

  const testata = (
    <>
      <div className="flex items-center gap-2">
        <Badge tone="accent">{step.blockCode}</Badge>
        {step.step.totalSets > 1 ? (
          <span className="text-xs text-dim">
            {unBloccoSolo(contesto.program, step.group) ? 'serie' : 'giro'} {step.step.setIndex} di {step.step.totalSets}
          </span>
        ) : null}
      </div>
      <h2 className="mt-3 text-2xl leading-tight font-semibold">{stazione.titolo}</h2>
      <Prescrizione stazione={stazione} />
    </>
  );

  /* ---------------------------------------------------------------------- */
  /* R25: tenuta con tetto (la verticale di H1)                              */
  /* ---------------------------------------------------------------------- */
  if (step.cappedHold && blocco.prescription.kind === 'seconds') {
    return (
      <TenutaConTetto
        step={step}
        stazione={stazione}
        minimo={blocco.prescription.min}
        tetto={blocco.prescription.max}
        etichetta={etichettaGradino}
        unBloccoSolo={unBloccoSolo(contesto.program, step.group)}
        onCommit={onCommit}
      />
    );
  }

  /* ---------------------------------------------------------------------- */
  /* R21: tenuta con il tempo vero                                           */
  /* ---------------------------------------------------------------------- */
  if (tempoVero) {
    const bersaglio = minimo;
    const scritti = tenutaDichiarata(dichiarati, bersaglio);
    return (
      <div className="flex flex-1 flex-col">
        <div className="flex items-center gap-2">
          <Badge tone="accent">{step.blockCode}</Badge>
        </div>
        <h2 className="mt-3 text-2xl leading-tight font-semibold">{stazione.titolo}</h2>
        <p className="mt-1 text-sm text-dim">Bersaglio {bersaglio}″, o finché la presa regge</p>
        {partita ? null : (
          <>
            <p className="mt-3 text-sm leading-snug">
              Se la presa sta per cedere prima del segnale, scendi sui piedi e tocca «Ho mollato»:
              si scrive il tempo che hai tenuto. Non lasciarti cadere e non dondolare per arrivare
              a {bersaglio}.
            </p>
            <div className="mt-4">
              <ExerciseArt slug={esercizio.slug} level={stazione.gradino} caption={false} compact />
            </div>
          </>
        )}

        {domanda === 'nessuna' ? (
          <>
            <div className="flex items-center justify-center py-6">
              <Orologio
                seconds={partita ? rimasti : bersaglio}
                tone="neutro"
                caption={partita ? 'Fino al segnale' : 'Parte al tuo via'}
              />
            </div>
            <Azione>
              {partita ? (
                <Button
                  full
                  size="lg"
                  variant="secondary"
                  onClick={() => {
                    const tenuti = tenutaMollata(cronometro.seconds);
                    /* Sotto un secondo è un tocco sbagliato: si torna a «Via». */
                    if (tenuti === null) {
                      cronometro.reset();
                      return;
                    }
                    scriviTenuta(tenuti);
                  }}
                >
                  Ho mollato
                </Button>
              ) : (
                <Button full size="xl" onClick={() => { primeAudio(); start(); }}>
                  Via
                </Button>
              )}
            </Azione>
          </>
        ) : domanda === 'segnale' ? (
          <>
            <p className="py-6 text-center text-xl font-semibold">Hai tenuto fino al segnale?</p>
            <Azione>
              <div className="space-y-3">
                <Button full size="xl" onClick={() => { scriviTenuta(bersaglio); }}>
                  Sì, {bersaglio}″
                </Button>
                <Button full size="lg" variant="secondary" onClick={() => { setDomanda('quanti'); }}>
                  No, ho mollato prima
                </Button>
              </div>
            </Azione>
          </>
        ) : (
          <>
            <div className="py-6">
              <label htmlFor="tenuta-secondi" className="mb-2 block text-sm font-medium text-dim">
                Quanti secondi hai tenuto?
              </label>
              <input
                id="tenuta-secondi"
                type="number"
                inputMode="numeric"
                min={1}
                max={bersaglio - 1}
                step={1}
                value={dichiarati}
                onChange={(event) => { setDichiarati(event.target.value); }}
                className="tabular h-16 w-full rounded-full border border-line-strong/70 bg-surface/85 text-center text-3xl font-semibold text-ink"
              />
            </div>
            <Azione>
              <Button
                full
                size="xl"
                disabled={scritti === null}
                onClick={() => { if (scritti !== null) scriviTenuta(scritti); }}
              >
                Registra
              </Button>
            </Azione>
          </>
        )}
      </div>
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Stazione a tempo fisso: solo il conto                                   */
  /* ---------------------------------------------------------------------- */
  if (autoCompleta) {
    return (
      <div className="flex flex-1 flex-col">
        {testata}
        <NotaVariante testo={variantNoteAt(blocco, stazione.gradino)} />
        <div className="mt-4">
          <ExerciseArt slug={esercizio.slug} level={stazione.gradino} caption={false} compact />
        </div>

        <div className="flex items-center justify-center py-6">
          <Orologio
            seconds={partita ? rimasti : minimo}
            tone="neutro"
            caption={partita ? 'Fino al segnale' : 'Parte al tuo via'}
          />
        </div>

        <Azione>
          {partita ? (
            <Button
              full
              size="lg"
              variant="secondary"
              onClick={() => {
                if (chiuso.current) return;
                chiuso.current = true;
                /* Chiusa prima: si scrive il tempo fatto davvero, non quello prescritto. */
                registra({ tutti: perSide ? Math.floor(cronometro.seconds / 2) : cronometro.seconds });
              }}
            >
              Chiudi prima
            </Button>
          ) : (
            <Button full size="xl" onClick={() => { primeAudio(); start(); }}>
              Via
            </Button>
          )}
        </Azione>
      </div>
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Stazione da registrare                                                  */
  /* ---------------------------------------------------------------------- */
  return (
    <div className="flex flex-1 flex-col">
      {testata}

      {/*
        A serie partita la figura e la nota per esteso non ci sono più: le hai
        lette nel recupero, dieci secondi fa, ed è lì che si legge. Qui lo
        spazio serve al conto e ai numeri da scrivere, che devono stare tutti
        sopra il pulsante senza scorrere. Della nota resta la prima riga, che è
        quella che dice cosa fare — «un piede sul box», «kettlebell in racked».
        Chi arriva senza passare dal recupero — riprendendo, o tornando
        indietro — non è partito, e vede tutto.
      */}
      {partita ? (
        variantNoteAt(blocco, stazione.gradino) === undefined ? null : (
          <p className="mt-2 line-clamp-2 text-sm leading-snug text-dim">{variantNoteAt(blocco, stazione.gradino)}</p>
        )
      ) : (
        <>
          <NotaVariante testo={variantNoteAt(blocco, stazione.gradino)} />
          <div className="mt-4">
            <ExerciseArt slug={esercizio.slug} level={stazione.gradino} caption={false} compact />
          </div>
        </>
      )}

      <div className="py-4">
        <Orologio
          taglia="media"
          seconds={partita ? (raggiunto ? cronometro.seconds : rimasti) : minimo}
          tone={raggiunto && partita && minimo > 0 ? 'pronto' : 'neutro'}
          caption={
            minimo === 0
              ? 'Tieni la posizione finché reggi la forma'
              : !partita
                ? `Deve durare almeno ${String(minimo)}″`
                : raggiunto
                  ? 'Tempo rispettato: chiudi quando hai finito'
                  : 'Non chiuderla prima'
          }
        />
        {partita && !raggiunto ? (
          <div className="text-center">
            <button
              type="button"
              onClick={() => { cronometro.reset(); start(); }}
              className="min-h-11 px-4 text-xs text-dim underline underline-offset-4"
            >
              Non ero pronto: fai ripartire il tempo
            </button>
          </div>
        ) : null}
      </div>

      {partita ? (
        <Card>
          {perSide ? (
            <div className="space-y-3">
              <NumberStepper label={`Sinistra (${unita})`} value={sinistra} onChange={setSinistra} />
              <NumberStepper label={`Destra (${unita})`} value={destra} onChange={setDestra} />
            </div>
          ) : (
            <NumberStepper
              label={esercizio.measurement === 'seconds' ? 'Secondi tenuti' : 'Ripetizioni fatte'}
              value={valore}
              onChange={setValore}
            />
          )}
          {load.recordable ? (
            <div className="mt-3">
              {contesto.manubriInAttesa.get(esercizio.slug) === undefined ? null : (
                <p className="mb-2 text-sm leading-relaxed text-dim">{contesto.manubriInAttesa.get(esercizio.slug)?.testo}</p>
              )}
              {/* I manubri vanno a passi di 1 kg fino a 10 (D-19 b); la zavorra a 2,5. */}
              <NumberStepper
                label="Peso"
                value={kg}
                onChange={setKg}
                step={esercizio.loadPolicy === 'inherent' ? 1 : 2.5}
                unit="kg"
              />
            </div>
          ) : null}
        </Card>
      ) : null}

      <Azione>
        {partita ? (
          <Button full size="xl" onClick={() => { registra(); }}>
            Fatto
          </Button>
        ) : (
          <Button full size="xl" onClick={() => { primeAudio(); start(); }}>
            Via
          </Button>
        )}
      </Azione>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* R25: la tenuta con tetto                                                    */
/* -------------------------------------------------------------------------- */

/**
 * La verticale di H1 (T-44).
 *
 * Parte solo al «Via»: le mani servono a terra. Cinque secondi per salire,
 * che non si contano; poi un bip e il conto da 0, un bip al minimo, un
 * preavviso e «Scendi» al tetto, dove il conto si ferma. Il valore scritto
 * non supera mai il tetto: lasciato correre, resta il tetto. Prima del
 * segnale «Ho mollato» scrive i secondi tenuti; dopo, la domanda.
 */
function TenutaConTetto({
  step,
  stazione,
  minimo,
  tetto,
  etichetta,
  unBloccoSolo: aSerie,
  onCommit,
}: {
  readonly step: GuidedWorkStep;
  readonly stazione: Stazione;
  readonly minimo: number;
  readonly tetto: number;
  readonly etichetta: { readonly label: string; readonly level: LevelIndex | null } | null;
  readonly unBloccoSolo: boolean;
  readonly onCommit: PassoLavoroProps['onCommit'];
}) {
  const cronometro = useStopwatch();
  const { start, stop } = cronometro;
  const [domanda, setDomanda] = useState<'nessuna' | 'segnale' | 'quanti'>('nessuna');
  const [dichiarati, setDichiarati] = useState('');
  const chiuso = useRef(false);
  const segnali = segnaliTenuta(minimo, tetto);
  const fase = faseTenuta(cronometro.seconds, tetto);
  const tenuti = fase.fase === 'tieni' ? Math.floor(fase.tenuti) : fase.fase === 'tetto' ? tetto : 0;
  const partita = cronometro.running || cronometro.seconds > 0;

  /* I segnali, una volta ciascuno: il via della tenuta, il minimo, il preavviso, «Scendi». */
  const suonati = useRef(new Set<string>());
  useEffect(() => {
    if (!cronometro.running) return;
    const suona = (chiave: string, fai: () => void): void => {
      if (suonati.current.has(chiave)) return;
      suonati.current.add(chiave);
      fai();
    };
    if (fase.fase === 'tieni' && tenuti >= 0) suona('via', () => { beep('tick'); });
    if (fase.fase === 'tieni' && tenuti >= segnali.minimo) suona('minimo', () => { beep('done'); });
    if (fase.fase === 'tieni' && tenuti >= segnali.preavviso) suona('preavviso', () => { beep('tick'); });
    if (fase.fase === 'tetto') {
      suona('scendi', () => {
        vibrate([180, 80, 180]);
        beep('done');
      });
      stop();
      setDomanda('segnale');
    }
  }, [cronometro.running, fase.fase, tenuti, segnali, stop]);

  const scrivi = (valore: number): void => {
    if (chiuso.current) return;
    chiuso.current = true;
    const v = Math.min(tetto, valore);
    onCommit(
      [{ setIndex: step.step.setIndex, side: null, value: v, rir: null, loadKg: 0, heartRate: null, note: null }],
      v >= minimo,
      etichetta,
    );
  };

  const scritti = tenutaDichiarata(dichiarati, tetto);
  const nota = variantNoteAt(stazione.blocco, stazione.gradino);

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center gap-2">
        <Badge tone="accent">{step.blockCode}</Badge>
        {step.step.totalSets > 1 ? (
          <span className="text-xs text-dim">
            {aSerie ? 'serie' : 'giro'} {step.step.setIndex} di {step.step.totalSets}
          </span>
        ) : null}
      </div>
      <h2 className="mt-3 text-2xl leading-tight font-semibold">{stazione.titolo}</h2>
      <p className="mt-1 text-sm text-dim">
        {minimo}-{tetto}″ · il conto si ferma a {tetto}″ · mai a cedere
      </p>

      {partita ? null : (
        <>
          <NotaVariante testo={nota} />
          {step.step.setIndex === 1 ? (
            <div className="mt-3 space-y-2" data-testid="prima-del-via">
              {NOTE_PRIMA_DEL_VIA.map((testo) => (
                <p key={testo} className="text-sm leading-snug">
                  {testo}
                </p>
              ))}
            </div>
          ) : null}
          <div className="mt-4">
            <ExerciseArt slug={stazione.esercizio.slug} level={stazione.gradino} caption={false} compact />
          </div>
        </>
      )}

      {domanda === 'nessuna' ? (
        <>
          <div className="flex items-center justify-center py-6">
            {!partita ? (
              <Orologio seconds={tetto} tone="neutro" caption="Parte al tuo via: prima 5″ per salire" />
            ) : fase.fase === 'sali' ? (
              <Orologio seconds={fase.mancano} tone="recupero" caption="Sali: il conto parte dopo" />
            ) : (
              <Orologio
                seconds={tenuti}
                tone={tenuti >= minimo ? 'pronto' : 'neutro'}
                caption={
                  tenuti >= segnali.preavviso
                    ? `A ${String(tetto)}″ scendi`
                    : tenuti >= minimo
                      ? 'Minimo fatto: al primo segno, scendi'
                      : `Il minimo è ${String(minimo)}″`
                }
              />
            )}
          </div>
          <Azione>
            {partita ? (
              <Button
                full
                size="lg"
                variant="secondary"
                onClick={() => {
                  const valore = tenutaConTettoMollata(cronometro.seconds, tetto);
                  /* Durante la salita o sotto un secondo è un tocco sbagliato: si torna a «Via». */
                  if (valore === null) {
                    cronometro.reset();
                    suonati.current.clear();
                    return;
                  }
                  scrivi(valore);
                }}
              >
                Ho mollato
              </Button>
            ) : (
              <Button full size="xl" onClick={() => { primeAudio(); start(); }}>
                Via
              </Button>
            )}
          </Azione>
        </>
      ) : domanda === 'segnale' ? (
        <>
          <p className="py-6 text-center text-xl font-semibold">Hai tenuto fino al segnale?</p>
          <Azione>
            <div className="space-y-3">
              <Button full size="xl" onClick={() => { scrivi(tetto); }}>
                Sì, {tetto}″
              </Button>
              <Button full size="lg" variant="secondary" onClick={() => { setDomanda('quanti'); }}>
                No, sono sceso prima
              </Button>
            </div>
          </Azione>
        </>
      ) : (
        <>
          <div className="py-6">
            <label htmlFor="tenuta-tetto-secondi" className="mb-2 block text-sm font-medium text-dim">
              Quanti secondi hai tenuto?
            </label>
            <input
              id="tenuta-tetto-secondi"
              type="number"
              inputMode="numeric"
              min={1}
              max={tetto - 1}
              step={1}
              value={dichiarati}
              onChange={(event) => { setDichiarati(event.target.value); }}
              className="tabular h-16 w-full rounded-full border border-line-strong/70 bg-surface/85 text-center text-3xl font-semibold text-ink"
            />
          </div>
          <Azione>
            <Button
              full
              size="xl"
              disabled={scritti === null}
              onClick={() => { if (scritti !== null) scrivi(scritti); }}
            >
              Registra
            </Button>
          </Azione>
        </>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* L15: la scheda prima della prima verticale                                  */
/* -------------------------------------------------------------------------- */

/**
 * Una volta sola, prima della prima serie di H1 (T-47). La lista è una
 * domanda, non una spiegazione: l'app non collega mai un sintomo a una di
 * quelle condizioni. La risposta è un bottone, e nessun testo dell'atleta
 * entra in un calcolo (L12).
 */
function SchedaInversioni({
  dopoSalta,
  onScelta,
  onContinua,
}: {
  readonly dopoSalta: boolean;
  readonly onScelta: (esito: 'ok' | 'salta') => void;
  readonly onContinua: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col" data-testid="scheda-inversioni">
      <h2 className="text-2xl leading-tight font-semibold">{TITOLO_SCHEDA_INVERSIONI}</h2>
      {dopoSalta ? (
        <p className="mt-4 text-base leading-relaxed">{TESTO_DOPO_SALTA}</p>
      ) : (
        <p className="mt-4 text-base leading-relaxed">{TESTO_SCHEDA_INVERSIONI}</p>
      )}
      <Azione>
        {dopoSalta ? (
          <Button full size="xl" onClick={onContinua}>
            Continua
          </Button>
        ) : (
          <div className="space-y-3">
            <Button full size="lg" variant="secondary" onClick={() => { onScelta('salta'); }}>
              {BOTTONE_SALTA}
            </Button>
            <Button full size="xl" onClick={() => { onScelta('ok'); }}>
              {BOTTONE_COMINCIO}
            </Button>
          </div>
        )}
      </Azione>
    </div>
  );
}
