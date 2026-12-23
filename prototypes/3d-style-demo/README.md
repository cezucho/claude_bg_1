# 3D style demo: a hex board and two figurines made from code

**Status:** concluded as a look test (2026-12-23). Not wired into the game.

## Hypothesis

The figure style in `design/art/3d-style-guide.md` (painted tabletop figurines, toon shading, dark
outline, team colour on the base) can be built and animated **entirely from code** for two of the four
body plans (A rigid/mechanical, B floating/amorphous), with no artist, no outside models and no animation
files, and a short cinematic camera moment (a launched, Airborne champion with the camera circling it)
fits in about 1.5 s and returns to the tactical view.

## How to run

ES modules do not load from `file://`, so serve the folder:

```
cd prototypes/3d-style-demo && python3 -m http.server 8765
# open http://localhost:8765/
```

Tap a figure, then a hex: it walks there hex by hex (toy-like hops). Buttons: Rivet's uppercut (launches
Ozz: Airborne, slow-motion orbit), Ozz's gaze beam (pushes Rivet one hex), knock-out and return, victory,
cinematic camera on/off, speed (fast skips cinematics), silhouette test (black figures on white). Drag to
turn the camera, wheel to zoom. `?manual` freezes time for tests (`DEMO.advance(seconds)`).

Three.js r170 (`three.module.min.js`, MIT, see `THREE-LICENSE.txt`) is the only dependency, vendored
here. The Godot port would rebuild the same figures in Blender by script and export glTF.

## What is in it

| Thing | How it is made | Triangles |
|---|---|---|
| **Rivet**, rigid robot (plan A), mustard / slate / cyan | boxes, cylinders, spheres in a part hierarchy; walk, punch, topple by rotating parts | 2,108 |
| **Ozz**, floating eye (plan B), violet / deep purple / teal | spheres, cones, octahedrons; hover, blink, orbiting shards, lagging chain tail, fins, all procedural | 3,728 |
| Board, 19 hexes | bevelled hex prisms, team tint on the sides; terrain by shape: water lowered, hill raised with rocks, forest, fire with flickering flames, snare spikes; a floating island | – |

Style rules applied: 3-band toon ramp, inverted-hull outline in a dark tone of each part's colour, emissive
only for eyes, cores, shards and flames, team colour only on the base ring (the base stays on the ground
when the figure flies or falls).

## Findings

- Both figures stay inside the triangle budget (1,500–5,000) and pass the silhouette test from the
  tactical camera: the robot reads as a blocky upright shape, Ozz as a spiky ball with a tail.
- Clips made in code: idle, move (hop), attack (uppercut with anticipation), cast (charge + beam), hit
  (white flash), airborne, pushed, death (topples, sinks), return, victory.
- The Airborne moment: launch 0.3 s, slow-motion hang about 0.8 s, fall 0.3 s, camera back in 0.5 s.
  The orbit must stay on the far side of the launched figure, or the attacker blocks the lens (first
  version did); the base ring must not fly with the figure (seen from below it was a dark disc).
- On narrow screens cinematic shots need the camera pulled back (done by aspect ratio).
- Not measured: frame rate on a phone (the test browser renders in software). That is a Godot pilot job.
- Not tested here: plan C (humanoids through image-to-3D and a shared animation library) and plan D.
