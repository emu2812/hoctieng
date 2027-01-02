/* Probe v149 S12: bo loc "Vao nhanh theo loai" (#pfSkill) o tab Luyen tap chi
   hien loai co bai that theo track — dem tu pfBuildItems(exam).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v149_filter_chips.js
   Duong nguoi dung that: khach -> chon track -> tab Luyen tap -> bo loc
   "Vao nhanh theo loai" (#pfSkill) -> chon tung loai -> bam Tim bai (#pfGo).
   Ky vong (SUA v291 S2-A11): EN du 13 loai nhu cu; ZH/TC du 11 loai (them
   Nghe chep + Shadowing, moi loai 1 bai that qua video phu de); TP du 11 loai
   (them Phat am 5 buoc Hangul + Nghe chep/Shadowing 74 bai Nghe that moi loai).
   Loai 0 bai (Truyen ngan ZH/TC/TP; Podcast TC/TP; Gõ câu ZH/TC/TP) khong hien. (SUA v152 S15: TC them 8 bai Viet w0-w7.) Bam loai nao cung ra dung so bai that,
   khong trong, khong lan loai. Khong day live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
const d = w.document;
const app = d.querySelector("#app");
function q(s) { return d.querySelector(s); }
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function switchTrack(t) { const b = d.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }
function clickTab(tab) { const b = d.querySelector('[data-tab="' + tab + '"]'); if (!b) return false; b.click(); return true; }
function pfOptions() { const sel = q("#pfSkill"); return sel ? Array.prototype.map.call(sel.options, function (o) { return o.value; }) : null; }
function pfCount(exam, skill) { return ev("pfBuildItems('" + exam + "').filter(function(it){return it.skill==='" + skill + "';}).length"); }

const EXPECT = {
  en: { exam: "IELTS", opts: ["Từ vựng", "Ngữ pháp", "Đọc", "Nghe", "Nói", "Viết", "Viết câu", "Gõ câu", "Nghe chép", "Shadowing", "Drill", "Truyện ngắn", "Podcast"],
    counts: { "Từ vựng": 575, /* SUA 19/12 v308: 423->574 do Đợt A +151 bộ từ lõi EN; SUA 15/12 v303 L-08: 422 -> 423 do +1 bo phu 422; SUA 03/12 v276: 377 -> 421 (+44 bo EN C2 moi); SUA 20/11 v225: 329 -> 377 (+48 bo EN C2 moi); SUA 17/11 v213: 323 -> 329 (+6 bo Band 0 moi) */ "Ngữ pháp": 164, /* SUA 20/11 v225: 152 -> 164 (EN grammar 149 -> 161, +3 muc dem cua pfBuildItems); SUA 17/11 v213: 151 -> 152 (EN grammar 148 -> 149, +3 muc dem cua pfBuildItems); SUA 16/11 v203: 137 -> 151 (+14 muc EN trang trong/than mat); SUA 15/11 v193: 114 -> 137 (+23 tram ngu phap EN) */ "Đọc": 205, /* SUA 19/12 v308: 195->205 do +10 bài Đọc C2; SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), 192->195; SUA 06/12 v285: 188->192 do +4 bai Doc van hoa v285-012; SUA 05/12 v284: 187->188 do +1 bai Doc moi; SUA 28/11 v266 W1: +13 bai Doc moi; SUA 29/11 v266 W6: +4 bai Doc van hoa, 170->187 */ "Nghe": 440, /* SUA 19/12 v308: 420->440 do +10 Nghe ngắn +10 Nghe dài C2; SUA 05/12 v284: 412->420 do +8 bai Nghe dai LP; SUA 05/12 v282: 402->412 do +10 bo Nghe dai §6.8; SUA 28/11 v265: 386 -> 392 (+6 bo labelling); SUA 28/11 v266 W1: +8 muc Nghe dai, 392->400; SUA 29/11 v268: +2 bo Nghe V5, 400->402 */ "Nói": 269, /* SUA 19/12 v308: 259->269 do +10 bài Nói C2; SUA 06/12 v285: 251->259 do +4 bai Noi + 4 role van hoa v285-012; SUA 05/12 v284: 249->251 do +2 bai Noi moi; SUA 28/11 v266 W1: +4 bai Noi moi; SUA 29/11 v266 W6: +4 bai Noi van hoa, 241->249 */ "Viết": 263, /* SUA 19/12 v308: 253->263 do +10 bài Viết C2; SUA 06/12 v285: 252->253 do +1 bai Viet moi v285-014; SUA 05/12 v284: 244->252 do +8 drill Viet moi v284-10; SUA 04/12 v279: 240->244 do +4 thu Task 1 GT (write 154->158); SUA 28/11 v266 W1: +8 bai Viet moi write:146-153, 232->240 */ "Viết câu": 1, "Gõ câu": 3, "Nghe chép": 174, /* SUA 19/12 v308: 164->174 do +10 bộ Nghe dài C2; SUA 05/12 v284: 156->164 do +8 bai Nghe dai LP; SUA 05/12 v282: 146->156 do +10 bo Nghe dai §6.8; SUA 28/11 v265: 130 -> 136 (+6 bo labelling); SUA 28/11 v266 W1: +8 muc Nghe chep, 136->144; SUA 29/11 v268: +2 bo Nghe chep V5, 144->146 */ "Shadowing": 440, /* SUA 19/12 v308: 420->440 do +10 Nghe ngắn +10 Nghe dài C2; SUA 05/12 v284: 412->420 do +8 bai Nghe dai LP; SUA 05/12 v282: 402->412 do +10 bo Nghe dai §6.8; SUA 28/11 v265: 386 -> 392 (+6 bo labelling); SUA 28/11 v266 W1: +8 muc Shadowing, 392->400; SUA 29/11 v268: +2 bo Shadowing V5, 400->402 */ "Drill": 1, "Truyện ngắn": 175, /* SUA 19/12 v308: 167->175 do +8 truyện C2; SUA 28/11 v266 W1: 169->167 (2 bai Doc cu mat dieu kien storyEligible: <5 cau hoi hoac storySentences; W6 chi them, khong bot) */ "Podcast": 178 /* SUA 19/12 v308: 168->178 do +10 podcast C2; SUA 06/12 v285: 164->168 do +4 muc Podcast van hoa v285-012; SUA 05/12 v284: 163->164 do +1 muc Podcast moi; SUA 28/11 v266 W1: +4 muc Podcast, 159->163 */ } }, /* SUA v154 S17: EN Doc +1 muc tron 60/20/20 */ /* SUA v157 S19 phan 2/3: them skill Drill (1 muc) */ /* SUA v158 S19 phan 3/3: them skill Viết câu (1 muc) */
  zh: { exam: "HSK", opts: ["Từ vựng", "Ngữ pháp", "Đọc", "Nghe", "Nói", "Phát âm", "Viết", "Viết câu", "Nghe chép", "Shadowing", "Drill"], /* SUA v291 S2-A11: +Nghe chép/Shadowing (1 bai that moi loai qua video phu de zh-e10) */ counts: { "Từ vựng": 562, /* SUA 29/12 v327: 442->562 do +120 bo HSK7 */ /* SUA 21/11 v230: 474 -> 442 (ZH vocab 473 -> 441 bo do gop 32 bo, +1 muc dem cua pfBuildItems); SUA 21/11 v227: 468 -> 474 (ZH vocab 467 -> 473 bo, +6 bo da am); SUA 17/11 v213: 272 -> 282 (ZH vocab 271 -> 281 bo, +1 muc dem cua pfBuildItems); SUA v214: 282 -> 290 (ZH vocab 281 -> 289 bo); SUA 18/11 v219: 290 -> 304 (ZH vocab 289 -> 303 bo, +14 bo HSK1); SUA 19/11 v220: 304 -> 331 (ZH vocab 303 -> 330 bo, +27 bo HSK2); SUA 19/11 v221: 331 -> 365 (ZH vocab 330 -> 364 bo, +34 bo HSK3); SUA 19/11 v222: 365 -> 402 (ZH vocab 364 -> 401 bo, +37 bo HSK4); SUA 19/11 v223: 402 -> 445 (ZH vocab 401 -> 444 bo, +43 bo HSK5); SUA 19/11 v224: 445 -> 468 (ZH vocab 444 -> 467 bo, +23 bo HSK6) */ "Ngữ pháp": 543, /* SUA 29/12 v327: 428->543 do +115 muc HSK 3.0 */ /* SUA 29/11 v266 TRIAGE-B: ZH ngu phap 428 tram hien that (truoc day 0 bai nen an) */ "Đọc": 162, /* SUA 30/12 v328: 104->162 do +58 bai Doc chang 7 HSK 7-9 (ZH_READING 103->161, +1 muc tron) */ /* SUA 21/12 v311 run13-fix: 98->104 (+6 bai Doc L-08 chang 1, GĐ2; +1 muc tron 60/20/20 giu nguyen — pfBuildItems dem 104 = ZH_READING 103 + 1 tron, do that runtime 21/12); SUA 05/12 v283: 90 -> 98 (+7 bai Doc V13 id v283- + 1 bai Doc van hoa s4-duanwujie); SUA 01/12 v270 V13: 85 -> 90 (89 bai Doc chang 1-6 + 1 muc tron 60/20/20; +5 bai Doc: 2 bai HSK5 P1 + 3 bai tranh chuyen the) (SUA 29/11 v266 TRIAGE-B: 1 -> 85 (84 bai Doc chang 1-6 + 1 muc tron 60/20/20; SUA 29/11 v268: 72->84, +10 bai Doc V13 +2 bai Doc van hoa) */ "Nghe": 167, /* SUA 30/12 v328: 131->167 do +36 bai Nghe chang 7 HSK 7-9 */ /* SUA 21/12 v311 run13-fix: 127->131 (+4 doan Nghe L-08 chang 1, GĐ2); SUA 05/12 v284: 125->127 do +2 doan Nghe ZH moi; SUA 05/12 v283: 69 -> 125 (+56 muc Nghe V13 id v283-, do that bang jsdom) ; SUA 29/11 v266 TRIAGE-B: 0 -> 69 doan Nghe chang 1-6 */ "Nói": 138, /* SUA 30/12 v328: 107->138 do +31 bai Noi chang 7 HSK 7-9 (ZH_SPEAK +22, ZH_ROLE +9) */ /* SUA 05/12 v283: 105 -> 107 (+1 Noi + 1 Nhap vai van hoa s4-duanwujie chang 4); SUA 29/11 v266 TRIAGE-B: 0 -> 105 (67 kich ban + 38 tinh huong nhap vai; SUA 29/11 v268: +2 Noi s1-cha/s6-changcheng +2 vai s1-qingcha/s6-pachangcheng) */ "Phát âm": 7, /* SUA 29/11 v266 TRIAGE-B: 0 -> 7 buoc mach Pinyin */ "Viết": 118, /* SUA 30/12 v328: 77->118 do +41 bai Viet chang 7 HSK 7-9 */ /* SUA 29/11 v266 TRIAGE-B: 0 -> 77 bai Viet chang 1-6 */ "Viết câu": 1, "Nghe chép": 1, "Shadowing": 1, /* SUA v291 S2-A11: ZH moi loai 1 muc qua videoLinesEnsure("zh-e10") */ "Drill": 1 } }, /* SUA v154 S17: ZH co them 1 muc Doc la tron 60/20/20 */ /* SUA v157 S19 phan 2/3: them skill Drill (1 muc) */ /* SUA 19/11 v224: 445 -> 468 (+23 bo HSK6 moi); SUA 19/11 v223: 402 -> 445 (+43 bo HSK5 moi); SUA 19/11 v222: 365 -> 402 (+37 bo HSK4 moi) */
  tc: { exam: "TOEIC", opts: ["Từ vựng", "Ngữ pháp", "Đọc", "Nghe", "Nói", "Phát âm", "Viết", "Viết câu", "Nghe chép", "Shadowing", "Drill"], /* SUA v291 S2-A11: +Nghe chép/Shadowing (1 bai that moi loai qua video phu de tc-e5) */ /* SUA v152 S15: TC them 8 bai Viet w0-w7 */ /* SUA v154 S17: TC Doc +1 muc tron 60/20/20 */ /* SUA v157 S19 phan 2/3: them skill Drill (1 muc) */ /* SUA v167 F3: TC them 4 buoc Phat am p0-p3 */
    counts: { "Từ vựng": 469, /* SUA 19/12 v308: 381->469 do Đợt A TC +88 bộ; SUA 20/11 v226: 290 -> 319 (+29 bo Barron's 600); SUA 22/11 v235: 319 -> 333 (+14 bo ETS/IIBC); SUA 22/11 v236: 333 -> 374 (+41 bo ETS/IIBC); SUA 23/11 v242: 374 -> 378 (+4 bo Barron's 600) */ "Ngữ pháp": 60 /* SUA 31/12 v332: 58->60 do +2 tram g58/g59 A13 */, /* SUA 21/12 v310 GĐ3: 52->58 do F3 +6 tram TC; SUA 19/12 v308: 40->52 do Đợt A TC +12 mục ngữ pháp; SUA 29/11 v268: 22->40, +18 tram V2 g22-g39 */ "Đọc": 195, /* SUA 19/12 v308: 131->195 do Đợt A TC +64 bài Đọc; SUA 29/11 v266 W6: +4 bai Doc van hoa r126-r129, 121->125; SUA 29/11 v268: +6 bai Doc V3, 125->131 */ "Nghe": 240, /* SUA 19/12 v308: 160->240 do Đợt A TC +80 bài Nghe */ "Nói": 18, /* SUA 19/12 v308: 12->18 do Đợt A TC +6 bài Nói */ /* SUA 29/11 v266 W6: +4 bai Noi van hoa s8-s11, 8->12 */ "Phát âm": 17, /* SUA 19/12 v308: 13->17 do Đợt A TC +4 bước phát âm; SUA 09/12 v287 F-D B21: +p12 topic 6 (chang 600), 12->13; SUA 29/11 v266 W4: +4 buoc p4-p7; SUA 29/11 v266 W6: +4 buoc p8-p11, 4->12 */ "Viết": 42, /* SUA 19/12 v308: 28->42 do Đợt A TC +14 bài Viết; SUA 02/12 v273: +14 bai Viet w14-w27 (14 -> 28); SUA v214: +6 bai w8-w13 (8 -> 14) */ "Viết câu": 1, "Nghe chép": 1, "Shadowing": 1, /* SUA v291 S2-A11: TC moi loai 1 muc qua videoLinesEnsure("tc-e5") */ "Drill": 1 } },
  tp: { exam: "TOPIK", opts: ["Từ vựng", "Ngữ pháp", "Đọc", "Nghe", "Nói", "Phát âm", "Viết", "Viết câu", "Nghe chép", "Shadowing", "Drill"], /* SUA v291 S2-A11: +Phat am (5 buoc Hangul) + Nghe chép/Shadowing (74 bai Nghe that moi loai) */
    counts: { "Từ vựng": 535, /* SUA 29/12 v324: 456->535 do +79 bo NIKL moi vao lo trinh */ /* SUA 27/12 v321: 425->456 do +31 bo NIKL vao lo trinh */  /* SUA 21/12 v311 run13-fix: 424->425 (+1 bo v428 nam trong TP_STAGES chang 1, L-08 GĐ2); SUA 19/12 v308: 324->424 do Đợt A TP +100 bộ (chip Luyện tập; tong kho 427 bộ); SUA 29/11 v266 W5: +5 bo tu v319-v323, 319->324 */ "Ngữ pháp": 327 /* SUA 31/12 v332: 325->327 do +2 tram g325/g326 A13 */, /* SUA 23/12 v315 G3-B2: 305->325 do +20 muc TP_GRAMMAR g305..g324 (chang 7 Cap 6: 155->175 buoc; do that pfBuildItems dem=325); SUA 27/11 v263: 28 -> 305 (TP_GRAMMAR 203 -> 305; pfBuildItems dem=305) */ "Đọc": 85, /* SUA 29/11 v266 W5: +10 bai Doc r70-r79; SUA 29/11 v266 W6: +4 bai Doc van hoa r80-r83, 71->85 */ "Nghe": 74, /* SUA 29/11 v266 W5: +4 bai Nghe l70-l73, 70->74 */ "Nói": 20, /* SUA 29/11 v266 W6: +4 bai Noi van hoa s16-s19, 16->20 */ "Viết": 12, "Viết câu": 1, "Nghe chép": 74, "Shadowing": 74, "Phát âm": 5, /* SUA v291 S2-A11: Nghe chép/Shadowing = TP_LISTEN (74 bai); Phat am = 5 buoc Hangul */ "Drill": 1 } } /* SUA v154 S17: TP Doc +1 muc tron 60/20/20 */ /* SUA v157 S19 phan 2/3: them skill Drill (1 muc) */
};
const HIDDEN = { zh: ["Gõ câu", "Truyện ngắn", "Podcast"], /* SUA v291 S2-A11: Nghe chép/Shadowing nay co bai that nen hien; SUA 29/11 v266 TRIAGE-B: ZH gio hien that Ngu phap/Doc/Nghe/Noi/Phat am/Viet (428/73/69/101/7/77) nen bo khoi an; SUA v154 S17: ZH co Doc that (tron 60/20/20) nen bo "Đọc" khoi an */
  tc: ["Gõ câu", "Truyện ngắn", "Podcast"], /* SUA v291 S2-A11: Nghe chép/Shadowing nay co bai that nen hien; SUA v152 S15: Viet TC co 8 bai that nen hien */
  tp: ["Gõ câu", "Truyện ngắn", "Podcast"] }; /* SUA v291 S2-A11: Nghe chép/Shadowing/Phat am nay co bai that nen hien */

(async function () {
  check("app + 4 file g71 nap duoc (eval sach)", evalOk, evalErr);
  if (!evalOk) { console.log("TONG V149 FILTER CHIPS: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail)); process.exit(1); }
  check("SUA 27/12 v321: cache v333->v334 do dang bump sau v320 (sw.js dong bo live v334); cache v155 trong sw.js, het v154 (SUA v155 S18); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0 && swSrc.indexOf("ielts-cache-v304") < 0);

  try { const lg = q("#landGuest"); if (lg) lg.click(); const le = q("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  for (const t of ["en", "zh", "tc", "tp"]) {
    const ex = EXPECT[t];
    check("switch-" + t, switchTrack(t));
    await sleep(60);
    check("tab-practice-" + t, clickTab("practice"));
    await sleep(120);
    const opts = pfOptions();
    check("opts-" + t + "-dung-tap", JSON.stringify(opts) === JSON.stringify([""].concat(ex.opts)), "co=" + JSON.stringify(opts) + " kyvong=" + JSON.stringify([""].concat(ex.opts)));
    (HIDDEN[t] || []).forEach(function (h) {
      check("opts-" + t + "-an-" + h, !opts || opts.indexOf(h) < 0, "loai 0 bai phai an");
    });
    // dem bang code khop bang ky vong
    Object.keys(ex.counts).forEach(function (sk) {
      check("count-" + t + "-" + sk, pfCount(ex.exam, sk) === ex.counts[sk], "dem=" + pfCount(ex.exam, sk) + " kyvong=" + ex.counts[sk]);
    });
    // bam tung chip con lai -> dung so bai, khong trong, khong lan loai
    for (const sk of ex.opts) {
      const sel = q("#pfSkill"); sel.value = sk;
      const go = q("#pfGo"); go.click(); await sleep(40);
      const res = q("#pfResults");
      const txt = norm(res ? res.textContent : "");
      const m = txt.match(/Tìm thấy (\d+) bài/);
      const btns = res ? res.querySelectorAll("button").length : 0;
      check("click-" + t + "-" + sk, !!m && +m[1] === ex.counts[sk] && btns > 0 && txt.indexOf("Không tìm thấy bài nào khớp") < 0,
        "ketqua=" + txt.slice(0, 70) + " nut=" + btns);
    }
    // "Truyen ngan" chi duoc hien o EN (KD-zh/tc-story-absent + KD-sym-en-story)
    const prTxt = norm(app.textContent);
    if (t === "en") check("text-en-co-truyen-ngan", prTxt.indexOf("Truyện ngắn") >= 0);
    else check("text-" + t + "-khong-truyen-ngan", prTxt.indexOf("Truyện ngắn") < 0, "tab Luyen tap " + t + " khong quang cao Truyen ngan");
  }

  console.log("TONG V149 FILTER CHIPS: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail));
  process.exit(fail ? 1 : 0);
})();