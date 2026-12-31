import { describe, expect, it } from 'vitest';
import { migliora, misureRidotte } from './immagine';

const pixel = (...toni: number[]) =>
  new Uint8ClampedArray(toni.flatMap((tono) => [tono, tono, tono, 255]));

describe('misureRidotte', () => {
  it('riduce il lato lungo mantenendo le proporzioni', () => {
    expect(misureRidotte(3000, 4000)).toEqual({ larghezza: 1875, altezza: 2500 });
    expect(misureRidotte(5000, 1000)).toEqual({ larghezza: 2500, altezza: 500 });
  });

  it('non ingrandisce le immagini piccole', () => {
    expect(misureRidotte(800, 600)).toEqual({ larghezza: 800, altezza: 600 });
  });
});

describe('migliora', () => {
  it('stende i toni di un’immagine sbiadita', () => {
    const dati = pixel(100, 150, 200);
    migliora(dati);
    expect(dati).toEqual(pixel(0, 128, 255));
  });

  it('converte i colori in grigi e rende bianco il trasparente', () => {
    const dati = new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 0, 0]);
    migliora(dati);
    expect(dati).toEqual(pixel(0, 255));
  });

  it('ignora pochi pixel estremi', () => {
    const dati = pixel(0, ...Array<number>(150).fill(100), ...Array<number>(150).fill(200), 255);
    migliora(dati);
    expect([dati[4], dati[151 * 4]]).toEqual([0, 255]);
  });

  it('lascia com’è un’immagine quasi uniforme', () => {
    const dati = pixel(200, 210);
    migliora(dati);
    expect(dati).toEqual(pixel(200, 210));
  });
});
