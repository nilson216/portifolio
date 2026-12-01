<script setup lang="ts">
import { useElementSize, useMediaQuery } from '@vueuse/core';
import { motion, useMotionValue } from 'motion-v';
import { computed, onBeforeUnmount, reactive, ref } from 'vue';
import { knowledgeMap } from '@/data/portfolio';
import { MEDIA } from '@/lib/gsap';

/*
 * Mapa interativo do que o Nilson faz, no formato de grafo de "segundo cerebro":
 * um centro, areas ao redor e as tecnologias de cada area.
 *
 * Feito com Motion for Vue: os pontos entram com mola, respondem ao ponteiro e
 * podem ser arrastados; ao soltar, voltam ao lugar. As linhas acompanham porque
 * leem o mesmo deslocamento que move cada ponto.
 *
 * Com prefers-reduced-motion o mapa aparece pronto e parado. No toque nao ha
 * arraste, para nao brigar com a rolagem da pagina.
 */
const props = defineProps<{
  /** Vira true quando a pagina terminou de abrir: e o sinal para o mapa se montar. */
  ready: boolean;
}>();

interface GraphNode {
  id: string;
  label: string;
  kind: 'center' | 'hub' | 'leaf';
  /** Posicao em porcentagem do quadro (0 a 100). */
  x: number;
  y: number;
  /** Area a que o ponto pertence (o proprio id, no caso de uma area). */
  group: string;
  /** Lado do rotulo: sempre para fora, longe da linha que chega ao ponto. */
  side: 'left' | 'right' | 'top' | 'bottom';
  /** Ordem de entrada: centro, depois areas, depois tecnologias. */
  delay: number;
}

interface GraphEdge {
  id: string;
  from: string;
  to: string;
  group: string;
  delay: number;
}

const HUB_RADIUS = 26;
const LEAF_RADIUS = 21;
const LEAF_SPREAD_DEGREES = 38;
/** Nenhuma area fica exatamente no topo: assim os rotulos de areas vizinhas nao se encostam. */
const START_ANGLE_DEGREES = -54;
/** Diferenca horizontal (em % do quadro) abaixo da qual um ponto conta como "na vertical". */
const VERTICAL_TOLERANCE = 3;
const CENTER = 50;
const CENTER_ID = 'centro';

function polar(originX: number, originY: number, radius: number, degrees: number): { x: number; y: number } {
  const radians = (degrees * Math.PI) / 180;
  return { x: originX + Math.cos(radians) * radius, y: originY + Math.sin(radians) * radius };
}

/** Distribui as areas em volta do centro e abre as tecnologias em leque a partir de cada area. */
function buildGraph(): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const nodes: GraphNode[] = [
    { id: CENTER_ID, label: knowledgeMap.center, kind: 'center', x: CENTER, y: CENTER, group: CENTER_ID, side: 'right', delay: 0 },
  ];
  const edges: GraphEdge[] = [];
  const step = 360 / knowledgeMap.hubs.length;

  knowledgeMap.hubs.forEach((hub, hubIndex) => {
    const angle = START_ANGLE_DEGREES + hubIndex * step;
    const hubPosition = polar(CENTER, CENTER, HUB_RADIUS, angle);
    const hubDelay = 0.15 + hubIndex * 0.07;

    const hubSide = hubPosition.x < CENTER - 1 ? 'left' : 'right';
    nodes.push({ id: hub.id, label: hub.label, kind: 'hub', ...hubPosition, group: hub.id, side: hubSide, delay: hubDelay });
    edges.push({ id: `${CENTER_ID}-${hub.id}`, from: CENTER_ID, to: hub.id, group: hub.id, delay: hubDelay });

    hub.leaves.forEach((leaf, leafIndex) => {
      const offset = (leafIndex - (hub.leaves.length - 1) / 2) * LEAF_SPREAD_DEGREES;
      const leafPosition = polar(hubPosition.x, hubPosition.y, LEAF_RADIUS, angle + offset);
      const id = `${hub.id}-${leafIndex}`;
      const delay = hubDelay + 0.25 + leafIndex * 0.05;

      // O rotulo abre para longe da area, para o texto nao cruzar a linha. Quando a
      // tecnologia fica quase na vertical da area, ele vai para cima ou para baixo.
      const horizontal = leafPosition.x - hubPosition.x;
      let side: GraphNode['side'] = horizontal < 0 ? 'left' : 'right';
      if (Math.abs(horizontal) < VERTICAL_TOLERANCE) {
        side = leafPosition.y < hubPosition.y ? 'top' : 'bottom';
      }
      nodes.push({ id, label: leaf, kind: 'leaf', ...leafPosition, group: hub.id, side, delay });
      edges.push({ id: `${hub.id}-${id}`, from: hub.id, to: id, group: hub.id, delay });
    });
  });

  return { nodes, edges };
}

const { nodes, edges } = buildGraph();
const nodeById = new Map(nodes.map((node) => [node.id, node]));

const frame = ref<HTMLElement | null>(null);
const { width: frameWidth } = useElementSize(frame);

const hasFinePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
const prefersReducedMotion = useMediaQuery(MEDIA.reduced);
const canDrag = computed(() => hasFinePointer.value && !prefersReducedMotion.value);
const isShown = computed(() => props.ready || prefersReducedMotion.value);

/*
 * Deslocamento de cada ponto em pixels. O Motion escreve nos motion values durante o
 * arraste e a volta com mola; a copia reativa abaixo e o que as linhas leem.
 */
const offsets = reactive<Record<string, { x: number; y: number }>>({});
const motionValues = new Map<string, { x: ReturnType<typeof useMotionValue<number>>; y: ReturnType<typeof useMotionValue<number>> }>();
const stopListening: VoidFunction[] = [];

for (const node of nodes) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const offset = { x: 0, y: 0 };
  offsets[node.id] = offset;
  motionValues.set(node.id, { x, y });
  stopListening.push(
    x.on('change', (value) => {
      offsets[node.id]!.x = value;
    }),
    y.on('change', (value) => {
      offsets[node.id]!.y = value;
    }),
  );
}

onBeforeUnmount(() => {
  stopListening.forEach((stop) => stop());
});

/** Ponta de uma linha: posicao do ponto mais o deslocamento, convertido de pixels para o quadro de 100. */
function endpoint(id: string): { x: number; y: number } {
  const node = nodeById.get(id);
  const offset = offsets[id];
  if (!node || !offset) {
    return { x: CENTER, y: CENTER };
  }
  const scale = frameWidth.value > 0 ? 100 / frameWidth.value : 0;
  return { x: node.x + offset.x * scale, y: node.y + offset.y * scale };
}

const lines = computed(() =>
  edges.map((edge) => {
    const from = endpoint(edge.from);
    const to = endpoint(edge.to);
    return { ...edge, x1: from.x, y1: from.y, x2: to.x, y2: to.y };
  }),
);

/* ---------- Foco: o ponto sob o ponteiro acende a propria area ---------- */

const hoveredGroup = ref<string | null>(null);
const draggedGroup = ref<string | null>(null);
/** Durante o arraste o ponteiro sai de cima do ponto; a area continua acesa ate soltar. */
const activeGroup = computed(() => draggedGroup.value ?? hoveredGroup.value);

function groupOf(node: GraphNode | null): string | null {
  return node && node.kind !== 'center' ? node.group : null;
}

function setHovered(node: GraphNode | null): void {
  hoveredGroup.value = groupOf(node);
}

function setDragged(node: GraphNode | null): void {
  draggedGroup.value = groupOf(node);
}

function isDimmed(group: string): boolean {
  return activeGroup.value !== null && group !== activeGroup.value && group !== CENTER_ID;
}

const caption = computed(() => {
  const hub = knowledgeMap.hubs.find((item) => item.id === activeGroup.value);
  if (hub) {
    return `${hub.label}: ${hub.leaves.join(', ')}`;
  }
  return canDrag.value ? 'Mapa do que eu faço. Passe o mouse ou arraste um ponto.' : 'Mapa do que eu faço. Toque em uma área.';
});

/** Descricao completa para leitores de tela: o mapa em si e decorativo para eles. */
const description = `Mapa das áreas em que atuo. ${knowledgeMap.hubs
  .map((hub) => `${hub.label}: ${hub.leaves.join(', ')}`)
  .join('. ')}.`;

const hidden = { opacity: 0, scale: 0.3 };
const visible = { opacity: 1, scale: 1 };
</script>

<template>
  <figure class="graph">
    <div ref="frame" class="graph__frame" role="img" :aria-label="description">
      <div class="graph__stage" :class="{ 'is-shown': isShown }" aria-hidden="true">
        <svg class="graph__lines" viewBox="0 0 100 100">
          <line
            v-for="line in lines"
            :key="line.id"
            class="graph__line"
            :class="{ 'is-dim': isDimmed(line.group), 'is-active': activeGroup === line.group }"
            :style="{ transitionDelay: `${line.delay}s` }"
            :x1="line.x1"
            :y1="line.y1"
            :x2="line.x2"
            :y2="line.y2"
            pathLength="1"
          />
        </svg>

        <!-- O invólucro posiciona; o filho animado recebe a mola, o arraste e o hover. -->
        <div
          v-for="node in nodes"
          :key="node.id"
          class="graph__slot"
          :style="{ left: `${node.x}%`, top: `${node.y}%` }"
        >
          <motion.div
            class="graph__node"
            :class="[
              `graph__node--${node.kind}`,
              `graph__node--${node.side}`,
              { 'is-dim': isDimmed(node.group), 'is-active': activeGroup === node.group },
            ]"
            :style="{ x: motionValues.get(node.id)?.x, y: motionValues.get(node.id)?.y }"
            :initial="prefersReducedMotion ? false : hidden"
            :animate="isShown ? visible : hidden"
            :transition="{ type: 'spring', stiffness: 240, damping: 18, delay: node.delay }"
            :drag="canDrag"
            :drag-snap-to-origin="true"
            :drag-elastic="0.25"
            :while-hover="canDrag ? { scale: 1.1 } : undefined"
            :while-drag="{ scale: 1.16 }"
            :on-drag-start="() => setDragged(node)"
            :on-drag-end="() => setDragged(null)"
            @pointerenter="setHovered(node)"
            @pointerleave="setHovered(null)"
          >
            <span class="graph__dot" />
            <span class="graph__label">{{ node.label }}</span>
          </motion.div>
        </div>
      </div>
    </div>

    <figcaption class="graph__caption label" aria-hidden="true">{{ caption }}</figcaption>
  </figure>
</template>

<style scoped>
/* A folga lateral reserva espaco para os rotulos, que abrem para fora do quadro. */
.graph {
  width: 100%;
  padding-inline: 2.75rem;
}

.graph__frame {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
}

/* O conjunto inteiro flutua devagar: movimento continuo sem custo por ponto. */
.graph__stage {
  position: absolute;
  inset: 0;
  animation: drift 9s ease-in-out infinite alternate;
}

/* Com o ponteiro em cima, o mapa para: fica facil mirar e pegar um ponto. */
.graph__frame:hover .graph__stage {
  animation-play-state: paused;
}

.graph__lines {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}

/* pathLength="1" no SVG faz o traco medir 1: a linha "se desenha" ao zerar o offset. */
.graph__line {
  stroke: rgb(var(--bone) / 0.3);
  stroke-width: 0.28;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  transition:
    stroke-dashoffset 0.9s var(--ease-expo),
    stroke 0.35s ease,
    opacity 0.35s ease;
}
.graph__stage.is-shown .graph__line {
  stroke-dashoffset: 0;
}
.graph__line.is-active {
  stroke: rgb(var(--signal));
}
.graph__line.is-dim {
  opacity: 0.25;
}

.graph__slot {
  position: absolute;
  width: 0;
  height: 0;
}

.graph__node {
  position: absolute;
  left: 0;
  top: 0;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin: -0.3rem 0 0 -0.3rem;
  white-space: nowrap;
  cursor: grab;
  user-select: none;
  touch-action: pan-y;
  transition: opacity 0.35s ease;
}
.graph__node:active {
  cursor: grabbing;
}
.graph__node.is-dim {
  opacity: 0.28;
}

/* Rotulo acima ou abaixo: largura zero com filhos centralizados mantem o ponto
   exatamente na posicao do no, sem usar transform (que pertence ao Motion). */
.graph__node--top,
.graph__node--bottom {
  width: 0;
  align-items: center;
  gap: 0.25rem;
}
.graph__node--top {
  top: auto;
  bottom: 0;
  flex-direction: column-reverse;
  margin: 0 0 -0.3rem;
}
.graph__node--bottom {
  flex-direction: column;
  margin: -0.3rem 0 0;
}

/* Rotulo a esquerda: o ponto continua na posicao do no e o texto cresce para fora. */
.graph__node--left {
  left: auto;
  right: 0;
  flex-direction: row-reverse;
  margin: -0.3rem -0.3rem 0 0;
}

.graph__dot {
  flex-shrink: 0;
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 999px;
  background: rgb(var(--ink));
  border: 1.5px solid rgb(var(--bone) / 0.7);
  transition:
    background-color 0.3s ease,
    border-color 0.3s ease;
}

.graph__label {
  font-family: 'JetBrains Mono', Consolas, monospace;
  font-size: 0.6875rem;
  letter-spacing: 0.04em;
  color: rgb(var(--ash));
  transition: color 0.3s ease;
}

/* Areas: ponto cheio e rotulo em destaque. */
.graph__node--hub .graph__dot {
  width: 0.8rem;
  height: 0.8rem;
  margin: -0.1rem;
  background: rgb(var(--bone));
  border-color: rgb(var(--bone));
}
.graph__node--hub .graph__label {
  font-family: 'Bricolage Grotesque', system-ui, sans-serif;
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: rgb(var(--bone));
}

/* Centro: o acento do site. */
.graph__node--center .graph__dot {
  width: 1.1rem;
  height: 1.1rem;
  margin: -0.25rem;
  background: rgb(var(--signal));
  border-color: rgb(var(--signal));
  box-shadow: 0 0 0 0.4rem rgb(var(--signal) / 0.16);
}
.graph__node--center .graph__label {
  font-family: 'Bricolage Grotesque', system-ui, sans-serif;
  font-size: 0.9375rem;
  font-weight: 700;
  color: rgb(var(--bone));
}

.graph__node.is-active .graph__dot {
  background: rgb(var(--signal));
  border-color: rgb(var(--signal));
}
.graph__node.is-active .graph__label {
  color: rgb(var(--bone));
}

.graph__caption {
  min-height: 2.4em;
  margin-top: 2rem;
  text-align: center;
}

@keyframes drift {
  from {
    transform: translate3d(0, -0.4rem, 0) rotate(-1.2deg);
  }
  to {
    transform: translate3d(0, 0.4rem, 0) rotate(1.2deg);
  }
}

/* Tela estreita: so as areas tem rotulo; as tecnologias aparecem na legenda ao tocar. */
@media (max-width: 639.98px) {
  .graph__node--leaf .graph__label {
    display: none;
  }
  .graph__node--hub .graph__label {
    font-size: 0.875rem;
  }
}

@media (min-width: 640px) {
  .graph {
    padding-inline: 5.5rem;
  }
}
</style>
