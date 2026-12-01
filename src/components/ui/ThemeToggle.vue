<script setup lang="ts">
import { computed } from 'vue';
import { usePreferences } from '@/composables/usePreferences';

/* Alterna entre tema escuro e claro. O tema novo se abre em circulo a partir do botao. */
const { theme, toggleTheme } = usePreferences();

const label = computed(() => (theme.value === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'));

function handleClick(event: MouseEvent): void {
  const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect();
  // Centro do botao, e nao a posicao do clique: com o teclado o evento nao traz coordenadas.
  toggleTheme({ x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 });
}
</script>

<template>
  <button type="button" class="theme-toggle" :aria-label="label" :title="`${label} (T)`" @click="handleClick">
    <svg viewBox="0 0 24 24" class="theme-toggle__icon" :class="`is-${theme}`" aria-hidden="true" focusable="false">
      <!-- Meia-lua: um disco com metade preenchida que gira ao trocar de tema. -->
      <circle cx="12" cy="12" r="8.25" fill="none" stroke="currentColor" stroke-width="1.5" />
      <path d="M12 3.75a8.25 8.25 0 0 1 0 16.5Z" fill="currentColor" />
    </svg>
  </button>
</template>

<style scoped>
.theme-toggle {
  display: inline-grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 999px;
  color: rgb(var(--bone));
  transition: color 0.3s ease;
}
.theme-toggle:hover {
  color: rgb(var(--signal));
}

.theme-toggle__icon {
  width: 1.25rem;
  height: 1.25rem;
  transition: transform 0.7s var(--ease-expo);
}
.theme-toggle__icon.is-light {
  transform: rotate(180deg);
}
</style>
