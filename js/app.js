/* Watchlist Marvel - app.js riordinato per macro-aree (logica invariata). */

/* ==================================================================
   1. VARIABILI DI STATO
   ================================================================== */

let catalogoCache = null;
let progressCacheUserId = null;
let progressCacheFetchedAt = 0;
let completatiCache = [];
let favoritesCache = [];
let favoritesCacheUserId = null;
let favoritesCacheFetchedAt = 0;
let favoritesSessionId = 0;
const favoritesOperationsInCorso = new Set();
let favoritesNotificationsQueue = [];
let favoritesWorkerInCorso = false;
let favoritesWorkerRunId = 0;
let favoritesWorkerWakeRequested = false;
let isRecoveryMode = false; // Flag per flusso recupero password

// Canale condiviso per la sincronizzazione dei preferiti tra schede
let favoritesChannel = null;

if (typeof BroadcastChannel !== "undefined") {
    try {
        favoritesChannel = new BroadcastChannel("watchlist-favorites-updates");

        favoritesChannel.addEventListener("message", (event) => {
            const messaggio = event.data;

            if (
                !messaggio ||
                messaggio.type !== "favorites-updated" ||
                typeof messaggio.userId !== "string" ||
                !messaggio.userId.trim() ||
                typeof messaggio.notificationId !== "string" ||
                !messaggio.notificationId.trim()
            ) {
                return;
            }

            if (
                !utenteCorrente ||
                utenteCorrente.id !== messaggio.userId
            ) {
                return;
            }

            window.dispatchEvent(
                new CustomEvent("watchlist:favorites-updated", {
                    detail: {
                        userId: messaggio.userId,
                        notificationId: messaggio.notificationId
                    }
                })
            );
        });
    } catch (errore) {
        console.error(
            "BroadcastChannel non disponibile: sincronizzazione tra schede disattivata.",
            errore
        );

        favoritesChannel = null;
    }
}

// Funzione per caricare i preferiti da Supabase
async function caricaFavorites() {
    // Protezione: se non c'è utente corrente, nulla fare
    if (!utenteCorrente) return { error: true };

    // Salva l'ID utente e il contatore sessione prima della richiesta async
    const currentUserId = utenteCorrente.id;
    const sessionIdBefore = favoritesSessionId;

    const { data: favoritesData, error } = await supabaseClient
        .from("user_favorites")
        .select("content_id")
        .eq("user_id", currentUserId);

    // Protezione post-risposta: se il contatore sessione è cambiato, ignora risposta
    if (favoritesSessionId !== sessionIdBefore) {
        // Sessione cambiata durante la richiesta: ignora risposta senza sovrascrivere cache
        return { error: true, sessionChanged: true };
    }

    // Verifica utente post-risposta
    if (!utenteCorrente || utenteCorrente.id !== currentUserId) {
        return { error: true, sessionChanged: true };
    }

    // Gestione errori: restituisci l'oggetto errore originale, non array vuoto
    if (error) {
        return { error: error };
    }

    // Aggiorna cache locale solo in caso di successo
    favoritesCache = favoritesData.map(record => record.content_id);
    favoritesCacheUserId = currentUserId;
    // Non aggiornare favoritesSessionId qui - viene incrementato solo in resettaInterfacciaSenzaSessione()

    return { data: favoritesCache, error: false };
}

// Avvia un solo worker per volta.
function avviaWorkerPreferiti() {
    if (!utenteCorrente) {
        return;
    }

    if (favoritesWorkerInCorso) {
        // Una nuova notifica arrivata durante il lavoro
        // richiede un nuovo passaggio della coda.
        favoritesWorkerWakeRequested = true;
        return;
    }

    favoritesWorkerInCorso = true;
    favoritesWorkerWakeRequested = false;

    const runId = ++favoritesWorkerRunId;

    void processaCodaPreferiti(runId);
}


// Elabora in sequenza le notifiche, accorpando quelle già in coda per lo stesso utente.
async function processaCodaPreferiti(runId) {
    try {
        while (favoritesWorkerRunId === runId) {
            if (!utenteCorrente) {
                break;
            }

            const userIdSalvato = utenteCorrente.id;
            const sessionIdSalvato = favoritesSessionId;

            const notificheUtente = favoritesNotificationsQueue.filter(
                notifica => notifica.userId === userIdSalvato
            );

            if (notificheUtente.length === 0) {
                break;
            }

            // Un unico caricamento da Supabase copre tutte le notifiche
            // già presenti per lo stesso utente all'inizio della richiesta.

            const notificationIdsCoperti = new Set(
                notificheUtente.map(
                    notifica => notifica.notificationId
                )
            );

            favoritesWorkerWakeRequested = false;

            const risultato = await caricaFavorites();

            // Il worker potrebbe essere stato invalidato dal logout.
            if (favoritesWorkerRunId !== runId) {
                return;
            }

            // Non proseguire se è cambiato utente o sessione.
            if (
                !utenteCorrente ||
                utenteCorrente.id !== userIdSalvato ||
                favoritesSessionId !== sessionIdSalvato
            ) {
                break;
            }

            // In caso di errore conserva la coda.
            // Si riprova solo se nel frattempo è arrivata
            // una nuova notifica.
            if (!risultato || risultato.error) {
                if (favoritesWorkerWakeRequested) {
                    continue;
                }

                break;
            }

            // Rimuove esclusivamente le notifiche già presenti
            // all'inizio del caricamento riuscito.
            // Quelle arrivate durante l'attesa restano in coda.
            favoritesNotificationsQueue =
                favoritesNotificationsQueue.filter(
                    notifica =>
                        notifica.userId !== userIdSalvato ||
                        !notificationIdsCoperti.has(
                            notifica.notificationId
                        )
                );

            // Aggiorna la griglia usando la cache appena ricaricata.
            await caricaCatalogo();
        }
    } catch (errore) {
        console.error(
            "Errore durante la sincronizzazione dei Preferiti:",
            errore
        );
    } finally {
        // Un vecchio worker non deve modificare lo stato
        // di un worker successivo o di una nuova sessione.
        if (favoritesWorkerRunId === runId) {
            favoritesWorkerInCorso = false;

            const deveRipartire =
                favoritesWorkerWakeRequested &&
                utenteCorrente &&
                favoritesNotificationsQueue.some(
                    notifica =>
                        notifica.userId === utenteCorrente.id
                );

            favoritesWorkerWakeRequested = false;

            if (deveRipartire) {
                avviaWorkerPreferiti();
            }
        }
    }
}

// Riceve le notifiche interne e le inserisce nella coda.
window.addEventListener(
    "watchlist:favorites-updated",
    evento => {
        const dettaglio = evento.detail;

        if (
            !dettaglio ||
            typeof dettaglio.userId !== "string" ||
            typeof dettaglio.notificationId !== "string" ||
            !utenteCorrente ||
            utenteCorrente.id !== dettaglio.userId
        ) {
            return;
        }

        // Evita di accodare due volte la stessa notifica.
        if (
            favoritesNotificationsQueue.some(
                notifica =>
                    notifica.notificationId ===
                    dettaglio.notificationId
            )
        ) {
            return;
        }

        favoritesNotificationsQueue.push({
            userId: dettaglio.userId,
            notificationId: dettaglio.notificationId
        });

        avviaWorkerPreferiti();
    }
);

/* Gestione aggiunta e rimozione dei Preferiti */
async function impostaPreferito(contentId, statoDesiderato) {
    if (
        !utenteCorrente ||
        typeof contentId !== "string" ||
        !contentId.trim() ||
        typeof statoDesiderato !== "boolean"
    ) {
        return { success: false, error: "Dati non validi o sessione assente." };
    }

    const currentUserId = utenteCorrente.id;
    const sessionIdBefore = favoritesSessionId;
    const operationKey = `${currentUserId}:${sessionIdBefore}:${contentId}`;

    // Evita operazioni simultanee sullo stesso contenuto e utente.
    if (favoritesOperationsInCorso.has(operationKey)) {
        return { success: false, duplicate: true };
    }

    favoritesOperationsInCorso.add(operationKey);

    try {
        // La cache deve appartenere all'utente corrente.
        if (favoritesCacheUserId !== currentUserId) {
            const risultatoCaricamento = await caricaFavorites();

            if (
                !risultatoCaricamento ||
                risultatoCaricamento.error
            ) {
                return {
                    success: false,
                    error: risultatoCaricamento?.error || "Impossibile caricare i Preferiti."
                };
            }
        }

        // Verifica che la sessione non sia cambiata durante il caricamento.
        if (
            favoritesSessionId !== sessionIdBefore ||
            !utenteCorrente ||
            utenteCorrente.id !== currentUserId
        ) {
            return { success: false, sessionChanged: true };
        }

        const giaPresente = favoritesCache.includes(contentId);

        // Se lo stato richiesto è già presente, l'operazione è riuscita.
        if (giaPresente === statoDesiderato) {
            return { success: true, unchanged: true };
        }

        if (statoDesiderato) {
            const { error } = await supabaseClient
                .from("user_favorites")
                .insert({
                    user_id: currentUserId,
                    content_id: contentId
                });

            // Una duplicazione già presente nel database è considerata successo.
            if (error && error.code !== "23505") {
                throw error;
            }
        } else {
            const { error } = await supabaseClient
                .from("user_favorites")
                .delete()
                .eq("user_id", currentUserId)
                .eq("content_id", contentId);

            if (error) {
                throw error;
            }
        }

        // Non aggiornare la cache se nel frattempo è cambiata la sessione.
        if (
            favoritesSessionId !== sessionIdBefore ||
            !utenteCorrente ||
            utenteCorrente.id !== currentUserId
        ) {
            return { success: false, sessionChanged: true };
        }

        // Aggiornamento locale solo dopo il successo su Supabase.
        if (statoDesiderato) {
            if (!favoritesCache.includes(contentId)) {
                favoritesCache.push(contentId);
            }
        } else {
            favoritesCache = favoritesCache.filter(
                id => id !== contentId
            );
        }

        // Notifica le altre schede solo dopo una modifica riuscita.
        if (favoritesChannel) {
            try {
                const notificationId =
                    typeof crypto !== "undefined" &&
                    typeof crypto.randomUUID === "function"
                        ? crypto.randomUUID()
                        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

                favoritesChannel.postMessage({
                    type: "favorites-updated",
                    userId: currentUserId,
                    notificationId
                });
            } catch (errore) {
                console.error(
                    "Impossibile inviare la notifica dei Preferiti alle altre schede:",
                    errore
                );
            }
        }

        return { success: true, unchanged: false };

    } catch (errore) {
        console.error("Errore gestione Preferiti:", errore);
        return { success: false, error: errore };

    } finally {
        favoritesOperationsInCorso.delete(operationKey);
    }
}

let frameAdattamentoTitolo = null;

let utenteCorrente = null;
let nomeVisualizzatoCorrente = "";

let ricercaTimeout = null;

let sequenzaCaricamentoCatalogo = 0;

/* ==================================================================
   2. ELEMENTI DOM
   ================================================================== */

const filmModal =
    document.getElementById(
        "film-modal"
    );

const filmModalContenuto =
    document.getElementById(
        "film-modal-contenuto"
    );

filmModalContenuto.tabIndex = -1;

const filtroStato =
    document.getElementById(
        "filtro-stato"
    );

const filtroSaga =
    document.getElementById(
        "filtro-saga"
    );

const filtroFase =
    document.getElementById(
        "filtro-fase"
    );

const filtroTipo =
    document.getElementById(
        "filtro-tipo"
    );

/* Pillola "Preferiti": semplice toggle senza menu a tendina,
   predisposta come le altre ma per ora non collegata al
   filtraggio della griglia (caricaCatalogo non la legge ancora).
   Da collegare quando verrà implementato il discorso preferiti. */
const filtroPreferiti =
    document.getElementById(
        "filtro-preferiti-pillola"
    );

const ricercaFilm =
    document.getElementById(
        "ricerca-film"
    );

const accountMenuTrigger =
    document.getElementById(
        "account-menu-trigger"
    );
const accountMenu =
    document.getElementById(
        "account-menu"
    );
const userActions =
    document.getElementById(
        "user-actions"
    );

/* ==================================================================
   3. FUNZIONI DI UTILITA'
   ================================================================== */

function creaElementoTestuale(
    tag,
    className,
    testo
) {
    const elemento =
        document.createElement(tag);

    if (className) {
        elemento.className = className;
    }

    elemento.textContent = testo;

    return elemento;
}

/* Titolo card: al massimo 2 righe, con spazio sempre
   riservato per 2 righe nel box (#griglia-film h3).
   1) se entra su una riga, resta su una riga;
   2) se non entra, viene diviso in 2 righe il più possibile
      uguali tra loro (stessa dimensione dei titoli corti);
   3) se nemmeno così la riga più lunga entra, riduce il font
      in proporzione finché entra su 2 righe. */
function adattaTitoloCard(titolo) {

    /* Testo originale: è conservato nel dataset alla prima
       chiamata, perché poi il titolo contiene gli span. */
    if (!titolo.dataset.titoloOriginale) {
        titolo.dataset.titoloOriginale =
            titolo.textContent.trim();
    }

    const testoOriginale =
        titolo.dataset.titoloOriginale;

    titolo.style.fontSize = "";
    titolo.textContent = testoOriginale;

    const larghezzaDisponibile =
        titolo.clientWidth;

    if (!larghezzaDisponibile || !testoOriginale) {
        return;
    }

    const stile =
        getComputedStyle(titolo);

    const larghezzaTestoSuUnaRiga = misurareTesto(
        titolo,
        testoOriginale,
        stile
    );

    if (
        !larghezzaTestoSuUnaRiga ||
        larghezzaTestoSuUnaRiga <= larghezzaDisponibile
    ) {
        return;
    }

    /* Suddivisione in 2 righe quasi uguali: si prova ogni
       punto di taglio tra le parole e si tiene il più
       equilibrato (differenza di larghezza minima). */
    const parole =
        testoOriginale.split(/\s+/).filter(Boolean);

    if (parole.length < 2) {
        /* Una sola parola: resta su una riga e si riduce. */
        riduciFontPerUnaRiga(
            titolo,
            larghezzaTestoSuUnaRiga,
            larghezzaDisponibile
        );
        return;
    }

    let migliore = null;

    for (let taglio = 1; taglio < parole.length; taglio++) {

        const riga1 =
            parole.slice(0, taglio).join(" ");
        const riga2 =
            parole.slice(taglio).join(" ");

        const larghezza1 =
            misurareTesto(titolo, riga1, stile);
        const larghezza2 =
            misurareTesto(titolo, riga2, stile);

        if (!larghezza1 || !larghezza2) {
            continue;
        }

        const differenza =
            Math.abs(larghezza1 - larghezza2);

        if (
            !migliore ||
            differenza < migliore.differenza
        ) {
            migliore = {
                riga1,
                riga2,
                larghezzaMaggiore:
                    Math.max(larghezza1, larghezza2),
                differenza
            };
        }
    }

    if (!migliore) {
        return;
    }

    /* Due span: nel contenitore flex in colonna si impilano
       da soli su due righe. Niente <br>: diventerebbe un terzo
       elemento flex e ruberebbe spazio alla seconda riga,
       facendola uscire dal box. Il nodo di spazio tra gli span
       serve solo alla lettura del testo completo. */
    titolo.textContent = "";

    titolo.append(
        creaElementoTestuale(
            "span",
            "",
            migliore.riga1
        ),
        document.createTextNode(" "),
        creaElementoTestuale(
            "span",
            "",
            migliore.riga2
        )
    );

    /* Se la riga più lunga supera la card, scala il font. */
    if (migliore.larghezzaMaggiore > larghezzaDisponibile) {

        const fontSize =
            parseFloat(stile.fontSize);

        titolo.style.fontSize =
            `${fontSize * larghezzaDisponibile * 0.94 / migliore.larghezzaMaggiore}px`;
    }
}

/* Misura una stringa con lo stesso font del titolo,
   senza toccare il DOM visibile: usa un elemento nascosto. */
function misurareTesto(titolo, testo, stile) {

    const misuratore =
        misurareTesto.misuratore ||
        (misurareTesto.misuratore =
            (() => {

                const elemento =
                    document.createElement("span");

                elemento.style.position = "absolute";
                elemento.style.visibility = "hidden";
                elemento.style.whiteSpace = "nowrap";
                elemento.style.left = "-9999px";
                elemento.style.top = "0";

                document.body.appendChild(elemento);

                return elemento;
            })());

    misuratore.style.fontFamily =
        stile.fontFamily;
    misuratore.style.fontSize =
        stile.fontSize;
    misuratore.style.fontWeight =
        stile.fontWeight;
    misuratore.style.letterSpacing =
        stile.letterSpacing;
    misuratore.style.textTransform =
        stile.textTransform;

    misuratore.textContent = testo;

    return misuratore.getBoundingClientRect().width;
}

/* Riduce il font finché il testo entra su una riga. */
function riduciFontPerUnaRiga(
    titolo,
    larghezzaTesto,
    larghezzaDisponibile
) {
    for (let passo = 0; passo < 4; passo++) {

        if (
            !larghezzaTesto ||
            larghezzaTesto <= larghezzaDisponibile
        ) {
            return;
        }

        const fontSize =
            parseFloat(
                getComputedStyle(titolo).fontSize
            );

        titolo.style.fontSize =
            `${fontSize * larghezzaDisponibile * 0.94 / larghezzaTesto}px`;

        const intervallo =
            document.createRange();
        intervallo.selectNodeContents(titolo);

        larghezzaTesto =
            intervallo.getBoundingClientRect().width;
    }
}

function adattaTitoliCard() {
    document
        .querySelectorAll("#griglia-film h3")
        .forEach(titolo => adattaTitoloCard(titolo));
}

function validaPosterCatalogo(percorso) {
    if (
        typeof percorso !== "string" ||
        !percorso.trim()
    ) {
        throw new TypeError(
            "Il percorso del poster non è valido."
        );
    }

    const urlPoster =
        new URL(percorso, document.baseURI);

    const directoryPoster =
        new URL(
            "assets/poster/",
            document.baseURI
        );

    if (
        urlPoster.origin !== directoryPoster.origin ||
        !urlPoster.pathname.startsWith(
            directoryPoster.pathname
        )
    ) {
        throw new TypeError(
            "I poster del catalogo devono trovarsi in assets/poster/."
        );
    }

    return urlPoster.href;
}

function abilitaChiusuraConEscape(dialogo) {
    dialogo.addEventListener(
        "keydown",
        evento => {
            if (evento.key === "Escape") {
                evento.preventDefault();

                const salvataggioInCorso =
                    dialogo.querySelector(
                        "button[disabled]"
                    );

                if (!salvataggioInCorso && dialogo.open) {
                    if (
                        dialogo.id === "change-password-dialog" &&
                        isRecoveryMode
                    ) {
                        void annullaRecuperoPassword(dialogo);
                    } else {
                        dialogo.close();
                    }
                }
            }
        }
    );
}

async function annullaRecuperoPassword(dialogo) {
    if (!isRecoveryMode) {
        dialogo.close();
        return;
    }

    const pulsanteSalva = document.getElementById(
        "save-change-password-btn"
    );

    const pulsanteAnnulla = document.getElementById(
        "cancel-change-password-btn"
    );

    pulsanteSalva.disabled = true;
    pulsanteAnnulla.disabled = true;

    try {
        const { error } = await supabaseClient.auth.signOut({
        scope: "local"
    });

        if (error) {
            throw error;
        }

        isRecoveryMode = false;

        const oldPwdInput = document.getElementById(
            "current-password-input"
        );

        oldPwdInput.disabled = false;
        oldPwdInput.required = true;
        oldPwdInput.style.display = "";

        document.getElementById(
            "change-password-form"
        ).reset();

        document.getElementById(
            "change-password-message"
        ).textContent = "";

        dialogo.close();

        resettaInterfacciaSenzaSessione();

    } catch (errore) {
        console.error(errore);

        document.getElementById(
            "change-password-message"
        ).textContent =
            errore.message ||
            "Errore durante l'annullamento del recupero password.";

    } finally {
        pulsanteSalva.disabled = false;
        pulsanteAnnulla.disabled = false;
    }
}

/* ==================================================================
   3bis. LETTURA CAMPI FILM / SERIE TV
   Tutti i contenuti (film e serie TV) usano ora lo stesso schema:
   - Film: titolo, titolo_originale, anno, fase, durata, trama, tipo:"Film"
   - Serie TV: title, originalTitle, year, phase, duration, trama, type:"series", season, episodeCount, episodes
   Le serie TV mantengono i campi inglesi per compatibilità, ma usano 'trama' come campo descrittivo unificato.
   ================================================================== */

/* Indica se il record è una stagione di serie TV. */
function eSerieTV(record) {
    return record && record.type === "series";
}

/* Titolo visualizzato (film: titolo; serie: Titolo - Stagione N). */
function leggiTitoloVisualizzato(record) {
    if (eSerieTV(record)) {
        return `${record.title} - Stagione ${record.season}`;
    }
    return record.titolo;
}

/* Titolo principale per filtri/ricerca/card. */
function leggiTitolo(record) {
    return eSerieTV(record) ? record.title : record.titolo;
}

/* Titolo originale (serie: "Titolo originale - Season N"). */
function leggiTitoloOriginale(record) {
    return eSerieTV(record)
        ? `${record.originalTitle} - Season ${record.season}`
        : record.titolo_originale;
}

/* Anno. */
function leggiAnno(record) {
    return eSerieTV(record) ? record.year : record.anno;
}

/* Fase. */
function leggiFase(record) {
    return eSerieTV(record) ? record.phase : record.fase;
}

/* Durata in minuti (film: durata singola; serie: durata totale stagione). */
function leggiDurataMinuti(record) {
    return eSerieTV(record) ? record.duration : record.durata;
}

/* Trama (unificato per film e serie TV). */
function leggiTrama(record) {
    return record.trama;
}

/* Tipo: "Serie TV" per dati type series, altrimenti tipo film. */
function leggiTipo(record) {
    return eSerieTV(record) ? "Serie TV" : record.tipo;
}

/* ==================================================================
   4. STATISTICHE
   ================================================================== */

function aggiornaStatistiche(
    completati,
    catalogo
) {
    const completatiValidi =
        new Set(completati);

    const completatiNelCatalogo =
        catalogo.filter(
            film =>
                completatiValidi.has(
                    film.content_id
                )
        ).length;

    const percentuale =
        catalogo.length
            ? Math.round(
                completatiNelCatalogo /
                catalogo.length *
                100
            )
            : 0;

    document.getElementById(
        "film-completati"
    ).textContent =
        completatiNelCatalogo;

    document.getElementById(
        "film-da-vedere"
    ).textContent =
        catalogo.length -
        completatiNelCatalogo;

    document.getElementById(
        "percentuale-completamento"
    ).textContent =
        percentuale + "%";

    /* Tempo rimanente: somma delle durate dei titoli
       non ancora completati, in formato "92h 40m". */
    const minutiRimanenti =
        catalogo
            .filter(
                film =>
                    !completatiValidi.has(
                        film.content_id
                    )
            )
            .reduce(
                (totale, film) =>
                    totale + leggiDurataMinuti(film),
                0
            );

    const oreRimanenti =
        Math.floor(minutiRimanenti / 60);
    const minutiExtra =
        minutiRimanenti % 60;

    document.getElementById(
        "tempo-rimanente"
    ).textContent =
        `${oreRimanenti}h ${minutiExtra}m`;

    document.getElementById(
        "riepilogo-mcu"
    ).textContent =
        percentuale + "%";

    document.getElementById(
        "sotto-riepilogo-mcu"
    ).textContent =
        `${completatiNelCatalogo} di ${catalogo.length} titoli completati`;

    const barraProgresso =
        document.getElementById(
            "progresso-mcu"
        );

    barraProgresso.style.width =
        percentuale + "%";
    barraProgresso.setAttribute(
        "role",
        "progressbar"
    );
    barraProgresso.setAttribute(
        "aria-valuemin",
        "0"
    );
    barraProgresso.setAttribute(
        "aria-valuemax",
        "100"
    );
    barraProgresso.setAttribute(
        "aria-valuenow",
        String(percentuale)
    );
    barraProgresso.setAttribute(
        "aria-label",
        "Progresso di completamento MCU"
    );
}

/* ==================================================================
   5. CATALOGO
   ================================================================== */

async function caricaCatalogo() {
    const griglia =
        document.getElementById(
            "griglia-film"
        );

    const sequenza =
        ++sequenzaCaricamentoCatalogo;

    griglia.tabIndex = -1;

    try {

        if (!catalogoCache) {

            const risposta =
                await fetch("data/catalogo.json", {
                    cache: "no-store"
                });

            if (!risposta.ok) {
                throw new Error(
                    `Caricamento catalogo fallito: HTTP ${risposta.status}`
                );
            }

            const catalogoCaricato =
                await risposta.json();

            if (!Array.isArray(catalogoCaricato)) {
                throw new TypeError(
                    "Il catalogo deve essere una lista."
                );
            }

            const contentIds =
                new Set();

            for (const film of catalogoCaricato) {
                const tipoRecord = film.type || film.tipo;
                const eSerie = tipoRecord === "series";
                if (
                    !film ||
                    !Number.isSafeInteger(film.id) ||
                    typeof film.content_id !== "string" ||
                    !film.content_id.trim() ||
                    typeof leggiTitolo(film) !== "string" ||
                    typeof leggiTitoloOriginale(film) !== "string" ||
                    !Number.isSafeInteger(leggiAnno(film)) ||
                    !Number.isSafeInteger(leggiFase(film)) ||
                    !Number.isFinite(leggiDurataMinuti(film)) ||
                    typeof film.saga !== "string" ||
                    typeof leggiTrama(film) !== "string" ||
                    typeof tipoRecord !== "string" ||
                    (eSerie && (
                        !Number.isSafeInteger(film.season) ||
                        !Number.isSafeInteger(film.episodeCount) ||
                        !Array.isArray(film.episodes) ||
                        film.episodes.some(
                            ep => !Number.isSafeInteger(ep.number) ||
                                typeof ep.title !== "string" ||
                                !Number.isFinite(ep.duration)
                        )
                    ))
                ) {
                    throw new TypeError(
                        "Un record del catalogo non contiene i campi obbligatori."
                    );
                }

                film.poster =
                    validaPosterCatalogo(
                        film.poster
                    );

                if (contentIds.has(film.content_id)) {
                    throw new TypeError(
                        `content_id duplicato nel catalogo: ${film.content_id}`
                    );
                }

                contentIds.add(film.content_id);
            }

            catalogoCache =
                catalogoCaricato;
        }

        if (sequenza !== sequenzaCaricamentoCatalogo) {
            return;
        }

        const catalogo =
            catalogoCache;
        
        document.getElementById(
            "film-totali"
        ).textContent =
            catalogo.length;

        let completati = [];

        if (utenteCorrente) {

            // Cattura l'ID utente all'inizio dell'operazione asincrona.
            // Serve a verificare l'identità al ritorno della promise,
            // prevenendo contaminazione cross-utente se la sessione cambia
            // mentre la richiesta viaggia in rete.
            const richiedeUserId = utenteCorrente.id;

            if (
                progressCacheUserId !==
                    utenteCorrente.id ||
                Date.now() - progressCacheFetchedAt >
                    60000
            ) {
                const { data: progressData, error } =
                    await supabaseClient
                        .from("user_progress")
                        .select("content_id")
                        .eq(
                            "user_id",
                            richiedeUserId
                        );

                if (error) {
                    throw error;
                }

                if (!Array.isArray(progressData)) {
                    throw new TypeError(
                        "La risposta dei progressi non è valida."
                    );
                }

                // Protezione: verifica identità utente prima di scrivere la cache.
                // Se l'utente corrente è cambiato rispetto a chi ha avviato la richiesta,
                // scartiamo la risposta per evitare contaminazione cross-utente.
                // Se utenteCorrente è null (es. logout in corso), scartiamo la risposta
                // per evitare errori di proprietà di null.
                if (
                    utenteCorrente == null ||
                    utenteCorrente.id !== richiedeUserId
                ) {
                    return;
                }

                completatiCache =
                    progressData.map(
                        record => record.content_id
                    );

                progressCacheUserId =
                    utenteCorrente.id;
                progressCacheFetchedAt =
                    Date.now();
            }

            completati =
                completatiCache;
        }

        if (sequenza !== sequenzaCaricamentoCatalogo) {
            return;
        }

        aggiornaStatistiche(
            completati,
            catalogo
        );

        const statoSelezionato =
            filtroStato.value;

        const vistaCompletati =
            statoSelezionato ===
            "Completati";

        const sagaSelezionata =
            filtroSaga.value;

        const faseSelezionata =
            filtroFase.value;

        const tipoSelezionato =
            filtroTipo.value;

        const testoRicerca =
            ricercaFilm.value
                .toLowerCase()
                .trim();

        griglia.replaceChildren();

        /* Ritardo dell'entrata calcolato per posizione visibile
           (riga/colonna della lista filtrata), non per id film. */
        let indiceVisibile = 0;

        const colonneGriglia = Math.max(
            1,
            getComputedStyle(griglia)
                .gridTemplateColumns
                .split(" ")
                .filter(Boolean)
                .length || 1
        );

        // Caricamento preferiti (una tantum all'inizializzazione, aggiornato da add/remove)
            let favorites = [];

            if (utenteCorrente) {
                // Verifica che la cache sia riferita all'utente corrente
                if (favoritesCacheUserId !== utenteCorrente.id) {
                    // Carica preferiti se l'utente è cambiato o è la prima volta
                    const result = await caricaFavorites();
                    if (result && result.error) {
                        console.error("Errore caricamento preferiti:", result.error);
                        favorites = []; // errore consapevole, catalogo comunque funzionante
                    } else if (result && result.data) {
                        favorites = result.data;
                    }
                    // Se result è null (sessione cambiata), lascio favorites = [] iniziale
                } else {
                    // Cache già caricata per questo utente: usa favoritesCache esistente
                    favorites = favoritesCache;
                }
            }
        
        // Interrompe il rendering se nel frattempo è iniziato un nuovo caricamento.
        if (sequenza !== sequenzaCaricamentoCatalogo) {
            return;
        }
        
            catalogo.forEach(film => {

            const filmCompletato =
                completati.includes(
                    film.content_id
                );

        // Se il filtro Preferiti è attivo, mostra solo i titoli salvati.
        if (
            filtroPreferiti.getAttribute("aria-pressed") === "true" &&
            !favorites.includes(film.content_id)
        ) {
            return;
        }

            if (
                statoSelezionato ===
                "Completati" &&
                !filmCompletato
            ) {
                return;
            }

            if (
                statoSelezionato ===
                "Da vedere" &&
                filmCompletato
            ) {
                return;
            }

            const sagaEtichetta =
                film.saga &&
                (film.saga.includes("Non specificata") || film.saga === "Non specificata ufficialmente")
                    ? "Non specificata"
                    : film.saga || "Non specificata";

            if (
                sagaSelezionata !==
                "Tutte le saghe" &&
                sagaEtichetta !==
                sagaSelezionata
            ) {
                return;
            }

            const faseEtichetta =
                leggiFase(film) === 0 ||
                (film.saga && film.saga.includes("Non specificata"))
                    ? "Non specificata"
                    : `Fase ${leggiFase(film)}`;

            if (
                faseSelezionata !==
                "Tutte le fasi" &&
                faseEtichetta !==
                faseSelezionata
            ) {
                return;
            }

            if (
                tipoSelezionato !==
                "Tutti" &&
                leggiTipo(film) !==
                tipoSelezionato
            ) {
                return;
            }

            if (
                testoRicerca &&
                !leggiTitolo(film)
                    .toLowerCase()
                    .includes(testoRicerca) &&
                !leggiTitoloOriginale(film)
                    .toLowerCase()
                    .includes(testoRicerca)
            ) {
                return;
            }

            const card =
                document.createElement("div");

            card.tabIndex = 0;
            card.setAttribute(
                "role",
                "group"
            );
            card.setAttribute(
                "aria-label",
                `${leggiTitoloVisualizzato(film)}. Premi Invio o Spazio per aprire i dettagli.`
            );

            const rigaVisibile = Math.floor(
                indiceVisibile / colonneGriglia
            );
            const colonnaVisibile =
                indiceVisibile % colonneGriglia;
            const ritardoEntrata = Math.min(
                (rigaVisibile * 2 + colonnaVisibile) * 0.035,
                0.35
            );
            indiceVisibile++;

            card.classList.add("card-animata");
            card.style.setProperty(
                "--d",
                `${ritardoEntrata.toFixed(3)}s`
            );

            card.classList.add(
                "card-da-vedere"
            );

            const poster =
                document.createElement("img");

            poster.src = film.poster;
            poster.alt =
                `Locandina di ${leggiTitolo(film)}`;
            poster.width = 150;

            const bottonePreferito =
                document.createElement("button");

            bottonePreferito.type = "button";
            bottonePreferito.classList.add("bottone-preferito");
            bottonePreferito.hidden = false;

            const preferitoAttivo =
                favorites.includes(film.content_id);

            function aggiornaBottonePreferito(attivo) {
                bottonePreferito.textContent =
                    attivo ? "♥" : "♡";

                bottonePreferito.setAttribute(
                    "aria-pressed",
                    String(attivo)
                );

                bottonePreferito.setAttribute(
                    "aria-label",
                    attivo
                        ? `Rimuovi ${leggiTitoloVisualizzato(film)} dai Preferiti`
                        : `Aggiungi ${leggiTitoloVisualizzato(film)} ai Preferiti`
                );
            }

            aggiornaBottonePreferito(preferitoAttivo);

            bottonePreferito.addEventListener(
                "click",
                async evento => {
                    evento.preventDefault();
                    evento.stopPropagation();

                    if (!utenteCorrente || bottonePreferito.disabled) {
                        return;
                    }

                    const nuovoStato =
                        bottonePreferito.getAttribute("aria-pressed") !== "true";

                    bottonePreferito.disabled = true;

                    try {
                        const risultato = await impostaPreferito(
                            film.content_id,
                            nuovoStato
                        );

                        if (!risultato.success) {
                            console.error(
                                "Impossibile aggiornare il Preferito:",
                                risultato.error
                            );
                            return;
                        }

                        aggiornaBottonePreferito(nuovoStato);

                        // Se il filtro Preferiti è attivo e il titolo viene rimosso,
                        // aggiorna subito la griglia.
                        if (
                            filtroPreferiti.getAttribute("aria-pressed") === "true" &&
                            !nuovoStato
                        ) {
                            caricaCatalogo();
                        }

                    } catch (errore) {
                        console.error(
                            "Errore durante l'aggiornamento del Preferito:",
                            errore
                        );

                    } finally {
                        bottonePreferito.disabled = false;
                    }
                }
            );

            const titoloCard =
                creaElementoTestuale(
                    "h3",
                    "",
                    leggiTitoloVisualizzato(film)
                );

            /* Anno e durata in un unico paragrafo: sempre
               sulla stessa riga, centrato nella card */
            const annoDurataCard =
                creaElementoTestuale(
                    "p",
                    "",
                    eSerieTV(film)
                        ? `${leggiAnno(film)} • ${film.episodeCount} episodi`
                        : `${leggiAnno(film)} • ${leggiDurataMinuti(film)} min`
                );

            const bottone =
                document.createElement("button");

            bottone.type = "button";
            bottone.classList.add("stato-film");
            bottone.textContent = "DA VEDERE";

            card.appendChild(poster);
            card.appendChild(bottonePreferito);
            card.appendChild(titoloCard);
            card.appendChild(annoDurataCard);
            card.appendChild(bottone);

                if (
                    completati.includes(
                        film.content_id
                    )
                )
                {

                    bottone.textContent =
                        "COMPLETATO";

                    card.classList.remove(
                        "card-da-vedere"
                    );

                    card.classList.add(
                        "card-completata"
                    );

                if (vistaCompletati) {

                    card.classList.add(
                        "card-completata-oro"
                    );

                }

                    bottone.classList.add(
                        "completato"
                    );
                }

            bottone.addEventListener(
                "click",
                async evento => {
                    evento.stopPropagation();

                    if (!utenteCorrente) {
                        alert("Accedi per salvare i progressi.");
                        return;
                    }

                    const eraCompletato =
                        completati.includes(
                            film.content_id
                        );
                    const sequenzaToggle =
                        sequenzaCaricamentoCatalogo;

                    bottone.disabled = true;

                    try {
                        if (eraCompletato) {
                            const { error } =
                                await supabaseClient
                                    .from("user_progress")
                                    .delete()
                                    .eq(
                                        "user_id",
                                        utenteCorrente.id
                                    )
                                    .eq(
                                        "content_id",
                                        film.content_id
                                    );

                            if (error) {
                                throw error;
                            }
                        } else {
                            const { error } =
                                await supabaseClient
                                    .from("user_progress")
                                    .insert({
                                        user_id:
                                            utenteCorrente.id,
                                        content_id:
                                            film.content_id
                                    });

                            if (error) {
                                throw error;
                            }
                        }
                    } catch (errore) {
                        console.error(errore);
                        alert(
                            eraCompletato
                                ? "Errore durante la rimozione del completamento dal cloud."
                                : "Errore durante il salvataggio del completamento nel cloud."
                        );
                        bottone.disabled = false;
                        return;
                    }

                    if (!card.isConnected ||
                        sequenzaToggle !==
                            sequenzaCaricamentoCatalogo) {
                        if (sequenzaToggle ===
                            sequenzaCaricamentoCatalogo) {
                            bottone.disabled = false;
                        }

                        return;
                    }

                    bottone.disabled = false;

                    if (eraCompletato) {
                        const indice =
                            completati.indexOf(
                                film.content_id
                            );

                        if (indice > -1) {
                            completati.splice(indice, 1);
                        }

                        bottone.textContent =
                            "DA VEDERE";
                        bottone.classList.remove(
                            "completato"
                        );
                        card.classList.remove(
                            "card-completata",
                            "card-completata-oro"
                        );
                        card.classList.add(
                            "card-da-vedere"
                        );
                    } else {
                        completati.push(
                            film.content_id
                        );

                        bottone.textContent =
                            "COMPLETATO";
                        bottone.classList.add(
                            "completato",
                            "completato-animazione"
                        );
                        card.classList.remove(
                            "card-da-vedere"
                        );
                        card.classList.add(
                            "card-completata"
                        );

                        setTimeout(() => {
                            bottone.classList.remove(
                                "completato-animazione"
                            );
                        }, 400);
                    }

                    aggiornaStatistiche(
                        completati,
                        catalogo
                    );

                    if (
                        (
                            filtroStato.value ===
                                "Da vedere" &&
                            !eraCompletato
                        ) ||
                        (
                            filtroStato.value ===
                                "Completati" &&
                            eraCompletato
                        )
                    ) {
                        const focusEraInCard =
                            card.contains(
                                document.activeElement
                            );

                        card.remove();

                        if (focusEraInCard) {
                            griglia.focus();
                        }
                    }
                }
            );

                card.addEventListener("click", () => {
                    
                    const dettaglio =
                        document.getElementById(
                            "dettaglio-film"
                        );

                    const layout =
                        document.createElement("div");
                    layout.className = "film-layout";

                    const posterDettaglio =
                        document.createElement("img");
                    posterDettaglio.src = film.poster;
                    posterDettaglio.alt =
                        `Locandina di ${leggiTitolo(film)}`;
                    posterDettaglio.width = 320;

                    const contenuto =
                        document.createElement("div");
                    contenuto.className =
                        "contenuto-dettaglio";

                    const titoloDettaglio =
                        creaElementoTestuale(
                            "h2",
                            "",
                            leggiTitoloVisualizzato(film)
                        );
                    titoloDettaglio.id =
                        "titolo-dettaglio-film";

                    const titoloOriginale =
                        document.createElement("div");
                    titoloOriginale.className =
                        "titolo-originale";
                    titoloOriginale.appendChild(
                        creaElementoTestuale(
                            "span",
                            "label-originale",
                            "Titolo originale"
                        )
                    );
                    titoloOriginale.appendChild(
                        creaElementoTestuale(
                            "span",
                            "valore-originale",
                            leggiTitoloOriginale(film)
                        )
                    );

                    const badges =
                        document.createElement("div");
                    badges.className =
                        "film-badge-container film-badge-dettaglio";

                    [
                        leggiAnno(film),
                        `${leggiDurataMinuti(film)} min`,
                        leggiFase(film) === 0 ||
                        film.saga === "Non specificata ufficialmente"
                            ? "Fase non specificata"
                            : `Fase ${leggiFase(film)}`,
                        film.saga === "Non specificata ufficialmente"
                            ? "Saga non specificata"
                            : film.saga
                    ].forEach(valore =>
                        badges.appendChild(
                            creaElementoTestuale(
                                "span",
                                "film-badge",
                                valore
                            )
                        )
                    );

                    const titoloTrama =
                        creaElementoTestuale(
                            "h3",
                            "titolo-trama",
                            "Trama"
                        );

                    const trama =
                        creaElementoTestuale(
                            "p",
                            "",
                            leggiTrama(film)
                        );

                    contenuto.appendChild(titoloDettaglio);
                    contenuto.appendChild(titoloOriginale);
                    contenuto.appendChild(badges);
                    contenuto.appendChild(titoloTrama);
                    contenuto.appendChild(trama);

                    if (eSerieTV(film)) {
                        const titoloEpisodi =
                            creaElementoTestuale(
                                "h3",
                                "titolo-episodi",
                                "Episodi"
                            );
                        const listaEpisodi =
                            document.createElement("ol");
                        listaEpisodi.className = "lista-episodi";
                        film.episodes.forEach(ep => {
                            const item =
                                document.createElement("li");
                            item.className = "episodio";
                            item.appendChild(
                                creaElementoTestuale(
                                    "span",
                                    "numero-episodio",
                                    `${ep.number}.`
                                )
                            );
                            item.appendChild(
                                document.createTextNode(" ")
                            );
                            item.appendChild(
                                creaElementoTestuale(
                                    "span",
                                    "titolo-episodio",
                                    ep.title
                                )
                            );
                            item.appendChild(
                                document.createTextNode(" (")
                            );
                            item.appendChild(
                                creaElementoTestuale(
                                    "span",
                                    "durata-episodio",
                                    `${ep.duration} min`
                                )
                            );
                            item.appendChild(
                                document.createTextNode(")")
                            );
                            listaEpisodi.appendChild(item);
                        });
                        contenuto.appendChild(titoloEpisodi);
                        contenuto.appendChild(listaEpisodi);
                    }

                    layout.appendChild(posterDettaglio);
                    layout.appendChild(contenuto);

                    dettaglio.textContent = "";
                    dettaglio.appendChild(layout);

                    elementoDaRiprendereFocus =
                        card;

                    filmModal.setAttribute(
                        "aria-labelledby",
                        titoloDettaglio.id
                    );
                    filmModal.classList.add("aperto");
                    aggiornaModalIPadLandscape();

                    requestAnimationFrame(() => {
                        ridimensionaSchedaIPad();
                    });

                    impostaSfondoModaleInerte(true);
                    adattaTitoloDettaglio(
                        titoloDettaglio
                    );
                    window.setTimeout(
                        () =>
                            adattaTitoloDettaglio(
                                titoloDettaglio
                            ),
                        360
                    );
                    filmModalContenuto.focus();
                });

            card.addEventListener(
                "keydown",
                evento => {
                    if (
                        evento.target !== card ||
                        (
                            evento.key !== "Enter" &&
                            evento.key !== " "
                        )
                    ) {
                        return;
                    }

                    evento.preventDefault();
                    card.click();
                }
            );

            griglia.appendChild(card);

        });

        /* Dopo il rendering: titoli su una sola riga */
        requestAnimationFrame(adattaTitoliCard);

    }

    catch (errore) {

        if (sequenza !== sequenzaCaricamentoCatalogo) {
            return;
        }

        console.error(errore);
        griglia.textContent =
            "Impossibile caricare il catalogo o i progressi. Riprova.";

    }

}

/* ==================================================================
   6. FILTRI E RICERCA
   ================================================================== */

function configuraMenuFiltro(
    select
) {
    const contenitore =
        document.querySelector(
            `[data-filtro-menu="${select.id}"]`
        );

    const pulsante =
        contenitore.querySelector(
            ".filtro-menu-trigger"
        );

    const menu =
        contenitore.querySelector(
            ".filtro-menu-list"
        );

    const opzioni =
        Array.from(
            menu.querySelectorAll(
                "[role='option']"
            )
        );

    function aggiornaSelezione() {
        /* Pillola Tipo: con valore "Tutti" il trigger non mostra
           il generico "Tutti" (identico alla pillola Stato) ma la
           dicitura descrittiva "Film/Serie TV". Scegliendo Film o
           Serie TV mostra quel valore. Il valore del select resta
           "Tutti", quindi il filtro in caricaCatalogo non cambia. */
        pulsante.textContent =
            select.id === "filtro-tipo" &&
            select.value === "Tutti"
                ? "Film/Serie TV"
                : select.value;

        /* Vista "Completati": la pillola Stato si accende in
           dorato (regola .filtro-stato-completati nel CSS).
           In "Tutti"/"Da vedere" resta neutra come le altre. */
        pulsante.classList.toggle(
            "filtro-stato-completati",
            select.id ===
                "filtro-stato" &&
            select.value ===
                "Completati"
        );

        opzioni.forEach(
            opzione => {
                opzione.setAttribute(
                    "aria-selected",
                    String(
                        opzione.dataset.value ===
                        select.value
                    )
                );
            }
        );
    }

    function chiudiMenu() {
        menu.hidden = true;
        pulsante.setAttribute(
            "aria-expanded",
            "false"
        );
    }

    pulsante.addEventListener(
        "click",
        () => {
            const apre =
                menu.hidden;

            menu.hidden = !apre;
            pulsante.setAttribute(
                "aria-expanded",
                String(apre)
            );
        }
    );

    function indiceSelezionato() {
        return opzioni.findIndex(
            opzione =>
                opzione.dataset.value ===
                select.value
        );
    }

    function selezionaOpzione(opzione) {
        select.value = opzione.dataset.value;
        select.dispatchEvent(
            new Event("change", { bubbles: true })
        );
        aggiornaSelezione();
        chiudiMenu();
        pulsante.focus();
    }

    opzioni.forEach(
        opzione => {
            opzione.addEventListener(
                "click",
                () => selezionaOpzione(opzione)
            );
        }
    );

    /* Tastiera (pattern listbox): frecce sul trigger aprono
       il menu e portano il focus sull'opzione corrente;
       nel menu frecce/Home/End spostano il focus, Escape
       chiude e restituisce il focus al trigger, Tab chiude
       lasciando proseguire la tabulazione. Invio/Spazio
       restano l'attivazione nativa dei pulsanti-opzione. */
    pulsante.addEventListener(
        "keydown",
        evento => {
            if (
                evento.key !== "ArrowDown" &&
                evento.key !== "ArrowUp"
            ) {
                return;
            }

            evento.preventDefault();
            menu.hidden = false;
            pulsante.setAttribute(
                "aria-expanded",
                "true"
            );

            const indiceCorrente =
                indiceSelezionato();
            const indiceDestino =
                evento.key === "ArrowDown"
                    ? indiceCorrente >= 0
                        ? indiceCorrente
                        : 0
                    : indiceCorrente >= 0
                        ? indiceCorrente
                        : opzioni.length - 1;

            opzioni[indiceDestino].focus();
        }
    );

    menu.addEventListener(
        "keydown",
        evento => {
            if (evento.key === "Escape") {
                evento.preventDefault();
                chiudiMenu();
                pulsante.focus();
                return;
            }

            if (evento.key === "Tab") {
                chiudiMenu();
                pulsante.focus();
                return;
            }

            const indiceCorrente = opzioni.indexOf(
                document.activeElement
            );

            if (indiceCorrente === -1) {
                return;
            }

            let indiceDestino;

            if (evento.key === "ArrowDown") {
                indiceDestino =
                    (indiceCorrente + 1) %
                    opzioni.length;
            } else if (
                evento.key === "ArrowUp"
            ) {
                indiceDestino =
                    (indiceCorrente - 1 +
                        opzioni.length) %
                    opzioni.length;
            } else if (evento.key === "Home") {
                indiceDestino = 0;
            } else if (evento.key === "End") {
                indiceDestino =
                    opzioni.length - 1;
            } else {
                return;
            }

            evento.preventDefault();
            opzioni[indiceDestino].focus();
        }
    );

    document.addEventListener(
        "click",
        evento => {
            if (
                !contenitore.contains(
                    evento.target
                )
            ) {
                chiudiMenu();
            }
        }
    );

    aggiornaSelezione();
}

configuraMenuFiltro(
    filtroStato
);

configuraMenuFiltro(
    filtroSaga
);

configuraMenuFiltro(
    filtroFase
);

configuraMenuFiltro(
    filtroTipo
);

/* Toggle della pillola Preferiti: attiva/disattiva il filtro
   e aggiorna la griglia. */
filtroPreferiti.addEventListener(
    "click",
    () => {
        filtroPreferiti.setAttribute(
            "aria-pressed",
            String(
                filtroPreferiti.getAttribute(
                    "aria-pressed"
                ) !== "true"
            )
        );

        caricaCatalogo();
    }
);

ricercaFilm.addEventListener(
    "input",
    () => {
        clearTimeout(ricercaTimeout);
        ricercaTimeout = setTimeout(
            caricaCatalogo,
            200
        );
    }
);

filtroStato.addEventListener(
    "change",
    () => {

        caricaCatalogo();
    }
);

filtroSaga.addEventListener(
    "change",
    caricaCatalogo
);

filtroFase.addEventListener(
    "change",
    caricaCatalogo
);

filtroTipo.addEventListener(
    "change",
    caricaCatalogo
);

/* ==================================================================
   7. DETTAGLIO FILM E MODALE
   ================================================================== */

function adattaTitoloDettaglio(titolo) {
    titolo.style.fontSize = "";

    for (let passo = 0; passo < 4; passo++) {
        const larghezzaDisponibile =
            titolo.clientWidth;

        if (larghezzaDisponibile === 0) {
            return;
        }

        const intervallo =
            document.createRange();
        intervallo.selectNodeContents(titolo);

        const larghezzaTesto =
            intervallo.getBoundingClientRect().width;

        if (larghezzaTesto === 0) {
            return;
        }

        if (
            larghezzaTesto <=
            larghezzaDisponibile
        ) {
            return;
        }

        const fontSize =
            parseFloat(
                getComputedStyle(titolo).fontSize
            );

        titolo.style.fontSize =
            `${fontSize * larghezzaDisponibile * 0.94 / larghezzaTesto}px`;

        const larghezzaDisponibileDopo =
            titolo.clientWidth;
        const intervalloDopo =
            document.createRange();
        intervalloDopo.selectNodeContents(titolo);

        if (
            intervalloDopo.getBoundingClientRect().width <=
            larghezzaDisponibileDopo * 0.94
        ) {
            return;
        }
    }
}

window.addEventListener(
    "resize",
    () => {
        if (frameAdattamentoTitolo !== null) {
            cancelAnimationFrame(
                frameAdattamentoTitolo
            );
        }

        frameAdattamentoTitolo =
            requestAnimationFrame(() => {
                const titolo =
                    document.getElementById(
                        "titolo-dettaglio-film"
                    );

                if (titolo) {
                    adattaTitoloDettaglio(titolo);
                }

                /* Anche i titoli delle card seguono la larghezza */
                adattaTitoliCard();

                frameAdattamentoTitolo = null;
            });
    }
);

/* Modale film aperta: lo sfondo (header, filtri, griglia)
   diventa inerte, cosi' non e' raggiungibile da tastiera
   ne' letto dai lettori di schermo. Va rimosso prima di
   restituire il focus alla card. */
function impostaSfondoModaleInerte(inerte) {
    filmModal.parentElement
        .querySelectorAll(
            ":scope > *:not(#film-modal)"
        )
        .forEach(elemento => {
            elemento.inert = inerte;
        });
}

function aggiornaModalIPadLandscape() {
    const ua = navigator.userAgent || "";

    const isIPad =
        /iPad/i.test(ua) ||
        (
            navigator.platform === "MacIntel" &&
            navigator.maxTouchPoints > 1
        );

    const isLandscape =
        window.matchMedia("(orientation: landscape)").matches;

    const isDesktopLayout =
        window.matchMedia("(min-width: 901px)").matches;

    filmModal.classList.toggle(
        "ipad-landscape",
        isIPad && isLandscape && isDesktopLayout
    );
}

function ridimensionaSchedaIPad() {
    const wrapper = filmModal.querySelector(
        ".film-modal-wrapper"
    );

    if (!wrapper) return;

    wrapper.style.scale = "";

    if (!filmModal.classList.contains("ipad-landscape")) {
        return;
    }

    const contenuto = filmModal.querySelector(
        "#film-modal-contenuto"
    );

    const dettagli = filmModal.querySelector(
        ".contenuto-dettaglio"
    );

    if (!contenuto || !dettagli) return;

    const viewport = window.visualViewport;

    const larghezzaViewport = viewport
        ? viewport.width
        : window.innerWidth;

    const altezzaViewport = viewport
        ? viewport.height
        : window.innerHeight;

    const stileModale = getComputedStyle(filmModal);

    const spazioOrizzontale =
        parseFloat(stileModale.paddingLeft) +
        parseFloat(stileModale.paddingRight);

    const spazioVerticale =
        parseFloat(stileModale.paddingTop) +
        parseFloat(stileModale.paddingBottom);

    const larghezzaDisponibile = Math.max(
        1,
        larghezzaViewport - spazioOrizzontale
    );

    const altezzaDisponibile = Math.max(
        1,
        altezzaViewport - spazioVerticale
    );

    const larghezzaReale = Math.max(
        wrapper.scrollWidth,
        wrapper.offsetWidth,
        contenuto.scrollWidth
    );

    const altezzaReale = Math.max(
        wrapper.scrollHeight,
        wrapper.offsetHeight,
        contenuto.scrollHeight,
        dettagli.scrollHeight
    );

    if (larghezzaReale <= 0 || altezzaReale <= 0) {
        return;
    }

    const fattoreScala = Math.min(
        1,
        larghezzaDisponibile / larghezzaReale,
        altezzaDisponibile / altezzaReale
    );

    wrapper.style.transformOrigin = "center center";
    wrapper.style.scale = String(fattoreScala);
}

function chiudiDettaglioFilm() {
    filmModal.classList.remove("aperto");
    impostaSfondoModaleInerte(false);

    if (
        elementoDaRiprendereFocus &&
        elementoDaRiprendereFocus.isConnected
    ) {
        elementoDaRiprendereFocus.focus();
    }

    elementoDaRiprendereFocus = null;
}

document
    .getElementById(
        "chiudi-modal"
    )
    .addEventListener(
        "click",
        chiudiDettaglioFilm
    );

filmModal.addEventListener(
    "click",
    evento => {
        if (filmModal.classList.contains("ipad-landscape")) {
            if (evento.target.closest("#chiudi-modal")) {
                return;
            }

            const contenuto = filmModal.querySelector(
                "#film-modal-contenuto"
            );

            if (!contenuto) return;

            const rect = contenuto.getBoundingClientRect();

            const fuori =
                evento.clientX < rect.left ||
                evento.clientX > rect.right ||
                evento.clientY < rect.top ||
                evento.clientY > rect.bottom;

            if (fuori) {
                chiudiDettaglioFilm();
            }

            return;
        }

        if (evento.target === filmModal) {
            chiudiDettaglioFilm();
        }
    }
);

document.addEventListener(
    "keydown",
    evento => {
        if (!filmModal.classList.contains("aperto")) {
            return;
        }

        if (evento.key === "Escape") {
            chiudiDettaglioFilm();
            return;
        }

        if (evento.key === "Tab") {
            const elementiFocus =
                filmModal.querySelectorAll(
                    "button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])"
                );

            if (!elementiFocus.length) {
                evento.preventDefault();
                filmModalContenuto.focus();
                return;
            }

            const primo =
                elementiFocus[0];
            const ultimo =
                elementiFocus[elementiFocus.length - 1];

            if (
                evento.shiftKey &&
                (
                    document.activeElement === primo ||
                    document.activeElement ===
                        filmModalContenuto
                )
            ) {
                evento.preventDefault();
                ultimo.focus();
            } else if (
                !evento.shiftKey &&
                document.activeElement === ultimo
            ) {
                evento.preventDefault();
                primo.focus();
            }
        }
    }
);

/* ==================================================================
   8. AUTENTICAZIONE
   ================================================================== */

document
    .getElementById(
        "signup-btn"
    )
    .addEventListener(
        "click",
        () => {

            document
                .getElementById(
                    "auth-login-form"
                )
                .style.display = "none";

            document
                .getElementById(
                    "auth-register-form"
                )
                .style.display = "block";

        }
    );

document
    .getElementById(
        "back-to-login-btn"
    )
    .addEventListener(
        "click",
        () => {

            document
                .getElementById(
                    "auth-register-form"
                )
                .style.display = "none";

            document
                .getElementById(
                    "auth-login-form"
                )
                .style.display = "block";

        }
    );

document
    .getElementById(
        "auth-register-form"
    )
    .addEventListener(
        "submit",
        async evento => {
            evento.preventDefault();

            const displayName =
                document
                    .getElementById(
                        "register-display-name"
                    )
                    .value;

            const email =
                document
                    .getElementById(
                        "register-email"
                    )
                    .value;

            const password =
                document
                    .getElementById(
                        "register-password"
                    )
                    .value;

            if (
                !displayName.trim()
            ) {

                alert(
                    "Inserisci un nome."
                );

                return;
            }

            const registerButton =
                document.getElementById(
                    "register-btn"
                );

            registerButton.disabled = true;

            const signupOptions = {
                data: {
                    display_name:
                        displayName.trim()
                }
            };

            if (
                window.location.hostname === "localhost" ||
                window.location.hostname === "127.0.0.1" ||
                window.location.hostname === "::1"
            ) {
                signupOptions.emailRedirectTo =
                    window.location.origin;
            }

            try {
                const { data, error } =
                    await supabaseClient
                        .auth
                        .signUp({
                            email,
                            password,
                            options: signupOptions
                        });

                if (error) {
                    alert(error.message);
                    return;
                }

                if (!data.user) {
                    alert("Registrazione non completata.");
                    return;
                }

                alert(
                    "Controlla la tua email per confermare la registrazione."
                );

                document
                    .getElementById(
                        "auth-register-form"
                    )
                    .style.display = "none";

                document
                    .getElementById(
                        "auth-login-form"
                    )
                    .style.display = "block";

                document
                    .getElementById(
                        "register-display-name"
                    )
                    .value = "";

                document
                    .getElementById(
                        "register-email"
                    )
                    .value = "";

                document
                    .getElementById(
                        "register-password"
                    )
                    .value = "";
            } catch (errore) {
                console.error(errore);
                alert(
                    errore.message ||
                    "Errore durante la registrazione."
                );
            } finally {
                registerButton.disabled = false;
            }

        }
    );

function resettaInterfacciaSenzaSessione() {
    utenteCorrente = null;
    progressCacheUserId = null;
    progressCacheFetchedAt = 0;
    completatiCache = [];
    favoritesCache = [];
    favoritesCacheUserId = null;
    favoritesCacheFetchedAt = 0;
    favoritesSessionId++;

    // Svuota la coda e invalida qualsiasi worker precedente.
    favoritesNotificationsQueue = [];
    favoritesWorkerRunId++;
    favoritesWorkerInCorso = false;
    favoritesWorkerWakeRequested = false;

    nomeVisualizzatoCorrente = "";

    /* Il token invalida eventuali caricamenti del catalogo
       ancora in volo per la sessione precedente. */
    sequenzaCaricamentoCatalogo++;

    document
        .getElementById("user-display-name")
        .textContent = "Utente";

    document
        .getElementById("app-container")
        .style.display = "none";

    document
        .getElementById("auth-container")
        .style.display = "flex";
}

async function attivaSessione(user) {
    /* Idempotenza: un'attivazione gia' in corso (login +
       onAuthStateChange) o per lo stesso utente non deve
       rigenerare il profilo ne' ricaricare il catalogo. */
    if (!user || !user.id) {
        return;
    }

    if (utenteCorrente && utenteCorrente.id === user.id) {
        return;
    }

    utenteCorrente = user;
    progressCacheUserId = null;
    progressCacheFetchedAt = 0;
    completatiCache = [];

    const nomeUtente =
        document.getElementById(
            "user-display-name"
        );

    nomeUtente.textContent = "Utente";
    nomeVisualizzatoCorrente = "";

    try {
        const { data: profileData, error } =
            await supabaseClient
                .from("profiles")
                .select("display_name")
                .eq("user_id", user.id)
                .single();

        if (error) {
            throw error;
        }

        // CORREZIONE PUNTO 2a: controllo identità con return immediato.
        // Se l'utente corrente è cambiato rispetto a chi sta tentando il login,
        // interrompiamo l'esecuzione e non aggiorniamo l'interfaccia.
        if (!utenteCorrente || utenteCorrente.id !== user.id) {
            return;
        }

        if (profileData && profileData.display_name) {
            nomeVisualizzatoCorrente =
                profileData.display_name;
            nomeUtente.textContent =
                profileData.display_name;
        }
    } catch (errore) {
        // CORREZIONE PUNTO 2b: allineamento descrizione-al-codice.
        // console.error è registrato sempre, indipendentemente dallo stato della sessione.
        // L'alert è mostrato solo se l'identità utente coincide ancora.
        console.error(errore);
        if (utenteCorrente && utenteCorrente.id === user.id) {
            alert(
                "Accesso riuscito, ma non è stato possibile caricare il profilo."
            );
        }
        // Se la sessione è cambiata, l'errore è registrato su console
        // ma non viene mostrato all'utente della nuova sessione.
    }

    /* Logout (o nuovo login) mentre il profilo era in
       caricamento: non mostrare l'app per la sessione vecchia. */
    if (!utenteCorrente || utenteCorrente.id !== user.id) {
        return;
    }

    document
        .getElementById("auth-container")
        .style.display = "none";

    document
        .getElementById("app-container")
        .style.display = "block";

    await caricaCatalogo();
}

document
    .getElementById(
        "auth-login-form"
    )
    .addEventListener(
        "submit",
        async evento => {
            evento.preventDefault();

            const email =
                document
                    .getElementById(
                        "email"
                    )
                    .value;

            const password =
                document
                    .getElementById(
                        "password"
                    )
                    .value;

            try {
                const { data, error } =
                    await supabaseClient
                        .auth
                        .signInWithPassword({
                            email,
                            password
                        });

                if (error) {
                    alert(error.message);
                    return;
                }

                if (!data.user) {
                    alert("Accesso non completato.");
                    return;
                }

                await attivaSessione(data.user);
            } catch (errore) {
                console.error(errore);
                alert(
                    errore.message ||
                    "Errore durante l'accesso."
                );
            }

        }
    );

document
    .getElementById(
        "logout-btn"
    )
    .addEventListener(
        "click",
        async () => {

            try {
                const { error } =
                    await supabaseClient
                        .auth
                        .signOut();

                if (error) {
                    throw error;
                }

                resettaInterfacciaSenzaSessione();
            } catch (errore) {
                console.error(errore);
                alert(
                    errore.message ||
                    "Errore durante la disconnessione."
                );
            }

        }
    );

document
    .getElementById(
        "reset-password-btn"
    )
    .addEventListener(
        "click",
        async () => {

            const email =
                document
                    .getElementById(
                        "email"
                    )
                    .value;

            if (!email) {

                alert(
                    "Inserisci prima la tua email."
                );

                return;
            }

            try {
                const { error } =
                    await supabaseClient
                        .auth
                        .resetPasswordForEmail(
                            email,
                            { redirectTo: window.location.origin + window.location.pathname }
                        );

                if (error) {
                    throw error;
                }

                alert(
                    "Ti abbiamo inviato una email per il reset della password."
                );
            } catch (errore) {
                console.error(errore);
                alert(
                    errore.message ||
                    "Errore durante l'invio dell'email di recupero."
                );
            }

        }
    );

/* ==================================================================
   9. MENU ACCOUNT E DIALOG
   ================================================================== */

function chiudiMenuAccount(
    ripristinaFocus = false
) {
    accountMenu.hidden = true;
    accountMenuTrigger.setAttribute(
        "aria-expanded",
        "false"
    );

    if (ripristinaFocus) {
        accountMenuTrigger.focus();
    }
}

accountMenuTrigger.addEventListener(
    "click",
    () => {
        const menuAperto =
            accountMenuTrigger.getAttribute(
                "aria-expanded"
            ) === "true";

        if (menuAperto) {
            chiudiMenuAccount();
            return;
        }

        accountMenu.hidden = false;
        accountMenuTrigger.setAttribute(
            "aria-expanded",
            "true"
        );
        accountMenu
            .querySelector(
                "[role='menuitem']"
            )
            .focus();
    }
);

accountMenu.addEventListener(
    "pointerup",
    evento => {
        const targetItem = evento.target.closest(
            "[role='menuitem']"
        );

        if (targetItem) {
            /* Clic su un menuitem: esegui l'azione specifica
               prima di chiudere il menu */
            switch (targetItem.id) {
                case "logout-btn":
                    document.getElementById("logout-btn").click();
                    break;
                case "change-display-name-btn":
                    document.getElementById("change-display-name-btn").click();
                    break;
                case "change-password-btn":
                    document.getElementById("change-password-btn").click();
                    break;
            }
            /* Chiudi il menu dopo l'azione */
            chiudiMenuAccount();
            return;
        }
    }
);

document.addEventListener(
    "click",
    evento => {
        if (!userActions.contains(evento.target)) {
            chiudiMenuAccount();
        }
    }
);

/* Se il focus lascia il menu (Tab/Shift+Tab o click su
   elemento esterno) il menu si chiude e aria-expanded
   torna a false, invece di restare aperto. */
userActions.addEventListener(
    "focusout",
    evento => {
        if (
            !userActions.contains(
                evento.relatedTarget
            )
        ) {
            chiudiMenuAccount();
        }
    }
);

accountMenuTrigger.addEventListener(
    "keydown",
    evento => {
        if (evento.key === "Escape") {
            evento.preventDefault();
            chiudiMenuAccount();
        }
    }
);

accountMenu.addEventListener(
    "keydown",
    evento => {
        if (evento.key === "Escape") {
            chiudiMenuAccount(true);
            return;
        }

        if (
            evento.key !== "ArrowDown" &&
            evento.key !== "ArrowUp" &&
            evento.key !== "Home" &&
            evento.key !== "End"
        ) {
            return;
        }

        evento.preventDefault();

        const elementi =
            Array.from(
                accountMenu.querySelectorAll(
                    "[role='menuitem']"
                )
            );
        const indiceCorrente =
            elementi.indexOf(
                document.activeElement
            );

        let prossimoIndice;

        if (evento.key === "Home") {
            prossimoIndice = 0;
        } else if (evento.key === "End") {
            prossimoIndice =
                elementi.length - 1;
        } else if (evento.key === "ArrowDown") {
            prossimoIndice =
                (indiceCorrente + 1) %
                elementi.length;
        } else {
            prossimoIndice =
                (indiceCorrente -
                    1 +
                    elementi.length) %
                elementi.length;
        }

        elementi[prossimoIndice].focus();
    }
);

document
    .getElementById("change-password-btn")
    .addEventListener(
        "click",
        () => {
            const form = document.getElementById(
                "change-password-form"
            );

            const oldPwdInput = document.getElementById(
                "current-password-input"
            );

            const newPwdInput = document.getElementById(
                "new-password-input"
            );

            form.reset();

            document.getElementById(
                "change-password-message"
            ).textContent = "";

            if (isRecoveryMode) {
                oldPwdInput.disabled = true;
                oldPwdInput.required = false;
                oldPwdInput.style.display = "none";
            } else {
                oldPwdInput.disabled = false;
                oldPwdInput.required = true;
                oldPwdInput.style.display = "";
            }

            document
                .getElementById("change-password-dialog")
                .showModal();

            if (isRecoveryMode) {
                newPwdInput.focus();
            } else {
                oldPwdInput.focus();
            }
        }
    );

document
    .getElementById("cancel-change-password-btn")
    .addEventListener(
        "click",
        () => {
            void annullaRecuperoPassword(
                document.getElementById("change-password-dialog")
            );
        }
    );

document
    .getElementById("change-password-form")
    .addEventListener(
        "input",
        () => {
            document.getElementById(
                "change-password-message"
            ).textContent = "";
            document
                .getElementById("confirm-password-input")
                .setCustomValidity("");
        }
    );

document
    .getElementById("change-password-form")
    .addEventListener(
        "submit",
        async evento => {
            evento.preventDefault();

            const passwordAttuale =
                document.getElementById(
                    "current-password-input"
                ).value;
            const nuovaPassword =
                document.getElementById(
                    "new-password-input"
                ).value;
            const confermaPassword =
                document.getElementById(
                    "confirm-password-input"
                );
            const messaggio =
                document.getElementById(
                    "change-password-message"
                );
            const pulsanteSalva =
                document.getElementById(
                    "save-change-password-btn"
                );
            const pulsanteAnnulla =
                document.getElementById(
                    "cancel-change-password-btn"
                );

            if (nuovaPassword !== confermaPassword.value) {
                messaggio.textContent =
                    "Le nuove password non coincidono.";
                confermaPassword.setCustomValidity(
                    "Le nuove password non coincidono."
                );
                confermaPassword.reportValidity();
                return;
            }

            // Micro-step 3: Gestione modalità recovery password
            if (isRecoveryMode) {
                pulsanteSalva.disabled = true;
                pulsanteAnnulla.disabled = true;

                try {
                    const { error } =
                        await supabaseClient
                            .auth
                            .updateUser({
                                password: nuovaPassword
                            });

                    if (error) {
                        throw error;
                    }

                    isRecoveryMode = false;

                    const oldPwdInput =
                        document.getElementById(
                            "current-password-input"
                        );

                    if (oldPwdInput) {
                        oldPwdInput.disabled = false;
                        oldPwdInput.required = true;
                        oldPwdInput.style.display = "";
                    }

                    document
                        .getElementById("change-password-form")
                        .reset();

                    document
                        .getElementById("change-password-dialog")
                        .close();

                    alert(
                        "Password aggiornata correttamente."
                    );

                } catch (errore) {
                    console.error(errore);

                    messaggio.textContent =
                        errore.message ||
                        "Errore durante l'aggiornamento della password.";

                } finally {
                    pulsanteSalva.disabled = false;
                    pulsanteAnnulla.disabled = false;
                }

                return;
            }

            if (!utenteCorrente || !utenteCorrente.email) {
                messaggio.textContent =
                    "La sessione non è più attiva. Accedi di nuovo.";
                return;
            }

            pulsanteSalva.disabled = true;
            pulsanteAnnulla.disabled = true;

            try {
                const { data: verificaData, error: verificaErrore } =
                    await supabaseClient
                        .auth
                        .signInWithPassword({
                            email: utenteCorrente.email,
                            password: passwordAttuale
                        });

                if (verificaErrore) {
                    throw verificaErrore;
                }

                if (
                    !verificaData.user ||
                    verificaData.user.id !== utenteCorrente.id
                ) {
                    throw new Error(
                        "Non è stato possibile verificare l'account corrente."
                    );
                }

                const { error } =
                    await supabaseClient
                        .auth
                        .updateUser({
                            password: nuovaPassword
                        });

                if (error) {
                    throw error;
                }

                document
                    .getElementById("change-password-form")
                    .reset();
                document
                    .getElementById("change-password-dialog")
                    .close();
                alert(
                    "Password aggiornata correttamente."
                );
            } catch (errore) {
                console.error(errore);
                messaggio.textContent =
                    errore.message ||
                    "Errore durante l'aggiornamento della password.";
            } finally {
                pulsanteSalva.disabled = false;
                pulsanteAnnulla.disabled = false;
            }
        }
    );

document
    .getElementById("account-info-btn")
    .addEventListener(
        "click",
        () => {
            if (!utenteCorrente) {
                alert(
                    "La sessione non è più attiva. Accedi di nuovo."
                );
                return;
            }

            const dataCreazione =
                utenteCorrente.created_at
                    ? new Date(utenteCorrente.created_at)
                    : null;
            const dataCreazioneFormattata =
                dataCreazione &&
                !Number.isNaN(dataCreazione.getTime())
                    ? new Intl.DateTimeFormat(
                        "it-IT",
                        {
                            day: "numeric",
                            month: "long",
                            year: "numeric"
                        }
                    ).format(dataCreazione)
                    : "Non disponibile";

            document.getElementById(
                "account-info-email"
            ).textContent =
                utenteCorrente.email ||
                "Non disponibile";
            document.getElementById(
                "account-info-created-at"
            ).textContent =
                dataCreazioneFormattata;
            document
                .getElementById("account-info-dialog")
                .showModal();
        }
    );

document
    .getElementById("close-account-info-btn")
    .addEventListener(
        "click",
        () => {
            document
                .getElementById("account-info-dialog")
                .close();
        }
    );

/* Pulsante informativo accanto a MARVEL: apre solo la
   dialog sull'ordinamento cronologico. Nessun effetto su
   filtri, statistiche o catalogo. */
document
    .getElementById("watchlist-info-btn")
    .addEventListener(
        "click",
        () => {
            document
                .getElementById("watchlist-info-dialog")
                .showModal();
        }
    );

document
    .getElementById("close-watchlist-info-btn")
    .addEventListener(
        "click",
        () => {
            document
                .getElementById("watchlist-info-dialog")
                .close();
        }
    );

document
    .getElementById(
        "change-display-name-btn"
    )
    .addEventListener(
        "click",
        () => {
            const inputNome =
                document.getElementById(
                    "display-name-input"
                );

            inputNome.value =
                nomeVisualizzatoCorrente;
            inputNome.setCustomValidity("");
            document.getElementById(
                "display-name-message"
            ).textContent = "";
            document.getElementById(
                "display-name-dialog"
            ).showModal();
            inputNome.focus();
        }
    );

document
    .getElementById("cancel-display-name-btn")
    .addEventListener(
        "click",
        () => {
            document
                .getElementById("display-name-dialog")
                .close();
        }
    );

abilitaChiusuraConEscape(
    document.getElementById("display-name-dialog")
);
abilitaChiusuraConEscape(
    document.getElementById("change-password-dialog")
);
abilitaChiusuraConEscape(
    document.getElementById("account-info-dialog")
);
abilitaChiusuraConEscape(
    document.getElementById("watchlist-info-dialog")
);

document
    .getElementById("display-name-input")
    .addEventListener(
        "input",
        evento => {
            evento.currentTarget.setCustomValidity("");
        }
    );

document
    .getElementById("display-name-form")
    .addEventListener(
        "submit",
        async evento => {
            evento.preventDefault();

            const inputNome =
                document.getElementById(
                    "display-name-input"
                );
            const nomeNormalizzato =
                inputNome.value.trim();
            const messaggio =
                document.getElementById(
                    "display-name-message"
                );
            const pulsanteSalva =
                document.getElementById(
                    "save-display-name-btn"
                );

            if (!nomeNormalizzato) {
                inputNome.setCustomValidity(
                    "Inserisci un nome visualizzato."
                );
                inputNome.reportValidity();
                return;
            }

            if (!utenteCorrente) {
                messaggio.textContent =
                    "La sessione non è più attiva. Accedi di nuovo.";
                return;
            }

            // CORREZIONE PUNTO 1: cattura l'ID utente che invia il form.
            // Viene effettuato dopo il check null per garantire che utenteCorrente esista.
            const utenteFormId = utenteCorrente.id;

            messaggio.textContent = "";
            pulsanteSalva.disabled = true;

            try {
                const { error } = await supabaseClient.rpc(
                    "update_my_display_name",
                    {
                        p_display_name: nomeNormalizzato
                    }
                );

                if (error) {
                    throw error;
                }

                // CORREZIONE PUNTO 1b: verifica identità utente prima di scrivere l'interfaccia.
                // Se l'utente corrente è cambiato rispetto a chi ha inviato il form,
                // scartiamo l'aggiornamento per evitare contaminazione nome visualizzato.
                if (!utenteCorrente || utenteCorrente.id !== utenteFormId) {
                    // Non procedere con gli aggiornamenti seguenti;
                    // fare return dall'handler evento (il finally reabiliterà il pulsante).
                    return;
                }

                document
                    .getElementById(
                        "user-display-name"
                    )
                    .textContent =
                        nomeNormalizzato;
                nomeVisualizzatoCorrente =
                    nomeNormalizzato;
                document
                    .getElementById("display-name-dialog")
                    .close();
            } catch (errore) {
                // CORREZIONE PUNTO 1c: mostra l'errore solo se l'identità coincide ancora.
                // Se la sessione è cambiata, l'errore appartiene alla vecchia sessione
                // e non deve disturbare l'utente della nuova sessione.
                if (utenteCorrente && utenteCorrente.id === utenteFormId) {
                    console.error(errore);
                    messaggio.textContent =
                        errore.message ||
                        "Errore durante l'aggiornamento del nome.";
                }
                // Se utenteCorrente è null o diversamente identificato,
                // non mostrare messaggio: la nuova sessione gestirà il suo stato.
                // Il finally riabiliterà il pulsante.
            } finally {
                pulsanteSalva.disabled = false;
            }
        }
    );

/* ==================================================================
   10. INIZIALIZZAZIONE
   ================================================================== */

document.addEventListener(
    "visibilitychange",
    () => {
        if (
            document.visibilityState === "visible" &&
            utenteCorrente
        ) {
            progressCacheFetchedAt = 0;
            caricaCatalogo();
        }
    }
);

/* Sessione centralizzata: copre ripristino da storage,
   login/logout e scadenza del token (anche da altra scheda).
   Senza questo listener una sessione scaduta lasciava
   l'app "loggata" con progressi non piu' salvabili;
   l'idempotenza in attivaSessione evita doppie attivazioni. */
supabaseClient.auth.onAuthStateChange(
    (evento, sessione) => {
        /* Fuori dalla callback: query Supabase awaitate qui
           dentro possono bloccare il lock interno dell'auth. */
        setTimeout(async () => {
            if (
                evento === "SIGNED_IN" ||
                evento === "INITIAL_SESSION" ||
                evento === "TOKEN_REFRESHED"
            ) {
                if (sessione && sessione.user) {
                    await attivaSessione(sessione.user);
                }
            } else if (
                evento === "SIGNED_OUT" &&
                utenteCorrente
            ) {
                resettaInterfacciaSenzaSessione();
            } else if (evento === "PASSWORD_RECOVERY") {
                isRecoveryMode = true;
                const pwdDialog = document.getElementById("change-password-dialog");
                if (pwdDialog && !pwdDialog.open) {
                    pwdDialog.showModal();
                }
                // Nascondi campo vecchia password e rimuovi attributo required
                // prima che l'utente possa inviare il modulo
                const oldPwdInput = document.getElementById("current-password-input");
                if (oldPwdInput) {
                    oldPwdInput.disabled = true;
                    oldPwdInput.removeAttribute("required");
                    oldPwdInput.style.display = "none";
                }
            }
        }, 0);
    }
);
