# Placement Skirmish (prototype)

> **Status: in progress** — first playable 2026-12-17. A separate, much simpler take on the game; the main game
> (`game/`) is untouched.

## Hypothesis

The main game works but is complicated: an opening, one move per turn, a pulse after every move, maneuvers,
reflexes, combos. The owner's idea (2026-12-17): keep the draft, drop the opening and drop moving. Instead,
**three placement puzzles** on three small pieces of the map, in the spirit of Neuroshima Hex. Each stage
both teams only *place* their champions; then one chain of abilities resolves. If that is enough, the game is
much easier to learn and every decision is a visible, deliberate one.

## How to run

Open `index.html` in a browser (it loads the champion art from `../../game/art/`). No server, no install.
"New: play vs AI" (you are Blue) or "Watch AI vs AI". In the browser console, `simulate(n, seed)` plays `n`
AI-vs-AI matches without the screen and returns the statistics.

## The rules

- **Draft:** each team bans one champion (never two from the same role), then picks one per role in the
  order A B B A A B B A A B. 15 champions, three per role.
- **Three stages**, each on a random small piece of the map: a 19-hex board (radius 2, like Neuroshima's).
  Stage 1 is a lane, an open field or the jungle; stage 2 the Dragon pit, the jungle or a lane; stage 3 the
  Baron pit or the base inhibitors. 60% of maps get an extra random pair of walls. Every map is mirror
  symmetric.
- **Abilities unlock one per stage:** stage 1 Q, stage 2 Q and W, stage 3 Q, W and R. (The owner suggested Q W,
  then Q W E, then Q W E R and suspected four was too many; three abilities, one more per stage, keeps the same
  progression with R as the finale.)
- **Placing:** the teams take turns, one champion at a time, everything in the open (Neuroshima-style).
  - Stage 1 (5 action points): place every champion from the bench; a hex costs its depth (your back row free,
    the enemy back row 4).
  - Stages 2 and 3 (4 AP): your champions start where the last battle left them (moved aside if a new wall or
    objective is there); move each at most once, paying the distance, then press Done.
  - Teams alternate who places first (Blue in stages 1 and 3, Red in stage 2). If a team runs out of AP with
    champions still on the bench, its cheapest free hexes become free.
- **The battle** (no dice at all): every champion acts once, highest initiative first (ties: the team that
  placed first). It fires the hardest *unlocked* ability whose pattern is complete (allies in given hexes around
  it, read toward the enemy) and that has a target; otherwise it makes a basic attack: on an enemy objective
  beside it (+1) if there is one, else on the nearest enemy in range. Effects: damage, splash, pierce, push
  (into a wall or a unit: crushed, +2), pull, dash, stun (loses its action if it has not acted yet), root
  (cannot be moved), shield, heal, swap. Objectives act at their own initiative: towers first (hit the weakest
  enemy beside them), Dragon and Baron last (hit everyone beside them).
- **The nexus** (60 each) loses the HP its champions lose, 4 more per death (a fallen champion is out for the
  rest of the match), 6 for a fallen tower, 10 for an inhibitor; slaying the Dragon (6) or Baron (10) takes
  points off the *enemy* nexus and heals the slayer's team. After stage 3 the higher nexus wins.
- **Forecast** (on by default, button at the top): the battle as the board stands, shown on the champions (−5,
  +3, ✖ = falls) and as the order of play under the board; it updates while you hover a hex with a champion
  selected. Turn it off for the pure puzzle.

## The AI

For every legal placement it plays the battle out and scores it (damage dealt minus taken, deaths weighted by
the stages still to come, a small bonus for lit patterns, minus AP spent), then checks the opponent's best reply
for its six best candidates. In stages 2 and 3 it only moves a champion when that is clearly worth it. A whole
match takes about 25 ms headless.

## Findings (AI vs AI, 1,000 matches)

| | Stage 1 | Stage 2 | Stage 3 |
|---|---|---|---|
| Nexus lost (both teams) | 20.9 | 31.5 | 30.9 |
| Champions fallen | 0.1 | 1.1 | 1.5 |
| Q / W / R fired | 5.7 / – / – | 2.3 / 4.2 / – | 1.5 / 2.3 / 1.5 |
| Basic attacks | 1.4 | 0.9 | 0.9 |
| Objective hits | 0 | 0.14 | 0.24 |

- Blue wins 53% (alternating who places first works); the average margin is 17 nexus points.
- **Kills arrive in stage 2, as intended:** almost nobody falls in stage 1, about one champion in stage 2, one
  or two in stage 3 (2.7 per match).
- About 7 of the 10 champions act in each battle; the rest have nobody in range, which is part of the puzzle.
- Champion win rates 38–59% after one balancing round (Thorn 59%, Brook 38%).
- **Objectives barely matter yet:** the AI rarely gives up a champion's attack to hit a tower or the Dragon.
  Lowering their HP (tower 8, inhibitor 10, Dragon 9, Baron 12) helped little. Candidates: objectives that
  carry their damage across stages, or that also score at the end of a stage for whoever stands beside them.

## Open questions for the owner

1. One battle per stage, or two (a second resolution with the same placement, so pushes and pulls set up a
   second chain)?
2. Placing in the open, one at a time (now), or hidden and simultaneous?
3. Should the forecast stay, become an easy-mode aid, or go?
4. How should objectives earn their place (see above)?
5. Is three abilities, one more per stage, the right progression, or should stage 1 start with Q and W as in
   your first idea?
