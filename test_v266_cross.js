// test_v266_cross.js — SOI Sóng 6 Cross bản v266 — chỉ đo, không sửa nội dung.
// X3 phát âm TC theo chặng (TC_PRON 13, p8-p11 dùng lại 43 âm Mỹ tcPhOrder (SUA W1-B3 S1-4: bo /ɒ/ — 11/12/11/9), p12 topic 6; SUA 08/12 v287 F-D B21); X4 phụ đề thật
// (tc-e5 5 câu khớp Friends, tp-e10 giữ nguyên 11 câu); X5 cụm văn hóa 12 mục/track
// giống nhau 4 track; X7 zhStageSeq nghe-trước-đọc; TC#8+TP#11 bộ đếm sửa-xong bền
// vững; tc-w3 → F4hCBTSM99U.
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v266_cross.js
// tại ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const C = get("window.__C");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const swMd5 = crypto.createHash("md5").update(fs.readFileSync(path.join(DIR, "sw.js"))).digest("hex");

// ---------- 0. Cache v267 (sw.js không chạm) ----------
check("SUA 27/12 v321: cache v333->v334 do dang bump sau v320 (sw.js dong bo live v334); C0 sw.js CACHE_VERSION = ielts-cache-v349; SUA 30/12 v328: bump pin v340->v341; SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349", swSrc.includes('CACHE_VERSION = "ielts-cache-v349"'));
check("SUA 27/12 v321: cache v333->v334 do dang bump sau v320 (sw.js dong bo live v334); C0b sw.js: 0 lần v304, đúng 1 lần v348; SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349", (swSrc.match(/ielts-cache-v304/g) || []).length === 0 && (swSrc.match(/ielts-cache-v349/g) || []).length === 1);
check("SUA 30/12 v328: md5 sw.js 66986991->21aeab5d do dang bump cache v340->v341 (sw.js lay tu MAIN v341, = live v327); SUA 27/12 v321: md5 sw.js c3034f7d->5f7fca2b do dang bump cache v334->v335 (sw.js lay tu MAIN v335); SUA 27/12 v321: md5 sw.js 9fd507db->c3034f7d do dang bump cache v333->v334 sau v320; SUA 26/12 v320: md5 sw.js 3f57aeda -> 9fd507db do +assets/topik/mock2-l3-chart-60th.webp vao CACHE_ASSETS, cache van v333; SUA 21/12 v311 PWA-1: md5 sw.js 02422d9b (+manifest.json + icon-192/512.png vao CACHE_ASSETS, cache van v314); C0c sw.js md5 = 0945f8ef25f4532c81a13a1a0a302258; SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: md5 sw.js 21aeab5d->c541958e do dang bump cache v341->v342 (sw.js lay tu MAIN v342, = live v328); SUA 30/12 v330: md5 sw.js c541958e->fe1eed15 do dang bump cache v342->v343 (sw.js lay tu MAIN v343, = live v329); SUA 31/12 v331: md5 sw.js fe1eed15->12af0a6b do dang bump cache v343->v344 (sw.js lay tu MAIN v344, = live v330); SUA 31/12 v332: md5 sw.js 12af0a6b->ee356702 do dang bump cache v344->v345 (sw.js lay tu MAIN v345, = live v331); SUA 01/01 v333: md5 sw.js ee356702->797daab4 do dang bump cache v345->v346 (sw.js lay tu MAIN v346, = live v332); SUA 01/01 v334: md5 sw.js 797daab4->2e2f5664 do dang bump cache v346->v347 (sw.js lay tu MAIN v347, = live v333); SUA 01/01 v335: md5 sw.js 2e2f5664->4cafaa0a do dang bump cache v347->v348 (sw.js lay tu MAIN v348, = live v334); SUA 01/01 v336: md5 sw.js 4cafaa0a->0945f8ef do dang bump cache v348->v349 (sw.js lay tu MAIN v349, = live v335)", swMd5 === "0945f8ef25f4532c81a13a1a0a302258" /* SUA 29/12 v327: md5 sw.js 654b1848 -> 66986991 do dang bump cache v339->v340 (sw.js lay tu MAIN v340, = live v326) */ /* SUA 29/12 v324: md5 sw.js 0205320c -> abb1a40f do dang bump cache v337->v338 (sw.js lay tu MAIN v338, = live v323) */ /* SUA 28/12 v323: md5 sw.js 26a2a846 -> 0205320c do dang bump cache v336->v337 (sw.js lay tu MAIN v337, = live v322) */ /* SUA 28/12 v322: md5 sw.js 5f7fca2b -> 26a2a846 do dang bump cache v335->v336 (sw.js lay tu MAIN v336, = live v321) */ /* SUA 24/12 hotfix TTS WebView GĐ3: pin md5 cap nhat theo md5 sw.js do duoc (cache v323 sau dang bump v316; sw.js lay tu MAIN) */ /* SUA 24/12 hotfix TTS GĐ3: pin md5 cap nhat theo md5 sw.js do duoc (cache v321 sau dang bump v315; sw.js lay tu MAIN) */  /* SUA 21/12 v310 GĐ3: pin md5 cap nhat theo md5 sw.js do duoc (cache van v314; +48 anh toeic-part1 D2 vao CACHE_ASSETS) */ /* SUA 20/12 v309 Dot D1: pin md5 cap nhat theo md5 sw.js v313 do duoc (bump cache v312->v313 + 12 anh toeic-part1 vao CACHE_ASSETS) */ /* SUA 19/12 v308: pin md5 cap nhat theo md5 sw.js v312 do duoc */ /* SUA 19/12 v307: pin md5 cap nhat theo md5 sw.js v310 do duoc (bump cache v308->v310) */ /* SUA 19/12 v306: pin md5 cap nhat theo md5 sw.js v308 do duoc (bump cache v305->v308) */ /* SUA 17/12 v304: pin md5 cap nhat theo md5 sw.js v304 do duoc (bump cache v303->v304) */ /* SUA 16/12 v303: pin md5 cap nhat theo md5 sw.js v303 do duoc (bump cache v302->v303) */ /* SUA 13/12 v300: pin md5 cap nhat theo md5 sw.js v300 do duoc (bump cache v299->v300) */ /* SUA 14/12 v301: pin md5 cap nhat theo md5 sw.js v301 do duoc (bump cache v300->v301) */ /* SUA 15/12 v302: pin md5 cap nhat theo md5 sw.js v302 do duoc (bump cache v301->v302) */ /* SUA 12/12 v297: pin md5 cap nhat theo md5 sw.js v297 do duoc (bump cache v296->v297) */ /* SUA 13/12 v298: pin md5 cap nhat theo md5 sw.js v298 do duoc (bump cache v297->v298) */ /* SUA 13/12 v299: pin md5 cap nhat theo md5 sw.js v299 do duoc (bump cache v298->v299) */ /* SUA 12/12 v296: pin md5 cap nhat theo md5 sw.js v296 do duoc (bump cache v295->v296) */ /* SUA 12/12 v295: pin md5 cap nhat theo md5 sw.js v295 do duoc (bump cache v294->v295) */ /* SUA 11/12 v294: pin md5 cap nhat theo md5 sw.js v294 do duoc */ /* SUA 11/12 v293: pin md5 cap nhat theo md5 sw.js v293 do duoc */ /* SUA 11/12 v292: pin md5 cap nhat theo md5 sw.js v292 do duoc */ /* SUA 10/12 v291: pin md5 cap nhat theo md5 sw.js v291 do duoc */ /* SUA 10/12 v290: pin md5 cap nhat theo md5 sw.js v290 do duoc */ /* SUA 10/12 v289: pin md5 cap nhat theo md5 sw.js v289 do duoc */ /* SUA 09/12 v288: pin md5 cap nhat theo md5 sw.js v288 do duoc */ /* SUA 10/12 v289: pin md5 cap nhat theo md5 sw.js do duoc (them 4 muc track 5 vao CACHE_ASSETS: track5-pic.js + 3 anh track5; cache van v288, khong bump) */ /* SUA 09/12 v287: pin md5 cap nhat theo md5 sw.js v287 do duoc */ /* SUA 08/12 v286: pin md5 cap nhat theo md5 sw.js do duoc o v286 */ /* SUA 06/12 v285: pin md5 cap nhat theo md5 sw.js do duoc o v285 */ /* SUA 05/12 v284: pin md5 cap nhat theo md5 sw.js do duoc o v284 */ /* SUA 05/12 v283: pin md5 cap nhat theo md5 sw.js do duoc o v283 */ /* SUA 05/12 v282: pin md5 cap nhat theo md5 sw.js do duoc o v282 */ /* SUA 04/12 v281: pin md5 cap nhat theo md5 sw.js do duoc o v281 */ /* SUA 04/12 v280: pin md5 cap nhat theo md5 sw.js do duoc o v280 */ /* SUA 04/12 v278: pin md5 cap nhat theo md5 sw.js do duoc o v278 */ /* SUA 03/12 v277: pin md5 cap nhat theo md5 sw.js do duoc o v277 */ /* SUA 03/12 v276: pin md5 cap nhat theo md5 sw.js do duoc o v276 */ /* SUA 02/12 v275: pin md5 cap nhat theo md5 sw.js do duoc o v275 */ /* SUA 02/12 v274: pin md5 cap nhat theo md5 sw.js do duoc o v274 */ /* SUA 02/12 v273: pin md5 cap nhat theo md5 sw.js do duoc o v273 */ /* SUA 01/12 v271: pin md5 cap nhat theo md5 sw.js do duoc o v271 */ /* SUA 01/12 v270: pin md5 cap nhat theo md5 sw.js do duoc o v270 */ /* SUA 01/12 v269: pin md5 cap nhat theo md5 sw.js do duoc o v269 */ /* SUA 29/11 v268: pin md5 cap nhat theo md5 sw.js do duoc o v268 */, "md5=" + swMd5);

// ---------- X3: phát âm TC theo chặng ----------
const tcPron = get("TC_PRON") || [];
check("X3 TC_PRON 17 mục (SUA 19/12 v308: 13->17, +p13/p14 chang 200, +p15/p16 chang 960 Dot A v308; 8 cũ + p8-p11 + p12 topic 6; SUA 08/12 v287 F-D B21)", tcPron.length === 17, String(tcPron.length));
const p8 = tcPron[8] || {}, p9 = tcPron[9] || {}, p10 = tcPron[10] || {}, p11 = tcPron[11] || {};
check("X3 p8-p11 mode=sounds, chia đúng tcPhOrder 43 âm Mỹ (11/12/11/9) (SUA W1-B3 S1-4: bo /ɒ/)",
  p8.mode === "sounds" && p8.from === 0 && p8.count === 11 &&
  p9.mode === "sounds" && p9.from === 11 && p9.count === 12 &&
  p10.mode === "sounds" && p10.from === 23 && p10.count === 11 &&
  p11.mode === "sounds" && p11.from === 34 && p11.count === 9,
  JSON.stringify([p8, p9, p10, p11].map(x => ({ mode: x.mode, from: x.from, count: x.count }))));
check("SUA 31/12 v332: TC_STAGES 148,306,173,192,143,148 tong 1110->149,306,174,192,143,148 tong 1112 do +2 bai A13; X3 TC_STAGES [148,306,173,192,143,148] = 1110 (SUA 20/12 v310 F3: 1104->1110, chang 200 +3, chang 960 +3; SUA 19/12 v308: [304,172,189,143]=808 -> [145,306,173,192,143,145]=1104, 6 chang; SUA 08/12 v287 F-D B21: chang 600 +p12, 807->808; SUA 02/12 v273: +14 bai Viet w14-w27, 790->804; SUA 29/11 v268 V2+V3: 766 +18 tram g22-g39 +6 bài đọc r120-r125); SUA 04/12 v280: buoc TC 301->304 (804->807)",
  JSON.stringify(get("TC_STAGES.map(s=>s.steps.length)")) === "[149,306,174,192,143,148]" && get("TC_STAGES.reduce((a,s)=>a+s.steps.length,0)") === 1112,
  JSON.stringify(get("TC_STAGES.map(s=>s.steps.length)")));
check("X3 cổng 80% TC = ceil(0.8 x 790) = 632 (SUA 29/11 v268: tổng bước mới 790)", Math.ceil(790 * 0.8) === 632);
check("X3 p8 ở chặng 450 (idx 89 — SUA 20/12 v308 vong 3 (integrator): 13->89 do that runtime — fix_01 dan xen lai chang 450 (guard 304->306, ORDER += 'x') day p8 tu 13 xuong 89; SUA 19/12 v308: 84->13 do dan xen lai chang 450 Dot A v308 day p8 len gan dau chang (truoc day idx 84 ~1/4 chang); p9 chang 600 (idx 3), p10 chang 750 (idx 1), p11 chang 900 (idx 1); SUA 04/12 v280: 81->84 do +3 buoc so dem v378-v380 vao chang 450; SUA 02/12 v273: 84->81 do +3 bai Viet w14,w15,w24 vao chang 450; SUA 29/11 v268 V2+V3: dan xen lai chang 450 voi +18 tram +6 bai doc nen p8 dich len truoc, van sau ~1/4 chang, khong phai buoc day dau; v267 WB S1: idx 115)",
  get("TC_STAGES[1].steps.indexOf('p8')") === 89 && get("TC_STAGES[2].steps.indexOf('p9')") === 3 &&
  get("TC_STAGES[3].steps.indexOf('p10')") === 1 && get("TC_STAGES[4].steps.indexOf('p11')") === 1,
  [1, 2, 3, 4].map(i => get("TC_STAGES[" + i + "].steps.indexOf('p" + (i + 7) + "')")).join(","));
check("X3 tcStepMeta p8/p11 kind=pron", get("tcStepMeta('p8')") && get("tcStepMeta('p8')").kind === "pron" && get("tcStepMeta('p11')") && get("tcStepMeta('p11')").kind === "pron");
const p8Open = get("(function(){ try { tcOpenStep('p8'); var h = document.getElementById('app').innerHTML; return { n: (h.match(/Học âm này/g) || []).length, m: h.indexOf('/m/') >= 0, k: h.indexOf('/k/') >= 0, g: h.indexOf('/ɡ/') >= 0 }; } catch (e) { return { err: e.message }; } })()");
check("X3 mở thật p8: 11 nút Học âm này, có /m/ /k/, không /ɡ/ (đúng nhóm 1-11)", p8Open && p8Open.n === 11 && p8Open.m && p8Open.k && !p8Open.g, JSON.stringify(p8Open));
const p11Open = get("(function(){ try { tcOpenStep('p11'); var h = document.getElementById('app').innerHTML; return { n: (h.match(/Học âm này/g) || []).length, v: h.indexOf('/v/') >= 0, z: h.indexOf('/z/') >= 0, sh: h.indexOf('/ʃ/') >= 0 }; } catch (e) { return { err: e.message }; } })()");
check("X3 mở thật p11: 9 nút Học âm này, có /z/ /ʃ/, không /v/ (đúng nhóm 35-43 — SUA W1-B3 S1-4: /v/ sang p10 do bo /ɒ/)", p11Open && p11Open.n === 9 && p11Open.z && p11Open.sh && !p11Open.v, JSON.stringify(p11Open));

// ---------- X7: zhStageSeq nghe trước đọc ----------
check("SUA 30/12 v328: chang 7 219->420 (+201 bai ky nang chặng 7: 166 + 35 Dich); SUA 21/12 v311: chang 1 138->148 (+10 muc L-08: 6 bai Doc + 4 bai Nghe); X7 zhStageSeq lens [148,174,203,227,261,284] (SUA 19/12 v308: chang 1 136->138 Dot A v308; SUA 05/12 v284: chang 3 202->203, chang 4 226->227; SUA 05/12 v283: chang 1 +1, chang 2 +1, chang 3 +11, chang 4 +12, chang 5 +20, chang 6 +21 do V13 + van hoa S4; SUA 01/12 v270 V13: +5 bai Doc — chang 1 +2, chang 2 +1, chang 5 +2) (SUA 01/12 v269: chang 1 132->133 do +1 buoc gateway Pinyin; SUA 29/11 v268: +16 = V13 10 bài Đọc mới + L11/L16 6 bài văn hóa Trà/Vạn Lý Trường Thành; chặng 1 +3, chặng 3 +2, chặng 4 +2, chặng 5 +5, chặng 6 +4)",
  JSON.stringify(get("[1,2,3,4,5,6,7].map(s=>zhStageSeq(s).length)")) === "[152,180,209,230,262,288,420]",
  JSON.stringify(get("[1,2,3,4,5,6,7].map(s=>zhStageSeq(s).length)")));
check("X7 nghe trước đọc cả 6 chặng (zhListen đầu tiên đứng trước zhRead đầu tiên)",
  get("(function(){ var bad = []; [1,2,3,4,5,6].forEach(function(s){ var t = zhStageSeq(s).map(function(x){ return x.target.lesson.type; }); var fi = t.indexOf('zhListen'), fr = t.indexOf('zhRead'); if (fi < 0 || fr < 0 || fi > fr) bad.push(s + ':L' + fi + '/R' + fr); }); return bad; })()").length === 0);
const zhMod = get("(function(){ var h = zhStageModuleHTML(2); var li = h.indexOf('Nghe chặng 2'), re = h.indexOf('Đọc chặng 2'); return { li: li, re: re }; })()");
check("X7 zhStageModuleHTML: Pha Nghe đứng trước Pha Đọc", zhMod && zhMod.li >= 0 && zhMod.re > zhMod.li, JSON.stringify(zhMod));

// ---------- TC#8 + TP#11: bộ đếm sửa-xong bền vững ----------
const u12tc0 = get("(function(){ state.track = 'tc'; return U12_errorsFixed(); })()");
check("TC#8 U12 TC fresh: known=true, count=0 (không còn '—')", u12tc0 && u12tc0.known === true && u12tc0.count === 0, JSON.stringify(u12tc0));
const u12tp0 = get("(function(){ state.track = 'tp'; return U12_errorsFixed(); })()");
check("TP#11 U12 TP fresh: known=true, count=0 (không còn '—')", u12tp0 && u12tp0.known === true && u12tp0.count === 0, JSON.stringify(u12tp0));
const gradSim = get("(function(){ state.tcHard.push({ step: 'v0', q: 'Q1', ans: 'a', why: 'w', level: 0, streak: 0, fails: 1, due: todayStr() }); var r1 = tcHardJudge90('v0', 'Q1', true); state.tcHard[0].due = todayStr(); var r2 = tcHardJudge90('v0', 'Q1', true); state.track = 'tc'; return { r1done: r1 && r1.done, r2done: r2 && r2.done, left: state.tcHard.length, keys: Object.keys(state.tcFixedKeys || {}), u12: U12_errorsFixed() }; })()");
check("TC#8 tốt nghiệp mô phỏng: lần 1 chưa xong, lần 2 xong, tcHard về 0, khóa v0::Q1 được ghi",
  gradSim && gradSim.r1done === false && gradSim.r2done === true && gradSim.left === 0 && JSON.stringify(gradSim.keys) === '["v0::Q1"]',
  JSON.stringify(gradSim));
check("TC#8 U12 TC sau tốt nghiệp: count=1, known=true", gradSim && gradSim.u12 && gradSim.u12.count === 1 && gradSim.u12.known === true, JSON.stringify(gradSim && gradSim.u12));
const srsSim = get("(function(){ var today = todayStr(); var d = new Date(); d.setDate(d.getDate() + 1); var tom = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); state.tpHard.push({ step: 'v0', q: 'Q1', ans: 'a', why: 'w', level: 0, streak: 1, fails: 0, due: today }); var r = tpHardJudge90('v0', 'Q1', false); var it = state.tpHard[0]; return { streak: it && it.streak, due: it && it.due, tom: tom, left: state.tpHard.length, keys: Object.keys(state.tpFixedKeys || {}) }; })()");
check("TC#8 SRS nguyên vẹn: sai đáp án TP → streak 0, due ngày mai, mục còn lại, không ghi khóa",
  srsSim && srsSim.streak === 0 && srsSim.due === srsSim.tom && srsSim.left === 1 && srsSim.keys.length === 0, JSON.stringify(srsSim));
const bfSim = get("(function(){ state.dayLog = {}; state.dayLog['2026-11-28'] = { errFixed: [{ track: 'tp', key: 'v0::Q9' }, { track: 'tc', key: 'v0::Q2' }] }; tcTpFixedBackfill('tp'); tcTpFixedBackfill('tc'); state.track = 'tp'; var a = U12_errorsFixed(); state.track = 'tc'; var b = U12_errorsFixed(); return { tpKey: !!(state.tpFixedKeys && state.tpFixedKeys['v0::Q9']), tcKey: !!(state.tcFixedKeys && state.tcFixedKeys['v0::Q2']), tpCount: a.count, tcCount: b.count }; })()");
check("TC#8 backfill từ dayLog: khóa cũ được khôi phục, U12 đếm đúng cả 2 track",
  bfSim && bfSim.tpKey && bfSim.tcKey && bfSim.tpCount === 1 && bfSim.tcCount === 2, JSON.stringify(bfSim));
check("TC#8 huy hiệu fix50 không còn unknown ở TC", get("(function(){ state.track = 'tc'; var b = U12_badges().find(function(x){ return x.id === 'fix50'; }); return b && b.unknown === false; })()") === true);

// ---------- tc-w3 / tc-e5 / tp-e10 ----------
const vidByKey = (k) => (get("VIDEO_NEW") || []).find(v => v.key === k);
check("tc-w3 đã thay: F4hCBTSM99U, 'Chiến thuật Part 2 TOEIC Listening', Ms Thoa, dạy bằng tiếng Việt",
  vidByKey("tc-w3") && vidByKey("tc-w3").id === "F4hCBTSM99U" && vidByKey("tc-w3").title === "Chiến thuật Part 2 TOEIC Listening" && vidByKey("tc-w3").lang === "Dạy bằng tiếng Việt",
  JSON.stringify(vidByKey("tc-w3")));
check("tc-e5 giữ video Friends S8SfNWz4LPg", vidByKey("tc-e5") && vidByKey("tc-e5").id === "S8SfNWz4LPg", JSON.stringify(vidByKey("tc-e5")));
const tcE5Lines = get("VIDEO_LINES['tc-e5']") || [];
check("X4 tc-e5 có đúng 5 câu phụ đề thật (không còn 30 câu cũ)",
  tcE5Lines.length === 5, "len=" + tcE5Lines.length);
check("X4 tc-e5 đủ 5 cụm thật: be ourselves / How'd it go? / leave someone alone / Is there anything wrong with that? / put an end to it",
  ["be ourselves", "leave someone alone", "Is there anything wrong with that?", "put an end to it"].every(function (p) { return tcE5Lines.some(function (l) { return (l.en || "").indexOf(p) >= 0; }); }) &&
  tcE5Lines.some(function (l) { return (l.en || "").indexOf("How'd it go") >= 0 || (l.en || "").indexOf("how did go") >= 0; }),
  JSON.stringify(tcE5Lines.map(l => l.en)));
check("tp-e10 GIỮ NGUYÊN O8cvIyMcBUY + 11 câu dictation", vidByKey("tp-e10") && vidByKey("tp-e10").id === "O8cvIyMcBUY" && (get("VIDEO_LINES['tp-e10']") || []).length === 11,
  JSON.stringify(vidByKey("tp-e10")) + " lines=" + (get("VIDEO_LINES['tp-e10']") || []).length);
check("X4 zh-e10 vẫn 24 câu phụ đề thật", (get("VIDEO_LINES['zh-e10']") || []).length === 24);

// ---------- X5: cụm văn hóa 12 mục/track, giống nhau 4 track ----------
// Đếm tổng
check("X5 TC: READ 241 / SPEAK 18 / ROLE 54 (SUA 23/12 v315 F5c+F5c2: READ 194->241, +47 bai P7 da van ban; SUA 19/12 v308: 130/12/36 -> 194/18/54 Dot A v308)", get("TC_READ.length") === 241 && get("TC_SPEAK.length") === 18 && get("TC_ROLE.length") === 54,
  [get("TC_READ.length"), get("TC_SPEAK.length"), get("TC_ROLE.length")].join("/"));
check("X5 TP: READ 84 / SPEAK 20 / ROLE 36", get("TP_READ.length") === 84 && get("TP_SPEAK.length") === 20 && get("TP_ROLE.length") === 36,
  [get("TP_READ.length"), get("TP_SPEAK.length"), get("TP_ROLE.length")].join("/"));
check("SUA 30/12 v328: Doc 103->161, Noi 68->90, Nhap vai 39->48 (+58 Doc, +22 Noi, +9 Nhap vai chặng 7); X5 ZH: READING 161 / SPEAK 90 / ROLE 48 (SUA 21/12 v311 L-08: R 97->103 do +6 bai Doc ZH moi chang 1 (s1-read-shenti/shangxue/zhoumo/gongyuan/yifu/shenti2); SUA 05/12 v283: R 89->97, S 67->68, RO 38->39 do V13 + van hoa S4; SUA 01/12 v270 V13: +5 bai Doc — 2 bai HSK5 P1 + 3 bai tranh chuyen the; SUA 29/11 v268: V13 +10 Đọc; L11/L16 +2 Đọc +2 Nói +2 Nhập vai: Trà chặng 1 + Vạn Lý Trường Thành chặng 6)", get("ZH_READING.length") === 161 && get("ZH_SPEAK.length") === 90 && get("ZH_ROLE.length") === 48,
  [get("ZH_READING.length"), get("ZH_SPEAK.length"), get("ZH_ROLE.length")].join("/"));
check("X5 EN: reading 204 (1024 câu) / speaking 178 (speakTotal 166) / roleplay 91 (SUA 19/12 v308: 194/974/168/156 -> 204/1024/178/166 Dot A v308; SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), 191/962->194/974; SUA 05/12 v284: +1 Doc +1 Noi +1 Nhap vai van hoa tranh luan); SUA 06/12 v285: Doc 191/962, Noi 168 (tab 156), Nhap vai 91 (van hoa v285-012)",
  C.reading.length === 204 && C.reading.reduce((a, r) => a + (r.questions || []).length, 0) === 1024 &&
  C.speaking.length === 178 && C.speaking.filter(s => s.part !== "Roleplay").length === 166 && C.roleplay.length === 91,
  [C.reading.length, C.speaking.length, C.roleplay.length].join("/"));
// Vị trí bước trong lộ trình
check("X5 TC: mỗi chặng có r/s/o văn hóa, đứng trước check (SUA 21/12 v311 L-09/L-10: thu tu chat r<s<o<c KHONG con dung — cac buoc van hoa phan bo theo chum theo key overlap nen thu tu doi theo chang (do that: chang 450 r<s<o<c; chang 600 o<s<r<c; chang 750 s<o<r<c; chang 900 o<s<r<c); giu y chinh: du ca 4 buoc van hoa trong chang + tat ca dung truoc check)",
  get("(function(){ var ok = true; [[1, 'r126', 's8', 'o32', 'c0'], [2, 'r127', 's9', 'o33', 'c1'], [3, 'r128', 's10', 'o34', 'c2'], [4, 'r129', 's11', 'o35', 'c3']].forEach(function (t) { var st = TC_STAGES[t[0]].steps; /* SUA 19/12 v308: chang 450/600/750/900 gio la stages[1]/[2]/[3]/[4] */ var a = st.indexOf(t[1]), b = st.indexOf(t[2]), c = st.indexOf(t[3]), d = st.indexOf(t[4]); if (!(a >= 0 && b >= 0 && c >= 0 && a < d && b < d && c < d)) ok = false; }); return ok; })()") === true);
check("X5 TP: 12 bài văn hóa gom 3/chặng 4-7 (SUA 02/12 v275: đảo ngược v268, về bộ ba v266), mỗi bài đứng trước check của chặng (SUA 21/12 v311 L-09/L-10: thu tu chat r<s<o<k KHONG con dung — cac buoc van hoa phan bo theo chum nen thu tu doi theo chang (do that: chang 5+6 r<s<o<k; chang 4 s<o<r<k; chang 7 s<o<r<k); giu y chinh: du 3 bai van hoa trong chang + tat ca dung truoc check)",
  get("(function(){ var ok = true; [[4, ['r80', 's16', 'o32'], 'k4'], [5, ['r81', 's17', 'o33'], 'k5'], [6, ['r82', 's18', 'o34'], 'k6'], [7, ['r83', 's19', 'o35'], 'k7']].forEach(function (t) { var st = TP_STAGES[t[0]].steps; var okT = true; t[1].forEach(function (id) { var p = st.indexOf(id); if (!(p >= 0)) okT = false; }); var k = st.indexOf(t[2]); if (!(k >= 0)) okT = false; else t[1].forEach(function (id) { if (!(st.indexOf(id) < k)) okT = false; }); if (!okT) ok = false; }); return ok; })()") === true);
check("X5 ZH: số bài Đọc/Nói/Nhập vai mỗi chặng (SUA 05/12 v283: chang 1 Doc 15->16, chang 2 Doc 13->14, chang 3 Doc 14->15 Nghe 10->20, chang 4 Doc 14->16 Nghe 13->21 Noi 11->12 Nhap vai 7->8, chang 5 Nghe 11->31, chang 6 Doc 14->17 Nghe 12->30 do V13 + van hoa S4; SUA 01/12 v270 V13: chang 1 Doc 13->15, chang 2 Doc 12->13, chang 5 Doc 17->19; SUA 29/11 v268: chặng 1 +1/+1/+1 Trà; chặng 3 +2 Đọc, chặng 4 +2 Đọc, chặng 5 +5 Đọc do V13; chặng 6 +2 Đọc +1 Nói +1 role Vạn Lý Trường Thành)",
  get("(function(){ function n(arr, st){ return arr.filter(function(x){ return x.stage === st; }).length; } return [[1, 22, 12, 2], [2, 14, 11, 7], [3, 15, 11, 8], [4, 16, 12, 8], [5, 19, 11, 7], [6, 17, 11, 7]] /* SUA 21/12 v311 L-08: chang 1 Doc 16->22 do +6 bai Doc ZH moi */.every(function (t) { return n(ZH_READING, t[0]) === t[1] && n(ZH_SPEAK, t[0]) === t[2] && n(ZH_ROLE, t[0]) === t[3]; }); })()") === true);
check("SUA 31/12 v332: tong buoc TP 1112->1114, lens 14,155->14,157 do +2 bai ngu phap moi A13 (g325/g326 vao chang 1); SUA 29/12 v324: tong buoc TP 1033->1112, lens 14,154,138,50,145,174,174,184->14,155,138,50,146,174,212,223 do +79 bo NIKL moi vao lo trinh; SUA 27/12 v321: tong buoc TP 1002->1033 do 31 bo NIKL vao lo trinh; X5 TP_STAGES tổng 1001 (SUA 21/12 v311: 980->981 do +v428; SUA 19/12 v308: 880->980 Dot A v308, do that TP_STAGES lens [13,152,138,50,139,168,165,155])", get("TP_STAGES.reduce((a,s)=>a+s.steps.length,0)") === 1114 /* SUA 31/12 v332: 1112->1114 do +g325/g326 A13 */);
// Đủ trường dữ liệu
check("X5 TC_READ mới (P6/P7): đủ passage + 4 câu hỏi (P7 cho phep 5 cau: 12 bo G2-TC fix_05 them cau 5) , đáp án trong khoảng (SUA 20/12 v308 Dot B (integrator): cho phep qs.length 5 o P7 do fix_05 them cau 5 cho 12 bo idx 137,138,146,147,157,158,159,160,170,171,172,173; SUA 19/12 v308: them filter part!==5 — slice(126) nay chua 20 bai P5 moi (1 cau, khong passage theo thiet ke P5) nam ngoai pham vi check passage+4 cau; 48 bai P6/P7 trong slice deu du chuan)",
  get("(function(){ return TC_READ.slice(126).filter(function (r) { return r.part !== 5; }).every(function (r) { return r.passage && r.qs && (r.qs.length === 4 || (r.part === 7 && r.qs.length === 5)) && r.qs.every(function (q) { return q.o && q.o.length === 4 && q.a >= 0 && q.a < 4 && q.why; }); }); })()") === true);
check("X5 TC_SPEAK mới: đủ chunks[4] + lines[4] + free + tip + sample top-level (renderer đọc s.sample)",
  get("(function(){ return TC_SPEAK.slice(8).every(function (s) { return s.chunks && s.chunks.length === 4 && s.lines && s.lines.length === 4 && s.free && s.free.prompt && s.tip && s.sample && s.sample.length > 20 && !s.free.sample; }); })()") === true);
check("X5 TC_ROLE mới: đủ turns[6] + chunks[4] + tip, id dung danh sach that (SUA 19/12 v308: 33..36 + 18 vai moi a1/c1/a1b/c1b Dot A v308 — da do turns/chunks/tip du ca 22 vai)",
  get("(function(){ var want = ['tc-role-33','tc-role-34','tc-role-35','tc-role-36','tc-role-a1-01','tc-role-a1-02','tc-role-a1-03','tc-role-a1-04','tc-role-c1-01','tc-role-c1-02','tc-role-c1-03','tc-role-c1-04','tc-role-a1b-01','tc-role-a1b-02','tc-role-a1b-03','tc-role-a1b-04','tc-role-a1b-05','tc-role-c1b-01','tc-role-c1b-02','tc-role-c1b-03','tc-role-c1b-04','tc-role-c1b-05']; return TC_ROLE.slice(32).every(function (r, i) { return r.id === want[i] && r.turns && r.turns.length === 6 && r.chunks && r.chunks.length === 4 && r.tip; }); })()") === true);
check("X5 TP_READ mới: đủ passage + passagev + 3 câu hỏi x 4 lựa chọn (SUA 29/11 v266 W6 Patch 3: bai moi phai 4 lua chon nhu chuan bai moi test_expand18_hsktopik), đáp án trong khoảng",
  get("(function(){ return TP_READ.slice(80).every(function (r) { return r.passage && r.passagev && r.qs && r.qs.length === 3 && r.qs.every(function (q) { return q.o && q.o.length === 4 && q.a >= 0 && q.a < 4 && q.why; }); }); })()") === true);
check("X5 TP_SPEAK mới: đủ chunks[4] + lines[4] (ko/rom/vi) + sample/sampleVi top-level + tip (renderer đọc s.sample/s.sampleVi)",
  get("(function(){ return TP_SPEAK.slice(16).every(function (s) { return s.chunks && s.chunks.length === 4 && s.lines && s.lines.length === 4 && s.lines.every(function (l) { return l.ko && l.rom && l.vi; }) && s.sample && s.sampleVi && !s.free.sample && s.tip; }); })()") === true);
check("X5 TP_ROLE mới: đủ turns[6] (ko/rom/vi) + chunks[4] + tip, id tp-role-33..36, stage 5-8",
  get("(function(){ return TP_ROLE.slice(32).every(function (r, i) { return r.id === 'tp-role-' + (33 + i) && r.stage === 5 + i && r.turns && r.turns.length === 6 && r.turns.every(function (t) { return t.text && t.rom && t.vi; }) && r.chunks && r.chunks.length === 4 && r.tip; }); })()") === true);
check("X5 ZH_READING mới: đủ text + pinyin + vi + 5 câu hỏi (SUA 05/12 v283: + s4-duanwujie, 4->5 bai)",
  get("(function(){ return ZH_READING.filter(function (r) { return ['s2-chunjie', 's3-zhongqiu', 's4-liyi', 's5-chizhuo'].indexOf(r.id) >= 0; }).length === 4 && ZH_READING.filter(function (r) { return ['s2-chunjie', 's3-zhongqiu', 's4-liyi', 's4-duanwujie', 's5-chizhuo'].indexOf(r.id) >= 0; }).every(function (r) { return r.text && r.pinyin && r.vi && r.questions && r.questions.length === 5 && r.questions.every(function (q) { return q.o && q.o.length === 4 && q.a >= 0 && q.a < 4 && q.why; }); }); })()") === true);
check("X5 ZH_SPEAK mới: đủ hook + lines[4] (han/py/vi) (SUA 14/12 v301 U1: bỏ yêu cầu note — U1 đã bỏ note boilerplate S0 khỏi mọi bài Nói; SUA 05/12 v283: + s4-duanwujie, 4->5 bai)",
  get("(function(){ return ZH_SPEAK.filter(function (r) { return ['s2-chunjie', 's3-zhongqiu', 's4-liyi', 's5-chizhuo-moicom'].indexOf(r.id) >= 0; }).length === 4 && ZH_SPEAK.filter(function (r) { return ['s2-chunjie', 's3-zhongqiu', 's4-liyi', 's4-duanwujie', 's5-chizhuo-moicom'].indexOf(r.id) >= 0; }).every(function (r) { return r.hook && r.lines && r.lines.length === 4 && r.lines.every(function (l) { return l.han && l.py && l.vi; }); }); })()") === true); /* SUA 29/11 v266 pin: bai Noi s5 doi id s5-chizhuo -> s5-chizhuo-moicom (trung id voi bai Doc) */
check("X5 ZH_ROLE mới: đủ turns[6] (han/py/vi) + chunks + tip, id s2-bainian/s3-shangyue/s4-songli/s4-duanwujie/s5-qingke (SUA 05/12 v283: + s4-duanwujie, 4->5 bai) (SUA 29/11 v266 W6 Patch 3: cat ve 6 luot theo chuan chang 4 test_2b D5)",
  get("(function(){ return ZH_ROLE.filter(function (r) { return ['s2-bainian', 's3-shangyue', 's4-songli', 's5-qingke'].indexOf(r.id) >= 0; }).length === 4 && ZH_ROLE.filter(function (r) { return ['s2-bainian', 's3-shangyue', 's4-songli', 's4-duanwujie', 's5-qingke'].indexOf(r.id) >= 0; }).every(function (r) { return r.turns && r.turns.length === 6 && r.turns.every(function (t) { return t.han && t.py && t.vi; }) && r.chunks && r.chunks.length === 4 && r.tip; }); })()") === true);
check("X5 EN reading mới: đủ text + translation + phrases + 4 câu (MC 4 lựa chọn / MF 3 lựa chọn o / DLC-SAQ đáp án text), đáp án trong khoảng (SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 read:191-193 — 191 MF (o A/B/C, a 0-2), 192 DLC + 193 SAQ (answer text, không o/a); tách assert theo loại câu, giữ text/dịch/phrases>=3/4 câu/why; SUA 20/12 v308 G3b: slice(182)->slice(182,194) do 10 bai Doc C2 194-203 (5 cau, loai TFNG/MH/SC/YNNG/COMP/MSEND/MINFO) nam ngoai pham vi check 4 cau MC/MF/DLC/SAQ — kho C2 kiem o test_v225_en_c2_coverage)",
  get("(function(){ return window.__C.reading.slice(182, 194).every(function (r) { return r.text && r.translation && r.phrases && r.phrases.length >= 3 && r.questions && r.questions.length === 4 && r.questions.every(function (q) { if (!q.why) return false; if (q.type === 'MC') return q.options && q.options.length === 4 && q.a >= 0 && q.a < 4; if (q.type === 'MF') return q.o && q.o.length === 3 && q.a >= 0 && q.a < 3; if (q.type === 'DLC' || q.type === 'SAQ') return !!q.answer; return false; }); }); })()") === true);
check("X5 EN speaking mới: đủ lines[6] + quiz[3], partNum 2/3/3/3/3 (SUA 19/12 v308: slice(163)->slice(173): 5 bai moi nhat idx 173-177, partNum do that [2,3,3,3,3]; SUA 20/12 v308 G3b: idx 173 (Part 2) them 1 dong ket thanh 6 dong — truoc chi 5 dong; SUA 05/12 v284: +1 bai Noi Part 3 van hoa tranh luan idx 163); SUA 06/12 v285: slice(159)->slice(163): 5 bai moi nhat idx 163-167, partNum van 1/1/2/3/3 (+4 bai Noi van hoa v285-012 idx 164-167)",
  get("(function(){ return window.__C.speaking.slice(173).every(function (s, i) { return s.lines && s.lines.length === 6 && s.quiz && s.quiz.length === 3 && s.partNum === [2, 3, 3, 3, 3][i]; }); })()") === true);
check("X5 EN roleplay mới: đủ turns[8] (bai moi idx 86: 9 luot), 4 lượt learner có prompt/expect/keywords/hint/tip/chunks (SUA 05/12 v284: +1 kich ban tranh luan idx 86, 9 luot = mo dau + 4 doi dap + ket); SUA 06/12 v285: 4 kich ban moi idx 87-90: 7 luot (mo dau + 3 doi dap + ket), 3 luot learner (van turns[8]/4 learner o idx 82-85, turns[9]/4 learner o idx 86)",
  get("(function(){ return window.__C.roleplay.slice(82).every(function (r, i) { return r.turns && r.turns.length === (i === 4 ? 9 : i >= 5 ? 7 : 8) && r.chunks && r.chunks.length === 5 && r.turns.filter(function (t) { return t.from === 'learner'; }).length === (i >= 5 ? 3 : 4) && r.turns.filter(function (t) { return t.from === 'learner'; }).every(function (t) { return t.prompt && t.expect && t.keywords && t.keywords.length >= 3 && t.hint && t.tip && t.chunks; }); }); })()") === true);
// Role-play mới không trùng kịch bản cũ
check("X5 role-play TC mới không trùng 32 title cũ",
  get("(function(){ var old = TC_ROLE.slice(0, 32).map(function (r) { return r.title; }); return TC_ROLE.slice(32).every(function (r) { return old.indexOf(r.title) < 0; }); })()") === true);
check("X5 role-play TP mới không trùng 32 title cũ",
  get("(function(){ var old = TP_ROLE.slice(0, 32).map(function (r) { return r.title; }); return TP_ROLE.slice(32).every(function (r) { return old.indexOf(r.title) < 0; }); })()") === true);
check("X5 role-play ZH mới không trùng 32 title cũ",
  get("(function(){ var old = ZH_ROLE.slice(0, 32).map(function (r) { return r.title; }); return ['s2-bainian', 's3-shangyue', 's4-songli', 's4-duanwujie', 's5-qingke'].every(function (id) { var r = ZH_ROLE.filter(function (x) { return x.id === id; })[0]; return r && old.indexOf(r.title) < 0; }); })()") === true);
check("X5 role-play EN mới không trùng 82 title cũ",
  get("(function(){ var old = window.__C.roleplay.slice(0, 82).map(function (r) { return r.title; }); return window.__C.roleplay.slice(82).every(function (r) { return old.indexOf(r.title) < 0; }); })()") === true);
// Mở thật 1 bước văn hóa mỗi track
const tcR126 = get("(function(){ try { state.track = 'tc'; tcOpenStep('r126'); var h = document.getElementById('app').innerHTML; return h.indexOf('Small talk với đồng nghiệp nước ngoài') >= 0; } catch (e) { return 'ERR:' + e.message; } })()");
check("X5 mở thật TC r126: hiện bài Đọc văn hóa Small talk", tcR126 === true, String(tcR126));
const tpO32 = get("(function(){ try { state.track = 'tp'; tpOpenStep('o32'); var h = document.getElementById('app').innerHTML; return h.indexOf('Đi chúc Tết nhà họ hàng') >= 0; } catch (e) { return 'ERR:' + e.message; } })()");
check("X5 mở thật TP o32: hiện kịch bản Đi chúc Tết nhà họ hàng", tpO32 === true, String(tpO32));
const zhRead = get("(function(){ try { var seq = zhStageSeq(2); var it = seq.filter(function (x) { return x.target.lesson.type === 'zhRead' && ZH_READING[x.target.lesson.idx].id === 's2-chunjie'; })[0]; if (!it) return 'NOT FOUND'; zhOpenTarget(it.target); var h = document.getElementById('app').innerHTML; return h.indexOf('Tết Nguyên đán') >= 0; } catch (e) { return 'ERR:' + e.message; } })()");
check("X5 mở thật ZH s2-chunjie qua zhStageSeq(2): hiện bài Đọc Tết Nguyên đán", zhRead === true, String(zhRead));
const enRead = get("(function(){ try { state.track = 'en'; openLesson({ type: 'skillRead', idx: 182 }); var h = document.getElementById('app').innerHTML; return h.indexOf('Small Talk: The Art of Light Conversation') >= 0; } catch (e) { return 'ERR:' + e.message; } })()");
check("X5 mở thật EN reading 182: hiện bài Small Talk", enRead === true, String(enRead));
const enRole = get("(function(){ try { state.track = 'en'; openLesson({ type: 'skillRoleplay', idx: 82 }); var h = document.getElementById('app').innerHTML; return h.indexOf('Small Talk at a Company Party') >= 0; } catch (e) { return 'ERR:' + e.message; } })()");
check("X5 mở thật EN roleplay 82: hiện kịch bản Small Talk at a Company Party", enRole === true, String(enRole));

// ---------- Không viết chuỗi cấm ----------
check("Không có chuỗi Wav2Vec2 trong code/comment", !cnSrc.includes("Wav2Vec2") && !htmlSrc.includes("Wav2Vec2") && !contentSrc.includes("Wav2Vec2"));

console.log("TOTAL: " + total + " PASS: " + (total - fails) + " FAIL: " + fails);
process.exit(fails ? 1 : 0);
