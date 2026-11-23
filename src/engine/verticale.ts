/**
 * La verticale nella Seduta 3: testi e regole che non stanno altrove.
 *
 * Specifica: training/reports/2026-11-22-training-verticale.md (R24, R25,
 * L15, T-42…T-48; D-24 a, D-25 sì, D-26 sì, Alessio 2026-11-23).
 *
 * Qui niente importa da `progression.ts`: è lui a leggere i testi di qui.
 */
import { CIRCUIT_SESSIONS } from '../data/circuit.ts';
import { getExercise } from '../data/exercises.ts';
import { getProgressionScale } from '../data/progressions.ts';
import { WEEK_ZERO_TESTS } from '../data/tests.ts';
import type {
  ExerciseSlug,
  ExerciseState,
  LoggedSession,
  ProgramBlock,
  ProgramSession,
  TestId,
} from '../types/index.ts';

/* -------------------------------------------------------------------------- */
/* Testi della revisione e della fine seduta (consigli 4.4, §4)                */
/* -------------------------------------------------------------------------- */

/** Fine seduta su un blocco con tetto, al posto di «servono 3 serie complete». */
export const TESTO_FINE_SEDUTA_TENUTA =
  'La verticale si giudica sulle ultime due sedute, nella revisione della settimana: oggi resta tutto com’è.';

/** Gradino 1, tutte le serie sotto il minimo: niente da cambiare. */
export function verdettoGradinoUno(nome: string, minimo: number, numeri: string): {
  readonly title: string;
  readonly evidence: string;
  readonly change: string;
  readonly caution: string;
} {
  return {
    title: `${nome}: sotto i ${String(minimo)}″ al gradino 1`,
    evidence: `${numeri} Sotto il minimo su tutte le serie, al gradino più basso della scala.`,
    change:
      'Niente da cambiare: non c’è un gradino più facile e non c’è un test da rifare. Resta al gradino 1 e scendi al primo segno, senza forzare.',
    caution:
      'Se i polsi o le spalle fanno male anche dopo la seduta, fermati e parlane con un medico o un fisioterapista.',
  };
}

/** Al tetto del blocco, tutte le serie piene: qui il blocco si ferma (D-26). */
export function testoTettoDiGradino(nome: string, massimo: number, gradino: number): string {
  return `${nome}: ${String(massimo)}″ pieni al gradino ${String(gradino)} in tutte le serie. Qui il blocco si ferma: la verticale libera, i gradini 5 e 6, chiede di saper uscire cadendo di lato, e non posso insegnartelo né controllarlo da un telefono. Resta al ${String(gradino)}: se vuoi la verticale libera, impara l’uscita con un istruttore che ti guarda.`;
}

/** La cautela di una salita di gradino su un blocco a secondi (vale anche per l'hollow hold). */
export function cautelaSalitaInSecondi(minimo: number): string {
  return `Al gradino nuovo si riparte da ${String(minimo)}″: se non arrivano, scendi prima di cedere e scrivi il tempo vero. È normale perdere qualche secondo.`;
}

/* -------------------------------------------------------------------------- */
/* L15 — Posizioni a testa in basso (limiti 1.7)                               */
/* -------------------------------------------------------------------------- */

export const TITOLO_SCHEDA_INVERSIONI = 'Prima della prima verticale';

export const TESTO_SCHEDA_INVERSIONI =
  'La verticale si fa a testa in giù, e stare a testa in giù non va bene per tutti. Se hai la pressione alta, anche se è curata, glaucoma o un altro problema agli occhi, un problema alla testa o al collo, reflusso, se sei in gravidanza, o se un medico ti ha detto di evitare le posizioni a testa in giù, salta questo blocco e chiedine prima a un medico: io non posso valutarlo. Vale anche per il pike push-up, che porta la testa in basso.';

export const BOTTONE_SALTA = 'Salta la verticale';
export const BOTTONE_COMINCIO = 'Nessuna di queste, comincio';

export const TESTO_DOPO_SALTA =
  'Fatto: niente verticale e niente pike push-up finché non li riattivi dalle impostazioni. Non ti propongo un sostituto: quello lo decide chi ti conosce.';

/** Al posto del pike push-up, nel piano della Seduta 2, dopo «Salta». */
export const TESTO_PIKE_FUORI =
  'Pike push-up: fuori, come hai scelto prima della verticale. Non ti propongo un sostituto: lo riattivi dalle impostazioni quando un medico ti ha dato l’ok.';

/** La nota prima del «Via», alla serie 1 di ogni H1. */
export const NOTE_PRIMA_DEL_VIA: readonly string[] = [
  'Fino al primo segno, mai a cedere: gomiti che si piegano, spalle che cedono, polsi che fanno male, pressione forte alla testa o agli occhi. Al primo, scendi: a testa in giù un cedimento è una caduta.',
  'Un metro e mezzo libero intorno: niente kettlebell né manubri a terra. Scalzo o con le scarpe, mai in calze. Volume acceso: il conto si sente, non si guarda.',
  'Se dopo la discesa la testa gira o la vista si annebbia, per oggi niente più verticale; se non passa in pochi minuti, chiedi aiuto.',
];

/** La scelta registrata sulla scheda di L15. */
export interface SceltaInversioni {
  /** Il giorno della scelta, YYYY-MM-DD: l'id della decisione è `inversioni:<data>`. */
  readonly data: string;
  readonly esito: 'ok' | 'salta';
}

export function idSceltaInversioni(scelta: SceltaInversioni): string {
  return `inversioni:${scelta.data}`;
}

/* -------------------------------------------------------------------------- */
/* Gradini a testa in basso e piano senza inversioni                           */
/* -------------------------------------------------------------------------- */

/**
 * `true` se tutti i gradini della scala dell'esercizio sono a testa in basso:
 * la verticale e il pike push-up (T-46). Un esercizio senza scala no.
 */
export function eserciziATestaInGiu(slug: ExerciseSlug): boolean {
  const pattern = getExercise(slug).pattern;
  return pattern !== null && getProgressionScale(pattern).steps.every((step) => step.headDown);
}

/**
 * `true` se il blocco esce dal piano con «Salta la verticale».
 *
 * Sono i blocchi i cui gradini sono tutti a testa in basso: H1 della Seduta 3
 * e il pike push-up della Seduta 2 (L15). Lo decide il dato, non un elenco di
 * codici: un blocco nuovo a testa in giù esce da solo.
 */
export function bloccoATestaInGiu(
  block: ProgramBlock,
  testaInGiu: (slug: ExerciseSlug) => boolean,
): boolean {
  return testaInGiu(block.exercise);
}

/**
 * La seduta come la vede chi ha scelto «Salta la verticale».
 *
 * Escono i blocchi a testa in giù e i passi di riscaldamento che li preparano
 * (le oscillazioni dei polsi). Il resto non cambia: la Seduta 2 resta con due
 * stazioni nel Tri-set A, e la sua nota dice perché (`TESTO_PIKE_FUORI`). Con
 * `esito` diverso da `salta` la seduta è quella della scheda, identica.
 */
export function sedutaPerLeInversioni(
  session: ProgramSession,
  esito: SceltaInversioni['esito'] | null,
  testaInGiu: (slug: ExerciseSlug) => boolean = eserciziATestaInGiu,
): ProgramSession {
  if (esito !== 'salta') return session;
  const fuori = session.blocks.filter((block) => bloccoATestaInGiu(block, testaInGiu));
  if (fuori.length === 0) return session;
  const codiciFuori = new Set(fuori.map((block) => block.code));
  const restano = session.blocks.filter((block) => !codiciFuori.has(block.code));
  /* Un gruppo che resta vuoto si porta via anche il compito della sua pausa. */
  const gruppi = new Set(restano.map((block) => block.group));
  const pauseTasks =
    session.pauseTasks === undefined
      ? undefined
      : Object.fromEntries(Object.entries(session.pauseTasks).filter(([gruppo]) => gruppi.has(gruppo)));
  const warmupSteps = session.warmupSteps?.filter(
    (passo) => passo.prepara === undefined || !codiciFuori.has(passo.prepara),
  );
  /* Il pike esce dal Tri-set A: la nota lo dice al posto del blocco. */
  const fuoriDaUnTriSet = fuori.some((block) => gruppi.has(block.group));
  return {
    ...session,
    blocks: restano,
    ...(warmupSteps === undefined ? {} : { warmupSteps }),
    ...(pauseTasks === undefined ? {} : { pauseTasks }),
    ...(fuoriDaUnTriSet ? { note: [TESTO_PIKE_FUORI, session.note].filter((x) => x !== undefined).join(' ') } : {}),
  };
}

/** Le quattro sedute come le vede chi ha fatto quella scelta. */
export function programmaPer(esito: SceltaInversioni['esito'] | null): readonly ProgramSession[] {
  if (esito !== 'salta') return CIRCUIT_SESSIONS;
  return CIRCUIT_SESSIONS.map((session) => sedutaPerLeInversioni(session, esito));
}

/**
 * Gli esercizi che con quella scelta non sono in nessun piano: niente verdetti,
 * niente leve, niente proposte dai ritest (L15).
 */
export function eserciziFuori(esito: SceltaInversioni['esito'] | null): ReadonlySet<ExerciseSlug> {
  if (esito !== 'salta') return new Set();
  const dentro = new Set(programmaPer(esito).flatMap((session) => session.blocks.map((block) => block.exercise)));
  return new Set(
    CIRCUIT_SESSIONS.flatMap((session) => session.blocks.map((block) => block.exercise)).filter(
      (slug) => !dentro.has(slug),
    ),
  );
}

/**
 * I test che con quella scelta non si fanno (B21): con «Salta» il pike push-up,
 * il cui esercizio è a testa in basso. Non si propongono, non mancano, e il
 * giro si chiude senza.
 */
export function testiFuori(esito: SceltaInversioni['esito'] | null): ReadonlySet<TestId> {
  if (esito !== 'salta') return new Set();
  return new Set(WEEK_ZERO_TESTS.filter((test) => eserciziATestaInGiu(test.exercise)).map((test) => test.id));
}

/** `true` se la seduta ha un blocco che chiede la scheda di L15 prima di partire. */
export function chiedeLaSchedaInversioni(session: ProgramSession): boolean {
  return session.blocks.some((block) => block.cappedHold === true && eserciziATestaInGiu(block.exercise));
}

/* -------------------------------------------------------------------------- */
/* Ingresso a 1 (programmi 2.6, §2)                                            */
/* -------------------------------------------------------------------------- */

/**
 * `true` se una seduta chiusa ha una voce dell'esercizio in quel blocco.
 *
 * Fino ad allora il gradino della verticale è quello di R1, anche con uno
 * stato salvato: lo Shadow la aveva fra le alternative, e uno stato di mesi
 * fa non dice niente di oggi.
 */
export function bloccoGiaFatto(
  sedute: readonly LoggedSession[],
  sessionId: string,
  blockCode: string,
  slug: ExerciseSlug,
): boolean {
  return sedute.some(
    (seduta) =>
      seduta.status === 'completed' &&
      seduta.sessionId === sessionId &&
      seduta.exercises.some(
        (voce) => voce.blockCode === blockCode && voce.exercise === slug && voce.sets.length > 0,
      ),
  );
}

/**
 * Gli stati con l'ingresso applicato, e gli esercizi il cui stato va scritto
 * alla chiusura anche se non cambia (perché quello salvato è un altro).
 *
 * Vale per i blocchi con tetto (`cappedHold`): l'unico è H1. È una discesa, o
 * niente: non passa da cancelli né da R13.
 */
export function conIngresso(
  session: ProgramSession,
  stati: ReadonlyMap<ExerciseSlug, ExerciseState>,
  sedute: readonly LoggedSession[],
  calcolato: (slug: ExerciseSlug) => ExerciseState,
): { readonly stati: ReadonlyMap<ExerciseSlug, ExerciseState>; readonly daRiscrivere: ReadonlySet<ExerciseSlug> } {
  const out = new Map(stati);
  const daRiscrivere = new Set<ExerciseSlug>();
  for (const block of session.blocks) {
    if (block.cappedHold !== true) continue;
    if (bloccoGiaFatto(sedute, session.id, block.code, block.exercise)) continue;
    const ingresso = calcolato(block.exercise);
    const salvato = stati.get(block.exercise);
    if (salvato !== undefined && salvato.level === ingresso.level) continue;
    out.set(block.exercise, ingresso);
    daRiscrivere.add(block.exercise);
  }
  return { stati: out, daRiscrivere };
}

/** Il gradino mostrato in un blocco con tetto: uno stato sopra il tetto si mostra al tetto. */
export function gradinoNelBlocco<L extends number | null>(block: ProgramBlock, level: L): L {
  if (level === null || block.maxLevel === undefined) return level;
  return (level > block.maxLevel ? block.maxLevel : level) as L;
}
