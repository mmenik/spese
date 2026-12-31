# HANDOFF

Passaggio di consegne tra sessioni. Regole e progetto stanno in `CLAUDE.md`; qui solo lo stato del lavoro.

## 1. Stato (31-12-2026)

- **Fasi 1, 2 e 3** complete: la sincronizzazione dopo la modalità aereo funziona, confermato da Mirko (31-12-2026).
- **Fase 4** in corso. Fatto il **punto 1**, il parser (`packages/ocr/src/estrai-dati.ts`, funzione `estraiDati`), provato solo su testi inventati. Fatto il **punto 2**, `riconosciTesto` (Tesseract.js 7 e preparazione dell'immagine): provato in Chromium su un documento disegnato, senza richieste esterne, circa 1 secondo; **non provato su Android**. Prossimo: **punto 3**, fotocamera e galleria.
- Aggiunti nell'app mobile l'**elenco delle spese degli ultimi 7 giorni** (sola lettura) e i **nomi dei componenti** al posto delle email, inseriti dalla web app.
- **Icone delle categorie** (emoji, chieste da Mirko sull'esempio di Splitwise): campo `icona?` in schema e regole, scelta nella web app, mostrate nell'app mobile. Passano `typecheck`, `lint`, `test` (128), `test:rules` (157), `build` e `cap sync`; l'aspetto non è stato provato nel browser né sull'emulatore.
- **Regole con `icona` pubblicate su `ng-spese`** (31-12-2026, con il sì di Mirko).
- **Regole pubblicate su `ng-spese`** (31-12-2026, con il sì di Mirko): solo `firestore:rules`, con `--project ng-spese` (il progetto attivo di `.firebaserc` resta `demo-spese`).
- Passano `typecheck`, `lint`, `test` (125), `test:rules` (153), `build` e `android:sync`: basta **Run** in Android Studio.
- Provati nel browser sugli emulatori Firebase l'elenco settimanale (solo in linea) e i nomi (salvati dalla web app, letti dall'app mobile). **Sull'app Android niente di tutto questo è stato provato**, né il salvataggio offline.
- **Login nativo riuscito sull'emulatore Android** (confermato da Mirko, prima del passaggio alle email). `google-services.json` al suo posto, non committato.
- Le variabili locali puntano al **progetto reale**: per usare gli emulatori Firebase serve `VITE_USE_EMULATORS=true` davanti al comando.
- **Errore "Missing or insufficient permissions"** all'accesso di Mirko: mai confermato risolto (non ha detto se web o Android).
- `packages/ocr` non è ancora usato dalle app: l'app mobile non lo ha tra le dipendenze e il codice non finisce nel bundle. I file di Tesseract sono già nell'APK.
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

- **Elenco sul telefono** (chiesto da Mirko): ultimi movimenti dell'ultima settimana, di entrambi, **per ora solo in lettura**. Sono 7 giorni di calendario, oggi compreso. I pareggi non compaiono: si inseriranno solo dalla fase 5.
- **Nome da visualizzare** (chiesto da Mirko): Claude l'ha inteso come nome di ciascun componente. Campo `nomi` (email -> nome), obbligatorio nel modulo web, facoltativo in schema e regole per le famiglie già create; senza nome si mostra l'email.
- **Chi non è in una famiglia** (descritto da Mirko) accede con Google ma non vede né inserisce nulla.
- **Ordine approvato da Mirko**: login nativo, modulo di inserimento, salvataggio offline, primo APK (fatti), chiusura della fase.
- **`appId` `it.spese.app` confermato** da Mirko: non è più un segnaposto.
- **Login**: su Android il plugin `@capacitor-firebase/authentication` dà l'`idToken` all'SDK JS (`apps/mobile/src/accesso.ts`); nel browser resta il popup. Serve `rgcfaIncludeGoogle = true` in `variables.gradle`, altrimenti le librerie Google non entrano nell'app.
- **Modulo**: la logica è in `shared/modulo-spesa.ts` (riusabile per scansione e modifica web, dove `pagatoDa` si potrà scegliere); il componente mobile è `ModuloSpesa`, senza scelta di chi ha pagato. La fonte **non ha preselezione**: Mirko vuole una scelta consapevole.
- **Da sincronizzare**: `osservaSpeseDaSincronizzare` ascolta solo la cache (nessuna lettura) e usa `waitForPendingWrites`; senza, le scritture confermate resterebbero segnate in sospeso. Limite accettabile secondo Claude, non commentato da Mirko: un rifiuto del server dopo il riavvio dell'app fa sparire la voce senza messaggio.
- **Hook React duplicati**: `useUtente`, `useFamiglie` e `firebase.ts` del mobile sono copie di quelli web, per non legare `packages/firebase` a React.
- **L'app Android si prova con il progetto reale**: gli emulatori Firebase su `localhost` non sono raggiungibili dal dispositivo, nemmeno da quello virtuale.
- **Pagina delle categorie anticipata** dalla fase 5; sta nella schermata principale web, senza router. "Crea le categorie iniziali" è attivo solo se il server conferma l'elenco vuoto.

**Fase 4**

- **Affidabilità dei campi**: `alta` o `bassa`. È `bassa` quando ci sono valori discordi, un'etichetta mancante, un importo sulla riga dopo, un'IVA oltre il 22% o una data di oltre un anno fa. Il fornitore è sempre `bassa`. Criteri scelti da Claude, da tarare con documenti veri.
- **File di Tesseract**: li copia `scripts/copia-ocr.js` in `apps/mobile/public/ocr/` (ignorata da Git) prima di `dev` e `build`. Percorsi da passare: `/ocr/worker.min.js`, `/ocr/core`, `/ocr/lang`. Lingua decompressa (`gzip: false`) per non dipendere da come Android tratta i `.gz`.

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

**Idee da Splitwise**, proposte e non ancora decise, per la fase 5: "ti deve X / devi X" su ogni spesa, saldo in evidenza con il pulsante del pareggio, spese raggruppate per mese.

## 3. Punti aperti

1. ~~Pubblicare le regole su `ng-spese`~~: fatto il 31-12-2026, vedi sezione 1.
2. **Famiglia e categorie reali** (Mirko): `npm run dev:web`; creare la famiglia, o aprirla con "Modifica" per aggiungere i nomi, poi "Crea le categorie iniziali" se mancano. Se compare l'errore di permessi, farsi dire dove (web o Android) e in che punto.
3. **Fase 4**, un punto alla volta: (1) parser, fatto; (2) Tesseract.js, fatto; (3) fotocamera e galleria con `@capacitor/camera`; (4) riepilogo con `ModuloSpesa` precompilato e campi incerti evidenziati; (5) salvataggio dei soli dati ed eliminazione della foto. Da ricordare: `ModuloSpesa` e `componiSpesa` non gestiscono ancora `fornitore`, `partitaIva` e `ivaCent`.
4. **Cache dopo l'uscita**: i dati restano sul dispositivo. Svuotarla farebbe perdere le scritture non sincronizzate; da decidere con Mirko.
5. **Bundle mobile** grande: solo un avviso, code splitting se serve.
6. **Hosting**: sezione minima in `firebase.json`, da rifinire in fase 5.

La console Firebase di `ng-spese` è a posto, confermato da Mirko: piano Spark, accesso Google, Firestore in modalità produzione, niente Storage né Functions. Le variabili locali le gestisce Mirko: Claude non vi accede.

## 4. File toccati

In questa sessione (tutto committato tranne `HANDOFF.md`):

- `apps/mobile/src/components/UltimiMovimenti.tsx`: nuovo, elenco degli ultimi 7 giorni.
- `apps/mobile/src/hooks/useOggi.ts`: nuovo, giorno corrente aggiornato al ritorno nell'app.
- `apps/mobile/src/components/SpeseFamiglia.tsx`: saluto, nomi ed elenco.
- `apps/mobile/src/components/Home.tsx`: tolta la riga "Accesso effettuato come".
- `apps/web/src/components/DialogoFamiglia.tsx`: campi dei due nomi.
- `apps/web/src/components/SchedaFamiglia.tsx`: mostra nomi ed email.
- `packages/shared/src/date.ts` (e test): `ultimaSettimana`.
- `packages/shared/src/schemi.ts` (e test): `nomi` e `nomeMembro`.
- `packages/firebase/src/famiglie.ts`: salva e legge `nomi`.
- `firestore.rules`, `tests/rules/firestore.test.ts`: validazione di `nomi`.
- `scripts/seed.ts`: nomi nella famiglia di esempio.
- `CLAUDE.md`: elenco nell'app mobile e `nomi` nel modello dati.
- `HANDOFF.md`: questo file.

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
- Prove con web e mobile insieme: due `vite` temporanei (4178 in `apps/web`, 4179 in `apps/mobile`, `--strictPort`) dentro `emulators:exec`; la 5173 di solito è il dev server di Mirko.
