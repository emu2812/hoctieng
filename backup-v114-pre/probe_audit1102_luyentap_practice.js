// Audit 02/11 - tab Luyen tap + man chinh VIEC HOM NAY + trang Giao tiep ban dia (READ-ONLY).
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

console.log("== 1. Tab Luyen tap EN: tim kiem + gioi thieu tra cuu ==");
{
  const w = loadWindow();
  ev(w, "go('practice')");
  const app = w.document.querySelector("#app");
  const inputs = [...app.querySelectorAll("input")].map(i => (i.placeholder || i.id || "")).filter(Boolean);
  console.log("  inputs tren tab EN: " + JSON.stringify(inputs));
  const t = txt(app);
  console.log("  co dong 'cho tra cuu'? " + (/tra cứu và luyện riêng|chỗ tra cứu/.test(t) ? "CO" : "KHONG"));
  console.log("  co the TIEP THEO NEN LUYEN? " + (/TIẾP THEO NÊN LUYỆN/.test(t) ? "CO" : "KHONG"));
  console.log("  nut chinh tren tab (btn-primary): " + JSON.stringify([...app.querySelectorAll(".btn-primary")].map(b => txt(b).slice(0, 50))));
  const h = [...app.querySelectorAll("h2,h3")].map(x => txt(x).slice(0, 60));
  console.log("  cac tieu de h2/h3: " + JSON.stringify(h));
}
console.log("== 2. O tim kiem EN loc that? ==");
{
  const w = loadWindow();
  ev(w, "go('practice')");
  const inp = w.document.querySelector("#enVocabSearch");
  console.log("  #enVocabSearch: " + (inp ? "CO placeholder=" + inp.placeholder : "KHONG"));
  if (inp) {
    const groups = w.document.querySelector("#enVocabGroups");
    const countVis = () => [...w.document.querySelectorAll("[data-vocabset]")].filter(b => { let e = b; while (e) { if (e.tagName === "DETAILS" && !e.open) return false; e = e.parentElement; } return true; }).length;
    console.log("  tong nut bo tu: " + w.document.querySelectorAll("[data-vocabset]").length);
    inp.value = "zzzzkhongco";
    try { inp.dispatchEvent(new w.window.Event("input", { bubbles: true })); } catch (e) { console.log("  dispatch err " + e.message); }
    console.log("  sau go tu khoa la: nut hien = " + countVis());
    inp.value = "";
    try { inp.dispatchEvent(new w.window.Event("input", { bubbles: true })); } catch (e) {}
    console.log("  sau xoa query: nut hien = " + countVis());
  }
}
console.log("== 3. Tab Luyen tap TC/TP/ZH: tim kiem + da dang dang luyen ==");
["tc", "tp", "zh"].forEach(tr => {
  const w = loadWindow();
  try { ev(w, 'chooseLandingTrack("' + tr + '"); go("practice")'); } catch (e) { console.log("  " + tr + " track err " + e.message); return; }
  const app = w.document.querySelector("#app");
  const inputs = [...app.querySelectorAll("input")].map(i => (i.placeholder || i.id || "")).filter(Boolean);
  const h = [...app.querySelectorAll("h2,h3")].map(x => txt(x).slice(0, 55));
  console.log("  [" + tr + "] inputs: " + JSON.stringify(inputs));
  console.log("  [" + tr + "] tieu de: " + JSON.stringify(h.slice(0, 25)));
  console.log("  [" + tr + "] so nut: " + app.querySelectorAll("button").length + "; so details: " + app.querySelectorAll("details").length);
});
console.log("== 4. Man chinh VIEC HOM NAY: co lap buoc tiep theo? ==");
{
  const w = loadWindow();
  ev(w, "var t = todayStr(); state.hard = {k1:{q:'Cau sai', lesson:'Bai', level:2, streak:0, fails:1, due:t}}; state.cards = {'s0:0':{box:2, due:t}};");
  ev(w, "go('home')");
  const app = w.document.querySelector("#app");
  const t = txt(app);
  const nextCard = w.document.querySelector("#nextCard");
  console.log("  #nextCard: " + (nextCard ? txt(nextCard).slice(0, 90) : "KHONG"));
  const m = t.match(/VIỆC HÔM NAY[\s\S]{0,600}/);
  console.log("  khoi VIEC HOM NAY: " + (m ? m[0].slice(0, 600) : "KHONG THAY"));
  console.log("  co dong 'Hom nay da xong het viec' sai? " + (/Hôm nay đã xong hết việc/.test(t) ? "CO (can doi chieu)" : "KHONG"));
}
console.log("== 5. Trang Giao tiep ban dia: vi tri tab + luat ==");
{
  const w = loadWindow();
  ev(w, "go('native')");
  const app = w.document.querySelector("#app");
  const t = txt(app);
  console.log("  2 nut: go tay? " + (/gõ tay/.test(t) ? "CO" : "KHONG") + "; noi live? " + (/nói live/.test(t) ? "CO" : "KHONG"));
  console.log("  luat CHi TIENG ANH? " + (/CHỈ TIẾNG ANH|chỉ tiếng Anh/.test(t) ? "CO" : "KHONG"));
  console.log("  mic khoa khi AI noi? " + (/mic khóa|khóa mic|Mic.*khóa/.test(t) ? "CO" : "KHONG"));
  console.log("  tu gui sau im lang? " + (/1,2 giây|tự gửi/.test(t) ? "CO" : "KHONG"));
  console.log("  can dang nhap? " + (/cần đăng nhập|Đăng nhập/.test(t) ? "CO" : "KHONG"));
  console.log("  thu tu tab: " + JSON.stringify([...w.document.querySelectorAll(".tab")].map(x => txt(x))));
  console.log("  doan dau trang (400): " + t.slice(0, 400));
}
console.log("PROBE PRACTICE DONE");
process.exit(0);
