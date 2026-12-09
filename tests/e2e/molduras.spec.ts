import { expect, test, type Page } from '@playwright/test';

// Abre a janela pelo hash e espera toda a mídia carregar (as imagens são lazy).
async function abrirComMidia(page: Page, id: string) {
  await page.goto(`/#${id}`);
  const janela = page.locator('#janela');
  await expect(janela).toBeVisible();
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

test('Pigmento Pulse: cinco mídias em moldura de notebook, com alt', async ({ page }) => {
  const janela = await abrirComMidia(page, 'pigmento-pulse');
  await expect(janela.locator('.moldura-notebook')).toHaveCount(5);
  await expect(janela.locator('.moldura-celular')).toHaveCount(0);
  await expect(janela.locator('.moldura-notebook video')).toHaveCount(1);
  for (const img of await janela.locator('.moldura img').all()) await expect(img).toHaveAttribute('alt', /.+/);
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

for (const id of ['pix', 'check-my-load', 'televendas', 'cobranca', 'pigmento-pulse']) {
  test(`${id}: sem rolagem lateral a 1440x900`, async ({ page }) => {
    await abrirComMidia(page, id);
    await semRolagemLateral(page);
  });
}

test.describe('no celular (360x740)', () => {
  test.use({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });

  for (const id of ['pix', 'check-my-load', 'televendas', 'cobranca', 'pigmento-pulse']) {
    test(`${id}: sem rolagem lateral`, async ({ page }) => {
      await abrirComMidia(page, id);
      await semRolagemLateral(page);
    });
  }

  test('Check My Load: celulares um embaixo do outro', async ({ page }) => {
    const janela = await abrirComMidia(page, 'check-my-load');
    const caixas = await Promise.all((await janela.locator('.moldura-celular').all()).map(async (m) => (await m.boundingBox())!));
    for (let i = 1; i < caixas.length; i++) expect(caixas[i].y).toBeGreaterThan(caixas[i - 1].y + caixas[i - 1].height - 1);
  });
});
