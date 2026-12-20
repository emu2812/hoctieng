// v93 — PHAT AM KIEU ELSA (Chặng 3).
// Kiem khung ELSA moi:
//  - 44 am EN: moi am co video rieng + mo ta + hint khau hinh; khong am nao
//    thieu du lieu (neu thieu thi verdict phai ghi "can doi chieu giao trinh").
//  - % theo tung tu tu ket qua AI (100 neu nghe dung; <100 la uoc luong tu
//    ban ghi, khong phai % rieng cua may chu); khong co ket qua AI -> null.
//  - Loi theo tung am: Correct/Almost/Incorrect (+ "Chua do duoc" khi chua
//    co ket qua AI), kem huong dan dat luoi/ha mieng bang tieng Viet.
//  - Loi theo tung am tiet tieng Trung tu words[] + toneIssues[].
//  - Chuan dat 80: chi dat khi AI >= 80 VA guong >= 80; thieu mot trong hai
//    thi khong tinh dat. Khoa tuan tu phat am con nguyen.
//  - The tu vung EN + ZH mang du bo phat am + dong diem lan gan nhat
//    (chi hien khi do duoc, khong bia diem).
//  - Trinh duyet khong co nhan giong -> hien ro "chua do duoc tren may nay".
//  - sw.js da bump ielts-cache-v113.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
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
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
let total = 0, fails = 0;
function check(name, ok, info) { total++; if (!ok) { fails++; console.log("FAIL: " + name + (info !== undefined ? " | " + info : "")); } else console.log("ok: " + name); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function q(w, sel) { return w.document.querySelector(sel); }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function tick(ms) { return new Promise(r => setTimeout(r, ms)); }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function openPron(w) {
  click(w, '.tab[data-tab="roadmap"]');
  click(w, '[data-step="pron1"]');
  const nudge = w.document.querySelector("#nudgeModal");
  if (nudge && nudge.style.display === "flex") click(w, "#nudgeGo");
}
function openSound(w, sym) {
  const b = qa(w, ".ph-btn").find((x) => x.dataset.s === sym);
  if (!b) throw new Error("không thấy nút âm " + sym);
  b.click(); return b;
}

async function main() {
  /* ============ A: du lieu 44 am — du video + mo ta + hint khau hinh ============ */
  console.log("\n== A: du lieu 44 am ==");
  {
    const w = loadWindow();
    const n = w.eval("phAllOrder().length");
    check("A1 du 44 am", n === 44, "found " + n);
    const missing = w.eval("phAllOrder().filter(function(s){ var e = phEntry(s); var m = RB_MIRROR_TARGETS[s]; return !e || !e.w || !e.vid || !e.ex || !m || !m.hint; })");
    check("A2 moi am co tu vi du + video rieng + mo ta + hint khau hinh", missing.length === 0, JSON.stringify(missing));
    const vids = w.eval("phAllOrder().map(function(s){ return phEntry(s).vid; })");
    check("A3 44 video rieng biet (khong dung chung clip)", new Set(vids).size === 44, "distinct=" + new Set(vids).size);
    const noFallback = w.eval("phAllOrder().filter(function(s){ var v = elsaSoundVerdict(s, phEntry(s).w, null); return v.guide.join(' ').indexOf('cần đối chiếu giáo trình') >= 0; })");
    check("A4 huong dan sua am nao cung co du lieu that (khong am nao roi ve 'can doi chieu giao trinh')", noFallback.length === 0, JSON.stringify(noFallback));
    const noVidNote = w.eval("phAllOrder().filter(function(s){ return (RB_PH_ALL_EXAMPLES[s]||'') === ''; })");
    check("A5 moi am co tu vi du de AI doi chieu", noVidNote.length === 0, JSON.stringify(noVidNote));
  }

  /* ============ B: ham thuan ELSA ============ */
  console.log("\n== B: ham thuan ELSA ==");
  {
    const w = loadWindow();
    check("B1 elsaLev: giong het nhau = 1", w.eval("elsaLev('man','man')") === 1);
    check("B2 elsaLev: khac han ~ 0", w.eval("elsaLev('a','zzzzzz')") < 0.2, "got " + w.eval("elsaLev('a','zzzzzz')"));
    check("B3 elsaLev: rong = 0, ca hai rong = 1", w.eval("elsaLev('','x')") === 0 && w.eval("elsaLev('','')") === 1);
    check("B4 elsaWordPct: AI nghe dung tu -> 100%", w.eval("elsaWordPct('man', {words:[{word:'man',ok:true}], issues:[], transcript:'man'}).pct") === 100);
    check("B5 elsaWordPct: nghe sai 'men' thay 'man' -> uoc luong 67%, khong phai 0/100", w.eval("elsaWordPct('man', {words:[{word:'man',ok:false}], issues:[{word:'man',heard:'men'}], transcript:'men'}).pct") === 67, "got " + w.eval("elsaWordPct('man', {words:[{word:'man',ok:false}], issues:[{word:'man',heard:'men'}], transcript:'men'}).pct"));
    check("B6 elsaWordPct: khong co ket qua AI -> null (khong bia %)", w.eval("elsaWordPct('man', null).pct") === null);
    check("B7 elsaWordPct: nghe dung thi method 'ai', uoc luong thi 'est'", w.eval("elsaWordPct('man', {words:[{word:'man',ok:true}], issues:[], transcript:'man'}).method") === "ai" && w.eval("elsaWordPct('man', {words:[{word:'man',ok:false}], issues:[{word:'man',heard:'men'}], transcript:'men'}).method") === "est");
    const vCorrect = w.eval("elsaSoundVerdict('æ', 'man', {words:[{word:'man',ok:true}], issues:[], transcript:'man', score: 90})");
    check("B8 verdict: AI nghe dung tu -> Correct", vCorrect.level === "correct" && vCorrect.label.indexOf("Đúng") >= 0, JSON.stringify(vCorrect));
    const vWrongSound = w.eval("elsaSoundVerdict('æ', 'man', {words:[{word:'man',ok:false}], issues:[{word:'man',heard:'men',sound:'æ'}], transcript:'men', score: 30})");
    check("B9 verdict: may chu dinh vi loi dung o am /æ/ (sound == sym) -> Incorrect", vWrongSound.level === "incorrect" && vWrongSound.heard.indexOf("/æ/") >= 0, JSON.stringify(vWrongSound));
    const vElsewhere = w.eval("elsaSoundVerdict('æ', 'man', {words:[{word:'man',ok:false}], issues:[{word:'man',heard:'men',sound:'e'}], transcript:'men', score: 30})");
    check("B9b verdict: loi dinh vi o am khac /e/ (sound != sym) -> am nay Đúng + ghi ro loi o /e/", vElsewhere.level === "correct" && vElsewhere.heard.indexOf("/e/") >= 0, JSON.stringify(vElsewhere));
    const vAlmost = w.eval("elsaSoundVerdict('æ', 'man', {words:[{word:'man',ok:false}], issues:[{word:'man',heard:'men'}], transcript:'men', score: 70})");
    check("B10 verdict: nghe sai nhung gan (AI 70) -> Almost", vAlmost.level === "almost", JSON.stringify(vAlmost));
    const vNone = w.eval("elsaSoundVerdict('æ', 'man', null)");
    check("B11 verdict: chua co ket qua AI -> 'Chưa đo được', khong ket luan sai", vNone.level === "none" && vNone.label.indexOf("Chưa đo được") >= 0, JSON.stringify(vNone));
    check("B12 verdict nao cung co huong dan dat luoi/ha mieng tieng Viet", w.eval("elsaSoundVerdict('æ', 'man', {words:[{word:'man',ok:false}], issues:[{word:'man',heard:'men',sound:'e'}], transcript:'men', score: 30}).guide.join(' ')").includes("Nhìn miệng:") && w.eval("elsaSoundVerdict('æ', 'man', null).guide.join(' ')").includes("Cách đặt lưỡi/môi:"));
    const zhHtml = w.eval("elsaZhSyllableHTML({words:[{word:'你',ok:true},{word:'好',ok:false}], toneIssues:[{char:'好',pinyin:'hǎo',heardTone:1}], transcript:'你好', score: 70})");
    check("B13 am tiet Trung: chu dung -> Đúng, chu dung + thanh sai -> Thanh sai", zhHtml.includes("你 ✓ Đúng") && zhHtml.includes("好 ~ Thanh sai") && zhHtml.includes("bạn nói thanh 1"), zhHtml.slice(0, 200));
    const zhHtml2 = w.eval("elsaZhSyllableHTML({words:[{word:'你',ok:false}], toneIssues:[], transcript:'', score: 40})");
    check("B14 am tiet Trung: chu sai khong thanh sai -> Sai", zhHtml2.includes("你 ✗ Sai"), zhHtml2.slice(0, 200));
    check("B15 am tiet Trung: khong co du lieu AI -> 'Chưa đo được'", w.eval("elsaZhSyllableHTML(null)").includes("Chưa đo được"));
    const chipsOld = w.eval("pronWordChipsHTML([{word:'man',ok:true},{word:'cat',ok:false}], null)");
    check("B16 pronWordChipsHTML cu (khong aiRes): van 100/0 + ghi chu cu", chipsOld.includes("man ✓ 100%") && chipsOld.includes("cat ✗ 0%") && chipsOld.includes("100% hoặc 0%"), chipsOld.slice(0, 200));
    const chipsNew = w.eval("pronWordChipsHTML([{word:'man',ok:false}], [{word:'man',heard:'men'}], {words:[{word:'man',ok:false}], issues:[{word:'man',heard:'men'}], transcript:'men', score: 70})");
    check("B17 pronWordChipsHTML moi (co aiRes): % uoc luong + ghi ro khong phai % rieng cua may chu", chipsNew.includes("67%") && chipsNew.includes("không phải % riêng của máy chủ"), chipsNew.slice(0, 300));
  }

  /* ============ C: bai phat am EN — khung tap + ket qua ELSA ============ */
  console.log("\n== C: bai phat am EN ==");
  {
    const w = loadWindow();
    openPron(w);
    check("C1 man Phat am: du 44 nut am", qa(w, ".ph-btn").length === 44, "found " + qa(w, ".ph-btn").length);
    const sym = w.eval("phNextSym()");
    const exWord = w.eval("phEntry(phNextSym()).w");
    const exVid = w.eval("phEntry(phNextSym()).vid");
    openSound(w, sym);
    const segFrame = q(w, "#phSegFrame");
    check("C2 mo bai am hien tai: co video rieng dung am (iframe youtube-nocookie) + slot tap + vung ket qua", !!segFrame && (segFrame.getAttribute("src") || "").indexOf(exVid) >= 0 && !!q(w, "#phPracticeSlot") && !!q(w, "#phPracticeResult"), "src=" + (segFrame ? segFrame.getAttribute("src") : "?") + " vid=" + exVid);
    check("C3 bai am co nut Phat am de tap", !!q(w, "#phSpeakBtn"), "btn=" + txt(w, "#phSpeakBtn"));
    // Truong hop Almost: AI 70, guong 90, nghe sai "men" thay tu vi du,
    // may chu khong dinh vi am loi cu the -> gan dung theo diem AI.
    w.eval("MR.lastPronWords = [{word: '" + exWord + "', ok: false}]; MR.lastPronIssues = [{word: '" + exWord + "', heard: 'men'}]; MR.lastPronTranscript = 'men';");
    const rAlmost = w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, '" + sym + "', 70, 90)");
    const resA = txt(w, "#phPracticeResult") || "";
    check("C4 ket qua Almost (AI 70/guomg 90): verdict 'Gần đúng' + % tu + huong dan sua", resA.includes("Gần đúng") && resA.includes("Âm /" + sym + "/") && resA.includes("Nhìn miệng:") && q(w, "#phPracticeResult [data-elsa-verdict='almost']") !== null, resA.slice(0, 300));
    check("C5 Almost thi KHONG dat chuan (AI < 80)", rAlmost.ok === false, JSON.stringify(rAlmost));
    // Truong hop loi o am khac: may chu dinh vi loi o /e/, am dang hoc /m/
    // khong phai loi -> verdict am nay Đúng, nhung ca bai van chua dat (AI 70).
    w.eval("MR.lastPronWords = [{word: '" + exWord + "', ok: false}]; MR.lastPronIssues = [{word: '" + exWord + "', heard: 'men', sound: 'e', ipa: '/men/'}]; MR.lastPronTranscript = 'men';");
    const rElse = w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, '" + sym + "', 70, 90)");
    const resE = txt(w, "#phPracticeResult") || "";
    check("C4b loi o am khac: verdict am nay 'Đúng' + ghi ro loi o /e/, ca bai van chua dat", resE.includes("✓ Đúng") && resE.includes("/e/") && q(w, "#phPracticeResult [data-elsa-verdict='correct']") !== null && rElse.ok === false, resE.slice(0, 300));
    // Truong hop Correct: AI 85, guong 90, nghe dung. Chan phCompleteSound
    // de ket qua khong bi dieu huong mat truoc khi doc (test-only stub).
    w.eval("MR.lastPronWords = [{word: '" + exWord + "', ok: true}]; MR.lastPronIssues = []; MR.lastPronTranscript = '" + exWord + "'; window.__origComplete = phCompleteSound; phCompleteSound = function(){};");
    const rOk = w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, '" + sym + "', 85, 90)");
    const resO = txt(w, "#phPracticeResult") || "";
    w.eval("phCompleteSound = window.__origComplete;");
    check("C6 ket qua Correct (AI 85/guomg 90): verdict 'Đúng' + dat chuan", resO.includes("✓ Đúng") && q(w, "#phPracticeResult [data-elsa-verdict='correct']") !== null && rOk.ok === true, resO.slice(0, 200));
    // Truong hop chua co AI: khong bia % nao.
    const w2 = loadWindow();
    openPron(w2);
    const sym2 = w2.eval("phNextSym()");
    openSound(w2, sym2);
    w2.eval("MR.lastPronWords = null; MR.lastPronIssues = null; MR.lastPronTranscript = '';");
    const rNone = w2.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, '" + sym2 + "', null, 90)");
    const resN = txt(w2, "#phPracticeResult") || "";
    check("C7 chua co AI: verdict 'Chưa đo được', khong chip % gia, khong dat", resN.includes("Chưa đo được") && !q(w2, "#phPracticeResult [data-elsa-word]") && rNone.ok === false, resN.slice(0, 300));
  }

  /* ============ D: khoa tuan tu phat am con nguyen ============ */
  console.log("\n== D: khoa tuan tu ==");
  {
    const w = loadWindow();
    const cur = w.eval("phNextSym()");
    const order = w.eval("phAllOrder()");
    const next = order[order.indexOf(cur) + 1];
    check("D1 am dang hoc mo duoc", w.eval("phTryOpenSound('" + cur + "')") === true);
    check("D2 am chua toi bam vao khong mo + vao danh sach bo qua", w.eval("phTryOpenSound('" + next + "')") === false && (w.eval("state.phSkipped") || []).indexOf(next) >= 0, "skipped=" + JSON.stringify(w.eval("state.phSkipped")));
    check("D3 am chua toi van khoa (phOpenSym false)", w.eval("phOpenSym('" + next + "')") === false);
  }

  /* ============ E: chuan dat 80 (AI VA guong) ============ */
  console.log("\n== E: chuan dat 80 ==");
  {
    const w = loadWindow();
    check("E1 80/80 dat", w.eval("phPassCheck(80, 80).ok") === true);
    check("E2 90/90 dat", w.eval("phPassCheck(90, 90).ok") === true);
    check("E3 thieu AI (null/90) khong dat", w.eval("phPassCheck(null, 90).ok") === false);
    check("E4 thieu guong (90/null) khong dat", w.eval("phPassCheck(90, null).ok") === false);
    check("E5 AI 79 khong dat", w.eval("phPassCheck(79, 90).ok") === false);
    check("E6 guong 79 khong dat", w.eval("phPassCheck(90, 79).ok") === false);
    check("E7 ly do thieu diem ghi ro 'chua du dieu kien' chu khong phai 'sai'", (w.eval("phPassCheck(null, 90).reason") || "").length > 0 && (w.eval("phPassCheck(null, 90).reason") || "").indexOf("Chưa có điểm") >= 0, w.eval("phPassCheck(null, 90).reason"));
  }

  /* ============ F: the tu vung EN — du bo phat am + diem lan gan nhat ============ */
  console.log("\n== F: the tu vung EN ==");
  {
    const w = loadWindow();
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    const word = w.eval("__TEST_CONTENT.vocab[0].cards[0].w");
    const ipa = w.eval("__TEST_CONTENT.vocab[0].cards[0].ipa");
    check("F1 the Anh: tu + IPA + nut Nghe + nut Phat am", txt(w, "#cardBig") === word && (txt(w, ".vocab-main") || "").includes(ipa) && !!q(w, "#btnSpeak") && !!q(w, "#btnPronounce"), "big=" + txt(w, "#cardBig"));
    check("F2 the Anh: co slot guong + vung ket qua + video ban dia", !!q(w, "#vocabCheckSlot") && !!q(w, "#vocabCheckResult") && !!q(w, "#ygBox") && q(w, "#ygBox").dataset.nativeWord === word);
    check("F3 the moi (chua do): khong hien dong diem lan gan nhat", !q(w, "#vocabLastPron"));
    w.eval("state.wordPron = {'s0:0': {ai: 85, mirror: 90, date: '2026-11-06'}}; render();");
    check("F4 the da do: hien 'Phát âm lần gần nhất: AI 85/100 · gương 90%'", !!q(w, "#vocabLastPron") && (txt(w, "#vocabLastPron") || "").includes("AI 85/100") && (txt(w, "#vocabLastPron") || "").includes("gương 90%"), txt(w, "#vocabLastPron"));
    // Cham qua the: AI 70 -> verdict + luu diem lan gan nhat, khong dat.
    click(w, "#btnPronounce");
    await tick(150);
    w.eval("MR.lastPronWords = [{word: '" + word + "', ok: false}]; MR.lastPronIssues = [{word: '" + word + "', heard: 'x', sound: 'e'}]; MR.lastPronTranscript = 'x';");
    w.eval("vocabKnownSimulateGrade(70, 90)");
    const resF = txt(w, "#vocabCheckResult") || "";
    check("F5 cham the AI 70: co khoi verdict ELSA + du 2 diem + khong 'Đã đạt chuẩn'", !!q(w, "#vocabCheckResult .elsa-verdict") && resF.includes("70/100") && resF.includes("90%") && !resF.includes("Đã đạt chuẩn"), resF.slice(0, 300));
    check("F6 diem lan gan nhat duoc luu (AI 70, guong 90)", JSON.stringify(w.eval("state.wordPron['s0:0']")) === JSON.stringify({ ai: 70, mirror: 90, date: w.eval("todayStr()") }), JSON.stringify(w.eval("state.wordPron['s0:0']")));
  }

  /* ============ G: the tu vung ZH — du bo phat am + am tiet ============ */
  console.log("\n== G: the tu vung ZH ==");
  {
    const w = loadWindow();
    w.eval("lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'starter'})");
    const han = w.eval("ZH_STARTER.cards[0].han");
    const pinyin = w.eval("ZH_STARTER.cards[0].pinyin");
    check("G1 the Trung: chu Han + pinyin + nut Nghe + nut Soi guong", txt(w, "#zhCardHan") === han && (txt(w, ".vocab-main") || "").includes(pinyin) && !!q(w, "#zhListen") && !!q(w, "#zhMirrorBtn"), "han=" + txt(w, "#zhCardHan"));
    check("G2 the Trung: co slot guong + vung ket qua + video ban dia chinese", !!q(w, "#zhMirrorSlot") && !!q(w, "#zhMirrorResult") && q(w, "#ygBox") && q(w, "#ygBox").dataset.nativeLang === "chinese");
    check("G3 the Trung moi (chua do): khong hien dong diem lan gan nhat", !q(w, "#zhLastPron"));
    w.eval("ZH_PRON['starter:0'] = {score: 85, gradedLanguage: 'zh', toneIssues: [], words: [], issues: [], transcript: ''}; render();");
    check("G4 the Trung da do: hien 'Phát âm lần gần nhất: AI 85%'", !!q(w, "#zhLastPron") && (txt(w, "#zhLastPron") || "").includes("AI 85%"), txt(w, "#zhLastPron"));
    const panelHtml = w.eval("(function(){ var c = ZH_STARTER.cards[0]; var chs = c.han.split(''); ZH_PRON['starter:0'] = {score: 85, gradedLanguage: 'zh', toneIssues: (chs.length>1?[{char: chs[1], pinyin: c.pinyin, heardTone: 1}]:[]), words: chs.map(function(ch,i){return {word: ch, ok: i===0};}), issues: [], transcript: c.han}; return vkZhPanelHTML({step: 3, flipped: true}, c, ZH_STARTER.cards, 0, {key: 'starter'}); })()");
    check("G5 buoc 4 the Trung (Soi guong + ghi am): co khoi loi theo tung am tiet (elsa-syl) + chu dung", panelHtml.includes("elsa-syl") && panelHtml.includes("✓ Đúng"), panelHtml.slice(0, 300));
    const multi = w.eval("ZH_STARTER.cards[0].han.split('').length > 1");
    if (multi) check("G6 buoc 4 the Trung (tu 2 am tiet): am tiet thu 2 'Thanh sai'", panelHtml.includes("~ Thanh sai") && panelHtml.includes("bạn nói thanh 1"), panelHtml.slice(0, 400));
    const panelNoAi = w.eval("vkZhPanelHTML({step: 3, flipped: true}, ZH_STARTER.cards[1], ZH_STARTER.cards, 1, {key: 'starter'})");
    check("G7 buoc 4 the Trung chua do (v113 G3 §4): panel KHONG tuyen bo diem nao (khong 'AI cham:', khong 'null%'), van co nut kiem tra ban ghi", !panelNoAi.includes("AI chấm:") && !panelNoAi.includes("null%") && panelNoAi.includes("zhPronCheck"), panelNoAi.slice(0, 200));
  }

  /* ============ H: sw.js + khong co nhan giong ============ */
  console.log("\n== H: sw.js + khong nhan giong ==");
  {
    const sw = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
    check("H1 sw.js CACHE_VERSION da len ielts-cache-v113", sw.includes('CACHE_VERSION = "ielts-cache-v113"'));
    const w = loadWindow();
    w.eval("MR.sym = 'æ';");
    const slot = w.document.createElement("div");
    slot.innerHTML = '<p class="mr-mic-status">Mic sẽ tự bật cùng camera.</p>';
    w.document.body.appendChild(slot);
    w.eval("mrMicStart(document.body.lastChild)");
    await tick(150);
    const stTxt = txt(w, ".mr-mic-status") || "";
    check("H2 trinh duyet khong co nhan giong: hien ro 'chưa đo được trên máy này'", stTxt.includes("chưa đo được trên máy này") && stTxt.includes("không có nhận giọng"), stTxt);
  }

  console.log("\n== TONG: " + total + " checks, " + fails + " FAIL ==");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error("CRASH: " + (e && e.stack || e)); process.exit(2); });
