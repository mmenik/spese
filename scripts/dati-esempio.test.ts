import { CATEGORIE_INIZIALI, dataSchema, datiPareggioSchema, datiSpesaSchema } from '@spese/shared';
import { describe, expect, it } from 'vitest';
import { datiDiEsempio } from './dati-esempio';

describe('datiDiEsempio', () => {
  // L'inizio di marzo attraversa febbraio bisestile e il cambio d'anno.
  const oggi = '2028-03-01';
  const { spese, pareggi } = datiDiEsempio({ uno: 'a', due: 'b' }, oggi);

  it('produce spese e pareggi validi', () => {
    for (const spesa of spese) expect(datiSpesaSchema.safeParse(spesa).error).toBeUndefined();
    for (const pareggio of pareggi) {
      expect(datiPareggioSchema.safeParse(pareggio).error).toBeUndefined();
    }
  });

  it('usa solo categorie iniziali', () => {
    const id = CATEGORIE_INIZIALI.map((categoria) => categoria.id);
    for (const spesa of spese) expect(id).toContain(spesa.categoriaId);
  });

  it('usa date esistenti, mai future', () => {
    for (const { data } of [...spese, ...pareggi]) {
      expect(dataSchema.safeParse(data).success).toBe(true);
      expect(data <= oggi).toBe(true);
    }
    expect(spese[0]?.data).toBe(oggi);
  });
});
