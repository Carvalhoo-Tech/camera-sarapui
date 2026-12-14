# Projeto: prévia do novo site da Câmara Municipal de Sarapuí/SP

Prévia da página inicial (14/12/2026) pra o Gabriel mostrar ao presidente da Câmara, que perguntou
"e se você fizesse o da Câmara?". Ainda NÃO é contrato: é ferramenta de venda.

## Decisão de arquitetura: sem banco próprio (caminho "A")
- O site oficial (camarasarapui.sp.gov.br) é **WordPress 4.8.25** (de 2017, muito desatualizado).
- A página nova **só lê** o WordPress pela API (`/wp-json/wp/v2/posts`). O funcionário continua
  publicando no `wp-admin` como sempre; a pauta aparece sozinha aqui. Nada de Supabase.
- O WordPress deles imprime um `<style>` ANTES do JSON (plugin postTabs): ler com `res.text()` e cortar
  a partir do 1º `[`. A API devolve `title`/`content` como `{rendered}`.
- A busca da API deles NÃO funciona (sempre 0 resultados): a busca é feita na própria página
  (pautas + vereadores + `PAGINAS` do dados.js); sem resultado → link pra busca do site antigo (`/?s=`).
- Sem HTTPS válido (certificado é o da hospedagem, `*.websiteseguro.com`): uma página https não lê o
  WordPress http. Saídas: a Câmara liga o HTTPS na hospedagem (melhor) ou uma ponte (função Vercel).
  Enquanto isso, `dados/pautas-reserva.js` é a cópia de reserva (gerada em 14/12/2026).
- Portal da Transparência (transparencia.camarasarapui...) é de outro fornecedor: só link.
- **A API deles leva ~1 s** (o WordPress 4.8 demora pra montar a resposta). Não esperar: mostrar NA HORA a
  última cópia (localStorage `cms-pautas` da visita anterior, ou `dados/pautas-reserva.js`) e trocar pela
  ao vivo quando chegar, sem mudar a altura do card (14/12: "por que demora a ficar maior?").

## Pautas (js/pauta.js)
Texto colado do Word: `<p>` com número em `<strong>`, `<ol start>`, tabelas com "Nº ... – vereador".
O tradutor separa seções (EXPEDIENTE / ORDEM DO DIA), ementa entre aspas, autoria e ação
(Leitura/Votação) e conta indicações/requerimentos/projetos em votação/moções.
As pautas às vezes vêm com a data copiada da anterior (15ª e 16ª dizem "19 de agosto"; a 11ª diz "10ª"):
data anterior à publicação → mostra "publicada em".

## Visual
- Paleta do brasão: verde do escudo, dourado da cruz (só sobre fundo escuro; `--ouro-txt` sobre papel),
  azul das flores-de-lis nos links. Fraunces (títulos) + Public Sans (texto). Ondas do rio do brasão
  como assinatura (abertura e rodapé); fundo da abertura = brasão grande em cinza a 7% atrás do TÍTULO, no PC e no celular (14/12, pedido do Gabriel; atrás do card da sessão ficava escondido; antes eram flores-de-lis repetidas). Verde mantido: fundo claro apagaria o texto branco.
- Institucional: sem cena presa, sem cursor, sem loader. Interativo = sessão em destaque (conta até
  o número, status "realizada há X dias"/contagem regressiva/"acontecendo agora"), pauta legível num painel,
  vereadores com painel, "Como uma lei nasce" com linha presa à rolagem, busca instantânea.
- Impessoalidade (CF art. 37 §1º): vereadores em ordem alfabética, todos do mesmo tamanho; cargo da
  Mesa só como etiqueta pequena. Sem data de nascimento (dado pessoal desnecessário).
- Acessibilidade: A−/A+ (some no celular), pular pro conteúdo, prefers-reduced-motion.
- **Tema claro/escuro** (14/12, pedido do Gabriel): botão lua/sol no topo; segue o aparelho até a pessoa
  escolher (salvo). Cores do escuro em `html[data-tema="escuro"]`. REPROVADO: alto contraste preto/amarelo
  no lugar do tema escuro ("fica amarelo, nada a ver").
- **Idioma** (14/12): PT/EN/ES no topo (no celular, dentro do menu). Google Tradutor carregado só quando
  a pessoa escolhe outro idioma (cookie `googtrans`); barra do Google escondida. Nomes de vereadores,
  partido e marca com `translate="no"`. Tradução automática erra (ex.: "Pautas" → "Guidelines").
- **Painel sem tremer**: `scrollbar-gutter: stable` (travar a rolagem não desloca a página) e o card
  clicado ganha `.segura` (fica levantado) até o painel fechar.
  A causa principal era outra: o Firefox dá `overflow: auto` ao `<dialog>`; com o painel no limite da
  moldura, a barra de rolagem aparecia e sumia sem parar. `.painel { overflow: hidden }` (só a caixa rola).
  O navegador de teste esconde as barras e não mostra isso: medir `scrollWidth` × `clientWidth` do dialog.
  Entrada do painel: só 40px + esmaecer, em camada própria (`will-change`, `translate3d`). Deslizar os
  640px inteiros fazia a foto "tremer" no Firefox do Gabriel durante a entrada (14/12; o teste automático,
  mesmo com janela real, não mostra: confirmar com ele).
- **Perfil e pauta em TELA CHEIA** (14/12, "não ficar aparecendo a tela de trás"): painel 100% da tela,
  fundo do backdrop = `--papel`, barra verde fixa em cima com "← Voltar" e ×; conteúdo centralizado (máx.
  920px), no vereador foto à esquerda e dados à direita (`.pv-grade`; empilha ≤640px). No PC a foto é `sticky` (acompanha a rolagem): a lista "Nas pautas recentes" é longa e sobrava um vão embaixo da foto. Abrir faz
  `history.pushState`: o voltar do celular/navegador FECHA o painel em vez de sair do site. Entrada 16px + fade.
- **Bandeiras nos idiomas** (14/12): SVG desenhado no `main.js` (`BANDEIRA`), não emoji (no Windows a
  bandeira-emoji vira "BR"). Botão do topo: bandeira + código (o globo saiu).
- **Pautas: 6 + "Ver mais"** (14/12, "se ficar indo muito pro lado coloque um ver mais"): o carrossel
  mostra 6 e termina no card tracejado "Ver mais pautas" (+6 por toque). Acabou o que veio, busca a próxima
  página da API (`&page=N`, total no cabeçalho `X-WP-TotalPages`); no fim, "Todas as pautas" → busca
  `?s=pauta` do site oficial (não existe categoria de pautas: tudo é `noticia`).
- Faixa amarela "Prévia do novo site" no topo: não confundir com o oficial.
- Não publicar como artifact/Vercel aberto: imita órgão público real. Mostrar local.

## Conferências da skill (14/12/2026)
- auditoria-menu: zero ✘ em 1280×576, 1440×900, 375×812 e 375×667 (ULTIMO_DA_ABERTURA = `.atalhos`).
  O respiro entre seções é `margin-top` da `.sec` (fora da seção), não padding: assim o link do menu para
  no título. Vereadores no computador: foto quadrada de no máximo 205px (5 + 4 cabem em 900px).
- varredura-telas: sem tela vazia nem trecho preso. auditoria-contraste: só falsos alarmes (texto
  #1D1600 sobre dourado #E9C84A = 10,3:1; o script erra em pílula e em letra pequena).
- **Larguras do meio** (14/12, o Gabriel diminuiu a janela e o card da sessão espremeu): testar também
  1100, 1000, 900, 820, 700 e 560px. Regras: topo 901–1100 sem A−/A+ e com menos espaço (passava até
  67px); card da sessão 901–1180 com número em cima; vereadores 561–900 em 3 × 3; transparência em
  2 colunas com o último card na linha inteira; `.btn` sem quebrar linha.
- Testar também no Firefox (o Gabriel usa): `.vr-foto` era `span` inline e lá as etiquetas da Mesa
  caíam no vereador errado. Hoje é `display: block`.

## Rodar
`python3 -m http.server 5197 --bind 127.0.0.1` nesta pasta → http://127.0.0.1:5197
(a 5181 é do site do Lucas Pilu). Mudou CSS/JS → trocar o `?v=` no index.html.

## Pendências / ideias pra proposta
- [ ] Reação do presidente; páginas internas (vereador, leis, sessões) se fechar.
- [ ] Contratação: dispensa por valor (Lei 14.133), 3 orçamentos, CNPJ; site + manutenção mensal.
- [ ] Pedir categoria "Pautas" no WordPress e ligar HTTPS; atualizar o WordPress (4.8 é de 2017).
