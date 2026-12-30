# DECISIONS.md
## Decisioni approvate per la Watchlist Marvel V2

> Contiene le decisioni di progetto recuperate dalle conversazioni precedenti e ancora rilevanti. La verifica del codice non sostituisce l'approvazione dell'utente.

## D-001 — Architettura e ambienti
- **Stato:** APPROVATA
- **Decisione:** pubblicazione tramite GitHub Pages; Supabase per autenticazione, profili e progressi cloud; ambiente locale collegato a Supabase DEV e applicazione pubblicata collegata a Supabase PROD.
- **Nota:** la selezione locale/produzione è presente nel codice; il processo di build e deploy GitHub Pages è completato con successo, come documentato nello stato del progetto; la configurazione e la verifica dei domini non sono dichiarate completate senza evidenze specifiche.

## D-002 — Catalogo principale
- **Stato:** APPROVATA
- **Decisione:** film e serie TV condividono un unico catalogo principale.
- **Vincoli:** ogni stagione è un record separato; ordinamento cronologico MCU; filtri esistenti riutilizzati; progresso a livello di stagione; episodi nella scheda di dettaglio.
- **Vincolo operativo:** aggiungere un titolo alla volta, solo dopo indicazione dell'utente.

## D-003 — Sezione Altro / Approfondimenti
- **Stato:** APPROVATA
- **Decisione:** mantenere separati dal catalogo principale speciali, animazione, fumetti, serie legacy/contenuti correlati e videogiochi.
- **Nota:** rispettare la classificazione già concordata per le serie animate.

## D-004 — Standard editoriale delle trame
- **Stato:** APPROVATA
- **Decisione:** trame originali in italiano, verificate e senza spoiler.
- **Vincoli:** Lunghezza: minimo 500 caratteri, ideale circa 600, massimo 700 come limite indicativo; sono ammesse eccezioni motivate e approvate dall'utente. Contesto, evento scatenante, sfida e chiusura aperta; niente recensioni o giudizi personali.

## D-005 — Identificativi dei contenuti
- **Stato:** APPROVATA
- **Decisione tecnica da preservare:** i progressi cloud sono collegati a `content_id`; gli identificativi devono essere stabili e univoci.
- **Evidenza:** vincolo presente nello schema `user_progress` e negli script del catalogo.

## D-006 — Preferiti utente
- **Stato:** APPROVATA
- **Decisione:** i preferiti sono personali per ciascun utente e sincronizzati tramite Supabase nella tabella `user_favorites`. L'aggiunta e la rimozione dai preferiti avvengono dalla griglia; il filtro preferiti mostra esclusivamente i titoli contrassegnati.
- **Vincolo:** isolamento dei dati tramite `user_id` e RLS (row level security).

## D-007 — Convenzione nomenclatura poster
- **Stato:** APPROVATA
- **Decisione:** i poster seguono il formato: `{numero_storico a 3 cifre}_{slug_ascii_minuscolo}[_sN].jpg`
- **Vincoli:**
  - Conservare la numerazione storica dei poster.
  - Applicare lo zero-padding a tre cifre.
  - Utilizzare slug ASCII minuscoli.
  - Eliminare i punti interni dagli slug.
  - Conservare il suffisso `_sN` per le serie.
  - Utilizzare l'estensione `.jpg` minuscola.
  - Prima di ogni rinomina, verificare la mappatura e ottenere l'autorizzazione dell'utente.
- **Riferimenti e generazione:**
  - `data/master.json` è la fonte utilizzata dal generatore.
  - Aggiornare i riferimenti in MASTER.
  - Rigenerare `data/catalogo.json` tramite il generatore ufficiale.
  - Verificare che tutti i riferimenti in MASTER e catalogo corrispondano ai file effettivamente presenti in `assets/poster/`.
- **Nota:** la decisione è già stata approvata e applicata ai 66 poster.

## D-008 — Responsabilità di caricaCatalogo() e mantenimento in app.js
- **Stato:** APPROVATA — scelta valida per l'attuale struttura del progetto.
- **Decisione:** `caricaCatalogo()` e il rendering della griglia e delle schede di dettaglio restano in `js/app.js`. `js/catalog.js` mantiene le funzioni di dominio e validazione dei record e dei poster, senza responsabilità di caricamento, stato applicativo o rendering.
- **Motivazione tecnica:** `caricaCatalogo()` dipende dallo stato client condiviso (cache catalogo, progressi e Preferiti, contatori di sequenza, utente corrente), da Supabase (`user_progress`), dai filtri e dal DOM della UI. Inoltre, interagisce con funzioni di sessione, Preferiti, statistiche e adattamento titoli presenti in `js/app.js`. Il suo spostamento in `js/catalog.js` richiederebbe un modulo di stato condiviso oggi inesistente o callback incrociate, con rischio di cicli di dipendenza e perdita della natura attuale di `js/catalog.js` come modulo senza import.
- **Perimetro:** riguarda la sola collocazione attuale del codice; non costituisce un vincolo permanente e non preclude revisioni future.
- **Rivalutazione futura:** crescita significativa della complessità di `js/app.js`, necessità concreta di test automatici isolati sul caricamento del catalogo o introduzione di una gestione dello stato condiviso meglio strutturata. Ogni rivalutazione richiede analisi e autorizzazione dell'utente.

## D-009 — Separazione modulare di autenticazione, stato e UI
- **Stato:** APPROVATA — scelta valida per l'attuale struttura del progetto.
- **Decisione:** non introdurre allo stato attuale i moduli `js/auth.js`, `js/session-state.js` e `js/ui.js`. Le responsabilità di autenticazione, sessione e UI restano in `js/app.js`.
- **Motivazione tecnica:** le funzioni di autenticazione e sessione condividono lo stesso stato client (utente corrente, cache di progressi e Preferiti, contatori di invalidazione) e interagiscono direttamente con DOM e rendering. `attivaSessione()` richiama `caricaCatalogo()`, mentre il reset della sessione agisce sui container dell'interfaccia. La separazione richiederebbe una gestione condivisa dello stato e la revisione diffusa dei controlli di identità post-await, con rischio di regressioni sulle race di sessione, sulla sincronizzazione dei Preferiti tra schede e sulla gestione del focus.
- **Perimetro:** scelta relativa all'attuale struttura del progetto; non costituisce un divieto permanente.
- **Rivalutazione futura:** crescita significativa della complessità di `js/app.js`, necessità concreta di test automatici che richiedano isolamento dei moduli o introduzione di una gestione dello stato condiviso meglio strutturata. Ogni rivalutazione richiede analisi e autorizzazione dell'utente.

## Regola di manutenzione
- Se una decisione viene modificata, registrare la nuova scelta e aggiornare questa voce.
- Conservare una decisione superata solo se serve a spiegare un vincolo o una conseguenza ancora attiva.
- Non registrare suggerimenti dell'IA come decisioni approvate.
