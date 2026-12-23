# 3D Style Guide: Figurines on a Hex Board

*Status: draft for the owner's review, 2026-12-23. Owner's request: move the board figures to 3D, so that
animation is affordable without an artist and the camera can do short cinematic moves (an Airborne
champion with the camera circling it). New champions designed from scratch, with League-of-Legends-like
variety: robots, lizards, ninjas, sorcerers, animals, demigods, creatures nobody can quite name.
Demo: `prototypes/3d-style-demo/` (a board and two figures, not wired into the game).*

This guide covers the figures and the board in 3D. The 2D chibi art (`visual-pipeline-plan.md`) stays
for what is flat: champion cards, draft portraits, icons. A 2D portrait can be rendered from the 3D model
later, so the two never drift apart.

## 1. The look in one sentence

**Painted tabletop figurines on a chunky hex board:** big heads, bold silhouettes, flat toon shading with
a dark outline, bright saturated colours, and motion that is snappy rather than realistic.

Why figurines: the game is a placement board game at heart. A figurine look forgives simple animation
(nobody expects a toy to act like a film character), it reads well from the tactical camera, and it ties
very different body types (a robot, a slime, a ninja) into one family.

Never name another game or its characters in a prompt or a brief. Describe the style in words.

## 2. Readability rules (these win every argument)

1. **Silhouette first.** Every champion must be recognisable as a black shape at 64 px tall. Test it:
   render the figure flat black on white from the tactical camera.
2. **One main colour per champion,** one secondary, one accent. The main colour covers at least half of
   the visible surface.
3. **Team is shown by the base, not the body.** Each figure stands on a round base ring in team colour
   (Blue `#3d8bff`, Red `#ff5a4a`) with a soft glow. The body keeps its own colours, so a champion looks
   the same on both teams.
4. **Height budget:** a standing figure is 0.9–1.3 hex radii tall; big ones (golems) up to 1.6. Nothing
   may hide the hex behind it from the tactical camera by more than a third.
5. **Terrain reads by shape as well as colour** (accessibility): water is lower and flat, a hill is raised,
   forest has small trees, fire has flames, snares have spikes.
6. **No thin loose parts:** capes, long hair, chains, whips and thin staffs break image-to-3D generators
   and vanish at small sizes. Use chunky versions: a short stiff cape, a hair block, a fat staff.

## 3. Proportions

| Body plan | Head : body | Notes |
|---|---|---|
| Humanoid chibi | head about 1/3 of the height (2.5–3 heads tall) | big hands and feet, short legs, readable weapon |
| Mechanical | "head" (sensor, visor) about 1/4–1/3 | heavy top, small legs or treads, visible joints |
| Floating / amorphous | one dominant shape (eye, orb, flame) about 1/2 | hovers 0.25–0.4 hex radii above the tile, with a shadow on the tile |
| Quadruped | head about 1/3 of the body length | low and wide, so it does not cover the hex behind |

## 4. Body plans decide the cost

Animation cost depends on how a figure bends, not on whether it is new. The roster mixes the plans on
purpose; the plan is chosen before the concept is drawn.

| Plan | Examples | How it is made | How it moves | Cost | Share of a 30-champion roster |
|---|---|---|---|---|---|
| **A. Rigid / mechanical** | robot, golem, construct, totem, armoured beetle | modelled by script in Blender (or in code) from simple solids | parts rotate and slide, no skin deformation; animated by script | low, no outside tools | 6–8 |
| **B. Floating / amorphous** | spirit, elemental, eye with tentacles, slime, swarm, living flame | by script, or image-to-3D for an organic body | procedural: hover, pulse, squash and stretch, orbiting parts, chain tails | low | 6–8 |
| **C. Humanoid** | ninja, sorcerer, demigod, lizard-folk, knight, archer | concept image (A-pose) → image-to-3D → auto-rig | one shared humanoid animation library, retargeted to every champion | medium (generation retries, clean-up) | 12–14 |
| **D. Quadruped / beast** | wolf, tortoise, four-legged lizard, boar | image-to-3D, then a custom rig | its own animations | high | 2–3 |

Lizard-folk, beast-folk and demigods stand upright, so they are plan C and reuse the humanoid library.

## 5. Materials and shading

- **Toon shading:** three light bands (shadow, mid, lit), hard steps, no realistic specular. In Godot a
  custom `ShaderMaterial`; in the demo `MeshToonMaterial` with a 3-step gradient.
- **Outline:** inverted hull, the mesh drawn again slightly larger with front faces culled, in a dark
  version of its own colour (not pure black): thickness 2–3% of the figure's height.
- **Colour, not texture:** rigid and floating figures use flat colours per part. Generated humanoids keep
  their texture but get the same toon ramp and outline, which pulls them into the family.
- **Emissive accents** only for what matters in play: eyes, cores, runes, weapon edges. They also carry
  the champion's "lit ability" glow.
- **Lighting:** one warm key light from the upper left with soft shadows, a cool sky fill, no dark corners.
  Figures cast a shadow on the tile; floating ones always do, so their position reads.

## 6. Budgets

| Item | Triangles | Materials | Bones |
|---|---|---|---|
| Champion figure | 1,500–5,000 | at most 3 | humanoid ≤ 40; rigid uses its part hierarchy instead |
| Hex tile with decoration | ≤ 600 | 1–2 | – |
| Board in total (19 tiles, props, 10 figures, effects) | ≤ 80,000 | – | – |

Android (the Redmi test phone) is the limit, not the PC. Ten figures at these budgets are far below it;
measure on the phone at the pilot.

## 7. Animation set

Every champion has the same named clips, so the game code never needs to know what a figure is:

| Clip | Length | Use |
|---|---|---|
| `idle` | loop, 1.5–3 s | standing on its hex; a little life (breathing, hovering, blinking) |
| `move` | per hex, 0.35–0.45 s | a hop from hex to hex (toy-like: rise, travel, land with a squash) |
| `attack` | 0.5–0.8 s | basic attack and ability hits; the hit frame is marked |
| `cast` | 0.6–1.0 s | abilities without a weapon swing |
| `hit` | 0.3 s | flinch, flash white |
| `airborne` | 1.0–1.6 s | launched upward, tumbling, lands; the cinematic shot plays over it |
| `stunned`, `rooted` | loops | status poses on top of `idle` |
| `death` | 0.8–1.2 s | topples like a knocked-over figure and fades into the base |
| `victory` | 1.5 s | end of match |

Motion style: anticipation before every action, fast action, slow settle. Exaggerate timing, not
physics. Movement and launches are presentation only: the deterministic simulation decides where a
figure ends up; the animation only travels there (Pillar 1, physics is cosmetic).

## 8. Camera

- **Tactical camera** (default, all of placement): looking down at about 50°, the whole board in view,
  slight perspective. The player can rotate it a little and zoom, never lose the board.
- **Cinematic moments** during battle replay only, chosen by the event, never by chance:
  an R ability, a kill, a double kill, a launch (Airborne), a broken ability.
- A moment lasts **at most 1.5 s at normal speed** (slow-motion included), then the camera returns.
  It follows the replay speed setting; "fast" skips most of them; there is an off switch.
- Shots: a push-in on the caster, an orbit around a launched champion in slow motion, a low angle on a
  kill. Never cut away from the board for longer than the moment.

## 9. Board

- Hex radius 1 unit (1 m in Godot), tiles 0.25 high with a bevelled top, a small gap between tiles.
- Team halves tinted on the tile sides (cool blue, warm red), tops neutral so terrain reads.
- Terrain: grass (default), water (lowered, glossy), hill (raised, rocky), forest (two or three small
  trees at the hex edge, never covering the centre where the figure stands), fire (embers and flames),
  snare (spikes). Each is a separate tile model.
- Surroundings: a simple floating island or table edge; no detailed background competing with figures.

## 10. Concept prompts for humanoids (plan C)

Image-to-3D works best from a clean reference. Template for Nano Banana:

> A stylized chibi tabletop figurine of {champion description}, full body, standing in a relaxed A-pose
> with arms slightly away from the body, front view, centred, plain light grey background, flat even
> lighting, bold simple shapes, {main colour} as the main colour with {secondary} and {accent} accents,
> no thin loose parts, no text.

Keep the side and back consistent by asking for a front, side and back view sheet once the front is
approved.

## 11. Export to Godot

- glTF 2.0 (`.glb`), Y up, 1 unit = 1 m, the figure's origin at the centre of its base on the ground.
- Clip names exactly as in section 7. Humanoids use one shared skeleton naming so clips retarget.
- File names: `champion_{id}.glb`, `tile_{terrain}.glb`, `prop_{name}.glb`.

## 12. Acceptance criteria for the pilot

- Each figure passes the silhouette test at 64 px.
- Two different body plans look like one family next to each other on the board.
- Every clip in section 7 exists for the pilot figures and plays at the right length.
- The launch moment with an orbiting camera returns to the tactical view within 1.5 s.
- The board with ten figures runs at 60 fps on the test phone (Godot pilot).
- Time to make one figure of each plan is written down, so the roster cost can be estimated.
