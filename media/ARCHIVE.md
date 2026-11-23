# ARCHIVE.md — testo integrale delle voci tolte dai file principali

Niente qui è chiuso per il solo fatto di essere qui: le voci `4.x` sono
**specifiche aperte** di GENERATOR_SPEC §4, spostate per il limite delle 300
righe, salvo quelle marcate **CHIUSA**. L'indice che le richiama sta in
`GENERATOR_SPEC.md` §4. In fondo, l'esito delle specifiche chiuse.

### 4.3 `circonduzioni-spalle` — archetipo nuovo `shoulder-circle` — **CHIUSA 2026-11-12**
**Oggi**: usa `mobility`, ed è **identica pixel per pixel** a
`mobilita-anche-torace-spalle`. Due esercizi diversi nello stesso
riscaldamento, una sola immagine.
**Deve**: due pannelli, vista **laterale**. Pannello 1: in piedi, braccio
vicino teso lungo il fianco, busto verticale, costole chiuse. Pannello 2:
stesso corpo, identico, con il braccio teso in alto in avanti (ore 12) —
gomito dritto in entrambi. Nessun box, nessun attrezzo. Il tronco, l'anca e le
gambe hanno **le stesse coordinate** nei due pannelli: l'unica cosa che si
muove è il braccio, ed è il punto dell'esercizio.
**Accettazione**: il confronto md5 (§2) non la accoppia più a nessun'altra
figura; a 230 px si distingue dalla figura della mobilità generale.

### 4.4 `step-rapidi-box` — stesso archetipo, parametri diversi — **CHIUSA 2026-11-12** (difetto nuovo in GENERATOR_SPEC §4.22)
**Oggi**: `['step-up', {}]`, identica a `step-up-box-alto` (box all'altezza
del ginocchio). La scheda dice «box o gradino **basso**», «cambio rapido e
continuo», «appoggio di pianta piena».
**Deve**: `['step-up', { height: 16, alternate: true }]`. `height: 16` è il
gradino basso. `alternate: true` cambia il secondo pannello: non la figura in
piedi **sopra** il box, ma lo scambio dei piedi — piede destro sul box e
sinistro a terra nel primo, invertiti nel secondo, bacino alla stessa altezza
nei due. Piede appoggiato per intero sul bordo, mai di punta.
**Accettazione**: il box è visibilmente più basso del ginocchio; nessuno dei
due pannelli mostra la figura interamente sopra il box; non è più identica a
`step-up-box-alto`.

### 4.5 `rollout-trx` — archetipo nuovo `trx-rollout`
**Oggi**: usa `ab-wheel`, che disegna **la ruota** e la figura **in
ginocchio**. La scheda dice «maniglie in mano, braccia tese davanti, corpo
inclinato in avanti **sulle punte**». Attrezzo sbagliato e appoggio sbagliato:
è lo stesso difetto del rematore che mostrava il TRX, al contrario.
**Deve**: ancoraggio in alto, due `strap` continui dall'ancoraggio alle mani,
nessun cerchio a terra. Figura in piedi inclinata in avanti, appoggio sulle
punte dei piedi, corpo in linea dalle caviglie alla testa. Pannello 1: braccia
tese davanti al petto. Pannello 2: braccia oltre la testa, lombare neutra —
la linea collo-anca-caviglia resta **retta** in entrambi.
**Accettazione**: non c'è nessun cerchio; i piedi non sono mai in ginocchio;
non è più identica a `ab-wheel-o-rollout-trx`.

### 4.17 Figure di ripiego che mostrano l'attrezzo sbagliato
Tre slug mentono (lo dice anche `training/EXERCISE_SCHEMA.md` §2): il nome
dice manubri, lo slug dice elastico, e la figura segue lo slug. Oggi queste
figure non si vedono perché l'app preferisce la foto RepDB, ma restano nel
bundle e tornano a galla appena la mappatura cambia.
- `curl-elastico-presa-neutra` (nome: «Curl con manubri presa neutra»):
  `curl` → **`db-curl`** con manubrio verticale (§4.13).
- `alzate-laterali-elastico` (nome: «Alzate laterali con manubri»):
  `band-raise` → serve `db-raise`, stessa posa senza tratteggio, con un
  manubrio per mano.
- `croci-elastico-o-pushup-presa-larga` (nome: «Croci con manubri»): `fly`
  disegna due elastici ancorati ai lati; servono due manubri.
**Accettazione**: nessuna figura di un esercizio con i manubri contiene un
tratteggio da elastico.

### 4.19 Prese delle trazioni (priorità bassa)
`trazioni-prona-presa-media`, `trazioni-presa-larga`, `chin-up-presa-supina` e
`chin-up-presa-supina-stretta` producono **quattro file identici**, mentre tre
cue su quattro nominano la larghezza della presa. Serve `grip: 'stretta' |
'media' | 'larga'` su `hang-pull` (distanza delle mani sulla sbarra). Bassa
perché tutti e quattro hanno la foto RepDB, che la presa la mostra davvero.

### 4.12 `corda-battaglia-onde-alternate` — la corda deve leggersi come corda
**Oggi**: le due `wave` sono curve chiuse che si incrociano e passano sopra il
tronco: a 230 px leggono come un mantello. Non c'è ancoraggio. La postura è
quasi eretta, mentre il cue chiede un mezzo squat con le anche indietro.
**Deve**: ancoraggio visibile al bordo destro (un `wall` corto o un box
basso). Due onde a **S aperta**, che non si incrociano e non passano sopra il
tronco: una in salita dalla mano alta, una in discesa dalla mano bassa.
Postura: ginocchia piegate, anche indietro, busto inclinato in avanti —
mezzo squat, non inchino.
**Accettazione**: a 230 px si distinguono due corde separate e l'ancoraggio;
l'anca è visibilmente dietro la linea del tallone.

### 4.13 `curl-martello-manubri` — la presa neutra non si vede
**Oggi**: il `weight` è una barretta **orizzontale**: di fronte, è il manubrio
di un curl a presa supina. L'esercizio esiste solo per la presa neutra.
**Deve**: una variante verticale del manubrio (`weight(x, y, { vertical:
true })`) allineata all'avambraccio, per tutti i gesti a presa neutra.
**Accettazione**: messe affianco, la figura del curl a presa neutra e quella
del curl a martello si distinguono per l'orientamento del manubrio.

### 4.14 `stacco-rumeno-manubri` — due manubri, non un bilanciere
**Oggi**: `weight(46, 61)` e `weight(55, 61)` sono a 9 px di distanza e larghi
11: si sovrappongono e leggono come **una barra sola**. Il repo ha già
scartato una foto RepDB perché aveva il bilanciere addosso; qui lo ridisegna.
**Deve**: i due manubri separati e riconoscibili come due, in entrambi i
pannelli (distanza tra i centri ≥ larghezza del segno, o uno leggermente più
in alto dell'altro per effetto prospettico).
**Accettazione**: a 230 px si contano due attrezzi.

### 4.15 `rematore-manubrio-un-braccio` — manca il ginocchio sulla panca
**Oggi**: mano sulla panca, ma **entrambi i piedi a terra** e nessun ginocchio
appoggiato. Il cue 1 dice «una mano **e un ginocchio** appoggiati alla panca».
**Deve**: ginocchio della gamba vicina appoggiato sopra la panca, tibia
orizzontale, gamba lontana a terra distesa indietro; schiena parallela a
terra. **Oppure** `training-designer` cambia il cue: una sola delle due cose
può restare, e la decisione è sua, non mia.
**Accettazione**: figura e cue descrivono lo stesso appoggio.

### 4.16 `mountain-climber` — spalle sopra i polsi
**Oggi**: il polso sta ~8 px dietro la spalla (cue: «spalle sopra i polsi») e
il ginocchio che sale arriva a metà tronco, non verso il petto.
**Deve**: mano sulla verticale della spalla (stessa `x`); il ginocchio che
sale arriva all'altezza del gomito; bacino alla **stessa** altezza nei due
pannelli.
**Accettazione**: `ha[0] ≈ sh[0]` entro 2 px; `hi` identica nei due pannelli.


### 4.6 `pallof-press-elastico` — rifare l'inquadratura (aperta, spostata il 2026-11-18)
**Oggi**: vista laterale, l'elastico arriva da destra e le mani si spingono a
sinistra **attraversando il tronco**. Nel piano del disegno l'anti-rotazione
non esiste: quello che si vede è una spinta orizzontale con l'elastico.
**Deve**: vista **dall'alto** o **tre quarti**. L'elastico parte da un
ancoraggio laterale e resta sempre fuori dal tronco. Pannello 1: mani allo
sterno. Pannello 2: braccia distese **in avanti**, perpendicolari all'asse
dell'elastico; spalle e bacino **identici** nei due pannelli — la figura non
ruota di un grado, ed è l'unica cosa che l'esercizio chiede.
**Accettazione**: il tratteggio non interseca mai la figura; tronco e piedi
hanno le stesse coordinate nei due pannelli.

### 4.7 `suitcase-carry` — rifare l'inquadratura (aperta, spostata il 2026-11-18)
**Oggi**: vista laterale, posa singola; il kettlebell si sovrappone alla
coscia e legge come un oggetto attaccato alla gamba. Di lato non si vede né
che le spalle sono alla stessa altezza né che il busto non si inclina.
**Deve**: vista **frontale**, posa singola. Peso in una mano sola, lungo il
fianco, staccato dalla gamba. Linea delle spalle **orizzontale**, asse del
tronco **verticale**, braccio libero rilassato. Lo squilibrio si legge dal
peso, non dalla posa.
**Accettazione**: a 230 px si vede che un lato ha il peso e l'altro no, e che
le due spalle sono alla stessa altezza.

### Da rifinire (bassa priorità, nessuno scarto) — spostata il 2026-11-18
- **Hip thrust monopodalico** (`hip-thrust-monopodalico`, `l3`–`l6`,
  `posterior-chain-l1`): la gamba libera distesa è 18% più corta (tibia 19
  contro 27) perché a lunghezza piena esce dal pannello; nel pannello basso la
  coscia libera incrocia la tibia vicina sotto il ginocchio. Gamba libera
  **flessa** (ginocchio verso il petto) sta nel pannello a lunghezza piena e
  non incrocia nulla. Nel bilaterale e in `l6` il braccio del pannello basso è
  un terzo più corto: scorcio plausibile (gomiti aperti), da scrivere nel
  commento.
- **`curl-panca-inclinata`**: tronco 7° più ripido dello schienale (spalle 2
  unità sopra la panca, la zona dell'errore del cue 4); quattro segmenti
  affollati alla spalla nel pannello 2. Tronco parallelo allo schienale.

## Specifiche chiuse — esito

Chiuse il **2026-11-12** con il commit `47c7f6d`, verificate sul foglio di
contatto (230 px, poi 460 px sui dubbi) e con `media/scripts/pose-audit.mjs`.

- **4.1 frecce** — `grep -c arrowUp` = 0; l'unico `<path d="M … L …">` nelle
  174 SVG è la panca di `curl-panca-inclinata`, che è un attrezzo. Correzione
  al conto del 2026-11-08/09: i file con la freccia erano **10**, non 11. La
  «freccia» di `curl-panca-inclinata` era il tracciato della panca: falso
  positivo mio.
- **4.3 circonduzioni** — archetipo `shoulder-circle`, md5 unico, corpo
  identico nei due pannelli, solo il braccio si muove.
- **4.4 step rapidi** — box 16, scambio dei piedi, non più uguale allo
  step-up alto. Criteri rispettati; la figura resta `da rifare` per la tibia
  (§4.22).
- **4.18 scala hip-thrust** — panca e due gambe dove le etichette le dicono;
  nessun `<rect>` nelle figure «a terra». **6 md5 distinti su 9 file**, uno per
  variante: l1, l2, l3 = `posterior-chain-l1`, l4 = l5 = monopodalico, l6,
  bilaterale. Il criterio scritto («non più di 4») era sbagliato: valeva «uno
  per variante disegnabile».
- **4.20 hip thrust bilaterale** — due gambe e due piedi a 230 px, campana
  tangente alla coscia (7,0 e 7,1 dal centro, r=6), braccia alla maniglia,
  piede sotto il ginocchio in chiusura (0 unità), niente freccia.
- **4.21 lockout** — panca con il bordo a y=77; in chiusura spalla, anca e
  ginocchio a y=73, tibia verticale; segmenti 26/20/27 costanti. Nelle tre
  figure **a terra** l'allineamento è giusto (anca 0,3 sotto la retta) e il
  ginocchio è a 85°: la tibia a 24° dalla verticale è la geometria corretta del
  ponte a terra. Il criterio «tibia entro 10°» valeva per la panca, non per
  tutte e nove.

## Da LICENSING.md §3.3 e §3.5 — fonte 3 con Qwen-Image (archiviato 2026-11-23)
Sostituito da Gemini 3 Pro Image per decisione di Alessio del 2026-11-23.
Prove del pilota: swing, semi 11 e 22, scartate (pannello sinistro frontale,
riga fra i pannelli); quota ZeroGPU esaurita.

#### Scelta del modello (2026-11-21)
**Modello della libreria: `Qwen/Qwen-Image` @ `75e0b4b`. Uno solo.** Lo stile
lo fanno modello e prompt insieme: due modelli fanno due librerie. Perché lui:
1. licenza documentata meglio dei tre (file LICENSE nel repo, non solo un'etichetta);
2. accetta il prompt negativo (true CFG): Z-Image-Turbo e FLUX.1-schnell
   lavorano a guidance 0 e lo ignorano, e il negativo è dove si chiede
   «niente testo, niente loghi, niente dita in più»;
3. ha un modello di modifica della stessa famiglia, Apache-2.0 (§3.4);
4. nessun gate che cede i contatti di chi lo scarica.

**Riserva: `Tongyi-MAI/Z-Image-Turbo` @ `f332072`**, solo se il pilota su
Qwen-Image non passa la checklist; allora passa a lui **tutta** la libreria.
Prima va chiuso il residuo: la licenza è solo un'etichetta nel model card,
manca il file nel repo del modello (cercarlo nel repo del codice).
**`FLUX.1-schnell`: licenza buona, non ammesso** alla libreria: guidance 0
(niente negativo), prompt tagliato a 256 token, il più vecchio dei tre, gate
che cede i contatti.

#### Servizio del pilota — C5 chiusa il 2026-11-21
Fatti della sessione principale, **riverificati qui** lo stesso giorno (API
dell'Hub e `app.py` alla revisione indicata):
- **Space `mcp-tools/Qwen-Image` @ `bce5b194bdfde8c1541ab9cc74c070ec3b076d57`**
  (RUNNING, modificata 2026-10-05), invocata con lo strumento MCP
  `dynamic_space`. Non è la Space ufficiale di Qwen.
- `app.py`: `QwenImagePipeline.from_pretrained("Qwen/Qwen-Image")` **senza
  revisione**, cioè il ramo main, oggi `75e0b4be04f60ec59a75f475837eced720f823b6`
  = quella ammessa (§3.3).
- C4: `generate_image` non chiama il «prompt polisher» (`rewrite` è definita
  ma mai chiamata; README: «This version does not include the 'prompt
  polisher'»). Seme, `randomize_seed` (default False nella funzione) e
  negativo sono parametri. `true_cfg_scale = guidance_scale` (default 4,0),
  guidance distillata 1,0. Passi: default 30, massimo 50; la docstring dice
  allo strumento di usarne 16 «solo se richiesto». Misure: 1:1 → 1328×1328,
  16:9 → 1664×928, 3:4 → 1104×1472, 4:3 → 1472×1104.
  `max_sequence_length` non passato: 512 token (STYLE_GUIDE §8.7, ≤ 360 parole).
- **Termini di Hugging Face** (https://huggingface.co/terms-of-service,
  Effective Date 15 settembre 2022), «Your Content»: «You own the Content you
  create!»; licenza a HF «worldwide, royalty-free and non-exclusive … to
  provide Services». Nessun limite all'uso commerciale degli output; i
  termini non nominano Space né output generati. **Content Policy**
  (https://huggingface.co/content-policy, Effective Date 10 aprile 2025),
  letta qui: vieta contenuti illeciti, d'odio, sessuali senza consenso,
  violazioni di privacy e proprietà intellettuale; niente che tocchi foto di
  esercizi di una persona inventata. **Supplemental Terms e Privacy Policy:
  NON VERIFICATI** — da leggere prima che il primo file entri in `src/assets/`.

**Condizioni d'uso di questa Space** (oltre a C1–C8):
- **S1** Ogni chiamata passa **esplicitamente**: `seed`, `randomize_seed=False`,
  `negative_prompt` (il nostro, STYLE_GUIDE §8.7), `guidance_scale=4.0`,
  `num_inference_steps=50`, `aspect_ratio` (`16:9` per T2, `1:1` per T1).
  Un parametro lasciato al default (30 o 16 passi) è un'esecuzione diversa.
- **S2** Prima di ogni lotto si ricontrollano lo sha della Space e lo sha di
  `Qwen/Qwen-Image` main. Se uno dei due cambia: ci si ferma e si riverifica
  `app.py` e la licenza. La Space non fissa la revisione del modello.
- **S3** Si registra in «Esecuzioni» del prompt: Space@sha, modello@sha,
  parametri effettivi stampati dalla Space (`Seed: … Steps: … Guidance: …`).
- **S4** Il file si scarica subito dall'URL restituito; i grezzi restano
  fuori dal repo, i finiti in `media/pilot/` (non in `src/assets/`).

## Da STYLE_GUIDE.md §8.7 — prompt per Qwen-Image (archiviato 2026-11-23)
#### Modello di prompt (in inglese)
I blocchi in maiuscolo sono **fissi**: sono lo stile, non si toccano per
esercizio. I `{segnaposto}` vengono dalla scheda del designer (tabella 8.8).
Totale **≤ 360 parole** (i blocchi fissi e T2 ne usano circa 240): `diffusers` taglia il prompt a 512 token per
default (`max_sequence_length`; in locale si alza a 1024, la Space ufficiale
non lo espone). Un prompt tagliato perde la fine, cioè lo stile.

```
ATHLETE: a man in his mid-thirties, athletic but realistic build, not a bodybuilder, short dark-brown hair, clean-shaven, no tattoos or jewellery, calm focused expression, not looking at the camera.
CLOTHING: fitted plain deep-blue short-sleeved T-shirt, fitted plain medium-grey shorts ending above the knee, low white socks, plain black training shoes with white soles; no logos, prints, stripes or text on anything.
STUDIO: seamless light warm-grey backdrop, floor and wall the same colour, nothing else in the scene but the listed equipment; soft even light from the front, natural colours, soft contact shadows where body and equipment touch the floor.
CAMERA: realistic photograph, {CAM_EN}, 50 mm lens from about four metres, whole body and equipment inside the frame with a margin on every side, all in sharp focus.
ANATOMY: correct anatomy, two arms, two legs, five fingers on each hand wrapping naturally around what they hold, joints bending only in their natural direction, realistic proportions.
```

**T2 — due fotogrammi**, dittico 16:9 (1664×928):
```
A realistic studio photograph of two side-by-side panels of equal width showing the same man in two positions of one {EXERCISE_EN}. One continuous backdrop, no line between the panels; same face, hair, build, clothing, light, camera and scale in both; he is centred in each panel and nothing crosses the middle.
LEFT PANEL, {PHASE_1_EN}: {POSE_1} Clearly visible: {READ_1}.
RIGHT PANEL, {PHASE_2_EN}: {POSE_2} Clearly visible: {READ_2}.
EQUIPMENT: {EQUIPMENT_EN}
VIEW: {VIEW_EN}{SIDE_EN}.
[ATHLETE] [CLOTHING] [STUDIO] [CAMERA] [ANATOMY]
```
**T1 — fotogramma unico**, 1:1 (1328×1328):
```
A realistic studio photograph of one man holding the {PHASE_1_EN} of one {EXERCISE_EN}: {POSE_1} Clearly visible: {READ_1}.
EQUIPMENT: {EQUIPMENT_EN}
VIEW: {VIEW_EN}{SIDE_EN}.
[ATHLETE] [CLOTHING] [STUDIO] [CAMERA] [ANATOMY]
```
**E — fotogramma 2 dal fotogramma 1** (solo se ammesso), Qwen-Image-Edit-2511:
```
Keep exactly the same man, face, hair, clothing, equipment, backdrop, light, camera position and scale. Change only his position to the {PHASE_2_EN} of the {EXERCISE_EN}: {POSE_2} Clearly visible: {READ_2}. [ANATOMY]
```
**Negativo** (Qwen-Image in locale: `true_cfg_scale` 4,0, 50 passi; la Space
ufficiale lo fissa a «text, watermark, copyright, blurry, low resolution»):
```
text, letters, numbers, watermark, logo, brand, label, caption, arrow, diagram, border, divider line, gym, mirror, window, other people, extra arms, extra legs, extra fingers, missing fingers, fused fingers, deformed hands, twisted wrist, backwards knee, hyperextended elbow, cropped head, cropped hands, cropped feet, motion blur, blurred background, cartoon, illustration, 3D render, plastic skin, dramatic lighting, tattoo, jewellery, headphones, watch, {MUST_NOT}
```
