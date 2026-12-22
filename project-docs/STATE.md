# STATE.md
## Stato corrente e punto di ripartenza

> Fotografia del progetto sulla base dello ZIP ricevuto il 17/12/2026. Non è stato eseguito un test runtime.

**Ultimo aggiornamento:** 2026-12-22

## 1. Quadro generale

| Voce | Stato |
|---|---|
| Fase | Sviluppo / evoluzione |
| Codice esaminato | HTML, CSS, JS, JSON, script Python e migrazione SQL |
| Catalogo | 66 record: 37 film e 29 stagioni di serie TV. Dati tratti dall'ultimo audit disponibile; non costituiscono una nuova verifica del JSON corrente.
| Verifiche runtime | Non eseguite in questa ispezione |

## 2. Funzionalità riscontrate nel codice
- Autenticazione: registrazione, login, logout, recupero e cambio password.
- Profilo: lettura del nome visualizzato.
- Catalogo: caricamento, validazione, poster, dettagli, ricerca e filtri.
- Progressi: lettura/scrittura cloud tramite `user_progress`.
- Statistiche: conteggio completati, da vedere e percentuale.
- Preferiti: gestione preferiti personali collegata al filtraggio della griglia tramite tabella `user_favorites` in Supabase. Persistenza verificata tra desktop e dispositivi mobili.

Questa è una ricognizione statica, non una certificazione del corretto funzionamento online.

## 3. Attività aperte / da chiarire

| ID | Elemento | Stato |
|---|---|---|
| S-001 | Verificare deploy GitHub Pages e collegamento DEV/PROD | Da verificare |
| S-002 | Verificare la codifica anomala delle trame in `data/catalogo.json` | Da verificare |
| S-003 | Confermare i prossimi contenuti da aggiungere al catalogo | In attesa dell'utente |

## 4. Prossimo passaggio concordato
La documentazione iniziale è stata generata dallo ZIP e deve essere revisionata dall'utente. Non modificare codice né catalogo finché non viene richiesta una specifica attività.

## 5. Limiti dell'ispezione
- Non è stato avviato il sito in browser.
- Non sono stati eseguiti test automatici, build o deploy.
- Non è stato verificato lo stato corrente dei database Supabase remoti.
- La presenza di file poster non equivale all'approvazione dei relativi contenuti.
