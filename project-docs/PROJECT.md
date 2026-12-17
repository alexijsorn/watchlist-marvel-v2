# PROJECT.md
## Identità, requisiti e architettura attuale

> Descrive lo stato implementato verificabile del progetto. Le funzionalità future appartengono a `ROADMAP.md`.

**Ultimo aggiornamento:** 2026-12-17  
**Base esaminata:** archivio `watchlist-marvel-v2.zip` ricevuto il 17/12/2026.

## 1. Identità

| Voce | Stato verificato |
|---|---|
| Nome | Watchlist Marvel V2 |
| Scopo | Web app personale per consultare il catalogo MCU e registrare i progressi di visione |
| Lingua interfaccia | Italiano (`index.html`, `lang="it"`) |
| Repository | Git presente nell'archivio; remote `origin` configurato su GitHub |
| Pubblicazione | GitHub Pages indicato come architettura di progetto già concordata; configurazione di deploy non inclusa nell'archivio ricevuto |
| Fase | Progetto esistente in evoluzione; stato di produzione da verificare separatamente |

## 2. Stack e architettura verificati

| Area | Tecnologia / componente | Evidenza |
|---|---|---|
| Interfaccia | HTML5 | `index.html` |
| Stili | CSS | `css/style.css` |
| Logica client | JavaScript vanilla | `js/app.js` |
| Backend gestito | Supabase | `js/supabase-config.js`, chiamate in `js/app.js` |
| SDK | Supabase JS UMD 2.120.0 da jsDelivr | script in `index.html` |
| Catalogo | JSON statico | `data/catalogo.json` |
| Dati cloud | PostgreSQL tramite Supabase | migrazione SQL presente |
| Automazione catalogo | Python | `tools/aggiorna_catalogo.py`, `tools/aggiungi_content_id.py` |
| Hosting | GitHub Pages, secondo decisione già concordata | workflow/configurazione di deploy non presenti nello ZIP |

### Ambienti Supabase
`js/supabase-config.js` seleziona due progetti Supabase in base all'hostname:
- `localhost`, `127.0.0.1` o `::1` → ambiente di sviluppo.
- ogni altro hostname → ambiente di produzione.

Le chiavi presenti nel file sono dichiarate publishable/client-side. Non inserire mai chiavi `service_role`, password o segreti nel frontend.

**Da verificare:** corrispondenza effettiva dei due progetti con gli ambienti DEV/PROD concordati e configurazione dei domini autorizzati in Supabase.

## 3. Funzionalità riscontrate nel codice

| Area | Funzionalità | Stato dell'evidenza |
|---|---|---|
| Account | Registrazione, login e logout | Implementazione presente in `index.html` e `js/app.js` |
| Account | Recupero password e cambio password | Chiamate Supabase presenti in `js/app.js` |
| Profilo | Lettura del nome visualizzato da `profiles` | Implementazione presente |
| Catalogo | Caricamento e validazione del JSON | Implementazione presente |
| Catalogo | Schede di dettaglio e poster | Struttura HTML, CSS e JS presente |
| Catalogo | Ricerca e filtri per stato, saga, fase e tipo | Elementi e logica presenti |
| Progressi | Salvataggio/lettura progressi utente tramite `user_progress` | Implementazione presente |
| Statistiche | Conteggio completati / da vedere e percentuale | Funzione `aggiornaStatistiche()` presente |
| Preferiti | Controllo grafico predisposto | Non collegato al filtraggio: commento esplicito in `js/app.js` |

> La presenza del codice non equivale a un test end-to-end superato. Nessuna prova runtime, test automatizzato o verifica del deploy è stata eseguita durante la sola ispezione dello ZIP.

## 4. Catalogo: fotografia del file ricevuto

| Dato | Riscontro |
|---|---:|
| Record totali | 48 |
| Film | 36 |
| Stagioni di serie TV | 12 |
| ID numerici duplicati | Nessuno rilevato |
| `content_id` duplicati | Nessuno rilevato |
| Percorsi poster mancanti | Nessuno rilevato per i record del catalogo |

Il catalogo contiene due schemi di campi:
- Film: `titolo`, `titolo_originale`, `anno`, `fase`, `tipo`, `durata`, `trama`.
- Serie: `title`, `originalTitle`, `year`, `phase`, `type`, `season`, `episodeCount`, `episodes`, `overview`.

`js/app.js` contiene funzioni di compatibilità per leggere entrambi gli schemi. Non uniformare o migrare i record senza un'attività specifica approvata.

**Problema da verificare:** nel testo di `data/catalogo.json` sono presenti sequenze anomale di codifica (es. `├á`, `├¿`, `├╣`) in alcune trame. Verificare e correggere la codifica come attività separata, dopo aver controllato l'origine e l'effetto visibile nell'app.

Nello ZIP sono presenti 66 file poster, ma il catalogo attuale contiene 48 record: i poster non referenziati non dimostrano da soli che i relativi contenuti siano già inseriti o approvati.

## 5. Struttura essenziale

| Percorso | Responsabilità |
|---|---|
| `index.html` | Struttura dell'interfaccia, form account, filtri, modali e contenitori |
| `css/style.css` | Stili e layout |
| `js/app.js` | Stato client, catalogo, filtri, statistiche, account e progressi |
| `js/supabase-config.js` | Selezione ambiente e inizializzazione client Supabase |
| `data/catalogo.json` | Dati dei film e delle stagioni |
| `tools/aggiorna_catalogo.py` | Dati master e aggiornamento del catalogo |
| `tools/aggiungi_content_id.py` | Generazione/controllo degli identificativi persistenti |
| `supabase/migrations/20261210140000_create_profiles_and_user_progress.sql` | Tabelle, RLS, policy e trigger profilo |
| `assets/poster/` | Poster dei contenuti |
| `assets/backgrounds/` | Immagini di sfondo |

## 6. Database e sicurezza

La migrazione presente crea:
- `profiles`: associa `user_id` a `display_name`.
- `user_progress`: associa un utente ai `content_id` completati.
- RLS abilitata su entrambe le tabelle.
- Policy che limitano lettura/modifica ai dati dell'utente autenticato.
- Trigger `handle_new_user()` per creare il profilo alla registrazione.

**Da verificare prima di modifiche DB:** schema effettivamente applicato su DEV e PROD, eventuali migrazioni successive non incluse nello ZIP e configurazione delle policy nei progetti Supabase.

## 7. Comandi e test

Nello ZIP non sono presenti `package.json`, suite di test o workflow GitHub Actions. Gli script Python esistono, ma i comandi operativi e le versioni Python supportate devono essere verificati prima di documentarli come procedura ufficiale.

## 8. Vincoli da preservare

- Mantenere separati catalogo statico, logica client e servizi Supabase.
- Conservare la distinzione DEV locale / PROD pubblicato.
- Non esporre segreti nel frontend.
- I progressi cloud sono associati a `content_id`, quindi gli identificativi devono restare stabili.
- Ogni stagione è un record autonomo del catalogo; gli episodi sono contenuti nella scheda della stagione.
- Non modificare film o record esistenti per introdurre una serie senza richiesta specifica.

## 9. Questioni aperte di documentazione
- Verificare deploy GitHub Pages e domini reali DEV/PROD.
- Verificare lo stato effettivo delle funzionalità in ambiente runtime.
- Verificare e pianificare la correzione della codifica delle trame.
- Chiarire quali poster aggiuntivi corrispondano a contenuti approvati e da inserire.
