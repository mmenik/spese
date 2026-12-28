import { expect, it } from 'vitest';
import { partitaIvaValida } from './partita-iva';

it('accetta una cifra di controllo corretta', () => {
  expect(partitaIvaValida('12345678903')).toBe(true);
});

it.each(['12345678901', '1234567890', '123456789031', '1234567890A', '00000000000', ''])(
  'rifiuta "%s"',
  (valore) => {
    expect(partitaIvaValida(valore)).toBe(false);
  },
);
