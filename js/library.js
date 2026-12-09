/* Unified Chapter Hub + Episodes Screening Room + Visual 226-Issue Comic Vault Cover Gallery */
(function (global) {
  'use strict';
  const DCAU = (global.DCAU = global.DCAU || {});

  function matchesStatus(item, filter) {
    const { Store, ITEM_ARC_MAP } = DCAU;
    if (filter === 'remaining') return !Store.done.has(item.id);
    if (filter === 'done') return Store.done.has(item.id);
    if (filter === 'arcs') return Boolean(ITEM_ARC_MAP && ITEM_ARC_MAP.has(item.id));
    if (filter === 'favorites') return Store.favorites.has(item.id);
    if (filter === 'rated') return Boolean(Store.ratings[item.id]);
    if (filter === 'notes') return Boolean(Store.notes[item.id]);
    return true;
  }

  function renderThreadDotsHTML(itemId) {
    const { Store, ITEM_ARC_MAP, ReadingTree, esc } = DCAU;
    if (!ITEM_ARC_MAP) return '';
    const info = ITEM_ARC_MAP.get(itemId);
    if (!info || !info.threads.length) return '';
    const shielded = Store.spoilerShield && ReadingTree && ReadingTree.isArcRedacted(info.arcId) && info.arc.spoiler;
    if (shielded) {
      return `<span class="arc-thread-dots is-classified" title="Key Continuity Arc — Classified while Spoiler Shield is ON"><i style="background:var(--gold)"></i></span>`;
    }
    const tip = `${info.arc.title} · ${info.threads.map(t => t.label).join(', ')}`;
    return `<span class="arc-thread-dots" title="Key Continuity Arc: ${esc(tip)}">${info.threads.slice(0, 3).map(t => `<i style="background:${t.color}"></i>`).join('')}</span>`;
  }

  function matchesSearch(item, q) {
    if (!q) return true;
    const note = (DCAU.Store.notes[item.id] || '').toLowerCase();
    const arcInfo = DCAU.ITEM_ARC_MAP ? DCAU.ITEM_ARC_MAP.get(item.id) : null;
    const arcStr = arcInfo ? `${arcInfo.arc.title} ${arcInfo.threads.map(t => t.label).join(' ')}`.toLowerCase() : '';
    return (
      item.label.toLowerCase().includes(q) ||
      item.group.title.toLowerCase().includes(q) ||
      item.group.sub.toLowerCase().includes(q) ||
      note.includes(q) ||
      arcStr.includes(q)
    );
  }

  let searchDebounceTimer = null;

  /* Reusable Watch Series Block */
  function renderWatchGroupBlock(g, filter, q) {
    const { Store, CHAPTERS, esc, nice, bar, coverHTML, formatDuration, ICONS } = DCAU;
    const items = g.items
      .map(i => DCAU.ITEM_MAP.get(i.id))
      .filter(item => matchesStatus(item, filter) && matchesSearch(item, q));

    if (!items.length) return '';

    const doneCnt = Store.groupDoneCount(g);
    const len = g.items.length;
    const isOpen = Store.openWatchGroups.has(g.id) || Boolean(q) || filter !== 'all';
    const chColor = g.ch === 4 ? 'var(--gold)' : CHAPTERS[g.ch].theme.accent;
    const remMins = (len - doneCnt) * g.minutesPerItem;

    const cardsHTML = items.map(item => {
      const isDone = Store.done.has(item.id);
      const isFav = Store.favorites.has(item.id);
      const rating = Store.ratings[item.id] || 0;
      const hasNote = Boolean(Store.notes[item.id]);

      const badges = [];
      const dots = renderThreadDotsHTML(item.id);
      if (dots) badges.push(dots);
      if (rating) badges.push(`<span class="mini-pill">${ICONS.starFilled}${rating}</span>`);
      if (hasNote) badges.push(`<span class="mini-pill note-pill">${ICONS.note}</span>`);

      return `<div class="ep-card ${isDone ? 'done' : ''} ${dots ? 'is-key-arc' : ''}">
        <input type="checkbox" data-item="${item.id}" ${isDone ? 'checked' : ''} aria-label="Mark ${esc(item.label)} watched">
        <button type="button" class="ep-open" data-inspect="${item.id}" title="${esc(item.label)} — Notes &amp; rating">
          ${item.episodeNum ? `<span class="ep-num">${String(item.episodeNum).padStart(2, '0')}</span>` : ''}
          <span class="ep-title">${esc(item.shortTitle)}</span>
        </button>
        ${badges.length ? `<span class="item-badges">${badges.join('')}</span>` : ''}
        <button type="button" class="item-fav-btn ${isFav ? 'active' : ''}" data-fav="${item.id}" title="Toggle favorite" aria-label="Toggle favorite">
          ${isFav ? ICONS.starFilled : ICONS.starOutline}
        </button>
      </div>`;
    }).join('');

    return `<details class="series-block ${doneCnt === len ? 'complete' : ''}" data-watch-group="${g.id}" style="--c:${chColor}" ${isOpen ? 'open' : ''}>
      <summary>
        ${coverHTML(g)}
        <div class="series-meta">
          <div class="series-title-line">
            <strong>${nice(g.title)}</strong>
            <span class="media-tag">${esc(g.mediaBadge)}</span>
          </div>
          <small>${nice(g.sub)} · ${doneCnt === len ? formatDuration(len * g.minutesPerItem) + ' complete' : formatDuration(remMins) + ' remaining'}</small>
        </div>
        <div class="series-progress">
          <span><b>${doneCnt}</b> / ${len}</span>
          ${bar(doneCnt, len, doneCnt === len ? 'var(--ok)' : chColor)}
        </div>
        ${ICONS.chevronDown}
      </summary>
      <div class="series-body">
        <div class="group-actions">
          <button type="button" class="primary" data-next="${g.id}" ${doneCnt === len ? 'disabled' : ''}>${ICONS.check}<span>Mark next watched</span></button>
          <button type="button" data-all="${g.id}">${doneCnt === len ? 'Uncheck series' : 'Complete series'}</button>
          ${g.source ? `<a href="${esc(g.source)}" target="_blank" rel="noopener">Episode listing ${ICONS.external}</a>` : ''}
        </div>
        <div class="ep-grid">${cardsHTML}</div>
        ${g.note ? `<p class="note">${esc(g.note)}</p>` : ''}
      </div>
    </details>`;
  }

  /* Reusable Comic Edition Cover Gallery Block */
  function renderComicEditionBlock(g, filter, q, previewLimit = 0) {
    const { Store, esc, nice, coverHTML, formatDuration, itemCover, issueBadgeText, ICONS } = DCAU;
    const allMatching = g.items
      .map(i => DCAU.ITEM_MAP.get(i.id))
      .filter(item => item && matchesStatus(item, filter) && matchesSearch(item, q));

    if (!allMatching.length) return '';

    const isCapped = previewLimit > 0 && !q && filter === 'all' && !Store.expandedComicEditions.has(g.id) && allMatching.length > previewLimit;
    const items = isCapped ? allMatching.slice(0, previewLimit) : allMatching;
    const hiddenCount = allMatching.length - items.length;

    const d = Store.groupDoneCount(g);
    const len = g.items.length;

    let galleryHTML = '';
    if (Store.comicView === 'list') {
      galleryHTML = `<div class="ep-grid">${items.map(item => {
        const isDone = Store.done.has(item.id);
        const isFav = Store.favorites.has(item.id);
        const rating = Store.ratings[item.id] || 0;
        const hasNote = Boolean(Store.notes[item.id]);
        const badges = [];
        const dots = renderThreadDotsHTML(item.id);
        if (dots) badges.push(dots);
        if (rating) badges.push(`<span class="mini-pill">${ICONS.starFilled}${rating}</span>`);
        if (hasNote) badges.push(`<span class="mini-pill note-pill">${ICONS.note}</span>`);
        return `<div class="ep-card ${isDone ? 'done' : ''} ${dots ? 'is-key-arc' : ''}">
          <input type="checkbox" data-item="${item.id}" ${isDone ? 'checked' : ''} aria-label="Mark ${esc(item.label)} read">
          <button type="button" class="ep-open" data-inspect="${item.id}">
            <span class="ep-title">${esc(item.label)}</span>
          </button>
          ${badges.length ? `<span class="item-badges">${badges.join('')}</span>` : ''}
          <button type="button" class="item-fav-btn ${isFav ? 'active' : ''}" data-fav="${item.id}" aria-label="Toggle favorite">
            ${isFav ? ICONS.starFilled : ICONS.starOutline}
          </button>
        </div>`;
      }).join('')}</div>`;
    } else {
      galleryHTML = `<div class="cover-wall ${Store.comicSize === 'lg' ? 'size-lg' : ''}">${items.map(item => {
        const isDone = Store.done.has(item.id);
        const isFav = Store.favorites.has(item.id);
        const rating = Store.ratings[item.id] || 0;
        const hasNote = Boolean(Store.notes[item.id]);
        const coverSrc = itemCover(item);
        const badge = issueBadgeText(item);

        return `<article class="comic-card ${isDone ? 'is-done' : ''}">
          <div class="comic-cover-wrap" data-inspect="${item.id}" role="button" tabindex="0" aria-label="Inspect ${esc(item.label)} from ${esc(g.title)}">
            <div class="comic-cover-fallback">${esc(item.label)}</div>
            <img class="comic-cover-img" src="${esc(coverSrc)}" alt="${esc(g.title)} — ${esc(item.label)}" loading="lazy" decoding="async"
              onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${esc(g.cover)}'}else{this.style.display='none'}">
            <span class="comic-issue-badge">${esc(badge)}</span>
            <button type="button" class="comic-check-btn ${isDone ? 'done' : ''}" data-complete="${item.id}" title="${isDone ? 'Mark unread' : 'Mark read'}" aria-label="${isDone ? 'Mark unread' : 'Mark read'}">
              ${ICONS.check}
            </button>
            <div class="comic-cover-bottom">
              <div class="comic-pills">
                ${renderThreadDotsHTML(item.id)}
                ${rating ? `<span class="cover-pill">${ICONS.starFilled}${rating}</span>` : ''}
                ${hasNote ? `<span class="cover-pill note-p">${ICONS.note}</span>` : ''}
              </div>
              <button type="button" class="comic-fav-btn ${isFav ? 'active' : ''}" data-fav="${item.id}" title="${isFav ? 'Remove favorite' : 'Favorite'}" aria-label="Toggle favorite">
                ${isFav ? ICONS.starFilled : ICONS.starOutline}
              </button>
            </div>
          </div>
          <div class="comic-caption">
            <button type="button" class="comic-caption-btn" data-inspect="${item.id}">${esc(item.label)}</button>
            <small>${nice(g.title)}</small>
          </div>
        </article>`;
      }).join('')}</div>`;
    }

    return `<section class="vault-edition-block" data-comic-group="${g.id}">
      <div class="vault-edition-head">
        <div class="vault-edition-left">
          ${coverHTML(g)}
          <div>
            <h2>${nice(g.title)}</h2>
            <small>${nice(g.sub)} · <strong>${d} of ${len}</strong> read · ${formatDuration((len - d) * g.minutesPerItem)} left</small>
          </div>
        </div>
        <div class="vault-edition-actions">
          <button type="button" class="primary" data-next="${g.id}" ${d === len ? 'disabled' : ''}>${ICONS.check}<span>Mark next read</span></button>
          <button type="button" data-all="${g.id}">${d === len ? 'Uncheck edition' : 'Complete edition'}</button>
          ${g.source ? `<a href="${esc(g.source)}" target="_blank" rel="noopener" style="font-size:12.5px;padding:0 6px">Contents ${ICONS.external}</a>` : ''}
        </div>
      </div>
      ${galleryHTML}
      ${isCapped ? `<div class="vault-edition-more"><button type="button" data-expand-comic-edition="${g.id}">Show all ${allMatching.length} issues (+${hiddenCount} more)</button></div>` : ''}
      ${g.note ? `<p class="note">${esc(g.note)}</p>` : ''}
    </section>`;
  }

  /* ==================== UNIFIED CHAPTER HUB (WATCH + COMICS FOR ONE ERA) ==================== */
  DCAU.renderChapterView = function renderChapterView() {
    const { Store, CHAPTERS, GROUPS, $, esc, nice, pctLabel, ringSVG, formatDuration, ICONS } = DCAU;
    const root = $('view-chapter');
    if (!root) return;

    const idx = Store.activeChapter;
    const ch = CHAPTERS[idx];
    if (!ch) return;

    const chGroups = GROUPS.filter(g => g.ch === idx);
    const watchGroups = chGroups.filter(g => g.kind === 'watch');
    const readGroups = chGroups.filter(g => g.kind === 'read');

    const [totDone, totAll] = Store.totals(chGroups);
    const [wDone, wTot] = Store.totals(watchGroups);
    const [rDone, rTot] = Store.totals(readGroups);
    const wTime = Store.timeTotals(watchGroups);
    const rTime = Store.timeTotals(readGroups);
    const pctNum = totAll ? (totDone / totAll) * 100 : 0;

    // If this chapter has no comics and tab was 'read', reset cleanly to 'all'
    if (!readGroups.length && Store.chapterTab === 'read') Store.chapterTab = 'all';

    const q = Store.chapterSearch.toLowerCase().trim();
    const filter = Store.chapterFilter;

    const sectionTabs = [
      ['all', `All (${totDone}/${totAll})`],
      ['watch', `On Screen (${wDone}/${wTot})`],
      ...(readGroups.length ? [['read', `Comic Vault (${rDone}/${rTot})`]] : [])
    ];

    const filterPills = [
      ['all', 'All'],
      ['remaining', 'Unfinished'],
      ['arcs', '◆ Key Arcs'],
      ['done', 'Completed'],
      ['favorites', '★ Favorites'],
      ['notes', 'Notes']
    ];

    const buildChapterResults = queryStr => {
      const ql = queryStr.toLowerCase().trim();
      const cap = Store.comicView === 'wall' ? 12 : 0;
      const wb = watchGroups.map(g => renderWatchGroupBlock(g, filter, ql)).join('');
      const cb = readGroups.map(g => renderComicEditionBlock(g, filter, ql, cap)).join('');
      return `
        ${Store.chapterTab !== 'read' ? `
          <section class="series-stack" aria-label="On Screen in Chapter ${ch.tag}">
            <div class="chapter-section-divider">
              <h2>On Screen · Viewing Order</h2>
              <small>${wDone} / ${wTot} watched · ${formatDuration(wTime.remMins)} remaining</small>
            </div>
            ${wb || '<div class="empty">No matching episodes, films, or shorts in this chapter.</div>'}
          </section>` : ''}

        ${Store.chapterTab !== 'watch' ? `
          <section class="series-stack" aria-label="Comic Reading in Chapter ${ch.tag}">
            <div class="chapter-section-divider">
              <h2>Comic Vault · Reading Companion</h2>
              <small>${readGroups.length ? `${rDone} / ${rTot} issues read · ${formatDuration(rTime.remMins)} remaining` : 'No comics assigned to this era'}</small>
            </div>
            ${readGroups.length
              ? (cb || '<div class="empty">No matching comic issues in this chapter.</div>')
              : '<div class="empty">No comics are assigned to Chapter III — enjoy the full Justice League &amp; Justice League Unlimited run!</div>'}
          </section>` : ''}`;
    };

    root.innerHTML = `
      <div class="chapter-topbar">
        <button type="button" data-route="home">${ICONS.arrowLeft}<span>All Chapters</span></button>
        <div class="pill-strip" role="group" aria-label="Switch chapter">
          ${CHAPTERS.map((c, i) => `<button type="button" class="pill-btn ${i === idx ? 'active' : ''}" data-open-chapter="${i}">${c.tag}. ${esc(c.name)}</button>`).join('')}
        </div>
      </div>

      <header class="chapter-hub-hero" style="--c:${ch.theme.accent}">
        <div class="chapter-hub-poster">
          <img class="${ch.art}" src="${ch.artwork.src}" alt="${esc(ch.artwork.alt)}" draggable="false">
        </div>
        <div class="chapter-hub-copy">
          <span class="lab" style="color:${ch.theme.accent}">Chapter ${ch.tag} · ${nice(ch.period)}</span>
          <h1>${esc(ch.name)}</h1>
          <p>${esc(ch.desc)}</p>
          <div class="chapter-hub-stats">
            <span class="pill-chip">${ICONS.play} ${wDone}/${wTot} watched · ${formatDuration(wTime.remMins)} left</span>
            ${readGroups.length
              ? `<span class="pill-chip">${ICONS.book} ${rDone}/${rTot} comic issues · ${formatDuration(rTime.remMins)} left</span>`
              : `<span class="pill-chip">${ICONS.book} No comics assigned to this era</span>`}
          </div>
        </div>
        <div class="chapter-hub-ring">
          ${ringSVG(pctNum, ch.theme.accent, 92, 6.5)}
          <div class="chapter-hub-ring-label">
            <strong>${pctLabel(totDone, totAll)}</strong>
            <span>chapter</span>
          </div>
        </div>
      </header>

      <div class="toolbar">
        <div class="toolbar-row">
          <div class="seg" role="tablist" aria-label="Chapter section">
            ${sectionTabs.map(([val, label]) => `<button type="button" role="tab" class="${Store.chapterTab === val ? 'selected' : ''}" data-chapter-tab="${val}" aria-selected="${Store.chapterTab === val}">${label}</button>`).join('')}
          </div>
          <div class="page-head-right">
            ${readGroups.length && Store.chapterTab !== 'watch' ? `
              <div class="seg" role="group" aria-label="Comic display">
                <button type="button" class="${Store.comicView === 'wall' ? 'selected' : ''}" data-comic-view="wall">Covers</button>
                <button type="button" class="${Store.comicView === 'list' ? 'selected' : ''}" data-comic-view="list">List</button>
              </div>` : ''}
          </div>
        </div>

        <div class="toolbar-row">
          <div class="seg" role="group" aria-label="Filter items">
            ${filterPills.map(([val, label]) => `<button type="button" class="${Store.chapterFilter === val ? 'selected' : ''}" data-chapter-filter="${val}">${label}</button>`).join('')}
          </div>
          <div class="search-box">
            <svg class="search-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            <input id="chapterSearchInput" class="inline-search" type="search" value="${esc(Store.chapterSearch)}" placeholder="Search episodes, arcs, comics, or notes…" aria-label="Search this chapter">
          </div>
        </div>
      </div>

      <div id="chapterResultsHost" class="series-stack">${buildChapterResults(Store.chapterSearch)}</div>`;

    const bindChapterDetails = () => {
      root.querySelectorAll('details[data-watch-group]').forEach(el => {
        el.addEventListener('toggle', () => {
          if (!Store.chapterSearch && Store.chapterFilter === 'all') {
            if (el.open) Store.openWatchGroups.add(el.dataset.watchGroup);
            else Store.openWatchGroups.delete(el.dataset.watchGroup);
          }
        });
      });
    };
    bindChapterDetails();

    const inp = $('chapterSearchInput');
    if (inp) {
      inp.addEventListener('input', e => {
        Store.chapterSearch = e.target.value;
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => {
          const host = $('chapterResultsHost');
          if (host) {
            host.innerHTML = buildChapterResults(Store.chapterSearch);
            bindChapterDetails();
          }
        }, 90);
      });
    }
  };

  /* ==================== SCREENING ROOM (ALL EPISODES, FILMS & SHORTS) ==================== */
  DCAU.renderWatchView = function renderWatchView() {
    const { Store, GROUPS, CHAPTERS, $, esc, formatDuration } = DCAU;
    const root = $('view-watch');
    if (!root) return;

    const allWatch = GROUPS.filter(g => g.kind === 'watch');
    const [wDone, wTot] = Store.totals(allWatch);
    const wTime = Store.timeTotals(allWatch);

    const eraGroups = Store.watchEra === 'all'
      ? allWatch
      : allWatch.filter(g => g.ch === Number(Store.watchEra));

    const q = Store.watchSearch.toLowerCase().trim();
    const allOpen = eraGroups.length > 0 && eraGroups.every(g => Store.openWatchGroups.has(g.id));

    const eraPills = [
      ['all', 'All Eras'],
      ...CHAPTERS.map((c, idx) => [String(idx), `${c.tag}. ${c.name}`]),
      ['4', '★ Epilogue']
    ];

    const filterPills = [
      ['all', 'All'],
      ['remaining', 'Unwatched'],
      ['arcs', '◆ Key Arcs'],
      ['done', 'Watched'],
      ['favorites', '★ Favorites'],
      ['rated', 'Rated'],
      ['notes', 'Notes']
    ];

    const buildWatchResults = queryStr => {
      const ql = queryStr.toLowerCase().trim();
      return eraGroups.map(g => renderWatchGroupBlock(g, Store.watchFilter, ql)).join('')
        || '<div class="empty">No matching episodes, films, or shorts for this filter.</div>';
    };

    root.innerHTML = `
      <div class="page-head">
        <div>
          <p class="lab">Canonical Viewing Order</p>
          <h1>Episodes &amp; Films</h1>
          <p>${wDone} of ${wTot} watched · ${formatDuration(wTime.doneMins)} invested · ${formatDuration(wTime.remMins)} remaining across all shows, features, and shorts.</p>
        </div>
        <div class="page-head-right">
          <button type="button" id="toggleAllWatchGroups" data-mode="${allOpen ? 'collapse' : 'expand'}">${allOpen ? 'Collapse all' : 'Expand all'}</button>
        </div>
      </div>

      <div class="toolbar">
        <div class="pill-strip" role="group" aria-label="Filter by era">
          ${eraPills.map(([val, label]) => `<button type="button" class="pill-btn ${String(Store.watchEra) === val ? 'active' : ''}" data-watch-era="${val}">${label}</button>`).join('')}
        </div>
        <div class="toolbar-row">
          <div class="seg" role="group" aria-label="Filter watch status">
            ${filterPills.map(([val, label]) => `<button type="button" class="${Store.watchFilter === val ? 'selected' : ''}" data-watch-filter="${val}">${label}</button>`).join('')}
          </div>
          <div class="search-box">
            <svg class="search-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            <input id="watchSearchInput" class="inline-search" type="search" value="${esc(Store.watchSearch)}" placeholder="Filter episodes, story threads, or notes…" aria-label="Filter episodes">
          </div>
        </div>
      </div>

      <div class="series-stack" id="watchLists">
        ${buildWatchResults(Store.watchSearch)}
      </div>`;

    const bindWatchDetails = () => {
      root.querySelectorAll('details[data-watch-group]').forEach(el => {
        el.addEventListener('toggle', () => {
          if (!Store.watchSearch && Store.watchFilter === 'all') {
            if (el.open) Store.openWatchGroups.add(el.dataset.watchGroup);
            else Store.openWatchGroups.delete(el.dataset.watchGroup);
          }
        });
      });
    };
    bindWatchDetails();

    const inp = $('watchSearchInput');
    if (inp) {
      inp.addEventListener('input', e => {
        Store.watchSearch = e.target.value;
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => {
          const host = $('watchLists');
          if (host) {
            host.innerHTML = buildWatchResults(Store.watchSearch);
            bindWatchDetails();
          }
        }, 90);
      });
    }
  };

  /* ==================== VISUAL COMIC VAULT (ALL 226 REAL ISSUE COVERS) ==================== */
  DCAU.renderComicsView = function renderComicsView() {
    const { Store, GROUPS, $, esc, nice, bar, formatDuration } = DCAU;
    const root = $('view-comics');
    if (!root) return;

    const allRead = GROUPS.filter(g => g.kind === 'read');
    const [rDone, rTot] = Store.totals(allRead);
    const rTime = Store.timeTotals(allRead);

    const activeEditions = Store.comicEdition === 'all'
      ? allRead
      : allRead.filter(g => g.id === Store.comicEdition);

    const q = Store.comicSearch.toLowerCase().trim();

    const editionShelfHTML = `
      <button type="button" class="edition-chip ${Store.comicEdition === 'all' ? 'active' : ''}" data-comic-edition="all">
        <div class="edition-thumb"><img src="assets/images/covers/ba.webp" alt="All Comic Editions"></div>
        <div class="edition-chip-info">
          <strong>All Collected Editions</strong>
          <small>${rDone} / ${rTot} issues</small>
          ${bar(rDone, rTot, 'var(--accent)')}
        </div>
      </button>
      ${allRead.map(g => {
        const d = Store.groupDoneCount(g);
        const len = g.items.length;
        return `<button type="button" class="edition-chip ${Store.comicEdition === g.id ? 'active' : ''}" data-comic-edition="${g.id}">
          <div class="edition-thumb"><img src="${esc(g.cover)}" alt="${esc(g.title)}"></div>
          <div class="edition-chip-info">
            <strong>${nice(g.title)}</strong>
            <small>${d} / ${len} issues</small>
            ${bar(d, len, d === len ? 'var(--ok)' : 'var(--accent)')}
          </div>
        </button>`;
      }).join('')}`;

    const filterPills = [
      ['all', 'All Issues'],
      ['remaining', 'Unread'],
      ['arcs', '◆ Key Tie-Ins'],
      ['done', 'Read'],
      ['favorites', '★ Favorites'],
      ['rated', 'Rated'],
      ['notes', 'Notes']
    ];

    const buildComicResults = queryStr => {
      const ql = queryStr.toLowerCase().trim();
      const cap = Store.comicEdition === 'all' && Store.comicView === 'wall' ? 12 : 0;
      return activeEditions.map(g => renderComicEditionBlock(g, Store.comicFilter, ql, cap)).join('')
        || '<div class="empty">No matching comic issues for this filter.</div>';
    };

    root.innerHTML = `
      <div class="page-head">
        <div>
          <p class="lab">Collected Editions &amp; Issue Gallery</p>
          <h1>Comic Vault</h1>
          <p>${rDone} of ${rTot} issues read · ${formatDuration(rTime.remMins)} remaining. Click any cover for full-size art, ratings &amp; notes, or tap the top-right check badge to mark read.</p>
        </div>
        <div class="page-head-right">
          <div class="seg" role="group" aria-label="Display style">
            <button type="button" class="${Store.comicView === 'wall' ? 'selected' : ''}" data-comic-view="wall">Cover Wall</button>
            <button type="button" class="${Store.comicView === 'list' ? 'selected' : ''}" data-comic-view="list">Compact List</button>
          </div>
          ${Store.comicView === 'wall' ? `
          <div class="seg" role="group" aria-label="Cover size">
            <button type="button" class="${Store.comicSize === 'md' ? 'selected' : ''}" data-comic-size="md">Standard</button>
            <button type="button" class="${Store.comicSize === 'lg' ? 'selected' : ''}" data-comic-size="lg">Large</button>
          </div>` : ''}
        </div>
      </div>

      <div class="editions-shelf" role="group" aria-label="Choose collected edition">
        ${editionShelfHTML}
      </div>

      <div class="toolbar-row">
        <div class="seg" role="group" aria-label="Filter comic status">
          ${filterPills.map(([val, label]) => `<button type="button" class="${Store.comicFilter === val ? 'selected' : ''}" data-comic-filter="${val}">${label}</button>`).join('')}
        </div>
        <div class="search-box">
          <svg class="search-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input id="comicSearchInput" class="inline-search" type="search" value="${esc(Store.comicSearch)}" placeholder="Filter issue #, edition, arc, or note…" aria-label="Filter comic issues">
        </div>
      </div>

      <div class="series-stack" id="comicLists">
        ${buildComicResults(Store.comicSearch)}
      </div>`;

    const inp = $('comicSearchInput');
    if (inp) {
      inp.addEventListener('input', e => {
        Store.comicSearch = e.target.value;
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => {
          const host = $('comicLists');
          if (host) host.innerHTML = buildComicResults(Store.comicSearch);
        }, 90);
      });
    }
  };
})(window);
