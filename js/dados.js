/* Dados da Câmara Municipal de Sarapuí, num lugar só.
   O que muda toda semana (pautas) NÃO fica aqui: vem do WordPress da Câmara (ver API em main.js).
   O que muda pouco (vereadores, contato, links) fica aqui. Fonte: site oficial, conferido em 14/12/2026. */

const SITE = 'http://www.camarasarapui.sp.gov.br';

window.CAMARA = {
  api: SITE + '/wp-json/wp/v2/posts?per_page=12',
  endereco: 'R. Antônio Benedito de Almeida, 22 · Vila Ana Maria · 18225-000 · Sarapuí/SP',
  mapa: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Câmara Municipal de Sarapuí, R. Antônio Benedito de Almeida, 22, Sarapuí SP'),
  horario: 'Segunda a sexta, das 8h às 18h',
  telefone: '(15) 3276-1488',
  telefoneLink: 'tel:+551532761488',
  contato: SITE + '/contato/',
  buscaAntiga: SITE + '/?s=',
};

/* Legislatura 2025–2028, em ordem alfabética (todos com o mesmo destaque: impessoalidade). */
window.VEREADORES = [
  { id: 'adriano', apelido: 'Adriano da Ambulância', nome: 'Adriano Cirilo', partido: 'MDB', ocupacao: 'Motorista de transporte coletivo', antes: ['2021–2024'], url: SITE + '/camara/vereadores/vereadores-2124/adriano-da-ambulancia-2/' },
  { id: 'andrea', apelido: 'Andrea Fazan', nome: 'Andrea Corona Pimenta Fazan', partido: 'PSD', ocupacao: 'Empresária', antes: [], url: SITE + '/camara/vereadores/vereadores-2124/andrea-fazan/' },
  { id: 'banana', apelido: 'Banana', nome: 'Denilson Leme Ferraz', partido: 'PSD', ocupacao: 'Pecuarista', antes: [], url: SITE + '/camara/vereadores/vereadores-2124/banana/' },
  { id: 'leco', apelido: 'Leco', nome: 'Laércio Larice Rodrigues', partido: 'PSDB', ocupacao: 'Professor de ensino médio', antes: ['2021–2024', '2017–2020'], url: SITE + '/camara/vereadores/vereadores-2124/leco-2/' },
  { id: 'leticia', apelido: 'Letícia do Samu', nome: 'Letícia Correa da Silva Martins', partido: 'PSB', ocupacao: 'Enfermeira', antes: ['2021–2024'], mesa: '2ª secretária', url: SITE + '/camara/vereadores/vereadores-2124/leticia-do-samu-2/' },
  { id: 'lucas', apelido: 'Lucas Pilu', nome: 'Lucas da Silva Antunes', partido: 'PSD', ocupacao: 'Guia de turismo', antes: ['2021–2024', '2017–2020'], mesa: 'Presidente', url: SITE + '/camara/vereadores/vereadores-2124/lucas-pilu/' },
  { id: 'maria', apelido: 'Maria do Posto', nome: 'Maria José Vieira dos Santos', partido: 'MDB', ocupacao: 'Servidora pública municipal', antes: ['2021–2024', '2017–2020'], mesa: '1ª secretária', url: SITE + '/camara/vereadores/vereadores-2124/maria-do-posto-2/' },
  { id: 'rafael', apelido: 'Rafael Carvalho', nome: 'Rafael Floriano Carvalho', partido: 'PSD', ocupacao: 'Comerciante', antes: ['2017–2020'], url: SITE + '/camara/vereadores/vereadores-2124/rafael-carvalho/' },
  { id: 'robson', apelido: 'Robson da Educação', nome: 'Robson de Araújo', partido: 'PSB', ocupacao: 'Servidor público municipal', antes: ['2021–2024'], url: SITE + '/camara/vereadores/vereadores-2124/robson-da-educacao-2/' },
];

/* Como uma lei nasce (resumo simplificado). */
window.PASSOS_LEI = [
  { t: 'Alguém propõe', d: 'Um vereador, o prefeito ou a própria população (iniciativa popular) apresenta um projeto de lei.' },
  { t: 'Leitura em sessão', d: 'O projeto é lido no Expediente da sessão, e a cidade fica sabendo que ele existe.' },
  { t: 'Comissões analisam', d: 'As comissões conferem se ele é legal, quanto custa e se faz sentido, e dão um parecer.' },
  { t: 'Votação', d: 'Na Ordem do Dia, os vereadores votam em plenário. Qualquer pessoa pode assistir.' },
  { t: 'Sanção e publicação', d: 'O prefeito sanciona (ou veta). Publicada, vira lei e passa a valer na cidade.' },
];

window.LEIS = [
  { t: 'Leis ordinárias', u: SITE + '/leis/leis-municipais/' },
  { t: 'Leis complementares', u: SITE + '/leis/leis-complementares/' },
  { t: 'Lei Orgânica e Regimento Interno', u: SITE + '/leis/decretos-legislativos/' },
  { t: 'Decretos', u: SITE + '/leis/decretos/' },
  { t: 'Resoluções', u: SITE + '/leis/resolucoes/' },
  { t: 'Portarias', u: SITE + '/leis/portarias/' },
  { t: 'Atos da Mesa', u: SITE + '/leis/atos-da-mesa/' },
  { t: 'Indicações', u: SITE + '/leis/indicacoes/' },
  { t: 'Requerimentos', u: SITE + '/leis/requerimentos/' },
  { t: 'LDO', u: SITE + '/lei-de-diretrizes-orcamentarias-ldo/' },
];

/* Atalhos de transparência. O 1º é o destaque. ic = nome do ícone em main.js. */
window.TRANSPARENCIA = [
  { t: 'Portal da Transparência', d: 'Despesas, receitas, diárias, salários e contratos, atualizados pela Câmara.', u: 'https://transparencia.camarasarapui.sp.gov.br/home', ic: 'grafico', destaque: true },
  { t: 'Pedir uma informação (e‑SIC)', d: 'Lei de Acesso à Informação: pergunte e a Câmara tem prazo pra responder.', u: SITE + '/e-sic/', ic: 'info' },
  { t: 'Ouvidoria', d: 'Elogio, sugestão ou reclamação.', u: SITE + '/ouvidoria/', ic: 'balao' },
  { t: 'Licitações e contratos', d: 'Compras e contratações da Câmara.', u: SITE + '/contabilidade/licitacoes/', ic: 'doc' },
  { t: 'Prestação de contas', d: 'Balanços e relatórios.', u: SITE + '/contabilidade/prestacao-de-contas/', ic: 'conta' },
  { t: 'Emendas parlamentares', d: 'Pra onde vai o dinheiro indicado pelos vereadores.', u: SITE + '/emendas-parlamentares/', ic: 'seta' },
  { t: 'Concursos', d: 'Editais e resultados.', u: SITE + '/contabilidade/concursos/', ic: 'pessoa' },
  { t: 'Tribunal de Contas', d: 'Julgamento das contas pelo TCE-SP.', u: SITE + '/contabilidade/tribunal-de-contas/', ic: 'balanca' },
];

/* Mapa do site pra busca (as pautas e os vereadores entram sozinhos). k = palavras extras. */
window.PAGINAS = [
  { t: 'Sessões ao vivo', u: SITE + '/sessoes-2/ao-vivo/', k: 'assistir transmissao youtube video' },
  { t: 'Sessões gravadas', u: SITE + '/sessoes-2/gravadas/', k: 'video youtube assistir' },
  { t: 'Votações dos projetos', u: SITE + '/sessoes-2/votacoes-dos-projetos/', k: 'votos resultado' },
  { t: 'Presença dos vereadores', u: SITE + '/sessoes-2/presenca-dos-vereadores/', k: 'faltas frequencia' },
  { t: 'Mesa Diretora 2025/2026', u: SITE + '/camara/mesa-diretora/mesa-diretora-202520236/', k: 'presidente secretaria' },
  { t: 'Comissões', u: SITE + '/camara/comissoes/', k: 'comissao permanente' },
  { t: 'Galeria de presidentes', u: SITE + '/camara/galeria-de-presidentes/', k: 'historia' },
  { t: 'Legislaturas anteriores', u: SITE + '/camara/legislacao-anteriores/', k: 'vereadores antigos' },
  { t: 'Glossário', u: SITE + '/camara/glossario/', k: 'termos significado palavras' },
  { t: 'Histórico de Sarapuí', u: SITE + '/municipio/historico/', k: 'historia cidade municipio' },
  { t: 'Símbolos (brasão, bandeira e hino)', u: SITE + '/municipio/simbolos/', k: 'brasao bandeira hino' },
  { t: 'Telefones úteis', u: SITE + '/municipio/telefones-uteis/', k: 'contato prefeitura posto' },
  { t: 'Perguntas frequentes (acesso à informação)', u: SITE + '/servico-de-informacao-ao-cidadao/acesso-a-informacao/perguntas-frenquentes/', k: 'duvidas lai' },
  { t: 'Contato', u: SITE + '/contato/', k: 'telefone email endereco fale' },
  { t: 'Como chegar', u: SITE + '/como-chegar/', k: 'endereco mapa localizacao' },
].concat(
  window.LEIS.map(l => ({ t: l.t, u: l.u, k: 'lei leis legislacao', tipo: 'Leis' })),
  window.TRANSPARENCIA.map(l => ({ t: l.t, u: l.u, k: 'transparencia ' + l.d, tipo: 'Transparência' })),
);
