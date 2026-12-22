# WORKFLOW.md
## Protocollo operativo della Watchlist Marvel V2

## 1. Principi
- L'utente decide contenuti, priorità, classificazioni e modifiche.
- L'IA analizza e propone; implementa solo quanto richiesto o autorizzato.
- Individuare un problema non autorizza a correggerlo.
- Non ampliare l'ambito, non anticipare attività future e non cambiare decisioni approvate.
- L'efficienza operativa è vincolante: vedi `AGENTS.md` sezione "Efficienza operativa". Velocità e correttezza devono coesistere; nessun controllo necessario può essere omesso per risparmiare tempo.

## 2. Avvio di una sessione
1. Leggere `AGENTS.md` e `project-docs/STATE.md`.
2. Consultare `PROJECT.md` per architettura e mappa dei file.
3. Consultare `DECISIONS.md` per i vincoli coinvolti.
4. Consultare `ROADMAP.md` solo se la richiesta riguarda la pianificazione.
5. Esaminare nel codice solo i file pertinenti alla richiesta.

## 3. Catalogo: regole specifiche
- Non aggiungere, eliminare o riordinare titoli senza indicazione dell'utente.
- Inserire un titolo alla volta.
- Non modificare film esistenti per introdurre una serie.
- Ogni stagione è un elemento autonomo; gli episodi appartengono alla scheda di dettaglio della stagione.
- Riutilizzare i filtri esistenti per film e serie.
- Preservare `content_id`: è la chiave di associazione dei progressi cloud.
- Prima di cambiare schema JSON, verificare compatibilità con `js/app.js` e con gli script Python.
- Poster e trame seguono il processo di fornitura/conferma concordato.
- Le trame devono rispettare i criteri editoriali registrati in `ROADMAP.md`.

## 4. Ambienti e database
- Ambienti DEV: `localhost`, `127.0.0.1`, `::1`, `192.168.1.34`.
- Ambiente PROD: ambiente pubblicato e tutti gli altri hostname non presenti nell'elenco DEV.
- Il codice seleziona DEV esclusivamente sugli hostname e indirizzi IP elencati per DEV; seleziona PROD su tutti gli altri hostname.
- Non eseguire operazioni su PROD, migrazioni o modifiche irreversibili senza autorizzazione esplicita.
- Prima di modificare schema o policy Supabase, verificare lo stato reale del progetto remoto e le migrazioni già applicate.
- Non inserire chiavi `service_role` o segreti nel frontend.

## 5. Verifica delle modifiche
- Per ogni modifica, verificare il comportamento interessato e le regressioni plausibili.
- Per modifiche al catalogo, validare JSON, unicità di `id` e `content_id`, campi obbligatori, poster e compatibilità tra i due schemi attualmente presenti.
- Per modifiche Supabase, verificare policy RLS, isolamento per utente e ambiente corretto.
- Distinguere test eseguiti da controlli non eseguiti.
- Audit completo solo su richiesta o quando concordato.

## 6. Aggiornamento selettivo della memoria

| Evento | Documento |
|---|---|
| Cambia architettura, requisito o responsabilità di file | `PROJECT.md` |
| Cambia pianificazione o stato di una funzionalità | `ROADMAP.md` |
| Nuova decisione approvata o decisione sostituita | `DECISIONS.md` |
| Cambia stato, attività aperta o prossimo passo | `STATE.md` |

Aggiornare solo i documenti realmente interessati. Se nessuna informazione utile cambia, non aggiornare nulla.

## 7. Pulizia
- Rimuovere da `STATE.md` problemi risolti e attività concluse.
- Rimuovere da `ROADMAP.md` attività completate e proposte non più valide.
- Aggiornare `PROJECT.md` quando la descrizione non corrisponde più all'implementazione.
- Conservare in `DECISIONS.md` solo decisioni valide o decisioni precedenti necessarie a spiegare vincoli attuali.
- Non cancellare informazioni di utilità incerta senza conferma.
- La pulizia documentale non autorizza modifiche al codice.

## 8. Formato e comunicazione
- Documenti in italiano, titoli gerarchici, tabelle ed elenchi brevi.
- Evitare muri di testo, duplicazioni e cronologie inutili.
- Comunicare con precisione file modificati, test eseguiti, documenti aggiornati e problemi residui.
- «Fatto» conferma il completamento del passaggio indicato.
