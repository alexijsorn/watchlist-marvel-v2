# ==================================================================
#   1. IMPORT E PERCORSI
# ==================================================================

import json
import os
import re
import tempfile
import unicodedata
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parent.parent
CATALOGO_PATH = PROJECT_ROOT / "data" / "catalogo.json"


# ==================================================================
#   2. FUNZIONI DI SUPPORTO
# ==================================================================


def slugify(testo):
    testo = unicodedata.normalize("NFKD", testo)
    testo = testo.encode("ascii", "ignore").decode("ascii")
    testo = testo.lower()
    testo = re.sub(r"[^a-z0-9]+", "-", testo)
    return testo.strip("-")


def carica_catalogo(percorso):
    with percorso.open("r", encoding="utf-8") as file:
        catalogo = json.load(file)

    if not isinstance(catalogo, list):
        raise TypeError(
            f"Il catalogo deve contenere una lista: {percorso}"
        )

    if any(not isinstance(film, dict) for film in catalogo):
        raise TypeError(
            f"Ogni record del catalogo deve essere un oggetto: {percorso}"
        )

    return catalogo


# ==================================================================
#   3. LOGICA PRINCIPALE
# ==================================================================


def aggiungi_content_id(catalogo):
    content_ids = set()
    aggiunti = 0

    for film in catalogo:
        titolo = film.get("titolo_originale")
        anno = film.get("anno")

        if not isinstance(titolo, str) or not titolo.strip():
            raise ValueError(
                f"Titolo originale mancante nel record {film.get('id')}."
            )

        if isinstance(anno, bool) or not isinstance(anno, int):
            raise ValueError(
                f"Anno non valido nel record {film.get('id')}."
            )

        content_id = film.get("content_id")

        if content_id is None:
            slug = slugify(titolo)
            if not slug:
                record_id = film.get("id")
                if (
                    isinstance(record_id, bool)
                    or not isinstance(record_id, int)
                ):
                    raise ValueError(
                        "Impossibile creare un content_id stabile "
                        "per un titolo senza slug e senza ID intero."
                    )

                slug = f"item-{record_id}"

            content_id = f"movie-{slug}-{anno}"
            film["content_id"] = content_id
            aggiunti += 1
        elif (
            not isinstance(content_id, str)
            or not content_id.strip()
            or content_id != content_id.strip()
        ):
            raise ValueError(
                f"content_id non valido nel record {film.get('id')}."
            )

        if content_id in content_ids:
            raise ValueError(
                f"content_id duplicato: {content_id}"
            )

        content_ids.add(content_id)

    return aggiunti


def salva_catalogo(percorso, catalogo):
    file_temporaneo = None

    try:
        with tempfile.NamedTemporaryFile(
            "w",
            encoding="utf-8",
            dir=percorso.parent,
            delete=False
        ) as file:
            file_temporaneo = Path(file.name)
            json.dump(
                catalogo,
                file,
                ensure_ascii=False,
                indent=4
            )
            file.write("\n")

        os.replace(file_temporaneo, percorso)
    finally:
        if (
            file_temporaneo is not None
            and file_temporaneo.exists()
        ):
            file_temporaneo.unlink()


# ==================================================================
#   4. AVVIO SCRIPT
# ==================================================================


def main():
    catalogo = carica_catalogo(CATALOGO_PATH)
    aggiunti = aggiungi_content_id(catalogo)
    if aggiunti:
        salva_catalogo(CATALOGO_PATH, catalogo)

    print(f"content_id aggiunti: {aggiunti}")


if __name__ == "__main__":
    main()
