/* Timeline & Analytics View + My Archive Curated Collection */
(function (global) {
  'use strict';
  const DCAU = (global.DCAU = global.DCAU || {});

  DCAU.renderTimelineView = function renderTimelineView() {
    const { Store, CHAPTERS, GROUPS, GROUP_MAP, $, esc, nice, pctLabel, ringSVG, bar, formatDuration, itemCover, ICONS } = DCAU;
    const root = $('view-timeline');
    if (!root) return;

    const [doneAll, totalAll] = Store.totals(GROUPS);
    const pctNum = totalAll ? (doneAll / totalAll) * 100 : 0;

    const watchGroups = GROUPS.filter(g => g.kind === 'watch');
    const readGroups = GROUPS.filter(g => g.kind === 'read');
    const [wDone, wTot] = Store.totals(watchGroups);
    const [rDone, rTot] = Store.totals(readGroups);
    const wTime = Store.timeTotals(watchGroups);
    const rTime = Store.timeTotals(readGroups);

    const chaptersDone = CHAPTERS.filter((_, i) => {
      const [a, b] = Store.totals(GROUPS.filter(g => g.ch === i));
      return b > 0 && a === b;
    }).length;
    const epDone = Store.done.has('epilogue-1');

    const favCount = Store.favorites.size;
    const ratedCount = Object.keys(Store.ratings).length;
    const notesCount = Object.keys(Store.notes).length;
    const avg = Store.averageRating();

    const nw = Store.nextWatch();
    const { item: nc, pool: comicPool } = Store.nextComic();
    const epGroup = GROUP_MAP.get('epilogue');
    const currentWatchGroupId = nw ? nw.groupId : (!epDone ? 'epilogue' : null);

    const watchCardHTML = nw
      ? `<div class="continue-card">
          <div class="continue-cover"><img src="${esc(itemCover(nw))}" alt="${esc(nw.group.title)}"></div>
          <div class="continue-body">
            <div class="continue-top">
              <span class="lab">Up Next on Screen</span>
              <span class="dur-pill">${formatDuration(nw.minutes)}</span>
            </div>
            <h3>${esc(nw.label)}</h3>
            <p>${nw.label === nw.group.title ? nice(nw.group.sub) : nice(nw.group.title)}</p>
            <div class="continue-actions">
              <button type="button" class="primary" data-complete="${nw.id}">${ICONS.check}<span>Mark watched</span></button>
              <button type="button" data-inspect="${nw.id}">${ICONS.edit}<span>Notes</span></button>
            </div>
          </div>
        </div>`
      : `<div class="continue-card">
          <div class="continue-cover"><img src="${esc(epGroup.cover)}" alt="Epilogue"></div>
          <div class="continue-body">
            <span class="lab">${epDone ? 'Screen Journey Complete' : 'Final Curtain Ready'}</span>
            <h3>${epDone ? 'All 313 episodes, films &amp; shorts watched!' : 'Justice League Unlimited — Epilogue'}</h3>
            <p>${epDone ? 'Revisit your favorites and notes in My Archive.' : 'The finale awaits.'}</p>
            <div class="continue-actions">
              <button type="button" class="primary" data-route="${epDone ? 'archive' : 'watch'}">${epDone ? 'Open My Archive' : 'Go to Finale'}</button>
            </div>
          </div>
        </div>`;

    const comicCardHTML = nc
      ? `<div class="continue-card">
          <div class="continue-cover"><img src="${esc(itemCover(nc))}" alt="${esc(nc.label)}" onerror="this.src='${esc(nc.group.cover)}'"></div>
          <div class="continue-body">
            <div class="continue-top">
              <span class="lab">Next in Comic Vault</span>
              <span class="dur-pill">${formatDuration(nc.minutes)} read</span>
            </div>
            <h3>${esc(nc.label)}</h3>
            <p>${nice(nc.group.title)}</p>
            <div class="continue-actions">
              <button type="button" class="primary" data-complete="${nc.id}">${ICONS.check}<span>Mark read</span></button>
              <button type="button" id="shuffleComic" ${comicPool.length < 2 ? 'disabled' : ''} title="Pick another edition">${ICONS.shuffle}<span>Shuffle</span></button>
              <button type="button" data-inspect="${nc.id}" title="View cover &amp; notes" aria-label="Details">${ICONS.edit}</button>
            </div>
          </div>
        </div>`
      : `<div class="continue-card">
          <div class="continue-body">
            <span class="lab">Comic Vault Complete</span>
            <h3>Every issue across all 6 editions is read!</h3>
            <p>Browse your 226 issue cover gallery anytime in the Comic Vault.</p>
            <div class="continue-actions">
              <button type="button" class="primary" data-route="comics">Open Comic Vault</button>
            </div>
          </div>
        </div>`;

    const chapterCardsHTML = CHAPTERS.map((c, idx) => {
      const gs = GROUPS.filter(g => g.ch === idx);
      const [a, b] = Store.totals(gs);
      const [cw, cwt] = Store.totals(gs.filter(g => g.kind === 'watch'));
      const [cr, crt] = Store.totals(gs.filter(g => g.kind === 'read'));
      const chTime = Store.timeTotals(gs);
      const pct = b ? (a / b) * 100 : 0;

      return `<button type="button" class="ch-ring-card" data-open-chapter="${idx}" style="--c:${c.theme.accent}">
        <div class="ch-ring-top">
          <div class="ch-ring-title">
            <span class="lab" style="color:${c.theme.accent}">Chapter ${c.tag}</span>
            <h3>${esc(c.name)}</h3>
            <small>${formatDuration(chTime.remMins)} remaining</small>
          </div>
          <div class="ch-ring-box">
            ${ringSVG(pct, c.theme.accent, 58, 4.5)}
            <span>${pctLabel(a, b)}</span>
          </div>
        </div>
        <div class="ch-ring-bars">
          <div>
            <div class="ch-mini-row"><span>On screen</span><span>${cw} / ${cwt}</span></div>
            ${bar(cw, cwt, c.theme.accent)}
          </div>
          ${crt > 0
            ? `<div>
                <div class="ch-mini-row"><span>Comic Vault</span><span>${cr} / ${crt}</span></div>
                ${bar(cr, crt, c.theme.accent)}
              </div>`
            : `<div class="ch-mini-row"><span>Comic Vault</span><span>No comics assigned</span></div>`}
        </div>
      </button>`;
    }).join('');

    const timelineHTML = watchGroups.map((g, idx) => {
      const d = Store.groupDoneCount(g);
      const len = g.items.length;
      const isDone = d === len;
      const isCurrent = g.id === currentWatchGroupId;
      const accent = g.ch === 4 ? 'var(--gold)' : CHAPTERS[g.ch].theme.accent;

      return `<button type="button" class="tl-node ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}" data-jump-group="${g.id}" style="--c:${accent}" title="${esc(g.title)} (${d}/${len})">
        <div class="tl-poster">
          <img src="${esc(g.cover)}" alt="${esc(g.title)}" loading="lazy">
          <span class="tl-step-badge">${isDone ? '✓' : idx + 1}</span>
        </div>
        <span class="tl-info">
          <strong>${nice(g.title)}</strong>
          <small>${d}/${len} · ${formatDuration(len * g.minutesPerItem)}</small>
          ${bar(d, len, isDone ? 'var(--ok)' : accent)}
        </span>
      </button>`;
    }).join('');

    root.innerHTML = `
      <div class="page-head">
        <div>
          <p class="lab">Universe Telemetry &amp; Roadmap</p>
          <h1>Timeline &amp; Stats</h1>
          <p>Your complete DCAU progress at a glance — completion rings, screen and reading time invested, and the full 18-step chronological viewing roadmap.</p>
        </div>
        <div class="page-head-right">
          <button type="button" data-route="archive">${ICONS.starFilled}<span>My Archive</span></button>
        </div>
      </div>

      <section class="dash-summary-grid" aria-label="Key telemetry">
        <div class="dash-card">
          <div class="dash-card-head">
            <h2>Overall Completion</h2>
            <span class="lab">${doneAll} / ${totalAll}</span>
          </div>
          <div class="overall-ring-row">
            <div class="big-ring">
              ${ringSVG(pctNum, 'var(--accent)', 112, 7.5)}
              <div class="big-ring-label">
                <strong>${pctLabel(doneAll, totalAll)}</strong>
                <span>complete</span>
              </div>
            </div>
            <div class="overall-metrics">
              <div class="metric-line"><span>Watched</span><b>${wDone} / ${wTot}</b></div>
              <div class="metric-line"><span>Comics Read</span><b>${rDone} / ${rTot}</b></div>
              <div class="metric-line"><span>Chapters Cleared</span><b>${chaptersDone} / 4</b></div>
              <div class="metric-line"><span>Epilogue Finale</span><b>${epDone ? 'Watched' : 'Saved'}</b></div>
            </div>
          </div>
        </div>

        <div class="dash-card">
          <div class="dash-card-head">
            <h2>Runtime &amp; Reading Time</h2>
            <span class="lab">Estimated</span>
          </div>
          <div class="time-big">
            ${formatDuration(wTime.doneMins + rTime.doneMins)}
            <small>invested · ${formatDuration(wTime.remMins + rTime.remMins)} left</small>
          </div>
          <div class="time-stack">
            <div class="time-block">
              <div class="time-row">
                <strong>Screen Time</strong>
                <span>${formatDuration(wTime.doneMins)} watched · ${formatDuration(wTime.remMins)} left</span>
              </div>
              ${bar(wTime.doneMins, wTime.totalMins, 'var(--accent)')}
            </div>
            <div class="time-block">
              <div class="time-row">
                <strong>Comic Reading</strong>
                <span>${formatDuration(rTime.doneMins)} read · ${formatDuration(rTime.remMins)} left</span>
              </div>
              ${bar(rTime.doneMins, rTime.totalMins, 'var(--gold)')}
            </div>
          </div>
        </div>

        <div class="dash-card">
          <div class="dash-card-head">
            <h2>Personal Archive</h2>
            <span class="lab">Curated</span>
          </div>
          <div class="curate-grid">
            <div class="curate-stat"><b>${favCount}</b><span>Favorites</span></div>
            <div class="curate-stat"><b>${ratedCount}</b><span>Rated</span></div>
            <div class="curate-stat"><b>${avg ? avg.toFixed(1) + '★' : '—'}</b><span>Avg Rating</span></div>
            <div class="curate-stat"><b>${notesCount}</b><span>Notes</span></div>
          </div>
        </div>
      </section>

      <section aria-label="Pick your pace">
        <div class="sec-head">
          <div>
            <p class="lab">Pick Your Pace</p>
            <h2 class="sec-title">Continue Your Journey</h2>
          </div>
        </div>
        <div class="continue-grid">
          ${watchCardHTML}
          ${comicCardHTML}
        </div>
      </section>

      <section aria-label="Chapter rings">
        <div class="sec-head">
          <div>
            <p class="lab">Era Breakdown</p>
            <h2 class="sec-title">Chapter Progress Rings</h2>
          </div>
        </div>
        <div class="dash-chapters">${chapterCardsHTML}</div>
      </section>

      <section class="timeline-card" aria-label="Chronological viewing roadmap">
        <div class="dash-card-head">
          <div>
            <p class="lab">Chronological Order</p>
            <h2>18-Step DCAU Viewing Roadmap</h2>
          </div>
          <small>Click any milestone to jump straight into the Screening Room</small>
        </div>
        <div class="timeline-track">${timelineHTML}</div>
      </section>`;
  };

  DCAU.renderArchiveView = function renderArchiveView() {
    const { Store, ALL_ITEMS, $, esc, nice, itemCover, formatRelative } = DCAU;
    const root = $('view-archive');
    if (!root) return;

    const favCount = Store.favorites.size;
    const ratedCount = Object.keys(Store.ratings).length;
    const notesCount = Object.keys(Store.notes).length;
    const tab = Store.archiveTab;

    let items = [];
    if (tab === 'favorites') {
      items = ALL_ITEMS.filter(i => Store.favorites.has(i.id));
    } else if (tab === 'rated') {
      items = ALL_ITEMS
        .filter(i => Store.ratings[i.id])
        .sort((a, b) => (Store.ratings[b.id] || 0) - (Store.ratings[a.id] || 0));
    } else if (tab === 'notes') {
      items = ALL_ITEMS.filter(i => Store.notes[i.id]);
    } else {
      items = ALL_ITEMS
        .filter(i => Store.done.has(i.id))
        .sort((a, b) => (Store.completedAt[b.id] || 0) - (Store.completedAt[a.id] || 0))
        .slice(0, 48);
    }

    const tabs = [
      ['favorites', `★ Favorites (${favCount})`],
      ['rated', `Top Rated (${ratedCount})`],
      ['notes', `Personal Notes (${notesCount})`],
      ['activity', 'Recent Activity']
    ];

    const emptyMsgs = {
      favorites: 'No favorites saved yet. Click ★ on any episode, film, or comic cover to build your personal best-of shelf.',
      rated: 'No ratings yet. Click any episode or comic cover to open the detail drawer and award 1–5 stars.',
      notes: 'No personal notes yet. Open any episode or comic cover to save quotes, impressions, or trivia.',
      activity: 'No completions logged yet. Check off your first episode or comic to start your timeline!'
    };

    const gridHTML = items.length
      ? `<div class="archive-grid">${items.map(item => {
          const stars = Store.ratings[item.id] || 0;
          const note = Store.notes[item.id] || '';
          const ts = Store.completedAt[item.id];
          const starStr = stars ? '★'.repeat(stars) + '☆'.repeat(5 - stars) : '';
          return `<button type="button" class="hl-item" data-inspect="${item.id}">
            <div class="continue-cover"><img src="${esc(itemCover(item))}" alt="${esc(item.label)}" loading="lazy" onerror="this.src='${esc(item.group.cover)}'"></div>
            <div class="hl-body">
              <strong>${esc(item.label)}</strong>
              <small>${nice(item.group.title)}${ts ? ' · ' + formatRelative(ts) : ''}</small>
              ${starStr ? `<span class="hl-stars">${starStr}</span>` : ''}
              ${note ? `<p class="hl-note-preview">${esc(note)}</p>` : ''}
            </div>
          </button>`;
        }).join('')}</div>`
      : `<div class="empty">${emptyMsgs[tab]}</div>`;

    root.innerHTML = `
      <div class="page-head">
        <div>
          <p class="lab">Personal Collection</p>
          <h1>My Archive</h1>
          <p>Every favorite episode and comic cover, your top-rated standouts, your personal viewing journal, and your recent completion history.</p>
        </div>
        <div class="page-head-right">
          <div class="seg" role="tablist">
            ${tabs.map(([id, label]) => `<button type="button" role="tab" data-archive-tab="${id}" class="${tab === id ? 'selected' : ''}" aria-selected="${tab === id}">${label}</button>`).join('')}
          </div>
        </div>
      </div>
      ${gridHTML}`;
  };
})(window);
