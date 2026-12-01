<script setup lang="ts">
import { useLoop } from '@tresjs/core';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  NormalBlending,
  Points,
  ShaderMaterial,
  Vector2,
  Vector3,
} from 'three';
import { onBeforeUnmount, watch } from 'vue';
import { usePreferences } from '@/composables/usePreferences';
import { sceneState } from '@/lib/sceneState';
import fragmentShader from './particles.frag.glsl?raw';
import vertexShader from './particles.vert.glsl?raw';

/*
 * Campo de particulas que muda de forma com a pagina: relevo ondulado no hero,
 * nuvem dispersa durante a leitura e esfera no contato. Toda a animacao roda no
 * vertex shader; a CPU so atualiza meia duzia de uniforms por frame.
 */
const props = defineProps<{
  /** Versao leve para celular e maquinas modestas: menos particulas. */
  compact: boolean;
}>();

const emit = defineEmits<{
  /** A taxa de quadros ficou abaixo do aceitavel: quem monta a cena reduz a resolucao. */
  slow: [];
}>();

const { theme } = usePreferences();

// Protecao de desempenho: mede a taxa de quadros logo apos a cena aparecer.
const FPS_WARMUP_SECONDS = 1.5;
const FPS_SAMPLE_SECONDS = 3;
const FPS_MINIMUM = 24;
const MAX_SAMPLE_GAP_SECONDS = 0.25;
const LIGHT_THEME_OPACITY = 0.6;
/** No celular o relevo passa por tras do mapa do hero: la a cena recua mais. */
const COMPACT_OPACITY = 0.6;
const MAX_PIXEL_RATIO = 2;
const CAMERA_HEIGHT = 0.6;
const CAMERA_DISTANCE = 6;

// No desktop a esfera fica a direita, fora da coluna de texto do contato.
const sphereRadius = props.compact ? 1.5 : 2;
const sphereCenter = new Vector3(props.compact ? 0 : 2.4, 0, -1);

const columns = props.compact ? 120 : 230;
const rows = props.compact ? 70 : 115;
const count = columns * rows;

function buildGeometry(): BufferGeometry {
  const plane = new Float32Array(count * 3);
  const cloud = new Float32Array(count * 3);
  const sphere = new Float32Array(count * 3);
  const random = new Float32Array(count);

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let index = 0; index < count; index += 1) {
    const offset = index * 3;
    const column = index % columns;
    const row = Math.floor(index / columns);

    // Plano: grade regular deitada, do primeiro plano ate o horizonte.
    plane[offset] = (column / (columns - 1) - 0.5) * 20;
    plane[offset + 1] = -2.25;
    plane[offset + 2] = (row / (rows - 1)) * -11 + 3.5;

    // Nuvem: volume aleatorio ao redor da camera.
    cloud[offset] = (Math.random() - 0.5) * 18;
    cloud[offset + 1] = (Math.random() - 0.5) * 10;
    cloud[offset + 2] = Math.random() * -10 + 2;

    // Esfera: espiral de Fibonacci, distribuicao uniforme na superficie.
    const y = 1 - (index / (count - 1)) * 2;
    const ringRadius = Math.sqrt(1 - y * y);
    const theta = goldenAngle * index;
    sphere[offset] = Math.cos(theta) * ringRadius * sphereRadius + sphereCenter.x;
    sphere[offset + 1] = y * sphereRadius + sphereCenter.y;
    sphere[offset + 2] = Math.sin(theta) * ringRadius * sphereRadius + sphereCenter.z;

    random[index] = Math.random();
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(plane, 3));
  geometry.setAttribute('aCloud', new BufferAttribute(cloud, 3));
  geometry.setAttribute('aSphere', new BufferAttribute(sphere, 3));
  geometry.setAttribute('aRandom', new BufferAttribute(random, 1));
  return geometry;
}

const geometry = buildGeometry();

const material = new ShaderMaterial({
  vertexShader,
  fragmentShader,
  transparent: true,
  depthWrite: false,
  depthTest: false,
  blending: AdditiveBlending,
  uniforms: {
    uTime: { value: 0 },
    uMorph: { value: 0 },
    uEnergy: { value: 0 },
    uSize: { value: props.compact ? 26 : 30 },
    uPixelRatio: { value: 1 },
    uAspect: { value: 1 },
    uPointer: { value: new Vector2(0, 0) },
    uPointerStrength: { value: 0 },
    uSphereCenter: { value: sphereCenter },
    uOpacity: { value: 0 },
    uColor: { value: new Color() },
    uAccent: { value: new Color() },
  },
});

/** Le um token de cor do CSS ('236 231 221') e devolve a cor do three. */
function readToken(name: string): Color {
  const [red = 0, green = 0, blue = 0] = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim()
    .split(/\s+/)
    .map(Number);
  return new Color().setRGB(red / 255, green / 255, blue / 255, 'srgb');
}

// As cores vem dos tokens do CSS: a cena acompanha o tema sem duplicar valores.
// No tema claro a mistura aditiva sumiria no fundo; ali os pontos sao pintados normalmente.
watch(
  theme,
  (current) => {
    material.uniforms.uColor.value.copy(readToken('--bone'));
    material.uniforms.uAccent.value.copy(readToken('--signal'));
    material.blending = current === 'light' ? NormalBlending : AdditiveBlending;
    material.needsUpdate = true;
  },
  { immediate: true },
);

const points = new Points(geometry, material);
// As posicoes mudam no shader, entao a caixa de corte calculada pelo three nao vale.
points.frustumCulled = false;

const MAX_FRAME_SECONDS = 0.1;
const startedAt = performance.now();
let lastFrameAt = startedAt;
let frameSeconds = 0;
let morph = 0;
let energy = 0;
let pointerX = 0;
let pointerY = 0;
let sampledSeconds = 0;
let sampledFrames = 0;
let isSampling = true;

/*
 * Aproxima `current` de `target` com a mesma suavidade em qualquer taxa de quadros.
 * `speed` e a pressa: quanto maior, mais rapido chega.
 */
function approach(current: number, target: number, speed: number): number {
  return current + (target - current) * (1 - Math.exp(-speed * frameSeconds));
}

const { onBeforeRender } = useLoop();

onBeforeRender(({ camera, renderer }) => {
  const uniforms = material.uniforms;
  const { heroProgress, contactProgress, hasPointer } = sceneState;

  // Tempo desde o ultimo quadro, com teto: ao voltar para a aba nada "pula".
  const now = performance.now();
  const elapsedSeconds = (now - lastFrameAt) / 1000;
  frameSeconds = Math.min(elapsedSeconds, MAX_FRAME_SECONDS);
  lastFrameAt = now;

  // Amostra unica, depois do aquecimento. Um intervalo enorme (aba em segundo plano)
  // entra com teto, para nao parecer queda de desempenho.
  if (isSampling && (now - startedAt) / 1000 > FPS_WARMUP_SECONDS) {
    sampledSeconds += Math.min(elapsedSeconds, MAX_SAMPLE_GAP_SECONDS);
    sampledFrames += 1;
    if (sampledSeconds >= FPS_SAMPLE_SECONDS) {
      isSampling = false;
      if (sampledFrames / sampledSeconds < FPS_MINIMUM) {
        emit('slow');
      }
    }
  }

  // A velocidade do scroll so chega enquanto se rola; aqui ela decai sozinha.
  sceneState.scrollVelocity = approach(sceneState.scrollVelocity, 0, 5);

  // Tudo chega suavizado: o campo nunca da saltos, mesmo com scroll brusco.
  morph = approach(morph, heroProgress + contactProgress, 3.5);
  energy = approach(energy, Math.min(Math.abs(sceneState.scrollVelocity) / 2500, 1), 5);
  pointerX = approach(pointerX, sceneState.pointerX, 4.5);
  pointerY = approach(pointerY, sceneState.pointerY, 4.5);

  // Presente no hero, discreto durante a leitura, de volta no contato sem competir com o texto.
  // No tema claro, ponto escuro sobre fundo claro pesa mais: a cena inteira recua.
  const themeFactor = theme.value === 'light' ? LIGHT_THEME_OPACITY : 1;
  const deviceFactor = props.compact ? COMPACT_OPACITY : 1;
  // No hero a cena e pano de fundo do texto e do mapa interativo, nao a atracao principal.
  const targetOpacity =
    Math.max(0.55 - heroProgress * 0.33, contactProgress * 0.42) * themeFactor * deviceFactor;

  uniforms.uTime.value = (now - startedAt) / 1000;
  uniforms.uMorph.value = morph;
  uniforms.uEnergy.value = energy;
  uniforms.uOpacity.value = approach(uniforms.uOpacity.value, targetOpacity, 3);
  uniforms.uPointerStrength.value = approach(uniforms.uPointerStrength.value, hasPointer ? 1 : 0, 4);
  // Densidade real do canvas (muda quando a cena entra em resolucao reduzida).
  uniforms.uPixelRatio.value = Math.min(renderer.getPixelRatio(), MAX_PIXEL_RATIO);
  uniforms.uAspect.value = window.innerWidth / window.innerHeight;
  uniforms.uPointer.value.set(pointerX, pointerY);

  // Paralaxe leve da camera com o ponteiro: da profundidade sem tirar o controle.
  const activeCamera = camera.value;
  if (activeCamera) {
    activeCamera.position.x = pointerX * 0.45;
    activeCamera.position.y = CAMERA_HEIGHT + pointerY * 0.25;
    activeCamera.position.z = CAMERA_DISTANCE;
    activeCamera.lookAt(0, 0, 0);
  }
});

onBeforeUnmount(() => {
  geometry.dispose();
  material.dispose();
});
</script>

<template>
  <primitive :object="points" />
</template>
