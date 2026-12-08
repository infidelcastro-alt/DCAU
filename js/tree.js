/* Interactive HBDB-Style DCAU Story Arcs, Character Threads & Full Collection Tree */
(function (global) {
  'use strict';
  const DCAU = (global.DCAU = global.DCAU || {});

  /* ==================== 1. CHARACTER & STORYLINE THREADS ==================== */
  const THREADS = [
    { id: 'all',      label: 'All Threads',          color: '#f5f2eb' },
    { id: 'freeze',   label: 'Mr. Freeze',           color: '#63d2ff' },
    { id: 'darkseid', label: 'Darkseid & Brainiac',  color: '#f0b44c' },
    { id: 'cadmus',   label: 'Project Cadmus',       color: '#8b80ff' },
    { id: 'joker',    label: 'Joker & Harley',       color: '#ff5d8f' },
    { id: 'batfam',   label: 'Bat-Family & Beyond',  color: '#ef6356' },
    { id: 'ras',      label: "Ra's al Ghul",         color: '#4ade80' }
  ];
  const THREAD_MAP = new Map(THREADS.map(t => [t.id, t]));

  /* ==================== 2. STORY ARCS GRAPH (HBDB-LEVEL GRANULARITY) ==================== */
  const ARC_CANVAS_W = 1930;
  const ARC_CANVAS_H = 855;
  const ARC_GROUP_W = 264;
  const ARC_NODE_H = 48;
  const ARC_NODE_GAP = 6;
  const GROUP_PAD_TOP = 32;

  const ARC_NODES = {
    // Column 1: BTAS + Gotham Comics
    'arc-first':        { title: "The Dark Knight's First Night", items: ['first-1'], threads: ['batfam'], blurb: 'The 1991 test pilot that birthed the Dark Deco aesthetic of the DCAU.' },
    'arc-twoface':      { title: 'Two-Face (Parts 1–2)', items: ['btas1-10', 'btas1-11'], threads: ['batfam'], blurb: 'Harvey Dent’s tragic fall sets the psychological standard for Gotham’s rogues.' },
    'arc-heart':        { title: 'Heart of Ice', items: ['btas1-14'], threads: ['freeze'], star: true, blurb: 'Victor Fries’ Emmy-winning origin begins a 4-show, 1-film tragedy.' },
    'arc-clay':         { title: 'Feat of Clay (Parts 1–2)', items: ['btas1-20', 'btas1-21'], threads: ['batfam'], blurb: 'Matt Hagen’s transformation into Clayface — revisited in Mudslide and Growing Pains.' },
    'arc-jokerfavor':   { title: "Joker's Favor", items: ['btas1-22'], threads: ['joker'], blurb: 'Harley Quinn makes her very first appearance in DC history.' },
    'arc-phantasm':     { title: 'Mask of the Phantasm', items: ['mask-1'], threads: ['batfam', 'joker'], star: true, blurb: 'Bruce Wayne’s vow, his lost love Andrea Beaumont, and the Joker’s pre-acid past.' },
    'arc-robin':        { title: "Robin's Reckoning (1–2)", items: ['btas2-1', 'btas2-2'], threads: ['batfam'], star: true, blurb: 'Dick Grayson’s origin and the first fracture in his partnership with Bruce.' },
    'arc-harleyivy':    { title: 'Harley and Ivy', items: ['btas2-25'], threads: ['joker'], blurb: 'Harley breaks away from the Joker and forms her iconic alliance with Poison Ivy.' },
    'arc-batgirl':      { title: 'Shadow of the Bat (1–2)', items: ['btas2-26', 'btas2-27'], threads: ['batfam'], blurb: 'Barbara Gordon steps into the cowl as Batgirl for the first time.' },
    'arc-demon':        { title: "The Demon's Quest (1–2)", items: ['btas2-29', 'btas2-30'], threads: ['ras'], blurb: 'Ra’s al Ghul tests “Detective” Bruce Wayne as heir to the League of Assassins.' },
    'arc-deepfreeze':   { title: 'Deep Freeze', items: ['btas2-53'], threads: ['freeze'], blurb: 'Grant Walker offers Freeze a frozen utopia — leading directly into SubZero.' },

    'arc-ba-madlove':   { title: 'Mad Love #1 (Comic)', items: ['ba-40'], threads: ['joker'], star: true, blurb: 'Dini & Timm’s Eisner-winning origin of Harley Quinn (later adapted in TNBA).' },
    'arc-bra-lost':     { title: 'The Lost Years #1–5', items: ['bra-28', 'bra-29', 'bra-30', 'bra-31', 'bra-32'], threads: ['batfam'], blurb: 'Bridges BTAS and TNBA: Dick Grayson becomes Nightwing and Tim Drake enters Gotham.' },

    // Column 2: TNBA + SubZero + Gotham Comics
    'arc-subzero':      { title: 'Batman & Mr. Freeze: SubZero', items: ['subzero-1'], threads: ['freeze', 'batfam'], blurb: 'Victor saves Nora at the cost of his own body — setting up Cold Comfort.' },
    'arc-coldcomfort':  { title: 'Cold Comfort', items: ['tnba-3'], threads: ['freeze'], blurb: 'Reduced to a living head on robotic legs, Freeze turns nihilistic toward Gotham.' },
    'arc-growingpains': { title: 'Growing Pains', items: ['tnba-8'], threads: ['batfam'], blurb: 'Tim Drake’s heartbreaking clash with Clayface’s splintered fragment Annie.' },
    'arc-overtheedge':  { title: 'Over the Edge', items: ['tnba-12'], threads: ['batfam'], star: true, blurb: 'Batgirl’s nightmare of Gordon learning Bruce’s secret — one of the darkest DCAU hours.' },
    'arc-oldwounds':    { title: 'Old Wounds', items: ['tnba-17'], threads: ['batfam'], blurb: 'Nightwing reveals the exact night he walked away from Bruce Wayne.' },
    'arc-madlove-ep':   { title: 'Mad Love (Episode)', items: ['tnba-21'], threads: ['joker'], star: true, blurb: 'Harley tries to eliminate Batman herself to win back the Joker’s affection.' },

    'arc-bra-subzero':  { title: 'Sub-Zero #1 (Comic)', items: ['bra-33'], threads: ['freeze'], blurb: 'Official comic companion tying Freeze’s BTAS and TNBA chapters together.' },
    'arc-ga-lam':       { title: 'Harley & Ivy: Love on the Lam', items: ['ga-47'], threads: ['joker'], blurb: 'Fan-favorite Gotham Adventures caper continuing Harley & Ivy’s partnership.' },

    // Column 3: Superman TAS
    'arc-krypton':      { title: 'Last Son of Krypton (1–3)', items: ['stas1-1', 'stas1-2', 'stas1-3'], threads: ['darkseid'], star: true, blurb: 'Krypton’s AI Brainiac betrays Jor-El, launching Kal-El toward Earth.' },
    'arc-stolen':       { title: 'Stolen Memories', items: ['stas1-8'], threads: ['darkseid'], blurb: 'Brainiac arrives on Earth and clashes with Superman for the first time.' },
    'arc-tools':        { title: 'Tools of the Trade', items: ['stas1-12'], threads: ['darkseid'], blurb: 'Intergang’s Apokoliptian weapons introduce Darkseid from the shadows.' },
    'arc-ghost':        { title: 'Ghost in the Machine', items: ['stas1-27'], threads: ['darkseid'], blurb: 'Brainiac hijacks LexCorp — planting the seeds of his future Luthor merger.' },
    'arc-wf':           { title: "World's Finest (Parts 1–3)", items: ['stas1-29', 'stas1-30', 'stas1-31'], threads: ['joker', 'batfam'], star: true, blurb: 'Batman and Superman meet for the first time as Joker allies with Lex Luthor.' },
    'arc-apokolips':    { title: 'Apokolips… Now! (1–2)', items: ['stas1-38', 'stas1-39'], threads: ['darkseid'], star: true, blurb: 'Darkseid invades Metropolis and murders Dan Turpin — changing the DCAU forever.' },
    'arc-knighttime':   { title: 'Knight Time', items: ['stas2-2'], threads: ['darkseid', 'batfam'], blurb: 'Superman wears the Batsuit to stop Brainiac from abducting Bruce Wayne.' },
    'arc-demonreborn':  { title: 'The Demon Reborn', items: ['stas2-11'], threads: ['ras'], blurb: 'A dying Ra’s al Ghul targets Superman’s vitality in a Batman/Superman team-up.' },
    'arc-legacy':       { title: 'Legacy (Parts 1–2)', items: ['stas2-12', 'stas2-13'], threads: ['darkseid', 'cadmus'], star: true, blurb: 'Darkseid brainwashes Superman to attack Earth — shattering humanity’s trust and sparking Cadmus.' },

    // Column 4: Justice League
    'arc-origins':      { title: 'Secret Origins (1–3)', items: ['jl-1', 'jl-2', 'jl-3'], threads: ['batfam', 'cadmus'], star: true, blurb: 'Seven heroes unite to repel the Imperium and found the Justice League.' },
    'arc-twilight':     { title: 'Twilight (Parts 1–2)', items: ['jl-27', 'jl-28'], threads: ['darkseid'], star: true, blurb: 'Darkseid betrays Brainiac and Superman pushes to the brink on Asteroid Brainiac.' },
    'arc-betterworld':  { title: 'A Better World (1–2)', items: ['jl-37', 'jl-38'], threads: ['cadmus'], star: true, blurb: 'The authoritarian Justice Lords terrify Amanda Waller into launching Project Cadmus.' },
    'arc-wildcards':    { title: 'Wild Cards (Parts 1–2)', items: ['jl-47', 'jl-48'], threads: ['joker'], blurb: 'Joker & Harley hijack Las Vegas with Ace and the Royal Flush Gang.' },
    'arc-starcrossed':  { title: 'Starcrossed (1–3)', items: ['jl-50', 'jl-51', 'jl-52'], threads: ['cadmus'], star: true, blurb: 'The Thanagarian invasion exposes Earth’s vulnerability and accelerates Cadmus.' },

    // Column 5: Justice League Unlimited
    'arc-init':         { title: 'Initiation', items: ['jlu1-1'], threads: ['cadmus'], blurb: 'The League expands into a global Watchtower force — alarming world governments.' },
    'arc-symmetry':     { title: 'Fearful Symmetry', items: ['jlu1-6'], threads: ['cadmus'], blurb: 'Supergirl’s clone Galatea reveals Project Cadmus’ hidden metahuman program.' },
    'arc-oncefuture':   { title: 'Once & Future Thing (1–2)', items: ['jlu1-12', 'jlu1-13'], threads: ['batfam'], blurb: 'Time-travel crossover bridging the Justice League directly into Neo-Gotham.' },
    'arc-doomsday':     { title: 'The Doomsday Sanction', items: ['jlu1-16'], threads: ['cadmus'], blurb: 'Batman confronts Amanda Waller — revealing she knows his secret identity.' },
    'arc-taskforcex':   { title: 'Task Force X', items: ['jlu1-17'], threads: ['cadmus'], blurb: 'Waller sends Deadshot’s Suicide Squad to raid the Watchtower itself.' },
    'arc-question':     { title: 'Question Authority', items: ['jlu1-22'], threads: ['cadmus'], star: true, blurb: 'The Question uncovers the Justice Lords tape and Lex Luthor’s conspiracy.' },
    'arc-flashpoint':   { title: 'Flashpoint → Panic in the Sky', items: ['jlu1-23', 'jlu1-24'], threads: ['cadmus'], star: true, blurb: 'Luthor hijacks the Watchtower fusion cannon, triggering all-out war with Cadmus.' },
    'arc-divided':      { title: 'Divided We Fall', items: ['jlu1-25'], threads: ['cadmus', 'darkseid'], star: true, blurb: 'Brainiac emerges from inside Lex Luthor; Wally West taps the Speed Force to end the Cadmus arc.' },
    'arc-destroyer':    { title: 'Alive! → Destroyer', items: ['jlu2-12', 'jlu2-13'], threads: ['darkseid'], star: true, blurb: 'Luthor accidentally resurrects Darkseid for the final Apokoliptian showdown.' },

    // Column 6: Batman Beyond + Finale
    'arc-rebirth':      { title: 'Rebirth (Parts 1–2)', items: ['bb1-1', 'bb1-2'], threads: ['batfam'], star: true, blurb: 'Decades later, Terry McGinnis claims the Batsuit in Neo-Gotham.' },
    'arc-meltdown':     { title: 'Meltdown', items: ['bb1-5'], threads: ['freeze'], blurb: 'Victor Fries receives a cloned body — delivering the final, tragic curtain of Mr. Freeze.' },
    'arc-outofpast':    { title: 'Out of the Past', items: ['bb2-11'], threads: ['ras'], blurb: 'Ra’s al Ghul returns in Talia’s body for one final encounter with an aging Bruce Wayne.' },
    'arc-thecall':      { title: 'The Call (Parts 1–2)', items: ['bb2-13', 'bb2-14'], threads: ['batfam'], blurb: 'Future Superman recruits Terry McGinnis into Justice League Unlimited.' },
    'arc-rotj':         { title: 'Return of the Joker', items: ['joker-1'], threads: ['joker', 'batfam'], star: true, blurb: 'The dark secret of Tim Drake and the Joker’s true final night in Gotham.' },
    'arc-rotj-comic':   { title: 'Return of the Joker (Comic)', items: ['jokerc-1'], threads: ['joker'], blurb: 'Single-issue comic adaptation of the Batman Beyond feature film.' },
    'arc-epilogue':     { title: 'Epilogue (JLU Ep. 26)', items: ['epilogue-1'], threads: ['cadmus', 'batfam'], star: true, blurb: 'Amanda Waller reveals the truth about Terry McGinnis — closing the entire DCAU.' }
  };

  const ARC_GROUPS = [
    { id: 'ag-btas',   title: 'Batman: The Animated Series', color: '#ef6356', kind: 'watch', x: 30,   y: 44,  nodes: ['arc-first','arc-twoface','arc-heart','arc-clay','arc-jokerfavor','arc-phantasm','arc-robin','arc-harleyivy','arc-batgirl','arc-demon','arc-deepfreeze'] },
    { id: 'ag-btas-c', title: 'Gotham Comic Ties',           color: '#e88c5a', kind: 'read',  x: 30,   y: 676, nodes: ['arc-ba-madlove','arc-bra-lost'] },

    { id: 'ag-tnba',   title: 'SubZero & New Batman Adv.',   color: '#e87d56', kind: 'watch', x: 344,  y: 94,  nodes: ['arc-subzero','arc-coldcomfort','arc-growingpains','arc-overtheedge','arc-oldwounds','arc-madlove-ep'] },
    { id: 'ag-tnba-c', title: 'TNBA Comic Ties',             color: '#d98a52', kind: 'read',  x: 344,  y: 482, nodes: ['arc-bra-subzero','arc-ga-lam'] },

    { id: 'ag-stas',   title: 'Superman: The Animated Series', color: '#eab95e', kind: 'watch', x: 658, y: 44, nodes: ['arc-krypton','arc-stolen','arc-tools','arc-ghost','arc-wf','arc-apokolips','arc-knighttime','arc-demonreborn','arc-legacy'] },

    { id: 'ag-jl',     title: 'Justice League',              color: '#6cc4f0', kind: 'watch', x: 972,  y: 120, nodes: ['arc-origins','arc-twilight','arc-betterworld','arc-wildcards','arc-starcrossed'] },

    { id: 'ag-jlu',    title: 'Justice League Unlimited',    color: '#7c8cf8', kind: 'watch', x: 1286, y: 58,  nodes: ['arc-init','arc-symmetry','arc-oncefuture','arc-doomsday','arc-taskforcex','arc-question','arc-flashpoint','arc-divided','arc-destroyer'] },

    { id: 'ag-bb',     title: 'Batman Beyond',               color: '#f25d8e', kind: 'watch', x: 1600, y: 94,  nodes: ['arc-rebirth','arc-meltdown','arc-outofpast','arc-thecall','arc-rotj'] },
    { id: 'ag-bb-c',   title: 'Beyond Comic Tie',            color: '#c46df2', kind: 'read',  x: 1600, y: 432, nodes: ['arc-rotj-comic'] },
    { id: 'ag-fin',    title: 'Grand Finale',                color: '#f0be5b', kind: 'watch', x: 1600, y: 562, nodes: ['arc-epilogue'] }
  ];

  const ARC_EDGES = [
    // Mr. Freeze thread (icy cyan)
    { from: 'arc-heart',      to: 'arc-deepfreeze',  thread: 'freeze',   color: '#63d2ff', loopLeft: 16 },
    { from: 'arc-deepfreeze', to: 'arc-subzero',     thread: 'freeze',   color: '#63d2ff', midRatio: 0.34 },
    { from: 'arc-subzero',    to: 'arc-bra-subzero', thread: 'freeze',   color: '#63d2ff', kind: 'read', loopLeft: 14 },
    { from: 'arc-subzero',    to: 'arc-coldcomfort', thread: 'freeze',   color: '#63d2ff', vertical: true },
    { from: 'arc-coldcomfort',to: 'arc-meltdown',    thread: 'freeze',   color: '#63d2ff', detourY: 22 },

    // Bat-Family & Beyond thread (crimson)
    { from: 'arc-robin',      to: 'arc-bra-lost',    thread: 'batfam',   color: '#ef6356', kind: 'read', loopLeft: 26 },
    { from: 'arc-bra-lost',   to: 'arc-oldwounds',   thread: 'batfam',   color: '#ef6356', kind: 'read', midRatio: 0.56 },
    { from: 'arc-clay',       to: 'arc-growingpains',thread: 'batfam',   color: '#ef6356', midRatio: 0.44 },
    { from: 'arc-batgirl',    to: 'arc-overtheedge', thread: 'batfam',   color: '#ef6356', midRatio: 0.5 },
    { from: 'arc-oldwounds',  to: 'arc-wf',          thread: 'batfam',   color: '#ef6356', midRatio: 0.46 },
    { from: 'arc-oncefuture', to: 'arc-rebirth',     thread: 'batfam',   color: '#ef6356', midRatio: 0.48 },
    { from: 'arc-rebirth',    to: 'arc-rotj',        thread: 'batfam',   color: '#ef6356', loopRight: 18 },
    { from: 'arc-rotj',       to: 'arc-epilogue',    thread: 'batfam',   color: '#ef6356', loopRight: 30 },

    // Joker & Harley thread (magenta)
    { from: 'arc-jokerfavor', to: 'arc-harleyivy',   thread: 'joker',    color: '#ff5d8f', loopRight: 14 },
    { from: 'arc-harleyivy',  to: 'arc-ba-madlove',  thread: 'joker',    color: '#ff5d8f', kind: 'read', loopRight: 22 },
    { from: 'arc-ba-madlove', to: 'arc-madlove-ep',  thread: 'joker',    color: '#ff5d8f', kind: 'read', midRatio: 0.68 },
    { from: 'arc-madlove-ep', to: 'arc-ga-lam',      thread: 'joker',    color: '#ff5d8f', kind: 'read', vertical: true },
    { from: 'arc-madlove-ep', to: 'arc-wf',          thread: 'joker',    color: '#ff5d8f', midRatio: 0.36 },
    { from: 'arc-wf',         to: 'arc-wildcards',   thread: 'joker',    color: '#ff5d8f', midRatio: 0.54 },
    { from: 'arc-wildcards',  to: 'arc-rotj',        thread: 'joker',    color: '#ff5d8f', detourY: 790 },
    { from: 'arc-rotj',       to: 'arc-rotj-comic',  thread: 'joker',    color: '#ff5d8f', kind: 'read', vertical: true },

    // Ra's al Ghul thread (emerald)
    { from: 'arc-demon',      to: 'arc-demonreborn', thread: 'ras',      color: '#4ade80', detourY: 756 },
    { from: 'arc-demonreborn',to: 'arc-outofpast',   thread: 'ras',      color: '#4ade80', detourY: 734 },

    // Darkseid & Brainiac thread (gold)
    { from: 'arc-krypton',    to: 'arc-stolen',      thread: 'darkseid', color: '#f0b44c', vertical: true },
    { from: 'arc-stolen',     to: 'arc-ghost',       thread: 'darkseid', color: '#f0b44c', loopLeft: 14 },
    { from: 'arc-tools',      to: 'arc-apokolips',   thread: 'darkseid', color: '#f0b44c', loopRight: 14 },
    { from: 'arc-apokolips',  to: 'arc-legacy',      thread: 'darkseid', color: '#f0b44c', loopRight: 22 },
    { from: 'arc-ghost',      to: 'arc-knighttime',  thread: 'darkseid', color: '#f0b44c', loopLeft: 22 },
    { from: 'arc-legacy',     to: 'arc-twilight',    thread: 'darkseid', color: '#f0b44c', midRatio: 0.45 },
    { from: 'arc-twilight',   to: 'arc-divided',     thread: 'darkseid', color: '#f0b44c', midRatio: 0.42 },
    { from: 'arc-divided',    to: 'arc-destroyer',   thread: 'darkseid', color: '#f0b44c', vertical: true },

    // Project Cadmus thread (violet)
    { from: 'arc-legacy',     to: 'arc-origins',     thread: 'cadmus',   color: '#8b80ff', midRatio: 0.62 },
    { from: 'arc-betterworld',to: 'arc-symmetry',    thread: 'cadmus',   color: '#8b80ff', midRatio: 0.44 },
    { from: 'arc-starcrossed',to: 'arc-init',        thread: 'cadmus',   color: '#8b80ff', midRatio: 0.58 },
    { from: 'arc-symmetry',   to: 'arc-doomsday',    thread: 'cadmus',   color: '#8b80ff', loopLeft: 14 },
    { from: 'arc-doomsday',   to: 'arc-taskforcex',  thread: 'cadmus',   color: '#8b80ff', vertical: true },
    { from: 'arc-taskforcex', to: 'arc-question',    thread: 'cadmus',   color: '#8b80ff', vertical: true },
    { from: 'arc-question',   to: 'arc-flashpoint',  thread: 'cadmus',   color: '#8b80ff', vertical: true },
    { from: 'arc-flashpoint', to: 'arc-divided',     thread: 'cadmus',   color: '#8b80ff', vertical: true },
    { from: 'arc-divided',    to: 'arc-epilogue',    thread: 'cadmus',   color: '#8b80ff', midRatio: 0.52 }
  ];

  /* ==================== 3. MACRO OVERVIEW GRAPH (ALL 25 COLLECTIONS) ==================== */
  const MACRO_CANVAS_W = 1660;
  const MACRO_CANVAS_H = 820;
  const MACRO_GROUP_W = 278;
  const MACRO_NODE_H = 54;
  const MACRO_NODE_GAP = 7;

  const MACRO_GROUPS = [
    { id: 'grp-gotham-watch', title: 'I · Batman: The Animated Series', color: '#ef6356', kind: 'watch', x: 36, y: 44, nodes: ['first', 'btas1', 'mask', 'btas2'] },
    { id: 'grp-gotham-read',  title: 'Gotham Comic Vault',              color: '#e88c5a', kind: 'read',  x: 36, y: 366, nodes: ['ba', 'bra'] },
    { id: 'grp-wf-watch',     title: "II · World's Finest Era",         color: '#eab95e', kind: 'watch', x: 366, y: 44, nodes: ['stas1', 'subzero', 'tnba', 'chase', 'stas2', 'batwoman'] },
    { id: 'grp-wf-read',      title: "World's Finest Comic Vault",      color: '#d99e3e', kind: 'read',  x: 366, y: 488, nodes: ['sa1', 'sa2', 'ga'] },
    { id: 'grp-jl',           title: 'III · Justice League',            color: '#6cc4f0', kind: 'watch', x: 696, y: 120, nodes: ['jl'] },
    { id: 'grp-jlu',          title: 'Justice League Unlimited',        color: '#5aa8f2', kind: 'watch', x: 696, y: 266, nodes: ['jlu1', 'jlu2'] },
    { id: 'grp-bb-watch',     title: 'IV · Batman Beyond',              color: '#f25d8e', kind: 'watch', x: 1026, y: 96, nodes: ['bb1', 'bb2', 'tribute', 'joker'] },
    { id: 'grp-bb-read',      title: 'Neo-Gotham Comic Vault',          color: '#c46df2', kind: 'read',  x: 1026, y: 432, nodes: ['bb', 'jokerc'] },
    { id: 'grp-finale',       title: 'The Final Curtain',               color: '#f0be5b', kind: 'watch', x: 1356, y: 230, nodes: ['epilogue'] }
  ];

  const MACRO_LANDMARKS = new Set(['mask', 'jl', 'jlu1', 'joker', 'epilogue', 'ba']);

  const MACRO_EDGES = [
    { from: 'btas2',    to: 'stas1',    color: '#ef6356', kind: 'watch', midRatio: 0.48 },
    { from: 'btas2',    to: 'subzero',  color: '#ef6356', kind: 'watch', midRatio: 0.34 },
    { from: 'stas2',    to: 'jl',       color: '#eab95e', kind: 'watch', midRatio: 0.5 },
    { from: 'batwoman', to: 'jl',       color: '#eab95e', kind: 'watch', midRatio: 0.65 },
    { from: 'jl',       to: 'jlu1',     color: '#6cc4f0', kind: 'watch', vertical: true },
    { from: 'jlu2',     to: 'bb1',      color: '#5aa8f2', kind: 'watch', midRatio: 0.48 },
    { from: 'joker',    to: 'epilogue', color: '#f25d8e', kind: 'watch', midRatio: 0.52 },
    { from: 'jlu2',     to: 'epilogue', color: '#f0be5b', kind: 'watch', detourY: 70 },
    { from: 'btas1',    to: 'ba',       color: '#e88c5a', kind: 'read',  loopLeft: 18 },
    { from: 'btas2',    to: 'bra',      color: '#e88c5a', kind: 'read',  vertical: true },
    { from: 'bra',      to: 'tnba',     color: '#e88c5a', kind: 'read',  midRatio: 0.52 },
    { from: 'stas1',    to: 'sa1',      color: '#d99e3e', kind: 'read',  loopRight: 20 },
    { from: 'stas2',    to: 'sa2',      color: '#d99e3e', kind: 'read',  loopRight: 32 },
    { from: 'tnba',     to: 'ga',       color: '#d99e3e', kind: 'read',  loopRight: 44 },
    { from: 'bb1',      to: 'bb',       color: '#c46df2', kind: 'read',  loopLeft: 18 },
    { from: 'joker',    to: 'jokerc',   color: '#c46df2', kind: 'read',  vertical: true }
  ];

  const ReadingTree = {
    mode: 'arcs',             // 'arcs' | 'full' | 'watch'
    activeThread: 'all',      // thread id from THREADS (used in 'arcs' mode)
    focusUnfinished: false,
    selectedId: null,
    fullscreen: false,
    scale: 0.62,
    tx: 20,
    ty: 20,
    _initializedView: false,
    _nodeRects: {},

    getCanvasDims() {
      if (this.mode === 'arcs') return { w: ARC_CANVAS_W, h: ARC_CANVAS_H };
      return { w: MACRO_CANVAS_W, h: this.mode === 'watch' ? 520 : MACRO_CANVAS_H };
    },

    getArcProgress(arcId) {
      const arc = ARC_NODES[arcId];
      if (!arc) return { done: 0, total: 0, mins: 0 };
      const { Store, ITEM_MAP } = DCAU;
      let done = 0, mins = 0;
      for (const id of arc.items) {
        if (Store.done.has(id)) done++;
        const it = ITEM_MAP.get(id);
        if (it) mins += it.minutes;
      }
      return { done, total: arc.items.length, mins };
    },

    computeLayout() {
      this._nodeRects = {};
      const isArcs = this.mode === 'arcs';
      const groups = isArcs ? ARC_GROUPS : MACRO_GROUPS;
      const gW = isArcs ? ARC_GROUP_W : MACRO_GROUP_W;
      const nH = isArcs ? ARC_NODE_H : MACRO_NODE_H;
      const nGap = isArcs ? ARC_NODE_GAP : MACRO_NODE_GAP;

      for (const grp of groups) {
        if (this.mode === 'watch' && grp.kind === 'read') continue;
        grp.nodes.forEach((nid, i) => {
          const x = grp.x + 9;
          const y = grp.y + GROUP_PAD_TOP + i * (nH + nGap);
          const w = gW - 18;
          this._nodeRects[nid] = {
            x, y, w, h: nH,
            cx: x + w / 2,
            cy: y + nH / 2,
            left: x,
            right: x + w,
            top: y,
            bottom: y + nH,
            groupX: grp.x,
            groupRight: grp.x + gW,
            color: grp.color
          };
        });
      }
    },

    buildOrthogonalPath(edge) {
      const a = this._nodeRects[edge.from];
      const b = this._nodeRects[edge.to];
      if (!a || !b) return null;

      let pts = [];
      let arrow = null;

      if (edge.vertical) {
        const x = a.cx;
        const y1 = a.bottom;
        const y2 = b.top - 5;
        pts = [[x, y1], [x, y2]];
        arrow = `${x},${b.top} ${x - 4.2},${b.top - 6.8} ${x + 4.2},${b.top - 6.8}`;
      } else if (edge.loopLeft) {
        const off = typeof edge.loopLeft === 'number' ? edge.loopLeft : 18;
        const xOut = Math.min(a.groupX, b.groupX) - off;
        pts = [[a.left, a.cy], [xOut, a.cy], [xOut, b.cy], [b.left - 5, b.cy]];
        arrow = `${b.left},${b.cy} ${b.left - 6.8},${b.cy - 4.2} ${b.left - 6.8},${b.cy + 4.2}`;
      } else if (edge.loopRight) {
        const off = typeof edge.loopRight === 'number' ? edge.loopRight : 20;
        const xOut = Math.max(a.groupRight, b.groupRight) + off;
        pts = [[a.right, a.cy], [xOut, a.cy], [xOut, b.cy], [b.right + 5, b.cy]];
        arrow = `${b.right},${b.cy} ${b.right + 6.8},${b.cy - 4.2} ${b.right + 6.8},${b.cy + 4.2}`;
      } else if (edge.detourY !== undefined) {
        const x1 = a.right + 16;
        const x2 = b.left - 16;
        pts = [[a.right, a.cy], [x1, a.cy], [x1, edge.detourY], [x2, edge.detourY], [x2, b.cy], [b.left - 5, b.cy]];
        arrow = `${b.left},${b.cy} ${b.left - 6.8},${b.cy - 4.2} ${b.left - 6.8},${b.cy + 4.2}`;
      } else {
        const midX = a.right + (b.left - a.right) * (edge.midRatio || 0.5);
        pts = [[a.right, a.cy], [midX, a.cy], [midX, b.cy], [b.left - 5, b.cy]];
        arrow = `${b.left},${b.cy} ${b.left - 6.8},${b.cy - 4.2} ${b.left - 6.8},${b.cy + 4.2}`;
      }

      const r = 8;
      let d = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length - 1; i++) {
        const p0 = pts[i - 1], p1 = pts[i], p2 = pts[i + 1];
        const dx1 = p1[0] - p0[0], dy1 = p1[1] - p0[1];
        const dx2 = p2[0] - p1[0], dy2 = p2[1] - p1[1];
        const len1 = Math.hypot(dx1, dy1), len2 = Math.hypot(dx2, dy2);
        const cr = Math.min(r, len1 / 2, len2 / 2);
        if (cr < 1) {
          d += ` L ${p1[0]} ${p1[1]}`;
        } else {
          const sx = p1[0] - (dx1 / len1) * cr;
          const sy = p1[1] - (dy1 / len1) * cr;
          const ex = p1[0] + (dx2 / len2) * cr;
          const ey = p1[1] + (dy2 / len2) * cr;
          d += ` L ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${p1[0]} ${p1[1]} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
        }
      }
      const last = pts[pts.length - 1];
      d += ` L ${last[0]} ${last[1]}`;
      return { d, arrow };
    },

    renderHTML() {
      const { Store, GROUP_MAP, esc, nice, formatDuration, ICONS } = DCAU;
      this.computeLayout();

      const isArcs = this.mode === 'arcs';
      const dims = this.getCanvasDims();
      const groups = isArcs ? ARC_GROUPS : MACRO_GROUPS;
      const edges = isArcs ? ARC_EDGES : MACRO_EDGES;
      const gW = isArcs ? ARC_GROUP_W : MACRO_GROUP_W;
      const threadFilterOn = isArcs && this.activeThread !== 'all';
      const activeThreadObj = THREAD_MAP.get(this.activeThread);

      const nw = Store.nextWatch();
      const epDone = Store.done.has('epilogue-1');
      const currentWatchGroupId = nw ? nw.groupId : (!epDone ? 'epilogue' : null);
      const currentWatchItemId = nw ? nw.id : (!epDone ? 'epilogue-1' : null);

      // Build SVG orthogonal wires
      const visibleEdges = edges.filter(e => this._nodeRects[e.from] && this._nodeRects[e.to]);
      const wiresHTML = visibleEdges.map((edge, idx) => {
        const geom = this.buildOrthogonalPath(edge);
        if (!geom) return '';

        let isDone = false;
        if (isArcs) {
          const p = this.getArcProgress(edge.from);
          isDone = p.total > 0 && p.done === p.total;
        } else {
          const fromG = GROUP_MAP.get(edge.from);
          isDone = fromG && Store.groupDoneCount(fromG) === fromG.items.length;
        }

        const threadLit = threadFilterOn && edge.thread === this.activeThread;
        const cls = `tree-edge ${edge.kind === 'read' ? 'is-comic-edge' : ''} ${isDone ? 'is-done' : ''} ${threadLit ? 'is-thread-lit' : ''}`;
        return `<g data-edge-idx="${idx}" data-from="${edge.from}" data-to="${edge.to}" style="--edge-c:${edge.color}">
          <path class="${cls}" d="${geom.d}"/>
          ${geom.arrow ? `<polygon class="tree-arrow ${threadLit ? 'is-thread-lit' : ''}" points="${geom.arrow}"/>` : ''}
        </g>`;
      }).join('');

      // Build color-coded column containers & nodes
      const groupsHTML = groups
        .filter(grp => this.mode !== 'watch' || grp.kind !== 'read')
        .map(grp => {
          let gDone = 0, gTot = 0;

          const nodesHTML = grp.nodes.map(nid => {
            if (isArcs) {
              const arc = ARC_NODES[nid];
              if (!arc) return '';
              const prog = this.getArcProgress(nid);
              gDone += prog.done;
              gTot += prog.total;
              const pct = prog.total ? Math.round((prog.done / prog.total) * 100) : 0;
              const isDone = prog.done === prog.total;
              const isCurrent = Boolean(currentWatchItemId && arc.items.includes(currentWatchItemId));
              const isSelected = nid === this.selectedId;
              const threadLit = threadFilterOn && arc.threads.includes(this.activeThread);
              const hasFav = arc.items.some(id => Store.favorites.has(id));
              const ico = isDone ? ICONS.check : (grp.kind === 'read' ? ICONS.book : ICONS.play);
              const tcStyle = threadLit && activeThreadObj ? `--tc:${activeThreadObj.color};` : '';

              return `<button type="button" class="tree-node ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''} ${isSelected ? 'is-selected' : ''} ${threadLit ? 'is-thread-lit' : ''}" data-tree-node="${nid}" style="--gc:${grp.color};${tcStyle}" title="${esc(arc.title)} — ${esc(arc.blurb)}">
                <span class="tree-node-ico">${ico}</span>
                <span class="tree-node-body">
                  <span class="tree-node-title">${esc(arc.title)}</span>
                  <span class="tree-node-sub">${prog.done}/${prog.total} · ${formatDuration(prog.mins)}</span>
                </span>
                ${(arc.star || hasFav) ? `<span class="tree-node-star" title="${hasFav ? 'Favorited' : 'Key DCAU milestone'}">★</span>` : ''}
                <span class="tree-node-bar"><span style="width:${pct}%"></span></span>
              </button>`;
            }

            // Macro collection node
            const g = GROUP_MAP.get(nid);
            if (!g) return '';
            const d = Store.groupDoneCount(g);
            const len = g.items.length;
            gDone += d;
            gTot += len;
            const pct = len ? Math.round((d / len) * 100) : 0;
            const isDone = d === len;
            const isCurrent = g.id === currentWatchGroupId;
            const isSelected = g.id === this.selectedId;
            const isLandmark = MACRO_LANDMARKS.has(g.id);
            const hasFav = g.items.some(i => Store.favorites.has(i.id));
            const ico = isDone ? ICONS.check : (g.kind === 'read' ? ICONS.book : ICONS.play);

            return `<button type="button" class="tree-node is-macro ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''} ${isSelected ? 'is-selected' : ''}" data-tree-node="${g.id}" style="--gc:${grp.color}" title="${esc(g.title)} (${d}/${len})">
              <span class="tree-node-ico">${ico}</span>
              <span class="tree-node-body">
                <span class="tree-node-title">${nice(g.title)}</span>
                <span class="tree-node-sub">${d}/${len} · ${g.mediaBadge} · ${formatDuration(len * g.minutesPerItem)}</span>
              </span>
              ${(isLandmark || hasFav) ? `<span class="tree-node-star">★</span>` : ''}
              <span class="tree-node-bar"><span style="width:${pct}%"></span></span>
            </button>`;
          }).join('');

          return `<div class="tree-group ${grp.kind === 'read' ? 'is-comic-group' : ''}" style="left:${grp.x}px;top:${grp.y}px;width:${gW}px;--gc:${grp.color}">
            <div class="tree-group-head">
              <span class="tree-group-title">${esc(grp.title)}</span>
              <span class="tree-group-meta">${gDone}/${gTot}</span>
            </div>
            ${nodesHTML}
          </div>`;
        }).join('');

      const threadBarHTML = isArcs ? `
        <div class="tree-thread-bar" role="group" aria-label="Highlight storyline thread">
          <span class="thread-bar-label">Story Threads:</span>
          ${THREADS.map(t => `<button type="button" class="thread-pill ${this.activeThread === t.id ? 'active' : ''}" data-tree-thread="${t.id}" style="--tc:${t.color}"><i></i><span>${esc(t.label)}</span></button>`).join('')}
        </div>` : '';

      return `
        <section class="tree-section ${this.fullscreen ? 'is-fullscreen' : ''}" id="dcauTreeSection" aria-label="Interactive DCAU Viewing and Reading Tree">
          <div class="tree-header">
            <div class="tree-header-left">
              <span class="lab">Interactive Story Graph</span>
              <h2>DCAU Viewing &amp; Reading Tree</h2>
            </div>
            <div class="tree-controls">
              <div class="seg" role="group" aria-label="Tree granularity">
                <button type="button" class="${this.mode === 'arcs' ? 'selected' : ''}" data-tree-mode="arcs">Story Arcs (${Object.keys(ARC_NODES).length})</button>
                <button type="button" class="${this.mode === 'full' ? 'selected' : ''}" data-tree-mode="full">All Series (25)</button>
                <button type="button" class="${this.mode === 'watch' ? 'selected' : ''}" data-tree-mode="watch">Watch Only (18)</button>
              </div>
              <button type="button" class="${this.focusUnfinished ? 'primary' : ''}" data-tree-action="unfinished">Unfinished Only</button>
              <button type="button" data-tree-action="focus-next">Focus Next Up</button>
              <button type="button" data-tree-action="fullscreen">${this.fullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</button>
            </div>
          </div>

          ${threadBarHTML}

          <div class="tree-viewport" id="treeViewport">
            <div class="tree-hud-top">
              <div class="tree-legend-pill">
                <span class="legend-item"><span class="legend-line"></span>Story Continuity</span>
                <span class="legend-item"><span class="legend-line dashed"></span>Comic Tie-In</span>
                <span class="legend-item"><span class="legend-dot" style="background:var(--ok)"></span>Done</span>
                <span class="legend-item" style="color:var(--muted-dim)">Drag to pan · Scroll to zoom</span>
              </div>
            </div>

            <div class="tree-zoom-hud">
              <button type="button" data-tree-zoom="out" aria-label="Zoom out">−</button>
              <span class="tree-zoom-pct" id="treeZoomPct">${Math.round(this.scale * 100)}%</span>
              <button type="button" data-tree-zoom="in" aria-label="Zoom in">+</button>
              <button type="button" data-tree-zoom="fit" title="Fit entire tree to view">Fit</button>
            </div>

            <div class="tree-stage ${this.focusUnfinished ? 'focus-unfinished' : ''} ${threadFilterOn ? 'has-filter' : ''}" id="treeStage" style="width:${dims.w}px;height:${dims.h}px">
              <svg class="tree-wires" width="${dims.w}" height="${dims.h}" viewBox="0 0 ${dims.w} ${dims.h}" aria-hidden="true">
                ${wiresHTML}
              </svg>
              ${groupsHTML}
            </div>

            ${this.renderInspectorHTML()}
          </div>
        </section>`;
    },

    renderInspectorHTML() {
      const { Store, GROUP_MAP, ITEM_MAP, esc, nice, itemCover, formatDuration, ICONS } = DCAU;
      if (!this.selectedId) return '';

      // Story Arc Inspector
      if (this.mode === 'arcs' && ARC_NODES[this.selectedId]) {
        const arc = ARC_NODES[this.selectedId];
        const firstItem = ITEM_MAP.get(arc.items[0]);
        if (!firstItem) return '';
        const prog = this.getArcProgress(this.selectedId);
        const allDone = prog.done === prog.total;
        const threadTags = arc.threads
          .map(tid => THREAD_MAP.get(tid))
          .filter(Boolean)
          .map(t => `<span class="pill-chip" style="color:${t.color};border-color:color-mix(in oklab,${t.color} 40%,var(--line))">${esc(t.label)}</span>`)
          .join('');

        return `<div class="tree-inspector" id="treeInspector">
          <div class="tree-insp-left">
            <div class="tree-insp-cover"><img src="${esc(itemCover(firstItem))}" alt="${esc(arc.title)}" onerror="this.src='${esc(firstItem.group.cover)}'"></div>
            <div class="tree-insp-info">
              <div class="tree-insp-head">
                <strong>${esc(arc.title)}</strong>
                ${threadTags}
              </div>
              <span class="tree-insp-blurb">${esc(arc.blurb)}</span>
              <small>${nice(firstItem.group.title)} · ${prog.done}/${prog.total} complete · ${formatDuration(prog.mins)}</small>
            </div>
          </div>
          <div class="tree-insp-actions">
            <button type="button" class="${allDone ? '' : 'primary'}" data-tree-toggle-arc="${this.selectedId}">${ICONS.check}<span>${allDone ? 'Uncheck arc' : (prog.total > 1 ? `Mark all ${prog.total} complete` : 'Mark complete')}</span></button>
            <button type="button" data-inspect="${firstItem.id}">${ICONS.edit}<span>Rate &amp; Notes</span></button>
            <button type="button" data-jump-group="${firstItem.groupId}">Open ${firstItem.kind === 'watch' ? 'Series' : 'Comics'} ${ICONS.arrowRight}</button>
            <button type="button" data-tree-action="close-insp" aria-label="Close inspector">${ICONS.close}</button>
          </div>
        </div>`;
      }

      // Macro Collection Inspector
      const g = GROUP_MAP.get(this.selectedId);
      if (!g) return '';
      const d = Store.groupDoneCount(g);
      const len = g.items.length;
      const isSingle = len === 1;
      const singleId = isSingle ? g.items[0].id : null;
      const singleDone = isSingle && Store.done.has(singleId);

      return `<div class="tree-inspector" id="treeInspector">
        <div class="tree-insp-left">
          <div class="tree-insp-cover"><img src="${esc(g.cover)}" alt="${esc(g.title)}"></div>
          <div class="tree-insp-info">
            <strong>${nice(g.title)}</strong>
            <small>${nice(g.sub)} · ${d} of ${len} complete · ${formatDuration((len - d) * g.minutesPerItem)} remaining</small>
          </div>
        </div>
        <div class="tree-insp-actions">
          ${isSingle
            ? `<button type="button" class="${singleDone ? '' : 'primary'}" data-complete="${singleId}">${ICONS.check}<span>${singleDone ? 'Uncheck' : 'Mark complete'}</span></button>
               <button type="button" data-inspect="${singleId}">${ICONS.edit}<span>Rate &amp; Notes</span></button>`
            : `<button type="button" class="primary" data-next="${g.id}" ${d === len ? 'disabled' : ''}>${ICONS.check}<span>Mark next ${g.kind === 'watch' ? 'watched' : 'read'}</span></button>`}
          <button type="button" data-jump-group="${g.id}">Open ${g.kind === 'watch' ? 'Series' : 'Comic Covers'} ${ICONS.arrowRight}</button>
          <button type="button" data-tree-action="close-insp" aria-label="Close inspector">${ICONS.close}</button>
        </div>
      </div>`;
    },

    toggleArc(arcId) {
      const arc = ARC_NODES[arcId];
      if (!arc) return null;
      const prog = this.getArcProgress(arcId);
      const makeDone = prog.done !== prog.total;
      const label = `${makeDone ? 'Completed' : 'Unchecked'} "${arc.title}"`;
      DCAU.Store.setItemsDone(arc.items, makeDone, label);
      return label;
    },

    applyTransform() {
      const stage = DCAU.$('treeStage');
      const pct = DCAU.$('treeZoomPct');
      if (stage) {
        stage.style.transform = `translate(${this.tx.toFixed(1)}px, ${this.ty.toFixed(1)}px) scale(${this.scale.toFixed(3)})`;
      }
      if (pct) pct.textContent = `${Math.round(this.scale * 100)}%`;
    },

    fitToViewport() {
      const vp = DCAU.$('treeViewport');
      if (!vp) return;
      const rect = vp.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dims = this.getCanvasDims();
      const pad = 26;
      const s = Math.min((rect.width - pad * 2) / dims.w, (rect.height - pad * 2) / dims.h, 1.02);
      this.scale = Math.max(0.28, Math.min(1.4, s));
      this.tx = (rect.width - dims.w * this.scale) / 2;
      this.ty = Math.max(46, (rect.height - dims.h * this.scale) / 2);
      this.applyTransform();
    },

    focusNextUp() {
      const { Store } = DCAU;
      const nw = Store.nextWatch();
      let targetId = null;

      if (this.mode === 'arcs') {
        if (nw) {
          targetId = Object.keys(ARC_NODES).find(k => ARC_NODES[k].items.includes(nw.id));
        }
        if (!targetId) {
          targetId = Object.keys(ARC_NODES).find(k => {
            const p = this.getArcProgress(k);
            return p.done < p.total;
          }) || 'arc-epilogue';
        }
      } else {
        targetId = nw ? nw.groupId : 'epilogue';
      }
      if (targetId) this.focusNode(targetId);
    },

    focusNode(nodeId) {
      const vp = DCAU.$('treeViewport');
      const r = this._nodeRects[nodeId];
      if (!vp || !r) return;
      const rect = vp.getBoundingClientRect();
      this.scale = Math.max(0.85, Math.min(1.15, this.scale));
      this.tx = rect.width / 2 - r.cx * this.scale;
      this.ty = rect.height / 2 - r.cy * this.scale;
      this.selectedId = nodeId;
      this.applyTransform();
      DCAU.renderTimelineView();
    },

    highlightConnected(nodeId) {
      const stage = DCAU.$('treeStage');
      if (!stage) return;
      if (!nodeId) {
        stage.classList.remove('has-hover');
        stage.querySelectorAll('.is-lit').forEach(el => el.classList.remove('is-lit'));
        return;
      }
      stage.classList.add('has-hover');
      const relatedNodes = new Set([nodeId]);
      stage.querySelectorAll('g[data-from]').forEach(g => {
        const match = g.dataset.from === nodeId || g.dataset.to === nodeId;
        if (match) {
          relatedNodes.add(g.dataset.from);
          relatedNodes.add(g.dataset.to);
        }
        g.querySelectorAll('.tree-edge, .tree-arrow').forEach(el => el.classList.toggle('is-lit', match));
      });
      stage.querySelectorAll('[data-tree-node]').forEach(btn => {
        btn.classList.toggle('is-lit', relatedNodes.has(btn.dataset.treeNode));
      });
    },

    mountInteractions() {
      const vp = DCAU.$('treeViewport');
      const stage = DCAU.$('treeStage');
      if (!vp || !stage) return;

      if (!this._initializedView) {
        this._initializedView = true;
        this.fitToViewport();
      } else {
        this.applyTransform();
      }

      let dragging = false;
      let startX = 0, startY = 0, origTx = 0, origTy = 0;

      vp.addEventListener('pointerdown', e => {
        if (e.target.closest('button, .tree-inspector, .tree-zoom-hud, .tree-hud-top')) return;
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        origTx = this.tx;
        origTy = this.ty;
        vp.classList.add('is-panning');
        vp.setPointerCapture(e.pointerId);
      });

      vp.addEventListener('pointermove', e => {
        if (!dragging) return;
        this.tx = origTx + (e.clientX - startX);
        this.ty = origTy + (e.clientY - startY);
        this.applyTransform();
      });

      const endDrag = () => {
        dragging = false;
        vp.classList.remove('is-panning');
      };
      vp.addEventListener('pointerup', endDrag);
      vp.addEventListener('pointercancel', endDrag);

      vp.addEventListener('wheel', e => {
        e.preventDefault();
        const rect = vp.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const factor = e.deltaY < 0 ? 1.1 : 0.91;
        const nextScale = Math.max(0.28, Math.min(1.65, this.scale * factor));
        const ratio = nextScale / this.scale;
        this.tx = mx - (mx - this.tx) * ratio;
        this.ty = my - (my - this.ty) * ratio;
        this.scale = nextScale;
        this.applyTransform();
      }, { passive: false });

      stage.addEventListener('mouseover', e => {
        const node = e.target.closest('[data-tree-node]');
        if (node) this.highlightConnected(node.dataset.treeNode);
      });
      stage.addEventListener('mouseout', e => {
        if (!e.relatedTarget || !e.relatedTarget.closest('[data-tree-node]')) {
          this.highlightConnected(null);
        }
      });

      stage.addEventListener('dblclick', e => {
        const node = e.target.closest('[data-tree-node]');
        if (!node) return;
        const id = node.dataset.treeNode;
        if (this.mode === 'arcs' && ARC_NODES[id]) {
          DCAU.openDrawer(ARC_NODES[id].items[0]);
        } else {
          DCAU.App.jumpToGroup(id);
        }
      });
    },

    zoomStep(dir) {
      const vp = DCAU.$('treeViewport');
      if (!vp) return;
      if (dir === 'fit') { this.fitToViewport(); return; }
      const rect = vp.getBoundingClientRect();
      const cx = rect.width / 2, cy = rect.height / 2;
      const factor = dir === 'in' ? 1.18 : 0.84;
      const next = Math.max(0.28, Math.min(1.65, this.scale * factor));
      const ratio = next / this.scale;
      this.tx = cx - (cx - this.tx) * ratio;
      this.ty = cy - (cy - this.ty) * ratio;
      this.scale = next;
      this.applyTransform();
    }
  };

  DCAU.ReadingTree = ReadingTree;
  DCAU.ARC_NODES = ARC_NODES;
})(window);
