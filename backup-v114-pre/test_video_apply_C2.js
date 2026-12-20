// Test dot gan video C2 (29/10/2026): CHI 9 khoa pronAdv thay, 10 khoa C con lai giu nguyen.
// Chay: NODE_PATH=... node test_video_apply_C2.js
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
check("C2 GRAMMAR_VIDEOS van 192 khoa", curKeys.length === 192, "cur=" + curKeys.length);

// 9 khoa thay: ID / kenh / doan / note co
const exp = {
  "pronAdv:elision": ["4hCEHOlcrc0", "Ms Hoa Giao Tiếp", 449, 802],
  "pronAdv:intrusiveR": ["4hCEHOlcrc0", "Ms Hoa Giao Tiếp", 381, 410],
  "pronAdv:the2ways": ["AW0-Bfcq-xM", "Jimmy Ha", 0, 87],
  "pronAdv:haveTo": ["Z5ARG_s_FiI", "Moon ESL", 23, 47],
  "pronAdv:andFluent": ["4G5erQS-J-c", "Tiếng Anh Tiếng Em", 990, 1007],
  "pronAdv:dDisappear": ["4G5erQS-J-c", "Tiếng Anh Tiếng Em", 508, 619],
  "pronAdv:assimTJ": ["xPloQjD7ahY", "Hiền Moumi", 439, 560],
  "pronAdv:haveAux": ["4G5erQS-J-c", "Tiếng Anh Tiếng Em", 1044, 1071],
  "pronAdv:twinningT": ["4hCEHOlcrc0", "Ms Hoa Giao Tiếp", 235, 270],
};
Object.entries(exp).forEach(([k, [id, ch, s, e]]) => {
  const v = cur[k];
  check("C2 " + k + " dung ID/kenh/doan", v && v.id === id && v.channel === ch && v.start === s && v.end === e, JSON.stringify(v));
  check("C2 " + k + " note giang tieng Viet", v && v.note.includes("Dạy bằng tiếng Việt"), v && v.note.slice(0, 80));
});
const noteFlag = {
  "pronAdv:elision": ["CỜ", "3 quy tắc", "không khẳng định chỉ riêng /t/"],
  "pronAdv:intrusiveR": ["CỜ", "thêm âm R", "khác linking R"],
  "pronAdv:andFluent": ["CỜ", "17 giây"],
  "pronAdv:dDisappear": ["CỜ", "không tách riêng chỉ /d/"],
  "pronAdv:assimTJ": ["CỜ ỨNG VIÊN YẾU", "about you"],
  "pronAdv:haveAux": ["CỜ", "không phải bài riêng"],
  "pronAdv:twinningT": ["CỜ", "ước lượng"],
};
Object.entries(noteFlag).forEach(([k, flags]) => {
  const v = cur[k];
  check("C2 " + k + " note du co: " + flags.join(" / "), v && flags.every(f => v.note.includes(f)), v && v.note.slice(0, 160));
});

// Slot render 9 khoa
function slotOk(key, id, s, e) {
  const slot = w.eval("videoSlotHTML(" + JSON.stringify(key) + ")");
  return slot.includes("youtube-nocookie.com/embed/" + id) && slot.includes("start=" + s) && slot.includes("end=" + e) && !slot.includes("watch?v=");
}
Object.entries(exp).forEach(([k, [id, , s, e]]) => {
  check("C2 slot " + k + " render dung ID/doan/nocookie", slotOk(k, id, s, e));
});

// Doan khong chong nhau tren video dung chung
function segsNoOverlap(list) {
  const ss = list.slice().sort((a, b) => a[0] - b[0]);
  return ss.every((seg, i) => i === 0 || ss[i - 1][1] <= seg[0]);
}
check("C2 4hCEHOlcrc0 3 doan khong chong", segsNoOverlap([[235, 270], [381, 410], [449, 802]]));
check("C2 4G5erQS-J-c 4 doan (gom linkingW cu 402-451) khong chong", segsNoOverlap([[402, 451], [508, 619], [990, 1007], [1044, 1071]]));
check("C2 linkingW cu giu nguyen 402-451", cur["pronAdv:linkingW"] && cur["pronAdv:linkingW"].id === "4G5erQS-J-c" && cur["pronAdv:linkingW"].start === 402 && cur["pronAdv:linkingW"].end === 451);

// ID cu = 0, ID cam = 0 (ca 2 file)
const jsText = fs.readFileSync(DIR + "/content-new.js", "utf8");
const htmlText = fs.readFileSync(DIR + "/index.html", "utf8");
["c1l4HRaCMdw", "DCJrFM3hdlg", "CQrH4a9Tx4o", "IC-mO3QcAOY", "m-lWwRomisk", "M_tKuYaE620", "DzCvN1dJP1Y", "z7Ya1BFLRmg", "BI0RTH6sA_k"].forEach(id => {
  check("C2 ID cu " + id + " = 0 ca 2 file", !jsText.includes(id) && !htmlText.includes(id));
});
["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"].forEach(id => {
  check("C2 ID cam/loai " + id + " = 0 ca 2 file", !jsText.includes(id) && !htmlText.includes(id));
});

// 6 khoa C con lai giu nguyen (SUA 29/10 dot D3bC3: assimTP, linkingR, assimS, plosives da thay) + title 9 khoa thay giu nguyen, doi chieu snapshot pre-C2
const wOld = loadWindow(BASE + "/ielts-push-check/content-new-pre-videoC2-20261029.js");
const old = wOld.eval("GRAMMAR_VIDEOS");
const kept = ["pronAdv:assimNP", "pronAdv:assimDG", "pronAdv:assimDB",
  "pronAdv:wouldYou", "pronAdv:been", "pronAdv:assimTK"];
let keptOk = true, keptBad = [];
kept.forEach(k => {
  const a = old[k], b = cur[k];
  if (!a || !b || a.id !== b.id || a.start !== b.start || a.end !== b.end) { keptOk = false; keptBad.push(k); }
});
check("C2 6 khoa giu nguyen nguyen ID/start/end vs pre-C2 (SUA 29/10 dot D3bC3)", keptOk, "lech: " + JSON.stringify(keptBad));
let titleOk = true, titleBad = [];
Object.keys(exp).forEach(k => {
  if (!old[k] || !cur[k] || old[k].title !== cur[k].title) { titleOk = false; titleBad.push(k); }
});
check("C2 title 9 khoa thay giu nguyen vs pre-C2", titleOk, "lech: " + JSON.stringify(titleBad));
const changed = curKeys.filter(k => {
  const a = old[k], b = cur[k];
  return !a || a.id !== b.id || a.start !== b.start || a.end !== b.end;
});
// SUA 29/10 dot D2: so voi snapshot pre-C2, ngoai 9 khoa C2 con co 24 khoa D2
// thay sau do — tong 33 khoa thay; 9 khoa C2 van kiem chung rieng o tren,
// 24 khoa D2 kiem chung trong test_video_apply_D2.js.
// SUA 29/10 dot D3: them 7 khoa D3 thay sau do — tong 40 khoa thay;
// 7 khoa D3 kiem chung trong test_video_apply_D3.js.
// SUA 29/10 dot D3bC3: them 13 khoa D3bC3 thay sau do — tong 75 khoa thay;
// 13 khoa D3bC3 kiem chung trong test_video_apply_D3bC3.js.
check("C2 chi dung 75 khoa thay trong GRAMMAR_VIDEOS (9 C2 + 24 D2 + 7 D3 + 22 E3 + 13 D3bC3) vs pre-C2", changed.length === 75 && Object.keys(exp).every(k => changed.includes(k)) && ["speakEp:13", "speakEp:11", "speakEp:57", "speakEp:72", "speakEp:90", "speakEp:77", "speakEp:110", "speakEp:120", "speakEp:49", "speakEp:26", "speakEp:76", "readEp:102", "readEp:10", "readEp:51", "readEp:103", "readEp:0", "readEp:20", "readEp:114", "readEp:30", "readEp:110", "listenLongEp:59", "speakEp:12", "speakEp:112", "speakEp:45"].every(k => changed.includes(k)) && ["readEp:112", "readEp:69", "readEp:21", "readEp:17", "readEp:3", "listenLongEp:29", "listenLongEp:52"].every(k => changed.includes(k)) && ["zhPractice:listenExtra1", "zhPractice:listenExtra2", "zhPractice:listenExtra3", "zhPractice:listenExtra8", "zhSpeak:chaohoi3", "zhPh:pairs", "zhPh:song", "zhPractice:xiaoyun01", "zhPractice:xiaoyun02", "zhPractice:xiaoyun03", "zhPractice:xiaoyun04", "zhPractice:xiaoyun05", "zhPractice:xiaoyun06", "zhPractice:xiaoyun07", "zhPractice:xiaoyun08", "zhPractice:xiaoyun11", "zhPractice:xiaoyun12", "zhPractice:xiaoyun13", "zhPractice:xiaoyun14", "zhPractice:xiaoyun15", "zhPractice:xiaoyun16", "zhPractice:xiaoyun22"].every(k => changed.includes(k)) && ["speakEp:86", "readEp:91", "readEp:71", "listenLongEp:54", "listenLongEp:53", "listenLongEp:23", "listenLongEp:7", "readEp:118", "readEp:22", "pronAdv:assimTP", "pronAdv:linkingR", "pronAdv:assimS", "pronAdv:plosives"].every(k => changed.includes(k)), JSON.stringify(changed));

console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
