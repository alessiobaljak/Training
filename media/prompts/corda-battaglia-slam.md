# corda-battaglia-slam — richieste per Gemini, fonte 3 (pilota)

**Stato: pronto per l'esecuzione** dal 2026-11-23, testo riempito dalla
scheda del designer 5.4 (`training/reports/2026-11-21-training-anelli-figure.md`),
tradotto in inglese dal media lead. Stile fisso: STYLE_GUIDE §8.7. Nessuna
immagine RepDB guardata o descritta (C1–C2). Ingresso A = atleta di
riferimento (`media/prompts/atleta.md`): se Alessio non lo ammette, F1 si
manda senza la prima riga, senza immagine e **con i blocchi `ATHLETE` e
`CLOTHING`** di STYLE_GUIDE §8.7; in E si toglie la parentesi sull'atleta.

| parametro | valore |
|---|---|
| modello | `gemini-3-pro-image` (**mai** `-preview`, ritirato) — LICENSING §3.6 |
| richiesta | `aspect_ratio` `1:1`, `image_size` `1K` (1024×1024), solo immagine, *grounding* spento |
| ingressi | F1: A · E: F1 (da modificare) + A — sha256 di ciascuno nella riga |
| fotogrammi | F1 = **in alto**, E = **impatto**. Vista laterale ruotata di circa 20° verso il davanti (la scheda ammette fino a 30°), perché le due metà della corda non si sovrappongano |
| tentativi | fino a 3 per richiesta, tutti registrati e guardati |
| parole | F1 385 · E 214 |

## F1 — fotogramma 1
```
The attached image shows the athlete: keep exactly his face, hair, build and clothing.
Create one realistic studio photograph of him at the top of one battle rope slam: standing on the balls of his feet, knees and hips straight, torso vertical, ribs down, no backward lean; arms straight overhead, just in front of the head and never behind it, elbows almost straight, one rope end in each fist, palms facing each other; the two halves of the rope rise from the floor to his hands. Clearly visible: the hands above the top of the head; the heels off the floor; both rope ends in the hands.
EQUIPMENT: one heavy black battle rope about 4 cm thick, looped around an anchor on the floor in front of him (the anchor may be outside the frame); each end has a plain black sleeve; one end in each fist; the two halves run parallel on the floor towards him.
VIEW: side view turned about 20 degrees towards his front, his left side towards the camera, so he faces the left side of the image and the two halves of the rope do not overlap.
PURPOSE: an instructional photo for the exercise guide of a fitness app, viewed small on a phone; the body position and the equipment must be technically exact. STUDIO: seamless light warm-grey backdrop, floor and wall the same colour, nothing else in the scene but the listed equipment; no lights, stands or studio gear in view; soft even light from the front, natural colours, soft contact shadows where body and equipment touch the floor. CAMERA: realistic photograph, camera level with his hips, 50 mm lens from about four metres, whole body and equipment inside the frame with a margin on every side, all in sharp focus. ANATOMY: correct anatomy, two arms, two legs, five fingers on each hand wrapping naturally around what they hold, joints bending only in their natural direction, realistic proportions. CLEAN: every surface of clothing, shoes and equipment is plain and completely unmarked; the image contains no text, letters, numbers, arrows, logos, watermarks, borders or other people.
AVOID in the technique: arms behind the head, leaning back with an arched lower back, the rope tied to the waist or wrapped around the hands, a jump with the feet off the floor.
```

## E — fotogramma 2, modifica di F1
```
Edit the first attached image. Keep exactly the same man (he is the athlete in the second image), clothing, equipment, backdrop, light, camera position, framing and scale. Change only his body position to the moment of impact: hips pushed back and torso leaning forwards 35 to 60 degrees from vertical with a flat back; knees bent as in a half squat, heels on the floor; arms straight forwards and down, hands between the knees and mid-shin; both halves of the rope hit the floor together one to two metres in front of him with the same wave. Clearly visible: a hip hinge with a flat back; both halves of the rope touching the floor at the same time.
VIEW: side view turned about 20 degrees towards his front, his left side towards the camera, unchanged.
ANATOMY: correct anatomy, two arms, two legs, five fingers on each hand wrapping naturally around what they hold, joints bending only in their natural direction, realistic proportions. CLEAN: every surface of clothing, shoes and equipment is plain and completely unmarked; the image contains no text, letters, numbers, arrows, logos, watermarks, borders or other people.
AVOID in the technique: a rounded back, knees caving inwards, one rope end only, the two halves out of step, hands held at shoulder height.
```

## Esecuzioni Gemini
| data | richiesta | modelVersion · responseId | ingressi (sha256, primi 12) | grezzo (sha256, primi 12) | esito G0–G11 | file |
|---|---|---|---|---|---|---|

## Storico: prova con Qwen-Image (2026-11-21, non più in uso)

**Stato: bozza.** I segnaposto `{POSE_n}`, `{READ_n}`, `{MUST_NOT}` si
riempiono dalla scheda del designer (EXERCISE_SCHEMA `frames`); la tabella
qui sotto è solo una proposta dai cue di oggi. Stile fisso: STYLE_GUIDE §8.7.
Nessuna immagine RepDB è stata guardata o descritta per scriverlo (C1–C2).

| parametro | valore |
|---|---|
| template | T2 · 1664×928 |
| modello | `Qwen/Qwen-Image` @ `75e0b4b` |
| passi · guidance | 50 · `true_cfg_scale` 4,0 · `max_sequence_length` 1024 in locale |
| semi del pilota | 11, 22, 33, 44 (tutti e quattro, tutti guardati) |
| servizio | Space `mcp-tools/Qwen-Image` @ `bce5b19` (LICENSING §3.5): passare sempre `seed`, `randomize_seed=False`, il negativo qui sotto, `guidance_scale=4.0`, `num_inference_steps=50` (default 30), `aspect_ratio` |

### Proposte del media lead (vale la scheda del designer)
| cosa | proposta |
|---|---|
| punto di vista | **laterale**, non tre quarti: l'errore tipico è la schiena che si piega al posto delle anche (STYLE_GUIDE §2) |
| `{POSE_1}` | bozza dai cue: «Up on the balls of the feet, legs straight, arms fully extended overhead holding both rope ends, the rope rising from the floor to his hands.» |
| `{READ_1}` | «arms straight overhead; heels off the floor; both rope ends in the hands» |
| `{POSE_2}` | bozza: «Hips hinged back and knees bent, back flat, abs braced, arms driven down in front of the knees, both rope halves slamming flat on the floor.» |
| `{READ_2}` | «the bend is at the hips, back flat; rope flat on the floor» |
| `{MUST_NOT}` | «rounded back, hunched shoulders, rope tangled, a single rope end» |

### Prompt (inglese — il testo eseguito va copiato qui, identico)
```
A realistic studio photograph of two side-by-side panels of equal width showing the same man in two positions of one battle rope slam. One continuous backdrop, no line between the panels; same face, hair, build, clothing, light, camera and scale in both; he is centred in each panel and nothing crosses the middle.
LEFT PANEL, top position: {POSE_1} Clearly visible: {READ_1}.
RIGHT PANEL, bottom position, the moment the rope hits the floor: {POSE_2} Clearly visible: {READ_2}.
EQUIPMENT: one heavy black battle rope looped around a distant anchor, one end in each hand, both halves lying parallel on the floor and leaving the frame.
VIEW: strict side view, camera at 90 degrees to the direction he faces, his left side towards the camera.
ATHLETE: a man in his mid-thirties, athletic but realistic build, not a bodybuilder, short dark-brown hair, clean-shaven, no tattoos or jewellery, calm focused expression, not looking at the camera. CLOTHING: fitted plain deep-blue short-sleeved T-shirt, fitted plain medium-grey shorts ending above the knee, low white socks, plain black training shoes with white soles; no logos, prints, stripes or text on anything. STUDIO: seamless light warm-grey backdrop, floor and wall the same colour, nothing else in the scene but the listed equipment; soft even light from the front, natural colours, soft contact shadows where body and equipment touch the floor. CAMERA: realistic photograph, camera level with his hips, 50 mm lens from about four metres, whole body and equipment inside the frame with a margin on every side, all in sharp focus. ANATOMY: correct anatomy, two arms, two legs, five fingers on each hand wrapping naturally around what they hold, joints bending only in their natural direction, realistic proportions.
```

### Negativo
```
text, letters, numbers, watermark, logo, brand, label, caption, arrow, diagram, border, divider line, gym, mirror, window, other people, extra arms, extra legs, extra fingers, missing fingers, fused fingers, deformed hands, twisted wrist, backwards knee, hyperextended elbow, cropped head, cropped hands, cropped feet, motion blur, blurred background, cartoon, illustration, 3D render, plastic skin, dramatic lighting, tattoo, jewellery, headphones, watch, {MUST_NOT}
```

### Esecuzioni
| data | Space@sha · modello@sha | seme · passi · guidance (stampati) | esito G0–G11 | file |
|---|---|---|---|---|
