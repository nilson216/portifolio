import { ref } from 'vue';

/*
 * Atividade publica no GitHub: repositorios recentes, linguagens e o calendario de
 * contribuicoes do ultimo ano. Tudo aqui e um extra: se uma fonte falhar, a parte
 * dela simplesmente nao aparece. As respostas ficam em sessionStorage.
 *
 * Fontes:
 *   - api.github.com (oficial, 60 requisicoes por hora por IP sem autenticacao);
 *   - github-contributions-api.jogruber.de (servico publico de terceiros, o mesmo
 *     usado pela biblioteca react-github-calendar), porque a API oficial nao
 *     entrega o calendario sem token.
 */
export interface GithubRepo {
  name: string;
  url: string;
  language: string | null;
  pushedAt: string;
}

export interface LanguageShare {
  name: string;
  percent: number;
}

export interface ContributionDay {
  date: string;
  count: number;
  /** Intensidade de 0 a 4, calculada pelo GitHub. */
  level: number;
}

type State = 'idle' | 'loading' | 'ready' | 'error';

interface ApiRepo {
  name: string;
  html_url: string;
  language: string | null;
  pushed_at: string;
  fork: boolean;
}

interface ApiCalendar {
  total: Record<string, number>;
  contributions: ContributionDay[];
}

const CACHE_MINUTES = 30;
const REQUEST_TIMEOUT_MS = 7000;
const RECENT_REPOS = 3;
const TOP_LANGUAGES = 5;

/** Busca JSON com limite de tempo e cache de sessao. */
async function fetchCached<T>(key: string, url: string): Promise<T> {
  try {
    const cached = JSON.parse(sessionStorage.getItem(key) ?? 'null') as { savedAt: number; data: T } | null;
    if (cached && Date.now() - cached.savedAt < CACHE_MINUTES * 60_000) {
      return cached.data;
    }
  } catch {
    // Cache ilegivel ou indisponivel: segue para a rede.
  }

  const response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`${url} respondeu ${response.status}`);
  }
  const data = (await response.json()) as T;

  try {
    sessionStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), data }));
  } catch {
    // Sem sessionStorage: so nao ha cache.
  }
  return data;
}

export function useGithubActivity(username: string) {
  const repos = ref<GithubRepo[]>([]);
  const languages = ref<LanguageShare[]>([]);
  const days = ref<ContributionDay[]>([]);
  const totalContributions = ref(0);
  const reposState = ref<State>('idle');
  const calendarState = ref<State>('idle');

  async function loadRepos(): Promise<void> {
    reposState.value = 'loading';
    try {
      const data = await fetchCached<ApiRepo[]>(
        `github-repos:${username}`,
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=100`,
      );
      // Forks e o repositorio de perfil (mesmo nome do usuario) nao sao projetos.
      const own = data.filter((repo) => !repo.fork && repo.name !== username);

      repos.value = own
        .slice(0, RECENT_REPOS)
        .map((repo) => ({ name: repo.name, url: repo.html_url, language: repo.language, pushedAt: repo.pushed_at }));

      // Participacao de cada linguagem: quantos repositorios a tem como principal.
      const counts = new Map<string, number>();
      for (const repo of own) {
        if (repo.language) {
          counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
        }
      }
      const withLanguage = [...counts.values()].reduce((sum, count) => sum + count, 0);
      languages.value = [...counts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, TOP_LANGUAGES)
        .map(([name, count]) => ({ name, percent: Math.round((count / withLanguage) * 100) }));

      reposState.value = 'ready';
    } catch {
      reposState.value = 'error';
    }
  }

  async function loadCalendar(): Promise<void> {
    calendarState.value = 'loading';
    try {
      const data = await fetchCached<ApiCalendar>(
        `github-calendar:${username}`,
        `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
      );
      days.value = data.contributions;
      totalContributions.value = data.total.lastYear ?? data.contributions.reduce((sum, day) => sum + day.count, 0);
      calendarState.value = 'ready';
    } catch {
      calendarState.value = 'error';
    }
  }

  /** Dispara as duas buscas uma unica vez. */
  async function load(): Promise<void> {
    if (reposState.value !== 'idle') {
      return;
    }
    await Promise.all([loadRepos(), loadCalendar()]);
  }

  return { repos, languages, days, totalContributions, reposState, calendarState, load };
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31_536_000],
  ['month', 2_592_000],
  ['week', 604_800],
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
];

const relativeTime = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' });

/** "há 3 dias", "há 2 meses": tempo decorrido desde uma data ISO. */
export function timeAgo(isoDate: string): string {
  const seconds = Math.round((new Date(isoDate).getTime() - Date.now()) / 1000);
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) {
      return relativeTime.format(Math.round(seconds / size), unit);
    }
  }
  return 'agora há pouco';
}
