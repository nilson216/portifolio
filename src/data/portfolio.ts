import type {
  About,
  Education,
  Metric,
  ExperienceItem,
  NavItem,
  Profile,
  Project,
  SocialLink,
  TechnologyGroup,
} from '@/types/portfolio';

/*
 * Todo o conteudo do portfolio mora aqui. Os componentes so leem estes dados,
 * entao atualizar um texto, um projeto ou uma experiencia nao exige mexer em layout.
 * Fonte: os dados da versao anterior do site e o curriculo em public/.
 */

export const profile: Profile = {
  name: 'Nilson Hoffmann Neto',
  firstName: 'Nilson',
  lastName: 'Hoffmann Neto',
  role: 'Desenvolvedor Full Stack Júnior',
  roleHighlight: 'Full Stack',
  blurb:
    'Desenvolvo sistemas modernos, como automações e aplicações web, com foco em clareza visual, dados bem apresentados e entregas consistentes.',
  focus: ['automações', 'integrações', 'aplicações web', 'soluções com IA'],
  availability: 'Disponível para projetos',
  avatar: '/me.webp',
  resume: { href: '/Curriculo-NilsonHoffmann.pdf', fileName: 'Curriculo-NilsonHoffmann.pdf', size: '126 kB' },
  sourceUrl: 'https://github.com/nilson216/portifolio',
  ctaPrimary: 'Ver projetos',
  ctaSecondary: 'Baixar currículo',
};

export const navigation: NavItem[] = [
  { id: 'sobre', label: 'Sobre' },
  { id: 'stack', label: 'Stack' },
  { id: 'trajetoria', label: 'Trajetória' },
  { id: 'projetos', label: 'Projetos' },
  { id: 'contato', label: 'Contato' },
];

export const about: About = {
  title: 'Sobre mim',
  description:
    'Sou desenvolvedor full stack júnior apaixonado por criar interfaces limpas, intuitivas e bem otimizadas. Tenho experiência com as principais tecnologias do ecossistema JavaScript e Python, e foco em entregar projetos que combinam design cuidadoso com funcionalidade robusta.',
  highlights: [
    'Automações em Python e com IA que eliminam tarefas manuais e devolvem horas às equipes',
    'Segundo cérebro servido como MCP: o conhecimento vira contexto para agentes de IA',
    'Endpoints integrados a provedores de IA, a base das automações inteligentes',
  ],
  facts: [
    {
      label: 'Formação',
      value: 'Ciência da Computação',
      detail: 'Bacharelado na Univali, em andamento',
    },
    {
      label: 'Experiência',
      value: 'Mais de 1 ano',
      detail: 'em desenvolvimento web e automação',
    },
    {
      label: 'Atualmente',
      value: 'Trust Group e Trinity',
      detail: 'automação, backend e Vue.js',
    },
  ],
};

/*
 * Mapa interativo do hero: areas de atuacao e as tecnologias de cada uma.
 * So entra o que esta na Stack, na Trajetoria ou foi informado pelo dono do site.
 */
export const knowledgeMap = {
  center: 'Nilson',
  hubs: [
    { id: 'automacao', label: 'Automação', leaves: ['Python', 'Flask', 'FastAPI'] },
    { id: 'ia', label: 'IA', leaves: ['MCP', 'Segundo cérebro', 'Provedores de IA'] },
    { id: 'web', label: 'Web', leaves: ['Vue.js', 'React', 'Next.js'] },
    { id: 'dados', label: 'Dados', leaves: ['Oracle', 'PostgreSQL', 'Redis'] },
    // Ordem pensada para o desenho: o rotulo mais curto fica voltado para a area vizinha.
    { id: 'infra', label: 'Infra', leaves: ['APIs REST', 'Docker', 'Git'] },
  ],
};

/** Frases que correm na faixa logo abaixo do hero. */
export const highlights: string[] = [
  'Automação de processos com Python',
  'Segundo cérebro como MCP',
  'Endpoints com provedores de IA',
  'Integrações com APIs REST, Oracle e Docker',
  'Aplicações web com Vue.js, React e Next.js',
];

export const technologies: TechnologyGroup[] = [
  {
    category: 'Linguagens',
    items: [
      { name: 'TypeScript', icon: 'typescript' },
      { name: 'JavaScript', icon: 'javascript' },
      { name: 'Python', icon: 'python' },
      { name: 'PHP', icon: 'php' },
      { name: 'SQL', icon: 'sql' },
      { name: 'HTML5', icon: 'html5' },
      { name: 'CSS3', icon: 'css3' },
    ],
  },
  {
    category: 'Frontend',
    items: [
      { name: 'React', icon: 'react' },
      { name: 'Next.js', icon: 'nextjs' },
      { name: 'Vue.js', icon: 'vue' },
      { name: 'Tailwind CSS', icon: 'tailwind' },
    ],
  },
  {
    category: 'Backend',
    items: [
      { name: 'Node.js', icon: 'nodejs' },
      { name: 'Flask', icon: 'flask' },
      { name: 'FastAPI', icon: 'fastapi' },
      { name: 'APIs REST', icon: 'rest' },
    ],
  },
  {
    category: 'Banco de dados',
    items: [
      { name: 'PostgreSQL', icon: 'postgresql' },
      { name: 'Oracle', icon: 'oracle' },
      { name: 'SQL Server', icon: 'sqlserver' },
      { name: 'MySQL', icon: 'mysql' },
      { name: 'MongoDB', icon: 'mongodb' },
      { name: 'Redis', icon: 'redis' },
    ],
  },
  {
    category: 'Infraestrutura',
    items: [
      { name: 'Docker', icon: 'docker' },
      { name: 'Linux', icon: 'linux' },
      { name: 'Jenkins', icon: 'jenkins' },
      { name: 'Git', icon: 'git' },
      { name: 'GitHub', icon: 'github' },
      { name: 'Bitbucket', icon: 'bitbucket' },
    ],
  },
  {
    category: 'Ferramentas',
    items: [
      { name: 'Jest', icon: 'jest' },
      { name: 'Swagger', icon: 'swagger' },
      { name: 'Scrum', icon: 'scrum' },
    ],
  },
];

export const experience: ExperienceItem[] = [
  {
    period: 'jan 2026 — presente',
    startYear: '2026',
    role: 'Auxiliar de Desenvolvimento Full Stack',
    company: 'Trust Group',
    description:
      'Desenvolvimento e manutenção de robôs de automação e integrações com APIs REST, Oracle e Docker.',
    contributions: [
      'Mais de 10 automações desenvolvidas e mantidas em Python, Flask e FastAPI, eliminando tarefas manuais repetitivas.',
      'Refatoração de mais de 110 robôs de código legado, reduzindo erros de execução e facilitando a manutenção pela equipe.',
      'Integração de APIs REST com banco Oracle e containers Docker em produção, em um ambiente com mais de 5 sistemas interconectados.',
      'Criação do segundo cérebro da equipe, servido como MCP, com automações e endpoints integrados a provedores de IA.',
      'Versionamento com Git e Bitbucket, em Scrum.',
    ],
    current: true,
  },
  {
    period: 'jan 2026 — presente',
    startYear: '2026',
    role: 'Estagiário Full Stack (Vue.js)',
    company: 'Trinity',
    description: 'Desenvolvimento e entrega de funcionalidades web com Vue.js e TypeScript.',
    contributions: [
      'Interfaces responsivas, mantendo a consistência visual do sistema.',
      'APIs REST, Redis e bancos Oracle e SQL em aplicações de médio e grande porte.',
    ],
    current: true,
  },
  {
    period: 'jun 2025 — nov 2025',
    startYear: '2025',
    role: 'Desenvolvedor Web',
    company: 'Energy Simple',
    description: 'Manutenção e evolução de sistemas web, correção de bugs e novas funcionalidades.',
    contributions: [
      'Mais de 6 funcionalidades web entregues com PHP e SQL em 6 meses, cobrindo frontend e backend.',
      'Mais de 20 bugs críticos corrigidos, contribuindo para a estabilidade da plataforma.',
      'Performance de 4 páginas principais melhorada, com menor tempo de carregamento.',
    ],
  },
  {
    period: 'out 2024 — mar 2025',
    startYear: '2024',
    role: 'Estagiário de TI (Infraestrutura)',
    company: 'KPM Logistics',
    description: 'Suporte presencial e remoto, diagnóstico de problemas técnicos, equipamentos e redes.',
    contributions: [
      'Mais de 50 chamados técnicos atendidos por mês, com tempo médio de resolução inferior a 24 horas.',
      'Consultas em SQL Server para apoiar a manutenção de um banco com mais de 10.000 registros.',
      'Mais de 15 processos técnicos documentados.',
    ],
  },
  {
    period: 'jun 2023 — set 2024',
    startYear: '2023',
    role: 'Responsável por inventário',
    company: 'Trust Group',
    description: 'Monitoramento e administração de estoque, atendimento a chamados de suporte.',
    contributions: [],
  },
];

/** Numeros informados pelo dono do site. Cada um aponta a experiencia de origem. */
export const metrics: Metric[] = [
  { value: 110, suffix: '+', label: 'robôs refatorados', source: 'Trust Group' },
  { value: 10, suffix: '+', label: 'automações desenvolvidas', source: 'Trust Group' },
  { value: 30, suffix: ' mil+', label: 'reais em valor de projeto', source: 'Trust Group' },
  { value: 1, suffix: '', label: 'segundo cérebro criado, servido como MCP', source: 'Trust Group' },
];

export const education: Education = {
  course: 'Bacharelado em Ciência da Computação',
  institution: 'Univali',
  period: 'jan 2025 — jan 2028',
  status: 'Em andamento',
};

/*
 * Tipo, stack e destaques foram conferidos no codigo de cada repositorio
 * (package.json, schema do banco, rotas), nao deduzidos da descricao.
 */
export const projects: Project[] = [
  {
    title: 'Curto',
    kind: 'Encurtador de URL full stack',
    status: 'No ar',
    description:
      'Encurtador de links: a pessoa cola um endereço longo e recebe um link curto, que redireciona para o endereço original.',
    highlights: [
      'Códigos curtos em base62, gerados a partir de um contador atômico e embaralhados com Hashids, sem checagem de colisão.',
      'API em Fastify com validação em Zod, documentação em Swagger e testes automatizados.',
      'Links guardados no MongoDB, com Redis opcional para o contador.',
    ],
    tech: ['Fastify', 'TypeScript', 'MongoDB', 'React', 'Vite', 'Tailwind'],
    link: 'https://curto-nilson.onrender.com',
    repository: 'https://github.com/nilson216/encurtador-url',
    image: { src: '/projects/encurtador-url.webp', width: 1600, height: 860, fit: 'cover' },
  },
  {
    title: 'Dr.Agenda',
    kind: 'Aplicação web full stack',
    status: 'No ar',
    description:
      'Plataforma de agendamento de consultas médicas, permitindo marcação, gerenciamento de horários e organização prática entre pacientes e profissionais de saúde.',
    highlights: [
      'Painel com gráfico de agendamentos e faturamento.',
      'Autenticação com Better Auth e integração com Stripe.',
      'Dados em PostgreSQL, com Drizzle ORM.',
    ],
    tech: ['Next.js', 'TypeScript', 'PostgreSQL', 'Drizzle ORM', 'Tailwind', 'shadcn/ui'],
    link: 'https://doutor-agenda-jade.vercel.app/',
    repository: 'https://github.com/nilson216/doutor_agenda',
    image: { src: '/projects/dr-agenda.webp', width: 1600, height: 857, fit: 'cover' },
  },
  {
    title: 'FinTrack',
    kind: 'Aplicação web',
    status: 'No ar',
    description:
      'Plataforma para acompanhar ganhos, gastos, investimentos, saldo, categorias e gráficos de forma prática e organizada.',
    highlights: [
      'Gráfico interativo de ganhos, gastos e investimentos organizados por categoria.',
      'Consome uma API própria em Node.js, Express e Prisma, com PostgreSQL.',
    ],
    tech: ['React', 'Vite', 'Tailwind', 'Recharts', 'API REST'],
    link: 'https://fintrack-8rc9.onrender.com',
    repository: 'https://github.com/nilson216/fintrack',
    image: { src: '/projects/fintrack.webp', width: 800, height: 391, fit: 'cover' },
  },
  {
    title: 'Rosanna',
    kind: 'Sistema web full stack',
    status: 'No ar',
    description:
      'Sistema de estoque para docerias: ingredientes, movimentações e quantidades em tempo real por usuário, com dados isolados.',
    problem: 'Controle de estoque para docerias, com suporte a mais de 100 ingredientes.',
    highlights: [
      'Dados isolados por usuário, com autenticação JWT.',
      'Histórico de entradas e saídas, com ajuste automático do estoque.',
      'API REST em Express e Prisma, documentada com Swagger.',
    ],
    tech: ['React', 'Vite', 'Tailwind', 'Node.js', 'Express', 'Prisma', 'PostgreSQL'],
    link: 'https://estoque-doceria-frontend.onrender.com',
    repository: 'https://github.com/nilson216/estoque-doceria',
    image: { src: '/projects/rosanna.webp', width: 800, height: 403, fit: 'cover' },
  },
  {
    title: 'Restaurante Service',
    kind: 'Aplicação web',
    status: 'Em desenvolvimento',
    description:
      'Aplicação web para restaurantes, em desenvolvimento: cadastro de restaurantes, cardápio por restaurante e pedidos.',
    highlights: [
      'Cardápio com categorias e produtos, em uma página por restaurante.',
      'Login próprio e integração com Stripe.',
      'Testes de ponta a ponta com Cypress.',
    ],
    tech: ['Next.js', 'TypeScript', 'Prisma', 'PostgreSQL', 'Stripe', 'Cypress'],
    link: 'https://restaurant-service-eng2.vercel.app/',
    repository: 'https://github.com/nilson216/restaurant-service-eng2',
    image: { src: '/projects/restaurant-service.webp', width: 1600, height: 773, fit: 'cover' },
  },
  {
    title: 'Barbearia com IA',
    kind: 'Aplicação web com IA',
    status: 'No ar',
    description:
      'Agendamento para barbearias com um assistente de IA: pela conversa, ele busca barbearias, consulta os horários livres e cria o agendamento.',
    problem: 'Reduz o tempo gasto em agendamentos manuais por telefone.',
    highlights: [
      'Assistente em chat com Gemini, pelo AI SDK, com ferramentas para buscar barbearias, consultar horários e agendar.',
      'Agendamento de serviços por barbearia, com as reservas de cada cliente.',
      'Autenticação com Better Auth e integração com Stripe.',
    ],
    tech: ['Next.js', 'TypeScript', 'AI SDK', 'Gemini', 'Prisma', 'PostgreSQL'],
    link: 'https://fsw-aparatus-beta.vercel.app/',
    repository: 'https://github.com/nilson216/FSW-Aparatus',
    image: { src: '/projects/barbearia-ia.webp', width: 730, height: 920, fit: 'contain' },
  },
];

export const socials: SocialLink[] = [
  { label: 'GitHub', href: 'https://github.com/nilson216', handle: 'nilson216' },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/nilson-hoffmann-neto-667910301/',
    handle: 'Nilson Hoffmann Neto',
  },
];

export const email = 'netohjunior216@gmail.com';

export const contact = {
  title: 'Pronto para colaborar?',
  description:
    'Se você busca alguém para desenvolver aplicações web modernas com foco em performance, vamos conversar.',
};
