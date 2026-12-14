/* Lê o HTML de uma pauta do WordPress (texto colado do Word, cheio de spans e tabelas)
   e devolve um objeto organizado: número, data, seções e itens com a ementa separada. */
(function () {
  const MESES = { janeiro: 0, fevereiro: 1, marco: 2, abril: 3, maio: 4, junho: 5, julho: 6, agosto: 7, setembro: 8, outubro: 9, novembro: 10, dezembro: 11 };
  const sem = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const limpo = s => s.replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

  function lerData(texto) {
    const m = sem(texto).match(/realizar[a-z]* (?:no dia |em )?(\d{1,2})[oº°]? de ([a-z]+) de (\d{4})(?:[^0-9]{1,8}(\d{1,2})\s*h\s*(\d{2})?)?/);
    if (!m || !(m[2] in MESES)) return null;
    return new Date(+m[3], MESES[m[2]], +m[1], m[4] ? +m[4] : 19, m[5] ? +m[5] : 0);
  }

  // "Apreciação e votação do Projeto de Lei Ordinária n° 44/26, de autoria do Poder Executivo que “Dispõe…”."
  function separar(texto) {
    const m = texto.match(/^(.*?),?\s*de autoria d[oa]s?\s+(.+?)\s+que\s*[“"](.+?)[”"]?\.?\s*$/);
    if (!m) return { texto };
    const doc = (m[1].match(/(Projeto|Moção|Veto|Parecer|Requerimento|Emenda|Substitutivo)[^,]*/i) || [m[1]])[0];
    const acao = /vota[çc][ãa]o/i.test(m[1]) ? 'Votação' : /leitura|apresenta/i.test(m[1]) ? 'Leitura' : '';
    return { texto, acao, doc: limpo(doc).replace(/\bn[°º]\s*/i, 'nº '), autor: m[2].replace(/^(Poder )/, '$1'), ementa: m[3].replace(/[.”"]+$/, '') };
  }

  const qtdNumeros = s => (limpo(s).split(/\s[–-]\s/)[0].replace(/\/\d+/g, '').match(/\d+/g) || []).length;

  function ler(post) {
    const doc = new DOMParser().parseFromString(post.content, 'text/html');
    const tituloLimpo = limpo(new DOMParser().parseFromString(post.title, 'text/html').body.textContent);
    const num = (tituloLimpo.match(/(\d+)\s*[ªa°º]/) || [])[1] || '';
    const tipo = /extraordin/i.test(tituloLimpo) ? 'Sessão Extraordinária' : /solene/i.test(tituloLimpo) ? 'Sessão Solene' : 'Sessão Ordinária';

    const res = { id: post.id, link: post.link, titulo: tituloLimpo, num, tipo, data: null, publicada: new Date(post.date), intro: '', secoes: [] };
    let secao = null, ultimo = null, fim = false;
    const novaSecao = t => (secao = { titulo: t, itens: [] }, res.secoes.push(secao), secao);
    const item = (texto, n) => {
      if (!secao) novaSecao('Pauta');
      ultimo = Object.assign({ n, subs: [] }, separar(texto));
      secao.itens.push(ultimo);
    };

    for (const el of doc.body.children) {
      if (fim) break;
      const tag = el.tagName;
      if (tag === 'TABLE') {
        const linhas = [...el.querySelectorAll('tr')].map(tr => limpo(tr.textContent)).filter(Boolean);
        if (ultimo) ultimo.subs.push(...linhas); else linhas.forEach(l => item(l));
        continue;
      }
      if (tag === 'OL' || tag === 'UL') {
        const ini = +(el.getAttribute('start') || 1);
        [...el.children].forEach((li, i) => { const t = limpo(li.textContent); if (t) item(t, tag === 'OL' ? ini + i : undefined); });
        continue;
      }
      const t = limpo(el.textContent);
      if (!t) continue;
      if (!res.intro && /torna-se p[úu]blica|realizar/i.test(t)) { res.intro = t; res.data = lerData(t); continue; }
      if (/^Em,?\s+\d{1,2}\s+de\s/i.test(t) || /^Sarap/i.test(t) && /\d{4}/.test(t)) { fim = true; continue; }
      if (t.length < 50 && t === t.toUpperCase() && /[A-ZÇÃÕÉ]{4}/.test(t)) { novaSecao(t.charAt(0) + t.slice(1).toLowerCase()); ultimo = null; continue; }
      const m = t.match(/^(\d{1,2})[\s.)–-]+(.+)$/);
      if (m) item(m[2], +m[1]); else item(t);
    }
    // Texto copiado da pauta anterior (acontece): data antes da publicação → não confia, mostra a data de publicação.
    if (res.data && res.data < res.publicada - 2 * 864e5) { res.dataDuvidosa = res.data; res.data = null; }

    // Resumo em números
    const r = { indicacoes: 0, requerimentos: 0, votacao: 0, mocoes: 0 };
    res.secoes.forEach(s => s.itens.forEach(it => {
      const t = sem(it.texto);
      if (/indicac/.test(t) && it.subs.length) r.indicacoes += it.subs.reduce((a, s) => a + qtdNumeros(s), 0);
      else if (/requerimento/.test(t) && it.subs.length) r.requerimentos += it.subs.reduce((a, s) => a + qtdNumeros(s), 0);
      if (it.acao === 'Votação' && /projeto|veto/.test(t)) r.votacao++;
      if (/mocao/.test(t)) r.mocoes++;
    }));
    res.resumo = r;
    res.destaque = res.secoes.flatMap(s => s.itens).find(it => it.acao === 'Votação' && it.ementa && /lei/i.test(it.doc))
                || res.secoes.flatMap(s => s.itens).find(it => it.ementa);
    return res;
  }

  window.Pauta = { ler, sem };
})();
