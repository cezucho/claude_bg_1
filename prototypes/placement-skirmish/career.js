// ═════════════ Career (prototype, D-107) ═════════════
// Two leagues of six teams. You manage a team, but only you play: your team has no stats, no dislikes and no penalties.
// The AI teams have an identity instead: favourite champions per role, a signature champion, champions they never pick,
// a ban habit and an AI level. Scout them before the match. An Elo rating follows every result; the league winner of
// the Rookie League goes up, the last of the Pro League goes down. Saved in localStorage.
// Loaded after index.html's script: uses its globals (G, DEF, ROSTER, ROLES, pic, esc, h, mapFit, draftTurn, newMatch, render).
(() => {
  const KEY = 'augury-place-career', K_ELO = 32, ROUNDS = 5;
  const LEAGUES = ['Rookie League', 'Pro League'];
  const AI_TEAMS = [   // [name, short]; short names are single words (they also name the team in the match)
    ['Ember Foxes', 'Foxes'], ['Tide Ravens', 'Ravens'], ['Stone Owls', 'Owls'], ['Moss Wolves', 'Wolves'], ['Dusk Herons', 'Herons'],
    ['Iron Stags', 'Stags'], ['Storm Lynxes', 'Lynxes'], ['Ash Vipers', 'Vipers'], ['Frost Bears', 'Bears'], ['Gold Hawks', 'Hawks'], ['Night Moths', 'Moths']];
  const HABITS = {
    maps: { name: 'Map bans', t: 'bans what suits this match\'s maps best' },
    target: { name: 'Targets you', t: 'bans the champions you play most' },
    deny: { name: 'Denies roles', t: 'in the second ban round, bans your most-played champion in a role you have not filled yet' } };
  let C = null, VIEW = { tab: 'next' };

  // ── the career's own dice (never the match's) ──
  function crng() { C.r = (C.r + 0x6D2B79F5) | 0; let t = C.r; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const cpick = a => a[Math.floor(crng() * a.length)];
  const cshuffle = a => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(crng() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };

  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(C)); } catch (e) { } };
  const load = () => { try { const s = localStorage.getItem(KEY); C = s ? JSON.parse(s) : null; } catch (e) { C = null; } };
  const team = id => C.teams[id], me = () => C.teams[0];
  const expect = (ra, rb) => 1 / (1 + Math.pow(10, (rb - ra) / 400));

  // ── an AI team's identity: two favourites per role (one of them its signature), three champions it never picks, a ban habit ──
  function identity(t) {
    t.pool = {}; t.dislikes = [];
    for (const r of ROLES) { const s = cshuffle(ROSTER.filter(d => d.role === r).map(d => d.id)); t.pool[s[0]] = 3; t.pool[s[1]] = 2; }
    const favs = Object.keys(t.pool).filter(id => t.pool[id] === 3); t.sig = cpick(favs); t.pool[t.sig] = 5;
    for (const r of cshuffle(ROLES).slice(0, 3)) t.dislikes.push(cpick(ROSTER.filter(d => d.role === r && !t.pool[d.id]).map(d => d.id)));
    t.habit = t.league === 0 ? (crng() < .6 ? 'maps' : 'target') : cpick(['maps', 'target', 'deny']);
  }
  function newCareer(name) {
    C = { v: 1, r: (Date.now() & 0x7fffffff) || 1, season: 1, round: 0, teams: [], res: [], trophies: [], seasons: [], last: null, stats: { champs: {}, recent: [], elo: [1000] } };
    const nm = (name || '').replace(/[^A-Za-z0-9 ]/g, '').trim().slice(0, 16) || 'Augurs';
    C.teams.push({ id: 0, name: nm, short: nm.split(' ').pop(), league: 0, rating: 1000, human: true });
    AI_TEAMS.forEach(([n, s], i) => { const league = i < 5 ? 0 : 1, k = league ? i - 5 : i;
      const t = { id: i + 1, name: n, short: s, league, rating: league ? 1150 + k * 40 : 900 + k * 50, recent: [] }; identity(t); C.teams.push(t); });
    schedule(); save();
  }
  // round robin by the circle method: 6 teams, 5 rounds of 3 matches
  function schedule() {
    C.sched = LEAGUES.map((_, L) => { const ids = cshuffle(C.teams.filter(t => t.league === L).map(t => t.id)), rounds = [];
      for (let r = 0; r < ROUNDS; r++) { const ps = []; for (let i = 0; i < 3; i++) ps.push([ids[i], ids[5 - i]]); rounds.push(ps); ids.splice(1, 0, ids.pop()); }
      return rounds; });
  }
  const levelOf = t => t.league === 1 || t.rating >= 1050 ? 'hard' : 'medium';
  const myPair = () => C.sched[me().league][C.round].find(p => p.includes(0));
  const inFinal = () => !!(C.final && !C.final.done[me().league] && C.final.pairs[me().league].includes(0));
  const nextOpp = () => { const p = inFinal() ? C.final.pairs[me().league] : myPair(); return team(p[0] === 0 ? p[1] : p[0]); };
  const FINAL_TO = 2;   // best of 3

  // what you have played lately (the last 8 career matches), for scouting and for the AI's bans
  function yourPlays() { const n = {}; for (const m of C.stats.recent.slice(-8)) for (const id of m) n[id] = (n[id] || 0) + 1; return n; }
  const yourTop = (k, role) => Object.entries(yourPlays()).filter(([id]) => !role || DEF[id].role === role).sort((a, b) => b[1] - a[1]).slice(0, k).map(([id]) => id);

  // ── the AI team's draft in a career match (called from index.html's aiDraft) ──
  window.CAREER_DRAFT = (t, opts) => {
    const o = (G.career && G.career.side) || 'A';   // your side; the AI team drafts for the other
    if (!C || !G.career || t === o) return null;
    const T = team(G.career.opp), kind = draftTurn()[1], P = G.draft.picks, revenge = G.career.revenge || [];
    if (kind === 'pick') return opts.map(d => ({ d, v: (T.dislikes.includes(d.id) ? -50 : 0) + (T.pool[d.id] || 0) * 1.2 + mapFit(d) * 2 + rng() * 1.5 })).sort((a, b) => b.v - a.v)[0].d;
    const plays = yourPlays(), round2 = G.draft.i >= 2;
    return opts.map(d => { let v = (P[o][d.role] ? -10 : 0) + (P[t][d.role] ? 1 : 0) - (T.pool[d.id] ? 4 : 0) + rng() * .5 + (revenge.includes(d.id) ? 4 : 0);   // in a final: ban what beat it
      if (T.habit === 'maps') v += mapFit(d) * 2;
      else if (T.habit === 'target') v += (plays[d.id] || 0) * 1.5 + mapFit(d);
      else v += round2 ? (plays[d.id] || 0) * 2 + mapFit(d) + (P[o][d.role] ? 0 : 2) : mapFit(d) * 2;
      return { d, v }; }).sort((a, b) => b.v - a.v)[0].d;
  };

  // ── results ──
  function elo(a, b, w) { const ea = expect(team(a).rating, team(b).rating), sa = w === a ? 1 : 0;
    team(a).rating = Math.round(team(a).rating + K_ELO * (sa - ea)); team(b).rating = Math.round(team(b).rating + K_ELO * ((1 - sa) - (1 - ea))); }
  function fakeDraft(t) { return ROLES.map(r => { const c = ROSTER.filter(d => d.role === r && !t.dislikes.includes(d.id)); let s = c.reduce((x, d) => x + (t.pool[d.id] || .5), 0) * crng();
    for (const d of c) { s -= t.pool[d.id] || .5; if (s <= 0) return d.id; } return c[0].id; }); }
  function record(a, b, w, picks, final) {
    C.res.push({ s: C.season, r: C.round, a, b, w, f: !!final }); elo(a, b, w);
    for (const id of [a, b]) { const t = team(id); if (!t.human) { t.recent.push(picks && picks[id] || fakeDraft(t)); t.recent = t.recent.slice(-5); } }
  }
  function playRest() {   // every other match of this round, by rating
    for (let L = 0; L < 2; L++) for (const [a, b] of C.sched[L][C.round]) { if (a === 0 || b === 0) continue;
      record(a, b, crng() < expect(team(a).rating, team(b).rating) ? a : b); }
  }
  function standings(L, s = C.season) {
    const rows = C.teams.filter(t => t.league === L).map(t => ({ t, w: 0, l: 0 }));
    for (const m of C.res.filter(m => m.s === s && !m.f)) for (const row of rows) if (row.t.id === m.a || row.t.id === m.b) { if (m.w === row.t.id) row.w++; else row.l++; }
    const h2h = (x, y) => { const m = C.res.find(m => m.s === s && !m.f && [m.a, m.b].includes(x.t.id) && [m.a, m.b].includes(y.t.id)); return m ? (m.w === x.t.id ? -1 : 1) : 0; };
    return rows.sort((x, y) => y.w - x.w || h2h(x, y) || y.t.rating - x.t.rating);
  }
  // after round 5 the top two of each league play a best-of-3 final for the title (the Rookie winner goes up)
  function startFinals() {
    C.final = { pairs: [0, 1].map(L => standings(L).slice(0, 2).map(r => r.t.id)), score: [[0, 0], [0, 0]], done: [false, false] };
    for (let L = 0; L < 2; L++) if (!C.final.pairs[L].includes(0)) simSeries(L);
    if (C.final.done[0] && C.final.done[1]) endSeason();
  }
  function simSeries(L) { const F = C.final, [a, b] = F.pairs[L];
    while (Math.max(...F.score[L]) < FINAL_TO) { const w = crng() < expect(team(a).rating, team(b).rating) ? a : b; record(a, b, w, null, true); F.score[L][w === a ? 0 : 1]++; }
    F.done[L] = true; }
  const finalWinner = L => { const F = C.final; return team(F.pairs[L][F.score[L][0] >= FINAL_TO ? 0 : 1]); };
  function endSeason() {
    const sP = standings(1), up = finalWinner(0), down = sP[5].t, mePos = standings(me().league).findIndex(r => r.t.human) + 1, F = C.final;
    const sum = { season: C.season, league: me().league, pos: mePos, champ: [up.name, finalWinner(1).name], up: up.name, down: down.name, rating: me().rating,
      finals: [0, 1].map(L => ({ a: team(F.pairs[L][0]).name, b: team(F.pairs[L][1]).name, sa: F.score[L][0], sb: F.score[L][1], you: F.pairs[L].includes(0) })) };
    if (up.human) C.trophies.push(`Rookie League ${C.season}`); if (finalWinner(1).human) C.trophies.push(`Pro League ${C.season}`);
    up.league = 1; down.league = 0; sum.youMoved = up.human ? 'up' : down.human ? 'down' : null;
    for (const t of C.teams) if (!t.human && crng() < .3) {   // some teams change a favourite between seasons
      const r = cpick(ROLES), old = Object.keys(t.pool).find(id => DEF[id].role === r && id !== t.sig), nw = cpick(ROSTER.filter(d => d.role === r && !t.pool[d.id] && !t.dislikes.includes(d.id)).map(d => d.id));
      if (old && nw) { t.pool[nw] = t.pool[old]; delete t.pool[old]; (sum.changes || (sum.changes = [])).push(`${t.name}: ${DEF[old].name} → ${DEF[nw].name}`); } }
    for (const t of C.teams.filter(t => !t.human)) t.habit = t.league === 0 ? (t.habit === 'deny' ? 'target' : t.habit) : t.habit;
    C.seasons.push(sum); C.last = sum; C.final = null; C.season++; C.round = 0; schedule();
  }
  // index.html calls this once when a career match is over
  window.CAREER_OVER = () => {
    const ctx = G.career; if (!C || !ctx || ctx.done) return; ctx.done = true;
    if (ctx.season !== C.season || (ctx.final ? !inFinal() || ctx.game !== C.final.score[me().league][0] + C.final.score[me().league][1] + 1 : C.final || ctx.round !== C.round)) return;   // a stale match (the career moved on)
    const my = ctx.side || 'A', th = my === 'A' ? 'B' : 'A';
    const opp = ctx.opp, w = G.winner === my ? 0 : opp, mine = ROLES.map(r => G.draft.picks[my][r]), theirs = ROLES.map(r => G.draft.picks[th][r]);
    if (!ctx.auto) { C.stats.recent.push(mine); C.stats.recent = C.stats.recent.slice(-20);
      for (const id of mine) { const z = C.stats.champs[id] || (C.stats.champs[id] = { g: 0, w: 0 }); z.g++; if (w === 0) z.w++; } }
    record(0, opp, w, { [opp]: theirs }, ctx.final);
    C.res[C.res.length - 1].you = { nexus: { ...G.nexus }, mine, theirs, auto: !!ctx.auto, side: my };
    if (ctx.final) { const L = me().league, F = C.final; F.score[L][F.pairs[L][0] === w ? 0 : 1]++; C.stats.elo.push(me().rating);
      if (Math.max(...F.score[L]) >= FINAL_TO) { F.done[L] = true; endSeason(); } save(); return; }
    playRest(); C.stats.elo.push(me().rating); C.round++;
    if (C.round >= ROUNDS) startFinals();
    save();
  };
  function play(auto) {
    const o = nextOpp(), fin = inFinal(), sc = fin ? C.final.score[me().league] : null;
    const prev = fin ? C.res.filter(m => m.s === C.season && m.f && m.you).pop() : null;   // the last game of this final
    // v18: your side is random; in a final series game 1 is random, then the sides alternate
    const side = prev && prev.you.side ? (prev.you.side === 'A' ? 'B' : 'A') : crng() < .5 ? 'A' : 'B';
    window.NEXT_CAREER = { opp: o.id, season: C.season, round: C.round, level: fin ? 'hard' : levelOf(o), auto, side, names: side === 'A' ? { A: me().short, B: o.short } : { A: o.short, B: me().short },
      final: fin, game: fin ? sc[0] + sc[1] + 1 : 0, revenge: prev && prev.w === 0 ? prev.you.mine : null };
    close(); newMatch(auto ? 'watch' : 'play', Math.floor(crng() * 0x7fffffff)); save();
  }

  // ── screens ──
  const css = `
  #cov { z-index: 40; } #cov .box { width: min(980px, 100%); }
  .ctabs { display: flex; gap: 6px; flex-wrap: wrap; } .ctabs button.on { border-color: var(--gold); color: var(--gold); }
  .chead { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 6px; } .chead h2 { margin: 0; }
  .cgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 10px; }
  .ccard { background: var(--panel2); border: 1px solid var(--line); border-radius: 12px; padding: 10px; display: flex; flex-direction: column; gap: 6px; }
  .ccard h3 { margin: 0; font-family: var(--display); font-weight: 400; letter-spacing: .3px; }
  .cport { display: inline-flex; flex-direction: column; align-items: center; width: 52px; font-size: 11px; text-align: center; position: relative; }
  .cport img { width: 40px; height: 40px; border-radius: 50%; border: 2px solid var(--line); background: #0b1120; object-fit: cover; }
  .cport.sig img { border-color: var(--gold); } .cport.no img { filter: grayscale(1); opacity: .5; } .cport.no::after { content: '✖'; position: absolute; top: 8px; color: var(--bad); font-size: 22px; }
  .cport b { font-weight: 700; } .crow { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; } .crow .rl { width: 58px; color: var(--dim); font-size: 12px; }
  .ctable { width: 100%; border-collapse: collapse; font-size: 13px; } .ctable td, .ctable th { padding: 4px 6px; border-bottom: 1px solid var(--line); text-align: left; }
  .ctable tr.me td { color: var(--gold); font-weight: 800; } .ctable .up { color: var(--good); } .ctable .down { color: var(--bad); }
  .cnote { color: var(--dim); font-size: 12px; margin: 0; } .cwin { color: var(--good); } .closs { color: var(--bad); }
  .cbig { font-family: var(--display); font-size: 22px; } .cacts { display: flex; gap: 8px; flex-wrap: wrap; }
  .cnews { border: 1px solid var(--gold); border-radius: 12px; padding: 10px; background: #2a2410; }
  #cov input { background: var(--panel2); color: var(--text); border: 1px solid var(--line); border-radius: 8px; padding: 8px; font: inherit; }`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
  const ov = Object.assign(document.createElement('div'), { id: 'cov', className: 'overlay', hidden: true }); document.body.appendChild(ov);
  function close() { ov.hidden = true; ov.innerHTML = ''; }

  const port = (id, cls = '', note = '') => `<span class="cport ${cls}" title="${esc(DEF[id].name)} · ${DEF[id].role}"><img src="${pic(id)}" alt=""><b>${esc(DEF[id].name)}</b>${note}</span>`;
  const rec = id => { const s = standings(team(id).league).find(r => r.t.id === id); return s ? `${s.w}–${s.l}` : '0–0'; };
  const lvl = t => levelOf(t) === 'hard' ? 'AI hard' : 'AI medium';
  function scout(t, full) {
    const plays = yourPlays(), h2h = C.res.filter(m => (m.a === 0 && m.b === t.id) || (m.b === 0 && m.a === t.id)), hw = h2h.filter(m => m.w === 0).length;
    const ban = t.habit === 'target' ? yourTop(3) : t.habit === 'deny' ? ROLES.map(r => yourTop(1, r)[0]).filter(Boolean).slice(0, 3) : [];
    return `<div class="ccard"><div class="chead"><h3>${esc(t.name)}</h3><span class="cnote">${LEAGUES[t.league]} · rating <b>${t.rating}</b> · ${rec(t.id)} this season · ${lvl(t)}</span></div>
      <div class="cnote"><b>Favourites</b> (gold ring: signature)</div>
      ${ROLES.map(r => `<div class="crow"><span class="rl">${r}</span>${Object.keys(t.pool).filter(id => DEF[id].role === r).sort((a, b) => t.pool[b] - t.pool[a]).map(id => port(id, id === t.sig ? 'sig' : '')).join('')}${t.dislikes.filter(id => DEF[id].role === r).map(id => port(id, 'no')).join('')}</div>`).join('')}
      <p class="cnote"><b>Never picks</b> (✖): ${t.dislikes.map(id => DEF[id].name).join(', ')}; it avoids them in every draft.</p>
      <p class="cnote"><b>Ban habit — ${HABITS[t.habit].name}</b>: ${HABITS[t.habit].t}.${ban.length ? ` Likely to ban: <b>${ban.map(id => DEF[id].name).join(', ')}</b>.` : t.habit !== 'maps' && !Object.keys(plays).length ? ' You have no record yet, so it bans for the maps.' : ''}</p>
      ${full && t.recent.length ? `<div class="cnote"><b>Recent drafts</b></div>${t.recent.slice(-3).reverse().map(dr => `<div class="crow">${dr.map(id => port(id)).join('')}</div>`).join('')}` : ''}
      ${full ? `<p class="cnote">Against you: ${h2h.length ? `${hw}–${h2h.length - hw}` : 'never met'}.</p>` : ''}</div>`;
  }
  function table(L) {
    const st = standings(L), played = C.res.filter(m => m.s === C.season).length ? '' : '';
    return `<div class="ccard"><h3>${LEAGUES[L]}</h3><table class="ctable"><tr><th>#</th><th>Team</th><th>W–L</th><th>Rating</th></tr>${st.map((r, i) => `<tr class="${r.t.human ? 'me' : ''}"><td>${i + 1}${i < 2 ? ' <span class="up">🏆</span>' : L === 1 && i === 5 ? ' <span class="down">▼</span>' : ''}</td><td>${esc(r.t.name)}</td><td>${r.w}–${r.l}</td><td>${r.t.rating}</td></tr>`).join('')}</table>${played}
      <p class="cnote">🏆 The top two play a best-of-3 final for the title. ${L === 0 ? '▲ The Rookie champion goes up to the Pro League.' : '▼ The last goes down to the Rookie League.'}</p></div>`;
  }
  function lastRound() {
    const r = C.round ? C.round - 1 : null, s = r === null ? C.season - 1 : C.season, rr = r === null ? ROUNDS - 1 : r, ms = C.res.filter(m => m.s === s && m.r === rr);
    if (!ms.length) return '';
    return `<div class="ccard"><h3>Results · season ${s}, round ${rr + 1}</h3>${ms.map(m => `<div class="${m.a === 0 || m.b === 0 ? (m.w === 0 ? 'cwin' : 'closs') : ''}">${esc(team(m.a).name)} – ${esc(team(m.b).name)}: <b>${esc(team(m.w).short)}</b> win${m.you ? ` (nexus ${m.you.side === 'B' ? m.you.nexus.B : m.you.nexus.A} : ${m.you.side === 'B' ? m.you.nexus.A : m.you.nexus.B}${m.you.side === 'B' ? ', you were Red' : ''}${m.you.auto ? ', played by the AI' : ''})` : ''}</div>`).join('')}</div>`;
  }
  function finalsCard() { const F = C.final;
    return `<div class="ccard"><h3>Finals · best of 3</h3>${[0, 1].map(L => { const [a, b] = F.pairs[L], g = C.res.filter(x => x.s === C.season && x.f && [x.a, x.b].includes(a) && [x.a, x.b].includes(b));
      return `<div><b>${LEAGUES[L]}</b>: ${esc(team(a).name)} <b>${F.score[L][0]}–${F.score[L][1]}</b> ${esc(team(b).name)}${F.done[L] ? ` · <b>${esc(finalWinner(L).short)}</b> win` : ''}${g.length ? `<div class="cnote">${g.map((x, i) => `game ${i + 1}: ${esc(team(x.w).short)}`).join(', ')}</div>` : ''}</div>`; }).join('')}</div>`; }
  function spark(xs) { if (xs.length < 2) return ''; const lo = Math.min(...xs) - 10, hi = Math.max(...xs) + 10, W = 260, H = 60;
    const pts = xs.map((x, i) => `${(i / (xs.length - 1) * W).toFixed(1)},${(H - (x - lo) / (hi - lo) * H).toFixed(1)}`).join(' ');
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;height:${H}px"><polyline points="${pts}" fill="none" stroke="var(--gold)" stroke-width="2"/></svg>`; }

  function open() {
    load(); ov.hidden = false; ov.innerHTML = ''; hideTip();
    if (!C) { const box = h(`<div class="box"><h2>Career</h2>
      <p>Manage a team through two leagues of six. <b>Only you play</b>: your team has no stats and no penalties, so skill alone decides. The AI teams each have favourite champions, a signature champion, champions they never pick, a ban habit and an AI level, so scout them before each match and draft against them.</p>
      <p class="cnote">Season: 5 rounds, everyone in your league once, then a best-of-3 final between the top two. The Rookie champion goes up, the Pro League's last goes down. An Elo rating follows every result. Saved in this browser.</p>
      <div class="cacts"><input id="cname" maxlength="16" placeholder="Team name (e.g. Augurs)"><button class="primary" id="cstart">Start career</button><button id="cclose">Back</button></div></div>`);
      box.querySelector('#cstart').addEventListener('click', () => { newCareer(box.querySelector('#cname').value); open(); });
      box.querySelector('#cclose').addEventListener('click', close); ov.appendChild(box); return; }
    const m = me(), o = nextOpp(), tabs = [['next', 'Next match'], ['leagues', 'Leagues'], ['teams', 'Scout all'], ['you', 'Your record']];
    let body = '';
    if (VIEW.tab === 'next') {
      const L = C.last && !C.last.seen ? C.last : null, fin = inFinal(), fs = fin ? C.final.score[m.league] : [0, 0], first = fin && C.final.pairs[m.league][0] === 0, myScore = first ? fs : [fs[1], fs[0]];
      const pg = fin ? C.res.filter(x => x.s === C.season && x.f && x.you).pop() : null, revengeNote = pg && pg.w === 0 ? ` Expect its two bans among ${pg.you.mine.map(id => DEF[id].name).join(', ')}.` : '';
      body = `${L ? `<div class="cnews"><b>Season ${L.season} over.</b> You finished <b>${L.pos}.</b> in the ${LEAGUES[L.league]}${L.youMoved === 'up' ? ' and <b class="cwin">go up to the Pro League!</b>' : L.youMoved === 'down' ? ' and <b class="closs">go down to the Rookie League</b>.' : '.'} Finals: ${(L.finals || []).map(f => `${esc(f.a)} ${f.sa}–${f.sb} ${esc(f.b)}`).join(' · ')}. Champions: ${esc(L.champ[0])} (Rookie), ${esc(L.champ[1])} (Pro). Up: ${esc(L.up)}, down: ${esc(L.down)}.${L.changes ? `<div class="cnote">Pool changes: ${L.changes.map(esc).join('; ')}</div>` : ''}</div>` : ''}
        <div class="cgrid"><div class="ccard"><h3>${fin ? `${LEAGUES[m.league]} final · game ${fs[0] + fs[1] + 1} · best of 3` : `Round ${C.round + 1} of ${ROUNDS}`}</h3><div class="cbig">${esc(m.short)} vs ${esc(o.short)}${fin ? ` <span style="color:var(--gold)">${myScore[0]}–${myScore[1]}</span>` : ''}</div>
          ${fin ? `<p class="cnote">The title${m.league === 0 ? ' and promotion to the Pro League' : ''} for the first to win 2 games. The opponent plays on AI hard, and after losing a game it bans what beat it.${revengeNote}</p>` : ''}
          <p class="cnote">Your side (Blue or Red) is drawn at random; in a final the sides alternate. Win chance by rating alone: ${Math.round(100 * expect(m.rating, o.rating))}% (${m.rating} vs ${o.rating}). Win: about +${Math.round(K_ELO * (1 - expect(m.rating, o.rating)))}, loss: −${Math.round(K_ELO * expect(m.rating, o.rating))}.</p>
          <div class="cacts"><button class="primary" id="cplay">Play the match</button><button id="cauto" title="Watch your team played by the hard AI; it counts, but not in your champion record">Let the AI play it</button></div></div>
          ${fin ? finalsCard() : lastRound()}</div>${scout(o, true)}`;
      if (L) L.seen = true, save();
    } else if (VIEW.tab === 'leagues') body = `<div class="cgrid">${table(m.league)}${table(1 - m.league)}</div>${C.final ? finalsCard() : lastRound()}`;
    else if (VIEW.tab === 'teams') body = `<p class="cnote">Every AI team's identity. Teams sometimes change a favourite between seasons.</p><div class="cgrid">${C.teams.filter(t => !t.human).sort((a, b) => a.league - b.league || b.rating - a.rating).map(t => scout(t, false)).join('')}</div>`;
    else { const ch = Object.entries(C.stats.champs).sort((a, b) => b[1].g - a[1].g);
      body = `<div class="cgrid"><div class="ccard"><h3>Rating ${m.rating}</h3>${spark(C.stats.elo)}<p class="cnote">Rank ${[...C.teams].sort((a, b) => b.rating - a.rating).findIndex(t => t.human) + 1} of ${C.teams.length} by rating · trophies: ${C.trophies.length ? C.trophies.map(esc).join(', ') : 'none yet'}</p>
        ${C.seasons.length ? `<p class="cnote">${C.seasons.map(s => `Season ${s.season}: ${s.pos}. in the ${LEAGUES[s.league]}${s.youMoved ? (s.youMoved === 'up' ? ' ▲' : ' ▼') : ''}`).join(' · ')}</p>` : ''}</div>
        <div class="ccard"><h3>Your champions</h3>${ch.length ? `<table class="ctable"><tr><th>Champion</th><th>Games</th><th>Won</th></tr>${ch.map(([id, z]) => `<tr><td>${esc(DEF[id].name)} <span class="cnote">${DEF[id].role}</span></td><td>${z.g}</td><td>${Math.round(100 * z.w / z.g)}%</td></tr>`).join('')}</table>` : '<p class="cnote">No matches yet.</p>'}
        <p class="cnote">Teams with the <i>Targets you</i> and <i>Denies roles</i> habits read your last 8 matches.</p></div></div>`; }
    const box = h(`<div class="box"><div class="chead"><h2>Career · ${esc(m.name)}</h2><span class="cnote">Season ${C.season} · ${LEAGUES[m.league]} · rating <b>${m.rating}</b> · ${rec(0)}</span></div>
      <div class="ctabs">${tabs.map(([k, n]) => `<button data-tab="${k}" class="${VIEW.tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>${body}
      <div class="cacts"><button id="cclose">Close (free play)</button><button id="cnew">New career</button></div></div>`);
    box.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { VIEW.tab = b.dataset.tab; open(); }));
    const pl = box.querySelector('#cplay'); if (pl) pl.addEventListener('click', () => play(false));
    const au = box.querySelector('#cauto'); if (au) au.addEventListener('click', () => play(true));
    box.querySelector('#cclose').addEventListener('click', close);
    box.querySelector('#cnew').addEventListener('click', () => { if (confirm('Start a new career? The current one is lost.')) { try { localStorage.removeItem(KEY); } catch (e) { } C = null; VIEW.tab = 'next'; open(); } });
    ov.appendChild(box); ov.scrollTop = 0;
  }
  window.CAREER_OPEN = () => { VIEW.tab = 'next'; open(); };
  window.CAREER = { open, get data() { return C; }, standings, reset: () => { try { localStorage.removeItem(KEY); } catch (e) { } C = null; } };
  document.getElementById('b-career').addEventListener('click', () => window.CAREER_OPEN());
})();
