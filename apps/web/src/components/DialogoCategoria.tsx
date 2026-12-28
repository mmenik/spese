import { datiCategoriaSchema, type Categoria, type DatiCategoria } from '@spese/shared';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from '@mui/material';
import { useState, type SubmitEvent } from 'react';

interface Props {
  /** `null` per una categoria nuova. */
  categoria: Categoria | null;
  /** Posizione da dare a una categoria nuova. */
  prossimoOrdine: number;
  /** Nomi già usati dalle altre categorie. */
  nomiEsistenti: readonly string[];
  onSalva: (dati: DatiCategoria) => void;
  onChiudi: () => void;
}

export function DialogoCategoria({
  categoria,
  prossimoOrdine,
  nomiEsistenti,
  onSalva,
  onChiudi,
}: Props) {
  const [nome, setNome] = useState(categoria?.nome ?? '');
  const [colore, setColore] = useState(categoria?.colore ?? '#757575');

  const doppione = nomiEsistenti.some(
    (esistente) => esistente.toLocaleLowerCase('it') === nome.trim().toLocaleLowerCase('it'),
  );
  const esito = datiCategoriaSchema.safeParse({
    nome,
    colore,
    ordine: categoria?.ordine ?? prossimoOrdine,
    attiva: categoria?.attiva ?? true,
  });

  function salva(evento: SubmitEvent) {
    evento.preventDefault();
    if (esito.success && !doppione) onSalva(esito.data);
  }

  return (
    <Dialog open onClose={onChiudi} fullWidth maxWidth="xs">
      <form onSubmit={salva} noValidate>
        <DialogTitle>{categoria ? 'Modifica categoria' : 'Nuova categoria'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Nome"
              value={nome}
              onChange={(evento) => setNome(evento.target.value)}
              error={doppione}
              helperText={doppione ? 'Esiste già una categoria con questo nome.' : undefined}
              autoFocus
              required
            />
            <TextField
              label="Colore"
              type="color"
              value={colore}
              onChange={(evento) => setColore(evento.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onChiudi}>Annulla</Button>
          <Button type="submit" variant="contained" disabled={!esito.success || doppione}>
            Salva
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
