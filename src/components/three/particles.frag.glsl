uniform vec3 uColor;
uniform vec3 uAccent;
uniform float uOpacity;

varying float vAlpha;
varying float vAccent;

void main() {
  // Ponto redondo de borda macia, desenhado a partir do quadrado do gl_PointCoord.
  float distanceToCenter = length(gl_PointCoord - 0.5);
  float disc = smoothstep(0.5, 0.12, distanceToCenter);

  vec3 color = mix(uColor, uAccent, vAccent);
  gl_FragColor = vec4(color, disc * vAlpha * uOpacity);

  // Sem esta conversao um ShaderMaterial sai em espaco linear e as cores ficam mais escuras.
  #include <colorspace_fragment>
}
