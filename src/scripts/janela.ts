// A janela do projeto segue o location.hash: "#rabisco" abre, sem hash fecha.
// Assim o botão "voltar" do navegador fecha a janela em vez de sair do site.
import { iniciarVideos, montarJanela } from '../lib/janela-conteudo';
import type { Projeto } from '../lib/projetos';

const dialogo = document.getElementById('janela') as HTMLDialogElement;
const corpo = dialogo.querySelector('.janela-corpo') as HTMLElement;
const lista: Projeto[] = JSON.parse(document.getElementById('dados-projetos')!.textContent || '[]');
const projetos = new Map(lista.map((p) => [p.id, p]));

// true quando a janela abriu por um clique (o hash criou uma entrada no histórico)
let noHistorico = false;
let aberto: string | null = null;

const idDoHash = () => {
  try {
    return decodeURIComponent(location.hash.slice(1));
  } catch {
    return '';
  }
};

export function abrir(id: string): void {
  const p = projetos.get(id);
  if (!p) return;
  aberto = id;
  corpo.innerHTML = montarJanela(p);
  corpo.scrollTop = 0;
  if (!dialogo.open) dialogo.showModal();
  iniciarVideos(corpo, matchMedia('(prefers-reduced-motion: reduce)').matches);
}

export function fechar(): void {
  if (dialogo.open) dialogo.close();
}

dialogo.addEventListener('close', () => {
  corpo.innerHTML = ''; // para vídeos e libera a mídia
  const id = aberto;
  aberto = null;
  if (id) {
    const alvo = document.querySelector<HTMLElement | SVGElement>(`[data-projeto="${CSS.escape(id)}"]`);
    // link da gaveta fechada (abriu por link direto): abre a gaveta, senão o foco não pega
    const gaveta = alvo?.closest('details');
    if (gaveta && !gaveta.open) gaveta.open = true;
    alvo?.focus();
  }
  // fechou por Escape ou botão: tira o hash do endereço
  if (projetos.has(idDoHash())) {
    if (noHistorico) history.back();
    else history.replaceState(null, '', location.pathname + location.search);
  }
  noHistorico = false;
});

dialogo.addEventListener('click', (e) => {
  const alvo = e.target as Element;
  if (alvo === dialogo || alvo.closest('[data-fechar]')) fechar();
});

function seguirHash(porNavegacao: boolean) {
  const id = idDoHash();
  if (projetos.has(id)) {
    if (porNavegacao) noHistorico = true;
    abrir(id);
  } else if (dialogo.open) {
    noHistorico = false;
    fechar();
  }
}

window.addEventListener('hashchange', () => seguirHash(true));
seguirHash(false);
