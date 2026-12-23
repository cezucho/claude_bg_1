// AUGURY · placement prototype · 3D view: the 30 champions and the objectives, built by script from simple shapes
// (chibi proportions, toon shading, ink outlines). One spec line per champion; one builder per body plan.
(() => {
'use strict';
const V = window.V3K, TH = window.THREE; if (!TH) return;
const V3 = TH.Vector3, TAU = Math.PI * 2;
const { rnd, rr, pick } = V;
const S = (r, w = 14, h = 10) => new TH.SphereGeometry(r, w, h);
const CY = (rt, rb, h, n = 12) => new TH.CylinderGeometry(rt, rb, h, n);
const CO = (r, h, n = 10) => new TH.ConeGeometry(r, h, n);
const BX = (x, y, z) => new TH.BoxGeometry(x, y, z);
const CAP = (r, l) => new TH.CapsuleGeometry(r, l, 4, 10);
const TO = (R, r, arc = TAU, n = 20) => new TH.TorusGeometry(R, r, 6, n, arc);
const OC = r => new TH.OctahedronGeometry(r);

// element colours: the abilities and the idle sparkle use them
const EL = {
  fire: [0xff6a1a, 0xffb03a, 0xffe07a], ice: [0x8fe8ff, 0xd8f6ff, 0x4fb8ff], nature: [0x7bdc5a, 0xc6f07a, 0x3f9a3a], poison: [0x9aff4a, 0x5adf3a, 0xd0ff7a],
  shadow: [0x9a5aff, 0x6a2ad0, 0xff5aa8], light: [0xffe8a0, 0xffffff, 0xffc84a], water: [0x4fd0ff, 0x9af0ff, 0x2a8aff], wind: [0xd8fff4, 0x9affe0, 0xffffff],
  arcane: [0xc07aff, 0x46ffd0, 0xffffff], earth: [0xe0b070, 0xb08050, 0xfff0c0], storm: [0xfff07a, 0x9ad8ff, 0xffffff], death: [0x7affc8, 0x3a8a7a, 0xd8fff0],
  illusion: [0xff8ad8, 0xb07aff, 0xffffff], crystal: [0xff9ac8, 0xffd8ec, 0xc07aff],
};
V.EL = EL;
// one line per champion: build, colours, head pieces, weapons, back pieces, element, attack style
const SPEC = {
  anchor: { b: 'human', sc: 1.1, sk: 0xf2c7a0, o: 0x2d4f7a, o2: 0x2fa3a0, h: 0x5a3a22, head: ['helmet'], w: 'anchor', off: 'shield', el: 'water', st: 'melee', stocky: 1 },
  bulwark: { b: 'golem', o: 0x8cc4ec, o2: 0x3b5a80, eye: 0x3ff0ff, head: ['visor'], fist: 'ice', el: 'ice', st: 'melee' },
  thorn: { b: 'golem', o: 0x6b4a2c, o2: 0x2f6a2a, eye: 0xffb030, head: ['brambles'], w: 'club', fist: 'wood', el: 'nature', st: 'melee' },
  ember: { b: 'human', sk: 0xf5c49a, o: 0x8a4a2a, o2: 0xe0702a, h: 0xff6a1a, head: ['flameHair', 'foxEars'], w: 'claws', off: 'claws', back: ['foxTail'], el: 'fire', st: 'melee' },
  viper: { b: 'human', sk: 0xe8c0a0, o: 0x2c2c58, o2: 0x3a3a46, h: 0x15152a, eye: 0xaaff3a, head: ['ninja', 'mask'], w: 'dagger', off: 'dagger', back: ['snakeScarf'], el: 'poison', st: 'melee' },
  fang: { b: 'beast', sc: 1.08, sk: 0x8a7a6a, o: 0x6a4a30, o2: 0x6a8a4a, head: ['wolf'], w: 'claws', off: 'claws', back: ['wolfTail'], el: 'earth', st: 'melee', stocky: 1 },
  lens: { b: 'robot', o: 0xf2f0ff, o2: 0x8a5aff, head: ['wizHat', 'antenna'], w: 'runes', el: 'arcane', st: 'magic' },
  rime: { b: 'human', robe: 1, sk: 0xf6dcd0, o: 0xbfe4ff, o2: 0xffffff, h: 0xf4f8ff, head: ['longHair', 'iceCrown'], w: 'staffIce', el: 'ice', st: 'magic' },
  pyra: { b: 'human', robe: 1, sk: 0xf5c9a8, o: 0xd8402a, o2: 0xff9a3a, h: 0xb8361a, head: ['witchHat'], w: 'staffFire', off: 'fireball', el: 'fire', st: 'magic' },
  ranger: { b: 'human', sk: 0xf2c9a2, o: 0x2f7a3a, o2: 0x7a5232, h: 0x8a5a2a, head: ['hood', 'elfEars'], off: 'bow', back: ['cape', 'quiver'], el: 'nature', st: 'bow' },
  gunner: { b: 'human', sc: .92, sk: 0x8acb5a, o: 0xc8402a, o2: 0x6a4a2a, h: 0x3a2a1a, head: ['goggles', 'goblinEars'], w: 'cannon', el: 'fire', st: 'cannon' },
  flint: { b: 'human', sk: 0xf0c39e, o: 0x7a5232, o2: 0xd8a84a, h: 0x4a3020, head: ['wideHat'], w: 'rifle', back: ['coat'], el: 'storm', st: 'gun' },
  oriel: { b: 'human', robe: 1, sk: 0xf8d8c0, o: 0xffffff, o2: 0xf2c35a, h: 0xffd86a, head: ['longHair', 'halo'], w: 'sceptre', back: ['wings'], el: 'light', st: 'magic' },
  seer: { b: 'human', robe: 1, sk: 0xcdb8e0, o: 0x5a2a8a, o2: 0x2fb8a8, h: 0x2a1a3a, head: ['hood', 'thirdEye'], w: 'orb', el: 'arcane', st: 'magic', dark: 1 },
  brook: { b: 'human', robe: 1, sk: 0xf5d2b8, o: 0x2fb8b0, o2: 0xb8fff0, h: 0x4fd0ff, head: ['waterHair'], w: 'staffCoral', el: 'water', st: 'magic' },
  talon: { b: 'beast', sk: 0x7a5a3a, o: 0x3d6f9e, o2: 0xf2f2f2, head: ['eagle'], w: 'claws', off: 'claws', back: ['wings'], wingc: 0x8a6a4a, el: 'wind', st: 'melee' },
  mirage: { b: 'human', robe: 1, sk: 0xe8d0f8, o: 0x7a4fa8, o2: 0xff8ad8, h: 0xf0e0ff, head: ['longHair', 'veil'], w: 'mirrors', el: 'illusion', st: 'magic' },
  blaze: { b: 'human', sk: 0xf2c29a, o: 0xb5532a, o2: 0x5a2a1a, h: 0xffb030, head: ['hood'], off: 'bow', back: ['quiver', 'cape'], el: 'fire', st: 'bow' },
  nimbus: { b: 'spirit', sk: 0xf2f8ff, o: 0x8fd0e0, o2: 0x4f8f9a, h: 0xffffff, head: ['cloudHair'], back: ['cloudSeat'], el: 'wind', st: 'magic' },
  cinder: { b: 'golem', o: 0x2e2626, o2: 0xff6a1a, eye: 0xffa030, head: ['flameTop'], fist: 'magma', el: 'fire', st: 'melee', magma: 1 },
  gale: { b: 'human', sk: 0xf2cfa8, o: 0xf4f8ff, o2: 0x7ac8ff, h: 0x2a2a3a, head: ['topknot'], w: 'staffPinwheel', back: ['ribbons'], el: 'wind', st: 'melee' },
  reaper: { b: 'human', robe: 1, sk: 0xeeeee4, o: 0x2c3444, o2: 0x7a5a3a, h: 0x2c3444, head: ['hood', 'skull'], w: 'scythe', el: 'death', st: 'melee' },
  shiver: { b: 'beast', sk: 0xeef6ff, o: 0x3a6ad8, o2: 0x9fd8ff, head: ['lynx'], w: 'claws', off: 'claws', back: ['catTail'], el: 'ice', st: 'melee' },
  wisp: { b: 'spirit', sc: .92, sk: 0xfff6c8, o: 0xf2d27a, o2: 0xfff6d0, h: 0xf2d27a, head: ['hoodWisp'], w: 'lantern', el: 'light', st: 'magic', glowFace: 1 },
  umbra: { b: 'human', robe: 1, sk: 0x1a1028, o: 0x3a1a5a, o2: 0x9a5aff, h: 0x3a1a5a, head: ['hood', 'glowEyes'], w: 'orbDark', el: 'shadow', st: 'magic', dark: 1 },
  quartz: { b: 'human', robe: 1, sk: 0xf8d0d8, o: 0xd8c09a, o2: 0xff9ac8, h: 0xffc0e0, head: ['crystalCrown'], w: 'crystal', back: ['crystals'], el: 'crystal', st: 'magic' },
  hail: { b: 'human', sk: 0xf8d8c8, o: 0xa8d4ff, o2: 0xffffff, h: 0x8a6a4a, head: ['parka'], off: 'iceBow', el: 'ice', st: 'bow' },
  dusk: { b: 'human', sk: 0xe8c8a8, o: 0x1f4a4a, o2: 0x1a1a22, h: 0x1a1a22, eye: 0xffb030, head: ['hood', 'mask'], w: 'crossbow', back: ['cape', 'raven'], el: 'shadow', st: 'bow' },
  ash: { b: 'human', sk: 0xf5c9a0, o: 0xd8302a, o2: 0xf2c35a, h: 0x8a2a1a, head: ['phoenix'], w: 'fan', off: 'fan', back: ['ribbons'], el: 'fire', st: 'magic' },
  moss: { b: 'turtle', sk: 0x9ac86a, o: 0x6a8a3a, o2: 0x8a6a4a, w: 'staffVine', el: 'nature', st: 'magic' },
};
V.SPEC = SPEC;
const TEAMC = { A: 0x3d8bff, B: 0xff5a4a };

// ───────── a figure: pivots the effects can drive (body, torso, head, arms, legs, hands) ─────────
function makeFigure(defId, team) {
  const sp = SPEC[defId] || SPEC.anchor, el = EL[sp.el] || EL.arcane;
  const M = {}; const mat = (k, c, o) => M[k] || (M[k] = V.toon(c, o));
  const glowM = (k, c, i = 1.6) => M[k] || (M[k] = V.glow(c, i));
  const P = (geo, m, parent, pos, o = {}) => V.part(geo, m, parent, pos, { t: .016, ...o });
  const root = V.GRP(), body = V.GRP(); root.add(body);
  // the base: a dark disc and a glowing ring in the team colour
  P(CY(.4, .44, .07, 24), mat('base', 0x46506e), root, [0, .035, 0], { t: .012 });
  const ring = V.part(TO(.4, .028, TAU, 36), V.toon(TEAMC[team], { emissive: TEAMC[team], emissiveIntensity: 2.2 }), root, [0, .07, 0], { rot: [Math.PI / 2, 0, 0], outline: false });
  const inner = V.GRP(); body.add(inner); const sc = sp.sc || 1; inner.scale.setScalar(sc);
  const f = { defId, team, sp, el, root, body, inner, ring, M, act: { armRx: 0, armRz: 0, armLx: 0, armLz: 0, lean: 0, lift: 0, crouch: 0, spin: 0, headX: 0, twist: 0, squash: 0 }, anim: [], spinners: [], swing: [], float: 0, chest: .62 * sc, top: 1.12 * sc };
  const B = BUILD[sp.b] || BUILD.human; B(f, sp, P, mat, glowM);
  for (const k of sp.head || []) (HEAD[k] || (() => { }))(f, sp, P, mat, glowM);
  for (const k of sp.back || []) (BACK[k] || (() => { }))(f, sp, P, mat, glowM);
  if (sp.w) (WEAP[sp.w] || (() => { }))(f, sp, P, mat, glowM, f.handR, 1);
  if (sp.off) (WEAP[sp.off] || (() => { }))(f, sp, P, mat, glowM, f.handL, -1);
  finish(f);
  return f;
}
V.makeFigure = makeFigure;

// ───────── body plans ─────────
const BUILD = {
  human(f, sp, P, mat, glowM) {
    const st = sp.stocky ? 1.12 : 1, sk = mat('sk', sp.sk), o = mat('o', sp.o), o2 = mat('o2', sp.o2), boot = mat('boot', sp.robe ? sp.o : 0x4a3424);
    const hips = V.GRP(); hips.position.y = .27; f.inner.add(hips); f.hips = hips;
    const leg = x => { const l = V.GRP(); l.position.set(x, 0, 0); hips.add(l); P(CAP(.068 * st, .1), sp.robe ? o : o2, l, [0, -.1, 0]); P(BX(.12 * st, .08, .17), boot, l, [0, -.22, .025], { t: .012 }); return l; };
    f.legL = leg(-.09 * st); f.legR = leg(.09 * st);
    const torso = V.GRP(); hips.add(torso); f.torso = torso;
    P(CY(.15 * st, .18 * st, .3, 14), o, torso, [0, .15, 0]);
    P(TO(.172 * st, .028, TAU, 18), o2, torso, [0, .03, 0], { rot: [Math.PI / 2, 0, 0], t: .01 });
    if (sp.robe) { const skirt = P(CY(.17, .3, .34, 16), o, torso, [0, -.1, 0]); P(TO(.3, .025, TAU, 20), o2, torso, [0, -.265, 0], { rot: [Math.PI / 2, 0, 0], outline: false }); f.skirt = skirt; }
    P(S(.07, 10, 8), o2, torso, [0, .3, 0], { scale: [2.2 * st, .6, 1.6], t: .01 });   // collar
    const head = V.GRP(); head.position.y = .33; torso.add(head); f.head = head;
    const hm = P(S(.205, 18, 14), sp.glowFace ? glowM('face', sp.sk, .9) : sk, head, [0, .18, 0], { scale: [1, .95, .97] }); f.headMesh = hm;
    eyes(f, sp, P, mat, glowM, .2, .17);
    const arm = (x, s) => { const a = V.GRP(); a.position.set(x * st, .26, 0); torso.add(a); P(S(.07 * st, 10, 8), o2, a, [0, 0, 0], { t: .012 }); P(CAP(.052 * st, .12), o, a, [0, -.1, 0]);
      P(S(.06 * st, 10, 8), sp.b === 'beast' ? sk : sk, a, [0, -.215, 0], { t: .012 }); const hand = V.GRP(); hand.position.set(0, -.235, .01); a.add(hand); return [a, hand]; };
    [f.armL, f.handL] = arm(-.2, -1); [f.armR, f.handR] = arm(.2, 1);
    f.chest = .55 * (sp.sc || 1); f.top = .98 * (sp.sc || 1);
  },
  beast(f, sp, P, mat, glowM) {
    BUILD.human(f, { ...sp, o: sp.o, robe: 0 }, P, mat, glowM);
    // fur on the head and arms: the skin colour is the fur; a lighter muzzle
    f.headMesh.scale.set(1.02, .94, 1);
  },
  golem(f, sp, P, mat, glowM) {
    const o = mat('o', sp.o), o2 = sp.magma ? glowM('o2', sp.o2, 1.8) : mat('o2', sp.o2);
    const hips = V.GRP(); hips.position.y = .22; f.inner.add(hips); f.hips = hips;
    const leg = x => { const l = V.GRP(); l.position.set(x, 0, 0); hips.add(l); P(BX(.17, .2, .18), o, l, [0, -.1, 0]); P(BX(.21, .07, .25), o2, l, [0, -.19, .03], { t: .012 }); return l; };
    f.legL = leg(-.13); f.legR = leg(.13);
    const torso = V.GRP(); hips.add(torso); f.torso = torso;
    if (sp.fist === 'wood') { P(CY(.26, .3, .5, 10), o, torso, [0, .25, 0]); for (let i = 0; i < 7; i++) P(BX(.03, .4, .03), mat('bark', 0x4a3220), torso, [Math.sin(i) * .27, .25, Math.cos(i) * .27], { rot: [0, i, 0], outline: false }); }
    else { P(BX(.56, .44, .42), o, torso, [0, .24, 0]); P(BX(.4, .2, .06), o2, torso, [0, .28, .21]); }
    if (sp.magma) for (let i = 0; i < 5; i++) P(BX(.03, rr(.15, .3), .02), o2, torso, [rr(-.22, .22), .24 + rr(-.1, .1), .215], { rot: [0, 0, rr(-.8, .8)], outline: false });
    if (sp.fist === 'ice') { P(S(.09, 14, 10), glowM('core', 0x3ff0ff, 2), torso, [0, .3, .25], { outline: false }); for (const x of [-.2, .2]) P(OC(.07), glowM('icec', 0xbff4ff, .8), torso, [x, .5, 0], { scale: [1, 1.8, 1] }); }
    const head = V.GRP(); head.position.y = .46; torso.add(head); f.head = head;
    if (sp.fist === 'wood') { P(S(.2, 12, 10), o, head, [0, .1, .02], { scale: [1, .9, 1] }); P(S(.11, 12, 8), mat('hollow', 0x1a1008), head, [0, .1, .14], { scale: [1.3, .9, .5], outline: false });
      for (const x of [-.05, .05]) P(S(.028, 8, 6), glowM('eye', sp.eye, 2.4), head, [x, .11, .2], { outline: false }); }
    else { P(BX(.32, .24, .3), o, head, [0, .13, 0]); if (sp.fist === 'ice') P(BX(.26, .06, .04), glowM('eye', sp.eye, 2.2), head, [0, .15, .16], { outline: false });
      else for (const x of [-.07, .07]) P(S(.03, 8, 6), glowM('eye', sp.eye, 2.4), head, [x, .15, .16], { outline: false }); }
    const arm = x => { const a = V.GRP(); a.position.set(x, .38, 0); torso.add(a); P(S(.12, 12, 10), o2, a, [0, 0, 0]); P(CY(.07, .08, .22, 8), o, a, [0, -.15, 0]);
      const fm = sp.fist === 'ice' ? glowM('fist', 0xbff4ff, .5) : sp.fist === 'magma' ? glowM('fist', 0xff6a1a, 1.4) : o;
      const fist = P(sp.fist === 'wood' ? S(.13, 10, 8) : BX(.22, .22, .22), fm, a, [0, -.33, 0]); if (sp.fist === 'ice') for (let i = 0; i < 3; i++) P(OC(.05), glowM('icec', 0xbff4ff, .8), fist, [rr(-.08, .08), rr(-.05, .1), .11], { scale: [1, 1.6, 1], outline: false });
      const hand = V.GRP(); hand.position.set(0, -.36, 0); a.add(hand); return [a, hand]; };
    [f.armL, f.handL] = arm(-.4); [f.armR, f.handR] = arm(.4);
    f.chest = .55; f.top = 1.0; f.big = 1;
  },
  robot(f, sp, P, mat, glowM) {
    const o = mat('o', sp.o), o2 = mat('o2', sp.o2);
    const hips = V.GRP(); hips.position.y = .2; f.inner.add(hips); f.hips = hips;
    const leg = x => { const l = V.GRP(); l.position.set(x, 0, 0); hips.add(l); P(CY(.04, .04, .12, 8), o2, l, [0, -.07, 0]); P(BX(.12, .06, .16), o, l, [0, -.15, .02], { t: .012 }); return l; };
    f.legL = leg(-.1); f.legR = leg(.1);
    const torso = V.GRP(); hips.add(torso); f.torso = torso;
    P(S(.28, 20, 14), o, torso, [0, .26, 0]); P(TO(.28, .025, TAU, 24), o2, torso, [0, .2, 0], { rot: [Math.PI / 2, 0, 0], outline: false });
    const head = V.GRP(); head.position.y = .3; torso.add(head); f.head = head;
    P(CY(.13, .13, .08, 20), mat('rim', 0x3a2a5a), head, [0, -.02, .25], { rot: [Math.PI / 2, 0, 0] });
    f.lens = P(S(.11, 16, 12), glowM('lens', 0x46ffd0, 1.6), head, [0, -.02, .27], { scale: [1, 1, .5], outline: false });
    P(S(.04, 8, 6), glowM('lensc', 0xffffff, 2), head, [.03, .01, .32], { outline: false });
    const arm = x => { const a = V.GRP(); a.position.set(x, .26, 0); torso.add(a); P(CY(.03, .03, .16, 8), o2, a, [0, -.08, 0]); P(S(.05, 10, 8), o, a, [0, -.18, 0]); const hand = V.GRP(); hand.position.set(0, -.2, 0); a.add(hand); return [a, hand]; };
    [f.armL, f.handL] = arm(-.3); [f.armR, f.handR] = arm(.3);
    f.chest = .46; f.top = .92; f.noEyes = 1;
  },
  spirit(f, sp, P, mat, glowM) {
    const o = mat('o', sp.o), o2 = mat('o2', sp.o2), sk = sp.glowFace ? glowM('face', sp.sk, .9) : mat('sk', sp.sk);
    const hips = V.GRP(); hips.position.y = .36; f.inner.add(hips); f.hips = hips; f.float = 1;
    f.legL = V.GRP(); f.legR = V.GRP(); hips.add(f.legL, f.legR);
    const torso = V.GRP(); hips.add(torso); f.torso = torso;
    P(CO(.2, .42, 14), o, torso, [0, -.02, 0], { rot: [Math.PI, 0, 0] }); P(CY(.14, .2, .22, 14), o, torso, [0, .2, 0]);
    P(TO(.15, .025, TAU, 16), o2, torso, [0, .3, 0], { rot: [Math.PI / 2, 0, 0], outline: false });
    const head = V.GRP(); head.position.y = .32; torso.add(head); f.head = head;
    f.headMesh = P(S(.2, 18, 14), sk, head, [0, .17, 0]); eyes(f, sp, P, mat, glowM, .19, .17);
    const arm = x => { const a = V.GRP(); a.position.set(x, .25, 0); torso.add(a); P(CAP(.045, .1), o, a, [0, -.09, 0]); P(S(.05, 10, 8), sk, a, [0, -.19, 0]); const hand = V.GRP(); hand.position.set(0, -.21, .01); a.add(hand); return [a, hand]; };
    [f.armL, f.handL] = arm(-.18); [f.armR, f.handR] = arm(.18);
    f.chest = .7 * (sp.sc || 1); f.top = 1.08 * (sp.sc || 1);
  },
  turtle(f, sp, P, mat, glowM) {
    const sk = mat('sk', sp.sk), sh = mat('o', sp.o), o2 = mat('o2', sp.o2);
    const hips = V.GRP(); hips.position.y = .2; f.inner.add(hips); f.hips = hips;
    const leg = x => { const l = V.GRP(); l.position.set(x, 0, 0); hips.add(l); P(CY(.08, .09, .16, 10), sk, l, [0, -.1, .02]); return l; };
    f.legL = leg(-.14); f.legR = leg(.14);
    const torso = V.GRP(); hips.add(torso); f.torso = torso;
    P(S(.26, 18, 14), mat('belly', 0xe8dca0), torso, [0, .18, .02], { scale: [1, 1.05, .85] });
    const shell = P(S(.32, 18, 12, 0), sh, torso, [0, .2, -.1], { scale: [1, 1.05, .8] });
    for (let i = 0; i < 6; i++) P(S(.07, 8, 6), mat('moss', 0x5a9a3a), shell, [Math.sin(i) * .22, .12 + rr(0, .12), -.12 - rr(0, .1)], { outline: false });
    for (let i = 0; i < 2; i++) { const m = V.GRP(); m.position.set(i ? .14 : -.1, .5, -.12); torso.add(m); P(CY(.02, .025, .08, 6), mat('stem', 0xf1e6d0), m, [0, .04, 0], { t: .008 }); P(new TH.SphereGeometry(.06, 10, 6, 0, TAU, 0, Math.PI / 2), mat('cap', 0xe0453a), m, [0, .07, 0], { t: .01 }); }
    const sap = V.GRP(); sap.position.set(0, .56, -.2); torso.add(sap); P(CY(.012, .015, .16, 5), mat('trunk', 0x6b4630), sap, [0, .08, 0], { outline: false }); P(S(.06, 8, 6), mat('leaf', 0x7bdc5a), sap, [0, .18, 0], { t: .01 }); f.swing.push(sap);
    const head = V.GRP(); head.position.set(0, .42, .1); torso.add(head); f.head = head;
    f.headMesh = P(S(.17, 16, 12), sk, head, [0, .08, .02], { scale: [1, .9, 1.05] }); eyes(f, sp, P, mat, glowM, .16, .1, .5);
    const arm = x => { const a = V.GRP(); a.position.set(x, .28, .04); torso.add(a); P(CAP(.055, .1), sk, a, [0, -.09, 0]); const hand = V.GRP(); hand.position.set(0, -.18, .02); a.add(hand); return [a, hand]; };
    [f.armL, f.handL] = arm(-.27); [f.armR, f.handR] = arm(.27);
    f.chest = .5; f.top = .9;
  },
};
// big chibi eyes (sleepy = lids half closed)
function eyes(f, sp, P, mat, glowM, R, y, sleepy = 0) {
  if (sp.dark) return;
  const ec = sp.eye ? glowM('eyeg', sp.eye, 1.8) : mat('eye', 0x1b1426), wh = mat('eyew', 0xffffff);
  for (const x of [-1, 1]) { P(S(.045, 10, 8), ec, f.head, [x * R * .36, y + .0, R * .86], { scale: [.8, sleepy ? .5 : 1.15, .5], outline: false });
    P(S(.014, 6, 5), V.toon(0xffffff, { emissive: 0xffffff, emissiveIntensity: .8 }), f.head, [x * R * .36 + .012, y + .02, R * .93], { outline: false }); }
  P(S(.03, 8, 6), mat('blush', 0xff9a9a), f.head, [-R * .62, y - .06, R * .7], { scale: [1, .5, .3], outline: false }); P(S(.03, 8, 6), mat('blush', 0xff9a9a), f.head, [R * .62, y - .06, R * .7], { scale: [1, .5, .3], outline: false });
}
const hair = (f, sp, P, mat, k = .55, back = -.02) => P(new TH.SphereGeometry(.218, 18, 12, 0, TAU, 0, Math.PI * k), mat('h', sp.h), f.head, [0, .2, back], { rot: [-.6, 0, 0] });
const HEAD = {
  helmet(f, sp, P, mat) { const m = mat('steel', 0xb8c4d6); P(new TH.SphereGeometry(.225, 18, 12, 0, TAU, 0, Math.PI * .5), m, f.head, [0, .2, -.01], { rot: [-.45, 0, 0] }); P(BX(.03, .12, .05), m, f.head, [0, .26, .21]); P(CO(.04, .14, 6), mat('plume', 0x2fa3a0), f.head, [0, .45, -.05], { rot: [-.5, 0, 0] }); },
  visor() { }, brambles(f, sp, P, mat) { for (let i = 0; i < 6; i++) { const a = i * TAU / 6; P(CO(.03, .14, 5), mat('thorn', 0x3a5a2a), f.head, [Math.sin(a) * .16, .22, Math.cos(a) * .16], { rot: [Math.cos(a) * .6, 0, -Math.sin(a) * .6], outline: false }); }
    for (let i = 0; i < 4; i++) P(S(.03, 8, 6), mat('berry', 0xe0303a), f.torso, [rr(-.2, .2), rr(.3, .45), .24], { outline: false }); },
  flameHair(f, sp, P, mat, glowM) { hair(f, sp, P, mat, .5); for (let i = 0; i < 6; i++) { const a = i / 5 - .5, c = P(CO(.06, .2, 6), glowM('flame', 0xff7a1a, 1.8), f.head, [a * .3, .36 - Math.abs(a) * .08, -.06], { rot: [-.5, 0, -a], outline: false }); f.anim.push((t) => c.scale.y = 1 + .25 * Math.sin(t * 9 + i)); } f.ember = 1; },
  foxEars(f, sp, P, mat) { for (const x of [-1, 1]) { P(CO(.06, .15, 4), mat('fox', 0xe0702a), f.head, [x * .13, .38, -.02], { rot: [0, 0, -x * .3] }); P(CO(.03, .08, 4), mat('foxin', 0xffe0c0), f.head, [x * .13, .37, .02], { rot: [0, 0, -x * .3], outline: false }); } },
  ninja(f, sp, P, mat) { hair(f, sp, P, mat, .52); P(TO(.21, .025, TAU, 20), mat('band', 0x6a2a8a), f.head, [0, .24, 0], { rot: [Math.PI / 2 - .15, 0, 0], outline: false }); },
  mask(f, sp, P, mat) { P(new TH.SphereGeometry(.212, 16, 10, -Math.PI * .5, Math.PI, Math.PI * .55, Math.PI * .3), mat('mask', 0x22222e), f.head, [0, .18, 0], { outline: false }); },
  wolf(f, sp, P, mat) { const fur = mat('sk', sp.sk), lt = mat('muz', 0xd8c8b0);
    P(S(.1, 12, 8), lt, f.head, [0, .11, .18], { scale: [1, .75, 1.1] }); P(S(.035, 8, 6), mat('nose', 0x1a1210), f.head, [0, .15, .29], { outline: false });
    for (const x of [-1, 1]) { P(CO(.07, .18, 4), fur, f.head, [x * .13, .39, -.02], { rot: [0, 0, -x * .25] }); P(CO(.022, .05, 4), mat('fang', 0xffffff), f.head, [x * .04, .06, .25], { rot: [Math.PI, 0, 0], outline: false }); }
    P(new TH.SphereGeometry(.225, 16, 10, 0, TAU, 0, Math.PI * .45), mat('mane', 0x6a5a4a), f.head, [0, .2, -.04], { rot: [-.4, 0, 0] }); },
  eagle(f, sp, P, mat) { P(CO(.06, .16, 6), mat('beak', 0xf2b632), f.head, [0, .13, .25], { rot: [Math.PI / 2 + .3, 0, 0] }); P(new TH.SphereGeometry(.222, 16, 10, 0, TAU, 0, Math.PI * .55), mat('feath', 0xf2f2f2), f.head, [0, .2, -.02], { rot: [-.6, 0, 0] });
    for (let i = 0; i < 3; i++) P(CO(.04, .16, 4), mat('feath', 0xf2f2f2), f.head, [(i - 1) * .06, .3, -.15], { rot: [-1.1, 0, (i - 1) * .3], outline: false }); },
  lynx(f, sp, P, mat) { const fur = mat('sk', sp.sk); P(S(.08, 12, 8), mat('muz', 0xffffff), f.head, [0, .1, .17], { scale: [1.2, .7, .8] }); P(S(.025, 8, 6), mat('nose', 0xff8aa0), f.head, [0, .14, .24], { outline: false });
    for (const x of [-1, 1]) { P(CO(.06, .16, 4), fur, f.head, [x * .14, .38, 0], { rot: [0, 0, -x * .2] }); P(CO(.012, .08, 4), mat('tuft', 0x2a3a5a), f.head, [x * .15, .49, 0], { outline: false }); P(BX(.12, .01, .01), mat('wh', 0xffffff), f.head, [x * .14, .1, .19], { rot: [0, 0, x * .15], outline: false }); }
    P(TO(.17, .04, TAU, 18), mat('o', sp.o), f.torso, [0, .3, 0], { rot: [Math.PI / 2, 0, 0] }); },
  wizHat(f, sp, P, mat) { const m = mat('o2', sp.o2); P(CY(.14, .14, .02, 16), m, f.head, [0, .18, -.02]); const c = P(CO(.09, .2, 12), m, f.head, [0, .29, -.02], { rot: [-.15, 0, .15] }); P(S(.025, 6, 5), V.glow(0xffe07a, 2), c, [0, .1, 0], { outline: false }); f.head.position.y = .32; },
  antenna(f, sp, P, mat, glowM) { P(CY(.012, .012, .14, 5), mat('o2', sp.o2), f.head, [.14, .25, -.08], { outline: false }); f.tip = P(S(.03, 8, 6), glowM('tip', 0x46ffd0, 2.2), f.head, [.14, .33, -.08], { outline: false }); },
  longHair(f, sp, P, mat) { hair(f, sp, P, mat, .58, -.03); P(CY(.17, .2, .32, 14, 1), mat('h', sp.h), f.head, [0, .04, -.1], { scale: [1, 1, .55] }); },
  iceCrown(f, sp, P, mat, glowM) { for (let i = 0; i < 5; i++) P(OC(.04), glowM('ice', 0xbff4ff, 1.2), f.head, [(i - 2) * .07, .37 + (i === 2 ? .05 : 0), .05], { scale: [1, 2, 1], outline: false }); f.snow = 1; },
  witchHat(f, sp, P, mat, glowM) { hair(f, sp, P, mat, .5); const m = mat('o', sp.o); P(CY(.3, .3, .025, 20), m, f.head, [0, .32, 0]); const c = P(CO(.17, .42, 16), m, f.head, [0, .53, -.04], { rot: [-.25, 0, .1] });
    const tip = P(S(.05, 8, 6), glowM('tipf', 0xffb03a, 3), c, [0, .22, 0], { outline: false }); f.anim.push(t => tip.scale.setScalar(1 + .3 * Math.sin(t * 11))); f.ember = 1; },
  hood(f, sp, P, mat) { const m = mat('hood', sp.dark || sp.b === 'human' && sp.robe ? sp.o : sp.o);
    P(new TH.SphereGeometry(.245, 18, 12, 0, TAU, 0, Math.PI * .62), m, f.head, [0, .18, -.03], { rot: [-.75, 0, 0] }); P(CO(.08, .2, 8), m, f.head, [0, .26, -.24], { rot: [-2.1, 0, 0] });
    if (sp.dark) P(S(.17, 14, 10), mat('void', 0x0a0612), f.head, [0, .17, .06], { scale: [1, 1, .7], outline: false }); },
  thirdEye(f, sp, P, mat, glowM) { P(S(.035, 10, 8), glowM('te', 0x46ffd0, 2.4), f.head, [0, .27, .2], { scale: [.7, 1, .4], outline: false });
    for (const x of [-1, 1]) P(S(.03, 8, 6), glowM('te', 0x46ffd0, 2.4), f.head, [x * .07, .17, .2], { scale: [1.3, .6, .4], outline: false }); },
  waterHair(f, sp, P, mat, glowM) { const m = V.toon(sp.h, { emissive: 0x1a8aff, emissiveIntensity: .45, transparent: true, opacity: .85 }); M_(f, 'wh', m);
    P(new TH.SphereGeometry(.225, 18, 12, 0, TAU, 0, Math.PI * .58), m, f.head, [0, .2, -.03], { rot: [-.6, 0, 0], outline: false });
    for (let i = 0; i < 4; i++) { const b = P(S(.07 - i * .01, 10, 8), m, f.head, [0, .1 - i * .1, -.2 - i * .03], { outline: false }); f.anim.push(t => b.position.x = Math.sin(t * 2 + i) * .03); } },
  veil(f, sp, P, mat) { P(new TH.SphereGeometry(.214, 16, 10, -Math.PI * .5, Math.PI, Math.PI * .5, Math.PI * .3), V.toon(0xff8ad8, { transparent: true, opacity: .8 }), f.head, [0, .18, 0], { outline: false });
    P(OC(.035), V.glow(0xff8ad8, 2), f.head, [0, .3, .19], { scale: [1, 1.5, .5], outline: false }); },
  cloudHair(f, sp, P, mat) { const m = mat('cl', 0xffffff); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; P(S(.09, 10, 8), m, f.head, [Math.sin(a) * .14, .32 + Math.cos(a * 2) * .03, Math.cos(a) * .12 - .04], { t: .012 }); } },
  flameTop(f, sp, P, mat, glowM) { const c = P(CO(.07, .22, 7), glowM('flame', 0xff7a1a, 2.4), f.head, [0, .34, 0], { outline: false }); const c2 = P(CO(.04, .14, 7), glowM('flamey', 0xffd23a, 3), f.head, [0, .32, .02], { outline: false });
    f.anim.push(t => { c.scale.y = 1 + .3 * Math.sin(t * 10); c2.scale.y = 1 + .3 * Math.sin(t * 13 + 1); }); f.ember = 1; },
  topknot(f, sp, P, mat) { hair(f, sp, P, mat, .45); P(S(.07, 10, 8), mat('h', sp.h), f.head, [0, .42, -.04]); P(TO(.04, .015, TAU, 10), mat('o2', sp.o2), f.head, [0, .37, -.03], { rot: [Math.PI / 2, 0, 0], outline: false }); },
  skull(f, sp, P, mat, glowM) { const k = mat('sk', sp.sk); for (const x of [-1, 1]) { P(S(.055, 10, 8), mat('sock', 0x1a2030), f.head, [x * .075, .18, .17], { scale: [1, 1.1, .5], outline: false }); P(S(.025, 8, 6), glowM('soul', 0x7affd8, 2.6), f.head, [x * .075, .18, .2], { outline: false }); }
    P(BX(.1, .03, .02), mat('teeth', 0x1a2030), f.head, [0, .06, .19], { outline: false }); },
  hoodWisp(f, sp, P, mat, glowM) { HEAD.hood(f, sp, P, mat); for (const x of [-1, 1]) P(S(.04, 8, 6), glowM('we', 0xffffff, 2), f.head, [x * .07, .17, .19], { scale: [.8, 1.2, .4], outline: false }); f.sparkle = 1; },
  glowEyes(f, sp, P, mat, glowM) { for (const x of [-1, 1]) P(S(.035, 8, 6), glowM('ge', 0xb07aff, 3), f.head, [x * .07, .18, .2], { scale: [1.3, .7, .4], outline: false }); f.smoke = 1; },
  crystalCrown(f, sp, P, mat, glowM) { hair(f, sp, P, mat, .5); for (let i = 0; i < 5; i++) P(OC(.04), glowM('cr', 0xff9ac8, 1.4), f.head, [(i - 2) * .07, .38 + (i === 2 ? .06 : 0), .04], { scale: [1, 2.2, 1], outline: false }); },
  parka(f, sp, P, mat) { P(new TH.SphereGeometry(.25, 18, 12, 0, TAU, 0, Math.PI * .62), mat('o', sp.o), f.head, [0, .18, -.03], { rot: [-.75, 0, 0] }); P(TO(.19, .045, TAU, 18), mat('fur', 0xffffff), f.head, [0, .17, .08], { rot: [-.1, 0, 0] }); f.snow = 1; },
  phoenix(f, sp, P, mat, glowM) { hair(f, sp, P, mat, .5); for (let i = 0; i < 3; i++) P(CO(.035, .26, 5), glowM('ph', [0xff5a1a, 0xffb03a, 0xffe07a][i], 1.3), f.head, [(i - 1) * .06, .44, -.08], { rot: [-.5, 0, (i - 1) * .35], outline: false }); f.ember = 1; },
  goggles(f, sp, P, mat, glowM) { const m = mat('brass', 0xd8a84a); for (const x of [-1, 1]) { P(CY(.055, .055, .05, 12), m, f.head, [x * .08, .3, .15], { rot: [1.2, 0, 0] }); P(CY(.04, .04, .052, 12), V.toon(0x9ad8ff, { emissive: 0x4aa8ff, emissiveIntensity: .6 }), f.head, [x * .08, .3, .15], { rot: [1.2, 0, 0], outline: false }); }
    if (sp.b === 'human' && sp.sc && sp.sc < 1) hair(f, sp, P, mat, .4); },
  goblinEars(f, sp, P, mat) { for (const x of [-1, 1]) P(CO(.06, .22, 5), mat('sk', sp.sk), f.head, [x * .24, .2, -.02], { rot: [0, 0, -x * 1.3] }); },
  elfEars(f, sp, P, mat) { for (const x of [-1, 1]) P(CO(.03, .12, 5), mat('sk', sp.sk), f.head, [x * .22, .2, 0], { rot: [0, 0, -x * 1.1] }); },
  wideHat(f, sp, P, mat) { hair(f, sp, P, mat, .45); const m = mat('hat', 0x5a3a22); P(CY(.34, .34, .025, 20), m, f.head, [0, .33, 0], { rot: [-.1, 0, .05] }); P(CY(.17, .2, .16, 16), m, f.head, [0, .42, -.01]);
    P(CO(.025, .25, 5), mat('feather', 0xe0503a), f.head, [.15, .46, -.08], { rot: [-.6, 0, -.6], outline: false }); },
  halo(f, sp, P, mat, glowM) { const h = V.part(TO(.15, .018, TAU, 24), glowM('halo', 0xffd86a, 2.6), f.head, [0, .48, -.04], { rot: [Math.PI / 2 - .25, 0, 0], outline: false }); f.anim.push(t => h.position.y = .48 + Math.sin(t * 2) * .015); f.sparkle = 1; },
};
const M_ = (f, k, m) => { f.M[k] = m; return m; };
const BACK = {
  cape(f, sp, P, mat) { const c = P(BX(.32, .5, .025), mat('cape', sp.b === 'human' && sp.o2 && sp.o2 !== 0xffffff ? sp.o : sp.o), f.torso, [0, .05, -.18], { rot: [.18, 0, 0] }); f.cape = c; },
  quiver(f, sp, P, mat) { const q = V.GRP(); q.position.set(.1, .2, -.2); q.rotation.z = -.4; f.torso.add(q); P(CY(.05, .045, .3, 10), mat('quiv', 0x6a4226), q, [0, 0, 0]);
    for (let i = 0; i < 3; i++) P(CO(.025, .08, 4), mat('fl', 0xf2f2f2), q, [(i - 1) * .025, .19, 0], { outline: false }); },
  wings(f, sp, P, mat) { const m = mat('wing', sp.wingc || 0xffffff); f.wings = [-1, 1].map(x => { const w = V.GRP(); w.position.set(x * .08, .25, -.15); f.torso.add(w);
    for (let i = 0; i < 3; i++) P(S(.12 - i * .02, 10, 8), m, w, [x * (.12 + i * .08), .08 - i * .05, -.02], { scale: [1.4, .5, .3], rot: [0, 0, x * (.4 + i * .2)] }); return w; }); },
  foxTail(f, sp, P, mat, glowM) { tail(f, P, [mat('fox', 0xe0702a), mat('fox', 0xe0702a), glowM('flame', 0xff7a1a, 1.8)], [.09, .1, .08], .13); },
  wolfTail(f, sp, P, mat) { tail(f, P, [mat('sk', sp.sk), mat('sk', sp.sk), mat('muz', 0xd8c8b0)], [.08, .09, .07], .12); },
  catTail(f, sp, P, mat) { tail(f, P, [mat('sk', sp.sk), mat('sk', sp.sk), mat('tuft', 0x2a3a5a)], [.05, .05, .05], .1); },
  snakeScarf(f, sp, P, mat, glowM) { const m = mat('snake', 0x3aa85a); P(TO(.16, .04, TAU, 16), m, f.torso, [0, .3, 0], { rot: [Math.PI / 2, 0, 0] });
    tail(f, P, [m, m, m, m], [.045, .042, .04, .055], .1, f.torso, [.12, .28, -.12]); P(S(.03, 6, 5), glowM('eyeg', sp.eye, 1.8), f.tailEnd, [.03, .03, .03], { outline: false }); },
  coat(f, sp, P, mat) { P(CY(.19, .25, .28, 12, 1), mat('o', sp.o), f.torso, [0, -.1, -.03], { scale: [1, 1, .9] }); for (const x of [-1, 1]) P(S(.02, 6, 5), mat('o2', sp.o2), f.torso, [x * .06, .15, .17], { outline: false }); },
  ribbons(f, sp, P, mat) { for (const x of [-1, 1]) { const r = V.GRP(); r.position.set(x * .14, .15, -.1); f.torso.add(r); P(BX(.04, .4, .01), mat('rib', sp.o2), r, [0, -.2, 0], { outline: false }); f.swing.push(r); } },
  raven(f, sp, P, mat, glowM) { const r = V.GRP(); r.position.set(-.2, .36, -.02); f.torso.add(r); const m = mat('raven', 0x1a1a26); P(S(.07, 10, 8), m, r, [0, 0, 0], { scale: [1, .9, 1.3] }); P(S(.05, 10, 8), m, r, [0, .07, .06]);
    P(CO(.018, .06, 5), mat('beakr', 0x3a3a3a), r, [0, .07, .12], { rot: [Math.PI / 2, 0, 0], outline: false }); P(S(.012, 6, 5), glowM('eyeg', sp.eye, 1.8), r, [.025, .09, .09], { outline: false }); f.swing.push(r); },
  crystals(f, sp, P, mat, glowM) { for (let i = 0; i < 4; i++) P(OC(.06), glowM('cr', 0xff9ac8, 1.2), f.torso, [rr(-.12, .12), rr(.1, .3), -.17], { scale: [1, 2, 1], rot: [-.6, 0, rr(-.6, .6)], outline: false }); f.sparkle = 1; },
  cloudSeat(f, sp, P, mat) { const m = mat('cl', 0xffffff), c = V.GRP(); c.position.y = .2; f.inner.add(c); for (let i = 0; i < 7; i++) { const a = i * TAU / 7; P(S(.12, 10, 8), m, c, [Math.sin(a) * .2, Math.cos(a * 3) * .03, Math.cos(a) * .18], { t: .012 }); } f.cloud = c; f.breeze = 1; },
};
function tail(f, P, mats, rs, step, parent = f.hips, pos = [0, .05, -.16]) {
  let prev = parent; const segs = [];
  for (let i = 0; i < mats.length; i++) { const s = V.GRP(); s.position.set(...(i ? [0, step * .5, -step] : pos)); prev.add(s); P(S(rs[i], 10, 8), mats[i], s, [0, 0, 0], { t: .012 }); segs.push(s); prev = s; }
  f.tailSegs = (f.tailSegs || []).concat([segs]); f.tailEnd = prev;
}
// ───────── weapons (hand = the hand group; s = 1 right, -1 left) ─────────
const WEAP = {
  anchor(f, sp, P, mat) { const m = mat('iron', 0x5a6478), g = V.GRP(); g.rotation.x = .3; f.handR.add(g); P(CY(.025, .025, .55, 8), m, g, [0, .05, 0]); P(TO(.15, .03, Math.PI, 12), m, g, [0, -.2, 0], { rot: [0, 0, Math.PI] });
    P(TO(.05, .015, TAU, 10), m, g, [0, .34, 0], { outline: false }); P(BX(.2, .03, .03), m, g, [0, .22, 0]); f.weapon = g; f.tipLocal = new V3(0, -.3, 0); },
  shield(f, sp, P, mat) { const g = V.GRP(); g.position.set(-.06, .08, .1); f.handL.add(g); P(CY(.2, .2, .05, 18), mat('shield', 0x2d4f7a), g, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] }); P(TO(.2, .025, TAU, 20), mat('steel', 0xb8c4d6), g, [0, 0, .01], { outline: false });
    P(S(.05, 10, 8), mat('o2', sp.o2), g, [0, 0, .04], { outline: false }); f.shieldG = g; },
  club(f, sp, P, mat) { const g = V.GRP(); g.rotation.x = .9; f.handR.add(g); P(CY(.07, .03, .45, 8), mat('club', 0x7a5232), g, [0, .18, 0]); for (let i = 0; i < 4; i++) P(CO(.025, .07, 4), mat('thorn', 0x3a5a2a), g, [Math.sin(i * 1.6) * .06, .3, Math.cos(i * 1.6) * .06], { rot: [Math.cos(i * 1.6) * 1.3, 0, -Math.sin(i * 1.6) * 1.3], outline: false }); f.weapon = g; f.tipLocal = new V3(0, .4, 0); },
  claws(f, sp, P, mat, glowM, hand) { const c = sp.el === 'fire' ? glowM('claw', 0xff8a2a, 1.8) : sp.el === 'ice' ? glowM('claw', 0xbff4ff, 1) : mat('claw', 0xe8e0d0);
    for (let i = 0; i < 3; i++) P(CO(.018, .1, 5), c, hand, [(i - 1) * .035, -.03, .05], { rot: [1.3, 0, 0], outline: false }); },
  dagger(f, sp, P, mat, glowM, hand) { const g = V.GRP(); g.rotation.x = 1.4; hand.add(g); P(CY(.015, .015, .06, 6), mat('grip', 0x3a2a1a), g, [0, 0, 0], { outline: false }); P(CO(.03, .2, 4), V.toon(0xd8ffd0, { emissive: 0x9aff4a, emissiveIntensity: .4 }), g, [0, .13, 0], { scale: [1, 1, .35], t: .01 }); },
  staffIce(f, sp, P, mat, glowM) { staff(f, P, mat('wood', 0xd8e8f8), g => { f.orbM = glowM('staffg', 0x8fe8ff, 2); const c = P(OC(.08), f.orbM, g, [0, .5, 0], { scale: [1, 1.8, 1], t: .012 }); f.spinners.push(c); }); },
  staffFire(f, sp, P, mat, glowM) { staff(f, P, mat('wood', 0x6b4630), g => { f.orbM = glowM('staffg', 0xff7a1a, 2.4); P(S(.07, 12, 10), f.orbM, g, [0, .48, 0], { t: .012 }); P(TO(.08, .015, TAU, 12), mat('brass', 0xd8a84a), g, [0, .43, 0], { rot: [Math.PI / 2, 0, 0], outline: false }); }); },
  staffCoral(f, sp, P, mat, glowM) { staff(f, P, mat('coral', 0xff8a8a), g => { for (let i = 0; i < 3; i++) P(CY(.012, .02, .14, 5), mat('coral', 0xff8a8a), g, [Math.sin(i * 2) * .05, .46, Math.cos(i * 2) * .05], { rot: [Math.cos(i * 2) * .5, 0, -Math.sin(i * 2) * .5], outline: false });
    f.orbM = V.toon(0x8ff0ff, { emissive: 0x2a9aff, emissiveIntensity: 1.2, transparent: true, opacity: .75 }); const b = P(S(.08, 14, 10), f.orbM, g, [0, .62, 0], { outline: false }); f.anim.push(t => b.position.y = .62 + Math.sin(t * 2.4) * .03); }); },
  staffVine(f, sp, P, mat, glowM) { staff(f, P, mat('wood', 0x6b4630), g => { for (let i = 0; i < 5; i++) P(S(.035, 8, 6), mat('leaf', 0x7bdc5a), g, [Math.sin(i * 2.4) * .04, .1 + i * .09, Math.cos(i * 2.4) * .04], { scale: [1, .5, 1.6], outline: false });
    f.orbM = glowM('staffg', 0xc6f07a, 1.6); P(S(.05, 10, 8), f.orbM, g, [0, .5, 0], { outline: false }); }); },
  staffPinwheel(f, sp, P, mat, glowM) { staff(f, P, mat('wood', 0xd8c8a8), g => { const w = V.GRP(); w.position.y = .5; w.rotation.x = Math.PI / 2; g.add(w); for (let i = 0; i < 4; i++) P(new TH.CircleGeometry(.1, 3), V.toon([0x7ac8ff, 0xffffff][i % 2], { side: TH.DoubleSide }), w, [Math.sin(i * TAU / 4) * .06, Math.cos(i * TAU / 4) * .06, 0], { rot: [0, 0, i * TAU / 4], outline: false }); f.pin = w; f.orbM = glowM('staffg', 0x9affe0, 1.2); }); },
  sceptre(f, sp, P, mat, glowM) { const g = V.GRP(); g.rotation.x = .2; f.handR.add(g); P(CY(.018, .018, .3, 8), mat('gold', 0xf2c35a), g, [0, .1, 0]); f.orbM = glowM('staffg', 0xffe8a0, 2.4); const c = P(OC(.07), f.orbM, g, [0, .3, 0], { scale: [1, 1.4, 1], t: .012 }); f.spinners.push(c); f.weapon = g; f.tipLocal = new V3(0, .3, 0); },
  orb(f, sp, P, mat, glowM) { floatOrb(f, P, V.toon(0x9affe8, { emissive: 0x46ffd0, emissiveIntensity: 1.4, transparent: true, opacity: .85 })); f.mist = 1; },
  orbDark(f, sp, P, mat, glowM) { floatOrb(f, P, V.toon(0x2a103a, { emissive: 0x9a5aff, emissiveIntensity: 1.6 })); f.smoke = 1; },
  fireball(f, sp, P, mat, glowM, hand) { const b = P(S(.07, 12, 10), glowM('fb', 0xff8a2a, 3), hand, [0, .02, .06], { outline: false }); f.anim.push(t => b.scale.setScalar(1 + .15 * Math.sin(t * 12))); f.ember = 1; },
  bow(f, sp, P, mat, glowM, hand, s, ice) { const g = V.GRP(); g.position.set(0, -.02, .05); hand.add(g); const m = ice ? V.toon(0xd8f6ff, { emissive: 0x6fd8ff, emissiveIntensity: .7 }) : mat('bow', 0x7a5232);
    P(TO(.3, .022, Math.PI * .8, 14), m, g, [0, 0, -.18], { rot: [0, -Math.PI / 2, Math.PI / 2 - Math.PI * .4] }); P(CY(.004, .004, .55, 4), mat('string', 0xf2f2f2), g, [0, 0, -.12], { outline: false }); f.bowG = g; f.weapon = g; },
  iceBow(f, sp, P, mat, glowM, hand, s) { WEAP.bow(f, sp, P, mat, glowM, hand, s, true); },
  cannon(f, sp, P, mat) { const g = V.GRP(); g.position.set(.1, .18, .16); f.torso.add(g); const m = mat('brass', 0xc89a3a);
    P(CY(.1, .13, .5, 14), m, g, [0, 0, .08], { rot: [Math.PI / 2, 0, 0] }); P(TO(.12, .025, TAU, 14), mat('iron', 0x5a5a6a), g, [0, 0, .33], { outline: false }); P(CY(.08, .08, .02, 12), mat('hole', 0x1a1210), g, [0, 0, .335], { rot: [Math.PI / 2, 0, 0], outline: false });
    f.gun = g; f.muzzleLocal = new V3(0, 0, .38); f.twoHand = 1; },
  rifle(f, sp, P, mat, glowM) { const g = V.GRP(); g.rotation.x = Math.PI / 2 - .2; g.position.z = .05; f.handR.add(g); P(CY(.022, .022, .6, 8), mat('iron', 0x4a4a5a), g, [0, .2, 0]); P(BX(.05, .2, .07), mat('stock', 0x6b4630), g, [0, -.08, -.02]);
    f.gun = g; f.muzzleLocal = new V3(0, .5, 0); for (let i = 0; i < 2; i++) { const sp2 = P(OC(.02), V.glow(0xfff07a, 2.4), g, [.03, .3 + i * .1, 0], { outline: false }); f.anim.push(t => sp2.visible = Math.sin(t * 17 + i * 3) > .6); } },
  crossbow(f, sp, P, mat) { const g = V.GRP(); g.rotation.x = Math.PI / 2 - .1; f.handR.add(g); P(BX(.04, .3, .05), mat('stock', 0x3a2a1a), g, [0, .08, 0]); P(TO(.15, .015, Math.PI * .7, 10), mat('bow', 0x2a4a4a), g, [0, .2, 0], { rot: [Math.PI / 2, 0, Math.PI * .15] });
    f.gun = g; f.muzzleLocal = new V3(0, .26, 0); },
  scythe(f, sp, P, mat) { const g = V.GRP(); g.rotation.x = .15; f.handR.add(g); P(CY(.018, .018, .85, 8), mat('wood', 0x3a2a1a), g, [0, .2, 0]);
    const b = P(TO(.22, .03, Math.PI * .6, 12), V.toon(0xd8e4e8, { emissive: 0x7affc8, emissiveIntensity: .35 }), g, [.18, .55, 0], { rot: [0, 0, Math.PI * .35] }); b.scale.z = .3; f.weapon = g; f.tipLocal = new V3(.3, .6, 0); },
  fan(f, sp, P, mat, glowM, hand, s) { const g = V.GRP(); g.position.set(0, -.02, .06); g.rotation.set(.3, 0, s * .4); hand.add(g);
    P(new TH.CircleGeometry(.16, 12, 0, Math.PI), V.toon(0xd8302a, { side: TH.DoubleSide }), g, [0, 0, 0], { outline: false }); P(TO(.16, .02, Math.PI, 12), glowM('fanf', 0xffa030, 2.2), g, [0, 0, 0], { outline: false }); },
  lantern(f, sp, P, mat, glowM) { const g = V.GRP(); g.rotation.x = .3; f.handR.add(g); P(CY(.012, .012, .4, 6), mat('wood', 0x6b4630), g, [0, .15, 0], { outline: false });
    const l = V.GRP(); l.position.set(0, .32, .1); g.add(l); f.orbM = glowM('lant', 0xffe07a, 2.6); P(BX(.08, .1, .08), f.orbM, l, [0, -.08, 0], { t: .012 }); P(CO(.06, .05, 4), mat('brass', 0xd8a84a), l, [0, -.01, 0], { outline: false }); f.swing.push(l); f.sparkle = 1; f.weapon = g; f.tipLocal = new V3(0, .25, .1); },
  mirrors(f, sp, P, mat, glowM) { const o = V.GRP(); o.position.y = .3; f.torso.add(o); f.orbit = o;
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3; P(OC(.07), V.toon(0xf0e0ff, { emissive: 0xff8ad8, emissiveIntensity: 1.1 }), o, [Math.sin(a) * .42, (i - 1) * .08, Math.cos(a) * .42], { scale: [.6, 1.5, .2], t: .01 }); } f.sparkle = 1; },
  runes(f, sp, P, mat, glowM) { const o = V.GRP(); o.position.y = .26; f.torso.add(o); f.orbit = o;
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4, m = new TH.Mesh(new TH.PlaneGeometry(.16, .16), new TH.MeshBasicMaterial({ map: V.TEX.rune, color: V.hdr(0xc07aff, 1.6), transparent: true, blending: TH.AdditiveBlending, depthWrite: false, side: TH.DoubleSide }));
      m.position.set(Math.sin(a) * .45, Math.sin(a * 2) * .05, Math.cos(a) * .45); m.lookAt(0, m.position.y, 0); o.add(m); } },
  crystal(f, sp, P, mat, glowM) { f.orbM = glowM('cr2', 0xff9ac8, 1.8); const c = P(OC(.09), f.orbM, f.handL, [0, .12, .06], { scale: [1, 1.7, 1], t: .012 }); f.spinners.push(c); f.anim.push(t => c.position.y = .12 + Math.sin(t * 2.2) * .03); f.sparkle = 1; },
};
function staff(f, P, m, top) { const g = V.GRP(); g.rotation.x = .12; f.handR.add(g); P(CY(.02, .022, .72, 8), m, g, [0, .14, 0]); top(g); f.weapon = g; f.tipLocal = new V3(0, .5, 0); }
function floatOrb(f, P, m) { const g = V.GRP(); g.position.set(0, .22, .3); f.torso.add(g); f.orbM = m; const o = P(S(.09, 16, 12), m, g, [0, 0, 0], { t: .012 }); f.anim.push(t => g.position.y = .22 + Math.sin(t * 1.8) * .03); f.orbG = g; f.weapon = g; f.tipLocal = new V3(); }

// ───────── after building: material list (flashes, ghosting), triangle count, ticks ─────────
const DEF_FACE = (team, x) => team === 'A' ? (x > .1 ? -.8 : x < -.1 ? .8 : .5) : (x > .1 ? -.35 : x < -.1 ? .35 : .2);
V.defaultFace = DEF_FACE;
function finish(f) {
  f.mats = []; f.olMats = [];
  f.root.traverse(o => { if (!o.isMesh) return; const m = o.material; for (const mm of Array.isArray(m) ? m : [m]) {
    if (o.userData.outline) { if (!f.olMats.includes(mm)) f.olMats.push(mm); }
    else if ((mm.isMeshToonMaterial) && !f.mats.some(x => x.m === mm)) f.mats.push({ m: mm, e: mm.emissive.clone(), i: mm.emissiveIntensity, o: mm.opacity, tr: mm.transparent }); } });
  f.tris = 0; f.root.traverse(o => { if (o.isMesh && !o.userData.outline) f.tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
  f.tris = Math.round(f.tris);
  f.opacity = 1; f.fl = null; f.faceGoal = 0; f.aura = { };
  f.setOpacity = a => { if (Math.abs(a - f.opacity) < .01) return; f.opacity = a; const tr = a < .999;
    for (const x of f.mats) { const t = tr || x.tr; if (x.m.transparent !== t) { x.m.transparent = t; x.m.needsUpdate = true; } x.m.opacity = x.o * a; x.m.depthWrite = !tr; }
    for (const m of f.olMats) { m.opacity = a; m.visible = a > .5; } };
  f.flash = (col, dur = .28) => { f.fl = { c: new TH.Color(col), t: 0, dur }; };
  f.headTop = () => { const p = f.root.position.clone(); p.y += f.top + .2 + f.body.position.y; return p; };
  f.chestW = () => { const p = f.root.position.clone(); p.y += f.chest + f.body.position.y; return p; };
  f.handW = (s = 1) => (s > 0 ? f.handR : f.handL).getWorldPosition(new V3());
  f.tipW = () => { if (f.gun) return f.gun.localToWorld(f.muzzleLocal.clone()); if (f.weapon && f.tipLocal) return f.weapon.localToWorld(f.tipLocal.clone()); return f.handW(1); };
  f.fwd = () => new V3(Math.sin(f.root.rotation.y), 0, Math.cos(f.root.rotation.y));
  f.tick = tick.bind(null, f);
  f.idleK = rnd() * 10;
}
const tmpC = new TH.Color();
function tick(f, t, dt, d) {
  const A = f.act, tt = t + f.idleK, br = Math.sin(tt * 2.4);
  // idle: breathing, a slow look around, arms swinging a little; floating figures bob
  if (f.torso) { f.torso.scale.set(1 + br * .012, 1 + br * .02, 1 + br * .012); f.torso.rotation.y = A.twist; f.torso.rotation.x = A.lean * .4; }
  if (f.head) { f.head.rotation.y = Math.sin(tt * .7) * .25 * (1 - Math.min(1, Math.abs(A.armRx))); f.head.rotation.x = A.headX + Math.sin(tt * .5) * .04; }
  if (f.armR) { f.armR.rotation.x = A.armRx + (f.twoHand ? -.9 : 0); f.armR.rotation.z = .1 - br * .03 + A.armRz; }
  if (f.armL) { f.armL.rotation.x = A.armLx + (f.twoHand ? -.9 : f.bowG ? -.25 : 0); f.armL.rotation.z = -.1 + br * .03 + A.armLz; }
  const airT = d && d.st && d.st.air ? .85 : 0; f.airY = (f.airY || 0) + (airT - (f.airY || 0)) * Math.min(1, dt * (airT ? 9 : 6));
  f.body.position.y = A.lift + (f.float ? .06 * Math.sin(tt * 1.8) + .04 : 0) + f.airY + (airT ? .06 * Math.sin(t * 3) : 0);
  f.body.rotation.x = A.lean + (d && d.st && d.st.air ? Math.sin(t * 2) * .4 : 0); f.body.rotation.y = A.spin + (d && d.st && d.st.air ? t * 2.2 : 0);
  f.body.scale.set(1 + A.squash, 1 - A.squash - A.crouch, 1 + A.squash);
  if (f.hips && !f.big) f.hips.position.y = (f.sp.b === 'spirit' ? .36 : f.sp.b === 'robot' ? .2 : f.sp.b === 'turtle' ? .2 : .27) - A.crouch * .2;
  for (const a of f.anim) a(tt); for (const s of f.spinners) s.rotation.y += dt * 2;
  for (const s of f.swing) s.rotation.z = Math.sin(tt * 2.2) * .12;
  if (f.pin) f.pin.rotation.z += dt * (4 + 10 * Math.abs(A.armRx));
  if (f.orbit) f.orbit.rotation.y += dt * (1.2 + (f.orbitBoost || 0));
  if (f.tailSegs) for (const segs of f.tailSegs) segs.forEach((s, i) => { s.rotation.y = Math.sin(tt * 2.4 - i * .7) * .35; s.rotation.x = -.3 + Math.sin(tt * 1.7 - i) * .1; });
  if (f.wings) f.wings.forEach((w, i) => w.rotation.y = (i ? -1 : 1) * (.2 + .15 * Math.sin(tt * (d && d.st && d.st.air ? 10 : 2.4))));
  if (f.cape) f.cape.rotation.x = .18 + Math.sin(tt * 1.6) * .05 + Math.max(0, -A.lean) * .6;
  if (f.skirt) f.skirt.rotation.z = Math.sin(tt * 1.3) * .03;
  if (f.cloud) f.cloud.rotation.y += dt * .5;
  // facing: turn smoothly toward the goal unless an effect holds it
  if (!f.lockFace) { let da = ((f.faceGoal - f.root.rotation.y + Math.PI * 3) % TAU) - Math.PI; f.root.rotation.y += da * Math.min(1, dt * 5); }
  // the base ring glows brighter for the acting champion; the selected one pulses gold
  f.ring.material.emissiveIntensity = f.isActor ? 3.4 + Math.sin(t * 8) * .6 : 2.2;
  // colour: a hit flash, else the status tints (berserk red, chill blue)
  let tint = null, ti = 0;
  if (f.fl) { f.fl.t += dt; const k = f.fl.t / f.fl.dur; if (k >= 1) f.fl = null; else { tint = f.fl.c; ti = 1.6 * (1 - k); } }
  else if (d && d.st && d.st.berserk) { tint = tmpC.set(0xff2a1a); ti = .35 + .25 * Math.sin(t * 8); }
  else if (d && d.st && d.st.chill) { tint = tmpC.set(0x5ab8ff); ti = .3; }
  if (tint || f.tinted) { for (const x of f.mats) { if (tint) { x.m.emissive.copy(x.e).lerp(tint, Math.min(1, ti)); x.m.emissiveIntensity = Math.max(x.i, ti); } else { x.m.emissive.copy(x.e); x.m.emissiveIntensity = x.i; } } f.tinted = !!tint; }
  // ambient sparkle by element (fire embers, snow, light motes, smoke)
  if (V.HI || rnd() < .5) idleFx(f, dt, t);
  auras(f, d, t, dt);
}
function idleFx(f, dt, t) {
  const r = rnd();
  if (f.ember && r < dt * 6) { const p = f.head.getWorldPosition(new V3()).add(new V3(V.rr(-.15, .15), .35, V.rr(-.15, .15))); V.FX.spawn({ p, v: new V3(V.rr(-.1, .1), V.rr(.3, .6), V.rr(-.1, .1)), c: pick([0xff7a1a, 0xffb03a]), c2: 0x801000, s: .05, s2: .01, life: .9 }); }
  if (f.snow && r < dt * 3) { const p = f.root.position.clone().add(new V3(V.rr(-.4, .4), V.rr(.8, 1.3), V.rr(-.4, .4))); V.FX.spawn({ p, v: new V3(0, -.25, 0), c: 0xe8f8ff, s: .045, life: 1.6 }); }
  if (f.sparkle && r < dt * 4) { const p = f.root.position.clone().add(new V3(V.rr(-.4, .4), V.rr(.3, 1.2), V.rr(-.4, .4))); V.FX.spawn({ p, v: new V3(0, .2, 0), c: f.el[0], s: .05, s2: 0, life: .8 }); }
  if (f.smoke && r < dt * 4) { const p = f.root.position.clone().add(new V3(V.rr(-.25, .25), V.rr(.1, .5), V.rr(-.25, .25))); V.SOFT.spawn({ p, v: new V3(0, .25, 0), c: 0x3a1a5a, s: .12, s2: .3, a: .45, life: 1.2 }); }
  if (f.mist && r < dt * 3 && f.orbG) { const p = f.orbG.getWorldPosition(new V3()); V.FX.spawn({ p: p.add(V.rv(.08)), v: V.rv(.1), c: 0x46ffd0, s: .04, s2: 0, life: .7 }); }
  if (f.breeze && r < dt * 3) { const p = f.root.position.clone().add(new V3(V.rr(-.5, .5), V.rr(.1, .5), V.rr(-.5, .5))); V.FX.spawn({ p, v: new V3(.4, .1, 0), c: 0xe8fff8, s: .04, s2: 0, life: .7 }); }
}
// statuses shown on the figure itself: flames, bubbles, frost, vines, stars, a cloud, a ring, a bubble shield
function auraMesh(f, k, make) { if (!f.aura[k]) { f.aura[k] = make(); f.root.add(f.aura[k]); } return f.aura[k]; }
function auras(f, d, t, dt) {
  const s = (d && d.st) || {}, on = k => !!s[k], A = f.aura, top = f.top;
  const air = f.airY || 0;
  if (on('burn') && rnd() < dt * 14) { const p = f.root.position.clone().add(new V3(V.rr(-.22, .22), V.rr(.1, .7) + air, V.rr(-.22, .22))); V.FX.spawn({ p, v: new V3(0, V.rr(.4, .8), 0), c: pick([0xff6a1a, 0xffb03a, 0xffe07a]), c2: 0x801000, s: V.rr(.06, .11), s2: .02, life: .6 }); }
  if (on('poison') && rnd() < dt * 7) { const p = f.root.position.clone().add(new V3(V.rr(-.22, .22), V.rr(.2, .6) + air, V.rr(-.22, .22))); V.SOFT.spawn({ p, v: new V3(0, .35, 0), c: pick([0x9aff4a, 0x6adf3a]), s: .06, s2: .1, a: .9, life: .9 }); }
  if (on('chill') && rnd() < dt * 5) { const p = f.root.position.clone().add(new V3(V.rr(-.3, .3), V.rr(.2, .9) + air, V.rr(-.3, .3))); V.FX.spawn({ p, v: new V3(0, -.1, 0), c: 0xd8f6ff, s: .05, s2: 0, life: .8 }); }
  if (on('berserk') && rnd() < dt * 8) { const p = f.root.position.clone().add(new V3(V.rr(-.25, .25), V.rr(.2, .9), V.rr(-.25, .25))); V.FX.spawn({ p, v: new V3(0, .6, 0), c: 0xff3a1a, s: .07, s2: 0, life: .5 }); }
  const vis = (k, v, make, upd) => { if (!v && !A[k]) return; const m = auraMesh(f, k, make); m.visible = v; if (v && upd) upd(m); };
  vis('root', on('root'), () => { const g = V.GRP(); const m = V.toon(0x4a8a2a); for (let i = 0; i < 7; i++) { const a = i * TAU / 7; V.part(new TH.ConeGeometry(.035, .32, 5), m, g, [Math.sin(a) * .36, .14, Math.cos(a) * .36], { rot: [Math.cos(a) * -.5, 0, Math.sin(a) * .5], t: .01 }); }
    V.part(new TH.TorusGeometry(.36, .03, 6, 24), m, g, [0, .08, 0], { rot: [Math.PI / 2, 0, 0], outline: false }); return g; }, m => m.rotation.y = Math.sin(t) * .1);
  vis('stun', on('stun'), () => { const g = V.GRP(); for (let i = 0; i < 3; i++) { const sp = new TH.Sprite(new TH.SpriteMaterial({ map: V.TEX.star, color: V.hdr(0xffe07a, 2), blending: TH.AdditiveBlending, transparent: true, depthWrite: false })); sp.scale.setScalar(.2); g.add(sp); } return g; },
    m => { m.position.y = top + .12 + air; m.children.forEach((c, i) => { const a = t * 5 + i * TAU / 3; c.position.set(Math.sin(a) * .3, Math.sin(a * 2) * .03, Math.cos(a) * .3); }); });
  vis('blind', on('blind'), () => { const sp = new TH.Sprite(new TH.SpriteMaterial({ map: V.TEX.smoke, color: 0x1a1428, transparent: true, opacity: .85, depthWrite: false })); sp.scale.set(.55, .32, 1); return sp; }, m => { m.position.set(0, top - .14 + air, .12); m.material.rotation = Math.sin(t * 2) * .2; });
  vis('silence', on('silence'), () => V.part(new TH.TorusGeometry(.2, .025, 6, 24), V.glow(0xc07aff, 2), V.GRP(), [0, 0, 0], { rot: [Math.PI / 2, 0, 0], outline: false }).parent, m => { m.position.y = top + .2 + air; m.rotation.y = t; });
  vis('curse', on('curse'), () => { const sp = new TH.Sprite(new TH.SpriteMaterial({ map: V.TEX.rune, color: V.hdr(0xb05aff, 1.6), blending: TH.AdditiveBlending, transparent: true, depthWrite: false })); sp.scale.setScalar(.3); return sp; }, m => { m.position.y = top + .3 + air; m.material.rotation = t; });
  vis('mark', on('mark'), () => { const m = new TH.Mesh(new TH.PlaneGeometry(1.2, 1.2), new TH.MeshBasicMaterial({ map: V.TEX.rune, color: V.hdr(0xff3a3a, 1.6), transparent: true, blending: TH.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .09; return m; }, m => m.rotation.z = -t * .8);
  vis('shield', d && d.shield > 0, () => { const m = new TH.Mesh(new TH.IcosahedronGeometry(.62, 2), new TH.MeshBasicMaterial({ color: V.hdr(0x9fd8ff, 1.2), transparent: true, opacity: .2, blending: TH.AdditiveBlending, depthWrite: false, wireframe: false })); return m; },
    m => { m.position.y = .5 + air; m.material.opacity = .14 + .05 * Math.sin(t * 3); m.rotation.y = t * .3; });
}

// ───────── placing and moving figures between hexes ─────────
V.placeFig = (f, h, team) => { const p = V.hp(h); f.root.position.set(p.x, V.topOf(h), p.z); f.hex = [...h]; f.faceGoal = DEF_FACE(team || f.team, p.x); if (!f.placedOnce) { f.root.rotation.y = f.faceGoal; f.placedOnce = true; } };
V.moveFig = async (f, h, kind = 'hop', dur) => {
  const p0 = f.root.position.clone(), p1 = V.hp(h); p1.y = V.topOf(h); f.moving = true; f.hex = [...h];
  const d = p0.distanceTo(p1), yaw = Math.atan2(p1.x - p0.x, p1.z - p0.z);
  if (kind === 'slide' || kind === 'pull') { f.lockFace = kind === 'slide'; const T = dur || .32 + d * .04;
    await V.tween(T, k => { const e = V.ease.out(k); f.root.position.lerpVectors(p0, p1, e); f.act.lean = (kind === 'slide' ? -.4 : .3) * Math.sin(Math.PI * k);
      if (V.rnd() < .5) V.SOFT.spawn({ p: f.root.position.clone().setY(f.root.position.y + .05), v: V.rv(.3).setY(.2), c: 0xd8c8a8, s: .12, s2: .4, a: .5, life: .6 }); }); f.act.lean = 0; f.lockFace = false; }
  else if (kind === 'swap') { await V.tween(.18, k => f.inner.scale.setScalar((f.sp.sc || 1) * (1 - k))); f.root.position.copy(p1); await V.tween(.2, k => f.inner.scale.setScalar((f.sp.sc || 1) * V.ease.back(k))); }
  else if (kind === 'dash') { f.faceGoal = yaw; f.root.rotation.y = yaw; f.lockFace = true; const T = dur || .16 + d * .035;
    await V.tween(T, k => { const e = V.ease.inOut(k); f.root.position.lerpVectors(p0, p1, e); f.root.position.y += Math.sin(Math.PI * k) * .25; f.act.lean = .35 * Math.sin(Math.PI * k);
      for (let i = 0; i < 2; i++) V.FX.spawn({ p: f.chestW().add(V.rv(.2)), v: V.rv(.3), c: pick(f.el), c2: 0x202040, s: .12, s2: .02, life: .35 }); }); f.act.lean = 0; f.lockFace = false; }
  else { f.faceGoal = yaw; const steps = Math.max(1, Math.round(d / 1.7)), T = (dur || .3) * Math.min(steps, 3);
    await V.tween(T, k => { f.root.position.lerpVectors(p0, p1, k); f.root.position.y += Math.abs(Math.sin(Math.PI * k * steps)) * .3; const w = Math.sin(k * steps * TAU) * .5;
      if (f.legL) { f.legL.rotation.x = w; f.legR.rotation.x = -w; } f.act.armRx = -w * .4; f.act.armLx = w * .4; });
    if (f.legL) f.legL.rotation.x = f.legR.rotation.x = 0; f.act.armRx = f.act.armLx = 0;
    V.SOFT.spawn({ p: p1.clone().setY(p1.y + .05), v: new V3(0, .2, 0), c: 0xd8c8a8, s: .15, s2: .5, a: .5, life: .6 });
    await V.tween(.1, k => f.act.squash = .12 * Math.sin(Math.PI * k)); }
  f.faceGoal = DEF_FACE(f.team, p1.x); f.moving = false;
};

// ───────── objectives ─────────
V.makeObj = (kind, team) => {
  const root = V.GRP(), M = {}, P = (g, m, p, pos, o = {}) => V.part(g, m, p, pos, { t: .016, ...o });
  const tc = team ? TEAMC[team] : 0xc49bff, f = { root, kind, team, h: 1.4, anim: [], down: false };
  const main = V.GRP(); root.add(main); f.main = main;
  if (kind === 'tower') { const st = V.toon(0xa8a29a), st2 = V.toon(0x7a746c);
    P(CY(.4, .5, .9, 10), st, main, [0, .45, 0]); for (let i = 0; i < 8; i++) P(BX(.12, .14, .12), st2, main, [Math.sin(i * TAU / 8) * .4, .95, Math.cos(i * TAU / 8) * .4]);
    P(CY(.42, .42, .06, 10), st2, main, [0, .88, 0]); P(BX(.14, .22, .04), V.toon(0x2a1a10), main, [0, .3, .45], { outline: false });
    f.gem = P(new TH.OctahedronGeometry(.16), V.glow(tc, 2.2), main, [0, 1.25, 0], { scale: [1, 1.6, 1] }); P(BX(.04, .5, .04), V.toon(0x6b4630), main, [.3, 1.15, 0]); P(BX(.22, .14, .01), V.toon(tc), main, [.42, 1.32, 0]);
    f.anim.push(t => { f.gem.rotation.y = t; f.gem.position.y = 1.25 + Math.sin(t * 2) * .04; }); f.h = 1.65; f.tipW = () => f.gem.getWorldPosition(new V3()); }
  if (kind === 'inhib') { const st = V.toon(0x8a8296);
    P(CY(.45, .55, .25, 8), st, main, [0, .12, 0]); P(CY(.3, .4, .2, 8), st, main, [0, .32, 0]);
    f.gem = P(new TH.OctahedronGeometry(.26), V.glow(tc, 1.9), main, [0, .85, 0], { scale: [1, 1.5, 1] });
    const ring = P(new TH.TorusGeometry(.38, .03, 6, 24), V.glow(tc, 2.2), main, [0, .85, 0], { outline: false });
    f.anim.push(t => { f.gem.rotation.y = t * .8; f.gem.position.y = .85 + Math.sin(t * 1.6) * .05; ring.rotation.x = Math.PI / 2 + Math.sin(t) * .3; ring.rotation.y = t; }); f.h = 1.45; f.tipW = () => f.gem.getWorldPosition(new V3()); }
  if (kind === 'dragon') { const sk = V.toon(0xe0602a), bel = V.toon(0xffc07a), hrn = V.toon(0xfff0d0); const b = V.GRP(); main.add(b); b.scale.setScalar(1.05);
    P(new TH.SphereGeometry(.34, 16, 12), sk, b, [0, .42, 0], { scale: [1, .85, 1.25] }); P(new TH.SphereGeometry(.22, 12, 10), bel, b, [0, .36, .12], { scale: [1, .8, 1.2], outline: false });
    const neck = V.GRP(); neck.position.set(0, .55, .28); b.add(neck); P(new TH.CapsuleGeometry(.1, .2, 4, 8), sk, neck, [0, .1, .05], { rot: [.5, 0, 0] });
    const head = V.GRP(); head.position.set(0, .28, .14); neck.add(head); f.head = head; P(new TH.SphereGeometry(.16, 14, 10), sk, head, [0, 0, 0], { scale: [1, .85, 1.3] }); P(BX(.16, .08, .16), sk, head, [0, -.03, .17]);
    for (const x of [-1, 1]) { P(new TH.ConeGeometry(.035, .16, 5), hrn, head, [x * .08, .13, -.06], { rot: [-.8, 0, 0] }); P(new TH.SphereGeometry(.03, 8, 6), V.glow(0xffe07a, 2.4), head, [x * .08, .04, .12], { outline: false }); }
    f.wingsD = [-1, 1].map(x => { const w = V.GRP(); w.position.set(x * .2, .6, -.05); b.add(w); P(new TH.ConeGeometry(.3, .5, 3), V.toon(0xb83a2a, { side: TH.DoubleSide }), w, [x * .3, .05, 0], { rot: [0, 0, x * 1.2], scale: [1, 1, .15] }); return w; });
    for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) P(new TH.CylinderGeometry(.06, .07, .25, 8), sk, b, [x * .2, .14, z * .22]);
    const tl = []; let prev = b; for (let i = 0; i < 4; i++) { const s = V.GRP(); s.position.set(0, i ? 0 : .35, i ? -.13 : -.38); prev.add(s); P(new TH.SphereGeometry(.09 - i * .015, 10, 8), sk, s, [0, 0, 0]); tl.push(s); prev = s; }
    f.anim.push(t => { f.wingsD.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * Math.sin(t * 2.2) * .25); tl.forEach((s, i) => s.rotation.y = Math.sin(t * 1.8 - i) * .3); b.scale.y = 1.05 + Math.sin(t * 2) * .02; head.rotation.x = Math.sin(t * .9) * .15; });
    f.h = 1.35; f.tipW = () => head.localToWorld(new V3(0, 0, .25)); }
  if (kind === 'baron') { const sk = V.toon(0x6a3aa0), bel = V.toon(0xc8a0ff), segs = [];
    let prev = main; for (let i = 0; i < 5; i++) { const s = V.GRP(); s.position.set(0, i ? .2 : .12, 0); prev.add(s); P(new TH.SphereGeometry(.3 - i * .025, 14, 10), i % 2 ? sk : V.toon(0x7a4ab0), s, [0, 0, 0]); P(new TH.ConeGeometry(.05, .16, 5), V.toon(0xe8d8ff), s, [0, .1, -.24], { rot: [-1, 0, 0], outline: false }); segs.push(s); prev = s; }
    const head = V.GRP(); head.position.set(0, .22, .06); prev.add(head); f.head = head; P(new TH.SphereGeometry(.26, 16, 12), sk, head, [0, 0, 0], { scale: [1.1, .9, 1.1] });
    P(new TH.SphereGeometry(.11, 14, 10), V.toon(0xfff8e0), head, [0, .02, .2], { scale: [1, 1, .5] }); P(new TH.SphereGeometry(.05, 10, 8), V.glow(0xc040ff, 2.6), head, [0, .02, .25], { outline: false });
    for (const x of [-1, 1]) P(new TH.ConeGeometry(.06, .3, 6), V.toon(0xe8d8ff), head, [x * .2, .2, -.02], { rot: [0, 0, -x * .6] });
    P(new TH.TorusGeometry(.5, .08, 8, 20), V.toon(0x4a2a6a), main, [0, .04, 0], { rot: [Math.PI / 2, 0, 0] });
    f.anim.push(t => segs.forEach((s, i) => { s.rotation.z = Math.sin(t * 1.4 - i * .6) * .12; s.rotation.x = Math.sin(t * 1.1 - i * .5) * .08; }));
    f.h = 1.75; f.tipW = () => head.localToWorld(new V3(0, 0, .3)); }
  const rubble = V.GRP(); root.add(rubble); rubble.visible = false; for (let i = 0; i < 5; i++) V.part(new TH.DodecahedronGeometry(V.rr(.1, .2)), V.toon(0x6e6258), rubble, [V.rr(-.35, .35), .08, V.rr(-.35, .35)], { rot: [V.rnd(), V.rnd(), 0], t: .012 });
  f.setDown = down => { f.down = down; main.visible = !down; rubble.visible = down; };
  f.tick = t => { if (!f.down) for (const a of f.anim) a(t); };
  f.mats = []; main.traverse(o => { if (o.isMesh && !o.userData.outline && o.material.isMeshToonMaterial) f.mats.push({ m: o.material, e: o.material.emissive.clone(), i: o.material.emissiveIntensity }); });
  f.flash = (col, d = .25) => V.tween(d, k => f.mats.forEach(({ m, e, i }) => { m.emissive.copy(new TH.Color(col)).lerp(e, k); m.emissiveIntensity = V.lerp(1.6, i, k); }));
  return f;
};
})();
