# portifolio

Portfólio de Nilson Hoffmann Neto. Vue 3, TypeScript, Vite e Tailwind, com GSAP (ScrollTrigger e SplitText), Lenis e Motion for Vue. O fundo é uma cena de partículas em Three.js via TresJS (o modo imersivo), ligada por padrão e carregada sob demanda.

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor local |
| `npm run build` | Checa os tipos e gera `dist/` |
| `npm run preview` | Serve o build de produção |
| `npm run typecheck` | Só a checagem de tipos (`vue-tsc`) |
| `npm run lint` | ESLint |

## Onde mexer

- **Conteúdo** (textos, projetos, experiências, links): `src/data/portfolio.ts`. Os componentes só leem esse arquivo.
- **Cores, espaçamentos e curvas de animação**: variáveis em `src/styles/main.css`.
- **Escala tipográfica**: `tailwind.config.js`.
- **Seções**: `src/components/sections/`, uma por arquivo, cada uma com as próprias animações.
- **Mapa interativo do hero**: `src/components/ui/BrainGraph.vue`, com as áreas e tecnologias em `knowledgeMap`, no arquivo de dados.
- **Cena 3D**: `src/components/three/`. Carrega depois que a página abre e fica sempre ligada; só não existe com `prefers-reduced-motion`.

Em um projeto, os campos `problem`, `highlights` e `repository` são opcionais: aparecem na tela quando preenchidos.

## Funcionalidades

- **Tema claro e escuro**: botão no cabeçalho ou tecla `T`. Os dois temas são as mesmas variáveis com valores diferentes, em `src/styles/main.css`.
- **Atalhos**: `1` a `5` vão para as seções e `0` volta ao topo.
- **Stack com ícones**: os ícones ficam em `src/lib/techIcons.ts`. Para uma tecnologia nova, adicione o ícone lá e o item em `src/data/portfolio.ts`.
- **Números de impacto**: lista `metrics` em `src/data/portfolio.ts`, cada um com a experiência de origem.
- **GitHub ao vivo**: calendário de contribuições do último ano, linguagem principal dos repositórios e os três atualizados por último (`src/components/ui/GithubActivity.vue`). O calendário vem de `github-contributions-api.jogruber.de`, um serviço público de terceiros; o resto, da API oficial. Cada bloco some se a fonte dele falhar.
- **Mapa do que eu faço**: grafo no hero feito com Motion for Vue. Os pontos entram com mola, acendem a área sob o mouse e podem ser arrastados.
- **Projetos como estudos de caso**: abas para escolher o projeto; setas do teclado também trocam.
- **Cena 3D sempre ligada**: em desktop e celular (no celular, com um terço das partículas). Se a taxa de quadros cair abaixo de 24 fps, ela continua ligada e passa a renderizar em resolução menor.
- **Indicadores de rolagem**: barra de progresso no topo e botão "voltar ao topo" com anel de progresso (`ScrollExtras.vue`).
- **Palavras rotativas no hero**: lista `focus`, no perfil do arquivo de dados.
- **Rodapé**: mostra o hash do commit do build.

Imagens novas vão em `public/` no formato WebP, com `width` e `height` declarados nos dados.
