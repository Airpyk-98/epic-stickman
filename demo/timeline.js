// Single source of truth for "The 30-Meter Secret Inside Giza" (8:30 = 510.0 s)
// Strict BUT / THEREFORE causal chain + 1m30s open loops + verified facts + dry humour.

export const DUR = 510.0;

// Musical sections & silences for mix.py
export const SECTIONS = [
  { id: 'hook',       t0: 0.0,   t1: 20.0,  bpm: 104, mood: 'hook',       amb: 'desert' },
  { id: 'act1_math',  t0: 20.0,  t1: 110.0, bpm: 108, mood: 'inquisitive',amb: 'room'   },
  { id: 'act2_power', t0: 110.0, t1: 200.0, bpm: 112, mood: 'driving',    amb: 'chamber'},
  { id: 'act3_beer',  t0: 200.0, t1: 290.0, bpm: 106, mood: 'warm',       amb: 'tavern' },
  { id: 'act4_merer', t0: 290.0, t1: 380.0, bpm: 100, mood: 'nile',       amb: 'nile'   },
  { id: 'act5_void',  t0: 380.0, t1: 470.0, bpm: 116, mood: 'suspense',   amb: 'desert' },
  { id: 'resolve',    t0: 470.0, t1: 510.0, bpm: 92,  mood: 'resolve',    amb: 'desert' },
];

// Deliberate hard-cut music silences before key reveals & punchlines (DIRECTOR.md §6)
export const SILENCES = [
  { t0: 13.4, t1: 14.5, label: 'Hook conflict drop' },
  { t0: 71.0, t1: 72.1, label: 'Orion flipped upside down' },
  { t0: 168.0, t1: 169.1, label: 'Bent Pyramid 54->43 gag' },
  { t0: 234.0, t1: 235.1, label: 'Paid in beer reveal' },
  { t0: 318.0, t1: 319.2, label: '2013 spreadsheet reveal' },
  { t0: 432.0, t1: 433.4, label: '2023 endoscope first eyes' },
  { t0: 486.0, t1: 487.2, label: 'Final golden-ring breath' },
];

/**
 * 76 narrative beats across 510 seconds (~6.7 s average per beat — generous reading time, dynamic motion!).
 * Scene types:
 *  - 'giza_hook'     : Twilight Giza plateau + optional X-ray / muons / Tesla arcs + Researcher & Conspiracist
 *  - 'study_talk'    : Blurred study room with red-string whiteboard + Researcher & Conspiracist two-shot
 *  - 'study_cu'      : Heavy-blur rack-focus close-up on Researcher or Conspiracist
 *  - 'cutaway_card'  : Dark-navy Epic Stickman kinetic statement / BUT / THEREFORE slam or diagram
 *  - 'orion_flip'    : Dark-navy Orion's Belt vs Giza map flipped 180° diagram
 *  - 'kings_chamber' : Blurred red-granite King's Chamber + 80-tonne slab + open coffer
 *  - 'bent_pyramid'  : Sunlit Dahshur desert + Sneferu's Bent Pyramid 54°->43° gag + panicked Architect
 *  - 'tavern'        : Shallow-DoF Heit el-Ghurab workers' tavern + Drunkards of Menkaure graffiti + beer clink
 *  - 'nile_merer'    : Heavy-blur golden-hour Nile canal + deadpan Inspector Merer + papyrus clipboard
 *  - 'muon_xray'     : Night Giza muon tomography diagram + glowing 30m Big Void callouts
 *  - 'endoscope_pov' : POV 5-fingered silhouette hand holding March 2023 5mm endoscope monitor
 *  - 'golden_ring'   : Dark-navy symmetrical golden-ring finale with all 3 leads
 */
export const BEATS = [
  // ======================== HOOK (0:00 – 0:20) ========================
  {
    t0: 0.0, t1: 5.0, scene: 'giza_hook', cam: 'push', xray: true, muons: true,
    ts: 'GIZA PLATEAU · 2560 BCE', banner: 'HOOK · PROFOUND CONFLICT', bcol: '#F5C451',
    gps: true, lExpr: 'shock', rExpr: 'smug', lBadge: '?', rBadge: '98% ALIENS', rAlert: 0.7,
    cap: '29.9792458° N — the exact digits of the speed of light.',
    sfx: 'sub_boom',
  },
  {
    t0: 5.0, t1: 9.8, scene: 'giza_hook', cam: 'hold', xray: true, muons: true,
    ts: 'GIZA PLATEAU · 2.3 MILLION BLOCKS', banner: 'THE ANOMALY', bcol: '#FF7B6B',
    gps: true, lExpr: 'worried', rExpr: 'smug', lBadge: '0.05° N', rBadge: '98% ALIENS', rAlert: 0.8,
    cap: '2.3 million blocks. 80-tonne granite. True north to 0.05°.',
    sfx: 'muon_ping',
  },
  {
    t0: 9.8, t1: 14.5, scene: 'study_cu', who: 'left', cam: 'push_tight',
    ts: 'WAIT A SECOND...', banner: 'NO MUMMY FOUND', bcol: '#FF6B5B',
    expr: 'shock', badge: '0 MUMMIES', badgeCol: '#FF6B5B', alert: 0.9,
    pills: ['NO PHARAOH INSIDE', '30M SEALED VOID'],
    cap: 'No mummy inside — and cosmic rays found a 30m sealed void.',
    sfx: 'badge_drop',
  },
  {
    t0: 14.5, t1: 20.0, scene: 'cutaway_card', icon: 'pyramid_q',
    kicker: 'FOUR FAMOUS CONSPIRACIES · ONE REAL SECRET',
    headline: 'WAS IT NEVER A TOMB?',
    accent: 'LET\'S CHECK THE RECEIPTS.',
    cap: 'If Khufu wasn\'t inside... who built it, and what is still sealed inside?',
    sfx: 'hit_low',
  },

  // ======================== ACT 1: COSMIC MATH & ORION (0:20 – 1:50) ========================
  {
    t0: 20.0, t1: 27.0, scene: 'study_talk', cam: 'slow_push',
    ts: 'ACT 1 · THE COSMIC MATH THEORY', banner: 'CONSPIRACY #1', bcol: '#F5C451',
    lExpr: 'tired', rExpr: 'smug', rArm: 'raise', lBadge: 'SKEPTIC', rBadge: '98% ALIENS',
    pills: ['SPEED OF LIGHT!', 'STAR MAPS!'], pillSide: 'right',
    cap: 'Every internet rabbit hole starts with the same jaw-dropping coordinate.',
    sfx: 'pop',
  },
  {
    t0: 27.0, t1: 34.0, scene: 'cutaway_card', icon: 'speed_light',
    kicker: 'THE VIRAL CLAIM',
    headline: '29.9792458° N  =  C',
    accent: '299,792,458 METERS / SECOND',
    cap: 'The Great Pyramid sits just 11 meters from the speed-of-light latitude.',
    sfx: 'muon_ping',
  },
  {
    t0: 34.0, t1: 41.5, scene: 'study_talk', cam: 'hold',
    ts: 'ACT 1 · WAIT A MINUTE', banner: 'CONSPIRACY #1', bcol: '#F5C451',
    lExpr: 'smug', rExpr: 'happy', lArm: 'reach', lBadge: 'FACT CHECK', rBadge: '95% ALIENS',
    pills: ['METERS?', 'IN 2560 BCE?'], pillSide: 'left',
    cap: 'Sounds impossible — until you ask one painfully awkward question.',
    sfx: 'pop',
  },
  {
    t0: 41.5, t1: 49.0, scene: 'cutaway_card', icon: 'ruler',
    kicker: 'BUT · FACT CHECK #1',
    headline: 'THE METER WAS INVENTED IN 1799',
    accent: 'IN REVOLUTIONARY FRANCE.',
    cap: 'Khufu used royal cubits — not metric meters invented 4,300 years later.',
    sfx: 'stamp',
  },
  {
    t0: 49.0, t1: 56.5, scene: 'study_cu', who: 'right', cam: 'hold',
    ts: 'ACT 1 · CREDIBILITY CHECK', banner: 'BUT #1', bcol: '#FF6B5B',
    expr: 'worried', badge: '72% ↓', badgeCol: '#FF9E6B', alert: 0.6,
    pills: ['OKAY FINE...', 'WHAT ABOUT ORION?!'],
    cap: 'Plus 29.9792° N circles the whole globe — hitting highways and noodle shops too.',
    sfx: 'badge_drop',
  },
  {
    t0: 56.5, t1: 64.5, scene: 'study_talk', cam: 'slow_push',
    ts: 'ACT 1 · ORION CORRELATION (1994)', banner: 'CONSPIRACY #1B', bcol: '#F5C451',
    lExpr: 'tired', rExpr: 'happy', rArm: 'raise', lBadge: 'SKEPTIC', rBadge: '78% STARS',
    pills: ['3 PYRAMIDS =', "ORION'S BELT!"], pillSide: 'right',
    cap: 'Robert Bauval claimed Giza mirrors Orion\'s Belt — dating it to 10,500 BCE.',
    sfx: 'pop',
  },
  {
    t0: 64.5, t1: 72.1, scene: 'orion_flip', showStamp: false,
    ts: '1:05 · ACT 1 · STAR ALIGNMENT', banner: 'CHECK THE ANGLE', bcol: '#6EE7E7',
    rBadge: '78% STARS',
    cap: 'Line up the three pyramids next to Orion\'s three belt stars... wait.',
    sfx: 'whoosh',
  },
  {
    t0: 72.1, t1: 81.0, scene: 'orion_flip', showStamp: true,
    ts: '1:12 · ACT 1 · ED KRUPP (GRIFFITH OBS.)', banner: 'BUT #1 · FLIPPED!', bcol: '#FF6B5B',
    rBadge: '41% ↓',
    cap: 'BUT astronomer Ed Krupp noticed the pyramids kink NORTH while Orion kinks SOUTH.',
    sfx: 'stamp',
  },
  {
    t0: 81.0, t1: 89.0, scene: 'study_cu', who: 'right', cam: 'hold',
    ts: '1:21 · ACT 1 · AWKWARD SILENCE', banner: 'CREDIBILITY DROP', bcol: '#FF6B5B',
    expr: 'tired', badge: '41% ↓', badgeCol: '#FF7B6B', alert: 0.5,
    pills: ['SO IF YOU HOLD IT', 'UPSIDE DOWN...'],
    cap: 'To make Orion\'s Belt match Giza, you literally have to flip the map upside down.',
    sfx: 'badge_drop',
  },
  {
    t0: 89.0, t1: 96.0, scene: 'cutaway_card', icon: 'loop_arrow',
    kicker: 'THEREFORE · OPEN LOOP #1 (1:30)',
    headline: 'NO COSMIC BLUEPRINT.',
    accent: 'SO HOW DID THEY MOVE 80 TONNES?',
    cap: 'THEREFORE we can close the case — right? Not even close.',
    sfx: 'hit_low',
  },
  {
    t0: 96.0, t1: 110.0, scene: 'kings_chamber', cam: 'slow_push',
    ts: "1:36 · KING'S CHAMBER · OPEN LOOP #1", banner: 'THEREFORE · OPEN LOOP #1', bcol: '#6EE7E7',
    lExpr: 'shock', rExpr: 'smug', lBadge: '800 KM?', rBadge: 'SEE?!',
    pills: ['80-TONNE GRANITE', '50M ABOVE GROUND'],
    cap: 'Inside the King\'s Chamber sit 80-tonne granite beams hauled 800 km from Aswan — without iron or cranes.',
    sfx: 'thud',
  },

  // ======================== ACT 2: POWER PLANT & PROTOTYPES (1:50 – 3:20) ========================
  {
    t0: 110.0, t1: 118.5, scene: 'giza_hook', cam: 'push', xray: false, muons: false, tesla: true,
    ts: '1:50 · ACT 2 · THE POWER PLANT THEORY', banner: 'CONSPIRACY #2', bcol: '#6EE7E7',
    gps: false, lExpr: 'shock', rExpr: 'happy', lBadge: 'WAIT WHAT', rBadge: '65% TESLA', rAlert: 0.5,
    cap: 'Enter the Giza Power Plant theory: ancient wireless electricity.',
    sfx: 'electric',
  },
  {
    t0: 118.5, t1: 127.0, scene: 'kings_chamber', cam: 'hold',
    ts: '1:58 · ACT 2 · PIEZOELECTRIC GRANITE', banner: 'THE CLAIM', bcol: '#6EE7E7',
    lExpr: 'tired', rExpr: 'smug', lBadge: 'NO SOOT?', rBadge: '65% TESLA',
    pills: ['QUARTZ GRANITE', 'EMPTY COFFER'],
    cap: 'The pitch: quartz-rich granite vibrated with aquifer water to generate energy.',
    sfx: 'pop',
  },
  {
    t0: 127.0, t1: 135.5, scene: 'study_talk', cam: 'hold',
    ts: '2:07 · ACT 2 · NO HIEROGLYPHS?', banner: 'THE EVIDENCE?', bcol: '#F5C451',
    lExpr: 'worried', rExpr: 'smug', rArm: 'hips', lBadge: 'HMMM...', rBadge: '70% TESLA',
    pills: ['NO MUMMY!', 'NO WALL ART!'], pillSide: 'right',
    cap: 'No torches left soot on the walls, and the granite box was empty. Case for Tesla?',
    sfx: 'pop',
  },
  {
    t0: 135.5, t1: 144.0, scene: 'cutaway_card', icon: 'no_wire',
    kicker: 'BUT · FACT CHECK #2',
    headline: 'ZERO COPPER WIRING. ZERO ACID.',
    accent: 'AND IT WAS LOOTED CENTURIES AGO.',
    cap: 'BUT physicists found zero conductors, zero chemical residue, and looted tombs were normal.',
    sfx: 'stamp',
  },
  {
    t0: 144.0, t1: 152.5, scene: 'kings_chamber', cam: 'slow_push',
    ts: "2:24 · CALIPH AL-MA'MUN · 820 CE", banner: 'ROBBERS BEAT US', bcol: '#FF9E6B',
    lExpr: 'tired', rExpr: 'worried', lBadge: 'LOOTED', rBadge: '38% ↓',
    pills: ['ROBBED IN ANTIQUITY', 'OLD KINGDOM STYLE'],
    cap: 'Old Kingdom pyramids rarely had interior wall art — and tomb robbers struck millennia before 820 CE.',
    sfx: 'badge_drop',
  },
  {
    t0: 152.5, t1: 161.0, scene: 'study_talk', cam: 'hold',
    ts: '2:32 · ACT 2 · BRONZE AGE TOOLS', banner: 'REAL TOOLS FOUND', bcol: '#8CE8BE',
    lExpr: 'happy', rExpr: 'worried', lArm: 'raise', lBadge: 'COPPER + SAND', rBadge: '29% ↓',
    pills: ['DOLERITE POUNDERS', 'QUARTZ ABRASIVE'], pillSide: 'left',
    cap: 'Archaeologists found dolerite pounding stones and copper saws fed with quartz sand.',
    sfx: 'thud',
  },
  {
    t0: 161.0, t1: 169.1, scene: 'cutaway_card', icon: 'angle',
    kicker: 'EVEN BETTER PROOF HUMANS BUILT IT...',
    headline: 'IF ALIENS HAD LASERS...',
    accent: 'WHY DID THEY MESS UP FIRST?',
    cap: 'There is one monument 40 km south that completely destroys "alien perfection."',
    sfx: 'whoosh',
  },
  {
    t0: 169.1, t1: 179.0, scene: 'bent_pyramid', cam: 'slow_push',
    ts: "2:49 · DAHSHUR · SNEFERU'S BENT PYRAMID", banner: 'BUT #2 · PROTOTYPE FAIL', bcol: '#FF6B5B',
    cap: 'Khufu\'s dad started at 54° — the walls cracked, so they panicked and bent it to 43°.',
    sfx: 'stamp',
  },
  {
    t0: 179.0, t1: 187.5, scene: 'study_cu', who: 'right', cam: 'hold',
    ts: '2:59 · ACT 2 · CREDIBILITY CRASH', banner: '19% REMAINING', bcol: '#FF6B5B',
    expr: 'shock', badge: '19% ↓', badgeCol: '#FF6B5B', alert: 0.75,
    pills: ['A TRIAL PYRAMID?!', 'SERIOUSLY?!'],
    cap: 'Sneferu built three practice pyramids before Giza. You don\'t need three rough drafts with a UFO.',
    sfx: 'badge_drop',
  },
  {
    t0: 187.5, t1: 200.0, scene: 'cutaway_card', icon: 'loop_arrow',
    kicker: 'THEREFORE · OPEN LOOP #2 (3:08)',
    headline: 'NO MACHINES. NO LASERS.',
    accent: 'SO 100,000 WHIPPED SLAVES BUILT IT?',
    cap: 'THEREFORE it had to be brutal slave labor — right? Wait until you see what they ate for lunch.',
    sfx: 'hit_low',
  },

  // ======================== ACT 3: SLAVES vs. PAID IN BEER (3:20 – 4:50) ========================
  {
    t0: 200.0, t1: 209.0, scene: 'study_talk', cam: 'hold',
    ts: '3:20 · ACT 3 · THE SLAVE MYTH', banner: 'CONSPIRACY #3', bcol: '#F5C451',
    lExpr: 'tired', rExpr: 'worried', lBadge: 'HERODOTUS', rBadge: '19% ALIENS',
    pills: ['HOLLYWOOD MYTH', '450 BCE RUMOR'], pillSide: 'left',
    cap: 'Greek historian Herodotus wrote 2,000 years later that 100,000 miserable slaves built Giza.',
    sfx: 'pop',
  },
  {
    t0: 209.0, t1: 218.0, scene: 'study_cu', who: 'left', cam: 'slow_push',
    ts: '3:29 · 400M SOUTH OF THE PYRAMIDS', banner: 'MARK LEHNER DIG', bcol: '#8CE8BE',
    expr: 'smug', badge: 'HEIT EL-GHURAB', badgeCol: '#8CE8BE', alert: 0.2,
    pills: ['LOST CITY OF', 'THE PYRAMIDS'],
    cap: 'BUT archaeologist Mark Lehner excavated the actual workers\' city right beside Giza.',
    sfx: 'whoosh',
  },
  {
    t0: 218.0, t1: 226.5, scene: 'cutaway_card', icon: 'beef',
    kicker: 'HEIT EL-GHURAB EXCAVATION',
    headline: '4,000 LBS OF BEEF PER DAY',
    accent: 'BAKERIES · CLINICS · HONORED TOMBS',
    cap: 'They found prime cattle bones, industrial bakeries, and healed broken bones from real medical care.',
    sfx: 'pop',
  },
  {
    t0: 226.5, t1: 235.1, scene: 'tavern', clink: false,
    ts: '3:46 · HEIT EL-GHURAB · PAYDAY', banner: 'WAIT FOR IT...', bcol: '#F5C451',
    cap: 'Slaves don\'t get prime rib, doctors, and burials beside their king. And their wages?',
    sfx: 'pop',
  },
  {
    t0: 235.1, t1: 245.5, scene: 'tavern', clink: true,
    ts: '3:55 · HEIT EL-GHURAB · WORKERS TOWN', banner: 'BUT #3 · PAID IN BEER', bcol: '#8CE8BE',
    cap: 'Daily rations of bread and thick nutritious beer — paid to rotating skilled national crews!',
    sfx: 'clink',
  },
  {
    t0: 245.5, t1: 255.0, scene: 'tavern', clink: true,
    ts: '4:05 · ACTUAL STONE GRAFFITI', banner: 'TEAM SPIRIT', bcol: '#F5C451',
    cap: 'Rival teams even tagged pyramid blocks: "Friends of Khufu" and "The Drunkards of Menkaure."',
    sfx: 'clink',
  },
  {
    t0: 255.0, t1: 264.0, scene: 'study_cu', who: 'right', cam: 'hold',
    ts: '4:15 · ACT 3 · THEORY COLLAPSING', banner: '7% LEFT', bcol: '#FF6B5B',
    expr: 'worried', badge: '7% ↓', badgeCol: '#FF6B5B', alert: 0.7,
    pills: ['DRUNKARDS OF', 'MENKAURE?!'],
    cap: 'Turns out Egypt ran the world\'s first state-funded mega-project — fueled by BBQ and beer.',
    sfx: 'badge_drop',
  },
  {
    t0: 264.0, t1: 274.0, scene: 'study_talk', cam: 'hold',
    ts: '4:24 · ACT 3 · STILL MISSING ONE PIECE', banner: 'WAIT...', bcol: '#6EE7E7',
    lExpr: 'tired', rExpr: 'smug', rArm: 'reach', lBadge: 'GOOD POINT', rBadge: '15% ↑',
    pills: ['WHERE ARE THE', 'EYEWITNESS NOTES?'], pillSide: 'right',
    cap: 'Conspiracist fires back: "Fine! Show me ONE eyewitness who wrote down how stones got there."',
    sfx: 'pop',
  },
  {
    t0: 274.0, t1: 290.0, scene: 'cutaway_card', icon: 'loop_arrow',
    kicker: 'THEREFORE · OPEN LOOP #3 (4:34)',
    headline: 'WE NEED A 4,500-YEAR-OLD',
    accent: 'DELIVERY SPREADSHEET.',
    cap: 'THEREFORE without a firsthand logbook, we\'re guessing — EXCEPT in 2013, inside a Red Sea cave, they found one.',
    sfx: 'hit_low',
  },

  // ======================== ACT 4: INSPECTOR MERER'S LOGBOOK (4:50 – 6:20) ========================
  {
    t0: 290.0, t1: 299.5, scene: 'cutaway_card', icon: 'scroll',
    kicker: 'MARCH 2013 · WADI AL-JARF · RED SEA',
    headline: 'THE DIARY OF MERER',
    accent: 'OLDEST INSCRIBED PAPYRUS ON EARTH',
    cap: 'French archaeologist Pierre Tallet uncovered 4,500-year-old papyri from Year 26 of Khufu.',
    sfx: 'whoosh',
  },
  {
    t0: 299.5, t1: 309.0, scene: 'study_talk', cam: 'slow_push',
    ts: '4:59 · ACT 4 · SECRET BLUEPRINTS?', banner: 'HYPE CHECK', bcol: '#F5C451',
    lExpr: 'smug', rExpr: 'shock', rArm: 'raise', lBadge: 'READ IT', rBadge: '40% HYPE',
    pills: ['ALIEN SPELLS?!', 'STAR PORTALS?!'], pillSide: 'right',
    cap: 'Everyone hoped for mystical secrets or lost hyper-tech blueprints.',
    sfx: 'pop',
  },
  {
    t0: 309.0, t1: 319.2, scene: 'nile_merer', lineCount: 2,
    ts: '5:09 · WADI AL-JARF · 2560 BCE', banner: 'ACTUAL CONTENTS', bcol: '#F5C451',
    cap: 'Instead, Inspector Merer was a deeply tired middle-manager logging 40 boatmen in half-day shifts.',
    sfx: 'paper',
  },
  {
    t0: 319.2, t1: 330.0, scene: 'nile_merer', lineCount: 4,
    ts: '5:19 · DIARY OF MERER · LOGBOOK', banner: 'BUT #4 · THE SPREADSHEET', bcol: '#8CE8BE',
    cap: 'He hauled gleaming white Tura limestone via engineered Nile canals straight to "Horizon of Khufu."',
    sfx: 'stamp',
  },
  {
    t0: 330.0, t1: 339.5, scene: 'cutaway_card', icon: 'wet_sand',
    kicker: '2014 AMSTERDAM PHYSICS EXPERIMENT',
    headline: 'WET SAND CUTS FRICTION IN HALF',
    accent: 'WATER + SLEDS + CANALS = 80 TONNES',
    cap: 'Add water-slicked sand sleds, earthen ramps, and Nile flood basins — zero UFOs needed.',
    sfx: 'pop',
  },
  {
    t0: 339.5, t1: 349.5, scene: 'study_cu', who: 'right', cam: 'push_tight',
    ts: '5:39 · ACT 4 · ALIEN THEORY FLATLINES', banner: '0% REMAINING', bcol: '#FF5C5C',
    expr: 'tired', badge: '0% ALIENS', badgeCol: '#FF5C5C', alert: 0.9,
    pills: ['DEFEATED BY A', 'SHIPPING LOGBOOK.'],
    cap: 'Four thousand years of cosmic mystery... defeated by an ancient Excel spreadsheet.',
    sfx: 'badge_drop',
  },
  {
    t0: 349.5, t1: 360.0, scene: 'study_talk', cam: 'hold',
    ts: '5:49 · ACT 4 · CASE CLOSED?', banner: 'CHECKLIST COMPLETE', bcol: '#8CE8BE',
    lExpr: 'happy', rExpr: 'tired', lBadge: 'SOLVED!', rBadge: '0% ALIENS',
    pills: ['MATH: COINCIDENCE', 'LOGBOOK: FOUND'], pillSide: 'left',
    cap: 'Math debunked. Power plant gone. Slaves debunked. Merer\'s logbook proves humans built it.',
    sfx: 'pop',
  },
  {
    t0: 360.0, t1: 380.0, scene: 'cutaway_card', icon: 'loop_arrow',
    kicker: 'THEREFORE · OPEN LOOP #4 (6:00)',
    headline: 'WAIT. REMEMBER SECOND FOUR?',
    accent: 'WHY DID COSMIC RAYS FIND TWO SECRET ROOMS?',
    cap: 'THEREFORE case closed — EXCEPT for the real modern anomaly nobody can explain away yet.',
    sfx: 'sub_boom',
  },

  // ======================== ACT 5: SCANPYRAMIDS & 2023 ENDOSCOPE (6:20 – 7:50) ========================
  {
    t0: 380.0, t1: 391.0, scene: 'muon_xray', cam: 'slow_push',
    ts: '6:20 · ACT 5 · NOVEMBER 2017 · NATURE', banner: 'REAL PARTICLE PHYSICS', bcol: '#6EE7E7',
    cap: 'Three independent particle-physics teams (Nagoya, KEK, CEA) X-rayed Giza using cosmic-ray muons.',
    sfx: 'muon_ping',
  },
  {
    t0: 391.0, t1: 402.0, scene: 'muon_xray', cam: 'hold',
    ts: '6:31 · SCANPYRAMIDS BIG VOID', banner: '≥ 30 METERS LONG', bcol: '#FF7B6B',
    cap: 'Hovering above the Grand Gallery sits a sealed void at least 30 meters long — untouched 4,500 years.',
    sfx: 'muon_ping',
  },
  {
    t0: 402.0, t1: 412.0, scene: 'study_cu', who: 'right', cam: 'push_tight',
    ts: '6:42 · ACT 5 · THE INTERNET EXPLODES', banner: '74% SPIKE!', bcol: '#F5C451',
    expr: 'shock', badge: '74% ↑ BACK!!', badgeCol: '#F5C451', alert: 0.95,
    pills: ['I KNEW IT!!', 'SECRET CHAMBER!!'],
    cap: 'Instantly the internet roared back: "Hidden pharaoh? Secret library? Alien reactor?!"',
    sfx: 'pop',
  },
  {
    t0: 412.0, t1: 422.5, scene: 'muon_xray', cam: 'hold',
    ts: '6:52 · SECOND ANOMALY · NORTH FACE', banner: 'BEHIND THE CHEVRONS', bcol: '#8CE8BE',
    cap: 'Using radar and ultrasound, ScanPyramids pinpointed a second hidden 9-meter corridor near the entrance.',
    sfx: 'muon_ping',
  },
  {
    t0: 422.5, t1: 433.4, scene: 'study_talk', cam: 'slow_push',
    ts: '7:02 · FEBRUARY 2023 · THE MOMENT', banner: '5MM GAP FOUND', bcol: '#6EE7E7',
    lExpr: 'shock', rExpr: 'shock', lBadge: 'HOLD BREATH', rBadge: '74% HYPE',
    pills: ['INSERTING', '5MM ENDOSCOPE...'], pillSide: 'left',
    cap: 'In 2023, researchers slipped a tiny 5-millimeter camera between the blocks — without moving a stone.',
    sfx: 'servo',
  },
  {
    t0: 433.4, t1: 445.0, scene: 'endoscope_pov', cam: 'hold',
    ts: '7:13 · NORTH FACE CORRIDOR · MARCH 2023', banner: 'BUT #5 · FIRST EYES IN 4,500 YRS', bcol: '#8CE8BE',
    cap: 'First human eyes inside in 4,500 years: empty limestone under a massive gabled chevron ceiling.',
    sfx: 'hit_low',
  },
  {
    t0: 445.0, t1: 456.0, scene: 'endoscope_pov', cam: 'slow_push',
    ts: '7:25 · STRUCTURAL ENGINEERING', banner: 'LOAD-RELIEF VAULT', bcol: '#F5C451',
    cap: 'Not aliens — an ancient stress-relieving cavity engineered to stop millions of tonnes from crushing the door!',
    sfx: 'pop',
  },
  {
    t0: 456.0, t1: 470.0, scene: 'cutaway_card', icon: 'loop_arrow',
    kicker: 'THEREFORE · OPEN LOOP #5 → FINAL REVEAL',
    headline: 'SO WHAT ABOUT THE 30M BIG VOID?',
    accent: 'STILL SEALED. STILL BEING MAPPED.',
    cap: 'THEREFORE the 30-meter Big Void may be an internal ramp, relief vault, or chamber — acoustic scans continue today.',
    sfx: 'sub_boom',
  },

  // ======================== RESOLUTION OF INITIAL HOOK (7:50 – 8:30) ========================
  {
    t0: 470.0, t1: 479.0, scene: 'giza_hook', cam: 'slow_pull', xray: true, muons: true,
    ts: '7:50 · HOOK RESOLVED · TRUE NORTH 0.05°', banner: 'THE REAL TWIST', bcol: '#8CE8BE',
    gps: true, lExpr: 'happy', rExpr: 'happy', lBadge: 'SOLVED*', rBadge: '100% GENIUS', rAlert: 0.2,
    cap: 'No aliens needed — stars gave 0.05° north, Nile canals brought stone, and hidden vaults held the weight.',
    sfx: 'pop',
  },
  {
    t0: 479.0, t1: 487.2, scene: 'study_talk', cam: 'hold',
    ts: '7:59 · THE REAL CONSPIRACY', banner: 'PLOT TWIST', bcol: '#F5C451',
    lExpr: 'smug', rExpr: 'happy', rArm: 'raise', lBadge: '100% HUMAN', rBadge: '100% BEER',
    pills: ['ANCIENT ENGINEERS', 'WERE JUST THAT GOOD.'], pillSide: 'right',
    cap: 'The real conspiracy is underestimating 20,000 Bronze Age engineers fueled by beef, beer, and spreadsheets.',
    sfx: 'clink',
  },
  {
    t0: 487.2, t1: 499.0, scene: 'golden_ring', showCredits: false,
    ts: '', banner: 'HOOK RESOLVED · FINAL BOOKEND', bcol: '#F5C451',
    cap: 'We needed cosmic rays from outer space just to map what humans hid 4,500 years ago.',
    sfx: 'ding',
  },
  {
    t0: 499.0, t1: 510.0, scene: 'golden_ring', showCredits: true,
    ts: '', banner: 'STILL UNOPENED', bcol: '#F5C451',
    cap: 'And that 30-meter Big Void? Still sealed — waiting for what we find next.',
    sfx: 'none',
  },
];

// Derive sound event list for window.EV / events.json
export function buildEvents() {
  const ev = [];
  for (const b of BEATS) {
    if (b.sfx && b.sfx !== 'none') {
      ev.push({ t: b.t0, type: b.sfx, scene: b.scene });
    }
  }
  for (const s of SILENCES) {
    ev.push({ t: s.t0, type: 'silence_start', t1: s.t1, label: s.label });
  }
  return ev;
}

// Derive SRT subtitle cues directly from BEATS
export function buildSubtitles() {
  return BEATS.filter(b => b.cap).map(b => ({
    t0: Number((b.t0 + 0.15).toFixed(2)),
    t1: Number((b.t1 - 0.15).toFixed(2)),
    text: b.cap,
  }));
}
