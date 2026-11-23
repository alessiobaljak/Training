# apertura-anche — richieste per Gemini, fonte 3 (pilota)

**Stato: pronto per l'esecuzione** dal 2026-11-23, testo riempito dalla
scheda del designer 5.2 (`training/reports/2026-11-21-training-anelli-figure.md`),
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
| fotogrammi | F1 = **partenza**, E = **apertura** (la posizione da tenere). Mezzo inginocchiato, **non** couch stretch (risposta del designer). Lavora la gamba sinistra, dietro e vicina alla macchina. Il tappetino «ammesso» dalla scheda non si mette: un oggetto in meno |
| tentativi | fino a 3 per richiesta, tutti registrati e guardati |
| parole | F1 345 · E 227 |

## F1 — fotogramma 1
```
The attached image shows the athlete: keep exactly his face, hair, build and clothing.
Create one realistic studio photograph of him in the starting position of a half-kneeling hip flexor stretch: left knee on the floor directly under the left hip, the top of the left foot flat on the floor with the sole facing up; right foot flat on the floor in front, right knee bent at about 90 degrees directly above the ankle, right shin vertical; torso upright, pelvis neutral, hands on his hips. Clearly visible: the rear knee and the top of the rear foot on the floor; the upright torso.
EQUIPMENT: no equipment.
VIEW: strict side view (profile), camera at 90 degrees to the direction he faces, his left side towards the camera, so he faces the left side of the image.
PURPOSE: an instructional photo for the exercise guide of a fitness app, viewed small on a phone; the body position and the equipment must be technically exact. STUDIO: seamless light warm-grey backdrop, floor and wall the same colour, nothing else in the scene but the listed equipment; no lights, stands or studio gear in view; soft even light from the front, natural colours, soft contact shadows where body and equipment touch the floor. CAMERA: realistic photograph, camera about one metre above the floor, tilted slightly down, 50 mm lens from about four metres, whole body and equipment inside the frame with a margin on every side, all in sharp focus. ANATOMY: correct anatomy, two arms, two legs, five fingers on each hand wrapping naturally around what they hold, joints bending only in their natural direction, realistic proportions. CLEAN: every surface of clothing, shoes and equipment is plain and completely unmarked; the image contains no text, letters, numbers, arrows, logos, watermarks, borders or other people.
AVOID in the technique: the rear foot raised against a wall or a couch or held by the hand, hands on the floor, the torso leaning back with an arched lower back, the torso folded over the front thigh, the rear knee off the floor.
```

## E — fotogramma 2, modifica di F1
```
Edit the first attached image. Keep exactly the same man (he is the athlete in the second image), clothing, equipment, backdrop, light, camera position, framing and scale. Change only his body position to the held stretch: the pelvis has moved forwards and down, so the left thigh slopes backwards 10 to 25 degrees past vertical; the right knee has travelled forwards over the toes with the right heel still on the floor; torso still upright, ribs stacked over the pelvis, no arch in the lower back; left glute squeezed so the pelvis is tucked under, not the belly pushed forwards. Clearly visible: the pelvis forward with the torso upright; a neutral lower back; the rear knee and foot still on the floor.
VIEW: strict side view (profile), camera at 90 degrees to the direction he faces, his left side towards the camera, so he faces the left side of the image, unchanged.
ANATOMY: correct anatomy, two arms, two legs, five fingers on each hand wrapping naturally around what they hold, joints bending only in their natural direction, realistic proportions. CLEAN: every surface of clothing, shoes and equipment is plain and completely unmarked; the image contains no text, letters, numbers, arrows, logos, watermarks, borders or other people.
AVOID in the technique: leaning back, an arched lower back, the rear knee lifting, the front heel lifting, twisting, arms overhead.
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
| template | T1 · 1328×1328 |
| modello | `Qwen/Qwen-Image` @ `75e0b4b` |
| passi · guidance | 50 · `true_cfg_scale` 4,0 · `max_sequence_length` 1024 in locale |
| semi del pilota | 11, 22, 33, 44 (tutti e quattro, tutti guardati) |
| servizio | Space `mcp-tools/Qwen-Image` @ `bce5b19` (LICENSING §3.5): passare sempre `seed`, `randomize_seed=False`, il negativo qui sotto, `guidance_scale=4.0`, `num_inference_steps=50` (default 30), `aspect_ratio` |

### Proposte del media lead (vale la scheda del designer)
| cosa | proposta |
|---|---|
| **da chiarire** | il cue dice affondo basso con il ginocchio dietro a terra; la `videoQuery` dice «couch stretch», che ha il piede dietro alzato contro un muro o un divano. Sono due posizioni: il prompt segue il cue finché il designer non decide |
| lato | lavora il **sinistro** (ginocchio sinistro a terra, anca sinistra in apertura), vicino alla macchina. «Metà tempo per lato» resta nei cue |
| `{POSE_1}` | bozza dal cue: «Left knee on the floor under the hip, right foot flat in front with the right knee bent at about 90 degrees, pelvis tucked under and shifted forward, torso upright, hands on the hips.» |
| `{READ_1}` | «pelvis tucked, lower back not arched; torso upright; rear knee on the floor» |
| `{MUST_NOT}` | «arched lower back, leaning forward, front knee caving inward, kneeling pad» |

### Prompt (inglese — il testo eseguito va copiato qui, identico)
```
A realistic studio photograph of one man holding the held stretch position of one half-kneeling hip flexor stretch: {POSE_1} Clearly visible: {READ_1}.
EQUIPMENT: no equipment.
VIEW: strict side view, camera at 90 degrees to the direction he faces, his left side towards the camera.
ATHLETE: a man in his mid-thirties, athletic but realistic build, not a bodybuilder, short dark-brown hair, clean-shaven, no tattoos or jewellery, calm focused expression, not looking at the camera. CLOTHING: fitted plain deep-blue short-sleeved T-shirt, fitted plain medium-grey shorts ending above the knee, low white socks, plain black training shoes with white soles; no logos, prints, stripes or text on anything. STUDIO: seamless light warm-grey backdrop, floor and wall the same colour, nothing else in the scene but the listed equipment; soft even light from the front, natural colours, soft contact shadows where body and equipment touch the floor. CAMERA: realistic photograph, camera about one metre above the floor, tilted slightly down, 50 mm lens from about four metres, whole body and equipment inside the frame with a margin on every side, all in sharp focus. ANATOMY: correct anatomy, two arms, two legs, five fingers on each hand wrapping naturally around what they hold, joints bending only in their natural direction, realistic proportions.
```

### Negativo
```
text, letters, numbers, watermark, logo, brand, label, caption, arrow, diagram, border, divider line, gym, mirror, window, other people, extra arms, extra legs, extra fingers, missing fingers, fused fingers, deformed hands, twisted wrist, backwards knee, hyperextended elbow, cropped head, cropped hands, cropped feet, motion blur, blurred background, cartoon, illustration, 3D render, plastic skin, dramatic lighting, tattoo, jewellery, headphones, watch, {MUST_NOT}
```

### Esecuzioni
| data | Space@sha · modello@sha | seme · passi · guidance (stampati) | esito G0–G11 | file |
|---|---|---|---|---|
