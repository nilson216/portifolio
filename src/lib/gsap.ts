import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

// Registro unico: todo o projeto importa o GSAP daqui, nunca direto do pacote.
gsap.registerPlugin(ScrollTrigger, SplitText);
gsap.defaults({ ease: 'expo.out', duration: 1 });

/** Media queries usadas pelo gsap.matchMedia em todas as secoes. */
export const MEDIA = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 1024px)',
  mobile: '(max-width: 1023.98px)',
} as const;

export type MediaConditions = Record<keyof typeof MEDIA, boolean>;

export { gsap, ScrollTrigger, SplitText };
