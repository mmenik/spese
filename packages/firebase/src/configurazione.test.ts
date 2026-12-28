import { describe, expect, it } from 'vitest';
import { leggiConfigurazione } from './configurazione';

const reali = {
  VITE_FIREBASE_API_KEY: 'chiave',
  VITE_FIREBASE_AUTH_DOMAIN: 'dominio',
  VITE_FIREBASE_PROJECT_ID: 'progetto',
  VITE_FIREBASE_APP_ID: 'app',
  VITE_FIREBASE_MESSAGING_SENDER_ID: 'mittente',
};

describe('leggiConfigurazione', () => {
  it.each([undefined, '', 'true', 'FALSE'])(
    'resta sugli emulatori con VITE_USE_EMULATORS=%s',
    (valore) => {
      const esito = leggiConfigurazione({ ...reali, VITE_USE_EMULATORS: valore });
      expect(esito.usaEmulatori).toBe(true);
      expect(esito.opzioni.projectId).toBe('demo-spese');
    },
  );

  it('usa il progetto reale solo se richiesto', () => {
    const esito = leggiConfigurazione({ ...reali, VITE_USE_EMULATORS: 'false' });
    expect(esito.usaEmulatori).toBe(false);
    expect(esito.opzioni.projectId).toBe('progetto');
  });

  it('elenca le variabili mancanti', () => {
    const incomplete = { ...reali, VITE_FIREBASE_APP_ID: '', VITE_USE_EMULATORS: 'false' };
    expect(() => leggiConfigurazione(incomplete)).toThrow(/VITE_FIREBASE_APP_ID$/);
  });
});
