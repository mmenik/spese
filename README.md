# Spese

Gestione delle spese di coppia. Sostituisce un foglio Excel.

- **App mobile** (Android, Ionic React + Capacitor): scansione di scontrini, ricevute e fatture con riepilogo e convalida; inserimento manuale.
- **Web app** (React + Vite + Material UI): elenco, filtri, modifica, saldo, grafici, export CSV.
- **Backend**: Firebase sul piano gratuito Spark (Auth con Google, Firestore con persistenza offline, Hosting). Nessun Cloud Storage e nessuna Cloud Function: la logica sta nelle app.

Le regole di dominio, lo stack e le fasi di lavoro sono in [`CLAUDE.md`](CLAUDE.md). Lo stato corrente è in [`HANDOFF.md`](HANDOFF.md).

## Struttura

```
apps/
  mobile/     Ionic React + Capacitor (android/ è committato)
  web/        React + Vite + Material UI
packages/
  shared/     tipi, schemi Zod, saldo, denaro, date, CSV
  firebase/   inizializzazione SDK, converter, accesso ai dati
  ocr/        Tesseract.js e parser del testo
tests/rules/  test delle regole Firestore
scripts/      dati di esempio per gli emulatori
```

## Comandi

```bash
npm install
npm run dev:web        # web app su http://localhost:5173
npm run dev:mobile     # app mobile nel browser su porta 4173
npm run emulators      # emulatori Firebase, progetto demo-spese
npm run seed           # dati di esempio, con gli emulatori avviati (cancella quelli presenti)
npm run lint
npm run typecheck
npm test               # test unitari (Vitest)
npm run test:rules     # test delle regole, con l'emulatore Firestore
npm run build
npm run android:sync   # build dell'app mobile e cap sync android
```

L'APK si compila sull'host con Android Studio, aprendo `apps/mobile/android`.

### Login Google su Android

L'app sul telefono va provata con il progetto Firebase reale: gli emulatori stanno su `localhost`, che per il telefono è il telefono stesso.

1. Nel file locale delle variabili (vedi [Segreti e configurazione](#segreti-e-configurazione)) compila la configurazione web e imposta `VITE_USE_EMULATORS=false`.
2. Leggi l'impronta SHA-1 della chiave di debug: sull'host, nel terminale di Android Studio, `./gradlew signingReport` (in Windows `.\gradlew signingReport`).
3. Nella console Firebase aggiungi un'app Android con pacchetto `it.spese.app` e quella SHA-1.
4. Scarica `google-services.json` (dopo aver inserito la SHA-1) e mettilo in `apps/mobile/android/app/`. Non va committato.
5. `npm run android:sync`, poi compila e installa da Android Studio.

## Ambiente di sviluppo (devcontainer)

- Node.js 24 LTS con TypeScript (immagine `devcontainers/typescript-node`)
- Firebase CLI e Java 25 (necessario agli emulatori Firestore e Auth)
- Git, GitHub CLI (`gh`) e Claude Code
- Estensioni VS Code: ESLint, Prettier, GitHub Pull Requests, GitLens, EditorConfig, Claude Code
- Fuso orario `Europe/Rome`

### Requisiti

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (o Docker Engine)
- [VS Code](https://code.visualstudio.com/) con l'estensione **Dev Containers**

### Primo avvio

1. Clona il repository.
2. Apri la cartella in VS Code e scegli **Reopen in Container** (la prima build richiede qualche minuto).
3. Nel terminale del container:
   ```bash
   firebase login --no-localhost   # account Firebase
   gh auth login                   # account GitHub
   claude                          # Claude Code (primo avvio: login)
   ```
4. Le credenziali restano nei volumi Docker del container, non nel repository.

## Porte inoltrate

| Porta | Servizio |
|-------|----------|
| 5173 / 4173 | Dev server e preview (Vite) |
| 4000 | Emulator Suite UI |
| 4400 / 4500 | Emulator Hub / logging |
| 5000 | Hosting emulator |
| 8180 / 9150 | Firestore |
| 9099 | Auth |
| 9005 | Callback di `firebase login` |

Ogni emulatore è impostato con `"host": "0.0.0.0"` in `firebase.json`, e il dev server parte con `--host`, altrimenti non sono raggiungibili dal browser fuori dal container.

## Segreti e configurazione

Nessun segreto va committato: il repository è pubblico. La configurazione web di Firebase sta in `.env.local` (non versionato); i nomi delle variabili sono in `.env.example`. Le variabili `VITE_*` finiscono nel codice distribuito, quindi non ci vanno segreti: a proteggere i dati sono le regole di Firestore.

File esclusi dal repository: `.env*`, chiavi di service account, `google-services.json`, keystore Android (`*.jks`, `*.keystore`).

## Aggiornare gli strumenti

Versioni e immagine base si cambiano in `.devcontainer/devcontainer.json` (`build.args`). Dopo la modifica: **Dev Containers: Rebuild Container**.
