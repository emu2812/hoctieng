// Audit 02/11 — GAME + HIEN THI DIEN THOAI (chi doc + render, KHONG sua file web).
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

console.log("== A. Nut game moi track (tab Luyen tap) ==");
["en", "zh", "tc", "tp"].forEach(function (tr) {
  try {
    const w = loadWindow(tr);
    ev(w, "go('practice')");
    const btns = [...w.document.querySelectorAll("[data-gamebtn]")];
    console.log("  track " + tr + ": " + btns.length + " nut game: " + btns.map(b => b.textContent.replace(/\s+/g, " ").slice(0, 40)).join(" | "));
  } catch (e) { console.log("  track " + tr + " ERROR:", e.message); }
});

console.log("== B. Platformer: nut cam ung + logic ==");
try {
  const w = loadWindow("en");
  ev(w, "openLesson({type:'game', gameId:'platform'})");
  const t = appTxt(w);
  const canvas = w.document.querySelector("canvas");
  console.log("  co canvas:", !!canvas, "| style width:", canvas ? canvas.style.width : "?", "| maxWidth:", canvas ? canvas.style.maxWidth : "?");
  ["◀", "▶", "Nhảy", "Tạm dừng"].forEach(function (s) { console.log("  co nut '" + s + "':", t.indexOf(s) >= 0); });
  console.log("  HUD co 'mạng':", /mạng/.test(t), "| co 'Cổng':", t.indexOf("Cổng") >= 0, "| co 'sao':", /sao/.test(t));
  console.log("  co 'Chơi lại':", t.indexOf("Chơi lại") >= 0, "| co 'Về Luyện tập':", t.indexOf("Về Luyện tập") >= 0);
  // Kich thuoc nut cam ung trong source (pf block)
  const m = idxSrc.match(/pfBtn[^;]{0,200}/g) || [];
  console.log("  doan pfBtn trong source:", m.slice(0, 3).join(" || ").slice(0, 300));
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== C. Game: khong shop/upsell/xep hang nguoi that ==");
try {
  const w = loadWindow("en");
  ev(w, "openLesson({type:'game', gameId:'platform'})");
  const t = appTxt(w);
  ["Mua ", "Cửa hàng", "Bảng xếp hạng", "mua thêm mạng", "Nạp "].forEach(function (s) { console.log("  game screen co '" + s + "':", t.indexOf(s) >= 0); });
  console.log("  co '3 mạng':", /3 mạng/.test(t), "| co 'chỉ cơ chế chơi' hoac tuong duong:", /cơ chế chơi/.test(idxSrc));
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== D. Dien thoai muc CSS/DOM ==");
try {
  const w = loadWindow("en");
  const doc = w.document;
  const vp = doc.querySelector('meta[name="viewport"]');
  console.log("  viewport:", vp ? vp.content : "KHONG CO");
  const style = [...doc.querySelectorAll("style")].map(s => s.textContent).join("\n");
  console.log("  body font 17px:", /font-size:\s*17px/.test(style), "| nut min-height 44px:", /min-height:\s*44px/.test(style), "| flex-wrap:", /flex-wrap:\s*wrap/.test(style));
  const fixed = [...style.matchAll(/width:\s*(\d+)px/g)].map(m => +m[1]).filter(n => n >= 400);
  console.log("  width co dinh >=400px trong style:", JSON.stringify(fixed));
  console.log("  so @media max-width:", (style.match(/@media\s*\(max-width/g) || []).length);
  const canvas = doc.querySelector("canvas");
  console.log("  canvas width 100%:", canvas ? /width:\s*100%/.test(canvas.style.cssText + canvas.getAttribute("style") || "") : "no canvas on home");
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== E. Platformer 4 track: kho tu rieng + ky luc tach track ==");
try {
  ["en", "zh", "tc", "tp"].forEach(function (tr) {
    const w = loadWindow(tr);
    ev(w, "openLesson({type:'game', gameId:'platform'})");
    const t = appTxt(w);
    console.log("  track " + tr + ": mo duoc platform:", t.indexOf("Đi cảnh") >= 0 || t.indexOf("nhặt sao") >= 0, "| co 'Kỷ lục' hoac 'kỷ lục':", /kỷ lục/i.test(t));
  });
} catch (e) { console.log("  ERROR:", e.message); }
console.log("DONE GAME");
