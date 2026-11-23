# training-designer — 2026-11-23 — Seguito della verticale: «Riattiva», L56, «Scendi», figure 2-4, cautela in secondi

Domande della sessione principale dopo il GO di training-quality su `485877a`
(`quality/reports/2026-11-23-quality-8b5f9b9.md`, coda 11-23b) e il rapporto di rilascio
`release/reports/2026-11-23-verticale-f3e7913.md`. Nessun file di `src/` toccato: tutto è
specifica, compiti T-50…T-53 per la sessione principale, schede 5.A-5.C per il media lead.

### Riepilogo

1. **«Riattiva» dopo «Salta» (R26, L52, L55).**
   - **Il pike riparte dal gradino 1**, non dallo stato salvato né da R1 con un test vecchio. Vale
     anche per la verticale. Il «Salta» nasce da una condizione dichiarata, e si riattiva dopo
     l'ok di un medico: si riprende dal basso. R7 riparte da capo. Il test del pike torna nei giri
     solo dopo la prima Seduta 2 fatta con il pike.
   - **I giri chiusi restano chiusi.** Un giro è la fotografia di un giorno, e valgono le scelte
     in vigore quel giorno. Riaprirlo farebbe scrivere un pike con una data in cui nessuno l'ha
     misurato.
   - «Riattiva» apre subito la scheda di L15, con la riga «Solo con l'ok di un medico», e lo
     storico delle risposte entra nelle impostazioni. Così non resta mai una Seduta 2 con il pike
     e la scheda senza risposta.
2. **L56: sì, al 3.** Il gradino mostrato, giudicato e registrato in un blocco non supera mai il
   più alto che il blocco offre: per H1 è il 4 (`maxLevel`), per S3 B3 è il 3 (la misura). Vale
   la discesa normale dal 3, cioè 3 → 2 con tutte le serie sotto 30″. Dal 5-6 non si arriva mai a
   «va rifatto il test». Alla prima chiusura lo stato salvato si riscrive al 3: è una discesa.
3. **L54: sì, diverso.** «Scendi» diventa **tre note che scendono**, l'unico segnale dell'app
   fatto così; il bip del minimo resta uno solo. La nota prima del «Via» dice il codice.
4. **Figure.** Schede 5.A (gradino 2, che è anche la figura dell'esercizio `verticale-al-muro`),
   5.B (gradino 3) e 5.C (gradino 4). Fotogrammi: 2, 2 e 1, dentro il massimo dello stile.
5. **Cautela in secondi a fine seduta: sì, si allinea.** Stesso testo della revisione. Oggi
   l'hollow hold, salendo dal 2 al 3 con 46″ di media, legge «Aspettati di scendere a 28-32
   ripetizioni». Nel testo condiviso, «fermati» al posto di «scendi», che sull'hollow hold non ha
   senso.

**Ordine.** Nessuna di queste cose blocca il push di `485877a`: sono tutte Basse e nessuna peggiora
con quel commit. Propongo un push solo per T-50…T-53, dopo training-quality. **T-51 va per primo**
se nei dati veri di Alessio lo stato dell'hollow hold è 4 o più (domanda 1 di quality): in quel
caso L56 non è latente.

### Stato attuale del metodo (verificato sul codice di `485877a`)

- **«Riattiva».**
  - `setSceltaInversioni(null)` cancella la risposta, e la data del «salta» si perde.
  - `testiFuori` legge solo la scelta di oggi, e `testRounds` la applica a tutti i giri: un giro
    chiuso senza pike torna aperto (L55).
  - Mentre è fuori, lo stato del pike resta fermo: niente verdetti, niente proposte di ritest
    (`eserciziFuori`). Dopo «Riattiva» torna così com'era.
  - `conIngresso` vale solo se non si è mai chiusa una H1, quindi anche la verticale torna allo
    stato salvato.
  - R7 (`salitaConsentita`) conta la serie ininterrotta di voci al gradino. Le settimane fuori
    non la interrompono.
  - Con `inversioni = null` la Seduta 2 ha subito il pike, e un ritest chiede il test del pike
    prima che la scheda abbia una risposta (L52).
- **L56.**
  - `gradinoNelBlocco` taglia solo a `maxLevel`; `livelliNelBlocco` (T-49) filtra per misura, ma
    nessuno lo usa per il gradino mostrato.
  - La bozza registra al gradino di `gradinoNelBlocco` (`draft.ts`, r. 93). R9c non riscrive uno
    stato salvato che esiste già: con lo stato al 5 e le voci a un altro gradino, la coppia di R8
    non è mai allo stato.
  - In revisione, `giu` dal 5 è il 4, che è a ripetizioni: diventa `null`, e si arriva a
    `range-da-rifare` con «sei già al gradino più basso della scala», che è falso.
- **Segnali di `TenutaConTetto`.**
  - 0″ `tick`, 20″ `done`, 25″ `tick`, 30″ `vibrate([180, 80, 180])` più `done`.
  - `done` è 880 Hz per 0,45 s, `tick` è 620 Hz per 0,12 s.
  - Su iOS la vibrazione non esiste (`feedback.ts`); a Android, con il telefono a terra, non si
    sente.
- **Fine seduta, leva `variant`** (`progression.ts` r. 1110-1117).
  - Calcola `low`-`high` con `VARIANT_JUMP_REP_LOSS` sulla media del valore e scrive «ripetizioni»
    qualunque sia la misura.
  - La revisione usa `cautelaSalitaInSecondi` quando `unit === 'seconds'` (`review.ts` r. 781).
  - Dopo T-49 l'unico blocco in secondi che arriva a una variante a fine seduta è S3 B3 (1 → 2 e
    2 → 3). H1 a fine seduta non ha leve, e il suitcase carry non ha scala.
- **Figure.** Tutta la verticale è in `FIGURE_SENZA_IMMAGINE`, dal gradino 1 al 6 e nella scheda
  dell'esercizio. `artFor('verticale-al-muro', 2)` dà la figura dell'esercizio, perché il gradino
  di default è il 2 (`isOwnLevel`). In `media/LIBRARY.md` i gradini 2-4 sono «ritirata», con
  «scheda da scrivere (designer)».

### Modifiche proposte a regole, catalogo e consigli, con versione

#### 1 · R26 — Rientro alle posizioni a testa in basso `[programmi 2.7 · limiti 1.8 · consigli 4.5 — PROPOSTA]`

**Perché il gradino 1, e non lo stato salvato.**
- Il «Salta» di L15 nasce da una condizione dichiarata: pressione, occhi, testa, collo, reflusso,
  gravidanza, o un medico che ha detto di no. Si riattiva quando un medico ha dato l'ok. Conta
  quanta testa in giù si riprende, non quanta forza si è persa, e si riprende dal basso. Il pike
  a terra (1) porta la testa meno in basso di quello con i piedi rialzati (2).
- Lo stato salvato è una misura di prima della pausa. S7, nella lettura di D-Q3 (a), chiede
  «nessuna dose sopra il misurato», e quella misura non è più di oggi.
- R1 non dà niente di meglio: l'ultimo test del pike è di prima del «Salta», perché i giri fatti
  mentre era fuori non lo hanno.
- **Costo.** Chi era al 2 o al 3 passa 2-4 settimane al gradino più facile: per salire servono due
  Sedute 2 sopra il massimo (R5) e 14 giorni per gradino (R7). Nessun dato perso: le sedute di
  prima restano nel diario.

**La regola.**
- **Storico.** `AppSettings.inversioniStorico: readonly { data, esito: 'ok' | 'salta' }[]`, solo in
  aggiunta, in ordine, nel backup. `inversioni` resta la risposta in vigore, cioè l'ultima dello
  storico.
- **Rientro.** Se l'ultima risposta è `ok` e prima c'è stato un `salta`, `rientro` = la data del
  primo `ok` dopo l'ultimo `salta`. Altrimenti non c'è rientro. Una conferma (`ok` dopo `ok`) non
  sposta la data.
- **(a) Gradino.**
  - Vale per ogni blocco del programma attivo con un esercizio a testa in giù
    (`eserciziATestaInGiu`): oggi S2 A1 e S3 H1.
  - Finché nessuna seduta chiusa con data ≥ `rientro` ha una voce di quell'esercizio in quel
    blocco, il gradino mostrato, giudicato e registrato è **1**.
  - Alla prima chiusura si scrive lo stato (R9c, `daRiscrivere`), con tempo, pausa e zavorra a 0
    (R23).
  - È una discesa: niente cancelli, niente R13, nessun record in `suggestions`.
  - Perché 1 e non «R1 con i test recenti»: per il punto (c) nessun test valido del pike può
    esistere fra il rientro e la prima seduta.
- **(b) R7.** Per quegli esercizi `salitaConsentita` guarda solo le sedute con data ≥ `rientro`.
  Senza questo, chi era già al gradino 1 prima del «Salta» salirebbe dopo una coppia, con i 14
  giorni contati da mesi prima.
- **(c) Test del pike.**
  - Dopo un rientro, il test di un esercizio a testa in giù non si propone in un giro del giorno
    D finché non c'è una seduta chiusa con una voce di quell'esercizio, con data fra `rientro` e
    D − 1.
  - Fino ad allora è «non previsto», come con «Salta»: non manca, nessuno 0, nessuna riga «senza
    risultato».
  - È la regola della specifica dell'11-22: un massimale a testa in giù come prima esposizione è
    la cosa meno prudente del blocco.
- **(d) I giri chiusi restano chiusi (L55).**
  - Gli esclusi del giro del giorno D sono l'unione dei test esclusi da ogni scelta in vigore
    durante D: quella in vigore all'inizio del giorno (l'ultima con data < D) e tutte quelle con
    data D. Più quelli del punto (c).
  - Una scelta presa dopo non riapre un giro completo.
  - Un giro del giorno del rientro, quindi, non chiede il pike.
- **(e) «Riattiva» apre la scheda, subito (L52).**
  - Nelle impostazioni, «Riattiva» (dopo `salta`) e «Riproponi la domanda» (dopo `ok`) aprono lì
    la scheda di L15, con lo stesso titolo, lo stesso testo e gli stessi bottoni.
  - Sotto il bottone «Riattiva», prima del tocco: *«Solo con l'ok di un medico.»*
  - «Nessuna di queste, comincio» ⇒ si aggiunge `{ oggi, ok }`.
  - «Salta la verticale» ⇒ si aggiunge `{ oggi, salta }`, se l'ultima risposta non è già `salta`.
  - Chiudere senza rispondere ⇒ non cambia niente.
  - Nessun gesto dell'atleta riporta `inversioni` a `null`. `null` resta solo prima della prima
    risposta, come oggi (residuo B2ᵖ, che si chiude con L1).
- **Testo dopo «Nessuna di queste, comincio» quando c'è un rientro:** *«Fatto: verticale e pike
  push-up tornano nel piano, tutti e due dal gradino 1. Dopo una pausa dalle posizioni a testa in
  giù si riparte dal basso. Il test del pike torna nei giri dopo la prima Seduta 2 con il pike.»*
- **Con R9.** R9 è il rientro dopo una pausa di 14 giorni o più. Se vale anche quello, si applicano
  tutti e due: R9 dimezza i giri, R26 tiene il gradino a 1.

**Prove** (attesi, per T-50):

| # | caso | atteso |
|---|---|---|
| V.1 | pike salvato al 3, verticale al 3 (H1 già fatta); storico `[salta 12-01]`; il 12-20 «Riattiva» → «Nessuna di queste» | storico `[salta 12-01, ok 12-20]`; S2 A1 e S3 H1 al gradino 1; il testo del rientro; alla prima S2 chiusa lo stato del pike è 1 |
| V.2 | come V.1, ma la scheda si chiude senza risposta | storico invariato, ancora fuori; S2 senza pike |
| V.3 | storico `[ok 11-23]`; «Riproponi la domanda» → «Nessuna di queste» | `[ok, ok]`, nessun rientro, pike allo stato salvato |
| V.4 | rientro 12-20, nessuna S2 chiusa dopo; ritest il 12-28 | pike non proposto, giro completo senza pike, nessuna riga «senza risultato» |
| V.5 | rientro 12-20, S2 chiusa il 12-22 con il pike; ritest il 12-28 | pike proposto, e mancante finché non c'è; con M = 10 nessuna salita (R9c) |
| V.6 | pike al 1 prima del «Salta» (serie al 1 dal 10-01); rientro 12-20; S2 al 1 il 12-22 e il 12-26, tutte sopra il massimo | `inAttesa` per R7, «dal» 2027-01-05; nessuna salita |
| V.7 | `salta` 12-01; ritest il 12-07 senza pike (completo); `ok` il 12-20 | il giro del 12-07 resta completo; il ritest dopo non lo riprende e non scrive pike del 12-07 |
| V.8 | `salta` il 12-19 (in vigore dall'inizio del 12-20) e `ok` il 12-20; giro il 12-20 | completo senza pike |
| V.9 | backup con storico, poi ripristino; backup vecchio con solo `inversioni` | storico identico; quello vecchio dà storico `[inversioni]`; una voce con data o esito non validi rifiuta il campo, come `readInversioni` |
| V.10 | impostazioni con `salta` | «Fuori dal <data del salta>», con la data presa dallo storico; sotto «Riattiva» la riga del medico |
| V.11 | L12 | nessun testo dell'atleta entra: sono solo bottoni |

#### 2 · R25 rev. — Il gradino nel blocco `[progressione 4.5 · consigli 4.5 — PROPOSTA]`

**La regola.**
- **`tettoDelBlocco(pattern, block)`** = il gradino più alto di `livelliNelBlocco`. Unisce
  `maxLevel` (R25) e la misura (T-49): H1 → 4, S3 B3 → 3, tutti gli altri blocchi del circuito → 6.
- **Gradino mostrato, giudicato e registrato** = `min(stato, tettoDelBlocco)`. Mai verso l'alto: uno
  stato sotto il gradino più basso offerto resta com'è, perché alzarlo sarebbe una salita senza
  cancelli. Oggi nel circuito ogni blocco offre il gradino 1, e un test sui dati lo tiene vero.
- **Alla chiusura**, se lo stato salvato è sopra quel gradino, si riscrive al gradino fatto.
  - Serve a R8, perché altrimenti la coppia non è mai allo stato.
  - Tempo, pausa e zavorra vanno a 0 (R23). È una discesa: niente cancelli, niente R13.
  - Se l'esercizio sta in più blocchi del programma attivo, conta il tetto più alto fra quei
    blocchi. Oggi l'hollow hold e la verticale stanno in un blocco solo.
- **Scheda dell'esercizio (L53).**
  - «Ora» mostra il gradino come lo mostra il blocco.
  - «Passa a questo livello» offre solo i gradini di `livelliNelBlocco` di almeno un blocco del
    programma attivo con quell'esercizio. Per la verticale sono 1-4, per l'hollow hold 1-3.
- **Discesa.** Dal gradino mostrato, la regola di sempre. Hollow hold al 3 con tutte le serie sotto
  30″ ⇒ `scendi-di-livello` 3 → 2.
- **Blocchi archiviati del core a ripetizioni.** Al 4, con tutte le serie sotto il minimo, `giu` è
  `null` per un cambio di misura, non per il fondo della scala. Al posto di `range-da-rifare`, il
  verdetto **«fondo del blocco»**: stato invariato, «Ho capito», nessun «Applica».
  - Titolo: *«<nome>: sotto il minimo al gradino più facile di questo blocco»*.
  - Prova: *«<numeri> Sotto il minimo su tutte le serie. Il gradino prima, <nome del gradino>, si
    misura in <secondi | ripetizioni> e non sta in questo blocco.»*
  - Cambio: *«Niente da cambiare in automatico: resta a questo gradino e scrivi il valore vero,
    senza forzare.»*
  - Cautela: *«Se fa male, fermati e parlane con un medico o un fisioterapista.»*

**Prove** (per T-51):

| # | caso | atteso |
|---|---|---|
| G.1 | hollow hold salvato al 4 | S3 B3 mostra il 3, «Hollow hold completo», 3 × 30-45″; il `VariantPicker` offre 1-3, con il 3 scelto; la bozza registra 3 |
| G.2 | salvato al 5; prima S3 chiusa al 3 | stato salvato 3 dopo la chiusura |
| G.3 | come G.2, poi coppia al 3 tutta sotto 30″ | `scendi-di-livello` 3 → 2; mai `range-da-rifare`, mai «gradino più basso della scala» |
| G.4 | come G.2, poi coppia al 3 tutta sopra 45″ | `leve-finite` con il testo di T-49, mai «Sali al livello 4» |
| G.5 | verticale salvata al 6 con H1 già fatta | H1 al 4; dopo la chiusura stato 4 |
| G.6 | nessuna riscrittura alza un gradino | proprietà su diari casuali: lo stato dopo è ≤ quello di prima |
| G.7 | blocco archiviato del core a ripetizioni, al 4, tutte sotto il minimo | «fondo del blocco», stato invariato |
| G.8 | ogni altro blocco | stessi verdetti di prima a parità di diario |

#### 3 · R25 rev. — Il segnale «Scendi» `[progressione 4.5 · consigli 4.5 — PROPOSTA]`

**Risposta: sì, deve suonare diverso.**
- A testa in giù il conto si sente, non si guarda. Il minimo dice «la serie vale» ed è
  un'informazione; «Scendi» chiede un gesto.
- Confondere il minimo con «Scendi» fa scendere a 20″: è l'errore prudente. Confondere «Scendi»
  con il minimo fa restare su oltre i 30″, e il conto fermo limita il valore scritto, non il
  tempo a testa in giù. Per questo è «Scendi» che deve essere unico.
- La regola: in una tenuta con tetto, l'unico segnale che chiede un gesto si riconosce dal suono
  da solo, senza contare né ricordare l'ordine, e nessun altro segnale dell'app è uguale.

**I segnali.**

| quando | suono | vibrazione | cambia? |
|---|---|---|---|
| 0″ (inizio del conto) | 1 nota corta (`tick`) | — | no |
| min (20″) | 1 nota lunga (`done`) | — | no |
| max − 5 (25″) | 1 nota corta (`tick`) | — | no |
| max (30″), «Scendi» | **3 note che scendono**: 880, 740, 620 Hz, 0,18 s ciascuna, 0,07 s fra l'una e l'altra | `[180, 80, 180, 80, 180]` | **sì** |

- `scendi` è un `BeepKind` nuovo, usato solo da `TenutaConTetto` al tetto.
- **Nota prima del «Via», la seconda, riscritta.** I numeri vengono dal range del blocco: *«Un
  metro e mezzo libero intorno: niente kettlebell né manubri a terra. Scalzo o con le scarpe, mai
  in calze. Volume acceso: il conto si sente, non si guarda. A <min>″ una nota lunga: la serie
  vale. A <max>″ tre note che scendono: scendi.»*
- **Silenzioso** (domanda 3 della specifica dell'11-22, domanda 6 di quality: ancora NON COPERTO).
  Il suono nuovo non risolve il caso del telefono in silenzioso. Se la prova sul telefono di
  Alessio mostra che in silenzioso non suona niente, la frase diventa «Volume acceso e silenzioso
  tolto: …».

**Prove** (per T-52, con un `AudioContext` finto):

| # | atteso |
|---|---|
| S.1 | `beep('scendi')` programma 3 note a frequenze strettamente decrescenti, ognuna ≥ 0,15 s, con pause ≤ 0,1 s, in tutto ≤ 0,8 s |
| S.2 | `done` e `tick` restano di 1 nota; `signalRestOver` invariato |
| S.3 | in `TenutaConTetto`: 0 `tick`, min `done`, max − 5 `tick`, max `scendi` più vibrazione; ognuno una volta |
| S.4 | `scendi` non lo usa nient'altro (ricerca nel sorgente in un test) |
| S.5 | la nota del «Via» di H1 dice «A 20″ … A 30″ …», con i numeri del range |

#### 4 · Cautela della salita in secondi a fine seduta `[consigli 4.5 — PROPOSTA]`

**Risposta: sì, si allinea.**
- «28-32 ripetizioni» su una tenuta è un numero che nessuna regola calcola per i secondi: il
  30-40% (`VARIANT_JUMP_REP_LOSS`) è una regola delle ripetizioni. Per ADVICE, un consiglio non
  contiene un numero che le regole non abbiano calcolato.
- Per i secondi l'unico numero sicuro è il minimo del range.

**La regola.**
- In `buildSuggestion`, caso `variant`, su un blocco con `prescription.kind === 'seconds'`:
  `warning = cautelaSalitaInSecondi(min)`, con lo stesso minimo che usa la revisione.
- Sui blocchi a ripetizioni non cambia niente.
- **Testo condiviso, patch.** *«Al gradino nuovo si riparte da <min>″: se non arrivano, fermati
  prima di cedere e scrivi il tempo vero. È normale perdere qualche secondo.»*
  - Oggi dice «scendi prima di cedere». Va bene per la verticale, ma non per l'hollow hold, che
    si fa sdraiati.
  - «Fermati» vale per tutti e due. La nota del «Via» di H1 continua a dire «scendi».

**Prove** (per T-53):

| # | atteso |
|---|---|
| C.1 | hollow hold al 2, 3 serie ≥ 45″ (media 46″), tempo sì ⇒ variante al 3 con l'avviso «Al gradino nuovo si riparte da 30″: …»; né «ripetizioni» né «30-40%» |
| C.2 | per lo stesso blocco e lo stesso stato, l'avviso di fine seduta è uguale alla cautela di `sali-di-livello` in revisione |
| C.3 | test sui dati: nessun testo di fine seduta né di revisione su un blocco in secondi contiene «ripetizioni», con qualunque leva |
| C.4 | blocchi a ripetizioni: avvisi identici a prima |

#### 5 · Versioni

- **programmi 2.7**: R26 (a), (c), (d).
- **progressione 4.5**: R26 (b), R25 rev. (gradino nel blocco, riscrittura alla chiusura, «Scendi»).
- **consigli 4.5**: testo del rientro, «fondo del blocco», nota del «Via», cautela in secondi a fine
  seduta, patch di «fermati».
- **limiti 1.8**: L15 rev. «Riattiva» apre la scheda, c'è la riga del medico, c'è lo storico, si
  rientra dal gradino 1 e il test del pike torna dopo la prima Seduta 2.

Nessuna soglia cambia e niente si allenta: ogni regola fa scendere, esclude o corregge un testo.
L'unico dato nuovo è `inversioniStorico`, additivo, con nessuna migrazione. Esito training-quality:
da valutare.

### Da sviluppare (per la sessione principale): task con criteri di accettazione

**T-50 — Rientro dopo «Salta», storico, giri** (R26)
- File: `db/db.ts`, `db/backup.ts`, `db/repository.ts`, `engine/ranges.ts`, `engine/verticale.ts`,
  `engine/progression.ts` (`salitaConsentita`), `SettingsScreen`, `OnboardingScreen`,
  `useSessionDraft`, `CircuitOverview`.
- Criteri:
  - storico come in §1, nel backup;
  - gli esclusi si calcolano per giorno del giro, non con la scelta di oggi;
  - `conIngresso` esteso ai blocchi a testa in giù con il rientro;
  - R7 con il limite della data;
  - «Riattiva» e «Riproponi» aprono la scheda nelle impostazioni;
  - la riga del medico e il testo del rientro di §1;
  - prove V.1-V.11 verdi;
  - le prove B21.x, F1-F9 e H.1-H.12 restano verdi.

**T-51 — Gradino nel blocco** (R25 rev., L56, L53)
- File: `engine/verticale.ts` (`gradinoNelBlocco`), `engine/progression.ts`, `engine/review.ts`,
  `engine/draft.ts`, `useSessionDraft`, scheda dell'esercizio.
- Criteri:
  - `gradinoNelBlocco` usa `tettoDelBlocco`;
  - riscrittura alla chiusura;
  - «Passa a questo livello» limitato;
  - «fondo del blocco» di §2;
  - prove G.1-G.8 verdi;
  - test sui dati: in ogni blocco del programma attivo il gradino 1 è offerto.

**T-52 — «Scendi» a tre note** (R25 rev., L54)
- File: `ui/feedback.ts`, `GuidedSession.tsx` (`TenutaConTetto`), `engine/verticale.ts`
  (`NOTE_PRIMA_DEL_VIA` diventa una funzione del range).
- Criteri: prove S.1-S.5 verdi. Lo smoke non può sentire: l'udibilità va nella lista UAT di Alessio,
  con il silenzioso inserito e tolto. Fino ad allora è NON COPERTO.

**T-53 — Cautela in secondi a fine seduta**
- File: `engine/progression.ts` (`buildSuggestion`, `variant`), `engine/verticale.ts`
  (`cautelaSalitaInSecondi`).
- Criteri: prove C.1-C.4 verdi; il testo con «fermati» anche in revisione (H.3 cambia solo in
  quella parola).

### Schede tecniche per le immagini (per exercise-media-lead)

**Regole comuni**, come nel rapporto 2026-11-21c §5:
- un atleta solo;
- un muro liscio e un pavimento piano, nient'altro: mani sul pavimento, niente tappetino, niente
  parallette;
- scalzo o con le scarpe, mai in calze;
- nessun testo né numero, nessun riferimento a immagini d'archivio (RepDB, termine 5);
- al massimo 2 fotogrammi (stile);
- vista laterale pura, con il muro di profilo sul bordo della figura;
- «statura» = altezza dell'atleta in piedi, la misura di riferimento per le distanze.

Errori che non devono comparire in nessuna delle tre (A20):
- il corpo staccato dal muro, cioè la verticale libera dei gradini 5-6, esclusa da D-26;
- gomiti piegati, testa a terra o che regge peso, sguardo in avanti (collo iperesteso);
- kettlebell, manubri o altri oggetti nell'area.

#### 5.A Verticale al muro, schiena al muro — `handstand-l2` e `verticale-al-muro`

- **Dove.**
  - S3 H1 al gradino 2, non prima della 3ª settimana (R7).
  - La scheda dell'esercizio: il gradino di default è il 2, quindi `artFor('verticale-al-muro', 2)`
    dà questa figura.
  - **Una figura sola per le due chiavi**: lo stesso contenuto, con un file o con due lo decide il
    media lead.
- **Gesto.** Tenuta in verticale con la schiena verso il muro. Si sale con uno slancio piccolo,
  una gamba alla volta. Al muro si appoggiano **solo i talloni**.
- **Fotogrammi: 2.** Il punto che si sbaglia è la distanza delle mani: lontane, il corpo fa la
  «banana» contro il muro.
  1. **Slancio, a metà salita.**
     - Mani a terra a una spanna dal muro, braccia tese e verticali, testa fra le braccia.
     - Anche quasi sopra le spalle.
     - Una gamba distesa che sale verso il muro; l'altra che lascia il pavimento.
     - Nessun piede tocca ancora il muro.
  2. **Tenuta.**
     - Corpo dritto dai polsi alle caviglie, inclinato appena verso il muro.
     - Talloni appoggiati al muro; sedere, schiena e testa staccati.
     - Spalle spinte verso le orecchie, braccio in linea col busto.
     - Sguardo al pavimento fra le mani; costole chiuse.
- **Angoli chiave.**
  - Fotogramma 1:
    - linea spalla-anca a ≤ 20° dalla verticale;
    - gamba che sale a 20-60° dalla verticale;
    - gomiti ≥ 175°.
  - Fotogramma 2:
    - linea polso-anca-caviglia a ≤ 10° dalla verticale;
    - spalla-anca-caviglia dritta entro 10°;
    - braccio-busto 170-180°;
    - gomiti ≥ 175°;
    - mani dal muro a 1/10-1/6 della statura.
- **Deve vedersi.** Il muro; nel fotogramma 2 i talloni a contatto con il muro e il resto del
  corpo staccato; le mani vicine al muro; la linea dritta; la testa fra le braccia.
- **Non deve comparire mai.**
  - La pancia verso il muro (è il gradino 3).
  - Schiena o sedere appoggiati al muro con la lombare inarcata e le mani lontane.
  - I piedi che sbattono sul muro o le gambe divaricate.
- **Controllo di training-quality.**
  - Nel 2: contatto tallone-muro, mani a 1/10-1/6 della statura, linea entro 10°, gomito ≥ 175°.
  - Nel 1: nessun contatto col muro.

#### 5.B Verticale al muro, pancia al muro — `handstand-l3`

- **Dove.** S3 H1 al gradino 3, non prima della 5ª settimana.
- **Gesto.**
  - Si parte dalla L del gradino 1 (scheda 5.1 dell'11-22).
  - Si sale camminando con i piedi sul muro e avvicinando le mani, fino a una spanna dal muro, con
    la pancia verso il muro.
  - Si scende allo stesso modo, all'indietro. Niente slancio.
- **Fotogrammi: 2.** Il punto che si sbaglia è fermarsi con le mani lontane e la lombare inarcata.
  1. **Metà camminata.**
     - Piedi sul muro più in alto delle anche.
     - Mani fra un quarto e mezza statura dal muro.
     - Braccia tese, testa fra le braccia.
  2. **Tenuta.**
     - Corpo dritto e verticale, pancia e petto verso il muro, staccati.
     - Punte dei piedi appoggiate al muro.
     - Mani a una spanna dal muro.
     - Spalle spinte verso le orecchie, sguardo fra le mani.
- **Angoli chiave.**
  - Fotogramma 1:
    - anca aperta a 120-150°;
    - gomiti ≥ 175°;
    - polso-spalla a ≤ 15° dalla verticale.
  - Fotogramma 2:
    - polso-spalla-anca-caviglia a ≤ 10° dalla verticale;
    - braccio-busto 170-180°;
    - gomiti ≥ 175°;
    - mani dal muro a 1/10-1/6 della statura.
- **Deve vedersi.** Le punte dei piedi al muro; la pancia verso il muro; le mani vicine; la linea
  dritta.
- **Non deve comparire mai.**
  - La schiena verso il muro (è il gradino 2).
  - La pancia appoggiata al muro con la lombare inarcata.
  - La testa davanti alle mani.
  - Le mani a più di un quarto di statura nel fotogramma 2.
- **Controllo di training-quality.**
  - Nel 2: punte al muro, mani a 1/10-1/6, linea entro 10°.
  - Nel 1: piedi sopra le anche, anca 120-150°.

#### 5.C Verticale al muro con una gamba staccata — `handstand-l4`

- **Dove.** S3 H1 al gradino 4, il tetto del blocco, non prima della 7ª settimana.
- **Gesto.** La tenuta del gradino 3, con una gamba staccata dal muro per pochi secondi e portata
  in linea col busto. Le spalle non si muovono. L'entrata e l'uscita sono quelle del 3, con tutte
  e due le gambe al muro.
- **Fotogrammi: 1 (unica).** La salita è quella della scheda 5.B.
  - Pancia verso il muro, mani a una spanna, corpo dritto.
  - La gamba d'appoggio ha la punta del piede al muro.
  - La gamba staccata è distesa e verticale, in linea con il busto, dal lato di chi guarda: tutte
    e due le gambe devono vedersi.
- **Angoli chiave.**
  - gamba staccata a ≤ 10° dalla linea spalla-anca;
  - angolo fra le gambe 5-20°;
  - polso-spalla-anca a ≤ 10° dalla verticale;
  - gomiti ≥ 175°;
  - braccio-busto 170-180°.
- **Deve vedersi.** Un piede al muro e uno staccato; le spalle sopra le mani.
- **Non deve comparire mai.**
  - Tutti e due i piedi staccati (verticale libera, D-26).
  - Le gambe divaricate oltre 30°, a forbice o a straddle.
  - La gamba staccata piegata o portata dietro.
  - Il corpo che si allontana dal muro.
- **Controllo di training-quality.** Un contatto piede-muro, l'angolo fra le gambe 5-20°, la linea
  entro 10°.

**Priorità.** Prima 5.A, perché copre due buchi (il gradino 2 e la scheda dell'esercizio). Poi 5.B,
poi 5.C. Nel frattempo nessuna figura vuol dire niente di sbagliato da vedere. I gradini 5-6 non
hanno scheda (D-26).

**Fuori dalla domanda, la tua domanda 1 dell'11-23 su `kb-swing`: bastano 2 fotogrammi,
caricamento e picco.**
- La partenza da terra ha gli stessi angoli del caricamento (scheda 5.1 dell'11-21c, «fotogrammi
  1-2»).
- L'errore che conta, la cerniera fatta come uno squat, si vede nel caricamento.
- La partenza resta nei cue. Lo decido io: non serve Alessio.

### Rischi (sicurezza, dati)

- **R-35 · Rientro dal gradino 1** (Basso). Costa 2-4 settimane a chi torna, anche dopo un «Salta»
  durato un giorno. Nessun rischio di sicurezza: è la direzione prudente.
- **R-36 · Dato nuovo `inversioniStorico`** (Basso). È additivo e opzionale, e sta nel backup.
  Release-gate ha segnalato che il codice vecchio sui dati nuovi non è verificato: il campo in più
  va ignorato dal codice vecchio, ed è da provare.
- **R-37 · Riscritture degli stati alla chiusura** (T-50, T-51). Solo verso il basso; G.6 lo prova
  su diari casuali.
- **R-31 · Audio** (aperto). T-52 rende «Scendi» unico, ma non lo fa sentire in silenzioso: NON
  COPERTO finché Alessio non lo prova sul telefono.
- **R-33 · Hollow hold oltre la misura.** Chiuso da T-49 per le salite; T-51 chiude il residuo
  dello stato salvato (L56).
- **L12.** Tutti gli ingressi nuovi sono bottoni: nessun testo dell'atleta entra in un calcolo.

### Decisioni per Alessio

- **Nessuna decisione nuova obbligatoria.** Registrate: D-24 (a), D-25 sì, D-26 sì (2026-11-23).
- Mie scelte, reversibili senza costi di dati:
  - al rientro, gradino 1 anche dopo un «Salta» breve;
  - il test del pike torna solo dopo la prima Seduta 2;
  - tre note che scendono per «Scendi»;
  - «fermati» nella cautela in secondi.
- **Una prova sul tuo telefono**, da aggiungere alla checklist UAT. In H1 lascia correre il conto
  fino a 30″, una volta con il silenzioso inserito e una tolto. Senti le tre note? Senza la tua
  risposta la domanda resta NON COPERTA.

### Domande aperte

1. **(sessione principale)** Con il telefono in silenzioso, su iOS, i bip suonano? È la domanda 3
   della specifica dell'11-22 e la 6 di quality, ancora NON COPERTA. Se no, la nota del «Via» dice
   «silenzioso tolto» (§3), e la prova va nella checklist UAT.
2. **(sessione principale)** Nei dati veri di Alessio lo stato dell'hollow hold è 4 o più (domanda
   1 di quality)? Se sì, T-51 passa davanti alle altre.
3. **(sessione principale)** Oggi Alessio ha risposto alla scheda di L15? Se ha già un `salta`,
   lo storico di T-50 nasce da quella risposta, e il primo «Riattiva» dopo il rilascio applica il
   rientro.
4. **(exercise-media-lead)** `verticale-al-muro` e `handstand-l2`: un file o due, con lo stesso
   contenuto (5.A)?
5. **(training-quality)** R26 (c): il pike resta fuori dai giri fino alla prima Seduta 2 dopo il
   rientro. Ti basta come lettura di S7 dopo una pausa voluta, o vuoi che il primo giro dopo il
   rientro valga come misura, come D-Q5 per H1?
