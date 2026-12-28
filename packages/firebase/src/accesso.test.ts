import { describe, expect, it } from 'vitest';
import { messaggioErroreAccesso } from './accesso';

describe('messaggioErroreAccesso', () => {
  it.each([
    'auth/popup-closed-by-user',
    'auth/cancelled-popup-request',
    'auth/user-cancelled',
    'SIGN_IN_CANCELED',
  ])('non segnala nulla se l’utente annulla (%s)', (code) => {
    expect(messaggioErroreAccesso({ code })).toBeNull();
  });

  it('spiega come risolvere il popup bloccato', () => {
    expect(messaggioErroreAccesso({ code: 'auth/popup-blocked' })).toContain('consenti i popup');
  });

  it('spiega cosa controllare se Android non dà credenziali', () => {
    expect(messaggioErroreAccesso({ code: 'CREDENTIAL_NOT_AVAILABLE' })).toContain(
      'account Google',
    );
  });

  it('riporta il codice di un errore non previsto', () => {
    expect(messaggioErroreAccesso({ code: 'auth/internal-error' })).toBe(
      'Accesso non riuscito (auth/internal-error).',
    );
  });

  it('gestisce un errore senza codice', () => {
    expect(messaggioErroreAccesso(new Error('boh'))).toBe('Accesso non riuscito.');
    expect(messaggioErroreAccesso(null)).toBe('Accesso non riuscito.');
  });
});
