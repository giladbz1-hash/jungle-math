// העולם: גאומטריה בסגנון עץ מגולף, דמויות, אזורים, מחנה
import * as THREE from '../lib/three.module.min.js';
export { THREE };
export const LX = [-2, 0, 2];
const G = {
  box: new THREE.BoxGeometry(1, 1, 1), ball: new THREE.IcosahedronGeometry(1, 2), rock: new THREE.IcosahedronGeometry(1, 0),
  cone: new THREE.ConeGeometry(1, 1, 7), cone4: new THREE.ConeGeometry(1, 1, 4), cyl: new THREE.CylinderGeometry(1, 1, 1, 9), trunk: new THREE.CylinderGeometry(.7, 1, 1, 8),
  ring: new THREE.TorusGeometry(1, .22, 6, 16), arc: new THREE.TorusGeometry(1, .34, 6, 8, 2.3), leaf: new THREE.OctahedronGeometry(1, 0), gem: new THREE.OctahedronGeometry(1, 0),
};
const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
export const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
const O = new THREE.Object3D(), C = new THREE.Color();
/** ממזג רשימת חלקים [צורה, צבע, מיקום, גודל, סיבוב] למש אחד: קריאת ציור אחת לכל עצם */
export function bake(parts, mat = MAT) {
  const P = [], N = [], K = [];
  for (const [g, c, p, s, r = [0, 0, 0]] of parts) {
    O.position.set(...p); O.scale.set(...(Array.isArray(s) ? s : [s, s, s])); O.rotation.set(...r); O.updateMatrix();
    const q = (G[g].index ? G[g].toNonIndexed() : G[g].clone()).applyMatrix4(O.matrix); q.computeVertexNormals();
    P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); C.set(c);
    for (let i = 0; i < q.attributes.position.count; i++) K.push(C.r, C.g, C.b);
  }
  const b = new THREE.BufferGeometry();
  b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
  return new THREE.Mesh(b, mat);
}

/* ---------- דמויות ---------- */
export const POWERS = {
  gold: ['בננת זהב', 'כל בננה חמישית שאוספים שווה עוד 3'], shield: ['שריון', 'המכשול הראשון בכל מסע לא עוצר'], bonus: ['ידיים זריזות', 'עוד בננה על כל תשובה נכונה'],
  high: ['קפיצת על', 'קופצים גבוה ורחוק יותר'], hint: ['עין חדה', 'כל שאלה רביעית תשובה שגויה נעלמת'], luck: ['מזל', 'עוד בננות בתיבות האוצר'],
};
export const FRIENDS = [
  { id: 'jag', n: 'יגי', kind: 'יגואר', p: 'high', get: 'start', c: '#f2a52b', belly: '#fff0cf', d: '#6b3a16' },
  { id: 'touc', n: 'טוקי', kind: 'טוקאן', p: 'gold', get: 'start', c: '#23283f', belly: '#fff8ea', d: '#ff8a1f' },
  { id: 'sloth', n: 'נמנמי', kind: 'עצלן', p: 'luck', get: 'start', c: '#a98a6a', belly: '#ecd9b8', d: '#5a4230' },
  { id: 'panda', n: 'במבי', kind: 'פנדה אדומה', p: 'bonus', get: 0, c: '#c9502a', belly: '#3a2320', d: '#fff1df' },
  { id: 'croc', n: 'קרוקו', kind: 'תנין', p: 'shield', get: 1, c: '#4fa84a', belly: '#e9efa6', d: '#2f7a3a' },
  { id: 'cham', n: 'זיגי', kind: 'זיקית', p: 'hint', get: 2, c: '#1fb8a4', belly: '#c9f5d8', d: '#ffce3a' },
  { id: 'gor', n: 'רעם', kind: 'גורילה', p: 'shield', get: 3, c: '#4c5266', belly: '#8b90a3', d: '#2c3040' },
  { id: 'lem', n: 'לילה', kind: 'למורית', p: 'high', get: 4, c: '#aeb4c4', belly: '#ffffff', d: '#2a2c38' },
  { id: 'drag', n: 'להבי', kind: 'דרקון הג׳ונגל', p: 'bonus', get: 5, c: '#e0364f', belly: '#ffd58a', d: '#ffb627' },
  { id: 'capy', n: 'קפי', kind: 'קפיברה', p: 'luck', get: 400, c: '#b5793f', belly: '#d9a56c', d: '#6e4420' },
  { id: 'parr', n: 'צבעוני', kind: 'תוכי', p: 'gold', get: 900, c: '#e8334a', belly: '#ffd23a', d: '#2378e0' },
  { id: 'hip', n: 'היפו', kind: 'היפופוטם', p: 'hint', get: 1500, c: '#8f86b8', belly: '#d9bfd6', d: '#6b6296' },
];
export function makeFriend(f) {
  const { id, c, belly, d } = f, g = new THREE.Group(), bird = id === 'touc' || id === 'parr', W = '#ffffff', K = '#1b1420';
  const big = id === 'gor' || id === 'hip' ? 1.18 : 1;
  const body = [['ball', c, [0, .82, 0], [.44 * big, .5, .4 * big]], ['ball', belly, [0, .78, .14], [.33 * big, .4, .31 * big]]];
  const eye = (x = .22, y = .08, z = .42, r = .13) => [-1, 1].flatMap(s => [['ball', W, [s * x, y, z], r], ['ball', K, [s * x * .96, y, z + r * .62], r * .58], ['ball', W, [s * x * .96 + .03, y + .04, z + r * 1.08], r * .18]]);
  let head = [['ball', c, [0, 0, 0], [.56, .5, .5]]], tail = null, arm = c, foot = d;
  const ears = (geo, col, x, y, s, inn) => [-1, 1].flatMap(k => [[geo, col, [k * x, y, -.02], s, [0, 0, -k * .35]], ...(inn ? [['ball', inn, [k * x, y, .08], s.map(q => q * .6), [0, 0, -k * .35]]] : [])]);
  const mouth = (col, y = -.17, z = .4, sx = .27, sy = .18, sz = .2) => [['ball', col, [0, y, z], [sx, sy, sz]]];
  const nose = (col, y = -.07, z = .58, s = .08) => [['ball', col, [0, y, z], [s * 1.2, s * .8, s * .7]]];
  const spots = L => L.map(([x, y, z, r = .09]) => ['ball', d, [x, y, z], [r, r, r * .6]]);
  if (id === 'jag') {
    head.push(...ears('ball', c, .4, .42, [.17, .17, .08], belly), ...mouth(belly), ...nose('#c2434a'), ...eye(), ...spots([[0, .44, .22], [-.24, .36, .28, .07], [.24, .36, .28, .07], [.36, .2, -.32], [-.36, .2, -.32], [0, .3, -.42], [.18, -.02, -.47], [-.2, 0, -.46]]));
    body.push(...spots([[.2, 1.02, -.32], [-.2, .98, -.33], [0, .8, -.4], [.25, .66, -.32], [-.24, .62, -.31], [.4, .85, 0, .08], [-.4, .85, 0, .08]]));
    tail = [['cyl', c, [0, .1, -.22], [.07, .5, .07], [1.1, 0, 0]], ['cyl', d, [0, .36, -.48], [.075, .3, .075], [.4, 0, 0]], ['ball', c, [0, .54, -.54], .1]];
  } else if (id === 'touc') {
    head = [['ball', c, [0, 0, 0], [.48, .48, .46]], ['ball', belly, [0, -.12, .16], [.38, .32, .36]], ['cone', d, [0, -.02, .82], [.2, .85, .24], [Math.PI / 2 + .12, 0, 0]], ['ball', '#ffce3a', [0, .06, .5], [.2, .2, .16]], ['ball', K, [0, -.09, 1.2], [.08, .08, .1]], ...[-1, 1].map(s => ['ball', '#38b6e8', [s * .28, .12, .3], [.16, .17, .14]]), ...eye(.3, .12, .37, .1), ...[-1, 0, 1].map(i => ['cone', c, [i * .08, .52, -.05], [.07, .26, .07], [-.4, 0, -i * .4]])];
    body.push(['ball', '#fff8ea', [0, .62, -.24], [.27, .16, .2]]); head.push(['ball', '#ffce3a', [0, -.2, -.2], [.38, .13, .3]]);
    tail = [['box', '#e8334a', [0, .05, -.3], [.34, .08, .5], [.7, 0, 0]], ['box', '#38b6e8', [0, .12, -.42], [.2, .08, .5], [.7, 0, 0]]];
  } else if (id === 'parr') {
    head.push(['ball', '#fff3e2', [0, -.02, .24], [.44, .3, .3]], ['cone', K, [0, -.12, .6], [.16, .36, .2], [2.5, 0, 0]], ...eye(.24, .1, .43, .1), ...[-1, 0, 1].map(i => ['cone', [d, '#ffd23a', '#2fb86a'][i + 1], [i * .12, .56, -.08], [.08, .36, .08], [-.5, 0, -i * .4]]));
    tail = [['box', d, [-.1, -.05, -.4], [.12, .05, .8], [.4, .1, 0]], ['box', '#ffd23a', [.1, -.05, -.4], [.12, .05, .8], [.4, -.1, 0]], ['box', c, [0, 0, -.45], [.14, .05, .95], [.4, 0, 0]]]; arm = d; foot = '#6b5a50';
  } else if (id === 'sloth') {
    head.push(['ball', belly, [0, -.02, .15], [.46, .36, .38]], ...[-1, 1].map(s => ['ball', d, [s * .24, .02, .42], [.17, .1, .1], [0, 0, s * .45]]), ...eye(.22, .04, .46, .085), ...nose(K, -.09, .55, .09), ['box', d, [0, -.2, .5], [.16, .025, .04]], ...[-1, 0, 1].map(i => ['cone', c, [i * .1, .5, .05], [.08, .2, .08], [.3, 0, -i * .5]]));
    tail = [['ball', c, [0, 0, -.05], .13]]; foot = belly;
  } else if (id === 'panda') {
    head.push(...ears('cone4', d, .42, .44, [.19, .32, .1], c), ['ball', d, [0, -.13, .28], [.4, .24, .27]], ...[-1, 1].map(s => ['ball', d, [s * .24, .25, .37], [.12, .07, .08]]), ...nose(K), ...eye(.23, .06, .42, .11));
    tail = [0, 1, 2, 3, 4].map(i => ['ball', i % 2 ? d : c, [0, .06 + i * .13, -.15 - i * .14], .2 - Math.abs(i - 2) * .015]); arm = belly; foot = belly;
  } else if (id === 'croc') {
    head = [['ball', c, [0, 0, 0], [.48, .4, .44]], ['box', c, [0, -.06, .56], [.5, .18, .66]], ['box', belly, [0, -.2, .54], [.46, .12, .6]], ...[-1, 1].flatMap(s => [['ball', c, [s * .2, .32, .16], .19], ['ball', d, [s * .13, .06, .84], .07], ...[0, 1, 2].map(i => ['cone4', W, [s * .23, -.14, .44 + i * .17], [.045, .12, .045], [Math.PI, 0, 0]])]), ...eye(.2, .36, .26, .12)];
    body.push(...[0, 1, 2].map(i => ['cone4', d, [0, 1.12 - i * .26, -.36 - (i === 1 ? .06 : 0)], [.12, .24, .12], [-1.3, 0, 0]])); head.push(['cone4', d, [0, .32, -.3], [.12, .24, .12], [-.8, 0, 0]]);
    tail = [0, 1, 2, 3].map(i => ['ball', i % 2 ? d : c, [0, -.02 - i * .03, -.12 - i * .2], [.24 - i * .05, .2 - i * .04, .2]]);
  } else if (id === 'cham') {
    head.push(['cone4', d, [0, .46, -.18], [.13, .6, .42], [-.55, 0, 0]], ...mouth(belly, -.18, .3, .4, .16, .26), ...[-1, 1].map(s => ['ball', d, [s * .34, .14, .28], .23]), ...eye(.38, .14, .43, .12), ['ball', '#ff6fa0', [0, -.2, .55], [.1, .04, .05]]);
    body.push(...[-1, 1].flatMap(s => [0, 1].map(i => ['ball', d, [s * .3, 1 - i * .3, -.26], [.08, .13, .08]])));
    tail = Array.from({ length: 9 }, (_, i) => { const a = i * .62, r = .3 - i * .024; return ['ball', i % 3 === 2 ? d : c, [0, .05 + Math.sin(a - 1.2) * r + .2, -.3 - Math.cos(a - 1.2) * r + .05], .13 - i * .008]; });
  } else if (id === 'gor') {
    head.push(['ball', belly, [0, -.04, .2], [.42, .36, .34]], ['ball', c, [0, .34, .22], [.4, .13, .24]], ['ball', d, [0, .4, -.1], [.3, .28, .32]], ...eye(.18, .06, .46, .1), ...mouth('#a5a9ba', -.2, .42, .26, .16, .14), ...[-1, 1].flatMap(s => [['ball', K, [s * .07, -.1, .55], .035], ['ball', belly, [s * .56, 0, 0], [.08, .13, .1]]]));
    body.push(['ball', '#8b90a3', [0, .85, -.22], [.36, .36, .3]]);
  } else if (id === 'lem') {
    head.push(...ears('ball', W, .46, .34, [.17, .2, .1], d), ['ball', W, [0, -.03, .16], [.45, .4, .37]], ...[-1, 1].map(s => ['ball', d, [s * .22, .07, .4], .18]), ['ball', '#ffb627', [-.22, .07, .5], .12], ['ball', '#ffb627', [.22, .07, .5], .12], ['ball', K, [-.22, .07, .6], .06], ['ball', K, [.22, .07, .6], .06], ...nose(K, -.13, .54, .09));
    tail = Array.from({ length: 9 }, (_, i) => ['ball', i % 2 ? d : W, [0, i * .15, -.2 - Math.sin(i * .35) * .3], [.13, .1, .13]]);
  } else if (id === 'drag') {
    head.push(...[-1, 1].flatMap(s => [['cone', d, [s * .26, .52, -.05], [.1, .4, .1], [-.3, 0, -s * .3]], ['cone4', c, [s * .58, .05, -.05], [.12, .3, .05], [0, 0, -s * 1.4]], ['ball', K, [s * .1, -.05, .62], .035]]), ['ball', belly, [0, -.14, .38], [.32, .2, .27]], ...eye());
    body.push(...[-1, 1].flatMap(s => [['cone4', d, [s * .62, 1.12, -.3], [.36, .8, .04], [0, 0, -s * 1.1]], ['cone4', '#ff8a1f', [s * .5, .92, -.32], [.24, .55, .05], [0, 0, -s * 1.5]]]), ...[0, 1].map(i => ['cone4', d, [0, 1.05 - i * .3, -.42], [.1, .22, .1], [-1.2, 0, 0]]));
    tail = [...[0, 1, 2, 3].map(i => ['ball', c, [0, i * .05, -.1 - i * .19], .19 - i * .035]), ['cone4', d, [0, .24, -.86], [.17, .34, .07], [-1, 0, 0]]];
  } else if (id === 'capy') {
    head = [['ball', c, [0, 0, 0], [.46, .44, .46]], ['box', c, [0, -.06, .38], [.5, .42, .46]], ['ball', d, [0, .04, .62], [.24, .13, .07]], ['box', d, [0, -.2, .61], [.2, .03, .03]], ...ears('ball', d, .32, .4, [.11, .11, .07]), ...eye(.27, .17, .38, .09), ['ball', '#ff8a1f', [0, .56, .02], .19], ['leaf', '#3f9a45', [.1, .76, .02], [.15, .04, .08], [0, 0, .4]]];
    tail = [['ball', d, [0, 0, 0], .09]];
  } else {
    head = [['ball', c, [0, .06, -.06], [.5, .42, .42]], ['ball', c, [0, -.12, .36], [.5, .32, .36]], ['ball', belly, [0, -.24, .38], [.42, .2, .32]], ...[-1, 1].flatMap(s => [['ball', d, [s * .17, .06, .64], .07], ['ball', c, [s * .36, .46, -.08], .13], ['box', W, [s * .17, -.24, .69], [.1, .13, .05]]]), ...eye(.22, .3, .26, .13)];
    tail = [['ball', d, [0, 0, 0], .1]];
  }
  const limb = (col, end, len, r, x, y) => { const m = bake([['cyl', col, [0, -len / 2, 0], [r, len, r]], ['ball', end, [0, -len, .05], [r * 1.35, r * 1.05, r * 1.6]]]); m.position.set(x, y, 0); return m; };
  const U = g.userData; U.f = f;
  U.body = bake(body); U.head = bake(head); U.head.position.y = 1.55;
  U.legs = [-1, 1].map(s => limb(id === 'panda' || id === 'parr' || bird ? foot : c, foot, .3, bird ? .07 : .14 * big, s * .2, .42));
  U.arms = bird ? [-1, 1].map(s => { const m = bake([['ball', arm, [0, -.24, 0], [.1, .36, .24]], ['ball', id === 'parr' ? '#ffd23a' : c, [0, -.45, -.06], [.07, .22, .16]]]); m.position.set(s * .44, 1.05, 0); return m; })
    : [-1, 1].map(s => limb(arm, id === 'sloth' ? belly : foot, id === 'sloth' || id === 'gor' ? .5 : .36, .11 * big * (id === 'gor' ? 1.3 : 1), s * .43 * big, 1.05));
  if (tail) { U.tail = bake(tail); U.tail.position.set(0, .6, -.32); g.add(U.tail); }
  g.add(U.body, U.head, ...U.legs, ...U.arms);
  return g;
}
export function pose(g, t, m = 'idle', air = 0) {
  const U = g.userData, s = Math.sin(t), run = m === 'run', w = run ? .95 : 0, up = m === 'cheer', drum = m === 'drum', sit = m === 'sit';
  U.legs.forEach((l, i) => l.rotation.x = sit ? -1.35 : air ? (i ? .9 : -.5) : (i ? s : -s) * w);
  U.arms.forEach((a, i) => { const k = i ? 1 : -1; a.rotation.x = drum ? -1.1 + Math.sin(t * 3 + i * Math.PI) * .5 : up || sit ? 0 : air ? -2.2 : (i ? -s : s) * (run ? .8 : .08); a.rotation.z = up || sit ? k * (2.4 + Math.sin(t * 2) * .3) : m === 'wave' && i ? 2.5 + Math.sin(t * 4) * .4 : k * (run ? .25 : .3 + s * .04); });
  U.body.position.y = run ? Math.abs(Math.cos(t)) * .07 : 0; U.head.position.y = 1.55 + (run ? Math.abs(Math.cos(t)) * .09 : s * .02);
  U.head.rotation.z = run ? s * .05 : Math.sin(t * .6) * .06; if (U.tail) U.tail.rotation.y = Math.sin(t * (run ? 1 : .8)) * .3;
  if (U.back) { U.back.rotation.x = run ? .06 + s * .05 : 0; U.back.scale.x = U.flap ? .7 + Math.abs(Math.sin(t * .9)) * .4 : U.back.scale.y; }
}

/* ---------- אזורים ---------- */
export const REGIONS = [
  { n: 'יער הבמבוק', sky: ['#8fdcd0', '#e9f7c4'], fog: '#cdeec2', ground: '#3f9a4c', path: '#d9b06a', edge: '#b98a48', leaf: ['#2f8a43', '#54b04a', '#8ccf4d'], bloom: '#ff4f5e', props: ['bamboo', 'bamboo', 'fern', 'palm', 'flower'] },
  { n: 'נהר הטוקאנים', sky: ['#4cb8e8', '#d3f3ee'], fog: '#b9e8ea', ground: '#2aa39a', path: '#f0d9a0', edge: '#c9a566', leaf: ['#137a63', '#2fae78', '#79cf73'], bloom: '#ff8a1f', props: ['palm', 'palm', 'lily', 'fern', 'rock'] },
  { n: 'עמק הזיקיות', sky: ['#ff9a6b', '#ffe3a8'], fog: '#ffd09a', ground: '#7a9a3a', path: '#e08a5a', edge: '#b35f3c', leaf: ['#4a7a34', '#8fae3a', '#d8b93a'], bloom: '#e0368a', props: ['tree', 'flower', 'rock', 'fern', 'tree'] },
  { n: 'המקדש האבוד', sky: ['#f5c95a', '#fff2cf'], fog: '#f8e2a4', ground: '#6b8f45', path: '#cfc3a4', edge: '#988b6c', leaf: ['#3c7040', '#5f9448', '#a0b850'], bloom: '#ff4f5e', props: ['ruin', 'palm', 'ruin', 'fern', 'rock'] },
  { n: 'ביצת הגחליליות', sky: ['#1b2a5a', '#3f7a86'], fog: '#2f6070', ground: '#1f5a50', path: '#7a7f9a', edge: '#4d5270', leaf: ['#17594e', '#237a62', '#3fa37a'], bloom: '#8dfcc0', night: true, props: ['mush', 'tree', 'mush', 'fern', 'lily'] },
  { n: 'הר הגעש', sky: ['#7a2440', '#ff9a4c'], fog: '#e0704a', ground: '#5a3040', path: '#8d6a72', edge: '#5c3b48', leaf: ['#7a2f3e', '#c4483a', '#ff9a3a'], bloom: '#ffd23a', props: ['lava', 'rock', 'tree', 'lava', 'fern'] },
];
const R = (a, b) => a + Math.random() * (b - a);
const PROPS = {
  bamboo: (r) => [...Array(4)].flatMap((_, i) => { const x = R(-.9, .9), z = R(-.7, .7), h = R(4, 7.5), c = r.leaf[1 + i % 2]; return [['cyl', c, [x, h / 2, z], [.13, h, .13]], ...[.25, .5, .75].map(k => ['cyl', r.leaf[0], [x, h * k, z], [.16, .09, .16]]), ...[0, 1, 2].map(j => ['leaf', r.leaf[j], [x + R(-.5, .5), h - j * .7, z], [.75, .07, .2], [0, R(0, 6), R(-.6, .6)]])]; }),
  palm: (r) => { const h = R(3.4, 5), b = R(-.12, .12); return [...[0, 1, 2, 3].map(i => ['trunk', i % 2 ? '#8a5a34' : '#9d6b3e', [b * i * i * .6, h * (i + .5) / 4, 0], [.26 - i * .03, h / 4 + .05, .26 - i * .03]]), ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.28; return ['leaf', r.leaf[i % 3], [b * 5.4 + Math.cos(a) * 1.05, h - .12, Math.sin(a) * 1.05], [1.3, .08, .34], [0, -a, -.42]]; }), ...[0, 1, 2].map(i => ['ball', '#6b3f22', [b * 5.4 + Math.cos(i * 2) * .26, h - .3, Math.sin(i * 2) * .26], .2])]; },
  tree: (r) => { const h = R(2.2, 3.4); return [['trunk', '#74492c', [0, h / 2, 0], [.38, h, .38]], ['rock', r.leaf[0], [0, h + .5, 0], [1.7, 1.1, 1.6]], ['rock', r.leaf[1], [.6, h + 1.2, .3], [1.15, .85, 1.1], [0, 1, 0]], ['rock', r.leaf[2], [-.5, h + 1.5, .4], [.8, .6, .8], [1, 0, 0]], ['cyl', r.leaf[1], [1.1, h - .3, .4], [.04, 1.6, .04]], ['cyl', r.leaf[2], [-1.1, h - .2, .5], [.04, 1.3, .04]]]; },
  fern: (r) => Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.28; return ['leaf', r.leaf[i % 3], [Math.cos(a) * .5, .45, Math.sin(a) * .5], [.78, .07, .2], [0, -a, .65]]; }),
  flower: (r) => [0, 1, 2].flatMap(i => { const x = i * .6 - .6, z = R(-.4, .4), h = R(.6, 1.2); return [['cyl', r.leaf[0], [x, h / 2, z], [.05, h, .05]], ...[0, 1, 2, 3, 4].map(j => ['ball', i === 1 ? '#fff3d6' : r.bloom, [x + Math.cos(j * 1.257) * .2, h + Math.sin(j * 1.257) * .2, z + .05], [.15, .15, .07]]), ['ball', '#ffb627', [x, h, z + .12], .11]]; }),
  rock: (r) => [['rock', '#8a8f8c', [0, .35, 0], [.9, .6, .75]], ['rock', '#a3a8a0', [.7, .2, .3], .4], ['leaf', r.leaf[1], [-.2, .9, .1], [.6, .08, .4]]],
  lily: (r) => [['cyl', r.leaf[1], [0, .05, 0], [.9, .06, .9]], ['cyl', r.leaf[2], [1.2, .05, .5], [.55, .06, .55]], ...[0, 1, 2, 3, 4, 5].map(i => ['leaf', '#ffb3cf', [Math.cos(i) * .2, .25, Math.sin(i) * .2], [.24, .08, .1], [0, -i, .8]]), ['ball', '#ffce3a', [0, .22, 0], .1]],
  ruin: (r) => { const h = R(1.8, 3.6); return [['box', '#b8ab8a', [0, .15, 0], [1.3, .3, 1.3]], ...[0, 1, 2].map(i => ['cyl', i % 2 ? '#d6caa6' : '#c7ba95', [0, .3 + h * (i + .5) / 3, 0], [.45, h / 3, .45]]), ['box', '#d6caa6', [0, h + .42, 0], [1.2, .25, 1.2]], ['leaf', r.leaf[1], [.3, h + .6, .2], [.7, .08, .35], [0, .5, -.3]], ['cyl', r.leaf[0], [.46, h * .65, .2], [.05, h * .7, .05]]]; },
  mush: () => [0, 1, 2].flatMap(i => { const x = i * .8 - .8, h = [1.5, 2.4, .9][i], z = [0, -.4, .3][i], c = ['#ff7ab8', '#58e0d0', '#ffd23a'][i]; return [['trunk', '#e8dcc6', [x, h / 2, z], [.15, h, .15]], ['ball', c, [x, h, z], [.6, .34, .6]], ['ball', '#ffffff', [x + .2, h + .24, z + .25], .09], ['ball', '#ffffff', [x - .22, h + .22, z + .2], .07]]; }),
  lava: () => { const h = R(1.4, 3); return [['cone', '#4a2838', [0, h / 2, 0], [1, h, 1]], ['cone', '#ff7a2e', [0, h * .87, 0], [.29, h * .3, .29]], ['leaf', '#ffb627', [.42, h * .42, .36], [.08, .5, .08], [.3, 0, .3]], ['rock', '#5e3546', [.9, .25, .3], .45]]; },
};
const LIB = new Map();
const propMesh = (r, i, type) => { const k = i + type; if (!LIB.has(k)) LIB.set(k, [0, 1].map(() => bake(PROPS[type](r)))); const L = LIB.get(k); return L[Math.random() * 2 | 0].clone(); };

/* ---------- סצנה ---------- */
export function createWorld(canvas) {
  const ren = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(58, 1, .1, 120);
  scene.fog = new THREE.Fog('#ffffff', 24, 78);
  const hemi = new THREE.HemisphereLight('#ffffff', '#6b8a5a', 1.9), sun = new THREE.DirectionalLight('#fff1cf', 2.1); sun.position.set(-5, 9, 6); scene.add(hemi, sun);
  const track = new THREE.Group(), camp = new THREE.Group(); scene.add(track, camp);
  const groundM = new THREE.MeshLambertMaterial(), ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 170), groundM); ground.rotation.x = -Math.PI / 2; ground.position.set(0, -.04, -50); scene.add(ground);
  const pathC = document.createElement('canvas'); pathC.width = 256; pathC.height = 512; const pathT = new THREE.CanvasTexture(pathC); pathT.wrapT = THREE.RepeatWrapping; pathT.repeat.y = 14; pathT.colorSpace = THREE.SRGBColorSpace; pathT.anisotropy = 4;
  const path = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 140), new THREE.MeshLambertMaterial({ map: pathT })); path.rotation.x = -Math.PI / 2; path.position.z = -50; track.add(path);
  const blob = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 30); g.addColorStop(0, 'rgba(10,30,20,.5)'); g.addColorStop(1, 'rgba(10,30,20,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }); })();
  const shadow = s => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), blob); m.rotation.x = -Math.PI / 2; m.position.y = .02; return m; };
  const heroShadow = shadow(1.9); scene.add(heroShadow);
  let props = [], flies = null, region = -1;
  function setRegion(i) {
    if (region === i) return; region = i;
    const r = REGIONS[i], c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, r.sky[0]); g.addColorStop(.5, r.sky[1]); g.addColorStop(.62, r.fog); g.addColorStop(1, r.fog); x.fillStyle = g; x.fillRect(0, 0, 4, 256);
    if (scene.background?.dispose) scene.background.dispose(); scene.background = new THREE.CanvasTexture(c); scene.background.colorSpace = THREE.SRGBColorSpace;
    scene.fog.color.set(r.fog); groundM.color.set(r.ground); hemi.intensity = r.night ? 1.5 : 1.9; hemi.color.set(r.night ? '#a8c8ff' : '#ffffff'); hemi.groundColor.set(r.ground); sun.intensity = r.night ? 1.1 : 2.1; sun.color.set(r.night ? '#cfe0ff' : '#fff1cf');
    const p = pathC.getContext('2d'); p.fillStyle = r.path; p.fillRect(0, 0, 256, 512);
    p.fillStyle = r.edge; p.fillRect(0, 0, 14, 512); p.fillRect(242, 0, 14, 512);
    for (let k = 0; k < 4; k++) for (let l = 0; l < 3; l++) { p.globalAlpha = .3; p.beginPath(); p.ellipse(52 + l * 76 + ((k * 37) % 17 - 8), 64 + k * 128 + (l * 29) % 40 - 18, 27, 34, k + l, 0, 7); p.fill(); p.globalAlpha = .18; p.fillStyle = '#fff'; p.beginPath(); p.ellipse(50 + l * 76 + ((k * 37) % 17 - 8), 58 + k * 128 + (l * 29) % 40 - 18, 21, 26, k + l, 0, 7); p.fill(); p.fillStyle = r.edge; }
    p.globalAlpha = 1; pathT.needsUpdate = true;
    props.forEach(m => track.remove(m)); props = [];
    for (let k = 0; k < 52; k++) {
      const m = propMesh(r, i, r.props[k % r.props.length]), s = k % 2 ? 1 : -1, far = k % 4 > 1;
      m.position.set(s * (far ? R(8.5, 15) : R(4.7, 6.6)), 0, -k * 1.75 + 6); m.rotation.y = R(0, 6); m.scale.setScalar(far ? R(1.2, 1.8) : R(.7, 1.05)); track.add(m); props.push(m);
    }
    if (flies) scene.remove(flies);
    const n = 60, a = new Float32Array(n * 3); for (let k = 0; k < n; k++) { a[k * 3] = R(-9, 9); a[k * 3 + 1] = R(.5, 6); a[k * 3 + 2] = R(-26, 3); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(a, 3));
    flies = new THREE.Points(bg, new THREE.PointsMaterial({ color: r.night ? '#d8ff8a' : '#fffbe0', size: r.night ? .16 : .08, transparent: true, opacity: .85 })); scene.add(flies);
  }
  const scroll = dz => { pathT.offset.y = (pathT.offset.y + dz / 10) % 1; for (const m of props) { m.position.z += dz; if (m.position.z > 9) m.position.z -= 91; } };

  /* פריטים על השביל */
  const protos = {
    banana: () => { const g = new THREE.Group(), m = bake([['arc', '#ffd23a', [0, 0, 0], [.34, .34, .3], [0, 0, 3.6]], ['ball', '#7a4a1c', [-.3, -.14, 0], .07], ['ball', '#7a4a1c', [.18, -.31, 0], .06]]); m.position.y = .85; g.add(m); g.userData.spin = m; return g; },
  };
  /* מכשולים לפי אזור. log = נמוך, קופצים מעליו. plant = גבוה, עוקפים אותו */
  const S = Math.sin, PI = Math.PI, ring = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * PI * 2, i)).flat();
  const mk = (sh, act, flat, ...m) => { const g = new THREE.Group(); g.add(...m); if (sh) g.add(shadow(sh)); Object.assign(g.userData, { act, flat }); return g; };
  const eyes = (x, y, z, q = .1) => [-1, 1].flatMap(k => [['ball', '#fff', [k * x, y, z], q], ['ball', '#1b1420', [k * x, y, z + q * .65], q * .55]]);
  const SKINS = [
    { log: () => mk(2.4, null, 0, bake([['cyl', '#8a5632', [0, .36, 0], [.36, 1.8, .36], [0, 0, PI / 2]], ['cyl', '#e8c08a', [.91, .36, 0], [.29, .03, .29], [0, 0, PI / 2]], ['cyl', '#e8c08a', [-.91, .36, 0], [.29, .03, .29], [0, 0, PI / 2]], ['ball', '#5cb84a', [.3, .7, .05], [.32, .1, .24]], ['ball', '#ff4f5e', [-.4, .76, .1], [.13, .09, .13]], ['cyl', '#fff3d6', [-.4, .68, .1], [.05, .14, .05]]])),
      plant: () => { const m = bake([['trunk', '#2f8a43', [0, .5, 0], [.12, 1, .12]], ['ball', '#e0364f', [0, 1.2, .04], [.52, .46, .46]], ['ball', '#7a1430', [0, 1.14, .32], [.4, .15, .24]], ...[-2, -1, 0, 1, 2].flatMap(i => [['cone4', '#fff', [i * .14, 1.25, .5 - Math.abs(i) * .05], [.05, .14, .05], [PI, 0, 0]], ['cone4', '#fff', [i * .14, 1.02, .48 - Math.abs(i) * .05], [.05, .14, .05]]]), ['ball', '#ffb3c0', [-.25, 1.5, .2], .1], ['ball', '#ffb3c0', [.2, 1.55, .15], .08], ...ring(5, a => [['leaf', '#3fa34c', [Math.cos(a) * .45, .14, S(a) * .45], [.55, .07, .22], [0, -a, .25]]])]); return mk(2, t => m.rotation.z = S(t * 3) * .15, 0, m); } },
    { log: () => { const h = bake([['ball', '#8ccf4d', [0, .32, .72], [.19, .17, .2]], ...eyes(.1, .4, .84, .06)]), m = bake([['ball', '#2f8a43', [0, .3, 0], [.62, .36, .6]], ['ball', '#8ccf4d', [0, .2, 0], [.68, .14, .66]], ...[[0, 0], [.28, .2], [-.28, .2], [.28, -.2], [-.28, -.2]].map(([x, z]) => ['ball', '#b8e070', [x, .62 - (x * x + z * z) * 1.3, z], [.13, .05, .13]]), ...[-1, 1].flatMap(x => [-1, 1].map(z => ['ball', '#8ccf4d', [x * .56, .1, z * .42], [.2, .1, .14]]))]); return mk(2, t => { h.position.z = S(t * 2) * .09; m.position.y = Math.abs(S(t * 3)) * .04; }, 0, m, h); },
      plant: () => {                                                  // תנין בשלולית, הלסת נפתחת ונסגרת
        const jaw = bake([['box', '#4fa84a', [0, .06, .5], [.62, .16, 1]], ...[-1, 1].flatMap(k => [['ball', '#4fa84a', [k * .2, .24, .08], .17], ['ball', '#2f7a3a', [k * .16, .16, .93], .08], ...[0, 1, 2, 3].map(i => ['cone4', '#fff', [k * .28, -.06, .3 + i * .2], [.05, .15, .05], [PI, 0, 0]])]), ...eyes(.2, .3, .2, .1)]); jaw.position.set(0, .62, .1);
        const b = bake([['cyl', '#3cb8d8', [0, .03, 0], [.95, .03, 1.1]], ['cyl', '#a8ecff', [0, .045, .1], [.75, .02, .85]], ['ball', '#4fa84a', [0, .42, -.35], [.46, .4, .62]], ['box', '#4fa84a', [0, .4, .6], [.58, .14, 1]], ['box', '#ff8fa3', [0, .48, .6], [.44, .04, .9]], ...[-1, 1].flatMap(k => [0, 1, 2].map(i => ['cone4', '#fff', [k * .25, .54, .5 + i * .2], [.045, .14, .045]])), ...[0, 1, 2].map(i => ['cone4', '#2f7a3a', [0, .84 - i * .1, -.2 - i * .3], [.11, .22, .11]])]);
        return mk(0, t => jaw.rotation.x = -.18 - Math.abs(S(t * 3.5)) * .55, 0, b, jaw); } },
    { log: () => { const C = Array.from({ length: 8 }, (_, i) => { const m = bake(i ? [['ball', i % 2 ? '#ffce3a' : '#e0368a', [0, .22, 0], [.2, .21 - i * .008, .2]]] : [['ball', '#e0368a', [0, .28, 0], [.23, .22, .26]], ...eyes(.11, .4, .16, .065), ['box', '#ff4f5e', [0, .24, .34], [.05, .02, .2]]]); m.position.x = .85 - i * .24; return m; }); return mk(2.2, t => C.forEach((m, i) => m.position.z = S(t * 4 + i * .9) * .17), 0, ...C); },
      plant: () => { const B = [0, 1, 2, 3, 4].map(() => bake([['ball', '#ffce3a', [0, 0, 0], [.09, .08, .12]], ['ball', '#1b1420', [0, 0, .02], [.095, .084, .03]], ['ball', '#fff', [0, .1, 0], [.14, .02, .06]]])); return mk(1.9, t => B.forEach((b, i) => { const a = t * 2.6 + i * 1.257; b.position.set(Math.cos(a) * .72, 1.1 + S(t * 4 + i * 2) * .3, S(a) * .6); b.rotation.y = -a; }), 0, bake([['trunk', '#74492c', [0, .3, 0], [.36, .6, .36]], ...[0, 1, 2, 3, 4].map(i => ['cyl', i % 2 ? '#e8a02c' : '#ffc04a', [0, .68 + i * .19, 0], [[.4, .5, .5, .4, .24][i], .2, [.4, .5, .5, .4, .24][i]]]), ['ball', '#4a2a14', [0, .95, .44], [.14, .15, .1]]]), ...B); } },
    { log: () => mk(2.4, null, 0, bake([['cyl', '#d6caa6', [0, .36, 0], [.34, 1.5, .34], [0, 0, PI / 2]], ['box', '#b8ab8a', [.84, .38, 0], [.2, .74, .74]], ['box', '#b8ab8a', [-.84, .38, 0], [.2, .74, .74]], ...[-.4, 0, .4].map(x => ['cyl', '#b8ab8a', [x, .36, 0], [.355, .06, .355], [0, 0, PI / 2]]), ['leaf', '#5f9448', [.3, .72, .1], [.4, .06, .18], [0, .4, 0]]])),
      plant: () => { const m = bake([['rock', '#a3967a', [0, 0, 0], .78], ...ring(6, (a, i) => [['ball', i % 2 ? '#7f745c' : '#c7ba95', [Math.cos(a) * .15, Math.cos(a) * .62, S(a) * .62], [.22, .16, .16]]])]); m.position.y = .76; return mk(2.3, t => { m.rotation.x = t * 2.6; m.position.x = S(t * 1.6) * .12; }, 0, m); } },
    { log: () => { const P = [0, 1, 2, 3].map(i => { const m = bake([['ball', '#c8ff9a', [0, 0, 0], .15]]); m.position.set([-.5, .1, .5, -.1][i], 0, [.1, -.25, .15, .3][i]); return m; }); return mk(0, t => P.forEach((m, i) => { const k = (t * .7 + i * .27) % 1; m.position.y = .05 + k * .35; m.scale.setScalar(k < .85 ? .4 + k : .01); }), 1, bake([['ball', '#5fc23a', [0, .03, 0], [.95, .1, .62]], ['ball', '#8dea52', [.1, .07, .05], [.7, .08, .42]], ['ball', '#5fc23a', [-.75, .03, .3], [.3, .07, .22]], ['ball', '#5fc23a', [.75, .03, -.35], [.28, .07, .2]]]), ...P); },
      plant: () => { const m = bake([['ball', '#7a5cf0', [0, .5, 0], [.62, .5, .52]], ['ball', '#d8ccff', [0, .4, .2], [.46, .36, .38]], ['box', '#3a2470', [0, .56, .53], [.5, .035, .06]], ...[-1, 1].flatMap(k => [['ball', '#7a5cf0', [k * .3, .98, .14], .21], ['ball', '#5a3fc4', [k * .6, .2, .1], [.2, .2, .34]], ['ball', '#8dfcc0', [k * .5, .06, .42], [.22, .06, .18]]]), ...eyes(.3, 1.02, .28, .13), ...[[-.2, .9], [.16, .86], [0, .98]].map(([x, y]) => ['ball', '#8dfcc0', [x, y, -.2], .08])]); return mk(2.1, t => { const k = Math.max(0, S(t * 3.2)); m.position.y = k * .55; m.scale.set(1.06 - k * .1, .94 + k * .14, 1); }, 0, m); } },
    { log: () => { const m = bake([['box', '#ff7a2e', [0, .05, 0], [1.75, .05, .5], [0, .12, 0]], ['box', '#ffd23a', [0, .07, 0], [1.5, .05, .24], [0, .12, 0]]], GLOW), D = [0, 1, 2].map(i => bake([['ball', '#ffb627', [0, 0, 0], .09]], GLOW)); return mk(0, t => { m.scale.z = 1 + S(t * 4) * .18; D.forEach((d, i) => { const k = (t * .9 + i / 3) % 1; d.position.set(i * .5 - .5, .1 + S(k * PI) * .55, 0); }); }, 1, bake(ring(12, (a, i) => [['rock', i % 2 ? '#3a1f2c' : '#5e3546', [Math.cos(a) * .92, .06, S(a) * .4], .17]])), m, ...D); },
      plant: () => { const f = bake([['cone', '#ff4f1e', [0, .7, 0], [.42, 1.4, .42]], ['cone', '#ff9a2e', [0, .55, .1], [.3, 1.05, .3]], ['cone', '#ffe066', [0, .4, .18], [.17, .7, .17]]], GLOW); f.position.y = .4; return mk(1.9, t => { f.scale.set(1 + S(t * 11) * .1, .85 + Math.abs(S(t * 4)) * .35, 1); f.rotation.y = t * 2; }, 0, bake([['cone', '#4a2838', [0, .25, 0], [.85, .75, .85]], ...ring(7, a => [['rock', '#6b3d50', [Math.cos(a) * .62, .1, S(a) * .62], .22]])]), f); } },
  ];
  const stock = {};
  const items = [];
  function spawn(type, lane, z, y = 0) { const key = type === 'banana' ? type : type + region, o = stock[key]?.pop() || (protos[type] || SKINS[region][type])(); o.position.set(LX[lane], y, z); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.visible = true; track.add(o); const e = { type, key, lane, o, hit: 0 }; items.push(e); return e; }
  function kill(e) { const i = items.indexOf(e); if (i < 0) return; items.splice(i, 1); track.remove(e.o); (stock[e.key] ||= []).push(e.o); }

  /* שערים */
  const LC = ['#ff5a5f', '#ffb627', '#28a8e0'], gate = new THREE.Group(); track.add(gate); gate.visible = false;
  const gates = LC.map((col, i) => {
    const g = new THREE.Group(); g.position.x = LX[i];
    g.add(bake([['cyl', '#7a9a3a', [-.9, 1.4, 0], [.09, 2.8, .09]], ['cyl', '#7a9a3a', [.9, 1.4, 0], [.09, 2.8, .09]], ...[.6, 1.3, 2].flatMap(y => [-.9, .9].map(x => ['cyl', '#4f6f28', [x, y, 0], [.115, .06, .115]])), ['leaf', '#2f8a43', [-.9, 2.9, 0], [.5, .08, .2], [0, .4, .4]], ['leaf', '#54b04a', [.9, 2.9, 0], [.5, .08, .2], [0, -.4, -.4]]]));
    const c = document.createElement('canvas'); c.width = 256; c.height = 192; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 1.4), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false })); s.position.set(0, 2.2, .14); g.add(s); gate.add(g);
    return { g, c, t, s, col, fx: 0 };
  });
  function paint(i, o, state = '') {
    const { c, t, col } = gates[i], x = c.getContext('2d'); x.clearRect(0, 0, 256, 192);
    const face = state === 'ok' ? '#2fb86a' : state === 'bad' ? '#8d8f8a' : col;
    x.fillStyle = '#5a3820'; x.beginPath(); x.roundRect(6, 10, 244, 176, 34); x.fill(); x.fillStyle = face; x.beginPath(); x.roundRect(16, 14, 224, 158, 26); x.fill(); x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.roundRect(28, 22, 200, 26, 13); x.fill();
    x.fillStyle = '#fff'; x.strokeStyle = '#3a2413'; x.lineJoin = 'round'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'ltr';
    const put = (s, px, y) => { x.font = `800 ${px}px "Playpen Sans Hebrew", Arial`; x.lineWidth = px * .13; x.strokeText(s, 128, y); x.fillText(s, 128, y); };
    if (o.f) { put(String(o.f[0]), 76, 58); x.fillRect(82, 92, 92, 9); put(String(o.f[1]), 76, 142); } else put(o.s, o.s.length > 3 ? 82 : o.s.length > 2 ? 100 : 124, 100);
    t.needsUpdate = true;
  }

  /* ניצוצות */
  const NB = 130, bits = new THREE.InstancedMesh(G.gem, new THREE.MeshBasicMaterial(), NB), B = Array.from({ length: NB }, () => ({ l: 0 })); bits.frustumCulled = false; scene.add(bits); let bi = 0;
  for (let i = 0; i < NB; i++) bits.setColorAt(i, C.set('#fff'));
  function burst(x, y, z, n, cols = ['#ffd23a', '#ff4f5e', '#54d08a', '#fff3d6'], pw = 5) { for (let i = 0; i < n; i++) { const b = B[bi], a = R(0, 6.28); Object.assign(b, { l: 1, x, y, z, a: Math.cos(a) * R(.3, 1) * pw, b: R(.4, 1.2) * pw, c: Math.sin(a) * R(.2, .7) * pw, s: R(.07, .17) }); bits.setColorAt(bi, C.set(cols[i % cols.length])); bi = (bi + 1) % NB; } bits.instanceColor.needsUpdate = true; }
  function tick(dt, t) {
    B.forEach((b, i) => { if (b.l > 0) { b.l -= dt * 1.1; b.b -= 13 * dt; b.x += b.a * dt; b.y += b.b * dt; b.z += b.c * dt; } O.position.set(b.x || 0, b.y || -9, b.z || 0); O.rotation.set(t * 5 + i, t * 4, 0); O.scale.setScalar(b.l > 0 ? b.s * Math.min(1, b.l * 2) : 0); O.updateMatrix(); bits.setMatrixAt(i, O.matrix); }); bits.instanceMatrix.needsUpdate = true;
    if (flies) { flies.position.y = Math.sin(t * .7) * .4; flies.position.x = Math.sin(t * .4) * .5; }
  }

  /* המחנה: רצועה רחבה שגוררים לאורכה */
  const campParts = {}, anim = {}, things = {}; let base = null, birds = [], butter = [], clouds = [];
  const wingPair = (c, w, d) => { const g = new THREE.Group(), L = [-1, 1].map(s => bake([['ball', c, [s * w, 0, 0], [w, .03, d]]])); g.add(...L); g.userData.w = L; return g; };
  function campBase() {
    const g = new THREE.Group(), r = REGIONS[0], put = (t, x, z, sc, ry) => { const m = propMesh(r, 0, t); m.position.set(x, 0, z); m.scale.setScalar(sc); m.rotation.y = ry; g.add(m); };
    g.add(bake([-10, 0, 10].flatMap(x => [['cyl', '#cfa35c', [x, -.04, -1.2], [8.6, .03, 6.2]], ['cyl', '#e3bd78', [x, -.025, -1.2], [8.1, .04, 5.7]]])));
    for (let i = 0; i < 19; i++) { put(['tree', 'bamboo', 'palm'][i % 3], i * 2.4 - 21.6, -9.6 - (i * 7 % 4) * .9, 1.2 + (i % 4) * .15, i); if (i % 2) put('tree', i * 2.4 - 21, -14.5, 1.9, i * 2); }
    [-18, 17].forEach((x, i) => { put('fern', x, 3.2, .8, i); put('flower', x + 1.2, 3.3, .7, i); });
    birds = [0, 1, 2].map(i => { const b = wingPair(['#ff4f5e', '#ffce3a', '#28a8e0'][i], .3, .16); b.add(bake([['ball', ['#ff4f5e', '#ffce3a', '#28a8e0'][i], [0, 0, 0], [.13, .12, .3]], ['cone', '#ff8a1f', [0, 0, .36], [.05, .16, .05], [Math.PI / 2, 0, 0]]])); g.add(b); return b; });
    butter = [0, 1, 2, 3, 4].map(i => { const b = wingPair(['#ff7ab8', '#fff3d6', '#ffb627'][i % 3], .09, .11); g.add(b); return b; });
    clouds = [0, 1, 2, 3].map(i => { const c = bake([['ball', '#ffffff', [0, 0, 0], [1.6, .6, .7]], ['ball', '#ffffff', [1.2, -.1, 0], [1.1, .45, .6]], ['ball', '#ffffff', [-1.2, -.1, 0], [1, .4, .6]]], GLOW); g.add(c); return c; });
    return g;
  }
  function buildCamp(items) {
    camp.clear(); for (const k in anim) delete anim[k]; for (const k in things) delete things[k]; camp.add(base ||= campBase());
    items.forEach(it => { const g = campParts[it.id] ||= it.make(); g.userData.id = it.id; things[it.id] = g; camp.add(g); if (g.userData.anim) anim[it.id] = g; });
  }
  function campTick(t) {
    for (const k in anim) anim[k].userData.anim(t);
    for (const k in things) { const g = things[k], u = g.userData; if (u.pop > 0) { u.pop -= .02; const q = Math.sin(u.pop * 18) * u.pop * .14; g.scale.set(1 - q, 1 + q, 1 - q); if (u.pop <= 0) g.scale.setScalar(1); } }
    const flap = (b, k) => b.userData.w.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * k);
    birds.forEach((b, i) => { b.position.set((t * (2 + i * .5) + i * 13) % 44 - 22, 5.6 + i * .5 + Math.sin(t + i) * .4, -5 - i); b.rotation.y = Math.PI / 2; flap(b, Math.sin(t * 9 + i) * .7); });
    butter.forEach((b, i) => { b.position.set(i * 5 - 10 + Math.sin(t * .6 + i * 2) * 1.6, 1 + Math.sin(t * 1.4 + i) * .45, 1.9 + Math.cos(t * .5 + i) * .8); b.rotation.y = t * .8 + i; flap(b, Math.abs(Math.sin(t * 10 + i))); });
    clouds.forEach((c, i) => c.position.set((t * .25 + i * 13) % 52 - 26, 9.5 + i % 2 * 1.4, -20));
  }
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  function hitAt(px, py, list) { ptr.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2); ray.setFromCamera(ptr, cam); const h = ray.intersectObjects(list, true)[0]; if (!h) return null; let o = h.object; while (o && !list.includes(o)) o = o.parent; return o; }
  function size() { const w = innerWidth, h = innerHeight; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  return { region: () => region, ren, scene, cam, track, camp, setRegion, scroll, items, spawn, kill, gate, gates, paint, burst, tick, buildCamp, campTick, heroShadow, size, LC, things, hitAt };
}
