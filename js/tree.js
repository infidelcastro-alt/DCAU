/* Interactive HBDB-Style DCAU Viewing & Reading Tree (Pan/Zoom + Orthogonal SVG Connectors) */
(function (global) {
  'use strict';
  const DCAU = (global.DCAU = global.DCAU || {});

  const CANVAS_W = 1660;
  const CANVAS_H = 820;
  const GROUP_W = 278;
  const NODE_H = 54;
  const NODE_GAP = 7;
  const GROUP_PAD_TOP = 34; // header + top padding

  /* Canonical 5-column DCAU Reading & Viewing Tree Architecture */
  const TREE_GROUPS = [
    // Column 1: Chapter I — The Dark Knight
    {
      id: 'grp-gotham-watch',
      title: 'I · Batman: The Animated Series',
      color: '#ef6356',
      kind: 'watch',
      x: 36,
      y: 44,
      nodes: ['first', 'btas1', 'mask', 'btas2']
    },
    {
      id: 'grp-gotham-read',
      title: 'Gotham Comic Vault',
      color: '#e88c5a',
      kind: 'read',
      x: 36,
      y: 366,
      nodes: ['ba', 'bra']
    },

    // Column 2: Chapter II — World's Finest
    {
      id: 'grp-wf-watch',
      title: "II · World's Finest Era",
      color: '#eab95e',
      kind: 'watch',
      x: 366,
      y: 44,
      nodes: ['stas1', 'subzero', 'tnba', 'chase', 'stas2', 'batwoman']
    },
    {
      id: 'grp-wf-read',
      title: "World's Finest Comic Vault",
      color: '#d99e3e',
      kind: 'read',
      x: 366,
      y: 488,
      nodes: ['sa1', 'sa2', 'ga']
    },

    // Column 3: Chapter III — The Age of Heroes
    {
      id: 'grp-jl',
      title: 'III · Justice League',
      color: '#6cc4f0',
      kind: 'watch',
      x: 696,
      y: 120,
      nodes: ['jl']
    },
    {
      id: 'grp-jlu',
      title: 'Justice League Unlimited',
      color: '#5aa8f2',
      kind: 'watch',
      x: 696,
      y: 266,
      nodes: ['jlu1', 'jlu2']
    },

    // Column 4: Chapter IV — The Legacy of Batman
    {
      id: 'grp-bb-watch',
      title: 'IV · Batman Beyond',
      color: '#f25d8e',
      kind: 'watch',
      x: 1026,
      y: 96,
      nodes: ['bb1', 'bb2', 'tribute', 'joker']
    },
    {
      id: 'grp-bb-read',
      title: 'Neo-Gotham Comic Vault',
      color: '#c46df2',
      kind: 'read',
      x: 1026,
      y: 432,
      nodes: ['bb', 'jokerc']
    },

    // Column 5: The Final Curtain
    {
      id: 'grp-finale',
      title: 'The Final Curtain',
      color: '#f0be5b',
      kind: 'watch',
      x: 1356,
      y: 230,
      nodes: ['epilogue']
    }
  ];

  /* Essential landmark milestones get a gold star indicator like HBDB */
  const LANDMARKS = new Set(['mask', 'jl', 'jlu1', 'joker', 'epilogue', 'ba']);

  /* Directed story & companion edges between DCAU groups */
  const TREE_EDGES = [
    // Main Viewing Trunk
    { from: 'btas2', to: 'stas1', color: '#ef6356', kind: 'watch', midRatio: 0.48 },
    { from: 'btas2', to: 'subzero', color: '#ef6356', kind: 'watch', midRatio: 0.34 },
    { from: 'stas2', to: 'jl', color: '#eab95e', kind: 'watch', midRatio: 0.5 },
    { from: 'batwoman', to: 'jl', color: '#eab95e', kind: 'watch', midRatio: 0.65 },
    { from: 'jl', to: 'jlu1', color: '#6cc4f0', kind: 'watch', vertical: true },
    { from: 'jlu2', to: 'bb1', color: '#5aa8f2', kind: 'watch', midRatio: 0.48 },
    { from: 'joker', to: 'epilogue', color: '#f25d8e', kind: 'watch', midRatio: 0.52 },
    { from: 'jlu2', to: 'epilogue', color: '#f0be5b', kind: 'watch', detourY: 70 },

    // Comic Companion Branches & Crossover Bridges
    { from: 'btas1', to: 'ba', color: '#e88c5a', kind: 'read', loopLeft: true },
    { from: 'btas2', to: 'bra', color: '#e88c5a', kind: 'read', vertical: true },
    { from: 'bra', to: 'tnba', color: '#e88c5a', kind: 'read', midRatio: 0.52 }, // The Lost Years bridges BTAS -> TNBA!
    { from: 'stas1', to: 'sa1', color: '#d99e3e', kind: 'read', loopRight: 20 },
    { from: 'stas2', to: 'sa2', color: '#d99e3e', kind: 'read', loopRight: 32 },
    { from: 'tnba', to: 'ga', color: '#d99e3e', kind: 'read', loopRight: 44 },
    { from: 'bb1', to: 'bb', color: '#c46df2', kind: 'read', loopLeft: true },
    { from: 'joker', to: 'jokerc', color: '#c46df2', kind: 'read', vertical: true }
  ];

  const ReadingTree = {
    mode: 'full',           // 'full' | 'watch'
    focusUnfinished: false,
    selectedId: null,
    fullscreen: false,
    scale: 0.72,
    tx: 20,
    ty: 20,
    _initializedView: false,
    _nodeRects: {},

    computeLayout() {
      this._nodeRects = {};
      for (const grp of TREE_GROUPS) {
        if (this.mode === 'watch' && grp.kind === 'read') continue;
        grp.nodes.forEach((nid, i) => {
          const x = grp.x + 10;
          const y = grp.y + GROUP_PAD_TOP + i * (NODE_H + NODE_GAP);
          const w = GROUP_W - 20;
          this._nodeRects[nid] = {
            x, y, w, h: NODE_H,
            cx: x + w / 2,
            cy: y + NODE_H / 2,
            left: x,
            right: x + w,
            top: y,
            bottom: y + NODE_H,
            groupX: grp.x,
            groupRight: grp.x + GROUP_W,
            color: grp.color
          };
        });
      }
    },

    buildOrthogonalPath(edge) {
      const a = this._nodeRects[edge.from];
      const b = this._nodeRects[edge.to];
      if (!a || !b) return null;

      let pts = [];
      let arrow = null;

      if (edge.vertical) {
        const x = a.cx;
        const y1 = a.bottom;
        const y2 = b.top - 5;
        pts = [[x, y1], [x, y2]];
        arrow = `${x},${b.top} ${x - 4.5},${b.top - 7} ${x + 4.5},${b.top - 7}`;
      } else if (edge.loopLeft) {
        const xOut = a.groupX - 18;
        pts = [[a.left, a.cy], [xOut, a.cy], [xOut, b.cy], [b.left - 5, b.cy]];
        arrow = `${b.left},${b.cy} ${b.left - 7},${b.cy - 4.5} ${b.left - 7},${b.cy + 4.5}`;
      } else if (edge.loopRight) {
        const xOut = a.groupRight + edge.loopRight;
        pts = [[a.right, a.cy], [xOut, a.cy], [xOut, b.cy], [b.right + 5, b.cy]];
        arrow = `${b.right},${b.cy} ${b.right + 7},${b.cy - 4.5} ${b.right + 7},${b.cy + 4.5}`;
      } else if (edge.detourY) {
        // Long arc over Column 4 from JLU Part II to Epilogue
        const x1 = a.right + 22;
        const x2 = b.left - 22;
        pts = [[a.right, a.cy], [x1, a.cy], [x1, edge.detourY], [x2, edge.detourY], [x2, b.cy - 10], [b.left - 5, b.cy - 10]];
        arrow = `${b.left},${b.cy - 10} ${b.left - 7},${b.cy - 14.5} ${b.left - 7},${b.cy - 5.5}`;
      } else {
        const midX = a.right + (b.left - a.right) * (edge.midRatio || 0.5);
        pts = [[a.right, a.cy], [midX, a.cy], [midX, b.cy], [b.left - 5, b.cy]];
        arrow = `${b.left},${b.cy} ${b.left - 7},${b.cy - 4.5} ${b.left - 7},${b.cy + 4.5}`;
      }

      // Build crisp rounded-corner orthogonal SVG path
      const r = 8;
      let d = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length - 1; i++) {
        const p0 = pts[i - 1], p1 = pts[i], p2 = pts[i + 1];
        const dx1 = p1[0] - p0[0], dy1 = p1[1] - p0[1];
        const dx2 = p2[0] - p1[0], dy2 = p2[1] - p1[1];
        const len1 = Math.hypot(dx1, dy1), len2 = Math.hypot(dx2, dy2);
        const cr = Math.min(r, len1 / 2, len2 / 2);
        if (cr < 1) {
          d += ` L ${p1[0]} ${p1[1]}`;
        } else {
          const sx = p1[0] - (dx1 / len1) * cr;
          const sy = p1[1] - (dy1 / len1) * cr;
          const ex = p1[0] + (dx2 / len2) * cr;
          const ey = p1[1] + (dy2 / len2) * cr;
          d += ` L ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${p1[0]} ${p1[1]} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
        }
      }
      const last = pts[pts.length - 1];
      d += ` L ${last[0]} ${last[1]}`;
      return { d, arrow };
    },

    renderHTML() {
      const { Store, GROUP_MAP, esc, nice, formatDuration, ICONS } = DCAU;
      this.computeLayout();

      const nw = Store.nextWatch();
      const epDone = Store.done.has('epilogue-1');
      const currentWatchGroupId = nw ? nw.groupId : (!epDone ? 'epilogue' : null);

      // Build SVG edges
      const visibleEdges = TREE_EDGES.filter(e => this._nodeRects[e.from] && this._nodeRects[e.to]);
      const wiresHTML = visibleEdges.map((edge, idx) => {
        const geom = this.buildOrthogonalPath(edge);
        if (!geom) return '';
        const fromG = GROUP_MAP.get(edge.from);
        const isDone = fromG && Store.groupDoneCount(fromG) === fromG.items.length;
        const cls = `tree-edge ${edge.kind === 'read' ? 'is-comic-edge' : ''} ${isDone ? 'is-done' : ''}`;
        return `<g data-edge-idx="${idx}" data-from="${edge.from}" data-to="${edge.to}" style="--edge-c:${edge.color}">
          <path class="${cls}" d="${geom.d}"/>
          ${geom.arrow ? `<polygon class="tree-arrow" points="${geom.arrow}"/>` : ''}
        </g>`;
      }).join('');

      // Build group containers & node tiles
      const groupsHTML = TREE_GROUPS
        .filter(grp => this.mode !== 'watch' || grp.kind !== 'read')
        .map(grp => {
          const groupObjs = grp.nodes.map(id => GROUP_MAP.get(id)).filter(Boolean);
          const [gDone, gTot] = Store.totals(groupObjs);

          const nodesHTML = groupObjs.map(g => {
            const d = Store.groupDoneCount(g);
            const len = g.items.length;
            const pct = len ? Math.round((d / len) * 100) : 0;
            const isDone = d === len;
            const isCurrent = g.id === currentWatchGroupId;
            const isSelected = g.id === this.selectedId;
            const isLandmark = LANDMARKS.has(g.id);
            const hasFav = g.items.some(i => Store.favorites.has(i.id));

            const ico = isDone
              ? ICONS.check
              : (g.kind === 'read' ? ICONS.book : ICONS.play);

            return `<button type="button" class="tree-node ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''} ${isSelected ? 'is-selected' : ''}" data-tree-node="${g.id}" style="--gc:${grp.color}" title="${esc(g.title)} (${d}/${len})">
              <span class="tree-node-ico">${ico}</span>
              <span class="tree-node-body">
                <span class="tree-node-title">${nice(g.title)}</span>
                <span class="tree-node-sub">${d}/${len} · ${g.mediaBadge} · ${formatDuration(len * g.minutesPerItem)}</span>
              </span>
              ${(isLandmark || hasFav) ? `<span class="tree-node-star" title="${hasFav ? 'Contains favorites' : 'Key milestone'}">★</span>` : ''}
              <span class="tree-node-bar"><span style="width:${pct}%"></span></span>
            </button>`;
          }).join('');

          return `<div class="tree-group ${grp.kind === 'read' ? 'is-comic-group' : ''}" style="left:${grp.x}px;top:${grp.y}px;width:${GROUP_W}px;--gc:${grp.color}">
            <div class="tree-group-head">
              <span class="tree-group-title">${esc(grp.title)}</span>
              <span class="tree-group-meta">${gDone}/${gTot}</span>
            </div>
            ${nodesHTML}
          </div>`;
        }).join('');

      const inspectorHTML = this.renderInspectorHTML();

      return `
        <section class="tree-section ${this.fullscreen ? 'is-fullscreen' : ''}" id="dcauTreeSection" aria-label="Interactive DCAU Viewing and Reading Tree">
          <div class="tree-header">
            <div class="tree-header-left">
              <span class="lab">Interactive Story Graph</span>
              <h2>DCAU Viewing &amp; Reading Tree</h2>
            </div>
            <div class="tree-controls">
              <div class="seg" role="group" aria-label="Tree branches">
                <button type="button" class="${this.mode === 'full' ? 'selected' : ''}" data-tree-mode="full">Full Tree (25)</button>
                <button type="button" class="${this.mode === 'watch' ? 'selected' : ''}" data-tree-mode="watch">Watch Only (18)</button>
              </div>
              <button type="button" class="${this.focusUnfinished ? 'primary' : ''}" data-tree-action="unfinished">Unfinished Only</button>
              <button type="button" data-tree-action="focus-next">Focus Next Up</button>
              <button type="button" data-tree-action="fullscreen">${this.fullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</button>
            </div>
          </div>

          <div class="tree-viewport" id="treeViewport">
            <div class="tree-hud-top">
              <div class="tree-legend-pill">
                <span class="legend-item"><span class="legend-line"></span>Viewing Order</span>
                <span class="legend-item"><span class="legend-line dashed"></span>Comic Companion</span>
                <span class="legend-item"><span class="legend-dot" style="background:var(--ok)"></span>Done</span>
                <span class="legend-item" style="color:var(--muted-dim)">Drag to pan · Scroll to zoom</span>
              </div>
            </div>

            <div class="tree-zoom-hud">
              <button type="button" data-tree-zoom="out" aria-label="Zoom out">−</button>
              <span class="tree-zoom-pct" id="treeZoomPct">${Math.round(this.scale * 100)}%</span>
              <button type="button" data-tree-zoom="in" aria-label="Zoom in">+</button>
              <button type="button" data-tree-zoom="fit" title="Fit entire tree to view">Fit</button>
            </div>

            <div class="tree-stage ${this.focusUnfinished ? 'focus-unfinished' : ''}" id="treeStage" style="width:${CANVAS_W}px;height:${CANVAS_H}px">
              <svg class="tree-wires" width="${CANVAS_W}" height="${CANVAS_H}" viewBox="0 0 ${CANVAS_W} ${CANVAS_H}" aria-hidden="true">
                ${wiresHTML}
              </svg>
              ${groupsHTML}
            </div>

            ${inspectorHTML}
          </div>
        </section>`;
    },

    renderInspectorHTML() {
      const { Store, GROUP_MAP, esc, nice, formatDuration, ICONS } = DCAU;
      if (!this.selectedId) return '';
      const g = GROUP_MAP.get(this.selectedId);
      if (!g) return '';

      const d = Store.groupDoneCount(g);
      const len = g.items.length;
      const isSingle = len === 1;
      const singleId = isSingle ? g.items[0].id : null;
      const singleDone = isSingle && Store.done.has(singleId);

      return `<div class="tree-inspector" id="treeInspector">
        <div class="tree-insp-left">
          <div class="tree-insp-cover"><img src="${esc(g.cover)}" alt="${esc(g.title)}"></div>
          <div class="tree-insp-info">
            <strong>${nice(g.title)}</strong>
            <small>${nice(g.sub)} · ${d} of ${len} complete · ${formatDuration((len - d) * g.minutesPerItem)} remaining</small>
          </div>
        </div>
        <div class="tree-insp-actions">
          ${isSingle
            ? `<button type="button" class="${singleDone ? '' : 'primary'}" data-complete="${singleId}">${ICONS.check}<span>${singleDone ? 'Uncheck' : 'Mark complete'}</span></button>
               <button type="button" data-inspect="${singleId}">${ICONS.edit}<span>Rate &amp; Notes</span></button>`
            : `<button type="button" class="primary" data-next="${g.id}" ${d === len ? 'disabled' : ''}>${ICONS.check}<span>Mark next ${g.kind === 'watch' ? 'watched' : 'read'}</span></button>`}
          <button type="button" data-jump-group="${g.id}">Open ${g.kind === 'watch' ? 'Series' : 'Comic Covers'} ${ICONS.arrowRight}</button>
          <button type="button" data-tree-action="close-insp" aria-label="Close inspector">${ICONS.close}</button>
        </div>
      </div>`;
    },

    applyTransform() {
      const stage = DCAU.$('treeStage');
      const pct = DCAU.$('treeZoomPct');
      if (stage) {
        stage.style.transform = `translate(${this.tx.toFixed(1)}px, ${this.ty.toFixed(1)}px) scale(${this.scale.toFixed(3)})`;
      }
      if (pct) pct.textContent = `${Math.round(this.scale * 100)}%`;
    },

    fitToViewport() {
      const vp = DCAU.$('treeViewport');
      if (!vp) return;
      const rect = vp.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const contentW = CANVAS_W;
      const contentH = this.mode === 'watch' ? 520 : CANVAS_H;
      const pad = 28;
      const s = Math.min((rect.width - pad * 2) / contentW, (rect.height - pad * 2) / contentH, 1.05);
      this.scale = Math.max(0.32, Math.min(1.4, s));
      this.tx = (rect.width - contentW * this.scale) / 2;
      this.ty = Math.max(46, (rect.height - contentH * this.scale) / 2);
      this.applyTransform();
    },

    focusNode(groupId) {
      const vp = DCAU.$('treeViewport');
      const r = this._nodeRects[groupId];
      if (!vp || !r) return;
      const rect = vp.getBoundingClientRect();
      this.scale = Math.max(0.85, Math.min(1.15, this.scale));
      this.tx = rect.width / 2 - r.cx * this.scale;
      this.ty = rect.height / 2 - r.cy * this.scale;
      this.selectedId = groupId;
      this.applyTransform();
      DCAU.renderTimelineView();
    },

    highlightConnected(nodeId) {
      const stage = DCAU.$('treeStage');
      if (!stage) return;
      if (!nodeId) {
        stage.classList.remove('has-hover');
        stage.querySelectorAll('.is-lit').forEach(el => el.classList.remove('is-lit'));
        return;
      }
      stage.classList.add('has-hover');
      const relatedNodes = new Set([nodeId]);
      stage.querySelectorAll('g[data-from]').forEach(g => {
        const match = g.dataset.from === nodeId || g.dataset.to === nodeId;
        if (match) {
          relatedNodes.add(g.dataset.from);
          relatedNodes.add(g.dataset.to);
        }
        g.querySelectorAll('.tree-edge, .tree-arrow').forEach(el => el.classList.toggle('is-lit', match));
      });
      stage.querySelectorAll('[data-tree-node]').forEach(btn => {
        btn.classList.toggle('is-lit', relatedNodes.has(btn.dataset.treeNode));
      });
    },

    mountInteractions() {
      const vp = DCAU.$('treeViewport');
      const stage = DCAU.$('treeStage');
      if (!vp || !stage) return;

      if (!this._initializedView) {
        this._initializedView = true;
        this.fitToViewport();
      } else {
        this.applyTransform();
      }

      // Pointer drag-to-pan
      let dragging = false;
      let startX = 0, startY = 0, origTx = 0, origTy = 0;

      vp.addEventListener('pointerdown', e => {
        if (e.target.closest('button, .tree-inspector, .tree-zoom-hud, .tree-hud-top')) return;
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        origTx = this.tx;
        origTy = this.ty;
        vp.classList.add('is-panning');
        vp.setPointerCapture(e.pointerId);
      });

      vp.addEventListener('pointermove', e => {
        if (!dragging) return;
        this.tx = origTx + (e.clientX - startX);
        this.ty = origTy + (e.clientY - startY);
        this.applyTransform();
      });

      const endDrag = () => {
        dragging = false;
        vp.classList.remove('is-panning');
      };
      vp.addEventListener('pointerup', endDrag);
      vp.addEventListener('pointercancel', endDrag);

      // Smooth cursor-anchored scroll zoom
      vp.addEventListener('wheel', e => {
        e.preventDefault();
        const rect = vp.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const factor = e.deltaY < 0 ? 1.1 : 0.91;
        const nextScale = Math.max(0.32, Math.min(1.65, this.scale * factor));
        const ratio = nextScale / this.scale;
        this.tx = mx - (mx - this.tx) * ratio;
        this.ty = my - (my - this.ty) * ratio;
        this.scale = nextScale;
        this.applyTransform();
      }, { passive: false });

      // Hover path highlighting
      stage.addEventListener('mouseover', e => {
        const node = e.target.closest('[data-tree-node]');
        if (node) this.highlightConnected(node.dataset.treeNode);
      });
      stage.addEventListener('mouseout', e => {
        if (!e.relatedTarget || !e.relatedTarget.closest('[data-tree-node]')) {
          this.highlightConnected(null);
        }
      });

      // Double-click any node to jump directly to its series/comic vault
      stage.addEventListener('dblclick', e => {
        const node = e.target.closest('[data-tree-node]');
        if (node) DCAU.App.jumpToGroup(node.dataset.treeNode);
      });
    },

    zoomStep(dir) {
      const vp = DCAU.$('treeViewport');
      if (!vp) return;
      if (dir === 'fit') { this.fitToViewport(); return; }
      const rect = vp.getBoundingClientRect();
      const cx = rect.width / 2, cy = rect.height / 2;
      const factor = dir === 'in' ? 1.18 : 0.84;
      const next = Math.max(0.32, Math.min(1.65, this.scale * factor));
      const ratio = next / this.scale;
      this.tx = cx - (cx - this.tx) * ratio;
      this.ty = cy - (cy - this.ty) * ratio;
      this.scale = next;
      this.applyTransform();
    }
  };

  DCAU.ReadingTree = ReadingTree;
})(window);
