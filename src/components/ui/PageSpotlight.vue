<script setup lang="ts">
import { useEventListener, useMediaQuery } from '@vueuse/core';
import { computed, ref } from 'vue';
import { MEDIA } from '@/lib/gsap';

/*
 * Foco de luz suave que acompanha o ponteiro por toda a pagina.
 * Da profundidade ao fundo sem competir com o conteudo. So existe com mouse
 * e sem prefers-reduced-motion; a posicao vai em variaveis CSS, sem re-render do Vue.
 */
const hasFinePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
const prefersReducedMotion = useMediaQuery(MEDIA.reduced);
const isEnabled = computed(() => hasFinePointer.value && !prefersReducedMotion.value);

const spotlight = ref<HTMLElement | null>(null);
const isActive = ref(false);

useEventListener(
  window,
  'pointermove',
  (event: PointerEvent) => {
    const element = spotlight.value;
    if (!element || event.pointerType !== 'mouse') {
      return;
    }
    element.style.setProperty('--spot-x', `${event.clientX}px`);
    element.style.setProperty('--spot-y', `${event.clientY}px`);
    isActive.value = true;
  },
  { passive: true },
);

useEventListener(document.documentElement, 'pointerleave', () => {
  isActive.value = false;
});
</script>

<template>
  <div v-if="isEnabled" ref="spotlight" class="spotlight" :class="{ 'is-active': isActive }" aria-hidden="true" />
</template>

<style scoped>
.spotlight {
  position: fixed;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: radial-gradient(
    38rem circle at var(--spot-x, 50%) var(--spot-y, 50%),
    rgb(var(--signal) / 0.075),
    transparent 75%
  );
  opacity: 0;
  transition: opacity 0.6s ease;
}
.spotlight.is-active {
  opacity: 1;
}
</style>
