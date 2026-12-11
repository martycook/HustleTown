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
  employTime: 4,         // applying for a job or asking for a raise takes this many hours (wiki)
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
  willyMarketChance: 1 / 51, // ...and as you leave Brown's Market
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
  hitech:  {name:'College',             r:[191,196,61,44],sign:['COLLEGE']},
  employ:  {name:'Employment Office',   r:[69,196,61,44], sign:['EMPLOYMENT']},
  factory: {name:'The Factory',         r:[0,156,69,84],  sign:['THE','FACTORY']},
  bank:    {name:'Bank',                r:[0,106,69,50],  sign:['BANK']},
  market:  {name:"Brown's Market",      r:[0,56,69,50],   sign:["BROWN'S",'MARKET']}
};

// Jobs: [title, wage per hour, degrees needed, {exp: shifts of experience, dep: dependability, cloth: 0 casual / 1 dress / 2 business suit}].
// All of this follows the wiki's List of Jobs. Only the Cook's job is open to anyone, whatever their stats.
const EMP = {
  zmart:   {name:'Discount Store',   jobs:[['Clerk',5,[],{exp:10,dep:10,cloth:0}],['Assistant Manager',7,[],{exp:20,dep:20,cloth:1}],['Manager',8,['jr'],{exp:30,dep:30,cloth:2}]]},
  monolith:{name:'Burger Joint',     jobs:[['Cook',5,[],{exp:0,dep:0,cloth:0}],['Clerk',6,[],{exp:10,dep:20,cloth:0}],['Assistant Manager',7,[],{exp:20,dep:30,cloth:0}],['Manager',8,['jr'],{exp:30,dep:40,cloth:1}]]},
  qt:      {name:'Clothing Store',   jobs:[['Janitor',6,[],{exp:10,dep:20,cloth:0}],['Salesperson',8,[],{exp:30,dep:30,cloth:1}],['Assistant Manager',9,['jr'],{exp:40,dep:40,cloth:2}],['Manager',12,['bus'],{exp:50,dep:50,cloth:2}]]},
  socket:  {name:'Appliance Store',  jobs:[['Clerk',6,[],{exp:10,dep:20,cloth:0}],['Salesperson',7,[],{exp:20,dep:30,cloth:1}],['Electronics Repairman',11,['etech'],{exp:40,dep:40,cloth:0}],['Manager',14,['jr','etech'],{exp:40,dep:40,cloth:2}]]},
  hitech:  {name:'College',          jobs:[['Janitor',5,[],{exp:10,dep:10,cloth:0}],['Teacher',11,['acad'],{exp:40,dep:50,cloth:1}],['Professor',20,['research'],{exp:50,dep:60,cloth:1}]]},
  factory: {name:'Factory',          jobs:[['Janitor',7,[],{exp:10,dep:20,cloth:0}],['Assembly Worker',8,['trade'],{exp:30,dep:30,cloth:0}],['Secretary',9,['jr'],{exp:40,dep:40,cloth:1}],["Machinist's Helper",10,['preeng'],{exp:40,dep:40,cloth:0}],['Executive Secretary',18,['bus'],{exp:50,dep:50,cloth:2}],['Machinist',19,['eng'],{exp:50,dep:50,cloth:0}],['Department Manager',22,['jr','eng'],{exp:60,dep:60,cloth:2}],['Engineer',23,['jr','eng'],{exp:60,dep:60,cloth:2}],['General Manager',25,['bus','eng'],{exp:70,dep:70,cloth:2}]]},
  bank:    {name:'Bank',             jobs:[['Janitor',6,[],{exp:10,dep:20,cloth:0}],['Teller',10,['jr'],{exp:40,dep:40,cloth:1}],['Assistant Manager',14,['bus'],{exp:50,dep:50,cloth:2}],['Manager',19,['bus'],{exp:60,dep:60,cloth:2}],['Broker',22,['bus','acad'],{exp:70,dep:70,cloth:2}]]},
  market:  {name:"Brown's Market",   jobs:[['Janitor',6,[],{exp:10,dep:10,cloth:0}],['Checker',8,[],{exp:20,dep:20,cloth:0}],['Butcher',12,['trade'],{exp:30,dep:30,cloth:0}],['Assistant Manager',15,['jr'],{exp:40,dep:40,cloth:1}],['Manager',18,['bus'],{exp:50,dep:50,cloth:2}]]},
  rent:    {name:'Rent Office',      jobs:[['Groundskeeper',7,[],{exp:10,dep:20,cloth:0}],['Apartment Manager',9,['jr'],{exp:30,dep:30,cloth:0}]]}
};
const EMP_ORDER = ['zmart','monolith','qt','socket','hitech','factory','bank','market','rent'];
const EMP_LABEL = {zmart:"Penny's Discount",monolith:'Titan Burgers',qt:'Snazzy Threads',socket:'Volt City',hitech:'College',factory:'Factory',bank:'Bank',market:"Brown's Market",rent:'Rent Office'};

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
const FOOD = [[1,55],[2,100],[4,190]];   // Brown's Market Fresh Food: weeks, base price (+1 happiness per week bought, first purchase a turn)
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

// Weekend flavour text. Price tiers: 'c' cheap $5-20, 'm' medium $15-55, 'x' expensive $50-100
// (expensive ones are only medium before week 8). Durable weekends are always cheap; ticket weekends medium.
const WEEKEND_PRICE = {c:[5,20], m:[15,55], x:[50,100]};
const WEEKENDS = [
  {t:'You spent the weekend window-shopping and judging the outfits on display.', p:'c'},
  {t:'You waxed your car on Saturday and it rained on Sunday.', p:'c'},
  {t:'You stayed in and did absolutely nothing, and it was glorious.', p:'c'},
  {t:'You spent the weekend walking trails in the hills.', p:'c'},
  {t:'You played the same cassette over and over until you knew every word.', p:'c'},
  {t:'You read the business pages from cover to cover.', p:'c'},
  {t:'You daydreamed about your plans for next week.', p:'c'},
  {t:'You spent the weekend at a motel while pest control sprayed your building.', p:'c'},
  {t:'You entered a table tennis tournament this weekend.', p:'c'},
  {t:'You tossed horseshoes across your living room. The neighbors below were not amused.', p:'c'},
  {t:'You played card games against yourself all weekend.', p:'c'},
  {t:'You went looking for gold in a creek and found only cold water.', p:'c'},
  {t:'You spent the weekend at the laundromat. Thrilling stuff.', p:'c'},
  {t:'You treated a friend to dinner at an inexpensive diner.', p:'c'},
  {t:'You caught your own dinner at the pond this weekend.', p:'c'},
  {t:'You spent the weekend on all fours picking beetles off the garden plants.', p:'c'},
  {t:'You could not stop thinking about your job all weekend. Ugh.', p:'c'},
  {t:'You scrubbed the grime out of the bathroom grout all weekend.', p:'c'},
  {t:'You spent the weekend listening to the couple upstairs drag their furniture around.', p:'c'},
  {t:'You won $10 in a raffle this weekend, then spent it on more raffle tickets.', p:'c'},
  {t:'You drew the blinds, bolted the door, dimmed the lights and ate a whole box of sugary cereal.', p:'c'},
  {t:'You joined the kids on the street for a game of kickball and pulled a muscle in your back.', p:'c'},
  {t:'You finished a mushy paperback romance in a single afternoon.', p:'c'},
  {t:'You soaked in the tub so long you came out wrinkled as a prune.', p:'c'},
  {t:'You watched a tearful old romance on TV this weekend.', p:'c'},
  {t:'A tooth cracked this weekend. Luckily, you know your way around a tube of glue.', p:'c'},
  {t:'You spent the weekend inspecting your face in the harsh bathroom light. Yikes!', p:'c'},
  {t:'You spent the weekend wondering why the sky goes dark at night with so many stars out there.', p:'c'},
  {t:'You hung around the mall all weekend, stuffed yourself with snacks and embarrassed your family.', p:'m'},
  {t:'You spent the weekend at the bowling alley with friends.', p:'m'},
  {t:'You played eighteen holes of golf this weekend.', p:'m'},
  {t:'You had to pay bail for a cousin this weekend.', p:'m'},
  {t:'You had your place repainted this weekend.', p:'m'},
  {t:'You played in a softball tournament this weekend.', p:'m'},
  {t:'You treated a friend to dinner at a fancy restaurant.', p:'m'},
  {t:'You traveled to the coast for a weekend regatta.', p:'x'},
  {t:'You gambled at a casino and had to take the bus home.', p:'x'},
  {t:'You flew to a distant island to watch a kite-surfing contest.', p:'x'},
  {t:'You went snorkeling on a reef this weekend.', p:'x'},
  {t:'You chartered a boat for a weekend of fishing.', p:'x'},
  {t:'You took a troop of kids to an amusement park.', p:'x'},
  {t:'You chauffeured a group of retirees on an outing and they wore you out.', p:'x'}
];
// Weekend triggered by owning a durable (20% each, never twice running).
const WEEKEND_DURABLE = {
  fridge: 'You spent the weekend cleaning out your refrigerator and finding things you did not recognize.',
  freezer: 'You spent the weekend defrosting your freezer with a hair dryer.',
  stove: 'You spent the weekend baking bread and burning half of it.',
  ctv: 'You spent the weekend watching old sci-fi reruns on your color TV.',
  vcr: 'You rented a stack of tapes and made a huge bowl of popcorn.',
  stereo: 'You spent the weekend turning up your stereo and tightening the shelf it shook loose.',
  micro: 'You spent the weekend scraping burnt soup off the walls of your microwave.',
  hottub: 'You invited some friends over for a hot tub party this weekend.',
  computer: 'You spent the weekend playing games on your computer.',
  bwtv: 'You watched a pile of old black-and-white movies on your small TV.',
  encyc: 'You spent the weekend reading random entries in your encyclopedia.',
  dict: 'You spent the weekend reading your dictionary for fun. Really.',
  atlas: 'You studied your atlas and memorized the capital of every country.'
};
const TIX_OUTING = {
  baseball: ['Day at the Ballpark', 'You caught a baseball game this weekend, cheered until you were hoarse and ate three hot dogs.'],
  theatre: ['Opening Night', 'You went to the theatre this weekend and saw a play with a very small cast.'],
  concert: ['Live in Concert', 'You had front row seats at a concert. Your ears rang for two days.']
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
const NEWS_BOOM = 'ECONOMY ROARS AHEAD! PRICES CLIMB!';
const NEWS_CRASH = ['LENDERS STUMBLE; ECONOMY WOBBLES', 'MARKET SLIDES! JOB LOSSES MOUNT!', 'BANKS COLLAPSE! SAVINGS WIPED OUT! WORKERS LAID OFF!'];   // minor, moderate, major

// Random newspaper headlines.
const HEADLINES = [
  'MAYOR BANS BRUSSELS SPROUTS FROM CITY HALL',
  'MORE DINERS SWITCHING TO TOFU BURGERS',
  'COLLEGE SIGN-UPS ON THE RISE',
  'COLLEGE SIGN-UPS TAKE A DIP',
  'SMALL BUSINESSES BOOMING IN SOFTWARE',
  'HOUSING PRICES HOLD STEADY',
  'NEWSSTAND SALES HIT A RECORD HIGH',
  'PAWN BROKERS SAY BUSINESS IS BRISK',
  'LAKE LEVEL DROPS FOR THIRD SUMMER IN A ROW',
  'POP STAR WELCOMES TRIPLETS',
  'TOWN OF LITTLE CREEK SOLD TO OVERSEAS BUYER',
  'PUZZLE GAME TAKES TOP PRIZE AT TRADE SHOW',
  'LOCAL MAN SWEARS HE SAW A SINGER AT THE LAUNDROMAT',
  'MASCOT GOES MISSING; POLICE FOLLOW LEADS',
  'SEQUEL TO SPACE HIT ENTERS PRODUCTION',
  'TOOTHPASTE MASCOT STUCK IN ELEVATOR FOR HOURS',
  'SENATOR SNORES THROUGH OWN SPEECH',
  'NURSERY RHYME STAR FILES FOR SEPARATION',
  'FARMER ACCUSED OF CHICKEN SWITCH SCHEME',
  'TROUT RUN STRONGEST IN TEN YEARS',
  'FORMER MAYOR RELEASES POLKA ALBUM',
  'GOVERNOR STUMBLES ON CURE FOR HICCUPS',
  'NEW STUDY: COMPUTER GAMERS CATCH COLDS TOO!',
  'FIRST SPOUSE HUNTING FOR THE PERFECT HAT',
  'FIRST SPOUSE WANTS A BRIGHTER COAT',
  'NwES bRFIEs JuMbLeD By pRINTer GREMlins!',
  'FIRE STATION CHILI COOK-OFF GETS HEATED',
  'MAYOR FINALLY TRIES THE SPROUTS',
  'MAYOR EATS SPROUTS AND SURVIVES!',
  'SURVEY: WE ALL WANT A LONGER WEEKEND',
  'READ ALL ABOUT IT!',
  'LAB MICE FOUND TO PREFER CHEESE ON TOAST!',
  'JUDGE SHOW HOST BACK ON THE AIR AFTER APPEAL',
  'CITY PARK RENAMED TO HONOR LOCAL POTHOLE',
  'AMATEUR MATADOR FLEES CRANKY GOAT',
  'DIRECTOR OF POPULAR FILM SPOTTED AT BARBER SHOP',
  'BAND ARRESTED FOR PLAYING TOO QUIETLY',
  'MOBILE HOME PARK SURVIVES TRIPLE STORM'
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
