// Test dot gan video D3 (29/10/2026): CHI 7 khoa episode thay, 9 khoa giu nguyen.
// Quy uoc Shorts: trong code chua co muc Shorts nao truoc do de doi chieu,
// nen 4 Shorts ghi start 0, end 60 (Shorts toi da 60 giay = toan bo video).
// Note trung thuc ve ngon ngu: chi 112/21/52 nhan "Day bang tieng Viet";
// 3 la song ngu du phong; 69/17 brief khong xac nhan ngon ngu nen note
// KHONG nhan giang tieng Viet (cung khong nhan song ngu).
// Chay: NODE_PATH=... node test_video_apply_D3.js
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
check("D3 GRAMMAR_VIDEOS van 192 khoa (SUA 26/12 v320 lan 2: 190->192 do +2 tpGram:281/298 video phuong ngu moi); SUA 19/12 v308: 185->190, Dot A +5 khoa: 3 tcStrategy:0/1/2 moi A1a + 2 pronAdv:wouldYou/been khoi phuc A5; SUA 10/12 v290 W2 DU-C-09: 186->185 do xoa listenLongEp:7 video chet 403) (SUA 07/12 v286: 192->186 do 6 key pronAdv da xoa co chu y, T2 P11)", curKeys.length === 192, "cur=" + curKeys.length);

// 6 khoa thay (SUA 01/11 dot R2-D: readEp:69 tach rieng duoi, khong con trong exp): [id, kenh, start, end] (SUA 30/12 v330 A3d: :52 khong doan — chi [id, kenh])
const exp = {
  "readEp:112": ["xY49tns2ZF0", "@phatminhdinhcao", 0, 60],
  "readEp:21": ["s0NWBJQ1qyE", "@LanalaniHub", 0, 60],
  "readEp:17": ["YqCFyTUAXHY", "@EnglishnMore-l1i", 0, 60],
  "readEp:3": ["hOJ-2LOw4Yc", "IELTS NEST", 0, 25],
  "listenLongEp:29": ["hJ9kSzMz1Ns", "Katie's English", 0, 19], /* SUA 02/01 v341: kenh @KVN0320 -> Katie's English, end 27 -> 19 (thoi luong that 19s) */
  "listenLongEp:52": ["EWr_p1uS0oM", "@NHL_LUCKY"], /* SUA 30/12 v330 A3d: gan lai video moi (nguyen video, khong doan) — id/kenh moi; SUA 30/12 v330 A3g: doi ID sang ban Linh tai lai @NHL_LUCKY; SUA 30/12 v330 A3g2: doi kenh sang @NHL_LUCKY, note bo CỜ quang cao + them Nguồn gốc */
};
const viet3 = ["readEp:112", "readEp:21", "listenLongEp:52"];
const biling2 = ["readEp:3", "listenLongEp:29"];
const noling2 = ["readEp:17"]; // SUA 01/11 dot R2-D: readEp:69 da co clip doc day bang tieng Viet (kiem chung muc trang video), khong con thuoc nhom chua xac nhan ngon ngu.
const shorts4 = ["readEp:112", "readEp:21", "readEp:17"]; // SUA 01/11 dot R2-D: readEp:69 moi la video dai (phuong phap doc), khong con la Shorts 0-60.
Object.entries(exp).forEach(([k, [id, ch, s, e]]) => {
  const v = cur[k];
  check("D3 " + k + " dung ID/kenh/doan", v && v.id === id && v.channel === ch && v.start === s && v.end === e, JSON.stringify(v));
});
viet3.forEach(k => {
  const v = cur[k];
  check("D3 " + k + " note giang tieng Viet + co CỜ (tru :52 A3g2: bo CỜ quang cao, ghi Nguồn gốc) (SUA 30/12 v330 A3e: :52 note da ve cum chuan 'Dạy bằng tiếng Việt', bo nhanh chap nhan 'giảng tiếng Việt' cua A3d)", v && v.note.includes("Dạy bằng tiếng Việt") && (k === "listenLongEp:52" ? v.note.includes("Nguồn gốc") : v.note.includes("CỜ")), v && v.note.slice(0, 100));
});
biling2.forEach(k => {
  const v = cur[k];
  check("D3 " + k + " song ngu KHONG nhan giang tieng Viet day du", v && v.note.includes("Song ngữ") && v.note.includes("CỜ") && !v.note.startsWith("Dạy bằng tiếng Việt"), v && v.note.slice(0, 100));
});
noling2.forEach(k => {
  const v = cur[k];
  check("D3 " + k + " note KHONG nhan ngon ngu (brief chua xac nhan) + co CỜ", v && v.note.includes("CỜ") && !v.note.includes("Dạy bằng tiếng Việt") && !v.note.includes("Song ngữ"), v && v.note.slice(0, 100));
});
shorts4.forEach(k => {
  const v = cur[k];
  check("D3 " + k + " Shorts dung quy uoc 0-60 + ghi ro quy uoc", v && v.start === 0 && v.end === 60 && v.note.includes("theo quy ước Shorts"), v && v.note.slice(0, 160));
});
// Co rieng tung khoa
const lim = {
  "readEp:112": "không phải bài liệt kê từ vựng",
  "readEp:69": "Thay clip cũ", // SUA 01/11 dot R2-D: note moi ghi lich su thay clip (se sua tiep o kiem tra rieng duoi neu can)
  "readEp:21": "kênh rất nhỏ",
  "readEp:17": "không bao quát các công dụng khác của drone",
  "readEp:3": "nội dung tạo bằng AI",
  "listenLongEp:29": "không phải bài liệt kê từ vựng",
};
Object.entries(lim).forEach(([k, frag]) => {
  const v = cur[k];
  check("D3 " + k + " note ghi gioi han: " + frag, v && v.note.includes(frag), v && v.note.slice(0, 160));
});
check("D3 readEp:3 note ghi them kenh rat nho", cur["readEp:3"] && cur["readEp:3"].note.includes("kênh rất nhỏ"), cur["readEp:3"] && cur["readEp:3"].note.slice(0, 200));

// SUA 01/11 dot R2-D: readEp:69 tach rieng — clip moi la bai doc day bang tieng Viet (kiem chung muc trang video), khong con la Shorts tu vung tre em.
check("D3 readEp:69 clip moi R2-D: ID/kenh/title moi, khong doan start/end",
  cur["readEp:69"] && cur["readEp:69"].id === "RjOM90ty-VI" && cur["readEp:69"].channel === "IELTS Từ Đầu by Thế Quang" && cur["readEp:69"].title === "Phương pháp nhân đôi tốc độ đọc — 9.0 IELTS Reading (Part 2)" && cur["readEp:69"].start === undefined && cur["readEp:69"].end === undefined, JSON.stringify(cur["readEp:69"]));
check("D3 readEp:69 note moi: day bang tieng Viet + ghi lich su thay clip",
  cur["readEp:69"] && cur["readEp:69"].note.includes("bằng tiếng Việt") && cur["readEp:69"].note.includes("Thay clip cũ"), cur["readEp:69"] && cur["readEp:69"].note.slice(0, 160));
check("D3 slot readEp:69 render dung ID moi, khong doan start/end, nocookie",
  (function(){var slot = w.eval("videoSlotHTML(\"readEp:69\")"); return slot.includes("youtube-nocookie.com/embed/RjOM90ty-VI") && !slot.includes("start=") && !slot.includes("end=") && !slot.includes("watch?v=");})());
check("D3 ID moi RjOM90ty-VI duy nhat trong content-new.js, khong co trong index.html",
  (function(){var t = fs.readFileSync(DIR + "/content-new.js", "utf8"); var h = fs.readFileSync(DIR + "/index.html", "utf8"); return t.split("RjOM90ty-VI").length - 1 === 1 && !h.includes("RjOM90ty-VI");})());
check("D3 ID cu o63cAmVFrNw = 0 ca 2 file (R2-D da thay clip)",
  (function(){var t = fs.readFileSync(DIR + "/content-new.js", "utf8"); var h = fs.readFileSync(DIR + "/index.html", "utf8"); return !t.includes("o63cAmVFrNw") && !h.includes("o63cAmVFrNw");})());

// Slot render 6 khoa + readEp:69 rieng
function slotOk(key, id, s, e) {
  const slot = w.eval("videoSlotHTML(" + JSON.stringify(key) + ")");
  if (s === undefined || e === undefined) return slot.includes("youtube-nocookie.com/embed/" + id) && !slot.includes("start=") && !slot.includes("end=") && !slot.includes("watch?v="); /* SUA 30/12 v330 A3d: khoa khong doan (nhu readEp:69) render nguyen video, khong start=/end= */
  return slot.includes("youtube-nocookie.com/embed/" + id) && slot.includes("start=" + s) && slot.includes("end=" + e) && !slot.includes("watch?v=");
}
Object.entries(exp).forEach(([k, [id, , s, e]]) => {
  check("D3 slot " + k + " render dung ID/doan/nocookie", slotOk(k, id, s, e));
});

// ID moi duy nhat (xuat hien dung 1 lan trong content-new.js, khong co trong index.html)
const jsText = fs.readFileSync(DIR + "/content-new.js", "utf8");
const htmlText = fs.readFileSync(DIR + "/index.html", "utf8");
Object.entries(exp).forEach(([k, [id]]) => {
  const n = jsText.split(id).length - 1;
  check("D3 ID moi " + id + " duy nhat trong content-new.js, khong co trong index.html", n === 1 && !htmlText.includes(id), "lan=" + n);
});

// ID cu = 0, ID cam = 0 (ca 2 file)
["7F1iJZr-p4E", "RMHxQOzb9Lc", "tyvMjvvrq74", "z3OykfkE_R0", "mpxwlItsDA8", "pIOkrFZ-D1w", "KkrhHUeMjIU", "45qEAoZiFdY"] /* SUA 30/12 v330 A3d: them ID cu :52 */.forEach(id => {
  check("D3 ID cu " + id + " = 0 ca 2 file", !jsText.includes(id) && !htmlText.includes(id));
});
["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"].forEach(id => {
  check("D3 ID cam/loai " + id + " = 0 ca 2 file", !jsText.includes(id) && !htmlText.includes(id));
});

// 0 khoa giu nguyen (SUA 29/10 dot D3bC3: 9 khoa da thay, xem test_video_apply_D3bC3.js) + title 7 khoa thay: SUA 29/10 dot title-sync D — title BBC cu duoc doi sang tieu de bai hoc tieng Viet (theo tien le E3/D3bC3), ID/kenh/doan/note giu nguyen, doi chieu snapshot pre-D3
const wOld = loadWindow(BASE + "/ielts-push-check/content-new-pre-videoD3-20261029.js");
const old = wOld.eval("GRAMMAR_VIDEOS");
const kept = []; // SUA 29/10 dot D3bC3: 9 khoa da thay
let keptOk = true, keptBad = [];
kept.forEach(k => {
  if (JSON.stringify(old[k]) !== JSON.stringify(cur[k])) { keptOk = false; keptBad.push(k); }
});
check("D3 0 khoa giu nguyen (SUA 29/10 dot D3bC3: 9 khoa da thay)", keptOk, "lech: " + JSON.stringify(keptBad));
const newTitlesD3 = {
  "readEp:112": "Nước biển thành nước uống", "readEp:69": "Phương pháp nhân đôi tốc độ đọc — 9.0 IELTS Reading (Part 2)", // SUA 01/11 dot R2-D
  "readEp:21": "Đạo đức trí tuệ nhân tạo", "readEp:17": "Máy bay phun thuốc (spraying drone)",
  "readEp:3": "Nhựa trong đại dương", "listenLongEp:29": "Đặt bánh sinh nhật",
  "listenLongEp:52": "Thông báo hoãn chuyến bay do thời tiết", /* SUA 30/12 v330 A3d */
};
let titleOk = true, titleBad = [];
Object.keys(exp).forEach(k => {
  if (!cur[k] || cur[k].title !== newTitlesD3[k] || !old[k] || old[k].title === cur[k].title) { titleOk = false; titleBad.push(k); }
});
check("D3 title 6 khoa thay = tieu de bai hoc tieng Viet (SUA 29/10 dot title-sync D; SUA 01/11 dot R2-D: readEp:69 kiem tra rieng o tren) vs pre-D3", titleOk, "lech: " + JSON.stringify(titleBad));
const changed = curKeys.filter(k => {
  const a = old[k], b = cur[k];
  return !a || a.id !== b.id || a.start !== b.start || a.end !== b.end;
});
check("D3 chi dung 54 khoa thay trong GRAMMAR_VIDEOS (7 D3 + 22 E3 + 12 D3bC3 + 1 E08 v266 gramOld:18 + 1 v307 listenExtra6 + 3 A1a tcStrategy:0/1/2 + 2 A5 pronAdv:wouldYou/been + 2 v320 lan 2 tpGram:281/298 + 1 A3g3 pronAdv:stress + 3 v341 (speakEp:26/76 end + gramOld:44 end) (SUA 10/12 v290 W2 DU-C-09: 43->42 do xoa listenLongEp:7 video chet 403) (SUA 19/12 v307: 42->43 do listenExtra6 doi ID) (SUA 29/10 dot D3bC3) (SUA 19/12 v308: Dot A +5 khoa: 3 tcStrategy moi A1a + 2 pronAdv khoi phuc A5): 43->48 do Dot A +5 khoa) (SUA 30/12 v330 A3d: :52 gan lai video moi XoWhVWqwCb0 — van trong changed; SUA 30/12 v330 A3g: doi ID sang ban Linh tai lai EWr_p1uS0oM); SUA 30/12 v330 A3g3: 50->51 do pronAdv:stress doi ID iAUm827SuVw -> NKLV3J051Sg (video cu bi YouTube go); SUA 02/01 v341: 51->54 do speakEp:26/76 end 1936 -> 1638 + gramOld:44 end 1297 -> 999.6", changed.length === 54 && changed.includes("speakEp:26") && changed.includes("speakEp:76") && changed.includes("gramOld:44") && changed.includes("pronAdv:stress") && Object.keys(exp).every(k => changed.includes(k)) && ["zhPractice:listenExtra1", "zhPractice:listenExtra2", "zhPractice:listenExtra3", "zhPractice:listenExtra8", "zhSpeak:chaohoi3", "zhPh:pairs", "zhPh:song", "zhPractice:xiaoyun01", "zhPractice:xiaoyun02", "zhPractice:xiaoyun03", "zhPractice:xiaoyun04", "zhPractice:xiaoyun05", "zhPractice:xiaoyun06", "zhPractice:xiaoyun07", "zhPractice:xiaoyun08", "zhPractice:xiaoyun11", "zhPractice:xiaoyun12", "zhPractice:xiaoyun13", "zhPractice:xiaoyun14", "zhPractice:xiaoyun15", "zhPractice:xiaoyun16", "zhPractice:xiaoyun22"].every(k => changed.includes(k)) && ["speakEp:86", "readEp:91", "readEp:71", "listenLongEp:54", "listenLongEp:53", "listenLongEp:23", "readEp:118", "readEp:22", "pronAdv:assimTP", "pronAdv:linkingR", "pronAdv:assimS", "pronAdv:plosives", "gramOld:18"].every(k => changed.includes(k)) && ["tcStrategy:0", "tcStrategy:1", "tcStrategy:2", "pronAdv:wouldYou", "pronAdv:been"].every(k => changed.includes(k)), JSON.stringify(changed)); /* SUA 29/11 v266 E08: gramOld:18 them id/title/channel cap tren */

console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
