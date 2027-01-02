/* v187: TID U10 — Speaking: goi y 4 tang + noi lai so sanh.
   Duong nguoi dung: TC/TP mo bai Noi (tcOpenStep/tpOpenStep) -> muc 2 Noi tu
   do; ZH mo bai Noi (openLesson zhSpeak); EN mo bai Noi Part 1 (tab Luyen
   tap -> bai -> ly thuyet -> luyen tap -> quiz -> tong ket).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v187_tid_u10.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) { if (ok) { pass++; console.log("PASS: " + name); } else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); } }
function loadWindow(lsState) {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(lsState));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
    fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\nwindow.__CONTENT = CONTENT; window.__TEST_CONTENT = CONTENT;");
  return w;
}
/* SR gia tra transcript theo window.__srTranscript (nhu makeCapable v142). */
function makeCapable(w) {
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [] }), enumerateDevices: () => Promise.resolve([{ kind: "audioinput" }, { kind: "videoinput" }]) }, configurable: true }); } catch (e) {}
  w.eval("MR_HAS_AUDIO = true; MR_HAS_VIDEO = true; MR_NO_DEVICES = false;");
  w.eval(`
    window.SpeechRecognition = function () { this.lang = ""; };
    window.SpeechRecognition.prototype.start = function () {
      var self = this;
      if (window.__srError) { if (self.onerror) self.onerror({ error: window.__srError }); return; }
      var tx = (typeof window.__srTranscript === "string") ? window.__srTranscript : "";
      if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] });
    };
    window.webkitSpeechRecognition = window.SpeechRecognition;
  `);
  return w;
}
function appText(w) { const el = w.document.querySelector("#app"); return el ? el.textContent : ""; }
function sp10Text(w) { const el = w.document.querySelector('[data-sp10="1"]'); return el ? el.textContent : ""; }
function click(w, sel) { const el = w.document.querySelector(sel); if (el) el.click(); return el; }
/* Dong ho gia: lan Date.now() dau = t0, lan sau = t0 + stepMs (de do WPM that). */
function stubClock(w, stepMs) {
  let calls = 0; const base = 1000000;
  w.Date.now = () => base + (calls++ * stepMs);
}
function answerSpeakQuiz(w) {
  for (let guard = 0; guard < 40; guard++) {
    const qi = w.eval("curLesson.qi || 0");
    const n = w.eval("(__TEST_CONTENT.speaking[curLesson.idx].quiz || []).length");
    if (qi >= n) return true;
    const q = w.eval("__TEST_CONTENT.speaking[curLesson.idx].quiz[" + qi + "]");
    const enc = w.document.querySelector("#encOk"); if (enc) { enc.click(); continue; }
    if (q.o) {
      const btn = w.document.querySelector('.q-opt[data-i="' + q.a + '"]');
      if (!btn) return false;
      btn.click();
    } else {
      const inp = w.document.querySelector("#quizInp");
      if (!inp) return false;
      inp.value = String(q.answer).split("|")[0];
      const send = w.document.querySelector("#quizSend"); if (send) send.click();
    }
    const nx = w.document.querySelector("#quizNext");
    if (nx) nx.click();
  }
  return false;
}
const TC_STATE = { entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] };
const TP_STATE = { entrySkipped: true, track: "tp", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tpDone: {}, tpHard: [], tpSkipped: [], tpMockTests: [] };
const EN_STATE = { entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} };
const ZH_STATE = { entrySkipped: true, track: "zh", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} };

// ---------- (A) Tinh: cache v187, engine + 4 diem gan, khong chuoi cam ----------
{
  const swSrc = fs.readFileSync(DIR + "/sw.js", "utf8");
  const idxSrc = fs.readFileSync(DIR + "/index.html", "utf8");
  check("A1-cache sw.js la ielts-cache-v333, het v186; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0 && swSrc.indexOf("ielts-cache-v304") < 0);
  check("A2-engine sp10 co mat trong index.html", idxSrc.indexOf("function sp10Render") >= 0 && idxSrc.indexOf("function sp10CountFillers") >= 0 && idxSrc.indexOf("function sp10Upgrade") >= 0 && idxSrc.indexOf("function sp10CompareHTML") >= 0);
  check("A3-4 diem gan: EN sp10Slot + ZH zhSp10Slot + TC tcSp10Slot + TP tpSp10Slot", idxSrc.indexOf('id="sp10Slot"') >= 0 && idxSrc.indexOf('id="zhSp10Slot"') >= 0 && idxSrc.indexOf('id="tcSp10Slot"') >= 0 && idxSrc.indexOf('id="tpSp10Slot"') >= 0);
  check("A4-khong chuoi cam QT-09 trong index.html", (idxSrc.match(new RegExp("Wav2Vec"+"2", "g")) || []).length === 0);
  check("A5-ghi ro chua co Live Nudge trong engine (SUA 13/12 v300 A: bo '(Live Nudge)' — cau nay la 'Chưa có nhắc khi im lặng — khi bạn im lặng, máy không nhắc; bạn tự bấm Dừng khi nói xong.')", idxSrc.indexOf("Chưa có nhắc khi im lặng — khi bạn im lặng, máy không nhắc; bạn tự bấm Dừng khi nói xong.") >= 0 && idxSrc.indexOf("Chưa có nhắc khi im lặng (Live Nudge)") < 0);
}

// ---------- (B) TC: di het 1 cau qua 4 tang, noi lai so sanh ----------
{
  const w = makeCapable(loadWindow(TC_STATE));
  w.eval("tcOpenStep('s0','practice')");
  w.document.querySelector("#tcSpeakStart").click();
  let t = sp10Text(w);
  check("B1-TC s0 muc 2 la engine U10: cau hoi + dem 0/4 tang + nut mo tang 1 + nut Noi + ghi chua co Live Nudge",
    t.includes("Trả lời câu hỏi nói") && t.includes("Đã mở 0/4 tầng gợi ý") && t.includes("Mở gợi ý tầng 1/4") && !!w.document.querySelector("#tcSpeakFree") && t.includes("Chưa có nhắc khi im lặng —") && !t.includes("Tầng 1 —") /* SUA 13/12 v300 A: bo "(Live Nudge)" */, t.slice(0, 300));
  check("B2-TC: nut Noi tu do cu van giu id tcSpeakFree + o loi/transcript cu",
    !!w.document.querySelector("#tcSpeakFree") && !!w.document.querySelector("#tcSpeakFreeErr") && !!w.document.querySelector("#tcSpeakFreeRes"));
  w.document.querySelector('[data-sp10-hint]').click();
  t = sp10Text(w);
  check("B3-TC: mo tang 1 -> dem 1/4 + hien T1 cau hoi goi y tieng Viet, chua co T2",
    t.includes("Đã mở 1/4 tầng gợi ý") && t.includes("Tầng 1 — Câu hỏi gợi ý") && t.includes("cuối tuần của tôi") && !t.includes("Tầng 2 —"), t.slice(0, 300));
  w.document.querySelector('[data-sp10-hint]').click();
  t = sp10Text(w);
  check("B4-TC: mo tang 2 -> dem 2/4 + hien T2 tu khoa/collocation, chua co T3",
    t.includes("Đã mở 2/4 tầng gợi ý") && t.includes("Tầng 2 — Từ khóa/cụm từ dùng được") && t.includes("My weekend was...") && !t.includes("Tầng 3 —"));
  w.document.querySelector('[data-sp10-hint]').click();
  w.document.querySelector('[data-sp10-hint]').click();
  t = sp10Text(w);
  check("B5-TC: mo het 4 tang -> dem 4/4 + hien T3 cau mo dau + T4 nghe cau mau, het nut mo tang",
    t.includes("Đã mở 4/4 tầng gợi ý") && t.includes("Tầng 3 — Câu mở đầu gợi ý") && t.includes("My weekend was great.") && t.includes("Tầng 4 — Nghe câu mẫu rồi tự nói") && t.includes("Đã mở hết 4 tầng gợi ý") && !w.document.querySelector('[data-sp10-hint]'));
  // Lan 1: 11 tu / 12 giay = 55 tu/phut; 1 tu dem "uh"; co "very" de nang cap.
  w.__srTranscript = "My weekend was very good uh I went to the park";
  stubClock(w, 12000);
  w.document.querySelector("#tcSpeakFree").click();
  t = sp10Text(w);
  check("B6-TC lan 1: hien transcript + WPM that 55 tu/phut + tu dem 1 lan (5 lan/phut)",
    t.includes("My weekend was very good uh I went to the park") && t.includes("55 từ/phút") && t.includes("Từ đệm: 1 lần") && t.includes("5 lần/phút"), t.slice(0, 400));
  check("B7-TC lan 1: nang cap tu vung tu chinh cau cua nguoi hoc (very->really) + bai mau tu y + tu doi chieu 4 tieu chi + nut noi lai",
    t.includes("thay “very” bằng “really”") && t.includes("My weekend was really good uh I went to the park") && t.includes("Bài mẫu từ ý của bạn") && t.includes("Tự đối chiếu 4 tiêu chí") && w.document.querySelectorAll('[data-sp10-crit]').length === 4 && !!w.document.querySelector('[data-sp10-retry]'), t.slice(0, 500));
  check("B8-TC lan 1: so tang da mo ghi lai vao state.sp10",
    w.eval("state.sp10['tc-speak:s0'] && state.sp10['tc-speak:s0'].tiers") === 4 && w.eval("state.sp10['tc-speak:s0'].attempts.length") === 1);
  w.document.querySelector('[data-sp10-retry]').click();
  t = sp10Text(w);
  check("B9-TC noi lai: goi y da khoa, khong con nut mo tang, van co nut Noi",
    t.includes("gợi ý đã khóa") && !w.document.querySelector('[data-sp10-hint]') && !!w.document.querySelector("#tcSpeakFree"), t.slice(0, 300));
  // Lan 2: 15 tu / 12 giay = 75 tu/phut; 0 tu dem; 0 tu can nang cap.
  w.__srTranscript = "My weekend was great. I went to the park with my family. It was relaxing.";
  stubClock(w, 12000);
  w.document.querySelector("#tcSpeakFree").click();
  t = sp10Text(w);
  check("B10-TC lan 2: bang so sanh lan 1 vs lan 2 (so tu, toc do, tu dem, tu can nang cap)",
    t.includes("So sánh lần 1 và lần 2") && t.includes("11 từ") && t.includes("15 từ") && t.includes("55 từ/phút") && t.includes("75 từ/phút"), t.slice(0, 500));
  check("B11-TC lan 2: ket luan bang so that (dai hon 11->15, it tu dem hon 1->0, it tu can nang cap hon 1->0) + 2 cot transcript + ghi band AI khong cham o day",
    t.includes("Lần 2 dài hơn lần 1 (11 → 15 từ)") && t.includes("Lần 2 ít từ đệm hơn lần 1 (1 → 0)") && t.includes("Lần 2 ít từ cần nâng cấp hơn lần 1 (1 → 0)") && t.includes("My weekend was very good uh I went to the park") && t.includes("My weekend was great. I went to the park with my family. It was relaxing.") && t.includes("Band AI không chấm ở bài luyện này"), t.slice(0, 600));
  check("B12-TC: state.sp10 ghi du 2 lan noi",
    w.eval("state.sp10['tc-speak:s0'].attempts.length") === 2);
}

// ---------- (C) TP: cung cau truc nhu TC, noi tieng Han ----------
{
  const w = makeCapable(loadWindow(TP_STATE));
  w.eval("tpOpenStep('s0','practice')");
  w.document.querySelector("#tpSpeakStart").click();
  let t = sp10Text(w);
  check("C1-TP s0: engine U10 hien dung cau truc (cau hoi + dem 0/4 + nut mo tang 1 + nut Noi id tpSpeakFree)",
    t.includes("Trả lời câu hỏi nói") && t.includes("Đã mở 0/4 tầng gợi ý") && t.includes("Mở gợi ý tầng 1/4") && !!w.document.querySelector("#tpSpeakFree"), t.slice(0, 300));
  w.document.querySelector('[data-sp10-hint]').click();
  t = sp10Text(w);
  check("C2-TP: mo tang 1 -> dem 1/4 + T1 tieng Viet",
    t.includes("Đã mở 1/4 tầng gợi ý") && t.includes("Tầng 1 — Câu hỏi gợi ý"));
  w.__srTranscript = "안녕하세요! 저는 란입니다. 저는 학생입니다.";
  stubClock(w, 12000);
  w.document.querySelector("#tpSpeakFree").click();
  t = sp10Text(w);
  check("C3-TP lan 1: WPM that 25 tu/phut + khong co tu dem (khong dem 어 trong 한국어 / 저 trong 저는)",
    t.includes("25 từ/phút") && t.includes("không có từ đệm"), t.slice(0, 400));
  check("C4-TP lan 1: bai mau tu y + nut noi lai khong goi y",
    t.includes("Bài mẫu từ ý của bạn") && !!w.document.querySelector('[data-sp10-retry]'));
  w.document.querySelector('[data-sp10-retry]').click();
  w.__srTranscript = "저는 하노이에서 한국어를 공부해요.";
  stubClock(w, 12000);
  w.document.querySelector("#tpSpeakFree").click();
  t = sp10Text(w);
  check("C5-TP lan 2: co bang so sanh lan 1 vs lan 2",
    t.includes("So sánh lần 1 và lần 2") && t.includes("Lần 1 (có gợi ý)") && t.includes("Lần 2 (không gợi ý)"));
}

// ---------- (D) ZH: bai Noi co them muc Noi tu do (cho thieu QT-05) ----------
{
  const w = makeCapable(loadWindow(ZH_STATE));
  w.eval("state.track='zh'; lessonStart=Date.now(); openLesson({type:'zhSpeak', idx:0})");
  /* PIN-B3 v304 S5 (§2.8): engine U10 ZH nap luc mo details #zhSp10Details
     ("Noi tu do") — mo ra truoc khi doc slot (truoc day nap san khi render). */
  (function () { var dd = w.document.querySelector("#zhSp10Details"); if (dd && !dd.open) { dd.open = true; dd.dispatchEvent(new w.Event("toggle")); } })();
  let t = sp10Text(w);
  check("D1-ZH bai chaohoi: engine U10 hien, cau hoi la cau ？ dau tien trong doan thoai",
    t.includes("Trả lời câu hỏi nói") && t.includes("你好！你叫什么名字？") && t.includes("Chào bạn! Bạn tên là gì?") && t.includes("Đã mở 0/4 tầng gợi ý"), t.slice(0, 300));
  w.document.querySelector('[data-sp10-hint]').click();
  t = sp10Text(w);
  check("D2-ZH: mo tang 1 -> dem 1/4 + T1 tieng Viet",
    t.includes("Đã mở 1/4 tầng gợi ý") && t.includes("Tầng 1 — Câu hỏi gợi ý"));
  w.__srTranscript = "你好！我叫小红。很高兴认识你。";
  stubClock(w, 12000);
  const zhSpeakBtn = w.document.querySelector('#sp10Speak-zh-speak_chaohoi'); /* SUA 13/12 v300 N12: bai Noi ZH dem nut noi tu do xuong nut thuong (speakPrimary:false) — khong con .btn-primary de bam */
  if (zhSpeakBtn) zhSpeakBtn.click();
  t = sp10Text(w);
  check("D3-ZH lan 1: WPM that 60 chu/phut (don vi chu) + ghi chua co chuan rieng tieng Trung + nang cap 非常高兴 + bai mau tu y",
    t.includes("60 chữ/phút") && t.includes("chưa có chuẩn riêng cho tiếng Trung") && t.includes("非常高兴") && t.includes("Bài mẫu từ ý của bạn"), t.slice(0, 500));
  check("D4-ZH: cong Da luyen xong cu khong doi (van chi can nghe het cac luot, khong bi engine khoa)",
    !!w.document.querySelector("#zhSpeakDone"));
}

// ---------- (E) EN: bai Noi Part 1 di het luong den tong ket ----------
{
  const w = makeCapable(loadWindow(EN_STATE));
  w.eval("go('practice')");
  /* SUA 13/12 v300 N4: nut ky nang Noi o cum G3 bi park luc mo tab — mo cum truoc roi moi bam. */
  (function () { var c = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
  click(w, '[data-skillspeak="0"]');
  click(w, "#spTheoryGo");
  click(w, "#spStart");
  check("E1-EN: lam xong quiz thi toi man tong ket co khoi U10 (#sp10Slot) + khoi AI cu",
    answerSpeakQuiz(w) && !!w.document.querySelector("#sp10Slot") && !!w.document.querySelector("#spLessonAiSlot"), "qi=" + w.eval("curLesson.qi || 0"));
  let t = sp10Text(w);
  check("E2-EN: cau hoi U10 la cau Examiner dau tien (Where is your hometown?) + dem 0/4 tang",
    t.includes("Where is your hometown?") && t.includes("Quê bạn ở đâu?") && t.includes("Đã mở 0/4 tầng gợi ý"), t.slice(0, 300));
  w.document.querySelector('[data-sp10-hint]').click();
  w.document.querySelector('[data-sp10-hint]').click();
  t = sp10Text(w);
  check("E3-EN: mo 2 tang -> dem 2/4 + T1 tieng Viet + T2 tu khoa (khung Part 1 + tu trong cau mau)",
    t.includes("Đã mở 2/4 tầng gợi ý") && t.includes("Tầng 1 — Câu hỏi gợi ý") && t.includes("Tầng 2 — Từ khóa/cụm từ dùng được") && t.includes("To be honest, ..."), t.slice(0, 400));
  w.__srTranscript = "My hometown is Hanoi. I love it because it is quiet and beautiful.";
  stubClock(w, 12000);
  w.document.querySelector('[data-sp10="1"] .btn-primary').click();
  t = sp10Text(w);
  check("E4-EN lan 1: WPM that 65 tu/phut + bai mau tu y + nut noi lai",
    t.includes("65 từ/phút") && t.includes("Bài mẫu từ ý của bạn") && !!w.document.querySelector('[data-sp10-retry]'), t.slice(0, 400));
  w.document.querySelector('[data-sp10-retry]').click();
  w.__srTranscript = "My hometown is Hanoi, a small city in the north of Vietnam. I love living there.";
  stubClock(w, 12000);
  w.document.querySelector('[data-sp10="1"] .btn-primary').click();
  t = sp10Text(w);
  check("E5-EN lan 2: co bang so sanh + ket luan dai hon (13 -> 16 tu)",
    t.includes("So sánh lần 1 và lần 2") && t.includes("Lần 2 dài hơn lần 1 (13 → 16 từ)"), t.slice(0, 500));
}

// ---------- (F) May khong mic/SR: bao loi ro + go thay vi noi ----------
{
  const w = loadWindow(TC_STATE); /* khong makeCapable: khong SR */
  w.eval("tcOpenStep('s0','practice')");
  w.document.querySelector("#tcSpeakStart").click();
  w.document.querySelector("#tcSpeakFree").click();
  check("F1-TC khong SR: bam Noi tu do -> hien loi khong ho tro ghi am, o transcript rong (khong bia diem)",
    (() => { const e = w.document.querySelector("#tcSpeakFreeErr"); const b = w.document.querySelector("#tcSpeakFreeRes"); return e && e.textContent.indexOf("không hỗ trợ ghi âm") >= 0 && b && b.textContent.trim() === ""; })());
  click(w, '[data-sp10="1"] [id^="sp10Type-"]');
  const ta = w.document.querySelector('[data-sp10="1"] textarea');
  check("F2-TC khong SR: co nut Go cau tra loi -> hien o go",
    !!ta, sp10Text(w).slice(0, 200));
  if (ta) {
    ta.value = "My weekend was great. I stayed at home and read a book.";
    w.document.querySelector('[data-sp10-typesend]').click();
    const t = sp10Text(w);
    check("F3-TC go thay noi: nhan ban go + ghi ro chua do duoc toc do (khong mic) + co nut noi lai",
      t.includes("My weekend was great. I stayed at home and read a book.") && t.includes("Chưa đo được tốc độ") && !!w.document.querySelector('[data-sp10-retry]'), t.slice(0, 400));
  } else { check("F3-TC go thay noi: nhan ban go", false); }
}

// ---------- (G) Khong nhan VIP/tra phi, khong khoa bai ----------
{
  const w = makeCapable(loadWindow(TC_STATE));
  w.eval("tcOpenStep('s0','practice')");
  w.document.querySelector("#tcSpeakStart").click();
  const t = sp10Text(w);
  check("G1-engine U10 khong nhan VIP/tra phi/mua (chi la bai luyen mien phi)",
    !t.includes("VIP") && !t.includes("trả phí") && !t.includes("Mua") && !t.includes("Nâng cấp lên"), t.slice(0, 300));
  check("G2-engine khong khoa bai: nut Xong bai nay van theo luat cu v142 (khong bi engine tat them)",
    !!w.document.querySelector("#tcSpeakFinish"));
}

console.log("TONG V187 TID U10: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);