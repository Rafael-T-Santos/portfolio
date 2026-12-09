const LOCAIS = ['mesa', 'gaveta', 'experimentos'] as const;

export type Local = (typeof LOCAIS)[number];

/**
 * Como a mídia aparece na janela: dentro de uma moldura de celular, de notebook ou de
 * tablet deitado, ou 'foto', sem moldura, para fotos (ou renders) do próprio aparelho.
 */
const TELAS = ['celular', 'notebook', 'tablet', 'foto'] as const;

export type Tela = (typeof TELAS)[number];

export interface Midia {
  src: string;
  alt: string;
  tela: Tela;
}

export interface Projeto {
  id: string;
  nome: string;
  descricao: string;
  local: Local;
  ordem: number;
  privado: boolean;
  midia: Midia[];
  testar?: string;
  codigo?: string;
  credito?: string;
}

const texto = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';
const link = (v: unknown) => texto(v) && v.startsWith('https://');

export function validar(p: unknown): Projeto {
  const d = (p ?? {}) as Record<string, any>;
  const exigir = (ok: boolean, campo: string) => {
    if (!ok) throw new Error(`Projeto "${d.id}": campo "${campo}" inválido`);
  };

  for (const campo of ['id', 'nome', 'descricao']) exigir(texto(d[campo]), campo);
  exigir(LOCAIS.includes(d.local), 'local');
  exigir(Number.isInteger(d.ordem), 'ordem');
  exigir(typeof d.privado === 'boolean', 'privado');
  exigir(Array.isArray(d.midia) && d.midia.every((m) => texto(m?.src) && texto(m?.alt)), 'midia');
  d.midia.forEach((m: Record<string, unknown>, i: number) => exigir(TELAS.includes(m.tela as Tela), `midia[${i}].tela`));
  for (const campo of ['testar', 'codigo']) exigir(d[campo] === undefined || link(d[campo]), campo);
  exigir(d.credito === undefined || texto(d.credito), 'credito');
  // privado = o código não é público, então não pode haver link para ele
  exigir(!d.privado || d.codigo === undefined, 'codigo');

  return d as Projeto;
}

const arquivos = import.meta.glob('../data/projetos/*.json', { eager: true, import: 'default' });

export function carregarProjetos(): Projeto[] {
  return Object.values(arquivos)
    .map(validar)
    .sort((a, b) => LOCAIS.indexOf(a.local) - LOCAIS.indexOf(b.local) || a.ordem - b.ordem);
}

export function porLocal(l: Local): Projeto[] {
  return carregarProjetos().filter((p) => p.local === l);
}
