// Audit follow-up: hub mock co gio (IELTS), nut lam lai TC/TP, hub mock ZH, quiz 1 cau/man.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_audit_kiemtra_followup.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
const ev = (w, code) => w.eval(code);
const txt = (w) => w.document.querySelector("#app").textContent || "";

console.log("== A. Hub mock IELTS CO GIO (da qua guided) ==");
{
  const w = loadWindow();
  ev(w, "state.mockGuidedDone = {'4.5': true};");
  ev(w, "openLesson({type: 'mockTest', milestone: '4.5'})");
  const t = txt(w);
  const lines = t.split("\n").map(s => s.trim()).filter(s => /đồng hồ|Nghe:|Đọc:|Viết:|Nói:/.test(s));
  lines.forEach(function (s) { console.log("  | " + s.slice(0, 160)); });
  console.log("  co chu 'tham khảo' trong hub:", t.indexOf("tham khảo") >= 0);
  console.log("  co chu 'bấm giờ như thi thật':", t.indexOf("bấm giờ như thi thật") >= 0);
}

console.log("== B. TC/TP check: co nut Lam lai khong ==");
{
  const w = loadWindow();
  ev(w, 'state.track = "tc";');
  ev(w, "tcOpenStep('c0', 'practice')");
  let t = txt(w);
  console.log("  TC check c0: co 'Xong bài kiểm tra':", t.indexOf("Xong bài kiểm tra") >= 0, "| co 'Làm lại':", /Làm lại/.test(t), "| so cau hien:", (w.document.querySelectorAll(".tcq") || []).length);
  const w2 = loadWindow();
  ev(w2, 'state.track = "tp";');
  ev(w2, "tpOpenStep('k0', 'practice')");
  let t2 = txt(w2);
  console.log("  TP check k0: tieu de:", (w2.document.querySelector("#app h2") || {}).textContent || "?", "| co 'Làm lại':", /Làm lại/.test(t2), "| so cau hien:", (w2.document.querySelectorAll(".tpq") || []).length);
}

console.log("== C. Hub mock ZH HSK6: dong ti le ==");
{
  const w = loadWindow();
  ev(w, "openLesson({type: 'zhMock', hsk: 6})");
  const t = txt(w);
  const m = t.match(/Tỉ lệ so với đề thật[^.]*\./);
  console.log("  " + (m ? m[0] : "KHONG THAY DONG TI LE"));
  console.log("  co 'bản rút gọn — điểm này không phải điểm HSK chính thức':", t.indexOf("bản rút gọn") >= 0);
  console.log("  co 'chưa đủ câu để gọi sẵn sàng thi':", t.indexOf("chưa đủ câu để gọi sẵn sàng thi") >= 0);
}

console.log("== D. Quiz engine: 1 cau / man ==");
{
  const w = loadWindow();
  const band = ev(w, "RB_CHAPTER_MAP[0].band");
  w.eval("state.chapterTestDone = {}; state.chapterTestDone[" + JSON.stringify(band) + "] = true;");
  w.__l = { type: "chapterTest", band: band };
  ev(w, "renderChapterTest(document.getElementById('app'), __l)");
  const qblocks = w.document.querySelectorAll("#quizBox").length;
  const opts = w.document.querySelectorAll(".q-opt").length;
  const chip = (w.document.querySelector("#app").textContent || "").match(/Câu \d+\/\d+/);
  console.log("  quizBox:", qblocks, "| so lua chon cau 1:", opts, "| chip cau:", chip ? chip[0] : "?");
}
console.log("DONE followup probe");
process.exit(0);
