# atleta — atleta di riferimento (ingresso A), fonte 3

**Stato: pronto, in attesa della decisione di Alessio** (LICENSING §3.4: A
come riferimento sì o no). Una richiesta, solo testo, una volta per tutta la
libreria. Il file scelto lo approva Alessio **prima** di qualunque F1: è il
volto dell'app. Non entra in `src/assets/`; resta in `media/pilot/`.

| parametro | valore |
|---|---|
| modello | `gemini-3-pro-image` — LICENSING §3.6 |
| richiesta | `aspect_ratio` `1:1`, `image_size` `1K`, solo immagine, *grounding* spento, nessun ingresso |
| tentativi | fino a 4, tutti registrati; Alessio sceglie |

```
Create one realistic studio photograph: the reference portrait of the athlete who will appear in every exercise photo of the app. He stands relaxed, three-quarter view, arms by his sides, whole body visible.
PURPOSE: an instructional photo for the exercise guide of a fitness app, viewed small on a phone; the body position and the equipment must be technically exact. ATHLETE: a man in his mid-thirties, athletic but realistic build, not a bodybuilder, short dark-brown hair, clean-shaven, no tattoos or jewellery, calm focused expression, not looking at the camera. CLOTHING: fitted plain deep-blue short-sleeved T-shirt, fitted plain medium-grey shorts ending above the knee, low white socks, plain black training shoes with white soles. STUDIO: seamless light warm-grey backdrop, floor and wall the same colour, nothing else in the scene but the listed equipment; no lights, stands or studio gear in view; soft even light from the front, natural colours, soft contact shadows where body and equipment touch the floor. CAMERA: realistic photograph, camera level with his hips, 50 mm lens from about four metres, whole body and equipment inside the frame with a margin on every side, all in sharp focus. ANATOMY: correct anatomy, two arms, two legs, five fingers on each hand wrapping naturally around what they hold, joints bending only in their natural direction, realistic proportions. CLEAN: every surface of clothing, shoes and equipment is plain and completely unmarked; the image contains no text, letters, numbers, arrows, logos, watermarks, borders or other people.
```

## Esecuzioni
| data | modelVersion · responseId | grezzo (sha256, primi 12) | esito | file |
|---|---|---|---|---|
