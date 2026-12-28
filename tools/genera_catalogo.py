#!/usr/bin/env python3
"""Genera data/catalogo.json esclusivamente da data/master.json.

Uso:
  python tools/genera_catalogo.py --check
  python tools/genera_catalogo.py --write

La modalità predefinita è --check. --write valida tutto prima di creare
backup e sostituire atomicamente il catalogo.
"""
from __future__ import annotations

import argparse
import json
from datetime import datetime
import os
import re
import shutil
import tempfile
import unicodedata
from pathlib import Path

MASTER_DEFAULT = Path("data/master.json")
CATALOGO_DEFAULT = Path("data/catalogo.json")
REGEX_FILM = re.compile(r"^movie-[a-z0-9]+(?:-[a-z0-9]+)*-\d{4}$")
REGEX_SERIE = re.compile(r"^series-[a-z0-9]+(?:-[a-z0-9]+)*-\d{4}-s[1-9]\d*$")


def leggi_json(percorso: Path):
    try:
        with percorso.open("r", encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        raise ValueError(f"File non trovato: {percorso}") from None
    except json.JSONDecodeError as exc:
        raise ValueError(
            f"JSON non valido in {percorso} (riga {exc.lineno}, colonna {exc.colno})."
        ) from exc


def intero_positivo(valore, campo, posizione, minimo=0):
    if isinstance(valore, bool) or not isinstance(valore, int) or valore < minimo:
        raise ValueError(f"{campo} non valido nel record MASTER #{posizione}.")
    return valore


def valida_master(master, root: Path, verifica_poster=True):
    if not isinstance(master, list) or not master:
        raise ValueError("Il MASTER deve essere una lista non vuota.")

    content_ids, catalog_ids, catalog_orders = set(), set(), set()
    for pos, r in enumerate(master, 1):
        if not isinstance(r, dict):
            raise ValueError(f"Record MASTER #{pos}: atteso un oggetto.")

        tipo = r.get("type")
        if tipo not in ("movie", "series"):
            raise ValueError(f"Record MASTER #{pos}: type deve essere movie o series.")

        for campo in ("title", "original_title", "saga", "poster", "overview", "content_id"):
            if not isinstance(r.get(campo), str) or not r[campo].strip():
                raise ValueError(f"Record MASTER #{pos}: campo {campo} mancante o non valido.")

        intero_positivo(r.get("year"), "year", pos, 1)
        intero_positivo(r.get("phase"), "phase", pos, 0)
        intero_positivo(r.get("duration"), "duration", pos, 1)
        cid = intero_positivo(r.get("catalog_id"), "catalog_id", pos, 1)
        order = intero_positivo(r.get("catalog_order"), "catalog_order", pos, 1)

        regex = REGEX_FILM if tipo == "movie" else REGEX_SERIE
        if not regex.fullmatch(r["content_id"]):
            raise ValueError(f"Record MASTER #{pos}: content_id non coerente: {r['content_id']}")
        if r["content_id"] in content_ids:
            raise ValueError(f"content_id duplicato: {r['content_id']}")
        if cid in catalog_ids:
            raise ValueError(f"catalog_id duplicato: {cid}")
        if order in catalog_orders:
            raise ValueError(f"catalog_order duplicato: {order}")
        content_ids.add(r["content_id"])
        catalog_ids.add(cid)
        catalog_orders.add(order)

        if verifica_poster:
            poster = Path(r["poster"])
            if poster.is_absolute() or ".." in poster.parts:
                raise ValueError(f"Percorso poster non sicuro nel record #{pos}: {poster}")
            root_resolved = root.resolve()
            poster_path = (root_resolved / poster).resolve()
            if not poster_path.is_relative_to(root_resolved):
                raise ValueError(f"Il poster esce dalla cartella del progetto nel record #{pos}: {poster}")
            if not poster_path.is_file():
                raise ValueError(f"Poster non trovato nel record #{pos}: {poster}")

        if tipo == "movie":
            if any(k in r for k in ("season", "episode_count", "episodes")):
                raise ValueError(f"Record film #{pos}: campi di serie non ammessi.")
        else:
            intero_positivo(r.get("season"), "season", pos, 1)
            count = intero_positivo(r.get("episode_count"), "episode_count", pos, 1)
            episodes = r.get("episodes")
            if not isinstance(episodes, list) or len(episodes) != count:
                raise ValueError(f"Record serie #{pos}: episodes non coerente con episode_count.")
            numeri = []
            durata = 0
            for ep_pos, ep in enumerate(episodes, 1):
                if not isinstance(ep, dict):
                    raise ValueError(f"Record serie #{pos}, episodio #{ep_pos}: oggetto non valido.")
                n = intero_positivo(ep.get("number"), "episode.number", pos, 1)
                d = intero_positivo(ep.get("duration"), "episode.duration", pos, 1)
                if not isinstance(ep.get("title"), str) or not ep["title"].strip():
                    raise ValueError(f"Record serie #{pos}, episodio #{ep_pos}: titolo mancante.")
                numeri.append(n)
                durata += d
            if numeri != list(range(1, count + 1)):
                raise ValueError(f"Record serie #{pos}: numerazione episodi non consecutiva.")
            if durata != r["duration"]:
                raise ValueError(f"Record serie #{pos}: durata totale diversa dalla somma degli episodi.")

    expected = set(range(1, len(master) + 1))
    if catalog_ids != expected:
        raise ValueError("catalog_id deve coprire senza lacune l'intervallo 1..N.")
    if catalog_orders != expected:
        raise ValueError("catalog_order deve coprire senza lacune l'intervallo 1..N.")


def controlla_struttura_master(master):
    if not isinstance(master, list) or not master:
        raise ValueError("Il MASTER deve essere una lista non vuota.")
    for pos, r in enumerate(master, 1):
        if not isinstance(r, dict):
            raise ValueError(f"Record MASTER #{pos}: atteso un oggetto.")


def slugify(testo):
    testo = unicodedata.normalize("NFKD", testo)
    testo = testo.encode("ascii", "ignore").decode("ascii")
    testo = testo.lower()
    testo = re.sub(r"[^a-z0-9]+", "-", testo)
    return testo.strip("-")


def genera_content_id(r, pos):
    tipo = r.get("type")
    if tipo not in ("movie", "series"):
        raise ValueError(f"Record MASTER #{pos}: type deve essere movie o series per generare content_id.")
    titolo = r.get("original_title")
    if not isinstance(titolo, str) or not titolo.strip():
        raise ValueError(f"Record MASTER #{pos}: original_title mancante o non valido per generare content_id.")
    anno = r.get("year")
    if isinstance(anno, bool) or not isinstance(anno, int) or not 1000 <= anno <= 9999:
        raise ValueError(f"Record MASTER #{pos}: year non valido per generare content_id (intero compreso tra 1000 e 9999).")
    slug = slugify(titolo)
    if not slug:
        raise ValueError(f"Record MASTER #{pos}: titolo senza slug identificabile.")
    if tipo == "movie":
        content_id = f"movie-{slug}-{anno}"
    else:
        stagione = r.get("season")
        if isinstance(stagione, bool) or not isinstance(stagione, int) or stagione < 1:
            raise ValueError(f"Record MASTER #{pos}: season mancante o non valido per generare content_id.")
        content_id = f"series-{slug}-{anno}-s{stagione}"
    regex = REGEX_FILM if tipo == "movie" else REGEX_SERIE
    if not regex.fullmatch(content_id):
        raise ValueError(f"Record MASTER #{pos}: content_id generato non valido: {content_id}")
    return content_id


def master_content_id_mancanti(master):
    mancanti = []
    for pos, r in enumerate(master, 1):
        cid = r.get("content_id")
        if cid is None or (isinstance(cid, str) and not cid.strip()):
            mancanti.append(pos)
    return mancanti


def completa_content_id(master):
    if not isinstance(master, list) or not master:
        raise ValueError("Il MASTER deve essere una lista non vuota.")
    esistenti = set()
    mancanti = []
    for pos, r in enumerate(master, 1):
        if not isinstance(r, dict):
            raise ValueError(f"Record MASTER #{pos}: atteso un oggetto.")
        cid = r.get("content_id")
        if cid is None or (isinstance(cid, str) and not cid.strip()):
            mancanti.append((pos, r))
        elif not isinstance(cid, str):
            raise ValueError(f"Record MASTER #{pos}: content_id non stringa.")
        else:
            esistenti.add(cid)
    nuovi = {}
    visti = set()
    for pos, r in mancanti:
        cid = genera_content_id(r, pos)
        if cid in esistenti or cid in visti:
            raise ValueError(f"content_id duplicato o collisione: {cid} (record #{pos}).")
        visti.add(cid)
        nuovi[pos] = cid
    if not nuovi:
        return master, []
    completato = []
    for pos, r in enumerate(master, 1):
        if pos in nuovi:
            copia = dict(r)
            copia["content_id"] = nuovi[pos]
            completato.append(copia)
        else:
            completato.append(r)
    return completato, [(pos, nuovi[pos]) for pos in sorted(nuovi)]


def genera_catalogo(master):
    risultato = []
    for r in sorted(master, key=lambda x: x["catalog_order"]):
        if r["type"] == "movie":
            record = {
                "id": r["catalog_id"],
                "titolo": r["title"],
                "titolo_originale": r["original_title"],
                "anno": r["year"],
                "fase": r["phase"],
                "saga": r["saga"],
                "tipo": "Film",
                "durata": r["duration"],
                "trama": r["overview"],
                "poster": r["poster"],
                "content_id": r["content_id"],
            }
        else:
            record = {
                "id": r["catalog_id"],
                "title": r["title"],
                "originalTitle": r["original_title"],
                "year": r["year"],
                "type": "series",
                "season": r["season"],
                "episodeCount": r["episode_count"],
                "duration": r["duration"],
                "phase": r["phase"],
                "saga": r["saga"],
                "poster": r["poster"],
                "content_id": r["content_id"],
                "episodes": r["episodes"],
                "trama": r["overview"],
            }
        risultato.append(record)
    return risultato


def valida_catalogo_generato(catalogo):
    if not isinstance(catalogo, list) or not catalogo:
        raise ValueError("Il catalogo generato è vuoto o non è una lista.")

    ids, cids = [], []
    for pos, r in enumerate(catalogo, 1):
        if not isinstance(r, dict):
            raise ValueError(f"Record catalogo #{pos}: atteso un oggetto.")

        intero_positivo(r.get("id"), "id", pos, 1)
        ids.append(r["id"])

        tipo = r.get("tipo") if r.get("tipo") == "Film" else r.get("type")
        if tipo not in ("Film", "series"):
            raise ValueError(f"Record catalogo #{pos}: tipo non riconosciuto.")

        if tipo == "Film":
            obbligatori = ("titolo", "titolo_originale", "anno", "fase",
                           "saga", "durata", "trama", "poster", "content_id")
        else:
            obbligatori = ("title", "originalTitle", "year", "phase", "saga",
                           "duration", "trama", "poster", "content_id",
                           "season", "episodeCount", "episodes")

        for campo in obbligatori:
            if campo not in r or r[campo] is None:
                raise ValueError(f"Record catalogo #{pos}: campo {campo} mancante.")

        for campo in ("poster", "content_id"):
            if not isinstance(r[campo], str) or not r[campo].strip():
                raise ValueError(f"Record catalogo #{pos}: campo {campo} non valido.")

        cids.append(r["content_id"])

        if tipo == "series":
            if not isinstance(r["episodes"], list) or len(r["episodes"]) != r["episodeCount"]:
                raise ValueError(f"Record catalogo #{pos}: episodi non coerenti.")
            for ep_pos, ep in enumerate(r["episodes"], 1):
                if not isinstance(ep, dict) or not all(
                    k in ep for k in ("number", "title", "duration")
                ):
                    raise ValueError(
                        f"Record catalogo #{pos}, episodio #{ep_pos}: struttura non valida."
                    )

    if len(ids) != len(set(ids)):
        raise ValueError("Il catalogo generato contiene ID duplicati.")
    if len(cids) != len(set(cids)):
        raise ValueError("Il catalogo generato contiene content_id duplicati.")


def serializza(dati):
    return (json.dumps(dati, ensure_ascii=False, indent=4) + "\n").encode("utf-8")


def salva_atomico(destinazione: Path, contenuto: bytes):
    destinazione.parent.mkdir(parents=True, exist_ok=True)
    backup = None
    if destinazione.exists():
        # Backup datato e non sovrascrivibile, creato prima della sostituzione.
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
        backup = destinazione.with_name(f"{destinazione.name}.{timestamp}.bak")
        suffisso = 1
        while backup.exists():
            backup = destinazione.with_name(
                f"{destinazione.name}.{timestamp}_{suffisso}.bak"
            )
            suffisso += 1
        fd, nome_backup_tmp = tempfile.mkstemp(
            prefix=f".{backup.name}.", suffix=".tmp", dir=destinazione.parent
        )
        os.close(fd)
        backup_tmp = Path(nome_backup_tmp)
        try:
            shutil.copy2(destinazione, backup_tmp)
            if backup_tmp.read_bytes() != destinazione.read_bytes():
                raise OSError("Verifica del backup fallita: contenuto diverso.")
            os.replace(backup_tmp, backup)
        finally:
            backup_tmp.unlink(missing_ok=True)

    fd, nome_tmp = tempfile.mkstemp(
        prefix=f".{destinazione.name}.", suffix=".tmp", dir=destinazione.parent
    )
    temporaneo = Path(nome_tmp)
    try:
        with os.fdopen(fd, "wb") as f:
            f.write(contenuto)
            f.flush()
            os.fsync(f.fileno())
        # Verifica completa del temporaneo prima della sostituzione.
        json.loads(temporaneo.read_text(encoding="utf-8"))
        os.replace(temporaneo, destinazione)
    finally:
        temporaneo.unlink(missing_ok=True)

    if destinazione.read_bytes() != contenuto:
        raise OSError("Verifica post-scrittura fallita.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--check", action="store_true",
                      help="valida il MASTER senza completare gli ID; non scrive")
    mode.add_argument("--write", action="store_true",
                      help="scrive il catalogo dopo tutte le validazioni")
    mode.add_argument("--preview-content-ids", action="store_true",
                      help="anteprima dei content_id da generare; non scrive")
    mode.add_argument("--write-master-content-ids", action="store_true",
                      help="scrive nel MASTER i content_id recuperati (con backup datato)")
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parent.parent,
                        help="radice del progetto")
    parser.add_argument("--master", type=Path, default=MASTER_DEFAULT)
    parser.add_argument("--catalogo", type=Path, default=CATALOGO_DEFAULT)
    args = parser.parse_args()

    if not (args.check or args.write or args.preview_content_ids or args.write_master_content_ids):
        args.check = True

    root = args.root.resolve()
    master_path = args.master if args.master.is_absolute() else root / args.master
    catalogo_path = args.catalogo if args.catalogo.is_absolute() else root / args.catalogo
    master_path = master_path.resolve()
    catalogo_path = catalogo_path.resolve()
    if master_path == catalogo_path:
        raise ValueError("MASTER e catalogo di destinazione non possono coincidere.")

    master = leggi_json(master_path)
    controlla_struttura_master(master)

    if args.check:
        mancanti = master_content_id_mancanti(master)
        if mancanti:
            raise ValueError(
                f"--check: MASTER incompleto, content_id mancanti nei record: {mancanti}."
            )
    elif args.preview_content_ids:
        master, da_completare = completa_content_id(master)
        print(f"content_id mancanti: {len(da_completare)}")
        for pos, cid in da_completare:
            print(f"  record MASTER #{pos}: {cid}")
    elif args.write_master_content_ids:
        master, da_completare = completa_content_id(master)
        valida_master(master, root, verifica_poster=True)
        if da_completare:
            salva_atomico(master_path, serializza(master))
            print(f"OK: MASTER aggiornato con {len(da_completare)} content_id.")
            backup_files = sorted(master_path.parent.glob(master_path.name + ".*.bak"))
            if backup_files:
                print(f"Backup: {backup_files[-1]}")
        else:
            print("OK: nessun content_id mancante; MASTER non modificato.")
        print("Modalità --write-master-content-ids: il catalogo non è stato scritto.")
        return
    else:  # --write
        mancanti = master_content_id_mancanti(master)
        if mancanti:
            raise ValueError(
                f"--write: MASTER incompleto, content_id mancanti nei record: {mancanti}; "
                "eseguire prima --write-master-content-ids."
            )

    valida_master(master, root, verifica_poster=True)
    catalogo = genera_catalogo(master)
    valida_catalogo_generato(catalogo)
    contenuto = serializza(catalogo)

    if args.write:
        salva_atomico(catalogo_path, contenuto)
        print(f"OK: catalogo generato e verificato ({len(catalogo)} record).")
        backup_files = sorted(catalogo_path.parent.glob(catalogo_path.name + ".*.bak"))
        if backup_files:
            print(f"Backup: {backup_files[-1]}")
    elif args.preview_content_ids:
        print(f"OK: MASTER (completato in memoria) valido; generazione del catalogo in memoria completata ({len(catalogo)} record).")
        print("Modalità anteprima: nessun file modificato.")
    else:
        print(f"OK: MASTER valido; generazione in memoria completata ({len(catalogo)} record).")
        print("Modalità controllo: nessun file modificato.")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, TypeError, OSError) as exc:
        raise SystemExit(f"ERRORE: {exc}")
