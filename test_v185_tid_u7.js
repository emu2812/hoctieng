/* v185: TID U7 — WRITING BUILDER 6 BƯỚC (gợi ý mờ dần + điểm tự lực).
   Probe đi bằng ĐƯỜNG NGƯỜI DÙNG (mở bài Viết thật, bấm nút gợi ý thật,
   gõ chữ thật vào từng ô, bấm Tiếp tục qua từng bước, lưu bài thật).
   Kiểm: (a) đi hết 6 bước 1 bài Viết (EN milestone + ZH/TC/TP + EN Task 1/2);
   (b) gợi ý mở từng bậc, mỗi lần chỉ thêm một bậc; (c) mở nhiều gợi ý thì
   điểm tự lực giảm đúng thang 1,0/0,7/0,4/0,1 và hiển thị rõ; (d) gợi ý mờ
   dần: gieo wbGood thì số bậc gợi ý mở được giảm; (e) AI không viết hộ —
   không nút/chữ AI viết thay, bài lưu đúng chữ người học; (f) bước 5 dùng
   đúng đường AI 4 tiêu chí (milestone VIP) / tự chấm + đối chiếu 2 cột +
   viết lại bản sửa vẫn nguyên; (g) 4 track giống nhau về cấu trúc;
   (h) không nhãn VIP/trả phí.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v185_tid_u7.js
   tại ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.from(w.document.querySelectorAll(sel)); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function appTxt(w) { const el = w.document.querySelector("#app"); return norm(el && el.textContent || ""); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(seedLS) {
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seedLS || { xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.__spoken = [];
  w.speechSynthesis = { speak: (u) => { w.__spoken.push({ text: u.text, lang: u.lang, rate: u.rate }); }, cancel: () => {}, getVoices: () => [] };
  class FakeMR {
    constructor(stream, opts) { this.stream = stream; this.mimeType = (opts && opts.mimeType) || "audio/webm"; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
    start() { this.state = "recording"; if (this.ondataavailable) this.ondataavailable({ data: "audio-chunk" }); }
    stop() { this.state = "inactive"; if (this.onstop) this.onstop(); }
  }
  FakeMR.isTypeSupported = function () { return true; };
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  w.fetch = function () { return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({}); } }); };
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  return w;
}
function ev(w, code) { return w.eval(code); }
async function clickSel(w, sel) { const b = q(w, sel); if (!b) return false; b.click(); await wait(120); return true; }
function setVal(w, sel, v) { const el = q(w, sel); if (!el) return false; el.value = v; el.dispatchEvent(new w.Event("input", { bubbles: true })); return true; }
const NO_AI_WRITE = ["AI viết hộ", "để AI viết", "viết thay", "AI viết thay", "AI viết giúp"];
function noAiWriteText(w) { const t = appTxt(w); return NO_AI_WRITE.filter(s => t.indexOf(s) >= 0); }
function noVipText(w) { const t = appTxt(w).replace("AI chấm Viết 4 tiêu chí — chỉ mở cho VIP", "").replace("AI chấm 4 tiêu chí chỉ mở cho tài khoản VIP. Yêu cầu VIP", "").replace("Tài khoản VIP được AI chấm bản nháp theo 4 tiêu chí ở bước 5; tài khoản thường tự chấm theo bảng tiêu chí.", "").replace("Phần này có AI chấm 4 tiêu chí cho VIP (bấm “AI chấm Viết 4 tiêu chí” ở bước 5); tài khoản thường tự đối chiếu theo bảng tiêu chí và bài mẫu", "").replace("Viết theo đề bên dưới — làm theo 6 bước, VIP được AI chấm 4 tiêu chí ở bước 5.", ""); const bad = []; if (/\bVIP\b/.test(t)) bad.push("VIP"); if (t.indexOf("trả phí") >= 0) bad.push("trả phí"); if (t.indexOf("nâng cấp VIP") >= 0) bad.push("nâng cấp VIP"); return bad; } /* v104: thông báo VIP mẫu cũ ở bước 5 được phép, chỉ ở màn bài — mọi nhãn VIP khác đều cấm; SUA 29/11 v266 W4: them mau 3 — ghi chu dau bai Viet TC (AI cham VIP o buoc 5, tai khoan thuong tu cham); SUA 29/11 v268 V16: them mau 4 — ghi chu dau bai Viet ZH (AI cham VIP o buoc 5, tai khoan thuong tu doi chieu); SUA 14/12 v300 vong 2: them mau 5 — dong mo dau bai Viet TC moi o v300 ("Viết theo đề bên dưới — làm theo 6 bước, VIP được AI chấm 4 tiêu chí ở bước 5.", index.html:36402), cung loai thong bao buoc 5 nhu mau 3-4, khong phai nhan tra phi */
function stepBarNames(w) { return qa(w, "[data-wbstep]").map(b => norm(b.textContent).replace(/^✓ /, "")); }
const WB6 = ["Bước 0: Đọc đề", "Bước 1: Lên ý", "Bước 2: Dàn ý", "Bước 3: Viết từng câu", "Bước 4: Ghép bài", "Bước 5: Chấm + so bài mẫu"];

/* Đi hết 1 bài Builder từ bước 0 tới bước 5, gõ nội dung thật ở mỗi bước.
   opts: {sentences:[...], rewrite:"..."} — trả về essay đã ghép. */
async function walkBuilder(w, sentences, rewrite) {
  const essay = sentences.join(" ");
  check("builder: thanh bước hiện đủ 6 bước", JSON.stringify(stepBarNames(w)) === JSON.stringify(WB6), JSON.stringify(stepBarNames(w)));
  // bước 0 -> 1
  check("builder: bước 0 hiện đề", appTxt(w).indexOf("Bước 0: Đọc đề") >= 0);
  await clickSel(w, "#wbNext"); await wait(80);
  check("builder: sang bước 1 Lên ý", appTxt(w).indexOf("Bước 1: Lên ý") >= 0);
  setVal(w, "#wbIdeas", "Ý 1: tiết kiệm thời gian đi lại.\nÝ 2: thiếu tương tác trực tiếp.\nÝ 3: nên kết hợp cả hai.");
  await clickSel(w, "#wbNext"); await wait(80);
  check("builder: sang bước 2 Dàn ý", appTxt(w).indexOf("Bước 2: Dàn ý") >= 0);
  setVal(w, "#wbOutline", "Mở đầu: học trực tuyến ngày càng phổ biến.\nThân bài: tiết kiệm thời gian; nhưng thiếu tương tác.\nKết bài: nên kết hợp cả hai.");
  await clickSel(w, "#wbNext"); await wait(80);
  check("builder: sang bước 3 Viết từng câu", appTxt(w).indexOf("Bước 3: Viết từng câu") >= 0);
  const sents = qa(w, ".wbSent");
  check("builder: bước 3 có ô viết câu", sents.length >= 1, "sents=" + sents.length);
  sentences.forEach((s, i) => { if (i > 0) { /* thêm câu bằng nút Thêm câu */ } });
  setVal(w, ".wbSent", sentences[0]);
  for (let i = 1; i < sentences.length; i++) { await clickSel(w, "#wbAddSent"); await wait(60); const els = qa(w, ".wbSent"); els[els.length - 1].value = sentences[i]; }
  await clickSel(w, "#wbNext"); await wait(80);
  check("builder: sang bước 4 Ghép bài", appTxt(w).indexOf("Bước 4: Ghép bài") >= 0);
  const essayEl = q(w, "#wbEssay");
  check("builder: bước 4 ghép đúng các câu đã viết", essayEl && norm(essayEl.value) === norm(essay), essayEl ? norm(essayEl.value) : "no #wbEssay");
  await clickSel(w, "#wbNext"); await wait(80);
  check("builder: sang bước 5 Chấm + so bài mẫu", appTxt(w).indexOf("Bước 5: Chấm + so bài mẫu") >= 0);
  check("builder: bước 5 có đối chiếu 2 cột + bài mẫu", appTxt(w).indexOf("Đối chiếu 2 cột") >= 0 && appTxt(w).indexOf("Bài mẫu") >= 0);
  check("builder: bước 5 có tự chấm 4 tiêu chí", qa(w, ".wbCheck").length === 4, "checks=" + qa(w, ".wbCheck").length);
  check("builder: bước 5 hiện điểm tự làm trung bình + cách tính (SUA 13/12 v300 A: 'Điểm tự lực' -> 'Điểm tự làm')", appTxt(w).indexOf("Điểm tự làm trung bình") >= 0 && appTxt(w).indexOf("điểm này tính cả mức gợi ý") >= 0);
  check("builder: không có chữ AI viết hộ", noAiWriteText(w).length === 0, noAiWriteText(w).join(","));
  check("builder: không nhãn VIP/trả phí", noVipText(w).length === 0, noVipText(w).join(","));
  setVal(w, "#wbRewrite", rewrite);
  return essay;
}

async function main() {
  // ---------- (0) nạp ----------
  let w = loadWindow();
  check("nap: khong loi eval", w.__evalErr === "", w.__evalErr);
  check("nap: wbRender + wbMaxLevel co mat", typeof ev(w, "typeof wbRender") === "string" && ev(w, "typeof wbRender") === "function" && ev(w, "typeof wbMaxLevel") === "function");
  check("nap: cache v185; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", fs.readFileSync(path.join(DIR, "sw.js"), "utf8").indexOf("ielts-cache-v359") >= 0);

  // ---------- (1) EN milestone — gợi ý từng bậc + thang điểm tự lực ----------
  ev(w, "state.track='en'; state.trackChosen=true; saveState();");
  ev(w, "openLesson({type:'milestone', track:'en', stageKey:'Band 4,0'});");
  await wait(200);
  check("EN ms: mo bai Viec milestone Band 4,0 ra Builder", appTxt(w).indexOf("Writing Builder") >= 0 && appTxt(w).indexOf("Bước 0: Đọc đề") >= 0, appTxt(w).slice(0, 200));
  let hb = q(w, "#wbHintBtn");
  check("EN ms: nut goi y bac 1/4", hb && norm(hb.textContent).indexOf("bậc 1/4") >= 0, hb ? norm(hb.textContent) : "no btn");
  // mở từng bậc, mỗi lần chỉ thêm một bậc
  const chipVal = () => { const m = appTxt(w).match(/Điểm tự làm bước này: ([0-9],[0-9])/); return m ? m[1] : ""; }; /* SUA 13/12 v300 A: "Điểm tự lực" -> "Điểm tự làm" */
  await clickSel(w, "#wbHintBtn"); await wait(80);
  check("EN ms: mo bac 1 -> hien dung 1 goi y bac 1", (appTxt(w).match(/Gợi ý bậc 1:/g) || []).length === 1 && (appTxt(w).match(/Gợi ý bậc 2:/g) || []).length === 0);
  check("EN ms: mo bac 1 -> diem tu luc 0,7", chipVal() === "0,7", chipVal());
  await clickSel(w, "#wbHintBtn"); await wait(80);
  check("EN ms: mo bac 2 -> hien them bac 2, diem 0,4", (appTxt(w).match(/Gợi ý bậc 2:/g) || []).length === 1 && chipVal() === "0,4", chipVal());
  await clickSel(w, "#wbHintBtn"); await wait(80);
  check("EN ms: mo bac 3 -> diem 0,1", chipVal() === "0,1", chipVal());
  await clickSel(w, "#wbHintBtn"); await wait(80);
  check("EN ms: mo bac 4 -> van 0,1 va het goi y", chipVal() === "0,1" && appTxt(w).indexOf("Đã mở hết gợi ý") >= 0, chipVal());
  check("EN ms: khong co nut goi y nua sau khi het", !q(w, "#wbHintBtn"));
  check("EN ms: khong co chu AI viet ho", noAiWriteText(w).length === 0, noAiWriteText(w).join(","));
  check("EN ms: khong nhan VIP/tra phi", noVipText(w).length === 0, noVipText(w).join(","));
  // đi hết 6 bước, lưu bài (khách — không VIP nên không gọi AI)
  const essayEn = await walkBuilder(w,
    ["Online learning is becoming more popular.", "It saves travel time for students.", "But it lacks face-to-face interaction."],
    "Online learning is becoming more popular because it saves travel time. However, it lacks face-to-face interaction, so we should combine both.");
  const attBefore = ev(w, "JSON.stringify(state.selfReliance || null)");
  await clickSel(w, "#wbSave"); await wait(200);
  check("EN ms: luu xong ra man tong ket milestone", appTxt(w).indexOf("Bạn đã giao tiếp được") >= 0, appTxt(w).slice(0, 200));
  const attMs = ev(w, "JSON.stringify((state.writingAttempts || {})['ms:en:Band 4,0'] || null)");
  const attMsObj = JSON.parse(attMs || "null");
  check("EN ms: bai luu dung chu nguoi hoc (draft = cau da viet)", attMsObj && attMsObj.draft === essayEn, attMs);
  check("EN ms: ban sua luu dung chu nguoi hoc", attMsObj && attMsObj.rewrite.indexOf("combine both") >= 0, attMs);
  const sr = ev(w, "state.selfReliance");
  check("EN ms: diem tu luc tich luy dung thang (buoc0 0,1 + 4 buoc 1,0 -> tb 0,82)", sr && Math.abs(sr.last - 0.82) < 0.001 && sr.n === 5, JSON.stringify(sr));
  check("EN ms: selfRel ghi trong writingAttempts", attMsObj && Math.abs(attMsObj.selfRel - 0.82) < 0.001, attMs);

  // ---------- (2) Mờ dần ----------
  let w2 = loadWindow();
  check("mo dan: nap sach", w2.__evalErr === "", w2.__evalErr);
  ev(w2, "state.track='en'; state.trackChosen=true; state.wbGood={en:{0:6,1:2,2:4}}; saveState();");
  check("mo dan: wbMaxLevel buoc0 (tot 6 lan) = 1", ev(w2, "wbMaxLevel('en',0)") === 1, String(ev(w2, "wbMaxLevel('en',0)")));
  check("mo dan: wbMaxLevel buoc1 (tot 2 lan) = 3", ev(w2, "wbMaxLevel('en',1)") === 3, String(ev(w2, "wbMaxLevel('en',1)")));
  check("mo dan: wbMaxLevel buoc2 (tot 4 lan) = 2", ev(w2, "wbMaxLevel('en',2)") === 2, String(ev(w2, "wbMaxLevel('en',2)")));
  check("mo dan: wbMaxLevel buoc3 (chua tot) = 4", ev(w2, "wbMaxLevel('en',3)") === 4);
  ev(w2, "openLesson({type:'milestone', track:'en', stageKey:'Band 4,0'});");
  await wait(200);
  hb = q(w2, "#wbHintBtn");
  check("mo dan: buoc 0 chi con nut bac 1/1", hb && norm(hb.textContent).indexOf("bậc 1/1") >= 0, hb ? norm(hb.textContent) : "no btn");
  check("mo dan: hien dong mo dan ro rang", appTxt(w2).indexOf("Gợi ý đã mờ dần") >= 0 && appTxt(w2).indexOf("chỉ còn 1 bậc gợi ý") >= 0);
  await clickSel(w2, "#wbHintBtn"); await wait(80);
  check("mo dan: mo 1 bac la het (khong con nut)", !q(w2, "#wbHintBtn") && appTxt(w2).indexOf("Đã mở hết gợi ý") >= 0);

  // ---------- (3) ZH free ----------
  let w3 = loadWindow();
  ev(w3, "state.track='zh'; state.trackChosen=true; saveState();");
  const zhIdx = ev(w3, "(function(){ for (var i=0;i<ZH_WRITE.length;i++) if (ZH_WRITE[i].kind==='free') return i; return -1; })()");
  check("ZH: tim duoc bai free trong ZH_WRITE", zhIdx >= 0, "idx=" + zhIdx);
  ev(w3, "openLesson({type:'zhWrite', idx:" + zhIdx + "});");
  await wait(200);
  check("ZH: mo bai free ra Builder", appTxt(w3).indexOf("Writing Builder") >= 0, appTxt(w3).slice(0, 200));
  check("ZH: thanh buoc giong EN", JSON.stringify(stepBarNames(w3)) === JSON.stringify(WB6));
  const essayZh = await walkBuilder(w3,
    ["我每天早上七点起床。", "然后我吃早饭。", "最后我去学校。"],
    "我每天早上七点起床，然后吃早饭，最后去学校。");
  check("ZH: buoc 5 hien thong bao VIP v104 + tu doi chieu (SUA 29/11 v268 V16: ZH sang AI cham VIP nhu EN/TC, bo ghi chu 'Chưa có AI chấm tiếng Trung' cu)", appTxt(w3).indexOf("AI chấm Viết 4 tiêu chí — chỉ mở cho VIP") >= 0 && appTxt(w3).indexOf("Tự đối chiếu theo bảng tiêu chí") >= 0);
  await clickSel(w3, "#wbSave"); await wait(200);
  check("ZH: luu xong ra man tong ket 6 buoc", appTxt(w3).indexOf("Bạn đã hoàn thành bài viết 6 bước") >= 0, appTxt(w3).slice(0, 200));
  const zhKey = "zhWrite:" + ev(w3, "ZH_WRITE[" + zhIdx + "].id");
  const attZh = ev(w3, "JSON.stringify((state.writingAttempts || {})['" + zhKey + "'] || null)");
  const attZhObj = JSON.parse(attZh || "null");
  check("ZH: bai luu dung chu nguoi hoc", attZhObj && attZhObj.draft === essayZh, attZh);

  // ---------- (4) TC write ----------
  let w4 = loadWindow();
  ev(w4, "state.track='tc'; state.trackChosen=true; saveState();");
  ev(w4, "tcOpenStep('w0','practice');");
  await wait(200);
  check("TC: mo bai w0 ra Builder", appTxt(w4).indexOf("Writing Builder") >= 0, appTxt(w4).slice(0, 200));
  check("TC: thanh buoc giong EN", JSON.stringify(stepBarNames(w4)) === JSON.stringify(WB6));
  const essayTc = await walkBuilder(w4,
    ["I would like to ask for one day off on Friday.", "I will finish my work before I leave.", "Thank you for your understanding."],
    "I would like to ask for one day off on Friday because I am sick. I will finish my work before I leave. Thank you for your understanding.");
  check("TC: buoc 5 hien thong bao VIP v104 + tu doi chieu (SUA 28/11 v266 W4: TC sang AI cham VIP nhu EN, bo ghi chu 'chi tu cham' cu)", appTxt(w4).indexOf("AI chấm Viết 4 tiêu chí — chỉ mở cho VIP") >= 0 && appTxt(w4).indexOf("Tự đối chiếu theo bảng tiêu chí") >= 0);
  await clickSel(w4, "#wbSave"); await wait(200);
  check("TC: luu xong ra man xong 6 buoc", appTxt(w4).indexOf("Bạn đã hoàn thành bài viết 6 bước") >= 0, appTxt(w4).slice(0, 200));
  check("TC: tcMarkDone ghi dau w0", ev(w4, "!!(state.tcDone && state.tcDone['w0'])") === true);
  const attTc = ev(w4, "JSON.stringify((state.writingAttempts || {})['tcWrite:0'] || null)");
  check("TC: bai luu dung chu nguoi hoc", JSON.parse(attTc || "null") && JSON.parse(attTc).draft === essayTc, attTc);

  // ---------- (5) TP luận ----------
  let w5 = loadWindow();
  ev(w5, "state.track='tp'; state.trackChosen=true; saveState();");
  ev(w5, "tpOpenStep('w1','practice');");
  await wait(200);
  check("TP: trang danh sach Viet co nut Vao Builder 6 buoc", !!q(w5, ".tpwbuilder"), appTxt(w5).slice(0, 200));
  const tpBtn = qa(w5, ".tpwbuilder")[0];
  check("TP: nut Builder ghi dung de luan 53", tpBtn && tpBtn.dataset.t === "53", tpBtn ? tpBtn.dataset.t : "none");
  tpBtn.click(); await wait(200);
  check("TP: bam nut mo Builder", appTxt(w5).indexOf("Writing Builder") >= 0, appTxt(w5).slice(0, 200));
  check("TP: thanh buoc giong EN", JSON.stringify(stepBarNames(w5)) === JSON.stringify(WB6));
  const essayTp = await walkBuilder(w5,
    ["저는 원격 근무가 계속 확대되어야 한다고 생각합니다.", "첫째, 출퇴근 시간을 아낄 수 있습니다.", "따라서 잘 관리하면 모두에게 이익이 됩니다."],
    "저는 원격 근무가 계속 확대되어야 한다고 생각합니다. 첫째, 출퇴근 시간을 아낄 수 있습니다. 따라서 잘 관리하면 모두에게 이익이 됩니다.");
  check("TP: buoc 5 hien bang tieu chi tu cham cua bai", appTxt(w5).indexOf("Bảng tiêu chí tự chấm của bài này") >= 0);
  await clickSel(w5, "#wbSave"); await wait(200);
  check("TP: luu xong ra man xong 6 buoc", appTxt(w5).indexOf("Bạn đã hoàn thành bài viết 6 bước") >= 0, appTxt(w5).slice(0, 200));
  check("TP: tpMarkDone ghi dau w1", ev(w5, "!!(state.tpDone && state.tpDone['w1'])") === true);
  const attTp = ev(w5, "JSON.stringify((state.writingAttempts || {})['tpWrite:53:0'] || null)");
  check("TP: bai luu dung chu nguoi hoc", JSON.parse(attTp || "null") && JSON.parse(attTp).draft === essayTp, attTp);

  // ---------- (6) EN Task 1/2 (renderSkillWrite) ----------
  let w6 = loadWindow();
  ev(w6, "state.track='en'; state.trackChosen=true; saveState();");
  const skIdx = ev(w6, "(function(){ var C=window.__CONTENT.writing; for (var i=0;i<C.length;i++){ var t=C[i].wtype||''; if (t!=='Chép câu mẫu' && t!=='Điền câu mẫu') return i; } return -1; })()");
  check("EN skill: tim duoc bai Viet Task trong CONTENT.writing", skIdx >= 0, "idx=" + skIdx);
  ev(w6, "openLesson({type:'skillWrite', idx:" + skIdx + "});");
  await wait(200);
  // màn lý thuyết hiện 1 lần trước Builder
  if (q(w6, "#wrTheoryGo")) { check("EN skill: man ly thuyet truoc Builder", appTxt(w6).indexOf("Vào luyện tập") >= 0); await clickSel(w6, "#wrTheoryGo"); await wait(120); }
  check("EN skill: vao Builder 6 buoc", appTxt(w6).indexOf("Writing Builder") >= 0 && appTxt(w6).indexOf("Bước 0: Đọc đề") >= 0, appTxt(w6).slice(0, 200));
  check("EN skill: thanh buoc giong 3 track kia", JSON.stringify(stepBarNames(w6)) === JSON.stringify(WB6));
  const essaySk = await walkBuilder(w6,
    ["The chart shows the number of students.", "The number rose sharply in 2020.", "Overall, the trend was upward."],
    "The chart shows the number of students. The number rose sharply in 2020. Overall, the trend was upward.");
  check("EN skill: khach thay thong bao VIP mau v104 o buoc 5 (khong nut AI)", appTxt(w6).indexOf("AI chấm Viết 4 tiêu chí — chỉ mở cho VIP") >= 0 && appTxt(w6).indexOf("Tự đối chiếu theo bảng tiêu chí") >= 0 && !q(w6, "#wrAiBtn") && !q(w6, "#wbAiBtn"), appTxt(w6).slice(0, 300));
  await clickSel(w6, "#wbSave"); await wait(200);
  check("EN skill: luu xong ra man tong ket 6 buoc", appTxt(w6).indexOf("Bạn đã hoàn thành bài viết 6 bước") >= 0, appTxt(w6).slice(0, 200));
  const skKey = "write:" + skIdx;
  const attSk = ev(w6, "JSON.stringify((state.writingAttempts || {})['" + skKey + "'] || null)");
  const attSkObj = JSON.parse(attSk || "null");
  check("EN skill: bai luu dung chu nguoi hoc + tu danh gia", attSkObj && attSkObj.draft === essaySk && attSkObj.selfCheck === true, attSk);
  check("EN skill: skillDone ghi dau", ev(w6, "!!(state.skillDone && state.skillDone['" + skKey + "'])") === true);

  // ---------- (7) nhảy cóc tự do giữa các bước ----------
  let w7 = loadWindow();
  ev(w7, "state.track='en'; state.trackChosen=true; saveState();");
  ev(w7, "openLesson({type:'milestone', track:'en', stageKey:'Band 4,0'});");
  await wait(200);
  const jump5 = q(w7, "[data-wbstep='5']");
  check("nhay coc: co nut sang thang buoc 5", !!jump5);
  if (jump5) { jump5.click(); await wait(120); }
  check("nhay coc: bam buoc 5 thi sang buoc 5 luon (khong khoa)", appTxt(w7).indexOf("Bước 5: Chấm + so bài mẫu") >= 0);
  check("nhay coc: buoc trong hien nhac nhe", appTxt(w7).indexOf("Bạn chưa có bài để chấm ở bước 5") >= 0);

  console.log("\nTOTAL: " + total + " FAIL: " + fails);
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.log("FAIL: harness", e && e.message); process.exit(1); });