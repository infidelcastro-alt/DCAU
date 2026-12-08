/* Left Navigation Rail + Home Cinema Showcase View */
(function (global) {
  'use strict';
  const DCAU = (global.DCAU = global.DCAU || {});

  const SKYLINE_SVG = `<svg class="hero-skyline" viewBox="0 0 1440 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path class="far" d="M-10 200V139h44V200zM-3 200V123h30V200zM4 200V111h16V200zM11 200V98h2V200zM35 200V154h52V200zM86 200V145h35V200zM92 200V130h24V200zM97 200V119h13V200zM102 200V107h2V200zM125 200V154h47V200zM169 200V122h64V200zM175 200V114h51V200zM238 200V138h64V200zM244 200V132h51V200zM304 200V133h35V200zM310 200V116h24V200zM315 200V102h13V200zM339 200V130h47V200zM344 200V123h38V200zM391 200V115h43V200zM432 200V85h37V200zM436 200V73h30V200zM468 200V134h45V200zM472 200V128h36V200zM510 200V138h52V200zM515 200V132h42V200zM565 200V106h55V200zM574 200V81h37V200zM583 200V62h20V200zM592 200V38h2V200zM621 200V139h43V200zM663 200V103h36V200zM669 200V77h24V200zM675 200V57h13V200zM680 200V37h2V200zM702 200V112h43V200zM742 200V116h50V200zM750 200V94h34V200zM758 200V77h18V200zM766 200V52h2V200zM794 200V95h35V200zM800 200V67h24V200zM805 200V45h13V200zM810 200V25h2V200zM830 200V109h56V200zM836 200V100h45V200zM891 200V113h59V200zM900 200V90h40V200zM910 200V72h21V200zM920 200V54h2V200zM953 200V95h56V200zM962 200V67h38V200zM971 200V45h20V200zM1009 200V114h54V200zM1066 200V91h43V200zM1073 200V62h29V200zM1080 200V39h15V200zM1105 200V112h64V200zM1115 200V89h44V200zM1125 200V71h23V200zM1172 200V142h35V200zM1205 200V131h57V200zM1214 200V113h39V200zM1223 200V99h21V200zM1265 200V138h36V200zM1271 200V122h24V200zM1277 200V109h13V200zM1282 200V95h2V200zM1303 200V105h61V200zM1313 200V80h41V200zM1323 200V60h22V200zM1332 200V39h2V200zM1370 200V129h62V200zM1430 200V137h36V200zM1436 200V121h24V200zM1442 200V108h13V200z"/>
    <path class="near" d="M-10 200V134h50V200zM-5 200V127h40V200zM46 200V145h58V200zM107 200V158h72V200zM114 200V153h58V200zM178 200V179h40V200zM184 200V173h27V200zM191 200V169h14V200zM197 200V157h2V200zM216 200V153h54V200zM221 200V148h43V200zM272 200V127h66V200zM283 200V107h45V200zM293 200V92h24V200zM342 200V165h71V200zM349 200V161h57V200zM414 200V161h41V200zM418 200V157h33V200zM452 200V174h47V200zM457 200V172h38V200zM503 200V135h61V200zM509 200V129h49V200zM562 200V173h82V200zM570 200V170h66V200zM643 200V163h44V200zM650 200V153h30V200zM657 200V145h16V200zM693 200V173h77V200zM705 200V166h52V200zM718 200V161h28V200zM730 200V139h2V200zM769 200V171h61V200zM832 200V154h58V200zM894 200V158h64V200zM960 200V180h57V200zM1015 200V176h71V200zM1022 200V174h57V200zM1090 200V135h78V200zM1102 200V117h53V200zM1115 200V104h28V200zM1172 200V170h79V200zM1185 200V162h54V200zM1197 200V156h28V200zM1210 200V135h2V200zM1252 200V136h62V200zM1313 200V165h46V200zM1320 200V156h31V200zM1328 200V149h17V200zM1361 200V160h63V200zM1367 200V156h50V200zM1430 200V159h73V200zM1442 200V148h50V200zM1453 200V140h26V200z"/>
  </svg>`;

  DCAU.applyChapterTheme = function applyChapterTheme() {
    const ch = DCAU.CHAPTERS[DCAU.Store.activeChapter];
    if (!ch) return;
    const root = document.documentElement.style;
    root.setProperty('--h', String(ch.theme.hue));
    root.setProperty('--accent', ch.theme.accent);
    root.setProperty('--moon-hi', ch.theme.moonHi);
  };

  DCAU.renderRail = function renderRail() {
    const { Store, GROUPS, CHAPTERS, $, esc, pctLabel, bar } = DCAU;
    const [doneAll, totalAll] = Store.totals(GROUPS);
    const pctNum = totalAll ? (doneAll / totalAll) * 100 : 0;
    const [wDone, wTot] = Store.totals(GROUPS.filter(g => g.kind === 'watch'));
    const [rDone, rTot] = Store.totals(GROUPS.filter(g => g.kind === 'read'));

    // Brand progress rings (desktop + mobile)
    for (const rid of ['brandRing', 'mobBrandRing']) {
      const el = $(rid);
      if (el) {
        el.style.strokeDasharray = (doneAll ? Math.max(2, pctNum) : 0) + ' 100';
        el.style.opacity = doneAll ? '1' : '0';
      }
    }

    if ($('railWatchCount')) $('railWatchCount').textContent = `${wDone}/${wTot}`;
    if ($('railComicCount')) $('railComicCount').textContent = `${rDone}/${rTot}`;
    if ($('railFavCount')) $('railFavCount').textContent = String(Store.favorites.size);

    // Highlight active route buttons in rail & mobile dock
    document.querySelectorAll('[data-route]').forEach(btn => {
      if (btn.classList.contains('rail-link') || btn.closest('.mobile-dock')) {
        const isActive = btn.dataset.route === Store.route;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-current', isActive ? 'page' : 'false');
      }
    });

    // Four Eras Quick-Switch in Rail
    const erasEl = $('railEras');
    if (erasEl) {
      erasEl.innerHTML = CHAPTERS.map((c, idx) => {
        const [a, b] = Store.totals(GROUPS.filter(g => g.ch === idx));
        const active = idx === Store.activeChapter;
        return `<button type="button" class="rail-era ${active ? 'active' : ''}" data-select-era="${idx}" style="--c:${c.theme.accent}">
          <span class="era-dot"></span>
          <span class="rail-era-name">${c.tag} · ${esc(c.name)}</span>
          <span class="rail-era-pct">${pctLabel(a, b)}</span>
        </button>`;
      }).join('');
    }

    // Rail Footer Progress Card
    const card = $('railProgressCard');
    if (card) {
      card.innerHTML = `
        <div class="rail-prog-row">
          <strong>${pctLabel(doneAll, totalAll)}</strong>
          <span>${doneAll} / ${totalAll} done</span>
        </div>
        ${bar(doneAll, totalAll, 'var(--accent)')}`;
    }
  };

  DCAU.renderHome = function renderHome() {
    const { Store, GROUPS, CHAPTERS, GROUP_MAP, ALL_ITEMS, $, esc, nice, pctLabel, ringSVG, bar, formatDuration, itemCover, ICONS } = DCAU;
    const root = $('view-home');
    if (!root) return;

    const ch = CHAPTERS[Store.activeChapter];
    const [doneAll, totalAll] = Store.totals(GROUPS);
    const pctNum = totalAll ? (doneAll / totalAll) * 100 : 0;
    const watchGroups = GROUPS.filter(g => g.kind === 'watch');
    const readGroups = GROUPS.filter(g => g.kind === 'read');
    const [wDone, wTot] = Store.totals(watchGroups);
    const [rDone, rTot] = Store.totals(readGroups);
    const wTime = Store.timeTotals(watchGroups);
    const rTime = Store.timeTotals(readGroups);

    const nw = Store.nextWatch();
    const { item: nc, pool: comicPool } = Store.nextComic();
    const epGroup = GROUP_MAP.get('epilogue');
    const epDone = Store.done.has('epilogue-1');
    const remBeforeEp = ALL_ITEMS.filter(i => i.ch !== 4 && !Store.done.has(i.id)).length;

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

    const erasHTML = CHAPTERS.map((c, idx) => {
      const gs = GROUPS.filter(g => g.ch === idx);
      const [a, b] = Store.totals(gs);
      const [cw, cwt] = Store.totals(gs.filter(g => g.kind === 'watch'));
      const [cr, crt] = Store.totals(gs.filter(g => g.kind === 'read'));
      const pct = b ? (a / b) * 100 : 0;
      const isActive = idx === Store.activeChapter;

      return `<article class="era-poster-card ${isActive ? 'active' : ''}" style="--c:${c.theme.accent}">
        <div class="era-poster-art" data-select-era="${idx}" role="button" tabindex="0" aria-label="Switch theme to Chapter ${c.tag}: ${esc(c.name)}">
          <div class="era-poster-top">
            <span class="era-roman-tag">Chapter ${c.tag}</span>
            <div class="era-mini-ring">
              ${ringSVG(pct, c.theme.accent, 38, 3.2)}
              <span>${pctLabel(a, b)}</span>
            </div>
          </div>
          <img class="${c.art}" src="${c.artwork.src}" alt="${esc(c.artwork.alt)}" draggable="false">
          <div class="era-poster-overlay">
            <h3>${esc(c.name)}</h3>
            <small>${nice(c.period)}</small>
          </div>
        </div>
        <div class="era-poster-foot">
          <div class="era-foot-meta">
            <span>${a} of ${b} checkpoints</span>
            <span>${cw}/${cwt} screen${crt ? ` · ${cr}/${crt} comics` : ''}</span>
          </div>
          ${bar(a, b, c.theme.accent)}
          <div class="era-foot-btns">
            <button type="button" data-open-watch-era="${idx}">${ICONS.play}<span>Watch</span></button>
            <button type="button" data-open-comic-era="${idx}" ${crt ? '' : 'disabled'}>${ICONS.book}<span>${crt ? 'Comics' : 'No comics'}</span></button>
          </div>
        </div>
      </article>`;
    }).join('');

    root.innerHTML = `
      <section class="cinema-hero" aria-label="Featured showcase">
        <div class="hero-beams" aria-hidden="true">
          <span class="beam beam-1"></span>
          <span class="beam beam-2"></span>
        </div>
        ${SKYLINE_SVG}
        <div class="cinema-hero-grid">
          <div class="cinema-copy">
            <span class="era-pill"><i></i> Era ${ch.tag} · ${esc(ch.name)}</span>
            <h1>The Animated<br>Universe</h1>
            <p class="cinema-sub">From the noir shadows of Gotham to the neon streets of tomorrow — track all 313 episodes, films &amp; shorts alongside your 226-issue visual Comic Vault.</p>
            <div class="hero-cta-row">
              <button type="button" class="primary" data-route="watch">${ICONS.play}<span>Open Screening Room</span></button>
              <button type="button" class="hero-cta-secondary" data-route="comics">${ICONS.book}<span>Browse 226 Comic Covers</span></button>
            </div>
          </div>
          <div class="cinema-art">
            <svg class="moon-svg" viewBox="0 0 220 220" aria-hidden="true">
              <defs>
                <radialGradient id="moonGrad" cx="42%" cy="34%" r="68%">
                  <stop offset="0%" stop-color="var(--moon-hi)"/>
                  <stop offset="100%" stop-color="var(--accent)"/>
                </radialGradient>
              </defs>
              <circle cx="110" cy="110" r="84" fill="url(#moonGrad)"/>
              <circle class="inner-ring" cx="110" cy="110" r="91"/>
              <circle class="track" cx="110" cy="110" r="98"/>
              <circle class="arc" cx="110" cy="110" r="98" pathLength="100" stroke-dasharray="${doneAll ? Math.max(1.2, pctNum) : 0} 100" style="opacity:${doneAll ? 1 : 0}"/>
            </svg>
            <img class="universe-poster" src="assets/images/universe-poster.webp" alt="Justice League standing before the moon" draggable="false">
            <div class="moon-badge"><b>${pctLabel(doneAll, totalAll)}</b> · ${doneAll}/${totalAll}</div>
          </div>
        </div>
      </section>

      <section aria-label="Continue your journey">
        <div class="sec-head">
          <div>
            <p class="lab">Pick Your Pace</p>
            <h2 class="sec-title">Continue Your Journey</h2>
          </div>
          <button type="button" class="sec-link" data-route="timeline">Full Timeline &amp; Stats ${ICONS.arrowRight}</button>
        </div>
        <div class="continue-grid">
          ${watchCardHTML}
          ${comicCardHTML}
        </div>
      </section>

      <section class="kpi-strip" aria-label="Progress telemetry">
        <button type="button" class="kpi-card is-btn" data-route="timeline">
          <span class="kpi-label">Universe Complete</span>
          <b class="kpi-val accent">${pctLabel(doneAll, totalAll)}</b>
          <small>${doneAll} of ${totalAll} checkpoints</small>
        </button>
        <button type="button" class="kpi-card is-btn" data-route="watch">
          <span class="kpi-label">Episodes &amp; Films</span>
          <b class="kpi-val">${wDone}<i>/ ${wTot}</i></b>
          <small>${formatDuration(wTime.doneMins)} watched · ${formatDuration(wTime.remMins)} left</small>
        </button>
        <button type="button" class="kpi-card is-btn" data-route="comics">
          <span class="kpi-label">Comic Vault</span>
          <b class="kpi-val">${rDone}<i>/ ${rTot}</i></b>
          <small>${formatDuration(rTime.doneMins)} read · 226 issue covers</small>
        </button>
        <button type="button" class="kpi-card is-btn" data-route="archive">
          <span class="kpi-label">My Archive</span>
          <b class="kpi-val">${Store.favorites.size}<i>★ fav</i></b>
          <small>${Object.keys(Store.ratings).length} rated · ${Object.keys(Store.notes).length} notes</small>
        </button>
      </section>

      <section aria-label="Four Chapters">
        <div class="sec-head">
          <div>
            <p class="lab">Select an Era to Shift Theme</p>
            <h2 class="sec-title">Four Chapters, One Legacy</h2>
          </div>
        </div>
        <div class="eras-grid">${erasHTML}</div>
      </section>

      <section class="finale-banner" aria-label="The Final Curtain">
        <div class="finale-media">
          <div class="continue-cover"><img src="${esc(epGroup.cover)}" alt="Justice League Unlimited"></div>
          <div>
            <p class="lab" style="color:var(--gold)">The Final Curtain · Justice League Unlimited, Episode 26</p>
            <h2>Epilogue</h2>
            <p>${
              epDone
                ? 'The final episode is marked complete. A legacy fulfilled.'
                : remBeforeEp
                  ? `Save for last. ${remBeforeEp} earlier checkpoint${remBeforeEp === 1 ? '' : 's'} remain${remBeforeEp === 1 ? 's' : ''}.`
                  : 'Every earlier checkpoint is done. The journey is ready for its final episode.'
            }</p>
          </div>
        </div>
        <div class="finale-actions">
          <button type="button" data-inspect="epilogue-1">${ICONS.edit}<span>Notes</span></button>
          <button type="button" data-complete="epilogue-1" class="${remBeforeEp ? '' : 'primary'}">${epDone ? 'Undo completion' : 'Mark finale watched'}</button>
        </div>
      </section>`;
  };
})(window);
