/** Lato lungo massimo dell'immagine da riconoscere: oltre si perde tempo senza leggere meglio. */
const LATO_MASSIMO = 2500;

export function misureRidotte(larghezza: number, altezza: number) {
  const fattore = Math.min(1, LATO_MASSIMO / Math.max(larghezza, altezza));
  return { larghezza: Math.round(larghezza * fattore), altezza: Math.round(altezza * fattore) };
}

/**
 * Converte in scala di grigi e aumenta il contrasto, modificando i pixel RGBA ricevuti.
 * L'1% di pixel più scuri diventa nero e l'1% più chiari bianco, così un riflesso o un punto
 * isolato non impediscono di stendere i toni di una stampa sbiadita.
 */
export function migliora(pixel: Uint8ClampedArray): void {
  const grigi = new Uint8ClampedArray(pixel.length / 4);
  const conteggi = new Array<number>(256).fill(0);
  for (let i = 0; i < grigi.length; i++) {
    const [r = 0, g = 0, b = 0, a = 0] = pixel.subarray(i * 4, i * 4 + 4);
    // Il trasparente vale come carta bianca.
    const grigio = a === 0 ? 255 : 0.299 * r + 0.587 * g + 0.114 * b;
    grigi[i] = grigio;
    conteggi[grigi[i]!]!++;
  }

  const soglia = grigi.length / 100;
  const estremo = (tono: number, passo: 1 | -1) => {
    for (let somma = 0; tono >= 0 && tono <= 255; tono += passo) {
      somma += conteggi[tono]!;
      if (somma > soglia) break;
    }
    return tono;
  };
  const nero = estremo(0, 1);
  const bianco = estremo(255, -1);
  // Un'immagine quasi uniforme resta com'è: stenderla amplificherebbe solo il rumore.
  const stendi = bianco - nero >= 32;

  grigi.forEach((grigio, i) => {
    const tono = stendi ? ((grigio - nero) * 255) / (bianco - nero) : grigio;
    pixel.fill(tono, i * 4, i * 4 + 3);
    pixel[i * 4 + 3] = 255;
  });
}

/** Orienta secondo i dati EXIF, ridimensiona, converte in grigi e aumenta il contrasto. */
export async function preparaImmagine(immagine: Blob): Promise<HTMLCanvasElement> {
  const originale = await createImageBitmap(immagine, { imageOrientation: 'from-image' });
  try {
    const { larghezza, altezza } = misureRidotte(originale.width, originale.height);
    const tela = document.createElement('canvas');
    tela.width = larghezza;
    tela.height = altezza;
    const contesto = tela.getContext('2d', { willReadFrequently: true });
    if (!contesto) throw new Error('Impossibile preparare l’immagine');
    contesto.drawImage(originale, 0, 0, larghezza, altezza);
    const dati = contesto.getImageData(0, 0, larghezza, altezza);
    migliora(dati.data);
    contesto.putImageData(dati, 0, 0);
    return tela;
  } finally {
    originale.close();
  }
}
