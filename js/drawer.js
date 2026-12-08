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

    const prevItem = item.indexInGroup > 0 ? g.items[item.indexInGroup - 1] : null;
    const nextItem = item.indexInGroup < g.items.length - 1 ? g.items[item.indexInGroup + 1] : null;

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
          <div class="drawer-cover">
            <img src="${esc(itemCover(item))}" alt="${esc(item.label)}" onerror="this.src='${esc(g.cover)}'">
          </div>
          <div class="drawer-meta">
            <span class="lab">${esc(g.mediaBadge)} · ${item.kind === 'watch' ? 'Screening Room' : 'Comic Vault'}</span>
            <h2 id="drawerTitle">${esc(item.shortTitle)}</h2>
            <p class="drawer-sub">${nice(g.title)}${item.episodeNum ? ' · Episode ' + item.episodeNum : ''}</p>
            <div class="drawer-pills">
              <span class="pill-chip">${ICONS.clock} ${formatDuration(item.minutes)}</span>
              ${isDone
                ? `<span class="pill-chip" style="color:var(--ok);border-color:color-mix(in oklab,var(--ok) 40%,var(--line))">${ICONS.check} ${completedDate ? formatDate(completedDate) : 'Completed'}</span>`
                : '<span class="pill-chip">Unfinished</span>'}
            </div>
          </div>
        </div>

        <div class="drawer-actions-row">
          <button type="button" class="${isDone ? '' : 'primary'}" data-complete="${id}">
            ${ICONS.check}<span>${isDone ? 'Completed — Uncheck' : (item.kind === 'watch' ? 'Mark as watched' : 'Mark as read')}</span>
          </button>
          <button type="button" class="fav-toggle ${isFav ? 'active' : ''}" data-fav="${id}" aria-pressed="${isFav}">
            ${isFav ? ICONS.starFilled : ICONS.starOutline}<span>${isFav ? 'Favorited' : 'Favorite'}</span>
          </button>
        </div>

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
        <span>Item ${item.indexInGroup + 1} of ${g.items.length}</span>
        <button type="button" data-jump-group="${g.id}">Open in ${item.kind === 'watch' ? 'Screening Room' : 'Comic Vault'} ${ICONS.arrowRight}</button>
      </div>`;

    drawer.classList.remove('hidden');
    backdrop.classList.remove('hidden');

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
})(window);
