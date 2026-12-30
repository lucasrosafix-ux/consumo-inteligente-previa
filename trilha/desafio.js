/* Trilha "Meus primeiros R$ 1.000" (pedidos do Lucas: 29/12/2026, o caminho desenhado; 30/12, "simples, gamificada, estilo Duolingo, na vertical").
   Uma tela só: a trilha. Uma bolinha por vez, uma coisa por bolinha, um botão por cartão. 14 clientes de R$ 150 = R$ 1.000.
   - Quatro etapas. Em cada uma: falar com 3 pessoas, atender clientes, convidar 1 pessoa e abrir um presente (a pessoinha veste).
   - Nada trava: dá para tocar numa bolinha mais à frente e cumprir antes. Só o presente espera a etapa.
   - O que o escritório virtual já sabe (mês ativo, pessoas ativas, compras pelo link) entra sozinho pela função portal_desafio.
   - Não zera quando o mês vira: a volta vai do dia em que a pessoa começou até os R$ 1.000. Depois, quem quiser dá outra volta.
   Mudar texto, mensagem ou ordem: TRILHA, ETAPAS e QUEM, logo abaixo. Números do plano: portal/conta-plano.js.
   Desenhos (portal/i/trilha/): saem da apresentação Consumo Inteligente, por consumo/figuras.html. */
import * as C from './conta-plano.js';
const K = window.KP;
if (K) {
  const { $, $$, esc, toast, LS } = K, META = 1000, REPOR = 25, CHAVE = 'k_trilha', IMG = window.KTRILHA || '/portal/i/trilha/', CALMO = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  const real = v => 'R$\u00a0' + Math.round(v).toLocaleString('pt-BR'), hoje = () => K.hoje(), mes = d => String(d).slice(0, 7), lim = (v, a, b) => Math.max(a, Math.min(b, v)), espera = ms => new Promise(f => setTimeout(f, ms)), plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;
  const dias = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5), nome = t => String(t || '').trim().slice(0, 24);

  /* ---------- o conteúdo da trilha ---------- */
  const ETAPAS = [['O mês se paga', 'c-casa'], ['Metade do caminho', 'c-parque'], ['Falta pouco', 'c-rua'], ['Os seus R$ 1.000', 'c-mesa']];
  /* [tipo, etapa, quantos clientes ao todo] */
  const TRILHA = [['ativar', 0], ['fala', 0], ['venda', 0, 2], ['convite', 0], ['venda', 0, 4], ['presente', 0], ['fala', 1], ['venda', 1, 6], ['convite', 1], ['venda', 1, 8], ['presente', 1], ['fala', 2], ['venda', 2, 11], ['convite', 2], ['presente', 2], ['fala', 3], ['venda', 3, 14], ['convite', 3], ['fim', 3]]
    .map(([k, e, ate], i, L) => ({ k, e, ate, i, de: ate ? L.slice(0, i).reduce((a, x) => x[2] || a, 0) : 0 })), FIM = TRILHA.length - 1;
  const ICONE = { ativar: 'i-ativar', fala: 'i-fala', venda: 'i-venda', convite: 'i-convite', presente: 'i-presente', fim: 'i-fim' }, PREMIO = ['uma mochila', 'óculos escuros', 'uma medalha', 'a coroa'], VIVA = ['Boa!', 'Isso!', 'Mandou bem!', 'É assim!', 'Que beleza!'];
  /* para quem falar: [quem, dica, mensagem, vai o link da loja?] */
  const QUEM = [
    ['Alguém da sua família', 'Quem já torce por você.', 'Oi! Comecei a trabalhar com a Kaiabí e lembrei de você. Tem suplementos, beleza e cuidados para a casa. Dá uma olhada e me conta qual você experimentaria:', 1],
    ['Um amigo do trabalho', 'De hoje ou de antes.', 'Oi! Tudo bem? Agora eu trabalho com a Kaiabí. Quando for comprar suplemento, creme ou sabonete, lembra de mim? A minha loja é esta:', 1],
    ['Alguém que você não vê faz tempo', 'Sem vender nada. Só um oi.', 'Oi! Quanto tempo! Lembrei de você hoje e quis saber como você está. Me conta as novidades!', 0],
    ['Alguém da vizinhança', 'Dá até para entregar a pé.', 'Oi! Aqui é da vizinhança 😊 Estou com os produtos da Kaiabí pertinho de você. Se quiser ver, é só tocar aqui:', 1],
    ['Quem disse “depois eu vejo”', 'Sem pressa e sem cobrar.', 'Oi! Lembrei da nossa conversa. Ficou alguma dúvida em que eu possa te ajudar? Sem pressa nenhuma. O link é este:', 1],
    ['O seu Status do WhatsApp', 'Uma mensagem, muita gente vendo.', 'Separei os meus preferidos da Kaiabí. Quer ver? É só tocar aqui:', 1],
    ['Quem já comprou com você', 'Cuidar de quem confia em você.', 'Oi! Passando para saber: como está sendo com os produtos? Está conseguindo usar todo dia?', 0],
    ['Um cliente que pode indicar', 'Quem gosta, conta para os outros.', 'Oi! Posso te pedir uma ajuda? Se você lembrar de alguém que também ia gostar da Kaiabí, manda o meu link para essa pessoa:', 1],
    ['Quem faz aniversário este mês', 'Um carinho, sem vender nada.', 'Oi! Passando para te desejar um feliz aniversário. Que o seu ano seja leve e cheio de coisa boa. Um abraço!', 0],
    ['Alguém da igreja, da academia ou do curso', 'Gente que você vê toda semana.', 'Oi! Lembra que te falei da Kaiabí? Olha aqui o que tem. Se gostar de alguma coisa, eu levo para você no nosso próximo encontro:', 1],
    ['Quem perguntou o preço', 'Quem pergunta já está pensando.', 'Oi! Você tinha me perguntado o preço, lembra? Está tudo aqui, com foto e valor. Me fala qual você gostou:', 1],
    ['Quem comprou no começo da trilha', 'Pode estar acabando.', 'Oi! Os seus produtos já estão acabando? Me fala que eu separo o próximo para você não ficar sem.', 0],
  ];
  const PL = { pro: 'Diretor Pró', emp: 'Empreendedor', sta: 'Starter' };

  /* ---------- a memória ---------- */
  const VAZIO = { v: 2, av: null, plano: 'emp', volta: 1, ini: '', corte: 0, ok: {}, cli: [], dias: [], ativo: '', usa: 0, outra: 0, rede: {}, fim: [] };
  let S = { ...VAZIO, ...(LS.get(CHAVE, null) || {}) }, AUTO = null, leu = false, esp = 0;
  const manda = () => { const t = K.TK(); if (t && leu && !K.APOIO) K.RPC('portal_desafio', { p_token: t, p_dados: S }).catch(() => { }) };
  function grava() { S.em = Date.now(); if (!K.APOIO) LS.set(CHAVE, S); clearTimeout(esp); esp = setTimeout(manda, 700) }
  async function le() {
    const t = K.TK(); if (!t || leu) return;
    try { const r = await K.RPC('portal_desafio', { p_token: t }); if (!r || !r.ok) return; leu = true; AUTO = r.auto && Array.isArray(r.auto.mesas) ? r.auto : null; if (r.dados && r.dados.v === 2 && (r.dados.em || 0) > (S.em || 0)) { S = { ...VAZIO, ...r.dados }; LS.set(CHAVE, S) } else if (S.em) manda(); const m = mes(hoje()), dm = Math.round(conta().daMesa); if (S.ini && dm && S.rede[m] !== dm) { S.rede = { ...S.rede, [m]: dm }; grava() } if (location.hash === '#desafio' && !$('#tl-f') && !andando) tela(); cartao() } catch (e) { }
  }
  const reg = (n, x) => { try { K.MED.ev('conteudo', { desafio: n }) } catch (e) { } if (!K.APOIO) try { window.posthog && window.posthog.capture('np_trilha', { passo: n, ...(x || {}) }) } catch (e) { } };
  const hojeFoi = () => { const d = hoje(); if (!S.dias.includes(d)) S.dias = [...S.dias, d].slice(-120) };

  /* ---------- a conta ---------- */
  const ativoAgora = (s = S, a = AUTO, d = hoje()) => s.plano === 'sta' || !!(a && a.ativo) || s.ativo === mes(d);
  function conta(s = S, auto = AUTO, dia = hoje()) {
    const volta = s.cli.slice(s.corte || 0), comigo = volta.filter(x => x.j !== 'l'), peloLink = auto ? [] : volta.filter(x => x.j === 'l'), soma = L => L.reduce((a, x) => a + (+x.v || 0), 0), m = {};
    comigo.forEach(x => { m[mes(x.d)] = (m[mes(x.d)] || 0) + (+x.v || 0) });
    const lucro = s.plano === 'sta' ? soma(comigo) * .4 : Object.values(m).reduce((a, T) => a + T - C.pago(T), 0), link = .25 * (auto ? +auto.link.total : soma(peloLink));
    const agora = s.plano === 'sta' || !auto || !ativoAgora(s, auto, dia) ? 0 : auto.mesas.reduce((a, n, g) => a + n * C.porPessoa(g, s.plano || 'emp'), 0), antes = Object.entries(s.rede || {}).reduce((a, [k, v]) => a + (k !== mes(dia) && s.ini && k >= mes(s.ini) ? v : 0), 0);
    return { total: lucro + link + agora + antes, lucro, link, rede: agora + antes, daMesa: agora, clientes: comigo.length + (auto ? +auto.link.n : peloLink.length) };
  }
  /* última compra de cada pessoa: quem passou de 25 dias está na hora de repor */
  function clientes(s = S, dia = hoje()) {
    const u = {}; s.cli.forEach((x, i) => { const k = nome(x.n).toLowerCase(); if (k && (!u[k] || x.d >= u[k].d)) u[k] = { ...x, i } });
    return Object.values(u).map(x => ({ ...x, falta: REPOR - dias(x.d, dia), chamou: !!x.u && dias(x.u, dia) < 7 })).sort((a, b) => a.falta - b.falta);
  }

  /* ---------- em que bolinha a pessoa está ---------- */
  function passo(i, s = S, c = conta(s)) {
    const n = TRILHA[i]; let q = 1, f = 0;
    if (n.k === 'ativar') f = s.ok.ativar || ativoAgora(s) ? 1 : 0;
    else if (n.k === 'fala') { q = 3; f = lim(s.ok['f' + n.e] || 0, 0, 3) }
    else if (n.k === 'venda') { q = n.ate - n.de; f = lim(c.clientes - n.de, 0, q) }
    else if (n.k === 'convite') f = s.ok['c' + n.e] ? 1 : 0;
    else if (n.k === 'presente') f = s.ok['p' + n.e] ? 1 : 0;
    else f = s.ok.fim ? 1 : 0;
    return { ...n, q, f, feito: f >= q };
  }
  const chegou = c => Math.round(c.total) >= META;
  function atual(s = S) { const c = conta(s); if (chegou(c) || s.ok.fim) return FIM; for (let i = 0; i <= FIM; i++) if (!passo(i, s, c).feito) return i; return FIM }
  const NOME = p => p.k === 'ativar' ? 'Ative o seu mês' : p.k === 'fala' ? 'Fale com 3 pessoas' : p.k === 'venda' ? `Atenda ${plural(p.q, 'cliente', 'clientes')}` : p.k === 'convite' ? 'Convide 1 pessoa' : p.k === 'presente' ? 'Abra o presente' : 'R$ 1.000';

  /* ---------- a trilha na tela ---------- */
  let G = null, onde = -1, andando = false; const VAO = 180, R = 45;
  function geo(W) {
    const cx = W / 2, A = Math.min(70, W * .18), P = []; let y = 0;
    ETAPAS.forEach((_, e) => { P.faixa = [...(P.faixa || []), y]; y += 78 + 26 + R; TRILHA.filter(n => n.e === e).forEach(n => { P[n.i] = { x: cx + Math.sin(n.i / 6 * Math.PI * 2) * A, y }; y += n.k === 'fim' ? 150 : VAO }); y -= R + 6 });
    P.W = W; P.H = y + 40; P.forEach((q, i) => { const d = q.x - cx, l = Math.abs(d) < 8 ? (i % 2 ? -1 : 1) : -Math.sign(d); q.l = l; q.ex = lim(q.x + l * (TRILHA[i].k === 'fim' ? 118 : 100), 44, W - 44) }); return P;
  }
  const anel = p => { const r = 53, L = 2 * Math.PI * r, g = p.q > 1 ? 13 : 0, s = L / p.q - g; return `<svg class="tl-r" viewBox="0 0 120 120" aria-hidden="true">${[...Array(p.q)].map((_, k) => `<circle cx="60" cy="60" r="${r}" class="${k < p.f ? 'on' : ''}" stroke-dasharray="${s} ${L - s}" transform="rotate(${-90 + k * 360 / p.q + (g / 2) / L * 360} 60 60)"/>`).join('')}</svg>` };
  const img = (n, w, c = '') => `<img src="${IMG}${n}.webp" width="${w}" height="${w}" alt="" class="${c}" draggable="false">`;
  /* ---------- a pessoinha que a pessoa montou (portal/boneco.js) ----------
     O aparelho desenha as figuras uma vez e guarda (caches 'k-boneco'). Sem 3D no aparelho, entram as prontas (eu-*.webp e usa-*.webp). */
  let FIG = null, semTres = false; const PRE = {}, MB = () => import(window.KBONECO || '/portal/boneco.js?v=1');
  const parecida = () => { const p = (S.av && S.av.pele) || 0, c = (S.av && S.av.cabCor) || 0; return c > 6 && c < 10 && p < 4 ? 'd' : p > 7 ? 'e' : p > 5 ? 'c' : p > 3 ? 'a' : 'b' }, camadas = g => [...Array(S.usa)].map((_, k) => `${IMG}usa-${S.usa - k}${g}.webp`).concat(`${IMG}eu-${parecida()}${g}.webp`);
  const fundo = g => FIG ? `url(${FIG[g || 't']})` : semTres ? camadas(g).map(u => `url(${u})`).join(',') : 'none', boneco = (g = '') => `<i data-fig="${g}" style='background-image:${fundo(g)}'></i>`, repinta = () => $$('[data-fig]').forEach(e => { e.style.backgroundImage = fundo(e.dataset.fig) });
  const gera = n => PRE[n] || (PRE[n] = MB().then(m => m.figuras(S.av, n)).catch(() => { semTres = true; return null })), traz = n => gera(n);
  async function vesteAgora() { if (!S.av) return; const n = S.usa, f = await gera(n); if (n !== S.usa) return; FIG = f; repinta(); if (f && !K.APOIO) MB().then(m => LS.set('k_trilha_fig', m.chave(S.av, n))).catch(() => { }) }
  /* no Início: só mostra o que já está guardado, sem carregar o 3D */
  async function daGaveta() { const k = LS.get('k_trilha_fig', ''); if (FIG || !k || !S.av) return; try { const c = await caches.open('k-boneco'), L = await Promise.all(['t', 'g'].map(s => c.match(`${location.origin}/k-boneco/${k}-${s}`))); if (L.every(Boolean)) { const [t, g] = await Promise.all(L.map(async x => URL.createObjectURL(await x.blob()))); FIG = FIG || { t, g }; cartao() } } catch (e) { } }
  function bolinhas(cur) {
    const c = conta(); return TRILHA.map((n, i) => { const p = passo(i, S, c), q = G[i], ag = i === cur, bruto = n.k === 'presente' || n.k === 'fim', t = NOME(p);
      return `<button type="button" class="tl-n tl-${n.e} ${p.feito ? 'ok' : ''} ${ag ? 'ag' : p.f && !p.feito ? 'meio' : ''} ${bruto ? 'br' : ''}" style="left:${q.x}px;top:${q.y}px" data-i="${i}" aria-label="${t}. ${p.feito ? 'Feito' : ag ? `É a sua vez${p.q > 1 ? `, ${p.f} de ${p.q}` : ''}` : p.f ? `${p.f} de ${p.q}` : 'Ainda não feito'}"${ag ? ' aria-current="step"' : ''}>${(ag || (p.f && !p.feito)) && !bruto ? anel(p) : ''}<span class="tl-d">${img(n.k === 'presente' && p.feito ? 'i-aberto' : ICONE[n.k], n.k === 'fim' ? 118 : bruto ? 92 : 62)}</span>${p.feito && n.k !== 'fim' ? '<i class="tl-ok" aria-hidden="true">✓</i>' : ''}<b class="tl-t">${ag ? `<small>${p.feito ? 'Feito!' : p.f ? `${p.f} de ${p.q}` : 'Agora'}</small>` : ''}${t}</b></button>` }).join('');
  }
  function caminho(cur) { let h = ''; for (let i = 0; i < FIM; i++) { const a = G[i], b = G[i + 1], m = (a.y + b.y) / 2; h += `<path d="M${a.x} ${a.y}C${a.x} ${m} ${b.x} ${m} ${b.x} ${b.y}" class="${i < cur ? 'on' : ''}"/>` } return `<svg class="tl-c" width="${G.W}" height="${G.H}" aria-hidden="true">${h}</svg>` }
  const placa = () => { const c = conta(), v = Math.round(c.total); return `<button type="button" class="tl-topo" id="tl-topo" aria-label="Você tem ${real(v)} de R$ 1.000. Toque para ver de onde veio."><span id="tl-m">${img('moeda', 30)}<b>${real(v)}</b></span><i><u style="width:${lim(v / META * 100, 0, 100)}%"></u></i><em>${real(META)}</em></button>` };
  const paisagem = cur => ETAPAS.map(([, d], e) => { const L = TRILHA.filter(n => n.e === e), i = L[e === 3 ? 1 : e === 0 ? 4 : 1].i, q = G[i], w = 118, x = lim(q.x + (q.x >= G.W / 2 ? -1 : 1) * 118, w / 2 - 6, G.W - w / 2 + 6); return `<img src="${IMG}${d}.webp" class="tl-v ${Math.abs(i - cur) < 1 ? 'fora' : ''} ${i > cur ? 'longe' : ''}" style="left:${x}px;top:${q.y - 34}px;width:${w}px" alt="" draggable="false">` }).join('');
  function pinta(cur = atual()) {
    const p = $('#tl-p'); if (!p) return; const novaVolta = S.ok.fim, mesNovo = S.ok.ativar && !ativoAgora(), rep = !mesNovo && !novaVolta && clientes().find(x => x.falta <= 0 && !x.chamou);
    G = geo(p.clientWidth); p.style.height = G.H + 'px'; const hd = $('header'); p.parentNode.style.setProperty('--tl-topo', hd && getComputedStyle(hd).position === 'sticky' ? hd.offsetHeight + 'px' : 'env(safe-area-inset-top,0px)');
    p.innerHTML = caminho(cur) + paisagem(cur) + ETAPAS.map(([t], e) => `<div class="tl-e tl-${e} ${TRILHA[cur].e < e ? 'longe' : ''}" style="top:${G.faixa[e]}px"><small>Etapa ${e + 1} de 4</small><b>${t}</b></div>`).join('') + bolinhas(cur) + `<button type="button" class="tl-eu" id="tl-eu" aria-label="Mudar a minha pessoinha">${boneco()}</button>`;
    $('#tl-cab').innerHTML = placa() + (mesNovo ? `<div class="tl-mes"><p><b>Mês novo.</b> Ative para os ganhos da sua mesa continuarem.</p><button type="button" id="tl-at">Já ativei</button></div>` : '') + (rep ? `<div class="tl-mes"><p><b>${esc(rep.n)}</b> comprou há ${REPOR - rep.falta} dias. Que tal um oi?</p><button type="button" id="tl-rp">Mandar</button></div>` : '') + (novaVolta ? `<button type="button" class="btn v" id="tl-nv">Começar outra volta</button>` : '');
    $$('.tl-n').forEach(b => b.onclick = () => abre(+b.dataset.i)); $('#tl-eu').onclick = () => andando || monta(); $('#tl-topo').onclick = extrato;
    if (mesNovo) $('#tl-at').onclick = () => { S.ativo = mes(hoje()); grava(); reg('mes'); pinta() }; if (novaVolta) $('#tl-nv').onclick = outraVolta; if (rep) $('#tl-rp').onclick = () => andando || conversa(passo(cur), 'tl-' + TRILHA[cur].e, 1);
    poe(onde < 0 ? cur : onde);
  }
  function poe(i) { onde = i; const e = $('#tl-eu'), q = G[i]; if (!e) return; e.style.transition = 'none'; e.style.transform = `translate(${q.ex}px,${q.y}px)`; e.className = 'tl-eu' + (q.ex > q.x ? ' esq' : '') }
  const centra = (i, suave) => { const p = $('#tl-p'); if (p && G) scrollTo({ top: Math.max(0, p.getBoundingClientRect().top + scrollY + G[i].y - innerHeight * .46), behavior: suave && !CALMO ? 'smooth' : 'auto' }) };
  function tela() {
    if (!S.av || !S.ini) return comeco(); K.topo('#', 'Meus primeiros R$ 1.000'); onde = -1; andando = false;
    K.tela(`<h1 class="tl-h1">Meus primeiros R$ 1.000</h1><div class="tl"><div class="tl-cab" id="tl-cab"></div><div class="tl-p" id="tl-p"></div><p class="np-aviso">Conta de exemplo, pelas regras do plano, com o que você anotou. Não é promessa de ganho: o que vale é o que aparece no escritório virtual.</p></div>`);
    pinta(); centra(onde); vesteAgora(); document.fonts && document.fonts.ready.then(() => $('#tl-p') && !andando && !$('#tl-f') && (pinta(), centra(onde)));
  }
  let lg = 0; addEventListener('resize', () => { const p = $('#tl-p'); if (!p || andando || p.clientWidth === lg) return; lg = p.clientWidth; pinta() });

  /* ---------- a comemoração: a bolinha pula, a moeda voa, a pessoinha anda até a próxima ---------- */
  const confete = (x, y, n = 26) => { if (CALMO) return; const c = document.createElement('div'); c.className = 'tl-cf'; c.style.cssText = `left:${x}px;top:${y}px`; c.innerHTML = [...Array(n)].map((_, i) => { const a = i / n * 6.283 + Math.random() * .4, d = 70 + Math.random() * 110; return `<i style="--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 60}px;--g:${Math.random() * 720 - 360}deg;background:${['#ffd24a', '#ff5fa8', '#19c29d', '#ff8a3d', '#c9a2ff'][i % 5]};animation-delay:${Math.random() * .08}s"></i>` }).join(''); document.body.appendChild(c); setTimeout(() => c.remove(), 1500) };
  const fala = t => { const e = $('#tl-eu'); if (!e) return; const b = document.createElement('span'); b.className = 'tl-bal'; b.textContent = t; e.appendChild(b); setTimeout(() => b.remove(), 1700) };
  function sobe(de, ate) { const b = $('#tl-m b'), u = $('.tl-topo u'); if (!b || Math.round(de) === Math.round(ate)) return; u.style.width = lim(ate / META * 100, 0, 100) + '%'; const t0 = performance.now(), f = t => { const k = lim((t - t0) / 900, 0, 1); b.textContent = real(de + (ate - de) * (1 - (1 - k) ** 3)); if (k < 1 && b.isConnected) requestAnimationFrame(f) }; requestAnimationFrame(f) }
  function moedas(el, n = 5) { const a = el.getBoundingClientRect(), z = $('#tl-m img').getBoundingClientRect(); if (CALMO) return; for (let i = 0; i < n; i++) { const m = document.createElement('img'); m.src = IMG + 'moeda.webp'; m.className = 'tl-mo'; m.style.cssText = `left:${a.left + a.width / 2 - 17}px;top:${a.top + a.height / 2 - 17}px`; document.body.appendChild(m); m.animate([{ transform: 'translate(0,0) scale(.4)' }, { transform: `translate(${(i - (n - 1) / 2) * 30}px,-58px) scale(1.1)`, offset: .35 }, { transform: `translate(${z.left + z.width / 2 - a.left - a.width / 2}px,${z.top + z.height / 2 - a.top - a.height / 2}px) scale(.75)`, opacity: 1, offset: .96 }, { opacity: 0 }], { duration: 950, delay: i * 70, easing: 'ease-in-out', fill: 'both' }).onfinish = () => m.remove() } }
  /* i = bolinha mexida; antes = R$ antes; aviso = frase curta */
  async function cumpriu(i, antes, aviso) {
    const c = conta(), velho = onde; await fecha(); if (!$('#tl-p')) return; andando = true; const vai = atual(); pinta(velho >= 0 ? velho : vai); const el = $(`.tl-n[data-i="${i}"]`), eu = $('#tl-eu'), feito = passo(i).feito, dif = c.total - antes; $('#tl-m b').textContent = real(antes); $('.tl-topo u').style.width = lim(antes / META * 100, 0, 100) + '%';
    if (el && feito) el.classList.add('ok', 'pula'); try { navigator.vibrate && navigator.vibrate(18) } catch (e) { }
    const r = el.getBoundingClientRect(); if (feito) confete(r.left + r.width / 2, r.top + r.height / 2); if (dif >= 1) { moedas(el); setTimeout(() => sobe(antes, c.total), 700) }
    eu.classList.add('festa'); fala(aviso || VIVA[(S.dias.length + i) % VIVA.length]); await espera(CALMO ? 500 : 1500); if (!$('#tl-p')) return; eu.classList.remove('festa'); cartao(); if (feito && vai !== i) { el.classList.remove('ag'); el.classList.add('indo') }
    if (vai !== velho) await anda(velho, vai); andando = false; if (!$('#tl-p')) return; onde = vai; pinta(); centra(vai, 1); if (vai === FIM) await traz(4); if (TRILHA[vai].k === 'presente' || (vai === FIM && chegou(c))) { await espera(500); if (!$('#tl-f') && $('#tl-p')) abre(vai) }
  }
  /* no passo de uma pessoa andando, bolinha por bolinha; se for longe, vai direto */
  async function anda(de, ate) {
    if (CALMO || ate < de || ate - de > 4) return; const e = $('#tl-eu');
    for (let i = de; i < ate; i++) { const a = G[i], b = G[i + 1]; if (!$('#tl-eu')) return; const ms = Math.hypot(b.ex - a.ex, b.y - a.y) / 105 * 1000; e.classList.add('anda'); e.classList.toggle('esq', b.ex < a.ex); e.style.transition = `transform ${ms}ms linear`; e.style.transform = `translate(${b.ex}px,${b.y}px)`; centra(i + 1, 1); $$('.tl-c path')[i].classList.add('on'); await espera(ms) }
    e.classList.remove('anda');
  }

  /* ---------- o cartão que sobe (um por vez; o voltar do celular fecha) ---------- */
  let pula = 0, foco = null;
  function folha(h, cl = '') {
    let f = $('#tl-f'); if (!f) { foco = document.activeElement; f = document.createElement('div'); f.id = 'tl-f'; document.body.appendChild(f); f.addEventListener('click', e => { if (e.target === f && !f.classList.contains('cheia')) fecha() }); try { history.pushState({ tr: 1 }, '') } catch (e) { } document.documentElement.classList.add('tl-trava'); [...document.body.children].forEach(e => { if (e !== f && !e.inert && !e.matches('script,style,.toast')) { e.inert = true; e.dataset.tli = 1 } }) }
    f.className = 'tl-f ' + cl; f.innerHTML = `<div class="tl-fc" role="dialog" aria-modal="true" tabindex="-1">${cl.includes('cheia') ? '' : '<button type="button" class="tl-x" aria-label="Fechar">✕</button>'}${h}</div>`; const x = f.querySelector('.tl-x'); if (x) x.onclick = () => fecha(); f.firstChild.focus({ preventScroll: true }); return f;
  }
  function tira() { const f = $('#tl-f'); if (!f) return; f.remove(); document.documentElement.classList.remove('tl-trava'); $$('[data-tli]').forEach(e => { e.inert = false; delete e.dataset.tli }); if (foco && foco.isConnected) foco.focus({ preventScroll: true }) }
  async function fecha() { if (!$('#tl-f')) return; tira(); if (history.state && history.state.tr) { pula++; history.back(); await espera(60) } }
  addEventListener('popstate', () => { if (pula > 0) { pula--; return } tira() }); addEventListener('hashchange', tira);
  addEventListener('keydown', e => { if (e.key === 'Escape' && $('#tl-f') && !$('#tl-f').classList.contains('cheia')) fecha() });
  const cab = (ic, t, s) => `<div class="tl-ic">${img(ic, 104)}</div><h2>${t}</h2>${s ? `<p>${s}</p>` : ''}`;

  function abre(i) {
    if (andando) return; const p = passo(i), t = 'tl-' + p.e; reg('abriu', { tipo: p.k, i });
    if (p.k === 'ativar') return ativar(p, t); if (p.k === 'fala') return p.feito ? conversa(p, t, 1) : conversa(p, t); if (p.k === 'venda') return venda(p, t); if (p.k === 'convite') return convite(p, t); if (p.k === 'presente') return presente(p, t); return final(p, t);
  }
  function ativar(p, t) {
    const f = folha(cab('i-ativar', p.feito ? 'O seu mês está ativo' : 'Ative o seu mês', p.feito ? 'Os seus ganhos deste mês estão valendo.' : 'R$ 100 em produtos para você usar ou vender. É o que faz os seus ganhos valerem.') + (p.feito ? '<button type="button" class="tl-b" data-a="x">Continuar</button>' : `<button type="button" class="tl-b" data-a="ok">Já ativei</button><details class="tl-como"><summary>Como eu ativo?</summary><ol><li>Entre no escritório virtual.</li><li>Faça um pedido de R$ 100 ou mais.</li><li>No tipo do pedido, escolha <b>Ativação</b>. Recompra não ativa.</li></ol></details><button type="button" class="tl-l" data-a="sta">O meu plano é o Starter</button>`), t);
    f.onclick = e => { const a = e.target.dataset && e.target.dataset.a; if (!a) return; if (a === 'x') return fecha(); const v = conta().total; if (a === 'sta') S.plano = 'sta'; else S.ativo = mes(hoje()); S.ok.ativar = 1; hojeFoi(); grava(); reg('ativar'); cumpriu(p.i, v, 'Mês ativo!') };
  }
  /* a mensagem pronta, com um botão só */
  const manual = (x, lk) => x[3] ? lk ? x[2] + '\n' + lk : x[2].replace(/:$/, '.') : x[2];
  function sugere(k) {
    const rep = clientes().find(x => x.falta <= 0 && !x.chamou); if (rep) return { t: esc(rep.n), s: `Comprou há ${REPOR - rep.falta} dias. Pode estar acabando.`, m: `Oi, ${rep.n}! Tudo bem? Lembrei de você.\nJá faz quase um mês que você levou os seus produtos. Como está sendo com eles?\nSe estiver acabando, me fala que eu separo o próximo para você não ficar sem.`, rep };
    const x = QUEM[(k + S.outra * 5) % QUEM.length], lk = (K.L && K.L().loja) || ''; return { t: x[0], s: x[1], m: manual(x, lk) };
  }
  const balao = m => `<div class="tl-msg"><p>${esc(m).replace(/(?:https?:\/\/)?((?:www\.)?[\w.-]*kaiabi[\w-]*\.com[^\s<]*)/g, '<u>$1</u>').replace(/\n/g, '<br>')}</p></div>`;
  const zap = '<button type="button" class="tl-b" data-a="vai"><span aria-hidden="true">📲</span> Mandar no WhatsApp</button>';
  function conversa(p, t, extra) {
    const f0 = extra ? 3 : p.f, x = sugere(p.e * 3 + (extra ? S.outra : f0)), f = folha(`<div class="tl-pts" aria-hidden="true">${[0, 1, 2].map(k => `<i class="${k < f0 ? 'on' : ''}"></i>`).join('')}</div><small class="tl-q">${extra ? 'Mais uma pessoa' : `Pessoa ${f0 + 1} de 3`}</small><h2>${x.t}</h2><p>${x.s}</p>${balao(x.m)}${zap}<button type="button" class="tl-l" data-a="outra">Pensar em outra pessoa</button>`, t);
    f.onclick = async e => { const a = (e.target.closest('[data-a]') || { dataset: {} }).dataset.a; if (a === 'outra') { S.outra++; grava(); return conversa(p, t, extra) } if (a !== 'vai') return; const ok = await K.enviar(K.ehCelular() ? 'apps' : 'wa', x.m, 'loja'); if (!ok) return; const v = conta().total; if (x.rep) S.cli[x.rep.i].u = hoje(); hojeFoi(); if (!extra) S.ok['f' + p.e] = f0 + 1; else S.outra++; grava(); reg('fala', { e: p.e }); if (extra) { await fecha(); pinta(); return toast('Boa! Uma conversa a mais.') } if (f0 + 1 >= 3) return cumpriu(p.i, v, '3 conversas!'); conversa(passo(p.i), t) };
  }
  function venda(p, t) {
    const falta = p.q - p.f, f = folha(cab('i-venda', p.feito ? 'Feito! Vendeu mais?' : p.f ? `Falta ${plural(falta, 'cliente', 'clientes')}` : `Atenda ${plural(p.q, 'cliente', 'clientes')}`, p.feito ? 'Cada compra conta para as próximas bolinhas.' : 'Alguém comprou um produto com você? Conte aqui.') + `<button type="button" class="tl-b" data-a="sim">Alguém comprou!</button><button type="button" class="tl-b o" data-a="nao">Ainda não. Chamar alguém</button>${AUTO ? '<p class="tl-pq">Compra pelo link da sua loja entra sozinha.</p>' : ''}`, t);
    f.onclick = e => { const a = e.target.dataset && e.target.dataset.a; if (a === 'sim') anota(p, t); if (a === 'nao') conversa({ ...p, k: 'fala' }, t, 1) };
  }
  function anota(p, t) {
    let v = 150, j = 'c'; const conhec = [...new Set(S.cli.map(x => nome(x.n)).filter(Boolean))].slice(-12), f = folha(`<h2>Quem comprou?</h2><input id="tl-nm" maxlength="24" autocomplete="off" enterkeyhint="done" placeholder="Primeiro nome" aria-label="Primeiro nome de quem comprou" list="tl-dl"><datalist id="tl-dl">${conhec.map(n => `<option value="${esc(n)}">`).join('')}</datalist><p class="tl-pq">Com o nome, eu lembro você quando estiver na hora de essa pessoa repor.</p><h3>Quanto levou?</h3><div class="tl-ch" role="group" aria-label="Valor da compra">${[100, 150, 200, 300].map(x => `<button type="button" data-v="${x}" aria-pressed="${x === v}">${real(x)}</button>`).join('')}</div><input id="tl-vl" inputmode="numeric" maxlength="6" placeholder="Outro valor" aria-label="Outro valor em reais">${AUTO ? '' : '<label class="tl-lk"><input type="checkbox" id="tl-j"> Foi pelo link da minha loja</label>'}<button type="button" class="tl-b" data-a="ok">Pronto</button>`, t);
    const marca = x => $$('[data-v]', f).forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === x)); f.querySelector('#tl-vl').oninput = e => { const q = +e.target.value.replace(/\D/g, ''); e.target.value = q || ''; v = q || 150; marca(q ? 0 : 150) };
    f.onclick = e => { const b = e.target; if (b.dataset && b.dataset.v) { v = +b.dataset.v; f.querySelector('#tl-vl').value = ''; return marca(v) } if (!b.dataset || b.dataset.a !== 'ok') return; const antes = conta(), k = f.querySelector('#tl-j'); if (k && k.checked) j = 'l'; S.cli = [...S.cli, { n: nome(f.querySelector('#tl-nm').value), v, j, d: hoje() }]; const sobra = S.cli.length - 300; if (sobra > 0) { S.cli = S.cli.slice(sobra); S.corte = Math.max(0, S.corte - sobra) } hojeFoi(); grava(); reg('venda'); const d = conta().total - antes.total; cumpriu(p.i, antes.total, d >= 1 ? `Mais ${real(d)}!` : 'A ativação voltou!') };
  }
  function convite(p, t) {
    const lk = K.L ? K.L().convite : '', m = `Oi! Separei uma apresentação curta que tem muito a ver com você. Assiste com som 🎧 e me conta o que achou:\n${lk}`, f = folha(`${cab('i-convite', p.feito ? 'Convite mandado' : 'Convide 1 pessoa', p.feito ? 'Quer convidar mais alguém? A cadeira é sempre bem-vinda.' : 'Alguém que já usa, ou que quer um dinheiro a mais. O convite explica tudo por você.')}${balao(m)}${zap}`, t);
    f.onclick = async e => { if (!e.target.closest('[data-a="vai"]')) return; const ok = await K.enviar(K.ehCelular() ? 'apps' : 'wa', m, 'convite'); if (!ok) return; const v = conta().total; hojeFoi(); const novo = !p.feito; S.ok['c' + p.e] = 1; grava(); reg('convite', { e: p.e }); novo ? cumpriu(p.i, v, 'Convite enviado!') : fecha() };
  }
  const figura = (cl = '') => `<div class="tl-fig gr ${cl}">${boneco('g')}</div>`;
  function presente(p, t) {
    if (p.feito) return folha(`${figura('festa')}<h2>Você ganhou ${PREMIO[p.e]}</h2><p>Presente da etapa ${p.e + 1}.</p><button type="button" class="tl-b" data-a="x">Continuar</button>`, t).onclick = e => { if (e.target.dataset.a) fecha() };
    const falta = TRILHA.filter(n => n.e === p.e && n.i < p.i && !passo(n.i).feito); if (falta.length) { const q = falta[0]; return folha(cab('i-presente', 'Um presente para você', `Abre quando você terminar a etapa ${p.e + 1}. Falta ${plural(falta.length, 'bolinha', 'bolinhas')}.`) + `<button type="button" class="tl-b" data-a="x">Ir para a próxima</button>`, t).onclick = e => { if (e.target.dataset.a) fecha().then(() => { centra(q.i, 1); setTimeout(() => abre(q.i), 450) }) } }
    traz(p.e + 1); const f = folha(`<button type="button" class="tl-cx" data-a="abre" aria-label="Abrir o presente">${img('i-presente', 200)}</button><h2>Etapa ${p.e + 1} completa!</h2><p>Toque no presente para abrir.</p>`, t + ' cheia');
    f.onclick = async e => { const a = (e.target.closest('[data-a]') || { dataset: {} }).dataset.a; if (a === 'abre') { const b = f.querySelector('.tl-cx'); if (b.classList.contains('treme')) return; b.classList.add('treme'); const [f3] = await Promise.all([traz(Math.max(S.usa, p.e + 1)), espera(CALMO ? 100 : 650)]); if (!b.isConnected) return; S.ok['p' + p.e] = 1; S.usa = Math.max(S.usa, p.e + 1); FIG = f3; vesteAgora(); hojeFoi(); grava(); reg('presente', { e: p.e }); const c = conta(); folha(`${figura('festa g')}<h2>Você ganhou ${PREMIO[p.e]}!</h2><p>${plural(c.clientes, 'cliente', 'clientes')} e ${real(c.total)} até aqui.</p><button type="button" class="tl-b" data-a="segue">Vestir e continuar</button>`, t + ' cheia'); confete(innerWidth / 2, innerHeight * .36, 44) } if (a === 'segue') cumpriu(p.i, conta().total, 'Olha eu!') };
  }
  function final(p, t) {
    const c = conta(); if (!chegou(c)) { const falta = META - Math.round(c.total), q = Math.ceil(falta / (S.plano === 'sta' ? 60 : 75)); return folha(cab('i-fim', `Faltam ${real(falta)}`, `Dá ${plural(q, 'cliente', 'clientes')} de R$ 150.`) + `<button type="button" class="tl-b" data-a="sim">Alguém comprou!</button><button type="button" class="tl-b o" data-a="nao">Chamar alguém</button>`, t).onclick = e => { const a = e.target.dataset.a; if (a === 'sim') anota(p, t); if (a === 'nao') conversa({ ...p, k: 'fala' }, t, 1) } }
    const n = dias(S.ini, hoje()) + 1, ja = S.ok.fim; if (!ja) { S.ok.fim = 1; S.usa = 4; vesteAgora(); S.fim = [...S.fim, { d: hoje(), n, v: Math.round(c.total) }].slice(-24); hojeFoi(); grava(); reg('chegou', { n }) }
    const f = folha(`${figura('festa g')}<h2>${real(c.total)}. Você chegou!</h2><p>Você levou ${plural(n, 'dia', 'dias')} e atendeu ${plural(c.clientes, 'cliente', 'clientes')}. A coroa é sua.</p><button type="button" class="tl-b" data-a="nova">Começar outra volta</button><button type="button" class="tl-l" data-a="x">Ficar olhando a minha trilha</button>`, t + ' cheia'); confete(innerWidth / 2, innerHeight * .34, 60); setTimeout(() => $('#tl-f') && confete(innerWidth / 2, innerHeight * .3, 50), 700);
    f.onclick = async e => { const a = e.target.dataset.a; if (a === 'x') { await fecha(); onde = FIM; pinta() } if (a === 'nova') outraVolta() };
  }
  async function outraVolta() { await fecha(); S = { ...S, volta: S.volta + 1, ini: hoje(), corte: S.cli.length, ok: {} }; grava(); reg('volta', { n: S.volta }); tela() }

  /* ---------- quem é você, e de onde veio o dinheiro ---------- */
  function comeco() {
    K.topo('#', 'Meus primeiros R$ 1.000'); K.tela(`<div class="tl-ini"><h1>Os seus primeiros R$&nbsp;1.000</h1><p class="lead">Uma trilha, uma bolinha por vez. No fim dela, 14 clientes e R$ 1.000.</p><div class="tl-fig gr g">${S.av ? boneco('g') : `<i style="background-image:url(${IMG}eu-ag.webp)"></i>`}</div><button type="button" class="tl-b" id="tl-vai">${S.av ? 'Começar' : 'Montar a minha pessoinha'}</button>${S.av ? '<button type="button" class="tl-l" id="tl-mu">Mudar a minha pessoinha</button>' : ''}<p class="np-aviso">Conta de exemplo, com compras de R$ 150. Não é promessa de ganho.</p></div>`);
    const vai = () => { S.ini = S.ini || hoje(); grava(); reg('comecou'); tela(); setTimeout(() => fala('Vamos?'), 400) }; if (S.av) vesteAgora(); $('#tl-vai').onclick = () => S.av ? vai() : monta(vai); const m = $('#tl-mu'); if (m) m.onclick = () => monta(); if (!S.av) monta(vai);
  }
  /* o montador, em tela cheia: na primeira vez, já abre; depois, é só tocar na pessoinha */
  async function monta(depois) {
    const f = folha('<div class="mb-lugar"><div class="mb-espera"><i></i><p>Preparando a sua pessoinha…</p></div></div>', 'cheia monta'), l = f.querySelector('.mb-lugar'), nova = !S.av, fim = async a => { const mudou = JSON.stringify(a) !== JSON.stringify(S.av); S.av = a; if (mudou) { Object.keys(PRE).forEach(k => delete PRE[k]); grava(); reg('pessoinha', { roupa: a.roupa, cab: a.cab }) } const v = vesteAgora(); await Promise.race([v, espera(2500)]); await fecha(); if (depois) depois(); else { cartao(); if (mudou && $('#tl-eu')) { fala('Gostei!'); $('#tl-eu').classList.add('festa'); setTimeout(() => $('#tl-eu') && $('#tl-eu').classList.remove('festa'), 1500) } else if (!$('#tl-eu')) comeco() } };
    try { const m = await MB(); if (!l.isConnected) return; await m.montador(l, { av: S.av || m.PADRAO, usa: S.usa, inicio: nova ? 'prontas' : 'roupa', titulo: nova ? 'Monte a sua pessoinha' : 'A sua pessoinha', frase: nova ? 'Ela vai com você na trilha.' : '', botao: depois ? 'Começar a trilha' : 'Pronto', fechar: nova ? null : fim, pronto: fim }) }
    catch (e) { semTres = true; if (!l.isConnected) return; l.innerHTML = `<div class="tl-ini mb-sem"><h1>Quem vai com você?</h1><div class="tl-cs">${[['a', 5, 2], ['b', 3, 0], ['c', 6, 0], ['d', 1, 8], ['e', 9, 0], ['f', 2, 8]].map(([k, p, c]) => `<button type="button" data-p="${p}" data-c="${c}" aria-label="Pessoinha ${k}"><img src="${IMG}cara-${k}.webp" width="120" height="120" alt=""></button>`).join('')}</div></div>`; l.onclick = e2 => { const b = e2.target.closest('[data-p]'); if (b) fim({ pele: +b.dataset.p, cabCor: +b.dataset.c }) } }
  }
  function extrato() {
    if (andando) return; const c = conta(), L = clientes(), rec = S.cli.map((x, i) => [x, i]).slice(S.corte || 0).reverse(), lin = (t, v) => `<li><span>${t}</span><b>${real(v)}</b></li>`;
    const f = folha(`<h2>${real(c.total)}</h2><p>${plural(S.dias.length, 'dia', 'dias')} na trilha. ${chegou(c) ? 'Você chegou!' : `Faltam ${real(META - Math.round(c.total))}.`}</p><ul class="tl-ex">${lin('Clientes que você atendeu', c.lucro)}${lin('Compras pelo seu link', c.link)}${lin('Pessoas ativas na sua mesa', c.rede)}</ul>${rec.length ? `<h3>Meus clientes</h3><ul class="tl-ex">${rec.slice(0, 20).map(([x, i]) => { const q = L.find(y => y.i === i); return `<li><span>${esc(x.n || 'Sem nome')}<small>${x.d.split('-').reverse().slice(0, 2).join('/')} · ${real(x.v)}${q ? q.falta <= 0 ? ' · hora de repor' : ` · repor em ${plural(q.falta, 'dia', 'dias')}` : ''}</small></span><button type="button" data-x="${i}">Tirar</button></li>` }).join('')}</ul>` : ''}<h3>Meu plano</h3><div class="tl-ch tres" role="group" aria-label="Meu plano">${Object.entries(PL).map(([k, n]) => `<button type="button" data-p="${k}" aria-pressed="${S.plano === k}">${n}</button>`).join('')}</div><p class="tl-pq">Na compra do mês, os primeiros R$ 100 são em preço cheio e o resto com 50% de desconto (no Starter, 40%). Por isso a primeira venda soma menos.</p>`, 'tl-3');
    f.onclick = e => { const d = e.target.dataset || {}; if (d.p) { S.plano = d.p; grava(); pinta(); return extrato() } if (d.x) { if (!d.c) { e.target.dataset.c = 1; e.target.textContent = 'Tirar mesmo?'; return } S.cli.splice(+d.x, 1); grava(); onde = -1; pinta(); extrato() } };
  }

  /* ---------- o cartão no Início ---------- */
  function cartao() {
    const a = $('.ds-ini'); if (!a) return; const c = conta(), i = S.ini ? atual() : 0, v = Math.round(c.total), p = passo(i);
    a.className = 'tl-ini-c ds-ini'; a.innerHTML = `<span class="tl-fig p" aria-hidden="true">${S.av && (FIG || semTres) ? boneco() : img('i-fim', 60)}</span><span class="tl-ct"><small>Meus primeiros R$\u00a01.000</small><b>${!S.ini ? 'Comece a sua trilha' : S.ok.fim ? 'Você chegou! Outra volta?' : NOME(p)}</b><i><u style="width:${lim(v / META * 100, 0, 100)}%"></u></i></span><em aria-hidden="true">›</em>`;
  }
  const abrir = h => { le(); if (h !== 'desafio') history.replaceState(null, '', '#desafio'); tela() };
  window.KDESAFIO = { abrir, conta, clientes, passo, atual, cartao, TRILHA, QUEM, _teste: (s, a) => { S = { ...VAZIO, ...s }; AUTO = a || null; leu = true; FIG = null; Object.keys(PRE).forEach(k => delete PRE[k]) }, _s: () => S };
  try { cartao(); daGaveta() } catch (e) { }
}
