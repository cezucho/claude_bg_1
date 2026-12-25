// ═════════════ v29: the studio desk after the draft, and its recap after the match (D-124) ═════════════
// After the draft, Kip and Marlow look at both line-ups before the first stage, the way a broadcast does. Every claim
// comes from the draft itself: the champions' data (conditions, speeds, heals) and a batch of quick AI-vs-AI practice
// runs of this exact draft on these exact maps (medium AI on both sides, one match per tick so the page stays live).
// After the match the recap checks the desk's calls against what happened. Record-only: nothing here touches the rules.
(() => {
  const RUNS = 24, ALLY = { front: ['FL', 'FR'], behind: ['BL', 'BR'], side: ['L', 'R'], pack: ['L', 'R', 'FL', 'FR', 'BL', 'BR'] };
  const WHERE = { front: 'in front of', behind: 'behind', side: 'beside', pack: 'beside' };
  const css = document.createElement('style'); css.textContent = `
.studio { width: min(760px, 100%); } .studio h2 { margin-bottom: 4px; } .studio .sub { color: var(--dim); font-size: 13px; margin: 0 0 10px; }
.studio .teams { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px; }
.studio .tm { border: 2px solid; border-radius: 12px; padding: 6px 8px; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.studio .tm.A { border-color: #4aa8ff; background: #0b2648aa; } .studio .tm.B { border-color: #ff8a3d; background: #46180aaa; }
.studio .tm b { width: 100%; font: 400 15px var(--display); } .studio .tm img { width: 34px; height: 34px; border-radius: 8px; object-fit: cover; object-position: top; background: #0b1020; }
.studio .lines { display: flex; flex-direction: column; gap: 7px; }
.studio .ln { display: flex; gap: 8px; align-items: flex-start; padding: 7px 9px; border-radius: 12px; background: #0b1020c0; border: 1px solid var(--line); border-left: 4px solid #7ad7c9; opacity: 0; transform: translateY(6px); animation: stIn .45s forwards; }
.studio .ln.k { border-left-color: #ffcf6a; } .studio .ln.A { box-shadow: inset 0 0 0 1px #4aa8ff55; } .studio .ln.B { box-shadow: inset 0 0 0 1px #ff8a3d55; }
.studio .ln .who { font: 800 11px var(--mono); letter-spacing: .06em; color: #7ad7c9; min-width: 52px; padding-top: 2px; } .studio .ln.k .who { color: #ffcf6a; }
.studio .ln .pp { display: flex; gap: 2px; } .studio .ln .pp img { width: 30px; height: 30px; border-radius: 7px; object-fit: cover; object-position: top; border: 2px solid; background: #0b1020; }
.studio .ln .pp img.A { border-color: #4aa8ff; } .studio .ln .pp img.B { border-color: #ff8a3d; }
.studio .ln .tx { flex: 1; font-size: 14px; line-height: 1.35; } .studio .ln .tx small { color: var(--dim); }
.studio .busy { color: var(--dim); font-size: 13px; display: flex; align-items: center; gap: 8px; margin: 6px 0; } .studio .busy i { flex: 1; height: 6px; border-radius: 3px; background: #0b1020; overflow: hidden; position: relative; }
.studio .busy i u { position: absolute; inset: 0 auto 0 0; background: #ffe07a; text-decoration: none; transition: width .2s; }
.studio .go { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }
.recap { margin: 10px 0 6px; } .recap h3 { margin: 0 0 6px; font: 400 16px var(--display); color: #ffe07a; } .recap .ln { animation: none; opacity: 1; transform: none; }
.recap .ok { color: #6dff9a; } .recap .no { color: #ff5c5c; }
@keyframes stIn { to { opacity: 1; transform: none; } }
@media (max-width: 560px) { .studio .teams { grid-template-columns: 1fr; } .studio .ln .who { display: none; } }`;
  document.head.appendChild(css);

  let on = true; try { on = localStorage.getItem('augury-place-studio') !== 'off'; } catch (e) { }
  const S = window.STUDIO = { calls: null, real: null, runs: null, timer: 0 };
  const nm = id => `<b>${esc(DEF[id].name)}</b>`, tn = t => ctn(t), abn = (id, k) => `${k.toUpperCase()} <b>${esc(DEF[id].ab[k].name)}</b>`;
  const teamOf = id => G.units.find(u => u.def.id === id).team;
  S.isOn = () => on;
  S.want = () => on && !G.tut && !G.guided;
  S.toggle = () => { on = !on; try { localStorage.setItem('augury-place-studio', on ? 'on' : 'off'); } catch (e) { } return on; };

  // ── one fresh tally, filled by battles (practice runs or the real match) ──
  const tally = () => ({ n: 0, win: { A: 0, B: 0 }, stageWin: [{ A: 0, B: 0 }, { A: 0, B: 0 }, { A: 0, B: 0 }], out: {}, ab: {}, fire: {}, lit: {}, seen: {}, pair: {}, brk: {}, item: {} });
  const add1 = (o, k, v = 1) => { o[k] = (o[k] || 0) + v; };
  function collect(T, res) {
    const W = boardWorld();
    for (const u of G.units.filter(u => !u.dead && u.pos)) { const id = u.def.id; add1(T.seen, id); const keys = litKeys(u, W, STAGE_K[G.stage]); if (keys.length) add1(T.lit, id);
      for (const k of keys) for (const c of conds(abCond(u, k))) if (ALLY[c]) for (const cell of ALLY[c]) { const x = W.unitAt(cellOf(u, cell)); if (x && x.team === u.team) add1(T.pair, `${id}|${k}|${x.def.id}|${c}`); } }
    for (const e of res.ev) { if (e.actor == null) continue; const u = G.units[e.actor], id = u.def.id;
      let v = 0; for (const x of e.hits || []) { const t = G.units[x.id]; if (t && t.team !== u.team) v += x.d || 0; } for (const x of e.heals || []) v += (x.g || 0) + (x.s || 0);
      add1(T.out, id, v); if ('qwer'.includes(e.k) && e.k.length === 1) { add1(T.ab, id + '|' + e.k, v); add1(T.fire, id + '|' + e.k); }
      for (const c of e.cancels || []) { const t = G.units[c.id]; if (t && t.team !== u.team && 'qwer'.includes(e.k) && e.k.length === 1) add1(T.brk, `${id}|${e.k}|${t.def.id}|${c.k}|${c.why}`); } }
  }
  function endMatch(T) { T.n++; T.win[G.winner]++; G.hist.forEach((H, i) => { if (H.winner) T.stageWin[i][H.winner]++; }); for (const u of G.units) for (const it of u.items) add1(T.item, `${u.def.id}|${it}`); }

  // ── a practice run: the real match is set aside, this draft is played headless on the same maps, then put back ──
  function practice(i) {
    const keep = { G, SEED, ob: window.ONBATTLE, T: { ...TEAMN } }, base = G;
    HEADLESS = true; window.ONBATTLE = () => collect(S.runs, G.res);
    try { SEED = (base.seed ^ 0x5bd1e995) + i * 7919;
      G = { mode: 'watch', humans: [], phase: 'draft', seed: SEED, units: [], objs: [], walls: new Set(), terrain: new Map(), hexFx: new Map(), stage: 0, nexus: { A: NEXUS, B: NEXUS }, log: [], hist: [], draft: base.draft, maps: base.maps };
      G.coin = rng() < .5 ? 'A' : 'B'; G.raised = null; G.level = { A: 'medium', B: 'medium' }; G.career = null;
      startPlay(); if (G.phase === 'over') endMatch(S.runs); }
    finally { G = keep.G; SEED = keep.SEED; window.ONBATTLE = keep.ob; Object.assign(TEAMN, keep.T); HEADLESS = false; }
  }

  S.start = () => { S.runs = tally(); S.real = tally(); S.calls = null; S.done = 0; S.match = G; clearTimeout(S.timer);
    const step = () => { if (G !== S.match || G.phase !== 'studio') return; practice(S.done++); S.paint();
      if (S.done < RUNS) S.timer = setTimeout(step, 0); else { S.calls = calls(); S.paint(true); } };
    S.timer = setTimeout(step, 60); };
  S.go = () => { if (G.phase !== 'studio') return; clearTimeout(S.timer); if (!S.calls && S.runs.n >= 6) S.calls = calls(); G.phase = 'armory'; armory(0); };
  S.onBattle = res => { if (S.real && G === S.match) collect(S.real, res); };

  // ── the desk's calls: each a line for a voice, the champions it names, and what the recap later checks ──
  function calls() {
    const R = S.runs, n = R.n, L = [], A = ['A', 'B'], ids = t => G.units.filter(u => u.team === t).map(u => u.def.id);
    const pct = x => Math.round(100 * x);
    // favourite
    const pA = R.win.A / n, fav = Math.abs(pA - .5) < .09 ? null : pA > .5 ? 'A' : 'B';
    L.push({ v: 'm', ids: [], check: { kind: 'fav', fav }, html: fav ? `We played this draft ${n} times behind the scenes: ${tn(fav)} won ${fav === 'A' ? R.win.A : R.win.B}. ${Math.abs(pA - .5) > .2 ? 'Clear favourites' : 'Slight favourites'} on paper, but the placing decides it.` : `We played this draft ${n} times behind the scenes: ${R.win.A}–${R.win.B}. A coin flip: the placing decides it.` });
    // stages
    const st = [0, 1, 2].map(s => { const a = R.stageWin[s].A, b = R.stageWin[s].B; return a + b ? a / (a + b) : .5; });
    for (const t of A) { const r = st.map(x => t === 'A' ? x : 1 - x), best = r.indexOf(Math.max(...r)), worst = r.indexOf(Math.min(...r));
      if (r[best] >= .62 && r[worst] <= .45 && best !== worst) L.push({ v: 'k', ids: [], team: t, html: `${tn(t)} come out strongest in stage ${best + 1} (${esc(G.maps[best].name)}${best === 2 ? ', R unlocked' : ''}) and are weakest in stage ${worst + 1}. <small>Stages won in our runs: ${r.map(x => pct(x) + '%').join(' / ')}</small>` }); }
    // engine and key ability, placement partner
    const key = {};
    for (const t of A) { const my = ids(t), tot = my.reduce((s, id) => s + (R.out[id] || 0), 0) || 1, eng = my.slice().sort((a, b) => (R.out[b] || 0) - (R.out[a] || 0))[0], share = (R.out[eng] || 0) / tot;
      const k = KS.slice().sort((a, b) => (R.ab[eng + '|' + b] || 0) - (R.ab[eng + '|' + a] || 0))[0], a = DEF[eng].ab[k];
      key[t] = { eng, k, share, fired: (R.fire[eng + '|' + k] || 0) / n };
      L.push({ v: 'm', ids: [eng], team: t, check: { kind: 'eng', t, eng, k, share, fired: key[t].fired }, html: `${nm(eng)} is ${tn(t)}'s engine: ${pct(share)}% of their damage and healing in our runs. The key: ${abn(eng, k)} <small>(⚡${a.spd}, needs ${conds(a.cond).map(c => COND[c].t).join(' and ')})</small>.` });
      // the ally that most often stood where the key ability (or, failing that, any of this champion's abilities) needed it
      const pairs = Object.entries(R.pair).map(([x, v]) => [x.split('|'), v]).filter(([p]) => p[0] === eng).sort((a, b) => (b[0][1] === k) - (a[0][1] === k) || b[1] - a[1]);
      if (pairs.length) { const [[, pk, ally, c]] = pairs[0], hard = G.level[other(t)] === 'hard' && G.humans.includes(t);
        key[t].pair = { ally, c, k: pk };
        L.push({ v: 'k', ids: [eng, ally], team: t, check: { kind: 'pair', t, eng, ally, k: pk, c }, html: hard ? `Placing tip for ${tn(t)}: ${nm(eng)}'s ${abn(eng, pk)} wants an ally ${WHERE[c]} it (${COND[c].t}). Who stands there is your call.` : `Placing tip for ${tn(t)}: put ${nm(ally)} ${WHERE[c]} ${nm(eng)}. That lights ${abn(eng, pk)} (${COND[c].t}), and it was the pairing that worked most often in our runs.` }); } }
    // the biggest danger to each team: an enemy ability that broke, cancelled or killed before one of theirs
    const WHY = { moved: 'moves it out of position before it can fire', shift: 'breaks its setup before it can fire', dead: 'kills it before it can fire', stun: 'stuns it before it can fire', air: 'knocks it airborne before it can fire', silence: 'silences it first', berserk: 'drives it berserk first', blind: 'blinds it first' };
    for (const t of A) { const top = Object.entries(R.brk).map(([x, v]) => [x.split('|'), v]).filter(([p]) => teamOf(p[2]) === t).sort((a, b) => b[1] - a[1])[0];
      if (!top || top[1] / n < .25) continue; const [[bid, bk, vid, vk, why], v] = top;
      L.push({ v: 'k', ids: [bid, vid], team: t, check: { kind: 'brk', t, bid, bk, vid, vk }, html: `Danger for ${tn(t)}: ${nm(bid)}'s ${abn(bid, bk)} <small>(⚡${DEF[bid].ab[bk].spd})</small> is faster than ${nm(vid)}'s ${abn(vid, vk)} <small>(⚡${DEF[vid].ab[vk].spd})</small> and ${WHY[why] || 'stops it'}: ${v} times in our ${n} runs.` }); }
    // the champion that struggles to light anything: the placing puzzle
    for (const t of A) { const my = ids(t).filter(id => R.seen[id]), low = my.sort((a, b) => R.lit[a] / R.seen[a] - R.lit[b] / R.seen[b])[0];
      if (low && R.lit[low] / R.seen[low] < .5) L.push({ v: 'm', ids: [low], team: t, html: `The puzzle for ${tn(t)}: ${nm(low)} had an ability lit at only ${pct((R.lit[low] || 0) / R.seen[low])}% of battle starts. Everything else waits on placing it well.` }); }
    // item
    for (const t of A) { const top = Object.entries(R.item).map(([x, v]) => [x.split('|'), v]).filter(([p]) => teamOf(p[0]) === t).sort((a, b) => b[1] - a[1])[0];
      if (top && top[1] / n >= .25) { const [[id, it]] = top; L.push({ v: 'k', ids: [id], team: t, html: `Armory note for ${tn(t)}: if ${ITEMS[it].ic} <b>${esc(ITEMS[it].name)}</b> is offered, it belongs on ${nm(id)} <small>(${COND[conds(ITEMS[it].cond)[0]].t}: ${esc(ITEMS[it].t)})</small>.` }); } }
    // no sustain
    for (const t of A) { const sus = ids(t).some(id => KS.some(k => { const a = DEF[id].ab[k]; return a.heal || a.shield || a.allyShield || a.allyHeal || a.selfShield; }));
      if (!sus) L.push({ v: 'm', ids: [], team: t, html: `${tn(t)} have no heals or shields at all: every point they lose stays lost.` }); }
    S.key = key; return L;
  }

  const portraits = ids => ids.length ? `<span class="pp">${ids.map(id => `<img class="${teamOf(id)}" src="${pic(id)}" alt="">`).join('')}</span>` : '';
  const lineHtml = (c, i) => `<div class="ln ${c.v} ${c.team || ''}" style="animation-delay:${(i * .5).toFixed(2)}s"><span class="who">${c.v === 'm' ? 'MARLOW' : 'KIP'}</span>${portraits(c.ids)}<span class="tx">${c.html}</span></div>`;
  S.paint = (fresh) => { const box = document.querySelector('#overlay .studio'); if (!box) return render(); const busy = box.querySelector('.busy');
    if (busy) busy.querySelector('u').style.width = `${100 * S.done / RUNS}%`;
    if (fresh) render(); };
  S.render = ov => { const key = (S.calls ? 'c' : 'b') + G.seed, cur = ov.querySelector('.studio'); ov.hidden = false;
    if (cur && cur.dataset.k === key) return;   // keep the box (and its line animations) across re-renders
    ov.innerHTML = ''; const t0 = ['A', 'B'];
    const team = t => `<div class="tm ${t}"><b>${TEAMN[t]}${G.humans.includes(t) ? ' (you)' : ''}</b>${G.units.filter(u => u.team === t).map(u => `<img src="${pic(u.def.id)}" alt="${esc(u.def.name)}" title="${esc(u.def.name)} · ${u.def.role}">`).join('')}</div>`;
    const open = `<div class="ln k" style="animation-delay:0s"><span class="who">KIP</span><span class="tx">Welcome back to the desk! The draft is done: ${t0.map(t => `${tn(t)} with ${G.units.filter(u => u.team === t).map(u => esc(u.def.name)).join(', ')}`).join(' against ')}. Three maps: ${G.maps.map(m => esc(m.name)).join(', ')}.</span></div>`;
    const box = h(`<div class="box studio"><h2>🎙️ The desk · before the match</h2><p class="sub">Kip and Marlow read the two drafts. Everything they say comes from this draft played ${RUNS} times by the AI behind the scenes.</p>
      <div class="teams">${team('A')}${team('B')}</div><div class="lines">${open}${S.calls ? S.calls.map((c, i) => lineHtml(c, i + 1)).join('') : ''}</div>
      ${S.calls ? '' : `<div class="busy">Marlow is running the numbers… <i><u style="width:${100 * S.done / RUNS}%"></u></i></div>`}
      <div class="go"><button class="primary" id="st-go">To the armory ▸</button><button id="st-off">${on ? 'Skip the desk next time' : 'Show the desk next time'}</button></div></div>`);
    box.dataset.k = key; box.querySelector('#st-go').addEventListener('click', S.go);
    box.querySelector('#st-off').addEventListener('click', e => { S.toggle(); e.currentTarget.textContent = on ? 'Skip the desk next time' : 'Show the desk next time'; });
    ov.appendChild(box); };

  // ── after the match: the desk's calls against what happened ──
  S.recapHtml = () => { if (!S.calls || G !== S.match || !S.real) return ''; const R = S.real, P = S.runs, out = [];
    const yes = t => `<span class="ok">✔ ${t}</span>`, no = t => `<span class="no">✖ ${t}</span>`;
    for (const c of S.calls) { const k = c.check; if (!k) continue;
      if (k.kind === 'fav') out.push({ v: 'm', ids: [], html: k.fav ? (G.winner === k.fav ? yes(`We had ${TEAMN[k.fav]} as favourites, and they delivered.`) : no(`We had ${TEAMN[k.fav]} as favourites: ${TEAMN[G.winner]} upset the numbers. The placing beat the draft.`)) : `We called it a coin flip; ${tn(G.winner)} took it.` });
      if (k.kind === 'eng') { const my = G.units.filter(u => u.team === k.t).map(u => u.def.id), tot = my.reduce((s, id) => s + (R.out[id] || 0), 0) || 1, sh = (R.out[k.eng] || 0) / tot, f = R.fire[k.eng + '|' + k.k] || 0;
        out.push({ v: 'k', ids: [k.eng], team: k.t, html: `${nm(k.eng)}: ${Math.round(100 * sh)}% of ${tn(k.t)}'s output (we said ${Math.round(100 * k.share)}%). ${abn(k.eng, k.k)} fired ${f} time${f === 1 ? '' : 's'} <small>(our runs: ${k.fired.toFixed(1)} a match)</small>. ${f >= Math.max(1, Math.round(k.fired)) ? yes('The key turned.') : no('The key stayed in the lock.')}` }); }
      if (k.kind === 'pair') { const v = Object.entries(R.pair).filter(([x]) => x.startsWith(`${k.eng}|`) && x.split('|')[2] === k.ally).reduce((s, [, n]) => s + n, 0);
        out.push({ v: 'm', ids: [k.eng, k.ally], team: k.t, html: v ? yes(`${DEF[k.ally].name} stood where ${DEF[k.eng].name} needed it at ${v} battle start${v === 1 ? '' : 's'}.`) : no(`${DEF[k.ally].name} never stood where ${DEF[k.eng].name}'s abilities needed it.`) }); }
      if (k.kind === 'brk') { const v = Object.entries(R.brk).filter(([x]) => { const p = x.split('|'); return p[0] === k.bid && p[2] === k.vid; }).reduce((s, [, n]) => s + n, 0);
        out.push({ v: 'k', ids: [k.bid, k.vid], team: k.t, html: v ? no(`${DEF[k.bid].name} did get to ${DEF[k.vid].name} first: ${v} time${v === 1 ? '' : 's'}.`) : yes(`${TEAMN[k.t]} kept ${DEF[k.vid].name} safe from ${DEF[k.bid].name}: it never happened.`) }); } }
    return out.length ? `<div class="recap studio" style="width:auto"><h3>🎙️ The desk's calls, checked</h3><div class="lines">${out.map(lineHtml).join('')}</div></div>` : ''; };
})();
