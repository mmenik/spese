# HANDOFF

Passaggio di consegne tra sessioni. Regole e progetto stanno in `CLAUDE.md`; qui solo lo stato del lavoro.

## 1. Stato (28-12-2026)

- **Fase 1 (Scheletro) tecnicamente completa**: workspaces, configurazione, app segnaposto (`apps/web`, `apps/mobile` con `android/` generato), pacchetti vuoti con test di fumo, Firebase con regole che negano tutto.
- Verificati e passanti: `lint`, `typecheck`, `test` (3 file), `test:rules` (16 test, eseguiti con Java 25 locale), `format:check`, `build`, `android:sync`, `npm run emulators` (Auth, Firestore, Hosting).
- **Java 25**: il Dockerfile usa `eclipse-temurin:25-jre`, ma il container attuale ha ancora Java 21 nell'immagine. Per le verifiche è stato installato Temurin 25 in `/home/node/.local/jdk25` (fuori dal repository).
- Non committato: tutto il lavoro della fase 1.

## 2. Decisioni prese

- **Si lavora su `main`**, senza branch né PR. I commit li fa Mirko, con un messaggio proposto.
- **Un punto del piano alla volta**; a fine fase ci si ferma per la revisione di Mirko.
- **Java 25** per gli emulatori: `firebase-tools` richiede Java 25+. Scelta di Mirko, non si torna a Java 21.
- **Scope dei pacchetti**: `@spese/shared`, `@spese/firebase`, `@spese/ocr`, `@spese/web`, `@spese/mobile`.
- **SDK `firebase`** è dipendenza di `packages/firebase`; la radice lo ha solo in `devDependencies` per i test delle regole.
- **Router mobile**: React Router 7.18 con `<Routes>` e `<Navigate>` dentro `IonRouterOutlet` (`Redirect` ed `exact` sono di RR6).
- **Tsconfig**: ogni workspace è `composite` con `emitDeclarationOnly`, output in `node_modules/.cache/tsc/`; il tsconfig radice è una "solution" con i riferimenti.
- **Devcontainer**: porte Functions (5001) e Storage (9199) e l'estensione `toba.vsfire` tolte; nome "spese".
- **Fine riga LF** per tutti i file (`.gitattributes`; CRLF solo per i `*.bat`).
- **Ionic**: scaffolding minimale manuale, non lo starter ufficiale.
- **Prettier** non tocca i Markdown né `.devcontainer/`.
- **`appId` Capacitor** `it.spese.app` è un segnaposto: da confermare prima dell'APK.

## 3. Punti aperti

1. **Rebuild del container** (lo fa Mirko): Dev Containers: Rebuild Container. Poi `java -version` deve dare 25 e `npm run test:rules` deve passare senza il JDK locale.
2. **Controllo visivo** (lo fa Mirko): `npm run dev:web` (5173) e `npm run dev:mobile` (4173), pagine segnaposto. Il routing Ionic è verificato solo in build.
3. **Commit della fase 1** (lo fa Mirko): include `apps/mobile/android/`. Messaggio proposto: `Aggiungi app, pacchetti e configurazione Firebase`.
4. **Vulnerabilità npm**: `npm install` segnala 7 "high". Da esaminare con `npm audit`, senza `audit fix --force`.
5. **Hosting emulatore**: `firebase.json` ha una sezione `hosting` minima (`apps/web/dist`, riscrittura su `index.html`). Da rifinire in fase 5.
6. **Avviso di build mobile**: chunk principale oltre 500 kB (quasi tutto Ionic). Solo avviso; code splitting se serve in fase 3.
7. **Prima della fase 2**: le tre domande in fondo alla sezione "Fasi" di `CLAUDE.md` (categorie dell'Excel, ripartizione 50/50, storico da importare).

## 4. File toccati

Non ancora committati, tutti della fase 1:

- `package.json`, `package-lock.json`: workspaces, script, dipendenze (`firebase`, `@firebase/rules-unit-testing`).
- `tsconfig.json`: solution con i riferimenti ai workspace; `vitest.config.ts`: rimosso `passWithNoTests`.
- `vitest.rules.config.ts`: configurazione dei test delle regole.
- `firebase.json`, `.firebaserc`, `firestore.rules`, `firestore.indexes.json`: emulatori, regole che negano tutto, indici vuoti.
- `.env.example`: solo i nomi delle variabili `VITE_*`.
- `.gitignore`: `google-services.json`, `*.jks`, `*.keystore`.
- `.devcontainer/devcontainer.json`, `.devcontainer/Dockerfile`: porte, estensione, nome, Java 25.
- `README.md`: riscritto senza PWA, Storage e Functions.
- `CLAUDE.md`: solo la riga "Stato attuale".
- `apps/web/`: configurazione Vite e TypeScript, `index.html`, `src/` segnaposto.
- `apps/mobile/`: configurazione Vite, Capacitor e TypeScript, `index.html`, `src/` segnaposto, `android/` generato da Capacitor.
- `packages/shared`, `packages/firebase`, `packages/ocr`: `package.json`, `tsconfig.json`, `src/index.ts` vuoto, test di fumo.
- `tests/rules/deny-all.test.ts`: test delle regole "tutto negato".

## 5. Comandi utili

- Test delle regole con Java 25 locale (prima del rebuild): `JAVA_HOME=/home/node/.local/jdk25 PATH=/home/node/.local/jdk25/bin:$PATH npm run test:rules`
- Android: `npm run android:sync` (build di `apps/mobile` e `cap sync`). L'APK si compila sull'host con Android Studio.
- Se Git segnala "dubious ownership" (lo esegue Mirko): `git config --global --add safe.directory /workspaces/ng-spese`
- Nel container l'hook `blocca-git.sh` permette solo `status`, `diff`, `log`, `show`, `blame`, `clone`, `fetch` e `pull` (solo fast-forward).
- Per aggiornare questo file prima di `/clear`: `/regole-mirko:handoff`. Per scrivere documenti usare Write, non Bash.
