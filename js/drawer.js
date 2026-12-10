/* Slide-Over Item Detail Drawer — Large Individual Cover Preview, 5-Star Ratings, Favorites & Notes */
(function (global) {
  'use strict';
  const DCAU = (global.DCAU = global.DCAU || {});

  let noteSaveTimer = null;
  let pendingNoteItemId = null;
  let lastFocusBeforeDrawer = null;

  function flushPendingNote() {
    if (!noteSaveTimer) return;
    clearTimeout(noteSaveTimer);
    noteSaveTimer = null;
    const drawer = DCAU.$('drawer');
    const ta = drawer ? drawer.querySelector('#drawerNote') : null;
    if (ta && pendingNoteItemId) {
      DCAU.Store.setNote(pendingNoteItemId, ta.value);
    }
    pendingNoteItemId = null;
  }

  DCAU.openDrawer = function openDrawer(itemId) {
    if (!DCAU.ITEM_MAP.has(itemId)) return;
    flushPendingNote();
    if (!DCAU.Store.drawerItemId) {
      lastFocusBeforeDrawer = document.activeElement;
    }
    DCAU.Store.drawerItemId = itemId;
    DCAU.renderDrawer(true);
    document.body.style.overflow = 'hidden';
  };

  DCAU.closeDrawer = function closeDrawer() {
    if (!DCAU.Store.drawerItemId) return;
    flushPendingNote();
    DCAU.Store.drawerItemId = null;
    DCAU.$('drawer').classList.add('hidden');
    DCAU.$('drawerBackdrop').classList.add('hidden');
    document.body.style.overflow = '';
    if (lastFocusBeforeDrawer && lastFocusBeforeDrawer.isConnected) {
      lastFocusBeforeDrawer.focus({ preventScroll: true });
    }
    lastFocusBeforeDrawer = null;
  };

  DCAU.renderDrawer = function renderDrawer(shouldFocus = false) {
    const { Store, ITEM_MAP, CHAPTERS, $, esc, nice, itemCover, formatDuration, formatDate, ICONS } = DCAU;
    const drawer = $('drawer');
    const backdrop = $('drawerBackdrop');
    if (!drawer || !backdrop) return;

    const id = Store.drawerItemId;
    if (!id) {
      drawer.classList.add('hidden');
      backdrop.classList.add('hidden');
      return;
    }

    const item = ITEM_MAP.get(id);
    if (!item) return;

    const existingNote = drawer.querySelector('#drawerNote');
    if (existingNote && document.activeElement === existingNote && drawer.dataset.itemId === id) {
      return;
    }

    const isSameItem = drawer.dataset.itemId === id;
    const prevBodyScroll = isSameItem && drawer.querySelector('.drawer-body')
      ? drawer.querySelector('.drawer-body').scrollTop
      : 0;
    drawer.dataset.itemId = id;
    const g = item.group;
    const ch = item.ch === 4
      ? { tag: 'Finale', name: 'The Final Curtain', theme: { accent: 'var(--gold)' } }
      : CHAPTERS[item.ch];
    const isDone = Store.done.has(id);
    const isFav = Store.favorites.has(id);
    const rating = Store.ratings[id] || 0;
    const note = Store.notes[id] || '';
    const completedDate = Store.completedAt[id];

    const orderedList = item.kind === 'watch' && DCAU.orderedGroupItems
      ? DCAU.orderedGroupItems(g, Store.watchOrder)
      : g.items;
    const ordIdx = Math.max(0, orderedList.findIndex(x => x.id === id));
    const prevItem = ordIdx > 0 ? orderedList[ordIdx - 1] : null;
    const nextItem = ordIdx < orderedList.length - 1 ? orderedList[ordIdx + 1] : null;

    // Check if earlier items in this series/edition are unfinished (for 1-click catch-up)
    const upToHereIds = orderedList.slice(0, ordIdx + 1).map(i => i.id);
    const unfinishedUpToHere = upToHereIds.filter(iid => !Store.done.has(iid)).length;
    const showCatchUp = ordIdx > 0 && unfinishedUpToHere > (isDone ? 0 : 1);

    // Continuity Graph lookup (Story Arc, Threads, Incoming/Outgoing Links)
    const cont = DCAU.ReadingTree && DCAU.ReadingTree.getContinuityForItem ? DCAU.ReadingTree.getContinuityForItem(id) : null;
    let continuityHTML = '';
    if (cont) {
      const redacted = DCAU.ReadingTree.isArcRedacted(cont.arcId);
      const threadChips = cont.threads
        .map(t => `<button type="button" class="pill-chip is-clickable" data-open-tree-thread="${t.id}" style="color:${t.color};border-color:color-mix(in oklab,${t.color} 42%,var(--line))">${esc(t.label)}</button>`)
        .join('');
      const linksHTML = [
        ...cont.prev.slice(0, 2).map(p => `<button type="button" class="drawer-cont-link" data-drawer-step="${p.arc.items[0]}"><span>Follows</span><strong>${esc(p.arc.title)}</strong></button>`),
        ...cont.next.slice(0, 2).map(n => {
          const hideNext = Store.spoilerShield && DCAU.ReadingTree.isArcRedacted(n.arcId) && n.arc.spoiler;
          if (hideNext) {
            return `<div class="drawer-cont-link is-classified"><span>Leads to</span><strong>${ICONS.shield} Classified Payoff</strong></div>`;
          }
          return `<button type="button" class="drawer-cont-link" data-drawer-step="${n.arc.items[0]}"><span>Leads to</span><strong>${esc(n.arc.title)}</strong></button>`;
        })
      ].join('');

      continuityHTML = `
        <div class="drawer-section drawer-cont-card">
          <div class="drawer-section-head">
            <span class="sec-label">DCAU Continuity · ${esc(cont.arc.title)}</span>
            <button type="button" class="drawer-tree-btn" data-locate-tree-arc="${cont.arcId}">${ICONS.compass}<span>View on Tree</span></button>
          </div>
          ${redacted
            ? `<div class="spoiler-redacted">${ICONS.shield}<span>CLASSIFIED // WATCHTOWER FILE</span><button type="button" class="spoiler-reveal-btn" data-reveal-spoiler="arc:${esc(cont.arcId)}">${ICONS.eye} Reveal</button></div>`
            : `<p class="drawer-cont-blurb">${esc(cont.arc.blurb)}</p>`}
          ${threadChips ? `<div class="drawer-pills">${threadChips}</div>` : ''}
          ${linksHTML ? `<div class="drawer-cont-links">${linksHTML}</div>` : ''}
        </div>`;
    }

    const cred = DCAU.Credits ? DCAU.Credits.forItem(item) : null;
    const creditsHTML = cred ? `
      <div class="drawer-credits">
        <div class="drawer-credits-line">
          <span class="dos-year-tag">${esc(cred.year)}</span>
          ${cred.award ? `<span class="drawer-award-pill">★ ${esc(cred.award)}</span>` : ''}
        </div>
        <p class="drawer-credits-text">${esc(cred.writer ? `Written by ${cred.writer} · Directed by ${cred.director}` : cred.summary.replace(/^\d{4}(?:–\d{4})?\s*·\s*/, ''))}</p>
        ${cred.creators && cred.creators.length ? `<div class="drawer-pills">${cred.creators.slice(0, 4).map(c => `<button type="button" class="pill-chip is-clickable" data-search-creator="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
      </div>` : '';
    const starsHTML = [1, 2, 3, 4, 5].map(n => `
      <button type="button" class="star-btn ${n <= rating ? 'lit' : ''}" data-rate="${n}" aria-label="Rate ${n} out of 5 stars" title="${n} star${n === 1 ? '' : 's'}">
        ${n <= rating ? ICONS.starFilled : ICONS.starOutline}
      </button>`).join('');

    drawer.innerHTML = `
      <div class="drawer-head">
        <div class="drawer-nav">
          <button type="button" data-drawer-step="${prevItem ? prevItem.id : ''}" ${prevItem ? '' : 'disabled'} title="Previous" aria-label="Previous item">${ICONS.arrowLeft}</button>
          <button type="button" data-drawer-step="${nextItem ? nextItem.id : ''}" ${nextItem ? '' : 'disabled'} title="Next" aria-label="Next item">${ICONS.arrowRight}</button>
          <span class="lab" style="margin-left:6px;color:${ch.theme.accent}">${item.ch === 4 ? 'Finale' : 'Chapter ' + ch.tag}</span>
        </div>
        <button type="button" class="drawer-close" id="closeDrawerBtn" aria-label="Close details">${ICONS.close}</button>
      </div>

      <div class="drawer-body">
        <div class="drawer-hero">
          <button type="button" class="drawer-cover is-zoomable" data-open-lightbox="${esc(itemCover(item))}" data-lightbox-title="${esc(item.label)} — ${esc(g.title)}" data-lightbox-fallback="${esc(g.cover)}" title="Click to view full-size cover art" aria-label="View full-size cover art">
            <img src="${esc(itemCover(item))}" alt="${esc(item.label)}" onerror="this.src='${esc(g.cover)}'">
            <span class="drawer-zoom-badge">${ICONS.search}</span>
          </button>
          <div class="drawer-meta">
            <span class="lab">${esc(g.mediaBadge)} · ${item.kind === 'watch' ? 'Screening Room' : 'Comic Vault'}</span>
            <h2 id="drawerTitle">${esc(item.shortTitle)}</h2>
            <p class="drawer-sub">${nice(g.title)}${item.episodeNum ? ' · Episode ' + item.episodeNum : ''}</p>
            <div class="drawer-pills">
              <span class="pill-chip">${ICONS.clock} ${formatDuration(item.minutes)}</span>
              ${item.kind === 'watch' && DCAU.AIRDATES && DCAU.AIRDATES[id]
                ? `<span class="pill-chip">${esc(DCAU.formatAirdate(DCAU.AIRDATES[id]))}</span>`
                : (cred ? `<span class="pill-chip">${esc(cred.year)}</span>` : '')}
              ${g.extended ? `<span class="pill-chip" style="color:var(--gold);border-color:color-mix(in oklab,var(--gold) 45%,var(--line))">Extended DCAU</span>` : ''}
              ${isDone
                ? `<span class="pill-chip" style="color:var(--ok);border-color:color-mix(in oklab,var(--ok) 40%,var(--line))">${ICONS.check} ${completedDate ? formatDate(completedDate) : 'Completed'}</span>`
                : '<span class="pill-chip">Unfinished</span>'}
            </div>
          </div>
        </div>

        ${creditsHTML}

        <div class="drawer-actions-row">
          <button type="button" class="${isDone ? '' : 'primary'}" data-complete="${id}">
            ${ICONS.check}<span>${isDone ? 'Completed — Uncheck' : (item.kind === 'watch' ? 'Mark as watched' : 'Mark as read')}</span>
          </button>
          <button type="button" class="fav-toggle ${isFav ? 'active' : ''}" data-fav="${id}" aria-pressed="${isFav}">
            ${isFav ? ICONS.starFilled : ICONS.starOutline}<span>${isFav ? 'Favorited' : 'Favorite'}</span>
          </button>
        </div>

        ${showCatchUp ? `<button type="button" class="drawer-catchup-btn" data-catchup-to="${id}">${ICONS.check}<span>Mark all up to here (#1–${item.indexInGroup + 1}) ${item.kind === 'watch' ? 'watched' : 'read'}</span></button>` : ''}

        ${g.shop ? `
          <div class="drawer-own-card">
            <div class="drawer-own-info">
              <span class="sec-label">${item.kind === 'watch' ? 'Where to Own / Watch' : 'Collected Physical Edition'}</span>
              <strong>${esc(g.shop.edition || g.title)}</strong>
            </div>
            <a class="shop-link drawer-own-btn" href="${esc(g.shop.url)}" target="_blank" rel="noopener sponsored">
              <span>${esc(g.shop.label)}</span>${ICONS.external}
            </a>
          </div>` : ''}

        ${continuityHTML}

        <div class="drawer-section">
          <div class="drawer-section-head">
            <span class="sec-label">Your Rating</span>
            ${rating ? `<button type="button" class="star-clear" data-rate="0">Clear (${rating}/5)</button>` : '<small>Click a star</small>'}
          </div>
          <div class="star-picker" role="group" aria-label="Star rating">
            ${starsHTML}
          </div>
        </div>

        <div class="drawer-section">
          <div class="drawer-section-head">
            <label for="drawerNote">Personal Notes</label>
            <span class="note-saved" id="drawerNoteSaved">Saved</span>
          </div>
          <textarea id="drawerNote" class="note-textarea" placeholder="Favorite quotes, animation highlights, comic art impressions, or continuity thoughts…">${esc(note)}</textarea>
        </div>
      </div>

      <div class="drawer-foot">
        <span class="drawer-keys-hint">Item ${item.indexInGroup + 1}/${g.items.length} · <kbd>←</kbd><kbd>→</kbd> step · <kbd>Space</kbd> check · <kbd>1–5</kbd> rate</span>
        <button type="button" data-jump-group="${g.id}">Open in ${item.kind === 'watch' ? 'Screening Room' : 'Comic Vault'} ${ICONS.arrowRight}</button>
      </div>`;

    drawer.classList.remove('hidden');
    backdrop.classList.remove('hidden');
    const bodyEl = drawer.querySelector('.drawer-body');
    if (bodyEl) bodyEl.scrollTop = isSameItem ? prevBodyScroll : 0;

    // Mobile swipe-down-to-close gesture on the drawer header
    const headEl = drawer.querySelector('.drawer-head');
    if (headEl) {
      let sy = 0, dy = 0;
      headEl.addEventListener('touchstart', e => {
        if (window.innerWidth > 720 || !e.touches.length) return;
        sy = e.touches[0].clientY;
        dy = 0;
        drawer.style.transition = 'none';
      }, { passive: true });
      headEl.addEventListener('touchmove', e => {
        if (!sy || !e.touches.length) return;
        dy = Math.max(0, e.touches[0].clientY - sy);
        if (dy > 4) drawer.style.transform = `translateY(${dy}px)`;
      }, { passive: true });
      headEl.addEventListener('touchend', () => {
        if (!sy) return;
        drawer.style.transition = '';
        if (dy > 90) {
          drawer.style.transform = '';
          DCAU.closeDrawer();
        } else {
          drawer.style.transform = '';
        }
        sy = 0; dy = 0;
      });
    }

    const textarea = drawer.querySelector('#drawerNote');
    const savedBadge = drawer.querySelector('#drawerNoteSaved');
    if (textarea) {
      textarea.addEventListener('input', () => {
        pendingNoteItemId = id;
        clearTimeout(noteSaveTimer);
        noteSaveTimer = setTimeout(() => {
          noteSaveTimer = null;
          pendingNoteItemId = null;
          Store.setNote(id, textarea.value);
          if (savedBadge) {
            savedBadge.classList.add('show');
            setTimeout(() => savedBadge.classList.remove('show'), 1400);
          }
        }, 280);
      });
      textarea.addEventListener('blur', () => flushPendingNote());
    }

    if (shouldFocus) {
      const closeBtn = drawer.querySelector('#closeDrawerBtn');
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }
  };

  DCAU.openLightbox = function openLightbox(src, caption = '', fallback = '') {
    const box = DCAU.$('coverLightbox');
    const img = DCAU.$('lightboxImg');
    const cap = DCAU.$('lightboxCaption');
    if (!box || !img) return;
    img.onerror = fallback ? () => { if (img.src !== fallback) img.src = fallback; } : null;
    img.src = src;
    img.alt = caption;
    if (cap) cap.textContent = caption;
    box.classList.remove('hidden');
  };

  DCAU.closeLightbox = function closeLightbox() {
    const box = DCAU.$('coverLightbox');
    if (box) box.classList.add('hidden');
  };
})(window);
