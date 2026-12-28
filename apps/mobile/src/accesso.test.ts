import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Auth } from 'firebase/auth';
import { accedi, disconnetti } from './accesso';

const finti = vi.hoisted(() => ({
  isNativePlatform: vi.fn(),
  signInWithGoogle: vi.fn(),
  signOut: vi.fn(),
  accediConIdTokenGoogle: vi.fn(),
  accediConPopupGoogle: vi.fn(),
  esci: vi.fn(),
}));

vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: finti.isNativePlatform },
}));
vi.mock('@capacitor-firebase/authentication', () => ({
  FirebaseAuthentication: { signInWithGoogle: finti.signInWithGoogle, signOut: finti.signOut },
}));
vi.mock('@spese/firebase', () => ({
  accediConIdTokenGoogle: finti.accediConIdTokenGoogle,
  accediConPopupGoogle: finti.accediConPopupGoogle,
  esci: finti.esci,
}));

const auth = {} as Auth;

beforeEach(() => {
  vi.resetAllMocks();
});

describe('su Android', () => {
  beforeEach(() => {
    finti.isNativePlatform.mockReturnValue(true);
  });

  it('passa l’idToken nativo all’SDK JS', async () => {
    finti.signInWithGoogle.mockResolvedValue({ credential: { idToken: 'token-finto' } });
    await accedi(auth);
    expect(finti.accediConIdTokenGoogle).toHaveBeenCalledWith(auth, 'token-finto');
    expect(finti.accediConPopupGoogle).not.toHaveBeenCalled();
  });

  it('segnala un errore se manca il token', async () => {
    finti.signInWithGoogle.mockResolvedValue({ credential: null });
    await expect(accedi(auth)).rejects.toThrow('token');
    expect(finti.accediConIdTokenGoogle).not.toHaveBeenCalled();
  });

  it('esce sia dal plugin sia dall’SDK JS', async () => {
    await disconnetti(auth);
    expect(finti.signOut).toHaveBeenCalled();
    expect(finti.esci).toHaveBeenCalledWith(auth);
  });
});

describe('nel browser', () => {
  it('usa il popup e non il plugin', async () => {
    finti.isNativePlatform.mockReturnValue(false);
    await accedi(auth);
    await disconnetti(auth);
    expect(finti.accediConPopupGoogle).toHaveBeenCalledWith(auth);
    expect(finti.signInWithGoogle).not.toHaveBeenCalled();
    expect(finti.signOut).not.toHaveBeenCalled();
  });
});
