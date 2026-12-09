import json
import re
import unicodedata
from pathlib import Path

catalogo_path = (
    Path(__file__)
    .resolve()
    .parent.parent
    / "data"
    / "catalogo.json"
)

with open(catalogo_path, "r", encoding="utf-8") as f:
    catalogo = json.load(f)

def slugify(testo):
    testo = unicodedata.normalize("NFKD", testo)
    testo = testo.encode("ascii", "ignore").decode("ascii")
    testo = testo.lower()
    testo = re.sub(r"[^a-z0-9]+", "-", testo)
    testo = testo.strip("-")
    return testo

for film in catalogo:

    titolo = film["titolo_originale"]
    anno = film["anno"]

    film["content_id"] = (
        f"movie-{slugify(titolo)}-{anno}"
    )

with open(catalogo_path, "w", encoding="utf-8") as f:
    json.dump(
        catalogo,
        f,
        ensure_ascii=False,
        indent=4
    )

print("content_id aggiunti con successo.")