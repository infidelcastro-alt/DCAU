/* Watchtower Character & Villain Dossiers — 15 Iconic DCAU Figures, Voice Cast Tributes & Spoiler-Shielded Evolution */
(function (global) {
  'use strict';
  const DCAU = (global.DCAU = global.DCAU || {});

  const DOSSIERS = [
    {
      id: 'batman',
      name: 'Batman',
      alias: 'Bruce Wayne',
      voice: 'Kevin Conroy',
      affiliation: 'Gotham · Justice League',
      span: '1991–2005 (Ch. I–IV + Epilogue)',
      color: '#ef6356',
      threadId: 'batfam',
      cover: 'assets/images/chapter-btas.webp',
      quote: '“I am vengeance. I am the night. I am Batman!”',
      bio: 'The beating heart of the entire DCAU — from Gotham’s noir avenger to reluctant Justice League founder to the aging mentor guiding Neo-Gotham’s heir.',
      arcIds: ['arc-first', 'arc-phantasm', 'arc-robin', 'arc-oldwounds', 'arc-wf', 'arc-origins', 'arc-doomsday', 'arc-rebirth', 'arc-rotj', 'arc-epilogue']
    },
    {
      id: 'superman',
      name: 'Superman',
      alias: 'Clark Kent / Kal-El',
      voice: 'Tim Daly (STAS) · George Newbern (JL/JLU)',
      affiliation: 'Metropolis · Justice League',
      span: '1996–2006 (Ch. II–IV)',
      color: '#eab95e',
      threadId: 'darkseid',
      cover: 'assets/images/covers/stas.webp',
      quote: '“I feel like I live in a world made of cardboard…”',
      bio: 'Metropolis’ champion whose compassion is tested by Darkseid’s betrayal, the Justice Lords’ shadow, and humanity’s growing fear of godlike power.',
      arcIds: ['arc-krypton', 'arc-stolen', 'arc-wf', 'arc-apokolips', 'arc-knighttime', 'arc-legacy', 'arc-origins', 'arc-twilight', 'arc-betterworld', 'arc-divided', 'arc-destroyer', 'arc-thecall']
    },
    {
      id: 'joker',
      name: 'The Joker',
      alias: 'Clown Prince of Crime',
      voice: 'Mark Hamill',
      affiliation: 'Gotham Rogue',
      span: '1992–2000 (Ch. I–IV)',
      color: '#ff5d8f',
      threadId: 'joker',
      cover: 'assets/images/covers/joker.webp',
      quote: '“Without Batman, crime has no punchline.”',
      bio: 'Mark Hamill’s definitive theatrical agent of chaos — escalating from Gotham mob hitman to Metropolis schemes, Justice League hijacks, and one last nightmare in Neo-Gotham.',
      arcIds: ['arc-jokerfavor', 'arc-phantasm', 'arc-ba-madlove', 'arc-madlove-ep', 'arc-wf', 'arc-injustice', 'arc-wildcards', 'arc-rotj', 'arc-rotj-comic']
    },
    {
      id: 'harley',
      name: 'Harley Quinn',
      alias: 'Dr. Harleen Quinzel',
      voice: 'Arleen Sorkin',
      affiliation: 'Gotham Rogue · Sirens',
      span: '1992–2003 (Ch. I–IV)',
      color: '#ff6ba1',
      threadId: 'joker',
      cover: 'assets/images/issues/ba-40.jpg',
      quote: '“Don’tcha wanna rev up your Harley? Vroom, vroom!”',
      bio: 'Created exclusively for BTAS by Paul Dini & Bruce Timm — evolving from a one-episode henchwoman in Joker’s Favor into one of DC Comics’ most iconic characters.',
      arcIds: ['arc-jokerfavor', 'arc-harleyivy', 'arc-ba-madlove', 'arc-madlove-ep', 'arc-ga-lam', 'arc-wf', 'arc-wildcards', 'arc-rotj']
    },
    {
      id: 'freeze',
      name: 'Mr. Freeze',
      alias: 'Dr. Victor Fries',
      voice: 'Michael Ansara',
      affiliation: 'Tragic Rogue',
      span: '1992–1999 (Ch. I, II & IV)',
      color: '#63d2ff',
      threadId: 'freeze',
      cover: 'assets/images/covers/subzero.webp',
      quote: '“Think of it, Batman. To never again walk on a summer’s day…”',
      bio: 'Reinvented from a gimmicky Silver Age villain into the DCAU’s greatest Shakespearean tragedy — spanning four shows, a feature film, and a tie-in comic.',
      arcIds: ['arc-heart', 'arc-deepfreeze', 'arc-subzero', 'arc-bra-subzero', 'arc-coldcomfort', 'arc-meltdown']
    },
    {
      id: 'luthor',
      name: 'Lex Luthor',
      alias: 'CEO · Presidential Candidate',
      voice: 'Clancy Brown',
      affiliation: 'Metropolis · Legion of Doom',
      span: '1996–2006 (Ch. II–III)',
      color: '#38bdf8',
      threadId: 'luthor',
      cover: 'assets/images/covers/sa1.webp',
      quote: '“President? Do you know how much power I’d have to give up to be President?”',
      bio: 'Smooth, untouchable industrialist turned armored supervillain, master political manipulator of Project Cadmus, and obsessive seeker of godhood.',
      arcIds: ['arc-krypton', 'arc-ghost', 'arc-wf', 'arc-injustice', 'arc-betterworld', 'arc-question', 'arc-flashpoint', 'arc-divided', 'arc-destroyer']
    },
    {
      id: 'darkseid',
      name: 'Darkseid',
      alias: 'Lord of Apokolips',
      voice: 'Michael Ironside',
      affiliation: 'Apokolips',
      span: '1997–2006 (Ch. II–III)',
      color: '#f0b44c',
      threadId: 'darkseid',
      cover: 'assets/images/covers/jl.webp',
      quote: '“I am many things, Kal-El. You couldn’t begin to imagine half of them. But for now, I shall take the role of executioner.”',
      bio: 'The ultimate cosmic tyrant of the DCAU — responsible for Superman’s darkest personal losses and the apocalyptic final battle of Justice League Unlimited.',
      arcIds: ['arc-tools', 'arc-apokolips', 'arc-legacy', 'arc-twilight', 'arc-destroyer']
    },
    {
      id: 'brainiac',
      name: 'Brainiac',
      alias: 'Kryptonian Planetary AI',
      voice: 'Corey Burton',
      affiliation: 'Cosmic Threat',
      span: '1996–2005 (Ch. II–III)',
      color: '#a3e635',
      threadId: 'darkseid',
      cover: 'assets/images/covers/sa2.webp',
      quote: '“Knowledge is all that matters. All else is irrelevant.”',
      bio: 'Krypton’s cold, calculating supercomputer who let Kal-El’s homeworld die to preserve its data — secretly surviving inside LexCorp until his ultimate JLU gambit.',
      arcIds: ['arc-krypton', 'arc-stolen', 'arc-ghost', 'arc-knighttime', 'arc-twilight', 'arc-divided']
    },
    {
      id: 'hawkgirl',
      name: 'Hawkgirl',
      alias: 'Shayera Hol',
      voice: 'Maria Canals-Barrera',
      affiliation: 'Justice League · Thanagar',
      span: '2001–2006 (Ch. III)',
      color: '#fb923c',
      threadId: 'hawkgirl',
      cover: 'assets/images/chapter-jlu.jpeg',
      quote: '“I don’t care what you think of me. I care about doing what’s right.”',
      bio: 'Fierce Thanagarian warrior whose loyalty to Earth and her League family sparks one of the most emotionally devastating betrayals and redemption arcs in animation.',
      arcIds: ['arc-origins', 'arc-terror', 'arc-starcrossed', 'arc-wakethedead', 'arc-huntersmoon', 'arc-ancient', 'arc-destroyer']
    },
    {
      id: 'waller',
      name: 'Amanda Waller',
      alias: 'Director of Project Cadmus',
      voice: 'CCH Pounder',
      affiliation: 'Project Cadmus · U.S. Gov',
      span: '2004–2005 (Ch. III + Epilogue)',
      color: '#8b80ff',
      threadId: 'cadmus',
      cover: 'assets/images/covers/jlu.webp',
      quote: '“I’ve been watching you for a long time, rich boy.”',
      bio: 'Fearless, morally complex strategist who stands toe-to-toe with Batman and the entire Watchtower — and holds the final secret connecting JLU to Batman Beyond.',
      arcIds: ['arc-betterworld', 'arc-symmetry', 'arc-doomsday', 'arc-taskforcex', 'arc-question', 'arc-flashpoint', 'arc-divided', 'arc-epilogue']
    },
    {
      id: 'nightwing',
      name: 'Robin / Nightwing',
      alias: 'Dick Grayson',
      voice: 'Loren Lester',
      affiliation: 'Bat-Family',
      span: '1992–1999 (Ch. I–II)',
      color: '#60a5fa',
      threadId: 'batfam',
      cover: 'assets/images/covers/bra.webp',
      quote: '“I’m not your partner anymore, Bruce. I’m my own man.”',
      bio: 'From bright-eyed acrobat in BTAS to the disillusioned hero who walks away in The Lost Years and Old Wounds to forge his own identity as Nightwing.',
      arcIds: ['arc-robin', 'arc-batgirl', 'arc-bra-lost', 'arc-subzero', 'arc-oldwounds', 'arc-overtheedge']
    },
    {
      id: 'batgirl',
      name: 'Batgirl',
      alias: 'Barbara Gordon',
      voice: 'Melissa Gilbert (BTAS) · Tara Strong (TNBA)',
      affiliation: 'Bat-Family · GCPD Commissioner',
      span: '1993–2001 (Ch. I, II & IV)',
      color: '#c084fc',
      threadId: 'batfam',
      cover: 'assets/images/covers/tnba.webp',
      quote: '“If I’m going to fight for Gotham, I’m doing it on my own terms.”',
      bio: 'Stepping into the cowl in Shadow of the Bat, becoming Bruce’s closest TNBA ally, and eventually succeeding her father as Neo-Gotham’s tough-as-nails Commissioner.',
      arcIds: ['arc-batgirl', 'arc-subzero', 'arc-bra-lost', 'arc-overtheedge', 'arc-oldwounds', 'arc-rebirth', 'arc-rotj']
    },
    {
      id: 'ras',
      name: "Ra's al Ghul",
      alias: 'The Demon’s Head',
      voice: 'David Warner',
      affiliation: 'League of Assassins',
      span: '1993–2000 (Ch. I, II & IV)',
      color: '#4ade80',
      threadId: 'ras',
      cover: 'assets/images/covers/ba.webp',
      quote: '“Well done, Detective.”',
      bio: 'Six-hundred-year-old eco-tyrant who respects Batman above all foes — pursuing immortality across BTAS, Superman TAS, and one shocking final bid in Batman Beyond.',
      arcIds: ['arc-demon', 'arc-demonreborn', 'arc-outofpast']
    },
    {
      id: 'terry',
      name: 'Batman Beyond',
      alias: 'Terry McGinnis',
      voice: 'Will Friedle',
      affiliation: 'Neo-Gotham · Justice League',
      span: '1999–2005 (Ch. III–IV + Epilogue)',
      color: '#f25d8e',
      threadId: 'batfam',
      cover: 'assets/images/chapter-beyond.webp',
      quote: '“I am Batman!”',
      bio: 'Troubled Neo-Gotham teenager who steals the high-tech Batsuit to avenge his father — and grows into the worthy heir to Bruce Wayne’s entire legacy.',
      arcIds: ['arc-oncefuture', 'arc-rebirth', 'arc-meltdown', 'arc-outofpast', 'arc-thecall', 'arc-rotj', 'arc-rotj-comic', 'arc-epilogue']
    },
    {
      id: 'question',
      name: 'The Question',
      alias: 'Vic Sage',
      voice: 'Jeffrey Combs',
      affiliation: 'Justice League Unlimited',
      span: '2004–2005 (Ch. III)',
      color: '#93c5fd',
      threadId: 'cadmus',
      cover: 'assets/images/covers/jlu.webp',
      quote: '“The plastic tips at the ends of shoelaces are called aglets. Their true purpose is sinister.”',
      bio: 'Faceless conspiracy theorist whose relentless digging uncovers the single darkest secret of Project Cadmus and nearly changes history to save Superman’s soul.',
      arcIds: ['arc-symmetry', 'arc-question', 'arc-flashpoint', 'arc-divided']
    }
  ];

  const DOSSIER_MAP = new Map(DOSSIERS.map(d => [d.id, d]));

  const Dossiers = {
    LIST: DOSSIERS,
    MAP: DOSSIER_MAP,

    getStats(charDef) {
      const { Store, ARC_NODES, ITEM_MAP } = DCAU;
      let done = 0, total = 0, mins = 0;
      const seen = new Set();
      const arcs = [];

      for (const arcId of charDef.arcIds) {
        const arc = ARC_NODES[arcId];
        if (!arc) continue;
        const first = ITEM_MAP.get(arc.items[0]);
        if (!first) continue;
        let aDone = 0;
        for (const iid of arc.items) {
          const it = ITEM_MAP.get(iid);
          if (!it) continue;
          if (Store.done.has(iid)) aDone++;
          if (!seen.has(iid)) {
            seen.add(iid);
            total++;
            mins += it.minutes;
            if (Store.done.has(iid)) done++;
          }
        }
        arcs.push({ arcId, arc, first, done: aDone, total: arc.items.length, isDone: aDone === arc.items.length });
      }
      return { done, total, mins, arcs };
    },

    renderHTML() {
      const { Store, ReadingTree, Credits, esc, pctLabel, bar, formatDuration, ICONS } = DCAU;
      const activeId = DOSSIER_MAP.has(Store.activeDossier) ? Store.activeDossier : DOSSIERS[0].id;
      const active = DOSSIER_MAP.get(activeId);
      const st = this.getStats(active);

      const cardsHTML = DOSSIERS.map(d => {
        const ds = this.getStats(d);
        const isAct = d.id === activeId;
        const isDone = ds.total > 0 && ds.done === ds.total;
        return `<button type="button" class="dos-chip ${isAct ? 'active' : ''} ${isDone ? 'is-done' : ''}" data-select-dossier="${d.id}" style="--dc:${d.color}">
          <div class="dos-chip-top">
            <span class="pl-dot" style="background:${d.color}"></span>
            <span class="pl-pct">${pctLabel(ds.done, ds.total)}</span>
          </div>
          <strong>${esc(d.name)}</strong>
          <small>${esc(d.voice.split('·')[0].trim())}</small>
          ${bar(ds.done, ds.total, d.color)}
        </button>`;
      }).join('');

      const timelineHTML = st.arcs.map((a, idx) => {
        const redacted = ReadingTree.isArcRedacted(a.arcId);
        const cred = Credits ? Credits.forItem(a.first) : null;
        return `<div class="dos-arc-row ${a.isDone ? 'is-done' : ''}">
          <button type="button" class="pl-step-check" data-tree-toggle-arc="${a.arcId}" aria-label="Toggle ${esc(a.arc.title)}" title="${a.isDone ? 'Uncheck arc' : 'Mark arc complete'}">
            ${a.isDone ? ICONS.check : `<span>${idx + 1}</span>`}
          </button>
          <div class="dos-arc-body" data-inspect="${a.first.id}" role="button" tabindex="0">
            <div class="pl-step-head">
              <strong>${esc(a.arc.title)}</strong>
              ${cred ? `<span class="dos-year-tag">${esc(cred.year)}</span>` : ''}
              <span class="pl-step-meta">${a.done}/${a.total}</span>
            </div>
            ${redacted
              ? `<div class="spoiler-redacted" style="margin-top:4px">${ICONS.shield}<span>CLASSIFIED EVOLUTION BEAT</span><button type="button" class="spoiler-reveal-btn" data-reveal-spoiler="arc:${esc(a.arcId)}">${ICONS.eye} Reveal</button></div>`
              : `<small>${esc(a.arc.blurb)}</small>`}
          </div>
          <div class="pl-step-actions">
            <button type="button" class="icon-btn" data-tree-focus-scroll="${a.arcId}" title="Locate on Continuity Tree" aria-label="Locate on Continuity Tree">${ICONS.compass}</button>
            <button type="button" class="icon-btn" data-inspect="${a.first.id}" title="Open Details" aria-label="Open Details">${ICONS.edit}</button>
          </div>
        </div>`;
      }).join('');

      return `
        <section class="dossiers-section" id="dcauDossiersSection" aria-label="Watchtower Character Dossiers">
          <div class="sec-head">
            <div>
              <p class="lab">Watchtower Personnel &amp; Rogues Gallery</p>
              <h2 class="sec-title">Character &amp; Villain Dossiers</h2>
            </div>
            <div class="pl-head-actions">
              <button type="button" data-highlight-tree-thread="${active.threadId}">${ICONS.compass}<span>Trace Thread on Map</span></button>
              <button type="button" data-launch-playlist="${active.threadId}">${ICONS.list}<span>Open Binge Queue</span></button>
            </div>
          </div>

          <div class="dos-grid">${cardsHTML}</div>

          <article class="dos-detail-card" style="--dc:${active.color}">
            <div class="dos-hero">
              <div class="dos-portrait">
                <img src="${esc(active.cover)}" alt="${esc(active.name)}">
              </div>
              <div class="dos-hero-copy">
                <div class="dos-badges">
                  <span class="pill-chip" style="color:${active.color};border-color:color-mix(in oklab,${active.color} 45%,var(--line))">${esc(active.affiliation)}</span>
                  <span class="pill-chip">${esc(active.span)}</span>
                </div>
                <h3>${esc(active.name)} <span class="dos-alias">/ ${esc(active.alias)}</span></h3>
                <div class="dos-voice">Voiced by <strong>${esc(active.voice)}</strong></div>
                <blockquote class="dos-quote">${esc(active.quote)}</blockquote>
                <p class="dos-bio">${esc(active.bio)}</p>
              </div>
              <div class="dos-hero-stat">
                <strong>${pctLabel(st.done, st.total)}</strong>
                <span>${st.done}/${st.total} key parts</span>
                <small>${formatDuration(st.mins)} total</small>
                ${bar(st.done, st.total, active.color)}
              </div>
            </div>

            <div class="dos-evo-head">
              <span class="lab" style="color:${active.color}">Canonical Arc Evolution (${st.arcs.length} Milestones)</span>
              <span class="dos-evo-hint">Click any beat for credits, notes &amp; ratings</span>
            </div>
            <div class="dos-evo-list">${timelineHTML}</div>
          </article>
        </section>`;
    }
  };

  DCAU.Dossiers = Dossiers;
})(window);
