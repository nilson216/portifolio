import {
  siBitbucket,
  siCss,
  siDocker,
  siFastapi,
  siFlask,
  siGit,
  siGithub,
  siHtml5,
  siJavascript,
  siJenkins,
  siJest,
  siLinux,
  siMongodb,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siPhp,
  siPostgresql,
  siPython,
  siReact,
  siRedis,
  siSwagger,
  siTailwindcss,
  siTypescript,
  siVuedotjs,
} from 'simple-icons';

/*
 * Icones das tecnologias. Os de marca vem do pacote simple-icons, importados um a um
 * para so os usados entrarem no bundle. Oracle e SQL Server nao existem no pacote, e
 * SQL, API REST e Scrum sao conceitos, nao marcas: esses usam um glifo generico
 * em vez do logotipo de outra coisa.
 */
export interface TechIcon {
  /** Caminho SVG em viewBox 0 0 24 24. */
  path: string;
  /** 'fill' para logotipos, 'stroke' para os glifos genericos de traco. */
  mode: 'fill' | 'stroke';
  /** Cor da marca no hover. Ausente quando a marca e escura demais para o fundo. */
  color?: string;
}

const MIN_LUMINANCE = 0.12;

/** Luminancia relativa (WCAG) de uma cor hexadecimal sem '#'. */
function luminance(hex: string): number {
  const channels = [0, 2, 4].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (channels[0] ?? 0) + 0.7152 * (channels[1] ?? 0) + 0.0722 * (channels[2] ?? 0);
}

function brand(icon: { path: string; hex: string }): TechIcon {
  // Marcas quase pretas (GitHub, Next.js) sumiriam no tema escuro: ficam na cor do texto.
  const color = luminance(icon.hex) >= MIN_LUMINANCE ? `#${icon.hex}` : undefined;
  return { path: icon.path, mode: 'fill', color };
}

const DATABASE: TechIcon = {
  mode: 'stroke',
  path: 'M4 6c0-1.66 3.58-3 8-3s8 1.34 8 3-3.58 3-8 3-8-1.34-8-3ZM4 6v6c0 1.66 3.58 3 8 3s8-1.34 8-3V6M4 12v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6',
};

const API: TechIcon = {
  mode: 'stroke',
  path: 'M8 4 3 12l5 8M16 4l5 8-5 8M13.5 6l-3 12',
};

const CYCLE: TechIcon = {
  mode: 'stroke',
  path: 'M20 12a8 8 0 0 1-13.66 5.66M4 12a8 8 0 0 1 13.66-5.66M17.5 2.5v4h-4M6.5 21.5v-4h4',
};

export const techIcons = {
  typescript: brand(siTypescript),
  javascript: brand(siJavascript),
  python: brand(siPython),
  php: brand(siPhp),
  sql: DATABASE,
  html5: brand(siHtml5),
  css3: brand(siCss),
  react: brand(siReact),
  nextjs: brand(siNextdotjs),
  vue: brand(siVuedotjs),
  tailwind: brand(siTailwindcss),
  nodejs: brand(siNodedotjs),
  flask: brand(siFlask),
  fastapi: brand(siFastapi),
  rest: API,
  postgresql: brand(siPostgresql),
  oracle: DATABASE,
  sqlserver: DATABASE,
  mysql: brand(siMysql),
  mongodb: brand(siMongodb),
  redis: brand(siRedis),
  docker: brand(siDocker),
  linux: brand(siLinux),
  jenkins: brand(siJenkins),
  git: brand(siGit),
  github: brand(siGithub),
  bitbucket: brand(siBitbucket),
  jest: brand(siJest),
  swagger: brand(siSwagger),
  scrum: CYCLE,
} satisfies Record<string, TechIcon>;

export type TechIconKey = keyof typeof techIcons;
