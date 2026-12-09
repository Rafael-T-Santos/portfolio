import { describe, expect, test } from 'vitest';
import { carregarProjetos, porLocal, validar } from '../src/lib/projetos';

const exemplo = {
  id: 'exemplo',
  nome: 'Exemplo',
  descricao: 'Um projeto de exemplo.',
  local: 'mesa',
  ordem: 1,
  privado: false,
  midia: [],
};

test('quantidades por local', () => {
  expect(porLocal('mesa')).toHaveLength(6);
  expect(porLocal('gaveta')).toHaveLength(7);
  expect(porLocal('experimentos')).toHaveLength(1);
});

test('ids na ordem de cada local', () => {
  expect(carregarProjetos().map((p) => p.id)).toEqual([
    'api-murder', 'rabisco', 'telinha', 'terminus', 'pix', 'caloricio',
    'simple-super-doc', 'food-secreto', 'check-my-load', 'televendas', 'cobranca',
    'catalogo-pessoal', 'pigmento-pulse',
    'caloricio-no-jogo',
  ]);
});

test('privado não pode ter link de código', () => {
  expect(() => validar({ ...exemplo, privado: true, codigo: 'https://github.com/x/y' })).toThrow(/codigo/);
});

test('crédito do Pigmento', () => {
  expect(carregarProjetos().find((p) => p.id === 'pigmento-pulse')!.credito).toContain('Felipe de Oliveira Silva');
});

test('projetos da empresa são privados e sem código', () => {
  const empresa = ['pix', 'check-my-load', 'televendas', 'cobranca', 'pigmento-pulse'];
  for (const p of carregarProjetos().filter((p) => empresa.includes(p.id))) {
    expect(p.privado, p.id).toBe(true);
    expect(p.codigo, p.id).toBeUndefined();
  }
});

test('toda mídia diz em que tela aparece', () => {
  for (const p of carregarProjetos()) {
    for (const m of p.midia) expect(['celular', 'notebook', 'tablet', 'foto'], `${p.id} ${m.src}`).toContain(m.tela);
  }
});

test('mídia do Pix é de notebook; do Check My Load, celular e um notebook', () => {
  const telas = (id: string) => carregarProjetos().find((p) => p.id === id)!.midia.map((m) => m.tela);
  expect(telas('pix')).toEqual(['notebook', 'notebook', 'notebook', 'notebook']);
  expect(telas('check-my-load').filter((t) => t === 'celular')).toHaveLength(4);
  expect(telas('check-my-load').filter((t) => t === 'notebook')).toHaveLength(1);
});

describe('validar', () => {
  test('aceita um projeto correto', () => {
    expect(validar(exemplo)).toEqual(exemplo);
  });

  test.each([
    ['nome', ''],
    ['descricao', undefined],
    ['local', 'sotao'],
    ['ordem', '1'],
    ['privado', 'sim'],
    ['midia', undefined],
    ['midia', [{ src: '/midia/x.png', tela: 'celular' }]],
    ['testar', 'javascript:alert(1)'],
    ['codigo', ''],
    ['credito', 3],
  ])('erro cita o id e o campo %s (%j)', (campo, valor) => {
    expect(() => validar({ ...exemplo, [campo]: valor })).toThrow(new RegExp(`exemplo.*${campo}`));
  });

  test.each([undefined, 'celulares', '', 'Foto', 'Tablet'])('mídia sem tela válida (%j): erro cita o id e "tela"', (tela) => {
    const midia = [{ src: '/midia/x.png', alt: 'Tela', tela }];
    expect(() => validar({ ...exemplo, midia })).toThrow(/exemplo.*midia\[0\]\.tela/);
  });

  test('aceita mídia "foto" (sem moldura)', () => {
    const midia = [{ src: '/midia/x.png', alt: 'Foto da placa', tela: 'foto' }];
    expect(validar({ ...exemplo, midia }).midia).toEqual(midia);
  });

  test('aceita mídia "tablet" (deitado)', () => {
    const midia = [
      { src: '/midia/x.png', alt: 'Tela do tablet', tela: 'tablet' },
      { src: '/midia/y.mp4', alt: 'Vídeo do tablet', tela: 'tablet' },
    ];
    expect(validar({ ...exemplo, midia }).midia).toEqual(midia);
  });

  test('aceita mídia de celular e de notebook', () => {
    const midia = [
      { src: '/midia/x.png', alt: 'Tela', tela: 'celular' },
      { src: '/midia/y.mp4', alt: 'Vídeo', tela: 'notebook' },
    ];
    expect(validar({ ...exemplo, midia }).midia).toEqual(midia);
  });
});

// Decisão do dono: o site não cita o cliente nem a marca do tablet do Terminus.
const MARCAS = /wiz|pearson/i;
const textosDoProjeto = (p: { nome: string; descricao: string; credito?: string; midia: { alt: string }[] }) => [
  p.nome,
  p.descricao,
  p.credito ?? '',
  ...p.midia.map((m) => m.alt),
];

test('nenhum texto de projeto cita marca de cliente (nome, descrição, crédito, alt)', () => {
  for (const p of carregarProjetos()) {
    for (const t of textosDoProjeto(p)) expect(t, p.id).not.toMatch(MARCAS);
  }
});

test('a busca de marca pega maiúsculas e o alt', () => {
  const p = { ...exemplo, midia: [{ src: '/midia/x.png', alt: 'Tela do WIZ.tab', tela: 'tablet' as const }] };
  expect(textosDoProjeto(p).some((t) => MARCAS.test(t))).toBe(true);
  expect(textosDoProjeto({ ...exemplo, descricao: 'Feito para a Pearson' }).some((t) => MARCAS.test(t))).toBe(true);
});

test('Terminus: cinco mídias de tablet, começando pelo tablet travado', () => {
  const t = carregarProjetos().find((p) => p.id === 'terminus')!;
  expect(t.midia.map((m) => m.tela)).toEqual(Array(5).fill('tablet'));
  expect(t.midia.map((m) => m.src.split('/').pop())).toEqual([
    'terminus-04-tablet-travado.png',
    'terminus-clipe-painel-entrar.mp4',
    'terminus-03-painel-administrador.png',
    'terminus-01-configuracao-inicial.png',
    'terminus-02-depuracao-usb.png',
  ]);
});
