import { expect, test } from 'vitest';
import { iniciarVideos, montarJanela } from '../src/lib/janela-conteudo';
import type { Projeto } from '../src/lib/projetos';

const exemplo: Projeto = {
  id: 'exemplo',
  nome: 'Exemplo',
  descricao: 'Um projeto de exemplo.',
  local: 'mesa',
  ordem: 1,
  privado: false,
  midia: [],
};

test('sem mídia: nenhum <img> nem <video>', () => {
  const html = montarJanela(exemplo);
  expect(html).not.toMatch(/<img/);
  expect(html).not.toMatch(/<video/);
  expect(html).toContain('Exemplo');
  expect(html).toContain('Um projeto de exemplo.');
});

test('imagem vira <img> com alt', () => {
  const html = montarJanela({ ...exemplo, midia: [{ src: '/midia/exemplo/tela.png', alt: 'Tela inicial', tela: 'celular' }] });
  expect(html).toMatch(/<img[^>]+src="\/midia\/exemplo\/tela.png"/);
  expect(html).toMatch(/<img[^>]+alt="Tela inicial"/);
});

test('.mp4 vira <video>', () => {
  const html = montarJanela({ ...exemplo, midia: [{ src: '/midia/exemplo/uso.mp4', alt: 'Usando o app', tela: 'notebook' }] });
  expect(html).toMatch(/<video[^>]+src="\/midia\/exemplo\/uso.mp4"/);
  expect(html).toMatch(/<video[^>]+aria-label="Usando o app"/);
  expect(html).not.toMatch(/<img/);
});

test('mídia de celular fica numa moldura de celular', () => {
  const html = montarJanela({ ...exemplo, midia: [{ src: '/midia/exemplo/tela.png', alt: 'Tela inicial', tela: 'celular' }] });
  expect(html).toMatch(/<div class="moldura moldura-celular"[^>]*>.*<img[^>]+alt="Tela inicial".*<\/div>/s);
  expect(html).not.toContain('moldura-notebook');
});

test('mídia de notebook fica numa moldura de notebook, com a base', () => {
  const html = montarJanela({ ...exemplo, midia: [{ src: '/midia/exemplo/uso.mp4', alt: 'Usando o app', tela: 'notebook' }] });
  expect(html).toMatch(/<div class="moldura moldura-notebook"[^>]*>.*<video[^>]+aria-label="Usando o app".*<\/div>/s);
  expect(html).toMatch(/class="moldura-base"/);
  expect(html).not.toContain('moldura-celular');
});

test('mídia "foto" vai sem moldura de aparelho: nem câmera nem base', () => {
  const html = montarJanela({
    ...exemplo,
    midia: [
      { src: '/midia/exemplo/placa.png', alt: 'Foto da placa', tela: 'foto' },
      { src: '/midia/exemplo/placa.mp4', alt: 'Placa animando', tela: 'foto' },
    ],
  });
  expect(html).toMatch(/<div class="moldura moldura-foto"><img[^>]+alt="Foto da placa"[^>]*><\/div>/);
  expect(html).toMatch(/<div class="moldura moldura-foto"><video[^>]+aria-label="Placa animando"/);
  expect(html).not.toMatch(/moldura-(celular|notebook|tela|camera|base)/);
});

test('mídia de tablet fica numa moldura de tablet, com câmera e sem base', () => {
  const html = montarJanela({
    ...exemplo,
    midia: [
      { src: '/midia/exemplo/tablet.png', alt: 'Tela do tablet', tela: 'tablet' },
      { src: '/midia/exemplo/tablet.mp4', alt: 'Tablet em uso', tela: 'tablet' },
    ],
  });
  expect(html).toMatch(/<div class="moldura moldura-tablet"><div class="moldura-tela"><span class="moldura-camera" aria-hidden="true"><\/span><img[^>]+alt="Tela do tablet"/);
  expect(html).toMatch(/<div class="moldura moldura-tablet">.*<video[^>]+aria-label="Tablet em uso"[^>]+muted loop playsinline controls/s);
  expect(html).not.toMatch(/moldura-(celular|notebook|foto|base)/);
});

test('as peças da moldura são decorativas (aria-hidden)', () => {
  const html = montarJanela({
    ...exemplo,
    midia: [
      { src: '/midia/exemplo/a.png', alt: 'A', tela: 'celular' },
      { src: '/midia/exemplo/b.png', alt: 'B', tela: 'notebook' },
      { src: '/midia/exemplo/c.png', alt: 'C', tela: 'tablet' },
    ],
  });
  const pecas = html.match(/<span class="moldura-[^"]+"[^>]*>/g)!;
  expect(pecas.length).toBeGreaterThanOrEqual(3);
  for (const peca of pecas) expect(peca).toContain('aria-hidden="true"');
  // a mídia em si continua acessível
  expect(html).not.toMatch(/<(img|video)[^>]+aria-hidden/);
  expect(html).not.toMatch(/<div class="moldura[^"]*"[^>]*aria-hidden/);
});

test('privado com "testar": selo "Código privado" e botão Testar', () => {
  const html = montarJanela({ ...exemplo, privado: true, testar: 'https://exemplo.com' });
  expect(html).toContain('Código privado');
  expect(html).not.toContain('Projeto privado');
  expect(html).toMatch(/<a[^>]+href="https:\/\/exemplo.com"[^>]*>Testar/);
  expect(html).not.toContain('Ver código');
});

test('privado sem "testar": selo "Projeto privado" e nenhum botão', () => {
  const html = montarJanela({ ...exemplo, privado: true });
  expect(html).toContain('Projeto privado');
  expect(html).not.toContain('Testar');
  expect(html).not.toContain('Ver código');
});

test('público: sem selo, links só quando existem', () => {
  const sóCódigo = montarJanela({ ...exemplo, codigo: 'https://github.com/x/y' });
  expect(sóCódigo).not.toContain('privado');
  expect(sóCódigo).toMatch(/<a[^>]+href="https:\/\/github.com\/x\/y"[^>]*>Ver código/);
  expect(sóCódigo).not.toContain('Testar');
  expect(montarJanela(exemplo)).not.toMatch(/<a /);
});

test('mostra o crédito quando existe', () => {
  expect(montarJanela({ ...exemplo, credito: 'Com a colaboração de Fulana.' })).toContain('Com a colaboração de Fulana.');
  expect(montarJanela(exemplo)).not.toContain('credito');
});

test('escapa o texto', () => {
  const html = montarJanela({ ...exemplo, nome: '<b>x</b>', descricao: 'a & "b"' });
  expect(html).toContain('&lt;b&gt;x&lt;/b&gt;');
  expect(html).toContain('a &amp; &quot;b&quot;');
});

test('vídeo não tem autoplay no HTML (começa por iniciarVideos)', () => {
  const html = montarJanela({ ...exemplo, midia: [{ src: '/midia/exemplo/uso.mp4', alt: 'Usando o app', tela: 'notebook' }] });
  expect(html).not.toMatch(/autoplay/);
  expect(html).toMatch(/<video[^>]* muted [^>]*loop [^>]*playsinline [^>]*controls/);
});

test('iniciarVideos toca os vídeos, exceto com prefers-reduced-motion', () => {
  const tocou: string[] = [];
  const raiz = { querySelectorAll: () => [{ play: () => (tocou.push('v'), Promise.resolve()) }] } as unknown as ParentNode;
  iniciarVideos(raiz, true);
  expect(tocou).toEqual([]);
  iniciarVideos(raiz, false);
  expect(tocou).toEqual(['v']);
});
