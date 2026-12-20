// Probe (scratch, khong phai test): render that Ban do TOEIC + TOPIK cua ban v30
// roi trich dung thu tu nut tung chang, nen run-length theo loai.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_map_v30_20261101.js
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
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}

function typeOf(txt) {
  if (/Từ vựng/.test(txt)) return "V";
  if (/Ngữ pháp/.test(txt)) return "G";
  if (/Nghe/.test(txt)) return "L";
  if (/Đọc/.test(txt)) return "R";
  if (/Viết|viết/.test(txt)) return "W";
  if (/Kiểm tra cuối/.test(txt)) return "C";
  if (/Thi thử/.test(txt)) return "M";
  if (/Hangul|Bảng chữ/.test(txt)) return "H";
  if (/Nói/.test(txt)) return "S";
  return "?(" + txt.slice(0, 20) + ")";
}

function dump(track) {
  const w = loadWindow();
  w.eval('state.track = "' + track + '"; go("roadmap");');
  const app = w.document.querySelector("#app");
  const sections = app.querySelectorAll("section.card");
  console.log("===== TRACK " + track.toUpperCase() + " : " + sections.length + " section.card =====");
  sections.forEach(function (sec) {
    const h3 = sec.querySelector("h3");
    const btns = sec.querySelectorAll("[data-roadmap-ordered] button");
    if (!btns.length) return;
    const types = [...btns].map(b => typeOf(b.textContent));
    // run-length encoding
    const runs = [];
    types.forEach(function (t) {
      const last = runs[runs.length - 1];
      if (last && last.t === t) last.n++;
      else runs.push({ t: t, n: 1 });
    });
    console.log("\n## " + (h3 ? h3.textContent.trim() : "(khong h3)") + " | tong nut: " + btns.length);
    console.log("   runs: " + runs.map(r => r.t + "x" + r.n).join(" "));
    console.log("   12 nut dau: " + [...btns].slice(0, 12).map(b => b.textContent.trim().replace(/\s+/g, " ")).join(" | "));
    console.log("   4 nut cuoi: " + [...btns].slice(-4).map(b => b.textContent.trim().replace(/\s+/g, " ")).join(" | "));
  });
}

dump("tc");
dump("tp");
