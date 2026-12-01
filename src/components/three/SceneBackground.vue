<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core';
import { computed, defineAsyncComponent, ref, watch } from 'vue';
import { useAppState } from '@/composables/useAppState';
import { MEDIA } from '@/lib/gsap';

/*
 * Fundo da pagina. Sempre existe um fundo em CSS; a cena WebGL entra por cima
 * depois da abertura, quando ha WebGL e nao ha prefers-reduced-motion.
 * O chunk 3D e baixado sob demanda. Se a taxa de quadros ficar baixa, a cena
 * continua ligada, mas passa a renderizar em resolucao menor.
 */
const ParticleScene = defineAsyncComponent(() => import('./ParticleScene.vue'));

const LOW_CORE_COUNT = 4;

const { isIntroDone } = useAppState();
const prefersReducedMotion = useMediaQuery(MEDIA.reduced);
const isSmallScreen = useMediaQuery(MEDIA.mobile);

const shouldLoad = ref(false);
const isSceneReady = ref(false);
/** Verdadeiro quando a cena mediu poucos quadros por segundo e reduziu a resolucao. */
const isLowQuality = ref(false);

/** Celular ou maquina com poucos nucleos recebe a versao leve da cena. */
const isCompact = computed(
  () => isSmallScreen.value || (navigator.hardwareConcurrency ?? LOW_CORE_COUNT) <= LOW_CORE_COUNT,
);

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

watch(
  [isIntroDone, prefersReducedMotion],
  ([introDone, reduced]) => {
    if (reduced) {
      shouldLoad.value = false;
      isSceneReady.value = false;
      return;
    }
    if (introDone && !shouldLoad.value && supportsWebGL()) {
      shouldLoad.value = true;
    }
  },
  { immediate: true },
);
</script>

<template>
  <div class="scene" aria-hidden="true">
    <div class="scene__fallback" />
    <div v-if="shouldLoad" class="scene__canvas" :class="{ 'is-ready': isSceneReady }">
      <ParticleScene
        :compact="isCompact"
        :low-quality="isLowQuality"
        @ready="isSceneReady = true"
        @slow="isLowQuality = true"
      />
    </div>
    <div class="scene__grain" />
  </div>
</template>

<style scoped>
.scene {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}

/* Fundo base: um brilho quente e baixo, como horizonte. Vale sozinho sem WebGL. */
.scene__fallback {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 70% 45% at 72% 108%, rgb(var(--signal) / 0.16), transparent 70%),
    radial-gradient(ellipse 60% 50% at 12% -10%, rgb(var(--bone) / 0.05), transparent 70%);
}

.scene__canvas {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 1.6s ease;
}
.scene__canvas.is-ready {
  opacity: 1;
}

/* Granulado estatico: tira o aspecto chapado do fundo escuro. */
.scene__grain {
  position: absolute;
  inset: 0;
  opacity: 0.07;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
</style>
