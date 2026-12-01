import { gsap, SplitText } from '@/lib/gsap';

interface RevealOptions {
  /** Elemento que dispara a animacao ao entrar na tela. Sem ele, toca na hora. */
  trigger?: Element | null;
  start?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
}

/*
 * Revela um texto linha por linha, subindo de tras de uma mascara.
 * autoSplit refaz a quebra quando a fonte carrega ou a largura muda, entao
 * as linhas nunca ficam erradas depois de um resize.
 * Chame dentro de useGsapMedia para a limpeza ser automatica.
 */
export function revealLines(target: Element | string, options: RevealOptions = {}): SplitText {
  const { trigger, start = 'top 82%', delay = 0, stagger = 0.09, duration = 1.15 } = options;

  return SplitText.create(target, {
    type: 'lines',
    mask: 'lines',
    linesClass: 'split-line',
    autoSplit: true,
    onSplit(self) {
      // Folga na mascara: sem ela, acentos de maiusculas (Ó, É) sao cortados
      // quando o titulo usa entrelinha apertada.
      gsap.set(self.masks, { paddingTop: '0.16em', marginTop: '-0.16em' });

      return gsap.from(self.lines, {
        yPercent: 115,
        duration,
        stagger,
        delay,
        ease: 'expo.out',
        scrollTrigger: trigger ? { trigger, start, once: true } : undefined,
      });
    },
  });
}

/** Entrada padrao de blocos: sobe e aparece ao entrar na tela. */
export function revealUp(targets: gsap.TweenTarget, trigger: Element | null, options: RevealOptions = {}): gsap.core.Tween {
  const { start = 'top 85%', delay = 0, stagger = 0.08, duration = 1 } = options;

  // opacity, e nao autoAlpha: visibility:hidden tiraria links e botoes da ordem do Tab
  // ate o scroll chegar neles, e quem navega por teclado nunca os alcancaria.
  return gsap.from(targets, {
    y: 40,
    opacity: 0,
    duration,
    stagger,
    delay,
    ease: 'expo.out',
    scrollTrigger: trigger ? { trigger, start, once: true } : undefined,
  });
}
