# Dominio e pubblicazione — Ideas Hub

## Stato attuale

- Il redesign si trova nel branch `redesign/homepage-v1` e nella PR #1, ancora in bozza.
- Il sito pubblico attuale continua a usare la versione precedente.
- Nessun dominio personalizzato è stato registrato o collegato.
- Il nome definitivo del prodotto non è ancora stato scelto.
- **Ideava è stato scartato come candidato**: una ricerca preliminare mostra già attività e siti che usano quel nome, incluso ideava.com. Questa ricerca non sostituisce una verifica legale dei marchi.

## Criteri per il nome

Scegliere un nome:
- breve, facile da pronunciare e digitare in italiano e inglese;
- originale e adatto a una piattaforma internazionale;
- abbastanza ampio da comprendere community, idee, AI Lab e progetti;
- senza trattini, numeri o grafie ambigue, se possibile.

Prima di adottarlo:
1. Cercare il nome sul web e nei registri dei marchi pertinenti.
2. Verificare in tempo reale il dominio desiderato presso il registro o un registrar.
3. Controllare almeno le estensioni `.com` e `.it` (o un'estensione adatta al prodotto).
4. Verificare che non sia confondibile con servizi o marchi esistenti.
5. Far confermare la scelta al titolare del progetto.

Una ricerca nei motori di ricerca non dimostra che un marchio sia libero. La disponibilità del dominio può cambiare in qualsiasi momento.

## Registrazione del dominio

La registrazione deve essere effettuata dal titolare maggiorenne del progetto o da un genitore/tutore responsabile, usando dati corretti e conservando l'accesso amministrativo. Non acquistare un dominio premium né attivare rinnovi o servizi aggiuntivi senza averne compreso costi e condizioni.

Per i domini .it, il Registro .it consente la registrazione soltanto a soggetti maggiorenni che soddisfano i requisiti previsti. Il Registro fornisce la verifica Whois e l'elenco dei registrar, ma non vende direttamente il dominio all'utente finale.

Riferimenti:
- Registro .it — verifica e registrazione: https://www.nic.it/it/trova-il-tuo-it
- Registro .it — come registrare: https://www.nic.it/it/trova-il-tuo-it/come-registrare

## Pubblicazione: ordine consigliato

1. Completare revisione tecnica e test automatici.
2. Completare la revisione delle regole Firestore e provare il sito in un ambiente di test.
3. Definire titolare, contatto, informativa privacy, regole community, moderazione e procedure di cancellazione.
4. Decidere se pubblicare inizialmente solo le pagine statiche oppure attivare anche Firebase e AI Lab. Le funzioni AI devono restare disabilitate finché App Check, secret server-side, modello, prezzi e limiti di spesa non sono verificati.
5. Scegliere il servizio di hosting e verificare che supporti HTTPS e dominio personalizzato.
6. Il titolare configura il dominio e i record DNS presso il registrar/hosting; non inserire credenziali o segreti nel repository.
7. Eseguire un deploy controllato, verificare HTTPS, navigazione, mobile, autenticazione e funzionalità abilitate.
8. Conservare un piano di rollback e verificare che il vecchio sito resti recuperabile.

## Regola di rilascio

Non effettuare merge, cambiare la configurazione del sito pubblico, collegare DNS o attivare servizi a pagamento finché:
- la revisione della PR non è approvata;
- i blocchi di sicurezza e privacy non sono risolti;
- il titolare del progetto e l'adulto responsabile hanno approvato nome, dominio, hosting e costi.

Un dominio personalizzato dà un indirizzo più riconoscibile, ma non rende automaticamente il sito pronto o sicuro per il pubblico.
