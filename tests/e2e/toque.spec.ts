import { expect, test } from '@playwright/test';

for (const tela of [
  { width: 820, height: 1180 },
  { width: 360, height: 740 },
]) {
  test.describe(`toque ${tela.width}x${tela.height}`, () => {
    test.use({ viewport: tela, hasTouch: true, isMobile: true });

    test('nomes dos objetos visíveis e alvos de pelo menos 44px', async ({ page }) => {
      await page.goto('/');
      for (const nome of await page.locator('#mesa a.obj .nome').all()) {
        await expect(nome).toHaveCSS('opacity', '1');
      }
      await page.locator('#gaveta summary').click();
      for (const link of await page.locator('#gaveta [data-projeto]').all()) {
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
      }
      await page.locator('#gaveta [data-projeto]').first().click();
      await expect(page.locator('#janela')).toBeVisible();
      // offset* ignora a animação de entrada da janela
      const x = await page.locator('#janela .janela-x').evaluate((el: HTMLElement) => [el.offsetWidth, el.offsetHeight]);
      expect(x[0]).toBeGreaterThanOrEqual(44);
      expect(x[1]).toBeGreaterThanOrEqual(44);
      const voltar = page.locator('#janela .janela-voltar');
      if (await voltar.count()) {
        expect(await voltar.first().evaluate((el: HTMLElement) => el.offsetHeight)).toBeGreaterThanOrEqual(44);
      }
    });
  });
}

test.describe('mouse 1440x900', () => {
  test('nomes só aparecem no hover', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#mesa a.obj .nome').first()).toHaveCSS('opacity', '0');
  });
});
