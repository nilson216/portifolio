<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core';
import { computed, nextTick, ref, watch } from 'vue';
import { timeAgo, useGithubActivity } from '@/composables/useGithubActivity';

/*
 * Painel de atividade no GitHub: calendario de contribuicoes do ultimo ano,
 * linguagens mais usadas e os repositorios atualizados por ultimo.
 * Cada bloco so aparece quando a fonte dele respondeu.
 */
const props = defineProps<{ username: string }>();

const root = ref<HTMLElement | null>(null);
const calendar = ref<HTMLElement | null>(null);
const isVisible = ref(false);

const { repos, languages, days, totalContributions, reposState, calendarState, load } = useGithubActivity(props.username);

// Busca os dados um pouco antes de o painel entrar na tela; a animacao comeca quando ele entra.
const { stop: stopPreloading } = useIntersectionObserver(
  root,
  ([entry]) => {
    if (entry?.isIntersecting) {
      stopPreloading();
      void load();
    }
  },
  { rootMargin: '800px 0px' },
);

const { stop: stopWatchingVisibility } = useIntersectionObserver(
  root,
  ([entry]) => {
    if (entry?.isIntersecting) {
      stopWatchingVisibility();
      isVisible.value = true;
    }
  },
  { threshold: 0.15 },
);

/** Linha da grade em que o primeiro dia cai (1 = domingo), para as semanas ficarem alinhadas. */
const firstDayRow = computed(() => {
  const first = days.value[0];
  return first ? new Date(`${first.date}T12:00:00`).getDay() + 1 : 1;
});

const dateFormat = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

function describe(date: string, count: number): string {
  const label = count === 1 ? '1 contribuição' : `${count} contribuições`;
  return `${label} em ${dateFormat.format(new Date(`${date}T12:00:00`))}`;
}

// Em tela estreita o calendario rola de lado: comeca mostrando as semanas mais recentes.
watch(calendarState, async (state) => {
  if (state !== 'ready') {
    return;
  }
  await nextTick();
  const element = calendar.value;
  if (element) {
    element.scrollLeft = element.scrollWidth;
  }
});
</script>

<template>
  <div ref="root" class="activity" :class="{ 'is-visible': isVisible }">
    <section v-if="calendarState === 'ready' && days.length" class="activity__block">
      <p class="label activity__title">
        <span class="activity__dot" aria-hidden="true" />
        <span class="text-bone">{{ totalContributions }}</span> contribuições no último ano
      </p>
      <div
        ref="calendar"
        class="activity__calendar"
        role="img"
        :aria-label="`Calendário de contribuições no GitHub: ${totalContributions} no último ano`"
      >
        <div class="activity__grid" aria-hidden="true">
          <span
            v-for="(day, index) in days"
            :key="day.date"
            class="activity__cell"
            :class="`is-level-${day.level}`"
            :style="{
              gridRowStart: index === 0 ? firstDayRow : undefined,
              animationDelay: `${Math.floor(index / 7) * 14}ms`,
            }"
            :title="describe(day.date, day.count)"
          />
        </div>
      </div>
    </section>

    <section v-if="reposState === 'ready' && languages.length" class="activity__block">
      <p class="label activity__title">Linguagem principal dos repositórios</p>
      <div class="activity__bar" aria-hidden="true">
        <span
          v-for="(language, index) in languages"
          :key="language.name"
          class="activity__segment"
          :style="{ flexGrow: language.percent, opacity: 1 - index * 0.17 }"
        />
      </div>
      <ul class="activity__legend">
        <li v-for="language in languages" :key="language.name">
          <span class="text-bone">{{ language.name }}</span>
          <span class="label">{{ language.percent }}%</span>
        </li>
      </ul>
    </section>

    <section v-if="reposState === 'ready' && repos.length" class="activity__block">
      <p class="label activity__title">Atualizados por último</p>
      <ul>
        <li v-for="repo in repos" :key="repo.name">
          <a :href="repo.url" target="_blank" rel="noreferrer noopener" class="activity__repo">
            <span class="activity__repo-name">{{ repo.name }}</span>
            <span class="label">{{ repo.language ?? 'Repositório' }}</span>
            <span class="label activity__repo-time">{{ timeAgo(repo.pushedAt) }}</span>
            <span class="sr-only">(abre em nova aba)</span>
          </a>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.activity {
  display: grid;
  gap: clamp(1.75rem, 3vw, 2.5rem);
  min-width: 0;
}

.activity__block {
  min-width: 0;
}

.activity__title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.9rem;
}

.activity__dot {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 999px;
  background: rgb(var(--signal));
}

/* ---------- Calendario ---------- */

.activity__calendar {
  overflow-x: auto;
  padding-bottom: 0.25rem;
  scrollbar-width: none;
}
.activity__calendar::-webkit-scrollbar {
  display: none;
}

/* Sete linhas (dias da semana) e uma coluna por semana, preenchida de cima para baixo. */
.activity__grid {
  display: grid;
  grid-template-rows: repeat(7, 0.6875rem);
  grid-auto-flow: column;
  grid-auto-columns: 0.6875rem;
  gap: 3px;
  width: max-content;
}

.activity__cell {
  border-radius: 2px;
  background: rgb(var(--bone) / 0.08);
  opacity: 0;
}
.activity__cell.is-level-1 {
  background: rgb(var(--signal) / 0.3);
}
.activity__cell.is-level-2 {
  background: rgb(var(--signal) / 0.5);
}
.activity__cell.is-level-3 {
  background: rgb(var(--signal) / 0.75);
}
.activity__cell.is-level-4 {
  background: rgb(var(--signal));
}

/* Ao entrar na tela, as semanas acendem em sequencia, da mais antiga para a mais nova. */
.activity.is-visible .activity__cell {
  animation: cell-in 0.5s var(--ease-expo) both;
}

@keyframes cell-in {
  from {
    opacity: 0;
    transform: scale(0.3);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* ---------- Linguagens ---------- */

.activity__bar {
  display: flex;
  gap: 2px;
  height: 0.5rem;
  overflow: hidden;
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 1.2s var(--ease-expo) 0.2s;
}
.activity.is-visible .activity__bar {
  transform: scaleX(1);
}

.activity__segment {
  background: rgb(var(--signal));
}

.activity__legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1.5rem;
  margin-top: 0.75rem;
  font-size: 0.9375rem;
}
.activity__legend li {
  display: inline-flex;
  align-items: baseline;
  gap: 0.5rem;
}

/* ---------- Repositorios ---------- */

.activity__repo {
  display: grid;
  grid-template-columns: 1fr auto auto;
  align-items: baseline;
  gap: 1rem;
  min-height: 2.75rem;
  padding-block: 0.7rem;
  border-top: 1px solid rgb(var(--bone) / 0.14);
  transition: color 0.3s ease;
}
.activity__repo:hover {
  color: rgb(var(--signal));
}

.activity__repo-name {
  overflow: hidden;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.activity__repo-time {
  min-width: 6.5rem;
  text-align: right;
}

/* Tela estreita: o nome do repositorio ganha o espaco da coluna de linguagem. */
@media (max-width: 639.98px) {
  .activity__repo {
    grid-template-columns: 1fr auto;
  }
  .activity__repo > .label:not(.activity__repo-time) {
    display: none;
  }
  .activity__repo-time {
    min-width: 0;
  }
}

/* Sem movimento, o calendario e a barra aparecem prontos. */
@media (prefers-reduced-motion: reduce) {
  .activity__cell {
    opacity: 1;
  }
  .activity__bar {
    transform: none;
  }
}
</style>
