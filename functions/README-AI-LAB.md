# AI Lab — configurazione per il responsabile del progetto

Questa integrazione è stata preparata ma **non è stata attivata né distribuita**.

## Componenti

- Il frontend usa Firebase Authentication e chiama la callable function `analyzeProblem`.
- La funzione si trova in `functions/index.js` e invia la richiesta a Claude tramite la Messages API.
- Il segreto `ANTHROPIC_API_KEY` viene letto dal backend con Firebase Secret Manager.
- Il modello configurato è `claude-haiku-5-5`.
- Limiti applicativi: testo massimo 1.000 caratteri e 2 richieste al giorno per account.
- La regione configurata è `europe-west1`.

## Prima di attivare

Un genitore/tutore o un adulto responsabile del progetto deve verificare i termini e gestire gli account, la fatturazione e le credenziali. Non inserire mai chiavi API in GitHub, nel frontend o in chat.

1. Verificare che il progetto Firebase `ideas-hub-57e75` sia configurato correttamente e che Google Authentication sia abilitato.
2. Verificare le regole Firestore già in uso. La collezione `aiUsage/{uid}` deve essere inaccessibile ai client: aggiungere alle regole esistenti, senza cancellare o sostituire le altre regole:

```text
match /aiUsage/{uid} {
  allow read, write: if false;
}
```

3. Verificare il piano di fatturazione Firebase. Il deploy di Cloud Functions richiede il piano Blaze; il piano è a consumo e può generare costi Google. Configurare budget e avvisi prima di distribuire.
4. Verificare i termini e i costi Anthropic API e creare la chiave soltanto attraverso un account autorizzato dell'adulto responsabile.
5. Dalla cartella del progetto, configurare il segreto:

```bash
firebase functions:secrets:set ANTHROPIC_API_KEY
```

6. Dopo test locali e revisione delle regole, distribuire solo la funzione:

```bash
firebase deploy --only functions:analyzeProblem
```

7. Verificare i log e provare i casi: utente non autenticato, input troppo corto, input valido, limite giornaliero, chiave non configurata e indisponibilità del provider.

## Costi e limiti

Il limite di due analisi al giorno è per account Firebase, non per persona o indirizzo IP. Non è una garanzia contro la creazione di account multipli o ogni forma di abuso. Prima di aprire il servizio al pubblico valutare Firebase App Check, un limite globale giornaliero e un monitoraggio dei consumi.

Firebase Cloud Functions richiede il piano Blaze per il deploy. Anche se esistono quote gratuite, il progetto resta collegato a un account di fatturazione e può generare addebiti. Non attivare la fatturazione senza approvazione esplicita dell'adulto responsabile.

## Privacy

Quando l'utente seleziona la casella di consenso, il testo del problema e la categoria del pubblico vengono trasmessi ad Anthropic per generare la risposta. Ideas Hub non salva il testo del prompt in Firestore. Prima del lancio pubblico aggiornare l'informativa privacy, descrivere il fornitore esterno, verificare i termini di trattamento dei dati e offrire un'alternativa senza invio esterno.

## Stato

Codice preparato nella branch `redesign/homepage-v1`. Nessun segreto è stato creato, nessun servizio AI è stato chiamato e nessuna funzione è stata distribuita.
