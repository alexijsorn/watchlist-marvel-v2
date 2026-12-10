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

        let completati = [];

            if (utenteCorrente) {

                const { data } =
                    await supabaseClient
                        .from("user_progress")
                        .select("content_id")
                        .eq(
                            "user_id",
                            utenteCorrente.id
                        );

                completati =
                    (data || []).map(
                        record =>
                            record.content_id
                    );
            }

        aggiornaStatistiche(
            completati,
            catalogo
        );

        const griglia =
            document.getElementById(
                "griglia-film"
            );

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
                    film.content_id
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
                        film.content_id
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

                bottone.addEventListener("click", async (evento) => {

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
                                film.content_id
                            )
                        )
                        {

                            completati.push(
                                film.content_id
                            );

                                const { error } =
                                    await supabaseClient
                                        .from("user_progress")
                                        .insert({
                                            user_id:
                                                utenteCorrente.id,

                                            content_id:
                                                film.content_id,

                                            completed_at:
                                                new Date()
                                                    .toISOString()
                                        });

                                if (error) {

                                    alert(
                                        "Errore durante il salvataggio del completamento nel cloud."
                                    );

                                    console.error(error);

                                }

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
                                film.content_id
                            );

                        if (indice > -1) {

                            completati.splice(
                            indice,
                            1
                        );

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

                            alert(
                                "Errore durante la rimozione del completamento dal cloud."
                            );

                            console.error(error);

                        }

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
        "register-btn"
    )
    .addEventListener(
        "click",
        async () => {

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

            const { data, error } =
                await supabaseClient
                    .auth
                    .signUp({
                        email,
                        password
                    });

            if (!data.user) {
                return;
            }

            const { error: profileError } =
                await supabaseClient
                    .from("profiles")
                    .insert({
                        user_id:
                            data.user.id,

                        display_name:
                            displayName
                    });

            if (profileError) {

                console.error(
                    profileError
                );

                alert(
                    "Errore durante la creazione del profilo."
                );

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

        }
    );

document
    .getElementById(
        "login-btn"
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

            const password =
                document
                    .getElementById(
                        "password"
                    )
                    .value;

            const { error } =
                await supabaseClient
                    .auth
                    .signInWithPassword({
                        email,
                        password
                    });

            if (error) {

                alert(
                    error.message
                );

            } else {

                document
                    .getElementById(
                        "auth-container"
                    )
                    .style.display = "none";

                document
                    .getElementById(
                        "app-container"
                    )
                    .style.display = "block";
                
                utenteCorrente =
                    (await supabaseClient
                        .auth
                        .getUser()).data.user;
                
                const { data: profileData } =
                    await supabaseClient
                        .from("profiles")
                        .select("display_name")
                        .eq(
                            "user_id",
                            utenteCorrente.id
                        )
                        .single();

                if (profileData) {

                    document
                        .getElementById(
                            "user-display-name"
                        )
                        .textContent =
                            profileData.display_name;
                }

                caricaCatalogo();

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

            await supabaseClient
                .auth
                .signOut();

            document
                .getElementById(
                    "app-container"
                )
                .style.display = "none";

            document
                .getElementById(
                    "auth-container"
                )
                .style.display = "flex";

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

            const { error } =
                await supabaseClient
                    .auth
                    .resetPasswordForEmail(
                        email
                    );

            if (error) {

                alert(
                    error.message
                );

            } else {

                alert(
                    "Ti abbiamo inviato una email per il reset della password."
                );

            }

        }
    );

document
    .getElementById(
        "change-password-btn"
    )
    .addEventListener(
        "click",
        async () => {

            const nuovaPassword =
                prompt(
                    "Inserisci la nuova password"
                );

            if (
                !nuovaPassword
            ) {
                return;
            }

            const { error } =
                await supabaseClient
                    .auth
                    .updateUser({
                        password:
                            nuovaPassword
                    });

            if (error) {

                alert(
                    error.message
                );

            } else {

                alert(
                    "Password aggiornata correttamente."
                );

            }

        }
    );

document
    .getElementById(
        "change-display-name-btn"
    )
    .addEventListener(
        "click",
        async () => {

            const nuovoNome =
                prompt(
                    "Inserisci il nuovo nome"
                );

            if (!nuovoNome) {
                return;
            }

            const { error } =
                await supabaseClient
                    .from("profiles")
                    .update({
                        display_name:
                            nuovoNome
                    })
                    .eq(
                        "user_id",
                        utenteCorrente.id
                    );

            if (error) {

                alert(
                    error.message
                );

            } else {

                document
                    .getElementById(
                        "user-display-name"
                    )
                    .textContent =
                        nuovoNome;

                alert(
                    "Nome aggiornato correttamente."
                );

            }

        }
    );

let utenteCorrente = null;

supabaseClient.auth.getSession()
    .then(async ({ data }) => {

        if (data.session) {

            utenteCorrente =
                data.session.user;

            const { data: profileData } =
                await supabaseClient
                    .from("profiles")
                    .select("display_name")
                    .eq(
                        "user_id",
                        utenteCorrente.id
                    )
                    .single();

            if (profileData) {

                document
                    .getElementById(
                        "user-display-name"
                    )
                    .textContent =
                        profileData.display_name;
            }

            document
                .getElementById(
                    "auth-container"
                )
                .style.display = "none";

            document
                .getElementById(
                    "app-container"
                )
                .style.display = "block";
            
            caricaCatalogo();
        
        }

    });