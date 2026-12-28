# HANDOFF

Passaggio di consegne tra sessioni. Regole e progetto stanno in `CLAUDE.md`; qui solo lo stato del lavoro.

## 1. Stato (28-12-2026)

- **Fase 1 (Scheletro)**: completa e committata. Manca solo il controllo visivo delle due app (punto aperto 3).
- **Fase 2 (Modello dati)**: in corso, **punto 1 di 5 fatto**. `packages/shared` contiene schemi Zod, denaro, date, partita IVA, saldo e categorie iniziali, con i test.
- **Container ricostruito**: Java 25 (Temurin) nell'immagine; `test:rules` passa senza JDK locale.
- **Vulnerabilità npm risolte**: `npm audit` dà 0.
- Passano `lint`, `typecheck`, `test` (58), `format:check`, `build`. `test:rules` (16) e `cap sync android` passavano prima del punto 1, che non tocca le regole.
- `firestore.rules` nega ancora tutto; `packages/firebase` e `packages/ocr` sono vuoti.
- Non committato: correzione delle vulnerabilità e punto 1 della fase 2.

## 2. Decisioni prese

**Fase 2**

- **Piano in 5 punti**: (1) `shared`, (2) regole Firestore e test, (3) `packages/firebase`, (4) login Google nella web app, (5) dati di esempio con `npm run seed`. Presentato a Mirko, che ha corretto solo la parte sull'eliminazione.
- **Categorie**: le 11 di `CATEGORIE_INIZIALI`, approvate. I colori li ha scelti Claude, si possono cambiare.
- **Ripartizione 50/50** confermata; **nessuno storico** da importare dall'Excel.
- **Modifica ed eliminazione solo dalla web app**, che è lo strumento di gestione. Le regole non distinguono telefono e browser: le permettono a entrambi i membri, e l'app mobile non mostra quei comandi.
- **Eliminazione definitiva**, senza cestino: proposta nel piano, Mirko non ha obiettato.
- **Famiglia reale** creata da Mirko dalla console dopo il primo accesso dei due partner (servono gli uid). Nessuna chiave di amministrazione.
- **Login nativo Android** in fase 3, perché si verifica solo sul telefono.
- **Override npm**: `html-react-parser` 6 sotto `@stencil/react-output-target`, per la vulnerabilità di `domutils`. Riguarda solo il rendering lato server, che l'app non usa. Da togliere quando Ionic o Stencil aggiornano. Mai `npm audit fix --force`: riporterebbe Ionic alla 8.

**Generali**

- **Si lavora su `main`**, senza branch né PR. I commit li fa Mirko, con un messaggio proposto nel suo formato (`<feat>: ...`, `<doc>: ...`).
- **Un punto del piano alla volta**; a fine fase ci si ferma per la revisione di Mirko.
- **Java 25** per gli emulatori: `firebase-tools` lo richiede, non si torna a Java 21.
- **Scope dei pacchetti**: `@spese/shared`, `@spese/firebase`, `@spese/ocr`, `@spese/web`, `@spese/mobile`.
- **SDK `firebase`** è dipendenza di `packages/firebase`; la radice lo ha solo in `devDependencies` per i test delle regole.
- **Router mobile**: React Router 7.18 con `<Routes>` e `<Navigate>` dentro `IonRouterOutlet` (`Redirect` ed `exact` non ci sono più).
- **Tsconfig**: ogni workspace è `composite` con `emitDeclarationOnly`, output in `node_modules/.cache/tsc/`; il tsconfig radice è una "solution" con i riferimenti.
- **Devcontainer**: nome "spese", senza porte Functions e Storage né l'estensione `toba.vsfire`.
- **Fine riga LF** per tutti i file (`.gitattributes`; CRLF solo per i `*.bat`). **Prettier** non tocca i Markdown né `.devcontainer/`.
- **Ionic**: scaffolding minimale manuale, non lo starter ufficiale.

## 3. Punti aperti

1. **Fase 2, punto 2: regole Firestore e test.** Era stato chiesto a Mirko se procedere. Accesso solo ai due membri; `membri` e creazione della famiglia vietati dal client; controllo di campi, tipi, importo positivo, somma delle quote e `creatoDa` immutabile. Casi consentiti e negati, con utente anonimo ed esterno. `tests/rules/deny-all.test.ts` va adattato.
2. **Commit** (lo fa Mirko): file della sezione 4. Messaggio proposto: `<feat>: Aggiungi schemi, calcolo del saldo e categorie, correggi vulnerabilità npm`.
3. **Controllo visivo** (lo fa Mirko): `npm run dev:web` (5173) e `npm run dev:mobile` (4173). Verifica anche l'override npm e il routing Ionic, finora provati solo in build.
4. **`.env.local` nella radice** (lo crea Mirko; Claude non può accedere ai file `.env`): Mirko ha la configurazione web del progetto `ng-spese` e i nomi sono in `.env.example`. Non risulta confermato che il file sia stato creato. `VITE_USE_EMULATORS` resta `true`.
5. **Fase 2, punti 3-5.** Nel punto 3 aggiungere `envDir: '../..'` ai due `vite.config.ts`: Vite altrimenti cerca `.env.local` nella cartella dell'app, non nella radice.
6. **`appId` Capacitor** `it.spese.app` è un segnaposto: da confermare prima del primo APK (fase 3).
7. **Bundle mobile** oltre 500 kB (quasi tutto Ionic): solo un avviso, code splitting se serve in fase 3.
8. **Hosting**: sezione minima in `firebase.json`, da rifinire in fase 5.
9. **Errore VS Code `AgentHostChannel ... ECONNREFUSED 127.0.0.1:45402`**: innocuo per il progetto. Quasi certamente dipende da un file rimasto da prima del rebuild, `4ed81b3c….json` in `/home/node/.config/Code/agent-host/local-endpoint/entries/`. Proposto di eliminarlo e ricaricare la finestra; Mirko non ha ancora risposto.

La console Firebase di `ng-spese` è già a posto, confermato da Mirko: piano Spark, accesso Google, Firestore in modalità produzione, niente Storage né Functions.

## 4. File toccati

Tutti da committare:

- `package.json`: `overrides` per `html-react-parser`.
- `package-lock.json`: ramo di `html-react-parser` aggiornato e `zod` aggiunto.
- `packages/shared/package.json`: dipendenza `zod`.
- `packages/shared/src/denaro.ts`: ripartizione 50/50, altro membro, formato degli importi.
- `packages/shared/src/date.ts`: giorno di calendario `AAAA-MM-GG` e formato italiano.
- `packages/shared/src/partita-iva.ts`: controllo della partita IVA.
- `packages/shared/src/schemi.ts`: schemi e tipi di famiglia, spesa, pareggio e categoria.
- `packages/shared/src/saldo.ts`: `calcolaSaldo`.
- `packages/shared/src/categorie.ts`: `CATEGORIE_INIZIALI`.
- `packages/shared/src/index.ts`: esportazioni.
- `packages/shared/src/*.test.ts`: test di denaro, date, partita IVA, saldo e schemi.
- `CLAUDE.md`: stato attuale e decisioni per la fase 2.
- `HANDOFF.md`: questo file.

## 5. Comandi utili

- Android: `npm run android:sync` (build di `apps/mobile` e `cap sync`). L'APK si compila sull'host con Android Studio.
- Dopo una modifica agli `overrides` serve anche `npm update <pacchetto>`: `npm install` da solo mantiene la versione del lockfile.
- Se Git segnala "dubious ownership" (lo esegue Mirko, nel terminale del container): `git config --global --add safe.directory /workspaces/ng-spese`
- L'hook `blocca-git.sh` permette solo `git status`, `diff`, `log`, `show`, `blame`, `clone`, `fetch` e `pull` (solo fast-forward). Blocca anche i comandi Bash che nominano `.env` o `.npmrc`.
- Per aggiornare questo file prima di `/clear`: `/regole-mirko:handoff`. Per scrivere documenti usare Write, non Bash.
