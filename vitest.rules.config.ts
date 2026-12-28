import { defineConfig } from 'vitest/config';

// Test delle regole Firestore. Richiedono l'emulatore: si lanciano con `npm run test:rules`.
export default defineConfig({
  test: {
    include: ['tests/rules/**/*.test.ts'],
    environment: 'node',
    testTimeout: 20_000,
    hookTimeout: 20_000,
  },
});
