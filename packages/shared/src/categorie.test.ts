import { describe, expect, it } from 'vitest';
import { spostaCategoria } from './categorie';

const elenco = [
  { id: 'a', ordine: 0 },
  { id: 'b', ordine: 1 },
  { id: 'c', ordine: 2 },
];

describe('spostaCategoria', () => {
  it('scambia con la categoria vicina', () => {
    expect(spostaCategoria(elenco, 'b', -1)).toEqual([
      { id: 'b', ordine: 0 },
      { id: 'a', ordine: 1 },
    ]);
    expect(spostaCategoria(elenco, 'b', 1)).toEqual([
      { id: 'c', ordine: 1 },
      { id: 'b', ordine: 2 },
    ]);
  });

  it('non fa nulla oltre i bordi o con un id sconosciuto', () => {
    expect(spostaCategoria(elenco, 'a', -1)).toEqual([]);
    expect(spostaCategoria(elenco, 'c', 1)).toEqual([]);
    expect(spostaCategoria(elenco, 'z', 1)).toEqual([]);
  });

  it('corregge anche i numeri d’ordine ripetuti', () => {
    const ripetuti = elenco.map((categoria) => ({ ...categoria, ordine: 5 }));
    expect(spostaCategoria(ripetuti, 'c', -1)).toEqual([
      { id: 'a', ordine: 0 },
      { id: 'c', ordine: 1 },
      { id: 'b', ordine: 2 },
    ]);
  });
});
