/* Watchlist Marvel - utils.js: funzioni condivise. */
export function creaElementoTestuale(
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
