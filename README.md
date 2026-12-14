# Spese

PWA per la gestione delle spese di coppia, basata su Firebase (Hosting, Auth, Firestore, Storage, Cloud Functions in Node/TypeScript).

Per ora il repository contiene solo l'ambiente di sviluppo (devcontainer); l'app verrà aggiunta dopo.

## Cosa include il devcontainer

- Node.js 24 LTS con TypeScript (immagine ufficiale `devcontainers/typescript-node`)
- Firebase CLI e Java 21 (necessario agli emulatori Firestore/Storage)
- Git e GitHub CLI (`gh`), Claude Code
- Estensioni VS Code: ESLint, Prettier, Firebase (vsfire), GitHub Pull Requests, GitLens, EditorConfig, Claude Code
- Fuso orario `Europe/Rome`

## Requisiti

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (o Docker Engine)
- [VS Code](https://code.visualstudio.com/) con l'estensione **Dev Containers**

## Come si usa

1. Clona il repository: `git clone https://github.com/mmenik/spese.git`
2. Apri la cartella in VS Code e scegli **Reopen in Container** (la prima build richiede qualche minuto).
3. Nel terminale del container accedi ai servizi:
   ```bash
   firebase login --no-localhost   # account Firebase
   gh auth login                   # account GitHub
   claude                          # Claude Code (primo avvio: login)
   ```
4. Le credenziali restano nei volumi Docker del container (`spese-firebase-config`, `spese-claude-config`), non nel repository.

## Porte inoltrate

| Porta | Servizio |
|-------|----------|
| 5173 / 4173 | Dev server e preview (Vite) |
| 4000 | Emulator Suite UI |
| 4400 / 4500 | Emulator Hub / logging |
| 5000 | Hosting |
| 5001 | Functions |
| 8080 / 9150 | Firestore |
| 9099 | Auth |
| 9199 | Storage |
| 9005 | Callback di `firebase login` |

Quando ci sarà un `firebase.json`, gli emulatori si avviano con `firebase emulators:start`. Ricordati di impostare `"host": "0.0.0.0"` per ogni emulatore in `firebase.json`, altrimenti non saranno raggiungibili dal browser fuori dal container. Lo stesso vale per il dev server: `vite --host`.

## Segreti

Nessun segreto va committato. `.gitignore` esclude `.env*` (tranne `.env.example`) e le chiavi di service account. Per la configurazione web di Firebase usa variabili d'ambiente in un `.env.local` locale.

## Aggiornare gli strumenti

Versioni e immagine base si cambiano in `.devcontainer/devcontainer.json` (`build.args`). Dopo la modifica: **Dev Containers: Rebuild Container**.
