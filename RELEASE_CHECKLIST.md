# Ideas Hub — checklist di rilascio

> Stato al 27 dicembre 2026: non pronto per il rilascio pubblico.

## Verificato nel repository
- [x] Redesign responsive di base e sezioni principali.
- [x] Community: pubblicazione, ricerca, filtri, ordinamento, commenti e reazioni.
- [x] Progetti personali con regole Firestore per proprietario.
- [x] Segnalazione di idee e commenti.
- [x] Regole Firestore collegate in firebase.json.
- [x] Suite automatica Firestore e controlli statici del sito.
- [x] GitHub Actions completata con esito `success` sul commit `99a06aff4067d065f2bff1fe5bc1032eef77d6f6` (run 52126527509), inclusi test Firestore e controlli statici dell'esportazione.
- [x] La funzione AI richiede autenticazione e App Check lato server; il client resta bloccato finché App Check non è configurato.
- [x] Esportazione JSON di idee attribuite all'account e progetti AI salvati.
- [x] README con istruzioni di anteprima locale e test.
- [x] Nessun merge o deploy eseguito.
- [x] Scelto un sottodominio gratuito Cloudflare Pages per la preview: `ideas-hub-community.pages.dev` (slug non ancora riservato).
- [x] Aggiunto build script che limita l'output statico alle sole pagine pubbliche e agli header.
- [x] Aggiunti header HTTP di base per il deployment statico.

## Da completare prima di un test di accettazione
- [ ] Rivedere ogni regola Firestore rispetto alle operazioni effettive del client e ai dati esistenti.
- [ ] Eseguire test end-to-end di accesso Google, pubblicazione, commenti, reazioni, segnalazioni e progetti.
- [ ] Eseguire test manuali su browser desktop e dispositivi mobili.
- [ ] Verificare tastiera, focus, contrasto, etichette e screen reader.
- [ ] Verificare errori, caricamento, assenza dati e sessione scaduta.
- [ ] Verificare compatibilità e migrazione dei documenti Firebase esistenti.
- [ ] Definire cancellazione account e richieste privacy, inclusi commenti, reazioni, segnalazioni, backup e dati presso i fornitori.
- [ ] Verificare che l'esportazione JSON copra tutte le categorie di dati che il titolare decide di rendere esportabili; oggi non include log, segnalazioni o dati detenuti dai fornitori.

## AI Lab — bloccato fino alla configurazione controllata
- [ ] Verificare modello e prezzi correnti direttamente con Anthropic.
- [ ] Configurare App Check e la site key reCAPTCHA Enterprise nell'ambiente corretto.
- [ ] Configurare il secret Anthropic esclusivamente lato server.
- [ ] Verificare piano Firebase, fatturazione, budget e avvisi con il proprietario adulto del progetto.
- [ ] Testare la callable in staging con input innocui e casi di errore.
- [ ] Verificare quota, cooldown, timeout e risposta del provider.
- [ ] Approvare informativa privacy e consenso prima di inviare dati a un fornitore esterno.

## Moderazione — non pronta per il pubblico
- [ ] Approvare e pubblicare le linee guida della community.
- [ ] Definire responsabile e procedura di revisione delle segnalazioni.
- [x] Implementare la coda moderazione nascosta, protetta da custom claim e regole Firestore; nessun ruolo è assegnato automaticamente.
- [ ] Assegnare il primo ruolo soltanto tramite procedura amministrativa server-side protetta, dopo aver individuato il responsabile.
- [ ] Implementare audit log delle azioni di moderazione e criteri di conservazione.
- [x] Test automatici: utenti ordinari non possono leggere report o eseguire azioni amministrative.
- [ ] Eseguire un test end-to-end della coda con un account moderatore autorizzato.
- [ ] Definire contatto, tempi di risposta e procedura di contestazione.

## Documentazione e account
- [x] Aggiungere README con anteprima locale, test e limiti attuali.
- [x] Aggiungere esportazione JSON limitata alle idee e ai progetti AI associati all'account.
- [ ] Completare e approvare le informative privacy e le regole community; le pagine HTML sono ancora bozze.

## Pubblicazione
- [ ] Creare Cloudflare Pages e verificare la disponibilità dello slug `ideas-hub-community`; usare il branch redesign soltanto come Preview.
- [ ] Verificare il deployment Preview, HTTPS e navigazione su dispositivi reali.
- [ ] Revisione finale del proprietario del progetto.
- [ ] Approvazione esplicita della PR.
- [ ] Merge autorizzato.
- [ ] Deploy controllato dopo backup e verifica dell'ambiente.
- [ ] Smoke test del sito pubblicato e piano di rollback.

Non inserire segreti nel repository o nel frontend. Non attivare servizi a pagamento senza approvazione del proprietario adulto e senza comprendere i limiti di spesa. Gli avvisi di budget non sono un tetto rigido. Non esporre report o funzioni amministrative ai client ordinari.
