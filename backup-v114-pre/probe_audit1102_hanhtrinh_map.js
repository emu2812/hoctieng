// SOI 02/11 - Ban do 4 track (READ-ONLY).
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
function countStr(w, s) { const t = txt(w.document.querySelector("#app")); let n = 0, i = 0; while ((i = t.indexOf(s, i)) >= 0) { n++; i += s.length; } return n; }

// ---------- EN MAP ----------
console.log("===== MAP EN (fresh) =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("en"); go("roadmap");');
  const app = w.document.querySelector("#app");
  console.log("tong nut map: " + app.querySelectorAll("button").length);
  console.log("chip 'Tiep theo' trong step-row: " + [...app.querySelectorAll("button.step-row .chip")].filter(c => txt(c).indexOf("Tiếp theo") >= 0).length);
  console.log("chuoi '80%' tren map: " + countStr(w, "80%"));
  console.log("chuoi 'chuẩn nội bộ' tren map: " + countStr(w, "chuẩn nội bộ"));
  console.log("chuoi 'Da bo qua' tren map: " + countStr(w, "Đã bỏ qua"));
  console.log("the chuong (chapter-row): " + app.querySelectorAll(".chapter-row").length);
  console.log("cac the chuong (tieu de + chip):");
  app.querySelectorAll(".chapter-row").forEach((c, i) => {
    console.log("  ch" + i + ": " + txt(c).slice(0, 150));
  });
  console.log("section ngoai ban do (cuoi map): " + txt(app).slice(-600));
})();

// ---------- TC MAP ----------
console.log("\n===== MAP TC (fresh) =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("tc"); go("roadmap");');
  const app = w.document.querySelector("#app");
  console.log("tong nut map: " + app.querySelectorAll("button").length);
  console.log("Muc tieu xuat hien: " + countStr(w, "Mục tiêu") + " | Hoc xong lam duoc: " + countStr(w, "Học xong làm được"));
  console.log("chip mau so (vi du 5 chip dau): " + JSON.stringify([...app.querySelectorAll(".chip")].slice(0, 8).map(c => txt(c))));
  console.log("cac the chang (tieu de + 130 ky tu):");
  app.querySelectorAll(".chapter-row").forEach((c, i) => console.log("  ch" + i + ": " + txt(c).slice(0, 150)));
  console.log("nut kiem tra/thi thu tach khoi details: " + [...app.querySelectorAll("button")].filter(b => /Kiểm tra cuối chặng|Thi thử/.test(txt(b))).map(b => txt(b).slice(0, 50)).join(" // "));
  console.log("chuoi 'buoc hoc' tren map: " + countStr(w, "bước học"));
  console.log("chuoi '/133' hoac '/132' tren map: /133=" + countStr(w, "/133") + " /132=" + countStr(w, "/132"));
})();

// ---------- TP MAP ----------
console.log("\n===== MAP TP (fresh) =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("tp"); go("roadmap");');
  const app = w.document.querySelector("#app");
  console.log("tong nut map: " + app.querySelectorAll("button").length);
  console.log("Muc tieu: " + countStr(w, "Mục tiêu") + " | Hoc xong lam duoc: " + countStr(w, "Học xong làm được"));
  const hBtns = [...app.querySelectorAll('button[data-tpstep]')].slice(0, 8).map(b => b.getAttribute("data-tpstep") + ":" + txt(b).slice(0, 40));
  console.log("nut Hangul dau: " + JSON.stringify(hBtns));
  console.log("nut khoa (icon khoa) tren map: " + [...app.querySelectorAll("button")].filter(b => txt(b).indexOf("🔒") >= 0).length);
  console.log("cac the chang: ");
  app.querySelectorAll(".chapter-row").forEach((c, i) => console.log("  ch" + i + ": " + txt(c).slice(0, 150)));
  // bam buoc Hangul bi khoa
  const locked = [...app.querySelectorAll("button")].find(b => txt(b).indexOf("🔒") >= 0);
  if (locked) { locked.click(); console.log("bam nut khoa: dialog/hop hien = " + (w.document.querySelector("#nudgeModal") ? w.document.querySelector("#nudgeModal").style.display : "no-el") + " | toast = " + (w.document.querySelector(".toast") ? "co" : "khong") + " | curLesson = " + ev(w, "curLesson ? 'SET' : 'null'")); }
})();

// ---------- ZH MAP ----------
console.log("\n===== MAP ZH (fresh) =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("zh"); go("roadmap");');
  const app = w.document.querySelector("#app");
  console.log("tong nut map: " + app.querySelectorAll("button").length + " | path-node: " + app.querySelectorAll(".path-node").length);
  console.log("path-node NGOAI details dong: " + [...app.querySelectorAll(".path-node")].filter(n => !n.closest("details:not([open])")).length);
  console.log("Muc tieu: " + countStr(w, "Mục tiêu") + " | Hoc xong lam duoc: " + countStr(w, "Học xong làm được"));
  console.log("details 'Cac buoc hoc': " + [...app.querySelectorAll("details")].filter(d => txt(d.querySelector("summary") || {}).indexOf("Các bước học") >= 0).length);
  console.log("chuoi 'He E' tren map: " + countStr(w, "Hệ E") + " | giai thich he E: " + (txt(app).indexOf("khung HSK 3.0 mới") >= 0));
  console.log("chuoi '150'/'300' tren map: " + countStr(w, "150") + "/" + countStr(w, "300"));
  console.log("cac khoi chang (200 ky tu dau moi khoi): ");
  const heads = txt(app).split("Chặng").slice(1, 7);
  heads.forEach((h, i) => console.log("  chang" + (i + 1) + ": " + h.slice(0, 160)));
})();

// ---------- MAP EN co tien trinh: chip Tiep theo duy nhat? ----------
console.log("\n===== MAP EN (xp=120, vai buoc xong) =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("en"); go("roadmap");');
  w.eval("finishStep('classroom'); go('roadmap');");
  const app = w.document.querySelector("#app");
  console.log("nextLearnStep = " + ev(w, "nextLearnStep().id"));
  console.log("chip 'Tiep theo' trong step-row: " + [...app.querySelectorAll("button.step-row .chip")].filter(c => txt(c).indexOf("Tiếp theo") >= 0).length);
  console.log("hang .cur: " + app.querySelectorAll("button.step-row.cur").length);
})();
console.log("\nDONE map");
