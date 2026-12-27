# Ideas Hub

**Dall'idea alla realtà.** Ideas Hub è un prototipo web per condividere idee, esplorare proposte della community e trasformare problemi in schede di progetto.

> **Stato:** sviluppo in corso. Questa versione è su un ramo di redesign e non è stata pubblicata sul sito live. Le pagine Privacy e Community sono bozze; l'AI Lab è disabilitato finché non vengono completate le verifiche di configurazione e sicurezza.

## Funzionalità presenti nel ramo di sviluppo

- Homepage responsive con sezioni Esplora, Pubblica, AI Lab, Progetti e Account.
- Ricerca, filtri per categoria e ordinamento delle idee.
- Commenti e reazioni con autenticazione Google.
- Segnalazione di idee e commenti.
- Area Account con elenco delle proprie idee e modifica di titolo e descrizione.
- Esportazione JSON delle idee pubblicate dall'account e dei progetti salvati nell'AI Lab.
- Progetti AI privati per proprietario.
- Coda di moderazione riservata a utenti con custom claim Firebase `moderator: true`.
- Regole Firestore e test automatici nel Firebase Emulator.

## Stack

- HTML, CSS e JavaScript.
- Firebase Authentication e Cloud Firestore.
- Firebase Cloud Functions v2 per l'integrazione AI lato server.
- Anthropic API prevista per l'AI Lab; non attivata in produzione.
- Cloudflare Pages per l'hosting statico previsto (piano gratuito, sottodominio `pages.dev`).

## Anteprima locale

Dalla cartella principale del repository:

```bash
npm run build
python3 -m http.server 8000 --directory dist
```

Apri `http://localhost:8000`. La cartella `dist/` contiene soltanto le pagine pubbliche e gli header statici; non include sorgenti backend, test o documentazione interna. L'anteprima statica non sostituisce la configurazione Firebase e alcune funzioni richiedono un dominio autorizzato.

## Test automatici

Prerequisiti: Node.js compatibile con il progetto, Java per il Firestore Emulator e Firebase CLI.

```bash
npm install --prefix tests --no-audit --no-fund
firebase emulators:exec --project demo-ideas-hub-rules --only firestore "npm --prefix tests test"
```

La suite include test delle Firestore Security Rules e controlli statici sugli script, ID HTML, etichette accessibili, pagine informative, navigazione mobile e inserimento sicuro dei contenuti. GitHub Actions esegue la stessa suite nelle push al ramo di sviluppo e nelle pull request verso `main`.

## Sicurezza e privacy: limiti attuali

- Le idee e i commenti sono pubblici. Non pubblicare recapiti, credenziali o informazioni personali.
- I progetti AI sono privati secondo le regole Firestore; le segnalazioni non sono leggibili dagli utenti ordinari.
- Il client non può assegnare ruoli di moderazione. I custom claims devono essere gestiti da un amministratore fidato in un ambiente server protetto.
- Le idee create prima dell'introduzione di `authorUid` non vengono attribuite automaticamente.
- La cancellazione delle idee non è disponibile: prima serve un processo backend che gestisca anche commenti, reazioni, segnalazioni e criteri di conservazione.
- L'esportazione JSON copre le idee attribuite all'account e i progetti AI salvati; non è una copia completa di log, segnalazioni o dati detenuti dai fornitori.
- Le pagine `privacy.html` e `community.html` sono bozze da completare e approvare prima di raccogliere dati da utenti reali.
- L'AI Lab richiede App Check correttamente configurato, verifica del modello e dei prezzi, consenso informato e test end-to-end. La chiave Anthropic deve restare in un secret server-side.

## Prima di un rilascio pubblico

Consulta [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) e [AI_LAB_SETUP.md](AI_LAB_SETUP.md). Sono necessari test end-to-end, revisione delle regole, procedura per richieste privacy e cancellazione, moderazione operativa, revisione dell'informativa e test su dispositivi reali.

Configurazione di account cloud, fatturazione, chiavi API e distribuzione deve essere gestita dal proprietario del progetto o da un adulto responsabile. Verifica inoltre i requisiti di età e i termini di ciascun servizio. Non inserire mai segreti nel repository o nel codice del browser.

## Hosting gratuito e anteprima online

La destinazione scelta per una prima anteprima senza acquistare un dominio è Cloudflare Pages, con il nome progetto preferito `ideas-hub-community` e URL previsto `https://ideas-hub-community.pages.dev`. È un sottodominio gratuito del provider, non un dominio `.com` di proprietà. Il nome è soggetto alla disponibilità effettiva quando viene creato il progetto e non è ancora stato riservato.

Configurazione Cloudflare Pages: repository `Drekyor/ideas-hub`, produzione su `main`, framework `None`, comando build `npm run build`, directory output `dist`. Lasciare `main` come branch di produzione: la PR/branch `redesign/homepage-v1` deve essere mostrata soltanto tramite un deployment Preview, non pubblicata come produzione. La build copia in `dist/` soltanto `index.html`, `privacy.html`, `community.html` e `_headers`.

La configurazione del progetto Cloudflare richiede un account e l'autorizzazione del titolare del repository; un adulto responsabile deve gestire l'account e approvare i termini. Non inserire token Cloudflare o altri segreti nel repository. L'anteprima non equivale al lancio: Firebase Auth richiede che il dominio preview venga autorizzato e App Check va configurato separatamente. AI Lab, autenticazione e scrittura dati non vanno considerati operativi finché non superano i test end-to-end.

## Sviluppo

Il ramo di lavoro è `redesign/homepage-v1`. Le modifiche non vengono pubblicate automaticamente sul sito live: merge e deploy richiedono una decisione separata e una verifica finale.
