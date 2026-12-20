// Audit 02/11 - follow-up 2: nhan cham dung shape, mockPending dung shape, EN practice summaries, countdown, goal (READ-ONLY).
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
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
const txt = (el) => (el.textContent || "").replace(/\s+/g, " ").trim();
const ev = (w, c) => w.eval(c);

console.log("== G1. Nhan cham dung shape phaseExams ==");
{
  const w = loadWindow();
  ev(w, "state.phaseExams = [{phase:1, date:'2026-10-20', listening:{band:6.0}, reading:{band:6.0}, speaking:{band:6.0, aiScore:82}, writing:{band:6.0, ai:true}}];");
  ev(w, "go('mine')");
  const t = txt(w.document.querySelector("#app"));
  console.log("  co 'Máy ước lượng'? " + (/Máy ước lượng/.test(t) ? "CO" : "KHONG"));
  console.log("  co 'Tự đánh giá'? " + (/Tự đánh giá/.test(t) ? "CO" : "KHONG"));
  const i = t.indexOf("Đợt 1");
  console.log("  dong ket qua: " + (i >= 0 ? t.slice(i, i + 220) : "KHONG THAY DOT 1"));
}
console.log("== G2. mockPending CO milestone: home VIEC + mine khong luu moc ==");
{
  const w = loadWindow();
  ev(w, "state.mockPending = {milestone:'Band 6,0', stage:'sheet', listenC:30, listenN:40, readC:28, readN:40}; state.mockTests = [];");
  ev(w, "go('home')");
  const th = txt(w.document.querySelector("#app"));
  console.log("  home co 'Thi thử đang chờ chấm'? " + (/Thi thử đang chờ chấm/.test(th) ? "CO" : "KHONG"));
  ev(w, "go('mine')");
  const tm = txt(w.document.querySelector("#app"));
  console.log("  mine co 'Mốc đã thi thử'? " + (/Mốc đã thi thử/.test(tm) ? "CO (SAI - moi pending)" : "KHONG (DUNG)"));
}
console.log("== G3. EN practice: cac details summary (da dang + de tim?) ==");
{
  const w = loadWindow();
  ev(w, "go('practice')");
  const sums = [...w.document.querySelectorAll("#app details > summary")].map(s => txt(s).slice(0, 60));
  console.log("  EN summaries (" + sums.length + "): " + JSON.stringify(sums.slice(0, 40)));
}
console.log("== G4. Quen mat khau: dem nguoc truc tiep ==");
{
  const w = loadWindow();
  ev(w, "go('mine')");
  const btn0 = w.document.querySelector("#accForgot");
  console.log("  nut #accForgot: " + (btn0 ? "CO" : "KHONG"));
  try {
    ev(w, "authForgotCountdown(2)");
    const b1 = w.document.querySelector("#accForgot");
    console.log("  ngay sau goi countdown(2): text=" + (b1 ? txt(b1) : "?") + " disabled=" + (b1 ? b1.disabled : "?"));
    setTimeout(() => {
      const b2 = w.document.querySelector("#accForgot");
      console.log("  sau ~2,5s: text=" + (b2 ? txt(b2) : "?") + " disabled=" + (b2 ? b2.disabled : "?"));
      console.log("PROBE REVIEW3 DONE");
      process.exit(0);
    }, 2500);
  } catch (e) { console.log("  countdown err: " + e.message); console.log("PROBE REVIEW3 DONE"); process.exit(0); }
}
