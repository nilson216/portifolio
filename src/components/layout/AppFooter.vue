<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core';
import ArrowIcon from '@/components/ui/ArrowIcon.vue';
import { profile } from '@/data/portfolio';

const year = new Date().getFullYear();
const revision = __APP_REV__;

/** A linha de atalhos so faz sentido para quem tem teclado. */
const hasKeyboard = useMediaQuery('(hover: hover) and (pointer: fine)');
</script>

<template>
  <footer class="footer container-page">
    <div class="footer__row">
      <p class="label">© {{ year }} {{ profile.name }}</p>
      <a :href="profile.sourceUrl" target="_blank" rel="noreferrer noopener" class="footer__link label">
        Código-fonte
        <span class="footer__rev">rev {{ revision }}</span>
        <span class="sr-only">(abre em nova aba)</span>
      </a>
      <a href="#inicio" class="footer__link footer__link--strong label">
        Voltar ao topo
        <ArrowIcon direction="up" />
      </a>
    </div>

    <div class="footer__row footer__row--controls">
      <p v-if="hasKeyboard" class="footer__shortcuts label">
        <span class="kbd">1</span> a <span class="kbd">5</span> navegam
        <span class="kbd">0</span> topo
        <span class="kbd">T</span> tema
      </p>

      <p class="label">Feito com Vue, GSAP, Motion e Three.js</p>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  position: relative;
  z-index: 10;
  display: grid;
  gap: 0.25rem;
  padding-block: 1.75rem;
}

.footer__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 2rem;
}

.footer__row--controls {
  min-height: 2.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid rgb(var(--bone) / 0.14);
}

.footer__link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  transition: color 0.3s ease;
}
.footer__link--strong {
  color: rgb(var(--bone));
}
.footer__link:hover {
  color: rgb(var(--signal));
}

.footer__rev {
  color: rgb(var(--bone));
}

.footer__shortcuts {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
}
</style>
