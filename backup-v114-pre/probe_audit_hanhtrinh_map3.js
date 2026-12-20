// Audit hanh trinh - phan 2b: cong c0 khi click, khoa Hangul toast, EN map chi tiet, ZH map chi tiet (READ-ONLY).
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
function tcWin(doneIds) {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("tc"); state.tcDone=' + JSON.stringify(doneIds) + '; go("roadmap");}catch(e){console.log("throw:"+e.message);}');
  return w;
}

// 1. Click nut kiem tra c0 o 0% va 79%
console.log("===== CLICK c0 o 0% va 79% (tc) =====");
(function () {
  const w0 = loadWindow();
  w0.eval('try{chooseLandingTrack("tc"); go("roadmap");}catch(e){}');
  const stages = w0.eval("TC_STAGES"), meta = w0.eval("tcStepMeta");
  const learn0 = stages[0].steps.filter(s => { const m = meta(s); return m && m.kind !== "check" && m.kind !== "mock"; });
  [0, Math.floor(learn0.length * 0.79)].forEach(function (n) {
    const done = {};
    learn0.slice(0, n).forEach(s => done[s] = true);
    const w = tcWin(done);
    const app = w.document.querySelector("#app");
    const c0 = app.querySelector('[data-tcstep="c0"]');
    // Van ban quanh nut c0 (the cha gan nhat)
    let around = "";
    if (c0) {
      let p = c0.parentElement;
      for (let i = 0; i < 3 && p; i++) { around = txt(p); if (around.length > 80) break; p = p.parentElement; }
    }
    console.log("--- " + n + "/" + learn0.length + ": quanh nut c0: " + around.slice(0, 300));
    try {
      if (c0) c0.click();
      const t2 = txt(w.document.querySelector("#app"));
      console.log("    sau click c0: " + t2.slice(0, 300));
      console.log("    co thong bao chua du 80%? " + (/80%|chưa đủ|chưa mở|khóa/i.test(t2.slice(0, 600)) ? "CO" : "KHONG (mo thang bai kiem tra?)"));
    } catch (e) { console.log("    click throw: " + e.message); }
  });
})();

// 2. Click Hangul khoa: co toast?
console.log("\n===== CLICK Hangul khoa h1 (tp, 0 tien trinh) =====");
(function () {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("tp"); go("roadmap");}catch(e){}');
  const app = w.document.querySelector("#app");
  const card0 = app.querySelector("section.card.chapter-row");
  const b1 = card0 ? [...card0.querySelectorAll("button.step-row")].find(x => x.getAttribute("data-tpstep") === "h1") : null;
  console.log("nut h1: " + (b1 ? "co, text=" + txt(b1).slice(0, 60) : "KHONG CO"));
  if (b1) {
    try { b1.click(); } catch (e) { console.log("click throw: " + e.message); }
    const t = txt(w.document.querySelector("#app"));
    const toast = w.document.querySelector(".toast, [class*=toast]");
    console.log("sau click: toast element: " + (toast ? txt(toast).slice(0, 120) : "KHONG CO"));
    console.log("sau click: man hien (300 ky tu): " + t.slice(0, 300));
    console.log("co cau giai thich khoa? " + (/khóa|chưa mở|học xong|trước/i.test(t.slice(0, 800)) ? "CO" : "KHONG"));
  }
})();

// 3. EN map: 14 "Tiep theo" la gi + Chuong 1 vs Band 0
console.log("\n===== EN MAP chi tiet =====");
(function () {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("en"); go("roadmap");}catch(e){console.log("throw:"+e.message);}');
  const app = w.document.querySelector("#app");
  const t = txt(app);
  const ctx = t.match(/.{0,45}Tiếp theo.{0,55}/g) || [];
  console.log("--- cac ngu canh 'Tiếp theo' (" + ctx.length + "):");
  ctx.forEach(c => console.log("  ..." + c + "..."));
  // Chuong 1: co nut step-row khong? click duoc khong?
  const cards = [...app.querySelectorAll("section.card")];
  const ch1 = cards.find(c => /Chương 1:/.test(txt(c)));
  console.log("--- card Chuong 1 text (400): " + (ch1 ? txt(ch1).slice(0, 400) : "KHONG CO"));
  if (ch1) {
    const rows = ch1.querySelectorAll("button.step-row");
    console.log("--- so step-row trong card Chuong 1: " + rows.length + " | class nut dau: " + (rows[0] ? rows[0].className : "?"));
    try {
      if (rows[0]) { rows[0].click(); console.log("--- click step Chuong 1: man sau (200): " + txt(w.document.querySelector("#app")).slice(0, 200)); }
    } catch (e) { console.log("click throw: " + e.message); }
  }
  const band0 = cards.find(c => /Chương Band 0:/.test(txt(c)));
  console.log("--- card Band 0 text (300): " + (band0 ? txt(band0).slice(0, 300) : "KHONG CO"));
  // So sanh tieu de buoc Chuong 1 vs Band 0
  if (ch1 && band0) {
    const t1 = [...ch1.querySelectorAll("button.step-row")].map(b => txt(b).slice(0, 40));
    const t0 = [...band0.querySelectorAll("button.step-row")].map(b => txt(b).slice(0, 40));
    console.log("--- step Chuong 1: " + JSON.stringify(t1));
    console.log("--- step Band 0 (10 dau): " + JSON.stringify(t0.slice(0, 10)));
  }
})();

// 4. ZH map: node 13/12 + 0/20 + thu tu node
console.log("\n===== ZH MAP chi tiet =====");
(function () {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("zh"); go("roadmap");}catch(e){console.log("throw:"+e.message);}');
  const app = w.document.querySelector("#app");
  const t = txt(app);
  const bad = t.match(/.{0,60}13\/12.{0,60}/g) || [];
  console.log("--- ngu canh '13/12': " + JSON.stringify(bad));
  const nodes = [...app.querySelectorAll("button.path-node")];
  console.log("--- so path-node: " + nodes.length);
  console.log("--- 12 node dau (label + loai):");
  nodes.slice(0, 12).forEach(n => console.log("  [" + (n.className || "") + "] " + txt(n).slice(0, 100)));
  // Node co '0/20'
  const n20 = nodes.filter(n => /0\/20/.test(txt(n)));
  console.log("--- so node chua '0/20': " + n20.length + "; vi du 3 node: " + n20.slice(0, 3).map(n => txt(n).slice(0, 90)).join(" || "));
  // Thu tu loai node: lay chuoi loai tu 60 node dau (doan tu 'Pinyin', 'Từ', 'Nghe', 'Đọc', 'Nói', 'Viết', 'Ngữ pháp', 'Chặng')
  function kindOf(s) {
    if (/Phát âm|Pinyin|Thanh/.test(s)) return "pron";
    if (/Chặng \d/.test(s)) return "STAGE";
    if (/Ngữ pháp/.test(s)) return "gram";
    if (/Nghe/.test(s)) return "listen";
    if (/Đọc/.test(s)) return "read";
    if (/Nói|nhập vai|HSKK/.test(s)) return "speak";
    if (/Viết|viết chữ/.test(s)) return "write";
    if (/Kiểm tra/.test(s)) return "check";
    if (/Thi thử/.test(s)) return "mock";
    return "vocab?";
  }
  const seq = nodes.slice(0, 60).map(n => kindOf(txt(n)));
  const r = [];
  seq.forEach(k => { if (!r.length || r[r.length - 1].k !== k) r.push({ k: k, n: 1 }); else r[r.length - 1].n++; });
  console.log("--- runs 60 node dau ZH: " + r.map(x => x.k + "x" + x.n).join(","));
  // Co details 'Muc tieu' tren ZH map?
  console.log("--- 'Mục tiêu' tren ZH map: " + (t.match(/Mục tiêu/g) || []).length + "; 'Ghi chú lộ trình': " + (t.match(/Ghi chú/g) || []).length);
})();
console.log("\nDONE probe map3");
