/// <reference types="@capacitor-firebase/authentication" />
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'it.spese.app',
  appName: 'Spese',
  webDir: 'dist',
  plugins: {
    // Il plugin fornisce solo l'idToken: l'accesso lo fa l'SDK JS, usato da Firestore.
    FirebaseAuthentication: { skipNativeAuth: true, providers: ['google.com'] },
  },
};

export default config;
