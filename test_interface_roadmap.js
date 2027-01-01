// Test dot chuan hoa 30/10: lo trinh nhin thay duoc, tuan tu; cong 80% tinh dung
// tren so lieu moi nhat sau dot expand12; buoc tiep theo noi bat trong tung chuong.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function txt(el) { return (el && el.textContent || "").replace(/\s+/g, " "); }
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  w.__supabaseReady = Promise.resolve(null);
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  // SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
function click(w, sel) { const el = w.document.querySelector(sel); if (el) el.click(); return el; }


function openAllLazy(w, tr) {
  /* v170 N3: ban do nap luoi — mo het than chuong/chang chua nap truoc khi dem.
     EN: bam nut [data-chapter] cua section chua [data-lazy-body];
     ZH: bam summary cua details[data-zhlazy]; TC/TP: bam nut [data-stage-node]
     cua section chua [data-lazy-stage]. Nap dong bo ngay khi bam. */
  var guard = 0;
  if (tr === "en") {
    while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
      var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
      var btn = sec && sec.querySelector("[data-chapter]");
      if (!btn) break;
      btn.click();
    }
  } else if (tr === "zh") {
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 10) {
      var det = w.document.querySelector("#app [data-zhlazy]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else {
    while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
      var sec2 = w.document.querySelector("#app [data-lazy-stage]").closest("section");
      var btn2 = sec2 && sec2.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click();
    }
  }
}

async function main() {
  const w = loadWindow();
  // ---- IELTS: buoc + cong 80% tung chuong (so lieu sau expand10, khop pin phase3) ----
  // SUA 31/10 dot expand15: 6 chuong dau +18 bai Doc (2,0:+3, 2,5:+2, 3,0:+2, 3,5:+3, 4,0:+4, 4,5:+4); cong va nguong tinh theo cong thuc cu (nguong = ceil(cong*0,8)).
  const expCh = { "Band 1,0": [6, 5, 4], "Band 1,5": [6, 5, 4], /* SUA 23/12 v315 F5b P2-S2-13: +4 chang dem/nang cao tro noi dung cu (1,0/1,5: 6 buoc, cong 5, nguong 4; 8,0/9,0: 7 buoc, cong 6, nguong 5) */ "Band 2,0": [111, 108, 87], /* SUA 19/12 v308: [95,92,74]->[111,108,87] do Đợt A +16 buoc */ /* SUA 04/12 v281: [94,91,73]->[95,92,74] do +1 bo so dem v280; SUA 29/11 v267 WB S7: gram2 dời từ ch1 xuống Band 2,0 (+1 bước, +1 cổng, ngưỡng ceil(91*0,8)=73) */ "Band 2,5": [99, 96, 77], "Band 3,0": [143, 141, 113], /* SUA 19/12 v308: [118,116,93]->[143,141,113] do Đợt A +25 buoc */ "Band 3,5": [93, 91, 73], "Band 4,0": [150, 148, 119], /* SUA 19/12 v308: [102,100,80]->[150,148,119] do Đợt A +48 buoc */ "Band 4,5": [107, 106, 85], "Band 5,0": [164, 163, 131], /* SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), [161,160,128]->[164,163,131] */ "Band 5,5": [221, 220, 176], /* SUA 19/12 v308: [159,158,127]->[221,220,176] do Đợt A +62 buoc */ /* SUA 28/11 v266: +30 buoc (8 LP + 1 vocab B0 + 8 Viet + 13 Doc) */ /* SUA 28/11 v265: 6 chuong +1 buoc/+1 cong (bo labelling) */ "Band 6,0": [163, 162, 130], "Band 6,5": [172, 171, 137], "Band 7,0": [280, 278, 223], "Band 7,5+": [102, 101, 81], "Band 8,5": [159, 158, 127] /* SUA 01/01 v335: [158,157,126]->[159,158,127] do +1 buoc tu vung Octanove moi */, "Band 8,0": [7, 6, 5], "Band 9,0": [7, 6, 5] }; /* SUA 19/12 v308: [110,109,88]->[160,159,128] do Đợt A +50 buoc C2 */ /* SUA 05/12 v284: 6,0 [162,161,129]->[164,163,131], 6,5 [167,166,133]->[169,168,135], 7,0 [270,269,216]->[275,274,220], 7,5+ [100,99,80]->[102,101,81], 8,5 [106,105,84]->[110,109,88] do +8 bo Nghe S4 + 3 muc van hoa tranh luan Band 7,0 + 4 drills Band 8,5; SUA 06/12 v285: 3,0 [115,113,91]->[118,116,93], 4,0 [99,97,78]->[102,100,80], 4,5 [104,103,83]->[107,106,85], 7,0 [275,274,220]->[278,277,222] do +12 muc van hoa v285-012 SUA 05/12 v282: 4,5/5,5/6,5/7,0 +2/+2/+3/+3 buoc do +10 bo Nghe dai §6.8 (8 bo S1 + 2 bo diagram S4); SUA 04/12 v279: Band 4,5 [101,100,80]->[102,101,81], 5,5 [156,155,124]->[157,156,125], 6,5 [163,162,130]->[164,163,131], 7,5+ [99,98,79]->[100,99,80] do +4 thu Task 1 GT */ /* SUA 20/11 v225: them chuong Band 8,5 [62 buoc, cong 61, nguong ceil(61*0,8)=49] */ /* SUA 03/12 v276: +44 buoc tu vung, [62,61,49]->[106,105,84] */ /* SUA 17/11 v213: Band 5,0 +1 buoc do +1 muc ngu phap EN (149 muc); SUA 16/11 v203: +14 muc EN trang trong/than mat (3,5:+2, 4,5:+2, 5,0:+3, 5,5:+3, 6,0:+3, 6,5:+1); SUA 15/11 v193: +23 tram ngu phap EN sinh buoc (2,0:+1, 2,5:+1, 3,0:+2, 3,5:+1, 4,0:+3, 4,5:+2, 5,0:+1, 5,5:+3, 6,0:+3, 6,5:+4, 7,0:+1, 7,5+:+1) */ /* SUA 31/10 dot expand19: +5 bai Noi 7,5+ (P1+2, P2+3) cua worker 1, buoc 93->98, cong 92->97, nguong ceil(97*0,8)=78; truoc dot 19: [93,92,74] */
  /* SUA 29/11 v268 V5: 6,5 +1 bo Nghe (162->163), 7,0 +1 bo Nghe (266->267) */
  Object.keys(expCh).forEach(function (b) {
    const got = w.eval("(function(){var s=rbChSteps('" + b + "'),g=rbGateSteps('" + b + "');return [s.length,g.length,Math.ceil(g.length*0.8)];})()");
    check("R1 chuong " + b + " buoc/cong/nguong 80%", JSON.stringify(got) === JSON.stringify(expCh[b]), JSON.stringify(got));
  });
  const tot = w.eval('RB_CHAPTER_MAP.reduce(function(a,c){return a+rbChSteps(c.band).length;},0)');
  check("SUA 01/01 v335: 2040->2041 do +1 buoc tu vung Band 8,5 moi; R2 tong buoc tat ca chuong = 2040 (SUA 23/12 v315 F5b P2-S2-13: 2014->2040 do +4 chang dem/nang cao tro noi dung cu (+26 buoc); SUA 19/12 v308: 1773->2014 do Đợt A +241 buoc EN (Band 0 +40, cac chuong +201); SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), 1769->1772; SUA 07/12 v286: 1768->1769 do 4b them 1 buoc; SUA 05/12 v284: 1741->1756 do +15 buoc (6,0 +2, 6,5 +2, 7,0 +5, 7,5+ +2, 8,5 +4); SUA 05/12 v282: 1731->1741 do +10 bo Nghe dai v282 §6.8; SUA 04/12 v281: 1730->1731 do +1 bo so dem v280; SUA 04/12 v279: 1726->1730 do +4 thu Task 1 GT; SUA 03/12 v276: +44 buoc tu vung Band 8,5, 1682->1726; SUA 29/11 v268 V5: 1680->1682 do +2 bo Nghe (6,5 +1, 7,0 +1); SUA 28/11 v266: +30 buoc; SUA 28/11 v265: +6 buoc labelling; SUA 20/11 v225: 1567 + 62 buoc chuong Band 8,5 moi; SUA 31/10 dot expand16: 1377 + 10 bai Viet Band 0; SUA 31/10 dot expand18: +112 buoc chuong 2-13; SUA 31/10 dot expand19: +5 bai Noi 7,5+; SUA 02/11 dot 14: +24 buoc Band 5,0; SUA 15/11 v193: +23 tram ngu phap EN; SUA 16/11 v203: +14 muc EN trang trong/than mat; SUA 17/11 v213: +2 = buoc Phat am 44 am len dau chuong Band 0 (P3-1, 10->11) + 1 muc ngu phap EN vao Band 5,0); SUA 06/12 v285: +12 buoc van hoa v285-012", tot === 2041, String(tot));
  // ---- TOEIC: chang + cong mo chang sau ----
  const tc = w.eval('TC_STAGES.map(function(s){return s.steps.length;}).join(",")');
  check("R3 chang TOEIC 149/306/174/192/143/148 buoc — 6 chang (them chang 200 va chang 960) (SUA 20/12 v310 F3: 6 chang [148,306,173,192,143,148], tong 1110; SUA 19/12 v308: 4 chang [304,172,189,143]->6 chang [145,306,173,192,143,145] do Đợt A TC phan bo lai + them 2 chang, tong 808->1104; SUA 08/12 v287 F-D B21: chang 600 171->172, 807->808; SUA 02/12 v273: +14 bai Viet w14-w27; SUA 29/11 v268 V2+V3: 296/156/178/136 -> 298/167/185/140 do +18 tram g22-g39 +6 bai Doc r120-r125; SUA 29/11 v266 W4: 282/142/166/124 -> 292/152/174/132, +8 nhap vai o0-o31 + 4 phat am p4-p7) (SUA 20/11 v226: +29 buoc v290-v318 vao chang 450; SUA 22/11 v235: +14 buoc v319-v332 vao chang 450; SUA 23/11 v242: +4 buoc v374-v377 vao chang 450) (SUA v152 S15: +8 bai Viet w0-w7; SUA v167 F3: +4 buoc phat am p0-p3; SUA dot (c2): 750 +49, 900 +48; truoc dot (c2): 186/135/112/70; SUA v214: +6 bai Viet w8-w13); SUA 04/12 v280: buoc TC 301->304 (804->807)", tc === "149,306,174,192,143,148", tc);
  check("R4 chang TOEIC dau mo, chang sau mo ngay tu dau (SUA 02/11 A1 mo nhay coc lien chang, khong khoa cung)", w.eval("tcStageOpen(0)") === true && w.eval("tcStageOpen(1)") === true);
  const tcv = w.eval("({v: TC_VOCAB.length, vc: TC_VOCAB.reduce(function(a,s){return a+s.cards.length;},0)})");
  check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; R5 tu vung TOEIC 469 bo / 6228 the (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B (integrator): 6497->6154 do xoa 343 the trung headword (G2 fix_06), do lai runtime; SUA 19/12 v308: 381/5473->469/6497 do Đợt A TC +88 bộ/+1.024 thẻ; SUA 07/12 v286: 5708->5473 do 4b dedup 232 the prefix + 3 the bo moi; SUA 05/12 v284: 5702->5706 do +4 the (zero, twice, pair, single) vao bo 380; SUA 20/11 v226: +29 bo/+425 the Barron's 600; SUA 22/11 v235: +14 bo/+200 the ETS/IIBC; SUA 23/11 v242: +4 bo/+56 the Barron's 600) (SUA 02/11 dot 14: +3 bo); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 06/12 v285: TC +2 the stack/dozen", tcv.v === 469 && tcv.vc === 6228, JSON.stringify(tcv));
  // ---- HSK: zhStageSeq + tu vung ----
  const seq = w.eval("[1,2,3,4,5,6,7].map(function(s){return zhStageSeq(s).length;}).join(',')");
  check("SUA 30/12 v328: chang 7 219->420 (+201 bai ky nang chặng 7: 166 + 35 Dich); SUA 21/12 v311: chang 1 138->148 (+10 muc L-08: 6 bai Doc + 4 bai Nghe); R6 zhStageSeq 148,174,203,227,261,284 (SUA 19/12 v308: chang 1 136->138 do Đợt A ZH +2 buoc; SUA 05/12 v284: chang 3 202->203, chang 4 226->227 do +2 doan Nghe v284-15; SUA 05/12 v283: chang 1 +1, chang 2 +1, chang 3 +11, chang 4 +12, chang 5 +20, chang 6 +21 do V13 + van hoa S4; SUA 01/12 v270 V13: chang 1 +2, chang 2 +1, chang 5 +2) (SUA 01/12 v269: chang 1 132->133 do +1 buoc gateway Pinyin dau chang 1) (SUA 29/11 v268 V13+L11/L16: 129,172,189,212,234,259 -> 132,172,191,214,239,263 do +10 bai Doc V13 +6 bai van hoa L11/L16; SUA 28/11 v266: +1 buoc kiem tra cuoi chang/chang + bai Doc/Nghe/Viet moi) (SUA v218: +25/+51/+46/+38/+43/+39 do +242 muc ngu phap ZH GF0025-2021; SUA 18/11 v219: chang 1 112->126 do +14 bo tu vung HSK1; SUA 19/11 v220: chang 2 137->164 do +27 bo/528 the HSK2; SUA 19/11 v221: chang 3 153->187 do +34 bo tu vung HSK3; SUA 19/11 v222: chang 4 176->213 do +37 bo HSK4; SUA 19/11 v223: chang 5 201->244 do +43 bo HSK5; SUA 19/11 v224: chang 6 225->248 do +23 bo HSK6; SUA 23/11 v244: chang 2 164->167, chang 3 182->184 do +5 muc ngu phap moi)", seq === "152,180,209,230,262,288,420", seq);
  const zhv = w.eval("({v: __TEST_CONTENT.zhVocab.length, vc: __TEST_CONTENT.zhVocab.reduce(function(a,s){return a+s.cards.length;},0)})");
  check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); R7 tu vung HSK 561 bo / 14346 the (SUA 19/12 v308: 9649->9650 do Đợt A ZH +1 thẻ; SUA 14/12 v301 DU-C-13: +2 thẻ 一千 HSK1 / 一万 HSK2 (9647->9649); SUA 23/11 v243: +842 the GF moi, 8802 -> 9644; SUA 21/11 v231: +266 the lap; SUA 31/10 dot expand12: 187 + 41 bo; SUA 02/11 dot (e1): +9 bo/177 the; SUA 03/11 dot (e2): +34 bo/678 the; SUA 17/11 v213: +10 bo/200 the HSK6, 90->100 bo; SUA v214: dedup -530 +500 = 1970, 100->108 bo; SUA v216 (1): dedup HSK1-5 -796 the; SUA 18/11 v219: +14 bo/280 the HSK1; SUA 19/11 v220: +27 bo/528 the HSK2; SUA 19/11 v221: +34 bo/675 the HSK3; SUA 19/11 v223: +43 bo/844 the HSK5; SUA 19/11 v224: +23 bo/451 the HSK6); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: ZH +1 the 第一", zhv.v === 561 && zhv.vc === 14400, JSON.stringify(zhv)); /* SUA 19/11 v224: 444 -> 467 bo, 8045 -> 8496 the (+23 bo/451 the HSK6 moi); SUA 19/11 v223: 401 -> 444 bo, 7201 -> 8045 the (+43 bo/844 the HSK5 moi); SUA 19/11 v222: 364 -> 401 bo, 6479 -> 7201 the (+37 bo/722 the HSK4 moi) */ /* SUA 29/12 v327: HSK7 */
  // ---- TOPIK: chang + tu vung ----
  const tp = w.eval('TP_STAGES.map(function(s){return s.steps.length;}).join(",")');
  check("SUA 31/12 v332: tong buoc TP 1112->1114, lens 14,155->14,157 do +2 bai ngu phap moi A13 (g325/g326 vao chang 1); SUA 29/12 v324: tong buoc TP 1033->1112, lens 14,154,138,50,145,174,174,184->14,155,138,50,146,174,212,223 do +79 bo NIKL moi vao lo trinh; SUA 27/12 v321: tong buoc TP 1002->1033 do 31 bo NIKL vao lo trinh; R8 chang TOPIK 13/153/138/50/139/168/165/175 (SUA 21/12 v311: 13/152->13/153 do +v428 bo 'Chào hỏi và giới thiệu' (P1a/P1b), tong 980->981; SUA 22/12 W1-A: 981->1001; SUA 19/12 v308: 13/144/132/50/105/116/165/155->13/152/138/50/139/168/165/155 do Đợt A TP phan bo lai, tong 880->981; SUA 29/11 v268 L16: 13/144/132/50/105/116/165/155 -> 15/146/134/52/103/114/163/153 do phan bo lai 12 bai van hoa, tong 880 khong doi; SUA 02/12 v275: gom lai 3/chang 4-7, tro ve 13/144/132/50/105/116/165/155; SUA 27/11 v263: +277 g-step TP, 540->817) (SUA 29/11 v266 W5: +32 o-step, +10 r-step, +4 l-step, b0 ve chang 0, 817->863) (SUA 29/11 v266 W5: +5 v-step the loi v319-v323, 863->868) (SỬA v136 đợt bài Nói TP: +16 bài Nói, 517→533) (SỬA v172 F4: +7 buoc bien am b0-b6, 533→540) buoc (SUA 01/11 dot noi-dung-giai-tri: +w2/w3/m1-m4) (SUA 31/10 dot expand16: +4 chang cap 3-6; SUA 31/10 dot expand18: Cap1 72->79, Cap2 71->78, Nen tang 39->41; SUA 02/11 dot 14: cap 3 +2, cap 4 +8, cap 5 +2, cap 6 +2)", tp === "14,157,138,50,146,174,212,223", tp);
  const tpv = w.eval("({v: TP_VOCAB.length, vc: TP_VOCAB.reduce(function(a,s){return a+s.cards.length;},0)})");
  check("SUA 01/01 v337: 14268->14270 do +2 the 고/로맨틱하다; SUA 29/12 v324: 460->539 bo, 10373->14263 the do +79 bo/+3890 the NIKL moi vao lo trinh; SUA 23/12 v315 F4: 429/8.916->460/10.373 do +31 bo/+1.457 the NIKL; R9 tu vung TOPIK 460 bo / 10373 the (SUA 21/12 v311: 428->429 bo, 8896->8916 the do +v428 (20 the); SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; SUA 19/12 v308: 324/4865->427/8807 do Đợt A TP +103 bộ/+3.942 thẻ; SUA 08/12 v287 F-D B16: 4848->4865 (+17 the bo 319-323); SUA 08/12 v287: 4854->4848 do L14 drop 6 the TP trung khoang trang; SUA 05/12 v284: 4843->4854 do +11 the vao bo 8 'Số đếm và thời gian' (15->26); SUA 31/10 dot expand16: +80 bo cap 3-6; SUA 02/11 dot 14: +6 bo cap 4; SUA 02/11 dot (d1): +57 bo tu vung Cap 5)", tpv.v === 539 && tpv.vc === 14270, JSON.stringify(tpv));
  // ---- IELTS: tu vung + Band 7,0 ----
  const ielv = w.eval("({v: __TEST_CONTENT.vocab.length, vc: __TEST_CONTENT.vocab.reduce(function(a,s){return a+s.cards.length;},0)})");
  check("SUA 01/01 v335: 574->575, 13806->13821 do +1 bo/+15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; SUA 23/12 v315 F5a: 13.784->13.785 do +1 the recess bo 53; R10 tu vung IELTS 574 bo / 13798 the (SUA 19/12 v308: 423/8552->574/13783 do Đợt A +151 bộ/+5.231 thẻ từ lõi EN; SUA 07/12 v286: 8592->8532 do 4b gop 10 cap + xoa 1 ban sao EXPAND4; SUA 05/12 v284: 8579->8590 do +10 the so dem bo 421 + 1 the 'shambles' bo 371; SUA 28/11 v266 E11: +190 the; SUA 31/10 dot expand13: 260 + 43 bo Band 7,0; SUA 02/11 dot 14: +20 bo Band 5,0; SUA 17/11 v213: +6 bo/120 the Band 0, 2->8 bo; SUA 20/11 v225: +48 bo/950 the EN C2 moi; SUA 03/12 v276: +44 bo/903 the EN C2 moi); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 06/12 v285: EN +2 the bo 421", ielv.v === 575 && ielv.vc === 13821, JSON.stringify(ielv));
  const b70 = w.eval("(function(){var a=__TEST_CONTENT.vocab.filter(function(s){return s.band==='Band 7,0';}); return {sets: a.length, cards: a.reduce(function(t,s){return t+s.cards.length;},0)};})()");
  check("SUA 31/12 v332: Band 7,0 2894->2895 do +1 the fungi A12 (bo 174); R11 Band 7,0: 146 bo / 2895 the (SUA 07/12 v286: 2918->2894 do 4b gop/xoa 11 the EN, 1 the thuoc Band 7,0; SUA 02/11 dot label70: 6 bo xuong 6,0/6,5)", b70.sets === 146 && b70.cards === 2895, JSON.stringify(b70));
  // ---- Ban do hien thi: buoc tiep theo noi bat + cong Band 7,0 dung so ----
  /* SUA 15/12 v302 E1-E10: dat fixture da xep Band 4,0 TRUOC khi mo Ban do — buoc tiep theo gio la buoc chang da xep (vocab setIdx 65), khong con pron1; probe jsdom P2: .step-row.cur=1 [data-rstep="Band 4,0:0"] co "Bạn đang ở đây", chip .ch-steps=0. */
  w.eval("state.entryPlaced = {band:'Band 4,0', part:'trial', score:8, total:16, at:Date.now()}; saveState();");
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  openAllLazy(w, "en"); /* v170 N3: than chuong Band 7,0 nap luoi */
  const app = w.document.querySelector("#app");
  const nextChips = [...app.querySelectorAll(".ch-steps .chip.cl-flag")].map(e => e.textContent.trim());
  check("R12 (V5 01/11: chip 'Tiep theo' 2 nghia da go) hang chuong khong con chip 'Tiep theo', buoc tiep theo that (Band 4,0 — vocab setIdx 65) co 'Ban dang o day' (SUA 15/12 v302 E1-E10: da xep Band 4,0; probe jsdom P2)", !nextChips.includes("Tiếp theo") && (function(){var r=app.querySelector('.step-row.cur[data-rstep="Band 4,0:0"]'); return !!r && r.textContent.includes("Bạn đang ở đây");})(), nextChips.length + " chips");
  const curRows = app.querySelectorAll(".step-row.cur");
  check("R13 chi 1 hang buoc tiep theo that duoc to dam bang class cur va mang co 'Ban dang o day' (SUA 02/11 B10; SUA 15/12 v302 E1-E10: da xep Band 4,0 — hang .cur la buoc chang Band 4,0:0, khong con o the Chuong 1)", curRows.length === 1 && curRows[0].textContent.includes("Bạn đang ở đây"), curRows.length + " rows");
  check("R14 nhan cong Band 7,0 ghi dung da xong 0/278 buoc hoc, can 223 buoc (= 80%, chuan noi bo) (SUA 07/12 v286: 0/277 can 222 -> 0/278 can 223 do cong 7,0 277->278 (buoc 7,0 +1), nguong ceil(278*0,8)=223; SUA 05/12 v284: cong 269->274, nguong 216->220 do +5 buoc Band 7,0 v284 (+2 bo Nghe S4 + 3 muc van hoa tranh luan); SUA 05/12 v282: cong 266->269, nguong 213->216 do +3 bo Nghe dai v282 vao Band 7,0 (2 bo S1 + 1 bo diagram S4); SUA 29/11 v268 V5: cong 265->266, nguong 212->213; v170: bo cum 'buoc tinh cong', viet lai dong cong; SUA 28/11 v266: cong 260 -> 265 do +5 buoc 7,0 (2 Viet E15 + 3 Doc E16: MF/DLC/SAQ 7,0); SUA 02/11 dot label70: cong 265 -> 259 do 6 bo xuong 6,0/6,5; SUA 15/11 v193: cong 259 -> 260 do +1 tram ngu phap 7,0); SUA 06/12 v285: cong 7,0 274->277, nguong 220->222 do +3 buoc van hoa v285-012", txt(app).includes("đã xong 0/278 bước học, cần 223 bước (= 80%, chuẩn nội bộ của web)"));
  check("R15 khong con text 'dang xay' sai cho tren Ban do", !txt(app).toLowerCase().includes("đang xây"));
  console.log("TONG: " + total + " PASS, " + fails + " FAIL");
  process.exit(fails ? 1 : 0);
}
main();
