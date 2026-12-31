import { Camera } from '@capacitor/camera';

export type OrigineFoto = 'fotocamera' | 'galleria';

/** Lato lungo: basta all'OCR e limita la memoria usata. */
const LATO = 2500;
const MISURE = { targetWidth: LATO, targetHeight: LATO, quality: 90 };

// Annullare non è un errore: codici del plugin su Android e messaggio nel browser.
const ANNULLATA = ['OS-PLUG-CAMR-0006', 'OS-PLUG-CAMR-0020'];

function annullata(errore: unknown): boolean {
  if (!(errore instanceof Error)) return false;
  const codice = 'code' in errore ? String(errore.code) : '';
  return ANNULLATA.includes(codice) || errore.message === 'User cancelled photos app';
}

/**
 * Scatta o sceglie la foto di un documento; `null` se l'utente rinuncia.
 * La foto non finisce nella galleria. Con le misure indicate, Android restituisce per la
 * galleria una copia nella cache dell'app e lascia intatto l'originale.
 */
export async function prendiFoto(origine: OrigineFoto): Promise<Blob | null> {
  let indirizzo: string | undefined;
  try {
    if (origine === 'fotocamera') {
      indirizzo = (await Camera.takePhoto({ ...MISURE, saveToGallery: false })).webPath;
    } else {
      indirizzo = (await Camera.chooseFromGallery(MISURE)).results[0]?.webPath;
    }
  } catch (errore) {
    if (annullata(errore)) return null;
    throw errore;
  }
  if (!indirizzo) return null;
  const risposta = await fetch(indirizzo);
  if (!risposta.ok) throw new Error('Impossibile leggere la foto');
  return risposta.blob();
}
