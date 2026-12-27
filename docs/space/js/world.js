// העולם: חלליות, חייזרים, כוכבי לכת, הכביש והשערים
import * as THREE from '../../lib/three.module.min.js';
export { THREE };
export const LX = [-2, 0, 2];
const PI = Math.PI, S = Math.sin, CS = Math.cos, R = (a, b) => a + Math.random() * (b - a);
const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1), ball: new THREE.IcosahedronGeometry(1, 2), rock: new THREE.IcosahedronGeometry(1, 0), gem: new THREE.OctahedronGeometry(1, 0),
  cone: new THREE.ConeGeometry(1, 1, 10), cone4: new THREE.ConeGeometry(1, 1, 4), cyl: new THREE.CylinderGeometry(1, 1, 1, 12), trunk: new THREE.CylinderGeometry(.7, 1, 1, 10),
  ring: new THREE.TorusGeometry(1, .12, 6, 24), arc: new THREE.TorusGeometry(1, .3, 6, 10, PI), dome: new THREE.SphereGeometry(1, 14, 7, 0, PI * 2, 0, PI / 2),
};
const MAT = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
const O = new THREE.Object3D(), C = new THREE.Color();
/** ממזג רשימת חלקים [צורה, צבע, מיקום, גודל, סיבוב] למש אחד: קריאת ציור אחת לכל עצם */
export function bake(parts, mat = MAT) {
  const P = [], N = [], K = [];
  for (const [g, c, p, s, r = [0, 0, 0]] of parts) {
    O.position.set(...p); O.scale.set(...(Array.isArray(s) ? s : [s, s, s])); O.rotation.set(...r); O.updateMatrix();
    const q = (GEO[g].index ? GEO[g].toNonIndexed() : GEO[g].clone()).applyMatrix4(O.matrix); q.computeVertexNormals();
    for (const v of q.attributes.position.array) P.push(v); for (const v of q.attributes.normal.array) N.push(v); C.set(c);
    for (let i = 0; i < q.attributes.position.count; i++) K.push(C.r, C.g, C.b);
  }
  const b = new THREE.BufferGeometry(), f = (n, a) => b.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); f('position', P); f('normal', N); f('color', K);
  return new THREE.Mesh(b, mat);
}
const two = f => [-1, 1].flatMap(f), ringOf = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * PI * 2, i)).flat();

/* ---------- חללית: האף פונה ל־z שלילי ---------- */
export const HULLS = {
  scout: { n: 'סיירת', p: 0, wing: 1.05, eng: .42, z: .95, top: .52, f: (a, b, w) => [['ball', a, [0, 0, -.1], [.5, .36, 1.15]], ['cone', b, [0, 0, -1.3], [.27, .6, .24], [-PI / 2, 0, 0]], ...two(s => [['box', b, [s * .72, -.06, .35], [.8, .09, .62], [0, s * -.35, s * .08]], ['box', w, [s * 1.1, .1, .55], [.09, .42, .5]]])] },
  shark: { n: 'כריש', p: 250, wing: 1.1, eng: .36, z: 1, top: .5, f: (a, b, w) => [['ball', a, [0, 0, 0], [.46, .4, 1.35]], ['ball', '#f4f8ff', [0, -.12, -.15], [.4, .32, 1.2]], ['cone4', a, [0, .55, .4], [.12, .75, .42], [.45, 0, 0]], ...two(s => [['cone4', b, [s * .75, -.08, .3], [.34, 1.1, .1], [PI / 2 - .5, 0, s * -1.15]], ['ball', '#fff', [s * .3, .1, -.95], .11], ['ball', '#1b1430', [s * .34, .11, -1.02], .06]]), ...[-2, -1, 0, 1, 2].map(i => ['cone4', '#fff', [i * .1, -.2, -1.13 + Math.abs(i) * .05], [.045, .13, .045], [PI, 0, 0]])] },
  saucer: { n: 'צלחת מעופפת', p: 450, wing: 1.15, eng: .5, z: .85, top: .68, f: (a, b, w) => [['ball', a, [0, 0, 0], [1.2, .24, 1.2]], ['ring', b, [0, 0, 0], [1.14, 1.14, .9], [PI / 2, 0, 0]], ['ball', w, [0, -.16, 0], [.62, .2, .62]], ...ringOf(10, (t, i) => [['ball', i % 2 ? '#ffe14d' : '#7dfff0', [CS(t) * 1.02, .13, S(t) * 1.02], .08]])] },
  rocket: { n: 'רקטה', p: 650, wing: .95, eng: .34, z: 1.2, top: .5, f: (a, b, w) => [['cyl', '#f4f8ff', [0, 0, 0], [.42, 1.8, .42], [PI / 2, 0, 0]], ['cone', a, [0, 0, -1.3], [.42, .85, .42], [-PI / 2, 0, 0]], ['cyl', a, [0, 0, .55], [.435, .2, .435], [PI / 2, 0, 0]], ...[0, 1, 2].map(i => { const t = PI / 2 + i * PI * 2 / 3; return ['box', b, [CS(t) * .62, S(t) * .62, .75], [.62, .08, .6], [0, 0, t]]; })] },
  falcon: { n: 'בז הכוכבים', p: 1000, wing: 1.45, eng: .4, z: 1, top: .5, f: (a, b, w) => [['ball', a, [0, 0, -.15], [.42, .32, 1.4]], ['cone4', b, [0, .02, -1.55], [.2, .7, .16], [-PI / 2, PI / 4, 0]], ...two(s => [['box', a, [s * .72, .05, .15], [1, .09, .7], [0, s * -.5, s * .12]], ['box', b, [s * 1.25, .12, .55], [.75, .07, .4], [0, s * -.75, s * .12]], ['cyl', w, [s * 1.45, .15, .1], [.06, 1.1, .06], [PI / 2, 0, 0]], ['box', b, [s * .3, .4, .75], [.06, .5, .45], [-.3, 0, s * -.3]]])] },
};
export const PAINTS = {
  coral: ['אלמוג', 0, '#ff5470', '#ffb02e', '#ffffff'], sky: ['תכלת', 80, '#2fb5ff', '#ffffff', '#ffd23a'], lime: ['ליים', 80, '#8be04a', '#1f9e6e', '#fff27a'], grape: ['ענבים', 120, '#8a5cff', '#ff7ad9', '#7dfff0'],
  sun: ['שמש', 120, '#ffc72e', '#ff6a3d', '#ffffff'], mint: ['מנטה', 160, '#3fe0c0', '#17457a', '#ffffff'], night: ['לילה', 260, '#2b2f6b', '#7dfff0', '#ff5fb0'], gold: ['זהב', 500, '#ffcf3f', '#c98516', '#fff6c9'],
};
export const FLAMES = {
  blaze: ['להבה', 0, ['#ff8a2b', '#ffe14d']], ice: ['קרח', 100, ['#38b6ff', '#e6fbff']], slime: ['ירוק זוהר', 150, ['#5dff7a', '#f1ffb8']], candy: ['סוכרייה', 220, ['#ff6fcf', '#ffe3f6']], rainbow: ['קשת', 450, ['#ff4f6d', '#ffe14d', '#4dff9d', '#4dc3ff', '#b07dff']],
};
export const TOPS = {
  flag: ['דגל', 60, () => [['cyl', '#e8ecff', [0, .35, 0], [.025, .7, .025]], ['box', '#ff5470', [.2, .56, 0], [.38, .24, .03]], ['ball', '#ffe14d', [0, .72, 0], .05]]],
  ears: ['אוזני חתול', 120, () => two(s => [['cone4', '#ffb02e', [s * .24, .12, 0], [.15, .34, .1], [0, PI / 4, s * -.2]], ['cone4', '#ffd9ec', [s * .24, .1, .05], [.08, .22, .08], [0, PI / 4, s * -.2]]])],
  horn: ['חד־קרן', 180, () => [['cone', '#ffe14d', [0, .34, -.15], [.1, .75, .1], [-.35, 0, 0]], ...[['#ff6fcf', .1], ['#7dfff0', .3], ['#b07dff', .5]].map(([c, z]) => ['ball', c, [0, .1, z], [.1, .16, .15]])]],
  duck: ['ברווז', 240, () => [['ball', '#ffdf3d', [0, .14, .05], [.24, .18, .3]], ['ball', '#ffdf3d', [0, .4, -.12], .17], ['cone', '#ff8a2b', [0, .38, -.33], [.08, .18, .05], [-PI / 2, 0, 0]], ...two(s => [['ball', '#1b1430', [s * .09, .45, -.25], .035]])]],
  crown: ['כתר', 400, () => [['cyl', '#ffcf3f', [0, .12, 0], [.26, .16, .26]], ...ringOf(6, (t, i) => [['cone4', '#ffcf3f', [CS(t) * .22, .28, S(t) * .22], [.08, .2, .08]], ['ball', i % 2 ? '#ff5470' : '#2fb5ff', [CS(t) * .26, .13, S(t) * .26], .045]])]],
};
/** בונה חללית לפי המראה והשדרוגים. כל שדרוג רואים על החללית עצמה */
export function makeShip(look, up = {}) {
  const g = new THREE.Group(), H = HULLS[look.hull] || HULLS.scout, [, , a, b, w] = PAINTS[look.paint] || PAINTS.coral, e = up.engine || 0, parts = [...H.f(a, b, w)];
  parts.push(['ball', '#bdf3ff', [0, H.top - .22, -.3], [.3, .28, .44]], ['ball', '#ffffff', [-.1, H.top - .02, -.42], [.07, .05, .1]]);
  const jets = e >= 3 ? [-1, 0, 1] : e >= 1 ? [-1, 1] : [0], r = .17 + e * .025, X = jets.map(j => [j * H.eng, j === 0 && e >= 3 ? .16 : -.02, H.z]);
  X.forEach(([x, y, z]) => parts.push(['trunk', '#39406b', [x, y, z], [r * 1.25, .46, r * 1.25], [-PI / 2, 0, 0]], ['ring', e >= 4 ? '#ffcf3f' : '#aab4e6', [x, y, z + .23], [r * 1.15, r * 1.15, r * 1.6]]));
  const m = up.magnet || 0; if (m) two(s => [parts.push(['arc', '#ff3d5a', [s * (H.wing + .12), -.02, -.35], [.15 + m * .035, .2 + m * .04, .2], [-PI / 2, 0, 0]], ...two(k => [['cyl', '#ffffff', [s * (H.wing + .12) + k * (.15 + m * .035), -.02, -.28], [.055, .12, .055], [PI / 2, 0, 0]]]))]);
  g.add(bake(parts));
  if (look.top && TOPS[look.top]) { const t = bake(TOPS[look.top][2]()); t.position.set(0, H.top, .12); g.add(t); }
  if (up.radar) { const k = .2 + up.radar * .06, d = bake([['cyl', '#aab4e6', [0, .12, 0], [.03, .28, .03]], ['dome', '#e8ecff', [0, .3, 0], [k, k * .5, k], [PI * .7, 0, 0]], ['ball', '#ff5470', [0, .4, -.1], .05]]); d.position.set(.32, H.top - .22, .5); g.add(d); g.userData.dish = d; }
  if (up.shield) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), new THREE.MeshBasicMaterial({ color: ['#7dfff0', '#7dc8ff', '#d49bff'][up.shield - 1], transparent: true, opacity: .13, depthWrite: false })); s.scale.set(H.wing + .55, .95, 1.75); g.add(s); g.userData.bubble = s; }
  const cols = (FLAMES[look.flame] || FLAMES.blaze)[2], fl = X.map(([x, y, z], i) => { const f = bake([['cone', cols[i % Math.max(1, cols.length - 1)], [0, 0, .5], [r, 1, r], [PI / 2, 0, 0]], ['cone', cols.at(cols.length > 2 ? 1 + i : -1), [0, 0, .3], [r * .6, .62, r * .6], [PI / 2, 0, 0]]], GLOW); f.position.set(x, y, z + .22); g.add(f); return f; });
  g.userData.live = (t, power) => { fl.forEach((f, i) => f.scale.set(1, 1, power * (.85 + S(t * 31 + i * 2) * .16))); if (g.userData.dish) g.userData.dish.rotation.y = t * 1.6; if (g.userData.bubble) g.userData.bubble.material.opacity = g.userData.up === 0 ? 0 : .1 + S(t * 2.4) * .04; };
  return g;
}
export const flameColors = look => (FLAMES[look.flame] || FLAMES.blaze)[2];

/* ---------- צוות: חייזר לכל כוכב ---------- */
export const CREW = {
  hello: { n: 'זיב', c: '#6fe07a', b: '#d9ffd0', eyes: 1, top: 'ball' }, help: { n: 'דוק', c: '#ff8fa8', b: '#ffe3ea', eyes: 2, top: 'cross' }, class: { n: 'לומה', c: '#ffcf4a', b: '#fff4c9', eyes: 3, top: 'cap' }, play: { n: 'בופ', c: '#ff8a3d', b: '#ffe0c2', eyes: 2, top: 'spring' },
  food: { n: 'מאנץ׳', c: '#a57bff', b: '#e6d9ff', eyes: 2, top: 'horns', fat: 1 }, subj: { n: 'זום', c: '#4cc9ff', b: '#d8f5ff', eyes: 1, top: 'bulb' }, feel: { n: 'פיפי', c: '#ff7ad1', b: '#ffdff4', eyes: 2, top: 'heart' }, after: { n: 'קיקי', c: '#37d6b5', b: '#ccfff1', eyes: 3, top: 'ball' },
};
export function makeAlien(id) {
  const a = CREW[id], g = new THREE.Group(), w = a.fat ? .72 : .56, ex = a.eyes === 1 ? [0] : a.eyes === 2 ? [-.2, .2] : [-.3, 0, .3], er = a.eyes === 1 ? .27 : a.eyes === 2 ? .18 : .14, P = [];
  P.push(['ball', a.c, [0, .82, 0], [w, .74, w * .88]], ['ball', a.b, [0, .62, w * .3], [w * .7, .46, w * .66]], ...two(s => [['ball', a.c, [s * .24, .12, .06], [.18, .13, .26]]]), ['box', '#5b1f3f', [0, .82, w * .87], [.24, .045, .06]], ...two(s => [['box', '#5b1f3f', [s * .135, .845, w * .85], [.05, .07, .06]]]));
  ex.forEach((x, i) => { const y = 1.12 + (a.eyes === 3 && i === 1 ? .1 : 0), z = w * .66; P.push(['ball', '#ffffff', [x, y, z], er], ['ball', '#1b1430', [x, y, z + er * .72], er * .56], ['ball', '#ffffff', [x + er * .22, y + er * .25, z + er * 1.2], er * .17]); });
  const top = { ball: two(s => [['cyl', a.c, [s * .2, 1.68, 0], [.03, .4, .03], [0, 0, s * -.3]], ['ball', '#ffe14d', [s * .27, 1.9, 0], .09]]), cross: [['cyl', '#ffffff', [0, 1.56, 0], [.26, .13, .26]], ['box', '#ff3d5a', [0, 1.57, .26], [.16, .05, .04]], ['box', '#ff3d5a', [0, 1.57, .26], [.05, .13, .04]]], cap: [['box', '#2b2f6b', [0, 1.6, 0], [.75, .05, .75], [0, PI / 4, 0]], ['cyl', '#2b2f6b', [0, 1.5, 0], [.28, .16, .28]], ['cyl', '#ff5470', [.34, 1.48, .1], [.025, .24, .025]]],
    spring: [...[0, 1, 2, 3].map(i => ['ring', '#ffe14d', [0, 1.56 + i * .08, 0], [.09, .09, .12], [PI / 2, 0, 0]]), ['ball', '#ff3d5a', [0, 1.94, 0], .13]], horns: two(s => [['cone', '#ffe14d', [s * .34, 1.55, 0], [.11, .34, .11], [0, 0, s * -.45]]]), bulb: [['cyl', '#aab4e6', [0, 1.56, 0], [.1, .14, .1]], ['ball', '#fff27a', [0, 1.76, 0], [.17, .2, .17]]], heart: [...two(s => [['ball', '#ff3d5a', [s * .1, 1.82, 0], [.13, .13, .1]]]), ['cone4', '#ff3d5a', [0, 1.68, 0], [.2, .26, .11], [PI, 0, 0]]] }[a.top];
  g.add(bake([...P, ...top])); const arm = [-1, 1].map(s => { const m = bake([['ball', a.c, [s * .17, -.08, 0], [.24, .11, .11], [0, 0, s * -.4]], ['ball', a.b, [s * .36, -.17, 0], .11]]); m.position.set(s * w * .86, .84, .1); g.add(m); return m; });
  g.userData = { id, arm }; return g;
}
export function poseAlien(g, t, m = 'idle') { const [l, r] = g.userData.arm, up = m === 'cheer' ? 1.5 : 0; r.rotation.z = up || (m === 'wave' ? 1.35 + S(t * 9) * .4 : S(t * 2) * .12); l.rotation.z = -up || -S(t * 2) * .12; g.scale.y = g.scale.x * (1 + S(t * 3) * .025); }

/* ---------- כוכבי לכת, לפי סדר הנושאים ---------- */
export const REGIONS = [
  { sky: ['#1b1250', '#6a3fc0'], fog: '#ff9ecb', ground: '#d76bb0', road: '#2a1c5e', neon: '#7dfff0', props: ['tree', 'gem', 'dome'], c: ['#ff8ad0', '#ffd166', '#7dfff0'] },
  { sky: ['#08304f', '#1c86a8'], fog: '#a6f0e4', ground: '#4fb9a6', road: '#123a55', neon: '#ffe14d', props: ['mush', 'rock', 'tower'], c: ['#ff7a90', '#ffffff', '#ffd166'] },
  { sky: ['#40206b', '#f0793f'], fog: '#ffd08a', ground: '#e8a24b', road: '#4a2560', neon: '#ffffff', props: ['pencil', 'book', 'rock'], c: ['#ff5470', '#3f8cff', '#48c774'] },
  { sky: ['#0b4a8f', '#3fb7ff'], fog: '#d6f4ff', ground: '#5cc56b', road: '#18406e', neon: '#ffe14d', props: ['tree', 'balls', 'dome'], c: ['#ff8a2b', '#ffffff', '#ff5470'] },
  { sky: ['#5a1a4a', '#ff7f8e'], fog: '#ffd9c2', ground: '#f3a7a0', road: '#5b2350', neon: '#9dffb0', props: ['candy', 'mush', 'balls'], c: ['#ff5fa2', '#ffffff', '#8be04a'] },
  { sky: ['#0a1440', '#2a5bd0'], fog: '#8fb8ff', ground: '#4a63c9', road: '#131a4a', neon: '#6dffce', props: ['atom', 'gem', 'tower'], c: ['#ffd166', '#6dffce', '#ff7ad1'] },
  { sky: ['#3a1466', '#e06ad0'], fog: '#ffd0f0', ground: '#b983ea', road: '#3d1c6b', neon: '#fff27a', props: ['heart', 'mush', 'gem'], c: ['#ff5470', '#fff27a', '#7dc8ff'] },
  { sky: ['#160f3a', '#ff6a4d'], fog: '#ffb37a', ground: '#7a4f8f', road: '#241844', neon: '#ffb02e', props: ['house', 'tree', 'rock'], c: ['#ffb02e', '#37d6b5', '#ff7a90'] },
];
const PROPS = {
  tree: ([a, b]) => [['trunk', '#6b4a8a', [0, .7, 0], [.16, 1.4, .16]], ['ball', a, [0, 1.9, 0], [.8, .7, .8]], ['ball', b, [.5, 1.5, .3], .36], ['ball', a, [-.45, 1.45, .2], .42]],
  gem: ([a, b, c]) => [['gem', a, [0, .9, 0], [.42, 1.3, .42], [0, .4, .1]], ['gem', b, [.5, .5, .2], [.26, .8, .26], [0, 0, -.35]], ['gem', c, [-.45, .45, .1], [.24, .7, .24], [0, 0, .4]]],
  dome: ([a, b, c]) => [['dome', a, [0, 0, 0], 1.1], ['cyl', '#fff', [0, .06, 0], [1.2, .14, 1.2]], ['cyl', b, [0, 1.35, 0], [.05, .6, .05]], ['ball', c, [0, 1.7, 0], .14], ...ringOf(5, t => [['ball', '#fff3b0', [CS(t) * .92, .55, S(t) * .92], .16]])],
  mush: ([a, b]) => [['trunk', '#fff1dc', [0, .6, 0], [.26, 1.2, .26]], ['dome', a, [0, 1.05, 0], [.95, .75, .95]], ...ringOf(5, t => [['ball', b, [CS(t) * .62, 1.5, S(t) * .62], [.16, .1, .16]]])],
  rock: ([a, , c]) => [['rock', '#8d7bb5', [0, .4, 0], [.9, .7, .8], [.4, .3, 0]], ['rock', '#a693cc', [.7, .2, .4], .4], ['gem', c, [-.4, .8, .3], [.14, .4, .14], [0, 0, .3]], ['gem', a, [-.15, .95, .1], [.1, .3, .1]]],
  tower: ([a, b, c]) => [['trunk', '#dfe6ff', [0, 1.2, 0], [.45, 2.4, .45]], ['cyl', a, [0, 2.4, 0], [.75, .3, .75]], ['dome', '#bdf3ff', [0, 2.5, 0], .55], ['ball', c, [0, 3.2, 0], .12], ['cyl', b, [0, .5, 0], [.5, .12, .5]]],
  pencil: ([a, b, c]) => { const k = [a, b, c][Math.random() * 3 | 0]; return [['cyl', k, [0, 1.1, 0], [.3, 2.2, .3]], ['cone', '#ffe3bd', [0, 2.5, 0], [.3, .6, .3]], ['cone', '#2b2f6b', [0, 2.72, 0], [.1, .2, .1]]]; },
  book: ([a, b, c]) => [a, b, c].map((k, i) => ['box', k, [i * .1 - .1, .2 + i * .36, 0], [1.5, .3, 1.1], [0, i * .3, 0]]),
  balls: ([a, b, c]) => [['ball', a, [0, .6, 0], .6], ['ring', b, [0, .6, 0], [.6, .6, .5], [PI / 2, .3, 0]], ['ball', c, [.95, .35, .4], .35]],
  candy: ([a, b]) => [['cyl', '#ffffff', [0, .9, 0], [.08, 1.8, .08]], ['cyl', a, [0, 2.1, 0], [.75, .2, .75], [PI / 2, 0, 0]], ['ring', b, [0, 2.1, .08], [.45, .45, .6]], ['ring', b, [0, 2.1, -.08], [.45, .45, .6]]],
  atom: ([a, b, c]) => [['trunk', '#dfe6ff', [0, .4, 0], [.2, .8, .2]], ['ball', a, [0, 1.7, 0], .3], ...[0, 1, 2].map(i => ['ring', i % 2 ? b : c, [0, 1.7, 0], [.95, .95, .4], [1.2, i * 1.05, 0]])],
  heart: ([a, b]) => [['trunk', '#8d5cc0', [0, .5, 0], [.12, 1, .12]], ...two(s => [['ball', a, [s * .32, 1.75, 0], [.45, .45, .32]]]), ['cone4', a, [0, 1.25, 0], [.72, .9, .36], [PI, 0, 0]], ['ball', b, [0, .1, 0], [.4, .16, .4]]],
  house: ([a, b, c]) => [['box', '#ffe9c9', [0, .6, 0], [1.4, 1.2, 1.2]], ['cone4', a, [0, 1.6, 0], [1.25, .9, 1.15], [0, PI / 4, 0]], ['box', c, [0, .4, .62], [.34, .7, .04]], ...two(s => [['box', '#fff27a', [s * .42, .72, .62], [.26, .28, .04]]]), ['cyl', b, [.4, 1.9, 0], [.1, .5, .1]]],
};

export function createWorld(canvas) {
  const ren = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(58, 1, .1, 160); scene.fog = new THREE.Fog('#fff', 30, 86);
  const hemi = new THREE.HemisphereLight('#ffffff', '#8a7ac0', 2.1), sun = new THREE.DirectionalLight('#fff4e0', 2.2); sun.position.set(-5, 9, 7); scene.add(hemi, sun);
  const track = new THREE.Group(), base = new THREE.Group(); scene.add(track, base);
  const groundM = new THREE.MeshLambertMaterial(), ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 170), groundM); ground.rotation.x = -PI / 2; ground.position.set(0, -.35, -50); scene.add(ground);
  const roadC = document.createElement('canvas'); roadC.width = 256; roadC.height = 256; const roadT = new THREE.CanvasTexture(roadC); roadT.wrapT = THREE.RepeatWrapping; roadT.repeat.y = 18; roadT.colorSpace = THREE.SRGBColorSpace; roadT.anisotropy = 4;
  const road = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 144), new THREE.MeshBasicMaterial({ map: roadT })); road.rotation.x = -PI / 2; road.position.z = -52; track.add(road);
  /* שמיים: כוכבים, וכוכב לכת גדול עם טבעת */
  const stars = (() => { const n = 420, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const t = R(0, PI), h = R(.08, 1.25); a.set([CS(t) * 120 * CS(h), S(h) * 110 + 4, -S(t) * 120 * CS(h)], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); return new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: .85 })); })(); scene.add(stars);
  const SKYM = new THREE.MeshLambertMaterial({ vertexColors: true, fog: false }), sky = new THREE.Group(); scene.add(sky);
  let region = -1, props = []; const LIB = new Map();
  const propMesh = (i, type) => { const k = i + type; if (!LIB.has(k)) LIB.set(k, [0, 1].map(() => bake(PROPS[type](REGIONS[i].c)))); const L = LIB.get(k); return L[Math.random() * 2 | 0].clone(); };
  function setRegion(i) {
    if (region === i) return; region = i; const r = REGIONS[i], c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, r.sky[0]); g.addColorStop(.42, r.sky[1]); g.addColorStop(.6, r.fog); g.addColorStop(1, r.fog); x.fillStyle = g; x.fillRect(0, 0, 4, 256); scene.background?.dispose?.(); scene.background = new THREE.CanvasTexture(c); scene.background.colorSpace = THREE.SRGBColorSpace;
    scene.fog.color.set(r.fog); groundM.color.set(r.ground); hemi.groundColor.set(r.ground);
    const p = roadC.getContext('2d'); p.fillStyle = r.road; p.fillRect(0, 0, 256, 256); p.fillStyle = '#ffffff10'; p.fillRect(88, 0, 80, 256); p.fillStyle = r.neon; p.fillRect(0, 0, 9, 256); p.fillRect(247, 0, 9, 256); p.globalAlpha = .75; for (const q of [86, 166]) p.fillRect(q, 30, 5, 120); p.globalAlpha = .22; for (const q of [46, 128, 210]) { p.beginPath(); p.moveTo(q - 18, 220); p.lineTo(q, 196); p.lineTo(q + 18, 220); p.lineTo(q + 18, 232); p.lineTo(q, 208); p.lineTo(q - 18, 232); p.fill(); } p.globalAlpha = 1; roadT.needsUpdate = true;
    props.forEach(m => track.remove(m)); props = Array.from({ length: 48 }, (_, k) => { const m = propMesh(i, r.props[k % 3]), s = k % 2 ? 1 : -1, far = k % 4 > 1; m.position.set(s * (far ? R(10, 19) : R(5.2, 7.4)), -.35, -k * 1.9 + 6); m.rotation.y = R(0, 6); m.scale.setScalar(far ? R(1.4, 2.3) : R(.75, 1.1)); track.add(m); return m; });
    sky.clear(); const pl = bake([['ball', r.c[0], [0, 0, 0], 9], ...Array.from({ length: 6 }, (_, k) => ['ball', r.c[1], [CS(k * 2.1) * 5.6, S(k * 1.7) * 5.6, 5.4], [1.7, 1.1, .8]]), ['ring', r.c[2], [0, 0, 0], [14, 14, 2.4], [1.25, .3, 0]]], SKYM); pl.position.set(i % 2 ? 24 : -24, 33, -100); const mo = bake([['ball', r.c[1], [0, 0, 0], 3]], SKYM); mo.position.set(i % 2 ? -20 : 22, 46, -100); sky.add(pl, mo);
  }
  const scroll = dz => { roadT.offset.y = (roadT.offset.y + dz / 8) % 1; for (const m of props) { m.position.z += dz; if (m.position.z > 9) m.position.z -= 91.2; } };

  /* פריטים בדרך: קריסטל, אסטרואיד שעוקפים, וקרן לייזר שמדלגים מעליה */
  const MK = {
    gem: () => { const g = new THREE.Group(), m = bake([['gem', '#ffe14d', [0, 0, 0], [.26, .4, .26]], ['gem', '#fff9d0', [0, .02, .04], [.13, .24, .24]]], GLOW); m.position.y = .8; g.add(m); g.userData.act = (t, i) => m.rotation.y = t * 3 + i; return g; },
    rock: () => { const g = new THREE.Group(), m = bake([['rock', '#8b80a8', [0, 0, 0], [.82, .74, .78]], ...ringOf(5, t => [['ball', '#6c628c', [CS(t) * .55, S(t) * .5, .42], [.17, .17, .1]]]), ['rock', '#a79cc4', [.4, .4, -.2], .35]]); m.position.y = .85; g.add(m); g.userData.act = t => m.rotation.set(t * 1.2, t * .7, 0); return g; },
    beam: () => { const g = new THREE.Group(), b = bake([['cyl', '#ff3d6e', [0, .42, 0], [.07, 1.7, .07], [0, 0, PI / 2]], ['cyl', '#ffd0dc', [0, .42, 0], [.03, 1.72, .03], [0, 0, PI / 2]]], GLOW); g.add(bake(two(s => [['trunk', '#dfe6ff', [s * .9, .26, 0], [.15, .56, .15]], ['ball', '#ff3d6e', [s * .9, .6, 0], .13]])), b); g.userData.act = t => b.scale.set(1, 1 + S(t * 20) * .02, 1 + S(t * 14) * .5); return g; },
  }, stock = {}, items = [];
  function spawn(type, lane, z, y = 0) { const o = stock[type]?.pop() || MK[type](); o.position.set(LX[lane], y, z); o.rotation.set(0, 0, 0); o.scale.setScalar(1); track.add(o); const e = { type, lane, o, hit: 0 }; items.push(e); return e; }
  function kill(e) { const i = items.indexOf(e); if (i < 0) return; items.splice(i, 1); track.remove(e.o); (stock[e.type] ||= []).push(e.o); }

  /* שערים: טבעת זוהרת ובתוכה שלט */
  const LC = ['#ff5470', '#ffb02e', '#2fb5ff'], gate = new THREE.Group(); track.add(gate); gate.visible = false;
  const gates = LC.map((col, i) => {
    const g = new THREE.Group(); g.position.x = LX[i]; g.add(bake([['ring', col, [0, 1.25, 0], [.98, 1.22, .9]], ['ring', '#ffffff', [0, 1.25, .06], [.88, 1.1, .3]]], GLOW), bake([['box', '#39406b', [0, .02, 0], [1.1, .16, .5]]]));
    const c = document.createElement('canvas'); c.width = c.height = 192; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false, depthWrite: false })); s.position.set(0, 1.3, .1); g.add(s); gate.add(g); return { g, c, t, s, col, fx: 0 };
  });
  function paint(i, o, state = '') {
    const { c, t, col } = gates[i], x = c.getContext('2d'); x.clearRect(0, 0, 192, 192); x.globalAlpha = .82; x.fillStyle = state === 'ok' ? '#1fc46b' : state === 'bad' ? '#6d6a80' : o.em ? '#ffffff' : col; x.beginPath(); x.arc(96, 96, 80, 0, 7); x.fill(); x.globalAlpha = 1;
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; if (o.em) { x.font = '92px "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif'; x.fillText(o.em, 96, 104); } else { x.font = '800 108px "Playpen Sans Hebrew",Arial'; x.fillText(String(i + 1), 96, 104); } t.needsUpdate = true;
  }

  const NB = 160, bits = new THREE.InstancedMesh(GEO.gem, new THREE.MeshBasicMaterial(), NB), B = Array.from({ length: NB }, () => ({ l: 0 })); bits.frustumCulled = false; scene.add(bits); let bi = 0; for (let i = 0; i < NB; i++) bits.setColorAt(i, C.set('#fff'));
  function burst(x, y, z, n, cols = ['#ffe14d', '#ff5470', '#7dfff0', '#ffffff'], pw = 5, back = 0) { for (let i = 0; i < n; i++) { const a = R(0, 6.28); Object.assign(B[bi], { l: 1, x, y, z, a: CS(a) * R(.3, 1) * pw, b: R(back ? -.4 : .4, 1.2) * pw, c: S(a) * R(.2, .7) * pw + back, s: R(.06, .15), g: back ? 0 : 11 }); bits.setColorAt(bi, C.set(cols[i % cols.length])); bi = (bi + 1) % NB; } bits.instanceColor.needsUpdate = true; }
  function tick(dt, t) { B.forEach((b, i) => { if (b.l > 0) { b.l -= dt * 1.2; b.b -= b.g * dt; b.x += b.a * dt; b.y += b.b * dt; b.z += b.c * dt; } O.position.set(b.x || 0, b.y || -9, b.z || 0); O.rotation.set(t * 5 + i, t * 4, 0); O.scale.setScalar(b.l > 0 ? b.s * Math.min(1, b.l * 2) : 0); O.updateMatrix(); bits.setMatrixAt(i, O.matrix); }); bits.instanceMatrix.needsUpdate = true; sky.children.forEach((m, i) => m.rotation.y = i ? t * .02 : S(t * .05) * .3); }

  /* הבסיס: משטח נחיתה, מוסך וכיפות */
  const pad = bake([['cyl', '#39406b', [0, -.2, 0], [3.1, .3, 3.1]], ['cyl', '#dfe6ff', [0, -.12, 0], [2.8, .2, 2.8]], ['cyl', '#5a63a8', [0, -.08, 0], [2.4, .18, 2.4]], ...ringOf(12, (a, i) => [['ball', i % 2 ? '#7dfff0' : '#ffe14d', [CS(a) * 2.95, .02, S(a) * 2.95], .11]])]); base.add(pad);
  [['dome', -5.4, -9, 1.9], ['tower', 5.2, -9, 1.7], ['tree', -8.6, -6.5, 1.3], ['tree', 8.6, -7, 1.4], ['gem', 4.4, -4.4, .9], ['dome', 9.8, -10, 2.4], ['tower', -10, -10, 2], ['tree', -3.4, -9, 1.6], ['gem', -4.6, -3.6, .75], ['tree', 1.6, -11, 1.8]].forEach(([t, x, z, s], i) => { const m = propMesh(0, t); m.position.set(x, -.35, z); m.scale.setScalar(s); m.rotation.y = i; base.add(m); });

  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  const hitAt = (px, py, list) => { ptr.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2); ray.setFromCamera(ptr, cam); let o = ray.intersectObjects(list, true)[0]?.object; while (o && !list.includes(o)) o = o.parent; return o; };
  const size = () => { ren.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
  return { ren, scene, cam, track, base, gate, gates, items, spawn, kill, paint, burst, tick, scroll, setRegion, region: () => region, hitAt, size };
}
