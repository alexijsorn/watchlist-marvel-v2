# STATE.md
## Stato corrente e punto di ripartenza

> Fotografia dello stato successivo alla baseline ZIP del 17/12/2026, incluse le successive modifiche integrate e pubblicate. Il collaudo manuale runtime è stato eseguito dall'utente; da questo agente non è stato eseguito alcun test runtime.

**Ultimo aggiornamento:** 2026-12-30

## 1. Quadro generale

| Voce | Stato |
|---|---|
| Fase | Sviluppo / evoluzione |
| Codice esaminato | HTML, CSS, JS (vanilla ES Modules: `js/app.js`, `js/catalog.js`, `js/utils.js`, `js/supabase-config.js`), JSON, script Python e migrazioni SQL (4 file in `supabase/migrations/`) |
| Catalogo | 66 record: 37 film e 29 stagioni di serie TV; poster 66/66 coerenti; `trama` e `overview` coincidenti su tutti i record; 8 trame eccedono il limite indicativo di 700 caratteri (vedi sotto). |
| Verifiche runtime | Eseguite dal collaudo manuale (reportato dall'utente) |

### Le 8 trame oltre il limite indicativo di 700 caratteri

Il limite di 700 caratteri è indicativo (D-004); le otto eccezioni sono motivate e approvate dall'utente.

| content_id | Titolo | Lunghezza |
|---|---|---:|
| `movie-avengers-endgame-2019` | Avengers: Endgame | 851 |
| `series-hawkeye-2021-s1` | Hawkeye | 794 |
| `series-luke-cage-2016-s1` | Luke Cage | 760 |
| `series-the-falcon-and-the-winter-soldier-2021-s1` | The Falcon and the Winter Soldier | 730 |
| `series-ms-marvel-2022-s1` | Ms. Marvel | 728 |
| `series-jessica-jones-2015-s1` | Jessica Jones | 728 |
| `series-luke-cage-2018-s2` | Luke Cage | 725 |
| `series-daredevil-2016-s2` | Daredevil | 722 |

Le altre 58 trame sono entro 700 caratteri.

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

I test manuali STEP 3A3 superati (riportati dall'utente) riguardano: catalogo, ricerca e filtri, statistiche e schede di dettaglio.

Architettura attuale: moduli ES (`js/app.js`, `js/catalog.js`, `js/utils.js`, `js/supabase-config.js`). Autenticazione, `caricaCatalogo()` e UI restano in `js/app.js`; le analisi STEP 4A1 e STEP 5A1 non hanno autorizzato trasferimenti in `js/auth.js` o `js/ui.js`.

## 3. Attività

| ID | Elemento | Stato |
|---|---|---|
| S-001 | Verificare deploy GitHub Pages e collegamento DEV/PROD | Deploy GitHub Pages verificato tramite pubblicazione e workflow riuscito; selezione DEV/PROD verificata a livello di configurazione e collaudo DEV; nuovo collaudo end-to-end su PROD non eseguito |
| S-002 | Verificare la codifica anomala delle trame in `data/catalogo.json` | Verificato e chiuso: nessuna anomalia di codifica rilevata; `trama` e `overview` coincidenti su tutti i 66 record; WM-002 rimossa da `ROADMAP.md` |
| S-003 | Confermare i prossimi contenuti da aggiungere al catalogo | In attesa dell'utente |
| S-004 | Audit e rinomina poster | Completato: audit dei 66 poster; 13 rinomine secondo D-007 (rimozione del punto in `042_ms._marvel_s1.jpg` e zero-padding degli ID 50–62); aggiornamento dei riferimenti in `data/master.json`; rigenerazione del catalogo; verifica di corrispondenza 66/66; `genera_catalogo.py --check` superato; test manuali conclusi (riportati dall'utente) |

## 4. Prossimo passaggio concordato
La revisione documentale del 29/12 è stata committata con `8405350`. Le modifiche successive sono ancora nel working tree e non sono state committate: 13 rinomine poster in staging (rimozione del punto in `042_ms._marvel_s1.jpg` e zero-padding degli ID 50–62), modifiche a `data/master.json`, `data/catalogo.json`, `DECISIONS.md` e `ROADMAP.md`, più la modifica di `PROJECT.md` e `STATE.md` (i due documenti oggetto di questo intervento). Commit e push richiedono un'autorizzazione esplicita. Non apportare modifiche al codice o al catalogo senza una specifica richiesta.

## 5. Limiti dell'ispezione
- Non è stato avviato il sito in browser da questo agente.
- Non sono stati eseguiti test automatici, build o deploy.
- Non è stato verificato lo stato corrente dei database Supabase remoti.
- La presenza di file poster non equivale all'approvazione dei relativi contenuti.
