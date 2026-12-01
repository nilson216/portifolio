<script setup lang="ts">
import { computed, ref } from 'vue';
import SectionHeading from '@/components/ui/SectionHeading.vue';
import { useGsapMedia } from '@/composables/useGsapMedia';
import { education, experience, metrics } from '@/data/portfolio';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { revealUp } from '@/lib/reveal';

/*
 * Linha do tempo. O scroll marca o item ativo e preenche a linha; o ano em
 * destaque acompanha. Cada experiencia abre para mostrar as contribuicoes.
 */
const root = ref<HTMLElement | null>(null);
const activeIndex = ref(0);
const openIndex = ref<number | null>(0);

const activeYear = computed(() => experience[activeIndex.value]?.startYear ?? '');

function toggle(index: number): void {
  openIndex.value = openIndex.value === index ? null : index;
}

useGsapMedia(root, ({ motion }) => {
  // Marcar o item ativo e informacao, nao enfeite: vale com ou sem movimento.
  gsap.utils.toArray<HTMLElement>('.xp__item').forEach((item, index) => {
    ScrollTrigger.create({
      trigger: item,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => {
        if (self.isActive) {
          activeIndex.value = index;
        }
      },
    });
  });

  if (!motion) {
    return;
  }

  // Numeros de impacto: contam de zero ate o valor ao entrar na tela.
  gsap.utils.toArray<HTMLElement>('.xp__metric-value').forEach((element, index) => {
    const metric = metrics[index];
    if (!metric) {
      return;
    }
    const counter = { value: 0 };
    gsap.to(counter, {
      value: metric.value,
      duration: 1.8,
      ease: 'power3.out',
      delay: index * 0.1,
      scrollTrigger: { trigger: '.xp__metrics', start: 'top 85%', once: true },
      onUpdate: () => {
        element.textContent = String(Math.round(counter.value));
      },
    });
  });
  revealUp('.xp__metric', root.value?.querySelector('.xp__metrics') ?? null, { stagger: 0.1 });

  gsap.fromTo(
    '.xp__progress',
    { scaleY: 0 },
    {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: { trigger: '.xp__rail', start: 'top 55%', end: 'bottom 55%', scrub: true },
    },
  );

  gsap.utils.toArray<HTMLElement>('.xp__item').forEach((item) => {
    revealUp(item.querySelectorAll('[data-xp-reveal]'), item, { stagger: 0.06 });
  });
  revealUp('.xp__education', root.value?.querySelector('.xp__education') ?? null);
});
</script>

<template>
  <section id="trajetoria" ref="root" class="xp container-page" aria-labelledby="trajetoria-title" tabindex="-1">
    <SectionHeading index="03" label="Experiência" title="Trajetória" heading-id="trajetoria-title" />

    <dl class="xp__metrics">
      <div v-for="metric in metrics" :key="metric.label" class="xp__metric">
        <dt class="xp__metric-label">
          {{ metric.label }}
          <span class="label xp__metric-source">{{ metric.source }}</span>
        </dt>
        <dd class="xp__metric-number display">
          <span class="xp__metric-value">{{ metric.value }}</span
          ><span class="text-signal" :class="{ 'xp__metric-suffix--word': metric.suffix.trim().length > 1 }">{{
            metric.suffix
          }}</span>
        </dd>
      </div>
    </dl>

    <div class="xp__grid">
      <aside class="xp__aside" aria-hidden="true">
        <div class="xp__year-mask">
          <Transition name="year" mode="out-in">
            <span :key="activeYear" class="xp__year display">{{ activeYear }}</span>
          </Transition>
        </div>
        <p class="label">
          <span class="text-signal">0{{ activeIndex + 1 }}</span> / 0{{ experience.length }}
        </p>
      </aside>

      <div class="xp__timeline">
        <div class="xp__rail">
          <span class="xp__track" aria-hidden="true"><span class="xp__progress" /></span>

          <ol class="xp__list">
          <li
            v-for="(item, index) in experience"
            :key="`${item.company}-${item.period}-${item.role}`"
            class="xp__item"
            :class="{ 'is-active': activeIndex === index, 'is-open': openIndex === index }"
          >
            <span class="xp__node" aria-hidden="true" />

            <p data-xp-reveal class="xp__period label">
              {{ item.period }}
              <span v-if="item.current" class="xp__badge">Atual</span>
            </p>

            <h3 data-xp-reveal class="xp__heading">
              <button
                v-if="item.contributions.length"
                type="button"
                class="xp__toggle"
                :aria-expanded="openIndex === index"
                :aria-controls="`xp-details-${index}`"
                @click="toggle(index)"
              >
                <span class="xp__role">{{ item.role }}</span>
                <span class="xp__icon" aria-hidden="true" />
              </button>
              <span v-else class="xp__role">{{ item.role }}</span>
            </h3>

            <p data-xp-reveal class="xp__company">{{ item.company }}</p>
            <p data-xp-reveal class="xp__description">{{ item.description }}</p>

            <div v-if="item.contributions.length" :id="`xp-details-${index}`" class="xp__details">
              <div class="xp__details-inner">
                <ul class="xp__contributions">
                  <li v-for="contribution in item.contributions" :key="contribution">{{ contribution }}</li>
                </ul>
              </div>
            </div>
          </li>
          </ol>
        </div>

        <div class="xp__education">
          <p class="label">Formação</p>
          <p class="xp__course">{{ education.course }}</p>
          <p class="xp__institution">{{ education.institution }}</p>
          <p class="label">{{ education.period }} / {{ education.status }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.xp {
  padding-block: var(--section-gap);
  outline: none;
}

/* Numeros de impacto: valor grande em cima, legenda e origem embaixo. */
.xp__metrics {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 2rem 1.5rem;
  margin-top: clamp(2.5rem, 6vw, 5rem);
  padding-block: clamp(1.5rem, 3vw, 2.5rem);
  border-block: 1px solid rgb(var(--bone) / 0.14);
}

/* column-reverse poe o numero acima da legenda sem trocar a ordem do dt e do dd;
   flex-end encosta tudo no topo, entao os numeros ficam na mesma linha. */
.xp__metric {
  display: flex;
  flex-direction: column-reverse;
  justify-content: flex-end;
  gap: 0.75rem;
}

.xp__metric-number {
  font-size: clamp(3rem, 7vw, 6.5rem);
  line-height: 0.85;
  letter-spacing: -0.01em;
  font-variant-numeric: tabular-nums;
}

.xp__metric-suffix--word {
  font-size: 0.42em;
  letter-spacing: 0;
}

.xp__metric-label {
  display: grid;
  gap: 0.4rem;
  max-width: 16rem;
  font-size: 0.9375rem;
  line-height: 1.35;
}

.xp__grid {
  display: grid;
  gap: 2rem;
  margin-top: clamp(2.5rem, 6vw, 5rem);
}

.xp__aside {
  display: none;
}

.xp__rail {
  position: relative;
}

.xp__list {
  padding-left: clamp(1.75rem, 4vw, 3rem);
}

/* Trilho da linha do tempo e o preenchimento que cresce com o scroll. */
.xp__track {
  position: absolute;
  left: 0;
  top: 0.5rem;
  bottom: 0;
  width: 1px;
  background: rgb(var(--bone) / 0.14);
}
.xp__progress {
  position: absolute;
  inset: 0;
  background: rgb(var(--signal));
  transform-origin: center top;
}

.xp__item {
  position: relative;
  padding-bottom: clamp(2.5rem, 5vw, 4rem);
  /* Itens fora de foco recuam, mas continuam legiveis. */
  opacity: 0.72;
  transition: opacity 0.6s var(--ease-expo);
}
.xp__item.is-active,
.xp__item.is-open,
.xp__item:focus-within {
  opacity: 1;
}

.xp__node {
  position: absolute;
  left: calc(clamp(1.75rem, 4vw, 3rem) * -1 - 0.28rem);
  top: 0.3rem;
  width: 0.625rem;
  height: 0.625rem;
  border-radius: 999px;
  border: 1px solid rgb(var(--bone) / 0.5);
  background: rgb(var(--ink));
  transition:
    background-color 0.4s ease,
    border-color 0.4s ease,
    transform 0.6s var(--ease-expo);
}
.xp__item.is-active .xp__node {
  background: rgb(var(--signal));
  border-color: rgb(var(--signal));
  transform: scale(1.5);
}

.xp__period {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.xp__badge {
  padding: 0.2rem 0.5rem;
  border: 1px solid rgb(var(--signal) / 0.6);
  border-radius: 999px;
  color: rgb(var(--signal));
  font-size: 0.625rem;
}

.xp__heading {
  margin-top: 0.75rem;
}

.xp__toggle {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  text-align: left;
}

.xp__role {
  font-size: clamp(1.5rem, 3vw, 2.5rem);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: -0.02em;
  transition: color 0.3s ease;
}
.xp__toggle:hover .xp__role {
  color: rgb(var(--signal));
}

/* Sinal de mais que vira menos quando o item abre. */
.xp__icon {
  position: relative;
  flex-shrink: 0;
  width: 2.75rem;
  height: 2.75rem;
  border: 1px solid rgb(var(--bone) / 0.25);
  border-radius: 999px;
  transition: border-color 0.3s ease;
}
.xp__icon::before,
.xp__icon::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  width: 0.75rem;
  height: 1.5px;
  background: currentColor;
  transform: translate(-50%, -50%);
  transition: transform 0.5s var(--ease-expo);
}
.xp__icon::after {
  transform: translate(-50%, -50%) rotate(90deg);
}
.xp__item.is-open .xp__icon::after {
  transform: translate(-50%, -50%) rotate(0deg);
}
.xp__toggle:hover .xp__icon {
  border-color: rgb(var(--signal));
}

.xp__company {
  margin-top: 0.35rem;
  font-size: 1.0625rem;
  font-weight: 500;
  color: rgb(var(--signal));
}

.xp__description {
  max-width: 44rem;
  margin-top: 0.75rem;
  color: rgb(var(--ash));
}

/* Abre e fecha animando grid-template-rows: altura automatica sem medir no JS. */
.xp__details {
  display: grid;
  grid-template-rows: 0fr;
  visibility: hidden;
  transition:
    grid-template-rows 0.6s var(--ease-expo),
    visibility 0s 0.6s;
}
.xp__item.is-open .xp__details {
  grid-template-rows: 1fr;
  visibility: visible;
  transition:
    grid-template-rows 0.6s var(--ease-expo),
    visibility 0s;
}
.xp__details-inner {
  overflow: hidden;
}

.xp__contributions {
  display: grid;
  gap: 0.6rem;
  max-width: 44rem;
  padding-top: 1.25rem;
}
.xp__contributions li {
  position: relative;
  padding-left: 1.25rem;
}
.xp__contributions li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.7em;
  width: 0.5rem;
  height: 1px;
  background: rgb(var(--signal));
}

.xp__education {
  display: grid;
  gap: 0.4rem;
  margin-top: 1rem;
  padding: clamp(1.25rem, 3vw, 2rem);
  border: 1px solid rgb(var(--bone) / 0.14);
}
.xp__course {
  margin-top: 0.4rem;
  font-size: clamp(1.25rem, 2.2vw, 1.75rem);
  font-weight: 700;
  letter-spacing: -0.015em;
  line-height: 1.15;
}
.xp__institution {
  margin-bottom: 0.4rem;
  color: rgb(var(--ash));
}

.year-enter-active,
.year-leave-active {
  transition: transform 0.5s var(--ease-expo);
}
.year-enter-from {
  transform: translateY(105%);
}
.year-leave-to {
  transform: translateY(-105%);
}

@media (min-width: 768px) {
  .xp__metrics {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .xp__grid {
    grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
    align-items: start;
  }

  /* O ano fica parado ao lado enquanto a lista rola. */
  .xp__aside {
    position: sticky;
    top: calc(var(--header-height) + 3rem);
    display: grid;
    gap: 1rem;
  }

  .xp__year-mask {
    overflow: hidden;
  }

  .xp__year {
    display: block;
    font-size: clamp(5rem, 13vw, 13rem);
    line-height: 0.85;
    letter-spacing: -0.01em;
    /* Contorno: o preenchimento na cor do fundo e pintado por cima do traco,
       escondendo as sobreposicoes internas dos contornos da fonte variavel. */
    color: rgb(var(--ink));
    -webkit-text-stroke: 2px rgb(var(--bone) / 0.5);
    paint-order: stroke fill;
    font-variant-numeric: tabular-nums;
  }
}
</style>
