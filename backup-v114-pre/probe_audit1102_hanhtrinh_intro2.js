// SOI 02/11 - intro tinh (khong render) + home EN path-node + home ZH co tien trinh ZH.
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const vc = new VirtualConsole();
vc.on("jsdomError", e => console.log("JSDOM_ERROR: " + (e.message || e)));
function load(noRender, seedObj) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  if (seedObj) w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seedObj));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
  if (!noRender) w.eval("render();");
  return w;
}
function txt(el) { return (el ? (el.textContent || "") : "").replace(/\s+/g, " ").trim(); }

console.log("===== INTRO TINH (khong goi render) =====");
(function () {
  const w = load(true, null);
  const land = w.document.querySelector("#landingScreen");
  console.log("landingScreen: " + !!land + " | display: " + (land ? land.style.display : "-"));
  if (land) {
    console.log("h1/h2/h3: " + JSON.stringify([...land.querySelectorAll("h1,h2,h3")].map(h => txt(h).slice(0, 90))));
    console.log("video/iframe/img/svg: " + land.querySelectorAll("video,iframe").length + "/" + land.querySelectorAll("img").length + "/" + land.querySelectorAll("svg").length);
    const t = txt(land);
    console.log("'2812 la ban dong hanh': " + (t.indexOf("2812 là bạn đồng hành") >= 0));
    console.log("giai thich: Band0=" + (t.indexOf("mới bắt đầu hoàn toàn") >= 0) + " HSK=" + (t.indexOf("từ mới bắt đầu (cấp 1)") >= 0) + " TOEIC=" + (t.indexOf("càng cao càng giỏi") >= 0) + " TOPIK=" + (t.indexOf("cấp 1–2 cơ bản") >= 0));
    console.log("phuong phap 3 buoc: " + (t.indexOf("Lý thuyết") >= 0 && t.indexOf("Thực hành") >= 0 && t.indexOf("Kiểm tra") >= 0));
    console.log("mien phi + tu soan: " + (t.indexOf("miễn phí") >= 0) + "/" + (t.indexOf("tự soạn") >= 0));
    console.log("van intro (1500 ky tu): " + t.slice(0, 1500));
    console.log("nut intro: " + JSON.stringify([...land.querySelectorAll("button")].map(b => txt(b).slice(0, 50))));
  }
})();

console.log("\n===== HOME EN xp=120: 8 path-node la gi? =====");
(function () {
  const w = load(false, { xp: 120, hard: {}, state: {}, lessons: {} });
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); } catch (e) {}
  w.eval('try{state.track="en"; go("home");}catch(e){}');
  const app = w.document.querySelector("#app");
  [...app.querySelectorAll(".path-node")].forEach((n, i) => console.log("  node" + i + ": [" + (n.className || "") + "] " + txt(n).slice(0, 90)));
})();

console.log("\n===== HOME ZH co tien trinh ZH (pinyin xong 2 + bo qua xep lop) =====");
(function () {
  const seed = { xp: 120, hard: {}, lessons: {}, state: { track: "zh", trackChosen: true, zhEntrySkipped: true, zhPhDone: {}, zhDone: {} } };
  const w = load(false, seed);
  // dat zhPhDone qua state truc tiep
  w.eval('try{ state.track="zh"; state.zhEntrySkipped=true; var ph = (typeof ZH_PH_STEPS !== "undefined" ? ZH_PH_STEPS : []); if (ph[0]) state.zhPhDone[ph[0].id]=true; if (ph[1]) state.zhPhDone[ph[1].id]=true; go("home"); }catch(e){ console.log("seed throw: "+e.message); }');
  const app = w.document.querySelector("#app");
  console.log("CHAO BAN MOI hien: " + (txt(app).indexOf("CHÀO BẠN MỚI") >= 0));
  console.log("btn-primary: " + JSON.stringify([...app.querySelectorAll("button.btn-primary")].map(b => txt(b).slice(0, 60))));
  console.log("Vi tri: " + (txt(app).match(/Vị trí:[^.]{0,80}/g) || []).join(" // "));
  console.log("tong nut: " + app.querySelectorAll("button").length);
  app.querySelectorAll("section.card").forEach((s, i) => {
    const h = s.querySelector("h1,h2,h3");
    console.log("  card" + i + (h ? " [" + txt(h).slice(0, 60) + "]" : "") + " :: " + txt(s).slice(0, 130));
  });
})();
console.log("\nDONE intro2");
