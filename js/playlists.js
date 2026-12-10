/* Curated DCAU Storyline Playlists & Guided Binge Queues */
(function (global) {
  'use strict';
  const DCAU = (global.DCAU = global.DCAU || {});

  const PLAYLIST_DEFS = [
    {
      id: 'cadmus',
      title: 'Project Cadmus Conspiracy',
      tagline: 'The acclaimed political thriller spanning STAS, Justice League, JLU, and Epilogue.',
      color: '#8b80ff',
      threadId: 'cadmus',
      arcIds: ['arc-legacy', 'arc-origins', 'arc-betterworld', 'arc-starcrossed', 'arc-init', 'arc-symmetry', 'arc-darkheart', 'arc-doomsday', 'arc-taskforcex', 'arc-question', 'arc-flashpoint', 'arc-divided', 'arc-epilogue']
    },
    {
      id: 'freeze',
      title: 'Mr. Freeze: Complete Tragedy',
      tagline: 'Victor Fries’ four-show, one-film, one-comic descent from grief to Neo-Gotham.',
      color: '#63d2ff',
      threadId: 'freeze',
      arcIds: ['arc-heart', 'arc-deepfreeze', 'arc-subzero', 'arc-bra-subzero', 'arc-coldcomfort', 'arc-meltdown']
    },
    {
      id: 'darkseid',
      title: 'Darkseid & Brainiac War',
      tagline: 'From Krypton’s destruction to Apokolips’ final assault on Earth.',
      color: '#f0b44c',
      threadId: 'darkseid',
      arcIds: ['arc-krypton', 'arc-stolen', 'arc-tools', 'arc-ghost', 'arc-apokolips', 'arc-knighttime', 'arc-legacy', 'arc-twilight', 'arc-divided', 'arc-destroyer']
    },
    {
      id: 'joker',
      title: 'Joker & Harley Definitive Run',
      tagline: 'Harley’s debut, Eisner-winning Mad Love, World’s Finest, Wild Cards, and Return of the Joker.',
      color: '#ff5d8f',
      threadId: 'joker',
      arcIds: ['arc-jokerfavor', 'arc-phantasm', 'arc-harleyivy', 'arc-ba-madlove', 'arc-madlove-ep', 'arc-ga-lam', 'arc-wf', 'arc-wildcards', 'arc-rotj', 'arc-rotj-comic']
    },
    {
      id: 'batfam',
      title: 'Bat-Family & Neo-Gotham',
      tagline: 'Bruce’s vow, Dick’s split into Nightwing, Barbara’s cowl, and Terry McGinnis’ legacy.',
      color: '#ef6356',
      threadId: 'batfam',
      arcIds: ['arc-first', 'arc-phantasm', 'arc-robin', 'arc-batgirl', 'arc-bra-lost', 'arc-overtheedge', 'arc-oldwounds', 'arc-wf', 'arc-oncefuture', 'arc-rebirth', 'arc-thecall', 'arc-rotj', 'arc-epilogue']
    },
    {
      id: 'hawkgirl',
      title: 'Hawkgirl & Thanagarian War',
      tagline: 'Shayera Hol’s loyalty, betrayal in Starcrossed, exile, and redemption across JLU.',
      color: '#fb923c',
      threadId: 'hawkgirl',
      arcIds: ['arc-terror', 'arc-starcrossed', 'arc-wakethedead', 'arc-huntersmoon', 'arc-ancient']
    },
    {
      id: 'luthor',
      title: 'Lex Luthor: Metropolis to Godhood',
      tagline: 'From untouchable billionaire to supervillain, presidential candidate, and Brainiac’s host.',
      color: '#38bdf8',
      threadId: 'luthor',
      arcIds: ['arc-krypton', 'arc-ghost', 'arc-wf', 'arc-injustice', 'arc-betterworld', 'arc-question', 'arc-flashpoint', 'arc-divided', 'arc-destroyer']
    },
    {
      id: 'lords',
      title: 'The Justice Lords Timeline',
      tagline: 'How one alternate-universe warning terrified Waller and nearly broke the League.',
      color: '#c084fc',
      threadId: 'lords',
      arcIds: ['arc-betterworld', 'arc-doomsday', 'arc-question', 'arc-flashpoint', 'arc-divided']
    },
    {
      id: 'rogues',
      title: 'Clayface & Two-Face Tragedies',
      tagline: 'Gotham’s two most heartbreaking psychological villain arcs from BTAS through TNBA.',
      color: '#f59e0b',
      threadId: 'rogues',
      arcIds: ['arc-twoface', 'arc-clay', 'arc-mudslide', 'arc-secondchance', 'arc-growingpains', 'arc-judgment']
    },
    {
      id: 'ras',
      title: "Ra's al Ghul: Immortal Saga",
      tagline: 'The Demon’s Head across BTAS, Superman TAS, and Batman Beyond.',
      color: '#4ade80',
      threadId: 'ras',
      arcIds: ['arc-demon', 'arc-demonreborn', 'arc-outofpast']
    }
  ];

  const PLAYLIST_MAP = new Map(PLAYLIST_DEFS.map(p => [p.id, p]));

  const Playlists = {
    getStats(def, watchOnly = false) {
      const { Store, ITEM_MAP, ARC_NODES } = DCAU;
      let done = 0, total = 0, doneMins = 0, totalMins = 0;
      let hasComics = false;
      const steps = [];

      for (const arcId of def.arcIds) {
        const arc = ARC_NODES[arcId];
        if (!arc) continue;
        const first = ITEM_MAP.get(arc.items[0]);
        if (!first) continue;
        if (first.kind === 'read') hasComics = true;
        if (watchOnly && first.kind === 'read') continue;

        let sDone = 0, sMins = 0;
        for (const iid of arc.items) {
          const it = ITEM_MAP.get(iid);
          if (!it) continue;
          total++;
          totalMins += it.minutes;
          sMins += it.minutes;
          if (Store.done.has(iid)) {
            done++;
            sDone++;
            doneMins += it.minutes;
          }
        }
        steps.push({ arcId, arc, first, done: sDone, total: arc.items.length, mins: sMins, isDone: sDone === arc.items.length });
      }
      return { done, total, doneMins, totalMins, remMins: Math.max(0, totalMins - doneMins), hasComics, steps };
    },

    renderHTML() {
      const { Store, ReadingTree, esc, nice, pctLabel, bar, formatDuration, itemCover, ICONS } = DCAU;
      const activeId = PLAYLIST_MAP.has(Store.activePlaylist) ? Store.activePlaylist : PLAYLIST_DEFS[0].id;
      const activeDef = PLAYLIST_MAP.get(activeId);
      const stats = this.getStats(activeDef, Store.playlistWatchOnly);
      const nextStep = stats.steps.find(s => !s.isDone) || null;
      const nextStepIdx = nextStep ? stats.steps.indexOf(nextStep) + 1 : stats.steps.length;

      const cardsHTML = PLAYLIST_DEFS.map(def => {
        const st = this.getStats(def, false);
        const isActive = def.id === activeId;
        const isDone = st.total > 0 && st.done === st.total;
        return `<button type="button" class="pl-card ${isActive ? 'active' : ''} ${isDone ? 'is-done' : ''}" data-select-playlist="${def.id}" style="--pc:${def.color}">
          <div class="pl-card-top">
            <span class="pl-dot"></span>
            <span class="pl-pct">${pctLabel(st.done, st.total)}</span>
          </div>
          <strong>${esc(def.title)}</strong>
          <small>${st.done}/${st.total} · ${formatDuration(st.totalMins)}</small>
          ${bar(st.done, st.total, def.color)}
        </button>`;
      }).join('');

      let spotlightHTML = '';
      if (nextStep) {
        const redacted = ReadingTree.isArcRedacted(nextStep.arcId);
        const partChipsHTML = nextStep.arc.items.length > 1
          ? `<div class="arc-part-chips" aria-label="Toggle individual parts">${nextStep.arc.items.map((iid, idx) => {
              const it = DCAU.ITEM_MAP.get(iid);
              const done = Store.done.has(iid);
              return `<button type="button" class="part-chip ${done ? 'is-done' : ''}" data-complete="${iid}" title="${esc(it ? it.label : 'Part ' + (idx + 1))}">${done ? ICONS.check : ''}<span>Pt ${idx + 1}</span></button>`;
            }).join('')}</div>`
          : '';
        spotlightHTML = `
          <div class="pl-next-card" style="--pc:${activeDef.color}">
            <div class="continue-cover">
              <img src="${esc(itemCover(nextStep.first))}" alt="${esc(nextStep.arc.title)}" onerror="this.src='${esc(nextStep.first.group.cover)}'">
            </div>
            <div class="pl-next-body">
              <div class="continue-top">
                <span class="lab" style="color:${activeDef.color}">Up Next · Step ${nextStepIdx} of ${stats.steps.length}</span>
                <span class="dur-pill">${nextStep.first.kind === 'read' ? 'Comic Tie-In · ' : ''}${formatDuration(nextStep.mins)}</span>
              </div>
              <h3>${esc(nextStep.arc.title)}</h3>
              ${redacted
                ? `<div class="spoiler-redacted">${ICONS.shield}<span>CLASSIFIED // SPOILER SHIELD ACTIVE</span><button type="button" class="spoiler-reveal-btn" data-reveal-spoiler="arc:${esc(nextStep.arcId)}">${ICONS.eye} Reveal</button></div>`
                : `<p>${esc(nextStep.arc.blurb)}</p>`}
              <div class="pl-next-meta">${nice(nextStep.first.group.title)} · ${nextStep.done}/${nextStep.total} parts done</div>
              ${partChipsHTML}
              <div class="continue-actions">
                <button type="button" class="primary" data-tree-toggle-arc="${nextStep.arcId}">${ICONS.check}<span>${nextStep.total > 1 ? `Complete all ${nextStep.total} parts` : 'Mark complete'}</span></button>
                <button type="button" data-inspect="${nextStep.first.id}">${ICONS.edit}<span>Rate &amp; Notes</span></button>
                <button type="button" data-jump-group="${nextStep.first.groupId}">Open ${nextStep.first.kind === 'watch' ? 'Series' : 'Comics'}</button>
                ${nextStep.first.group.shop ? `<a class="shop-link" href="${esc(nextStep.first.group.shop.url)}" target="_blank" rel="noopener sponsored">${esc(nextStep.first.group.shop.label)} ${ICONS.external}</a>` : ''}
              </div>
            </div>
          </div>`;
      } else {
        spotlightHTML = `
          <div class="pl-next-card is-complete" style="--pc:${activeDef.color}">
            <div class="pl-next-body">
              <span class="lab" style="color:var(--ok)">Storyline Cleared</span>
              <h3>${esc(activeDef.title)} — 100% Complete!</h3>
              <p>You have finished all ${stats.total} checkpoints (${formatDuration(stats.totalMins)}) in this storyline.</p>
            </div>
          </div>`;
      }

      const stepsHTML = stats.steps.map((s, idx) => {
        const redacted = ReadingTree.isArcRedacted(s.arcId);
        const isCurrent = nextStep && nextStep.arcId === s.arcId;
        return `<div class="pl-step ${s.isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}">
          <button type="button" class="pl-step-check" data-tree-toggle-arc="${s.arcId}" aria-label="${s.isDone ? 'Uncheck' : 'Complete'} ${esc(s.arc.title)}" title="${s.isDone ? 'Uncheck arc' : 'Mark arc complete'}">
            ${s.isDone ? ICONS.check : `<span>${idx + 1}</span>`}
          </button>
          <div class="pl-step-body" data-inspect="${s.first.id}" role="button" tabindex="0">
            <div class="pl-step-head">
              <strong>${esc(s.arc.title)}</strong>
              <span class="pl-step-kind ${s.first.kind === 'read' ? 'is-read' : ''}">${s.first.kind === 'read' ? 'Comic' : 'Watch'}</span>
              <span class="pl-step-meta">${s.done}/${s.total} · ${formatDuration(s.mins)}</span>
            </div>
            ${redacted
              ? `<span class="pl-step-classified">${ICONS.shield} Classified until watched</span>`
              : `<small>${esc(s.arc.blurb)}</small>`}
          </div>
          <div class="pl-step-actions">
            <button type="button" class="icon-btn" data-tree-focus-scroll="${s.arcId}" title="Locate on Reading Tree" aria-label="Locate on Reading Tree">${ICONS.compass}</button>
            <button type="button" class="icon-btn" data-inspect="${s.first.id}" title="Rate &amp; Notes" aria-label="Rate and Notes">${ICONS.edit}</button>
          </div>
        </div>`;
      }).join('');

      const stepGroupIds = new Set(stats.steps.map(s => s.first.groupId));
      const queueEditions = (DCAU.PHYSICAL_LIBRARY || [])
        .filter(p => p.id !== 'phys-mask' || stepGroupIds.has('mask'))
        .filter(p => p.groups.some(gid => stepGroupIds.has(gid)));
      const editionsBarHTML = queueEditions.length ? `
        <div class="pl-editions-bar" aria-label="Physical editions collecting this storyline">
          <span class="lab">Collected in</span>
          ${queueEditions.map(p => `<a class="shop-link" href="${esc(p.url)}" target="_blank" rel="noopener sponsored">${esc(p.title)} ${ICONS.external}</a>`).join('')}
        </div>` : '';

      return `
        <section class="playlists-section" id="dcauPlaylistsSection" aria-label="Curated Storyline Playlists">
          <div class="sec-head">
            <div>
              <p class="lab">Guided Binge Queues</p>
              <h2 class="sec-title">Curated Storyline Playlists</h2>
            </div>
            <div class="pl-head-actions">
              ${stats.hasComics ? `
                <div class="seg" role="group" aria-label="Playlist media filter">
                  <button type="button" class="${!Store.playlistWatchOnly ? 'selected' : ''}" data-pl-watchonly="false">Watch + Comics</button>
                  <button type="button" class="${Store.playlistWatchOnly ? 'selected' : ''}" data-pl-watchonly="true">Watch Only</button>
                </div>` : ''}
              <button type="button" data-highlight-tree-thread="${activeDef.threadId}">${ICONS.compass}<span>Highlight on Reading Tree</span></button>
            </div>
          </div>

          <div class="pl-selector-grid">${cardsHTML}</div>

          <div class="pl-deck" style="--pc:${activeDef.color}">
            <div class="pl-deck-head">
              <div>
                <h3>${esc(activeDef.title)}</h3>
                <p>${esc(activeDef.tagline)}</p>
              </div>
              <div class="pl-deck-stats">
                <strong>${pctLabel(stats.done, stats.total)}</strong>
                <span>${stats.done}/${stats.total} checkpoints · ${formatDuration(stats.remMins)} left</span>
              </div>
            </div>
            ${bar(stats.done, stats.total, activeDef.color)}
            ${editionsBarHTML}
            ${spotlightHTML}
            <div class="pl-steps-list">${stepsHTML}</div>
          </div>
        </section>`;
    }
  };

  DCAU.Playlists = Playlists;
  DCAU.PLAYLIST_DEFS = PLAYLIST_DEFS;
  DCAU.PLAYLIST_MAP = PLAYLIST_MAP;
})(window);
