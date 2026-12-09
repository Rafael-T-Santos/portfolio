import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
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

function arquivos(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? arquivos(join(dir, e.name)) : [join(dir, e.name)],
  );
}

const CHUNKS_DE_METADADOS = ['eXIf', 'tEXt', 'iTXt', 'zTXt'];

for (const arquivo of arquivos(join(process.cwd(), 'public', 'midia'))) {
  if (/\.png$/i.test(arquivo)) {
    test(`${arquivo.split(/[\/]/).pop()} não tem metadados (eXIf/tEXt/iTXt/zTXt)`, () => {
      const b = readFileSync(arquivo);
      const achados: string[] = [];
      for (let o = 8; o < b.length; o += 12 + b.readUInt32BE(o)) {
        const tipo = b.toString('latin1', o + 4, o + 8);
        if (CHUNKS_DE_METADADOS.includes(tipo)) achados.push(tipo);
      }
      expect(achados).toEqual([]);
    });
  } else if (/\.jpe?g$/i.test(arquivo)) {
    test(`${arquivo.split(/[\/]/).pop()} não tem EXIF`, () => {
      const b = readFileSync(arquivo);
      expect(b.includes(Buffer.from('Exif\0\0', 'latin1'))).toBe(false);
    });
  }
}
