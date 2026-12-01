<script setup lang="ts">
import { ref } from 'vue';
import SectionHeading from '@/components/ui/SectionHeading.vue';
import { useGsapMedia } from '@/composables/useGsapMedia';
import { about, profile } from '@/data/portfolio';
import { gsap, SplitText } from '@/lib/gsap';
import { revealUp } from '@/lib/reveal';

const root = ref<HTMLElement | null>(null);

useGsapMedia(root, ({ motion }) => {
  if (!motion) {
    return;
  }

  // O texto principal "acende" palavra por palavra no ritmo do scroll:
  // a leitura e conduzida pela propria rolagem.
  SplitText.create('.about__statement', {
    type: 'words',
    autoSplit: true,
    onSplit(self) {
      return gsap.fromTo(
        self.words,
        { opacity: 0.16 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.08,
          scrollTrigger: {
            trigger: '.about__statement',
            start: 'top 82%',
            end: 'bottom 55%',
            scrub: true,
          },
        },
      );
    },
  });

  // Retrato: a moldura abre de baixo para cima e a foto desliza por dentro (paralaxe).
  gsap.from('.about__frame', {
    clipPath: 'inset(100% 0% 0% 0%)',
    duration: 1.5,
    ease: 'expo.inOut',
    scrollTrigger: { trigger: '.about__portrait', start: 'top 80%', once: true },
  });
  gsap.fromTo(
    '.about__image',
    { yPercent: -7 },
    {
      yPercent: 7,
      ease: 'none',
      scrollTrigger: { trigger: '.about__portrait', start: 'top bottom', end: 'bottom top', scrub: true },
    },
  );

  revealUp('.about__fact', root.value?.querySelector('.about__facts') ?? null);
  revealUp('.about__highlight', root.value?.querySelector('.about__highlights') ?? null);
});
</script>

<template>
  <section id="sobre" ref="root" class="about container-page" aria-labelledby="sobre-title" tabindex="-1">
    <SectionHeading index="01" label="Sobre" :title="about.title" heading-id="sobre-title" />

    <div class="about__grid">
      <figure class="about__portrait">
        <div class="about__frame">
          <img
            class="about__image"
            :src="profile.avatar"
            width="726"
            height="1280"
            loading="lazy"
            decoding="async"
            :alt="`Retrato de ${profile.name}`"
          />
        </div>
        <figcaption class="label about__caption">
          <span>{{ profile.name }}</span>
          <span>{{ profile.role }}</span>
        </figcaption>
      </figure>

      <div class="about__content">
        <p class="about__statement text-statement">{{ about.description }}</p>

        <dl class="about__facts">
          <div v-for="fact in about.facts" :key="fact.label" class="about__fact">
            <dt class="label">{{ fact.label }}</dt>
            <dd>
              <span class="about__fact-value">{{ fact.value }}</span>
              <span v-if="fact.detail" class="about__fact-detail">{{ fact.detail }}</span>
            </dd>
          </div>
        </dl>

        <ol class="about__highlights">
          <li v-for="(highlight, index) in about.highlights" :key="highlight" class="about__highlight">
            <span class="label text-signal">0{{ index + 1 }}</span>
            <span>{{ highlight }}</span>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.about {
  padding-block: var(--section-gap);
  outline: none;
}

.about__grid {
  display: grid;
  gap: clamp(2.5rem, 6vw, 6rem);
  margin-top: clamp(2.5rem, 6vw, 5rem);
}

.about__portrait {
  width: min(100%, 22rem);
}

.about__frame {
  aspect-ratio: 4 / 5;
  overflow: hidden;
  background: rgb(var(--surface));
}

/* A foto e maior que a moldura para sobrar margem ao paralaxe. */
.about__image {
  width: 100%;
  height: 116%;
  margin-top: -8%;
  object-fit: cover;
  object-position: center 20%;
  filter: grayscale(0.35) contrast(1.05);
  will-change: transform;
}

.about__caption {
  display: grid;
  gap: 0.35rem;
  margin-top: 0.9rem;
}
.about__caption span:first-child {
  color: rgb(var(--bone));
}

.about__statement {
  font-weight: 500;
  max-width: 24em;
}

.about__facts {
  display: grid;
  gap: 1.5rem;
  margin-top: clamp(2.5rem, 5vw, 4.5rem);
  padding-top: 1.5rem;
  border-top: 1px solid rgb(var(--bone) / 0.14);
}

.about__fact dd {
  display: flex;
  flex-direction: column;
  margin-top: 0.6rem;
}
.about__fact-value {
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.about__fact-detail {
  color: rgb(var(--ash));
  font-size: 0.9375rem;
}

.about__highlights {
  margin-top: clamp(2rem, 4vw, 3.5rem);
}

.about__highlight {
  display: grid;
  grid-template-columns: 2.5rem 1fr;
  align-items: baseline;
  padding-block: 1rem;
  border-top: 1px solid rgb(var(--bone) / 0.14);
  font-size: 1.0625rem;
}
.about__highlight:last-child {
  border-bottom: 1px solid rgb(var(--bone) / 0.14);
}

@media (min-width: 640px) {
  .about__facts {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (min-width: 1024px) {
  .about__grid {
    grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
    align-items: start;
  }

  /* O retrato acompanha a leitura da coluna de texto. */
  .about__portrait {
    position: sticky;
    top: calc(var(--header-height) + 2rem);
    width: 100%;
    max-width: 26rem;
  }
}
</style>
