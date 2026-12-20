// Test dot noi-dung-giai-tri 01/11 — PHAN 1d: 4 clip pinyin con lai nhung vao bai Thanh dieu.
// Bai tones co du 5 khung (tones + pairs + sandhi + bu + song); cac buoc pinyin khac
// van chi co dong "Xem nguon video ly thuyet".
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }

function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  try { var __lg = w.document.querySelector("#landGuest"); if (__lg) __lg.click(); var __le = w.document.querySelector("#landEn"); if (__le) __le.click(); } catch (e) {}
  return w;
}

{
  const w = loadWindow();
  w.eval("state.track='zh'; state.zhPhDone={initials:true,finals:true}; saveState(); curLesson=null; openLesson({type:'zhPh', idx:2});"); // SUA v137 M5: buoc tones gio la idx 2; gieo done 2 buoc truoc (khoa tuan tu)
  const frames = [...w.document.querySelectorAll("#app iframe")].map(f => f.getAttribute("src") || "");
  const ids = frames.map(s => (s.match(/embed\/([A-Za-z0-9_-]+)/) || [])[1]).filter(Boolean);
  check("V1 bai Thanh dieu co 5 khung video pinyin", frames.length === 5, frames.join(" | "));
  check("V2 dung 5 ID theo thu tu tones/pairs/sandhi/bu/song", JSON.stringify(ids) === JSON.stringify(["xUiCa25MsJ0", "QoT57Mai2CM", "3EGz8TjLG_I", "TsohG90lZcc", "ovh5asU80nI"]), ids.join(","));
  check("V3 ca 5 khung deu youtube-nocookie", frames.every(s => s.startsWith("https://www.youtube-nocookie.com/embed/")));
}
{
  const w = loadWindow();
  w.eval("state.track='zh'; state.zhPhDone={initials:true}; saveState(); curLesson=null; openLesson({type:'zhPh', idx:1});"); // SUA v137 M5: gieo done buoc initials de mo that buoc finals (khoa tuan tu)
  const frames = [...w.document.querySelectorAll("#app iframe")];
  check("V4 buoc pinyin khac (finals) khong nhung video; dong Xem nguon da go theo v106 (SUA v106: chi tiet Xem nguon video da xoa, video finals van chua co)", frames.length === 0 && !w.document.body.textContent.includes("Xem nguồn video lý thuyết"));
}
{
  const w = loadWindow();
  w.eval("state.track='zh'; curLesson=null; openLesson({type:'zhPh', idx:0});"); // SUA v137 M5: buoc initials gio la idx 0
  const frames = [...w.document.querySelectorAll("#app iframe")];
  check("V5 buoc pinyin initials cung khong nhung video; dong Xem nguon da go theo v106", frames.length === 0 && !w.document.body.textContent.includes("Xem nguồn video lý thuyết"));
}

console.log("\nTỔNG PINYIN VIDEO: " + (total - fails) + " PASS / " + fails + " FAIL");
process.exit(fails ? 1 : 0);
