from pathlib import Path
import json
import os
import tempfile


PROJECT_ROOT = Path(__file__).resolve().parent.parent


FILE_CATALOGO = PROJECT_ROOT / "data" / "catalogo.json"


FILE_TRAME = PROJECT_ROOT / "LAVORO" / "master_trame.json"


FILE_POSTER = PROJECT_ROOT / "LAVORO" / "master_poster.json"


MASTER_DATA = {

    1: {
        "titolo": "Iron Man",
        "titolo_originale": "Iron Man",
        "anno": 2008,
        "fase": 1,
        "saga": "Saga dell'Infinito"
    },

    2: {
        "titolo": "L'incredibile Hulk",
        "titolo_originale": "The Incredible Hulk",
        "anno": 2008,
        "fase": 1,
        "saga": "Saga dell'Infinito"
    },

    3: {
        "titolo": "Iron Man 2",
        "titolo_originale": "Iron Man 2",
        "anno": 2010,
        "fase": 1,
        "saga": "Saga dell'Infinito"
    },

    4: {
        "titolo": "Thor",
        "titolo_originale": "Thor",
        "anno": 2011,
        "fase": 1,
        "saga": "Saga dell'Infinito"
    },

    5: {
        "titolo": "Captain America - Il primo Vendicatore",
        "titolo_originale": "Captain America: The First Avenger",
        "anno": 2011,
        "fase": 1,
        "saga": "Saga dell'Infinito"
    },

    6: {
        "titolo": "The Avengers",
        "titolo_originale": "The Avengers",
        "anno": 2012,
        "fase": 1,
        "saga": "Saga dell'Infinito"
    },

    7: {
        "titolo": "Iron Man 3",
        "titolo_originale": "Iron Man 3",
        "anno": 2013,
        "fase": 2,
        "saga": "Saga dell'Infinito"
    },

    8: {
        "titolo": "Thor: The Dark World",
        "titolo_originale": "Thor: The Dark World",
        "anno": 2013,
        "fase": 2,
        "saga": "Saga dell'Infinito"
    },

    9: {
        "titolo": "Captain America: The Winter Soldier",
        "titolo_originale": "Captain America: The Winter Soldier",
        "anno": 2014,
        "fase": 2,
        "saga": "Saga dell'Infinito"
    },

    10: {
        "titolo": "Guardiani della Galassia",
        "titolo_originale": "Guardians of the Galaxy",
        "anno": 2014,
        "fase": 2,
        "saga": "Saga dell'Infinito"
    },

    11: {
        "titolo": "Avengers: Age of Ultron",
        "titolo_originale": "Avengers: Age of Ultron",
        "anno": 2015,
        "fase": 2,
        "saga": "Saga dell'Infinito"
    },

    12: {
        "titolo": "Ant-Man",
        "titolo_originale": "Ant-Man",
        "anno": 2015,
        "fase": 2,
        "saga": "Saga dell'Infinito"
    },

    13: {
        "titolo": "Captain America: Civil War",
        "titolo_originale": "Captain America: Civil War",
        "anno": 2016,
        "fase": 3,
        "saga": "Saga dell'Infinito"
    },

    14: {
        "titolo": "Doctor Strange",
        "titolo_originale": "Doctor Strange",
        "anno": 2016,
        "fase": 3,
        "saga": "Saga dell'Infinito"
    },

    15: {
        "titolo": "Guardiani della Galassia Vol. 2",
        "titolo_originale": "Guardians of the Galaxy Vol. 2",
        "anno": 2017,
        "fase": 3,
        "saga": "Saga dell'Infinito"
    },

    16: {
        "titolo": "Spider-Man: Homecoming",
        "titolo_originale": "Spider-Man: Homecoming",
        "anno": 2017,
        "fase": 3,
        "saga": "Saga dell'Infinito"
    },

    17: {
        "titolo": "Thor: Ragnarok",
        "titolo_originale": "Thor: Ragnarok",
        "anno": 2017,
        "fase": 3,
        "saga": "Saga dell'Infinito"
    },

    18: {
        "titolo": "Black Panther",
        "titolo_originale": "Black Panther",
        "anno": 2018,
        "fase": 3,
        "saga": "Saga dell'Infinito"
    },

    19: {
        "titolo": "Avengers: Infinity War",
        "titolo_originale": "Avengers: Infinity War",
        "anno": 2018,
        "fase": 3,
        "saga": "Saga dell'Infinito"
    },

    20: {
        "titolo": "Ant-Man and the Wasp",
        "titolo_originale": "Ant-Man and the Wasp",
        "anno": 2018,
        "fase": 3,
        "saga": "Saga dell'Infinito"
    },

    21: {
        "titolo": "Captain Marvel",
        "titolo_originale": "Captain Marvel",
        "anno": 2019,
        "fase": 3,
        "saga": "Saga dell'Infinito"
    },

    22: {
        "titolo": "Avengers: Endgame",
        "titolo_originale": "Avengers: Endgame",
        "anno": 2019,
        "fase": 3,
        "saga": "Saga dell'Infinito"
    },

    23: {
        "titolo": "Spider-Man: Far From Home",
        "titolo_originale": "Spider-Man: Far From Home",
        "anno": 2019,
        "fase": 3,
        "saga": "Saga dell'Infinito"
    },

    24: {
        "titolo": "Black Widow",
        "titolo_originale": "Black Widow",
        "anno": 2021,
        "fase": 4,
        "saga": "Saga del Multiverso"
    },

    25: {
        "titolo": "Shang-Chi e la leggenda dei Dieci Anelli",
        "titolo_originale": "Shang-Chi and the Legend of the Ten Rings",
        "anno": 2021,
        "fase": 4,
        "saga": "Saga del Multiverso"
    },

    26: {
        "titolo": "Eternals",
        "titolo_originale": "Eternals",
        "anno": 2021,
        "fase": 4,
        "saga": "Saga del Multiverso"
    },

    27: {
        "titolo": "Spider-Man: No Way Home",
        "titolo_originale": "Spider-Man: No Way Home",
        "anno": 2021,
        "fase": 4,
        "saga": "Saga del Multiverso"
    },

    28: {
        "titolo": "Doctor Strange nel Multiverso della Follia",
        "titolo_originale": "Doctor Strange in the Multiverse of Madness",
        "anno": 2022,
        "fase": 4,
        "saga": "Saga del Multiverso"
    },

    29: {
        "titolo": "Thor: Love and Thunder",
        "titolo_originale": "Thor: Love and Thunder",
        "anno": 2022,
        "fase": 4,
        "saga": "Saga del Multiverso"
    },

    30: {
        "titolo": "Black Panther: Wakanda Forever",
        "titolo_originale": "Black Panther: Wakanda Forever",
        "anno": 2022,
        "fase": 4,
        "saga": "Saga del Multiverso"
    },

    31: {
        "titolo": "Ant-Man and the Wasp: Quantumania",
        "titolo_originale": "Ant-Man and the Wasp: Quantumania",
        "anno": 2023,
        "fase": 5,
        "saga": "Saga del Multiverso"
    },

    32: {
        "titolo": "Guardiani della Galassia Vol. 3",
        "titolo_originale": "Guardians of the Galaxy Vol. 3",
        "anno": 2023,
        "fase": 5,
        "saga": "Saga del Multiverso"
    },

    33: {
        "titolo": "The Marvels",
        "titolo_originale": "The Marvels",
        "anno": 2023,
        "fase": 5,
        "saga": "Saga del Multiverso"
    },

    34: {
        "titolo": "Deadpool & Wolverine",
        "titolo_originale": "Deadpool & Wolverine",
        "anno": 2024,
        "fase": 5,
        "saga": "Saga del Multiverso"
    },

    35: {
        "titolo": "Captain America: Brave New World",
        "titolo_originale": "Captain America: Brave New World",
        "anno": 2025,
        "fase": 5,
        "saga": "Saga del Multiverso"
    },

    36: {
        "titolo": "Thunderbolts*",
        "titolo_originale": "Thunderbolts*",
        "anno": 2025,
        "fase": 5,
        "saga": "Saga del Multiverso"
    }
}


DURATE_MASTER = {

    1: 126,
    2: 112,
    3: 124,
    4: 115,
    5: 124,
    6: 143,
    7: 130,
    8: 112,
    9: 136,
    10: 121,
    11: 141,
    12: 117,
    13: 147,
    14: 115,
    15: 136,
    16: 133,
    17: 130,
    18: 134,
    19: 149,
    20: 118,
    21: 124,
    22: 181,
    23: 129,
    24: 134,
    25: 132,
    26: 157,
    27: 148,
    28: 126,
    29: 119,
    30: 161,
    31: 124,
    32: 150,
    33: 105,
    34: 127,
    35: 118,
    36: 126
}


def carica_catalogo():
    with FILE_CATALOGO.open("r", encoding="utf-8") as file:
        catalogo = json.load(file)

    if not isinstance(catalogo, list):
        raise TypeError(
            f"Il catalogo deve contenere una lista: {FILE_CATALOGO}"
        )

    if any(not isinstance(elemento, dict) for elemento in catalogo):
        raise TypeError(
            f"Ogni record del catalogo deve essere un oggetto: {FILE_CATALOGO}"
        )

    id_record = [
        elemento.get("id")
        for elemento in catalogo
    ]

    if any(
        isinstance(valore, bool) or not isinstance(valore, int)
        for valore in id_record
    ):
        raise ValueError(
            "Ogni record del catalogo deve avere un ID intero."
        )

    if len(id_record) != len(set(id_record)):
        raise ValueError("Il catalogo contiene ID duplicati.")

    return catalogo


def carica_json_opzionale(percorso, nome_dato):
    if not percorso.is_file():
        if nome_dato == "trame":
            messaggio = (
                "le trame esistenti nel catalogo saranno mantenute."
            )
        else:
            messaggio = (
                "i poster esistenti nel catalogo saranno mantenuti."
            )

        print(
            f"Avviso: {percorso} non trovato; {messaggio}"
        )
        return {}

    with percorso.open("r", encoding="utf-8") as file:
        dato = json.load(file)

    if not isinstance(dato, dict):
        raise TypeError(
            f"{percorso} deve contenere un oggetto JSON."
        )

    if any(
        not isinstance(chiave, str)
        or not chiave.isdigit()
        or not isinstance(valore, str)
        or not valore.strip()
        for chiave, valore in dato.items()
    ):
        raise ValueError(
            f"{percorso} deve associare ID numerici a testi non vuoti."
        )

    return dato


def salva_catalogo(catalogo):
    file_temporaneo = None

    try:
        with tempfile.NamedTemporaryFile(
            "w",
            encoding="utf-8",
            dir=FILE_CATALOGO.parent,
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

        os.replace(file_temporaneo, FILE_CATALOGO)
    finally:
        if (
            file_temporaneo is not None
            and file_temporaneo.exists()
        ):
            file_temporaneo.unlink()


def sincronizza_master_data(catalogo):

    aggiornati = 0
    id_senza_master = []

    if set(MASTER_DATA) != set(DURATE_MASTER):
        raise ValueError(
            "MASTER_DATA e DURATE_MASTER devono avere gli stessi ID."
        )

    trame = carica_json_opzionale(
        FILE_TRAME,
        "trame"
    )
    poster = carica_json_opzionale(
        FILE_POSTER,
        "poster"
    )

    for elemento in catalogo:

        id_record = elemento.get("id")

        if id_record in MASTER_DATA:

            master = MASTER_DATA[id_record]

            elemento["titolo"] = master["titolo"]
            elemento["titolo_originale"] = master["titolo_originale"]
            elemento["anno"] = master["anno"]
            elemento["fase"] = master["fase"]
            elemento["saga"] = master["saga"]
            elemento["tipo"] = "Film"
            elemento["durata"] = DURATE_MASTER[id_record]

            if str(id_record) in trame:
                elemento["trama"] = trame[str(id_record)]

            if str(id_record) in poster:
                elemento["poster"] = poster[str(id_record)]

            aggiornati += 1
        else:
            id_senza_master.append(id_record)

    if id_senza_master:
        print(
            "Avviso: record senza dati master: "
            + ", ".join(map(str, id_senza_master))
        )

    return aggiornati


def main():
    catalogo = carica_catalogo()
    aggiornati = sincronizza_master_data(catalogo)
    salva_catalogo(catalogo)

    print("Master Data sincronizzata")
    print(f"Record aggiornati: {aggiornati}")


if __name__ == "__main__":
    main()