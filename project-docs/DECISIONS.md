# DECISIONS.md
## Decisioni approvate per la Watchlist Marvel V2

> Contiene le decisioni di progetto recuperate dalle conversazioni precedenti e ancora rilevanti. La verifica del codice non sostituisce l'approvazione dell'utente.

## D-001 — Architettura e ambienti
- **Stato:** APPROVATA
- **Decisione:** pubblicazione prevista tramite GitHub Pages; Supabase per autenticazione, profili e progressi cloud; ambiente locale collegato a Supabase DEV e sito pubblicato a Supabase PROD.
- **Nota:** la selezione locale/produzione è presente nel codice; deploy e domini vanno verificati.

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
- **Vincoli:** 500 caratteri minimo, circa 600 ideali, 700 massimo; contesto, evento scatenante, sfida e chiusura aperta; niente recensioni o giudizi personali.

## D-005 — Identificativi dei contenuti
- **Stato:** APPROVATA
- **Decisione tecnica da preservare:** i progressi cloud sono collegati a `content_id`; gli identificativi devono essere stabili e univoci.
- **Evidenza:** vincolo presente nello schema `user_progress` e negli script del catalogo.

## D-006 — Preferiti utente
- **Stato:** APPROVATA
- **Decisione:** i preferiti sono personali per ciascun utente e sincronizzati tramite Supabase nella tabella `user_favorites`. L'aggiunta e la rimozione dai preferiti avvengono dalla griglia; il filtro preferiti mostra esclusivamente i titoli contrassegnati.
- **Vincolo:** isolamento dei dati tramite `user_id` e RLS (row level security).

## Regola di manutenzione
- Se una decisione viene modificata, registrare la nuova scelta e aggiornare questa voce.
- Conservare una decisione superata solo se serve a spiegare un vincolo o una conseguenza ancora attiva.
- Non registrare suggerimenti dell'IA come decisioni approvate.
