'use strict';
// ---------------------------------------------------------------------------
// data.js - all names, prices, jobs and tunable numbers live here.
// Change THEME / SHOP names to re-skin the game (e.g. back to original brands).
// ---------------------------------------------------------------------------
const THEME = {
  title: 'THE FAST LANE',
  rival: 'Smith',          // the AI opponent
  thief: 'Slippery Pete',  // the town pickpocket
  paper: 'Daily News',
  version: '1.0.0',
  copyright: 'Copyright (c) 2026 Martin Cook'   // keep in step with LICENSE
};

const CFG = {
  timePerWeek: 60,       // time units per week
  stepCost: 2,           // time units per street step
  shiftTime: 6,          // a work shift
  shiftTimeStudy: 6,     // a lesson takes 6 hours, even if fewer remain
  maxCourses: 4,         // courses you may be enrolled in at once
  enrollBase: 50,        // enrollment fee per course (scaled by the economy)
  gradHap: 5,            // happiness for graduating
  relaxTime: 6,
  goalDefault: 50,       // each goal starts here (each goal is 10-100, so a player's total runs 40-400)
  startCash: 200,
  startRent: 325,
  startRentDue: 4,
  classesPerDegree: 10,
  computerClassCut: 1,   // owning a computer takes this many classes off every degree
  computerIncomeChance: 1 / 7,  // chance each turn that an owned computer earns some money
  computerIncome: [20, 100],
  computerIncomeHap: 3,
  libraryClassCut: 1,    // so does owning the encyclopedia, dictionary and atlas together (LIBRARY)
  hungerPenalty: 20,     // hours lost at the start of the turn after going hungry (wiki: Starvation)
  docStarve: 0.25,       // Doctor Visit chance at the start of a turn: starving
  docSpoiled: 0.5,       // ...food spoiled for lack of a refrigerator
  docRelax: 0.2,         // ...Relaxation at its minimum
  doctorTime: 10,        // hours a Doctor Visit takes
  hungerHapLoss: 2,      // happiness lost to hunger
  sickHapLoss: 4,        // happiness lost to a doctor visit
  spoilHapLoss: [1, 2],  // food spoiled: with a refrigerator (too much food), without one
  breakSocket: 1 / 51,   // chance per turn an appliance bought at Volt City breaks (only when you hold more than breakMinCash)
  breakUsed: 1 / 36,     // ...and one bought at Penny's or from the pawn shop
  breakMinCash: 500,
  repairShare: [1 / 20, 1 / 4], // a repair costs this share of the price paid
  repairHapLoss: 1,
  zmartPick: 6,          // items on sale at Penny's, chosen at random at the start of every player's turn (wiki: Z-Mart)
  cookHap: 1,            // stove or microwave: happiness at the start of each turn (not both)
  burglaryItemChance: 1 / 4, // once a burglary triggers, each type of durable you own is stolen with this chance
  relaxMin: 10, relaxMax: 50, relaxStart: 10, relaxGain: 3, relaxDecay: 1, // Relaxation stat: burglary chance is 1/(relaxation+1)
  fireHapLoss: 5,        // happiness lost when you lose your job
  depDecay: 1,           // dependability lost each week
  depSlack: 5,           // you are fired when dependability falls this far below the job's requirement (plus 1 per degree)
  expRoom: 45,           // a job lets you build experience and dependability up to its requirement plus this much
  noOpenings: 0.12,      // chance an application for a non-entry job is refused until the end of the turn
  raiseChance: 0.8,      // chance a raise request succeeds when the economy has improved
  crashWageCut: [0.1, 0.25], // survivors of a crash lose this share of their wage
  securityRent: 475,     // base rent of Le Security Apartments (low-cost is cheaper, but the economy can swap that)
  thiefSecure: 0,        // pickpocket chance per weekend: the Security Apartments are never robbed
  thiefLowCost: 0.15,
  thiefMinCash: 60,      // the pickpocket ignores you below this
  bankStep: 100,         // deposit / withdraw amount at the bank
  loanPay: 45,           // each loan payment cuts the debt by this much...
  loanFee: 5,            // ...plus this fee, which goes to the bank
  loanRisk: 5,           // base Risk Factor; Liquidity (wage + liquid assets / 1000) must beat it to be approved
  loanUnit: 100,         // loan size = this x (Liquidity - Risk)
  loanTime: 2,           // applying takes this many time units
  loanHapLoss: 1,        // happiness lost whenever a loan payment is missed
  loanApprovedHap: 5,    // happiness for an approved loan
  willyChance: 1 / 31,   // chance of being mugged as you leave the bank...
  eventsFromWeek: 8,     // market crashes and economic booms can only happen from this week on (wiki: CD-ROM version)
  willyFromWeek: 4,      // ...from this week on, and only if you carry cash
  willyHapLoss: 3,
  willyMarketChance: 1 / 51, // ...and as you leave Black's Market
  burglaryHapLoss: 4,    // apartment robbed by Wild Willy
  loanDeniedHapLoss: 1,  // refused a loan
  crashHapLoss: [1, 2, 3],   // minor, moderate, major crash
  crashStockHapLoss: [1, 2, 5], // extra, if you hold $1000 or more in stocks
  crashJobHapLoss: 7,    // lost your job to a crash
  crashWageHapLoss: 3,   // pay cut from a crash
  crashBase: 0.004,      // weekly chance of a market crash, plus crashWeak for each 0.1 the economy is below 1
  crashWeak: 0.008,
  crashStocks: [0.4, 0.6], // a crash cuts stock prices to this share
  pawnOffer: 0.4,        // pawn broker pays this share of what you paid
  pawnRedeem: 0.5,       // redeeming costs this share of what you paid
  pawnWeeks: 3,          // weeks the shop holds it for you, counting the week you pawned it
  pawnMax: 6,            // kinds of item the shop can hold at once
  eventChance: 0.12,     // chance per weekend of a random event (windfall, bill, ...)
  monthChance: 0.1,      // weekly chance of Employee of the Month after a busy week
  monthShifts: 6,        // shifts needed that week to be considered
  brokerTime: 2,         // seeing the broker takes this many hours (buying and selling take none)
  pawnResale: 0.5,       // unredeemed pawn goods go on sale at this share of what was paid
  evictionHapLoss: 15,
  rentPeriod: 4,         // weeks in a month; rent is paid, and the Rent Office is open to everyone, in the last week of each
  extChance: 0.9,        // chance a Rent Extension is approved the first time you ask...
  extDrop: 0.2,          // ...less this much for every earlier request (min extMin)
  extMin: 0.1
};

// Locations, in clockwise ring order around the board.
const RING = ['security','rent','lowcost','pawn','zmart','monolith','qt','socket','hitech','employ','factory','bank','market'];

const LOCS = {
  security:{name:'Le Security Apartments',        r:[0,0,69,56],    sign:['SECURE','LOFTS']},
  rent:    {name:'Rent Office',         r:[69,0,61,56],   sign:['RENT','OFFICE']},
  lowcost: {name:'Low-Cost Apartment',  r:[130,0,61,56],  sign:['LOW-COST','HOUSING']},
  pawn:    {name:'Pawn Shop',           r:[191,0,61,56],  sign:['PAWN SHOP']},
  zmart:   {name:"Penny's Discount",    r:[252,0,68,56],  sign:["PENNY'S",'DISCOUNT']},
  monolith:{name:'Titan Burgers',       r:[252,56,68,48], sign:['TITAN','BURGERS']},
  qt:      {name:'Snazzy Threads',      r:[252,104,68,52],sign:['SNAZZY','THREADS']},
  socket:  {name:'Volt City Appliances',r:[252,156,68,84],sign:['VOLT CITY','APPLIANCES']},
  hitech:  {name:'Hi-Tech University',  r:[191,196,61,44],sign:['HI-TECH U']},
  employ:  {name:'Employment Office',   r:[69,196,61,44], sign:['EMPLOYMENT']},
  factory: {name:'The Factory',         r:[0,156,69,84],  sign:['THE','FACTORY']},
  bank:    {name:'Bank',                r:[0,106,69,50],  sign:['BANK']},
  market:  {name:"Black's Market",      r:[0,56,69,50],   sign:["BLACK'S",'MARKET']}
};

// Jobs: [title, wage per hour, degrees needed, {exp: shifts of experience, dep: dependability, cloth: 0 casual / 1 dress / 2 business suit}].
// All of this follows the wiki's List of Jobs. Only the Cook's job is open to anyone, whatever their stats.
const EMP = {
  zmart:   {name:'Discount Store',   jobs:[['Clerk',5,[],{exp:10,dep:10,cloth:0}],['Assistant Manager',7,[],{exp:20,dep:20,cloth:1}],['Manager',8,['jr'],{exp:30,dep:30,cloth:2}]]},
  monolith:{name:'Burger Joint',     jobs:[['Cook',5,[],{exp:0,dep:0,cloth:0}],['Clerk',6,[],{exp:10,dep:20,cloth:0}],['Assistant Manager',7,[],{exp:20,dep:30,cloth:0}],['Manager',8,['jr'],{exp:30,dep:40,cloth:1}]]},
  qt:      {name:'Clothing Store',   jobs:[['Janitor',6,[],{exp:10,dep:20,cloth:0}],['Salesperson',8,[],{exp:30,dep:30,cloth:1}],['Assistant Manager',9,['jr'],{exp:40,dep:40,cloth:2}],['Manager',12,['bus'],{exp:50,dep:50,cloth:2}]]},
  socket:  {name:'Appliance Store',  jobs:[['Clerk',6,[],{exp:10,dep:20,cloth:0}],['Salesperson',7,[],{exp:30,dep:30,cloth:1}],['Electronics Repairman',11,['etech'],{exp:40,dep:40,cloth:0}],['Manager',14,['jr','etech'],{exp:40,dep:40,cloth:2}]]},
  hitech:  {name:'University',       jobs:[['Janitor',5,[],{exp:10,dep:10,cloth:0}],['Teacher',11,['acad'],{exp:40,dep:50,cloth:1}],['Professor',20,['research'],{exp:50,dep:60,cloth:1}]]},
  factory: {name:'Factory',          jobs:[['Janitor',7,[],{exp:10,dep:20,cloth:0}],['Assembly Worker',8,['trade'],{exp:30,dep:30,cloth:0}],['Secretary',9,['jr'],{exp:40,dep:40,cloth:1}],["Machinist's Helper",10,['preeng'],{exp:40,dep:40,cloth:0}],['Executive Secretary',18,['bus'],{exp:50,dep:50,cloth:2}],['Machinist',19,['eng'],{exp:50,dep:50,cloth:0}],['Department Manager',22,['jr','eng'],{exp:60,dep:60,cloth:2}],['Engineer',23,['jr','eng'],{exp:60,dep:60,cloth:2}],['General Manager',25,['bus','eng'],{exp:70,dep:70,cloth:2}]]},
  bank:    {name:'Bank',             jobs:[['Janitor',6,[],{exp:10,dep:20,cloth:0}],['Teller',10,['jr'],{exp:40,dep:40,cloth:1}],['Assistant Manager',14,['bus'],{exp:50,dep:50,cloth:2}],['Manager',19,['bus'],{exp:60,dep:60,cloth:2}],['Broker',22,['bus','acad'],{exp:70,dep:70,cloth:2}]]},
  market:  {name:"Black's Market",   jobs:[['Janitor',6,[],{exp:10,dep:10,cloth:0}],['Checker',8,[],{exp:20,dep:20,cloth:0}],['Butcher',12,['trade'],{exp:30,dep:30,cloth:0}],['Assistant Manager',15,['jr'],{exp:40,dep:40,cloth:1}],['Manager',18,['bus'],{exp:50,dep:50,cloth:2}]]},
  rent:    {name:'Rent Office',      jobs:[['Groundskeeper',7,[],{exp:10,dep:20,cloth:0}],['Apartment Manager',9,['jr'],{exp:30,dep:30,cloth:0}]]}
};
const EMP_ORDER = ['zmart','monolith','qt','socket','hitech','factory','bank','market','rent'];
const EMP_LABEL = {zmart:"Penny's Discount",monolith:'Titan Burgers',qt:'Snazzy Threads',socket:'Volt City',hitech:'Hi-Tech University',factory:'Factory',bank:'Bank',market:"Black's Market",rent:'Rent Office'};

const ZCLOTH = {casual: 35, dress: 90};   // Penny's prices for clothes (wiki); no business suit there
const ZDUR = 9;   // Penny's clothes last 9 weeks (wiki)
const CLOTH_NAMES = ['casual','dress','business'];
const CLOTH = [
  {k:'casual',  n:'Casual Clothes', base:73,  dur:11, hap:0},
  {k:'dress',   n:'Dress Clothes',  base:125, dur:13, hap:1},
  {k:'business',n:'Business Suit',  base:295, dur:13, hap:2}
];

// What a job needs: clothes level, shifts worked, dependability and the specific degrees (degs). Every job lists its own (the wiki's List of Jobs).
function jobReq(emp, idx) {
  const j = EMP[emp].jobs[idx];
  return {cloth: j[3].cloth, exp: j[3].exp, dep: j[3].dep, degs: j[2] || []};
}

// Possessions. Happiness comes from buying one you do not own yet (BUYHAP) and from nothing else.
const ITEMS = {
  fridge:  {n:'Refrigerator', icon:'fridge'},
  freezer: {n:'Freezer',      icon:'fridge'},
  stove:   {n:'Stove',        icon:'stove'},
  ctv:     {n:'Color TV',     icon:'tv'},
  bwtv:    {n:'Black & White TV', icon:'tv'},
  vcr:     {n:'VCR',          icon:'vcr'},
  stereo:  {n:'Stereo',       icon:'stereo'},
  micro:   {n:'Microwave',    icon:'micro'},
  hottub:  {n:'Hot Tub',      icon:'tub'},
  computer:{n:'Computer',     icon:'computer'},
  encyc:   {n:'Encyclopedia', icon:'books'},
  dict:    {n:'Dictionary',   icon:'books'},
  atlas:   {n:'Atlas',        icon:'books'}
};
// Stores: base prices (the weekly price is base * economy * a small random wobble)
const STORES = {
  socket: {q:2, stock:[['fridge',876],['freezer',513],['stove',570],['ctv',525],['vcr',333],['stereo',412],['micro',330],['hottub',1255],['computer',1599]]},
  // Penny's follows the wiki: 6 of these are on sale each turn (see rollZmart). Clothes use CLOTH with ZCLOTH prices.
  zmart:  {q:1, stock:[['fridge',650],['stove',490],['ctv',450],['vcr',250],['bwtv',110],['stereo',450],['micro',220],['encyc',475],['dict',70],['atlas',55]],
           events:[['baseball','Baseball Tickets',45,2],['theatre','Theatre Tickets',30,2],['concert','Concert Tickets',40,2]],
           junk:[['dogfood','Dog Food',18,1],['8track','8-Track Player',75,1],['capote','Works of Capote',100,2]]}   // [id, name, price, happiness lost]
};
// Happiness for buying an item you do not already own, by store (wiki).
const BUYHAP = {
  socket: {fridge: 1, freezer: 2, stove: 1, ctv: 2, vcr: 2, stereo: 2, micro: 2, hottub: 3, computer: 3},
  zmart:  {fridge: 1, stove: 1, ctv: 1, bwtv: 0, vcr: 1, stereo: 1, micro: 1, encyc: 1, dict: 1, atlas: 1}
};
const FOOD = [[1,55],[2,100],[4,190]];   // Black's Market Fresh Food: weeks, base price (+1 happiness per week bought, first purchase a turn)
// [name, base price, happiness, kind]: fast food (feeds you; one happiness bonus a turn) and soft drinks (first one a turn counts).
const BURGERS = [['Hamburgers',79,0,'food'],['Cheeseburger',89,1,'food'],['Astro Chicken',124,2,'food'],['Fries',65,0,'food'],['Shakes',102,2,'drink'],['Colas',69,1,'drink']];

// The 11 degrees and what each needs first (pre). Only Jr. College and Trade School are open at the start.
const DEGREES = [
  {k:'jr',      n:'Jr. College',      pre:null},
  {k:'trade',   n:'Trade School',     pre:null},
  {k:'bus',     n:'Business Admin',   pre:'jr'},
  {k:'acad',    n:'Academic',         pre:'jr'},
  {k:'etech',   n:'Electronics Tech', pre:'trade'},
  {k:'preeng',  n:'Pre-Engineering',  pre:'trade'},
  {k:'eng',     n:'Engineering',      pre:'preeng'},
  {k:'grad',    n:'Graduate School',  pre:'acad'},
  {k:'postdoc', n:'Post-Doctoral',    pre:'grad'},
  {k:'research',n:'Research',         pre:'postdoc'},
  {k:'publish', n:'Publishing',       pre:'research'}
];
const EDU_BASE = 1, EDU_PER_DEGREE = 9;   // education points = 1 + 9 x degrees, so all 11 degrees make 100
const LIBRARY = ['encyc', 'dict', 'atlas'];   // own all three to cut classes (see classesNeeded)

// Wiki: Stock Market. Prices run between 50% and 250% of the base price; T-Bills never move but sell for 97%.
const STOCKS = [{n:'T-Bills',p:100,fixed:true,sell:97},{n:'Gold',p:413},{n:'Silver',p:14},{n:'Pork Bellies',p:20},{n:'Blue Chip',p:49},{n:'Penny Stocks',p:7}];
const STOCK_LO = 0.5, STOCK_HI = 2.5;

const CHARS = [
  {hair:'#7a5230', shirt:'#f4f4ec', pants:'#4a78b8', skin:'#f4bc94', tok:'#50c050'},
  {hair:'#6b3b1f', shirt:'#e8409c', pants:'#f4b4b4', skin:'#f4bc94', long:true,   tok:'#e04040'},
  {hair:'#262626', shirt:'#e8e0f0', pants:'#202850', skin:'#e0a880', stache:true, tok:'#4068d8'},
  {hair:'#d06030', shirt:'#f8d8a8', pants:'#f4d880', skin:'#f4bc94', long:true,   tok:'#f8dc50'}
];

// Weekend flavour text, from the wiki. Price tiers: 'c' cheap $5-20, 'm' medium $15-55, 'x' expensive $50-100
// (expensive ones are only medium before week 8). Durable weekends are always cheap; ticket weekends medium.
const WEEKEND_PRICE = {c:[5,20], m:[15,55], x:[50,100]};
const WEEKENDS = [
  {t:'You watched them change the mannequins at QT Clothing this weekend.', p:'c'},
  {t:'You washed and waxed your marble this weekend right before it rained.', p:'c'},
  {t:'You stayed home and did absolutely nothing this weekend.', p:'c'},
  {t:'You spent the weekend hiking around Yosemite.', p:'c'},
  {t:'You listened to the Talking Bear 256 times this weekend.', p:'c'},
  {t:'You read the \'Wall Street Journal\' this weekend.', p:'c'},
  {t:'You thought about what you would do on your next turn.', p:'c'},
  {t:'You spent the weekend in a hotel because they had to fumigate your apartment.', p:'c'},
  {t:'You played in a ping pong tournament this weekend.', p:'c'},
  {t:'You pitched horseshoes in your apartment all weekend. The people downstairs love you.', p:'c'},
  {t:'You sat around and played solitaire all weekend.', p:'c'},
  {t:'You went panning for gold this weekend, but all you got was wet.', p:'c'},
  {t:'You spent the weekend in the laundromat washing your clothes. Now that was exciting.', p:'c'},
  {t:'You took a friend out to a cheap restaurant this weekend.', p:'c'},
  {t:'You went out and caught your own froglegs this weekend.', p:'c'},
  {t:'You crawled around on your knees chasing snails this weekend.', p:'c'},
  {t:'You spent your weekend thinking about work. Eccch.', p:'c'},
  {t:'You spent your weekend trying to remove the mildew between the shower tiles.', p:'c'},
  {t:'You spent the weekend listening to the newlyweds in the next apartment set up a new waterbed.', p:'c'},
  {t:'This weekend, you won first prize in a beauty contest and collected $10. Whoops, wrong game.', p:'c'},
  {t:'This weekend, you closed your curtains, locked your doors, turned off the lights, and ate presweetened morning breakfast cereal, with little marshmallows!', p:'c'},
  {t:'You played stickball this weekend with the neighborhood kids and ended up wrenching your back and spraining your ankle.', p:'c'},
  {t:'You read a romance novel, NURSE\'S TURN TO CRY, in one sitting.', p:'c'},
  {t:'You took a long hot bath this weekend and emerged looking like a California Raisin.', p:'c'},
  {t:'You watched a torrid romance movie, LIBRARIAN\'S DILEMMA, this weekend.', p:'c'},
  {t:'One of your fillings came loose this weekend. It\'s a good thing you\'re handy with a soldering iron.', p:'c'},
  {t:'You spent the weekend examining yourself under the fluorescent lights in the bathroom. Eccch!', p:'c'},
  {t:'You spent the weekend wondering if black holes were lit with black lights.', p:'c'},
  {t:'This weekend, you hung out at the mall, filled up on junk food, and made your mother ashamed of you.', p:'m'},
  {t:'You went bowling with friends this weekend.', p:'m'},
  {t:'You played two rounds of golf this weekend.', p:'m'},
  {t:'This weekend, you had to bail your nephew out of jail.', p:'m'},
  {t:'You had your marble repainted this weekend.', p:'m'},
  {t:'You played in a volleyball tournament this weekend.', p:'m'},
  {t:'You took a friend out to an expensive restaurant this weekend.', p:'m'},
  {t:'You went to San Diego to play in the Over The Line Tournament.', p:'x'},
  {t:'You went to Las Vegas in a $20,000 car and came back in a $200,000 Greyhound bus.', p:'x'},
  {t:'You tried to drive to Hawaii to watch a surfing contest.', p:'x'},
  {t:'You went scuba diving in La Jolla.', p:'x'},
  {t:'You went deep sea fishing this weekend.', p:'x'},
  {t:'You volunteered to take the local scouts to Disneyland.', p:'x'},
  {t:'You drove the senior citizens\' bus this weekend and they drove you - crazy.', p:'x'}
];
// Weekend triggered by owning a durable (20% each, never twice running).
const WEEKEND_DURABLE = {
  fridge: 'You spent the whole weekend watching some of the food in your refrigerator grow mold and spores. It sure was fun.',
  freezer: 'You spent the whole weekend watching the water in your refrigerator freeze.',
  stove: 'You spent the whole weekend baking oatmeal cookies.',
  ctv: 'You spent the entire weekend watching Star Trek reruns.',
  vcr: 'You rented some movies and ate artificially flavored buttered popcorn.',
  stereo: 'You spent the weekend playing your stereo and patching the plaster your speakers cracked.',
  micro: 'You spent the weekend cleaning your microwave after you tried to dry your pet rat in it. You also need a new pet rat.',
  hottub: 'You and some friends had a hot tub party this weekend.',
  computer: 'You played games on your computer all weekend.',
  bwtv: 'You watched CELEBRITY INCOME TAX EVASION on TV this weekend.',
  encyc: 'You read all about the mating habits of the North American computer programmer in your encyclopedia.',
  dict: 'You read your dictionary all weekend. Boy, was that fun.',
  atlas: 'You read your atlas and committed the population of 43 countries to memory. OH WOW!!!'
};
const TIX_OUTING = {
  baseball: ['Take Me Out to the Ball Game', 'You went to the baseball game this weekend and ate hotdogs till you puked.'],
  theatre: ['Curtain Call', 'You went to the theatre this weekend and saw the one MAN version of Cats.'],
  concert: ['Rock On!', 'You had front row seats at a rock concert. The doctor said that the hearing loss shouldn\'t be permanent.']
};

// Random weekend events. cash is [min,max] before the economy scale (+ gain, - cost); h is happiness; lose is time next week.
const EVENTS = [
  {title: 'Tax Refund', t: 'The tax office found a mistake, and for once it was in your favor.', cash: [40, 110]},
  {title: 'Birthday Card', t: 'Your aunt sent a birthday card with a check inside.', cash: [20, 60], h: 1},
  {title: 'Lucky Find', t: 'You found some money in an old coat pocket.', cash: [10, 40]},
  {title: 'Block Party', t: 'A neighbor threw a block party and you were invited. The potato salad was great.', h: 3},
  {title: 'Parking Ticket', t: 'You got a parking ticket. You are not sure you even have a car.', cash: [-45, -20]},
  {title: 'Leaky Sink', t: 'Your sink sprang a leak. The plumber was not cheap.', cash: [-90, -40]},
  {title: 'Jury Duty', t: 'You were called for jury duty. The case was about a missing garden gnome.', lose: 6},
  {title: 'Bad Haircut', t: 'You tried a new barber. You will be wearing a hat for a while.', cash: [-25, -10], h: -2},
  {title: 'Noisy Neighbors', t: 'The neighbors rehearsed with their band all weekend.', h: -2}
];

// Headlines for serious economic events (wiki: Newspaper). These replace the random headline and give a free paper.
const NEWS_BOOM = 'INFLATION IS UP! PRICES COULD SOAR!';
const NEWS_CRASH = ["MORE S & L'S FAIL! ECONOMY SUFFERS", 'SCANDAL ON WALL ST. ECONOMY DROPS! UNEMPLOYMENT RISES', 'BANKS FALTER! SAVINGS LOST! JOBS LOST!'];   // minor, moderate, major

// Random headlines, from the wiki's list (real names and brands swapped for generic ones).
const HEADLINES = [
  'PRESIDENT HATES BROCCOLI',
  'MORE FAST FOOD PLACES USING SOYBEANS',
  'SCHOOL ENROLLMENT UP',
  'SCHOOL ENROLLMENT DOWN',
  'THERE IS MONEY IN COMPUTERS',
  'HOUSING MARKET LOOKS GOOD',
  'SALES OF NEWSPAPERS HAVE SKYROCKETED',
  'PAWN SHOPS SERVE USEFUL PURPOSE',
  'NORTH SHORE OF BASS LAKE SINKS',
  'ROCK SINGER GIVES BIRTH TO TWIN BOYS',
  'COARSEGOLD PURCHASED BY JAPAN',
  'ADVENTURE GAME WINS BIG AWARD',
  'ELVIS SIGHTED AT LOCAL CHICKEN SHACK',
  'TALKING BEAR KIDNAPPED! FBI INVESTIGATING',
  'ROYAL QUEST XXIX GOES TO PRODUCTION',
  'TISSUE MASCOT FOUND SQUEEZED TO DEATH IN APARTMENT',
  "PRESIDENT'S NAP INTERRUPTS SPEECH",
  'MOTHER GOOSE GETS DIVORCE! FEATHERS RUFFLED',
  'MOTHER GOOSE SUSPECTED OF FOWL PLAY',
  'SALMON BITING OFF NORTH SHORE OF BASS LAKE',
  'EX-PRESIDENT MAKES ROCK VIDEO',
  'PRESIDENT STUMBLES ON CURE',
  'NEW GOVT STUDY SHOWS GAME PLAYERS GET SICK TOO!',
  'FIRST LADY LOOKING FOR A FEW GOOD SHOES',
  'FIRST LADY IS LOOKING FOR A NEW DRESS',
  'TYpEsETTrs U ion shr ds Agre mNt!',
  'FIREMEN ARE ALWAYS IN HEAT',
  'PRESIDENT FINALLY EATS BROCCOLI',
  'PRESIDENT EATS BROCCOLI AND LIVES!',
  'STUDY SHOWS WE HAVE MORE LEISURE TIME',
  'EXTRA! EXTRA!',
  'CIGARETTES FOUND TO CAUSE LABORATORY ANIMALS!',
  'COURTS JAMMED! TV JUDGE REINSTATED!',
  'GRAND CANYON DESIGNATED NATIONAL LANDFILL!',
  'CELEBRITY BULLFIGHTING DISASTER; SINGER GORED',
  'PRODUCER GETS HAIRCUT! PHOTOS UNDER WRAPS!',
  'RAP GROUP ARRESTED FOR NOT STARTING RIOT!',
  'TRAILER PARK DEMOLISHES 6 TORNADOES!'
];

// Doctor-visit flavour, added to the sickness page (clinic lines when you cannot pay).
const DOCTOR_LINES = [
  'The doctor wrote something illegible and said "Rest."',
  'The nurse took your temperature twice, just to be sure.',
  'The doctor prescribed soup and fewer weekends like that one.',
  'You waited an hour under a poster of a smiling tooth.',
  'The doctor tapped your knee and billed you for the tapping.',
  'The waiting room magazines were three years old.',
  'The doctor said it was nothing, then billed for it.'
];
const CLINIC_LINES = [
  'You held a number at the free clinic. Nobody called it.',
  'A volunteer gave you tea and a hand-washing pamphlet.',
  'The free clinic was crowded, but the cot was almost clean.'
];
