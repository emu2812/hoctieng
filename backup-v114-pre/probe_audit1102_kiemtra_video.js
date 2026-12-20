// Audit 02/11 — VIDEO day + giai tri (chi doc + render, KHONG sua file web).
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
function loadWindow(track) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); } catch (e) {}
  try { w.eval("chooseLandingTrack(" + JSON.stringify(track || "en") + ")"); } catch (e) {}
  return w;
}
const ev = (w, code) => w.eval(code);
const appTxt = (w) => { const a = w.document.querySelector("#app"); return a ? (a.textContent || "") : ""; };
const idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const newSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");

console.log("== A. TOPIK giai tri: 5 iframe + note dung loai phu de ==");
try {
  const w = loadWindow("tp");
  ev(w, "go('practice')");
  const card = w.document.querySelector("#tpGameCardPractice");
  let scope = w.document;
  if (card && card.parentElement) scope = card.parentElement;
  const iframes = [...w.document.querySelectorAll("#tpGameCardPractice ~ * iframe, #tpGameCardPractice iframe")];
  // Fallback: all iframes on practice tab, filter by known IDs
  const allI = [...w.document.querySelectorAll("iframe")].map(f => f.src);
  const want = ["Es0eoMEYiro", "1xcTXCHQTgs", "3C-CxMgzvEI", "hFeGWusH9jE", "hGc7vETpHAI"];
  const banned = ["rUpPgkRVyJg", "VaTu8Rg2ySE", "QqxgquoQAgA"];
  want.forEach(function (id) { console.log("  TOPIK co iframe " + id + ":", allI.some(s => s.indexOf(id) >= 0)); });
  banned.forEach(function (id) { console.log("  TOPIK VANG " + id + " (da loai):", !allI.some(s => s.indexOf(id) >= 0) && idxSrc.indexOf(id) < 0 && newSrc.indexOf(id) < 0); });
  const t = appTxt(w);
  console.log("  note 'do kênh cung cấp':", t.indexOf("do kênh cung cấp") >= 0, "| note 'fan':", t.indexOf("fan") >= 0, "| note 'không tính điểm thi':", t.indexOf("không tính điểm thi") >= 0);
  console.log("  co link mua/upsell trong tab:", /Mua ngay|Mua gói|Nâng cấp VIP|mua khóa/.test(t));
  const tpBlock = idxSrc.slice(idxSrc.indexOf("Es0eoMEYiro") - 400, idxSrc.indexOf("hGc7vETpHAI") + 600);
  console.log("  TOPIK block co 'Học từ video này' (tu vung bia?):", tpBlock.indexOf("Học từ video này") >= 0);
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== B. readEp:69 ==");
try {
  const w = loadWindow("en");
  const rec = ev(w, "GRAMMAR_VIDEOS['readEp:69'] || (typeof VIDEO_SLOTS!=='undefined' ? VIDEO_SLOTS['readEp:69'] : null)");
  console.log("  rec:", JSON.stringify(rec));
  console.log("  old id o63cAmVFrNw trong index:", idxSrc.indexOf("o63cAmVFrNw") >= 0, "| trong content-new:", newSrc.indexOf("o63cAmVFrNw") >= 0);
  console.log("  new id RjOM90ty-VI trong content-new:", newSrc.indexOf("RjOM90ty-VI") >= 0);
  console.log("  note co '429':", newSrc.indexOf("429") >= 0, "| note co 'Thay clip cũ':", newSrc.indexOf("Thay clip cũ") >= 0, "| note co 'phát lại thật chờ':", newSrc.indexOf("phát lại thật chờ") >= 0);
  console.log("  note co 'phương pháp':", (rec && rec.note ? rec.note.indexOf("phương pháp") >= 0 : "?"), "| note noi ro KHONG phai bai doc ve ong:", (rec && rec.note ? /không phải bài đọc đoạn văn về ong|không phải bài đọc về ong/.test(rec.note) : "?"));
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== C. 6 khoa BBC: co van giu, khong clip thay bia ==");
try {
  const w = loadWindow("en");
  ["pronAdv:wouldYou", "pronAdv:assimNP", "pronAdv:assimDG", "pronAdv:been", "pronAdv:assimTK", "pronAdv:assimDB"].forEach(function (k) {
    const r = ev(w, "GRAMMAR_VIDEOS[" + JSON.stringify(k) + "]");
    console.log("  " + k + ": id=" + (r ? r.id : "?") + " | co co 'chưa đạt chuẩn': " + (r && r.note ? r.note.indexOf("chưa đạt chuẩn") >= 0 : false) + " | note=" + (r && r.note ? r.note.slice(0, 90) : ""));
  });
  console.log("  Moon ESL li5BZ9wRFjU co trong file (duoc gan?):", idxSrc.indexOf("li5BZ9wRFjU") >= 0 || newSrc.indexOf("li5BZ9wRFjU") >= 0);
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== D. GRAMMAR_VIDEOS marker recount (192 khoa) ==");
try {
  const w = loadWindow("en");
  const st = ev(w, "(function(){var ks = Object.keys(GRAMMAR_VIDEOS); var vi=0, bi=0, none=[]; ks.forEach(function(k){var n = (GRAMMAR_VIDEOS[k].note||''); if (/tiếng Việt/.test(n)) vi++; else if (/song ngữ/.test(n)) bi++; else none.push(k);}); return {total: ks.length, vi: vi, bi: bi, none: none};})()");
  console.log("  total=" + st.total + ", ghi tieng Viet=" + st.vi + ", song ngu=" + st.bi + ", khong marker=" + st.none.length);
  console.log("  khong marker:", JSON.stringify(st.none));
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== E. Giai tri EN/ZH/TC: so luong + note phu de ==");
try {
  const w = loadWindow("en");
  ev(w, "go('practice')");
  const enI = [...w.document.querySelectorAll("#u7PlayCardPractice iframe")].map(f => f.src);
  console.log("  EN practice iframes:", enI.length, enI.map(s => s.split("/embed/")[1]));
  const t = appTxt(w);
  ["Vietsub", "chưa có Vietsub"].forEach(function (s) { console.log("  EN note co '" + s + "':", t.indexOf(s) >= 0); });
  const w2 = loadWindow("zh");
  ev(w2, "go('practice')");
  console.log("  ZH practice iframes:", [...w2.document.querySelectorAll("#zhGameCardPractice iframe")].length);
  const w3 = loadWindow("tc");
  ev(w3, "go('practice')");
  const tcI = [...w3.document.querySelectorAll("iframe")].map(f => f.src);
  console.log("  TC practice iframes:", tcI.length, tcI.map(s => s.split("/embed/")[1]));
  console.log("  TC co ghi 'dùng chung' video Anh:", appTxt(w3).indexOf("dùng chung") >= 0);
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== F. Video nhung youtube-nocookie, 0 link Mo tren YouTube ==");
try {
  const w = loadWindow("en");
  ev(w, "go('practice')");
  const t = appTxt(w);
  console.log("  co 'Mở trên YouTube':", t.indexOf("Mở trên YouTube") >= 0);
  const yt = [...w.document.querySelectorAll("iframe")].filter(f => f.src.indexOf("youtube-nocookie") < 0);
  console.log("  iframe KHONG phai nocookie:", yt.length);
} catch (e) { console.log("  ERROR:", e.message); }
console.log("DONE VIDEO");
