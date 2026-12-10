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
  const coverFlowScroll = new Map();
  const coverFlowMQ = typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(max-width: 720px)')
    : { matches: false };

  function isMobileCoverFlow() {
    return Boolean(coverFlowMQ && coverFlowMQ.matches);
  }

  /* 3D Cover Flow Engine (Desktop + Mobile) — transforms only visible cards near center for 60fps & minimal GPU memory */
  DCAU.initCoverFlow = function initCoverFlow(container) {
    if (!container) return;
    const walls = container.querySelectorAll('.cover-wall[data-cf-group]');
    if (!walls.length) return;

    walls.forEach(wall => {
      const gid = wall.dataset.cfGroup;
      const cards = Array.from(wall.querySelectorAll('.comic-card'));
      const block = wall.closest('.vault-edition-block');
      const scrubber = block ? block.querySelector('.cf-scrubber') : null;
      const range = scrubber ? scrubber.querySelector('.cf-range') : null;
      const labelEl = scrubber ? scrubber.querySelector('.cf-label') : null;
      const posEl = scrubber ? scrubber.querySelector('.cf-pos') : null;

      let rafId = 0;
      let isScrubbing = false;
      let activeIdx = -1;

      const updateTransforms = () => {
        rafId = 0;
        if (!wall.isConnected || !cards.length) return;
        const viewW = wall.clientWidth;
        if (!viewW) return;

        const mobile = isMobileCoverFlow();
        const maxActiveDist = mobile ? 2.6 : 4.2;
        const viewCenter = wall.scrollLeft + viewW * 0.5;
        const stride = cards[0].offsetWidth || (mobile ? 188 : 212);
        let closestIdx = 0;
        let closestAbs = Infinity;

        for (let i = 0; i < cards.length; i++) {
          const card = cards[i];
          const cardCenter = card.offsetLeft + card.offsetWidth * 0.5;
          const t = (cardCenter - viewCenter) / stride;
          const abs = Math.abs(t);

          if (abs < closestAbs) {
            closestAbs = abs;
            closestIdx = i;
          }

          if (abs > maxActiveDist) {
            if (card.dataset.cfActive) {
              card.style.transform = '';
              card.style.opacity = '0.3';
              card.style.zIndex = '1';
              card.classList.remove('is-cf-center');
              delete card.dataset.cfActive;
            }
            continue;
          }

          const clamped = Math.min(abs, mobile ? 2.2 : 3.4);
          const rotY = abs < 0.04 ? 0 : -Math.sign(t) * Math.min(48, Math.pow(clamped, 0.78) * 36);
          const scale = Math.max(0.72, 1.04 - Math.min(abs, 2.6) * 0.12);
          const tx = -t * Math.min(clamped, 1.8) * (mobile ? 26 : 30);
          const op = Math.max(0.36, 1 - Math.min(abs, 3.2) * 0.19);
          const zi = Math.max(2, Math.round(40 - abs * 10));

          card.style.transform = `perspective(920px) translate3d(${tx.toFixed(1)}px, 0, 0) scale(${scale.toFixed(3)}) rotateY(${rotY.toFixed(1)}deg)`;
          card.style.opacity = op.toFixed(2);
          card.style.zIndex = String(zi);
          card.dataset.cfActive = '1';
        }

        if (closestIdx !== activeIdx) {
          if (activeIdx >= 0 && cards[activeIdx]) cards[activeIdx].classList.remove('is-cf-center');
          if (cards[closestIdx]) cards[closestIdx].classList.add('is-cf-center');
          activeIdx = closestIdx;

          const curCard = cards[closestIdx];
          if (labelEl && curCard) labelEl.textContent = curCard.dataset.cfLabel || '';
          if (posEl) posEl.textContent = `${closestIdx + 1} / ${cards.length}`;
          if (range && !isScrubbing) range.value = String(closestIdx);
        }

        coverFlowScroll.set(gid, wall.scrollLeft);
      };

      const scheduleUpdate = () => {
        if (!rafId) rafId = requestAnimationFrame(updateTransforms);
      };

      const snapToIndex = (idx, smooth = true) => {
        const target = cards[Math.max(0, Math.min(cards.length - 1, idx))];
        if (!target) return;
        const left = Math.max(0, target.offsetLeft - (wall.clientWidth - target.offsetWidth) * 0.5);
        if (smooth) wall.scrollTo({ left, behavior: 'smooth' });
        else wall.scrollLeft = left;
        scheduleUpdate();
      };

      wall.addEventListener('scroll', scheduleUpdate, { passive: true });

      // Desktop mouse click-and-drag scrubbing right on the covers (zero window listener leaks via pointer capture)
      if (cards.length > 1) {
        let mdx = 0, mStartLeft = 0, mouseDown = false, mouseDragged = false, activePointerId = null;
        wall.addEventListener('pointerdown', e => {
          if (e.pointerType !== 'mouse' || e.button !== 0) return;
          if (e.target.closest('button[data-complete], button[data-fav]')) return;
          mouseDown = true;
          mouseDragged = false;
          activePointerId = e.pointerId;
          mdx = e.clientX;
          mStartLeft = wall.scrollLeft;
        });
        wall.addEventListener('pointermove', e => {
          if (!mouseDown || e.pointerId !== activePointerId) return;
          const dx = e.clientX - mdx;
          if (!mouseDragged && Math.abs(dx) > 5) {
            mouseDragged = true;
            try { wall.setPointerCapture(e.pointerId); } catch (_) {}
            wall.classList.add('is-dragging');
            wall.style.scrollSnapType = 'none';
          }
          if (mouseDragged) {
            e.preventDefault();
            wall.scrollLeft = Math.max(0, mStartLeft - dx * 1.45);
            scheduleUpdate();
          }
        });
        const endMouseDrag = e => {
          if (!mouseDown || (activePointerId !== null && e.pointerId !== activePointerId)) return;
          mouseDown = false;
          if (mouseDragged) {
            mouseDragged = false;
            try { wall.releasePointerCapture(e.pointerId); } catch (_) {}
            wall.classList.remove('is-dragging');
            wall.style.scrollSnapType = '';
            wall.dataset.skipClick = '1';
            setTimeout(() => delete wall.dataset.skipClick, 200);
            snapToIndex(Math.max(0, activeIdx), true);
          }
          activePointerId = null;
        };
        wall.addEventListener('pointerup', endMouseDrag);
        wall.addEventListener('pointercancel', endMouseDrag);

        // Mobile direct finger-scrubbing right on the covers
        let tsx = 0, tsy = 0, touchScrubbing = false, startLeft = 0;
        wall.addEventListener('touchstart', e => {
          if (!e.touches.length) return;
          tsx = e.touches[0].clientX;
          tsy = e.touches[0].clientY;
          startLeft = wall.scrollLeft;
          touchScrubbing = false;
        }, { passive: true });
        wall.addEventListener('touchmove', e => {
          if (!e.touches.length) return;
          const dx = e.touches[0].clientX - tsx;
          const dy = e.touches[0].clientY - tsy;
          if (!touchScrubbing && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
            touchScrubbing = true;
            wall.style.scrollSnapType = 'none';
          }
          if (touchScrubbing) {
            e.preventDefault();
            wall.scrollLeft = Math.max(0, startLeft - dx * 1.45);
            scheduleUpdate();
          }
        }, { passive: false });
        wall.addEventListener('touchend', () => {
          if (!touchScrubbing) return;
          touchScrubbing = false;
          wall.style.scrollSnapType = '';
          snapToIndex(Math.max(0, activeIdx), true);
        }, { passive: true });
      }

      if (range && cards.length > 1) {
        const startScrub = () => {
          isScrubbing = true;
          wall.style.scrollSnapType = 'none';
        };
        const endScrub = () => {
          if (!isScrubbing) return;
          isScrubbing = false;
          wall.style.scrollSnapType = '';
          snapToIndex(Number(range.value), false);
        };

        range.addEventListener('pointerdown', startScrub, { passive: true });
        range.addEventListener('touchstart', startScrub, { passive: true });
        range.addEventListener('input', () => {
          if (!isScrubbing) startScrub();
          snapToIndex(Number(range.value), false);
        });
        range.addEventListener('change', endScrub);
        range.addEventListener('pointerup', endScrub);
        range.addEventListener('touchend', endScrub);
      }

      // Restore previous horizontal position across re-renders (e.g. toggling read/favorite)
      const savedLeft = coverFlowScroll.get(gid);
      if (typeof savedLeft === 'number' && savedLeft > 0) {
        wall.scrollLeft = savedLeft;
      }

      requestAnimationFrame(updateTransforms);
    });
  };

  if (coverFlowMQ && typeof coverFlowMQ.addEventListener === 'function') {
    coverFlowMQ.addEventListener('change', () => {
      if (DCAU.Store && DCAU.Store.route === 'comics') DCAU.renderComicsView();
      else if (DCAU.Store && DCAU.Store.route === 'chapter') DCAU.renderChapterView();
    });
  }

  /* Reusable Watch Series Block */
  function renderWatchGroupBlock(g, filter, q, showProdMeta = false, prodSlotNum = 0) {
    const { Store, CHAPTERS, esc, nice, bar, coverHTML, formatDuration, ICONS } = DCAU;
    const isProd = showProdMeta && Store.watchOrder === 'production';
    const prodMeta = isProd && DCAU.PRODUCTION_META ? DCAU.PRODUCTION_META[g.id] : null;
    const slotDisplay = prodSlotNum || (prodMeta ? prodMeta.slot : 0);
    const hasProdReorder = isProd && Boolean(DCAU.PRODUCTION_ITEM_ORDER && DCAU.PRODUCTION_ITEM_ORDER[g.id]);
    const orderedItems = DCAU.orderedGroupItems ? DCAU.orderedGroupItems(g, isProd ? 'production' : 'chronological') : g.items.map(i => DCAU.ITEM_MAP.get(i.id));
    const prodBase = g.id === 'bb2' ? 34 : 1;
    const items = orderedItems
      .map((item, idx) => ({ item, prodNum: prodBase + idx }))
      .filter(({ item }) => item && matchesStatus(item, filter) && matchesSearch(item, q));

    if (!items.length) return '';

    const doneCnt = Store.groupDoneCount(g);
    const len = g.items.length;
    const isOpen = Store.openWatchGroups.has(g.id) || Boolean(q) || filter !== 'all';
    const chColor = g.ch === 4 ? 'var(--gold)' : CHAPTERS[g.ch].theme.accent;
    const remMins = (len - doneCnt) * g.minutesPerItem;

    const cardsHTML = items.map(({ item, prodNum }) => {
      const isDone = Store.done.has(item.id);
      const isFav = Store.favorites.has(item.id);
      const rating = Store.ratings[item.id] || 0;
      const hasNote = Boolean(Store.notes[item.id]);

      const badges = [];
      const dots = renderThreadDotsHTML(item.id);
      if (dots) badges.push(dots);
      if (rating) badges.push(`<span class="mini-pill">${ICONS.starFilled}${rating}</span>`);
      if (hasNote) badges.push(`<span class="mini-pill note-pill">${ICONS.note}</span>`);
      const numText = hasProdReorder
        ? `P${String(prodNum).padStart(2, '0')}`
        : (item.episodeNum ? String(item.episodeNum).padStart(2, '0') : '');

      return `<div class="ep-card ${isDone ? 'done' : ''} ${dots ? 'is-key-arc' : ''}">
        <input type="checkbox" data-item="${item.id}" ${isDone ? 'checked' : ''} aria-label="Mark ${esc(item.label)} watched">
        <button type="button" class="ep-open" data-inspect="${item.id}" title="${esc(item.label)} — Notes &amp; rating">
          ${numText ? `<span class="ep-num ${hasProdReorder ? 'is-prod-num' : ''}">${numText}</span>` : ''}
          <span class="ep-title">${esc(item.shortTitle)}</span>
        </button>
        ${badges.length ? `<span class="item-badges">${badges.join('')}</span>` : ''}
        <button type="button" class="item-fav-btn ${isFav ? 'active' : ''}" data-fav="${item.id}" title="Toggle favorite" aria-label="Toggle favorite">
          ${isFav ? ICONS.starFilled : ICONS.starOutline}
        </button>
      </div>`;
    }).join('');

    return `<details class="series-block ${doneCnt === len ? 'complete' : ''} ${isProd ? 'is-prod-mode' : ''} ${prodMeta && prodMeta.shifted ? 'is-prod-shifted' : ''}" data-watch-group="${g.id}" style="--c:${chColor}" ${isOpen ? 'open' : ''}>
      <summary>
        ${coverHTML(g)}
        <div class="series-meta">
          <div class="series-title-line">
            ${prodMeta ? `<span class="prod-slot-badge">${String(slotDisplay).padStart(2, '0')} · ${esc(prodMeta.years)}</span>` : ''}
            <strong>${nice(g.title)}</strong>
            <span class="media-tag">${esc(g.mediaBadge)}</span>
            ${prodMeta && prodMeta.diff ? `<span class="prod-diff-pill">${esc(prodMeta.diff)}</span>` : ''}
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
          ${g.shop ? `<a class="shop-link" href="${esc(g.shop.url)}" target="_blank" rel="noopener sponsored">${esc(g.shop.label)} ${ICONS.external}</a>` : ''}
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
      const scrubberHTML = items.length > 1 ? `
        <div class="cf-scrubber" aria-label="Scrub through ${esc(g.title)} issues">
          <div class="cf-scrubber-meta">
            <span class="cf-label">${esc(items[0].label)}</span>
            <span class="cf-pos">1 / ${items.length}</span>
          </div>
          <input type="range" class="cf-range" min="0" max="${items.length - 1}" value="0" step="1" aria-label="Scrub issues in ${esc(g.title)}">
        </div>` : '';

      galleryHTML = `<div class="cover-wall ${Store.comicSize === 'lg' ? 'size-lg' : ''}" data-cf-group="${g.id}">${items.map(item => {
        const isDone = Store.done.has(item.id);
        const isFav = Store.favorites.has(item.id);
        const rating = Store.ratings[item.id] || 0;
        const hasNote = Boolean(Store.notes[item.id]);
        const coverSrc = itemCover(item);
        const badge = issueBadgeText(item);

        return `<article class="comic-card ${isDone ? 'is-done' : ''}" data-cf-label="${esc(item.label)}">
          <div class="comic-cover-wrap" data-inspect="${item.id}" role="button" tabindex="0" aria-label="Inspect ${esc(item.label)} from ${esc(g.title)}">
            <div class="comic-cover-fallback">${esc(item.label)}</div>
            <img class="comic-cover-img" src="${esc(coverSrc)}" alt="${esc(g.title)} — ${esc(item.label)}" loading="lazy" decoding="async" draggable="false"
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
      }).join('')}</div>${scrubberHTML}`;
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
          ${g.shop ? `<a class="shop-link" href="${esc(g.shop.url)}" target="_blank" rel="noopener sponsored">${esc(g.shop.label)} ${ICONS.external}</a>` : ''}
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

    const chGroups = GROUPS.filter(g => g.ch === idx && (!g.extended || Store.extendedMode));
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
      const wb = watchGroups.map(g => renderWatchGroupBlock(g, filter, ql)).join('');
      const cb = readGroups.map(g => renderComicEditionBlock(g, filter, ql, 0)).join('');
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
    DCAU.initCoverFlow(root);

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
            DCAU.initCoverFlow(host);
          }
        }, 90);
      });
    }
  };

  /* ==================== SCREENING ROOM (ALL EPISODES, FILMS & SHORTS) ==================== */
  DCAU.renderWatchView = function renderWatchView() {
    const { Store, GROUPS, CHAPTERS, $, esc, formatDuration, ICONS } = DCAU;
    const root = $('view-watch');
    if (!root) return;

    const allWatch = GROUPS.filter(g => g.kind === 'watch' && (!g.extended || Store.extendedMode));
    const [wDone, wTot] = Store.totals(allWatch);
    const wTime = Store.timeTotals(allWatch);

    const orderMode = Store.watchOrder || 'chronological';
    const isProd = orderMode === 'production';
    const isAirdate = orderMode === 'airdate';

    const orderedAllWatch = DCAU.orderedWatchGroups ? DCAU.orderedWatchGroups(allWatch, orderMode) : allWatch;
    const prodSlotMap = new Map(orderedAllWatch.map((g, idx) => [g.id, idx + 1]));
    let eraGroups = orderedAllWatch;
    if (isProd) {
      const pEra = Store.prodEra || 'all';
      if (pEra === 'shifted') {
        eraGroups = orderedAllWatch.filter(g => DCAU.PRODUCTION_META && DCAU.PRODUCTION_META[g.id] && DCAU.PRODUCTION_META[g.id].shifted);
      } else if (pEra !== 'all') {
        eraGroups = orderedAllWatch.filter(g => DCAU.PRODUCTION_META && DCAU.PRODUCTION_META[g.id] && DCAU.PRODUCTION_META[g.id].era === pEra);
      }
    } else if (!isAirdate && Store.watchEra !== 'all') {
      eraGroups = orderedAllWatch.filter(g => g.ch === Number(Store.watchEra));
    }

    const allOpen = eraGroups.length > 0 && eraGroups.every(g => Store.openWatchGroups.has(g.id));

    const eraPills = [
      ['all', 'All Eras'],
      ...CHAPTERS.map((c, idx) => [String(idx), `${c.tag}. ${c.name}`]),
      ['4', '★ Epilogue']
    ];

    const prodShiftedCount = allWatch.filter(g => DCAU.PRODUCTION_META && DCAU.PRODUCTION_META[g.id] && DCAU.PRODUCTION_META[g.id].shifted).length;
    const yearRange = Store.extendedMode ? '1991–2019' : '1991–2014';
    const prodEraPills = [
      ['all', `All Slates (${yearRange})`],
      ['shifted', `✦ Differs from Canonical (${prodShiftedCount})`],
      ['91-95', '1991–1995 · BTAS'],
      ['96-00', '1996–2000 · STAS & TNBA'],
      ['99-01', Store.extendedMode ? '1999–2004 · Beyond, Static & Zeta' : '1999–2001 · Beyond'],
      ['01-06', Store.extendedMode ? '2001–2019 · JL / JLU & Films' : '2001–2014 · JL / JLU']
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

    const buildAirdateFeedHTML = queryStr => {
      const ql = queryStr.toLowerCase().trim();
      const feed = DCAU.getAirdateFeed ? DCAU.getAirdateFeed() : [];
      const filtered = [];
      for (let idx = 0; idx < feed.length; idx++) {
        const entry = feed[idx];
        if (Store.airdateYear !== 'all' && entry.year !== Store.airdateYear) continue;
        if (Store.airdateShow !== 'all' && entry.show.key !== Store.airdateShow) continue;
        if (!matchesStatus(entry.item, Store.watchFilter)) continue;
        if (ql) {
          const dateHit = entry.dateLabel.toLowerCase().includes(ql) || entry.year.includes(ql) || entry.show.name.toLowerCase().includes(ql) || entry.show.short.toLowerCase().includes(ql);
          if (!dateHit && !matchesSearch(entry.item, ql)) continue;
        }
        filtered.push({ ...entry, feedNum: idx + 1 });
      }

      if (!filtered.length) {
        return '<div class="empty">No matching episodes, films, or shorts for this date/show filter.</div>';
      }

      // Group smoothly by year with crisp year dividers
      const byYear = new Map();
      for (const row of filtered) {
        if (!byYear.has(row.year)) byYear.set(row.year, []);
        byYear.get(row.year).push(row);
      }

      let out = '';
      for (const [yr, rows] of byYear.entries()) {
        const yrDone = rows.filter(r => Store.done.has(r.item.id)).length;
        out += `<section class="feed-year-group" aria-label="${yr} releases">
          <div class="feed-year-head">
            <h2>${yr}</h2>
            <small>${yrDone} / ${rows.length} watched</small>
          </div>
          <div class="feed-list">
            ${rows.map(({ item, dateLabel, show, feedNum }) => {
              const isDone = Store.done.has(item.id);
              const isFav = Store.favorites.has(item.id);
              const rating = Store.ratings[item.id] || 0;
              const hasNote = Boolean(Store.notes[item.id]);
              const dots = renderThreadDotsHTML(item.id);
              const badges = [];
              if (dots) badges.push(dots);
              if (rating) badges.push(`<span class="mini-pill">${ICONS.starFilled}${rating}</span>`);
              if (hasNote) badges.push(`<span class="mini-pill note-pill">${ICONS.note}</span>`);

              return `<div class="feed-row ${isDone ? 'done' : ''} ${dots ? 'is-key-arc' : ''}" style="--sc:${show.color}">
                <input type="checkbox" data-item="${item.id}" ${isDone ? 'checked' : ''} aria-label="Mark ${esc(item.label)} watched">
                <span class="feed-num">#${String(feedNum).padStart(3, '0')}</span>
                <span class="feed-date">${esc(dateLabel)}</span>
                <span class="feed-show-pill">${esc(show.short)}</span>
                <button type="button" class="feed-open" data-inspect="${item.id}" title="${esc(show.name)} — ${esc(item.label)}">
                  <span class="feed-title">${esc(item.shortTitle)}</span>
                  ${item.episodeNum ? `<small class="feed-ep-tag">Ep ${esc(item.episodeNum)}</small>` : ''}
                </button>
                ${badges.length ? `<span class="item-badges">${badges.join('')}</span>` : ''}
                <button type="button" class="item-fav-btn ${isFav ? 'active' : ''}" data-fav="${item.id}" title="Toggle favorite" aria-label="Toggle favorite">
                  ${isFav ? ICONS.starFilled : ICONS.starOutline}
                </button>
              </div>`;
            }).join('')}
          </div>
        </section>`;
      }
      return out;
    };

    const buildWatchResults = queryStr => {
      if (isAirdate) return buildAirdateFeedHTML(queryStr);
      const ql = queryStr.toLowerCase().trim();
      return eraGroups.map(g => renderWatchGroupBlock(g, Store.watchFilter, ql, isProd, prodSlotMap.get(g.id) || 0)).join('')
        || '<div class="empty">No matching episodes, films, or shorts for this filter.</div>';
    };

    const airdateYears = isAirdate && DCAU.getAirdateYears ? DCAU.getAirdateYears() : [];
    const showFilters = isAirdate && DCAU.getShowFilters ? DCAU.getShowFilters() : [];
    const headLabel = isAirdate
      ? `Original US Release & Airdate Feed · ${yearRange}`
      : (isProd ? `WB Production Order · ${yearRange}` : (Store.extendedMode ? 'Canonical + Extended DCAU Viewing Order' : 'Canonical Chronological Viewing Order'));

    let activeFilterCount = 0;
    if (Store.watchFilter !== 'all') activeFilterCount++;
    if (isAirdate) {
      if (Store.airdateYear !== 'all') activeFilterCount++;
      if (Store.airdateShow !== 'all') activeFilterCount++;
    } else if (isProd) {
      if ((Store.prodEra || 'all') !== 'all') activeFilterCount++;
    } else if (Store.watchEra !== 'all') {
      activeFilterCount++;
    }

    root.innerHTML = `
      <div class="page-head">
        <div>
          <p class="lab">${headLabel}${Store.extendedMode ? ' · Extended DCAU' : ''}</p>
          <h1>Episodes &amp; Films</h1>
          <p>${wDone} / ${wTot} watched · ${formatDuration(wTime.doneMins)} invested · ${formatDuration(wTime.remMins)} left</p>
        </div>
        <div class="page-head-right">
          <div class="seg" role="group" aria-label="Watch list order">
            <button type="button" class="${orderMode === 'chronological' ? 'selected' : ''}" data-watch-order="chronological">Canonical</button>
            <button type="button" class="${isProd ? 'selected' : ''}" data-watch-order="production">Production</button>
            <button type="button" class="${isAirdate ? 'selected' : ''}" data-watch-order="airdate">Airdate Feed</button>
          </div>
          <details class="watch-options-pop">
            <summary class="watch-options-trigger ${Store.extendedMode ? 'has-ext' : ''}" aria-label="Watch list options">
              <span>Options</span>${ICONS.chevronDown}
            </summary>
            <div class="menu-pop watch-options-menu" role="menu">
              <button type="button" data-toggle-extended="1" aria-pressed="${Store.extendedMode}">
                <span class="opt-label">Extended DCAU (+80)<small>Static Shock, Zeta &amp; films</small></span>
                <span class="opt-state ${Store.extendedMode ? 'on' : ''}">${Store.extendedMode ? 'ON' : 'OFF'}</span>
              </button>
              <button type="button" data-toggle-spoiler="1" aria-pressed="${Store.spoilerShield}">
                <span class="opt-label">Spoiler Shield<small>Classify unwatched twists</small></span>
                <span class="opt-state ${Store.spoilerShield ? 'on' : ''}">${Store.spoilerShield ? 'ON' : 'OFF'}</span>
              </button>
              ${!isAirdate ? `
                <div class="menu-divider"></div>
                <button type="button" id="toggleAllWatchGroups" data-mode="${allOpen ? 'collapse' : 'expand'}">
                  <span class="opt-label">${allOpen ? 'Collapse all series' : 'Expand all series'}</span>
                </button>` : ''}
              <div class="menu-divider"></div>
              <button type="button" data-open-sync="1">
                <span class="opt-label">Transfer Progress<small>QR code &amp; sync link</small></span>
              </button>
            </div>
          </details>
        </div>
      </div>

      ${isProd ? `<p class="order-caption">WB Production Order — <em>Batman Beyond</em> precedes <em>Justice League</em> · <em>TNBA</em> &amp; <em>Beyond</em> follow studio production numbers · <em>Epilogue</em> sits at JLU Ep. 26.</p>` : ''}
      ${isAirdate ? `<p class="order-caption">Original US Release Feed — All ${wTot} screen entries sorted chronologically, with same-day ties ordered alphabetically by series.</p>` : ''}

      <div class="toolbar watch-toolbar ${Store.watchFiltersOpen ? 'filters-open' : ''}">
        <div class="watch-mobile-bar">
          <div class="search-box">
            <svg class="search-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            <input id="watchSearchInput" class="inline-search" type="search" value="${esc(Store.watchSearch)}" placeholder="${isAirdate ? 'Filter title, show, year (1998…), or notes…' : 'Filter episodes, story threads, or notes…'}" aria-label="Filter episodes">
          </div>
          <button type="button" class="watch-filter-toggle ${activeFilterCount ? 'has-active' : ''}" data-toggle-watch-filters="1" aria-expanded="${Boolean(Store.watchFiltersOpen)}">
            <span>Filters${activeFilterCount ? ` (${activeFilterCount})` : ''}</span>
            ${ICONS.chevronDown}
          </button>
          ${activeFilterCount ? `<button type="button" class="watch-filter-clear" data-clear-watch-filters="1" title="Clear active filters">Reset</button>` : ''}
        </div>
        <div class="watch-filters-drawer">
          ${isAirdate ? `
            <div class="pill-strip" role="group" aria-label="Filter by release year">
              <button type="button" class="pill-btn ${Store.airdateYear === 'all' ? 'active' : ''}" data-airdate-year="all">All Years</button>
              ${airdateYears.map(yr => `<button type="button" class="pill-btn ${Store.airdateYear === yr ? 'active' : ''}" data-airdate-year="${yr}">${yr}</button>`).join('')}
            </div>
            <div class="pill-strip" role="group" aria-label="Filter by show">
              ${showFilters.map(sh => `<button type="button" class="pill-btn show-pill-btn ${Store.airdateShow === sh.key ? 'active' : ''}" data-airdate-show="${sh.key}" style="--sc:${sh.color}"><i class="show-dot"></i><span>${esc(sh.label)}</span></button>`).join('')}
            </div>` : isProd ? `
            <div class="pill-strip" role="group" aria-label="Filter by WB production slate">
              ${prodEraPills.map(([val, label]) => `<button type="button" class="pill-btn ${val === 'shifted' ? 'prod-diff-btn' : ''} ${(Store.prodEra || 'all') === val ? 'active' : ''}" data-prod-era="${val}">${label}</button>`).join('')}
            </div>` : `
            <div class="pill-strip" role="group" aria-label="Filter by era">
              ${eraPills.map(([val, label]) => `<button type="button" class="pill-btn ${String(Store.watchEra) === val ? 'active' : ''}" data-watch-era="${val}">${label}</button>`).join('')}
            </div>`}
          <div class="toolbar-row">
            <div class="seg" role="group" aria-label="Filter watch status">
              ${filterPills.map(([val, label]) => `<button type="button" class="${Store.watchFilter === val ? 'selected' : ''}" data-watch-filter="${val}">${label}</button>`).join('')}
            </div>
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
      return activeEditions.map(g => renderComicEditionBlock(g, Store.comicFilter, ql, 0)).join('')
        || '<div class="empty">No matching comic issues for this filter.</div>';
    };

    root.innerHTML = `
      <div class="page-head">
        <div>
          <p class="lab">Collected Editions &amp; Issue Gallery</p>
          <h1>Comic Vault</h1>
          <p>${rDone} / ${rTot} issues read · ${formatDuration(rTime.remMins)} remaining</p>
        </div>
        <div class="page-head-right">
          <div class="seg" role="group" aria-label="Display style">
            <button type="button" class="${Store.comicView === 'wall' ? 'selected' : ''}" data-comic-view="wall">Cover Flow</button>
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

    DCAU.initCoverFlow(root);

    const inp = $('comicSearchInput');
    if (inp) {
      inp.addEventListener('input', e => {
        Store.comicSearch = e.target.value;
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => {
          const host = $('comicLists');
          if (host) {
            host.innerHTML = buildComicResults(Store.comicSearch);
            DCAU.initCoverFlow(host);
          }
        }, 90);
      });
    }
  };
})(window);
