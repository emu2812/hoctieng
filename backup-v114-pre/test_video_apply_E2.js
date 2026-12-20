// Test dot gan video E2 (29/10/2026): CHI 2 khoa thay, 40 khoa giu nguyen theo doi chieu cua parent.
// Chay: NODE_PATH=... node test_video_apply_E2.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
function loadWindow(contentNewPath) {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
    fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
    fs.readFileSync(contentNewPath, "utf8") + "\n" + inlines);
  return w;
}
const w = loadWindow(DIR + "/content-new.js");
const cur = w.eval("GRAMMAR_VIDEOS");
const curKeys = Object.keys(cur);
check("E2 GRAMMAR_VIDEOS van 192 khoa", curKeys.length === 192, "cur=" + curKeys.length);

// 2 khoa thay
const an = cur["zhListen:anuong"];
check("E2 anuong dung ID Panda Studio", an && an.id === "lffZmKvM6gE" && an.channel === "Panda Studio", JSON.stringify(an));
check("E2 anuong dung doan 0-191", an && an.start === 0 && an.end === 191, JSON.stringify(an));
check("E2 anuong note co co song ngu + chi nghe dau (khong nhan giang day du)", an && an.note.includes("CỜ") && an.note.includes("song ngữ") && an.note.includes("chỉ nghe đầu video") && !an.note.startsWith("Dạy bằng tiếng Việt:"), an && an.note.slice(0, 120));
const h3 = cur["zhReview:hsk3words"];
check("E2 hsk3words dung ID Duong Chau", h3 && h3.id === "CmUla6z04JA" && h3.channel === "Tiếng Trung Dương Châu", JSON.stringify(h3));
check("E2 hsk3words dung doan 20-412", h3 && h3.start === 20 && h3.end === 412, JSON.stringify(h3));
check("E2 hsk3words note giang tieng Viet + co chi nghe dau", h3 && h3.note.includes("Dạy bằng tiếng Việt") && h3.note.includes("CỜ") && h3.note.includes("chỉ nghe đầu video"), h3 && h3.note.slice(0, 120));

// Slot render
function slotOk(key, id, s, e) {
  const slot = w.eval("videoSlotHTML(" + JSON.stringify(key) + ")");
  return slot.includes("youtube-nocookie.com/embed/" + id) && slot.includes("start=" + s) && slot.includes("end=" + e) && !slot.includes("watch?v=");
}
check("E2 slot anuong render dung ID/doan/nocookie", slotOk("zhListen:anuong", "lffZmKvM6gE", 0, 191));
check("E2 slot hsk3words render dung ID/doan/nocookie", slotOk("zhReview:hsk3words", "CmUla6z04JA", 20, 412));

// ID cu = 0, ID cam = 0 (ca 2 file)
const jsText = fs.readFileSync(DIR + "/content-new.js", "utf8");
const htmlText = fs.readFileSync(DIR + "/index.html", "utf8");
check("E2 ID cu anuong/hsk3 = 0 ca 2 file", !jsText.includes("ku4M-KpAUpA") && !htmlText.includes("ku4M-KpAUpA") && !jsText.includes("mAI8uLWL2Mk") && !htmlText.includes("mAI8uLWL2Mk"));
["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"].forEach(id => {
  check("E2 ID cam/loai " + id + " = 0 ca 2 file", !jsText.includes(id) && !htmlText.includes(id));
});

// 40 khoa giu nguyen: doi chieu voi snapshot pre-E2
const wOld = loadWindow(BASE + "/ielts-push-check/content-new-pre-videoE2-20261029.js");
const old = wOld.eval("GRAMMAR_VIDEOS");
// SUA 29/10 dot E3: 22 khoa (listenExtra1/2/3/8, chaohoi3, pairs, song,
// xiaoyun01-08/11-16/22) thay sau do — con 18 khoa giu nguyen vs pre-E2;
// 22 khoa E3 kiem chung trong test_video_apply_E3.js.
const kept = ["zhPractice:listenExtra4", "zhPractice:listenExtra6", "zhPractice:listenExtra10", "zhPractice:listenExtra11",
  "zhPractice:xiaoyun09", "zhPractice:xiaoyun10", "zhPractice:xiaoyun18", "zhPractice:xiaoyun19", "zhPractice:xiaoyun20",
  "zhPractice:xiaoyun21", "zhPractice:xiaoyun23", "zhPractice:xiaoyun24", "zhPractice:xiaoyun25", "zhPractice:xiaoyun26",
  "zhPractice:xiaoyun27", "zhPractice:xiaoyun28", "zhPractice:xiaoyun29", "zhPractice:xiaoyun30"];
check("E2 danh sach giu nguyen du 18 khoa (sau dot E3 29/10)", kept.length === 18, "kept=" + kept.length);
let keptOk = true, keptBad = [];
kept.forEach(k => {
  const a = old[k], b = cur[k];
  if (!a || !b || a.id !== b.id || a.start !== b.start || a.end !== b.end) { keptOk = false; keptBad.push(k); }
});
check("E2 18 khoa giu nguyen nguyen ID/start/end vs pre-E2", keptOk, "lech: " + JSON.stringify(keptBad));
// Chi 2 khoa thay trong toan bo GRAMMAR_VIDEOS
const changed = curKeys.filter(k => {
  const a = old[k], b = cur[k];
  return !a || a.id !== b.id || a.start !== b.start || a.end !== b.end;
});
// SUA 29/10 dot D2: so voi snapshot pre-E2, ngoai 11 khoa (2 E2 + 9 C2) con co
// 24 khoa D2 thay sau do — tong 35 khoa thay; 2 khoa E2 van kiem chung
// rieng o tren, 9 khoa C2 trong test_video_apply_C2.js, 24 khoa D2 trong
// test_video_apply_D2.js.
// SUA 29/10 dot D3: them 7 khoa D3 thay sau do — tong 42 khoa thay;
// SUA 29/10 dot E3: them 22 khoa E3 thay sau do — tong 64 khoa thay;
// SUA 29/10 dot D3bC3: them 13 khoa D3bC3 thay sau do — tong 77 khoa thay;
// 7 khoa D3 kiem chung trong test_video_apply_D3.js.
check("E2 chi dung 77 khoa thay trong GRAMMAR_VIDEOS (2 E2 + 9 C2 + 24 D2 + 7 D3 + 22 E3 + 13 D3bC3) vs pre-E2", changed.length === 77 && changed.includes("zhListen:anuong") && changed.includes("zhReview:hsk3words") && ["pronAdv:elision", "pronAdv:intrusiveR", "pronAdv:the2ways", "pronAdv:haveTo", "pronAdv:andFluent", "pronAdv:dDisappear", "pronAdv:assimTJ", "pronAdv:haveAux", "pronAdv:twinningT", "speakEp:13", "speakEp:11", "speakEp:57", "speakEp:72", "speakEp:90", "speakEp:77", "speakEp:110", "speakEp:120", "speakEp:49", "speakEp:26", "speakEp:76", "readEp:102", "readEp:10", "readEp:51", "readEp:103", "readEp:0", "readEp:20", "readEp:114", "readEp:30", "readEp:110", "listenLongEp:59", "speakEp:12", "speakEp:112", "speakEp:45"].every(k => changed.includes(k)) && ["readEp:112", "readEp:69", "readEp:21", "readEp:17", "readEp:3", "listenLongEp:29", "listenLongEp:52"].every(k => changed.includes(k)) && ["zhPractice:listenExtra1", "zhPractice:listenExtra2", "zhPractice:listenExtra3", "zhPractice:listenExtra8", "zhSpeak:chaohoi3", "zhPh:pairs", "zhPh:song", "zhPractice:xiaoyun01", "zhPractice:xiaoyun02", "zhPractice:xiaoyun03", "zhPractice:xiaoyun04", "zhPractice:xiaoyun05", "zhPractice:xiaoyun06", "zhPractice:xiaoyun07", "zhPractice:xiaoyun08", "zhPractice:xiaoyun11", "zhPractice:xiaoyun12", "zhPractice:xiaoyun13", "zhPractice:xiaoyun14", "zhPractice:xiaoyun15", "zhPractice:xiaoyun16", "zhPractice:xiaoyun22"].every(k => changed.includes(k)) && ["speakEp:86", "readEp:91", "readEp:71", "listenLongEp:54", "listenLongEp:53", "listenLongEp:23", "listenLongEp:7", "readEp:118", "readEp:22", "pronAdv:assimTP", "pronAdv:linkingR", "pronAdv:assimS", "pronAdv:plosives"].every(k => changed.includes(k)), JSON.stringify(changed));

console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
