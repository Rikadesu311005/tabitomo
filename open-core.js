/*
 * TabiTomo open-data core (shared by the web app, the server and the dataset builder).
 * Turns OpenStreetMap (Overpass), OpenTripMap and Wikipedia/Wikidata responses into one place shape.
 *
 * Rules kept here:
 * - Every place carries `sources` (provider, link, licence, attribution) and `fetchedAt`.
 * - Only fields the provider actually returned are filled. Anything missing stays null; nothing is guessed.
 *   (No ratings, prices or reviews exist in these sources, so the shape has no fields for them.)
 * - `cat` is TabiTomo's filter category derived from the provider's own tags/kinds, and the raw tag is kept
 *   in `kind` so the card can show what the source really said.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TabiOpen = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const LICENSE = {
    osm: { name: 'OpenStreetMap', license: 'ODbL 1.0', attribution: '© ผู้ร่วมสร้าง OpenStreetMap', licenseUrl: 'https://www.openstreetmap.org/copyright' },
    opentripmap: { name: 'OpenTripMap', license: 'ODbL 1.0', attribution: 'ข้อมูลจาก OpenTripMap', licenseUrl: 'https://opentripmap.com' },
    wikidata: { name: 'Wikidata', license: 'CC0 1.0', attribution: 'Wikidata', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' },
    wikipedia: { name: 'Wikipedia', license: 'CC BY-SA 4.0', attribution: 'ผู้เขียน Wikipedia', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  };

  // Search areas TabiTomo covers (south, west, north, east). Used to tag a place with a city and to bound
  // Overpass queries; the boxes are search areas chosen by the app, not data about any place.
  const CITY_BOX = {
    tokyo: [35.52, 139.56, 35.82, 139.92],
    osaka: [34.55, 135.38, 34.75, 135.60],
    kyoto: [34.93, 135.65, 35.08, 135.82],
    hokkaido: [42.90, 140.95, 43.22, 141.45],
  };
  // All 47 prefectures: key, Thai name, Japanese, English, region, main city (Thai), approximate lat/lng of the
  // main city. The four original keys keep their hand-drawn city boxes above; every other prefecture gets a
  // search box around its main city (the app does not cover a whole prefecture's area).
  const PREFS = [
    ['hokkaido','ฮอกไกโด','北海道','Hokkaido','hokkaido','ซัปโปโร',43.062,141.354],
    ['aomori','อาโอโมริ','青森','Aomori','tohoku','อาโอโมริ',40.822,140.747],
    ['iwate','อิวาเตะ','岩手','Iwate','tohoku','โมริโอกะ',39.702,141.154],
    ['miyagi','มิยางิ','宮城','Miyagi','tohoku','เซนได',38.268,140.872],
    ['akita','อากิตะ','秋田','Akita','tohoku','อากิตะ',39.720,140.102],
    ['yamagata','ยามางาตะ','山形','Yamagata','tohoku','ยามางาตะ',38.240,140.364],
    ['fukushima','ฟุกุชิมะ','福島','Fukushima','tohoku','ฟุกุชิมะ',37.750,140.468],
    ['ibaraki','อิบารากิ','茨城','Ibaraki','kanto','มิโตะ',36.342,140.447],
    ['tochigi','โทจิงิ','栃木','Tochigi','kanto','อุสึโนมิยะ',36.566,139.884],
    ['gunma','กุนมะ','群馬','Gunma','kanto','มาเอบาชิ',36.391,139.061],
    ['saitama','ไซตามะ','埼玉','Saitama','kanto','ไซตามะ',35.857,139.649],
    ['chiba','ชิบะ','千葉','Chiba','kanto','ชิบะ',35.605,140.123],
    ['tokyo','โตเกียว','東京','Tokyo','kanto','โตเกียว',35.690,139.692],
    ['kanagawa','คานางาวะ','神奈川','Kanagawa','kanto','โยโกฮามา',35.448,139.642],
    ['niigata','นีงาตะ','新潟','Niigata','chubu','นีงาตะ',37.902,139.023],
    ['toyama','โทยามะ','富山','Toyama','chubu','โทยามะ',36.695,137.211],
    ['ishikawa','อิชิกาวะ','石川','Ishikawa','chubu','คานาซาวะ',36.594,136.626],
    ['fukui','ฟุกุอิ','福井','Fukui','chubu','ฟุกุอิ',36.065,136.222],
    ['yamanashi','ยามานาชิ','山梨','Yamanashi','chubu','โคฟุ',35.664,138.568],
    ['nagano','นากาโนะ','長野','Nagano','chubu','นากาโนะ',36.651,138.181],
    ['gifu','กิฟุ','岐阜','Gifu','chubu','กิฟุ',35.391,136.722],
    ['shizuoka','ชิซึโอกะ','静岡','Shizuoka','chubu','ชิซึโอกะ',34.977,138.383],
    ['aichi','ไอจิ','愛知','Aichi','chubu','นาโกย่า',35.180,136.907],
    ['mie','มิเอะ','三重','Mie','kansai','สึ',34.730,136.509],
    ['shiga','ชิงะ','滋賀','Shiga','kansai','โอตสึ',35.004,135.869],
    ['kyoto','เกียวโต','京都','Kyoto','kansai','เกียวโต',35.011,135.768],
    ['osaka','โอซาก้า','大阪','Osaka','kansai','โอซาก้า',34.686,135.520],
    ['hyogo','เฮียวโงะ','兵庫','Hyogo','kansai','โกเบ',34.691,135.183],
    ['nara','นารา','奈良','Nara','kansai','นารา',34.685,135.833],
    ['wakayama','วากายามะ','和歌山','Wakayama','kansai','วากายามะ',34.226,135.168],
    ['tottori','ทตโตริ','鳥取','Tottori','chugoku','ทตโตริ',35.504,134.238],
    ['shimane','ชิมาเนะ','島根','Shimane','chugoku','มัตสึเอะ',35.472,133.051],
    ['okayama','โอกายามะ','岡山','Okayama','chugoku','โอกายามะ',34.662,133.935],
    ['hiroshima','ฮิโรชิมะ','広島','Hiroshima','chugoku','ฮิโรชิมะ',34.396,132.459],
    ['yamaguchi','ยามากุจิ','山口','Yamaguchi','chugoku','ยามากุจิ',34.186,131.471],
    ['tokushima','โทกุชิมะ','徳島','Tokushima','shikoku','โทกุชิมะ',34.066,134.559],
    ['kagawa','คางาวะ','香川','Kagawa','shikoku','ทากามัตสึ',34.340,134.043],
    ['ehime','เอฮิเมะ','愛媛','Ehime','shikoku','มัตสึยามะ',33.842,132.766],
    ['kochi','โคจิ','高知','Kochi','shikoku','โคจิ',33.560,133.531],
    ['fukuoka','ฟุกุโอกะ','福岡','Fukuoka','kyushu','ฟุกุโอกะ',33.590,130.402],
    ['saga','ซางะ','佐賀','Saga','kyushu','ซางะ',33.249,130.299],
    ['nagasaki','นางาซากิ','長崎','Nagasaki','kyushu','นางาซากิ',32.745,129.874],
    ['kumamoto','คุมาโมโตะ','熊本','Kumamoto','kyushu','คุมาโมโตะ',32.790,130.742],
    ['oita','โออิตะ','大分','Oita','kyushu','โออิตะ',33.238,131.613],
    ['miyazaki','มิยาซากิ','宮崎','Miyazaki','kyushu','มิยาซากิ',31.911,131.424],
    ['kagoshima','คาโกชิมะ','鹿児島','Kagoshima','kyushu','คาโกชิมะ',31.560,130.558],
    ['okinawa','โอกินาวะ','沖縄','Okinawa','okinawa','นาฮะ',26.212,127.681],
  ].map(([key, th, ja, en, region, cap, lat, lng]) => ({ key, th, ja, en, region, cap, lat, lng }));
  const REGIONS = { hokkaido: 'ฮอกไกโด', tohoku: 'โทโฮกุ', kanto: 'คันโต', chubu: 'จูบุ', kansai: 'คันไซ', chugoku: 'จูโงกุ', shikoku: 'ชิโกกุ', kyushu: 'คิวชู', okinawa: 'โอกินาวะ' };
  // Search box around each other prefecture's main city (about 11 km north-south, 12 km east-west each way)
  for (const p of PREFS) if (!CITY_BOX[p.key]) CITY_BOX[p.key] = [+(p.lat - 0.1).toFixed(3), +(p.lng - 0.13).toFixed(3), +(p.lat + 0.1).toFixed(3), +(p.lng + 0.13).toFixed(3)];
  const CATS = ['temple', 'food', 'cafe', 'view', 'nature', 'shop', 'culture', 'onsen', 'hotel'];

  const nz = v => (v === undefined || v === null || (typeof v === 'string' && !v.trim()) ? null : (typeof v === 'string' ? v.trim() : v));
  const fin = n => typeof n === 'number' && Number.isFinite(n);

  function cityOf(lat, lng) {
    for (const [c, b] of Object.entries(CITY_BOX)) if (lat >= b[0] && lat <= b[2] && lng >= b[1] && lng <= b[3]) return c;
    return null;
  }

  /* ---------- OpenStreetMap tags -> TabiTomo category ---------- */
  function osmCat(t) {
    t = t || {};
    if (t.amenity === 'place_of_worship' || t.historic === 'shrine' || t.historic === 'temple') return 'temple';
    if (t.natural === 'hot_spring' || t.amenity === 'public_bath' || /onsen/i.test(t['bath:type'] || '')) return 'onsen';
    if (t.amenity === 'cafe') return 'cafe';
    if (['restaurant', 'fast_food', 'food_court', 'izakaya', 'bar', 'pub', 'ice_cream'].includes(t.amenity) || t.shop === 'confectionery' || t.amenity === 'marketplace') return 'food';
    if (['hotel', 'hostel', 'guest_house', 'motel', 'apartment'].includes(t.tourism)) return 'hotel';
    if (['museum', 'gallery', 'theme_park', 'zoo', 'aquarium'].includes(t.tourism) || ['arts_centre', 'theatre', 'cinema'].includes(t.amenity) || t.historic === 'castle' || t.historic) return 'culture';
    if (['park', 'garden', 'nature_reserve'].includes(t.leisure) || ['peak', 'beach', 'water', 'wood', 'waterfall'].includes(t.natural) || t.waterway === 'waterfall') return 'nature';
    if (t.tourism === 'viewpoint' || t.man_made === 'tower') return 'view';
    if (t.shop) return 'shop';
    if (t.tourism) return 'view';
    return null;
  }
  // The tag that decided the category, shown on the card (for example "amenity=restaurant").
  function osmKind(t) {
    t = t || {};
    for (const k of ['tourism', 'amenity', 'historic', 'leisure', 'natural', 'shop', 'man_made']) if (t[k]) return `${k}=${t[k]}`;
    return null;
  }
  function osmAddress(t) {
    t = t || {};
    if (nz(t['addr:full'])) return t['addr:full'].trim();
    const parts = ['addr:province', 'addr:city', 'addr:suburb', 'addr:quarter', 'addr:neighbourhood', 'addr:block_number', 'addr:street', 'addr:housenumber']
      .map(k => nz(t[k])).filter(Boolean);
    return parts.length ? parts.join(' ') : null;
  }
  function wikiRef(v) { // OSM "wikipedia" tag looks like "ja:浅草寺"
    const m = typeof v === 'string' && v.match(/^([a-z]{2,3}):(.+)$/);
    return m ? { lang: m[1], title: m[2].trim() } : null;
  }
  const QID = /^Q[1-9][0-9]{0,11}$/;

  function stayTags(t) {
    const yn = v => (v === 'yes' ? true : v === 'no' ? false : null);
    const sm = t.smoking;
    return {
      type: nz(t.tourism),
      stars: /^[1-5](\.5)?S?$/.test(t.stars || '') ? parseFloat(t.stars) : null,
      rooms: /^\d{1,4}$/.test(t.rooms || '') ? +t.rooms : null,
      smoking: sm === 'no' ? false : ['yes', 'separated', 'isolated', 'dedicated'].includes(sm) ? true : null,
      breakfast: yn(t.breakfast),
      internet: nz(t.internet_access),
    };
  }
  // Railway / subway stations kept as small records for the "distance to station" criterion.
  function normStation(el) {
    if (!el || !el.tags || !fin(el.id)) return null;
    const t = el.tags;
    const lat = fin(el.lat) ? el.lat : el.center && el.center.lat;
    const lng = fin(el.lon) ? el.lon : el.center && el.center.lon;
    const name = nz(t['name:en']) || nz(t.name);
    if (!fin(lat) || !fin(lng) || !name) return null;
    return { name, nameJa: /[぀-ヿ一-鿿]/.test(t.name || '') ? t.name.trim() : null, lat: +lat.toFixed(5), lng: +lng.toFixed(5), city: cityOf(lat, lng) };
  }

  function normOsm(el, fetchedAt) {
    if (!el || !el.tags || !['node', 'way', 'relation'].includes(el.type) || !fin(el.id)) return null;
    const t = el.tags;
    const lat = fin(el.lat) ? el.lat : el.center && el.center.lat;
    const lng = fin(el.lon) ? el.lon : el.center && el.center.lon;
    if (!fin(lat) || !fin(lng)) return null;
    const name = nz(t['name:th']) || nz(t['name:en']) || nz(t.name) || nz(t['name:ja']);
    if (!name) return null;
    const cat = osmCat(t);
    const ref = `${el.type}/${el.id}`;
    return {
      id: 'osm:' + ref,
      provider: 'osm',
      name,
      nameTh: nz(t['name:th']), nameEn: nz(t['name:en']), nameJa: nz(t['name:ja']) || (/[぀-ヿ一-鿿]/.test(t.name || '') ? nz(t.name) : null),
      cat: cat || 'view', catGuessed: !cat,
      kind: osmKind(t),
      city: cityOf(lat, lng),
      lat: +lat.toFixed(6), lng: +lng.toFixed(6),
      address: osmAddress(t),
      openingHours: nz(t.opening_hours),   // raw OSM opening_hours text, shown as-is with its source
      website: nz(t.website) || nz(t['contact:website']),
      phone: nz(t.phone) || nz(t['contact:phone']),
      wheelchair: nz(t.wheelchair),
      wikidata: QID.test(t.wikidata || '') ? t.wikidata : null,
      wikipedia: wikiRef(t.wikipedia),
      desc: null,
      osm: ref,
      // Stay facts, only for accommodation and only from tags OSM actually has (absent = unknown)
      stay: cat === 'hotel' ? stayTags(t) : undefined,
      sources: [{ ...LICENSE.osm, url: 'https://www.openstreetmap.org/' + ref }],
      fetchedAt: fetchedAt || new Date().toISOString(),
    };
  }

  /* ---------- OpenTripMap ---------- */
  const OTM_CAT = [
    [/religion|churches|temples|shrines/, 'temple'], [/baths_and_saunas|thermal_baths|hot_springs/, 'onsen'],
    [/cafes/, 'cafe'], [/foods|restaurants|fast_food|food_courts|pubs|bars|biergartens/, 'food'],
    [/accomodations|hotels|hostels|guest_houses/, 'hotel'], [/view_points|towers/, 'view'],
    [/museums|theatres_and_entertainments|amusements|cultural|historic|architecture|fortifications/, 'culture'],
    [/natural|gardens_and_parks|nature_reserves|beaches|geological|water/, 'nature'], [/shops|malls|marketplaces/, 'shop'],
  ];
  function otmCat(kinds) {
    const k = String(kinds || '');
    for (const [re, c] of OTM_CAT) if (re.test(k)) return c;
    return null;
  }
  const otmLink = xid => 'https://opentripmap.com/en/card/' + encodeURIComponent(xid);
  function normOtm(d, fetchedAt) {
    if (!d || typeof d !== 'object' || !nz(d.xid)) return null;
    const pt = d.point || {};
    if (!fin(pt.lat) || !fin(pt.lon)) return null;
    const name = nz(d.name);
    if (!name) return null; // OpenTripMap lists unnamed objects too; they are not useful as places
    const cat = otmCat(d.kinds);
    const a = d.address || {};
    const addr = [a.state, a.city, a.suburb, a.road, a.house_number].map(nz).filter(Boolean).join(' ') || null;
    const osm = typeof d.osm === 'string' && /^(node|way|relation)\/[0-9]+$/.test(d.osm) ? d.osm : null;
    const ext = d.wikipedia_extracts && nz(d.wikipedia_extracts.text);
    const wurl = nz(d.wikipedia);
    const sources = [{ ...LICENSE.opentripmap, url: nz(d.otm) || otmLink(d.xid) }];
    if (osm) sources.push({ ...LICENSE.osm, url: 'https://www.openstreetmap.org/' + osm });
    return {
      id: 'otm:' + d.xid,
      provider: 'opentripmap',
      name, nameTh: null, nameEn: null, nameJa: null,
      cat: cat || 'view', catGuessed: !cat,
      kind: nz(d.kinds) ? 'otm:' + String(d.kinds).split(',').slice(0, 3).join(',') : null,
      city: cityOf(pt.lat, pt.lon),
      lat: +pt.lat.toFixed(6), lng: +pt.lon.toFixed(6),
      address: addr,
      openingHours: null, website: nz(d.url), phone: null, wheelchair: null,
      wikidata: QID.test(d.wikidata || '') ? d.wikidata : null,
      wikipedia: null,
      desc: ext ? { text: clip(ext, 700), lang: null, title: nz(d.wikipedia_extracts.title), url: wurl, source: 'wikipedia', ...LICENSE.wikipedia, via: 'OpenTripMap' } : null,
      osm, otmRate: fin(d.rate) ? d.rate : (fin(+d.rate) ? +d.rate : null), // OpenTripMap popularity index, used for sorting only
      sources,
      fetchedAt: fetchedAt || new Date().toISOString(),
    };
  }

  /* ---------- Wikipedia summary ---------- */
  function clip(s, n) { s = String(s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s\S*$/, '') + '…' : s; }
  function normWikiSummary(j, lang) {
    if (!j || j.type === 'disambiguation' || !nz(j.extract)) return null;
    const url = j.content_urls && j.content_urls.desktop && j.content_urls.desktop.page;
    return { text: clip(j.extract, 700), lang, title: nz(j.title), url: nz(url) || `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(j.title || '')}`, source: 'wikipedia', ...LICENSE.wikipedia };
  }
  // From a wbgetentities response: Thai/English/Japanese labels and Wikipedia titles, Thai first.
  function normWikidata(j, qid) {
    const e = j && j.entities && j.entities[qid];
    if (!e || e.missing !== undefined) return null;
    const lab = l => nz(e.labels && e.labels[l] && e.labels[l].value);
    const wikis = ['th', 'ja', 'en'].map(l => ({ lang: l, title: nz(e.sitelinks && e.sitelinks[l + 'wiki'] && e.sitelinks[l + 'wiki'].title) })).filter(x => x.title);
    return { labelTh: lab('th'), labelEn: lab('en'), labelJa: lab('ja'), wikis, source: { ...LICENSE.wikidata, url: 'https://www.wikidata.org/wiki/' + qid } };
  }
  function applyWikidata(p, w) {
    if (!p || !w) return p;
    const out = { ...p, nameTh: p.nameTh || w.labelTh, nameEn: p.nameEn || w.labelEn, nameJa: p.nameJa || w.labelJa, wikis: w.wikis };
    if (w.labelTh) out.name = w.labelTh;
    if (!out.sources.some(s => s.name === 'Wikidata')) out.sources = [...out.sources, w.source];
    return out;
  }
  function withDesc(p, desc) {
    if (!p || !desc) return p;
    const s = { name: 'Wikipedia', license: desc.license, attribution: desc.attribution, licenseUrl: desc.licenseUrl, url: desc.url };
    return { ...p, desc, sources: p.sources.some(x => x.url === desc.url) ? p.sources : [...p.sources, s] };
  }

  /* ---------- Overpass queries (kept small: named features, a radius or a city box, a result cap) ---------- */
  const OQ = {
    temple: ['nwr[amenity=place_of_worship]'],
    food: ['nwr[amenity~"^(restaurant|fast_food|food_court|marketplace)$"]'],
    cafe: ['nwr[amenity=cafe]'],
    view: ['nwr[tourism~"^(viewpoint|attraction)$"]'],
    nature: ['nwr[leisure~"^(park|garden)$"][wikidata]', 'nwr[natural~"^(peak|beach|waterfall|hot_spring)$"]'],
    shop: ['nwr[shop~"^(mall|department_store)$"]'],
    culture: ['nwr[tourism~"^(museum|gallery|theme_park|zoo|aquarium)$"]', 'nwr[historic~"^(castle|monument|memorial)$"][wikidata]'],
    onsen: ['nwr[amenity=public_bath]', 'nwr[natural=hot_spring]'],
    hotel: ['nwr[tourism~"^(hotel|hostel|guest_house)$"]'],
  };
  const OQ_ALL = ['temple', 'view', 'culture', 'nature', 'food', 'cafe', 'onsen', 'shop'];
  const esc = s => String(s).replace(/[\\"]/g, '\\$&');
  const reEsc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function overpassNearby(lat, lng, radius, cat, limit) {
    const area = `(around:${Math.round(radius)},${(+lat).toFixed(5)},${(+lng).toFixed(5)})`;
    const sel = (cat && OQ[cat] ? OQ[cat] : OQ_ALL.flatMap(c => OQ[c])).map(s => `${s}[name]${area};`).join('');
    return `[out:json][timeout:20][maxsize:16000000];(${sel});out center ${limit || 40};`;
  }
  function overpassSearch(q, box, cat, limit) {
    const b = `(${box.join(',')})`; const rx = esc(reEsc(q));
    const base = cat && OQ[cat] ? OQ[cat] : OQ_ALL.flatMap(c => OQ[c]);
    const sel = base.flatMap(s => [`${s}["name"~"${rx}",i]${b};`, `${s}["name:en"~"${rx}",i]${b};`]).join('');
    return `[out:json][timeout:25][maxsize:32000000];(${sel});out center ${limit || 40};`;
  }

  /* ---------- local search over saved/bundled places ---------- */
  const fold = s => String(s || '').toLowerCase().normalize('NFKC').replace(/[\s\-・·'’.,()（）]/g, '');
  function matches(p, q) {
    const f = fold(q); if (!f) return true;
    return [p.name, p.nameTh, p.nameEn, p.nameJa, p.address].some(v => v && fold(v).includes(f));
  }
  function haversineKm(a, b) {
    const R = 6371, r = x => x * Math.PI / 180, dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function searchLocal(list, { q, city, cat, near, radiusKm, limit }) {
    let out = (list || []).filter(p => p && (!city || p.city === city) && (!cat || cat === 'all' || p.cat === cat) && matches(p, q));
    if (near) {
      out = out.map(p => ({ p, d: haversineKm(near, p) })).filter(x => !radiusKm || x.d <= radiusKm).sort((a, b) => a.d - b.d).map(x => ({ ...x.p, distKm: +x.d.toFixed(2) }));
    } else {
      const f = fold(q);
      out.sort((a, b) => (!!b.wikidata - !!a.wikidata) || ((f && fold(a.name).startsWith(f) ? 0 : 1) - (f && fold(b.name).startsWith(f) ? 0 : 1)) || String(a.name).localeCompare(String(b.name)));
    }
    return out.slice(0, limit || 30);
  }
  // Drop duplicates when the same real place comes from two providers (same OSM element or Wikidata item).
  function dedupe(list) {
    const seen = new Set(); const out = [];
    for (const p of list) {
      const keys = [p.id, p.osm && 'osm:' + p.osm, p.wikidata && 'wd:' + p.wikidata].filter(Boolean);
      if (keys.some(k => seen.has(k))) continue;
      keys.forEach(k => seen.add(k)); out.push(p);
    }
    return out;
  }

  const ID_RE = /^(osm:(node|way|relation)\/[0-9]{1,15}|otm:[A-Za-z0-9]{1,40})$/;
  return { LICENSE, CITY_BOX, PREFS, REGIONS, CATS, cityOf, osmCat, osmKind, normOsm, normStation, stayTags, otmCat, normOtm, normWikiSummary, normWikidata, applyWikidata, withDesc, overpassNearby, overpassSearch, searchLocal, dedupe, haversineKm, fold, ID_RE, QID, clip };
});
