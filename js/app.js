/* Main Application Controller — 5-Route App Shell, Hotkeys, Undo Toasts & Data Management */
(function (global) {
  'use strict';
  const DCAU = (global.DCAU = global.DCAU || {});

  const ROUTES = ['home', 'chapter', 'watch', 'comics', 'timeline', 'archive'];

  const SYNC_TEXT = {
    local: 'Saved automatically in this browser. Export a JSON backup anytime to move across devices.',
    connecting: 'Connecting to your Claude account…',
    synced: 'Synced to your Claude account across devices.',
    offline: 'Cloud sync unavailable right now. Progress is safely stored locally.'
  };

  let toastTimer = null;

  const App = {
    init() {
      DCAU.Store.init();
      DCAU.Store.subscribe(() => this.renderAll());
      DCAU.CmdK.bind();
      this.bindEvents();
      this.renderAll();
      this.updateSyncUI();
      DCAU.Store.initCloudSync(() => this.updateSyncUI());
    },

    renderAll() {
      const { Store, $ } = DCAU;
      DCAU.applyChapterTheme();
      DCAU.renderRail();

      for (const r of ROUTES) {
        const el = $('view-' + r);
        if (el) el.classList.toggle('hidden', Store.route !== r);
      }

      if (Store.route === 'home') DCAU.renderHome();
      else if (Store.route === 'chapter') DCAU.renderChapterView();
      else if (Store.route === 'watch') DCAU.renderWatchView();
      else if (Store.route === 'comics') DCAU.renderComicsView();
      else if (Store.route === 'timeline') DCAU.renderTimelineView();
      else if (Store.route === 'archive') DCAU.renderArchiveView();

      if (Store.drawerItemId) DCAU.renderDrawer(false);
      if (DCAU.CmdK.isOpen) DCAU.CmdK.renderResults();
    },

    navigate(routeName, scrollTop = true) {
      if (!ROUTES.includes(routeName)) routeName = 'home';
      DCAU.Store.route = routeName;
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
        !Store.done.has(itemId) &&
        ALL_ITEMS.some(i => i.ch !== 4 && !Store.done.has(i.id))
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

    showShortcutsModal() {
      this.ask({
        title: 'Keyboard Shortcuts',
        yesLabel: 'Done',
        showCancel: false,
        bodyHTML: `
          <div class="shortcut-table">
            <div class="shortcut-row"><span>Global search (all 539 titles &amp; notes)</span><span><kbd>⌘K</kbd> / <kbd>/</kbd></span></div>
            <div class="shortcut-row"><span>Navigate: Home / Watch / Comics / Timeline / Archive</span><span><kbd>H</kbd> <kbd>W</kbd> <kbd>C</kbd> <kbd>T</kbd> <kbd>A</kbd></span></div>
            <div class="shortcut-row"><span>Switch ambient Era theme (I – IV)</span><span><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd></span></div>
            <div class="shortcut-row"><span>Undo last change</span><span><kbd>⌘Z</kbd> / <kbd>Ctrl+Z</kbd></span></div>
            <div class="shortcut-row"><span>Show shortcuts</span><span><kbd>?</kbd></span></div>
            <div class="shortcut-row"><span>Close drawer or modal</span><span><kbd>Esc</kbd></span></div>
          </div>`
      });
    },

    showMobileDataSheet() {
      this.ask({
        title: 'Data & Backup',
        yesLabel: 'Close',
        showCancel: false,
        bodyHTML: `
          <p style="margin-bottom:12px">${DCAU.esc(SYNC_TEXT[DCAU.Store.cloudState] || SYNC_TEXT.local)}</p>
          <div style="display:grid;gap:8px">
            <button type="button" id="mobShieldTrigger">Spoiler Shield: ${DCAU.Store.spoilerShield ? 'ON (Click to disable)' : 'OFF (Click to enable)'}</button>
            <button type="button" id="mobExportTrigger">Export backup (.json)</button>
            <button type="button" id="mobImportTrigger">Import backup (.json)</button>
            <button type="button" id="mobResetTrigger" style="color:var(--danger)">Reset all progress</button>
          </div>`
      });
      setTimeout(() => {
        const shd = DCAU.$('mobShieldTrigger');
        const exp = DCAU.$('mobExportTrigger');
        const imp = DCAU.$('mobImportTrigger');
        const rst = DCAU.$('mobResetTrigger');
        if (shd) shd.onclick = () => {
          DCAU.$('askYes').click();
          const on = DCAU.Store.toggleSpoilerShield();
          this.toast(on ? 'Spoiler Shield ON — unwatched lore classified.' : 'Spoiler Shield OFF.');
        };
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
      const { Store, GROUP_MAP, GROUPS, $ } = DCAU;

      document.addEventListener('click', async e => {
        const menu = $('menu');
        if (menu && menu.open && (!menu.contains(e.target) || e.target.closest('.menu-pop button'))) {
          menu.open = false;
        }

        if (e.target === $('drawerBackdrop') || e.target.closest('#closeDrawerBtn')) {
          DCAU.closeDrawer();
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

        // Single-item complete button (must run BEFORE inspect check when overlaid on comic cover!)
        const compBtn = e.target.closest('[data-complete]');
        if (compBtn) {
          e.stopPropagation();
          await this.completeWithGuard(compBtn.dataset.complete);
          return;
        }

        // Favorite toggle (must also run BEFORE inspect check on comic cover!)
        const favBtn = e.target.closest('[data-fav]');
        if (favBtn) {
          e.stopPropagation();
          const added = Store.toggleFavorite(favBtn.dataset.fav);
          this.toast(added ? 'Added to Favorites ★' : 'Removed from Favorites', true);
          return;
        }

        // Open Slide-Over Detail Drawer
        const inspectBtn = e.target.closest('[data-inspect]');
        if (inspectBtn) {
          DCAU.openDrawer(inspectBtn.dataset.inspect);
          return;
        }

        // Drawer Prev/Next
        const stepBtn = e.target.closest('[data-drawer-step]');
        if (stepBtn && stepBtn.dataset.drawerStep) {
          DCAU.openDrawer(stepBtn.dataset.drawerStep);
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

        // Open unified Chapter Hub (Watch + Comics for that chapter)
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

        // Select Era (shifts theme; in Watch view also filters to that era)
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

        // Open Watch filtered to specific Era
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

        // Open Comic Vault filtered to first edition of Era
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

        // Jump to specific group
        const jumpGrp = e.target.closest('[data-jump-group]');
        if (jumpGrp) {
          this.jumpToGroup(jumpGrp.dataset.jumpGroup);
          return;
        }

        // Watch view controls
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

        // Curated Storyline Playlists controls
        const selPl = e.target.closest('[data-select-playlist]');
        if (selPl) {
          Store.activePlaylist = selPl.dataset.selectPlaylist;
          DCAU.renderTimelineView();
          return;
        }

        const plWatch = e.target.closest('[data-pl-watchonly]');
        if (plWatch) {
          Store.playlistWatchOnly = plWatch.dataset.plWatchonly === 'true';
          DCAU.renderTimelineView();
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
            DCAU.renderTimelineView();
            setTimeout(() => {
              const sec = $('dcauPlaylistsSection');
              if (sec) sec.scrollIntoView({ block: 'start', behavior: this.prefersReducedMotion() ? 'instant' : 'smooth' });
            }, 60);
          }
          return;
        }

        const hiTree = e.target.closest('[data-highlight-tree-thread]');
        if (hiTree) {
          const tid = hiTree.dataset.highlightTreeThread || 'all';
          DCAU.ReadingTree.mode = 'arcs';
          DCAU.ReadingTree.activeThread = tid;
          DCAU.ReadingTree.selectedId = null;
          DCAU.ReadingTree.selectedEdgeIdx = null;
          DCAU.renderTimelineView();
          setTimeout(() => {
            const sec = $('dcauTreeSection');
            if (sec) sec.scrollIntoView({ block: 'start', behavior: this.prefersReducedMotion() ? 'instant' : 'smooth' });
          }, 60);
          return;
        }

        const focusScroll = e.target.closest('[data-tree-focus-scroll]');
        if (focusScroll) {
          e.stopPropagation();
          const nid = focusScroll.dataset.treeFocusScroll;
          DCAU.ReadingTree.mode = 'arcs';
          DCAU.ReadingTree.activeThread = 'all';
          DCAU.renderTimelineView();
          setTimeout(() => {
            const sec = $('dcauTreeSection');
            if (sec) sec.scrollIntoView({ block: 'center', behavior: this.prefersReducedMotion() ? 'instant' : 'smooth' });
            DCAU.ReadingTree.focusNode(nid);
          }, 70);
          return;
        }

        // Interactive Reading Tree controls
        const treeEdgeHit = e.target.closest('[data-tree-edge]');
        if (treeEdgeHit) {
          const idx = Number(treeEdgeHit.dataset.treeEdge);
          DCAU.ReadingTree.selectedEdgeIdx = DCAU.ReadingTree.selectedEdgeIdx === idx ? null : idx;
          DCAU.ReadingTree.selectedId = null;
          DCAU.renderTimelineView();
          return;
        }

        const treeFocus = e.target.closest('[data-tree-focus]');
        if (treeFocus) {
          DCAU.ReadingTree.focusNode(treeFocus.dataset.treeFocus);
          return;
        }

        const treeNode = e.target.closest('[data-tree-node]');
        if (treeNode) {
          const gid = treeNode.dataset.treeNode;
          DCAU.ReadingTree.selectedId = DCAU.ReadingTree.selectedId === gid ? null : gid;
          DCAU.ReadingTree.selectedEdgeIdx = null;
          DCAU.renderTimelineView();
          return;
        }

        const treeMode = e.target.closest('[data-tree-mode]');
        if (treeMode) {
          DCAU.ReadingTree.mode = treeMode.dataset.treeMode;
          DCAU.ReadingTree.selectedId = null;
          DCAU.ReadingTree.selectedEdgeIdx = null;
          DCAU.ReadingTree.searchQuery = '';
          DCAU.ReadingTree._initializedView = false;
          DCAU.renderTimelineView();
          return;
        }

        const treeThread = e.target.closest('[data-tree-thread]');
        if (treeThread) {
          const tid = treeThread.dataset.treeThread;
          DCAU.ReadingTree.activeThread = DCAU.ReadingTree.activeThread === tid && tid !== 'all' ? 'all' : tid;
          DCAU.ReadingTree.selectedEdgeIdx = null;
          DCAU.renderTimelineView();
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
            DCAU.ReadingTree.focusUnfinished = !DCAU.ReadingTree.focusUnfinished;
            DCAU.renderTimelineView();
          } else if (act === 'focus-next') {
            DCAU.ReadingTree.focusNextUp();
          } else if (act === 'fullscreen') {
            DCAU.ReadingTree.fullscreen = !DCAU.ReadingTree.fullscreen;
            document.body.style.overflow = DCAU.ReadingTree.fullscreen ? 'hidden' : '';
            DCAU.ReadingTree._initializedView = false;
            DCAU.renderTimelineView();
          } else if (act === 'close-insp') {
            DCAU.ReadingTree.selectedId = null;
            DCAU.ReadingTree.selectedEdgeIdx = null;
            DCAU.renderTimelineView();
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

      // Checkbox changes (Screening Room & Comic Compact List)
      document.addEventListener('change', e => {
        const input = e.target;
        if (!input.matches('input[data-item]')) return;
        const gEl = input.closest('details[data-watch-group]');
        if (gEl) Store.openWatchGroups.add(gEl.dataset.watchGroup);
        const id = input.dataset.item;
        const item = DCAU.ITEM_MAP.get(id);
        const label = input.checked ? `Completed "${item.shortTitle}"` : `Unchecked "${item.shortTitle}"`;
        Store.setItemsDone([id], input.checked, label);
        this.toast(label, true);
        const replacement = document.querySelector(`input[data-item="${id}"]`);
        if (replacement) replacement.focus({ preventScroll: true });
      });

      // Import JSON Backup (supports v1 & v2)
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

      // Global Keyboard Shortcuts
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
          const menu = $('menu');
          if (menu && menu.open) { menu.open = false; return; }
          if (Store.drawerItemId) { DCAU.closeDrawer(); return; }
          if (DCAU.ReadingTree && DCAU.ReadingTree.fullscreen) {
            DCAU.ReadingTree.fullscreen = false;
            document.body.style.overflow = '';
            DCAU.ReadingTree._initializedView = false;
            DCAU.renderTimelineView();
            return;
          }
        }

        // Keyboard activate comic-cover-wrap or era-poster-card role=button
        if ((e.key === 'Enter' || e.key === ' ') && ae && ae.matches('[role="button"][data-inspect], [role="button"][data-open-chapter], [role="button"][data-select-era]')) {
          e.preventDefault();
          ae.click();
          return;
        }

        if (isTyping || DCAU.CmdK.isOpen || !$('ask').classList.contains('hidden')) return;

        const k = e.key.toLowerCase();
        if (e.key === '/') { e.preventDefault(); DCAU.CmdK.open(); }
        else if (e.key === '?') { e.preventDefault(); this.showShortcutsModal(); }
        else if (k === 'h') { e.preventDefault(); this.navigate('home'); }
        else if (k === 'w') { e.preventDefault(); this.navigate('watch'); }
        else if (k === 'c') { e.preventDefault(); this.navigate('comics'); }
        else if (k === 't') { e.preventDefault(); this.navigate('timeline'); }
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
