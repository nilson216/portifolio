/*
 * Ponte entre a pagina (DOM, scroll, ponteiro) e a cena 3D.
 * Objeto simples, fora da reatividade do Vue de proposito: ele muda a cada frame
 * e so o loop de renderizacao precisa ler.
 */
export const sceneState = {
  /** 0 no topo do hero, 1 quando o hero saiu da tela. */
  heroProgress: 0,
  /** 0 antes do contato, 1 com o contato totalmente em cena. */
  contactProgress: 0,
  /** Posicao do ponteiro em coordenadas normalizadas (-1 a 1). */
  pointerX: 0,
  pointerY: 0,
  /** So ha ponteiro depois do primeiro movimento de mouse. No toque fica falso. */
  hasPointer: false,
  /** Velocidade do scroll, ja suavizada. Da energia ao campo de particulas. */
  scrollVelocity: 0,
};
