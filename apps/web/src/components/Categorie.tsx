import {
  creaCategoria,
  creaCategorieIniziali,
  modificaCategoria,
  salvaOrdineCategorie,
} from '@spese/firebase';
import { iconaCategoria, spostaCategoria, type Categoria, type DatiCategoria } from '@spese/shared';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  List,
  ListItem,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { db } from '../firebase';
import { useCategorie } from '../hooks/useCategorie';
import { DialogoCategoria } from './DialogoCategoria';

export function Categorie({ famigliaId }: { famigliaId: string }) {
  const { categorie, dallaCache, errore } = useCategorie(famigliaId);
  // `undefined`: dialogo chiuso; `null`: categoria nuova.
  const [inModifica, setInModifica] = useState<Categoria | null>();
  const [rifiuto, setRifiuto] = useState<string | null>(null);

  // Le scritture non si attendono (offline restano in sospeso): si segnala solo il rifiuto.
  function segui(conferma: Promise<void>) {
    setRifiuto(null);
    conferma.catch((causa: unknown) => {
      setRifiuto(causa instanceof Error ? causa.message : String(causa));
    });
  }

  function salva(dati: DatiCategoria) {
    const scrittura = inModifica
      ? modificaCategoria(db, famigliaId, inModifica.id, dati)
      : creaCategoria(db, famigliaId, dati);
    segui(scrittura.conferma);
    setInModifica(undefined);
  }

  if (errore) {
    return <Alert severity="error">Impossibile leggere le categorie: {errore.message}</Alert>;
  }
  if (!categorie) return <CircularProgress aria-label="Caricamento delle categorie" />;

  return (
    <Box component="section" sx={{ width: '100%' }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h5" component="h2">
          Categorie
        </Typography>
        <Button variant="contained" onClick={() => setInModifica(null)}>
          Nuova categoria
        </Button>
      </Stack>

      {rifiuto && <Alert severity="error">Modifica non salvata: {rifiuto}</Alert>}

      {categorie.length === 0 && (
        <Stack spacing={1} sx={{ alignItems: 'flex-start', py: 2 }}>
          <Typography>Non ci sono ancora categorie.</Typography>
          {/* Con la sola cache vuota non si sa se sul server ce ne sono: meglio non sovrascriverle. */}
          <Button
            variant="outlined"
            disabled={dallaCache}
            onClick={() => segui(creaCategorieIniziali(db, famigliaId))}
          >
            Crea le categorie iniziali
          </Button>
        </Stack>
      )}

      <List>
        {categorie.map((categoria, indice) => (
          <ListItem key={categoria.id} disableGutters divider sx={{ gap: 1 }}>
            <Box
              aria-hidden
              sx={{
                width: 36,
                height: 36,
                flexShrink: 0,
                display: 'grid',
                placeItems: 'center',
                fontSize: 20,
                borderRadius: '50%',
                // Colore tenue: l'emoji resta leggibile anche sulle tinte scure.
                bgcolor: `${categoria.colore}40`,
              }}
            >
              {iconaCategoria(categoria)}
            </Box>
            {/* Nome ed etichette vanno a capo tra loro, così i comandi restano allineati. */}
            <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              <Typography sx={{ color: categoria.attiva ? 'text.primary' : 'text.disabled' }}>
                {categoria.nome}
              </Typography>
              {!categoria.attiva && <Chip size="small" label="Disattivata" />}
              {categoria.daSincronizzare && <Chip size="small" label="Da sincronizzare" />}
            </Box>
            <IconButton
              aria-label={`Sposta su ${categoria.nome}`}
              disabled={indice === 0}
              onClick={() =>
                segui(
                  salvaOrdineCategorie(
                    db,
                    famigliaId,
                    spostaCategoria(categorie, categoria.id, -1),
                  ),
                )
              }
            >
              ↑
            </IconButton>
            <IconButton
              aria-label={`Sposta giù ${categoria.nome}`}
              disabled={indice === categorie.length - 1}
              onClick={() =>
                segui(
                  salvaOrdineCategorie(db, famigliaId, spostaCategoria(categorie, categoria.id, 1)),
                )
              }
            >
              ↓
            </IconButton>
            <Button onClick={() => setInModifica(categoria)}>Modifica</Button>
            <Switch
              checked={categoria.attiva}
              slotProps={{ input: { 'aria-label': `${categoria.nome} attiva` } }}
              onChange={(_, attiva) =>
                segui(
                  modificaCategoria(db, famigliaId, categoria.id, { ...categoria, attiva })
                    .conferma,
                )
              }
            />
          </ListItem>
        ))}
      </List>

      {inModifica !== undefined && (
        <DialogoCategoria
          categoria={inModifica}
          prossimoOrdine={Math.max(-1, ...categorie.map((c) => c.ordine)) + 1}
          nomiEsistenti={categorie.filter((c) => c.id !== inModifica?.id).map((c) => c.nome)}
          onSalva={salva}
          onChiudi={() => setInModifica(undefined)}
        />
      )}
    </Box>
  );
}
