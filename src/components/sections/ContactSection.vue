<script setup lang="ts">
import { useClipboard } from '@vueuse/core';
import { ref } from 'vue';
import ArrowIcon from '@/components/ui/ArrowIcon.vue';
import MagneticLink from '@/components/ui/MagneticLink.vue';
import { useGsapMedia } from '@/composables/useGsapMedia';
import { contact, email, profile, socials } from '@/data/portfolio';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { revealLines, revealUp } from '@/lib/reveal';
import { sceneState } from '@/lib/sceneState';

const root = ref<HTMLElement | null>(null);
const { copy, copied, isSupported } = useClipboard({ source: email, copiedDuring: 2000 });

useGsapMedia(root, ({ motion }) => {
  if (!motion) {
    return;
  }

  // Ao chegar no contato a cena 3D fecha o ciclo: a nuvem se organiza em esfera.
  const sceneTrigger = ScrollTrigger.create({
    trigger: root.value,
    start: 'top 85%',
    end: 'top 15%',
    scrub: true,
    onUpdate: (self) => {
      sceneState.contactProgress = self.progress;
    },
  });

  gsap.from('.contact__rule', {
    scaleX: 0,
    duration: 1.4,
    ease: 'expo.inOut',
    scrollTrigger: { trigger: root.value, start: 'top 80%', once: true },
  });
  revealLines('.contact__title', { trigger: root.value, start: 'top 75%' });
  revealUp('[data-contact-reveal]', root.value?.querySelector('.contact__body') ?? null);
  revealUp('.contact__row', root.value?.querySelector('.contact__links') ?? null, { stagger: 0.07 });

  return () => {
    sceneTrigger.kill();
    sceneState.contactProgress = 0;
  };
});
</script>

<template>
  <section id="contato" ref="root" class="contact container-page" aria-labelledby="contato-title" tabindex="-1">
    <div class="contact__bar">
      <span class="label"><span class="text-signal">05</span> / Contato</span>
      <span class="contact__rule" aria-hidden="true" />
    </div>

    <h2 id="contato-title" class="contact__title display text-giant">{{ contact.title }}</h2>

    <div class="contact__body">
      <p data-contact-reveal class="contact__description text-lead">{{ contact.description }}</p>

      <div data-contact-reveal class="contact__actions">
        <MagneticLink :href="`mailto:${email}`" class="contact__cta">
          Enviar email
          <ArrowIcon />
        </MagneticLink>

        <button v-if="isSupported" type="button" class="contact__copy" @click="copy()">
          <span class="contact__email">{{ email }}</span>
          <span class="label contact__copy-state" :class="{ 'is-copied': copied }" aria-live="polite">
            {{ copied ? 'Copiado' : 'Copiar' }}
          </span>
        </button>
        <a v-else :href="`mailto:${email}`" class="contact__email link-underline">{{ email }}</a>
      </div>
    </div>

    <ul class="contact__links">
      <li v-for="social in socials" :key="social.label">
        <a :href="social.href" target="_blank" rel="noreferrer noopener" class="contact__row">
          <span class="contact__row-label">{{ social.label }}</span>
          <span class="contact__row-handle">{{ social.handle }}</span>
          <ArrowIcon />
          <span class="sr-only">(abre em nova aba)</span>
        </a>
      </li>
      <li>
        <a :href="profile.resume.href" :download="profile.resume.fileName" class="contact__row">
          <span class="contact__row-label">Currículo</span>
          <span class="contact__row-handle">PDF, {{ profile.resume.size }}</span>
          <ArrowIcon direction="down" />
        </a>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.contact {
  padding-top: var(--section-gap);
  padding-bottom: clamp(3rem, 8vh, 6rem);
  outline: none;
}

.contact__bar {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  margin-bottom: clamp(1.5rem, 3vw, 2.75rem);
}
.contact__rule {
  flex: 1;
  height: 1px;
  background: rgb(var(--bone) / 0.2);
  transform-origin: left center;
}

.contact__title {
  max-width: 11em;
}

.contact__body {
  display: grid;
  gap: 2rem;
  margin-top: clamp(2rem, 5vw, 4rem);
}

.contact__description {
  max-width: 30rem;
  color: rgb(var(--ash));
}

.contact__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.25rem 2rem;
}

.contact__cta {
  min-height: 4rem;
  padding-inline: 2.25rem;
  font-size: 1.125rem;
}

.contact__copy {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.75rem;
  min-height: 2.75rem;
  text-align: left;
}

.contact__email {
  font-size: clamp(1.0625rem, 1.6vw, 1.375rem);
  font-weight: 500;
  word-break: break-all;
  border-bottom: 1px solid rgb(var(--bone) / 0.3);
  transition: border-color 0.3s ease;
}
.contact__copy:hover .contact__email {
  border-color: rgb(var(--signal));
}

.contact__copy-state {
  transition: color 0.3s ease;
}
.contact__copy-state.is-copied {
  color: rgb(var(--signal));
}

.contact__links {
  margin-top: clamp(3rem, 7vw, 6rem);
  border-bottom: 1px solid rgb(var(--bone) / 0.14);
}

/* Linha de link: no hover o conteudo desliza e a seta sai na diagonal. */
.contact__row {
  display: grid;
  grid-template-columns: 1fr auto auto;
  align-items: center;
  gap: 1.25rem;
  padding-block: clamp(1.1rem, 2.4vw, 1.75rem);
  border-top: 1px solid rgb(var(--bone) / 0.14);
  transition:
    padding 0.6s var(--ease-expo),
    color 0.3s ease;
}

.contact__row-label {
  font-size: clamp(1.5rem, 3.4vw, 3rem);
  font-weight: 700;
  font-stretch: 85%;
  letter-spacing: -0.02em;
  line-height: 1.1;
}

.contact__row-handle {
  display: none;
  color: rgb(var(--ash));
}

.contact__row :deep(.arrow) {
  width: 1.5rem;
  height: 1.5rem;
  transition: transform 0.6s var(--ease-expo);
}

@media (hover: hover) {
  .contact__row:hover {
    padding-inline: clamp(0.75rem, 2vw, 2rem);
    color: rgb(var(--signal));
  }
  .contact__row:hover :deep(.arrow--up-right) {
    transform: translate(0.25rem, -0.25rem);
  }
  .contact__row:hover :deep(.arrow--down) {
    transform: rotate(135deg) translate(0.25rem, -0.25rem);
  }
}

@media (min-width: 640px) {
  .contact__row-handle {
    display: inline;
  }
}

@media (min-width: 1024px) {
  .contact__body {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    align-items: end;
  }
}
</style>
