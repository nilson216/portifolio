<script setup lang="ts">
import { useEventListener } from '@vueuse/core';
import { AnimatePresence, motion } from 'motion-v';
import { nextTick, ref, watch } from 'vue';
import { lockScroll, unlockScroll } from '@/composables/useSmoothScroll';
import { email, navigation, socials } from '@/data/portfolio';

/*
 * Menu em tela cheia para telas menores. Entrada e saida ficam com o
 * AnimatePresence do Motion for Vue, que anima o elemento antes de remove-lo do DOM.
 * Enquanto aberto: scroll travado, foco preso dentro do painel, Esc fecha.
 */
const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{ close: [] }>();

const panel = ref<{ $el: HTMLElement } | null>(null);

const EASE_EXPO = [0.16, 1, 0.3, 1] as const;

function focusableElements(): HTMLElement[] {
  const root = panel.value?.$el;
  return root ? Array.from(root.querySelectorAll<HTMLElement>('a[href], button')) : [];
}

watch(
  () => props.open,
  async (isOpen, wasOpen) => {
    if (isOpen) {
      lockScroll();
      await nextTick();
      focusableElements()[0]?.focus();
    } else if (wasOpen) {
      unlockScroll();
    }
  },
);

useEventListener(document, 'keydown', (event: KeyboardEvent) => {
  if (!props.open) {
    return;
  }
  if (event.key === 'Escape') {
    emit('close');
    return;
  }
  if (event.key !== 'Tab') {
    return;
  }

  // Foco circular: do ultimo item volta ao primeiro, e o contrario com Shift.
  const items = focusableElements();
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) {
    return;
  }
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
</script>

<template>
  <AnimatePresence>
    <motion.div
      v-if="open"
      id="menu-principal"
      ref="panel"
      class="menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu principal"
      :initial="{ clipPath: 'inset(0% 0% 100% 0%)' }"
      :animate="{ clipPath: 'inset(0% 0% 0% 0%)' }"
      :exit="{ clipPath: 'inset(0% 0% 100% 0%)' }"
      :transition="{ duration: 0.7, ease: EASE_EXPO }"
    >
      <nav class="menu__nav" aria-label="Seções">
        <motion.a
          v-for="(item, index) in navigation"
          :key="item.id"
          :href="`#${item.id}`"
          class="menu__link"
          :initial="{ opacity: 0, y: 36 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: 0.7, delay: 0.18 + index * 0.06, ease: EASE_EXPO }"
          @click="emit('close')"
        >
          <span class="label text-signal">0{{ index + 1 }}</span>
          <span class="display menu__label">{{ item.label }}</span>
        </motion.a>
      </nav>

      <div class="menu__footer">
        <a :href="`mailto:${email}`" class="link-underline">{{ email }}</a>
        <ul class="menu__socials">
          <li v-for="social in socials" :key="social.label">
            <a :href="social.href" target="_blank" rel="noreferrer noopener" class="link-underline">
              {{ social.label }}
            </a>
          </li>
        </ul>
      </div>
    </motion.div>
  </AnimatePresence>
</template>

<style scoped>
.menu {
  position: fixed;
  inset: 0;
  z-index: 55;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 2rem;
  padding: calc(var(--header-height) + 1.5rem) var(--gutter) var(--gutter);
  background: rgb(var(--surface));
  overflow-y: auto;
}

.menu__nav {
  display: flex;
  flex-direction: column;
}

.menu__link {
  display: flex;
  align-items: baseline;
  gap: 1rem;
  padding-block: 0.55rem;
  border-bottom: 1px solid rgb(var(--bone) / 0.12);
}

.menu__label {
  font-size: clamp(2.5rem, 13vw, 5rem);
  line-height: 1;
  letter-spacing: -0.012em;
}

.menu__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  color: rgb(var(--ash));
  font-size: 0.9375rem;
}

.menu__socials {
  display: flex;
  gap: 1.5rem;
}

@media (min-width: 1024px) {
  .menu {
    display: none;
  }
}
</style>
