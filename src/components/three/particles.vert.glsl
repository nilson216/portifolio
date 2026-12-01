// Campo de particulas com tres formas. uMorph anda de 0 a 2:
//   0 = plano ondulado (hero)   1 = nuvem dispersa (meio da pagina)   2 = esfera (contato)
uniform float uTime;
uniform float uMorph;
uniform float uEnergy;
uniform float uSize;
uniform float uPixelRatio;
uniform float uAspect;
uniform vec2 uPointer;
uniform float uPointerStrength;
uniform vec3 uSphereCenter;

attribute vec3 aCloud;
attribute vec3 aSphere;
attribute float aRandom;

varying float vAlpha;
varying float vAccent;

const float TAU = 6.28318530718;

void main() {
  float phase = aRandom * TAU;

  // Forma 0: tres ondas somadas dao um relevo que nunca se repete igual.
  vec3 plane = position;
  float wave =
    sin(plane.x * 0.9 + uTime * 0.55) * 0.28 +
    sin(plane.z * 1.3 - uTime * 0.4) * 0.22 +
    sin((plane.x + plane.z) * 0.5 + uTime * 0.25) * 0.3;
  plane.y += wave * (1.0 + uEnergy * 0.8);

  // Forma 1: nuvem com deriva lenta, cada particula no seu ritmo.
  vec3 cloud = aCloud;
  cloud.x += cos(uTime * 0.15 + phase) * 0.25;
  cloud.y += sin(uTime * 0.2 + phase) * 0.35;

  // Forma 2: esfera que gira e respira.
  float angle = uTime * 0.12;
  mat2 spin = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
  vec3 sphere = aSphere;
  sphere.xz = spin * (sphere.xz - uSphereCenter.xz) + uSphereCenter.xz;
  sphere += normalize(sphere - uSphereCenter) * sin(uTime * 0.8 + phase) * 0.03;

  // Cada particula troca de forma num momento um pouco diferente: a transicao
  // vira uma onda atravessando o campo, nao um corte seco.
  float lag = aRandom * 0.35;
  float toCloud = smoothstep(lag, 0.65 + lag, clamp(uMorph, 0.0, 1.0));
  float toSphere = smoothstep(lag, 0.65 + lag, clamp(uMorph - 1.0, 0.0, 1.0));

  vec3 transformed = mix(plane, cloud, toCloud);
  transformed = mix(transformed, sphere, toSphere);

  vec4 viewPosition = modelViewMatrix * vec4(transformed, 1.0);
  vec4 clipPosition = projectionMatrix * viewPosition;

  // O ponteiro afasta as particulas proximas, medido em espaco de tela.
  vec2 fromPointer = clipPosition.xy / clipPosition.w - uPointer;
  fromPointer.x *= uAspect;
  float push = smoothstep(0.32, 0.0, length(fromPointer)) * uPointerStrength;
  clipPosition.xy += normalize(fromPointer + 0.0001) * push * 0.07 * clipPosition.w;

  gl_Position = clipPosition;
  // Na esfera os pontos encolhem: a forma aparece pela borda, sem cobrir o texto.
  float size = uSize * mix(1.0, 0.55, toSphere);
  gl_PointSize = size * uPixelRatio * (0.55 + aRandom * 0.9) / -viewPosition.z;

  // Particulas distantes somem na nevoa; uma fracao pequena recebe a cor de acento.
  vAlpha = smoothstep(13.0, 4.0, -viewPosition.z);
  vAccent = max(step(0.94, aRandom), push);
}
