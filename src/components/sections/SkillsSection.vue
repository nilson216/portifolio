<script setup lang="ts">
import { ref } from 'vue';
import SectionHeading from '@/components/ui/SectionHeading.vue';
import TechIcon from '@/components/ui/TechIcon.vue';
import { useGsapMedia } from '@/composables/useGsapMedia';
import { technologies } from '@/data/portfolio';
import { gsap } from '@/lib/gsap';
import { techIcons } from '@/lib/techIcons';

/*
 * Stack em grade de fichas: icone e nome, agrupados por categoria.
 * Os icones ficam na cor do texto e so assumem a cor da marca sob o ponteiro,
 * junto com um brilho que segue o mouse dentro da ficha. Assim a secao mantem
 * a paleta do site e a cor aparece como resposta a interacao.
 */
const root = ref<HTMLElement | null>(null);

/** Guarda a posicao do ponteiro na ficha em variaveis CSS, lidas pelo brilho. */
function trackPointer(event: PointerEvent): void {
  const tile = event.currentTarget as HTMLElement;
  const bounds = tile.getBoundingClientRect();
  tile.style.setProperty('--pointer-x', `${event.clientX - bounds.left}px`);
  tile.style.setProperty('--pointer-y', `${event.clientY - bounds.top}px`);
}

useGsapMedia(root, ({ motion }) => {
  if (!motion) {
    return;
  }

  gsap.utils.toArray<HTMLElement>('.skills__row').forEach((row) => {
    const timeline = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 88%', once: true } });

    timeline
      .from(row.querySelector('.skills__rule'), { scaleX: 0, duration: 1.3, ease: 'expo.inOut' })
      .from(row.querySelector('.skills__meta'), { opacity: 0, duration: 0.8 }, 0.2)
      .from(row.querySelectorAll('.skill'), { opacity: 0, y: 28, duration: 0.9, stagger: 0.045 }, 0.25);
  });
});
</script>

<template>
  <section id="stack" ref="root" class="skills container-page" aria-labelledby="stack-title" tabindex="-1">
    <SectionHeading index="02" label="Stack" title="Tecnologias" heading-id="stack-title" />

    <ul class="skills__list">
      <li v-for="(group, index) in technologies" :key="group.category" class="skills__row">
        <span class="skills__rule" aria-hidden="true" />
        <div class="skills__meta">
          <span class="label text-signal">0{{ index + 1 }}</span>
          <h3 class="skills__category">{{ group.category }}</h3>
          <span class="label skills__count">{{ group.items.length }}</span>
        </div>

        <ul class="skills__grid" :aria-label="group.category">
          <li
            v-for="item in group.items"
            :key="item.name"
            class="skill"
            :style="{ '--brand': techIcons[item.icon].color ?? 'rgb(var(--bone))' }"
            @pointermove="trackPointer"
          >
            <span class="skill__glow" aria-hidden="true" />
            <TechIcon :name="item.icon" class="skill__icon" />
            <span class="skill__name">{{ item.name }}</span>
          </li>
        </ul>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.skills {
  padding-block: var(--section-gap);
  outline: none;
}

.skills__list {
  margin-top: clamp(2.5rem, 6vw, 5rem);
}

.skills__row {
  position: relative;
  display: grid;
  gap: 1.25rem;
  padding-block: clamp(1.5rem, 3vw, 2.25rem);
}

.skills__rule {
  position: absolute;
  inset: 0 0 auto 0;
  height: 1px;
  background: rgb(var(--bone) / 0.16);
  transform-origin: left center;
}

.skills__meta {
  display: flex;
  align-items: baseline;
  gap: 1rem;
}

.skills__category {
  font-size: clamp(1.25rem, 1.8vw, 1.625rem);
  font-weight: 700;
  font-stretch: 85%;
  letter-spacing: -0.01em;
}

.skills__count {
  margin-left: auto;
}

/* As fichas se sobrepoem em 1px para as bordas vizinhas virarem uma linha so. */
.skills__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(6.25rem, 1fr));
  padding: 0 1px 1px 0;
}

.skill {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1.5rem;
  min-height: 6.5rem;
  margin: 0 -1px -1px 0;
  padding: 0.9rem;
  overflow: hidden;
  border: 1px solid rgb(var(--bone) / 0.12);
  isolation: isolate;
  transition: border-color 0.4s var(--ease-expo);
}

/* Brilho na cor da marca, centrado no ponteiro. */
.skill__glow {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: radial-gradient(
    9rem circle at var(--pointer-x, 50%) var(--pointer-y, 50%),
    color-mix(in srgb, var(--brand) 24%, transparent),
    transparent 70%
  );
  opacity: 0;
  transition: opacity 0.45s ease;
}

.skill__icon {
  font-size: 1.75rem;
  color: rgb(var(--bone) / 0.82);
  transition:
    color 0.4s var(--ease-expo),
    transform 0.6s var(--ease-expo);
}

.skill__name {
  font-size: 0.9375rem;
  font-weight: 500;
  line-height: 1.2;
}

@media (hover: hover) {
  .skill:hover {
    z-index: 1;
    border-color: color-mix(in srgb, var(--brand) 55%, transparent);
  }
  .skill:hover .skill__glow {
    opacity: 1;
  }
  .skill:hover .skill__icon {
    color: var(--brand);
    transform: translateY(-3px) scale(1.08);
  }
}

@media (min-width: 640px) {
  .skills__grid {
    grid-template-columns: repeat(auto-fill, minmax(8.75rem, 1fr));
  }
}

@media (min-width: 1024px) {
  .skills__row {
    grid-template-columns: minmax(0, 3fr) minmax(0, 9fr);
    align-items: start;
    gap: 2rem;
  }

  .skills__meta {
    padding-top: 0.25rem;
  }

  /* Sete colunas na largura cheia: uma linha de linguagens sem sobra. */
  .skills__grid {
    grid-template-columns: repeat(auto-fill, minmax(7.75rem, 1fr));
  }

  .skills__count {
    margin-left: 0;
  }
}
</style>
