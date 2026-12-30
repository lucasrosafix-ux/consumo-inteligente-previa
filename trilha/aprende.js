/* A aula de uma bolinha das trilhas de aprender (Detox, Desparasitação…): uma tela por vez, um botão por tela.
   O conteúdo vem de portal/trilhas.json; aqui só estão os jeitos de mostrar cada tipo de passo. Quem abre: aprende() em portal/desafio.js.
   Errou uma pergunta? A resposta certa aparece com o porquê, e a pergunta volta no fim. Ninguém perde nada nem recomeça. */
const POS = ['Isso!', 'Mandou bem!', 'É assim!', 'Boa!', 'Certinho!'], QUASE = ['Quase!', 'Foi por pouco.', 'Agora você já sabe.'];
export function aula(el, p, c) {
  const { esc, KI, assunto: A } = c, foto = x => x.img ? `<img src="${KI}${x.img}" alt="${esc(x.n || '')}" draggable="false">` : `<span class="ap-em" aria-hidden="true">${x.ic}</span>`; let vivo = true, certas = 0, n = 0;
  /* cada passo vira uma fila de telas */
  const per = (q, x = {}) => ({ t: 'per', q, ...x }), FILA = { short: () => [{ t: 'video' }, ...p.q.map(q => per(q))], cartas: () => [{ t: 'cartas' }], quiz: () => p.q.map(q => per(q)), semana: () => [{ t: 'semana' }], pode: () => p.itens.map((i, k) => ({ t: 'pode', i, k })), dito: () => p.itens.map((i, k) => ({ t: 'dito', i, k })), resposta: () => p.itens.map(i => per({ p: i.d, o: i.o, c: i.c, x: i.x }, { bal: 1 })), manda: () => [{ t: 'manda' }], prova: () => p.q.map(q => per(q, { prova: 1 })), fim: () => [{ t: 'fim' }] };
  let fila = FILA[p.k](), i = 0; const total = fila.length;
  el.innerHTML = `<header class="ap-h"><button type="button" class="ap-x" aria-label="Sair">✕</button><i role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Progresso"><u></u></i></header><div class="ap-c" tabindex="-1"></div><footer class="ap-f"></footer>`;
  const C = el.querySelector('.ap-c'), F = el.querySelector('.ap-f'), U = el.querySelector('.ap-h u'); el.querySelector('.ap-x').onclick = () => { vivo = false; c.sair() };
  const barra = () => { const v = Math.min(100, n / total * 100); U.style.width = v + '%'; U.parentNode.setAttribute('aria-valuenow', Math.round(v)) };
  const botao = (t, f, cl = '') => { F.className = 'ap-f'; F.innerHTML = `<button type="button" class="tl-b ${cl}">${t}</button>`; F.firstChild.onclick = f }, espera = t => { F.className = 'ap-f'; F.innerHTML = `<button type="button" class="tl-b" disabled>${t}</button>` };
  const segue = () => { if (!vivo) return; i++; if (i < fila.length) mostra(); else if (p.k === 'prova' && certas < p.corte) refaz(); else { vivo = false; c.acabou() } };
  function resultado(ok, x, volta) {
    if (ok) { certas++; n++ } else if (volta) fila.push(volta); if (!ok && !volta) n++; barra(); try { navigator.vibrate && navigator.vibrate(ok ? 14 : [30, 40, 30]) } catch (e) { }
    F.className = 'ap-f ' + (ok ? 'bom' : 'quase'); F.innerHTML = `<div role="status"><b>${ok ? POS[n % POS.length] : QUASE[i % QUASE.length]}</b><p>${esc(x)}</p></div><button type="button" class="tl-b">Continuar</button>`; const b = F.querySelector('button'); b.onclick = segue; b.focus({ preventScroll: true });
    if (ok) { const m = C.querySelector('.certa'); if (m) { const r = m.getBoundingClientRect(); c.confete(r.left + r.width / 2, r.top + r.height / 2, 14) } }
  }
  function refaz() { C.innerHTML = `<div class="ap-meio">${c.img('i-prova', 130)}<h2>Você acertou ${certas} de ${total}</h2><p>Com ${p.corte}, você passa. Vamos mais uma vez? Agora você já viu as respostas.</p></div>`; botao('Tentar de novo', () => { fila = FILA.prova(); i = 0; certas = 0; n = 0; barra(); mostra() }) }
  const TELA = {
    per({ q, bal, prova }, tela) {
      const L = q.o.map((t, k) => [t, k]); for (let a = L.length - 1; a > 0; a--) { const b = Math.floor(Math.random() * (a + 1));[L[a], L[b]] = [L[b], L[a]] }
      C.innerHTML = bal ? `<small class="ap-s">${esc(p.t)}</small><div class="ap-bal ele"><p>${esc(q.p)}</p></div><div class="ap-op resp">${L.map(([t, k]) => `<button type="button" data-k="${k}">${esc(t)}</button>`).join('')}</div>` : `<h2>${esc(q.p)}</h2><div class="ap-op">${L.map(([t, k]) => `<button type="button" data-k="${k}">${esc(t)}</button>`).join('')}</div>`; espera(bal ? 'Escolha uma resposta' : 'Toque numa opção');
      C.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const ok = +b.dataset.k === q.c; C.querySelectorAll('[data-k]').forEach(x => { x.disabled = true; if (+x.dataset.k === q.c) x.classList.add('certa'); else if (x === b) x.classList.add('errada'); else x.classList.add('apaga') }); resultado(ok, q.x, prova || ok || tela.vez ? null : { ...tela, vez: 1 }) });
    },
    video() {
      C.innerHTML = `<div class="ap-v"><video playsinline preload="metadata" src="${c.video(p.v)}#t=2"></video><button type="button" class="ap-play" aria-label="Tocar o vídeo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></button><i><u></u></i></div>${p.live ? `<a class="tl-l" href="https://www.youtube.com/watch?v=${esc(p.live.replace(/^yt-/, ''))}" target="_blank" rel="noopener">Ver a live completa</a>` : ''}`;
      const v = C.querySelector('video'), b = C.querySelector('.ap-play'), u = C.querySelector('.ap-v u'); let livre = false; const libera = () => { if (livre || !vivo) return; livre = true; botao('Continuar', () => { v.pause(); n++; barra(); segue() }) }; espera(`Assista, são ${p.seg} segundos`);
      const toca = () => { if (v.paused) v.play().then(() => { b.hidden = true }).catch(() => { }); else { v.pause(); b.hidden = false } }; b.onclick = v.onclick = toca; let foi = false; v.onplay = () => { if (!foi) { foi = true; if (v.currentTime > 1) v.currentTime = 0 } }; v.ontimeupdate = () => { if (!v.duration || !foi) return; u.style.width = v.currentTime / v.duration * 100 + '%'; if (v.currentTime / v.duration > .7) libera() }; v.onended = () => { b.hidden = false; libera() }; v.onerror = () => { b.hidden = true; C.querySelector('.ap-v').classList.add('sem'); C.querySelector('.ap-v').insertAdjacentHTML('beforeend', '<p>O vídeo não abriu agora. Pode seguir, ele fica guardado em Shorts.</p>'); libera() };
      setTimeout(() => { if (!livre && vivo && C.contains(v)) F.insertAdjacentHTML('beforeend', '<button type="button" class="tl-l" data-pula>Já assisti</button>'), F.querySelector('[data-pula]').onclick = () => { v.pause(); n++; barra(); segue() } }, 6000);
    },
    cartas() {
      C.innerHTML = `<h2>${esc(p.t)}</h2><p>${esc(p.s)}</p><div class="ap-ca">${p.itens.map((x, k) => `<button type="button" data-k="${k}" aria-expanded="false">${foto(x)}<span><b>${esc(x.n)}</b><small>${esc(x.s)}</small><em>${esc(x.x)}</em></span></button>`).join('')}</div>${p.nota ? `<p class="ap-n">${esc(p.nota)}</p>` : ''}`; const vi = new Set(), falta = () => p.itens.length - vi.size; espera(`Toque nos ${p.itens.length}`);
      C.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const a = b.getAttribute('aria-expanded') !== 'true'; C.querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-expanded', x === b && a)); b.classList.add('vi'); vi.add(b.dataset.k); if (!falta()) botao('Entendi', () => { n++; barra(); segue() }); else espera(`Falta${falta() > 1 ? 'm' : ''} ${falta()}`) });
    },
    semana() {
      C.innerHTML = `<h2>${esc(p.t)}</h2><div class="ap-se" tabindex="0" role="group" aria-label="Os dias">${p.itens.map((x, k) => `<article>${foto(x)}<small>${esc(x.d)}</small><h3>${esc(x.n)}</h3><p>${esc(x.x)}</p><em>${esc(x.r)}</em></article>`).join('')}</div><div class="ap-pt" aria-hidden="true">${p.itens.map((_, k) => `<i class="${k ? '' : 'on'}"></i>`).join('')}</div>${p.nota ? `<p class="ap-n">${esc(p.nota)}</p>` : ''}`; const T = C.querySelector('.ap-se'), B = C.querySelectorAll('.ap-pt i'); 
      /* quem manda no dia é a conta (dia), não a rolagem: em tela larga o último cartão nunca chega ao meio, e o botão ficava preso em "Próximo dia" */
      const D = [...T.children], q = D.length - 1; let dia = 0, mira = -1, relogio = 0;
      const pinta = () => { B.forEach((x, a) => x.classList.toggle('on', a === dia)); if (dia >= q) botao('Entendi', () => { n++; barra(); segue() }) };
      const perto = () => { if (T.scrollLeft <= 4) return 0; if (T.scrollLeft >= T.scrollWidth - T.clientWidth - 4) return q; const meio = T.scrollLeft + T.clientWidth / 2, d = D.map(x => Math.abs(x.offsetLeft - D[0].offsetLeft + 20 + x.offsetWidth / 2 - meio)); return d.indexOf(Math.min(...d)) };
      const ir = k => { dia = mira = Math.max(0, Math.min(q, k)); pinta(); const x = D[dia], left = x.offsetLeft - D[0].offsetLeft + 20 + x.offsetWidth / 2 - T.clientWidth / 2; T.scrollTo({ left, behavior: c.CALMO ? 'auto' : 'smooth' }); clearTimeout(relogio); relogio = setTimeout(() => { mira = -1 }, 900) };
      T.addEventListener('scroll', () => { if (mira < 0) { dia = perto(); pinta() } }, { passive: true }); ['pointerdown', 'touchstart', 'wheel'].forEach(e => T.addEventListener(e, () => { mira = -1 }, { passive: true }));
      D.forEach((x, k) => x.onclick = () => { if (k !== dia) ir(k) }); T.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); ir(dia + d) } }; botao('Próximo dia', () => ir(dia + 1));
    },
    pode({ i: [t, r, x], k }, tela) {
      C.innerHTML = `<small class="ap-s">${esc(p.t)}</small><div class="ap-pe"><h2>${esc(t)}</h2></div><div class="ap-op tres">${[['sim', '👍', 'Pode'], ['medico', '🩺', 'Fala antes com o médico'], ['nao', '✋', 'Não faz']].map(([v, ic, n2]) => `<button type="button" data-v="${v}"><span aria-hidden="true">${ic}</span>${v === 'nao' && A.n === 'Desparasitação' ? 'Não usa' : n2}</button>`).join('')}</div>`; espera('O que você diria?');
      C.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const ok = b.dataset.v === r; C.querySelectorAll('[data-v]').forEach(y => { y.disabled = true; if (y.dataset.v === r) y.classList.add('certa'); else if (y === b) y.classList.add('errada'); else y.classList.add('apaga') }); resultado(ok, x, ok || tela.vez ? null : { ...tela, vez: 1 }) });
    },
    dito({ i: q }, tela) {
      const L = Math.random() < .5 ? [[q.certa, 1], [q.errada, 0]] : [[q.errada, 0], [q.certa, 1]]; C.innerHTML = `<h2>${esc(p.t)}</h2><div class="ap-op bal">${L.map(([t, k]) => `<button type="button" data-k="${k}">${esc(t)}</button>`).join('')}</div>`; espera('Escolha uma das duas');
      C.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const ok = b.dataset.k === '1'; C.querySelectorAll('[data-k]').forEach(x => { x.disabled = true; x.classList.add(x.dataset.k === '1' ? 'certa' : x === b ? 'errada' : 'apaga') }); resultado(ok, q.x, ok || tela.vez ? null : { ...tela, vez: 1 }) });
    },
    manda() {
      const m = c.msg(p.m); C.innerHTML = `<h2>${esc(p.t)}</h2><p>${esc(p.s)}</p>${c.balao(m)}<p class="ap-n">Quem quiser falar com você deixa o nome no fim do teste, e aparece em Minhas pessoas.</p>`;
      botao('<span aria-hidden="true">📲</span> Mandar no WhatsApp', async () => { const ok = await c.envia(m); if (!ok || !vivo) return; n++; barra(); segue() }); F.insertAdjacentHTML('beforeend', '<button type="button" class="tl-l">Mando depois</button>'); F.lastChild.onclick = () => { n++; barra(); segue() };
    },
    async fim() {
      C.innerHTML = '<div class="ap-meio"><div class="mb-espera"><i></i></div></div>'; espera('Preparando o seu prêmio…'); const fig = await c.premio(); if (!vivo) return; n++; barra();
      C.innerHTML = `<div class="ap-meio">${fig}<h2>Você ganhou ${esc(A.premioNome)}!</h2><p>As mensagens prontas da sua trilha agora puxam este assunto.</p></div>`; c.confete(innerWidth / 2, innerHeight * .34, 50); botao('Usar na minha trilha', () => { vivo = false; c.acabou(true, 'mil') }); F.insertAdjacentHTML('beforeend', '<button type="button" class="tl-l">Ver as trilhas</button>'); F.lastChild.onclick = () => { vivo = false; c.acabou(true, '') };
    },
  };
  function mostra() { const t = fila[i]; C.className = 'ap-c ' + t.t + (c.CALMO ? '' : ' entra'); C.scrollTop = 0; if (!c.CALMO) { void C.offsetWidth } TELA[t.t](t, t); C.focus({ preventScroll: true }) }
  barra(); mostra();
}
