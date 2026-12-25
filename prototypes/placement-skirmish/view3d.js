// AUGURY · placement prototype · the 3D view (v17, D-112): the same game drawn as toon figurines on a living hex island.
// The rules, the panels, the casters and the log are untouched; this file only replaces the board.
// view3d.js: scene, board, labels, input, camera. view3d-figures.js: champions and objectives. view3d-fx.js: effects
// and the battle playback. Needs three3d.js (Three.js r170 + bloom, bundled as one classic script, MIT).
(() => {
'use strict';
const V = window.V3K = window.V3K || {};
const TH = window.THREE;
const LS = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch (e) { return d; } };
const SS = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
V.on = LS('augury-place-view', '3d') === '3d' && !!TH;
V.q = LS('augury-3d-q', innerWidth < 700 || innerHeight < 500 ? 'low' : 'high');
V.cineOn = LS('augury-place-cine', 'on') === 'on';
const HI = V.q === 'high';
V.HI = HI;
const V3 = TH ? TH.Vector3 : null, TAU = Math.PI * 2, SQ3 = Math.sqrt(3);
V.TAU = TAU;
let seed = 20261223; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const rr = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)];
Object.assign(V, { rnd, rr, pick });
const KK = h => h[0] + ',' + h[1];
// hex (axial) → world: team A's back row (r = -2) is nearest the camera, as in the 2D board
const hp = h => new V3(SQ3 * (h[0] + h[1] / 2), 0, -1.5 * h[1]);
V.hp = hp; V.KK = KK;

// ───────── page: the toggle, the canvas, the overlays ─────────
const css = document.createElement('style');
css.textContent = `
.vsw { display: inline-flex; border: 1px solid var(--line); border-radius: 9px; overflow: hidden; } .vsw button { border: 0; border-radius: 0; padding: 4px 10px; background: #141b33; color: var(--dim); }
.vsw button.on { background: linear-gradient(180deg, #f6d27a, #c99632); color: #241500; }
.boardwrap.v3 { aspect-ratio: 5 / 4; max-height: calc(100vh - 230px); min-height: 300px; overflow: hidden; background: #141a30; }
.boardwrap.v3 svg#board { display: none; }
#c3d { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: none; border-radius: 14px; }
#lab3d { position: absolute; inset: 0; pointer-events: none; overflow: hidden; border-radius: 14px; }
#lab3d > div { position: absolute; left: 0; top: 0; will-change: transform; }
.u3 { transition: opacity .3s; } .u3.quiet { opacity: 0; }   /* v27: hidden in battle unless it changes */
.u3 { transform: translate(-50%, -100%); display: flex; flex-direction: column; align-items: center; gap: 1px; font: 800 11px Nunito, sans-serif; }
.u3 .lit { font: 400 15px var(--display); color: #ffe07a; text-shadow: 0 0 3px #0b1020, 0 0 3px #0b1020, 0 1px 0 #0b1020; letter-spacing: .06em; }
.u3 .row { display: flex; align-items: center; gap: 2px; } .u3 .ini { font: 800 10px var(--mono); color: #fff; background: #0b1020d0; border-radius: 4px; padding: 0 3px; }
.u3 .bar { position: relative; width: 44px; height: 8px; border-radius: 4px; background: #0b1020e0; border: 1px solid #0b1020; overflow: hidden; }
.u3 .bar i { position: absolute; inset: 0 auto 0 0; transition: width .25s; } .u3.A .bar i { background: linear-gradient(180deg, #8fd0ff, #3d8bff); } .u3.B .bar i { background: linear-gradient(180deg, #ffb29a, #ff5a4a); }
.u3 .bar u { position: absolute; inset: 0 auto 0 0; background: #ffffffaa; text-decoration: none; transition: width .6s .25s; }
.u3 .bar s { position: absolute; top: 0; bottom: 0; background: repeating-linear-gradient(90deg, #dff4ff 0 3px, #9fd8ff 3px 5px); opacity: .9; }
.u3 .hpn { font: 800 10px var(--mono); color: #fff; text-shadow: 0 0 3px #000, 0 0 3px #000; min-width: 14px; }
.u3 .sts { font-size: 12px; line-height: 13px; filter: drop-shadow(0 0 2px #000); } .u3 .sts:empty { display: none; }
.u3 .dd { font: 800 15px var(--mono); text-shadow: 0 0 3px #0b1020, 0 0 3px #0b1020; } .u3 .dd:empty { display: none; }
.u3.act .bar { box-shadow: 0 0 8px #ffe07a; } .u3.late { opacity: .55; }
.o3 { transform: translate(-50%, -100%); display: flex; flex-direction: column; align-items: center; font: 800 10px Nunito; color: #e6dcff; text-shadow: 0 0 3px #000; }
.o3 .bar { position: relative; width: 52px; height: 7px; border-radius: 4px; background: #0b1020e0; overflow: hidden; } .o3 .bar i { position: absolute; inset: 0 auto 0 0; }
.h3 { transform: translate(-50%, -50%); text-align: center; line-height: 1.05; }
.h3 b { display: block; font: 400 18px var(--display); color: #ffe07a; text-shadow: 0 0 4px #0b1020, 0 0 4px #0b1020, 0 1px 0 #000; } .h3 b.no { color: #8a93b0; font-size: 15px; }
.h3 i { font: 800 10px var(--mono); font-style: normal; color: #f1c35a; text-shadow: 0 0 3px #000, 0 0 3px #000; } .h3 .hint { font: 800 11px Nunito; color: #f1c35a; }
.p3 { transform: translate(-50%, -50%); font: 400 22px var(--display); white-space: nowrap; text-shadow: 0 2px 0 #000, 0 0 10px currentColor; }
.p3.s { font-size: 15px; } .p3.big { font-size: 28px; }
.p3.tg { border: 2.5px solid; border-radius: 10px; padding: 0 8px; text-shadow: 0 1px 0 #000; line-height: 1.25; }   /* v26: plate = team, text = good/bad */
.bn3 { transform: translate(-50%, -100%); white-space: nowrap; font: 400 15px var(--display); color: #ffe07a; background: #0b0f16e6; border: 2px solid #ffe07a; border-radius: 9px; padding: 1px 9px; }
.bn3.st { color: #ffb3d1; border-color: #ff7aa8; background: #2a0f1ce8; }
.bn3.x { font-size: 17px; color: #fff; background: #3a0a10ee; border-color: #ff4a5a; box-shadow: 0 0 16px #ff4a5a99; } .big3.x { color: #ff8a8a; text-shadow: 0 3px 0 #000, 0 0 18px #ff2a3a; }
.bn3.tA { border-color: #4aa8ff; background: #0b2648f2; } .bn3.tB { border-color: #ff8a3d; background: #46180af2; } .bn3.st, .bn3.x { color: #ff5c5c; } .bn3.tA.x { box-shadow: 0 0 16px #4aa8ff99; } .bn3.tB.x { box-shadow: 0 0 16px #ff8a3d99; }   /* v26: plate = team, text = good/bad */
.bn3.R { font-size: 18px; border-color: #ff9a3c; color: #ffd27a; box-shadow: 0 0 14px #ff9a3c88; }
.big3 { position: absolute; left: 50% !important; top: 42% !important; transform: translate(-50%, -50%) !important; text-align: center; font: 400 34px var(--display); color: #ffe07a; text-shadow: 0 3px 0 #000, 0 0 18px #ff9a3c; white-space: nowrap; }
.big3 small { display: block; font: 800 13px Nunito; color: #fff; text-shadow: 0 1px 2px #000; letter-spacing: .1em; }
.a3 { transform: translate(-50%, -50%); font: 400 13px var(--display); color: #ffe07a; background: #0b0f16; border: 2px solid; border-radius: 50%; width: 22px; height: 22px; line-height: 19px; text-align: center; }
#fl3d { position: absolute; inset: 0; pointer-events: none; opacity: 0; mix-blend-mode: screen; border-radius: 14px; }
#sp3d { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.lb3 { position: absolute; left: 0; right: 0; height: 0; background: #000; transition: height .3s ease; pointer-events: none; z-index: 2; } #lb3t { top: 0; } #lb3b { bottom: 0; }
.boardwrap.cine .lb3 { height: 9%; } .boardwrap.cine .mapname { opacity: 0; }
.v3tools { position: absolute; right: 8px; bottom: 8px; display: flex; gap: 4px; z-index: 3; } .v3tools button { padding: 3px 8px; font-size: 11px; opacity: .85; }
@media (orientation: landscape) and (max-height: 520px) { .boardwrap.v3 { aspect-ratio: auto; max-height: none; min-height: 0; } .u3 .bar { width: 34px; height: 6px; } .u3 .lit { font-size: 12px; } .h3 b { font-size: 14px; } .v3tools { display: none; } }
@media (max-width: 640px) { .boardwrap.v3 { aspect-ratio: 4 / 4.2; max-height: none; } .u3 .bar { width: 36px; } .u3 .lit { font-size: 13px; } .big3 { font-size: 24px; } }
`;
document.head.appendChild(css);
const wrap = document.querySelector('.boardwrap');
const sw = document.createElement('div'); sw.className = 'vsw'; sw.innerHTML = '<button data-v="2d" title="The flat board">2D</button><button data-v="3d" title="Toon figurines on a 3D island">3D</button>';
document.querySelector('header h1').after(sw);
sw.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; setOn(b.dataset.v === '3d'); });
function paintSwitch() { sw.querySelectorAll('button').forEach(b => b.classList.toggle('on', (b.dataset.v === '3d') === V.on)); }
paintSwitch();
if (!TH) { sw.style.display = 'none'; return; }

let canvas, labels, flashEl, speedCv, speedG, inited = false, raf = 0;
function setOn(on) {
  if (on === V.on) return; V.on = on; SS('augury-place-view', on ? '3d' : '2d'); paintSwitch();
  if (on) { init(); wrap.classList.add('v3'); canvas.style.display = labels.style.display = tools.style.display = ''; start(); }
  else { wrap.classList.remove('v3', 'cine'); if (canvas) { canvas.style.display = labels.style.display = 'none'; tools.style.display = 'none'; } cancelAnimationFrame(raf); raf = 0; if (V.playing) V.abortPlay(); }
  if (typeof render === 'function' && typeof G !== 'undefined' && G) render();
}
let tools;
function makeDom() {
  canvas = document.createElement('canvas'); canvas.id = 'c3d';
  labels = document.createElement('div'); labels.id = 'lab3d';
  flashEl = document.createElement('div'); flashEl.id = 'fl3d';
  speedCv = document.createElement('canvas'); speedCv.id = 'sp3d'; speedG = speedCv.getContext('2d');
  const lt = document.createElement('div'); lt.className = 'lb3'; lt.id = 'lb3t'; const lb = document.createElement('div'); lb.className = 'lb3'; lb.id = 'lb3b';
  tools = document.createElement('div'); tools.className = 'v3tools';
  tools.innerHTML = `<button id="b3-cine">Cinematic: ${V.cineOn ? 'on' : 'off'}</button><button id="b3-q">Quality: ${V.q}</button><button id="b3-cam" title="Drag: turn · right-drag, Shift-drag, two fingers or arrow keys: move · wheel or pinch: zoom · double-click: reset">Reset camera</button>`;
  wrap.prepend(canvas); wrap.appendChild(flashEl); wrap.appendChild(speedCv); wrap.appendChild(labels); wrap.appendChild(lt); wrap.appendChild(lb); wrap.appendChild(tools);
  tools.querySelector('#b3-cine').onclick = e => { V.cineOn = !V.cineOn; SS('augury-place-cine', V.cineOn ? 'on' : 'off'); e.target.textContent = 'Cinematic: ' + (V.cineOn ? 'on' : 'off'); };
  tools.querySelector('#b3-q').onclick = () => { SS('augury-3d-q', HI ? 'low' : 'high'); location.reload(); };
  tools.querySelector('#b3-cam').onclick = () => camReset();
  V.flashEl = flashEl;
}

// ───────── renderer, scene, light ─────────
let renderer, scene, camera, composer = null;
const U = { time: { value: 0 } }; V.U = U;
let TEX, grad;
function ctex(w, h, draw, rep = [1, 1], srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new TH.CanvasTexture(c); if (srgb) t.colorSpace = TH.SRGBColorSpace; t.wrapS = t.wrapT = TH.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 4; return t; }
V.ctex = ctex;
const strokes = (g, w, h, n, cols, len, wid, ang = -Math.PI / 2, spread = .9) => { g.lineCap = 'round';
  for (let i = 0; i < n; i++) { g.strokeStyle = pick(cols); g.lineWidth = wid * rr(.6, 1.4); const x = rnd() * w, y = rnd() * h, a = ang + (rnd() - .5) * spread, l = len * rr(.5, 1.5);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } };
const blobs = (g, w, h, n, col, r0, r1) => { for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, r = rr(r0, r1), gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } };
const dots = (g, w, h, n, cols, r0, r1) => { for (let i = 0; i < n; i++) { g.fillStyle = pick(cols); g.beginPath(); g.arc(rnd() * w, rnd() * h, rr(r0, r1), 0, TAU); g.fill(); } };
const cracks = (g, w, h, n, col, wid, seg = 6) => { g.strokeStyle = col; g.lineWidth = wid; g.lineJoin = 'round';
  for (let i = 0; i < n; i++) { let x = rnd() * w, y = rnd() * h, a = rnd() * TAU; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < seg; k++) { a += rr(-.8, .8); x += Math.cos(a) * rr(6, 16); y += Math.sin(a) * rr(6, 16); g.lineTo(x, y); } g.stroke(); } };
function makeTextures() {
  TEX = {
    grass: ctex(256, 256, (g, w, h) => { g.fillStyle = '#69a843'; g.fillRect(0, 0, w, h); blobs(g, w, h, 30, 'rgba(40,90,30,.35)', 20, 50); blobs(g, w, h, 25, 'rgba(190,230,110,.25)', 15, 40);
      strokes(g, w, h, 2200, ['#5a9a38', '#77b94b', '#8acb58', '#4c8730', '#9ed465', '#6db043'], 6, 2); dots(g, w, h, 40, ['#fff8d8', '#ffd76a', '#ff9ccf', '#ffffff'], 1.3, 2.4); }),
    grassB: ctex(256, 256, (g, w, h) => { g.fillStyle = '#5f9c40'; g.fillRect(0, 0, w, h); blobs(g, w, h, 30, 'rgba(40,80,30,.35)', 20, 50); blobs(g, w, h, 20, 'rgba(210,220,120,.25)', 15, 40);
      strokes(g, w, h, 2000, ['#548f36', '#6fae46', '#86c255', '#477f2d', '#9acb62'], 6, 2); dots(g, w, h, 25, ['#fff8d8', '#c9a8ff'], 1.3, 2.2); }),
    forest: ctex(256, 256, (g, w, h) => { g.fillStyle = '#3f7530'; g.fillRect(0, 0, w, h); blobs(g, w, h, 30, 'rgba(30,60,20,.45)', 20, 50);
      strokes(g, w, h, 1500, ['#3f7a2e', '#558f3a', '#68a245', '#2f5f24'], 6, 2); dots(g, w, h, 120, ['#8a5a2b', '#a8703a', '#c4873c', '#6d4422'], 1.5, 3.5); }),
    rock: ctex(256, 256, (g, w, h) => { g.fillStyle = '#9b8b73'; g.fillRect(0, 0, w, h); blobs(g, w, h, 40, 'rgba(70,60,50,.35)', 15, 45); blobs(g, w, h, 30, 'rgba(220,210,190,.3)', 10, 35);
      cracks(g, w, h, 26, 'rgba(60,50,42,.8)', 1.6); blobs(g, w, h, 18, 'rgba(110,160,70,.55)', 8, 22); strokes(g, w, h, 300, ['#7cae4e', '#8fc35a'], 4, 1.6); }),
    scorchE: ctex(256, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.shadowColor = '#ff7a1a'; g.shadowBlur = 8; cracks(g, w, h, 18, '#ff8a2a', 2.4, 8); g.shadowBlur = 0; cracks(g, w, h, 10, '#ffd070', 1, 5); blobs(g, w, h, 8, 'rgba(255,110,30,.35)', 10, 25); }, [1, 1], false),
    water: ctex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * .6); gr.addColorStop(0, '#5cc8f2'); gr.addColorStop(1, '#2f86c9'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; for (let i = 0; i < 22; i++) { const y0 = rnd() * h, x0 = rnd() * w, l = rr(20, 60); g.beginPath(); for (let x = 0; x <= l; x += 3) g.lineTo(x0 + x, y0 + Math.sin(x / 6) * 2); g.stroke(); }
      blobs(g, w, h, 14, 'rgba(255,255,255,.18)', 8, 22); }),
    dirt: ctex(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7a5638'); gr.addColorStop(1, '#3f2a1d'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 6; i++) { g.strokeStyle = `rgba(${pick(['40,25,15', '140,100,70', '90,60,40'])},.5)`; g.lineWidth = rr(1, 3); const y = rr(28, h); g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x / 20 + i) * 3); g.stroke(); }
      for (let i = 0; i < 26; i++) { g.fillStyle = pick(['#8d7a6a', '#6b5b4f', '#a59280']); g.beginPath(); g.ellipse(rnd() * w, rr(30, h), rr(4, 9), rr(3, 6), rnd() * 3, 0, TAU); g.fill(); g.strokeStyle = '#2a1c14'; g.lineWidth = 1; g.stroke(); }
      g.fillStyle = '#5e9c3c'; g.fillRect(0, 0, w, 14); for (let x = 0; x < w; x += rr(5, 12)) { g.beginPath(); g.arc(x, 13, rr(3, 7), 0, Math.PI); g.fill(); }
      g.fillStyle = '#7fbf50'; g.fillRect(0, 0, w, 4); }, [3, 1]),
    cliff: ctex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7b6253'); gr.addColorStop(1, '#3a2c2a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) { g.fillStyle = pick(['#8b7464', '#6e5a4e', '#9c8676', '#5b4a42']); const x = rnd() * w, y = rr(20, h), rw = rr(14, 40), rh = rr(10, 26); g.beginPath(); g.roundRect(x, y, rw, rh, 5); g.fill(); g.strokeStyle = '#2b201c'; g.lineWidth = 1.5; g.stroke(); }
      g.fillStyle = '#4f8a35'; g.fillRect(0, 0, w, 16); for (let x = 0; x < w; x += rr(6, 14)) { g.beginPath(); g.arc(x, 15, rr(4, 10), 0, Math.PI); g.fill(); } }, [5, 1]),
    fall: ctex(64, 256, (g, w, h) => { g.fillStyle = '#7fd3ff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${rr(.3, .8)})`; g.fillRect(rnd() * w, rnd() * h, rr(1, 3), rr(20, 70)); } }),
    glow: ctex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }, [1, 1], false),
    star: ctex(128, 128, (g) => { g.translate(64, 64); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 40); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(-64, -64, 128, 128);
      g.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { const l = i % 2 ? 34 : 62; g.rotate(TAU / 8); g.beginPath(); g.moveTo(-3, 0); g.lineTo(0, -l); g.lineTo(3, 0); g.fill(); } }, [1, 1], false),
    ring: ctex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 30, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.7, 'rgba(255,255,255,.9)'); gr.addColorStop(.8, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }, [1, 1], false),
    rune: ctex(256, 256, (g) => { g.translate(128, 128); g.strokeStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 6; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 118, 0, TAU); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 100, 0, TAU); g.stroke();
      g.beginPath(); g.arc(0, 0, 54, 0, TAU); g.stroke(); for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i <= 3; i++) { const a = i * TAU / 3 + k * Math.PI; g.lineTo(Math.sin(a) * 100, -Math.cos(a) * 100); } g.stroke(); }
      g.font = 'bold 16px serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; const gl = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒ'; for (let i = 0; i < 18; i++) { g.save(); g.rotate(i * TAU / 18); g.fillText(gl[i], 0, -104); g.restore(); } }, [1, 1], false),
    crack: ctex(256, 256, (g) => { g.translate(128, 128); g.strokeStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 10; g.lineCap = 'round';
      for (let i = 0; i < 9; i++) { let a = i * TAU / 9 + rr(-.2, .2), x = 0, y = 0; g.beginPath(); g.moveTo(0, 0); for (let k = 0; k < 6; k++) { a += rr(-.5, .5); x += Math.cos(a) * rr(12, 22); y += Math.sin(a) * rr(12, 22); g.lineWidth = 4 - k * .55; g.lineTo(x, y); } g.stroke(); }
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 50); gr.addColorStop(0, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(-60, -60, 120, 120); }, [1, 1], false),
    beam: ctex(64, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${rr(.2, 1)})`; g.fillRect(rnd() * w, rnd() * h, rr(2, 6), rr(20, 90)); } }, [2, 1], false),
    fade: ctex(16, 128, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#fff'); gr.addColorStop(.5, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, [1, 1], false),
    cloud: ctex(128, 128, (g) => { for (let i = 0; i < 9; i++) { const x = rr(35, 93), y = rr(45, 83), r = rr(18, 34), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } }),
    slash: ctex(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.7, 'rgba(255,255,255,.9)'); gr.addColorStop(1, '#fff'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, h * .85); g.quadraticCurveTo(w * .5, h * .05, w, h * .45); g.quadraticCurveTo(w * .55, h * .35, 0, h * .85); g.fill(); }, [1, 1], false),
    hexr: ctex(256, 256, (g) => { g.translate(128, 128); g.strokeStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 12; g.lineWidth = 7; g.beginPath(); for (let i = 0; i <= 6; i++) { const a = i * TAU / 6; g.lineTo(Math.sin(a) * 112, Math.cos(a) * 112); } g.stroke(); }, [1, 1], false),
    wing: ctex(128, 128, (g) => { g.fillStyle = '#ff9a3c'; g.beginPath(); g.ellipse(64, 46, 52, 38, -.3, 0, TAU); g.fill(); g.beginPath(); g.ellipse(58, 96, 32, 26, .4, 0, TAU); g.fill();
      g.strokeStyle = '#2a1a10'; g.lineWidth = 6; g.beginPath(); g.ellipse(64, 46, 52, 38, -.3, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(58, 96, 32, 26, .4, 0, TAU); g.stroke(); }),
    smoke: ctex(64, 64, (g) => { for (let i = 0; i < 6; i++) { const x = rr(20, 44), y = rr(20, 44), r = rr(12, 20), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); } }, [1, 1], false),
  };
  V.TEX = TEX;
}

function initRenderer() {
  renderer = new TH.WebGLRenderer({ antialias: true, canvas, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, HI ? 2 : 1.25));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = TH.PCFSoftShadowMap;
  scene = new TH.Scene(); camera = new TH.PerspectiveCamera(36, 1, .1, 200);
  if (HI) { composer = new TH.EffectComposer(renderer); composer.addPass(new TH.RenderPass(scene, camera));
    composer.addPass(new TH.UnrealBloomPass(new TH.Vector2(512, 512), .45, .45, 1.0)); composer.addPass(new TH.OutputPass()); }
  V.scene = scene; V.camera = camera; V.renderer = renderer;
  makeTextures();
  const sky = ctex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0c1230'); gr.addColorStop(.38, '#2d2f6a'); gr.addColorStop(.62, '#7a4d82'); gr.addColorStop(.8, '#e78a6a'); gr.addColorStop(1, '#ffcf8a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.background = sky; scene.fog = new TH.Fog(0x4a3f74, 22, 50);
  scene.add(new TH.HemisphereLight(0xa9c1ff, 0x5a4232, 1.05));
  const sun = new TH.DirectionalLight(0xffd6a8, 2.4); sun.position.set(-6, 10, 5); sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 34 }); sun.shadow.mapSize.set(HI ? 2048 : 1024, HI ? 2048 : 1024); sun.shadow.bias = -.0004; sun.shadow.normalBias = .025; scene.add(sun);
  const rim = new TH.DirectionalLight(0x8fb0ff, 1.5); rim.position.set(3, 4, -9); scene.add(rim);
  const front = new TH.DirectionalLight(0xfff0e0, .5); front.position.set(0, 4, 10); scene.add(front);
  // a fixed set of point lights, so materials never recompile mid-effect
  V.POOL = Array.from({ length: HI ? 4 : 2 }, () => { const l = new TH.PointLight(0xffffff, 0, 4, 2); scene.add(l); return { l, busy: false }; });
  V.fireL = new TH.PointLight(0xff7a2a, 0, 3.5, 2); scene.add(V.fireL);
  grad = new TH.DataTexture(new Uint8Array([78, 78, 78, 255, 160, 160, 160, 255, 255, 255, 255, 255]), 3, 1, TH.RGBAFormat);
  grad.minFilter = grad.magFilter = TH.NearestFilter; grad.needsUpdate = true; V.grad = grad;
}

// ───────── toon materials and outlines (shared with the other files) ─────────
const toon = (color, o = {}) => new TH.MeshToonMaterial({ color, gradientMap: grad, ...o });
const glow = (color, i = 1.6) => toon(color, { emissive: color, emissiveIntensity: i });
const hdr = (c, k) => new TH.Color(c).multiplyScalar(k);
function outline(mesh, t = .022) {
  const g = mesh.geometry; g.computeBoundingBox(); const s = new V3(); g.boundingBox.getSize(s);
  const c = (mesh.material.color || new TH.Color(0x222222)).clone().multiplyScalar(.2);
  const o = new TH.Mesh(g, new TH.MeshBasicMaterial({ color: c, side: TH.BackSide, transparent: true }));
  o.scale.set((s.x + 2 * t) / Math.max(s.x, 1e-3), (s.y + 2 * t) / Math.max(s.y, 1e-3), (s.z + 2 * t) / Math.max(s.z, 1e-3));
  o.userData.outline = true; o.raycast = () => { }; o.castShadow = false; mesh.add(o); return o;
}
function part(geo, mat, parent, pos = [0, 0, 0], o = {}) {
  const m = new TH.Mesh(geo, mat); m.position.set(...pos); if (o.rot) m.rotation.set(...o.rot); if (o.scale) m.scale.set(...o.scale);
  m.castShadow = o.shadow !== false; m.receiveShadow = true; if (o.outline !== false && (HI || !o.thin)) outline(m, o.t); parent.add(m); return m;
}
const GRP = () => new TH.Group();
Object.assign(V, { toon, glow, hdr, outline, part, GRP });

// ───────── particles ─────────
class Particles {
  constructor(max, additive, intensity) {
    this.max = max; this.ps = []; const g = new TH.BufferGeometry();
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 3); this.sa = new Float32Array(max * 2);
    for (const [n, a, k] of [['position', this.pos, 3], ['color', this.col, 3], ['sa', this.sa, 2]]) g.setAttribute(n, new TH.BufferAttribute(a, k).setUsage(TH.DynamicDrawUsage));
    this.geo = g;
    this.mat = new TH.ShaderMaterial({ uniforms: { uScale: { value: 600 }, uI: { value: intensity } }, vertexColors: true, transparent: true, depthWrite: false,
      blending: additive ? TH.AdditiveBlending : TH.NormalBlending,
      vertexShader: 'attribute vec2 sa; varying vec3 vC; varying float vA; uniform float uScale; void main(){ vC = color; vA = sa.y; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = sa.x * uScale / -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: `varying vec3 vC; varying float vA; uniform float uI; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, ${additive ? '.0' : '.3'}, d); float core = smoothstep(.2, .0, d);
        gl_FragColor = vec4(vC * uI * (1. + core * ${additive ? '1.6' : '0.'}), a * vA); }` });
    this.points = new TH.Points(g, this.mat); this.points.frustumCulled = false; this.points.renderOrder = 5; scene.add(this.points);
  }
  spawn(o) { if (this.ps.length >= this.max) return null; const q = { p: o.p.clone(), v: o.v ? o.v.clone() : new V3(), c: new TH.Color(o.c), c2: o.c2 != null ? new TH.Color(o.c2) : null,
    s: o.s ?? .1, s2: o.s2 ?? o.s ?? .1, a: o.a ?? 1, life: o.life ?? 1, t: 0, g: o.g ?? 0, drag: o.drag ?? 0, fn: o.fn, ph: rnd() * TAU, d: o.d, tag: o.tag }; this.ps.push(q); return q; }
  kill(tag) { this.ps = this.ps.filter(q => q.tag !== tag); }
  update(dt, T) { const tmp = new TH.Color(); let n = 0;
    for (let i = this.ps.length - 1; i >= 0; i--) { const q = this.ps[i]; q.t += dt; if (q.t >= q.life) { this.ps.splice(i, 1); continue; }
      if (q.fn) q.fn(q, dt, T); else { q.v.y -= q.g * dt; if (q.drag) q.v.multiplyScalar(Math.max(0, 1 - q.drag * dt)); q.p.addScaledVector(q.v, dt); } }
    for (const q of this.ps) { const k = q.life === Infinity ? 0 : q.t / q.life, fade = q.life === Infinity ? 1 : k < .08 ? k / .08 : (1 - k) ** 1.3;
      this.pos[n * 3] = q.p.x; this.pos[n * 3 + 1] = q.p.y; this.pos[n * 3 + 2] = q.p.z; tmp.copy(q.c); if (q.c2) tmp.lerp(q.c2, k);
      this.col[n * 3] = tmp.r; this.col[n * 3 + 1] = tmp.g; this.col[n * 3 + 2] = tmp.b; this.sa[n * 2] = q.s + (q.s2 - q.s) * k; this.sa[n * 2 + 1] = q.a * fade; n++; }
    this.geo.setDrawRange(0, n); for (const a of Object.values(this.geo.attributes)) a.needsUpdate = true; }
}
const rv = (k = 1) => new V3(rnd() - .5, rnd() - .5, rnd() - .5).normalize().multiplyScalar(k);
V.rv = rv;

// ───────── time and tweens (game time runs at the replay speed; cinematic slow motion scales it further) ─────────
const tasks = new Set(); V.slow = 1; V.gameT = 0;
V.speed = () => ({ slow: .5, normal: .85, fast: 2.6 })[typeof UI !== 'undefined' ? UI.speed : 'normal'] || 1;
V.tween = (dur, fn, real = false) => new Promise(res => { const t = { t: 0, dur: Math.max(dur, 1e-4), fn, res, real }; fn(0); tasks.add(t); });
V.wait = d => V.tween(d, () => { });
V.ease = { out: k => 1 - (1 - k) ** 3, inOut: k => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2, back: k => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2, in: k => k * k * k };
V.lerp = (a, b, k) => a + (b - a) * k;
V.clearTweens = () => { for (const t of tasks) t.res(); tasks.clear(); };

// ───────── the island (static) ─────────
const board = () => V.boardG;
const tiles = new Map(); V.tiles = tiles;
const pickables = []; V.pickables = pickables;
const swayers = [], flies = [], clouds = [], rocks = [];
let stream, fallBase, crystalSpots = [], crystals = [];
const nexAnim = []; V.NEXG = {};
const GRASS = [];   // { c, n, r, hex? }
function buildIsland() {
  const B = GRP(); scene.add(B); V.boardG = B;
  const IS = 6.4;
  part(new TH.CylinderGeometry(IS, IS - .1, .3, 14), [toon(0xffffff, { map: TEX.cliff }), toon(0x93b383, { map: (() => { const t = TEX.grass.clone(); t.repeat.set(5, 5); t.needsUpdate = true; return t; })() }), toon(0x3a2c2a)], B, [0, -.47, 0], { outline: false });
  part(new TH.CylinderGeometry(IS - .1, IS * .55, 2.2, 14), toon(0xffffff, { map: (() => { const t = TEX.cliff.clone(); t.repeat.set(5, 1); t.offset.y = .3; t.needsUpdate = true; return t; })() }), B, [0, -1.72, 0], { outline: false });
  part(new TH.ConeGeometry(IS * .55, 2.6, 12), toon(0x4a3a36), B, [0, -4.1, 0], { rot: [Math.PI, 0, 0], outline: false });
  for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + rr(-.2, .2), d = rr(1.5, 3.2); part(new TH.ConeGeometry(rr(.3, .6), rr(1, 2.2), 6), toon(pick([0x5a4741, 0x4a3a36, 0x6b564c])), B, [Math.sin(a) * d, -3.2 - rr(0, .8), Math.cos(a) * d], { rot: [Math.PI, a, 0], outline: false }); }
  const MAT = { trunk: toon(0x6b4630), pine: [toon(0x2f8a45), toon(0x3aa356), toon(0x48b864)], leaf: [toon(0x4fa047), toon(0x6cbc55), toon(0x3d8c3c)], bush: [toon(0x4c9a3e), toon(0x63b24c)], rock: toon(0x8c8278) };
  V.PLANT = MAT;
  const WA = 2.4;
  for (let i = 0; i < (HI ? 34 : 20); i++) { const a = i * TAU / (HI ? 34 : 20) + rr(-.06, .06), d = rr(5, 6.05), p = new V3(Math.sin(a) * d, -.32, Math.cos(a) * d);
    if (Math.abs(((a - WA + TAU + Math.PI) % TAU) - Math.PI) < .28 || Math.abs(Math.cos(a)) > .93) continue;   // the stream; the two nexuses
    const r = rnd(), kind = r < .35 ? 'pine' : r < .6 ? 'round' : r < .85 ? 'bush' : 'rock', g = plant(kind, p, rr(1, 1.5), B, MAT, false);
    if (kind === 'pine' || kind === 'round') { g.userData.a = a; g.userData.s = g.scale.x; tall.push(g); }   // shrink when the camera looks over them
    for (let k = 0; k < 2; k++) GRASS.push({ c: ringPt(p, .2, .6), n: Math.round(rr(8, 14)), r: .25 }); }
  for (let i = 0; i < 26; i++) { const a = rnd() * TAU, d = rr(4.6, 6); GRASS.push({ c: new V3(Math.sin(a) * d, -.32, Math.cos(a) * d), n: 12, r: .3 }); }
  // v18: where each team's base is, even on maps without a nexus objective: a nexus and tinted ground at each end
  for (const [team, z] of [['A', 4.85], ['B', -4.85]]) {
    const col = team === 'A' ? 0x3d8bff : 0xff5a4a, g = GRP(); g.position.set(0, -.32, z); B.add(g); V.NEXG[team] = g;
    const tint = new TH.Mesh(new TH.CircleGeometry(4.2, 40), new TH.MeshBasicMaterial({ map: TEX.glow, color: hdr(col, 1.3), transparent: true, opacity: .9, depthWrite: false }));
    tint.rotation.x = -Math.PI / 2; tint.position.set(0, .012, z > 0 ? -.6 : .6); tint.renderOrder = 1; g.add(tint);
    const st = toon(0xb8b2c8), st2 = toon(0x8a84a0), gm = glow(col, 2);
    part(new TH.CylinderGeometry(.62, .78, .2, 8), st2, g, [0, .1, 0], { t: .015 });
    part(new TH.CylinderGeometry(.46, .56, .22, 8), st, g, [0, .3, 0], { t: .015 });
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8; part(new TH.BoxGeometry(.1, .5, .1), st, g, [Math.sin(a) * .5, .45, Math.cos(a) * .5], { rot: [Math.cos(a) * -.25, 0, Math.sin(a) * .25], t: .012 }); }
    const gem = part(new TH.OctahedronGeometry(.3), gm, g, [0, .95, 0], { scale: [1, 1.5, 1], t: .02 });
    const ring = part(new TH.TorusGeometry(.46, .028, 6, 28), glow(col, 2.6), g, [0, .95, 0], { outline: false });
    nexAnim.push(t => { gem.rotation.y = t * .6; gem.position.y = .95 + Math.sin(t * 1.4) * .05; ring.rotation.x = Math.PI / 2 + Math.sin(t * .8) * .4; ring.rotation.y = t * .9; });
    const fl = new TH.Mesh(new TH.PlaneGeometry(.5, .32), new TH.MeshBasicMaterial({ color: col, side: TH.DoubleSide })); fl.position.set(.62, 1.05, 0); g.add(fl);
    part(new TH.CylinderGeometry(.018, .018, .9, 5), toon(0x6b4630), g, [.38, .8, 0], { outline: false }); fl.position.x = .63;
    nexAnim.push(t => { fl.rotation.y = Math.sin(t * 2.2 + z) * .3; }); }
  const wdir = new V3(Math.sin(WA), 0, Math.cos(WA));
  stream = new TH.Mesh(new TH.PlaneGeometry(.7, 1.6), new TH.MeshToonMaterial({ map: (() => { const t = TEX.water.clone(); t.repeat.set(.5, 1.5); t.needsUpdate = true; return t; })(), gradientMap: grad, emissive: 0x1a6fa8, emissiveIntensity: .4, transparent: true, opacity: .92 }));
  stream.rotation.set(-Math.PI / 2, 0, WA); stream.position.copy(wdir.clone().multiplyScalar(IS - .75)).setY(-.31); B.add(stream);
  const fall = new TH.Mesh(new TH.PlaneGeometry(.75, 5.2, 1, 8), new TH.MeshBasicMaterial({ map: TEX.fall, transparent: true, opacity: .85, color: 0xbfe9ff, side: TH.DoubleSide }));
  fall.position.copy(wdir.clone().multiplyScalar(IS + .05)).setY(-2.95); fall.rotation.y = WA; B.add(fall);
  fallBase = wdir.clone().multiplyScalar(IS + .1).setY(-5.4);
  crystalSpots = [3.7, 5.2].map(a => new V3(Math.sin(a) * 5.4, -.32, Math.cos(a) * 5.4));
  for (const c of crystalSpots) for (let i = 0; i < 5; i++) crystals.push(part(new TH.OctahedronGeometry(rr(.12, .24)), glow(pick([0x46ffd8, 0x6fe7ff, 0x9a7dff]), 1.8), B, [c.x + rr(-.3, .3), c.y + .15, c.z + rr(-.3, .3)], { scale: [1, rr(1.8, 2.8), 1], rot: [rr(-.4, .4), rnd() * 3, rr(-.4, .4)], t: .012 }));
  for (let i = 0; i < 7; i++) { const a = i * .9 + 2.2, d = rr(8, 10.5), g = GRP(); g.position.set(Math.sin(a) * d, rr(-2.5, 1), Math.cos(a) * d); B.add(g); const s = rr(.35, .8);
    part(new TH.ConeGeometry(s, s * 1.8, 7), toon(0x5a4741), g, [0, -s * .9, 0], { rot: [Math.PI, 0, 0], outline: false }); part(new TH.CylinderGeometry(s * 1.05, s, s * .25, 7), toon(0x5e9c3c), g, [0, 0, 0], { outline: false });
    if (i % 2) { part(new TH.CylinderGeometry(.03, .04, .3, 5), MAT.trunk, g, [0, .15, 0], { outline: false }); part(new TH.ConeGeometry(s * .5, s * .9, 7), MAT.pine[0], g, [0, .3 + s * .3, 0], { outline: false }); }
    g.userData.ph = rnd() * TAU; rocks.push(g); }
  for (let i = 0; i < (HI ? 20 : 10); i++) { const m = new TH.Sprite(new TH.SpriteMaterial({ map: TEX.cloud, color: pick([0xffe2d0, 0xf6d6ff, 0xffffff, 0xffd0b0]), transparent: true, opacity: rr(.55, .85), depthWrite: false, fog: true }));
    const a = rnd() * TAU, d = rr(7, 16); m.position.set(Math.sin(a) * d, rr(-6, -1.8), Math.cos(a) * d); m.scale.setScalar(rr(4, 8)); m.userData = { a, d, s: rr(.01, .03) }; scene.add(m); clouds.push(m); }
  const sg = new TH.Sprite(new TH.SpriteMaterial({ map: TEX.glow, color: hdr(0xffb070, 1.4), transparent: true, blending: TH.AdditiveBlending, depthWrite: false, fog: false })); sg.position.set(-24, 2, -30); sg.scale.setScalar(26); scene.add(sg);
  for (let i = 0; i < 110; i++) { const a = rnd() * TAU, e = rr(.35, 1.3), d = 80; V.FX.spawn({ p: new V3(Math.cos(a) * Math.cos(e) * d, Math.sin(e) * d, Math.sin(a) * Math.cos(e) * d), c: 0xfff4e0, s: rr(.25, .6), a: rr(.3, .9), life: Infinity, fn: (q, dt, T) => { q.a = .4 + .4 * Math.sin(T * 1.5 + q.ph); } }); }
  for (let i = 0; i < 2; i++) { const g = GRP(), wm = new TH.MeshToonMaterial({ map: TEX.wing, gradientMap: grad, transparent: true, alphaTest: .4, side: TH.DoubleSide, color: [0xffffff, 0x9fd0ff][i] });
    const wings = [-1, 1].map(s => { const pv = GRP(); g.add(pv); const w = new TH.Mesh(new TH.PlaneGeometry(.16, .16), wm); w.rotation.x = -Math.PI / 2; w.position.x = s * .08; w.scale.x = s; pv.add(w); return pv; });
    g.userData = { wings, ph: i * 2.6 }; scene.add(g); flies.push(g); }
}
const ringPt = (c, r0, r1, a = rnd() * TAU) => { const d = rr(r0, r1); return new V3(c.x + Math.sin(a) * d, c.y, c.z + Math.cos(a) * d); };
V.ringPt = ringPt;
const tall = [];
function plant(kind, p, s, parent, MAT, ol = true) {
  const g = GRP(); g.position.copy(p); g.scale.setScalar(s); g.rotation.y = rnd() * TAU; parent.add(g); const O = { outline: ol, t: .014, thin: true };
  if (kind === 'pine') { part(new TH.CylinderGeometry(.04, .06, .18, 6), MAT.trunk, g, [0, .09, 0], O); [[.22, .3, .28], [.17, .26, .45], [.11, .2, .6]].forEach(([r, h, y], i) => part(new TH.ConeGeometry(r, h, 8), MAT.pine[i], g, [0, y, 0], O)); swayers.push(g); }
  if (kind === 'round') { part(new TH.CylinderGeometry(.04, .06, .3, 6), MAT.trunk, g, [0, .15, 0], O); part(new TH.IcosahedronGeometry(.2, 1), MAT.leaf[0], g, [0, .4, 0], O); part(new TH.IcosahedronGeometry(.14, 1), MAT.leaf[1], g, [.1, .52, .05], O); swayers.push(g); }
  if (kind === 'bush') { part(new TH.IcosahedronGeometry(.15, 1), MAT.bush[0], g, [0, .1, 0], O); part(new TH.IcosahedronGeometry(.11, 1), MAT.bush[1], g, [.12, .08, .04], O); }
  if (kind === 'rock') { part(new TH.DodecahedronGeometry(.15), MAT.rock, g, [0, .08, 0], { ...O, rot: [rnd(), rnd(), 0] }); part(new TH.DodecahedronGeometry(.08), MAT.rock, g, [.15, .04, .05], O); }
  return g;
}

// ───────── the board: 19 hex tiles; terrain, walls and hex effects change per stage ─────────
let capMats, waterMat, scorchMat, grassIM = null, grassBase = [];
function buildBoard() {
  const B = board();
  capMats = { plain: [toon(0xffffff, { map: TEX.grass }), toon(0xffffff, { map: TEX.grassB })], forest: toon(0xffffff, { map: TEX.forest }), hill: toon(0xffffff, { map: TEX.rock }), wall: toon(0x8a7e72, { map: TEX.rock }) };
  waterMat = new TH.MeshToonMaterial({ color: 0xffffff, map: TEX.water, gradientMap: grad, transparent: true, opacity: .9, emissive: 0x1a6fa8, emissiveIntensity: .35 });
  const dirtMat = toon(0xffffff, { map: TEX.dirt }), rimMat = toon(0xffffff, { map: TEX.dirt });
  const bodyG = new TH.CylinderGeometry(.95, .95, 1, 6); bodyG.translate(0, -.5, 0);
  for (const h of HEXES) {
    const p = hp(h), g = GRP(); g.position.copy(p); B.add(g);
    const body = part(bodyG, [dirtMat, dirtMat, dirtMat], g, [0, 0, 0], { t: .014 }); body.castShadow = false; body.userData.hex = h; pickables.push(body);
    const cap = part(new TH.CylinderGeometry(.9, .95, .06, 6), [rimMat, capMats.plain[0], rimMat], g, [0, -.03, 0], { t: .012, shadow: false }); cap.userData.hex = h; pickables.push(cap);
    cap.rotation.y = Math.floor(rnd() * 6) * TAU / 6;
    const water = new TH.Mesh(new TH.CylinderGeometry(.93, .93, .08, 6), waterMat); water.visible = false; water.userData.hex = h; g.add(water); pickables.push(water);
    const deep = new TH.Mesh(new TH.CylinderGeometry(.84, .84, .02, 6), toon(0x2a5f86)); deep.visible = false; g.add(deep);
    const foam = new TH.Mesh(new TH.PlaneGeometry(2, 2), new TH.MeshBasicMaterial({ map: TEX.ring, transparent: true, opacity: .45, depthWrite: false })); foam.rotation.x = -Math.PI / 2; foam.visible = false; g.add(foam);
    let band = null;
    if (h[1] !== 0) { band = new TH.Mesh(new TH.CylinderGeometry(.957, .957, .03, 6, 1, true), new TH.MeshBasicMaterial({ color: hdr(h[1] < 0 ? 0x3d8bff : 0xff5a4a, 1.5) })); band.raycast = () => { }; g.add(band); }
    // placement highlight: a glowing hex outline (gold = you can place here)
    const hl = new TH.Mesh(new TH.PlaneGeometry(1.95, 1.95), new TH.MeshBasicMaterial({ map: TEX.hexr, color: hdr(0xf1c35a, 1.6), transparent: true, blending: TH.AdditiveBlending, depthWrite: false }));
    hl.rotation.x = -Math.PI / 2; hl.visible = false; hl.renderOrder = 3; g.add(hl);
    const decor = GRP(); g.add(decor); const fx = GRP(); g.add(fx);
    tiles.set(KK(h), { h, g, body, cap, water, deep, foam, band, hl, decor, fx, terr: null, sig: '', fxSig: '', top: 0, grass: [] });
  }
  // grass around the hex edges (instanced, bent by the wind); hidden on water and walls
  for (const h of HEXES) { const t = tiles.get(KK(h)), c = hp(h); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + rr(-.4, .4); t.grass.push(GRASS.length); GRASS.push({ c: ringPt(c, .62, .84, a), n: Math.round(rr(5, 9)), r: .09, hex: KK(h) }); } }
  const bg = new TH.PlaneGeometry(.04, .2, 1, 3); bg.translate(0, .1, 0); const pa = bg.attributes.position, na = bg.attributes.normal;
  for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); pa.setX(i, pa.getX(i) * (1 - y / .2 * .92)); pa.setZ(i, (y / .2) ** 2 * .05); na.setXYZ(i, 0, 1, 0); }
  const gm = toon(0xffffff, { side: TH.DoubleSide });
  gm.onBeforeCompile = sh => { sh.uniforms.uT = U.time; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    vec4 wpI = instanceMatrix * vec4(0., 0., 0., 1.); float hh = position.y * 5.;
    transformed.x += sin(uT * 1.9 + wpI.x * 1.3 + wpI.z * .9) * .045 * hh; transformed.z += cos(uT * 1.5 + wpI.z * 1.1) * .03 * hh;`); };
  const total = GRASS.reduce((a, c) => a + c.n, 0);
  grassIM = new TH.InstancedMesh(bg, gm, total); grassIM.receiveShadow = true;
  const m4 = new TH.Matrix4(), q = new TH.Quaternion(), e = new TH.Euler(), sc = new V3(), col = new TH.Color(); let n = 0;
  const green = ['#5e9e3a', '#77b94b', '#8fcf5a', '#4f8f33', '#a5d86a'];
  for (const c of GRASS) { c.i0 = n; for (let i = 0; i < c.n; i++) { if (!HI && i % 2) { c.n--; i--; continue; } const p = ringPt(c.c, 0, c.r); e.set(rr(-.25, .25), rnd() * TAU, rr(-.25, .25)); q.setFromEuler(e); sc.setScalar(rr(.7, 1.3));
    m4.compose(p, q, sc); grassBase[n] = m4.clone(); grassIM.setMatrixAt(n, m4); grassIM.setColorAt(n, col.set(pick(green))); n++; } }
  grassIM.count = n; board().add(grassIM);
}
// a hex's terrain: plain / forest / water / hill / wall
function setTerrain(t, terr) {
  if (t.terr === terr) return; t.terr = terr;
  const top = terr === 'hill' ? .26 : terr === 'water' ? -.08 : terr === 'wall' ? .12 : 0; t.top = top;
  t.body.scale.y = top + .4 - (terr === 'water' ? .02 : .06); t.body.position.y = top - (terr === 'water' ? .1 : .06);
  t.cap.position.y = top - .03; t.cap.visible = terr !== 'water';
  if (terr !== 'water') t.cap.material[1] = terr === 'plain' ? capMats.plain[(t.h[0] * 7 + t.h[1] * 3 + 21) % 2] : capMats[terr];
  t.water.visible = t.deep.visible = t.foam.visible = terr === 'water'; t.water.position.y = top - .04; t.deep.position.y = top - .1; t.foam.position.y = top + .005;
  if (t.band) t.band.position.y = top - .085;
  t.hl.position.y = top + .02; t.fx.position.y = top; t.decor.position.y = 0;
  // decor
  for (const c of [...t.decor.children]) t.decor.remove(c);
  const c = new V3(0, top, 0), M = V.PLANT;
  if (terr === 'forest') { for (const a of [.5, 2.6, 4.7]) plant(rnd() < .5 ? 'pine' : 'round', ringPt(c, .66, .72, a), rr(.78, .92), t.decor, M); for (let i = 0; i < 2; i++) plant('bush', ringPt(c, .55, .7, i * 3 + 1.6), .55, t.decor, M); }
  if (terr === 'hill') for (const a of [1.2, 3.9, 5.5]) plant('rock', ringPt(c, .62, .72, a), rr(.8, 1.2), t.decor, M);
  if (terr === 'wall') { const rm = toon(0x8c7f72), rm2 = toon(0x6e6258);
    part(new TH.DodecahedronGeometry(.5), rm, t.decor, [0, top + .3, 0], { scale: [1.1, .95, 1], rot: [.3, .5, .1] }); part(new TH.DodecahedronGeometry(.32), rm2, t.decor, [.42, top + .18, .2], { rot: [1, .2, .4] });
    part(new TH.DodecahedronGeometry(.26), rm, t.decor, [-.4, top + .14, -.25], { rot: [.4, 1, .2] }); part(new TH.DodecahedronGeometry(.2), rm2, t.decor, [-.1, top + .1, .5], {});
    for (let i = 0; i < 3; i++) part(new TH.IcosahedronGeometry(.09, 0), toon(0x6aa84a), t.decor, [rr(-.3, .3), top + .55 + rr(0, .1), rr(-.2, .2)], { outline: false }); }
  // grass blades on this hex
  const show = terr !== 'water' && terr !== 'wall', m4 = new TH.Matrix4(), off = new TH.Matrix4().makeTranslation(0, top, 0), zero = new TH.Matrix4().makeScale(0, 0, 0);
  for (const gi of t.grass) { const c2 = GRASS[gi]; for (let i = 0; i < c2.n; i++) { const n = c2.i0 + i; grassIM.setMatrixAt(n, show ? m4.multiplyMatrices(off, grassBase[n]) : zero); } }
  grassIM.instanceMatrix.needsUpdate = true;
}
V.topOf = h => { const t = tiles.get(KK(h)); return t ? t.top : 0; };
// hex effects: fire, snares, blessings
const fxFlames = [];
function setHexFx(t, f) {
  const sig = (f.fire ? 'F' : '') + (f.snare ? 'S' + f.snare : '') + (f.bless ? 'B' + f.bless : '');
  if (sig === t.fxSig) return; const was = t.fxSig; t.fxSig = sig;
  for (const c of [...t.fx.children]) t.fx.remove(c);
  for (let i = fxFlames.length - 1; i >= 0; i--) if (fxFlames[i].t === t) fxFlames.splice(i, 1);
  if (f.fire) {
    const d = new TH.Mesh(new TH.PlaneGeometry(1.75, 1.75), new TH.MeshBasicMaterial({ map: TEX.scorchE, color: hdr(0xff8a3a, 1.4), transparent: true, blending: TH.AdditiveBlending, depthWrite: false }));
    d.rotation.x = -Math.PI / 2; d.position.y = .012; t.fx.add(d);
    const dark = new TH.Mesh(new TH.CircleGeometry(.85, 6), new TH.MeshBasicMaterial({ color: 0x1a0c06, transparent: true, opacity: .55, depthWrite: false })); dark.rotation.x = -Math.PI / 2; dark.rotation.z = Math.PI / 2; dark.position.y = .008; t.fx.add(dark);
    for (const a of [.3, 2.4, 4.4]) { const g = GRP(); g.position.copy(ringPt(new V3(), .58, .66, a)); t.fx.add(g);
      part(new TH.ConeGeometry(.1, .32, 6), glow(0xff6a1f, 2.2), g, [0, .16, 0], { t: .012 }); part(new TH.ConeGeometry(.055, .19, 6), glow(0xffd23a, 3), g, [0, .11, .02], { outline: false }); fxFlames.push({ g, t }); }
    if (!was.includes('F') && V.playing !== undefined) V.fxSpark && V.fxSpark(t, 'fire');
  }
  if (f.snare) { const col = f.snare === 'A' ? 0x5ab4ff : 0xff7a59, m = toon(0xc9ced8), r = toon(col, { emissive: col, emissiveIntensity: .9 });
    for (let i = 0; i < 6; i++) part(new TH.ConeGeometry(.045, .22, 4), m, t.fx, [Math.sin(i * TAU / 6 + .5) * .5, .11, Math.cos(i * TAU / 6 + .5) * .5], { t: .01, rot: [rr(-.25, .25), 0, rr(-.25, .25)] });
    part(new TH.TorusGeometry(.5, .025, 6, 24), r, t.fx, [0, .03, 0], { rot: [Math.PI / 2, 0, 0], outline: false });
    const jaw = part(new TH.TorusGeometry(.16, .03, 6, 12, Math.PI), m, t.fx, [.22, .05, -.22], { rot: [0, .6, 0] }); jaw.scale.y = .6; }
  if (f.bless) { const col = f.bless === 'A' ? 0x8fd0ff : 0xffb08a;
    const d = new TH.Mesh(new TH.PlaneGeometry(1.5, 1.5), new TH.MeshBasicMaterial({ map: TEX.rune, color: hdr(col, 1.1), transparent: true, opacity: .55, blending: TH.AdditiveBlending, depthWrite: false }));
    d.rotation.x = -Math.PI / 2; d.position.y = .015; d.userData.spin = .3; t.fx.add(d); fxFlames.push({ g: d, t, rune: true }); }
}
V.setHexFx = (h, f) => { const t = tiles.get(KK(h)); if (t) setHexFx(t, f || {}); };
V.applyFx = fxList => { const m = new Map(fxList); for (const [k, t] of tiles) setHexFx(t, m.get(k) || {}); };

// ───────── labels (HTML over the canvas) ─────────
const LAB = new Map(); V.LAB = LAB;
function label(key, cls, html, anchor) {
  let L = LAB.get(key);
  if (!L) { const el = document.createElement('div'); el.className = cls; labels.appendChild(el); L = { el, html: null, cls, anchor, seen: true }; LAB.set(key, L); }
  if (L.cls !== cls) { L.el.className = cls; L.cls = cls; }
  if (L.html !== html) { L.el.innerHTML = html; L.html = html; }
  L.anchor = anchor; L.seen = true; return L;
}
V.label = label;
V.dropLabel = key => { const L = LAB.get(key); if (L) { L.el.remove(); LAB.delete(key); } };
const pops = [];
V.pop = (at, text, color = '#fff', cls = '', life = 1.2, team = null) => { const el = document.createElement('div'); el.className = 'p3 ' + cls; el.textContent = text; el.style.color = PC[color] || color; if (team) { const c = TC[team] || TC.N; el.classList.add('tg'); el.style.borderColor = c.line; el.style.background = c.bg; } labels.appendChild(el); pops.push({ el, at: at.clone(), t: 0, life, big: cls === 'big' }); };
V.bigBanner = (html, dur = 1.1, cls = '') => { const el = document.createElement('div'); el.className = 'big3 ' + cls; el.innerHTML = html; labels.appendChild(el);
  el.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(1.6)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .15 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: dur * 1000 / V.speed(), easing: 'ease-out' }).onfinish = () => el.remove(); };
const tmpV = TH ? new V3() : null;
function placeLabels(dtR) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  for (const [k, L] of LAB) { const a = typeof L.anchor === 'function' ? L.anchor() : L.anchor; if (!a) { L.el.style.display = 'none'; continue; }
    tmpV.copy(a).project(camera); if (tmpV.z > 1) { L.el.style.display = 'none'; continue; }
    L.el.style.display = ''; L.el.style.transform = `translate(${((tmpV.x + 1) / 2 * w).toFixed(1)}px, ${((1 - tmpV.y) / 2 * h).toFixed(1)}px)`; }
  for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dtR * V.speed(); tmpV.copy(p.at).add(new V3(0, p.t * .45, 0)).project(camera);
    const sc = p.big && p.t < .12 ? 1.6 - p.t * 5 : p.t < .1 ? .6 + p.t * 4 : 1;
    p.el.style.transform = `translate(${((tmpV.x + 1) / 2 * w).toFixed(1)}px, ${((1 - tmpV.y) / 2 * h).toFixed(1)}px)`; p.el.style.opacity = p.t < p.life - .3 ? 1 : Math.max(0, (p.life - p.t) / .3);
    p.el.firstChild && (p.el.style.scale = sc);
    if (p.t > p.life) { p.el.remove(); pops.splice(i, 1); } }
}
// unit and hex labels are rebuilt from the game state each sync; the playback changes the shown HP and statuses as hits land
const esc3 = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
V.esc = esc3;

// ───────── figures in play ─────────
const FIG = new Map(); V.FIG = FIG;   // unit id → figure
V.disp = new Map();   // unit id → what the 3D board shows now: { pos, hp, maxHp, dead, shield, st, late }
const OBJF = []; V.OBJF = OBJF;
let objSig = '';
function stOf(x) { const s = {}; for (const [k, n] of statusesOf(x)) s[k] = n; return s; }
V.stOf = stOf;
function ensureFigures() {
  for (const u of G.units) { let f = FIG.get(u.id); if (f && (f.defId !== u.def.id || f.team !== u.team)) { V.removeFig(f); FIG.delete(u.id); f = null; }
    if (!f) { f = V.makeFigure(u.def.id, u.team); f.uid = u.id; scene.add(f.root); f.root.visible = false; FIG.set(u.id, f); } }
  for (const [id, f] of FIG) if (!G.units.some(u => u.id === id)) { V.removeFig(f); FIG.delete(id); V.dropLabel('u' + id); }
}
V.removeFig = f => { scene.remove(f.root); if (f.aura) f.aura.dispose && f.aura.dispose(); };
function ensureObjs() {
  const sig = G.stage + '|' + G.objs.map(o => o.kind + o.team + KK(o.pos)).join(';') + '|' + (G.matchId || '');
  if (sig === objSig) return; objSig = sig;
  for (const o of OBJF) { scene.remove(o.root); V.dropLabel('o' + o.i); } OBJF.length = 0;
  G.objs.forEach((o, i) => { const f = V.makeObj(o.kind, o.team); f.i = i; const p = hp(o.pos); f.root.position.set(p.x, V.topOf(o.pos), p.z); f.root.rotation.y = o.team === 'B' ? Math.PI : 0; scene.add(f.root); OBJF.push(f); });
}

// ───────── sync: the board follows the game state (called from renderBoard) ─────────
let lastCtx = null, arrows = [];
V.state = () => lastCtx;
let lastG = null;
function sync(ctx) {
  if (!inited) return; lastCtx = ctx;
  if (G && G !== lastG) { lastG = G; cam.home = G.humans && G.humans[0] === 'B' ? Math.PI : 0; camReset(); }   // a new match: the camera starts behind the player's side
  for (const L of LAB.values()) L.seen = false;
  if (ctx.empty || !G) { for (const f of FIG.values()) f.root.visible = false; for (const o of OBJF) o.root.visible = false; for (const t of tiles.values()) t.hl.visible = false; sweepLabels(); return; }
  ensureFigures(); ensureObjs();
  for (const o of OBJF) o.root.visible = true;
  // terrain and walls (the hovered placement previews its deploy)
  for (const [k, t] of tiles) setTerrain(t, G.walls.has(k) ? 'wall' : ctx.terrain.get(k) || 'plain');
  if (!V.playing) for (const [k, t] of tiles) setHexFx(t, ctx.hfx.get(k) || {});
  const ev = ctx.ev, sel = ctx.sel, W = boardWorld();
  // placement highlights and the hex guide
  for (const [k, t] of tiles) { const can = sel && canPlace(sel, t.h), hov = can && UI.hover && same(UI.hover, t.h); t.hl.visible = !!can; t.hl.material.color.copy(hdr(hov ? 0xffffff : 0xf1c35a, hov ? 2.2 : 1.4)); t.hover = hov;
    const cost = sel && !occupied(t.h) && G.phase === 'place' && t.terr !== 'wall' ? costOf(sel, t.h) : null;
    if (can || cost != null) { const g = ctx.guide.get(k) || [], top = new V3(t.g.position.x, t.top + .05, t.g.position.z);
      label('h' + k, 'h3', `${can ? `<b class="${g.length ? '' : 'no'}">${g.length ? g.map(x => x.toUpperCase()).join(' ') : '–'}</b>` : ''}${cost != null ? `<i style="${can ? '' : 'color:#7a84a0'}">${cost} AP</i>` : ''}`, top); } }
  if (window.G && G.tut && G.tut.hint && G.phase === 'place') for (const { h: x, name } of G.tut.hint) { if (G.units.some(u => u.pos && same(u.pos, x))) continue; const t = tiles.get(KK(x)); if (!t) continue;
    t.hl.visible = true; label('tut' + KK(x), 'h3', `<span class="hint">${esc3(name)}</span>`, new V3(t.g.position.x, t.top + .1, t.g.position.z - .55)); }
  // units
  const fcm = ctx.fc ? fcMode() : 'off';
  for (const u0 of G.units) { const f = FIG.get(u0.id), u = view(u0);
    const ghost = u0 === sel && UI.hover && canPlace(sel, UI.hover) && !ev;
    const pos = ghost ? UI.hover : u.pos;
    if (!V.playing) {
      const d = { pos: pos && [...pos], hp: u.hp, maxHp: u0.maxHp, dead: u.dead, shield: u.shield ?? (u0.st && u0.st.shield) ?? 0, st: stOf(u), late: ev ? !!u.late : !!(CFG.late && u0.back === G.stage && G.phase === 'place') };
      const prev = V.disp.get(u0.id); V.disp.set(u0.id, d);
      if (d.dead || !d.pos) { f.root.visible = false; f.ghost = false; }
      else { const wasOn = f.root.visible && prev && prev.pos && !prev.dead;
        f.ghost = ghost; f.root.visible = true;
        if (wasOn && !ghost && !f.wasGhost && !same(prev.pos, d.pos)) V.moveFig(f, d.pos, 'hop');
        else if (!f.moving) V.placeFig(f, d.pos, u0.team);
        if (!wasOn && !ghost && G.phase === 'place' && prev && !prev.pos) V.summon && V.summon(f);
        f.wasGhost = ghost; }
      f.setOpacity(ghost ? .62 : d.late ? .45 : 1);
    }
    const d = V.disp.get(u0.id); if (!d || d.dead || !d.pos || !f.root.visible) { V.dropLabel('u' + u0.id); continue; }
    const lit = ghost ? (ctx.guide.get(KK(UI.hover)) || []) : ev || G.phase !== 'place' || u0.dummy ? [] : litKeys(u0, W, STAGE_K[G.stage]);
    const fu = ctx.fc && fcm === 'full' && ctx.fc.units.find(x => x.id === u0.id), dd = fu ? fu.hp - u0.hp : 0;
    const isActor = ev && ev.actor === u0.id;
    f.litKeys = lit; f.isActor = isActor; f.selected = u0 === sel;
    unitLabel(u0, f, d, lit, ctx.fc && !ev && (dd || (fu && fu.dead)) ? (fu.dead ? '<span style="color:#ff4d4d">✖</span>' : `<span style="color:${dd < 0 ? '#ff9a9a' : '#9bf0a8'}">${dd > 0 ? '+' : ''}${dd}</span>`) : '', isActor);
  }
  // objectives
  G.objs.forEach((o, i) => { const f = OBJF[i]; if (!f) return; const ohp = ev ? ev.snap.objs[i].hp : o.hp; if (!V.playing) f.setDown(ohp <= 0);
    const col = o.team ? (o.team === 'A' ? '#5ab4ff' : '#ff7a59') : '#c49bff', D = OBJ[o.kind];
    if (V.playing && f.shownHp != null) return; f.shownHp = null;
    if (ohp > 0) label('o' + i, 'o3', `<span>${esc3(D.name)} ${ohp}</span><span class="bar"><i style="width:${100 * ohp / o.max}%;background:${col}"></i></span>`, () => f.root.position.clone().add(new V3(0, f.h, 0)));
  });
  // the plan arrows of battle 1 (forecast: plan)
  drawArrows(ctx);
  sweepLabels();
}
function unitLabel(u0, f, d, lit, ddHtml, isActor) {
  const sts = Object.keys(d.st).map(k => STAT[k] ? STAT[k].ic + (d.st[k] > 1 && (k === 'poison' || k === 'chill') ? d.st[k] : '') : '').join('');
  const hpw = Math.max(0, 100 * d.hp / d.maxHp), shw = Math.min(100 - hpw, 100 * (d.shield || 0) / d.maxHp);
  label('u' + u0.id, `u3 ${u0.team}${isActor ? ' act' : ''}${d.late ? ' late' : ''}`,
    `<span class="lit">${lit.length ? lit.map(x => x.toUpperCase()).join(' ') : ''}</span><span class="dd">${ddHtml}</span><span class="row"><span class="ini" title="initiative: who acts first">⚡${u0.def.init + (u0.st.init || 0)}</span><span class="bar"><u style="width:${hpw}%"></u><i style="width:${hpw}%"></i>${shw > 0 ? `<s style="left:${hpw}%;width:${shw}%"></s>` : ''}</span><span class="hpn">${Math.max(0, d.hp)}</span></span><span class="sts">${sts}${d.shield ? '🛡' : ''}</span>`,
    () => f.root.visible ? f.headTop() : null);
}
V.refreshUnitLabel = id => { const u0 = G.units.find(u => u.id === id), f = FIG.get(id), d = V.disp.get(id); if (!u0 || !f || !d) return; if (d.dead || !d.pos) { V.dropLabel('u' + id); return; } unitLabel(u0, f, d, [], '', f.isActor); };
function sweepLabels() { for (const [k, L] of LAB) if (!L.seen && !L.keep) { L.el.remove(); LAB.delete(k); } }
function drawArrows(ctx) {
  for (const a of arrows) scene.remove(a); arrows = [];
  if (!(ctx.fc && !ctx.ev && fcMode() === 'plan')) return;
  const fc = ctx.fc, b1 = fc.ev.findIndex(e => e.k === 'battle' && e.n === 1), b2 = fc.ev.findIndex(e => e.k === 'battle' && e.n === 2), start = fc.ev[b1].snap;
  const posOf = id => (start.units.find(x => x.id === id) || {}).pos; let n = 0;
  for (const e of fc.ev.slice(b1 + 1, b2 < 0 ? undefined : b2)) { if (e.actor == null || !['q', 'w', 'e', 'r', 'b'].includes(e.k)) continue; const a = posOf(e.actor); if (!a) continue;
    const team = G.units[e.actor].team, help = new Set(e.heals.map(x => x.id)), ids = [...new Set([...e.hits.map(x => x.id), ...help])].filter(id => id !== e.actor);
    for (const id of ids) { const t = posOf(id); if (!t) continue; const col = help.has(id) ? 0x8ef0a0 : team === 'A' ? 0x5ab4ff : 0xff7a59;
      const p0 = hp(a).setY(V.topOf(a) + .12), p1 = hp(t).setY(V.topOf(t) + .12), dir = p1.clone().sub(p0), L = dir.length(); dir.normalize();
      const s = p0.clone().addScaledVector(dir, .5), en = p1.clone().addScaledVector(dir, -.55), mid = s.clone().lerp(en, .5).add(new V3(0, .35 + L * .12, 0)).addScaledVector(new V3(-dir.z, 0, dir.x), .32);   // bent to its right: two champions aiming at each other get two arcs
      const curve = new TH.QuadraticBezierCurve3(s, mid, en);
      const m = new TH.Mesh(new TH.TubeGeometry(curve, 20, .035, 6), new TH.MeshBasicMaterial({ color: hdr(col, 1.3), transparent: true, opacity: .9, depthWrite: false }));
      const tip = new TH.Mesh(new TH.ConeGeometry(.1, .24, 8), m.material); tip.position.copy(en); tip.quaternion.setFromUnitVectors(new V3(0, 1, 0), curve.getTangent(1)); m.add(tip); tip.position.sub(m.position);
      m.renderOrder = 7; scene.add(m); arrows.push(m);
      if (KS.includes(e.k)) label('ar' + n++, 'a3', e.k.toUpperCase(), curve.getPoint(.3)).el.style.borderColor = '#' + new TH.Color(col).getHexString(); } }
}

// ───────── camera ─────────
const cam = { yaw: 0, pitch: .95, dist: 11, target: new V3(0, 0, .15), zoom: 1, pan: new V3(), home: 0 };
const camReset = () => { cam.yaw = cam.home; cam.pitch = .95; cam.zoom = 1; cam.pan.set(0, 0, 0); };
V.camReset = camReset;
function camPan(dx, dy) {   // screen pixels → ground, relative to where the camera looks
  const k = fitDist() * cam.zoom * .0016, r = new V3(Math.cos(cam.yaw), 0, -Math.sin(cam.yaw)), f = new V3(-Math.sin(cam.yaw), 0, -Math.cos(cam.yaw));
  cam.pan.addScaledVector(r, -dx * k).addScaledVector(f, dy * k / Math.max(.4, Math.sin(cam.pitch))); if (cam.pan.length() > 4.2) cam.pan.setLength(4.2); }
const camZoom = f => { cam.zoom = Math.max(.38, Math.min(1.35, cam.zoom * f)); };
V.cam = cam;
let cine = null, blend = null; const curPose = { pos: new V3(), look: new V3() }; V.curPose = curPose;
let fitD = 11, fitKey = '';
function fitDist() {
  const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, key = `${w}x${h}|${cam.yaw.toFixed(2)}|${cam.pitch.toFixed(2)}`;
  if (key === fitKey) return fitD; fitKey = key;
  const pts = []; for (const hx of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, -2], [-2, 2]]) { const p = hp(hx); for (const [dx, dz] of [[.95, 0], [-.95, 0], [0, .95], [0, -.95]]) { pts.push(new V3(p.x + dx, 0, p.z + dz)); pts.push(new V3(p.x + dx * .5, 1.5, p.z + dz * .5)); } }
  for (const z of [4.85, -4.85]) pts.push(new V3(0, .6, z));   // the two nexuses stay in view
  const c = new TH.PerspectiveCamera(camera.fov, w / h, .1, 100); let d = 11;
  for (let it = 0; it < 6; it++) { c.position.set(Math.sin(cam.yaw) * Math.cos(cam.pitch) * d, Math.sin(cam.pitch) * d, Math.cos(cam.yaw) * Math.cos(cam.pitch) * d).add(cam.target); c.lookAt(cam.target); c.updateMatrixWorld(); c.updateProjectionMatrix();
    let m = 0; for (const p of pts) { const q = p.clone().project(c); m = Math.max(m, Math.abs(q.x), Math.abs(q.y)); } d *= m / .9; }
  fitD = d; return d;
}
V.focus = null;   // during a replay the camera leans toward the action
const focusCur = new V3(0, 0, .15);
function tactical() {
  const d = fitDist() * cam.zoom * (V.focus ? .97 : 1), br = Math.sin(V.gameT * .21) * .1, base = cam.target.clone().add(cam.pan);
  focusCur.lerp(V.focus || base, Math.min(1, .022 * (V.dtR || .016) * 60));   // v27: a calmer camera, half the lean
  const t = focusCur.clone().lerp(base, cam.zoom < .8 ? .94 : .88);
  return { pos: new V3(Math.sin(cam.yaw + br * .08) * Math.cos(cam.pitch) * d, Math.sin(cam.pitch) * d + Math.sin(V.gameT * .27) * .05, Math.cos(cam.yaw + br * .08) * Math.cos(cam.pitch) * d).add(t), look: t };
}
V.useCine = () => V.cineOn && UI.speed !== 'fast';
V.setCine = (fn, dur = .35) => { blend = { from: { pos: curPose.pos.clone(), look: curPose.look.clone() }, t: 0, dur }; cine = fn; wrap.classList.toggle('cine', !!fn); };
V.endCine = () => V.setCine(null, .5);
let shakeA = 0, fovKick = 0; V.shake = a => { shakeA = Math.max(shakeA, a); };
V.kick = (a, d = .3) => V.tween(d, k => fovKick = a * Math.sin(Math.PI * Math.min(1, k * 1.4)) * (1 - k), true);
V.speedLines = 0;

// ───────── input: hover and place on the hexes, drag to turn the camera ─────────
const ray = TH ? new TH.Raycaster() : null, mouse = TH ? new TH.Vector2() : null; let down = null;
function pickHex(e) { const r = canvas.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(mouse, camera);
  const hit = ray.intersectObjects(pickables, false)[0]; return hit ? hit.object.userData.hex : null; }
function bindInput() {
  const P = new Map();   // active pointers (two fingers: move, pinch to zoom, twist to turn)
  let two = null;
  const twoState = () => { const [a, b] = [...P.values()]; return { mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y), ang: Math.atan2(b.y - a.y, b.x - a.x) }; };
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('pointerdown', e => { P.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (P.size === 2) { two = twoState(); down = null; return; }
    if (P.size > 2) return;
    down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, yaw: cam.yaw, pitch: cam.pitch, drag: false, touch: e.pointerType === 'touch', pan: e.button === 1 || e.button === 2 || e.shiftKey }; });
  canvas.addEventListener('pointermove', e => {
    if (P.has(e.pointerId)) P.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (two && P.size === 2) { const n = twoState(); camPan(n.mx - two.mx, n.my - two.my); if (n.d > 20 && two.d > 20) camZoom(two.d / n.d);
      let da = n.ang - two.ang; da = ((da + Math.PI * 3) % TAU) - Math.PI; if (Math.abs(da) < .5) cam.yaw -= da; two = n; return; }
    if (down) { const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.hypot(dx, dy) > 8) { if (!down.drag) canvas.setPointerCapture(e.pointerId); down.drag = true; }
      if (down.drag) { if (down.pan) camPan(e.clientX - down.lx, e.clientY - down.ly);
        else { cam.yaw = down.yaw - dx * .006; cam.pitch = Math.max(.45, Math.min(1.35, down.pitch + dy * .004)); } }
      down.lx = e.clientX; down.ly = e.clientY; return; }
    if (e.pointerType === 'touch' || !G || G.phase !== 'place') return;
    const h = pickHex(e), sel = UI.sel != null ? G.units[UI.sel] : null, ok = h && sel && canPlace(sel, h);
    if (ok && !same(UI.hover, h)) { UI.hover = h; renderBoard(); } else if (!ok && UI.hover) { UI.hover = null; renderBoard(); }
    canvas.style.cursor = ok ? 'pointer' : 'grab'; });
  const up = e => { P.delete(e.pointerId); if (two) { if (P.size < 2) two = null; down = null; return; } };
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerup', e => { const wasTwo = !!two; up(e); if (wasTwo) return; const d = down; down = null; if (!d || d.drag || d.pan || !G || G.phase !== 'place') return;
    const h = pickHex(e), sel = UI.sel != null ? G.units[UI.sel] : null; if (!h || !sel || !canPlace(sel, h)) return;
    if (d.touch && !same(UI.hover, h)) { UI.hover = h; renderBoard(); return; }   // touch: the first tap shows the forecast, the second places
    act(G.turn, sel, h); });
  canvas.addEventListener('pointerleave', () => { if (!down && UI.hover && !UI.touchMode) { UI.hover = null; renderBoard(); } });
  canvas.addEventListener('dblclick', () => camReset());
  canvas.addEventListener('wheel', e => { e.preventDefault(); camZoom(Math.exp(e.deltaY * .0012)); }, { passive: false });
  document.addEventListener('keydown', e => { if (!V.on || /INPUT|SELECT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName)) return;
    const m = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key];
    if (m) { camPan(m[0], m[1]); e.preventDefault(); } else if (e.key === '+' || e.key === '=') camZoom(.88); else if (e.key === '-') camZoom(1.14); else if (e.key === 'Home') camReset(); });
}

// ───────── frame ─────────
let lastW = 0, lastH = 0;
function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h || (w === lastW && h === lastH)) return; lastW = w; lastH = h;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); }
  const sc = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360)); V.FX.mat.uniforms.uScale.value = V.SOFT.mat.uniforms.uScale.value = sc;
  speedCv.width = w; speedCv.height = h; }
const acc = { ember: 0, mist: 0, crys: 0, fire: 0 };
function ambient(dt) {
  acc.mist += dt * (HI ? 8 : 3); while (acc.mist > 1) { acc.mist--; V.SOFT.spawn({ p: fallBase.clone().add(rv(.4)), v: new V3(rr(-.4, .4), rr(.2, .7), rr(-.4, .4)), c: 0xe8f6ff, s: .4, s2: 1.1, a: .45, life: 1.6, drag: 1 }); }
  acc.crys += dt * 3; while (acc.crys > 1) { acc.crys--; const c = pick(crystalSpots); V.FX.spawn({ p: c.clone().add(new V3(rr(-.4, .4), rr(.1, .6), rr(-.4, .4))), v: new V3(0, .3, 0), c: pick([0x46ffd8, 0x9a7dff]), s: .06, s2: 0, life: 1 }); }
  const fires = [...tiles.values()].filter(t => t.fxSig.includes('F'));
  acc.fire += dt * fires.length * (HI ? 7 : 3); while (acc.fire > 1) { acc.fire--; const t = pick(fires), c = t.g.position.clone().setY(t.top + .1);
    V.FX.spawn({ p: ringPt(c, .2, .8), v: new V3(rr(-.15, .15), rr(.5, 1.1), rr(-.15, .15)), c: pick([0xffb03a, 0xff6a1a, 0xffe07a]), c2: 0xa01a00, s: rr(.03, .07), s2: .01, life: rr(.8, 1.6) }); }
  if (fires.length) { const t = fires[0]; V.fireL.position.copy(t.g.position).setY(t.top + .5); V.fireL.intensity = 3 + Math.sin(V.gameT * 13) + .6 * Math.sin(V.gameT * 31); } else V.fireL.intensity = 0;
  const waters = [...tiles.values()].filter(t => t.terr === 'water');
  if (waters.length && rnd() < dt * 5) { const t = pick(waters); V.FX.spawn({ p: ringPt(t.g.position.clone().setY(t.top - .02), 0, .8), c: 0xffffff, s: rr(.04, .09), s2: 0, life: .35 }); }
}
let last = performance.now();
function update(dtR, draw = true) { V.dtR = dtR;
  resize();
  if (V.playing) V.playT = (V.playT || 0) + dtR;
  const dtG = dtR * V.speed() * V.slow; V.gameT += dtG; U.time.value = V.gameT;
  for (const t of [...tasks]) { t.t += t.real ? dtR : dtG; const k = Math.min(1, t.t / t.dur); t.fn(k); if (k >= 1) { tasks.delete(t); t.res(); } }
  for (const f of FIG.values()) if (f.root.visible) f.tick(V.gameT, dtG, V.disp.get(f.uid));
  // v25: small figures leave room for letters and icons; the champions in the current battle event grow to full size
  { const ids = UI.anim && V.focusIds, sel = G && G.phase === 'place' ? UI.sel : null;
    for (const f of FIG.values()) { const goal = !UI.small ? 1 : (ids ? ids.has(f.uid) : f.uid === sel) ? FOCUS : SMALL, cur = f.root.scale.x;
      if (Math.abs(goal - cur) > .002) f.root.scale.setScalar(cur + (goal - cur) * Math.min(1, dtR * 9)); }
    // v27: in a battle a champion's HP, initiative and statuses show only while it is involved or just changed
    for (const [id, f] of FIG) { const L = LAB.get('u' + id); if (!L) continue; let show = true;
      if (UI.anim) { const d = V.disp.get(id); if (d) { const key = `${d.hp}/${d.shield || 0}/${Object.keys(d.st || {}).join()}`; if (f._hk !== key) { if (f._hk != null) f._hpT = V.gameT; f._hk = key; } }
        show = (ids && ids.has(id)) || V.gameT - (f._hpT ?? -99) < 2.5; } else f._hk = null;
      if (L.el.classList.contains('quiet') === show) L.el.classList.toggle('quiet', !show); } }
  for (const o of OBJF) o.tick(V.gameT, dtG);
  ambient(dtG); V.FX.update(dtG, V.gameT); V.SOFT.update(dtG, V.gameT);
  for (const { g, rune } of fxFlames) { if (rune) { g.rotation.z += dtG * .3; continue; } g.scale.y = 1 + .25 * Math.sin(V.gameT * 9 + g.id) + .1 * Math.sin(V.gameT * 23 + g.id); }
  waterMat.map.offset.x = V.gameT * .02; waterMat.map.offset.y = Math.sin(V.gameT * .5) * .02; stream.material.map.offset.y = -V.gameT * .25; TEX.fall.offset.y = V.gameT * .9;
  crystals.forEach((c, i) => c.material.emissiveIntensity = 1.4 + .6 * Math.sin(V.gameT * 2 + i));
  { const az = Math.atan2(curPose.pos.x - curPose.look.x, curPose.pos.z - curPose.look.z); for (const g of tall) { let da = Math.abs(((g.userData.a - az + Math.PI * 3) % TAU) - Math.PI); const k = da < .75 ? .35 : da < 1.1 ? .35 + (da - .75) / .35 * .65 : 1; g.scale.setScalar(V.lerp(g.scale.x, g.userData.s * k, .12)); } }
  for (const a of nexAnim) a(V.gameT);
  swayers.forEach((s, i) => { s.rotation.z = Math.sin(V.gameT * 1.2 + i * .7) * .035; s.rotation.x = Math.cos(V.gameT * .9 + i) * .02; });
  rocks.forEach(r => { r.position.y += Math.sin(V.gameT * .8 + r.userData.ph) * .0012; r.rotation.y += dtG * .05; });
  clouds.forEach(c => { c.userData.a += dtG * c.userData.s * .1; c.position.x = Math.sin(c.userData.a) * c.userData.d; c.position.z = Math.cos(c.userData.a) * c.userData.d; });
  flies.forEach(f => { const t = V.gameT * .4 + f.userData.ph, p = new V3(Math.sin(t) * 3.6, 1.1 + Math.sin(t * 2.3) * .35, Math.sin(t * .8 + 1) * 3);
    const nx = new V3(Math.sin(t + .05) * 3.6, 0, Math.sin((t + .05) * .8 + 1) * 3); f.position.copy(p); f.rotation.y = Math.atan2(nx.x - p.x, nx.z - p.z);
    const fl = Math.sin(V.gameT * 22 + f.userData.ph) * .9; f.userData.wings[0].rotation.z = fl; f.userData.wings[1].rotation.z = -fl; });
  for (const t of tiles.values()) if (t.hl.visible) t.hl.material.opacity = t.hover ? 1 : .55 + .3 * Math.sin(V.gameT * 4);
  // camera
  let pose = cine ? cine(dtR * V.speed()) : tactical();
  if (cine) { const asp = canvas.clientWidth / Math.max(1, canvas.clientHeight); if (asp < 1.2) pose.pos = pose.look.clone().add(pose.pos.clone().sub(pose.look).multiplyScalar((1.2 / asp) ** .6)); }
  if (blend) { blend.t += dtR; const k = V.ease.inOut(Math.min(1, blend.t / blend.dur)); pose = { pos: blend.from.pos.clone().lerp(pose.pos, k).add(new V3(0, Math.sin(Math.PI * k) * blend.from.pos.distanceTo(pose.pos) * .18, 0)), look: blend.from.look.clone().lerp(pose.look, k) }; if (k >= 1) blend = null; }
  curPose.pos.copy(pose.pos); curPose.look.copy(pose.look);
  camera.position.copy(pose.pos); if (shakeA > .001) { camera.position.add(rv(shakeA)); shakeA *= Math.pow(.015, dtR); }
  camera.lookAt(pose.look); const fv = 36 + fovKick; if (camera.fov !== fv) { camera.fov = fv; camera.updateProjectionMatrix(); }
  speedG.clearRect(0, 0, speedCv.width, speedCv.height);
  if (V.speedLines > 0) { const cx = speedCv.width / 2, cy = speedCv.height / 2, R = Math.hypot(cx, cy); speedG.strokeStyle = 'rgba(255,255,255,.35)';
    for (let i = 0; i < 40; i++) { const a = rnd() * TAU, r0 = R * rr(.55, .8), r1 = R * 1.05; speedG.lineWidth = rr(1, 3.5); speedG.beginPath(); speedG.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); speedG.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); speedG.stroke(); } }
  if (!draw) for (const p of pops) p.t += dtR * V.speed();   // manual stepping: popups still age
  if (draw) { camera.updateMatrixWorld(); if (composer) composer.render(); else renderer.render(scene, camera); placeLabels(dtR); }
}
const MANUAL = /[?&]manual/.test(location.search);
function frame(now) { const raw = (now - last) / 1000, dtR = Math.min(.05, raw); last = now; V.fps = V.fps ? V.fps * .95 + .05 / Math.max(raw, 1e-3) : 60; if (!MANUAL) update(dtR); raf = requestAnimationFrame(frame); }
function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
function init() {
  if (inited) return; inited = true;
  makeDom(); initRenderer();
  V.FX = new Particles(HI ? 2600 : 1200, true, 1.8); V.SOFT = new Particles(HI ? 1200 : 500, false, 1);
  buildIsland(); buildBoard(); bindInput();
  // fireflies and pollen
  for (let i = 0; i < (HI ? 26 : 12); i++) { const a = rnd() * TAU, d = rr(4.8, 6), c = new V3(Math.sin(a) * d, 0, Math.cos(a) * d);
    V.FX.spawn({ p: c.clone(), c: pick([0xd8ff6a, 0xfff07a, 0x9affc0]), s: .06, a: 1, life: Infinity, d: c, fn: (q, dt, T) => { const t = T * .5 + q.ph; q.p.set(q.d.x + Math.sin(t * 1.3) * .6, q.d.y + .35 + Math.sin(t * 2.1) * .25, q.d.z + Math.cos(t * .9) * .6); q.a = .3 + .7 * Math.max(0, Math.sin(T * 2.5 + q.ph * 3)); } }); }
  for (let i = 0; i < (HI ? 50 : 20); i++) V.SOFT.spawn({ p: new V3(rr(-5, 5), rr(.4, 3), rr(-5, 5)), c: 0xfff0c8, s: rr(.03, .06), a: .7, life: Infinity, fn: (q, dt, T) => { q.p.x += Math.sin(T * .3 + q.ph) * dt * .15; q.p.y += Math.sin(T * .5 + q.ph * 2) * dt * .08; q.p.z += dt * .05; if (q.p.z > 5) q.p.z = -5; q.a = .25 + .3 * Math.sin(T + q.ph); } });
  if (V.afterInit) V.afterInit();
}
V.update = update;

// ───────── the hooks the game calls ─────────
window.V3D = {
  get on() { return V.on && inited; },
  sync: ctx => sync(ctx),
  play: e => V.play ? V.play(e) : Promise.resolve(),
  highlight: ev => { if (V.setHighlight) V.setHighlight(ev); },
  set: setOn,
  // tests: step the frame clock by hand (?manual)
  advance: async s => { const n = Math.round(s * 60); for (let i = 0; i < n; i++) { update(1 / 60, i === n - 1); for (let j = 0; j < 3; j++) await null; } },
  get calls() { return renderer ? renderer.info.render.calls : 0; },
  get busy() { return !!V.playing; },
  tris: () => { const out = {}; for (const f of FIG.values()) out[f.defId] = f.tris; return out; },
  V,
};
document.addEventListener('DOMContentLoaded', () => { });
window.addEventListener('load', () => { if (V.on) { init(); wrap.classList.add('v3'); start(); if (typeof G !== 'undefined' && G) render(); } else { wrap.classList.remove('v3'); } });
})();
