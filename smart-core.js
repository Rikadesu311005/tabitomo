/*
 * TabiTomo smart helpers shared by the app and the tests (no network, no DOM):
 *   - Travel Knowledge: article checks, search, recommendations from a trip, retrieval for AI questions
 *   - Travel Preparation: checklist items built from the trip, each linked to an article
 *   - Smart Stay: suitability score with configurable weights, area suggestions, plain booking search links
 * Everything here is computed from data the app already has. Nothing is invented: a value the data does not
 * have stays null and is shown as "ไม่มีข้อมูล"; a criterion without data is left out of the score and the
 * remaining weights are scaled up, which the result reports.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TabiSmart = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------------- shared ---------------- */
  const KCATS = {
    transport: { th: 'การเดินทาง', ja: '交通' },
    essentials: { th: 'ของจำเป็น', ja: '準備' },
    etiquette: { th: 'มารยาท', ja: '作法' },
    safety: { th: 'ความปลอดภัยและฉุกเฉิน', ja: '安全' },
    destination: { th: 'คู่มือเมือง', ja: '案内' },
  };
  const REQUIRED = ['id', 'country', 'cat', 'title', 'summary', 'steps', 'sourceUrl', 'sourceOrg', 'verifiedAt', 'lang'];
  const STALE_DAYS = 180;
  const fold = s => String(s || '').toLowerCase().normalize('NFKC').replace(/\s+/g, ' ').trim();
  const dayNum = iso => Math.floor(new Date(iso + 'T00:00:00Z').getTime() / 86400000);
  const daysSince = (iso, today) => dayNum(today) - dayNum(iso);
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const fin = n => typeof n === 'number' && Number.isFinite(n);

  function haversineKm(a, b) {
    const R = 6371, t = x => x * Math.PI / 180;
    const dLat = t(b.lat - a.lat), dLng = t(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  /* ---------------- Travel Knowledge ---------------- */
  // Returns the missing or invalid fields of an article ([] = complete).
  function validateArticle(a) {
    const bad = REQUIRED.filter(k => a[k] === undefined || a[k] === null || a[k] === '' || (Array.isArray(a[k]) && !a[k].length));
    if (a.sourceUrl && !/^https:\/\//.test(a.sourceUrl)) bad.push('sourceUrl(https)');
    if (a.verifiedAt && !/^\d{4}-\d{2}-\d{2}$/.test(a.verifiedAt)) bad.push('verifiedAt(format)');
    if (a.cat && !KCATS[a.cat]) bad.push('cat(unknown)');
    if (!('published' in a)) bad.push('published');
    if (!Array.isArray(a.warnings)) bad.push('warnings');
    return bad;
  }
  const isStale = (a, today) => daysSince(a.verifiedAt, today) > STALE_DAYS;

  function articleText(a) {
    return fold([a.title, a.summary, ...(a.steps || []), ...(a.warnings || []), ...(a.tags || []), a.sourceOrg].join(' '));
  }
  // Search by words; title and tags count more than body text. Empty query returns the filtered list in order.
  function searchArticles(list, q, opt = {}) {
    let out = list.filter(a => (!opt.country || a.country === opt.country) && (!opt.cat || a.cat === opt.cat) && (!opt.ids || opt.ids.includes(a.id)));
    const words = fold(q).split(' ').filter(Boolean);
    if (!words.length) return out;
    const scored = out.map(a => {
      const title = fold(a.title + ' ' + (a.tags || []).join(' ')), body = articleText(a);
      let s = 0;
      for (const w of words) { if (title.includes(w)) s += 3; else if (body.includes(w)) s += 1; else return null; }
      return { a, s };
    }).filter(Boolean);
    return scored.sort((x, y) => y.s - x.s).map(x => x.a);
  }

  // Airport codes found in the trip's flight bookings (e.g. "BKK → HND").
  const AIRPORTS = { NRT: 'นาริตะ', HND: 'ฮาเนดะ', KIX: 'คันไซ', CTS: 'ชิโตเสะ', ITM: 'อิตามิ' };
  function tripAirports(trip) {
    const s = new Set();
    for (const b of (trip.bookings || [])) {
      if (b.type !== 'flight') continue;
      const txt = `${b.title || ''} ${b.detail || ''}`.toUpperCase();
      for (const code of Object.keys(AIRPORTS)) if (new RegExp(`\\b${code}\\b`).test(txt)) s.add(code);
    }
    return [...s];
  }
  // Facts about a trip that recommendations use. placeOf(stop) -> {cat,...} lets the app resolve its own stop types.
  function tripFacts(trip, placeOf) {
    const cities = [...new Set([...(trip.cities || []), ...(trip.days || []).map(d => d.city)].filter(Boolean))];
    const cats = new Set();
    (trip.days || []).forEach(d => (d.stops || []).forEach(x => { const p = placeOf ? placeOf(x) : null; if (p && p.cat) cats.add(p.cat); }));
    const months = new Set();
    if (trip.startDate) {
      const n = Math.max(1, (trip.days || []).length);
      for (let i = 0; i < n; i++) { const d = new Date(trip.startDate + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + i); months.add(d.getUTCMonth() + 1); }
    }
    return { cities, cats: [...cats], months: [...months], airports: tripAirports(trip), multiCity: cities.length > 1, styles: trip.style || [] };
  }
  // Why an article fits this trip, as short Thai reasons; [] = not specifically relevant.
  function reasonsFor(a, f) {
    const t = a.triggers || {}, r = [];
    if (t.airports) t.airports.filter(x => f.airports.includes(x)).forEach(x => r.push(`มีเที่ยวบินลงสนามบิน${AIRPORTS[x]}`));
    if (t.cities) { const hit = t.cities.filter(c => f.cities.includes(c)); if (hit.length && (!t.months || t.months.some(m => f.months.includes(m)))) r.push(t.months ? 'ทริปนี้ไปเมืองนี้ในช่วงหน้าหนาว' : 'ทริปนี้ไปเมืองนี้'); }
    if (t.cats) t.cats.filter(c => f.cats.includes(c)).forEach(c => r.push({ onsen: 'มีออนเซ็นในแพลน', temple: 'มีวัดหรือศาลเจ้าในแพลน', shop: 'มีที่ช้อปปิ้งในแพลน' }[c] || 'ตรงกับจุดแวะในแพลน'));
    if (t.styles && t.styles.some(s => f.styles.includes(s)) && !r.length) r.push('สไตล์ทริปมีการช้อปปิ้ง');
    if (t.multiCity && f.multiCity) r.push('ทริปนี้เดินทางข้ามเมือง');
    return [...new Set(r)];
  }
  function recommendForTrip(list, trip, placeOf, limit = 6) {
    const f = tripFacts(trip, placeOf);
    return list.map(a => ({ a, reasons: reasonsFor(a, f) })).filter(x => x.reasons.length)
      .sort((x, y) => y.reasons.length - x.reasons.length).slice(0, limit)
      .map(x => ({ id: x.a.id, reasons: x.reasons }));
  }
  // Top-k articles for an AI question (keyword overlap; falls back to trip recommendations).
  function retrieve(list, q, k = 4) {
    const words = fold(q).split(' ').filter(w => w.length > 1);
    const th = fold(q).replace(/[^\u0E00-\u0E7F]/g, '');
    const grams = [...new Set(Array.from({ length: Math.max(0, th.length - 2) }, (_, i) => th.slice(i, i + 3)))];
    const scored = list.map(a => {
      const title = fold(a.title + ' ' + (a.tags || []).join(' ')), body = articleText(a);
      let s = 0; for (const w of words) { if (title.includes(w)) s += 3; else if (body.includes(w)) s += 1; }
      // Thai has no spaces between words: also match each tag inside the question
      for (const tag of (a.tags || [])) if (tag.length > 1 && fold(q).includes(fold(tag))) s += 2;
      // ...and share of the question's Thai 3-letter chunks found in the article
      if (grams.length) s += 4 * grams.filter(g => body.includes(g)).length / grams.length;
      return { a, s };
    }).filter(x => x.s >= 1.2).sort((x, y) => y.s - x.s);
    const top = scored.length ? scored[0].s : 0;
    return scored.filter(x => x.s >= top * 0.4).slice(0, k).map(x => x.a);
  }
  // Keeps only article ids that were actually given to the AI.
  function cleanAnswer(ans, allowedIds) {
    const ok = new Set(allowedIds);
    const sec = arr => (Array.isArray(arr) ? arr : []).map(x => ({ text: String((x && x.text) || '').slice(0, 600), articleIds: (Array.isArray(x && x.articleIds) ? x.articleIds : []).filter(id => ok.has(id)) })).filter(x => x.text);
    const verified = sec(ans && ans.verified).filter(x => x.articleIds.length); // a "verified" point must cite an article
    const moved = sec(ans && ans.verified).filter(x => !x.articleIds.length);
    return { verified, general: [...moved, ...sec(ans && ans.general)].map(x => ({ text: x.text })), notCovered: !!(ans && ans.notCovered) };
  }

  /* ---------------- Travel Preparation ---------------- */
  // Checklist built from the trip. Each item: {id, text, why, articleId|null, go|null}.
  function prepItems(trip, placeOf) {
    const f = tripFacts(trip, placeOf), out = [];
    const add = (id, text, why, articleId = null, go = null) => out.push({ id, text, why, articleId, go });
    add('passport', 'ตรวจหนังสือเดินทาง (แบบ IC) และเงื่อนไขยกเว้นวีซ่า', 'ทุกทริปต้องผ่านตรวจคนเข้าเมือง', 'es-visa-thai');
    add('vjw', 'เตรียม Visit Japan Web สำหรับขั้นตอนขาเข้า', 'ใช้ตอนตรวจคนเข้าเมืองและศุลกากร', 'es-vjw');
    f.airports.filter(a => ['NRT', 'HND', 'KIX'].includes(a)).forEach(a => add('airport-' + a, `ดูวิธีเดินทางจากสนามบิน${AIRPORTS[a]}เข้าเมือง`, `มีเที่ยวบินลงสนามบิน${AIRPORTS[a]}`, { NRT: 'tr-narita', HND: 'tr-haneda', KIX: 'tr-kansai' }[a]));
    add('ic', 'เลือกบัตร IC (Suica / PASMO / ICOCA) ที่จะใช้', 'ใช้ขึ้นรถไฟและรถบัสทุกเมือง', 'tr-ic-card');
    add('cash', 'เตรียมเงินสดเยนและบัตรที่กดเงินต่างประเทศได้', 'ญี่ปุ่นยังใช้เงินสดเยอะ', 'es-money');
    add('emergency', 'จดเบอร์ฉุกเฉิน 110 / 119 และสายด่วนนักท่องเที่ยว', 'ใช้ได้ทุกเมืองตลอด 24 ชม.', 'sf-emergency');
    add('safetyapp', 'ติดตั้งแอปเตือนภัย Safety tips', 'แจ้งเตือนแผ่นดินไหวและสึนามิ', 'sf-app');
    if (f.multiCity) add('luggage', 'เช็กขนาดกระเป๋า ถ้าจะนั่งชินคันเซ็นกับกระเป๋าใหญ่', 'ทริปนี้เดินทางข้ามเมือง', 'tr-shinkansen-luggage');
    if (f.cats.includes('onsen')) add('onsen', 'อ่านมารยาทออนเซ็นและนโยบายรอยสัก', 'มีออนเซ็นในแพลน', 'et-onsen');
    if (f.cats.includes('temple')) add('temple', 'เตรียมรองเท้าที่ถอดง่ายและถุงเท้าสำหรับวัด', 'มีวัดหรือศาลเจ้าในแพลน', 'et-shrine-temple');
    if (f.cities.includes('hokkaido') && f.months.some(m => [11, 12, 1, 2, 3].includes(m))) add('winter', 'เตรียมเสื้อโค้ทหนา ถุงมือ หมวก สำหรับฮอกไกโด', 'ไปฮอกไกโดช่วงหน้าหนาว', 'ds-hokkaido-winter');
    if (f.cats.includes('shop') || f.styles.includes('ช้อปปิ้ง')) add('taxfree', 'อ่านเงื่อนไขซื้อของปลอดภาษีและระบบคืนภาษีใหม่', 'มีการช้อปปิ้งในทริป', 'es-taxfree');
    if (f.cities.includes('kyoto')) add('kyoto', 'ดาวน์โหลดกฎมารยาทของเมืองเกียวโต', 'ทริปนี้ไปเกียวโต', 'ds-kyoto');
    if (!(trip.bookings || []).some(b => b.type === 'hotel')) add('stay', 'ยังไม่มีที่พักในการจอง ลองเปรียบเทียบที่พักตามแพลน', 'ไม่พบการจองประเภทที่พัก', null, 'stay');
    return out;
  }
  function prepProgress(items, state) {
    const done = items.filter(i => state && state.items && state.items[i.id] && state.items[i.id].done).length;
    const custom = (state && state.custom) || [];
    const cDone = custom.filter(c => c.done).length;
    const total = items.length + custom.length;
    return { done: done + cDone, total, pct: total ? Math.round((done + cDone) / total * 100) : 0 };
  }

  /* ---------------- Smart Stay ---------------- */
  const DEFAULT_WEIGHTS = { proximity: 35, transport: 25, budget: 25, prefs: 15 };
  const CRIT = { proximity: 'ใกล้จุดแวะในแพลน', transport: 'ใกล้สถานีรถไฟ', budget: 'อยู่ในงบ', prefs: 'ตรงกับความชอบ' };

  function nearestStation(p, stations) {
    let best = null;
    for (const s of stations || []) { const km = haversineKm(p, s); if (!best || km < best.km) best = { ...s, km }; }
    return best ? { name: best.name, nameJa: best.nameJa || null, lat: best.lat, lng: best.lng, m: Math.round(best.km * 1000) } : null;
  }
  // Price per night in THB, only from a value someone actually entered (user or booking record).
  function priceTHB(c, rate) {
    if (!fin(c.price) || c.price <= 0) return null;
    return c.cur === 'JPY' ? c.price * rate : c.price;
  }
  /*
   * ctx: { days:[{city, stops:[{lat,lng,access}]}], stations:[{name,lat,lng}], prefs, weights, rate, travel(a,b)->{min} }
   * Candidate: { id, name, city, lat, lng, type, price, cur, breakfast(true|false|null), room, smoking(true|false|null), source }
   */
  function scoreStay(c, ctx) {
    const w = { ...DEFAULT_WEIGHTS, ...(ctx.weights || {}) };
    const prefs = ctx.prefs || {};
    const parts = {}, pros = [], cons = [], unknown = [];
    const hasPos = fin(c.lat) && fin(c.lng);

    // 1. proximity: estimated minutes from the stay to the first and last stop of each day in its city
    const days = (ctx.days || []).filter(d => !c.city || d.city === c.city).filter(d => (d.stops || []).some(s => fin(s.lat)));
    if (hasPos && days.length && ctx.travel) {
      const per = days.map(d => {
        const st = d.stops.filter(s => fin(s.lat));
        const first = ctx.travel(c, st[0]), last = ctx.travel(st[st.length - 1], c);
        return { day: d.index, out: first ? first.min : null, back: last ? last.min : null, mode: first ? first.label : null };
      });
      const mins = per.flatMap(p => [p.out, p.back]).filter(fin);
      const avg = mins.reduce((a, b) => a + b, 0) / Math.max(1, mins.length);
      parts.proximity = { score: clamp01(1 - (avg - 10) / 50), avgMin: Math.round(avg), perDay: per, estimate: true };
      if (avg <= 20) pros.push(`ไปจุดแวะแรกและกลับจากจุดสุดท้ายเฉลี่ยราว ${Math.round(avg)} นาที (ประมาณ)`);
      else if (avg >= 40) cons.push(`ไปกลับจุดแวะเฉลี่ยราว ${Math.round(avg)} นาทีต่อเที่ยว (ประมาณ)`);
    } else unknown.push('proximity');

    // 2. transport: distance to the nearest railway station in the open dataset
    const ns = hasPos ? nearestStation(c, ctx.stations) : null;
    if (ns) {
      parts.transport = { score: clamp01(1 - (ns.m - 300) / 1200), station: ns };
      if (ns.m <= 500) pros.push(`ห่างสถานี ${ns.name} ราว ${ns.m} ม. (เส้นตรง)`);
      if (prefs.stationMaxM && ns.m > prefs.stationMaxM) cons.push(`ห่างสถานีเกินที่ตั้งไว้ (${ns.m} ม. > ${prefs.stationMaxM} ม.)`);
      else if (ns.m > 1000) cons.push(`สถานีใกล้สุดห่างราว ${ns.m} ม.`);
    } else unknown.push('transport');

    // 3. budget: only with a price someone entered and a max price set
    const p = priceTHB(c, ctx.rate || 0.24);
    if (p != null && fin(prefs.maxPerNight) && prefs.maxPerNight > 0) {
      const r = p / prefs.maxPerNight;
      parts.budget = { score: r <= 1 ? clamp01(1 - 0.4 * r) : clamp01(1 - (r - 1) * 2), priceTHB: Math.round(p) };
      if (r <= 1) pros.push(`ราคาที่บันทึกไว้ ฿${Math.round(p).toLocaleString('th-TH')}/คืน อยู่ในงบ`);
      else cons.push(`ราคาที่บันทึกไว้เกินงบ ฿${Math.round(p - prefs.maxPerNight).toLocaleString('th-TH')}/คืน`);
    } else unknown.push('budget');

    // 4. preferences: only the ones the user set and the stay has data for
    const checks = [];
    if (prefs.type && prefs.type !== 'any') checks.push(['ประเภท', c.type ? c.type === prefs.type : null]);
    if (prefs.breakfast === true) checks.push(['อาหารเช้า', c.breakfast == null ? null : !!c.breakfast]);
    if (prefs.room && prefs.room !== 'any') checks.push(['ประเภทห้อง', c.room ? c.room === prefs.room : null]);
    if (prefs.smoking === 'no') checks.push(['ห้องปลอดบุหรี่', c.smoking == null ? null : c.smoking === false]);
    if (prefs.smoking === 'yes') checks.push(['สูบบุหรี่ได้', c.smoking == null ? null : c.smoking === true]);
    const known = checks.filter(x => x[1] !== null);
    if (known.length) {
      parts.prefs = { score: known.filter(x => x[1]).length / known.length, matched: known.filter(x => x[1]).map(x => x[0]), missed: known.filter(x => !x[1]).map(x => x[0]), unknown: checks.filter(x => x[1] === null).map(x => x[0]) };
      if (parts.prefs.matched.length) pros.push('ตรงกับที่เลือก: ' + parts.prefs.matched.join(', '));
      if (parts.prefs.missed.length) cons.push('ไม่ตรง: ' + parts.prefs.missed.join(', '));
    } else unknown.push('prefs');

    const used = Object.keys(parts);
    const wUsed = used.reduce((a, k) => a + (+w[k] || 0), 0);
    const wAll = Object.keys(DEFAULT_WEIGHTS).reduce((a, k) => a + (+w[k] || 0), 0) || 1;
    const total = wUsed ? used.reduce((a, k) => a + parts[k].score * (+w[k] || 0), 0) / wUsed * 100 : null;
    return { id: c.id, score: total == null ? null : Math.round(total), parts, coverage: Math.round(wUsed / wAll * 100), unknown, pros, cons };
  }
  // Ranks candidates and writes a plain explanation for each; never calls one "the best".
  function rankStays(cands, ctx) {
    const res = cands.map(c => ({ c, r: scoreStay(c, ctx) }));
    res.sort((x, y) => (y.r.score ?? -1) - (x.r.score ?? -1) || (y.r.coverage - x.r.coverage));
    return res.map(({ c, r }, i) => ({ ...r, rank: r.score == null ? null : i + 1, explain: explainStay(c, r, ctx) }));
  }
  function explainStay(c, r, ctx) {
    if (r.score == null) return 'ยังคำนวณคะแนนไม่ได้ เพราะไม่มีข้อมูลตำแหน่ง ราคา หรือความชอบที่เทียบได้';
    const w = { ...DEFAULT_WEIGHTS, ...(ctx.weights || {}) };
    const top = Object.entries(r.parts).sort((a, b) => b[1].score * w[b[0]] - a[1].score * w[a[0]])[0];
    let s = `ได้ ${r.score}/100 จากเกณฑ์ที่มีข้อมูล (${r.coverage}% ของน้ำหนักทั้งหมด)`;
    if (top) s += ` จุดเด่นที่สุดคือ "${CRIT[top[0]]}"`;
    if (r.unknown.length) s += ` · ไม่ได้นับ: ${r.unknown.map(k => CRIT[k]).join(', ')} เพราะไม่มีข้อมูล`;
    return s;
  }
  // Stations that keep the city's planned stops closest (good areas to look for a stay). Uses estimates.
  function suggestAreas(city, ctx, limit = 3) {
    const days = (ctx.days || []).filter(d => d.city === city && (d.stops || []).some(s => fin(s.lat)));
    const stops = days.flatMap(d => d.stops.filter(s => fin(s.lat)));
    if (!stops.length || !ctx.travel) return [];
    const cx = { lat: stops.reduce((a, s) => a + s.lat, 0) / stops.length, lng: stops.reduce((a, s) => a + s.lng, 0) / stops.length };
    const pool = (ctx.stations || []).filter(s => haversineKm(s, cx) < 15);
    const costOf = p => { const m = days.flatMap(d => { const st = d.stops.filter(s => fin(s.lat)); const a = ctx.travel(p, st[0]), b = ctx.travel(st[st.length - 1], p); return [a && a.min, b && b.min]; }).filter(fin); return m.reduce((a, b) => a + b, 0) / Math.max(1, m.length); };
    return pool.map(s => ({ name: s.name, nameJa: s.nameJa || null, lat: s.lat, lng: s.lng, avgMin: Math.round(costOf(s)) }))
      .sort((a, b) => a.avgMin - b.avgMin).filter((s, i, arr) => arr.findIndex(x => x.name === s.name) === i).slice(0, limit);
  }
  // One base for the whole trip vs. one base per city: total estimated travel minutes for each.
  function compareBases(cities, ctx) {
    const per = cities.map(c => ({ city: c, best: suggestAreas(c, ctx, 1)[0] || null }));
    if (cities.length < 2 || per.some(p => !p.best)) return null;
    const allDays = (ctx.days || []).filter(d => (d.stops || []).some(s => fin(s.lat)));
    const sum = base => allDays.reduce((a, d) => { const st = d.stops.filter(s => fin(s.lat)); const x = ctx.travel(base, st[0]), y = ctx.travel(st[st.length - 1], base); return a + (x ? x.min : 0) + (y ? y.min : 0); }, 0);
    const split = allDays.reduce((a, d) => { const b = per.find(p => p.city === d.city); if (!b) return a; const st = d.stops.filter(s => fin(s.lat)); const x = ctx.travel(b.best, st[0]), y = ctx.travel(st[st.length - 1], b.best); return a + (x ? x.min : 0) + (y ? y.min : 0); }, 0);
    const singles = per.map(p => ({ city: p.city, base: p.best, totalMin: Math.round(sum(p.best)) })).sort((a, b) => a.totalMin - b.totalMin);
    return { split: { bases: per, totalMin: Math.round(split) }, single: singles[0] };
  }

  // Plain search links (no affiliate codes). The booking site shows its own live prices and availability.
  function bookingLinks(c, q) {
    const name = [c.nameEn || c.name, q.cityEn].filter(Boolean).join(' ');
    const out = [];
    if (c.website && /^https?:\/\//.test(c.website)) out.push({ id: 'site', label: 'เว็บไซต์ของที่พัก', url: c.website });
    if (c.link && /^https?:\/\//.test(c.link)) out.push({ id: 'saved', label: 'ลิงก์ที่คุณบันทึกไว้', url: c.link });
    const bp = new URLSearchParams({ ss: name });
    if (q.checkin) bp.set('checkin', q.checkin);
    if (q.checkout) bp.set('checkout', q.checkout);
    if (q.adults) bp.set('group_adults', String(q.adults));
    out.push({ id: 'booking', label: 'ค้นใน Booking.com', url: 'https://www.booking.com/searchresults.html?' + bp.toString() });
    out.push({ id: 'gmaps', label: 'ดูใน Google Maps', url: 'https://www.google.com/maps/search/?' + new URLSearchParams({ api: '1', query: fin(c.lat) ? `${name}` : name }).toString() });
    return out;
  }

  return {
    KCATS, STALE_DAYS, validateArticle, isStale, daysSince, searchArticles, tripAirports, tripFacts, recommendForTrip, retrieve, cleanAnswer,
    prepItems, prepProgress,
    DEFAULT_WEIGHTS, CRIT, nearestStation, scoreStay, rankStays, suggestAreas, compareBases, bookingLinks, haversineKm,
  };
});
