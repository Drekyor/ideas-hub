# AI Lab — configurazione e verifiche

## Stato

Il codice del collegamento a Claude è presente nel ramo `redesign/homepage-v1`, ma **non è stato distribuito**. L'AI Lab richiede Firebase Authentication, Cloud Functions, Firestore e una chiave API Anthropic configurata come secret lato server.

## Architettura

- Il browser chiama la callable Firebase `analyzeProblem`.
- La funzione richiede un utente autenticato con Firebase Authentication.
- La chiave Anthropic viene letta da un secret Firebase e non viene mai inviata al browser.
- Il codice contiene attualmente l'identificatore `claude-haiku-5-5` come configurazione candidata. Va confermato nella documentazione Anthropic e provato con una chiamata di test prima del rilascio; non è stato verificato con una chiamata live.
- La funzione valida il pubblico e la lunghezza della descrizione (25–1000 caratteri).
- Limite applicativo: 2 richieste al giorno per UID e intervallo minimo di 30 secondi.
- Se la chiamata al provider fallisce, la prenotazione della quota viene restituita.
- Il testo inviato a Claude non viene salvato dal codice della funzione. Il conteggio d'uso è salvato in `aiUsage/{uid}`.

## Prima di qualsiasi attivazione

Questa configurazione può comportare costi e trattamento di dati da parte di un servizio esterno. La configurazione dell'account, dei pagamenti, delle chiavi e della distribuzione deve essere gestita dal proprietario adulto del progetto o da un adulto responsabile.

Checklist obbligatoria:

1. Verificare che il progetto Firebase sia configurato correttamente e che il piano richiesto per Cloud Functions sia disponibile. La documentazione Firebase indica che per distribuire Cloud Functions è necessario il piano Blaze. Alcune quote possono rientrare in soglie senza costo, ma Blaze non equivale a un tetto massimo garantito della spesa.
2. Un adulto responsabile deve configurare un budget e avvisi di spesa nel progetto cloud prima di abilitare chiamate reali. Il budget/avviso non è un interruttore istantaneo che garantisce l'arresto della spesa.
3. Configurare la chiave Anthropic come secret server-side. Non inserirla mai in `index.html`, GitHub, log o file pubblici.
4. Verificare che le regole Firestore neghino completamente al client lettura e scrittura della collezione `aiUsage`. Il ramo contiene `firestore.rules`; la suite automatica verifica che `aiUsage` sia inaccessibile ai client e che i progetti salvati siano privati per proprietario.
5. Configurare e testare Firebase App Check prima della produzione: la callable ora richiede App Check (`enforceAppCheck: true`). Il frontend contiene l'inizializzazione reCAPTCHA Enterprise ma la site key è ancora vuota: fino alla configurazione del provider in Firebase Console e all'inserimento della site key, l'AI Lab resta intenzionalmente bloccato. Il limite per UID non impedisce abusi tramite account multipli; serve una protezione anti-abuso aggiuntiva.
6. Verificare l'informativa privacy e il consenso: la descrizione viene inviata ad Anthropic per l'elaborazione. Non inserire nomi, contatti, credenziali o dati sensibili.
7. Testare autenticazione, quota, errori del provider, risposta JSON e layout su desktop e mobile nell'ambiente di test.
8. Non distribuire su produzione finché revisione del codice, regole Firestore, privacy e limiti di spesa non sono stati approvati.

## Costi

Il costo totale dipende dal modello Anthropic effettivamente disponibile, dal numero di token, dalle condizioni del provider e dall'infrastruttura Firebase/Google Cloud. Non assumere che il limite applicativo per utente equivalga a un tetto di spesa. Verificare i prezzi e l'identificatore del modello direttamente nella documentazione e nella console ufficiali prima di abilitare l'integrazione.

## Limiti noti

- Il limite di 2 richieste è per account Firebase e giorno UTC; non è un limite globale di spesa né impedisce la creazione di più account.
- Il limite di istanze riduce la concorrenza della funzione, ma non imposta un tetto monetario.
- La quota viene prenotata prima della chiamata e restituita in caso di errore rilevato; una richiesta che il provider ha elaborato ma la cui risposta si perde potrebbe comunque avere un costo.
- Le analisi sono bozze di supporto alla progettazione, non verifiche di mercato, consulenze professionali o garanzie di fattibilità.
- Le analisi possono essere salvate nella sottocollezione privata `users/{uid}/projects`; la UI permette visualizzazione, rinomina ed eliminazione. Le regole limitano lettura, modifica e cancellazione al proprietario.

## Fonti tecniche

- Claude Haiku 5.5: https://platform.claude.com/docs/en/models/haiku-5-5/overview
- Firebase Cloud Functions: https://firebase.google.com/docs/functions
- Firebase Cloud Functions — FAQ e costi: https://firebase.google.com/docs/functions/faq-and-troubleshooting
- Firebase Cloud Functions — piano e deployment: https://firebase.google.com/docs/functions/get-started


## Segnalazioni e moderazione community

La UI permette agli utenti autenticati di segnalare un'idea o un commento scegliendo una categoria predefinita (spam, molestie, contenuto inappropriato, informazioni potenzialmente fuorvianti, altro). Il client crea un documento deterministico in `reports`, così lo stesso account non può inviare più segnalazioni per lo stesso contenuto.

Le regole Firestore consentono soltanto la creazione autenticata, verificano che il reporter corrisponda all'UID autenticato e che lo stato iniziale sia `pending`. I client non possono leggere, modificare o cancellare segnalazioni. La revisione deve essere eseguita da una persona autorizzata nella console Firebase o tramite un futuro backend con ruoli amministrativi verificati; non esiste ancora una dashboard moderatore e non bisogna esporre i report agli utenti normali.

Non inserire dati personali o dettagli sensibili nelle motivazioni: la UI raccoglie soltanto una categoria. Prima di aprire la community al pubblico, definire una policy di moderazione, un contatto per richieste di assistenza e tempi di revisione/cancellazione dei report.


## Coda di moderazione — autorizzazione controllata

La coda è nascosta per impostazione predefinita. Il browser richiede il custom claim Firebase Authentication `moderator: true` e Firestore applica lo stesso controllo nelle Security Rules. La UI non assegna ruoli e non esiste una callable pubblica per promuovere account.

- Solo un amministratore fidato del progetto, tramite Firebase Admin SDK in un ambiente server controllato, può assegnare o revocare il custom claim.
- Non assegnare il ruolo tramite campi Firestore modificabili dall'utente, parametri URL, codice client o una funzione pubblica senza autorizzazione amministrativa.
- Dopo l'assegnazione, l'utente deve aggiornare il token di autenticazione; la UI richiede un refresh del token.
- La coda legge al massimo 50 segnalazioni `pending`. Potrebbe essere necessario creare l'indice composito Firestore per `status` e `createdAt`.
- Il moderatore può soltanto passare una segnalazione da `pending` a `reviewed` o `dismissed`, registrando UID e timestamp. Non può alterare la motivazione, il contenuto segnalato o il reporter.
- Le segnalazioni archiviate restano conservate; non è implementata una cancellazione automatica né una procedura di ricorso.

L'assegnazione del primo ruolo e la gestione delle credenziali devono essere eseguite dal proprietario adulto del progetto o da un adulto responsabile. Prima del rilascio, definire un processo di moderazione, un contatto per gli utenti e una policy di conservazione dei report.


## Gestione delle idee personali

- Le nuove idee salvano `authorUid`, verificato dalle regole Firestore rispetto all'UID autenticato.
- Nell'area Account ogni utente può leggere le proprie idee tramite filtro `authorUid == uid`.
- Il proprietario può modificare soltanto titolo e descrizione. Categoria, autore e contatori non sono modificabili da questa funzione.
- La cancellazione delle idee resta disabilitata: Firestore non elimina automaticamente le sottocollezioni (commenti e reazioni). Prima di abilitarla serve una funzione backend transazionale/idempotente che gestisca anche segnalazioni e conservazione delle evidenze, con una politica approvata.
- Le idee create prima dell'introduzione di `authorUid` non possono essere attribuite automaticamente; non effettuare migrazioni basate su supposizioni.
