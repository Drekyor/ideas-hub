# AI Lab — configurazione e verifiche

## Stato

Il codice del collegamento a Claude è presente nel ramo `redesign/homepage-v1`, ma **non è stato distribuito**. L'AI Lab richiede Firebase Authentication, Cloud Functions, Firestore e una chiave API Anthropic configurata come secret lato server.

## Architettura

- Il browser chiama la callable Firebase `analyzeProblem`.
- La funzione richiede un utente autenticato con Firebase Authentication.
- La chiave Anthropic viene letta da un secret Firebase e non viene mai inviata al browser.
- Il modello configurato è `claude-haiku-5-5`, identificatore confermato nella documentazione Anthropic aggiornata.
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
4. Verificare che le regole Firestore neghino completamente al client lettura e scrittura della collezione `aiUsage`. Il file di regole non era presente nel ramo quando è stata preparata questa integrazione: non distribuire finché questa verifica non è stata completata.
5. Configurare e testare Firebase App Check prima della produzione: attualmente la callable non impone ancora App Check. Il limite per UID non impedisce abusi tramite account multipli; serve una protezione anti-abuso aggiuntiva.
6. Verificare l'informativa privacy e il consenso: la descrizione viene inviata ad Anthropic per l'elaborazione. Non inserire nomi, contatti, credenziali o dati sensibili.
7. Testare autenticazione, quota, errori del provider, risposta JSON e layout su desktop e mobile nell'ambiente di test.
8. Non distribuire su produzione finché revisione del codice, regole Firestore, privacy e limiti di spesa non sono stati approvati.

## Prezzi indicativi del modello

La pagina ufficiale Anthropic indica per Haiku 5.5, nella fascia standard fino a 100.000 token di input, $0,10 per milione di token in ingresso e $0,50 per milione di token in uscita. Per esempio puramente illustrativo, 1.000 token in ingresso e 750 in uscita corrispondono a circa $0,000475 di costo modello. Il consumo reale varia con testo, output, tokenizer e condizioni del servizio; non include Firebase/Google Cloud, tasse o altri costi. Verificare sempre i prezzi aggiornati prima dell'uso.

## Limiti noti

- Il limite di 2 richieste è per account Firebase e giorno UTC; non è un limite globale di spesa né impedisce la creazione di più account.
- Il limite di istanze riduce la concorrenza della funzione, ma non imposta un tetto monetario.
- La quota viene prenotata prima della chiamata e restituita in caso di errore rilevato; una richiesta che il provider ha elaborato ma la cui risposta si perde potrebbe comunque avere un costo.
- Le analisi sono bozze di supporto alla progettazione, non verifiche di mercato, consulenze professionali o garanzie di fattibilità.
- La versione attuale non salva le schede di progetto nel database.

## Fonti tecniche

- Claude Haiku 5.5: https://platform.claude.com/docs/en/models/haiku-5-5/overview
- Firebase Cloud Functions: https://firebase.google.com/docs/functions
- Firebase Cloud Functions — FAQ e costi: https://firebase.google.com/docs/functions/faq-and-troubleshooting
- Firebase Cloud Functions — piano e deployment: https://firebase.google.com/docs/functions/get-started
