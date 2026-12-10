/* Persistent State Store — 5-Route App Shell, localStorage v2, v1 Legacy Migration, Undo & Cloud Sync */
(function (global) {
  'use strict';
  const DCAU = (global.DCAU = global.DCAU || {});

  const STORAGE_KEY_V2 = 'dcau-companion-v2';
  const STORAGE_KEY_V1 = 'dcau-companion-v1';

  const Store = {
    // Persisted user data
    done: new Set(),
    completedAt: {},
    notes: {},
    ratings: {},
    favorites: new Set(),
    ownedPhysical: new Set(),
    activeChapter: 0,
    spoilerShield: false,
    extendedMode: false,         // opt-in Extended DCAU (Static Shock, Zeta Project, 2017/2019 films)
    watchOrder: 'chronological', // 'chronological' | 'production' | 'airdate'
    updatedAt: 0,

    // UI navigation & view state
    route: 'home',          // 'home' | 'chapter' | 'watch' | 'comics' | 'tree' | 'stats' | 'archive'
    treeTab: 'map',         // 'map' | 'queues' | 'dossiers'
    activePlaylist: 'cadmus',    // selected curated storyline playlist id
    activeDossier: 'batman',     // selected Watchtower character dossier id
    playlistWatchOnly: false,
    revealedSpoilers: new Set(), // per-session manually revealed classified items
    lastCheckedItemId: null,     // anchor for Shift+Click range checking
    nudgeDismissed: false,       // dismissible first-visit Spoiler Shield nudge
    chapterTab: 'all',      // 'all' | 'watch' | 'read'
    chapterFilter: 'all',   // 'all' | 'remaining' | 'done' | 'favorites' | 'rated' | 'notes'
    chapterSearch: '',

    watchEra: 'all',        // 'all' | 0 | 1 | 2 | 3 | 4
    prodEra: 'all',         // 'all' | 'shifted' | '91-95' | '96-00' | '99-01' | '01-06'
    watchFilter: 'all',     // 'all' | 'remaining' | 'done' | 'favorites' | 'rated' | 'notes'
    watchSearch: '',
    watchFiltersOpen: false,// mobile collapsible filter drawer state
    airdateYear: 'all',     // 'all' | '1991'..'2019'
    airdateShow: 'all',     // 'all' | 'btas' | 'stas' | 'tnba' | 'bb' | 'static' | 'zeta' | 'jl' | 'jlu' | 'films'
    openWatchGroups: new Set(),

    comicEdition: 'all',    // 'all' | 'ba' | 'bra' | 'sa1' | 'sa2' | 'ga' | 'bb' | 'jokerc'
    comicFilter: 'all',     // 'all' | 'remaining' | 'done' | 'favorites' | 'rated' | 'notes'
    comicSearch: '',
    comicView: 'wall',      // 'wall' | 'list'
    comicSize: 'md',        // 'md' | 'lg'
    expandedComicEditions: new Set(),

    archiveTab: 'favorites', // 'favorites' | 'rated' | 'notes' | 'activity'
    activeShelfId: 'phys-ba', // selected physical volume on 3D Collector's Shelf
    pulledShelfId: null,     // currently pulled-out spine (tap/click lock)
    chosenComicId: null,
    drawerItemId: null,

    storageOK: true,
    undoStack: [],
    listeners: new Set(),

    // Optional Claude Artifact sync
    cloudRef: null,
    cloudOn: false,
    cloudState: 'local',
    downloadsNS: null,
    _writing: false,
    _writeAgain: false,
    _cloudTimer: null,

    init() {
      let loaded = null;
      try {
        const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
        if (rawV2) loaded = JSON.parse(rawV2);
        else {
          const rawV1 = localStorage.getItem(STORAGE_KEY_V1);
          if (rawV1) loaded = JSON.parse(rawV1);
        }
      } catch (e) {
        this.storageOK = false;
      }

      if (loaded) this._hydrate(loaded);

      // Open the next unfinished watch series by default
      const nw = this.nextWatch();
      if (nw) this.openWatchGroups.add(nw.groupId);
      else this.openWatchGroups.add('btas1');
    },

    _hydrate(d) {
      const valid = DCAU.VALID_IDS;
      this.done = new Set((Array.isArray(d.done) ? d.done : []).filter(id => typeof id === 'string' && valid.has(id)));
      this.activeChapter = Number.isInteger(d.active) && d.active >= 0 && d.active < 4 ? d.active : 0;
      this.spoilerShield = Boolean(d.spoilerShield);
      this.extendedMode = Boolean(d.extendedMode);
      this.watchOrder = (d.watchOrder === 'production' || d.watchOrder === 'airdate') ? d.watchOrder : 'chronological';
      this.updatedAt = Number(d.updatedAt) || 0;

      this.completedAt = {};
      if (d.completedAt && typeof d.completedAt === 'object') {
        for (const [k, v] of Object.entries(d.completedAt)) {
          if (valid.has(k) && typeof v === 'number' && v > 0) this.completedAt[k] = v;
        }
      }

      this.notes = {};
      if (d.notes && typeof d.notes === 'object') {
        for (const [k, v] of Object.entries(d.notes)) {
          if (valid.has(k) && typeof v === 'string' && v.trim()) this.notes[k] = v;
        }
      }

      this.ratings = {};
      if (d.ratings && typeof d.ratings === 'object') {
        for (const [k, v] of Object.entries(d.ratings)) {
          const n = Number(v);
          if (valid.has(k) && Number.isInteger(n) && n >= 1 && n <= 5) this.ratings[k] = n;
        }
      }

      this.favorites = new Set(
        (Array.isArray(d.favorites) ? d.favorites : []).filter(id => typeof id === 'string' && valid.has(id))
      );

      const physValid = DCAU.PHYSICAL_IDS || new Set();
      this.ownedPhysical = new Set(
        (Array.isArray(d.ownedPhysical) ? d.ownedPhysical : []).filter(id => typeof id === 'string' && physValid.has(id))
      );
    },

    snapshot() {
      return {
        version: 2,
        done: [...this.done],
        completedAt: { ...this.completedAt },
        notes: { ...this.notes },
        ratings: { ...this.ratings },
        favorites: [...this.favorites],
        ownedPhysical: [...this.ownedPhysical],
        active: this.activeChapter,
        spoilerShield: this.spoilerShield,
        extendedMode: this.extendedMode,
        watchOrder: this.watchOrder,
        updatedAt: this.updatedAt
      };
    },

    pushUndo(label) {
      this.undoStack.push({ label, state: this.snapshot() });
      if (this.undoStack.length > 30) this.undoStack.shift();
    },

    undo() {
      const entry = this.undoStack.pop();
      if (!entry) return null;
      this._hydrate(entry.state);
      this.save();
      this.emit();
      return entry.label;
    },

    save() {
      this.updatedAt = Date.now();
      const payload = this.snapshot();
      try {
        localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(payload));
        localStorage.setItem(STORAGE_KEY_V1, JSON.stringify({
          done: payload.done,
          active: payload.active,
          updatedAt: payload.updatedAt
        }));
        this.storageOK = true;
      } catch (e) {
        this.storageOK = false;
      }
      this._queueCloud();
    },

    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    },

    emit() {
      this.listeners.forEach(fn => fn());
    },

    // Mutations
    setItemsDone(ids, value, undoLabel) {
      if (!ids.length) return;
      if (undoLabel) this.pushUndo(undoLabel);
      const now = Date.now();
      for (const id of ids) {
        if (!DCAU.VALID_IDS.has(id)) continue;
        if (value) {
          if (!this.done.has(id)) this.completedAt[id] = now;
          this.done.add(id);
        } else {
          this.done.delete(id);
          delete this.completedAt[id];
        }
      }
      this.save();
      this.emit();
    },

    toggleItemDone(id) {
      const item = DCAU.ITEM_MAP.get(id);
      if (!item) return null;
      const nextVal = !this.done.has(id);
      const label = nextVal ? `Marked "${item.shortTitle}" complete` : `Unchecked "${item.shortTitle}"`;
      this.setItemsDone([id], nextVal, label);
      return { nextVal, label };
    },

    toggleFavorite(id) {
      const item = DCAU.ITEM_MAP.get(id);
      if (!item) return false;
      const nextVal = !this.favorites.has(id);
      this.pushUndo(nextVal ? `Favorited "${item.shortTitle}"` : `Removed favorite "${item.shortTitle}"`);
      if (nextVal) this.favorites.add(id);
      else this.favorites.delete(id);
      this.save();
      this.emit();
      return nextVal;
    },

    toggleOwnedPhysical(physId) {
      const entry = (DCAU.PHYSICAL_LIBRARY || []).find(p => p.id === physId);
      if (!entry) return false;
      const nextVal = !this.ownedPhysical.has(physId);
      this.pushUndo(nextVal ? `Added "${entry.title}" to shelf` : `Removed "${entry.title}" from shelf`);
      if (nextVal) this.ownedPhysical.add(physId);
      else this.ownedPhysical.delete(physId);
      this.save();
      this.emit();
      return nextVal;
    },

    setRating(id, stars) {
      if (!DCAU.VALID_IDS.has(id)) return;
      if (stars >= 1 && stars <= 5) this.ratings[id] = stars;
      else delete this.ratings[id];
      this.save();
      this.emit();
    },

    setNote(id, text) {
      if (!DCAU.VALID_IDS.has(id)) return;
      const str = String(text || '');
      if (str.trim()) this.notes[id] = str;
      else delete this.notes[id];
      this.save();
      this.emit();
    },

    setActiveChapter(chIdx) {
      if (chIdx < 0 || chIdx >= DCAU.CHAPTERS.length) return;
      this.activeChapter = chIdx;
      this.chosenComicId = null;
      this.save();
      this.emit();
    },

    toggleSpoilerShield() {
      this.spoilerShield = !this.spoilerShield;
      if (!this.spoilerShield) this.revealedSpoilers.clear();
      this.save();
      this.emit();
      return this.spoilerShield;
    },

    toggleExtendedMode() {
      this.extendedMode = !this.extendedMode;
      if (!this.extendedMode && (this.airdateShow === 'static' || this.airdateShow === 'zeta')) {
        this.airdateShow = 'all';
      }
      this.save();
      this.emit();
      return this.extendedMode;
    },

    setWatchOrder(mode) {
      const next = (mode === 'production' || mode === 'airdate') ? mode : 'chronological';
      if (this.watchOrder === next) return;
      this.watchOrder = next;
      this.save();
      this.emit();
    },

    revealSpoiler(key) {
      if (!key) return;
      this.revealedSpoilers.add(key);
      this.emit();
    },

    importBackup(data) {
      if (!data || typeof data !== 'object' || !Array.isArray(data.done)) {
        throw new Error('Invalid backup format');
      }
      const validIds = data.done.filter(id => typeof id === 'string' && DCAU.VALID_IDS.has(id));
      if (data.done.length > 0 && validIds.length === 0) {
        throw new Error('No recognized DCAU checkpoints in backup');
      }
      this.pushUndo('Imported backup');
      this._hydrate(data);
      this.chosenComicId = null;
      this.save();
      this.emit();
      return { imported: validIds.length, skipped: data.done.length - validIds.length };
    },

    exportSyncCode() {
      const items = DCAU.ALL_ITEMS;
      const phys = DCAU.PHYSICAL_LIBRARY || [];
      const itemBytes = Math.ceil(items.length / 8);
      const physBytes = Math.ceil(phys.length / 8);
      const bytes = new Uint8Array(2 + physBytes + itemBytes);
      const orderBits = this.watchOrder === 'production' ? 1 : (this.watchOrder === 'airdate' ? 2 : 0);
      bytes[0] = (this.activeChapter & 0x07) | (this.spoilerShield ? 0x08 : 0) | (this.extendedMode ? 0x10 : 0) | ((orderBits & 0x03) << 5);
      bytes[1] = physBytes & 0xff;
      for (let i = 0; i < phys.length; i++) {
        if (this.ownedPhysical.has(phys[i].id)) bytes[2 + (i >> 3)] |= (1 << (i & 7));
      }
      const base = 2 + physBytes;
      for (let i = 0; i < items.length; i++) {
        if (this.done.has(items[i].id)) bytes[base + (i >> 3)] |= (1 << (i & 7));
      }
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      return 'DCAU2:' + b64;
    },

    parseSyncCode(raw) {
      const str = String(raw || '').trim();
      const isV2 = str.startsWith('DCAU2:');
      const isV1 = str.startsWith('DCAU1:');
      if (!isV2 && !isV1) throw new Error('Sync code must start with DCAU2: or DCAU1:');
      const b64 = str.slice(6).replace(/-/g, '+').replace(/_/g, '/');
      const pad = b64.length % 4 ? '='.repeat(4 - (b64.length % 4)) : '';
      const bin = atob(b64 + pad);
      const items = DCAU.ALL_ITEMS;
      const phys = DCAU.PHYSICAL_LIBRARY || [];

      if (isV1) {
        const meta = bin.charCodeAt(0);
        const bitBytes = bin.length - 1;
        if (bitBytes < 60 || bitBytes > Math.ceil(items.length / 8) + 2) {
          throw new Error('Sync code length does not match this DCAU checklist');
        }
        const maxBits = Math.min(items.length, bitBytes * 8);
        const doneIds = [];
        for (let i = 0; i < maxBits; i++) {
          if (bin.charCodeAt(1 + (i >> 3)) & (1 << (i & 7))) doneIds.push(items[i].id);
        }
        return {
          doneIds,
          ownedIds: [],
          activeChapter: Math.min(3, meta & 0x07),
          spoilerShield: Boolean(meta & 0x08),
          extendedMode: null,
          watchOrder: null
        };
      }

      const meta = bin.charCodeAt(0);
      const physBytes = bin.charCodeAt(1);
      const base = 2 + physBytes;
      if (bin.length < base + 60) throw new Error('Invalid DCAU2 sync code');
      const ownedIds = [];
      for (let i = 0; i < Math.min(phys.length, physBytes * 8); i++) {
        if (bin.charCodeAt(2 + (i >> 3)) & (1 << (i & 7))) ownedIds.push(phys[i].id);
      }
      const doneIds = [];
      const maxBits = Math.min(items.length, (bin.length - base) * 8);
      for (let i = 0; i < maxBits; i++) {
        if (bin.charCodeAt(base + (i >> 3)) & (1 << (i & 7))) doneIds.push(items[i].id);
      }
      const orderBits = (meta >> 5) & 0x03;
      const watchOrder = orderBits === 1 ? 'production' : (orderBits === 2 ? 'airdate' : 'chronological');
      return {
        doneIds,
        ownedIds,
        activeChapter: Math.min(3, meta & 0x07),
        spoilerShield: Boolean(meta & 0x08),
        extendedMode: Boolean(meta & 0x10),
        watchOrder
      };
    },

    importSyncCode(raw, mode = 'replace') {
      const parsed = this.parseSyncCode(raw);
      const isMerge = mode === 'merge';
      this.pushUndo(isMerge ? 'Merged Sync Code' : 'Restored Sync Code');
      if (isMerge) {
        for (const id of parsed.doneIds) this.done.add(id);
        for (const pid of parsed.ownedIds) this.ownedPhysical.add(pid);
      } else {
        this.done = new Set(parsed.doneIds);
        if (parsed.ownedIds.length || String(raw).startsWith('DCAU2:')) {
          this.ownedPhysical = new Set(parsed.ownedIds);
        }
      }
      const now = Date.now();
      for (const id of parsed.doneIds) if (!this.completedAt[id]) this.completedAt[id] = now;
      if (!isMerge) {
        this.activeChapter = parsed.activeChapter;
        this.spoilerShield = parsed.spoilerShield;
        if (parsed.watchOrder) this.watchOrder = parsed.watchOrder;
      }
      if (parsed.extendedMode === true || parsed.doneIds.some(id => DCAU.ITEM_MAP.get(id)?.extended)) {
        this.extendedMode = true;
      } else if (!isMerge && parsed.extendedMode === false) {
        this.extendedMode = false;
      }
      this.save();
      this.emit();
      return parsed.doneIds.length;
    },

    resetAll() {
      this.pushUndo('Reset all progress');
      this.done.clear();
      this.completedAt = {};
      this.notes = {};
      this.ratings = {};
      this.favorites.clear();
      this.ownedPhysical.clear();
      this.activeChapter = 0;
      this.chosenComicId = null;
      this.save();
      this.emit();
    },

    // Selectors
    groupDoneCount(g) {
      let c = 0;
      for (const i of g.items) if (this.done.has(i.id)) c++;
      return c;
    },

    totals(groups) {
      let a = 0, b = 0;
      for (const g of groups) {
        if (g.extended && !this.extendedMode) continue;
        a += this.groupDoneCount(g);
        b += g.items.length;
      }
      return [a, b];
    },

    timeTotals(groups) {
      let doneMins = 0, totalMins = 0;
      for (const g of groups) {
        if (g.extended && !this.extendedMode) continue;
        const d = this.groupDoneCount(g);
        doneMins += d * g.minutesPerItem;
        totalMins += g.items.length * g.minutesPerItem;
      }
      return { doneMins, totalMins, remMins: Math.max(0, totalMins - doneMins) };
    },

    firstUnfinishedInGroup(g) {
      const ordered = g.kind === 'watch' && DCAU.orderedGroupItems
        ? DCAU.orderedGroupItems(g, this.watchOrder)
        : g.items.map(i => DCAU.ITEM_MAP.get(i.id)).filter(Boolean);
      return ordered.find(item => !this.done.has(item.id)) || null;
    },

    nextWatch() {
      if (this.watchOrder === 'airdate' && DCAU.getAirdateFeed) {
        const entry = DCAU.getAirdateFeed().find(e => !this.done.has(e.item.id));
        return entry ? entry.item : null;
      }
      const watchGroups = DCAU.GROUPS.filter(g => g.kind === 'watch' && (!g.extended || this.extendedMode) && (this.watchOrder === 'production' || g.ch !== 4));
      const ordered = DCAU.orderedWatchGroups ? DCAU.orderedWatchGroups(watchGroups, this.watchOrder) : watchGroups;
      for (const g of ordered) {
        const item = this.firstUnfinishedInGroup(g);
        if (item) return item;
      }
      return null;
    },

    comicOptions(ch = null) {
      const out = [];
      for (const g of DCAU.GROUPS) {
        if (g.kind === 'read' && (ch === null || g.ch === ch)) {
          const item = this.firstUnfinishedInGroup(g);
          if (item) out.push(item);
        }
      }
      return out;
    },

    nextComic() {
      const inEra = this.comicOptions(this.activeChapter);
      const pool = inEra.length ? inEra : this.comicOptions(null);
      const picked = pool.find(i => i.id === this.chosenComicId) || pool[0] || null;
      this.chosenComicId = picked ? picked.id : null;
      return { item: picked, pool };
    },

    averageRating() {
      const vals = Object.values(this.ratings);
      if (!vals.length) return 0;
      return vals.reduce((s, v) => s + v, 0) / vals.length;
    },

    // Optional Claude Artifact Cloud Sync
    async initCloudSync(onStatusChange) {
      const C = global.claude;
      if (!C || typeof C.use !== 'function') {
        this.cloudState = 'local';
        if (onStatusChange) onStatusChange();
        return;
      }
      this.cloudState = 'connecting';
      if (onStatusChange) onStatusChange();
      C.use('downloads').then(d => { this.downloadsNS = d || null; }).catch(() => {});
      let db = null, user = null, id = null;
      try {
        [db, user] = await Promise.all([C.use('db'), C.use('user')]);
        id = user ? await user.id() : null;
      } catch (e) {}
      if (!db || !id) {
        this.cloudState = 'local';
        if (onStatusChange) onStatusChange();
        return;
      }
      try {
        this.cloudRef = db.doc('data/users/' + id + '/dcau-progress');
      } catch (e) {
        this.cloudState = 'local';
        if (onStatusChange) onStatusChange();
        return;
      }
      this.cloudOn = true;
      const timeout = setTimeout(() => {
        if (this.cloudState === 'connecting') {
          this.cloudState = 'offline';
          if (onStatusChange) onStatusChange();
        }
      }, 10000);

      this.cloudRef.onSnapshot(
        snap => {
          if (snap.metadata && snap.metadata.hasPendingWrites) return;
          const d = snap.exists ? snap.data() : null;
          const cs = d ? Number(d.updatedAt) || 0 : 0;
          if (!snap.metadata || !snap.metadata.fromCache) {
            clearTimeout(timeout);
            if (this.cloudOn && this.cloudState !== 'local') this.cloudState = 'synced';
          }
          if (d && cs > this.updatedAt) {
            this._hydrate(d);
            try { localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(this.snapshot())); } catch (e) {}
            this.emit();
          } else if ((!snap.metadata || !snap.metadata.fromCache) && this.updatedAt > cs) {
            this._pushCloud(onStatusChange);
          }
          if (onStatusChange) onStatusChange();
        },
        err => {
          clearTimeout(timeout);
          this.cloudState = err && err.code === 'revoked' ? 'local' : 'offline';
          if (this.cloudState === 'local') this.cloudOn = false;
          if (onStatusChange) onStatusChange();
        }
      );
    },

    _queueCloud() {
      if (!this.cloudRef || !this.cloudOn) return;
      clearTimeout(this._cloudTimer);
      this._cloudTimer = setTimeout(() => this._pushCloud(), 700);
    },

    async _pushCloud(onStatusChange) {
      if (!this.cloudRef || !this.cloudOn) return;
      if (this._writing) { this._writeAgain = true; return; }
      this._writing = true;
      try {
        await this.cloudRef.set(this.snapshot());
        this.cloudState = 'synced';
      } catch (e) {
        if (e && (e.code === 'invalid_argument' || e.code === 'revoked' || e.code === 'not_granted')) {
          this.cloudOn = false;
          this.cloudState = 'local';
        } else {
          this.cloudState = 'offline';
        }
      }
      this._writing = false;
      if (onStatusChange) onStatusChange();
      if (this._writeAgain) {
        this._writeAgain = false;
        this._pushCloud(onStatusChange);
      }
    }
  };

  DCAU.Store = Store;
})(window);
