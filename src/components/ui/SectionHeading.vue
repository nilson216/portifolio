<script setup lang="ts">
import { ref } from 'vue';
import { useGsapMedia } from '@/composables/useGsapMedia';
import { gsap } from '@/lib/gsap';
import { revealLines } from '@/lib/reveal';

/* Cabecalho padrao de secao: numero, rotulo, linha e titulo de display. */
defineProps<{
  index: string;
  label: string;
  title: string;
  headingId: string;
}>();

const root = ref<HTMLElement | null>(null);

useGsapMedia(root, ({ motion }) => {
  if (!motion) {
    return;
  }

  const trigger = { trigger: root.value, start: 'top 85%', once: true };

  gsap.from('.heading__rule', { scaleX: 0, duration: 1.4, ease: 'expo.inOut', scrollTrigger: trigger });

  gsap.from('.heading__meta', { opacity: 0, duration: 0.8, scrollTrigger: trigger });

  revealLines('.heading__title', { trigger: root.value, start: 'top 85%' });
});
</script>

<template>
  <header ref="root" class="heading">
    <div class="heading__bar">
      <p class="heading__meta label">
        <span class="text-signal" aria-hidden="true">{{ index }}</span>
        <span aria-hidden="true"> / </span>
        <span>{{ label }}</span>
      </p>
      <span class="heading__rule" aria-hidden="true" />
    </div>
    <h2 :id="headingId" class="heading__title display text-title">{{ title }}</h2>
  </header>
</template>

<style scoped>
.heading__bar {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  margin-bottom: clamp(1.5rem, 3vw, 2.75rem);
}

.heading__meta {
  flex-shrink: 0;
}

.heading__rule {
  flex: 1;
  height: 1px;
  background: rgb(var(--bone) / 0.2);
  transform-origin: left center;
}
</style>
