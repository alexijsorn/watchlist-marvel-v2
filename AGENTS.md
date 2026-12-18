# AGENTS.md
## Istruzioni per gli agenti AI

> Leggi questo file e `project-docs/WORKFLOW.md` prima di intervenire. Consulta gli altri documenti solo quando pertinenti.

### Regole vincolanti
- L'utente mantiene il controllo del progetto e delle decisioni.
- Analizzare o proporre una soluzione **non** autorizza a modificarla.
- Esegui solo l'attività richiesta e nel perimetro concordato.
- Non introdurre funzionalità, refactoring o attività future non richieste.
- Per richieste ambigue o interventi strutturali, distruttivi o fuori ambito, fermati e chiedi indicazioni.
- Modifica il minimo numero di file necessario e preserva il comportamento esistente.
- Verifica la versione corrente dei file e non sovrascrivere modifiche locali.
- Non inventare percorsi, righe, funzioni, dipendenze o risultati.
- La versione più recente del progetto prevale su screenshot, estratti e copie precedenti.

### Efficienza operativa
Ogni attività deve essere svolta nel modo più rapido ed efficiente possibile, senza compromettere accuratezza, qualità del codice, integrità dei dati e stabilità dell'applicazione.

**Regole operative**
1. Evitare analisi preliminari ripetitive, passaggi superflui e verifiche già completate.
2. Consultare prioritariamente i file e le informazioni realmente necessari per l'attività richiesta.
3. Riutilizzare le analisi, le verifiche e i risultati già disponibili, quando ancora validi.
4. Preferire script, controlli automatizzati e operazioni batch quando consentono di ottenere risultati più rapidi e affidabili.
5. Evitare operazioni manuali ripetitive quando possono essere automatizzate.
6. Limitare le ricerche esterne ai casi in cui siano effettivamente necessarie.
7. Evitare la creazione di file temporanei, documenti o script aggiuntivi non indispensabili.
8. Evitare di rileggere, analizzare o verificare interamente il progetto quando l'attività riguarda soltanto componenti specifici.
9. Non produrre aggiornamenti intermedi eccessivamente dettagliati: privilegiare comunicazioni sintetiche e risultati concreti.
10. Al termine di ogni attività, fornire un report sintetico ma completo, indicando interventi effettuati, verifiche eseguite, eventuali anomalie e risultati.

**Principio fondamentale**
La velocità non deve mai prevalere sulla correttezza.
Non saltare controlli necessari, non formulare conclusioni senza verifiche e non sacrificare la qualità del risultato per ridurre i tempi di esecuzione.

**Autorizzazioni e integrità del progetto**
Le regole di autorizzazione già definite in AGENTS.md e nella documentazione del progetto rimangono prioritarie.
Non effettuare modifiche non autorizzate, non alterare componenti estranei all'attività richiesta e non introdurre cambiamenti strutturali non necessari.
L'obiettivo è ottenere il miglior risultato possibile con il minor numero di operazioni realmente necessarie.

### Metodo
1. Consulta `project-docs/STATE.md` e i documenti pertinenti.
2. Analizza solo i file e le dipendenze necessari.
3. Per attività non banali, presenta piano, perimetro e verifiche.
4. Attendi l'approvazione quando richiesta.
5. Procedi un passaggio alla volta e verifica il risultato.
6. Quando l'utente scrive «Fatto», considera completato il passaggio indicato e prosegui con quello successivo già concordato.

### Memoria
- Al termine di ogni attività, valuta se la documentazione è cambiata.
- Aggiorna direttamente solo i documenti pertinenti, se hai accesso in scrittura.
- Sostituisci o rimuovi informazioni superate e inutili; conserva quelle ancora necessarie.
- Non cancellare informazioni di utilità incerta senza chiedere conferma.
- Non modificare il codice durante una semplice pulizia documentale.

### Resoconto obbligatorio
Comunica cosa hai fatto, i file di codice modificati, i controlli realmente eseguiti, i documenti aggiornati e gli eventuali problemi residui. Non dichiarare completato o verificato ciò che non hai eseguito.
