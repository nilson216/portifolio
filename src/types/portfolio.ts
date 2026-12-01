import type { TechIconKey } from '@/lib/techIcons';

export interface Profile {
  name: string;
  firstName: string;
  lastName: string;
  role: string;
  roleHighlight: string;
  blurb: string;
  /** O que ele constroi: palavras que se alternam no hero. */
  focus: string[];
  availability: string;
  avatar: string;
  resume: { href: string; fileName: string; size: string };
  /** Repositorio deste site, usado no rodape. */
  sourceUrl: string;
  ctaPrimary: string;
  ctaSecondary: string;
}

export interface About {
  title: string;
  description: string;
  highlights: string[];
  facts: { label: string; value: string; detail?: string }[];
}

export interface TechnologyItem {
  name: string;
  /** Chave do icone em src/lib/techIcons.ts. */
  icon: TechIconKey;
}

export interface TechnologyGroup {
  category: string;
  items: TechnologyItem[];
}

export interface ExperienceItem {
  period: string;
  startYear: string;
  role: string;
  company: string;
  description: string;
  /** Contribuicoes detalhadas. Vazio quando so ha a descricao. */
  contributions: string[];
  current?: boolean;
}

/** Numero de impacto, sempre com a experiencia de onde ele vem. */
export interface Metric {
  value: number;
  suffix: string;
  label: string;
  source: string;
}

export interface Education {
  course: string;
  institution: string;
  period: string;
  status: string;
}

export interface Project {
  title: string;
  /** Tipo de produto, como aparece na faixa de metadados. */
  kind: string;
  status: 'No ar' | 'Em desenvolvimento';
  description: string;
  /** Problema que o projeto resolve. Opcional: so aparece quando informado. */
  problem?: string;
  /** O que foi construido. Opcional: so aparece quando informado. */
  highlights?: string[];
  tech: string[];
  link: string;
  /** Repositorio do projeto. Opcional: so aparece quando informado. */
  repository?: string;
  image: { src: string; width: number; height: number; fit: 'cover' | 'contain' };
}

export interface SocialLink {
  label: string;
  href: string;
  handle: string;
}

export interface NavItem {
  id: string;
  label: string;
}
