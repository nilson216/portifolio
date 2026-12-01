<script setup lang="ts">
import { useIntervalFn, useMediaQuery } from '@vueuse/core';
import { AnimatePresence, motion } from 'motion-v';
import { computed, ref } from 'vue';
import { MEDIA } from '@/lib/gsap';

/*
 * Frase com a ultima palavra trocando em ciclo: a que sai sobe, a que entra vem de baixo.
 * Leitores de tela recebem a frase inteira, uma vez. Com prefers-reduced-motion
 * a lista completa aparece escrita, sem troca.
 */
const props = defineProps<{
  prefix: string;
  words: string[];
}>();

const INTERVAL_MS = 2400;
const EASE_EXPO = [0.16, 1, 0.3, 1] as const;

const prefersReducedMotion = useMediaQuery(MEDIA.reduced);
const index = ref(0);
const current = computed(() => props.words[index.value] ?? '');
const sentence = computed(() => `${props.prefix} ${new Intl.ListFormat('pt-BR').format(props.words)}.`);

useIntervalFn(() => {
  if (!prefersReducedMotion.value) {
    index.value = (index.value + 1) % props.words.length;
  }
}, INTERVAL_MS);
</script>

<template>
  <p class="rotator">
    <span class="sr-only">{{ sentence }}</span>

    <span v-if="prefersReducedMotion" aria-hidden="true">{{ sentence }}</span>

    <span v-else class="rotator__line" aria-hidden="true">
      {{ prefix }}
      <span class="rotator__slot">
        <AnimatePresence mode="wait">
          <motion.span
            :key="current"
            class="rotator__word"
            :initial="{ y: '100%', opacity: 0 }"
            :animate="{ y: '0%', opacity: 1 }"
            :exit="{ y: '-100%', opacity: 0 }"
            :transition="{ duration: 0.45, ease: EASE_EXPO }"
          >
            {{ current }}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  </p>
</template>

<style scoped>
.rotator {
  font-family: 'JetBrains Mono', Consolas, monospace;
  font-size: 0.9375rem;
  color: rgb(var(--ash));
}

.rotator__line {
  display: inline-flex;
  align-items: baseline;
  gap: 0.6ch;
}

/* A mascara esconde a palavra enquanto ela entra e sai na vertical. */
.rotator__slot {
  display: inline-flex;
  overflow: hidden;
  height: 1.5em;
  line-height: 1.5;
}

.rotator__word {
  display: inline-block;
  color: rgb(var(--signal));
  white-space: nowrap;
}
</style>
