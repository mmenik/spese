import { eliminaFamiglia, messaggioErroreFamiglia } from '@spese/firebase';
import { nomeMembro, type Famiglia } from '@spese/shared';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { db } from '../firebase';
import { DialogoFamiglia } from './DialogoFamiglia';

export function SchedaFamiglia({ email, famiglia }: { email: string; famiglia: Famiglia }) {
  const [dialogo, setDialogo] = useState<'modifica' | 'elimina' | null>(null);
  const [inCorso, setInCorso] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  function elimina() {
    setErrore(null);
    setInCorso(true);
    // Se riesce, la famiglia sparisce dall'elenco e con lei questa scheda.
    eliminaFamiglia(db, famiglia.id)
      .catch((causa: unknown) => setErrore(messaggioErroreFamiglia(causa)))
      .finally(() => {
        setInCorso(false);
        setDialogo(null);
      });
  }

  return (
    <Box component="section" sx={{ width: '100%' }}>
      <Stack
        direction="row"
        sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}
      >
        <Typography variant="h5" component="h2">
          Famiglia: {famiglia.nome}
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button onClick={() => setDialogo('modifica')}>Modifica</Button>
          <Button color="error" onClick={() => setDialogo('elimina')}>
            Elimina
          </Button>
        </Stack>
      </Stack>
      <Typography sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>
        {famiglia.membri
          .map((membro) =>
            famiglia.nomi?.[membro] ? `${nomeMembro(famiglia, membro)} (${membro})` : membro,
          )
          .join(', ')}
      </Typography>
      {errore && <Alert severity="error">{errore}</Alert>}

      {dialogo === 'modifica' && (
        <DialogoFamiglia email={email} famiglia={famiglia} onChiudi={() => setDialogo(null)} />
      )}
      {dialogo === 'elimina' && (
        <Dialog open onClose={() => !inCorso && setDialogo(null)}>
          <DialogTitle>Eliminare «{famiglia.nome}»?</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Verranno eliminate per entrambi anche le sue categorie. Se ci sono già spese o
              pareggi, la famiglia non si può eliminare.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button disabled={inCorso} onClick={() => setDialogo(null)}>
              Annulla
            </Button>
            <Button color="error" variant="contained" disabled={inCorso} onClick={elimina}>
              Elimina
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
}
