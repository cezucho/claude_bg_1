// ═════════════ Tutorial (prototype, D-109) ═════════════
// "First steps": three short lessons on fixed boards, each with one goal, then a guided first match against the easy AI.
// The battles are deterministic, so a lesson checks its goal on the real battle result, explains a failure from the
// placement (what was lit, what was not), and can find a solution itself (all placements tried) for "Hint" and "Show me".
// KIP and MARLOW, the casters, are the coaches. Optional: offered once at the first visit, always in the menu.
// Loaded after index.html's script and career.js: uses their globals (G, UI, DEF, newMatch, setupStage, battle, act, ...).
(() => {
  const KEY = 'augury-place-tut';
  // ── the lessons. Positions are axial [q, r]; Blue's back row is r = -2, Red's r = 2. ──
  const LESSONS = [
    { id: 'cond', title: 'Conditions light abilities', ap: 4,
      map: { name: 'Training yard', t: 'Two straw dummies. They never fight back.' },
      mine: ['flint', 'brook'], pre: [{ id: 'moss', team: 'B', pos: [0, 2], dummy: true }, { id: 'anchor', team: 'B', pos: [1, 1], dummy: true }],
      goal: { fire: [['A', 'flint', 'q']] },
      intro: [['k', 'Welcome to the yard! Every ability has a <b>condition</b>, the chip on its card. When the condition holds as a battle starts, the ability is <b>lit</b> and fires.'],
        ['m', '<b>Flint\'s Q</b> (Headshot) needs <b>an ally at its side</b>: a friend on the hex to its left or right. Brook happens to need the same.']],
      task: 'Place Flint and Brook so that <b>Flint\'s Q fires</b>. Select a champion on the left: the letters on the hexes show what would light there. Placing costs AP: the number on the hex (how far forward). You have 4.',
      learn: 'A condition is about where a champion stands, and who stands next to it. Lit letters on the hexes show it before you commit.' },
    { id: 'chain', title: 'One battle leads to the next', ap: 4,
      map: { name: 'Training yard', t: 'Two dummies and your Brook, already placed.' },
      mine: ['ember'], pre: [{ id: 'brook', team: 'A', pos: [1, -1] }, { id: 'moss', team: 'B', pos: [-1, 1], dummy: true }, { id: 'anchor', team: 'B', pos: [-2, 0], dummy: true }], goal: { fire: [['A', 'ember', 'q'], ['A', 'ember', 'w']], seq: true },
      intro: [['k', 'A stage is not one battle. Each ability fires <b>once per stage</b>, and a new battle starts only when an ability that has not fired yet <b>newly lights up</b>.'],
        ['m', '<b>Ember\'s Q</b> needs <b>an enemy at its side</b>, and after the hit Ember <b>steps toward the middle</b> (↦). <b>Ember\'s W</b> needs <b>an ally behind</b>. Step into the right place and W lights up for battle 2.']],
      task: 'Place Ember so that it fires <b>both Q and W</b> this stage: Q in battle 1, then the step, then W in battle 2. The forecast under the board shows every battle.',
      learn: 'Movement inside a battle (steps, pushes, dashes, deaths) changes the conditions, and every newly lit ability starts another battle. Plan the second battle when you place.' },
    { id: 'speed', title: 'Speed: break their ability', ap: 4,
      map: { name: 'Training yard', t: 'A real opponent this time: Red\'s Gunner.' },
      mine: ['nimbus'], pre: [{ id: 'moss', team: 'A', pos: [2, 0] }, { id: 'gunner', team: 'B', pos: [1, 1] }, { id: 'quartz', team: 'B', pos: [-2, 2], dummy: true }], goal: { broken: [['B', 'gunner', 'q']] },
      intro: [['k', 'Each ability has a <b>speed</b> (⚡ on the card). As a battle starts, every champion picks the ability it will use, and the faster ones act first.'],
        ['m', 'Red\'s <b>Gunner</b> wants its Q (⚡4): it needs <b>an enemy in front</b>, your Moss. If someone faster moves Gunner away first, Gunner\'s Q is <b>broken</b>: just a basic attack. <b>Nimbus\'s Q</b> is ⚡6, needs <b>an ally in front</b>, and pushes the nearest enemy 1 hex.']],
      task: 'Place Nimbus so that its fast Q pushes Gunner away from Moss and <b>breaks Gunner\'s Q</b>.',
      learn: 'Speed decides who shapes the board. A fast push or pull can break a slow enemy ability before it fires: the forecast shows a broken ability as a crossed-out letter.' },
  ];
  const GUIDED = { id: 'match', title: 'A guided first match', learn: 'A whole match: draft, items, three stages, raising the stakes.' };

  let ST = { done: [], seen: false };
  try { ST = Object.assign(ST, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
  const saveST = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { } };
  const markDone = id => { if (!ST.done.includes(id)) ST.done.push(id); ST.seen = true; saveST(); };

  // ── a lesson's state: the stage-1 machinery of index.html on a fixed board ──
  function build(L) {
    G.tut = { L, i: LESSONS.indexOf(L), tries: (G.tut && G.tut.L === L ? G.tut.tries : 0) };
    G.level = { A: 'easy', B: 'easy' }; G.coin = 'A'; G.humans = ['A']; G.mode = 'play';
    G.maps = [{ id: 'tut', rule: 'training', name: L.map.name, t: L.map.t, objs: [], walls: L.map.walls || [], terr: (L.map.terr || []).map(([h, t]) => [K(h), t]) }];
    G.units = [];
    for (const id of L.mine) G.units.push(unit('A', id, null));
    for (const p of L.pre) G.units.push(unit(p.team, p.id, p.pos, p.dummy));
  }
  function unit(team, id, pos, dummy) { const d = DEF[id], hp = dummy ? 40 : Math.round(d.hp * CFG.hp);
    return { id: G.units.length, team, def: d, hp, maxHp: hp, pos: pos ? [...pos] : null, dead: false, items: [], st: {}, dummy: !!dummy }; }
  window.TUT_SETUP = () => { const L = G.tut.L; G.ap = { A: L.ap, B: 0 }; G.first = G.turn = 'A'; };
  // the goal, read from the battle events
  function reached(L, ev) {
    const who = (team, id) => G.units.find(u => u.team === team && u.def.id === id);
    const fired = ([t, id, k]) => { const u = who(t, id); return ev.some(e => e.actor === u.id && e.k === k); };
    const broke = ([t, id, k]) => { const u = who(t, id); return ev.some(e => e.actor === u.id && e.broken === k); };
    if (L.goal.seq) {   // the listed abilities fire in this order, each in a later battle than the one before
      const at = ([t, id, k]) => { const u = who(t, id); let n = 0; for (const e of ev) { if (e.k === 'battle') n = e.n; else if (e.actor === u.id && e.k === k) return n; } return 0; };
      const ns = L.goal.fire.map(at); return ns.every((n, j) => n > 0 && (j === 0 || n > ns[j - 1])); }
    return (L.goal.fire || []).every(fired) && (L.goal.broken || []).every(broke);
  }
  // all placements of the lesson's champions within its AP, each played out: the solutions (for Hint and Show me)
  function solve(L) {
    const keepG = G, keepH = HEADLESS; HEADLESS = true;
    try { newMatch('play', 1); build(L); setupStage(0);
      const mine = G.units.filter(u => u.team === 'A' && !u.pos), free = () => HEXES.filter(h => !occupied(h)), out = { n: 0, ok: [] };
      const rec = (i, ap) => { if (i === mine.length) { out.n++; const r = battle(stateOf(), true); if (reached(L, r.ev)) out.ok.push(mine.map(u => [...u.pos])); return; }
        const u = mine[i];
        for (const h of free()) { const c = depth('A', h); if (c > ap) continue;
          const save = { pos: G.units.map(x => x.pos), st: G.units.map(x => x.st), terrain: G.terrain, hexFx: G.hexFx };
          G.terrain = new Map(G.terrain); G.hexFx = new Map(G.hexFx); placeUnit(u, h, false);
          rec(i + 1, ap - c);
          G.units.forEach((x, j) => { x.pos = save.pos[j]; x.st = save.st[j]; }); G.terrain = save.terrain; G.hexFx = save.hexFx; } };
      rec(0, L.ap); return out; }
    finally { HEADLESS = keepH; G = keepG; }
  }
  const SOL = new Map(); const solution = L => { if (!SOL.has(L.id)) SOL.set(L.id, solve(L)); return SOL.get(L.id); };

  function start(i, demo) {
    const L = LESSONS[i]; closeMenu(); clearTimeout(UI.timer); UI.anim = null;
    newMatch('play', 1); clearTimeout(UI.timer); build(L); UI.fc = true; UI.sel = null; UI.hover = null; UI.closed = false;
    G.tut.hint = null; G.tut.demo = !!demo;
    window.ONBATTLE = () => { if (G.tut) G.tut.pre = G.units.map(u => ({ id: u.def.id, team: u.team, pos: u.pos && [...u.pos], lit: u.pos ? litKeys(u, boardWorld(), STAGE_K[0]) : [] })); };
    setupStage(0);
    coach(L.intro.map(([v, t]) => line(v, t)).join('') + line('k', `<b>Your task:</b> ${L.task}`), [['Hint', () => hint()], ['Show me', () => showMe()], ['Lessons', () => openMenu()]], `Lesson ${i + 1} of ${LESSONS.length} · ${L.title}`);
    if (demo) { coach(line('m', 'Watch: here is one placement that works.'), [], `Lesson ${i + 1} · ${L.title}`);
      const mine = G.units.filter(u => u.team === 'A' && !u.pos); let k = 0;
      const nextPlace = () => { if (!G.tut || k >= mine.length) return; const u = mine[k], h = demo[k]; k++; UI.sel = u.id; render(); setTimeout(() => { act('A', u, h); if (k < mine.length) setTimeout(nextPlace, 900); }, 700); };
      setTimeout(nextPlace, 900); }
  }
  function hint() {
    const L = G.tut.L, s = solution(L); if (!s.ok.length) return;
    const sol = s.ok[Math.floor(s.ok.length / 2)];
    G.tut.hint = sol.map((h, j) => ({ h, name: DEF[L.mine[j]].name }));
    coach(line('m', `Try the glowing hex${sol.length > 1 ? 'es' : ''}: ${G.tut.hint.map(x => `<b>${x.name}</b>`).join(' and ')}. ${s.ok.length > 1 ? `(${s.ok.length} of the ${s.n} possible placements work.)` : ''}`) + line('k', `<b>Your task:</b> ${L.task}`), [['Show me', () => showMe()], ['Lessons', () => openMenu()]], `Lesson ${G.tut.i + 1} · ${L.title}`);
    render();
  }
  function showMe() { const i = G.tut.i, s = solution(LESSONS[i]); if (s.ok.length) start(i, s.ok[Math.floor(s.ok.length / 2)]); }

  // what went wrong, from the placement at the start of battle 1
  function why(L) {
    const pre = G.tut.pre || [], ev = G.res.ev, get = (t, id) => pre.find(p => p.team === t && p.id === id), u = (t, id) => G.units.find(x => x.team === t && x.def.id === id);
    const msgs = [];
    for (const [t, id, k] of L.goal.fire || []) { const p = get(t, id), a = DEF[id].ab[k], fired = ev.some(e => e.actor === u(t, id).id && e.k === k);
      if (fired) continue;
      if (!p.lit.includes(k)) msgs.push(`${DEF[id].name}'s ${k.toUpperCase()} was <b>not lit</b> when the battles began: it needs <b>${condWords(a.cond)}</b>.${k === 'w' && id === 'ember' ? ' That can also become true in battle 2, after Ember\'s step: where does Ember land?' : ''}`);
      else if (ev.some(e => e.actor === u(t, id).id && e.broken === k)) msgs.push(`${DEF[id].name}'s ${k.toUpperCase()} was lit, but a faster champion changed the board before its turn: it was <b>broken</b>.`);
      else msgs.push(`${DEF[id].name}'s ${k.toUpperCase()} was lit but had <b>no target in range</b> (◎ ${DEF[id].rng}), or another ability went first.`); }
    for (const [t, id, k] of L.goal.broken || []) { const g = u(t, id), d = ev.find(e => e.actor === g.id && e.k === k);
      if (d) msgs.push(`${DEF[id].name} fired its ${k.toUpperCase()}: nothing faster moved it first. Nimbus's Q needs <b>${condWords(DEF.nimbus.ab.q.cond)}</b>, then it pushes the <b>nearest</b> enemy.`);
      else msgs.push(`${DEF[id].name}'s ${k.toUpperCase()} never fired, but it was not broken either: it was not lit, so there was nothing to break. Keep Moss where it is and push Gunner away.`); }
    return msgs.join(' ') || 'Close! Look at the forecast under the board before your last placement.';
  }
  const condWords = c => [].concat(c).map(x => COND[x].t).join(' and ');

  window.TUT_END = () => {
    const L = G.tut.L, ok = reached(L, G.res.ev), i = G.tut.i; G.tut.tries++;
    if (ok) { markDone(L.id);
      const next = LESSONS[i + 1] ? [`Next: ${LESSONS[i + 1].title}`, () => start(i + 1)] : [`Next: ${GUIDED.title}`, () => guided()];
      coach(line('k', `<b>Done!</b> ${G.tut.demo ? 'That is how it works.' : 'Well placed.'}`) + line('m', L.learn), [next, ['Again', () => start(i)], ['Lessons', () => openMenu()]], `✓ Lesson ${i + 1} · ${L.title}`, true); }
    else coach(line('k', '<b>Not yet.</b>') + line('m', why(L)), [['Try again', () => start(i)], ['Hint', () => { start(i); hint(); }], ['Show me', () => showMe()]], `Lesson ${i + 1} · ${L.title}`);
  };

  // ── the guided first match: the real game against the easy AI, with a coach note the first time each phase comes up ──
  const TIPS = [
    ['ban1', () => G.phase === 'draft' && draftTurn()[1] === 'ban' && G.draft.i < 2, 'The draft begins with <b>bans</b>: each team removes one champion. The three maps of the match are known (top), and under each champion you see the terrain its abilities need. Hover or tap a champion for its abilities.'],
    ['pick', () => G.phase === 'draft' && draftTurn()[1] === 'pick', 'Now <b>pick one champion per role</b> (Top, Jungle, Mid, Bottom, Support), taking turns. Look for conditions that work together: an <i>ally at its side</i> champion likes a partner beside it.'],
    ['ban2', () => G.phase === 'draft' && draftTurn()[1] === 'ban' && G.draft.i >= 2, '<b>Second ban round</b>: you have seen three of their champions. Ban what they still need in a role they have not filled.'],
    ['armory', () => G.phase === 'armory', 'The <b>armory</b>: before each stage you get one item. An item has a condition and an effect, like an ability. Give it to a champion whose position will meet its condition.'],
    ['place1', () => G.phase === 'place' && G.stage === 0, '<b>Stage 1</b>: place all five from your bench, taking turns with Red. The number on a hex is its AP cost (further forward costs more). Select a champion: the <b>letters on the hexes</b> show which abilities would light there. On easy, the forecast shows every battle.'],
    ['battle', () => G.phase === 'battle', 'The <b>battles</b> play by themselves. Faster abilities (⚡) act first. A new battle starts while some ability that has not fired yet lights up. Use the speed button if it goes too fast.'],
    ['end1', () => G.phase === 'stageEnd' && G.stage === 0, 'A stage is over. Your <b>nexus</b> loses the HP your champions lost, more for each death, and the stage loser loses a bonus on top. After stage 3 the higher nexus wins.'],
    ['place2', () => G.phase === 'place' && G.stage === 1, '<b>Stage 2</b>: champions keep their places. Each may <b>move once</b> (cost: distance). The fallen come back with half HP on your back rows and join at battle 2. E unlocks.'],
    ['raise', () => G.phase === 'raise', '<b>Raise the stakes?</b> Stage 3 would count double. The raiser places first and the other team gets 1 more AP: raise when your board is strong.'],
    ['place3', () => G.phase === 'place' && G.stage === 2, '<b>Stage 3</b>: R unlocks. An R needs <b>two conditions</b> at once, so it takes a plan.'],
    ['over', () => G.phase === 'over', 'That is a whole match! Next: play against the medium or hard AI (☰ menu), or start a <b>Career</b> against teams with their own favourite champions.'],
  ];
  function guided() { closeMenu(); clearTimeout(UI.timer); UI.level = 'easy'; UI.fc = true; window.NEXT_SIDE = 'A'; newMatch('play');  G.level.B = 'easy';   /* the guided match: always Blue */ G.guided = { seen: new Set() }; hideCoach(); render(); }
  function guidedTip() {
    const g = G.guided; for (const [k, when, text] of TIPS) { if (g.seen.has(k) || !when()) continue; g.seen.add(k);
      if (k === 'over') markDone(GUIDED.id);
      coach(line(k === 'over' || k === 'end1' ? 'k' : 'm', text), [['Got it', () => hideCoach()], ['Stop the tips', () => { G.guided = null; hideCoach(); }]], 'Guided match', k === 'over'); return; }
  }

  // ── screens: the coach panel, the lesson menu, the first-visit offer ──
  const css = `
  #coach { position: fixed; right: 14px; bottom: 14px; width: min(400px, calc(100vw - 28px)); z-index: 60; background: #121a30f5; border: 2px solid var(--gold); border-radius: 14px; padding: 10px 12px; box-shadow: 0 8px 30px #000a; display: flex; flex-direction: column; gap: 6px; max-height: 60vh; overflow-y: auto; }
  #coach.win { border-color: var(--good); } #coach h4 { margin: 0; font-family: var(--display); font-weight: 400; color: var(--gold); font-size: 17px; display: flex; justify-content: space-between; gap: 8px; }
  #coach h4 button { padding: 0 8px; font-size: 13px; } #coach .ln { font-size: 13.5px; line-height: 1.4; } #coach .ln b.v { font: 700 10.5px 'Nunito'; letter-spacing: .08em; color: var(--gold); margin-right: 6px; } #coach .ln.m b.v { color: #7fd6c2; }
  #coach .acts { display: flex; gap: 6px; flex-wrap: wrap; } #coach.min .ln, #coach.min .acts { display: none; } #coach.min { cursor: pointer; }
  @media (max-width: 640px) { #coach { right: 8px; left: 8px; bottom: 8px; width: auto; max-height: 45vh; } }
  @media (orientation: landscape) and (max-height: 520px) { #coach { width: 300px; max-height: 70vh; right: 8px; bottom: 8px; } #coach .ln { font-size: 12px; } }
  #tutov { z-index: 45; } #tutov .box { width: min(760px, 100%); }
  .tlist { display: flex; flex-direction: column; gap: 8px; } .tl { display: flex; gap: 10px; align-items: center; background: var(--panel2); border: 1px solid var(--line); border-radius: 12px; padding: 10px; }
  .tl .n { font-family: var(--display); font-size: 24px; color: var(--gold); width: 30px; text-align: center; } .tl .d { flex: 1; } .tl .d span { display: block; color: var(--dim); font-size: 12.5px; } .tl.ok .n { color: var(--good); }`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
  const box = Object.assign(document.createElement('div'), { id: 'coach', hidden: true }); document.body.appendChild(box);
  const ov = Object.assign(document.createElement('div'), { id: 'tutov', className: 'overlay', hidden: true }); document.body.appendChild(ov);
  const line = (v, html) => `<div class="ln ${v}"><b class="v">${v === 'm' ? 'MARLOW' : 'KIP'}</b>${html}</div>`;
  function coach(html, buttons, title, win) {
    box.hidden = false; box.className = win ? 'win' : ''; delete box.dataset.fold; box.innerHTML = `<h4><span>${title || ''}</span><button title="Fold">–</button></h4>${html}<div class="acts"></div>`;
    box.querySelector('h4').addEventListener('click', () => { box.classList.toggle('min'); box.dataset.fold = 1; });
    const a = box.querySelector('.acts'); buttons.forEach(([t, fn], j) => { const b = h(`<button class="${j === 0 ? 'primary' : ''}">${t}</button>`); b.addEventListener('click', fn); a.appendChild(b); });
  }
  function hideCoach() { box.hidden = true; box.innerHTML = ''; }
  function openMenu() {
    ov.hidden = false; ov.innerHTML = ''; const items = [...LESSONS, GUIDED];
    const el = h(`<div class="box"><h2>First steps</h2><p>Three short lessons on a training board (a minute or two each), then a guided first match against the easy AI. KIP and MARLOW coach you. Everything here is optional.</p>
      <div class="tlist">${items.map((L, i) => `<div class="tl ${ST.done.includes(L.id) ? 'ok' : ''}"><div class="n">${ST.done.includes(L.id) ? '✓' : i + 1}</div><div class="d"><b>${L.title}</b><span>${L.learn}</span></div><button data-i="${i}" class="${i === items.findIndex(x => !ST.done.includes(x.id)) ? 'primary' : ''}">${ST.done.includes(L.id) ? 'Again' : 'Start'}</button></div>`).join('')}</div>
      <div class="cacts" style="display:flex;gap:8px"><button id="tclose">Close</button></div></div>`);
    el.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i; ST.seen = true; saveST(); if (i < LESSONS.length) start(i); else guided(); }));
    el.querySelector('#tclose').addEventListener('click', () => { ST.seen = true; saveST(); closeMenu(); });
    ov.appendChild(el);
  }
  function closeMenu() { ov.hidden = true; ov.innerHTML = ''; }
  function welcome() {
    ov.hidden = false; ov.innerHTML = '';
    const el = h(`<div class="box" style="width:min(560px,100%)"><h2>New to Augury?</h2><p>A short tutorial (about 8 minutes) teaches conditions, chains of battles and speed on a training board, then walks you through a first match.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="primary" id="tw-yes">Play the tutorial</button><button id="tw-no">Skip, I know the game</button></div><p class="cnote" style="color:var(--dim);font-size:12px">It stays available in the ☰ menu (Tutorial) and on the draft screen.</p></div>`);
    el.querySelector('#tw-yes').addEventListener('click', () => { ST.seen = true; saveST(); openMenu(); });
    el.querySelector('#tw-no').addEventListener('click', () => { ST.seen = true; saveST(); closeMenu(); });
    ov.appendChild(el);
  }

  // hint rings on the board
  window.BOARD_EXTRA = (svg, sv) => {
    if (!G || !G.tut || !G.tut.hint || G.phase !== 'place') return;
    for (const { h: x, name } of G.tut.hint) { if (G.units.some(u => u.pos && same(u.pos, x))) continue; const [cx, cy] = px(x);
      svg.appendChild(sv(`<g style="pointer-events:none"><polygon points="${hexPts(cx, cy, .9)}" style="fill:none;stroke:#f1c35a;stroke-width:4;stroke-dasharray:8 5"><animate attributeName="stroke-opacity" values="1;.35;1" dur="1.4s" repeatCount="indefinite"/></polygon><text x="${cx}" y="${cy - HEXR * .55}" text-anchor="middle" style="font:800 12px Nunito;fill:#f1c35a">${esc(name)}</text></g>`)); }
  };
  window.AFTER_RENDER = () => {
    if (!G) return;
    const dc = document.getElementById('dr-career');   // a Tutorial button beside Career on the draft screen
    if (dc && !document.getElementById('dr-tut')) { const b = h('<button id="dr-tut" style="float:right;font-size:13px;margin-right:6px">Tutorial</button>'); b.addEventListener('click', openMenu); dc.after(b); }
    if (G.tut && !box.hidden && !box.dataset.fold && (innerWidth < 900 || innerHeight < 520) && (G.phase === 'battle' || G.phase === 'place' && UI.sel != null)) { box.classList.add('min'); box.dataset.fold = 1; }   // small screens: fold the coach once you act
    if (G.guided) guidedTip();
    else if (!G.tut && !box.hidden) hideCoach();
  };
  window.TUT = { open: openMenu, start, solve: L => solve(typeof L === 'number' ? LESSONS[L] : L), LESSONS, guided, reset: () => { ST = { done: [], seen: false }; saveST(); } };
  const tb = h('<button id="b-tut">Tutorial</button>'); tb.addEventListener('click', openMenu); document.getElementById('b-career').before(tb);
  render();
  if (!ST.seen) welcome();
})();
