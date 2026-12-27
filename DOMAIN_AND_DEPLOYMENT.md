# Dominio e pubblicazione — Ideas Hub

## Stato attuale

- Il redesign si trova nel branch `redesign/homepage-v1` e nella PR #1, ancora in bozza.
- Il sito pubblico attuale continua a usare la versione precedente.
- Nessun dominio personalizzato a pagamento è stato registrato o collegato.
- Per non spendere, la destinazione scelta per l'anteprima è un sottodominio gratuito Cloudflare Pages: **`https://ideas-hub-community.pages.dev`**.
- Il nome progetto preferito è `ideas-hub-community`; Cloudflare assegna il sottodominio quando il progetto viene creato. La disponibilità del nome non è riservata né confermata finché non viene completata la creazione nel dashboard.
- Il brand resta provvisoriamente **Ideas Hub**: il nome del sottodominio non costituisce una verifica di marchio o una registrazione di dominio.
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

## Opzione gratuita scelta: Cloudflare Pages

Per avere un indirizzo più breve senza acquistare un dominio, useremo un sottodominio gestito dal provider: `ideas-hub-community.pages.dev`. Cloudflare Pages assegna un sottodominio `*.pages.dev` al progetto dopo la sua creazione e supporta deployment di anteprima per le pull request. Il nome deve essere libero al momento della creazione: se è già occupato, bisognerà scegliere un altro slug. Il sottodominio non è un dominio personalizzato posseduto dal progetto e può essere soggetto alle condizioni del provider.

Configurazione prevista:
- Repository: `Drekyor/ideas-hub`.
- Branch di produzione: `main` (non cambiare finché la PR non è approvata).
- Branch di redesign: `redesign/homepage-v1`, soltanto come Preview Deployment.
- Framework: `None`.
- Build command: `npm run build`.
- Output directory: `dist`.

Il progetto include un build script che pubblica soltanto le tre pagine HTML e il file `_headers`, evitando di esporre sul sito statico file di test, documentazione tecnica e sorgenti backend. Cloudflare Pages è gratuito entro i limiti del piano Free; verificare sempre il piano selezionato e non attivare funzioni o servizi a pagamento. L'account e l'autorizzazione GitHub devono essere gestiti dal titolare con il supporto di un adulto responsabile. Nessun token o segreto deve essere salvato nel repository.

## Registrazione di un dominio personalizzato

Un dominio `.com` o `.it` registrato a proprio nome non è normalmente gratuito. Per rispettare il vincolo di zero spese, non ne registriamo uno ora. La registrazione di un dominio personalizzato potrà essere valutata in futuro, soltanto se il titolare lo desidera e un adulto responsabile approva costi e condizioni.

Per i domini .it, il Registro .it consente la registrazione soltanto a soggetti maggiorenni che soddisfano i requisiti previsti. Il Registro fornisce la verifica Whois e l'elenco dei registrar, ma non vende direttamente il dominio all'utente finale.

Riferimenti:
- Registro .it — verifica e registrazione: https://www.nic.it/it/trova-il-tuo-it
- Registro .it — come registrare: https://www.nic.it/it/trova-il-tuo-it/come-registrare

## Pubblicazione: ordine consigliato

1. Eseguire `npm run build` e verificare che `dist/` contenga soltanto le pagine pubbliche.
2. Creare il progetto Cloudflare Pages con i parametri sopra indicati e verificare il Preview Deployment della PR; non cambiare il branch di produzione `main`.
3. Completare revisione tecnica e test automatici.
2. Completare la revisione delle regole Firestore e provare il sito in un ambiente di test.
3. Definire titolare, contatto, informativa privacy, regole community, moderazione e procedure di cancellazione.
4. Decidere se pubblicare inizialmente solo le pagine statiche oppure attivare anche Firebase e AI Lab. Le funzioni AI devono restare disabilitate finché App Check, secret server-side, modello, prezzi e limiti di spesa non sono verificati.
5. Verificare HTTPS, navigazione e layout mobile sul sottodominio Preview. Autenticazione Firebase e App Check richiedono configurazioni aggiuntive; non presumere che funzionino sul dominio nuovo.
6. Eseguire un deploy controllato soltanto dopo le approvazioni richieste, verificando le funzionalità abilitate.
7. Conservare un piano di rollback e verificare che il vecchio sito resti recuperabile.

## Regola di rilascio

Non effettuare merge, cambiare la configurazione del sito pubblico, collegare DNS o attivare servizi a pagamento finché:
- la revisione della PR non è approvata;
- i blocchi di sicurezza e privacy non sono risolti;
- il titolare del progetto e l'adulto responsabile hanno approvato nome, dominio, hosting e costi.

Un dominio personalizzato dà un indirizzo più riconoscibile, ma non rende automaticamente il sito pronto o sicuro per il pubblico.
