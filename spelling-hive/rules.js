/* Spelling patterns, kid-friendly explanations, automatic pattern detection, syllable chunking. */
window.RULES = {
  ie:        {name:"I before E", hook:"I before E, except after C, or when it says \"ay\" as in neighbor and weigh.", more:"Rule breakers to know by heart: weird, their, height, either, seize."},
  vowelTeam: {name:"Vowel teams", hook:"Two vowels team up to make one sound: ai, ay, ea, ee, oa, ou, ui, au.", more:"AI and OI go in the middle of a word (rain, coin). AY and OY go at the end (day, boy)."},
  schwa:     {name:"The lazy vowel", hook:"In long words one vowel often sounds like \"uh\" and could be any letter.", more:"Use your spelling voice: say the word slowly and loudly, the way it is spelled (choc-O-late, sep-A-rate)."},
  silentE:   {name:"Silent E at the end", hook:"An E at the end is quiet, but it often makes the vowel say its name (cap → cape).", more:"Some words keep a silent E just because (give, have, come)."},
  silent:    {name:"Silent letters", hook:"Some letters are written but not heard: K in knee, W in write, B in thumb, T in castle, H in ghost.", more:"Say the silent letter in your head when you spell: \"k-nee\", \"thum-b\"."},
  double:    {name:"Double letters", hook:"Listen for a short vowel before a consonant: hap-py, rab-bit, sum-mer usually double it.", more:"Clap the syllables. If the first one ends with a short vowel and one consonant sound, it is often doubled."},
  doubling:  {name:"Double before adding", hook:"1-1-1 rule: 1 syllable, 1 short vowel, 1 last consonant → double it before -ing or -ed (stop → stopped).", more:"Also for begin → beginning, because the stress is on the last part."},
  dropE:     {name:"Drop the E", hook:"Drop the silent E before an ending that starts with a vowel: make → making, fame → famous.", more:"Keep it before endings that start with a consonant: care → careful."},
  yToI:      {name:"Change Y to I", hook:"When a word ends in consonant + Y, change Y to I before adding an ending: happy → happiness, carry → carried.", more:"But keep the Y before -ing: carrying."},
  ful:       {name:"-ful has one L", hook:"The ending -ful (full of) always has just ONE L: careful, beautiful, helpful.", more:"Adding -ly makes two: carefully."},
  suffix:    {name:"Endings (suffixes)", hook:"Spell the base word first, then add the ending: interest + ing, care + ful, probable → probably.", more:"Endings like -ness, -ment, -ful, -ly usually do not change the base word."},
  prefix:    {name:"Beginnings (prefixes)", hook:"Add the beginning without changing the word: un + happy, mis + spell = misspell (two S's!).", more:"Common ones: un-, re-, dis-, mis-, pre-."},
  compound:  {name:"Words inside words", hook:"Find the smaller words hiding inside: is + land, break + fast, to + get + her.", more:"Spell each small word, then glue them together."},
  le:        {name:"-le ending", hook:"The \"ul\" sound at the end is usually spelled LE: table, little, castle, people.", more:"Less often it is -el (camel), -al (signal) or -il (pencil)."},
  alElIl:    {name:"-al, -el, -il", hook:"-al, -el, -il and -le can all sound like \"ul\". Use a memory trick to know which one.", more:"hospit-AL, cam-EL, penc-IL, tab-LE."},
  erOrAr:    {name:"-er, -or, -ar", hook:"-er, -or and -ar can all sound the same at the end: teacher, doctor, calendar.", more:"Make a trick for the unusual ones (calen-DAR like a car)."},
  rControl:  {name:"Bossy R", hook:"An R changes the vowel before it: ar, or, er, ir, ur. ER, IR and UR all sound alike.", more:"her, bird, turn: you have to learn which one each word uses."},
  ough:      {name:"OUGH, the trickster", hook:"OUGH can sound six ways: though, through, rough, cough, thought, bough.", more:"Learn OUGH words as a family and say them in your spelling voice."},
  augh:      {name:"AUGH", hook:"AUGH usually says \"aw\": caught, daughter, taught. In laugh it says \"af\".", more:"The G and H are silent."},
  igh:       {name:"IGH and EIGH", hook:"IGH says long I (light, night). EIGH says \"ay\" (eight, weigh).", more:"height has eight inside it!"},
  tion:      {name:"-tion", hook:"The ending that sounds like \"shun\" is most often spelled -TION: question, nation.", more:"-SION is used for \"zhun\" (vision) and after L or S (mission)."},
  sion:      {name:"-sion", hook:"-SION often says \"zhun\" (vision, television) or follows S (mission).", more:"-TION is more common for \"shun\"."},
  ture:      {name:"-ture", hook:"-TURE sounds like \"cher\": picture, nature, adventure.", more:"Not -cher!"},
  ous:       {name:"-ous", hook:"-OUS means \"full of\" and sounds like \"us\": famous, nervous.", more:"Never -us at the end of a describing word."},
  dge:       {name:"-dge", hook:"Use -DGE right after a short vowel (bridge, judge). Use -GE after a long vowel or consonant (huge, change).", more:"The D is a guard for the short vowel."},
  tch:       {name:"-tch", hook:"Use -TCH right after a short vowel (catch, kitchen). Use -CH after a consonant or long vowel (lunch, beach).", more:"Rule breakers: much, such, rich, which."},
  ck:        {name:"-ck", hook:"Use -CK right after a short vowel (duck, knock). Use -K after a consonant or long vowel (milk, cake).", more:"C and K team up to protect the short vowel."},
  floss:     {name:"FLOSS rule", hook:"Short words with a short vowel double F, L, S, Z at the end: stuff, bell, miss, buzz.", more:"Remember the word FLOSS: F, L, S get doubled."},
  softC:     {name:"Soft C", hook:"C says \"s\" before E, I or Y: city, juice, receive. Otherwise it says \"k\".", more:"That is why some words need CE at the end."},
  softG:     {name:"Soft G", hook:"G often says \"j\" before E, I or Y: giraffe, gem, gym.", more:"To keep G hard before E or I, a silent U can guard it: guess, guitar."},
  qu:        {name:"Q needs U", hook:"Q is always followed by U in English: queen, quiet, mosquito.", more:"QU usually says \"kw\"; in some words QUI says \"kee\" (mosquito)."},
  wh:        {name:"WH words", hook:"Many words start with WH: what, where, when, why, which, whistle, whole.", more:"Listen for a tiny puff of air."},
  ph:        {name:"PH says F", hook:"PH sounds like F, often in words from Greek: phone, elephant, alphabet.", more:""},
  homophone: {name:"Sound-alike words", hook:"Some words sound the same but are spelled differently. Ask for the sentence to know which one!", more:"their / there / they're, piece / peace, whole / hole, hour / our."},
  irregular: {name:"Heart words", hook:"Some words don't follow the rules. Learn the tricky part \"by heart\" with a memory trick.", more:"Find the part that is not spelled how it sounds and make a silly sentence for it."}
};

window.STRATEGIES = [
  {t:"Look, say, cover, write, check", d:"Look at the word. Say each letter out loud. Cover it. Write it from memory. Check it letter by letter. Copying while looking does not help much; writing from memory does."},
  {t:"Find the tricky part", d:"Most words are mostly easy. Find the one part that is hard (the \"heart part\") and give it all your attention."},
  {t:"Use your spelling voice", d:"Say the word the way it is spelled, like a robot: WED-NES-DAY, CHOC-O-LATE, FEB-RU-AR-Y. It helps you hear the hidden letters."},
  {t:"Chop it into syllables", d:"Clap the beats: beau-ti-ful. Spell one chunk at a time."},
  {t:"Hunt for words inside words", d:"island = is + land, breakfast = break + fast, together = to + get + her, believe has a lie in it."},
  {t:"Make a silly memory trick", d:"A funny sentence or picture sticks: Big Elephants Can Always Understand Small Elephants = because."},
  {t:"Test yourself, a little every day", d:"Ten minutes a day beats an hour once a week. Trying to remember (and checking) builds memory much more than re-reading."},
  {t:"Practice like the bee", d:"Say the word, spell it slowly and clearly, then say the word again."}
];

window.BEE_TIPS = [
  "Listen carefully, then ask for the definition or a sentence if you are not sure which word it is.",
  "Ask the judge to repeat the word. That's allowed!",
  "Say the word, spell it slowly, then say the word again.",
  "Write the letters with your finger on your palm while you think.",
  "Picture the word on a page before you start.",
  "Go slow. In most bees you can stop and start over, but you can't change letters you have already said."
];

window.HOMOPHONES = ["their there they're","piece peace","whole hole","hour our","heard herd","weather whether","through threw","to too two","write right","knew new","know no","sea see","son sun","tail tale","week weak","meet meat","buy by bye","flour flower","mail male","pair pear","plain plane","which witch","wear where","knight night","road rode","wait weight","wood would","cent scent sent","dear deer","hair hare","one won","eight ate","blue blew","break brake","steal steel","principal principle","allowed aloud","board bored","cereal serial","waist waste","week weak","its it's","your you're","threw through","hear here","there their","peek peak","tide tied","berry bury","stair stare","patience patients","presents presence","groan grown","soared sword","pearl purl","pearls purls","knit nit"].map(s=>s.split(" "));

window.COMMON = new Set(("a an as at be by do go he if in is it me my no of on or so to up us we am all and any are ask bad bag ball bat bed big bird boat book box boy bus but cake can car cat cup day dog door down ear eat egg end eye far fast fat fish fly for fox fun get girl give good got gun had has hat her him his hit hot how ice its jam job key kid kin kit lay leg let lie light like line lip lot low man map may men met mix mom more mud nap net new nor not now nut odd off oil old one our out own pal pan pat pay pen pet pie pig pin pit play pot put ran rat red rib rid rob rod row rub run sad sat saw say sea see set she sit six sky son sun tab tag tan tap tea ten the tie tin tip toe ton top toy try two use van war was way web wet who why win with yes yet you zoo also back bake band bank barn base bath bear beat bell belt best bike bill bird blue boat body bone born both bowl break bush busy call came camp card care cart case cast cave cell coat cold come cook cool corn cost cow crab dark dash date deep desk dish dive does done dove draw drop drum duck dust each earth east easy edge face fact fail fair fall farm feed feel feet fell fill find fine fire firm flag flat flow food foot fork form free frog from full game gate gift glad glue goat gold golf gone grab gray grow hair half hall hand hang hard head heat help here hide high hill hold hole home hook hope horn horse hour hunt hurt idea iron jump just keep kind king kiss knee knot know lake lamp land last late lead leaf left less life lift list live load lock long look lose loud love made mail main make many mark mask meal meat milk mind mine miss moon most move much must name near neck need nest news next nice nine nose note once only open over page pain park part pass path pick pile pink plan plum pond pool poor port post pull pump push rain read rest rice rich ride ring road rock roll roof room rope rose rule rush safe sail salt same sand save seat seed self sell send ship shoe shop show side sign sing sink skin slow snow soap sock soft some song soon sort star stay step stop such suit sure swim tail take talk tall tape team tell tent than that them then they thin this time tiny told tone took tool tour town tree trip true tube turn type unit upon very vest view wait walk wall want warm wash wave weak wear week well went were west what when whip wide wife wild will wind wing wise wish wolf wood word work yard year your zero after again apple basket berry black board brown butter candy chair clean clock cloud color dance dream drink every field floor flower fruit glass grand grass green happy heart house light lunch money mouse night paper party place plant point power river round score shape sheep shell short sleep small smile snake space sport stand stone storm story sugar table teach thank thing think three tiger today tooth train under until water whale wheat where white whole world write young sun flower foot ball butter fly basket rain bow every thing one where some body any way door bed room class mate cup cake cow boy fire work home made grand mother father pan corn pop sand box sea shore star fish").split(" "));

const LETTER_NAMES = {a:"ay",b:"bee",c:"see",d:"dee",e:"ee",f:"eff",g:"jee",h:"aitch",i:"eye",j:"jay",k:"kay",l:"el",m:"em",n:"en",o:"oh",p:"pee",q:"cue",r:"ar",s:"ess",t:"tee",u:"you",v:"vee",w:"double-you",x:"ex",y:"why",z:"zee"};
window.letterNames = w => w.toLowerCase().split("").map(ch => LETTER_NAMES[ch] || (ch === "'" ? "apostrophe" : ch === "-" ? "hyphen" : ch)).join(", ");

/* Detect patterns in any word. Returns {tags:[...], parts:[...]} */
window.detectPatterns = function(word, known){
  const w = word.toLowerCase(), tags = [], parts = [];
  const add = (tag, re) => { const m = w.match(re); if (m && !tags.includes(tag)) { tags.push(tag); parts.push(m[1] !== undefined ? m[1] : m[0]); return true; } return false; };
  add("ough", /ough/) || add("augh", /augh/);
  if (!tags.includes("ough") && !tags.includes("augh")) add("igh", /e?igh/);
  if (/cei/.test(w)) { tags.push("ie"); parts.push("cei"); } else add("ie", /ie|ei/);
  add("tion", /tion/); add("sion", /sion/); add("ture", /ture/);
  add("ous", /ous$/); add("ful", /ful(ly)?$/);
  add("dge", /dge/); add("tch", /tch/); if (!/[aeiou]ck/.test(w) || !add("ck", /ck/)) {}
  add("ph", /ph/); add("wh", /^wh/); add("qu", /qu/);
  add("silent", /^kn|^wr|^gn|gn$|mb$|stle|sten|mn$|^ps|^gh|^rh|alk$|alm$/);
  if (/([bdgmnprt])\1(ing|ed|er|est)$/.test(w)) add("doubling", /([bdgmnprt])\1(?=(ing|ed|er|est)$)/);
  else if (/^[^aeiou]*[aeiou](ff|ll|ss|zz)$/.test(w)) add("floss", /(ff|ll|ss|zz)$/);
  else add("double", /([bcdfglmnprstz])\1/);
  add("yToI", /(ies|ied|ier|iest|iness|ily|iful)$/);
  if (/[^aeiou]le$/.test(w)) add("le", /[^aeiou]le$/);
  else if (/[aeiouy][^aeiou]e$/.test(w)) add("silentE", /[^aeiou]e$/);
  if (!tags.includes("le") && w.length > 4) add("alElIl", /(al|el|il)$/);
  if (w.length > 5) add("erOrAr", /(er|or|ar)$/);
  add("softC", /c[eiy]/);
  add("softG", /ge$|gy$|gi(?=[aeo])/);
  if (!tags.some(t => ["ough","augh","igh","ie"].includes(t))) add("vowelTeam", /ai|ay|ee|ea|oa|oi|oy|ou|ow|au|aw|oo|ew|ue|ui/);
  add("suffix", /(ness|ment|less|ly)$/);
  for (const p of ["un","dis","mis","re","pre"]) {
    const rest = w.slice(p.length);
    if (w.startsWith(p) && rest.length >= 3 && (COMMON.has(rest) || (known && known.has(rest)))) { tags.push("prefix"); parts.push(p); break; }
  }
  for (let i = 2; i <= w.length - 2; i++) {
    const a = w.slice(0, i), b = w.slice(i);
    if (a.length >= 2 && b.length >= 2 && COMMON.has(a) && COMMON.has(b) && (a.length + b.length >= 6)) { tags.push("compound"); break; }
  }
  if (HOMOPHONES.some(g => g.includes(w))) tags.push("homophone");
  if (!tags.length && w.length > 6) tags.push("rControl");
  return {tags: tags.slice(0, 4), parts: [...new Set(parts)].slice(0, 3)};
};

window.homophonesOf = w => { const g = HOMOPHONES.find(g => g.includes(w.toLowerCase())); return g ? g.filter(x => x !== w.toLowerCase()) : []; };

/* Approximate syllable chunks for words without hand-made syllables. */
window.chunkWord = function(word){
  const w = word.toLowerCase();
  if (w.length <= 4) return word;
  const V = "aeiouy", isV = (i) => V.includes(w[i]) && !(w[i] === "y" && i === 0);
  const keep = ["ch","sh","th","ph","wh","ck","ng","qu","gh","bl","br","cl","cr","dr","fl","fr","gl","gr","pl","pr","sc","sk","sl","sm","sn","sp","st","sw","tr","tw","wr","kn"];
  const nuclei = [];
  for (let i = 0; i < w.length; i++) {
    if (isV(i)) { let j = i; while (j + 1 < w.length && isV(j + 1)) j++; nuclei.push([i, j]); i = j; }
  }
  if (nuclei.length && /[^aeiouy]e$/.test(w) && !/[^aeiouy]le$/.test(w) && nuclei.length > 1) nuclei.pop();
  if (nuclei.length && /es$|ed$/.test(w) && !/[td]ed$|[sxz]es$|[cs]hes$/.test(w) && nuclei.length > 1) nuclei.pop();
  if (nuclei.length < 2) return word;
  const cuts = [];
  for (let k = 0; k < nuclei.length - 1; k++) {
    const a = nuclei[k][1] + 1, b = nuclei[k + 1][0];
    const cons = w.slice(a, b);
    let cut;
    if (cons.length === 0) cut = a;
    else if (cons.length === 1) cut = (k === nuclei.length - 2 && /le$/.test(w) && b === w.length - 1) ? a : a;
    else if (cons === "ng" || cons === "ck" || cons === "x") cut = a + cons.length;
    else if (cons.length === 2) cut = keep.includes(cons) ? a : a + 1;
    else cut = keep.includes(cons.slice(1, 3)) ? a + 1 : (keep.includes(cons.slice(0, 2)) ? a + 2 : a + 1);
    if (/[^aeiouy]le$/.test(w) && k === nuclei.length - 2) cut = w.length - 3;
    cuts.push(cut);
  }
  let out = [], prev = 0;
  for (const c of cuts) { if (c > prev && c < w.length) { out.push(word.slice(prev, c)); prev = c; } }
  out.push(word.slice(prev));
  return out.join("·");
};
