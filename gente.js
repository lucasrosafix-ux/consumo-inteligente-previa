/* As pessoinhas: corpo articulado, montado em peças repetidas (uma chamada de desenho por peça, para centenas de pessoas).
   `new Povo(grupo, n)` e, a cada quadro, `povo.poe(i, {x,y,z,ry,s,pose,f,...})`. EU é a pessoinha que o público escolheu. */
import * as T from './three.module.min.js';

export const PELES = ['#f6cfae', '#e3ad83', '#bd7f54', '#8d5535', '#5f3722'];
export const CABS = ['#1c1113', '#4b2a1a', '#8f5c2c', '#dcb46b', '#bcb5bb'];
export const BLUSAS = ['#ffd24a', '#ff5fa8', '#19c29d', '#ff8a3d', '#c9a2ff'];
export const TIPOS = ['curto', 'cacheado', 'longo', 'coque', 'crespo', 'boné'];
export const EU = { pele: 2, tipo: 1, cab: 1, blusa: 0, calca: '#33093a' };

const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, acaso = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const junta = L => { const g = new T.BufferGeometry(), P = [], N = []; L.forEach(x => { const q = x.index ? x.toNonIndexed() : x; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); }); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g; };
const bola = (r, x = 0, y = 0, z = 0, a = 12, b = 9) => new T.SphereGeometry(r, a, b).translate(x, y, z);
const osso = (r, l) => new T.CapsuleGeometry(r, l, 4, 9).translate(0, -l / 2, 0);

/* geometria: origem de cada peça na junta que gira */
const corpo = new T.LatheGeometry([[0, .33], [.15, .335], [.185, .37], [.18, .5], [.155, .68], [.12, .8], [.06, .85], [0, .86]].map(p => new T.Vector2(...p)), 16);
const cabeca = new T.SphereGeometry(.25, 20, 15).scale(1, .96, .96), RC = .262;
const calota = (ang = .5, incl = -.42) => new T.SphereGeometry(RC, 20, 12, 0, TAU, 0, Math.PI * ang).scale(1.02, 1, 1.02).rotateX(incl);
const cacho = (n, r, R, y0, frente) => { const L = []; for (let i = 0; i < n; i++) { const y = lerp(y0, 1, (i + .5) / n), a = i * 2.399963, h = Math.sqrt(1 - y * y), x = Math.cos(a) * h, z = Math.sin(a) * h; if (z > frente && y < .62) continue; L.push(bola(r, x * R, y * R, z * R, 8, 6)); } return L; };
const CAB = [
  junta([calota(.56, -.82), new T.SphereGeometry(.13, 12, 9).scale(1.35, .62, .8).rotateZ(-.3).translate(.05, .2, .12)]),
  junta([calota(.5), ...cacho(46, .088, .245, -.55, .25)]),
  junta([calota(.56, -.8), new T.CapsuleGeometry(.2, .26, 5, 14).scale(1.12, 1, .62).translate(0, -.15, -.12), new T.SphereGeometry(.13, 14, 10).scale(1.15, .72, .7).rotateZ(.62).translate(-.085, .165, .13), new T.SphereGeometry(.13, 14, 10).scale(1.2, .7, .7).rotateZ(-.62).translate(.1, .16, .125)]),
  junta([calota(.56, -.8), bola(.115, 0, .31, -.07, 14, 10), new T.SphereGeometry(.14, 12, 9).scale(1.3, .6, .8).rotateZ(.25).translate(-.05, .19, .13)]),
  junta([calota(.5), ...cacho(60, .12, .29, -.35, .12)]),
  junta([calota(.5, -.12), new T.CylinderGeometry(.17, .17, .025, 18).scale(1, 1, 1).translate(0, .035, .21)]),
];
const rosto = junta([bola(.03, -.088, .012, .222, 8, 6), bola(.03, .088, .012, .222, 8, 6), new T.TorusGeometry(.062, .0125, 5, 12, Math.PI).rotateZ(Math.PI).translate(0, -.062, .226).rotateX(.02)]);
const bochecha = junta([bola(.04, -.15, -.055, .185, 8, 6), bola(.04, .15, -.055, .185, 8, 6)]);
const G = { corpo, cabeca, rosto, bochecha, braco: osso(.05, .17), ante: osso(.043, .15), mao: bola(.053, 0, -.175, 0, 8, 6), coxa: osso(.07, .17), perna: osso(.058, .16), pe: new T.SphereGeometry(.075, 10, 7).scale(.95, .62, 1.45).translate(0, -.2, .035) };

/* poses: devolvem os ângulos das juntas. a = [girar para a frente, abrir, cotovelo], l = [coxa, joelho] */
const s = Math.sin, c = Math.cos, mx = Math.max, neutro = () => ({ aE: [0, .16, .12], aD: [0, .16, .12], lE: [0, 0], lD: [0, 0], y: 0, incl: 0, cab: 0, vira: 0, gira: 0 });
const POSES = {
  parado: (t, f) => ({ ...neutro(), y: s(t * 2 + f) * .008, vira: s(t * .6 + f) * .35, cab: s(t * .9 + f) * .05, aE: [s(t + f) * .06, .16, .2], aD: [-s(t + f) * .06, .16, .2] }),
  anda: (t, f) => { const p = t * 7 + f, q = s(p); return { ...neutro(), aE: [q * .7, .14, .5], aD: [-q * .7, .14, .5], lE: [-q * .68, mx(0, c(p)) * .9], lD: [q * .68, mx(0, -c(p)) * .9], y: Math.abs(c(p)) * .035, incl: .06, gira: q * .06 }; },
  corre: (t, f) => { const p = t * 8.2 + f, q = s(p); return { ...neutro(), aE: [q * 1.05, .16, 1.5], aD: [-q * 1.05, .16, 1.5], lE: [-q * .95 - .1, .35 + mx(0, c(p)) * 1.3], lD: [q * .95 - .1, .35 + mx(0, -c(p)) * 1.3], y: Math.abs(c(p)) * .09, incl: .17, gira: q * .1 }; },
  /* subir um degrau: um joelho alto, o outro empurra */
  degrau: () => ({ ...neutro(), aE: [.45, .16, .6], aD: [-.75, .16, .8], lE: [-1.12, 1.2], lD: [.22, .12], incl: .13, cab: .06 }),
  acena: (t, f) => ({ ...neutro(), aD: [-.2, 2.55 + s(t * 7 + f) * .28, .35], y: Math.abs(s(t * 3.5 + f)) * .02, cab: s(t * 1.7 + f) * .06, vira: .12 }),
  espreguica: (t, f) => { const k = .5 + .5 * s(t * 1.1 + f); return { ...neutro(), aE: [-.15, lerp(1.9, 2.75, k), .5 - k * .4], aD: [-.15, lerp(1.9, 2.75, k), .5 - k * .4], y: k * .03, incl: -.06 - k * .07, cab: -.18 * k }; },
  festa: (t, f) => { const k = Math.abs(s(t * 4.4 + f)); return { ...neutro(), aE: [-.1, 2.5 + s(t * 9 + f) * .2, .3], aD: [-.1, 2.5 - s(t * 9 + f) * .2, .3], lE: [-.35 * k, .6 * k], lD: [-.12 * k, .35 * k], y: k * .2, gira: s(t * 2.2 + f) * .25 }; },
  danca: (t, f) => { const q = s(t * 5 + f); return { ...neutro(), aE: [-.9 - q * .4, .5, 1.3], aD: [-.9 + q * .4, .5, 1.3], lE: [-.2 - q * .25, .3 + q * .2], lD: [-.2 + q * .25, .3 - q * .2], y: Math.abs(q) * .04, gira: q * .3, cab: q * .08 }; },
  senta: (t, f) => ({ ...neutro(), lE: [-1.5, 1.42], lD: [-1.5, 1.5], aE: [-.62, .14, .75], aD: [-.62, .14, .75], cab: s(t * 1.2 + f) * .05, vira: s(t * .7 + f) * .4, y: s(t * 2 + f) * .006 }),
  digita: (t, f) => ({ ...neutro(), lE: [-1.5, 1.45], lD: [-1.5, 1.45], aE: [-.75, .08, .72 + s(t * 15 + f) * .1], aD: [-.75, .08, .72 + s(t * 15 + f + 2) * .1], cab: .1 + s(t * 1.1 + f) * .03, incl: .04 }),
  come: (t, f) => { const k = mx(0, s(t * 1.7 + f)); return { ...neutro(), lE: [-1.5, 1.45], lD: [-1.5, 1.45], aE: [-.55, .14, .9], aD: [-.75 - k * .5, .1, .8 + k * 1.15], cab: .06 + k * .08, vira: s(t * .8 + f) * .3 }; },
  ri: (t, f) => ({ ...neutro(), lE: [-1.5, 1.42], lD: [-1.5, 1.5], aE: [-.5, .3, 1], aD: [-.95, .35 + s(t * 6 + f) * .1, 1.1], cab: -.12 + s(t * 9 + f) * .035, vira: s(t * .9 + f) * .5, y: Math.abs(s(t * 9 + f)) * .012 }),
  cozinha: (t, f) => ({ ...neutro(), aE: [-.75, .25, .7], aD: [-1.05 + s(t * 5 + f) * .12, .05 + c(t * 5 + f) * .14, .55], cab: .16, vira: s(t * .7 + f) * .25 }),
  celular: (t, f) => ({ ...neutro(), aE: [-.5, .1, 1.1], aD: [-.78, .02, 1.12 + s(t * 6 + f) * .05], cab: .2 + s(t * .9 + f) * .05, y: s(t * 2 + f) * .006 }),
  celSenta: (t, f) => ({ ...neutro(), lE: [-1.5, 1.45], lD: [-1.5, 1.45], aE: [-.5, .1, 1], aD: [-.8, .02, 1.05 + s(t * 6 + f) * .05], cab: .16 + s(t * .8 + f) * .05 }),
  mostra: (t, f) => ({ ...neutro(), aD: [-1.25 + s(t * 2 + f) * .08, .1, .25], aE: [-.3, .3, .8], vira: s(t * .8 + f) * .15, cab: s(t * 1.5 + f) * .05 }),
  conversa: (t, f) => ({ ...neutro(), aE: [-.5 + s(t * 2.3 + f) * .25, .3, 1.05], aD: [-.5 - s(t * 2.9 + f) * .3, .3, 1.05], cab: s(t * 2.1 + f) * .06, vira: s(t * .8 + f) * .12 }),
  abraca: (t, f) => ({ ...neutro(), aE: [-1.3, .3, .35], aD: [-1.3, .3, .35], cab: .1, incl: .08 + s(t * 1.5 + f) * .02 }),
  leva: (t, f) => ({ ...POSES.anda(t, f), aE: [-1.2, .1, .45], aD: [-1.2, .1, .45] }),
  dorme: () => ({ ...neutro(), aE: [-.25, .12, .5], aD: [0, .1, .1], cab: 0 }),
  segura: (t, f) => ({ ...neutro(), aD: [-.35, 1.9 + s(t * 2 + f) * .2, .3], y: Math.abs(s(t * 3 + f)) * .03, cab: -.22, vira: s(t + f) * .2 }),
};
const NJ = (a, b, k) => { const m = (x, y) => Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], k)) : lerp(x, y, k), r = {}; for (const q in a) r[q] = m(a[q], b[q]); return r; };

const B = new T.Matrix4(), J1 = new T.Matrix4(), J2 = new T.Matrix4(), H = new T.Matrix4(), E1 = new T.Euler(), Q1 = new T.Quaternion(), V1 = new T.Vector3(), V2 = new T.Vector3(1, 1, 1), cc = new T.Color(), cz = new T.Color(), dg = new T.Matrix4();
const junta3 = (m, x, y, z, rx, ry, rz, e = 1) => { E1.set(rx, ry, rz); Q1.setFromEuler(E1); V1.set(x, y, z); V2.setScalar(e); return m.compose(V1, Q1, V2); };
const CINZA = new T.Color('#8f7f97'), DUPLA = new Set(['braco', 'ante', 'mao', 'coxa', 'perna', 'pe']), zero = new T.Matrix4().makeScale(1e-5, 1e-5, 1e-5);

export class Povo {
  constructor(g, n, { sombra = false } = {}) {
    this.n = n; this.m = {}; const mat = r => new T.MeshStandardMaterial({ roughness: r, metalness: 0 });
    const novo = (nome, geo, q, r = .62) => { const x = new T.InstancedMesh(geo, mat(r), q); x.frustumCulled = false; x.castShadow = sombra; for (let i = 0; i < q; i++) { x.setColorAt(i, CINZA); x.setMatrixAt(i, zero); } g.add(x); this.m[nome] = x; };
    novo('corpo', G.corpo, n); novo('cabeca', G.cabeca, n, .55); novo('rosto', G.rosto, n); novo('bochecha', G.bochecha, n); CAB.forEach((q, i) => novo('cab' + i, q, n, .75));
    novo('braco', G.braco, n * 2); novo('ante', G.ante, n * 2); novo('mao', G.mao, n * 2); novo('coxa', G.coxa, n * 2); novo('perna', G.perna, n * 2); novo('pe', G.pe, n * 2);
    this.m.rosto.castShadow = this.m.bochecha.castShadow = false; this.vi = []; this.est = [];
  }
  /* aparência: `quem` = objeto como EU, ou um número (pessoa sorteada, sempre a mesma) */
  static alguem(i, blusa) { const v = acaso(i * 3 + 1); return { pele: Math.floor(acaso(i * 7 + 2) * 5), tipo: [0, 1, 2, 3, 4, 0, 2, 1, 5][Math.floor(v * 9)], cab: acaso(i * 5 + 4) > .82 ? 4 : Math.floor(acaso(i * 11 + 3) * 3.4), blusa: blusa ?? BLUSAS[Math.floor(acaso(i * 13 + 5) * 5)], calca: ['#33093a', '#4a5a8c', '#2b2233', '#7a4a3a'][Math.floor(acaso(i * 17) * 4)] }; }
  pinta(i, quem, vida = 1) {
    const cor = (h, k = 1) => { cc.set(h); if (vida < 1) { const l = cc.r * .3 + cc.g * .55 + cc.b * .15; cz.setRGB(l, l, l).lerp(CINZA, .55); cc.lerp(cz, (1 - vida) * k); } return cc; }, m = this.m, o = quem, bl = typeof o.blusa === 'number' ? BLUSAS[o.blusa] : o.blusa;
    m.corpo.setColorAt(i, cor(bl)); m.cabeca.setColorAt(i, cor(PELES[o.pele], .75)); m.rosto.setColorAt(i, cor('#2a1016')); m.bochecha.setColorAt(i, cc.set(PELES[o.pele]).lerp(cz.set('#ff5f7a'), .34 * vida)); m['cab' + o.tipo].setColorAt(i, cor(o.tipo === 5 ? '#a3169d' : CABS[o.cab]));
    for (const q of [i * 2, i * 2 + 1]) { m.braco.setColorAt(q, cor(bl)); m.ante.setColorAt(q, cor(PELES[o.pele], .75)); m.mao.setColorAt(q, cc); m.coxa.setColorAt(q, cor(o.calca)); m.perna.setColorAt(q, cc); m.pe.setColorAt(q, cor(o.pes || '#fff')); }
    for (const k in m) m[k].instanceColor.needsUpdate = true; this.vi[i] = o;
  }
  /* pose: nome, ou [de, para, quanto, relógio da segunda] para misturar duas */
  poe(i, { x = 0, y = 0, z = 0, ry = 0, s: e = 1, pose = 'parado', t = 0, f = i * 1.7, deita = 0, crianca = 0 }) {
    const m = this.m, o = this.vi[i]; if (e < .002) { for (const k in m) { if (DUPLA.has(k)) { m[k].setMatrixAt(i * 2, zero); m[k].setMatrixAt(i * 2 + 1, zero); } else m[k].setMatrixAt(i, zero); } return; }
    const j = Array.isArray(pose) ? NJ(POSES[pose[0]](t, f), POSES[pose[1]](pose[3] ?? t, f), pose[2]) : POSES[pose](t, f), cr = crianca ? .66 : 1; e *= cr;
    junta3(B, x, y + j.y * e, z, 0, ry + j.gira, 0, e); if (deita) B.multiply(junta3(J1, 0, 0, 0, -Math.PI / 2, 0, 0)); if (j.incl) B.multiply(junta3(J1, 0, 0, 0, j.incl, 0, 0));
    m.corpo.setMatrixAt(i, B); H.copy(B).multiply(junta3(J1, 0, 1.045, 0, j.cab, j.vira, 0, crianca ? 1.22 : 1)); m.cabeca.setMatrixAt(i, H); m.rosto.setMatrixAt(i, H); m.bochecha.setMatrixAt(i, H);
    for (let k = 0; k < 6; k++) m['cab' + k].setMatrixAt(i, o && o.tipo === k ? H : zero);
    [[-1, j.aE, j.lE], [1, j.aD, j.lD]].forEach(([l, a, p], q) => { const n = i * 2 + q;
      J1.copy(B).multiply(junta3(dg, l * .135, .765, 0, a[0], 0, l * a[1])); m.braco.setMatrixAt(n, J1); J1.multiply(junta3(dg, 0, -.18, 0, -a[2], 0, 0)); m.ante.setMatrixAt(n, J1); m.mao.setMatrixAt(n, J1); if (l > 0) { (this.pega ||= [])[i] = (this.pega[i] || new T.Vector3()).setFromMatrixPosition(J2.copy(J1).multiply(junta3(dg, 0, -.2, .03, 0, 0, 0))); }
      J1.copy(B).multiply(junta3(dg, l * .085, .4, 0, p[0], 0, 0)); m.coxa.setMatrixAt(n, J1); J1.multiply(junta3(dg, 0, -.18, 0, p[1], 0, 0)); m.perna.setMatrixAt(n, J1); m.pe.setMatrixAt(n, J1); });
  }
  pronto() { for (const k in this.m) this.m[k].instanceMatrix.needsUpdate = true; }
}
export { acaso, junta, junta3 };
