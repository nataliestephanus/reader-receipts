/* Reader Receipts UI: upload flow, story screens, page-turn controller, share cards. */
(function () {
  "use strict";
  const { familyOf, MONTHS, norm, parseCSV, buildBooks, pickYear, compute, recommend } = window.Dog;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = { covers: true, s: null, recs: [], story: null };

  /* ───────── helpers ───────── */
  const HEX = { pink: "#FF2E93", acid: "#C6FF00", violet: "#6A2BFF", tang: "#FF7A1A", cream: "#F6EEDC", ink: "#121014" };
  const PAL = [["pink", "ink", "cream"], ["acid", "ink", "violet"], ["violet", "acid", "cream"], ["tang", "ink", "cream"], ["ink", "acid", "pink"], ["cream", "ink", "pink"], ["pink", "cream", "ink"]];
  const SPINE = ["pink", "acid", "tang", "violet", "cream"];
  const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const v = (name) => `var(--${name})`;

  function kin(str) {
    let i = 0; const out = [];
    str.split(/(\{[^}]*\})/).forEach((tok) => {
      let cls = "", t = tok; const m = tok.match(/^\{(.*)\|(.*)\}$/);
      if (m) { t = m[1]; cls = m[2]; }
      t.split(/(\n)/).forEach((seg) => {
        if (seg === "\n") { out.push("<br>"); return; }
        seg.split(/\s+/).filter(Boolean).forEach((w) => out.push(`<span class="w"><span class="${cls}" style="--i:${i++}">${esc(w)}</span></span> `));
      });
    });
    return `<span class="kin">${out.join("")}</span>`;
  }
  const counter = (n, dec = 0) => `<span class="count" data-to="${n}" data-dec="${dec}">${reduce ? n.toFixed(dec) : (0).toFixed(dec)}</span>`;
  const arrow = (rot = 0) => `<svg width="110" height="76" viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(${rot}deg)" aria-hidden="true"><path d="M6 10 C 40 0, 92 18, 102 62"/><path d="M84 50 L102 66 L112 44"/></svg>`;

  const covKey = (b) => norm(b.titleClean) + "|" + norm(b.author);
  const covUrl = (id, big) => `https://covers.openlibrary.org/b/id/${id}-${big ? "L" : "M"}.jpg?default=false`;
  function coverImg(b, big) {
    if (!state.covers) return "";
    const id = (window.COVERS || {})[covKey(b)];
    if (id) return `<img src="${covUrl(id, big)}" alt="" loading="lazy" referrerpolicy="no-referrer">`;
    const isbn = (b.isbn || "").replace(/[^0-9X]/gi, "");
    if (isbn.length !== 10 && isbn.length !== 13) return "";
    return `<img src="https://covers.openlibrary.org/b/isbn/${isbn}-${big ? "L" : "M"}.jpg?default=false" alt="" loading="lazy" referrerpolicy="no-referrer">`;
  }
  // Simple line icons for the placeholder covers (no real cover found). One per book, picked by hash.
  const ICONS = [
    '<path d="M32 18c-6-4-14-5-22-4v32c8-1 16 0 22 4 6-4 14-5 22-4V14c-8-1-16 0-22 4zM32 18v32"/>',
    '<path d="M18 8h28v48L32 44 18 56z"/>',
    '<path d="M32 8l7 16 17 2-13 12 4 17-15-9-15 9 4-17L8 26l17-2z"/>',
    '<path d="M14 26h32v14a14 14 0 0 1-14 14h-4a14 14 0 0 1-14-14zM46 30h4a6 6 0 0 1 0 12h-4M22 10c0 5 4 5 4 10M32 10c0 5 4 5 4 10"/>',
    '<path d="M44 40A20 20 0 1 1 24 12a16 16 0 0 0 20 28zM46 12v10M41 17h10"/>',
    '<path d="M10 46c10-4 14-18 24-30 6-4 14-4 20-2-2 6-2 14-6 20-12 10-26 14-38 12zM10 54L34 30"/>',
    '<path d="M32 10l6 12 14 2-10 10 3 14-13-7-13 7 3-14-10-10 14-2z"/>',
  ];
  const icon = (h) => `<svg class="gi" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[h % ICONS.length]}</svg>`;
  function cover(b, o = {}) {
    const { w = "120px", r = 0, big = false, tilt = true, style = "" } = o;
    const h = hash(b.title + b.author), pal = PAL[h % PAL.length];
    const name = b.titleClean.split(/[:(]/)[0].trim();
    const longest = Math.max(...name.split(/\s+/).map((w) => w.length), 1);
    const tl = Math.min(name.length > 40 ? 0.115 : name.length > 26 ? 0.14 : name.length > 14 ? 0.18 : 0.23, 1.4 / longest) * 0.78;
    return `<div class="cover p${h % 5} ${tilt ? "tilt" : ""}" data-lk="${esc(b.titleClean)}|${esc(b.author)}" data-big="${big ? 1 : 0}" style="--w:${w};--r:${r}deg;--c1:${v(pal[0])};--c2:${v(pal[1])};--c3:${v(pal[2])};--tl:${tl};${style}" role="img" aria-label="${esc(b.titleClean)} by ${esc(b.author)}"><div class="gen">${icon(h >>> 4)}<span class="gt">${esc(name)}</span><span class="ga">${esc(b.author)}</span></div>${coverImg(b, big)}</div>`;
  }
  // Books we have no cover id for: ask Open Library by title + author (opt-out with the checkbox), cached per browser.
  const covCache = (() => { try { return JSON.parse(localStorage.getItem("rr-covers-v2") || "{}"); } catch (e) { return {}; } })();
  const covQueue = []; let covBusy = 0;
  function lookupCover(el) {
    if (!state.covers || el.dataset.lk === undefined || el.dataset.tried) return;
    el.dataset.tried = "1";
    const [title, author] = el.dataset.lk.split("|");
    const key = norm(title) + "|" + norm(author);
    if (key in covCache) { if (covCache[key]) attachCover(el, covCache[key]); return; }
    if ((window.COVERS || {})[key] === 0) return;
    covQueue.push({ el, key, title, author }); pumpCovers();
  }
  function attachCover(el, id) {
    const img = document.createElement("img");
    img.alt = ""; img.referrerPolicy = "no-referrer"; img.loading = "lazy"; img.src = covUrl(id, el.dataset.big === "1");
    el.appendChild(img);
  }
  // Prefer an English-only edition's cover; never fall back to a cover that belongs to a foreign edition.
  async function pickCover(workKey, searchCover, title) {
    try {
      const d = await (await fetch("https://openlibrary.org" + workKey + "/editions.json?limit=200")).json();
      const strict = [], foreign = new Set();
      (d.entries || []).forEach((e) => {
        const langs = (e.languages || []).map((l) => l.key), covers = (e.covers || []).filter((c) => c > 0);
        if (!covers.length) return;
        if (langs.length && !(langs.length === 1 && langs[0] === "/languages/eng")) covers.forEach((c) => foreign.add(c));
        else if (langs.length === 1 || norm(e.title || "").startsWith(norm(title).slice(0, 10))) strict.push(covers[0]);
      });
      if (strict.includes(searchCover)) return searchCover;
      if (strict.length) return strict[0];
      return foreign.has(searchCover) ? 0 : searchCover;
    } catch (e) { return searchCover; }
  }
  function pumpCovers() {
    while (covBusy < 3 && covQueue.length) {
      const job = covQueue.shift(); covBusy++;
      const url = "https://openlibrary.org/search.json?limit=5&fields=key,title,cover_i&title=" + encodeURIComponent(job.title) + "&author=" + encodeURIComponent(job.author);
      fetch(url).then((r) => r.json()).then(async (d) => {
        const doc = (d.docs || []).find((x) => x.cover_i && norm(x.title || "").startsWith(norm(job.title).slice(0, 12)));
        const id = doc ? (doc.key ? await pickCover(doc.key, doc.cover_i, job.title) : doc.cover_i) : 0;
        covCache[job.key] = id;
        try { localStorage.setItem("rr-covers-v2", JSON.stringify(covCache)); } catch (e) { /* storage full or blocked */ }
        if (id) attachCover(job.el, id);
      }).catch(() => {}).finally(() => { covBusy--; pumpCovers(); });
    }
  }
  const hydrateCovers = () => document.querySelectorAll("#screens .cover").forEach((c) => { if (!c.querySelector("img")) lookupCover(c); });
  document.addEventListener("error", (e) => { if (e.target.tagName === "IMG" && e.target.closest(".cover")) { const c = e.target.closest(".cover"); e.target.remove(); lookupCover(c); } }, true);

  const spineBits = (b, i, t) => { const h = hash(b.title), pal = PAL[(h >>> 3) % PAL.length]; return { h, style: `--i:${i};--c1:${v(pal[0])};--c2:${v(pal[1])};--c3:${v(pal[2])}`, name: esc(b.titleClean.split(/[:(]/)[0].trim().slice(0, 26)) }; };
  const shelfMax = () => (innerWidth < 600 ? 9 : 13) + 3;
  function spines(books) {
    const list = books.slice(0, shelfMax()), split = list.length > 8 ? list.length - 3 : list.length;
    const upright = list.slice(0, split), flat = list.slice(split);
    const pages = upright.map((b) => b.pages || 320), max = Math.max(...pages), min = Math.min(...pages);
    const items = upright.map((b, i) => {
      const t = max === min ? 0.5 : (pages[i] - min) / (max - min), x = spineBits(b, i);
      const ht = 52 + t * 34 + (x.h % 9), w = 40 + t * 24;
      return `<i class="spine ${i === 13 ? "lean" : ""} b${x.h % 3}" style="${x.style};--sh:${ht}%;--sw:${w}px"><b>${x.name}</b></i>`;
    }).join("");
    const flats = flat.map((b, i) => { const x = spineBits(b, upright.length + i); return `<i class="flat" style="${x.style};--fr:${(i % 2 ? 1 : -1) * (1 + (x.h % 3))}deg;--fx:${(x.h % 7) - 3}px"><b>${x.name}</b></i>`; }).join("");
    return `<div class="shelf" aria-hidden="true"><div class="spines"><i class="bookend"></i>${items}${flats ? `<div class="flats">${flats}</div>` : ""}</div></div>`;
  }
  const clamp2 = (h) => Math.round(Math.min(64, Math.max(42, h * 0.062)));
  const lbs = (pages) => Math.round((pages / 500) * 1.1);
  function tower(books) {
    const wide = innerWidth >= 900, tall = innerHeight >= 760;
    const max = wide ? (tall ? 8 : 6) : innerHeight >= 780 ? 6 : innerHeight >= 640 ? 4 : 3;
    const list = books.filter((b) => b.pages).slice(0, max);
    return `<div class="weigh">${pile(list, { w: "clamp(60px,min(19vw,15vh),128px)", sized: true })}</div>`;
  }
  const ticker = (text, style = "") => `<div class="ticker" style="${style}" aria-hidden="true"><span>${(esc(text) + " • ").repeat(12)}</span></div>`;

  /* ───────── screens ───────── */
  const S = (id, theme, ui, body, o = {}) => ({ id, theme, ui, scroll: !!o.scroll, html: body });

  const MON = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
  function sIntro(s) {
    const pool = s.read.slice(0, 14), strip = pool.map((b, i) => cover(b, { w: "clamp(64px,min(22vw,14vh),120px)", r: (i % 2 ? 3 : -3), tilt: false, big: false })).join("");
    const stats = [s.pagesTotal ? `${fmt(s.pagesTotal)} pages` : null, s.hours ? `about ${fmt(s.hours)} hours` : null].filter(Boolean).join(", ");
    return S("intro", "t-violet", "dark", `
      <div class="inner s-intro">
        <span class="sticker rv" style="--d:0;--sbg:var(--acid);--r:-3deg;align-self:flex-start">${s.year} · your reading year</span>
        <p class="kicker rv" style="--d:1;color:var(--cream)">So. About your ${s.year}. You read</p>
        <h1 class="intro-count" aria-label="${s.n} ${s.n === 1 ? "book" : "books"}">
          <span class="mega intro-num" aria-hidden="true">${counter(s.n)}</span>
          <span class="huge outline intro-word" aria-hidden="true">${kin(s.n === 1 ? "BOOK." : "BOOKS.")}</span>
        </h1>
        <p class="lede serif rv" style="--d:4">${stats ? `${esc(stats)}. ` : ""}We kept the receipts so you don't have to.${s.fallback ? ` (No ${s.askedYear} reads found, so this is your ${s.year}.)` : ""}</p>
        <button class="btn rv" style="--d:5;align-self:flex-start" data-act="next" type="button">Show me the receipts →</button>
        <div class="strip rv" style="--d:3" aria-hidden="true"><div class="strip-in">${strip}${strip}</div></div>
      </div>`);
  }

  // A loose heap of real covers. Hover (or tap) pulls one to the front.
  function pile(books, o = {}) {
    const { w = "clamp(62px,16vw,104px)", sized = false } = o;
    const pages = books.map((b) => b.pages || 300), max = Math.max(...pages, 1);
    return `<div class="pile">${books.map((b, i) => {
      const h = hash(b.title + b.author);
      const wi = sized ? `calc(${w} * ${(0.72 + 0.4 * (pages[i] / max)).toFixed(2)})` : w;
      return `<div class="pi" style="--i:${i};--py:${(h % 5) * 5 - 6}px"><div class="pi-in">${cover(b, { w: wi, r: ((h >>> 2) % 13) - 6, tilt: false, big: true })}<span class="pi-tag">${esc(b.titleClean.split(/[:(]/)[0].trim())}</span></div></div>`;
    }).join("")}</div>`;
  }
  // How many covers fit the visual column without crowding or clipping (no overlap, rows must fit the height).
  const pileW = () => Math.max(80, Math.min(120, innerWidth * 0.21));
  function pileMax(wpx = pileW(), hFrac = 0.66) {
    const wide = innerWidth >= 900;
    const vizW = wide ? Math.min(620, innerWidth * 0.42) : innerWidth - 56;
    const cols = Math.max(2, Math.floor((vizW + 14) / (wpx + 14)));
    // phones: the text stacks above the pile (~540px with the header), so the pile only gets what's left
    const rows = wide ? Math.max(1, Math.floor((Math.min(innerHeight * hFrac, 620) - 30) / (wpx * 1.5 + 14))) : Math.max(1, Math.floor((innerHeight - 540 + 16) / (wpx * 1.5 + 16)));
    return cols * rows;
  }

  function sCount(s) {
    const n = s.n;
    const verdict = n < 6 ? "A tasteful, boutique year. Quality over quantity." : n < 12 ? "Steady. About a book a month, and a little extra." : n < 25 ? "A book every couple of weeks. You have a life AND a library card." : n < 50 ? "Basically a book a week. The bookmark section knows you by name." : n < 100 ? "More than a book a week. Does your job know?" : "Triple digits. We're worried and impressed in equal measure.";
    return S("count", "t-pink", "light", `
      <div class="inner two">
        <div class="col">
          <span class="kicker rv" style="--d:0">01 · the damage</span>
          <div class="num-line"><span class="mega">${counter(n)}</span></div>
          <h2 class="huge outline">${kin(n === 1 ? "BOOK." : "BOOKS.")}</h2>
          <p class="verdict serif rv" style="--d:3">${esc(verdict)}</p>
          <span class="hand rv" style="--d:5;--hc:var(--ink)">${n > pileMax() ? `(${pileMax()} shown, we ran out of room)<br>` : ""}every cover is a book you finished. ${matchMedia("(hover: none)").matches ? "tap one to pull it out" : "hover to pull one out"} ↓</span>
        </div>
        <div class="col viz rv" style="--d:2">${pile(s.read.slice(0, pileMax()), { w: pileW() + "px" })}</div>
      </div>`);
  }

  function sPages(s) {
    const days = (s.hours / 24).toFixed(1);
    return S("pages", "t-tang", "light", `
      <div class="inner two flip">
        <div class="col viz rv" style="--d:2">${tower(s.read)}</div>
        <div class="col">
          <span class="kicker rv" style="--d:0">02 · the weight</span>
          <span class="mega">${counter(s.pagesTotal)}</span>
          <h2 class="huge">${kin("PAGES.")}</h2>
          <p class="verdict serif rv" style="--d:3">About ${fmt(s.hours)} hours of reading. That's ${days} whole days of your one precious life. Worth it.</p>
          <p class="lbs rv" style="--d:4"><span class="dial">≈ ${fmt(lbs(s.pagesTotal))} LBS</span><span class="serif">of paperbacks, if you stacked them up.</span></p>
          <p class="note rv" style="--d:4">Reading time assumes roughly 250 words a minute; weight assumes paperbacks (about 1.1 lb per 500 pages). Page counts were available for ${s.pagesKnown} of your ${s.n} books.</p>
        </div>
      </div>`);
  }

  function sMonth(s) {
    const tied = s.tiedMonths, name = tied.length === 1 ? MONTHS[s.topMonth] : tied.slice(0, 2).map((i) => MONTHS[i]).join(" & ");
    const k = s.maxMonth;
    const line = k >= 15 ? "Feral. Absolutely feral." : k >= 8 ? "You vanished for a month and came back changed." : k >= 4 ? "A proper binge. We saw you." : "Slow and steady. A one-book-at-a-time type.";
    const quiet = s.emptyMonths.length ? `${s.emptyMonths.slice(0, 3).map((i) => MONTHS[i]).join(", ")} had zero books. We're not asking.` : "You read something every single month. Disciplined.";
    const bars = s.monthCounts.map((c, i) => `<div class="mk ${tied.includes(i) ? "peak" : ""}" style="--i:${i}"><div class="bar" style="--h:${(c / k) * 82 + 4}">${c || ""}</div><span class="lab">${MONTHS[i][0]}</span></div>`).join("");
    return S("month", "t-acid", "light", `
      <div class="inner">
        <span class="kicker rv" style="--d:0">03 · peak chaos</span>
        <h2 class="huge monthname xerox">${kin(name.toUpperCase())}</h2>
        <div class="row rv" style="--d:3"><span class="big">${counter(k)} ${k === 1 ? "book" : "books"}</span><span class="serif verdict">${esc(line)}</span></div>
        ${s.topMonthPages ? `<p class="note rv" style="--d:4">${fmt(s.topMonthPages)} pages in a single month.</p>` : ""}
        <div class="grow chart">${`<div class="marks">${bars}</div>`}</div>
        <p class="serif rv" style="--d:5;font-size:1.2rem">${esc(quiet)}</p>
      </div>`);
  }

  function sRating(s) {
    const a = s.ratingAvg, max = Math.max(...s.ratingDist, 1);
    const verdict = a >= 4.5 ? "A soft heart and zero standards. We love that for you." : a >= 4.1 ? "Generous with the stars. A book has to try hard to disappoint you." : a >= 3.6 ? "Fair and balanced. A rare breed." : a >= 3.0 ? "A tough room. Stars are earned here." : "Goodreads' most feared critic.";
    const stars = "★".repeat(Math.round(a)) + "☆".repeat(5 - Math.round(a));
    const rows = [5, 4, 3, 2, 1].map((r, i) => `<div class="hb ${s.ratingDist[r - 1] === max ? "top" : ""}" style="--i:${i}"><span>${r}★</span><div class="track"><div class="fill" style="--w:${(s.ratingDist[r - 1] / max) * 100}">${s.ratingDist[r - 1] || ""}</div></div></div>`).join("");
    return S("rating", "t-cream", "light", `
      <div class="inner two">
        <div class="col">
          <span class="kicker rv" style="--d:0">04 · the verdict</span>
          <div class="num-line"><span class="mega">${counter(a, 1)}</span></div>
          <div class="stars rv" style="--d:2" aria-hidden="true">${stars}</div>
          <p class="verdict serif rv" style="--d:3">${esc(verdict)}</p>
          <span class="sticker rv" style="--d:4;--r:-3deg">${s.rated} of ${s.n} rated</span>
        </div>
        <div class="col rv grow-col" style="--d:2"><div class="hbars">${rows}</div></div>
      </div>`);
  }

  function sCrowd(s) {
    const d = s.ratingAvg - s.crowdAvg;
    const line = d > 0.15 ? "You're nicer than the internet." : d < -0.15 ? "Harsher than the crowd. Respect." : "Basically the hive mind. Suspicious.";
    const h = s.hotTake;
    return S("crowd", "t-ink", "dark", `
      <div class="inner two">
        <div class="col">
          <span class="kicker rv" style="--d:0;color:var(--acid)">05 · you vs. the internet</span>
          <div class="vs rv" style="--d:1"><div><small>You</small><span class="big accent">${counter(s.ratingAvg, 2)}</span></div><span class="x">vs.</span><div><small>Goodreads</small><span class="big accent2">${counter(s.crowdAvg, 2)}</span></div></div>
          <p class="verdict serif rv" style="--d:3">${esc(line)}</p>
        </div>
        ${h ? `<div class="col rv" style="--d:3"><div class="row" style="flex-wrap:nowrap;gap:22px">${cover(h.b, { w: "clamp(140px,40vw,260px)", r: -4, big: true })}<div><span class="sticker" style="--r:2deg">hot take</span><p class="serif verdict" style="margin-top:10px">You gave <em>${esc(h.b.titleClean)}</em> ${h.b.rating}★. The crowd says ${h.b.avgRating.toFixed(2)}. ${h.d > 0 ? "They're wrong." : "Respectfully, no."}</p></div></div></div>` : ""}
        <p class="note foot rv" style="--d:5">Goodreads averages as of ${s.exportDate ? esc(new Date(s.exportDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })) : "the date of your export file"}.</p>
      </div>`);
  }

  function sFives(s) {
    const picks = s.fives.slice(0, 5), k = s.fives.length, share = Math.round((k / s.rated) * 100);
    const angles = [-12, -6, 0, 6, 12];
    const fan = picks.map((b, i) => `<div class="spin-in" style="--d:${i + 1};--r:${angles[Math.floor((5 - picks.length) / 2) + i] || 0}deg">${cover(b, { w: `clamp(54px,calc((100vw - 96px) / ${picks.length}),${picks.length > 3 ? 190 : 250}px)`, r: 0, big: true, style: `--y:${Math.abs(i - (picks.length - 1) / 2) * 8 - 8}px` })}</div>`).join("");
    return S("fives", "t-violet", "dark", `
      <div class="inner">
        <span class="kicker rv" style="--d:0;color:var(--acid)">06 · the good stuff</span>
        <h2 class="huge">${kin(`THE {5★|accent} CLUB.`)}</h2>
        <div class="row fives-stat"><span class="big">${counter(k)}</span><p class="serif verdict rv" style="--d:3">${k === 1 ? "book" : "books"} earned the full five. That's ${share}% of everything you rated. ${share > 40 ? "Easy to please, or very good at picking." : "Selective. We respect it."}</p></div>
        <div class="fan" style="min-height:0;flex:none;justify-content:center;align-items:center">${fan}</div>
      </div>`);
  }

  function sLength(s) {
    const a = s.pagesAvg;
    const line = a < 260 ? "Short and sweet. You finish what you start, fast." : a < 380 ? "Goldilocks territory. Not too long, not too short." : a < 480 ? "You like a book with some heft." : "Doorstopper devotee. Your tote bag has a chiropractor.";
    return S("length", "t-pink", "light", `
      <div class="inner two">
        <div class="col">
          <span class="kicker rv" style="--d:0">07 · the heft</span>
          <span class="mega">${counter(a)}</span>
          <h2 class="huge">${kin("PAGES, ON AVERAGE.")}</h2>
          <p class="verdict serif rv" style="--d:3">${esc(line)}</p>
        </div>
        <div class="col rv" style="--d:2"><div class="row" style="flex-wrap:nowrap;align-items:flex-end;gap:26px;justify-content:center">
          <div style="text-align:center">${cover(s.longest, { w: "clamp(90px,min(36vw,24vh),280px)", r: -3, big: true })}<p style="margin-top:14px"><span class="sticker" style="--r:-3deg">longest · ${fmt(s.longest.pages)}p</span></p></div>
          ${s.shortest && s.shortest.key !== s.longest.key ? `<div style="text-align:center">${cover(s.shortest, { w: "clamp(64px,min(24vw,16vh),180px)", r: 4, big: true })}<p style="margin-top:14px"><span class="sticker" style="--r:3deg;--sbg:var(--cream)">shortest · ${fmt(s.shortest.pages)}p</span></p></div>` : ""}
        </div></div>
      </div>`);
  }

  // A few quips per tier, picked by a hash of the author so the same reader always sees the same one.
  function authorQuip(t) {
    const n = t.count, last = t.name.split(" ").slice(-1)[0];
    const tiers = n >= 10 ? [`${n} books. ${last} should be sending you royalties.`, `${n} books. Have you considered just reading someone else? Don't. We love this for you.`, `${n} books. At this point it's a subscription.`]
      : n >= 6 ? [`${n} books. ${last} knows what you want and keeps handing it over.`, `${n} books. Your ${last} shelf is basically a shrine.`, `${n} books. You don't have a favorite author, you have a standing order.`]
      : n >= 4 ? [`${n} books. That's not a phase, that's a type.`, `${n} books. You're a regular and ${last} knows your order.`, `${n} books. Okay, we see you.`]
      : n === 3 ? [`3 books. Three's a pattern, not a coincidence.`, `3 books. You keep coming back and we respect it.`]
      : [`2 books. A second date. Promising.`, `2 books. Once is a fling, twice is a maybe.`];
    return tiers[hash(t.name) % tiers.length];
  }

  function sAuthor(s) {
    const t = s.topAuthor, runners = s.authors.slice(1, 4).filter((a) => a.count > 1);
    if (t.count < 2) {
      return S("author", "t-acid", "light", `
        <div class="inner center">
          <span class="kicker rv" style="--d:0">08 · the commitment issues</span>
          <h2 class="huge xerox">${kin("NO\nREPEATS.")}</h2>
          <p class="verdict serif rv" style="--d:3">${s.n} books, ${s.authorsDistinct} authors. You see everyone and settle for no one.</p>
        </div>`);
    }
    const len = t.name.length, aw = len <= 9 ? 21 : len <= 13 ? 16 : len <= 18 ? 12.5 : 9.5;
    const books = t.books.slice(0, 6), nb = books.length, cols = nb <= 2 ? nb : nb <= 4 ? 2 : 3, rows = Math.ceil(nb / cols);
    const stack = books.map((b, i) => `<div class="spin-in" style="--d:${i + 1}">${cover(b, { w: "var(--cw)", r: ((i * 7) % 5) - 2, big: true })}</div>`).join("");
    return S("author", "t-acid", "light", `
      <div class="inner two flip">
        <div class="col viz rv" style="--d:1;min-height:200px"><div class="stack fit" style="--c:${cols};--r:${rows}">${stack}</div></div>
        <div class="col">
          <span class="kicker rv" style="--d:0">08 · your person</span>
          <h2 class="huge authorname" style="--aw:${aw}vw">${kin(t.name.toUpperCase())}</h2>
          <div class="row rv" style="--d:3"><span class="mega" style="font-size:clamp(5rem,min(24vw,22vh),14rem)">×${counter(t.count)}</span><p class="serif verdict">${esc(authorQuip(t))}</p></div>
          ${runners.length ? `<div class="runners rv" style="--d:4"><span class="note" style="align-self:center">then:</span>${runners.map((a, i) => `<span class="sticker" style="--r:${i % 2 ? 2 : -2}deg">${esc(a.name)} · ${a.count}</span>`).join("")}</div>` : ""}
          <p class="note rv" style="--d:5">${s.authorsDistinct} different authors in all.${s.authorsTied > 1 ? ` ${s.authorsTied} authors tied for first. We picked alphabetically. Sorry to the rest.` : ""}</p>
        </div>
      </div>`);
  }

  function sSeries(s) {
    const t = s.topSeries, len = t.name.length, aw = len <= 12 ? 13 : len <= 22 ? 10 : 7.5;
    const vols = t.books.slice(0, 6).map((b, i) => `<div class="vol rv" style="--d:${i + 2}">${b.seriesNum ? `<em>#${b.seriesNum % 1 ? b.seriesNum : Math.round(b.seriesNum)}</em>` : ""}${cover(b, { w: "clamp(88px,24vw,170px)", r: (i % 2 ? 3 : -3), big: true })}</div>`).join("");
    const line = s.seriesShare >= 65 ? "Standalones? Never heard of her." : s.seriesShare >= 35 ? "Book one is a commitment, and you keep making them." : "You dip into series like a tourist. Fair.";
    return S("series", "t-violet", "dark", `
      <div class="inner between">
        <div>
          <span class="kicker rv" style="--d:0;color:var(--acid)">09 · the rabbit hole</span>
          <h2 class="huge seriesname" style="--aw:${aw}vw;margin-top:12px">${kin(t.name.toUpperCase())}</h2>
        </div>
        <div class="volumes">${vols}</div>
        <div class="row"><span class="big accent">${counter(s.seriesShare)}%</span><p class="serif verdict rv" style="--d:4">of your year was series. ${esc(line)} ${t.count > 1 ? `${t.count} books of ${esc(t.name)} alone.` : ""}</p></div>
      </div>`);
  }

  const GENRE_QUIPS = ["Not a phase. A whole personality.", "You found your lane and parked in it.", "Your shelf has a type, and it's very consistent.", "Everything else was a side quest.", "The algorithm knows you better than your friends do.", "You didn't wander. You came here on purpose."];
  const SCATTER_QUIPS = ["Your shelf has no type. Your shelf has range.", "One genre couldn't hold you.", "Your reading list reads like a group chat with no theme.", "You went where the plot was. No loyalty, all curiosity.", "A little of everything. Your algorithm gave up.", "Genre is a suggestion, and you ignored it."];
  const EMERGING_QUIPS = ["A pattern is forming. We're watching it closely.", "You're not picky yet, but you're leaning.", "Still exploring, but this one keeps winning.", "Not a type yet. A type in progress.", "You say you read everything. The data says otherwise.", "The first signs of a favorite."];
  const genreQuip = (g, share) => { const L = share < 20 ? SCATTER_QUIPS : share < 30 ? EMERGING_QUIPS : GENRE_QUIPS; return L[hash(g) % L.length]; };
  function sGenre(s) {
    const g = s.genres.slice(0, 9), cols = ["var(--acid)", "var(--pink)", "var(--cream)", "var(--tang)"];
    const cloud = g.map((x, i) => `<span class="${i % 3 === 1 ? "sf" : ""} rv" style="--d:${i};--s:${Math.max(1.2, x.share / 6.5)};--cc:${cols[i % 4]};--cr:${[-2, 1.5, -1, 2.5][i % 4]}deg">${esc(x.name)}</span>`).join("");
    return S("genre", "t-ink", "dark", `
      <div class="inner between">
        <span class="kicker rv" style="--d:0;color:var(--acid)">10 · your lane(s)</span>
        <div class="cloud">${cloud}</div>
        <div class="row"><span class="big accent">${counter(s.topGenre.share)}%</span><p class="serif verdict rv" style="--d:3">${esc(s.topGenre.name)}. ${genreQuip(s.topGenre.name, s.topGenre.share)}</p></div>
        <p class="note rv" style="--d:4">Sorted ${s.genreKnown} of ${s.n} books by author, series and your shelves. The rest stay mysterious.</p>
      </div>`);
  }

  // One headline per trope. {Word|accent2} is the pink part. The saved card swaps you/your for I/my.
  const TROPE_HEADS = {
  "enemies to lovers": "{Hate|accent2} is just love with better banter.",
  "rivals to lovers": "{Competition|accent2} is how you flirt.",
  "academic rivals": "{Study|accent2} buddies who hate each other. Obviously.",
  "age gap": "{Age|accent2} is just a number. A plot point, even.",
  "amnesia": "{Who|accent2} are they? Nobody knows, including them.",
  "animal companion": "{The|accent2} sidekick has fur and better instincts.",
  "arranged marriage": "{Married|accent2} first, feelings later.",
  "billionaire": "{Money|accent2} can't buy love, but it speeds up the plot.",
  "brother's best friend": "{Off-limits|accent2} and sitting at the family dinner.",
  "captive romance": "{Locked|accent2} up and somehow catching feelings.",
  "chosen one": "{Destiny|accent2} keeps choosing the dramatic ones.",
  "class divide": "{Wrong|accent2} side of the tracks, right side of the heart.",
  "cold case": "{Old|accent2} crimes, fresh obsession.",
  "coming of age": "{Growing|accent2} up, one chapter at a time.",
  "conspiracy": "{Trust|accent2} no one. Read everything.",
  "dark academia": "{Candlelit|accent2} libraries and questionable ethics.",
  "dark bargain": "{Read|accent2} the fine print. The characters never do.",
  "dark humor": "{Laughing|accent2} at things you probably shouldn't.",
  "death games": "{Rigged|accent2} games, real stakes, zero sleep.",
  "doppelganger": "{Two|accent2} of everyone. Trust neither.",
  "dragons": "{Dragons|accent2}? Yes. Always yes.",
  "dual timeline": "{Two|accent2} timelines, one very patient reader.",
  "dystopia": "{Bleak|accent2} futures are your comfort zone.",
  "fae courts": "{Pretty|accent2} immortals who lie. Your favorite kind.",
  "fake dating": "{Pretending|accent2} to date. Definitely not catching feelings.",
  "family secrets": "{Every|accent2} family has one. You read the whole file.",
  "fated mates": "{Fate|accent2} did the matchmaking. You did the reading.",
  "first contact": "{Hello|accent2}, aliens. You were ready.",
  "forbidden love": "{Off-limits|accent2} is your favorite aisle.",
  "forced proximity": "{One|accent2} cabin, one room, zero exits.",
  "found family": "{Blood|accent2} is overrated. You collect people.",
  "friends to lovers": "{Best|accent2} friends who should have kissed sooner.",
  "gaslighting": "{Reality|accent2} is negotiable in your books.",
  "gods and monsters": "{Gods|accent2} are messy. Monsters are hot.",
  "grief": "{Crying|accent2} in chapter 30, right on schedule.",
  "grumpy / sunshine": "{One|accent2} grump, one sunbeam, zero chance.",
  "heist": "{Plans|accent2} within plans within plans.",
  "holiday romance": "{Snowed|accent2} in and falling in love. Classic.",
  "immortality": "{Forever|accent2} is a long time to be this dramatic.",
  "isolation": "{Nobody|accent2} around for miles. Perfect.",
  "locked room": "{Nobody|accent2} leaves. Somebody did it.",
  "love triangle": "{Team|accent2} one, team two, tormented by both.",
  "mafia": "{The|accent2} family business is crime. And feelings.",
  "magic school": "{Acceptance|accent2} letter never came. You read the syllabus anyway.",
  "mistaken identity": "{Wrong|accent2} person, right chemistry.",
  "morally grey love interest": "{Morals|accent2} aren't black and white. Neither are your love interests.",
  "myth retelling": "{Ancient|accent2} gods, finally getting some character development.",
  "obsessive hero": "{Red|accent2} flags, but make them romantic.",
  "opposites attract": "{Nothing|accent2} in common. Obviously soulmates.",
  "political intrigue": "{Everyone|accent2} is plotting. You have the chart.",
  "portal fantasy": "{The|accent2} wardrobe door was open. You went in.",
  "prison break": "{Locked|accent2} up and planning an exit.",
  "prophecy": "{Someone|accent2} wrote it down centuries ago. Rude.",
  "quest": "{Long|accent2} walk, small ring, big feelings.",
  "race against time": "{Ticking|accent2} clock. You read faster.",
  "rebellion": "{Overthrow|accent2} the government, then get coffee.",
  "redemption arc": "{Villains|accent2} deserve second chances. Probably.",
  "reluctant hero": "{Didn't|accent2} sign up. Saves everyone anyway.",
  "retelling": "{Same|accent2} story, better outfits.",
  "revenge": "{Best|accent2} served cold, ideally by chapter 40.",
  "reverse harem": "{Why|accent2} choose when you can have them all?",
  "rockstar": "{Tour|accent2} bus, guitar, emotional damage.",
  "satire": "{Laughing|accent2} while taking notes.",
  "second chance": "{Same|accent2} two people, better timing.",
  "secret identity": "{Nobody|accent2} is who they say they are.",
  "sentient AI": "{The|accent2} machines have feelings now. Awkward.",
  "sentient ai": "{The|accent2} machines have feelings now. Awkward.",
  "serial killer": "{Concerning|accent2} reading habits. Excellent taste.",
  "shifters": "{Half|accent2} human, fully swoon-worthy.",
  "single dad": "{Dad|accent2} jokes, school pickup, instant swoon.",
  "sisters": "{Sisters|accent2} fight. Sisters ride or die.",
  "slow burn": "{Patience|accent2} is a virtue. Pining is a hobby.",
  "small town": "{Everyone|accent2} knows everyone. Everyone knows the plot.",
  "space crew": "{Found|accent2} family, but in zero gravity.",
  "sports romance": "{Game|accent2} on. Feelings on the bench.",
  "stalker": "{Concerning|accent2}, yet you kept reading.",
  "survival": "{Last|accent2} one standing. You finish in one sitting.",
  "time travel": "{Wrong|accent2} century, right chapter.",
  "touch her and die": "{Touch|accent2} her and he ends you. Romantic.",
  "trauma healing": "{Healing|accent2}, one chapter at a time.",
  "twist ending": "{Plot|accent2} twist: you didn't see it coming. Again.",
  "unlikely allies": "{Enemies|accent2} for 200 pages, teammates now.",
  "unreliable narrator": "{Trust|accent2} issues, supplied by the author.",
  "vampires": "{Fangs|accent2}, brooding, centuries of baggage.",
  "villain romance": "{Falling|accent2} for the bad guy. Again.",
  "war": "{War|accent2} is hell. You're still reading.",
  "whodunit": "{Everyone|accent2} is a suspect. You think it's the butler.",
  "workplace romance": "{HR|accent2} would like a word.",
  "only one bed": "{There|accent2} was only one bed. Allegedly.",
  "soulmates": "{Destined|accent2} to meet. Doomed to wait 300 pages.",
  "marriage of convenience": "{Married|accent2} on paper, catching feelings by chapter 9.",
  "hockey": "{Penalty|accent2} box, big feelings.",
  "bodyguard": "{Takes|accent2} a bullet. Catches feelings.",
  "royalty": "{Crowns|accent2}, drama, and awkward banquets.",
  "he falls first": "{He|accent2} falls first, and harder.",
  "road trip": "{Long|accent2} drive, short fuse, close quarters.",
  "witches": "{Cauldrons|accent2}, candles, and great hair.",
  "reincarnation": "{Same|accent2} souls, new century, same mess.",
  "time loop": "{Same|accent2} day, new feelings.",
  "post-apocalypse": "{The|accent2} world ended. Reading continues.",
  "cozy vibes": "{Soft|accent2} blankets, low stakes, high comfort.",
  "haunted house": "{It's|accent2} the house. It's always the house.",
  "assassin": "{Professionally|accent2} dangerous. Privately a softie."
};
  const trHead = (name) => TROPE_HEADS[name] || `{${name}|accent2} runs your life.`;
  const trCard = (name) => (TROPE_HEADS[name] ? TROPE_HEADS[name].replace(/\{([^|}]*)\|[^}]*\}/g, "$1").replace(/\byou're\b/gi, (m) => (m[0] === "Y" ? "I'm" : "I'm")).replace(/\byou've\b/gi, "I've").replace(/\byour\b/gi, (m) => (m[0] === "Y" ? "My" : "my")).replace(/\b(for|to|with|at|on|of|from|by|than) you\b/gi, "$1 me").replace(/\byou\b/gi, (m) => (m[0] === "Y" ? "I" : "I")) : `${name} runs my life.`).toUpperCase();

  function sTropes(s) {
    const top = s.tropes.slice(0, 5), max = top[0].count;
    const rows = top.map((t, i) => `<div class="trope rv" style="--d:${i + 2};--s:${(t.count / max) * 5 + 1}"><em class="tn">${i + 1}</em><span>${esc(t.name)}</span><i>×${t.count}</i></div>`).join("");
    return S("tropes", "t-cream", "light", `
      <div class="inner">
        <span class="kicker rv" style="--d:0">11 · the recurring plot</span>
        <h2 class="big">${kin(trHead(top[0].name))}</h2>
        <div class="trope-block"><span class="sticker trope-label rv" style="--d:1;--sbg:var(--ink);--sfg:var(--cream);--r:-2deg">your top ${top.length} tropes</span><div class="tropes">${rows}</div></div>
        <p class="note rv" style="--d:7">Tropes are vibes, not science. These are our best read from authors, series and your own shelves, and ${s.tropeBooks} of your ${s.n} books had something to go on.</p>
      </div>`);
  }

  function sAge(s) {
    const o = s.oldest, nw = s.newest;
    const dated = s.read.filter((b) => b.pubYear && b.pubYear <= s.year + 1).sort((x, y) => x.pubYear - y.pubYear);
    const seen = new Set();
    const picks = [o, nw].filter((b) => !seen.has(b.key) && seen.add(b.key));
    const ageBooks = picks.map((b, i) => {
      const tilt = [-4, 4][i] || 0;
      const tag = b === o ? `<p style="margin-top:12px"><span class="sticker" style="--r:-3deg">oldest · ${b.pubYear}</span></p>` : b === nw ? `<p style="margin-top:12px"><span class="sticker" style="--r:3deg;--sbg:var(--cream)">newest · ${b.pubYear}</span></p>` : `<p style="margin-top:12px"><span class="hand">${b.pubYear}</span></p>`;
      return `<div style="text-align:center">${cover(b, { w: "clamp(96px,calc((100cqw - 30px) / 2.2),260px)", r: tilt, big: true })}${tag}</div>`;
    }).join("");
    return S("age", "t-acid", "light", `
      <div class="inner two">
        <div class="col">
          <span class="kicker rv" style="--d:0">12 · time travel</span>
          <h2 class="huge">${kin(`FROM {${o.pubYear}|accent2}\nTO ${nw.pubYear}.`)}</h2>
          <p class="verdict serif rv" style="--d:3">${esc(o.titleClean)} is ${s.year - o.pubYear} years old. ${s.fresh === 0 ? "None" : s.fresh} of your books came out in the last two years, so you're ${s.fresh / s.datedCount > 0.5 ? "very online" : "not chasing the new releases"}.</p>
        </div>
        <div class="col rv" style="--d:2"><div class="row age-row" style="flex-wrap:nowrap;justify-content:center;align-items:flex-end;gap:14px">${ageBooks}</div></div>
      </div>`);
  }

  function sPersona(s) {
    const p = s.personality, g = s.topGenre;
    const rec = [
      g ? `<b>${g.share}%</b> ${esc(g.name)}` : `<b>${s.n}</b> books read`,
      s.ratingAvg ? `<b>${s.ratingAvg.toFixed(1)}★</b> average rating` : `<b>${fmt(s.pagesTotal)}</b> pages`,
      `<b>${esc(MONTHS[s.topMonth])}</b> was your peak`,
    ];
    return S("persona", "t-pink", "light", `
      <div class="quote-mark" aria-hidden="true">”</div>
      <div class="inner two persona">
        <div class="col">
          <span class="kicker rv" style="--d:0">13 · your reading personality</span>
          <h2 class="big xerox" style="font-size:clamp(3.2rem,min(${innerWidth >= 900 ? "5.4vw" : "15vw"},17vh),10.5rem)">${kin(p.name.toUpperCase())}</h2>
          <p class="lede serif rv" style="--d:3">${esc(p.line)}</p>
          ${p.modifier ? `<p class="hand rv" style="--d:4;--hc:var(--ink)">${esc(p.modifier)}</p>` : ""}
        </div>
        <div class="col">
          <div class="receipts">${rec.map((r, i) => `<div class="receipt rv" style="--d:${i + 3};--r:${[-2, 1.5, -1][i]}deg">${r}</div>`).join("")}</div>
          <div class="tag-row rv" style="--d:6"><span class="sticker" style="--sbg:var(--acid)">${esc(p.tag)}</span>${p.runnerUp ? `<span class="sticker" style="--sbg:var(--cream);--r:2deg">with a side of ${esc(p.runnerUp.replace(/^The /, ""))}</span>` : ""}</div>
          <p class="rv" style="--d:7"><button class="btn" data-card="persona" type="button">Save this card ↓</button></p>
        </div>
      </div>`);
  }

  const KIND = { series: "SERIES NEXT", tbr: "TBR RESCUE", author: "AUTHOR LOVE", fit: "SAFE BET", wildcard: "WILDCARD" };
  const KIND_COLOR = { series: "var(--tang)", tbr: "var(--acid)", author: "var(--pink)", fit: "var(--cream)", wildcard: "var(--violet);--sfg:var(--cream)" };
  function sRecs(s, recs) {
    const items = recs.map((r, i) => {
      const b = { title: r.c.title, titleClean: r.c.title, author: r.c.author, isbn: r.c.isbn };
      return `<article class="rec rv" style="--d:${i + 1}">${cover(b, { w: "clamp(92px,26vw,170px)", r: i % 2 ? 3 : -3, big: true })}<div><div class="rec-tag"><span class="n">0${i + 1}</span> <span class="sticker" style="--sbg:${KIND_COLOR[r.kind]};--r:${i % 2 ? 2 : -2}deg">${KIND[r.kind]}</span></div><h3>${esc(r.c.title)}</h3><p class="by">${esc(r.c.author)}</p><p>${esc(r.reason)}</p></div></article>`;
    }).join("");
    return S("recs", "t-cream", "light", `
      <div class="inner" style="gap:22px;padding-bottom:calc(var(--pad) * 1.6)">
        <span class="kicker rv" style="--d:0">14 · next year</span>
        <h2 class="huge xerox">${kin(`FIVE FOR\n{${s.year + 1}.|pinkword}`)}</h2>
        <p class="lede serif rv" style="--d:3">Matched to what you actually read and rated, not what's trending.</p>
        <p class="scroll-hint rv" style="--d:4"><span>scroll for all five</span> <i aria-hidden="true">↓</i></p>
        <div class="rec-list">${items || `<p class="serif verdict">We ran out of books to suggest. That's... a first.</p>`}</div>
        <div class="row rv" style="--d:7;margin-top:10px"><button class="btn pink" data-act="next" type="button">My year at a glance →</button><button class="btn ghost" data-card="recs" type="button">Save this ↓</button></div>
        <p class="note">Picks come from our small starter catalog plus hand-tagged genres and tropes. A vibe match, not a promise.</p>
      </div>`, { scroll: true });
  }

  // Summary card views: two lists side by side. The default depends on what the reader reads.
  const SUM_LABELS = { "authors-tropes": "Authors + tropes", "authors-genres": "Authors + genres", books: "Best + biggest books", months: "Months + series" };
  const shortT = (b) => b.titleClean.split(/[:(]/)[0].trim();
  function sumViewKeys(s) {
    const keys = [];
    if (s.tropes.length >= 3 && s.tropeBooks >= 3) keys.push("authors-tropes");
    keys.push("authors-genres");
    if (s.rated >= 3 || s.pagesKnown >= 3) keys.push("books");
    if (s.maxMonth >= 1) keys.push("months");
    return keys;
  }
  function sumDefault(s) {
    const fam = s.topGenre ? familyOf(s.topGenre.name) : "";
    const tropey = ["romantasy", "cozy", "dark", "sports", "rom", "thrill", "horror", "scifi", "dystopia", "ya"].includes(fam);
    return tropey && sumViewKeys(s).includes("authors-tropes") ? "authors-tropes" : "authors-genres";
  }
  function sumView(s, key) {
    const authors = ["Top authors", s.authors.slice(0, 5).map((a) => [a.name, a.count > 1 ? "×" + a.count : ""])];
    if (key === "authors-tropes") return [authors, ["Top tropes", s.tropes.slice(0, 5).map((t) => [t.name, "×" + t.count])]];
    if (key === "books") {
      const top = s.read.filter((b) => b.rating).sort((a, b) => b.rating - a.rating || (b.avgRating || 0) - (a.avgRating || 0)).slice(0, 5).map((b) => [shortT(b), b.rating + "★"]);
      const big = s.read.filter((b) => b.pages).sort((a, b) => b.pages - a.pages).slice(0, 5).map((b) => [shortT(b), fmt(b.pages) + "p"]);
      return [["Top rated", top], ["Biggest reads", big]];
    }
    if (key === "months") {
      const months = s.perMonth.map((bk, i) => [MONTHS[i], bk.length]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([m, c]) => [m, "×" + c]);
      const series = (s.series || []).slice(0, 5).map((x) => [x.name, "×" + x.count]);
      return [["Busiest months", months], series.length ? ["Top series", series] : authors];
    }
    return [authors, ["Top genres", s.genres.slice(0, 5).map((g) => [g.name, g.share + "%"])]];
  }
  const sumColsHtml = (s, key) => sumView(s, key).map(([t, rows]) => `<div><h3>${esc(t)}</h3><ol>${rows.map(([l, r], i) => `<li><span class="n">${i + 1}</span><span class="l">${esc(l)}</span><span class="r">${esc(r)}</span></li>`).join("")}</ol></div>`).join("");

  function sSummary(s, recs) {
    const picks = (s.fives.length >= 5 ? s.fives : s.read).slice(0, 5);
    const covs = picks.map((b, i) => cover(b, { w: "clamp(52px,calc((100vw - 110px) / 5.3),120px)", r: i % 2 ? 3 : -3, big: false })).join("");
    state.view = sumDefault(s);
    const keys = sumViewKeys(s);
    const chips = keys.length > 1 ? `<div class="sum-chips rv" style="--d:3" role="group" aria-label="Choose what to show">${keys.map((k) => `<button type="button" class="sum-chip${k === state.view ? " on" : ""}" data-view="${k}">${SUM_LABELS[k]}</button>`).join("")}</div>` : "";
    const tiles = [
      ["books read", String(s.n), "var(--acid)"], ["pages", fmt(s.pagesTotal), "var(--pink)"],
      ["avg rating", s.ratingAvg ? s.ratingAvg.toFixed(2) + "★" : "—", "var(--cream)"],
      ["top genre", s.topGenre ? s.topGenre.name : "—", "var(--tang)"],
      ["peak month", MONTHS[s.topMonth], "var(--cream)", `(${s.maxMonth} ${s.maxMonth === 1 ? "book" : "books"})`],
      [s.tropes[0] ? "top trope" : "hours read", s.tropes[0] ? s.tropes[0].name : fmt(s.hours), "var(--acid)"],
    ].map(([l, v, c, sub]) => `<div class="sum-tile" style="--tc:${c}"><b style="--len:${Math.max(...String(v).split(/\s+/).map((w) => w.length), 4)}">${esc(v)}</b>${sub ? `<em>${esc(sub)}</em>` : ""}<small>${l}</small></div>`).join("");
    return S("summary", "t-violet", "dark", `
      <div class="inner" style="gap:18px;padding-bottom:calc(var(--pad) * 1.6)">
        <span class="kicker rv" style="--d:0;color:var(--acid)">15 · my year, in one screen</span>
        <div class="sum-who rv" style="--d:1"><span class="sticker" style="--sbg:var(--pink);--sfg:var(--ink);--r:-2deg">my reading personality</span>
          <h2 class="huge sum-name">${esc(s.personality.name.toUpperCase())}</h2>${s.personality.tag ? `<p class="serif sum-tag">${esc(s.personality.tag)}</p>` : ""}</div>
        <div class="sum-covers rv" style="--d:2">${covs}</div>
        <p class="scroll-hint rv" style="--d:3"><span>scroll for your full stats</span> <i aria-hidden="true">↓</i></p>
        ${chips}
        <div class="sum-cols rv" style="--d:3">${sumColsHtml(s, state.view)}</div>
        <div class="sum-tiles rv" style="--d:4">${tiles}</div>
        <div class="sum-actions rv" style="--d:5"><button class="btn share-big" data-card="summary" type="button"><span>Share this card</span><i aria-hidden="true">↑</i></button><button class="btn" data-card="summary" data-mode="download" type="button">Download ↓</button><button class="btn ghost" data-act="restart" type="button">Start over</button></div>
      </div>`, { scroll: true });
  }

  function buildScreens(s, recs) {
    const list = [sIntro(s), sCount(s)];
    if (s.pagesKnown >= 1) list.push(sPages(s));
    if (s.maxMonth >= 1) list.push(sMonth(s));
    if (s.rated >= 1) list.push(sRating(s));
    if (s.crowdKnown >= 3) list.push(sCrowd(s));
    if (s.fives.length >= 1) list.push(sFives(s));
    if (s.pagesKnown >= 3 && s.longest) list.push(sLength(s));
    list.push(sAuthor(s));
    if (s.topSeries && (s.topSeries.count >= 2 || s.seriesShare >= 30)) list.push(sSeries(s));
    if (s.genreKnown >= 3) list.push(sGenre(s));
    if (s.tropes.length >= 3 && s.tropeBooks >= 3) list.push(sTropes(s));
    if (s.datedCount >= 3 && s.oldest && s.newest && s.newest.pubYear - s.oldest.pubYear >= 5) list.push(sAge(s));
    list.push(sPersona(s), sRecs(s, recs), sSummary(s, recs));
    return list;
  }

  /* ───────── story controller ───────── */
  const Story = {
    idx: -1, list: [], els: [], token: 0,
    mount(list) {
      this.list = list;
      const host = $("#screens");
      host.innerHTML = list.map((sc) => `<section class="screen ${sc.theme} s-${sc.id} ${sc.scroll ? "scroll" : ""}" data-ui="${sc.ui}" aria-label="${sc.id}">${sc.html}</section>`).join("");
      this.els = [...host.children];
      $("#progress").innerHTML = list.map((sc, k) => `<i role="button" tabindex="0" data-i="${k}" aria-label="Go to page ${k + 1}"></i>`).join("");
      this.idx = -1;
    },
    go(i) {
      if (i < 0 || i >= this.list.length || i === this.idx) return;
      const cur = this.els[this.idx], nxt = this.els[i], back = i < this.idx, first = this.idx === -1;
      this.els.forEach((e) => e.classList.remove("prev"));
      if (cur) { cur.classList.remove("on", "back", "first"); cur.classList.add("prev"); }
      nxt.classList.remove("prev", "on", "back", "first");
      void nxt.offsetWidth;
      if (back) nxt.classList.add("back");
      if (first || reduce) nxt.classList.add("first");
      nxt.classList.add("on");
      nxt.scrollTop = 0;
      this.idx = i;
      const tok = ++this.token;
      setTimeout(() => { if (tok === this.token && cur) cur.classList.remove("prev"); }, 900);
      [...$("#progress").children].forEach((p, j) => p.classList.toggle("done", j <= i));
      $("#story").dataset.ui = this.list[i].ui; $("#story").dataset.theme = this.list[i].theme;
      $("#restart").hidden = i !== this.list.length - 1;
      $("#story").classList.remove("sc");
      $("#prev").disabled = i === 0; $("#next").disabled = i === this.list.length - 1;
      runCounters(nxt);
      history.replaceState(null, "", location.hash.startsWith("#sample") ? `#sample/${i}` : location.hash.startsWith("#profile") ? `${location.hash.split("/").slice(0, 2).join("/")}/${i}` : location.pathname + location.search);
    },
    next() { this.go(this.idx + 1); }, prev() { this.go(this.idx - 1); },
  };

  function runCounters(root) {
    root.querySelectorAll(".count").forEach((el) => {
      const to = parseFloat(el.dataset.to), dec = +el.dataset.dec || 0;
      if (reduce) { el.textContent = fmt2(to, dec); return; }
      el.textContent = fmt2(0, dec);
      const start = performance.now() + 520, dur = 1500;
      const tick = (t) => {
        if (!root.classList.contains("on")) return;
        const p = Math.min(Math.max((t - start) / dur, 0), 1), e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
        el.textContent = fmt2(to * e, dec);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }
  const fmt2 = (n, dec) => (dec ? n.toFixed(dec) : fmt(n));

  function bindStory() {
    const host = $("#screens");
    let sx = 0, sy = 0, swiped = false;
    host.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; swiped = false; }, { passive: true });
    host.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) { swiped = true; dx < 0 ? Story.next() : Story.prev(); }
    }, { passive: true });
    host.addEventListener("click", (e) => {
      if (swiped) { swiped = false; return; }
      const pi = e.target.closest(".pi");
      if (pi) { const on = pi.classList.contains("lift"); host.querySelectorAll(".pi.lift").forEach((x) => x.classList.remove("lift")); if (!on) pi.classList.add("lift"); return; }
      if (e.target.closest("button,a,input,label,.nolink")) return;
      const scr = e.target.closest(".screen"), x = e.clientX / innerWidth;
      x < 0.3 ? Story.prev() : Story.next();
    });
    host.addEventListener("click", (e) => {
      const chip = e.target.closest(".sum-chip");
      if (chip) { state.view = chip.dataset.view; host.querySelectorAll(".sum-chip").forEach((c) => c.classList.toggle("on", c === chip)); host.querySelector(".sum-cols").innerHTML = sumColsHtml(state.s, state.view); return; }
      const card = e.target.closest("[data-card]");
      if (card) saveCard(card.dataset.card, card, card.dataset.mode);
      if (e.target.closest("[data-act=restart]")) askLeave();
      if (e.target.closest("[data-act=next]")) Story.next();
    });
    document.addEventListener("keydown", (e) => {
      if ($("#story").hidden) return;
      if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key) && !(e.target.closest && e.target.closest("button"))) { e.preventDefault(); Story.next(); }
      else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); Story.prev(); }
    });
    $("#progress").addEventListener("click", (e) => { const b = e.target.closest("i[data-i]"); if (b) Story.go(+b.dataset.i); });
    $("#progress").addEventListener("keydown", (e) => { const b = e.target.closest("i[data-i]"); if (b && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); Story.go(+b.dataset.i); } });
    $("#next").addEventListener("click", () => Story.next());
    $("#prev").addEventListener("click", () => Story.prev());
    $("#restart").addEventListener("click", askLeave);
    const leave = $("#leave");
    $("#homelink").addEventListener("click", (e) => { e.preventDefault(); askLeave(); });
    leave.addEventListener("close", () => { if (leave.returnValue === "go") restart(); leave.returnValue = ""; });
    leave.addEventListener("click", (e) => { if (e.target === leave) leave.close("stay"); });
    $("#screens").addEventListener("scroll", (e) => { if (e.target.classList && e.target.classList.contains("scroll")) e.target.classList.toggle("scrolled", e.target.scrollTop > 30); const st = $("#story"); st.style.setProperty("--topbg", getComputedStyle(e.target).backgroundColor); st.classList.toggle("sc", e.target.scrollTop > 30); }, true);
    $("#savecur").addEventListener("click", (e) => { const sc = Story.list[Story.idx]; if (sc) saveCard(sc.id, e.currentTarget); });
  }

  /* ───────── share cards (canvas) ───────── */
  const wrap = (g, text, x, y, maxW, lh) => {
    const words = text.split(" "); let line = "", yy = y;
    words.forEach((w) => { const t = line ? line + " " + w : w; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, yy); line = w; yy += lh; } else line = t; });
    if (line) g.fillText(line, x, yy);
    return yy + lh;
  };
  const loadImg = (url) => new Promise((res) => { const i = new Image(); i.crossOrigin = "anonymous"; const t = setTimeout(() => res(null), 3500); i.onload = () => { clearTimeout(t); res(i.naturalWidth > 20 ? i : null); }; i.onerror = () => { clearTimeout(t); res(null); }; i.src = url; });

  /* Every screen can be saved as a 1170x2532 PNG (iPhone screen size). Drawn on a canvas in a 1080-wide design space. */
  const CW = 1080, CH = 2337, OUT_W = 1170, OUT_H = 2532;
  const THEMES = {
    "t-violet": { bg: "violet", fg: "cream", ac: "acid", dot: "pink" }, "t-pink": { bg: "pink", fg: "ink", ac: "acid", dot: "violet" },
    "t-acid": { bg: "acid", fg: "ink", ac: "violet", dot: "tang" }, "t-tang": { bg: "tang", fg: "ink", ac: "cream", dot: "pink" },
    "t-cream": { bg: "cream", fg: "ink", ac: "pink", dot: "acid" }, "t-ink": { bg: "ink", fg: "cream", ac: "acid", dot: "pink" },
  };
  const THEME_OF = { intro: "t-violet", count: "t-pink", pages: "t-tang", month: "t-acid", rating: "t-cream", crowd: "t-ink", fives: "t-violet", length: "t-pink", author: "t-acid", series: "t-violet", genre: "t-ink", tropes: "t-cream", age: "t-acid", persona: "t-pink", recs: "t-cream", summary: "t-violet" };
  const shortTitle = (b) => b.titleClean.split(/[:(]/)[0].trim();

  function cardSpec(id) {
    const s = state.s, n = s.n, books = (n === 1 ? "book" : "books");
    const dist = s.ratingDist ? s.ratingDist.map((c, i) => c ? `${i + 1}★ ×${c}` : null).filter(Boolean).reverse().slice(0, 3).join("  ·  ") : "";
    const top = (arr, k = 5) => arr.slice(0, k);
    const specs = {
      intro: { kicker: `So. About your ${s.year}. I read`, big: String(n), head: n === 1 ? "BOOK." : "BOOKS.", line: `${s.pagesTotal ? fmt(s.pagesTotal) + " pages. " : ""}Not that I'm counting.`, covers: top(s.read, 4) },
      count: { kicker: "The damage", big: String(n), head: n === 1 ? "BOOK." : "BOOKS.", line: s.personality.name, covers: top(s.read, 4) },
      pages: { kicker: "The weight", big: fmt(s.pagesTotal), head: "PAGES.", line: `About ${fmt(s.hours)} hours of reading. Roughly ${fmt(lbs(s.pagesTotal))} lbs of paperbacks.`, covers: top(s.read.filter((b) => b.pages).sort((a, b) => b.pages - a.pages), 4) },
      month: { kicker: "Peak chaos", big: (MONTHS[s.topMonth] || "").toUpperCase(), bigMax: 330, head: `${s.maxMonth} ${s.maxMonth === 1 ? "BOOK" : "BOOKS"}`, line: s.topMonthPages ? `${fmt(s.topMonthPages)} pages in a single month.` : "", covers: top(s.topMonthBooks, 4) },
      rating: { kicker: "The verdict", big: s.ratingAvg ? s.ratingAvg.toFixed(1) + "★" : "—", head: "AVERAGE RATING", line: dist || `${s.rated} books rated`, covers: top(s.fives, 4) },
      crowd: { kicker: "You vs. the internet", big: s.crowdKnown ? s.ratingAvg.toFixed(2) : "—", head: `VS. ${s.crowdKnown ? s.crowdAvg.toFixed(2) : "—"} ON GOODREADS`, line: s.ratingAvg - s.crowdAvg > 0.15 ? "Nicer than the internet." : s.ratingAvg - s.crowdAvg < -0.15 ? "Harsher than the crowd. Respect." : "Basically the hive mind. Suspicious.", covers: s.hotTake ? [s.hotTake.b] : [] },
      fives: { kicker: "The good stuff", big: String(s.fives.length), head: "FIVE-STAR BOOKS", line: `${Math.round(s.fiveShare * 100)}% of everything I rated.`, covers: top(s.fives, 4) },
      length: { kicker: "The heft", big: fmt(s.pagesAvg || 0), head: "PAGES, ON AVERAGE", line: s.longest ? `Longest: ${shortTitle(s.longest)} (${fmt(s.longest.pages)}p)${s.shortest ? `. Shortest: ${shortTitle(s.shortest)} (${fmt(s.shortest.pages)}p).` : "."}` : "", covers: [s.longest, s.shortest].filter(Boolean) },
      author: { kicker: "My person", big: s.topAuthor.count > 1 ? "×" + s.topAuthor.count : "", head: s.topAuthor.name.toUpperCase(), line: authorQuip(s.topAuthor), covers: top(s.topAuthor.books, 4) },
      series: s.topSeries ? { kicker: "Series brain", big: s.seriesShare + "%", head: s.topSeries.name.toUpperCase(), line: `of my year was series. ${s.topSeries.count} books of ${s.topSeries.name}.`, covers: top(s.topSeries.books, 4) } : null,
      genre: { kicker: "My lanes", big: s.topGenre ? s.topGenre.share + "%" : "", head: s.topGenre ? s.topGenre.name.toUpperCase() : "", listTitle: "MY TOP GENRES", list: top(s.genres).map((g) => [g.name, g.share + "%"]), covers: [] },
      tropes: { kicker: "The recurring plot", head: s.tropes[0] ? trCard(s.tropes[0].name) : "", fitLines: 4, listTitle: `MY TOP ${Math.min(5, s.tropes.length)} TROPES`, list: top(s.tropes).map((t) => [t.name, "×" + t.count]), line: "Tropes are vibes, not science.", covers: [] },
      age: { kicker: "Time travel", big: "", head: s.oldest && s.newest ? `FROM ${s.oldest.pubYear} TO ${s.newest.pubYear}.` : "", line: s.oldest ? `${shortTitle(s.oldest)} is ${s.year - s.oldest.pubYear} years old.` : "", covers: [s.oldest, s.newest].filter(Boolean) },
      persona: { kicker: "My reading personality is", head: s.personality.name.toUpperCase(), line: s.personality.line, tiles: [["pages", fmt(s.pagesTotal)], [s.ratingAvg ? "avg rating" : "books", s.ratingAvg ? s.ratingAvg.toFixed(1) + "★" : String(n)]], covers: top(s.fives.length ? s.fives : s.read, 4) },
      recs: { kicker: `Five for ${s.year + 1}`, head: "MY NEXT READS", list: state.recs.map((r) => [r.c.title, r.c.author]), listSmall: true, covers: [] },
      summary: { type: "summary" },
    };
    return specs[id] || null;
  }

  const coverSrc = (b) => {
    const id = (window.COVERS || {})[covKey(b)] || covCache[covKey(b)];
    if (id) return covUrl(id, false);
    const isbn = (b.isbn || "").replace(/[^0-9X]/gi, "");
    return isbn.length === 10 || isbn.length === 13 ? `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false` : null;
  };

  async function renderCard(id, useImgs) {
    const s = state.s, spec = cardSpec(id);
    if (!spec) return null;
    const th = THEMES[THEME_OF[id]], BG = HEX[th.bg], FG = HEX[th.fg], AC = HEX[th.ac], DOT = HEX[th.dot];
    const c = document.createElement("canvas"); c.width = OUT_W; c.height = OUT_H;
    const g = c.getContext("2d"); g.scale(OUT_W / CW, OUT_W / CW);
    try { await Promise.all(["900 100px Archivo", "italic 400 60px 'Instrument Serif'", "700 40px Caveat", "800 30px Archivo", "900 60px Fraunces", "italic 900 60px Fraunces"].map((f) => document.fonts.load(f))); } catch (e) { /* system fonts */ }
    const font = (w, px, fam = "Archivo, 'Arial Black', Impact, sans-serif", st = "", cond = true) => { g.font = `${st} ${w} ${px}px ${fam}`; try { g.fontStretch = cond ? "ultra-condensed" : "normal"; } catch (e) { /* unsupported */ } };
    const serif = (px) => font(400, px, "'Instrument Serif', Georgia, serif", "italic", false);
    const fitSize = (text, max, w, wt = 900) => { font(wt, 100); const m = g.measureText(text).width || 1; return Math.min(max, Math.floor(100 * w / m)); };
    const imgs = {};
    const need = [];
    const addNeed = (b) => { if (b && !imgs[b.key + "|"] && useImgs && state.covers) { const src = coverSrc(b); if (src) { imgs[b.key + "|"] = 1; need.push([b, src]); } } };
    const spots = [].concat(spec.covers || [], spec.type === "summary" ? coverPicks(s) : []);
    spots.forEach(addNeed);
    await Promise.all(need.map(async ([b, src]) => { imgs[b.key + "|"] = await loadImg(src); }));
    let art = null;
    if (spec.type === "summary") {
      // illustration file in assets/personas/<slug>.webp|png; if there isn't one the card just has no art
      const slug = s.personality.name.replace(/^The /i, "").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      for (const ext of ["webp", "png"]) { art = await loadImg(`assets/personas/${slug}.${ext}`); if (art) break; }
    }
    const hasImg = (b) => { const im = b && imgs[b.key + "|"]; return !!(im && im.naturalWidth); };
    const drawCover = (b, x, y, w, rot) => {
      if (!hasImg(b)) return; // no real cover: leave it out rather than draw a stand-in
      const h = w * 1.5, hh = hash(b.title + b.author), pal = PAL[hh % PAL.length], im = imgs[b.key + "|"];
      g.save(); g.translate(x + w / 2, y + h / 2); g.rotate((rot * Math.PI) / 180); g.translate(-w / 2, -h / 2);
      g.fillStyle = HEX.ink; g.fillRect(9, 9, w, h);
      if (im && im.naturalWidth) g.drawImage(im, 0, 0, w, h);
      else { g.fillStyle = HEX[pal[0]]; g.fillRect(0, 0, w, h); g.strokeStyle = HEX[pal[1]]; g.lineWidth = Math.max(3, w * 0.025); g.lineJoin = "round"; g.lineCap = "round";
        const cx = w / 2, cy = h * 0.3, r = w * 0.17; g.beginPath(); g.moveTo(cx - r, cy - r * 1.2); g.lineTo(cx + r, cy - r * 1.2); g.lineTo(cx + r, cy + r * 1.2); g.lineTo(cx, cy + r * 0.7); g.lineTo(cx - r, cy + r * 1.2); g.closePath(); g.stroke();
        g.fillStyle = HEX[pal[1]]; font(900, Math.round(w * 0.15)); let ty = h * 0.55; g.textAlign = "center";
        const words = shortTitle(b).toUpperCase().slice(0, 40); const wr = (t) => { const ws = t.split(" "); let line = ""; const out = []; ws.forEach((w2) => { const tt = line ? line + " " + w2 : w2; if (g.measureText(tt).width > w * 0.84 && line) { out.push(line); line = w2; } else line = tt; }); out.push(line); return out; };
        wr(words).slice(0, 3).forEach((l) => { g.fillText(l, w / 2, ty); ty += w * 0.16; }); g.textAlign = "left"; }
      g.strokeStyle = HEX.ink; g.lineWidth = 6; g.strokeRect(0, 0, w, h); g.restore();
    };
    const wrapText = (text, x, y, maxW, lh) => { const words = String(text).split(" "); let line = ""; words.forEach((w) => { const t = line ? line + " " + w : w; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); line = w; y += lh; } else line = t; }); if (line) { g.fillText(line, x, y); y += lh; } return y; };

    // background + halftone
    g.fillStyle = BG; g.fillRect(0, 0, CW, CH);
    g.fillStyle = DOT; g.globalAlpha = 0.5;
    for (let y = 0; y < 600; y += 36) for (let x = CW - 600; x < CW; x += 36) { const d = Math.hypot(x - CW, y) / 600; if (d < 1) { g.beginPath(); g.arc(x, y, 12 * (1 - d), 0, 7); g.fill(); } }
    g.globalAlpha = 1;
    // header: brand + year chip
    const wm = (w, st, t) => { g.font = `${st} 900 ${w}px Fraunces, Georgia, serif`; return t; };
    let wx = 72; const wy = 130, wsz = 76;
    const ER = { violet: [HEX.acid, 0], pink: [HEX.cream, 1], acid: [HEX.violet, 0], tang: [HEX.cream, 1], cream: [HEX.pink, 0], ink: [HEX.pink, 0] }[th.bg] || [HEX.pink, 0];
    [["normal", "read", FG], ["italic", "(er)", ER[0]], ["normal", " receipts", FG]].forEach(([st, t, col]) => { wm(wsz, st, t); g.fillStyle = col; if (col === ER[0] && ER[1] && st === "italic") { g.save(); g.lineJoin = "round"; g.lineWidth = 7; g.strokeStyle = HEX.ink; g.strokeText(t, wx, wy); g.restore(); } g.fillText(t, wx, wy); wx += g.measureText(t).width - (t === "read" ? 0 : 0); });
    const bw = wx - 72;
    g.save(); g.translate(72 + bw + 30, 76); g.rotate(-0.07); g.fillStyle = HEX.ink; g.fillRect(6, 6, 150, 70); g.fillStyle = HEX.acid; g.fillRect(0, 0, 150, 70); g.strokeStyle = HEX.ink; g.lineWidth = 5; g.strokeRect(0, 0, 150, 70);
    g.fillStyle = HEX.ink; font(900, 56); g.textAlign = "center"; g.fillText(String(s.year), 75, 56); g.textAlign = "left"; g.restore();

    let y = 290;
    if (spec.type === "summary") return drawSummary(g, c, { s, FG, AC, BG, font, serif, fitSize, drawCover, wrapText, coverPicks, hasImg, art });
    // kicker
    g.fillStyle = id === "persona" ? HEX.ink : AC; font(800, 36, "Archivo, sans-serif", "", false); g.fillText(spec.kicker.toUpperCase().split("").join(String.fromCharCode(8202)), 72, y); y += 40;
    // big number / word
    if (spec.big) { const sz = fitSize(spec.big, spec.bigMax || 560, 936); font(900, sz); g.fillStyle = id === "persona" ? HEX.ink : AC; g.fillText(spec.big, 64, y + sz * 0.88); y += sz * 0.94 + Math.max(sz * 0.04, g.measureText(spec.big).actualBoundingBoxDescent || 0) + 10; }
    // headline
    if (spec.head) {
      const maxH = spec.big ? 150 : 210; font(900, 100); const words = spec.head.split(" ");
      const wrapAt = (sz0) => { const out = []; let cur = ""; words.forEach((w) => { const t = cur ? cur + " " + w : w; font(900, sz0); if (g.measureText(t).width > 936 && cur) { out.push(cur); cur = w; } else cur = t; }); out.push(cur); return out; };
      let hs = maxH, lines = wrapAt(hs); if (spec.fitLines) { while (lines.length > spec.fitLines && hs > 70) { hs -= 4; lines = wrapAt(hs); } }
      let sz = hs; lines.forEach((l) => { sz = Math.min(sz, fitSize(l, hs, 936)); });
      font(900, sz); g.fillStyle = FG; y += sz * 0.08; lines.forEach((l) => { y += sz * 0.9; g.fillText(l, 72, y); y += sz * 0.04; });
    }
    y += 40;
    if (spec.listTitle && spec.list && spec.list.length) {
      y += 30;
      font(900, 32, "Archivo, sans-serif", "", false); const lw = g.measureText(spec.listTitle).width + 48;
      g.save(); g.translate(72, y + 14); g.rotate(-0.02); g.fillStyle = HEX.ink; g.fillRect(6, 6, lw, 60); g.fillStyle = AC; g.fillRect(0, 0, lw, 60); g.strokeStyle = HEX.ink; g.lineWidth = 5; g.strokeRect(0, 0, lw, 60);
      g.fillStyle = HEX.ink; g.fillText(spec.listTitle, 24, 42); g.restore(); y += 100;
    }
    // list rows
    if (spec.list && spec.list.length) {
      spec.list.forEach(([l, r], i) => {
        const sm = spec.listSmall, base = sm ? 64 : 80, maxW = sm ? 936 : 720;
        g.fillStyle = i === 0 ? AC : FG;
        // fit the label on one line by shrinking; drop a ":" subtitle; else wrap to two lines
        let label = String(l).toUpperCase(), lines = null, lsz = base;
        const oneLine = (t) => { const z = fitSize(t, base, maxW); return z >= 46 ? z : 0; };
        if (!(lsz = oneLine(label)) && label.includes(":")) { label = label.split(":")[0].trim(); lsz = oneLine(label); }
        if (lsz) lines = [label];
        else {
          lsz = 54; const words = label.split(" "); const longest = Math.max(...words.map((w0) => fitSize(w0, 54, maxW))); lsz = Math.max(36, Math.min(54, longest));
          font(900, lsz); lines = []; let cur = "";
          words.forEach((w0) => { const t = cur ? cur + " " + w0 : w0; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w0; } else cur = t; }); lines.push(cur);
          if (lines.length > 2) { let two = lines.slice(0, 2); lines = [two[0], two[1]]; while (g.measureText(lines[1] + "…").width > maxW && lines[1].length > 3) lines[1] = lines[1].slice(0, -1); lines[1] = lines[1].trimEnd() + "…"; }
        }
        font(900, lsz);
        const lh = Math.round(lsz * 0.92), extra = (lines.length - 1) * lh;
        lines.forEach((ln, k) => g.fillText(ln, 72, y + 70 + k * lh));
        if (sm) { serif(40); g.fillStyle = FG; g.fillText(String(r), 76, y + 118 + extra); y += 150 + extra; } else { font(700, 52, "Caveat, cursive", "", false); g.textAlign = "right"; g.fillText(String(r), 1008, y + 66); g.textAlign = "left"; g.fillStyle = FG; g.fillRect(72, y + 94 + extra, 936, 5); y += 126 + extra; }
      });
      y += 20;
    }
    // line
    if (spec.line) { g.fillStyle = FG; serif(58); const n = Math.ceil(g.measureText(spec.line).width / 900); if (y + 40 + n * 70 < CH - 150) y = wrapText(spec.line, 72, y + 40, 920, 70) + 10; }
    // tiles
    if (spec.tiles) {
      spec.tiles.forEach(([lab, val], i) => { const x = 72 + i * 480; g.fillStyle = HEX.ink; g.fillRect(x + 10, y + 20, 450, 160); g.fillStyle = i ? HEX.cream : HEX.acid; g.fillRect(x, y + 10, 450, 160); g.strokeStyle = HEX.ink; g.lineWidth = 6; g.strokeRect(x, y + 10, 450, 160);
        g.fillStyle = HEX.ink; { const vs = fitSize(String(val), 84, 402); font(900, vs); } g.fillText(val, x + 24, y + 100); font(800, 26, "Archivo, sans-serif", "", false); g.fillText(lab.toUpperCase(), x + 24, y + 146); });
      y += 200;
    }
    // covers, bottom-anchored
    const cv = (spec.covers || []).filter(hasImg).slice(0, 3);
    if (cv.length) {
      const gap = 26, room = CH - 170 - (y + 30), w = Math.min(290, Math.floor((936 - gap * (cv.length - 1)) / cv.length), Math.floor((room - 40) / 1.5)), h = w * 1.5, total = cv.length * w + (cv.length - 1) * gap;
      const x0 = 72 + (936 - total) / 2, by = y + 30 + Math.max(0, (room - h - 40) / 2);
      if (w >= 120) cv.forEach((b, i) => drawCover(b, x0 + i * (w + gap), by + (i % 2) * 12, w, (i % 2 ? 1 : -1) * (2 + i)));
    }
    g.fillStyle = FG; font(700, 46, "Caveat, cursive", "", false); g.fillText("my year in books, receipts attached", 72, CH - 72);
    return c;
  }

  const coverPicks = (s) => (s.fives.length >= 5 ? s.fives : s.read).slice(0, 5);

  function drawSummary(g, c, h) {
    const { s, FG, AC, font, serif, fitSize, drawCover, hasImg, art } = h;
    const LIM = CH - 150; // everything ends above this line, so nothing touches the footer
    let y = 230;
    // persona sticker
    g.save(); g.translate(72, y + 4); g.rotate(-0.03); g.fillStyle = HEX.ink; g.fillRect(6, 6, 560, 64); g.fillStyle = HEX.pink; g.fillRect(0, 0, 560, 64); g.strokeStyle = HEX.ink; g.lineWidth = 5; g.strokeRect(0, 0, 560, 64); g.fillStyle = HEX.ink; font(900, 34, "Archivo, sans-serif", "", false); g.fillText("MY READING PERSONALITY", 24, 44); g.restore(); y += 40;

    // two lists: each label fits in COLW, wraps on spaces and hyphens, max two lines (ellipsis after)
    const [colA, colB] = sumView(s, state.view || sumDefault(s));
    const COLW = 330;
    const rowFit = (label) => {
      const words = String(label).toUpperCase().replace(/-/g, "- ").split(" ").filter(Boolean);
      const sz = Math.max(28, Math.min(...words.map((w) => fitSize(w, 50, COLW))));
      font(900, sz);
      const lines = []; let cur = "";
      words.forEach((w) => { const t = cur ? cur + (cur.endsWith("-") ? "" : " ") + w : w; if (g.measureText(t).width > COLW && cur) { lines.push(cur); cur = w; } else cur = t; });
      lines.push(cur);
      const out = lines.slice(0, 2);
      const clip = (ln, force) => { if (!force && g.measureText(ln).width <= COLW) return ln; let t = ln; while (t.length > 1 && g.measureText(t + "…").width > COLW) t = t.slice(0, -1); return t.trimEnd() + "…"; };
      out[0] = clip(out[0], false); if (out.length > 1) out[1] = clip(out[1], lines.length > 2);
      return { sz, lines: out };
    };
    const fitsA = colA[1].map(([l]) => rowFit(l)), fitsB = colB[1].map(([l]) => rowFit(l));
    let k = 1; // row-height squeeze, only used when space is tight
    const rowsH = (f) => f.reduce((a, r) => a + (r.lines.length > 1 ? 150 : 98) * k, 0);
    const colsH = () => 20 + Math.max(rowsH(fitsA), rowsH(fitsB));
    const TILES = 2 * 210 + 22;
    let reco = state.recs && state.recs.length ? 110 : 0, gapA = 50, gapB = 70, gapC = 30;
    const tail = () => gapA + TILES + gapB + colsH() + gapC + reco;

    if (art) {
      const avail = LIM - y - tail() - 30;
      const ar = (art.naturalWidth || 1) / (art.naturalHeight || 1), wide = ar > 1.25;
      let dw = wide ? 540 : Math.min(520, Math.max(300, avail)), dh = dw / ar; if (dh > avail) { dh = Math.max(200, avail); dw = dh * ar; }
      const rowH = Math.max(dh, Math.min(avail, 560)), ay = y + 30 + (rowH - dh) / 2;
      const tx = 76, tw2 = 1008 - dw - 40 - tx, wrapL = (str, mw) => { const out = []; let cur = ""; str.replace(/-/g, "- ").split(" ").forEach((w) => { const tt = cur ? cur + (cur.endsWith("-") ? "" : " ") + w : w; if (g.measureText(tt).width > mw && cur) { out.push(cur); cur = w; } else cur = tt; }); out.push(cur); return out; };
      const tag = s.personality.tag || ""; let tsz = 50, tl = [];
      if (tag) for (; tsz > 28; tsz -= 2) { serif(tsz); tl = wrapL(tag, tw2); if (tl.length <= 2 && tl.every((l) => g.measureText(l).width <= tw2)) break; }
      const tagH = tag ? 20 + tl.length * tsz * 1.1 : 0;
      const nm = s.personality.name.toUpperCase(); let nsz = 110, lines = [];
      for (; nsz > 34; nsz -= 2) { font(900, nsz); lines = wrapL(nm, tw2); if (lines.every((l) => g.measureText(l).width <= tw2) && lines.length * nsz * 0.98 + tagH <= rowH - 20) break; }
      const blockH = lines.length * nsz * 0.98 + tagH, by = Math.max(y + 30, y + 30 + (rowH - blockH) / 2);
      g.save(); if (!wide) { g.translate(1008 - dw / 2, ay + dh / 2); g.rotate(-0.03); g.drawImage(art, -dw / 2, -dh / 2, dw, dh); } else g.drawImage(art, 1008 - dw, ay, dw, dh); g.restore();
      font(900, nsz); g.fillStyle = AC; lines.forEach((l, i) => g.fillText(l, tx - 4, by + nsz * 0.9 + i * nsz * 0.98));
      if (tag) { serif(tsz); g.fillStyle = FG; tl.forEach((l, i) => g.fillText(l, tx + 4, by + lines.length * nsz * 0.98 + 20 + tsz * 0.95 + i * tsz * 1.1)); }
      y += 30 + rowH;
    } else {
      // name: one line if it stays big, else the most balanced two-line split
      const nm = s.personality.name.toUpperCase(); let nsz = fitSize(nm, 150, 936), nl = [nm];
      if (nsz < 100) { const ws = nm.split(" "); let best = null; for (let i = 1; i < ws.length; i++) { const L = [ws.slice(0, i).join(" "), ws.slice(i).join(" ")], z = Math.min(...L.map((l) => fitSize(l, 130, 936))); if (!best || z > best[0]) best = [z, L]; } if (best && best[0] > nsz) { nsz = best[0]; nl = best[1]; } }
      y += 50; font(900, nsz); g.fillStyle = AC; nl.forEach((l, i) => g.fillText(l, 72, y + nsz * 0.9 + i * nsz * 0.98)); y += nl.length * nsz * 0.98 + 10;
      if (s.personality.tag) { serif(50); g.fillStyle = FG; g.fillText(s.personality.tag, 76, y + 44); y += 64; }
      // cover row, sized to whatever room is left (dropped if it would be too small)
      const picks = coverPicks(s).filter(hasImg), cw = Math.min(172, Math.floor((LIM - y - tail() - 50) / 1.5));
      if (picks.length && cw >= 100) { const gap = 16, tot = picks.length * cw + (picks.length - 1) * gap, x0 = 72 + (936 - tot) / 2; picks.forEach((b, i) => drawCover(b, x0 + i * (cw + gap), y + 30 + (i % 2) * 12, cw, (i % 2 ? 1 : -1) * 3)); y += 30 + cw * 1.5 + 20; }
    }
    // fit what's left: squeeze list rows, then drop the reco line, then tighten gaps; spread spare room instead of leaving a hole
    let slack = LIM - y - tail();
    if (slack < 0) { const base = colsH() - 20; k = Math.max(0.82, 1 + slack / base); slack = LIM - y - tail(); }
    if (slack < 0 && reco) { reco = 0; slack = LIM - y - tail(); }
    if (slack < 0) { gapA = 30; gapB = 46; gapC = 20; slack = LIM - y - tail(); }
    if (slack > 0) { const ex = Math.min(slack, 360); gapA += ex * 0.3; gapB += ex * 0.3; gapC += ex * 0.4; }
    y += gapA;
    // stat tiles (2 x 3); long values wrap to two lines instead of shrinking to nothing
    const tiles = [["books read", String(s.n)], ["pages", fmt(s.pagesTotal)], ["avg rating", s.ratingAvg ? s.ratingAvg.toFixed(2) + "★" : "—"], ["top genre", s.topGenre ? s.topGenre.name : "—"], ["peak month", `${MONTHS[s.topMonth]} (${s.maxMonth})`], [s.tropes[0] ? "top trope" : "hours read", s.tropes[0] ? s.tropes[0].name : fmt(s.hours)]];
    const tw = 300, th = 210, tg = 22;
    tiles.forEach(([lab, val], i) => { const x = 72 + (i % 3) * (tw + tg), yy = y + Math.floor(i / 3) * (th + tg); const col2 = [HEX.acid, HEX.pink, HEX.cream, HEX.tang, HEX.cream, HEX.acid][i];
      g.fillStyle = HEX.ink; g.fillRect(x + 8, yy + 8, tw, th); g.fillStyle = col2; g.fillRect(x, yy, tw, th); g.strokeStyle = HEX.ink; g.lineWidth = 5; g.strokeRect(x, yy, tw, th);
      g.fillStyle = HEX.ink; const v = String(val).toUpperCase(), sz1 = fitSize(v, 84, tw - 40);
      let two = null; if (sz1 < 56 && v.includes(" ")) { const ws = v.split(" "); for (let j = 1; j < ws.length; j++) { const L = [ws.slice(0, j).join(" "), ws.slice(j).join(" ")], z = Math.min(...L.map((l) => fitSize(l, 56, tw - 40))); if (!two || z > two[0]) two = [z, L]; } if (two && two[0] <= sz1) two = null; }
      if (two) { font(900, two[0]); g.fillText(two[1][0], x + 20, yy + 118 - two[0] * 0.98); g.fillText(two[1][1], x + 20, yy + 118); } else { font(900, sz1); g.fillText(v, x + 20, yy + 110); }
      font(800, 26, "Archivo, sans-serif", "", false); g.fillText(lab.toUpperCase(), x + 20, yy + 170); });
    y += TILES + gapB;
    // two columns: number, then the label with a hanging indent, count on the right
    const col = (title, rows, fits, x) => { g.fillStyle = AC; font(800, 30, "Archivo, sans-serif", "", false); g.fillText(title.toUpperCase(), x, y); let yy = y + 20;
      rows.forEach(([, r], i) => { const { sz, lines } = fits[i]; g.fillStyle = FG;
        font(900, Math.min(sz, 44)); g.fillText(String(i + 1), x, yy + 58);
        font(900, sz); lines.forEach((ln, j) => g.fillText(ln, x + 40, yy + 58 + j * 52));
        if (r) { font(700, 40, "Caveat, cursive", "", false); g.fillStyle = AC; g.textAlign = "right"; g.fillText(r, x + 430, yy + 56); g.textAlign = "left"; }
        yy += (lines.length > 1 ? 150 : 98) * k; }); };
    col(colA[0], colA[1], fitsA, 72); col(colB[0], colB[1], fitsB, 580);
    y += colsH() + gapC;
    // reco line
    if (reco) {
      g.fillStyle = AC; font(800, 30, "Archivo, sans-serif", "", false); g.fillText(`UP NEXT FOR ${s.year + 1}`, 72, y + 20);
      const names = state.recs.slice(0, 3).map((r) => String(r.c.title).split(/[:(]/)[0].trim()); g.fillStyle = FG;
      let line = names[0], sz = 54;
      for (let n = names.length; n >= 1; n--) { const t = names.slice(0, n).join("  ·  "); serif(54); if (g.measureText(t).width <= 936) { line = t; break; } }
      for (sz = 54; sz > 34; sz -= 2) { serif(sz); if (g.measureText(line).width <= 936) break; }
      serif(sz); g.fillText(line, 72, y + 90);
    }
    g.fillStyle = FG; font(700, 46, "Caveat, cursive", "", false); g.fillText("my year in books, receipts attached", 72, CH - 72);
    return c;
  }

  const drawCard = (id, useImgs) => renderCard(id, useImgs);

  async function saveCard(kind, btn, mode) {
    const id = kind === "year" ? "summary" : kind;
    const label = btn.textContent; btn.textContent = "Making it…"; btn.disabled = true;
    try {
      let canvas = await drawCard(id, true), blob;
      if (!canvas) { btn.textContent = "No card for this one"; setTimeout(() => { btn.textContent = label; }, 1500); return; }
      try { blob = await new Promise((r) => canvas.toBlob(r, "image/png")); if (!blob) throw new Error("tainted"); }
      catch (e) { canvas = await drawCard(id, false); blob = await new Promise((r) => canvas.toBlob(r, "image/png")); }
      const file = new File([blob], `read-receipts-${state.s.year}-${id}.png`, { type: "image/png" });
      if (mode !== "download" && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: "My Reader Receipts" }); return; } catch (e) { if (e.name === "AbortError") return; } }
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } finally { btn.textContent = label; btn.disabled = false; }
  }

  // Phones: upload first, instructions tucked into a closed drawer.
  { const hw = document.getElementById("howto"); if (hw) hw.open = true; }

  /* ───────── upload flow ───────── */
  const showErr = (msg) => { const e = $("#err"); e.textContent = msg; e.hidden = false; };
  const LOAD_LINES = ["Counting\nyour books…", "Finding your\nfavorite\ntropes…", "Checking your\nTBR pile…", "Judging your\ntaste\n(lovingly)…", "Picking your\n5 for next\nyear…"];
  const LINE_MS = 5000; // only if loading drags on: swap to the next phrase after this long
  const LOAD_MS = 1600; // minimum time the loading screen shows, so it never just flashes

  function run(text, hashStart, fileDate) {
    $("#err").hidden = true;
    const load = $("#loading"); load.hidden = false;
    let li = 0; $("#loadtext").innerHTML = LOAD_LINES[0].replace(/\n/g, "<br>");
    const bar = $("#loadbar"); bar.style.transition = "none"; bar.style.width = "0%";
    void bar.offsetWidth; bar.style.transition = `width ${reduce ? 50 : LOAD_MS}ms cubic-bezier(.3,.1,.2,1)`; bar.style.width = "100%";
    const timer = setInterval(() => { li = (li + 1) % LOAD_LINES.length; $("#loadtext").innerHTML = LOAD_LINES[li].replace(/\n/g, "<br>"); }, LINE_MS);
    setTimeout(() => {
      try {
        const rows = parseCSV(text);
        if (!rows.length || !("Title" in rows[0]) || !("Author" in rows[0])) throw new Error("That doesn't look like a Goodreads export. We need a CSV with columns like Title, Author, My Rating and Date Read.");
        const books = buildBooks(rows);
        const y = pickYear(books, 2026);
        const s = compute(books, y.year);
        s.fallback = y.fallback; s.askedYear = 2026; s.exportDate = fileDate || null;
        if (!s.n) throw new Error(s.undated ? `We found ${s.undated} ${s.undated === 1 ? "book" : "books"} on your read shelf, but none ${s.undated === 1 ? "has" : "have"} a Date Read. Add dates in Goodreads, re-export, and try again.` : "We didn't find any books on your 'read' shelf. Check that you exported your whole library.");
        state.s = s; state.recs = recommend(s, 5);
        clearInterval(timer);
        open(s, state.recs, hashStart);
        load.hidden = true;
      } catch (e) {
        clearInterval(timer); load.hidden = true; showErr(e.message || "Something went wrong reading that file.");
        $("#start").scrollTo?.(0, 0); window.scrollTo(0, 0);
      }
    }, reduce ? 50 : LOAD_MS);
  }

  function open(s, recs, startIdx = 0) {
    document.body.classList.add("in-story"); $("#yearchip").textContent = s.year;
    $("#start").hidden = true; $("#story").hidden = false;
    Story.mount(buildScreens(s, recs));
    hydrateCovers(); fitScreens();
    Story.go(Math.min(startIdx, Story.list.length - 1));
  }
  function askLeave() {
    const d = $("#leave");
    if (d && d.showModal) d.showModal(); else if (confirm("Leave this story and go back to the homepage?")) restart();
  }

  function restart() {
    $("#story").hidden = true; $("#start").hidden = false; document.body.classList.remove("in-story");
    $("#screens").innerHTML = ""; $("#file").value = ""; state.s = null; window.scrollTo(0, 0);
    history.replaceState(null, "", location.pathname + location.search);
  }

  function bindStart() {
    const drop = $("#drop"), file = $("#file");
    const take = async (f) => {
      if (!f) return;
      if (f.size > 30 * 1024 * 1024) return showErr("That file is huge for a Goodreads export. Are you sure it's the right one?");
      try { run(await f.text(), 0, f.lastModified || null); } catch (e) { showErr("Couldn't read that file."); }
    };
    drop.addEventListener("click", () => file.click());
    drop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); file.click(); } });
    file.addEventListener("change", () => take(file.files[0]));
    ["dragenter", "dragover"].forEach((t) => window.addEventListener(t, (e) => { e.preventDefault(); if (drop.contains(e.target) || e.target === drop) drop.classList.add("over"); }));
    ["dragleave", "drop"].forEach((t) => window.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
    window.addEventListener("drop", (e) => { if (e.dataTransfer && e.dataTransfer.files[0]) take(e.dataTransfer.files[0]); });
    $("#covers").addEventListener("change", (e) => { state.covers = e.target.checked; });
    const grid = $("#sample-grid");
    const tilt = [-1.5, 1, -0.5, 1.5, -1, 0.5];
    grid.innerHTML = (window.SAMPLES || []).map((p, i) => `<button class="sample-card" type="button" data-id="${p.id}" style="--r:${tilt[i % tilt.length]}deg;--sc:var(--${["acid", "pink", "tang", "violet", "acid", "pink"][i % 6]})"><b>${esc(p.name)}</b><span><i>${p.n} books</i> · ${esc(p.blurb)}</span></button>`).join("");
    grid.addEventListener("click", (e) => { const b = e.target.closest(".sample-card"); if (b) loadSample(0, b.dataset.id); });
  }
  async function loadSample(startIdx = 0, id = "fae") {
    try {
      const p = (window.SAMPLES || []).find((x) => x.id === id) || window.SAMPLES[0];
      let text;
      if (p.build) text = p.build();
      else { const r = await fetch(p.csv); if (!r.ok) throw new Error(); text = await r.text(); }
      run(text, typeof startIdx === "number" ? startIdx : 0);
    } catch (e) { showErr("Couldn't load the sample. Open the site through a web server (python3 -m http.server) rather than as a file."); }
  }


  // Safety net: if a screen's content is taller than the window (short phones, small browser windows),
  // shrink it to fit instead of letting the bottom get cut off. Scrolling screens (recs) are left alone.
  // Never break a word across lines: shrink a heading until its longest word fits on one line.
  let measurer;
  function fitWords(root) {
    if (!measurer) { measurer = document.createElement("span"); measurer.setAttribute("aria-hidden", "true"); measurer.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;pointer-events:none"; document.body.appendChild(measurer); }
    root.querySelectorAll("h1, h2, .huge, .big").forEach((el) => {
      if (el.dataset.fs0 === undefined) el.dataset.fs0 = el.style.fontSize || "";
      el.style.fontSize = el.dataset.fs0;
      const avail = el.clientWidth; if (!avail) return;
      const cs = getComputedStyle(el), words = el.innerHTML.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").split(/\s+/).filter(Boolean);
      if (!words.length) return;
      measurer.style.fontFamily = cs.fontFamily; measurer.style.fontWeight = cs.fontWeight; measurer.style.fontStyle = cs.fontStyle; measurer.style.fontSize = cs.fontSize; measurer.style.fontStretch = cs.fontStretch; measurer.style.letterSpacing = cs.letterSpacing; measurer.style.textTransform = cs.textTransform; measurer.style.fontVariationSettings = cs.fontVariationSettings;
      let widest = 0;
      for (const w of words) { measurer.textContent = w; widest = Math.max(widest, measurer.getBoundingClientRect().width); }
      if (widest > avail) el.style.fontSize = (parseFloat(cs.fontSize) * (avail / widest) * 0.97).toFixed(2) + "px";
    });
  }

  var fitScreens = function fitScreens() {
    // measure with the reveal offsets switched off: the 26px "slide in" isn't real overflow
    const host = document.getElementById("screens"); host.classList.add("measuring");
    document.querySelectorAll("#screens .screen:not(.scroll) > .inner").forEach((inner) => {
      inner.style.zoom = ""; inner.style.paddingTop = "";
      fitWords(inner);
      // measure the content's real extent: centred content that's too tall spills out the top as well as the bottom,
      // and scrollHeight only sees the bottom
      const fit = () => {
        const cs = getComputedStyle(inner), zz = parseFloat(inner.style.zoom) || 1; let t = Infinity, b = -Infinity;
        for (const ch of inner.children) { const pos = getComputedStyle(ch).position; if (pos === "absolute" || pos === "fixed") continue; const r = ch.getBoundingClientRect(); if (!r.height) continue; t = Math.min(t, r.top); b = Math.max(b, r.bottom); }
        const have = inner.getBoundingClientRect().height, need = b > t ? (b - t) + (parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)) * zz : 0;
        return Math.max(need, inner.scrollHeight * zz) > have + 1 ? have / Math.max(need, inner.scrollHeight * zz) : 1;
      };
      let z = 1;
      for (let i = 0, r = fit(); i < 6 && r < 1 && z > 0.5; i++, r = fit()) {
        z = Math.max(0.5, z * r * 0.98);
        inner.style.zoom = z.toFixed(3);
        // zoom also shrinks the padding that clears the fixed header, so scale it back up
        inner.style.paddingTop = `calc((max(12px, env(safe-area-inset-top)) + 62px) / ${z.toFixed(3)})`;
      }
    });
    host.classList.remove("measuring");
  }
  const fitScrollScreens = () => document.querySelectorAll("#screens .screen.scroll > .inner").forEach(fitWords);
  const _fit = fitScreens; fitScreens = function () { _fit(); fitScrollScreens(); };
  let fitT; window.addEventListener("resize", () => { clearTimeout(fitT); fitT = setTimeout(fitScreens, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitScreens());

  window.DogUI = { drawCard, state, fitScreens };
  bindStart(); bindStory();
  const m = location.hash.match(/^#sample(?:\/(\d+))?$/), pm = location.hash.match(/^#profile\/([a-z]+)(?:\/(\d+))?$/);
  if (m) loadSample(+(m[1] || 0)); else if (pm) loadSample(+(pm[2] || 0), pm[1]);
})();
