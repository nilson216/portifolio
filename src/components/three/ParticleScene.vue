<script setup lang="ts">
import { TresCanvas } from '@tresjs/core';
import { computed } from 'vue';
import ParticleField from './ParticleField.vue';

/*
 * Canvas da cena. Este arquivo e o ponto de entrada do chunk 3D: three e TresJS
 * so sao baixados quando SceneBackground decide carregar a cena.
 */
const props = defineProps<{
  compact: boolean;
  /** Resolucao reduzida: liga quando a cena mede poucos quadros por segundo. */
  lowQuality: boolean;
}>();

/** Faixa de densidade de pixels. Menos pixels e a economia mais barata para manter a fluidez. */
const pixelRatio = computed<[number, number]>(() => {
  if (props.lowQuality) {
    return [0.6, 0.85];
  }
  return props.compact ? [1, 1.5] : [1, 2];
});
const emit = defineEmits<{ ready: []; slow: [] }>();
</script>

<template>
  <TresCanvas
    :alpha="true"
    :clear-alpha="0"
    :antialias="false"
    :depth="false"
    :stencil="false"
    :dpr="pixelRatio"
    power-preference="high-performance"
    @ready="emit('ready')"
  >
    <TresPerspectiveCamera :position="[0, 0.6, 6]" :fov="50" :near="0.1" :far="60" />
    <ParticleField :compact="compact" @slow="emit('slow')" />
  </TresCanvas>
</template>
