import type { Categoria } from './schemi';

const voci: [id: string, nome: string, colore: string][] = [
  ['spesa-alimentare', 'Spesa alimentare', '#2e7d32'],
  ['casa', 'Casa', '#6d4c41'],
  ['bollette', 'Bollette', '#f9a825'],
  ['ristoranti-bar', 'Ristoranti e bar', '#e64a19'],
  ['trasporti', 'Trasporti', '#1565c0'],
  ['salute', 'Salute', '#c62828'],
  ['tempo-libero', 'Tempo libero', '#6a1b9a'],
  ['viaggi', 'Viaggi', '#00838f'],
  ['abbigliamento', 'Abbigliamento', '#d81b60'],
  ['regali', 'Regali', '#9e9d24'],
  ['altro', 'Altro', '#757575'],
];

/** Categorie di partenza di una nuova famiglia; poi si gestiscono dalla web app. */
export const CATEGORIE_INIZIALI: readonly Categoria[] = voci.map(([id, nome, colore], ordine) => ({
  id,
  nome,
  colore,
  ordine,
  attiva: true,
}));

/**
 * Sposta una categoria di un posto. Riceve l'elenco già ordinato e restituisce
 * solo le categorie a cui va cambiato `ordine`, rinumerando da zero.
 */
export function spostaCategoria(
  categorie: readonly Pick<Categoria, 'id' | 'ordine'>[],
  id: string,
  passo: -1 | 1,
): Pick<Categoria, 'id' | 'ordine'>[] {
  const nuove = [...categorie];
  const da = nuove.findIndex((categoria) => categoria.id === id);
  const spostata = nuove[da];
  const altra = nuove[da + passo];
  if (!spostata || !altra) return [];
  nuove[da] = altra;
  nuove[da + passo] = spostata;
  return nuove.flatMap((categoria, ordine) =>
    categoria.ordine === ordine ? [] : [{ id: categoria.id, ordine }],
  );
}
