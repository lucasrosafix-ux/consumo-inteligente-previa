/* As cenas 3D. Cada cena é um grupo com `anda(P, t, alvo)`: P = estado interpolado do roteiro, t = segundos. */
import * as T from './three.module.min.js';
import { POTES, FOTOS } from './roteiro.js';
import { CARREIRA } from './conta.js';
import { Povo, EU } from './gente.js';
import { vida, avatar, bateria, cidade, trilha, mutirao, videos, catalogo as catalogo_, falta } from './vida.js';

const cor = h => new T.Color(h), C = { ouro: cor('#ffd24a'), rosa: cor('#ff5fa8'), verde: cor('#19c29d'), lilas: cor('#f0bff1'), laranja: cor('#ff8a3d'), branco: cor('#ffffff'), cinza: cor('#8d7b95'), mag: cor('#c23bbd'), roxo: cor('#5d1a60') };
const GER = [C.rosa, C.verde, C.lilas, C.laranja, C.branco], PAL = [C.rosa, C.verde, C.lilas, C.laranja, C.branco, C.mag];
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, suave = t => { t = lim(t); return t * t * (3 - 2 * t); };
const mola = t => { t = lim(t); return t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2); };
const acaso = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const TAU = Math.PI * 2;

/* ---------- peças ---------- */
const V2 = (x, y) => new T.Vector2(x, y);
const perfil = []; [[0, 0], [.4, 0], [.44, .05], [.42, .16], [.33, .42], [.24, .68], [.2, .8]].forEach(p => perfil.push(V2(...p)));
for (let i = 0; i <= 12; i++) { const a = -1.05 + i / 12 * (Math.PI / 2 + 1.05); perfil.push(V2(Math.max(.0001, Math.cos(a) * .29), 1.06 + Math.sin(a) * .29)); }
const gPeao = new T.LatheGeometry(perfil, 22);
const gMesa = new T.LatheGeometry([[0, 0], [.42, 0], [.42, .05], [.1, .1], [.1, .55], [.95, .58], [1, .63], [.95, .69], [0, .69]].map(p => V2(...p)), 32);
const gBanco = new T.LatheGeometry([[0, 0], [.27, 0], [.23, .3], [.32, .34], [.32, .4], [0, .4]].map(p => V2(...p)), 20);
const gMoeda = new T.CylinderGeometry(.2, .2, .07, 22), gSombra = new T.CircleGeometry(.62, 20).rotateX(-Math.PI / 2), gCaixa = new T.BoxGeometry(1, 1, 1);
const std = (o = {}) => new T.MeshStandardMaterial({ roughness: .52, metalness: 0, ...o });
const mSombra = new T.MeshBasicMaterial({ color: '#1a0220', transparent: true, opacity: .2, depthWrite: false });
const O = new T.Object3D(), cc = new T.Color();
function inst(g, geo, mat, n) { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; for (let i = 0; i < n; i++) { m.setColorAt(i, C.branco); poe(m, i, 0, 0, 0, 0); } g.add(m); return m; }
function poe(m, i, x, y, z, s = 1, ry = 0, sy = s, rx = 0, rz = 0) { if (m.povo) return m.poe(i, x, y, z, s, ry); O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.set(s || 1e-5, sy || 1e-5, s || 1e-5); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }
const pronto = (...m) => m.forEach(x => { if (x.povo) return x.povo.pronto(); x.instanceMatrix.needsUpdate = true; if (x.instanceColor) x.instanceColor.needsUpdate = true; });

/* pessoas com a mesma chamada dos antigos peões. eu = quais delas são a pessoinha escolhida; pose = nome ou função(i, t) */
function gentes(g, n, { eu = -1, pose = 'parado', sem = 0 } = {}) {
  const povo = new Povo(g, n), cor = [], vi = []; let ve = '', t = 0; const pinta = i => povo.pinta(i, i === eu ? EU : Povo.alguem(i + sem, cor[i]), vi[i] ?? 1);
  for (let i = 0; i < n; i++) pinta(i);
  return { povo, quadro(q) { t = q; const k = JSON.stringify(EU); if (eu >= 0 && k !== ve) { ve = k; pinta(eu); } }, setColorAt(i, c) { const h = '#' + c.getHexString(); if (cor[i] !== h && i !== eu) { cor[i] = h; pinta(i); } }, vida(i, k) { if (Math.abs((vi[i] ?? 1) - k) > .04 || ((k === 0 || k === 1) && vi[i] !== k)) { vi[i] = k; pinta(i); } }, poe(i, x, y, z, s, ry, p2, tt = t) { povo.poe(i, { x, y, z, s, ry, t: tt, f: i * 1.3, pose: p2 || (typeof pose === 'function' ? pose(i, t) : pose) }); } };
}

const carrega = new T.TextureLoader(), guarda = {};
export function textura(n) { if (guarda[n]) return guarda[n]; const t = carrega.load(`i/${n}.webp`, x => { x.userData.ok = 1; (x.userData.f || []).forEach(f => f(x)); }); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return guarda[n] = t; }
const quando = (t, f) => t.userData.ok ? f(t) : (t.userData.f ||= []).push(f);

/* pote recortado, sempre de frente para a câmera, com a altura em unidades da cena */
function pote(n, h) {
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: textura(n), transparent: true, alphaTest: .05, toneMapped: false }));
  m.geometry.translate(0, .5, 0); m.scale.set(h * .55, h, 1); quando(m.material.map, t => { const r = t.image.width / t.image.height, a = r > 1 ? h / r * 1.1 : h; m.scale.set(a * r, a, 1); }); return m;
}
const cantos = (() => { const f = {}; return r => { const k = r.toFixed(2); if (f[k]) return f[k]; const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 / r); const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(2, 2, c.width - 4, c.height - 4, 22); x.fill(); return f[k] = new T.CanvasTexture(c); }; })();
/* cartão com foto, cantos redondos e uma leve curva */
function cartao(n, w, h, curva = .06) {
  const g = new T.PlaneGeometry(w, h, 12, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w * 2; p.setZ(i, -x * x * w * curva); }
  return new T.Mesh(g, new T.MeshBasicMaterial({ map: textura(n), alphaMap: cantos(w / h), transparent: true, toneMapped: false }));
}
/* etiqueta de texto */
function etiqueta(txt, { fundo = '#fff', tinta = '#33093a', h = .5, peso = 800 } = {}) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), s = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthTest: false, toneMapped: false })); s.renderOrder = 9;
  s.escreve = t => { const F = `${peso} 64px Montserrat,system-ui,sans-serif`; x.font = F; const w = Math.ceil(x.measureText(t).width) + 72; c.width = w; c.height = 112; x.font = F; if (fundo) { x.fillStyle = fundo; x.beginPath(); x.roundRect(0, 0, w, 112, 56); x.fill(); } x.fillStyle = tinta; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillText(t, w / 2, 60); s.material.map?.dispose(); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; s.material.map = m; s.material.needsUpdate = true; s.r = w / 112; s.tam(1); };
  s.tam = k => { k = Math.max(k, 1e-5); s.scale.set(h * s.r * k, h * k, 1); }; s.txt = txt; s.escreve(txt); return s;
}
const olha = (m, cam, g) => { m.rotation.y = Math.atan2(cam.position.x - g.position.x - m.position.x, cam.position.z - g.position.z - m.position.z); };

/* ---------- capa: você no centro e a linha inteira em volta ---------- */
function hero() {
  const g = new T.Group(), p = gentes(g, 1, { eu: 0, pose: 'acena' }), s = inst(g, gSombra, mSombra, 1 + POTES.length), base = new T.Mesh(new T.CylinderGeometry(1.15, 1.25, .28, 48), std({ color: '#fff' })), L = POTES.map(n => { const m = pote(n, 1.75); g.add(m); return m; });
  base.position.y = .14; g.add(base);
  g.anda = (P, t, cam) => { p.quadro(t); poe(p, 0, 0, .28, 0, 1.75, Math.atan2(cam.position.x, cam.position.z) + Math.sin(t * .5) * .3); poe(s, 0, 0, .29, 0, 1.2); L.forEach((m, i) => { const a = i / L.length * TAU + t * .16, r = 3.15; m.position.set(Math.sin(a) * r, .25 + Math.sin(t * .9 + i * 1.7) * .13 + (i % 2) * .55, Math.cos(a) * r); olha(m, cam, g); poe(s, i + 1, m.position.x, 0, m.position.z, .9); }); pronto(p, s); };
  return g;
}

/* ---------- gente: um exemplo que vai colorindo quem está em volta ---------- */
function exemplo() {
  const g = new T.Group(), L = []; for (let q = -5; q <= 5; q++) for (let r = -5; r <= 5; r++) { const x = (q + r / 2) * 1.45, z = r * 1.26, d = Math.hypot(x, z); if (d < 6.4) L.push([x + (acaso(q * 9 + r) - .5) * .3, z + (acaso(q + r * 7) - .5) * .3, d]); }
  const n = L.length, ieu = L.findIndex(q => q[2] < .5), p = gentes(g, n, { eu: ieu }), s = inst(g, gSombra, mSombra, n), PO = ['danca', 'acena', 'conversa', 'festa', 'celular'];
  g.anda = (P, t, cam) => { p.quadro(t); const cam0 = Math.atan2(cam.position.x, cam.position.z); L.forEach(([x, z, d], i) => { const eu = d < .5, k = eu ? 1 : suave((P.onda || 0) * 9 - d * 1.1), h = eu ? 1.35 : .88 + acaso(i) * .24, pulo = 0, vira = eu ? cam0 + Math.sin(t * .6) * .25 : k > .5 && i % 3 ? Math.atan2(-x, -z) + (acaso(i) - .5) : cam0 + (acaso(i) - .5) * 1.6; if (!eu) p.vida(i, k); p.poe(i, x, pulo, z, h * 1.06, vira, eu ? 'acena' : k > .6 ? PO[i % 5] : 'parado'); poe(s, i, x, .01, z, h); }); pronto(p, s); };
  return g;
}

/* ---------- balcão: o dinheiro vai e não volta; depois volta ---------- */
function balcao() {
  const g = new T.Group(), loja = new T.Group(), parede = std({ color: '#9a8aa2' }), teto = std({ color: '#fff' }), listra = std({ color: '#7a6a84' });
  const c = new T.Mesh(gCaixa, parede); c.scale.set(2.5, 2.1, 1.7); c.position.y = 1.05; const porta = new T.Mesh(gCaixa, std({ color: '#33093a' })); porta.scale.set(.72, 1.25, .1); porta.position.set(-.55, .63, .86); const vit = new T.Mesh(gCaixa, std({ color: '#fff6da', emissive: '#ffd24a', emissiveIntensity: .25 })); vit.scale.set(.95, .8, .1); vit.position.set(.55, .95, .86);
  loja.add(c, porta, vit); for (let i = 0; i < 7; i++) { const b = new T.Mesh(gCaixa, i % 2 ? teto : listra); b.scale.set(.4, .1, 1.05); b.position.set(-1.2 + i * .4, 2.02, 1.02); b.rotation.x = .42; loja.add(b); }
  const placa = etiqueta('A loja de sempre', { h: .44 }), placa2 = etiqueta('Consumo inteligente', { h: .44, fundo: '#a3169d', tinta: '#fff' }); placa.position.set(0, 2.75, 0); placa2.position.set(0, 2.75, 0); loja.add(placa, placa2); loja.position.x = 2.3; loja.rotation.y = -.22; g.add(loja);
  const p = gentes(g, 5, { eu: 0, pose: i => i ? 'acena' : 'mostra', sem: 5 }), s = inst(g, gSombra, mSombra, 6), m = inst(g, gMoeda, std({ color: '#ffc21f', metalness: .25, roughness: .35 }), 34), it = inst(g, gCaixa, std(), 7), V = ['omega', 'ozon', 'golden'].map((n, i) => { const x = pote(n, 1.15); g.add(x); return x; });
  g.anda = (P, t, cam) => {
    p.quadro(t); const v = P.vira || 0; listra.color.copy(cc.set('#7a6a84').lerp(cor('#a3169d'), v)); parede.color.copy(cc.set('#9a8aa2').lerp(C.branco, v)); placa.tam(1 - suave(v * 2)); placa2.tam(suave(v * 2 - 1));
    poe(p, 0, -2.6, 0, 0, 1.5, 1.1); poe(s, 0, -2.6, .01, 0, 1.5); poe(s, 5, 2.3, .01, .1, 3.4);
    for (let i = 1; i < 5; i++) { const k = mola(v * 2 - .5 - i * .12), x = -4.1 - (i % 2) * .8 + i * .16, z = -1.8 + i * .95; poe(p, i, x, 0, z, .95 * k, .5); p.setColorAt(i, PAL[i]); poe(s, i, x, .01, z, .85 * k); }
    for (let i = 0; i < 16; i++) { const u = (t * .24 + i / 16) % 1, k = Math.sin(u * Math.PI); poe(m, i, lerp(-2.2, 1.7, u), 1.3 + k * 1.5, lerp(.2, .9, u), Math.min(1, k * 3) * (P.flui || 0), 0, undefined, Math.PI / 2, t * 3 + i); }
    for (let i = 0; i < 18; i++) { const u = (t * .24 + i / 18) % 1, k = Math.sin(u * Math.PI), de = i % 2; poe(m, 16 + i, de ? lerp(-4.2, -2.6, u) : lerp(1.7, -2.4, u), (de ? 1 : .8) + k * (de ? .9 : -.1) + .4, de ? lerp(-.8 + (i % 4), .2, u) : lerp(1.6, .9, u), Math.min(1, k * 3) * v, 0, undefined, Math.PI / 2, -t * 3 + i); }
    for (let i = 0; i < 7; i++) { const u = (t * .16 + i / 7) % 1, k = Math.sin(u * Math.PI); poe(it, i, lerp(1.6, -2, u), .3, lerp(1.3, .9, u), .42 * Math.min(1, k * 3) * (1 - v), t + i); it.setColorAt(i, PAL[i % 6]); }
    V.forEach((x, i) => { const u = (t * .12 + i / 3) % 1, k = Math.sin(u * Math.PI); x.position.set(lerp(1.7, -2.1, u), .05, lerp(1.7, 1.2, u)); x.visible = v > .02; x.material.opacity = Math.min(1, k * 4) * v; olha(x, cam, g); }); pronto(p, s, m, it);
  };
  return g;
}

/* ---------- fotos grandes do acervo ---------- */
function foto() {
  const g = new T.Group(), L = FOTOS.map((n, i) => { const retrato = n !== 'amigas', m = cartao(n, retrato ? 2.7 : 4.3, retrato ? 4.0 : 2.86, .05), a = cartao(n, 1, 1); a.visible = false; m.position.y = retrato ? 1.7 : 1.6; if (n === 'f-cansada') { m.geometry.dispose(); m.geometry = cartao(n, 3, 4, .05).geometry; } g.add(m); return m; });
  g.anda = (P, t) => L.forEach((m, i) => { const k = lim(1 - Math.abs((P.foto || 0) - i) * 1.6) ; m.visible = k > .01; m.material.opacity = k; m.rotation.set(Math.sin(t * .5) * .03, Math.sin(t * .37) * .07, 0); m.position.z = (k - 1) * 2; });
  return g;
}

/* ---------- a mesa que multiplica ---------- */
const R1 = 6.2, R2 = 12.2;
function planta() {
  const G = [[], [], [], [], []], M = [[0, 0]], F = [], a = i => Math.PI / 4 + i * Math.PI / 2, roda = (x, z, off, ger, r = 1.52) => { for (let k = 0; k < 4; k++) { const b = off + a(k); G[ger].push([x + Math.cos(b) * r, z + Math.sin(b) * r, b]); } };
  roda(0, 0, 0, 0); for (let i = 0; i < 4; i++) { const x = Math.cos(a(i)) * R1, z = Math.sin(a(i)) * R1; M.push([x, z]); F.push([G[0][i], [x, z], 1]); roda(x, z, a(i), 1); }
  for (let i = 0; i < 16; i++) { const j = Math.floor(i / 4), b = a(j) + (i % 4 - 1.5) * Math.PI / 8, x = Math.cos(b) * R2, z = Math.sin(b) * R2; M.push([x, z]); const c = G[1].slice(j * 4, j * 4 + 4).map(q => [q, Math.hypot(q[0] - x, q[1] - z)]).sort((p, q) => p[1] - q[1])[0][0]; F.push([c, [x, z], 2]); roda(x, z, b, 2, 1.42); }
  const esp = (n, r0, ger) => { for (let k = 0; k < n; k++) { const r = Math.sqrt(r0 * r0 + (k + .5) * 1.34), b = k * 2.399963; G[ger].push([Math.cos(b) * r, Math.sin(b) * r, b]); } return Math.sqrt(r0 * r0 + n * 1.34); }; const r4 = esp(256, 15.6, 3); esp(1024, r4 + .9, 4); return { G, M, F };
}
function mesa() {
  const g = new T.Group(), { G, M, F } = planta(), tudo = G.flatMap((L, n) => L.map((q, i) => ({ x: q[0], z: q[1], b: q[2], n, i, tot: L.length }))), N = tudo.length;
  const pv = gentes(g, 84, { pose: i => ['ri', 'senta', 'come', 'ri', 'celSenta'][i % 5], sem: 3 }), p = inst(g, gPeao, std(), N), s = inst(g, gSombra, mSombra, N + 1 + M.length), me = inst(g, gMesa, std(), M.length), ba = inst(g, gBanco, std(), 84), eu = gentes(g, 1, { eu: 0, pose: 'acena' }), mo = inst(g, gMoeda, std({ color: '#ffc21f', metalness: .25, roughness: .35 }), 84), pi = inst(g, gMoeda, std({ color: '#ffc21f', metalness: .25, roughness: .35 }), 60), fi = inst(g, gCaixa, std({ color: '#ffd24a', emissive: '#ffd24a', emissiveIntensity: .2 }), F.length);
  tudo.forEach((q, i) => (i < 84 ? pv : p).setColorAt(i, q.n ? GER[q.n] : [C.verde, C.rosa, C.laranja, C.lilas][i])); M.forEach((_, i) => me.setColorAt(i, i ? C.branco : cor('#fff3cf'))); const nomes = [0, 1, 2, 3].map(i => { const j = [2, 3, 1, 0][i], e = etiqueta('?', { h: .3, fundo: '#ffd24a' }); e.position.set(G[0][j][0] * 1.08, 1.66, G[0][j][1] * 1.08); g.add(e); return e; }); g.nomes = nomes;
  let ult = '';
  g.anda = (P, t, cam) => {
    pv.quadro(t); eu.quadro(t);
    const gg = P.g || 0, vz = P.vaz || 0, chave = [gg, vz, P.w].map(v => v.toFixed(3)).join(), muda = chave !== ult || gg < 3.01; ult = chave;
    const lim1 = gg > 3 ? N : 84;
    if (muda) { tudo.forEach((q, i) => { const k = mola((gg - q.n - (q.n && q.n < 3 ? .28 : 0)) * (q.n && q.n < 3 ? 2.3 : 1.7) - q.i / q.tot * .6), fora = q.n > 0 || q.i === 3 ? suave((vz - acaso(i + 3)) * 8) : 0, z = k * (1 - fora), h = q.n < 3 ? (q.n ? .84 : .95) : .78, pulo = z > .9 && q.n < 3 ? Math.max(0, Math.sin(t * 2.1 + i * 1.3)) * .06 : 0; if (i < 84) { poe(pv, i, q.x, (q.n ? -.04 : .02) * z + pulo * .5, q.z, h * z * (q.n ? lerp(1.15, 1.62, lim(gg - 1.4)) : 1.12), Math.atan2(-Math.cos(q.b), -Math.sin(q.b))); poe(p, i, 0, -9, 0, 0); } else poe(p, i, q.x, 0, q.z, h * z, -q.b); poe(s, i, q.x, .012, q.z, h * z); });
      for (let i = 0; i < 84; i++) { const q = tudo[i], k = q.n ? mola((gg - q.n) * 2.6 - q.i / q.tot * .5) : 1; poe(ba, i, q.x, 0, q.z, k, 0); }
      M.forEach(([x, z], i) => { const n = i === 0 ? 0 : i < 5 ? 1 : 2, k = n ? mola((gg - n) * 2.8 - (i % 4) * .1) : 1; poe(me, i, x, 0, z, k * (n === 2 ? .92 : 1)); poe(s, N + 1 + i, x, .011, z, k * 2.1); });
      F.forEach(([a, b, n], i) => { const k = suave((gg - n) * 2.4), dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz); O.position.set(a[0] + dx * k / 2, .03, a[1] + dz * k / 2); O.rotation.set(0, -Math.atan2(dz, dx), 0); O.scale.set(Math.max(1e-4, d * k), .035 * Math.min(1, k * 9) + 1e-5, .09 * Math.min(1, k * 9) + 1e-5); O.updateMatrix(); fi.setMatrixAt(i, O.matrix); }); }
    poe(eu, 0, 0, 0, 2.15, 1.3, Math.atan2(cam.position.x, cam.position.z - 2.15)); poe(s, N, 0, .012, 2.15, 1.2);
    const nm = P.moeda || 0; for (let i = 0; i < 84; i++) { const q = tudo[i], u = (t * (.34 - q.n * .05) + acaso(i)) % 1, k = Math.sin(u * Math.PI), on = suave((nm - q.n) * 3) * suave((gg - q.n) * 3); poe(mo, i, lerp(q.x, 0, u), .95 + k * (1.1 + q.n * 1.3), lerp(q.z, 0, u), on * Math.min(1, k * 3) * (1 + q.n * .28), 0, undefined, Math.PI / 2, t * 3 + i); }
    const pp = (P.pilha || 0) * 60, grande = 1 + Math.max(0, gg - 1) * .55; for (let i = 0; i < 60; i++) { const col = i % 5, y = Math.floor(i / 5), k = lim(pp - i), an = col * TAU / 4, r = col === 4 ? 0 : .42; poe(pi, i, Math.cos(an) * r * grande, .73 + y * .075 * grande, Math.sin(an) * r * grande, k * .95 * grande); }
    nomes.forEach((e, i) => e.tam(suave(P.nomes || 0)));
    p.count = gg > 3 ? N : 84; pronto(p, pv, s, me, ba, eu, mo, pi, fi);
  };
  return g;
}

/* ---------- mesas de 3 ao lado de mesas de 4 ---------- */
function compara() {
  const g = new T.Group(), P_ = [], M_ = []; [[3, -5.1], [4, 5.1]].forEach(([k, ox]) => { const e = .36, a0 = -Math.PI / 2; const roda = (x, z, off, n) => { for (let i = 0; i < k; i++) { const b = off + i / k * TAU; P_.push([ox + (x + Math.cos(b) * 1.5) * e, (z + Math.sin(b) * 1.5) * e, n, k]); } }; M_.push([ox, 0, k]); roda(0, 0, a0, 0); for (let i = 0; i < k; i++) { const b = a0 + i / k * TAU, x = Math.cos(b) * 5.6, z = Math.sin(b) * 5.6; M_.push([ox + x * e, z * e, k]); roda(x, z, b, 1); for (let j = 0; j < k; j++) { const c = a0 + ((i * k + j) - (k - 1) / 2) / (k * k) * TAU, X = Math.cos(c) * 11, Z = Math.sin(c) * 11; M_.push([ox + X * e, Z * e, k]); roda(X, Z, c, 2); } } });
  const n = P_.length, p = gentes(g, n, { pose: i => ['danca', 'acena', 'conversa', 'festa'][i % 4] }), s = inst(g, gSombra, mSombra, n), m = inst(g, gMesa, std(), M_.length); P_.forEach((q, i) => p.setColorAt(i, GER[q[2]])); const a = etiqueta('R$ 475', { h: 1.05 }), b = etiqueta('R$ 1.000', { h: 1.35, fundo: '#ffd24a' }), a2 = etiqueta('3 cadeiras', { h: .62, fundo: '', tinta: '#ffffff' }), b2 = etiqueta('4 cadeiras', { h: .62, fundo: '', tinta: '#ffffff' }); a.position.set(-5.1, 1.2, -4.9); b.position.set(5.1, 1.2, -4.9); a2.position.set(-5.1, 0, 5.2); b2.position.set(5.1, 0, 5.2); g.add(a, b, a2, b2);
  g.arruma = r => { g.rotation.y = r ? -Math.PI / 2 : 0; a2.visible = b2.visible = !r; a.position.set(r ? -5.1 : -5.1, r ? 2.2 : 1.2, r ? 0 : -4.9); b.position.set(5.1, r ? 2.4 : 1.2, r ? 0 : -4.9); };
  g.anda = (P, t, cam) => { p.quadro(t); const v = Math.atan2(cam.position.x, cam.position.z) - g.rotation.y; P_.forEach((q, i) => { poe(p, i, q[0], .02, q[1], .42, v); poe(s, i, q[0], .01, q[1], .36); }); M_.forEach((q, i) => poe(m, i, q[0], 0, q[1], .36)); b.tam(1 + Math.sin(t * 3) * .03); pronto(p, s, m); };
  return g;
}

/* ---------- uma pessoa ---------- */
function pessoa() {
  const g = new T.Group(), p = gentes(g, 1, { pose: 'festa', sem: 14 }), s = inst(g, gSombra, mSombra, 5), L = [['polivit', -1.35, 1.35], ['ozon', 0, 1.6], ['creme', 1.35, .95]].map(([n, x, h]) => { const m = pote(n, h); m.position.set(x, 0, 1.25); g.add(m); return m; }); p.setColorAt(0, C.rosa); const a = etiqueta('leva R$ 200', { h: .46 }), b = etiqueta('paga R$ 150', { h: .56, fundo: '#ffd24a' }); a.position.set(-1.55, 2.35, .3); b.position.set(1.55, 2.55, .3); g.add(a, b);
  g.anda = (P, t, cam) => { p.quadro(t); poe(p, 0, 0, 0, 0, 1.75, 0); poe(s, 0, 0, .01, 0, 1.6); L.forEach((m, i) => { olha(m, cam, g); poe(s, i + 1, m.position.x, .01, 1.25, .9); }); a.position.y = 2.35 + Math.sin(t) * .05; b.position.y = 2.6 + Math.sin(t + 1) * .05; pronto(p, s); };
  return g;
}

/* ---------- degraus: saúde e patamares ---------- */
function degraus() {
  const g = new T.Group(), n = 9, K = ['#d08a4e', '#c9ced8', '#ffd24a', '#ff4f7d', '#8fe3ff', '#6fc3ff', '#4d9bff', '#5b4a78', '#1f1330'], b = inst(g, gCaixa, std(), n), p = gentes(g, n, { eu: 0, sem: 110 }), s = inst(g, gSombra, mSombra, 2), E = CARREIRA.map(([q], i) => { const e = etiqueta(q, { h: .32 }); e.position.set(i * 1.5, 0, 1.15); g.add(e); return e; }), LV = ['dormir melhor', 'mais água', 'uma caminhada', 'um tempo seu', 'mais risada'].map((q, i) => { const e = etiqueta(q, { h: .36, peso: 700 }); g.add(e); return e; }), nu = inst(g, new T.SphereGeometry(1, 18, 14), std({ transparent: true, opacity: .93 }), 14);
  g.anda = (P, t, cam) => { p.quadro(t); const lv = P.leve || 0, alt = i => lerp(.55 + i * .52, .3 + i * .42, lv), rel = t % 13.4, sobe = lerp(P.sobe || 0, rel < 10.4 ? Math.min(4, Math.floor(rel / 2.6) + lim((rel % 2.6 - 1.1) / 1.5)) : 4, lv); for (let i = 0; i < n; i++) { const h = alt(i), viz = suave((i - (P.sobe || 0) + 2.7 + (1 - (P.nome || 0)) * 9) * 2.2) * (i > 4 ? 1 - lv : 1) * lerp(1, suave((i - (P.sobe || 0) + 1.75) * 3), P.nome || 0); O.position.set(i * 1.5, h / 2, 0); O.rotation.set(0, 0, 0); const gr = lerp(h, .5, P.nome || 0); O.position.y = lerp(h * viz / 2, h - gr / 2 - (1 - viz) * .6, P.nome || 0); O.scale.set(1.42 * viz + 1e-5, gr * viz + 1e-5, 1.7 * viz + 1e-5); O.updateMatrix(); b.setMatrixAt(i, O.matrix); cc.set(K[i] || '#fff').lerp(lv > 0 ? (i <= sobe + .3 ? [C.ouro, C.verde, C.rosa, C.laranja, C.lilas][i % 5] : C.lilas) : C.branco, 1 - (P.nome || 0)); b.setColorAt(i, cc); }
    const k = sobe, i = Math.floor(k), f = k - i, pisa = suave((f - .3) / .34), y = lerp(alt(i), alt(Math.min(n - 1, i + 1)), pisa) + Math.sin(pisa * Math.PI) * .07, some = lv > .5 ? (rel > 13 ? suave((13.4 - rel) / .4) : suave(rel / .35)) : 1; { const m = Math.min(suave(f / .14), suave((1 - f) / .14)), alto = suave((f - .2) / .12) * (1 - suave((f - .56) / .14)), de = Math.atan2(cam.position.x - k * 1.5, cam.position.z), pose = m < .001 ? 'festa' : m < .999 ? ['festa', 'anda', m, k * 1.5 * .78] : alto > .001 ? ['anda', 'degrau', alto] : 'anda'; p.poe(0, k * 1.5, y, 0, lerp(1.2, 1.45, lv) * some, de + (Math.PI / 2 - de) * m, pose, m >= .999 ? k * 1.5 * .78 : undefined); } poe(s, 0, k * 1.5, alt(Math.round(k)) + .012, 0, some); for (let j = 0; j < n - 1; j++) { const a = (P.nome || 0) * suave((k - j - .75) * 4) * suave((j - k + 1.7) * 3); p.poe(j + 1, j * 1.5, alt(j), -.15, 1.02 * mola(a), .35, ['festa', 'acena', 'danca'][j % 3]); } LV.forEach((e, j) => { const on = lv * suave((k - j + .25) * 5) * (j === Math.round(k) ? 1 : 0); e.position.set(j * 1.5, alt(j) + 2.42, .2); e.tam(mola(on) * some); });
    E.forEach((e, j) => { e.position.y = .1 + j * .52; e.position.z = .95; e.tam(suave(P.nome || 0) * suave((j - (P.sobe || 0) + 2.4) * 2.2) * suave((j - (P.sobe || 0) + .8) * 4) * suave(((P.sobe || 0) - j + 1.6) * 3)); }); for (let j = 0; j < 14; j++) { const c = P.nuvem || 0; poe(nu, j, 5.4 + acaso(j) * 6 + Math.sin(t * .3 + j) * .2, 3.3 + acaso(j + 20) * 1.7, -1.4 + acaso(j + 40) * 3.4, (.55 + acaso(j + 9) * .7) * c); } pronto(b, p, s, nu); };
  return g;
}

/* ---------- equilíbrio das linhas ---------- */
function equil() {
  const g = new T.Group(), prato = new T.Group(), base = new T.Mesh(new T.ConeGeometry(.95, 1.35, 40), std({ color: '#ffd24a' })), d = new T.Mesh(new T.CylinderGeometry(3, 3, .2, 56), std({ color: '#fff' })); base.position.y = .67; prato.position.y = 1.42; prato.add(d); g.add(base, prato); const p = gentes(prato, 12, { pose: i => ['acena', 'danca', 'festa'][i % 3], sem: 8 }), s = inst(g, gSombra, mSombra, 1), B = [0, 1, 2, 3].map(i => i * Math.PI / 2 + Math.PI / 4);
  g.anda = (P, t) => { p.quadro(t); const k = suave(P.bal || 0); prato.rotation.z = lerp(-.3 + Math.sin(t * 1.6) * .025, Math.sin(t * 1.1) * .02, k); prato.rotation.x = Math.sin(t * .9) * .015; for (let i = 0; i < 12; i++) { const l = i % 4, n = Math.floor(i / 4), de = i < 9 ? [1.55 + (i % 3) * .55 - .2, (Math.floor(i / 3) - 1) * .8] : [Math.cos(B[i - 8]) * 1.6 - .6, Math.sin(B[i - 8]) * 1.6], a = B[l] + (n - 1) * .34, r = n === 1 ? 2.35 : 1.75; poe(p, i, lerp(de[0], Math.cos(a) * r, k), .1 + Math.sin(k * Math.PI) * .6, lerp(de[1], Math.sin(a) * r, k), .72); p.setColorAt(i, i < 9 && k < .5 ? C.rosa : PAL[l]); } poe(s, 0, 0, .01, 0, 4); pronto(p, s); };
  return g;
}

/* ---------- mural com o material de verdade do portal ---------- */
function mural() {
  const g = new T.Group(), R = 5, W = 1.7, H = 2.12, pos = [], uv = [], idx = []; for (let i = 0; i < 64; i++) { const c = i % 16, l = Math.floor(i / 16), a = c / 16 * TAU + (l % 2) * TAU / 32, y = (l - 1.5) * 2.3, u = i % 8, v = Math.floor(i / 8), seg = 3; for (let q = 0; q <= seg; q++) { const an = a + (q / seg - .5) * (W / R); pos.push(Math.sin(an) * R, y - H / 2, Math.cos(an) * R, Math.sin(an) * R, y + H / 2, Math.cos(an) * R); const uu = (u + .012 + q / seg * .976) / 8; uv.push(uu, 1 - (v + .985) / 8, uu, 1 - (v + .015) / 8); if (q < seg) { const b = i * (seg + 1) * 2 + q * 2; idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } } }
  const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); ge.setIndex(idx); const m = new T.Mesh(ge, new T.MeshBasicMaterial({ map: textura('mural'), side: T.DoubleSide, toneMapped: false })); g.add(m); g.anda = (P, t) => { m.rotation.y = t * .11; }; return g;
}

/* ---------- duelo ---------- */
function duelo() {
  const g = new T.Group(), p = gentes(g, 2, { eu: 0, pose: 'danca', sem: 21 }), s = inst(g, gSombra, mSombra, 2), vs = etiqueta('1 contra 1', { h: .5, fundo: '#ffd24a' }), q = inst(g, new T.BoxGeometry(.62, .8, .06), std(), 10); vs.position.set(0, 2.95, 0); g.add(vs); p.setColorAt(1, C.verde); const Q = [0, 1, 2, 3, 4].map(i => { const e = etiqueta(String(i + 1), { h: .42, fundo: '' }); g.add(e); return e; });
  g.anda = (P, t) => { p.quadro(t); const c = t * .75 % 7; [-1, 1].forEach((l, i) => { p.poe(i, l * 2.55, 0, .3, 1.6, -l * .85, (Math.floor(c) + i) % 3 === 1 && c < 5 ? 'festa' : 'danca'); poe(s, i, l * 2.55, .01, .3, 1.5); }); for (let i = 0; i < 5; i++) { const k = suave(c - i), y = 2.05 - Math.abs(i - 2) * .12 + Math.sin(t * 1.5 + i) * .05; poe(q, i, (i - 2) * .76, y, .2, 1, k * Math.PI); q.setColorAt(i, k > .5 ? (i % 3 === 1 ? C.verde : C.ouro) : C.branco); poe(q, 5 + i, 0, -9, 0, 0); Q[i].position.set((i - 2) * .76, y, .3); } vs.tam(1 + Math.sin(t * 3) * .04); pronto(p, s, q); };
  return g;
}

/* ---------- sistema novo: celular e avisos ---------- */
function sistema() {
  const g = new T.Group(), sh = new T.Shape(), w = 1.72, h = 3.5, r = .26; sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0); sh.lineTo(w / 2, h / 2 - r); sh.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2); sh.lineTo(-w / 2 + r, h / 2); sh.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI); sh.lineTo(-w / 2, -h / 2 + r); sh.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5);
  const q = new T.Group(), corpo = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .16, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 4, curveSegments: 14 }), std({ color: '#1b0820', roughness: .3 })); corpo.position.z = -.16; const c = document.createElement('canvas'); c.width = 516; c.height = 1050; const x = c.getContext('2d'), tela = new T.CanvasTexture(c); tela.colorSpace = T.SRGBColorSpace; tela.anisotropy = 4;
  const desenha = () => { const F = (p, s) => `${p} ${s}px Montserrat,system-ui,sans-serif`, cx = (X, Y, W, H, R, co) => { x.fillStyle = co; x.beginPath(); x.roundRect(X, Y, W, H, R); x.fill(); }; cx(0, 0, 516, 1050, 70, '#f8effa'); cx(0, 0, 516, 330, 70, '#a3169d'); x.fillStyle = '#a3169d'; x.fillRect(0, 200, 516, 130); x.fillStyle = '#fff'; x.font = F(700, 32); x.fillText('Bom dia!', 44, 118); x.font = F(800, 44); x.fillText('Sua equipe hoje', 44, 176); cx(36, 216, 212, 170, 32, '#fff'); cx(268, 216, 212, 170, 32, '#ffd24a'); x.fillStyle = '#33093a'; x.font = F(800, 62); x.fillText('20', 62, 300); x.fillText('4', 294, 300); x.font = F(600, 26); x.fillText('ativos no mês', 62, 350); x.fillText('para chamar', 294, 350); x.font = F(800, 32); x.fillText('Quem precisa de você', 40, 456); ['#ff5fa8', '#19c29d', '#ff8a3d', '#a3169d'].forEach((k, i) => { cx(36, 484 + i * 128, 444, 110, 30, '#fff'); x.fillStyle = k; x.beginPath(); x.arc(96, 539 + i * 128, 34, 0, 7); x.fill(); cx(150, 516 + i * 128, 190 - i * 18, 18, 9, '#33093a'); cx(150, 548 + i * 128, 130, 14, 7, '#d9c4de'); cx(366, 516 + i * 128, 92, 46, 23, k); }); tela.needsUpdate = true; }; let trilho = -1; const desenha2 = () => { const F = (p, s) => `${p} ${s}px Montserrat,system-ui,sans-serif`, cx = (X, Y, W, H, R, co) => { x.fillStyle = co; x.beginPath(); x.roundRect(X, Y, W, H, R); x.fill(); }, tx = (t, X, Y, f, co = '#33093a') => { x.font = f; x.fillStyle = co; x.fillText(t, X, Y); }; cx(0, 0, 516, 1050, 70, '#f8effa'); cx(0, 0, 516, 400, 70, '#a3169d'); x.fillStyle = '#a3169d'; x.fillRect(0, 300, 516, 100); tx('Meus primeiros', 42, 104, F(700, 32), '#fff'); tx('R$ 1.000', 42, 160, F(800, 52), '#fff'); tx('R$ 586', 42, 262, F(800, 84), '#ffd24a'); cx(42, 296, 432, 26, 13, '#ffffff44'); cx(42, 296, 253, 26, 13, '#ffd24a'); tx('faltam R$ 414', 42, 364, F(700, 28), '#fff'); cx(36, 430, 444, 222, 34, '#fff'); tx('O próximo passo', 64, 482, F(700, 26), '#6d5673'); tx('Chamar quem está', 64, 528, F(800, 34)); tx('na hora de repor', 64, 570, F(800, 34)); cx(64, 590, 388, 44, 22, '#ffd24a'); tx('Mandar mensagem', 126, 622, F(800, 26)); tx('Clientes', 42, 712, F(800, 30)); tx('8 de 14', 372, 712, F(800, 30), '#a3169d'); for (let i = 0; i < 14; i++) cx(42 + (i % 7) * 63, 732 + Math.floor(i / 7) * 63, 52, 52, 26, i < 8 ? '#19c29d' : '#e6d3ea'); tx('Cadeiras', 42, 910, F(800, 30)); tx('2 de 4', 384, 910, F(800, 30), '#a3169d'); for (let i = 0; i < 4; i++) cx(42 + i * 111, 930, 98, 74, 26, i < 2 ? '#ff5fa8' : '#e6d3ea'); tela.needsUpdate = true; }; desenha(); document.fonts?.ready.then(() => { trilho = -1; });
  const vis = new T.Mesh(new T.PlaneGeometry(1.62, 3.3), new T.MeshBasicMaterial({ map: tela, transparent: true, toneMapped: false })); vis.position.z = .06; q.add(corpo, vis); q.position.y = 1.75; g.add(q); const s = inst(g, gSombra, mSombra, 1), A = [['Faz 80 dias. Que tal um oi?', '#ffd24a', '#33093a', -1.3, 2.9], ['Dia das Mães: ideia de oferta', '#fff', '#33093a', 1.45, 2.15], ['Ômega no fim: hora de repor', '#19c29d', '#073a31', -1.3, 1.35], ['Short novo para mandar', '#ff5fa8', '#fff', 1.6, .62]].map(([n, f, ti, X, Y]) => { const e = etiqueta(n, { h: .3, fundo: f, tinta: ti, peso: 700 }); e.position.set(X, Y, .9); e.X = X; e.Y = Y; g.add(e); return e; });
  g.anda = (P, t) => { const qual = (P.trilho || 0) > .5 ? 1 : 0; if (qual !== trilho) { trilho = qual; (qual ? desenha2 : desenha)(); } q.rotation.set(Math.sin(t * .6) * .04, Math.sin(t * .45) * .16, 0); q.position.y = 1.78 + Math.sin(t * .9) * .05; poe(s, 0, 0, 0, 0, 1.6); A.forEach((e, i) => { e.tam(mola((P.avisos || 0) * 2.4 - i * .4)); e.position.y = e.Y + Math.sin(t * 1.1 + i * 1.5) * .06; }); pronto(s); };
  return g;
}

/* ---------- cliente VIP e os 90 dias ---------- */
function vip() {
  const g = new T.Group(), p = gentes(g, 3, { eu: 0, sem: 12 }), s = inst(g, gSombra, mSombra, 3), d = inst(g, new T.BoxGeometry(.075, .1, .3), std(), 90), en = inst(g, new T.BoxGeometry(.5, .36, .06), std(), 6), mo = inst(g, gMoeda, std({ color: '#ffc21f', metalness: .25, roughness: .35 }), 5), base = new T.Mesh(new T.CylinderGeometry(.85, .95, .22, 40), std({ color: '#fff' })), eu = etiqueta('você', { h: .34 }), v = etiqueta('Cliente VIP', { h: .36, fundo: '#ffd24a' }), ou = etiqueta('quem cuida', { h: .32 }); base.position.set(1.5, .11, 0); g.add(base, eu, v, ou); p.setColorAt(1, C.rosa); p.setColorAt(2, C.verde);
  g.anda = (P, t) => { p.quadro(t); const l = suave(P.livre || 0), vx = lerp(1.5, 2.55, l), vy = lerp(.22, 0, l) + Math.sin(l * Math.PI) * .5, resta = P.manda ? lerp(P.dias || 0, 1, suave(Math.sin(t * .8) * .8 + .5) * P.manda) : (P.dias || 0);
    p.poe(0, -2.1, 0, 0, 1.45, .7, P.manda > .5 ? 'celular' : 'acena'); p.poe(1, vx, vy, 0, 1.35, l > .5 ? .8 : -.7, P.manda > .5 ? 'celular' : l > .02 && l < .98 ? 'anda' : 'acena'); p.poe(2, 4.2, 0, -.2, 1.35 * mola(l * 1.4), -.8, 'acena'); poe(s, 0, -2.1, .01, 0, 1.4); poe(s, 1, vx, .23 * (1 - l) + .01, 0, 1.2); poe(s, 2, 4.2, .01, -.2, 1.3 * l); eu.position.set(-2.1, 2.45, 0); v.position.set(vx, vy + 2.15, 0); ou.position.set(4.2, 2.45, -.2); ou.tam(suave(l * 2 - .8));
    for (let i = 0; i < 90; i++) { const a = -Math.PI / 2 + i / 90 * TAU, on = i / 90 < resta; poe(d, i, 1.5 + Math.cos(a) * 1.42, .06, Math.sin(a) * 1.42, 1 - l * .999, -a + Math.PI / 2); cc.set(on ? (resta < .25 ? '#ff5f5f' : '#ffd24a') : '#ffffff'); if (!on) cc.multiplyScalar(.42); d.setColorAt(i, cc); }
    for (let i = 0; i < 6; i++) { const u = (t * .3 + i / 6) % 1, k = Math.sin(u * Math.PI); poe(en, i, lerp(-1.7, 1.2, u), 1.3 + k * 1.1, .2, Math.min(1, k * 3) * (P.manda || 0), Math.sin(t + i) * .4, undefined, 0, Math.sin(t * 2 + i) * .12); en.setColorAt(i, PAL[i]); }
    for (let i = 0; i < 5; i++) { const u = (t * .26 + i / 5) % 1, k = Math.sin(u * Math.PI); poe(mo, i, lerp(1.2, -1.8, u), 1.1 + k * .9, .3, Math.min(1, k * 3) * (1 - (P.manda || 0)) * (1 - l) * 1.1, 0, undefined, Math.PI / 2, t * 3 + i); } pronto(p, s, d, en, mo); };
  return g;
}

/* ---------- para onde vai o dinheiro ---------- */
function volta() {
  const g = new T.Group(), gr = new T.Mesh(new T.CylinderGeometry(1.05, 1.05, .22, 56), std({ color: '#ffc21f', metalness: .25, roughness: .32 })), e = etiqueta('R$ 100', { h: .62, fundo: '', tinta: '#33093a' }), p = gentes(g, 5, { pose: i => ['festa', 'acena', 'danca'][i % 3], sem: 50 }), s = inst(g, gSombra, mSombra, 6), m = inst(g, gMoeda, std({ color: '#ffc21f', metalness: .25, roughness: .35 }), 25), P5 = [0, 1, 2, 3, 4].map(i => { const a = -1.05 + i * .525; return [Math.sin(a) * 3.3, 1.5 - Math.cos(a) * 3]; }), L = P5.map(([x, z], i) => { const q = etiqueta('R$ 8', { h: .42, fundo: '#fff' }); q.position.set(x, 1.95, z); g.add(q); return q; }); gr.rotation.x = Math.PI / 2; g.add(gr, e); P5.forEach((_, i) => p.setColorAt(i, PAL[i]));
  g.anda = (P, t) => { p.quadro(t); gr.position.set(0, .95 + Math.sin(t) * .05, 3); gr.rotation.z = Math.sin(t * .7) * .1; e.position.set(0, gr.position.y, 3.2); P5.forEach(([x, z], i) => { poe(p, i, x, 0, z, 1.15, -x * .1); poe(s, i, x, .01, z, 1.05); L[i].tam(1 + Math.max(0, Math.sin(t * 2.2 - i)) * .1); }); poe(s, 5, 0, .01, 3, 1.6); for (let i = 0; i < 25; i++) { const q = i % 5, u = (t * .32 + Math.floor(i / 5) / 5 + q * .06) % 1, k = Math.sin(u * Math.PI); poe(m, i, lerp(0, P5[q][0], u), 1.2 + k * 1.1, lerp(3, P5[q][1], u), Math.min(1, k * 3) * .9, 0, undefined, Math.PI / 2, t * 3 + i); } pronto(p, s, m); };
  return g;
}

const catalogo = () => catalogo_(pote);
export const FAZ = { videos, catalogo, falta, hero, avatar, exemplo, balcao, bateria, foto, vida, cidade, trilha, mutirao, mesa, compara, pessoa, degraus, equil, mural, duelo, sistema, vip, volta };
export { T, lim, lerp, suave, mola };
