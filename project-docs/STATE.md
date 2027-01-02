# STATE.md
## Stato corrente e punto di ripartenza

> Fotografia dello stato successivo alla baseline ZIP del 17/12/2026, incluse le successive modifiche integrate e pubblicate. Il collaudo manuale runtime è stato eseguito dall'utente; da questo agente non è stato eseguito alcun test runtime.

**Ultimo aggiornamento:** 2027-01-02

## 1. Quadro generale

| Voce | Stato |
|---|---|
| Fase | Sviluppo / evoluzione |
| Codice esaminato | HTML, CSS, JS (vanilla ES Modules: `js/app.js`, `js/catalog.js`, `js/utils.js`, `js/supabase-config.js`), JSON, script Python e migrazioni SQL (4 file in `supabase/migrations/`) |
| Catalogo | 66 record: 37 film e 29 stagioni di serie TV; poster 66/66 coerenti; `trama` e `overview` coincidenti su tutti i record; 7 trame eccedono il limite indicativo di 700 caratteri (vedi sotto). |
| Verifiche runtime | Eseguite dal collaudo manuale (reportato dall'utente) |

### Le 7 trame oltre il limite indicativo di 700 caratteri

Il limite di 700 caratteri è indicativo (D-004); le sette eccezioni sono motivate e approvate dall'utente.

| content_id | Titolo | Lunghezza |
|---|---|---:|
| `series-hawkeye-2021-s1` | Hawkeye | 794 |
| `series-luke-cage-2016-s1` | Luke Cage | 760 |
| `series-the-falcon-and-the-winter-soldier-2021-s1` | The Falcon and the Winter Soldier | 730 |
| `series-ms-marvel-2022-s1` | Ms. Marvel | 728 |
| `series-jessica-jones-2015-s1` | Jessica Jones | 728 |
| `series-luke-cage-2018-s2` | Luke Cage | 725 |
| `series-daredevil-2016-s2` | Daredevil | 722 |

Le altre 59 trame sono entro 700 caratteri.

### Esito dell'audit editoriale delle trame

L'audit editoriale delle 66 trame presenti nel MASTER (STEP 5) è stato completato; il dettaglio è formalizzato nella sezione 7.G di `ROADMAP.md`.

- Sono state esaminate tutte le 66 trame presenti nel MASTER. L'analisi ha riguardato correttezza fattuale, coerenza narrativa, formulazione italiana, aderenza a D-004 e presenza di elementi promozionali o imprecisioni.
- L'analisi delle 66 trame ha riguardato la plausibilità e la coerenza fattuale e narrativa dei testi, ma non ha comportato una verifica sistematica di ogni singola affermazione attraverso fonti primarie ufficiali.
- Sono state individuate e approvate sei correzioni editoriali, riguardanti le overview di Black Panther, Spider-Man: Homecoming, Daredevil — Stagione 3, Ant-Man and the Wasp, Avengers: Endgame e Spider-Man: Far From Home.
- Le sei correzioni sono state applicate esclusivamente ai rispettivi campi `overview` di `data/master.json`; le sei versioni finali sono state sottoposte a revisione indipendente; le correzioni approvate risultano presenti nel MASTER; gli identificativi e gli altri dati dei record non sono stati modificati nell'intervento editoriale.
- `data/catalogo.json` è stato rigenerato mediante il generatore ufficiale: `python tools/genera_catalogo.py --write` (output: `OK: catalogo generato e verificato (66 record).`); successivamente è stato eseguito `python tools/genera_catalogo.py --check` (output: `OK: MASTER valido; generazione in memoria completata (66 record).` e `Modalità controllo: nessun file modificato.`).
- Il confronto indipendente del diff ha confermato esattamente sei modifiche, tutte e sole relative ai campi `trama` dei record interessati; gli altri campi del catalogo non sono stati modificati.
- Con la sostituzione della trama di Avengers: Endgame, la trama di quel record rientra nel limite indicativo di 700 caratteri.

## 2. Funzionalità riscontrate nel codice
- Autenticazione: registrazione, login, logout, recupero e cambio password.
- Profilo: lettura del nome visualizzato e modifica via RPC `update_my_display_name`.
- Catalogo: caricamento, validazione, poster, dettagli, ricerca e filtri.
- Progressi: lettura/scrittura cloud tramite `user_progress`.
- Statistiche: conteggio completati, da vedere e percentuale.
- Preferiti: gestione preferiti personali collegata al filtraggio della griglia tramite tabella `user_favorites` in Supabase. Persistenza dopo refresh e sincronizzazione tra schede (verificate nel collaudo in DEV).
- UI: menu a tendina per filtri, menu account, modali, gestione focus e adattamento dei titoli.

Questa è una ricognizione statica; il collaudo manuale runtime è stato eseguito dall'utente (vedi sezione del progetto). Non è una certificazione del corretto funzionamento online.

### Registro dei commit verificati (cronologia Git)

| Commit | Contenuto |
|---|---|
| `525707b` | Baseline: generatore di recupero dei `content_id` mancanti. |
| `5e5feac` | Migrazione iniziale a ES Modules: `js/utils.js`, import in `index.html`, `js/app.js`, `js/supabase-config.js`. |
| `e943c23` | Estrazione delle 10 funzioni di dominio in `js/catalog.js`. |
| `8405350` | `docs: update project and state documentation`. |
| `196f643` | `refactor: standardize poster filenames and update documentation` (13 rinomine poster, aggiornamento `data/master.json`, `data/catalogo.json`, `DECISIONS.md`, `ROADMAP.md`, `PROJECT.md`, `STATE.md`). |
| `6424001` | `docs: formalize WM-003 and WM-004 workflows` (formalizzazione di STEP 3B e STEP 4C in `ROADMAP.md`, aggiornamento di `PROJECT.md` e `STATE.md`). |

I test manuali STEP 3A3 superati (riportati dall'utente) riguardano: catalogo, ricerca e filtri, statistiche e schede di dettaglio.

Architettura attuale: moduli ES (`js/app.js`, `js/catalog.js`, `js/utils.js`, `js/supabase-config.js`). Autenticazione, `caricaCatalogo()` e UI restano in `js/app.js`; le analisi STEP 4A1 e STEP 5A1 non hanno autorizzato trasferimenti in `js/auth.js` o `js/ui.js`.

## 3. Attività

| ID | Elemento | Stato |
|---|---|---|
| S-001 | Verificare deploy GitHub Pages e collegamento DEV/PROD | Deploy GitHub Pages verificato tramite pubblicazione e workflow riuscito; selezione DEV/PROD verificata a livello di configurazione e collaudo DEV; nuovo collaudo end-to-end su PROD non eseguito |
| S-002 | Verificare la codifica anomala delle trame in `data/catalogo.json` | Verificato e chiuso: nessuna anomalia di codifica rilevata; `trama` e `overview` coincidenti su tutti i 66 record; WM-002 rimossa da `ROADMAP.md` |
| S-003 | Confermare i prossimi contenuti da aggiungere al catalogo | I 66 contenuti sono confermati; l'ordinamento cronologico è verificato e approvato e WM-003 è completata; chiusura approvata dall'utente il 02/01/2027 (esito formalizzato nella sezione 7.H di `ROADMAP.md`); il catalogo resta fermo a 66 contenuti e eventuali nuovi inserimenti richiederanno una futura indicazione esplicita dell'utente; criteri di completamento definiti nella sezione 7 di `ROADMAP.md` |
| S-004 | Audit e rinomina poster | Completato: audit dei 66 poster; 13 rinomine secondo D-007 (rimozione del punto in `042_ms._marvel_s1.jpg` e zero-padding degli ID 50–62); aggiornamento dei riferimenti in `data/master.json`; rigenerazione del catalogo; verifica di corrispondenza 66/66; `genera_catalogo.py --check` superato; test manuali conclusi (riportati dall'utente) |

## 4. Prossimo passaggio concordato
La revisione documentale del 29/12 è stata committata con `8405350`. Le modifiche successive sono state completate e committate con `196f643` (`refactor: standardize poster filenames and update documentation`): 13 rinomine poster (rimozione del punto in `042_ms._marvel_s1.jpg` e zero-padding degli ID 50–62), modifiche a `data/master.json`, `data/catalogo.json`, `DECISIONS.md` e `ROADMAP.md`, più la modifica di `PROJECT.md` e `STATE.md`. Commit e push richiedono un'autorizzazione esplicita. Non apportare modifiche al codice o al catalogo senza una specifica richiesta.

STEP 3B (30/12/2026): i criteri di completamento di WM-003 sono formalizzati nella sezione 7 di `ROADMAP.md`. La chiusura di WM-003 restava subordinata al rispetto dei criteri e all'approvazione dell'utente al momento di STEP 3B. La verifica periodica dei contenuti 2025–2026 è esclusa da WM-003 e potrà essere valutata separatamente in futuro. La numerazione storica dei poster non coincide necessariamente con `catalog_id`; i casi già verificati di differenza sono conformi a D-007 e non richiedono rinomine. Le modifiche STEP 3B (`ROADMAP.md`, `STATE.md`) sono state committate con `6424001` (pubblicato su `main`).

STEP 4C (31/12/2026): il protocollo di audit tecnico WM-004 è approvato dall'utente e formalizzato nella sezione 8 di `ROADMAP.md`, sulla base delle analisi READ ONLY degli STEP 4A e 4B. Sintesi del protocollo adottato: controlli generali obbligatori per ogni attività (stato Git iniziale e finale, verifica dei soli file autorizzati, `git diff --check` e `git diff --cached --check`, controllo della documentazione interessata); controlli condizionati dal tipo di modifica (controlli sintattici HTML/CSS/JavaScript, verifica di tutti i moduli JavaScript con Node.js e coerenza import/export quando interessati, `python tools/genera_catalogo.py --check` con confronto in sola lettura tra catalogo generato e `data/catalogo.json`, controlli poster con file mancanti, file orfani, riferimenti duplicati, nomenclatura D-007, estensioni e corrispondenza tra file e riferimenti, collaudo manuale delle aree applicative interessate e verifica delle regressioni, controlli Supabase su configurazione, ambiente, autenticazione, database e policy RLS, verifiche di compatibilità/deployment); audit completo soltanto su richiesta dell'utente o quando concordato, senza periodicità automatica approvata.

STEP 1B (31/12/2026): l'esito dell'audit cronologico MCU (STEP 1A) è formalizzato nella sezione 7.F di `ROADMAP.md`. I 66 contenuti attuali sono confermati, l'ordinamento cronologico è stato verificato e approvato, non sono richieste modifiche a `data/master.json` o `data/catalogo.json`, non sono previsti nuovi inserimenti al momento e `Avengers: Doomsday` e `Avengers: Secret Wars` restano esclusi; eventuali aggiornamenti futuri saranno valutati quando emergeranno nuove informazioni ufficiali.

Distinzione tra controlli automatici e manuali: sono automatici i controlli eseguibili tramite comando (stato Git, `git diff --check`, `node --check` sui moduli JavaScript, `python tools/genera_catalogo.py --check`, confronti degli elenchi dei poster tramite procedure o comandi ad hoc); restano manuali i controlli visivi dei poster, la coerenza import/export, il collaudo delle funzionalità nel browser, i controlli Supabase e le verifiche di compatibilità/deployment. Ogni risultato è distinto tra verificato, non verificato e non applicabile. Limiti ancora aperti: il controllo sintattico Node.js non equivale a un test runtime e non garantisce da solo la risoluzione degli import; i controlli visivi dei poster e il collaudo browser restano manuali; non esiste una suite di test automatica nel progetto; la modalità offline non è un requisito confermato e non introduce nuovi obblighi di implementazione.

### STEP 6 — Chiusura WM-003 (02/01/2027)

L'utente ha approvato la chiusura di WM-003: i criteri di completamento della sezione 7 di `ROADMAP.md` sono stati soddisfatti e gli audit cronologico, tecnico, strutturale, visivo ed editoriale sono conclusi secondo i rispettivi ambiti; in particolare, gli audit tecnico e strutturale citati sono quelli pertinenti ai criteri WM-003; l'esito complessivo è formalizzato nella sezione 7.H di `ROADMAP.md`. I 66 contenuti restano confermati (37 film e 29 stagioni), l'ordinamento cronologico MCU è verificato e approvato e il catalogo resta fermo a 66 contenuti; eventuali nuovi inserimenti richiederanno una futura indicazione esplicita dell'utente.

### STEP 7B — Allineamento PROD di user_progress (02/01/2027)

Intervento eseguito sul progetto Supabase PROD (`watchlist-marvel-v2`), su esplicita autorizzazione dell'utente, per allineare la struttura della tabella `public.user_progress` alla struttura già presente nel progetto DEV (`watchlist-marvel-v2-sviluppo`), nel rispetto del protocollo WM-004 (sezione 8 di `ROADMAP.md`).

- Intervento strutturale effettuato su PROD: eliminazione della colonna `completed_at`, che conteneva 3 date valorizzate; nessun backup, eliminazione consapevolmente autorizzata; vincolo UNIQUE rinominato da `user_progress_user_content_key` a `user_progress_user_id_content_id_key`.
- Verifiche SQL eseguite e risultati (sul progetto PROD): struttura confermata (`id` bigint NOT NULL, `created_at` timestamp with time zone NOT NULL, `user_id` uuid NOT NULL, `content_id` text NOT NULL); vincoli confermati (PRIMARY KEY (`id`); FOREIGN KEY (`user_id`) REFERENCES `auth.users(id)` ON DELETE CASCADE; UNIQUE (`user_id`, `content_id`) denominato `user_progress_user_id_content_id_key`); dati confermati (3 record presenti prima dell'intervento e 3 record presenti dopo).
- Coerenza con la migrazione ufficiale `supabase/migrations/20261210140000_create_profiles_and_user_progress.sql` per colonne, tipologie, vincoli e relazioni; l'ordine fisico delle colonne è differente, senza rilevanza funzionale.
- Collaudo manuale dell'applicazione: esito positivo riferito dall'utente; nessuna dichiarazione di copertura completa.
- Verifiche non eseguite: nessun test automatico o verifica esaustiva; il completamento non dichiara la chiusura di WM-004.

## 5. Limiti dell'ispezione
- Non è stato avviato il sito in browser da questo agente.
- Non sono stati eseguiti test automatici, build o deploy.
- Non è stato verificato lo stato corrente dei database Supabase remoti.
- La presenza di file poster non equivale all'approvazione dei relativi contenuti.
