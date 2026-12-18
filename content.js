/* =====================================================================
   CONTEÚDO DO SITE — Felipe Lima (@felipelima.ai)
   ---------------------------------------------------------------------
   Este é o ÚNICO arquivo que você precisa editar.
   Troque os textos e os caminhos entre aspas. Não mude os nomes antes
   dos dois-pontos (ex.: titulo:, video:, poster:).

   VÍDEOS
   - Coloque os arquivos em assets/videos/ (.mp4, vertical 720x1280 ou
     1080x1920, até ~10 MB cada para carregar rápido no celular).
   - `video:` é o caminho do arquivo, ex.: 'assets/videos/alphaville.mp4'.
   - `poster:` é a imagem que aparece antes do vídeo carregar
     (um frame do próprio vídeo). Os frames atuais ficam em
     assets/videos/posters/.
   - Se `video:` ficar vazio (''), o quadro aparece marcado como
     "Vídeo em breve", pronto para você só colocar o arquivo.
   ===================================================================== */

window.SITE = {
  pessoa: {
    nome: 'Felipe Lima',
    handle: '@felipelima.ai',
    cargo: 'Video Maker & Creator IA',
    // Foto do topo (com o fundo), ocupa o lado direito da tela.
    foto: 'assets/fotos/felipe-setup.webp',
    fotoAlt: 'Felipe Lima sentado à mesa de trabalho, em preto e branco',
  },

  contato: {
    // Número só com dígitos: 55 (Brasil) + 98 (DDD) + número.
    whatsappNumero: '5598970155479',
    whatsappExibicao: '+55 98 97015-5479',
    whatsappMensagem: 'Olá, Felipe! Vi seu portfólio e quero conversar sobre um projeto.',
    instagramUrl: 'https://www.instagram.com/felipelima.ai/',
  },

  // Itens do menu da barra do topo.
  menu: [
    { rotulo: 'Sobre', alvo: '#sobre' },
    { rotulo: 'Video Maker', alvo: '#video' },
    // `novo: true` coloca o ponto vermelho de novidade ao lado do nome.
    { rotulo: 'Creator Lab', alvo: '#lab', novo: true },
    { rotulo: 'Contato', alvo: '#contato' },
  ],

  topo: {
    // Frase principal: uma linha por item.
    frase1: 'Vídeo que atrai.',
    frase2: 'Sistema que organiza.',
    apoio: 'Da câmera ao painel, tudo feito sob medida.',
    botao: 'Chamar no WhatsApp',
    // Faixa de novidade acima do nome. Para tirar, deixe `texto: ''`.
    novidade: { selo: 'Novo', texto: 'Conheça o Creator Lab', alvo: '#lab' },
  },

  sobre: {
    titulo: 'Sobre mim',
    texto1: 'Todo negócio tem uma história que merece ser vista. Foi contando histórias em vídeo que comecei, captando e editando para marcas e empresas.',
    texto2: 'Hoje vou além da imagem. Com inteligência artificial, desenvolvo sites e sistemas para que o negócio que aparece bem também funcione bem.',
    botao: 'Chamar no WhatsApp',
  },

  // ÁREA 01 — Video Maker: abertura, serviço e números. Os vídeos e os cases vêm logo abaixo.
  video: {
    numero: '01',
    titulo: 'Video Maker',
    texto: 'Quem passa pelo seu perfil decide rápido se fica. Veja como eu mostro o que cada negócio tem de melhor.',
    servicos: [
      { nome: 'Edição de vídeo, fotos e gravações', beneficio: 'Imagens que contam a sua história e fazem o público ficar para ver.' },
    ],
    // Números reais de produção. Não invente.
    resultados: [
      { numero: '+200', texto: 'vídeos entregues.' },
      { numero: '+20', texto: 'projetos captados.' },
    ],
  },

  // ÁREA 02 — Creator Lab, apresentado como novidade.
  lab: {
    numero: '02',
    selo: 'Novo',
    servicos: [
      { nome: 'Sistemas com IA', beneficio: 'Painéis, automações e controles feitos sob medida, para a rotina pesar menos.' },
      { nome: 'Sites e landing pages', beneficio: 'Um endereço com a cara do seu negócio, pensado para transformar visita em conversa.' },
    ],
    titulo: 'Creator Lab',
    chamada: 'E se o seu negócio tivesse um sistema feito só para ele?',
    texto: 'Toda rotina tem um trabalho que ninguém vê: a planilha que alguém alimenta, a ferramenta que some, o papel que se perde. É aí que eu entro: crio, com inteligência artificial, sistemas sob medida.',
    botao: 'Quero um sistema para o meu negócio',
    // Cada projeto: nome, `demo` (a demonstração que roda dentro do site), frase, três pontos e as imagens.
    // A primeira imagem aparece enquanto a demonstração carrega e no celular.
    // Para acrescentar um projeto, copie um bloco { ... } inteiro e troque os textos.
    itens: [
      {
        nome: 'Painel de manutenções',
        demo: 'demos/painel-manutencoes/index.html',
        // Passo a passo automático. alvo = onde o cursor vai; acao: 'clicar', 'apontar' ou 'rodar'.
        // foco (opcional) = o bloco que a câmera enquadra; legenda vazia mantém a anterior;
        // tempo = quanto a etapa fica na tela (ms).
        tour: [
          { acao: 'clicar', alvo: '#refreshBtn', legenda: 'Um clique e o painel puxa as ordens de serviço do mês, sem digitação.', tempo: 2200 },
          { acao: 'apontar', alvo: '.meta-hero', legenda: 'A meta do mês aparece pronta: quantas ordens fecharam e quanto falta.', tempo: 3200 },
          { acao: 'apontar', alvo: '.type-grid', legenda: 'Preventivas, corretivas e instalações separadas, cada uma com o seu andamento.', tempo: 3200 },
          { acao: 'apontar', alvo: '.card:has(#backlogTotal)', legenda: 'O que ficou aberto dos meses anteriores continua à vista.', tempo: 3000 },
          { acao: 'apontar', alvo: '.cr', legenda: 'Os gráficos mostram o ritmo da equipe ao longo do mês.', tempo: 3000 },
          { acao: 'apontar', alvo: '.card:has(#prazoContent)', legenda: 'E o tempo de resolução de cada tipo de ordem, pronto para a diretoria.', tempo: 3200 },
        ],
        selo: 'Demonstração',
        frase: 'Horas digitando ordem por ordem, só para mostrar o que foi feito no mês. Agora o painel se atualiza sozinho.',
        pontos: [
          'Os dados saem do sistema e sobem direto para o painel',
          'Pensado para mais de mil ordens de serviço por mês',
          'A diretoria vê o mês pronto, sem planilha no meio do caminho',
        ],
        imagens: [
          { src: 'assets/lab/painel-manutencoes/painel-manutencoes-1.png', alt: 'Painel de manutenções: meta do mês e ordens preventivas, corretivas e de instalação' },
          { src: 'assets/lab/painel-manutencoes/painel-manutencoes-2.png', alt: 'Painel de manutenções: ordens em aberto' },
          { src: 'assets/lab/painel-manutencoes/painel-manutencoes-3.png', alt: 'Painel de manutenções: gráficos e tempo de resolução' },
        ],
      },
      {
        nome: 'Controle de ferramentas',
        demo: 'demos/controle-ferramentas/index.html#app',
        tour: [
          { acao: 'apontar', alvo: '.card.hero', legenda: 'Na tela inicial, o valor de todas as ferramentas: quanto está guardado e quanto está em campo.', tempo: 3200 },
          { acao: 'apontar', alvo: '.alert.a-rd', legenda: 'Devolução atrasada aparece em destaque, antes de virar perda.', tempo: 2800 },
          { acao: 'clicar', alvo: '#nav button:nth-child(2)', legenda: 'No acervo, cada ferramenta tem status, obra e responsável.', tempo: 2600 },
          { acao: 'clicar', alvo: '[onclick^="etiqueta("]', legenda: 'Cada uma ganha uma etiqueta ligada à obra, ao contrato e ao colaborador.', tempo: 900 },
          { acao: 'apontar', alvo: '.label', tempo: 2800 },
          { acao: 'rodar', codigo: 'closeM()', tempo: 400 },
          { acao: 'clicar', alvo: '.ph .btn-or', legenda: 'Para entregar, basta escolher a ferramenta, o colaborador e a obra.', tempo: 1200 },
          { acao: 'clicar', alvo: '.pick label', foco: '.mod', tempo: 1000 },
          { acao: 'clicar', alvo: '.mfoot .btn-or', foco: '.mod', legenda: 'O termo de entrega é gerado na hora…', tempo: 1400 },
          { acao: 'rodar', codigo: 'autoSig()', tempo: 300 },
          { acao: 'apontar', alvo: '.phone', legenda: '…e o colaborador assina no próprio celular, sem papel.', tempo: 2600 },
          { acao: 'clicar', alvo: '[onclick^="assina("]', foco: '.phone', legenda: 'Pronto: termo assinado e guardado no sistema.', tempo: 2600 },
        ],
        selo: 'Demonstração',
        frase: 'Ferramenta que some, ninguém sabe onde está nem com quem ficou. Aqui cada uma tem endereço e responsável.',
        pontos: [
          'Localização por etiqueta: obra, contrato e colaborador',
          'Termo assinado no celular, sem papel',
          'Valor total em estoque e últimas movimentações na tela inicial',
        ],
        imagens: [
          { src: 'assets/lab/controle-ferramentas/controle-ferramentas-1.png', alt: 'Controle de ferramentas: valor em estoque, ferramentas em campo e devoluções atrasadas' },
          { src: 'assets/lab/controle-ferramentas/controle-ferramentas-2.png', alt: 'Controle de ferramentas: etiqueta de uma ferramenta' },
          { src: 'assets/lab/controle-ferramentas/controle-ferramentas-3.png', alt: 'Controle de ferramentas: termo de entrega assinado no celular' },
        ],
      },
      {
        nome: 'Felicitações automáticas',
        demo: 'demos/felicitacoes/index.html',
        tour: [
          { acao: 'apontar', alvo: '.avisos', legenda: 'Todo dia, o sistema confere aniversários, datas comemorativas e avisos da equipe.', tempo: 3200 },
          { acao: 'apontar', alvo: '.g2 > .sec:last-child', legenda: 'Quem faz aniversário nos próximos dias aparece aqui, com a contagem regressiva.', tempo: 3000 },
          { acao: 'clicar', alvo: '#nav button:nth-child(5)', legenda: 'A mensagem e o horário do envio são definidos uma única vez.', tempo: 2400 },
          { acao: 'apontar', alvo: '.art', legenda: 'A arte é gerada sozinha, com o nome de cada pessoa.', tempo: 2800 },
          { acao: 'clicar', alvo: '#nav button:nth-child(1)', legenda: 'Na hora marcada, a automação roda sem ninguém apertar nada…', tempo: 700 },
          { acao: 'clicar', alvo: '.topr .btn', tempo: 1500 },
          { acao: 'apontar', alvo: '.chat', legenda: '…e a arte chega no grupo do WhatsApp da equipe, com a mensagem pronta.', tempo: 5200 },
        ],
        selo: 'Demonstração',
        frase: 'Aniversário esquecido pesa no clima da equipe. Aqui a data é lembrada e a arte é postada sozinha.',
        pontos: [
          'Confere todo dia os aniversários e as datas comemorativas',
          'Posta a arte com o nome da pessoa no grupo da equipe',
          'Também serve para enviar avisos',
        ],
        imagens: [
          { src: 'assets/lab/felicitacoes/felicitacoes-1.png', alt: 'Felicitações: avisos do dia e próximos aniversariantes' },
          { src: 'assets/lab/felicitacoes/felicitacoes-2.png', alt: 'Felicitações: mensagem e prévia do cartão' },
          { src: 'assets/lab/felicitacoes/felicitacoes-3.png', alt: 'Felicitações: arte postada no grupo da equipe' },
        ],
      },
    ],
  },

  trabalhos: {
    titulo: 'Trabalhos em destaque',
    botao: 'Quero um vídeo assim',
    // Vídeos verticais. Tocam ao passar o mouse (no celular, ao rolar).
    // Clique abre em tela cheia, com som. `semSom: true` deixa o vídeo sempre mudo.
    itens: [
      { cliente: 'Trapiche', video: 'assets/videos/trapiche.mp4', poster: 'assets/videos/posters/trapiche.webp', semSom: true },
      { cliente: '@esteticamarlapinho', video: 'assets/videos/esteticamarlapinho.mp4', poster: 'assets/videos/posters/esteticamarlapinho.webp' },
      { cliente: '@jleducacional', video: 'assets/videos/jleducacional.mp4', poster: 'assets/videos/posters/jleducacional.webp' },
      { cliente: '@alphathermeng', video: 'assets/videos/alphatherm.mp4', poster: 'assets/videos/posters/alphatherm.webp' },
      { cliente: 'Empório Fribal', video: 'assets/videos/fribal-expansao.mp4', poster: 'assets/videos/posters/fribal-expansao.webp' },
    ],
  },

  cases: {
    titulo: 'Cases',
    // Cada case: um celular (vídeo ou imagem) + as imagens do lado.
    // `formato`: 'grade' = 6 imagens em 3 colunas x 2 linhas (como no PDF);
    //            'fila'  = imagens verticais lado a lado.
    // `proporcao`: largura ÷ altura das imagens da grade (a proporção real dos posts,
    //               para não cortar o texto deles).
    itens: [
      {
        id: 'emporio-fribal',
        nome: 'Empório Fribal',
        logo: 'assets/cases/emporio-fribal/logo.webp',
        texto: [
          'Captação da expansão do Empório Fribal, acompanhando a obra da nova unidade.',
          'Os vídeos registram cada etapa do projeto e mostram ao público a nova fase da marca.',
        ],
        celular: { video: 'assets/videos/fribal-expansao.mp4', poster: 'assets/videos/posters/fribal-expansao.webp', legenda: 'Expansão Empório Fribal' },
        formato: 'fila',
        imagens: [
          'assets/cases/emporio-fribal/2.webp',
          'assets/cases/emporio-fribal/3.webp',
        ],
      },
      {
        id: 'alphaville-aracagi',
        nome: 'Alphaville Araçagi',
        logo: 'assets/cases/alphaville-aracagi/logo.webp',
        texto: [
          'Captações de casas de alto padrão no Alphaville Araçagi.',
          'Vídeos que valorizam a arquitetura, os acabamentos e os detalhes de cada ambiente.',
        ],
        celular: { video: 'assets/videos/alphaville.mp4', poster: 'assets/videos/posters/alphaville.webp', legenda: 'Alphaville Araçagi' },
        formato: 'fila',
        imagens: [
          'assets/cases/alphaville-aracagi/3.webp',
          'assets/cases/alphaville-aracagi/2.webp',
        ],
      },
      {
        id: 'alphathermeng',
        nome: '@alphathermeng',
        logo: '',
        texto: [
          'Na Alphatherm, foi feito o serviço de social media completo, com foco em aumentar os leads e os contratos.',
          'A empresa teve fortes métricas de crescimento, conquistando mais clientes e contratos estaduais e nacionais.',
          'Atualmente, a Alphatherm segue como a maior empresa de climatização do Maranhão.',
        ],
        celular: { video: 'assets/videos/alphatherm.mp4', poster: 'assets/videos/posters/alphatherm.webp', legenda: '@alphathermeng' },
        formato: 'grade',
        proporcao: 196 / 263,
        imagens: [1, 2, 3, 4, 5, 6].map((n) => `assets/cases/alphathermeng/${n}.webp`),
      },
      {
        id: 'jleducacional',
        nome: '@jleducacional',
        logo: '',
        texto: [
          'O JL Educacional foi um projeto em que começamos com um único expert e chegamos ao desenvolvimento de uma equipe de mentoria completa.',
          'Desenvolvimento de roteiro, iluminação profissional e gravações de alta qualidade foram feitos com o material da própria equipe.',
          'O JL segue crescendo como um grupo maior e com uma nova identidade, mais marcante, gerando mais resultado.',
        ],
        celular: { video: 'assets/videos/jleducacional.mp4', poster: 'assets/videos/posters/jleducacional.webp', legenda: '@jleducacional' },
        formato: 'grade',
        proporcao: 225 / 302,
        imagens: [1, 2, 3, 4, 5, 6].map((n) => `assets/cases/jleducacional/${n}.webp`),
      },
      {
        id: 'esteticamarlapinho',
        nome: '@esteticamarlapinho',
        logo: '',
        texto: [
          'Projeto focado na expert, com treinamento de posicionamento digital, construção de roteiro, primeiras publicações e rebranding da página.',
          'Mapeamento de público-alvo e maior captação de leads. Foco em cursos e na construção de autoridade da marca na área de estética facial.',
          'Projeto ainda em andamento, com mudanças constantes no perfil.',
        ],
        celular: { video: 'assets/videos/esteticamarlapinho.mp4', poster: 'assets/videos/posters/esteticamarlapinho.webp', legenda: '@esteticamarlapinho' },
        formato: 'grade',
        proporcao: 225 / 300,
        imagens: [1, 2, 3, 4, 5, 6].map((n) => `assets/cases/esteticamarlapinho/${n}.webp`),
      },
    ],
  },

  final: {
    titulo: 'Pronto para o próximo passo?',
    texto: 'Vídeo, site ou sistema: me chama no WhatsApp e conta o que você precisa.',
    botaoWhatsapp: 'Conversar no WhatsApp',
    botaoInstagram: 'Ver o Instagram',
  },
};
