/* Interactive HBDB++ DCAU Story Arcs, 10 Character Threads, Annotated Continuity Wires, Minimap & Spoiler Shield */
(function (global) {
  'use strict';
  const DCAU = (global.DCAU = global.DCAU || {});

  /* ==================== 1. CHARACTER & STORYLINE THREADS (10) ==================== */
  const THREADS = [
    { id: 'all',      label: 'All Threads',           color: '#f5f2eb' },
    { id: 'freeze',   label: 'Mr. Freeze',            color: '#63d2ff' },
    { id: 'darkseid', label: 'Darkseid & Brainiac',   color: '#f0b44c' },
    { id: 'cadmus',   label: 'Project Cadmus',        color: '#8b80ff' },
    { id: 'joker',    label: 'Joker & Harley',        color: '#ff5d8f' },
    { id: 'batfam',   label: 'Bat-Family & Beyond',   color: '#ef6356' },
    { id: 'hawkgirl', label: 'Hawkgirl & Thanagar',   color: '#fb923c' },
    { id: 'luthor',   label: 'Lex Luthor',            color: '#38bdf8' },
    { id: 'lords',    label: 'Justice Lords',         color: '#c084fc' },
    { id: 'rogues',   label: 'Clayface & Two-Face',   color: '#f59e0b' },
    { id: 'ras',      label: "Ra's al Ghul",          color: '#4ade80' }
  ];
  const THREAD_MAP = new Map(THREADS.map(t => [t.id, t]));

  /* ==================== 2. STORY ARCS GRAPH (58 ARCS, HBDB++ GRANULARITY) ==================== */
  const ARC_CANVAS_W = 1950;
  const ARC_CANVAS_H = 1010;
  const ARC_GROUP_W = 264;
  const ARC_NODE_H = 48;
  const ARC_NODE_GAP = 6;
  const GROUP_PAD_TOP = 32;

  const ARC_NODES = {
    // Column 1: BTAS + Gotham Comics (13 watch + 2 comic)
    'arc-first':        { title: "The Dark Knight's First Night", items: ['first-1'], threads: ['batfam'], blurb: 'The 1991 test pilot that birthed the Dark Deco aesthetic of the DCAU.' },
    'arc-twoface':      { title: 'Two-Face (Parts 1–2)', items: ['btas1-10', 'btas1-11'], threads: ['batfam', 'rogues'], star: true, blurb: 'Harvey Dent’s tragic fall sets the psychological standard for Gotham’s rogues.' },
    'arc-heart':        { title: 'Heart of Ice', items: ['btas1-14'], threads: ['freeze'], star: true, blurb: 'Victor Fries’ Emmy-winning origin begins a 4-show, 1-film tragedy.' },
    'arc-clay':         { title: 'Feat of Clay (Parts 1–2)', items: ['btas1-20', 'btas1-21'], threads: ['rogues'], star: true, blurb: 'Matt Hagen’s transformation into Clayface — revisited in Mudslide and Growing Pains.' },
    'arc-jokerfavor':   { title: "Joker's Favor", items: ['btas1-22'], threads: ['joker'], blurb: 'Harley Quinn makes her very first appearance in DC history.' },
    'arc-phantasm':     { title: 'Mask of the Phantasm', items: ['mask-1'], threads: ['batfam', 'joker'], star: true, spoiler: true, blurb: 'Bruce Wayne’s vow, his lost love Andrea Beaumont, and the Joker’s pre-acid past.' },
    'arc-robin':        { title: "Robin's Reckoning (1–2)", items: ['btas2-1', 'btas2-2'], threads: ['batfam'], star: true, blurb: 'Dick Grayson’s origin and the first fracture in his partnership with Bruce.' },
    'arc-mudslide':     { title: 'Mudslide', items: ['btas2-21'], threads: ['rogues'], blurb: 'A deteriorating Clayface fights for stability with Dr. Stella Bates.' },
    'arc-harleyivy':    { title: 'Harley and Ivy', items: ['btas2-25'], threads: ['joker'], blurb: 'Harley breaks away from the Joker and forms her iconic alliance with Poison Ivy.' },
    'arc-batgirl':      { title: 'Shadow of the Bat (1–2)', items: ['btas2-26', 'btas2-27'], threads: ['batfam'], blurb: 'Barbara Gordon steps into the cowl as Batgirl for the first time.' },
    'arc-demon':        { title: "The Demon's Quest (1–2)", items: ['btas2-29', 'btas2-30'], threads: ['ras'], star: true, blurb: 'Ra’s al Ghul tests “Detective” Bruce Wayne as heir to the League of Assassins.' },
    'arc-secondchance': { title: 'Second Chance', items: ['btas2-49'], threads: ['rogues'], blurb: 'On the eve of restorative surgery, Harvey Dent is abducted by his own darker half.' },
    'arc-deepfreeze':   { title: 'Deep Freeze', items: ['btas2-53'], threads: ['freeze'], blurb: 'Grant Walker offers Freeze a frozen utopia — leading directly into SubZero.' },

    'arc-ba-madlove':   { title: 'Mad Love #1 (Comic)', items: ['ba-40'], threads: ['joker'], star: true, blurb: 'Dini & Timm’s Eisner-winning origin of Harley Quinn (later adapted in TNBA).' },
    'arc-bra-lost':     { title: 'The Lost Years #1–5', items: ['bra-28', 'bra-29', 'bra-30', 'bra-31', 'bra-32'], threads: ['batfam'], blurb: 'Bridges BTAS and TNBA: Dick Grayson becomes Nightwing and Tim Drake enters Gotham.' },

    // Column 2: SubZero & TNBA + Comics (7 watch + 2 comic)
    'arc-subzero':      { title: 'Batman & Mr. Freeze: SubZero', items: ['subzero-1'], threads: ['freeze', 'batfam'], blurb: 'Victor saves Nora at the cost of his own body — setting up Cold Comfort.' },
    'arc-coldcomfort':  { title: 'Cold Comfort', items: ['tnba-3'], threads: ['freeze'], spoiler: true, blurb: 'Reduced to a living head on robotic legs, Freeze turns nihilistic toward Gotham.' },
    'arc-growingpains': { title: 'Growing Pains', items: ['tnba-8'], threads: ['batfam', 'rogues'], spoiler: true, blurb: 'Tim Drake’s heartbreaking clash with Clayface’s splintered fragment Annie.' },
    'arc-overtheedge':  { title: 'Over the Edge', items: ['tnba-12'], threads: ['batfam'], star: true, spoiler: true, blurb: 'Batgirl’s nightmare of Gordon learning Bruce’s secret — one of the darkest DCAU hours.' },
    'arc-oldwounds':    { title: 'Old Wounds', items: ['tnba-17'], threads: ['batfam'], spoiler: true, blurb: 'Nightwing reveals the exact night he walked away from Bruce Wayne.' },
    'arc-madlove-ep':   { title: 'Mad Love (Episode)', items: ['tnba-21'], threads: ['joker'], star: true, blurb: 'Harley tries to eliminate Batman herself to win back the Joker’s affection.' },
    'arc-judgment':     { title: 'Judgment Day', items: ['tnba-24'], threads: ['rogues'], spoiler: true, blurb: 'A third splinter personality — The Judge — emerges inside Harvey Dent’s fractured mind.' },

    'arc-bra-subzero':  { title: 'Sub-Zero #1 (Comic)', items: ['bra-33'], threads: ['freeze'], blurb: 'Official comic companion tying Freeze’s BTAS and TNBA chapters together.' },
    'arc-ga-lam':       { title: 'Harley & Ivy: Love on the Lam', items: ['ga-47'], threads: ['joker'], blurb: 'Fan-favorite Gotham Adventures caper continuing Harley & Ivy’s partnership.' },

    // Column 3: Superman TAS (9 watch)
    'arc-krypton':      { title: 'Last Son of Krypton (1–3)', items: ['stas1-1', 'stas1-2', 'stas1-3'], threads: ['darkseid', 'luthor'], star: true, blurb: 'Krypton’s AI Brainiac betrays Jor-El, launching Kal-El toward Earth and Lex Luthor’s Metropolis.' },
    'arc-stolen':       { title: 'Stolen Memories', items: ['stas1-8'], threads: ['darkseid'], blurb: 'Brainiac arrives on Earth and clashes with Superman for the first time.' },
    'arc-tools':        { title: 'Tools of the Trade', items: ['stas1-12'], threads: ['darkseid'], blurb: 'Intergang’s Apokoliptian weapons introduce Darkseid from the shadows.' },
    'arc-ghost':        { title: 'Ghost in the Machine', items: ['stas1-27'], threads: ['darkseid', 'luthor'], blurb: 'Brainiac hijacks LexCorp — planting the seeds of his future Luthor merger.' },
    'arc-wf':           { title: "World's Finest (Parts 1–3)", items: ['stas1-29', 'stas1-30', 'stas1-31'], threads: ['joker', 'batfam', 'luthor'], star: true, blurb: 'Batman and Superman meet for the first time as Joker allies with Lex Luthor.' },
    'arc-apokolips':    { title: 'Apokolips… Now! (1–2)', items: ['stas1-38', 'stas1-39'], threads: ['darkseid'], star: true, spoiler: true, blurb: 'Darkseid invades Metropolis and murders Dan Turpin — changing the DCAU forever.' },
    'arc-knighttime':   { title: 'Knight Time', items: ['stas2-2'], threads: ['darkseid', 'batfam'], blurb: 'Superman wears the Batsuit to stop Brainiac from abducting Bruce Wayne.' },
    'arc-demonreborn':  { title: 'The Demon Reborn', items: ['stas2-11'], threads: ['ras'], blurb: 'A dying Ra’s al Ghul targets Superman’s vitality in a Batman/Superman team-up.' },
    'arc-legacy':       { title: 'Legacy (Parts 1–2)', items: ['stas2-12', 'stas2-13'], threads: ['darkseid', 'cadmus'], star: true, spoiler: true, blurb: 'Darkseid brainwashes Superman to attack Earth — shattering humanity’s trust and sparking Cadmus.' },

    // Column 4: Justice League (7 watch)
    'arc-origins':      { title: 'Secret Origins (1–3)', items: ['jl-1', 'jl-2', 'jl-3'], threads: ['batfam', 'cadmus'], star: true, blurb: 'Seven heroes unite to repel the Imperium and found the Justice League.' },
    'arc-injustice':    { title: 'Injustice for All (1–2)', items: ['jl-18', 'jl-19'], threads: ['luthor', 'joker'], blurb: 'Kryptonite poisoning forces Lex Luthor out of the boardroom and into full supervillainy.' },
    'arc-twilight':     { title: 'Twilight (Parts 1–2)', items: ['jl-27', 'jl-28'], threads: ['darkseid'], star: true, spoiler: true, blurb: 'Darkseid betrays Brainiac and Superman pushes to the brink on Asteroid Brainiac.' },
    'arc-betterworld':  { title: 'A Better World (1–2)', items: ['jl-37', 'jl-38'], threads: ['cadmus', 'luthor', 'lords'], star: true, spoiler: true, blurb: 'The authoritarian Justice Lords terrify Amanda Waller into launching Project Cadmus.' },
    'arc-terror':       { title: 'The Terror Beyond (1–2)', items: ['jl-41', 'jl-42'], threads: ['hawkgirl'], blurb: 'Hawkgirl’s fierce bond with Solomon Grundy tests her warrior beliefs before Starcrossed.' },
    'arc-wildcards':    { title: 'Wild Cards (Parts 1–2)', items: ['jl-47', 'jl-48'], threads: ['joker'], blurb: 'Joker & Harley hijack Las Vegas with Ace and the Royal Flush Gang.' },
    'arc-starcrossed':  { title: 'Starcrossed (1–3)', items: ['jl-50', 'jl-51', 'jl-52'], threads: ['cadmus', 'hawkgirl'], star: true, spoiler: true, blurb: 'The Thanagarian invasion shatters Hawkgirl’s place on Earth and accelerates Project Cadmus.' },

    // Column 5: Justice League Unlimited (13 watch)
    'arc-init':         { title: 'Initiation', items: ['jlu1-1'], threads: ['cadmus'], blurb: 'The League expands into a global Watchtower force — alarming world governments.' },
    'arc-symmetry':     { title: 'Fearful Symmetry', items: ['jlu1-6'], threads: ['cadmus'], blurb: 'Supergirl’s clone Galatea reveals Project Cadmus’ hidden metahuman program.' },
    'arc-darkheart':    { title: 'Dark Heart', items: ['jlu1-10'], threads: ['cadmus'], spoiler: true, blurb: 'The League fires the Watchtower fusion cannon at Earth for the first time — and General Eiling confiscates the alien Dark Heart nanotech for Project Cadmus.' },
    'arc-wakethedead':  { title: 'Wake the Dead', items: ['jlu1-11'], threads: ['hawkgirl'], spoiler: true, blurb: 'A resurrected Grundy forces Shayera Hol out of exile and back onto the League.' },
    'arc-oncefuture':   { title: 'Once & Future Thing (1–2)', items: ['jlu1-12', 'jlu1-13'], threads: ['batfam'], blurb: 'Time-travel crossover bridging the Justice League directly into Neo-Gotham.' },
    'arc-doomsday':     { title: 'The Doomsday Sanction', items: ['jlu1-16'], threads: ['cadmus', 'lords'], spoiler: true, blurb: 'Batman confronts Amanda Waller — revealing she knows his secret identity and the Justice Lords.' },
    'arc-taskforcex':   { title: 'Task Force X', items: ['jlu1-17'], threads: ['cadmus'], blurb: 'Waller sends Deadshot’s Suicide Squad to raid the Watchtower itself.' },
    'arc-huntersmoon':  { title: "Hunter's Moon", items: ['jlu1-21'], threads: ['hawkgirl'], blurb: 'Thanagarian survivors ambush Shayera and Vixen on a dark moon — forcing old loyalties to collide.' },
    'arc-question':     { title: 'Question Authority', items: ['jlu1-22'], threads: ['cadmus', 'luthor', 'lords'], star: true, spoiler: true, blurb: 'The Question uncovers the Justice Lords tape and Lex Luthor’s conspiracy.' },
    'arc-flashpoint':   { title: 'Flashpoint → Panic in the Sky', items: ['jlu1-23', 'jlu1-24'], threads: ['cadmus', 'luthor', 'lords'], star: true, spoiler: true, blurb: 'Luthor hijacks the Watchtower fusion cannon, triggering all-out war with Cadmus.' },
    'arc-divided':      { title: 'Divided We Fall', items: ['jlu1-25'], threads: ['cadmus', 'darkseid', 'luthor', 'lords'], star: true, spoiler: true, blurb: 'Brainiac emerges from inside Lex Luthor; Wally West taps the Speed Force to end the Cadmus arc.' },
    'arc-ancient':      { title: 'Ancient History', items: ['jlu2-11'], threads: ['hawkgirl'], spoiler: true, blurb: 'Hawkman reveals Carter and Shayera’s ancient Egyptian past — reshaping her bond with John Stewart.' },
    'arc-destroyer':    { title: 'Alive! → Destroyer', items: ['jlu2-12', 'jlu2-13'], threads: ['darkseid', 'luthor'], star: true, spoiler: true, blurb: 'Luthor accidentally resurrects Darkseid for the final Apokoliptian showdown.' },

    // Column 6: Batman Beyond + Finale (5 watch + 1 comic + 1 finale)
    'arc-rebirth':      { title: 'Rebirth (Parts 1–2)', items: ['bb1-1', 'bb1-2'], threads: ['batfam'], star: true, blurb: 'Decades later, Terry McGinnis claims the Batsuit in Neo-Gotham.' },
    'arc-meltdown':     { title: 'Meltdown', items: ['bb1-5'], threads: ['freeze'], spoiler: true, blurb: 'Victor Fries receives a cloned body — delivering the final, tragic curtain of Mr. Freeze.' },
    'arc-outofpast':    { title: 'Out of the Past', items: ['bb2-11'], threads: ['ras'], spoiler: true, blurb: 'Ra’s al Ghul returns in Talia’s body for one final encounter with an aging Bruce Wayne.' },
    'arc-thecall':      { title: 'The Call (Parts 1–2)', items: ['bb2-13', 'bb2-14'], threads: ['batfam'], blurb: 'Future Superman recruits Terry McGinnis into Justice League Unlimited.' },
    'arc-rotj':         { title: 'Return of the Joker', items: ['joker-1'], threads: ['joker', 'batfam'], star: true, spoiler: true, blurb: 'The dark secret of Tim Drake and the Joker’s true final night in Gotham.' },
    'arc-rotj-comic':   { title: 'Return of the Joker (Comic)', items: ['jokerc-1'], threads: ['joker'], blurb: 'Single-issue comic adaptation of the Batman Beyond feature film.' },
    'arc-epilogue':     { title: 'Epilogue (JLU Ep. 26)', items: ['epilogue-1'], threads: ['cadmus', 'batfam'], star: true, spoiler: true, blurb: 'Amanda Waller reveals the truth about Terry McGinnis — closing the entire DCAU.' }
  };

  const ARC_GROUPS = [
    { id: 'ag-btas',   title: 'Batman: The Animated Series', color: '#ef6356', kind: 'watch', x: 30,   y: 44,  nodes: ['arc-first','arc-twoface','arc-heart','arc-clay','arc-jokerfavor','arc-phantasm','arc-robin','arc-mudslide','arc-harleyivy','arc-batgirl','arc-demon','arc-secondchance','arc-deepfreeze'] },
    { id: 'ag-btas-c', title: 'Gotham Comic Ties',           color: '#e88c5a', kind: 'read',  x: 30,   y: 806, nodes: ['arc-ba-madlove','arc-bra-lost'] },

    { id: 'ag-tnba',   title: 'SubZero & New Batman Adv.',   color: '#e87d56', kind: 'watch', x: 348,  y: 94,  nodes: ['arc-subzero','arc-coldcomfort','arc-growingpains','arc-overtheedge','arc-oldwounds','arc-madlove-ep','arc-judgment'] },
    { id: 'ag-tnba-c', title: 'TNBA Comic Ties',             color: '#d98a52', kind: 'read',  x: 348,  y: 536, nodes: ['arc-bra-subzero','arc-ga-lam'] },

    { id: 'ag-stas',   title: 'Superman: The Animated Series', color: '#eab95e', kind: 'watch', x: 666, y: 44, nodes: ['arc-krypton','arc-stolen','arc-tools','arc-ghost','arc-wf','arc-apokolips','arc-knighttime','arc-demonreborn','arc-legacy'] },

    { id: 'ag-jl',     title: 'Justice League',              color: '#6cc4f0', kind: 'watch', x: 984,  y: 94,  nodes: ['arc-origins','arc-injustice','arc-twilight','arc-betterworld','arc-terror','arc-wildcards','arc-starcrossed'] },

    { id: 'ag-jlu',    title: 'Justice League Unlimited',    color: '#7c8cf8', kind: 'watch', x: 1302, y: 44,  nodes: ['arc-init','arc-symmetry','arc-darkheart','arc-wakethedead','arc-oncefuture','arc-doomsday','arc-taskforcex','arc-huntersmoon','arc-question','arc-flashpoint','arc-divided','arc-ancient','arc-destroyer'] },

    { id: 'ag-bb',     title: 'Batman Beyond',               color: '#f25d8e', kind: 'watch', x: 1620, y: 94,  nodes: ['arc-rebirth','arc-meltdown','arc-outofpast','arc-thecall','arc-rotj'] },
    { id: 'ag-bb-c',   title: 'Beyond Comic Tie',            color: '#c46df2', kind: 'read',  x: 1620, y: 432, nodes: ['arc-rotj-comic'] },
    { id: 'ag-fin',    title: 'Grand Finale',                color: '#f0be5b', kind: 'watch', x: 1620, y: 562, nodes: ['arc-epilogue'] }
  ];

  const ARC_EDGES = [
    // Mr. Freeze thread (icy cyan)
    { from: 'arc-heart',       to: 'arc-deepfreeze',  thread: 'freeze',   color: '#63d2ff', loopLeft: 14, why: 'After his imprisonment in Heart of Ice, billionaire Grant Walker frees Freeze to build an underwater frozen utopia.' },
    { from: 'arc-deepfreeze',  to: 'arc-subzero',     thread: 'freeze',   color: '#63d2ff', midRatio: 0.34, why: 'Freeze’s escape into the Arctic at the end of Deep Freeze leads straight into his desperate bid to save Nora in SubZero.' },
    { from: 'arc-subzero',     to: 'arc-bra-subzero', thread: 'freeze',   color: '#63d2ff', kind: 'read', loopLeft: 14, why: 'The official Sub-Zero comic bridges Victor’s Arctic exile directly into the TNBA era.' },
    { from: 'arc-subzero',     to: 'arc-coldcomfort', thread: 'freeze',   color: '#63d2ff', vertical: true, spoiler: true, why: 'Saving Nora costs Victor his body—leaving him a bitter disembodied head in Cold Comfort.' },
    { from: 'arc-coldcomfort', to: 'arc-meltdown',    thread: 'freeze',   color: '#63d2ff', detourY: 20, spoiler: true, why: 'Decades after Cold Comfort, Derek Powers clones Freeze a new human body—setting up his final tragic redemption in Neo-Gotham.' },

    // Clayface & Two-Face thread (amber)
    { from: 'arc-twoface',     to: 'arc-secondchance',thread: 'rogues',   color: '#f59e0b', loopLeft: 22, why: 'Harvey Dent’s split psyche sabotages his own chance at surgical recovery in Second Chance.' },
    { from: 'arc-secondchance',to: 'arc-judgment',    thread: 'rogues',   color: '#f59e0b', midRatio: 0.64, spoiler: true, why: 'Years of guilt fracture Harvey’s mind even further—birthing the vigilante Judge persona in Judgment Day.' },
    { from: 'arc-clay',        to: 'arc-mudslide',    thread: 'rogues',   color: '#f59e0b', loopRight: 12, why: 'Matt Hagen’s unstable clay body begins dissolving after Feat of Clay, driving his desperate heist in Mudslide.' },
    { from: 'arc-mudslide',    to: 'arc-growingpains',thread: 'rogues',   color: '#f59e0b', midRatio: 0.42, spoiler: true, why: 'Surviving his apparent dissolution in Mudslide, Clayface splits off a sentient scout named Annie.' },

    // Bat-Family & Beyond thread (crimson)
    { from: 'arc-robin',       to: 'arc-bra-lost',    thread: 'batfam',   color: '#ef6356', kind: 'read', loopLeft: 28, why: 'The tensions planted in Robin’s Reckoning boil over in The Lost Years, where Dick becomes Nightwing.' },
    { from: 'arc-bra-lost',    to: 'arc-oldwounds',   thread: 'batfam',   color: '#ef6356', kind: 'read', midRatio: 0.56, spoiler: true, why: 'Old Wounds animates the pivotal breakup night explored in The Lost Years miniseries.' },
    { from: 'arc-batgirl',     to: 'arc-overtheedge', thread: 'batfam',   color: '#ef6356', midRatio: 0.5, spoiler: true, why: 'Barbara’s secret identity as Batgirl fuels her worst-case Scarecrow nightmare in Over the Edge.' },
    { from: 'arc-oldwounds',   to: 'arc-wf',          thread: 'batfam',   color: '#ef6356', midRatio: 0.46, why: 'A colder, more guarded TNBA-era Batman crosses paths with Superman for the first time in Metropolis.' },
    { from: 'arc-oncefuture',  to: 'arc-rebirth',     thread: 'batfam',   color: '#ef6356', midRatio: 0.46, why: 'The League’s time jump gives viewers a direct bridge into Bruce Wayne and Terry McGinnis’ Neo-Gotham.' },
    { from: 'arc-rebirth',     to: 'arc-rotj',        thread: 'batfam',   color: '#ef6356', loopRight: 18, spoiler: true, why: 'Terry’s tenure as Batman forces Bruce to confront the buried secret of why he retired the Bat-Family.' },
    { from: 'arc-rotj',        to: 'arc-epilogue',    thread: 'batfam',   color: '#ef6356', loopRight: 30, spoiler: true, why: 'After proving himself against the Joker, Terry discovers the hidden origin behind his entire destiny as Batman.' },

    // Joker & Harley thread (magenta)
    { from: 'arc-jokerfavor',  to: 'arc-harleyivy',   thread: 'joker',    color: '#ff5d8f', loopRight: 18, why: 'Harley’s debut as Joker’s sidekick leads to her first breakout partnership with Poison Ivy.' },
    { from: 'arc-harleyivy',   to: 'arc-ba-madlove',  thread: 'joker',    color: '#ff5d8f', kind: 'read', loopRight: 24, why: 'Mad Love #1 reveals how Dr. Harleen Quinzel fell under the Joker’s spell at Arkham.' },
    { from: 'arc-ba-madlove',  to: 'arc-madlove-ep',  thread: 'joker',    color: '#ff5d8f', kind: 'read', midRatio: 0.68, why: 'Paul Dini & Bruce Timm adapted their Eisner-winning comic directly into TNBA’s landmark episode.' },
    { from: 'arc-madlove-ep',  to: 'arc-ga-lam',      thread: 'joker',    color: '#ff5d8f', kind: 'read', vertical: true, why: 'Harley and Ivy’s misadventures continue directly in the Gotham Adventures special Love on the Lam.' },
    { from: 'arc-madlove-ep',  to: 'arc-wf',          thread: 'joker',    color: '#ff5d8f', midRatio: 0.36, why: 'Broke and desperate, Joker and Harley head to Metropolis to strike a billion-dollar deal with Lex Luthor.' },
    { from: 'arc-wf',          to: 'arc-wildcards',   thread: 'joker',    color: '#ff5d8f', midRatio: 0.56, why: 'Escalating from Gotham and Metropolis, Joker targets the full Justice League live on broadcast TV.' },
    { from: 'arc-wildcards',   to: 'arc-rotj',        thread: 'joker',    color: '#ff5d8f', detourY: 944, spoiler: true, why: 'Joker’s obsession with breaking Batman culminates in the harrowing flashback of Return of the Joker.' },
    { from: 'arc-rotj',        to: 'arc-rotj-comic',  thread: 'joker',    color: '#ff5d8f', kind: 'read', vertical: true, why: 'The official single-issue comic adaptation of the Batman Beyond feature film.' },

    // Ra's al Ghul thread (emerald)
    { from: 'arc-demon',       to: 'arc-demonreborn', thread: 'ras',      color: '#4ade80', detourY: 916, why: 'With the Lazarus Pits failing after The Demon’s Quest, Ra’s targets Superman’s solar-charged life force.' },
    { from: 'arc-demonreborn', to: 'arc-outofpast',   thread: 'ras',      color: '#4ade80', detourY: 888, spoiler: true, why: 'Desperate to cheat death one final time, Ra’s transfers his mind into Talia to reclaim Bruce Wayne’s youth.' },

    // Darkseid & Brainiac thread (gold)
    { from: 'arc-krypton',     to: 'arc-stolen',      thread: 'darkseid', color: '#f0b44c', vertical: true, why: 'Brainiac follows Krypton’s last survivor to Earth, revealing he let Krypton die to preserve its data.' },
    { from: 'arc-stolen',      to: 'arc-ghost',       thread: 'darkseid', color: '#f0b44c', loopLeft: 14, why: 'A surviving sliver of Brainiac’s code uploads into LexCorp—beginning his long entanglement with Luthor.' },
    { from: 'arc-tools',       to: 'arc-apokolips',   thread: 'darkseid', color: '#f0b44c', loopRight: 14, why: 'After arming Intergang to test Metropolis, Darkseid launches a full-scale Apokoliptian invasion.' },
    { from: 'arc-apokolips',   to: 'arc-legacy',      thread: 'darkseid', color: '#f0b44c', loopRight: 22, spoiler: true, why: 'Denied conquest by force, Darkseid brainwashes Superman himself to conquer Earth from within.' },
    { from: 'arc-ghost',       to: 'arc-knighttime',  thread: 'darkseid', color: '#f0b44c', loopLeft: 22, why: 'Rebuilding in secret, Brainiac abducts Bruce Wayne—forcing Superman to don the Batsuit.' },
    { from: 'arc-legacy',      to: 'arc-twilight',    thread: 'darkseid', color: '#f0b44c', midRatio: 0.44, spoiler: true, why: 'Still haunted by Legacy, Superman refuses to forgive Darkseid when Apokolips begs the League for help against Brainiac.' },
    { from: 'arc-twilight',    to: 'arc-divided',     thread: 'darkseid', color: '#f0b44c', midRatio: 0.4, spoiler: true, why: 'Brainiac’s surviving nanotech secretly migrates into Lex Luthor, culminating in their fusion in Divided We Fall.' },
    { from: 'arc-divided',     to: 'arc-destroyer',   thread: 'darkseid', color: '#f0b44c', loopRight: 14, spoiler: true, why: 'Trying to revive Brainiac from Asteroid Brainiac’s ruins, Luthor accidentally resurrects a Brainiac-enhanced Darkseid.' },

    // Lex Luthor thread (sky blue)
    { from: 'arc-krypton',     to: 'arc-ghost',       thread: 'luthor',   color: '#38bdf8', loopRight: 28, why: 'Luthor’s obsession with controlling Superman’s alien tech opens the door for Brainiac’s LexCorp takeover.' },
    { from: 'arc-wf',          to: 'arc-injustice',   thread: 'luthor',   color: '#38bdf8', midRatio: 0.36, why: 'Constant exposure to the Kryptonite Luthor hoards in World’s Finest triggers lethal poisoning—forcing him into supervillainy.' },
    { from: 'arc-injustice',   to: 'arc-betterworld', thread: 'luthor',   color: '#38bdf8', loopLeft: 14, spoiler: true, why: 'Luthor trades his help against the Justice Lords for a presidential pardon—launching his political comeback.' },
    { from: 'arc-betterworld', to: 'arc-question',    thread: 'luthor',   color: '#38bdf8', midRatio: 0.54, spoiler: true, why: 'Luthor’s fake presidential campaign is revealed to be a trap engineered to provoke Superman and fund Cadmus.' },

    // Justice Lords thread (orchid purple)
    { from: 'arc-betterworld', to: 'arc-doomsday',    thread: 'lords',    color: '#c084fc', midRatio: 0.36, spoiler: true, why: 'Seeing Superman execute President Luthor in an alternate Earth convinces Waller that the League must be stopped.' },
    { from: 'arc-doomsday',    to: 'arc-question',    thread: 'lords',    color: '#c084fc', loopRight: 22, spoiler: true, why: 'The Question steals Cadmus’ classified footage of the Justice Lords—terrified history is about to repeat.' },

    // Hawkgirl & Thanagar thread (warm orange)
    { from: 'arc-terror',      to: 'arc-starcrossed', thread: 'hawkgirl', color: '#fb923c', loopLeft: 22, why: 'Shayera’s fierce loyalty to her League teammates clashes painfully with her secret Thanagarian mission.' },
    { from: 'arc-starcrossed', to: 'arc-wakethedead', thread: 'hawkgirl', color: '#fb923c', midRatio: 0.62, spoiler: true, why: 'Exiled after betraying both Thanagar and Earth, Shayera only returns when a resurrected Grundy threatens her friends.' },
    { from: 'arc-wakethedead', to: 'arc-huntersmoon', thread: 'hawkgirl', color: '#fb923c', loopLeft: 22, why: 'Though accepted back into the League, bitter Thanagarian soldiers hunt Shayera down for treason.' },
    { from: 'arc-huntersmoon', to: 'arc-ancient',     thread: 'hawkgirl', color: '#fb923c', loopLeft: 30, spoiler: true, why: 'Reconciling her Thanagarian identity prepares Shayera for Hawkman’s revelation about her past lives.' },

    // Project Cadmus thread (violet)
    { from: 'arc-legacy',      to: 'arc-origins',     thread: 'cadmus',   color: '#8b80ff', midRatio: 0.62, why: 'Humanity’s fear after Legacy accelerates global disarmament—leaving Earth exposed to the Imperium.' },
    { from: 'arc-betterworld', to: 'arc-symmetry',    thread: 'cadmus',   color: '#8b80ff', midRatio: 0.44, why: 'Fearing a rogue Justice League, Project Cadmus clones Supergirl into Galatea as a living countermeasure.' },
    { from: 'arc-starcrossed', to: 'arc-init',        thread: 'cadmus',   color: '#8b80ff', midRatio: 0.48, why: 'The Thanagarian invasion prompts the League to build an orbital Watchtower with a binary fusion cannon—alarming Cadmus.' },
    { from: 'arc-init',        to: 'arc-darkheart',   thread: 'cadmus',   color: '#8b80ff', loopRight: 28, why: 'To stop the self-replicating Dark Heart, the League fires the Watchtower’s orbital fusion cannon at Earth—alarming the military while General Eiling salvages the alien tech for Cadmus.' },
    { from: 'arc-symmetry',    to: 'arc-doomsday',    thread: 'cadmus',   color: '#8b80ff', loopLeft: 14, why: 'Cadmus’ cloning program escalates from Galatea to weaponizing Doomsday himself.' },
    { from: 'arc-darkheart',   to: 'arc-doomsday',    thread: 'cadmus',   color: '#8b80ff', loopLeft: 28, spoiler: true, why: 'Alarmed by the League’s orbital weapon in Dark Heart, General Eiling and Cadmus escalate their contingency plans with Doomsday.' },
    { from: 'arc-doomsday',    to: 'arc-taskforcex',  thread: 'cadmus',   color: '#8b80ff', vertical: true, why: 'With tensions boiling, Waller dispatches covert supervillains to steal the Annihilator armor from the Watchtower.' },
    { from: 'arc-taskforcex',  to: 'arc-question',    thread: 'cadmus',   color: '#8b80ff', loopRight: 14, why: 'Investigating Cadmus’ raids, The Question uncovers the direct link between Luthor, Cadmus, and the Justice Lords.' },
    { from: 'arc-question',    to: 'arc-flashpoint',  thread: 'cadmus',   color: '#8b80ff', vertical: true, spoiler: true, why: 'Luthor hijacks the Watchtower’s fusion cannon and fires on Cadmus HQ—making the League look like the Justice Lords.' },
    { from: 'arc-flashpoint',  to: 'arc-divided',     thread: 'cadmus',   color: '#8b80ff', vertical: true, spoiler: true, why: 'With Cadmus and the League locked in battle, Brainiac reveals he manipulated Luthor all along.' },
    { from: 'arc-divided',     to: 'arc-epilogue',    thread: 'cadmus',   color: '#8b80ff', midRatio: 0.52, spoiler: true, why: 'Amanda Waller’s final Cadmus secret wasn’t a weapon against Batman—it was ensuring the world would always have one.' }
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
    { from: 'btas2',    to: 'stas1',    color: '#ef6356', kind: 'watch', midRatio: 0.48, why: 'The DCAU expands beyond Gotham to Metropolis in Superman: The Animated Series.' },
    { from: 'btas2',    to: 'subzero',  color: '#ef6356', kind: 'watch', midRatio: 0.34, why: 'SubZero closes the original BTAS art style and leads straight into The New Batman Adventures.' },
    { from: 'stas2',    to: 'jl',       color: '#eab95e', kind: 'watch', midRatio: 0.5,  why: 'The aftermath of STAS Season 3 sets the global stage for the founding of the Justice League.' },
    { from: 'batwoman', to: 'jl',       color: '#eab95e', kind: 'watch', midRatio: 0.65, why: 'Mystery of the Batwoman caps Batman’s solo TNBA-era adventures before Justice League.' },
    { from: 'jl',       to: 'jlu1',     color: '#6cc4f0', kind: 'watch', vertical: true, why: 'Following Starcrossed, the seven founders expand into Justice League Unlimited.' },
    { from: 'jlu2',     to: 'bb1',      color: '#5aa8f2', kind: 'watch', midRatio: 0.48, why: 'Jump forward decades to Neo-Gotham, where Terry McGinnis inherits the mantle.' },
    { from: 'joker',    to: 'epilogue', color: '#f25d8e', kind: 'watch', midRatio: 0.52, spoiler: true, why: 'Epilogue builds on Batman Beyond’s legacy to deliver the final curtain of the entire DCAU.' },
    { from: 'jlu2',     to: 'epilogue', color: '#f0be5b', kind: 'watch', detourY: 70,   spoiler: true, why: 'Originally aired as JLU Episode 26, Epilogue ties Project Cadmus directly to Batman Beyond.' },
    { from: 'btas1',    to: 'ba',       color: '#e88c5a', kind: 'read',  loopLeft: 18,   why: 'The Batman Adventures Omnibus runs alongside BTAS, including the original Mad Love #1.' },
    { from: 'btas2',    to: 'bra',      color: '#e88c5a', kind: 'read',  vertical: true, why: 'Batman & Robin Adventures continues the BTAS era and includes The Lost Years bridge.' },
    { from: 'bra',      to: 'tnba',     color: '#e88c5a', kind: 'read',  midRatio: 0.52, why: 'The Lost Years #1–5 and Sub-Zero #1 bridge Dick Grayson’s exit into TNBA.' },
    { from: 'stas1',    to: 'sa1',      color: '#d99e3e', kind: 'read',  loopRight: 20,  why: 'Superman Adventures Compendium One accompanies STAS Part I (including Mark Millar’s acclaim).' },
    { from: 'stas2',    to: 'sa2',      color: '#d99e3e', kind: 'read',  loopRight: 32,  why: 'Compendium Two runs through STAS Part II with standalone Metropolis tales.' },
    { from: 'tnba',     to: 'ga',       color: '#d99e3e', kind: 'read',  loopRight: 44,  why: 'Gotham Adventures Omnibus Vol. 1 expands the TNBA era, including Love on the Lam.' },
    { from: 'bb1',      to: 'bb',       color: '#c46df2', kind: 'read',  loopLeft: 18,   why: 'Batman Beyond Classics Compendium runs in parallel with Neo-Gotham’s animated seasons.' },
    { from: 'joker',    to: 'jokerc',   color: '#c46df2', kind: 'read',  vertical: true, why: 'Single-issue comic adaptation of Batman Beyond: Return of the Joker.' }
  ];

  const ReadingTree = {
    mode: 'arcs',             // 'arcs' | 'full' | 'watch'
    activeThread: 'all',      // thread id from THREADS
    focusUnfinished: false,
    cleanWires: false,
    selectedId: null,         // selected node id
    selectedEdgeIdx: null,    // selected continuity wire index
    searchQuery: '',
    fullscreen: false,
    showMinimap: true,
    scale: 0.58,
    tx: 20,
    ty: 20,
    _initializedView: false,
    _nodeRects: {},
    _visibleEdges: [],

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

    isArcRedacted(arcId) {
      const { Store } = DCAU;
      if (!Store.spoilerShield) return false;
      const arc = ARC_NODES[arcId];
      if (!arc) return false;
      const prog = this.getArcProgress(arcId);
      if (prog.total > 0 && prog.done === prog.total) return false;
      return !Store.revealedSpoilers.has('arc:' + arcId);
    },

    isEdgeRedacted(edge, edgeKey) {
      const { Store, GROUP_MAP } = DCAU;
      if (!Store.spoilerShield) return false;
      if (!edge) return false;
      if (Store.revealedSpoilers.has('edge:' + edgeKey)) return false;
      if (this.mode === 'arcs') {
        const toProg = this.getArcProgress(edge.to);
        if (toProg.total > 0 && toProg.done === toProg.total) return false;
        return Boolean(edge.spoiler || (ARC_NODES[edge.to] && ARC_NODES[edge.to].spoiler));
      }
      const toG = GROUP_MAP.get(edge.to);
      if (toG && Store.groupDoneCount(toG) === toG.items.length) return false;
      return Boolean(edge.spoiler);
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

    getNodeTitle(id) {
      if (this.mode === 'arcs' && ARC_NODES[id]) return ARC_NODES[id].title;
      const g = DCAU.GROUP_MAP.get(id);
      return g ? g.title : id;
    },

    getContinuityForItem(itemId) {
      const arcId = Object.keys(ARC_NODES).find(k => ARC_NODES[k].items.includes(itemId));
      if (!arcId) return null;
      const arc = ARC_NODES[arcId];
      const prev = ARC_EDGES.filter(e => e.to === arcId).map(e => ({
        edge: e,
        arcId: e.from,
        arc: ARC_NODES[e.from],
        edgeKey: `arcs:${e.from}->${e.to}`
      })).filter(x => x.arc);
      const next = ARC_EDGES.filter(e => e.from === arcId).map(e => ({
        edge: e,
        arcId: e.to,
        arc: ARC_NODES[e.to],
        edgeKey: `arcs:${e.from}->${e.to}`
      })).filter(x => x.arc);
      const threads = arc.threads.map(tid => THREAD_MAP.get(tid)).filter(Boolean);
      return { arcId, arc, threads, prev, next };
    },

    searchMatches(q) {
      const term = String(q || '').trim().toLowerCase();
      if (!term) return [];
      const { ITEM_MAP, GROUP_MAP } = DCAU;
      const results = [];
      if (this.mode === 'arcs') {
        for (const [id, arc] of Object.entries(ARC_NODES)) {
          const threadNames = arc.threads.map(t => (THREAD_MAP.get(t) || {}).label || '').join(' ');
          const epLabels = arc.items.map(iid => (ITEM_MAP.get(iid) || {}).label || '').join(' ');
          const hay = `${arc.title} ${threadNames} ${epLabels} ${this.isArcRedacted(id) ? '' : arc.blurb}`.toLowerCase();
          if (hay.includes(term)) {
            results.push({ id, title: arc.title, sub: `${arc.items.length} ${arc.items.length === 1 ? 'part' : 'parts'}` });
          }
          if (results.length >= 8) break;
        }
      } else {
        for (const grp of MACRO_GROUPS) {
          if (this.mode === 'watch' && grp.kind === 'read') continue;
          for (const nid of grp.nodes) {
            const g = GROUP_MAP.get(nid);
            if (!g) continue;
            if (`${g.title} ${g.sub}`.toLowerCase().includes(term)) {
              results.push({ id: g.id, title: g.title, sub: g.sub });
            }
            if (results.length >= 8) break;
          }
        }
      }
      return results;
    },

    renderMinimapHTML(dims, groups, gW, isArcs, threadFilterOn) {
      const { Store, GROUP_MAP } = DCAU;
      const mw = 196;
      const mh = Math.round((dims.h / dims.w) * mw);

      const miniNodes = [];
      for (const grp of groups) {
        if (this.mode === 'watch' && grp.kind === 'read') continue;
        const firstR = this._nodeRects[grp.nodes[0]];
        const lastR = this._nodeRects[grp.nodes[grp.nodes.length - 1]];
        if (!firstR || !lastR) continue;
        const gx = grp.x;
        const gy = grp.y;
        const gh = lastR.bottom - grp.y + 8;
        miniNodes.push(`<rect x="${gx}" y="${gy}" width="${gW}" height="${gh}" rx="12" fill="${grp.color}" fill-opacity="0.14" stroke="${grp.color}" stroke-opacity="0.45" stroke-width="6"/>`);

        for (const nid of grp.nodes) {
          const r = this._nodeRects[nid];
          if (!r) continue;
          let isDone = false;
          let isLit = true;
          if (isArcs) {
            const p = this.getArcProgress(nid);
            isDone = p.total > 0 && p.done === p.total;
            isLit = !threadFilterOn || (ARC_NODES[nid] && ARC_NODES[nid].threads.includes(this.activeThread));
          } else {
            const g = GROUP_MAP.get(nid);
            isDone = g && Store.groupDoneCount(g) === g.items.length;
          }
          const fill = isDone ? '#66e09a' : grp.color;
          const op = isLit ? (isDone ? 0.92 : 0.72) : 0.14;
          miniNodes.push(`<rect data-mini-node="${nid}" data-done="${isDone ? '1' : '0'}" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="5" fill="${fill}" fill-opacity="${op}"/>`);
        }
      }

      const hasInspector = Boolean(this.selectedId || this.selectedEdgeIdx !== null);
      return `<div class="tree-minimap ${hasInspector ? 'has-inspector' : ''}" id="treeMinimap" aria-label="Canvas minimap navigator">
        <div class="tree-minimap-head">
          <span>Radar</span>
          <span class="tree-minimap-hint">Click / Drag</span>
        </div>
        <div class="tree-minimap-canvas" id="treeMinimapCanvas" style="width:${mw}px;height:${mh}px">
          <svg viewBox="0 0 ${dims.w} ${dims.h}" width="${mw}" height="${mh}" aria-hidden="true">
            ${miniNodes.join('')}
          </svg>
          <div class="tree-minimap-vp" id="treeMinimapVp"></div>
        </div>
      </div>`;
    },

    updateMinimapViewport() {
      const vp = DCAU.$('treeViewport');
      const box = DCAU.$('treeMinimapVp');
      const canvas = DCAU.$('treeMinimapCanvas');
      if (!vp || !box || !canvas) return;
      const vpRect = vp.getBoundingClientRect();
      const dims = this.getCanvasDims();
      const mw = canvas.clientWidth;
      const mh = canvas.clientHeight;
      if (!vpRect.width || !dims.w || !mw) return;

      const ratioX = mw / dims.w;
      const ratioY = mh / dims.h;

      const viewX = (-this.tx / this.scale) * ratioX;
      const viewY = (-this.ty / this.scale) * ratioY;
      const viewW = (vpRect.width / this.scale) * ratioX;
      const viewH = (vpRect.height / this.scale) * ratioY;

      const left = Math.max(0, Math.min(mw - 10, viewX));
      const top = Math.max(0, Math.min(mh - 10, viewY));
      const w = Math.max(14, Math.min(mw - left, viewW - Math.max(0, -viewX)));
      const h = Math.max(10, Math.min(mh - top, viewH - Math.max(0, -viewY)));

      box.style.left = `${left.toFixed(1)}px`;
      box.style.top = `${top.toFixed(1)}px`;
      box.style.width = `${w.toFixed(1)}px`;
      box.style.height = `${h.toFixed(1)}px`;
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

      // Build interactive SVG orthogonal wires with wide invisible hit-paths
      this._visibleEdges = edges.filter(e => this._nodeRects[e.from] && this._nodeRects[e.to]);
      const wiresHTML = this._visibleEdges.map((edge, idx) => {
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
        const isEdgeSelected = this.selectedEdgeIdx === idx;
        const cls = `tree-edge ${edge.kind === 'read' ? 'is-comic-edge' : ''} ${isDone ? 'is-done' : ''} ${threadLit ? 'is-thread-lit' : ''} ${isEdgeSelected ? 'is-edge-selected' : ''}`;
        return `<g class="tree-edge-group" data-edge-idx="${idx}" data-from="${edge.from}" data-to="${edge.to}" style="--edge-c:${edge.color}">
          <path class="tree-edge-hit" d="${geom.d}" data-tree-edge="${idx}"/>
          <path class="${cls}" d="${geom.d}"/>
          ${geom.arrow ? `<polygon class="tree-arrow ${threadLit ? 'is-thread-lit' : ''} ${isEdgeSelected ? 'is-edge-selected' : ''}" points="${geom.arrow}"/>` : ''}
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
              const redacted = this.isArcRedacted(nid);
              const ico = isDone ? ICONS.check : (grp.kind === 'read' ? ICONS.book : ICONS.play);
              const tcStyle = threadLit && activeThreadObj ? `--tc:${activeThreadObj.color};` : '';
              const tip = redacted ? `${arc.title} — CLASSIFIED (Spoiler Shield active)` : `${arc.title} — ${arc.blurb}`;

              return `<button type="button" class="tree-node ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''} ${isSelected ? 'is-selected' : ''} ${threadLit ? 'is-thread-lit' : ''} ${redacted && arc.spoiler ? 'is-shielded' : ''}" data-tree-node="${nid}" style="--gc:${grp.color};${tcStyle}" title="${esc(tip)}">
                <span class="tree-node-ico">${ico}</span>
                <span class="tree-node-body">
                  <span class="tree-node-title">${esc(arc.title)}</span>
                  <span class="tree-node-sub">${prog.done}/${prog.total} · ${formatDuration(prog.mins)}</span>
                </span>
                ${redacted && arc.spoiler ? `<span class="tree-node-shield" title="Spoiler Shield active">${ICONS.shield}</span>` : ''}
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
        <div class="tree-thread-bar" id="treeThreadBar" role="group" aria-label="Highlight storyline thread">
          <span class="thread-bar-label">Story Threads:</span>
          ${THREADS.map(t => `<button type="button" class="thread-pill ${this.activeThread === t.id ? 'active' : ''}" data-tree-thread="${t.id}" style="--tc:${t.color}"><i></i><span>${esc(t.label)}</span></button>`).join('')}
          <span id="treeThreadLaunchHost" class="thread-launch-host">${threadFilterOn && activeThreadObj ? `<button type="button" class="thread-launch-btn" data-launch-playlist="${activeThreadObj.id}" style="--tc:${activeThreadObj.color}">${ICONS.list}<span>Follow as Binge Queue</span>${ICONS.arrowRight}</button>` : ''}</span>
        </div>` : '';

      const searchDropInner = this.renderSearchDropHTML();

      const showSpoilerNudge = Store.done.size === 0 && !Store.spoilerShield && !Store.nudgeDismissed;
      const nudgeHTML = showSpoilerNudge ? `
        <div class="tree-spoiler-nudge" id="treeSpoilerNudge">
          <div class="nudge-left">
            ${ICONS.shield}
            <span><strong>First time through the DCAU?</strong> Turn on <em>Spoiler Shield</em> to classify late-series twists and continuity links until you watch them.</span>
          </div>
          <div class="nudge-actions">
            <button type="button" class="primary" data-toggle-spoiler>Enable Spoiler Shield</button>
            <button type="button" data-dismiss-nudge aria-label="Dismiss tip">${ICONS.close}</button>
          </div>
        </div>` : '';

      return `
        ${nudgeHTML}
        <section class="tree-section ${this.fullscreen ? 'is-fullscreen' : ''}" id="dcauTreeSection" aria-label="Interactive DCAU Viewing and Reading Tree">
          <div class="tree-header">
            <div class="tree-header-left">
              <span class="lab">Interactive Continuity Graph</span>
              <h2>DCAU Viewing &amp; Reading Tree</h2>
            </div>
            <div class="tree-controls">
              <div class="tree-search-box">
                ${ICONS.search}
                <input type="search" id="treeSearchInput" placeholder="Find arc or episode…" value="${esc(this.searchQuery)}" autocomplete="off" spellcheck="false">
                <div id="treeSearchDropHost">${searchDropInner}</div>
              </div>
              <div class="seg" role="group" aria-label="Tree granularity">
                <button type="button" class="${this.mode === 'arcs' ? 'selected' : ''}" data-tree-mode="arcs">Story Arcs (${Object.keys(ARC_NODES).length})</button>
                <button type="button" class="${this.mode === 'full' ? 'selected' : ''}" data-tree-mode="full">All Series (25)</button>
                <button type="button" class="${this.mode === 'watch' ? 'selected' : ''}" data-tree-mode="watch">Watch Only (18)</button>
              </div>
              <button type="button" class="${Store.spoilerShield ? 'shield-on' : ''}" data-toggle-spoiler title="Hide spoilers for unwatched arcs and continuity wires">${ICONS.shield}<span>${Store.spoilerShield ? 'Shield ON' : 'Spoiler Shield'}</span></button>
              <button type="button" id="treeCleanWiresBtn" class="${this.cleanWires ? 'primary' : ''}" data-tree-action="clean-wires" title="Show wires only on hover, click, or thread filter">Clean Wires</button>
              <button type="button" id="treeUnfinishedBtn" class="${this.focusUnfinished ? 'primary' : ''}" data-tree-action="unfinished">Unfinished Only</button>
              <button type="button" data-tree-action="focus-next">Focus Next Up</button>
              <button type="button" data-tree-action="fullscreen">${this.fullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</button>
            </div>
          </div>

          ${threadBarHTML}

          <div class="tree-viewport" id="treeViewport">
            <div class="tree-hud-top">
              <div class="tree-legend-pill">
                <span class="legend-item"><span class="legend-line"></span>Continuity Wire (hover / click)</span>
                <span class="legend-item"><span class="legend-line dashed"></span>Comic Tie-In</span>
                <span class="legend-item"><span class="legend-dot" style="background:var(--ok)"></span>Done</span>
                <span class="legend-item" style="color:var(--muted-dim)">Drag · Scroll / Pinch zoom</span>
              </div>
            </div>

            <div class="tree-zoom-hud">
              <button type="button" data-tree-zoom="out" aria-label="Zoom out">−</button>
              <span class="tree-zoom-pct" id="treeZoomPct">${Math.round(this.scale * 100)}%</span>
              <button type="button" data-tree-zoom="in" aria-label="Zoom in">+</button>
              <button type="button" data-tree-zoom="fit" title="Fit entire tree to view">Fit</button>
            </div>

            <div class="tree-wire-tooltip hidden" id="treeWireTooltip" role="tooltip"></div>

            <div class="tree-stage ${this.focusUnfinished ? 'focus-unfinished' : ''} ${this.cleanWires ? 'clean-wires' : ''} ${threadFilterOn ? 'has-filter' : ''}" id="treeStage" style="width:${dims.w}px;height:${dims.h}px">
              <svg class="tree-wires" width="${dims.w}" height="${dims.h}" viewBox="0 0 ${dims.w} ${dims.h}">
                ${wiresHTML}
              </svg>
              ${groupsHTML}
            </div>

            ${this.showMinimap ? this.renderMinimapHTML(dims, groups, gW, isArcs, threadFilterOn) : ''}
            <div id="treeInspectorHost">${this.renderInspectorHTML()}</div>
          </div>
        </section>`;
    },

    renderSearchDropHTML() {
      const { esc } = DCAU;
      if (!this.searchQuery.trim()) return '';
      const searchMatches = this.searchMatches(this.searchQuery);
      return `<div class="tree-search-drop">
        ${searchMatches.length
          ? searchMatches.map(m => `<button type="button" class="tree-search-hit" data-tree-focus="${m.id}"><strong>${esc(m.title)}</strong><small>${esc(m.sub)}</small></button>`).join('')
          : `<div class="tree-search-empty">No matching arcs found</div>`}
      </div>`;
    },

    /* Surgical Zero-Flicker DOM Updaters */
    syncInspectorDOM() {
      const host = DCAU.$('treeInspectorHost');
      if (host) host.innerHTML = this.renderInspectorHTML();
      const mini = DCAU.$('treeMinimap');
      if (mini) mini.classList.toggle('has-inspector', Boolean(this.selectedId || this.selectedEdgeIdx !== null));
      const stage = DCAU.$('treeStage');
      if (stage) {
        stage.querySelectorAll('[data-tree-node]').forEach(btn => {
          btn.classList.toggle('is-selected', btn.dataset.treeNode === this.selectedId);
        });
        stage.querySelectorAll('g[data-edge-idx]').forEach(g => {
          const on = this.selectedEdgeIdx !== null && Number(g.dataset.edgeIdx) === this.selectedEdgeIdx;
          g.querySelectorAll('.tree-edge, .tree-arrow').forEach(el => el.classList.toggle('is-edge-selected', on));
        });
      }
    },

    syncSearchDOM() {
      const host = DCAU.$('treeSearchDropHost');
      if (host) host.innerHTML = this.renderSearchDropHTML();
    },

    selectNode(nodeId) {
      this.selectedId = this.selectedId === nodeId ? null : nodeId;
      this.selectedEdgeIdx = null;
      this.syncInspectorDOM();
    },

    selectEdge(edgeIdx) {
      this.selectedEdgeIdx = this.selectedEdgeIdx === edgeIdx ? null : edgeIdx;
      this.selectedId = null;
      this.hideWireTooltip();
      this.syncInspectorDOM();
    },

    closeInspector() {
      this.selectedId = null;
      this.selectedEdgeIdx = null;
      this.syncInspectorDOM();
    },

    toggleUnfinished() {
      this.focusUnfinished = !this.focusUnfinished;
      const stage = DCAU.$('treeStage');
      if (stage) stage.classList.toggle('focus-unfinished', this.focusUnfinished);
      const btn = DCAU.$('treeUnfinishedBtn');
      if (btn) btn.classList.toggle('primary', this.focusUnfinished);
    },

    toggleCleanWires() {
      this.cleanWires = !this.cleanWires;
      const stage = DCAU.$('treeStage');
      if (stage) stage.classList.toggle('clean-wires', this.cleanWires);
      const btn = DCAU.$('treeCleanWiresBtn');
      if (btn) btn.classList.toggle('primary', this.cleanWires);
    },

    setThread(tid, syncURL = true) {
      const { esc, ICONS } = DCAU;
      const next = (this.activeThread === tid && tid !== 'all') ? 'all' : tid;
      if (!THREAD_MAP.has(next)) return;
      this.activeThread = next;
      this.selectedEdgeIdx = null;

      const stage = DCAU.$('treeStage');
      if (!stage) {
        if (DCAU.renderTreeView) DCAU.renderTreeView();
        return;
      }

      const filterOn = this.mode === 'arcs' && next !== 'all';
      const activeThreadObj = THREAD_MAP.get(next);
      stage.classList.toggle('has-filter', filterOn);

      stage.querySelectorAll('[data-tree-node]').forEach(btn => {
        const arc = ARC_NODES[btn.dataset.treeNode];
        const lit = Boolean(filterOn && arc && arc.threads.includes(next));
        btn.classList.toggle('is-thread-lit', lit);
        if (lit && activeThreadObj) btn.style.setProperty('--tc', activeThreadObj.color);
        else btn.style.removeProperty('--tc');
      });

      this._visibleEdges.forEach((edge, idx) => {
        const lit = Boolean(filterOn && edge.thread === next);
        const g = stage.querySelector(`g[data-edge-idx="${idx}"]`);
        if (g) g.querySelectorAll('.tree-edge, .tree-arrow').forEach(el => el.classList.toggle('is-thread-lit', lit));
      });

      const bar = DCAU.$('treeThreadBar');
      if (bar) {
        bar.querySelectorAll('[data-tree-thread]').forEach(b => b.classList.toggle('active', b.dataset.treeThread === next));
      }
      const launchHost = DCAU.$('treeThreadLaunchHost');
      if (launchHost) {
        launchHost.innerHTML = filterOn && activeThreadObj
          ? `<button type="button" class="thread-launch-btn" data-launch-playlist="${activeThreadObj.id}" style="--tc:${activeThreadObj.color}">${ICONS.list}<span>Follow as Binge Queue</span>${ICONS.arrowRight}</button>`
          : '';
      }

      // Sync corner Radar Minimap node opacities to active thread in-place!
      const mini = DCAU.$('treeMinimapCanvas');
      if (mini) {
        mini.querySelectorAll('[data-mini-node]').forEach(rect => {
          const nid = rect.getAttribute('data-mini-node');
          const arc = ARC_NODES[nid];
          const isDone = rect.getAttribute('data-done') === '1';
          const lit = !filterOn || Boolean(arc && arc.threads.includes(next));
          rect.setAttribute('fill-opacity', lit ? (isDone ? '0.92' : '0.78') : '0.12');
        });
      }

      this.syncInspectorDOM();
      if (syncURL && DCAU.App && DCAU.App.syncHash) DCAU.App.syncHash();
    },

    renderInspectorHTML() {
      const { Store, GROUP_MAP, ITEM_MAP, esc, nice, itemCover, formatDuration, ICONS } = DCAU;

      // Continuity Wire Inspector (when user clicks a wire)
      if (this.selectedEdgeIdx !== null && this._visibleEdges[this.selectedEdgeIdx]) {
        const edge = this._visibleEdges[this.selectedEdgeIdx];
        const edgeKey = `${this.mode}:${edge.from}->${edge.to}`;
        const fromTitle = this.getNodeTitle(edge.from);
        const toTitle = this.getNodeTitle(edge.to);
        const threadObj = edge.thread ? THREAD_MAP.get(edge.thread) : null;
        const redacted = this.isEdgeRedacted(edge, edgeKey);

        return `<div class="tree-inspector is-wire-insp" id="treeInspector">
          <div class="tree-insp-left">
            <div class="tree-wire-badge" style="--wc:${edge.color}">${ICONS.link}</div>
            <div class="tree-insp-info">
              <div class="tree-insp-head">
                <strong>${esc(fromTitle)} → ${esc(toTitle)}</strong>
                ${threadObj ? `<span class="pill-chip" style="color:${threadObj.color};border-color:color-mix(in oklab,${threadObj.color} 40%,var(--line))">${esc(threadObj.label)}</span>` : ''}
                ${edge.kind === 'read' ? `<span class="pill-chip">Comic Tie-In</span>` : ''}
              </div>
              ${redacted
                ? `<div class="spoiler-redacted">${ICONS.shield}<span>CLASSIFIED // WATCHTOWER CONTINUITY LINK</span><button type="button" class="spoiler-reveal-btn" data-reveal-spoiler="edge:${esc(edgeKey)}">${ICONS.eye} Reveal link</button></div>`
                : `<span class="tree-insp-blurb">${esc(edge.why || 'Direct DCAU continuity link.')}</span>`}
            </div>
          </div>
          <div class="tree-insp-actions">
            <button type="button" data-tree-focus="${edge.from}">Jump to Origin</button>
            <button type="button" class="primary" data-tree-focus="${edge.to}">Jump to Payoff ${ICONS.arrowRight}</button>
            <button type="button" data-tree-action="close-insp" aria-label="Close inspector">${ICONS.close}</button>
          </div>
        </div>`;
      }

      if (!this.selectedId) return '';

      // Story Arc Inspector
      if (this.mode === 'arcs' && ARC_NODES[this.selectedId]) {
        const arc = ARC_NODES[this.selectedId];
        const firstItem = ITEM_MAP.get(arc.items[0]);
        if (!firstItem) return '';
        const prog = this.getArcProgress(this.selectedId);
        const allDone = prog.done === prog.total;
        const redacted = this.isArcRedacted(this.selectedId);
        const threadTags = arc.threads
          .map(tid => THREAD_MAP.get(tid))
          .filter(Boolean)
          .map(t => `<button type="button" class="pill-chip is-clickable" data-tree-thread="${t.id}" style="color:${t.color};border-color:color-mix(in oklab,${t.color} 40%,var(--line))">${esc(t.label)}</button>`)
          .join('');

        const partChipsHTML = arc.items.length > 1
          ? `<div class="arc-part-chips" aria-label="Toggle individual parts">${arc.items.map((iid, idx) => {
              const it = ITEM_MAP.get(iid);
              const done = Store.done.has(iid);
              return `<button type="button" class="part-chip ${done ? 'is-done' : ''}" data-complete="${iid}" title="${esc(it ? it.label : 'Part ' + (idx + 1))}">${done ? ICONS.check : ''}<span>Pt ${idx + 1}</span></button>`;
            }).join('')}</div>`
          : '';

        return `<div class="tree-inspector" id="treeInspector">
          <div class="tree-insp-left">
            <div class="tree-insp-cover"><img src="${esc(itemCover(firstItem))}" alt="${esc(arc.title)}" onerror="this.src='${esc(firstItem.group.cover)}'"></div>
            <div class="tree-insp-info">
              <div class="tree-insp-head">
                <strong>${esc(arc.title)}</strong>
                ${threadTags}
              </div>
              ${redacted
                ? `<div class="spoiler-redacted">${ICONS.shield}<span>CLASSIFIED // WATCHTOWER FILE — COMPLETE TO UNLOCK</span><button type="button" class="spoiler-reveal-btn" data-reveal-spoiler="arc:${esc(this.selectedId)}">${ICONS.eye} Reveal</button></div>`
                : `<span class="tree-insp-blurb">${esc(arc.blurb)}</span>`}
              <div class="tree-insp-subrow">
                <small>${nice(firstItem.group.title)} · ${prog.done}/${prog.total} complete · ${formatDuration(prog.mins)}</small>
                ${partChipsHTML}
              </div>
            </div>
          </div>
          <div class="tree-insp-actions">
            <button type="button" class="${allDone ? '' : 'primary'}" data-tree-toggle-arc="${this.selectedId}">${ICONS.check}<span>${allDone ? 'Uncheck arc' : (prog.total > 1 ? `Mark all ${prog.total} complete` : 'Mark complete')}</span></button>
            <button type="button" data-inspect="${firstItem.id}">${ICONS.edit}<span>Rate &amp; Notes</span></button>
            <button type="button" data-jump-group="${firstItem.groupId}">Open ${firstItem.kind === 'watch' ? 'Series' : 'Comics'} ${ICONS.arrowRight}</button>
            ${firstItem.group.shop ? `<a class="shop-link" href="${esc(firstItem.group.shop.url)}" target="_blank" rel="noopener sponsored">${esc(firstItem.group.shop.label)} ${ICONS.external}</a>` : ''}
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
          ${g.shop ? `<a class="shop-link" href="${esc(g.shop.url)}" target="_blank" rel="noopener sponsored">${esc(g.shop.label)} ${ICONS.external}</a>` : ''}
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
      this.updateMinimapViewport();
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
      this.scale = Math.max(0.84, Math.min(1.12, this.scale));
      this.tx = rect.width / 2 - r.cx * this.scale;
      this.ty = rect.height / 2 - r.cy * this.scale;
      this.selectedId = nodeId;
      this.selectedEdgeIdx = null;
      this.searchQuery = '';
      const searchIn = DCAU.$('treeSearchInput');
      if (searchIn) searchIn.value = '';
      this.syncSearchDOM();
      this.applyTransform();
      this.syncInspectorDOM();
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

    highlightEdge(edgeIdx) {
      const stage = DCAU.$('treeStage');
      if (!stage) return;
      if (edgeIdx === null || edgeIdx === undefined) {
        stage.classList.remove('has-hover');
        stage.querySelectorAll('.is-lit').forEach(el => el.classList.remove('is-lit'));
        return;
      }
      const edge = this._visibleEdges[edgeIdx];
      if (!edge) return;
      stage.classList.add('has-hover');
      const relatedNodes = new Set([edge.from, edge.to]);
      stage.querySelectorAll('g[data-edge-idx]').forEach(g => {
        const match = Number(g.dataset.edgeIdx) === edgeIdx;
        g.querySelectorAll('.tree-edge, .tree-arrow').forEach(el => el.classList.toggle('is-lit', match));
      });
      stage.querySelectorAll('[data-tree-node]').forEach(btn => {
        btn.classList.toggle('is-lit', relatedNodes.has(btn.dataset.treeNode));
      });
    },

    showWireTooltip(edgeIdx, clientX, clientY) {
      const tip = DCAU.$('treeWireTooltip');
      const vp = DCAU.$('treeViewport');
      const edge = this._visibleEdges[edgeIdx];
      if (!tip || !vp || !edge) return;

      const { esc } = DCAU;
      const edgeKey = `${this.mode}:${edge.from}->${edge.to}`;
      const redacted = this.isEdgeRedacted(edge, edgeKey);
      const fromTitle = this.getNodeTitle(edge.from);
      const toTitle = this.getNodeTitle(edge.to);
      const threadObj = edge.thread ? THREAD_MAP.get(edge.thread) : null;

      tip.innerHTML = `
        <div class="wire-tip-head">
          <span class="wire-tip-dot" style="background:${edge.color}"></span>
          <strong>${esc(fromTitle)} → ${esc(toTitle)}</strong>
        </div>
        ${threadObj ? `<div class="wire-tip-thread" style="color:${threadObj.color}">${esc(threadObj.label)}</div>` : ''}
        <p>${redacted ? 'CLASSIFIED // Click wire to reveal or disable Spoiler Shield.' : esc(edge.why || 'Direct DCAU continuity link.')}</p>
        <small>Click wire to pin &amp; jump</small>`;

      tip.classList.remove('hidden');
      const vpRect = vp.getBoundingClientRect();
      const x = Math.min(vpRect.width - 300, Math.max(12, clientX - vpRect.left + 14));
      const y = Math.min(vpRect.height - 130, Math.max(54, clientY - vpRect.top + 14));
      tip.style.left = `${x}px`;
      tip.style.top = `${y}px`;
    },

    hideWireTooltip() {
      const tip = DCAU.$('treeWireTooltip');
      if (tip) tip.classList.add('hidden');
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

      // In-tree search input (zero-flicker surgical dropdown update)
      const searchIn = DCAU.$('treeSearchInput');
      if (searchIn) {
        searchIn.addEventListener('input', e => {
          this.searchQuery = e.target.value;
          this.syncSearchDOM();
        });
      }

      // Main canvas pan + two-finger pinch-to-zoom on touchscreens
      const pointers = new Map();
      let dragging = false;
      let startX = 0, startY = 0, origTx = 0, origTy = 0;
      let pinchStartDist = 0, pinchStartScale = 1, pinchMidWorldX = 0, pinchMidWorldY = 0;

      vp.addEventListener('pointerdown', e => {
        if (e.target.closest('button, input, .tree-inspector, .tree-zoom-hud, .tree-hud-top, .tree-minimap, .tree-edge-hit')) return;
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        vp.setPointerCapture(e.pointerId);

        if (pointers.size === 2) {
          dragging = false;
          const pts = [...pointers.values()];
          const rect = vp.getBoundingClientRect();
          const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
          const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
          pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
          pinchStartScale = this.scale;
          pinchMidWorldX = (midX - this.tx) / this.scale;
          pinchMidWorldY = (midY - this.ty) / this.scale;
        } else if (pointers.size === 1) {
          dragging = true;
          startX = e.clientX;
          startY = e.clientY;
          origTx = this.tx;
          origTy = this.ty;
          vp.classList.add('is-panning');
        }
      });

      vp.addEventListener('pointermove', e => {
        if (!pointers.has(e.pointerId)) return;
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (pointers.size === 2) {
          const pts = [...pointers.values()];
          const rect = vp.getBoundingClientRect();
          const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
          const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
          const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          const nextScale = Math.max(0.28, Math.min(1.65, pinchStartScale * (dist / pinchStartDist)));
          this.scale = nextScale;
          this.tx = midX - pinchMidWorldX * nextScale;
          this.ty = midY - pinchMidWorldY * nextScale;
          this.applyTransform();
          return;
        }

        if (!dragging) return;
        this.tx = origTx + (e.clientX - startX);
        this.ty = origTy + (e.clientY - startY);
        this.applyTransform();
      });

      const endDrag = e => {
        pointers.delete(e.pointerId);
        if (pointers.size < 2) pinchStartDist = 0;
        if (pointers.size === 1) {
          const rem = [...pointers.values()][0];
          dragging = true;
          startX = rem.x;
          startY = rem.y;
          origTx = this.tx;
          origTy = this.ty;
        } else {
          dragging = false;
          vp.classList.remove('is-panning');
        }
      };
      vp.addEventListener('pointerup', endDrag);
      vp.addEventListener('pointercancel', endDrag);

      // Cursor-anchored scroll zoom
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

      // Node & Continuity Wire hover highlight + wire tooltip
      stage.addEventListener('mouseover', e => {
        const hit = e.target.closest('.tree-edge-hit');
        if (hit) {
          const idx = Number(hit.dataset.treeEdge);
          this.highlightEdge(idx);
          this.showWireTooltip(idx, e.clientX, e.clientY);
          return;
        }
        const node = e.target.closest('[data-tree-node]');
        if (node) {
          this.hideWireTooltip();
          this.highlightConnected(node.dataset.treeNode);
        }
      });

      stage.addEventListener('mousemove', e => {
        const hit = e.target.closest('.tree-edge-hit');
        if (hit) {
          this.showWireTooltip(Number(hit.dataset.treeEdge), e.clientX, e.clientY);
        }
      });

      stage.addEventListener('mouseout', e => {
        const leavingNode = e.target.closest('[data-tree-node]');
        const leavingWire = e.target.closest('.tree-edge-hit');
        if (leavingWire && (!e.relatedTarget || !e.relatedTarget.closest('.tree-edge-hit'))) {
          this.hideWireTooltip();
          this.highlightEdge(null);
        }
        if (leavingNode && (!e.relatedTarget || !e.relatedTarget.closest('[data-tree-node]'))) {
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

      // Corner Minimap click & drag navigation
      const miniCanvas = DCAU.$('treeMinimapCanvas');
      if (miniCanvas) {
        let miniDrag = false;
        const panToMiniPoint = e => {
          const mRect = miniCanvas.getBoundingClientRect();
          const vpRect = vp.getBoundingClientRect();
          const dims = this.getCanvasDims();
          const fx = Math.max(0, Math.min(1, (e.clientX - mRect.left) / mRect.width));
          const fy = Math.max(0, Math.min(1, (e.clientY - mRect.top) / mRect.height));
          const worldX = fx * dims.w;
          const worldY = fy * dims.h;
          this.tx = vpRect.width / 2 - worldX * this.scale;
          this.ty = vpRect.height / 2 - worldY * this.scale;
          this.applyTransform();
        };

        miniCanvas.addEventListener('pointerdown', e => {
          e.stopPropagation();
          miniDrag = true;
          miniCanvas.setPointerCapture(e.pointerId);
          panToMiniPoint(e);
        });
        miniCanvas.addEventListener('pointermove', e => {
          if (miniDrag) panToMiniPoint(e);
        });
        const stopMini = () => { miniDrag = false; };
        miniCanvas.addEventListener('pointerup', stopMini);
        miniCanvas.addEventListener('pointercancel', stopMini);
      }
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

  // Build instant O(1) lookup map from any episode/film/comic itemId -> Story Arc & Thread metadata
  const ITEM_ARC_MAP = new Map();
  for (const [arcId, arc] of Object.entries(ARC_NODES)) {
    const threads = arc.threads.map(tid => THREAD_MAP.get(tid)).filter(Boolean);
    for (const iid of arc.items) {
      if (!ITEM_ARC_MAP.has(iid)) {
        ITEM_ARC_MAP.set(iid, { arcId, arc, threads });
      }
    }
  }

  DCAU.ReadingTree = ReadingTree;
  DCAU.ARC_NODES = ARC_NODES;
  DCAU.ARC_EDGES = ARC_EDGES;
  DCAU.THREADS = THREADS;
  DCAU.THREAD_MAP = THREAD_MAP;
  DCAU.ITEM_ARC_MAP = ITEM_ARC_MAP;
})(window);
