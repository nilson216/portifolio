<script setup lang="ts">
import { ref } from 'vue';
import { useGsapMedia } from '@/composables/useGsapMedia';
import { gsap, ScrollTrigger } from '@/lib/gsap';

/*
 * Faixa de texto em loop. A velocidade e o sentido acompanham o scroll.
 * Com prefers-reduced-motion vira uma lista estatica, sem a copia duplicada.
 */
defineProps<{ items: string[] }>();

const root = ref<HTMLElement | null>(null);
const isAnimated = ref(false);

useGsapMedia(root, ({ motion }) => {
  isAnimated.value = motion;
  if (!motion) {
    return;
  }

  // O track tem duas copias identicas: andar -50% e voltar ao zero nao deixa emenda.
  const loop = gsap.to('.marquee__track', { xPercent: -50, duration: 32, ease: 'none', repeat: -1 });
  const setSpeed = (speed: number) =>
    gsap.to(loop, { timeScale: speed, duration: 0.6, ease: 'power2.out', overwrite: true });

  ScrollTrigger.create({
    trigger: root.value,
    start: 'top bottom',
    end: 'bottom top',
    // Fora da tela o loop fica parado: nada de trabalho invisivel.
    onToggle: (self) => loop.paused(!self.isActive),
    onUpdate: (self) => {
      const boost = Math.min(Math.abs(self.getVelocity()) / 400, 5);
      setSpeed(self.direction * (1 + boost));
    },
  });
});
</script>

<template>
  <div ref="root" class="marquee" :class="{ 'is-static': !isAnimated }">
    <div class="marquee__track">
      <ul v-for="copy in 2" :key="copy" class="marquee__list" :aria-hidden="copy === 2 ? 'true' : undefined">
        <li v-for="item in items" :key="item" class="marquee__item">
          <span>{{ item }}</span>
          <span class="marquee__dot" aria-hidden="true" />
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.marquee {
  overflow: hidden;
  border-block: 1px solid rgb(var(--bone) / 0.14);
  padding-block: clamp(1.1rem, 2.4vw, 2rem);
}

.marquee__track {
  display: flex;
  width: max-content;
  will-change: transform;
}

.marquee__list {
  display: flex;
  flex-shrink: 0;
}

.marquee__item {
  display: flex;
  align-items: center;
  gap: clamp(1.25rem, 3vw, 3rem);
  padding-right: clamp(1.25rem, 3vw, 3rem);
  font-size: clamp(1.25rem, 2.6vw, 2.5rem);
  font-weight: 500;
  letter-spacing: -0.01em;
  white-space: nowrap;
}

.marquee__dot {
  width: 0.4em;
  height: 0.4em;
  border-radius: 999px;
  background: rgb(var(--signal));
}

/* Versao sem movimento: uma copia so, com quebra de linha. */
.marquee.is-static .marquee__track {
  width: 100%;
  padding-inline: var(--gutter);
}
.marquee.is-static .marquee__list {
  flex-wrap: wrap;
  row-gap: 0.75rem;
}
.marquee.is-static .marquee__list[aria-hidden='true'] {
  display: none;
}
.marquee.is-static .marquee__item {
  white-space: normal;
}
</style>
