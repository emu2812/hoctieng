// test_v266_en.js — SOI Sóng 1 (EN) bản v266 — chỉ đo, không sửa nội dung.
// E02 completion LP; E03 TF->TFNG, INF->MC, TCOMP/SC sang tiếng Anh; E05 nhãn giọng máy;
// E06 caption phát âm (đã kiểm oEmbed 44/44: dạy bằng tiếng Việt, thấy rõ miệng — giữ nguyên);
// E07 44 lý do cặp âm; E08 gramOld:18 + wouldYou/linkingR nhãn đúng; E09 VOA ~100 từ/phút;
// E11 +190 thẻ (home 10 + 18 set band thấp x10); E12 Band 0 +bước Từ vựng (11 bước, cổng 9 — v267 WB T5 bo buoc Phat am unshift trung voi pron1 mo dau);
// E13 C2 #149-160 explain <=180 từ; E15 pie 6/map 8; E16 YNNG/MF/DLC/SAQ mỗi dạng 8 bộ;
// labelling translation 6/6 bộ; cache v267 (cặp assert âm/dương — bẫy v228).
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v266_en.js
// tại ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }
const wc = s => (s || "").split(/\s+/).filter(Boolean).length;

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8"); // NHAP, khong dung ban cu o english-web-standalone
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
const VI = /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/;

// ---------- 0. Cache v267 (cặp assert âm/dương — bẫy v228) ----------
check("C0 sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: md5 66986991->21aeab5d (cache v341, do dang bump; pin cu da loi thoi tu v326, giong test_expand18_toeic.js); SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"'));
check("C0b sw.js: 0 lần v268, đúng 1 lần v269; SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (swSrc.match(/ielts-cache-v304/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1,
  "v266=" + (swSrc.match(/ielts-cache-v266/g) || []).length + " v268=" + (swSrc.match(/ielts-cache-v304/g) || []).length);
check("SUA 27/12 v321: md5 sw.js c3034f7d->5f7fca2b do dang bump cache v334->v335 (sw.js lay tu MAIN v335); SUA 26/12 v320: md5 sw.js 3f57aeda -> 9fd507db do +assets/topik/mock2-l3-chart-60th.webp vao CACHE_ASSETS, cache van v333; SUA 21/12 v311 PWA-1: md5 sw.js 02422d9b (+manifest.json + icon-192/512.png vao CACHE_ASSETS, cache van v314); C0c sw.js md5 = 7050988d33c4398468a9a2f4c0b1efd5 (chỉ bump cache v285); SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: md5 sw.js 21aeab5d->c541958e do dang bump cache v341->v342 (sw.js lay tu MAIN v342, = live v328); SUA 30/12 v330: md5 sw.js c541958e->fe1eed15 do dang bump cache v342->v343 (sw.js lay tu MAIN v343, = live v329); SUA 31/12 v331: md5 sw.js fe1eed15->12af0a6b do dang bump cache v343->v344 (sw.js lay tu MAIN v344, = live v330); SUA 31/12 v332: md5 sw.js 12af0a6b->ee356702 do dang bump cache v344->v345 (sw.js lay tu MAIN v345, = live v331); SUA 01/01 v333: md5 sw.js ee356702->797daab4 do dang bump cache v345->v346 (sw.js lay tu MAIN v346, = live v332); SUA 01/01 v334: md5 sw.js 797daab4->2e2f5664 do dang bump cache v346->v347 (sw.js lay tu MAIN v347, = live v333); SUA 01/01 v335: md5 sw.js 2e2f5664->4cafaa0a do dang bump cache v347->v348 (sw.js lay tu MAIN v348, = live v334); SUA 01/01 v336: md5 sw.js 4cafaa0a->0945f8ef do dang bump cache v348->v349 (sw.js lay tu MAIN v349, = live v335); SUA 01/01 v337: md5 sw.js 0945f8ef->fab326d2 do dang bump cache v349->v350 (sw.js lay tu MAIN v350, = live v336); SUA 01/01 v338: md5 sw.js fab326d2->0e7780fd do dang bump cache v350->v351 (sw.js lay tu MAIN v351, = live v337); SUA 02/01 v341: md5 sw.js 0e7780fd->407babe9 do dang bump cache v351->v352 (sw.js lay tu MAIN v352, = live v338); SUA 02/01 v342: md5 sw.js 407babe9->8adb5ceb do dang bump cache v352->v353 (sw.js lay tu MAIN v353, = live v341); SUA 02/01 v343: cache v353->v354; SUA 02/01 v343: md5 sw.js 8adb5ceb->dfb801a4 do dang bump cache v353->v354 (sw.js lay tu MAIN v354, = live v342); SUA 02/01 v344: cache v354->v355; SUA 02/01 v344: md5 sw.js dfb801a4->dc7f0fa0 do dang bump cache v354->v355 (sw.js lay tu MAIN v355, = live v343); SUA 02/01 v345: cache v355->v356; SUA 02/01 v345: md5 sw.js dc7f0fa0->e9d0deaf do dang bump cache v355->v356 (sw.js lay tu MAIN v356, = live v344); SUA 02/01 v346: cache v356->v357; SUA 02/01 v346: md5 sw.js e9d0deaf->bc46f612 do dang bump cache v356->v357 (sw.js lay tu MAIN v357, = live v345); SUA 02/01 v347: cache v357->v358; SUA 02/01 v347: md5 sw.js bc46f612->c41f4151 do dang bump cache v357->v358 (sw.js lay tu MAIN v358, = live v346); SUA 02/01 v348: cache v358->v359; SUA 02/01 v348: md5 sw.js c41f4151->7050988d do dang bump cache v358->v359 (sw.js lay tu MAIN v359, = live v347)", swMd5 === "7050988d33c4398468a9a2f4c0b1efd5" /* SUA 29/12 v326: md5 sw.js abb1a40f -> 654b1848 do dang bump cache v338->v339 (sw.js lay tu MAIN v339, = live v324) */ /* SUA 29/12 v324: md5 sw.js 0205320c -> abb1a40f do dang bump cache v337->v338 (sw.js lay tu MAIN v338, = live v323) */ /* SUA 28/12 v323: md5 sw.js 26a2a846 -> 0205320c do dang bump cache v336->v337 (sw.js lay tu MAIN v337, = live v322) */ /* SUA 28/12 v322: md5 sw.js 5f7fca2b -> 26a2a846 do dang bump cache v335->v336 (sw.js lay tu MAIN v336, = live v321) */ /* SUA 24/12 hotfix TTS WebView GĐ3: pin md5 cap nhat theo md5 sw.js do duoc (cache v323 sau dang bump v316; sw.js lay tu MAIN) */ /* SUA 24/12 hotfix TTS GĐ3: pin md5 cap nhat theo md5 sw.js do duoc (cache v321 sau dang bump v315; sw.js lay tu MAIN) */  /* SUA 21/12 v310 GĐ3: pin md5 cap nhat theo md5 sw.js do duoc (cache van v314; +48 anh toeic-part1 D2 vao CACHE_ASSETS) */ /* SUA 20/12 v309 Dot D1: pin md5 cap nhat theo md5 sw.js v313 do duoc (bump cache v312->v313 + 12 anh toeic-part1 vao CACHE_ASSETS) */ /* SUA 19/12 v308: pin md5 cap nhat theo md5 sw.js v312 do duoc */ /* SUA 19/12 v307: pin md5 cap nhat theo md5 sw.js v310 do duoc (bump cache v308->v310) */ /* SUA 19/12 v306: pin md5 cap nhat theo md5 sw.js v308 do duoc (bump cache v305->v308) */ /* SUA 17/12 v304: pin md5 cap nhat theo md5 sw.js v304 do duoc (bump cache v303->v304) */ /* SUA 16/12 v303: pin md5 cap nhat theo md5 sw.js v303 do duoc (bump cache v302->v303) */ /* SUA 13/12 v300: pin md5 cap nhat theo md5 sw.js v300 do duoc (bump cache v299->v300) */ /* SUA 14/12 v301: pin md5 cap nhat theo md5 sw.js v301 do duoc (bump cache v300->v301) */ /* SUA 15/12 v302: pin md5 cap nhat theo md5 sw.js v302 do duoc (bump cache v301->v302) */ /* SUA 12/12 v297: pin md5 cap nhat theo md5 sw.js v297 do duoc (bump cache v296->v297) */ /* SUA 13/12 v298: pin md5 cap nhat theo md5 sw.js v298 do duoc (bump cache v297->v298) */ /* SUA 13/12 v299: pin md5 cap nhat theo md5 sw.js v299 do duoc (bump cache v298->v299) */ /* SUA 12/12 v296: pin md5 cap nhat theo md5 sw.js v296 do duoc (bump cache v295->v296) */ /* SUA 12/12 v295: pin md5 cap nhat theo md5 sw.js v295 do duoc (bump cache v294->v295) */ /* SUA 11/12 v294: pin md5 cap nhat theo md5 sw.js v294 do duoc */ /* SUA 11/12 v293: pin md5 cap nhat theo md5 sw.js v293 do duoc */ /* SUA 11/12 v292: pin md5 cap nhat theo md5 sw.js v292 do duoc */ /* SUA 10/12 v291: pin md5 cap nhat theo md5 sw.js v291 do duoc */ /* SUA 10/12 v290: pin md5 cap nhat theo md5 sw.js v290 do duoc */ /* SUA 10/12 v289: pin md5 cap nhat theo md5 sw.js v289 do duoc */ /* SUA 09/12 v288: pin md5 cap nhat theo md5 sw.js v288 do duoc */ /* SUA 10/12 v289: pin md5 cap nhat theo md5 sw.js do duoc (them 4 muc track 5 vao CACHE_ASSETS: track5-pic.js + 3 anh track5; cache van v288, khong bump) */ /* SUA 09/12 v287: pin md5 cap nhat theo md5 sw.js v287 do duoc */ /* SUA 08/12 v286: pin md5 cap nhat theo md5 sw.js do duoc o v286 */ /* SUA 06/12 v285: pin md5 cap nhat theo md5 sw.js do duoc o v285 */ /* SUA 05/12 v284: pin md5 cap nhat theo md5 sw.js do duoc o v284 */ /* SUA 05/12 v283: pin md5 cap nhat theo md5 sw.js do duoc o v283 */ /* SUA 05/12 v282: pin md5 cap nhat theo md5 sw.js do duoc o v282 */ /* SUA 04/12 v281: pin md5 cap nhat theo md5 sw.js do duoc o v281 */ /* SUA 04/12 v280: pin md5 cap nhat theo md5 sw.js do duoc o v280 */ /* SUA 04/12 v278: pin md5 cap nhat theo md5 sw.js do duoc o v278 */ /* SUA 03/12 v277: pin md5 cap nhat theo md5 sw.js do duoc o v277 */ /* SUA 03/12 v276: pin md5 cap nhat theo md5 sw.js do duoc o v276 */ /* SUA 02/12 v275: pin md5 cap nhat theo md5 sw.js do duoc o v275 */ /* SUA 02/12 v274: pin md5 cap nhat theo md5 sw.js do duoc o v274 */ /* SUA 02/12 v273: pin md5 cap nhat theo md5 sw.js do duoc o v273 */ /* SUA 01/12 v271: pin md5 cap nhat theo md5 sw.js do duoc o v271 */ /* SUA 01/12 v270: pin md5 cap nhat theo md5 sw.js do duoc o v270 */ /* SUA 01/12 v269: pin md5 cap nhat theo md5 sw.js do duoc o v269 */ /* SUA 29/11 v268: pin md5 cap nhat theo md5 sw.js do duoc o v268 */, "md5=" + swMd5);

// ---------- E02: listeningPlus completion ----------
const lp = C.listeningPlus || [];
const lpQ = lp.reduce((a, x) => a + (x.questions || []).length, 0);
check("E02 LP 174 bộ/860 câu (SUA 19/12 v308: 164/810->174/860 do +10 bộ Nghe dài C2; SUA 05/12 v284: 156/770->164/810 do +8 bo S4; SUA 05/12 v282: 146/720->156/770 do V5+L4 +2 bo diagram S4 + L1 +8 bo S1; SUA 29/11 v268 V5: +2 bộ Section 2 matching/bản đồ: campus tour Band 6,5 + museum Band 7,0, mỗi bộ 5 câu)", lp.length === 174 && lpQ === 860, lp.length + "/" + lpQ);
const lpByType = {}; lp.forEach(s => (s.questions || []).forEach(q => { lpByType[q.type] = (lpByType[q.type] || 0) + 1; }));
check("E02 COMP 168 câu — phân bố MC 577/COMP 168/SA 27/MATCH 88 (SUA 19/12 v308: COMP 158->168, MC 542->577, SA 22->27 do +10 bộ Nghe dài C2; SUA 05/12 v284: MC 524->542, COMP 142->158, SA 21->22, MATCH 83->88 do +8 bo S4; SUA 05/12 v282: COMP 126->142, MATCH 57->83 do V5 chuyen 18 cau map MC->MATCH + L1 +8 MATCH, MC 520->524, SA 17->21; SUA 29/11 v268 V5)", lpByType.COMP === 168, JSON.stringify(lpByType));
const lpBySec = {}; lp.forEach(s => { lpBySec[s.section] = (lpBySec[s.section] || 0) + 1; });
check("E02 đủ 4 section cân đối (S1 40/S2 45/S3 52/S4 37) (SUA 19/12 v308: S3 47->52, S4 32->37 do +10 bộ Nghe dài C2; SUA 05/12 v284: S4 24->32 do +8 bo S4; SUA 05/12 v282: S1 32->40 do L1 +8 bo S1, S4 22->24 do L4 +2 bo diagram; SUA 29/11 v268 V5: +2 bộ Section 2)", lpBySec["Section 1"] === 40 && lpBySec["Section 2"] === 45 && lpBySec["Section 3"] === 52 && lpBySec["Section 4"] === 37, JSON.stringify(lpBySec));
const compTitles = ["Điền phiếu đăng ký thư viện", "Điền phiếu đặt phòng khách sạn", "Ghi chép buổi tham quan bảo tàng", "Ghi chép buổi họp câu lạc bộ", "Hoàn thành bảng khảo sát phương tiện đi lại", "Hoàn thành bảng khảo sát thư viện", "Hoàn thành sơ đồ quy trình tái chế giấy", "Hoàn thành sơ đồ vòng đời của ếch"];
check("E02 8 bộ completion mới đủ 4 dạng (form/note/table/flow-chart)", compTitles.every(t => lp.some(s => s.topic === t)), "thiếu: " + compTitles.filter(t => !lp.some(s => s.topic === t)).join("; "));
check("E02 mỗi bộ mới 5 câu COMP, có đáp án", lp.filter(s => compTitles.includes(s.topic)).every(s => (s.questions || []).length === 5 && s.questions.every(q => q.type === "COMP" && q.answer)));
check("E02 bộ mới có translation + phrases", lp.filter(s => compTitles.includes(s.topic)).every(s => s.translation && (s.phrases || []).length >= 1));

// ---------- E03: Đọc dạng thật ----------
const rd = C.reading || [];
const rdQ = rd.reduce((a, x) => a + (x.qs || x.questions || []).length, 0);
const rdByType = {}; rd.forEach(s => (s.qs || s.questions || []).forEach(q => { rdByType[q.type] = (rdByType[q.type] || 0) + 1; }));
const rdSetsByType = {}; rd.forEach(s => { const t = ((s.qs || s.questions || [])[0] || {}).type; if (t) rdSetsByType[t] = (rdSetsByType[t] || 0) + 1; });
const rdSetsContaining = {}; rd.forEach(s => { const ts = new Set((s.qs || s.questions || []).map(q => q.type)); ts.forEach(t => { rdSetsContaining[t] = (rdSetsContaining[t] || 0) + 1; }); }); // SUA 28/11 v266: dem theo cach cua audit (bo CHUA >=1 cau dang do), khong phai cau dau tien
check("E03 Đọc 204 bộ/1024 câu (SUA 19/12 v308: 194/974->204/1024 do +10 bài Đọc C2; SUA 05/12 v284: 186/916->187/946 do +1 bo, +30 cau; W6 +4 văn hóa); SUA 06/12 v285: 187/946->191/962 do +4 bo Doc van hoa v285-012; SUA 14/12 v301 DU-EN-08: +3 bai doc Band 5,0 (read:191-193)", rd.length === 204 && rdQ === 1024, rd.length + "/" + rdQ);
check("E03 TF 0 bộ, INF 0 câu", (rdSetsByType.TF || 0) === 0 && (rdByType.INF || 0) === 0, "TFsets=" + (rdSetsByType.TF || 0) + " INF=" + (rdByType.INF || 0));
check("E03 TFNG 195 câu (SUA 19/12 v308: 185->195 do +10 bài Đọc C2; 161 cũ + 24 mới + 10 C2)", rdByType.TFNG === 195, "TFNG=" + rdByType.TFNG);
check("E03 MC 465 câu (SUA 19/12 v308: 455->465 do +10 bài Đọc C2; SUA 05/12 v284: 435->439; 419 cũ + 16 văn hóa W6 + 4 moi); SUA 06/12 v285: 439->455 do +16 cau MC van hoa v285-012", rdByType.MC === 465, "MC=" + rdByType.MC);
const tcompQs = []; rd.forEach(s => (s.qs || s.questions || []).forEach(q => { if (q.type === "TCOMP") tcompQs.push(q); }));
const scQs = []; rd.forEach(s => (s.qs || s.questions || []).forEach(q => { if (q.type === "SC") scQs.push(q); }));
check("E03 TCOMP 22 câu hỏi đều tiếng Anh (SUA 05/12 v284: 16->22)", tcompQs.length === 22 && tcompQs.every(q => !VI.test(q.q)), "n=" + tcompQs.length + " vi=" + tcompQs.filter(q => VI.test(q.q)).length);
check("E03 SC 51 câu hỏi + options đều tiếng Anh (SUA 19/12 v308: 44->51 do +10 bài Đọc C2)", scQs.length === 51 && scQs.every(q => !VI.test(q.q) && !(q.options || q.o || []).some(o => VI.test(o))), "n=" + scQs.length);
check("E03 không còn câu hỏi 'Tóm tắt nào đúng nhất'", !cnSrc.includes("Tóm tắt nào đúng nhất") && !contentSrc.includes("Tóm tắt nào đúng nhất"));
check("E03 TCOMP/SC giữ why tiếng Việt (giải thích)", tcompQs.every(q => q.why && VI.test(q.why)) && scQs.every(q => q.why && VI.test(q.why)));

// ---------- E05: nhãn giọng máy thi thử ----------
check("E05 màn thi thử gắn nhãn giọng máy (dòng Nghe)", htmlSrc.includes("(giọng máy — giọng đọc trình duyệt, không phải giọng thi thật)"));
check("E05 ghi chú Phần Nghe (giọng máy)", htmlSrc.includes("Phần Nghe (giọng máy)"));

// ---------- E06: caption phát âm ----------
check("E06 caption phát âm mềm hóa (SUA 12/12 v294 F S3: không khẳng định quá metadata đã kiểm)", htmlSrc.includes("Xem khẩu hình trong video") && !htmlSrc.includes("dạy bằng tiếng Việt, thấy rõ miệng"));

// ---------- E07: 44 lý do cặp âm ----------
const reasons = get("RB_PH_PAIR_REASONS") || {};
check("E07 RB_PH_PAIR_REASONS đủ 44 khóa", Object.keys(reasons).length === 44, "n=" + Object.keys(reasons).length);
check("E07 mỗi lý do tiếng Việt, đủ dài", Object.values(reasons).every(r => typeof r === "string" && r.length >= 20 && VI.test(r)));

// ---------- E08: gramOld:18 + wouldYou/linkingR ----------
const gv = get("GRAMMAR_VIDEOS") || {};
check("E08 gramOld:18 có id/title/channel (không còn slot trống)", !!(gv["gramOld:18"] && gv["gramOld:18"].id && gv["gramOld:18"].title && gv["gramOld:18"].channel), JSON.stringify(gv["gramOld:18"] || null));
check("E08 wouldYou DA KHOI PHUC bang clip Viet (SUA 19/12 v308: khoa pronAdv:wouldYou co lai — clip Tùng Học Tiếng Anh day bang tieng Viet, 6 quy tac noi am, doan gan 683-810s nhom 6 (did you); dung nhu huong khoi phuc da ghi o v286 (clip Viet dot QT-30); SUA 07/12 v286: 1 trong 6 khoa pronAdv xoa co chu y theo T2 P11 — clip day bang tieng Anh; xem test_video_apply_C.js KEEP)", !!gv["pronAdv:wouldYou"] && gv["pronAdv:wouldYou"].id === "5ggehofeWcI" && (gv["pronAdv:wouldYou"].note || "").indexOf("Dạy bằng tiếng Việt") >= 0);
check("E08 linkingR ghi rõ song ngữ dự phòng + cờ bắt buộc", (gv["pronAdv:linkingR"] || {}).note && gv["pronAdv:linkingR"].note.includes("Song ngữ dự phòng") && gv["pronAdv:linkingR"].note.includes("CỜ BẮT BUỘC"));

// ---------- E09: VOA ~100 từ/phút ----------
check("E09 nhãn VOA ~100 từ/phút (đo thật 96-102)", htmlSrc.includes("~100 từ/phút") && !htmlSrc.includes("~90 từ/phút"));
const VOA = get("VOA_LISTEN_EN") || []; // SUA 28/11 v266: bien dung la VOA_LISTEN_EN, khong phai __VOA
check("E09 VOA transcript 438/513/615 từ (SUA 30/12 v330: S0-LR-02 bo 'stone' lap o grindstone 616->615; S0-LR-05 xoa U+200B o doohickey 514->513; S0-LR-03/04 khong doi so tu)", VOA.map(r => wc(r.transcript)).join(",") === "438,513,615", VOA.map(r => wc(r.transcript)).join(","));

// ---------- E11: từ vựng ----------
const vocab = C.vocab || [];
const cards = []; vocab.forEach(s => (s.cards || []).forEach(c => cards.push({ band: s.band, set: s, c })));
check("SUA 01/01 v335: 574->575, 13806->13821 do +1 bo/+15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; E11 từ vựng 574 bộ/13.798 thẻ (SUA 19/12 v308: 423/8552->574/13783 do Đợt A +151 bộ/+5.231 thẻ từ lõi EN (nhan cu ghi 422 bo la sai chinh ta cu); SUA 05/12 v284: 8.579->8.590 do set 371 +1 shambles, set 421 +10 so thu tu; SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 03/12 v276: +44 bo/903 the EN C2 moi); SUA 06/12 v285: 8590->8592 do +2 the billion/one million bo 421 v285; SUA 07/12 v286: 8592->8532 theo runtime nhap (do lai jsdom; SUA 23/12 v315 F5a: 13783->13785 do +2 the recess (bo 53, idx 5, content.js) + speciality (bo 563, idx 7))", vocab.length === 575 && cards.length === 13821, vocab.length + "/" + cards.length);
const byBand = {}; cards.forEach(x => { byBand[x.band] = (byBand[x.band] || 0) + 1; });
check("SUA 01/01 v335: Band 8,5 1865->1880 do +15 the moi Octanove; SUA 31/12 v332: Band 0 226->228 (+2 like/sweet), Band 2,0 829->830 (+1 class), Band 8,5 1864->1865 (+1 telegraph) do +8 the moi A12 (EN); SUA 26/12 v320: Band 8,5 1863->1864 do +1 the minster (bo 360); SUA 25/12 v317 doi chieu: Band 2,0 827->829 do +2 the having/yoghourt (CEFR-J v1.6); E11 Band 0 228, Band 2,0 830, Band 2,5 216, Band 8,5 1865 (SUA 19/12 v308: Band 2,0 247->827 do Đợt A +17 bo Band 2,0; SUA 05/12 v284: Band 2,0 237->247 do set 421 +10, Band 8,5 1863->1864 do set 371 +1 shambles; SUA 04/12 v280: Band 2,0 +20 the so dem; SUA 03/12 v276: Band 8,5 +903 the; SUA 02/12 v274: don 91 tu trung, Band 2,0 -9 the, Band 2,5 -3 the); SUA 06/12 v285: Band 2,0 247->249 do +2 the bo 421 (Band 2,0) v285; SUA 07/12 v286: Band 2,0 249->247, Band 2,5 217->216, Band 8,5 1864->1863 theo runtime nhap", byBand["Band 0"] === 228 && byBand["Band 2,0"] === 830 && byBand["Band 2,5"] === 216 && byBand["Band 8,5"] === 1880, JSON.stringify(byBand));
check("SUA 31/12 v332: Band 7,0 2894->2895 do +1 the fungi (A12); E11 Band 7,0 còn 2.895 (33,9% < 39%) (SUA 02/12 v274: don 91 tu trung, -2 the Band 7,0; SUA 07/12 v286: 2918->2894 theo runtime nhap)", byBand["Band 7,0"] === 2895 && byBand["Band 7,0"] / cards.length < 0.39, (byBand["Band 7,0"] / cards.length * 100).toFixed(1) + "%");
const home = vocab.find(s => s.topic === "Nhà cửa và nơi ở" && s.band === "Band 8,5");
check("E11 bộ mỏng nhất 'Nhà cửa và nơi ở' lên 20 thẻ", home && home.cards.length === 20, "n=" + (home && home.cards.length));
check("E11 10 thẻ home mới đủ 10 từ (manor..veranda)", home && ["manor", "cottage", "farmhouse", "villa", "attic", "basement", "porch", "chimney", "cellar", "veranda"].every(wd => home.cards.some(c => c.w === wd)));
check("E11 bộ mỏng nhất kho giờ >=10 thẻ (SUA 03/12 v276: bo moi 'Trí nhớ và hồi tưởng' 10 the la mong nhat; SUA 02/12 v274: don 91 tu trung lam mong 6 bo xoan oc 63-68 (12/14/13/11/11/13 the), bo 66/67 con 11 the la mong nhat)", Math.min(...vocab.map(s => (s.cards || []).length)) >= 10, "min=" + Math.min(...vocab.map(s => (s.cards || []).length)));
const uniq = new Set(cards.map(x => (x.c.w || "").toLowerCase().trim()));
check("SUA 01/01 v335: 13793->13808 do +15 tu rieng moi Octanove; SUA 31/12 v332: EN tu rieng 13788->13793 do +8 the moi A12 (EN, 3 tu trung); SUA 30/12 v330: 13.791->13.788 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.790->13.791 do +1 tu rieng minster; SUA 25/12 v317 doi chieu: 13775->13790 do +15 tu rieng CEFR-J v1.6; E11 13.793 từ riêng (SUA 19/12 v308: 8.542->13.773 do Đợt A +5.231 thẻ (10 từ trùng); SUA 05/12 v284: 8.579->8.590 do +11 the moi; SUA 03/12 v276: +903 tu; SUA 29/11 v268 L2: 7.752 thẻ, 91 từ trùng — 59 thẻ trùng vô tình đã thay tại chỗ, giữ vị trí); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 06/12 v285: 8590->8592 do +2 the billion/one million bo 421 v285; SUA 07/12 v286: 8592->8532 theo runtime nhap (do lai jsdom; SUA 23/12 v315 F5a: 13773->13775 do +2 tu rieng recess (bo 53) + speciality (bo 563))", uniq.size === 13808, "uniq=" + uniq.size);
check("SUA 01/01 v335: 13806->13821 do +15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; E11 use/err 13.798/13.798 (SUA 21/12 v310 GĐ3: use 9.093->9.094 do GĐ2 them 1 truong use cho the EN resume; SUA 19/12 v308: use 3.862->9.093, err 3.484->8.715 do Đợt A +5.231 thẻ moi deu co use+err; SUA 05/12 v284: 2.463->2.474 do +11 the moi; SUA 04/12 v280: +20 the so dem EN moi; SUA 03/12 v276: +903; home +10, Band 0 +60); SUA 06/12 v285: 2474->2476 do +2 the moi deu co use+err v285; SUA 07/12 v286: use 2476->2508, err 2476->2480 theo runtime nhap; SUA 09/12 v287 F-C L14 + F-D ENDUP: use 2508->2862 (+288 the moi co use 'Phân biệt: ' + 66 the 'Ôn lại: ' bo 169-200); SUA 14/12 v301 WR-EN: use 2862->3862, err 2480->3484 (do that bang probe /tmp/probe_use_c.js, load content.js NHAP; SUA 23/12 v315 F5a: use 9094->9096, err 8715->8717 do +2 the co use+err (recess bo 53 + speciality bo 563)); SUA 24/12 v316: use 9.096 -> 13.785, err 8.717 -> 13.785 do WR-EN dien use/err cho 5.068 the (sau EN 13.785/13.785); GA got use=13785; do lai bang probe_fixD_counts.js, khop GA run 51508606514", cards.filter(x => x.c.use).length === 13821 && cards.filter(x => x.c.err).length === 13821, "use=" + cards.filter(x => x.c.use).length);
// 18 set band thấp mỗi set 30 thẻ, trừ 4 bộ mỏng đi do dọn trùng v274/v286 (96: 27, 97: 28, 103: 28, 106: 29); SUA 31/12 v332: 97: 28->29 do +1 the class (A12), 305: 30->31 do +1 the sweet (A12)
const targetIdx = [95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 303, 304, 305, 306, 307, 308];
const targetWant = { 96: 27, 97: 29, 103: 28, 106: 29, 305: 31 };
check("SUA 31/12 v332: 97: 28->29 do +1 the class, 305: 30->31 do +1 the sweet (A12); E11 18 set band thấp mỗi set 30 thẻ (SUA 02/12 v274: tru 96:27, 103:29, 106:29 do don 91 tu trung; SUA 07/12 v286: them 97:28, 103:28 do lai runtime nhap)", targetIdx.every(i => (vocab[i].cards || []).length === (targetWant[i] || 30)), targetIdx.filter(i => (vocab[i].cards || []).length !== (targetWant[i] || 30)).map(i => i + ":" + (vocab[i].cards || []).length).join(","));

// ---------- E12: chương Band 0 ----------
const b0 = get('rbChSteps("Band 0")') || [];
check("E12 chương Band 0 = 51 bước (SUA 19/12 v308: 11->51 do Đợt A them 40 buoc Band 0)", b0.length === 51, "n=" + b0.length);
check("E12 bước 2 là Từ vựng 'Gia đình (30 từ)' setIdx 305", b0[1] && b0[1].type === "Từ vựng" && b0[1].title === "Gia đình (30 từ)" && b0[1].lesson && b0[1].lesson.setIdx === 305 && b0[1].doneKey === "vocabPos:305", JSON.stringify(b0[1] || null));
check("E12 bước 1 Viết, bước 2 Từ vựng, 9 bước sau là Viết, rồi 10 Nghe ngắn + 10 Nghe dài + 10 Đọc + 10 Nói (SUA 19/12 v308: 11->51 buoc do Đợt A)", b0[0] && b0[0].type === "Viết" && b0[1] && b0[1].type === "Từ vựng" && b0.slice(2, 11).every(s => s.type === "Viết") && b0.slice(11, 21).every(s => s.type === "Nghe ngắn") && b0.slice(21, 31).every(s => s.type === "Nghe dài") && b0.slice(31, 41).every(s => s.type === "Đọc") && b0.slice(41).every(s => s.type === "Nói"));
const g0 = get('rbGateSteps("Band 0")') || [];
check("E12 cổng 80% Band 0: 51 bước, ceil(0,8x51)=41 (SUA 19/12 v308: 11->51 buoc, 9->41 cong)", g0.length === 51 && Math.ceil(g0.length * 0.8) === 41, "gate=" + g0.length);

// ---------- E13: explain C2 ----------
const gram = C.grammar || [];
const over180 = gram.filter(g => wc(g.explain) > 180);
check("E13 explain >180 từ: 0 mục", over180.length === 0, "n=" + over180.length);
const c2 = gram.filter(g => /8,5/.test(g.level || ""));
check("E13 C2 10 mục, mỗi mục <=180 từ; SUA 23/12 v315 F5b P2-S2-08: 2 muc [153]/[154] ha level 'Band 8,5'->'Band 6,5' (noi dung B2 theo Cambridge Empower/Oxford English File; quyet parent 19:13 23/12 chap nhan)", c2.length === 10 && c2.every(g => wc(g.explain) <= 180), "n=" + c2.length + " max=" + Math.max(...c2.map(g => wc(g.explain))));
check("E13 C2 mở bằng 'Ví dụ trước nhé:' (QT-23)", c2.every(g => String(g.explain || "").indexOf("Ví dụ trước nhé:") === 0));

// ---------- E15: Writing pie/map ----------
const wr = C.writing || [];
check("E15 writing 169 đề (SUA 19/12 v308: 159->169 do +10 bài Viết C2; SUA 06/12 v285: 154->159 do +1 bai Viet Mixed v285-014 (nhap content.js; standalone van 158)", wr.length === 169, "n=" + wr.length);
const pie = wr.filter(x => x.wtype === "Biểu đồ tròn");
const map = wr.filter(x => x.wtype === "Bản đồ");
check("E15 Task 1 pie 7 đề, map 9 đề (SUA 19/12 v308: pie 6->7, map 8->9 do +10 bài Viết C2)", pie.length === 7 && map.length === 9, "pie=" + pie.length + " map=" + map.length);
const newPie = ["cách học sinh đến trường", "thời gian dùng màn hình", "nguồn nước của một thành phố", "chi tiêu của khách du lịch"];
const newMap = ["một công viên thay đổi", "một bến xe thay đổi", "một khu chợ thay đổi", "một bệnh viện thay đổi"];
check("E15 4 đề pie mới có mặt", newPie.every(t => pie.some(x => (x.title || "").includes(t))), "thiếu: " + newPie.filter(t => !pie.some(x => (x.title || "").includes(t))).join("; "));
check("E15 4 đề map mới có mặt", newMap.every(t => map.some(x => (x.title || "").includes(t))), "thiếu: " + newMap.filter(t => !map.some(x => (x.title || "").includes(t))).join("; "));
const newW = wr.filter(x => newPie.some(t => (x.title || "").includes(t)) || newMap.some(t => (x.title || "").includes(t)));
check("E15 đề mới: model 124-200 từ, đủ prompt/dataDesc/analysis/phrases; model <150 phai co ghi chu viet ngan co chu y trong analysis (SUA 30/12 v330: WS cat gon 4 model — W47 124, W49 135, W51 131, W52 149 — theo S0-WS; ghi chu do dai them o A3b, quyet parent 15:22 30/12)", newW.length === 8 && newW.every(x => wc(x.model) >= 124 && wc(x.model) <= 200 && x.prompt && x.dataDesc && x.analysis && (x.phrases || []).length >= 1 && (wc(x.model) >= 150 || (x.analysis || "").includes("CÓ CHỦ Ý"))), "n=" + newW.length + " modelW=" + newW.map(x => wc(x.model)).join(","));

// ---------- E16: Đọc dạng mỏng ----------
check("E16 YNNG 12 bộ, MF/DLC 9 bộ, SAQ 16 bộ (SUA 19/12 v308: YNNG 9->12, SAQ 9->16 do +10 bài Đọc C2; SUA 05/12 v284: YNNG 8->9 bo; bộ chứa >=1 câu dạng đó, theo cách đếm của audit); SUA 14/12 v301 DU-EN-08: +3 bai doc Band 5,0 (read:191-193)", (rdSetsContaining.YNNG || 0) === 12 && (rdSetsContaining.MF || 0) === 9 && (rdSetsContaining.DLC || 0) === 9 && (rdSetsContaining.SAQ || 0) === 16, JSON.stringify(rdSetsContaining));
check("E16 MF/DLC 31 câu, SAQ 38 câu, YNNG 29 câu (SUA 19/12 v308: SAQ 31->38, YNNG 26->29 do +10 bài Đọc C2; SUA 05/12 v284: YNNG 20->26); SUA 14/12 v301 DU-EN-08: +3 bai doc Band 5,0 (read:191-193)", rdByType.MF === 31 && rdByType.DLC === 31 && rdByType.SAQ === 38 && rdByType.YNNG === 29, JSON.stringify(rdByType));
const newReadTitles = ["Why Walking Is Good for the Brain", "Three Ways Cities Save Water", "Three Schools, Three Ideas", "Three Animals That Help Farmers", "Three Museums, Three Ways to Learn", "How a Bicycle Works", "How a Water Filter Works", "How a Greenhouse Works", "How a Wind Turbine Works", "The Library of the Future", "A Village Market", "The First Vietnamese Railway", "Why Do We Dream?"];
check("E16 13 bộ mới có mặt", newReadTitles.every(t => rd.some(s => s.title === t)), "thiếu: " + newReadTitles.filter(t => !rd.some(s => s.title === t)).join("; "));
check("E16 bộ mới: 4 câu/bộ, có translation + phrases + why", rd.filter(s => newReadTitles.includes(s.title)).every(s => ((s.qs || s.questions || []).length === 4) && s.translation && (s.phrases || []).length >= 1 && (s.qs || s.questions || []).every(q => q.why)));

// ---------- Labelling translation ----------
const labTopics = ["A tour of Greenfield College campus", "A visit to the City Museum", "A walk in Green Lake Park", "Finding your way around City Hospital", "A tour of Riverside Sports Centre", "A map of Old Town for new visitors"];
const lab = lp.filter(s => labTopics.includes(s.topic));
check("Labelling 6/6 bộ có translation tiếng Việt", lab.length === 6 && lab.every(s => s.translation && s.translation.length > 500 && VI.test(s.translation)), "n=" + lab.length);

// ---------- Tổng bước EN ----------
let totalSteps = 0; ["Band 0", "Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0", "Band 4,5", "Band 5,0", "Band 5,5", "Band 6,0", "Band 6,5", "Band 7,0", "Band 7,5+", "Band 8,5"].forEach(b => { totalSteps += (get('rbChSteps("' + b + '")') || []).length; });
check("SUA 01/01 v335: 2014->2015 do +1 buoc tu vung Band 8,5 moi; Tổng bước EN 2.014 (SUA 19/12 v308: 1.773->2.014 do Đợt A +241 buoc; SUA 05/12 v284: 1741->1756 do +15 buoc; SUA 05/12 v282: 1731->1741 do +10 bo LP (L1 +8 S1 + L4 +2 diagram); SUA 04/12 v280: +1 buoc so dem Band 2,0; SUA 03/12 v276: +44 buoc tu vung Band 8,5; SUA 29/11 v268: Band 0 -1 do v267 WB T5 bỏ bước Phát âm; Band 2,0 +1 do C5 gram2 vào lộ trình; Band 6,5 +1 + Band 7,0 +1 do V5 2 bộ Nghe mới; W6 +12 văn hóa); SUA 06/12 v285: 1756->1769 do +13 buoc van hoa v285-012 (duong nhap content.js; duong standalone = 1768, xem test_v254_en E4); SUA 14/12 v301 DU-EN-08: +3 bai doc Band 5,0 (read:191-193)", totalSteps === 2015, "total=" + totalSteps);

console.log("\n=== test_v266_en: " + total + " checks, " + fails + " FAIL ===");
process.exit(fails ? 1 : 0);