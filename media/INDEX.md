# INDEX.md — memoria di `exercise-media-lead`

**Stato al 2026-11-23** (`64b86ca`). 73 esercizi: 25 con foto, 37 solo SVG,
11 senza. 81 foto RepDB, 175 SVG, **0 generate**. LIBRARY 310: 25 verificate, 35 da
rifare, 192 da verificare, 58 ritirate, **0 approvate**. 34 delle sedute attive senza foto (COVERAGE §6).

**2026-11-23**: fonte 3 passa a **Gemini 3 Pro Image** (Alessio; LICENSING §3.6); Qwen archiviato. T-48: `handstand-l1` e `oscillazioni-polsi` nascoste, confermato. T-37:
`rings-inverted-row` scartata per ogni gradino; `horizontal-pull-l2`, `l4`, `l5`, `l6` (SVG `row` = TRX) da togliere (R13).
A20 (64b86ca): `verticale-al-muro`, `handstand-l2…l4` nascoste, confermato; proposto `l5`, `l6` (R1). Schede 2-4: mancano.

**Fonti.** RepDB (81 `.webp`); SVG solo dove non c'è altro; **fonte 3**:
`gemini-3-pro-image` (mai `-preview`, ritirato) via API a pagamento, chiave di Alessio.

**Decisioni chiave.**
1. Il media lead **non genera**. La fonte 3 è solo testo (C1–C8, LICENSING
   §3.3): nessun file RepDB in ingresso, né descritto nel prompt. **Mai foto
   RepDB nella stessa invocazione in cui si scrivono stile o prompt** (C2).
2. Un esercizio prende un archetipo (o una scheda) nuovo quando cambiano il
   gesto o l'attrezzo, non quando «assomiglia».
3. Parametro nuovo → si rileggono tutte le voci (R7); prima le misure, poi l'occhio (R8).
4. `verificata` ≠ `approvata`: approva solo Alessio. Senza `frames`/`equipment` ogni verifica è provvisoria.
5. Catena: livello proprio → `REPDB_ART` poi `exercises/*.svg`; altro gradino → `REPDB_STEP_ART` poi `steps/*.svg`; `FIGURE_SENZA_IMMAGINE` = niente. La foto si confronta con la `variantNote` del blocco (R11).
6. **Prima cosa a ogni invocazione**: `node --experimental-strip-types media/scripts/library-drift.mts` (R12).

**Cosa contiene ogni file.**
- `STYLE_GUIDE.md` — fonti e convivenza, inquadrature, fotogrammi; **§8 foto generate**: soggetto, vestiti, fondale, file, prompt Gemini A/F1/E, segnaposto, dizionario attrezzi.
- `LICENSING.md` — RepDB v1.2 (termine 5 per esteso); **§3 fonte 3**: C1–C8, ingressi nostri (E1–E5), **§3.6 Gemini** (termini letti 2026-11-23); §4 escluse.
- `REVIEW_CHECKLIST.md` — 8 punti, scarto, foglio di contatto, misure; **§5 G0–G11** per le foto generate.
- `LIBRARY.md` — una riga per immagine (310), con `grep`; formato delle righe «generata AI» in testa. Unico oltre le 300.
- `COVERAGE.md` — conti, rischio, archetipi (§3: censimento md5 dei gradini, 25 gruppi da giudicare), foto RepDB non corrispondenti (10 su 12 applicate), debiti, §6 i 32 da generare.
- `REJECTIONS.md` — R1–R13. `GENERATOR_SPEC.md` — SVG, congelato (300 righe). `STYLE_TRIALS.md` — prove SVG, superate dal rifiuto.
- `prompts/` — richieste esatte ed esecuzioni. Pilota Gemini pronto: `atleta` (A), kb-swing, corda-battaglia-slam, apertura-anche, respirazione-360.
- `scripts/` — `contact-sheet.mjs` (anche webp), `pose-audit.mjs`, `library-drift.mts`. `reports/` — 11-08 … 11-21, 11-21-media-generate, 11-21-media-anelli, 11-23-media-gemini.

**Prossima invocazione**: Alessio sceglie l'atleta A → F1/E del pilota in
`media/pilot/` → G0–G11. In attesa:
Alessio su A, fatturazione Cloud, soggetto, RepDB; designer su swing a 2 o 3
fotogrammi, schede `horizontal-pull` 1, 3-6, `hammer-curl`, `handstand` 2-4; compliance su
clausola minori (Gemini) e AI Act.
