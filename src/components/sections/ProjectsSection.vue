<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core';
import { computed, nextTick, ref } from 'vue';
import ArrowIcon from '@/components/ui/ArrowIcon.vue';
import GithubActivity from '@/components/ui/GithubActivity.vue';
import SectionHeading from '@/components/ui/SectionHeading.vue';
import { useGsapMedia } from '@/composables/useGsapMedia';
import { scrollToTarget } from '@/composables/useSmoothScroll';
import { projects, socials } from '@/data/portfolio';
import { revealUp } from '@/lib/reveal';

/*
 * Projetos em destaque como estudos de caso.
 * Uma fileira de abas escolhe o projeto; o painel mostra titulo e resumo, a imagem
 * emoldurada, uma faixa de metadados, os capitulos (problema, o que foi construido)
 * e as acoes. A pagina rola sempre na vertical: nada de scroll que anda de lado.
 */
const HEADER_CLEARANCE_PX = 96;

const root = ref<HTMLElement | null>(null);
const tablist = ref<HTMLElement | null>(null);
const tabElements = ref<HTMLElement[]>([]);
const activeIndex = ref(0);

const active = computed(() => projects[activeIndex.value]);
const previousIndex = computed(() => (activeIndex.value - 1 + projects.length) % projects.length);
const nextIndex = computed(() => (activeIndex.value + 1) % projects.length);

/** Capitulos do caso. So entram os que tem conteudo: nada e preenchido por inferencia. */
const chapters = computed(() => {
  const project = active.value;
  const list: { title: string; text?: string; items?: string[] }[] = [];
  if (project?.problem) {
    list.push({ title: 'Problema', text: project.problem });
  }
  if (project?.highlights?.length) {
    list.push({ title: 'O que construí', items: project.highlights });
  }
  return list;
});

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

interface SelectOptions {
  /** Move o foco para a aba escolhida (navegacao por setas). */
  focusTab?: boolean;
  /** Se as abas ja sairam da tela, traz o topo do caso de volta (botoes Anterior e Proximo). */
  keepInView?: boolean;
}

async function select(index: number, options: SelectOptions = {}): Promise<void> {
  activeIndex.value = (index + projects.length) % projects.length;

  if (options.focusTab) {
    await nextTick();
    tabElements.value[activeIndex.value]?.focus();
  }

  const tabs = tablist.value;
  const activeTab = tabElements.value[activeIndex.value];

  // No celular a fileira de abas rola de lado: a aba escolhida vai para o centro dela.
  if (tabs && activeTab) {
    tabs.scrollTo({ left: activeTab.offsetLeft - (tabs.clientWidth - activeTab.clientWidth) / 2, behavior: 'smooth' });
  }

  if (options.keepInView && tabs && tabs.getBoundingClientRect().top < 0) {
    scrollToTarget(tabs, { offset: -HEADER_CLEARANCE_PX });
  }
}

// Padrao de abas: setas trocam de projeto, Home e End vao para as pontas.
function handleTabKeydown(event: KeyboardEvent): void {
  const moves: Record<string, number> = {
    ArrowRight: activeIndex.value + 1,
    ArrowLeft: activeIndex.value - 1,
    Home: 0,
    End: projects.length - 1,
  };
  const target = moves[event.key];
  if (target === undefined) {
    return;
  }
  event.preventDefault();
  void select(target, { focusTab: true });
}

const github = socials.find((social) => social.label === 'GitHub');

// Quando a secao se aproxima da tela, adianta o download das imagens dos outros
// projetos, para a troca de aba ser instantanea.
const { stop: stopWatchingSection } = useIntersectionObserver(
  root,
  ([entry]) => {
    if (!entry?.isIntersecting) {
      return;
    }
    stopWatchingSection();
    for (const project of projects) {
      new Image().src = project.image.src;
    }
  },
  { rootMargin: '600px 0px' },
);

useGsapMedia(root, ({ motion }) => {
  if (!motion) {
    return;
  }
  revealUp('.projects__tab', tablist.value, { stagger: 0.06 });
  revealUp('.projects__panel', root.value?.querySelector('.projects__panel') ?? null);
  revealUp('.projects__outro', root.value?.querySelector('.projects__outro') ?? null);
});
</script>

<template>
  <section id="projetos" ref="root" class="projects container-page" aria-labelledby="projetos-title" tabindex="-1">
    <SectionHeading index="04" label="Projetos" title="Projetos em destaque" heading-id="projetos-title" />

    <div ref="tablist" class="projects__tabs" role="tablist" aria-label="Projetos" @keydown="handleTabKeydown">
      <button
        v-for="(project, index) in projects"
        :id="`projeto-tab-${index}`"
        :key="project.title"
        ref="tabElements"
        type="button"
        role="tab"
        class="projects__tab"
        :class="{ 'is-active': index === activeIndex }"
        :aria-selected="index === activeIndex"
        aria-controls="projeto-painel"
        :tabindex="index === activeIndex ? 0 : -1"
        @click="select(index)"
      >
        <span class="label projects__tab-index">{{ pad(index + 1) }}</span>
        <span class="projects__tab-title">{{ project.title }}</span>
      </button>
    </div>

    <div id="projeto-painel" class="projects__panel" role="tabpanel" :aria-labelledby="`projeto-tab-${activeIndex}`">
      <Transition name="case" mode="out-in">
        <article v-if="active" :key="active.title" class="case">
          <div class="case__intro">
            <div>
              <p class="label">
                <span class="text-signal">{{ pad(activeIndex + 1) }}</span> / {{ pad(projects.length) }}
                <span aria-hidden="true"> · </span>{{ active.kind }}
              </p>
              <h3 class="case__title display">{{ active.title }}</h3>
              <p class="case__lead text-lead">{{ active.description }}</p>
            </div>

            <figure class="case__figure">
              <a
                class="case__frame"
                :href="active.link"
                target="_blank"
                rel="noreferrer noopener"
                tabindex="-1"
                aria-hidden="true"
              >
                <img
                  class="case__image"
                  :src="active.image.src"
                  :width="active.image.width"
                  :height="active.image.height"
                  decoding="async"
                  alt=""
                />
              </a>
              <figcaption class="label">{{ active.title }}</figcaption>
            </figure>
          </div>

          <dl class="case__meta">
            <div>
              <dt class="label">Tipo</dt>
              <dd>{{ active.kind }}</dd>
            </div>
            <div>
              <dt class="label">Status</dt>
              <dd>
                <span class="case__status" :class="{ 'is-live': active.status === 'No ar' }" aria-hidden="true" />
                {{ active.status }}
              </dd>
            </div>
            <div>
              <dt class="label">Stack</dt>
              <dd>{{ active.tech.join(' · ') }}</dd>
            </div>
            <div>
              <dt class="label">Projeto</dt>
              <dd>{{ activeIndex + 1 }} de {{ projects.length }}</dd>
            </div>
          </dl>

          <div v-if="chapters.length" class="case__chapters">
            <section v-for="(chapter, index) in chapters" :key="chapter.title" class="case__chapter">
              <h4 class="case__chapter-title">
                <span class="label text-signal">{{ pad(index + 1) }}</span>
                <span class="display">{{ chapter.title }}</span>
              </h4>
              <p v-if="chapter.text" class="case__chapter-text">{{ chapter.text }}</p>
              <ul v-else class="case__chapter-text case__chapter-list">
                <li v-for="item in chapter.items" :key="item">{{ item }}</li>
              </ul>
            </section>
          </div>

          <div class="case__actions">
            <button type="button" class="case__button" @click="select(previousIndex, { keepInView: true })">
              <ArrowIcon class="case__arrow-back" />
              Anterior
            </button>

            <div class="case__actions-group">
              <a
                v-if="active.repository"
                :href="active.repository"
                target="_blank"
                rel="noreferrer noopener"
                class="case__button"
              >
                Código
                <ArrowIcon />
                <span class="sr-only">de {{ active.title }} (abre em nova aba)</span>
              </a>
              <a :href="active.link" target="_blank" rel="noreferrer noopener" class="case__button case__button--primary">
                Ver ao vivo
                <ArrowIcon />
                <span class="sr-only">{{ active.title }} (abre em nova aba)</span>
              </a>
              <button type="button" class="case__button" @click="select(nextIndex, { keepInView: true })">
                Próximo: {{ projects[nextIndex]?.title }}
                <ArrowIcon class="case__arrow-next" />
              </button>
            </div>
          </div>
        </article>
      </Transition>
    </div>

    <div v-if="github" class="projects__outro">
      <div>
        <p class="label">Mais código</p>
        <a :href="github.href" target="_blank" rel="noreferrer noopener" class="projects__github display">
          GitHub
          <ArrowIcon />
          <span class="sr-only">(abre em nova aba)</span>
        </a>
        <p class="projects__handle">@{{ github.handle }}</p>
      </div>

      <GithubActivity :username="github.handle" />
    </div>
  </section>
</template>

<style scoped>
.projects {
  padding-block: var(--section-gap);
  outline: none;
}

/* ---------- Abas ---------- */

/* No celular a fileira rola na horizontal e sangra ate a borda da tela. */
.projects__tabs {
  display: flex;
  gap: 0.25rem;
  margin: clamp(2.5rem, 6vw, 5rem) calc(var(--gutter) * -1) 0;
  padding-inline: var(--gutter);
  overflow-x: auto;
  border-bottom: 1px solid rgb(var(--bone) / 0.16);
  scroll-snap-type: x proximity;
  scrollbar-width: none;
}
.projects__tabs::-webkit-scrollbar {
  display: none;
}

.projects__tab {
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  align-items: baseline;
  gap: 0.6rem;
  min-height: 3.25rem;
  padding: 0.9rem 1.1rem 1rem 0;
  margin-right: clamp(0.5rem, 2vw, 1.75rem);
  color: rgb(var(--ash));
  scroll-snap-align: start;
  transition: color 0.3s ease;
}

.projects__tab-title {
  font-size: 1.0625rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  white-space: nowrap;
}

/* Traco de acento sob a aba ativa. */
.projects__tab::after {
  content: '';
  position: absolute;
  inset: auto 1.1rem -1px 0;
  height: 2px;
  background: rgb(var(--signal));
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 0.6s var(--ease-expo);
}

.projects__tab:hover,
.projects__tab.is-active {
  color: rgb(var(--bone));
}
.projects__tab.is-active::after {
  transform: scaleX(1);
}
.projects__tab.is-active .projects__tab-index {
  color: rgb(var(--signal));
}

/* ---------- Painel do caso ---------- */

.projects__panel {
  padding-top: clamp(2rem, 5vw, 4rem);
}

.case__intro {
  display: grid;
  gap: clamp(2rem, 5vw, 4rem);
}

.case__title {
  margin-top: 1rem;
  font-size: clamp(2.75rem, 7.4vw, 7rem);
  line-height: 0.92;
  letter-spacing: -0.012em;
}

.case__lead {
  max-width: 34rem;
  margin-top: 1.5rem;
  color: rgb(var(--ash));
}

.case__figure {
  display: grid;
  gap: 0.75rem;
}

/* Moldura: a captura aparece inteira, sem corte, sobre um fundo proprio. */
.case__frame {
  --frame-padding: clamp(0.9rem, 2.6vw, 2rem);

  position: relative;
  display: block;
  aspect-ratio: 3 / 2;
  overflow: hidden;
  background: rgb(var(--surface));
  border: 1px solid rgb(var(--bone) / 0.14);
}

/* Posicao absoluta com object-fit contain: funciona para paisagem e retrato sem
   depender de max-height em porcentagem, que nao resolve dentro de aspect-ratio. */
.case__image {
  position: absolute;
  inset: var(--frame-padding);
  width: calc(100% - var(--frame-padding) * 2);
  height: calc(100% - var(--frame-padding) * 2);
  object-fit: contain;
  transition: transform 0.9s var(--ease-expo);
}

/* Faixa de metadados: quatro celulas separadas por linhas finas. */
.case__meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-top: clamp(2.5rem, 5vw, 4rem);
  border-block: 1px solid rgb(var(--bone) / 0.16);
}

.case__meta > div {
  display: grid;
  align-content: start;
  gap: 0.5rem;
  padding: 1.1rem 1rem 1.1rem 0;
}
.case__meta > div:nth-child(even) {
  padding-left: 1rem;
  border-left: 1px solid rgb(var(--bone) / 0.16);
}
.case__meta > div:nth-child(n + 3) {
  border-top: 1px solid rgb(var(--bone) / 0.16);
}

.case__meta dd {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  line-height: 1.3;
}

.case__status {
  flex-shrink: 0;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 999px;
  border: 1px solid rgb(var(--ash));
}
.case__status.is-live {
  border-color: rgb(var(--signal));
  background: rgb(var(--signal));
}

/* Capitulos numerados. */
.case__chapters {
  display: grid;
  gap: clamp(2rem, 4vw, 3rem);
  margin-top: clamp(2.5rem, 5vw, 4rem);
}

.case__chapter-title {
  display: flex;
  align-items: baseline;
  gap: 0.9rem;
  padding-bottom: 0.9rem;
  border-bottom: 1px solid rgb(var(--bone) / 0.16);
  font-size: clamp(1.5rem, 2.8vw, 2.25rem);
  line-height: 1;
}

.case__chapter-text {
  max-width: 52rem;
  margin-top: 1.25rem;
  font-size: clamp(1.0625rem, 1.5vw, 1.3125rem);
  line-height: 1.5;
}

.case__chapter-list {
  display: grid;
  gap: 0.5rem;
}
.case__chapter-list li {
  position: relative;
  padding-left: 1.5rem;
}
.case__chapter-list li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.72em;
  width: 0.6rem;
  height: 1px;
  background: rgb(var(--signal));
}

/* Acoes: anterior a esquerda; codigo, ao vivo e proximo a direita. */
.case__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: clamp(2.5rem, 5vw, 4rem);
  padding-top: 1.5rem;
  border-top: 1px solid rgb(var(--bone) / 0.16);
}

.case__actions-group {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.case__button {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 3rem;
  padding: 0.75rem 1.1rem;
  border: 1px solid rgb(var(--bone) / 0.22);
  font-family: 'JetBrains Mono', Consolas, monospace;
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  transition:
    color 0.3s ease,
    border-color 0.3s ease,
    background-color 0.3s ease;
}
.case__button--primary {
  border-color: rgb(var(--bone));
  background: rgb(var(--bone));
  color: rgb(var(--ink));
}

.case__button :deep(.arrow) {
  transition: transform 0.5s var(--ease-expo);
}
.case__arrow-back {
  transform: rotate(-135deg);
}
.case__arrow-next {
  transform: rotate(45deg);
}

/* Troca de projeto: o caso atual sai e o proximo entra, sem pular. */
.case-enter-active,
.case-leave-active {
  transition:
    opacity 0.35s ease,
    transform 0.5s var(--ease-expo);
}
.case-enter-from {
  opacity: 0;
  transform: translateY(1.25rem);
}
.case-leave-to {
  opacity: 0;
  transform: translateY(-0.75rem);
}

/* ---------- Mais codigo ---------- */

.projects__outro {
  display: grid;
  gap: 2rem;
  margin-top: var(--section-gap);
  padding-top: clamp(2rem, 4vw, 3rem);
  border-top: 1px solid rgb(var(--bone) / 0.16);
}

.projects__github {
  display: inline-flex;
  align-items: center;
  gap: 0.25em;
  min-height: 2.75rem;
  margin-top: 0.75rem;
  font-size: clamp(3rem, 10vw, 9rem);
  line-height: 0.9;
  letter-spacing: -0.015em;
  transition: color 0.4s var(--ease-expo);
}
.projects__github :deep(.arrow) {
  width: 0.6em;
  height: 0.6em;
  transition: transform 0.6s var(--ease-expo);
}

.projects__handle {
  margin-top: 0.75rem;
  color: rgb(var(--ash));
}

/* Troca de projeto: a captura nova se abre de cima para baixo. */
.case-enter-active .case__image {
  animation: frame-wipe 0.9s var(--ease-expo) both;
}

@keyframes frame-wipe {
  from {
    clip-path: inset(0 0 100% 0);
    transform: scale(1.06);
  }
  to {
    clip-path: inset(0 0 0 0);
    transform: scale(1);
  }
}

@media (hover: hover) {
  .case__frame:hover .case__image {
    transform: scale(1.03);
  }

  .case__button:hover {
    border-color: rgb(var(--signal));
    color: rgb(var(--signal));
  }
  .case__button--primary:hover {
    background: rgb(var(--signal));
    color: rgb(var(--ink));
  }
  .case__button:hover :deep(.arrow--up-right) {
    transform: translate(0.15rem, -0.15rem);
  }
  .case__button:hover .case__arrow-back {
    transform: rotate(-135deg) translate(0.15rem, -0.15rem);
  }
  .case__button:hover .case__arrow-next {
    transform: rotate(45deg) translate(0.15rem, -0.15rem);
  }

  .projects__github:hover {
    color: rgb(var(--signal));
  }
  .projects__github:hover :deep(.arrow) {
    transform: translate(0.08em, -0.08em);
  }
}

@media (min-width: 768px) {
  .case__meta {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .case__meta > div:nth-child(n) {
    padding-left: 1.25rem;
    border-top: 0;
    border-left: 1px solid rgb(var(--bone) / 0.16);
  }
  .case__meta > div:first-child {
    padding-left: 0;
    border-left: 0;
  }
}

@media (min-width: 1024px) {
  .projects__tabs {
    margin-inline: 0;
    padding-inline: 0;
  }

  .case__intro {
    grid-template-columns: minmax(0, 6fr) minmax(0, 5fr);
    align-items: center;
  }

  .projects__outro {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    align-items: end;
  }
}
</style>
