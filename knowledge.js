/*
 * TabiTomo travel knowledge: short Thai guides written by the TabiTomo team from official pages.
 * Every article was written from the page in `sourceUrl` as it read on `verifiedAt`; nothing here comes from memory.
 * The text is our own summary in Thai, not a copy of the page, and always links to the original.
 * Facts that change (fees, rules, timetables) must be checked again at the source before travel; the app shows
 * a warning once an article is more than 180 days past its verified date.
 *
 * Fields: id, country, cat (transport|essentials|etiquette|safety|destination), city (optional), title, summary,
 * steps[], warnings[], sourceUrl, sourceOrg, extraSources[{url,org,published}], verifiedAt (YYYY-MM-DD),
 * published (date text shown by the source, or null when the page shows none), lang (article language),
 * sourceLang, icon, tags (extra search words), triggers (when to recommend it for a trip).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TABITOMO_KNOWLEDGE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const V = '2026-12-02';
  const A = (o) => Object.assign({ country: 'jp', lang: 'th', sourceLang: 'en', verifiedAt: V, extraSources: [], warnings: [], tags: [], triggers: {} }, o);

  const articles = [
    /* ---------------- การเดินทาง ---------------- */
    A({
      id: 'tr-ic-card', cat: 'transport', icon: 'card',
      title: 'บัตร IC (Suica, PASMO, ICOCA) ใช้ยังไง',
      summary: 'บัตรเติมเงินใบเดียวแตะขึ้นรถไฟ รถบัส และจ่ายเงินบางร้านได้ ใช้ข้ามภูมิภาคได้',
      steps: [
        'แต่ละภูมิภาคมีบัตร IC ของตัวเอง (เช่น Suica, PASMO) แต่ใช้ได้ทั่วประเทศ',
        'ใช้ขึ้นรถไฟ เปลี่ยนสาย รถบัส และเรือได้ รวมถึงตู้กดน้ำบางตู้ ร้านสะดวกซื้อ และแท็กซี่บางคัน',
        'บัตร IC ทั่วไปส่วนใหญ่ต้องวางมัดจำ 500 เยนตอนซื้อ',
        'นักท่องเที่ยวต่างชาติมีบัตรพิเศษที่ไม่ต้องวางมัดจำ คือ Welcome Suica และ TOURIST PASMO',
        'ตอนเข้าและออกจากสถานี แตะบัตรที่ประตูทุกครั้ง',
      ],
      warnings: ['หน้าต้นทางไม่ได้บอกจุดขาย วิธีเติมเงิน หรือราคาบัตรพิเศษ ให้ดูที่ลิงก์ของ Welcome Suica / TOURIST PASMO ในหน้าต้นทาง'],
      sourceUrl: 'https://www.japan.travel/en/plan/ic-card/', sourceOrg: 'JNTO (องค์การส่งเสริมการท่องเที่ยวแห่งประเทศญี่ปุ่น)', published: null,
      tags: ['suica', 'pasmo', 'icoca', 'ic card', 'บัตรรถไฟ', 'เติมเงิน', 'welcome suica'],
      triggers: { always: true },
    }),
    A({
      id: 'tr-narita', cat: 'transport', icon: 'plane',
      title: 'จากสนามบินนาริตะเข้าโตเกียวด้วยรถไฟ',
      summary: 'มีรถไฟ 3 ระบบ คือ JR (Narita Express), Keisei (Skyliner) และ Narita Sky Access',
      steps: [
        'อาคาร 1 เดิน 5 นาทีถึงสถานี Narita Airport ส่วนอาคาร 2 และ 3 เดิน 5 และ 10 นาทีถึงสถานี Narita Airport Terminal 2・3',
        'Narita Express (JR East) จอดสถานีหลัก เช่น Tokyo, Shinagawa, Shibuya, Shinjuku, Yokohama',
        'Keisei Skyliner ไปทาง Ueno, Nippori และสถานีอื่นตามที่หน้าสนามบินระบุ',
        'ซื้อตั๋วได้ที่เคาน์เตอร์ขายตั๋วรถไฟในสนามบิน',
        'ถ้ามีคำถามเรื่อง JR: JR-East Inquiry Center +81 50-2016-1603 เวลา 10:00–18:00 (มีบริการแปลภาษา)',
      ],
      warnings: ['หน้าสนามบินไม่ได้บอกเวลาเดินทางหรือค่าโดยสาร ต้องดูที่เว็บของบริษัทรถไฟแต่ละแห่ง'],
      sourceUrl: 'https://www.narita-airport.jp/en/access/train/', sourceOrg: 'Narita International Airport Corporation', published: null,
      tags: ['narita', 'nrt', 'นาริตะ', 'skyliner', 'narita express', "n'ex", 'สนามบิน'],
      triggers: { airports: ['NRT'] },
    }),
    A({
      id: 'tr-haneda', cat: 'transport', icon: 'plane',
      title: 'จากสนามบินฮาเนดะเข้าเมืองด้วยรถไฟ',
      summary: 'ต่อรถไฟ Keikyu หรือ Tokyo Monorail ได้จากในอาคารผู้โดยสารเลย',
      steps: [
        'อาคาร 1 และ 2: ชานชาลา Keikyu และ Monorail อยู่ชั้น B1',
        'อาคาร 3: ประตู Keikyu ไปกลางเมืองโตเกียวและโยโกฮามาอยู่ที่ชั้น 2 (โถงขาเข้า) ส่วน Monorail อยู่ชั้น 2 และชั้น 3',
        'เวลาโดยประมาณจากฮาเนดะ: Shinagawa ราว 18 นาที, Hamamatsucho ราว 20 นาที, Tokyo ราว 30 นาที, Shibuya ราว 45 นาที, Shinjuku ราว 50 นาที',
        'ค้นเส้นทางตามอาคารที่ลงได้จากเครื่องมือค้นเส้นทางที่หน้าเว็บสนามบินลิงก์ไว้',
        'ติดต่อ Keikyu 03-5789-8686 หรือ Tokyo Monorail 050-2016-1640 ถ้าต้องการตารางเวลาและค่าโดยสาร',
      ],
      warnings: ['เวลาเป็นค่าประมาณจากหน้าสนามบิน ตารางจริงและค่าโดยสารต้องดูกับบริษัทรถไฟ'],
      sourceUrl: 'https://tokyo-haneda.com/en/access/train', sourceOrg: 'Japan Airport Terminal Co., Ltd. (สนามบินฮาเนดะ)', published: null,
      tags: ['haneda', 'hnd', 'ฮาเนดะ', 'keikyu', 'monorail', 'สนามบิน'],
      triggers: { airports: ['HND'] },
    }),
    A({
      id: 'tr-kansai', cat: 'transport', icon: 'plane',
      title: 'จากสนามบินคันไซไปโอซาก้าและเกียวโต',
      summary: 'สถานีรถไฟเชื่อมกับอาคาร 1 โดยตรง มีทั้ง JR (HARUKA) และ Nankai (Rapi:t)',
      steps: [
        'สถานี Kansai Airport เชื่อมกับชั้น 2 ของอาคาร 1 และอาคาร Aeroplaza',
        'ถ้าลงที่อาคาร 2 ให้นั่งรถชัตเทิลฟรีไปอาคาร 1 ใช้เวลา 7–9 นาที',
        'เวลาโดยประมาณ: Namba ราว 34 นาที (Nankai Rapi:t α), Tennoji ราว 30 นาที (HARUKA), Shin-Osaka ราว 50 นาที (HARUKA), Osaka ราว 65 นาที (Kansai Airport Rapid), Kyoto ราว 75 นาที (HARUKA)',
        'ตารางเวลาและค่าโดยสารดูที่หน้าของ JR West และ Nankai ที่สนามบินลิงก์ไว้',
      ],
      warnings: ['เวลาเป็นค่าประมาณจากหน้าสนามบิน'],
      sourceUrl: 'https://www.kansai-airport.or.jp/en/access/from-airport/train', sourceOrg: 'Kansai International Airport (เว็บไซต์สนามบินคันไซ)', published: null,
      tags: ['kansai', 'kix', 'คันไซ', 'haruka', 'rapit', 'nankai', 'สนามบิน'],
      triggers: { airports: ['KIX'] },
    }),
    A({
      id: 'tr-shinkansen-luggage', cat: 'transport', icon: 'suitcase',
      title: 'กระเป๋าใหญ่บนชินคันเซ็น ต้องจองที่ไหม',
      summary: 'สาย Tokaido, Sanyo, Kyushu และ Nishi-Kyushu: กระเป๋ารวม 3 ด้านเกิน 160 ซม. ต้องจองที่นั่งที่มีที่วางกระเป๋า',
      steps: [
        'วัดกระเป๋า: กว้าง + ยาว + สูง รวมกัน',
        'ไม่เกิน 160 ซม.: วางที่เท้าหรือชั้นเหนือศีรษะ ไม่ต้องจอง',
        '161–250 ซม.: ต้องจอง "ที่นั่งที่มีพื้นที่วางกระเป๋าขนาดใหญ่" ไม่มีค่าใช้จ่ายเพิ่มจากค่าที่นั่งจอง',
        'เกิน 250 ซม.: นำขึ้นรถไม่ได้',
        'จองได้ที่ห้องขายตั๋ว JR (บอกพนักงาน) ตู้ขายตั๋วที่นั่งจอง หรือจองออนไลน์',
        'ถ้าไม่ได้จองแต่นำกระเป๋าขนาดนี้ขึ้น ต้องจ่าย 1,000 เยน (รวมภาษี) และวางในที่ที่พนักงานกำหนด',
      ],
      warnings: [
        'กฎนี้ใช้กับชินคันเซ็นสาย Tokaido, Sanyo, Kyushu และ Nishi-Kyushu เท่านั้น ไม่ใช่รถไฟธรรมดา',
        'ถ้าพลาดรถไฟขบวนที่จองไว้ ต้องจองใหม่',
      ],
      sourceUrl: 'https://global.jr-central.co.jp/en/info/oversized-baggage', sourceOrg: 'Central Japan Railway Company (JR Central)', published: null,
      extraSources: [{ url: 'https://www.westjr.co.jp/global/en/howto/baggage/', org: 'West Japan Railway Company (JR West)', published: null }],
      tags: ['shinkansen', 'ชินคันเซ็น', 'กระเป๋า', 'luggage', 'baggage', 'tokaido'],
      triggers: { multiCity: true },
    }),

    /* ---------------- ของจำเป็น ---------------- */
    A({
      id: 'es-visa-thai', cat: 'essentials', icon: 'passport',
      title: 'คนไทยเข้าญี่ปุ่นต้องมีวีซ่าไหม',
      summary: 'คนไทยที่ถือหนังสือเดินทางแบบ IC (ชิปอิเล็กทรอนิกส์) อยู่ระยะสั้นได้ไม่เกิน 15 วันโดยไม่ต้องขอวีซ่า',
      steps: [
        'ตรวจว่าหนังสือเดินทางเป็นแบบ IC (มีชิป) ถ้าไม่ใช่ ยังต้องขอวีซ่า',
        'การยกเว้นวีซ่าใช้กับการพำนักระยะสั้นไม่เกิน 15 วันติดต่อกัน',
        'ถ้าจะอยู่เกิน 15 วัน หรือไปทำงาน ต้องขอวีซ่าล่วงหน้า',
        'การยื่นขอวีซ่าทำผ่านศูนย์ JVAC ไม่ใช่ที่สถานทูตโดยตรง (ตามหน้าสถานทูต)',
      ],
      warnings: [
        'ผู้ที่เคยถูกเนรเทศ อยู่ในช่วงห้ามเข้าประเทศ หรือเคยถูกตัดสินจำคุกเกิน 1 ปี จะไม่ได้รับอนุญาตให้เข้าประเทศ',
        'กฎเข้าเมืองเปลี่ยนได้ ตรวจที่หน้าสถานทูตญี่ปุ่นอีกครั้งก่อนจองตั๋ว',
      ],
      sourceUrl: 'https://www.th.emb-japan.go.jp/itpr_en/visaindex.html', sourceOrg: 'สถานเอกอัครราชทูตญี่ปุ่นประจำประเทศไทย', published: '2026/7/1',
      extraSources: [{ url: 'https://www.mofa.go.jp/press/release/press6e_000126.html', org: 'กระทรวงการต่างประเทศญี่ปุ่น (MOFA)', published: 'June 25, 2013' }],
      tags: ['visa', 'วีซ่า', 'passport', 'หนังสือเดินทาง', 'ตม', 'immigration', '15 วัน'],
      triggers: { always: true },
    }),
    A({
      id: 'es-vjw', cat: 'essentials', icon: 'phone',
      title: 'Visit Japan Web คืออะไร',
      summary: 'บริการออนไลน์ของรัฐบาลญี่ปุ่นสำหรับขั้นตอนตอนเข้าประเทศ (ตรวจคนเข้าเมืองและศุลกากร) และการซื้อของปลอดภาษี',
      steps: [
        'Visit Japan Web ใช้ทำขั้นตอนขาเข้า (ตรวจคนเข้าเมืองและศุลกากร) แบบออนไลน์',
        'มีบริการซื้อของปลอดภาษี (Tax-free) ด้วย',
        'หน้าที่อ่านไม่ได้บอกขั้นตอนลงทะเบียน ให้กดลิงก์ไปหน้าบริการจริงจากหน้าต้นทาง',
      ],
      warnings: ['ต้นทางอัปเดตล่าสุด 16 ก.ค. 2024 ตรวจขั้นตอนปัจจุบันที่เว็บบริการก่อนเดินทาง'],
      sourceUrl: 'https://www.digital.go.jp/en/services/visit_japan_web-en/', sourceOrg: 'Digital Agency รัฐบาลญี่ปุ่น', published: 'Last Updated: Jul 16, 2024',
      tags: ['visit japan web', 'vjw', 'qr', 'ศุลกากร', 'customs', 'ตม'],
      triggers: { always: true },
    }),
    A({
      id: 'es-money', cat: 'essentials', icon: 'yen',
      title: 'เงินสด ATM และการแลกเงินในญี่ปุ่น',
      summary: 'ญี่ปุ่นยังใช้เงินสดเยอะ พกเงินสดไว้บ้าง ตู้ ATM ที่รับบัตรต่างประเทศมีทั่วไป',
      steps: [
        'สกุลเงินคือเยน ธนบัตร 1,000 / 2,000 / 5,000 / 10,000 เยน เหรียญ 1 / 5 / 10 / 50 / 500 เยน',
        'สนามบินใหญ่มีจุดแลกเงินในโถงขาเข้า',
        'ตู้ ATM ของ Seven Bank (ส่วนใหญ่อยู่ในเซเว่น) รับบัตรต่างประเทศ และมีหน้าจอภาษาไทย',
        'ตู้ Japan Post Bank (ส่วนใหญ่อยู่ในที่ทำการไปรษณีย์) มีทั่วประเทศและมีภาษาอังกฤษ',
      ],
      warnings: [
        'กดเงินที่ ATM มักมีค่าธรรมเนียม และค่าธรรมเนียมเปลี่ยนตามช่วงเวลา',
        'ไม่ใช่ทุกตู้ที่เปิด 24 ชั่วโมง',
        'ถ้าพกเงินสดหรือหลักทรัพย์เกิน 1,000,000 เยน ต้องสำแดงต่อศุลกากร',
      ],
      sourceUrl: 'https://www.japan.travel/en/plan/currency/', sourceOrg: 'JNTO (องค์การส่งเสริมการท่องเที่ยวแห่งประเทศญี่ปุ่น)', published: null,
      tags: ['เงิน', 'atm', 'แลกเงิน', 'yen', 'เยน', 'cash', 'seven bank'],
      triggers: { always: true },
    }),
    A({
      id: 'es-taxfree', cat: 'essentials', icon: 'bag',
      title: 'ซื้อของปลอดภาษี (Tax-free) และระบบคืนภาษีแบบใหม่',
      summary: 'นักท่องเที่ยวซื้อของปลอดภาษีได้ตามเงื่อนไข และตั้งแต่ 1 พ.ย. 2026 เปลี่ยนเป็นระบบคืนภาษีหลังศุลกากรตรวจตอนออกประเทศ',
      steps: [
        'ต้องเป็นนักท่องเที่ยวต่างชาติที่เข้าญี่ปุ่นมาไม่เกิน 6 เดือน และต้องนำของออกนอกประเทศ',
        'ของทั่วไป: ซื้อรวมตั้งแต่ 5,000 เยน (ไม่รวมภาษี) ต่อร้านต่อวัน',
        'ของสิ้นเปลือง (เช่น อาหาร เครื่องสำอาง): 5,000–500,000 เยนต่อร้านต่อวัน และต้องอยู่ในบรรจุภัณฑ์ห้ามเปิดในญี่ปุ่น',
        'ใช้ QR code ของ Visit Japan Web ได้ และไปให้ศุลกากรตรวจที่สนามบินขาออก ควรทำก่อนเช็กอิน',
        'ซื้อตั้งแต่ 1 พ.ย. 2026: ใช้ "ระบบคืนเงิน" คือได้เงินภาษีคืนหลังศุลกากรยืนยันตอนออกประเทศว่านำของออกไปจริง',
      ],
      warnings: [
        'ตั้งแต่ 1 เม.ย. 2025 ของที่ผู้ซื้อส่งไปต่างประเทศเองทางพัสดุ ไม่ได้รับสิทธิ์ปลอดภาษี',
        'หน้าของสำนักงานการท่องเที่ยวญี่ปุ่น (JTA) ที่อ่าน ยังอธิบายระบบเดิมและไม่ได้พูดถึงวันที่ 1 พ.ย. 2026 ส่วนหน้า JNTO พูดถึง ให้ถามร้านค้าหรือตรวจที่ต้นทางอีกครั้ง',
      ],
      sourceUrl: 'https://www.japan.travel/en/plan/japans-tax-exemption/', sourceOrg: 'JNTO (องค์การส่งเสริมการท่องเที่ยวแห่งประเทศญี่ปุ่น)', published: null,
      extraSources: [{ url: 'https://www.mlit.go.jp/kankocho/tax-free/page01_000113.html', org: 'Japan Tourism Agency (JTA)', published: null }],
      tags: ['tax free', 'ปลอดภาษี', 'คืนภาษี', 'ช้อปปิ้ง', 'shopping', 'vat'],
      triggers: { cats: ['shop'], styles: ['ช้อปปิ้ง'] },
    }),

    /* ---------------- มารยาท ---------------- */
    A({
      id: 'et-onsen', cat: 'etiquette', icon: 'bath',
      title: 'อาบน้ำออนเซ็นและเซนโตครั้งแรก',
      summary: 'ล้างตัวก่อนลงบ่อ ไม่เอาผ้าลงน้ำ และเช็กเรื่องรอยสักก่อนไป',
      steps: [
        'ส่วนใหญ่แยกบ่อชายหญิง ถอดเสื้อผ้าทั้งหมดก่อนเข้า (บางที่ที่ใช้บ่อร่วมกันต้องใส่ชุดว่ายน้ำ)',
        'ล้างตัวก่อนลงบ่อ นั่งบนเก้าอี้เล็กแล้วใช้ขันราดน้ำ',
        'ปิดฝักบัวเมื่อไม่ใช้ และอย่าให้น้ำกระเด็นใส่คนอื่น',
        'อย่าเอาผ้าเช็ดตัวหรือของอื่นลงในน้ำ มัดผมให้เรียบร้อย',
        'บ่อมีไว้แช่ ไม่ใช่ว่ายน้ำ น้ำอาจร้อนมาก ให้ลองเท้าก่อนและพักบ่อย ๆ',
        'ออนเซ็นมักมีแชมพู สบู่ และผ้าให้ ส่วนเซนโต (โรงอาบน้ำสาธารณะ) ต้องเช่าหรือเตรียมไปเอง',
      ],
      warnings: [
        'ออนเซ็นส่วนใหญ่ห้ามผู้มีรอยสัก แต่โรงอาบน้ำสาธารณะส่วนใหญ่อนุญาต',
        'ถ้าไม่สะดวกใจหรือมีรอยสัก เลือกบ่อส่วนตัว (kashikiri) หรือห้องเรียวกังที่มีบ่อในห้อง ซึ่งราคาสูงกว่า',
      ],
      sourceUrl: 'https://www.japan.travel/en/guide/bathing-manners-and-tips', sourceOrg: 'JNTO (องค์การส่งเสริมการท่องเที่ยวแห่งประเทศญี่ปุ่น)', published: null,
      tags: ['onsen', 'ออนเซ็น', 'sento', 'เซนโต', 'รอยสัก', 'tattoo', 'อาบน้ำ'],
      triggers: { cats: ['onsen'] },
    }),
    A({
      id: 'et-shrine-temple', cat: 'etiquette', icon: 'torii',
      title: 'ไหว้ศาลเจ้าและวัดอย่างถูกวิธี',
      summary: 'ศาลเจ้า: โค้ง 2 ตบมือ 2 โค้ง 1 ส่วนวัด: พนมมือเงียบ ๆ ไม่ตบมือ',
      steps: [
        'ศาลเจ้า (ชินโต) มีประตูโทริอิ โค้งหนึ่งครั้งก่อนผ่าน และเดินค่อนซ้ายหรือขวา ไม่เดินกลางทาง',
        'ล้างมือที่บ่อน้ำ (temizuya): ราดมือซ้ายด้วยมือขวา ราดมือขวาด้วยมือซ้าย แล้วรินน้ำใส่มือซ้ายเพื่อบ้วนปาก บ้วนข้างบ่อ',
        'ไหว้ที่ศาลเจ้า: หยอดเหรียญ สั่นกระดิ่ง โค้ง 2 ครั้ง ตบมือ 2 ครั้ง อธิษฐาน แล้วโค้งอีก 1 ครั้ง',
        'ไหว้ที่วัด (พุทธ): ถวายเงิน แล้วพนมมืออธิษฐานเงียบ ๆ ไม่ตบมือ',
        'ใส่รองเท้าที่ถอดง่ายและใส่ถุงเท้า เพราะบางอาคารต้องถอดรองเท้า',
      ],
      warnings: [
        'ห้ามแตะกระบวยตักน้ำกับปาก',
        'ทำตามป้ายห้ามถ่ายรูปหรือวิดีโอ และไม่พูดเสียงดัง',
        'บทความต้นทางเผยแพร่ปี 2020 รายละเอียดอาจต่างกันในแต่ละที่',
      ],
      sourceUrl: 'https://www.japan.travel/en/us/blog/shrine-temple-visits-best-practices/', sourceOrg: 'JNTO (องค์การส่งเสริมการท่องเที่ยวแห่งประเทศญี่ปุ่น)', published: 'Jan. 24, 2020',
      tags: ['ศาลเจ้า', 'วัด', 'shrine', 'temple', 'torii', 'โทริอิ', 'ไหว้'],
      triggers: { cats: ['temple'] },
    }),
    A({
      id: 'et-basics', cat: 'etiquette', icon: 'bow',
      title: 'มารยาทพื้นฐานและคำพูดที่ใช้บ่อย',
      summary: 'คำว่า sumimasen ใช้ได้หลายแบบ คนญี่ปุ่นไม่ค่อยสัมผัสตัวกัน และโรงแรมไม่ต้องให้ทิป',
      steps: [
        '"Sumimasen" ปกติแปลว่าขอโทษ แต่ใช้แทน "ขอโทษนะคะ/ครับ" (เรียกคน) หรือ "ขอบคุณ" ได้ตามบริบท',
        '"Arigato gozaimasu" คือขอบคุณแบบตรง ๆ ส่วน "Yoroshiku onegaishimasu" ใช้ตอนฝากหรือขอให้ช่วย และตอนพบกันครั้งแรก',
        'คนญี่ปุ่นไม่ค่อยสัมผัสตัวตอนทักทาย พยักหน้าหรือโค้งเล็กน้อยตอนทักทาย และตอนเข้าออกร้านก็ช่วยได้มาก',
        'โรงแรมแบบตะวันตกส่วนใหญ่ไม่ต้องให้ทิป',
        'ที่เรียวกัง ทำตามกฎที่ติดไว้ในห้องอาบน้ำรวม ส่วนชุดยูกาตะในห้อง บางที่ใส่ออกไปข้างนอกได้ บางที่ไม่ได้',
      ],
      warnings: ['ถ้าไม่แน่ใจ ให้สังเกตคนรอบข้างหรือถามพนักงาน'],
      sourceUrl: 'https://www.japan.travel/en/guide/understanding-and-mastering-japanese-manners-and-etiquette/', sourceOrg: 'JNTO (องค์การส่งเสริมการท่องเที่ยวแห่งประเทศญี่ปุ่น)', published: null,
      tags: ['มารยาท', 'manners', 'ทิป', 'tip', 'sumimasen', 'ryokan', 'เรียวกัง', 'yukata'],
      triggers: { always: true },
    }),

    /* ---------------- ความปลอดภัยและฉุกเฉิน ---------------- */
    A({
      id: 'sf-emergency', cat: 'safety', icon: 'sos',
      title: 'เบอร์ฉุกเฉินและสายด่วนนักท่องเที่ยว',
      summary: 'ตำรวจ 110 · ดับเพลิง/รถพยาบาล 119 · Japan Visitor Hotline 050-3816-2787 ตลอด 24 ชม.',
      steps: [
        'เหตุด่วนแจ้งตำรวจ: 110',
        'ไฟไหม้หรือเรียกรถพยาบาล: 119',
        'Japan Visitor Hotline: 050-3816-2787 (โทรจากต่างประเทศ +81-50-3816-2787) ตลอด 24 ชม. ทุกวัน ช่วยเรื่องอุบัติเหตุ เจ็บป่วย ภัยพิบัติ และข้อมูลท่องเที่ยว',
        'ของหาย ติดต่อศูนย์ของหายของตำรวจ: 0570-550-142',
        'ตำรวจ ข้อมูลทั่วไป (มีภาษาอังกฤษ): 03-3503-8484',
      ],
      warnings: ['สายด่วนนักท่องเที่ยวรองรับภาษาอังกฤษ จีน เกาหลี (และญี่ปุ่น) ยังไม่มีภาษาไทย ควรเตรียมประโยคภาษาอังกฤษหรือญี่ปุ่นสั้น ๆ ไว้'],
      sourceUrl: 'https://www.japan.travel/en/plan/hotline/', sourceOrg: 'JNTO (องค์การส่งเสริมการท่องเที่ยวแห่งประเทศญี่ปุ่น)', published: null,
      tags: ['ฉุกเฉิน', 'emergency', '110', '119', 'hotline', 'ตำรวจ', 'รถพยาบาล', 'ของหาย', 'ลืมของ', 'ทำของหาย', 'lost'],
      triggers: { always: true },
    }),
    A({
      id: 'sf-earthquake', cat: 'safety', icon: 'quake',
      title: 'เจอแผ่นดินไหวหรือเตือนสึนามิ ทำอะไร',
      summary: 'ได้ยินเสียงเตือนแผ่นดินไหวให้ดูแลความปลอดภัยตัวเองก่อน ถ้าสั่นแรงหรือนานอยู่ใกล้ทะเล ให้ขึ้นที่สูงทันที',
      steps: [
        'คำเตือนแผ่นดินไหวล่วงหน้าออกทางทีวี วิทยุ และมือถือ พร้อมเสียงเตือนพิเศษ ได้ยินแล้วตั้งสติและหาที่ปลอดภัยก่อน แม้ยังไม่รู้สึกว่าสั่น',
        'ถ้าอยู่ในอาคารที่ทนแผ่นดินไหว อย่าเพิ่งออกไปข้างนอกจนกว่าจะปลอดภัย',
        'คำเตือนสึนามิออกประมาณ 3 นาทีหลังแผ่นดินไหว ถ้ารู้สึกสั่นแรง หรือสั่นเบาแต่นาน ให้อพยพขึ้นที่สูงทันที อย่าตัดสินเองว่าไม่อันตราย',
        'อยู่บนที่สูงจนกว่าจะยกเลิกคำเตือนสึนามิ',
        'ที่หลบภัยมักเป็นโรงเรียนหรือศูนย์ชุมชน โรงแรมบางแห่งรับผู้อพยพ ถามที่พักของคุณไว้ก่อน',
      ],
      warnings: ['ติดตามข่าวจากกรมอุตุนิยมวิทยาญี่ปุ่น (JMA) และ NHK WORLD ตามลิงก์ในหน้าต้นทาง'],
      sourceUrl: 'https://www.jnto.go.jp/safety-tips/eng/index.html', sourceOrg: 'Japan Tourism Agency / JNTO', published: null,
      tags: ['แผ่นดินไหว', 'earthquake', 'สึนามิ', 'tsunami', 'อพยพ', 'ภัยพิบัติ', 'disaster'],
      triggers: { always: true },
    }),
    A({
      id: 'sf-app', cat: 'safety', icon: 'phone',
      title: 'แอปเตือนภัย Safety tips และช่องทางข่าวภัยพิบัติ',
      summary: 'แอปฟรีจากสำนักงานการท่องเที่ยวญี่ปุ่น ส่งแจ้งเตือนแผ่นดินไหว สึนามิ และอากาศรุนแรง รองรับ 15 ภาษา',
      steps: [
        'ดาวน์โหลดแอป "Safety tips" ก่อนเดินทาง แอปรองรับ 15 ภาษา',
        'แอปแจ้งเตือนแผ่นดินไหวล่วงหน้า เตือนสึนามิ และเตือนอากาศรุนแรงพิเศษ มีผังวิธีรับมือและบัตรสื่อสารให้ใช้',
        'ติดตามบัญชี X @JapanSafeTravel ของ JNTO สำหรับข่าวภัยพิบัติ',
        'NHK WORLD-JAPAN มีช่องภาษาอังกฤษ 24 ชม. สำหรับข่าวภัยพิบัติ',
      ],
      warnings: [],
      sourceUrl: 'https://www.mlit.go.jp/kankocho/seisaku_seido/kihonkeikaku/jizoku_kankochi/anzenkakuho/inbound/tool.html', sourceOrg: 'Japan Tourism Agency (สำนักงานการท่องเที่ยวญี่ปุ่น)', published: '最終更新日 2026年4月2日', sourceLang: 'ja',
      tags: ['safety tips', 'แอป', 'app', 'เตือนภัย', 'แผ่นดินไหว', 'สึนามิ'],
      triggers: { always: true },
    }),

    /* ---------------- คู่มือเมือง ---------------- */
    A({
      id: 'ds-tokyo-subway', cat: 'destination', city: 'tokyo', icon: 'train',
      title: 'โตเกียว: ขึ้นรถไฟใต้ดินให้คล่อง',
      summary: 'มีสองบริษัท Tokyo Metro (9 สาย) กับ Toei (4 สาย) ตั๋วแยกกัน ใช้ Suica/PASMO ได้ทั้งคู่',
      steps: [
        'Tokyo Metro มี 9 สาย ส่วน Toei มี 4 สาย (Asakusa, Mita, Shinjuku, Oedo) ตั๋วเที่ยวเดียวของสองบริษัทแยกกัน',
        'ค่าโดยสารตามระยะทาง: Tokyo Metro 180–330 เยน, Toei 180–430 เยน',
        'ถ้าซื้อตั๋วกระดาษ เก็บไว้จนออกจากสถานี เพราะต้องใช้ตอนออก',
        'Suica / PASMO ซื้อที่ตู้ขายตั๋วในสถานีได้ (มัดจำ 500 เยน คืนได้) แตะเข้าแตะออก มีแบบในมือถือด้วย',
        'มีบัตรนั่งไม่จำกัด 24 / 48 / 72 ชั่วโมง ต้องใช้หนังสือเดินทางตอนซื้อ',
        'รถไฟวิ่งราว 5:00–24:00 ขบวนสุดท้ายราว 23:30–00:30 ชั่วโมงเร่งด่วนราว 7:30–9:30 และ 17:30–19:30',
      ],
      warnings: [
        'รถไฟใต้ดินโตเกียวไม่ใช่ของ JR ใช้ JR Pass ไม่ได้',
        'ต่อแถวตามจุด ให้คนลงก่อน ไม่ควรกินดื่มหรือคุยโทรศัพท์บนรถ ที่นั่งสำรองเป็นของผู้สูงอายุ คนท้อง และผู้พิการ',
      ],
      sourceUrl: 'https://www.gotokyo.org/en/plan/getting-around/subways/', sourceOrg: 'GO TOKYO (Tokyo Convention & Visitors Bureau)', published: 'Updated: September 1, 2026',
      tags: ['tokyo', 'โตเกียว', 'subway', 'metro', 'รถไฟใต้ดิน', 'toei', 'jr pass'],
      triggers: { cities: ['tokyo'] },
    }),
    A({
      id: 'ds-osaka', cat: 'destination', city: 'osaka', icon: 'train',
      title: 'โอซาก้า: เข้าใจย่านและการเดินทางในเมือง',
      summary: 'เมืองแบ่งเป็นคิตะ (อุเมดะ) กับมินามิ (นัมบะ เท็นโนจิ) มีสาย JR Loop วนรอบเมืองและรถไฟใต้ดินแบบตาราง',
      steps: [
        'ย่านคิตะมีศูนย์กลางที่อุเมดะ ย่านมินามิคือนัมบะและเท็นโนจิ',
        'สาย JR Osaka Loop Line วิ่งเป็นวงรอบเมือง',
        'Osaka Metro วิ่งเป็นตารางครอบคลุมเมืองเกือบทั้งหมด',
        'รถเมล์เมืองโอซาก้าคิดราคาเดียว 210 เยนแทบทุกช่วง (มีข้อยกเว้นบางสาย)',
        'สอบถามข้อมูลท่องเที่ยว: Osaka Call Center 06-6131-4550 ทุกวัน 9:00–17:30',
      ],
      warnings: ['ค่าโดยสารในหน้าต้นทางไม่มีวันที่กำกับ อาจไม่ล่าสุด', 'ถนนรถติดบ่อย ที่จอดรถย่านอุเมดะถึงนัมบะมักเต็มช่วงวันหยุด'],
      sourceUrl: 'https://osaka-info.jp/en/information/useful-access/', sourceOrg: 'OSAKA INFO (Osaka Convention & Tourism Bureau)', published: null,
      tags: ['osaka', 'โอซาก้า', 'umeda', 'namba', 'loop line', 'metro'],
      triggers: { cities: ['osaka'] },
    }),
    A({
      id: 'ds-kyoto', cat: 'destination', city: 'kyoto', icon: 'torii',
      title: 'เกียวโต: กฎมารยาทที่เมืองขอให้รู้',
      summary: 'เมืองเกียวโตทำคู่มือกฎและข้อแนะนำสำหรับผู้มาเยือน ขอให้เคารพชุมชนท้องถิ่น',
      steps: [
        'สมาคมการท่องเที่ยวเมืองเกียวโตทำกฎและข้อแนะนำสำหรับนักท่องเที่ยวเป็นไฟล์ PDF (อังกฤษ จีน)',
        'เมืองขอให้นักท่องเที่ยวใส่ใจชุมชนท้องถิ่น และช่วยรักษาสิ่งแวดล้อมและมรดกวัฒนธรรมของเกียวโต',
        'เปิดหน้าต้นทางแล้วดาวน์โหลด PDF ภาษาอังกฤษไว้อ่านก่อนไป',
        'เมืองมีหน้าแยกเรื่องการสูบบุหรี่บนถนน และมารยาทในย่านกิอง (ลิงก์อยู่ในหน้าต้นทาง)',
      ],
      warnings: ['TabiTomo ยังไม่ได้อ่านไฟล์ PDF กฎฉบับเต็ม บทความนี้จึงไม่ได้สรุปข้อห้ามรายข้อ'],
      sourceUrl: 'https://kyoto.travel/en/info/enjoy-respect-kyoto/mind-your-manners.html', sourceOrg: 'Kyoto City Tourism Association (DMO KYOTO)', published: '05 OCT 2023',
      tags: ['kyoto', 'เกียวโต', 'gion', 'กิอง', 'มารยาท', 'manners'],
      triggers: { cities: ['kyoto'] },
    }),
    A({
      id: 'ds-hokkaido-winter', cat: 'destination', city: 'hokkaido', icon: 'snow',
      title: 'ฮอกไกโดหน้าหนาว: เตรียมตัวและเดินทางให้ปลอดภัย',
      summary: 'ธันวาคมถึงกุมภาพันธ์อากาศต่ำกว่าศูนย์ ต้องมีเสื้อโค้ทหนา และไม่ควรขับรถถ้าไม่ชินถนนหิมะ',
      steps: [
        'เดือนธันวาคม อุณหภูมิเฉลี่ยรายวันของซัปโปโรต่ำกว่าจุดเยือกแข็ง',
        'ธ.ค.–ก.พ. ต้องมีเสื้อดาวน์หรือโค้ทหนา ถุงมือ หมวก และที่ปิดหู ถ้าไม่มีเสื้อกันหนาว ลองเช่าชุดหน้าหนาว',
        'ถ้าไม่ชินถนนหิมะ การขับรถอันตราย ที่ที่รถไฟไปไม่ถึง ใช้รถบัสนำเที่ยวแบบมีรอบประจำ',
        'ก่อนออกเดินทางแต่ละวัน เช็ก "Hokkaido Travel safety information" เรื่องการเดินทาง อากาศ และถนน',
      ],
      warnings: [
        'ช่วงพายุหิมะอาจมีประกาศเตือน (เช่น 4–6 ก.พ. 2025) หลีกเลี่ยงความเสี่ยงที่ไม่จำเป็น',
        'หน้าต้นทางเผยแพร่ 6 ธ.ค. 2023 และบางส่วนแปลด้วยเครื่อง',
      ],
      sourceUrl: 'https://www.visit-hokkaido.jp/en/feature/travelguide_winter', sourceOrg: 'Hokkaido Tourism Organization (HOKKAIDO LOVE!)', published: '2023.12.06',
      extraSources: [{ url: 'https://visit-hokkaido.jp/en/news/detail_235.html', org: 'Hokkaido Tourism Organization', published: null }],
      tags: ['hokkaido', 'ฮอกไกโด', 'หิมะ', 'snow', 'winter', 'หน้าหนาว', 'sapporo', 'ซัปโปโร'],
      triggers: { cities: ['hokkaido'], months: [11, 12, 1, 2, 3] },
    }),
  ];

  return {
    version: 1,
    builtAt: V,
    countries: { jp: { th: 'ญี่ปุ่น', ja: '日本', en: 'Japan' } },
    articles,
  };
});
