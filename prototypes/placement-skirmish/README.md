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

## The rules (version 2, 2026-12-17: repeated battles, one lit ability at a time)

- **Draft:** each team bans one champion (never two from the same role), then picks one per role in the
  order A B B A A B B A A B. 15 champions, three per role.
- **Three stages**, each on a random small piece of the map: a 19-hex board (radius 2, like Neuroshima's).
  Stage 1 is a lane, an open field or the jungle; stage 2 the Dragon pit, the jungle or a lane; stage 3 the
  Baron pit or the base inhibitors. 60% of maps get an extra random pair of walls. Every map is mirror
  symmetric.
- **Four abilities, unlocked as the owner first proposed:** stage 1 Q and W, stage 2 adds E, stage 3 adds R.
- **One position lights one ability at most.** Each champion looks at *two* hexes beside it (its pivot, read
  toward the enemy; e.g. front left and front right, both sides, both behind, or a diagonal pair). An ally only
  on the first lights Q, only on the second W, on both R, on neither but somewhere else beside it E. So a
  champion that stands still never lights a second ability.
- **Placing:** the teams take turns, one champion at a time, everything in the open (Neuroshima-style).
  - Stage 1 (5 action points): place every champion from the bench; a hex costs its depth (your back row free,
    the enemy back row 4).
  - Stages 2 and 3 (4 AP): your champions start where the last battle left them (moved aside if a new wall or
    objective is there); move each at most once, paying the distance, then press Done.
  - Who places first: in stage 1 a coin; in stages 2 and 3 the team that is **ahead** places first and the team
    behind answers. The team placing second gets 1 more AP.
  - If a team runs out of AP with champions still on the bench, its cheapest free hexes become free.
- **Battles** (no dice at all): every champion acts once per battle, highest initiative first. It fires the
  ability its pivot lights if that ability is unlocked, has not fired yet *this stage* and has a target;
  otherwise it makes a basic attack (on an enemy objective beside it, +1, if there is one, else on the nearest
  enemy in range). **Another battle follows while any champion has a lit, unused ability with a target** (at
  most 5). Since a position lights one ability and each fires once per stage, a new battle only happens when
  the last one moved someone: a pull, a push, a dash, a swap, or a death that empties a pivot hex. That is
  where combos come from.
  - Initiative ties alternate battle by battle; the team that placed second wins them in battle 1.
  - Effects: damage, splash, pierce, push (into a wall or a unit: crushed, +2), pull, dash, stun (loses its
    next action), root (cannot be moved), shield, heal, swap. Objectives act each battle at their own
    initiative: towers first (hit the weakest enemy beside them), Dragon and Baron last (hit everyone beside
    them).
- **The nexus** (80 each) loses the HP its champions lose, 4 more per death (a fallen champion is out for the
  rest of the match), 6 for a fallen tower, 10 for an inhibitor; slaying the Dragon (6) or Baron (10) takes
  points off the *enemy* nexus and heals the slayer's team. After stage 3 the higher nexus wins.
- **On screen:** each card shows the pivot diagram per ability (gold = an ally needed there, red ring = must be
  empty), the lit ability glows, a ✓ marks one already fired this stage; over each champion the letter its
  position lights ("(E)" = lit but not unlocked yet). Battles are announced ("BATTLE 2: something moved") and
  separated in the order bar.
- **Forecast** (on by default): the whole stage's battles as the board stands, shown on the champions (−5,
  +3, ✖ = falls) and as the order of play; it updates while you hover a hex with a champion selected.

## The AI

For every legal placement it plays the whole stage out (all its battles) and scores it (damage dealt minus
taken, deaths weighted by the stages still to come, a small bonus for lit pivots, minus AP spent), then checks
the opponent's best reply for its six best candidates. In stages 2 and 3 it only moves a champion when that is
clearly worth it. A whole match takes about 30 ms headless.

## Findings

### Version 2 (repeated battles, pivots; AI vs AI, 1,000 matches)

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
6. Basic attacks dominate (one lit ability, once per stage). Should a champion with nothing lit do less (no
   basic attack after battle 1), so that only abilities extend the fight?
7. Should the pivot pairs be printed on the board as well (two small marks on the hexes each champion watches)?
