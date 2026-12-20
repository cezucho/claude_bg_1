// Team A plays stage 1 like the hard AI, then in stages 2-3 moves nobody (it only places returning champions).
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html') + ''); await p.waitForTimeout(400);
  const out = await p.evaluate(([n, seed, lazy]) => {
    const R = { n, winA: 0, firedA: [0, 0, 0], firedB: [0, 0, 0], battles: [0, 0, 0], stageWinA: [0, 0, 0], stageWinB: [0, 0, 0] };
    const orig = aiChoose;
    if (lazy) aiChoose = t => { if (t !== 'A' || G.stage === 0) return orig(t); if (!benched('A')) return null; return options('A').filter(m => !m.u.pos).sort((x, y) => x.cost - y.cost)[0] || null; };
    let simHook = null;
    Object.defineProperty(window, 'ONBATTLE', { configurable: true, get: () => () => { if (simHook) simHook(); const s = G.stage; R.battles[s] += G.res.battles;
      for (const e of G.res.ev) if (['q', 'w', 'e', 'r'].includes(e.k)) (G.units[e.actor].team === 'A' ? R.firedA : R.firedB)[s]++; }, set: f => { simHook = f; } });
    const r = simulate(n, seed, {});
    return { R, head: Object.keys(r).slice(0, 12), win: r.winA ?? r.A ?? null, line: JSON.stringify(r).slice(0, 300) }; }, [+process.argv[2], +process.argv[3], process.argv[4] === 'lazy']);
  console.log(JSON.stringify(out)); await b.close(); })();
