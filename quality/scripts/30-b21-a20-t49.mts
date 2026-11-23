/*
 * 30 — Correzioni del NO-GO della verticale (B21, A20, M25) e T-49 (nessuna salita a un gradino che cambia misura).
 *      training-quality, 2026-11-23b. Nessun browser, nessun emulatore.
 *
 * Uso (dalla scratchpad, su copie `git archive`, node_modules collegato; mai dal tree principale):
 *   node --experimental-strip-types quality/scripts/30-b21-a20-t49.mts <radice-nuova> <radice-di-prima>
 * Attesi dal testo: BOUNDARIES L15 («Nessun gradino headDown … a chi dichiara»), D-26, la specifica
 * training/reports/2026-11-22-training-verticale.md (§1 pauseTasks.H, T-49), il rapporto 2026-11-23 (B21, A20, M25).
 * Righe «OK» / «NO» / «INFO».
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
    CD: await m('data/circuit.ts'), SS: await m('data/sessions.ts'), E: await m('data/exercises.ts'), P: await m('data/progressions.ts'),
    ART: await m('data/exercise-art.ts'), T: await m('data/tests.ts'), C: await m('engine/circuit.ts'), PR: await m('engine/progression.ts'),
    RG: await m('engine/ranges.ts'), RV: await m('engine/review.ts'), SC: await m('engine/schedule.ts'), DT: await m('engine/dates.ts'),
    MD: await m('engine/media.ts'), VX: await m('engine/verticale.ts'), REPO: await m('db/repository.ts'), ST: await m('db/store.ts'),
  };
}
const N = await carica(NUOVA);
const V = await carica(PRIMA);
const sess = (X: Any, id: string): Any => X.SS.getAnySession(id);
const PIKE_T = 'pike-push-up';

/* ============================================================== B21 */
{
  const tf = (e: Any): string[] => [...N.VX.testiFuori(e)];
  riga(JSON.stringify(tf('salta')) === `["${PIKE_T}"]` && tf('ok').length === 0 && tf(null).length === 0, 'B21.1', `testiFuori: salta ${JSON.stringify(tf('salta'))}, ok ${JSON.stringify(tf('ok'))}, null ${JSON.stringify(tf(null))}`);
  const testaInGiu = N.T.WEEK_ZERO_TESTS.filter((t: Any) => ['handstand', 'vertical-push'].includes(N.E.getExercise(t.exercise).pattern)).map((t: Any) => t.id);
  riga(JSON.stringify(testaInGiu) === JSON.stringify(tf('salta')), 'B21.2', `test a testa in giù dal testo (handstand, vertical-push): ${JSON.stringify(testaInGiu)} = testiFuori('salta')`);
  const ids: string[] = N.T.WEEK_ZERO_TESTS.map((t: Any) => t.id);
  const giro = (data: string, week: number, senza: string[] = []): Any[] => ids.filter((id) => !senza.includes(id)).map((id) => N.RG.testResultSingle(id, data, week, 6));
  const fuori = N.VX.testiFuori('salta');
  const r1 = N.RG.testRounds(giro('2026-04-13', 7, [PIKE_T]), fuori).at(-1);
  const r2 = N.RG.testRounds(giro('2026-04-13', 7, [PIKE_T])).at(-1);
  const r3 = N.RG.testRounds(giro('2026-04-13', 7, [PIKE_T, 'pull-up']), fuori).at(-1);
  riga(r1.complete && r1.missing.length === 0 && !r2.complete && JSON.stringify(r2.missing) === `["${PIKE_T}"]` && JSON.stringify(r3.missing) === '["pull-up"]',
    'B21.3', `testRounds: senza pike con «salta» completo ${String(r1.complete)}; senza esclusi manca ${JSON.stringify(r2.missing)}; senza pike e trazioni con «salta» manca ${JSON.stringify(r3.missing)}`);
  /* Repository vero su MemoryStore. */
  const nuovo = (): Any => new N.REPO.ShadowRepository(new N.ST.MemoryStore());
  const salva = async (repo: Any, rs: Any[]): Promise<void> => { for (const r of rs) await repo.saveTestResult(r); };
  {
    const repo = nuovo();
    await salva(repo, giro('2026-03-01', 0));
    await repo.setSceltaInversioni({ data: '2026-03-20', esito: 'salta' });
    await salva(repo, giro('2026-04-13', 7, [PIKE_T]));
    const aperto = await repo.getOpenRound(); const ultimo = await repo.getLatestCompleteRound(); const giri = await repo.listTestRounds();
    riga(aperto === null && ultimo?.date === '2026-04-13' && (await repo.isOnboarded()) && giri.every((g: Any) => g.complete), 'B21.4',
      `repository con «salta»: giro aperto ${String(aperto?.date ?? null)}, ultimo completo ${String(ultimo?.date)}, onboarded ${String(await repo.isOnboarded())}, ${String(giri.length)} giri tutti completi`);
    await repo.setSceltaInversioni(null);
    const dopo = await repo.getOpenRound();
    riga(null, 'B21.5', `dopo «Riattiva»: il ritest del 13 aprile torna aperto (${String(dopo?.date ?? null)}, manca ${JSON.stringify(dopo?.missing ?? [])}); ultimo completo ${String((await repo.getLatestCompleteRound())?.date)}; onboarded ${String(await repo.isOnboarded())}`);
  }
  {
    const repo = nuovo();
    await repo.setSceltaInversioni({ data: '2026-03-20', esito: 'ok' });
    await salva(repo, giro('2026-03-01', 0, [PIKE_T]));
    riga((await repo.getOpenRound())?.missing?.[0] === PIKE_T && !(await repo.isOnboarded()), 'B21.6', `con «ok» la Settimana 0 senza pike resta aperta sul pike, non onboarded (positivo)`);
  }
  {
    const repo = nuovo();
    await repo.setSceltaInversioni({ data: '2026-03-20', esito: 'salta' });
    await salva(repo, giro('2026-03-01', 0));
    await salva(repo, giro('2026-04-13', 7, [PIKE_T]).map((r: Any) => r.testId === 'push-up' ? { ...r, value: 0 } : r));
    const p = await repo.proposteRitest();
    riga(!p.some((x: Any) => x.verdict.exercise === 'pike-pushup-piedi-rialzati'), 'B21.7', `proposte dei ritest con «salta»: ${p.map((x: Any) => String(x.verdict.exercise)).join(', ') || 'nessuna'} (nessuna sul pike)`);
  }
  /* Lettura statica di OnboardingScreen: ogni passo usa la lista filtrata. */
  const ob = readFileSync(`${NUOVA}/src/ui/screens/OnboardingScreen.tsx`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const usi = [...ob.matchAll(/WEEK_ZERO_TESTS[^\n]*/g)].map((m) => m[0].trim());
  const dopoImport = usi.filter((u) => !u.startsWith('WEEK_ZERO_TESTS, TEST_PROTOCOL_NOTE'));
  riga(dopoImport.length === 2 && dopoImport.every((u) => /^WEEK_ZERO_TESTS\.filter\(\(test\) => !fuori\.has|^WEEK_ZERO_TESTS\.length$/.test(u)) && /testiDaFare\.length === WEEK_ZERO_TESTS\.length/.test(ob) && ob.includes('settings === undefined'),
    'B21.8', `OnboardingScreen: WEEK_ZERO_TESTS usato solo per filtrare e per il sottotitolo (${String(dopoImport.length)} usi); passi, recupero, conteggio, riepilogo, «senza risultato» su testiDaFare; attende le impostazioni`);
}

/* ============================================================== A20 */
{
  const ex = N.E.getExercise('verticale-al-muro');
  const chiavi = [null, 1, 2, 3, 4, 5, 6].map((l) => [l, N.MD.artFor(ex, l).key, N.ART.FIGURE_SENZA_IMMAGINE.has(N.MD.artFor(ex, l).key)] as const);
  const h1 = chiavi.filter(([l]) => l === null || (l as number) <= 4);
  riga(h1.every(([, , nascosta]) => nascosta), 'A20.1', `figure della verticale: ${chiavi.map(([l, k, n]) => `${String(l)}→${String(k)}${n ? ' nascosta' : ' MOSTRATA'}`).join(' · ')}`);
  const mostrate = chiavi.filter(([, , n]) => !n).map(([l]) => String(l));
  riga(null, 'A20.2', mostrate.length === 0 ? 'nessuna figura della verticale mostrata, a nessun gradino (anche 5-6, scheda esercizio)' : `gradini ${mostrate.join(', ')} ancora mostrati nella scala della scheda esercizio: la figura (verticale libera) è il loro archetipo; il muro sullo sfondo resta (media lead)`);
}

/* ============================================================== M25 */
{
  const s3 = sess(N, 'circuito-3');
  const piano = N.C.buildGuidedPlan(s3, 1);
  const i = piano.findIndex((s: Any) => s.kind === 'work' && s.blockCode === 'H1');
  const rec = piano[i + 1];
  riga(rec?.kind === 'rest' && rec.hint === 'Prima in ginocchio per due respiri, poi in piedi. La serie dopo parte al tuo «Via».' && rec.seconds === 60,
    'M25', `recupero fra le serie di H1 (${String(rec?.label)}, ${String(rec?.seconds)}″): «${String(rec?.hint)}»`);
  const dN = N.C.estimatedSeconds(piano); const dV = V.C.estimatedSeconds(V.C.buildGuidedPlan(sess(V, 'circuito-3'), 1));
  riga(dN === dV && dN === 2363, 'M25b', `durata S3 invariata: ${String(dV)} → ${String(dN)} s`);
}

/* ============================================================== T-49 */
const INIZIO = '2026-03-02';
let prog = 0;
const voce = (code: string, slug: string, level: number, v: number[], tempo: boolean | null = true): Any => ({ blockCode: code, exercise: slug, variantLabel: 'x', level, tempoRespected: tempo, sets: v.map((x, i) => ({ setIndex: i + 1, side: null, value: x, rir: 1, loadKg: 0, heartRate: null, note: null })), note: null });
const sed = (X: Any, date: string, sid: string, voci: Any[]): Any => ({ id: `${date}-${String(++prog).padStart(5, '0')}`, date, week: X.SC.programWeek(INIZIO, date), sessionId: sid, status: 'completed', exercises: voci, note: null });
const st = (slug: string, level: number): Any => ({ exercise: slug, level, eccentricBonusSeconds: 0, bottomPauseBonusSeconds: 0, loadKg: 0 });
const rivedi = (X: Any, week: number, sessions: Any[], states: Map<string, Any>): Any =>
  X.RV.reviewWeek({ week, sessions, states, tests: new Map(), weekEnd: X.SC.weekEndDate(INIZIO, week), today: X.DT.addDays(X.SC.weekEndDate(INIZIO, week), 1), decisioni: [] });
{
  const mis = N.P.PROGRESSION_SCALES.flatMap((s: Any) => s.steps.filter((x: Any) => x.measurement !== null).map((x: Any) => `${String(x.slug)}=${String(x.measurement)}`));
  const atteso = ['core-l1=seconds', 'core-l2=seconds', 'core-l3=seconds', 'core-l4=reps', 'core-l5=reps', 'core-l6=reps'];
  riga(JSON.stringify(mis) === JSON.stringify(atteso), 'T49.1', `misura per gradino: ${mis.join(' ')} (solo il core)`);
  /* Misura di ogni gradino, dal nome (scritta qui): il core 1-3 sono tenute, 4-6 ripetizioni. */
  const nomi = N.P.getProgressionScale('core').steps.map((x: Any) => String(x.name));
  riga(null, 'T49.1b', `nomi della scala core: ${nomi.join(' | ')}`);
  const B3 = sess(N, 'circuito-3').blocks.find((b: Any) => b.code === 'B3');
  riga(JSON.stringify(N.PR.livelliNelBlocco('core', B3)) === '[1,2,3]', 'T49.2', `livelliNelBlocco S3 B3: ${JSON.stringify(N.PR.livelliNelBlocco('core', B3))}`);
  /* Ogni blocco giudicato di ogni seduta (circuiti e archiviate): i gradini offerti hanno la misura del blocco. */
  const err: string[] = []; let blocchi = 0;
  for (const s of N.SS.ALL_SESSIONS) for (const b of s.blocks) {
    const ex = N.E.getExercise(b.exercise); if (ex.pattern === null || (b.prescription.kind !== 'reps' && b.prescription.kind !== 'seconds')) continue;
    blocchi += 1;
    const lv = N.PR.livelliNelBlocco(ex.pattern, b);
    for (const l of lv) { const m = N.P.getProgressionStep(ex.pattern, l).measurement ?? ex.measurement; if (m !== b.prescription.kind) err.push(`${String(s.id)}/${String(b.code)} ${String(l)} ${String(m)}≠${String(b.prescription.kind)}`); }
    if (lv.length === 0) err.push(`${String(s.id)}/${String(b.code)} nessun gradino`);
  }
  riga(err.length === 0, 'T49.3', `${String(blocchi)} blocchi (circuiti e archiviati): i gradini offerti hanno la misura del blocco${err.length ? ` — ${err.slice(0, 5).join(' | ')}` : ''}`);
  /* Revisione dell'hollow hold al 3 con tutto sopra 45″. */
  const coppia = (X: Any, L: number, a: number[], b: number[]): Any[] => [sed(X, '2026-03-04', 'circuito-3', [voce('B3', 'hollow-hold', L, [40, 40, 40])]), sed(X, '2026-03-18', 'circuito-3', [voce('B3', 'hollow-hold', L, a)]), sed(X, '2026-03-25', 'circuito-3', [voce('B3', 'hollow-hold', L, b)])];
  let r = rivedi(N, 4, coppia(N, 3, [46, 47, 50], [48, 46, 46]), new Map([['hollow-hold', st('hollow-hold', 3)]]));
  const am = r.alMassimo.find((x: Any) => x.exercise === 'hollow-hold'); const v3 = r.verdicts.find((x: Any) => x.exercise === 'hollow-hold');
  const TESTO = 'Hollow hold: 45″ pieni in tutte le serie. Il gradino dopo, l’hanging knee raise, si misura a ripetizioni e non sta in questo blocco: qui le leve sono finite.';
  riga(v3 === undefined && am?.motivo === 'leve-finite' && am?.testo === TESTO, 'T49.4', `hollow al 3, tutto sopra 45″: verdetto ${String(v3?.kind ?? 'nessuno')}; alMassimo ${String(am?.motivo)}; testo = specifica ${String(am?.testo === TESTO)}${am?.testo !== TESTO ? ` («${String(am?.testo)}»)` : ''}`);
  const rV = rivedi(V, 4, coppia(V, 3, [46, 47, 50], [48, 46, 46]), new Map([['hollow-hold', st('hollow-hold', 3)]]));
  riga(null, 'T49.4b', `prima (8b5f9b9): ${String(rV.verdicts.find((x: Any) => x.exercise === 'hollow-hold')?.title ?? 'nessun verdetto')}`);
  r = rivedi(N, 4, coppia(N, 2, [46, 47, 50], [48, 46, 46]), new Map([['hollow-hold', st('hollow-hold', 2)]]));
  riga(r.verdicts.find((x: Any) => x.exercise === 'hollow-hold')?.stateAfter?.level === 3, 'T49.5', `hollow al 2, tutto sopra 45″: sali al ${String(r.verdicts.find((x: Any) => x.exercise === 'hollow-hold')?.stateAfter?.level)} (positivo: dal 2 si sale ancora)`);
  /* Fine seduta. */
  const ex = N.E.getExercise('hollow-hold'); const range = N.RG.resolveBlockRange(B3, ex, new Map());
  const fs = (L: number): Any => N.PR.evaluateProgression({ block: B3, exercise: ex, state: st('hollow-hold', L), logged: voce('B3', 'hollow-hold', L, [45, 46, 47]), range, week: 4, currentMaxReps: null, salita: { consentita: true, inizio: '2026-03-04', dal: '2026-03-18' }, rientro: null, aumentoRecente: null });
  const f3 = fs(3); const f2 = fs(2);
  const lv3 = f3.levers.find((l: Any) => l.lever === 'variant');
  riga((f3.suggestion === null || f3.suggestion.nextState.level <= 3) && lv3?.available === false && f2.suggestion?.nextState?.level === 3, 'T49.6',
    `fine seduta: al 3 ${String(f3.suggestion?.lever ?? 'nessuna proposta')}, variante «${String(lv3?.reason)}»; al 2 → ${String(f2.suggestion?.nextState?.level)}`);
  /* Confronto su diari casuali di ogni blocco giudicato dei circuiti: differenze solo dove T-49 le vuole. */
  let seme = 5; const rnd = (): number => { seme = (seme * 1103515245 + 12345) & 0x7fffffff; return seme / 0x7fffffff; };
  const diff = new Map<string, number>(); let casi = 0; const strane: string[] = []; let oltre = 0;
  for (const s of N.CD.CIRCUIT_SESSIONS) for (const b of s.blocks) {
    if (b.excludeFromReview === true || (b.prescription.kind !== 'reps' && b.prescription.kind !== 'seconds')) continue;
    const exN = N.E.getExercise(b.exercise); if (exN.pattern === null) continue;
    const bV = sess(V, s.id).blocks.find((x: Any) => x.code === b.code);
    for (let i = 0; i < 250; i += 1) {
      const L = 1 + Math.floor(rnd() * 6); const p = b.prescription;
      const g = (): number => Math.max(0, Math.round(p.min - 4 + rnd() * (p.max - p.min + 8)));
      const n = b.cappedHold === true ? 2 : 3;
      const a = Array.from({ length: n }, g); const c = Array.from({ length: n }, g);
      const run = (X: Any): string => {
        const rr = rivedi(X, 4, [sed(X, '2026-03-04', s.id, [voce(b.code, b.exercise, L, a.map(() => p.min))]), sed(X, '2026-03-18', s.id, [voce(b.code, b.exercise, L, a)]), sed(X, '2026-03-25', s.id, [voce(b.code, b.exercise, L, c)])], new Map([[b.exercise, st(b.exercise, L)]]));
        const k = rr.verdicts.find((x: Any) => x.exercise === b.exercise);
        if (X === N && k?.stateAfter?.level != null && exN.pattern !== null && N.PR.cambiaMisura(exN.pattern, k.stateAfter.level, b) && k.stateAfter.level !== L) oltre += 1;
        return k === undefined ? `- ${JSON.stringify(rr.alMassimo.map((x: Any) => x.motivo))}` : `${String(k.kind)} ${String(k.stateAfter.level)}`;
      };
      casi += 1; const x = run(N); const y = bV === undefined ? '' : run(V);
      if (x !== y) { const key = `${String(s.id)}/${String(b.code)} L${String(L)}: ${y} → ${x}`; diff.set(key, (diff.get(key) ?? 0) + 1); if (!(b.exercise === 'hollow-hold' && L >= 3)) strane.push(key); }
    }
  }
  riga(strane.length === 0 && oltre === 0, 'T49.7', `${String(casi)} diari casuali su ogni blocco giudicato dei circuiti, gradini 1-6: verdetti verso un gradino di misura diversa ${String(oltre)}; differenze da 8b5f9b9: ${[...diff].map(([k, n]) => `${k} ×${String(n)}`).join(' | ') || 'nessuna'}${strane.length ? ` — FUORI ATTESA: ${strane.slice(0, 4).join(' | ')}` : ''}`);
  /* Diari «tutto sopra il massimo» (dove T-49 può cambiare la salita) e «tutto sotto il minimo» (la discesa), ogni blocco, gradini 1-6. */
  {
    const out = new Map<string, number>(); let n = 0;
    for (const s of N.CD.CIRCUIT_SESSIONS) for (const b of s.blocks) {
      if (b.excludeFromReview === true || (b.prescription.kind !== 'reps' && b.prescription.kind !== 'seconds')) continue;
      const exN = N.E.getExercise(b.exercise); if (exN.pattern === null) continue;
      const p = b.prescription; const k = b.cappedHold === true ? 2 : 3;
      for (const L of [1, 2, 3, 4, 5, 6]) for (const val of [p.max + 2, Math.max(0, p.min - 3)]) {
        const run = (X: Any): string => {
          const rr = rivedi(X, 4, [sed(X, '2026-03-04', s.id, [voce(b.code, b.exercise, L, Array(k).fill(val))]), sed(X, '2026-03-18', s.id, [voce(b.code, b.exercise, L, Array(k).fill(val))]), sed(X, '2026-03-25', s.id, [voce(b.code, b.exercise, L, Array(k).fill(val))])], new Map([[b.exercise, st(b.exercise, L)]]));
          const v = rr.verdicts.find((x: Any) => x.exercise === b.exercise);
          return v === undefined ? `- ${JSON.stringify(rr.alMassimo.filter((x: Any) => x.exercise === b.exercise).map((x: Any) => x.motivo))}` : `${String(v.kind)} ${String(v.stateAfter.level)}`;
        };
        n += 1; const x = run(N); const y = run(V);
        if (x !== y) { const key = `${String(s.id)}/${String(b.code)} ${String(b.exercise)} L${String(L)} ${val > p.max ? 'sopra' : 'sotto'}: ${y} → ${x}`; out.set(key, 1); }
      }
    }
    const fuori = [...out.keys()].filter((key) => !key.includes('hollow-hold'));
    riga(fuori.length === 0, 'T49.9', `${String(n)} diari netti (sopra il massimo / sotto il minimo), ogni blocco, gradini 1-6: differenze da 8b5f9b9 ${[...out.keys()].join(' | ') || 'nessuna'}`);
  }
  /* Blocchi archiviati a ripetizioni del core: discesa dal 4 (latente: si arriva solo da #/seduta). */
  for (const [sid, code, slug] of [['lower-a', 'D2', 'hanging-leg-raise'], ['lower-b', 'D', 'ab-wheel-o-rollout-trx']] as const) {
    const b = sess(N, sid)?.blocks.find((x: Any) => x.code === code); if (b === undefined) continue;
    const p = b.prescription; const low = [p.min - 3, p.min - 2, p.min - 4];
    const rr = rivedi(N, 4, [sed(N, '2026-03-04', sid, [voce(code, slug, 4, low)]), sed(N, '2026-03-18', sid, [voce(code, slug, 4, low)]), sed(N, '2026-03-25', sid, [voce(code, slug, 4, low)])], new Map([[slug, st(slug, 4)]]));
    const k = rr.verdicts.find((x: Any) => x.exercise === slug);
    riga(null, 'T49.8', `${sid}/${code} (archiviato, ripetizioni) al 4 sotto il minimo: ${String(k?.kind ?? 'nessun verdetto')} → ${String(k?.stateAfter?.level ?? '-')}${k ? ` «${String(k.change).slice(0, 110)}»` : ''}`);
  }
}
console.log(`\n${no === 0 ? 'Nessun NO' : `${String(no)} NO`}`);
