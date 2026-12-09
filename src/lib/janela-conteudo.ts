import type { Projeto } from './projetos';

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const cadeado =
  '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="2.5" y="7" width="11" height="8" rx="1.5" fill="currentColor"/><path d="M5 7V5a3 3 0 0 1 6 0v2" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>';

function midia({ src, alt, tela }: Projeto['midia'][number]): string {
  const conteudo = /\.mp4$/i.test(src)
    ? `<video src="${esc(src)}" aria-label="${esc(alt)}" muted loop playsinline controls preload="metadata"></video>`
    : `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  // Foto do aparelho: já mostra o aparelho, então vai sem moldura, só com sombra e cantos.
  if (tela === 'foto') return `<div class="moldura moldura-foto">${conteudo}</div>`;
  // As peças da moldura (câmera do celular e do tablet, base do notebook) são só desenho.
  if (tela === 'celular') {
    return `<div class="moldura moldura-celular"><div class="moldura-tela"><span class="moldura-camera" aria-hidden="true"></span>${conteudo}</div></div>`;
  }
  // Tablet deitado: borda fina e a câmera no lado curto, à esquerda.
  if (tela === 'tablet') {
    return `<div class="moldura moldura-tablet"><div class="moldura-tela"><span class="moldura-camera" aria-hidden="true"></span>${conteudo}</div></div>`;
  }
  return `<div class="moldura moldura-notebook"><div class="moldura-tela">${conteudo}</div><span class="moldura-base" aria-hidden="true"></span></div>`;
}

/** HTML do conteúdo da janela. Só é inserido ao abrir, então a mídia só carrega aí. */
export function montarJanela(p: Projeto): string {
  const partes: string[] = [`<h2 id="janela-titulo">${esc(p.nome)}</h2>`];

  if (p.privado) {
    const selo = p.testar ? 'Código privado' : 'Projeto privado';
    partes.push(`<p class="selo">${cadeado}<span>${selo}</span></p>`);
  }

  if (p.midia.length) {
    partes.push(`<div class="janela-midia">${p.midia.map(midia).join('')}</div>`);
  }

  partes.push(`<p class="janela-descricao">${esc(p.descricao)}</p>`);
  if (p.credito) partes.push(`<p class="janela-credito">${esc(p.credito)}</p>`);

  const links: string[] = [];
  if (p.testar) links.push(`<a class="botao botao-principal" href="${esc(p.testar)}" target="_blank" rel="noopener noreferrer">Testar ↗</a>`);
  if (p.codigo) links.push(`<a class="botao" href="${esc(p.codigo)}" target="_blank" rel="noopener noreferrer">Ver código ↗</a>`);
  if (links.length) partes.push(`<p class="janela-links">${links.join('')}</p>`);

  return partes.join('');
}

/**
 * Começa os vídeos da janela sozinhos, exceto para quem prefere menos movimento:
 * nesse caso ficam parados e o usuário aperta play nos controles.
 */
export function iniciarVideos(raiz: ParentNode, reduzirMovimento: boolean): void {
  if (reduzirMovimento) return;
  raiz.querySelectorAll('video').forEach((v) => {
    v.play?.()?.catch?.(() => {});
  });
}
