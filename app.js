/* Liga o roteiro às cenas: a rolagem anda pelos passos e tudo se mistura entre um e outro. */
import { FAZ, T, lim, lerp, suave, mola } from './cenas.js';
import { vidaTempo } from './vida.js';
import * as R from './roteiro.js';
import * as K from './conta.js';
import { EU, PELES, CABS, BLUSAS, TIPOS } from './gente.js';
{
const $ = s => document.querySelector(s), S = R.PASSOS, N = S.length, esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), real = (v, d = 0) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }), dest = t => esc(t).replace(/R\$ /g, 'R$\u00a0').replace(/\*(.+?)\*/g, '<b>$1</b>');
/* quem convida: entra pelo link de cada distribuidor; aqui vai o exemplo do Lucas */
const F = Object.assign({ n: 'Lucas', l: 'LucasRosa', wa: '5511994200138' }, window.__F || {});
const guarda = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('ci_' + k)); localStorage.setItem('ci_' + k, JSON.stringify(v)); } catch (e) { return null; } };
const parado = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- blocos especiais ---------- */
const ct = L => L.map(([a, b]) => `<div class="ct"><strong>${a}</strong>${b}</div>`).join(''), TONS = ['#d08a4e', '#aab1c0', '#ffc21f', '#ff4f7d', '#6fd4f5', '#6fc3ff', '#4d9bff', '#5b4a78', '#1f1330'];
Object.assign(EU, guarda('eu') || {});
const X = {
  avatar: () => `<div class="x av">${[['pele', 'Pele', PELES], ['cab', 'Cor do cabelo', CABS], ['blusa', 'Roupa', BLUSAS]].map(([k, n, L]) => `<div role="group" aria-label="${n}"><span>${n}</span>${L.map((c, i) => `<button data-k="${k}" data-v="${i}" style="--c:${c}" aria-label="${n} ${i + 1}"></button>`).join('')}</div>`).join('')}<div class="tp" role="group" aria-label="Cabelo">${TIPOS.map((n, i) => `<button data-k="tipo" data-v="${i}">${n[0].toUpperCase() + n.slice(1)}</button>`).join('')}</div></div>`,
  niveis: () => `<div class="x">${ct(R.NIVEIS)}</div>`,
  semanas: () => `<div class="x sem">${R.SEMANAS.map(([n, c, m, d], i) => `<div class="ct"><span><strong>${n}</strong>${c} clientes e ${m} ${m > 1 ? 'cadeiras' : 'cadeira'}. ${d}.</span><em>${real(Math.round(K.clientes(c) + m * K.porPessoa(0)))}</em></div>`).join('')}</div>`,
  capa: () => '<button class="bt" id="come">Começar</button>',
  valores: () => `<div class="x tri">${[0, 1, 2].map(g => `<div class="ct">${g + 1}ª mesa<strong>${real(K.porPessoa(g), g === 2 ? 2 : 0)}</strong>por pessoa</div>`).join('')}</div>`,
  caminhos: () => `<div class="x cam">${R.CAMINHOS.map(c => { const r = K.rede({ mesa: c.mesa, traz: c.traz, ger: c.ger || 1 }); return `<div class="ct"><strong>${c.n}</strong><em>${real(r.total + K.clientes(c.cli))}</em><span>${r.pessoas} pessoas na mesa${c.cli ? ` e ${c.cli} clientes` : ''}. ${c.d}.</span></div>`; }).join('')}</div>`,
  calc: () => `<div class="x calc" style="display:block"><div class="tot"><span id="ctot"></span><small>por mês<br><span id="cpes"></span></small></div><div class="meta"><i id="cbar"></i></div><div id="cmsg" style="font-size:14px;font-weight:600"></div>${[['cli', 'Clientes que compram com você', 0, 30], ['mesa', 'Pessoas na sua mesa', 0, 8], ['traz', 'Quantas cada uma traz', 0, 6], ['fica', 'De cada 10, quantas continuam', 2, 10]].map(([k, n, a, b]) => `<label for="c-${k}">${n}<output id="o-${k}"></output><input type="range" id="c-${k}" min="${a}" max="${b}"></label>`).join('')}<div class="pl" role="group" aria-label="Plano"><button data-p="emp">Empreendedor</button><button data-p="pro">Diretor Pró</button></div></div>`,
  patamar: ({ i }) => { const [n, pt, d, b, v] = K.CARREIRA[i], mil = x => x.toLocaleString('pt-BR'); return `<div class="x dois pt" style="--c:${['#d08a4e', '#c9ced8', '#ffc21f', '#ff7f9f', '#8fe3ff', '#8fd0ff', '#8dbcff', '#c9b6e6', '#ffd24a'][i]}"><div class="ct pc"><strong>${b}%</strong>sobre os pontos da rede</div><div class="ct"><strong>${mil(pt)}</strong>pontos no mês, perto de ${mil(pt / 50)} pessoas</div><div class="ct"><strong>${d}</strong>pessoas diretas ativas</div><div class="ct"><strong>${mil(pt * v)}</strong>é o máximo que conta de um lado só</div></div><div class="deg" aria-label="Degrau ${i + 1} de 9">${K.CARREIRA.map((_, j) => `<i${j <= i ? ` style="background:${TONS[j]}"` : ''}></i>`).join('')}</div>`; },
  regras: () => `<div class="x">${ct(R.REGRAS)}</div>`, verbos: () => `<div class="x dois">${ct(R.VERBOS)}</div>`, lembretes: () => `<div class="x">${ct(R.LEMBRETES)}</div>`, trinta: () => `<div class="x">${ct(R.TRINTA)}</div>`,
  numeros: () => `<div class="x tres nu">${ct(R.PORTAL)}</div>`,
  kits: () => `<div class="x kt">${R.KITS.map(([n, a, b, d]) => `<div class="ct"><span><strong>${n}</strong>${d}</span><span><s>${real(a)}</s><em>${real(b)}</em></span></div>`).join('')}</div>`,
  nomes: () => `<div class="x nm">${[1, 2, 3, 4].map(i => `<input id="n${i}" maxlength="14" placeholder="${i}º nome" autocomplete="off" aria-label="Nome da ${i}ª pessoa">`).join('')}</div><p class="mi">Os nomes ficam só neste aparelho.</p><button class="bt" id="guarda">Guardar o lugar deles</button>`,
  cta: () => `<ul class="x lv">${R.LEVA.map(t => `<li>${dest(t)}</li>`).join('')}</ul><a class="bt cta" id="cta" target="_blank" rel="noopener" href="https://kaiabi.com/cadastro/${encodeURIComponent(F.l)}"><span><b>Quero o meu lugar</b><small>Hoje, com 30% de desconto</small></span><i aria-hidden="true"></i></a><a class="duv" target="_blank" rel="noopener" href="https://wa.me/${F.wa}?text=${encodeURIComponent(`Oi, ${F.n}! Acabei de ver a apresentação e já sei quem vai sentar na minha mesa. Quero começar hoje. Me ajuda a escolher o plano?`)}">Quero conversar com ${esc(F.n)} antes</a>`,
};
const main = $('#textos'), PA = S.map((p, i) => { const d = document.createElement('section'); d.className = 'passo' + (/vida|cidade|exemplo|compara|balcao/.test(p.st) ? ' vi' : ''); d.innerHTML = (p.x === 'capa' ? '<div class="selo">Apresentação de Negócios 2027</div>' : '') + `<h2>${dest(p.t)}</h2>${p.s ? `<p>${dest(p.s)}</p>` : ''}${p.prod ? `<div class="prod">${p.prod.map(([f, n]) => { const j = f.endsWith('*'); return `<figure><img src="i/${f.replace('*', '')}.webp" alt=""><figcaption>${n}${j ? '*' : ''}</figcaption></figure>`; }).join('')}</div>` : ''}${p.x ? X[p.x](p) : ''}`; main.append(d); let m = null; if (p.m) { m = document.createElement('p'); m.className = p.st === 'catalogo' ? 'pe sb' : 'pe'; m.innerHTML = dest(p.m); main.append(m); } return { d, m, on: false }; });
$('#barra').innerHTML = R.ATOS.map(() => '<i><u></u></i>').join(''); const BU = [...document.querySelectorAll('#barra u')], INI = R.ATOS.map((_, a) => S.findIndex(p => p.ato === a));
$('#tun').innerHTML = R.TUNEL.map(([, f, t]) => f[0] === '#' ? `<div class="cor" style="background:${f}"><span>${t}</span></div>` : `<div><img src="i/${f}.webp" alt=""><span>${t}</span></div>`).join(''); const TU = [...document.querySelectorAll('#tun div')].map((d, i) => ({ d, g: R.TUNEL[i][0] + 1, j: i % 4 }));

$('#pil').innerHTML = R.PILARES.map(n => `<div><span>${n}</span><i><u></u></i></div>`).join(''); const PIL = [...document.querySelectorAll('#pil div')], PU = [...document.querySelectorAll('#pil u')];

/* ---------- 3D ---------- */
let rd = null; try { rd = new T.WebGLRenderer({ canvas: $('#palco'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('#palco').remove(); }
const cena = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, .1, 400), hemi = new T.HemisphereLight('#ffffff', '#c9a6cf', 2.1), sol = new T.DirectionalLight('#fff', 2.3), lado = new T.DirectionalLight('#ffe9c4', .7); sol.position.set(5, 9, 7); lado.position.set(-6, 3, -3); cena.add(hemi, sol, sol.target, lado); if (rd) { rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFSoftShadowMap; sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.normalBias = .03; sol.shadow.camera.far = 60; } let somb = 0; const sombra = n => { if (n === somb) return; somb = n; const c = sol.shadow.camera; c.left = c.bottom = -n; c.right = c.top = n; c.updateProjectionMatrix(); sol.position.set(5, 9, 7).multiplyScalar(n > 8 ? 1.8 : 1); }; cena.background = new T.Color();
const EST = {}; const est = n => { if (!EST[n]) { EST[n] = FAZ[n](); EST[n].visible = false; cena.add(EST[n]); EST[n].arruma?.(retrato); } return EST[n]; };
const TOPO = {}, FOLGA = { hero: [1.08, .62], avatar: [.95, .86], bateria: [1.18, .62], vida: [1, .62], cidade: [1, .72], trilha: [1, .5], mutirao: [1, .66], videos: [1, .52], catalogo: [.8, .74], falta: [.92, .72], exemplo: [1, .6], balcao: [1.02, .55], foto: [.66, .88], pessoa: [1.02, .82], degraus: [.92, .8], equil: [.86, .55], mural: [.96, .92], duelo: [1, .66], sistema: [.72, .72], vip: [1, .52], volta: [1, .66] };
let W = 0, H = 0, retrato = true, passoH = 1, dpr = Math.min(devicePixelRatio || 1, 1.75);
const NUM = ['g', 'moeda', 'pilha', 'vaz', 'onda', 'flui', 'vira', 'enche', 'vida', 'trilho', 'foto', 'sobe', 'nuvem', 'leve', 'nome', 'bal', 'avisos', 'dias', 'manda', 'livre', 'nomes', 'tun'];
const Q = S.map(p => ({ ...p, L: p.l, c: new T.Color(p.bg), v: Object.fromEntries(NUM.map(k => [k, p.p?.[k] ?? 0])) }));
/* valor parado não passa por zero quando a cena não muda */
function mede() { W = innerWidth; H = innerHeight; const r = W < H; passoH = Math.max(520, H); $('#corre').style.height = passoH * (N - 1) + H + 'px'; if (r !== retrato || !W) { retrato = r; Object.values(EST).forEach(e => e.arruma?.(r)); } retrato = r; if (rd) { rd.setPixelRatio(dpr); rd.setSize(W, H, false); } Q.forEach((q, i) => {
    /* área livre para a cena: ao lado do texto no computador; entre o texto e a letra miúda no celular */
    const [ax, ay] = q.st === 'mesa' ? [1, .3 + .72 * Math.sin(q.el * Math.PI / 180)] : q.st === 'compara' ? (r ? [.56, .92] : [1, .52]) : q.st === 'vida' ? [r ? .98 : 1.13, .62] : q.st === 'catalogo' ? [r ? .8 : 1.12, .8] : FOLGA[q.st]; q.rx = q.r * (q.ax || ax); q.ry = q.r * (q.ay || ay);
    if (!r) { q.dx = q.st === 'vida' ? .238 : .22; q.dy = q.pil ? -.04 : .02; q.fx = .52; q.fy = q.pil ? .7 : .8; return; }
    const { d, m } = PA[i]; d.style.transform = 'none'; d.style.zoom = ''; const pt = m && m.offsetParent !== undefined && m.getBoundingClientRect().height ? m.getBoundingClientRect().top - 8 : H - 84, c0 = d.getBoundingClientRect(); if (c0.bottom > pt) d.style.zoom = Math.max(.84, (pt - c0.top) / c0.height); let de = d.getBoundingClientRect().bottom + 12, ate = pt; const fl = document.body.classList.contains('fala'); if (q.pil && !fl) ate = Math.min(ate, $('#pil').getBoundingClientRect().top - 8); if (fl) ate = Math.min(ate, H * .52); if (ate - de < 150) de = ate - 150; q.dx = 0; q.fx = .95; q.dy = (de + ate) / 2 / H - .5; q.fy = (ate - de) / H; if (q.v.tun > 0 && q.v.tun < 4) TOPO[q.v.tun] = [(de + ate) / 2, (ate - de) / 2];
  }); }

/* Ritmo: onde a pessoinha anda (de um lugar ao outro, de um degrau ao outro), a passagem dura o tempo de uma pessoa andando,
   venha a ordem da seta, do dedo ou da roda. Quem tem pressa aperta de novo: com outro passo na fila, ela acelera. */
const RIT = S.slice(0, -1).map((p, i) => { const q = S[i + 1]; return p.st !== q.st ? 0 : p.st === 'vida' ? vidaTempo(p.p.vida, q.p.vida) : p.st === 'degraus' && p.p.nome && q.p.nome ? 2.7 * Math.abs(q.p.sobe - p.p.sobe) : 0; }); let vel = 0;
function segue(alvo, falta, dt) {
  const m = Math.abs(falta); if (m > 6 || parado) { cur = alvo; vel = 0; return; } if (m < .0004) { cur = alvo; vel = 0; return; }
  const seg = lim(falta > 0 ? Math.floor(cur + 1e-4) : Math.ceil(cur - 1e-4) - 1, 0, N - 2), T0 = RIT[seg], pressa = 1 + Math.max(0, m - 1.02) * 7, max = (T0 ? 1 / T0 : 1.15) * pressa, quer = Math.sign(falta) * Math.min(max, m * (T0 ? 2.4 : 9)), ac = Math.max(max / (T0 ? .4 : .16), Math.abs(vel) > max ? 9 : 0) * dt;
  vel += lim(quer - vel, -ac, ac); if (Math.sign(vel) === Math.sign(falta)) vel = Math.sign(vel) * Math.min(Math.abs(vel), m / Math.max(dt, .001)); cur += vel * dt;
}
const P = {}, mira = new T.Vector3(); let cur = 0, t0 = 0, mx = 0, lento = 0, ultimo = -1;
function quadro(agora) {
  requestAnimationFrame(quadro); const dt = Math.min(.05, (agora - t0) / 1000 || 0); t0 = agora; if (document.hidden) return;
  const alvo = lim(scrollY / passoH, 0, N - 1); segue(alvo, alvo - cur, dt);
  const i = Math.min(N - 2, Math.floor(cur)), f = cur - i, e = RIT[i] ? lim((f - .04) / .92) : suave((f - .1) / .8), A = Q[i], B = Q[i + 1], t = parado ? 3 : agora / 1000, mesma = A.st === B.st;
  for (const k of NUM) { let a = A.v[k], b = B.v[k]; P[k] = lerp(a, b, e); }
  /* textos */
  PA.forEach((q, k) => { const d = Math.abs(cur - k), o = 1 - suave((d - .17) / .24), on = o > .01; if (on || q.on) { for (const x of [q.d, q.m]) if (x) { x.style.opacity = o; x.style.visibility = on ? 'visible' : 'hidden'; x.style.pointerEvents = o > .7 ? 'auto' : 'none'; } q.d.style.transform = `translateY(${(k - cur) * 60}px)`; q.on = on; } });
  const perto = Math.round(cur); if (perto !== ultimo) { ultimo = perto; const p = S[perto], claro = p.bg === '#f0bff1' || p.bg === '#ffd24a'; const r = document.documentElement.style; r.setProperty('--tinta', claro ? '#33093a' : '#fff'); r.setProperty('--dest', claro ? '#a3169d' : '#ffd24a'); $('#fala').innerHTML = `<small><span>${R.ATOS[p.ato]}</span><span>${perto + 1} de ${N}</span></small>${esc(p.fala)}`; $('#fala').scrollTop = 0; $('#nav').style.visibility = perto === 0 ? 'hidden' : 'visible'; document.dispatchEvent(new CustomEvent('passo', { detail: perto + 1 })); }
  BU.forEach((u, a) => { const de = INI[a], ate = INI[a + 1] ?? N - .5; u.style.width = 100 * lim((cur - de + .5) / (ate - de)) + '%'; });
  /* cartões do começo */
  TU.forEach(({ d, g, j }) => { const u = (cur - g + .84 - [0, .045, .09, .02][j]) / 1.02, on = u > 0 && u < 1 && cur < 5.2; d.style.visibility = on ? 'visible' : 'hidden'; if (!on) return; const z = lerp(-2300, 480, u), l = [-1, 1, -1, 1][j], v = j < 2 ? -1 : 1, ax = retrato ? W * .235 : Math.min(W * .118, 176), tp = TOPO[g - 1], ay = retrato ? Math.min((tp?.[1] || 200) * .43, 118) : Math.min(H * .2, 158); if (retrato && tp) d.style.top = tp[0] + 22 + 'px'; else d.style.top = ''; d.style.opacity = suave(u * 5) * (1 - suave((u - .9) / .09)); d.style.transform = `translate3d(${l * ax * (1 + (1 - u) * 1.5)}px,${(v * ay + (j % 2 ? 22 : -14)) * (1 + (1 - u) * 1.1)}px,${z}px) rotateY(${-l * 13}deg)`; });
  /* sinais do dia */
  { const w = (A.pil ? 1 - e : 0) + (B.pil ? e : 0), pl = $('#pil'); pl.style.opacity = w; pl.style.visibility = w > .02 ? 'visible' : 'hidden'; if (w > .02) { const a = A.pil || B.pil, b = B.pil || A.pil; PU.forEach((u, k) => { u.style.transform = `scaleX(${lerp(a[k], b[k], e)})`; }); const q = S[perto]; PIL.forEach((d, k) => d.classList.toggle('sobe', q.alta === k)); } }
  if (!rd) { document.body.style.background = S[perto].bg; return; }
  /* cenas */
  for (const n in EST) if (n !== A.st && n !== B.st && EST[n].visible) { EST[n].visible = false; EST[n].para?.(); }
  const poe = (n, w) => { const g = est(n), k = mola(w); g.visible = w > .004; if (g.visible && g.sombra) sombra(g.sombra); g.scale.setScalar(Math.max(.001, k)); g.position.y = (1 - lim(w)) * -1.2; return g; };
  const vA = mesma ? 1 : 1 - suave(f / .52), vB = mesma ? 1 : suave((f - .44) / .5), gA = poe(A.st, vA), gB = mesma ? gA : poe(B.st, vB);
  /* câmera: cabe sempre o tamanho `r` na área livre da tela */
  const az = lerp(A.az, B.az, e) * Math.PI / 180 + mx * .05 + Math.sin(t * .22) * .025, el = lerp(A.el, B.el, e) * Math.PI / 180, lg = (x, y) => Math.exp(lerp(Math.log(x), Math.log(y), e)), fx = lerp(A.fx, B.fx, e), fy = lerp(A.fy, B.fy, e), tv = Math.tan(cam.fov * Math.PI / 360), as = W / H, dist = Math.max(lg(A.ry, B.ry) / (tv * fy), lg(A.rx, B.rx) / (tv * as * fx));
  mira.set(lerp(A.l[0], B.l[0], e), lerp(A.l[1], B.l[1], e), lerp(A.l[2], B.l[2], e)); cam.aspect = as; cam.position.set(mira.x + Math.sin(az) * Math.cos(el) * dist, mira.y + Math.sin(el) * dist, mira.z + Math.cos(az) * Math.cos(el) * dist); cam.lookAt(mira); cam.setViewOffset(W, H, -lerp(A.dx, B.dx, e) * W, -lerp(A.dy, B.dy, e) * H, W, H); cam.updateProjectionMatrix();
  cena.background.copy(A.c).lerp(B.c, e); hemi.groundColor.copy(cena.background).lerp(sol.color, .45); { const z = lerp(gA.luz || 1, gB.luz || 1, e); hemi.intensity = 2.1 * z; sol.intensity = 2.3 * z; }
  const pA = mesma ? P : A.v, pB = B.v; P.w = (W + H) / 1e4; pA.w = pB.w = P.w; if (gA.visible) gA.anda(pA, t, cam); if (!mesma && gB.visible) gB.anda(pB, t, cam);
  rd.render(cena, cam);
  /* aparelho lento: baixa a resolução aos poucos */
  lento = dt > .034 ? lento + 1 : Math.max(0, lento - .5); if (lento > 45 && dpr > 1) { dpr = Math.max(1, dpr - .25); lento = 0; rd.setPixelRatio(dpr); rd.setSize(W, H, false); } else if (lento > 90 && sol.castShadow) { sol.castShadow = false; lento = 0; }
}

/* ---------- andar pelos passos ---------- */
let anima = 0; const vai = (n, seco) => { n = lim(n, 0, N - 1); const y0 = scrollY, y1 = n * passoH, id = ++anima, ti = performance.now(), dur = seco || parado ? 0 : 1150; const q = a => { if (id !== anima) return; const u = dur ? lim((a - ti) / dur) : 1; scrollTo(0, lerp(y0, y1, u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2)); if (u < 1) requestAnimationFrame(q); }; if (dur) requestAnimationFrame(q); else { scrollTo(0, y1); cur = n; vel = 0; } }; window.vai = vai;
const base = () => Math.round(scrollY / passoH); let destino = null, dl = 0; const anda = d => { const agora = performance.now(); destino = (agora - dl < 900 && destino !== null ? destino : base()) + d; dl = agora; vai(destino); };
$('#ava').onclick = () => anda(1); $('#vol').onclick = () => anda(-1); $('#come').onclick = () => vai(1); addEventListener('wheel', () => { anima++; }, { passive: true }); addEventListener('touchstart', () => { anima++; }, { passive: true });
addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = e.key, m = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[k]; if (m && !(k === ' ' && e.target.tagName === 'BUTTON')) { e.preventDefault(); anda(m); } else if (k === 'Home') { e.preventDefault(); vai(0); } else if (k === 'End') { e.preventDefault(); vai(N - 1); } else if (k.toLowerCase() === 'f') falar(); });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mx = e.clientX / W - .5; }, { passive: true });
const falar = v => { const on = v ?? !document.body.classList.contains('fala'); document.body.classList.toggle('fala', on); $('#btf').setAttribute('aria-pressed', on); if (retrato) mede(); }; $('#btf').onclick = () => falar(); if (location.hash === '#fala') falar(true);
const tr = $('#tr'); tr.volume = .5; $('#som').onclick = () => { tr.paused ? tr.play().catch(() => { }) : tr.pause(); }; tr.onplay = tr.onpause = () => $('#som').setAttribute('aria-pressed', !tr.paused);

/* ---------- a pessoinha de cada um ---------- */
{ const B = [...document.querySelectorAll('.av button')], marca = () => B.forEach(b => b.setAttribute('aria-pressed', EU[b.dataset.k] === +b.dataset.v)); B.forEach(b => b.onclick = () => { EU[b.dataset.k] = +b.dataset.v; marca(); guarda('eu', EU); }); marca(); }

/* ---------- a conta de cada um ---------- */
{ const c = Object.assign({ cli: 6, mesa: 4, traz: 3, fica: 7, p: 'pro' }, guarda('conta') || {}), ch = ['cli', 'mesa', 'traz', 'fica'];
  const faz = () => { ch.forEach(k => { $('#c-' + k).value = c[k]; $('#o-' + k).textContent = c[k]; }); document.querySelectorAll('.pl button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === c.p)); const r = K.rede({ mesa: c.mesa, traz: c.traz, fica: c.fica / 10, plano: c.p }), v = Math.round(r.total + K.clientes(c.cli)), falta = 1000 - v; $('#ctot').textContent = real(v); $('#cpes').textContent = `${Math.round(r.pessoas)} pessoas ativas`; $('#cbar').style.width = Math.min(100, v / 10) + '%'; $('#cmsg').textContent = v >= 1000 ? 'Você montou os seus R$ 1.000.' : v >= 150 ? `O seu consumo está pago. Faltam ${real(falta)} para os R$ 1.000.` : `Faltam ${real(150 - v)} para o seu consumo se pagar.`; guarda('conta', c); };
  ch.forEach(k => $('#c-' + k).oninput = e => { c[k] = +e.target.value; faz(); }); document.querySelectorAll('.pl button').forEach(b => b.onclick = () => { c.p = b.dataset.p; faz(); }); faz(); }
{ const L = guarda('nomes') || ['', '', '', ''], frase = () => { const q = L.filter(Boolean), t = q.length > 1 ? q.slice(0, -1).join(', ') + ' e ' + q.at(-1) : q[0]; $('#guarda').textContent = q.length === 4 ? 'Guardar o lugar deles' : q.length ? `Guardar o lugar de ${t}` : 'Continuar'; const h = PA[N - 1].d.querySelector('p'); h.textContent = q.length ? `${t} ${q.length > 1 ? 'só vão chegar' : 'só vai chegar'} se você sentar primeiro.` : S[N - 1].s; }; $('#guarda').onclick = () => vai(N - 1); [0, 1, 2, 3].forEach(i => { const el = $('#n' + (i + 1)), poe = () => { if (rd) { est('mesa').nomes[i].escreve(L[i] || '?'); est('falta').nomes(L); } frase(); }; el.value = L[i]; el.oninput = () => { L[i] = el.value.trim(); guarda('nomes', L); poe(); }; document.fonts.ready.then(poe); }); }
addEventListener('resize', mede); mede(); document.fonts.ready.then(mede); cur = lim(scrollY / passoH, 0, N - 1); requestAnimationFrame(quadro); window.__pronto = true;
}
