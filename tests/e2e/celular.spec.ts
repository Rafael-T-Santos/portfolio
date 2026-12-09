import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });

const LARGURA = 360;
const ALTURA = 740;

async function semRolagemHorizontal(page: Page) {
  const { rolagem, tela } = await page.evaluate(() => ({
    rolagem: document.documentElement.scrollWidth,
    tela: window.innerWidth,
  }));
  expect(rolagem).toBeLessThanOrEqual(tela);
}

async function caixasDosObjetos(page: Page) {
  const objetos = page.locator('#mesa a.obj');
  await expect(objetos).toHaveCount(6);
  const caixas = [];
  for (const obj of await objetos.all()) caixas.push((await obj.boundingBox())!);
  return caixas;
}

test('sem rolagem horizontal, com a gaveta fechada e aberta', async ({ page }) => {
  await page.goto('/');
  await semRolagemHorizontal(page);
  await page.locator('#gaveta summary').click();
  await expect(page.locator('#gaveta')).toHaveAttribute('open');
  await semRolagemHorizontal(page);
});

test('a mesa fica em pé: os 6 objetos um abaixo do outro, dentro da largura', async ({ page }) => {
  await page.goto('/');
  const caixas = await caixasDosObjetos(page);
  caixas.forEach((c, i) => {
    expect(c.x).toBeGreaterThanOrEqual(0);
    expect(c.x + c.width).toBeLessThanOrEqual(LARGURA);
    if (i > 0) {
      const anterior = caixas[i - 1];
      expect(c.y).toBeGreaterThan(anterior.y);
      // um abaixo do outro, sem se sobrepor
      expect(c.y).toBeGreaterThanOrEqual(anterior.y + anterior.height - 1);
    }
  });
});

test('cada objeto mostra o nome sem hover e tem alvo de ao menos 44px', async ({ page }) => {
  await page.goto('/');
  for (const obj of await page.locator('#mesa a.obj').all()) {
    const caixa = (await obj.boundingBox())!;
    expect(caixa.width).toBeGreaterThanOrEqual(44);
    expect(caixa.height).toBeGreaterThanOrEqual(44);
    const nome = obj.locator('.nome');
    expect(await nome.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    // letra legível no celular
    const texto = (await nome.locator('text').boundingBox())!;
    expect(texto.height).toBeGreaterThanOrEqual(14);
  }
});

test('a gaveta vem depois dos objetos, presa na mesa, com alvos de 44px', async ({ page }) => {
  await page.goto('/');
  const caixas = await caixasDosObjetos(page);
  const ultimo = caixas[caixas.length - 1];
  const puxador = (await page.locator('#gaveta summary').boundingBox())!;
  expect(puxador.y).toBeGreaterThanOrEqual(ultimo.y + ultimo.height);
  expect(puxador.height).toBeGreaterThanOrEqual(44);
  // o puxador está na frente da mesa desenhada, não solto abaixo dela
  const mesa = (await page.locator('#mesa svg').boundingBox())!;
  expect(puxador.y + puxador.height).toBeLessThanOrEqual(mesa.y + mesa.height);

  await page.locator('#gaveta summary').click();
  const links = page.locator('#gaveta [data-projeto]');
  await expect(links).toHaveCount(8);
  for (const link of await links.all()) {
    const c = (await link.boundingBox())!;
    expect(c.height).toBeGreaterThanOrEqual(44);
    expect(c.width).toBeGreaterThanOrEqual(44);
    expect(c.x + c.width).toBeLessThanOrEqual(LARGURA);
  }
});

test('tocar num objeto abre a janela, que cabe na tela e rola', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-projeto="rabisco"]').tap();
  const janela = page.locator('#janela');
  await expect(janela).toContainText('Rabisco sem Fio');
  const c = (await janela.boundingBox())!;
  expect(c.x).toBeGreaterThanOrEqual(0);
  expect(c.y).toBeGreaterThanOrEqual(0);
  expect(c.x + c.width).toBeLessThanOrEqual(LARGURA);
  expect(c.y + c.height).toBeLessThanOrEqual(ALTURA);
  const papel = janela.locator('.janela-papel');
  // com conteúdo maior que a tela, o papel rola por dentro
  const rolou = await papel.evaluate((el) => {
    el.querySelector('.janela-corpo')!.append(Object.assign(document.createElement('div'), { style: 'height:2000px' }));
    el.scrollTop = 500;
    return el.scrollTop;
  });
  expect(rolou).toBeGreaterThan(0);
  const depois = (await janela.boundingBox())!;
  expect(depois.y + depois.height).toBeLessThanOrEqual(ALTURA);
  await semRolagemHorizontal(page);
});

test('parece uma mesa: o desenho em pé aparece e o de tela larga some', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#mesa .cenario-alto')).toBeVisible();
  await expect(page.locator('#mesa .cenario-largo')).toBeHidden();
});

test('com movimento reduzido, nada anima', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const peca = page.locator('#mesa a.obj .peca').first();
  expect(await peca.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0s');
  for (const v of await page.locator('#mesa .vapor').all()) {
    expect(await v.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  }
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('a mesa em pé aparece, com os objetos em coluna', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#mesa .cenario-alto')).toBeVisible();
    const caixas = await caixasDosObjetos(page);
    for (let i = 1; i < caixas.length; i++) expect(caixas[i].y).toBeGreaterThan(caixas[i - 1].y);
    await semRolagemHorizontal(page);
  });
});

test.describe('tela larga não muda', () => {
  test.use({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false });
  test('desenho largo visível e o em pé escondido', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#mesa .cenario-largo')).toBeVisible();
    await expect(page.locator('#mesa .cenario-alto')).toBeHidden();
    expect(await page.locator('#mesa a.obj').first().evaluate((el) => getComputedStyle(el).transform)).toBe('none');
  });
});
