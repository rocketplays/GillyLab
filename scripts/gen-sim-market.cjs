#!/usr/bin/env node
/* Simulator "vs market" data -> data/sim-market.json + data/sim-record.json.
 * Public, aggregate-only files read by the site simulator and /api/app/fight-sim.
 * Merge rule matches the site: live feed ML wins per book; manual ML only fills
 * books the feed lacks; method / double-chance props come from MANUAL_PROP_ODDS.
 * Only ENOENT is tolerated on optional inputs (CLAUDE.md #2). Run after grade step. */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = (f) => path.join(ROOT, 'data', f);

function readJSON(p, optional) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); }
  catch (e) { if (optional && e && e.code === 'ENOENT') return null; throw e; }
}
const SUFFIX = new Set(['jr', 'sr', 'ii', 'iii', 'iv', 'v']);
function norm(s) {
  return String(s == null ? '' : s).toLowerCase().normalize('NFD')
    .replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}
function tokens(s) { return norm(s).split(' ').filter((t) => t && !SUFFIX.has(t)); }
function pairId(a, b) { return [norm(a), norm(b)].sort().join('|'); }
function lastNameOf(name) {
  const parts = String(name || '').trim().split(/\s+/);
  while (parts.length > 1 && /^(jr|sr|ii|iii|iv|v)\.?$/i.test(parts[parts.length - 1])) parts.pop();
  return (parts[parts.length - 1] || '').toLowerCase();
}
const impl = (a) => (a < 0 ? -a / (-a + 100) : 100 / (a + 100));
function median(arr) {
  if (!arr.length) return null;
  const s = arr.slice().sort((x, y) => x - y); const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
const r4 = (x) => (x == null ? null : Math.round(x * 1e4) / 1e4);

const lite = readJSON(D('fighter-lite.json'));
const dbNames = Object.values((lite && lite.bySlug) || {}).map((f) => f && f.name).filter(Boolean);
const dbByNorm = new Map(dbNames.map((n) => [norm(n), n]));
function resolveDB(name) {
  const nn = norm(name);
  if (dbByNorm.has(nn)) return dbByNorm.get(nn);
  const t = tokens(name); if (!t.length) return null;
  const cands = dbNames.filter((dn) => { const dt = tokens(dn); return dt.length && (t.every((x) => dt.includes(x)) || dt.every((x) => t.includes(x))); });
  if (cands.length === 1) return cands[0];
  if (cands.length > 1) {
    const byLast = cands.filter((dn) => { const dt = tokens(dn); return dt[dt.length - 1] === t[t.length - 1]; });
    if (byLast.length === 1) return byLast[0];
  }
  return null;
}

function loadManualProps() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const open = html.indexOf('const MANUAL_PROP_ODDS = {');
  if (open < 0) throw new Error('MANUAL_PROP_ODDS not found in index.html');
  const close = html.indexOf('\n  };', open);
  if (close < 0) throw new Error('MANUAL_PROP_ODDS close not found');
  const objText = html.slice(open + 'const MANUAL_PROP_ODDS = '.length, close + 4).trim().replace(/;$/, '');
  const M = new Function('return (' + objText + ')')();
  const asOf = {}; let cur = null;
  for (const line of objText.split('\n')) {
    const h = /current prices,\s+([A-Z][a-z]{2})\s+(\d{1,2})\s+(\d{4})/.exec(line);
    if (h) cur = h[1] + ' ' + parseInt(h[2], 10) + ', ' + h[3];
    const k = /^\s{4}'([^']+)':\s*\{/.exec(line);
    if (k) asOf[k[1]] = cur;
  }
  const after = html.slice(close + 4, close + 4 + 20000);
  const re = /^\s*MANUAL_PROP_ODDS\['([^']+)'\]\s*=\s*MANUAL_PROP_ODDS\['([^']+)'\];/gm;
  let m;
  while ((m = re.exec(after))) if (M[m[2]]) { M[m[1]] = M[m[2]]; asOf[m[1]] = asOf[m[2]]; }
  return { M, asOf };
}
const MANUAL_BOOKS = ['betonlineag', 'bovada', 'draftkings', 'fanduel', 'betmgm'];

function main() {
  const odds = readJSON(D('odds.json'));
  if (!Array.isArray(odds)) { console.error('odds.json not an array; leaving sim-market.json as is.'); return; }
  const history = readJSON(D('odds-history.json'), true) || [];
  const log = readJSON(D('predictions-log.json'), true) || { snapshots: [] };
  const { M, asOf } = loadManualProps();

  const snapsById = new Map();
  for (const s of log.snapshots || []) {
    if (!s || !s.model || s.model.pA == null) continue;
    if (!snapsById.has(s.fightId)) snapsById.set(s.fightId, []);
    snapsById.get(s.fightId).push(s);
  }

  const fights = {}; let withProps = 0;
  for (const ev of odds) {
    if (!ev || !ev.home_team || !ev.away_team) continue;
    const dbHome = resolveDB(ev.home_team), dbAway = resolveDB(ev.away_team);
    if (!dbHome || !dbAway || dbHome === dbAway) continue;
    const aIsHome = norm(dbHome) <= norm(dbAway);
    const A = aIsHome ? dbHome : dbAway, B = aIsHome ? dbAway : dbHome;
    const id = norm(A) + '|' + norm(B);

    const ml = {};
    for (const bk of ev.bookmakers || []) {
      const mk = (bk.markets || []).find((m) => m.key === 'h2h'); if (!mk) continue;
      const oh = (mk.outcomes || []).find((o) => o.name === ev.home_team);
      const oa = (mk.outcomes || []).find((o) => o.name === ev.away_team);
      if (!oh || !oa || typeof oh.price !== 'number' || typeof oa.price !== 'number') continue;
      ml[bk.key] = aIsHome ? { a: oh.price, b: oa.price } : { a: oa.price, b: oh.price };
    }

    const lnH = lastNameOf(ev.home_team), lnA = lastNameOf(ev.away_team);
    const key = [lnH, lnA].sort().join('|');
    const man = lnH !== lnA ? M[key] : null;
    let props = null;
    if (man) {
      const f1IsHome = lnH === key.split('|')[0];
      const f1IsA = (f1IsHome === aIsHome);
      const pick = (side) => (f1IsA ? (side === 'a' ? 'f1' : 'f2') : (side === 'a' ? 'f2' : 'f1'));
      const orient = (bookMap) => {
        const out = {};
        for (const b of MANUAL_BOOKS) {
          const v = bookMap && bookMap[b];
          if (v && v[pick('a')] != null && v[pick('b')] != null) out[b] = { a: v[pick('a')], b: v[pick('b')] };
        }
        return out;
      };
      for (const b of MANUAL_BOOKS) {
        if (ml[b]) continue;
        const v = man.ml && man.ml[b];
        if (v && typeof v.f1 === 'number' && typeof v.f2 === 'number') ml[b] = { a: v[pick('a')], b: v[pick('b')] };
      }
      const method = orient(man.method), doubleChance = orient(man.doubleChance);
      if (Object.keys(method).length || Object.keys(doubleChance).length) {
        props = { asOf: asOf[key] || null, rounds: man.rounds || null, method, doubleChance };
        withProps++;
      }
    }
    const booksUsed = Object.keys(ml);
    if (!booksUsed.length) continue;
    const devig = booksUsed.map((b) => { const ia = impl(ml[b].a), ib = impl(ml[b].b); return ia / (ia + ib); });

    let line = [];
    const pid = pairId(ev.home_team, ev.away_team);
    const h = history.find((x) => x && x.f1 && x.f2 && pairId(x.f1, x.f2) === pid);
    if (h && Array.isArray(h.days)) {
      const f1IsA = norm(h.f1) === norm(A) || norm(resolveDB(h.f1) || '') === norm(A);
      // odds-history stores price1/price2 in the feed's home/away order, which the
      // feed occasionally swaps mid-run. Keep the series continuous: if flipping a
      // day lands it closer to the previous day, it was a swap, not a real move.
      let prev = null;
      line = h.days.filter((d) => typeof d.price1 === 'number' && typeof d.price2 === 'number').map((d) => {
        const i1 = impl(d.price1), i2 = impl(d.price2); const p1 = i1 / (i1 + i2);
        let pa = f1IsA ? p1 : 1 - p1;
        if (prev != null && Math.abs(1 - pa - prev) < Math.abs(pa - prev)) pa = 1 - pa;
        prev = pa;
        return [d.date, r4(pa)];
      });
      // Anchor to today's consensus: if the final point is on the wrong side of it, flip the whole series.
      if (line.length && Math.abs(1 - line[line.length - 1][1] - median(devig)) < Math.abs(line[line.length - 1][1] - median(devig))) {
        line = line.map(([d, v]) => [d, r4(1 - v)]);
      }
    }

    const byDay = new Map();
    for (const s of snapsById.get(pid) || []) {
      const aIsLogA = norm(s.a && (s.a.db || s.a.feed)) === norm(A);
      const day = String(s.capturedAt).slice(0, 10);
      byDay.set(day, [day, r4(aIsLogA ? s.model.pA : s.model.pB)]);
    }
    const simLine = [...byDay.values()].sort((x, y) => (x[0] < y[0] ? -1 : 1));

    fights[id] = { a: A, b: B, commence: ev.commence_time || null, ml, consensusA: r4(median(devig)), nBooks: booksUsed.length, props, line, simLine };
  }
  fs.writeFileSync(D('sim-market.json'), JSON.stringify({ generatedAt: new Date().toISOString(), fights }));
  console.log('sim-market.json: ' + Object.keys(fights).length + ' fights, ' + withProps + ' with props');

  const graded = readJSON(D('predictions-graded.json'), true);
  const score = readJSON(D('predictions-scorecard.json'), true);
  if (graded && Array.isArray(graded.graded) && score) {
    const G = graded.graded.filter((g) => g && g.modelClose != null && g.marketClose != null);
    const fav = [[0.5, 0.6], [0.6, 0.7], [0.7, 1.01]].map(([lo, hi]) => {
      let n = 0, won = 0, sSim = 0, sMkt = 0;
      for (const g of G) {
        const favA = g.modelClose >= 0.5;
        const pm = favA ? g.modelClose : 1 - g.modelClose;
        if (pm < lo || pm >= hi) continue;
        n++; won += ((g.aWon === true || g.aWon === 1) === favA) ? 1 : 0;
        sSim += pm; sMkt += favA ? g.marketClose : 1 - g.marketClose;
      }
      return { lo, hi: Math.min(hi, 1), n, won, avgSim: n ? r4(sSim / n) : null, avgMkt: n ? r4(sMkt / n) : null };
    });
    fs.writeFileSync(D('sim-record.json'), JSON.stringify({
      generatedAt: new Date().toISOString(),
      since: log.createdAt ? String(log.createdAt).slice(0, 10) : null,
      n: score.nGraded, accuracy: score.accuracy, brier: score.brier, calibration: score.calibration, fav,
    }));
    console.log('sim-record.json: n=' + score.nGraded);
  } else console.log('sim-record.json: no graded data; left as is.');
}
main();
