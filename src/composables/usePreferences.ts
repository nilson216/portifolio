import { readonly, ref } from 'vue';
import { MEDIA } from '@/lib/gsap';

/*
 * Preferencia de quem visita: o tema, guardado no localStorage.
 */
export type Theme = 'dark' | 'light';

const THEME_COLORS: Record<Theme, string> = { dark: '#0b0b0c', light: '#f0ece4' };
const REVEAL_MS = 750;

function read<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return allowed.includes(value as T) ? (value as T) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Sem acesso ao armazenamento (modo privado restrito): a preferencia vale so nesta visita.
  }
}

const theme = ref<Theme>(read('theme', ['dark', 'light'], 'dark'));
function applyTheme(next: Theme): void {
  theme.value = next;
  document.documentElement.dataset.theme = next;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[next]);
}

applyTheme(theme.value);

/*
 * Troca o tema. Com a View Transitions API, o tema novo se abre em circulo a partir
 * do ponto do clique. Sem a API, ou com prefers-reduced-motion, a troca e imediata.
 */
function toggleTheme(origin?: { x: number; y: number }): void {
  const next: Theme = theme.value === 'dark' ? 'light' : 'dark';
  save('theme', next);

  const canAnimate = 'startViewTransition' in document && !window.matchMedia(MEDIA.reduced).matches;
  if (!canAnimate) {
    applyTheme(next);
    return;
  }

  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  // Raio ate o canto mais distante: o circulo precisa cobrir a tela inteira.
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  const transition = document.startViewTransition(() => applyTheme(next));
  void transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: REVEAL_MS, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', pseudoElement: '::view-transition-new(root)' },
    );
  });
}

export function usePreferences() {
  return {
    theme: readonly(theme),
    toggleTheme,
  };
}
