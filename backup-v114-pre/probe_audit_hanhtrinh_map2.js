// Audit hanh trinh - phan 2 (sua): Ban do 4 track qua chooseLandingTrack (READ-ONLY).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_audit_hanhtrinh_map2.js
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
function mapWindow(track) {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("' + track + '"); go("roadmap");}catch(e){console.log("  nav throw: "+e.message);}');
  return w;
}
function visibleBtns(app) {
  // Nut KHONG nam trong <details> dang dong (tuc hien ngay khong can mo)
  return [...app.querySelectorAll("button")].filter(b => {
    let d = b.closest("details");
    return !(d && !d.open);
  });
}

// ---------- A. BAN DO tung track: cau truc + so lieu ----------
["en", "zh", "tc", "tp"].forEach(function (track) {
  console.log("\n===== MAP track=" + track + " =====");
  try {
    const w = mapWindow(track);
    const app = w.document.querySelector("#app");
    console.log("--- dong Vi tri: " + (txt(app.querySelector("p") || "").slice(0, 120)));
    const h2 = [...app.querySelectorAll("h2")].map(h => txt(h).slice(0, 90));
    console.log("--- h2: " + JSON.stringify(h2));
    const cards = app.querySelectorAll("section.card");
    console.log("--- so section.card: " + cards.length);
    cards.forEach((c, i) => {
      if (i > 7) return;
      const t = txt(c);
      const m = t.match(/Đã xong \d+\/\d+|Chưa mở|Đã mở[^·]*·[^ ]* \d+\/\d+ bước/);
      console.log("  card" + i + " [" + (txt(c.querySelector("h3") || c.querySelector("b") || { textContent: "" }).slice(0, 60)) + "] :: " + (m ? m[0] : "") + " || " + t.slice(0, 130));
    });
    const vb = visibleBtns(app);
    console.log("--- nut HIEN NGAY (ngoai details dong): " + vb.length + " nut; tong nut: " + app.querySelectorAll("button").length);
    console.log("--- 10 nut hien ngay dau: " + vb.slice(0, 10).map(b => "[" + (b.className || "") + "] " + txt(b).slice(0, 45)).join(" | "));
    console.log("--- '80%' xuat hien: " + (txt(app).match(/80%/g) || []).length + " lan; cau: " + (txt(app).match(/.{0,50}80%.{0,50}/g) || []).slice(0, 2).join(" || "));
    console.log("--- 'Tiếp theo': " + (txt(app).match(/Tiếp theo/g) || []).length + " lan; 'Mục tiêu': " + (txt(app).match(/Mục tiêu/g) || []).length + "; 'Học xong làm được': " + (txt(app).match(/Học xong làm được/g) || []).length);
    console.log("--- 'Học tiếp' nut: " + JSON.stringify([...app.querySelectorAll("button")].filter(b => /Học tiếp/.test(txt(b))).slice(0, 4).map(b => txt(b).slice(0, 60))));
    // Du lieu lap: cac cap so x/y xuat hien tren man
    const nums = txt(app).match(/\d+\/\d+/g) || [];
    const cnt = {};
    nums.forEach(n => cnt[n] = (cnt[n] || 0) + 1);
    console.log("--- cac cap x/y tren man (so lan): " + JSON.stringify(cnt));
  } catch (e) { console.log("  THROW: " + e.message); }
});

// ---------- B. CONG 80% + NHAY COC (tc) ----------
console.log("\n===== CONG 80% + NHAY COC (tc chang 0) =====");
(function () {
  const w0 = mapWindow("tc");
  const stages = w0.eval("TC_STAGES");
  const meta = w0.eval("tcStepMeta");
  const learn0 = stages[0].steps.filter(s => { const m = meta(s); return m && m.kind !== "check" && m.kind !== "mock"; });
  console.log("chang 0: buoc hoc=" + learn0.length);
  [0, Math.floor(learn0.length * 0.79), Math.ceil(learn0.length * 0.80), learn0.length].forEach(function (n) {
    const w = loadWindow();
    const done = {};
    learn0.slice(0, n).forEach(s => done[s] = true);
    w.eval('try{chooseLandingTrack("tc"); state.tcDone=' + JSON.stringify(done) + '; go("roadmap");}catch(e){console.log("throw:"+e.message);}');
    const app = w.document.querySelector("#app");
    const card = app.querySelector("section.card.chapter-row");
    const chip = card ? txt(card.querySelector("div.row > span.chip") || { textContent: "" }) : "?";
    const c0btn = app.querySelector('[data-tcstep="c0"]');
    let c0state = "KHONG CO NUT c0";
    if (c0btn) {
      const st = c0btn.querySelector(".st");
      c0state = "icon=" + (st ? txt(st) : "?") + " text=" + txt(c0btn).slice(0, 60) + " disabled=" + !!c0btn.disabled;
    }
    console.log("  xong " + n + "/" + learn0.length + " (" + Math.round(n / learn0.length * 100) + "%): chip=[" + chip + "] c0: " + c0state);
  });
  // Nhay coc
  const wj = mapWindow("tc");
  const appj = wj.document.querySelector("#app");
  const rows = [...appj.querySelectorAll("button.step-row")];
  console.log("  step-row chang 0: " + rows.length);
  if (rows.length >= 5) {
    const tid = rows[4].getAttribute("data-tcstep");
    try {
      rows[4].click();
      const t2 = txt(wj.document.querySelector("#app"));
      console.log("  click buoc thu 5 (" + tid + "): mo bai? " + (t2.slice(0, 200)));
      console.log("  co nhac nhe? " + (/nhảy cóc|bỏ qua|chưa học|nên học trước|bạn đang nhảy/i.test(t2) ? "CO: " + (t2.match(/.{0,40}(nhảy cóc|bỏ qua|chưa học|nên học trước|bạn đang nhảy).{0,80}/i) || [""])[0] : "KHONG"));
      console.log("  nut tren man bai (8 nut dau): " + [...wj.document.querySelectorAll("#app button")].slice(0, 8).map(b => "[" + (b.className || "") + "] " + txt(b).slice(0, 40)).join(" | "));
    } catch (e) { console.log("  click throw: " + e.message); }
  }
  // Khoa Hangul (tp): h2 khi chua xong h0/h1
  const wh = mapWindow("tp");
  const apph = wh.document.querySelector("#app");
  const card0 = apph.querySelector("section.card.chapter-row");
  if (card0) {
    const rowsH = [...card0.querySelectorAll("button.step-row")];
    const icon = function (id) { const b = rowsH.find(x => x.getAttribute("data-tpstep") === id); return b ? txt(b.querySelector(".st") || { textContent: "" }) : "?"; };
    console.log("  Hangul chua hoc gi: h0=" + icon("h0") + " h1=" + icon("h1") + " h2=" + icon("h2"));
    try {
      const b1 = rowsH.find(x => x.getAttribute("data-tpstep") === "h1");
      if (b1) { b1.click(); console.log("  click h1 khi khoa: man sau click (150 ky tu): " + txt(wh.document.querySelector("#app")).slice(0, 150)); }
    } catch (e) { console.log("  click h1 throw: " + e.message); }
  }
})();

// ---------- C. ZH_STAGES cau truc + EN band/chapter ----------
console.log("\n===== ZH_STAGES + EN structure =====");
(function () {
  const w = loadWindow();
  try {
    const zs = w.eval("ZH_STAGES");
    console.log("ZH_STAGES typeof=" + typeof zs + " isArray=" + Array.isArray(zs) + " keys=" + (zs && typeof zs === "object" ? Object.keys(zs).slice(0, 10).join(",") : ""));
    if (zs && typeof zs === "object") {
      const k0 = Object.keys(zs)[0];
      const s0 = zs[k0];
      console.log("  stage dau key=" + k0 + " keys=" + Object.keys(s0).join(",") + " title=" + (s0.title || "") + " steps=" + (s0.steps ? s0.steps.length + " [" + s0.steps.slice(0, 10).join(",") + "]" : "?"));
    }
  } catch (e) { console.log("ZH_STAGES throw: " + e.message); }
  try {
    const rb = w.eval("RB_CHAPTER_MAP");
    console.log("RB_CHAPTER_MAP typeof=" + typeof rb + " keys=" + (rb && typeof rb === "object" ? Object.keys(rb).slice(0, 12).join(",") : ""));
  } catch (e) { console.log("RB_CHAPTER_MAP throw: " + e.message); }
})();
console.log("\nDONE probe map2");
