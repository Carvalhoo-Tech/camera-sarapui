# Site da Câmara Municipal de Sarapuí: resumo da conversa (14/12/2026)

_Atualizado em 14/12/2026 com as mudanças da prévia (tema escuro, idiomas, tela cheia, "Ver mais", brasão)._

O presidente da Câmara perguntou: "e se você fizesse o site da Câmara?". Este arquivo junta o que
decidimos até agora. As decisões técnicas e de visual estão no `CLAUDE.md` desta pasta.

## 1. Precisa de banco de dados?

**Não precisa de banco nosso.** O site atual da Câmara é um **WordPress**, e o WordPress já guarda tudo
num banco (MySQL). O site novo só **lê** o que eles publicam, pela API do WordPress (`/wp-json/`).

- **O que muda toda semana** (pautas, notícias, atas): o funcionário publica no painel do WordPress
  (`/wp-admin`), como já faz hoje, e aparece sozinho no site novo.
- **Corrigiu um erro lá?** Também muda sozinho: na próxima vez que alguém abrir o site, já vem corrigido.
- **O que muda pouco** (vereadores, telefone, horário): na prévia está escrito no nosso `js/dados.js`.
  No site de verdade isso também vai pro WordPress (páginas que eles editam), pra Câmara não depender
  da gente quando um vereador ou telefone mudar.
- Nada de Supabase, login ou backup de dados por nossa conta.

**Resumindo pra explicar ao presidente:** a gente faz as páginas (visual, organização, busca); o
conteúdo continua sendo deles, publicado no mesmo painel de hoje. Nada muda na rotina do funcionário.

Testado ao vivo: a API funciona, libera leitura pra outros sites e tem 435 publicações e 90 páginas.

## 2. Problemas que achamos no site atual (bons argumentos de venda)

| Problema | Por que importa |
|---|---|
| Sem HTTPS: o navegador mostra "Não seguro" | Site oficial com aviso de inseguro; e um site novo (https) não consegue ler o WordPress (http) |
| WordPress versão **4.8, de 2017** | Muito desatualizado, risco de segurança |
| A busca não funciona (sempre 0 resultados) | Ninguém acha lei nem pauta |
| Pautas com data copiada da anterior (15ª e 16ª dizem "19 de agosto"; a 11ª diz "10ª") | O site novo mostra a data de publicação nesses casos |
| Pauta é um texto corrido colado do Word | O site novo separa em itens: o que vai ser lido, o que vai ser votado, autoria |

**Solução pro HTTPS:** a Câmara liga o certificado grátis na hospedagem (o melhor caminho), ou uma
ponte nossa (função na Vercel) faz a leitura enquanto isso.

## 3. O que a prévia tem (só a página inicial)

- Abertura com a sessão mais recente: número, data, "realizada há X dias" (ou contagem regressiva),
  resumo em números e o projeto principal. Fundo verde com o **brasão grande e fraquinho** atrás do título.
- **Pautas aparecem na hora:** o WordPress deles leva ~1 s pra responder, então a página mostra a última
  cópia guardada e troca pela versão ao vivo quando chega ("Ao vivo do site da Câmara").
- Busca instantânea (pautas, vereadores, leis, páginas) e atalhos "Ir direto" (Pautas, Vereadores, Lei
  Orgânica, Transparência) logo embaixo.
- Carrossel de pautas com as **6 mais recentes + "Ver mais pautas"** (busca as anteriores no WordPress;
  no fim, link pra todas no site oficial).
- Pauta e perfil de vereador abrem em **tela cheia**, com "← Voltar" no topo; o botão voltar do celular
  fecha o perfil em vez de sair do site. No computador, a foto do vereador acompanha a rolagem.
- Os 9 vereadores com "Ver perfil" (partido, profissão, o que apresentaram nas pautas).
- "Como uma lei nasce" em 5 passos, com linha que enche conforme a rolagem.
- Acessibilidade: letra maior/menor (A−/A+), **tema escuro** (segue o celular da pessoa) e idiomas
  **Português, English e Español** com bandeirinhas (tradução automática do Google, pode errar termos).
- Funciona no celular, no notebook e nas larguras do meio (janela diminuída); menu próprio no celular.
- Faixa amarela "Prévia do novo site", pra ninguém confundir com o oficial.

Conferido com as ferramentas da skill (abertura cabe na 1ª tela em 4 tamanhos, nenhuma tela vazia) e
testado no Firefox e no Chrome.

**Abrir no notebook:** nesta pasta, rodar `python3 -m http.server 5197 --bind 127.0.0.1` e abrir
http://127.0.0.1:5197.
**Abrir no celular** (mesmo Wi-Fi): rodar `python3 -m http.server 5198 --bind 0.0.0.0` e abrir no celular
http://IP-DO-NOTEBOOK:5198 (o IP aparece com `hostname -I`; aqui era 192.168.1.102).
**Código:** repositório `git@github.com:Carvalhoo-Tech/camera-sarapui.git` (deixar **privado**).
**Não publicar na internet:** imita o site de um órgão público real. Mostrar só no notebook/celular.

## 4. Site inteiro: o que falta fazer

Hoje os links internos ainda levam pro site antigo. No site de verdade a gente refaz **tudo**, menos o
Portal da Transparência (é de outra empresa, que segue as regras do Tribunal de Contas: só link, com
aviso "sistema externo").

Não são 90 páginas feitas à mão: são **6 modelos**, preenchidos sozinhos pelo WordPress:

| Modelo | Exemplos |
|---|---|
| Vereador | perfil com abas: indicações, requerimentos, projetos, presença |
| Pauta / notícia | as 435 publicações |
| Lista de documentos | leis, decretos, portarias, resoluções (PDFs com busca) |
| Página de texto | histórico, símbolos, glossário |
| Formulário | e-SIC e ouvidoria (enviam pro mesmo lugar de hoje, pelo plugin de formulário deles) |
| Contato | página própria: telefone, horário, mapa, e-SIC, ouvidoria (o botão "Contato" abre ela, não o rodapé) |

## 5. Quanto cobrar (estimativa; ainda não pesquisado no mercado)

| Item | Valor sugerido |
|---|---|
| Site inteiro (cerca de 80 a 100 h) | **R$ 12 mil** (faixa de R$ 10 a 15 mil) |
| Manutenção mensal, contrato de 12 meses | **R$ 800/mês** (faixa de R$ 600 a 1.000) |
| Atualizar o WordPress 4.8 (item separado: pode quebrar plugins) | R$ 1.500 a 2.500 |

**Pra conferir o preço:** buscar contratos de outras Câmaras no PNCP (Portal Nacional de Contratações
Públicas) e nos portais de transparência da região ("site institucional", "manutenção de site").

## 6. Regras de órgão público

- **Contratação:** dispensa de licitação por valor (Lei 14.133). O total (cerca de R$ 21,6 mil no 1º ano)
  fica bem abaixo do limite, que em 2025 era cerca de R$ 62 mil; conferir o valor de 2026. A Câmara
  normalmente pede **3 orçamentos**.
- **Pagamento:** órgão público paga depois da entrega, com nota fiscal. Propor **etapas** (ex.: 40% na
  página inicial + 3 modelos, 60% na entrega final).
- **CNPJ:** limite do MEI é R$ 81 mil/ano (somando todos os clientes). Confirmar com contador se a
  atividade do MEI cobre o serviço.
- **Impessoalidade** (Constituição, art. 37, §1º): nada de destacar foto ou nome do presidente como
  propaganda. Vereadores todos iguais, em ordem alfabética.
- **Acessibilidade e LGPD:** obrigatórias. Sem data de nascimento dos vereadores no site novo.

## 7. Próximos passos

- [ ] Fazer o push pro GitHub (`git push -u origin main`), com o repositório privado.
- [ ] Mostrar a prévia ao presidente (no notebook ou no celular) e ouvir o que ele achou.
- [ ] Pesquisar preços de outras Câmaras (PNCP) antes de mandar o orçamento.
- [ ] Ver CNPJ/MEI com o contador.
- [ ] Se fechar: pedir acesso ao WordPress, ligar o HTTPS, criar a categoria "Pautas" e fazer os 6 modelos.
- [ ] Criar na skill uma variação "site institucional / órgão público" (a skill atual é pra pequenos negócios).
