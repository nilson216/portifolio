<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import MenuOverlay from '@/components/layout/MenuOverlay.vue';
import ThemeToggle from '@/components/ui/ThemeToggle.vue';
import { useAppState } from '@/composables/useAppState';
import { navigation, profile } from '@/data/portfolio';
import { ScrollTrigger } from '@/lib/gsap';

/*
 * Cabecalho fixo. Some ao rolar para baixo e volta ao rolar para cima, para a
 * navegacao estar sempre a um gesto de distancia sem ocupar a tela durante a leitura.
 */
const HIDE_AFTER_PX = 240;

const { activeSection } = useAppState();
const isHidden = ref(false);
const isScrolled = ref(false);
const isMenuOpen = ref(false);
const menuButton = ref<HTMLButtonElement | null>(null);

let trigger: ScrollTrigger | null = null;

onMounted(() => {
  trigger = ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      const scrolled = self.scroll();
      isScrolled.value = scrolled > 24;
      isHidden.value = self.direction === 1 && scrolled > HIDE_AFTER_PX;
    },
  });
});

onBeforeUnmount(() => {
  trigger?.kill();
});

function closeMenu(): void {
  isMenuOpen.value = false;
  menuButton.value?.focus();
}
</script>

<template>
  <header class="header" :class="{ 'is-hidden': isHidden && !isMenuOpen, 'is-scrolled': isScrolled }">
    <div class="header__inner container-page">
      <a href="#inicio" class="header__brand" aria-label="Nilson Hoffmann Neto, voltar ao início">
        <span class="header__name">{{ profile.firstName }} Hoffmann</span>
        <span class="header__role label">Full Stack</span>
      </a>

      <nav class="header__nav" aria-label="Seções">
        <a
          v-for="item in navigation"
          :key="item.id"
          :href="`#${item.id}`"
          class="header__link link-underline"
          :class="{ 'is-active': activeSection === item.id }"
          :aria-current="activeSection === item.id ? 'location' : undefined"
        >
          {{ item.label }}
        </a>
      </nav>

      <ThemeToggle class="header__theme" />

      <button
        ref="menuButton"
        type="button"
        class="header__menu"
        :aria-expanded="isMenuOpen"
        aria-controls="menu-principal"
        @click="isMenuOpen = !isMenuOpen"
      >
        <span>{{ isMenuOpen ? 'Fechar' : 'Menu' }}</span>
        <span class="header__menu-icon" :class="{ 'is-open': isMenuOpen }" aria-hidden="true" />
      </button>
    </div>
  </header>

  <MenuOverlay :open="isMenuOpen" @close="closeMenu" />
</template>

<style scoped>
.header {
  position: fixed;
  inset: 0 0 auto 0;
  z-index: 60;
  height: var(--header-height);
  transition: transform 0.7s var(--ease-expo);
}
.header.is-hidden {
  transform: translateY(-100%);
}
/* Quem chega por teclado a um link do cabecalho precisa ve-lo: com foco dentro, ele volta. */
.header.is-hidden:focus-within {
  transform: translateY(0);
}

/* Depois de rolar, um degrade garante contraste do menu sobre qualquer secao. */
.header::before {
  content: '';
  position: absolute;
  inset: 0 0 -1.5rem 0;
  z-index: -1;
  background: linear-gradient(rgb(var(--ink) / 0.92), rgb(var(--ink) / 0));
  opacity: 0;
  transition: opacity 0.4s ease;
  pointer-events: none;
}
.header.is-scrolled::before {
  opacity: 1;
}

.header__inner {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  height: 100%;
}

/* Empurra os controles para a direita; no desktop quem empurra e a navegacao. */
.header__theme {
  margin-left: auto;
}

.header__brand {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.75rem;
}
.header__name {
  font-weight: 700;
  font-size: 1.0625rem;
  letter-spacing: -0.01em;
}
.header__role {
  display: none;
}

.header__nav {
  display: none;
  gap: clamp(1.25rem, 2.4vw, 2.5rem);
}

.header__link {
  font-size: 0.9375rem;
  color: rgb(var(--ash));
  transition: color 0.3s ease;
}
.header__link:hover,
.header__link.is-active {
  color: rgb(var(--bone));
}
.header__link.is-active::after {
  transform: scaleX(1);
  background: rgb(var(--signal));
}

.header__menu {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.75rem;
  padding-inline: 0.25rem;
  font-size: 0.9375rem;
  font-weight: 500;
}

/* Dois tracos que viram um X quando o menu abre. */
.header__menu-icon {
  position: relative;
  width: 1.5rem;
  height: 0.5rem;
}
.header__menu-icon::before,
.header__menu-icon::after {
  content: '';
  position: absolute;
  left: 0;
  width: 100%;
  height: 1.5px;
  background: currentColor;
  transition: transform 0.5s var(--ease-expo);
}
.header__menu-icon::before {
  top: 0;
}
.header__menu-icon::after {
  bottom: 0;
}
.header__menu-icon.is-open::before {
  transform: translateY(0.2rem) rotate(45deg);
}
.header__menu-icon.is-open::after {
  transform: translateY(-0.2rem) rotate(-45deg);
}

@media (min-width: 640px) {
  .header__role {
    display: inline;
  }
}

@media (min-width: 1024px) {
  .header__nav {
    display: flex;
    margin-left: auto;
  }
  .header__theme {
    margin-left: 1rem;
  }
  .header__menu {
    display: none;
  }
}
</style>
