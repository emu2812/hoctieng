/* v158: S19 PHAN 3/3 — BAI TAP VIET CAU TU DO (P4).
   P4 (KE_HOACH_HOC_TU_MOI_NOI.md §11, mau bai ngu phap kieu Murphy + Babbel):
   bai ngu phap: tinh huong -> cong thuc -> khi nao dung -> dong thoi gian ->
   so sanh de nham -> bai tap kiem soat -> TU DO. Viet cau tu do la buoc cuoi:
   sau bai tap kiem soat, nguoi hoc tu viet 1 cau moi dung dung mau vua hoc.
   Khung 3 buoc theo dung khung Viet da co (renderSkillWrite): (1) viet cau ->
   (2) tu cham 3 tieu chi + doi chieu cau mau 2 cot (khong VIP: khong goi AI,
   khong band may; VIP: AI cham 4 tieu chi) -> (3) viet lai ban sua, luu ca hai.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v158_free_sentence_writing.js
   Duong nguoi dung that: khach -> bai ngu phap EN -> lam xong 8 cau kiem soat
   -> bam "Viet cau tu do"; khach -> bai ngu phap ZH -> bam nut tu do; TP/TC:
   nut tu do tren man ngu phap; tab Luyen tap -> bo loc "Viet cau" -> chon mau. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.prototype.slice.call(w.document.querySelectorAll(sel)); }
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
async function land(w) {
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await wait(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR", e.message); }
  await wait(50);
}
function switchTrack(w, t) { const b = w.document.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }

(async function () {
  const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  check("cache v158 trong sw.js; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);

  const w = loadWindow(); await land(w);

  /* ===== A. Nguon mau 4 track + bo loc ===== */
  check("freeWriteSrcFor EN(0): dung mau, co cau mau Lam mau (SUA 13/12 v300 D: RB_NEW_GRAMMAR[0] viet lai — mau nay la 'Cô giáo hỏi: Tell me about you. Bạn đáp bằng 3 câu vừa nghe...', khong con 'I am Nam')", (function () {
    const s = w.eval("freeWriteSrcFor('en', 0)");
    return s && s.title === "Tôi là... (I am...)" && s.model.indexOf("Tell me about you") >= 0 && s.modelVi.indexOf("Hãy kể về bạn") >= 0 && s.key === "fw:en:gramNew:0";
  })());
  check("freeWriteSrcFor ZH(0): mau 了, cau mau la vi du dau tien", (function () {
    const s = w.eval("freeWriteSrcFor('zh', 0)");
    return s && s.title.indexOf("了") >= 0 && s.model.indexOf("我昨天买了一本书") >= 0 && s.key === "fw:zh:zhGram:0";
  })());
  check("freeWriteSrcFor TC(0): tach dung cau vi du dau tien tu explain", (function () {
    const s = w.eval("freeWriteSrcFor('tc', 0)");
    return s && s.model === "I write to confirm the meeting." && s.modelVi === "Tôi viết để xác nhận cuộc họp." && s.key === "fw:tc:tcGram:0";
  })());
  check("freeWriteSrcFor TP(0): tach dung cau vi du dau tien tu explain", (function () {
    const s = w.eval("freeWriteSrcFor('tp', 0)");
    return s && s.model === "저는 학생입니다." && s.modelVi === "Tôi là học sinh." && s.key === "fw:tp:tpGram:0";
  })());
  check("freeWriteSrcFor sai chi so tra null", w.eval("freeWriteSrcFor('en', 9999)") === null && w.eval("freeWriteSrcFor('zh', -1)") === null);
  check("bo loc 4 track deu co skill Viết câu", ["en", "zh", "tc", "tp"].every(function (tr) { return w.eval("pfSkillOptions('" + tr + "').indexOf('Viết câu')") >= 0; }));
  check("pfBuildItems moi exam co dung 1 muc Viết câu", ["IELTS", "HSK", "TOEIC", "TOPIK"].every(function (ex) { return w.eval("pfBuildItems('" + ex + "').filter(function(it){return it.skill==='Viết câu';}).length") === 1; }));

  /* ===== B. Luong EN day du 3 buoc (khach, khong VIP) ===== */
  w.eval("openLesson({type:'grammar', gIdx:0})"); await wait(60);
  check("man ly thuyet ngu phap EN hien dung tram + nut Vao luyen tap", appTxt(w).indexOf("Tôi là... (I am...)") >= 0 && !!q(w, "#gramStart"));
  click(w, "#gramStart"); await wait(60);
  let answered = 0;
  for (let i = 0; i < 8; i++) {
    const qi = w.eval("curLesson.qi") || 0;
    const a = w.eval("RB_NEW_GRAMMAR[0].quiz[" + qi + "].a");
    const b = qa(w, "#quizBox .q-opt").filter(function (x) { return +x.dataset.i === a; })[0];
    if (!b) break;
    b.click(); await wait(20);
    const nx = q(w, "#quizNext"); if (!nx) break; nx.click(); await wait(20);
    answered++;
  }
  check("lam xong 8 cau kiem soat EN", answered === 8);
  check("man tong ket quiz EN co nut Viết câu tự do", !!q(w, "#gramFreeWrite") && appTxt(w).indexOf("Viết câu tự do") >= 0);
  click(w, "#gramFreeWrite"); await wait(60);
  check("buoc 1: hien dung tinh huong + mau + o viet + nut Tu cham (khong VIP)",
    appTxt(w).indexOf("Muốn giới thiệu mình") >= 0 && appTxt(w).indexOf("Tôi là... (I am...)") >= 0 &&
    !!q(w, "#fwDraft") && !!q(w, "#fwNext1") && appTxt(w).indexOf("Tự chấm") >= 0);
  q(w, "#fwDraft").value = "I am a teacher.";
  click(w, "#fwNext1"); await wait(60);
  check("buoc 2 (khong VIP): 3 tieu chi tu cham + cau mau 2 cot + thong bao AI chi VIP + KHONG co nut AI",
    qa(w, "[data-fwcrit]").length === 3 && appTxt(w).indexOf("Trật tự từ đúng") >= 0 &&
    appTxt(w).indexOf("Tell me about you") >= 0 && appTxt(w).indexOf("AI chấm 4 tiêu chí chỉ mở cho tài khoản VIP") >= 0 &&
    !q(w, "#fwAiBtn")); /* SUA 13/12 v300 D: cau mau 2 cot nay la 'Tell me about you', khong con 'I am Nam' */
  click(w, "#fwNext2"); await wait(60);
  check("chua tich du 3 tieu chi thi khong sang buoc 3", !!q(w, "#fwNext2") && w.eval("curLesson.fwStep") === 1);
  qa(w, "[data-fwcrit]").forEach(function (cb) { cb.checked = true; cb.dispatchEvent(new w.Event("change", { bubbles: true })); });
  click(w, "#fwNext2"); await wait(60);
  check("tich du 3 tieu chi thi sang buoc 3, o viet lai co san cau goc",
    w.eval("curLesson.fwStep") === 2 && !!q(w, "#fwRewrite") && q(w, "#fwRewrite").value === "I am a teacher.");
  q(w, "#fwRewrite").value = "I am a happy teacher.";
  click(w, "#fwSave"); await wait(60);
  check("buoc tong ket: hien ca 2 ban + nhan Tu danh gia, khong band may",
    appTxt(w).indexOf("I am a teacher.") >= 0 && appTxt(w).indexOf("I am a happy teacher.") >= 0 &&
    appTxt(w).indexOf("Tự đánh giá") >= 0 && appTxt(w).indexOf("Bạn đã hoàn thành bài viết câu tự do") >= 0);
  check("ca hai ban da luu + danh dau xong",
    w.eval("state.freeWriteAttempts['fw:en:gramNew:0'] && state.freeWriteAttempts['fw:en:gramNew:0'].rewrite") === "I am a happy teacher." &&
    w.eval("state.freeWriteAttempts['fw:en:gramNew:0'].draft") === "I am a teacher." &&
    w.eval("state.freeWriteAttempts['fw:en:gramNew:0'].selfCheck") === true &&
    w.eval("!!(state.skillDone && state.skillDone['fw:en:gramNew:0'])") === true);
  check("lam lai tu buoc tong ket ve lai buoc 1", (function () { click(w, "#btnRedo"); return w.eval("curLesson.fwStep") === 0 && !!q(w, "#fwDraft"); })());

  /* ===== C. ZH: nut tu do sau quiz ngu phap, mo dung mau 了 ===== */
  switchTrack(w, "zh"); await wait(80);
  w.eval("openLesson({type:'zhGram', idx:0})"); await wait(60);
  check("man ly thuyet ngu phap ZH hien dung tram 了", appTxt(w).indexOf("了 — đã / rồi") >= 0 && !!q(w, "#zhGramStart"));
  click(w, "#zhGramStart"); await wait(60);
  let zGuard = 0;
  while (!q(w, "#zhGramFreeWrite") && zGuard < 12) {
    const qi = w.eval("curLesson.qi") || 0;
    const qq = w.eval("ZH_GRAMMAR[0].quiz[" + qi + "]");
    if (!qq) break;
    const right = qq.o[qq.a];
    const b = qa(w, "[data-zhq]").filter(function (x) { return x.textContent.trim() === right; })[0];
    if (!b) break;
    b.click(); await wait(20);
    const nx = q(w, "#zhQuizNext"); if (!nx) break; nx.click(); await wait(20);
    zGuard++;
  }
  check("man tong ket quiz ZH co nut Viết câu tự do", !!q(w, "#zhGramFreeWrite"));
  click(w, "#zhGramFreeWrite"); await wait(60);
  check("buoc 1 ZH: hien mau 了 + o viet (cau mau chi hien o buoc 2)",
    appTxt(w).indexOf("了 — đã / rồi") >= 0 && !!q(w, "#fwDraft"));
  q(w, "#fwDraft").value = "我昨天买了一本书。";
  click(w, "#fwNext1"); await wait(60);
  check("buoc 2 ZH: 3 tieu chi + cau mau vi du dau tien + khong nut AI", qa(w, "[data-fwcrit]").length === 3 && appTxt(w).indexOf("我昨天买了一本书") >= 0 && !q(w, "#fwAiBtn"));

  /* ===== D. TC + TP: nut tu do tren man ngu phap ===== */
  switchTrack(w, "tc"); await wait(80);
  const tcG = w.eval("TC_STAGES[0].steps.filter(function(s){return s[0]==='g';})[0]");
  w.eval("tcOpenStep('" + tcG + "','practice')"); await wait(60);
  check("man ly thuyet ngu phap TC hien dung tram (SUA 19/12 v308: buoc g dau chang 200 moi la g40, khong con g0 — lay ten theo buoc mo that, nhu mau TP)", appTxt(w).indexOf(w.eval("TC_GRAMMAR[" + tcG.slice(1) + "].name")) >= 0 && !!q(w, "#tcGramStart"));
  click(w, "#tcGramStart"); await wait(80);
  check("man quiz ngu phap TC co nut Viết câu tự do", !!q(w, "#tcFreeWriteBtn"));
  click(w, "#tcFreeWriteBtn"); await wait(60);
  check("nut TC mo dung bai viet cau tu do track tc (SUA 19/12 v308: buoc g dau chang 200 la g40 — cau mau dau tien cua g40 la 'I am Anna.', khong con cau cua g0 'I write to confirm the meeting.')", w.eval("curLesson.type") === "freeWrite" && w.eval("curLesson.track") === "tc" && !!q(w, "#fwDraft") && appTxt(w).indexOf("I am Anna.") >= 0);

  switchTrack(w, "tp"); await wait(80);
  const tpG = w.eval("(function(){for(var i=0;i<TP_STAGES.length;i++){for(var j=0;j<TP_STAGES[i].steps.length;j++){if(TP_STAGES[i].steps[j][0]==='g')return TP_STAGES[i].steps[j];}} return null;})()");
  check("tim duoc buoc ngu phap dau tien cua TOPIK (chang 0 khong co buoc g)", !!tpG);
  w.eval("tpOpenStep('" + tpG + "','practice')"); await wait(60);
  /* v173 F6: TP co man ly thuyet truoc (nhu TC) — bam "Vao luyen tap ->" de vao man quiz roi moi kiem nut Viet tu do. */
  click(w, "#tpGramStart"); await wait(80);
  check("man ngu phap TP co nut Viết câu tự do", !!q(w, "#tpFreeWriteBtn"));
  click(w, "#tpFreeWriteBtn"); await wait(60);
  check("nut TP mo dung bai viet cau tu do track tp", w.eval("curLesson.type") === "freeWrite" && w.eval("curLesson.track") === "tp" && !!q(w, "#fwDraft") && appTxt(w).indexOf(w.eval("TP_GRAMMAR[" + tpG.slice(1) + "].name")) >= 0);

  /* ===== E. Mo tu tab Luyen tap (bo loc Viết câu) -> chon mau ===== */
  w.eval("go('practice')"); await wait(150);
  const fwItem = w.eval("pfBuildItems('IELTS').filter(function(it){return it.skill==='Viết câu';})[0]");
  check("tim thay muc Viết câu trong pfBuildItems IELTS", !!fwItem);
  if (fwItem) { w.eval("pfBuildItems('IELTS').filter(function(it){return it.skill==='Viết câu';})[0].open()"); await wait(60); }
  check("man chon mau: liet ke du tram ngu phap EN", qa(w, "[data-fwpat]").length === w.eval("RB_NEW_GRAMMAR.length") && appTxt(w).indexOf("Chọn 1 mẫu ngữ pháp") >= 0);
  const pat0 = q(w, '[data-fwpat="0"]'); if (pat0) pat0.click(); await wait(60);
  check("chon mau 0 mo dung buoc 1 viet cau EN", !!q(w, "#fwDraft") && appTxt(w).indexOf("Tôi là... (I am...)") >= 0);

  console.log("TONG V158 FREE SENTENCE: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})();