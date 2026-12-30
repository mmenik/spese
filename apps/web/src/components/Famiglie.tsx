import { Alert, Button, CircularProgress, Typography } from '@mui/material';
import { useState } from 'react';
import { useFamiglie } from '../hooks/useFamiglie';
import { Categorie } from './Categorie';
import { DialogoFamiglia } from './DialogoFamiglia';
import { SchedaFamiglia } from './SchedaFamiglia';

export function Famiglie({ email }: { email: string }) {
  const { famiglie, errore } = useFamiglie(email);
  const [creazione, setCreazione] = useState(false);

  if (errore) return <Alert severity="error">Impossibile leggere i dati: {errore.message}</Alert>;
  if (!famiglie) return <CircularProgress aria-label="Caricamento" />;

  const [prima, ...altre] = famiglie;
  if (!prima) {
    return (
      <>
        <Typography>
          Non fai ancora parte di una famiglia. Creane una indicando l&apos;email Google
          dell&apos;altra persona: la troverà al suo accesso.
        </Typography>
        <Button variant="contained" onClick={() => setCreazione(true)}>
          Crea la famiglia
        </Button>
        {creazione && (
          <DialogoFamiglia email={email} famiglia={null} onChiudi={() => setCreazione(false)} />
        )}
      </>
    );
  }

  if (altre.length > 0) {
    return (
      <>
        <Alert severity="warning">
          Il tuo indirizzo risulta in più famiglie, ma se ne può usare una sola. Controlla i membri
          ed elimina quelle che non riconosci o che non servono.
        </Alert>
        {famiglie.map((famiglia) => (
          <SchedaFamiglia key={famiglia.id} email={email} famiglia={famiglia} />
        ))}
      </>
    );
  }

  return (
    <>
      <SchedaFamiglia key={prima.id} email={email} famiglia={prima} />
      <Categorie key={`categorie-${prima.id}`} famigliaId={prima.id} />
    </>
  );
}
