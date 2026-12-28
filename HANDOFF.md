# HANDOFF

Passaggio di consegne tra sessioni. Regole e progetto stanno in `CLAUDE.md`; qui solo lo stato del lavoro.

## 1. Stato (28-12-2026)

- **Fase 1 (Scheletro) in corso**: fatto solo il punto 0, i preliminari. Tutti i file sono a LF.
- Non esiste ancora codice: niente `package.json`, app, pacchetti o `firebase.json`. I comandi `npm` di `CLAUDE.md` non funzionano ancora.
- Nel container ci sono Node 24, npm 11, Firebase CLI 16 e Java 21 (solo JRE).
- **Da committare** (lo fa l'utente): `CLAUDE.md`, `.devcontainer/devcontainer-lock.json` e, se lo si vuole nel repository pubblico, `HANDOFF.md`.

## 2. Decisioni prese

- **Si lavora su `main`**, senza branch né PR, e i commit li fa l'utente: scelta sua, già riportata in `CLAUDE.md`.
- **Un punto del piano alla volta**: si implementano solo quelli richiesti dall'utente.
- **Porte di Functions (5001) e Storage (9199)**: da togliere dal devcontainer, perché i due servizi sono esclusi dal progetto. Non ancora fatto.
- **Fine riga LF** per tutti i file.
- **Ionic**: scaffolding minimale manuale, non lo starter ufficiale.

## 3. Punti aperti

1. **Fase 1, punto 1 – Workspaces e configurazione**: `package.json` radice con gli script di `CLAUDE.md`, `tsconfig.base.json` strict, ESLint flat config, Prettier, Vitest. Prima verificare le versioni con `npm view`.
2. **Punto 2 – App e pacchetti**: `apps/mobile` (porta 4173, con `android/` generato e versionato) e `apps/web` (porta 5173), ciascuna con una pagina segnaposto; `packages/shared`, `firebase` e `ocr` con `index.ts` vuoto e un test di fumo; `tests/rules`.
3. **Punto 3 – Firebase**: `firebase.json` con emulatori Auth, Firestore e Hosting su `0.0.0.0`, `.firebaserc` con solo `demo-spese`, regole che negano tutto, indici vuoti, `.env.example`.
4. **Punto 4 – Sicurezza e ambiente**: `.gitignore` (`google-services.json`, `*.jks`, `*.keystore`), porte 5001 e 9199 via dal devcontainer, nome "Firebase PWA" da cambiare, riferimenti nei commenti del Dockerfile, README da riscrivere.
5. **Punto 5 – Verifica**: `lint`, `typecheck`, `test`, `build`, `test:rules`, `android:sync`; avvio delle due app e degli emulatori. Il controllo visivo nel browser lo fa l'utente. Poi fermarsi per la revisione.
6. **Da decidere – estensione VS Code**: `toba.vsfire` nel devcontainer è deprecata. Proposta senza risposta: sostituirla con `julindm.firestore-security-rules-lsp` (poco diffusa, non provata) oppure toglierla e basta.
7. **Da decidere – `.gitattributes`** con `* text=auto eol=lf` ed eccezione `*.bat eol=crlf`, per evitare il ritorno dei CRLF da Windows. Proposto, non aggiunto.
8. **Prima della fase 2**: le tre domande in fondo alla sezione "Fasi" di `CLAUDE.md`.

## 4. File toccati

- `HANDOFF.md`: creato in questa sessione.
- `CLAUDE.md` (sessione precedente): regole su `main`, commit e revisione di fine fase.
- `.devcontainer/devcontainer-lock.json`: lock delle feature del devcontainer, non ancora tracciato.

## 5. Comandi utili

- Se Git segnala "dubious ownership" (lo esegue l'utente): `git config --global --add safe.directory /workspaces/ng-spese`
- Per aggiornare questo file, **prima** di `/clear`: `/regole-mirko:handoff` (plugin installato in questa sessione). Il suo hook blocca i comandi Bash che contengono operazioni Git non permesse, anche se sono solo testo: per scrivere documenti usare Write.
