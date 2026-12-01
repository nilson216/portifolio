import { onBeforeUnmount, onMounted, type Ref } from 'vue';
import { gsap, MEDIA, type MediaConditions } from '@/lib/gsap';

/*
 * Animacoes do GSAP presas ao ciclo de vida do componente.
 *
 * - O seletor de texto ('.item') so enxerga elementos dentro de `scope`.
 * - `setup` roda de novo quando uma media query muda (desktop/mobile, movimento reduzido),
 *   e tudo que a rodada anterior criou e revertido antes.
 * - Ao desmontar, tweens, ScrollTriggers e SplitTexts criados aqui sao revertidos.
 *
 * Regra do projeto: o estado inicial escondido vem de gsap.from(), nunca do CSS.
 * Se `conditions.motion` for falso, nao anime: o conteudo ja esta visivel.
 */
export function useGsapMedia(
  scope: Ref<HTMLElement | null>,
  setup: (conditions: MediaConditions) => void | (() => void),
): void {
  let media: gsap.MatchMedia | null = null;

  onMounted(() => {
    media = gsap.matchMedia(scope.value ?? undefined);
    media.add(MEDIA, (context) => setup(context.conditions as MediaConditions));
  });

  onBeforeUnmount(() => {
    media?.revert();
    media = null;
  });
}
