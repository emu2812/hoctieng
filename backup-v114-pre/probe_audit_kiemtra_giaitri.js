// Audit GIAI TRI / GAME / VIDEO (chi doc + render, KHONG sua file web).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_audit_kiemtra_giaitri.js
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
  w.__supabaseReady = Promise.resolve(null);
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
const ev = (w, code) => w.eval(code);
const qa = (w, s) => [...w.document.querySelectorAll(s)];
function toTrack(w, t) { const el = w.document.querySelector('[data-track-switch="' + t + '"]'); if (el) el.click(); }

// ---- The giai tri 4 track ----
console.log("== The giai tri 4 track (tab Luyen tap) ==");
{
  const w = loadWindow();
  const cards = [
    ["EN", null, "#u7PlayCardPractice"],
    ["ZH", "zh", "#zhGameCardPractice"],
    ["TC", "tc", "#tcGameCardPractice"],
    ["TP", "tp", "#tpGameCardPractice"],
  ];
  cards.forEach(function (c) {
    if (c[1]) toTrack(w, c[1]);
    ev(w, "go('practice')");
    const card = w.document.querySelector(c[2]);
    if (!card) { console.log("  " + c[0] + ": KHONG TIM THAY CARD " + c[2]); return; }
    const btns = [...card.querySelectorAll("[data-gamebtn]")].map(b => b.dataset.gamebtn + ":" + (b.textContent || "").trim().slice(0, 30));
    const frames = [...card.querySelectorAll("iframe")];
    const nocookie = frames.filter(f => (f.getAttribute("src") || "").indexOf("youtube-nocookie.com") >= 0).length;
    const watchLinks = [...card.querySelectorAll("a")].filter(a => /youtube\.com\/watch|Mở trên YouTube/.test((a.getAttribute("href") || "") + " " + (a.textContent || "")));
    const summaries = [...card.querySelectorAll("details summary")].map(s => (s.textContent || "").trim().slice(0, 60));
    console.log("  " + c[0] + ": gamebtn=" + btns.length + " [" + btns.join(" | ") + "]");
    console.log("    video iframes=" + frames.length + " (nocookie=" + nocookie + "), link Mo tren YouTube/watch=" + watchLinks.length);
    if (summaries.length) console.log("    video titles: " + JSON.stringify(summaries));
    const cardTxt = card.textContent || "";
    console.log("    co dong 'không tính điểm thi, không khóa':", cardTxt.indexOf("không tính điểm thi") >= 0, "| co chu 'Vietsub' trong the:", cardTxt.indexOf("Vietsub") >= 0);
  });
}

// ---- Video day: GRAMMAR_VIDEOS co day bang tieng Viet khong ----
console.log("== Video day GRAMMAR_VIDEOS ==");
{
  const w = loadWindow();
  const st = ev(w, "(function(){var ks = Object.keys(GRAMMAR_VIDEOS); var vi = 0, vs = 0, song = 0, noid = 0; ks.forEach(function(k){var v = GRAMMAR_VIDEOS[k]; var vs2 = v.videos || [v]; vs2.forEach(function(x){ if(!x.id) noid++; var note = (x.note||'') + ' ' + (x.title||''); if(/tiếng Việt/.test(note)) vi++; if(/Vietsub/.test(note)) vs++; if(/song ngữ/.test(note)) song++; });}); return {keys: ks.length, vi: vi, vietsub: vs, songngu: song, noid: noid};})()");
  console.log("  GRAMMAR_VIDEOS keys=" + st.keys + ", note co 'tiếng Việt'=" + st.vi + ", 'Vietsub'=" + st.vietsub + ", 'song ngữ'=" + st.song + ", clip khong co id=" + st.noid);
  const sample = ev(w, "Object.keys(GRAMMAR_VIDEOS).slice(0,5).map(function(k){var v = GRAMMAR_VIDEOS[k]; var x = (v.videos||[v])[0]; return k + ' :: ' + x.title + ' [' + x.channel + '] :: ' + (x.note||'').slice(0,80);})");
  sample.forEach(function (s) { console.log("    " + s); });
}

// ---- Video giai tri ZH: tieu de + phu de ----
console.log("== Video giai tri track Trung (tab Luyen tap) ==");
{
  const w = loadWindow();
  toTrack(w, "zh"); ev(w, "go('practice')");
  const appTxt = w.document.querySelector("#app").textContent || "";
  const frames = qa(w, "#app iframe");
  console.log("  tong iframe trong tab Luyen tap ZH:", frames.length, "| src nocookie:", frames.filter(f => (f.getAttribute("src") || "").indexOf("youtube-nocookie.com") >= 0).length);
  const sums = qa(w, "#app details summary").map(s => (s.textContent || "").trim().slice(0, 70));
  sums.forEach(function (s) { console.log("    summary: " + s); });
  console.log("  co chu 'Vietsub'/'Pinyin' trong tab:", appTxt.indexOf("Vietsub") >= 0, appTxt.indexOf("Pinyin") >= 0);
}
console.log("DONE giaitri probe");
