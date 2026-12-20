// Audit hanh trinh - mini follow-up (READ-ONLY).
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
  try { w.eval("render();"); } catch (e) {}
  return w;
}
function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }

// a. TC vocab: lat het the -> co nut Xong?
console.log("===== (a) TC vocab: lat het the =====");
(function () {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("tc"); go("roadmap");}catch(e){}');
  const btn = w.document.querySelector('button[data-tcstep="v0"]');
  if (!btn) { console.log("  khong thay v0"); return; }
  const d = btn.closest("details"); if (d) d.open = true;
  try { btn.click(); } catch (e) {}
  const app = w.document.querySelector("#app");
  const shows = [...app.querySelectorAll("button.tcshow")];
  console.log("  so nut Hien nghia: " + shows.length);
  shows.forEach(b => { try { b.click(); } catch (e) {} });
  const allBtns = [...app.querySelectorAll("button")].map(b => txt(b).slice(0, 45));
  console.log("  TAT CA nut sau khi lat het (" + allBtns.length + "): " + JSON.stringify(allBtns.slice(0, 40)));
  console.log("  co nut Xong/Hoan thanh? " + (allBtns.some(t => /Xong|Hoàn thành/.test(t)) ? "CO" : "KHONG"));
  const t = txt(app);
  console.log("  cuoi bai (500 ky tu cuoi): " + t.slice(-500));
})();

// b. EN Chuong 1 steps 2/3/4: click tuoi (query moi moi lan)
console.log("\n===== (b) EN Chuong 1 steps 2/3/4 (query moi) =====");
(function () {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("en"); go("roadmap");}catch(e){}');
  [1, 2, 3].forEach(function (i) {
    const app = w.document.querySelector("#app");
    const ch1 = [...app.querySelectorAll("section.card")].find(c => /Chương 1:/.test(txt(c)));
    const rows = ch1 ? [...ch1.querySelectorAll("button.step-row")] : [];
    if (!rows[i]) { console.log("  step " + (i + 1) + ": khong co"); return; }
    const label = txt(rows[i]).slice(0, 55);
    const before = txt(app).slice(0, 80);
    try { rows[i].click(); } catch (e) { console.log("  click throw: " + e.message); }
    const t = txt(w.document.querySelector("#app"));
    const changed = t.slice(0, 80) !== before;
    console.log("  step " + (i + 1) + " (" + label + "): man doi? " + (changed ? "CO: " + t.slice(0, 160) : "KHONG (van map)"));
    w.eval('try{go("roadmap");}catch(e){}');
  });
})();

// c. EN speak: tim "Hometown"
console.log("\n===== (c) EN speak Hometown =====");
(function () {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("en"); go("roadmap");}catch(e){}');
  const rows = [...w.document.querySelectorAll("button.step-row")];
  const b = rows.find(x => /Hometown/.test(txt(x)));
  console.log("  nut Hometown: " + (b ? txt(b).slice(0, 90) : "KHONG TIM THAY"));
  if (b) {
    try { b.click(); } catch (e) { console.log("click throw: " + e.message); }
    const app = w.document.querySelector("#app");
    const t = txt(app);
    console.log("  man speak (800): " + t.slice(0, 800));
    console.log("  nut: " + [...app.querySelectorAll("button")].slice(0, 12).map(x => txt(x).slice(0, 40)).join(" | "));
    console.log("  4 tieu chi? " + (/tiêu chí/i.test(t) ? "CO" : "KHONG") + "; AI? " + (/AI/i.test(t) ? "CO" : "KHONG"));
  }
})();

// d. EN map: nut hien ngay theo tung section + TC 0/132 ngu canh
console.log("\n===== (d) EN map visible buttons per section; TC 0/132 =====");
(function () {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("en"); go("roadmap");}catch(e){}');
  const app = w.document.querySelector("#app");
  [...app.querySelectorAll("section.card")].forEach((c, i) => {
    const vis = [...c.querySelectorAll("button")].filter(b => { const dd = b.closest("details"); return !(dd && !dd.open); });
    if (vis.length) console.log("  EN card" + i + " [" + txt(c.querySelector("h3") || c.querySelector("h2") || { textContent: "" }).slice(0, 45) + "]: " + vis.length + " nut hien");
  });
  const w2 = loadWindow();
  w2.eval('try{chooseLandingTrack("tc"); go("roadmap");}catch(e){}');
  const t2 = txt(w2.document.querySelector("#app"));
  console.log("  TC ngu canh '0/132': " + JSON.stringify(t2.match(/.{0,50}0\/132.{0,50}/g) || []));
  console.log("  TC ngu canh 'Các bước (132)': " + JSON.stringify(t2.match(/.{0,30}Các bước \(132\).{0,30}/g) || []));
  console.log("  TC ngu canh '0/133': " + JSON.stringify((t2.match(/.{0,30}0\/133.{0,30}/g) || []).slice(0, 3)));
})();
console.log("\nDONE mini");
