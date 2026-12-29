# CSPRNG 128-Bit Generator (PWA)

Progressive Web App (PWA) installabile e funzionante al 100% offline per la generazione di codici crittografici casuali a **128 bit** tramite la **Web Crypto API** (`window.crypto.getRandomValues`).

## Contenuto del pacchetto
- `index.html` — Interfaccia principale responsiva e accessibile.
- `styles.css` — Foglio di stile autonomo senza dipendenze esterne (funziona anche senza connessione internet).
- `app.js` — Logica crittografica CSPRNG, formattazione multipla, generatore massivo ed esportazione file.
- `manifest.json` — Web App Manifest configurato per l'installazione su desktop e mobile.
- `sw.js` — Service Worker con strategia *Cache-First* per il funzionamento completamente offline.
- `icons/icon-192.png` e `icons/icon-512.png` — Icone dell'applicazione per schermata Home e desktop.

## Come avviarla e installarla
I Service Worker e la Web Crypto API richiedono un **contesto sicuro** (`https://` oppure `http://localhost`):

1. Estrai l'archivio `.zip` in una cartella.
2. Avvia un server HTTP locale nella cartella estratta, ad esempio:
   - Con Python: `python3 -m http.server 8080`
   - Con Node.js: `npx serve .`
3. Apri il browser su `http://localhost:8080`.
4. Clicca sul pulsante **Installa App** nella barra superiore (o sull'icona di installazione nella barra degli indirizzi del browser) per installarla come app nativa desktop/mobile.
