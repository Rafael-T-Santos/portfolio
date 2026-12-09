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
  const html = montarJanela({ ...exemplo, midia: [{ src: '/midia/exemplo/tela.png', alt: 'Tela inicial' }] });
  expect(html).toMatch(/<img[^>]+src="\/midia\/exemplo\/tela.png"/);
  expect(html).toMatch(/<img[^>]+alt="Tela inicial"/);
});

test('.mp4 vira <video>', () => {
  const html = montarJanela({ ...exemplo, midia: [{ src: '/midia/exemplo/uso.mp4', alt: 'Usando o app' }] });
  expect(html).toMatch(/<video[^>]+src="\/midia\/exemplo\/uso.mp4"/);
  expect(html).toMatch(/<video[^>]+aria-label="Usando o app"/);
  expect(html).not.toMatch(/<img/);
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
  const html = montarJanela({ ...exemplo, midia: [{ src: '/midia/exemplo/uso.mp4', alt: 'Usando o app' }] });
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
