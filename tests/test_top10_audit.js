// Test ra soat 10 uu tien hang dau: muc da co thi khang dinh van con, muc moi lam thi khang dinh hanh vi moi.
// Harness theo mau test_practice_exam.js: jsdom + eval inline, localStorage seed.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
/* SUA 13/12 v300 N4: tab Luyen tap lazy park/restore theo cum G1–G6 — mo het 6 cum truoc khi doc/dem/bam noi dung trong cum. */
function openAllPracticeClusters(w) { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); }
function click(w, sel) { const el = w.document.querySelector(sel); if (el) el.click(); return el; }
function clickBtnText(w, txt) { const btns = [...w.document.querySelectorAll("button")]; const b = btns.find(x => (x.textContent || "").trim() === txt); if (b) b.click(); return b; }

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return {
    open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  };
}
function loadWindow(seed) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", seed || JSON.stringify({ xp: 0, hard: {}, progress: {}, cards: {}, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake";
  w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeSR { constructor() { this.started = false; } start() { this.started = true; } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8"); /* (v304 A3) nap tu cay that — truoc do nap ban cu 16/11 o english-web-standalone, do nham cay v303 */
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  w.__supabaseReady = Promise.resolve(null);
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

(async function main() {
  // 1. ai-tutor: chat/writing/speaking da co (kiem tra source) + explain/fix/grammar moi noi dung mode that.
  {
    const src = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
    check("T1a client goi ai-tutor mode chat/writing/speaking", src.includes('mode: "chat"') && src.includes('mode: "writing"') && src.includes('mode: "speaking"'));
    check("T1b co ham callAiTutorMode + nut explain/fix/grammar", src.includes("callAiTutorMode") && src.includes("tutorExplainBtn") && src.includes("tutorFixBtn") && src.includes("gramOldAi"));
    const w = loadWindow();
    let captured = null;
    w.__supabaseReady = Promise.resolve({ auth: { getSession: () => Promise.resolve({ data: { session: { access_token: "tok" } } }) } });
    w.fetch = (url, opts) => { try { captured = JSON.parse(opts.body); } catch (e) {} return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Giai thich xong" }) }); };
    let out = null;
    try { out = await w.eval("callAiTutorMode('explain','giai thich thi hien tai don')"); } catch (e) { out = "ERR:" + e; }
    check("T1c explain gui dung mode explain + nhan reply", captured && captured.mode === "explain" && out === "Giai thich xong", JSON.stringify(captured) + " / " + out);
    captured = null;
    try { out = await w.eval("callAiTutorMode('fix','I go yesterday')"); } catch (e) { out = "ERR:" + e; }
    check("T1d fix gui dung mode fix", captured && captured.mode === "fix");
    // chua dang nhap thi tu choi ro rang, khong bia tra loi
    const w2 = loadWindow();
    let errMsg = "";
    try { await w2.eval("callAiTutorMode('grammar','x')"); } catch (e) { errMsg = String(e); }
    check("T1e chua dang nhap: tu choi ro, khong goi mang", /đăng nhập/.test(errMsg), errMsg);
  }
  // 2. Cham phat am tung tu 3 mau + % tung tu (may chu chi tra nhi phan theo tu).
  {
    const w = loadWindow();
    const html = w.eval("pronWordChipsHTML([{word:'cat',ok:true},{word:'dog',ok:false}], [{word:'dog',ipa:'/dɒɡ/'}])");
    check("T2a chip tu dung: xanh + 100%", html.includes("cat") && html.includes("100%") && html.includes("ai-seg-green"));
    check("T2b chip tu sai: do + 0% + IPA", html.includes("dog") && html.includes("0%") && html.includes("ai-seg-red") && html.includes("/dɒɡ/"));
    check("T2c chip rong tra ve rong", w.eval("pronWordChipsHTML([], null)") === "");
    const src = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
    check("T2d mrFinishAudio + phPracticeFinish deu gan chip tung tu", src.includes("pronWordChipsHTML(r.words") && src.includes("pronWordChipsHTML(MR.lastPronWords"));
  }
  // 3. GỠ GAME 04/11 (lệnh Bùi 21:51): 2 game v58 + kỷ lục riêng đã gỡ.
  {
    const w = loadWindow();
    w.eval("go('practice')");
    const tiles = w.document.querySelectorAll("[data-gamebtn]");
    check("T3a Luyện tập không còn nút game nào", tiles.length === 0, "got " + tiles.length);
    check("T3b flipLevelPairs không còn định nghĩa", w.eval("typeof flipLevelPairs") === "undefined");
    check("T3c wfFallMs không còn định nghĩa", w.eval("typeof wfFallMs") === "undefined");
    check("T3d fmBuildWords không còn định nghĩa", w.eval("typeof fmBuildWords") === "undefined");
    check("T3e wfBuildWords không còn định nghĩa", w.eval("typeof wfBuildWords") === "undefined");
    w.eval("openLesson({ type: 'game', gameId: 'flipmatch' })");
    check("T3f mở game flipmatch cũ không còn vào game (curLesson null, không #fmStart)", w.eval("curLesson") === null && !w.document.querySelector("#fmStart"));
    const ww = loadWindow();
    ww.eval("openLesson({ type: 'game', gameId: 'wordfall' })");
    check("T3g mở game wordfall cũ không còn vào game (curLesson null, không #wfStart)", ww.eval("curLesson") === null && !ww.document.querySelector("#wfStart"));
  }
  // 4. Go cau 2 che do + 3 pha.
  {
    const w = loadWindow();
    w.eval("go('practice')");
    openAllPracticeClusters(w);
    check("T4a co nut Go cau Co ban + Nang cao", !!w.document.querySelector('[data-typingmode="coban"]') && !!w.document.querySelector('[data-typingmode="nangcao"]'));
    check("T4b typingSets co ban chi lay Band 5.x", w.eval("typingSets('coban').every(function(s){ return (s.level||'').indexOf('5,') >= 0 || (s.level||'').indexOf('5.') >= 0; })") && w.eval("typingSets('coban').length") > 0);
    check("T4c typingSets nang cao chi lay Band 6+/7+", w.eval("typingSets('nangcao').every(function(s){ return (s.level||'').indexOf('6,') >= 0 || (s.level||'').indexOf('7,') >= 0 || (s.level||'').indexOf('6.') >= 0 || (s.level||'').indexOf('7.') >= 0; })") && w.eval("typingSets('nangcao').length") > 0);
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({ type: 'skillTyping', mode: 'coban' })");
    // Dot sua 7 diem Duolingo: mo chi co mode thi vao thang ly thuyet bo ke tiep, khong qua picker.
    check("T4d mo Go cau vao thang ly thuyet bo ke tiep", !!w.document.querySelector("#tpTheoryGo"));
    { const th = w.document.querySelector("#tpTheoryGo"); if (th) th.click(); }
    const sents = w.eval("typingSets('coban')[0].sentences");
    for (let i = 0; i < sents.length; i++) {
      const inp = w.document.querySelector("#tpInp");
      if (!inp) break;
      inp.value = sents[i];
      const chk = w.document.querySelector("#tpCheck");
      if (chk) chk.click();
    }
    check("T4e go het Pha 1: tom tat + nut Sang Pha 2", appTxt(w).includes("Xong Pha 1") && !!w.document.querySelector("#tpNextPhase"), appTxt(w).slice(0, 200));
    const nx = w.document.querySelector("#tpNextPhase");
    if (nx) nx.click();
    check("T4f sang Pha 2: hien nut Nghe mau, khong hien cau mau", !!w.document.querySelector("#tpHear") && !appTxt(w).includes(sents[0]), appTxt(w).slice(0, 200));
  }
  // 5. Writing 3 buoc (da co).
  {
    const w = loadWindow();
    w.eval("go('practice')");
    openAllPracticeClusters(w);
    check("T5a Luyen tap mo ta dung Writing 3 buoc", appTxt(w).includes("AI chấm 4 tiêu chí + đối chiếu bài mẫu 2 cột"));
    const src = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
    check("T5b code Viet luu aiBand (band chi tu AI)", src.includes("aiBand"));
  }
  // 6. Thi thu dung format 4.5/5.5/6.5/7.5+.
  {
    const w = loadWindow();
    const mr = w.eval("buildMockRun('5.5')");
    check("T6a thi thu Nghe du 40 cau", mr.listen.n === 40, "got " + mr.listen.n);
    check("T6b thi thu Doc du 3 bai", mr.read.passages.length === 3, "got " + mr.read.passages.length);
    check("T6c thi thu Viet Task 1+2 + Noi Part 1-2-3", !!mr.write.t1 && !!mr.write.t2 && mr.speak.scripts.length === 3);
    w.eval("go('practice')");
    openAllPracticeClusters(w);
    check("T6d Luyen tap co 4 nut thi thu 4.5/5.5/6.5/7.5+", ["4.5", "5.5", "6.5", "7.5"].every(function (m) { return !!w.document.querySelector('[data-mocktest="' + m + '"]'); }));
  }
  // 7. Buoi On diem yeu tu sinh.
  {
    const w = loadWindow();
    w.eval("state.hard['quiz:test:0'] = { kind: 'quiz', lesson: 'test', qi: 0, q: 'Cau sai mau?', options: ['A dung', 'B sai'], a: 0, why: 'Vi A dung.', streak: 0, level: 0, fails: 3, due: '2020-01-01' };");
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({ type: 'weakSession' })");
    check("T7a buoi on tu sinh lay cau sai nhieu nhat len dau", appTxt(w).includes("Cau sai mau?") && appTxt(w).includes("Đã sai 3 lần"), appTxt(w).slice(0, 200));
    const okBtn = [...w.document.querySelectorAll("[data-wi]")].find(b => +b.dataset.wi === 0);
    if (okBtn) okBtn.click();
    check("T7b tra loi dung: hien dap an + nut Cau tiep theo", !!w.document.querySelector("#wsNext") && w.document.querySelector("#wsNext").style.display !== "none");
    const w2 = loadWindow();
    w2.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({ type: 'weakSession' })");
    check("T7c khong co cau den han: bao ro, khong bia buoi on", appTxt(w2).includes("chưa có câu sai đến hạn"));
    const w3 = loadWindow();
    w3.eval("go('review')");
    check("T7d tab On tap co nut Luyen diem yeu cua toi (v304 S2: 'On diem yeu' doi tu Luyen tap sang tab On tap — hang #s2WeakRow, nut [data-s2weak] mo buoi on yeu)", !!w3.document.querySelector("[data-s2weak]") && !!w3.document.querySelector("#s2WeakRow"));
  }
  // 8. Chan doan phat am dau vao v119: EN/ZH/TC 12 mau, TP 25 mau (v176 S2), cung cach cham SR nhi phan.
  {
    const w = loadWindow();
    check("T8a pronDiagScore: nghe dung tu = 100, sai = 0 (EN tach tu, ZH/TP so khop chuoi)", w.eval("pronDiagScore('I saw a man','man','en')") === 100 && w.eval("pronDiagScore('hello','man','en')") === 0 && w.eval("pronDiagScore('你好','你好','zh')") === 100 && w.eval("pronDiagScore('你','你好','zh')") === 0 && w.eval("pronDiagScore('밥','밥','tp')") === 100);
    check("T8b so mau chan doan theo thiet ke tung track (EN/ZH 12, TC 20, TP 25 — v176 S2; SUA 29/11 v266 W4: TC 12->20)", w.eval("PRON_DIAG_SETS.en.length") === 12 && w.eval("PRON_DIAG_SETS.zh.length") === 12 && w.eval("PRON_DIAG_SETS.tc.length") === 20 && w.eval("PRON_DIAG_SETS.tp.length") === 25);
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({ type: 'pronEntry' })");
    check("T8c mo chan doan dau vao: mau 1 + nut Ghi am", appTxt(w).includes("think") && !!w.document.querySelector("#pdRec"));
    w.eval("(function(){ var good=['think','this','she','measure','sheep','ship']; for (var i=0;i<12;i++){ pronDiagOnResult(curLesson,'en', i<6 ? good[i] : 'hello'); var nx = document.querySelector('#pdNext'); if (nx) nx.click(); } })();");
    check("T8d xong chan doan: goi y am yeu (toi da 5) + luu state.pronDiag", appTxt(w).includes("Âm nên học trước") && !!w.eval("state.pronDiag && state.pronDiag.en") && w.eval("state.pronDiag.en.weak.length") === 5, appTxt(w).slice(0, 300));
    const w2 = loadWindow();
    w2.eval("go('practice')");
    check("T8e trang phat am co nut kiem tra dau vao (qua step pron1)", (() => { w2.eval("openLessonFor(stepById('pron1'))"); return !!w2.document.querySelector("#phEntryBtn"); })());
  }
  // 9. Danh gia muc do /100 tung ky nang.
  {
    const w = loadWindow();
    w.eval("if (!state.skillDone) state.skillDone = {}; state.skillDone['read:0'] = true; state.skillDone['listen:0'] = true; state.skillDone['write:0'] = true;");
    w.eval("go('mine')");
    const t = appTxt(w);
    check("T9a Cua toi co bang muc do tung ky nang /100", t.includes("Mức độ từng kỹ năng"));
    check("T9b bang co du Doc/Nghe/Noi/Viet/Go cau/Ngu phap kho cu", ["Đọc:", "Nghe ngắn:", "Nói:", "Viết:", "Gõ câu:", "Ngữ pháp kho cũ:"].every(function (s) { return t.includes(s); }), t.slice(t.indexOf("Mức độ từng kỹ năng"), t.indexOf("Mức độ từng kỹ năng") + 400));
    check("T9c Doc dem dung 1 bai da xong", t.includes("Đọc: 1/"));
  }
  // 10. Khoi phuc kho cu theo thu tu.
  {
    const w = loadWindow();
    w.eval("go('practice')");
    openAllPracticeClusters(w);
    const t = appTxt(w);
    check("T10a Luyen tap co Doc/Nghe/Noi/Viet/Nhap vai", t.includes("Đọc —") && t.includes("Nghe —") && t.includes("Nói —") && t.includes("Viết —") && t.includes("Nhập vai"));
    const gramBtns = w.document.querySelectorAll("[data-skillgramold]");
    check("T10b kho ngu phap cu du so tram", gramBtns.length === w.eval("__TEST_CONTENT.grammar.length") && gramBtns.length > 0, "got " + gramBtns.length);
    const g0 = w.document.querySelector("[data-skillgramold]");
    if (g0) g0.click();
    check("T10c mo tram cu: hien hook + nut Vao luyen tap", appTxt(w).includes("Vào luyện tập") && !!w.document.querySelector("#gramOldStart"), appTxt(w).slice(0, 200));
    const gs = w.document.querySelector("#gramOldStart");
    if (gs) gs.click();
    check("T10d tram cu vao quiz: hien cau hoi trac nghiem", w.document.querySelectorAll("#quizBox .q-opt, #quizSlot .q-opt").length > 0 || appTxt(w).includes("Câu 1"), appTxt(w).slice(0, 200));
    const w2 = loadWindow();
    check("T10e kho tu vung cu van dung (renderVocab co CONTENT.vocab)", fs.readFileSync(path.join(DIR, "index.html"), "utf8").includes("CONTENT.vocab"));
  }
  // Luat chung: khong dua tu danh gia tro lai, khong chu cai/hinh ve cu.
  {
    const src = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
    check("L1 khong co selfAssessHTML/selfBandOf/wireSelfAssess", !src.includes("selfAssessHTML") && !src.includes("selfBandOf") && !src.includes("wireSelfAssess"));
    check("L2 khong co chu cai/hinh ve cu", !src.includes("26 chữ cái") && !src.includes("Jack Hartmann") && !src.includes("renderAz") && !src.includes(".ph-anim") && !src.includes("Mặt cắt bên") && !src.includes("Tôi không biết"));
  }
  console.log("\n== TỔNG TOP10 AUDIT: " + (total - fails) + " PASS / " + fails + " FAIL / " + total + " ==");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("ERROR:", e && e.stack || e); process.exit(1); });
