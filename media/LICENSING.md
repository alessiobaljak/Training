# LICENSING.md — fonti delle immagini e loro termini

L'app diventerà pubblica. Una fonte senza uso commerciale chiaro non si usa.

## 1. RepDB — 81 file `.webp` in `src/assets/exercises-repdb/` (erano 91; 6 tolti il 2026-11-21 perché senza usi, poi `trx-row` e `inverted-row` in `db2544e`, T-37)

- **Testo verificato alla fonte**: https://repdb.co/license/ — «RepDB License
  (v1.2)», scaricata e letta il **2026-11-08**. Esistono due livelli
  (*Standard* e *Stills*) con testi quasi identici sui punti che ci riguardano,
  più la **Media Use Addendum (m1.0)**, inclusa in ogni ordine Standard e
  Stills. È pubblicata anche una v1.1: **vale la versione citata dal checkout
  del nostro ordine**, non l'ultima pubblicata.
- Licenziante: Sergei Argutin (RepDB), Berlino. Legge tedesca.

### Quello che possiamo fare (citazione)
> Use the dataset and images inside your own commercial products (web, mobile,
> desktop), at any revenue. [...] Resize, crop, compress, or colour-adjust the
> images for use in your products (AI-based restyling remains prohibited).
> Ship images as part of your app bundles / web pages [...]

Copre il nostro uso: bundle a build time, cache del service worker, nessun
tetto di fatturato. Copre anche l'ottimizzazione (ridimensiona, ritaglia,
comprimi). La Media Use Addendum aggiunge video, corsi, presentazioni e social.

### Termine 3 — niente ridistribuzione come dataset (citazione)
> Resell, redistribute, or sublicense the raw dataset or raw images as a
> dataset / asset pack.
> Make the raw dataset or the image catalog available in bulk — for example a
> publicly accessible archive of the bundle, an open storage bucket containing
> the catalog, a bulk-download endpoint, or a product that in effect acts as a
> proxy for downloading the dataset. (Serving individual images or records to
> your product's users is expressly fine.)

Rispettato per costruzione: nel repo stanno solo i file che l'app mostra, e un
test lo verifica (`non ci sono immagini copiate e mai usate`).

### Termine 5 — niente modelli generativi, PER ESTESO (citazione integrale)
> Use the images as input, reference, or conditioning material for generative
> models — image-to-image restyling, style transfer, or fine-tuning — the
> artwork ships in its two styles; custom styles are an Enterprise service.

E, separatamente:
> Train machine-learning models that reproduce the dataset or substitute for
> it, whether offered commercially or for free. (Using the data to power
> features of your own product — search, recommendations, embeddings — is
> fine.)

**Conseguenza operativa.** L'unica libreria fotografica che l'app possiede non
può legalmente alimentarne una generata: né image-to-image, né trasferimento di
stile, né messa a punto. Un modello generativo è ammissibile **solo** se non
vede mai un file RepDB — né come input, né come riferimento, né dentro un
prompt che descrive quello stile. «Stile coerente con la libreria esistente»
scritto in un prompt è già un riferimento.

### Tre cose che il repo dice e la licenza non conferma
1. **L'attribuzione non è obbligatoria.** La v1.2 dice: *«Attribution (request,
   not a condition) — a credit line [...] is appreciated and helps the project,
   but is not required.»* `CLAUDE.md`, `src/data/exercise-art.ts` e il test
   «l'attribuzione richiesta dalla licenza» la chiamano richiesta. Tenerla è
   giusto e gratuito, ma la frase va corretta: la teniamo per scelta, non per
   obbligo. (Verificare prima il testo della versione del nostro ordine.)
2. **Le illustrazioni RepDB sono generate con strumenti AI.** Testo della
   licenza: *«All images are original works generated with AI tooling
   commissioned by RepDB — not copied or derived from any third-party exercise
   dataset or image library.»* Il repo le chiama «disegni fatti da
   illustratori» (`exercise-art.ts`, `ExerciseArt.tsx`): è falso e, su un'app
   pubblica che si vanta di non avere AI dentro, è la frase che fa più danno.
   Non cambia nulla sui diritti — sono opere originali, regolarmente licenziate.
3. **Non sappiamo chi è il licenziatario.** La licenza è nominale, non
   trasferibile, legata a un ordine Lemon Squeezy, e prevede l'obbligo di
   indicare il numero d'ordine su richiesta. Nel repo non c'è traccia di
   livello acquistato, numero d'ordine, versione accettata né intestatario.
   **Domanda per Alessio, prima del pubblico.**

## 2. Figure schematiche — 174 file `.svg` (72 esercizi + 102 gradini)

Prodotte da `scripts/generate-exercise-svg.mjs`, codice di questo repo. Nessun
modello generativo, nessuna immagine di terzi in ingresso, nessun costo,
nessun vincolo. Deterministiche: stesso codice, stesso file. Licenza: quella
del repo. Si rigenerano con `npm run svg`.
**Prove di stile del 2026-11-18** (`STYLE_TRIALS.md`): stesso generatore,
stesse pose, colori da gettoni CSS scritti qui. Nessuna fonte nuova, nessuna
foto RepDB come riferimento (termine 5), nessun file in `src/assets/`.

## 3. Figure generate da testo con un modello AI (fonte 3)

**Decisione di Alessio, 2026-11-21** (`docs/SESSION_STATE.md`): le figure
mancanti si generano **a design time**, **partendo solo dal testo**, e ognuna
entra nell'app solo dopo la sua approvazione. In produzione nessuna
generazione (CLAUDE.md, regola 2). Genera la sessione principale; il media
lead non genera, scrive stile, prompt, checklist e registro.
**Decisione di Alessio, 2026-11-23**: si genera con Google Gemini attraverso
l'API (`generativelanguage.googleapis.com`, SDK `google-genai`), chiave sua
nei Network secrets. Esito della verifica: §3.6.

### 3.1 Modelli verificati — 2026-11-21
Verifica della sessione principale sui metadati dell'Hub, **rifatta qui lo
stesso giorno** su API dell'Hub (`/api/models/<id>`), model card e file del
repo. Vale la revisione indicata: una revisione nuova si riverifica.

| modello | URL | testo della licenza | revisione | accesso |
|---|---|---|---|---|
| `Qwen/Qwen-Image` | https://hf.co/Qwen/Qwen-Image | `license: apache-2.0` nel model card; file `LICENSE` nel repo con il testo integrale «Apache License Version 2.0, January 2004»; README: «Qwen-Image is licensed under Apache 2.0.» | `75e0b4b` (modificato 2025-08-18) | libero |
| `Tongyi-MAI/Z-Image-Turbo` | https://hf.co/Tongyi-MAI/Z-Image-Turbo | `license: apache-2.0` nel model card. **Nessun file LICENSE nel repo del modello** e nessuna sezione licenza nel README | `f332072` (2026-01-30) | libero |
| `black-forest-labs/FLUX.1-schnell` | https://hf.co/black-forest-labs/FLUX.1-schnell | `license: apache-2.0`; README: «Released under the `apache-2.0` licence, the model can be used for personal, scientific, and commercial purposes.» | `169573f` (2026-11-19) | gate automatico: «If you are affiliated with a company, we may email you about our models, products and commercial licensing» |
| `Qwen/Qwen-Image-Edit-2511` | https://hf.co/Qwen/Qwen-Image-Edit-2511 | `license: apache-2.0`, `pipeline_tag: image-to-image`; README: «Qwen-Image is licensed under Apache 2.0.» | `6f3ccc0` (2025-12-23) | libero; solo per §3.4 |

**Esclusi** (verificati qui, stessa data e stesso metodo): `FLUX.1-dev`
(`45d95c4`), `FLUX.1-Krea-dev` (`7ecf4c6`), `FLUX.1-Kontext-dev` (`5b73edc`):
`license: other`, `license_name: flux-1-dev-non-commercial-license`. Non
commerciale ⇒ non si usa, nemmeno per prova.

### 3.2 Cosa dice Apache-2.0, per noi
- §2: licenza perpetua, mondiale, gratuita, irrevocabile di uso, riproduzione
  e modifica del *Work* (pesi e codice), commerciale compreso.
- **Nessuna condizione sugli output.** Gli obblighi di §4 (copia della
  licenza, NOTICE) scattano solo se ridistribuiamo il modello: non lo facciamo.
- §6: nessun diritto sui marchi, salvo «reasonable and customary use in
  describing the origin of the Work». Una riga di credito descrittiva va bene.
- §7–§8: nessuna garanzia, nessuna manleva. Se un'immagine somiglia a una
  persona reale o a un'opera altrui, il rischio è nostro: checklist §5, G8.
- Le immagini generate senza apporto creativo umano probabilmente **non sono
  protette da diritto d'autore** (UE e USA). Le usiamo liberamente; non
  possiamo impedire che altri le copino. Non si scrive «©» sulle immagini.

### 3.3 Quale si ammette, e a quali condizioni
**Modello della libreria dal 2026-11-23: `gemini-3-pro-image` (§3.6). Uno
solo**: lo stile lo fanno modello e prompt insieme, due modelli fanno due
librerie. Dal 2026-11-21 al 2026-11-23 era `Qwen/Qwen-Image` @ `75e0b4b`
(motivi, riserva Z-Image-Turbo e FLUX.1-schnell non ammesso: ARCHIVE.md).
Nessuna immagine Qwen è entrata nella libreria: le due prove dello swing
sono scartate. I modelli di §3.1 restano verificati per licenza, non in uso.

Condizioni, tutte e per ogni immagine:
- **C1 Solo testo in ingresso.** Nessun file RepDB: né come immagine, né come
  riferimento, né **descritto nel prompt** («like the existing images»,
  «same style as the library», «blue background», nomi di file o di esercizi
  RepDB, la parola RepDB). Nessuna foto di terzi, nessuna foto di una persona
  reale (Alessio compreso), nessun nome di persona o di marchio nel prompt
  (TRX → «suspension trainer»).
- **C2 Il prompt nasce dalla scheda del designer**, non dall'immagine che
  sostituisce. Chi scrive o riempie un prompt non ha davanti una foto RepDB:
  il media lead non guarda foto RepDB nell'invocazione in cui scrive stile o
  prompt (separazione voluta dal 2026-11-21).
- **C3 Tutto registrato**: modello e sha, passi, guidance, misure, seme,
  prompt e negativo **esatti** in `media/prompts/<chiave>.md`; la riga di
  LIBRARY.md li cita. Stesso modello, stessi parametri, stesso seme.
- **C4 Niente riscrittura del prompt.** La Space ufficiale di Qwen-Image ha
  «Prompt Enhance» **acceso per default**: manda il prompt a un LLM esterno
  (DashScope, `qwen-plus`) che lo riscrive e aggiunge «Ultra HD, 4K,
  cinematic composition». Va spento, e il seme va fissato («Randomize seed»
  è acceso per default). Il prompt registrato è quello eseguito.
- **C5 Dove gira si registra**: in locale con `diffusers`, oppure Space o
  provider con id e sha. Un servizio ospitato aggiunge i suoi termini agli
  output: si leggono e si scrivono qui **prima** del primo file. Uno strumento
  che non dichiara quale modello esegue (per esempio un MCP «Flux1») non si
  usa: se esegue FLUX.1-dev o Krea-dev è fuori licenza. **Per il pilota: chiusa, §3.5.**
- **C6 Nessun altro modello nella catena** senza passare da qui: niente
  upscaler, «face restore» (CodeFormer ha licenza non commerciale),
  rimozione dello sfondo, inpainting. Ritaglio, ridimensionamento e
  compressione con strumenti deterministici (`cwebp`, `sharp`) sì.
- **C7 Trasparenza.** L'app dice che queste immagini sono generate con AI e
  approvate da Alessio, accanto al credito RepDB (che va corretto per lo
  stesso motivo, §1 punto 2). Nel file, consigliato, XMP con IPTC
  `DigitalSourceType = trainedAlgorithmicMedia`. Gli obblighi dell'AI Act
  (art. 50) per chi pubblica contenuti generati: **NON VERIFICATI** qui, vanno
  a `compliance/` prima del rilascio pubblico.
- **C8 Approva Alessio, immagine per immagine**, dopo la checklist
  (REVIEW_CHECKLIST §5) e training-quality.

### 3.4 Un'immagine nostra come ingresso per un'altra (aggiornato 2026-11-23)
**Per la licenza sì.** Il termine 5 vincola i file RepDB, non le nostre
immagini: un'immagine generata da solo testo con queste condizioni è nostra e
può fare da riferimento o da base di una modifica. **La scelta resta di
Alessio**, perché è lui che ha detto «partendo solo dal testo». Con Gemini
la strada proposta è: **A** atleta di riferimento (una volta, da solo testo,
approvata da Alessio) → **fotogramma 1** da testo + A → **fotogramma 2**
modifica del fotogramma 1 (+ A).
- **E1** L'ingresso è un'immagine registrata in LIBRARY.md (o in
  `media/prompts/atleta.md` per A) e già passata dalla checklist: un difetto
  del primo si copia nel secondo.
- **E2** Mai un'immagine che ha toccato RepDB: nessun collage, ritaglio,
  ritocco, nessun «falla come questa». Mai foto di terzi o di persone reali.
- **E3** Il modello che modifica è ammesso: `gemini-3-pro-image` sì (lo
  stesso, §3.6); `Qwen-Image-Edit-2511` sì ma non in uso; `FLUX.1-Kontext-dev`
  no (non commerciale).
- **E4** La riga dell'immagine ottenuta dice `E` (o `+A`) e gli ingressi, con
  lo sha256 di ciascuno.
- **E5** (Gemini) Quello che si manda all'API entra nella licenza che i
  Google APIs Terms (§5b) danno a Google sui contenuti «submitted… to or
  from the APIs». Un file RepDB mandato per sbaglio violerebbe il termine 5
  **e** il termine 3 (sublicenza): l'ingresso si sceglie per sha256 da un
  elenco chiuso, mai da una cartella.
Il dittico (T2) con Gemini non serve: la modifica tiene la persona e evita
la riga fra i pannelli e il taglio a metà.

### 3.5 Servizio per Qwen-Image (2026-11-21, non più in uso)
Space `mcp-tools/Qwen-Image` @ `bce5b19`, condizioni S1–S4: testo in
ARCHIVE.md. Vale solo se si torna a Qwen-Image.

### 3.6 Gemini 3 Pro Image — **ammesso il 2026-11-23**, modello della libreria
Letti qui il **2026-11-23** (pagine scaricate e lette, non riassunti di terzi):
| documento | URL | versione |
|---|---|---|
| Gemini API Additional Terms of Service | https://ai.google.dev/gemini-api/terms | «Effective March 23, 2026» |
| Google APIs Terms of Service | https://developers.google.com/terms | «Last modified: November 9, 2021» |
| Generative AI Prohibited Use Policy | https://policies.google.com/terms/generative-ai/use-policy | «Last Modified: December 17, 2024» |
| Modello, prezzi | https://ai.google.dev/gemini-api/docs/models/gemini-3-pro-image | stabile; Free Tier «Not available» |
| Ritiri | https://ai.google.dev/gemini-api/docs/deprecations | `gemini-3-pro-image-preview`: shutdown **25 giugno 2026**, sostituto `gemini-3-pro-image` (uscito 28 maggio 2026) |
| Generazione, SynthID | https://ai.google.dev/gemini-api/docs/image-generation | «All generated images include a SynthID watermark» |

**Cosa dicono, per noi (citazioni):**
- Output: «Google won't claim ownership over that content. You acknowledge
  that Google may generate the same or similar content for others». Nessun
  limite all'uso commerciale; «You're responsible for your use of generated
  content». Esclusiva: nessuna.
- Uso: «for developers building with Google AI models for professional or
  business purposes, not for consumer use». 18 anni o più.
- Dati: con il servizio a pagamento Google «doesn't use your prompts… or
  responses to improve our products», li conserva per un periodo limitato
  contro gli abusi. **Gemini 3 Pro Image non ha piano gratuito**: serve un
  progetto Cloud con fatturazione (≈ 0,134 $ per immagine 1K).
- Ingressi (API Terms §5b): a Google una licenza «perpetual, irrevocable,
  worldwide, sublicensable» sui contenuti «submitted, posted, or displayed
  to or from the APIs», per fornire e migliorare le API → E5.
- Prohibited Use Policy: niente che tocchi esercizi di una persona inventata,
  **tranne** «Misrepresenting the provenance of generated content by claiming
  it was created solely by a human, in order to deceive»: la frase di
  `ExerciseArt.tsx` «illustrazioni vere, fatte da illustratori» va tolta
  **prima** che una foto Gemini entri nell'app (C7 diventa bloccante).
- Disclaimer: «experimental technology… Use discretion before relying on,
  publishing, or otherwise using content». Lo copre la catena checklist →
  training-quality → Alessio.

**Perché sostituisce Qwen-Image**: segue istruzioni complesse ragionando
(«Thinking», non disattivabile), tiene la stessa persona fino a 5 immagini di
riferimento, modifica un'immagine data: il problema della stessa persona fra
due fotogrammi (e fra esercizi) si risolve senza dittico.
**Cosa si perde**: modello chiuso, nessun seme documentato per le immagini
(niente riproducibilità bit a bit), nessun prompt negativo separato, costo
per immagine, termini che Google cambia con 30 giorni di preavviso.

**Condizioni per Gemini** (C1–C8 valgono tutte; qui come si applicano):
- **G-C1** Modello `gemini-3-pro-image`, **mai** `-preview` (ritirato: il
  plugin proposto, MIT, lo usa ancora e non va usato così com'è). Prima di
  ogni lotto si rilegge la pagina dei ritiri.
- **G-C2** Solo servizio a pagamento, chiave di Alessio nei Network secrets:
  mai nel repo, nei log, nei rapporti o nei file del prompt.
- **G-C3** Si registra per ogni immagine: richiesta esatta (testo,
  `aspect_ratio`, `image_size`, sha256 degli ingressi), `modelVersion` e
  `responseId` della risposta, data, sha256 del PNG grezzo. Il grezzo si
  conserva fuori dal repo: è lui la riproducibilità, non un seme.
- **G-C4** Si salva **solo l'immagine finale**: le immagini intermedie del
  «Thinking» non sono il risultato.
- **G-C5** Ingressi solo da E1–E5: A, il fotogramma 1 dello stesso
  esercizio. Nessun'altra immagine, nessuna ricerca Google attiva
  (*grounding* spento: porterebbe immagini del web nella catena).
- **G-C6** SynthID resta: non si tenta di toglierlo. Ridimensionare e
  comprimere con `sharp`/`cwebp` è C6 e va bene.
- **G-C7** Credito in app: «immagini generate con AI (Google Gemini) e
  approvate»; frase sugli illustratori corretta (vedi sopra). XMP consigliato.
- **NON VERIFICATI** (non letti qui): Google Cloud Terms per pagamenti,
  Data Processing Addendum, Privacy Policy, model card DeepMind; e se la
  clausola sui minori («application… likely to be accessed by individuals
  under the age of 18») tocchi un'app pubblica che **non** chiama l'API ma
  mostra immagini fatte prima: per me no (l'app non è un «API Client»), ma
  è un'interpretazione → `compliance/` prima del pubblico.

## 4. Fonti escluse
Nessun'altra fonte è in uso. Escluse per licenza: FLUX.1-dev, FLUX.1-Krea-dev,
FLUX.1-Kontext-dev (§3.1). Ritirato da Google: `gemini-3-pro-image-preview`
(shutdown 25 giugno 2026, §3.6). Strumenti MCP esclusi (sessione principale,
2026-11-21): «Qwen-Image-2.1-Turbo» (Space `hugging-apps/qwen-qwen-image-2-1-turbo`,
modello `Qwen/Qwen-Image-2.1-Turbo`, «Qwen RESEARCH LICENSE», «Research and
evaluation use only»); «Flux1» gr1 (Krea dev) e gr4 (Kontext dev), non
commerciali. Qualunque proposta nuova entra qui con testo, URL e
data di verifica **prima** che un file entri in `src/assets/`.
