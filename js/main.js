/* Prévia do site da Câmara de Sarapuí.
   As pautas vêm AO VIVO do WordPress da Câmara (API /wp-json). Se não der (sem internet, ou site https lendo
   endereço http), usa a cópia de reserva em dados/pautas-reserva.js. */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const fmtData = d => `${String(d.getDate()).padStart(2, '0')} ${MES[d.getMonth()]} ${d.getFullYear()}`;
  const fmtHora = d => d.getHours() + 'h' + (d.getMinutes() ? String(d.getMinutes()).padStart(2, '0') : '');
  let PAUTAS = [];

  /* ---------- acessibilidade: letra e contraste (salvos) ---------- */
  const raiz = document.documentElement;
  let escala = +(localStorage.getItem('cms-escala') || 1);
  const aplicarEscala = () => { raiz.style.setProperty('--escala', escala); localStorage.setItem('cms-escala', escala); };
  if (escala !== 1) aplicarEscala();
  $$('[data-fonte]').forEach(b => b.addEventListener('click', () => {
    escala = Math.min(1.3, Math.max(.9, +(escala + b.dataset.fonte * .1).toFixed(2))); aplicarEscala();
  }));
  // tema claro/escuro: segue o aparelho até a pessoa escolher (o <head> já aplicou antes de pintar)
  const btnT = $('#btn-tema');
  const marcarTema = () => { const e = raiz.dataset.tema === 'escuro'; btnT.setAttribute('aria-pressed', e); btnT.setAttribute('aria-label', e ? 'Tema claro' : 'Tema escuro'); };
  marcarTema();
  btnT.addEventListener('click', () => {
    const escuro = raiz.dataset.tema !== 'escuro';
    escuro ? raiz.dataset.tema = 'escuro' : delete raiz.dataset.tema;
    localStorage.setItem('cms-tema', escuro ? 'escuro' : 'claro'); marcarTema();
  });

  /* ---------- idioma: Google Tradutor, só carrega quando a pessoa escolhe outro idioma ---------- */
  const IDIOMAS = [['pt', 'Português'], ['en', 'English'], ['es', 'Español']];
  const BANDEIRA = {
    pt: '<rect width="30" height="20" fill="#009C3B"/><path d="M15 2.2 27.6 10 15 17.8 2.4 10z" fill="#FFDF00"/><circle cx="15" cy="10" r="4.7" fill="#002776"/><path d="M10.5 9.1c3-.6 6.2-.1 8.9 1.4" stroke="#fff" stroke-width=".9" fill="none"/>',
    en: '<rect width="30" height="20" fill="#B22234"/>' + [1, 3, 5, 7, 9, 11].map(i => `<rect y="${(i * 20 / 13).toFixed(2)}" width="30" height="${(20 / 13).toFixed(2)}" fill="#fff"/>`).join('') + '<rect width="13" height="10.77" fill="#3C3B6E"/>',
    es: '<rect width="30" height="20" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/>',
  };
  const bandeira = c => `<svg class="bandeira" viewBox="0 0 30 20" aria-hidden="true">${BANDEIRA[c]}</svg>`;
  const lerIdioma = () => ((document.cookie.match(/(?:^|; )googtrans=\/pt\/(\w+)/) || [])[1]) || 'pt';
  let idioma = lerIdioma();
  function carregarTradutor() {
    if (window.__gtPedido) return; window.__gtPedido = true;
    window.gtIniciar = () => new google.translate.TranslateElement({ pageLanguage: 'pt', includedLanguages: 'en,es', autoDisplay: false }, 'gt-oculto');
    const sc = document.createElement('script'); sc.src = 'https://translate.google.com/translate_a/element.js?cb=gtIniciar'; document.body.appendChild(sc);
  }
  function trocarIdioma(l) {
    if (l === idioma) return fecharIdioma();
    const host = location.hostname, apagar = d => document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
    if (l === 'pt') { apagar(); apagar(host); apagar('.' + host); location.reload(); return; }
    document.cookie = 'googtrans=/pt/' + l + '; path=/';
    const combo = document.querySelector('.goog-te-combo');
    if (combo) { combo.value = l; combo.dispatchEvent(new Event('change')); } else carregarTradutor();
    idioma = l; montarIdioma(); fecharIdioma();
  }
  const btnI = $('#idioma-btn'), listaI = $('#idioma-lista');
  function montarIdioma() {
    $('#idioma-atual').innerHTML = bandeira(idioma) + idioma.toUpperCase();
    listaI.innerHTML = IDIOMAS.map(([c, n]) => `<li><button type="button" data-idioma="${c}" aria-current="${c === idioma}">${bandeira(c)}<span class="idioma-nome">${n}</span><small>${c.toUpperCase()}</small></button></li>`).join('');
    $('#idioma-menu').innerHTML = IDIOMAS.map(([c]) => `<button type="button" data-idioma="${c}" aria-current="${c === idioma}">${bandeira(c)}${c.toUpperCase()}</button>`).join('');
    $$('[data-idioma]').forEach(b => b.onclick = () => trocarIdioma(b.dataset.idioma));
  }
  const fecharIdioma = () => { listaI.hidden = true; btnI.setAttribute('aria-expanded', 'false'); };
  btnI.addEventListener('click', e => { e.stopPropagation(); const abrir = listaI.hidden; listaI.hidden = !abrir; btnI.setAttribute('aria-expanded', abrir); });
  document.addEventListener('click', e => { if (!e.target.closest('#idioma')) fecharIdioma(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !listaI.hidden) { fecharIdioma(); btnI.focus(); } });
  montarIdioma();
  if (idioma !== 'pt') carregarTradutor();   // já tinha escolhido outro idioma: traduz de novo ao abrir

  /* ---------- menu do celular ---------- */
  const menu = $('#menu'), btnMenu = $('#btn-menu');
  const fecharMenu = () => { menu.classList.remove('aberto'); btnMenu.setAttribute('aria-expanded', 'false'); document.body.classList.remove('trava', 'menu-aberto'); };
  btnMenu.addEventListener('click', () => {
    const abrir = !menu.classList.contains('aberto');
    menu.classList.toggle('aberto', abrir); btnMenu.setAttribute('aria-expanded', abrir);
    document.body.classList.toggle('trava', abrir); document.body.classList.toggle('menu-aberto', abrir);
  });
  $$('a', menu).forEach(a => a.addEventListener('click', fecharMenu));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aberto')) { fecharMenu(); btnMenu.focus(); } });

  // link ativo conforme a seção na tela
  const secoes = $$('main section[id], footer[id]');
  let obsMenu;

  /* ---------- painel (pauta / vereador) ---------- */
  const painel = $('#painel'), corpo = $('#painel-corpo');
  let voltarFoco = null, comHistorico = false;
  function abrirPainel(html) {
    voltarFoco = document.activeElement;
    const card = voltarFoco && voltarFoco.closest && voltarFoco.closest('.vr-btn, .pt-btn');
    if (card) card.classList.add('segura');
    corpo.innerHTML = html;
    if (!painel.open) { history.pushState({ painel: true }, ''); comHistorico = true; }
    painel.showModal();
    document.body.classList.add('trava');
    painel.querySelector('.painel-caixa').scrollTop = 0;
    requestAnimationFrame(() => requestAnimationFrame(() => painel.classList.add('aberto')));
  }
  function fecharPainel() {
    if (!painel.open) return;
    if (comHistorico) { comHistorico = false; history.back(); return; }   // o popstate fecha
    fecharDeVez();
  }
  function fecharDeVez() {
    if (!painel.open) return;
    painel.classList.remove('aberto');
    const fim = () => { painel.close(); document.body.classList.remove('trava'); $$('.segura').forEach(c => c.classList.remove('segura')); voltarFoco && voltarFoco.focus({ preventScroll: true }); };
    calmo ? fim() : setTimeout(fim, 450);
  }
  $('#painel-x').addEventListener('click', fecharPainel);
  $('#painel-voltar').addEventListener('click', fecharPainel);
  addEventListener('popstate', () => { if (painel.open) { comHistorico = false; fecharDeVez(); } });
  painel.addEventListener('cancel', e => { e.preventDefault(); fecharPainel(); });
  painel.addEventListener('click', e => { if (e.target === painel) fecharPainel(); });

  /* ---------- pautas ---------- */
  function resumoHTML(r) {
    const it = [];
    if (r.votacao) it.push(`<li><b>${r.votacao}</b> ${r.votacao > 1 ? 'projetos' : 'projeto'} em votação</li>`);
    if (r.indicacoes) it.push(`<li><b>${r.indicacoes}</b> indicações</li>`);
    if (r.requerimentos) it.push(`<li><b>${r.requerimentos}</b> requerimentos</li>`);
    if (r.mocoes) it.push(`<li><b>${r.mocoes}</b> ${r.mocoes > 1 ? 'moções' : 'moção'}</li>`);
    return it.join('');
  }

  function pautaHTML(p) {
    const d = p.data;
    const secoes = p.secoes.map(s => `
      <section class="pp-sec"><h3>${esc(s.titulo)}</h3><ol class="pp-itens">
        ${s.itens.map((it, i) => `<li class="pp-item">
          <span class="pp-n">${it.n || i + 1}</span>
          <div>
            ${it.ementa ? `
              ${it.acao ? `<span class="pp-acao ${it.acao === 'Votação' ? 'vota' : ''}">${it.acao}</span>` : ''}
              <p class="pp-ementa">${esc(it.ementa)}</p>
              <p class="pp-meta">${esc(it.doc)} · autoria: ${esc(it.autor)}</p>`
            : `<p class="pp-txt">${esc(it.texto)}</p>`}
            ${it.subs.length ? `<ul class="pp-subs">${it.subs.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
          </div></li>`).join('')}
      </ol></section>`).join('');
    return `
      <header class="pp-cab">
        <p class="sessao-rot">Pauta · ${esc(p.tipo)}</p>
        <h2 id="painel-tit">${esc(p.num)}ª ${esc(p.tipo)}</h2>
        <p>${d ? `${DIAS[d.getDay()]}, ${fmtData(d)} · ${fmtHora(d)}` : `Publicada em ${fmtData(p.publicada)}`} · Plenário da Câmara</p>
        <ul class="resumo">${resumoHTML(p.resumo)}</ul>
      </header>
      ${secoes}
      <div class="pp-rod">
        <a class="btn btn-linha" href="${esc(p.link)}" target="_blank" rel="noopener">Ver no site oficial ↗</a>
        <a class="btn btn-linha" href="http://www.camarasarapui.sp.gov.br/sessoes-2/ao-vivo/" target="_blank" rel="noopener">Assistir às sessões ↗</a>
      </div>`;
  }
  const abrirPauta = p => abrirPainel(pautaHTML(p));

  let paginaApi = 1, totalPaginas = 99;
  async function buscarPautas(pagina = 1) {
    try {
      const ctl = new AbortController(); setTimeout(() => ctl.abort(), 7000);
      const r = await fetch(CAMARA.api + (pagina > 1 ? '&page=' + pagina : ''), { signal: ctl.signal });
      if (!r.ok) throw new Error(r.status);
      totalPaginas = +r.headers.get('X-WP-TotalPages') || totalPaginas;
      const t = await r.text();                     // o WordPress deles imprime um <style> antes do JSON
      return { posts: JSON.parse(t.slice(t.indexOf('['))), vivo: true };
    } catch (e) {
      return { posts: null, vivo: false };
    }
  }

  function status(p) {
    const el = $('#sessao-status'), d = p.data;
    if (!d) { el.textContent = ''; return; }
    const agora = Date.now(), dif = d - agora;
    if (dif > 0) {
      const dias = Math.floor(dif / 864e5), h = Math.floor(dif % 864e5 / 36e5), m = Math.floor(dif % 36e5 / 6e4);
      $('#sessao-rot').textContent = 'Próxima sessão';
      el.innerHTML = `<span class="vivo" style="background:var(--ouro);animation:none"></span>Começa em <b>${dias ? dias + ' d ' : ''}${h} h ${String(m).padStart(2, '0')} min</b>`;
    } else if (agora - d < 4 * 36e5) {
      $('#sessao-rot').textContent = 'Sessão agora';
      el.innerHTML = '<span class="vivo"></span><b>Acontecendo agora</b> · assista ao vivo';
    } else {
      const dias = Math.floor((agora - d) / 864e5);
      $('#sessao-rot').textContent = 'Sessão mais recente';
      el.innerHTML = `Realizada ${dias === 0 ? 'hoje' : dias === 1 ? 'ontem' : `há <b>${dias} dias</b>`}. A próxima pauta aparece aqui assim que for publicada.`;
    }
  }

  function contar(el, ate) {
    if (calmo || !ate) { el.textContent = ate; return; }
    const t0 = performance.now(), dur = 1100;
    const passo = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(ate * e); if (k < 1) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  }

  let timerStatus = null, numMostrado = null;
  function montarSessao(p, fonte) {
    if (numMostrado !== p.num) { contar($('#sessao-num'), +p.num); numMostrado = p.num; }
    $('#sessao-tipo').textContent = p.tipo;
    $('#sessao-data').textContent = p.data ? `${DIAS[p.data.getDay()]}, ${fmtData(p.data)} · ${fmtHora(p.data)}` : `Pauta publicada em ${fmtData(p.publicada)}`;
    $('#sessao-resumo').innerHTML = resumoHTML(p.resumo);
    const dq = p.destaque;
    $('#sessao-destaque').innerHTML = dq ? `${dq.acao === 'Votação' ? 'Em votação' : 'Na pauta'}: <strong>${esc(dq.ementa)}</strong>` : '';
    status(p); clearInterval(timerStatus); timerStatus = setInterval(() => status(p), 30000);
    const b = $('#sessao-abrir'); b.disabled = false; b.onclick = () => abrirPauta(p);
    const f = $('#fonte-dados');
    f.classList.toggle('reserva', fonte.tipo !== 'vivo');
    f.innerHTML = '<i></i>' + fonte.texto;
  }

  /* Carrossel: 6 pautas e um card "Ver mais" no fim (não fica indo pro lado sem fim).
     "Ver mais" mostra +6; acabou o que já veio, busca a próxima página do WordPress. */
  let qtdPautas = 6, setasProntas = false;
  function cardMais() {
    if (qtdPautas < PAUTAS.length || paginaApi < totalPaginas) return `
      <li class="pt-card pt-mais-li"><button type="button" class="pt-mais" id="pt-mais">
        <span class="pt-mais-ic" aria-hidden="true">+</span>
        <strong>Ver mais pautas</strong><span class="pt-mais-sub">Sessões anteriores</span></button></li>`;
    return `<li class="pt-card pt-mais-li"><a class="pt-mais" href="http://www.camarasarapui.sp.gov.br/?s=pauta" target="_blank" rel="noopener">
        <span class="pt-mais-ic" aria-hidden="true">↗</span><strong>Todas as pautas</strong><span class="pt-mais-sub">no site oficial da Câmara</span></a></li>`;
  }
  async function verMais(b) {
    if (qtdPautas >= PAUTAS.length && paginaApi < totalPaginas) {
      const sub = b.querySelector('.pt-mais-sub');
      b.disabled = true; sub.textContent = 'Buscando no site da Câmara…';
      const { posts, vivo } = await buscarPautas(paginaApi + 1);
      if (!vivo) { b.disabled = false; sub.textContent = 'Não respondeu. Toque de novo'; return; }
      paginaApi++;
      const ja = new Set(PAUTAS.map(p => p.id));
      const novas = normalizar(posts).filter(p => /pauta/i.test(p.title) && !ja.has(p.id)).map(Pauta.ler);
      EXTRAS.push(...novas); PAUTAS = ordenar(PAUTAS.concat(novas));
    }
    const primeira = qtdPautas;
    qtdPautas += 6;
    montarTrilho(true);
    const alvo = $(`#trilho [data-pauta="${primeira}"]`);
    if (alvo) alvo.focus({ preventScroll: true });
  }
  function montarTrilho(manter) {
    const t = $('#trilho'), x = t.scrollLeft;
    t.innerHTML = PAUTAS.slice(0, qtdPautas).map((p, i) => `
      <li class="pt-card${manter ? '' : ' rev'}" style="--i:${Math.min(i, 3)}">
        <button type="button" class="pt-btn" data-pauta="${i}">
          <span class="pt-topo">
            <span class="pt-num">${esc(p.num)}<sup>ª</sup></span>
            <span class="pt-data">${p.data ? `<strong>${fmtData(p.data)}</strong>${DIAS[p.data.getDay()]} · ${fmtHora(p.data)}` : `<strong>${fmtData(p.publicada)}</strong>publicada`}</span>
          </span>
          <ul class="resumo">${resumoHTML(p.resumo)}</ul>
          ${p.destaque ? `<span class="pt-ementa">${p.destaque.acao === 'Votação' ? 'Em votação' : 'Na pauta'}: <strong>${esc(p.destaque.ementa)}</strong></span>` : ''}
          <span class="pt-ler">Ler a pauta <span aria-hidden="true">→</span></span>
        </button>
      </li>`).join('') + cardMais();
    $$('[data-pauta]').forEach(b => b.addEventListener('click', () => abrirPauta(PAUTAS[+b.dataset.pauta])));
    const mais = $('#pt-mais');
    if (mais) mais.addEventListener('click', () => verMais(mais));
    if (manter) t.scrollLeft = x; else observarRev($$('#trilho .rev'));
    setasTrilho();
  }

  let atualizarSetas = () => {};
  function setasTrilho() {
    if (setasProntas) { atualizarSetas(); return; }
    setasProntas = true;
    const t = $('#trilho'), esq = $('.seta-esq'), dir = $('.seta-dir');
    const atualizar = atualizarSetas = () => { esq.disabled = t.scrollLeft < 8; dir.disabled = t.scrollLeft + t.clientWidth > t.scrollWidth - 8; };
    $$('.seta').forEach(s => s.onclick = () => t.scrollBy({ left: s.dataset.dir * t.clientWidth * .9, behavior: calmo ? 'auto' : 'smooth' }));
    t.addEventListener('scroll', atualizar, { passive: true }); addEventListener('resize', atualizar); atualizar();
  }

  /* ---------- vereadores ---------- */
  function montarVereadores() {
    $('#vr-grade').innerHTML = VEREADORES.map((v, i) => `
      <li class="rev" style="--i:${i % 4}">
        <button type="button" class="vr-btn" data-vr="${v.id}">
          <span class="vr-foto">
            <img src="assets/vereadores/${v.id}.webp" alt="" loading="lazy" width="600" height="800">
            ${v.mesa ? `<span class="vr-mesa">${esc(v.mesa)}</span>` : ''}
            <span class="vr-partido" translate="no">${esc(v.partido)}</span>
          </span>
          <span class="vr-nome" translate="no">${esc(v.apelido)}</span>
          <span class="vr-completo" translate="no">${esc(v.nome)}</span>
          <span class="vr-ver">Ver perfil <span aria-hidden="true">→</span></span>
        </button>
      </li>`).join('');
    $$('[data-vr]').forEach(b => b.addEventListener('click', () => abrirVereador(b.dataset.vr)));
  }
  function abrirVereador(id) {
    const v = VEREADORES.find(x => x.id === id);
    const nos = PAUTAS.flatMap(p => p.secoes.flatMap(s => s.itens.flatMap(it => it.subs.filter(s => s.includes(v.nome)).map(s => ({ p, s, t: it.texto })))));
    abrirPainel(`
      <header class="pp-cab">
        <p class="sessao-rot">Vereador(a) · ${esc(v.partido)}${v.mesa ? ' · ' + esc(v.mesa) + ' da Mesa' : ''}</p>
        <h2 id="painel-tit" translate="no">${esc(v.apelido)}</h2>
        <p translate="no">${esc(v.nome)}</p>
      </header>
      <div class="pv-grade">
      <img class="pv-foto" src="assets/vereadores/${v.id}.webp" alt="Foto de ${esc(v.apelido)}">
      <div class="pv-info">
      <dl class="pv-dl">
        <dt>Partido</dt><dd>${esc(v.partido)}</dd>
        <dt>Profissão</dt><dd>${esc(v.ocupacao)}</dd>
        <dt>Mandatos</dt><dd>2025–2028${v.antes.length ? ' · ' + v.antes.join(' · ') : ''}</dd>
      </dl>
      ${nos.length ? `<section class="pp-sec"><h3>Nas pautas recentes</h3><ul class="pp-itens">
        ${nos.slice(0, 8).map(n => `<li class="pp-item"><span class="pp-n">${esc(n.p.num)}ª</span><div>
          <p class="pp-txt">${/indicac/i.test(n.t) ? 'Indicações' : /requerim/i.test(n.t) ? 'Requerimentos' : 'Proposições'} ${esc(n.s.split(/\s[–-]\s/)[0])}</p>
          <p class="pp-meta">${n.p.data ? fmtData(n.p.data) : ''}</p></div></li>`).join('')}
      </ul></section>` : ''}
      <div class="pp-rod"><a class="btn btn-linha" href="${esc(v.url)}" target="_blank" rel="noopener">Página completa no site oficial ↗</a></div>
      </div></div>`);
  }

  /* ---------- como uma lei nasce (linha presa à rolagem: enche descendo, esvazia subindo) ---------- */
  function montarPassos() {
    $('#passos').innerHTML = PASSOS_LEI.map((p, i) => `
      <li class="passo rev" style="--i:${i}"><span class="passo-n">${i + 1}</span>
        <div><h3 class="passo-t">${esc(p.t)}</h3><p class="passo-d">${esc(p.d)}</p></div></li>`).join('');
    $('#lei-links').innerHTML = LEIS.map(l => `<li><a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.t)}</a></li>`).join('');
    const wrap = $('#passos-wrap'), passos = $$('.passo', wrap);
    if (calmo) { wrap.style.setProperty('--prog', 1); passos.forEach(p => p.classList.add('aceso')); return; }
    let pedido = false;
    const medir = () => {
      pedido = false;
      const r = wrap.getBoundingClientRect(), vh = innerHeight;
      const prog = Math.min(1, Math.max(0, (vh * .78 - r.top) / (r.height + vh * .2)));
      wrap.style.setProperty('--prog', prog.toFixed(3));
      const vertical = innerWidth <= 900;
      passos.forEach((p, i) => {
        const marco = vertical ? (p.offsetTop + 28) / r.height : i / (passos.length - 1);
        p.classList.toggle('aceso', prog >= marco - .001);
      });
    };
    addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(medir); } }, { passive: true });
    addEventListener('resize', medir); medir();
  }

  /* ---------- transparência ---------- */
  const IC = {
    grafico: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    balao: '<path d="M4 5h16v11H9l-5 4z"/>',
    doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
    conta: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>',
    seta: '<path d="M4 12h14M13 6l6 6-6 6"/>',
    pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    balanca: '<path d="M12 3v18M5 21h14M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>',
  };
  function montarTransparencia() {
    $('#tr-grade').innerHTML = TRANSPARENCIA.map((t, i) => `
      <li class="rev" style="--i:${i % 4}">
        <a class="tr-a ${t.destaque ? 'tr-destaque' : ''}" href="${esc(t.u)}" target="_blank" rel="noopener">
          <span class="tr-ic"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[t.ic]}</svg></span>
          <span class="tr-t">${esc(t.t)}</span>
          <span class="tr-d">${esc(t.d)}</span>
          ${t.destaque ? `<span class="tr-barras" aria-hidden="true">${[.45, .7, .55, .9, .62, .8, 1].map(h => `<i style="--h:${h}"></i>`).join('')}</span>` : ''}
          <span class="tr-ir">${t.destaque ? 'Abrir o portal ↗' : 'Abrir ↗'}</span>
        </a>
      </li>`).join('');
    $('#rod-info').innerHTML = `
      <div><dt>Endereço</dt><dd>${esc(CAMARA.endereco)}<br><a href="${CAMARA.mapa}" target="_blank" rel="noopener">Como chegar ↗</a></dd></div>
      <div><dt>Atendimento</dt><dd>${esc(CAMARA.horario)}</dd></div>
      <div><dt>Telefone</dt><dd><a href="${CAMARA.telefoneLink}">${esc(CAMARA.telefone)}</a><br><a href="${CAMARA.contato}" target="_blank" rel="noopener">Fale com a Câmara ↗</a></dd></div>`;
  }

  /* ---------- busca (na própria página: a busca da API deles não funciona) ---------- */
  function montarBusca() {
    const campo = $('#busca-campo'), lista = $('#busca-lista');
    const norm = Pauta.sem;
    const indice = () => [].concat(
      PAUTAS.map((p, i) => ({ t: `${p.num}ª ${p.tipo} · ${fmtData(p.data || p.publicada)}`, tipo: 'Pauta', k: 'pauta sessao ' + p.secoes.flatMap(s => s.itens.map(it => it.texto + ' ' + it.subs.join(' '))).join(' '), acao: () => abrirPauta(PAUTAS[i]) })),
      VEREADORES.map(v => ({ t: v.apelido, tipo: 'Vereador', k: `vereador vereadora ${v.nome} ${v.partido} ${v.mesa || ''}`, acao: () => abrirVereador(v.id) })),
      PAGINAS.map(p => ({ t: p.t, tipo: p.tipo || 'Página', k: p.k || '', u: p.u })));
    let achados = [], sel = -1;
    function mostrar() {
      const q = norm(campo.value.trim());
      if (!q) { lista.hidden = true; campo.setAttribute('aria-expanded', 'false'); return; }
      const palavras = q.split(/\s+/);
      achados = indice().map(x => {
        const tn = norm(x.t), kn = norm(x.k);
        if (!palavras.every(w => tn.includes(w) || kn.includes(w))) return null;
        return Object.assign({ pts: palavras.reduce((a, w) => a + (tn.includes(w) ? 3 : 1), 0) }, x);
      }).filter(Boolean).sort((a, b) => b.pts - a.pts).slice(0, 8);
      sel = -1;
      lista.innerHTML = achados.length
        ? achados.map((x, i) => `<li role="option" id="op-${i}" data-i="${i}" aria-selected="false"><span class="tag">${x.tipo}</span>${esc(x.t)}</li>`).join('')
        : `<li class="vazio">Nada encontrado aqui. <a href="${CAMARA.buscaAntiga + encodeURIComponent(campo.value)}" target="_blank" rel="noopener">Buscar “${esc(campo.value)}” no site atual ↗</a></li>`;
      lista.hidden = false; campo.setAttribute('aria-expanded', 'true');
    }
    function escolher(i) {
      const x = achados[i]; if (!x) return;
      lista.hidden = true; campo.setAttribute('aria-expanded', 'false');
      x.acao ? x.acao() : window.open(x.u, '_blank', 'noopener');
    }
    campo.addEventListener('input', mostrar);
    campo.addEventListener('focus', () => campo.value && mostrar());
    campo.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); if (!achados.length) return;
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + achados.length) % achados.length;
        $$('li', lista).forEach((li, i) => li.setAttribute('aria-selected', i === sel));
        campo.setAttribute('aria-activedescendant', 'op-' + sel);
      } else if (e.key === 'Enter') { e.preventDefault(); escolher(sel < 0 ? 0 : sel); }
      else if (e.key === 'Escape') { lista.hidden = true; }
    });
    lista.addEventListener('click', e => { const li = e.target.closest('[data-i]'); if (li) escolher(+li.dataset.i); });
    document.addEventListener('click', e => { if (!e.target.closest('#busca, [data-busca]')) lista.hidden = true; });
    $$('[data-busca]').forEach(b => b.addEventListener('click', () => { campo.value = b.dataset.busca; campo.focus(); mostrar(); }));
  }

  /* ---------- entrada pela rolagem ---------- */
  const obsRev = new IntersectionObserver(ents => ents.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); obsRev.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  function observarRev(els) { els.forEach(el => calmo ? el.classList.add('visto') : obsRev.observe(el)); }

  /* ---------- começo ---------- */
  obsMenu = new IntersectionObserver(ents => ents.forEach(e => {
    if (e.isIntersecting) $$('a', menu).forEach(a => a.classList.toggle('ativo', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  secoes.forEach(s => obsMenu.observe(s));

  $$('.ab-titulo .ln > *').forEach((el, i) => el.style.setProperty('--i', i));
  [['.ab-sub', .55], ['.busca', .7], ['.atalhos', .8], ['.sessao', .45]].forEach(([s, d]) => { const el = $(s); el.classList.add('ab-anim'); el.style.setProperty('--d', d + 's'); });
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('pronto')));

  montarVereadores(); montarPassos(); montarTransparencia(); montarBusca();
  $$('.sec-cab').forEach(el => el.classList.add('rev'));
  observarRev($$('.rev'));

  /* Pautas: o WordPress da Câmara leva ~1 s pra responder. Mostra na hora a última cópia (guardada no
     navegador da visita anterior, ou a reserva que vem com o site) e troca pela ao vivo quando chegar. */
  const txt = v => (v && typeof v === 'object' ? v.rendered : v) || '';   // API: {rendered}; cópia: texto
  const normalizar = posts => posts.map(p => ({ id: p.id, date: p.date, link: p.link, title: txt(p.title), content: txt(p.content) }));
  const assinatura = lista => lista.map(p => p.id + ':' + p.titulo + ':' + p.secoes.length).join('|');
  const EXTRAS = [];                                  // pautas mais antigas trazidas pelo "Ver mais"
  const ordenar = l => l.sort((a, b) => (b.data || b.publicada) - (a.data || a.publicada));
  function mostrar(posts, fonte) {
    let novas = normalizar(posts).filter(p => /pauta/i.test(p.title)).map(Pauta.ler);
    if (!novas.length) return;
    const ids = new Set(novas.map(p => p.id));
    novas = ordenar(novas.concat(EXTRAS.filter(p => !ids.has(p.id))));
    const mudou = assinatura(novas) !== assinatura(PAUTAS);
    PAUTAS = novas;
    montarSessao(PAUTAS[0], fonte);
    if (mudou) montarTrilho($('#trilho').children.length > 0);
  }
  let copia = null;
  try { copia = JSON.parse(localStorage.getItem('cms-pautas')); } catch (e) { /* cópia estragada: usa a reserva */ }
  if (!copia || !Array.isArray(copia.posts)) copia = { em: '2026-12-14T12:00:00', posts: window.PAUTAS_RESERVA || [] };
  const dataCopia = fmtData(new Date(copia.em));
  mostrar(copia.posts, { tipo: 'copia', texto: 'Conferindo pautas novas no site da Câmara…' });

  buscarPautas().then(({ posts, vivo }) => {
    if (!vivo) {
      if (!PAUTAS.length) { $('#sessao-data').textContent = 'Pautas indisponíveis no momento.'; return; }
      montarSessao(PAUTAS[0], { tipo: 'copia', texto: `Cópia de ${dataCopia}: o site da Câmara não respondeu agora.` });
      return;
    }
    mostrar(posts, { tipo: 'vivo', texto: 'Ao vivo do site da Câmara: publicou lá, aparece aqui.' });
    try { localStorage.setItem('cms-pautas', JSON.stringify({ em: new Date().toISOString(), posts: normalizar(posts) })); } catch (e) { /* sem espaço: segue sem guardar */ }
  });
})();
