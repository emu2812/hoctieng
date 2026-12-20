// Audit HIEN THI DIEN THOAI (chi doc + render, KHONG sua file web).
// Gioi han: jsdom khong layout that -> chi ket luan tu CSS/DOM, con lai ghi "can mat that".
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_audit_kiemtra_phone.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const styleText = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n");

console.log("== Viewport + font co ban ==");
console.log("  viewport:", (html.match(/<meta name="viewport"[^>]*>/) || ["KHONG CO"])[0]);
console.log("  body font:", (styleText.match(/body\{[^}]*\}/) || ["?"])[0].slice(0, 200));
console.log("  .btn:", (styleText.match(/\.btn\{[^}]*\}/) || ["?"])[0]);
console.log("  .row:", (styleText.match(/\.row\{[^}]*\}/) || ["?"])[0]);
console.log("  .step-row:", (styleText.match(/\.step-row\{[^}]*\}/) || ["?"])[0].slice(0, 300));
console.log("  .chapter-row:", (styleText.match(/\.chapter-row\{[^}]*\}/) || ["KHONG CO RULE RIENG"])[0].slice(0, 300));
console.log("  .card:", (styleText.match(/\.card\{[^}]*\}/) || ["?"])[0].slice(0, 300));

console.log("== Cac khoi @media(max-width:699px) ==");
{
  const blocks = [...styleText.matchAll(/@media\(max-width:699px\)\{([\s\S]*?)\}\s*(?=@media|\}?\s*$)/g)];
  // cach don gian hon: tach theo @media(max-width:699px)
  const parts = styleText.split("@media(max-width:699px)");
  console.log("  so khoi 699px (split):", parts.length - 1);
  for (let i = 1; i < parts.length; i++) {
    const chunk = parts[i].slice(0, 400).replace(/\s+/g, " ");
    console.log("  khoi " + i + ": " + chunk);
    if (/font-size/.test(parts[i].slice(0, 800))) console.log("    -> CO font-size trong khoi nay");
  }
}

console.log("== Quet width co dinh lon trong CSS (co the tran man hep) ==");
{
  const re = /([^{}]{0,60})width:\s*(\d+)px/g;
  let m, found = 0;
  while ((m = re.exec(styleText)) !== null) {
    if (+m[2] >= 400) { console.log("  " + m[1].replace(/\s+/g, " ").trim().slice(-60) + " => width:" + m[2] + "px"); found++; }
  }
  if (!found) console.log("  khong co width co dinh >=400px (tru max-width)");
  const mw = [...styleText.matchAll(/max-width:\s*(\d+)px/g)].map(x => x[1]);
  console.log("  cac max-width px:", [...new Set(mw)].join(", "));
}

console.log("== Render that: ban do + game o man hep (kiem tra DOM/CSS ap dung) ==");
{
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
  w.eval('state.track = "tc"; go("roadmap");');
  const rows = w.document.querySelectorAll("section.card.chapter-row");
  console.log("  chapter-row TC:", rows.length, "| step-row dau tien style width:", (rows[0] && rows[0].querySelector("button.step-row") ? "co nut step-row" : "khong co (chang chua mo?)"));
  const firstBtn = w.document.querySelector("button.step-row, button.btn");
  if (firstBtn) {
    try {
      const cs = w.getComputedStyle(firstBtn);
      console.log("  getComputedStyle nut dau: font-size=" + cs.fontSize + " min-height=" + cs.minHeight + " padding=" + cs.padding);
    } catch (e) { console.log("  getComputedStyle loi:", e.message); }
  }
  // mo game, kiem tra canvas + nut cam ung
  w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({ type: 'game', gameId: 'platform' })");
  const cv = w.document.querySelector("#pfCanvas");
  console.log("  canvas style:", cv ? cv.getAttribute("style") : "KHONG CO");
  [...w.document.querySelectorAll("[data-pfctl]")].forEach(function (b) {
    console.log("  nut " + b.dataset.pfctl + " style=" + b.getAttribute("style"));
  });
  // hang nut pill o the giai tri: co wrap khong (CSS .row da wrap)
  w.eval('state.track = "tc"; go("practice");');
  const card = w.document.querySelector("#tcGameCardPractice");
  console.log("  the TC practice: gamebtn=" + (card ? card.querySelectorAll("[data-gamebtn]").length : "KHONG CO CARD"));
}
console.log("DONE phone probe");
process.exit(0);
