# HANDOFF

Passaggio di consegne tra sessioni. Regole e progetto stanno in `CLAUDE.md`; qui solo lo stato del lavoro.

## 1. Stato (28-12-2026)

- **Fase 1 (Scheletro) in corso**: fatti i preliminari e il punto 1 (workspaces e configurazione).
- `lint`, `typecheck`, `test` e `format:check` passano; `test` non ha ancora test da eseguire. `build` fallisce con "No workspaces found": è atteso finché non ci sono app e pacchetti.
- Non esistono ancora app, pacchetti e `firebase.json`: `dev:web`, `dev:mobile`, `build` e `android:sync` aspettano il punto 2, `emulators` e `test:rules` il punto 3.
- **Da committare** (lo fa l'utente): tutto il punto 1 e questo file. Messaggio proposto: `Aggiungi workspaces e configurazione di base`.

## 2. Decisioni prese

- **Si lavora su `main`**, senza branch né PR, e i commit li fa l'utente: scelta sua, già riportata in `CLAUDE.md`.
- **Un punto del piano alla volta**: si implementano solo quelli richiesti dall'utente.
- **Porte di Functions (5001) e Storage (9199)**: da togliere dal devcontainer, perché i due servizi sono esclusi dal progetto. Non ancora fatto.
- **`toba.vsfire`**: da togliere dal devcontainer senza sostituta, perché è deprecata. Non ancora fatto.
- **Fine riga LF** per tutti i file, imposta da `.gitattributes` (CRLF solo per i `*.bat`).
- **Ionic**: scaffolding minimale manuale, non lo starter ufficiale.
- **Prettier** non tocca i file Markdown né `.devcontainer/`.

## 3. Punti aperti

1. **Fase 1, punto 2 – App e pacchetti**: `apps/web` (React 19, MUI 9, porta 5173) e `apps/mobile` (Ionic 9, React Router 7.18, Capacitor 9.2, porta 4173, con `android/` generato e versionato), ciascuna con una pagina segnaposto; `packages/shared`, `firebase` e `ocr` con `index.ts` vuoto e un test di fumo; `tests/rules`. Aggiungere app e pacchetti ai riferimenti di `tsconfig.json` e togliere `passWithNoTests` da `vitest.config.ts`.
2. **Punto 3 – Firebase**: `firebase.json` con emulatori Auth, Firestore e Hosting su `0.0.0.0`, `.firebaserc` con solo `demo-spese`, regole che negano tutto e relativi test, `vitest.rules.config.ts` (già usato dallo script `test:rules`), indici vuoti, `.env.example`.
3. **Punto 4 – Sicurezza e ambiente**: `.gitignore` (`google-services.json`, `*.jks`, `*.keystore`), porte 5001 e 9199 e `toba.vsfire` via dal devcontainer, nome "Firebase PWA" da cambiare, riferimenti nei commenti del Dockerfile, README da riscrivere. Poi l'utente fa il rebuild del container.
4. **Punto 5 – Verifica**: `lint`, `typecheck`, `test`, `build`, `test:rules`, `android:sync`; avvio delle due app e degli emulatori. Il controllo visivo nel browser lo fa l'utente. Poi fermarsi per la revisione.
5. **Prima della fase 2**: le tre domande in fondo alla sezione "Fasi" di `CLAUDE.md`.

## 4. File toccati

Nell'ultima sessione solo `HANDOFF.md`. Da quella precedente, ancora da committare:

- `package.json`, `package-lock.json`: workspaces, script e dipendenze di sviluppo.
- `tsconfig.base.json`, `tsconfig.json`: opzioni comuni; il secondo controlla solo i file di configurazione.
- `eslint.config.js`, `.prettierrc.json`, `.prettierignore`, `vitest.config.ts`: qualità e test.
- `.gitattributes`: fine riga.
- `CLAUDE.md`: solo la riga "Stato attuale".

## 5. Comandi utili

- Se Git segnala "dubious ownership" (lo esegue l'utente): `git config --global --add safe.directory /workspaces/ng-spese`
- Per aggiornare questo file, **prima** di `/clear`: `/regole-mirko:handoff`. Il suo hook blocca i comandi Bash che contengono operazioni Git non permesse, anche se sono solo testo: per scrivere documenti usare Write.
