/* Starter word bank: common 3rd-4th grade spelling-bee words with hand-written study aids.
   Fields: word | syllables | part of speech | meaning | sentence | memory trick | tricky parts (comma) | rule tags (space) | origin
   Any word added in the app that is not here gets automatic pattern tips (and optional Claude-made tips). */
window.BANK_RAW = `
because|be·cause|conjunction|for the reason that|I wore my coat because it was cold outside.|Big Elephants Can Always Understand Small Elephants: B-E-C-A-U-S-E.|au|vowelTeam schwa|Middle English, from "by cause"
friend|friend|noun|a person you like and trust|My friend saved me a seat at lunch.|A friend is a friend to the END: fri + END.|ie|ie irregular|Old English
beautiful|beau·ti·ful|adjective|very pretty or lovely|The sunset over the lake was beautiful.|Big Elephants Are Usually Beautiful: B-E-A-U. Then -ful has just one L.|eau,ful|ful yToI|French + English
believe|be·lieve|verb|to think something is true|I believe you can win the spelling bee.|Never beLIEve a LIE: there's a lie in believe.|lie|ie|Old English
different|dif·fer·ent|adjective|not the same|My sister and I like different songs.|Say it like a robot: DIF-FER-ENT. Two f's, then an e you barely hear.|ff,er|double schwa|Latin
favorite|fa·vor·ite|adjective|liked best of all|Pizza is my favorite food.|Robot voice: FAY-VOR-ITE. Don't skip the o in the middle.|orite|schwa silentE|Latin, through French
February|Feb·ru·ar·y|noun|the second month of the year|My birthday is in February.|Say FEB-ROO-AIR-EE. There's an R right after Feb: Feb-RU-ary.|ru|schwa irregular|Latin
Wednesday|Wednes·day|noun|the day after Tuesday|We have art class every Wednesday.|Robot voice: WED-NES-DAY. Wed + nes + day.|dnes|silent irregular|Old English, "Woden's day"
library|li·brar·y|noun|a place where you can borrow books|I checked out three books from the library.|Two R's! li-b-R-a-R-y. Say "li-BRAR-ee".|brar|rControl|Latin
people|peo·ple|noun|men, women, and children|Many people came to watch the parade.|People Eat Orange Peels Like Elephants: P-E-O-P-L-E.|eo|le irregular|Latin, through French
through|through|preposition|in one side and out the other|The train went through the long tunnel.|th + rough: you go THROUGH the ROUGH.|ough|ough homophone|Old English
thought|thought|verb|used your mind to think (past of think)|I thought the test would be hard, but it was easy.|th + ought: I OUGHT to know what I THOUGHT.|ough|ough|Old English
enough|e·nough|adjective|as much as you need|Do we have enough cups for everyone?|ough says "uff" here, like in tough and rough.|ough|ough|Old English
laugh|laugh|verb|to make sounds that show something is funny|My dad's jokes always make me laugh.|Laugh And U Get Happy: L-A-U-G-H.|augh|augh|Old English
again|a·gain|adverb|one more time|Can you read that story again?|a + gain: you GAIN points AGAIN.|ai|vowelTeam schwa|Old English
said|said|verb|spoke (past of say)|Mom said we could go to the park.|Sally Ann Is Dancing: S-A-I-D.|ai|irregular|Old English
tomorrow|to·mor·row|noun|the day after today|We have a field trip tomorrow.|One M, two R's: to-MOR-ROW. Tom rowed his boat tomorrow.|m,rr|double|Old English
minute|min·ute|noun|sixty seconds|The cookies will be ready in one minute.|There's a NUT in miNUTe.|ute|silentE schwa|Latin
special|spe·cial|adjective|different from others in a good way|Grandma made a special cake for my birthday.|A SPECIAL agent works for the CIA: spe-CIA-l.|cial|schwa|Latin
question|ques·tion|noun|something you ask|Raise your hand if you have a question.|QUEST + ion: a question is a quest for an answer.|tion|qu tion|Latin
answer|an·swer|noun|a reply to a question|She wrote the answer on the board.|Silent W! Robot voice: AN-SWER.|sw|silent|Old English
piece|piece|noun|a part of something|May I have a piece of pie?|A PIEce of PIE.|ie|ie homophone|French
receive|re·ceive|verb|to get something|Did you receive my letter?|I before E except after C: re-CEI-ve.|cei|ie softC silentE|Latin, through French
neighbor|neigh·bor|noun|a person who lives next to you|Our neighbor has a friendly dog.|A horse says NEIGH: neigh + bor. EI can say "ay".|eigh,or|ie silent|Old English
weird|weird|adjective|strange or unusual|I heard a weird noise in the attic.|Weird is weird. It breaks the i-before-e rule! We Eat Ice cream, Really Delicious.|ei|ie irregular|Old English
ceiling|ceil·ing|noun|the top inside surface of a room|A spider was crawling on the ceiling.|After C it's E then I: CEIling.|cei|ie softC|Middle English
surprise|sur·prise|noun|something you did not expect|The party was a big surprise.|SUR not SUP: sur-PRISE. A surprise can be a PRIZE (but spelled -prise).|sur,ise|rControl silentE|French
probably|prob·a·bly|adverb|very likely|It will probably rain today.|PROB-AB-LY: say every part. probable becomes probably.|ab|schwa suffix|Latin
calendar|cal·en·dar|noun|a chart of the days, weeks, and months|I marked the bee on the calendar.|Ends in -DAR like a car: calen-DAR.|en,ar|erOrAr schwa|Latin
island|is·land|noun|land with water all around it|We took a boat to the island.|An island IS LAND with water around it. Silent s!|is|silent compound|Old English (the s was added by mistake 500 years ago!)
castle|cas·tle|noun|a large stone building where kings and queens lived|The knight rode up to the castle.|Silent T: cas-Tle. Robot voice: CAS-TLE.|stle|silent le|Latin
listen|lis·ten|verb|to pay attention to sounds|Please listen to the directions.|Make a LIST, then LISTEN. Silent T.|st|silent|Old English
often|of·ten|adverb|many times|We often walk to school.|OF + TEN: often = of ten.|t|silent compound|Old English
ghost|ghost|noun|a spooky spirit in stories|The ghost in the story said "Boo!"|Silent H: Ghosts Have Only Spooky Teeth.|gh|silent|Old English
whistle|whis·tle|noun|a high sound you make by blowing|The coach blew her whistle.|wh + is + tle. The t is silent, like castle.|wh,stle|wh silent le|Old English
guess|guess|verb|to give an answer without being sure|Can you guess what is in the box?|Grandma Usually Eats Spaghetti Sauce: G-U-E-S-S.|gu,ss|silent floss|Middle English
guard|guard|noun|a person who keeps something safe|A guard stood by the museum door.|The U is a silent guard that keeps the G hard: GUard.|gu|silent rControl|French
built|built|verb|made by putting parts together (past of build)|We built a fort out of pillows.|U and I built it: b-U-I-lt.|ui|irregular|Old English
busy|bus·y|adjective|having lots to do|The store is busy on Saturdays.|Busy as a BUS: bus + y.|u|irregular|Old English
business|busi·ness|noun|a company or a person's work|My aunt runs a bakery business.|BUS + I + NESS: I ride the BUS to my BUSINESS.|busi,ss|yToI suffix|Old English
chocolate|choc·o·late|noun|a sweet brown food made from cocoa|I love hot chocolate in winter.|It's never too LATE for chocoLATE. Robot voice: CHOC-O-LATE.|o,late|schwa silentE|Nahuatl (Aztec), through Spanish
vegetable|veg·e·ta·ble|noun|a plant grown for food, like a carrot|Broccoli is my least favorite vegetable.|VEGE + TABLE: put the vegetables on the TABLE.|e,table|schwa le softG|Latin
hospital|hos·pi·tal|noun|a place where sick people get care|The doctor works at the hospital.|Your PAL is in the hosPITAL: hos-PIT-AL.|ital|schwa alElIl|Latin
interesting|in·ter·est·ing|adjective|holding your attention|That was an interesting movie.|INTEREST + ING. Robot voice: IN-TER-EST-ING.|ter|schwa suffix|Latin
separate|sep·a·rate|verb|to pull apart|Please separate the red blocks from the blue ones.|There's A RAT in sepARATe.|par|schwa silentE|Latin
lightning|light·ning|noun|a flash of light in the sky during a storm|We saw lightning before the thunder.|light + ning. No E in the middle!|igh,tn|igh|Old English
daughter|daugh·ter|noun|a girl child of a parent|Mrs. Lee's daughter is in my class.|Daughters Always Use Good Hugs: D-A-U-G-H.|augh|augh|Old English
caught|caught|verb|grabbed (past of catch)|I caught the ball with one hand.|c + AUGH + t. augh says "aw".|augh|augh|Old English
straight|straight|adjective|not bent or curved|Draw a straight line with your ruler.|str + AIGHT. Think of EIGHT, but with an A.|aigh|igh irregular|Old English
height|height|noun|how tall something is|The nurse measured my height.|HEIGHT has EIGHT inside: h + eight.|eigh|ie igh|Old English
eighty|eight·y|noun|the number 80|My great-grandpa is eighty years old.|EIGHT + Y.|eigh|ie igh|Old English
squirrel|squir·rel|noun|a small animal with a bushy tail|The squirrel hid an acorn in the yard.|squ + IR + REL. Two R's like a bushy tail.|rr|qu rControl double|Latin, through French
giraffe|gi·raffe|noun|a very tall animal with a long neck|The giraffe ate leaves from the treetop.|G says J before I. Two F's for the long neck, one E for the tail.|g,ffe|softG double silentE|Arabic, through Italian
mosquito|mos·qui·to|noun|a small flying bug that bites|A mosquito bit me on the arm.|The "kee" sound is spelled QUI: mos-QUI-to.|qui|qu|Spanish
pumpkin|pump·kin|noun|a big round orange vegetable|We carved a pumpkin for fall.|You PUMP the PUMPKIN: pump + kin.|mp|compound|Greek, through French
treasure|treas·ure|noun|gold, jewels, or other valuable things|The pirates buried their treasure.|The "zh" sound is spelled S, like measure and pleasure.|ea,sure|vowelTeam|Greek, through French
measure|meas·ure|verb|to find the size of something|Use a ruler to measure the line.|MEAS + URE, just like treasure and pleasure.|ea,sure|vowelTeam|Latin, through French
picture|pic·ture|noun|a drawing, painting, or photo|I drew a picture of my cat.|-TURE says "cher": pic-TURE, na-TURE.|ture|ture|Latin
adventure|ad·ven·ture|noun|an exciting trip or experience|Camping in the woods was a real adventure.|ad + VEN + TURE. -ture says "cher".|ture|ture|Latin
nervous|nerv·ous|adjective|worried or a little scared|I felt nervous before my turn.|-OUS means "full of": nervous = full of nerves.|ous|ous|Latin
famous|fa·mous|adjective|known by many people|The famous singer waved to the crowd.|fame becomes famous: drop the E, add -OUS.|ous|ous dropE|Latin
careful|care·ful|adjective|paying close attention to avoid mistakes|Be careful with the scissors.|care + ful. -FUL has only ONE L.|ful|ful suffix|Old English
happiness|hap·pi·ness|noun|the feeling of being happy|Puppies bring a lot of happiness.|happy becomes happi + ness: change Y to I.|pp,i|yToI double suffix|Old English
stopped|stopped|verb|came to an end (past of stop)|The bus stopped at the corner.|stop + P + ed: double the last letter (1-1-1 rule).|pp|doubling|Old English
swimming|swim·ming|verb|moving through water|We went swimming at the lake.|swim + M + ing: double the M.|mm|doubling|Old English
making|mak·ing|verb|building or creating|We are making cookies for the sale.|make: drop the E, then add -ing.|k|dropE|Old English
families|fam·i·lies|noun|more than one family|Many families came to the picnic.|family: change Y to I, add -ES.|ies|yToI|Latin
bridge|bridge|noun|a road built over water|We walked across the bridge.|-DGE comes right after a short vowel: bri-DGE.|dge|dge|Old English
kitchen|kitch·en|noun|the room where food is cooked|Dad is cooking dinner in the kitchen.|-TCH after a short vowel: ki-TCH-en.|tch|tch schwa|Latin
judge|judge|noun|a person who decides in a court or contest|The judge said she spelled it right.|-DGE after a short vowel: ju-DGE.|dge|dge|Latin, through French
knee|knee|noun|the joint in the middle of your leg|I scraped my knee on the sidewalk.|Silent K at the start, like knock and know.|kn|silent vowelTeam|Old English
knock|knock|verb|to hit a door to be let in|Please knock before you come in.|Silent K, and CK after a short vowel.|kn,ck|silent ck|Old English
thumb|thumb|noun|the short, thick finger on your hand|I gave my friend a thumbs up with my thumb.|B after M is silent: thumb, climb, lamb.|mb|silent|Old English
autumn|au·tumn|noun|the season after summer; fall|Leaves turn orange in autumn.|Silent N! You can hear it in "autumnal".|au,mn|silent vowelTeam|Latin
tongue|tongue|noun|the part of your mouth used for tasting|The dog licked me with its tongue.|ton + GUE. The UE is silent, like in league.|ongue|silent irregular|Old English
stomach|stom·ach|noun|the body part where food goes after you swallow|My stomach growled before lunch.|The "k" sound is spelled CH: a stoMACH ACHe.|ach|irregular schwa|Greek
cough|cough|verb|to push air out of your throat with a noise|Cover your mouth when you cough.|OUGH says "off" here: c + ough.|ough|ough|Middle English
juice|juice|noun|a drink made from fruit|I had orange juice with breakfast.|UI says "oo" like in fruit, and CE says "s".|ui,ce|softC silentE|Latin, through French
fruit|fruit|noun|the sweet part of a plant, like an apple|Grapes are my favorite fruit.|U and I love FRUIT: fr-U-I-t.|ui|vowelTeam|Latin, through French
quiet|qui·et|adjective|making little or no noise|The library is a quiet place.|Two parts: QUI-ET. Don't mix it up with quite.|qu,et|qu|Latin
their|their|pronoun|belonging to them|The twins rode their bikes to school.|THEIR has HEIR (a person who owns things) inside. THERE has HERE inside.|ei|ie homophone|Old Norse
whole|whole|adjective|all of something|I ate the whole sandwich.|The W is silent. The WHOLE thing, not a hole in the ground.|wh|wh silent silentE homophone|Old English
hour|hour|noun|sixty minutes|Recess lasts one hour on Fridays.|Silent H: h + our.|h|silent homophone|Greek, through French
heard|heard|verb|listened to (past of hear)|I heard the bell ring.|You HEAR with your EAR: h-EAR-d.|ear|homophone vowelTeam|Old English
weather|weath·er|noun|what it is like outside, like rainy or sunny|The weather is perfect for a picnic.|We EAT outside in nice wEATher.|ea|homophone vowelTeam|Old English
address|ad·dress|noun|where someone lives|Write your address on the envelope.|ADD your ADDRESS: two D's and two S's.|dd,ss|double floss|French
balloon|bal·loon|noun|a rubber bag filled with air|The red balloon floated away.|BALL + OON: two L's and two O's.|ll,oo|double vowelTeam|Italian
scissors|scis·sors|noun|a tool with two blades for cutting|Cut along the line with your scissors.|Silent C, then double S: sc-i-SS-ors.|sc,ss,ors|silent double|Latin, through French
umbrella|um·brel·la|noun|a cover that keeps rain off you|Take an umbrella, it might rain.|um + BREL + LA: two L's.|ll|double schwa|Italian
until|un·til|preposition|up to the time that|We played outside until dark.|UNTIL has only ONE L (but till has two!).|il|irregular|Old Norse
beginning|be·gin·ning|noun|the start of something|The beginning of the book was exciting.|begin + N + ing: double the N.|nn|doubling|Old English
together|to·geth·er|adverb|with each other|Let's walk to the bus together.|TO GET HER: to + get + her.|geth|compound|Old English
breakfast|break·fast|noun|the first meal of the day|I ate cereal for breakfast.|BREAK + FAST: you break your night-long fast.|ea,fast|compound|English
carried|car·ried|verb|held and moved something (past of carry)|He carried the box up the stairs.|carry: change Y to I, add -ED. Two R's!|rr,ied|yToI double|French
excited|ex·cit·ed|adjective|very happy and eager|I was excited to open my present.|EX + CITE + D. C says S before I.|xc|softC dropE|Latin
exercise|ex·er·cise|noun|activity that makes your body strong|Running is good exercise.|Robot voice: EX-ER-CISE. The "size" sound is spelled CISE.|cise|softC silentE|Latin
illness|ill·ness|noun|a sickness|My illness kept me home from school for two days.|ILL + NESS: two L's from ill and two S's from -ness.|ll,ss|suffix double|Old Norse + English
sloth|sloth|noun|a slow animal that hangs upside down in trees|The sloth hung from the branch all day.|A sloth is so SLOW it dropped the W: SLO + TH.|oth|irregular|Middle English, from "slow"
parade|pa·rade|noun|a group marching down a street to celebrate|We waved flags at the parade.|PA + RADE: the silent E makes the A say its name, like in made.|ade|silentE schwa|French
lead|lead|verb|to go first and show the way|Can you lead us to the library?|EA says long E, like in read and bead: l-EA-d. (The metal lead is spelled the same but sounds like "led".)|ea|vowelTeam|Old English|leed
knit|knit|verb|to make cloth by looping yarn with long needles|Grandma will knit me a scarf.|Silent K, like in knee and knock: K-NIT.|kn|silent homophone|Old English
groan|groan|verb|to make a long, low sound of pain or unhappiness|We all groan when it's time to clean up.|OA says long O, like in moan and boat. Don't mix it up with grown!|oa|vowelTeam homophone|Old English
cloak|cloak|noun|a loose coat with no sleeves, worn over the shoulders|The wizard wore a long purple cloak.|A cloak is like a coat, and both have OA: cl-OA-k.|oa|vowelTeam|French, from a Latin word for "bell" (its shape)
total|to·tal|noun|the whole amount when everything is added up|The total for our snacks was five dollars.|A little TOT named AL: TOT + AL = total.|al|alElIl schwa|Latin, through French
indoors|in·doors|adverb|inside a building|We played indoors because it was raining.|IN + DOORS: in the doors means inside!|oor|compound vowelTeam|English
finish|fin·ish|verb|to come to the end of something|I will finish my homework before dinner.|Only ONE N: FIN + ISH. A fish uses its FIN to FINish the race.|nish||Latin, through French
stout|stout|adjective|thick, sturdy, and strong|The stout tree trunk held up the tire swing.|A stout tree stands OUT: st + OUT.|ou|vowelTeam|French
mustard|mus·tard|noun|a yellow, spicy sauce for hot dogs|I put mustard on my pretzel.|You MUST try the mustARD: MUST + ARD.|ard|rControl|French
narrow|nar·row|adjective|not wide|The path was too narrow for two bikes.|NAR + ROW: two R's. A narrow ROW of seats.|rr,ow|double vowelTeam|Old English
hiking|hik·ing|verb|taking a long walk in nature|We went hiking up the mountain.|hike: drop the E, then add -ING.|ki|dropE|English
remember|re·mem·ber|verb|to keep something in your mind|Remember to bring your lunch.|RE + MEM + BER. It ends in -BER like September, November and December.|mem,ber|erOrAr|Latin, through French
source|source|noun|where something comes from|The sun is our main source of light.|OUR is hiding inside sOURce, and it ends in CE like force.|our,ce|vowelTeam softC silentE|Latin, through French
beasts|beasts|noun|large, wild animals|The beasts in the story roared at night.|Beasts like to EAT: b-EA-sts.|ea|vowelTeam|Latin, through French
grumpily|grump·i·ly|adverb|in a cranky, grouchy way|He grumpily stomped up the stairs to bed.|grumpy: change Y to I, then add -LY.|ily|yToI suffix|English
humble|hum·ble|adjective|not proud or bragging|She stayed humble even after winning the race.|A humble bumblebee hums: humble and bumble both end in -MBLE.|ble|le|Latin, through French
distance|dis·tance|noun|how far apart two things are|The distance from my house to school is one mile.|DIS + TANCE: an ANT can walk a long distANCE.|ance|schwa softC|Latin, through French
frazzled|fraz·zled|adjective|worn out and upset|Mom felt frazzled after the busy morning.|Two Z's, like a frazzled bee going zzzz: fraZZled.|zz|double le|English
trouble|trou·ble|noun|a problem or difficulty|The puppy got into trouble for chewing my shoe.|Trouble rhymes with double, and they're spelled alike: tr-OU-BLE, d-OU-BLE.|ou,ble|vowelTeam le|Latin, through French
holiday|hol·i·day|noun|a special day when people celebrate|Thanksgiving is my favorite holiday.|It started as HOLY DAY: holi + day.|holi|compound yToI|Old English, "holy day"
spiders|spi·ders|noun|small animals with eight legs that spin webs|The spiders spun webs in the garden.|A spider is a SPY: SPI + DERS. The I says its name.|pi|erOrAr|Old English
guide|guide|noun|a person who shows the way|Our guide led us through the museum.|The silent U after G keeps it hard, like in guard and guess. A guide helps U!|gu|silent silentE|French
company|com·pa·ny|noun|a business, or people who are with you|My dad works for a computer company.|COM + PA + NY: Pa keeps you company!|pany|schwa|Latin, through French
medium|me·di·um|adjective|in the middle; not big and not small|I'd like a medium cup of juice.|ME + DI + UM. It ends in -UM, like museum.|ium|schwa|Latin
foolish|fool·ish|adjective|silly; not wise|It was foolish to leave my bike out in the rain.|FOOL + ISH: acting like a fool.|oo|suffix vowelTeam|French + English
result|re·sult|noun|what happens because of something else|The result of the race was a tie.|RE + SULT: one S, one L. Say it like a robot: RE-SULT.|sult||Latin
pearls|pearls|noun|smooth, shiny balls that grow inside oysters|Her necklace was made of pearls.|You wear pearls near your EARS: p-EAR-ls. (Purl, a knitting stitch, sounds the same.)|ear|rControl vowelTeam homophone|French
shivering|shiv·er·ing|verb|shaking because you are cold or scared|I was shivering at the bus stop.|SHIVER + ING: just add -ING. One V!|iv|suffix erOrAr|Middle English
smoothly|smooth·ly|adverb|in an even way, without bumps or trouble|The plane landed smoothly.|SMOOTH + LY: no E in the middle.|thly|suffix vowelTeam|Old English
seventy|sev·en·ty|noun|the number 70|My grandpa is seventy years old.|SEVEN + TY: keep all of seven.|en|suffix schwa|Old English
breeze|breeze|noun|a light, gentle wind|A cool breeze blew through the window.|Double E, then ZE: the breeze goes eeee-zzzz.|ee,ze|vowelTeam silentE|probably Spanish
bamboo|bam·boo|noun|a tall plant with hollow, woody stems|Pandas love to eat bamboo.|BAM! BOO! Two O's at the end.|oo|vowelTeam|Malay, through Dutch
relax|re·lax|verb|to rest and calm down|I like to relax in a warm bath.|RE + LAX: X makes the "ks" sound.|lax|prefix|Latin
safety|safe·ty|noun|being safe from harm|Wear a helmet for safety.|SAFE + TY: keep the E from safe.|fety|suffix silentE|Latin, through French
entire|en·tire|adjective|whole; all of it|I read the entire book in one day.|EN + TIRE: the ENTIRE TIRE.|tire|compound silentE|Latin, through French
ginger|gin·ger|noun|a spicy root used in cooking|Mom put ginger in the stir-fry.|Both G's say "j" because they come before I and E.|g,ger|softG erOrAr|Latin
pennies|pen·nies|noun|more than one penny|I saved fifty pennies in my piggy bank.|penny: change Y to I and add -ES. Keep the double N!|nn,ies|yToI double|Old English
afraid|a·fraid|adjective|scared|My little brother is afraid of the dark.|A + FRAID: AI says long A in the middle of a word, like in rain.|ai|vowelTeam schwa|French, through Middle English
charming|charm·ing|adjective|very pleasing or delightful|The tiny cottage by the lake was charming.|CHARM + ING: just add -ING.|ar|suffix rControl|Latin, through French
tangy|tang·y|adjective|having a sharp, zingy taste|The lemonade was sweet and tangy.|TANG + Y: a tang is a sharp taste.|gy|suffix|Scandinavian
barge|barge|noun|a long, flat boat that carries heavy loads|A barge full of coal floated down the river.|BAR + GE: the E makes the G say "j", like in large.|ge|softG rControl|Latin, through French
cottage|cot·tage|noun|a small house|We stayed in a cottage by the lake.|Two T's: COT + TAGE. It ends in -AGE like village.|tt,age|double softG|English + French
dangle|dan·gle|verb|to hang loosely and swing|My feet dangle off the edge of the dock.|DAN + GLE: it ends in -GLE like jungle.|gle|le|probably Scandinavian
soared|soared|verb|flew high in the air|The eagle soared over the mountains.|An OAR is inside sOARed: the bird rowed through the sky. Don't mix it up with sword!|oar|rControl vowelTeam homophone|Latin, through French
buttons|but·tons|noun|small round things that fasten clothes|My coat has four big buttons.|BUTT + ONS: two T's, like in butter.|tt,ons|double schwa|French
tiptoed|tip·toed|verb|walked quietly on the tips of your toes|I tiptoed past my sleeping baby sister.|TIP + TOE + D: keep the E from toe.|oed|compound vowelTeam|English
burlap|bur·lap|noun|a rough, heavy cloth used to make bags|The potatoes came in a burlap sack.|BUR + LAP: a scratchy sack on your LAP.|bur|rControl|English (origin unknown)
butterflies|but·ter·flies|noun|insects with large, colorful wings|Butterflies landed on the purple flowers.|BUTTER + FLIES: fly changes Y to I and adds -ES.|tt,ies|compound yToI double|Old English
carefully|care·ful·ly|adverb|with close attention, to avoid mistakes|Carry the eggs carefully.|CARE + FUL + LY: -ful has one L, and -ly brings the second L.|e,fully|ful suffix|Old English
tractor|trac·tor|noun|a strong farm machine that pulls heavy things|The farmer drove the tractor across the field.|TRACT + OR: a tractor has a motOR.|or|erOrAr|Latin
fickle|fick·le|adjective|changing your mind a lot|My fickle cat loves a toy one day and ignores it the next.|Fickle rhymes with pickle and ends the same way: -CKLE. A fickle pickle!|ckle|ck le|Old English
boycotting|boy·cott·ing|verb|refusing to buy or use something, as a protest|The students were boycotting the new cafeteria rule.|BOY + COTT + ING: two T's. It is named after a real man, Captain Boycott.|oy,tt|vowelTeam double suffix|English, from Charles Boycott
woven|wo·ven|adjective|made by weaving threads or strips over and under|The basket was woven from long pieces of straw.|There's an OVEN in wOVEN.|oven|irregular|Old English
custody|cus·to·dy|noun|the job of caring for and protecting someone or something|The zookeeper took custody of the baby tiger.|Robot voice: CUS-TO-DY.|tody|schwa|Latin
rigid|rig·id|adjective|stiff; does not bend|The cardboard was too rigid to fold.|RIG + ID: G says "j" before I, like in giraffe.|gid|softG|Latin
salary|sal·a·ry|noun|money paid regularly for a job|The new job pays a good salary.|SAL + A + RY: it comes from sal, the Latin word for salt. Robot voice: SAL-A-RY.|lar|schwa|Latin
lounge|lounge|verb|to sit or lie back in a lazy, relaxed way|We like to lounge by the pool in summer.|L + OUN + GE: OU says "ow" like in out, and GE says "j" like in orange.|ou,ge|vowelTeam softG silentE|
December|De·cem·ber|noun|the twelfth month of the year|It snowed a lot last December.|DECEM means ten in Latin: it was the tenth month long ago. Capital D!|cem|softC erOrAr|Latin
versus|ver·sus|preposition|against|Tonight's game is the Tigers versus the Bears.|VER + SUS. The short form "vs." uses the first letter of each part: V and S.|er,sus|rControl|Latin
tissues|tis·sues|noun|soft papers for blowing your nose|Please pass me the box of tissues.|TISS + UES: two S's, and UE like in blue.|ss,ue|double vowelTeam|Latin, through French
cuddle|cud·dle|verb|to hold close in a loving way|I like to cuddle with my puppy.|CUD + DLE: two D's, like puddle and huddle.|dd,le|double le|English
clever|clev·er|adjective|smart and quick at thinking|The clever fox found a way out of the trap.|There's EVER inside clEVER.|ever|erOrAr|Middle English
wetlands|wet·lands|noun|land soaked with water, like a swamp or marsh|Frogs and herons live in the wetlands.|WET + LANDS: lands that are wet!|lands|compound|English
kelp|kelp|noun|a large, brown seaweed|Sea otters wrap themselves in kelp while they sleep.|It starts with K, because C before E would say "s".|k|softC|Middle English
sniffling|snif·fling|verb|sniffing again and again, like when you have a cold|She was sniffling all through the movie.|SNIFF + LING: keep both F's from sniff.|ff,ling|double dropE|English
permit|per·mit|verb|to allow|Mom will permit us to stay up late on Friday.|PER + MIT: just one T at the end.|per|rControl|Latin
relief|re·lief|noun|the good feeling when worry or pain goes away|It was a relief to find my lost dog.|There's a LIE in reLIEf. I before E!|ie|ie|Latin, through French
molten|mol·ten|adjective|melted by great heat|Molten rock flowed out of the volcano.|MOLT + EN: melted rock is molten. Hear the T.|ten|schwa|Old English
proclaim|pro·claim|verb|to announce to everyone|The king will proclaim a holiday for the whole kingdom.|PRO + CLAIM: to proclaim is to claim something loudly.|ai|prefix vowelTeam|Latin
granola|gra·no·la|noun|a crunchy food made of oats, nuts, and dried fruit|I sprinkled granola on my yogurt.|Granola is made of GRAINs: GRAN + OLA.|ola|schwa|English (first a brand name)
fierce|fierce|adjective|wild, strong, and scary|The fierce lion roared at the crowd.|Fierce and pierce rhyme and end the same: -IERCE.|ie,ce|ie softC silentE|Latin, through French
disappear|dis·ap·pear|verb|to go out of sight|The magician made the coin disappear.|DIS + APPEAR: one S from dis-, two P's from appear.|s,pp|prefix double|Latin, through French
jovial|jo·vi·al|adjective|cheerful and full of fun|Our jovial neighbor always waves and laughs.|It comes from Jove, a happy name for Jupiter: JOVI + AL.|ial|alElIl schwa|Latin
duration|du·ra·tion|noun|how long something lasts|We stayed inside for the duration of the storm.|DURA + TION: the "shun" sound is -TION.|tion|tion|Latin
reinstate|re·in·state|verb|to put back in a job, team, or place|The coach will reinstate the player next week.|RE + IN + STATE: three small words glued together.|rein|prefix compound silentE|English
lullaby|lul·la·by|noun|a soft song that helps a baby fall asleep|Dad sang a lullaby to my baby brother.|You LULL A BabY to sleep: LULL + A + BY.|ll,aby|double schwa|English
marlin|mar·lin|noun|a big ocean fish with a long, pointed nose|The fisherman caught a huge marlin.|MAR + LIN. It's named after a sailor's pointy tool, the marlinspike, because of its pointy nose.|lin|rControl|English
puffy|puff·y|adjective|swollen or fluffy|My eyes were puffy after I cried.|PUFF + Y: keep both F's.|ff|double suffix|English
basement|base·ment|noun|the floor of a building that is under the ground|We keep our bikes in the basement.|BASE + MENT: keep the E from base.|ase|suffix silentE|English
invite|in·vite|verb|to ask someone to come to something|I will invite my whole class to my party.|IN + VITE: the silent E makes the I say its name.|ite|silentE|Latin, through French
property|prop·er·ty|noun|something that someone owns|The bike is my brother's property.|PROPER + TY: keep all of PROPER.|per|suffix schwa|Latin, through French
beneath|be·neath|preposition|under|The cat hid beneath the bed.|There's EAT in benEATh: BE + NEATH.|eath|vowelTeam|Old English
awning|awn·ing|noun|a cloth roof that sticks out over a window or door|We stood under the store's awning to stay dry.|AW + NING: AW says "aw", like in saw and paw.|aw|vowelTeam|English (origin unknown)
lunar|lu·nar|adjective|having to do with the moon|We watched the lunar eclipse from the backyard.|LUNA means moon in Latin: LUNA + R. It ends in -AR like solar.|ar|erOrAr|Latin
elite|e·lite|adjective|the very best of a group|Only elite swimmers make the Olympic team.|E + LITE: the I says "ee" because it's a French word.|ite|silentE irregular|French
thimble|thim·ble|noun|a small cap that protects your finger when you sew|Grandma put a thimble on her finger to sew.|Thimble comes from thumb: THIM + BLE.|mble|le|Old English, from "thumb"
warrior|war·ri·or|noun|a brave fighter|The warrior carried a shield and a sword.|A warrior goes to WAR: WAR + RI + OR. Two R's, and it ends in -OR.|rr,ior|double erOrAr|French
laughter|laugh·ter|noun|the sound of laughing|The room was filled with laughter.|LAUGH + TER: keep all of laugh.|augh|augh suffix|Old English
hurdler|hur·dler|noun|a runner who jumps over hurdles in a race|The hurdler leaped over the last fence.|HURDLE + R: just add R to hurdle.|ur,ler|rControl suffix|Old English
inferior|in·fe·ri·or|adjective|not as good|This cheap umbrella is inferior to my old one.|IN + FERI + OR: it ends in -OR, like its opposite, superior.|ior|erOrAr|Latin
dictionary|dic·tion·ar·y|noun|a book that lists words and what they mean|Look up the word in the dictionary.|DICTION + ARY: diction means words, and a dictionary is full of them.|tion,ary|tion suffix|Latin
examine|ex·am·ine|verb|to look at closely|The doctor will examine my sore throat.|EXAM + INE: an exam is how a teacher examines what you know.|ine|suffix silentE|Latin, through French
opposite|op·po·site|adjective|completely different|Hot is the opposite of cold.|OP + PO + SITE: two P's, and it ends like a web SITE.|pp,site|double schwa silentE|Latin, through French
`;

/* Her words' memory tricks as the recorded voice says them (tools/make-voices.mjs records these; the screen shows the
   trick above). Letters are spelled out with commas ("L, E, A, D"): the voice reads "EA" as a word, and a lone A before
   a word as "uh". Bits it would misread ("tion", "zzzz") are said another way. */
window.TIP_SAY = {
  "illness": "Ill, plus ness. Two L's from ill, and two S's from ness.",
  "lead": "E, A, says a long E, like in reed and bead. L, E, A, D. The metal called led is spelled the same way, but it sounds like led.",
  "groan": "O, A, says a long O, like in moan and boat. Don't mix it up with grown, G, R, O, W, N, like a plant that has grown.",
  "buttons": "Two T's in the middle, like in butter.",
  "cuddle": "Two D's in the middle, like in puddle and huddle.",
  "puffy": "Puff, plus Y. Keep both F's from puff.",
  "sloth": "A sloth is so slow, it dropped the W. S, L, O, then T, H.",
  "knit": "It starts with a silent K, like in knee and knock. K, N, I, T.",
  "cloak": "A cloak is like a coat, and both have the letters O, A. C, L, O, A, K.",
  "tiptoed": "Tip, plus toe, plus D. Keep the E from toe.",
  "clever": "There's the word ever, hiding inside clever.",
  "basement": "Base, plus ment. Keep the E from base.",
  "parade": "The silent E at the end makes the second A, say its name, like in made.",
  "whistle": "W, H, then I, S, then T, L, E. The T is silent, like in castle.",
  "total": "A little tot named Al. Tot, plus Al, makes total.",
  "burlap": "B, U, R, plus lap. A scratchy sack on your lap.",
  "wetlands": "Wet, plus lands. Lands that are wet!",
  "invite": "In, then V, I, T, E. The silent E at the end makes the I say its name.",
  "indoors": "In, plus doors. In the doors means inside!",
  "trouble": "Trouble rhymes with double, and they end the same way: O, U, B, L, E.",
  "relax": "R, E, plus lax. The X at the end sounds like the end of box.",
  "butterflies": "Butter, plus flies. Fly changes the Y to an I, and adds E, S.",
  "kelp": "It starts with a K, because a C before an E would sound like S, as in cell.",
  "property": "Proper, plus T, Y. Keep all of proper.",
  "finish": "Only one N. Fin, plus ish. A fish uses its fin to finish the race.",
  "holiday": "It started as holy day. H, O, L, I, plus day.",
  "safety": "Safe, plus T, Y. Keep the E from safe.",
  "carefully": "Care, plus ful, plus L, Y. The ful has just one L, and L, Y brings the second L.",
  "sniffling": "Sniff, plus ling. Keep both F's from sniff.",
  "beneath": "There's the word eat in beneath. Be, plus neath.",
  "stout": "A stout tree stands out. S, T, plus out.",
  "spiders": "A spider is a spy. S, P, I, then D, E, R, S. The I says its name.",
  "entire": "En, plus tire. The entire tire!",
  "tractor": "Tract, plus O, R. A tractor has a motor, and both end in O, R.",
  "permit": "Purr, plus mit. Just one T at the end.",
  "awning": "A, W, plus ning. A, W says aw, like in saw and paw.",
  "library": "Two R's! L, I, B, R, A, R, Y. Don't skip the first R: lie, brair, ee.",
  "guide": "The silent U after the G keeps the G hard, like in guard and guess. A guide helps you!",
  "hospital": "Your pal is in the hospital. It ends in A, L, like pal.",
  "fickle": "Fickle rhymes with pickle, and it ends the same way: C, K, L, E. A fickle pickle!",
  "relief": "There's a lie in relief. I before E!",
  "lunar": "Luna means moon in Latin. Luna, plus R. It ends in A, R, like solar.",
  "mustard": "You must try the mustard! Must, plus A, R, D.",
  "company": "Com, plus pa, plus N, Y. Pa keeps you company!",
  "ginger": "Both G's sound like a J, because they come before an I and an E.",
  "boycotting": "Boy, plus cott, plus ing. Two T's. It is named after a real man, Captain Boycott.",
  "molten": "Molt, plus E, N. Melted rock is molten. Hear the T!",
  "elite": "E, plus lite. The I says ee, because it's a French word.",
  "narrow": "Nar, plus row. Two R's. A narrow row of seats.",
  "medium": "Me, plus dee, plus um. It ends in U, M, like museum.",
  "pennies": "Penny: change the Y to an I, and add E, S. Keep the double N!",
  "woven": "There's an oven in woven! W, plus oven.",
  "proclaim": "Pro, plus claim. To proclaim is to claim something loudly.",
  "thimble": "Thimble comes from thumb. Thim, plus B, L, E.",
  "hiking": "Hike: drop the E, then add I, N, G.",
  "foolish": "Fool, plus ish. Acting like a fool.",
  "afraid": "A, plus fraid. A, I, says a long A, like in rain.",
  "custody": "Robot voice: cuss, toe, dee.",
  "granola": "Granola is made of grains. Gran, plus O, L, A.",
  "warrior": "A warrior goes to war. Two R's, and it ends in O, R.",
  "remember": "Ree, plus mem, plus ber. It ends in B, E, R, like September, November, and December.",
  "result": "Ree, plus sult. One S, one L. Say it like a robot: ree, sult.",
  "charming": "Charm, plus ing. Just add I, N, G.",
  "rigid": "Rig, plus I, D. The G sounds like a J before an I, like in giraffe.",
  "fierce": "Fierce and pierce rhyme, and they end the same way: I, E, R, C, E.",
  "laughter": "Laugh, plus T, E, R. Keep all of laugh.",
  "source": "The word our is hiding inside source, and it ends in C, E, like force.",
  "pearls": "You wear pearls near your ears. P, ear, L, S. Purl, P, U, R, L, is a knitting stitch that sounds the same.",
  "tangy": "Tang, plus Y. A tang is a sharp taste.",
  "salary": "Sal, plus A, plus R, Y. It comes from sal, the Latin word for salt. Robot voice: sal, A, ree.",
  "disappear": "Dis, plus appear. One S from dis, and two P's from appear.",
  "hurdler": "Hurdle, plus R. Just add an R to hurdle.",
  "beasts": "Beasts like to eat! B, E, A, S, T, S.",
  "shivering": "Shiver, plus ing. Just add I, N, G. One V!",
  "barge": "Bar, plus G, E. The E makes the G sound like a J, like in large.",
  "lounge": "O, U, makes the sound you hear in out. And G, E sounds like a J, like in orange.",
  "jovial": "It comes from Jove, a happy name for Jupiter. Jovi, plus A, L.",
  "inferior": "It ends in O, R, like its opposite, superior.",
  "grumpily": "Grumpy: change the Y to an I, then add L, Y.",
  "smoothly": "Smooth, plus L, Y. No E in the middle.",
  "cottage": "Two T's. Cot, then T, A, G, E. It ends in A, G, E, like village.",
  "december": "Decem means ten in Latin. It was the tenth month long ago. Capital D!",
  "duration": "The shun sound at the end is spelled T, I, O, N, like in nation.",
  "dictionary": "Diction, plus A, R, Y. Diction means words, and a dictionary is full of them.",
  "humble": "A humble bumblebee hums. Humble and bumble both end in M, B, L, E.",
  "seventy": "Seven, plus T, Y. Keep all of seven.",
  "dangle": "Dan, plus G, L, E. It ends in G, L, E, like jungle.",
  "business": "Bus, plus I, plus ness. I ride the bus to my business.",
  "reinstate": "Ree, plus in, plus state. Three small words glued together.",
  "examine": "Exam, plus I, N, E. An exam is how a teacher examines what you know.",
  "distance": "An ant can walk a long distance. It ends in A, N, C, E.",
  "breeze": "Double E, then Z, E, like in sneeze and freeze.",
  "soared": "An oar is inside soared. The bird rowed through the sky! Don't mix it up with sword, S, W, O, R, D.",
  "versus": "Ver, plus sus. The short way to write it, V, S, uses the first letter of each part.",
  "lullaby": "You lull a baby to sleep. Lull, plus A, plus by.",
  "opposite": "Op, plus poe, plus site. Two P's, and it ends like a web site.",
  "frazzled": "Two Z's, like the buzz of a frazzled bee!",
  "bamboo": "Bam! Boo! Two O's at the end.",
  "tissues": "Tiss, plus U, E, S. Two S's, and U, E, like in blue.",
  "marlin": "Mar, plus lin. It's named after a sailor's pointy tool, the marlinspike, because of its pointy nose."
};

/* Her words' funny tricks: a silly picture or story that holds on to the hard part of the spelling (TIP_SAY above is the
   plain pattern). show is what the screen shows; say is what the voice says, with letters spelled out and sound effects
   written the way the voice reads them ("Shush", not "Shh"). tools/make-voices.mjs records the say lines. */
window.FUN = {
  "illness": {show: "This word feels so ILL, it's seeing double: a double L and a double S!", say: "This word feels so ill, it's seeing double: a double L, and a double S!"},
  "lead": {show: "To lead a parade, shout: \"Everyone After me!\" E, A: l-EA-d.", say: "To leed a parade, shout: Everyone, After me! E, A. L, E, A, D."},
  "groan": {show: "When your tummy hurts, you groan: \"Oh... Ah...\" That's the O, A in gr-OA-n!", say: "When your tummy hurts, you groan: Oh... Ah... That's the O, A, in groan. G, R, O, A, N."},
  "buttons": {show: "Oops! Grandpa sat on the remote. His BUTT is ON the buttons! BUTT + ON + S.", say: "Oops! Grandpa sat on the remote. His butt is on the buttons! Butt, plus on, plus S."},
  "cuddle": {show: "The two D's in the middle are cuddling each other: cu-DD-le. Awww!", say: "The two D's in the middle are cuddling each other. C, U, D, D, L, E. Aw!"},
  "puffy": {show: "The big bad wolf huffed and PUFFED: F! F! So puffy has two F's.", say: "The big bad wolf huffed and puffed: F! F! So puffy has two F's."},
  "sloth": {show: "The sloth was too lazy to carry the W from SLOW, so it dropped it and fell asleep: S-L-O-TH.", say: "The sloth was too lazy to carry the W from slow, so it dropped it, and fell asleep. S, L, O, T, H."},
  "knit": {show: "A sneaky Kitten hides at the start of knit, playing with Grandma's yarn. Shhh! The K is silent.", say: "A sneaky kitten hides at the start of knit, playing with Grandma's yarn. Shush! The K is silent."},
  "cloak": {show: "Count Dracula swirls his cloak and says \"Oh! Ah!\" That's the O, A in cl-OA-k.", say: "Count Dracula swirls his cloak and says: Oh! Ah! That's the O, A, in cloak. C, L, O, A, K."},
  "tiptoed": {show: "TIP + TOE + D. The E is your little pinky toe: don't leave it behind!", say: "Tip, plus toe, plus D. The E is your little pinky toe. Don't leave it behind!"},
  "clever": {show: "\"I'm the cleverest cat EVER!\" bragged the cat. CL + EVER.", say: "I'm the cleverest cat ever, bragged the cat. C, L, plus ever!"},
  "basement": {show: "Our baseball hit the BASE and rolled down into the BASEment! BASE + MENT.", say: "Our baseball hit the base, and rolled down into the basement! Base, plus ment."},
  "parade": {show: "Everyone at the parade is drinking lemonADE: par-ADE, lemon-ADE!", say: "Everyone at the parade is drinking lemonade! Parade ends just like lemonade: A, D, E."},
  "whistle": {show: "Whistle starts with WH, like the wind. And the T is silent: its lips are busy whistling!", say: "Whistle starts with W, H, like the wind. And the T is silent, because its lips are busy whistling!"},
  "total": {show: "Little Al the tot adds up his toys: TOT + AL = total!", say: "Little Al the tot adds up his toys. Tot, plus Al, makes total!"},
  "burlap": {show: "Baby BURPed on Daddy's LAP! Take the P off burp: BUR + LAP.", say: "Baby burped on Daddy's lap! Take the P off burp: B, U, R, plus lap."},
  "wetlands": {show: "The frog says: \"Wetlands are LANDS that are WET! Ribbit!\" WET + LANDS.", say: "The frog says: Wetlands are lands that are wet! Ribbit! Wet, plus lands."},
  "invite": {show: "You invite friends IN. The E at the end is the doorbell: ding-dong! It makes the I say its name.", say: "You invite friends in. The E at the end is the doorbell. Ding dong! It makes the I say its name."},
  "indoors": {show: "Rainy day? Stay IN the DOORS: IN + DOORS. The two O's are doorknobs!", say: "Rainy day? Stay in the doors! In, plus doors. The two O's are doorknobs!"},
  "trouble": {show: "DOUBLE trouble! Trouble is spelled just like double, with T, R in front: tr-OUBLE, d-OUBLE.", say: "Double trouble! Trouble is spelled just like double, with T, R in front. O, U, B, L, E."},
  "relax": {show: "The X at the end is YOU, flopped on the couch with your arms and legs stretched out: rela-X!", say: "The X at the end is you, flopped on the couch, with your arms and legs stretched out! R, E, L, A, X."},
  "butterflies": {show: "A stick of BUTTER with wings: BUTTER + FLY! For more than one, the Y flies away and I-E-S land.", say: "Picture a stick of butter with wings! Butter, plus fly. For more than one, the Y flies away, and I, E, S land."},
  "kelp": {show: "The Kraken sea monster wears kelp like a wig. K for Kraken, K for kelp!", say: "The Kraken sea monster wears kelp like a wig! K for Kraken, K for kelp."},
  "property": {show: "A very PROPER penguin in a top hat says, \"Get off my PROPERty!\" PROPER + TY.", say: "A very proper penguin in a top hat says: Get off my property! Proper, plus T, Y."},
  "finish": {show: "Shark race! The shark wins by a FIN: FIN-ish! One fin, one N.", say: "Shark race! The shark wins by a fin. Fin, plus ish! One fin, one N."},
  "holiday": {show: "Holiday started as HOLY DAY. On a holiday, the Y goes on vacation and I takes its place: hol-I-day!", say: "Holiday started as holy day. On a holiday, the Y goes on vacation, and I takes its place! H, O, L, I, day."},
  "safety": {show: "Lock the E in the SAFE so it stays safe: SAFE + TY. Safety first!", say: "Lock the E in the safe, so it stays safe! Safe, plus T, Y. Safety first!"},
  "carefully": {show: "Carry the eggs carefully! The two L's are your two careful hands: CARE + FUL + LY.", say: "Carry the eggs carefully! The two L's are your two careful hands. Care, plus ful, plus L, Y."},
  "sniffling": {show: "A runny nose sniffs twice: sniFF! sniFF! Two F's in sniffling.", say: "A runny nose sniffs twice: sniff, sniff! Two F's in sniffling."},
  "beneath": {show: "The monster beneath your bed EATS your lost socks! ben-EAT-h.", say: "The monster beneath your bed eats your lost socks! B, E, N, plus eat, plus H."},
  "stout": {show: "A stout snowman sticks his round belly OUT: ST + OUT!", say: "A stout snowman sticks his round belly out! S, T, plus out."},
  "spiders": {show: "Spiders are secret SPIES. Their disguise? They swap the Y for an I: sp-I-ders!", say: "Spiders are secret spies. Their disguise? They swap the Y for an I! S, P, I, D, E, R, S."},
  "entire": {show: "Oh no! The ENTIRE car rolled away on one TIRE: en-TIRE!", say: "Oh no! The entire car rolled away on one tire! En, plus tire."},
  "tractor": {show: "Meet Doctor Tractor, the farm doctor! DoctOR and tractOR both end in O, R.", say: "Meet Doctor Tractor, the farm doctor! Doctor and tractor both end in O, R."},
  "permit": {show: "If you're PERfect, Mom might PERmit a cookie! PER, like perfect, then M-I-T.", say: "If you're perfect, Mom might permit a cookie! P, E, R, like perfect, then M, I, T."},
  "awning": {show: "A puppy naps in the shade of the awning, and everyone says \"AWW!\" AW + NING.", say: "A puppy naps in the shade of the awning, and everyone says: Aw! A, W, plus ning."},
  "library": {show: "Shhh! A dinosaur in the library whispers \"RAR!\" Find the RAR in lib-RAR-y.", say: "Shush! A dinosaur in the library whispers: rar! Find the R, A, R, in L, I, B, R, A, R, Y."},
  "guide": {show: "A good guide takes care of U and I: g-U-I-de!", say: "A good guide takes care of U and I! G, U, I, D, E."},
  "hospital": {show: "Your PAL swallowed a peach PIT! Quick, to the hos-PIT-AL!", say: "Your pal swallowed a peach pit! Quick, to the hospital! H, O, S, plus pit, plus A, L."},
  "fickle": {show: "A fickle pickle can't make up its mind: \"I'm sweet! No, I'm sour!\" Fickle ends just like pickle: C-K-L-E.", say: "A fickle pickle can't make up its mind: I'm sweet! No, I'm sour! Fickle ends just like pickle: C, K, L, E."},
  "relief": {show: "Phew! What a relief to LIE down after a long day: re-LIE-f.", say: "Phew! What a relief to lie down after a long day! R, E, plus lie, plus F."},
  "lunar": {show: "Astronauts drive a lunAR cAR on the moon! Lunar ends in A-R, like car.", say: "Astronauts drive a lunar car on the moon! Lunar ends in A, R, like car."},
  "mustard": {show: "You MUST know: mustard stains are HARD to wash out! MUST + ARD.", say: "You must know: mustard stains are hard to wash out! Must, plus A, R, D."},
  "company": {show: "When company comes, PA cooks pancakes for everyone: com-PA-ny!", say: "When company comes, Pa cooks pancakes for everyone! C, O, M, plus pa, plus N, Y."},
  "ginger": {show: "A gentle giant giraffe named Ginger! Every G in ginger is soft, like in giraffe.", say: "A gentle giant giraffe named Ginger! Every G in ginger is soft, like in giraffe."},
  "boycotting": {show: "A BOY on a COT is boycotting bedtime! BOY + COTT + ING, with two T's.", say: "A boy on a cot refuses to sleep. He's boycotting bedtime! Boy, plus cot, plus T, I, N, G. Two T's!"},
  "molten": {show: "Molten lava is TEN times hotter than your soup! mol-TEN.", say: "Molten lava is ten times hotter than your soup! M, O, L, plus ten."},
  "elite": {show: "An elite king has two bodyguards: one E in front and one E in back! E-LIT-E.", say: "An elite king has two bodyguards: one E in front, and one E in back! E, L, I, T, E."},
  "narrow": {show: "Zoom! An ARROW flies down a narrow hallway: N + ARROW = narrow!", say: "Zoom! An arrow flies down a narrow hallway! N, plus arrow."},
  "medium": {show: "Ordering pizza: \"ME? DIet? UM... I'll take a medium!\" ME + DI + UM.", say: "Ordering pizza: Me? Diet? Um... I'll take a medium! Me, plus D, I, plus um."},
  "pennies": {show: "Penny has twin N's, like two shiny pennies! For more than one, Y says \"bye-bye\" and I, E, S say \"hi!\"", say: "Penny has twin N's, like two shiny pennies! For more than one, Y says bye bye, and I, E, S say hi!"},
  "woven": {show: "Silly Grandma put her woven basket in the OVEN! W + OVEN.", say: "Silly Grandma put her woven basket in the oven! W, plus oven."},
  "proclaim": {show: "The PRO wrestler grabs the mic and proclaims: \"I CLAIM the gold belt!\" PRO + CLAIM.", say: "The pro wrestler grabs the mic and proclaims: I claim the gold belt! Pro, plus claim."},
  "thimble": {show: "Nimble fingers wear a thimble! They rhyme and end the same: I-M-B-L-E.", say: "Nimble fingers wear a thimble! They rhyme, and end the same way: I, M, B, L, E."},
  "hiking": {show: "Halfway up the mountain, the E got tired and went home. Hike, then hiking: no E!", say: "Halfway up the mountain, the E got tired and went home! Hike, then hiking, with no E."},
  "foolish": {show: "A FOOL wears his shoes on his ears: FOOL + ISH. The two O's are his googly eyes!", say: "A fool wears his shoes on his ears! Fool, plus ish. The two O's are his googly eyes!"},
  "afraid": {show: "Pirates are coming on a RAID! Everyone's af-RAID!", say: "Pirates are coming on a raid! Everyone's afraid! A, F, plus raid."},
  "custody": {show: "A robot police officer beeps: \"YOU. ARE. IN. CUS. TO. DY.\" Say it like the robot to hear the O!", say: "A robot police officer beeps: You. Are. In. Cuss. Toe. Dee. Say it like the robot, to hear the O!"},
  "granola": {show: "Granny tastes her granola and sings, \"Oh, la la!\" GRAN + O + LA.", say: "Granny tastes her granola and sings: Oh, lah lah! Gran, plus O, L, A."},
  "warrior": {show: "A junior warrior shouts \"WAR!\" Two R's, and it ends just like junior: I-O-R.", say: "A junior warrior shouts: War! Two R's, and it ends just like junior: I, O, R."},
  "remember": {show: "Remember, remember: it ends like December, with B-E-R!", say: "Remember, remember: it ends like December, with B, E, R!"},
  "result": {show: "The silly robot said, \"Don't inSULT my reSULT!\" Insult and result both end in S-U-L-T.", say: "The silly robot said: Don't insult my result! Insult and result both end in S, U, L, T."},
  "charming": {show: "Prince Charming wears a lucky CHARM bracelet: CHARM + ING!", say: "Prince Charming wears a lucky charm bracelet! Charm, plus ing."},
  "rigid": {show: "Rigid means stiff. Two stiff I's stand guard on each side of the G: r-I-g-I-d.", say: "Rigid means stiff. Two stiff I's stand guard on each side of the G. R, I, G, I, D."},
  "fierce": {show: "A fierce pirate with a pierced ear! Fierce and pierce rhyme and end the same: I-E-R-C-E.", say: "A fierce pirate with a pierced ear! Fierce and pierce rhyme, and end the same way: I, E, R, C, E."},
  "laughter": {show: "Laugh And U Get Happy, Then Everyone Roars: L-A-U-G-H-T-E-R!", say: "Laugh, And, U, Get, Happy, Then, Everyone, Roars! L, A, U, G, H, T, E, R."},
  "source": {show: "Detective: \"What's the SOURCE of that smell?\" It was OUR dog! s-OUR-ce.", say: "The detective asks: What's the source of that smell? It was our dog! S, plus our, plus C, E."},
  "pearls": {show: "Fancy Grandma wears pearls on her EARS: p-EAR-ls.", say: "Fancy Grandma wears pearls on her ears! P, plus ear, plus L, S."},
  "tangy": {show: "A lemon is so tangy, your face scrunches up and asks \"Y?!\" TANG + Y.", say: "A lemon is so tangy, your face scrunches up and asks: Why? Tang, plus Y."},
  "salary": {show: "Legend says Roman soldiers were paid in SALT: a salty SALary! SAL + A + RY.", say: "Legend says Roman soldiers were paid in salt: a salty salary! Sal, plus A, plus R, Y."},
  "disappear": {show: "Abracadabra! The magician makes one S disappear... and POOF! POOF! Two P's appear!", say: "Abracadabra! The magician makes one S disappear, and poof! Poof! Two P's appear!"},
  "hurdler": {show: "A hurdler jumps a HURDLE, then grabs an R at the finish line: HURDLE + R!", say: "A hurdler jumps a hurdle, then grabs an R at the finish line! Hurdle, plus R."},
  "beasts": {show: "The hungry beasts EAT your homework! b-EA-sts.", say: "The hungry beasts eat your homework! B, E, A, S, T, S."},
  "shivering": {show: "Brrr! A lonely V is shivering with no one to hug: only one V in shivering!", say: "Burr! A lonely V is shivering, with no one to hug. Only one V in shivering!"},
  "barge": {show: "A LARGE barge! They rhyme and end the same: A-R-G-E.", say: "A large barge! They rhyme, and end the same way: A, R, G, E."},
  "lounge": {show: "Lazy LOU the lion lounges on the couch all day, eating oranges! LOU + N-G-E, the same ending as orange.", say: "Lazy Lou the lion lounges on the couch all day, eating oranges! L, O, U, like Lou, then N, G, E, like orange."},
  "jovial": {show: "My jolly friend AL is always jovial: JOVI + AL!", say: "My jolly friend Al is always jovial! Jovi, plus A, L."},
  "inferior": {show: "Superior wins, inferior loses, but they shake hands with the same ending: I-O-R!", say: "Superior wins, inferior loses, but they shake hands with the same ending: I, O, R!"},
  "grumpily": {show: "The grumpy troll kicked his Y so hard, it turned into an I: grump-I-ly!", say: "The grumpy troll kicked his Y so hard, it turned into an I! G, R, U, M, P, I, L, Y."},
  "smoothly": {show: "Two smooth marbles (O, O) roll smoothly down the slide: SMOOTH + LY.", say: "Two smooth marbles, O, O, roll smoothly down the slide! Smooth, plus L, Y."},
  "cottage": {show: "A cottage has two chimneys on its roof: the two T's! COT + TAGE.", say: "A cottage has two chimneys on its roof: the two T's! C, O, T, T, A, G, E."},
  "december": {show: "In DECember we DECorate, then warm up by a glowing EMBER: DEC + EMBER!", say: "In December, we decorate, then warm up by a glowing ember! D, E, C, plus ember."},
  "duration": {show: "The duration of our vacation was way too short! They rhyme and end the same: A-T-I-O-N.", say: "The duration of our vacation was way too short! They rhyme, and end the same way: A, T, I, O, N."},
  "dictionary": {show: "Dictionaries live in the library, and both end in A-R-Y!", say: "Dictionaries live in the library, and both end in A, R, Y!"},
  "humble": {show: "A bumblebee says, \"Oh, I'm not special. I'm just a humble bumble!\" Both end in M-B-L-E.", say: "A bumblebee says: Oh, I'm not special. I'm just a humble bumble! Both end in M, B, L, E."},
  "seventy": {show: "Seventy is SEVEN tens, so just give SEVEN a little TY tail: SEVEN + TY!", say: "Seventy is seven tens, so just give seven a little tail: Seven, plus T, Y!"},
  "dangle": {show: "Monkeys dangle in the jungle! Dangle and jungle both end in G-L-E.", say: "Monkeys dangle in the jungle! Dangle and jungle both end in G, L, E."},
  "business": {show: "\"Mind your own BUSiness!\" hissed the snake on the BUS: BUS + I + NESS, with two hissing S's at the end.", say: "Mind your own business, hissed the snake on the bus! Bus, plus I, plus ness, with two hissing S's at the end."},
  "reinstate": {show: "A cowboy grabs his horse's REINS and rides back to his STATE: REIN + STATE!", say: "A cowboy grabs his horse's reins, and rides back to his state! Rein, plus state."},
  "examine": {show: "The detective examines the cookie jar and shouts, \"MINE!\" exa-MINE.", say: "The detective examines the cookie jar and shouts: Mine! E, X, A, plus mine."},
  "distance": {show: "An ant ran the whole distance, then did a happy DANCE! Distance ends like dance: A-N-C-E.", say: "An ant ran the whole distance, then did a happy dance! Distance ends like dance: A, N, C, E."},
  "breeze": {show: "A cold breeze makes the trees SNEEZE! Breeze and sneeze both end in E-E-Z-E.", say: "A cold breeze makes the trees sneeze! Breeze and sneeze both end in E, E, Z, E."},
  "soared": {show: "A silly eagle grabbed an OAR and rowed up into the sky: s-OAR-ed!", say: "A silly eagle grabbed an oar, and rowed up into the sky! S, plus oar, plus E, D."},
  "versus": {show: "Cat VERSUS dog: the cat thinks the dog is SUS! VER + SUS.", say: "Cat versus dog: the cat thinks the dog is sus! Ver, plus sus."},
  "lullaby": {show: "Sing a lullaby to LULL A BaBY to sleep: LULL + A + BY.", say: "Sing a lullaby to lull a baby to sleep. Lull, plus A, plus by."},
  "opposite": {show: "Opposite starts with OP, then flips it around: PO! OP + PO + SITE.", say: "Opposite starts with O, P, then flips it around: P, O! O, P, P, O, plus site."},
  "frazzled": {show: "A frazzled bee zooms around in circles, with two Z's buzzing in the middle: fra-ZZ-led!", say: "A frazzled bee zooms around in circles, with two Z's buzzing in the middle! F, R, A, Z, Z, L, E, D."},
  "bamboo": {show: "A panda munches bamboo. The two O's at the end are the panda's big round eyes!", say: "A panda munches bamboo! The two O's at the end are the panda's big round eyes."},
  "tissues": {show: "Poor SUE has a cold and needs tissues: tis-SUE-s!", say: "Poor Sue has a cold, and needs tissues! T, I, S, plus Sue, plus S."},
  "marlin": {show: "Catch a marlin on your fishing LINE: MAR + LIN, just drop the E!", say: "Catch a marlin on your fishing line! Mar, plus L, I, N."}
};

/* Her school lists (2026-27 study words). Every word starts as new; new words are introduced row by row, alternating the two sheets. */
window.MY_LIST = {
  v: 3,
  bee: "2026-12-10",   // her bee (Thursday); a date set under Parent wins
  groups: [
    {name: "3rd grade", words: "illness sloth parade indoors finish stout library mustard narrow hiking remember source beasts grumpily humble distance frazzled lead knit whistle trouble holiday spiders guide company medium foolish result pearls shivering smoothly seventy breeze bamboo groan cloak total relax safety entire hospital ginger pennies afraid charming tangy barge cottage dangle soared".split(" ")},
    {name: "4th grade", words: "buttons tiptoed burlap butterflies carefully tractor fickle boycotting woven custody rigid salary lounge December business versus tissues cuddle clever wetlands kelp sniffling permit relief molten proclaim granola fierce disappear jovial duration reinstate lullaby marlin puffy basement invite property beneath awning lunar elite thimble warrior laughter hurdler inferior dictionary examine opposite".split(" ")}
  ],
  known: [],
  order: ("illness lead groan buttons cuddle puffy sloth knit cloak tiptoed clever basement parade whistle total burlap wetlands invite " +
    "indoors trouble relax butterflies kelp property finish holiday safety carefully sniffling beneath stout spiders entire tractor permit awning " +
    "library guide hospital fickle relief lunar mustard company ginger boycotting molten elite narrow medium pennies woven proclaim thimble " +
    "hiking foolish afraid custody granola warrior remember result charming rigid fierce laughter source pearls tangy salary disappear hurdler " +
    "beasts shivering barge lounge jovial inferior grumpily smoothly cottage December duration dictionary humble seventy dangle business reinstate examine " +
    "distance breeze soared versus lullaby opposite frazzled bamboo tissues marlin").split(" ")
};
