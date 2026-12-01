<script setup lang="ts">
import { computed } from 'vue';
import { useAppState } from '@/composables/useAppState';
import { navigation } from '@/data/portfolio';

/*
 * Trilho lateral (desktop): mostra em que ponto da pagina a pessoa esta e
 * permite saltar para qualquer secao, sem depender da ordem do scroll.
 */
const { activeSection } = useAppState();

/** A posicao na lista e a tecla de atalho: 0 para o topo, 1 a 5 para as secoes. */
const stops = computed(() => [{ id: 'inicio', label: 'Início' }, ...navigation]);
</script>

<template>
  <nav class="rail" aria-label="Progresso na página">
    <a
      v-for="(stop, index) in stops"
      :key="stop.id"
      :href="`#${stop.id}`"
      class="rail__stop"
      :class="{ 'is-active': activeSection === stop.id }"
      :aria-current="activeSection === stop.id ? 'location' : undefined"
    >
      <span class="rail__label label">
        <span class="kbd" aria-hidden="true">{{ index }}</span>
        {{ stop.label }}
      </span>
      <span class="rail__tick" aria-hidden="true" />
    </a>
  </nav>
</template>

<style scoped>
.rail {
  position: fixed;
  right: 0.75rem;
  top: 50%;
  z-index: 40;
  display: none;
  flex-direction: column;
  align-items: flex-end;
  transform: translateY(-50%);
}

.rail__stop {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding-block: 0.5rem;
}

.rail__label {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  opacity: 0;
  transform: translateX(0.5rem);
  transition:
    opacity 0.3s ease,
    transform 0.5s var(--ease-expo);
}

.rail__tick {
  width: 0.75rem;
  height: 1px;
  background: rgb(var(--bone) / 0.4);
  transform-origin: right center;
  transition:
    transform 0.5s var(--ease-expo),
    background-color 0.3s ease;
}

.rail__stop:hover .rail__label,
.rail__stop:focus-visible .rail__label {
  opacity: 1;
  transform: translateX(0);
}

.rail__stop.is-active .rail__tick {
  transform: scaleX(2);
  background: rgb(var(--signal));
}
.rail__stop:hover .rail__tick {
  background: rgb(var(--bone));
}

@media (min-width: 1024px) {
  .rail {
    display: flex;
  }
}
</style>
