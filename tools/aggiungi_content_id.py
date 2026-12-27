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

REGEX_FILM = re.compile(r"^movie-[a-z0-9]+(?:-[a-z0-9]+)*-\d{4}$")
REGEX_SERIE = re.compile(r"^series-[a-z0-9]+(?:-[a-z0-9]+)*-\d{4}-s[1-9]\d*$")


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

    if any(not isinstance(record, dict) for record in catalogo):
        raise TypeError(
            f"Ogni record del catalogo deve essere un oggetto: {percorso}"
        )

    return catalogo


def _dati_record(record):
    record_id = record.get("id")

    if record.get("tipo") == "Film":
        tipo = "film"
        titolo = record.get("titolo_originale")
        anno = record.get("anno")
        stagione = None
    elif record.get("type") == "series":
        tipo = "serie"
        titolo = record.get("originalTitle")
        anno = record.get("year")
        stagione = record.get("season")
    else:
        raise ValueError(
            f"Tipo di contenuto non riconosciuto nel record {record_id}."
        )

    if not isinstance(titolo, str) or not titolo.strip():
        raise ValueError(
            f"Titolo originale mancante nel record {record_id}."
        )

    if (
        isinstance(anno, bool)
        or not isinstance(anno, int)
        or not 0 <= anno <= 9999
    ):
        raise ValueError(f"Anno non valido nel record {record_id}.")

    if tipo == "serie" and (
        isinstance(stagione, bool)
        or not isinstance(stagione, int)
        or stagione < 1
    ):
        raise ValueError(f"Stagione non valida nel record {record_id}.")

    return tipo, titolo, anno, stagione


def _genera_content_id(tipo, titolo, anno, stagione, record_id):
    slug = slugify(titolo)

    if not slug:
        if isinstance(record_id, bool) or not isinstance(record_id, int):
            raise ValueError(
                "Impossibile creare un content_id stabile "
                "per un titolo senza slug e senza ID intero."
            )
        slug = f"item-{record_id}"

    if tipo == "film":
        return f"movie-{slug}-{anno}"

    return f"series-{slug}-{anno}-s{stagione}"


# ==================================================================
#   3. LOGICA PRINCIPALE
# ==================================================================


def aggiungi_content_id(catalogo):
    # Prima fase: valida tutto e prepara gli ID senza modificare il catalogo.
    content_ids = set()
    modifiche = []
    aggiunti = 0

    for record in catalogo:
        tipo, titolo, anno, stagione = _dati_record(record)
        content_id = record.get("content_id")

        if content_id is None:
            content_id = _genera_content_id(
                tipo, titolo, anno, stagione, record.get("id")
            )
            modifiche.append((record, content_id))
            aggiunti += 1
        elif (
            not isinstance(content_id, str)
            or not content_id.strip()
            or content_id != content_id.strip()
        ):
            raise ValueError(
                f"content_id non valido nel record {record.get('id')}."
            )

        regex = REGEX_FILM if tipo == "film" else REGEX_SERIE
        if not regex.fullmatch(content_id):
            raise ValueError(
                f"Formato content_id non coerente con il tipo "
                f"del record {record.get('id')}: {content_id}"
            )

        if content_id in content_ids:
            raise ValueError(f"content_id duplicato: {content_id}")

        content_ids.add(content_id)

    # Seconda fase: applica le modifiche solo se tutte le verifiche sono passate.
    for record, content_id in modifiche:
        record["content_id"] = content_id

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
