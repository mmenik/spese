import { esci, type Utente } from '@spese/firebase';
import { Alert, Button, CircularProgress, Stack, Typography } from '@mui/material';
import { auth } from '../firebase';
import { useFamiglia } from '../hooks/useFamiglia';
import { Categorie } from './Categorie';

export function Home({ utente }: { utente: Utente }) {
  const { famiglia, errore } = useFamiglia(utente.uid);

  return (
    <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
      <Typography>Accesso effettuato come {utente.nome ?? utente.email ?? utente.uid}.</Typography>

      {errore && <Alert severity="error">Impossibile leggere i dati: {errore.message}</Alert>}
      {!errore && famiglia === undefined && <CircularProgress aria-label="Caricamento" />}
      {famiglia === null && (
        <Alert severity="warning">
          Questo account non fa parte di nessuna famiglia. Va aggiunto dalla console Firebase con
          questo identificativo: <code>{utente.uid}</code>
        </Alert>
      )}
      {famiglia && (
        <>
          <Typography>Famiglia: {famiglia.nome}</Typography>
          <Categorie famigliaId={famiglia.id} />
        </>
      )}

      <Button variant="outlined" onClick={() => void esci(auth)}>
        Esci
      </Button>
    </Stack>
  );
}
