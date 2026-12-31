import { dataDiCalendario } from '@spese/shared';
import { useEffect, useState } from 'react';

/** Il giorno corrente, aggiornato quando si torna all'app rimasta aperta in background. */
export function useOggi(): string {
  const [oggi, setOggi] = useState(() => dataDiCalendario());
  useEffect(() => {
    const aggiorna = () => setOggi(dataDiCalendario());
    document.addEventListener('visibilitychange', aggiorna);
    return () => document.removeEventListener('visibilitychange', aggiorna);
  }, []);
  return oggi;
}
