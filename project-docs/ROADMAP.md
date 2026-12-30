# ROADMAP.md
## Evoluzione della Watchlist Marvel V2

> La roadmap non autorizza da sola lo sviluppo. Le voci devono essere approvate e avviate dall'utente.

**Ultimo aggiornamento:** 2026-12-29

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
| WM-003 | Completare/aggiornare il catalogo secondo le decisioni editoriali e di classificazione concordate | APPROVATO | Inserimento contenuti uno alla volta su indicazione dell'utente; non avviare autonomamente. |
| WM-004 | Verificare audit tecnico dopo modifiche significative | PROPOSTO | Audit completo solo su richiesta o quando concordato. |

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
