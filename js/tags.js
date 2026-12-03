/*
 * Editorial tag layer. NOT evidence-based.
 * Genre, subgenre and trope labels here are hand-assigned from general knowledge of each author, series
 * or title, so a book we have never seen still gets sorted. They are separate from the catalog's
 * evidence-backed `classification` field, which wins where it exists.
 * Tropes are vibes, not science. The UI says so.
 *
 * Genre structure: ~60 labels. The five biggest reading genres (Romance, Mystery & Thriller, Fantasy,
 * Science Fiction, Historical Fiction; see Book Riot's popularity ranking and Goodreads' most-read-by-genre
 * lists) each get five headline subgenres, listed in TOP_SUBGENRES below. Every label also maps to a
 * "family" in js/engine.js for personality and recommendation matching.
 */
(function () {
  const TOP_SUBGENRES = {
    "Romance": ["Contemporary Romance", "Dark Romance", "Historical Romance", "Paranormal Romance", "Romcom"],
    "Mystery & Thriller": ["Psychological Thriller", "Domestic Thriller", "Cozy Mystery", "Crime", "Police Procedural"],
    "Fantasy": ["Epic Fantasy", "Urban Fantasy", "Dark Fantasy", "Cozy Fantasy", "Romantasy"],
    "Science Fiction": ["Space Opera", "Dystopian", "Hard Sci-Fi", "Cyberpunk", "Post-Apocalyptic"],
    "Historical Fiction": ["WWII Fiction", "Medieval Fiction", "Ancient World", "Regency & Victorian", "American Historical"],
  };

  const A = {}; // author name -> [genre, "trope|trope"]
  const G = (genre, tropes, names) => names.forEach((n) => (A[n] = [genre, tropes]));

  // Fantasy + romantasy
  G("Romantasy", "enemies to lovers|found family|fated mates|chosen one|fae courts", ["Sarah J. Maas"]);
  G("Romantasy", "enemies to lovers|forced proximity|survival|found family|dragons|death games", ["Rebecca Yarros"]);
  G("Romantasy", "forbidden love|slow burn|enemies to lovers|secret identity|vampires", ["Jennifer L. Armentrout"]);
  G("Romantasy", "enemies to lovers|death games|forbidden love|magic school", ["Lauren Roberts", "Alex Aster"]);
  G("Romantasy", "survival|forbidden love|vampires|death games", ["Carissa Broadbent"]);
  G("Romantasy", "enemies to lovers|slow burn|political intrigue", ["Callie Hart", "H.M. Wolfe", "Elizabeth May", "Devney Perry", "Melissa K. Roehrich", "Leena Kazak"]);
  G("Romantasy", "morally grey love interest|forbidden love|gods and monsters", ["Keri Lake", "Amber V. Nicole", "Jacqueline White"]);
  G("Dark Fantasy", "morally grey love interest|captive romance|villain romance", ["Raven Kennedy", "Reece Barden"]);
  G("Romantasy", "fated mates|found family|shifters", ["Sarah A. Parker", "Sable Sorensen"]);
  G("Romantasy", "reverse harem|enemies to lovers|found family|magic school", ["Caroline Peckham"]);
  G("YA Fantasy", "enemies to lovers|arranged marriage|retelling", ["Renée Ahdieh"]);
  G("Dark Fantasy", "slow burn|forbidden love|prophecy|dark bargain", ["Rachel Gillig"]);
  G("Dark Fantasy", "enemies to lovers|slow burn|survival|captive romance|war", ["SenLinYu"]);
  G("YA Fantasy", "enemies to lovers|revenge|forced proximity|fae courts|political intrigue", ["Holly Black"]);
  G("Epic Fantasy", "chosen one|found family|heist|political intrigue", ["Brandon Sanderson"]);
  G("Epic Fantasy", "reluctant hero|chosen one|portal fantasy", ["Stephen R. Donaldson"]);
  G("Cozy Fantasy", "found family|grumpy / sunshine|slow burn|opposites attract", ["T.J. Klune"]);
  G("Comic Fantasy", "unlikely allies|satire|quest", ["Terry Pratchett"]);
  G("Dark Fantasy", "dark bargain|forbidden love|immortality|time travel", ["V.E. Schwab"]);
  G("Fantasy", "forbidden love|dual timeline|time travel", ["Alix E. Harrow"]);
  G("Myth Retelling", "myth retelling|forbidden love|gods and monsters|found family", ["Madeline Miller"]);

  // Dark + mafia + contemporary romance
  G("Dark Romance", "obsessive hero|morally grey love interest|stalker", ["T.L. Smith", "Leigh Rivers", "Navessa Allen", "Sheridan Anne", "Giana Darling", "Harmony West", "Chrissy Hopewell", "Autumn Woods", "Ariel Sullivan", "Kia Carrington-Russell", "Penny Sunday", "Edith Birde", "Clio Evans", "Briana Michaels", "Bar Fridman-Tell", "Kat Singleton", "Meredith Trapp", "Kate Crew", "Tate James", "Liv Zander"]);
  G("Dark Romance", "morally grey love interest|obsessive hero|forced proximity|serial killer|dark humor", ["Brynne Weaver", "Marisa Haartz", "Lauren Biel"]);
  G("Dark Romance", "enemies to lovers|forbidden love|morally grey love interest|touch her and die", ["Rina Kent", "L.J. Shen", "Penelope Douglas", "J.T. Geissinger"]);
  G("Mafia Romance", "mafia|obsessive hero|touch her and die|arranged marriage", ["RuNyx", "Penny Dee", "Sadie Kincaid", "S.J. Tilly", "Danielle Lori"]);
  G("Sports Romance", "sports romance|enemies to lovers|grumpy / sunshine|forced proximity", ["Liz Tomforde", "Lauren Asher"]);
  G("Small-Town Romance", "small town|slow burn|single dad|opposites attract", ["Elsie Silver", "Victoria Wilder"]);
  G("Contemporary Romance", "slow burn|forbidden love|second chance", ["Chloe Walsh", "Christy Schillig"]);
  G("Contemporary Romance", "brother's best friend|grumpy / sunshine|forbidden love|age gap", ["Ana Huang"]);
  G("Contemporary Romance", "billionaire|obsessive hero|opposites attract", ["E.L. James"]);
  G("Romcom", "enemies to lovers|academic rivals|grumpy / sunshine|fake dating|workplace romance", ["Ali Hazelwood"]);
  G("Romcom", "fake dating|forced proximity|grumpy / sunshine|friends to lovers", ["Emily Henry"]);
  G("Romcom", "enemies to lovers|workplace romance|slow burn|rivals to lovers", ["Sally Thorne"]);
  G("Romcom", "grumpy / sunshine|slow burn|holiday romance", ["B.K. Borison"]);

  // Mystery + thriller + horror
  G("Psychological Thriller", "unreliable narrator|twist ending|gaslighting", ["Alex Michaelides", "Colleen Hoover", "Caro Claire Burke", "Gabrielle Sands"]);
  G("Domestic Thriller", "unreliable narrator|twist ending|family secrets|gaslighting", ["Freida McFadden", "Sally Hepworth"]);
  G("Crime", "twist ending|cold case|dual timeline|serial killer", ["Charlie Donlea"]);
  G("Thriller", "race against time|twist ending|conspiracy", ["Dan Brown"]);
  G("Thriller", "twist ending|class divide|revenge", ["Eleanor Catton"]);
  G("Mystery", "locked room|twist ending|whodunit|family secrets", ["Lucy Foley"]);
  G("Cozy Mystery", "mistaken identity|unlikely allies|dark humor|whodunit", ["Elle Cosimano"]);

  // Sci-fi + dystopian
  G("Hard Sci-Fi", "survival|unlikely allies|first contact|space crew", ["Andy Weir", "S.J. Morden"]);
  G("Sci-Fi", "twist ending|time travel|doppelganger", ["Blake Crouch", "Sarah Gailey"]);
  G("Space Opera", "found family|unlikely allies|sentient AI|dark humor", ["Martha Wells"]);
  G("LitRPG", "survival|found family|unlikely allies|death games|dark humor", ["Matt Dinniman"]);
  G("Dystopian", "survival|dystopia|love triangle|rebellion|death games", ["Suzanne Collins"]);
  G("Dystopian", "survival|dystopia|found family|amnesia|rebellion", ["James Dashner"]);
  G("Dystopian", "dystopia|survival|satire", ["Aldous Huxley", "José Saramago"]);
  G("Post-Apocalyptic", "survival|isolation|dystopia", ["Jacqueline Harpman"]);

  // Fiction
  G("Contemporary Fiction", "found family|grumpy / sunshine|grief|redemption arc", ["Fredrik Backman", "Gail Honeyman", "Allen Levi"]);
  G("Literary Fiction", "coming of age|trauma healing|dark academia", ["Hanya Yanagihara", "Donna Tartt", "Lily King"]);
  G("Contemporary Fiction", "coming of age|second chance|rockstar", ["Emma Brodie", "Rebecca Serle"]);
  G("Literary Fiction", "dual timeline|secret identity|family secrets|sisters", ["Brit Bennett"]);
  G("Historical Fiction", "dual timeline|secret identity|forbidden love|family secrets", ["Taylor Jenkins Reid"]);
  G("Historical Fiction", "survival|sisters|war|family secrets", ["Kristin Hannah", "Megan Shade"]);
  G("WWII Fiction", "dual timeline|war|survival|sisters", ["Anthony Doerr"]);
  G("Classics", "revenge|redemption arc|prison break", ["Alexandre Dumas"]);
  G("Classics", "coming of age|class divide|grief", ["F. Scott Fitzgerald", "J.D. Salinger", "John Steinbeck", "Ralph Ellison", "Peter Matthiessen"]);
  G("Classics", "war|grief|survival", ["Tim O'Brien"]);
  G("Classics", "survival|animal companion", ["Jack London"]);
  G("YA Contemporary", "coming of age|found family|class divide", ["S.E. Hinton"]);
  G("YA Contemporary", "coming of age|friends to lovers|grief", ["Jay Asher", "Jesse Andrews", "Ned Vizzini", "Rainbow Rowell"]);
  G("YA Contemporary", "unreliable narrator|twist ending|amnesia|family secrets", ["E. Lockhart"]);
  G("Middle Grade", "survival|coming of age", ["Gary Paulsen", "Katherine Paterson"]);

  // Nonfiction
  G("Memoir", "", ["Anthony Kiedis", "Chanel Miller", "Hillary Rodham Clinton", "Glennon Doyle", "Ruth Klüger"]);
  G("Humor", "", ["Amy Poehler", "Tina Fey", "Jenny Slate", "Judd Apatow"]);
  G("Self-Help", "", ["Mark Manson", "Oliver Burkeman", "Rick Rubin", "Renée C. Bauer", "Kelly Williams Brown"]);
  G("Psychology", "", ["Brené Brown", "Monica Guzmán", "Dennis Braun", "Amanda Ripley", "Malcolm Gladwell"]);
  G("Business", "", ["Sally Helgesen", "Andrew C. Sobel", "John Carreyrou"]);
  G("Economics", "", ["Russell \"Russ\" Roberts", "Morgan Housel", "Steven D. Levitt"]);
  G("History", "", ["Allan M. Brandt", "Christopher R. Browning", "Ibram X. Kendi", "Peter Benson", "Rutger Bregman"]);
  G("Politics", "", ["Caroline Criado Pérez", "Laura Bates", "Katie Watson"]);
  G("Science", "", ["Hans Rosling"]);
  G("Essays", "", ["John Green"]);

  // Per-title overrides where the author default would be wrong. a = author, re = title pattern.
  const T = [
    { a: "Sarah J. Maas", re: /throne of glass|crown of midnight|heir of fire|queen of shadows|empire of storms|tower of dawn|kingdom of ash|assassin'?s blade/i, g: "Epic Fantasy", t: "chosen one|found family|love triangle|revenge|assassin|political intrigue" },
    { a: "Sarah J. Maas", re: /house of (earth|sky|flame)/i, g: "Urban Fantasy", t: "fated mates|found family|enemies to lovers|revenge|mystery" },
    { a: "Devney Perry", re: /clarence manor/i, g: "Mystery", t: "locked room|twist ending|family secrets" },
    { a: "Taylor Jenkins Reid", re: /atmosphere/i, g: "Historical Fiction", t: "forbidden love|space crew|dual timeline" },
    { a: "Andy Weir", re: /martian/i, g: "Hard Sci-Fi", t: "survival|dark humor" },
    { a: "Blake Crouch", re: /dark matter/i, g: "Hard Sci-Fi", t: "twist ending|time travel|doppelganger" },
  ];

  // Books we can recommend that are not in the starter catalog. Same editorial caveat applies.
  // Mix of 2025-26 reader favorites (Goodreads Choice 2025, BookTok charts) and durable picks across genres.
  const X = (t, a, g, tr, y) => ({ t, a, g, tr: tr ? tr.split("|") : [], y: y || null, p: null });
  const EXTRAS = [
    // romantasy + fantasy
    X("Divine Rivals", "Rebecca Ross", "Romantasy", "enemies to lovers|slow burn|forced proximity|war", 2023),
    X("The Bridge Kingdom", "Danielle L. Jensen", "Romantasy", "enemies to lovers|arranged marriage|secret identity", 2018),
    X("Serpent & Dove", "Shelby Mahurin", "Romantasy", "enemies to lovers|arranged marriage|forbidden love|witches", 2019),
    X("Bride", "Ali Hazelwood", "Paranormal Romance", "fated mates|forced proximity|enemies to lovers|vampires", 2024),
    X("Bury Our Bones in the Midnight Soil", "V.E. Schwab", "Dark Fantasy", "vampires|immortality|dual timeline|found family", 2025),
    X("Katabasis", "R.F. Kuang", "Dark Fantasy", "dark academia|rivals to lovers|quest|gods and monsters", 2025),
    X("Babel", "R.F. Kuang", "Dark Fantasy", "found family|revenge|dark academia|rebellion", 2022),
    X("The Atlas Six", "Olivie Blake", "Dark Fantasy", "dark academia|found family|survival|magic school", 2020),
    X("Uprooted", "Naomi Novik", "Fantasy", "slow burn|grumpy / sunshine|chosen one|witches", 2015),
    X("Legends & Lattes", "Travis Baldree", "Cozy Fantasy", "found family|slow burn|cozy vibes", 2022),
    X("The Name of the Wind", "Patrick Rothfuss", "Epic Fantasy", "magic school|revenge|quest|unreliable narrator", 2007),
    X("The Way of Kings", "Brandon Sanderson", "Epic Fantasy", "war|chosen one|redemption arc|political intrigue", 2010),
    X("Storm Front", "Jim Butcher", "Urban Fantasy", "whodunit|witches|unlikely allies|dark humor", 2000),
    X("Gideon the Ninth", "Tamsyn Muir", "Dark Fantasy", "enemies to lovers|locked room|dark humor|necromancers", 2019),
    X("Six of Crows", "Leigh Bardugo", "YA Fantasy", "heist|found family|slow burn|enemies to lovers", 2015),
    X("The Lightning Thief", "Rick Riordan", "Middle Grade", "chosen one|gods and monsters|quest|found family", 2005),
    X("Piranesi", "Susanna Clarke", "Fantasy", "unreliable narrator|twist ending|amnesia", 2020),
    X("The Night Circus", "Erin Morgenstern", "Fantasy", "forbidden love|slow burn|rivals to lovers", 2011),
    X("One Hundred Years of Solitude", "Gabriel García Márquez", "Magical Realism", "family secrets|dual timeline|war", 1967),
    X("Circe", "Madeline Miller", "Myth Retelling", "myth retelling|gods and monsters|revenge", 2018),
    // sci-fi
    X("The Compound", "Aisling Rawle", "Dystopian", "death games|survival|dystopia|unreliable narrator", 2025),
    X("The Ministry of Time", "Kaliane Bradley", "Sci-Fi", "time travel|forbidden love|fish out of water|dark humor", 2024),
    X("Red Rising", "Pierce Brown", "Dystopian", "survival|revenge|found family|rebellion|death games", 2014),
    X("Dune", "Frank Herbert", "Space Opera", "chosen one|survival|revenge|political intrigue", 1965),
    X("The Long Way to a Small, Angry Planet", "Becky Chambers", "Space Opera", "found family|space crew|cozy vibes", 2014),
    X("Leviathan Wakes", "James S. A. Corey", "Space Opera", "space crew|conspiracy|unlikely allies", 2011),
    X("Children of Time", "Adrian Tchaikovsky", "Hard Sci-Fi", "survival|first contact|unlikely allies", 2015),
    X("A Memory Called Empire", "Arkady Martine", "Space Opera", "political intrigue|secret identity|unlikely allies", 2019),
    X("Neuromancer", "William Gibson", "Cyberpunk", "heist|sentient AI|dystopia", 1984),
    X("The Road", "Cormac McCarthy", "Post-Apocalyptic", "survival|grief|father-child", 2006),
    X("Station Eleven", "Emily St. John Mandel", "Post-Apocalyptic", "survival|dual timeline|found family", 2014),
    X("The Hitchhiker's Guide to the Galaxy", "Douglas Adams", "Sci-Fi", "unlikely allies|satire|dark humor", 1979),
    X("Project Hail Mary", "Andy Weir", "Hard Sci-Fi", "survival|unlikely allies|amnesia|first contact", 2021),
    // romance
    X("Heated Rivalry", "Rachel Reid", "MM Romance", "rivals to lovers|hockey|sports romance|slow burn|secret identity", 2019),
    X("The Mistake", "Elle Kennedy", "Sports Romance", "sports romance|second chance|friends to lovers|hockey", 2016),
    X("Great Big Beautiful Life", "Emily Henry", "Romcom", "rivals to lovers|forced proximity|slow burn|grief", 2025),
    X("Beach Read", "Emily Henry", "Romcom", "enemies to lovers|forced proximity|academic rivals|grumpy / sunshine", 2020),
    X("People We Meet on Vacation", "Emily Henry", "Romcom", "friends to lovers|second chance|slow burn|road trip", 2021),
    X("Red, White & Royal Blue", "Casey McQuiston", "MM Romance", "enemies to lovers|fake dating|royalty", 2019),
    X("The Spanish Love Deception", "Elena Armas", "Romcom", "fake dating|forced proximity|grumpy / sunshine", 2021),
    X("Icebreaker", "Hannah Grace", "Sports Romance", "sports romance|fake dating|grumpy / sunshine|hockey", 2022),
    X("The Duke and I", "Julia Quinn", "Historical Romance", "fake dating|friends to lovers|royalty|regency", 2000),
    X("Outlander", "Diana Gabaldon", "Historical Romance", "time travel|forbidden love|war|slow burn", 1991),
    X("Twilight", "Stephenie Meyer", "Paranormal Romance", "vampires|forbidden love|love triangle|soulmates", 2005),
    X("Haunting Adeline", "H.D. Carlton", "Dark Romance", "obsessive hero|stalker|morally grey love interest", 2021),
    X("Corrupt", "Penelope Douglas", "Dark Romance", "enemies to lovers|obsessive hero|forced proximity", 2015),
    X("Twisted Games", "Ana Huang", "Contemporary Romance", "forbidden love|slow burn|touch her and die|bodyguard|royalty", 2022),
    X("It Ends with Us", "Colleen Hoover", "Contemporary Romance", "second chance|slow burn|trauma healing", 2016),
    X("Local Woman Missing", "Mary Kubica", "Domestic Thriller", "twist ending|family secrets|unreliable narrator", 2021),
    // mystery, thriller, crime, horror
    X("Not Quite Dead Yet", "Holly Jackson", "Mystery", "whodunit|time loop|race against time|dark humor", 2025),
    X("The Seven Deaths of Evelyn Hardcastle", "Stuart Turton", "Mystery", "locked room|twist ending|amnesia|time loop", 2018),
    X("And Then There Were None", "Agatha Christie", "Mystery", "locked room|twist ending|whodunit", 1939),
    X("The Thursday Murder Club", "Richard Osman", "Cozy Mystery", "found family|unlikely allies|cold case|whodunit", 2020),
    X("Gone Girl", "Gillian Flynn", "Psychological Thriller", "unreliable narrator|twist ending|gaslighting", 2012),
    X("The Guest List", "Lucy Foley", "Mystery", "locked room|twist ending|family secrets", 2020),
    X("The Girl on the Train", "Paula Hawkins", "Psychological Thriller", "unreliable narrator|twist ending|amnesia", 2015),
    X("In the Woods", "Tana French", "Police Procedural", "cold case|unreliable narrator|family secrets", 2007),
    X("The Girl with the Dragon Tattoo", "Stieg Larsson", "Crime", "cold case|serial killer|unlikely allies", 2005),
    X("The Shining", "Stephen King", "Horror", "isolation|family secrets|haunted house", 1977),
    X("Mexican Gothic", "Silvia Moreno-Garcia", "Gothic", "haunted house|family secrets|gaslighting", 2020),
    X("The Haunting of Hill House", "Shirley Jackson", "Gothic", "haunted house|unreliable narrator|isolation", 1959),
    X("I'll Be Gone in the Dark", "Michelle McNamara", "True Crime", "cold case|serial killer", 2018),
    X("In Cold Blood", "Truman Capote", "True Crime", "cold case|family secrets", 1966),
    // literary, historical, classics, ya
    X("My Friends", "Fredrik Backman", "Contemporary Fiction", "found family|grief|coming of age", 2025),
    X("Intermezzo", "Sally Rooney", "Literary Fiction", "grief|slow burn|sisters|age gap", 2024),
    X("Wild Dark Shore", "Charlotte McConaghy", "Literary Fiction", "isolation|family secrets|grief|survival", 2025),
    X("James", "Percival Everett", "Literary Fiction", "survival|satire|retelling|found family", 2024),
    X("Normal People", "Sally Rooney", "Literary Fiction", "slow burn|friends to lovers|coming of age", 2018),
    X("The Secret History", "Donna Tartt", "Literary Fiction", "dark academia|unreliable narrator|found family|twist ending", 1992),
    X("Anxious People", "Fredrik Backman", "Contemporary Fiction", "found family|locked room|unlikely allies", 2019),
    X("The Midnight Library", "Matt Haig", "Contemporary Fiction", "second chance|amnesia|grief", 2020),
    X("Tomorrow, and Tomorrow, and Tomorrow", "Gabrielle Zevin", "Contemporary Fiction", "friends to lovers|grief|found family|coming of age", 2022),
    X("Lessons in Chemistry", "Bonnie Garmus", "Historical Fiction", "enemies to lovers|found family|workplace romance", 2022),
    X("The Covenant of Water", "Abraham Verghese", "Historical Fiction", "family secrets|dual timeline|grief", 2023),
    X("The Book Thief", "Markus Zusak", "WWII Fiction", "found family|survival|war", 2005),
    X("The Pillars of the Earth", "Ken Follett", "Medieval Fiction", "political intrigue|revenge|war", 1989),
    X("I, Claudius", "Robert Graves", "Ancient World", "political intrigue|family secrets|revenge", 1934),
    X("Pride and Prejudice", "Jane Austen", "Regency & Victorian", "enemies to lovers|slow burn|class divide", 1813),
    X("Rebecca", "Daphne du Maurier", "Classics", "unreliable narrator|twist ending|haunted house", 1938),
    X("The Hate U Give", "Angie Thomas", "YA Contemporary", "coming of age|family secrets|class divide", 2017),
    X("Heartstopper", "Alice Oseman", "Graphic Novel", "friends to lovers|slow burn|coming of age", 2016),
    X("Maus", "Art Spiegelman", "Graphic Novel", "war|survival|family secrets", 1986),
    X("Milk and Honey", "Rupi Kaur", "Poetry", "grief|trauma healing", 2014),
    // nonfiction
    X("Everything Is Tuberculosis", "John Green", "Science", "", 2025),
    X("The House of My Mother", "Shari Franke", "Memoir", "", 2025),
    X("Educated", "Tara Westover", "Memoir", "", 2018),
    X("Born a Crime", "Trevor Noah", "Memoir", "", 2016),
    X("The Let Them Theory", "Mel Robbins", "Self-Help", "", 2024),
    X("Atomic Habits", "James Clear", "Self-Help", "", 2018),
    X("Man's Search for Meaning", "Viktor E. Frankl", "Psychology", "", 1946),
    X("Thinking, Fast and Slow", "Daniel Kahneman", "Psychology", "", 2011),
    X("The Body Keeps the Score", "Bessel van der Kolk", "Psychology", "", 2014),
    X("Sapiens", "Yuval Noah Harari", "History", "", 2011),
    X("Steve Jobs", "Walter Isaacson", "Biography", "", 2011),
    X("Zero to One", "Peter Thiel", "Business", "", 2014),
    X("Braiding Sweetgrass", "Robin Wall Kimmerer", "Essays", "", 2013),
    X("Bossypants", "Tina Fey", "Humor", "", 2011),
  ];

  window.TAGS = { authors: A, titles: T, extras: EXTRAS, topSubgenres: TOP_SUBGENRES };
})();
