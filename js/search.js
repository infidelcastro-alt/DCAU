/* Batcomputer Command Palette (Ctrl+K / Cmd+K / /) — Searches 539 Titles, 10 Story Threads, Queues & Quick Actions */
(function (global) {
  'use strict';
  const DCAU = (global.DCAU = global.DCAU || {});

  const QUICK_ACTIONS = [
    { id: 'act-spoiler',  title: 'Toggle Spoiler Shield',             sub: 'Classify or reveal unwatched lore & twist links', keywords: 'spoiler shield hide classify first time', badge: 'Action', color: '#eab95e', run: () => { const on = DCAU.Store.toggleSpoilerShield(); DCAU.App.toast(on ? 'Spoiler Shield ON — unwatched lore classified.' : 'Spoiler Shield OFF.'); } },
    { id: 'act-tree',     title: 'Open Continuity Tree Map',          sub: 'Interactive 60-arc graph with 55 continuity wires', keywords: 'continuity tree map graph timeline reading order', badge: 'View', color: '#72c5f0', run: () => { DCAU.Store.treeTab = 'map'; DCAU.App.navigate('tree'); } },
    { id: 'act-queues',   title: 'Open Storyline Binge Queues',       sub: '10 character & storyline playlists', keywords: 'queues playlists binge watch order storylines', badge: 'View', color: '#8b80ff', run: () => { DCAU.Store.treeTab = 'queues'; DCAU.App.navigate('tree'); } },
    { id: 'act-dossiers', title: 'Open Watchtower Character Dossiers', sub: '15 iconic heroes & villains with voice cast tributes', keywords: 'characters dossiers cast voice actors villains heroes', badge: 'View', color: '#fb923c', run: () => { DCAU.Store.treeTab = 'dossiers'; DCAU.App.navigate('tree'); } },
    { id: 'act-stats',    title: 'Open Stats, Pace & Milestones',     sub: 'Completion rings, runtime, and Watchtower ranks', keywords: 'stats pace progress milestones rings telemetry', badge: 'View', color: '#ef6356', run: () => DCAU.App.navigate('stats') },
    { id: 'act-sync',     title: 'Transfer Progress (Link & QR)',     sub: 'Instant phone ↔ PC transfer link, QR code & sync code', keywords: 'sync code phone mobile qr transfer link backup', badge: 'Tool', color: '#4ade80', run: () => DCAU.App.showSyncCodeModal() },
    { id: 'act-ext',      title: 'Toggle Extended DCAU',              sub: 'Include Static Shock, The Zeta Project & 2017/2019 films', keywords: 'extended static shock zeta project harley quinn fatal five canon', badge: 'Mode', color: '#f5d04c', run: () => { const on = DCAU.Store.toggleExtendedMode(); DCAU.App.toast(on ? 'Extended DCAU ON — Static Shock, Zeta Project & films added (+80).' : 'Core Bruce Timm Canon active.'); } },
    { id: 'act-dossier',  title: 'Download Watchtower Dossier (.png)', sub: 'Export shareable dark-deco progress poster card', keywords: 'download export poster card png dossier share', badge: 'Export', color: '#f0be5b', run: () => DCAU.exportDossierPNG && DCAU.exportDossierPNG() }
  ];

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
      const { Store, ALL_ITEMS, CHAPTERS, THREADS, PLAYLIST_DEFS, ITEM_ARC_MAP, Dossiers, Credits } = DCAU;
      const q = this.query.toLowerCase().trim();
      const terms = q ? q.split(/\s+/).filter(Boolean) : [];
      const out = [];

      // 1. Character Dossiers, Story Threads & Quick Actions
      if (this.scope === 'all' || this.scope === 'commands') {
        if (Dossiers && Dossiers.LIST) {
          for (const d of Dossiers.LIST) {
            const hay = `${d.name} ${d.alias} ${d.voice} ${d.affiliation} dossier character voice`.toLowerCase();
            if (terms.length && terms.every(t => hay.includes(t))) {
              out.push({
                kind: 'dossier',
                dossier: d,
                title: `${d.name} (${d.alias})`,
                sub: `Watchtower Dossier · Voiced by ${d.voice}`,
                color: d.color,
                badge: 'Dossier'
              });
            }
          }
        }
        if (THREADS) {
          for (const th of THREADS) {
            if (th.id === 'all') continue;
            const pl = PLAYLIST_DEFS ? PLAYLIST_DEFS.find(p => p.id === th.id) : null;
            const hay = `${th.label} ${pl ? pl.title + ' ' + pl.tagline : ''} thread storyline arc`.toLowerCase();
            if ((this.scope === 'commands' && !terms.length) || (terms.length && terms.every(t => hay.includes(t)))) {
              out.push({
                kind: 'thread',
                thread: th,
                title: th.label,
                sub: pl ? `Highlight thread on Tree · ${pl.tagline}` : 'Highlight storyline thread on Continuity Tree',
                color: th.color,
                badge: 'Thread'
              });
            }
          }
        }
        for (const act of QUICK_ACTIONS) {
          const hay = `${act.title} ${act.sub} ${act.keywords}`.toLowerCase();
          if ((this.scope === 'commands' && !terms.length) || (terms.length && terms.every(t => hay.includes(t)))) {
            out.push({ kind: 'action', action: act, title: act.title, sub: act.sub, color: act.color, badge: act.badge });
          }
        }
      }

      // 2. All active Episodes, Films & Comics (with Story Arc & Thread indexing!)
      if (this.scope !== 'commands') {
        for (const item of ALL_ITEMS) {
          if (item.extended && !Store.extendedMode) continue;
          if (this.scope === 'remaining' && Store.done.has(item.id)) continue;
          if (this.scope === 'watch' && item.kind !== 'watch') continue;
          if (this.scope === 'read' && item.kind !== 'read') continue;
          if (this.scope === 'favorites' && !Store.favorites.has(item.id)) continue;
          if (this.scope === 'notes' && !Store.notes[item.id]) continue;

          if (!terms.length) {
            out.push({ kind: 'item', item });
            if (out.length >= 60) break;
            continue;
          }

          const chName = item.ch === 4 ? 'finale epilogue' : CHAPTERS[item.ch].name;
          const note = Store.notes[item.id] || '';
          const arcInfo = ITEM_ARC_MAP ? ITEM_ARC_MAP.get(item.id) : null;
          const arcHay = arcInfo ? `${arcInfo.arc.title} ${arcInfo.threads.map(t => t.label).join(' ')}` : '';
          const cred = Credits ? Credits.forItem(item) : null;
          const credHay = cred ? `${cred.year} ${cred.writer || ''} ${cred.director || ''} ${(cred.creators || []).join(' ')}` : '';
          const haystack = `${item.label} ${item.group.title} ${item.group.sub} ${chName} ${note} ${arcHay} ${credHay}`.toLowerCase();
          if (terms.every(t => haystack.includes(t))) {
            out.push({ kind: 'item', item });
            if (out.length >= 60) break;
          }
        }
      }

      this.matches = out;
      if (this.selectedIdx >= out.length) this.selectedIdx = Math.max(0, out.length - 1);
    },

    activateEntry(entry) {
      if (!entry) return;
      this.close();
      if (entry.kind === 'item') {
        DCAU.openDrawer(entry.item.id);
      } else if (entry.kind === 'dossier') {
        DCAU.Store.activeDossier = entry.dossier.id;
        DCAU.Store.treeTab = 'dossiers';
        DCAU.App.navigate('tree');
      } else if (entry.kind === 'thread') {
        DCAU.App.openTreeAt(null, entry.thread.id);
      } else if (entry.kind === 'action' && entry.action.run) {
        entry.action.run();
      }
    },

    renderResults() {
      const { Store, CHAPTERS, $, esc, nice, itemCover, ICONS } = DCAU;
      this.computeMatches();

      $('cmdkChips').querySelectorAll('button[data-cmdk-scope]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.cmdkScope === this.scope);
      });

      const list = $('cmdkResults');
      if (!this.matches.length) {
        list.innerHTML = `<div class="cmdk-empty">No matching episodes, comics, threads, or commands found.</div>`;
        return;
      }

      list.innerHTML = this.matches.map((entry, idx) => {
        if (entry.kind === 'thread' || entry.kind === 'action' || entry.kind === 'dossier') {
          const ico = entry.kind === 'thread' ? ICONS.compass : ICONS.shield;
          return `<div class="cmdk-row is-cmd ${idx === this.selectedIdx ? 'selected' : ''}" role="option" aria-selected="${idx === this.selectedIdx}" data-cmdk-idx="${idx}">
            <span class="cmdk-act-ico" style="--c:${entry.color}">${ico}</span>
            <div class="cmdk-row-main">
              <strong>${esc(entry.title)}</strong>
              <small>${esc(entry.sub)}</small>
            </div>
            <span class="cmdk-ch-pill" style="--c:${entry.color}">${esc(entry.badge)}</span>
          </div>`;
        }

        const item = entry.item;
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
          const entry = this.matches[Number(row.dataset.cmdkIdx)];
          this.activateEntry(entry);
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
          const entry = this.matches[this.selectedIdx];
          if (entry.kind === 'item') {
            DCAU.App.completeWithGuard(entry.item.id);
            this.renderResults();
          } else {
            this.activateEntry(entry);
          }
        } else if (e.key === 'Enter' && this.matches[this.selectedIdx]) {
          e.preventDefault();
          this.activateEntry(this.matches[this.selectedIdx]);
        }
      });
    }
  };

  DCAU.CmdK = CmdK;
})(window);
