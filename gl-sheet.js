/* AUTO-GENERATED from index.html by scripts/gen-gl-sheet.cjs — do not edit by hand. */
const GL_SHEET = (function () {
  const W = 1080, H = 1920;
  const BG = '#0e1014', CARD = '#14161b', LINE = 'rgba(255,255,255,0.10)';
  const TXT = '#f0f0f0', MUT = '#8a8d94', ACC = '#00e668', AMB = '#ffcf7a', FOOT = '#6f727a';
  const SANS = "'Barlow', sans-serif", COND = "'Barlow Condensed', sans-serif";
  // Same detection as the parlay slip: only iOS routes Save through the share
  // sheet, because its sheet is the only path to Photos.
  const IOS = (function () {
    const ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1);
  })();

  // ASK FOR THE FONTS. document.fonts.ready only waits for loads ALREADY PENDING;
  // it does not start any. And a webfont is only fetched when RENDERED DOM TEXT
  // uses it — ctx.font does not trigger a fetch. So on a page whose own type is
  // system-ui (every free page: -apple-system, BlinkMacSystemFont, ...), Barlow is
  // referenced by nothing the browser paints, ready resolves instantly, and the
  // canvas quietly draws in the default sans.
  //
  // Which is not a cosmetic difference: the fallback is not CONDENSED. Every width
  // this file measures — clip(), the 104px verdict on the Climb card — is computed
  // against a face ~35% wider than the one the layout was designed for, so text
  // overruns the canvas and gets clipped at 1080. Reported as "on smaller phones
  // the CHAMPION line is too wide and goes off the page"; it was every phone that
  // hadn't loaded Barlow for some other reason, and the size of the phone was a
  // coincidence of which ones had it cached.
  //
  // load() both starts the fetch and resolves when it's usable. Failures are
  // swallowed: a sheet in the fallback face is worse than one in Barlow but far
  // better than no sheet, and drawClimb now fits its headline either way.
  const fontsReady = async () => {
    if (!document.fonts) return;
    // load() is the part that's new. Guarded separately from ready() so a browser
    // with FontFaceSet but no load() still gets the old behaviour rather than
    // silently skipping the wait it used to do.
    if (document.fonts.load) {
      try {
        // Pass a sample string WITH accented letters. load() with no text defaults
        // to a space, which only fetches Google's base "latin" file; letters like
        // ę/Ę/ł/ń live in the separate "latin-ext" file (unicode-range), which was
        // never fetched, so the canvas drew them in the fallback face (deformed
        // "Rębecki" on iOS). Sampling both subsets makes the browser load both.
        const SAMPLE = 'Aa ĘęĄąŁłŃńŚśŹźŻżĆćÓóÁáÉéÍíÚúÑñÇçŠšŽžČčŘřĚěŮůÖöÜüß';
        await Promise.all([
          document.fonts.load('800 104px "Barlow Condensed"', SAMPLE),
          document.fonts.load('700 24px "Barlow Condensed"', SAMPLE),
          document.fonts.load('600 24px "Barlow Condensed"', SAMPLE),
          document.fonts.load('400 27px "Barlow"', SAMPLE),
          document.fonts.load('500 26px "Barlow"', SAMPLE),
          document.fonts.load('600 26px "Barlow"', SAMPLE),
        ]);
      } catch (e) { /* offline, blocked, or no such family — draw in the fallback */ }
    }
    try { await document.fonts.ready; } catch (e) {}
  };
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function wrap(ctx, text, maxW) {
    const words = String(text || '').split(/\s+/).filter(Boolean), out = [];
    let line = '';
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
    }
    if (line) out.push(line);
    return out;
  }
  function clip(ctx, text, maxW) {
    let s = String(text || '');
    if (ctx.measureText(s).width <= maxW) return s;
    while (s.length > 1 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
    return s + '…';
  }
  const loadOne = (src) => new Promise((res) => {
    if (!src) return res(null);
    const im = new Image();
    im.onload = () => res(im); im.onerror = () => res(null);
    im.src = src;
  });
  // photos/thumb/*.png are 110x80 — drawing one into a 220px disc upscaled it
  // ~2.8x and it showed. photos/*.jpg are 350x254, enough for the disc at 2x
  // device pixel ratio. Fall back to the thumb only if the full-res is missing.
  async function loadImg(slug) {
    if (!slug) return null;
    return (await loadOne('./photos/' + slug + '.jpg')) || (await loadOne('./photos/thumb/' + slug + '.png'));
  }
  // The GL fist mark, loaded once and reused across every share sheet's wordmark.
  let _brandLogoP;
  function loadBrandLogo() { return (_brandLogoP = _brandLogoP || loadOne('gl-logo.png?v=8')); }

  function meta(name) {
    const f = (typeof FIGHTERS !== 'undefined') ? FIGHTERS.find(x => x && x.name === name) : null;
    const s = (typeof FIGHTER_STATS !== 'undefined' && FIGHTER_STATS[name]) || {};
    return {
      name: name,
      record: (f && f.record) || '—',
      rank: (f && f.rank) || 'NR',
      division: (f && f.division) || '',
      initials: (f && f.initials) || (name || '').split(/\s+/).map(p => p[0]).join('').slice(0, 3).toUpperCase(),
      ht: s.ht || null, reach: s.reach || null, stance: s.stance || null, dob: s.dob || null,
      slug: (typeof nameToSlug === 'function') ? nameToSlug(name) : null
    };
  }
  // Neutral pair — fallback default only, used inside versusBlock/tapeRow/styleBar
  // when a caller omits colA/colB entirely. Every real caller (drawMatchup,
  // sgHead, drawSim) now passes explicit colours via champColors(), so this
  // should not be reachable in practice; kept as a safety net, not a design.
  const NEU_A = '#8ab4ff', NEU_B = '#ffcf7a';
  // Colour key for the matchup/striking/grappling share sheets: a defending
  // champion is always gold, the man across the cage green — the belt is the
  // fact worth signalling on a share graphic, not who the market favours.
  // With no champion in the fight, the same two colours still apply, in
  // whichever order; blue was dropped because it only ever appeared when
  // there was no market price yet, which made "why is this fighter blue"
  // a question no reader could answer.
  function champColors(rankA, rankB) {
    const isChamp = (r) => r && String(r).replace(/^#/, '') === 'C';
    const champA = isChamp(rankA), champB = isChamp(rankB);
    if (champA && !champB) return [AMB, ACC];
    if (champB && !champA) return [ACC, AMB];
    return [ACC, AMB];   // neither (or, in a title unification, both) champion
  }
  function hexA(hex, alpha) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + alpha + ')';
  }
  const fmtPrice = (p) => (p > 0 ? '+' : '') + p;

  // data/odds.json once, shared. Resolves null on any failure — the odds row is
  // optional and a missing moneyline must never block the sheet.
  let oddsPromise = null;
  function oddsJson() {
    if (!oddsPromise) oddsPromise = fetch('./data/odds.json').then((r) => r.ok ? r.json() : null).catch(() => null);
    return oddsPromise;
  }
  // American odds <-> implied probability. Averaging prices directly is wrong:
  // -300 and +300 are not symmetric, so the mean of the two prices is nonsense.
  // Average in probability space, then convert back.
  const toProb = (p) => (p > 0 ? 100 / (p + 100) : -p / (-p + 100));
  const toAmerican = (q) => (q >= 0.5 ? -Math.round((100 * q) / (1 - q)) : Math.round((100 * (1 - q)) / q));

  // One consensus moneyline, averaged across every book that prices the fight,
  // rather than quoting a single sportsbook. Uses the odds page's own name matcher.
  async function oddsFor(nameA, nameB) {
    const data = await oddsJson();
    if (!Array.isArray(data)) return null;
    const like = window.namesLikelyMatch || ((x, y) => x === y);
    const ev = data.find((e) => e && e.home_team && e.away_team &&
      ((like(e.home_team, nameA) && like(e.away_team, nameB)) ||
       (like(e.home_team, nameB) && like(e.away_team, nameA))));
    if (!ev || !Array.isArray(ev.bookmakers)) return null;
    const qa = [], qb = [];
    ev.bookmakers.forEach((bk) => {
      const mkt = (bk.markets || []).find((m) => m.key === 'h2h');
      if (!mkt || !Array.isArray(mkt.outcomes)) return;
      const pa = (mkt.outcomes.find((o) => like(o.name, nameA)) || {}).price;
      const pb = (mkt.outcomes.find((o) => like(o.name, nameB)) || {}).price;
      if (pa == null || pb == null) return;
      qa.push(toProb(pa)); qb.push(toProb(pb));
    });
    if (!qa.length) return null;
    const mean = (xs) => xs.reduce((t, v) => t + v, 0) / xs.length;
    const ma = mean(qa), mb = mean(qb);
    return {
      a: toAmerican(ma), b: toAmerican(mb),
      books: qa.length,
      favA: ma > mb, favB: mb > ma,   // favourite = higher implied probability
    };
  }

  // Last five, most recent first. The fastest-reading thing on a fight graphic.
  function recentForm(name) {
    const FH = (typeof FIGHT_HISTORY !== 'undefined' && FIGHT_HISTORY[name]) || [];
    return FH.filter((f) => f && f.result && f.result !== '–' && f.method !== 'Upcoming')
      .slice(0, 5).map((f) => f.result).reverse();   // oldest -> newest, reads left to right
  }
  const FORM_COL = { W: '#00e668', L: '#ff6a5e', D: '#8a8d94', NC: '#8a8d94' };
  function formChips(ctx, cx, y, form) {
    if (!form.length) return;
    const w = 34, h = 26, gap = 7;
    const total = form.length * w + (form.length - 1) * gap;
    let x = cx - total / 2;
    form.forEach((r) => {
      roundRect(ctx, x, y, w, h, 5);
      ctx.fillStyle = hexA(FORM_COL[r] || '#8a8d94', 0.16); ctx.fill();
      ctx.strokeStyle = hexA(FORM_COL[r] || '#8a8d94', 0.5); ctx.lineWidth = 1; ctx.stroke();
      ctx.font = '700 19px ' + SANS; ctx.fillStyle = FORM_COL[r] || '#8a8d94';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(r, x + w / 2, y + h / 2 + 1);
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      x += w + gap;
    });
  }
  // FIGHTERS.rank already carries its own '#' ("#4"), and champions are stored as
  // "C" / "#C" / "#IC". Prefixing another '#' produced Max Holloway's "##4".
  function rankTag(rank) {
    if (!rank || rank === 'NR') return '';
    const t = String(rank).replace(/^#/, '');
    if (t === 'C') return '  ·  Champion';
    if (t === 'IC') return '  ·  Interim champ';
    return '  ·  #' + t;
  }
  function ageOf(dob) {
    if (!dob) return null;
    const d = new Date(dob); if (isNaN(d.getTime())) return null;
    const t = new Date(); let a = t.getFullYear() - d.getFullYear();
    const m = t.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && t.getDate() < d.getDate())) a--;
    return a >= 0 && a < 90 ? a : null;
  }

  // A circular headshot, or the fighter's initials on a disc when we have no photo.
  function avatar(ctx, img, cx, cy, r, initials, ring) {
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.closePath();
    ctx.fillStyle = '#1b1e25'; ctx.fill();
    if (img) {
      ctx.clip();
      // cover-fit: fill the disc, crop the overflow, never squash the face
      const s = Math.max((r * 2) / img.width, (r * 2) / img.height);
      const dw = img.width * s, dh = img.height * s;
      ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
    } else {
      ctx.fillStyle = MUT; ctx.font = '700 30px ' + COND;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(initials || '?', cx, cy + 2);
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = ring; ctx.lineWidth = 3; ctx.stroke();
  }

  function brand(ctx, y, kicker, logo) {
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    let tx = 64;
    if (logo && logo.width) {
      const bh = 52, bw = logo.width * (bh / logo.height);
      ctx.drawImage(logo, 64, y - 40, bw, bh);   // vertically centered on the wordmark
      tx = 64 + bw + 16;
    }
    ctx.font = '800 34px ' + COND;
    ctx.fillStyle = TXT; ctx.fillText('GILLY', tx, y);
    const w = ctx.measureText('GILLY').width;
    ctx.fillStyle = ACC; ctx.fillText('LAB', tx + w, y);
    if (kicker) {
      ctx.textAlign = 'right'; ctx.font = '700 22px ' + COND;
      ctx.fillStyle = MUT; ctx.fillText(String(kicker).toUpperCase(), W - 64, y);
      ctx.textAlign = 'left';
    }
  }
  // The matchup sheet is a 1080x1920 story; the sim sheet carries far less and is
  // a 1080x1080 square. Height is per-sheet, so the footer takes it as an argument.
  function footer(ctx, h) {
    ctx.textAlign = 'center'; ctx.font = '400 24px ' + SANS; ctx.fillStyle = FOOT;
    ctx.fillText('gillylab.com · not betting advice', W / 2, h - 40);
    ctx.textAlign = 'left';
  }
  // Header + both fighters, shared by the two sheets. Returns the y to carry on from.
  function versusBlock(ctx, a, b, imgA, imgB, y, radius, colA, colB, showForm) {
    const cxA = 280, cxB = W - 280, R = radius || 46;
    colA = colA || NEU_A; colB = colB || NEU_B;
    // Ring is always the brand green for both fighters — colA/colB (champion
    // gold vs. green, or leader vs. trailer) still drive the stat highlights
    // and style bar further down the sheet, just not this ring.
    avatar(ctx, imgA, cxA, y + R, R, a.initials, ACC);
    avatar(ctx, imgB, cxB, y + R, R, b.initials, ACC);
    ctx.textAlign = 'center'; ctx.font = '800 60px ' + COND; ctx.fillStyle = MUT;
    ctx.fillText('VS', W / 2, y + R + 20);

    let ny = y + 2 * R + 56;
    ctx.fillStyle = TXT;
    // Shrink both names in lockstep until the longest fits, so "Christian Leroy
    // Duncan" is not clipped to "Christian Leroy Dunc…". Clip only as a last resort.
    const nmA = a.name.toUpperCase(), nmB = b.name.toUpperCase();
    const nameMaxW = 460;
    let nameSize = 46;
    const nameFits = (s) => { ctx.font = '700 ' + s + 'px ' + COND; return ctx.measureText(nmA).width <= nameMaxW && ctx.measureText(nmB).width <= nameMaxW; };
    while (nameSize > 30 && !nameFits(nameSize)) nameSize -= 2;
    ctx.font = '700 ' + nameSize + 'px ' + COND;
    ctx.fillText(clip(ctx, nmA, nameMaxW), cxA, ny);
    ctx.fillText(clip(ctx, nmB, nameMaxW), cxB, ny);
    ny += 40;
    ctx.font = '400 28px ' + SANS; ctx.fillStyle = MUT;
    ctx.fillText(a.record + rankTag(a.rank), cxA, ny);
    ctx.fillText(b.record + rankTag(b.rank), cxB, ny);
    ctx.textAlign = 'left';
    if (!showForm) return ny + 46;
    const fa = recentForm(a.name), fb = recentForm(b.name);
    if (!fa.length && !fb.length) return ny + 46;
    formChips(ctx, cxA, ny + 18, fa);
    formChips(ctx, cxB, ny + 18, fb);
    return ny + 76;
  }

  // "5'10"  HEIGHT  6'1"" — value, centred label, value.
  function tapeRow(ctx, label, va, vb, y, hiA, hiB, colA, colB) {
    // Fighter values are always plain white, one weight — no per-fighter
    // highlight color on Tale of the Tape.
    ctx.textAlign = 'left'; ctx.font = '700 42px ' + COND;
    ctx.fillStyle = TXT; ctx.fillText(va == null ? '—' : String(va), 64, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = TXT; ctx.fillText(vb == null ? '—' : String(vb), W - 64, y);
    ctx.textAlign = 'center'; ctx.font = '600 24px ' + SANS; ctx.fillStyle = MUT;
    ctx.fillText(String(label).toUpperCase(), W / 2, y - 4);
    ctx.textAlign = 'left';
  }
  // Striker ↔ grappler spectrum. lean is 0..100, 100 = pure striker.
  // Two coloured dots on a bar say nothing about who is who — the colour key is
  // 400px further up the sheet. Label each dot with the fighter's surname in his
  // own colour. Similar styles put the dots as little as 19px apart (leans 52 vs
  // 50), so when the labels would overlap they stack instead of colliding.
  function styleBar(ctx, y, leanA, leanB, colA, colB, nameA, nameB) {
    const x = 64, w = W - 128, h = 18;
    colA = colA || NEU_A; colB = colB || NEU_B;
    const surname = (n) => {
      const t = String(n || '').trim().split(/\s+/).filter(Boolean);
      let i = t.length - 1;
      while (i > 0 && /^(jr|sr|ii|iii|iv)\.?$/i.test(t[i])) i--;   // 'Rountree Jr.' -> ROUNTREE
      return (t[i] || String(n || '')).toUpperCase();
    };
    const px = (lean) => (lean == null ? null : x + w * (lean / 100));
    const pa = px(leanA), pb = px(leanB);

    ctx.font = '700 24px ' + COND;
    const la = surname(nameA), lb = surname(nameB);
    const wa = ctx.measureText(la).width, wb = ctx.measureText(lb).width;
    // stack only when the two labels would actually touch
    const collide = pa != null && pb != null && Math.abs(pa - pb) < (wa + wb) / 2 + 16;
    const label = (p, txt, col, dy) => {
      if (p == null) return;
      const half = ctx.measureText(txt).width / 2;
      const cx = Math.min(Math.max(p, x + half), x + w - half);   // never run off the bar
      ctx.textAlign = 'center'; ctx.fillStyle = col;
      ctx.fillText(txt, cx, y + dy);
      ctx.textAlign = 'left';
    };
    label(pa, la, colA, collide ? -58 : -24);
    label(pb, lb, colB, -24);

    roundRect(ctx, x, y, w, h, h / 2); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
    const dot = (p, col) => {
      if (p == null) return;
      ctx.beginPath(); ctx.arc(p, y + h / 2, 17, 0, Math.PI * 2);
      ctx.fillStyle = col; ctx.fill();
      ctx.strokeStyle = BG; ctx.lineWidth = 4; ctx.stroke();
    };
    dot(pa, colA); dot(pb, colB);
    ctx.font = '600 23px ' + SANS; ctx.fillStyle = MUT;
    ctx.textAlign = 'left'; ctx.fillText('GRAPPLER', x, y + 54);
    ctx.textAlign = 'right'; ctx.fillText('STRIKER', x + w, y + 54);
    ctx.textAlign = 'left';
  }

  // A tinted block of wrapped prose, keyed to one fighter's colour.
  function pathBlock(ctx, name, text, colour, y, maxLines) {
    const x = 64, w = W - 128;
    ctx.font = '400 28px ' + SANS;
    const cap = maxLines || 5;
    const all = wrap(ctx, text, w - 48);
    const lines = all.slice(0, cap);
    // Dropping the overflow words silently would end the sentence mid-thought on
    // an image meant for sharing. Mark the cut.
    if (all.length > cap) lines[cap - 1] = clip(ctx, lines[cap - 1] + ' …', w - 48);
    const h = 58 + lines.length * 37;
    roundRect(ctx, x, y, w, h, 12);
    ctx.fillStyle = hexA(colour, 0.07); ctx.fill();
    ctx.strokeStyle = hexA(colour, 0.24);
    ctx.lineWidth = 1; ctx.stroke();
    ctx.font = '700 30px ' + COND; ctx.fillStyle = colour;
    ctx.fillText(String(name).toUpperCase(), x + 24, y + 40);
    ctx.font = '400 28px ' + SANS; ctx.fillStyle = TXT;
    lines.forEach((ln, i) => ctx.fillText(ln, x + 24, y + 76 + i * 37));
    return y + h + 14;
  }
  function sectionTitle(ctx, t, y) {
    // hairline above the label groups the block visually — at 1080px wide the old
    // bare 24px label read as a stray word rather than a heading.
    ctx.strokeStyle = LINE; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(64, y - 40.5); ctx.lineTo(W - 64, y - 40.5); ctx.stroke();
    ctx.font = '700 29px ' + SANS; ctx.fillStyle = TXT;
    ctx.fillText(String(t).toUpperCase(), 64, y);
    return y + 30;
  }
  // Career-stat comparison. `higher` says which direction wins the line — strikes
  // absorbed per minute is won by the SMALLER number, so it can't just be a >.
  const H2H_ROWS = [
    ['Sig. strikes / min', 'slpm', true],
    ['Striking accuracy', 'strAcc', true],
    ['Sig. strikes absorbed / min', 'sapm', false],
    ['Striking defense', 'strDef', true],
    ['Takedowns / 15 min', 'tdLanded', true],
    ['Takedown accuracy', 'tdAcc', true],
    ['Takedown defense', 'tdDef', true],
    ['Sub. attempts / 15 min', 'subAvg', true],
  ];
  const statNum = (v) => { if (v == null) return null; const m = /-?[\d.]+/.exec(String(v)); return m ? parseFloat(m[0]) : null; };
  const statTxt = (v) => (v == null ? '—' : String(v));
  function h2hTable(ctx, sa, sb, y, sig, colA, colB) {
    sa = sa || {}; sb = sb || {}; sig = sig || {};
    colA = colA || NEU_A; colB = colB || NEU_B;
    H2H_ROWS.forEach((r) => {
      const label = r[0], key = r[1], higher = r[2];
      const na = statNum(sa[key]), nb = statNum(sb[key]);
      // A gap that doesn't clear the EDGE_AXES threshold is noise. Drawing ten
      // equally loud rows buries the three that actually separate these two.
      const real = !!sig[key];
      // Fighter values are always plain white at one weight — no per-fighter
      // highlight color/bold on Head to Head, regardless of which side is ahead.
      ctx.textAlign = 'left'; ctx.font = '700 37px ' + COND;
      ctx.fillStyle = TXT; ctx.fillText(statTxt(sa[key]), 64, y);
      ctx.textAlign = 'right'; ctx.font = '700 37px ' + COND;
      ctx.fillStyle = TXT; ctx.fillText(statTxt(sb[key]), W - 64, y);
      ctx.textAlign = 'center'; ctx.font = '400 24px ' + SANS; ctx.fillStyle = real ? MUT : FOOT;
      ctx.fillText(label, W / 2, y - 3);
      ctx.textAlign = 'left';
      y += 39;
    });
    return y;
  }


  // One fighter's method split. Percentages are of that fighter's own wins, and
  // carry the same 1% floor simMethodRowsHtml uses: a method that never landed in
  // this batch of trials isn't truly impossible.
  function methodCol(ctx, x, w, name, methods, wins, col, y) {
    ctx.textAlign = 'left';
    ctx.font = '700 28px ' + COND; ctx.fillStyle = col;
    ctx.fillText(clip(ctx, String(name).toUpperCase(), w), x, y);
    let yy = y + 34;
    ['KO/TKO', 'Submission', 'Decision'].forEach((k) => {
      let pct = wins > 0 ? Math.round(((methods[k] || 0) / wins) * 100) : 0;
      if (pct === 0 && wins > 0) pct = 1;
      ctx.font = '400 24px ' + SANS; ctx.fillStyle = TXT;
      ctx.textAlign = 'left'; ctx.fillText(k, x, yy + 18);
      ctx.textAlign = 'right'; ctx.font = '700 26px ' + COND; ctx.fillStyle = col;
      ctx.fillText(pct + '%', x + w, yy + 18);
      ctx.textAlign = 'left';
      roundRect(ctx, x, yy + 30, w, 10, 5); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
      roundRect(ctx, x, yy + 30, Math.max(6, w * (pct / 100)), 10, 5); ctx.fillStyle = col; ctx.fill();
      yy += 62;
    });
    return yy;
  }

  // Two shapes from one layout. The default is the full 1080x1920: it is the only
  // one that carries the style spectrum and both paths to victory, which are the
  // analysis the sheet exists to show off.
  //
  // 'portrait' is 1080x1350 (Instagram's 4:5 feed maximum) and physically cannot
  // hold them — style bar + paths cost 626px against ~217px of slack. Rather than
  // truncate the prose and shrink the type back to unreadable, portrait drops
  // those two blocks and keeps photos, form, odds, tape and head-to-head at full
  // size. It is a lighter variant, not a smaller copy.
  async function drawMatchup(nameA, nameB, ctxInfo, fmt) {
    await fontsReady();
    const a = meta(nameA), b = meta(nameB);
    const [imgA, imgB, logo] = await Promise.all([loadImg(a.slug), loadImg(b.slug), loadBrandLogo()]);
    // Same analysis object the Scouting Report renders from.
    const ins = (typeof renderMatchupBreakdown === 'function') ? (renderMatchupBreakdown(null, nameA, nameB, {}) || {}) : {};
    const odds = await oddsFor(nameA, nameB).catch(() => null);
    // Colour is now keyed to champion status, not the market — see champColors().
    // Odds are still read below for the moneyline row itself.
    const [colA, colB] = champColors(a.rank, b.rank);

    const story = fmt !== 'portrait';   // full sheet unless portrait is asked for
    const CH = story ? H : 1350;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = CH;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, CH);

    brand(ctx, 82, (ctxInfo && ctxInfo.event) || 'UFC', logo);
    ctx.font = '400 24px ' + SANS; ctx.fillStyle = MUT;
    // The BOUT's weight class first — a fighter's home division is not what he is
    // fighting at tonight. McGregor is FW on the roster and welterweight at UFC 329.
    // Only fall back to the roster division, expanded ('LW' is jargon off-site).
    const divName = (ctxInfo && ctxInfo.weightClass)
      || (window.simDivisionLabel ? window.simDivisionLabel(a.division) : a.division) || '';
    // Date stays under the wordmark; the weight class moves down to sit under the VS.
    const dateStr = (ctxInfo && ctxInfo.date) || '';
    if (dateStr) ctx.fillText(dateStr, 64, 118);

    let y = versusBlock(ctx, a, b, imgA, imgB, 152, 46, colA, colB, true);
    if (divName) {
      // Centered in the empty gap between the two fighters, just above the first
      // divider (the 'Tale of the tape' hairline sits at y + 5.5).
      ctx.save();
      ctx.textAlign = 'center'; ctx.font = '600 22px ' + SANS; ctx.fillStyle = MUT;
      ctx.fillText(divName.toUpperCase(), W / 2, y - 3);
      ctx.restore();
    }


    y = sectionTitle(ctx, 'Tale of the tape', y + 46);
    y += 44;
    const ageA = ageOf(a.dob), ageB = ageOf(b.dob);
    const inches = (v) => { const m = /([\d.]+)/.exec(String(v || '')); return m ? parseFloat(m[1]) : null; };
    const rA = inches(a.reach), rB = inches(b.reach);
    tapeRow(ctx, 'height', a.ht, b.ht, y, false, false, colA, colB); y += 45;
    tapeRow(ctx, 'reach', a.reach, b.reach, y, rA != null && rB != null && rA > rB, rA != null && rB != null && rB > rA, colA, colB); y += 45;
    tapeRow(ctx, 'age', ageA, ageB, y, false, false, colA, colB); y += 45;
    tapeRow(ctx, 'stance', a.stance, b.stance, y, false, false, colA, colB); y += 45;
    // The moneyline belongs with the other head-to-head facts, not in a section of
    // its own. Smaller than the physical rows: it is context, not a measurement.
    // Plain white for both sides, same as every other row in Tale of the Tape —
    // no gold/green favorite highlight.
    if (odds) {
      ctx.textAlign = 'left'; ctx.font = '700 32px ' + COND;
      ctx.fillStyle = TXT; ctx.fillText(fmtPrice(odds.a), 64, y);
      ctx.textAlign = 'right'; ctx.fillStyle = TXT;
      ctx.fillText(fmtPrice(odds.b), W - 64, y);
      ctx.textAlign = 'center'; ctx.font = '400 20px ' + SANS; ctx.fillStyle = FOOT;
      ctx.fillText('CONSENSUS MONEYLINE · ' + odds.books + (odds.books === 1 ? ' BOOK' : ' BOOKS'), W / 2, y - 3);
      ctx.textAlign = 'left';
      y += 12;
    }
    y += 18;

    // Head-to-head career numbers — plain white for both fighters, one weight,
    // no per-fighter highlight colour regardless of which side is ahead (see
    // h2hTable).
    y = sectionTitle(ctx, 'Head to head', y + 44) + 38;
    y = h2hTable(ctx, ins.statsA, ins.statsB, y, ins.sig, colA, colB);

    if (story) {
      y = sectionTitle(ctx, 'Style', y + 40);
      // Style bar labels/dots are always green for both fighters, not keyed to
      // champion status like the tape/h2h rows above.
      styleBar(ctx, y + 76, ins.leanA, ins.leanB, ACC, ACC, a.name, b.name);
      y += 152;   // two label rows + bar + the GRAPPLER/STRIKER captions   // bar + the GRAPPLER/STRIKER captions beneath it

      y = sectionTitle(ctx, 'Path to victory', y + 42) + 14;
      // Path-to-victory box/name are always green for both fighters too.
      if (ins.pathA) y = pathBlock(ctx, a.name, ins.pathA, ACC, y, 4);
      if (ins.pathB) y = pathBlock(ctx, b.name, ins.pathB, ACC, y, 4);
    }

    footer(ctx, CH);
    return cv;
  }

  async function drawSim(nameA, nameB, result, rounds) {
    await fontsReady();
    const a = meta(nameA), b = meta(nameB);
    const [imgA, imgB, logo] = await Promise.all([loadImg(a.slug), loadImg(b.slug), loadBrandLogo()]);
    const pctA = Math.round((result.winsA / result.n) * 100), pctB = 100 - pctA;

    // Square. The sim sheet carries a fraction of the matchup sheet's content, so
    // a story would be mostly empty space; 1080x1080 also drops straight into a
    // feed or a chat without cropping.
    const CH = 1080;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = CH;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, CH);

    brand(ctx, 72, 'Fight simulator', logo);
    // Sits on the right, directly under the "Fight simulator" kicker.
    ctx.textAlign = 'right'; ctx.font = '400 23px ' + SANS; ctx.fillStyle = MUT;
    ctx.fillText(result.n.toLocaleString() + ' simulations  ·  ' + rounds + ' rounds', W - 64, 104);
    ctx.textAlign = 'left';

    // Both fighters share the same accent green now — name, bars, and
    // percentages alike — rather than only the model's favourite getting colour.
    const colA = ACC, colB = ACC;
    let y = versusBlock(ctx, a, b, imgA, imgB, 150, 46, colA, colB, false);

    // Win probability — the headline number.
    y = sectionTitle(ctx, 'Win probability', y + 46) + 34;
    ctx.font = '800 104px ' + COND;
    ctx.textAlign = 'left'; ctx.fillStyle = colA; ctx.fillText(pctA + '%', 64, y + 76);
    ctx.textAlign = 'right'; ctx.fillStyle = colB; ctx.fillText(pctB + '%', W - 64, y + 76);
    ctx.textAlign = 'left';
    y += 100;
    const bx = 64, bw = W - 128, bh = 22;
    roundRect(ctx, bx, y, bw, bh, bh / 2); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
    // Only the favourite's share gets filled — the bar should read as "56% full",
    // not a solid green stripe with an invisible seam down the middle (which is
    // what filling both sides the same colour produced).
    ctx.save();
    roundRect(ctx, bx, y, bw, bh, bh / 2); ctx.clip();
    if (pctA >= pctB) {
      ctx.fillStyle = colA; ctx.fillRect(bx, y, bw * (pctA / 100), bh);
    } else {
      const fw = bw * (pctB / 100);
      ctx.fillStyle = colB; ctx.fillRect(bx + bw - fw, y, fw, bh);
    }
    ctx.restore();
    y += 74;

    // Method of victory for BOTH fighters, side by side. Each percentage is a share
    // of that fighter's own simulated wins, not of all trials — so each column
    // sums to 100 and the two are read independently.
    y = sectionTitle(ctx, 'How each fighter wins', y + 20) + 24;
    const gap = 44, colW = (W - 128 - gap) / 2;
    const yA = methodCol(ctx, 64, colW, a.name, result.methodsA, result.winsA, colA, y);
    const yB = methodCol(ctx, 64 + colW + gap, colW, b.name, result.methodsB, result.winsB, colB, y);
    y = Math.max(yA, yB);

    footer(ctx, CH);
    return cv;
  }

  // ── PICK'EM CARD (1080 wide, height grows with the card) ─────────────────
  // A clean list of the user's picks — one compact line each: winner + method,
  // with a coloured spine on the left keying confidence (High/Med/Low), explained
  // by the legend up top. Headlined by the player's name; height grows with the
  // number of picks so nothing gets squished.
  const PK_CONF_COL = { High: ACC, Med: AMB, Low: MUT };
  const PK_RED = '#ff5f57';
  function pkMethodLabel(p) {
    if (!p.method) return 'method TBD';
    if (p.method === 'Decision') return 'Decision';
    return p.method + (p.round ? ' · R' + p.round : '');
  }
  function pkPossessive(name) { return name ? (name + (/s$/i.test(name) ? "'" : "'s")) : 'My'; }
  // Confidence colour legend: a short swatch (matching the row spine) + label ×3.
  // The ring around each picked fighter's photo means something different
  // pre-grade vs. post-grade (see pkBoutCard's ringCol): before results,
  // it's the confidence colour (High/Med/Low); once graded, that same ring
  // switches to hit/miss/void instead. This legend used to hard-code the
  // CONFIDENCE key regardless, so a RESULTS card showed a legend for a
  // meaning the ring no longer had -- a viewer had no real way to read a
  // green ring as "correct" vs. what the card told them it meant ("High
  // confidence"), which is a big part of why results didn't read clearly.
  // `graded` picks the matching legend instead.
  function pkLegend(ctx, x, y, graded) {
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const label = graded ? 'RESULT' : 'CONFIDENCE';
    const items = graded ? [['Correct', ACC], ['Wrong', PK_RED], ['Void', MUT]] : [['High', ACC], ['Med', AMB], ['Low', MUT]];
    ctx.font = '700 21px ' + COND; ctx.fillStyle = MUT;
    ctx.fillText(label, x, y);
    let lx = x + ctx.measureText(label).width + 28;
    items.forEach(([lab, c]) => {
      roundRect(ctx, lx, y - 5, 26, 9, 4.5); ctx.fillStyle = c; ctx.fill();
      ctx.font = '600 24px ' + SANS; ctx.fillStyle = TXT;
      ctx.fillText(lab, lx + 36, y + 1);
      lx += 36 + ctx.measureText(lab).width + 34;
    });
    ctx.textBaseline = 'alphabetic';
  }
  function pkInitials(name) {
    return String(name || '').split(/\s+/).map(s => s[0]).join('').slice(0, 2).toUpperCase();
  }
  // Draw a run of coloured text segments left→right; clips the running text to maxX.
  function drawSegs(ctx, segs, x, y, maxX) {
    let cx = x;
    for (const s of segs) {
      ctx.font = s.f; ctx.fillStyle = s.c;
      let t = s.t;
      if (maxX != null && cx + ctx.measureText(t).width > maxX) t = clip(ctx, t, Math.max(0, maxX - cx));
      if (!t) continue;
      ctx.fillText(t, cx, y);
      cx += ctx.measureText(t).width;
      if (maxX != null && cx >= maxX) break;
    }
    return cx;
  }
  // Sum the widths of a run of segments without drawing them, so a caller can
  // centre the whole run (drawSegs itself only ever starts from a fixed x).
  function segsWidth(ctx, segs) {
    let w = 0;
    for (const s of segs) { ctx.font = s.f; w += ctx.measureText(s.t).width; }
    return w;
  }
  function drawSegsCentered(ctx, segs, cx, y, maxX) {
    const tw = segsWidth(ctx, segs);
    drawSegs(ctx, segs, cx - tw / 2, y, maxX);
  }
  // A small badge on the picked fighter's photo — the thing a plain coloured
  // ring can't say on its own: "this one, specifically, is the pick." Before
  // grading it's always a check (green); once graded it flips to green/red to
  // match whether the pick actually won, so the same badge that marked your
  // pick now marks whether it hit. Skipped for a voided (draw/NC) bout, where
  // neither reading applies.
  function pkPickBadge(ctx, cx, cy, r, hit) {
    const br = Math.max(13, r * 0.36), bx = cx + r * 0.64, by = cy + r * 0.64;
    ctx.beginPath(); ctx.arc(bx, by, br + 3, 0, Math.PI * 2); ctx.fillStyle = BG; ctx.fill();   // cut against the bg so it pops off the photo
    ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fillStyle = hit === false ? PK_RED : ACC; ctx.fill();
    ctx.strokeStyle = '#0b0c0f'; ctx.lineWidth = Math.max(2, br * 0.26); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    if (hit === false) {
      const d = br * 0.4;
      ctx.moveTo(bx - d, by - d); ctx.lineTo(bx + d, by + d);
      ctx.moveTo(bx + d, by - d); ctx.lineTo(bx - d, by + d);
    } else {
      ctx.moveTo(bx - br * 0.42, by);
      ctx.lineTo(bx - br * 0.06, by + br * 0.36);
      ctx.lineTo(bx + br * 0.46, by - br * 0.34);
    }
    ctx.stroke();
  }
  // One bout, poster-style and every bout the same size — the reference image
  // doesn't single out the main event visually either, just labels it, so a
  // small "MAIN EVENT" tag is all it gets here. Both fighters get a photo
  // either side of a VS mark; the pick sits on the left with a coloured ring
  // (confidence pre-grade, right/wrong once graded) plus the check/✗ badge.
  // One caption line below the names carries the pick pre-grade, or the
  // actual result once it's in.
  //
  // Drawn into a (x, y, w) cell rather than always the full card width — a
  // full 11-14 fight card in one column runs to 2500-3000px tall, nothing
  // like the reference poster's proportions, so drawPickem tiles bouts two
  // to a row once there's more than a couple. `s` is that cell's width as a
  // fraction of the single-column width every constant below was tuned
  // against (952px) — every size in here scales by it, so a two-column cell
  // is a faithful shrink of the one-column bout, not a separately-tuned
  // layout. Row height scales the same way (see ROW_H below), so every
  // font size here is still a constant relative to its own row — nothing
  // needs measuring before the canvas height is known.
  function pkBoutCard(ctx, p, x, y, w, imgWin, imgLose, graded, s) {
    // Sizes bumped twice now — ~15% then another ~10% — photos, names, and
    // captions kept reading small next to the reference poster, especially
    // in the two-column grid where s already shrinks everything further.
    // Bumping the base constants scales up both the single-column main
    // event (s=1) and every grid cell, since grid cells multiply these same
    // numbers by their own smaller s.
    const R = 53 * s;
    // headY/avY gap tightened now that most rows draw no text up here at all
    // (only MAIN EVENT and, on a graded card, the points badge still use this
    // line) — the old offsets were sized for a header that used to always
    // carry the division/rounds tag.
    const headY = y + 18 * s;
    // Division/rounds (p.label, e.g. "LIGHTWEIGHT · 3 ROUNDS") dropped from
    // this line per feedback — a pick'em card is about who you picked, not
    // the weight class, and it was competing with "MAIN EVENT" for the same
    // small strip of space. MAIN EVENT still shows for the main event.
    const tag = p.isMain ? 'MAIN EVENT' : '';
    if (tag) {
      ctx.textAlign = 'center'; ctx.font = '700 ' + (20 * s).toFixed(1) + 'px ' + SANS; ctx.fillStyle = ACC;
      ctx.fillText(tag, x + w / 2, headY);
    }
    // Points used to print here, at the top-right corner of every tile, with
    // nothing tying the bare number to the fight it belonged to -- across a
    // full two-column grid of bouts that read as a scatter of "+2"s and
    // "-1"s with no anchor, i.e. exactly the "points floating everywhere"
    // complaint. Moved into the result caption line itself (see the `else`
    // branch below, "X def. Y  +2") so each point value sits directly next
    // to the result sentence that explains it, instead of hovering
    // unlabeled above the whole card.

    const cxA = x + w * 0.27, cxB = x + w * 0.73;
    const avY = headY + 15 * s + R;
    const hit = p.voided ? null : (graded ? !!p.winnerHit : true);
    const ringCol = graded ? (p.voided ? MUT : (p.winnerHit ? ACC : PK_RED)) : (PK_CONF_COL[p.confidence] || MUT);
    avatar(ctx, imgWin, cxA, avY, R, pkInitials(p.winner), ringCol);
    avatar(ctx, imgLose, cxB, avY, R, pkInitials(p.loser), LINE);
    if (!p.voided) pkPickBadge(ctx, cxA, avY, R, hit);
    ctx.textAlign = 'center'; ctx.font = '800 ' + (31 * s).toFixed(1) + 'px ' + COND; ctx.fillStyle = MUT;
    ctx.fillText('VS', x + w / 2, avY + 10 * s);

    // Names and the result/method caption line bumped up (fighter names
    // ~20%, the caption line ~25-30%) -- reported as reading too small next
    // to the avatars, especially in the two-column grid where `s` already
    // shrinks everything further. The nameY/lineY gaps grow along with the
    // fonts so the bigger text doesn't crowd the row above or below it.
    const nameY = avY + R + 44 * s;
    const nameMax = w * 0.4;
    ctx.font = '700 ' + (34 * s).toFixed(1) + 'px ' + COND;
    ctx.fillStyle = TXT; ctx.fillText(clip(ctx, (p.winner || '').toUpperCase(), nameMax), cxA, nameY);
    ctx.fillStyle = '#c8ccd2'; ctx.fillText(clip(ctx, (p.loser || '').toUpperCase(), nameMax), cxB, nameY);

    // one caption line: the pick's method pre-grade — centred under the
    // picked fighter specifically (cxA), not the whole bout, since it's a
    // property of that one pick, not of the matchup as a whole. Centring it
    // under both names made it read as unattached to either side. Once
    // graded it becomes the actual result, which genuinely is about both
    // fighters, so that line stays centred on the whole bout.
    const lineY = nameY + 40 * s;
    ctx.textAlign = 'left';   // drawSegs positions from a fixed x, so undo the centring above
    if (!graded) {
      // Confidence is already shown by the ring around the picked fighter's
      // photo, so this line is just the method — no need to repeat "High/Med/
      // Low pick" in text too.
      ctx.textAlign = 'center'; ctx.font = '600 ' + (29 * s).toFixed(1) + 'px ' + SANS; ctx.fillStyle = ringCol;
      ctx.fillText(clip(ctx, pkMethodLabel(p), nameMax), cxA, lineY);
      ctx.textAlign = 'left';
    } else if (p.voided) {
      ctx.textAlign = 'center'; ctx.font = '600 ' + (29 * s).toFixed(1) + 'px ' + SANS; ctx.fillStyle = MUT;
      ctx.fillText('Draw / No Contest', x + w / 2, lineY);
      ctx.textAlign = 'left';
    } else {
      const win = p.actualWinner || p.winner, los = p.actualLoser || p.loser || '';
      const pts = p.points | 0, ptsStr = (pts > 0 ? '+' : '') + pts;
      const ptsCol = pts > 0 ? ACC : (pts < 0 ? PK_RED : MUT);
      const seg = [
        { t: win, f: '700 ' + (30 * s).toFixed(1) + 'px ' + COND, c: TXT },
        { t: ' def. ', f: '400 ' + (24 * s).toFixed(1) + 'px ' + SANS, c: MUT },
        { t: los, f: '400 ' + (25 * s).toFixed(1) + 'px ' + SANS, c: '#c8ccd2' },
        { t: '   ' + ptsStr, f: '800 ' + (28 * s).toFixed(1) + 'px ' + COND, c: ptsCol },
      ];
      drawSegsCentered(ctx, seg, x + w / 2, lineY, x + w - 4);
    }
  }
  // Base row height at s=1 (a single full-width column, 952px). A grid cell
  // at scale s uses ROW_H*s — see pkBoutCard's note on why that keeps every
  // font size a constant relative to its own row. One height for both graded
  // and ungraded cards: the caption line under the names carries either the
  // pick or the result, never both, so it never needs extra room post-grade.
  // 225 (down from 240) — the header/avatar gap in pkBoutCard tightened now
  // that most rows draw no header text at all (division/rounds is gone, and
  // only the main event still shows MAIN EVENT up there). Bumped back up to
  // 248 when the name/caption fonts grew (see pkBoutCard) -- at 225 the
  // caption line's baseline landed just 2px above the next row, effectively
  // zero clearance, versus ~12px before the font bump.
  const ROW_H = 248;
  async function drawPickem(data) {
    await fontsReady();
    const logo = await loadBrandLogo();
    const picks = (data.picks || []).slice();
    const n = picks.length || 1;
    const graded = !!data.graded;
    const title = pkPossessive(data.name) + (graded ? ' Results' : ' Picks');

    const cv = document.createElement('canvas');
    cv.width = W;
    let ctx = cv.getContext('2d');
    ctx.font = '800 60px ' + COND;
    const titleLines = wrap(ctx, title, W - 128).slice(0, 2);
    const L = titleLines.length;
    const lastTitleY = 152 + (L - 1) * 64;
    const subY = lastTitleY + 46;
    const legendY = subY + 44;
    const divY = legendY + (graded ? 22 : 24);
    const listTop = divY + (graded ? 22 : 26);

    // Group like the event page already does elsewhere in this file (see the
    // fight-card renderer's own hasFlag/isMainCard/isMain split): main event
    // pinned to its own full-width row, the rest of the main card below it,
    // then a PRELIMS divider and the rest — so the sheet reads in the same
    // order the event itself does. Applied to both the picks card and the
    // graded results card, so "Share results" isn't structured differently
    // from "Share picks" — just with results shown instead of picks.
    const gap = 28, divH = 56;
    const hasFlag = picks.some(p => p.isMainCard);
    const hasMain = picks.some(p => p.isMain);
    // sharePickemHistory()'s payload (the "My history" per-event share, a
    // different caller than sharePayload()) never sets isMain or isMainCard
    // at all — there's no card-segment data to split on there, so without
    // this guard every one of its bouts would fall into "!isMain" and the
    // whole card would render as one big, wrongly-labeled PRELIMS section.
    // Only split when there's an actual main event or isMainCard flag to
    // split on; otherwise render flat, same as before this feature existed.
    const canSplit = hasFlag || hasMain;
    const mainCardAll = !canSplit ? picks : (hasFlag ? picks.filter(p => p.isMainCard || p.isMain) : picks.filter(p => p.isMain));
    const prelims = !canSplit ? [] : (hasFlag ? picks.filter(p => !p.isMainCard && !p.isMain) : picks.filter(p => !p.isMain));
    const mainEvent = mainCardAll.find(p => p.isMain) || null;
    const mainCardRest = mainCardAll.filter(p => p !== mainEvent);
    // Two bouts per row within a section once it has more than a couple —
    // one column per bout scrolls to thousands of px for a full 11-14 fight
    // card, nothing like the reference poster; two columns keeps it closer
    // to square while still keeping every fighter's photo legible. `s` (see
    // pkBoutCard) shrinks every size in a bout card to fit its column.
    function gridDims(arr) {
      // <=1 (not <=2) — a section with exactly 2 bouts should still tile
      // side by side, not stack. The <=2 threshold this replaced made sense
      // when it ran once over the whole card (a 2-bout card genuinely reads
      // better as one full-width column), but now that it runs per section
      // (main card, prelims) a 2-bout section is common and stacking it
      // vertically is exactly the tall, un-square shape splitting into rows
      // was meant to avoid.
      const cols = arr.length <= 1 ? 1 : 2;
      const rows = Math.ceil(arr.length / cols);
      const colW = (W - 128 - gap * (cols - 1)) / cols;
      // Denominator is NOT the 952px single-column width — that would scale
      // a two-column cell (~460px) down to s≈0.48, which read fine on a
      // full-size preview but rendered photos and text small enough to be
      // "almost unreadable" on an actual phone screen. 620 keeps a single
      // column capped at s=1 (952/620 > 1) while giving a two-column cell
      // s≈0.74 instead — noticeably larger text and photos in exchange for
      // a taller two-column grid, which is the right trade given the sheet
      // is meant to be read, not just to look square.
      const s = Math.min(1, colW / 620);
      return { cols, rows, colW, s, rowH: ROW_H * s, h: rows * ROW_H * s };
    }
    // A trailing lone bout in an otherwise two-column section (odd count,
    // nothing left to pair it with) sat pinned to the left column, floating
    // over empty space on the right — reads like a layout glitch. Center it
    // between where the two columns would have been instead.
    function gridX(grid, arr, i) {
      if (grid.cols === 2 && i === arr.length - 1 && arr.length % 2 === 1) {
        return 64 + (W - 128 - grid.colW) / 2;
      }
      return 64 + (i % grid.cols) * (grid.colW + gap);
    }
    const mainCardGrid = mainCardRest.length ? gridDims(mainCardRest) : null;
    const prelimsGrid = prelims.length ? gridDims(prelims) : null;
    const bodyH = (mainEvent ? ROW_H : 0) + (mainCardGrid ? mainCardGrid.h : 0) + (prelimsGrid ? divH + prelimsGrid.h : 0);

    // No footer line and no totals block on this card — see the removal
    // below for why — so this is just breathing room under the last row,
    // not space reserved for anything drawn.
    const footerBlockH = 40;
    const CH = Math.round(listTop + bodyH + footerBlockH);
    cv.height = CH;                 // resizing clears the canvas + resets state
    ctx = cv.getContext('2d');
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, CH);

    brand(ctx, 78, "Pick'em", logo);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = TXT; ctx.font = '800 60px ' + COND;
    titleLines.forEach((line, i) => ctx.fillText(line, 64, 152 + i * 64));
    ctx.font = '400 27px ' + SANS; ctx.fillStyle = MUT;
    const tail = graded
      ? (picks.filter(p => p.winnerHit).length + '/' + n + ' winners')
      : (n + ' pick' + (n === 1 ? '' : 's'));
    const sub = [data.eventName, data.eventDate, tail].filter(Boolean).join('   ·   ');
    ctx.fillText(clip(ctx, sub, W - 128), 64, subY);
    pkLegend(ctx, 64, legendY, graded);
    if (graded) {
      const total = data.totalPoints || 0;
      ctx.textBaseline = 'middle'; ctx.textAlign = 'right';
      const valStr = (total > 0 ? '+' : '') + total + ' pts';
      ctx.font = '800 32px ' + COND; ctx.fillStyle = total < 0 ? PK_RED : ACC;
      ctx.fillText(valStr, W - 64, legendY + 1);
      const vw = ctx.measureText(valStr).width;
      ctx.font = '700 22px ' + COND; ctx.fillStyle = MUT;
      ctx.fillText('TOTAL', W - 64 - vw - 12, legendY + 1);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    }
    ctx.strokeStyle = LINE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(64, divY); ctx.lineTo(W - 64, divY); ctx.stroke();

    // Load every fighter's photo up front — winner slugs come from the payload,
    // loser slugs don't exist there (sharePayload only tracks the pick), so derive
    // them the same way meta() does. Keyed by pick object since the draw order
    // below (main event, then main card, then prelims) isn't picks' own order.
    const imgPairs = await Promise.all(picks.map(p => Promise.all([
      loadImg(p.winnerSlug),
      loadImg((typeof nameToSlug === 'function' && p.loser) ? nameToSlug(p.loser) : null),
    ])));
    const imgFor = new Map(picks.map((p, i) => [p, imgPairs[i]]));

    let cy = listTop;
    if (mainEvent) {
      const imgs = imgFor.get(mainEvent);
      pkBoutCard(ctx, mainEvent, 64, cy, W - 128, imgs[0], imgs[1], graded, 1);
      cy += ROW_H;
    }
    if (mainCardGrid) {
      mainCardRest.forEach((p, i) => {
        const row = Math.floor(i / mainCardGrid.cols);
        const bx = gridX(mainCardGrid, mainCardRest, i), by = cy + row * mainCardGrid.rowH;
        const imgs = imgFor.get(p);
        pkBoutCard(ctx, p, bx, by, mainCardGrid.colW, imgs[0], imgs[1], graded, mainCardGrid.s);
      });
      cy += mainCardGrid.h;
    }
    if (prelimsGrid) {
      ctx.textAlign = 'left'; ctx.font = '700 22px ' + COND; ctx.fillStyle = MUT;
      ctx.fillText('PRELIMS', 64, cy + 30);
      ctx.strokeStyle = LINE; ctx.beginPath(); ctx.moveTo(64, cy + divH - 14); ctx.lineTo(W - 64, cy + divH - 14); ctx.stroke();
      cy += divH;
      prelims.forEach((p, i) => {
        const row = Math.floor(i / prelimsGrid.cols);
        const bx = gridX(prelimsGrid, prelims, i), by = cy + row * prelimsGrid.rowH;
        const imgs = imgFor.get(p);
        pkBoutCard(ctx, p, bx, by, prelimsGrid.colW, imgs[0], imgs[1], graded, prelimsGrid.s);
      });
      cy += prelimsGrid.h;
    }

    // No "TOTAL POSSIBLE POINTS" block and no "gillylab.com" footer line here
    // (unlike the other GL_SHEET cards) — per feedback, that was a chunk of
    // near-empty space at the bottom of an already-long image. The graded
    // card still shows its total up top next to the legend; the picks card
    // just doesn't repeat "total possible points" anywhere on the shared
    // image, since the point total isn't the point of sharing your picks.
    return cv;
  }

  // ── FULL EVENT CARD (no picks — every scheduled bout, photos + names only) ──
  // The "Share this card" button on the home page and the upcoming-events
  // carousel: a poster of the whole card, not any one user's picks. Same
  // main-card/prelims data (isMain/isMainCard) as Pick'em above, but there's
  // no confidence ring, badge, or method line to draw — every fighter here
  // is unpicked, so the only two things worth showing are the photo and the
  // name, per feedback, which is also why the bouts can run bigger than a
  // Pick'em row: nothing else is competing for the vertical space.
  function evGroups(fights) {
    const hasFlag = fights.some(f => f.isMainCard);
    const mainCardAll = hasFlag ? fights.filter(f => f.isMainCard || f.isMain) : fights.filter(f => f.isMain);
    const prelims = hasFlag ? fights.filter(f => !f.isMainCard && !f.isMain) : fights.filter(f => !f.isMain);
    // "Co-main" isn't a flag anywhere in this data — it's just the next
    // main-card bout after the main event in billed order, same as how a
    // real card is read top to bottom.
    const mainEvent = mainCardAll.find(f => f.isMain) || mainCardAll[0] || null;
    const coMain = mainCardAll.find(f => f !== mainEvent) || null;
    const restMainCard = mainCardAll.filter(f => f !== mainEvent && f !== coMain);
    return { mainEvent, coMain, restMainCard, prelims };
  }
  // Centres a photo pair within a `w`-wide slot, deriving both photo
  // x-positions from the radius itself (2R + a gap scaled the same way)
  // instead of a fixed fraction of `w`. A fraction like 0.27/0.73 only
  // avoids the photos overlapping for the exact R it was tuned against —
  // this was the actual bug behind the hero row's main-event and co-main
  // photos overlapping at their inner edges: 100px-radius photos in a
  // pairW=366 slot at 0.27/0.73 need to sit only 168px apart, 32px closer
  // than two 100px-radius circles can get without touching.
  function evPairX(x0, w, R, vsGap) {
    const span = 4 * R + vsGap;               // both circles + the VS gap
    const cxA = x0 + (w - span) / 2 + R;       // centred within the slot
    return { cxA, cxB: cxA + 2 * R + vsGap };
  }
  // A subtle top-to-bottom sheen instead of flat white — brighter white at
  // the cap-height, fading to a cool light-gray by the baseline, the same
  // "engraved metal" treatment the reference poster's fighter names use
  // rather than a single flat fill. Sized to the actual text (cap-height to
  // baseline) around the given baseline y.
  function evNameGradient(ctx, y, fontPx) {
    const g = ctx.createLinearGradient(0, y - fontPx * 0.78, 0, y + fontPx * 0.26);
    // '#cbd6d0' at the baseline read as barely-off-white — practically flat
    // at name-text sizes. Holding pure white through the upper half, then
    // dropping hard into a distinctly darker slate-green for the last
    // stretch, gives the "engraved metal" look actual contrast instead of
    // a gradient so subtle it disappeared.
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.55, '#ffffff');
    g.addColorStop(1, '#7e9188');
    return g;
  }
  // Just the last name, big and on one line — matching the reference
  // poster (which shows only surnames) and sidestepping wrap() entirely:
  // a full "First Last" name needed 2 reserved lines and, worse, a single
  // long unbreakable surname could still overflow past its column and
  // overlap the fighter next to it (wrap() only breaks on spaces). A bare
  // last name is short enough to fit on one line at a much bigger size in
  // the large majority of cases (see evDrawName for the rest).
  //
  // A generational suffix ("Jr.", "III", ...) is NOT the surname — it's
  // the last whitespace-split token, though, so a naive "take the last
  // word" reads "Michael Aswell Jr." as "Jr." and drops the actual name.
  // Strip any of these off the end before taking what's left as the name.
  const EV_NAME_SUFFIXES = new Set(['jr', 'sr', 'ii', 'iii', 'iv', 'v']);
  function evLastName(full) {
    const parts = String(full || '').trim().split(/\s+/).filter(Boolean);
    while (parts.length > 1 && EV_NAME_SUFFIXES.has(parts[parts.length - 1].toLowerCase().replace(/\.$/, ''))) {
      parts.pop();
    }
    return parts[parts.length - 1] || '';
  }
  // Finds the biggest font (down to minFontPx) `name` fits at within maxW,
  // without drawing anything — shrinking to fit rather than ellipsis-
  // truncating, since a real surname ("Baraniewski", "Shahbazyan") is
  // exactly the case that most needs its letters, not "...".
  function evFitNameFont(ctx, name, maxW, weight, maxFontPx, minFontPx) {
    let fontPx = maxFontPx;
    ctx.font = weight + ' ' + fontPx.toFixed(1) + 'px ' + COND;
    while (fontPx > minFontPx && ctx.measureText(name).width > maxW) {
      fontPx -= 1;
      ctx.font = weight + ' ' + fontPx.toFixed(1) + 'px ' + COND;
    }
    return fontPx;
  }
  // Draws the last name at a caller-given size — the size itself is
  // decided by the caller (see evBoutCard/drawPair), which fits BOTH
  // fighters' names first and uses the smaller of the two results for
  // both: one long surname shrinking while the opponent's short one stays
  // at full size would put two differently-sized names side by side in
  // the same bout, which reads as a mistake rather than a fit. clip()'s
  // ellipsis is still a last-resort backstop for a genuinely extreme name
  // that doesn't fit even at minFontPx.
  function evDrawName(ctx, text, cx, y, maxW, weight, fontPx) {
    const name = evLastName(text).toUpperCase();
    ctx.font = weight + ' ' + fontPx.toFixed(1) + 'px ' + COND;
    ctx.textAlign = 'center';
    ctx.fillStyle = evNameGradient(ctx, y, fontPx);
    ctx.fillText(clip(ctx, name, maxW), cx, y);
    ctx.textAlign = 'left';
  }
  // A plain bout: two photos, VS between, last names below. No ring
  // colour, no pick badge, no method/weight-class line — see the note
  // above on why.
  function evBoutCard(ctx, f, x, y, w, imgA, imgB, s) {
    const R = 62 * s, vsGap = 30 * s;
    const { cxA, cxB } = evPairX(x, w, R, vsGap);
    const avY = y + 6 * s + R;
    avatar(ctx, imgA, cxA, avY, R, pkInitials(f.f1), LINE);
    avatar(ctx, imgB, cxB, avY, R, pkInitials(f.f2), LINE);
    ctx.textAlign = 'center'; ctx.font = '800 ' + (26 * s).toFixed(1) + 'px ' + COND; ctx.fillStyle = MUT;
    ctx.fillText('VS', x + w / 2, avY + 9 * s);
    const nameFontPx = 32 * s, nameY = avY + R + nameFontPx + 12 * s, nameMax = w * 0.46, nameMin = 20 * s;
    // Fit both names first and draw both at the smaller of the two sizes —
    // otherwise a bout where only one fighter has a long surname puts a
    // shrunk name next to a full-size one, which looks like a mistake.
    const name1 = evLastName(f.f1).toUpperCase(), name2 = evLastName(f.f2).toUpperCase();
    const fitPx = Math.min(
      evFitNameFont(ctx, name1, nameMax, '800', nameFontPx, nameMin),
      evFitNameFont(ctx, name2, nameMax, '800', nameFontPx, nameMin)
    );
    evDrawName(ctx, f.f1, cxA, nameY, nameMax, '800', fitPx);
    evDrawName(ctx, f.f2, cxB, nameY, nameMax, '800', fitPx);
  }
  // Same green-tinted aurora blooms as the page background (#bgfx in the
  // main stylesheet: green top-left, blue right, green bottom), baked
  // straight into the canvas instead of relying on page CSS, so the share
  // image reads as GillyLab's even divorced from the site around it.
  function auroraBG(ctx, w, h) {
    ctx.fillStyle = BG; ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    [
      { x: 0.10 * w, y: 0.08 * h, r: 0.62 * w, c: 'rgba(0,230,104,0.11)' },
      { x: 0.92 * w, y: 0.38 * h, r: 0.58 * w, c: 'rgba(50,120,255,0.08)' },
      { x: 0.45 * w, y: h,        r: 0.62 * w, c: 'rgba(0,230,104,0.09)' },
    ].forEach((b) => {
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      g.addColorStop(0, b.c); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });
    ctx.restore();
  }
  // The "gillylab" wordmark, centred on `cx` — same two-tone treatment as
  // brand() (GILLY in TXT, LAB in ACC, same condensed font) but centred
  // instead of left-aligned, for the hero row's centre column.
  function brandCentered(ctx, cx, y, size) {
    ctx.textAlign = 'left'; ctx.font = '800 ' + size + 'px ' + COND;
    const gW = ctx.measureText('GILLY').width, lW = ctx.measureText('LAB').width;
    const x0 = cx - (gW + lW) / 2;
    ctx.fillStyle = TXT; ctx.fillText('GILLY', x0, y);
    ctx.fillStyle = ACC; ctx.fillText('LAB', x0 + gW, y);
    ctx.textAlign = 'center';
  }
  // A section divider bar spanning the card's content width — same visual
  // language as .fight-dd-bar, the "Matchup Analytics Deep Dive" button on
  // the site (green-tinted gradient fill, green border, bold condensed caps
  // centred inside), so MAIN CARD / PRELIMS read as GillyLab UI rather than
  // a plain text label with a rule under it.
  const EV_BAR_H = 64, EV_BAR_GAP = 18;
  function evSectionBar(ctx, y, label, borderColor) {
    const x = 64, w = W - 128, h = EV_BAR_H;
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, 'rgba(0,230,104,0.09)'); g.addColorStop(1, 'rgba(0,230,104,0.03)');
    ctx.fillStyle = g; roundRect(ctx, x, y, w, h, 8); ctx.fill();
    ctx.strokeStyle = borderColor || 'rgba(0,230,104,0.35)'; ctx.lineWidth = 1;
    roundRect(ctx, x, y, w, h, 8); ctx.stroke();
    ctx.textAlign = 'center'; ctx.font = '700 30px ' + COND; ctx.fillStyle = TXT;
    ctx.fillText(label, W / 2, y + h / 2 + 10);
    ctx.textAlign = 'left';
  }
  // The event title, two-toned: the first word (e.g. "UFC") in TXT, every
  // word after it (e.g. "331", or "FIGHT NIGHT: ..." for a non-numbered
  // card) in ACC — regardless of which of the (up to 2) wrapped lines a
  // given word lands on, since the split is by word index, not by line.
  // Each line is measured and centred as a whole so mixed-color words don't
  // throw off centring the way per-word centring would.
  function evDrawTitle(ctx, text, cx, y0, maxW, font, lineH) {
    ctx.font = font;
    const words = String(text || '').toUpperCase().split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = [], curW = 0;
    words.forEach((w, i) => {
      const wSpaceW = ctx.measureText(w + ' ').width;
      if (cur.length && curW + ctx.measureText(w).width > maxW) { lines.push(cur); cur = []; curW = 0; }
      cur.push(i); curW += wSpaceW;
    });
    if (cur.length) lines.push(cur);
    lines.slice(0, 2).forEach((idxs, li) => {
      const lineText = idxs.map(i => words[i]).join(' ');
      let x = cx - ctx.measureText(lineText).width / 2;
      ctx.textAlign = 'left';
      idxs.forEach((wi) => {
        const word = words[wi];
        ctx.fillStyle = wi === 0 ? TXT : ACC;
        ctx.fillText(word, x, y0 + li * lineH);
        x += ctx.measureText(word + ' ').width;
      });
    });
    ctx.textAlign = 'center';
  }
  // Base row height at s=1. Last names are one line now (see evDrawName),
  // so this only has to clear the photo + one line of name + a small
  // bottom gap — a lot less than the old 2-full-name-line budget, which is
  // most of where this card's dead space was coming from. Every font size
  // in evBoutCard is still a constant relative to `s`, so this is still a
  // closed form — no measuring pass needed.
  const EV_ROW_H = 196;
  function evGridDims(arr) {
    // 1 bout: full width, nothing to tile. 2: side by side (same reasoning
    // as pkBoutCard's fix — a 2-item group should never stack). 3+: three
    // columns, wrapping into extra rows, which is what keeps a deep prelims
    // section from scrolling forever the way an un-gridded list would.
    const cols = arr.length <= 1 ? 1 : (arr.length === 2 ? 2 : 3);
    const rows = Math.ceil(arr.length / cols);
    const evGap = 24;
    const colW = (W - 128 - evGap * (cols - 1)) / cols;
    // 300 (not 952, and not 620 like Pick'em's grid) — tuned so a 3-column
    // row, the densest case here, still renders at s=1: no pick/method line
    // is competing for width in this card, so there's no reason to shrink
    // fonts and photos below their base size just because there are three
    // columns instead of one.
    const s = Math.min(1, colW / 300);
    return { cols, rows, colW, gap: evGap, s, rowH: EV_ROW_H * s, h: rows * EV_ROW_H * s };
  }
  // Where a short LAST row (fewer than `cols` bouts — the only kind of
  // partial row this grid ever has, since every row before it is full)
  // should place its bouts, instead of packing them into columns 0..k-1
  // and leaving the rest of the row visibly empty:
  //  - 1 leftover bout centres in the full row width.
  //  - cols-1 leftover bouts (the only other case possible, since cols
  //    tops out at 3) sit where the *gaps* between the full row's column
  //    centres would be — directly under the seam between bout 1/2, and
  //    the seam between bout 2/3, above them.
  // Returns the bout's left edge (x), same units as the normal grid math.
  function evRowX(cols, colW, gap, rowLen, idx) {
    if (rowLen >= cols) return 64 + idx * (colW + gap);
    const totalW = cols * colW + (cols - 1) * gap;
    if (rowLen === 1) return 64 + (totalW - colW) / 2;
    // rowLen === cols - 1: centre `idx` on the midpoint between the
    // (idx)th and (idx+1)th full-row column centres.
    const cx = 64 + colW + gap / 2 + idx * (colW + gap);
    return cx - colW / 2;
  }
  async function drawEventCard(data) {
    await fontsReady();
    const logo = await loadBrandLogo();
    const fights = (data.fights || []).filter(f => f && f.f1 && f.f2);
    const { mainEvent, coMain, restMainCard, prelims } = evGroups(fights);

    const topMargin = 56, heroR = 72, heroVsGap = 64;
    // Hero row height: photo diameter + gap to the fighter-name block + 2
    // reserved name lines (see evDrawName) + bottom padding. Fixed, like
    // every other row height in this module — the fonts inside it are
    // constants. (The centre column — logo, wordmark, event name — is
    // shorter than this and never the tall side.)
    // Photo diameter + gap-to-name (heroNameFontPx + 14, see drawPair) + one
    // line of name + bottom pad — one name line now, not two, so this is a
    // lot shorter than the old 2-line budget was. The centre column (logo +
    // wordmark + up to 2 title lines at 46px) can run taller than that once
    // the title got bigger, so this is whichever of the two is taller —
    // otherwise a 2-line title silently overflows into the row below.
    const EV_HERO_CENTER_H = 270;
    const heroH = mainEvent ? Math.max(heroR * 2 + 92, EV_HERO_CENTER_H) : 0;
    const mainCardGrid = restMainCard.length ? evGridDims(restMainCard) : null;
    const prelimsGrid = prelims.length ? evGridDims(prelims) : null;
    // MAIN CARD now labels the whole main-card section from the top (hero
    // included), matching the reference poster — not just the rest-of-
    // main-card grid below the hero, which is where the first pass put it.
    const showMainCardBar = !!(mainEvent || coMain || restMainCard.length);
    // No footer any more, just a small close-out margin instead.
    const bottomPad = 48;
    const bodyH = topMargin
      + (showMainCardBar ? EV_BAR_H + EV_BAR_GAP : 0)
      + heroH
      + (mainCardGrid ? mainCardGrid.h : 0)
      + (prelimsGrid ? EV_BAR_H + EV_BAR_GAP + prelimsGrid.h : 0);
    const CH = Math.round(bodyH + bottomPad);

    const cv = document.createElement('canvas');
    cv.width = W; cv.height = Math.max(CH, 640);
    const ctx = cv.getContext('2d');
    auroraBG(ctx, W, cv.height);

    // Load every fighter's photo up front, across all three groups.
    const allFights = (mainEvent ? [mainEvent] : []).concat(coMain ? [coMain] : []).concat(restMainCard, prelims);
    const imgPairs = await Promise.all(allFights.map(f => Promise.all([loadImg(nameToSlug(f.f1)), loadImg(nameToSlug(f.f2))])));
    const imgFor = new Map(allFights.map((f, i) => [f, imgPairs[i]]));

    let cy = topMargin;
    if (showMainCardBar) {
      evSectionBar(ctx, cy, 'MAIN CARD', '#fff');
      cy += EV_BAR_H + EV_BAR_GAP;
    }
    if (mainEvent) {
      // Main event and co-main sit either side of the brand mark and event
      // name/date — the "separated by the gillylab logo" structure asked
      // for, mirroring the reference poster's centre roundel + title.
      const centerW = 220;
      const pairW = (W - 128 - centerW) / 2;
      const leftX = 64, rightX = 64 + pairW + centerW, centerX = 64 + pairW + centerW / 2;
      const avY = cy + heroR;

      const drawPair = (f, x0) => {
        if (!f) return;
        const { cxA, cxB } = evPairX(x0, pairW, heroR, heroVsGap);
        avatar(ctx, imgFor.get(f)[0], cxA, avY, heroR, pkInitials(f.f1), ACC);
        avatar(ctx, imgFor.get(f)[1], cxB, avY, heroR, pkInitials(f.f2), ACC);
        ctx.textAlign = 'center'; ctx.font = '800 34px ' + COND; ctx.fillStyle = MUT;
        ctx.fillText('VS', x0 + pairW / 2, avY + 11);
        const heroNameFontPx = 36, nameY = avY + heroR + heroNameFontPx + 14, nameMax = pairW * 0.52, heroNameMin = 24;
        // Same shared-size fit as evBoutCard — see its comment.
        const heroName1 = evLastName(f.f1).toUpperCase(), heroName2 = evLastName(f.f2).toUpperCase();
        const heroFitPx = Math.min(
          evFitNameFont(ctx, heroName1, nameMax, '800', heroNameFontPx, heroNameMin),
          evFitNameFont(ctx, heroName2, nameMax, '800', heroNameFontPx, heroNameMin)
        );
        evDrawName(ctx, f.f1, cxA, nameY, nameMax, '800', heroFitPx);
        evDrawName(ctx, f.f2, cxB, nameY, nameMax, '800', heroFitPx);
      };
      drawPair(mainEvent, leftX);
      drawPair(coMain, rightX);

      // Centre mark: the GL fist, then the "gillylab" wordmark, then the
      // event name (no date/venue — that's the only thing the reference
      // poster puts in the middle, and this card only needs "UFC 331").
      // Stacked with real gaps between each, not packed tight under the
      // logo the way the first pass had it.
      ctx.textAlign = 'center';
      let my = cy;
      brandCentered(ctx, centerX, my + 26, 27);
      my += 26 + 18;   // room below "gillylab" before the logo
      if (logo && logo.width) {
        const lh = 56, lw = logo.width * (lh / logo.height);
        ctx.drawImage(logo, centerX - lw / 2, my, lw, lh);
        my += lh;
      }
      my += 44;   // extra room below the logo so the event name doesn't crowd it
      evDrawTitle(ctx, data.name || 'UFC', centerX, my + 40, centerW - 16, '800 46px ' + COND, 50);
      ctx.textAlign = 'left';
      cy += Math.max(heroR * 2 + 92, EV_HERO_CENTER_H);   // matches heroH's own formula exactly
    }

    // Draws a grid section, evening out a short last row via evRowX instead
    // of left-packing it into columns 0..k-1 with dead space on the right.
    function drawEvGrid(arr, grid) {
      const lastRow = grid.rows - 1;
      arr.forEach((f, i) => {
        const row = Math.floor(i / grid.cols);
        const rowStart = row * grid.cols;
        const rowLen = row === lastRow ? (arr.length - rowStart) : grid.cols;
        const idxInRow = i - rowStart;
        const bx = evRowX(grid.cols, grid.colW, grid.gap, rowLen, idxInRow);
        const by = cy + row * grid.rowH;
        const imgs = imgFor.get(f);
        evBoutCard(ctx, f, bx, by, grid.colW, imgs[0], imgs[1], grid.s);
      });
      cy += grid.h;
    }
    if (mainCardGrid) drawEvGrid(restMainCard, mainCardGrid);
    if (prelimsGrid) {
      evSectionBar(ctx, cy, 'PRELIMS', '#fff');
      cy += EV_BAR_H + EV_BAR_GAP;
      drawEvGrid(prelims, prelimsGrid);
    }

    return cv;
  }

  // ── the share overlay (mirrors the parlay slip's, including the iOS split) ──
  let asset = null;
  function toFile(cv) {
    return new Promise((res, rej) => {
      if (!cv.toBlob) return rej(new Error("This browser can't export the image."));
      try {
        cv.toBlob((b) => {
          if (!b) return rej(new Error("Couldn't render the image."));
          res({ file: new File([b], 'gillylab.png', { type: 'image/png' }), blob: b });
        }, 'image/png');
      } catch (e) { rej(e); }   // tainted canvas throws here, not in the callback
    });
  }
  const canShareFiles = (f) => !!(navigator.canShare && f && navigator.canShare({ files: [f] }));
  function download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = filename;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function close() {
    const ov = document.getElementById('glSheet');
    if (ov) ov.classList.remove('open');
    asset = null;
    if (typeof unlockPageScroll === 'function') unlockPageScroll();
  }
  function busy(on) {
    ['glSheetSave', 'glSheetShare'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.disabled = !!on; el.classList.toggle('busy', !!on);
    });
  }
  // shareText === null MEANS "THERE IS NOTHING TO SHARE", AND THAT IS THE SWITCH.
  //
  // A Share button sends the image plus a gillylab.com LINK. That link is the whole
  // point on the FREE sheets — /pickem and /theclimb are public pages, and a picks
  // card landing in a group chat with a link is how someone new arrives. It is
  // pointless on the PAYWALLED sheets: nobody can open a matchup breakdown they
  // can't reach, so "Share" there offers a link to a locked door.
  //
  // So this is not a blanket removal, and it must not become one. gl-sheet.js is
  // generated from this exact module by gen-gl-sheet.cjs and served to the free
  // pages — deleting the button outright would take it off /pickem and /theclimb
  // too, which is the opposite of what anyone wants. The caller decides, by whether
  // it has a share line worth sending.
  async function open(drawFn, filename, shareText) {
    const canShare = !!shareText;
    let ov = document.getElementById('glSheet');
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'glSheet'; ov.className = 'pl-share';
      ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Share sheet');
      document.body.appendChild(ov);
    }
    // The hint has to match the buttons actually on screen — a line explaining a
    // Share button that isn't there is how copy goes stale (see the audits that
    // passed for weeks against phrasing nobody printed any more).
    const hint = canShare
      ? (IOS ? 'Save photo → tap Save Image to add it to Photos. Share sends the sheet with a link.'
             : 'Save photo downloads the image. Share sends the sheet with a link.')
      : (IOS ? 'Save photo → tap Save Image to add it to Photos.'
             : 'Save photo downloads the image.');
    ov.innerHTML = `<div class="pl-share-inner gl-sheet-inner">
      <div class="gl-sheet-preview"><img id="glSheetImg" alt="Shareable sheet"></div>
      <div class="pl-share-actions">
        <button type="button" id="glSheetSave" class="pl-act primary">Save photo</button>
        ${canShare ? '<button type="button" id="glSheetShare" class="pl-act">Share</button>' : ''}
        <button type="button" id="glSheetClose" class="pl-act ghost">Close</button>
      </div>
      <div class="pl-share-hint">${hint}</div>
    </div>`;
    ov.classList.add('open');
    if (typeof lockPageScroll === 'function') lockPageScroll();

    ov.querySelector('#glSheetClose').addEventListener('click', close);
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });

    busy(true);
    let cv;
    try { cv = await drawFn(); asset = await toFile(cv); }
    catch (err) {
      ov.querySelector('.pl-share-hint').textContent = err.message || "Couldn't build the image.";
      busy(false);
      return;
    }
    const img = ov.querySelector('#glSheetImg');
    img.src = cv.toDataURL('image/png');
    busy(false);

    // navigator.share() needs transient activation, so it must be called straight
    // out of the click — the PNG is already rendered by the time the buttons enable.
    ov.querySelector('#glSheetSave').addEventListener('click', () => {
      if (!asset) return;
      // This block (GL_SHEET) is generated verbatim into the app's
      // gl-sheet.js by scripts/gen-gl-sheet.cjs -- window.GL_NATIVE only
      // ever exists there (native.js, inside the Capacitor shell), so on
      // the plain website this check is always false and falls straight
      // through to the browser logic below unchanged. In the app it routes
      // through Capacitor's real Filesystem+Share plugins instead of the
      // raw Web Share API, because navigator.share inside that app's
      // WKWebView doesn't reliably get recognized as an image by iOS --
      // "Save Image" was missing from the sheet that came up there.
      if (window.GL_NATIVE && window.GL_NATIVE.isNative()) {
        window.GL_NATIVE.saveImage(img.src, filename);
        return;
      }
      // Was gated `IOS &&` -- so on Android (and any desktop browser that
      // also supports the File Share API) this never even tried
      // navigator.share and went straight to the silent download() below,
      // with no share/save sheet shown at all. The Share button just below
      // already only checks canShareFiles() with no platform gate; Save
      // photo should use the same capability check, not a platform guess.
      if (canShareFiles(asset.file)) { navigator.share({ files: [asset.file] }).catch(() => {}); return; }
      download(asset.blob, filename);
    });
    // Absent on the paywalled sheets — see canShare above. Save photo still routes
    // through navigator.share({files}) on iOS, because that IS how iOS saves to
    // Photos; it sends no text and no URL, so it is not a share in this sense.
    const shareBtn = canShare && ov.querySelector('#glSheetShare');
    if (shareBtn) shareBtn.addEventListener('click', () => {
      if (!asset) return;
      const url = 'https://gillylab.com';
      if (canShareFiles(asset.file)) {
        const withUrl = { files: [asset.file], text: shareText, url: url, title: 'GillyLab' };
        const payload = (navigator.canShare && navigator.canShare(withUrl)) ? withUrl : { files: [asset.file], text: shareText, title: 'GillyLab' };
        navigator.share(payload).catch(() => {});
      } else if (navigator.share) {
        navigator.share({ text: shareText, url: url, title: 'GillyLab' }).catch(() => {});
      }
    });
  }

  /* ── Bet & CLV Tracker sheets ────────────────────────────────────────────
     Two square 1080 cards, sized for a feed: one for the user's record over the
     date range they're looking at, one for the pending bets on a single card.  */
  const BT_RED = '#ff6a5e';
  const initialsOf = n => String(n || '').trim().split(/\s+/).map(s => s[0] || '').join('').slice(0, 2).toUpperCase();
  // At most 2dp, no trailing zeros: 0.67 / 1.5 / 10
  const uFmt = n => (Math.round(n * 100) / 100).toFixed(2).replace(/\.?0+$/, '');
  function btTile(ctx, x, y, w, h, label, val, col) {
    roundRect(ctx, x, y, w, h, 14); ctx.fillStyle = CARD; ctx.fill();
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.font = '700 22px ' + COND; ctx.fillStyle = MUT;
    ctx.fillText(String(label).toUpperCase(), x + 26, y + 44);
    ctx.font = '800 54px ' + COND; ctx.fillStyle = col || TXT;
    ctx.fillText(String(val), x + 26, y + 106);
  }
  // The "capper card" — a shareable, verified stat line built to be posted. Name +
  // ✓ Verified badge headline, CLV hero, the four numbers, then (when present) the
  // leaderboard rank, a signature beat, and last-5 form. Sections are optional, so the
  // canvas height is computed from what's actually shown to keep it clean.
  async function drawBetHistory(data) {
    await fontsReady();
    const logo = await loadBrandLogo();
    const M = 64;
    const hasRank = !!(data.rank && data.rank.text);
    const hasSig  = !!(data.signature && data.signature.pick);
    const hasForm = !!(data.form && data.form.results && data.form.results.length);
    let CH = 250;
    CH += hasRank ? 72 : 6;
    CH += 240;                 // hero CLV
    CH += 320;                 // 2×2 tiles
    if (hasSig)  CH += 132;
    if (hasForm) CH += 116;
    CH += 150;                 // footer band
    const cv = document.createElement('canvas'); cv.width = W; cv.height = CH;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, CH);
    brand(ctx, 78, 'Bet & CLV Tracker', logo);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';

    // Name headline — the star of a capper card — with room reserved for the badge.
    ctx.fillStyle = TXT; ctx.font = '800 72px ' + COND;
    const nm = clip(ctx, data.name || 'My record', W - M * 2 - (data.verified ? 230 : 0));
    ctx.fillText(nm, M, 172);
    const nameW = ctx.measureText(nm).width;
    // ✓ VERIFIED badge — the authenticity mark that makes this worth sharing over a
    // fakeable screenshot. Check is drawn by hand so it renders regardless of font.
    if (data.verified) {
      ctx.font = '800 24px ' + COND;
      const label = 'VERIFIED', bh = 48, by = 128;
      const bw = 44 + ctx.measureText(label).width + 22, bx = M + nameW + 24;
      roundRect(ctx, bx, by, bw, bh, bh / 2); ctx.fillStyle = 'rgba(0,230,104,0.13)'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,230,104,0.5)'; roundRect(ctx, bx, by, bw, bh, bh / 2); ctx.stroke();
      const cx = bx + 24, cyy = by + bh / 2;
      ctx.strokeStyle = ACC; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 8, cyy); ctx.lineTo(cx - 2, cyy + 7); ctx.lineTo(cx + 9, cyy - 8); ctx.stroke();
      ctx.fillStyle = ACC; ctx.textBaseline = 'middle'; ctx.fillText(label, bx + 42, cyy + 2); ctx.textBaseline = 'alphabetic';
    }
    ctx.font = '400 27px ' + SANS; ctx.fillStyle = MUT;
    ctx.fillText(clip(ctx, [data.rangeLabel, data.settled + ' settled'].filter(Boolean).join('   ·   '), W - M * 2), M, 216);

    let y = 250;
    // Leaderboard rank ribbon.
    if (hasRank) {
      const rh = 46; roundRect(ctx, M, y, W - M * 2, rh, 10); ctx.fillStyle = 'rgba(255,207,122,0.10)'; ctx.fill();
      ctx.font = '700 24px ' + COND; ctx.fillStyle = AMB; ctx.textBaseline = 'middle';
      ctx.fillText(clip(ctx, String(data.rank.text).toUpperCase(), W - M * 2 - 44), M + 22, y + rh / 2 + 1);
      ctx.textBaseline = 'alphabetic'; y += 72;
    } else { y += 6; }

    // Hero: CLV is the headline the whole product is about.
    roundRect(ctx, M, y, W - M * 2, 210, 16); ctx.fillStyle = CARD; ctx.fill();
    ctx.font = '700 24px ' + COND; ctx.fillStyle = MUT; ctx.fillText('CLOSING LINE VALUE', M + 32, y + 56);
    const clvNull = data.clv == null;
    ctx.font = '800 108px ' + COND; ctx.fillStyle = clvNull ? MUT : (data.clv > 0 ? ACC : BT_RED);
    const clvTxt = clvNull ? '—' : (data.clv > 0 ? '+' : '') + Number(data.clv).toFixed(1);
    ctx.fillText(clvTxt, M + 32, y + 156);
    if (!clvNull) { const cw = ctx.measureText(clvTxt).width; ctx.font = '700 30px ' + COND; ctx.fillStyle = MUT; ctx.fillText('pts', M + 32 + cw + 12, y + 156); }
    ctx.font = '400 25px ' + SANS; ctx.fillStyle = '#c9ccd3'; ctx.textAlign = 'right';
    ctx.fillText(data.clvSub || '', W - M - 32, y + 156); ctx.textAlign = 'left';
    y += 240;

    // The four numbers.
    const gw = (W - M * 2 - 20) / 2, gh = 140;
    btTile(ctx, M, y, gw, gh, 'Record', data.record || '0-0', TXT);
    btTile(ctx, M + gw + 20, y, gw, gh, 'ROI', data.roi == null ? '—' : (data.roi > 0 ? '+' : '') + Number(data.roi).toFixed(1) + '%', data.roi == null ? TXT : (data.roi > 0 ? ACC : BT_RED));
    btTile(ctx, M, y + gh + 20, gw, gh, 'Units', (data.units > 0 ? '+' : '') + Number(data.units || 0).toFixed(1) + 'u', data.units > 0 ? ACC : (data.units < 0 ? BT_RED : TXT));
    btTile(ctx, M + gw + 20, y + gh + 20, gw, gh, 'Beat the closing line', data.beatTxt || '—', TXT);
    y += 320;

    // Signature beat — the flex.
    if (hasSig) {
      const sh = 108; roundRect(ctx, M, y, W - M * 2, sh, 14); ctx.fillStyle = CARD; ctx.fill();
      roundRect(ctx, M, y, 6, sh, 3); ctx.fillStyle = ACC; ctx.fill();
      ctx.font = '700 22px ' + COND; ctx.fillStyle = MUT; ctx.fillText('BIGGEST WIN', M + 30, y + 42);
      ctx.font = '800 34px ' + COND; ctx.fillStyle = TXT;
      ctx.fillText(clip(ctx, data.signature.pick, W - M * 2 - 260), M + 30, y + 82);
      ctx.textAlign = 'right';
      ctx.font = '800 42px ' + COND; ctx.fillStyle = ACC;
      ctx.fillText((data.signature.units > 0 ? '+' : '') + Number(data.signature.units).toFixed(1) + 'u', W - M - 30, y + 58);
      if (data.signature.clv != null) { ctx.font = '400 24px ' + SANS; ctx.fillStyle = MUT; ctx.fillText('CLV ' + (data.signature.clv > 0 ? '+' : '') + Number(data.signature.clv).toFixed(1), W - M - 30, y + 92); }
      ctx.textAlign = 'left'; y += 132;
    }

    // Last-N form dots.
    if (hasForm) {
      ctx.font = '700 22px ' + COND; ctx.fillStyle = MUT; ctx.textBaseline = 'middle';
      ctx.fillText('LAST ' + data.form.results.length, M, y + 26);
      let dx = M + 132; const dr = 15;
      data.form.results.forEach((r) => {
        ctx.beginPath(); ctx.arc(dx + dr, y + 26, dr, 0, 2 * Math.PI);
        ctx.fillStyle = r === 'W' ? ACC : (r === 'L' ? BT_RED : MUT); ctx.fill();
        dx += dr * 2 + 12;
      });
      if (data.form.units != null) {
        ctx.textAlign = 'right'; ctx.font = '800 30px ' + COND;
        const up = data.form.units > 0;
        ctx.fillStyle = up ? ACC : (data.form.units < 0 ? BT_RED : TXT);
        ctx.fillText((up ? '+' : '') + Number(data.form.units).toFixed(1) + 'u last ' + data.form.results.length, W - M, y + 26);
        ctx.textAlign = 'left';
      }
      ctx.textBaseline = 'alphabetic'; y += 116;
    }

    // Branded footer — the point: this is verified, not a screenshot.
    ctx.font = '400 24px ' + SANS; ctx.fillStyle = FOOT; ctx.textAlign = 'center';
    ctx.fillText('Verified & auto-graded · CLV measured against the closing line', W / 2, CH - 90);
    ctx.font = '700 30px ' + COND; ctx.fillStyle = MUT; ctx.fillText('gillylab.com', W / 2, CH - 46);
    ctx.textAlign = 'left';
    return cv;
  }
  async function drawBetCard(data) {
    await fontsReady();
    const logo = await loadBrandLogo();
    const bets = (data.bets || []).slice(0, 10);
    // 132 not 116: at 116 the pick's descenders ("Du Plessis by submission") ran
    // into the matchup line's ascenders underneath it.
    const rowH = 132, listTop = 318;
    // Total at risk and total return if every bet lands.
    const risked = bets.reduce((s, b) => s + (Number(b.stake) || 0), 0);
    const toWin = bets.reduce((s, b) => { const o = Number(b.odds) || 0;
      return s + (Number(b.stake) || 0) * (o > 0 ? o / 100 : 100 / -o); }, 0);
    // Headshots: one for a fighter-specific pick, two (A vs B) when the bet is
    // about the fight rather than a fighter — a total, the distance, a round start.
    const imgs = await Promise.all(bets.map(b => Promise.all((b.slugs || []).slice(0, 2).map(s => loadImg(s)))));
    // Parlay legs get their own small avatars, preloaded alongside the main ones.
    // A fight-level leg (total rounds, distance, either-fighter method) carries BOTH
    // fighters' slugs and draws both; a fighter-specific leg carries one.
    const legImgs = await Promise.all(bets.map(b => Promise.all((b.legs || []).map(l =>
      Promise.all(((l.slugs && l.slugs.length) ? l.slugs : [l.slug]).slice(0, 2).map(s => loadImg(s)))))));
    // Rows are variable height: a parlay expands to list its legs vertically below the
    // header, on tight rows so it doesn't run long.
    const PLEG_ROW = 40, PHEAD_H = 84;
    const cardH = bets.map(b => (b.legs && b.legs.length) ? (PHEAD_H + b.legs.length * PLEG_ROW + 14) : (rowH - 12));
    const CH = Math.max(1080, listTop + cardH.reduce((s, h) => s + h + 12, 0) + 130);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = CH;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, CH);
    brand(ctx, 78, 'Bet & CLV Tracker', logo);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = TXT; ctx.font = '800 60px ' + COND;
    ctx.fillText(clip(ctx, pkPossessive(data.name) + (data.results ? ' results' : ' card'), W - 128), 64, 158);
    ctx.font = '400 32px ' + SANS; ctx.fillStyle = MUT;
    ctx.fillText(clip(ctx, [data.eventName, data.eventDate, bets.length + ' bet' + (bets.length === 1 ? '' : 's')].filter(Boolean).join('   ·   '), W - 128), 64, 208);
    // Own line rather than tacked onto the subtitle — a billed event name plus the
    // date already fills that row, and clipping the stake would be worse than a
    // second line. Numbers carry the weight; the return greens.
    let rx = 64;
    const seg = (t, font, col) => { ctx.font = font; ctx.fillStyle = col; ctx.fillText(t, rx, 258); rx += ctx.measureText(t).width; };
    const SEG_L = '400 29px ' + SANS, SEG_N = '800 34px ' + COND;
    if (data.results) {
      // Settled card: the line that matters is how it went.
      const up = (data.units || 0) > 0, dn = (data.units || 0) < 0;
      seg(data.record || '0-0', SEG_N, TXT);
      seg('   ·   ', SEG_L, MUT);
      seg((up ? '+' : '') + uFmt(data.units || 0) + 'u', SEG_N, up ? ACC : (dn ? BT_RED : TXT));
      if (data.roi != null) {
        seg('   ·   ', SEG_L, MUT);
        seg((data.roi > 0 ? '+' : '') + data.roi.toFixed(1) + '% ROI', SEG_N, data.roi > 0 ? ACC : (data.roi < 0 ? BT_RED : TXT));
      }
    } else {
      seg('Risking ', SEG_L, MUT);
      seg(uFmt(risked) + 'u', SEG_N, TXT);
      seg(' to win ', SEG_L, MUT);
      seg(uFmt(toWin) + 'u', SEG_N, ACC);
    }
    ctx.strokeStyle = LINE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(64, 286); ctx.lineTo(W - 64, 286); ctx.stroke();

    let y = listTop;
    bets.forEach((b, i) => {
      const isParlay = !!(b.legs && b.legs.length);
      const h = cardH[i];
      roundRect(ctx, 64, y, W - 128, h, 12); ctx.fillStyle = CARD; ctx.fill();
      // Avatars, left. Two discs overlap slightly with a "vs" beneath them. A parlay has
      // no single face — its header skips the avatar and lists its legs below instead.
      const pics = imgs[i] || [], names = (b.names || []);
      const cy = isParlay ? (y + 44) : (y + h / 2);       // header-row center
      let tx = 96;
      if (!isParlay && pics.length > 1) {
        // Two faces: smaller discs, or the pair eats the row and squeezes the pick.
        const r = 28, c1 = 96 + r, c2 = 96 + r * 2 + 14;
        avatar(ctx, pics[0], c1, cy - 10, r, initialsOf(names[0]), LINE);
        avatar(ctx, pics[1], c2, cy - 10, r, initialsOf(names[1]), LINE);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '700 20px ' + COND; ctx.fillStyle = MUT;
        ctx.fillText('VS', (c1 + c2) / 2, cy + r + 12);
        tx = c2 + r + 22;
      } else if (!isParlay && pics.length === 1) {
        const r = 38;
        avatar(ctx, pics[0], 96 + r, cy, r, initialsOf(names[0]), LINE);
        tx = 96 + r * 2 + 22;
      }
      const right = W - 96;
      const oStr = b.odds > 0 ? '+' + b.odds : String(b.odds);
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      let oW;
      // Baselines 42px apart (was 32) so a descender can't reach the line below.
      if (data.results) {
        // Settled: lead with how it went, price demoted underneath.
        const won = b.status === 'won', lost = b.status === 'lost';
        const rStr = won ? '+' + uFmt(b.profit) + 'u' : lost ? uFmt(b.profit) + 'u' : (b.status === 'void' ? 'Void' : '—');
        ctx.font = '800 46px ' + COND; ctx.fillStyle = won ? ACC : lost ? BT_RED : MUT;
        ctx.fillText(rStr, right, cy - 16);
        oW = ctx.measureText(rStr).width;
        ctx.font = '400 26px ' + SANS; ctx.fillStyle = MUT;
        ctx.fillText(oStr + ' · ' + b.stake + 'u', right, cy + 26);
        oW = Math.max(oW, ctx.measureText(oStr + ' · ' + b.stake + 'u').width);
      } else {
        ctx.font = '800 46px ' + COND; ctx.fillStyle = ACC;
        ctx.fillText(oStr, right, cy - 16);
        oW = ctx.measureText(oStr).width;
        ctx.font = '400 26px ' + SANS; ctx.fillStyle = MUT;
        ctx.fillText(b.stake + 'u', right, cy + 26);
      }
      const maxW = right - tx - Math.max(oW, 60) - 28;
      ctx.textAlign = 'left';
      ctx.font = '800 42px ' + COND; ctx.fillStyle = TXT;
      ctx.fillText(clip(ctx, b.pick || '', maxW), tx, cy - 16);
      // A normal bet keeps its match/book subtitle. A parlay drops the event line
      // and lays the legs out 2-up (small avatar + pick) to stay compact instead.
      if (!isParlay) {
        ctx.font = '400 27px ' + SANS; ctx.fillStyle = MUT;
        ctx.fillText(clip(ctx, (b.match || '') + (b.book ? '   ·   ' + b.book : ''), maxW), tx, cy + 26);
      } else {
        const lg = legImgs[i] || [], legsTop = y + PHEAD_H;
        // Two overlapping avatars for a fight-level leg; every leg's text shifts by the
        // same amount whenever any leg on this slip has two, so the pick text stays aligned.
        const PAIR_STEP = 24;
        const anyTwo = b.legs.some(l => (l.slugs || []).length > 1);
        const tx2 = 96 + 15 + 15 + 14 + (anyTwo ? PAIR_STEP : 0);   // ax + r + 14, same math as below — needed before the loop for the book
        let legsEndX = tx2;
        ctx.font = '700 27px ' + COND;   // set before measuring, so clip()'s own measureText calls match what actually renders
        b.legs.forEach((l, j) => {
          const lcy = legsTop + j * PLEG_ROW + PLEG_ROW / 2 - 2;
          const r = 15, ax = 96 + r;
          const lpics = lg[j] || [], lnames = (l.names && l.names.length) ? l.names : [l.name];
          avatar(ctx, lpics[0], ax, lcy, r, initialsOf(lnames[0]), LINE);
          if (lpics.length > 1) avatar(ctx, lpics[1], ax + PAIR_STEP, lcy, r, initialsOf(lnames[1]), LINE);
          ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillStyle = '#c9ccd3';
          // A fight-level leg (total rounds, distance, etc.) has no fighter name in its
          // own pick text ("Over 2.5 rounds") and only one (arbitrary) fighter's avatar
          // drawn above — without the match prefix there'd be nothing on the card tying
          // the leg to a specific fight.
          const legTxt = (l.match ? l.match + ': ' : '') + (l.pick || '');
          const txt = clip(ctx, legTxt, (W - 96) - tx2);
          ctx.fillText(txt, tx2, lcy);
          legsEndX = Math.max(legsEndX, tx2 + ctx.measureText(txt).width);
        });
        // Book sits right after the legs on the same rough horizontal band and
        // vertically centered across the whole legs block — same "· Book" look and
        // proximity-to-the-content a straight bet's subtitle gets (that one trails
        // right after the match name; this one trails right after the longest leg),
        // not pinned out at the card's far-right margin next to the odds/stake.
        if (b.book) {
          const legsCenterY = legsTop + (b.legs.length * PLEG_ROW) / 2 - 2;
          const bx = legsEndX + 18;
          ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.font = '400 27px ' + SANS; ctx.fillStyle = MUT;
          ctx.fillText(clip(ctx, '· ' + b.book, (W - 96) - bx), bx, legsCenterY);
        }
      }
      ctx.textBaseline = 'alphabetic';
      y += h + 12;
    });
    ctx.font = '400 23px ' + SANS; ctx.fillStyle = FOOT; ctx.textAlign = 'center';
    ctx.fillText('Tracked on gillylab.com', W / 2, CH - 60);
    ctx.textAlign = 'left';
    return cv;
  }

  /* ── The Climb ───────────────────────────────────────────────────────────
     A finished run: the two records, where you peaked, and how the fights
     actually ended. Square, because it's a scoreboard, not a bracket.

     It lives HERE rather than in prototypes/the-climb.html for the reason this
     whole file exists: index.html is the single source of truth for GL_SHEET, and
     gen-gl-sheet.cjs generates the copy that standalone pages load. A share sheet
     forked into the prototype would drift from the app's within a week — the
     generator's own header says as much ("Generated (not forked) so the two can
     never drift"). The prototype loads ../gl-sheet.js exactly like /pickem loads
     /gl-sheet.js.  */
  // The Climb's end screen, as a card. It follows endBox() beat for beat — big
  // coloured verdict, the three records, the best win, W/L by method, then the
  // fight list — because that IS the design the player just reacted to. The first
  // version invented its own layout (a "FINISHED AS" hero, a 2x2 tile grid, wins
  // only) and told the same story in a different voice, which is how the picture
  // ends up disagreeing with the page.
  const CLIMB_RED = '#ff5a3d';
  async function drawClimb(d) {
    await fontsReady();
    const logo = await loadBrandLogo();
    // HEIGHT FOLLOWS THE RUN. A fixed 1350 looked right at nine fights and left a
    // 210px hole under a five-fight run — and a five-fight run is a fighter who got
    // CUT, which is exactly when the card shouldn't look like it lost its footing.
    // Floor of 1080 so a two-fight disaster is still a card and not a strip.
    const LIST_TOP = 828, ROW_H = 48, FOOT = 150;
    const rows = (d.log || []).slice(0, 9);
    const CH = Math.max(1080, LIST_TOP + rows.length * ROW_H + FOOT);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = CH;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, CH);
    brand(ctx, 78, 'The Climb', logo);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';

    const win = !!d.champ, hero = win ? ACC : CLIMB_RED;

    // THE VERDICT — the page's own .big line, at the size it deserves, in two
    // colours: the word in the result's colour, the rest in white.
    //
    // MEASURED AND FITTED, NOT HARD-CODED AT 104px. Two things move its width and
    // neither is under this function's control: WHAT it says ("CHAMPION. You did
    // it." is half again as wide as "CUT. 5 losses.") and WHICH FACE it lands in
    // (if Barlow Condensed hasn't loaded, the fallback sans is ~35% wider and the
    // line runs off the 1080 canvas and gets clipped — which is the bug this was
    // reported as). Shrink until it fits; a slightly smaller headline is nobody's
    // problem, a headline missing its last three words is.
    let vSize = 104;
    const verdictW = () => {
      ctx.font = '800 ' + vSize + 'px ' + COND;
      return ctx.measureText(d.verdict || '').width +
             ctx.measureText(' ' + (d.verdictSub || '')).width;
    };
    while (vSize > 52 && verdictW() > W - 128) vSize -= 2;
    ctx.font = '800 ' + vSize + 'px ' + COND;
    const vw = ctx.measureText(d.verdict || '').width;
    ctx.fillStyle = hero;
    ctx.fillText(d.verdict || '', 64, 190);
    ctx.fillStyle = TXT;
    ctx.fillText(' ' + (d.verdictSub || ''), 64 + vw, 190);
    // The archetype used to live HERE, as the second of four items in this muted
    // line — recorded but invisible, which is not what it's for. It's the one thing
    // on the card that says who you built rather than what happened to him, so it
    // gets its own titled row below. This line is context: where, how long, how old.
    ctx.font = '400 27px ' + SANS; ctx.fillStyle = MUT;
    ctx.fillText(clip(ctx, [d.division, d.fights + ' fights', 'age ' + d.age]
      .filter(Boolean).join('   ·   '), W - 128), 64, 236);

    // STYLE and SIGNATURE — titled apart, gold, sharing one row. They were merged under a
    // single "ARCHETYPE" label ("Knockout artist · Submission Ace") which read as one thing
    // and left it unclear which name was the build and which was the ability (playtest). Now
    // the style (how you fight, from your stats) is labelled on the left and the signature
    // (the edge you picked) on the right, each with its own heading.
    roundRect(ctx, 64, 272, W - 128, 76, 12); ctx.fillStyle = CARD; ctx.fill();
    const _hasSig = !!d.signature;
    ctx.textAlign = 'left';
    ctx.font = '700 20px ' + COND; ctx.fillStyle = MUT; ctx.fillText('FIGHTING STYLE', 96, 304);
    ctx.font = '800 34px ' + COND; ctx.fillStyle = AMB;
    ctx.fillText(clip(ctx, d.style || '—', _hasSig ? (W/2 - 150) : (W - 220)), 96, 338);
    if (_hasSig) {
      ctx.textAlign = 'right';
      ctx.font = '700 20px ' + COND; ctx.fillStyle = MUT; ctx.fillText('SIGNATURE ABILITY', W - 96, 304);
      ctx.font = '800 34px ' + COND; ctx.fillStyle = AMB;
      ctx.fillText(clip(ctx, d.signature, W/2 - 150), W - 96, 338);
    }
    ctx.textAlign = 'left';

    // THE THREE RECORDS, in the end screen's order and wording.
    roundRect(ctx, 64, 364, W - 128, 150, 16); ctx.fillStyle = CARD; ctx.fill();
    const cols = [['PRO RECORD', d.pro, TXT], ['UFC RECORD', d.ufc, win ? ACC : TXT],
                  ['PEAK', d.peakLabel, win ? AMB : TXT]];
    cols.forEach(([lab, val, col], i) => {
      const x = 96 + i * ((W - 192) / 3);
      ctx.font = '700 22px ' + COND; ctx.fillStyle = MUT; ctx.fillText(lab, x, 418);
      ctx.font = '800 58px ' + COND; ctx.fillStyle = col;
      ctx.fillText(String(val || '—'), x, 482);
    });

    ctx.font = '400 26px ' + SANS; ctx.fillStyle = '#c9ccd3';
    ctx.fillText(clip(ctx, d.bestWin || '', W - 128), 64, 558);

    // BY METHOD — W and L, the same little table the end screen prints.
    let y = 620;
    ctx.font = '700 24px ' + COND; ctx.fillStyle = MUT;
    ctx.fillText('BY METHOD', 64, y);
    ctx.textAlign = 'right';
    ctx.fillText('W', W - 150, y); ctx.fillText('L', W - 72, y);
    ctx.textAlign = 'left';
    y += 16;
    for (const m of (d.byMethod || [])) {
      y += 46;
      ctx.font = '400 27px ' + SANS; ctx.fillStyle = TXT; ctx.fillText(m.label, 64, y);
      ctx.textAlign = 'right'; ctx.font = '700 30px ' + COND;
      ctx.fillStyle = m.w ? ACC : MUT; ctx.fillText(String(m.w), W - 150, y);
      ctx.fillStyle = m.l ? CLIMB_RED : MUT; ctx.fillText(String(m.l), W - 72, y);
      ctx.textAlign = 'left';
    }

    // THE RECORD — the part people screenshot. Newest first, capped so the card
    // stays readable; the count says what's missing rather than pretending.
    y = LIST_TOP;
    const hidden = (d.log || []).length - rows.length;
    ctx.font = '700 24px ' + COND; ctx.fillStyle = MUT;
    ctx.fillText('THE RUN' + (hidden ? '   (LAST ' + rows.length + ' OF ' + (d.log || []).length + ')' : ''), 64, y);
    for (const f of rows) {
      y += ROW_H;
      roundRect(ctx, 64, y - 34, W - 128, 42, 8); ctx.fillStyle = '#16181d'; ctx.fill();
      ctx.font = '800 26px ' + COND; ctx.fillStyle = f.won ? ACC : CLIMB_RED;
      ctx.fillText(f.won ? 'W' : 'L', 84, y);
      ctx.font = '400 22px ' + SANS; ctx.fillStyle = MUT; ctx.fillText(f.method, 118, y);
      // The champion's gold C, same mark the log uses.
      const rx = 196;
      if (f.champ) {
        roundRect(ctx, rx, y - 22, 26, 26, 5); ctx.fillStyle = AMB; ctx.fill();
        ctx.font = '800 18px ' + COND; ctx.fillStyle = '#1a1204';
        ctx.textAlign = 'center'; ctx.fillText('C', rx + 13, y - 3); ctx.textAlign = 'left';
      } else {
        ctx.font = '400 22px ' + SANS; ctx.fillStyle = MUT;
        ctx.fillText(f.rank, rx, y);
      }
      ctx.font = '500 26px ' + SANS; ctx.fillStyle = TXT;
      ctx.fillText(clip(ctx, f.opp, W - 128 - 240 - 130), 242, y);
      ctx.textAlign = 'right'; ctx.font = '400 24px ' + SANS; ctx.fillStyle = MUT;
      ctx.fillText(f.ml, W - 88, y); ctx.textAlign = 'left';
    }

    ctx.font = '400 23px ' + SANS; ctx.fillStyle = FOOT; ctx.textAlign = 'center';
    ctx.fillText('Build a fighter. Climb the real rankings. Win the belt.', W / 2, CH - 96);
    ctx.fillText('gillylab.com/theclimb', W / 2, CH - 56);
    ctx.textAlign = 'left';
    return cv;
  }

  /* ── MATCHUP HUB SHEETS: striking + grappling ────────────────────────────
     One card per tab of the deep dive, at 1080x1920 — the story cut, the same
     shape drawMatchup uses by DEFAULT and for the same reason it gives there:
     it is the only one that can carry the analysis at a size worth reading.

     THEY WERE 1350 AND EVERYTHING WAS TOO SMALL. 4:5 is the feed maximum and it
     is the right shape for a card with three sections; these have four, and the
     striking one has to hold two 3x3 cross-tabs whose cells carry two numbers
     each. At 1350 the type was shrunk until it fitted, which is the wrong end of
     the trade — the cells were 62px with 17px sample counts. Going to 1920 buys
     570px, which is what pays for the bigger type AND the defensive section.
     Height is the cheap axis: a story scrolls, a feed crop does not.

     GRAPPLING STAYS AT 1350. Six rows and a blurb compose well at 4:5, and the
     in-between heights are a trap: Instagram crops a feed post to 4:5, so a 1600
     card would silently lose its bottom row. 1350 or 1920, nothing between.

     EVERY OUTSIDE DEPENDENCY IS typeof-GUARDED, and that is not defensive
     habit — gen-gl-sheet.cjs slices this module out and serves it as
     gl-sheet.js to the FREE pages (/pickem, /theclimb), where _ddGrid, mhNorm
     and FIGHT_GRID do not exist. drawMatchup already does this with
     renderMatchupBreakdown. An unguarded reference here would throw on a page
     that has nothing to do with this feature.  */
  const _sgGrid  = (n) => (typeof _ddGrid === 'function') ? _ddGrid(n) : null;
  const _sgRead  = (A, B, n1, n2, d) => (typeof ddRead === 'function') ? ddRead(A, B, n1, n2, d) : '';
  const _sgNorm  = (n, m, i) => (typeof mhNorm === 'function') ? mhNorm(n, m, i) : null;
  const _sgGI    = (p, t) => ['dist','clinch','ground'].indexOf(p)*3 + ['head','body','leg'].indexOf(t);
  const SG_FLOOR = 25;   // mirrors _MH_FLOOR: under 25 thrown, a cell has no rate worth shading

  // The read, in the same green-tinted block the modal uses, so the card and the
  // panel it came from are recognisably the same thing.
  function sgRead(ctx, text, y) {
    const x = 64, w = W - 128;
    ctx.font = '400 27px ' + SANS;
    const lines = wrap(ctx, text, w - 44).slice(0, 3);
    const h = 34 + lines.length * 36;
    roundRect(ctx, x, y, w, h, 12);
    ctx.fillStyle = hexA(ACC, 0.07); ctx.fill();
    ctx.strokeStyle = hexA(ACC, 0.22); ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = TXT; ctx.font = '400 27px ' + SANS;
    lines.forEach((ln, i) => ctx.fillText(ln, x + 22, y + 40 + i * 36));
    return y + h + 18;
  }

  // The hub's signature row: label centred, values outside, bars growing OUT from
  // the middle so the longer side is the message before you read a digit. `accA`/
  // `accB` light the accent, and are passed in already gated — the card never
  // decides on its own that a gap is real.
  // `S` — a scale on the vertical rhythm and the type. 1 is the original, which is
  // what the GRAPPLING card uses and must keep: it was signed off as-is, and the one
  // time I scaled it up the six rows ran past the footer and printed "REVERSALS"
  // through "gillylab.com". The striking card is 1920 and passes 1.3.
  //
  // A scale rather than two copies of this function, because two copies of a layout
  // is two layouts, and they drift. Width does NOT scale — the canvas is 1080 either
  // way, so only the rhythm and the type have anywhere to go.
  function sgBar(ctx, label, txtA, txtB, subA, subB, fracA, fracB, y, accA, accB, S) {
    S = S || 1;
    const px = (n) => Math.round(n * S);
    ctx.textAlign = 'center'; ctx.font = '400 ' + px(21) + 'px ' + SANS; ctx.fillStyle = MUT;
    ctx.fillText(String(label).toUpperCase(), W / 2, y);
    const vy = y + px(40);
    ctx.textAlign = 'left';  ctx.font = '700 ' + px(36) + 'px ' + COND; ctx.fillStyle = accA ? ACC : TXT;
    ctx.fillText(txtA, 64, vy);
    ctx.textAlign = 'right'; ctx.fillStyle = accB ? ACC : TXT;
    ctx.fillText(txtB, W - 64, vy);
    if (subA || subB) {
      ctx.font = '400 ' + px(20) + 'px ' + SANS; ctx.fillStyle = FOOT;
      ctx.textAlign = 'left';  if (subA) ctx.fillText(subA, 64, vy + px(26));
      ctx.textAlign = 'right'; if (subB) ctx.fillText(subB, W - 64, vy + px(26));
    }
    const gap = 18, half = 268, bh = px(12), by = y + px(16);
    const lx = W / 2 - gap - half, rx = W / 2 + gap;
    roundRect(ctx, lx, by, half, bh, 6); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
    roundRect(ctx, rx, by, half, bh, 6); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
    // A TRUE ZERO DRAWS NOTHING. The floor was Math.max(4, …), which gave Brahimaj's
    // 0 reversals a 4px nub — a bar, however small, says "some". The floor exists so
    // a small-but-real value stays visible; it must not manufacture one.
    const barW = (f) => { const v = Math.max(0, Math.min(1, f)); return v > 0 ? Math.max(4, half * v) : 0; };
    const wa = barW(fracA), wb = barW(fracB);
    // Left bar grows leftward from the centre; right bar grows rightward.
    if (wa) { roundRect(ctx, lx + half - wa, by, wa, bh, 6);
              ctx.fillStyle = accA ? ACC : 'rgba(255,255,255,0.34)'; ctx.fill(); }
    if (wb) { roundRect(ctx, rx, by, wb, bh, 6);
              ctx.fillStyle = accB ? ACC : 'rgba(255,255,255,0.34)'; ctx.fill(); }
    ctx.textAlign = 'left';
    return y + (subA || subB ? 96 : 80);
  }
  // sectionTitle() is drawMatchup's, sized for its sheet. Same `S` as sgBar so the
  // headings grow with the rows they head — a 29px heading over 48px numbers reads
  // as a caption, not a section.
  function sgTitle(ctx, t, y, S) {
    S = S || 1;
    ctx.strokeStyle = LINE; ctx.lineWidth = 1;
    const ly = y - Math.round(40.5 * S) - 0.5;
    ctx.beginPath(); ctx.moveTo(64, ly); ctx.lineTo(W - 64, ly); ctx.stroke();
    ctx.font = '700 ' + Math.round(29 * S) + 'px ' + SANS; ctx.fillStyle = TXT;
    ctx.fillText(String(t).toUpperCase(), 64, y);
    return y + Math.round(30 * S);
  }

  // The 3x3 cross-tab, shaded against the fighter's own division exactly as the
  // modal shades it — same mhNorm, same floor, same capped z. It is the one thing
  // on the striking tab that no other view in the product shows, so a striking
  // card without it would be a card of the parts that aren't the point.
  // `showLabels` — the DIST/CLIN/GRND rail down the left.
  //
  // ONLY THE LEFT GRID GETS IT, and not to save ink: at 420px wide the right grid's
  // rail was right-aligned into x-12, which put "DIST" straight through the LEFT
  // grid's LEG column — the label sat against Magny's 71% like a caption for it.
  // The two grids share the same rows by construction, so one rail labels both; the
  // second was always redundant, and redundant furniture is what collided.
  function sgGrid(ctx, G, name, x, y, w, showLabels) {
    const cw = w / 3, rh = 84;
    ctx.textAlign = 'center';
    ctx.font = '700 25px ' + SANS; ctx.fillStyle = MUT;
    ['HEAD','BODY','LEG'].forEach((t, i) => ctx.fillText(t, x + cw * i + cw / 2, y));
    let yy = y + 16;
    [['dist','DIST'],['clinch','CLIN'],['ground','GRND']].forEach(([p, plabel]) => {
      if (showLabels) {
        ctx.textAlign = 'right'; ctx.font = '700 22px ' + SANS; ctx.fillStyle = FOOT;
        ctx.fillText(plabel, x - 14, yy + rh / 2 + 7);
      }
      ['head','body','leg'].forEach((t, ci) => {
        const i = _sgGI(p, t), c = G.cells[i];
        const n = c[1], thin = n < SG_FLOOR, r = n ? c[0] / n : 0;
        const b = thin ? null : _sgNorm(name, 'acc', i);
        let bg = 'rgba(255,255,255,0.03)';
        if (b && b.spread) {
          const z = Math.max(-1, Math.min(1, ((r - b.med) / b.spread) / 2));
          bg = z >= 0 ? 'rgba(0,230,104,' + (0.06 + 0.44 * z).toFixed(3) + ')'
                      : 'rgba(255,64,64,' + (0.06 + 0.34 * (-z)).toFixed(3) + ')';
        }
        const cx = x + cw * ci + 4, cy = yy + 4, cwid = cw - 8, chh = rh - 8;
        roundRect(ctx, cx, cy, cwid, chh, 9); ctx.fillStyle = bg; ctx.fill();
        if (thin) { ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1; ctx.stroke(); }
        ctx.textAlign = 'center';
        // TEXT ON A TILE IS NOT TEXT ON THE BACKGROUND, AND THE PALETTE HAS TO KNOW.
        //
        // The sample line was FOOT (#6f727a) — a mid grey chosen against the near
        // black canvas, and unreadable the moment the tile behind it goes bright
        // green. That is the SAME bug the modal was reported for ("her ground
        // accuracy shows 86%, but the total strikes are totally unreadable"), and
        // the modal already fixed it: .mh-gc b is #fff and .mh-gc i is
        // rgba(255,255,255,0.72). I built this grid and reached for the canvas
        // greys instead of copying the answer sitting in the CSS.
        //
        // White with alpha survives both ends of the scale — the tile ranges from
        // 6% to 50% green and 6% to 40% red, and nothing in that range is light
        // enough to fight white. A fixed grey only ever works on one background.
        //
        // An empty cell says nothing rather than "0%", which would read as a
        // measured zero instead of the absence it is. Same rule as the modal.
        ctx.font = '700 38px ' + COND;
        ctx.fillStyle = !n ? FOOT : (thin ? 'rgba(255,255,255,0.60)' : '#fff');
        ctx.fillText(n ? Math.round(r * 100) + '%' : '·', cx + cwid / 2, cy + 38);
        ctx.font = '400 23px ' + SANS;
        ctx.fillStyle = thin ? MUT : 'rgba(255,255,255,0.72)';
        ctx.fillText(n ? c[0] + '/' + n : '—', cx + cwid / 2, cy + 65);
      });
      yy += rh;
    });
    ctx.textAlign = 'left';
    return yy;
  }

  // Shared top: brand, date, avatars, names, records. Returns the y to build from.
  //
  // HEIGHT IS PER SHEET, and the two differ on purpose. Grappling is six rows and
  // reads well at the 4:5 feed maximum; striking has to carry two 3x3 cross-tabs
  // AND the defensive lanes, which do not fit there at a size worth reading. The
  // in-between sizes are the trap: Instagram crops a feed post to 4:5, so a 1600
  // card would lose its bottom. 1350 or 1920, nothing else.
  async function sgHead(nameA, nameB, info, kicker, CH, R) {
    await fontsReady();
    const a = meta(nameA), b = meta(nameB);
    const [imgA, imgB, logo] = await Promise.all([loadImg(a.slug), loadImg(b.slug), loadBrandLogo()]);
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = CH;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, CH);
    brand(ctx, 84, kicker, logo);
    const sub = [(info && info.weightClass) || '', (info && info.date) || ''].filter(Boolean).join(' · ');
    if (sub) { ctx.font = '400 26px ' + SANS; ctx.fillStyle = MUT; ctx.fillText(sub, 64, 122); }
    // showForm=false: the win/loss chips are a fact about the career, and these two
    // cards are about one department of one fight.
    const [colA, colB] = champColors(a.rank, b.rank);
    const y = versusBlock(ctx, a, b, imgA, imgB, 158, R || 46, colA, colB, false);
    return { cv, ctx, CH, y };
  }

  async function drawStriking(nameA, nameB, info) {
    const A = _sgGrid(nameA), B = _sgGrid(nameB);
    if (!A || !B) throw new Error('No striking breakdown available for this bout.');
    // S=1.3 — this card has 1920 to spend and four sections to fill, so the type can
    // go where the grappling card's could not.
    const S = 1.3;
    const { cv, ctx, CH, y: y0 } = await sgHead(nameA, nameB, info, (info && info.event) || 'UFC', 1920, 54);
    let y = y0 + 10;

    // NO READ BLOCK ON THIS CARD. It is the one thing here that also appears, word
    // for word, at the top of the panel the reader just came from — and it cost
    // ~140px of a budget that the grids and the defensive lanes both wanted. The
    // sections below ARE the read, in the form a card is good at. The grappling
    // card keeps its blurb: it has the room, and its numbers are less self-evident.

    // WHERE THE FIGHT HAPPENS — share of everything they throw. No accent: a share
    // has no direction (see the modal).
    //
    // THE BAR IS THE PERCENTAGE, same as the modal. This scaled to the larger of the
    // two, so an 11% clinch share drew a full-width bar — the bar answering "who
    // does this more?" beside a number answering "how much?". Absolute keeps the
    // three rows comparable to each other, which is the section's whole point: they
    // are shares of one man's output and they sum to 100.
    y = sgTitle(ctx, 'Where the fight happens', y + Math.round(44*S), S) + Math.round(14*S);
    const tot = (G) => G.cells.reduce((s, c) => s + c[1], 0) || 1;
    const tA = tot(A), tB = tot(B);
    [[0, 'At range'], [1, 'In the clinch'], [2, 'On the ground']].forEach(([g, lab]) => {
      const ra = (A.cells[g*3][1] + A.cells[g*3+1][1] + A.cells[g*3+2][1]) / tA;
      const rb = (B.cells[g*3][1] + B.cells[g*3+1][1] + B.cells[g*3+2][1]) / tB;
      y = sgBar(ctx, lab, Math.round(ra*100) + '%', Math.round(rb*100) + '%', null, null, ra, rb, y, false, false, S);
    });

    // HOW WELL IT LANDS — the cross-tab, per fighter, shaded against his division.
    y = sgTitle(ctx, 'How well it lands', y + Math.round(48*S), S) + Math.round(30*S);
    const gw = 420;
    ctx.textAlign = 'center'; ctx.font = '700 32px ' + COND; ctx.fillStyle = TXT;
    const lastA = (typeof _ddLast === 'function') ? _ddLast(nameA) : nameA;
    const lastB = (typeof _ddLast === 'function') ? _ddLast(nameB) : nameB;
    ctx.fillText(clip(ctx, String(lastA).toUpperCase(), gw), 108 + gw/2, y);
    ctx.fillText(clip(ctx, String(lastB).toUpperCase(), gw), W - 84 - gw/2, y);
    ctx.textAlign = 'left';
    const gy = y + 36;
    sgGrid(ctx, A, nameA, 108, gy, gw, true);          // the rail labels both grids
    const gEnd = sgGrid(ctx, B, nameB, W - 84 - gw, gy, gw, false);
    y = gEnd + 40;
    ctx.textAlign = 'center'; ctx.font = '400 24px ' + SANS; ctx.fillStyle = FOOT;
    ctx.fillText('accuracy by position and target · shaded vs the division median', W / 2, y);
    ctx.textAlign = 'left';

    // WHAT LANDS ON THEM — the striking tab's fourth section, and the reason this
    // card is 1920 rather than 1350. GRADED, NOT COMPARED, and the accent runs
    // BACKWARDS because the number is a beating: below your own division's median is
    // the good end. Two verdicts side by side, not a contest — the same rule as the
    // modal. Getting it the other way up would paint the best defender on the card
    // red, which is how the very first cut of this grid behaved.
    const LANES = [['dist','head','Head at range'],['dist','body','Body at range'],
                   ['dist','leg','Leg kicks'],['ground','head','Ground strikes']];
    const rows = [];
    for (const [p, t, lab] of LANES) {
      const i = _sgGI(p, t), ca = A.cellsD[i], cb = B.cellsD[i];
      if (ca[1] < SG_FLOOR && cb[1] < SG_FLOOR) continue;   // nothing measured either side
      rows.push([lab, i, ca, cb]);
    }
    if (rows.length) {
      // The heading is drawn INSIDE the room check, not before it. The 1350 version
      // printed "WHAT LANDS ON THEM" over empty canvas because the budget was
      // computed after the title was already on the page.
      // 62*S, not 74*S — these rows carry no subs any more, so they are the short
      // kind. Budgeting with the tall figure would have hidden a row that fits.
      const need = Math.round(92*S) + Math.round(62*S);                       // title + one row, the minimum worth printing
      if (CH - 100 - y >= need) {
        y = sgTitle(ctx, 'What lands on them', y + Math.round(50*S), S) + Math.round(14*S);
        const room = Math.floor((CH - 100 - y) / Math.round(62*S));
        for (const [lab, i, ca, cb] of rows.slice(0, Math.max(0, room))) {
          const ra = ca[1] ? ca[0]/ca[1] : 0, rb = cb[1] ? cb[0]/cb[1] : 0;
          const nA = ca[1] >= SG_FLOOR ? _sgNorm(nameA, 'allow', i) : null;
          const nB = cb[1] >= SG_FLOOR ? _sgNorm(nameB, 'allow', i) : null;
          const gA = (typeof _mhGrade === 'function') ? _mhGrade(ra, ca[1], nA, true) : null;
          const gB = (typeof _mhGrade === 'function') ? _mhGrade(rb, cb[1], nB, true) : null;
          // PERCENTAGES ONLY. The landed/thrown counts came off: this section is
          // four rows of one comparison, and "372/1214" under a 31% was answering a
          // question nobody asks of a share sheet. The grid above still carries its
          // samples, where the floor makes them load-bearing — here they were
          // furniture. Dropping them also shortens the row from 96px to 81px, which
          // is why all four lanes now fit.
          y = sgBar(ctx, lab,
            ca[1] < SG_FLOOR ? '—' : Math.round(ra*100) + '%',
            cb[1] < SG_FLOOR ? '—' : Math.round(rb*100) + '%',
            null, null,
            ra, rb, y, gA === 'w', gB === 'w', S);
        }
      }
    }

    // THERE IS NO "WHAT LANDS ON THEM" ON THIS CARD, AND IT IS NOT AN OVERSIGHT.
    // I added it, because the card LOOKED about a quarter empty. Measured, on a
    // 1350 canvas: content ends at y=1142 and the footer sits at 1310, so the real
    // slack is 116px. A section title costs 92 and one row costs 62 — 154 minimum.
    // It does not fit, and the version that "fitted" printed the heading with zero
    // rows under it, because the row budget evaluated to 0 AFTER the title was
    // already drawn.
    //
    // 116px above a footer is padding, not a hole. The eyeball said 25% empty off a
    // scaled preview; the arithmetic said 8.6%. If this card ever must carry the
    // defensive lanes, the honest way is the 1080x1920 story cut — not shrinking the
    // grid, which is the one thing on the striking tab no other view shows.
    footer(ctx, CH);
    return cv;
  }

  async function drawGrappling(nameA, nameB, info) {
    const A = _sgGrid(nameA), B = _sgGrid(nameB);
    if (!A || !B) throw new Error('No grappling breakdown available for this bout.');
    // STAYS AT 1350, AND THE SCALE IS ARITHMETIC, NOT TASTE.
    //
    // Dropping the blurb frees ~124px, and that plus the 34px of slack it already
    // had is the entire budget for bigger type. Traced against a footer at 1310:
    //     S=1.30  content ends 1368   overflows by 98
    //     S=1.20  content ends 1309   overflows by 39
    //     S=1.15  content ends 1275   overflows by 5
    //     S=1.10  content ends 1241   fits, 29px spare
    // So 1.10. I had shipped 1.30 by eye and it printed "REVERSALS" straight through
    // "gillylab.com · not betting advice" with the last row hanging off the canvas —
    // which is what a layout does when nobody counts.
    const S = 1.1;
    const { cv, ctx, CH, y: y0 } = await sgHead(nameA, nameB, info, (info && info.event) || 'UFC', 1350, 46);
    let y = y0 + 8;
    // No read block: it is the one thing on this card that also sits, word for word,
    // at the top of the panel the reader just came from, and it was the ~124px the
    // numbers wanted. Same call as the striking card.

    // Per 15 minutes, not per fight — the same exposure the modal and the profile
    // page use. A card that said "per fight" would disagree with both.
    const exp = (G) => (G.cage > 0 ? G.cage / 900 : (G.sFights || 1));
    const per15 = A.cage > 0 && B.cage > 0;
    const eA = per15 ? A.cage / 900 : (A.sFights || 1), eB = per15 ? B.cage / 900 : (B.sFights || 1);
    const unit = per15 ? '/15min' : '/fight';
    const mins = (s) => Math.floor(s/60) + 'm ' + String(Math.round(s%60)).padStart(2,'0') + 's';
    const lead = (fn) => (typeof fn === 'function') ? fn : () => 0;
    const LP = lead(typeof _mhLeadProp === 'function' ? _mhLeadProp : null);
    const LR = lead(typeof _mhLeadRatio === 'function' ? _mhLeadRatio : null);

    y = sgTitle(ctx, 'Takedowns', y + Math.round(44*S), S) + Math.round(14*S);
    const tdLead = LP(A.tdL, A.tdA, B.tdL, B.tdA);
    y = sgBar(ctx, 'Takedowns landed',
      A.tdL + '/' + A.tdA, B.tdL + '/' + B.tdA,
      (A.tdA ? Math.round(A.tdL/A.tdA*100) + '% · ' : '') + (A.tdL/eA).toFixed(1) + unit,
      (B.tdA ? Math.round(B.tdL/B.tdA*100) + '% · ' : '') + (B.tdL/eB).toFixed(1) + unit,
      A.tdA ? A.tdL/A.tdA : 0, B.tdA ? B.tdL/B.tdA : 0, y, false, false, S);
    const sA = A.tdAgA ? (A.tdAgA-A.tdAgL)/A.tdAgA : 0, sB = B.tdAgA ? (B.tdAgA-B.tdAgL)/B.tdAgA : 0;
    const stLead = LP(A.tdAgA-A.tdAgL, A.tdAgA, B.tdAgA-B.tdAgL, B.tdAgA);
    y = sgBar(ctx, 'Takedowns stopped',
      (A.tdAgA-A.tdAgL) + '/' + A.tdAgA, (B.tdAgA-B.tdAgL) + '/' + B.tdAgA,
      A.tdAgA ? Math.round(sA*100) + '%' : 'never shot on',
      B.tdAgA ? Math.round(sB*100) + '%' : 'never shot on',
      sA, sB, y, false, false, S);

    // +70, and the reason is the same one that made it +52 at the old size:
    // sgTitle draws its hairline at y-48.5, and an sgBar carrying subs paints them
    // at prevY+82. Too small a gap and the rule goes straight through the "55%"
    // under Takedowns stopped, which is exactly what shipped at +30.
    y = sgTitle(ctx, 'Control', y + Math.round(58*S), S) + Math.round(14*S);
    const cA = A.ctrl / eA, cB = B.ctrl / eB, mC = Math.max(cA, cB, 1);
    const cLead = LR(cA, cB, 1.25);
    y = sgBar(ctx, 'Control time', mins(A.ctrl), mins(B.ctrl),
      mins(cA) + ' ' + (per15 ? 'per 15 min' : 'per fight'),
      mins(cB) + ' ' + (per15 ? 'per 15 min' : 'per fight'),
      cA/mC, cB/mC, y, false, false, S);
    const kA = A.ctrlAg / eA, kB = B.ctrlAg / eB, mK = Math.max(kA, kB, 1);
    // Not accented: a long bar here is time on your back.
    y = sgBar(ctx, 'Time spent under control', mins(A.ctrlAg), mins(B.ctrlAg),
      mins(kA) + ' ' + (per15 ? 'per 15 min' : 'per fight'),
      mins(kB) + ' ' + (per15 ? 'per 15 min' : 'per fight'),
      kA/mK, kB/mK, y, false, false, S);

    // Sparse — dropped entirely when both are zero rather than printed as 0 vs 0,
    // which reads as a measured tie instead of the absence it is.
    const ex = [['Submission attempts', A.sub, B.sub], ['Reversals', A.rev, B.rev]].filter(r => r[1] || r[2]);
    if (ex.length) {
      y = sgTitle(ctx, 'On the mat', y + Math.round(58*S), S) + Math.round(14*S);   // clears the subs above — see Control
      for (const [lab, va, vb] of ex) {
        const ra = va/eA, rb = vb/eB, m = Math.max(ra, rb, 0.01);
        const l = (typeof _mhLeadRate === 'function') ? _mhLeadRate(va, eA, vb, eB) : 0;
        y = sgBar(ctx, lab, String(va), String(vb),
          'in ' + A.sFights + ' fights', 'in ' + B.sFights + ' fights',
          ra/m, rb/m, y, false, false, S);
      }
    }
    footer(ctx, CH);
    return cv;
  }

  return {
    // Square card of the user's tracked record over the selected date range.
    betHistory: (data) => open(() => drawBetHistory(data || {}), 'gillylab-capper-card.png',
      'My verified betting record on gillylab.com'),
    // Square card of the pending bets on one upcoming event.
    betCard: (data) => open(() => drawBetCard(data || {}), 'gillylab-my-card.png',
      'My card on gillylab.com'),
    // SAVE PHOTO ONLY — null shareText, which drops the Share button (see open()).
    // Both of these live behind the paywall, so a shared link points at a door the
    // recipient cannot open; the image is the whole gift. Climb (below) is the one
    // free sheet that still keeps its share line — that link is how a Climb run
    // in a group chat brings someone in. Pick'em dropped its share line per
    // feedback; Save photo covers it now.
    // Full 1080x1920 by default. Pass 'portrait' for the lighter 4:5 feed cut.
    matchup: (a, b, info, fmt) => open(() => drawMatchup(a, b, info || {}, fmt),
      'gillylab-' + a.replace(/\s+/g, '-').toLowerCase() + '-vs-' + b.replace(/\s+/g, '-').toLowerCase() +
        (fmt === 'portrait' ? '-feed' : '') + '.png',
      null),
    sim: (a, b, result, rounds) => open(() => drawSim(a, b, result, rounds),
      'gillylab-sim-' + a.replace(/\s+/g, '-').toLowerCase() + '-vs-' + b.replace(/\s+/g, '-').toLowerCase() + '.png',
      null),
    // One condensed 4:5 card per matchup-hub tab. Paywalled, so null shareText —
    // Save photo only, same as matchup and sim.
    striking: (a, b, info) => open(() => drawStriking(a, b, info || {}),
      'gillylab-striking-' + a.replace(/\s+/g, '-').toLowerCase() + '-vs-' + b.replace(/\s+/g, '-').toLowerCase() + '.png',
      null),
    grappling: (a, b, info) => open(() => drawGrappling(a, b, info || {}),
      'gillylab-grappling-' + a.replace(/\s+/g, '-').toLowerCase() + '-vs-' + b.replace(/\s+/g, '-').toLowerCase() + '.png',
      null),
    // Square card of the user's pick'em selections for the featured event.
    // No shareText (null) — per feedback, Save photo is the only action
    // needed here; drops the Share button the same way matchup/sim/eventCard
    // already do (see open()'s own switch on shareText).
    pickem: (data) => open(() => drawPickem(data || {}),
      'gillylab-picks.png',
      null),
    // The full fight card (no picks) for the "Share this card" button on the
    // home page and the upcoming-events carousel.
    // No shareText (null, not a string) — per open()'s own switch, that's
    // what drops the Share button, leaving just Save photo / Close. Asked
    // for directly: the full-card poster doesn't need a Share-with-link
    // action the way Pick'em's free-page card does.
    eventCard: (data) => open(() => drawEventCard(data || {}),
      'gillylab-' + ((data && data.name) || 'fight-card').toString().replace(/\s+/g, '-').toLowerCase() + '.png',
      null),
    // Square card of a finished Climb run.
    climb: (data) => open(() => drawClimb(data || {}),
      'gillylab-the-climb.png',
      'I went ' + ((data && data.ufc) || '0-0') + ' on The Climb and finished as ' +
        ((data && data.shareRank) || 'unranked') + ' — gillylab.com'),
    close: close
  };
})();
if (typeof window !== 'undefined') window.GL_SHEET = GL_SHEET;
