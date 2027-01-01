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
  w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
    fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
    fs.readFileSync(contentNewPath, "utf8") + "\n" + inlines);
  return w;
}
const w = loadWindow(DIR + "/content-new.js");
const cur = w.eval("GRAMMAR_VIDEOS");
const curKeys = Object.keys(cur);
check("C2 GRAMMAR_VIDEOS van 192 khoa (SUA 26/12 v320 lan 2: 190->192 do +2 tpGram:281/298 video phuong ngu moi); SUA 19/12 v308: 185->190, Dot A +5 khoa: 3 tcStrategy:0/1/2 moi A1a + 2 pronAdv:wouldYou/been khoi phuc A5; SUA 10/12 v290 W2 DU-C-09: 186->185 do xoa listenLongEp:7 video chet 403) (SUA 07/12 v286: 192->186 do 6 key pronAdv da xoa co chu y, T2 P11)", curKeys.length === 192, "cur=" + curKeys.length);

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

// 4 khoa C pronAdv VAN XOA khoi GRAMMAR_VIDEOS (SUA 07/12 v286: xoa co chu y, khoi phuc clip Viet dot QT-30; doi chieu snapshot pre-C2: truoc day co, gio vang) — khong phai giu nguyen nua; SUA 19/12 v308 Dot A A5: wouldYou/been da khoi phuc, chi con 4 khoa assim van xoa
const wOld = loadWindow(BASE + "/ielts-push-check/content-new-pre-videoC2-20261029.js");
const old = wOld.eval("GRAMMAR_VIDEOS");
const kept = ["pronAdv:assimNP", "pronAdv:assimDG", "pronAdv:assimDB", "pronAdv:assimTK"]; // SUA 19/12 v308: wouldYou/been da khoi phuc Dot A A5 — chi con 4 khoa assim van xoa
let keptOk = true, keptBad = [];
kept.forEach(k => {
  const a = old[k], b = cur[k];
  if (!a || b) { keptOk = false; keptBad.push(k); }
});
check("C2 4 khoa pronAdv van xoa khoi GRAMMAR_VIDEOS (co trong pre-C2, vang o hien tai) (SUA 07/12 v286: T2 P11; SUA 19/12 v308: wouldYou/been da khoi phuc Dot A A5)", keptOk, "lech: " + JSON.stringify(keptBad));
let titleOk = true, titleBad = [];
Object.keys(exp).forEach(k => {
  if (!old[k] || !cur[k] || old[k].title !== cur[k].title) { titleOk = false; titleBad.push(k); }
});
/* SUA 13/12 v300: title pronAdv:intrusiveR doi /r/ -> /ɹ/ theo luat phien am chuan quoc te (Linh 13/12) — title moi dung, khong phai lech C2. Cho phep dung 1 lech nay va pin title moi. */
const titleOkV300 = titleBad.length === 1 && titleBad[0] === "pronAdv:intrusiveR" && cur["pronAdv:intrusiveR"].title === "Pronunciation: The intrusive /ɹ/";
check("C2 title 9 khoa thay giu nguyen vs pre-C2 (tru intrusiveR: /r/ -> /ɹ/ theo luat phien am v300)", titleOkV300, "lech: " + JSON.stringify(titleBad));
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
// SUA 10/12 v290 W2 DU-C-09: 13->12 khoa D3bC3 (xoa listenLongEp:7 video chet 403) — tong 74 khoa thay, tong cong 75.
// SUA 19/12 v307: +1 khoa listenExtra6 doi ID (video chet 403 ATFJO7WDYuI -> O40jUwWcCiQ) — tong 76 khoa thay.
// SUA 19/12 v308: +5 khoa Dot A (3 tcStrategy:0/1/2 moi A1a + 2 pronAdv:wouldYou/been khoi phuc A5) — tong 81 khoa thay.
check("C2 chi dung 85 khoa thay trong GRAMMAR_VIDEOS (9 C2 + 24 D2 + 7 D3 + 22 E3 + 12 D3bC3 + 1 E08 v266 gramOld:18 + 1 v307 listenExtra6 + 3 A1a tcStrategy:0/1/2 + 2 A5 pronAdv:wouldYou/been + 2 v320 lan 2 tpGram:281/298 + 1 A3g3 pronAdv:stress + 1 v341 gramOld:44) (SUA 10/12 v290 W2 DU-C-09: 76->75 do xoa listenLongEp:7 video chet 403) (SUA 19/12 v307: 75->76 do listenExtra6 doi ID) (SUA 19/12 v308: Dot A +5 khoa: 3 tcStrategy moi A1a + 2 pronAdv khoi phuc A5): 76->81 do Dot A +5 khoa) (SUA 30/12 v330 A3d: :52/:53/:54 gan lai video moi XoWhVWqwCb0 / PRdJp2XvmBs 355-510 / InU0gQwaNEo — van trong changed 83 khoa; SUA 30/12 v330 A3g: doi ID sang ban Linh tai lai EWr_p1uS0oM / BuGYX7Rqvlg / W2wDdRVPdPk, :53 bo doan) vs pre-C2; SUA 30/12 v330 A3g3: 83->84 do pronAdv:stress doi ID iAUm827SuVw -> NKLV3J051Sg (video cu bi YouTube go); SUA 02/01 v341: 84->85 do gramOld:44 end 1297 -> 999.6", changed.length === 85 && changed.includes("gramOld:44") && changed.includes("pronAdv:stress") && Object.keys(exp).every(k => changed.includes(k)) && ["speakEp:13", "speakEp:11", "speakEp:57", "speakEp:72", "speakEp:90", "speakEp:77", "speakEp:110", "speakEp:120", "speakEp:49", "speakEp:26", "speakEp:76", "readEp:102", "readEp:10", "readEp:51", "readEp:103", "readEp:0", "readEp:20", "readEp:114", "readEp:30", "readEp:110", "listenLongEp:59", "speakEp:12", "speakEp:112", "speakEp:45"].every(k => changed.includes(k)) && ["readEp:112", "readEp:69", "readEp:21", "readEp:17", "readEp:3", "listenLongEp:29", "listenLongEp:52"].every(k => changed.includes(k)) && ["zhPractice:listenExtra1", "zhPractice:listenExtra2", "zhPractice:listenExtra3", "zhPractice:listenExtra8", "zhSpeak:chaohoi3", "zhPh:pairs", "zhPh:song", "zhPractice:xiaoyun01", "zhPractice:xiaoyun02", "zhPractice:xiaoyun03", "zhPractice:xiaoyun04", "zhPractice:xiaoyun05", "zhPractice:xiaoyun06", "zhPractice:xiaoyun07", "zhPractice:xiaoyun08", "zhPractice:xiaoyun11", "zhPractice:xiaoyun12", "zhPractice:xiaoyun13", "zhPractice:xiaoyun14", "zhPractice:xiaoyun15", "zhPractice:xiaoyun16", "zhPractice:xiaoyun22"].every(k => changed.includes(k)) && ["speakEp:86", "readEp:91", "readEp:71", "listenLongEp:54", "listenLongEp:53", "listenLongEp:23", "readEp:118", "readEp:22", "pronAdv:assimTP", "pronAdv:linkingR", "pronAdv:assimS", "pronAdv:plosives", "gramOld:18"].every(k => changed.includes(k)) && ["tcStrategy:0", "tcStrategy:1", "tcStrategy:2", "pronAdv:wouldYou", "pronAdv:been"].every(k => changed.includes(k)), JSON.stringify(changed)); /* SUA 29/11 v266 E08: gramOld:18 them id/title/channel cap tren (videos giu nguyen) */

console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
