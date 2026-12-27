# ==================================================================
#   1. IMPORT E PERCORSI
# ==================================================================

from pathlib import Path
import json
import os
import re
import tempfile
from collections import Counter


PROJECT_ROOT = Path(__file__).resolve().parent.parent


FILE_CATALOGO = PROJECT_ROOT / "data" / "catalogo.json"


# ==================================================================
#   2. DATI MASTER
#   Dati anagrafici e durate usati per sincronizzare il catalogo.
# ==================================================================


MASTER_DATA_FILM = {

    1: {
        "titolo": "Captain America - Il primo Vendicatore",
        "titolo_originale": "Captain America: The First Avenger",
        "anno": 2011,
        "fase": 1,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-captain-america-the-first-avenger-2011",
    },

    2: {
        "titolo": "Captain Marvel",
        "titolo_originale": "Captain Marvel",
        "anno": 2019,
        "fase": 3,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-captain-marvel-2019",
    },

    3: {
        "titolo": "Iron Man",
        "titolo_originale": "Iron Man",
        "anno": 2008,
        "fase": 1,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-iron-man-2008",
    },

    4: {
        "titolo": "Iron Man 2",
        "titolo_originale": "Iron Man 2",
        "anno": 2010,
        "fase": 1,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-iron-man-2-2010",
    },

    5: {
        "titolo": "L'incredibile Hulk",
        "titolo_originale": "The Incredible Hulk",
        "anno": 2008,
        "fase": 1,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-the-incredible-hulk-2008",
    },

    6: {
        "titolo": "Thor",
        "titolo_originale": "Thor",
        "anno": 2011,
        "fase": 1,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-thor-2011",
    },

    7: {
        "titolo": "The Avengers",
        "titolo_originale": "The Avengers",
        "anno": 2012,
        "fase": 1,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-the-avengers-2012",
    },

    8: {
        "titolo": "Thor: The Dark World",
        "titolo_originale": "Thor: The Dark World",
        "anno": 2013,
        "fase": 2,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-thor-the-dark-world-2013",
    },

    9: {
        "titolo": "Iron Man 3",
        "titolo_originale": "Iron Man 3",
        "anno": 2013,
        "fase": 2,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-iron-man-3-2013",
    },

    10: {
        "titolo": "Captain America: The Winter Soldier",
        "titolo_originale": "Captain America: The Winter Soldier",
        "anno": 2014,
        "fase": 2,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-captain-america-the-winter-soldier-2014",
    },

    11: {
        "titolo": "Guardiani della Galassia",
        "titolo_originale": "Guardians of the Galaxy",
        "anno": 2014,
        "fase": 2,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-guardians-of-the-galaxy-2014",
    },

    12: {
        "titolo": "Guardiani della Galassia Vol. 2",
        "titolo_originale": "Guardians of the Galaxy Vol. 2",
        "anno": 2017,
        "fase": 3,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-guardians-of-the-galaxy-vol-2-2017",
    },

    13: {
        "titolo": "Avengers: Age of Ultron",
        "titolo_originale": "Avengers: Age of Ultron",
        "anno": 2015,
        "fase": 2,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-avengers-age-of-ultron-2015",
    },

    14: {
        "titolo": "Ant-Man",
        "titolo_originale": "Ant-Man",
        "anno": 2015,
        "fase": 2,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-ant-man-2015",
    },

    15: {
        "titolo": "Captain America: Civil War",
        "titolo_originale": "Captain America: Civil War",
        "anno": 2016,
        "fase": 3,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-captain-america-civil-war-2016",
    },

    16: {
        "titolo": "Black Widow",
        "titolo_originale": "Black Widow",
        "anno": 2021,
        "fase": 4,
        "saga": "Saga del Multiverso",
        "content_id": "movie-black-widow-2021",
    },

    17: {
        "titolo": "Black Panther",
        "titolo_originale": "Black Panther",
        "anno": 2018,
        "fase": 3,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-black-panther-2018",
    },

    18: {
        "titolo": "Spider-Man: Homecoming",
        "titolo_originale": "Spider-Man: Homecoming",
        "anno": 2017,
        "fase": 3,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-spider-man-homecoming-2017",
    },

    19: {
        "titolo": "Doctor Strange",
        "titolo_originale": "Doctor Strange",
        "anno": 2016,
        "fase": 3,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-doctor-strange-2016",
    },

    20: {
        "titolo": "Thor: Ragnarok",
        "titolo_originale": "Thor: Ragnarok",
        "anno": 2017,
        "fase": 3,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-thor-ragnarok-2017",
    },

    21: {
        "titolo": "Ant-Man and the Wasp",
        "titolo_originale": "Ant-Man and the Wasp",
        "anno": 2018,
        "fase": 3,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-ant-man-and-the-wasp-2018",
    },

    22: {
        "titolo": "Avengers: Infinity War",
        "titolo_originale": "Avengers: Infinity War",
        "anno": 2018,
        "fase": 3,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-avengers-infinity-war-2018",
    },

    23: {
        "titolo": "Avengers: Endgame",
        "titolo_originale": "Avengers: Endgame",
        "anno": 2019,
        "fase": 3,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-avengers-endgame-2019",
    },

    24: {
        "titolo": "Shang-Chi e la leggenda dei Dieci Anelli",
        "titolo_originale": "Shang-Chi and the Legend of the Ten Rings",
        "anno": 2021,
        "fase": 4,
        "saga": "Saga del Multiverso",
        "content_id": "movie-shang-chi-and-the-legend-of-the-ten-rings-2021",
    },

    25: {
        "titolo": "Spider-Man: Far From Home",
        "titolo_originale": "Spider-Man: Far From Home",
        "anno": 2019,
        "fase": 3,
        "saga": "Saga dell'Infinito",
        "content_id": "movie-spider-man-far-from-home-2019",
    },

    26: {
        "titolo": "Eternals",
        "titolo_originale": "Eternals",
        "anno": 2021,
        "fase": 4,
        "saga": "Saga del Multiverso",
        "content_id": "movie-eternals-2021",
    },

    27: {
        "titolo": "Spider-Man: No Way Home",
        "titolo_originale": "Spider-Man: No Way Home",
        "anno": 2021,
        "fase": 4,
        "saga": "Saga del Multiverso",
        "content_id": "movie-spider-man-no-way-home-2021",
    },

    28: {
        "titolo": "Doctor Strange nel Multiverso della Follia",
        "titolo_originale": "Doctor Strange in the Multiverse of Madness",
        "anno": 2022,
        "fase": 4,
        "saga": "Saga del Multiverso",
        "content_id": "movie-doctor-strange-in-the-multiverse-of-madness-2022",
    },

    29: {
        "titolo": "Black Panther: Wakanda Forever",
        "titolo_originale": "Black Panther: Wakanda Forever",
        "anno": 2022,
        "fase": 4,
        "saga": "Saga del Multiverso",
        "content_id": "movie-black-panther-wakanda-forever-2022",
    },

    30: {
        "titolo": "Thor: Love and Thunder",
        "titolo_originale": "Thor: Love and Thunder",
        "anno": 2022,
        "fase": 4,
        "saga": "Saga del Multiverso",
        "content_id": "movie-thor-love-and-thunder-2022",
    },

    31: {
        "titolo": "Ant-Man and the Wasp: Quantumania",
        "titolo_originale": "Ant-Man and the Wasp: Quantumania",
        "anno": 2023,
        "fase": 5,
        "saga": "Saga del Multiverso",
        "content_id": "movie-ant-man-and-the-wasp-quantumania-2023",
    },

    32: {
        "titolo": "Guardiani della Galassia Vol. 3",
        "titolo_originale": "Guardians of the Galaxy Vol. 3",
        "anno": 2023,
        "fase": 5,
        "saga": "Saga del Multiverso",
        "content_id": "movie-guardians-of-the-galaxy-vol-3-2023",
    },

    33: {
        "titolo": "The Marvels",
        "titolo_originale": "The Marvels",
        "anno": 2023,
        "fase": 5,
        "saga": "Saga del Multiverso",
        "content_id": "movie-the-marvels-2023",
    },

    34: {
        "titolo": "Deadpool & Wolverine",
        "titolo_originale": "Deadpool & Wolverine",
        "anno": 2024,
        "fase": 5,
        "saga": "Saga del Multiverso",
        "content_id": "movie-deadpool-wolverine-2024",
    },

    35: {
        "titolo": "Captain America: Brave New World",
        "titolo_originale": "Captain America: Brave New World",
        "anno": 2025,
        "fase": 5,
        "saga": "Saga del Multiverso",
        "content_id": "movie-captain-america-brave-new-world-2025",
    },

    36: {
        "titolo": "Thunderbolts*",
        "titolo_originale": "Thunderbolts*",
        "anno": 2025,
        "fase": 5,
        "saga": "Saga del Multiverso",
        "content_id": "movie-thunderbolts-2025",
    }
}


DURATE_MASTER = {

    1: 124,
    2: 124,
    3: 126,
    4: 124,
    5: 112,
    6: 115,
    7: 143,
    8: 112,
    9: 130,
    10: 136,
    11: 121,
    12: 136,
    13: 141,
    14: 117,
    15: 147,
    16: 134,
    17: 134,
    18: 133,
    19: 115,
    20: 130,
    21: 118,
    22: 149,
    23: 181,
    24: 132,
    25: 129,
    26: 157,
    27: 148,
    28: 126,
    29: 161,
    30: 119,
    31: 124,
    32: 150,
    33: 105,
    34: 127,
    35: 118,
    36: 126
}


# Dati anagrafici delle stagioni di serie TV. Sono sincronizzabili
# solo i campi strutturali; trama, poster e content_id restano
# esclusivamente nel catalogo e non vengono mai sovrascritti.
MASTER_DATA_SERIE = {

    37: {
        "title": "Loki",
        "originalTitle": "Loki",
        "year": 2021,
        "season": 1,
        "episodeCount": 6,
        "duration": 308,
        "phase": 4,
        "saga": "Saga del Multiverso",
        "episodes": [
            {
                "number": 1,
                "title": "Glorious Purpose",
                "duration": 52
            },
            {
                "number": 2,
                "title": "The Variant",
                "duration": 54
            },
            {
                "number": 3,
                "title": "Lamentis",
                "duration": 42
            },
            {
                "number": 4,
                "title": "The Nexus Event",
                "duration": 48
            },
            {
                "number": 5,
                "title": "Journey Into Mystery",
                "duration": 46
            },
            {
                "number": 6,
                "title": "For All Time. Always.",
                "duration": 66
            }
        ],
        "content_id": "series-loki-2021-s1",
    },

    38: {
        "title": "WandaVision",
        "originalTitle": "WandaVision",
        "year": 2021,
        "season": 1,
        "episodeCount": 9,
        "duration": 352,
        "phase": 4,
        "saga": "Saga del Multiverso",
        "episodes": [
            {
                "number": 1,
                "title": "Filmed Before a Live Studio Audience",
                "duration": 30
            },
            {
                "number": 2,
                "title": "Don't Touch That Dial",
                "duration": 37
            },
            {
                "number": 3,
                "title": "Now in Color",
                "duration": 34
            },
            {
                "number": 4,
                "title": "We Interrupt This Program",
                "duration": 36
            },
            {
                "number": 5,
                "title": "On a Very Special Episode...",
                "duration": 41
            },
            {
                "number": 6,
                "title": "All-New Halloween Spooktacular!",
                "duration": 39
            },
            {
                "number": 7,
                "title": "Breaking the Fourth Wall",
                "duration": 38
            },
            {
                "number": 8,
                "title": "Previously On",
                "duration": 47
            },
            {
                "number": 9,
                "title": "The Series Finale",
                "duration": 50
            }
        ],
        "content_id": "series-wandavision-2021-s1",
    },

    39: {
        "title": "The Falcon and the Winter Soldier",
        "originalTitle": "The Falcon and the Winter Soldier",
        "year": 2021,
        "season": 1,
        "episodeCount": 6,
        "duration": 325,
        "phase": 4,
        "saga": "Saga del Multiverso",
        "episodes": [
            {
                "number": 1,
                "title": "New World Order",
                "duration": 50
            },
            {
                "number": 2,
                "title": "The Star-Spangled Man",
                "duration": 52
            },
            {
                "number": 3,
                "title": "Power Broker",
                "duration": 54
            },
            {
                "number": 4,
                "title": "The Whole World Is Watching",
                "duration": 55
            },
            {
                "number": 5,
                "title": "Truth",
                "duration": 61
            },
            {
                "number": 6,
                "title": "One World, One People",
                "duration": 53
            }
        ],
        "content_id": "series-the-falcon-and-the-winter-soldier-2021-s1",
    },

    40: {
        "title": "Hawkeye",
        "originalTitle": "Hawkeye",
        "year": 2021,
        "season": 1,
        "episodeCount": 6,
        "duration": 297,
        "phase": 4,
        "saga": "Saga del Multiverso",
        "episodes": [
            {
                "number": 1,
                "title": "Never Meet Your Heroes",
                "duration": 47
            },
            {
                "number": 2,
                "title": "Hide and Seek",
                "duration": 51
            },
            {
                "number": 3,
                "title": "Echoes",
                "duration": 43
            },
            {
                "number": 4,
                "title": "Partners, Am I Right?",
                "duration": 48
            },
            {
                "number": 5,
                "title": "Ronin",
                "duration": 46
            },
            {
                "number": 6,
                "title": "So This Is Christmas?",
                "duration": 62
            }
        ],
        "content_id": "series-hawkeye-2021-s1",
    },

    41: {
        "title": "Moon Knight",
        "originalTitle": "Moon Knight",
        "year": 2022,
        "season": 1,
        "episodeCount": 6,
        "duration": 286,
        "phase": 4,
        "saga": "Saga del Multiverso",
        "episodes": [
            {
                "number": 1,
                "title": "The Goldfish Problem",
                "duration": 47
            },
            {
                "number": 2,
                "title": "Summon the Suit",
                "duration": 51
            },
            {
                "number": 3,
                "title": "The Friendly Type",
                "duration": 53
            },
            {
                "number": 4,
                "title": "The Tomb",
                "duration": 51
            },
            {
                "number": 5,
                "title": "Asylum",
                "duration": 47
            },
            {
                "number": 6,
                "title": "Gods and Monsters",
                "duration": 37
            }
        ],
        "content_id": "series-moon-knight-2022-s1",
    },

    42: {
        "title": "Ms. Marvel",
        "originalTitle": "Ms. Marvel",
        "year": 2022,
        "season": 1,
        "episodeCount": 6,
        "duration": 282,
        "phase": 4,
        "saga": "Saga del Multiverso",
        "episodes": [
            {
                "number": 1,
                "title": "Generation Why",
                "duration": 51
            },
            {
                "number": 2,
                "title": "Crushed",
                "duration": 49
            },
            {
                "number": 3,
                "title": "Destined",
                "duration": 48
            },
            {
                "number": 4,
                "title": "Seeing Red",
                "duration": 48
            },
            {
                "number": 5,
                "title": "Time and Again",
                "duration": 47
            },
            {
                "number": 6,
                "title": "No Normal",
                "duration": 39
            }
        ],
        "content_id": "series-ms-marvel-2022-s1",
    },

    43: {
        "title": "She-Hulk: Attorney at Law",
        "originalTitle": "She-Hulk: Attorney at Law",
        "year": 2022,
        "season": 1,
        "episodeCount": 9,
        "duration": 310,
        "phase": 4,
        "saga": "Saga del Multiverso",
        "episodes": [
            {
                "number": 1,
                "title": "A Normal Amount of Rage",
                "duration": 38
            },
            {
                "number": 2,
                "title": "Superhuman Law",
                "duration": 31
            },
            {
                "number": 3,
                "title": "The People vs. Emil Blonsky",
                "duration": 35
            },
            {
                "number": 4,
                "title": "Is This Not Real Magic?",
                "duration": 35
            },
            {
                "number": 5,
                "title": "Mean, Green, and Straight Poured into These Jeans",
                "duration": 33
            },
            {
                "number": 6,
                "title": "Just Jen",
                "duration": 32
            },
            {
                "number": 7,
                "title": "The Retreat",
                "duration": 35
            },
            {
                "number": 8,
                "title": "Ribbit and Rip It",
                "duration": 37
            },
            {
                "number": 9,
                "title": "Whose Show Is This?",
                "duration": 34
            }
        ],
        "content_id": "series-she-hulk-attorney-at-law-2022-s1",
    },

    44: {
        "title": "Secret Invasion",
        "originalTitle": "Secret Invasion",
        "year": 2023,
        "season": 1,
        "episodeCount": 6,
        "duration": 267,
        "phase": 5,
        "saga": "Saga del Multiverso",
        "episodes": [
            {
                "number": 1,
                "title": "Resurrection",
                "duration": 55
            },
            {
                "number": 2,
                "title": "Promises",
                "duration": 58
            },
            {
                "number": 3,
                "title": "Betrayed",
                "duration": 42
            },
            {
                "number": 4,
                "title": "Beloved",
                "duration": 38
            },
            {
                "number": 5,
                "title": "Harvest",
                "duration": 36
            },
            {
                "number": 6,
                "title": "Home",
                "duration": 38
            }
        ],
        "content_id": "series-secret-invasion-2023-s1",
    },

    45: {
        "title": "Loki",
        "originalTitle": "Loki",
        "year": 2023,
        "season": 2,
        "episodeCount": 6,
        "duration": 310,
        "phase": 5,
        "saga": "Saga del Multiverso",
        "episodes": [
            {
                "number": 1,
                "title": "Ouroboros",
                "duration": 49
            },
            {
                "number": 2,
                "title": "Breaking Brad",
                "duration": 51
            },
            {
                "number": 3,
                "title": "1893",
                "duration": 56
            },
            {
                "number": 4,
                "title": "Heart of the TVA",
                "duration": 49
            },
            {
                "number": 5,
                "title": "Science/Fiction",
                "duration": 47
            },
            {
                "number": 6,
                "title": "Glorious Purpose",
                "duration": 58
            }
        ],
        "content_id": "series-loki-2023-s2",
    },

    46: {
        "title": "Daredevil",
        "originalTitle": "Daredevil",
        "year": 2015,
        "season": 1,
        "episodeCount": 13,
        "duration": 702,
        "phase": 0,
        "saga": "Non specificata ufficialmente",
        "episodes": [
            {
                "number": 1,
                "title": "Into the Ring",
                "duration": 58
            },
            {
                "number": 2,
                "title": "Cut Man",
                "duration": 55
            },
            {
                "number": 3,
                "title": "Rabbit in a Snowstorm",
                "duration": 58
            },
            {
                "number": 4,
                "title": "In the Blood",
                "duration": 54
            },
            {
                "number": 5,
                "title": "World on Fire",
                "duration": 52
            },
            {
                "number": 6,
                "title": "Condemned",
                "duration": 52
            },
            {
                "number": 7,
                "title": "Stick",
                "duration": 51
            },
            {
                "number": 8,
                "title": "Shadows in the Glass",
                "duration": 55
            },
            {
                "number": 9,
                "title": "Speak of the Devil",
                "duration": 56
            },
            {
                "number": 10,
                "title": "Nelson v. Murdock",
                "duration": 54
            },
            {
                "number": 11,
                "title": "The Path of the Righteous",
                "duration": 58
            },
            {
                "number": 12,
                "title": "The Ones We Leave Behind",
                "duration": 57
            },
            {
                "number": 13,
                "title": "Daredevil",
                "duration": 42
            }
        ],
        "content_id": "series-daredevil-2015-s1",
    },

    47: {
        "title": "Jessica Jones",
        "originalTitle": "Jessica Jones",
        "year": 2015,
        "season": 1,
        "episodeCount": 13,
        "duration": 690,
        "phase": 0,
        "saga": "Non specificata ufficialmente",
        "episodes": [
            {
                "number": 1,
                "title": "AKA Ladies Night",
                "duration": 51
            },
            {
                "number": 2,
                "title": "AKA Crush Syndrome",
                "duration": 54
            },
            {
                "number": 3,
                "title": "AKA It's Called Whiskey",
                "duration": 53
            },
            {
                "number": 4,
                "title": "AKA 99 Friends",
                "duration": 51
            },
            {
                "number": 5,
                "title": "AKA The Sandwich Saved Me",
                "duration": 52
            },
            {
                "number": 6,
                "title": "AKA You're a Winner!",
                "duration": 52
            },
            {
                "number": 7,
                "title": "AKA Top Shelf Perverts",
                "duration": 50
            },
            {
                "number": 8,
                "title": "AKA WWJD?",
                "duration": 53
            },
            {
                "number": 9,
                "title": "AKA Sin Bin",
                "duration": 52
            },
            {
                "number": 10,
                "title": "AKA 1,000 Cuts",
                "duration": 54
            },
            {
                "number": 11,
                "title": "AKA I've Got the Blues",
                "duration": 51
            },
            {
                "number": 12,
                "title": "AKA Take a Bloody Number",
                "duration": 54
            },
            {
                "number": 13,
                "title": "AKA Smile",
                "duration": 63
            }
        ],
        "content_id": "series-jessica-jones-2015-s1",
    },

    48: {
        "title": "Daredevil",
        "originalTitle": "Daredevil",
        "year": 2016,
        "season": 2,
        "episodeCount": 13,
        "duration": 718,
        "phase": 0,
        "saga": "Non specificata ufficialmente",
        "episodes": [
            {
                "number": 1,
                "title": "Bang",
                "duration": 53
            },
            {
                "number": 2,
                "title": "Dogs to a Gunfight",
                "duration": 55
            },
            {
                "number": 3,
                "title": "New York's Finest",
                "duration": 58
            },
            {
                "number": 4,
                "title": "Penny and Dime",
                "duration": 58
            },
            {
                "number": 5,
                "title": "Kinbaku",
                "duration": 55
            },
            {
                "number": 6,
                "title": "Regrets Only",
                "duration": 54
            },
            {
                "number": 7,
                "title": "Semper Fidelis",
                "duration": 58
            },
            {
                "number": 8,
                "title": "Guilty as Sin",
                "duration": 56
            },
            {
                "number": 9,
                "title": "Seven Minutes in Heaven",
                "duration": 56
            },
            {
                "number": 10,
                "title": "The Man in the Box",
                "duration": 57
            },
            {
                "number": 11,
                "title": ".380",
                "duration": 55
            },
            {
                "number": 12,
                "title": "The Dark at the End of the Tunnel",
                "duration": 58
            },
            {
                "number": 13,
                "title": "A Cold Day in Hell's Kitchen",
                "duration": 45
            }
        ],
        "content_id": "series-daredevil-2016-s2",
    }
}


# ==================================================================
#   3. FUNZIONI DI SUPPORTO
# ==================================================================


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


# ==================================================================
#   4. LOGICA PRINCIPALE
# ==================================================================


def valida_master_serie():
    campi_obbligatori = (
        "content_id",
        "title",
        "originalTitle",
        "year",
        "season",
        "episodeCount",
        "duration",
        "phase",
        "saga",
        "episodes",
    )

    for id_serie, master in MASTER_DATA_SERIE.items():
        if any(campo not in master for campo in campi_obbligatori):
            raise ValueError(f"Master serie {id_serie} incompleto.")

        if (
            not isinstance(master["content_id"], str)
            or not re.fullmatch(r"series-[a-z0-9]+(?:-[a-z0-9]+)*-\d{4}-s[1-9]\d*", master["content_id"])
        ):
            raise ValueError(f"Master serie {id_serie}: content_id non valido.")

        episodi = master["episodes"]
        if not isinstance(episodi, list) or not episodi:
            raise ValueError(
                f"Master serie {id_serie}: episodes deve essere una lista non vuota."
            )

        if master["episodeCount"] != len(episodi):
            raise ValueError(
                f"Master serie {id_serie}: episodeCount diverso dal numero di episodi."
            )

        numeri_episodi = [episodio.get("number") for episodio in episodi if isinstance(episodio, dict)]
        if (
            len(numeri_episodi) != len(episodi)
            or any(isinstance(numero, bool) or not isinstance(numero, int) for numero in numeri_episodi)
            or len(numeri_episodi) != len(set(numeri_episodi))
        ):
            raise ValueError(
                f"Master serie {id_serie}: numerazione episodi non valida o duplicata."
            )

        if any(
            not isinstance(episodio.get("title"), str)
            or not episodio["title"].strip()
            or isinstance(episodio.get("duration"), bool)
            or not isinstance(episodio.get("duration"), (int, float))
            or episodio["duration"] <= 0
            for episodio in episodi
        ):
            raise ValueError(
                f"Master serie {id_serie}: ogni episodio deve avere title e duration validi."
            )

        if (
            isinstance(master["duration"], bool)
            or not isinstance(master["duration"], (int, float))
            or master["duration"] != sum(episodio["duration"] for episodio in episodi)
        ):
            raise ValueError(
                f"Master serie {id_serie}: duration diversa dalla somma delle durate degli episodi."
            )


def _valida_content_id_catalogo(catalogo):
    content_ids = []
    for elemento in catalogo:
        content_id = elemento.get("content_id")
        if not isinstance(content_id, str) or not content_id.strip():
            raise ValueError(
                f"Record ID {elemento.get('id')}: content_id mancante o non valido."
            )
        if content_id != content_id.strip():
            raise ValueError(
                f"Record ID {elemento.get('id')}: content_id contiene spazi esterni."
            )
        content_ids.append(content_id)

        if elemento.get("type") == "series":
            if not re.fullmatch(r"series-[a-z0-9]+(?:-[a-z0-9]+)*-\d{4}-s[1-9]\d*", content_id):
                raise ValueError(
                    f"Record ID {elemento.get('id')}: formato content_id serie non valido."
                )
        elif elemento.get("tipo") == "Film":
            if not re.fullmatch(r"movie-[a-z0-9]+(?:-[a-z0-9]+)*-\d{4}", content_id):
                raise ValueError(
                    f"Record ID {elemento.get('id')}: formato content_id film non valido."
                )
        else:
            raise ValueError(
                f"Record ID {elemento.get('id')}: tipo di contenuto non riconosciuto."
            )

    if len(content_ids) != len(set(content_ids)):
        duplicati = sorted(
            content_id
            for content_id, conteggio in Counter(content_ids).items()
            if conteggio > 1
        )
        raise ValueError(
            "Il catalogo contiene content_id duplicati: " + ", ".join(duplicati)
        )


def _costruisci_indice_master():
    if set(MASTER_DATA_FILM) != set(DURATE_MASTER):
        raise ValueError(
            "MASTER_DATA_FILM e DURATE_MASTER devono avere gli stessi ID."
        )

    if set(MASTER_DATA_FILM) & set(MASTER_DATA_SERIE):
        raise ValueError(
            "Un ID numerico master non può essere condiviso tra film e serie."
        )

    master_per_content_id = {}

    for id_master, master in MASTER_DATA_FILM.items():
        content_id = master.get("content_id")
        if (
            not isinstance(content_id, str)
            or not re.fullmatch(r"movie-[a-z0-9]+(?:-[a-z0-9]+)*-\d{4}", content_id)
            or not isinstance(master.get("titolo_originale"), str)
            or not master["titolo_originale"].strip()
            or isinstance(master.get("anno"), bool)
            or not isinstance(master.get("anno"), int)
            or isinstance(DURATE_MASTER[id_master], bool)
            or not isinstance(DURATE_MASTER[id_master], int)
            or DURATE_MASTER[id_master] <= 0
        ):
            raise ValueError(f"Master film {id_master} incompleto o non valido.")

        dati = dict(master)
        dati["durata"] = DURATE_MASTER[id_master]
        if content_id in master_per_content_id:
            raise ValueError(f"content_id master duplicato: {content_id}")
        master_per_content_id[content_id] = ("film", dati)

    valida_master_serie()

    for id_master, master in MASTER_DATA_SERIE.items():
        content_id = master["content_id"]
        if content_id in master_per_content_id:
            raise ValueError(f"content_id master duplicato: {content_id}")
        master_per_content_id[content_id] = ("series", master)

    return master_per_content_id


def sincronizza_master_data(catalogo):
    # Tutte le verifiche avvengono prima di modificare il primo record.
    _valida_content_id_catalogo(catalogo)
    master_per_content_id = _costruisci_indice_master()

    record_per_content_id = {elemento["content_id"]: elemento for elemento in catalogo}
    aggiornamenti = []

    for content_id, (tipo_master, master) in master_per_content_id.items():
        elemento = record_per_content_id.get(content_id)
        if elemento is None:
            # I master possono contenere dati non ancora presenti nel catalogo.
            continue

        tipo_catalogo = "series" if elemento.get("type") == "series" else "film"
        if tipo_catalogo != tipo_master:
            raise ValueError(
                f"Tipo non coerente per {content_id}: master={tipo_master}, "
                f"catalogo={tipo_catalogo}."
            )

        if tipo_master == "film":
            campi = {
                "titolo": master["titolo"],
                "titolo_originale": master["titolo_originale"],
                "anno": master["anno"],
                "fase": master["fase"],
                "saga": master["saga"],
                "tipo": "Film",
                "durata": master["durata"],
            }
        else:
            campi = {
                "title": master["title"],
                "originalTitle": master["originalTitle"],
                "year": master["year"],
                "season": master["season"],
                "episodeCount": master["episodeCount"],
                "duration": master["duration"],
                "phase": master["phase"],
                "saga": master["saga"],
                "episodes": [dict(episodio) for episodio in master["episodes"]],
                "type": "series",
            }

        if any(elemento.get(campo) != valore for campo, valore in campi.items()):
            aggiornamenti.append((elemento, campi))

    # Applica gli aggiornamenti soltanto dopo aver completato tutte le verifiche.
    for elemento, campi in aggiornamenti:
        elemento.update(campi)

    return len(aggiornamenti)


# ==================================================================
#   5. AVVIO SCRIPT
# ==================================================================


def main():
    catalogo = carica_catalogo()
    aggiornati = sincronizza_master_data(catalogo)

    if aggiornati:
        salva_catalogo(catalogo)

    print("Master Data sincronizzata")
    print(f"Record aggiornati: {aggiornati}")
    if not aggiornati:
        print("Catalogo già allineato: nessuna scrittura eseguita.")


if __name__ == "__main__":
    main()
