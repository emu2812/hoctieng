// Test SPEC 29/10/2026 (2): Tro giang, 29/10/2026.
// Assert: (1) tab Luyen tap co the Tro giang, nut mo dung loai bai;
// (2) prompt AI giu y goc, khong viet thay, khong them y moi, va chua dung
// ban cua hoc vien; (3) ban nhap luu vao state.specTutor (cung localStorage
// ielts_rebuild_v1); (4) doi loai bai giu nguyen ban nhap; (5) bam AI nang cap
// voi ban trong thi khong goi AI; (6) AI tra ve thi hien doi chieu 2 cot
// (ban goc + ban nang cap) — AI o day duoc stub trong test, tren may that can
// dang nhap (duong callAiTutorChat da co).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_spec_tutor.js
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
  w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content.js", "utf8") + "\n" + /* (v304 A3) nap tu cay that — truoc do nap ban cu 16/11 o english-web-standalone, do nham cay v303 */
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : ""; }
(async () => {
  const w = loadWindow({ entrySkipped: true, track: "en" });
  w.eval("authState.vip = true"); /* v129: nut AI Tro giang chi mo cho VIP — probe luong AI chay phien VIP */
  w.eval("go('practice')");
  /* (v304 S2) cum G6 (Tro chuyen AI) da bo han — the Tro giang [data-spectutor]
     khong con tren Luyen tap; chi con link #s2AiLink sang tab Hoi thoai AI.
     Bai Tro giang (specTutor) van con, mo truc tiep de kiem luong VIP ben trong. */
  check("Luyen tap KHONG con the Tro giang (G6 bo — S2), chi con link AI cuoi tab", !w.document.querySelector('[data-spectutor="write"]') && !!w.document.querySelector("#s2AiLink"));
  w.eval("openLesson({type:'specTutor', tutorKind:'write'})");
  const btn = w.document.querySelector("#specTutorWrite");
  check("Tro giang co nut Dan y Writing", !!btn);
  check("Nut mo dung bai Tro giang loai write", w.eval("curLesson && curLesson.type") === "specTutor" && w.eval("curLesson.tutorKind") === "write", JSON.stringify(w.eval("curLesson")));
  check("Tro giang co o nhap ban cua hoc vien", !!w.document.querySelector("#specTutorDraft"));
  check("Tro giang co nut AI nang cap", !!w.document.querySelector("#specTutorGo"));

  // (2) Prompt giu y
  const pw = w.eval("specTutorPrompt('write', 'Mo bai: Hoc truc tuyen ngay cang pho bien.')");
  check("Prompt Writing giu y goc", pw.includes("giữ nguyên ý") && pw.includes("giữ nguyên thứ tự ý"));
  check("Prompt Writing cam viet thay / them y moi", pw.includes("không viết thay") || pw.includes("không viết một bài luận mới"));
  check("Prompt Writing chua dung ban hoc vien", pw.includes("Mo bai: Hoc truc tuyen ngay cang pho bien."));
  const ps = w.eval("specTutorPrompt('speak', 'Toi thich doc sach.')");
  check("Prompt Speaking giu y goc va chua ban hoc vien", ps.includes("giữ nguyên ý") && ps.includes("Toi thich doc sach."));

  // (5) Ban trong -> khong goi AI, khong busy
  const goBtn = w.document.querySelector("#specTutorGo");
  if (goBtn) goBtn.click();
  check("Ban trong bam AI thi khong busy", !w.eval("curLesson.tutorBusy"));

  // (3)+(4) Luu ban nhap + doi loai giu ban
  const ta = w.document.querySelector("#specTutorDraft");
  ta.value = "Mở bài: Học trực tuyến.\nThân bài: Tiết kiệm thời gian.";
  w.document.querySelector("#specTutorSave").click();
  const saved = JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}");
  check("Ban nhap luu vao state.specTutor", saved.specTutor && saved.specTutor.draft.includes("Tiết kiệm thời gian"), JSON.stringify(saved.specTutor));
  w.document.querySelector("#specTutorSpeak").click();
  check("Doi sang Speaking giu nguyen ban nhap", (w.document.querySelector("#specTutorDraft") || {}).value.includes("Tiết kiệm thời gian"));
  check("Doi sang Speaking doi tieu de", txt(w, "#app").includes("Câu trả lời Speaking"));

  // (6) AI tra ve -> 2 cot (stub callAiTutorChat trong test)
  w.eval("callAiTutorChat = function(){ return Promise.resolve('BẢN NÂNG CẤP GIỮ Ý: Học trực tuyến ngày càng phổ biến vì tiết kiệm thời gian.'); };");
  w.document.querySelector("#specTutorGo").click();
  await new Promise(r => setTimeout(r, 100));
  const body = w.document.body.textContent || "";
  check("AI nang cap hien ban nang cap", body.includes("BẢN NÂNG CẤP GIỮ Ý"));
  check("Doi chieu 2 cot giu ca ban goc", body.includes("Tiết kiệm thời gian") && body.includes("BẢN NÂNG CẤP GIỮ Ý"));

  console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("FAIL: test crash :: " + (e && e.stack || e)); process.exit(1); });
