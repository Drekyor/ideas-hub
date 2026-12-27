# Test locali delle regole Firestore

Questa cartella contiene test automatici per `firestore.rules`. I test usano esclusivamente il progetto demo `demo-ideas-hub-rules` e l'emulatore locale: non si collegano al database di produzione e non richiedono chiavi API. Le dipendenze di test richiedono Node.js 24.12 o superiore; il runtime delle Cloud Functions resta separatamente su Node.js 22.

## Prerequisiti

- Node.js 24.12 o superiore (la suite usa `@firebase/rules-unit-testing` 6).
- Firebase CLI installata.
- Java JDK 25 o superiore per la versione corrente dell'emulatore Firestore.
- Connessione internet solo per scaricare dipendenze e componenti dell'emulatore la prima volta.

## Installazione

Dalla cartella `tests`:

```bash
npm install
```

Se non hai la Firebase CLI:

```bash
npm install -g firebase-tools
```

## Esecuzione

Dalla cartella principale del repository:

```bash
firebase emulators:exec --project demo-ideas-hub-rules --only firestore "npm --prefix tests test"
```

L'emulatore carica il file `firestore.rules` indicato in `firebase.json`, esegue i test e si arresta al termine.

## Copertura

- Lettura pubblica e pubblicazione autenticata delle idee.
- Validazione categoria e campi ammessi.
- Divieto di modifiche arbitrarie ai contatori.
- Creazione, lettura e cancellazione dei commenti.
- Proprietà dei commenti e protezione dall'impersonificazione.
- Like/dislike e aggiornamento atomico dei contatori.
- Privacy delle reazioni personali.
- Divieto di accesso client a `aiUsage`.

## Importante

I test sono stati aggiunti al repository ma devono essere eseguiti con l'emulatore prima di considerare le regole verificate. Un test fallito richiede di correggere le regole o il test, non di indebolire i controlli per farlo passare. Non distribuire le regole in produzione sulla sola base della presenza di questi file.
