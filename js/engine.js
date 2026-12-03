/* Reader Receipts engine: parse a Goodreads export, compute the year's stats, pick a personality, recommend books.
   Everything runs in the browser. Nothing is uploaded. */
(function () {
  "use strict";

  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const SERIES_RE = /\s*\(([^()]+?),?\s*#(\d+(?:\.\d+)?)\)\s*$/;
  const norm = (s) => (s || "").normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const squash = (s) => (s || "").replace(/\s+/g, " ").trim();
  const stripSeries = (t) => t.replace(SERIES_RE, "");
  const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

  /* ---------- CSV ---------- */
  function parseCSV(text) {
    text = text.replace(/^﻿/, "");
    const rows = [];
    let row = [], cur = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cur); cur = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cur); cur = "";
        if (row.length > 1 || row[0] !== "") rows.push(row);
        row = [];
      } else cur += c;
    }
    if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
    if (!rows.length) return [];
    const head = rows.shift().map((h) => h.trim());
    return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? "").trim()])));
  }

  function parseDate(s) {
    if (!s) return null;
    let m = s.match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/);
    if (m) return { y: +m[1], m: +m[2], d: +m[3] };
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (m) return { y: +m[3], m: +m[1], d: +m[2] };
    return null;
  }
  const digits = (s) => (s || "").replace(/[^0-9Xx]/g, "");
  const posInt = (s) => { const n = parseInt(s, 10); return n > 0 ? n : null; };

  /* ---------- catalog + tags ---------- */
  const CAT = window.CATALOG || [];
  const TAGS = window.TAGS || { authors: {}, titles: [], extras: [] };
  const byKey = new Map(), byGid = new Map(), byIsbn = new Map();
  CAT.forEach((c) => {
    byKey.set(norm(stripSeries(c.t)) + "|" + norm(c.a), c);
    (c.g || []).forEach((g) => byGid.set(g, c));
    if (c.i) byIsbn.set(c.i, c);
  });
  const authorTags = new Map(Object.entries(TAGS.authors).map(([n, v]) => [norm(n), v]));
  const titleTags = TAGS.titles.map((t) => ({ ...t, ak: norm(t.a) }));

  const GENRE_LABELS = ["Romantasy", "Fantasy", "Epic Fantasy", "Urban Fantasy", "Dark Fantasy", "Cozy Fantasy", "Comic Fantasy", "YA Fantasy", "Myth Retelling", "Magical Realism",
    "Dark Romance", "Mafia Romance", "Contemporary Romance", "Small-Town Romance", "Sports Romance", "Romcom", "Historical Romance", "Paranormal Romance", "MM Romance", "Romantic Suspense",
    "Thriller", "Psychological Thriller", "Domestic Thriller", "Legal Thriller", "Crime", "Police Procedural", "Mystery", "Cozy Mystery", "Horror", "Gothic", "True Crime",
    "Sci-Fi", "Hard Sci-Fi", "Space Opera", "Cyberpunk", "Dystopian", "Post-Apocalyptic", "LitRPG",
    "Historical Fiction", "WWII Fiction", "Medieval Fiction", "Ancient World", "Regency & Victorian", "American Historical",
    "Literary Fiction", "Contemporary Fiction", "Women's Fiction", "Classics", "YA Contemporary", "Middle Grade", "Short Stories", "Graphic Novel", "Poetry",
    "Memoir", "Biography", "Humor", "Self-Help", "Psychology", "Business", "Economics", "Spirituality", "History", "Politics", "Science", "Essays", "Travel", "Nonfiction"];
  const labelByLower = new Map(GENRE_LABELS.map((g) => [g.toLowerCase(), g]));
  const GENRE_ALIASES = { "science fiction": "Sci-Fi", romance: "Contemporary Romance", "young adult": "YA Contemporary", ya: "YA Contemporary", "science fiction & fantasy": "Sci-Fi" };
  const resolveGenre = (g) => { const k = (g || "").toLowerCase().trim(); return labelByLower.get(k) || GENRE_ALIASES[k] || null; };
  // Ordered, most specific first. Matched against normalized shelf names (letters and digits only).
  const SHELF_GENRES = [
    [/romantasy|fantasyromance/, "Romantasy"], [/darkromance|darkromcom/, "Dark Romance"], [/mafia/, "Mafia Romance"], [/whychoose|reverseharem/, "Romantasy"],
    [/sportsromance|hockey|baseballromance|footballromance/, "Sports Romance"], [/smalltown/, "Small-Town Romance"], [/historicalromance/, "Historical Romance"],
    [/paranormalromance|shifter|vampire/, "Paranormal Romance"], [/mmromance|gayromance|queerromance|^mm$|lgbt/, "MM Romance"], [/romanticsuspense/, "Romantic Suspense"],
    [/romcom|romanticcomedy/, "Romcom"], [/romance|chicklit/, "Contemporary Romance"],
    [/cozyfantasy/, "Cozy Fantasy"], [/epicfantasy|highfantasy/, "Epic Fantasy"], [/urbanfantasy/, "Urban Fantasy"], [/darkfantasy|grimdark/, "Dark Fantasy"],
    [/yafantasy|youngadultfantasy/, "YA Fantasy"], [/mythretelling|mythology|retelling/, "Myth Retelling"], [/magicalrealism/, "Magical Realism"], [/fantasy/, "Fantasy"],
    [/spaceopera/, "Space Opera"], [/cyberpunk/, "Cyberpunk"], [/postapocalyptic|apocalyptic/, "Post-Apocalyptic"], [/dystopi/, "Dystopian"],
    [/litrpg|progressionfantasy|gamelit/, "LitRPG"], [/hardscifi|hardsciencefiction/, "Hard Sci-Fi"], [/scifi|sciencefiction/, "Sci-Fi"],
    [/psychologicalthriller/, "Psychological Thriller"], [/domesticthriller|domesticsuspense/, "Domestic Thriller"], [/legalthriller/, "Legal Thriller"],
    [/cozymystery/, "Cozy Mystery"], [/policeprocedural|detective/, "Police Procedural"], [/truecrime/, "True Crime"], [/crime|noir/, "Crime"],
    [/thriller|suspense/, "Thriller"], [/mystery/, "Mystery"], [/horror/, "Horror"], [/gothic/, "Gothic"],
    [/wwii|worldwarii|ww2/, "WWII Fiction"], [/medieval/, "Medieval Fiction"], [/ancient|greekromanhist/, "Ancient World"], [/victorian|regency/, "Regency & Victorian"],
    [/americanhistor|civilwar/, "American Historical"], [/historicalfiction|^historical$/, "Historical Fiction"],
    [/classic/, "Classics"], [/middlegrade/, "Middle Grade"], [/youngadult|^ya$|yaromance/, "YA Contemporary"], [/graphicnovel|comics|manga/, "Graphic Novel"],
    [/poetry/, "Poetry"], [/shortstor/, "Short Stories"], [/memoir|autobiograph/, "Memoir"], [/biograph/, "Biography"],
    [/selfhelp|personaldevelopment|productivity/, "Self-Help"], [/psychology|mentalhealth/, "Psychology"], [/business|leadership|entrepreneur/, "Business"],
    [/economics|finance|investing|^money$/, "Economics"], [/politic/, "Politics"], [/spiritual|religion|theology/, "Spirituality"], [/^history$|worldhistory/, "History"],
    [/science|nature|physics|biology/, "Science"], [/essay/, "Essays"], [/travel/, "Travel"], [/humor|humour|comedy/, "Humor"], [/nonfiction/, "Nonfiction"],
    [/womensfiction/, "Women's Fiction"], [/literary/, "Literary Fiction"], [/contemporary|^fiction$/, "Contemporary Fiction"],
  ];
  const TROPE_VOCAB = ["enemies to lovers", "rivals to lovers", "slow burn", "friends to lovers", "second chance", "fake dating", "forced proximity", "only one bed", "grumpy / sunshine", "opposites attract",
    "forbidden love", "love triangle", "fated mates", "soulmates", "marriage of convenience", "arranged marriage", "age gap", "brother's best friend", "workplace romance", "academic rivals", "sports romance",
    "hockey", "small town", "billionaire", "single dad", "bodyguard", "royalty", "rockstar", "mafia", "touch her and die", "morally grey love interest", "obsessive hero", "villain romance", "captive romance",
    "reverse harem", "he falls first", "secret identity", "mistaken identity", "road trip", "holiday romance", "chosen one", "reluctant hero", "quest", "prophecy", "magic school", "dark academia",
    "portal fantasy", "political intrigue", "heist", "dragons", "fae courts", "vampires", "witches", "shifters", "myth retelling", "dark bargain", "gods and monsters", "reincarnation", "time loop",
    "time travel", "sentient ai", "space crew", "first contact", "survival", "post-apocalypse", "death games", "dystopia", "rebellion", "found family", "unlikely allies", "amnesia", "immortality",
    "dual timeline", "unreliable narrator", "twist ending", "locked room", "whodunit", "serial killer", "cold case", "gaslighting", "revenge", "redemption arc", "coming of age", "grief",
    "trauma healing", "war", "family secrets", "sisters", "class divide", "cozy vibes", "dark humor", "satire", "stalker", "haunted house", "isolation", "assassin", "conspiracy", "doppelganger"];
  const TROPE_ALIASES = { grumpysunshine: "grumpy / sunshine", grumpyxsunshine: "grumpy / sunshine", morallygrey: "morally grey love interest", morallygray: "morally grey love interest", forbidden: "forbidden love",
    enemiestolovers: "enemies to lovers", friendstolovers: "friends to lovers", rivalstolovers: "rivals to lovers", fakerelationship: "fake dating", onebed: "only one bed", mates: "fated mates", whychoose: "reverse harem",
    cozy: "cozy vibes", darkacademia: "dark academia", timetravel: "time travel", timeloop: "time loop", mmc: "morally grey love interest" };
  const tropeNorm = new Map(TROPE_VOCAB.map((t) => [norm(t), t]));
  Object.entries(TROPE_ALIASES).forEach(([k, v]) => tropeNorm.set(k, v));

  function shelfTropes(shelves) {
    const out = new Set();
    shelves.forEach((s) => {
      const k = norm(s);
      for (const [alias, trope] of tropeNorm) if (k === alias || (alias.length > 6 && k.includes(alias))) out.add(trope);
    });
    return out;
  }
  function shelfGenre(shelves) {
    const ks = shelves.map(norm);
    for (const [re, g] of SHELF_GENRES) if (ks.some((k) => re.test(k))) return g;
    return null;
  }

  /* ---------- books ---------- */
  function buildBooks(rows) {
    return rows.map((r) => {
      const title = squash(r["Title"]);
      const series = title.match(SERIES_RE);
      const b = {
        id: r["Book Id"] || "", title, titleClean: squash(stripSeries(title)), author: squash(r["Author"]),
        isbn: digits(r["ISBN13"]).length === 13 ? digits(r["ISBN13"]) : digits(r["ISBN"]),
        rating: posInt(r["My Rating"]) || 0, avgRating: parseFloat(r["Average Rating"]) || null,
        pages: posInt(r["Number of Pages"]), pubYear: posInt(r["Original Publication Year"]) || posInt(r["Year Published"]),
        binding: r["Binding"] || "", read: parseDate(r["Date Read"]),
        shelf: (r["Exclusive Shelf"] || "").toLowerCase(),
        shelves: (r["Bookshelves"] || "").split(",").map((s) => s.trim()).filter(Boolean),
        series: series ? squash(series[1]) : null, seriesNum: series ? parseFloat(series[2]) : null,
      };
      return enrich(b);
    }).filter((b) => b.title && b.author);
  }

  function enrich(b) {
    const cat = byGid.get(b.id) || (b.isbn && byIsbn.get(b.isbn)) || byKey.get(norm(b.titleClean) + "|" + norm(b.author)) || null;
    b.inCatalog = !!cat;
    if (cat) {
      if (!b.series && cat.s) { b.series = cat.s; b.seriesNum = cat.n ?? null; }
      if (!b.pages && cat.p) b.pages = cat.p;
      if (!b.isbn && cat.i) b.isbn = cat.i;
      if (!b.pubYear && cat.y) b.pubYear = cat.y;
    }
    const ak = norm(b.author);
    let genre = null, tropes = new Set();
    const ed = authorTags.get(ak);
    const ovr = titleTags.find((t) => t.ak === ak && t.re.test(b.titleClean));
    if (ovr) { genre = ovr.g; ovr.t.split("|").filter(Boolean).forEach((t) => tropes.add(t)); }
    else if (ed) { genre = ed[0]; ed[1].split("|").filter(Boolean).forEach((t) => tropes.add(t)); }
    const cls = cat && cat.c;
    if (cls) {
      const g = (cls.primary_genre || "").toLowerCase();
      if (!genre && g) genre = resolveGenre(cls.primary_genre) || cls.primary_genre;
      (cls.tropes || []).forEach((t) => tropes.add(t));
    }
    const sg = shelfGenre(b.shelves);
    if (!genre && sg) genre = sg;
    shelfTropes(b.shelves).forEach((t) => tropes.add(t));
    b.genre = genre ? resolveGenre(genre) || genre : null;
    b.tropes = [...tropes];
    b.key = norm(b.titleClean) + "|" + norm(b.author);
    return b;
  }

  function pickYear(books, wanted) {
    const counts = {};
    books.forEach((b) => { if (b.shelf === "read" && b.read) counts[b.read.y] = (counts[b.read.y] || 0) + 1; });
    if (counts[wanted]) return { year: wanted, fallback: false, counts };
    const best = Object.entries(counts).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0];
    return { year: best ? +best[0] : wanted, fallback: !!best, counts };
  }

  /* ---------- stats ---------- */
  const tally = (items) => {
    const m = new Map();
    items.forEach((i) => m.set(i, (m.get(i) || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
  };

  function compute(all, year) {
    const read = all.filter((b) => b.shelf === "read" && b.read && b.read.y === year)
      .sort((a, b) => a.read.m - b.read.m || a.read.d - b.read.d);
    const undated = all.filter((b) => b.shelf === "read" && !b.read).length;
    const n = read.length;
    const s = { year, n, undated, read, all };
    if (!n) return s;

    // pages
    const withPages = read.filter((b) => b.pages);
    s.pagesKnown = withPages.length;
    s.pagesTotal = withPages.reduce((a, b) => a + b.pages, 0);
    s.pagesAvg = withPages.length ? Math.round(s.pagesTotal / withPages.length) : null;
    s.longest = withPages.slice().sort((a, b) => b.pages - a.pages)[0] || null;
    s.shortest = withPages.slice().sort((a, b) => a.pages - b.pages)[0] || null;
    s.hours = Math.round((s.pagesTotal * 1.2) / 60); // ~250 wpm, ~300 words a page

    // months
    s.perMonth = Array.from({ length: 12 }, (_, i) => read.filter((b) => b.read.m === i + 1));
    const counts = s.perMonth.map((l) => l.length);
    s.maxMonth = Math.max(...counts);
    s.topMonth = counts.indexOf(s.maxMonth);
    s.topMonthBooks = s.perMonth[s.topMonth];
    s.topMonthPages = s.topMonthBooks.reduce((a, b) => a + (b.pages || 0), 0);
    s.tiedMonths = counts.map((c, i) => (c === s.maxMonth ? i : -1)).filter((i) => i >= 0);
    s.emptyMonths = counts.map((c, i) => (c === 0 ? i : -1)).filter((i) => i >= 0);
    s.monthCounts = counts;

    // ratings
    const rated = read.filter((b) => b.rating);
    s.rated = rated.length;
    s.ratingAvg = avg(rated.map((b) => b.rating));
    s.ratingDist = [1, 2, 3, 4, 5].map((r) => rated.filter((b) => b.rating === r).length);
    s.fives = rated.filter((b) => b.rating === 5).sort((a, b) => (b.pages || 0) - (a.pages || 0));
    const both = rated.filter((b) => b.avgRating);
    s.crowdKnown = both.length;
    s.crowdAvg = avg(both.map((b) => b.avgRating));
    const gap = both.map((b) => ({ b, d: b.rating - b.avgRating })).sort((a, b) => Math.abs(b.d) - Math.abs(a.d))[0];
    s.hotTake = gap && Math.abs(gap.d) >= 0.9 ? gap : null;
    s.lowest = rated.length ? rated.slice().sort((a, b) => a.rating - b.rating || (b.avgRating || 0) - (a.avgRating || 0))[0] : null;

    // authors
    const authors = tally(read.map((b) => b.author));
    s.authorsDistinct = authors.length;
    s.authors = authors.map(([name, c]) => ({ name, count: c, books: read.filter((b) => b.author === name) }));
    s.topAuthor = s.authors[0];
    s.authorsTied = s.authors.filter((a) => a.count === s.topAuthor.count).length;

    // series
    const inSeries = read.filter((b) => b.series);
    s.seriesShare = pct(inSeries.length, n);
    s.series = tally(inSeries.map((b) => b.series)).map(([name, c]) => ({
      name, count: c, books: inSeries.filter((b) => b.series === name).sort((a, b) => (a.seriesNum || 0) - (b.seriesNum || 0)),
    }));
    s.topSeries = s.series[0] || null;

    // genres + tropes
    const genres = tally(read.map((b) => b.genre).filter(Boolean));
    s.genres = genres.map(([name, c]) => ({ name, count: c, share: pct(c, n) }));
    s.genreKnown = read.filter((b) => b.genre).length;
    s.topGenre = s.genres[0] || null;
    const tropes = tally(read.flatMap((b) => b.tropes));
    s.tropes = tropes.map(([name, c]) => ({ name, count: c, books: read.filter((b) => b.tropes.includes(name)) }));
    s.tropeBooks = read.filter((b) => b.tropes.length).length;

    // age
    const dated = read.filter((b) => b.pubYear && b.pubYear <= year + 1);
    s.oldest = dated.slice().sort((a, b) => a.pubYear - b.pubYear)[0] || null;
    s.newest = dated.slice().sort((a, b) => b.pubYear - a.pubYear)[0] || null;
    s.datedCount = dated.length;
    s.fresh = dated.filter((b) => b.pubYear >= year - 1).length;

    s.audioShare = read.filter((b) => /audio/i.test(b.binding)).length / n;
    s.kindleShare = read.filter((b) => /kindle|ebook/i.test(b.binding)).length / n;
    s.topAuthorShare = s.topAuthor.count / n;
    s.freshShare = s.datedCount ? s.fresh / s.datedCount : 0;
    s.oldShare = s.datedCount ? dated.filter((b) => b.pubYear < year - 30).length / s.datedCount : 0;
    s.fiveShare = s.rated ? s.fives.length / s.rated : 0;
    s.personality = personality(s);
    return s;
  }

  /* ---------- personality ---------- */
  const GENRE_FAMILIES = {
    romantasy: ["Romantasy", "Fantasy", "Epic Fantasy", "Dark Fantasy", "YA Fantasy", "Urban Fantasy", "Comic Fantasy", "Myth Retelling", "Magical Realism"],
    cozy: ["Cozy Fantasy", "Cozy Mystery"], dark: ["Dark Romance", "Mafia Romance"], sports: ["Sports Romance"],
    rom: ["Contemporary Romance", "Romcom", "Small-Town Romance", "Historical Romance", "Paranormal Romance", "MM Romance", "Romantic Suspense"],
    thrill: ["Thriller", "Psychological Thriller", "Domestic Thriller", "Legal Thriller", "Crime", "Police Procedural", "Mystery"],
    horror: ["Horror", "Gothic"], truecrime: ["True Crime"], scifi: ["Sci-Fi", "Hard Sci-Fi", "Space Opera", "Cyberpunk", "LitRPG"], dystopia: ["Dystopian", "Post-Apocalyptic"],
    hist: ["Historical Fiction", "WWII Fiction", "Medieval Fiction", "Ancient World", "Regency & Victorian", "American Historical"],
    lit: ["Literary Fiction", "Contemporary Fiction", "Women's Fiction", "Short Stories"], classics: ["Classics"], ya: ["YA Contemporary", "Middle Grade"],
    memoir: ["Memoir", "Biography"], selfhelp: ["Self-Help", "Psychology", "Business", "Economics", "Spirituality"], nonfic: ["Nonfiction", "History", "Politics", "Science", "Essays", "Travel"],
    humor: ["Humor"], visual: ["Graphic Novel", "Poetry"],
  };
  const familyOf = (g) => Object.keys(GENRE_FAMILIES).find((k) => GENRE_FAMILIES[k].includes(g)) || g;
  const famShare = (s, ...keys) => s.genres.filter((g) => keys.some((k) => GENRE_FAMILIES[k].includes(g.name))).reduce((a, g) => a + g.count, 0) / s.n;
  const tropeShare = (s, ...names) => s.read.filter((b) => b.tropes.some((t) => names.includes(t))).length / s.n;
  const gate = (ok, v) => (ok ? v : 0);

  const ARCHETYPES = [
    { name: "The Romantasy Arsonist", line: "You didn't read fantasy. You read it with a lighter. Every book has a dragon, a rival, and at least one dramatic brooding stare.", tag: "Fae-adjacent", score: (s) => famShare(s, "romantasy") * 1.6 },
    { name: "The Dark Romance Menace", line: "Red flags? You call those bookmarks. Your TBR has a content-warning section and you've read it all, twice.", tag: "Red-flag collector", score: (s) => famShare(s, "dark") * 1.7 },
    { name: "The Meet-Cute Menace", line: "You want banter, a forced proximity situation, and a grand gesture in the rain. You'd like it to be 4 a.m. when it lands.", tag: "Banter enthusiast", score: (s) => famShare(s, "rom") * 1.5 },
    { name: "The Hockey Husband Hunter", line: "Pucks, rivals, a locker-room secret. You've read more about ice time than any human needs and you'd do it again tomorrow.", tag: "Penalty box regular", score: (s) => famShare(s, "sports") * 2 + tropeShare(s, "hockey", "sports romance") * 1.2 },
    { name: "The Plot-Twist Detective", line: "You read the last chapter in your head first. You've also been lied to by every narrator this year and you're loving it.", tag: "Trusts no one", score: (s) => famShare(s, "thrill") * 1.5 },
    { name: "The Lights-On Sleeper", line: "Haunted houses, creepy dolls, one extremely bad basement. You read horror and then insist you slept fine.", tag: "Checks the closet", score: (s) => famShare(s, "horror") * 2.1 },
    { name: "The True Crime Insomniac", line: "It's 2 a.m. and you know three ways a cold case could have been solved. Your search history is a red flag. Your sleep schedule is worse.", tag: "Podcast-brained", score: (s) => famShare(s, "truecrime") * 2.3 },
    { name: "The Sci-Fi Overthinker", line: "You read about space, survival and one deeply sarcastic AI, and now you have opinions about the future.", tag: "Orbit-adjacent", score: (s) => famShare(s, "scifi") * 1.5 },
    { name: "The Dystopian Doomsday Prepper", line: "You've read how it ends for everybody. You have a go-bag plan and a favorite oppressive regime.", tag: "Katniss-core", score: (s) => famShare(s, "dystopia") * 1.8 + tropeShare(s, "dystopia", "rebellion") * 0.6 },
    { name: "The Historical Heartbreaker", line: "You want your heartbreak with a date stamp. Wars, sisters, secrets in an attic. You cried on the train. Again.", tag: "Period-piece tears", score: (s) => famShare(s, "hist") * 1.6 },
    { name: "The Quietly Devastated", line: "Literary, contemporary, a little bleak. You like your feelings with footnotes and you don't believe in happy endings. Mostly.", tag: "Sad and fine", score: (s) => famShare(s, "lit") * 1.3 },
    { name: "The Voluntary Syllabus", line: "Gatsby, Salinger, Steinbeck. You skimmed them in English class. Now you're reading every page, on purpose, and nobody is grading you.", tag: "Assigned reading, no assignment", score: (s) => famShare(s, "classics") * 2.1 },
    { name: "The Forever Teenager", line: "YA, big feelings, a love triangle you will defend in court. You are not too old. You are exactly the right age.", tag: "Locker-note energy", score: (s) => famShare(s, "ya") * 1.7 },
    { name: "The Memoir Voyeur", line: "You want the real story from the person who lived it, preferably with a scandal. Other people's lives are your favorite genre.", tag: "Nosy, lovingly", score: (s) => famShare(s, "memoir") * 1.9 },
    { name: "The Self-Help Overachiever", line: "You read about habits, focus and feelings, and then you read about being less hard on yourself. It's a loop. It's working.", tag: "Highlighter in hand", score: (s) => famShare(s, "selfhelp") * 1.6 },
    { name: "The Brain Gym Bookworm", line: "History, science, hard facts. You read to level up and you will absolutely bring it up at dinner.", tag: "Well, actually", score: (s) => famShare(s, "nonfic") * 1.5 },
    { name: "The Bedside Comedian", line: "Funny women, funny essays, one cringe memoir. You read to laugh, and you'll read the best line aloud to whoever's near.", tag: "Reads out loud", score: (s) => famShare(s, "humor") * 2.1 },
    { name: "The Cozy Hermit", line: "Found family, soft magic, a cat in the corner of the page. You read to feel safe and you're not sorry.", tag: "Blanket burrito", score: (s) => famShare(s, "cozy") * 1.9 + tropeShare(s, "cozy vibes") * 0.8 },
    { name: "The Panel & Poem Person", line: "Graphic novels and poetry. Fewer words, more feeling. You're not reading less, you're reading it harder.", tag: "White-space fan", score: (s) => famShare(s, "visual") * 2.1 },
    { name: "The Series Completionist", line: "Book one is a commitment. You don't leave a cliffhanger unresolved, and you will be buying book four at midnight.", tag: "Cliffhanger survivor", score: (s) => (s.seriesShare / 100) * 1.1 + (s.topSeries && s.topSeries.count >= 4 ? 0.25 : 0) },
    { name: "The One-Author Loyalist", line: "You found your person and you stayed. Same name on the spine, over and over. It's not a rut, it's a relationship.", tag: "Ride or die", score: (s) => gate(s.n >= 6 && s.topAuthorShare >= 0.3, s.topAuthorShare * 2.2) },
    { name: "The Doorstopper Dragon", line: "You looked at 600 pages and said 'cute'. Your tote bag has a chiropractor.", tag: "Heavy lifter", score: (s) => (s.pagesAvg ? Math.max(0, (s.pagesAvg - 330) / 250) : 0) },
    { name: "The Novella Speedrunner", line: "Short books, fast finishes, a very full Goodreads shelf. You've never met a 200-pager you didn't finish in one sitting.", tag: "One-sitting finisher", score: (s) => gate(s.n >= 15 && s.pagesAvg && s.pagesAvg < 270, 0.7 + (270 - s.pagesAvg) / 250) },
    { name: "The Binge Goblin", line: "You vanish for a month and reappear with a stack of finished books and no explanation. We respect the chaos.", tag: "Feral in one month", score: (s) => gate(s.n >= 8 && s.maxMonth / s.n > 0.28, (s.maxMonth / s.n) * 1.4) },
    { name: "The Release-Day Raider", line: "If it came out this week, you've read it. You're the person everyone asks 'is it good?' before it's even trending.", tag: "ARC energy", score: (s) => gate(s.datedCount >= 5 && s.freshShare >= 0.6, s.freshShare * 1.1) },
    { name: "The Backlist Archaeologist", line: "You dig up the old ones. Decades-old books, dusty spines, no regard for trends. Your taste is timeless or just stubborn.", tag: "Used-bookstore royalty", score: (s) => gate(s.datedCount >= 5 && s.oldShare >= 0.25, s.oldShare * 1.8) },
    { name: "The Audiobook Wanderer", line: "Your books have narrators and your commute has a plot. You finished a book while folding laundry and called it multitasking.", tag: "Earbuds in", score: (s) => gate(s.audioShare >= 0.35, s.audioShare * 1.6) },
    { name: "The 2 A.M. Kindle Goblin", line: "Screen dimmed, one more chapter, the sun's up. Your e-reader has seen things.", tag: "Backlight casualty", score: (s) => gate(s.kindleShare >= 0.7, (s.kindleShare - 0.4) * 1.6) },
    { name: "The Five-Star Fairy", line: "Half of what you read gets five stars. Either your taste is perfect or you're easy to please. Both can be true.", tag: "Stars for everyone", score: (s) => gate(s.rated >= 8 && s.fiveShare >= 0.45, s.fiveShare * 1.4) },
    { name: "The One-Star Poet", line: "Stars are earned and you don't hand them out. Your reviews are shorter than the book and meaner.", tag: "Tough crowd", score: (s) => gate(s.rated >= 8 && s.ratingAvg <= 3.3, (3.7 - s.ratingAvg) * 0.9) },
    { name: "The Enemies-to-Lovers Loyalist", line: "If they don't hate each other for 300 pages first, you're not interested. Hostility is your love language.", tag: "Hate-to-love pipeline", score: (s) => gate(tropeShare(s, "enemies to lovers", "rivals to lovers") >= 0.25, tropeShare(s, "enemies to lovers", "rivals to lovers") * 1.7) },
    { name: "The Found Family Softie", line: "A ragtag crew who'd die for each other. You'll pretend it doesn't get you every time. It gets you every time.", tag: "Chosen family", score: (s) => gate(tropeShare(s, "found family") >= 0.25, tropeShare(s, "found family") * 1.6) },
    { name: "The Twist Chaser", line: "You trust no narrator and you've been wrong about the killer exactly once. You want the floor to disappear on page 280.", tag: "Plot-twist pilled", score: (s) => gate(tropeShare(s, "twist ending", "unreliable narrator") >= 0.25, tropeShare(s, "twist ending", "unreliable narrator") * 1.7) },
    { name: "The Slow Burn Masochist", line: "Hundreds of pages of almost. You live for the single touched hand and you'd be furious if they kissed before chapter 40.", tag: "Pining professional", score: (s) => gate(tropeShare(s, "slow burn") >= 0.25, tropeShare(s, "slow burn") * 1.7) },
    { name: "The Slow & Steady Reader", line: "A few books, chosen carefully, savored properly. You read like you're tasting wine. We respect it.", tag: "Quality over quantity", score: (s) => gate(s.n <= 8, 0.4) },
    { name: "The Genre Gremlin", line: "A thriller, then a cozy fantasy, then economics. Your algorithm has given up and your reading list is a personality test.", tag: "Unclassifiable", score: (s) => (s.genres.length >= 7 && s.topGenre.share < 25 ? 0.9 : s.genres.length >= 5 ? 0.45 : 0) },
  ];
  function personality(s) {
    const scored = ARCHETYPES.map((a) => ({ a, v: a.score(s) })).sort((x, y) => y.v - x.v);
    const top = scored[0].v > 0.12 ? scored[0].a : ARCHETYPES.find((a) => a.name === "The Genre Gremlin");
    let mod = null;
    if (s.rated >= 5 && s.ratingAvg >= 4.35) mod = "Rates everything 4+. Soft heart, loose standards.";
    else if (s.rated >= 5 && s.ratingAvg <= 3.3) mod = "Rates like a book critic. Authors are nervous.";
    const second = scored.find((x) => x.a !== top && x.v > 0.3);
    return { ...top, modifier: mod, runnerUp: second ? second.a.name : null };
  }

  /* ---------- recommendations ---------- */
  function recommend(s, count = 5) {
    const yearNow = Math.max(s.year, new Date().getFullYear());
    const owned = new Set(), ownedIds = new Set(), tbr = new Set();
    s.all.forEach((b) => {
      if (b.shelf === "to-read") tbr.add(b.key);
      else { owned.add(b.key); if (b.id) ownedIds.add(b.id); if (b.isbn) ownedIds.add(b.isbn); }
    });
    // taste profile from the year, rating-weighted
    const w = (b) => (b.rating >= 4 ? 1 + (b.rating - 3) * 0.5 : b.rating === 3 ? 0.4 : b.rating ? -0.3 : 0.7);
    const gW = new Map(), tW = new Map(), aW = new Map(), serMax = new Map();
    let gTot = 0, tTot = 0;
    s.read.forEach((b) => {
      const x = w(b);
      if (b.genre) { gW.set(b.genre, (gW.get(b.genre) || 0) + x); gTot += Math.max(x, 0); }
      b.tropes.forEach((t) => { tW.set(t, (tW.get(t) || 0) + x); tTot += Math.max(x, 0); });
      const a = norm(b.author);
      aW.set(a, (aW.get(a) || 0) + x);
      if (b.series) serMax.set(norm(b.series), Math.max(serMax.get(norm(b.series)) || 0, b.seriesNum || 1));
    });
    const authorStats = new Map(s.authors.map((a) => [norm(a.name), a]));
    const topGenres = s.genres.slice(0, 2).map((g) => g.name);
    const topFamilies = topGenres.map(familyOf);

    const pool = [
      ...CAT.map((c) => ({ title: stripSeries(c.t), author: c.a, genre: null, tropes: [], series: c.s || null, num: c.n ?? null, pages: c.p || null, year: c.y || null, isbn: c.i || null, id: (c.g || [])[0] || "", cat: c })),
      ...TAGS.extras.map((x) => ({ title: x.t, author: x.a, genre: x.g, tropes: x.tr, series: null, num: null, pages: x.p, year: x.y, isbn: null, id: "", cat: null })),
    ].map((c) => {
      const tagged = enrich({ id: c.id, title: c.title, titleClean: c.title, author: c.author, isbn: c.isbn || "", shelves: [], series: c.series, seriesNum: c.num, pages: c.pages, pubYear: c.year });
      if (c.genre) tagged.genre = c.genre;
      if (c.tropes.length) tagged.tropes = [...new Set([...tagged.tropes, ...c.tropes])];
      return tagged;
    }).filter((c) => !owned.has(c.key) && !(c.id && ownedIds.has(c.id)) && !(c.isbn && ownedIds.has(c.isbn)) && (!c.pubYear || c.pubYear <= yearNow));

    const seen = new Set();
    const scored = [];
    pool.forEach((c) => {
      if (seen.has(c.key)) return; seen.add(c.key);
      const sk = c.series ? norm(c.series) : null;
      let cont = false;
      if (sk && c.seriesNum) {
        const have = serMax.get(sk);
        if (have && c.seriesNum === Math.floor(have) + 1) cont = true;
        else if (c.seriesNum > 1 && !(have && c.seriesNum <= have + 1)) return; // never suggest book 4 before book 1
        else if (have && c.seriesNum <= have) return;
      }
      const gShare = gTot && c.genre ? (gW.get(c.genre) || 0) / gTot : 0;
      const hits = c.tropes.filter((t) => (tW.get(t) || 0) > 0).sort((a, b) => tW.get(b) - tW.get(a));
      const tScore = tTot ? hits.reduce((a, t) => a + tW.get(t) / tTot, 0) : 0;
      const aff = authorStats.get(norm(c.author));
      const aScore = Math.max(aW.get(norm(c.author)) || 0, 0);
      let score = gShare * 6 + tScore * 7 + Math.min(aScore, 4) * 0.8 + (cont ? 2.6 : 0) + (tbr.has(c.key) ? 1.4 : 0);
      if (c.genre && !gShare) score -= 0.15;
      scored.push({ c, score, hits, cont, aff, tbr: tbr.has(c.key), gShare });
    });
    scored.sort((a, b) => b.score - a.score || a.c.title.localeCompare(b.c.title));

    const picks = [], usedAuthors = new Map(), usedSeries = new Set(), usedGenre = new Map();
    const take = (cand, kind) => {
      picks.push({ ...cand, kind });
      usedAuthors.set(norm(cand.c.author), (usedAuthors.get(norm(cand.c.author)) || 0) + 1);
      if (cand.c.series) usedSeries.add(norm(cand.c.series));
      if (cand.c.genre) usedGenre.set(cand.c.genre, (usedGenre.get(cand.c.genre) || 0) + 1);
    };
    const seriesPicks = () => picks.filter((p) => p.kind === "series").length;
    const ok = (x) => !picks.some((p) => p.c.key === x.c.key) && (usedAuthors.get(norm(x.c.author)) || 0) < 1 && !(x.c.series && usedSeries.has(norm(x.c.series))) && !(x.cont && seriesPicks() >= 2);
    const adj = (x) => x.score * Math.pow(0.82, usedGenre.get(x.c.genre) || 0);

    // wildcard first so it is guaranteed a slot: best-fit book outside the reader's top two genres
    const wild = scored.filter((x) => x.c.genre && !topFamilies.includes(familyOf(x.c.genre)) && x.score > 0).sort((a, b) => b.hits.length - a.hits.length || b.score - a.score)[0];
    while (picks.length < count - (wild ? 1 : 0)) {
      const next = scored.filter(ok).sort((a, b) => adj(b) - adj(a))[0];
      if (!next) break;
      take(next, next.cont ? "series" : next.tbr ? "tbr" : next.aff ? "author" : "fit");
    }
    if (wild && (picks.some((p) => p.c.key === wild.c.key) || !ok(wild))) {
      const alt = scored.filter((x) => ok(x) && x.c.genre && !topFamilies.includes(familyOf(x.c.genre)))[0] || scored.filter(ok)[0];
      if (alt) take(alt, "wildcard");
    } else if (wild) take(wild, "wildcard");
    while (picks.length < count) { const next = scored.filter(ok)[0]; if (!next) break; take(next, "fit"); }

    return picks.map((p) => ({ ...p, reason: reasonFor(p, s, topGenres) }));
  }

  const FAM_LINES = {
    romantasy: ["A world to get lost in, and someone to root for. Your kind of escape.", "Big stakes, bigger feelings. It fits right next to what you loved this year.", "Same kind of magic you keep reaching for, with a new cast to obsess over."],
    cozy: ["Low stakes, warm drinks, zero dread. A good book to exhale with.", "Gentle and charming, like the best of your cozy reads."],
    dark: ["Morally gray and unapologetic. You know what you're signing up for.", "Fits your taste for dangerous people and bad ideas."],
    sports: ["More rivals, more locker rooms, more tension on the ice. Obviously.", "Right in your wheelhouse of competitive people falling for each other."],
    rom: ["Swoony, a little chaotic, with a happy ending guaranteed.", "Banter first, feelings second, and you'll finish it in two sittings.", "Chemistry you can feel from the first chapter."],
    thrill: ["A twisty one. Keep an eye on every narrator.", "Short chapters, big reveals. You'll say one more chapter and mean it.", "Built for the readers who guess the ending and still get surprised."],
    horror: ["Creepy in the way you like. Keep a light on.", "Dread builds slowly, and you read it anyway."],
    truecrime: ["Real people, real cases, and a very good reason to stay up late."],
    scifi: ["Big ideas, strong worldbuilding, and a plot that keeps moving.", "For when you want your future with a little more plot."],
    dystopia: ["A bleak future, but a gripping one. Right up your alley.", "Resistance, rules and a world that's off. You've been here before."],
    hist: ["Another era, another heartbreak, and a lot of research done for you.", "History with a pulse. You'll look up the real events afterward."],
    lit: ["Quiet, sharp and a little devastating. Your kind of slow burn.", "Beautiful sentences and feelings you'll think about for weeks."],
    classics: ["A classic that earns its reputation, and it reads faster than you'd think.", "One for the shelf of books you can finally say you've read."],
    ya: ["Big feelings, fast pages, zero shame.", "A coming-of-age you can finish in a weekend."],
    memoir: ["A real life told well, with the messy parts left in.", "Someone else's story you'll somehow take personally."],
    selfhelp: ["Practical, readable and not preachy. You'll underline half of it.", "Clear ideas you can use by Monday."],
    nonfic: ["Smart and surprisingly readable. You'll quote it at dinner.", "Real information, told like a story."],
    humor: ["Laugh-out-loud funny. Read it somewhere you can cackle."],
    visual: ["A quick read that hits harder than its page count."],
  };
  const pickBy = (arr, seed) => arr[hashStr(seed) % arr.length];
  const hashStr = (t) => { let h = 7; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  function reasonFor(p, s, topGenres) {
    const c = p.c, t1 = p.hits[0], t2 = p.hits[1], seed = c.title;
    const tb = t1 ? (t2 ? `${t1} and ${t2}` : t1) : null;
    const fam = c.genre ? familyOf(c.genre) : null, famLines = fam && FAM_LINES[fam];
    if (p.kind === "series") return pickBy([`Book ${c.seriesNum} of ${c.series}. You left it hanging, and it knows.`, `${c.series} isn't finished with you. On to book ${c.seriesNum}.`, `You already know these characters. Book ${c.seriesNum} of ${c.series} picks up where you stopped.`], seed);
    if (p.kind === "tbr") return tb ? pickBy([`Already on your TBR, and it's stuffed with ${tb}. ${s.year + 1} is its year.`, `It's been on your shelf all year. With ${tb} in there, it's time.`, `You added it for a reason, and the reason is ${tb}.`], seed) : pickBy(["It's been sitting on your TBR all year. Time to stop looking at it.", "You added this one for a reason. Go find out why.", "Your TBR has been patient. Pick this one first."], seed);
    if (p.kind === "author") return pickBy([`You read ${p.aff.count} ${c.author} ${p.aff.count > 1 ? "books" : "book"} in ${s.year}. Obviously you're coming back.`, `More ${c.author}, since ${p.aff.count > 1 ? "you went through " + p.aff.count + " of theirs" : "one wasn't enough"} this year.`, `${c.author} earned a spot on your shelf. This is the next stop.`], seed);
    if (p.kind === "wildcard") return tb ? pickBy([`Outside your usual lane, but it's got ${tb}, so you'll be fine.`, `A detour from your usual genre, with ${tb} to keep you comfortable.`, `Try something new. ${cap(tb)} makes it an easy first step.`], seed) : pickBy(["Not your usual genre. That's the whole point.", "A change of scenery, and you've earned one.", "Step outside your lane for one book. You can go back after."], seed);
    const opts = [];
    if (tb) opts.push(`Packed with ${tb}, which basically ran your ${s.year}.`, `You rated ${tb} high this year. This has plenty.`, `${cap(tb)}, done well. Right on trend with your shelf.`, `If you liked the ${tb} in your top reads, start here.`);
    if (famLines) opts.push(...famLines);
    if (c.genre && topGenres.includes(c.genre)) opts.push(`${c.genre} was a big part of your year. This is on brand.`);
    return opts.length ? pickBy(opts, seed) : "It matches the shape of what you loved this year.";
  }

  window.Dog = { familyOf, MONTHS, norm, parseCSV, buildBooks, pickYear, compute, recommend, SERIES_RE, TROPE_VOCAB };
})();
