import { CircularProgress, Container, Typography } from '@mui/material';
import { Accesso } from './components/Accesso';
import { Home } from './components/Home';
import { useUtente } from './hooks/useUtente';

// Elenco, filtri, saldo e grafici arrivano in fase 5.
export function App() {
  const utente = useUtente();

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Spese
      </Typography>
      {utente === undefined && <CircularProgress aria-label="Caricamento" />}
      {utente === null && <Accesso />}
      {utente && <Home key={utente.uid} utente={utente} />}
    </Container>
  );
}
