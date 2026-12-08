// A mesa é desenhada num viewBox de 1600x1000. As bordas laterais do tampo
// convergem para um ponto de fuga acima da cena.
export const FUGA = { x: 800, y: -287 };
const ACHATAMENTO = 0.55;

/**
 * Transform SVG para desenhar algo deitado no tampo: o objeto é desenhado visto
 * de cima, centrado na origem, e esta função o deita na perspectiva da mesa.
 * `x` e `y` são a posição dele na cena; `giro` gira o objeto sobre o tampo.
 */
export function plano(x: number, y: number, giro = 0): string {
  const k = (x - FUGA.x) / (y - FUGA.y);
  const c = +(k * ACHATAMENTO).toFixed(4);
  return `matrix(1 0 ${c} ${ACHATAMENTO} 0 0) rotate(${giro})`;
}
