/* Global Command Palette Search (Ctrl+K / Cmd+K / /) with Individual Cover Thumbnails */
(function (global) {
  'use strict';
  const DCAU = (global.DCAU = global.DCAU || {});

  const CmdK = {
    isOpen: false,
    query: '',
    scope: 'all',
    selectedIdx: 0,
    matches: [],
    lastFocus: null,

    open() {
      if (this.isOpen) return;
      this.isOpen = true;
      this.lastFocus = document.activeElement;
      this.selectedIdx = 0;
      const backdrop = DCAU.$('cmdkBackdrop');
      const input = DCAU.$('cmdkInput');
      backdrop.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      input.value = this.query;
      this.renderResults();
      input.focus();
      input.select();
    },

    close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      DCAU.$('cmdkBackdrop').classList.add('hidden');
      if (!DCAU.Store.drawerItemId) document.body.style.overflow = '';
      if (this.lastFocus && this.lastFocus.isConnected) {
        this.lastFocus.focus({ preventScroll: true });
      }
    },

    computeMatches() {
      const { Store, ALL_ITEMS, CHAPTERS } = DCAU;
      const q = this.query.toLowerCase().trim();
      const terms = q ? q.split(/\s+/).filter(Boolean) : [];

      const out = [];
      for (const item of ALL_ITEMS) {
        if (this.scope === 'remaining' && Store.done.has(item.id)) continue;
        if (this.scope === 'watch' && item.kind !== 'watch') continue;
        if (this.scope === 'read' && item.kind !== 'read') continue;
        if (this.scope === 'favorites' && !Store.favorites.has(item.id)) continue;
        if (this.scope === 'notes' && !Store.notes[item.id]) continue;

        if (!terms.length) {
          out.push(item);
          if (out.length >= 60) break;
          continue;
        }

        const chName = item.ch === 4 ? 'finale epilogue' : CHAPTERS[item.ch].name;
        const note = Store.notes[item.id] || '';
        const haystack = `${item.label} ${item.group.title} ${item.group.sub} ${chName} ${note}`.toLowerCase();
        if (terms.every(t => haystack.includes(t))) {
          out.push(item);
          if (out.length >= 60) break;
        }
      }
      this.matches = out;
      if (this.selectedIdx >= out.length) this.selectedIdx = Math.max(0, out.length - 1);
    },

    renderResults() {
      const { Store, CHAPTERS, $, esc, nice, itemCover, ICONS } = DCAU;
      this.computeMatches();

      $('cmdkChips').querySelectorAll('button[data-cmdk-scope]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.cmdkScope === this.scope);
      });

      const list = $('cmdkResults');
      if (!this.matches.length) {
        list.innerHTML = `<div class="cmdk-empty">No matching episodes, films, comics, or notes found.</div>`;
        return;
      }

      list.innerHTML = this.matches.map((item, idx) => {
        const isDone = Store.done.has(item.id);
        const isFav = Store.favorites.has(item.id);
        const rating = Store.ratings[item.id] || 0;
        const note = Store.notes[item.id] || '';
        const chAccent = item.ch === 4 ? 'var(--gold)' : CHAPTERS[item.ch].theme.accent;
        const chTag = item.ch === 4 ? 'Finale' : `Ch. ${CHAPTERS[item.ch].tag}`;
        const metaParts = [nice(item.group.title)];
        if (rating) metaParts.push('★'.repeat(rating));
        if (isFav) metaParts.push('Favorite');
        if (note) metaParts.push('“' + note.slice(0, 44) + (note.length > 44 ? '…' : '') + '”');

        return `<div class="cmdk-row ${idx === this.selectedIdx ? 'selected' : ''}" role="option" aria-selected="${idx === this.selectedIdx}" data-cmdk-idx="${idx}" data-cmdk-id="${item.id}">
          <button type="button" class="cmdk-check ${isDone ? 'done' : ''}" data-cmdk-toggle="${item.id}" aria-label="Toggle ${esc(item.shortTitle)}">
            ${isDone ? ICONS.check : ''}
          </button>
          <div class="cmdk-thumb"><img src="${esc(itemCover(item))}" alt="" loading="lazy" onerror="this.src='${esc(item.group.cover)}'"></div>
          <div class="cmdk-row-main">
            <strong>${esc(item.label)}</strong>
            <small>${esc(metaParts.join(' · '))}</small>
          </div>
          <span class="cmdk-ch-pill" style="--c:${chAccent}">${chTag}</span>
        </div>`;
      }).join('');

      const activeRow = list.querySelector('.cmdk-row.selected');
      if (activeRow) activeRow.scrollIntoView({ block: 'nearest' });
    },

    bind() {
      const { $ } = DCAU;
      const backdrop = $('cmdkBackdrop');
      const input = $('cmdkInput');
      const chips = $('cmdkChips');
      const results = $('cmdkResults');

      backdrop.addEventListener('click', e => {
        if (e.target === backdrop) this.close();
      });

      input.addEventListener('input', () => {
        this.query = input.value;
        this.selectedIdx = 0;
        this.renderResults();
      });

      chips.addEventListener('click', e => {
        const btn = e.target.closest('button[data-cmdk-scope]');
        if (!btn) return;
        this.scope = btn.dataset.cmdkScope;
        this.selectedIdx = 0;
        this.renderResults();
        input.focus();
      });

      results.addEventListener('click', e => {
        const toggleBtn = e.target.closest('[data-cmdk-toggle]');
        if (toggleBtn) {
          e.stopPropagation();
          DCAU.App.completeWithGuard(toggleBtn.dataset.cmdkToggle);
          this.renderResults();
          return;
        }
        const row = e.target.closest('.cmdk-row');
        if (row) {
          const id = row.dataset.cmdkId;
          this.close();
          DCAU.openDrawer(id);
        }
      });

      backdrop.addEventListener('keydown', e => {
        if (!this.isOpen) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          this.close();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (this.matches.length) {
            this.selectedIdx = (this.selectedIdx + 1) % this.matches.length;
            this.renderResults();
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (this.matches.length) {
            this.selectedIdx = (this.selectedIdx - 1 + this.matches.length) % this.matches.length;
            this.renderResults();
          }
        } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && this.matches[this.selectedIdx]) {
          e.preventDefault();
          const item = this.matches[this.selectedIdx];
          DCAU.App.completeWithGuard(item.id);
          this.renderResults();
        } else if (e.key === 'Enter' && this.matches[this.selectedIdx]) {
          e.preventDefault();
          const item = this.matches[this.selectedIdx];
          this.close();
          DCAU.openDrawer(item.id);
        }
      });
    }
  };

  DCAU.CmdK = CmdK;
})(window);
