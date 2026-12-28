import { accediConPopupGoogle, messaggioErroreAccesso } from '@spese/firebase';
import { Alert, Button, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { auth } from '../firebase';

export function Accesso() {
  const [errore, setErrore] = useState<string | null>(null);

  function accedi() {
    setErrore(null);
    accediConPopupGoogle(auth).catch((causa: unknown) => {
      setErrore(messaggioErroreAccesso(causa));
    });
  }

  return (
    <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
      <Typography>Accedi per vedere le spese condivise.</Typography>
      {errore && <Alert severity="error">{errore}</Alert>}
      <Button variant="contained" onClick={accedi}>
        Accedi con Google
      </Button>
    </Stack>
  );
}
