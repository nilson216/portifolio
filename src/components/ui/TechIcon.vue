<script setup lang="ts">
import { computed } from 'vue';
import { techIcons, type TechIconKey } from '@/lib/techIcons';

const props = defineProps<{ name: TechIconKey }>();

const icon = computed(() => techIcons[props.name]);
</script>

<template>
  <svg
    class="tech-icon"
    viewBox="0 0 24 24"
    :fill="icon.mode === 'fill' ? 'currentColor' : 'none'"
    :stroke="icon.mode === 'stroke' ? 'currentColor' : 'none'"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path :d="icon.path" />
  </svg>
</template>

<style scoped>
.tech-icon {
  display: block;
  width: 1em;
  height: 1em;
  flex-shrink: 0;
}
</style>
