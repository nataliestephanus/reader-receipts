/*
 * Sample reader profiles. SYNTHETIC: real, popular book titles with made-up ratings and dates (seeded),
 * so the site can be demoed without anyone's real history. Each profile builds a CSV in Goodreads' layout
 * and runs it through the same pipeline as an uploaded file.
 * Book rows: "Title|Author|pages|first-published-year|optional shelves".
 */
(function () {
  const COLS = ["Book Id", "Title", "Author", "Author l-f", "Additional Authors", "ISBN", "ISBN13", "My Rating", "Average Rating", "Publisher", "Binding", "Number of Pages", "Year Published", "Original Publication Year", "Date Read", "Date Added", "Bookshelves", "Bookshelves with positions", "Exclusive Shelf", "My Review", "Spoiler", "Private Notes", "Read Count", "Owned Copies"];

  const P = [
    {
      id: "fae", name: "Wings & Wildfire", blurb: "romantasy, dark romance, dragons", csv: "sample/sample-goodreads-export.csv",
    },
    {
      id: "twist", name: "Who Did It, Honestly", blurb: "thrillers, one very suspicious spouse", seed: 11, shelf: "thriller",
      binding: [["Kindle Edition", 8], ["Paperback", 2]], months: [3, 4, 4, 6, 5, 8, 9, 5, 6, 12, 9, 5], ratings: [[3, 3], [4, 6], [5, 3], [2, 1]],
      books: `The Silent Patient|Alex Michaelides|336|2019
The Maidens|Alex Michaelides|352|2021
The Housemaid (The Housemaid, #1)|Freida McFadden|336|2022
The Housemaid's Secret (The Housemaid, #2)|Freida McFadden|416|2023
The Housemaid Is Watching (The Housemaid, #3)|Freida McFadden|400|2024
The Coworker|Freida McFadden|368|2024
The Teacher|Freida McFadden|352|2023
The Inmate|Freida McFadden|400|2024
Gone Girl|Gillian Flynn|432|2012
Sharp Objects|Gillian Flynn|254|2006
Dark Places|Gillian Flynn|368|2009
The Girl on the Train|Paula Hawkins|336|2015
Verity|Colleen Hoover|336|2018
The Guest List|Lucy Foley|320|2020
The Hunting Party|Lucy Foley|368|2018
One of Us Is Lying|Karen M. McManus|368|2017|mystery
And Then There Were None|Agatha Christie|272|1939|mystery
Murder on the Orient Express|Agatha Christie|256|1934|mystery
The Seven Deaths of Evelyn Hardcastle|Stuart Turton|432|2018|mystery
In the Woods|Tana French|429|2007|police-procedural
The Likeness|Tana French|466|2008|police-procedural
The Girl with the Dragon Tattoo|Stieg Larsson|465|2005|crime
Big Little Lies|Liane Moriarty|460|2014|domestic-thriller
Local Woman Missing|Mary Kubica|384|2021|domestic-thriller
The Last Thing He Told Me|Laura Dave|320|2021|domestic-thriller
Behind Closed Doors|B.A. Paris|304|2016|psychological-thriller
The Woman in the Window|A.J. Finn|427|2018|psychological-thriller
Rebecca|Daphne du Maurier|449|1938|gothic
The Thursday Murder Club (Thursday Murder Club, #1)|Richard Osman|382|2020|cozy-mystery
The Man Who Died Twice (Thursday Murder Club, #2)|Richard Osman|400|2021|cozy-mystery
Magpie Murders|Anthony Horowitz|496|2016|mystery
Mexican Gothic|Silvia Moreno-Garcia|301|2020|gothic
The Haunting of Hill House|Shirley Jackson|246|1959|horror
The Cabin at the End of the World|Paul Tremblay|272|2018|horror
Not Quite Dead Yet|Holly Jackson|480|2025|mystery
A Good Girl's Guide to Murder (A Good Girl's Guide to Murder, #1)|Holly Jackson|433|2019|mystery
Good Girl, Bad Blood (A Good Girl's Guide to Murder, #2)|Holly Jackson|448|2020|mystery
The Death of Mrs. Westaway|Ruth Ware|384|2018|mystery
The Turn of the Key|Ruth Ware|352|2019|psychological-thriller`,
      tbr: `The Wife Upstairs|Rachel Hawkins|320|2021
The Paris Apartment|Lucy Foley|368|2022
Sometimes I Lie|Alice Feeney|352|2017`,
    },
    {
      id: "puck", name: "Penalty Box Sweethearts", blurb: "hockey boys, romcoms, one (1) grump", seed: 23, shelf: "romance",
      binding: [["Kindle Edition", 5], ["Paperback", 4], ["Audible Audio", 1]], months: [5, 5, 6, 7, 5, 6, 8, 6, 5, 9, 13, 8], ratings: [[3, 2], [4, 7], [5, 6]],
      books: `Icebreaker (Maple Hills, #1)|Hannah Grace|432|2022|sports-romance, hockey, grumpy-sunshine
Wildfire (Maple Hills, #2)|Hannah Grace|448|2023|sports-romance, hockey
Daydream (Maple Hills, #3)|Hannah Grace|416|2023|sports-romance, hockey
Game Changer (Game Changers, #1)|Rachel Reid|352|2018|hockey, mm-romance
Heated Rivalry (Game Changers, #2)|Rachel Reid|352|2019|hockey, mm-romance, enemies-to-lovers
Tough Guy (Game Changers, #3)|Rachel Reid|352|2020|hockey, mm-romance
The Deal (Off-Campus, #1)|Elle Kennedy|368|2015|hockey, sports-romance, fake-dating
The Mistake (Off-Campus, #2)|Elle Kennedy|368|2015|hockey, sports-romance
The Score (Off-Campus, #3)|Elle Kennedy|368|2016|hockey, sports-romance
The Goal (Off-Campus, #4)|Elle Kennedy|368|2016|hockey, sports-romance
Mile High (Windy City, #1)|Liz Tomforde|470|2022|hockey, sports-romance, grumpy-sunshine
Beach Read|Emily Henry|361|2020|romcom, enemies-to-lovers
People We Meet on Vacation|Emily Henry|364|2021|romcom, friends-to-lovers
Book Lovers|Emily Henry|377|2022|romcom
Happy Place|Emily Henry|400|2023|romcom, second-chance
Funny Story|Emily Henry|384|2024|romcom
Great Big Beautiful Life|Emily Henry|416|2025|romcom
The Love Hypothesis|Ali Hazelwood|384|2021|romcom, fake-dating
Love, Theoretically|Ali Hazelwood|416|2023|romcom, fake-dating
Red, White & Royal Blue|Casey McQuiston|421|2019|mm-romance, enemies-to-lovers
The Unhoneymooners|Christina Lauren|400|2019|romcom, enemies-to-lovers, only-one-bed
The Hating Game|Sally Thorne|384|2016|romcom, enemies-to-lovers
Better Than the Movies|Lynn Painter|384|2021|romcom
The Friend Zone|Abby Jimenez|384|2019|romcom, friends-to-lovers
Twisted Love (Twisted, #1)|Ana Huang|384|2021|romance
Twisted Games (Twisted, #2)|Ana Huang|496|2022|romance, forbidden-love, royalty
Twisted Hate (Twisted, #3)|Ana Huang|384|2022|romance, enemies-to-lovers
Twisted Lies (Twisted, #4)|Ana Huang|480|2022|romance, fake-dating
Flawless (Chestnut Springs, #1)|Elsie Silver|384|2023|small-town, romance
Heartless (Chestnut Springs, #2)|Elsie Silver|384|2023|small-town, romance
Powerless (Chestnut Springs, #3)|Elsie Silver|400|2023|small-town, romance
Reckless (Chestnut Springs, #4)|Elsie Silver|400|2023|small-town, romance
The Spanish Love Deception|Elena Armas|464|2021|romcom, fake-dating
Part of Your World|Abby Jimenez|480|2021|romcom
Reminders of Him|Colleen Hoover|336|2022|romance, second-chance
It Ends with Us|Colleen Hoover|376|2016|romance
Maybe Someday|Colleen Hoover|368|2014|romance
Bride|Ali Hazelwood|416|2024|paranormal-romance, vampires, arranged-marriage
Lessons in Chemistry|Bonnie Garmus|400|2022|historical-fiction
The Seven Husbands of Evelyn Hugo|Taylor Jenkins Reid|389|2017|historical-fiction
Daisy Jones & The Six|Taylor Jenkins Reid|368|2019|contemporary-fiction
Carrie Soto Is Back|Taylor Jenkins Reid|384|2022|sports-romance
The Wedding People|Alison Espach|320|2024|contemporary-fiction
Yellowface|R.F. Kuang|336|2023|contemporary-fiction`,
      tbr: `Love Lettering|Kate Clayborn|352|2019
The Long Game (Game Changers, #6)|Rachel Reid|352|2024
Not in Love|Ali Hazelwood|384|2024`,
    },
    {
      id: "tea", name: "Cozy Dragon Hours", blurb: "cozy fantasy, audiobooks, a cat on the page", seed: 37, shelf: "cozy-fantasy",
      binding: [["Audible Audio", 6], ["Hardcover", 2], ["Paperback", 1]], months: [4, 5, 6, 8, 7, 4, 3, 5, 6, 10, 6, 7], ratings: [[4, 5], [5, 9], [3, 1]],
      books: `Legends & Lattes (Legends & Lattes, #1)|Travis Baldree|292|2022|cozy-fantasy
Bookshops & Bonedust (Legends & Lattes, #0)|Travis Baldree|336|2023|cozy-fantasy
The House in the Cerulean Sea|T.J. Klune|396|2020|cozy-fantasy, found-family
Under the Whispering Door|T.J. Klune|373|2021|cozy-fantasy, found-family
In the Lives of Puppets|T.J. Klune|400|2023|cozy-fantasy, found-family
The Thursday Murder Club (Thursday Murder Club, #1)|Richard Osman|382|2020|cozy-mystery
The Man Who Died Twice (Thursday Murder Club, #2)|Richard Osman|400|2021|cozy-mystery
The Bullet That Missed (Thursday Murder Club, #3)|Richard Osman|400|2022|cozy-mystery
The Last Devil to Die (Thursday Murder Club, #4)|Richard Osman|384|2023|cozy-mystery
A Psalm for the Wild-Built (Monk & Robot, #1)|Becky Chambers|160|2021|cozy-fantasy
A Prayer for the Crown-Shy (Monk & Robot, #2)|Becky Chambers|160|2022|cozy-fantasy
The Long Way to a Small, Angry Planet (Wayfarers, #1)|Becky Chambers|404|2014|space-opera, found-family
Howl's Moving Castle|Diana Wynne Jones|329|1986|cozy-fantasy
The Hobbit|J.R.R. Tolkien|310|1937|fantasy
Anxious People|Fredrik Backman|336|2019|contemporary-fiction
A Man Called Ove|Fredrik Backman|337|2012|contemporary-fiction
Piranesi|Susanna Clarke|272|2020|fantasy
Emily Wilde's Encyclopaedia of Faeries|Heather Fawcett|336|2023|cozy-fantasy
The Spellshop|Sarah Beth Durst|320|2024|cozy-fantasy
A Wizard's Guide to Defensive Baking|T. Kingfisher|304|2020|cozy-fantasy
The Midnight Library|Matt Haig|304|2020|contemporary-fiction`,
      tbr: `Nettle & Bone|T. Kingfisher|256|2022
The Cat Who Saved Books|Sosuke Natsukawa|208|2021
Tress of the Emerald Sea|Brandon Sanderson|384|2023`,
    },
    {
      id: "brain", name: "Big Brain Book Club", blurb: "nonfiction, habits, and facts at dinner", seed: 41, shelf: "nonfiction",
      binding: [["Hardcover", 4], ["Paperback", 4], ["Audible Audio", 3]], months: [8, 6, 5, 5, 4, 4, 3, 3, 5, 4, 4, 9], ratings: [[3, 3], [4, 8], [5, 3], [2, 1]],
      books: `Atomic Habits|James Clear|320|2018|self-help
The Body Keeps the Score|Bessel van der Kolk|464|2014|psychology
Thinking, Fast and Slow|Daniel Kahneman|499|2011|psychology
Sapiens|Yuval Noah Harari|443|2011|history
Educated|Tara Westover|352|2018|memoir
Born a Crime|Trevor Noah|304|2016|memoir
Four Thousand Weeks|Oliver Burkeman|288|2021|self-help
The Psychology of Money|Morgan Housel|252|2020|economics
Freakonomics|Steven D. Levitt|315|2005|economics
Factfulness|Hans Rosling|342|2018|science
Daring Greatly|Brené Brown|320|2012|psychology
The Subtle Art of Not Giving a F*ck|Mark Manson|224|2016|self-help
Man's Search for Meaning|Viktor E. Frankl|165|1946|psychology
Bad Blood|John Carreyrou|352|2018|business
The Let Them Theory|Mel Robbins|256|2024|self-help
Bossypants|Tina Fey|275|2011|humor
Steve Jobs|Walter Isaacson|656|2011|biography`,
      tbr: `Outliers|Malcolm Gladwell|309|2008
Zero to One|Peter Thiel|224|2014
Braiding Sweetgrass|Robin Wall Kimmerer|391|2013`,
    },
    {
      id: "dead", name: "Reading the Syllabus", blurb: "classics only, no notes", seed: 53, shelf: "classics",
      binding: [["Paperback", 6], ["Hardcover", 2], ["Kindle Edition", 2]], months: [6, 4, 5, 6, 5, 7, 8, 7, 5, 5, 6, 6], ratings: [[3, 4], [4, 7], [5, 4], [2, 2]],
      books: `Pride and Prejudice|Jane Austen|279|1813
Emma|Jane Austen|474|1815
Jane Eyre|Charlotte Brontë|532|1847
Wuthering Heights|Emily Brontë|416|1847
Rebecca|Daphne du Maurier|449|1938
The Great Gatsby|F. Scott Fitzgerald|180|1925
Of Mice and Men|John Steinbeck|107|1937
East of Eden|John Steinbeck|601|1952
The Grapes of Wrath|John Steinbeck|464|1939
The Catcher in the Rye|J.D. Salinger|277|1951
1984|George Orwell|328|1949
Animal Farm|George Orwell|112|1945
Brave New World|Aldous Huxley|268|1932
Frankenstein|Mary Shelley|280|1818
Dracula|Bram Stoker|418|1897
The Picture of Dorian Gray|Oscar Wilde|254|1890
Great Expectations|Charles Dickens|505|1861
A Tale of Two Cities|Charles Dickens|489|1859
Crime and Punishment|Fyodor Dostoevsky|545|1866
Anna Karenina|Leo Tolstoy|864|1878
The Count of Monte Cristo|Alexandre Dumas|1276|1844
The Bell Jar|Sylvia Plath|244|1963
Beloved|Toni Morrison|324|1987
The Handmaid's Tale|Margaret Atwood|311|1985
To Kill a Mockingbird|Harper Lee|324|1960
Little Women|Louisa May Alcott|449|1868
Lord of the Flies|William Golding|224|1954`,
      tbr: `Middlemarch|George Eliot|880|1871
Moby-Dick|Herman Melville|635|1851
The Brothers Karamazov|Fyodor Dostoevsky|824|1880`,
    },
  ];

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const pickW = (r, pairs) => { const tot = pairs.reduce((a, p) => a + p[1], 0); let x = r() * tot; for (const [v, w] of pairs) { if ((x -= w) < 0) return v; } return pairs[0][0]; };
  const q = (v) => { const s = String(v == null ? "" : v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

  function toCSV(p) {
    const r = rng(p.seed), rows = [];
    const add = (line, shelf) => {
      const [title, author, pages, year, extra] = line.split("|");
      const m = shelf === "read" ? pickW(r, p.months.map((w, i) => [i + 1, w])) : 0;
      const last = author.split(" ").slice(-1)[0], first = author.split(" ").slice(0, -1).join(" ");
      const o = {
        "Book Id": String(9000000 + Math.floor(r() * 900000)), Title: title, Author: author, "Author l-f": `${last}, ${first}`,
        ISBN: '=""', ISBN13: '=""', "My Rating": shelf === "read" ? pickW(r, p.ratings) : 0,
        "Average Rating": (3.7 + r() * 0.65).toFixed(2), Publisher: "", Binding: pickW(r, p.binding), "Number of Pages": pages,
        "Year Published": year, "Original Publication Year": year, "Date Read": shelf === "read" ? `2026/${String(m).padStart(2, "0")}/${String(1 + Math.floor(r() * 27)).padStart(2, "0")}` : "",
        "Date Added": "2025/12/20", Bookshelves: shelf === "read" ? (extra || p.shelf) : "", "Exclusive Shelf": shelf, "Read Count": shelf === "read" ? 1 : 0, "Owned Copies": 0,
      };
      rows.push(COLS.map((c) => q(o[c])).join(","));
    };
    p.books.split("\n").filter(Boolean).forEach((l) => add(l, "read"));
    (p.tbr || "").split("\n").filter(Boolean).forEach((l) => add(l, "to-read"));
    return COLS.join(",") + "\n" + rows.join("\n") + "\n";
  }

  window.SAMPLES = P.map((p) => ({ id: p.id, name: p.name, blurb: p.blurb, n: p.csv ? 64 : p.books.split("\n").filter(Boolean).length, csv: p.csv || null, build: p.csv ? null : () => toCSV(p) }));
})();
