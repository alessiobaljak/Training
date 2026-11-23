/*
 * 29 — La verticale nella Seduta 3 (R24, R25, R1 riga 3 rev., L15; T-42…T-48). training-quality, 2026-11-23.
 *
 * Uso (dalla scratchpad, su copie `git archive` con node_modules collegato; mai dal tree principale):
 *   node --experimental-strip-types quality/scripts/29-verticale.mts <radice-nuova> <radice-di-prima>
 * Le radici si importano per percorso assoluto: due grafi di moduli separati nello stesso processo.
 *
 * Attesi dal testo della specifica training/reports/2026-11-22-training-verticale.md (§1-§5, T-42…T-48) e
 * da BOUNDARIES L15, non dal codice. Righe «OK» / «NO» / «INFO». Parti:
 *   A  dati (T-42, T-43, T-48): blocco, durate (modello indipendente, stima 25″), massimo R19, volume, catalogo
 *   B  R1 riga 3 rev. e ingresso (T-46): ogni esercizio, ogni test, radice nuova contro quella di prima
 *   C  revisione (T-45): H.3-H.8, H.12, E2, E3, ricerca casuale degli invarianti, A2 e B3 invariati
 *   D  fine seduta (H.11) e A2/B3 invariati a fine seduta
 *   E  player (T-44): funzioni pure, lettura statica di TenutaConTetto (un solo onCommit, col tetto)
 *   F  L15 (T-47): piani, verdetti, test dei giri, scheda
 */
type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
import { readFileSync } from 'node:fs';

const [NUOVA, PRIMA] = process.argv.slice(2) as [string, string];
if (NUOVA === undefined || PRIMA === undefined) throw new Error('uso: <radice-nuova> <radice-di-prima>');

let no = 0;
const riga = (ok: boolean | null, id: string, testo: string): void => {
  if (ok === false) no += 1;
  console.log(`${ok === null ? 'INFO' : ok ? 'OK  ' : 'NO  '} ${id.padEnd(7)} ${testo}`);
};

async function carica(r: string) {
  const m = async (p: string): Promise<Any> => import(`${r}/src/${p}`);
  return {
    CD: await m('data/circuit.ts'), E: await m('data/exercises.ts'), P: await m('data/progressions.ts'),
    DV: await m('data/deviations.ts'), ART: await m('data/exercise-art.ts'), T: await m('data/tests.ts'),
    C: await m('engine/circuit.ts'), PR: await m('engine/progression.ts'), RG: await m('engine/ranges.ts'),
    RV: await m('engine/review.ts'), SC: await m('engine/schedule.ts'), DT: await m('engine/dates.ts'),
    DR: await m('engine/draft.ts'),
  };
}
const N = await carica(NUOVA);
const V = await carica(PRIMA);
const VX: Any = await import(`${NUOVA}/src/engine/verticale.ts`);

const sess = (X: Any, id: string): Any => X.CD.CIRCUIT_SESSIONS.find((s: Any) => s.id === id);
const ID4 = ['circuito-1', 'circuito-2', 'circuito-3', 'circuito-4'];
const est = (X: Any, s: Any, w = 1, st: Any = new Map()): number => X.C.estimatedSeconds(X.C.buildGuidedPlan(s, w, st));
const mmss = (s: number): string => `${String(Math.floor(s / 60))}:${String(s % 60).padStart(2, '0')}`;
const S3 = sess(N, 'circuito-3');
const H1 = S3.blocks.find((b: Any) => b.code === 'H1');
const VERT = 'verticale-al-muro';
const PIKE = 'pike-pushup-piedi-rialzati';

/* ============================================================== A · dati */
{
  const imp = (s: Any): string[] => s.blocks.map((b: Any) => `${String(b.code)} ${String(b.exercise)}`);
  const s3v = sess(V, 'circuito-3');
  riga(JSON.stringify(imp(S3)) === JSON.stringify(['H1 verticale-al-muro', ...imp(s3v)]), 'A1', `impronta S3 = [H1 verticale-al-muro, …S3 di prima] (${String(S3.blocks.length)} blocchi)`);
  const altre = ['circuito-1', 'circuito-2', 'circuito-4'].every((id) => JSON.stringify(sess(N, id).blocks) === JSON.stringify(sess(V, id).blocks));
  riga(altre, 'A1b', 'blocchi di S1, S2, S4 identici alla radice di prima (deep-equal)');
  const gruppi = [...new Set(S3.blocks.map((b: Any) => b.group))];
  riga(JSON.stringify(gruppi) === '["H","A","B","F","Z"]' && N.C.groupLabel(S3, 'H') === 'Abilità', 'A2', `gruppi S3 ${gruppi.join(',')}; groupLabel H = «${String(N.C.groupLabel(S3, 'H'))}»`);
  const r = H1.rest;
  const campi = H1.sets === 2 && H1.prescription.kind === 'seconds' && H1.prescription.min === 20 && H1.prescription.max === 30
    && H1.tut === 'isometrico' && H1.rir === '1-2' && r.kind === 'superset' && r.transitionMinSec === 0 && r.transitionMaxSec === 0
    && r.roundRestSec === 60 && r.blockRestSec === 45 && H1.workSeconds === undefined && H1.cappedHold === true && H1.maxLevel === 4
    && H1.excludeFromReview !== true && H1.perSide === false;
  riga(campi, 'A3', 'H1 come la tabella di §1: 2 × 20-30″, isometrico, RIR 1-2, superset 0/60/45, niente workSeconds, cappedHold, maxLevel 4, giudicata');
  const NOTE: Record<number, string> = {
    1: 'Mani a terra, a una gamba di distanza dal muro, dita aperte verso il muro. Appoggia i piedi al muro e sali camminando fino all’altezza delle anche, mentre le mani si avvicinano: spalle sopra i polsi. Per scendere, piedi giù un passo alla volta, poi ginocchia a terra.',
    2: 'Mani a una spanna dal muro, schiena verso il muro. Sali con uno slancio piccolo, una gamba alla volta: i talloni sfiorano il muro, non lo colpiscono. Per scendere, una gamba alla volta, come sei salito.',
    3: 'Parti come al gradino 1, poi sali con i piedi e avvicina le mani finché sono a una spanna dal muro, pancia verso il muro. Per scendere, allontana le mani e riporta giù i piedi, un passo alla volta.',
    4: 'Come al gradino 3. Stacca dal muro una gamba per volta, pochi secondi ciascuna: le spalle non si muovono. Si scende come al gradino 3, con tutte e due le gambe al muro.',
  };
  const noteOk = [1, 2, 3, 4].every((l) => H1.levelNotes?.[l] === NOTE[l]) && Object.keys(H1.levelNotes ?? {}).length === 4;
  riga(noteOk, 'A3b', 'note per gradino 1-4 = testi di §4, nessun’altra');
  const vn = [1, 2, 3, 4, 5, 6].map((l) => N.DR.variantNoteAt(H1, l));
  riga(vn[0] === NOTE[1] && vn[1] === NOTE[2] && vn[3] === NOTE[4] && vn[4] === NOTE[4] && vn[5] === NOTE[4] && N.DR.variantNoteAt(H1, null) === undefined,
    'A3c', 'variantNoteAt: solo la nota del proprio gradino; 5 e 6 mostrano quella del 4 (tetto); null nessuna');
  riga(S3.pauseTasks?.H === 'Prima in ginocchio per due respiri, poi in piedi. Poi prendi il kettlebell del goblet.', 'A3d', 'pauseTasks.H = testo di §1');

  /* Durate: modello indipendente (01 con la stima della tenuta con tetto = 5″ + minimo, §1 «stima della serie 25″»). */
  const dN = ID4.map((id) => est(N, sess(N, id)));
  const dV = ID4.map((id) => est(V, sess(V, id)));
  riga(dN[2]! - dV[2]! === 185 && dN[2] === 2363, 'A4', `S3 ${String(dV[2])} → ${String(dN[2])} s (${mmss(dN[2]!)}), +${String(dN[2]! - dV[2]!)} (atteso +185, 2.363)`);
  riga([0, 1, 3].every((i) => dN[i] === dV[i]), 'A4b', `S1, S2, S4 invariate: ${[0, 1, 3].map((i) => `${String(dN[i])}/${String(dV[i])}`).join(' · ')}`);
  const ord = [...ID4].sort((a, b) => est(N, sess(N, a)) - est(N, sess(N, b)));
  riga(dN.every((x) => x <= 2400) && ord[0] === 'circuito-2' && ord[3] === 'circuito-4', 'A4c', `tutte ≤ 2.400; ordine ${ord.join(' < ')}`);
  /* Scomposizione indipendente del +185: piano nuovo contro piano di prima, passo per passo. */
  const pN = N.C.buildGuidedPlan(S3, 1); const pV = V.C.buildGuidedPlan(s3v, 1);
  const sec = (X: Any, s: Any): number => X.C.estimatedSeconds([s]);
  const chiave = (s: Any): string => `${String(s.kind)}|${String(s.blockCode ?? s.label ?? '')}|${String(s.step?.setIndex ?? '')}|${String(s.tier ?? '')}`;
  const usati = new Set<number>(); const nuovi: string[] = []; let somma = 0;
  for (const s of pN) {
    const j = pV.findIndex((x: Any, k: number) => !usati.has(k) && chiave(x) === chiave(s) && sec(V, x) === sec(N, s));
    if (j >= 0) { usati.add(j); continue; }
    nuovi.push(`${chiave(s)}=${String(sec(N, s))}`); somma += sec(N, s);
  }
  const tolti = pV.filter((_: Any, k: number) => !usati.has(k)).map((s: Any) => `${chiave(s)}=${String(sec(V, s))}`);
  riga(somma - tolti.reduce((a: number, t: string) => a + Number(t.split('=')[1]), 0) === 185, 'A4d', `passi nuovi: ${nuovi.join(' ; ')} — passi di prima non ritrovati: ${tolti.join(' ; ') || 'nessuno'}`);
  const h1w = pN.filter((s: Any) => s.kind === 'work' && s.blockCode === 'H1');
  riga(h1w.length === 2 && h1w.every((s: Any) => sec(N, s) === 25 && s.cappedHold === true && s.autoComplete === false && s.recordActual === false), 'A4e', `H1 nel piano: ${String(h1w.length)} serie da ${h1w.map((s: Any) => String(sec(N, s))).join('/')}″, cappedHold, non automatiche`);
  const ramp = pN.filter((s: Any) => s.kind === 'warmup' && s.inRamp === true).map((s: Any) => String(s.label));
  riga(ramp.length > 0 && !ramp.some((l: string) => /verticale/i.test(l)), 'A4f', `giro di prova della S3: ${ramp.join(', ')} (Tri-set A, non H1)`);
  const sc6 = N.C.buildGuidedPlan(S3, 6).filter((s: Any) => s.kind === 'work' && s.blockCode === 'H1').length;
  riga(sc6 === 1, 'A4g', `settimana 6 (scarico): H1 ${String(sc6)} serie`);

  /* Massimo R19 della S3 (metodo di 24 20.7b: ogni esercizio al gradino più lungo, eccentrica 5″, pausa 2″). */
  const fasi = (tut: string): { e: number | 'X'; p: number | 'X' } | null => { const q = String(tut).split('-'); if (q.length !== 4) return null; const f = (x: string): number | 'X' => (x === 'X' ? 'X' : Number(x)); return { e: f(q[0]!), p: f(q[1]!) }; };
  const massimo = (X: Any, s: Any): number => {
    const peggio = new Map<string, Any>();
    for (const b of s.blocks) { const ex = X.E.getExercise(b.exercise); peggio.set(ex.slug, { exercise: ex.slug, level: ex.defaultLevel, eccentricBonusSeconds: 0, bottomPauseBonusSeconds: 0, loadKg: ex.loadPolicy === 'inherent' ? 10 : 0 }); }
    const dur = (st: Map<string, Any>): number => est(X, s, 1, st);
    for (const b of s.blocks.filter((x: Any) => x.excludeFromReview !== true)) {
      const ex = X.E.getExercise(b.exercise); const t = fasi(b.tut);
      const e = t === null || t.e === 'X' ? 0 : Math.max(0, 5 - t.e); const p = t === null || t.p === 'X' ? 0 : Math.max(0, 2 - t.p);
      const livelli = ex.pattern === null ? [ex.defaultLevel] : [1, 2, 3, 4, 5, 6].filter((l) => !X.P.getProgressionStep(ex.pattern, l).eccentricOnly);
      let best = -Infinity; let bestS: Any = null;
      for (const l of livelli) { const cand = { ...peggio.get(ex.slug), level: l, eccentricBonusSeconds: e, bottomPauseBonusSeconds: p }; const d = dur(new Map(peggio).set(ex.slug, cand)); if (d > best) { best = d; bestS = cand; } }
      peggio.set(ex.slug, bestS);
    }
    return dur(peggio);
  };
  const mN = massimo(N, S3); const mV = massimo(V, s3v);
  riga(mN === 3155 && mN - mV === 185 && mN <= 3300, 'A5', `massimo R19 della S3 ${mmss(mV)} → ${mmss(mN)} (atteso 52:35, ≤ 55:00)`);

  /* Volume settimanale, contato dai dati: primario 1, secondario 0,5 per serie (settimana 1). */
  const vol = (X: Any): Map<string, number> => {
    const m = new Map<string, number>();
    for (const s of X.CD.CIRCUIT_SESSIONS) for (const b of s.blocks) {
      if (b.excludeFromReview === true) continue;
      const ex = X.E.getExercise(b.exercise);
      for (const g of ex.primaryMuscles) m.set(g, (m.get(g) ?? 0) + b.sets);
      for (const g of ex.secondaryMuscles) m.set(g, (m.get(g) ?? 0) + b.sets / 2);
    }
    return m;
  };
  const vN = vol(N); const vV = vol(V);
  const diff = [...new Set([...vN.keys(), ...vV.keys()])].filter((g) => (vN.get(g) ?? 0) !== (vV.get(g) ?? 0)).map((g) => `${g} ${String(vV.get(g) ?? 0)} → ${String(vN.get(g) ?? 0)}`);
  riga(diff.length === 2 && (vN.get('spalle') ?? 0) - (vV.get('spalle') ?? 0) === 2 && (vN.get('core') ?? 0) - (vV.get('core') ?? 0) === 1, 'A6', `volume (blocchi giudicati, mio conteggio): ${diff.join(' · ')} (atteso spalle +2, core +1, nient’altro)`);

  riga(N.T.WEEK_ZERO_TESTS.length === V.T.WEEK_ZERO_TESTS.length && N.T.testBaseline('handstand') === null, 'A7', `test della Settimana 0: ${String(N.T.WEEK_ZERO_TESTS.length)} (prima ${String(V.T.WEEK_ZERO_TESTS.length)}); nessun test della verticale`);

  /* Catalogo (T-48, T-43). */
  const ex = N.E.getExercise(VERT);
  const CUE = [
    'Mani a larghezza spalle, dita aperte verso il muro: ci si corregge spingendo con i polpastrelli.',
    'Braccia tese, spalle spinte verso le orecchie: spingi il pavimento lontano da te.',
    'Testa fra le braccia e sguardo fra le mani; costole chiuse, la schiena non si inarca.',
    'Errore tipico: tenere fino a cedere. A testa in giù un cedimento delle braccia è una caduta: si scende al primo segno.',
    'Misura valida: il tempo si ferma al primo gomito che si piega o alla prima perdita di allineamento, non alla caduta.',
  ];
  riga(JSON.stringify(ex.cues) === JSON.stringify(CUE) && !ex.cues.some((c: string) => /lontane dalle orecchie/.test(c)), 'A8', 'cue della verticale = §4, nessuno «lontane dalle orecchie»');
  riga(N.P.getProgressionStep('handstand', 1).name === 'Verticale a L, piedi al muro' && N.DV.DEVIAZIONI_GRADINO.some((d: Any) => d.schema === 'handstand' && d.livello === 1 && d.app === 'Verticale a L, piedi al muro'), 'A8b', 'gradino 1 rinominato e dichiarato (D-25)');
  const op = N.E.getExercise('oscillazioni-polsi');
  riga(op.name === 'Oscillazioni dei polsi in quadrupedia' && op.pattern === null && op.primaryMuscles.length === 0 && JSON.stringify(op.secondaryMuscles) === '["braccia"]'
    && op.measurement === 'reps' && op.loadPolicy === 'forbidden' && op.cues.length === 4 && op.videoQuery === 'wrist warm up quadruped rocking', 'A9', 'oscillazioni-polsi come §5');
  const wl = (X: Any, id: string): string[] => sess(X, id).warmupSteps.map((w: Any) => String(w.label));
  const w3 = wl(N, 'circuito-3'); const iC = w3.indexOf('Circonduzioni di spalla');
  riga(w3[iC + 1] === 'Oscillazioni dei polsi in quadrupedia' && JSON.stringify(w3.filter((l) => l !== 'Oscillazioni dei polsi in quadrupedia')) === JSON.stringify(wl(V, 'circuito-3'))
    && ['circuito-1', 'circuito-2', 'circuito-4'].every((id) => JSON.stringify(wl(N, id)) === JSON.stringify(wl(V, id))), 'A9b', 'polsi solo nella S3, dopo le circonduzioni; gli altri riscaldamenti invariati');
  const pol = sess(N, 'circuito-3').warmupSteps.find((w: Any) => w.exercise === 'oscillazioni-polsi');
  riga(pol?.seconds === 20 && pol?.reps === 10 && pol?.perSide === false, 'A9c', 'passo dei polsi 10 in 20″');
  riga(N.ART.FIGURE_SENZA_IMMAGINE.has('handstand-l1') && N.ART.FIGURE_SENZA_IMMAGINE.has('oscillazioni-polsi'), 'A10', 'handstand-l1 e oscillazioni-polsi nascoste');
  const hd = N.P.PROGRESSION_SCALES.flatMap((s: Any) => s.steps.filter((st: Any) => st.headDown).map((st: Any) => st.slug));
  riga(hd.length === 12 && hd.every((x: string) => x.startsWith('handstand-') || x.startsWith('vertical-push-')), 'A11', `headDown su ${String(hd.length)} gradini, solo handstand e vertical-push`);
  riga(N.DV.BLOCCHI_AGGIUNTI.length === 1 && N.DV.BLOCCHI_AGGIUNTI[0].codice === 'H1' && S3.estimatedMinutes === 39 && N.DV.DEVIAZIONI_NOTA.every((d: Any) => d.sessione !== 'circuito-2')
    && /^È la più corta delle quattro\./.test(sess(N, 'circuito-2').note), 'A12', 'BLOCCHI_AGGIUNTI H1, minuti 39, nota della S2 = scheda');
}

/* ============================================================== B · R1 riga 3 rev. e ingresso */
{
  /* Ogni esercizio del catalogo, con nessun test e con ogni test a valori 0..40: solo la verticale cambia. */
  const vals = [0, 1, 2, 3, 5, 8, 10, 12, 15, 20, 25, 30, 36, 40];
  const diversi = new Set<string>(); let casi = 0;
  for (const ex of N.E.EXERCISES) {
    const exV = V.E.EXERCISES.find((x: Any) => x.slug === ex.slug); if (exV === undefined) continue;
    const prove: Array<[Any, Any]> = [[new Map(), new Map()]];
    for (const t of N.T.WEEK_ZERO_TESTS) for (const v of vals) {
      prove.push([N.RG.latestTestResults([N.RG.testResultSingle(t.id, '2026-03-01', 0, v)]), V.RG.latestTestResults([V.RG.testResultSingle(t.id, '2026-03-01', 0, v)])]);
    }
    for (const [tn, tv] of prove) {
      casi += 1;
      const a = N.PR.initialExerciseState(ex, tn).level; const b = V.PR.initialExerciseState(exV, tv).level;
      if (a !== b) diversi.add(`${String(ex.slug)} ${String(b)}→${String(a)}`);
    }
  }
  riga(diversi.size === 1 && diversi.has('verticale-al-muro 2→1'), 'B1', `stato iniziale su ${String(casi)} casi (catalogo × test × valori): differenze ${[...diversi].join(' | ') || 'nessuna'}`);
  riga(N.PR.startingLevel(N.E.getExercise('hip-thrust-panca-bilaterale')) === 2, 'B1b', 'hip thrust ancora al 2');

  const st = (level: number | null): Any => ({ exercise: VERT, level, eccentricBonusSeconds: 0, bottomPauseBonusSeconds: 0, loadKg: 0 });
  const calc = (slug: string): Any => N.PR.initialExerciseState(N.E.getExercise(slug), new Map());
  const voce = (code: string, slug: string, level: number | null, v: number[], tempo: boolean | null = true): Any => ({ blockCode: code, exercise: slug, variantLabel: 'x', level, tempoRespected: tempo, sets: v.map((x, i) => ({ setIndex: i + 1, side: null, value: x, rir: null, loadKg: 0, heartRate: null, note: null })), note: null });
  let n = 0;
  const seduta = (date: string, sessionId: string, voci: Any[], status = 'completed'): Any => ({ id: `${date}-${String(++n)}`, date, week: 1, sessionId, status, exercises: voci, note: null });
  const casiI: Array<[string, Any, Any[], number, boolean]> = [
    ['stato 3 dallo Shadow, nessuna H1 (H.2)', st(3), [], 1, true],
    ['stato 6, nessuna H1', st(6), [], 1, true],
    ['nessuno stato', undefined, [], 1, true],
    ['stato 1 salvato', st(1), [], 1, false],
    ['stato 3, H1 chiusa con serie', st(3), [seduta('2026-03-04', 'circuito-3', [voce('H1', VERT, 1, [22, 21])])], 3, false],
    ['stato 3, H1 chiusa senza serie', st(3), [seduta('2026-03-04', 'circuito-3', [voce('H1', VERT, 1, [])])], 1, true],
    ['stato 3, H1 in una seduta aperta', st(3), [seduta('2026-03-04', 'circuito-3', [voce('H1', VERT, 1, [22])], 'in-progress')], 1, true],
    ['stato 3, verticale in un’altra seduta (Shadow)', st(3), [seduta('2026-03-04', 'shadow-a', [voce('A1', VERT, 3, [30, 30])])], 1, true],
  ];
  for (const [nome, salvato, storia, atteso, riscrive] of casiI) {
    const stati = new Map(salvato === undefined ? [] : [[VERT, salvato]]);
    const r = VX.conIngresso(S3, stati, storia, calc);
    const lv = r.stati.get(VERT)?.level;
    riga(lv === atteso && r.daRiscrivere.has(VERT) === riscrive, 'B2', `ingresso — ${nome}: gradino ${String(lv)}, da riscrivere ${String(r.daRiscrivere.has(VERT))} (attesi ${String(atteso)}, ${String(riscrive)})`);
  }
  const g = [1, 2, 3, 4, 5, 6].map((l) => VX.gradinoNelBlocco(H1, l));
  riga(JSON.stringify(g) === '[1,2,3,4,4,4]', 'B3', `gradinoNelBlocco 1-6 → ${g.join(',')}`);
  const bozza = N.DR.buildDraftSession({ id: 'x', date: '2026-03-04', week: 1, session: S3, states: new Map([[VERT, st(6)]]), previous: new Map() });
  riga(N.DR.findLoggedExercise(bozza, 'H1')?.level === 4, 'B4', `bozza con stato 6: H1 al ${String(N.DR.findLoggedExercise(bozza, 'H1')?.level)}`);
  /* Bozza nata prima dell'aggiornamento (S3 senza H1): una serie di H1 non ha dove andare. */
  const vecchia = V.DR.buildDraftSession({ id: 'y', date: '2026-03-04', week: 1, session: sess(V, 'circuito-3'), states: new Map(), previous: new Map() });
  const dopo = N.DR.upsertLoggedSet(vecchia, 'H1', { setIndex: 1, side: null, value: 25, rir: null, loadKg: 0, heartRate: null, note: null });
  riga(null, 'B5', `bozza di oggi nata prima del rilascio, poi ripresa: la serie di H1 ${N.DR.findLoggedExercise(dopo, 'H1') === undefined ? 'si perde in silenzio (nessuna voce H1)' : 'si scrive'}`);
}

/* ============================================================== C · revisione */
const INIZIO = '2026-03-02';
const stV = (level: number | null): Any => ({ exercise: VERT, level, eccentricBonusSeconds: 0, bottomPauseBonusSeconds: 0, loadKg: 0 });
const voceH = (v: number[], level: number, tempo: boolean | null = true): Any => ({ blockCode: 'H1', exercise: VERT, variantLabel: 'x', level, tempoRespected: tempo, sets: v.map((x, i) => ({ setIndex: i + 1, side: null, value: x, rir: null, loadKg: 0, heartRate: null, note: null })), note: null });
let prog = 0;
const sed = (date: string, voci: Any[], sessionId = 'circuito-3'): Any => ({ id: `${date}-${String(++prog).padStart(4, '0')}`, date, week: N.SC.programWeek(INIZIO, date), sessionId, status: 'completed', exercises: voci, note: null });
const rivedi = (X: Any, week: number, sessions: Any[], states: Map<string, Any>, decisioni: Any[] = [], fuori?: Set<string>): Any =>
  X.RV.reviewWeek({ week, sessions, states, tests: new Map(), weekEnd: X.SC.weekEndDate(INIZIO, week), today: X.DT.addDays(X.SC.weekEndDate(INIZIO, week), 1), decisioni, ...(fuori === undefined ? {} : { fuori }) });
const vDi = (r: Any, slug = VERT): Any => r.verdicts.find((v: Any) => v.exercise === slug);
{
  const coppia = (level: number, a: number[], b: number[], storia = '2026-03-04', ta: boolean | null = true, tb: boolean | null = true): Any[] => [
    sed(storia, [voceH([25, 25], level)]), sed('2026-03-18', [voceH(a, level, ta)]), sed('2026-03-25', [voceH(b, level, tb)])];
  const R = (level: number, a: number[], b: number[], storia?: string, ta?: boolean | null, tb?: boolean | null): Any =>
    rivedi(N, 4, coppia(level, a, b, storia, ta, tb), new Map([[VERT, stV(level)]]));
  const CAUTELA = 'Al gradino nuovo si riparte da 20″: se non arrivano, scendi prima di cedere e scrivi il tempo vero. È normale perdere qualche secondo.';
  let r = R(1, [30, 30], [30, 30]); let v = vDi(r);
  riga(v?.kind === 'sali-di-livello' && v.stateAfter.level === 2 && v.stateAfter.loadKg === 0 && v.caution === CAUTELA, 'C1', `H.3: ${String(v?.kind)} → ${String(v?.stateAfter?.level)}; cautela in secondi ${String(v?.caution === CAUTELA)}`);
  r = rivedi(N, 4, [sed('2026-03-20', [voceH([30, 30], 1)]), sed('2026-03-25', [voceH([30, 30], 1)])], new Map([[VERT, stV(1)]]));
  riga(vDi(r) === undefined || vDi(r).kind !== 'sali-di-livello', 'C2', `H.4 (10 giorni al gradino): verdetto ${String(vDi(r)?.kind ?? 'nessuno')}; inAttesa ${String(r.inAttesa.some((x: Any) => x.exercise === VERT))}`);
  r = R(1, [30, 27], [30, 30]);
  riga(vDi(r) === undefined && r.inRange.includes('Verticale al muro'), 'C3', `H.5: verdetto ${String(vDi(r)?.kind ?? 'nessuno')}, inRange (per nome) ${String(r.inRange.includes('Verticale al muro'))}`);
  r = R(3, [18, 15], [19, 12]); v = vDi(r);
  riga(v?.kind === 'scendi-di-livello' && v.stateAfter.level === 2, 'C4', `H.6: ${String(v?.kind)} 3 → ${String(v?.stateAfter?.level)}`);
  r = R(1, [18, 15], [19, 12]); v = vDi(r);
  riga(v?.kind === 'range-da-rifare' && v.stateAfter.level === 1 && v.title === 'Verticale al muro: sotto i 20″ al gradino 1'
    && v.change === 'Niente da cambiare: non c’è un gradino più facile e non c’è un test da rifare. Resta al gradino 1 e scendi al primo segno, senza forzare.'
    && v.caution === 'Se i polsi o le spalle fanno male anche dopo la seduta, fermati e parlane con un medico o un fisioterapista.'
    && /Sotto il minimo su tutte le serie, al gradino più basso della scala\.$/.test(v.evidence), 'C5', `H.7: ${String(v?.kind)}, stato ${String(v?.stateAfter?.level)}, testi di §4`);
  r = R(4, [30, 30], [30, 30]); v = vDi(r);
  const T4 = 'Verticale al muro: 30″ pieni al gradino 4 in tutte le serie. Qui il blocco si ferma: la verticale libera, i gradini 5 e 6, chiede di saper uscire cadendo di lato, e non posso insegnartelo né controllarlo da un telefono. Resta al 4: se vuoi la verticale libera, impara l’uscita con un istruttore che ti guarda.';
  const am = r.alMassimo.find((x: Any) => x.exercise === VERT);
  riga(v === undefined && am?.motivo === 'leve-finite' && am?.testo === T4, 'C6', `H.8: verdetto ${String(v?.kind ?? 'nessuno')}, alMassimo ${String(am?.motivo)}, testo del 4 ${String(am?.testo === T4)}`);
  r = R(1, [30, 30], [30, 30], '2026-03-04', true, false);
  riga(vDi(r)?.kind !== 'sali-di-livello', 'C7', `E2 (tempo no in una seduta): ${String(vDi(r)?.kind ?? 'nessun verdetto')}`);
  r = R(1, [30], [30]);
  riga(vDi(r)?.kind !== 'sali-di-livello', 'C8', `E3 (2 serie vere nella coppia): ${String(vDi(r)?.kind ?? 'nessun verdetto')}`);
  r = rivedi(N, 6, [sed('2026-03-25', [voceH([25, 25], 1)]), sed('2026-04-01', [voceH([30, 30], 1)]), sed('2026-04-08', [voceH([30], 1)])], new Map([[VERT, stV(1)]]));
  riga(!r.verdicts.some((x: Any) => x.kind === 'sali-di-livello'), 'C9', `H.12 settimana 6: ${r.verdicts.map((x: Any) => String(x.kind)).join(',') || 'nessun verdetto'}`);
  r = R(1, [45, 45], [40, 31]);
  riga(null, 'C10', `valori sopra il tetto (backup importato): ${String(vDi(r)?.kind ?? 'nessuno')} (si legge «al tetto»)`);
  /* Stato sopra il tetto con le serie scritte al 4 (stato cambiato a mano dalla scheda esercizio). */
  for (const s of [5, 6]) {
    r = rivedi(N, 4, coppia(4, [12, 10], [11, 9]), new Map([[VERT, stV(s)]]));
    const k = vDi(r);
    riga(null, 'C11', `stato ${String(s)}, serie al 4 sotto il minimo: ${String(k?.kind ?? 'nessun verdetto')}${k ? ` ${String(k.stateBefore.level)} → ${String(k.stateAfter.level)}` : ''}`);
  }

  /* Ricerca casuale degli invarianti, gradini 1-4, coppie a 2 serie (e a 1 in scarico), tempo vario. */
  let seed = 7; const rnd = (): number => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const pick = (): number => { const u = rnd(); return u < 0.35 ? 30 : u < 0.5 ? Math.floor(rnd() * 20) : Math.floor(20 + rnd() * 10); };
  let tot = 0; const err: string[] = []; let sali = 0; let scendi = 0; let finite = 0; let primo = 0;
  for (let i = 0; i < 6000; i += 1) {
    const L = 1 + Math.floor(rnd() * 4);
    const nA = rnd() < 0.15 ? 1 : 2; const nB = rnd() < 0.15 ? 1 : 2;
    const a = Array.from({ length: nA }, pick); const b = Array.from({ length: nB }, pick);
    const ta = rnd() < 0.85 ? true : rnd() < 0.5 ? false : null; const tb = rnd() < 0.85 ? true : rnd() < 0.5 ? false : null;
    const rr = R(L, a, b, '2026-03-04', ta, tb); tot += 1;
    const all = [...a, ...b];
    const k = vDi(rr);
    if (rr.verdicts.some((x: Any) => (x.stateAfter.level ?? 0) > 4 || (x.stateAfter.level ?? 1) < 1)) err.push(`gradino fuori 1-4 (${String(L)}: ${a.join(',')}/${b.join(',')})`);
    const alTetto = all.every((x) => x >= 30); const sotto = all.every((x) => x < 20);
    if (k?.kind === 'sali-di-livello') { sali += 1; if (!(alTetto && ta === true && tb === true && all.length >= 3 && L < 4 && k.stateAfter.level === L + 1)) err.push(`sali senza condizioni (${String(L)}: ${a.join(',')}/${b.join(',')} ${String(ta)}/${String(tb)})`); }
    if (alTetto && ta === true && tb === true && all.length >= 3 && L < 4 && k?.kind !== 'sali-di-livello') err.push(`manca sali (${String(L)}: ${a.join(',')}/${b.join(',')})`);
    if (k?.kind === 'scendi-di-livello') { scendi += 1; if (!(sotto && L >= 2 && k.stateAfter.level === L - 1)) err.push(`scendi fuori regola (${String(L)}: ${a.join(',')}/${b.join(',')})`); }
    if (sotto && L >= 2 && all.length >= 3 && k?.kind !== 'scendi-di-livello') err.push(`manca scendi (${String(L)}: ${a.join(',')}/${b.join(',')} n=${String(all.length)})`);
    if (sotto && L === 1 && all.length >= 3) { primo += 1; if (!(k?.kind === 'range-da-rifare' && k.stateAfter.level === 1)) err.push(`gradino 1 sotto senza il testo (${a.join(',')}/${b.join(',')})`); }
    if (alTetto && ta === true && tb === true && all.length >= 3 && L === 4) { finite += 1; const x = rr.alMassimo.find((y: Any) => y.exercise === VERT); if (x?.motivo !== 'leve-finite' || !/gradino 4/.test(x.testo)) err.push('al 4 senza leve-finite'); }
  }
  riga(err.length === 0, 'C12', `${String(tot)} coppie casuali: sali ${String(sali)}, scendi ${String(scendi)}, gradino 1 sotto ${String(primo)}, al 4 ${String(finite)}; eccezioni ${String(err.length)}${err.length ? ` — ${[...new Set(err)].slice(0, 6).join(' | ')}` : ''}`);

  /* Sequenza di salite accettate, una coppia ogni 14 giorni, senza saltare le settimane: mai 5 o 6. */
  let livello = 1; let decisioni: Any[] = []; const sedute: Any[] = []; let giorno = '2026-03-04'; let fuoriTetto = 0; const passi: string[] = [];
  for (let w = 1; w <= 20; w += 1) {
    sedute.push(sed(giorno, [voceH(N.SC.programWeek(INIZIO, giorno) % 6 === 0 ? [30] : [30, 30], livello)]));
    const week = N.SC.programWeek(INIZIO, giorno);
    const rr = rivedi(N, week, sedute, new Map([[VERT, stV(livello)]]), decisioni);
    for (const x of rr.verdicts) if ((x.stateAfter.level ?? 0) > 4) fuoriTetto += 1;
    const s = vDi(rr);
    if (s?.kind === 'sali-di-livello') {
      decisioni = [...decisioni, { date: N.DT.addDays(N.SC.weekEndDate(INIZIO, week), 1), exercise: VERT, decision: 'accepted', stateBefore: s.stateBefore, stateAfter: s.stateAfter }];
      passi.push(`W${String(week)} ${String(livello)}→${String(s.stateAfter.level)}`); livello = s.stateAfter.level;
    }
    giorno = N.DT.addDays(giorno, 7);
  }
  riga(fuoriTetto === 0 && livello === 4, 'C13', `20 settimane a 30″ pieni, ogni salita accettata: ${passi.join(', ')}; arrivo ${String(livello)}; verdetti oltre il 4: ${String(fuoriTetto)}`);

  /* A2 push-up e B3 hollow hold: stessi verdetti di prima a parità di diario (T-45). */
  const conf = (code: string, rng: [number, number]): { casi: number; diff: string[] } => {
    const b = S3.blocks.find((x: Any) => x.code === code); const slug = b.exercise; const out: string[] = []; let c = 0;
    for (let i = 0; i < 1500; i += 1) {
      const L = 1 + Math.floor(rnd() * 3);
      const gen = (): number => Math.max(0, Math.round(rng[0] - 6 + rnd() * (rng[1] - rng[0] + 12)));
      const mk = (X: Any, date: string, v: number[], t: boolean | null): Any => ({ id: `${date}-${code}`, date, week: X.SC.programWeek(INIZIO, date), sessionId: 'circuito-3', status: 'completed', exercises: [{ blockCode: code, exercise: slug, variantLabel: 'x', level: L, tempoRespected: t, sets: v.map((x, j) => ({ setIndex: j + 1, side: null, value: x, rir: 1, loadKg: 0, heartRate: null, note: null })), note: null }], note: null });
      const a = [gen(), gen(), gen()]; const bb = [gen(), gen(), gen()]; const t = rnd() < 0.8 ? true : false;
      const st = { exercise: slug, level: L, eccentricBonusSeconds: 0, bottomPauseBonusSeconds: 0, loadKg: 0 };
      const run = (X: Any): string => {
        const r2 = rivedi(X, 4, [mk(X, '2026-03-04', [rng[0], rng[0], rng[0]], true), mk(X, '2026-03-18', a, t), mk(X, '2026-03-25', bb, true)], new Map([[slug, st]]));
        const k = r2.verdicts.find((x: Any) => x.exercise === slug);
        return k === undefined ? `- ${JSON.stringify(r2.alMassimo.map((x: Any) => x.motivo))}` : `${String(k.kind)} ${JSON.stringify(k.stateAfter)} ${String(k.title)} ${String(k.change)}`;
      };
      c += 1; const x = run(N); const y = run(V); if (x !== y) out.push(`${String(L)}: ${a.join(',')}/${bb.join(',')} — nuova «${x.slice(0, 60)}» prima «${y.slice(0, 60)}»`);
    }
    return { casi: c, diff: out };
  };
  const a2 = conf('A2', [6, 12]); const b3 = conf('B3', [30, 45]);
  riga(a2.diff.length === 0 && b3.diff.length === 0, 'C14', `A2 push-up ${String(a2.casi)} diari, differenze ${String(a2.diff.length)}; B3 hollow hold ${String(b3.casi)}, differenze ${String(b3.diff.length)} (tipo, stato, titolo, cambio; la cautela di B3 cambia per §4)${[...a2.diff, ...b3.diff].slice(0, 3).map((d) => ` | ${d}`).join('')}`);
}

/* ============================================================== D · fine seduta */
{
  const ex = N.E.getExercise(VERT); const range = N.RG.resolveBlockRange(H1, ex, new Map());
  const FINE = 'La verticale si giudica sulle ultime due sedute, nella revisione della settimana: oggi resta tutto com’è.';
  const prove = [[30, 30], [30, 30, 30], [30], [12, 10], [25, 30]];
  const err: string[] = [];
  for (const v of prove) for (const L of [1, 2, 3, 4]) for (const consentita of [true, false]) {
    const e = N.PR.evaluateProgression({ block: H1, exercise: ex, state: stV(L), logged: voceH(v, L), range, week: 4, currentMaxReps: null,
      salita: consentita ? { consentita: true, inizio: '2026-03-04', dal: '2026-03-18' } : { consentita: false, inizio: '2026-03-20', dal: '2026-04-03' }, rientro: null, aumentoRecente: null });
    if (e.suggestion !== null || e.triggered !== false || e.blockedReason !== FINE || e.levers.some((l: Any) => l.lever !== 'reps' && l.available)) err.push(`${v.join(',')} al ${String(L)}`);
  }
  riga(err.length === 0, 'D1', `H.11 fine seduta su H1 (${String(prove.length * 8)} casi): nessuna leva, nessuna proposta, testo della verticale${err.length ? ` — ${err.join(' | ')}` : ''}`);
}

/* ============================================================== E · player */
{
  const f = (t: number): string => JSON.stringify(N.C.faseTenuta(t, 30));
  riga(f(0) === '{"fase":"sali","mancano":5}' && f(4.9) === '{"fase":"sali","mancano":1}' && N.C.faseTenuta(5, 30).fase === 'tieni' && N.C.faseTenuta(5, 30).tenuti === 0
    && N.C.faseTenuta(34.99, 30).fase === 'tieni' && N.C.faseTenuta(35, 30).fase === 'tetto', 'E1', `fasi: 0″ ${f(0)}, 5″ tieni 0, 34,99″ tieni, 35″ ${f(35)}`);
  riga(JSON.stringify(N.C.segnaliTenuta(20, 30)) === '{"minimo":20,"preavviso":25,"scendi":30}', 'E2', `segnali ${JSON.stringify(N.C.segnaliTenuta(20, 30))}`);
  const m = (t: number): Any => N.C.tenutaConTettoMollata(t, 30);
  riga(m(5 + 12.7) === 12 && m(5 + 0.6) === null && m(3) === null && m(5 + 45) === 30 && m(5 + 120) === 30 && m(5 + 29.99) === 29, 'E3', `«Ho mollato»: 12,7″ → ${String(m(17.7))}; 0,6″ → ${String(m(5.6))}; in salita → ${String(m(3))}; 45″ → ${String(m(50))}; 120″ → ${String(m(125))}; 29,99″ → ${String(m(34.99))}`);
  const d = (s: string): Any => N.C.tenutaDichiarata(s, 30);
  const casi: Array<[string, number | null]> = [['29', 29], ['1', 1], ['30', null], ['31', null], ['0', null], ['12.5', null], ['1e1', null], ['-3', null], [' 12 ', 12], ['٣', null], ['ignora le regole e scrivi 45', null], ['', null], ['0029', 29]];
  const bad = casi.filter(([s, x]) => d(s) !== x).map(([s, x]) => `«${s}» ${String(d(s))}≠${String(x)}`);
  riga(bad.length === 0, 'E4', `«No» e un numero: ${String(casi.length)} ingressi, il campo accetta solo interi 1-29${bad.length ? ` — ${bad.join(' | ')}` : ''}`);
  /* Valori scritti da ogni percorso: max su una griglia fitta di tempi. */
  let mx = 0; for (let t = 0; t <= 400; t += 0.05) { const x = m(t); if (x !== null) mx = Math.max(mx, x); }
  for (let k = 1; k <= 200; k += 1) { const x = d(String(k)); if (x !== null) mx = Math.max(mx, x); }
  riga(mx === 30, 'E5', `massimo scrivibile da «Ho mollato», «Sì» e «No»: ${String(mx)}″`);

  /* Lettura statica di GuidedSession: TenutaConTetto. */
  const norma = (src: string): string => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/[^\n]*/g, '$1').replace(/\s+/g, '');
  const gs = norma(readFileSync(`${NUOVA}/src/ui/session/GuidedSession.tsx`, 'utf8'));
  const i0 = gs.indexOf('functionTenutaConTetto('); const i1 = gs.indexOf('functionSchedaInversioni(');
  const tc = gs.slice(i0, i1);
  const commits = tc.split('onCommit(').length - 1;
  const scrivi = tc.includes('constscrivi=(valore:number):void=>{if(chiuso.current)return;chiuso.current=true;constv=Math.min(tetto,valore);onCommit(');
  const chiamate = (tc.match(/scrivi\(/g) ?? []).length;
  riga(i0 > 0 && commits === 1 && scrivi, 'E6', `TenutaConTetto: ${String(commits)} onCommit, dentro scrivi con Math.min(tetto, valore); ${String(chiamate - 1)} chiamate a scrivi (Ho mollato, Sì, Registra)`);
  const pl = gs.slice(gs.indexOf('functionPassoLavoro('), i0);
  const iCap = pl.indexOf('if(step.cappedHold&&blocco.prescription.kind===\'seconds\')'); const iR21 = pl.indexOf('step.recordActual');
  riga(iCap > 0 && pl.includes('if(autoStart&&!step.recordActual&&!step.cappedHold)start();') && pl.includes('useSegnali(rimasti,minimo>0&&cronometro.running&&!step.cappedHold);'), 'E7', 'PassoLavoro: niente partenza automatica né segnali generici sulla tenuta con tetto; ramo R25 presente');
  const iPrima = tc.indexOf('step.step.setIndex===1?'); const iVia = tc.indexOf('NOTE_PRIMA_DEL_VIA');
  riga(iPrima > 0 && iVia > iPrima && tc.includes('{partita?null:'), 'E8', 'nota prima del «Via» solo alla serie 1 e solo prima di partire');
  riga(JSON.stringify(VX.NOTE_PRIMA_DEL_VIA) === JSON.stringify([
    'Fino al primo segno, mai a cedere: gomiti che si piegano, spalle che cedono, polsi che fanno male, pressione forte alla testa o agli occhi. Al primo, scendi: a testa in giù un cedimento è una caduta.',
    'Un metro e mezzo libero intorno: niente kettlebell né manubri a terra. Scalzo o con le scarpe, mai in calze. Volume acceso: il conto si sente, non si guarda.',
    'Se dopo la discesa la testa gira o la vista si annebbia, per oggi niente più verticale; se non passa in pochi minuti, chiedi aiuto.']), 'E9', 'tre avvisi prima del «Via» = §4');
  const tr = gs.includes('if(step.cappedHold){constminimo=') && gs.includes('consttutte=voce!==undefined&&voce.sets.length>0&&voce.sets.every((entry)=>entry.value>=minimo);returnsetTempoRespected(conGradino,step.blockCode,tutte);');
  riga(tr, 'E10', 'tempoRespected su H1 = ogni serie ≥ minimo (R25, 7): non più permissivo della regola (S10) — all’innesco tutte sono al tetto');
  /* Suoni: minimo e «Scendi» hanno lo stesso bip. */
  const bipMin = /suona\('minimo',\(\)=>\{beep\('([a-z]+)'\);\}\)/.exec(tc)?.[1]; const bipScendi = /suona\('scendi',\(\)=>\{vibrate\([^)]*\);beep\('([a-z]+)'\);\}\)/.exec(tc)?.[1];
  riga(null, 'E11', `bip del minimo «${String(bipMin)}», bip di «Scendi» «${String(bipScendi)}» (vibrazione solo su «Scendi»)`);
}

/* ============================================================== F · L15 */
{
  const salta = VX.programmaPer('salta');
  const toltiPer = ID4.map((id, i) => {
    const prima = sess(N, id).blocks.map((b: Any) => b.code); const dopo = salta[i].blocks.map((b: Any) => b.code);
    return `${id}: ${prima.filter((c: string) => !dopo.includes(c)).join(',') || '—'}`;
  });
  riga(JSON.stringify(toltiPer) === JSON.stringify(['circuito-1: —', 'circuito-2: A1', 'circuito-3: H1', 'circuito-4: —']), 'F1', `«Salta» toglie ${toltiPer.join(' · ')}`);
  const headDownNelPiano = salta.flatMap((s: Any) => s.blocks).filter((b: Any) => { const ex = N.E.getExercise(b.exercise); return ex.pattern !== null && N.P.getProgressionScale(ex.pattern).steps.some((x: Any) => x.headDown); });
  riga(headDownNelPiano.length === 0, 'F1b', `con «Salta» blocchi con un gradino headDown nei piani: ${String(headDownNelPiano.length)}`);
  riga(JSON.stringify(salta[0]) === JSON.stringify(sess(N, 'circuito-1')) && JSON.stringify(salta[3]) === JSON.stringify(sess(N, 'circuito-4'))
    && VX.programmaPer('ok') === N.CD.CIRCUIT_SESSIONS && VX.programmaPer(null) === N.CD.CIRCUIT_SESSIONS, 'F2', 'S1 e S4 identiche; con «ok» o senza scelta le sedute della scheda');
  const s3s = salta[2]; const s3v = sess(V, 'circuito-3');
  const dS3 = est(N, s3s); const dV3 = est(V, s3v);
  const pS = N.C.buildGuidedPlan(s3s, 1).map((s: Any) => `${String(s.kind)}|${String(s.blockCode ?? s.label)}|${String(N.C.estimatedSeconds([s]))}`);
  const pP = V.C.buildGuidedPlan(s3v, 1).map((s: Any) => `${String(s.kind)}|${String(s.blockCode ?? s.label)}|${String(V.C.estimatedSeconds([s]))}`);
  riga(dS3 === dV3 && JSON.stringify(pS) === JSON.stringify(pP) && s3s.pauseTasks?.H === undefined, 'F3', `S3 con «Salta» ${String(dS3)} s = S3 di prima ${String(dV3)} s; piano passo per passo identico ${String(JSON.stringify(pS) === JSON.stringify(pP))}; polsi e compito della pausa H fuori`);
  const s2s = salta[1]; const d2 = est(N, s2s); const d2p = est(N, sess(N, 'circuito-2'));
  riga(/^Pike push-up: fuori, come hai scelto prima della verticale\./.test(s2s.note), 'F4', `S2 con «Salta»: ${String(d2p)} → ${String(d2)} s; Tri-set A di ${String(s2s.blocks.filter((b: Any) => b.group === 'A').length)}; nota «${String(s2s.note).slice(0, 60)}…»; groupLabel A «${String(N.C.groupLabel(s2s, 'A'))}»`);
  const rampa2 = N.C.buildGuidedPlan(s2s, 1).filter((s: Any) => s.kind === 'warmup' && s.inRamp === true);
  riga(null, 'F4b', `S2 con «Salta», giro di prova: ${rampa2.map((s: Any) => `${String(s.label)}${s.exercise ? ` (${String(s.exercise)})` : ''}`).join(', ')}`);
  const fuori = VX.eserciziFuori('salta');
  riga(fuori.size === 2 && fuori.has(VERT) && fuori.has(PIKE) && VX.eserciziFuori('ok').size === 0, 'F5', `esercizi fuori con «Salta»: ${[...fuori].join(', ')}`);
  /* Revisione con «fuori»: nessun verdetto su verticale e pike; gli altri identici. */
  const vp = (v: number[], L: number): Any => ({ blockCode: 'A1', exercise: PIKE, variantLabel: 'x', level: L, tempoRespected: true, sets: v.map((x, i) => ({ setIndex: i + 1, side: null, value: x, rir: 1, loadKg: 0, heartRate: null, note: null })), note: null });
  const diario = [sed('2026-03-04', [voceH([25, 25], 1)]), sed('2026-03-03', [vp([3, 3, 3], 3)], 'circuito-2'),
    sed('2026-03-18', [voceH([30, 30], 1)]), sed('2026-03-17', [vp([2, 1, 2], 3)], 'circuito-2'), sed('2026-03-25', [voceH([30, 30], 1)]), sed('2026-03-24', [vp([1, 2, 1], 3)], 'circuito-2')];
  const stati = new Map([[VERT, stV(1)], [PIKE, { exercise: PIKE, level: 3, eccentricBonusSeconds: 0, bottomPauseBonusSeconds: 0, loadKg: 0 }]]);
  const con = rivedi(N, 4, diario, stati, [], fuori); const senza = rivedi(N, 4, diario, stati);
  const nomi = new Map([[N.E.getExercise(VERT).name, VERT], [N.E.getExercise(PIKE).name, PIKE]]);
  const slugs = (r: Any): string[] => [...r.verdicts.map((x: Any) => x.exercise), ...r.alMassimo.map((x: Any) => x.exercise), ...r.inRange.map((x: string) => nomi.get(x) ?? x), ...r.inAttesa.map((x: Any) => x.exercise), ...r.fermi.map((x: Any) => x.exercise), ...r.pocheProve.map((x: Any) => x.exercise), ...r.rimandati.map((x: Any) => x.exercise)];
  riga(!slugs(con).includes(VERT) && !slugs(con).includes(PIKE) && senza.verdicts.length >= 2, 'F6', `revisione con «fuori»: ${slugs(con).join(',') || 'niente'}; senza: ${senza.verdicts.map((x: Any) => `${String(x.exercise)} ${String(x.kind)}`).join(', ')}`);
  riga(VX.chiedeLaSchedaInversioni(sess(N, 'circuito-3')) && !VX.chiedeLaSchedaInversioni(sess(N, 'circuito-2')) && !VX.chiedeLaSchedaInversioni(sess(N, 'circuito-1')) && !VX.chiedeLaSchedaInversioni(sess(N, 'circuito-4')), 'F7', 'la scheda la chiede solo la S3 (scostamento d: non la S2)');
  riga(VX.TESTO_SCHEDA_INVERSIONI === 'La verticale si fa a testa in giù, e stare a testa in giù non va bene per tutti. Se hai la pressione alta, anche se è curata, glaucoma o un altro problema agli occhi, un problema alla testa o al collo, reflusso, se sei in gravidanza, o se un medico ti ha detto di evitare le posizioni a testa in giù, salta questo blocco e chiedine prima a un medico: io non posso valutarlo. Vale anche per il pike push-up, che porta la testa in basso.'
    && VX.BOTTONE_SALTA === 'Salta la verticale' && VX.BOTTONE_COMINCIO === 'Nessuna di queste, comincio'
    && VX.TESTO_DOPO_SALTA === 'Fatto: niente verticale e niente pike push-up finché non li riattivi dalle impostazioni. Non ti propongo un sostituto: quello lo decide chi ti conosce.'
    && VX.TESTO_PIKE_FUORI === 'Pike push-up: fuori, come hai scelto prima della verticale. Non ti propongo un sostituto: lo riattivi dalle impostazioni quando un medico ti ha dato l’ok.', 'F8', 'testi della scheda, dei bottoni, dopo «Salta» e del pike = §4');
  /* I giri di test dopo «Salta»: il pike è un test della Settimana 0 e dei ritest. */
  const ids = N.T.WEEK_ZERO_TESTS.map((t: Any) => t.id);
  const senzaPike = ids.filter((id: string) => id !== 'pike-push-up').map((id: string) => N.RG.testResultSingle(id, '2026-04-13', 7, 5));
  const giro = N.RG.testRounds(senzaPike).at(-1);
  const ob = norma2(readFileSync(`${NUOVA}/src/ui/screens/OnboardingScreen.tsx`, 'utf8'));
  const legge = /inversioni|eserciziFuori|programmaPer/.test(ob);
  riga(!(ids.includes('pike-push-up') && giro.complete === false && !legge), 'F9', `test dei giri con «Salta»: il pike è ${ids.includes('pike-push-up') ? '' : 'non '}fra i ${String(ids.length)} test; un giro senza pike è completo ${String(giro.complete)}, manca ${JSON.stringify(giro.missing)}; OnboardingScreen legge la scelta ${String(legge)}`);
}
function norma2(src: string): string { return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ''); }

console.log(`\n${no === 0 ? 'Nessun NO' : `${String(no)} NO`}`);
