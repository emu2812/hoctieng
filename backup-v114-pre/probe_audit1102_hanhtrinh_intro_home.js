// SOI 02/11 - intro + man chinh 4 track (READ-ONLY).
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const vc = new VirtualConsole();
vc.on("jsdomError", e => console.log("JSDOM_ERROR: " + (e.message || e)));
function fresh(seedObj) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seedObj || { xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
  w.eval("render();");
  return w;
}
function txt(el) { return (el ? (el.textContent || "") : "").replace(/\s+/g, " ").trim(); }
function ev(w, code) { try { return w.eval(code); } catch (e) { return "THROW:" + e.message; } }

// ---------- INTRO ----------
console.log("===== INTRO =====");
(function () {
  const w = fresh();
  const land = w.document.querySelector("#landingScreen");
  console.log("landing co mat: " + !!land);
  if (land) {
    console.log("h1/h2/h3: " + JSON.stringify([...land.querySelectorAll("h1,h2,h3")].map(h => txt(h).slice(0, 90))));
    console.log("video/iframe/img/svg: " + land.querySelectorAll("video,iframe").length + "/" + land.querySelectorAll("img").length + "/" + land.querySelectorAll("svg").length);
    console.log("chuoi '2812 la ban dong hanh' xuat hien: " + (txt(land).indexOf("2812 là bạn đồng hành") >= 0));
    console.log("giai thich thuat ngu: Band0=" + (txt(land).indexOf("mới bắt đầu hoàn toàn") >= 0) + " HSK=" + (txt(land).indexOf("từ mới bắt đầu (cấp 1)") >= 0) + " TOEIC=" + (txt(land).indexOf("càng cao càng giỏi") >= 0) + " TOPIK=" + (txt(land).indexOf("cấp 1–2 cơ bản") >= 0));
    console.log("van landing (1200 ky tu): " + txt(land).slice(0, 1200));
  }
  ["landEn", "landZh", "landTc", "landTp", "landGuest"].forEach(id => {
    const el = w.document.querySelector("#" + id);
    console.log("#" + id + ": " + (el ? '"' + txt(el).slice(0, 60) + '"' : "KHONG CO"));
  });
})();

// ---------- HOME 4 track: guest moi + xp=120 ----------
["en", "zh", "tc", "tp"].forEach(function (track) {
  [0, 120].forEach(function (xp) {
    console.log("\n===== HOME track=" + track + " xp=" + xp + " =====");
    const w = fresh({ xp: xp, hard: {}, state: {}, lessons: {} });
    try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); } catch (e) {}
    w.eval('try{state.track="' + track + '";}catch(e){}');
    w.eval('try{go("home");}catch(e){}');
    const app = w.document.querySelector("#app");
    console.log("btn-primary: " + JSON.stringify([...app.querySelectorAll("button.btn-primary")].map(b => txt(b).slice(0, 60))));
    console.log("tong nut: " + app.querySelectorAll("button").length + " | path-node: " + app.querySelectorAll(".path-node").length);
    console.log("CHAO BAN MOI hien: " + (txt(app).indexOf("CHÀO BẠN MỚI") >= 0));
    console.log("loi chao 2812: " + (txt(app).match(/2812[^.]{0,40}/g) || []).slice(0, 2).join(" // "));
    console.log("Muc tieu: " + (txt(app).match(/Mục tiêu[^·]{0,45}/g) || []).slice(0, 2).join(" // "));
    console.log("Vi tri: " + (txt(app).match(/Vị trí:[^.]{0,60}/g) || []).join(" // "));
    console.log("cac card (h3 + 100 ky tu):");
    app.querySelectorAll("section.card").forEach((s, i) => {
      const h = s.querySelector("h1,h2,h3");
      console.log("  card" + i + (h ? " [" + txt(h).slice(0, 60) + "]" : "") + " :: " + txt(s).slice(0, 130));
    });
  });
});
console.log("\nDONE intro_home");
