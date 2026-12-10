/* Continuity Tree View (Map + Storyline Queues) + Stats & Pace Dashboard (with Milestones) + My Archive */
(function (global) {
  'use strict';
  const DCAU = (global.DCAU = global.DCAU || {});

  /* ==================== 1. DEDICATED CONTINUITY TREE VIEW (#view-tree) ==================== */
  DCAU.renderTreeView = function renderTreeView() {
    const { Store, $, ICONS } = DCAU;
    const root = $('view-tree');
    if (!root) return;

    const tab = (Store.treeTab === 'queues' || Store.treeTab === 'dossiers') ? Store.treeTab : 'map';

    root.innerHTML = `
      <div class="page-head">
        <div>
          <p class="lab">Chronology, Storylines &amp; Watchtower Files</p>
          <h1>Continuity Tree</h1>
          <p>Trace 60 canonical arcs, 55 annotated continuity links, 10 storyline queues, and 15 Watchtower character dossiers.</p>
        </div>
        <div class="page-head-right">
          <div class="seg" role="tablist" aria-label="Continuity Tree mode">
            <button type="button" role="tab" data-tree-tab="map" class="${tab === 'map' ? 'selected' : ''}" aria-selected="${tab === 'map'}">${ICONS.compass}<span>Interactive Map</span></button>
            <button type="button" role="tab" data-tree-tab="queues" class="${tab === 'queues' ? 'selected' : ''}" aria-selected="${tab === 'queues'}">${ICONS.list}<span>Queues (10)</span></button>
            <button type="button" role="tab" data-tree-tab="dossiers" class="${tab === 'dossiers' ? 'selected' : ''}" aria-selected="${tab === 'dossiers'}">${ICONS.shield}<span>Dossiers (15)</span></button>
          </div>
          <button type="button" data-route="stats">${ICONS.clock}<span>Stats &amp; Pace</span></button>
        </div>
      </div>

      ${tab === 'map'
        ? DCAU.ReadingTree.renderHTML()
        : (tab === 'queues' ? DCAU.Playlists.renderHTML() : DCAU.Dossiers.renderHTML())}`;

    if (tab === 'map') {
      requestAnimationFrame(() => DCAU.ReadingTree.mountInteractions());
    }
  };

  /* ==================== 2. DEDICATED STATS & PACE VIEW (#view-stats) ==================== */
  function computeMilestones() {
    const { Store, GROUPS, Playlists, PLAYLIST_MAP } = DCAU;
    const [doneAll, totalAll] = Store.totals(GROUPS);
    const chStatus = [0, 1, 2, 3].map(idx => {
      const [a, b] = Store.totals(GROUPS.filter(g => g.ch === idx));
      return { done: a, total: b, cleared: b > 0 && a === b };
    });
    const readGroups = GROUPS.filter(g => g.kind === 'read');
    const [rDone] = Store.totals(readGroups);
    const anyEditionCleared = readGroups.some(g => g.items.length > 1 && Store.groupDoneCount(g) === g.items.length);
    const cadmusDef = PLAYLIST_MAP ? PLAYLIST_MAP.get('cadmus') : null;
    const cadmus = cadmusDef && Playlists ? Playlists.getStats(cadmusDef, false) : { done: 0, total: 12 };

    return [
      { id: 'first',   title: 'First Night',           desc: 'Log your first episode, film, or comic.',      color: '#ef6356', unlocked: doneAll >= 1,                 progress: `${Math.min(doneAll, 1)}/1` },
      { id: 'ch1',     title: 'Dark Deco Detective',   desc: 'Complete Chapter I: The Dark Knight.',         color: '#e6655a', unlocked: chStatus[0].cleared,          progress: `${chStatus[0].done}/${chStatus[0].total}` },
      { id: 'ch2',     title: "World's Finest",        desc: "Complete Chapter II: World's Finest.",         color: '#eab95e', unlocked: chStatus[1].cleared,          progress: `${chStatus[1].done}/${chStatus[1].total}` },
      { id: 'ch3',     title: 'Watchtower Founder',    desc: 'Complete Chapter III: The Age of Heroes.',     color: '#72c5f0', unlocked: chStatus[2].cleared,          progress: `${chStatus[2].done}/${chStatus[2].total}` },
      { id: 'ch4',     title: 'Neo-Gotham Heir',       desc: 'Complete Chapter IV: The Legacy of Batman.',   color: '#f25d8e', unlocked: chStatus[3].cleared,          progress: `${chStatus[3].done}/${chStatus[3].total}` },
      { id: 'cadmus',  title: 'Cadmus Whistleblower',  desc: 'Clear the Project Cadmus storyline queue.',    color: '#8b80ff', unlocked: cadmus.total > 0 && cadmus.done === cadmus.total, progress: `${cadmus.done}/${cadmus.total}` },
      { id: 'comics',  title: 'Comic Vault Archivist', desc: 'Read 25+ issues or finish a full omnibus.',    color: '#e88c5a', unlocked: rDone >= 25 || anyEditionCleared, progress: `${Math.min(rDone, 25)}/25` },
      { id: 'all',     title: 'A Legacy Fulfilled',    desc: 'Complete all 539 DCAU checkpoints.',           color: '#f0be5b', unlocked: totalAll > 0 && doneAll === totalAll, progress: `${doneAll}/${totalAll}` }
    ];
  }

  DCAU.renderStatsView = function renderStatsView() {
    const { Store, CHAPTERS, GROUPS, GROUP_MAP, $, esc, nice, pctLabel, ringSVG, bar, formatDuration, itemCover, ICONS } = DCAU;
    const root = $('view-stats');
    if (!root) return;

    const [doneAll, totalAll] = Store.totals(GROUPS);
    const pctNum = totalAll ? (doneAll / totalAll) * 100 : 0;

    const watchGroups = GROUPS.filter(g => g.kind === 'watch');
    const readGroups = GROUPS.filter(g => g.kind === 'read');
    const [wDone, wTot] = Store.totals(watchGroups);
    const [rDone, rTot] = Store.totals(readGroups);
    const wTime = Store.timeTotals(watchGroups);
    const rTime = Store.timeTotals(readGroups);

    const chaptersDone = CHAPTERS.filter((_, i) => {
      const [a, b] = Store.totals(GROUPS.filter(g => g.ch === i));
      return b > 0 && a === b;
    }).length;
    const epDone = Store.done.has('epilogue-1');

    const favCount = Store.favorites.size;
    const ratedCount = Object.keys(Store.ratings).length;
    const notesCount = Object.keys(Store.notes).length;
    const avg = Store.averageRating();

    const nw = Store.nextWatch();
    const { item: nc, pool: comicPool } = Store.nextComic();
    const epGroup = GROUP_MAP.get('epilogue');
    const milestones = computeMilestones();
    const unlockedCount = milestones.filter(m => m.unlocked).length;

    const watchCardHTML = nw
      ? `<div class="continue-card">
          <div class="continue-cover"><img src="${esc(itemCover(nw))}" alt="${esc(nw.group.title)}"></div>
          <div class="continue-body">
            <div class="continue-top">
              <span class="lab">Up Next on Screen</span>
              <span class="dur-pill">${formatDuration(nw.minutes)}</span>
            </div>
            <h3>${esc(nw.label)}</h3>
            <p>${nw.label === nw.group.title ? nice(nw.group.sub) : nice(nw.group.title)}</p>
            <div class="continue-actions">
              <button type="button" class="primary" data-complete="${nw.id}">${ICONS.check}<span>Mark watched</span></button>
              <button type="button" data-inspect="${nw.id}">${ICONS.edit}<span>Notes</span></button>
            </div>
          </div>
        </div>`
      : `<div class="continue-card">
          <div class="continue-cover"><img src="${esc(epGroup.cover)}" alt="Epilogue"></div>
          <div class="continue-body">
            <span class="lab">${epDone ? 'Screen Journey Complete' : 'Final Curtain Ready'}</span>
            <h3>${epDone ? 'All 313 episodes, films &amp; shorts watched!' : 'Justice League Unlimited — Epilogue'}</h3>
            <p>${epDone ? 'Revisit your favorites and notes in My Archive.' : 'The finale awaits.'}</p>
            <div class="continue-actions">
              <button type="button" class="primary" data-route="${epDone ? 'archive' : 'watch'}">${epDone ? 'Open My Archive' : 'Go to Finale'}</button>
            </div>
          </div>
        </div>`;

    const comicCardHTML = nc
      ? `<div class="continue-card">
          <div class="continue-cover"><img src="${esc(itemCover(nc))}" alt="${esc(nc.label)}" onerror="this.src='${esc(nc.group.cover)}'"></div>
          <div class="continue-body">
            <div class="continue-top">
              <span class="lab">Next in Comic Vault</span>
              <span class="dur-pill">${formatDuration(nc.minutes)} read</span>
            </div>
            <h3>${esc(nc.label)}</h3>
            <p>${nice(nc.group.title)}</p>
            <div class="continue-actions">
              <button type="button" class="primary" data-complete="${nc.id}">${ICONS.check}<span>Mark read</span></button>
              <button type="button" id="shuffleComic" ${comicPool.length < 2 ? 'disabled' : ''} title="Pick another edition">${ICONS.shuffle}<span>Shuffle</span></button>
              <button type="button" data-inspect="${nc.id}" title="View cover &amp; notes" aria-label="Details">${ICONS.edit}</button>
            </div>
          </div>
        </div>`
      : `<div class="continue-card">
          <div class="continue-body">
            <span class="lab">Comic Vault Complete</span>
            <h3>Every issue across all 6 editions is read!</h3>
            <p>Browse your 226 issue cover gallery anytime in the Comic Vault.</p>
            <div class="continue-actions">
              <button type="button" class="primary" data-route="comics">Open Comic Vault</button>
            </div>
          </div>
        </div>`;

    const chapterCardsHTML = CHAPTERS.map((c, idx) => {
      const gs = GROUPS.filter(g => g.ch === idx);
      const [a, b] = Store.totals(gs);
      const [cw, cwt] = Store.totals(gs.filter(g => g.kind === 'watch'));
      const [cr, crt] = Store.totals(gs.filter(g => g.kind === 'read'));
      const chTime = Store.timeTotals(gs);
      const pct = b ? (a / b) * 100 : 0;

      return `<button type="button" class="ch-ring-card" data-open-chapter="${idx}" style="--c:${c.theme.accent}">
        <div class="ch-ring-top">
          <div class="ch-ring-title">
            <span class="lab" style="color:${c.theme.accent}">Chapter ${c.tag}</span>
            <h3>${esc(c.name)}</h3>
            <small>${formatDuration(chTime.remMins)} remaining</small>
          </div>
          <div class="ch-ring-box">
            ${ringSVG(pct, c.theme.accent, 58, 4.5)}
            <span>${pctLabel(a, b)}</span>
          </div>
        </div>
        <div class="ch-ring-bars">
          <div>
            <div class="ch-mini-row"><span>On screen</span><span>${cw} / ${cwt}</span></div>
            ${bar(cw, cwt, c.theme.accent)}
          </div>
          ${crt > 0
            ? `<div>
                <div class="ch-mini-row"><span>Comic Vault</span><span>${cr} / ${crt}</span></div>
                ${bar(cr, crt, c.theme.accent)}
              </div>`
            : `<div class="ch-mini-row"><span>Comic Vault</span><span>No comics assigned</span></div>`}
        </div>
      </button>`;
    }).join('');

    const milestonesHTML = milestones.map(m => `
      <div class="milestone-card ${m.unlocked ? 'is-unlocked' : ''}" style="--mc:${m.color}">
        <div class="milestone-ico">${m.unlocked ? ICONS.check : ICONS.shield}</div>
        <div class="milestone-body">
          <div class="milestone-top">
            <strong>${esc(m.title)}</strong>
            <span>${m.unlocked ? 'Unlocked' : esc(m.progress)}</span>
          </div>
          <small>${esc(m.desc)}</small>
        </div>
      </div>`).join('');

    const shelfItems = DCAU.PHYSICAL_LIBRARY || [];
    const videoShelf = shelfItems.filter(p => p.kind === 'video');
    const bookShelf = shelfItems.filter(p => p.kind === 'book');
    const ownedCount = shelfItems.filter(p => Store.ownedPhysical.has(p.id)).length;

    const renderShelfVolume = p => {
      const isOwned = Store.ownedPhysical.has(p.id);
      const isPulled = Store.pulledShelfId === p.id;
      const isBook = p.kind === 'book';
      const tag = p.caseType === 'uhd4k' ? '4K' : (p.caseType === 'bluray' ? 'BD' : (p.caseType === 'omnibus' ? 'OMNI' : 'COMP'));
      return `<button type="button" class="shelf-vol is-${p.caseType} ${isOwned ? 'is-owned' : ''} ${isPulled ? 'is-pulled' : ''}" data-shelf-vol="${p.id}" style="--sw:${p.thickness}px;--sc:${p.spineColor};--sa:${p.spineAccent}" aria-label="${esc(p.title)} — ${esc(p.format)}" aria-pressed="${isPulled}">
        <span class="shelf-vol-3d" aria-hidden="true">
          <span class="vol-top"></span>
          <span class="vol-spine">
            <span class="vol-spine-cap">${tag}</span>
            <span class="vol-spine-title">${esc(p.spineTitle)}</span>
            <span class="vol-spine-dot ${isOwned ? 'owned' : ''}"></span>
          </span>
          <span class="vol-front">
            <img src="${esc(p.cover)}" alt="" loading="lazy" decoding="async">
            <span class="vol-front-gloss"></span>
            ${isOwned ? '<span class="vol-owned-ribbon">OWNED</span>' : ''}
          </span>
        </span>
      </button>`;
    };

    const renderShelfDockHTML = physId => {
      const p = shelfItems.find(x => x.id === physId) || shelfItems[0];
      if (!p) return '';
      const isOwned = Store.ownedPhysical.has(p.id);
      const linked = p.groups.map(gid => DCAU.GROUP_MAP.get(gid)).filter(Boolean);
      const [pDone, pTot] = Store.totals(linked);
      return `
        <div class="shelf-dock-left">
          <div class="shelf-dock-thumb"><img src="${esc(p.cover)}" alt="${esc(p.title)}"></div>
          <div class="shelf-dock-copy">
            <span class="shelf-kind">${p.kind === 'book' ? (p.caseType === 'omnibus' ? 'Hardcover Omnibus' : 'Collected Compendium') : (p.caseType === 'uhd4k' ? '4K Ultra HD' : 'Blu-ray Box Set')}</span>
            <strong>${esc(p.title)}</strong>
            <small>${esc(p.format)} · ${pDone}/${pTot} ${p.kind === 'book' ? 'read' : 'watched'}</small>
            ${bar(pDone, pTot, isOwned ? 'var(--ok)' : 'var(--gold)')}
          </div>
        </div>
        <div class="shelf-dock-actions">
          <button type="button" class="shelf-own-btn ${isOwned ? 'active' : ''}" data-toggle-owned="${p.id}" aria-pressed="${isOwned}">
            ${ICONS.check}<span>${isOwned ? 'On My Shelf' : 'I Own This'}</span>
          </button>
          <a class="shop-link" href="${esc(p.url)}" target="_blank" rel="noopener sponsored">Own on Amazon ${ICONS.external}</a>
        </div>`;
    };

    const activePhysId = Store.pulledShelfId || Store.activeShelfId || (shelfItems[0] && shelfItems[0].id);

    root.innerHTML = `
      <div class="page-head">
        <div>
          <p class="lab">Universe Telemetry &amp; Pace</p>
          <h1>Stats &amp; Pace</h1>
          <p>Track your overall completion rings, screen and reading hours invested, up-next checkpoints, and Watchtower milestones.</p>
        </div>
        <div class="page-head-right">
          <button type="button" class="primary" data-route="tree">${ICONS.compass}<span>Open Continuity Tree</span></button>
          <button type="button" id="downloadDossierBtn">${ICONS.external}<span>Download Dossier (.png)</span></button>
          <button type="button" data-route="archive">${ICONS.starFilled}<span>My Archive</span></button>
        </div>
      </div>

      <section class="dash-summary-grid" aria-label="Key telemetry">
        <div class="dash-card">
          <div class="dash-card-head">
            <h2>Overall Completion</h2>
            <span class="lab">${doneAll} / ${totalAll}</span>
          </div>
          <div class="overall-ring-row">
            <div class="big-ring">
              ${ringSVG(pctNum, 'var(--accent)', 112, 7.5)}
              <div class="big-ring-label">
                <strong>${pctLabel(doneAll, totalAll)}</strong>
                <span>complete</span>
              </div>
            </div>
            <div class="overall-metrics">
              <div class="metric-line"><span>Watched</span><b>${wDone} / ${wTot}</b></div>
              <div class="metric-line"><span>Comics Read</span><b>${rDone} / ${rTot}</b></div>
              <div class="metric-line"><span>Chapters Cleared</span><b>${chaptersDone} / 4</b></div>
              <div class="metric-line"><span>Epilogue Finale</span><b>${epDone ? 'Watched' : 'Saved'}</b></div>
            </div>
          </div>
        </div>

        <div class="dash-card">
          <div class="dash-card-head">
            <h2>Runtime &amp; Reading Time</h2>
            <span class="lab">Estimated</span>
          </div>
          <div class="time-big">
            ${formatDuration(wTime.doneMins + rTime.doneMins)}
            <small>invested · ${formatDuration(wTime.remMins + rTime.remMins)} left</small>
          </div>
          <div class="time-stack">
            <div class="time-block">
              <div class="time-row">
                <strong>Screen Time</strong>
                <span>${formatDuration(wTime.doneMins)} watched · ${formatDuration(wTime.remMins)} left</span>
              </div>
              ${bar(wTime.doneMins, wTime.totalMins, 'var(--accent)')}
            </div>
            <div class="time-block">
              <div class="time-row">
                <strong>Comic Reading</strong>
                <span>${formatDuration(rTime.doneMins)} read · ${formatDuration(rTime.remMins)} left</span>
              </div>
              ${bar(rTime.doneMins, rTime.totalMins, 'var(--gold)')}
            </div>
          </div>
        </div>

        <div class="dash-card">
          <div class="dash-card-head">
            <h2>Personal Archive</h2>
            <span class="lab">Curated</span>
          </div>
          <div class="curate-grid">
            <div class="curate-stat"><b>${favCount}</b><span>Favorites</span></div>
            <div class="curate-stat"><b>${ratedCount}</b><span>Rated</span></div>
            <div class="curate-stat"><b>${avg ? avg.toFixed(1) + '★' : '—'}</b><span>Avg Rating</span></div>
            <div class="curate-stat"><b>${notesCount}</b><span>Notes</span></div>
          </div>
        </div>
      </section>

      <section aria-label="Pick your pace">
        <div class="sec-head">
          <div>
            <p class="lab">Pick Your Pace</p>
            <h2 class="sec-title">Continue Your Journey</h2>
          </div>
        </div>
        <div class="continue-grid">
          ${watchCardHTML}
          ${comicCardHTML}
        </div>
      </section>

      <section aria-label="Collector's Shelf">
        <div class="sec-head">
          <div>
            <p class="lab">Interactive 3D Physical Library · Hover or slide finger across spines</p>
            <h2 class="sec-title">Collector’s Shelf</h2>
          </div>
          <span class="lab" style="color:var(--gold)">${ownedCount} / ${shelfItems.length} owned</span>
        </div>

        <div class="bookcase" id="collectorBookcase">
          <div class="shelf-tier">
            <div class="shelf-tier-label"><span>Blu-ray &amp; 4K Box Sets</span><small>${videoShelf.length} Editions</small></div>
            <div class="shelf-row shelf-row-video" role="list" aria-label="Blu-ray and 4K shelf">
              ${videoShelf.map(renderShelfVolume).join('')}
            </div>
            <div class="shelf-plank" aria-hidden="true"></div>
          </div>

          <div class="shelf-tier">
            <div class="shelf-tier-label"><span>Hardcover Omnibuses &amp; Compendiums</span><small>${bookShelf.length} Editions</small></div>
            <div class="shelf-row shelf-row-book" role="list" aria-label="Comic omnibuses and compendiums shelf">
              ${bookShelf.map(renderShelfVolume).join('')}
            </div>
            <div class="shelf-plank" aria-hidden="true"></div>
          </div>

          <div class="shelf-dock" id="shelfDock">
            ${renderShelfDockHTML(activePhysId)}
          </div>
        </div>
      </section>

      <section aria-label="Chapter rings">
        <div class="sec-head">
          <div>
            <p class="lab">Era Breakdown</p>
            <h2 class="sec-title">Chapter Progress Rings</h2>
          </div>
        </div>
        <div class="dash-chapters">${chapterCardsHTML}</div>
      </section>

      <section aria-label="Watchtower Milestones">
        <div class="sec-head">
          <div>
            <p class="lab">Watchtower Commendations</p>
            <h2 class="sec-title">DCAU Milestones</h2>
          </div>
          <span class="lab" style="color:var(--gold)">${unlockedCount} / ${milestones.length} unlocked</span>
        </div>
        <div class="milestones-grid">${milestonesHTML}</div>
      </section>

      ${DCAU.Credits ? `
      <section aria-label="DCAU Creative Architects">
        <div class="sec-head">
          <div>
            <p class="lab">Behind the Animation &amp; Comics</p>
            <h2 class="sec-title">DCAU Creative Architects</h2>
          </div>
          <span class="lab">Click any creator to search their key arcs</span>
        </div>
        <div class="architects-grid">
          ${DCAU.Credits.ARCHITECTS.map(a => {
            const st = DCAU.Credits.architectStats(a.name);
            return `<button type="button" class="arch-card" data-search-creator="${esc(a.name)}" style="--ac:${a.color}">
              <div class="arch-top">
                <strong>${esc(a.name)}</strong>
                <span>${pctLabel(st.done, st.total)}</span>
              </div>
              <small>${esc(a.role)}</small>
              <div class="arch-meta">${st.done}/${st.total} key parts · ${st.arcs} canonical arcs</div>
              ${bar(st.done, st.total, a.color)}
            </button>`;
          }).join('')}
        </div>
      </section>` : ''}`;

    // Bind 3D Collector's Shelf: desktop hover-to-pull + mobile direct touch-scrubbing across spines
    const bookcase = $('collectorBookcase');
    const dock = $('shelfDock');
    if (bookcase && dock) {
      const allVols = Array.from(bookcase.querySelectorAll('[data-shelf-vol]'));

      const setPulled = id => {
        if (Store.pulledShelfId === id) return;
        Store.pulledShelfId = id;
        if (id) Store.activeShelfId = id;
        allVols.forEach(el => {
          const on = el.dataset.shelfVol === Store.pulledShelfId;
          el.classList.toggle('is-pulled', on);
          el.setAttribute('aria-pressed', String(on));
        });
        if (id) dock.innerHTML = renderShelfDockHTML(id);
      };

      allVols.forEach(btn => {
        const id = btn.dataset.shelfVol;
        btn.addEventListener('pointerenter', e => {
          if (e.pointerType === 'mouse') setPulled(id);
        });
        btn.addEventListener('focus', () => setPulled(id));
        btn.addEventListener('click', e => {
          if (btn.dataset.skipClick === '1') {
            delete btn.dataset.skipClick;
            return;
          }
          setPulled(Store.pulledShelfId === id ? null : id);
        });
      });

      // Direct horizontal finger-scrubbing right across each shelf's spines (no extra scrub bar needed!)
      bookcase.querySelectorAll('.shelf-row').forEach(row => {
        const rowVols = Array.from(row.querySelectorAll('[data-shelf-vol]'));
        if (!rowVols.length) return;
        let sx = 0, sy = 0, scrubbing = false, rowLeft = 0, rowSpan = 1;

        const pickByClientX = clientX => {
          const ratio = Math.max(0, Math.min(0.999, (clientX - rowLeft) / rowSpan));
          const idx = Math.floor(ratio * rowVols.length);
          const target = rowVols[idx];
          if (target) setPulled(target.dataset.shelfVol);
        };

        row.addEventListener('touchstart', e => {
          if (!e.touches.length) return;
          const t = e.touches[0];
          sx = t.clientX;
          sy = t.clientY;
          scrubbing = false;
          // Compute tight span across the first..last spine so edge-to-edge thumb scrub hits every edition
          const firstR = rowVols[0].getBoundingClientRect();
          const lastR = rowVols[rowVols.length - 1].getBoundingClientRect();
          rowLeft = Math.min(firstR.left, lastR.left);
          rowSpan = Math.max(80, Math.max(firstR.right, lastR.right) - rowLeft);
        }, { passive: true });

        row.addEventListener('touchmove', e => {
          if (!e.touches.length) return;
          const t = e.touches[0];
          const dx = t.clientX - sx;
          const dy = t.clientY - sy;
          if (!scrubbing) {
            if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
              scrubbing = true;
            } else {
              return;
            }
          }
          e.preventDefault();
          pickByClientX(t.clientX);
        }, { passive: false });

        row.addEventListener('touchend', () => {
          if (scrubbing) {
            rowVols.forEach(v => { v.dataset.skipClick = '1'; setTimeout(() => delete v.dataset.skipClick, 250); });
          }
          scrubbing = false;
        }, { passive: true });
      });
    }
  };

  /* ==================== 3. MY ARCHIVE VIEW (#view-archive) ==================== */
  DCAU.renderArchiveView = function renderArchiveView() {
    const { Store, ALL_ITEMS, $, esc, nice, itemCover, formatRelative } = DCAU;
    const root = $('view-archive');
    if (!root) return;

    const favCount = Store.favorites.size;
    const ratedCount = Object.keys(Store.ratings).length;
    const notesCount = Object.keys(Store.notes).length;
    const tab = Store.archiveTab;

    let items = [];
    if (tab === 'favorites') {
      items = ALL_ITEMS.filter(i => Store.favorites.has(i.id));
    } else if (tab === 'rated') {
      items = ALL_ITEMS
        .filter(i => Store.ratings[i.id])
        .sort((a, b) => (Store.ratings[b.id] || 0) - (Store.ratings[a.id] || 0));
    } else if (tab === 'notes') {
      items = ALL_ITEMS.filter(i => Store.notes[i.id]);
    } else {
      items = ALL_ITEMS
        .filter(i => Store.done.has(i.id))
        .sort((a, b) => (Store.completedAt[b.id] || 0) - (Store.completedAt[a.id] || 0))
        .slice(0, 48);
    }

    const tabs = [
      ['favorites', `★ Favorites (${favCount})`],
      ['rated', `Top Rated (${ratedCount})`],
      ['notes', `Personal Notes (${notesCount})`],
      ['activity', 'Recent Activity']
    ];

    const emptyMsgs = {
      favorites: 'No favorites saved yet. Click ★ on any episode, film, or comic cover to build your personal best-of shelf.',
      rated: 'No ratings yet. Click any episode or comic cover to open the detail drawer and award 1–5 stars.',
      notes: 'No personal notes yet. Open any episode or comic cover to save quotes, impressions, or trivia.',
      activity: 'No completions logged yet. Check off your first episode or comic to start your timeline!'
    };

    const gridHTML = items.length
      ? `<div class="archive-grid">${items.map(item => {
          const stars = Store.ratings[item.id] || 0;
          const note = Store.notes[item.id] || '';
          const ts = Store.completedAt[item.id];
          const starStr = stars ? '★'.repeat(stars) + '☆'.repeat(5 - stars) : '';
          return `<button type="button" class="hl-item" data-inspect="${item.id}">
            <div class="continue-cover"><img src="${esc(itemCover(item))}" alt="${esc(item.label)}" loading="lazy" onerror="this.src='${esc(item.group.cover)}'"></div>
            <div class="hl-body">
              <strong>${esc(item.label)}</strong>
              <small>${nice(item.group.title)}${ts ? ' · ' + formatRelative(ts) : ''}</small>
              ${starStr ? `<span class="hl-stars">${starStr}</span>` : ''}
              ${note ? `<p class="hl-note-preview">${esc(note)}</p>` : ''}
            </div>
          </button>`;
        }).join('')}</div>`
      : `<div class="empty">${emptyMsgs[tab]}</div>`;

    root.innerHTML = `
      <div class="page-head">
        <div>
          <p class="lab">Personal Collection</p>
          <h1>My Archive</h1>
          <p>Every favorite episode and comic cover, your top-rated standouts, your personal viewing journal, and your recent completion history.</p>
        </div>
        <div class="page-head-right">
          <div class="seg" role="tablist">
            ${tabs.map(([id, label]) => `<button type="button" role="tab" data-archive-tab="${id}" class="${tab === id ? 'selected' : ''}" aria-selected="${tab === id}">${label}</button>`).join('')}
          </div>
        </div>
      </div>
      ${gridHTML}`;
  };

  /* ==================== 4. COLLECTOR'S EDITION WATCHTOWER DOSSIER POSTER (.PNG) ==================== */
  DCAU.exportDossierPNG = async function exportDossierPNG() {
    const { Store, CHAPTERS, GROUPS, ALL_ITEMS, formatDuration } = DCAU;
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (e) {}
    }
    const W = 1200, H = 675;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const [doneAll, totalAll] = Store.totals(GROUPS);
    const pct = totalAll ? doneAll / totalAll : 0;
    const pctStr = totalAll ? `${Math.round(pct * 100)}%` : '0%';
    const [wDone, wTot] = Store.totals(GROUPS.filter(g => g.kind === 'watch'));
    const [rDone, rTot] = Store.totals(GROUPS.filter(g => g.kind === 'read'));
    const wTime = Store.timeTotals(GROUPS.filter(g => g.kind === 'watch'));
    const rTime = Store.timeTotals(GROUPS.filter(g => g.kind === 'read'));
    const milestones = computeMilestones();
    const unlocked = milestones.filter(m => m.unlocked);
    const topRated = ALL_ITEMS
      .filter(i => Store.ratings[i.id] >= 4 || Store.favorites.has(i.id))
      .sort((a, b) => (Store.ratings[b.id] || 0) - (Store.ratings[a.id] || 0))
      .slice(0, 4);

    // Background obsidian gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#08090e');
    bg.addColorStop(0.55, '#11121b');
    bg.addColorStop(1, '#1d1115');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle Art Deco radial glow behind ring
    const glow = ctx.createRadialGradient(220, 338, 18, 220, 338, 290);
    glow.addColorStop(0, 'rgba(239, 99, 86, 0.28)');
    glow.addColorStop(1, 'rgba(239, 99, 86, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Subtle Gotham Art Deco skyline along bottom edge
    ctx.fillStyle = 'rgba(255, 255, 255, 0.032)';
    const towers = [
      [34, 86, 46], [88, 128, 36], [132, 74, 52], [192, 146, 38], [238, 92, 48],
      [294, 62, 60], [362, 114, 42], [412, 82, 54], [474, 134, 34], [516, 70, 58],
      [584, 108, 44], [636, 152, 36], [680, 88, 52], [740, 120, 40], [788, 66, 62],
      [858, 118, 44], [910, 82, 52], [970, 142, 38], [1016, 96, 48], [1072, 124, 42], [1120, 74, 46]
    ];
    for (const [bx, bh, bw] of towers) {
      ctx.fillRect(bx, H - 24 - bh, bw, bh);
      ctx.fillRect(bx + bw / 2 - 1.5, H - 24 - bh - 18, 3, 18);
    }

    // Art Deco double-line gold frame + corner diamond ornaments
    ctx.strokeStyle = 'rgba(240, 190, 91, 0.48)';
    ctx.lineWidth = 2;
    ctx.strokeRect(22, 22, W - 44, H - 44);
    ctx.strokeStyle = 'rgba(240, 190, 91, 0.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(31, 31, W - 62, H - 62);

    const drawDiamond = (dx, dy, s) => {
      ctx.beginPath();
      ctx.moveTo(dx, dy - s);
      ctx.lineTo(dx + s, dy);
      ctx.lineTo(dx, dy + s);
      ctx.lineTo(dx - s, dy);
      ctx.closePath();
      ctx.fillStyle = '#f0be5b';
      ctx.fill();
    };
    drawDiamond(22, 22, 5);
    drawDiamond(W - 22, 22, 5);
    drawDiamond(22, H - 22, 5);
    drawDiamond(W - 22, H - 22, 5);

    // Header in signature Ostrich Sans Inline
    ctx.fillStyle = '#f0be5b';
    ctx.font = '700 12.5px "Instrument Sans", system-ui, sans-serif';
    ctx.fillText('WATCHTOWER DOSSIER  ·  CANONICAL DCAU ARCHIVE', 58, 70);

    ctx.fillStyle = '#f5f2eb';
    ctx.font = '400 58px "Ostrich Sans Inline", "Big Shoulders Display", Impact, sans-serif';
    ctx.fillText('THE ANIMATED UNIVERSE', 58, 128);

    ctx.fillStyle = '#9b9aa6';
    ctx.font = '500 14.5px "Instrument Sans", system-ui, sans-serif';
    ctx.fillText(`Progress Report · ${new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}  ·  dcauvault.com`, 58, 156);

    // Stamp DC Bullet Crest in top-right corner
    await new Promise(resolve => {
      const logo = new Image();
      logo.onload = () => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(1102, 98, 38, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(240, 190, 91, 0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.drawImage(logo, 1068, 64, 68, 68);
        ctx.restore();
        resolve();
      };
      logo.onerror = resolve;
      logo.src = 'assets/images/dc-bullet.png';
    });

    // Big Circular Completion Ring (left column)
    const cx = 220, cy = 342, rad = 112;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 14;
    ctx.stroke();

    if (pct > 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.strokeStyle = '#ef6356';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5f2eb';
    ctx.font = '800 66px "Big Shoulders Display", Impact, sans-serif';
    ctx.fillText(pctStr, cx, cy + 16);
    ctx.fillStyle = '#9b9aa6';
    ctx.font = '600 13.5px "Instrument Sans", system-ui, sans-serif';
    ctx.fillText(`${doneAll} OF ${totalAll} CHECKPOINTS`, cx, cy + 44);

    ctx.fillStyle = '#f0be5b';
    ctx.font = '800 24px "Big Shoulders Display", Impact, sans-serif';
    ctx.fillText(`${formatDuration(wTime.doneMins + rTime.doneMins)} INVESTED`, cx, 498);
    ctx.fillStyle = '#9b9aa6';
    ctx.font = '500 14px "Instrument Sans", system-ui, sans-serif';
    ctx.fillText(`${wDone}/${wTot} On Screen  ·  ${rDone}/${rTot} Comics Read`, cx, 524);
    ctx.textAlign = 'left';

    // Middle-Right: Four Chapters Breakdown
    const rx = 420;
    ctx.fillStyle = '#f0be5b';
    ctx.font = '700 12px "Instrument Sans", system-ui, sans-serif';
    ctx.fillText('FOUR CHAPTERS', rx, 206);

    CHAPTERS.forEach((c, idx) => {
      const y = 236 + idx * 66;
      const gs = GROUPS.filter(g => g.ch === idx);
      const [a, b] = Store.totals(gs);
      const cp = b ? a / b : 0;

      ctx.fillStyle = '#f5f2eb';
      ctx.font = '800 22px "Big Shoulders Display", Impact, sans-serif';
      ctx.fillText(`CHAPTER ${c.tag}  ·  ${c.name.toUpperCase()}`, rx, y);

      ctx.fillStyle = '#9b9aa6';
      ctx.font = '600 13px "Instrument Sans", system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${a}/${b} (${Math.round(cp * 100)}%)`, 1138, y);
      ctx.textAlign = 'left';

      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(rx, y + 12, 718, 9);
      ctx.fillStyle = c.theme.accent;
      ctx.fillRect(rx, y + 12, Math.max(cp > 0 ? 6 : 0, Math.round(718 * cp)), 9);
    });

    // Bottom Right: Milestones + Favorites
    ctx.fillStyle = '#f0be5b';
    ctx.font = '700 12px "Instrument Sans", system-ui, sans-serif';
    ctx.fillText(`WATCHTOWER MILESTONES (${unlocked.length}/${milestones.length} UNLOCKED)`, rx, 514);

    ctx.fillStyle = '#d5cfc5';
    ctx.font = '500 14px "Instrument Sans", system-ui, sans-serif';
    const msText = unlocked.length
      ? unlocked.map(m => '✓ ' + m.title).join('   ·   ')
      : 'Check off your first episode or comic to unlock Watchtower milestones.';
    ctx.fillText(msText.slice(0, 96), rx, 542);

    if (topRated.length) {
      ctx.fillStyle = '#f0be5b';
      ctx.font = '700 12px "Instrument Sans", system-ui, sans-serif';
      ctx.fillText('HALL OF FAME PICKS', rx, 582);
      ctx.fillStyle = '#f5f2eb';
      ctx.font = '500 14px "Instrument Sans", system-ui, sans-serif';
      const picks = topRated.map(i => `★ ${i.shortTitle}`).join('   ·   ');
      ctx.fillText(picks.slice(0, 96), rx, 608);
    }

    try {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'DCAU-Watchtower-Dossier.png';
      a.click();
      DCAU.App.toast('Watchtower Dossier poster downloaded (.png)!');
    } catch (e) {
      DCAU.App.toast('Unable to export PNG in this browser.');
    }
  };
})(window);
