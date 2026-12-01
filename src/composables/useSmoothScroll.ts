import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, MEDIA, ScrollTrigger } from '@/lib/gsap';

/*
 * Scroll suave com Lenis, no mesmo relogio do GSAP.
 * Uma instancia por pagina. Com prefers-reduced-motion a pagina usa o scroll nativo,
 * e as funcoes abaixo continuam funcionando com o equivalente nativo.
 */
let lenis: Lenis | null = null;
let tick: ((time: number) => void) | null = null;
let locks = 0;

export function initSmoothScroll(): void {
  if (lenis || window.matchMedia(MEDIA.reduced).matches) {
    return;
  }

  lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);

  // O Lenis avanca no ticker do GSAP para scroll e animacoes nunca sairem de sincronia.
  tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
}

export function destroySmoothScroll(): void {
  if (tick) {
    gsap.ticker.remove(tick);
    tick = null;
  }
  lenis?.destroy();
  lenis = null;
}

interface ScrollToOptions {
  offset?: number;
  immediate?: boolean;
}

export function scrollToTarget(target: string | number | HTMLElement, options: ScrollToOptions = {}): void {
  const { offset = 0, immediate = false } = options;

  if (lenis) {
    lenis.scrollTo(target, { offset, immediate, duration: 1.4, force: true });
    return;
  }

  let top: number;
  if (typeof target === 'number') {
    top = target;
  } else {
    const element = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
    if (!element) {
      return;
    }
    top = element.getBoundingClientRect().top + window.scrollY;
  }
  window.scrollTo({ top: top + offset, behavior: 'auto' });
}

/** Trava o scroll da pagina (preloader, menu aberto). Chamadas se acumulam. */
export function lockScroll(): void {
  locks += 1;
  lenis?.stop();
  document.documentElement.style.overflow = 'hidden';
}

export function unlockScroll(): void {
  locks = Math.max(0, locks - 1);
  if (locks > 0) {
    return;
  }
  lenis?.start();
  document.documentElement.style.overflow = '';
}
