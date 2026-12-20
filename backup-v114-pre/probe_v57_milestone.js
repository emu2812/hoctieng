/* Probe dot v57 04/11/2026: render that 1 nhiem vu ZH + 1 nhiem vu TP sau doi chieu.
   Khong sua noi dung (doi chieu v57: 0 sua, 0 gan co) nen probe khang dinh:
   vi du hien dung, khong co co nao xuat hien trong NOI DUNG HIEN (khong tinh
   ma nguon script inline trong DOM — jsdom dem ca text cua the script vao
   textContent nen phai loc script ra truoc khi kiem tra vang mat).
   - ZH2 (nghe): mo ra thay du 4 dong hoi thoai, co cau mua ca phe + pinyin + dich Viet.
   - TP3 (viet 3 buoc): nhap ban nhap -> buoc 2 hien bai mau co 경복궁, 한강, 기대돼요.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_v57_milestone.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + String(extra).slice(0, 300) : "")); }
}
function loadWindow() {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "zh", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
/* Text hien that: lay #app, bo het the script roi moi doc text. */
function appText(w) {
  const app = w.document.querySelector("#app");
  if (!app) return "";
  const clone = app.cloneNode(true);
  clone.querySelectorAll("script").forEach(s => s.remove());
  return clone.textContent || "";
}
const w = loadWindow();
w.eval("openLesson({type:'milestone', track:'zh', stageKey:2})");
let t = appText(w);
check("render ZH2: du 4 dong hoi thoai", w.document.querySelectorAll("[data-msline]").length === 4, "lines=" + w.document.querySelectorAll("[data-msline]").length);
check("render ZH2: hien cau mua ca phe + pinyin + dich Viet", t.includes("一杯咖啡") && t.includes("yì bēi kāfēi") && t.includes("một cốc cà phê"));
check("render ZH2: noi dung hien khong co co doi chieu", !t.includes("cần đối chiếu giáo trình"));
w.eval("openLesson({type:'milestone', track:'tp', stageKey:3})");
w.document.querySelector("#msDraft").value = "이번 주말에 저는 서울에 갈 거예요. 친구와 함께 갈 거예요.";
w.document.querySelector("#msNext1").click();
t = appText(w);
check("render TP3 buoc 2: hien bai mau ke hoach (경복궁, 한강, 기대돼요)", t.includes("경복궁") && t.includes("한강 공원") && t.includes("기대돼요"));
check("render TP3: noi dung hien khong co co doi chieu", !t.includes("cần đối chiếu giáo trình"));
console.log("\nTONG PROBE V57: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
