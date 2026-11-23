# respirazione-360 — richieste per Gemini, fonte 3 (pilota)

**Stato: pronto per l'esecuzione** dal 2026-11-23, testo riempito dalla
scheda del designer 5.3 (`training/reports/2026-11-21-training-anelli-figure.md`),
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
| fotogrammi | **F1 solo**, foto unica a fine inspirazione. Vista **tre quarti dall'alto** dal lato della mano sulle costole (sinistra). I «segni di direzione» che la scheda ammette non si mettono: niente frecce nell'immagine (STYLE_GUIDE §6) |
| tentativi | fino a 3 per richiesta, tutti registrati e guardati |
| parole | F1 373 |

## F1 — fotogramma 1 (foto unica)
```
The attached image shows the athlete: keep exactly his face, hair, build and clothing.
Create one realistic studio photograph of him lying on his back on the floor at the end of an inhale: knees bent at about 90 degrees, feet flat on the floor hip-width apart; right hand flat on the middle of the chest, on the breastbone; left hand on the side of the lower ribs, below the armpit and above the hip bone, fingers pointing forwards; head resting on the floor, long neck, chin neither raised nor tucked; shoulders relaxed on the floor; lower back in its natural curve. Clearly visible: both hands in place, on the breastbone and on the side ribs; bent knees with the feet flat; head, shoulders and pelvis resting on the floor.
EQUIPMENT: no equipment.
VIEW: three-quarter view from above, from his left side, camera about one and a half metres above the floor looking down at about 40 degrees, so that both hands, the bent knees and both feet are visible.
PURPOSE: an instructional photo for the exercise guide of a fitness app, viewed small on a phone; the body position and the equipment must be technically exact. STUDIO: seamless light warm-grey backdrop, floor and wall the same colour, nothing else in the scene but the listed equipment; no lights, stands or studio gear in view; soft even light from the front, natural colours, soft contact shadows where body and equipment touch the floor. CAMERA: realistic photograph, camera about one and a half metres above the floor, looking down at about 40 degrees, 50 mm lens from about four metres, whole body and equipment inside the frame with a margin on every side, all in sharp focus. ANATOMY: correct anatomy, two arms, two legs, five fingers on each hand wrapping naturally around what they hold, joints bending only in their natural direction, realistic proportions. CLEAN: every surface of clothing, shoes and equipment is plain and completely unmarked; the image contains no text, letters, numbers, arrows, logos, watermarks, borders or other people.
AVOID in the technique: straight legs, feet raised or against a wall, hands on the belly, shoulders raised towards the ears, the head lifted, an arched back, an open mouth or puffed cheeks.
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
| fotogrammi | **1**: inspirazione ed espirazione non si distinguono in una foto; la differenza sta nei cue |
| `{POSE_1}` | bozza dal cue: «Lying on his back, knees bent at about 90 degrees, feet flat on the floor hip-width apart, right hand flat on the chest, left hand on the side of the lower ribs, head resting on the floor.» |
| `{READ_1}` | «head, shoulder blades, pelvis and both feet rest on the floor; one hand on the chest, one on the side ribs» |
| `{MUST_NOT}` | «lifted pelvis, arched back, head lifted, body floating above the floor, pillow» |
| attenzione | è l'errore R10 della figura SVG (corpo sospeso sopra il pavimento): G2 lo controlla con l'ombra di contatto |

### Prompt (inglese — il testo eseguito va copiato qui, identico)
```
A realistic studio photograph of one man holding the breathing position of one supine 360-degree breathing drill: {POSE_1} Clearly visible: {READ_1}.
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
