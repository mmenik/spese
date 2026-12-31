import {
  estraiDati,
  moduloDaScansione,
  riconosciTesto,
  type AvvisiModuloSpesa,
  type FileOcr,
} from '@spese/ocr';
import type { ValoriModuloSpesa } from '@spese/shared';
import { useEffect, useRef, useState } from 'react';
import { prendiFoto, type OrigineFoto } from '../foto';

/** Copiati nell'app da `scripts/copia-ocr.js`. */
const FILE_OCR: FileOcr = {
  workerPath: '/ocr/worker.min.js',
  corePath: '/ocr/core',
  langPath: '/ocr/lang',
};

export type StatoScansione =
  | { fase: 'ferma'; errore: string | null }
  | { fase: 'scelta' }
  | { fase: 'lettura'; avanzamento: number }
  | { fase: 'convalida'; foto: string; valori: ValoriModuloSpesa; avvisi: AvvisiModuloSpesa };

const FERMA: StatoScansione = { fase: 'ferma', errore: null };

/** Dalla foto di un documento ai dati da convalidare. La foto resta solo in memoria. */
export function useScansione(persona: string) {
  const [stato, setStato] = useState<StatoScansione>(FERMA);
  // Cambia a ogni avvio o annullamento: ciò che arriva da un tentativo superato si scarta.
  const tentativo = useRef(0);
  useEffect(() => () => void tentativo.current++, []);

  const anteprima = stato.fase === 'convalida' ? stato.foto : null;
  useEffect(() => {
    if (anteprima) return () => URL.revokeObjectURL(anteprima);
  }, [anteprima]);

  async function avvia(origine: OrigineFoto) {
    const mio = ++tentativo.current;
    const aggiorna = (nuovo: StatoScansione) => {
      if (tentativo.current === mio) setStato(nuovo);
    };
    aggiorna({ fase: 'scelta' });
    try {
      const foto = await prendiFoto(origine);
      if (!foto) return aggiorna(FERMA);
      aggiorna({ fase: 'lettura', avanzamento: 0 });
      const testo = await riconosciTesto(foto, FILE_OCR, (avanzamento) =>
        aggiorna({ fase: 'lettura', avanzamento }),
      );
      if (tentativo.current !== mio) return;
      aggiorna({
        fase: 'convalida',
        foto: URL.createObjectURL(foto),
        ...moduloDaScansione(persona, estraiDati(testo)),
      });
    } catch (causa) {
      const motivo = causa instanceof Error ? causa.message : String(causa);
      aggiorna({ fase: 'ferma', errore: `Scansione non riuscita: ${motivo}` });
    }
  }

  function annulla() {
    tentativo.current++;
    setStato(FERMA);
  }

  return { stato, avvia, annulla };
}
