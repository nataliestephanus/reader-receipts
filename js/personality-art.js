/* One original illustration per reading personality. 200x200, flat colour, thick ink outline.
   window.PERSONA_ART[name] -> full <svg> string (self-contained, safe to draw on a canvas). */
(function () {
  const STYLE = '<style>.k{stroke:#121014;stroke-width:6;stroke-linejoin:round;stroke-linecap:round}.n{fill:none}.fp{fill:#FF2E93}.fa{fill:#C6FF00}.fv{fill:#6A2BFF}.ft{fill:#FF7A1A}.fc{fill:#F6EEDC}.fk{fill:#121014}.fw{fill:#fff}.sk{stroke:#121014}</style>';
  const wrap = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">${STYLE}${inner}</svg>`;
  const heart = (x, y, s, c) => `<path class="k ${c}" style="stroke-width:${(6 / s).toFixed(2)}px" transform="translate(${x} ${y}) scale(${s})" d="M0 22C-22 6 -26 -8 -17 -16C-9 -23 0 -15 0 -15C0 -15 9 -23 17 -16C26 -8 22 6 0 22Z"/>`;
  const star = (x, y, s, c) => `<path class="k ${c}" style="stroke-width:${(6 / s).toFixed(2)}px" transform="translate(${x} ${y}) scale(${s})" d="M0 -20L6 -6L21 -5L9 5L13 20L0 12L-13 20L-9 5L-21 -5L-6 -6Z"/>`;
  const spark = (x, y, s) => `<path class="k fa" style="stroke-width:${(6 / s).toFixed(2)}px" transform="translate(${x} ${y}) scale(${s})" d="M0 -14L4 -4L14 0L4 4L0 14L-4 4L-14 0L-4 -4Z"/>`;
  const drop = (x, y, c) => `<path class="k ${c}" transform="translate(${x} ${y})" d="M0 -13C9 0 10 7 5 11C1 14 -1 14 -5 11C-10 7 -9 0 0 -13Z"/>`;

  const A = {
    "The Romantasy Arsonist": `<path class="k ft" d="M100 16C118 54 160 76 160 122C160 162 132 186 100 186C68 186 40 162 40 122C40 90 62 78 70 50C82 66 88 70 94 70C92 50 94 34 100 16Z"/><path class="k fc" d="M100 94C112 114 130 124 130 148C130 166 116 174 100 174C84 174 70 166 70 148C70 126 92 118 100 94Z"/>${heart(100, 142, 0.9, "fp")}${spark(158, 40, 0.8)}`,

    "The Dark Romance Menace": `<rect class="k fk" x="44" y="20" width="12" height="166" rx="4"/><path class="k fp" d="M56 28C88 10 112 50 150 32L150 110C112 128 88 88 56 106Z"/>${heart(102, 72, 0.9, "fc")}<path class="k fk" d="M30 186H70"/>`,

    "The Meet-Cute Menace": `<path class="k fp" d="M22 100C22 54 60 28 100 28C140 28 178 54 178 100C164 90 152 90 139 100C126 90 113 90 100 100C87 90 74 90 61 100C48 90 36 90 22 100Z"/><path class="k n" stroke-width="9" d="M100 100V160C100 180 78 180 78 162"/><path class="k n" stroke-width="3" d="M100 28V16"/>${drop(34, 140, "fa")}${drop(160, 128, "fa")}${drop(138, 170, "fa")}${drop(56, 172, "fa")}`,

    "The Hockey Husband Hunter": `<path class="n" stroke="#121014" stroke-width="24" stroke-linecap="round" stroke-linejoin="round" d="M156 22L90 140Q86 150 72 152L34 154"/><path class="n" stroke="#FF7A1A" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" d="M156 22L90 140Q86 150 72 152L34 154"/><path class="k fk" d="M108 152V170A34 13 0 0 0 176 170V152Z"/><ellipse class="k" cx="142" cy="152" rx="34" ry="13" fill="#2a2630"/><path class="k n" stroke="#F6EEDC" stroke-width="3" d="M122 152Q142 158 162 152"/>`,

    "The Plot-Twist Detective": `<circle class="k fc" cx="82" cy="82" r="52"/><path class="k fv" d="M82 44C98 44 106 54 106 64C106 76 90 76 90 90" fill="none" stroke-width="9"/><circle cx="90" cy="108" r="5.5" fill="#121014"/><path class="n" stroke="#121014" stroke-width="22" stroke-linecap="round" d="M122 122L172 172"/><path class="n" stroke="#FF2E93" stroke-width="10" stroke-linecap="round" d="M122 122L172 172"/>`,

    "The Lights-On Sleeper": `<path class="k fc" d="M52 176V90C52 56 74 36 100 36C126 36 148 56 148 90V176L130 160L115 176L100 160L85 176L70 160Z"/><circle cx="82" cy="94" r="8" fill="#121014"/><circle cx="118" cy="94" r="8" fill="#121014"/><ellipse cx="100" cy="124" rx="9" ry="12" fill="#121014"/>${spark(160, 40, 1.1)}${spark(40, 56, 0.8)}`,

    "The True Crime Insomniac": `<path class="k n" stroke-width="3" d="M56 30L44 14M144 30L156 14"/><circle class="k fc" cx="100" cy="112" r="64"/><circle class="k fp" cx="52" cy="34" r="14"/><circle class="k fp" cx="148" cy="34" r="14"/><path class="k n" stroke-width="7" d="M100 112V72M100 112L130 128"/><circle cx="100" cy="112" r="5" fill="#121014"/><path class="k fa" d="M18 176L190 150" stroke-width="0"/><path class="k fa" d="M14 170L186 146L190 166L18 190Z"/>`,

    "The Sci-Fi Overthinker": `<circle class="k fv" cx="100" cy="100" r="50"/><path class="k n" stroke="#C6FF00" stroke-width="7" d="M78 70Q100 86 130 78M72 108Q104 124 142 112"/><ellipse class="k n" cx="100" cy="100" rx="86" ry="22" transform="rotate(-20 100 100)" stroke-width="7"/><ellipse class="n" cx="100" cy="100" rx="86" ry="22" transform="rotate(-20 100 100)" stroke="#FF2E93" stroke-width="3"/>${star(28, 40, 0.6, "fa")}${star(172, 164, 0.6, "fa")}`,

    "The Dystopian Doomsday Prepper": `<path class="k fv" d="M56 74C56 54 74 40 100 40C126 40 144 54 144 74V170C144 178 138 184 130 184H70C62 184 56 178 56 170Z"/><path class="k n" d="M76 40V28C76 20 124 20 124 28V40" stroke-width="8"/><rect class="k fa" x="72" y="112" width="56" height="48" rx="8"/><path class="k n" d="M72 132H128"/><path class="k n" d="M84 74H116" stroke-width="8"/><path class="k ft" d="M138 98L162 98L162 150L138 150" /><circle cx="100" cy="136" r="5" fill="#121014"/>`,

    "The Historical Heartbreaker": `<rect class="k fc" x="22" y="48" width="156" height="112" rx="6"/><path class="k n" d="M22 52L100 112L178 52"/>${heart(100, 112, 1.25, "fp")}`,

    "The Quietly Devastated": `<path class="k fc" d="M52 108C30 108 22 92 32 78C40 66 56 66 62 72C64 50 82 38 104 40C128 42 140 58 140 74C162 70 178 82 176 98C174 112 162 108 154 108Z"/>${drop(66, 142, "fa")}${drop(100, 160, "fa")}${drop(136, 142, "fa")}${drop(84, 184, "fa")}`,

    "The Voluntary Syllabus": `<rect class="k fp" x="26" y="142" width="148" height="34" rx="4"/><rect class="k fv" x="36" y="108" width="128" height="34" rx="4"/><path class="k n" stroke="#F6EEDC" stroke-width="3" d="M52 125H100M52 159H110"/><path class="k fa" d="M100 100C60 100 56 54 90 48C96 46 100 50 100 50C100 50 104 46 110 48C144 54 140 100 100 100Z"/><path class="k n" d="M100 50C100 40 104 32 112 28" stroke-width="6"/><path class="k fc" d="M112 30C124 26 132 34 130 40C122 44 114 40 112 30Z"/>`,

    "The Forever Teenager": `<rect class="k fp" x="20" y="48" width="160" height="104" rx="14"/><rect class="k fc" x="46" y="68" width="108" height="42" rx="6"/><circle class="k fk" cx="74" cy="132" r="13"/><circle class="k fk" cx="126" cy="132" r="13"/><circle class="k fc" cx="74" cy="132" r="5"/><circle class="k fc" cx="126" cy="132" r="5"/><path class="k n" d="M62 84H138M62 96H110"/>${heart(150, 36, 0.5, "fa")}`,

    "The Memoir Voyeur": `<path class="k fv" d="M32 70H168V176H32Z"/><path class="k fc" d="M44 82H156V164H44Z"/><path class="k n" d="M60 102H140M60 120H140M60 138H110"/><circle class="k fa" cx="168" cy="122" r="12"/><path class="k fc" d="M36 52C56 24 144 24 164 52C144 72 56 72 36 52Z"/><circle class="k fp" cx="100" cy="50" r="15"/><circle cx="100" cy="50" r="6" fill="#121014"/>`,

    "The Self-Help Overachiever": `<path class="n" stroke="#121014" stroke-width="40" stroke-linecap="round" d="M48 154L118 84"/><path class="n" stroke="#C6FF00" stroke-width="28" stroke-linecap="round" d="M48 154L118 84"/><path class="k ft" d="M110 52L158 100L132 126L84 78Z" /><path class="k fk" d="M60 168L46 182L38 160Z"/>${spark(152, 44, 1.3)}${spark(168, 150, 0.8)}<path class="k n" stroke="#C6FF00" stroke-width="10" d="M70 176Q100 160 130 174" />`,

    "The Brain Gym Bookworm": `<rect class="k fp" x="14" y="76" width="28" height="48" rx="8"/><rect class="k fp" x="44" y="62" width="26" height="76" rx="8"/><rect class="k fp" x="158" y="76" width="28" height="48" rx="8"/><rect class="k fp" x="130" y="62" width="26" height="76" rx="8"/><rect class="k fk" x="70" y="94" width="60" height="12"/>${spark(100, 44, 1)}`,

    "The Bedside Comedian": `<path class="k fp" d="M22 48C22 38 30 30 40 30H160C170 30 178 38 178 48V118C178 128 170 136 160 136H92L52 172V136H40C30 136 22 128 22 118Z"/><path class="k n" stroke="#F6EEDC" stroke-width="9" d="M48 66V102M48 84H74M74 66V102M96 102L114 66L132 102M102 90H126"/>${star(168, 30, 0.5, "fa")}`,

    "The Cozy Hermit": `<path class="k fa" d="M44 90H138V150C138 170 122 180 108 180H74C60 180 44 170 44 150Z"/><path class="k n" d="M138 100H158C174 100 174 140 150 140H138" stroke-width="9"/>${heart(91, 136, 0.9, "fp")}<path class="k n" d="M70 74C60 62 80 56 70 42M104 74C94 62 114 56 104 42" stroke-width="6"/>`,

    "The Panel & Poem Person": `<rect class="k fc" x="20" y="22" width="160" height="156" rx="4"/><path class="k n" d="M20 100H180M100 100V178"/><path class="k fp" d="M36 40H108V78H70L52 92V78H36Z"/><rect class="k fa" x="112" y="112" width="56" height="52"/><path class="k n" d="M34 124H84M34 140H72M34 156H80" stroke-width="5"/><path class="k ft" d="M148 40L156 56L174 52L162 66L172 80L154 74L146 88L142 72L124 70L138 58Z"/>`,

    "The Series Completionist": `<rect class="k fp" x="22" y="48" width="46" height="130" rx="4"/><rect class="k fa" x="76" y="34" width="46" height="144" rx="4"/><rect class="k fv" x="130" y="58" width="46" height="120" rx="4"/><path class="k n" stroke="#121014" stroke-width="7" d="M45 76V104M99 62V96M89 66L99 58"/><path class="k n" stroke="#F6EEDC" stroke-width="6" d="M142 84H164M142 104H164M142 124H164"/><path class="k n" d="M92 70H108M92 148H108M34 150H56" stroke-width="5"/>`,

    "The One-Author Loyalist": `<path class="k fp" d="M100 176C40 136 22 98 40 66C58 36 100 52 100 76C100 52 142 36 160 66C178 98 160 136 100 176Z"/><path class="k n" stroke="#F6EEDC" stroke-width="7" d="M66 90Q84 70 100 96T136 86"/><rect class="k fa" x="70" y="44" width="60" height="36" rx="4" transform="rotate(-6 100 62)"/><path class="k n" d="M80 60H120M82 72H108" stroke-width="5" transform="rotate(-6 100 62)"/>`,

    "The Doorstopper Dragon": `<path class="k fv" d="M28 78H172V166H28Z"/><path class="k fc" d="M40 92H160V152H40Z"/><path class="k n" stroke-width="5" d="M56 108H144M56 122H144M56 136H120"/><path class="k fa" d="M28 78L42 48L58 78M78 78L92 44L106 78M126 78L142 48L156 78"/><path class="k ft" d="M172 120C198 112 198 156 172 150" /><circle cx="150" cy="104" r="0" /><path class="k fk" d="M28 166H172V176H28Z"/>`,

    "The Novella Speedrunner": `<circle class="k fa" cx="100" cy="116" r="58"/><rect class="k fk" x="86" y="30" width="28" height="18" rx="4"/><path class="k n" d="M100 48V58M138 70L148 60" stroke-width="8"/><path class="k n" stroke-width="7" d="M100 116V80M100 116L128 124"/><circle cx="100" cy="116" r="5" fill="#121014"/><path class="k n" stroke-width="6" d="M14 98H34M10 118H34M18 138H38"/>`,

    "The Binge Goblin": `<path class="k fa" d="M18 70C42 70 62 62 70 48C84 42 116 42 130 48C138 62 158 70 182 70C172 92 160 100 150 100C150 142 128 168 100 168C72 168 50 142 50 100C40 100 28 92 18 70Z"/><circle class="k fw" cx="78" cy="98" r="15"/><circle class="k fw" cx="122" cy="98" r="15"/><circle cx="80" cy="100" r="6" fill="#121014"/><circle cx="120" cy="100" r="6" fill="#121014"/><path class="k fk" d="M70 130Q100 156 130 130Q100 140 70 130Z"/><path class="k fw" d="M80 134L84 144L90 136M110 136L116 144L120 134" stroke-width="3"/>`,

    "The Release-Day Raider": `<rect class="k fc" x="24" y="40" width="152" height="136" rx="10"/><path class="k fp" d="M24 50C24 44 28 40 34 40H166C172 40 176 44 176 50V74H24Z"/><path class="k n" stroke-width="8" d="M58 28V52M142 28V52"/><path class="k ft" d="M100 94L110 112L130 108L118 124L130 140L110 138L100 156L90 138L70 140L82 124L70 108L90 112Z" /><path class="k n" stroke-width="5" d="M42 160H70"/>`,

    "The Backlist Archaeologist": `<path class="k ft" d="M26 50C26 40 34 34 44 34H150C160 34 168 40 168 50V150C168 160 160 168 150 168H44C34 168 26 160 26 150Z"/><path class="k fc" d="M44 52H150V150H44Z"/><path class="k n" d="M64 76H130M64 94H130M64 112H100" stroke-width="5"/><path class="k n" stroke-width="7" d="M150 148L168 190"/><path class="k fa" d="M120 130L150 126L176 168L156 190L124 176Z"/><path class="k n" stroke="#121014" stroke-width="3" d="M132 150L152 152M134 164L158 164"/><path class="k n" d="M30 42L52 62M30 42L46 40" stroke-width="3"/>`,

    "The Audiobook Wanderer": `<path class="k n" stroke="#121014" stroke-width="22" d="M38 124V104C38 66 66 44 100 44C134 44 162 66 162 104V124"/><path class="k n" stroke="#C6FF00" stroke-width="10" d="M38 124V104C38 66 66 44 100 44C134 44 162 66 162 104V124"/><rect class="k fp" x="24" y="106" width="34" height="62" rx="14"/><rect class="k fp" x="142" y="106" width="34" height="62" rx="14"/><path class="k n" stroke="#C6FF00" stroke-width="8" d="M112 136V92L136 84V128"/><ellipse class="k fa" cx="102" cy="138" rx="12" ry="9"/><ellipse class="k fa" cx="126" cy="130" rx="12" ry="9"/>`,

    "The 2 A.M. Kindle Goblin": `<rect class="k fv" x="46" y="26" width="108" height="148" rx="12"/><rect class="k fc" x="58" y="40" width="84" height="104" rx="4"/><circle class="k fk" cx="100" cy="160" r="6"/><path class="k n" stroke-width="5" d="M70 60H130M70 74H130M70 88H112M70 102H124M70 116H100"/><path class="k fa" d="M142 20C126 24 120 40 128 54C142 62 158 54 160 40C150 46 138 38 142 20Z"/>${spark(40, 150, 0.8)}`,

    "The Five-Star Fairy": `<path class="k fc" d="M100 100C70 80 28 66 30 36C52 28 90 48 100 100Z"/><path class="k fc" d="M100 100C130 80 172 66 170 36C148 28 110 48 100 100Z"/><path class="k fc" d="M100 100C74 116 48 142 58 160C80 160 98 134 100 100Z"/><path class="k fc" d="M100 100C126 116 152 142 142 160C120 160 102 134 100 100Z"/>${star(100, 108, 2.4, "fa")}${spark(172, 150, 0.8)}${spark(28, 150, 0.7)}`,

    "The One-Star Poet": `${star(100, 98, 3.6, "fa")}<path class="k fk" d="M64 82H96V96Q96 104 90 104H70Q64 104 64 96ZM104 82H136V96Q136 104 130 104H110Q104 104 104 96Z"/><path class="k n" stroke-width="7" d="M80 126Q100 114 120 126"/><path class="n" stroke="#121014" stroke-width="14" stroke-linecap="round" d="M156 150L186 118"/><path class="n" stroke="#FF2E93" stroke-width="6" stroke-linecap="round" d="M156 150L186 118"/>`,

    "The Enemies-to-Lovers Loyalist": `<path class="n" stroke="#121014" stroke-width="20" stroke-linecap="round" d="M34 36L148 150M166 36L52 150"/><path class="n" stroke="#F6EEDC" stroke-width="9" stroke-linecap="round" d="M34 36L148 150M166 36L52 150"/><path class="k fk" d="M140 140L166 166M60 140L34 166"/>${heart(100, 100, 1.35, "fp")}<path class="k n" stroke="#C6FF00" stroke-width="8" d="M98 70L90 100L106 100L98 130"/>`,

    "The Found Family Softie": `${heart(62, 108, 2, "fp")}${heart(138, 108, 2, "fa")}${heart(100, 146, 2.2, "ft")}${spark(100, 40, 1.1)}`,

    "The Twist Chaser": `<path class="n" stroke="#121014" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" d="M44 164V86C44 56 66 44 90 44H130C156 44 156 84 130 84H78C56 84 56 124 78 124H150"/><path class="n" stroke="#FF2E93" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" d="M44 164V86C44 56 66 44 90 44H130C156 44 156 84 130 84H78C56 84 56 124 78 124H150"/><path class="k fa" d="M146 96L184 124L146 152Z"/>`,

    "The Slow Burn Masochist": `<rect class="k fc" x="70" y="90" width="60" height="90" rx="4"/><path class="k n" stroke-width="5" d="M70 118H130M70 142H130"/><path class="k n" d="M100 90V78" stroke-width="5"/><path class="k ft" d="M100 24C112 44 124 52 124 66C124 80 112 86 100 86C88 86 76 80 76 66C76 52 92 46 100 24Z"/><path class="k fa" d="M100 56C106 64 110 68 110 74C110 80 106 82 100 82C94 82 90 80 90 74C90 68 96 64 100 56Z"/><path class="k n" stroke-width="6" d="M70 154Q58 168 66 184"/>`,

    "The Slow & Steady Reader": `<path class="k fa" d="M22 164H176C176 148 164 140 150 140H44C34 140 22 150 22 164Z"/><path class="k fa" d="M164 148C164 120 170 98 164 82C160 68 184 66 182 84C180 100 176 116 180 138"/><circle class="k fc" cx="160" cy="68" r="0"/><path class="k n" stroke-width="4" d="M164 66V54M178 66V52"/><circle class="k fk" cx="164" cy="52" r="3"/><circle class="k fk" cx="178" cy="50" r="3"/><circle class="k fp" cx="96" cy="100" r="50"/><path class="k n" stroke="#F6EEDC" stroke-width="7" d="M96 100C96 90 108 88 112 98C116 112 96 120 82 110C68 98 76 78 96 74C118 70 132 92 124 112"/>`,

    "The Genre Gremlin": `<path class="k ft" d="M16 40L58 62C74 54 126 54 142 62L184 40L170 96C176 132 142 172 100 172C58 172 24 132 30 96Z"/><circle class="k fw" cx="72" cy="100" r="14"/><circle class="k fw" cx="124" cy="94" r="22"/><circle cx="76" cy="102" r="6" fill="#121014"/><circle cx="118" cy="96" r="9" fill="#121014"/><path class="k fk" d="M62 132Q100 168 138 132Q100 144 62 132Z"/><path class="k fw" d="M74 138L78 150L86 142M96 146L100 156L106 146M118 142L124 150L128 138" stroke-width="3"/>`,
  };

  const out = {};
  Object.keys(A).forEach((k) => { out[k] = wrap(A[k]); });
  window.PERSONA_ART = out;
})();
