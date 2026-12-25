# Placement Skirmish (prototype)

> **Status: in progress** — first playable 2026-12-17, versions 3 and 4 on 2026-12-19, versions 5–13 on 2026-12-20, versions 14–16 (career, finals, tutorial) on 2026-12-22, versions 17–20 (a 3D view, owner's notes on it) on 2026-12-23. A separate, much simpler take on the game; the main game
> (`game/`) is untouched.

## Hypothesis

The main game works but is complicated: an opening, one move per turn, a pulse after every move, maneuvers,
reflexes, combos. The owner's idea (2026-12-17): keep the draft, drop the opening and drop moving. Instead,
**three placement puzzles** on three small pieces of the map, in the spirit of Neuroshima Hex. Each stage
both teams only *place* their champions; then one chain of abilities resolves. If that is enough, the game is
much easier to learn and every decision is a visible, deliberate one.

## How to run

Open `index.html` in a browser (it loads the champion art from `../../game/art/`). No server, no install. The **2D / 3D** switch next to the title picks the board view.
"Tutorial" for the beginner lessons, "Career" for the league mode, "New: play vs AI" (you are Blue or Red at random) or "Watch AI vs AI". In the browser console, `simulate(n, seed)` plays `n`
AI-vs-AI matches without the screen and returns the statistics.

## What version 29 changes (2026-12-25: the desk before the match, and its calls checked after it)

- **The desk.** After the draft, before the first armory, Kip and Marlow read both line-ups like a broadcast studio
  (`studio.js`). Every line comes from this draft: the champions' data and 24 quick practice runs of this exact draft
  on these exact maps (medium AI both sides, run one per tick behind a progress bar; about 3 s on a desktop). They say:
  - who the favourite is (or a coin flip), with the practice score;
  - each team's strongest and weakest stage, when the runs show a clear pattern;
  - each team's **engine** (largest share of its damage and healing) and its **key ability** (speed, condition);
  - a **placing tip**: the ally that most often stood where that ability needed it ("put Lens beside Moss"); against
    the hard AI only the requirement, not the name;
  - the biggest **danger**: an enemy ability that broke, cancelled or killed one of theirs before it fired, when it
    happened in at least a quarter of the runs, with both speeds;
  - the **puzzle**: a champion with an ability lit at fewer than half of its battle starts;
  - an **armory note**: the item that most often went to one champion;
  - a team with no heals or shields at all.
- **The recap.** At the end of the match, under the result, "The desk's calls, checked": the favourite, each engine's
  share and how often its key ability fired against the runs, whether the placing tip happened, whether the danger came true.
- Skippable: "To the armory" at any time; "Skip the desk next time" and **Desk: on/off** in the menu. Not shown in
  tutorial lessons or the guided match. Rules and results are untouched (record-only).
- Small fix: condition pills wrap on a phone (a long one made the page scroll sideways).

## What version 28 changes (2026-12-25: the HP bar is only a bar)

- On the board (2D and 3D) a champion shows only its HP bar (with shield): no HP number and no initiative number.
  The exact HP stays in the side panels (landscape rails and portrait cards).
- The champion's own speed number was the basic attack's speed, never added to an ability's speed; it is no longer
  shown on the board or on the panel card (the hover card still lists it as the basic attack's speed). Who acts when
  is read from each ability's ⚡ and, on easy, from the forecast.

## What version 27 changes (2026-12-25: a calmer, readable battle replay)

- **The action reel.** During every battle replay (any AI level) a strip over the board shows the current action
  lit in the centre (portrait, letter, "Lens · attack"), the one before and the one after half-faded, and two more
  on each side barely visible. It slides one step per action. In 2D the board moves down to make room; in 3D it
  sits over the sky.
- **Fewer labels in battle.** HP bar, HP number, initiative and status icons show only on the champions in the
  current action, or for 2.5 s after their HP, shield or statuses change.
- **The number left of the HP bar is initiative**, now marked ⚡ (2D and 3D).
- **Smaller figures:** 60 % at rest (was 72 %), 88 % when in action (was 100 %).
- **Slower replays:** 3D animations at slow ×0.5 (was 0.75) and normal ×0.85 (was 1); 2D pauses slow ×2.7 (was 1.9)
  and normal ×1.5 (was 1.3); caster lines stay longer. A normal-speed stage now takes about 15–20 % longer.
- **Calmer camera:** it leans half as far toward the action and follows more slowly.

## What version 26 changes (2026-12-24: colour code for numbers and words)

- Every number and word that appears on the board during a battle (damage, heals, shields, statuses, MISS,
  KNOCKED OUT, cancelled abilities, the forecast numbers on tokens, the banner over the acting champion) carries
  two signals:
  - **the plate** (border and background) is the team it happens to: blue plate for Blue, orange-red plate for Red;
  - **the text colour** is good or bad for that team: green for heals, shields and cleanse, red for damage,
    statuses and lost abilities. Ability names stay gold on the acting team's plate.
- Same code in 2D and 3D, explained in Rules.

## What version 25 changes (2026-12-24: small figures, the ones in action grow)

- Champions are drawn at 72 % of their old size, in 2D and 3D, so letters, icons and terrain between them are easier
  to see. During a battle replay the champions in the current event (the one acting, those hit, healed, given a
  status, moved, or losing an ability) grow to full size; in 3D they grow and shrink smoothly. While placing, the
  selected champion is full size.
- The **Figures: focus / big** button (top row) switches back to the old size for comparison; the choice is kept.

## What version 24 changes (2026-12-23: Viper, 600 matches)

- Viper's Backstab 6 → 5 damage: Viper 58 % → 57 %, barely moved (two damage cuts together: 59 % → 57 %). Its edge
  is likely its speed (initiative 5) and dashes that reach the weakest enemy, not the damage numbers.
- Blue wins 51.0 %. Champions 43–57 %, standard deviation 3.8 against 3.6 from noise alone (same as v23). Just
  outside noise: Oriel 57 %, Viper 57 %, Seer 43 %; Oriel and Seer for the first time. No item outside noise.
- Comebacks after stage 2: 40–42 %.

## What version 23 changes (2026-12-23: third balance pass, 600 matches)

| Change | Win rate v22 → v23 |
|---|---|
| Viper: Execute 9 → 8 damage | 59 % → 58 % |
| Talon: 14 → 16 HP | 39 % → 43 % |
| Rime: Frostbolt needs no condition (was "in its own half"), Freeze 3 → 4 damage | 41 % → 51 % |
| Forest Cloak: shield 2 → 1 | 59 % → 53 % |

- Blue wins 50.3 %. Comebacks after stage 2 back to 41–42 %. Margin ~36, ~6 deaths per match.
- Champion win rates now 43–58 % with a standard deviation of 3.8 points against 3.6 expected from noise alone:
  the roster is about as even as 600 AI matches can tell. No item outside noise.
- Only Viper (58 %, the third run above 57 %) is still outside noise.

Balance passes v21–v23 together (600 matches each, seeds 1 / 2001 / 4001):

| | v20 | v21 | v22 | v23 |
|---|---|---|---|---|
| Blue wins | 55.3 % | 52.3 % | 51.0 % | 50.3 % |
| Champion win rates | 39–59 % | 40–66 % | 39–59 % | 43–58 % |
| Spread (sd; noise ≈ 3.6) | 3.9 | 5.5 | 4.9 | 3.8 |

## What version 22 changes (2026-12-23: second balance pass, 600 matches)

- Bulwark 22 → 20 HP: 66 % → 59 %. Stoneskin shield 4 → 3: 60 % → 53 %.
- Blue wins 51.0 % (52.3 % in v21, 55.3 % in v20). Comebacks after stage 2: 36–38 %; margin ~38; ~6 deaths per match.
- Outside noise now, and in both of the last two runs: **Viper 59 % / 59 %**, **Talon 41 % / 39 %**, **Rime 40 % / 41 %**;
  Bulwark still 59 %. New this run: Umbra 58 %. Forest Cloak 59 % (55 % in v21).
- Spread of champion win rates: standard deviation 4.9 points against about 3.5 expected from noise alone at 200
  games each, so a little real imbalance is left.

## What version 21 changes (2026-12-23: balance, measured on 600 AI-vs-AI matches)

| Change | Before → after | Win rate before → after (600 matches, seeds 1 / 2001 / 4001) |
|---|---|---|
| Anchor | 20 → 23 HP, Shield Bash 3 → 4 damage | 39 % → 48 % |
| Flint | 13 → 16 HP, Headshot 5 → 6 damage | 42 % → 45 % |
| Forest Cloak | +2 → +1 damage (shield 2 kept) | 64 % → 55 % |
| Hunter's Boots | + 1 damage | 42 % → 48 % |

- Blue wins 52.3 % (was 55.3 %); comebacks after stage 2: 38–39 %; deaths per match about 6.
- Still outside noise: **Bulwark 66 %** (59 % in the previous 600: a real outlier now), Stoneskin 60 %. Single-run
  outliers to watch: Viper 59 %, Ash 59 %, Gale 41 %, Talon 41 %, Rime 40 %.

## What version 20 changes (2026-12-23)

- **Bans can repeat a role.** The old rule (at most one ban per role) is gone: any champion can be banned, several
  from one role too. Each role has 6 champions, so even 4 bans in one role leave one for each team. Measured:
  `simulate(40, 1)` moves from Blue 53 % to 58 % and the average margin from 37 to 45, because the AI now bans
  differently; 40 matches is within noise for the side split.
- **Balance check after the change (AI vs AI, hard vs hard).** 600 matches with free bans (seeds 1, 2001, 4001) against
  400 with the old rule (seeds 1, 2001):
  - Blue wins 55.3 % (95 % range 51–59) against 51.0 % before. The first 200 gave 59 %, the next two 53 % and 54 %.
    A small Blue edge is possible; it needs more matches before changing anything.
  - Same-role double bans happen in 76 % of matches. Bans spread evenly (top champion banned in 17 % of drafts).
  - Champions clearly below 50 % in both rule sets: Anchor (39 %, 39 %) and Flint (42 %, 29 %). Above in the new
    set only: Bulwark 59 %. The rest sit within noise (about ±7 points at 200 games).
  - Items: Forest Cloak wins 64 % / 62 % (strong in both), Boots 42 % / 37 % (weak in both).
  - Stage structure unchanged: about 1.8 / 2.7 / 3 battles per stage, comebacks from behind after stage 2: 40–43 %.
- **Phone draft fixed.** The first tap on a champion opens its card, which now has a **Pick / Ban** button. Closing
  the card (× or swipe) keeps the choice, so tapping the same champion again picks it. Before, closing the card
  cleared the choice and the next tap only opened the card again, so a champion behind the card could not be picked.
- **A cancelled ability names the condition it lost.** "The board shifted and Moss's R Grove lost its condition
  (↔️ an ally at its side) — it won't fire!", or "has no target left" when the condition still holds but nobody is
  in reach. In 3D the close-up says "won't fire: no longer an ally at its side".

## What version 19 changes (2026-12-23: more of the owner's notes)

- **The 2D board turns round when you play Red**, so your side is always at the bottom (the map previews in the
  draft too). In 3D the camera already starts behind your side.
- **Plan arrows no longer sit on top of each other.** Each arrow bends a little to its right, so two champions aiming
  at each other get two separate arcs, and the letter sits a third of the way along, next to the champion that fires
  it (2D and 3D).
- **A cancelled ability gets its moment.** When a champion meant to fire an ability as the battle started (it was lit
  and had a target) but never does, the replay says why, at the event that stopped it: stunned, knocked up, silenced,
  driven berserk, blinded, knocked out, moved off its spot, or the board changed and its condition no longer holds.
  - 2D: a red dashed ring and "✖ R Execute" on that champion, and the replay holds a moment longer.
  - 3D: the camera closes in on that champion with "✖ Execute — won't fire: …" across the screen (with the
    cinematic on; on fast speed a label only).
  - Casters say it first ("No ultimate! … the R Execute won't fire!"), with a one-time explanation of why speed and
    placement matter; on the champion's own turn Marlow adds that the ability never comes out.
  - Only the replay is annotated: the rules and the results are unchanged (`simulate()` gives the same numbers).

## What version 18 changes (2026-12-23: the owner's notes after playing v17)

- **Messages can be closed.** The prompt panel (for example "Skip" during the battles), every caster line, the
  champion card shown on a tap in the draft and the full card sheet have an **×** in the corner and can be **swiped
  sideways** like a phone notification. A closed prompt leaves a small "💬 Message" button and comes back by itself
  when the phase or the turn changes. In 3D on a landscape phone the side panels are narrower (the board fills the
  width there). Fixed on the way: on touch screens the draft card could vanish right after the tap.
- **The draft keeps picks and bans in view.** A bar at the top of the draft stays put while you scroll: whose turn,
  both teams' five slots with portraits, and their bans crossed out.
- **You are Blue or Red at random.** In "play vs AI" the side is drawn each match; in the career too, and in a
  best-of-3 final game 1 is drawn and then the sides alternate. The guided tutorial match stays Blue. The board is
  not flipped in 2D; in 3D the camera starts behind your side.
- **The 3D camera moves.** Drag turns it all the way round; right-drag, Shift-drag, two fingers or the arrow keys
  move it; the wheel or a pinch zooms; a two-finger twist turns; double-click or Home resets. Tall trees shrink
  when the camera looks over them.
- **You can see which end is whose.** A blue nexus and a red nexus stand off the board at the two ends, with
  blue- and red-tinted ground, on every map.
- **Every stage has its close-up.** An R always gets the cinematic. A stage without an R (stages 1 and 2) gives it
  to its best ability: the most damage, knock-outs, statuses and moves (seed 5: Backstab in stages 1 and 2, Execute R
  in stage 3). Off on fast speed, as before.

Tests: no errors in full matches (3D, normal speed), the draft, prompt and card closing on desktop, phone portrait and
landscape, four career games (sides B, A, A, B; results recorded for the right side); `simulate()` unchanged.

## What version 17 adds (2026-12-23: the whole game in 3D as well as 2D)

The owner's request: all 30 champions as simple 3D models, the prototype playable in **two graphic versions**
so attacks and board readability can be compared, an effect for every ability (like the push and uppercut of
the 3D demo), to see whether animations stretch a round too much and whether it stays readable. Casters and
letters stay in both versions.

**A 2D / 3D switch in the header** (remembered; 3D is the default). The rules, AI, casters, cards, queue and
forecast are the same code; only the board is drawn differently. The 3D board is in four files:

| File | What it holds |
|---|---|
| `three3d.js` | Three.js r170 bundled into one classic script (with bloom), so the page still opens from `file://` |
| `view3d.js` | The island and board (terrain, fire/snare/blessing hexes), HTML labels over the canvas, camera, mouse/touch input, the frame loop |
| `view3d-figures.js` | The 30 champions and the 4 objectives, built from simple shapes by script: one spec line per champion (body plan, colours, head pieces, weapons, element) and 6 body plans (human, beast, golem, robot, spirit, turtle); idle life, status auras on the figure |
| `view3d-fx.js` | The effect kit and the battle playback |

**Readability on the 3D board.** Everything the 2D board shows is there: letters lit on the hexes during
placement with the AP cost, Q/W/E/R letters over the champions, the plan arrows with their letters, the
initiative number, an HP and shield bar, status icons, and the hover ghost of the champion you are placing.
Drag turns the camera, double-click resets it; on touch the first tap previews and the second places, as in 2D.

**The playback.** In 3D the replay waits for each animation instead of a fixed timer. An ability's effect is
composed from its data: the delivery (melee strike, dash strike, projectile per target — arrow, bullet,
shell, orb, ice shard, dagger — beam, nova around the caster, rain from above, twister, chain pull, swap,
support pillar and heal orbs), its element colours, its statuses (stun stars, airborne lift, root vines,
chill frost, burn flames, poison bubbles, blind cloud, silence ring, berserk glow, curse rune, mark reticle,
shield bubble) and its moves (dash and pull before the hit; push and step after). A few ultimates have their
own: Meteor, the rains (Arrow Rain, Firestorm, Blizzard…), the darkness (Nightfall, Eclipse), the beams. Every R
gets a close-up cinematic with letterbox and a big banner (button **Cinematic**, never on fast speed). Hits jump
the bar and pop the number at impact; a KO plays a fall and a soul light. **Quality** high/low switches bloom
and outlines (low is the default on small screens).

**Measured (AI vs AI, seeds 5, 11, 21, normal speed; animation time stepped by hand, so it is the real length):**

| | 2D replay | 3D replay (animations + gaps) |
|---|---|---|
| Stage 1 | 12–26 s | 13–28 s |
| Stage 2 | 19–43 s | 21–47 s |
| Stage 3 | 22–41 s | 25–45 s |

So 3D does not stretch the round: about 5–10 % longer at normal speed. One ability takes 0.8–1.4 s (a dash strike
or swap up to 2 s, an ultimate with its cinematic about 2 s); a basic attack 0.8 s. On fast speed the first measure
was 45 % longer than 2D, so fast now plays the animations at 2.6× instead of 1.9×. Each replay writes a line to the
game log (⏱ Replay of stage N: X s, 2D or 3D view) so the owner can compare on his own machine. No errors in five
full matches (3D, normal and fast), in the placement screen on desktop, phone portrait and phone landscape, and in 2D.

**Figures:** 1,400–5,800 triangles each (golems the fewest, Oriel with wings the most), so a full board is about
50,000 triangles. Not measured yet: the frame rate on a real phone (the test machine renders in software).

**Limits:** the models are deliberately simple (spheres, capsules, cones), meant to judge the look of the whole
board, not each champion; Fang made from his image in Meshy is the next comparison. The champions of the near
team face the enemy, so from the default camera you see them three-quarters from behind.

## What version 16 adds (2026-12-22: an optional tutorial, "First steps")

Offered once at the first visit ("New to Augury? Play the tutorial / Skip"), then always in the ☰ menu
(**Tutorial**) and on the draft screen. The code is in `tutorial.js`; the game exposes a few hooks
(`TUT_SETUP`, `TUT_END`, `BOARD_EXTRA`, `AFTER_RENDER`, a `dummy` flag that keeps a unit from acting).
KIP and MARLOW are the coaches, in a panel at the bottom right (on small screens it folds once you act).

**Three lessons on a fixed training board**, one goal each, with the full forecast on:

| Lesson | You place | Goal | Teaches | Placements that work |
|---|---|---|---|---|
| 1. Conditions light abilities | Flint, Brook (4 AP) vs 2 dummies | Flint's Q fires | conditions, lit letters on hexes, AP | 15 of 186 |
| 2. One battle leads to the next | Ember (Brook already placed) vs 2 dummies | Ember's Q in battle 1, then W in a later battle | once per stage, the step after the hit, new battles | 1 of 16 |
| 3. Speed: break their ability | Nimbus (Moss already placed) vs Red's Gunner | Gunner's Q is broken | speed order, breaking a slower ability | 1 of 16 |

The battles are deterministic, so the lesson checks its goal on the real battle result. A failure is
explained from the placement at the start of battle 1 (the ability was not lit and needs *…*, was broken,
had no target). The lesson tries every placement itself, which gives **Hint** (glowing hexes with the
champion's name) and **Show me** (it places a working solution and plays it). The positions of lessons 2
and 3 were chosen by a search over 400 random boards for exactly one solution that matches the lesson's story.

**4. A guided first match** against the easy AI with the full forecast: a coach note the first time each
phase comes up (bans, picks, second ban round, armory, stage 1 placement, battles, stage end and the nexus,
stage 2 moves and returns, raising the stakes, stage 3 and R, the end). "Stop the tips" turns them off.

Progress is saved in localStorage (`augury-place-tut`); the menu marks finished lessons. Checked: all three
lessons through the UI on desktop, phone portrait and landscape (a wrong placement → explanation → Show me →
success; a wrong placement → Hint → success; direct success), the guided match to the end with all its
notes, and no change to `simulate()`.

## What version 15 adds (2026-12-22: best-of-3 finals)

After round 5 the top two of each league play a **best-of-3 final** for the title. The Rookie champion goes up
to the Pro League (the table winner no longer goes up by itself); the Pro League's last still goes down. In
your final the opponent plays on AI hard, and after it loses a game it bans what beat it in the next one
(your champions from that game get a large bonus in its ban choice; the career screen warns you). The other
final is decided by rating, game by game. Final games change the Elo rating but not the table. The league
tables mark the top two (🏆), the "Next match" screen shows the series score and the finals card, the
season summary lists both finals.

Checked: 40 career matches over 5 full seasons with the AI playing your side (finals with and without you, 2–0,
2–1, promotion through the final, relegation); in 4 finals where you won game 1, the opponent's two bans in
game 2 hit your game-1 champions in 7 of 8 cases.

## What version 14 adds (2026-12-22: a small career)

After the discussion of the old career mode (`game/career.js`, D-087) the owner chose a career where **only the
player's skill counts**: the AI teams have an identity, the player's team has no stats, dislikes or penalties.
The code is in `career.js`, a separate file loaded after the game; the game only exposes a few hooks
(`NEXT_CAREER`, `CAREER_DRAFT`, `CAREER_OVER`, `CAREER_OPEN`).

- **Two leagues of six** (Rookie, Pro). You start in the Rookie League. A season is 5 rounds (everyone in your
  league once). The other matches are decided by rating. The Rookie winner goes up, the Pro League's last goes down.
- **Elo rating** for every team (K = 32), the expected win chance and the stake of the next match are shown.
- **AI team identity**: two favourites per role, one of them its signature champion; three champions it never
  picks; a ban habit (*map bans*, *targets you*: your most-played champions of the last 8 matches, *denies
  roles*: in the second ban round, your most-played champion in a role you have not filled); AI level medium
  (Rookie teams under 1050) or hard. Some teams change a favourite between seasons.
- **Scouting** before every match: favourites, signature, never-picks, ban habit with the likely bans,
  recent drafts, head-to-head. "Scout all" shows every team.
- **Your record**: rating graph, rank, trophies, season history, your champions (games, win rate).
- In a career match the teams carry their short names (e.g. *Augurs* vs *Owls*); you are always Blue.
  "Let the AI play it" plays your match with the hard AI (it counts for the table, not for your champions).
- Saved in localStorage (`augury-place-career`); "New career" starts over. Reached from the ☰ / header
  **Career** button or the **Career** button on the draft screen.

Checked: AI teams pick from their favourites 96% of the time and their signature in 19 of 20 matches,
never a never-pick (20 career matches); a career match played through the UI records the result, the Elo
change, your champions and the opponent's draft; 3 seasons with promotion and relegation run without
errors; desktop, phone portrait and landscape. A never-pick cannot be forced on a team with the current ban
rules (at most one ban per role), so the "plays it badly" penalty is not built.

## What version 13 changes (2026-12-20: more bans)

With 30 champions (6 per role) one ban per team was too few. The draft now has **two bans per team in two
rounds**, at most one ban per role:

ban Blue, Red → picks Blue Red Red Blue Blue Red → ban Red, Blue → picks Red Blue Blue Red.

The second round comes when both teams have shown three champions, so a ban can take away what the
opponent still needs in an open role (Red bans first in round 2, since Blue had the first pick). The AI's
ban ignores roles the opponent has already filled. The draft screen shows each team's own bans and which
round it is.

Measured (hard AI drafts, 800 matches, same seeds as the old draft): picks per champion 162–351 (SD 53;
was 161–392, SD 58), win rates 41–59% (was 40–56%), Blue 49–50%. The pool stays wide and balance is
unchanged within noise.

## What version 12 changes (2026-12-20: replay speed)

The owner could not follow the battles at normal speed. The speed button now cycles **slow → normal →
fast** and remembers the choice (localStorage `augury-place-speed`). Delays between battle events:
slow ×1.9, normal ×1.3 (was ×1.0, so normal is about 30% slower than before), fast ×0.45 (as before).
Caster lines stay up ×1.5 / ×1.15 / ×0.6. Presentation only; `simulate()` is not affected.

The owner turned down the "no repeat from the same hex" proposal from v11: each ability already fires
once per stage, and a different ability lighting up on the same hex is fine.

## What version 11 changes (2026-12-20: harder conditions, a step after the attack)

The owner chose two of the fixes proposed after the geometry measurement: make the conditions harder,
and let more abilities move their caster after the hit.

**New conditions about enemy geometry** (they replace *2+ enemies in range*, and take over most uses of
*an enemy beside it*):

| Condition | Icon | Lit when |
|---|---|---|
| *an enemy in front* | ⏫ | an enemy stands on one of its two front hexes |
| *an enemy at its side* | ⇆ | an enemy stands on its left or right hex |
| *exactly one enemy beside it* | 🤺 | exactly one enemy is adjacent (a duel, not a crowd) |
| *2+ enemies beside it* | 👊 | two or more enemies are adjacent (R only, with a second condition) |
| *a clear shot* | 🏹 | an enemy 2+ hexes straight ahead on a front diagonal, nothing in between |
| *3+ enemies within 2 hexes* | 🎯 | three or more enemies within 2 hexes (R only, with a second condition) |

**A step after the attack.** 26 abilities now end with a step of their caster (`then` in the roster):
toward the nearer side edge (↤, 14 abilities) or toward the middle column (↦, 12); Bulwark and Reaper
step forward after their Q, Lens steps back after its W.
The step happens only if the hex is on the board and free. It breaks the champion's own geometry after it
acts, so the next battle needs a new arrangement. The card text says it ("…, then ↤ steps toward the
nearer side edge").

**Measured with the same scripts** (400 hard-vs-hard matches; lazy test 200 + 200):

| | v10 | v11 |
|---|---|---|
| Abilities lit at battle 1, random placement (stages 1/2/3) | 36 / 40 / 41% | **28 / 33 / 33%** |
| Abilities lit at battle 1, AI placement | 48 / 49 / 46% | 40 / 43 / 38% |
| Battles per stage | 1.76 / 2.69 / 2.98 | 1.85 / 2.88 / 2.98 |
| Extra battle started by in-battle movement | 58–70% | 62–71% |
| A team that never re-places: abilities fired in stages 2/3, share of normal | 83% / 67% | 77% / 71% |
| A team that never re-places: wins | 0% | 0% |
| Champion win rates, random drafts (1,000 matches) | 43–59% (SD 4.1) | 41–56% (SD 3.5) |
| Blue / coin side, hard vs hard (800 matches) | 47–49% | 48% / 47% |

Per condition under random placement: *a clear shot* 10–17%, *exactly one enemy beside* 39–44%,
*enemy in front* 35–37%, *enemy at its side* 34–40%, *2+ enemies beside* 41%, *3+ enemies within 2*
66% (R, always paired with a positional condition).

**Reading.**

1. **Conditions are harder:** random placement lights about a third of abilities instead of two fifths,
   close to the 25–30% target.
2. **Standing still is barely more costly.** A team that never re-places still fires about three
   quarters of its abilities. Most enemy-geometry conditions are lit *by the opponent*, who walks into
   your champions; the step after the attack moves the champion but the enemy follows.
3. **The number of battles did not fall.** More movement inside a battle (the new steps) starts new
   battles as often as the harder conditions prevent them.
4. **The AI places only about 5–10 points better than chance.** Its placement search values the battle
   result, not lit abilities, so it does not chase the new conditions on its own (for *exactly one enemy
   beside* it is below chance).

Proposed next lever (an ability cannot fire again from the hex where it fired in the previous stage):
turned down by the owner, see version 12.

## Measurement: how much geometry does the game ask for? (2026-12-20)

The owner's question: between battles the champions stay where they are and abilities keep firing, so
stages 2–3 often run to 5 battles without much thought. Is that true?

Method: a measurement hook (`window.PROBE`, `window.ONSTAGE`; no effect on play, `simulate()`
unchanged). It ran 400 matches of hard AI against hard AI (`measure/geo.js`, aggregated by
`measure/geoagg.py`). In a second test, team A moves nobody in stages 2–3 and only places returning
champions (`measure/lazy.js`, 200 matches against 200 normal ones).

| | Stage 1 | Stage 2 | Stage 3 |
|---|---|---|---|
| Battles, average | 1.76 | 2.69 | 2.98 |
| 4–5 battles | 7% | 26% | 28% |
| 5 battles | 1% | 8% | 9% |
| Extra battle started because a champion moved *during* the previous battle | 70% | 68% | 58% |
| …because only someone died | 17% | 21% | 29% |
| …because only HP changed | 13% | 12% | 12% |
| Newly lit ability whose owner itself moved | 25% | 21% | 13% |
| Champions the AI re-places | — | 60% | 73% |
| Abilities fired by champions that did not move | — | 38% | 27% |
| …already lit where they stood at the stage start | — | 25% | 17% |
| Abilities lit at battle 1, AI placement | 48% | 49% | 46% |
| Abilities lit at battle 1, **random** placement | 36% | 40% | 41% |

**Lit rate of each condition under random placement.** Two conditions are almost free:

- *2+ enemies in range*: 92–100% (13 abilities use it);
- *an enemy beside it*: 77–81% (19 abilities).

The positional ones are harder: *ally in front / behind / at its side* 26–41%, *2+ allies beside* 22–38%,
*no enemy beside* 21–24%.

**Standing still** (team A moves nobody in stages 2–3):

| | A wins | A abilities fired (stages 1/2/3) | B abilities fired | Battles per stage (1/2/3) |
|---|---|---|---|---|
| Normal (both re-place) | 50% | 4.0 / 5.9 / 6.4 | 4.0 / 5.9 / 5.7 | 1.69 / 2.79 / 2.88 |
| A never re-places | **0%** | 4.0 / 4.9 / 4.3 | 3.7 / 8.2 / 8.5 | 1.69 / 3.62 / 3.37 |

**Reading.**

1. **The conditions are too easy.** A random placement lights about 40% of abilities, and the AI's
   careful placement only 46–49%. Geometry adds only about 8 points over chance.
2. **Standing still still fires most abilities.** A team that never moves keeps 70–80% of its ability
   output, so abilities do not demand repositioning.
3. **Standing still still loses every game.** The punishment comes from the opponent's better geometry,
   not from your own abilities going dark.
4. **The extra battles are not mainly the players' doing.** Most come from movement *inside* the
   previous battle: 16 dashes, 9 pushes and 10 knock-ups in the roster, plus deaths and HP thresholds.
   In most cases the champion whose ability lights up has not moved itself (75–87%). The chain runs on
   its own, which is why it feels undemanding.

## What version 10 adds (2026-12-20: landscape phone layout)

On a phone held sideways (landscape, at most 520 px tall), the page uses one screen with no scrolling,
laid out like the PC version:

- **Champion rails at the sides**, Blue on the left and Red on the right. Each row shows:
  - portrait, name and HP bar;
  - HP as a number;
  - status icons;
  - the four letters, gold when lit, ✓ when spent and dim while locked.
  A dashed border means the champion is on the bench.
- **Tap and long-press.** Tapping a champion you can place selects it, as before. Tapping any other
  champion opens its full card, and a long press opens it for any champion. Tap again to close it.
- **The board in the middle**, as tall as the screen allows. The free space beside the board holds the
  map name and the casters on the left, and the prompt and its buttons on the right. The action queue is
  one scrolling row underneath.
- **Header in one row:** stages as numbers with the rule icon and letters, the two nexus bars, and the
  other buttons in a ☰ menu.
- **Hidden in this layout:** the map legend and the log. The casters carry the commentary, and the
  Rules button explains the terrain.
- **Draft and overlays** use compact map previews and tiles.

PC and portrait phone layouts are unchanged. The layout is CSS plus small hooks (`LAND()`, `openSheet`,
`fitLand`), so the game logic and `simulate()` are untouched.

## What version 9 adds (2026-12-20: the casters)

Two casters comment in a subtitle strip under the board (and in the log): **KIP** calls the play,
**MARLOW** explains it and coaches you while you place. The button *Casters: full / key / off* switches
them (remembered in the browser).

- **During battles** KIP calls kills (and doubles), ultimates, stuns, knock-ups, blind misses, berserk
  hits on a teammate, objectives and big hits. MARLOW explains every status the first time it appears
  in a match, broken abilities and burn/poison ticks. Then come stage results, the comeback raise and
  the match result.
- **While you place**, MARLOW gives at most one tip per turn and never repeats one: an ability of yours
  that gets broken in battle 1, a champion with nothing lit, a champion the forecast has falling, the
  exchange as it stands, and a few general tips in stage 1. Tips stay within your forecast setting:
  - forecast *off*: general tips only;
  - *plan*: tips from battle 1 only;
  - *full*: everything.
- Each stage starts with its map and rule. If the fallen are returning, MARLOW reminds you that they join
  from battle 2.
- *key* keeps the essentials: kills, R casts, stuns, broken abilities, objectives, results, the first
  sight of each status, the stage rule and the important tips.
- The casters are pure presentation. They read events and forecasts only, use `Math.random` (never the
  game's seeded rng) to vary their lines, and stay silent in headless runs, so `simulate()` output is
  unchanged (checked against version 8).

## What version 8 changes (2026-12-20: fair AI draft, 12 HP minimum, second balance pass)

- **Why the AI skipped the fire champions.** The AI drafts by how well the three maps suit a champion. The
  old score added a bonus for every terrain need (forest, water, hill) the maps met, so a champion with no
  terrain needs scored 0 and lost to anyone whose terrain was on the maps. Fire champions need fire, which
  they make themselves, not terrain, so they (and Gale, Reaper, Umbra, Anchor, Seer, Hail) were almost never
  drafted: Fang 16, Ember 21 picks in 800 matches against Thorn 648. The score is now the share of terrain
  needs met (no needs = fits every map). Picks now range 157–372 per 800 matches; the least picked are the
  champions that need hills or water (Bulwark, Gunner, Talon, Flint), which is the intended map fit.
- **Base HP is at least 12** for every champion (Dusk had 5, Wisp 6). The fragile champions got their HP
  back and pay for it with less damage, slower abilities (`spd` in `TUNE`) or a weaker basic attack (`atk`).
- Kit changes: Anchor's hook on placing also chills (−2 initiative) and Anchor Chain needs an ally at its
  side; Thorn's Hook needs an ally behind; Bulwark's Shove pushes 1 (not 2).

## What version 7 adds (2026-12-20: 30 champions, first balance pass)

- **Six champions per role (30).** New, with placeholder portraits (coloured disc + emoji, no art yet):
  **Talon** (Jungle, air: dives at the weakest and knocks it up), **Mirage** (Mid, mind: silence, berserk,
  blind), **Blaze** (Bottom, fire marksman: burns, sets hexes alight), **Nimbus** (Support, air: pushes,
  knocks up, cleanses with Tailwind).
- **Balance.** `TUNE` in `index.html` adds HP and damage (to every damaging ability) per champion on top of
  the base values; `retune({...})` tries a table in the console. A few kits changed where numbers alone did
  not move a champion: Wisp places forest instead of blinding and its Glimmer hits one enemy; Cinder sets
  the hexes in front on fire instead of burning everyone beside it; Nimbus' Cyclone knocks up one enemy;
  Bulwark's Avalanche reaches 1 hex (not 2); Anchor's Shield Bash stuns and its E became Riptide (damage +
  chill); Moss has range 2, its Root Snare poisons and Barkskin cleanses; Quartz' W and R deal damage.
- Balance is measured with **random drafts** (`simulate(n, seed, { randomDraft: true })`): the AI's own draft
  picks some champions 20 times in 800 matches and others 600 times, too few to judge.

## What version 6 adds (2026-12-20: statuses and 26 champions)

- **Statuses**, shown as icons under each champion on the board (with a big label when one lands, and a
  banner when one costs a champion its turn), and by name on its card. All end with the stage:
  🔥 burning (2 at the start of every battle; water puts it out; a burning hex sets alight whoever starts a
  battle on it or is moved onto it), ☠️ poisoned (1 per stack, 3 at most, every battle; cannot be healed),
  💫 stunned (loses its next action), 🌪️ airborne (loses its next action, melee cannot reach it until it
  lands), 🙈 blinded (its next attack misses; the ability is not spent), 😡 berserk (its next action is a
  basic attack +2 on the nearest champion, friend or foe), 🔇 silenced (its next action is a basic attack),
  ❄️ chilled (−1 initiative per stack), ⚓ rooted, 🧿 cursed, 🎯 marked. ✨ Cleanse (Oriel, Brook, Ash, Moss)
  removes them all. Items: Venom Vial (alone: hits poison), Purifying Flask (water: cleanses at battle start).
- **26 champions** (5–6 per role): the 15 plus Cinder, Gale, Reaper, Shiver, Wisp, Umbra, Quartz, Hail, Dusk,
  Ash and Moss from the earlier game (art reused, abilities redesigned for placement). Each leans on a status
  family: fire (Ember, Pyra, Cinder, Ash), poison (Viper, Thorn, Dusk, Umbra, Moss), frost (Rime, Shiver, Hail),
  air (Gale, Bulwark, Fang, Gunner), light / blind (Wisp, Lens, Quartz), mind (Seer, Umbra: berserk, silence),
  drain (Reaper). The draft tiles show each champion's status icons.

## What version 5 adds (2026-12-20, owner's four points)

- **The three maps are known before the draft.** The draft screen shows them (terrain, walls, objective,
  rule, terrain counts). Under each champion, the terrain its abilities need (🌲 E, 💧 W …), struck out when no
  map of that stage has it. The medium and hard AI draft for the maps.
- **Every ability has its own speed** (⚡ on the card). Before v5 initiative belonged to the champion, not the
  ability (Q W E R all acted at the champion's one number). Now, as a battle starts, each champion
  **declares** the best ability lit at that moment and acts at that ability's speed. If an earlier action
  breaks its condition (a push, a pull, a death), the declared ability is **broken**: the champion makes a basic
  attack instead, and the ability waits for the next battle. Fast, weak Q's exist to break slow R's.
- **The fallen return** in the next stage with half their HP, placed first, free, on their own back rows,
  and they **join at battle 2** (faded on the board until then). Survivors keep their HP.
- **Comeback through R**, not through handouts: stage 3 always offers one R item (Ultimate Core: R +4 damage or
  heal; Focus Crystal: R needs only its first condition), and stage 3 nexus losses count 60% (its stage-win
  bonus counts in full), so a lead from stages 1–2 matters while one big R can still turn a close match.
- Knobs in `CFG` (measured below): `respawn`, `late`, `lossW`, `heal`, `bounty` (team behind takes 2 items of
  4, per stage), `order` (`leader` places first, or `alt`), `speeds`.

## What version 4 adds (2026-12-19, owner's answers to the critique)

- **AI levels**, chosen at the top and remembered: easy (the old AI, which assumes the opponent's worst reply
  and so plays passively), medium (takes the best forecast), hard (the best forecast after the opponent's own
  best answer). A ranked ladder (bronze → higher tiers, harder opponents) is the natural next step.
- **Forecast by level.** Easy: every battle of the stage with its numbers, as before. Medium and hard: only
  the **plan of battle 1**: a dashed arrow from each champion to whom it will hit (team colour) or help (green),
  with the ability letter, and the order bar for battle 1. No HP numbers; the player judges the consequences.
  The letters on the gold hexes stay at every level.
- **Champions that move enemies when placed (🌀)**, few on purpose, so that keeping one for the last placement
  is a trade-off: Anchor hooks the nearest enemy within 3 one hex closer, Seer shoves the nearest enemy within 2
  one hex away, Gunner (as before) pushes every adjacent enemy away.
- **Stage bonus.** The team that lost less nexus in a stage wins it; the loser's nexus loses **5 / 5 / 10** more
  (stages 1 / 2 / 3). Still a nexus sum, as the owner preferred, but every stage has a winner.
- **Raising the stakes before stage 3.** The team behind may raise first, then the team ahead. Stage 3 then
  counts double (nexus losses and its bonus, 10 → 20). The price: the raiser places first in stage 3 and the
  other team gets 1 more AP.
- **One rule per map** (to see it in practice): Lane towers 🏰 basic attacks on towers deal double; River ♨️
  champions in water heal 3 at each battle start; Jungle 🌲 champions in forest +2 initiative; Dragon and
  Baron pits 👑 basic attacks on the monster deal double and whoever slays it wins the stage; Base 🛡️ champions
  in their own half take 1 less per hit.
- **Fairness:** with a good AI, placing *last* is the edge (the team placing first won 37–45%). Battle-1
  initiative ties now go to the team that placed first; extra AP did not help.

## The rules (version 3, 2026-12-19: conditions, terrain, deploys, items)

What changed from version 2, at the owner's request: the three-dot pivot diagrams were unreadable, every AI
setup looked the same, there were too few action points to bring melee forward, and too few champions had
anything lit. Version 2 is in git history (commit 9418ba7).

- **Draft:** unchanged (one ban each (v20: a role may be banned more than once); picks A B B A A B B A A B; 15 champions).
- **Three stages** on random small maps (19 hexes), now with **terrain**: 🌲 forest (cover: enemies more than
  1 hex away cannot target a champion standing there), 💧 water and ⛰️ hills (+1 range when standing on one).
  Stage 1: lane towers, river crossing or jungle; stage 2: Dragon pit, jungle or river; stage 3: Baron pit or
  base inhibitors. 60% of maps get one extra random terrain pair. Mirror symmetric. Q W → Q W E → Q W E R.
- **Conditions instead of pivots:** every ability names one condition in words with an icon (R: two), e.g.
  "⬆️ an ally in front", "⚔️ an enemy beside it", "🌲 forest on or next to its hex", "🔥 fire on or next to its
  hex", "🩸 itself at half HP or less", "➡️ in the enemy half". 15 conditions in all (Rules screen).
  **Several abilities may be lit at once**; the champion fires the best one (R, then E, W, Q) that is unlocked,
  unused this stage and has a target. Nothing lit: a basic attack, as before.
- **On placing (deploy):** every champion does something each time it is placed or moved, so even a weak
  placement does something: Ember sets the two hexes in front on fire, Pyra the nearest enemy's hex, Ranger lays
  snares, Thorn grows forest behind itself, Viper on its own hex, Brook floods the hexes in front (water), Lens
  raises a hill, Gunner pushes adjacent enemies away, Seer curses (+1 damage taken), Flint marks (+3 on the next
  hit), Rime slows (−2 initiative), Fang hastes allies beside it, Anchor shields them, Bulwark shields itself,
  Oriel blesses the hexes around it. Hex effects: 🔥 fire (2 at the start of each battle and when moved onto),
  🪤 snare (the first enemy there is rooted and takes 2), ✨ blessing (heals an ally 2 at battle start).
- **Movement in abilities:** dashes, pulls, pushes, swaps and now steps after acting (Claw and Hunter's Boots
  step forward; Shadowstep, Buckshot and Kickback step back).
- **Armory:** before each stage each team is offered 3 of 12 items and gives one to a champion (two at most
  each). An item is a condition plus an effect: Flame Tongue (enemy beside: hits ignite), Warhorn (ally in
  front: +2), Stoneskin (enemy beside: shield 4 each battle), Hunter's Boots (always: step toward the enemy after
  acting), Grapnel (no enemy beside: hits pull), Vampiric Edge (hurt: lifesteal half), Forest Cloak (forest: +2
  and shield 2), Tide Charm (water: +1 range, +1), Snare Kit (also lays snares when placed), Rune of Fury (2+
  allies beside: +3), Shadow Cowl (no ally beside: +3), Shock Gauntlet (enemy beside: hits push).
- **Battles** repeat **only when some champion has an ability that has newly lit up** since the last battle
  started (something moved, fell, burned, got hurt), at most 5. Each ability fires at most once per stage.
- **Action points:** 9 in stage 1, 6 in stages 2 and 3 (was 5 / 4); the team placing second gets +1. Champion
  HP ×1.4. Fairness rules unchanged (coin in stage 1, then the leader places first; battle-1 ties to the second
  placer).
- **The nexus** starts at 120 and **all three stages are always played** (it may go below zero); the higher
  nexus wins.
- **On screen:** condition chips on every ability (green = holds now); select a champion and every gold hex
  shows the letters of the abilities that would light there, plus its AP cost; hovering (or the first tap on a
  phone) shows the deploy's fire, snares or terrain and the full forecast. Terrain and hex effects are drawn on
  the board and explained under it.

## The AI

For every legal placement it applies the deploy and plays the whole stage out (all battles), scores it (damage
dealt minus taken, deaths weighted by the stages still to come, +1 per lit ability, −0.2 per AP spent, was
−0.45), then checks the opponent's best reply for its six best candidates. Items: it picks the item and holder
whose condition is most likely to hold. About 0.2 s per match headless.

## Findings

### Version 8 (hard AI, 2026-12-20)

- Random drafts, 2,000 matches on two fresh seed sets: champions **43–59%** (standard deviation 4.1, 22 of 30
  within 45–55%), with every base HP at least 12. Highest: Shiver 59% (trimmed after the run), Ash 57%,
  Reaper 57%, Bulwark 56%. Lowest: Moss 43%, Anchor 44%, Seer 44%, Umbra 45%, Thorn 45%.
- Normal play (the AI drafts for the maps), 800 matches: every champion picked 157–372 times; win rates
  40–59% (fire champions 48–53%; Flint 40% and Talon 43% on fewer games); comeback 40% (48% from under 20
  behind, 30% from 20+); first placer 47%; 6.0 deaths per match.

### Version 7: balance pass (hard AI, random drafts, 4 × 400 matches per step, about 530 games per champion)

| Step | Spread (min–max) | Standard deviation | Within 45–55% |
|---|---|---|---|
| 30 champions, no tuning | 34–73% (Wisp 73, Quartz 34) | 7.3 | 18 / 30 |
| kit changes only | 39–59% | 4.5 | 23 / 30 |
| **kit changes + `TUNE` (final, fresh seeds)** | **42–56%** | **4.0** | **23 / 30** |

- With about 530 games per champion, sampling noise alone gives a standard deviation of about 2.2, and a
  champion's rate moves 3–5 points between steps as the field around it changes; further steps chase noise.
- Still at the low end: Anchor 42%, Moss 42%, Viper 43%, Thorn 44% (tanks and a fragile assassin). At the top:
  Bulwark 56%, Shiver 56%, Ember 55%, Flint 55%.
- In normal play (the hard AI drafts for the maps, 400 matches): comeback 42% (50% / 33%), first placer 49%,
  7.1 deaths, 11 burn and poison damage and 6.7 lost actions per match. Champions 29–60% there, but the AI
  rarely drafts some of them (the fire champions Ember 29%, Blaze 35%, Pyra 36%, and Fang 35%), so those rates
  rest on few games; worth checking why the AI's draft passes them by.
- Control is what the numbers say is strongest: with damage and HP equal, champions that blind, knock up,
  berserk or silence won 55–73% before tuning; tanks that only absorb damage won 38–44%.

### Version 6 (hard AI against hard AI, 400 matches, seed 11)

- Statuses per match: poison 5.3, root 4.5, blind 4.0, stun 2.2, chill 1.7 (plus deploys), air 1.0,
  burn 0.9 (plus burning hexes), silence 0.7, berserk 0.2; burn and poison deal 13.8 damage per match;
  6.9 actions per match are lost or turned into a basic attack by a status.
- Team behind after stage 2 still wins 35% (47% from under 20, 24% from 20+); placing first 51%; deaths 5.5
  per match (7.1 in v5: poison blocks healing but more turns are lost); margin 36.
- **Champions 39–68%, not balanced yet** (Wisp 68%, Ember 67%; Shiver 39%, Viper 40%, Quartz 41%). The owner
  asked for the roster first and balance after.

### Version 5 (hard AI against hard AI, 200 matches per variant, 400 for the defaults; seed 11)

"Comeback" = the team behind after stage 2 still wins; split by the size of its deficit.

| Variant | Comeback | lead < 20 | lead ≥ 20 | Placing first (stage 1) |
|---|---|---|---|---|
| v4 rules (no return, no speeds) | 30% | 54% | 16% | 46% |
| return at stage start, half HP, team behind takes 2 items | 66% | | | 36% |
| return at stage start, no extra items | 57% | 54% | 59% | 44% |
| return at battle 2 | 51% | 57% | 43% | 50% |
| return at battle 2, stage 3 losses × 0.6 | 45% | 57% | 32% | 52% |
| + team behind takes 2 items in stage 3 | 52% | 65% | 38% | 55% |
| **defaults (400 matches)** | **41%** | **53%** | **29%** | **49%** |

- A full team returning at stage start makes stage 3 (everyone back, R unlocked, about 110–130 nexus lost)
  outweigh everything before it: a 20+ lead was lost more often than not. Returning at **battle 2** costs the
  fallen side one battle, and weighting stage 3 losses at 60% keeps it decisive without erasing stages 1–2.
  Healing survivors, 30–40% return HP and alternating placement order were tried; none fixed the lead size
  problem on its own. Extra items for the team behind swing close matches too hard (65% for leads under 20).
- **Speeds:** declared abilities broken by an earlier action 0.8 / 1.2 / 1.7 per stage; R 2.9 per match.
- Raising: 62% of matches, the raiser wins 49%. Monster slain in 82% of monster stages, deciding 19%.
- Champions 39–59% (Lens 39%, Bulwark 42%, Ranger 43%; Pyra 59%, Flint 58%): needs a balance pass.
  Deaths 7.1 per match (1.0 / 2.5 / 3.5), margin 35. A hard-AI match takes about 0.46 s headless.

### Version 4 (hard AI against hard AI, 200–400 matches)

| | v3 rules, hard AI | + stage bonus 5 / 5 / 10 + raising |
|---|---|---|
| Team behind after stage 2 still wins | 25% | 32–41% |
| Average final margin (nexus points) | 26 | 50 |

- **Raising:** the AI raises when more of its HP is standing (behind: 5% more; ahead: 20% more). It raised
  in about 70% of matches, mostly the team ahead (85%), and the raiser won 57–65%. The first heuristic
  (the team behind always raises) was a bad bet: raisers won 10%, because the team behind is usually the one
  with fewer champions left. So raising is a real decision: it pays only when the board, not the score, favours you.
- **The hunt** rule makes the monsters matter: slain in about 55% of monster stages (before: rarely), and the
  slay overturns the damage result in about 10%.
- **Placing first in stage 1** wins 44–51% with ties to the first placer (37–45% before).
- Champions 42–61% (Flint 61%, Ranger 42%) after Thorn −2 HP and Bulwark +1 damage on Q and W; deaths 4.3 per
  match. A hard-AI match takes about 0.35 s headless.

### Version 3 (conditions, terrain, deploys, items; AI vs AI, 400 matches)

Measured with the owner's three questions in mind.

**Do the champions come forward? (action points.)** Stage 1, depth 0 = own back row, 2 = the middle row:

| | v2 (5 / 4 AP) | v3 at 5 / 4 AP | v3 at 9 / 6 AP (chosen) | v3 at 12 / 8 AP |
|---|---|---|---|---|
| Melee depth | 1.18 | 1.10 | 1.54 | 1.35 |
| Ranged depth | 0.74 | 0.85 | 1.22 | 1.21 |
| Melee touching an enemy at the battle | 46% | 57% | 73% | 69% |
| AP left unspent | 2.2 | 1.8 | 3.5 | 5.9 |

More than 9 AP changes nothing: the board is only 5 rows deep, and both teams now meet in the middle.

**Does almost everyone have something lit?** At the start of each stage's first battle, 82% of champions
have at least one unlocked ability lit (1.35 on average). The hardest conditions are the ones meant for later
battles: "a wounded enemy in range" (9%), "in the enemy half" (18%); terrain conditions are met 37–62% of
the time after making them "on or next to".

| | Stage 1 (Q W) | Stage 2 (Q W E) | Stage 3 (Q W E R) |
|---|---|---|---|
| Battles (average) | 1.72 | 2.83 | 1.94 |
| Nexus lost (both teams) | 56 | 75 | 42 |
| Champions fallen | 0.7 | 2.6 | 1.8 |
| Q / W / E / R fired | 3.8 / 5.3 / – / – | 3.7 / 4.4 / 3.8 / – | 1.1 / 1.7 / 1.9 / 1.6 |
| Basic attacks | 5.1 | 6.5 | 1.6 |
| Item effects used | 1.7 | 4.3 | 3.0 |
| Hazard hits (fire, snares) | 2.6 | 1.5 | 0.8 |

- Abilities now outnumber basic attacks in every stage (v2: basic attacks were the most common action), and R
  fires 1.6 times per match (v2: 0.5).
- Sides 49%, the team that places first in stage 1 wins 54% (v2: 52%, an edge of a few points remains; extra
  AP for the second placer did not change it). Margin 34 of 120.
- Champions 44–56% (Flint and Seer 56%, Ranger 44%). Items 39–57% except Shock Gauntlet (28%, small sample:
  pushing the enemy away breaks the melee contact it was bought for) and Flame Tongue (39%).
- Fights are bloody: 5.1 of 10 champions fall per match, mostly in stage 2. HP was raised ×1.4 for that; more
  may be needed if the owner wants more champions alive for stage 3.

### Skill depth (2026-12-19; AI levels against each other, 200 matches per pair, sides swapped)

Five players, from weakest to strongest:

- **Random:** any legal hex.
- **Letters:** reads only the lit letters and maximises its own lit abilities, never looks at the forecast numbers.
- **Old AI:** the AI in the game until now, which looks at the opponent's worst reply.
- **Forecast:** takes the hex with the best forecast number, which is what a player hovering every hex does.
- **Forecast + reply:** forecast's six best hexes, each judged after the opponent's own best forecast answer.

| Winner | vs Random | vs Letters | vs Old AI | vs Forecast |
|---|---|---|---|---|
| Letters | 89% | – | – | – |
| Old AI | 97% | 73% | – | – |
| Forecast | 100% | 94% | 68% | – |
| Forecast + reply | – | 97% | 85% | 62% |

- **The game has depth:** each step up the ladder wins clearly, and the gaps are large (Random 0% → Forecast
  100%; Forecast + reply still beats Forecast 62%, margin +13).
- **The forecast does most of the work.** Reading the letters alone loses 94% of matches to a player who
  hovers every hex and takes the best number. A human with the forecast on plays at least at the Forecast
  level for free; skill above that comes only from anticipating the answer (62%).
- **The old AI was weak:** assuming the opponent's worst reply made it passive (it rarely moved in stages
  2-3); the plain forecast player beat it 68%. Not changed yet (the owner asked for the measurement only).
  Old AI vs itself: 49%, so the harness is fair.

### Version 2 (repeated battles, pivots; AI vs AI, 1,000 matches; superseded)

| | Stage 1 (Q W) | Stage 2 (Q W E) | Stage 3 (Q W E R) |
|---|---|---|---|
| Battles (average) | 1.19 | 1.73 | 1.55 |
| Stages with 2+ battles | 18% | 61% | 48% |
| Nexus lost (both teams) | 32.8 | 39.7 | 29.8 |
| Champions fallen | 0.5 | 1.9 | 1.5 |
| Q / W / E / R fired | 1.6 / 2.6 / – / – | 1.4 / 2.0 / 3.2 / – | 0.9 / 1.4 / 2.2 / 0.5 |
| Basic attacks | 5.2 | 4.2 | 2.3 |

- **Repeated battles happen only through movement**, as intended: in stage 1 (few movers lit) one stage in
  five has a second battle; in stage 2 three in five; a third battle is rare (up to 5 seen).
- **Sides 52%**, average margin 15 nexus points. Placing first turned out to be an edge (the team placing first
  in two of three stages won 61–63%); fixed by a coin in stage 1, the leader placing first afterwards, +1 AP
  for the team placing second, and battle-1 initiative ties to the team placing second. Tried and dropped:
  snake placement order (61%), the trailing team placing first (fair, but the average margin doubled).
- **Champion win rates 45–56%** (Flint 56%, Gunner 45%) with no extra tuning after the redesign.
- Basic attacks are now the most common action: with one lit ability per champion and one use per stage, many
  champions have nothing new to fire. R fires about once every two matches (both pivot hexes filled).
- Objectives are still minor (about 0.7 hits per stage in stages 2 and 3).

### Version 1 (one battle per stage, Q → Q W → Q W R; 1,000 matches)

Blue 53%, deaths by stage 0.1 / 1.1 / 1.5, champions 38–59%, objectives barely used.

## Open questions for the owner

1. ~~One battle per stage, or two?~~ Answered by the owner: battles repeat while anyone has a lit, unused
   ability (version 2).
2. Placing in the open, one at a time (now), or hidden and simultaneous?
3. Should the forecast stay, become an easy-mode aid, or go?
4. How should objectives earn their place (see above)?
5. ~~Ability progression?~~ Now Q W → Q W E → Q W E R, as first proposed.
6. ~~Basic attacks dominate?~~ The owner: keep the basic attack, but light abilities more often (version 3).
7. ~~Pivot marks on the board?~~ Replaced by worded conditions and lit letters on the hexes (version 3).
8. Items: one per stage from three is the current pace. More items, a gold economy, or upgrades?
9. ~~Fewer deaths so all five champions matter in stage 3?~~ The fallen return (version 5).
