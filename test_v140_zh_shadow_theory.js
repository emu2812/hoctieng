/* v140 (S4): MAN LY THUYET SHADOWING ZH DUNG KHUNG IELTS TIENG ANH + DEM SAI "0 CAU HOI".
   - Truoc: ZH -> Luyen tap -> hub Nghe -> "Shadowing Xem/Luyen" mo bai Noi zh-e10
     (skillSpeak, videoLinesEnsure) nhung man ly thuyet la speakTheoryHTML cua IELTS:
     "4 tieu chi cham noi (moi tieu chi 25%)", vi du tieng Anh "Yes, I love reading...",
     video The IELTS Workshop / LangGo / Enfreenity (speakCrit:flu/lex/gram/pron,
     speakMind:2, speakCrit:mistakes). Tieu de phu ghi "Shadowing · 0 cau hoi tu bai mau"
     du bai co 24 cau hoi thoai (s.quiz rong -> (s.quiz||[]).length = 0).
   - Sau: bai Noi tao tu video co phu de that (videoLinesEnsure them videoKey: key)
     co tieu de phu dem that theo so cau hoi thoai: "Shadowing · 24 cau hoi thoai";
     man ly thuyet dung zhShadowTheoryHTML moi (nghe tung cau -> nhac lai dung
     thanh dieu -> so sanh voi mau; vi du lay tu chinh cau dau cua bai zh-e10,
     khong dung vi du tieng Anh, khong video IELTS). Man luyen tap khong doi
     (24 cau Tieu Ai/Tieu Hong, pinyin + dich Viet, nut loa/mic tung cau).
     Bai Noi EN giu nguyen speakTheoryHTML (khung Part 1/2/3 + 4 tieu chi + video
     IELTS); bai shadow tu video khong phai tieng Trung (vd tc-e5/tp-e10) cung
     giu man ly thuyet cu (isZhShadowLesson chi dung khi cau dau co chu Han).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v140_zh_shadow_theory.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function cnt(s, sub) { return s.split(sub).length - 1; }

const idx = fs.readFileSync(DIR + "/index.html", "utf8");
const cn = fs.readFileSync(DIR + "/content-new.js", "utf8");
const sw = fs.readFileSync(DIR + "/sw.js", "utf8");

// ---------- A. Tinh: cache + ham moi + tieu de dem dong ----------
check("A1-cache sw.js 'ielts-cache-v333'; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", sw.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
check("A2-khong con 'ielts-cache-v139' o 3 file", cnt(idx, "ielts-cache-v139") === 0 && cnt(cn, "ielts-cache-v139") === 0 && cnt(sw, "ielts-cache-v139") === 0);
check("A3-videoLinesEnsure gan videoKey cho bai Noi", idx.indexOf('videoKey: key, lines: lines.map') >= 0);
check("A4-co ham zhShadowTheoryHTML + isZhShadowLesson", idx.indexOf("function zhShadowTheoryHTML(s)") >= 0 && idx.indexOf("function isZhShadowLesson(s)") >= 0);
check("A5-tieu de phu dem dong theo s.lines (khong ghi so cung)", idx.indexOf('(s.videoKey ? (s.lines || []).length + " câu hội thoại"') >= 0);
check("A6-khong co chuoi cung '24 câu hội thoại' trong code", cnt(idx, '"24 câu hội thoại"') === 0 && cnt(cn, '"24 câu hội thoại"') === 0);
check("A7-man ly thuyet dung ham moi khi la bai shadow tieng Trung", idx.indexOf("(isZhShadowLesson(s) ? zhShadowTheoryHTML(s) : speakTheoryHTML(s))") >= 0);
check("A8-speakTheoryHTML van giu khung IELTS cho EN (4 tieu chi + video) (SUA 13/12 v300 D: videoSlotIf -> videoSlotIntroIf o man intro ky nang)", idx.indexOf('4 tiêu chí chấm nói (mỗi tiêu chí 25%)') >= 0 && idx.indexOf('videoSlotIntroIf("speakCrit:flu")') >= 0);
check("A9-ham moi khong goi videoSlotIf (khong video IELTS)", (function () { const m = idx.match(/function zhShadowTheoryHTML[\s\S]*?\n\}/); return m && m[0].indexOf("videoSlotIf") < 0 && m[0].indexOf("speakCrit") < 0; })());
check("A10-ham moi co du 3 buoc: nghe tung cau + thanh dieu + so sanh voi mau", (function () { const m = idx.match(/function zhShadowTheoryHTML[\s\S]*?\n\}/); return m && m[0].indexOf("Nghe từng câu") >= 0 && m[0].indexOf("thanh điệu") >= 0 && m[0].indexOf("So sánh với mẫu") >= 0; })());

// ---------- B. Nap web vao jsdom ----------
/* SUA 07/12 v286: nạp config.js/content.js từ cây nháp (trước đây nạp cây cũ english-web-standalone) do §3.9 */
const configSrc = fs.readFileSync(DIR + "/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const contentNewSrc = cn;
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(DIR + "/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(idx))) inlines.push(mm[1]);

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }

function makeDom() {
  const dom = new JSDOM(idx, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = ""; this.rate = 1; };
  w.speechSynthesis = { cancel() {}, speak(u) { if (u.onend) { try { u.onend(); } catch (e) {} } }, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }), enumerateDevices: () => Promise.resolve([]) }, configurable: true }); } catch (e) {}
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  let evalErr = "";
  try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n") + "\nwindow.__CONTENT = (typeof CONTENT !== \"undefined\" ? CONTENT : null);"); }
  catch (e) { evalErr = e.message; }
  return { w: w, d: w.document, evalErr: evalErr };
}
function evOf(w, x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
async function landAsGuest(w, d, landId) {
  /* PIN-B3 v304 S1: #land* da bo, onboarding 1 man chan tab — dat state truc tiep
     (track theo landId) roi go('practice'). */
  const tr = landId.replace("land", "").toLowerCase();
  w.eval("state.track='" + tr + "'; state.trackChosen=true; state.onboardingDone=true; try{saveState();}catch(e){} go('practice');");
  await sleep(150);
}

(async function () {
  // ---------- B. Ham dung chung ----------
  const z0 = makeDom();
  check("B0-web nap khong loi eval", z0.evalErr === "", z0.evalErr);
  const w0 = z0.w;
  check("B1-VIDEO_LINES['zh-e10'] du 24 cau", evOf(w0, "VIDEO_LINES['zh-e10'].length") === 24, String(evOf(w0, "VIDEO_LINES['zh-e10'].length")));
  const zi = evOf(w0, "videoLinesEnsure('zh-e10')");
  check("B2-videoLinesEnsure('zh-e10') tra idx co speak", zi && typeof zi.speak === "number", JSON.stringify(zi));
  check("B3-bai Noi zh-e10 co videoKey='zh-e10' + 24 cau", evOf(w0, "__CONTENT.speaking[" + zi.speak + "].videoKey") === "zh-e10" && evOf(w0, "__CONTENT.speaking[" + zi.speak + "].lines.length") === 24);
  check("B4-isZhShadowLesson(bai zh-e10) = true", evOf(w0, "isZhShadowLesson(__CONTENT.speaking[" + zi.speak + "])") === true);
  check("B5-isZhShadowLesson(bai Noi EN dau) = false", evOf(w0, "isZhShadowLesson(__CONTENT.speaking[0])") === false);
  /* SUA 07/12 v286: "Hāi, xiǎo ài, ..." -> "Hāi, Xiǎo Ài, ..." do pinyin tên riêng viết hoa theo GB/T 16159 (read_B9 S3-VL1); áp cho B6/C6/C10 */
  check("B6-zhShadowTheoryHTML co cau dau that cua bai (chu Han + pinyin + dich)", (function () { const h = String(evOf(w0, "zhShadowTheoryHTML(__CONTENT.speaking[" + zi.speak + "])")); return h.indexOf("嗨，小爱，最近怎么样？") >= 0 && h.indexOf("Hāi, Xiǎo Ài, zuì jìn zěn me yàng?") >= 0 && h.indexOf("Chào Tiểu Ái, dạo này thế nào?") >= 0 && h.indexOf("24 câu hội thoại") >= 0; })());
  check("B7-zhShadowTheoryHTML khong co khung IELTS", (function () { const h = String(evOf(w0, "zhShadowTheoryHTML(__CONTENT.speaking[" + zi.speak + "])")); return h.indexOf("4 tiêu chí chấm nói") < 0 && h.indexOf("Yes, I love reading") < 0 && h.indexOf("IELTS Workshop") < 0 && h.indexOf("LangGo") < 0 && h.indexOf("Enfreenity") < 0; })());
  check("B8-speakTheoryHTML(bai EN) van co khung IELTS (SUA 13/12 v300 D: vi du khung nay lay tu chinh bai hoc — 'Where is your hometown?' + 'My hometown is Ninh Binh', khong con vi du cung 'Yes, I love reading')", (function () { const h = String(evOf(w0, "speakTheoryHTML(__CONTENT.speaking[0])")); return h.indexOf("4 tiêu chí chấm nói (mỗi tiêu chí 25%)") >= 0 && h.indexOf("Where is your hometown?") >= 0 && h.indexOf("My hometown is Ninh Binh") >= 0; })());

  // ---------- C. Duong nguoi dung ZH: hub Nghe -> Shadowing Xem/Luyen -> man ly thuyet moi ----------
  const z = makeDom();
  const wz = z.w, dz = z.d;
  await landAsGuest(wz, dz, "landZh");
  /* SUA 13/12 v300 N4: nut Shadowing o cum G3 bi park luc mo tab — mo cum truoc. */
  (function () { var c = dz.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new wz.Event("toggle")); } })();
  const rowZh = dz.querySelector('[data-lhub="shadowView"]');
  check("C1-man Luyen tap ZH co nut 'Shadowing Xem/Luyện'", !!rowZh);
  if (rowZh) { rowZh.click(); await sleep(150); }
  check("C2-bam nut mo dung bai Noi zh-e10 (skillSpeak)", evOf(wz, "curLesson && curLesson.type") === "skillSpeak" && evOf(wz, "curLesson && curLesson.idx") === zi.speak, evOf(wz, "curLesson && curLesson.type") + "/" + evOf(wz, "curLesson && curLesson.idx"));
  const appTxt = norm(dz.querySelector("#app") ? dz.querySelector("#app").textContent : "");
  check("C3-tieu de phu hien 'Shadowing · 24 câu hội thoại'", appTxt.indexOf("Shadowing · 24 câu hội thoại") >= 0, appTxt.slice(0, 200));
  check("C4-khong con '0 câu hỏi từ bài mẫu'", appTxt.indexOf("0 câu hỏi từ bài mẫu") < 0);
  check("C5-man ly thuyet co du 3 buoc tieng Trung", appTxt.indexOf("Nghe từng câu") >= 0 && appTxt.indexOf("thanh điệu") >= 0 && appTxt.indexOf("So sánh với mẫu") >= 0);
  check("C6-man ly thuyet co vi du cau dau that (Han + pinyin + Viet)", appTxt.indexOf("嗨，小爱，最近怎么样？") >= 0 && appTxt.indexOf("Hāi, Xiǎo Ài, zuì jìn zěn me yàng?") >= 0 && appTxt.indexOf("Chào Tiểu Ái, dạo này thế nào?") >= 0);
  check("C7-man ly thuyet KHONG con khung IELTS", appTxt.indexOf("4 tiêu chí chấm nói") < 0 && appTxt.indexOf("Yes, I love reading") < 0 && appTxt.indexOf("The IELTS Workshop") < 0 && appTxt.indexOf("LangGo") < 0 && appTxt.indexOf("Enfreenity") < 0);
  check("C8-man ly thuyet co nut 'Vào luyện tập →'", !!dz.querySelector("#spTheoryGo"));
  const go = dz.querySelector("#spTheoryGo");
  if (go) { go.click(); await sleep(150); }
  const pracTxt = norm(dz.querySelector("#app") ? dz.querySelector("#app").textContent : "");
  check("C9-man luyen tap mot cau mot man (1 loa + 1 mic) SUA 11/12 v294", dz.querySelectorAll("[data-speakline]").length === 1 && dz.querySelectorAll("[data-splinerec]").length === 1, dz.querySelectorAll("[data-speakline]").length + "/" + dz.querySelectorAll("[data-splinerec]").length);
  check("C10-man luyen tap cau 1 co pinyin + dich Viet + nut 'Đọc câu này'", pracTxt.indexOf("Hāi, Xiǎo Ài, zuì jìn zěn me yàng?") >= 0 && pracTxt.indexOf("Chào Tiểu Ái, dạo này thế nào?") >= 0 && pracTxt.indexOf("Đọc câu này") >= 0);
  check("C11-man luyen tap khong quiz chu", !dz.querySelector("[data-zhq]"));

  // ---------- D. Duong nguoi dung EN: bai Noi dau van dung khung IELTS ----------
  const ze = makeDom();
  const we = ze.w, de = ze.d;
  await landAsGuest(we, de, "landEn");
  we.eval("openLesson({type:'skillSpeak', idx:0});");
  await sleep(150);
  const enTxt = norm(de.querySelector("#app") ? de.querySelector("#app").textContent : "");
  check("D1-bai Noi EN mo dung skillSpeak idx 0", evOf(we, "curLesson && curLesson.type") === "skillSpeak" && evOf(we, "curLesson && curLesson.idx") === 0);
  check("D2-man ly thuyet EN van co '4 tiêu chí chấm nói' + vi du tieng Anh (SUA 13/12 v300 D: vi du lay tu bai — 'Where is your hometown?', khong con 'Yes, I love reading')", enTxt.indexOf("4 tiêu chí chấm nói (mỗi tiêu chí 25%)") >= 0 && enTxt.indexOf("Where is your hometown?") >= 0);
  check("D3-man ly thuyet EN KHONG co khung tieng Trung moi", enTxt.indexOf("Shadowing tiếng Trung") < 0 && enTxt.indexOf("Nhắc lại đúng thanh điệu") < 0);
  check("D4-tieu de phu EN van dem 'câu hỏi từ bài mẫu' (khong doi thanh hoi thoai)", enTxt.indexOf("câu hỏi từ bài mẫu") >= 0);

  console.log("TONG V140 ZH SHADOW THEORY: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})();