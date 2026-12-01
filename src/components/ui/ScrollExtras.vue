<script setup lang="ts">
import { AnimatePresence, motion, useScroll, useSpring } from 'motion-v';
import { onBeforeUnmount, ref } from 'vue';
import ArrowIcon from '@/components/ui/ArrowIcon.vue';

/*
 * Dois indicadores de rolagem feitos com Motion for Vue:
 *   - barra fina no topo, que cresce com o avanco da pagina (com mola, para nao tremer);
 *   - botao "voltar ao topo" com um anel que mostra o mesmo avanco. Ele so aparece
 *     depois da primeira tela e some com animacao ao voltar para o inicio.
 */
const SHOW_AFTER_PX = 700;

const { scrollY, scrollYProgress } = useScroll();
const barScale = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });

const progress = ref(0);
const isPastFirstScreen = ref(false);

const stopProgress = scrollYProgress.on('change', (value) => {
  progress.value = value;
});
const stopPosition = scrollY.on('change', (value) => {
  isPastFirstScreen.value = value > SHOW_AFTER_PX;
});

onBeforeUnmount(() => {
  stopProgress();
  stopPosition();
});
</script>

<template>
  <motion.div class="scroll-bar" :style="{ scaleX: barScale }" aria-hidden="true" />

  <AnimatePresence>
    <motion.a
      v-if="isPastFirstScreen"
      href="#inicio"
      class="to-top"
      aria-label="Voltar ao topo"
      :initial="{ opacity: 0, scale: 0.5 }"
      :animate="{ opacity: 1, scale: 1 }"
      :exit="{ opacity: 0, scale: 0.5 }"
      :transition="{ type: 'spring', stiffness: 300, damping: 22 }"
      :while-hover="{ scale: 1.08 }"
      :while-press="{ scale: 0.92 }"
    >
      <!-- pathLength="1": o traco mede 1, entao o offset e direto "quanto falta". -->
      <svg class="to-top__ring" viewBox="0 0 48 48" aria-hidden="true">
        <circle class="to-top__track" cx="24" cy="24" r="22" />
        <circle class="to-top__value" cx="24" cy="24" r="22" pathLength="1" :style="{ strokeDashoffset: 1 - progress }" />
      </svg>
      <ArrowIcon direction="up" />
    </motion.a>
  </AnimatePresence>
</template>

<style scoped>
.scroll-bar {
  position: fixed;
  inset: 0 0 auto 0;
  z-index: 70;
  height: 2px;
  background: rgb(var(--signal));
  transform-origin: left center;
  pointer-events: none;
}

.to-top {
  position: fixed;
  right: clamp(1rem, 3vw, 2.5rem);
  bottom: clamp(1rem, 3vw, 2rem);
  z-index: 45;
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: 999px;
  background: rgb(var(--surface) / 0.9);
  color: rgb(var(--bone));
  transition: color 0.3s ease;
}
.to-top:hover {
  color: rgb(var(--signal));
}

.to-top__ring {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
  fill: none;
  stroke-width: 2;
}
.to-top__track {
  stroke: rgb(var(--bone) / 0.18);
}
.to-top__value {
  stroke: rgb(var(--signal));
  stroke-dasharray: 1;
  stroke-linecap: round;
}
</style>
