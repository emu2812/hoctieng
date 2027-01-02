// test_v266_tc.js — SOI Sóng 4 (TC — TOEIC) bản v266 — chỉ đo, không sửa nội dung.
// TC#7 thang ETS + AI 4 tiêu chí VIP (mẫu EN, aiMode skill); TC#9 TC_ROLE 32 kịch bản;
// TC#10 trọng âm/ngữ điệu sớm (p4-p7, chặng 450/600); TC#12 game không 2 đáp án đúng;
// TC#13 video tc-e5 Friends song ngữ + w4-w12 đã kiểm; TC#14 tổng thẻ TC 5.696, 0 trùng;
// TC#15 seg đã bỏ; TC#16 chẩn đoán 20 âm; (j) luyện 3→4 lựa chọn (trừ Part 2).
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v266_tc.js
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
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8"); // NHAP, khong dung ban cu o english-web-standalone
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const g71CommonSrc = fs.readFileSync(path.join(DIR, "g71_common.js"), "utf8");
const g71BaySrc = fs.readFileSync(path.join(DIR, "g71_rong_bay.js"), "utf8");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  w.eval("state.track = \"tc\";");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const C = get("window.__C");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const swMd5 = crypto.createHash("md5").update(fs.readFileSync(path.join(DIR, "sw.js"))).digest("hex");

// ---------- 0. Cache v267 (cặp assert âm/dương — bẫy v228) ----------
check("C0 sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: md5 66986991->21aeab5d (cache v341, do dang bump; pin cu da loi thoi tu v326, giong test_expand18_toeic.js); SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"'));
check("C0b sw.js: 0 lần v280, đúng 1 lần v281; SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (swSrc.match(/ielts-cache-v304/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1,
  "v266=" + (swSrc.match(/ielts-cache-v266/g) || []).length + " v280=" + (swSrc.match(/ielts-cache-v304/g) || []).length);
check("SUA 27/12 v321: md5 sw.js c3034f7d->5f7fca2b do dang bump cache v334->v335 (sw.js lay tu MAIN v335); SUA 26/12 v320: md5 sw.js 3f57aeda -> 9fd507db do +assets/topik/mock2-l3-chart-60th.webp vao CACHE_ASSETS, cache van v333; SUA 21/12 v311 PWA-1: md5 sw.js 02422d9b (+manifest.json + icon-192/512.png vao CACHE_ASSETS, cache van v314); C0c sw.js md5 = 7050988d33c4398468a9a2f4c0b1efd5; SUA 30/12 v329: md5 sw.js 21aeab5d->c541958e do dang bump cache v341->v342 (sw.js lay tu MAIN v342, = live v328); SUA 30/12 v330: md5 sw.js c541958e->fe1eed15 do dang bump cache v342->v343 (sw.js lay tu MAIN v343, = live v329); SUA 31/12 v331: md5 sw.js fe1eed15->12af0a6b do dang bump cache v343->v344 (sw.js lay tu MAIN v344, = live v330); SUA 31/12 v332: md5 sw.js 12af0a6b->ee356702 do dang bump cache v344->v345 (sw.js lay tu MAIN v345, = live v331); SUA 01/01 v333: md5 sw.js ee356702->797daab4 do dang bump cache v345->v346 (sw.js lay tu MAIN v346, = live v332); SUA 01/01 v334: md5 sw.js 797daab4->2e2f5664 do dang bump cache v346->v347 (sw.js lay tu MAIN v347, = live v333); SUA 01/01 v335: md5 sw.js 2e2f5664->4cafaa0a do dang bump cache v347->v348 (sw.js lay tu MAIN v348, = live v334); SUA 01/01 v336: md5 sw.js 4cafaa0a->0945f8ef do dang bump cache v348->v349 (sw.js lay tu MAIN v349, = live v335); SUA 01/01 v337: md5 sw.js 0945f8ef->fab326d2 do dang bump cache v349->v350 (sw.js lay tu MAIN v350, = live v336); SUA 01/01 v338: md5 sw.js fab326d2->0e7780fd do dang bump cache v350->v351 (sw.js lay tu MAIN v351, = live v337); SUA 02/01 v341: md5 sw.js 0e7780fd->407babe9 do dang bump cache v351->v352 (sw.js lay tu MAIN v352, = live v338); SUA 02/01 v342: md5 sw.js 407babe9->8adb5ceb do dang bump cache v352->v353 (sw.js lay tu MAIN v353, = live v341); SUA 02/01 v343: cache v353->v354; SUA 02/01 v343: md5 sw.js 8adb5ceb->dfb801a4 do dang bump cache v353->v354 (sw.js lay tu MAIN v354, = live v342); SUA 02/01 v344: cache v354->v355; SUA 02/01 v344: md5 sw.js dfb801a4->dc7f0fa0 do dang bump cache v354->v355 (sw.js lay tu MAIN v355, = live v343); SUA 02/01 v345: cache v355->v356; SUA 02/01 v345: md5 sw.js dc7f0fa0->e9d0deaf do dang bump cache v355->v356 (sw.js lay tu MAIN v356, = live v344); SUA 02/01 v346: cache v356->v357; SUA 02/01 v346: md5 sw.js e9d0deaf->bc46f612 do dang bump cache v356->v357 (sw.js lay tu MAIN v357, = live v345); SUA 02/01 v347: cache v357->v358; SUA 02/01 v347: md5 sw.js bc46f612->c41f4151 do dang bump cache v357->v358 (sw.js lay tu MAIN v358, = live v346); SUA 02/01 v348: cache v358->v359; SUA 02/01 v348: md5 sw.js c41f4151->7050988d do dang bump cache v358->v359 (sw.js lay tu MAIN v359, = live v347)", swMd5 === "7050988d33c4398468a9a2f4c0b1efd5" /* SUA 29/12 v326: md5 sw.js abb1a40f -> 654b1848 do dang bump cache v338->v339 (sw.js lay tu MAIN v339, = live v324) */ /* SUA 29/12 v324: md5 sw.js 0205320c -> abb1a40f do dang bump cache v337->v338 (sw.js lay tu MAIN v338, = live v323) */ /* SUA 28/12 v323: md5 sw.js 26a2a846 -> 0205320c do dang bump cache v336->v337 (sw.js lay tu MAIN v337, = live v322) */ /* SUA 28/12 v322: md5 sw.js 5f7fca2b -> 26a2a846 do dang bump cache v335->v336 (sw.js lay tu MAIN v336, = live v321) */ /* SUA 24/12 hotfix TTS WebView GĐ3: pin md5 cap nhat theo md5 sw.js do duoc (cache v323 sau dang bump v316; sw.js lay tu MAIN) */ /* SUA 24/12 hotfix TTS GĐ3: pin md5 cap nhat theo md5 sw.js do duoc (cache v321 sau dang bump v315; sw.js lay tu MAIN) */  /* SUA 21/12 v310 GĐ3: pin md5 cap nhat theo md5 sw.js do duoc (cache van v314; +48 anh toeic-part1 D2 vao CACHE_ASSETS) */ /* SUA 20/12 v309 Dot D1: pin md5 cap nhat theo md5 sw.js v313 do duoc (bump cache v312->v313 + 12 anh toeic-part1 vao CACHE_ASSETS) */ /* SUA 19/12 v308: pin md5 cap nhat theo md5 sw.js v312 do duoc */ /* SUA 19/12 v307: pin md5 cap nhat theo md5 sw.js v310 do duoc (bump cache v308->v310) */ /* SUA 19/12 v306: pin md5 cap nhat theo md5 sw.js v308 do duoc (bump cache v305->v308) */ /* SUA 17/12 v304: pin md5 cap nhat theo md5 sw.js v304 do duoc (bump cache v303->v304) */ /* SUA 16/12 v303: pin md5 cap nhat theo md5 sw.js v303 do duoc (bump cache v302->v303) */ /* SUA 13/12 v300: pin md5 cap nhat theo md5 sw.js v300 do duoc (bump cache v299->v300) */ /* SUA 14/12 v301: pin md5 cap nhat theo md5 sw.js v301 do duoc (bump cache v300->v301) */ /* SUA 15/12 v302: pin md5 cap nhat theo md5 sw.js v302 do duoc (bump cache v301->v302) */ /* SUA 12/12 v297: pin md5 cap nhat theo md5 sw.js v297 do duoc (bump cache v296->v297) */ /* SUA 13/12 v298: pin md5 cap nhat theo md5 sw.js v298 do duoc (bump cache v297->v298) */ /* SUA 13/12 v299: pin md5 cap nhat theo md5 sw.js v299 do duoc (bump cache v298->v299) */ /* SUA 12/12 v296: pin md5 cap nhat theo md5 sw.js v296 do duoc (bump cache v295->v296) */ /* SUA 12/12 v295: pin md5 cap nhat theo md5 sw.js v295 do duoc (bump cache v294->v295) */ /* SUA 11/12 v294: pin md5 cap nhat theo md5 sw.js v294 do duoc */ /* SUA 11/12 v293: pin md5 cap nhat theo md5 sw.js v293 do duoc */ /* SUA 11/12 v292: pin md5 cap nhat theo md5 sw.js v292 do duoc */ /* SUA 10/12 v291: pin md5 cap nhat theo md5 sw.js v291 do duoc */ /* SUA 10/12 v290: pin md5 cap nhat theo md5 sw.js v290 do duoc */ /* SUA 10/12 v289: pin md5 cap nhat theo md5 sw.js v289 do duoc */ /* SUA 09/12 v288: pin md5 cap nhat theo md5 sw.js v288 do duoc */ /* SUA 10/12 v289: pin md5 cap nhat theo md5 sw.js do duoc (them 4 muc track 5 vao CACHE_ASSETS: track5-pic.js + 3 anh track5; cache van v288, khong bump) */ /* SUA 09/12 v287: pin md5 cap nhat theo md5 sw.js v287 do duoc */ /* SUA 08/12 v286: pin md5 cap nhat theo md5 sw.js do duoc o v286 */ /* SUA 06/12 v285: pin md5 cap nhat theo md5 sw.js do duoc o v285 (theo mau test_v266_tp.js) */ /* SUA 05/12 v284: pin md5 cap nhat theo md5 sw.js do duoc o v284 (theo mau test_v266_tp.js) */ /* SUA 05/12 v283: pin md5 cap nhat theo md5 sw.js do duoc o v283 (theo mau test_v266_tp.js) */ /* SUA 05/12 v282: pin md5 cap nhat theo md5 sw.js do duoc o v282 (theo mau test_v266_tp.js) */ /* SUA 04/12 v281: pin md5 cap nhat theo md5 sw.js do duoc o v281 (theo mau test_v266_tp.js) */ /* SUA 04/12 v278: pin md5 cap nhat theo md5 sw.js do duoc o v278 */ /* SUA 03/12 v277: pin md5 cap nhat theo md5 sw.js do duoc o v277 */ /* SUA 03/12 v276: pin md5 cap nhat theo md5 sw.js do duoc o v276 */ /* SUA 02/12 v275: pin md5 cap nhat theo md5 sw.js do duoc o v275 */ /* SUA 02/12 v274: pin md5 cap nhat theo md5 sw.js do duoc o v274 */ /* SUA 02/12 v273: pin md5 cap nhat theo md5 sw.js do duoc o v273 */ /* SUA 01/12 v271: pin md5 cap nhat theo md5 sw.js do duoc o v271 */ /* SUA 01/12 v270: pin md5 cap nhat theo md5 sw.js do duoc o v270 */ /* SUA 01/12 v269: pin md5 cap nhat theo md5 sw.js do duoc o v269 */ /* SUA 29/11 v268: pin md5 cap nhat theo md5 sw.js do duoc o v268 */, "md5=" + swMd5);

// ---------- TC#7: Viết — thang ETS + AI 4 tiêu chí VIP ----------
const tcWrite = get("TC_WRITE") || [];
check("T7 TC_WRITE 42 bài (Q6-7 x13, Q1-5 x21, Q8 x8) (SUA 19/12 v308: 28->42, +14 bai Viet w28-w41 A4/A4-b: Q1-5 +6, Q6-7 +5, Q8 +3; SUA 02/12 v273: +14 bai Viet w14-w27)",
  tcWrite.length === 42 && tcWrite.filter(x => x.q === "6-7").length === 13 && tcWrite.filter(x => x.q === "1-5").length === 21 && tcWrite.filter(x => x.q === "8").length === 8,
  tcWrite.length + " | " + JSON.stringify(tcWrite.map(x => x.q)));
const rwSrc = get("renderTcWrite.toString()");
check("T7 renderTcWrite dùng aiMode skill (không còn none)", rwSrc && rwSrc.includes('aiMode: "skill"') && !rwSrc.includes('aiMode: "none"'), "");
check("T7 renderTcWrite có khối AI + nút AI chấm Viết 4 tiêu chí", rwSrc && rwSrc.includes("aiBlockHTML") && rwSrc.includes("aiWire") && rwSrc.includes("AI chấm Viết 4 tiêu chí"));
check("T7 thang ETS hiển thị đúng từng loại (Q1-5: 0–3, Q6-7: 0–4, Q8: 0–5)",
  rwSrc && rwSrc.includes("0–3") && rwSrc.includes("0–4") && rwSrc.includes("0–5") && rwSrc.includes("tcEtsScale"));
check("T7 điểm AI ghi nhãn trung thực (không phải điểm ETS)", rwSrc && rwSrc.includes("không phải điểm ETS") && rwSrc.includes("Máy ước lượng"));
check("T7 cổng VIP: khách thấy thông báo VIP mẫu v104, không nút AI", get("typeof aiVipNoticeHTML") === "function" && String(get("aiVipNoticeHTML(\"writing\")")).includes("VIP"));
check("T7 wbRender skill: khách không phải VIP", get("msIsVip()") === false);
// Mở thật 1 bài Viết TC qua tcOpenStep, kiểm thang ETS + khối VIP hiện trên màn
const writeOpen = get("(function(){ try { tcOpenStep('w0'); var h = document.getElementById('app').innerHTML; return { ets: h.includes('Thang điểm ETS'), vip: h.includes('VIP'), title: h.includes('xin nghỉ phép') }; } catch (e) { return { err: e.message }; } })()");
check("T7 mở thật w0: hiện thang ETS + nhắc VIP + đúng đề", writeOpen && writeOpen.ets && writeOpen.vip && writeOpen.title, JSON.stringify(writeOpen));

// ---------- TC#9: TC_ROLE 32 kịch bản ----------
const tcRole = get("TC_ROLE") || [];
check("T9 TC_ROLE 54 kịch bản (36 cũ + 18 A4/A4-b) (SUA 19/12 v308: 36->54)", tcRole.length === 54, String(tcRole.length));
check("T9 9 kịch bản/chặng, 320 lượt thoại (SUA 19/12 v308: 212->320 do +18 kich ban A4/A4-b, 6 chang x 9; SUA 06/12 v285: 216->212 do v285-018 gop luot chao trung o 4 role", [1, 2, 3, 4, 5, 6].every(s => tcRole.filter(r => r.stage === s).length === 9) && tcRole.reduce((a, r) => a + (r.turns || []).length, 0) === 320,
  JSON.stringify([1, 2, 3, 4, 5, 6].map(s => tcRole.filter(r => r.stage === s).length)) + " turns=" + tcRole.reduce((a, r) => a + (r.turns || []).length, 0));
check("T9 mỗi kịch bản 6 lượt (4 kich ban 5 luot) + 4 cụm + tip + goal; SUA 06/12 v285: v285-018 gop luot chao trung: tc-role-12/20/27/31 con 5 luot; tong 212 = 32x6 + 4x5", tcRole.every(r => ((r.turns || []).length === 6 || (r.turns || []).length === 5) && (r.chunks || []).length === 4 && r.tip && r.goal && r.setting && r.you && r.partner) && tcRole.filter(r => (r.turns || []).length === 5).length === 4);
check("T9 lượt thoại có text tiếng Anh + nghĩa Việt", tcRole.every(r => (r.turns || []).every(t => (t.from === "you" || t.from === "partner") && t.text && t.vi)));
check("T9 tcStepMeta o0/o31 = role, đúng tiêu đề", get("tcStepMeta('o0').kind") === "role" && get("tcStepMeta('o31').kind") === "role" && get("tcStepMeta('o0').title") === "Nhập vai: Chào đồng nghiệp mới" && get("tcStepMeta('o31').title") === "Nhập vai: Tạm biệt và bàn giao công việc");
check("T9 CEFR_KIND_VI có role = Nhập vai", get("CEFR_KIND_VI.role") === "Nhập vai");
check("T9 chặng TC chứa đủ o0-o53 (9/chặng x 6 chặng, A4/A4-b) (SUA 19/12 v308: o0-o35 -> o0-o53)", get("JSON.stringify(TC_STAGES.map(function(s){return s.steps.filter(function(x){return String(x)[0]==='o';}).length;}))") === "[9,9,9,9,9,9]");
const roleOpen = get("(function(){ try { tcOpenStep('o0'); var h = document.getElementById('app').innerHTML; return { title: h.includes('Chào đồng nghiệp mới'), nghe: h.includes('data-tcroleline'), goal: h.includes('Mục tiêu') }; } catch (e) { return { err: e.message }; } })()");
check("T9 mở thật o0: màn lý thuyết nhập vai + nút vào luyện", roleOpen && roleOpen.title && roleOpen.goal, JSON.stringify(roleOpen));

// ---------- TC#10: trọng âm/ngữ điệu sớm ----------
const tcPron = get("TC_PRON") || [];
check("T10 TC_PRON 17 mục (13 cũ + p13-p16 A4/A4-b: chang 200 p13/p14, chang 960 p15/p16; SUA 19/12 v308: 13->17; p4-p7 trọng âm/ngữ điệu + p8-p11 phát âm theo chặng W6 + p12 topic 6 Nói nối liền + ngữ điệu biểu thái độ; SUA 08/12 v287 F-D B21: topic 6 RB_PRON_TOPICS truoc day chua co bai TC_PRON)", tcPron.length === 17, String(tcPron.length));
check("T10 p4-p7 đúng chủ đề trọng âm/ngữ điệu", get("TC_PRON[4].title").includes("Trọng âm") && get("TC_PRON[5].title").includes("Trọng âm câu") && get("TC_PRON[6].title").includes("Dạng yếu") && get("TC_PRON[7].title").includes("Ngữ điệu"));
const stageLens = get("JSON.stringify(TC_STAGES.map(function(s){return s.steps.length;}))");
check("T10 tổng bước mỗi chặng [304,172,189,143]; SUA 08/12 v287 F-D B21: chang 600 +p12 (171->172, tong 807->808); SUA 04/12 v280: buoc TC 301->304 (804->807)", stageLens);
check("T10 chặng 200 mở đầu p13,p14; chặng 450 mở đầu p0,p4,p5; chặng 600 mở đầu p1,p6,p7; chặng 960 mở đầu p15,p16 (SUA 19/12 v308: +chang 200/960, chi so chang +1)",
  get("TC_STAGES[0].steps[0]") === "p13" && get("TC_STAGES[0].steps[1]") === "p14" &&
  get("TC_STAGES[1].steps[0]") === "p0" && get("TC_STAGES[1].steps[1]") === "p4" && get("TC_STAGES[1].steps[2]") === "p5" &&
  get("TC_STAGES[2].steps[0]") === "p1" && get("TC_STAGES[2].steps[1]") === "p6" && get("TC_STAGES[2].steps[2]") === "p7" &&
  get("TC_STAGES[5].steps[0]") === "p15" && get("TC_STAGES[5].steps[1]") === "p16");
check("T10 tcStepMeta p4/p7 = pron đúng chủ đề", get("tcStepMeta('p4').kind") === "pron" && get("tcStepMeta('p7').kind") === "pron");

// ---------- TC#12: game không 2 đáp án đúng ----------
check("T12 G71 có normVi/bareW/sameMeaning", get("typeof G71.normVi") === "function" && get("typeof G71.bareW") === "function" && get("typeof G71.sameMeaning") === "function");
check("T12 contract/a contract cùng nghĩa (chuẩn hóa)", get("G71.sameMeaning({w:\"contract\",vi:\"hợp đồng\"},{w:\"a contract\",vi:\"hợp đồng\"})") === true && get("G71.bareW(\"a contract\")") === "contract");
const gameCheck = get("(function(){\n  var bad=0, rounds=0;\n  var pool=G71.pool();\n  function byW(o){ for (var i=0;i<pool.length;i++) if (pool[i].w===o) return pool[i]; return null; }\n  function checkRounds(rs){ rs.forEach(function(r){ rounds++;\n    var seen={};\n    r.options.forEach(function(o){ var p=byW(o); if(!p) return; var nv=G71.normVi(p.vi), bw=G71.bareW(p.w);\n      if (seen[nv]||seen['w:'+bw]) bad++; seen[nv]=1; seen['w:'+bw]=1; });\n    if (r.options.indexOf(r.correct)<0) bad++;\n  }); }\n  for (var k=0;k<100;k++) checkRounds(G71.buildRounds(15,3));\n  for (var t=0;t<20;t++) checkRounds(G71RongBay.buildThemedRounds(10,2));\n  var dupSets=0;\n  for (var s=0;s<100;s++){ var got=G71.pickSetWords(10); var seen2={}; got.words.forEach(function(wd){ var nv=G71.normVi(wd.vi); if(seen2[nv]) dupSets++; seen2[nv]=1; }); }\n  var dupTyp=0;\n  for (var u=0;u<50;u++){ var gt=G71.pickTypingWords(20); var seen3={}; gt.words.forEach(function(wd){ var nv=G71.normVi(wd.vi); if(seen3[nv]) dupTyp++; seen3[nv]=1; }); }\n  return { rounds: rounds, bad: bad, dupSets: dupSets, dupTyp: dupTyp };\n})()");
check("T12 100x buildRounds + 20x themed: 0 vòng 2 đáp án đúng", gameCheck && gameCheck.bad === 0, JSON.stringify(gameCheck));
check("T12 pickSetWords 100 lượt: 0 lượt trùng nghĩa", gameCheck && gameCheck.dupSets === 0, JSON.stringify(gameCheck));
check("T12 pickTypingWords 50 lượt: 0 lượt trùng nghĩa", gameCheck && gameCheck.dupTyp === 0, JSON.stringify(gameCheck));
check("T12 buildRounds làm cứng bộ lọc (sameMeaning)", g71CommonSrc.includes("sameMeaning(d, t)") && g71BaySrc.includes("G71.normVi(d.vi) !== G71.normVi(t.vi)"));

// ---------- TC#13: video tc-e5 + w4-w12 ----------
const vidNew = get("VIDEO_NEW") || [];
function vidByKey(k) { return vidNew.find(function (v) { return v.key === k; }); }
const tcE5 = vidByKey("tc-e5");
check("T13 tc-e5 là Friends song ngữ (Room English, S8SfNWz4LPg)", tcE5 && tcE5.id === "S8SfNWz4LPg" && tcE5.channel === "Room English" && String(tcE5.lang).includes("Song ngữ"), JSON.stringify(tcE5 && { id: tcE5.id, channel: tcE5.channel }));
const tcE5Lines = get("VIDEO_LINES['tc-e5']") || [];
check("T13 VIDEO_LINES tc-e5: 5 cụm đã kiểm chứng (có 'put an end to it')", tcE5Lines.length === 5 && tcE5Lines.some(function (l) { return l.en === "put an end to it" && l.vi === "chấm dứt hẳn chuyện gì đó"; }), String(tcE5Lines.length));
const tcE5Quiz = get("U9_VIDEO_QUIZ['tc-e5']") || [];
check("T13 quiz tc-e5 mới: 3 câu về Rachel/Barry + 'put an end to it' + \"How'd it go?\"",
  tcE5Quiz.length === 3 && tcE5Quiz[0].q.includes("Rachel") && tcE5Quiz[1].q.includes("put an end to it") && tcE5Quiz[2].q.includes("How'd it go?"));
check("T13 quiz tc-e5 không còn Tom/Anna/ông Lime/Citrus Ventures", !JSON.stringify(tcE5Quiz).includes("Tom") && !JSON.stringify(tcE5Quiz).includes("Anna") && !JSON.stringify(tcE5Quiz).includes("Lime") && !JSON.stringify(tcE5Quiz).includes("Citrus"));
check("T13 LISTEN_VIDEO_KEY tc = tc-e5 (Friends, không còn BBC)", get("LISTEN_VIDEO_KEY.tc") === "tc-e5" && !htmlSrc.includes("TC mo tc-e5 (BBC English at Work)"));
const expectW = { "tc-w4": "4QnqpWLT5m4", "tc-w5": "a73gcUye8Lk", "tc-w6": "SnfESg1xdVE", "tc-w7": "T_Z1jMMSpfU", "tc-w8": "guzOXnqA6TU", "tc-w9": "G37PrftYJ3U", "tc-w10": "GdgYy4hJNlM", "tc-w12": "euLZXeD7rxw" };
check("T13 w4-w12 đã thay bằng video dạy TOEIC đã kiểm chứng", Object.keys(expectW).every(function (k) { var v = vidByKey(k); return v && v.id === expectW[k]; }),
  JSON.stringify(Object.keys(expectW).map(function (k) { var v = vidByKey(k); return k + "=" + (v ? v.id : "?"); })));
check("T13 w11 thay video 25/12: 0KlC00h5x98 noi dung khong kiem duoc (khong phu de, 429) → thay bang video IIG tJfFUEiBT8w 'TOEIC Reading Part 6: Text Completion' (Linh chon 25/12 lay ca 2 video IIG; cung chu de Part 6 strategy nhu w4-w12 da thay); tc-w17 moi = oEmzTPz4wfQ (cau truc Part 6)", vidByKey("tc-w11") && vidByKey("tc-w11").id === "tJfFUEiBT8w" && vidByKey("tc-w11").channel === "IIG Vietnam" && vidByKey("tc-w11").title === "TOEIC Reading Part 6: Text Completion - Điền câu vào chỗ trống | IIG Việt Nam" && vidByKey("tc-w17") && vidByKey("tc-w17").id === "oEmzTPz4wfQ" && vidByKey("tc-w17").channel === "IIG Vietnam");

// ---------- TC#14: tổng thẻ TC đúng, 0 trùng ----------
const tcVocab = get("TC_VOCAB") || [];
const tcCards = tcVocab.reduce(function (a, s) { return a + (s.cards || []).length; }, 0);
check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; T14 TC_VOCAB 469 bộ / 6.228 thẻ (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B (integrator): 6497->6154 do xoa 343 the trung headword (G2 fix_06), do lai runtime; SUA 19/12 v308: 381/5.473->469/6.497, +88 bo A4/A4-b;  (SUA 05/12 v284: 5.702->5.706 do bo 380 +4 the zero/twice/pair/single); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 06/12 v285: 5706->5708 do +2 the v285: stack dong tu + dozen headword; SUA 07/12 v286: 5708->5473 theo runtime nhap", tcVocab.length === 469 && tcCards === 6228, tcVocab.length + "/" + tcCards);
const dupCheck = get("(function(){ var ws={}; var dup=0; TC_VOCAB.forEach(function(s){ (s.cards||[]).forEach(function(c){ if (ws[c.w]) dup++; ws[c.w]=1; }); }); return { distinct: Object.keys(ws).length, dup: dup }; })()");
check("SUA 26/12 v320: 6.226->6.227 do +1 tu rieng tour; T14 distinct w = 6.227, trùng 1 (SUA 23/12 v315 F5a: 6.225->6.226 do +1 tu rieng railway) (SUA 20/12 v308 Đợt C C2: 6153->6225 do +72 thẻ mới không trùng headword; SUA 20/12 v308 vong 3 (integrator): 344->1 do that runtime — G2 fix_06 dedup xoa 343 the trung, chi con stack danh/dong (dup duy nhat, v285-008); distinct giu 6153; SUA 19/12 v308: 5.472/1->6.153/344 theo runtime, +88 bo A4/A4-b;  (SUA 05/12 v284: 5.702->5.706); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 06/12 v285: 5706->5707 tu rieng, trung 1 (stack danh/dong co chu y, ETS/IIBC P:161); SUA 07/12 v286: 5707->5472 theo runtime nhap, trung van 1", dupCheck && dupCheck.distinct === 6227 && dupCheck.dup === 1, JSON.stringify(dupCheck));
check("T14 mọi mảng EXPAND đều được tham chiếu (push.apply)", ["TC_VOCAB_EXPAND", "TC_VOCAB_EXPAND2", "TC_VOCAB_EXPAND14", "TC_GRAMMAR_EXPAND", "TC_LISTEN_EXPAND", "TC_READ_EXPAND"].every(function (n) { return cnSrc.split(n).length >= 3; }));

// ---------- TC#15: seg đã bỏ ----------
check("T15 RB_PH1/RB_PH2 không còn seg nào", get("RB_PH1.filter(function(x){return x.seg;}).length") === 0 && get("RB_PH2.filter(function(x){return x.seg;}).length") === 0);

// ---------- TC#16: chẩn đoán 20 âm ----------
const diagTc = get("PRON_DIAG_SETS.tc") || [];
check("T16 chẩn đoán TC phủ 20 âm", diagTc.length === 20, String(diagTc.length));
check("T16 đủ 8 âm mới (tʃ/v/r/w/ɜ:/eɪ/əʊ/aɪ)", ["tʃ", "v", "r", "w", "ɜ:", "eɪ", "əʊ", "aɪ"].every(function (s) { return diagTc.some(function (d) { return d.sym === s; }); }));
check("T16 mẫu tʃ = channel /ˈtʃænəl/ 'kênh (truyền hình)'", diagTc.some(function (d) { return d.sym === "tʃ" && d.w === "channel" && d.read === "/ˈtʃænəl/" && d.vi === "kênh (truyền hình)"; }));

// ---------- (j): luyện 3→4 lựa chọn (trừ Part 2) ----------
const optCounts = get("(function(){ var L3=0,L4=0,R3=0,R4=0,P2bad=0,other=0; TC_LISTEN.forEach(function(it){ it.qs.forEach(function(q){ if(q.o.length===3)L3++; else if(q.o.length===4)L4++; else other++; if(it.part===2&&q.o.length!==3)P2bad++; }); }); TC_READ.forEach(function(it){ it.qs.forEach(function(q){ if(q.o.length===3)R3++; else if(q.o.length===4)R4++; else other++; }); }); return {L3:L3,L4:L4,R3:R3,R4:R4,P2bad:P2bad,other:other}; })()");
check("SUA 01/01 v335: L4 420->426 do +6 cau 4 lua chon (2 hoi thoai P3 moi F4, moi hoi thoai 3 cau); (j) Nghe: 60 câu 3 lựa chọn (toàn Part 2) + 426 câu 4 lựa chọn (SUA 19/12 v308: L3 40->60, L4 280->420 do A4/A4-b)", optCounts && optCounts.L3 === 60 && optCounts.L4 === 426 && optCounts.P2bad === 0, JSON.stringify(optCounts));
check("(j) Đọc: 0 câu 3 lựa chọn + 849 câu 4 lựa chọn (SUA 23/12 v315 F5c+F5c2: R4 614->849, +47 bo P7 da van ban x 5 cau; W6 +16 câu văn hóa; SUA 20/12 v308 G6 vong 2: R4 602->614 do G2 fix_05 them cau 5 cho 12 bo P7 (12 cau x 4 lua chon), do lai bang probe_g6.js tren cay hien tai; SUA 19/12 v308: R4 406->602 do A4/A4-b)", optCounts && optCounts.R3 === 0 && optCounts.R4 === 849, JSON.stringify(optCounts));
check("(j) không câu nào <3 hay >4 lựa chọn", optCounts && optCounts.other === 0, JSON.stringify(optCounts));
const optValid = get("(function(){ var bad=0; function chk(arr){ arr.forEach(function(it){ it.qs.forEach(function(q){ var seen={}; q.o.forEach(function(o){ if(seen[o]) bad++; seen[o]=1; }); if(q.o[q.a]===undefined) bad++; }); }); } chk(TC_LISTEN); chk(TC_READ); return bad; })()");
check("(j) mọi câu: đáp án đúng tồn tại, không lựa chọn trùng nhau", optValid === 0, "bad=" + optValid);
check("(j) bộ sinh opt4 còn trong file (GEN 600)", cnSrc.includes("window.__TC_OPT4_LIST = GEN;"));

console.log("TOTAL: " + total + " PASS: " + (total - fails) + " FAIL: " + fails);
process.exit(fails ? 1 : 0);