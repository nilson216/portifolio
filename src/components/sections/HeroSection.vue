<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import ArrowIcon from '@/components/ui/ArrowIcon.vue';
import BrainGraph from '@/components/ui/BrainGraph.vue';
import MagneticLink from '@/components/ui/MagneticLink.vue';
import RotatingWords from '@/components/ui/RotatingWords.vue';
import { useAppState } from '@/composables/useAppState';
import { useGsapMedia } from '@/composables/useGsapMedia';
import { profile } from '@/data/portfolio';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { sceneState } from '@/lib/sceneState';

/*
 * Hero em duas colunas: o texto diz quem e e o que faz; o mapa interativo ao lado
 * mostra as areas de atuacao. Conteudo primeiro, com uma unica animacao assinatura.
 */
const root = ref<HTMLElement | null>(null);
const { isIntroDone } = useAppState();

/** Separa o cargo em tres partes para destacar "Full Stack" sem repetir texto. */
const roleParts = computed(() => {
  const [before = '', after = ''] = profile.role.split(profile.roleHighlight);
  return { before: before.trim(), highlight: profile.roleHighlight, after: after.trim() };
});

useGsapMedia(root, ({ motion }) => {
  // O progresso de saida do hero alimenta a cena 3D opcional (modo imersivo).
  const progress = ScrollTrigger.create({
    trigger: root.value,
    start: 'top top',
    end: 'bottom top',
    onUpdate: (self) => {
      sceneState.heroProgress = self.progress;
    },
  });

  if (!motion) {
    return () => progress.kill();
  }

  // Entrada: o nome sobe de tras da mascara, depois o resto aparece em cascata.
  // Timeline pausada: os from() ja deixam tudo escondido ate a pagina estar pronta.
  const intro = gsap
    .timeline({ paused: true })
    .from('.hero__line-inner', { yPercent: 112, duration: 1.2, stagger: 0.1 })
    .from('[data-hero-fade]', { opacity: 0, y: 24, duration: 0.9, stagger: 0.07 }, 0.3);

  const stopWatching = watch(
    isIntroDone,
    (done) => {
      if (done) {
        intro.play();
      }
    },
    { immediate: true },
  );

  return () => {
    stopWatching();
    progress.kill();
    sceneState.heroProgress = 0;
  };
});
</script>

<template>
  <section id="inicio" ref="root" class="hero container-page" aria-labelledby="hero-title" tabindex="-1">
    <div class="hero__grid">
      <div class="hero__content">
        <p data-hero-fade class="hero__status label text-bone">
          <span class="hero__dot" aria-hidden="true" />
          {{ profile.availability }}
        </p>

        <h1 id="hero-title" class="hero__title display" :aria-label="profile.name">
          <span class="hero__line" aria-hidden="true">
            <span class="hero__line-inner">{{ profile.firstName }}</span>
          </span>
          <span class="hero__line" aria-hidden="true">
            <span class="hero__line-inner">{{ profile.lastName }}</span>
          </span>
        </h1>

        <p data-hero-fade class="hero__role">
          {{ roleParts.before }}
          <strong class="hero__role-highlight">{{ roleParts.highlight }}</strong>
          {{ roleParts.after }}
        </p>
        <RotatingWords data-hero-fade class="hero__focus" prefix="Construo" :words="profile.focus" />
        <p data-hero-fade class="hero__blurb text-lead">{{ profile.blurb }}</p>

        <div data-hero-fade class="hero__actions">
          <MagneticLink href="#projetos">
            {{ profile.ctaPrimary }}
            <ArrowIcon direction="down" />
          </MagneticLink>
          <MagneticLink :href="profile.resume.href" :download="profile.resume.fileName" variant="outline">
            {{ profile.ctaSecondary }}
          </MagneticLink>
        </div>
      </div>

      <div class="hero__visual">
        <BrainGraph :ready="isIntroDone" />
      </div>
    </div>

    <a data-hero-fade href="#sobre" class="hero__scroll label">
      <span class="hero__scroll-line" aria-hidden="true" />
      Role para explorar
    </a>
  </section>
</template>

<style scoped>
.hero {
  display: flex;
  flex-direction: column;
  min-height: 100svh;
  padding-top: calc(var(--header-height) + 1.5rem);
  outline: none;
}

.hero__grid {
  display: grid;
  flex: 1;
  align-content: center;
  gap: clamp(2rem, 6vw, 4rem);
}

.hero__status {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
}

/* Ponto pulsando: sinal de "disponivel". */
.hero__dot {
  position: relative;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 999px;
  background: rgb(var(--signal));
}
.hero__dot::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: inherit;
  animation: pulse 2.4s var(--ease-expo) infinite;
}

.hero__title {
  margin-top: clamp(1.25rem, 3vw, 2rem);
  font-size: clamp(3.1rem, 15.4vw, 9rem);
  line-height: 0.88;
  letter-spacing: -0.015em;
}

/* Cada linha e uma mascara; o texto interno sobe por tras dela na entrada. */
.hero__line {
  display: block;
  overflow: hidden;
  padding-top: 0.08em;
  margin-top: -0.08em;
}
.hero__line-inner {
  display: block;
  will-change: transform;
}

.hero__role {
  margin-top: clamp(1.5rem, 3vw, 2.25rem);
  font-size: clamp(1.25rem, 2vw, 1.75rem);
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1.2;
}
.hero__role-highlight {
  font-weight: 700;
  color: rgb(var(--signal));
}

.hero__focus {
  margin-top: 0.6rem;
}

.hero__blurb {
  max-width: 34rem;
  margin-top: 0.9rem;
  color: rgb(var(--ash));
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.75rem;
}

.hero__visual {
  width: min(100%, 30rem);
  margin-inline: auto;
}

.hero__scroll {
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  gap: 0.9rem;
  min-height: 2.75rem;
  margin-block: clamp(1rem, 2.5vw, 2rem);
  transition: color 0.3s ease;
}
.hero__scroll:hover {
  color: rgb(var(--bone));
}

/* Traco que "escorre" em loop: convite ao scroll. */
.hero__scroll-line {
  position: relative;
  width: 3rem;
  height: 1px;
  overflow: hidden;
  background: rgb(var(--bone) / 0.2);
}
.hero__scroll-line::after {
  content: '';
  position: absolute;
  inset: 0;
  background: rgb(var(--signal));
  animation: slide 2.2s var(--ease-in-out-strong) infinite;
}

@keyframes pulse {
  from {
    transform: scale(1);
    opacity: 0.7;
  }
  to {
    transform: scale(3.2);
    opacity: 0;
  }
}

@keyframes slide {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(100%);
  }
}

/* Desktop: texto a esquerda, mapa a direita. */
@media (min-width: 1024px) {
  .hero__grid {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: center;
  }

  .hero__title {
    font-size: clamp(4.5rem, 7.1vw, 9rem);
  }

  .hero__visual {
    width: min(100%, 44rem);
    margin-inline: auto 0;
  }
}
</style>
