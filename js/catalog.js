/* Watchlist Marvel - catalog.js: funzioni di dominio del catalogo
   (lettura/normalizzazione dati film e serie TV, validazione poster). */

/* ==================================================================
   3bis. LETTURA CAMPI FILM / SERIE TV
   Tutti i contenuti (film e serie TV) usano ora lo stesso schema:
   - Film: titolo, titolo_originale, anno, fase, durata, trama, tipo:"Film"
   - Serie TV: title, originalTitle, year, phase, duration, trama, type:"series", season, episodeCount, episodes
   Le serie TV mantengono i campi inglesi per compatibilità, ma usano 'trama' come campo descrittivo unificato.
   ================================================================== */

/* Indica se il record è una stagione di serie TV. */
export function eSerieTV(record) {
    return record && record.type === "series";
}

/* Titolo visualizzato (film: titolo; serie: Titolo - Stagione N). */
export function leggiTitoloVisualizzato(record) {
    if (eSerieTV(record)) {
        return `${record.title} - Stagione ${record.season}`;
    }
    return record.titolo;
}

/* Titolo principale per filtri/ricerca/card. */
export function leggiTitolo(record) {
    return eSerieTV(record) ? record.title : record.titolo;
}

/* Titolo originale (serie: "Titolo originale - Season N"). */
export function leggiTitoloOriginale(record) {
    return eSerieTV(record)
        ? `${record.originalTitle} - Season ${record.season}`
        : record.titolo_originale;
}

/* Anno. */
export function leggiAnno(record) {
    return eSerieTV(record) ? record.year : record.anno;
}

/* Fase. */
export function leggiFase(record) {
    return eSerieTV(record) ? record.phase : record.fase;
}

/* Durata in minuti (film: durata singola; serie: durata totale stagione). */
export function leggiDurataMinuti(record) {
    return eSerieTV(record) ? record.duration : record.durata;
}

/* Trama (unificato per film e serie TV). */
export function leggiTrama(record) {
    return record.trama;
}

/* Tipo: "Serie TV" per dati type series, altrimenti tipo film. */
export function leggiTipo(record) {
    return eSerieTV(record) ? "Serie TV" : record.tipo;
}

/* Validazione del percorso poster di un record del catalogo. */
export function validaPosterCatalogo(percorso) {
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