# ROADMAP.md
## Evoluzione della Watchlist Marvel V2

> La roadmap non autorizza da sola lo sviluppo. Le voci devono essere approvate e avviate dall'utente.

**Ultimo aggiornamento:** 2027-01-02

## 1. Stati
- **PROPOSTO:** idea da valutare.
- **APPROVATO:** decisione approvata per la roadmap.
- **IN CORSO:** attività avviata su richiesta dell'utente.
- **COMPLETATO:** realizzato e verificato.
- **RINVIATO / ESCLUSO:** non da realizzare adesso.

## 2. Attività note da conversazioni precedenti

| ID | Attività / risultato | Stato | Note |
|---|---|---|---|
| WM-005 | Refresh automatico dei Preferiti al ritorno in primo piano | PROPOSTO | Priorità ALTA approvata dall'utente. Attività ancora PROPOSTA; implementazione NON autorizzata. Richiede esplicita autorizzazione dell'utente prima dell'avvio. Verifica: NON IMPLEMENTATO rispetto al requisito specifico di aggiornamento automatico dei Preferiti al ritorno in primo piano; il listener attuale aggiorna progressi e statistiche, ma non invalida la cache dei Preferiti; qualsiasi implementazione ulteriore richiede una nuova autorizzazione dell'utente. |
| WM-006 | Gestione visibile degli errori di caricamento | PROPOSTO | Priorità MEDIA approvata dall'utente. Attività ancora PROPOSTA; implementazione NON autorizzata. Richiede esplicita autorizzazione dell'utente prima dell'avvio. Verifica: PARZIALMENTE IMPLEMENTATO; il messaggio visibile riguarda gli errori di caricamento del catalogo e dei progressi; gli errori di caricamento dei Preferiti vengono gestiti soltanto tramite console; il testo «Riprova» non attiva un vero tentativo automatico; il completamento richiede una nuova autorizzazione dell'utente. |
| WM-007 | Messaggi per gli stati senza risultati | PROPOSTO | Priorità MEDIA approvata dall'utente. Attività ancora PROPOSTA; implementazione NON autorizzata. Richiede esplicita autorizzazione dell'utente prima dell'avvio. |
| WM-003 | Completare/aggiornare il catalogo secondo le decisioni editoriali e di classificazione concordate | COMPLETATO | Inserimento contenuti uno alla volta su indicazione dell'utente; non avviare autonomamente. Criteri della sezione 7 soddisfatti; audit cronologico, tecnico, strutturale, visivo ed editoriale conclusi secondo i rispettivi ambiti (esiti nelle sezioni 7.F, 7.G e 7.H); chiusura approvata dall'utente il 02/01/2027. Il catalogo resta fermo a 66 contenuti; eventuali nuovi inserimenti richiederanno una futura indicazione esplicita dell'utente. |
| WM-004 | Verificare audit tecnico dopo modifiche significative | APPROVATO | Protocollo di audit tecnico approvato dall'utente e formalizzato nella sezione 8 (STEP 4C, 31/12/2026). L'audit completo resta eseguito solo su richiesta dell'utente o quando concordato; la chiusura resta subordinata alla revisione indipendente di ChatGPT e alla verifica dell'utente. L'intervento STEP 7B (allineamento PROD di `user_progress`, 02/01/2027) è documentato nella sezione 8.F. |

## 3. Vincoli già concordati per il catalogo

- Film e serie TV convivono in un unico catalogo principale.
- Ogni stagione è un elemento autonomo.
- Ordinamento principale: cronologia MCU concordata.
- Le serie utilizzano i filtri già esistenti.
- Il progresso delle serie è registrato a livello di stagione.
- Gli episodi sono mostrati nella scheda di dettaglio della stagione.
- Aggiungere un titolo alla volta, solo su indicazione dell'utente.
- Poster e trama devono essere forniti o confermati secondo il processo concordato.

## 4. Contenuti separati dal catalogo principale

La sezione «Altro / Approfondimenti» resta distinta dal catalogo principale e comprende le categorie concordate:
- Speciali.
- Serie animate, secondo la classificazione scelta.
- Fumetti.
- Serie legacy e contenuti correlati.
- Videogiochi.

Non introdurre queste categorie nel catalogo principale senza una richiesta specifica.

## 5. Regole editoriali delle trame

- Lunghezza: minimo 500 caratteri, ideale circa 600, massimo 700 come limite indicativo; sono ammesse eccezioni motivate e approvate dall'utente.
- Italiano chiaro e professionale; testo originale e informazioni verificate.
- Nessuno spoiler, recensione o giudizio personale.
- Struttura: contesto, evento scatenante, sfida e chiusura aperta.
- Includere solo personaggi e riferimenti MCU necessari.
- Controllo qualità prima dell'inserimento.

## 6. Regole di gestione
- Non trasformare una proposta in attività avviata.
- Non aggiungere contenuti al catalogo senza indicazione dell'utente.
- Rimuovere dalla roadmap le attività concluse dopo aver aggiornato lo stato effettivo.
- Conservare soltanto attività future ancora pertinenti.

## 7. Criteri di completamento di WM-003

Criteri approvati dall'utente e formalizzati con STEP 3B (30/12/2026) sulla base dell'analisi READ ONLY; la formalizzazione con STEP 3B non dichiarava la chiusura di WM-003.

### A. Completezza dei contenuti
- Tutti i contenuti confermati dall'utente devono essere presenti nel MASTER.
- Nessun titolo può essere aggiunto autonomamente.
- Inserimento di un titolo alla volta.
- Ogni stagione costituisce un record autonomo.
- La selezione dei contenuti è collegata a S-003.

### B. Correttezza tecnica
- MASTER come fonte principale.
- Catalogo generato esclusivamente tramite `tools/genera_catalogo.py`.
- `python tools/genera_catalogo.py --check` superato.
- `content_id` stabili, univoci e conformi a D-005.
- `catalog_id` e `catalog_order` univoci e coerenti.
- Campi obbligatori presenti.
- Episodi e durate delle serie coerenti.
- Riferimenti poster presenti, corretti e senza file orfani.
- Nomenclatura conforme a D-007.
- Coerenza MASTER/catalogo.

### C. Qualità editoriale
- Trame conformi a D-004.
- Minimo 500 caratteri.
- Circa 600 caratteri come lunghezza ideale.
- Massimo 700 caratteri indicativo, salvo eccezioni motivate e approvate.
- Le 7 eccezioni già approvate restano valide e non devono essere riaperte automaticamente.
- Poster verificati tecnicamente e visivamente, per correttezza del soggetto e coerenza con il contenuto.

### D. Procedura e chiusura
- Inserimento esclusivamente su indicazione dell'utente.
- Un titolo alla volta.
- Verifiche tecniche ed editoriali dopo ogni inserimento.
- Chiusura soltanto quando tutti i contenuti confermati sono presenti e verificati e l'utente ne approva la conclusione.

### E. Esclusioni e precisazioni
- La verifica periodica dei contenuti 2025–2026 è esclusa da WM-003.
- Potrà essere valutata separatamente in futuro, senza creare ora nuove attività.
- La numerazione storica dei poster non coincide necessariamente con `catalog_id`.
- I casi già verificati in cui i numeri differiscono sono conformi a D-007 e non richiedono rinomine.

### F. Esito dell'audit cronologico MCU

L'audit cronologico MCU (STEP 1A) è stato verificato e approvato; il suo esito è formalizzato con STEP 1B (31/12/2026).

- I 66 contenuti attuali sono confermati.
- L'ordinamento cronologico è stato verificato e approvato.
- Non sono richieste modifiche a `data/master.json` o `data/catalogo.json`.
- Non sono previsti nuovi inserimenti al momento; eventuali aggiornamenti futuri saranno valutati quando emergeranno nuove informazioni ufficiali.
- `Avengers: Doomsday` e `Avengers: Secret Wars` restano esclusi.

### G. Esito dell'audit editoriale delle trame

L'audit editoriale delle 66 trame presenti nel MASTER (STEP 5) è stato completato e formalizzato in questa sezione.

- Sono state esaminate tutte le 66 trame presenti nel MASTER. L'analisi ha riguardato correttezza fattuale, coerenza narrativa, formulazione italiana, aderenza a D-004 e presenza di elementi promozionali o imprecisioni.
- L'analisi delle 66 trame ha riguardato la plausibilità e la coerenza fattuale e narrativa dei testi, ma non ha comportato una verifica sistematica di ogni singola affermazione attraverso fonti primarie ufficiali.
- Sono state individuate e approvate sei correzioni editoriali, riguardanti le overview di:
  1. Black Panther
  2. Spider-Man: Homecoming
  3. Daredevil — Stagione 3
  4. Ant-Man and the Wasp
  5. Avengers: Endgame
  6. Spider-Man: Far From Home
- Le sei correzioni sono state applicate esclusivamente ai rispettivi campi `overview` di `data/master.json`.
- Le sei versioni finali sono state sottoposte a revisione indipendente.
- Le correzioni approvate risultano presenti nel MASTER.
- Gli identificativi e gli altri dati dei record non sono stati modificati nell'intervento editoriale.
- `data/catalogo.json` è stato rigenerato mediante il generatore ufficiale: `python tools/genera_catalogo.py --write`; il comando ha restituito `OK: catalogo generato e verificato (66 record).`
- Successivamente è stato eseguito `python tools/genera_catalogo.py --check`; il controllo ha restituito `OK: MASTER valido; generazione in memoria completata (66 record).` e `Modalità controllo: nessun file modificato.`
- Il confronto indipendente del diff ha confermato esattamente sei modifiche, tutte e sole relative ai campi `trama` dei record interessati; gli altri campi del catalogo non sono stati modificati.
- Con la sostituzione della trama di Avengers: Endgame, la trama di quel record rientra nel limite indicativo di 700 caratteri.
- Limiti dell'intervento: le modifiche riguardano esclusivamente i campi `overview` (MASTER) e `trama` (catalogo) dei sei record interessati; non sono stati eseguiti controlli sul comportamento runtime dell'applicazione né verifiche visive dei poster.

### H. Esito e chiusura di WM-003

Chiusura approvata dall'utente il 02/01/2027, dopo il rispetto dei criteri della sezione 7; sintesi dell'esito. I controlli tecnici e strutturali citati riguardano gli ambiti verificati per WM-003 e non rappresentano la chiusura dell'audit complessivo di WM-004.

- Catalogo confermato a 66 record: 37 film e 29 stagioni.
- Completezza dei contenuti confermati e corrispondenza MASTER/catalogo verificate.
- Ordinamento cronologico MCU verificato e approvato (vedere sezione 7.F).
- Identificativi, struttura dei record e riferimenti poster verificati.
- I 66 poster sono stati esaminati visivamente; non sono state necessarie correzioni.
- Le 66 trame sono state esaminate editorialmente e sei correzioni approvate e applicate (vedere sezione 7.G).
- Il generatore ufficiale e il relativo `python tools/genera_catalogo.py --check` sono stati superati.
- Le sette eccezioni di lunghezza delle trame restano mantenute come approvate.
- Il catalogo resta fermo a 66 contenuti; eventuali nuovi inserimenti richiederanno una futura indicazione esplicita dell'utente.

Limiti: l'audit editoriale non ha comportato una verifica sistematica di ogni singola affermazione tramite fonti primarie ufficiali.

## 8. Protocollo di audit tecnico (WM-004)

Protocollo approvato dall'utente e formalizzato con STEP 4C (31/12/2026) sulla base delle analisi READ ONLY degli STEP 4A e STEP 4B; la formalizzazione non dichiara la chiusura di WM-004.

Il protocollo distingue i controlli generali obbligatori (A), i controlli condizionati dal tipo di modifica (B) e i controlli periodici (C); le regole tecniche sono in D e la matrice di applicabilità è in E. La sezione non ripete regole già presenti in `DECISIONS.md` e in `WORKFLOW.md`; per i poster si applica la nomenclatura D-007, per il catalogo il generatore ufficiale.

### A. Controlli generali obbligatori

Da eseguire per ogni attività di modifica, qualunque sia il tipo di intervento.

- Stato Git iniziale e finale: rilevare lo stato Git (ad esempio con `git status --porcelain`) all'inizio e alla fine dell'attività.
- Verifica dei soli file autorizzati: confrontare i file effettivamente modificati con l'elenco dei file autorizzati per l'attività.
- Controllo whitespace: eseguire `git diff --check` per le modifiche non staged e `git diff --cached --check` per quelle staged.
- Controllo della documentazione interessata: rileggere integralmente le sezioni documentali coinvolte e verificare la coerenza tra `ROADMAP.md`, `STATE.md` e il resto della documentazione.

### B. Controlli condizionati dal tipo di modifica

Da eseguire soltanto quando l'attività tocca l'area corrispondente; se l'area non è interessata, il controllo è dichiarato non applicabile.

1. **HTML/CSS/JavaScript:** controlli sintattici pertinenti sui file modificati.
2. **JavaScript:** verifica di tutti i moduli con Node.js e, quando gli import/export sono interessati, verifica della loro coerenza.
3. **MASTER/catalogo:** `python tools/genera_catalogo.py --check` e confronto in sola lettura tra il catalogo generato dal MASTER e `data/catalogo.json`.
4. **Poster:** file mancanti, file orfani, riferimenti duplicati, nomenclatura conforme a D-007, estensioni e corrispondenza tra file e riferimenti.
5. **Funzionalità:** collaudo manuale delle aree applicative interessate e verifica delle regressioni (vedere la sezione 5 di `WORKFLOW.md`).
6. **Supabase:** controlli pertinenti a configurazione, ambiente, autenticazione, database e policy RLS.
7. **Compatibilità/deployment:** verifiche pertinenti alle modifiche che incidono sulla pubblicazione o sullo schema.

### C. Controlli periodici

- L'audit completo è eseguito soltanto su richiesta dell'utente o quando esplicitamente concordato.
- Non è approvata alcuna periodicità automatica: non introdurre cadenze automatiche non approvate.

### D. Regole tecniche

- Il generatore ufficiale del catalogo è `tools/genera_catalogo.py`; gli script legacy `tools/aggiorna_catalogo.py` e `tools/aggiungi_content_id.py` non devono essere utilizzati nel flusso ordinario.
- Il confronto MASTER/catalogo è eseguito senza riscrivere il catalogo.
- Il controllo sintattico con Node.js non equivale a un test runtime e non garantisce da solo la risoluzione degli import.
- I controlli visivi dei poster e il collaudo nel browser restano manuali.
- Non dichiarare superato un test non effettivamente eseguito.
- Distinguere sempre i risultati tra verificato, non verificato e non applicabile.
- Non introdurre nuove dipendenze o automazioni in questa fase.
- La modalità offline non è attualmente un requisito confermato: non introdurre nuovi obblighi di implementazione offline.

### E. Matrice di applicabilità

| Controllo | Obbligatorio quando | Condizionato quando | Comando o procedura | Risultato atteso | Limiti della verifica | Natura |
|---|---|---|---|---|---|---|
| Stato Git iniziale e finale | Sempre, per ogni attività | — | `git status --porcelain` all'inizio e alla fine dell'attività | Elenco dei file modificati coerente con l'autorizzazione | Non valuta la correttezza dei contenuti | Automatico |
| Verifica dei soli file autorizzati | Sempre, per ogni attività | — | Confronto tra i file modificati rilevati da Git e l'elenco dei file autorizzati | Nessun file modificato fuori autorizzazione | Comparazione effettuata manualmente | Manuale |
| Controllo whitespace | Sempre, per ogni attività | — | `git diff --check` per modifiche non staged e `git diff --cached --check` per modifiche staged | Nessun errore di whitespace nelle differenze | Non sostituisce un controllo generale dei conflitti | Automatico |
| Controllo della documentazione interessata | Sempre, quando l'attività tocca file documentali | — | Rilettura integrale delle sezioni interessate e verifica di coerenza tra `ROADMAP.md` e `STATE.md` | Sezioni documentali coerenti e aggiornate | Lettura manuale; non equivale a una revisione indipendente | Manuale |
| Controlli sintattici HTML/CSS/JavaScript | — | Modifiche a HTML, CSS o JavaScript | Controlli sintattici pertinenti sui file modificati; per i file JavaScript, `node --check` | Sintassi valida dei file modificati | Non verifica il comportamento runtime né il rendering | Automatico per JavaScript (`node --check`); manuale per HTML/CSS |
| Verifica dei moduli JavaScript e coerenza import/export | — | Modifiche a file JavaScript; la coerenza import/export riguarda i moduli interessati | `node --check` su tutti i moduli; esame della coerenza degli import/export | Nessun errore di sintassi; import/export coerenti tra i moduli interessati | Il controllo sintattico non è un test runtime e non garantisce da solo la risoluzione degli import | Automatico per la sintassi; manuale per la coerenza import/export |
| MASTER/catalogo | — | Modifiche a `data/master.json`, a `data/catalogo.json` o al generatore | `python tools/genera_catalogo.py --check`; confronto in sola lettura tra catalogo generato e `data/catalogo.json` | Check superato; catalogo coerente con il MASTER | Il confronto è in sola lettura e non riscrive il catalogo | Automatico |
| Poster | — | Modifiche ai file poster o ai loro riferimenti | Verifica di file mancanti, file orfani, riferimenti duplicati, nomenclatura D-007, estensioni e corrispondenza file/riferimenti | Nessun poster mancante, orfano o duplicato; nomenclatura ed estensioni conformi; corrispondenza file/riferimenti | I controlli visivi dei poster restano manuali | Automatico per elenchi e confronti; manuale per il visivo |
| Funzionalità | — | Modifiche con effetto sul comportamento applicativo | Collaudo manuale delle aree applicative interessate e verifica delle regressioni (sezione 5 di `WORKFLOW.md`) | Comportamento atteso confermato; nessuna regressione | Il collaudo è manuale e richiede l'esecuzione nel browser | Manuale |
| Supabase | — | Modifiche a configurazione, ambiente, autenticazione, database o policy RLS | Controlli pertinenti a configurazione, ambiente, autenticazione, database e policy RLS | Coerenza tra codice, migrazioni e impostazioni | Lo stato remoto non è verificato senza operazioni autorizzate su Supabase | Manuale |
| Compatibilità/deployment | — | Modifiche che incidono sulla pubblicazione o sullo schema | Verifiche pertinenti alle modifiche che incidono sulla pubblicazione o sullo schema | Nessuna regressione della pubblicazione o dello schema | Non sostituisce un collaudo end-to-end su PROD | Manuale |

### F. Esito dell'intervento STEP 7B (02/01/2027)

Intervento eseguito sul progetto Supabase PROD (`watchlist-marvel-v2`), su esplicita autorizzazione dell'utente, per allineare la struttura della tabella `public.user_progress` alla struttura già presente nel progetto DEV (`watchlist-marvel-v2-sviluppo`), nel rispetto del protocollo WM-004 (controlli B.6 Supabase e B.5 funzionalità applicabili).

- Intervento strutturale effettuato su PROD: eliminazione della colonna `completed_at`, che conteneva 3 date valorizzate; nessun backup, eliminazione consapevolmente autorizzata; vincolo UNIQUE rinominato da `user_progress_user_content_key` a `user_progress_user_id_content_id_key`.
- Struttura PROD verificata: `id` (bigint, NOT NULL), `created_at` (timestamp with time zone, NOT NULL), `user_id` (uuid, NOT NULL), `content_id` (text, NOT NULL).
- Vincoli verificati: PRIMARY KEY (`id`); FOREIGN KEY (`user_id`) REFERENCES `auth.users(id)` ON DELETE CASCADE; UNIQUE (`user_id`, `content_id`), denominato `user_progress_user_id_content_id_key`.
- Dati verificati: 3 record presenti prima dell'intervento e 3 record presenti dopo.
- Coerenza con la migrazione ufficiale `supabase/migrations/20261210140000_create_profiles_and_user_progress.sql` per colonne, tipologie, vincoli e relazioni; l'ordine fisico delle colonne è differente, senza rilevanza funzionale.
- Collaudo manuale dell'applicazione: esito positivo riferito dall'utente; nessuna dichiarazione di copertura completa.
- Nessun test automatico o verifica esaustiva eseguiti.
- STEP 7B documentato; WM-004 non dichiarata conclusa.
