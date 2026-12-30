import { esci, type Utente } from '@spese/firebase';
import { Alert, Button, Stack, Typography } from '@mui/material';
import { auth } from '../firebase';
import { Famiglie } from './Famiglie';

export function Home({ utente }: { utente: Utente }) {
  return (
    <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
      <Typography>Accesso effettuato come {utente.nome ?? utente.email ?? utente.uid}.</Typography>

      {utente.email ? (
        <Famiglie email={utente.email} />
      ) : (
        <Alert severity="error">
          Questo account non ha un&apos;email: serve per far parte di una famiglia.
        </Alert>
      )}

      <Button variant="outlined" onClick={() => void esci(auth)}>
        Esci
      </Button>
    </Stack>
  );
}
