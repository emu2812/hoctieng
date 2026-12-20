// Test SPEC 29/10/2026 (3): AI cham chi tiet + doi chieu 2 cot + luu cum hay, 29/10/2026.
// Assert: (1) parser cham ky tach dung 4 tieu chi, band chung, phan on, phan
// can sua (sai o dau, sua thanh gi, vi sao), note nang cap; (2) luu cum hay
// vao So tu/cum (state.u8.savedPhrases) dung lich ngay mai, khong luu trung;
// (3) Viet buoc 3 hien doi chieu 2 cot ban goc / ban sua (ca hai da luu);
// (4) Viet buoc 1 co nut luu cum hay, bam thi luu that; (5) Noi co doi chieu
// 2 cot transcript dau / transcript sua.
// Cham that bang AI can dang nhap (duong da co) nen test dung ban tra AI da
// dinh dang san — khong tu cham, khong bia diem.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_spec_grading.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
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
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
const REPLY = [
  "TIÊU CHÍ: Trả lời đúng yêu cầu đề | Band 6 | Trả lời đủ ý chính.",
  "TIÊU CHÍ: Mạch lạc và liên kết | Band 6 | Có từ nối cơ bản.",
  "TIÊU CHÍ: Từ vựng | Band 6,5 | Dùng được collocation hay.",
  "TIÊU CHÍ: Ngữ pháp và câu | Band 5,5 | Có lỗi thì ở câu phức.",
  "BAND CHUNG: 6",
  "TỐT: make a decision — Dùng đúng collocation, không dịch từng từ.",
  "SỬA: I am agree — agree là động từ, không đi với am — Sửa thành: I agree.",
  "KHUYẾN NGHỊ: good — nên dùng từ đắt hơn — Viết lại: beneficial.",
].join("\n");
const w = loadWindow({ entrySkipped: true, track: "en" });

// (1) Parser
const parsed = w.eval("parseAiDetailReply(" + JSON.stringify(REPLY) + ", 'writing')");
check("Parser cham ky full=true, du 4 tieu chi", parsed.full === true && parsed.criteria.length === 4, JSON.stringify(parsed));
check("Parser band chung = 6", parsed.overall === 6);
check("Parser phan on giu trich dung + ly do", parsed.good.length === 1 && parsed.good[0].quote === "make a decision" && parsed.good[0].why.includes("collocation"));
check("Parser phan sua co sai o dau, vi sao, sua thanh gi", parsed.fix.length === 1 && parsed.fix[0].quote === "I am agree" && parsed.fix[0].fix === "I agree.");

// (2) Luu cum hay
const first = w.eval("saveSpecPhrase('make a decision', 'Dùng đúng collocation')");
const second = w.eval("saveSpecPhrase('make a decision', 'Dùng đúng collocation')");
const phrases = w.eval("state.u8.savedPhrases");
const key = Object.keys(phrases).find(k => phrases[k].en === "make a decision");
check("Luu cum hay lan 1 tra true, lan 2 tra false (khong trung)", first === true && second === false, "first=" + first + " second=" + second);
check("Cum hay luu vao So tu/cum voi lich ngay mai", !!key && phrases[key].due === w.eval("addDaysStr(todayStr(), 1)"), JSON.stringify(key && phrases[key]));

// (3) Viet buoc 3: 2 cot
w.eval("state.writingAttempts = {'write:0': {draft: 'BAN GOC VIET', rewrite: 'BAN SUA VIET', aiBand: 6, at: '2026-10-29'}}; saveState();");
w.eval("openLesson({type: 'skillWrite', idx: 0, wstep: 3, theoryDone: true})");
const body3 = w.document.body.textContent || "";
check("Viet buoc 3 hien ca ban goc va ban sua", body3.includes("BAN GOC VIET") && body3.includes("BAN SUA VIET"), body3.slice(0, 300));
check("Viet buoc 3 co tieu de doi chieu 2 cot", body3.includes("Đối chiếu 2 cột"));

// (4) Viet buoc 5 (Builder v185): nut luu cum hay trong khoi AI
/* v104: duong AI cham chi mo cho VIP — mo phong VIP de hien chi tiet AI. */
w.eval("authState.vip = true");
w.eval("openLesson({type: 'skillWrite', idx: 0, wstep: 1, theoryDone: true, aiWrite: {parsed: parseAiDetailReply(" + JSON.stringify(REPLY) + ", 'writing')}})");
(function walkToStep5() { // Builder 0 -> 5, khoi AI o buoc 5 dung aiWrite da gieo san
  function c(id) { const el = w.document.querySelector(id); if (el) el.click(); }
  c("#wbNext"); // 0 -> 1
  const ideas = w.document.querySelector("#wbIdeas"); if (ideas) ideas.value = "Ý 1: quyết định.\nÝ 2: ví dụ.";
  c("#wbNext"); // 1 -> 2
  const ol = w.document.querySelector("#wbOutline"); if (ol) ol.value = "Mở đầu: quyết định.\nThân bài: lý do.\nKết bài: tóm lại.";
  c("#wbNext"); // 2 -> 3
  const s0 = w.document.querySelector(".wbSent"); if (s0) s0.value = "I decided to make a decision today.";
  c("#wbNext"); // 3 -> 4
  c("#wbNext"); // 4 -> 5
})();
check("Viet buoc 5 hien khoi AI 4 tieu chi (VIP)", (w.document.body.textContent || "").includes("AI chấm 4 tiêu chí"));
const btn = w.document.querySelector("[data-spec-good]");
check("Viet buoc 5 co nut luu cum hay tu phan on", !!btn && (btn.getAttribute("data-spec-good") || "").includes("make a decision"));
if (btn) {
  btn.click();
  const phrases2 = w.eval("state.u8.savedPhrases");
  check("Bam nut luu cum hay thi luu that vao So tu/cum", Object.keys(phrases2).some(k => phrases2[k].en === "make a decision"));
  check("Nut sau khi luu bao da luu (cum nay da luu o buoc 2 nen hien dang da luu)", (btn.textContent || "").toLowerCase().includes("đã lưu"));
}

// (5) Noi: 2 cot transcript
const speakHtml = w.eval(`
  (function () {
    var p1 = parseAiDetailReply(${JSON.stringify(REPLY)}, 'speaking');
    var p2 = parseAiDetailReply(${JSON.stringify(REPLY)}, 'speaking');
    return speakAiBlockHTML({ first: p1, firstOverall: 6, revised: p2, revisedOverall: 6.5, transcript: 'BAN NOI DAU', revTranscript: 'BAN NOI LAI' }, []);
  })()
`);
check("Noi hien doi chieu 2 cot transcript dau / sua", speakHtml.includes("BAN NOI DAU") && speakHtml.includes("BAN NOI LAI") && speakHtml.includes("Đối chiếu 2 cột"));

console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
