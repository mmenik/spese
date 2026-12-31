import { iconaCategoria, type Categoria } from '@spese/shared';

/**
 * Icona della categoria su sfondo del suo colore, a inizio riga. Decorativa: il nome è nel testo.
 * Senza categoria (non ancora caricata) resta un cerchio grigio, così le righe non si spostano.
 */
export function IconaCategoria({ categoria }: { categoria: Categoria | undefined }) {
  return (
    <span
      slot="start"
      aria-hidden
      style={{
        width: 40,
        height: 40,
        flexShrink: 0,
        display: 'grid',
        placeItems: 'center',
        fontSize: 22,
        borderRadius: '50%',
        background: `${categoria?.colore ?? '#757575'}40`,
      }}
    >
      {categoria && iconaCategoria(categoria)}
    </span>
  );
}
