import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['{apps,packages}/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
    // I test delle regole richiedono l'emulatore: si lanciano con `npm run test:rules`.
    exclude: [...configDefaults.exclude, 'tests/rules/**', 'apps/mobile/android/**'],
  },
});
