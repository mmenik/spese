# HANDOFF

Passaggio di consegne tra sessioni. Regole e progetto stanno in `CLAUDE.md`; qui solo lo stato del lavoro.

## 1. Stato (31-12-2026)

- **Fasi 1, 2 e 3** complete (sincronizzazione dopo la modalità aereo confermata da Mirko sull'emulatore).
- **Fase 4** in corso. Committati i punti 1-4 e due correzioni: data in `gg/mm/aaaa` (`df43d04`) e totale letto con «FOTALE» (`2202466`).
- **Non committato**: fornitore e luogo nella descrizione, rimozione di fornitore, partita IVA e IVA da modulo, modello, parser e regole.
- Passano `typecheck`, `lint`, `test` (190), `test:rules` (151), build web e `android:sync`.
- **Sull'emulatore** Mirko ha provato la scansione dalla galleria con uno scontrino vero (da lì le correzioni). **Da confermare**: le ultime modifiche, la fotocamera e la modalità aereo.
- **Le foto non vengono eliminate**: restano nella cache dell'app.
- **Regole Firestore nel repository più strette di quelle pubblicate su `ng-spese`**: non ancora pubblicate. L'app funziona con entrambe.
- **Icone delle categorie**: Mirko non ha detto se l'aspetto va bene.
- La ricostruzione del devcontainer con le nuove impostazioni non è stata confermata da Mirko.

Commit proposti (li fa Mirko), ciascuno chiuso da `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`:

1. `<feat>: Riporta fornitore e luogo nella descrizione e togli IVA e partita IVA` (tutto tranne `HANDOFF.md`)
2. `<doc>: Aggiorna il passaggio di consegne`

## 2. Decisioni prese

**Fase 2**

- **Categorie**: le 11 di `CATEGORIE_INIZIALI`, approvate. I colori li ha scelti Claude, si possono cambiare.
- **Ripartizione 50/50** confermata; **nessuno storico** da importare dall'Excel.
- **Modifica ed eliminazione solo dalla web app**. Le regole le permettono a entrambi i membri; l'app mobile non mostra quei comandi.
- **App mobile personale** (chiesto da Mirko): si inserisce solo a nome di chi ha fatto l'accesso. Dalla web app si aggiungono e modificano spese di entrambi, compreso chi ha pagato (fase 5). Il vincolo è solo nell'interfaccia.
- **Eliminazione definitiva**, senza cestino: proposta nel piano, Mirko non ha obiettato.
- **Categorie non eliminabili** da sole, solo disattivabili (`attiva: false`); si eliminano soltanto insieme alla famiglia.
- **Emulatori per impostazione predefinita**: il progetto reale si usa solo con `VITE_USE_EMULATORS=false` esplicito.
- **Scritture non bloccanti**: `packages/firebase` restituisce `{ id, conferma }`. Offline `conferma` resta in sospeso: l'interfaccia non la attende, ma ne gestisce il rifiuto.
- **Documento non valido = errore**, non viene saltato: un elenco incompleto darebbe un saldo sbagliato senza avvisare.
- **Schemi Zod e `firestore.rules` vanno cambiati insieme**.
- **Test su emulatore in parallelo**: ogni file di `tests/rules/` usa un proprio id progetto `demo-...`.
- **Override npm** `html-react-parser` 6 sotto `@stencil/react-output-target` (vulnerabilità di `domutils`, solo rendering lato server). Da togliere quando Ionic o Stencil aggiornano. Mai `npm audit fix --force`: riporterebbe Ionic alla 8.

**Piano** (deciso da Mirko): le fasi intermedie si validano sull'emulatore di Android Studio; il telefono reale si prova nella fase 6, l'ultima. Claude ha suggerito una prova rapida sul telefono a metà fase 4 per l'OCR; Mirko non ha commentato.

**Famiglia** (chiesta da Mirko al posto della configurazione da console)

- **Si gestisce dalla web app e i membri sono email** Google in minuscolo, non `uid`: il partner non deve aver già fatto l'accesso. Solo `creatoDa` resta un `uid`.
- Approvato da Mirko: **due** persone, creazione aperta a **ogni account Google**, **una** famiglia per persona, membri ed eliminazione **bloccati** se ci sono spese o pareggi (controllo in `packages/firebase`, le regole non possono farlo).
- **Più famiglie per la stessa email**: le app non ne scelgono nessuna, perché un estraneo potrebbe inserire un'email altrui nella propria. Dalla web app si elimina quella di troppo.
- **Scritture come transazioni**, che richiedono la rete: con una scrittura normale le categorie si aprirebbero prima che il server conosca la famiglia, con accesso negato.

**Fase 3**

- **Elenco sul telefono** (chiesto da Mirko): ultimi 7 giorni di calendario, di entrambi, **per ora solo in lettura**. I pareggi non compaiono: si inseriranno solo dalla fase 5.
- **Nomi dei componenti**: campo `nomi` (email -> nome), obbligatorio nel modulo web, facoltativo in schema e regole; senza nome si mostra l'email.
- **Chi non è in una famiglia** accede con Google ma non vede né inserisce nulla.
- **`appId` `it.spese.app`** confermato da Mirko.
- **Login**: su Android il plugin `@capacitor-firebase/authentication` dà l'`idToken` all'SDK JS (`apps/mobile/src/accesso.ts`); nel browser resta il popup. Serve `rgcfaIncludeGoogle = true` in `variables.gradle`.
- **Modulo**: logica in `shared/modulo-spesa.ts` (riusabile per scansione e modifica web); il componente mobile è `ModuloSpesa`, senza scelta di chi ha pagato. La fonte **non ha preselezione**: Mirko vuole una scelta consapevole.
- **Da sincronizzare**: `osservaSpeseDaSincronizzare` ascolta solo la cache e usa `waitForPendingWrites`. Limite accettabile secondo Claude, non commentato da Mirko: un rifiuto del server dopo il riavvio dell'app fa sparire la voce senza messaggio.
- **Hook React duplicati** tra web e mobile (`useUtente`, `useFamiglie`, `firebase.ts`), per non legare `packages/firebase` a React.
- **L'app Android si prova con il progetto reale**: gli emulatori Firebase su `localhost` non sono raggiungibili dal dispositivo.
- **Pagina delle categorie anticipata** dalla fase 5, nella schermata principale web, senza router.

**Icone** (chieste da Mirko sull'esempio di Splitwise, che ha scritto "slipwise")

- **Emoji**, non una libreria di icone: nessuna dipendenza e stesso dato nelle due app. Campo `icona?`; le categorie senza usano `iconaCategoria` (icona iniziale o 🏷️).
- **Idee non ancora decise** per la fase 5: "ti deve X / devi X" su ogni spesa, saldo in evidenza con il pulsante del pareggio, spese raggruppate per mese. Il saldo nell'app mobile non è previsto.

**Fase 4**

- **Campi letti dalla scansione** (chiesto da Mirko): importo e data nei loro campi; **fornitore e luogo nella descrizione**. Niente campi fornitore, partita IVA e IVA: tolti anche da schema, parser e regole («aggiorna le regole», inteso da Claude come regole Firestore).
- **Luogo**: il comune (`NOME (PR)` o dopo il CAP), altrimenti l'indirizzo.
- **Data in `gg/mm/aaaa`** (chiesto da Mirko): campo di testo con le barre automatiche, indipendente dalla lingua del dispositivo. Senza calendario a comparsa. In `ValoriModuloSpesa` la data è in questo formato, nel database resta `AAAA-MM-GG`.
- **Affidabilità dei campi**: `alta` o `bassa` (valori discordi, etichetta mancante, importo sulla riga dopo, data di oltre un anno fa). Fornitore e luogo sono sempre `bassa`. Criteri di Claude, da tarare con documenti veri.
- **File di Tesseract**: li copia `scripts/copia-ocr.js` in `apps/mobile/public/ocr/` (ignorata da Git) prima di `dev` e `build`. Percorsi da passare: `/ocr/worker.min.js`, `/ocr/core`, `/ocr/lang`. Lingua decompressa (`gzip: false`) per non dipendere da come Android tratta i `.gz`.
- **Punti 3 e 4 insieme** (chiesto da Mirko), per provare il percorso dalla foto ai dati.
- **Scansione nella schermata principale**, senza nuova pagina: i due pulsanti stanno sopra il modulo manuale, che la convalida sostituisce.
- **Modulo da scansione**: `moduloDaScansione` (`packages/ocr`) lascia vuoto ciò che non è letto, data compresa; categoria e fonte le sceglie l'utente.
- **Foto**: chiesta al massimo a 2500 px; così anche dalla galleria Android restituisce una copia in cache e l'originale resta intatto.

**Generali**

- **Si lavora su `main`**, senza branch né PR. I commit li fa Mirko, con un messaggio proposto nel suo formato (`<feat>: ...`, `<doc>: ...`).
- **Un punto del piano alla volta**; a fine fase ci si ferma per la revisione di Mirko.
- **Deploy** su `ng-spese` solo con il sì di Mirko ogni volta, con `--project ng-spese` (`.firebaserc` resta su `demo-spese`).
- **Devcontainer**: `CLAUDE_CONFIG_DIR=/home/node/.claude` tiene anche `.claude.json` nel volume. La cartella del repository è marcata come sicura per Git a livello di sistema nel `postCreateCommand`.
- **Emulatore Firestore sulla 8180**: sul PC di Mirko la 8080 è di un'altra app.
- **`.env.example` resta** nel repository. Le variabili locali puntano al progetto reale e le gestisce Mirko: Claude non vi accede.
- **Java 25** per gli emulatori: non si torna a Java 21.
- **Scope dei pacchetti**: `@spese/shared`, `@spese/firebase`, `@spese/ocr`, `@spese/web`, `@spese/mobile`.
- **SDK `firebase`** è dipendenza di `packages/firebase`; la radice lo ha solo in `devDependencies` per i test delle regole.
- **Router mobile**: React Router 7.18 con `<Routes>` e `<Navigate>` dentro `IonRouterOutlet`.
- **Tsconfig**: workspace `composite` con `emitDeclarationOnly`, output in `node_modules/.cache/tsc/`; il tsconfig radice è una "solution".
- **Fine riga LF** (`.gitattributes`; CRLF solo per i `*.bat`). **Prettier** non tocca i Markdown né `.devcontainer/`.
- **Ionic**: scaffolding minimale manuale, non lo starter ufficiale.

La console Firebase di `ng-spese` è a posto (confermato da Mirko): piano Spark, accesso Google, Firestore in modalità produzione, niente Storage né Functions.

## 3. Punti aperti

1. **Prova di Mirko sull'emulatore Android** (**Run** in Android Studio, `cap sync` già fatto): descrizione e totale sullo scontrino, fotocamera, annullamenti, modalità aereo. L'app usa il progetto reale: le spese di prova si eliminano dalla console Firebase. Quelle salvate con IVA o partita IVA, con le nuove regole, non si potranno modificare.
2. **Pubblicare le regole** su `ng-spese`: Claude ha chiesto, **Mirko non ha ancora risposto**.
3. **Fase 4, punto 5**: eliminare i file temporanei della foto dopo la convalida, l'annullamento o un errore di lettura. Claude ha proposto `@capacitor/filesystem` (ufficiale): **Mirko non ha ancora risposto**. Poi revisione della fase.
   - `ioncamera-android` 1.1.0: il `uri` restituito sta in `cacheDir`, sia dalla fotocamera sia dalla galleria con `targetWidth`/`targetHeight`. Oggi `prendiFoto` usa solo `webPath` e scarta `uri`.
   - Cancellare solo file dentro la cache dell'app. Prevedere anche i file rimasti da un'app chiusa a metà.
4. **`scontrini-prova/`** contiene uno scontrino vero di Mirko: esclusa da Git dal proprio `.gitignore`, da eliminare a fine prove.
5. **Fotocamera e Android**: se il sistema chiude l'app mentre la fotocamera è aperta, la foto si perde (servirebbe `appRestoredResult` di `@capacitor/app`). Non discusso con Mirko.
6. **Cache dopo l'uscita**: i dati restano sul dispositivo. Svuotarla farebbe perdere le scritture non sincronizzate; da decidere con Mirko.
7. **Bundle mobile** grande: solo un avviso.
8. **Hosting**: sezione minima in `firebase.json`, da rifinire in fase 5.

## 4. File toccati

Già committati in questa sessione:

- `packages/shared/src/date.ts` (e test): `leggiData`, `mascheraData`.

Non committati:

- `packages/ocr/src/estrai-dati.ts` (e test): campo `luogo`, pulizia delle righe di intestazione, tolti IVA e partita IVA.
- `packages/ocr/src/modulo-scansione.ts` (e test): descrizione da fornitore e luogo.
- `packages/shared/src/modulo-spesa.ts` (e test), `schemi.ts` (e test), `index.ts`: tolti i tre campi.
- `packages/shared/src/partita-iva.ts` (e test): eliminati.
- `packages/firebase/src/spese.ts`: la modifica non ha più campi facoltativi.
- `apps/mobile/src/components/ModuloSpesa.tsx`: campo data a testo, tolti i tre campi.
- `firestore.rules`, `tests/rules/` (due file): campi non più ammessi.
- `scripts/dati-esempio.ts`, `CLAUDE.md`, `HANDOFF.md`: allineati.

## 5. Comandi utili

- Android: `npm run android:sync`. L'APK si compila sull'host con Android Studio.
- File sull'emulatore: `View → Tool Windows → Device Explorer`, cartella `sdcard/Pictures`. Il plugin apre il selettore di foto di sistema, che mostra solo i file indicizzati (in caso, `Cold Boot Now`).
- OCR in Node su un'immagine, senza la pre-elaborazione dell'app: script nello scratchpad che importa `node_modules/tesseract.js/src/index.js`, con `langPath` su `apps/mobile/public/ocr/lang` e `gzip: false`.
- Non lanciare `vitest --root /` per un file nello scratchpad (esaurisce la memoria): usare un test temporaneo nel pacchetto, da eliminare subito.
- I comandi lenti e indipendenti (`lint`, `test`, `test:rules`, build) si lanciano insieme, con i log nello scratchpad.
- SHA-1 di debug, sull'host (Windows) da `apps/mobile/android`: `.\gradlew signingReport`; se manca `JAVA_HOME`, usare `C:\Program Files\Android\Android Studio\jbr`.
- Dopo una modifica agli `overrides` serve anche `npm update <pacchetto>`.
- Verifiche: `typecheck` per primo, poi le altre in parallelo; `test:rules` può girare insieme a `lint`, `test` e `build`. `cap sync` dopo la `build`, non insieme.
- Con `npm run emulators` acceso, `test:rules` non parte (porte occupate) e non va puntato su quegli emulatori (sostituirebbe i dati del seed). Usare `firebase emulators:exec --config <file>` con un `firebase.json` temporaneo nello scratchpad su porte diverse (anche `websocketPort`), con accanto `firestore.rules`; il comando eseguito fa `cd` nel repository e lancia `vitest run --config vitest.rules.config.ts`.
- Pubblicare le regole (solo con il sì di Mirko): `npx firebase deploy --only firestore:rules --project ng-spese`.
- Prova dell'OCR senza interfaccia: nello scratchpad, una pagina Vite con `publicDir` su `apps/mobile/public` che disegna un documento su canvas e chiama `riconosciTesto`; `vite build` e `vite preview`, poi Playwright bloccando tutto ciò che non è `localhost`.
- L'hook `blocca-git.sh` permette solo `git status`, `diff`, `log`, `show`, `blame`, `clone`, `fetch` e `pull` (solo fast-forward). Blocca anche le scritture in `.git/` e i comandi Bash il cui testo cita altri comandi Git, `.env` o `.npmrc`: per quei testi usare Edit o Write.
- Per aggiornare questo file prima di `/clear`: `/regole-mirko:handoff`.
- Vite nel container può non rilevare le modifiche: se la pagina non cambia, riavviare il dev server.
- Seed su emulatori temporanei: `npx firebase emulators:exec --project demo-spese --only auth,firestore "npm run seed"`.
- Prove nel browser: Playwright va installato nello scratchpad (`npm i playwright`, `npx playwright install --with-deps chromium`). Avviare i dev server con `VITE_USE_EMULATORS=true` e bloccare le richieste a `googleapis.com`, per non toccare il progetto reale. Nel popup dell'emulatore attendere il caricamento prima di scegliere l'account.
- Secondo dev server senza toccare quello di Mirko: `npx vite --port 4179 --bypass-lock` in `apps/mobile`.
- Prove con web e mobile insieme: due `vite` temporanei (4178 in `apps/web`, 4179 in `apps/mobile`, `--strictPort`) dentro `emulators:exec`; la 5173 di solito è il dev server di Mirko.
- Nelle prove nel browser bloccare solo `*.googleapis.com`: il popup dell'emulatore Auth ha bisogno di `apis.google.com` e `unpkg.com`.
- Nei dev server temporanei lanciare `../../node_modules/.bin/vite`, non `npx vite`: fermando `npx` il server resta acceso.
- Prova della galleria con Playwright: attendere l'evento `filechooser` e passare un PNG disegnato su canvas. «Soldi personali» si seleziona con `getByText(..., { exact: true })`.
- Sorgenti della libreria Android della fotocamera: `ioncamera-android-1.1.0-sources.jar` da Maven Central (`io/ionic/libs/`).
