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
  expect(porLocal('experimentos')).toHaveLength(2);
});

test('ids na ordem de cada local', () => {
  expect(carregarProjetos().map((p) => p.id)).toEqual([
    'api-murder', 'rabisco', 'telinha', 'terminus', 'pix', 'caloricio',
    'simple-super-doc', 'food-secreto', 'check-my-load', 'televendas', 'cobranca',
    'catalogo-pessoal', 'pigmento-pulse',
    'caloricio-no-jogo', 'youtube-android-auto',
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
    ['midia', [{ src: '/midia/x.png' }]],
    ['testar', 'javascript:alert(1)'],
    ['codigo', ''],
    ['credito', 3],
  ])('erro cita o id e o campo %s (%j)', (campo, valor) => {
    expect(() => validar({ ...exemplo, [campo]: valor })).toThrow(new RegExp(`exemplo.*${campo}`));
  });
});
