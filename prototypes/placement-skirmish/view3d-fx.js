// AUGURY · placement prototype · 3D view: the effect kit and the battle playback. Every battle event of the rules
// (battle start, a champion's ability or attack, a lost action, an objective's attack) becomes a short animation;
// the replay waits for it. Each ability's effect is composed from its data (delivery, element, statuses, moves),
// with a few signature ultimates drawn by hand.
(() => {
'use strict';
const V = window.V3K, TH = window.THREE; if (!TH) return;
const V3 = TH.Vector3, TAU = Math.PI * 2, { rnd, rr, pick, rv, tween, wait, ease, lerp } = V;
const scene = () => V.scene, EL = V.EL;
const FIGS = () => V.FIG;

// ───────── kit ─────────
function lightPulse(pos, color, peak, dist, dur, up = .15) { const s = V.POOL.find(x => !x.busy); if (!s) return; s.busy = true; s.l.color.set(color); s.l.distance = dist; s.l.position.copy(pos);
  return tween(dur, k => s.l.intensity = peak * (k < up ? k / up : (1 - (k - up) / (1 - up)) ** 2)).then(() => { s.l.intensity = 0; s.busy = false; }); }
function holdLight(color, dist) { const s = V.POOL.find(x => !x.busy); if (!s) return { set() { }, free() { } }; s.busy = true; s.l.color.set(color); s.l.distance = dist;
  return { set(p, i) { s.l.position.copy(p); s.l.intensity = i; }, free() { s.l.intensity = 0; s.busy = false; } }; }
function sprite(map, pos, color, k, s0, s1, dur, o = {}) { const m = new TH.Sprite(new TH.SpriteMaterial({ map, color: V.hdr(color, k), transparent: true, blending: TH.AdditiveBlending, depthWrite: false, depthTest: o.depth ?? true, rotation: o.rot ?? rnd() * TAU }));
  m.position.copy(pos); m.renderOrder = 6; scene().add(m); const spin = o.spin ?? 0, r0 = m.material.rotation;
  return tween(dur, q => { const e = ease.out(q); m.scale.setScalar(lerp(s0, s1, e)); m.material.opacity = q < .1 ? q / .1 : (1 - q) ** (o.pow ?? 1.5); m.material.rotation = r0 + spin * q; }).then(() => { scene().remove(m); m.material.dispose(); }); }
function decal(map, pos, color, k, s0, s1, dur, o = {}) { const m = new TH.Mesh(new TH.PlaneGeometry(1, 1), new TH.MeshBasicMaterial({ map, color: V.hdr(color, k), transparent: true, blending: TH.AdditiveBlending, depthWrite: false, side: TH.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.copy(pos).y += .04; m.renderOrder = 4; scene().add(m); const spin = o.spin ?? 0;
  const p = tween(dur, q => { m.scale.setScalar(lerp(s0, s1, (o.ease || ease.out)(q))); m.material.opacity = o.hold ? (q < .15 ? q / .15 : q > .7 ? (1 - q) / .3 : 1) : (1 - q) ** 1.4; m.rotation.z = spin * q; }).then(() => { scene().remove(m); m.material.dispose(); });
  return { m, p }; }
function streaks(pos, color, n, len, sp, dur, up = 0) { const mat = new TH.MeshBasicMaterial({ color: V.hdr(color, 3), transparent: true, blending: TH.AdditiveBlending, depthWrite: false }); const geo = new TH.OctahedronGeometry(1, 0); const ms = [];
  for (let i = 0; i < n; i++) { const d = rv(1); d.y = Math.abs(d.y) * up + d.y * (1 - up); d.normalize(); const m = new TH.Mesh(geo, mat); m.position.copy(pos).addScaledVector(d, .12); m.lookAt(pos.clone().addScaledVector(d, 2)); m.scale.set(.02, .02, len * rr(.6, 1.2)); m.userData.d = d; m.userData.s = sp * rr(.7, 1.3); scene().add(m); ms.push(m); }
  let last = 0; return tween(dur, q => { const dt = (q - last) * dur; last = q; ms.forEach(m => { m.position.addScaledVector(m.userData.d, m.userData.s * dt); m.scale.x = m.scale.y = .022 * (1 - q); m.scale.z *= (1 - dt * 2.5); }); mat.opacity = 1 - q; })
    .then(() => { ms.forEach(m => scene().remove(m)); mat.dispose(); }); }
function burst(pos, colors, n, sp, o = {}) { if (!V.HI) n = Math.ceil(n * .55); for (let i = 0; i < n; i++) { const v = rv(sp * rr(.4, 1)); if (o.up) v.y = Math.abs(v.y) * o.up; V.FX.spawn({ p: pos.clone().add(rv(o.r || .05)), v, c: pick(colors), c2: o.c2, s: o.s || .07, s2: o.s2 ?? .01, life: rr(.35, o.life || .8), g: o.g ?? 4, drag: o.drag ?? 1.5 }); } }
function smoke(pos, n, col = 0x8a8796, o = {}) { for (let i = 0; i < n; i++) V.SOFT.spawn({ p: pos.clone().add(rv(o.r || .15)), v: rv(o.sp || .6).add(new V3(0, o.rise ?? .4, 0)), c: col, s: o.s || .25, s2: o.s2 || .6, a: o.a || .55, life: rr(.6, o.life || 1.2), drag: 2 }); }
function pillar(pos, color, h, r, dur, k = 2.2) { const m = new TH.Mesh(new TH.CylinderGeometry(r, r, h, 24, 1, true), new TH.MeshBasicMaterial({ map: V.TEX.fade, color: V.hdr(color, k), transparent: true, blending: TH.AdditiveBlending, depthWrite: false, side: TH.DoubleSide }));
  m.position.copy(pos).y += h / 2; scene().add(m); return tween(dur, q => { const s = lerp(.3, 1.2, ease.out(q)) * (q > .6 ? 1 - (q - .6) / .4 * .7 : 1); m.scale.set(s, 1, s); m.material.opacity = q < .1 ? q / .1 : 1 - q; }).then(() => scene().remove(m)); }
function screenFlash(color = '#fff', a = .6, d = .18) { const el = V.flashEl; el.style.background = color; return tween(d, k => el.style.opacity = a * (1 - k) ** 2, true).then(() => el.style.opacity = 0); }
async function hitstop(d) { const s0 = V.slow; V.slow = .03; await tween(d, () => { }, true); V.slow = s0; }
function slashArc(pos, dir, color, size = 1.2, flip = 1) { const m = new TH.Mesh(new TH.PlaneGeometry(size, size * .5), new TH.MeshBasicMaterial({ map: V.TEX.slash, color: V.hdr(color, 2.6), transparent: true, blending: TH.AdditiveBlending, depthWrite: false, side: TH.DoubleSide }));
  m.position.copy(pos); m.lookAt(pos.clone().add(dir)); m.rotateY(Math.PI / 2); m.rotateX(flip * .5); m.scale.x = flip; scene().add(m);
  return tween(.28, k => { m.material.opacity = (1 - k) ** 1.2; m.scale.y = 1 + k * .4; m.rotateZ(-.04 * flip); }).then(() => scene().remove(m)); }
const glowMat = (c, k = 2.5) => new TH.MeshBasicMaterial({ color: V.hdr(c, k), transparent: true, blending: TH.AdditiveBlending, depthWrite: false });
// projectiles: arrow, orb, bullet, shell, shard, dagger
function projectile(type, from, to, pal, o = {}) {
  const g = V.GRP(); scene().add(g); let speed = 8, arc = 0;
  if (type === 'arrow') { V.part(new TH.CylinderGeometry(.012, .012, .5, 5), V.toon(0x8a5a2a), g, [0, 0, 0], { rot: [Math.PI / 2, 0, 0], outline: false }); V.part(new TH.ConeGeometry(.03, .1, 5), V.glow(pal[0], 1.8), g, [0, 0, .28], { rot: [Math.PI / 2, 0, 0], outline: false }); speed = 11; arc = .25; }
  if (type === 'ice') { V.part(new TH.OctahedronGeometry(.07), V.glow(0xbff4ff, 1.8), g, [0, 0, 0], { scale: [1, 1, 3], outline: false }); speed = 10; arc = .2; }
  if (type === 'orb') { g.add(new TH.Mesh(new TH.SphereGeometry(o.r || .1, 12, 10), glowMat(pal[1] ?? pal[0], 2.6))); const h = new TH.Sprite(new TH.SpriteMaterial({ map: V.TEX.glow, color: V.hdr(pal[0], 2), transparent: true, blending: TH.AdditiveBlending, depthWrite: false })); h.scale.setScalar((o.r || .1) * 6); g.add(h); speed = 7; arc = .35; }
  if (type === 'bullet') { g.add(new TH.Mesh(new TH.BoxGeometry(.03, .03, .55), glowMat(0xfff0a0, 3))); speed = 22; }
  if (type === 'shell') { V.part(new TH.SphereGeometry(.09, 12, 10), V.toon(0x2a2a30), g, [0, 0, 0], { t: .012 }); speed = 6; arc = 1.4; }
  if (type === 'dagger') { V.part(new TH.ConeGeometry(.03, .2, 4), V.glow(pal[0], 1.4), g, [0, 0, 0], { rot: [Math.PI / 2, 0, 0], outline: false }); speed = 12; arc = .15; }
  if (type === 'bolt') { g.add(new TH.Mesh(new TH.OctahedronGeometry(.08), glowMat(pal[0], 3))); speed = 9; arc = .3; }
  const d = from.distanceTo(to), dur = o.dur || Math.max(.12, d / speed), A = o.arc ?? arc * d * .35;
  const pos = k => from.clone().lerp(to, k).add(new V3(0, Math.sin(Math.PI * k) * A, 0));
  return tween(dur, k => { const p = pos(k), q = pos(Math.min(1, k + .02)); g.position.copy(p); g.lookAt(q);
    if (type === 'orb' || type === 'bolt') for (let i = 0; i < 2; i++) V.FX.spawn({ p: p.clone().add(rv(.05)), v: rv(.25), c: pick(pal), c2: 0x200a30, s: .12, s2: .02, life: .35 });
    if (type === 'shell' && rnd() < .7) V.FX.spawn({ p: p.clone(), v: rv(.3), c: 0xffb03a, s: .06, life: .3 });
    if (type === 'arrow' || type === 'ice' || type === 'dagger') V.FX.spawn({ p: p.clone(), c: pal[0], s: .05, s2: 0, life: .2 }); }).then(() => scene().remove(g));
}
function beam(from, to, color, dur = .5, r = .08) {
  const g = V.GRP(), bt = V.TEX.beam.clone(); bt.needsUpdate = true; scene().add(g);
  const outer = new TH.Mesh(new TH.CylinderGeometry(r, r, 1, 14, 1, true), new TH.MeshBasicMaterial({ map: bt, color: V.hdr(color, .9), transparent: true, blending: TH.AdditiveBlending, depthWrite: false, side: TH.DoubleSide }));
  const inner = new TH.Mesh(new TH.CylinderGeometry(r * .35, r * .35, 1, 8, 1, true), new TH.MeshBasicMaterial({ color: V.hdr(0xffffff, 1.2), transparent: true, blending: TH.AdditiveBlending, depthWrite: false }));
  g.add(outer, inner); const len = from.distanceTo(to); g.position.copy(from).lerp(to, .5); g.quaternion.setFromUnitVectors(new V3(0, 1, 0), to.clone().sub(from).normalize());
  const hl = holdLight(color, 4);
  return tween(dur, k => { const grow = Math.min(1, k * 5), fade = k > .7 ? 1 - (k - .7) / .3 : 1; g.scale.set(fade * (1 + .15 * Math.sin(V.gameT * 60)), len * grow, fade * (1 + .15 * Math.sin(V.gameT * 60)));
    g.position.copy(from).lerp(to, .5 * grow); bt.offset.y -= .08; hl.set(to, 3 * fade); if (rnd() < .6) burst(to, [color, 0xffffff], 1, 2.5, { s: .06, life: .4, g: 2 }); }).then(() => { scene().remove(g); hl.free(); });
}
function nova(center, pal, R, dur = .5) {
  decal(V.TEX.ring, center, pal[0], 2.2, .4, R * 2.4, dur); decal(V.TEX.crack, center, pal[0], 1.8, .4, R * 1.6, dur * 1.4);
  burst(center.clone().setY(center.y + .15), [...pal, 0xffffff], 50, R * 3.2, { up: .6, g: 3, s: .08, life: .8 });
  smoke(center.clone().setY(center.y + .1), 10, 0xd8c8a8, { sp: R * 2, rise: .2, s: .2, s2: .6, a: .45, life: .9 });
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16; V.FX.spawn({ p: center.clone().setY(center.y + .1), v: new V3(Math.sin(a) * R * 3.4, rr(.2, .8), Math.cos(a) * R * 3.4), c: pick(pal), s: .1, s2: .02, life: .45, drag: 2.5 }); }
  lightPulse(center.clone().setY(center.y + .6), pal[0], 14, R * 3 + 2, .5, .08);
}
function tether(fromFn, toFn, color, dur, links = 10) {
  const ms = []; for (let i = 0; i < links; i++) { const m = new TH.Mesh(new TH.TorusGeometry(.035, .012, 5, 8), glowMat(color, 1.6)); scene().add(m); ms.push(m); }
  return tween(dur, k => { const a = fromFn(), b = toFn(); ms.forEach((m, i) => { const t = i / (links - 1); m.position.copy(a).lerp(b, t * Math.min(1, k * 3)); m.position.y += Math.sin(Math.PI * t) * .15; m.rotation.set(i * 1.57, V.gameT * 3, 0); m.material.opacity = k > .85 ? (1 - k) / .15 : 1; }); })
    .then(() => ms.forEach(m => scene().remove(m)));
}
V.kit = { lightPulse, holdLight, sprite, decal, streaks, burst, smoke, pillar, screenFlash, hitstop, slashArc, projectile, beam, nova, tether };

// ───────── champions appearing, falling, cheering ─────────
V.summon = f => { const p = f.root.position.clone(), c = f.team === 'A' ? 0x6ab4ff : 0xff8a6a;
  decal(V.TEX.rune, p, c, 1.8, .3, 1.7, .9, { hold: true, spin: 2.4 }); pillar(p, c, 2.6, .4, .6, 1.6); burst(p.clone().setY(p.y + .2), [c, 0xffffff], 26, 2.2, { up: 1, g: 2 });
  const s = f.sp.sc || 1; tween(.35, k => f.inner.scale.setScalar(s * ease.back(k))); };
async function ko(f) {
  const c = f.chestW(); f.dying = true; f.lockFace = true;
  sprite(V.TEX.star, c, 0xff4a3a, 2.6, .3, 2.2, .4); streaks(c, 0xff6a4a, 10, .6, 5, .35); burst(c, [0xff4a3a, 0xffb03a, 0xffffff], 36, 4, { g: 6 });
  V.pop(c.clone().add(new V3(0, .5, 0)), 'KNOCKED OUT', 'bad', 'big', 1.3, f.team);
  await tween(.38, k => f.act.lean = -Math.PI / 2 * ease.back(Math.min(1, k * 1.05)) * .95);
  V.shake(.06); smoke(f.root.position.clone().add(new V3(0, .1, 0)), 12, 0x6a6470, { sp: 1.2, rise: .4, s: .18, s2: .5, life: 1 });
  const sp = f.root.position.clone().add(new V3(0, .3, 0)); V.FX.spawn({ p: sp, v: new V3(0, 1.3, 0), c: 0x9fd8ff, s: .45, s2: .18, life: 1.1 });
  for (let i = 0; i < 12; i++) V.FX.spawn({ p: sp.clone().add(rv(.2)), v: new V3(rr(-.2, .2), rr(1, 1.8), rr(-.2, .2)), c: 0x9fd8ff, s: .06, s2: .01, life: rr(.7, 1.1) });
  const s = f.sp.sc || 1; await tween(.35, k => { f.inner.scale.setScalar(s * (1 - k)); });
  f.root.visible = false; f.act.lean = 0; f.inner.scale.setScalar(s); f.dying = false; f.lockFace = false;
}
V.ko = ko;
V.victory = team => { for (const f of FIGS().values()) if (f.root.visible && f.team === team) {
    tween(2.2, k => { const j = Math.abs(Math.sin(k * Math.PI * 4)); f.act.lift = j * .3; f.act.armRx = f.act.armLx = -2.6 * Math.min(1, k * 5) * (k < .92 ? 1 : (1 - k) * 12); f.act.armRz = .25 * Math.sin(k * 30); }).then(() => { f.act.lift = f.act.armRx = f.act.armLx = f.act.armRz = 0; });
    decal(V.TEX.ring, f.root.position, 0xffd75a, 1.6, .4, 3, .8); }
  const col = team === 'A' ? 0x5ab4ff : 0xff7a59;
  let n = 0; const iv = setInterval(() => { if (++n > 6) return clearInterval(iv); const p = new V3(rr(-3.5, 3.5), rr(2.5, 4), rr(-3, 2)), c = pick([col, 0xffd75a, 0xffffff, col]); burst(p, [c, 0xffffff], 50, 3.2, { g: 1.2, drag: 1.5, life: 1.2, s: .09 }); sprite(V.TEX.glow, p, c, 2, .5, 2.4, .5); }, 330);
  for (let i = 0; i < 160; i++) V.SOFT.spawn({ p: new V3(rr(-4, 4), rr(3, 5), rr(-3.5, 3)), v: new V3(rr(-.3, .3), rr(-1.1, -.5), rr(-.3, .3)), c: pick([0xff5a7a, 0xffd75a, 0x5ad1ff, 0x8aff7a, 0xc77aff]), s: .07, a: 1, life: rr(2.5, 4),
    fn: (q, dt) => { q.p.addScaledVector(q.v, dt); q.p.x += Math.sin(V.gameT * 4 + q.ph) * dt * .6; } });
};

// ───────── playback ─────────
let tok = 0;
const KS3 = ['q', 'w', 'e', 'r'];
V.abortPlay = () => { tok++; V.playing = false; V.focus = null; V.clearTweens(); V.slow = 1; V.speedLines = 0; V.setCine && V.setCine(null, .2); V.dropLabel('bn'); };
V.play = async e => {
  const my = ++tok; V.playing = true; V.focusIds = evIds(e);
  try { await playEvent(e, my); if (e.cancels && my === tok) await cancelShot(e, my); }
  catch (err) { console.error('3D playback', err); }
  finally { if (my === tok) { finalize(e); V.playing = false; } }
};
// after an event: everything matches the rules' snapshot (positions, HP, statuses, hex effects, objectives)
function finalize(e) {
  V.dropLabel('bn'); V.focus = null; V.slow = 1; V.speedLines = 0;
  for (const s of e.snap.units) { const f = FIGS().get(s.id), u0 = G.units.find(u => u.id === s.id); if (!f || !u0) continue;
    const d = { pos: s.pos && [...s.pos], hp: s.hp, maxHp: u0.maxHp, dead: s.dead, shield: s.shield || 0, st: V.stOf(s), late: !!s.late }; V.disp.set(s.id, d);
    if (d.dead || !d.pos) { if (!f.dying) f.root.visible = false; continue; }
    if (!f.root.visible && !d.late) { f.root.visible = true; }
    if (!f.moving && (!f.hex || f.hex[0] !== d.pos[0] || f.hex[1] !== d.pos[1])) V.placeFig(f, d.pos, f.team);
    f.setOpacity(d.late ? .45 : 1); f.act.armRx = f.act.armRz = f.act.armLx = f.act.armLz = f.act.lean = f.act.crouch = f.act.twist = f.act.lift = f.act.squash = 0;
    f.faceGoal = V.defaultFace(f.team, f.root.position.x); f.isActor = false; }
  V.applyFx(e.snap.fx);
  e.snap.objs.forEach((o, i) => objHp(i, o.hp));
}
function objHp(i, hp) { const f = V.OBJF[i], o = G.objs[i]; if (!f || !o) return; f.shownHp = hp;
  if (hp <= 0 && !f.down) { f.setDown(true); smoke(f.root.position.clone().setY(.3), 20, 0x8a8278, { sp: 1.6, rise: .5, s: .25, s2: .8, life: 1.3 }); burst(f.root.position.clone().setY(.6), [0xffe07a, 0xffffff], 30, 3); V.pop(f.root.position.clone().add(new V3(0, 1, 0)), `${OBJ[o.kind].name} falls`, '#ffe07a', 'big'); }
  const col = o.team ? (o.team === 'A' ? '#5ab4ff' : '#ff7a59') : '#c49bff';
  if (hp > 0) V.label('o' + i, 'o3', `<span>${V.esc(OBJ[o.kind].name)} ${hp}</span><span class="bar"><i style="width:${100 * hp / o.max}%;background:${col}"></i></span>`, () => f.root.position.clone().add(new V3(0, f.h, 0))).keep = true;
  else V.dropLabel('o' + i); }
const su = (e, id) => e.snap.units.find(x => x.id === id);
const figPos = id => { const f = FIGS().get(id); return f ? f.root.position.clone() : null; };
function banner(e, f, cls, text) { const L = V.label('bn', 'bn3 t' + f.team + ' ' + cls, V.esc(text), () => f.headTop().add(new V3(0, .32, 0))); L.keep = true; }
const palOf = (a, f) => a && (a.ignite || a.burn) ? EL.fire : a && a.chill ? EL.ice : a && a.poison ? EL.poison : a && (a.berserk || a.silence) ? EL.shadow : a && a.blind ? EL.light : f.el;
// the shown state of one champion jumps to the snapshot as its hit lands
function landHit(e, id, pal, o = {}) {
  const tf = FIGS().get(id), s = su(e, id), u0 = G.units.find(u => u.id === id); if (!tf || !s || !u0) return null;
  const dmg = e.hits.filter(x => x.id === id).reduce((a, x) => a + x.d, 0);
  const prev = V.disp.get(id) || {}, d = { ...prev, hp: s.hp, shield: s.shield || 0, st: V.stOf(s), dead: s.dead, late: !!s.late, maxHp: u0.maxHp }; V.disp.set(id, d); V.refreshUnitLabel(id);
  if (dmg) { const c = tf.chestW(); tf.flash(0xffffff, .22); burst(c, [...pal, 0xffffff], o.big ? 26 : 14, 3, { g: 5, s: .07 }); sprite(V.TEX.star, c, pal[0], 2.2, .2, o.big ? 1.9 : 1.2, .3);
    V.pop(c.clone().add(new V3(rr(-.15, .15), .45, 0)), '−' + dmg, 'bad', o.big ? 'big' : '', 1.2, tf.team);
    if (!tf.dying) tween(.25, k => tf.act.lean = -.35 * Math.sin(Math.PI * k)); }
  for (const x of (e.st || []).filter(x => x.id === id)) statusFx(tf, x.k, x.k === 'clean' ? '✨ CLEANSED' : `${STAT[x.k].ic} ${STAT[x.k].short}`);
  if (s.dead && !prev.dead) return ko(tf);
  return null;
}
function statusFx(f, k, text) {
  const c = f.chestW(), p = f.root.position.clone();
  V.pop(c.clone().add(new V3(0, .05, 0)), text, STAT_GOOD.has(k) ? 'good' : 'bad', 's', 1.3, f.team);
  if (k === 'stun') { burst(f.headTop(), [0xffe07a, 0xffffff], 18, 2, { g: 0, s: .06 }); sprite(V.TEX.star, f.headTop(), 0xffe07a, 2, .2, 1, .35); }
  if (k === 'air') { decal(V.TEX.ring, p, 0xffe0b0, 1.6, .4, 2.2, .45); smoke(p.clone().setY(p.y + .05), 10, 0xd8c8a8, { sp: 1.6, rise: .3, s: .15, s2: .5 }); for (let i = 0; i < 2; i++) V.FX.spawn({ p: c.clone(), v: new V3(0, 3, 0), c: 0xffffff, s: .3, s2: .05, life: .4 }); }
  if (k === 'root') { decal(V.TEX.crack, p, 0x7bdc5a, 1.6, .3, 1.6, .6); burst(p.clone().setY(p.y + .1), [0x7bdc5a, 0x3f9a3a], 16, 1.6, { up: 1, g: 3 }); }
  if (k === 'chill') { burst(c, [0xd8f6ff, 0x8fe8ff, 0xffffff], 22, 2, { g: 1, s: .07 }); sprite(V.TEX.star, c, 0x8fe8ff, 1.8, .2, 1.2, .35); }
  if (k === 'burn') { burst(c, [0xff6a1a, 0xffb03a, 0xffe07a], 20, 2, { up: 1, g: -1, s: .09 }); }
  if (k === 'poison') { for (let i = 0; i < 12; i++) V.SOFT.spawn({ p: c.clone().add(rv(.2)), v: rv(.5).setY(.4), c: pick([0x9aff4a, 0x6adf3a]), s: .08, s2: .14, a: .9, life: .8 }); }
  if (k === 'blind') { for (let i = 0; i < 8; i++) V.SOFT.spawn({ p: f.headTop().add(rv(.15)).setY(f.headTop().y - .2), v: rv(.4), c: 0x1a1428, s: .2, s2: .4, a: .8, life: .8 }); }
  if (k === 'silence') { decal(V.TEX.ring, f.headTop().setY(f.headTop().y - .3), 0xc07aff, 2, .2, 1.2, .4); }
  if (k === 'berserk') { sprite(V.TEX.glow, c, 0xff2a1a, 2, .4, 1.8, .4); burst(c, [0xff3a1a, 0xff8a3a], 16, 2.4, { g: -1 }); }
  if (k === 'clean') { burst(c, [0xffffff, 0xe8fff8, 0xffe8a0], 24, 1.8, { g: -1.5, s: .06 }); }
}
function landHeal(e, id) {
  const tf = FIGS().get(id), s = su(e, id), u0 = G.units.find(u => u.id === id); if (!tf || !s) return;
  const prev = V.disp.get(id) || {}; V.disp.set(id, { ...prev, hp: s.hp, shield: s.shield || 0, st: V.stOf(s), maxHp: u0.maxHp }); V.refreshUnitLabel(id);
  for (const x of e.heals.filter(x => x.id === id)) { const c = tf.chestW();
    if (x.g) { V.pop(c.clone().add(new V3(0, .45, 0)), '+' + x.g, 'good', '', 1.2, tf.team); for (let i = 0; i < 16; i++) V.FX.spawn({ p: tf.root.position.clone().add(new V3(rr(-.3, .3), rr(0, .3), rr(-.3, .3))), v: new V3(0, rr(.8, 1.6), 0), c: pick([0x8ef0a0, 0xd8ffb0, 0xffffff]), s: .07, s2: .01, life: rr(.6, 1) });
      pillar(tf.root.position, 0x8ef0a0, 1.6, .38, .6, 1.2); tf.flash(0x8ef0a0, .4); }
    if (x.s) { V.pop(c.clone().add(new V3(0, .45, 0)), '🛡 +' + x.s, 'good', '', 1.2, tf.team); const m = new TH.Mesh(new TH.IcosahedronGeometry(.62, 2), new TH.MeshBasicMaterial({ color: V.hdr(0x9fd8ff, 1.6), transparent: true, blending: TH.AdditiveBlending, depthWrite: false, wireframe: true }));
      m.position.copy(tf.root.position).y += .5; scene().add(m); tween(.5, k => { m.scale.setScalar(.6 + .5 * ease.back(Math.min(1, k * 1.6))); m.material.opacity = 1 - k; }).then(() => scene().remove(m)); } }
  for (const x of (e.st || []).filter(x => x.id === id && x.k === 'clean')) statusFx(tf, 'clean', '✨ CLEANSED');
}
// a champion turns to face a point (held while it acts)
function faceTo(f, p) { const y = Math.atan2(p.x - f.root.position.x, p.z - f.root.position.z); f.lockFace = true; const a0 = f.root.rotation.y, da = ((y - a0 + Math.PI * 3) % TAU) - Math.PI; return tween(.12, k => f.root.rotation.y = a0 + da * ease.out(k)); }
const release = f => { f.lockFace = false; f.faceGoal = V.defaultFace(f.team, f.root.position.x); };

async function playEvent(e, my) {
  const live = () => my === tok;
  if (e.k === 'battle') return battleStart(e);
  if (e.k === 'obj') return objAttack(e);
  const c = G.units[e.actor], f = FIGS().get(e.actor);
  if (!c || !f || !f.root.visible) { await wait(.15); return; }
  f.isActor = true; V.focus = f.root.position.clone();
  if (e.k === 'idle') { await wait(.2); return; }
  if (e.k === 'skip') { const k = e.st && e.st[0] && e.st[0].k; banner(e, f, 'st', `${e.ic || ''} ${k === 'air' ? 'AIRBORNE · lands' : 'STUNNED'}`);
    const s = su(e, c.id), d = V.disp.get(c.id); if (d) { d.st = V.stOf(s); V.refreshUnitLabel(c.id); }
    if (k === 'air') { await wait(.25); const p = f.root.position; decal(V.TEX.ring, p, 0xffe0b0, 1.4, .4, 2.4, .45); smoke(p.clone().setY(p.y + .05), 14, 0xd8c8a8, { sp: 2, rise: .2, s: .18, s2: .6, a: .6 }); V.shake(.05);
      await tween(.18, k => f.act.squash = .2 * Math.sin(Math.PI * k)); }
    else await tween(.55, k => { f.act.twist = Math.sin(k * 18) * .25 * (1 - k); f.act.headX = Math.sin(k * 12) * .2; });
    f.act.twist = f.act.headX = 0; await wait(.15); return; }
  const a = KS3.includes(e.k) ? c.def.ab[e.k] : null, pal = palOf(a, f);
  if (e.k === 'miss') { banner(e, f, 'st', `${e.ic || '🙈'} BLINDED · MISS`); const d = V.disp.get(c.id); if (d) { d.st = V.stOf(su(e, c.id)); V.refreshUnitLabel(c.id); }
    await tween(.3, k => f.act.armRx = -1.6 * Math.sin(Math.PI * k)); V.pop(f.chestW().add(f.fwd().multiplyScalar(.6)), 'MISS', 'bad', '', 1.2, f.team); smoke(f.headTop(), 6, 0x1a1428, { sp: .5, s: .2, s2: .5 }); await wait(.3); return; }
  if (a) banner(e, f, e.k === 'r' ? 'R' : '', `${e.k.toUpperCase()} · ${a.name}`);
  else if (e.ic) banner(e, f, 'st', `${e.ic} ${e.name}`);
  if (a) await ability(e, c, f, a, pal, live); else await basic(e, c, f, live);
  release(f);
}

// v19: this event stopped an ability someone had lit (stun, knock-up, silence, a move, a knock-out...): the camera
// closes in on that champion and the cancelled letter is crossed out, so a lost R is never missed
const WHY = { stun: 'stunned', air: 'knocked up', silence: 'silenced', berserk: 'driven berserk', blind: 'blinded', dead: 'knocked out', moved: 'moved off its spot', shift: 'its condition is gone' };
async function cancelShot(e, my) {
  const list = [...e.cancels].sort((x, y) => (y.k === 'r') - (x.k === 'r')).slice(0, 2), cine = V.useCine();
  for (const x of list) { if (my !== tok) return; const u = G.units[x.id], f = FIGS().get(x.id); if (!u || !f) continue;
    const a = u.def.ab[x.k], p = f.root.position.clone(), big = x.k === 'r' || cine;
    V.focus = p.clone(); f.flash(0xff4a5a, .35);
    V.label('bx' + x.id, 'bn3 x t' + u.team, `✖ ${x.k.toUpperCase()} · ${V.esc(a.name)}`, () => f.headTop().add(new V3(0, .32, 0)));
    if (big) V.bigBanner(`<small>${V.esc(u.def.name)}'s ${x.k.toUpperCase()}</small>✖ ${V.esc(a.name)}<small>won't fire: ${x.cond ? 'no longer ' + V.esc(x.cond) : x.cond === '' ? 'no target left' : WHY[x.why] || x.why}</small>`, cine ? 1.25 : .8, 'x');
    if (cine) { const dir = V.curPose.pos.clone().sub(p).setY(0).normalize(), sd = new V3(dir.z, 0, -dir.x); let tt = 0;
      V.setCine(dt => { tt += dt; return { pos: p.clone().addScaledVector(dir, 3).addScaledVector(sd, .9 + tt * .4).add(new V3(0, 1.6, 0)), look: p.clone().add(new V3(0, .5, 0)) }; }, .35); }
    sprite(V.TEX.glow, f.chestW(), 0xff3a4a, 1.6, .3, 1.4, .4); burst(f.headTop(), [0xff4a5a, 0xffffff], 14, 1.6, { g: 0, s: .06 });
    await wait(cine ? 1.25 : big ? .8 : .5); if (cine) V.endCine(); V.dropLabel('bx' + x.id); }
  if (cine) await wait(.3);
}

// the start of a battle: a banner, then hazards and blessings tick
async function battleStart(e) {
  V.bigBanner(e.n > 1 ? `BATTLE ${e.n}<small>something new lit up</small>` : 'BATTLE 1', .9);
  // the fallen who return (late) step in at battle 2
  for (const s of e.snap.units) { const d = V.disp.get(s.id), f = FIGS().get(s.id); if (d && d.late && !s.late && f) { d.late = false; f.setOpacity(1); V.summon(f); } }
  await wait(.45);
  const ids = [...new Set([...e.hits.map(x => x.id), ...e.heals.map(x => x.id)])];
  const kos = [];
  for (const id of ids) { const f = FIGS().get(id); if (!f) continue; const was = V.disp.get(id) || { st: {} }, p = f.root.position.clone();
    if (e.hits.some(x => x.id === id)) { if (was.st.burn || (e.st || []).some(x => x.id === id && x.k === 'burn')) burst(p.clone().setY(p.y + .4), EL.fire, 24, 1.6, { up: 1, g: -2, s: .1 });
      else if (was.st.poison) for (let i = 0; i < 10; i++) V.SOFT.spawn({ p: p.clone().add(rv(.25)).setY(p.y + .5), v: new V3(0, .5, 0), c: 0x9aff4a, s: .08, s2: .15, a: .9, life: .8 });
      else { decal(V.TEX.crack, p, 0xc9ced8, 1.6, .3, 1.4, .5); burst(p.clone().setY(p.y + .15), [0xc9ced8, 0xffffff], 14, 2, { up: 1 }); }
      const r = landHit(e, id, EL.fire); if (r) kos.push(r); }
    if (e.heals.some(x => x.id === id)) landHeal(e, id); }
  await Promise.all(kos);
  await wait(ids.length ? .45 : .2);
}
// towers shoot, the Dragon breathes fire, the Baron slams
async function objAttack(e) {
  const of = V.OBJF[e.obj]; if (!of) { await wait(.2); return; }
  V.focus = of.root.position.clone(); const ids = [...new Set(e.hits.map(x => x.id))], kos = [];
  if (of.kind === 'tower') { of.flash(0xffffff); for (const id of ids) { const t = FIGS().get(id); if (!t) continue; await projectile('bolt', of.tipW(), t.chestW(), [of.team === 'A' ? 0x6ab4ff : 0xff7a59, 0xffffff]); const r = landHit(e, id, [0xffe07a, 0xffffff]); if (r) kos.push(r); } }
  else if (of.kind === 'dragon') { const hl = holdLight(0xff7a2a, 4); await tween(.25, k => of.head && (of.head.rotation.x = -.4 * k));
    await tween(.5, k => { const m = of.tipW(); hl.set(m, 4); for (const id of ids) { const t = FIGS().get(id); if (!t) continue; for (let i = 0; i < 2; i++) V.FX.spawn({ p: m.clone(), v: t.chestW().sub(m).multiplyScalar(rr(1.6, 2.4)).add(rv(.4)), c: pick(EL.fire), c2: 0x601000, s: .14, s2: .3, life: .5, drag: .5 }); } });
    hl.free(); for (const id of ids) { const r = landHit(e, id, EL.fire); if (r) kos.push(r); } of.head && (of.head.rotation.x = 0); }
  else { await tween(.3, k => of.main.rotation.x = -.3 * k); V.shake(.12); for (const id of ids) { const t = FIGS().get(id); if (t) nova(t.root.position, [0xc040ff, 0x8a5aff, 0xffffff], .5, .4); const r = landHit(e, id, [0xc040ff, 0xffffff], { big: 1 }); if (r) kos.push(r); }
    await tween(.25, k => of.main.rotation.x = -.3 * (1 - k)); }
  await Promise.all(kos); await wait(.2);
}
// a basic attack: melee lunge, or the champion's own shot
async function basic(e, c, f, live) {
  const tId = e.hits[0] && e.hits[0].id, oi = e.objHits[0] && e.objHits[0].i;
  const tf = tId != null ? FIGS().get(tId) : null, of = oi != null ? V.OBJF[oi] : null;
  const tp = tf ? tf.chestW() : of ? of.root.position.clone().setY(of.root.position.y + .6) : null; if (!tp) { await wait(.3); return; }
  V.focus = f.root.position.clone().lerp(tp, .5); await faceTo(f, tp);
  const st = f.sp.st, pal = f.el;
  if (c.def.rng <= 1 || st === 'melee') {
    const p0 = f.root.position.clone(), dir = tp.clone().setY(p0.y).sub(p0).normalize();
    await tween(.14, k => { f.act.armRx = -2.2 * k; f.act.twist = .4 * k; f.root.position.copy(p0).addScaledVector(dir, .1 * k); });
    await tween(.08, k => { f.act.armRx = lerp(-2.2, .6, k); f.act.twist = lerp(.4, -.5, k); f.root.position.copy(p0).addScaledVector(dir, .1 + .3 * k); });
    f.big ? sprite(V.TEX.star, tp, pal[0], 2.2, .3, 1.4, .3) : slashArc(tp.clone().addScaledVector(dir, -.15), dir, pal[0], 1, 1); V.shake(.04);
  } else { await shoot(f, tp, pal, st); }
  if (tf) await Promise.all([landHit(e, tId, pal)].filter(Boolean));
  if (of) { of.flash(0xffffff); burst(tp, [...pal, 0xffffff], 14, 3); V.pop(tp.clone().add(new V3(0, .5, 0)), '−' + e.objHits[0].d, G.objs[oi] && G.objs[oi].team ? 'bad' : 'info', '', 1.2, G.objs[oi] && G.objs[oi].team || 'N'); objHp(oi, e.snap.objs[oi].hp); }
  await postMoves(e, f);
  await tween(.16, k => { f.act.armRx = lerp(f.act.armRx, 0, k); f.act.twist = lerp(f.act.twist, 0, k); });
  if (!f.moving) V.placeFig(f, f.hex, f.team);
  await wait(.08);
}
// the champion's own shot: bow, gun, cannon or magic
async function shoot(f, tp, pal, st, type) {
  if (st === 'bow') { await tween(.2, k => { f.act.armLx = -1.4 * k; f.act.armRx = -1.3 * k; f.act.armRz = -.5 * k; }); const from = f.handW(-1).add(new V3(0, .05, 0));
    tween(.15, k => { f.act.armRz = -.5 + .6 * k; }); await projectile(type || 'arrow', from, tp, pal); return; }
  if (st === 'gun' || st === 'cannon') { await tween(.16, k => f.act.armRx = -1.3 * k); const m = f.tipW(); sprite(V.TEX.star, m, 0xffd07a, 2.4, .2, st === 'cannon' ? 1.4 : .9, .18); smoke(m, 5, 0x9a9590, { sp: .4, s: .1, s2: .35 });
    tween(.12, k => f.act.lean = -.15 * Math.sin(Math.PI * k)); V.shake(st === 'cannon' ? .06 : .02);
    await projectile(type || (st === 'cannon' ? 'shell' : 'bullet'), m, tp, pal); if (st === 'cannon') { burst(tp, [0xffb03a, 0xff6a1a, 0xffe07a], 30, 3.4); smoke(tp, 8, 0x5a5550); } return; }
  await tween(.2, k => { f.act.armRx = -1.5 * k; }); const m = f.tipW(); sprite(V.TEX.glow, m, pal[0], 2, .2, .8, .2);
  await projectile(type || 'orb', m, tp, pal);
}
// the moves that come after the hit: pushes, steps
async function postMoves(e, f) {
  const post = e.moves.filter(m => m.kind === 'push' || m.kind === 'step');
  for (const m of post) { const mf = FIGS().get(m.id); if (!mf) continue;
    if (m.kind === 'push') { decal(V.TEX.ring, mf.root.position, 0xffffff, 1.4, .3, 1.8, .35); await V.moveFig(mf, m.to, 'slide'); }
    else await V.moveFig(mf, m.to, 'hop', .26); }
}
// v18: every R gets the close-up; a stage without an R gives it to its best ability instead (the most damage, knock-outs,
// statuses and moves), so stages 1 and 2 have their moment too
V.hlEv = null;
V.setHighlight = ev => {
  V.hlEv = null; if (ev.some(e => e.k === 'r')) return;
  let best = null, bs = 0, dead = new Set();
  for (const e of ev) { const now = new Set(e.snap.units.filter(u => u.dead).map(u => u.id));
    if ('qwe'.includes(e.k) && e.k.length === 1) { const kos = [...now].filter(id => !dead.has(id)).length;
      const sc = e.hits.reduce((a, x) => a + x.d, 0) + e.objHits.reduce((a, x) => a + x.d, 0) * .5 + kos * 10 + (e.st || []).length * 3 + e.moves.length * 2 + e.heals.reduce((a, x) => a + (x.g || 0) + (x.s || 0), 0) * .5;
      if (sc > bs) { bs = sc; best = e; } }
    dead = now; }
  V.hlEv = best;
};
// an ability: wind-up, delivery, impact, statuses, moves
async function ability(e, c, f, a, pal, live) {
  const kind = kindOf(c.def, a, f), isR = e.k === 'r' || e === V.hlEv, cine = isR && V.useCine();   // isR: an R, or the stage's highlight
  const hitIds = [...new Set(e.hits.map(x => x.id))], healIds = [...new Set(e.heals.map(x => x.id))].filter(id => !hitIds.includes(id) || kind === 'support');
  const first = hitIds.length ? FIGS().get(hitIds[0]) : healIds.length ? FIGS().get(healIds[0]) : null;
  const pre = e.moves.filter(m => m.kind === 'dash' || m.kind === 'swap' || m.kind === 'pull');
  if (first) V.focus = f.root.position.clone().lerp(first.root.position, .5);
  // the ultimate: a close-up, a banner across the screen, the letterbox
  if (isR) { V.bigBanner(`<small>${V.esc(c.def.name)}</small>${e.k.toUpperCase()} · ${V.esc(a.name)}${e.k === "r" ? "" : "<small>moment of the stage</small>"}`, cine ? 1.3 : .9);
    if (cine) { const fw = first ? first.root.position.clone().sub(f.root.position).setY(0).normalize() : f.fwd(), sd = new V3(fw.z, 0, -fw.x); let tt = 0;
      V.setCine(dt => { tt += dt; const p = f.root.position.clone(); return { pos: p.clone().addScaledVector(fw, 2.4).addScaledVector(sd, 1.6 + tt * .5).add(new V3(0, 1.1 + tt * .2, 0)), look: p.clone().add(new V3(0, .55, 0)) }; }, .4); } }
  // wind-up: a rune or glow at the weapon, particles pulled in
  if (first && kind !== 'support') await faceTo(f, first.root.position);
  const charge = isR ? (cine ? .75 : .45) : .3, hl = holdLight(pal[0], 3), circle = decal(V.TEX.rune, f.root.position, pal[0], 1.6, .3, isR ? 2.2 : 1.5, charge + .5, { hold: true, spin: 2.5 });
  await tween(charge, k => { const e2 = ease.out(k), tip = f.tipW();
    if (kind === 'nova' || kind === 'twister') { f.act.armRx = f.act.armLx = -2.6 * e2; f.act.crouch = .08 * e2; f.act.lift = .15 * e2; }
    else if (kind === 'strike' || kind === 'chain') { f.act.armRx = -2.3 * e2; f.act.twist = .5 * e2; f.act.crouch = .1 * e2; }
    else if (f.sp.st === 'bow' && ['arrow', 'rain'].includes(kind)) { f.act.armLx = -1.4 * e2 - (kind === 'rain' ? .6 * e2 : 0); f.act.armRx = -1.3 * e2 - (kind === 'rain' ? .6 * e2 : 0); f.act.armRz = -.5 * e2; }
    else { f.act.armRx = -2.4 * e2; f.act.armLx = -1.2 * e2; }
    hl.set(tip, 1 + 4 * e2); if (f.orbM) f.orbM.emissiveIntensity = 1.6 + 3 * e2;
    for (let i = 0; i < (isR ? 3 : 2); i++) { const from = tip.clone().add(rv(rr(.4, .8))); V.FX.spawn({ p: from, v: tip.clone().sub(from).multiplyScalar(2.8), c: pick(pal), c2: 0xffffff, s: .07, s2: .02, life: .34, drag: 0 }); } });
  if (f.orbM) f.orbM.emissiveIntensity = 1.8; hl.free();
  if (cine) { V.endCine(); V.kick(-4, .35); }
  // delivery
  const kos = [];
  const hitAll = (ids, o) => { for (const id of ids) { const r = landHit(e, id, pal, o); if (r) kos.push(r); } };
  const big = isR ? { big: 1 } : {};
  if (isR) { screenFlash(e.k === 'r' ? '#ffe8c0' : '#fff', cine ? .45 : .3, .22); }
  if (kind === 'support') {
    await tween(.15, k => f.act.armRx = -2.6);
    pillar(f.root.position, pal[0], 2, .55, .6, 1.4); burst(f.chestW(), [...pal, 0xffffff], 20, 2, { g: -1 });
    const ts = healIds.length ? healIds : hitIds;
    await Promise.all(ts.map((id, i) => { const t = FIGS().get(id); if (!t || t === f) return wait(.05); return wait(i * .06).then(() => projectile('orb', f.tipW(), t.chestW(), [0x8ef0a0, 0xffffff, pal[0]], { r: .07, dur: .3 })); }));
    if (a.fetch) await preMoves(pre, f, e);
    for (const id of ts) landHeal(e, id);
    if (isR) decal(V.TEX.rune, f.root.position, 0x8ef0a0, 2, .5, (a.rad || 2) * 2.4, 1.1, { hold: true, spin: 1.5 });
    hitAll(hitIds.filter(id => !ts.includes(id)));
  } else if (kind === 'strike') {
    const dash = pre.find(m => m.kind === 'dash' && m.id === c.id);
    if (dash) await V.moveFig(f, dash.to, 'dash'); if (first) await faceTo(f, first.root.position);
    const p0 = f.root.position.clone(), tp = first ? first.chestW() : f.chestW().add(f.fwd()), dir = tp.clone().setY(p0.y).sub(p0).normalize();
    await tween(.09, k => { f.act.armRx = lerp(-2.3, .7, k); f.act.twist = lerp(.5, -.6, k); f.root.position.copy(p0).addScaledVector(dir, .3 * k); });
    hitstop(isR ? .1 : .05); V.shake(isR ? .16 : .07); V.kick(isR ? -5 : -2);
    for (const id of hitIds) { const t = FIGS().get(id); if (!t) continue; const q = t.chestW(); slashArc(q.clone().addScaledVector(dir, -.1), dir, pal[0], isR ? 1.8 : 1.2, 1); if (isR) slashArc(q, dir, pal[1] || pal[0], 1.6, -1); streaks(q, pal[0], isR ? 14 : 8, .6, 5, .35); }
    if (isR && first) { pillar(first.root.position, pal[0], 3, .45, .55, 1.6); lightPulse(tp, pal[0], 20, 6, .5, .05); }
    hitAll(hitIds, big);
    await tween(.2, k => f.root.position.copy(p0).addScaledVector(dir, .3 * (1 - k)));
  } else if (kind === 'chain') {
    if (first) { const pull = pre.find(m => m.kind === 'pull' && m.id === hitIds[0]);
      await tether(() => f.handW(1), () => first.chestW(), pal[0], .3);
      if (pull) { const tl = tether(() => f.handW(1), () => first.chestW(), pal[0], .35); await V.moveFig(first, pull.to, 'pull', .3); await tl; }
      await tween(.08, k => { f.act.armRx = lerp(-2.3, .5, k); }); slashArc(first.chestW(), first.root.position.clone().sub(f.root.position).normalize(), pal[0], 1, 1); V.shake(.06); }
    hitAll(hitIds, big);
  } else if (kind === 'swap') {
    const t = first; if (t) { await projectile('orb', f.tipW(), t.chestW(), pal); for (const x of [f, t]) { sprite(V.TEX.rune, x.chestW(), pal[0], 2, .3, 1.4, .5, { spin: 3 }); burst(x.chestW(), pal, 16, 2); } }
    await preMoves(pre, f, e); hitAll(hitIds, big);
  } else if (kind === 'nova') {
    await tween(.12, k => { f.act.armRx = f.act.armLx = lerp(-2.6, .5, k); f.act.lift = .15 * (1 - k); f.act.crouch = lerp(.08, .2, k); });
    const R = (a.rad || 1) * (isR ? 1.15 : 1); nova(f.root.position, pal, R, isR ? .65 : .5); V.shake(isR ? .18 : .09); V.kick(isR ? -5 : -3); if (isR) { hitstop(.1); pillar(f.root.position, pal[0], 3.4, .6, .6, 1.5); }
    if (a.air) for (const id of hitIds) { const t = FIGS().get(id); if (t) decal(V.TEX.ring, t.root.position, 0xffffff, 1.6, .3, 1.6, .4); }
    await wait(.08); hitAll(hitIds, big); await tween(.15, k => f.act.crouch = .2 * (1 - k));
  } else if (kind === 'twister') {
    await tween(.12, k => { f.act.armRx = f.act.armLx = lerp(-2.6, -1.2, k); });
    await Promise.all(hitIds.map(id => { const t = FIGS().get(id); return t ? twister(t.root.position, pal, isR ? .75 : .55) : wait(.1); })); hitAll(hitIds, big);
  } else if (kind === 'beam') {
    const ts = hitIds.map(id => FIGS().get(id)).filter(Boolean); if (ts.length) { const far = ts.reduce((b, t) => t.root.position.distanceTo(f.root.position) > b.root.position.distanceTo(f.root.position) ? t : b);
      const from = f.tipW(), to = far.chestW().add(far.chestW().sub(from).normalize().multiplyScalar(.6)); screenFlash('#' + new TH.Color(pal[0]).getHexString(), .15, .2); V.kick(-3);
      const bp = beam(from, to, pal[0], isR ? .7 : .5, isR ? .12 : .08); await wait(.12); for (const t of ts) { sprite(V.TEX.star, t.chestW(), pal[0], 2, .3, 1.8, .35); } hitAll(hitIds, big); await bp; }
  } else if (kind === 'rain') {
    const up = f.tipW(); if (f.sp.st === 'bow') await projectile('arrow', f.handW(-1), up.clone().add(new V3(0, 3, 0)), pal, { dur: .2, arc: 0 }); else { sprite(V.TEX.glow, up, pal[0], 2.4, .2, 1, .25); await wait(.12); }
    const type = pal === EL.ice || f.el === EL.ice ? 'ice' : f.sp.st === 'bow' ? 'arrow' : f.sp.st === 'cannon' ? 'shell' : f.sp.st === 'gun' ? 'bullet' : 'orb';
    await Promise.all(hitIds.map((id, i) => { const t = FIGS().get(id); if (!t) return wait(.1); const tp = t.root.position.clone().setY(t.root.position.y + .3);
      return wait(i * .09).then(() => Promise.all([0, 1, 2].map(j => wait(j * .05).then(() => projectile(type, tp.clone().add(new V3(rr(-.6, .6), 4.2, rr(-.6, .6))), tp.clone().add(new V3(rr(-.3, .3), 0, rr(-.3, .3))), pal, { arc: 0, dur: .32 })))))
        .then(() => { decal(V.TEX.ring, t.root.position, pal[0], 1.8, .3, 1.8, .4); burst(tp, [...pal, 0xffffff], 18, 2.6, { up: 1 }); landHitInto(e, id, pal, big, kos); }); }));
  } else if (kind === 'meteor') {
    const t = first; if (t) { const tp = t.root.position.clone(), from = tp.clone().add(new V3(-2.5, 7, -2)); const g = V.GRP(); scene().add(g);
      V.part(new TH.DodecahedronGeometry(.32), V.glow(0x5a2a1a, .6), g, [0, 0, 0], { t: .02 }); const halo = new TH.Sprite(new TH.SpriteMaterial({ map: V.TEX.glow, color: V.hdr(0xff8a3a, 2.4), transparent: true, blending: TH.AdditiveBlending, depthWrite: false })); halo.scale.setScalar(1.8); g.add(halo);
      decal(V.TEX.rune, tp, 0xff6a1a, 2, .3, 2.6, .9, { hold: true, spin: 2 });
      await tween(.55, k => { g.position.copy(from).lerp(tp, ease.in(k)); g.rotation.x += .2; for (let i = 0; i < 4; i++) V.FX.spawn({ p: g.position.clone().add(rv(.25)), v: rv(.5), c: pick(EL.fire), c2: 0x401000, s: .22, s2: .05, life: .5 }); smoke(g.position, 1, 0x4a3a34, { s: .3, s2: .7, life: .8 }); });
      scene().remove(g); screenFlash('#ffb070', .55, .3); V.shake(.25); V.kick(-6, .4); hitstop(.12);
      nova(tp, EL.fire, 1.4, .7); pillar(tp, 0xff8a3a, 4, .7, .7, 1.8); streaks(tp.clone().setY(tp.y + .3), 0xffb070, 18, .9, 7, .5, .5); }
    hitAll(hitIds, big);
  } else if (kind === 'dark') {
    const dk = new TH.Mesh(new TH.SphereGeometry(30, 16, 10), new TH.MeshBasicMaterial({ color: 0x0a0418, transparent: true, opacity: 0, side: TH.BackSide, depthWrite: false })); dk.position.copy(V.curPose.look); scene().add(dk);
    await tween(.3, k => dk.material.opacity = .55 * k);
    for (const id of hitIds) { const t = FIGS().get(id); if (!t) continue; const tp = t.root.position; beam(tp.clone().add(new V3(0, 4, 0)), tp.clone(), pal[0], .35, .1); sprite(V.TEX.rune, t.chestW(), pal[0], 2, .3, 1.6, .5, { spin: 2 }); await wait(.06); }
    await wait(.15); hitAll(hitIds, big); tween(.35, k => dk.material.opacity = .55 * (1 - k)).then(() => scene().remove(dk));
  } else {   // a projectile per target: arrows, orbs, bullets, shells, shards
    const type = kind === 'arrow' ? (f.sp.off === 'iceBow' ? 'ice' : 'arrow') : kind === 'bullet' ? 'bullet' : kind === 'shell' ? 'shell' : f.sp.w === 'dagger' ? 'dagger' : pal === EL.ice || (f.el === EL.ice && a.chill) ? 'ice' : 'orb';
    if (f.sp.st === 'gun' || f.sp.st === 'cannon') { const m = f.tipW(); sprite(V.TEX.star, m, 0xffd07a, 2.4, .2, 1.2, .2); smoke(m, 5, 0x9a9590, { sp: .4, s: .1, s2: .35 }); V.shake(.04); }
    await Promise.all(hitIds.map((id, i) => { const t = FIGS().get(id); if (!t) return wait(.1); return wait(i * .08).then(() => projectile(type, f.sp.st === 'bow' ? f.handW(-1) : f.tipW(), t.chestW(), pal, { r: isR ? .16 : .1 }))
      .then(() => { const tp = t.chestW(); sprite(V.TEX.ring, tp, pal[0], 1.8, .2, isR ? 2.2 : 1.4, .35); if (type === 'shell' || a.splash || isR) { burst(tp, [...pal, 0xffffff], 26, 3.2); smoke(tp, 6, 0x5a5550); } landHitInto(e, id, pal, big, kos); }); }));
  }
  // splash ripples on the hexes set on fire
  if (a.ignite) for (const id of hitIds) { const t = FIGS().get(id); if (t) burst(t.root.position.clone().setY(t.root.position.y + .1), EL.fire, 16, 1.6, { up: 1, g: -1 }); }
  if (a.drain) { for (const id of hitIds) { const t = FIGS().get(id); if (t) for (let i = 0; i < 10; i++) { const from = t.chestW(); V.FX.spawn({ p: from.clone().add(rv(.2)), c: pick([0xff3a5a, 0xff8aa0]), s: .08, s2: .03, life: .5, d: from, fn: (q) => { const k = q.t / q.life; q.p.copy(q.d).lerp(f.chestW(), ease.inOut(k)).add(new V3(0, Math.sin(Math.PI * k) * .4, 0)); } }); } }
    if (e.heals.some(x => x.id === c.id)) await wait(.3); }
  if (e.heals.some(x => x.id === c.id) && kind !== 'support') landHeal(e, c.id);
  if (a.allyShield || a.allyHeal) for (const id of healIds) if (id !== c.id) landHeal(e, id);
  if (kind !== 'support' && kind !== 'swap') { const others = pre.filter(m => !(m.kind === 'dash' && m.id === c.id) && !(m.kind === 'pull' && kind === 'chain')); if (others.length) await preMoves(others, f, e); }
  await Promise.all(kos);
  await postMoves(e, f);
  await tween(.18, k => { for (const key of ['armRx', 'armLx', 'armRz', 'twist', 'crouch', 'lift']) f.act[key] = lerp(f.act[key], 0, k); });
  await circle.p.catch(() => { });
  await wait(isR ? .2 : .08);
}
function landHitInto(e, id, pal, o, kos) { const r = landHit(e, id, pal, o); if (r) kos.push(r); }
async function preMoves(pre, f, e) {
  for (const m of pre) { const mf = FIGS().get(m.id); if (!mf) continue;
    if (m.kind === 'swap') { await V.moveFig(mf, m.to, 'swap'); }
    else if (m.kind === 'pull') await V.moveFig(mf, m.to, 'pull', .3);
    else await V.moveFig(mf, m.to, 'dash'); }
}
async function twister(p, pal, dur) {
  const g = V.GRP(); g.position.copy(p); scene().add(g); const ms = [];
  for (let i = 0; i < 5; i++) { const m = new TH.Mesh(new TH.TorusGeometry(.18 + i * .1, .03, 6, 20), glowMat(pal[i % pal.length], 1.2)); m.rotation.x = Math.PI / 2; m.position.y = .15 + i * .3; g.add(m); ms.push(m); }
  await tween(dur, k => { ms.forEach((m, i) => { m.rotation.z += .3 + i * .05; m.position.x = Math.sin(V.gameT * 8 + i) * .08 * i; m.material.opacity = k > .7 ? (1 - k) / .3 : Math.min(1, k * 4); });
    if (rnd() < .8) V.FX.spawn({ p: p.clone().add(new V3(rr(-.4, .4), rr(0, .3), rr(-.4, .4))), v: new V3(rr(-.5, .5), rr(1.5, 3), rr(-.5, .5)), c: pick(pal), s: .07, s2: .01, life: .5 }); });
  scene().remove(g);
}
function kindOf(def, a, f) {
  const O = { Meteor: 'meteor', 'Arrow Rain': 'rain', Firestorm: 'rain', 'Deep Freeze': 'rain', Barrage: 'rain', Blizzard: 'rain', Hailstorm: 'rain', Grapeshot: 'rain', Nightfall: 'dark', Eclipse: 'dark', 'Mass Hysteria': 'dark',
    Sunbeam: 'beam', Lance: 'beam', 'Prism Lance': 'beam', Beam: 'beam', Focus: 'beam', Tempest: 'twister', 'Eye of the Storm': 'twister', Cyclone: 'twister', Avalanche: 'nova', Displace: 'swap' };
  if (O[a.name]) return O[a.name];
  if (a.tg === 'allies' || a.tg === 'allyLow') return 'support';
  if (a.pull) return 'chain';
  if (a.tg === 'around') return def.rng > 1 && (a.rad || 1) >= 2 && ['bow', 'gun', 'cannon'].includes(f.sp.st) ? 'rain' : 'nova';
  if (a.dash || def.rng <= 1) return 'strike';
  return { bow: 'arrow', gun: 'bullet', cannon: 'shell' }[f.sp.st] || (a.behind ? 'beam' : 'orb');
}
V.kindOf = kindOf;
})();
