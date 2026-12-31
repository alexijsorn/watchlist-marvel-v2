# PROJECT.md
## Identità, requisiti e architettura attuale

> Descrive lo stato implementato verificabile del progetto. Le funzionalità future appartengono a `ROADMAP.md`.

**Ultimo aggiornamento:** 2026-12-30

**Base esaminata:** repository GitHub `watchlist-marvel-v2` (branch `main`), con la baseline ZIP ricevuta il 17/12/2026 disponibile per il confronto.

## 1. Identità

| Voce | Stato verificato |
|---|---|
| Nome | Watchlist Marvel V2 |
| Scopo | Web app personale per consultare il catalogo MCU e registrare i progressi di visione |
| Lingua interfaccia | Italiano (`index.html`, `lang="it"`) |
| Repository | Git presente nell'archivio; remote `origin` configurato su GitHub |
| Pubblicazione | GitHub Pages; repository e distribuzione erano già configurati nella baseline e sono stati verificati durante l'audit |
| Fase | Migrazione a MASTER uniforme integrata e collaudata su copia isolata; migrazione ES Modules e estrazione delle funzioni di dominio integrate, committate e pubblicate; standardizzazione dei nomi dei poster completata e committata (`196f643`). Restano aperte le questioni della sezione 9 non ancora eseguite o verificate (ad esempio il test controllato di salvataggio offline). |

## 2. Stack e architettura verificati

| Area | Tecnologia / componente | Evidenza |
|---|---|---|
| Interfaccia | HTML5 | `index.html` |
| Stili | CSS | `css/style.css` |
| Logica client | JavaScript vanilla (ES Modules) | `js/app.js`, `js/catalog.js`, `js/utils.js`, `js/supabase-config.js` |
| Backend gestito | Supabase | `js/supabase-config.js`, chiamate in `js/app.js` |
| SDK | Supabase JS UMD 2.120.0 da jsDelivr | script in `index.html` |
| Catalogo pubblicato all'app | JSON statico generato | `data/catalogo.json` |
| Fonte autorevole del catalogo | MASTER JSON uniforme | `data/master.json` |
| Dati cloud | PostgreSQL tramite Supabase | 4 migrazioni SQL in supabase/migrations/ |
| Generazione catalogo | Python | `tools/genera_catalogo.py` (flusso ufficiale) |
| Hosting | GitHub Pages, secondo decisione già concordata | nessuna configurazione di workflow versionata nel repository (`.github` assente); il deploy GitHub Pages è già verificato tramite pubblicazione |

JavaScript vanilla basato su ES Modules: `js/app.js` importa `creaElementoTestuale` da `./utils.js`, il client Supabase da `./supabase-config.js` e le funzioni di dominio da `./catalog.js`. Le 10 funzioni di dominio estratte in `js/catalog.js` (commit `e943c23`) sono: `eSerieTV`, `leggiTitoloVisualizzato`, `leggiTitolo`, `leggiTitoloOriginale`, `leggiAnno`, `leggiFase`, `leggiDurataMinuti`, `leggiTrama`, `leggiTipo`, `validaPosterCatalogo`. La migrazione iniziale a ES Modules è stata registrata con il commit `5e5feac`.

### Ambienti Supabase

`js/supabase-config.js` seleziona due progetti Supabase in base all'hostname:

- **DEV:** `localhost`, `127.0.0.1`, `::1`, `192.168.1.34`.
- **PROD:** ambiente pubblicato e tutti gli altri hostname non presenti nell'elenco DEV.

La selezione dell'ambiente avviene automaticamente in base all'hostname. Nel collaudo locale su `http://localhost:8000` è stato verificato l'uso del progetto DEV (`drfagauayebdvyuxymmn`); il dominio pubblicato seleziona il progetto PROD (`zxgqmoccrxytihgwykoi`).

Il collaudo manuale descritto in questo documento è stato eseguito sulla copia integrata in locale e sull'ambiente DEV, non costituisce un nuovo test end-to-end di produzione.

Le chiavi presenti nel file sono dichiarate publishable/client-side. Non inserire mai chiavi `service_role`, password o segreti nel frontend.

## 3. Funzionalità riscontrate nel codice

| Area | Funzionalità | Stato dell'evidenza |
|---|---|---|
| Account | Registrazione, login, logout e cambio utente | Implementazione presente in `index.html` e `js/app.js` |
| Account | Recupero password e cambio password | Chiamate Supabase presenti in `js/app.js` (evento `PASSWORD_RECOVERY`, dialog di recupero) |
| Profilo | Lettura del nome visualizzato da `profiles` e modifica via RPC `update_my_display_name` | Implementazione presente in `js/app.js` |
| UI | Adattamento dei titoli, gestione focus, modali, menu a tendina per filtri e menu account | Funzioni presenti in `js/app.js` |
| Catalogo | Caricamento e validazione del JSON | Implementazione presente |
| Catalogo | Schede di dettaglio e poster | Struttura HTML, CSS e JS presente |
| Catalogo | Ricerca e filtri per stato, saga, fase e tipo | Elementi e logica presenti |
| Progressi | Salvataggio/lettura progressi utente tramite `user_progress` | Implementazione presente |
| Statistiche | Conteggio completati / da vedere e percentuale | Funzione `aggiornaStatistiche()` presente |
| Preferiti | Gestione preferiti personali | Collegato al filtraggio della griglia tramite tabella `user_favorites` in Supabase; aggiunta, rimozione, persistenza dopo refresh e sincronizzazione tra schede verificate manualmente in DEV |

### Esito del collaudo runtime sulla copia integrata

Il collaudo manuale in browser è stato eseguito dall'utente sulla copia integrata in locale, autenticata al progetto DEV. Sono stati riportati come funzionanti: caricamento del catalogo, ricerca, filtri, schede film/serie, preferiti, completamenti di film ed episodi, persistenza dopo refresh, sincronizzazione tra schede, mantenimento sessione, logout/login, recupero e cambio password, registrazione di un secondo account e creazione automatica del relativo profilo.

I test manuali STEP 3A3 superati (riportati dall'utente) riguardano: catalogo, ricerca e filtri, statistiche e schede di dettaglio.

Sono stati inoltre verificati in DEV, con query esclusivamente `SELECT`, il profilo `TEST 1`, i record di `user_progress` e la presenza dei profili associati agli account di prova. Il conteggio osservato per `TEST 1` era di zero preferiti e tre record in `user_progress`; i tre `content_id` letti erano `movie-iron-man-2008`, `movie-the-incredible-hulk-2008` e `movie-captain-america-the-first-avenger-2011`.

Per la rete, il browser è stato provato in modalità offline sia durante un reload (errore di connessione atteso verso il server locale) sia con la pagina già caricata; dopo il ripristino la pagina è tornata disponibile. Non è stato eseguito un tentativo di salvataggio mentre offline: il comportamento di scrittura in assenza rete non va quindi considerato verificato da questa prova.

Il test browser automatizzato con Playwright non è stato eseguito perché Chromium non era installato nell'ambiente di lavoro. Il collaudo manuale dell'utente non sostituisce test automatizzati né un nuovo collaudo end-to-end su PROD.

## 4. Catalogo: struttura e stato della migrazione

| Dato | Riscontro |
|---|---:|
| Record totali | 66 |
| Film | 37 |
| Stagioni di serie TV | 29 |
| ID numerici duplicati | Nessuno rilevato |
| `content_id` duplicati | Nessuno rilevato |
| Percorsi poster mancanti | Nessuno rilevato |
| Poster verificati | 66/66 presenti e validi |

Il catalogo generato mantiene lo schema misto già utilizzato dall'applicazione, per non richiedere modifiche a `js/app.js`.
- Film: `titolo`, `titolo_originale`, `anno`, `fase`, `durata`, `trama`, `tipo`, `poster`, `content_id`, `id`, `saga`.
- Serie TV: `title`, `originalTitle`, `year`, `phase`, `duration`, `trama`, `type`, `season`, `episodeCount`, `episodes`, `poster`, `content_id`, `id`, `saga`.

Il MASTER (`data/master.json`) usa invece uno schema uniforme interno; il generatore converte i record nel formato misto compatibile con l'app. `content_id` e gli ID numerici devono restare stabili.

### Esito della migrazione e validazione

Il MASTER uniforme contiene 66 record (37 film e 29 stagioni di serie TV). `catalog_id` e `catalog_order` sono univoci e coprono l'intervallo 1–66; i `content_id` sono univoci e sono stati conservati. La generazione dal MASTER è stata confrontata con il catalogo della baseline: 66 record su 66 risultano semanticamente identici, senza differenze nei dati.

I 66 poster referenziati sono stati verificati come presenti e validi; non sono stati rilevati file vuoti, percorsi non sicuri o immagini duplicate. Il generatore è stato collaudato con casi positivi e negativi e con test di sicurezza della scrittura atomica su copie temporanee.

Questi risultati si riferiscono alla baseline e alla copia integrata sottoposte a verifica; dopo il consolidamento occorre ripetere `python tools/genera_catalogo.py --check` prima di ogni aggiornamento del catalogo.

### Convenzione dei poster

I file di `assets/poster/` seguono la convenzione ufficiale `{numero_storico a 3 cifre}_{slug_ascii_minuscolo}[_sN].jpg`; la regola completa è definita in `DECISIONS.md` (D-007).

## 5. Struttura essenziale

| Percorso | Responsabilità |
|---|---|
| `index.html` | Struttura dell'interfaccia, form account, filtri, modali e contenitori |
| `css/style.css` | Stili e layout |
| `js/app.js` | Coordinamento dell'applicazione e della UI; stato client, catalogo, filtri, statistiche, account e progressi; resta il caricamento catalogo (`caricaCatalogo()`), la logica di autenticazione/sessione e la UI |
| `js/catalog.js` | Funzioni di dominio estratte: lettura e normalizzazione dei record film/serie TV, gestione `episodes`, validazione poster (`content_id` invariati) |
| `js/utils.js` | Funzioni condivise tra moduli (`creaElementoTestuale`) |
| `js/supabase-config.js` | Selezione ambiente e inizializzazione client Supabase |
| `data/master.json` | Fonte autorevole uniforme dei dati dei film e delle stagioni |
| `data/catalogo.json` | Catalogo generato dal MASTER, mantenuto nello schema atteso da `js/app.js` |
| `tools/genera_catalogo.py` | Validazione del MASTER e generazione completa del catalogo |
| `tools/aggiorna_catalogo.py` | Script legacy: conservato, non utilizzare nel flusso ordinario |
| `tools/aggiungi_content_id.py` | Script legacy di recupero: conservato, non utilizzare nel flusso ordinario |
| `supabase/migrations/20261210140000_create_profiles_and_user_progress.sql` | Tabelle, RLS, policy e trigger profilo |
| `supabase/migrations/20261221140000_create_user_favorites.sql` | Creazione tabella `user_favorites`, privilegi e policy RLS per i Preferiti personali |
| `supabase/migrations/20261226120000_sync_display_name_auth_profile.sql` | Funzione RPC `update_my_display_name` (security definer, aggiornamento di `profiles` e sincronizzazione di `auth.users.raw_user_meta_data`; revoca a `public`/`anon`, grant a `authenticated`) |
| `supabase/migrations/20261226170000_align_handle_new_user.sql` | Ricalcolo di `handle_new_user()` per allineare la creazione del profilo alla registrazione al `display_name` presente in `auth.users.raw_user_meta_data` |
| `assets/poster/` | Poster dei contenuti |
| `assets/backgrounds/` | Immagini di sfondo |

## 6. Database e sicurezza

Le quattro migrazioni presenti in `supabase/migrations/` creano:
- `profiles`: associa `user_id` a `display_name`.
- `user_progress`: associa un utente ai `content_id` completati.
- RLS abilitata su entrambe le tabelle.
- Policy che limitano lettura/modifica ai dati dell'utente autenticato.
- Trigger `handle_new_user()` per creare il profilo alla registrazione.

La migrazione `20261226120000_sync_display_name_auth_profile.sql` crea la funzione RPC `update_my_display_name(p_display_name text)` (security definer, verifica dell'utente autenticato, aggiornamento di `profiles.display_name` e sincronizzazione del valore in `auth.users.raw_user_meta_data`); l'esecuzione è revocata a `public` e `anon` e concessa solo a `authenticated`.

La migrazione `20261226170000_align_handle_new_user.sql` ricalcola `handle_new_user()` in modo che il profilo venga creato dal `display_name` presente in `auth.users.raw_user_meta_data` (vuoto se assente).

La migrazione `20261221140000_create_user_favorites.sql` crea:

- `user_favorites`: associa ogni utente autenticato ai propri contenuti preferiti tramite `user_id` e `content_id`.
- `created_at`: data di creazione automatica del record (`now()`).
- Chiave primaria composta da `user_id` e `content_id`, per impedire duplicati dello stesso preferito per utente.
- Vincolo su `user_id` verso `auth.users(id)` con `ON DELETE CASCADE`.
- Privilegi per `authenticated`: `SELECT`, `INSERT` e `DELETE`.
- RLS abilitata con tre policy: SELECT, INSERT e DELETE, ciascuna limitata ai record dell'utente autenticato tramite `auth.uid() = user_id`.

Durante il collaudo della copia integrata è stata verificata in sola lettura la struttura effettiva di `user_progress` (colonne `id`, `user_id`, `content_id`, `created_at`) e sono stati controllati i profili dei due account di prova DEV. Il nuovo account ha ricevuto un profilo associato; il flusso di registrazione e il trigger `handle_new_user()` hanno quindi superato il test manuale/DB in DEV.

Queste verifiche non autorizzano modifiche al database e non sostituiscono un nuovo audit completo di schema, policy e migrazioni su PROD. Prima di qualsiasi modifica DB, verificare sempre lo schema effettivamente applicato in ciascun ambiente.

## 7. Comandi e test

Nello ZIP non sono presenti `package.json`, suite di test o workflow GitHub Actions. Il flusso ufficiale del catalogo usa `data/master.json` come unica fonte autorevole e `tools/genera_catalogo.py` per validare e generare `data/catalogo.json`.

Dalla root del progetto, con Python installato. Se nessun flag viene passato, il programma usa automaticamente `--check`:

```bash
python tools/genera_catalogo.py --check
python tools/genera_catalogo.py --write
python tools/genera_catalogo.py --preview-content-ids
python tools/genera_catalogo.py --write-master-content-ids
```

Le quattro modalità (gruppo mutualizzato: una sola alla volta):

- `--check` (default senza flag): valida il MASTER e genera il catalogo in memoria senza modificare file; fallisce se il MASTER ha `content_id` mancanti.
- `--write`: genera il catalogo dal MASTER completo, crea prima un backup datato del catalogo esistente e sostituisce il file in modo atomico; modifica il catalogo, non il MASTER.
- `--preview-content-ids`: mostra in anteprima i `content_id` da generare per i record con `content_id` mancanti; non scrive alcun file.
- `--write-master-content-ids`: recupera i `content_id` mancanti e salva il MASTER tramite backup datato e sostituzione atomica, soltanto se sono presenti ID da recuperare; non scrive il catalogo.

Ordine di recupero dei `content_id` mancanti: prima `--preview-content-ids`, poi `--write-master-content-ids` (solo con autorizzazione esplicita), poi `--write`.

I due script legacy `aggiorna_catalogo.py` e `aggiungi_content_id.py` restano presenti per consultazione/recupero, ma non devono essere eseguiti nel flusso operativo: non sono fonti autorevoli e non sostituiscono il generatore.

### Convenzione e gestione dei content_id

I `content_id` seguono la convenzione:

- Film: `movie-{slug}-{anno}`.
- Serie: `series-{slug}-{anno}-s{stagione}`.

Dove `slug` deriva da `original_title` (slug ASCII lowercase, separatori non alfanumerici normalizzati a `-`), `anno` è un intero compreso tra 1000 e 9999 e, per le serie, `stagione` è un intero maggiore o uguale a 1. Ogni valore generato è verificato contro le regex `REGEX_FILM` e `REGEX_SERIE`.

Gestione dei `content_id` mancanti:

- Gli ID esistenti non vengono modificati.
- La generazione dei `content_id` mancanti blocca le collisioni/duplicati (`content_id duplicato o collisione`).
- Il MASTER viene validato prima del suo salvataggio; il catalogo generato viene validato prima della sua scrittura.
- Le scritture (MASTER con `--write-master-content-ids`, catalogo con `--write`) avvengono tramite backup datato e sostituzione atomica (`salva_atomico`).

## 8. Vincoli da preservare

- Mantenere separati catalogo statico, logica client e servizi Supabase.
- Conservare la distinzione DEV locale / PROD pubblicato.
- Non esporre segreti nel frontend.
- I progressi cloud sono associati a `content_id`, quindi gli identificativi devono restare stabili.
- Ogni stagione è un record autonomo del catalogo; gli episodi sono contenuti nella scheda della stagione.
- Non modificare film o record esistenti per introdurre una serie senza richiesta specifica.

## 9. Stato delle verifiche e questioni aperte

### Verifiche completate
- Repository `main`, commit locale e `origin/main` risultavano allineati prima dell'integrazione; la migrazione ES Modules (commit `5e5feac`) e l'estrazione delle 10 funzioni di dominio in `js/catalog.js` (commit `e943c23`) sono state eseguite e pubblicate.
- La copia integrata è stata creata dalla baseline ZIP e contiene le quattro modifiche previste: nuovo `data/master.json`, nuovo `tools/genera_catalogo.py`, aggiornato `data/catalogo.json` e aggiornata questa documentazione.
- La migrazione a ES Modules (commit `5e5feac`) ha modificato `index.html`, `js/app.js` e `js/supabase-config.js` e ha introdotto `js/utils.js`; l'estrazione delle 10 funzioni di dominio in `js/catalog.js` (commit `e943c23`) ha ridotto `js/app.js`. I file non sono più identici alla baseline ZIP.
- Il generatore `--check`, la validazione JSON, i controlli statici JavaScript, l'equivalenza MASTER/catalogo, la verifica poster e i test negativi/sicurezza hanno avuto esito positivo.
- Il collaudo manuale browser e i controlli in sola lettura su Supabase DEV sono descritti nelle sezioni 3 e 6.

### Questioni ancora aperte
- La revisione documentale di `PROJECT.md` e `STATE.md` è stata completata, inclusa la correzione DOC4, ed è stata committata con `8405350`; le modifiche successive (standardizzazione dei nomi dei poster e aggiornamento della documentazione) sono state committate con `196f643`; escludere configurazioni locali, backup e artefatti temporanei. Prima di qualsiasi commit è necessaria un'autorizzazione esplicita.
- Valutare separatamente l'eventuale test controllato di un'operazione di salvataggio durante l'assenza di rete; non è stato eseguito nel collaudo descritto.

La documentazione distingue i controlli tecnici eseguiti direttamente dai riscontri del collaudo manuale comunicati dall'utente. Il completamento del collaudo non equivale a una certificazione assoluta di sicurezza o assenza di difetti.
