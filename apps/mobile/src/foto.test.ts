import { beforeEach, describe, expect, it, vi } from 'vitest';
import { prendiFoto } from './foto';

const finti = vi.hoisted(() => ({ takePhoto: vi.fn(), chooseFromGallery: vi.fn() }));

vi.mock('@capacitor/camera', () => ({ Camera: finti }));

const foto = new Blob(['finta']);

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, blob: async () => foto }));
});

describe('prendiFoto', () => {
  it('scatta senza salvare nella galleria', async () => {
    finti.takePhoto.mockResolvedValue({ webPath: 'https://localhost/foto.jpg' });

    await expect(prendiFoto('fotocamera')).resolves.toBe(foto);
    expect(finti.takePhoto).toHaveBeenCalledWith(expect.objectContaining({ saveToGallery: false }));
  });

  it('dalla galleria chiede una copia ridimensionata', async () => {
    finti.chooseFromGallery.mockResolvedValue({
      results: [{ webPath: 'https://localhost/a.jpg' }],
    });

    await expect(prendiFoto('galleria')).resolves.toBe(foto);
    expect(finti.chooseFromGallery).toHaveBeenCalledWith(
      expect.objectContaining({ targetWidth: 2500, targetHeight: 2500 }),
    );
  });

  it.each([
    Object.assign(new Error('annullata'), { code: 'OS-PLUG-CAMR-0006' }),
    Object.assign(new Error('annullata'), { code: 'OS-PLUG-CAMR-0020' }),
    new Error('User cancelled photos app'),
  ])('non segnala errori se l’utente rinuncia', async (errore) => {
    finti.takePhoto.mockRejectedValue(errore);

    await expect(prendiFoto('fotocamera')).resolves.toBeNull();
  });

  it('segnala gli altri errori', async () => {
    finti.takePhoto.mockRejectedValue(new Error('guasto'));

    await expect(prendiFoto('fotocamera')).rejects.toThrow('guasto');
  });
});
