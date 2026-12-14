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

## Pautas (js/pauta.js)
Texto colado do Word: `<p>` com número em `<strong>`, `<ol start>`, tabelas com "Nº ... – vereador".
O tradutor separa seções (EXPEDIENTE / ORDEM DO DIA), ementa entre aspas, autoria e ação
(Leitura/Votação) e conta indicações/requerimentos/projetos em votação/moções.
As pautas às vezes vêm com a data copiada da anterior (15ª e 16ª dizem "19 de agosto"; a 11ª diz "10ª"):
data anterior à publicação → mostra "publicada em".

## Visual
- Paleta do brasão: verde do escudo, dourado da cruz (só sobre fundo escuro; `--ouro-txt` sobre papel),
  azul das flores-de-lis nos links. Fraunces (títulos) + Public Sans (texto). Ondas do rio do brasão
  como assinatura (abertura e rodapé); flores-de-lis apagadas no fundo da abertura.
- Institucional: sem cena presa, sem cursor, sem loader. Interativo = sessão em destaque (conta até
  o número, status "realizada há X dias"/contagem regressiva/"acontecendo agora"), pauta legível num painel,
  vereadores com painel, "Como uma lei nasce" com linha presa à rolagem, busca instantânea.
- Impessoalidade (CF art. 37 §1º): vereadores em ordem alfabética, todos do mesmo tamanho; cargo da
  Mesa só como etiqueta pequena. Sem data de nascimento (dado pessoal desnecessário).
- Acessibilidade: A−/A+ (some no celular), alto contraste (preto/amarelo), pular pro conteúdo,
  prefers-reduced-motion. Faixa amarela "Prévia do novo site" no topo: não confundir com o oficial.
- Não publicar como artifact/Vercel aberto: imita órgão público real. Mostrar local.

## Conferências da skill (14/12/2026)
- auditoria-menu: zero ✘ em 1280×576, 1440×900, 375×812 e 375×667 (ULTIMO_DA_ABERTURA = `.atalhos`).
  O respiro entre seções é `margin-top` da `.sec` (fora da seção), não padding: assim o link do menu para
  no título. Vereadores no computador: foto quadrada de no máximo 205px (5 + 4 cabem em 900px).
- varredura-telas: sem tela vazia nem trecho preso. auditoria-contraste: só falsos alarmes (texto
  #1D1600 sobre dourado #E9C84A = 10,3:1; o script erra em pílula e em letra pequena).
- Testar também no Firefox (o Gabriel usa): `.vr-foto` era `span` inline e lá as etiquetas da Mesa
  caíam no vereador errado. Hoje é `display: block`.

## Rodar
`python3 -m http.server 5197 --bind 127.0.0.1` nesta pasta → http://127.0.0.1:5197
(a 5181 é do site do Lucas Pilu). Mudou CSS/JS → trocar o `?v=` no index.html.

## Pendências / ideias pra proposta
- [ ] Reação do presidente; páginas internas (vereador, leis, sessões) se fechar.
- [ ] Contratação: dispensa por valor (Lei 14.133), 3 orçamentos, CNPJ; site + manutenção mensal.
- [ ] Pedir categoria "Pautas" no WordPress e ligar HTTPS; atualizar o WordPress (4.8 é de 2017).
