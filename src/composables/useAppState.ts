import { readonly, ref } from 'vue';

/*
 * Estado global minimo da pagina.
 * `isIntroDone` vira true quando o preloader sai: e o sinal para o hero tocar a entrada.
 */
const isIntroDone = ref(false);
const activeSection = ref('');

export function useAppState() {
  return {
    isIntroDone: readonly(isIntroDone),
    activeSection: readonly(activeSection),
    finishIntro: () => {
      isIntroDone.value = true;
    },
    setActiveSection: (id: string) => {
      activeSection.value = id;
    },
  };
}
