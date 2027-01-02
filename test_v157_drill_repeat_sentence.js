/* v157: S19 PHAN 2/3 — DRILL LAP 1 CAU (P9).
   P9 (KE_HOACH_HOC_TU_MOI_NOI.md §1.10 Cake + muc P9 item 20): lap mot cau
   den khi troi chay roi moi sang cau sau, mo rong tu Shadowing 10 buoc.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v157_drill_repeat_sentence.js
   Duong nguoi dung that: khach -> mo 1 video EN co phu de that -> bam "Drill";
   khach -> tab Luyen tap -> bo loc skill Drill -> mo Drill ZH.
   SR gia: hang doi transcript w.__srTx (nhu test_v119_pron_diag.js). */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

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
  class FakeSR { start() { const self = this; setTimeout(() => { if (self.onresult) self.onresult({ results: [[{ transcript: "" }]] }); }, 10); } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71);
  w.__supabaseReady = Promise.resolve(null);
  return w;
}
/* Stub SR theo hang doi transcript (ghi lai lang SR dung — kiem tra zh-CN/ko-KR). */
function stubSr(w) {
  w.__srTx = []; w.__srLang = null;
  w.SpeechRecognition = function () {
    const self = this;
    this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
    this.start = function () {
      w.__srLang = self.lang;
      setTimeout(function () {
        const tx = w.__srTx.length ? w.__srTx.shift() : "";
        if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] });
      }, 0);
    };
    this.stop = function () {};
  };
  w.webkitSpeechRecognition = w.SpeechRecognition;
}
async function land(w) {
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await wait(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR", e.message); }
  await wait(50);
}
function switchTrack(w, t) { const b = w.document.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }
function clickTab(w, tab) { const b = w.document.querySelector('[data-tab="' + tab + '"]'); if (!b) return false; b.click(); return true; }

(async function () {
  const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  check("cache v163 trong sw.js; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);

  /* ===== A. Nut Drill tren hang video + mo Drill tu video VOA (EN) ===== */
  const w = loadWindow(); stubSr(w); await land(w);
  check("videoFormatStatusHTML co 5 nut, co nut Drill", (function () { const h = w.eval("videoFormatStatusHTML({key:'voa-break-the-news',kind:'giaitri'})"); return (h.match(/data-vkind/g) || []).length === 5 && h.indexOf('data-vkind="drill"') >= 0 && h.indexOf("Đã có đủ 5 dạng bài thật") >= 0; })());
  check("SR lang theo track: en en-US, tc en-US (SUA W1-INT: EN giong My), zh zh-CN, tp ko-KR",
    w.eval("drillSrLang('en')") === "en-US" && w.eval("drillSrLang('tc')") === "en-US" &&
    w.eval("drillSrLang('zh')") === "zh-CN" && w.eval("drillSrLang('tp')") === "ko-KR");
  check("bo loc 4 track deu co skill Drill",
    ["en", "zh", "tc", "tp"].every(function (tr) { return w.eval("pfSkillOptions('" + tr + "').indexOf('Drill')") >= 0; }));
  check("pfBuildItems moi track co dung 1 muc Drill",
    ["IELTS", "HSK", "TOEIC", "TOPIK"].every(function (ex) { return w.eval("pfBuildItems('" + ex + "').filter(function(it){return it.skill==='Drill';}).length") === 1; }));
  check("chon nguon Drill: EN co video + nhieu bai doc du 5 cau",
    w.eval("drillVideoOptions('en').length") >= 1 && w.eval("drillReadOptions('en').length") >= 100 &&
    w.eval("drillReadOptions('zh').length") >= 50 && w.eval("drillReadOptions('tc').length") >= 50 &&
    w.eval("drillReadOptions('tp').length") >= 40);

  w.eval("go('practice')"); await wait(150);
  /* SUA 13/12 v300 N4: the video VOA o cum Giai tri G5 bi park luc mo tab — mo cum truoc roi moi tim nut Drill. */
  (function () { var c = w.document.querySelector('#app details.g1-cluster[data-g6="G5"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
  const drBtn = w.document.querySelector('#u7PlayCardPractice [data-vvideo="voa-break-the-news"][data-vkind="drill"]')
    || w.document.querySelector('[data-vvideo="voa-break-the-news"][data-vkind="drill"]');
  check("tim thay nut Drill tren the video VOA o tab Luyen tap", !!drBtn);
  if (!drBtn) { console.log("TONG V157 DRILL: " + (total - fails) + " PASS, " + fails + " FAIL / " + total); process.exit(1); }
  drBtn.click(); await wait(60);
  const s0 = w.eval("VIDEO_LINES['voa-break-the-news'][0].en");
  const s1 = w.eval("VIDEO_LINES['voa-break-the-news'][1].en");
  check("man Drill hien cau mau 1 + nut nghe + nut doc to + nut Tiep tuc",
    appTxt(w).indexOf(s0) >= 0 && !!q(w, "#drSpeak") && !!q(w, "#drPlay") && !!q(w, "#drSlow") && !!q(w, "#drSkip") && appTxt(w).indexOf("Tiếp tục →") >= 0);
  check("man Drill EN o che do noi (co mic + SR)", w.eval("drillMode(curLesson)") === "speak");
  check("phien Drill EN co 5 cau tu phu de that", w.eval("curLesson.drillSents && curLesson.drillSents.length") === 5);

  /* ===== B. Doc sai -> lap dung cau do; doc dung -> sang cau sau ===== */
  w.__srTx = ["hoan toan sai cau nay"];
  click(w, "#drSpeak"); await wait(80);
  check("doc sai: van o cau 1/5, dem lap = 1, hien 'Máy chưa nghe ra' + sang luot 2 chi 1 loi (v163 P1)",
    appTxt(w).indexOf("Câu 1/5") >= 0 && w.eval("curLesson.drillTries[0]") === 1 && appTxt(w).indexOf("Máy chưa nghe ra đúng câu này") >= 0 && appTxt(w).indexOf("Lượt 2/3") >= 0);
  check("doc sai: hien cau may nghe duoc", appTxt(w).indexOf("hoan toan sai cau nay") >= 0);
  const drErr = w.eval("p3FirstErr(" + JSON.stringify(s0) + ", 'hoan toan sai cau nay', 'en').word");
  w.__srTx = [drErr];
  click(w, "#drSpeak"); await wait(80);
  check("doc dung tu loi luot 2: sang luot 3, van o cau 1/5, luot 2 khong tinh lap (v163 P1)",
    appTxt(w).indexOf("Lượt 3/3") >= 0 && appTxt(w).indexOf("Câu 1/5") >= 0 && w.eval("curLesson.drillTries[0]") === 1);
  w.__srTx = [s0];
  click(w, "#drSpeak"); await wait(80);
  check("doc dung: sang cau 2/5, hien cau 2", appTxt(w).indexOf("Câu 2/5") >= 0 && appTxt(w).indexOf(s1) >= 0);
  check("cau 1 dung o lan 2 nen khong tinh dung ngay lan dau", w.eval("curLesson.drillFirst") === 0);
  for (let i = 1; i < 5; i++) {
    const si = w.eval("VIDEO_LINES['voa-break-the-news'][" + i + "].en");
    w.__srTx = [si];
    click(w, "#drSpeak"); await wait(80); /* v163 P1: luot 1 dung -> sang luot 3 */
    w.__srTx = [si];
    click(w, "#drSpeak"); await wait(80); /* v163 P1: luot 3 dung -> sang cau sau */
  }
  check("het 5 cau: man tong ket", appTxt(w).indexOf("Xong lượt Drill!") >= 0);
  check("tong ket: dung ngay lan dau 4/5 cau", appTxt(w).indexOf("Đúng ngay lần đầu: 4/5 câu") >= 0);
  check("tong ket: lap lai 1 lan", appTxt(w).indexOf("Lặp lại: 1 lần") >= 0);
  check("tong ket: cau lap nhieu nhat la cau 1 (2 lan)", appTxt(w).indexOf("Câu lặp nhiều nhất (2 lần)") >= 0 && appTxt(w).indexOf(s0) >= 0);
  check("cau lap nhieu nhat da vao So loi sai (fails=1, chuoi=0, hen mai)",
    w.eval("(function(){var ks=Object.keys(state.hard).filter(function(k){return k.indexOf('quiz:drill:video:voa-break-the-news:0')===0;});if(ks.length!==1)return false;var h=state.hard[ks[0]];return h.fails===1 && h.streak===0 && h.due===addDaysStr(todayStr(),1);})()"));
  check("phien Drill danh dau xong (skillDone drill:video:voa-break-the-news)",
    w.eval("!!(state.skillDone && state.skillDone['drill:video:voa-break-the-news'])"));

  /* ===== B2. Nut Tiep tuc: bo qua cau, sang cau sau ===== */
  click(w, "#drAgain"); await wait(60);
  check("lam lai: ve cau 1/5", appTxt(w).indexOf("Câu 1/5") >= 0);
  click(w, "#drSkip"); await wait(60);
  check("nut Tiep tuc: sang cau 2/5, dem bo qua = 1, khong tinh dung lan dau",
    appTxt(w).indexOf("Câu 2/5") >= 0 && w.eval("curLesson.drillSkipped") === 1 && w.eval("curLesson.drillFirst") === 0);

  /* ===== D. May khong mic -> che do nghe + go lai ===== */
  const w2 = loadWindow(); stubSr(w2); await land(w2);
  w2.eval("MR_HAS_AUDIO = false");
  w2.eval("go('practice')"); await wait(150);
  /* SUA 13/12 v300 N4: the video VOA o cum Giai tri G5 bi park luc mo tab — mo cum truoc roi moi tim nut Drill. */
  (function () { var c = w2.document.querySelector('#app details.g1-cluster[data-g6="G5"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w2.Event("toggle")); } })();
  const drBtn2 = w2.document.querySelector('[data-vvideo="voa-break-the-news"][data-vkind="drill"]');
  check("khong mic: tim thay nut Drill", !!drBtn2);
  drBtn2.click(); await wait(60);
  check("khong mic: Drill chuyen che do go lai (co o nhap, khong nut doc to, co ghi chu)",
    !!q(w2, "#drType") && !q(w2, "#drSpeak") && appTxt(w2).indexOf("không có mic") >= 0);
  check("khong mic: nut Tiep tuc van co", !!q(w2, "#drSkip"));
  const inp = q(w2, "#drType"); inp.value = "sai hoan toan";
  click(w2, "#drCheck"); await wait(60);
  check("go sai: van o cau 1/5, hien cau da go + sang luot 2 chi 1 loi (v163 P1)", appTxt(w2).indexOf("Câu 1/5") >= 0 && appTxt(w2).indexOf("sai hoan toan") >= 0 && appTxt(w2).indexOf("Lượt 2/3") >= 0);
  const s0b = w2.eval("VIDEO_LINES['voa-break-the-news'][0].en");
  const drErr2 = w2.eval("p3FirstErr(" + JSON.stringify(s0b) + ", 'sai hoan toan', 'en').word");
  q(w2, "#drType").value = drErr2;
  click(w2, "#drCheck"); await wait(60);
  check("go dung tu loi luot 2: sang luot 3, van o cau 1/5 (v163 P1)", appTxt(w2).indexOf("Lượt 3/3") >= 0 && appTxt(w2).indexOf("Câu 1/5") >= 0);
  q(w2, "#drType").value = s0b;
  click(w2, "#drCheck"); await wait(60);
  check("go dung: sang cau 2/5", appTxt(w2).indexOf("Câu 2/5") >= 0);

  /* ===== E. ZH: mo Drill tu bo loc Luyen tap, SR zh-CN ===== */
  const w3 = loadWindow(); stubSr(w3); await land(w3);
  check("chuyen duoc sang track ZH", switchTrack(w3, "zh"));
  await wait(80);
  check("tab Luyen tap ZH mo duoc", clickTab(w3, "practice"));
  await wait(150);
  const sel = w3.document.querySelector("#pfSkill");
  check("bo loc ZH hien Drill", !!sel && Array.prototype.map.call(sel.options, function (o) { return o.value; }).indexOf("Drill") >= 0);
  sel.value = "Drill";
  w3.document.querySelector("#pfGo").click(); await wait(100);
  const res = w3.document.querySelector("#pfResults");
  check("loc Drill ZH tra dung 1 bai", !!res && res.textContent.indexOf("Tìm thấy 1 bài") >= 0);
  const rb = res.querySelector("button");
  check("ket qua loc Drill ZH co nut bam", !!rb);
  rb.click(); await wait(80);
  check("mo Drill tu bo loc: man chon nguon cau", appTxt(w3).indexOf("Chọn video có phụ đề thật") >= 0);
  const zhBtn = w3.document.querySelector('[data-drillvideo="zh-e10"]');
  check("man chon nguon co video zh-e10", !!zhBtn);
  zhBtn.click(); await wait(60);
  const z0 = w3.eval("VIDEO_LINES['zh-e10'][0].en");
  check("Drill ZH hien cau mau tieng Trung dau tien", appTxt(w3).indexOf(z0) >= 0);
  check("Drill ZH dung track zh + SR zh-CN", w3.eval("curLesson.track") === "zh" && w3.eval("drillSrLang(curLesson.track)") === "zh-CN");
  w3.__srTx = [z0];
  click(w3, "#drSpeak"); await wait(80);
  check("Drill ZH doc dung cau 1 luot 1 (SR zh-CN): sang luot 3 (v163 P1)", appTxt(w3).indexOf("Lượt 3/3") >= 0 && w3.__srLang === "zh-CN");
  w3.__srTx = [z0];
  click(w3, "#drSpeak"); await wait(80);
  check("Drill ZH doc dung cau 1 luot 3 -> sang cau 2", appTxt(w3).indexOf("Câu 2/5") >= 0 && w3.__srLang === "zh-CN");

  console.log("\nTONG V157 DRILL: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails === 0 ? 0 : 1);
})();