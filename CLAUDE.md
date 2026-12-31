# CLAUDE.md

Guida per Claude Code che lavora in questo repository, di norma dentro il devcontainer.
Rispondi, scrivi documentazione, commit e testi dell'interfaccia **in italiano**.

## Il progetto

App per la gestione delle spese di una coppia (due utenti, telefoni Android). Sostituisce un foglio Excel.

- **App mobile** (Android), volutamente minimale: scansione di uno scontrino, ricevuta o fattura con riepilogo dei dati estratti e convalida; inserimento manuale senza documento; elenco **in sola lettura** delle spese della famiglia degli ultimi 7 giorni. Nient'altro. È **personale**: le spese inserite risultano sempre pagate da chi ha fatto l'accesso.
- **Web app**: gestione della famiglia (creazione, modifica, eliminazione), gestione e visualizzazione dei dati (elenco, filtri, inserimento e modifica, anche di chi ha pagato, saldo, grafici, export CSV).
- I dati sono **condivisi tra i due partner** e sincronizzati tramite Firebase.

### Ambito della prima parte

- Solo il piano gratuito **Spark** di Firebase: Auth, Firestore (con persistenza offline) e Hosting.
- **Niente Cloud Storage e niente Cloud Functions.** Tutta la logica sta nelle app: OCR, estrazione dei dati, calcoli, report ed export.
- Si salvano **solo i dati estratti e convalidati, mai le immagini**. La foto serve all'OCR e al riepilogo, poi va eliminata.
- Archiviazione dei documenti e codice lato server sono rimandati a una parte successiva, che deciderà l'utente. Non predisporre codice, campi o cartelle per quel momento.

Stato attuale: esistono il devcontainer, la configurazione di base del monorepo (workspaces, TypeScript, ESLint, Prettier, Vitest), le due app (`apps/web`, `apps/mobile` con `android/` generato), il pacchetto `shared` con schemi, denaro, date, saldo e categorie iniziali, il pacchetto `firebase` con inizializzazione, converter, accesso ai dati e login Google (popup nella web app, nativo nell'app Android, provato sull'emulatore), la gestione della famiglia e delle categorie nella web app, l'inserimento manuale nell'app mobile con salvataggio offline e l'elenco delle spese dell'ultima settimana, il pacchetto `ocr` con riconoscimento (Tesseract.js) e parser del testo, la scansione nell'app mobile (fotocamera o galleria, riepilogo e convalida; manca l'eliminazione dei file temporanei della foto), la configurazione Firebase, le regole Firestore con i relativi test e i dati di esempio per gli emulatori. Il resto di questo file è il progetto da realizzare, a fasi. Aggiorna questo file quando la realtà cambia.

## Regole di dominio

- **Chi ha pagato** (`pagatoDa`): nell'app mobile è sempre la persona che ha fatto l'accesso, senza possibilità di scelta; nella web app si sceglie e si può modificare. Il vincolo sta nelle interfacce: le regole Firestore non distinguono le due app e accettano entrambi i membri.
- Ogni spesa ha una **fonte**: `contoComune` oppure `personale` (conto, carta o contanti di chi ha pagato).
- Spesa dal **conto comune**: è già ripartita tra i due, **non modifica il saldo**.
- Spesa da **fonte personale**: l'altro partner deve a chi ha pagato la propria quota. Ripartizione predefinita 50/50, modificabile sulla singola spesa.
- Il **saldo** dice chi è in credito, chi in debito e di quanto. Un **pareggio** è un rimborso tra i partner con mezzi personali e riduce il debito.
- Il saldo si **calcola** da spese e pareggi con una funzione pura in `packages/shared`. Non salvarlo come campo da aggiornare a mano.
- Importi sempre in **centesimi interi** (`importoCent`), mai in virgola mobile. Se una quota non è divisibile, il centesimo di resto resta a carico di chi ha pagato.
- La data della spesa è una stringa `AAAA-MM-GG` (giorno di calendario, senza fuso). I timestamp tecnici usano `serverTimestamp()`.

## Stack

| Ambito | Scelta |
|---|---|
| Linguaggio | TypeScript `strict`, monorepo con **npm workspaces** |
| Mobile | Ionic React + Capacitor (solo Android) |
| Web | React + Vite, Material UI, Recharts |
| Backend | Firebase, piano Spark: Auth (Google), Firestore, Hosting |
| OCR | Tesseract.js **sul dispositivo**, lingua `ita`, più regole ed espressioni regolari |
| Validazione | Zod, con schemi in `packages/shared` |
| Test e qualità | Vitest, `@firebase/rules-unit-testing`, ESLint (flat config), Prettier |

Vincoli di versione verificati a dicembre 2026. Ricontrollali con `npm view <pacchetto> peerDependencies` prima di aggiornare:

- **TypeScript 6.0.x**, non 7: `typescript-eslint` 8 richiede `<6.1.0`.
- **React Router 7** (`>=7.15 <8`), non 8: è il limite di `@ionic/react-router` 9. Usa la 7 anche nella web app.
- **Capacitor 9** richiede Node 24 e, per compilare, Android Studio 2026.1.4 o successivo; `minSdk` 26.

## Struttura delle cartelle

```
apps/
  mobile/            Ionic React + Capacitor
    android/         progetto nativo generato da Capacitor (va committato)
    src/
  web/               React + Vite + Material UI
    src/
packages/
  shared/            tipi, schemi Zod, calcolo del saldo, denaro, date, CSV (nessuna dipendenza da React o Firebase)
  firebase/          inizializzazione SDK, converter Firestore, accesso ai dati
  ocr/               involucro di Tesseract.js e parser testo -> dati estratti
tests/rules/         test delle regole Firestore
scripts/             dati di esempio per gli emulatori (`npm run seed`)
firebase.json
firestore.rules
firestore.indexes.json
.env.example
```

`.gitignore` esclude `lib/` e `build/`: non usare questi nomi per cartelle di sorgenti, altrimenti i file non vengono committati.

## Comandi

Da definire nel `package.json` radice durante la fase 1, con questi nomi:

```bash
npm install
npm run dev:web        # Vite con --host, porta 5173
npm run dev:mobile     # app mobile nel browser, con --host, porta 4173
npm run emulators      # emulatori Firebase, progetto demo-spese
npm run seed           # dati di esempio, con gli emulatori avviati (cancella quelli presenti)
npm run lint
npm run typecheck
npm test               # Vitest, unità
npm run test:rules     # regole, tramite firebase emulators:exec
npm run build
npm run android:sync   # build dell'app mobile + npx cap sync android
```

Prima di considerare finito un lavoro: `lint`, `typecheck`, `test` e `build` devono passare, più `test:rules` se hai toccato regole o modello dati.

## Ambiente: cosa sapere

- **Emulatori**: in `firebase.json` imposta `"host": "0.0.0.0"` per ciascuno, altrimenti non si raggiungono da fuori del container. Le porte sono in `.devcontainer/devcontainer.json`. Usa l'id progetto `demo-spese`: il prefisso `demo-` impedisce di toccare risorse reali. Servono solo gli emulatori Auth, Firestore e Hosting.
- **Progetto Firebase reale**: nuovo e dedicato a quest'app (nome suggerito `ng-spese`), creato dall'utente. Non usare mai altri progetti Firebase del suo account: prima di ogni comando che tocca risorse reali controlla il progetto attivo con `firebase use`. La configurazione web sta in `.env.local`, fuori dal repository.
- **Android**: il container non ha l'SDK Android e contiene solo un JRE. Qui si esegue `npm run android:sync`; l'APK si compila **sull'host** con Android Studio, aprendo `apps/mobile/android`. Non provare a compilare con Gradle nel container.
- **Verifica dell'app Android**: nelle fasi intermedie l'utente la prova sull'**emulatore di Android Studio** (immagine con Google Play); il **telefono reale** si prova nella fase 6. Non dichiarare nulla funzionante sulla base del solo browser; fino alla fase 6, fotocamera, login nativo e velocità dell'OCR restano da confermare sul telefono.

## Modello dati (Firestore)

```
famiglie/{famigliaId}                 nome, membri: [email, email], nomi? (email -> nome da mostrare)
  spese/{spesaId}
  pareggi/{pareggioId}                da, a (email), importoCent, data, nota?
  categorie/{categoriaId}             nome, colore, ordine, attiva, icona? (un'emoji)
```

Campi di una spesa: `data`, `importoCent`, `descrizione`, `categoriaId`, `pagatoDa` (email), `fonte`, `quote` (mappa email -> centesimi, la somma è `importoCent`), `origine` (`manuale` | `scansione`), `fornitore?`, `partitaIva?`, `ivaCent?`, `creatoDa` (uid), `creatoIl`, `modificatoIl`.

Una persona si identifica con l'**email del suo account Google**, sempre in minuscolo. Una famiglia ha **due** membri e una persona usa **una sola** famiglia.

Nessuna immagine nel database, nemmeno codificata in base64.

### Regole di sicurezza

- Tutto negato per impostazione predefinita. Accesso solo a utenti autenticati la cui email **verificata** è in `membri` di quella famiglia. **Entrambi** i membri leggono e modificano le spese comuni: non isolare i dati per singolo utente.
- Qualsiasi account Google può creare una famiglia di cui fa parte; solo un membro la modifica o la elimina, e nessuno può togliere sé stesso. Si gestisce **solo dalla web app**.
- Membri ed eliminazione sono bloccati se esistono spese o pareggi. Le regole non possono verificarlo: lo controlla `packages/firebase`.
- Le regole non possono garantire una sola famiglia per persona (un estraneo potrebbe indicare un'email altrui): se ne risulta più di una, le app **non ne scelgono nessuna** e la web app permette di eliminare quella di troppo.
- Le regole validano anche i dati: campi ammessi, tipi, `importoCent` intero positivo, `creatoDa == request.auth.uid` in creazione e immutabile dopo.
- Ogni regola ha test sia del caso consentito sia di quello negato (utente anonimo, utente esterno alla famiglia).

## Indicazioni tecniche

**Offline**
- Attiva la cache persistente con `initializeFirestore` e `persistentLocalCache`.
- Senza rete la promise di `setDoc`/`addDoc` non si risolve finché il server non conferma: non bloccare l'interfaccia in attesa. Genera l'id lato client, scrivi e mostra "da sincronizzare".

**Login Google su Android**
- Il popup dell'SDK web non è affidabile nella WebView. Usa `@capacitor-firebase/authentication` con `skipNativeAuth: true`, poi passa l'`idToken` a `signInWithCredential` dell'SDK JS, così Firestore risulta autenticato.

**Fotocamera**
- `@capacitor/camera`: usa `takePhoto` e `chooseFromGallery`. `getPhoto` è deprecato.
- Non salvare la foto scattata nella galleria. Elimina i file temporanei dopo la convalida o l'annullamento, senza toccare le immagini originali scelte dalla galleria.

**OCR**
- Includi nell'app worker, core e dati della lingua (`workerPath`, `corePath`, `langPath`). I valori predefiniti li scaricano da una CDN e offline non funzionerebbero. I dati italiani sono nel pacchetto `@tesseract.js-data/ita`: preferisci la variante `4.0.0_best_int` (circa 1,6 MB).
- Prima del riconoscimento: correggi l'orientamento, ridimensiona, converti in scala di grigi e aumenta il contrasto.
- Il parser è una funzione pura `testo -> DatiEstratti`; ogni campo può mancare e porta un'indicazione di affidabilità.
  - **Totale**: cerca `TOTALE COMPLESSIVO`, `TOTALE`, `IMPORTO PAGATO`; escludi `SUBTOTALE`, `RESTO`, `CONTANTE` e la riga dell'IVA. Tollera virgola o punto decimale e spazi spuri.
  - **Data**: `GG/MM/AAAA`, `GG-MM-AA`, `GG.MM.AAAA`; scarta date impossibili o future.
  - **IVA**: `DI CUI IVA`, `TOTALE IVA`; deve essere minore del totale.
  - **Partita IVA**: 11 cifre con **cifra di controllo valida**.
- Precisione media accettata: non inventare valori. Un campo incerto resta vuoto o evidenziato e l'utente lo corregge. **Nessuna spesa da scansione si salva senza convalida.**
- Nessun servizio OCR o IA a pagamento.

**Export CSV**: separatore `;`, decimali con la virgola, UTF-8 con BOM (Excel italiano). Neutralizza le celle di testo che iniziano con `=`, `+`, `-` o `@`.

**Senza server**: nessun codice fidato gira lato server, quindi ogni vincolo sui dati va imposto dalle regole Firestore, non solo dall'interfaccia. La logica comune alle due app sta in `packages/`.

**Costi**: resta entro le quote gratuite di Spark. Evita letture inutili: filtra per periodo e non rileggere intere raccolte a ogni apertura. Se una soluzione richiede il piano Blaze, fermati e chiedi.

## Convenzioni

- Termini di dominio in italiano (`spesa`, `saldo`, `pareggio`), termini tecnici in inglese (`useSpese`, `SpesaRepository`). Componenti in `PascalCase`, funzioni e variabili in `camelCase`, file non componenti in `kebab-case`.
- Niente `any`; usa `unknown` e valida con Zod i dati che arrivano da Firestore o dall'OCR.
- Componenti senza chiamate dirette a Firestore: passano da `packages/firebase`.
- La logica condivisa sta in `packages/`, non duplicata tra mobile e web. Il modulo di convalida della scansione e quello manuale sono lo stesso componente, precompilato o vuoto.
- Importi e date mostrati con `Intl` in `it-IT`, valuta EUR.
- Test obbligatori per saldo, denaro, parser OCR, CSV e regole di sicurezza.
- Si lavora direttamente su `main`, senza branch né pull request. I commit li fa l'utente: lascia le modifiche nella working copy e indica cosa c'è da committare, con un messaggio proposto (piccolo, all'imperativo e in italiano, es. `Aggiungi calcolo del saldo`).
- Il repository usa oggetti **SHA-256**: se un clone o uno strumento Git segnala un errore di "hash algorithm", la causa è questa.

## Fasi

Procedi **una fase alla volta**, in ordine. Prima di scrivere codice proponi un piano breve; a fine fase fermati per la revisione.

1. **Scheletro**: workspaces, configurazione TypeScript/ESLint/Prettier/Vitest, app mobile e web che si avviano, `firebase.json` con emulatori, regole che negano tutto, `.env.example`, comandi sopra. Aggiungi a `.gitignore` `google-services.json`, `*.jks` e `*.keystore`. Allinea il README, che parla ancora di PWA, Storage e Cloud Functions. *Fatto quando*: tutti i comandi passano e le due app si aprono nel browser.
2. **Modello dati**: tipi e schemi Zod, calcolo del saldo, converter, login Google, regole Firestore, dati di esempio per gli emulatori. *Fatto quando*: test di saldo e regole passano.
3. **Inserimento manuale** (mobile): prima la pagina delle categorie nella web app (anticipata dalla fase 5), perché il modulo ne ha bisogno; poi login, modulo, salvataggio offline, primo APK. *Fatto quando*: una spesa inserita in modalità aereo si sincronizza al ritorno della rete, verificato dall'utente sull'emulatore.
4. **Scansione** (mobile): fotocamera e galleria, OCR locale, riepilogo con campi incerti evidenziati, convalida, salvataggio dei soli dati ed eliminazione della foto. *Fatto quando*: il flusso completo funziona sull'emulatore, anche offline, e non restano immagini salvate dall'app.
5. **Web app**: elenco con filtri, inserimento, modifica ed eliminazione, categorie, saldo e pareggi, grafici per mese, categoria e persona, export CSV, configurazione di Hosting. *Fatto quando*: tutte le funzioni sono utilizzabili sugli emulatori e il deploy è pronto da confermare.
6. **Prova sul telefono reale** (mobile): installazione dell'APK, login nativo, inserimento manuale in modalità aereo con successiva sincronizzazione, scansione di documenti veri con fotocamera e galleria, qualità e velocità dell'OCR, eliminazione delle foto; poi le correzioni emerse. *Fatto quando*: l'utente conferma sul telefono che i due flussi funzionano, anche offline, e che non restano immagini salvate dall'app.

### Decisioni dell'utente per la fase 2

- Categorie iniziali: le 11 di `CATEGORIE_INIZIALI` in `packages/shared`.
- Ripartizione predefinita 50/50 confermata.
- Nessuna importazione dello storico dall'Excel.
- Modifica ed eliminazione delle spese solo dalla web app; l'app mobile inserisce soltanto, e solo a nome di chi ha fatto l'accesso; mostra in sola lettura le spese dell'ultima settimana, di entrambi. La web app permette anche di aggiungerle, per entrambi.
- Le categorie non si eliminano, si disattivano.

## Cosa non fare

- **Nessun segreto nel repository, che è pubblico**: niente `.env`, chiavi di service account, token, keystore Android o `google-services.json`. La configurazione sta in `.env.local`, i nomi delle variabili in `.env.example`.
- Ricorda che le variabili `VITE_*` finiscono nel codice distribuito: mai metterci segreti. A proteggere i dati sono le regole di sicurezza, non la configurazione web di Firebase.
- Nessun dato personale nel repository: niente nomi, email, uid, scontrini o spese reali. Per i test usa testi e immagini inventati.
- Non eseguire `firebase deploy`, né scrivere su un progetto Firebase reale, senza richiesta esplicita dell'utente.
- Non allentare le regole di sicurezza per far funzionare qualcosa (mai `allow read, write: if true`).
- Non aggiungere funzioni all'app mobile oltre a quelle previste (scansione, inserimento manuale, elenco in sola lettura dell'ultima settimana): il resto va nella web app.
- Non usare Cloud Storage, Cloud Functions o altri servizi che richiedono il piano Blaze.
- Non aggiungere iOS, altri backend, servizi a pagamento o dipendenze pesanti senza chiedere.
- Non saltare o disattivare test per far passare una verifica.
