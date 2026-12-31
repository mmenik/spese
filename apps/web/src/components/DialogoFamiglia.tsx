import { creaFamiglia, messaggioErroreFamiglia, modificaFamiglia } from '@spese/firebase';
import { datiFamigliaSchema, emailSchema, type Famiglia } from '@spese/shared';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from '@mui/material';
import { useState, type SubmitEvent } from 'react';
import { db } from '../firebase';

interface Props {
  /** Email di chi sta usando l'app: resta sempre tra i membri. */
  email: string;
  /** `null` per una famiglia nuova. */
  famiglia: Famiglia | null;
  onChiudi: () => void;
}

export function DialogoFamiglia({ email, famiglia, onChiudi }: Props) {
  const [nome, setNome] = useState(famiglia?.nome ?? '');
  const [altra, setAltra] = useState(famiglia?.membri.find((membro) => membro !== email) ?? '');
  const [mioNome, setMioNome] = useState(famiglia?.nomi?.[email] ?? '');
  const [suoNome, setSuoNome] = useState(
    () => famiglia?.nomi?.[famiglia.membri.find((membro) => membro !== email) ?? ''] ?? '',
  );
  const [inCorso, setInCorso] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  const esito = datiFamigliaSchema.safeParse({
    nome,
    membri: [email, altra],
    nomi: { [email]: mioNome, [altra.trim().toLowerCase()]: suoNome },
  });
  const stessaPersona = emailSchema.safeParse(altra).data === email;

  function salva(evento: SubmitEvent) {
    evento.preventDefault();
    if (!esito.success || inCorso) return;
    setErrore(null);
    setInCorso(true);
    // A differenza delle spese si attende il server: la famiglia serve per tutto il resto.
    const scrittura: Promise<unknown> = famiglia
      ? modificaFamiglia(db, famiglia, esito.data)
      : creaFamiglia(db, esito.data);
    scrittura.then(onChiudi, (causa: unknown) => {
      setErrore(messaggioErroreFamiglia(causa));
      setInCorso(false);
    });
  }

  return (
    <Dialog open onClose={() => !inCorso && onChiudi()} fullWidth maxWidth="xs">
      <form onSubmit={salva} noValidate>
        <DialogTitle>{famiglia ? 'Modifica famiglia' : 'Nuova famiglia'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {errore && <Alert severity="error">{errore}</Alert>}
            <TextField
              label="Nome"
              value={nome}
              onChange={(evento) => setNome(evento.target.value)}
              autoFocus
              required
            />
            <TextField label="La tua email" value={email} disabled />
            <TextField
              label="Il tuo nome"
              value={mioNome}
              onChange={(evento) => setMioNome(evento.target.value)}
              helperText="I nomi compaiono nell'app al posto delle email."
              required
            />
            <TextField
              label="Email dell'altra persona"
              type="email"
              value={altra}
              onChange={(evento) => setAltra(evento.target.value)}
              error={stessaPersona}
              helperText={
                stessaPersona
                  ? 'Deve essere diversa dalla tua.'
                  : 'Quella del suo account Google. Si può cambiare finché non ci sono spese.'
              }
              required
            />
            <TextField
              label="Nome dell'altra persona"
              value={suoNome}
              onChange={(evento) => setSuoNome(evento.target.value)}
              required
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button disabled={inCorso} onClick={onChiudi}>
            Annulla
          </Button>
          <Button type="submit" variant="contained" disabled={!esito.success || inCorso}>
            Salva
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
