// Audit hanh trinh - phan 1: man chao/intro + man chinh (READ-ONLY, khong sua file web).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_audit_hanhtrinh_intro_home.js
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
  return w;
}
function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }
function btns(root) {
  return [...root.querySelectorAll("button")].map(b => "[" + (b.className || "") + "] " + txt(b).slice(0, 80)).filter(s => s.replace(/\[\]/, "").trim().length > 3);
}

// ---------- 1. MAN CHAO (chua click gi) ----------
console.log("===== INTRO (trang thai dau, chua click) =====");
(function () {
  const w = loadWindow();
  const d = w.document;
  const land = d.querySelector("#landingScreen");
  console.log("landingScreen co mat:", !!land);
  if (land) {
    console.log("--- tieu de (h1/h2/h3):");
    land.querySelectorAll("h1,h2,h3").forEach(h => console.log("  <" + h.tagName + "> " + txt(h).slice(0, 120)));
    console.log("--- toan van landing (rut gon, 2500 ky tu):");
    console.log("  " + txt(land).slice(0, 2500));
    console.log("--- cac nut tren landing:");
    btns(land).forEach(b => console.log("  " + b));
    console.log("--- co video/anh minh hoa? video=" + land.querySelectorAll("video,iframe").length + " img=" + land.querySelectorAll("img,svg").length);
  }
  console.log("--- cac nut land* toan trang:");
  ["landEn", "landZh", "landTc", "landTp", "landLogin", "landSignup", "landGuest"].forEach(id => {
    const el = d.querySelector("#" + id);
    console.log("  #" + id + ": " + (el ? '"' + txt(el).slice(0, 60) + '"' : "KHONG CO"));
  });
})();

// ---------- 2. MAN CHINH theo tung track ----------
["en", "zh", "tc", "tp"].forEach(function (track) {
  console.log("\n===== HOME track=" + track + " (guest, chua hoc gi) =====");
  try {
    const w = loadWindow();
    const d = w.document;
    try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); } catch (e) {}
    w.eval('try{state.track="' + track + '";}catch(e){}');
    w.eval('try{go("home");}catch(e){console.log("  go(home) throw: "+e.message);}');
    const app = d.querySelector("#app");
    console.log("--- tieu de (h1/h2/h3) tren home:");
    app.querySelectorAll("h1,h2,h3").forEach(h => console.log("  <" + h.tagName + "> " + txt(h).slice(0, 110)));
    console.log("--- cac the section.card (tieu de + 120 ky tu dau):");
    app.querySelectorAll("section.card").forEach((s, i) => {
      const h = s.querySelector("h1,h2,h3");
      console.log("  card" + i + (h ? " [" + txt(h).slice(0, 70) + "]" : "") + " :: " + txt(s).slice(0, 160));
    });
    const prim = [...app.querySelectorAll("button.btn-primary")].map(b => txt(b).slice(0, 60));
    console.log("--- nut btn-primary (hanh dong chinh) tren home: " + prim.length + " nut: " + JSON.stringify(prim));
    console.log("--- tong so nut tren home: " + app.querySelectorAll("button").length);
    console.log("--- toan van home (3000 ky tu):");
    console.log("  " + txt(app).slice(0, 3000));
  } catch (e) { console.log("  THROW: " + e.message); }
});

// ---------- 3. HOME khi da co tien trinh (kiem tra 1 nguon du lieu) ----------
console.log("\n===== HOME track=en CO TIEN TRINH (xp=120, vai buoc xong) =====");
(function () {
  const w = loadWindow();
  const d = w.document;
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); } catch (e) {}
  w.eval('try{state.track="en"; state.xp=120; go("home");}catch(e){console.log("  throw: "+e.message);}');
  const app = d.querySelector("#app");
  const t = txt(app);
  console.log("--- cac cho xuat hien so 120 (XP) tren home:");
  (t.match(/.{0,25}120.{0,25}/g) || []).forEach(m => console.log("  ..." + m + "..."));
  console.log("--- nut btn-primary: " + JSON.stringify([...app.querySelectorAll("button.btn-primary")].map(b => txt(b).slice(0, 60))));
  console.log("--- toan van home (1500 ky tu): " + t.slice(0, 1500));
})();
console.log("\nDONE probe intro_home");
