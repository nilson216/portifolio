<script setup lang="ts">
import { useEventListener, useIntersectionObserver, useResizeObserver } from '@vueuse/core';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import AppFooter from '@/components/layout/AppFooter.vue';
import AppHeader from '@/components/layout/AppHeader.vue';
import SectionRail from '@/components/layout/SectionRail.vue';
import AboutSection from '@/components/sections/AboutSection.vue';
import ContactSection from '@/components/sections/ContactSection.vue';
import ExperienceSection from '@/components/sections/ExperienceSection.vue';
import HeroSection from '@/components/sections/HeroSection.vue';
import ProjectsSection from '@/components/sections/ProjectsSection.vue';
import SkillsSection from '@/components/sections/SkillsSection.vue';
import SceneBackground from '@/components/three/SceneBackground.vue';
import PageSpotlight from '@/components/ui/PageSpotlight.vue';
import ScrollExtras from '@/components/ui/ScrollExtras.vue';
import TextMarquee from '@/components/ui/TextMarquee.vue';
import { useAppState } from '@/composables/useAppState';
import { usePreferences } from '@/composables/usePreferences';
import { destroySmoothScroll, initSmoothScroll, scrollToTarget } from '@/composables/useSmoothScroll';
import { highlights, navigation } from '@/data/portfolio';
import { MEDIA, ScrollTrigger } from '@/lib/gsap';
import { sceneState } from '@/lib/sceneState';

const REFRESH_DEBOUNCE_MS = 200;
const FONT_WAIT_LIMIT_MS = 1200;

const { finishIntro, setActiveSection } = useAppState();
const { toggleTheme } = usePreferences();
const main = ref<HTMLElement | null>(null);

// O scroll suave nasce antes dos filhos montarem: os ScrollTriggers deles ja o encontram ativo.
initSmoothScroll();

// Sem tela de abertura: o hero entra assim que as fontes carregam (com teto de espera),
// para o titulo nao trocar de tipografia no meio da animacao.
if (window.matchMedia(MEDIA.reduced).matches) {
  finishIntro();
} else {
  const limit = new Promise<void>((resolve) => window.setTimeout(resolve, FONT_WAIT_LIMIT_MS));
  void Promise.race([document.fonts.ready, limit]).then(finishIntro);
}

/* ---------- Navegacao por ancoras ---------- */

// Um unico ouvinte trata todo link interno (#secao): rola com suavidade, atualiza a URL
// e move o foco para a secao, para leitores de tela e teclado seguirem junto.
function navigateTo(hash: string): boolean {
  const target = hash.length > 1 ? document.querySelector<HTMLElement>(hash) : null;
  if (!target) {
    return false;
  }
  scrollToTarget(target);
  history.replaceState(null, '', hash);
  target.focus({ preventScroll: true });
  return true;
}

useEventListener(document, 'click', (event: MouseEvent) => {
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
  const hash = link?.getAttribute('href');
  if (hash && navigateTo(hash)) {
    event.preventDefault();
  }
});

/* ---------- Atalhos de teclado ---------- */

// 0 volta ao topo, 1 a 5 vao para as secoes, T troca o tema.
// Ficam inativos enquanto se digita em um campo ou com Ctrl, Alt ou Cmd pressionados,
// para nao brigar com atalhos do navegador e de leitores de tela.
useEventListener(window, 'keydown', (event: KeyboardEvent) => {
  const target = event.target instanceof HTMLElement ? event.target : null;
  const isTyping = target !== null && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
  if (isTyping || event.ctrlKey || event.altKey || event.metaKey || event.repeat) {
    return;
  }

  if (event.key.toLowerCase() === 't') {
    toggleTheme();
    return;
  }

  const sectionId = /^[0-9]$/.test(event.key) ? sectionIds[Number(event.key)] : undefined;
  if (sectionId) {
    navigateTo(`#${sectionId}`);
  }
});

/* ---------- Secao ativa ---------- */

// Uma secao esta "ativa" quando cruza a faixa central da tela.
const sectionIds = ['inicio', ...navigation.map((item) => item.id)];
const sections = ref<HTMLElement[]>([]);

useIntersectionObserver(
  sections,
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        setActiveSection(entry.target.id);
      }
    }
  },
  { rootMargin: '-45% 0px -45% 0px' },
);

/* ---------- Dados para a cena 3D ---------- */

useEventListener(
  window,
  'pointermove',
  (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') {
      return;
    }
    sceneState.hasPointer = true;
    sceneState.pointerX = (event.clientX / window.innerWidth) * 2 - 1;
    sceneState.pointerY = -((event.clientY / window.innerHeight) * 2 - 1);
  },
  { passive: true },
);

useEventListener(document.documentElement, 'pointerleave', () => {
  sceneState.hasPointer = false;
});

let velocityTrigger: ScrollTrigger | null = null;
let refreshTimer = 0;
let lastHeight = 0;

// O ScrollTrigger so recalcula posicoes sozinho no resize da janela. Quando a altura
// do conteudo muda por outro motivo (imagem carregou, item da trajetoria abriu),
// as posicoes guardadas ficam erradas: este observador pede o recalculo.
useResizeObserver(main, ([entry]) => {
  const height = Math.round(entry?.contentRect.height ?? 0);
  if (height === lastHeight) {
    return;
  }
  lastHeight = height;
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), REFRESH_DEBOUNCE_MS);
});

onMounted(() => {
  sections.value = sectionIds
    .map((id) => document.getElementById(id))
    .filter((element): element is HTMLElement => element !== null);

  velocityTrigger = ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      sceneState.scrollVelocity = self.getVelocity();
    },
  });
});

onBeforeUnmount(() => {
  window.clearTimeout(refreshTimer);
  velocityTrigger?.kill();
  destroySmoothScroll();
});
</script>

<template>
  <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>

  <SceneBackground />
  <PageSpotlight />
  <ScrollExtras />
  <AppHeader />
  <SectionRail />

  <main id="conteudo" ref="main" class="app-main" tabindex="-1">
    <HeroSection />
    <TextMarquee :items="highlights" />
    <AboutSection />
    <SkillsSection />
    <ExperienceSection />
    <ProjectsSection />
    <ContactSection />
  </main>

  <AppFooter />
</template>

<style scoped>
/* O conteudo fica acima da cena fixa de fundo. */
.app-main {
  position: relative;
  z-index: 10;
  outline: none;
}
</style>
