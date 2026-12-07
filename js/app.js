function aggiornaStatistiche(
    completati,
    catalogo
) {
    document.getElementById(
        "film-completati"
    ).textContent =
        completati.length;

    document.getElementById(
        "film-da-vedere"
    ).textContent =
        catalogo.length -
        completati.length;

    const percentuale =
        Math.round(
            (
                completati.length /
                catalogo.length
            ) * 100
        );

    document.getElementById(
        "percentuale-completamento"
    ).textContent =
        percentuale + "%";

    document.getElementById(
        "riepilogo-mcu"
    ).textContent =
        percentuale + "%";

    document.getElementById(
        "progresso-mcu"
    ).style.width =
        percentuale + "%";
}

async function caricaCatalogo() {

    try {

        const risposta =
            await fetch("data/catalogo.json");

        const catalogo =
            await risposta.json();
        
        document.getElementById(
            "film-totali"
        ).textContent =
            catalogo.length;

        const completati =
            JSON.parse(
                localStorage.getItem(
                    "filmCompletati"
                ) || "[]"
            );

        aggiornaStatistiche(
            completati,
            catalogo
        );

        const griglia =
            document.getElementById(
                "griglia-film"
            );
        
        const filtroSalvato =
            localStorage.getItem(
                "filtroStato"
            );

            if (filtroSalvato) {

                filtroStato.value =
                    filtroSalvato;

            }

            const statoSelezionato =
                filtroStato.value;

            const vistaCompletati =
                statoSelezionato ===
                "Completati";

            const sagaSelezionata =
                filtroSaga.value;

            const testoRicerca =
                ricercaFilm.value
                    .toLowerCase()
                    .trim();

        griglia.innerHTML = "";

        catalogo.forEach(film => {

            const filmCompletato =
                completati.includes(
                    String(film.id)
                );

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

            if (
                sagaSelezionata !==
                "Tutte le saghe" &&
                film.saga !==
                sagaSelezionata
            ) {
                return;
            }

            if (
                testoRicerca &&
                !film.titolo
                    .toLowerCase()
                    .includes(testoRicerca) &&
                !film.titolo_originale
                    .toLowerCase()
                    .includes(testoRicerca)
            ) {
                return;
            }

            const card =
                document.createElement("div");

            card.classList.add("card-animata");
            card.style.animationDelay = `${film.id * 0.03}s`;

            card.classList.add(
                "card-da-vedere"
            );

            card.innerHTML = `
                <img src="${film.poster}" width="150">

                <h3>${film.titolo}</h3>

                <p>${film.anno}</p>

                <p>${film.durata} min</p>

                <button class="stato-film">
                    DA VEDERE
                </button>
            `;

                const bottone =
                    card.querySelector(".stato-film");

                if (
                    completati.includes(
                        String(film.id)
                    )
                )
                {

                    bottone.textContent =
                        "✅ COMPLETATO";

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

                bottone.addEventListener("click", (evento) => {

                    evento.stopPropagation();

                    if (
                        bottone.textContent.trim()
                        === "DA VEDERE"
                    )
                    {

                        bottone.textContent =
                            "✅ COMPLETATO";

                        bottone.classList.add("completato-animazione");

                        setTimeout(() => {
                            bottone.classList.remove("completato-animazione");
                        }, 400);

                        card.classList.add(
                            "card-completata"
                        );

                        bottone.classList.add(
                            "completato"
                        );

                        if (
                            !completati.includes(
                                String(film.id)
                            )
                        )
                        {

                            completati.push(
                                String(film.id)
                            );

                            localStorage.setItem(
                                "filmCompletati",
                                JSON.stringify(completati)
                            );

                            aggiornaStatistiche(
                                completati,
                                catalogo
                            );

                        if (
                            filtroStato.value ===
                            "Da vedere"
                        ) {

                            card.remove();

                        }

                        }

                    }

                    else {

                        bottone.textContent =
                            "DA VEDERE";

                        card.classList.remove(
                            "card-completata"
                        );

                        bottone.classList.remove(
                            "completato"
                        );

                        const indice =
                            completati.indexOf(
                                String(film.id)
                            );

                        if (indice > -1) {

                            completati.splice(
                            indice,
                            1
                        );

                        localStorage.setItem(
                            "filmCompletati",
                            JSON.stringify(completati)
                        );

                        aggiornaStatistiche(
                            completati,
                            catalogo
                        );

                        if (
                            filtroStato.value ===
                            "Completati"
                        ) {

                            card.remove();

                        }

                    }

                }

                });

                card.addEventListener("click", () => {
                    
                     const dettaglio =
                        document.getElementById(
                            "dettaglio-film"
                        );

                    dettaglio.innerHTML = `

                    <div class="film-layout">

                        <img
                            src="${film.poster}"
                            width="320"
                        >

                        <div>

                            <h2>${film.titolo}</h2>

                            <div class="titolo-originale">

                                <span class="label-originale">
                                    Titolo originale
                                </span>

                                <span class="valore-originale">
                                    ${film.titolo_originale}
                                </span>

                            </div>

                            <div class="film-badge-container film-badge-dettaglio">

                                <span class="film-badge">
                                    ${film.anno}
                                </span>

                                <span class="film-badge">
                                    ${film.durata} min
                                </span>

                                <span class="film-badge">
                                    Fase ${film.fase}
                                </span>

                                <span class="film-badge">
                                    ${film.saga}
                                </span>

                            </div>

                        <h3 class="titolo-trama">
                            Trama
                        </h3>

                        <p>
                            ${film.trama}
                        </p>

                        </div>

                        </div>
                        `;

                    document
                        .getElementById(
                            "film-modal"
                        )
                        .classList.add(
                            "aperto"
                        );
                });

            griglia.appendChild(card);

        });

    }

    catch (errore) {

        console.error(errore);

    }

}

const filtroStato =
    document.getElementById(
        "filtro-stato"
    );

const filtroSaga =
    document.getElementById(
        "filtro-saga"
    );

const ricercaFilm =
    document.getElementById(
        "ricerca-film"
    );

ricercaFilm.addEventListener(
    "input",
    caricaCatalogo
);

filtroStato.addEventListener(
    "change",
    () => {

        localStorage.setItem(
            "filtroStato",
            filtroStato.value
        );

        caricaCatalogo();
    }
);

filtroSaga.addEventListener(
    "change",
    caricaCatalogo
);

function inizializzaDropdown(
    dropdownId,
    selectId,
    testoId
) {

    const dropdown =
        document.getElementById(
            dropdownId
        );

    const menu =
        dropdown.querySelector(
            ".dropdown-menu"
        );

    const select =
        document.getElementById(
            selectId
        );

    const testo =
        document.getElementById(
            testoId
        );

    dropdown
        .querySelector(
            ".dropdown-btn"
        )
        .addEventListener(
            "click",
            () => {

                menu.classList.toggle(
                    "aperto"
                );

            }
        );

    menu
        .querySelectorAll("div")
        .forEach(opzione => {

            opzione.addEventListener(
                "click",
                () => {

                    const valore =
                        opzione.dataset.valore;

                    testo.textContent =
                        valore;

                    select.value =
                        valore;

                    if (
                        selectId ===
                        "filtro-stato"
                    ) {

                        localStorage.setItem(
                            "filtroStato",
                            valore
                        );
                    }

                    menu.classList.remove(
                        "aperto"
                    );

                    caricaCatalogo();

                }
            );

        });

}

inizializzaDropdown(
    "dropdown-stato",
    "filtro-stato",
    "testo-stato"
);

inizializzaDropdown(
    "dropdown-saga",
    "filtro-saga",
    "testo-saga"
);

document.addEventListener(
    "click",
    (evento) => {

        if (
            !evento.target.closest(
                ".dropdown-custom"
            )
        ) {

            document
                .querySelectorAll(
                    ".dropdown-menu"
                )
                .forEach(menu =>
                    menu.classList.remove(
                        "aperto"
                    )
                );

        }

    }
);

document
    .getElementById(
        "chiudi-modal"
    )
    .addEventListener(
        "click",
        () => {

            document
                .getElementById(
                    "film-modal"
                )
                .classList.remove(
                    "aperto"
                );

        }
    );

document
    .getElementById(
        "film-modal"
    )
    .addEventListener(
        "click",
        e => {

            if (
                e.target.id ===
                "film-modal"
            ) {

                document
                    .getElementById(
                        "film-modal"
                    )
                    .classList.remove(
                        "aperto"
                    );

            }

        }
    );

caricaCatalogo();