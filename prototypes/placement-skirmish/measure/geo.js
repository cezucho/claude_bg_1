// Measures how much geometry work the placement game asks for: battles per stage, what makes a new battle start,
// how much the players re-place in stages 2-3, and how often abilities are lit by the AI's placement vs a random one.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html') + ''); await p.waitForTimeout(400);
  const out = await p.evaluate(([n, seed]) => {
    const GEO = new Set(['front', 'behind', 'side', 'pack', 'alone', 'foeAdj', 'noFoeAdj', 'foes2', 'deep', 'home']), TER = new Set(['forest', 'water', 'hill', 'fire']), STATE = new Set(['foeHurt', 'hurt']);
    const kindOf = c => { const cs = conds(c); return cs.some(x => STATE.has(x)) ? 'state' : cs.every(x => x === 'none') ? 'always' : cs.some(x => TER.has(x)) ? 'terrain' : 'geometry'; };
    const S = [0, 1, 2].map(() => ({ stages: 0, battles: {}, cont: { moved: 0, deathOnly: 0, hpOnly: 0 }, freshKind: {}, freshOwnerMoved: 0, fresh: 0, inBattleMoves: 0,
      alive: 0, movedUnits: 0, apLeft: 0, apMax: 0, fired: 0, firedStill: 0, firedStillLitAtStart: 0, lit1: 0, unl1: 0, litR: 0, unlR: 0, condAct: {}, condRnd: {} }));
    let starts = [], stageStart = null;
    window.PROBE = { start: (nb, us, dead) => starts.push({ nb, us, dead: new Set(dead) }) };
    window.ONSTAGE = () => { const W = boardWorld(); stageStart = new Map(G.units.filter(u => !u.dead && u.pos).map(u => [u.id, { pos: [...u.pos], lit: new Set(litKeys(u, W, STAGE_K[G.stage])) }])); };
    let simHook = null; const mine = () => { const s = G.stage, X = S[s], res = G.res; X.stages++; X.battles[res.battles] = (X.battles[res.battles] || 0) + 1;
      // why each extra battle started
      for (let i = 1; i < starts.length; i++) { const a = starts[i - 1], c = starts[i]; const fresh = c.us.flatMap(u => u.fresh.map(k => ({ u, k }))); if (!fresh.length) continue;
        const pa = new Map(a.us.map(u => [u.id, u.pos])), moved = c.us.some(u => pa.has(u.id) && (pa.get(u.id)[0] !== u.pos[0] || pa.get(u.id)[1] !== u.pos[1])), died = c.dead.size > a.dead.size;
        X.cont[moved ? 'moved' : died ? 'deathOnly' : 'hpOnly']++;
        for (const { u, k } of fresh) { const unit = G.units[u.id], kd = kindOf(abCond(unit, k)); X.freshKind[kd] = (X.freshKind[kd] || 0) + 1; X.fresh++; if (pa.has(u.id) && (pa.get(u.id)[0] !== u.pos[0] || pa.get(u.id)[1] !== u.pos[1])) X.freshOwnerMoved++; } }
      for (const e of res.ev) { if (!e.k || !['q', 'w', 'e', 'r'].includes(e.k)) continue; X.inBattleMoves += 0; }
      X.inBattleMoves += res.ev.reduce((t, e) => t + (e.moves ? e.moves.length : 0), 0);
      // re-placing effort (stages 2-3) and what fired without moving
      const alive = G.units.filter(u => !u.dead && u.pos); X.alive += alive.length; X.movedUnits += alive.filter(u => G.moved.has(u.id)).length;
      for (const t of ['A', 'B']) { X.apLeft += Math.max(0, G.ap[t]); X.apMax += CFG.ap[s] + (t === G.first ? 0 : CFG.secondAp) + (s === 2 && G.raised && t !== G.raised ? CFG.raiseAp : 0); }
      for (const e of res.ev) if (['q', 'w', 'e', 'r'].includes(e.k)) { X.fired++; const u = G.units[e.actor]; if (!G.moved.has(u.id) && stageStart && stageStart.has(u.id)) { X.firedStill++; if (stageStart.get(u.id).lit.has(e.k)) X.firedStillLitAtStart++; } }
      // lit at battle 1: the AI's placement vs a random one
      const b1 = starts.find(x => x.nb === 0); if (b1) for (const u of b1.us) { const unit = G.units[u.id]; X.unl1 += STAGE_K[s].length; X.lit1 += u.lit.length;
        for (const k of STAGE_K[s]) for (const c of conds(abCond(unit, k))) { const r = X.condAct[c] || (X.condAct[c] = [0, 0]); r[1]++; if (condOk(unit, c, boardWorld())) r[0]++; } }
      const save = G.units.map(u => u.pos), blocked = new Set([...G.walls, ...G.objs.map(o => K(o.pos))]);
      for (let rep = 0; rep < 4; rep++) { const free = HEXES.filter(h => !blocked.has(K(h))).sort(() => Math.random() - .5);
        alive.forEach((u, i) => { u.pos = free[i]; }); const W = boardWorld();
        for (const u of alive) { X.unlR += STAGE_K[s].length; X.litR += litKeys(u, W, STAGE_K[s]).length;
          for (const k of STAGE_K[s]) for (const c of conds(abCond(u, k))) { const r = X.condRnd[c] || (X.condRnd[c] = [0, 0]); r[1]++; if (condOk(u, c, W)) r[0]++; } } }
      G.units.forEach((u, i) => { u.pos = save[i]; });
      starts = []; };
    Object.defineProperty(window, 'ONBATTLE', { configurable: true, get: () => () => { if (simHook) simHook(); mine(); }, set: f => { simHook = f; } });
    simulate(n, seed, {});
    return S; }, [+process.argv[2] || 40, +process.argv[3] || 11]);
  console.log(JSON.stringify(out)); await b.close(); })();
