# 2026-11-23 — Fonte 3 con Google Gemini

Richiesta della sessione principale dopo la decisione di Alessio (2026-11-23):
generare con l'API Gemini (`generativelanguage.googleapis.com`, SDK
`google-genai`). Il plugin proposto `ypfaff/google-image-gen-plugin` (MIT,
405 righe) non si installa: la sessione principale chiama l'API direttamente.
Chiave di Alessio nei Network secrets, ancora da configurare. Qwen-Image
resta registrato; le due prove dello swing (2026-11-21) sono scartate.
Nessuna foto RepDB guardata in questa invocazione; nessuna immagine generata.

### Riepilogo
- **Gemini 3 Pro Image ammesso** come modello della libreria, al posto di
  Qwen-Image («un modello solo»). Termini letti qui il 2026-11-23: niente
  vieta il nostro uso, Google non rivendica la proprietà degli output, l'uso
  commerciale non ha limiti (LICENSING §3.6).
- **Il nome del modello è `gemini-3-pro-image`.** Il plugin usa
  `gemini-3-pro-image-preview`, **ritirato il 25 giugno 2026** (pagina dei
  ritiri di Google): così com'è non funziona.
- **Piano gratuito: non c'è** per questo modello. Serve un progetto Cloud con
  fatturazione; circa 0,134 $ per immagine 1K. Pilota ≈ 3 $, libreria dei 32
  ≈ 25 $ con tre tentativi per fotogramma.
- **Fotogramma 1 come riferimento per il 2: sì** per la licenza (LICENSING
  §3.4, E1–E5). Strada proposta: **A** atleta di riferimento, una volta,
  approvata da Alessio → **F1** da testo + A → **E** modifica di F1 (+ A). Il
  dittico non serve più.
- **Formato invariato**: webp 768×768 ≤ 60 KB. Gemini dà PNG 1024×1024 a 1K;
  riduzione Lanczos e compressione con `sharp` o `cwebp` (C6), nessun taglio.
- **Pilota pronto**: `media/prompts/atleta.md` e le richieste F1/E dei
  quattro esercizi, riempite dalle schede 5.1–5.4 del designer.

### Stato della libreria (fonti, copertura, verificate, da rifare)
Come da INDEX dopo T-37 (`db2544e`): 72 esercizi (25 con foto RepDB, 38 con
SVG, 9 senza immagine); 81 RepDB, 174 SVG, **0 foto generate**; 33 esercizi
delle sedute attive senza foto. LIBRARY.md: zero approvate. Oggi
`library-drift` ha trovato 4 righe indietro (`horizontal-pull-l2`, `l4`,
`l5`, `l6`, nascoste da `9d7b20f`): ora `ritirata`. Poi allineati a `8b5f9b9`:
`handstand-l1` nascosta (T-48: era la posa del pike push-up, archetipo
`pike`; il gradino 1 è «Verticale a L, piedi al muro») e `oscillazioni-polsi`
nuova e nascosta (T-43: SVG identica a `mobilita-anche-torace-spalle` a
etichetta tolta, R1). Decisione confermata dal media lead. Registro: 310
righe, 54 ritirate; sedute attive senza foto: 34 (+`verticale-al-muro`, H1).

### Immagini verificate (esito della checklist, motivo degli scarti)
Nessuna. Le due prove Qwen dello swing sono state scartate in prima lettura
dalla sessione principale, senza la checklist G0–G11. Tre difetti entrano
nei prompt Gemini: il pannello sinistro **frontale** (ora ogni fotogramma è
una richiesta con il suo punto di vista), lo **stativo da studio** in scena
(blocco STUDIO: «no lights, stands or studio gear in view»), i **segni sulla
campana** (dizionario: «a completely smooth, unmarked body»). Non vanno in
REJECTIONS.md: non sono stati verificati con la checklist.

### Da sviluppare (per la sessione principale): correzioni al generatore con criteri di accettazione
**S1 — Pilota con Gemini.**
1. Modello `gemini-3-pro-image`; `aspect_ratio` `1:1`, `image_size` `1K`,
   solo immagine in uscita, *grounding* spento. Richieste **identiche** a
   quelle in `media/prompts/<chiave>.md`.
2. Ordine: A (fino a 4 tentativi) → Alessio sceglie A → F1 di ogni esercizio
   con A come ingresso → E con F1 (da modificare) e A.
3. Si salva solo l'immagine finale, non le intermedie del «Thinking».
4. Grezzi PNG fuori dal repo; file finiti (768, webp q80, ≤ 60 KB) in
   `media/pilot/`, mai in `src/assets/`.
Accettazione: per ogni tentativo una riga in «Esecuzioni Gemini» con data,
`modelVersion`, `responseId`, sha256 degli ingressi e del grezzo; la chiave
non compare in nessun file né log; nessun altro modello nella catena.
Poi il media lead applica G0–G11.

**S2 — Pubblicazione** (invariata, più un punto bloccante): la frase
«illustrazioni vere, fatte da illustratori» di `ExerciseArt.tsx` va tolta
**prima** che una foto Gemini entri nell'app. Per la Prohibited Use Policy
spacciare un'immagine generata per opera umana è un uso vietato. Credito:
«immagini generate con AI (Google Gemini) e approvate».

### Licenze
| documento | URL | versione letta il 2026-11-23 |
|---|---|---|
| Gemini API Additional Terms | https://ai.google.dev/gemini-api/terms | Effective March 23, 2026 |
| Google APIs Terms | https://developers.google.com/terms | Last modified November 9, 2021 |
| Generative AI Prohibited Use Policy | https://policies.google.com/terms/generative-ai/use-policy | Last Modified December 17, 2024 |
| Modello e prezzi | https://ai.google.dev/gemini-api/docs/models/gemini-3-pro-image | stabile, nessun piano gratuito |
| Ritiri | https://ai.google.dev/gemini-api/docs/deprecations | `-preview` spento il 25 giugno 2026 |
| SynthID | https://ai.google.dev/gemini-api/docs/image-generation | «All generated images include a SynthID watermark» |
| Plugin | github.com/ypfaff/google-image-gen-plugin | MIT; usa il modello `-preview` |

Punti decisivi:
- **Proprietà**: «Google won't claim ownership over that content… may
  generate the same or similar content for others».
- **Uso commerciale**: nessun limite; servizio «for… professional or
  business purposes».
- **Dati**: con il servizio a pagamento prompt e risposte non servono a
  migliorare i prodotti di Google.
- **Ingressi**: a Google va una licenza perpetua e sublicenziabile su
  quello che si manda (API Terms §5b). Per questo un file RepDB mandato per
  sbaglio violerebbe i termini 5 **e** 3 di RepDB (E5): gli ingressi si
  scelgono per sha256.
- **SynthID**: è in ogni immagine, non si toglie; non disturba G6 perché è
  invisibile. Si aggiunge l'XMP consigliato (C7).

**NON VERIFICATI**: Google Cloud Terms (pagamenti), Data Processing
Addendum, Privacy Policy, model card DeepMind. Inoltre la clausola sui minori
(«application… likely to be accessed by individuals under the age of 18»):
per me non tocca un'app che mostra immagini fatte prima e non chiama l'API,
ma è un'interpretazione → `compliance/` prima del pubblico.

### Rischi (tecnica, licenze, coerenza)
- **Tecnica — alto**, come prima: una foto credibile e sbagliata insegna
  l'errore. Gemini ragiona sulle istruzioni, ma le mani, gli angoli e
  l'attrezzo si controllano lo stesso, uno per uno (G2–G5).
- **Riproducibilità — medio.** Non c'è un seme: un'immagine persa non si
  rifà uguale. Il grezzo conservato con il suo sha256 è l'unica copia.
- **Fornitore — medio.** Modello chiuso, termini che cambiano con 30 giorni
  di preavviso, ritiri: il `-preview` è durato sette mesi. Prima di ogni
  lotto si rilegge la pagina dei ritiri.
- **Licenze — medio.** C1, E5 e C7 sono i tre punti in cui un errore costa:
  ingresso RepDB, chiave esposta, frase sugli illustratori.
- **Coerenza — basso** con A: la stessa persona in tutta la libreria è ora
  ottenibile. Restano due aspetti (RepDB e foto), già fra le decisioni.

### Decisioni per Alessio
1. **Atleta di riferimento A**: lo ammetti come riferimento per tutti gli
   esercizi? È il volto dell'app: lo scegli tu fra fino a 4 tentativi.
2. **Fatturazione**: Gemini 3 Pro Image richiede un progetto Cloud con
   fatturazione attiva (nessun piano gratuito). Va bene?
3. Restano quelle del 2026-11-21, con le proposte della sessione principale:
   un modello solo (ora Gemini), foto realistica, stesso uomo per ora, le 26
   RepDB restano.

### Domande aperte
1. **Designer, `kb-swing`**: la scheda 5.1 vuole 3 fotogrammi, lo stile ne
   ammette 2 (affiancati sul telefono tre sarebbero larghi 110 px). Il
   pilota prepara caricamento e picco; la partenza da terra si aggiunge con
   un secondo E se si decide per 3. Chi decide, il designer o Alessio
   guardando il pilota?
2. **Sessione principale**: la fatturazione è sul progetto della chiave di
   Alessio? Senza, le chiamate a `gemini-3-pro-image` falliscono (nessun
   piano gratuito).
3. **Compliance**: la clausola sui minori dei Gemini API Additional Terms
   tocca un'app pubblica che mostra immagini generate prima? Da chiarire
   prima del rilascio pubblico.
