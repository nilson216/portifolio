<script setup lang="ts">
withDefaults(defineProps<{ direction?: 'up-right' | 'down' | 'up' }>(), { direction: 'up-right' });
</script>

<template>
  <svg
    class="arrow"
    :class="`arrow--${direction}`"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="square"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M4 12 12 4M5.5 4H12v6.5" />
  </svg>
</template>

<style scoped>
.arrow {
  display: inline-block;
  width: 1em;
  height: 1em;
  flex-shrink: 0;
}
.arrow--down {
  transform: rotate(135deg);
}
.arrow--up {
  transform: rotate(-45deg);
}
</style>
