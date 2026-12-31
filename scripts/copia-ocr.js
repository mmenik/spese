// Copia in apps/mobile/public/ocr i file di Tesseract, così l'OCR funziona offline.
// Lo lancia npm prima di `dev` e `build` dell'app mobile; la cartella non va committata.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const require = createRequire(import.meta.url);
/** @param {string} pacchetto */
const cartellaDi = (pacchetto) => dirname(require.resolve(`${pacchetto}/package.json`));
const destinazione = fileURLToPath(new URL('../apps/mobile/public/ocr/', import.meta.url));

rmSync(destinazione, { recursive: true, force: true });
mkdirSync(join(destinazione, 'core'), { recursive: true });
mkdirSync(join(destinazione, 'lang'));

copyFileSync(
  join(cartellaDi('tesseract.js'), 'dist/worker.min.js'),
  join(destinazione, 'worker.min.js'),
);
// Tesseract sceglie tra le tre varianti secondo le istruzioni SIMD del dispositivo.
for (const variante of ['', '-simd', '-relaxedsimd']) {
  const nome = `tesseract-core${variante}-lstm.wasm.js`;
  copyFileSync(join(cartellaDi('tesseract.js-core'), nome), join(destinazione, 'core', nome));
}
// Decompresso: la build Android tratta a modo suo gli asset `.gz`; l'APK lo ricomprime.
writeFileSync(
  join(destinazione, 'lang/ita.traineddata'),
  gunzipSync(
    readFileSync(join(cartellaDi('@tesseract.js-data/ita'), '4.0.0_best_int/ita.traineddata.gz')),
  ),
);
