"""Generate sample/sample-goodreads-export.csv: a SYNTHETIC export with Goodreads' real column layout.

Titles come from the starter catalog; ratings, dates and shelves are random (seeded). It exists so the
site can be demoed and tested without anyone's real reading history.
Run:  python3 scripts/make_sample.py
"""
import csv
import json
import random
from pathlib import Path

root = Path(__file__).resolve().parent.parent
books = json.loads((root / "data/source/books.json").read_text(encoding="utf-8"))
rng = random.Random(2026)

COLUMNS = ["Book Id", "Title", "Author", "Author l-f", "Additional Authors", "ISBN", "ISBN13", "My Rating",
           "Average Rating", "Publisher", "Binding", "Number of Pages", "Year Published",
           "Original Publication Year", "Date Read", "Date Added", "Bookshelves",
           "Bookshelves with positions", "Exclusive Shelf", "My Review", "Spoiler", "Private Notes",
           "Read Count", "Owned Copies"]

SHELF_BY_AUTHOR = {"Sarah J. Maas": "romantasy, enemies-to-lovers", "Rebecca Yarros": "romantasy, favorites",
                   "Brynne Weaver": "dark-romance", "Matt Dinniman": "sci-fi, litrpg", "RuNyx": "mafia-romance"}

# Favor romance/fantasy/series so the sample tells a story; sprinkle in nonfiction and classics.
pool = [b for b in books if b.get("editions")]
rng.shuffle(pool)
fav = {"Sarah J. Maas", "Rebecca Yarros", "Matt Dinniman", "Brynne Weaver", "Rina Kent", "RuNyx", "Fredrik Backman"}
pool.sort(key=lambda b: (b["author"] not in fav, rng.random()))
read_2026 = pool[:64]
earlier = pool[64:130]
to_read = pool[130:150]

month_weights = [3, 4, 14, 6, 5, 7, 11, 5, 4, 6, 5, 3]  # March is the big one


def fmt_title(b):
    if b.get("series_name") and b.get("series_number") is not None:
        n = b["series_number"]
        n = int(n) if float(n).is_integer() else n
        return f'{b["title"]} ({b["series_name"]}, #{n})'
    return b["title"]


def row(b, shelf, date_read, rating):
    ed = b["editions"][0]
    ids = ed["identifiers"]
    isbn13 = ids.get("isbn13", "")
    last, _, first = b["author"].rpartition(" ")
    return {
        "Book Id": ids.get("goodreads_book", str(rng.randint(10**6, 10**8))),
        "Title": fmt_title(b), "Author": b["author"], "Author l-f": f"{first}, {last}".strip(", "),
        "Additional Authors": "", "ISBN": '=""',
        "ISBN13": f'="{isbn13}"' if isbn13 else '=""',
        "My Rating": rating, "Average Rating": round(rng.uniform(3.4, 4.5), 2),
        "Publisher": ed.get("publisher") or "", "Binding": ed.get("format") or "",
        "Number of Pages": ed.get("page_count") or "", "Year Published": ed.get("edition_year") or "",
        "Original Publication Year": b.get("publication_year") or "",
        "Date Read": date_read, "Date Added": "2025/12/20",
        "Bookshelves": SHELF_BY_AUTHOR.get(b["author"], "") if shelf == "read" else "",
        "Bookshelves with positions": "", "Exclusive Shelf": shelf, "My Review": "", "Spoiler": "",
        "Private Notes": "", "Read Count": 1 if shelf == "read" else 0, "Owned Copies": 0,
    }


rows = []
for b in read_2026:
    m = rng.choices(range(1, 13), weights=month_weights)[0]
    d = rng.randint(1, 28)
    rating = rng.choices([0, 2, 3, 4, 5], weights=[1, 1, 3, 6, 6])[0]
    rows.append(row(b, "read", f"2026/{m:02d}/{d:02d}", rating))
for b in earlier:
    rows.append(row(b, "read", f"2025/{rng.randint(1, 12):02d}/{rng.randint(1, 28):02d}", rng.choice([3, 4, 5])))
for b in to_read:
    rows.append(row(b, "to-read", "", 0))

out = root / "sample/sample-goodreads-export.csv"
with out.open("w", encoding="utf-8", newline="") as f:
    w = csv.DictWriter(f, fieldnames=COLUMNS)
    w.writeheader()
    w.writerows(rows)
print(f"{len(rows)} rows ({len(read_2026)} read in 2026) -> {out}")
