import { expect, test, type Page } from '@playwright/test';
import { montarJanela } from '../../src/lib/janela-conteudo';
import type { Projeto } from '../../src/lib/projetos';

// Abre a janela pelo hash e espera toda a mídia carregar (as imagens são lazy).
async function abrirComMidia(page: Page, id: string) {
  await page.goto(`/#${id}`);
  await expect(page.locator('#janela')).toBeVisible();
  return esperarMidia(page);
}

async function esperarMidia(page: Page) {
  const janela = page.locator('#janela');
  for (const m of await janela.locator('.moldura img, .moldura video').all()) {
    await m.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        m.evaluate((el) =>
          el instanceof HTMLImageElement ? el.complete && el.naturalWidth > 0 : (el as HTMLVideoElement).readyState >= 1,
        ),
      )
      .toBe(true);
  }
  return janela;
}

async function semRolagemLateral(page: Page) {
  const medidas = await page.evaluate(() => {
    const papel = document.querySelector('#janela .janela-papel')!;
    const caixa = papel.getBoundingClientRect();
    const molduras = [...document.querySelectorAll('#janela .moldura, #janela .moldura img, #janela .moldura video')].map((el) => {
      const r = el.getBoundingClientRect();
      return { esquerda: r.left, direita: r.right };
    });
    return {
      pagina: document.documentElement.scrollWidth - window.innerWidth,
      papel: papel.scrollWidth - papel.clientWidth,
      dentro: molduras.every((r) => r.esquerda >= caixa.left - 0.5 && r.direita <= caixa.right + 0.5),
      largura: window.innerWidth,
      caixa: { esquerda: caixa.left, direita: caixa.right },
    };
  });
  expect(medidas.pagina).toBeLessThanOrEqual(0);
  expect(medidas.papel).toBeLessThanOrEqual(0);
  expect(medidas.dentro).toBe(true);
  expect(medidas.caixa.esquerda).toBeGreaterThanOrEqual(0);
  expect(medidas.caixa.direita).toBeLessThanOrEqual(medidas.largura);
}

test('Pix: as quatro mídias em moldura de notebook', async ({ page }) => {
  const janela = await abrirComMidia(page, 'pix');
  await expect(janela.locator('.moldura-notebook')).toHaveCount(4);
  await expect(janela.locator('.moldura-celular')).toHaveCount(0);
  await expect(janela.locator('.moldura-notebook .moldura-base')).toHaveCount(4);
  await expect(janela.locator('.moldura-base').first()).toHaveAttribute('aria-hidden', 'true');
});

test('Check My Load: quatro celulares e um notebook, com alt e rótulo', async ({ page }) => {
  const janela = await abrirComMidia(page, 'check-my-load');
  await expect(janela.locator('.moldura-celular')).toHaveCount(4);
  await expect(janela.locator('.moldura-notebook')).toHaveCount(1);
  await expect(janela.locator('.moldura-celular .moldura-camera').first()).toHaveAttribute('aria-hidden', 'true');
  await expect(janela.locator('.moldura-notebook img')).toHaveAttribute('alt', /Painel administrativo/);
  const video = janela.locator('.moldura-celular video');
  await expect(video).toHaveAttribute('aria-label', /Vídeo curto/);
  for (const attr of ['muted', 'loop', 'playsinline', 'controls']) await expect(video).toHaveAttribute(attr, '');
  for (const img of await janela.locator('.moldura img').all()) await expect(img).toHaveAttribute('alt', /.+/);
});

test('Televendas: cinco mídias em moldura de notebook, com alt', async ({ page }) => {
  const janela = await abrirComMidia(page, 'televendas');
  await expect(janela.locator('.moldura-notebook')).toHaveCount(5);
  await expect(janela.locator('.moldura-celular')).toHaveCount(0);
  await expect(janela.locator('.moldura-notebook video')).toHaveCount(1);
  for (const img of await janela.locator('.moldura img').all()) await expect(img).toHaveAttribute('alt', /.+/);
});

test('Cobrança: cinco mídias em moldura de notebook, com alt', async ({ page }) => {
  const janela = await abrirComMidia(page, 'cobranca');
  await expect(janela.locator('.moldura-notebook')).toHaveCount(5);
  await expect(janela.locator('.moldura-celular')).toHaveCount(0);
  await expect(janela.locator('.moldura-notebook video')).toHaveCount(1);
  for (const img of await janela.locator('.moldura img').all()) await expect(img).toHaveAttribute('alt', /.+/);
});

test('Telinha: oito mídias sem moldura de aparelho, dois vídeos, com alt', async ({ page }) => {
  const janela = await abrirComMidia(page, 'telinha');
  await expect(janela.locator('.moldura-foto')).toHaveCount(8);
  await expect(janela.locator('.moldura-celular, .moldura-notebook, .moldura-tela, .moldura-base, .moldura-camera')).toHaveCount(0);
  await expect(janela.locator('.moldura-foto video')).toHaveCount(2);
  for (const img of await janela.locator('.moldura-foto img').all()) await expect(img).toHaveAttribute('alt', /Render da tela/);
});

test('Pigmento Pulse: cinco mídias em moldura de notebook, com alt', async ({ page }) => {
  const janela = await abrirComMidia(page, 'pigmento-pulse');
  await expect(janela.locator('.moldura-notebook')).toHaveCount(5);
  await expect(janela.locator('.moldura-celular')).toHaveCount(0);
  await expect(janela.locator('.moldura-notebook video')).toHaveCount(1);
  for (const img of await janela.locator('.moldura img').all()) await expect(img).toHaveAttribute('alt', /.+/);
});

test('API Murder: cinco mídias em moldura de notebook, com alt', async ({ page }) => {
  const janela = await abrirComMidia(page, 'api-murder');
  await expect(janela.locator('.moldura-notebook')).toHaveCount(5);
  await expect(janela.locator('.moldura-celular')).toHaveCount(0);
  await expect(janela.locator('.moldura-notebook video')).toHaveCount(1);
  for (const img of await janela.locator('.moldura img').all()) await expect(img).toHaveAttribute('alt', /.+/);
});

test('Terminus: cinco mídias em moldura de tablet, um vídeo, com alt', async ({ page }) => {
  const janela = await abrirComMidia(page, 'terminus');
  await expect(janela.locator('.moldura-tablet')).toHaveCount(5);
  await expect(janela.locator('.moldura-celular, .moldura-notebook, .moldura-foto')).toHaveCount(0);
  await expect(janela.locator('.moldura-tablet video')).toHaveCount(1);
  await expect(janela.locator('.moldura-tablet .moldura-camera').first()).toHaveAttribute('aria-hidden', 'true');
  await expect(janela.locator('.moldura-tablet img').first()).toHaveAttribute('alt', /Tablet travado/);
  const video = janela.locator('.moldura-tablet video');
  await expect(video).toHaveAttribute('aria-label', /Vídeo curto/);
  for (const attr of ['muted', 'loop', 'playsinline', 'controls']) await expect(video).toHaveAttribute(attr, '');
  for (const img of await janela.locator('.moldura img').all()) await expect(img).toHaveAttribute('alt', /.+/);
  await tabletsDeitados(page, 5);
});

test('Terminus: com movimento reduzido, o vídeo fica parado', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const janela = await abrirComMidia(page, 'terminus');
  expect(await janela.locator('.moldura-tablet video').evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
});

test('Check My Load a 1440: celulares lado a lado, em pé', async ({ page }) => {
  const janela = await abrirComMidia(page, 'check-my-load');
  const [a, b] = await janela.locator('.moldura-celular').all();
  const ca = (await a.boundingBox())!;
  const cb = (await b.boundingBox())!;
  expect(Math.abs(ca.y - cb.y)).toBeLessThan(2);
  expect(ca.height).toBeGreaterThan(ca.width * 1.8);
  const nb = (await janela.locator('.moldura-notebook').boundingBox())!;
  expect(nb.width).toBeGreaterThan(nb.height);
});

for (const id of ['pix', 'check-my-load', 'televendas', 'cobranca', 'pigmento-pulse', 'telinha', 'terminus']) {
  test(`${id}: sem rolagem lateral a 1440x900`, async ({ page }) => {
    await abrirComMidia(page, id);
    await semRolagemLateral(page);
  });
}

test.describe('no celular (360x740)', () => {
  test.use({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });

  for (const id of ['pix', 'check-my-load', 'televendas', 'cobranca', 'pigmento-pulse', 'telinha', 'terminus']) {
    test(`${id}: sem rolagem lateral`, async ({ page }) => {
      await abrirComMidia(page, id);
      await semRolagemLateral(page);
    });
  }

  test('Terminus: tablets deitados, sem rolagem lateral', async ({ page }) => {
    await abrirComMidia(page, 'terminus');
    await tabletsDeitados(page, 5);
  });

  test('Check My Load: celulares um embaixo do outro', async ({ page }) => {
    const janela = await abrirComMidia(page, 'check-my-load');
    const caixas = await Promise.all((await janela.locator('.moldura-celular').all()).map(async (m) => (await m.boundingBox())!));
    for (let i = 1; i < caixas.length; i++) expect(caixas[i].y).toBeGreaterThan(caixas[i - 1].y + caixas[i - 1].height - 1);
  });
});

// Nenhum projeto publicado usa 'foto' ainda: abre a janela e troca o conteúdo pelo HTML
// que o site geraria, com mídias que já existem (uma larga, uma alta e um vídeo).
const comFotos: Projeto = {
  id: 'fotos',
  nome: 'Fotos',
  descricao: 'Teste de mídia sem moldura.',
  local: 'mesa',
  ordem: 1,
  privado: false,
  midia: [
    { src: '/midia/pix/pix-lista.png', alt: 'Foto larga', tela: 'foto' },
    { src: '/midia/check-my-load/cml-carga-marcas.png', alt: 'Foto alta', tela: 'foto' },
    { src: '/midia/pix/pix-novo-chegando.mp4', alt: 'Vídeo da placa', tela: 'foto' },
  ],
};

async function abrirComFotos(page: Page) {
  await abrirComMidia(page, 'pix');
  await page.locator('#janela .janela-corpo').evaluate((el, html) => (el.innerHTML = html), montarJanela(comFotos));
  return esperarMidia(page);
}

async function fotosCentradasSemMoldura(page: Page) {
  const janela = page.locator('#janela');
  await expect(janela.locator('.moldura-foto')).toHaveCount(3);
  await expect(janela.locator('.moldura-celular, .moldura-notebook, .moldura-tela, .moldura-base, .moldura-camera')).toHaveCount(0);
  const corpo = (await janela.locator('.janela-midia').boundingBox())!;
  for (const m of await janela.locator('.moldura-foto img, .moldura-foto video').all()) {
    const c = (await m.boundingBox())!;
    // centralizada na área de mídia
    expect(Math.abs(c.x + c.width / 2 - (corpo.x + corpo.width / 2))).toBeLessThan(2);
    const estilo = await m.evaluate((el) => getComputedStyle(el));
    expect(estilo.boxShadow).not.toBe('none');
    expect(parseFloat(estilo.borderTopLeftRadius)).toBeGreaterThan(0);
    // sem distorcer: a proporção da caixa é a da mídia
    const proporcao = await m.evaluate((el) =>
      el instanceof HTMLImageElement ? el.naturalWidth / el.naturalHeight : (el as HTMLVideoElement).videoWidth / (el as HTMLVideoElement).videoHeight,
    );
    expect(Math.abs(c.width / c.height - proporcao)).toBeLessThan(0.03);
  }
  await semRolagemLateral(page);
}

test('foto: sem moldura, centrada, com sombra e sem rolagem a 1440x900', async ({ page }) => {
  await abrirComFotos(page);
  await fotosCentradasSemMoldura(page);
});

test.describe('foto no celular (360x740)', () => {
  test.use({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });

  test('foto: sem moldura, centrada e sem rolagem lateral', async ({ page }) => {
    await abrirComFotos(page);
    await fotosCentradasSemMoldura(page);
  });
});

// Moldura de tablet deitado, testada como a 'foto': troca o conteúdo da janela pelo HTML
// que o site geraria, com mídias que já existem (duas largas e um vídeo).
const comTablet: Projeto = {
  id: 'tablets',
  nome: 'Tablets',
  descricao: 'Teste de moldura de tablet.',
  local: 'mesa',
  ordem: 1,
  privado: false,
  midia: [
    { src: '/midia/pix/pix-lista.png', alt: 'Tela larga', tela: 'tablet' },
    { src: '/midia/pix/pix-vazio.png', alt: 'Outra tela larga', tela: 'tablet' },
    { src: '/midia/pix/pix-novo-chegando.mp4', alt: 'Vídeo no tablet', tela: 'tablet' },
  ],
};

async function abrirComTablet(page: Page) {
  await abrirComMidia(page, 'pix');
  await page.locator('#janela .janela-corpo').evaluate((el, html) => (el.innerHTML = html), montarJanela(comTablet));
  return esperarMidia(page);
}

async function tabletsDeitados(page: Page, total: number) {
  const janela = page.locator('#janela');
  await expect(janela.locator('.moldura-tablet')).toHaveCount(total);
  await expect(janela.locator('.moldura-celular, .moldura-notebook, .moldura-foto, .moldura-base')).toHaveCount(0);
  await expect(janela.locator('.moldura-tablet .moldura-camera')).toHaveCount(total);
  for (const c of await janela.locator('.moldura-tablet .moldura-camera').all()) await expect(c).toHaveAttribute('aria-hidden', 'true');
  for (const t of await janela.locator('.moldura-tablet .moldura-tela').all()) {
    const caixa = (await t.boundingBox())!;
    expect(caixa.width).toBeGreaterThan(caixa.height);
    // borda escura e arredondada
    const estilo = await t.evaluate((el) => getComputedStyle(el));
    expect(parseFloat(estilo.borderTopLeftRadius)).toBeGreaterThan(0);
    // câmera no lado curto da esquerda, centrada na altura e fora da imagem
    const cam = (await t.locator('.moldura-camera').boundingBox())!;
    const midia = (await t.locator('img, video').boundingBox())!;
    expect(cam.x).toBeGreaterThanOrEqual(caixa.x);
    expect(cam.x + cam.width).toBeLessThanOrEqual(midia.x);
    expect(Math.abs(cam.y + cam.height / 2 - (caixa.y + caixa.height / 2))).toBeLessThan(2);
  }
  // sem distorcer: a proporção da caixa é a da mídia
  for (const m of await janela.locator('.moldura-tablet img, .moldura-tablet video').all()) {
    const c = (await m.boundingBox())!;
    const proporcao = await m.evaluate((el) =>
      el instanceof HTMLImageElement ? el.naturalWidth / el.naturalHeight : (el as HTMLVideoElement).videoWidth / (el as HTMLVideoElement).videoHeight,
    );
    expect(Math.abs(c.width / c.height - proporcao)).toBeLessThan(0.03);
  }
  for (const v of await janela.locator('.moldura-tablet video').all()) {
    for (const attr of ['muted', 'loop', 'playsinline', 'controls']) await expect(v).toHaveAttribute(attr, '');
  }
  await semRolagemLateral(page);
}

test('tablet: deitado, câmera à esquerda, sem distorcer e sem rolagem a 1440x900', async ({ page }) => {
  await abrirComTablet(page);
  await tabletsDeitados(page, 3);
});

test.describe('tablet no celular (360x740)', () => {
  test.use({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });

  test('tablet: deitado e sem rolagem lateral', async ({ page }) => {
    await abrirComTablet(page);
    await tabletsDeitados(page, 3);
  });
});

test('Rabisco: notebook e celular em molduras sem rolagem lateral', async ({ page }) => {
  const janela = await abrirComMidia(page, 'rabisco');
  await expect(janela.locator('.moldura')).toHaveCount(8);
  await semRolagemLateral(page);
});

test('Caloricio: notebook, foto e celular sem rolagem lateral', async ({ page }) => {
  const janela = await abrirComMidia(page, 'caloricio');
  await expect(janela.locator('.moldura')).toHaveCount(8);
  await semRolagemLateral(page);
});

test('Simple Super Doc: oito mídias em moldura de notebook, sem rolagem lateral', async ({ page }) => {
  const janela = await abrirComMidia(page, 'simple-super-doc');
  await expect(janela.locator('.moldura-notebook')).toHaveCount(8);
  await semRolagemLateral(page);
});
