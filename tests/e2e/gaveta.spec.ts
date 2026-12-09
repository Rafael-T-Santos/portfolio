import { expect, test } from '@playwright/test';

const gaveta = '#gaveta';

test('fechada ao carregar', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator(gaveta)).not.toHaveAttribute('open');
  await expect(page.locator(`${gaveta} summary`)).toBeVisible();
  await expect(page.locator(`${gaveta} [data-projeto="simple-super-doc"]`)).toBeHidden();
});

test('ao abrir, 5 projetos e sem a seção "Experimentos" (vazia)', async ({ page }) => {
  await page.goto('/');
  await page.locator(`${gaveta} summary`).click();
  const projetos = page.getByRole('region', { name: 'Mais projetos' }).getByRole('link');
  const experimentos = page.getByRole('region', { name: 'Experimentos' }).getByRole('link');
  await expect(projetos).toHaveCount(5);
  await expect(experimentos).toHaveCount(0);
  for (const link of [...(await projetos.all()), ...(await experimentos.all())]) {
    const id = await link.getAttribute('data-projeto');
    await expect(link).toHaveAttribute('href', `#${id}`);
    await expect(link).toHaveAttribute('aria-label', /.+/);
    // cabe na tela de 1440x900, sem rolar
    await expect(link).toBeInViewport({ ratio: 1 });
  }
});

test('clicar em simple-super-doc abre a janela e a gaveta continua aberta', async ({ page }) => {
  await page.goto('/');
  await page.locator(`${gaveta} summary`).click();
  await page.locator('[data-projeto="simple-super-doc"]').click();
  await expect(page.locator('#janela')).toContainText('simple-super-doc');
  await page.keyboard.press('Escape');
  await expect(page.locator('#janela')).toBeHidden();
  await expect(page.locator(gaveta)).toHaveAttribute('open');
  await expect(page.locator('[data-projeto="simple-super-doc"]')).toBeFocused();
});

test('só com teclado: Tab até o puxador, Enter abre, Tab e Enter abrem o projeto', async ({ page }) => {
  await page.goto('/');
  const puxador = page.locator(`${gaveta} summary`);
  for (let i = 0; i < 10 && !(await puxador.evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press('Tab');
  }
  await expect(puxador).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator(gaveta)).toHaveAttribute('open');
  await page.keyboard.press('Tab');
  await expect(page.locator(`${gaveta} [data-projeto]`).first()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#janela')).toContainText('simple-super-doc');
});

test('o puxador fica sob o tampo', async ({ page }) => {
  await page.goto('/');
  const caixa = (await page.locator(`${gaveta} summary`).boundingBox())!;
  // a 1440x900 o viewBox 1600x1000 usa escala 0,9; o tampo termina em y=800
  expect(caixa.y).toBeGreaterThanOrEqual(800 * 0.9 - 1);
  expect(caixa.y).toBeLessThan(820 * 0.9);
  expect(Math.abs(caixa.x + caixa.width / 2 - 720)).toBeLessThan(10);
});

test('link direto para projeto da gaveta fechada: Esc abre a gaveta e foca o link', async ({ page }) => {
  await page.goto('/#simple-super-doc');
  await expect(page.locator('#janela')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#janela')).toBeHidden();
  await expect(page.locator(gaveta)).toHaveAttribute('open');
  await expect(page.locator('[data-projeto="simple-super-doc"]')).toBeFocused();
});
