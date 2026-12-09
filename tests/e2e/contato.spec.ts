import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const contato = JSON.parse(readFileSync('src/data/contato.json', 'utf8'));

const gatilho = (page: Page) => page.getByRole('button', { name: 'Quem sou' });
const papel = (page: Page) => page.locator('#quem-sou');

async function conferirContatos(page: Page) {
  await expect(papel(page)).toBeVisible();
  await expect(papel(page).getByRole('heading', { name: 'Quem sou' })).toBeVisible();
  await expect(papel(page).locator('a[href^="mailto:"]')).toHaveAttribute('href', 'mailto:contato@rafaeltoshiba.com.br');
  await expect(papel(page).getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', contato.linkedin);
}

/** o botão fica inteiro na tela, tem 44px e não cobre nenhum objeto */
async function conferirAlvo(page: Page) {
  const c = (await gatilho(page).boundingBox())!;
  expect(c.width).toBeGreaterThanOrEqual(44);
  expect(c.height).toBeGreaterThanOrEqual(44);
  expect(c.x).toBeGreaterThanOrEqual(0);
  expect(c.x + c.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  for (const obj of await page.locator('#mesa a.obj .peca').all()) {
    const o = (await obj.boundingBox())!;
    const cobre = c.x < o.x + o.width && o.x < c.x + c.width && c.y < o.y + o.height && o.y < c.y + c.height;
    expect(cobre).toBe(false);
  }
}

test('o contato.json tem o e-mail e o LinkedIn certos', () => {
  expect(contato).toEqual({
    email: 'contato@rafaeltoshiba.com.br',
    linkedin: 'https://www.linkedin.com/in/rafael-t-santos/',
  });
});

test('fechado ao carregar; o papelzinho abre "Quem sou" com os contatos', async ({ page }) => {
  await page.goto('/');
  await expect(papel(page)).toBeHidden();
  await expect(gatilho(page)).toContainText('Quem sou');
  await gatilho(page).click();
  await conferirContatos(page);
});

test('teclado: Enter abre, Escape fecha e o foco volta', async ({ page }) => {
  await page.goto('/');
  await gatilho(page).focus();
  await page.keyboard.press('Enter');
  await expect(papel(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(papel(page)).toBeHidden();
  await expect(gatilho(page)).toBeFocused();
});

test('o botão fechar fecha, e a janela de projeto continua funcionando', async ({ page }) => {
  await page.goto('/');
  await gatilho(page).click();
  await papel(page).getByRole('button', { name: 'Fechar' }).click();
  await expect(papel(page)).toBeHidden();
  await expect(page.locator('#mesa [data-projeto]')).toHaveCount(6);
  await page.locator('[data-projeto="rabisco"]').click();
  await expect(page.locator('#janela')).toContainText('Rabisco sem Fio');
});

for (const [width, height] of [[1440, 900], [700, 900], [800, 1200]]) {
  test(`alvo sobre a mesa larga em ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await conferirAlvo(page);
  });
}

for (const width of [360, 699]) {
  test.describe(`celular ${width}px`, () => {
    test.use({ viewport: { width, height: 740 }, isMobile: true, hasTouch: true });
    test('alvo na mesa em pé abre ao toque', async ({ page }) => {
      await page.goto('/');
      await conferirAlvo(page);
      await gatilho(page).tap();
      await conferirContatos(page);
      const c = (await papel(page).boundingBox())!;
      expect(c.x).toBeGreaterThanOrEqual(0);
      expect(c.x + c.width).toBeLessThanOrEqual(width);
      expect(c.y + c.height).toBeLessThanOrEqual(740);
    });
  });
}

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('o papelzinho abre mesmo assim', async ({ page }) => {
    await page.goto('/');
    await gatilho(page).click();
    await conferirContatos(page);
  });
});

test('o cabeçalho não fala só de mouse', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.cabecalho p')).not.toContainText(/mouse|Tab|clique/);
});
