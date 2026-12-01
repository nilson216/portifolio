<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core';
import { motion, useMotionValue, useSpring } from 'motion-v';
import { computed } from 'vue';

/*
 * Link em formato de botao que e atraido pelo ponteiro e volta com mola.
 * Microinteracao de componente: fica com o Motion for Vue (o GSAP cuida de scroll e timelines).
 * So ativa com mouse de verdade e sem prefers-reduced-motion; no toque e um link comum.
 */
interface Props {
  href: string;
  variant?: 'solid' | 'outline';
  external?: boolean;
  download?: string;
  /** Fracao da distancia ate o ponteiro que o botao percorre. */
  strength?: number;
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'solid',
  external: false,
  download: undefined,
  strength: 0.28,
});

const hasFinePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
const isMagnetic = computed(() => hasFinePointer.value && !prefersReducedMotion.value);

const offsetX = useMotionValue(0);
const offsetY = useMotionValue(0);
const spring = { stiffness: 180, damping: 14, mass: 0.5 };
const x = useSpring(offsetX, spring);
const y = useSpring(offsetY, spring);

function handlePointerMove(event: PointerEvent): void {
  if (!isMagnetic.value) {
    return;
  }
  const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect();
  offsetX.set((event.clientX - (bounds.left + bounds.width / 2)) * props.strength);
  offsetY.set((event.clientY - (bounds.top + bounds.height / 2)) * props.strength);
}

function handlePointerLeave(): void {
  offsetX.set(0);
  offsetY.set(0);
}
</script>

<template>
  <motion.a
    :href="href"
    :target="external ? '_blank' : undefined"
    :rel="external ? 'noreferrer noopener' : undefined"
    :download="download"
    :style="{ x, y }"
    :while-press="{ scale: 0.96 }"
    class="magnetic"
    :class="`magnetic--${variant}`"
    @pointermove="handlePointerMove"
    @pointerleave="handlePointerLeave"
  >
    <span class="magnetic__fill" aria-hidden="true" />
    <span class="magnetic__label"><slot /></span>
  </motion.a>
</template>

<style scoped>
.magnetic {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  min-height: 3.25rem;
  padding: 0.9rem 1.6rem;
  border-radius: 999px;
  border: 1px solid rgb(var(--bone) / 0.28);
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  isolation: isolate;
  transition:
    color 0.45s var(--ease-expo),
    border-color 0.45s var(--ease-expo);
}

.magnetic--solid {
  background: rgb(var(--bone));
  border-color: rgb(var(--bone));
  color: rgb(var(--ink));
}

.magnetic--outline {
  color: rgb(var(--bone));
}

/* Preenchimento que sobe por tras do rotulo no hover. */
.magnetic__fill {
  position: absolute;
  inset: -1px;
  z-index: -1;
  background: rgb(var(--signal));
  border-radius: inherit;
  transform: translateY(101%);
  transition: transform 0.55s var(--ease-expo);
}

.magnetic__label {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
}

@media (hover: hover) {
  .magnetic:hover,
  .magnetic:focus-visible {
    border-color: rgb(var(--signal));
    color: rgb(var(--ink));
  }
  .magnetic:hover .magnetic__fill,
  .magnetic:focus-visible .magnetic__fill {
    transform: translateY(0);
  }
}
</style>
