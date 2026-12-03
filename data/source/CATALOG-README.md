# 2026 Reading Wrapped book catalog

The starter catalog contains 257 works and 263 editions. It uses bibliographic columns from the newer Goodreads library export and selected Google Books and Open Library records. The export contained 259 rows. Publication years are present for 231 works, and page counts for 260 editions. Three works have evidence-based AI classifications and three editions have Open Library cover URLs. The catalog carries two individually verified SoBrief BookTok inclusions with null ranks. The population targets for Goodreads and BookTok remain outstanding.

## Data format

`books.json` contains one object per work. `books.csv` contains one row per work. Nested objects and arrays in the CSV are JSON cells, and unpopulated scalar cells are blank. Treat this CSV as application input and import titles and identifiers as text. Open Library work IDs belong to works. ISBN-10 is validated and canonicalized to its ISBN-13 equivalent, and ISBN-13, Open Library edition IDs, Google Books volume IDs and Goodreads Book IDs belong to editions. Edition objects carry page count, cover URL, publisher, binding and edition year. A title-only match can resolve a work while the edition stays unknown.

The source entries identify the dataset or URL and the fields it supports. Seed values from the Goodreads export retain that provenance. AI-generated labels live in `classification` with their method, evidence links, model and estimated confidence. A null spice rating means the evidence was insufficient. For it and other classifications, feature logic should exclude unknown values from averages and counts. Rankings are dated observations and carry the source URL and source key. Empty popularity arrays mean there are no imported observations for the title. The catalog includes book identities from the supplied library export. If the membership of that library is private, use a separately authorized seed before publishing the catalog.

## Load into Supabase

1. Apply `schema.sql` in the Supabase SQL editor or as a migration. The tables use row-level security and block direct client-role access. Keep the database connection string on the server.
2. Install dependencies and import the JSON.

```sh
python3 -m pip install -r requirements.txt
python3 catalog.py books.json
```

Set `DATABASE_URL` to the project's server-side Postgres connection string before importing or resolving uploads. The importer runs in a transaction and merges existing records. Bibliographic conflicts should be reviewed at the source.

## Resolve uploads

Call `catalog.resolve_export(csv_text)` from the app's Python server or a background job. It yields one result per input row in order. Use the returned work and edition IDs to read the catalog on the server. Keep reading dates, ratings and other visitor information in the Wrapped session.

The resolver checks PostgreSQL by ISBN and Goodreads Book ID and by normalized title and author. A cache hit returns immediately. A miss uses permitted providers configured on the server and saves verified results. New books can enter the catalog independently of the seed. A provider-confirmed no-match is cached for one day. Temporary provider errors stay retryable. Providers are paced and coordinated across workers through PostgreSQL advisory locks. Treat uploads with many new books as background jobs. Apply your normal upload size and request rate limits to the application endpoint.

- `OPEN_LIBRARY_CONTACT` enables the Open Library Search API for visitor-driven lookup and identifies your application.
- `GOOGLE_BOOKS_API_KEY` enables Google Books. Use a restricted server-side key and configure its quota in Google Cloud.
- `OPENAI_API_KEY` plus `BOOK_CLASSIFIER_MODEL` enable the optional classification request when the bibliographic provider supplies evidence.

The resolver prioritizes a work-level cache hit even if the uploaded edition is unfamiliar. It returns a null edition ID for that result. Use the visitor's copy of the export for any edition attributes they supplied. A cache hit on a sparse seed work also returns immediately. Seed enrichment can be done separately through trusted catalog imports.

## Rebuild and expand

Use an administrator-supplied Goodreads export and ranking snapshots you have permission to reuse. The builder selects book fields and drops the reading dates, rating, reviews, shelves, and notes. Each authorized ranking CSV uses this header.

```csv
title,author,publication_year,source_key,source_url,snapshot_date,rank
```

Use decimal integer ranks when explicitly published, ISO dates for snapshots, and a blank rank for an unranked list. Suggested source keys are `goodreads_popular_2026`, `goodreads_most_read_rolling_year`, and `sobrief_booktok_2026`. A rolling-year snapshot records the publisher's reporting window under its snapshot date. Use the same source key across repeated snapshots for a list.

```sh
python3 build_catalog.py --goodreads "/path/to/authorized-export.csv" \
  --rankings "/path/to/authorized-rankings.csv" --output .
python3 catalog.py books.json
```

The publisher's Goodreads terms restrict collection and reuse of its listings and prohibit automated extraction under the general site license. Obtain a permitted data feed or supplied snapshot for the two Goodreads lists. SoBrief calls its page a 2026 recommendation roundup. Treat individual appearances as recommendations and a bulk feed as a separate access request. Use Open Library's published dumps for bulk bibliographic enrichment. Keep Google Books lookup within your registered application's quota.

Data references

- [Goodreads 2026 popular books](https://www.goodreads.com/book/legacy_popular_by_date/2026)
- [Goodreads rolling-year most read](https://www.goodreads.com/book/most_read?category=all&country=all&duration=y)
- [Goodreads terms](https://www.goodreads.com/about/terms)
- [SoBrief BookTok books](https://sobrief.com/booktok-books)
- [SoBrief terms](https://sobrief.com/terms)
- [Open Library API guidelines and bulk access](https://openlibrary.org/developers/api)
- [Google Books API](https://developers.google.com/books/docs/v1/using)
