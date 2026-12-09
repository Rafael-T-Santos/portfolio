import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { carregarProjetos } from '../src/lib/projetos';

const MAX = 3 * 1024 * 1024;

for (const p of carregarProjetos()) {
  for (const m of p.midia) {
    test(`${p.id}: ${m.src} existe, tem alt e até 3 MB`, () => {
      expect(m.src.startsWith('/midia/')).toBe(true);
      expect(m.src).toMatch(/\.(png|jpe?g|webp|gif|mp4)$/i);
      expect(m.alt.trim()).not.toBe('');
      const arquivo = join(process.cwd(), 'public', m.src);
      expect(existsSync(arquivo)).toBe(true);
      expect(statSync(arquivo).size).toBeLessThanOrEqual(MAX);
    });
  }
}

test('todo projeto tem a lista de mídia (mesmo vazia)', () => {
  for (const p of carregarProjetos()) expect(Array.isArray(p.midia)).toBe(true);
});
