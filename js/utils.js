/* Shared Formatting, Math, Cover Resolution & DOM Helpers */
(function (global) {
  'use strict';
  const DCAU = (global.DCAU = global.DCAU || {});

  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  DCAU.$ = id => document.getElementById(id);

  DCAU.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ESC_MAP[c]);

  DCAU.nice = s => DCAU.esc(String(s || '').replace(/ [•·] /g, ' · '));

  DCAU.percent = (a, b) => (b ? Math.round((a / b) * 100) : 0);

  DCAU.pctLabel = (a, b) => {
    if (!b || !a) return '0%';
    if (a >= b) return '100%';
    const v = (a / b) * 100;
    return (v < 10 ? Math.max(0.1, Math.round(v * 10) / 10) : Math.min(99, Math.round(v))) + '%';
  };

  DCAU.formatDuration = mins => {
    const m = Math.max(0, Math.round(mins || 0));
    if (m < 60) return `${m}m`;
    const h = Math.floor(m / 60);
    const rem = m % 60;
    return rem ? `${h}h ${rem}m` : `${h}h`;
  };

  DCAU.formatDate = ts => {
    if (!ts) return '';
    try {
      return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(ts));
    } catch (e) {
      return new Date(ts).toLocaleDateString();
    }
  };

  DCAU.formatRelative = ts => {
    if (!ts) return '';
    const diff = Math.max(0, Date.now() - ts);
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return DCAU.formatDate(ts);
  };

  DCAU.bar = (a, b, color = 'var(--accent)') =>
    `<div class="bar"><span style="width:${DCAU.percent(a, b)}%;background:${color}"></span></div>`;

  DCAU.ringSVG = (pct, color, size = 56, stroke = 4.5) => {
    const r = (size - stroke) / 2;
    const c = size / 2;
    const dash = pct > 0 ? Math.max(1.5, Math.min(100, pct)) : 0;
    return `<svg class="ring-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
      <circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="${stroke}"/>
      <circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
        pathLength="100" stroke-dasharray="${dash} 100" transform="rotate(-90 ${c} ${c})"/>
    </svg>`;
  };

  /* Returns the individual comic issue cover when available, else group cover */
  DCAU.itemCover = item => {
    if (!item) return 'assets/images/chapter-btas.webp';
    const map = DCAU.ISSUE_COVERS || {};
    if (item.kind === 'read' && map[item.id]) return map[item.id];
    return item.group ? item.group.cover : 'assets/images/chapter-btas.webp';
  };

  /* Compact issue badge text for comic cover cards */
  DCAU.issueBadgeText = item => {
    const l = item.label || '';
    const mIssue = l.match(/^Issue (#\d+)$/);
    if (mIssue) return mIssue[1];
    const mMini = l.match(/^Miniseries (#\d+)$/);
    if (mMini) return 'Mini ' + mMini[1];
    const mOng = l.match(/^Ongoing series (#\d+)$/);
    if (mOng) return mOng[1];
    const mLost = l.match(/^The Lost Years (#\d+)$/);
    if (mLost) return 'Lost Years ' + mLost[1];
    const mAnn = l.match(/^Annual (#\d+)$/);
    if (mAnn) return 'Annual ' + mAnn[1];
    if (/Holiday Special/i.test(l)) return 'Holiday Special';
    if (/Mad Love/i.test(l)) return 'Mad Love';
    if (/Phantasm/i.test(l)) return 'Phantasm';
    if (/Black & White/i.test(l)) return 'B&W #1';
    if (/Sub-Zero/i.test(l)) return 'Sub-Zero';
    if (/World’s Finest|World's Finest/i.test(l)) return 'World’s Finest';
    if (/Lobo/i.test(l)) return 'vs. Lobo';
    if (/Titus/i.test(l)) return 'Issue #0';
    if (/Magazine/i.test(l)) return 'Magazine Extras';
    if (/Batgirl/i.test(l)) return 'Batgirl #1';
    if (/Gotham Knights/i.test(l)) return 'Knights #14';
    if (/Love on the Lam/i.test(l)) return 'Harley & Ivy';
    if (/Adventures in the DC/i.test(l)) return 'DCU #3';
    if (/Return of the Joker/i.test(l)) return 'Adaptation';
    if (/reprint/i.test(l)) return 'Reprint';
    return l.length > 16 ? l.slice(0, 15) + '…' : l;
  };

  DCAU.coverHTML = (g, extraClass = '') => {
    const fallback = g.kind === 'read' ? 'READ' : g.title;
    return `<div class="book-cover ${extraClass}">
      <span class="cover-fallback">${DCAU.esc(fallback)}</span>
      <img src="${DCAU.esc(g.cover)}" alt="Cover of ${DCAU.esc(g.title)}" loading="lazy" decoding="async"
        onload="this.classList.add('cover-loaded')" onerror="this.classList.add('cover-failed')">
    </div>`;
  };
})(window);
