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
  loanWage: 80,          // a loan is about this many times your hourly wage...
  loanAssets: 0.5,       // ...plus this share of your liquid assets (cash + savings + stocks - debt)
  loanMin: 100,          // below this the bank turns you down
  loanTime: 2,           // applying takes this many time units
  loanDefaultCut: 0.25,  // each default cuts the approval chance by this much (min 10%) and the size by this share
  loanHapLoss: 1,        // happiness lost whenever a loan payment is missed
  willyChance: 1 / 31,   // chance of being mugged as you leave the bank...
  willyFromWeek: 4,      // ...from this week on, and only if you carry cash
  willyHapLoss: 3,
  willyMarketChance: 1 / 51, // ...and as you leave Black's Market
  burglaryHapLoss: 4,    // apartment robbed by Wild Willy
  loanDeniedHapLoss: [2, 1], // refused a loan: with no loan, with a loan already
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
  tipReliable: 0.8,      // how often a stock headline turns out true
  tipChance: 0.3,        // chance a week's headline is a stock tip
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

// Jobs: [title, hourly wage]. Listed lowest to highest.
// Jobs: [title, wage per hour, degrees needed]. Most jobs need none; the best-paying need one or two specific degrees.
const EMP = {
  // Z-Mart jobs follow the wiki: wage, shifts of experience, degrees and uniform (dependability needed equals the experience needed).
  zmart:   {name:'Discount Store',   jobs:[['Clerk',5,[],{exp:10,cloth:0}],['Assistant Manager',7,[],{exp:20,cloth:1}],['Manager',8,['jr'],{exp:30,cloth:2}]]},
  // Titan Burgers jobs follow the wiki: wage, shifts of experience, degrees and uniform (dependability needed equals the experience needed).
  monolith:{name:'Burger Joint',     jobs:[['Cook',5,[],{exp:0,cloth:0}],['Clerk',6,[],{exp:10,cloth:0}],['Assistant Manager',7,[],{exp:20,cloth:0}],['Manager',8,['jr'],{exp:30,cloth:1}]]},
  // Snazzy Threads and Volt City jobs follow the wiki's wages and uniforms (shifts of experience are not on the wiki's Uniform page, so they keep the old formula's values).
  qt:      {name:'Clothing Store',   jobs:[['Janitor',6,[],{exp:0,cloth:0}],['Salesperson',8,[],{exp:4,cloth:1}],['Assistant Manager',9,['jr'],{exp:5,cloth:2}],['Manager',12,['bus'],{exp:7,cloth:2}]]},
  socket:  {name:'Appliance Store',  jobs:[['Clerk',6,[],{exp:0,cloth:0}],['Salesperson',7,[],{exp:3,cloth:1}],['Electronics Repairman',11,['etech'],{exp:6,cloth:0}],['Manager',14,['jr','etech'],{exp:9,cloth:2}]]},
  hitech:  {name:'University',       jobs:[['Janitor',5,[],{exp:10,cloth:0}],['Teacher',11,['acad'],{exp:40,cloth:1}],['Professor',20,['research'],{exp:50,cloth:1}]]},
  // Factory jobs follow the wiki: wage, shifts of experience, degrees and uniform (cloth 0 casual, 1 dress, 2 business suit).
  factory: {name:'Factory',          jobs:[['Janitor',7,[],{exp:10,cloth:0}],['Assembly Worker',8,['trade'],{exp:30,cloth:0}],['Secretary',9,['jr'],{exp:40,cloth:1}],["Machinist's Helper",10,['preeng'],{exp:40,cloth:0}],['Executive Secretary',18,['bus'],{exp:50,cloth:2}],['Machinist',19,['eng'],{exp:50,cloth:0}],['Department Manager',22,['jr','eng'],{exp:60,cloth:2}],['Engineer',23,['jr','eng'],{exp:60,cloth:2}],['General Manager',25,['bus','eng'],{exp:70,cloth:2}]]},
  // Bank jobs follow the wiki: wage, shifts of experience, degrees and uniform (dependability needed equals the experience needed).
  bank:    {name:'Bank',             jobs:[['Janitor',6,[],{exp:10,cloth:0}],['Teller',10,['jr'],{exp:40,cloth:1}],['Assistant Manager',14,['bus'],{exp:50,cloth:2}],['Manager',19,['bus'],{exp:60,cloth:2}],['Broker',22,['bus','acad'],{exp:70,cloth:2}]]},
  // Black's Market jobs follow the wiki: wage, shifts of experience, degrees and uniform (dependability is not modelled).
  market:  {name:"Black's Market",   jobs:[['Janitor',5,[],{exp:10,cloth:0}],['Checker',8,[],{exp:20,cloth:0}],['Butcher',12,['trade'],{exp:30,cloth:0}],['Assistant Manager',15,['jr'],{exp:40,cloth:1}],['Manager',18,['bus'],{exp:50,cloth:2}]]},
  // Rent Office jobs follow the wiki: casual clothes, and the Groundskeeper still needs 10 shifts of experience (4th item overrides jobReq).
  rent:    {name:'Rent Office',      jobs:[['Groundskeeper',7,[],{exp:10,cloth:0}],['Apartment Manager',9,['jr'],{exp:30,cloth:0}]]}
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

// What a job needs: clothes level, shifts worked, and the specific degrees (degs).
function jobReq(emp, idx) {
  const j = EMP[emp].jobs[idx], wage = j[1];
  const degs = j[2] || [];
  if (j[3]) return {cloth: j[3].cloth, exp: j[3].exp, dep: j[3].exp, degs};   // explicit requirements (taken from the wiki)
  // the first (entry-level) job at every employer needs nothing
  if (idx === 0) return {cloth: -1, exp: 0, dep: 0, degs};
  return {
    cloth: wage <= 8 ? 0 : (wage <= 16 ? 1 : 2),
    exp:   Math.max(0, Math.round((wage - 4) * 0.9)),
    dep:   Math.max(0, Math.round((wage - 4) * 0.9)),
    degs
  };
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

const STOCKS = [{n:'TECHCO',p:40},{n:'RETAIL',p:25},{n:'GOLDEX',p:60}];

const CHARS = [
  {hair:'#7a5230', shirt:'#f4f4ec', pants:'#4a78b8', skin:'#f4bc94', tok:'#50c050'},
  {hair:'#6b3b1f', shirt:'#e8409c', pants:'#f4b4b4', skin:'#f4bc94', long:true,   tok:'#e04040'},
  {hair:'#262626', shirt:'#e8e0f0', pants:'#202850', skin:'#e0a880', stache:true, tok:'#4068d8'},
  {hair:'#d06030', shirt:'#f8d8a8', pants:'#f4d880', skin:'#f4bc94', long:true,   tok:'#f8dc50'}
];

// Weekend flavour text. {c:[min,max]} is the cost, h the happiness change.
const WEEKENDS = [
  {t:'You closed your curtains, locked your doors, turned off the lights, and ate presweetened breakfast cereal with little marshmallows!', c:[8,14], h:0},
  {t:'You went panning for gold this weekend, but all you got was wet.', c:[10,18], h:0},
  {t:'You spent the weekend fishing. A seagull stole your sandwich.', c:[8,16], h:1},
  {t:'You watched your neighbor wash his car. Twice.', c:[0,6], h:0},
  {t:'You went to a garage sale and bought a lamp shaped like a flamingo.', c:[14,30], h:1},
  {t:'You had a picnic in the park. The ants had a better time than you.', c:[10,20], h:1},
  {t:'You tried to learn the accordion. The neighbors are not amused.', c:[12,24], h:0},
  {t:'You went bowling and rolled a personal best of 47.', c:[10,18], h:2},
  {t:'You took a long drive and got lost. Gas was not cheap.', c:[14,28], h:0},
  {t:'You cleaned the apartment top to bottom and found a lost sock.', c:[0,5], h:1},
  {t:'You went to the county fair and won a stuffed ostrich.', c:[16,30], h:2},
  {t:'You spent the weekend napping. It was glorious.', c:[0,4], h:2},
  {t:'You joined a friend at a barbecue. You brought the ice.', c:[8,16], h:2},
  {t:'You stayed home and watched the paint dry. It dried.', c:[0,4], h:-1},
  {t:'You went to the movies but fell asleep during the previews.', c:[12,20], h:0}
];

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

// Stock tips for the Daily News. A tip foretells next week's move (and is right TIP_RELIABLE of the time).
const STOCK_NEWS = {
  TECHCO: {up: ['TECHCO UNVEILS PORTABLE TOASTER; ANALYSTS HUNGRY', 'TECHCO WINS BIG GOVERNMENT CONTRACT'],
           down: ['TECHCO RECALLS 10,000 SELF-STIRRING SPOONS', 'TECHCO CHIEF CAUGHT USING A TYPEWRITER']},
  RETAIL: {up: ['RETAIL SALES BOOM AS SHOPPERS DISCOVER SHOPPING', 'RETAIL OPENS RECORD NUMBER OF STORES'],
           down: ['RETAIL WAREHOUSE FLOODS; SOCKS ADRIFT', 'RETAIL SHOPPERS STAY HOME, WATCH TV']},
  GOLDEX: {up: ['GOLD FEVER! GOLDEX STRIKES RICH NEW VEIN', 'GOLDEX DEMAND SHINES AS JEWELERS STOCK UP'],
           down: ['GOLDEX MINE COLLAPSES INTO BIGGER MINE', 'GOLD PRICES DULL; GOLDEX SHARES SLIDE']}
};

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
