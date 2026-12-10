/* Canonical DCAU Creative Credits (Writers, Directors, Showrunners) & Release Years (1991–2006) */
(function (global) {
  'use strict';
  const DCAU = (global.DCAU = global.DCAU || {});

  /* Group-level release years & lead architects (fallback for all 539 checkpoints) */
  const GROUP_CREDITS = {
    first:    { year: '1991', creators: ['Bruce Timm', 'Eric Radomski'], role: 'Created & Directed by Bruce Timm & Eric Radomski' },
    btas1:    { year: '1992', creators: ['Bruce Timm', 'Eric Radomski', 'Paul Dini', 'Alan Burnett'], role: 'Developed by Bruce Timm, Eric Radomski & Alan Burnett' },
    mask:     { year: '1993', creators: ['Bruce Timm', 'Eric Radomski', 'Paul Dini', 'Alan Burnett', 'Shirley Walker'], role: 'Directed by Eric Radomski & Bruce Timm · Written by Alan Burnett, Paul Dini, Martin Pasko & Michael Reaves' },
    btas2:    { year: '1993–1995', creators: ['Bruce Timm', 'Paul Dini', 'Alan Burnett'], role: 'Produced by Bruce Timm, Paul Dini & Alan Burnett' },
    stas1:    { year: '1996–1998', creators: ['Bruce Timm', 'Alan Burnett', 'Paul Dini', 'Rich Fogel'], role: 'Developed by Alan Burnett & Bruce Timm' },
    subzero:  { year: '1998', creators: ['Boyd Kirkland', 'Randy Rogel', 'Bruce Timm'], role: 'Directed by Boyd Kirkland · Written by Boyd Kirkland & Randy Rogel' },
    tnba:     { year: '1997–1999', creators: ['Bruce Timm', 'Paul Dini', 'Alan Burnett'], role: 'Produced by Bruce Timm, Paul Dini & Alan Burnett' },
    chase:    { year: '2003', creators: ['Curt Geda', 'Alan Burnett', 'Paul Dini'], role: 'Directed by Curt Geda · Story by Alan Burnett & Paul Dini' },
    stas2:    { year: '1998–2000', creators: ['Bruce Timm', 'Alan Burnett', 'Paul Dini'], role: 'Produced by Alan Burnett, Bruce Timm & Paul Dini' },
    batwoman: { year: '2003', creators: ['Curt Geda', 'Alan Burnett', 'Michael Reaves'], role: 'Directed by Curt Geda · Story by Alan Burnett · Written by Michael Reaves' },
    jl:       { year: '2001–2004', creators: ['Bruce Timm', 'Rich Fogel', 'Dwayne McDuffie', 'Stan Berkowitz'], role: 'Produced by Bruce Timm, Rich Fogel & Dwayne McDuffie' },
    jlu1:     { year: '2004–2005', creators: ['Bruce Timm', 'Dwayne McDuffie', 'James Tucker'], role: 'Produced by Bruce Timm, Dwayne McDuffie & James Tucker' },
    jlu2:     { year: '2005–2006', creators: ['Bruce Timm', 'Dwayne McDuffie', 'James Tucker'], role: 'Produced by Bruce Timm, Dwayne McDuffie & James Tucker' },
    bb1:      { year: '1999–2000', creators: ['Bruce Timm', 'Alan Burnett', 'Paul Dini', 'Glen Murakami'], role: 'Created by Bruce Timm, Paul Dini & Alan Burnett' },
    bb2:      { year: '2000–2001', creators: ['Bruce Timm', 'Alan Burnett', 'Paul Dini', 'Glen Murakami'], role: 'Produced by Alan Burnett, Paul Dini, Glen Murakami & Bruce Timm' },
    tribute:  { year: '2014', creators: ['Darwyn Cooke', 'Bruce Timm'], role: 'Directed & Animated by Darwyn Cooke' },
    joker:    { year: '2000', creators: ['Curt Geda', 'Paul Dini', 'Bruce Timm', 'Glen Murakami'], role: 'Directed by Curt Geda · Written by Paul Dini · Produced by Bruce Timm' },
    epilogue: { year: '2005', creators: ['Dwayne McDuffie', 'Bruce Timm', 'Dan Riba'], role: 'Written by Dwayne McDuffie & Bruce Timm · Directed by Dan Riba' },
    ba:       { year: '1992–1995', creators: ['Kelley Puckett', 'Mike Parobeck', 'Paul Dini', 'Bruce Timm'], role: 'Written by Kelley Puckett · Art by Mike Parobeck (plus Paul Dini & Bruce Timm)' },
    bra:      { year: '1995–1998', creators: ['Paul Dini', 'Ty Templeton', 'Hilary J. Bader'], role: 'Written by Paul Dini, Ty Templeton & Hilary J. Bader' },
    sa1:      { year: '1996–1999', creators: ['Scott McCloud', 'Mark Millar', 'Paul Dini', 'Evan Dorkin'], role: 'Written by Paul Dini, Scott McCloud, Mark Millar & Evan Dorkin' },
    sa2:      { year: '1999–2002', creators: ['Mark Millar', 'Jay Faerber', 'David Michelinie'], role: 'Written by Mark Millar, Jay Faerber & David Michelinie' },
    ga:       { year: '1998–2002', creators: ['Ty Templeton', 'Scott Peterson', 'Paul Dini'], role: 'Written by Ty Templeton & Scott Peterson' },
    bb:       { year: '1999–2001', creators: ['Hilary J. Bader', 'Craig Rousseau', 'Bruce Timm'], role: 'Written by Hilary J. Bader · Art by Craig Rousseau' },
    jokerc:   { year: '2001', creators: ['Hilary J. Bader', 'Paul Dini', 'Craig Rousseau'], role: 'Adapted by Hilary J. Bader from Paul Dini’s screenplay' }
  };

  /* Exact episode / arc credits for all 60 canonical Story Arcs (verified DCAU credits) */
  const ARC_CREDITS = {
    'arc-first':        { year: '1991', writer: 'Bruce Timm & Eric Radomski', director: 'Bruce Timm & Eric Radomski', creators: ['Bruce Timm', 'Eric Radomski'] },
    'arc-twoface':      { year: '1992', writer: 'Randy Rogel (Story: Alan Burnett)', director: 'Kevin Altieri', creators: ['Alan Burnett', 'Kevin Altieri'] },
    'arc-heart':        { year: '1992', writer: 'Paul Dini', director: 'Bruce Timm', creators: ['Paul Dini', 'Bruce Timm'], award: 'Primetime Emmy Winner' },
    'arc-clay':         { year: '1992', writer: 'Marv Wolfman & Michael Reaves', director: 'Dick Sebast & Kevin Altieri', creators: ['Kevin Altieri'] },
    'arc-jokerfavor':   { year: '1992', writer: 'Paul Dini', director: 'Boyd Kirkland', creators: ['Paul Dini', 'Boyd Kirkland'] },
    'arc-phantasm':     { year: '1993', writer: 'Alan Burnett, Paul Dini, Martin Pasko & Michael Reaves', director: 'Eric Radomski & Bruce Timm', creators: ['Paul Dini', 'Alan Burnett', 'Bruce Timm', 'Eric Radomski'], award: 'Theatrical Feature' },
    'arc-robin':        { year: '1993', writer: 'Randy Rogel', director: 'Dick Sebast', creators: ['Alan Burnett'], award: 'Primetime Emmy Winner' },
    'arc-mudslide':     { year: '1993', writer: 'Steve Perry (Story: Alan Burnett)', director: 'Eric Radomski', creators: ['Alan Burnett', 'Eric Radomski'] },
    'arc-harleyivy':    { year: '1993', writer: 'Paul Dini', director: 'Boyd Kirkland', creators: ['Paul Dini', 'Boyd Kirkland'] },
    'arc-batgirl':      { year: '1993', writer: 'Brynn Stephens', director: 'Frank Paur', creators: ['Alan Burnett'] },
    'arc-demon':        { year: '1993', writer: 'Dennis O’Neil', director: 'Kevin Altieri', creators: ['Kevin Altieri'] },
    'arc-secondchance': { year: '1994', writer: 'Gerry Conway (Story: Paul Dini & Michael Reaves)', director: 'Boyd Kirkland', creators: ['Paul Dini', 'Boyd Kirkland'] },
    'arc-deepfreeze':   { year: '1994', writer: 'Paul Dini (Story: Paul Dini & Bruce Timm)', director: 'Kevin Altieri', creators: ['Paul Dini', 'Bruce Timm', 'Kevin Altieri'] },
    'arc-ba-madlove':   { year: '1994', writer: 'Paul Dini', director: 'Bruce Timm (Art)', creators: ['Paul Dini', 'Bruce Timm'], award: 'Eisner Award Winner' },
    'arc-bra-lost':     { year: '1998', writer: 'Hilary J. Bader', director: 'Bo Hampton (Art)', creators: ['Hilary J. Bader'] },

    'arc-subzero':      { year: '1998', writer: 'Boyd Kirkland & Randy Rogel', director: 'Boyd Kirkland', creators: ['Boyd Kirkland', 'Bruce Timm'], award: 'Annie Award Winner' },
    'arc-coldcomfort':  { year: '1997', writer: 'Hilary J. Bader', director: 'Dan Riba', creators: ['Hilary J. Bader', 'Dan Riba'] },
    'arc-growingpains': { year: '1998', writer: 'Robert Goodman (Story: Paul Dini & Robert Goodman)', director: 'Atsuko Tanaka', creators: ['Paul Dini'] },
    'arc-overtheedge':  { year: '1998', writer: 'Paul Dini', director: 'Yuichiro Yano', creators: ['Paul Dini', 'Bruce Timm'] },
    'arc-oldwounds':    { year: '1998', writer: 'Rich Fogel', director: 'Curt Geda', creators: ['Curt Geda'] },
    'arc-madlove-ep':   { year: '1999', writer: 'Paul Dini (Story: Paul Dini & Bruce Timm)', director: 'Butch Lukic', creators: ['Paul Dini', 'Bruce Timm'] },
    'arc-judgment':     { year: '1999', writer: 'Rich Fogel & Alan Burnett', director: 'Curt Geda', creators: ['Alan Burnett', 'Curt Geda'] },
    'arc-bra-subzero':  { year: '1998', writer: 'Kelley Puckett', director: 'Joe Staton (Art)', creators: ['Kelley Puckett'] },
    'arc-ga-lam':       { year: '2001', writer: 'Judd Winick', director: 'Joe Chiodo (Art)', creators: ['Paul Dini'] },

    'arc-krypton':      { year: '1996', writer: 'Alan Burnett & Paul Dini', director: 'Dan Riba, Scott Jeralds, Curt Geda & Bruce Timm', creators: ['Alan Burnett', 'Paul Dini', 'Bruce Timm', 'Dan Riba'] },
    'arc-stolen':       { year: '1996', writer: 'Rich Fogel', director: 'Curt Geda', creators: ['Curt Geda'] },
    'arc-tools':        { year: '1997', writer: 'Mark Evanier', director: 'Curt Geda', creators: ['Curt Geda'] },
    'arc-ghost':        { year: '1997', writer: 'Rich Fogel', director: 'Hiroyuki Aoyama', creators: ['Alan Burnett', 'Bruce Timm'] },
    'arc-wf':           { year: '1997', writer: 'Alan Burnett, Paul Dini & Rich Fogel', director: 'Toshihiko Masuda', creators: ['Alan Burnett', 'Paul Dini', 'Bruce Timm'] },
    'arc-apokolips':    { year: '1998', writer: 'Rich Fogel & Bruce Timm', director: 'Dan Riba', creators: ['Bruce Timm', 'Dan Riba'] },
    'arc-knighttime':   { year: '1998', writer: 'Robert Goodman', director: 'Curt Geda', creators: ['Curt Geda'] },
    'arc-demonreborn':  { year: '1999', writer: 'Rich Fogel', director: 'Dan Riba', creators: ['Dan Riba'] },
    'arc-legacy':       { year: '2000', writer: 'Rich Fogel & Paul Dini', director: 'Curt Geda & Dan Riba', creators: ['Paul Dini', 'Curt Geda', 'Dan Riba'] },

    'arc-origins':      { year: '2001', writer: 'Rich Fogel', director: 'Dan Riba & Butch Lukic', creators: ['Bruce Timm', 'Dan Riba'] },
    'arc-injustice':    { year: '2002', writer: 'Stan Berkowitz', director: 'Butch Lukic', creators: ['Bruce Timm'] },
    'arc-twilight':     { year: '2003', writer: 'Rich Fogel & Bruce Timm', director: 'Dan Riba & Butch Lukic', creators: ['Bruce Timm', 'Dan Riba'] },
    'arc-betterworld':  { year: '2003', writer: 'Stan Berkowitz', director: 'Dan Riba', creators: ['Dan Riba', 'Dwayne McDuffie'] },
    'arc-terror':       { year: '2003', writer: 'Dwayne McDuffie', director: 'Butch Lukic', creators: ['Dwayne McDuffie'] },
    'arc-wildcards':    { year: '2003', writer: 'Stan Berkowitz & Dwayne McDuffie', director: 'Butch Lukic', creators: ['Dwayne McDuffie'] },
    'arc-starcrossed':  { year: '2004', writer: 'Rich Fogel, John Ridley & Dwayne McDuffie', director: 'Butch Lukic & Dan Riba', creators: ['Dwayne McDuffie', 'Dan Riba', 'Bruce Timm'] },

    'arc-init':         { year: '2004', writer: 'Stan Berkowitz', director: 'Joaquim Dos Santos', creators: ['Dwayne McDuffie', 'Joaquim Dos Santos'] },
    'arc-symmetry':     { year: '2004', writer: 'Robert Goodman (Story: Stan Berkowitz)', director: 'Dan Riba', creators: ['Dan Riba', 'Dwayne McDuffie'] },
    'arc-darkheart':    { year: '2004', writer: 'Warren Ellis', director: 'Dan Riba', creators: ['Dan Riba', 'Dwayne McDuffie'] },
    'arc-wakethedead':  { year: '2004', writer: 'Dwayne McDuffie', director: 'Joaquim Dos Santos', creators: ['Dwayne McDuffie', 'Joaquim Dos Santos'] },
    'arc-oncefuture':   { year: '2005', writer: 'Dwayne McDuffie', director: 'Joaquim Dos Santos', creators: ['Dwayne McDuffie', 'Joaquim Dos Santos'] },
    'arc-doomsday':     { year: '2005', writer: 'Robert Goodman', director: 'Dan Riba', creators: ['Dan Riba', 'Dwayne McDuffie'] },
    'arc-taskforcex':   { year: '2005', writer: 'Darwyn Cooke', director: 'Joaquim Dos Santos', creators: ['Darwyn Cooke', 'Joaquim Dos Santos'] },
    'arc-huntersmoon':  { year: '2005', writer: 'Dwayne McDuffie', director: 'Dan Riba', creators: ['Dwayne McDuffie', 'Dan Riba'] },
    'arc-question':     { year: '2005', writer: 'Dwayne McDuffie', director: 'Dan Riba', creators: ['Dwayne McDuffie', 'Dan Riba'] },
    'arc-flashpoint':   { year: '2005', writer: 'Dwayne McDuffie', director: 'Joaquim Dos Santos & Dan Riba', creators: ['Dwayne McDuffie', 'Joaquim Dos Santos', 'Dan Riba'] },
    'arc-divided':      { year: '2005', writer: 'Dwayne McDuffie', director: 'Joaquim Dos Santos', creators: ['Dwayne McDuffie', 'Joaquim Dos Santos', 'Bruce Timm'] },
    'arc-ancient':      { year: '2006', writer: 'Matt Wayne (Story: Matt Wayne & Dwayne McDuffie)', director: 'Joaquim Dos Santos', creators: ['Dwayne McDuffie', 'Joaquim Dos Santos'] },
    'arc-destroyer':    { year: '2006', writer: 'Matt Wayne & Dwayne McDuffie', director: 'Dan Riba & Joaquim Dos Santos', creators: ['Dwayne McDuffie', 'Dan Riba', 'Joaquim Dos Santos'] },

    'arc-rebirth':      { year: '1999', writer: 'Alan Burnett & Paul Dini', director: 'Curt Geda', creators: ['Alan Burnett', 'Paul Dini', 'Curt Geda', 'Bruce Timm'] },
    'arc-meltdown':     { year: '1999', writer: 'Hilary J. Bader & Alan Burnett', director: 'Curt Geda', creators: ['Hilary J. Bader', 'Alan Burnett', 'Curt Geda'] },
    'arc-outofpast':    { year: '2000', writer: 'Paul Dini', director: 'James Tucker', creators: ['Paul Dini'] },
    'arc-thecall':      { year: '2000', writer: 'Paul Dini, Alan Burnett, Rich Fogel & Hilary J. Bader', director: 'Butch Lukic', creators: ['Paul Dini', 'Alan Burnett', 'Hilary J. Bader'] },
    'arc-rotj':         { year: '2000', writer: 'Paul Dini', director: 'Curt Geda', creators: ['Paul Dini', 'Curt Geda', 'Bruce Timm'], award: 'Uncut Feature Classic' },
    'arc-rotj-comic':   { year: '2001', writer: 'Hilary J. Bader (from Paul Dini)', director: 'Craig Rousseau (Art)', creators: ['Hilary J. Bader', 'Paul Dini'] },
    'arc-epilogue':     { year: '2005', writer: 'Dwayne McDuffie & Bruce Timm', director: 'Dan Riba', creators: ['Dwayne McDuffie', 'Bruce Timm', 'Dan Riba'], award: 'DCAU Grand Finale' }
  };

  /* 6 Legendary DCAU Architects tracked in Stats & Pace */
  const ARCHITECTS = [
    { name: 'Paul Dini',        role: 'Writer / Producer · BTAS, STAS, Batman Beyond', color: '#ef6356' },
    { name: 'Bruce Timm',       role: 'Co-Creator / Executive Producer · Full DCAU',    color: '#f0be5b' },
    { name: 'Dwayne McDuffie',  role: 'Head Writer / Producer · Justice League & JLU',  color: '#72c5f0' },
    { name: 'Alan Burnett',     role: 'Story Editor / Producer · BTAS, STAS, Beyond',   color: '#eab95e' },
    { name: 'Dan Riba',         role: 'Director · BTAS, STAS, JL, JLU, Epilogue',       color: '#8b80ff' },
    { name: 'Hilary J. Bader',  role: 'Writer · TNBA, Batman Beyond & Comics',          color: '#f25d8e' }
  ];

  const Credits = {
    GROUP_CREDITS,
    ARC_CREDITS,
    ARCHITECTS,

    forItem(item) {
      if (!item) return null;
      const arcInfo = DCAU.ITEM_ARC_MAP ? DCAU.ITEM_ARC_MAP.get(item.id) : null;
      const arcCred = arcInfo ? ARC_CREDITS[arcInfo.arcId] : null;
      const grpCred = GROUP_CREDITS[item.groupId] || null;
      if (arcCred) {
        return {
          year: arcCred.year,
          writer: arcCred.writer,
          director: arcCred.director,
          creators: arcCred.creators,
          award: arcCred.award || null,
          summary: `${arcCred.year} · Written by ${arcCred.writer} · Directed by ${arcCred.director}`
        };
      }
      if (grpCred) {
        return {
          year: grpCred.year,
          writer: null,
          director: null,
          creators: grpCred.creators,
          award: null,
          summary: `${grpCred.year} · ${grpCred.role}`
        };
      }
      return null;
    },

    architectStats(name) {
      const { Store, ARC_NODES } = DCAU;
      if (!ARC_NODES) return { done: 0, total: 0, arcs: 0 };
      const itemSet = new Set();
      let arcs = 0;
      for (const [arcId, cred] of Object.entries(ARC_CREDITS)) {
        if (cred.creators && cred.creators.includes(name) && ARC_NODES[arcId]) {
          arcs++;
          for (const iid of ARC_NODES[arcId].items) itemSet.add(iid);
        }
      }
      let done = 0;
      for (const iid of itemSet) if (Store.done.has(iid)) done++;
      return { done, total: itemSet.size, arcs };
    }
  };

  DCAU.Credits = Credits;
})(window);
