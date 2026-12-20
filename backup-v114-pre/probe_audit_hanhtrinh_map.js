// Audit hanh trinh - phan 2: Ban do 4 track + cong 80% + nhay coc + khoa phat am (READ-ONLY).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_audit_hanhtrinh_map.js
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
  try { w.eval("render();"); } catch (e) { console.log("render() throw: " + e.message); }
  return w;
}
function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }
function guest(w) { try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); } catch (e) {} }

// ---------- A. INTRO that su (goi render) ----------
console.log("===== INTRO (sau render(), chua chon track) =====");
(function () {
  const w = loadWindow();
  const d = w.document;
  const app = d.querySelector("#app");
  console.log("--- h1/h2/h3 tren intro:");
  app.querySelectorAll("h1,h2,h3").forEach(h => console.log("  <" + h.tagName + "> " + txt(h).slice(0, 130)));
  console.log("--- nut land-opt (4 track):");
  ["landEn", "landZh", "landTc", "landTp"].forEach(id => {
    const el = d.querySelector("#" + id);
    console.log("  #" + id + ": " + (el ? '"' + txt(el).slice(0, 110) + '"' : "KHONG CO"));
  });
  console.log("--- nut auth: " + JSON.stringify(["landLogin", "landSignup", "landGuest"].map(id => { const el = d.querySelector("#" + id); return id + "=" + (el ? txt(el).slice(0, 40) : "?"); })));
  console.log("--- toan van intro (2000 ky tu): " + txt(app).slice(0, 2000));
  console.log("--- co khoi 'cach hoc 3 buoc'? " + (txt(app).indexOf("3 bước") >= 0 || txt(app).indexOf("3 buoc") >= 0));
  console.log("--- co video/anh? video=" + app.querySelectorAll("video,iframe").length + " img=" + app.querySelectorAll("img").length + " svg=" + app.querySelectorAll("svg").length);
})();

// ---------- B. BAN DO tung track ----------
["en", "zh", "tc", "tp"].forEach(function (track) {
  console.log("\n===== MAP track=" + track + " (guest, 0 tien trinh) =====");
  try {
    const w = loadWindow();
    guest(w);
    w.eval('try{state.track="' + track + '"; go("roadmap");}catch(e){console.log("  go throw: "+e.message);}');
    const app = w.document.querySelector("#app");
    console.log("--- h1/h2/h3:");
    app.querySelectorAll("h1,h2,h3").forEach(h => console.log("  <" + h.tagName + "> " + txt(h).slice(0, 110)));
    const cards = app.querySelectorAll("section.card");
    console.log("--- so section.card: " + cards.length);
    const first = cards[0];
    if (first) {
      console.log("--- card dau (600 ky tu): " + txt(first).slice(0, 600));
      console.log("--- nut trong card dau: " + [...first.querySelectorAll("button")].slice(0, 12).map(b => "[" + (b.className || "") + "] " + txt(b).slice(0, 50)).join(" | "));
    }
    console.log("--- tong nut tren map: " + app.querySelectorAll("button").length + ", nut btn-primary: " + app.querySelectorAll("button.btn-primary").length);
    console.log("--- chuoi '80%' xuat hien: " + (txt(app).match(/80%/g) || []).length + " lan; cau chua '80%': " + (txt(app).match(/.{0,60}80%.{0,40}/g) || []).slice(0, 3).join(" || "));
    console.log("--- chuoi 'Tiếp theo' xuat hien: " + (txt(app).match(/Tiếp theo/g) || []).length + " lan");
    console.log("--- chuoi 'Mục tiêu': " + (txt(app).match(/Mục tiêu/g) || []).length + "; 'Học xong làm được': " + (txt(app).match(/Học xong làm được/g) || []).length);
  } catch (e) { console.log("  THROW: " + e.message); }
});

// ---------- C. CONG 80% + NHAY COC (track tc, chang 0) ----------
console.log("\n===== CONG 80% + NHAY COC (tc chang 0) =====");
(function () {
  function mk(doneIds) {
    const w = loadWindow();
    guest(w);
    const set = JSON.stringify(doneIds);
    w.eval('try{state.track="tc"; state.tcDone=' + set + '; go("roadmap");}catch(e){console.log("  throw: "+e.message);}');
    return w;
  }
  const w0 = loadWindow();
  guest(w0);
  w0.eval('try{state.track="tc"; go("roadmap");}catch(e){}');
  const stages = w0.eval("TC_STAGES");
  const meta = w0.eval("tcStepMeta");
  const learn0 = stages[0].steps.filter(s => { const m = meta(s); return m && m.kind !== "check" && m.kind !== "mock"; });
  console.log("chang 0: tong buoc=" + stages[0].steps.length + ", buoc hoc=" + learn0.length + ", check/mock=" + JSON.stringify(stages[0].steps.filter(s => { const m = meta(s); return m && (m.kind === "check" || m.kind === "mock"); })));
  const n79 = Math.floor(learn0.length * 0.79);
  const n80 = Math.ceil(learn0.length * 0.80);
  [0, n79, n80, learn0.length].forEach(function (n) {
    const done = {};
    learn0.slice(0, n).forEach(s => done[s] = true);
    const w = mk(done);
    const app = w.document.querySelector("#app");
    const t = txt(app);
    const card = app.querySelector("section.card.chapter-row");
    const chip = card ? txt(card.querySelector("div.row > span.chip") || { textContent: "" }) : "?";
    const c0btn = app.querySelector('[data-tcstep="c0"]');
    const c0txt = c0btn ? txt(c0btn) : "KHONG CO NUT c0";
    const lockNote = (t.match(/.{0,50}80%.{0,50}/g) || [])[0] || "";
    console.log("  xong " + n + "/" + learn0.length + " (" + Math.round(n / learn0.length * 100) + "%): chip=" + chip + " | nut c0=[" + c0txt.slice(0, 70) + "] | ghi chu 80%: " + lockNote.slice(0, 120));
  });
  // Nhay coc: chua xong buoc nao, click buoc hoc thu 5 xem co mo bai + co nhac nhe?
  const wj = mk({});
  const appj = wj.document.querySelector("#app");
  const rows = [...appj.querySelectorAll("button.step-row")];
  console.log("  nhay coc: so step-row chang 0 = " + rows.length);
  if (rows.length >= 5) {
    const target = rows[4];
    const tid = target.getAttribute("data-tcstep");
    try {
      target.click();
      const t2 = txt(wj.document.querySelector("#app"));
      console.log("  click buoc thu 5 (" + tid + "): mo bai? " + (t2.length > 200 ? "CO (van app " + t2.slice(0, 150) + ")" : "KHONG"));
      console.log("  co cau nhac nhe (bo qua/nhay coc/chua hoc)? " + (/nhảy cóc|bỏ qua|chưa học|nên học trước/i.test(t2) ? "CO: " + (t2.match(/.{0,40}(nhảy cóc|bỏ qua|chưa học|nên học trước).{0,60}/i) || [""])[0] : "KHONG"));
      console.log("  nut Quay lai/Back tren man bai: " + [...wj.document.querySelectorAll("#app button")].slice(0, 6).map(b => txt(b).slice(0, 40)).join(" | "));
    } catch (e) { console.log("  click throw: " + e.message); }
  }
})();

// ---------- D. DAN XEN 4 track (tu stage steps + meta) ----------
console.log("\n===== DAN XEN (runs theo loai buoc) =====");
(function () {
  const w = loadWindow();
  guest(w);
  function runs(track) {
    let stages, meta;
    try {
      if (track === "tc") { stages = w.eval("TC_STAGES"); meta = w.eval("tcStepMeta"); }
      if (track === "tp") { stages = w.eval("TP_STAGES"); meta = w.eval("tpStepMeta"); }
      if (track === "zh") { stages = w.eval("ZH_STAGES"); meta = w.eval("typeof zhStepMeta !== 'undefined' ? zhStepMeta : (typeof zhMeta !== 'undefined' ? zhMeta : null)"); }
    } catch (e) { return "LOI eval: " + e.message; }
    if (!stages) return "KHONG CO STAGES";
    if (!meta) return "KHONG CO META FN (can tim ten khac)";
    return stages.map(function (st, i) {
      const kinds = st.steps.map(s => { try { const m = meta(s); return m ? m.kind : "?"; } catch (e) { return "?"; } });
      const r = [];
      kinds.forEach(k => { if (!r.length || r[r.length - 1].k !== k) r.push({ k: k, n: 1 }); else r[r.length - 1].n++; });
      const maxV = Math.max.apply(null, r.filter(x => x.k === "vocab" || x.k === "v").map(x => x.n).concat([0]));
      const last = kinds[kinds.length - 1], second = kinds[kinds.length - 2];
      return "chang " + i + " (" + st.title + "): runs=" + r.map(x => x.k + "x" + x.n).join(",") + " | maxVocabRun=" + maxV + " | cuoi=" + second + "," + last;
    }).join("\n");
  }
  ["tc", "tp", "zh"].forEach(t => { console.log("--- " + t + ":\n" + runs(t)); });
  // EN: cau truc chapter
  try {
    const keys = Object.keys(w).filter(k => /CHAPTER|LESSON|STAGE|BAND/i.test(k));
    console.log("--- EN globals giong chapter/lesson: " + JSON.stringify(keys));
    ["EN_CHAPTERS", "CHAPTERS", "EN_STAGES"].forEach(k => { try { const v = w.eval("typeof " + k + " !== 'undefined' ? " + k + ".length : 'undef'"); console.log("  " + k + " length = " + v); } catch (e) {} });
  } catch (e) { console.log("  EN discovery throw: " + e.message); }
})();
console.log("\nDONE probe map");
