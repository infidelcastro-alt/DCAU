/* Main Application Controller — Hash Routing, Split Tree/Stats Views, Hotkeys, Shift+Click Range & Sync Code */
(function (global) {
  'use strict';
  const DCAU = (global.DCAU = global.DCAU || {});

  const ROUTES = ['home', 'chapter', 'watch', 'comics', 'tree', 'stats', 'archive'];

  const SYNC_TEXT = {
    local: 'Saved automatically in this browser. Use Quick Sync Code or JSON backup to move between phone & PC.',
    connecting: 'Connecting to your Claude account…',
    synced: 'Synced to your Claude account across devices.',
    offline: 'Cloud sync unavailable right now. Progress is safely stored locally.'
  };

  let toastTimer = null;
  let suppressHashSync = false;

  const App = {
    init() {
      DCAU.Store.init();
      this.applyHash(false);
      DCAU.Store.subscribe(() => this.renderAll());
      DCAU.CmdK.bind();
      this.bindEvents();
      window.addEventListener('hashchange', () => this.applyHash(true));
      this.renderAll();
      this.syncHash(true);
      this.updateSyncUI();
      DCAU.Store.initCloudSync(() => this.updateSyncUI());
      this.registerOfflineSW();
    },

    registerOfflineSW() {
      if (!('serviceWorker' in navigator)) return;
      if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') return;

      let reloading = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloading) return;
        reloading = true;
        window.location.reload();
      });

      const showUpdateBanner = worker => {
        const bar = DCAU.$('swUpdateToast');
        const refreshBtn = DCAU.$('swRefreshBtn');
        const dismissBtn = DCAU.$('swDismissBtn');
        if (!bar || !refreshBtn) return;
        bar.classList.remove('hidden');
        refreshBtn.onclick = () => {
          bar.classList.add('hidden');
          if (worker) worker.postMessage({ type: 'SKIP_WAITING' });
          else window.location.reload();
        };
        if (dismissBtn) dismissBtn.onclick = () => bar.classList.add('hidden');
      };

      navigator.serviceWorker.register('./sw.js').then(reg => {
        const note = DCAU.$('syncNote');
        if (note && DCAU.Store.cloudState === 'local') {
          note.textContent = 'Offline-ready app cached on this device. Use Transfer Link / QR or JSON backup to move between phone & PC.';
        }
        if (reg.waiting && navigator.serviceWorker.controller) {
          showUpdateBanner(reg.waiting);
        }
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              showUpdateBanner(nw);
            }
          });
        });
      }).catch(() => {});
    },

    /* ==================== URL HASH ROUTING ==================== */
    buildHash() {
      const { Store, ReadingTree } = DCAU;
      const r = Store.route;
      if (r === 'home') return '#home';
      if (r === 'chapter') return `#chapter/${Store.activeChapter + 1}`;
      if (r === 'comics') return Store.comicEdition !== 'all' ? `#comics/${Store.comicEdition}` : '#comics';
      if (r === 'tree') {
        if (Store.treeTab === 'queues') return `#tree/queues/${Store.activePlaylist || 'cadmus'}`;
        if (Store.treeTab === 'dossiers') return `#tree/dossiers/${Store.activeDossier || 'batman'}`;
        if (ReadingTree && ReadingTree.activeThread && ReadingTree.activeThread !== 'all') {
          return `#tree/${ReadingTree.activeThread}`;
        }
        return '#tree';
      }
      return `#${r}`;
    },

    syncHash(replace = false) {
      if (suppressHashSync) return;
      const next = this.buildHash();
      if (window.location.hash === next) return;
      try {
        if (replace) history.replaceState(null, '', next);
        else history.pushState(null, '', next);
      } catch (e) {
        window.location.hash = next;
      }
    },

    applyHash(shouldRender = true) {
      const { Store, GROUP_MAP, ReadingTree, THREAD_MAP, PLAYLIST_MAP } = DCAU;
      let raw = (window.location.hash || '').replace(/^#\/?/, '').trim();
      if (!raw) {
        const pathSeg = (window.location.pathname || '').replace(/^\/+|\/+$/g, '').trim();
        if (pathSeg && pathSeg !== 'index.html') raw = pathSeg;
      }
      if (!raw) return;

      // Cross-Device Instant Transfer Link (#sync=DCAU2:... or #sync=DCAU1:...)
      if (raw.startsWith('sync=')) {
        const code = decodeURIComponent(raw.slice(5)).trim();
        try { history.replaceState(null, '', '#home'); } catch (_) { window.location.hash = '#home'; }
        setTimeout(() => this.promptIncomingSync(code), 80);
        return;
      }

      const parts = raw.split('/').filter(Boolean);
      let route = parts[0];
      if (route === 'timeline') route = 'tree'; // backward compatibility
      if (!ROUTES.includes(route)) route = 'home';

      suppressHashSync = true;
      Store.route = route;

      if (route === 'chapter' && parts[1]) {
        const chNum = Number(parts[1]) - 1;
        if (Number.isInteger(chNum) && chNum >= 0 && chNum < 4) {
          Store.activeChapter = chNum;
        }
      } else if (route === 'comics' && parts[1]) {
        if (parts[1] === 'all' || (GROUP_MAP.has(parts[1]) && GROUP_MAP.get(parts[1]).kind === 'read')) {
          Store.comicEdition = parts[1];
        }
      } else if (route === 'tree') {
        if (parts[1] === 'queues') {
          Store.treeTab = 'queues';
          if (parts[2] && PLAYLIST_MAP && PLAYLIST_MAP.has(parts[2])) {
            Store.activePlaylist = parts[2];
          }
        } else if (parts[1] === 'dossiers') {
          Store.treeTab = 'dossiers';
          if (parts[2] && DCAU.Dossiers && DCAU.Dossiers.MAP.has(parts[2])) {
            Store.activeDossier = parts[2];
          }
        } else {
          Store.treeTab = 'map';
          if (parts[1] && THREAD_MAP && THREAD_MAP.has(parts[1]) && ReadingTree) {
            ReadingTree.mode = 'arcs';
            ReadingTree.activeThread = parts[1];
          }
        }
      }

      suppressHashSync = false;
      if (shouldRender) this.renderAll();
    },

    renderAll() {
      const { Store, $ } = DCAU;
      DCAU.applyChapterTheme();
      DCAU.renderRail();

      for (const r of ROUTES) {
        const el = $('view-' + r);
        if (el) el.classList.toggle('hidden', Store.route !== r);
      }

      try {
        if (Store.route === 'home') DCAU.renderHome();
        else if (Store.route === 'chapter') DCAU.renderChapterView();
        else if (Store.route === 'watch') DCAU.renderWatchView();
        else if (Store.route === 'comics') DCAU.renderComicsView();
        else if (Store.route === 'tree') DCAU.renderTreeView();
        else if (Store.route === 'stats') DCAU.renderStatsView();
        else if (Store.route === 'archive') DCAU.renderArchiveView();
      } catch (err) {
        const activeView = $('view-' + Store.route);
        if (activeView) {
          activeView.innerHTML = `<div class="empty"><strong>Unable to render this view.</strong><br><small>${DCAU.esc(err && err.message ? err.message : String(err))}</small></div>`;
        }
      }

      if (Store.drawerItemId) DCAU.renderDrawer(false);
      if (DCAU.CmdK.isOpen) DCAU.CmdK.renderResults();
    },

    navigate(routeName, scrollTop = true) {
      if (routeName === 'timeline') routeName = 'tree';
      if (!ROUTES.includes(routeName)) routeName = 'home';
      if (DCAU.ReadingTree && DCAU.ReadingTree.fullscreen && routeName !== 'tree') {
        DCAU.ReadingTree.fullscreen = false;
        document.body.style.overflow = '';
      }
      DCAU.Store.route = routeName;
      this.syncHash(false);
      this.renderAll();
      if (scrollTop) {
        window.scrollTo({ top: 0, behavior: this.prefersReducedMotion() ? 'instant' : 'smooth' });
      }
    },

    prefersReducedMotion() {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    },

    updateSyncUI() {
      const { Store, $ } = DCAU;
      const note = $('syncNote');
      const dot = $('syncDot');
      if (note) note.textContent = SYNC_TEXT[Store.cloudState] || SYNC_TEXT.local;
      if (dot) {
        dot.dataset.s = Store.cloudState;
        dot.title = SYNC_TEXT[Store.cloudState] || '';
      }
    },

    toast(msg, allowUndo = false) {
      const { $ } = DCAU;
      const box = $('toast');
      const msgEl = $('toastMsg');
      const undoBtn = $('toastUndo');
      if (!box || !msgEl) return;
      msgEl.textContent = msg;
      undoBtn.classList.toggle('hidden', !allowUndo || !DCAU.Store.undoStack.length);
      box.classList.remove('hidden');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => box.classList.add('hidden'), allowUndo ? 5200 : 3400);
    },

    ask({ title, bodyHTML, yesLabel = 'Continue', showCancel = true }) {
      const { $ } = DCAU;
      return new Promise(resolve => {
        const box = $('ask');
        const back = document.activeElement;
        $('askTitle').textContent = title || 'Confirm';
        $('askBody').innerHTML = bodyHTML || '';
        $('askYes').textContent = yesLabel;
        $('askNo').classList.toggle('hidden', !showCancel);
        box.classList.remove('hidden');
        $('askYes').focus();

        const onKey = e => { if (e.key === 'Escape') finish(false); };
        function finish(val) {
          box.classList.add('hidden');
          $('askYes').onclick = $('askNo').onclick = null;
          box.onclick = null;
          document.removeEventListener('keydown', onKey);
          if (back && back.isConnected) back.focus({ preventScroll: true });
          resolve(val);
        }

        document.addEventListener('keydown', onKey);
        $('askYes').onclick = () => finish(true);
        $('askNo').onclick = () => finish(false);
        box.onclick = e => { if (e.target === box) finish(false); };
      });
    },

    async completeWithGuard(itemId) {
      const { Store, ALL_ITEMS } = DCAU;
      if (
        itemId === 'epilogue-1' &&
        Store.watchOrder === 'chronological' &&
        !Store.done.has(itemId) &&
        ALL_ITEMS.some(i => i.ch !== 4 && (!i.extended || Store.extendedMode) && !Store.done.has(i.id))
      ) {
        const ok = await this.ask({
          title: 'Watch Epilogue early?',
          bodyHTML: '<p><strong>Epilogue</strong> (JLU Episode 26) is designed as the final curtain of the entire DCAU. Mark it complete anyway?</p>',
          yesLabel: 'Mark complete'
        });
        if (!ok) return;
      }
      const res = Store.toggleItemDone(itemId);
      if (res) this.toast(res.label, true);
    },

    jumpToGroup(groupId) {
      const { Store, GROUP_MAP } = DCAU;
      const g = GROUP_MAP.get(groupId);
      if (!g) return;
      DCAU.closeDrawer();
      if (DCAU.ReadingTree && DCAU.ReadingTree.fullscreen) {
        DCAU.ReadingTree.fullscreen = false;
        document.body.style.overflow = '';
      }

      if (g.kind === 'read') {
        Store.comicEdition = g.id;
        Store.comicFilter = 'all';
        Store.comicSearch = '';
        if (g.ch < 4) Store.activeChapter = g.ch;
        this.navigate('comics', true);
      } else {
        Store.watchEra = String(g.ch);
        Store.watchFilter = 'all';
        Store.watchSearch = '';
        Store.openWatchGroups.add(g.id);
        if (g.ch < 4) Store.activeChapter = g.ch;
        this.navigate('watch', false);
        setTimeout(() => {
          const target = document.querySelector(`details[data-watch-group="${g.id}"]`);
          if (target) {
            target.open = true;
            target.scrollIntoView({ block: 'start', behavior: this.prefersReducedMotion() ? 'instant' : 'smooth' });
          }
        }, 70);
      }
    },

    openTreeAt(arcId = null, threadId = null) {
      const { Store, ReadingTree } = DCAU;
      DCAU.closeDrawer();
      Store.treeTab = 'map';
      ReadingTree.mode = 'arcs';
      if (threadId) ReadingTree.activeThread = threadId;
      else if (arcId) ReadingTree.activeThread = 'all';
      this.navigate('tree', true);
      if (arcId) {
        setTimeout(() => ReadingTree.focusNode(arcId), 80);
      }
    },

    promptIncomingSync(code) {
      let parsed;
      try {
        parsed = DCAU.Store.parseSyncCode(code);
      } catch (err) {
        this.toast(err.message || 'Transfer link could not be read.');
        return;
      }
      const watchCnt = parsed.doneIds.filter(id => DCAU.ITEM_MAP.get(id)?.kind === 'watch').length;
      const comicCnt = parsed.doneIds.filter(id => DCAU.ITEM_MAP.get(id)?.kind === 'read').length;
      const ownedCnt = parsed.ownedIds.length;
      const hasLocal = DCAU.Store.done.size > 0 || DCAU.Store.ownedPhysical.size > 0;

      this.ask({
        title: 'Import Progress from Another Device',
        yesLabel: 'Close',
        showCancel: false,
        bodyHTML: `
          <p style="margin-bottom:12px">This transfer link carries <strong>${watchCnt} watched</strong>, <strong>${comicCnt} comics read</strong>${ownedCnt ? `, and <strong>${ownedCnt} shelf items owned</strong>` : ''}${parsed.extendedMode ? ' (with Extended DCAU enabled)' : ''}.</p>
          <div style="display:grid;gap:8px">
            <button type="button" class="primary" id="incomingSyncMergeBtn">${hasLocal ? 'Merge With This Device (Recommended)' : 'Import Progress Now'}</button>
            ${hasLocal ? '<button type="button" id="incomingSyncReplaceBtn">Replace This Device’s Progress</button>' : ''}
          </div>`
      });
      setTimeout(() => {
        const mergeBtn = DCAU.$('incomingSyncMergeBtn');
        const replaceBtn = DCAU.$('incomingSyncReplaceBtn');
        if (mergeBtn) {
          mergeBtn.onclick = () => {
            const cnt = DCAU.Store.importSyncCode(code, hasLocal ? 'merge' : 'replace');
            DCAU.$('askYes').click();
            this.toast(hasLocal ? `Merged ${cnt} checkpoints onto this device.` : `Imported ${cnt} checkpoints!`, true);
          };
        }
        if (replaceBtn) {
          replaceBtn.onclick = () => {
            const cnt = DCAU.Store.importSyncCode(code, 'replace');
            DCAU.$('askYes').click();
            this.toast(`Replaced progress with ${cnt} checkpoints.`, true);
          };
        }
      }, 20);
    },

    showSyncCodeModal() {
      const code = DCAU.Store.exportSyncCode();
      const baseOrigin = window.location.protocol === 'file:'
        ? 'https://dcauvault.com/'
        : `${window.location.origin}${window.location.pathname}`;
      const transferUrl = `${baseOrigin}#sync=${encodeURIComponent(code)}`;
      const qrSvg = DCAU.qrToSVG ? DCAU.qrToSVG(transferUrl, 196) : '';

      this.ask({
        title: 'Transfer Progress (Phone ↔ PC)',
        yesLabel: 'Done',
        showCancel: false,
        bodyHTML: `
          <p style="margin-bottom:12px">Scan the QR code with your phone or copy the transfer link to mirror your watched episodes, comics read, collector shelf &amp; preferences — zero account needed.</p>
          ${qrSvg ? `<div class="sync-qr-wrap">${qrSvg}<small>Point your phone camera here to open &amp; sync</small></div>` : ''}
          <div style="display:grid;gap:8px;margin-bottom:14px">
            <button type="button" class="primary" id="copySyncLinkBtn">Copy Instant Transfer Link</button>
            <div style="display:flex;gap:8px">
              <input type="text" id="syncCodeOut" class="sync-code-box" style="flex:1;min-width:0" value="${DCAU.esc(code)}" readonly aria-label="Compact sync code">
              <button type="button" id="copySyncCodeBtn">Copy Code</button>
            </div>
          </div>
          <div style="display:grid;gap:8px;padding-top:12px;border-top:1px solid var(--line)">
            <label for="syncCodeIn" style="font-size:12px;color:var(--muted)">Paste a transfer link or sync code from another device:</label>
            <textarea id="syncCodeIn" class="sync-code-box" rows="2" placeholder="Paste https://dcauvault.com/#sync=… or DCAU2:…"></textarea>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="primary" id="mergeSyncCodeBtn" style="flex:1">Merge</button>
              <button type="button" id="applySyncCodeBtn" style="flex:1">Replace</button>
            </div>
          </div>`
      });
      setTimeout(() => {
        const copyLinkBtn = DCAU.$('copySyncLinkBtn');
        const copyBtn = DCAU.$('copySyncCodeBtn');
        const mergeBtn = DCAU.$('mergeSyncCodeBtn');
        const applyBtn = DCAU.$('applySyncCodeBtn');
        const outEl = DCAU.$('syncCodeOut');
        const inEl = DCAU.$('syncCodeIn');

        const extractCode = raw => {
          const v = String(raw || '').trim();
          const m = v.match(/#sync=([^\s]+)/i);
          return m ? decodeURIComponent(m[1]).trim() : v;
        };

        if (copyLinkBtn) {
          copyLinkBtn.onclick = () => {
            if (navigator.clipboard) {
              navigator.clipboard.writeText(transferUrl)
                .then(() => this.toast('Transfer link copied! Open it on your other device.'))
                .catch(() => this.toast('Could not auto-copy — scan the QR or copy the code below.'));
            } else {
              this.toast('Scan the QR or copy the code below.');
            }
          };
        }
        if (copyBtn && outEl) {
          copyBtn.onclick = () => {
            outEl.select();
            if (navigator.clipboard) {
              navigator.clipboard.writeText(outEl.value)
                .then(() => this.toast('Sync code copied!'))
                .catch(() => this.toast('Selected code — press Ctrl+C / Cmd+C to copy.'));
            } else {
              this.toast('Selected code — press Ctrl+C / Cmd+C to copy.');
            }
          };
        }
        const runImport = mode => {
          try {
            const cnt = DCAU.Store.importSyncCode(extractCode(inEl.value), mode);
            DCAU.$('askYes').click();
            this.toast(mode === 'merge' ? `Merged ${cnt} checkpoints onto this device.` : `Restored ${cnt} checkpoints from code.`, true);
          } catch (err) {
            this.toast(err.message || 'Invalid sync link or code.');
          }
        };
        if (mergeBtn && inEl) mergeBtn.onclick = () => runImport('merge');
        if (applyBtn && inEl) applyBtn.onclick = () => runImport('replace');
      }, 20);
    },

    showShortcutsModal() {
      this.ask({
        title: 'Keyboard Shortcuts',
        yesLabel: 'Done',
        showCancel: false,
        bodyHTML: `
          <div class="shortcut-table">
            <div class="shortcut-row"><span>Global search (all 539 titles &amp; notes)</span><span><kbd>⌘K</kbd> / <kbd>/</kbd></span></div>
            <div class="shortcut-row"><span>Navigate: Home / Watch / Comics / Tree / Stats / Archive</span><span><kbd>H</kbd> <kbd>W</kbd> <kbd>C</kbd> <kbd>M</kbd> <kbd>T</kbd> <kbd>A</kbd></span></div>
            <div class="shortcut-row"><span>Open Chapter Hub (I – IV)</span><span><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd></span></div>
            <div class="shortcut-row"><span>Detail Drawer: Step / Check / Fav / Rate</span><span><kbd>←</kbd><kbd>→</kbd> <kbd>Space</kbd> <kbd>F</kbd> <kbd>1–5</kbd></span></div>
            <div class="shortcut-row"><span>Bulk check range of episodes or issues</span><span><kbd>Shift</kbd> + Click</span></div>
            <div class="shortcut-row"><span>Undo last change</span><span><kbd>⌘Z</kbd> / <kbd>Ctrl+Z</kbd></span></div>
            <div class="shortcut-row"><span>Close drawer, fullscreen, or modal</span><span><kbd>Esc</kbd></span></div>
          </div>`
      });
    },

    showMobileDataSheet() {
      this.ask({
        title: 'Menu & Sync',
        yesLabel: 'Close',
        showCancel: false,
        bodyHTML: `
          <p style="margin-bottom:12px">${DCAU.esc(SYNC_TEXT[DCAU.Store.cloudState] || SYNC_TEXT.local)}</p>
          <div style="display:grid;gap:8px">
            <button type="button" id="mobArchiveTrigger">Open My Archive (${DCAU.Store.favorites.size} Favorites)</button>
            <button type="button" id="mobShieldTrigger">Spoiler Shield: ${DCAU.Store.spoilerShield ? 'ON (Tap to disable)' : 'OFF (Tap to enable)'}</button>
            <button type="button" class="primary" id="mobSyncCodeTrigger">Quick Sync Code (Phone ↔ PC)</button>
            <button type="button" id="mobExportTrigger">Export full backup (.json)</button>
            <button type="button" id="mobImportTrigger">Import backup (.json)</button>
            <button type="button" id="mobResetTrigger" style="color:var(--danger)">Reset all progress</button>
          </div>`
      });
      setTimeout(() => {
        const arch = DCAU.$('mobArchiveTrigger');
        const shd = DCAU.$('mobShieldTrigger');
        const sc = DCAU.$('mobSyncCodeTrigger');
        const exp = DCAU.$('mobExportTrigger');
        const imp = DCAU.$('mobImportTrigger');
        const rst = DCAU.$('mobResetTrigger');
        if (arch) arch.onclick = () => { DCAU.$('askYes').click(); this.navigate('archive'); };
        if (shd) shd.onclick = () => {
          DCAU.$('askYes').click();
          const on = DCAU.Store.toggleSpoilerShield();
          this.toast(on ? 'Spoiler Shield ON — unwatched lore classified.' : 'Spoiler Shield OFF.');
        };
        if (sc) sc.onclick = () => { DCAU.$('askYes').click(); setTimeout(() => this.showSyncCodeModal(), 30); };
        if (exp) exp.onclick = () => { DCAU.$('askYes').click(); this.exportBackup(); };
        if (imp) imp.onclick = () => { DCAU.$('askYes').click(); DCAU.$('fileInput').click(); };
        if (rst) rst.onclick = async () => {
          DCAU.$('askYes').click();
          const ok = await this.ask({
            title: 'Reset all progress?',
            bodyHTML: '<p>This clears all completions, favorites, ratings, and personal notes. You can Undo immediately after.</p>',
            yesLabel: 'Reset everything'
          });
          if (ok) { DCAU.Store.resetAll(); this.toast('All progress reset.', true); }
        };
      }, 20);
    },

    exportBackup() {
      const json = JSON.stringify(DCAU.Store.snapshot(), null, 2);
      if (DCAU.Store.downloadsNS) {
        DCAU.Store.downloadsNS.save({ filename: 'DCAU-progress-v2.json', data: json })
          .then(() => this.toast('Progress backup saved.'))
          .catch(() => this.copyFallback(json));
        return;
      }
      try {
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'DCAU-progress-v2.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        this.toast('Backup exported (progress, notes, ratings & favorites).');
      } catch (e) {
        this.copyFallback(json);
      }
    },

    copyFallback(json) {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(json)
          .then(() => this.toast('Backup JSON copied to clipboard.'))
          .catch(() => this.toast('Unable to export backup here.'));
      } else {
        this.toast('Unable to export backup here.');
      }
    },

    bindEvents() {
      const { Store, GROUP_MAP, GROUPS, ITEM_MAP, $ } = DCAU;
      let shiftHeldOnClick = false;
      document.addEventListener('pointerdown', e => { shiftHeldOnClick = Boolean(e.shiftKey); }, true);

      document.addEventListener('click', async e => {
        const menu = $('menu');
        if (menu && menu.open && (!menu.contains(e.target) || e.target.closest('.menu-pop button'))) {
          menu.open = false;
        }
        document.querySelectorAll('details.watch-options-pop[open]').forEach(pop => {
          if (!pop.contains(e.target) || e.target.closest('.watch-options-menu button')) {
            pop.open = false;
          }
        });

        // Dismiss in-tree search dropdown when clicking outside .tree-search-box
        if (DCAU.ReadingTree && DCAU.ReadingTree.searchQuery && !e.target.closest('.tree-search-box')) {
          DCAU.ReadingTree.searchQuery = '';
          const ts = $('treeSearchInput');
          if (ts) ts.value = '';
          DCAU.ReadingTree.syncSearchDOM();
        }

        if (e.target === $('drawerBackdrop') || e.target.closest('#closeDrawerBtn')) {
          DCAU.closeDrawer();
          return;
        }

        // Full-Screen Cover Lightbox open / close
        if (e.target === $('coverLightbox') || e.target.closest('#closeLightboxBtn')) {
          DCAU.closeLightbox();
          return;
        }
        const lbBtn = e.target.closest('[data-open-lightbox]');
        if (lbBtn) {
          DCAU.openLightbox(lbBtn.dataset.openLightbox, lbBtn.dataset.lightboxTitle || '', lbBtn.dataset.lightboxFallback || '');
          return;
        }

        // Download Watchtower Dossier PNG
        if (e.target.closest('#downloadDossierBtn')) {
          DCAU.exportDossierPNG();
          return;
        }

        // Dismiss first-visit Spoiler Shield nudge
        if (e.target.closest('[data-dismiss-nudge]')) {
          Store.nudgeDismissed = true;
          const n = $('treeSpoilerNudge');
          if (n) n.remove();
          return;
        }

        if (e.target.closest('#toastUndo')) {
          const undone = Store.undo();
          if (undone) this.toast(`Undid: ${undone}`);
          return;
        }

        if (e.target.closest('#openCmdk') || e.target.closest('#mobSearchBtn')) {
          DCAU.CmdK.open();
          return;
        }

        if (e.target.closest('#mobMenuBtn')) {
          this.showMobileDataSheet();
          return;
        }

        // Single-item complete button
        const compBtn = e.target.closest('[data-complete]');
        if (compBtn) {
          e.stopPropagation();
          await this.completeWithGuard(compBtn.dataset.complete);
          return;
        }

        // Drawer bulk catch-up ("Mark #1..N complete")
        const catchBtn = e.target.closest('[data-catchup-to]');
        if (catchBtn) {
          const item = ITEM_MAP.get(catchBtn.dataset.catchupTo);
          if (!item) return;
          const ordered = item.kind === 'watch' && DCAU.orderedGroupItems
            ? DCAU.orderedGroupItems(item.group, Store.watchOrder)
            : item.group.items;
          const ordIdx = Math.max(0, ordered.findIndex(x => x.id === item.id));
          const ids = ordered.slice(0, ordIdx + 1).map(i => i.id);
          const label = `Completed #1–${ordIdx + 1} of ${item.group.title}`;
          Store.setItemsDone(ids, true, label);
          this.toast(label, true);
          return;
        }

        // Favorite toggle
        const favBtn = e.target.closest('[data-fav]');
        if (favBtn) {
          e.stopPropagation();
          const added = Store.toggleFavorite(favBtn.dataset.fav);
          this.toast(added ? 'Added to Favorites ★' : 'Removed from Favorites', true);
          return;
        }

        // Physical Collector's Shelf owned toggle
        const ownBtn = e.target.closest('[data-toggle-owned]');
        if (ownBtn) {
          e.stopPropagation();
          const owned = Store.toggleOwnedPhysical(ownBtn.dataset.toggleOwned);
          this.toast(owned ? 'Added to your Collector’s Shelf ✓' : 'Removed from Collector’s Shelf', true);
          return;
        }

        // Open Slide-Over Detail Drawer (or center tilted side cover first in 3D Cover Flow)
        const inspectBtn = e.target.closest('[data-inspect]');
        if (inspectBtn) {
          const cfWall = inspectBtn.closest('.cover-wall[data-cf-group]');
          if (cfWall && cfWall.dataset.skipClick === '1') return;
          const cfCard = inspectBtn.closest('.cover-wall[data-cf-group] .comic-card');
          if (cfCard && !cfCard.classList.contains('is-cf-center')) {
            if (cfWall) {
              const targetLeft = cfCard.offsetLeft - (cfWall.clientWidth - cfCard.offsetWidth) * 0.5;
              cfWall.scrollTo({ left: Math.max(0, targetLeft), behavior: this.prefersReducedMotion() ? 'instant' : 'smooth' });
              return;
            }
          }
          DCAU.openDrawer(inspectBtn.dataset.inspect);
          return;
        }

        // Drawer Prev/Next or Continuity Link step
        const stepBtn = e.target.closest('[data-drawer-step]');
        if (stepBtn && stepBtn.dataset.drawerStep) {
          DCAU.openDrawer(stepBtn.dataset.drawerStep);
          return;
        }

        // Drawer -> Continuity Tree jumps
        const locArc = e.target.closest('[data-locate-tree-arc]');
        if (locArc) {
          this.openTreeAt(locArc.dataset.locateTreeArc, null);
          return;
        }
        const openThread = e.target.closest('[data-open-tree-thread]');
        if (openThread) {
          this.openTreeAt(null, openThread.dataset.openTreeThread);
          return;
        }

        // Drawer 5-Star Rating
        const rateBtn = e.target.closest('[data-rate]');
        if (rateBtn && Store.drawerItemId) {
          const val = Number(rateBtn.dataset.rate);
          const cur = Store.ratings[Store.drawerItemId] || 0;
          Store.setRating(Store.drawerItemId, val === cur ? 0 : val);
          return;
        }

        // Route navigation
        const routeBtn = e.target.closest('[data-route]');
        if (routeBtn) {
          this.navigate(routeBtn.dataset.route);
          return;
        }

        // Open unified Chapter Hub
        const openCh = e.target.closest('[data-open-chapter]');
        if (openCh) {
          const idx = Number(openCh.dataset.openChapter);
          Store.activeChapter = idx;
          Store.chapterTab = 'all';
          Store.chapterFilter = 'all';
          Store.chapterSearch = '';
          const firstUnf = GROUPS.find(g => g.ch === idx && g.kind === 'watch' && Store.groupDoneCount(g) < g.items.length)
            || GROUPS.find(g => g.ch === idx && g.kind === 'watch');
          if (firstUnf) Store.openWatchGroups.add(firstUnf.id);
          Store.save();
          this.navigate('chapter');
          return;
        }

        const chTab = e.target.closest('[data-chapter-tab]');
        if (chTab) {
          Store.chapterTab = chTab.dataset.chapterTab;
          DCAU.renderChapterView();
          return;
        }

        const chFilt = e.target.closest('[data-chapter-filter]');
        if (chFilt) {
          Store.chapterFilter = chFilt.dataset.chapterFilter;
          DCAU.renderChapterView();
          return;
        }

        // Select Era
        const eraBtn = e.target.closest('[data-select-era]');
        if (eraBtn) {
          const idx = Number(eraBtn.dataset.selectEra);
          Store.setActiveChapter(idx);
          if (Store.route === 'watch') {
            Store.watchEra = String(idx);
            DCAU.renderWatchView();
          }
          return;
        }

        const openWatchEra = e.target.closest('[data-open-watch-era]');
        if (openWatchEra) {
          const idx = Number(openWatchEra.dataset.openWatchEra);
          Store.activeChapter = idx;
          Store.watchEra = String(idx);
          Store.watchFilter = 'all';
          const firstG = GROUPS.find(g => g.ch === idx && g.kind === 'watch');
          if (firstG) Store.openWatchGroups.add(firstG.id);
          this.navigate('watch');
          return;
        }

        const openComicEra = e.target.closest('[data-open-comic-era]');
        if (openComicEra) {
          const idx = Number(openComicEra.dataset.openComicEra);
          Store.activeChapter = idx;
          const firstComic = GROUPS.find(g => g.ch === idx && g.kind === 'read');
          Store.comicEdition = firstComic ? firstComic.id : 'all';
          Store.comicFilter = 'all';
          this.navigate('comics');
          return;
        }

        const jumpGrp = e.target.closest('[data-jump-group]');
        if (jumpGrp) {
          this.jumpToGroup(jumpGrp.dataset.jumpGroup);
          return;
        }

        // Watch view controls
        const wOrder = e.target.closest('[data-watch-order]');
        if (wOrder) {
          const mode = wOrder.dataset.watchOrder;
          Store.setWatchOrder(mode);
          const labels = {
            chronological: 'Switched to Canonical Chronological Order.',
            production: 'Switched to WB Production Order (1991–2014).',
            airdate: 'Switched to Interleaved Airdate Feed (1991–2014).'
          };
          this.toast(labels[mode] || labels.chronological);
          return;
        }

        const adYear = e.target.closest('[data-airdate-year]');
        if (adYear) {
          Store.airdateYear = adYear.dataset.airdateYear;
          DCAU.renderWatchView();
          return;
        }

        const adShow = e.target.closest('[data-airdate-show]');
        if (adShow) {
          Store.airdateShow = adShow.dataset.airdateShow;
          DCAU.renderWatchView();
          return;
        }

        const pEra = e.target.closest('[data-prod-era]');
        if (pEra) {
          Store.prodEra = pEra.dataset.prodEra;
          DCAU.renderWatchView();
          return;
        }

        if (e.target.closest('[data-toggle-extended]')) {
          const on = Store.toggleExtendedMode();
          this.toast(on
            ? 'Extended DCAU ON — Static Shock, The Zeta Project & 2017/2019 films added (+80).'
            : 'Core Bruce Timm Canon active (313 screen entries). Your Extended progress is preserved.');
          return;
        }

        if (e.target.closest('[data-toggle-watch-filters]')) {
          Store.watchFiltersOpen = !Store.watchFiltersOpen;
          DCAU.renderWatchView();
          return;
        }

        if (e.target.closest('[data-clear-watch-filters]')) {
          Store.watchFilter = 'all';
          Store.watchEra = 'all';
          Store.prodEra = 'all';
          Store.airdateYear = 'all';
          Store.airdateShow = 'all';
          DCAU.renderWatchView();
          return;
        }

        const wEra = e.target.closest('[data-watch-era]');
        if (wEra) {
          Store.watchEra = wEra.dataset.watchEra;
          if (Store.watchEra !== 'all' && Number(Store.watchEra) < 4) {
            Store.activeChapter = Number(Store.watchEra);
            DCAU.applyChapterTheme();
            DCAU.renderRail();
          }
          DCAU.renderWatchView();
          return;
        }

        const wFilt = e.target.closest('[data-watch-filter]');
        if (wFilt) {
          Store.watchFilter = wFilt.dataset.watchFilter;
          DCAU.renderWatchView();
          return;
        }

        const toggleAllWatch = e.target.closest('#toggleAllWatchGroups');
        if (toggleAllWatch) {
          const expand = toggleAllWatch.dataset.mode !== 'collapse';
          GROUPS.filter(g => g.kind === 'watch').forEach(g => {
            if (expand) Store.openWatchGroups.add(g.id);
            else Store.openWatchGroups.delete(g.id);
          });
          DCAU.renderWatchView();
          return;
        }

        // Comic Vault controls
        const cEd = e.target.closest('[data-comic-edition]');
        if (cEd) {
          Store.comicEdition = cEd.dataset.comicEdition;
          const g = GROUP_MAP.get(Store.comicEdition);
          if (g && g.ch < 4) {
            Store.activeChapter = g.ch;
            DCAU.applyChapterTheme();
            DCAU.renderRail();
          }
          this.syncHash(true);
          DCAU.renderComicsView();
          return;
        }

        const cFilt = e.target.closest('[data-comic-filter]');
        if (cFilt) {
          Store.comicFilter = cFilt.dataset.comicFilter;
          DCAU.renderComicsView();
          return;
        }

        const cView = e.target.closest('[data-comic-view]');
        if (cView) {
          Store.comicView = cView.dataset.comicView;
          if (Store.route === 'chapter') DCAU.renderChapterView();
          else DCAU.renderComicsView();
          return;
        }

        const cSize = e.target.closest('[data-comic-size]');
        if (cSize) {
          Store.comicSize = cSize.dataset.comicSize;
          DCAU.renderComicsView();
          return;
        }

        const expEd = e.target.closest('[data-expand-comic-edition]');
        if (expEd) {
          Store.expandedComicEditions.add(expEd.dataset.expandComicEdition);
          if (Store.route === 'chapter') DCAU.renderChapterView();
          else DCAU.renderComicsView();
          return;
        }

        // Spoiler Shield global toggle
        if (e.target.closest('[data-toggle-spoiler]')) {
          const on = Store.toggleSpoilerShield();
          this.toast(on ? 'Spoiler Shield ON — unwatched lore & twist links classified.' : 'Spoiler Shield OFF — all lore & continuity links visible.');
          return;
        }

        // Temporarily reveal a single classified spoiler item
        const revealBtn = e.target.closest('[data-reveal-spoiler]');
        if (revealBtn) {
          e.stopPropagation();
          Store.revealSpoiler(revealBtn.dataset.revealSpoiler);
          return;
        }

        // Continuity Tree sub-tab switcher (Interactive Map <-> Storyline Queues <-> Character Dossiers)
        const treeTabBtn = e.target.closest('[data-tree-tab]');
        if (treeTabBtn) {
          const nextTab = treeTabBtn.dataset.treeTab;
          Store.treeTab = (nextTab === 'queues' || nextTab === 'dossiers') ? nextTab : 'map';
          this.syncHash(false);
          DCAU.renderTreeView();
          return;
        }

        // Character Dossier selection
        const selDos = e.target.closest('[data-select-dossier]');
        if (selDos) {
          Store.activeDossier = selDos.dataset.selectDossier;
          this.syncHash(true);
          DCAU.renderTreeView();
          return;
        }

        // Search by Creator (from Detail Drawer or Stats Architects cards)
        const creatorBtn = e.target.closest('[data-search-creator]');
        if (creatorBtn) {
          const name = creatorBtn.dataset.searchCreator;
          DCAU.closeDrawer();
          DCAU.CmdK.query = name;
          DCAU.CmdK.scope = 'all';
          DCAU.CmdK.open();
          return;
        }

        // Curated Storyline Playlists controls
        const selPl = e.target.closest('[data-select-playlist]');
        if (selPl) {
          Store.activePlaylist = selPl.dataset.selectPlaylist;
          this.syncHash(true);
          DCAU.renderTreeView();
          return;
        }

        const plWatch = e.target.closest('[data-pl-watchonly]');
        if (plWatch) {
          Store.playlistWatchOnly = plWatch.dataset.plWatchonly === 'true';
          DCAU.renderTreeView();
          return;
        }

        const launchPl = e.target.closest('[data-launch-playlist]');
        if (launchPl) {
          const pid = launchPl.dataset.launchPlaylist;
          if (DCAU.ReadingTree && DCAU.ReadingTree.fullscreen) {
            DCAU.ReadingTree.fullscreen = false;
            document.body.style.overflow = '';
          }
          if (DCAU.PLAYLIST_MAP && DCAU.PLAYLIST_MAP.has(pid)) {
            Store.activePlaylist = pid;
            Store.treeTab = 'queues';
            this.syncHash(false);
            DCAU.renderTreeView();
            window.scrollTo({ top: 0, behavior: this.prefersReducedMotion() ? 'instant' : 'smooth' });
          }
          return;
        }

        const hiTree = e.target.closest('[data-highlight-tree-thread]');
        if (hiTree) {
          const tid = hiTree.dataset.highlightTreeThread || 'all';
          Store.treeTab = 'map';
          DCAU.ReadingTree.mode = 'arcs';
          DCAU.ReadingTree.activeThread = tid;
          DCAU.ReadingTree.selectedId = null;
          DCAU.ReadingTree.selectedEdgeIdx = null;
          this.syncHash(false);
          DCAU.renderTreeView();
          window.scrollTo({ top: 0, behavior: this.prefersReducedMotion() ? 'instant' : 'smooth' });
          return;
        }

        const focusScroll = e.target.closest('[data-tree-focus-scroll]');
        if (focusScroll) {
          e.stopPropagation();
          this.openTreeAt(focusScroll.dataset.treeFocusScroll, null);
          return;
        }

        // Interactive Reading Tree controls (Zero-Flicker Surgical Updates!)
        const treeEdgeHit = e.target.closest('[data-tree-edge]');
        if (treeEdgeHit) {
          DCAU.ReadingTree.selectEdge(Number(treeEdgeHit.dataset.treeEdge));
          return;
        }

        const treeFocus = e.target.closest('[data-tree-focus]');
        if (treeFocus) {
          DCAU.ReadingTree.focusNode(treeFocus.dataset.treeFocus);
          return;
        }

        const treeNode = e.target.closest('[data-tree-node]');
        if (treeNode) {
          DCAU.ReadingTree.selectNode(treeNode.dataset.treeNode);
          return;
        }

        const treeMode = e.target.closest('[data-tree-mode]');
        if (treeMode) {
          DCAU.ReadingTree.mode = treeMode.dataset.treeMode;
          DCAU.ReadingTree.selectedId = null;
          DCAU.ReadingTree.selectedEdgeIdx = null;
          DCAU.ReadingTree.searchQuery = '';
          DCAU.ReadingTree._initializedView = false;
          DCAU.renderTreeView();
          return;
        }

        const treeThread = e.target.closest('[data-tree-thread]');
        if (treeThread) {
          DCAU.ReadingTree.setThread(treeThread.dataset.treeThread, true);
          return;
        }

        const toggleArc = e.target.closest('[data-tree-toggle-arc]');
        if (toggleArc) {
          e.stopPropagation();
          const msg = DCAU.ReadingTree.toggleArc(toggleArc.dataset.treeToggleArc);
          if (msg) this.toast(msg, true);
          return;
        }

        const treeZoom = e.target.closest('[data-tree-zoom]');
        if (treeZoom) {
          DCAU.ReadingTree.zoomStep(treeZoom.dataset.treeZoom);
          return;
        }

        const treeAct = e.target.closest('[data-tree-action]');
        if (treeAct) {
          const act = treeAct.dataset.treeAction;
          if (act === 'unfinished') {
            DCAU.ReadingTree.toggleUnfinished();
          } else if (act === 'clean-wires') {
            DCAU.ReadingTree.toggleCleanWires();
          } else if (act === 'focus-next') {
            DCAU.ReadingTree.focusNextUp();
          } else if (act === 'fullscreen') {
            DCAU.ReadingTree.fullscreen = !DCAU.ReadingTree.fullscreen;
            document.body.style.overflow = DCAU.ReadingTree.fullscreen ? 'hidden' : '';
            DCAU.ReadingTree._initializedView = false;
            DCAU.renderTreeView();
          } else if (act === 'close-insp') {
            DCAU.ReadingTree.closeInspector();
          }
          return;
        }

        // Archive tab switch
        const archTab = e.target.closest('[data-archive-tab]');
        if (archTab) {
          Store.archiveTab = archTab.dataset.archiveTab;
          DCAU.renderArchiveView();
          return;
        }

        // Shuffle comic in Pick Your Pace
        if (e.target.closest('#shuffleComic')) {
          const { pool } = Store.nextComic();
          const others = pool.filter(i => i.id !== Store.chosenComicId);
          if (others.length) {
            Store.chosenComicId = others[Math.floor(Math.random() * others.length)].id;
            this.renderAll();
          }
          return;
        }

        // Complete next in group
        const nextBtn = e.target.closest('[data-next]');
        if (nextBtn) {
          const g = GROUP_MAP.get(nextBtn.dataset.next);
          if (!g) return;
          const item = Store.firstUnfinishedInGroup(g);
          if (g.kind === 'watch') Store.openWatchGroups.add(g.id);
          if (item) {
            Store.setItemsDone([item.id], true, `Completed "${item.shortTitle}"`);
            this.toast(`Completed "${item.shortTitle}"`, true);
          }
          return;
        }

        // Complete / Uncheck entire group
        const allBtn = e.target.closest('[data-all]');
        if (allBtn) {
          const g = GROUP_MAP.get(allBtn.dataset.all);
          if (!g) return;
          if (g.kind === 'watch') Store.openWatchGroups.add(g.id);
          const makeComplete = Store.groupDoneCount(g) !== g.items.length;
          const ok = await this.ask({
            title: makeComplete ? 'Complete entire collection?' : 'Uncheck entire collection?',
            bodyHTML: `<p>${makeComplete ? 'Mark' : 'Uncheck'} all <strong>${g.items.length} checkpoints</strong> in <em>${DCAU.esc(g.title)}</em>?</p>`,
            yesLabel: makeComplete ? 'Complete all' : 'Uncheck all'
          });
          if (ok) {
            const label = `${makeComplete ? 'Completed' : 'Unchecked'} ${g.title}`;
            Store.setItemsDone(g.items.map(i => i.id), makeComplete, label);
            this.toast(label, true);
          }
          return;
        }

        // Backup Menu Actions
        if (e.target.closest('#syncCodeBtn') || e.target.closest('[data-open-sync]')) {
          document.querySelectorAll('details.watch-options-pop[open]').forEach(d => { d.open = false; });
          this.showSyncCodeModal();
          return;
        }
        if (e.target.closest('#exportBtn')) { this.exportBackup(); return; }
        if (e.target.closest('#importBtn')) { $('fileInput').click(); return; }
        if (e.target.closest('#shortcutsBtn')) { this.showShortcutsModal(); return; }
        if (e.target.closest('#resetBtn')) {
          const ok = await this.ask({
            title: 'Reset all progress?',
            bodyHTML: '<p>This clears all completions, favorites, ratings, and personal notes. You can Undo immediately after.</p>',
            yesLabel: 'Reset everything'
          });
          if (ok) {
            Store.resetAll();
            this.toast('All progress reset.', true);
          }
        }
      });

      // Checkbox changes (Screening Room & Comic Compact List) + Shift+Click Range Check!
      document.addEventListener('change', e => {
        const input = e.target;
        if (!input.matches('input[data-item]')) return;
        const gEl = input.closest('details[data-watch-group]');
        if (gEl) Store.openWatchGroups.add(gEl.dataset.watchGroup);
        const id = input.dataset.item;
        const item = ITEM_MAP.get(id);
        if (!item) return;

        let idsToSet = [id];
        let label = input.checked ? `Completed "${item.shortTitle}"` : `Unchecked "${item.shortTitle}"`;

        if (shiftHeldOnClick && Store.lastCheckedItemId) {
          const prev = ITEM_MAP.get(Store.lastCheckedItemId);
          if (prev && prev.id !== item.id) {
            if (Store.route === 'watch' && Store.watchOrder === 'airdate' && DCAU.getAirdateFeed) {
              const feed = DCAU.getAirdateFeed().map(e => e.item);
              const prevIdx = feed.findIndex(x => x.id === prev.id);
              const curIdx = feed.findIndex(x => x.id === item.id);
              if (prevIdx >= 0 && curIdx >= 0) {
                const lo = Math.min(prevIdx, curIdx);
                const hi = Math.max(prevIdx, curIdx);
                idsToSet = feed.slice(lo, hi + 1).map(i => i.id);
                label = `${input.checked ? 'Completed' : 'Unchecked'} ${idsToSet.length} items (#${lo + 1}–${hi + 1})`;
              }
            } else if (prev.groupId === item.groupId) {
              const ordered = item.kind === 'watch' && DCAU.orderedGroupItems
                ? DCAU.orderedGroupItems(item.group, Store.watchOrder)
                : item.group.items;
              const prevIdx = ordered.findIndex(x => x.id === prev.id);
              const curIdx = ordered.findIndex(x => x.id === item.id);
              if (prevIdx >= 0 && curIdx >= 0) {
                const lo = Math.min(prevIdx, curIdx);
                const hi = Math.max(prevIdx, curIdx);
                idsToSet = ordered.slice(lo, hi + 1).map(i => i.id);
                label = `${input.checked ? 'Completed' : 'Unchecked'} ${idsToSet.length} items (#${lo + 1}–${hi + 1})`;
              }
            }
          }
        }
        Store.lastCheckedItemId = id;
        Store.setItemsDone(idsToSet, input.checked, label);
        this.toast(label, true);
        const replacement = document.querySelector(`input[data-item="${id}"]`);
        if (replacement) replacement.focus({ preventScroll: true });
      });

      // Import JSON Backup
      $('fileInput').addEventListener('change', async e => {
        const file = e.target.files[0];
        if (!file) return;
        try {
          const parsed = JSON.parse(await file.text());
          const ok = await this.ask({
            title: 'Restore backup?',
            bodyHTML: `<p>Replace your current progress with <strong>${DCAU.esc(file.name)}</strong>? (${Array.isArray(parsed.done) ? parsed.done.length : 0} completed checkpoints found.)</p>`,
            yesLabel: 'Restore backup'
          });
          if (ok) {
            const res = Store.importBackup(parsed);
            const extra = res.skipped ? ` (${res.skipped} unrecognized skipped)` : '';
            this.toast(`Restored ${res.imported} checkpoints${extra}.`, true);
          }
        } catch (err) {
          this.toast('Unable to import: please choose a valid DCAU progress JSON file.');
        }
        e.target.value = '';
      });

      // Global & Detail-Drawer Keyboard Shortcuts
      document.addEventListener('keydown', e => {
        const ae = document.activeElement;
        const tag = (ae && ae.tagName || '').toLowerCase();
        const isTyping = tag === 'input' || tag === 'textarea' || Boolean(ae && ae.isContentEditable);

        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          if (DCAU.CmdK.isOpen) DCAU.CmdK.close();
          else DCAU.CmdK.open();
          return;
        }

        if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !isTyping) {
          if (Store.undoStack.length) {
            e.preventDefault();
            const undone = Store.undo();
            if (undone) this.toast(`Undid: ${undone}`);
          }
          return;
        }

        if (e.key === 'Escape') {
          const lb = $('coverLightbox');
          if (lb && !lb.classList.contains('hidden')) { DCAU.closeLightbox(); return; }
          if (DCAU.ReadingTree && DCAU.ReadingTree.searchQuery) {
            DCAU.ReadingTree.searchQuery = '';
            const ts = $('treeSearchInput');
            if (ts) { ts.value = ''; ts.blur(); }
            DCAU.ReadingTree.syncSearchDOM();
            return;
          }
          const menu = $('menu');
          if (menu && menu.open) { menu.open = false; return; }
          if (Store.drawerItemId) { DCAU.closeDrawer(); return; }
          if (DCAU.ReadingTree && DCAU.ReadingTree.fullscreen) {
            DCAU.ReadingTree.fullscreen = false;
            document.body.style.overflow = '';
            DCAU.ReadingTree._initializedView = false;
            DCAU.renderTreeView();
            return;
          }
        }

        // Detail Drawer Power Hotkeys (when open and not typing in Notes)
        if (Store.drawerItemId && !isTyping && $('ask').classList.contains('hidden')) {
          const curItem = ITEM_MAP.get(Store.drawerItemId);
          if (curItem) {
            if (e.key === 'ArrowLeft' && curItem.indexInGroup > 0) {
              e.preventDefault();
              DCAU.openDrawer(curItem.group.items[curItem.indexInGroup - 1].id);
              return;
            }
            if (e.key === 'ArrowRight' && curItem.indexInGroup < curItem.group.items.length - 1) {
              e.preventDefault();
              DCAU.openDrawer(curItem.group.items[curItem.indexInGroup + 1].id);
              return;
            }
            if (e.key === ' ' && tag !== 'button') {
              e.preventDefault();
              this.completeWithGuard(curItem.id);
              return;
            }
            if (e.key.toLowerCase() === 'f') {
              e.preventDefault();
              const added = Store.toggleFavorite(curItem.id);
              this.toast(added ? 'Added to Favorites ★' : 'Removed from Favorites', true);
              return;
            }
            if (['1', '2', '3', '4', '5'].includes(e.key)) {
              e.preventDefault();
              const val = Number(e.key);
              const cur = Store.ratings[curItem.id] || 0;
              Store.setRating(curItem.id, val === cur ? 0 : val);
              return;
            }
          }
        }

        if ((e.key === 'Enter' || e.key === ' ') && ae && ae.matches('[role="button"][data-inspect], [role="button"][data-open-chapter], [role="button"][data-select-era]')) {
          e.preventDefault();
          ae.click();
          return;
        }

        if (isTyping || DCAU.CmdK.isOpen || Store.drawerItemId || !$('ask').classList.contains('hidden')) return;

        const k = e.key.toLowerCase();
        if (e.key === '/') { e.preventDefault(); DCAU.CmdK.open(); }
        else if (e.key === '?') { e.preventDefault(); this.showShortcutsModal(); }
        else if (k === 'h') { e.preventDefault(); this.navigate('home'); }
        else if (k === 'w') { e.preventDefault(); this.navigate('watch'); }
        else if (k === 'c') { e.preventDefault(); this.navigate('comics'); }
        else if (k === 'm') { e.preventDefault(); this.navigate('tree'); }
        else if (k === 't') { e.preventDefault(); this.navigate('stats'); }
        else if (k === 'a') { e.preventDefault(); this.navigate('archive'); }
        else if (['1', '2', '3', '4'].includes(e.key)) {
          e.preventDefault();
          const idx = Number(e.key) - 1;
          Store.activeChapter = idx;
          Store.chapterTab = 'all';
          Store.chapterFilter = 'all';
          Store.chapterSearch = '';
          const firstUnf = GROUPS.find(g => g.ch === idx && g.kind === 'watch' && Store.groupDoneCount(g) < g.items.length)
            || GROUPS.find(g => g.ch === idx && g.kind === 'watch');
          if (firstUnf) Store.openWatchGroups.add(firstUnf.id);
          Store.save();
          this.navigate('chapter');
        }
      });
    }
  };

  DCAU.App = App;
  document.addEventListener('DOMContentLoaded', () => App.init());
})(window);
