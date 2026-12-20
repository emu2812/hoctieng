// Test B7 (28/10/2026): lo trinh kieu Duolingo track Trung — doi chieu 7 diem
// track Anh: trang thai 3 nac, co Dang o day, co Tiep theo, co On lai,
// cong cuoi chang (co san), danh sach Da bo qua, nut Hoc tiep sau moi bai.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
const qa = (w, s) => [...w.document.querySelectorAll(s)];
const txt = (w, s) => { const el = w.document.querySelector(s); return el ? el.textContent : ""; };
const click = (w, s) => { const el = w.document.querySelector(s); if (el) el.click(); };
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.SpeechSynthesisUtterance = function (t) { this.text = t; };
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  /* PIN-B3 v304 S1: nut land da bo; onboarding 1 man chan tab — dat track ZH + state truc tiep. */
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.track='zh'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return { w, html };
}
function toZh(w) { click(w, '[data-track-switch="zh"]'); }
function nodeText(w, attr, val) {
  const el = w.document.querySelector("[" + attr + "=\"" + val + "\"]");
  return el ? el.textContent : "";
}
/* SUA 13/12 v300 N5: ban do ZH nap luoi — mo het details data-zhlazy (guard 50, nhu test_zh_modules_1.js) truoc khi tim nut chang xa. */
function openAllLazyZh(w) {
  var guard = 0;
  while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 50) {
    var det = w.document.querySelector("#app [data-zhlazy]");
    var sum = det && det.querySelector("summary");
    if (!sum) break;
    sum.click();
    if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
  }
}

console.log("\n== B7: lo trinh Duolingo track Trung ==");
{
  // Trang thai moi: pinyin 0 = dang hoc, pinyin 1 = tiep theo, bo tu = chua toi.
  const { w } = loadWindow();
  toZh(w);
  w.eval("go('roadmap')");
  const ph0 = nodeText(w, "data-zhph", "0");
  const ph1 = nodeText(w, "data-zhph", "1");
  const st0 = nodeText(w, "data-zhset", "starter");
  check("P1 nut pinyin dau co 'Ban dang o day'", ph0.includes("Bạn đang ở đây"));
  check("P2 nut pinyin thu 2 co co 'Tiep theo'", ph1.includes("Tiếp theo"));
  check("P3 bo tu chặng 1 chua toi (khong con 'Bam de hoc' dai tra)", st0.includes("Chưa tới"));
  check("P4 chua co co 'On lai' khi chua co muc kho", !qa(w, ".cl-flag").some(el => (el.textContent || "").includes("Ôn lại")));
}
{
  // Danh dau xong pinyin 0 -> pinyin 1 thanh dang hoc, pinyin 0 thanh da xong.
  const { w } = loadWindow();
  toZh(w);
  const id0 = w.eval("ZH_PH_STEPS[0].id");
  w.eval("state.zhPhDone['" + id0 + "'] = true;");
  w.eval("go('roadmap')");
  check("P5 xong buoc 0 -> buoc 0 'Da xong', buoc 1 'Ban dang o day'", nodeText(w, "data-zhph", "0").includes("Đã xong") && nodeText(w, "data-zhph", "1").includes("Bạn đang ở đây"));
}
{
  // On lai: bo tu da xong (pos = het the) + muc kho card chua xong -> co 'On lai'.
  const { w } = loadWindow();
  toZh(w);
  const d = w.eval("zhSetByKey('starter')");
  w.eval("state.zhPos['starter'] = " + d.set.cards.length + ";");
  w.eval("state.zhHard['card:test'] = { kind: 'card', setKey: 'starter', idx: 0, han: 'x', vi: 'y', streak: 0, level: 0, fails: 1, due: todayStr() };");
  w.eval("go('roadmap')");
  check("P6 bo tu da xong + muc kho -> co 'On lai'", nodeText(w, "data-zhset", "starter").includes("Ôn lại"));
  // On lai cho mo-dun ngu phap: mo-dun da xong + cau quiz sai chua xong.
  const g = w.eval("(ZH_GRAMMAR || []).find(function (x) { return x.stage === 2; })");
  const gi = w.eval("(ZH_GRAMMAR || []).findIndex(function (x) { return x.stage === 2; })");
  w.eval("state.zhDone['zhGram:" + g.id + "'] = true;");
  w.eval("state.zhHard['quiz:test'] = { kind: 'quiz', lesson: 'zhGram:" + g.id + "', qi: 0, q: 'q', options: ['a','b'], a: 0, streak: 0, level: 0, fails: 1, due: todayStr() };");
  w.eval("go('roadmap')");
  openAllLazyZh(w); /* SUA 13/12 v300 N5: mo-dun ngu phap chang 2 o chang xa nap luoi. */
  check("P7 mo-dun ngu phap da xong + cau sai -> co 'On lai'", nodeText(w, "data-zhgram", String(gi)).includes("Ôn lại"));
}
{
  // Da bo qua: chi o Ban do (detailed), khong o Màn chính.
  const { w } = loadWindow();
  toZh(w);
  const id1 = w.eval("ZH_PH_STEPS[1].id");
  w.eval("state.zhPhSkipped.push('" + id1 + "');");
  w.eval("go('roadmap')");
  check("P8 Ban do co muc 'Da bo qua'", qa(w, "h3").some(h => h.textContent.trim() === "Đã bỏ qua"));
  w.eval("go('home')");
  check("P9 Màn chính khong co muc 'Da bo qua'", !qa(w, "h3").some(h => h.textContent.trim() === "Đã bỏ qua"));
}
{
  // So tay chang: co that, dung tieu de ngu phap that cua chang.
  const { w } = loadWindow();
  toZh(w);
  w.eval("go('roadmap')");
  openAllLazyZh(w); /* SUA 13/12 v300 N5: 'So tay chang 2' + tieu de ngu phap chang 2 o chang xa nap luoi. */
  const g2 = w.eval("(ZH_GRAMMAR || []).filter(function (x) { return x.stage === 2; })[0]");
  check("P10 Ban do co 'So tay chặng' voi tieu de ngu phap that", (w.document.body.textContent || "").includes("Sổ tay chặng 2") && (w.document.body.textContent || "").includes(g2.title));
}
{
  // Nut Hoc tiep sau bai quiz: lam xong bai ngu phap dau tien cua chang 2.
  const { w } = loadWindow();
  toZh(w);
  const gi = w.eval("(ZH_GRAMMAR || []).findIndex(function (x) { return x.stage === 2; })");
  w.eval("openLesson({ type: 'zhGram', idx: " + gi + " });");
  // Bai ngu phap mo ly thuyet truoc — bam vao luyen tap roi moi lam quiz.
  const startBtn = qa(w, "#app button").find(b => (b.textContent || "").trim() === "Vào luyện tập →");
  if (startBtn) startBtn.click();
  const quiz = w.eval("ZH_GRAMMAR[" + gi + "].quiz");
  let guard = 0;
  while (guard++ < 60) {
    const finishBtn = w.document.querySelector("#zhNextStepBtn");
    if (finishBtn) break;
    const m = (txt(w, "#app").match(/Câu (\d+)\//) || [])[1];
    if (!m) break;
    const a = quiz[+m - 1].a;
    const btn = w.document.querySelector('[data-zhq="' + a + '"]');
    if (!btn) break;
    btn.click();
    const nx = w.document.querySelector("#zhQuizNext");
    if (nx) nx.click();
  }
  const hasNext = !!w.document.querySelector("#zhNextStepBtn");
  check("P11 xong bai quiz co nut 'Hoc tiep' buoc ke tiep", hasNext);
  if (hasNext) {
    const before = w.eval("curLesson.type + ':' + curLesson.idx");
    click(w, "#zhNextStepBtn");
    const after = w.eval("curLesson.type + ':' + curLesson.idx");
    check("P12 bam 'Hoc tiep' mo dung bai ke tiep (khac bai vua xong)", before !== after);
  }
}

console.log("\nTỔNG: PASS " + (total - fails) + " / FAIL " + fails);
process.exit(fails ? 1 : 0);
