# HANDOFF

Passaggio di consegne tra sessioni. Regole e progetto stanno in `CLAUDE.md`; qui solo lo stato del lavoro.

## 1. Stato (28-12-2026)

- **Fasi 1 e 2**: complete e committate.
- **Fase 3**: avviata. Fatta la **pagina delle categorie** nella web app (anticipata dalla fase 5), committata. Nient'altro a metà.
- La pagina è provata con un Chromium headless sugli emulatori (categorie iniziali, creazione, modifica, ordine, disattivazione, ricaricamento).
- Passano `lint`, `typecheck`, `test` (80), `format:check`, `build` e `test:rules` (116).
- Login e categorie **non provati** con il progetto reale. `packages/ocr` è vuoto.

## 2. Decisioni prese

**Fase 2**

- **Piano in 5 punti**: (1) `shared`, (2) regole Firestore e test, (3) `packages/firebase`, (4) login Google nella web app, (5) dati di esempio con `npm run seed`. Presentato a Mirko, che ha corretto solo la parte sull'eliminazione.
- **Categorie**: le 11 di `CATEGORIE_INIZIALI`, approvate. I colori li ha scelti Claude, si possono cambiare.
- **Ripartizione 50/50** confermata; **nessuno storico** da importare dall'Excel.
- **Modifica ed eliminazione solo dalla web app**, che è lo strumento di gestione. Le regole non distinguono telefono e browser: le permettono a entrambi i membri, e l'app mobile non mostra quei comandi.
- **Eliminazione definitiva**, senza cestino: proposta nel piano, Mirko non ha obiettato.
- **Categorie non eliminabili** dal client, solo disattivabili (`attiva: false`): confermato da Mirko.
- **Emulatori per impostazione predefinita**: il progetto reale si usa solo con `VITE_USE_EMULATORS=false` esplicito, per non toccarlo per errore.
- **Scritture non bloccanti**: le funzioni di `packages/firebase` restituiscono `{ id, conferma }`. `conferma` offline resta in sospeso: l'interfaccia non la attende, ma ne gestisce il rifiuto.
- **Documento non valido = errore**, non viene saltato: un elenco incompleto darebbe un saldo sbagliato senza avvisare.
- **Schemi Zod e `firestore.rules` vanno cambiati insieme**: hanno gli stessi vincoli.
- **Test su emulatore in parallelo**: ogni file di `tests/rules/` usa un proprio id progetto `demo-...`, perché `clearFirestore` svuota tutto il progetto.
- **Famiglia reale** creata da Mirko dalla console dopo il primo accesso dei due partner (servono gli uid). Nessuna chiave di amministrazione.
- **Login nativo Android** in fase 3, perché si verifica solo sul telefono.
- **Override npm**: `html-react-parser` 6 sotto `@stencil/react-output-target`, per la vulnerabilità di `domutils`. Riguarda solo il rendering lato server, che l'app non usa. Da togliere quando Ionic o Stencil aggiornano. Mai `npm audit fix --force`: riporterebbe Ionic alla 8.

**Fase 3**

- **Pagina delle categorie anticipata** dalla fase 5 (ok di Mirko): il modulo mobile ne ha bisogno. Il resto della web app resta in fase 5.
- La pagina sta nella schermata principale, senza router: React Router arriva nella web app con le altre pagine.
- "Crea le categorie iniziali" è attivo solo se il server conferma l'elenco vuoto, per non sovrascrivere.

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

1. **Fase 3, resto**: login nativo, modulo di inserimento mobile, salvataggio offline, primo APK. Proporre il piano e aspettare l'ok di Mirko.
2. **`appId` Capacitor** `it.spese.app` è un segnaposto: Mirko deve confermarlo prima del primo APK.
3. **Controllo visivo** (lo fa Mirko): `npm run dev:web` (5173) e `npm run dev:mobile` (4173). Verifica anche l'override npm e il routing Ionic, finora provati solo in build.
4. **`.env.local` nella radice** (lo crea Mirko; Claude non può accedere ai file `.env`): Mirko ha la configurazione web del progetto `ng-spese` e i nomi sono in `.env.example`. Non risulta confermato che il file sia stato creato. `VITE_USE_EMULATORS` resta `true`. Serve solo per il progetto reale: senza file le app vanno sugli emulatori.
5. **Categorie della famiglia reale**: si creano dalla pagina con "Crea le categorie iniziali". Servono la configurazione del punto 4 con `VITE_USE_EMULATORS=false`, le regole pubblicate su `ng-spese` (solo su richiesta esplicita di Mirko) e la famiglia creata dalla console.
6. **Bundle mobile** oltre 500 kB (quasi tutto Ionic): solo un avviso, code splitting se serve in fase 3.
7. **Hosting**: sezione minima in `firebase.json`, da rifinire in fase 5.
8. **Login sul progetto reale**: controllare che `localhost` sia tra i domini autorizzati in Authentication (nei progetti recenti può mancare).
9. **Cache dopo l'uscita**: i dati restano sul dispositivo. Svuotarla farebbe perdere le scritture non ancora sincronizzate; da decidere con Mirko se serve.
10. **Errore VS Code `AgentHostChannel ... ECONNREFUSED 127.0.0.1:45402`**: innocuo per il progetto. Quasi certamente dipende da un file rimasto da prima del rebuild, `4ed81b3c….json` in `/home/node/.config/Code/agent-host/local-endpoint/entries/`. Proposto di eliminarlo e ricaricare la finestra; Mirko non ha ancora risposto.

La console Firebase di `ng-spese` è già a posto, confermato da Mirko: piano Spark, accesso Google, Firestore in modalità produzione, niente Storage né Functions.

## 4. File toccati

Tutto committato, working copy pulita a parte questo file. In questa sessione:

- `packages/firebase/src/accesso.ts` (e test): login Google con popup, uscita, messaggi di errore.
- `packages/firebase/src/categorie.ts`: categorie iniziali e ordine, scritti in blocco.
- `packages/shared/src/categorie.ts` (e test): `spostaCategoria`.
- `apps/web/src/components/`: `Accesso`, `Home`, `Categorie`, `DialogoCategoria`.
- `apps/web/src/hooks/` e `src/firebase.ts`: stato di utente, famiglia e categorie, inizializzazione.
- `scripts/`: dati di esempio e comando `npm run seed`.
- `tests/rules/accesso-dati.test.ts`: categorie iniziali e ordine contro le regole.
- `CLAUDE.md`, `README.md`, configurazioni (`package.json`, tsconfig, Vitest, ESLint).

## 5. Comandi utili

- Android: `npm run android:sync` (build di `apps/mobile` e `cap sync`). L'APK si compila sull'host con Android Studio.
- Dopo una modifica agli `overrides` serve anche `npm update <pacchetto>`: `npm install` da solo mantiene la versione del lockfile.
- Verifiche: `typecheck` da solo per primo (circa 10 s), poi le altre in parallelo (circa 35 s in tutto); `test:rules` può girare insieme a `lint`, `test` e `build`.
- Se Git segnala "dubious ownership" (lo esegue Mirko, nel terminale del container): `git config --global --add safe.directory /workspaces/ng-spese`
- L'hook `blocca-git.sh` permette solo `git status`, `diff`, `log`, `show`, `blame`, `clone`, `fetch` e `pull` (solo fast-forward). Blocca anche i comandi Bash che nominano `.env` o `.npmrc`.
- Per aggiornare questo file prima di `/clear`: `/regole-mirko:handoff`. Per scrivere documenti usare Write o Edit, non Bash.
- Non lanciare i test delle regole contro emulatori avviati con il seed: `firestore.test.ts` usa `demo-spese` e sostituisce i dati.
- Vite nel container può non rilevare le modifiche ai file: se la pagina non cambia, riavviare il dev server.
- Seed su emulatori temporanei, solo per controllare lo script: `npx firebase emulators:exec --project demo-spese --only auth,firestore "npm run seed"`.
- Prove nel browser: non c'è un Chromium installato. In questa sessione Playwright e le librerie erano nello scratchpad, che è temporaneo; il download richiede alcuni minuti.
