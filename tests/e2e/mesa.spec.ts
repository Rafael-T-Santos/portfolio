import { expect, test } from '@playwright/test';

const janela = '#janela';

test('6 objetos na mesa', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#mesa [data-projeto]')).toHaveCount(6);
  for (const id of ['api-murder', 'rabisco', 'telinha', 'terminus', 'pix', 'caloricio']) {
    const gatilho = page.locator(`#mesa a[data-projeto="${id}"]`);
    await expect(gatilho).toHaveAttribute('href', `#${id}`);
    await expect(gatilho).toHaveAttribute('aria-label', /.+/);
  }
});

test('clicar no Rabisco abre a janela e Escape fecha', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-projeto="rabisco"]').click();
  await expect(page.locator(janela)).toBeVisible();
  await expect(page.locator(janela)).toContainText('Rabisco sem Fio');
  await expect(page.locator(janela)).toContainText('Código privado');
  await expect(page.locator(`${janela} a`, { hasText: 'Testar' })).toHaveAttribute('href', 'https://rabisco.rafaeltoshiba.com.br');
  await page.keyboard.press('Escape');
  await expect(page.locator(janela)).toBeHidden();
  await expect(page).not.toHaveURL(/#rabisco/);
});

test('Pix mostra "Projeto privado" e nenhum "Ver código"', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-projeto="pix"]').click();
  await expect(page.locator(janela)).toContainText('Projeto privado');
  await expect(page.locator(janela).getByText('Ver código')).toHaveCount(0);
  await expect(page.locator(janela).getByText('Testar')).toHaveCount(0);
});

test('Caloricio (público) mostra Testar e Ver código', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-projeto="caloricio"]').click();
  await expect(page.locator(janela).getByRole('link', { name: 'Ver código' })).toBeVisible();
  await expect(page.locator(janela).getByRole('link', { name: 'Testar' })).toBeVisible();
  await expect(page.locator(janela)).not.toContainText('privado');
});

test('voltar do navegador fecha a janela e continua no site', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-projeto="telinha"]').click();
  await expect(page.locator(janela)).toBeVisible();
  await page.goBack();
  await expect(page.locator(janela)).toBeHidden();
  await expect(page.locator('#mesa')).toBeVisible();
  expect(new URL(page.url()).origin).toBe('http://localhost:4321');
});

test('botão "voltar para a mesa" fecha', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-projeto="terminus"]').click();
  await page.getByRole('button', { name: /voltar para a mesa/ }).click();
  await expect(page.locator(janela)).toBeHidden();
});

test('link direto para um projeto abre a janela', async ({ page }) => {
  await page.goto('/#caloricio');
  await expect(page.locator(janela)).toContainText('Caloricio');
  await page.keyboard.press('Escape');
  await expect(page.locator(janela)).toBeHidden();
  await expect(page).not.toHaveURL(/#caloricio/);
});

test('/#nao-existe mostra a mesa, sem janela e sem erro', async ({ page }) => {
  const erros: string[] = [];
  page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  page.on('pageerror', (e) => erros.push(e.message));
  await page.goto('/#nao-existe');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('#mesa')).toBeVisible();
  await expect(page.locator(janela)).toBeHidden();
  expect(erros).toEqual([]);
});

test('projeto sem mídia abre sem <img>', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-projeto="api-murder"]').click();
  await expect(page.locator(janela)).toBeVisible();
  await expect(page.locator(`${janela} img`)).toHaveCount(0);
});

test('nenhuma requisição para /midia/ antes de abrir', async ({ page }) => {
  const midia: string[] = [];
  page.on('request', (r) => r.url().includes('/midia/') && midia.push(r.url()));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(midia).toEqual([]);
});

test('teclado: Tab chega no objeto e Enter abre', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-projeto="api-murder"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator(janela)).toContainText('API Murder');
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('a mesa aparece', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#mesa')).toBeVisible();
    await expect(page.locator('#mesa [data-projeto]')).toHaveCount(6);
  });
});
