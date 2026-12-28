# HANDOFF

Passaggio di consegne tra sessioni. Regole e progetto stanno in `CLAUDE.md`; qui solo lo stato del lavoro.

## 1. Stato (28-12-2026)

- **Fasi 1 e 2**: complete e committate. **Fase 3** in corso: fatti e committati categorie (web) e login Google nativo (mobile, `b464151`). Il modulo di inserimento non esiste ancora.
- **A metà**: Mirko sta provando il login della web app sugli emulatori. Ultimo errore: Firestore in 404 sulla 8080, che sul suo PC è di un'altra app. Emulatore spostato sulla **8180**, **non ancora riprovato**: login e lettura dei dati nel browser non sono confermati.
- Login nativo **non provato** su telefono; le modifiche Gradle non sono mai state compilate.
- Aggiunto il task VS Code `emulatori: avvia` (non provato da VS Code).
- Dopo il cambio di porta passano `typecheck`, `lint`, `test` (86), `build`, `test:rules` (116).
- Da committare, messaggi proposti: `<chore>: Aggiungi il task di VS Code per gli emulatori` e `<fix>: Sposta l'emulatore Firestore sulla porta 8180`.
- Niente è stato provato con il progetto reale. `packages/ocr` è vuoto.

## 2. Decisioni prese

**Fase 2**

- **Categorie**: le 11 di `CATEGORIE_INIZIALI`, approvate. I colori li ha scelti Claude, si possono cambiare.
- **Ripartizione 50/50** confermata; **nessuno storico** da importare dall'Excel.
- **Modifica ed eliminazione solo dalla web app**, che è lo strumento di gestione. Le regole le permettono a entrambi i membri; l'app mobile non mostra quei comandi.
- **Eliminazione definitiva**, senza cestino: proposta nel piano, Mirko non ha obiettato.
- **Categorie non eliminabili** dal client, solo disattivabili (`attiva: false`).
- **Emulatori per impostazione predefinita**: il progetto reale si usa solo con `VITE_USE_EMULATORS=false` esplicito.
- **Scritture non bloccanti**: `packages/firebase` restituisce `{ id, conferma }`. Offline `conferma` resta in sospeso: l'interfaccia non la attende, ma ne gestisce il rifiuto.
- **Documento non valido = errore**, non viene saltato: un elenco incompleto darebbe un saldo sbagliato senza avvisare.
- **Schemi Zod e `firestore.rules` vanno cambiati insieme**.
- **Test su emulatore in parallelo**: ogni file di `tests/rules/` usa un proprio id progetto `demo-...`.
- **Famiglia reale** creata da Mirko dalla console dopo il primo accesso dei due partner. Nessuna chiave di amministrazione.
- **Override npm** `html-react-parser` 6 sotto `@stencil/react-output-target` (vulnerabilità di `domutils`, solo rendering lato server). Da togliere quando Ionic o Stencil aggiornano. Mai `npm audit fix --force`: riporterebbe Ionic alla 8.

**Fase 3**

- **Ordine approvato da Mirko**: login nativo (fatto), modulo di inserimento, salvataggio offline, primo APK, chiusura della fase.
- **`appId` `it.spese.app` confermato** da Mirko: non è più un segnaposto.
- **Login**: su Android il plugin `@capacitor-firebase/authentication` dà l'`idToken` all'SDK JS (`apps/mobile/src/accesso.ts`); nel browser resta il popup. Serve `rgcfaIncludeGoogle = true` in `variables.gradle`, altrimenti le librerie Google non entrano nell'app.
- **Hook React duplicati**: `useUtente`, `useFamiglia` e `firebase.ts` del mobile sono copie di quelli web, per non legare `packages/firebase` a React.
- **Sul telefono si prova con il progetto reale**: gli emulatori su `localhost` non sono raggiungibili dal dispositivo.
- **Pagina delle categorie anticipata** dalla fase 5; sta nella schermata principale web, senza router. "Crea le categorie iniziali" è attivo solo se il server conferma l'elenco vuoto.

**Generali**

- **Si lavora su `main`**, senza branch né PR. I commit li fa Mirko, con un messaggio proposto nel suo formato (`<feat>: ...`, `<doc>: ...`).
- **Un punto del piano alla volta**; a fine fase ci si ferma per la revisione di Mirko.
- **Emulatore Firestore sulla 8180**: sul PC di Mirko la 8080 è di un'altra app.
- **`.env.example` resta** nel repository anche se esiste `.env.local`.
- **Java 25** per gli emulatori: non si torna a Java 21.
- **Scope dei pacchetti**: `@spese/shared`, `@spese/firebase`, `@spese/ocr`, `@spese/web`, `@spese/mobile`.
- **SDK `firebase`** è dipendenza di `packages/firebase`; la radice lo ha solo in `devDependencies` per i test delle regole.
- **Router mobile**: React Router 7.18 con `<Routes>` e `<Navigate>` dentro `IonRouterOutlet`.
- **Tsconfig**: workspace `composite` con `emitDeclarationOnly`, output in `node_modules/.cache/tsc/`; il tsconfig radice è una "solution".
- **Fine riga LF** (`.gitattributes`; CRLF solo per i `*.bat`). **Prettier** non tocca i Markdown né `.devcontainer/`.
- **Ionic**: scaffolding minimale manuale, non lo starter ufficiale.

## 3. Punti aperti

1. **Riprovare il login web** (Mirko): riavviare gli emulatori, `npm run seed`, controllare nel pannello Porte che la 8180 sia inoltrata su `localhost:8180`, riavviare `dev:web`, `Ctrl+Shift+R`. Se nel popup compare "No matching frame": ricaricare la pagina dell'app con gli emulatori già avviati, in Chrome o Edge su `localhost:5173` (causa ipotizzata, non verificata).
2. **Modulo di inserimento manuale** (mobile), prossimo passo del piano approvato. Un solo componente, pensato anche per la convalida della scansione. Usare `datiSpesaSchema` (`shared/schemi.ts`), `ripartisciAMeta` e `formattaImporto` (`shared/denaro.ts`), `osservaCategorie` e `creaSpesa` (`packages/firebase`).
3. **Salvataggio offline**: stato "da sincronizzare" finché `conferma` non si risolve, e gestione del rifiuto.
4. **Prova del login sul telefono e primo APK** (Mirko; si può fare anche subito, passi in `README.md`, "Login Google su Android"): `VITE_USE_EMULATORS=false`, app Android con SHA-1 nella console, `google-services.json` in `apps/mobile/android/app/`, `android:sync`, build da Android Studio.
5. **Chiusura fase 3**: aggiornare `CLAUDE.md`; Mirko verifica che una spesa inserita in modalità aereo si sincronizzi al ritorno della rete.
6. **Progetto reale**: per leggere la famiglia e creare le categorie servono le regole pubblicate su `ng-spese` (solo su richiesta esplicita di Mirko) e la famiglia creata dalla console. Per il login web controllare che `localhost` sia tra i domini autorizzati.
7. **`.env.local` nella radice**: lo gestisce Mirko e risulta esistere; Claude non accede ai file `.env`, quindi non sa se punta agli emulatori.
8. **Controllo visivo** dell'app mobile (Mirko): `npm run dev:mobile` (4173).
9. **Cache dopo l'uscita**: i dati restano sul dispositivo. Svuotarla farebbe perdere le scritture non sincronizzate; da decidere con Mirko.
10. **Bundle mobile** circa 2,2 MB: solo un avviso, code splitting se serve.
11. **Hosting**: sezione minima in `firebase.json`, da rifinire in fase 5.
12. **Errore VS Code `AgentHostChannel ... ECONNREFUSED`**: innocuo. Proposto di eliminare `4ed81b3c….json` in `/home/node/.config/Code/agent-host/local-endpoint/entries/` e ricaricare la finestra; Mirko non ha risposto.

La console Firebase di `ng-spese` è a posto, confermato da Mirko: piano Spark, accesso Google, Firestore in modalità produzione, niente Storage né Functions. L'app Android non risulta ancora registrata.

## 4. File toccati

Non committati.

- `firebase.json`: emulatore Firestore sulla 8180.
- `.devcontainer/devcontainer.json`: inoltro ed etichetta della 8180 (vale dopo la ricostruzione del container).
- `packages/firebase/src/inizializza.ts`: connessione sulla 8180.
- `packages/firebase/src/inizializza.test.ts`: porta attesa 8180.
- `scripts/seed.ts`: stessa porta.
- `README.md`: tabella delle porte.
- `.vscode/tasks.json`: task `emulatori: avvia`.
- `HANDOFF.md`: questo file.

## 5. Comandi utili

- Android: `npm run android:sync`. L'APK si compila sull'host con Android Studio.
- SHA-1 di debug, sull'host da `apps/mobile/android`: `./gradlew signingReport`.
- Dopo una modifica agli `overrides` serve anche `npm update <pacchetto>`.
- Verifiche: `typecheck` per primo, poi le altre in parallelo; `test:rules` può girare insieme a `lint`, `test` e `build`.
- Con `npm run emulators` acceso, `test:rules` non parte (porte occupate) e non va puntato su quegli emulatori (sostituirebbe i dati del seed). Usare `firebase emulators:exec --config <file>` con un `firebase.json` temporaneo nello scratchpad su porte diverse (anche `websocketPort`), con accanto `firestore.rules`; il comando eseguito fa `cd` nel repository e lancia `vitest run --config vitest.rules.config.ts`.
- L'hook `blocca-git.sh` permette solo `git status`, `diff`, `log`, `show`, `blame`, `clone`, `fetch` e `pull` (solo fast-forward). Blocca anche i comandi Bash che nominano `.env` o `.npmrc`: per quei testi usare Edit o Write.
- Se Git segnala "dubious ownership" (lo esegue Mirko): `git config --global --add safe.directory /workspaces/ng-spese`
- Per aggiornare questo file prima di `/clear`: `/regole-mirko:handoff`.
- Vite nel container può non rilevare le modifiche: se la pagina non cambia, riavviare il dev server.
- Seed su emulatori temporanei: `npx firebase emulators:exec --project demo-spese --only auth,firestore "npm run seed"`.
- Prove nel browser: non c'è un Chromium installato; va scaricato con Playwright nello scratchpad (alcuni minuti).
