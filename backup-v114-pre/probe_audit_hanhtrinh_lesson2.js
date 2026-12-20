// Audit hanh trinh - phan 3b: phan hoi sau tra loi, nut Xong, EN step future, TP write co tien trinh, ZH bo qua, EN speak/task that (READ-ONLY).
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
function tcWin() {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("tc"); go("roadmap");}catch(e){}');
  return w;
}
function firstStepOf(track, kind) {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("' + track + '");}catch(e){}');
  const stages = w.eval(track === "tc" ? "TC_STAGES" : "TP_STAGES");
  const meta = w.eval(track === "tc" ? "tcStepMeta" : "tpStepMeta");
  for (const st of stages) for (const s of st.steps) {
    try { const m = meta(s); if (m && m.kind === kind) return s; } catch (e) {}
  }
  return null;
}
function openTc(id) {
  const w = tcWin();
  const btn = w.document.querySelector('button[data-tcstep="' + id + '"]');
  if (!btn) return null;
  const d = btn.closest("details"); if (d) d.open = true;
  try { btn.click(); } catch (e) {}
  return w;
}

// 1. TC listen: click dap an -> phan hoi?
console.log("===== TC listen: phan hoi sau khi chon dap an =====");
(function () {
  const w = openTc(firstStepOf("tc", "listen"));
  if (!w) { console.log("  khong mo duoc"); return; }
  const app = w.document.querySelector("#app");
  const opts = [...app.querySelectorAll("button.tcopt")];
  console.log("  so lua chon: " + opts.length);
  if (opts[0]) {
    try { opts[0].click(); } catch (e) { console.log("click throw: " + e.message); }
    const t = txt(app);
    console.log("  sau click dap an 1 (400): " + t.slice(0, 400));
    console.log("  co 'Đúng'/'Sai'/giai thich? " + (/Đúng|Sai|Giải thích|Vì sao/i.test(t) ? "CO" : "KHONG"));
  }
})();

// 2. TC read: click dap an -> phan hoi?
console.log("\n===== TC read: phan hoi sau khi chon dap an =====");
(function () {
  const w = openTc(firstStepOf("tc", "read"));
  if (!w) { console.log("  khong mo duoc"); return; }
  const app = w.document.querySelector("#app");
  const opts = [...app.querySelectorAll("button.tcopt")];
  if (opts[0]) {
    try { opts[0].click(); } catch (e) {}
    const t = txt(app);
    console.log("  sau click (400): " + t.slice(0, 400));
    console.log("  co 'Đúng'/'Sai'/giai thich? " + (/Đúng|Sai|Giải thích|Vì sao/i.test(t) ? "CO" : "KHONG"));
  }
})();

// 3. TC vocab: click "Xong bai nay" -> dieu gi xay ra?
console.log("\n===== TC vocab: click Xong bai nay =====");
(function () {
  const w = openTc(firstStepOf("tc", "vocab"));
  if (!w) { console.log("  khong mo duoc"); return; }
  const app = w.document.querySelector("#app");
  const done = [...app.querySelectorAll("button")].find(b => /Xong bài này/.test(txt(b)));
  console.log("  nut Xong: " + (done ? "CO: " + txt(done).slice(0, 50) : "KHONG"));
  if (done) {
    try { done.click(); } catch (e) { console.log("click throw: " + e.message); }
    console.log("  sau click Xong (400): " + txt(w.document.querySelector("#app")).slice(0, 400));
  }
})();

// 4. EN: click step 2 (future) va step 5 (pron) cua Chuong 1
console.log("\n===== EN Chuong 1: click step future (2) va pron (5) =====");
(function () {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("en"); go("roadmap");}catch(e){}');
  const app = w.document.querySelector("#app");
  const ch1 = [...app.querySelectorAll("section.card")].find(c => /Chương 1:/.test(txt(c)));
  const rows = ch1 ? [...ch1.querySelectorAll("button.step-row")] : [];
  console.log("  step-rows Chuong 1: " + rows.length);
  [1, 4].forEach(function (i) {
    if (!rows[i]) return;
    const label = txt(rows[i]).slice(0, 50);
    try { rows[i].click(); } catch (e) { console.log("  click throw: " + e.message); }
    const t = txt(w.document.querySelector("#app"));
    const isLesson = /Vị trí: Chương 1 · Bước/.test(t);
    console.log("  click step " + (i + 1) + " (" + label + "): mo bai? " + (isLesson ? "CO: " + t.slice(0, 150) : "KHONG (van o map?)"));
    // quay lai map de thu step tiep theo
    w.eval('try{go("roadmap");}catch(e){}');
  });
})();

// 5. TP write co tien trinh (Hangul xong + Cap 1 80%+)
console.log("\n===== TP write co tien trinh =====");
(function () {
  const w0 = loadWindow();
  w0.eval('try{chooseLandingTrack("tp");}catch(e){}');
  const stages = w0.eval("TP_STAGES"), meta = w0.eval("tpStepMeta");
  const learn1 = stages[1].steps.filter(s => { const m = meta(s); return m && m.kind !== "check" && m.kind !== "mock"; });
  const wstep = stages[1].steps.find(s => { try { return meta(s).kind === "write"; } catch (e) { return false; } });
  console.log("  Cap 1: buoc hoc=" + learn1.length + ", buoc write dau=" + wstep);
  const done = {};
  stages[0].steps.forEach(s => done[s] = true);
  learn1.slice(0, Math.ceil(learn1.length * 0.85)).forEach(s => done[s] = true);
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("tp"); state.tpDone=' + JSON.stringify(done) + '; go("roadmap");}catch(e){console.log("throw:"+e.message);}');
  const btn = w.document.querySelector('button[data-tpstep="' + wstep + '"]');
  console.log("  nut write: " + (btn ? "CO: " + txt(btn).slice(0, 60) : "KHONG"));
  if (btn) {
    const d = btn.closest("details"); if (d) d.open = true;
    try { btn.click(); } catch (e) { console.log("click throw: " + e.message); }
    const app = w.document.querySelector("#app");
    const t = txt(app);
    console.log("  man write (800): " + t.slice(0, 800));
    console.log("  nut (15 dau): " + [...app.querySelectorAll("button")].slice(0, 15).map(b => txt(b).slice(0, 40)).join(" | "));
    console.log("  co Viet->Tu cham->Viet lai? tu cham=" + (/Tự chấm|tự đánh giá/i.test(t) ? "CO" : "KHONG") + ", viet lai=" + (/Viết lại|bản sửa/i.test(t) ? "CO" : "KHONG") + ", tieu chi=" + (/tiêu chí/i.test(t) ? "CO" : "KHONG"));
  }
})();

// 6. ZH pron: click "Bo qua buoc nay" -> co danh dau xong?
console.log("\n===== ZH pron: Bo qua buoc nay =====");
(function () {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("zh"); go("roadmap");}catch(e){}');
  const node = [...w.document.querySelectorAll("button.path-node")].find(x => /Thanh điệu/.test(txt(x)));
  if (!node) { console.log("  khong thay node"); return; }
  try { node.click(); } catch (e) {}
  const app = w.document.querySelector("#app");
  const skip = [...app.querySelectorAll("button")].find(b => /Bỏ qua bước này/.test(txt(b)));
  console.log("  nut Bo qua: " + (skip ? "CO" : "KHONG"));
  if (skip) {
    try { skip.click(); } catch (e) { console.log("click throw: " + e.message); }
    const t = txt(w.document.querySelector("#app"));
    console.log("  sau Bo qua (400): " + t.slice(0, 400));
    console.log("  buoc pron co bi danh dau xong (tiep theo doi)? " + (t.slice(0, 300)));
  }
})();

// 7. EN speak that (Part) + EN Task write
console.log("\n===== EN speak that + Task write =====");
(function () {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("en"); go("roadmap");}catch(e){}');
  const rows = [...w.document.querySelectorAll("button.step-row")];
  const speak = rows.find(x => /Part 1|Part 2|Part 3|Nói:/.test(txt(x)));
  console.log("  nut speak Part: " + (speak ? txt(speak).slice(0, 80) : "KHONG TIM THAY (tong step-row=" + rows.length + ")"));
  if (speak) {
    try { speak.click(); } catch (e) {}
    const t = txt(w.document.querySelector("#app"));
    console.log("  man speak (700): " + t.slice(0, 700));
    console.log("  4 tieu chi? " + (/tiêu chí/i.test(t) ? "CO" : "KHONG") + "; AI cham? " + (/AI/i.test(t) ? "CO" : "KHONG"));
  }
  w.eval('try{go("roadmap");}catch(e){}');
  const rows2 = [...w.document.querySelectorAll("button.step-row")];
  const task = rows2.find(x => /Task 1|Task 2/.test(txt(x)));
  console.log("  nut Task write: " + (task ? txt(task).slice(0, 80) : "KHONG TIM THAY"));
  if (task) {
    try { task.click(); } catch (e) {}
    const t = txt(w.document.querySelector("#app"));
    console.log("  man Task (800): " + t.slice(0, 800));
    console.log("  3 buoc? tu cham=" + (/Tự chấm/i.test(t) ? "CO" : "KHONG") + ", viet lai=" + (/Viết lại|bản sửa/i.test(t) ? "CO" : "KHONG") + ", bai mau=" + (/bài mẫu/i.test(t) ? "CO" : "KHONG"));
  }
})();

// 8. ZH home: co phai toan bo stage 1?
console.log("\n===== ZH home: dem node tren home =====");
(function () {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("zh"); state.xp=120; go("home");}catch(e){console.log("throw:"+e.message);}');
  const app = w.document.querySelector("#app");
  console.log("  buttons tren ZH home: " + app.querySelectorAll("button").length + "; path-node: " + app.querySelectorAll("button.path-node").length);
  console.log("  co 'Hôm nay đi học'? " + (txt(app).indexOf("Hôm nay đi học") >= 0 ? "CO" : "KHONG"));
  console.log("  h2/h3 tren ZH home: " + [...app.querySelectorAll("h2,h3")].map(h => txt(h).slice(0, 60)).join(" | "));
})();
console.log("\nDONE probe lesson2");
