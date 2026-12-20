// Kiem tra phan hoi truc quan trong buoi on tron (reviewSession): tra loi sai co hien dap an + giai thich?
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const qa = (w, s) => [...w.document.querySelectorAll(s)];
const ev = (w, code) => w.eval(code);
function loadRaw() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  return w;
}
const w = loadRaw();
try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
ev(w, "var t = todayStr(); state.hard = {k1:{q:'Cau test sai', lesson:'Bai test', level:1, streak:0, fails:1, due:t, options:['A','B','C'], a:1, why:'Vi B dung'}};");
ev(w, "lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({ type: 'reviewSession' });");
const appTxt = w.document.querySelector("#app").textContent.replace(/\s+/g, " ").slice(0, 400);
console.log("  NOTE man buoi on tron hien: " + appTxt);
const opts = qa(w, "#app .q-opt, #app button");
console.log("  NOTE so nut lua chon tren man: " + opts.length);
console.log("  NOTE curLesson type: " + ev(w, "curLesson && curLesson.type"));
try { console.log("  NOTE curLesson keys: " + Object.keys(ev(w, "curLesson") || {}).join(",")); } catch (e) { console.log("  NOTE khong doc duoc curLesson"); }
process.exit(0);
