# HANDOFF

Passaggio di consegne tra sessioni. Regole e progetto stanno in `CLAUDE.md`; qui solo lo stato del lavoro.

## 1. Stato (30-12-2026)

- **Fasi 1 e 2** complete. **Fase 3**: codice completo, committato fino a `3148070`; le famiglie gestite dalla web app sono **da committare**. Manca la prova in modalità aereo sull'emulatore Android.
- Login web sugli emulatori Firebase confermato da Mirko. Modulo di inserimento e salvataggio offline provati solo in Chromium: **non ancora** sull'app Android né in modalità aereo.
- App Android registrata con SHA-1, `google-services.json` al suo posto (non committato), app compilata sull'host e **login nativo riuscito sull'emulatore Android** (confermato da Mirko, prima del passaggio alle email). `android:sync` rifatto dopo le modifiche: basta **Run** in Android Studio.
- Passano `typecheck`, `lint`, `test` (118), `test:rules` (148), `build` e `android:sync`. Il `seed` passava prima delle ultime modifiche. Flusso delle famiglie provato in Chromium sugli emulatori; il modulo mobile senza "Chi ha pagato" **non è stato provato** a schermo.
- Le variabili locali puntano al **progetto reale**: per usare gli emulatori Firebase serve `VITE_USE_EMULATORS=true` davanti al comando.
- **In sospeso: "Missing or insufficient permissions"** all'accesso di Mirko (non ha detto se web o Android). Il 30-12-2026 le regole di `firestore.rules` sono state pubblicate su `ng-spese`, ma il deploy ha risposto `already up to date, skipping upload`: forse erano già quelle attive e la causa è un'altra (es. app Android vecchia, che cerca la famiglia per `uid`). Mirko **non ha ancora confermato** se ora funziona.
- `packages/ocr` è vuoto.
- La ricostruzione del devcontainer con le nuove impostazioni (Claude Code e Git) non è stata confermata da Mirko.

## 2. Decisioni prese

**Fase 2**

- **Categorie**: le 11 di `CATEGORIE_INIZIALI`, approvate. I colori li ha scelti Claude, si possono cambiare.
- **Ripartizione 50/50** confermata; **nessuno storico** da importare dall'Excel.
- **Modifica ed eliminazione solo dalla web app**, che è lo strumento di gestione. Le regole le permettono a entrambi i membri; l'app mobile non mostra quei comandi.
- **App mobile personale** (30-12-2026, chiesto da Mirko): si inserisce solo a nome di chi ha fatto l'accesso. Dalla web app si aggiungono e modificano spese di entrambi, compreso chi ha pagato (fase 5). Il vincolo è solo nell'interfaccia: le regole non distinguono le due app.
- **Eliminazione definitiva**, senza cestino: proposta nel piano, Mirko non ha obiettato.
- **Categorie non eliminabili** da sole, solo disattivabili (`attiva: false`); si eliminano soltanto insieme alla famiglia.
- **Emulatori per impostazione predefinita**: il progetto reale si usa solo con `VITE_USE_EMULATORS=false` esplicito.
- **Scritture non bloccanti**: `packages/firebase` restituisce `{ id, conferma }`. Offline `conferma` resta in sospeso: l'interfaccia non la attende, ma ne gestisce il rifiuto.
- **Documento non valido = errore**, non viene saltato: un elenco incompleto darebbe un saldo sbagliato senza avvisare.
- **Schemi Zod e `firestore.rules` vanno cambiati insieme**.
- **Test su emulatore in parallelo**: ogni file di `tests/rules/` usa un proprio id progetto `demo-...`.
- **Override npm** `html-react-parser` 6 sotto `@stencil/react-output-target` (vulnerabilità di `domutils`, solo rendering lato server). Da togliere quando Ionic o Stencil aggiornano. Mai `npm audit fix --force`: riporterebbe Ionic alla 8.

**Piano** (30-12-2026, deciso da Mirko): le fasi intermedie si validano sull'emulatore di Android Studio; il telefono reale si prova nella nuova fase 6, l'ultima. Claude ha suggerito una prova rapida sul telefono a metà fase 4 per l'OCR; Mirko non ha commentato.

**Famiglia** (30-12-2026, chiesta da Mirko al posto della configurazione da console)

- **Si gestisce dalla web app e i membri sono email** Google in minuscolo, non `uid`: il partner non deve aver già fatto l'accesso. Solo `creatoDa` resta un `uid`.
- Approvato da Mirko: **due** persone, creazione aperta a **ogni account Google**, **una** famiglia per persona, membri ed eliminazione **bloccati** se ci sono spese o pareggi (controllo in `packages/firebase`, le regole non possono farlo).
- **Più famiglie per la stessa email**: le app non ne scelgono nessuna, perché un estraneo potrebbe inserire un'email altrui nella propria. Dalla web app si elimina quella di troppo.
- **Scritture come transazioni**, che richiedono la rete: con una scrittura normale le categorie si aprirebbero prima che il server conosca la famiglia, con accesso negato.

**Fase 3**

- **Ordine approvato da Mirko**: login nativo, modulo di inserimento, salvataggio offline, primo APK (fatti), chiusura della fase.
- **`appId` `it.spese.app` confermato** da Mirko: non è più un segnaposto.
- **Login**: su Android il plugin `@capacitor-firebase/authentication` dà l'`idToken` all'SDK JS (`apps/mobile/src/accesso.ts`); nel browser resta il popup. Serve `rgcfaIncludeGoogle = true` in `variables.gradle`, altrimenti le librerie Google non entrano nell'app.
- **Modulo**: la logica è in `shared/modulo-spesa.ts` (riusabile per scansione e modifica web, dove `pagatoDa` si potrà scegliere); il componente mobile è `ModuloSpesa`, senza scelta di chi ha pagato. La fonte **non ha preselezione**: Mirko vuole una scelta consapevole.
- **Da sincronizzare**: `osservaSpeseDaSincronizzare` ascolta solo la cache (nessuna lettura) e usa `waitForPendingWrites`; senza, le scritture confermate resterebbero segnate in sospeso. Limite accettabile secondo Claude, non commentato da Mirko: un rifiuto del server dopo il riavvio dell'app fa sparire la voce senza messaggio.
- **Hook React duplicati**: `useUtente`, `useFamiglie` e `firebase.ts` del mobile sono copie di quelli web, per non legare `packages/firebase` a React.
- **L'app Android si prova con il progetto reale**: gli emulatori Firebase su `localhost` non sono raggiungibili dal dispositivo, nemmeno da quello virtuale.
- **Pagina delle categorie anticipata** dalla fase 5; sta nella schermata principale web, senza router. "Crea le categorie iniziali" è attivo solo se il server conferma l'elenco vuoto.

**Generali**

- **Si lavora su `main`**, senza branch né PR. I commit li fa Mirko, con un messaggio proposto nel suo formato (`<feat>: ...`, `<doc>: ...`).
- **Un punto del piano alla volta**; a fine fase ci si ferma per la revisione di Mirko.
- **Devcontainer**: `CLAUDE_CONFIG_DIR=/home/node/.claude` tiene anche `.claude.json` nel volume. La cartella del repository è marcata come sicura per Git a livello di sistema nel `postCreateCommand` (non a livello utente, per non ostacolare la copia del `.gitconfig` dell'host).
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

1. **Errore di permessi**: chiedere a Mirko se persiste dopo aver ricaricato la web app o reinstallato l'app con **Run**. Se persiste, farsi dire dove (web o Android), in che punto e con quale comando ha avviato la web app; controllare che le variabili puntino al progetto atteso (chiedendo a Mirko).
2. **Commit** (Mirko): `<feat>: Gestisci la famiglia dalla web app e limita l'app mobile alle proprie spese` per tutto tranne Gradle; `<fix>: Aggiorna il plugin Gradle di Android` per `android/build.gradle` (9.4.1 → 9.5.3, fatto da Android Studio) e `gradle-daemon-jvm.properties`.
3. **Famiglia e categorie reali** (Mirko): `npm run dev:web`, "Crea la famiglia" con l'email del partner, poi "Crea le categorie iniziali". Se il login è rifiutato, controllare che `localhost` sia tra i domini autorizzati.
4. **Chiusura fase 3**: Mirko reinstalla l'app con **Run**, salva una spesa in modalità aereo sull'emulatore Android, chiude e riapre l'app, riattiva la rete. Se si sincronizza, fermarsi per la revisione; poi fase 4 (scansione), partendo da un piano breve.
5. **Cache dopo l'uscita**: i dati restano sul dispositivo. Svuotarla farebbe perdere le scritture non sincronizzate; da decidere con Mirko.
6. **Bundle mobile** circa 2,3 MB: solo un avviso, code splitting se serve.
7. **Hosting**: sezione minima in `firebase.json`, da rifinire in fase 5.

La console Firebase di `ng-spese` è a posto, confermato da Mirko: piano Spark, accesso Google, Firestore in modalità produzione, niente Storage né Functions. Le variabili locali le gestisce Mirko: Claude non vi accede.

## 4. File toccati

In questa sessione:

- `apps/mobile/src/components/ModuloSpesa.tsx`: tolta la scelta "Chi ha pagato".
- `apps/mobile/src/components/InserimentoSpesa.tsx`: non passa più `email` al modulo.
- `CLAUDE.md`: app mobile personale, inserimento delle spese nella web app (fase 5).
- `HANDOFF.md`: questo file.

Ancora da committare da sessioni precedenti (famiglie dalla web app): `firestore.rules`, `tests/rules/`, `packages/shared/src/`, `packages/firebase/src/`, `apps/web/src/`, `apps/mobile/src/` (`SpeseFamiglia`, `useFamiglie`, `Home`), `scripts/`; a parte i due file Gradle di `apps/mobile/android/`.

## 5. Comandi utili

- Android: `npm run android:sync`. L'APK si compila sull'host con Android Studio.
- SHA-1 di debug, sull'host (Windows) da `apps/mobile/android`: `.\gradlew signingReport`; se manca `JAVA_HOME`, usare `C:\Program Files\Android\Android Studio\jbr`.
- Dopo una modifica agli `overrides` serve anche `npm update <pacchetto>`.
- Verifiche: `typecheck` per primo, poi le altre in parallelo; `test:rules` può girare insieme a `lint`, `test` e `build`.
- Con `npm run emulators` acceso, `test:rules` non parte (porte occupate) e non va puntato su quegli emulatori (sostituirebbe i dati del seed). Usare `firebase emulators:exec --config <file>` con un `firebase.json` temporaneo nello scratchpad su porte diverse (anche `websocketPort`), con accanto `firestore.rules`; il comando eseguito fa `cd` nel repository e lancia `vitest run --config vitest.rules.config.ts`.
- L'hook `blocca-git.sh` permette solo `git status`, `diff`, `log`, `show`, `blame`, `clone`, `fetch` e `pull` (solo fast-forward). Blocca anche i comandi Bash il cui testo cita altri comandi Git, `.env` o `.npmrc`: per quei testi usare Edit o Write.
- Per aggiornare questo file prima di `/clear`: `/regole-mirko:handoff`.
- Vite nel container può non rilevare le modifiche: se la pagina non cambia, riavviare il dev server.
- Seed su emulatori temporanei: `npx firebase emulators:exec --project demo-spese --only auth,firestore "npm run seed"`.
- Prove nel browser: Playwright va installato nello scratchpad (`npm i playwright`, `npx playwright install --with-deps chromium`). Avviare i dev server con `VITE_USE_EMULATORS=true` e bloccare le richieste a `googleapis.com`, per non toccare il progetto reale. Nel popup dell'emulatore attendere il caricamento prima di scegliere l'account.
- Secondo dev server senza toccare quello di Mirko: `npx vite --port 4179 --bypass-lock` in `apps/mobile`.
