# The Hall of Manuscripts: stage 1 spec

Status: stage 1 is ready for the owner to review. It is prepared locally and has not been pushed.
Run: `runs/2026-12-21-hall-of-manuscripts.md`. Prompt: `signature-website-builder` v0.2.0.

## 1. The idea in one line

A night library you walk through like a film. 31 stone manuscripts hang under oil lamps along a curved hall carved with verses. Touch one and its letters wake in teal and gold. Open it and it unrolls into a scroll you can read and copy. When you copy, the words drift away like sand and then come back for the next reader.

## 2. Reference board

The references are other people's artwork. They are kept in `references-private/` (git-ignored) for study only. No pixels, shapes or code were copied; each one guided a decision.

| Reference | What we took from it | What we did not take |
|---|---|---|
| 1. Night festival painting (elephants, lamps) | The light: indigo night, warm lamp pools, embers in the air, marigold petals | Figures, elephants, composition |
| 2. Golden script tunnel | Walls carved with Devanagari that catch a slow travelling glint | The tunnel shape, the exact glyph layout |
| 3. Glowing stone tablet | Tablet material: dark stone, gilded border, letters that glow when touched, teal against gold | Its text and its ornament |
| 4. Luminous scroll | The open prompt: gilded rollers, warm parchment, light spilling out | Its pattern and its framing |
| 5. Invitation video | The opening: a gateway, a slow push in, a flare, then entry | Its footage, music and timing |
| Haunted Hall (motionsites.ai) | Structure: a curved hall, pictures on both walls, scroll to walk, click to approach | Its code, models and textures (the camera model was rebuilt from scratch) |
| Viva La Labia | Sound feeling: music that starts with you, soft effects tied to touch | Its audio |

## 3. Storyboard

| Scene | What you see | What you hear | What you can do |
|---|---|---|---|
| 0. Invitation | A gilded torana gateway with a slow gold swirl, embers rising, petals falling, lamps on carved walls. The camera breathes and drifts towards the gate. Title "Prompt Guide", by Sanket Toraskar. | Silence (browsers block sound before a tap) | Enter with sound / Enter quietly |
| 1. Fly-through | 2.3 s push through the gate; the portal flares; the hall opens | An air swell and a temple bell; the tanpura starts. "Come in. The lamps were lit for you." | Watch |
| 2. Walk | The curved hall, tablets alternating left and right, lamp reflections on wet stone | Tanpura and sparse bansuri phrases in Raag Bhupali | Scroll, drag or use arrows to walk; the guided tour starts by itself |
| 3. Wake | The camera turns to a tablet; teal light spreads from where you touched it, the gold border lights | A bell tuned to Sa, then a rising Sa–Ga–Pa–Sa chime | Tap the tablet again or "Open the manuscript" |
| 4. Scroll | Rollers part and the parchment unrolls; warm light behind it | Paper rustle | Read, switch tabs (Prompt, Fill in, Research, Results), copy |
| 5. Copy | The visible letters break into grains that drift down and away, then the text fades back | A sand whisper | Paste anywhere |
| 6. The verses | A panel with the four verses in Devanagari, transliteration and plain English | — | Read |

## 4. Colour and value plan

The palette follows the light, not a fixed 60/30/10 split. Each colour has one job.

| Name | Hex | Job |
|---|---|---|
| Night indigo | `#07142C` | Air, fog and background. Never pure black. |
| Deep indigo | `#0C1E40` | Panels |
| Ember | `#FF9A3D` | Lamp light, the "Enter with sound" button |
| Flame core | `#FFD58A` | Hottest points: flames, byline |
| Carved gold | `#D6A84E` | Gilding: borders, rollers, verse inlay |
| Waking teal | `#46E3D3` | Only for interaction: a woken tablet, focus rings, the playing tour |
| Parchment | `#ECDFC3` | Reading surface |
| Ink | `#2A1A0B` | Reading text on parchment, about 13:1 contrast |
| Ivory | `#F3E9D3` | Text on night |

Values: the scene stays dark (most pixels below 15% luminance) so the lamps, the gold and the teal can carry the eye. Teal and ember are complementary, which is why a woken tablet stands out against warm lamplight without a clash. All reading happens on parchment or on ivory over indigo, never on the 3D scene.

## 5. Type

- Tiro Devanagari Sanskrit (OFL): the display face for the title, headings and the carved verses. One family for both scripts, so Latin and Devanagari feel cut by one hand.
- Hind (OFL): interface and prompt text. It is designed for Latin and Devanagari together and stays clear at 15–16 px.

## 6. Motion

| Moment | Duration | Easing | Note |
|---|---|---|---|
| Gate idle | continuous | sine | Very slow push and breathing, ±0.025 rad |
| Fly-through | 2.3 s | expo out | Portal flares to 2.6 and settles to 0.7 |
| Walk | follows input | exponential, 0.36 s | No inertia overshoot |
| Focus | 0.95 s | quart (angle), cubic (distance) | Teal front spreads over 1.5 s from the touch point |
| Scroll unroll | 0.76 s | cubic-bezier(.16,.84,.24,1) | Rollers part from the centre |
| Sand | 1.3 s, then 0.7 s return | gravity and wind | Clipboard is written first |
| Reduced motion | instant | — | No fly-through, glides or sand; text fades instead |

## 7. Sound

Everything is generated in the browser. Nothing plays until the visitor taps.

| Layer | Design | Level |
|---|---|---|
| Theme music (private build) | The owner's chosen track, looped with a 2.2 s crossfade; it is the only music when present. Ducks 11 dB under the narrator. | about −5 dB of the track |
| Tanpura (public build only) | Sa = E3 (164.81 Hz); Pa, Sa', Sa', low Sa cycle every 3.8 s | about −24 dBFS |
| Bansuri (public build only) | Raag Dhani (Sa komal-Ga Ma Pa komal-Ni), sparse phrases | about −26 dBFS |
| Bell | Inharmonic partials on Sa, on focus | about −18 dBFS |
| Rustle, sand, swell | Filtered noise | −26 to −36 dBFS |
| Mix | Hall reverb (3.4 s), compressor, high shelf −9 dB above 4 kHz; music ducks 8 dB under the voice | Volume and music toggle in the bar |

## 8. Narrator script (sutradhar)

The tour is complete: it walks all 31 manuscripts in the order they hang, area by area, and takes about five minutes. Every line is in `tools/make_narration.py`, the single source for both the captions (`js/narration.js`) and the recordings (`narration/<key>.mp3`). The caption shows the area and the count, for example "Thinking · 13 of 31".

1. Greeting during the fly-in, then two lines that open the walk.
2. For each area, one line that says what its manuscripts are for, then each manuscript in turn: the camera turns to it, its letters wake, and the narrator says its name and what it does.
3. After the first manuscript: the fifteen parts. Between thinking and engineering: the camera steps back for the verses. After the AI red-team planner: the honest-draft lines.
4. The last manuscript opens as a page; its words turn to sand and return; "The hall is yours."

Any touch, scroll or key pauses the tour; "Continue" resumes from the same manuscript.

Voice: chosen by the owner on 2026-12-21: Kokoro `af_heart` (open model, Apache 2.0), speed 0.86, softened with a gentle de-ess, light compression and a small hall echo, normalised to −20 LUFS. The twelve lines are in `narration/line-01.mp3` … `line-12.mp3`. The browser's own voice is used only if a file fails to play.

## 9. The verses

Bhagavad Gita 2.47, 2.48, 2.50 and 4.38 (Mahabharata, Bhishma Parva). Devanagari and transliteration were checked against several published editions; the English is the site's own plain translation. They are carved as whole verses with their numbers, never as random texture, and the "The verses" panel shows each one with its source.

## 10. Layout rules met

- The invitation, its buttons and the bar fit inside the first viewport (100svh) on phones and desktops.
- The caption and every control sit bottom-centre; nothing interactive goes below the viewport.
- Touch targets are at least 44 px. Keyboard: arrows move between manuscripts, Enter opens, Esc steps back. Visible teal focus rings.
- "All manuscripts" is a searchable list, so the library works without walking the hall.

## 11. Checked in stage 1

- Screenshots at 1440×900 and 390×844: invitation, walk, focus, scroll, results, list, verses.
- No console errors. No AudioContext before the tap (checked with an instrumented constructor).
- Copy writes the full prompt (5,175 characters for ai-redteam-planner) before the sand effect.
- Reduced-motion run completes without errors.
- Frame rate could not be measured honestly here: the test machine has no GPU (software WebGL gave 5–20 fps). Check on a real phone.

## 12. Stage 2 (after approval)

- Make the hall the site's home page through `tools/build_site.py`, with the plain pages kept as the no-WebGL and search fallback.
- Social image (`hall/og.png`) taken from the invitation scene.
- Recorded narration, if the owner records it.
- Performance pass on a mid-range Android phone; Lighthouse on the deployed URL.
