// Test dot gan video E3 (29/10/2026): 21 khoa Trung thay + listenExtra1 tinh chinh (giu ID, them doan 0-545 + co), 18 khoa giu nguyen.
// Quy uoc ngon ngu trung thuc (bai hoc D3): chi nhan dung muc brief xac nhan —
// dan tieng Viet o dau chi 02/03/04; song ngu chi listenExtra2/3/8, xiaoyun14, song;
// xiaoyun15 chi phu de tieng Viet; pairs chi giai thich tieng Viet tren man hinh;
// cac khoa con lai KHONG nhan giang tieng Viet / song ngu.
// Ngoai le dung chung co chu y: lffZmKvM6gE dung 2 lan (zhListen:anuong 0-191 + zhPractice:xiaoyun12 0-191).
// Chay: NODE_PATH=... node test_video_apply_E3.js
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
check("E3 GRAMMAR_VIDEOS van 192 khoa (SUA 26/12 v320 lan 2: 190->192 do +2 tpGram:281/298 video phuong ngu moi); SUA 19/12 v308: 185->190, Dot A +5 khoa: 3 tcStrategy:0/1/2 moi A1a + 2 pronAdv:wouldYou/been khoi phuc A5; SUA 10/12 v290 W2 DU-C-09: 186->185 do xoa listenLongEp:7 video chet 403) (SUA 07/12 v286: 192->186 do 6 key pronAdv da xoa co chu y, T2 P11)", curKeys.length === 192, "cur=" + curKeys.length);

// 21 khoa thay: [id, kenh, start, end]
const exp = {
  "zhPractice:listenExtra2": ["CDlfPWJrS5I", "Học tiếng Trung cùng Viet Trung Education", 0, 176],
  "zhPractice:listenExtra3": ["eTMt643IrtI", "Speak Chinese with Nini", 0, 1599],
  "zhPractice:listenExtra8": ["TZ7aYInp86U", "Cầu Việt Trung", 0, 431],
  "zhPractice:xiaoyun01": ["y8MrvMfLV9o", "Panda Studio", 0, 239],
  "zhPractice:xiaoyun02": ["cNDhoF-4j70", "Panda Studio", 0, 227],
  "zhPractice:xiaoyun03": ["cuVH6yixNQ0", "Panda Studio", 0, 256],
  "zhPractice:xiaoyun04": ["FjF8beCbN-E", "Panda Studio", 0, 237],
  "zhPractice:xiaoyun05": ["mv12IyLC5G4", "Panda Studio", 0, 255],
  "zhPractice:xiaoyun06": ["uak-YkMzcIM", "Panda Studio", 0, 243],
  "zhPractice:xiaoyun07": ["WLPnV8I2bOs", "Panda Studio", 0, 254],
  "zhPractice:xiaoyun08": ["220SPiohH6o", "Panda Studio", 0, 194],
  "zhPractice:xiaoyun11": ["EkPuqbFkQ0U", "Panda Studio", 0, 266],
  "zhPractice:xiaoyun12": ["lffZmKvM6gE", "Panda Studio", 0, 191],
  "zhPractice:xiaoyun13": ["KUvM65cTdck", "Panda Studio", 0, 251],
  "zhPractice:xiaoyun14": ["MACXxgJUf4A", "Panda Studio", 0, 180],
  "zhPractice:xiaoyun15": ["PnzpkBo0jnc", "Panda Studio", 0, 315],
  "zhPractice:xiaoyun16": ["_7uD0lIkfes", "Panda Studio", 0, 221],
  "zhPractice:xiaoyun22": ["koIh4DpkQ9E", "Panda Studio", 0, 240],
  "zhSpeak:chaohoi3": ["gI4NInzzjOs", "luyendich tiengTrung", 0, 315],
  "zhPh:pairs": ["QoT57Mai2CM", "Cường Phạm", 0, 39],
  "zhPh:song": ["ovh5asU80nI", "Tiếng Trung Thượng Hải", 0, 122],
};
Object.entries(exp).forEach(([k, [id, ch, s, e]]) => {
  const v = cur[k];
  check("E3 " + k + " dung ID/kenh/doan", v && v.id === id && v.channel === ch && v.start === s && v.end === e, JSON.stringify(v));
});
// Title moi cho 6 khoa doi title (cac khoa xiaoyun + listenExtra1 giu title bai hoc, kiem chung rieng ben duoi)
const newTitles = {
  "zhPractice:listenExtra2": "Nghe thêm: truyện tiếng Trung",
  "zhPractice:listenExtra3": "Nghe thêm: hội thoại đời sống tiếng Trung",
  "zhPractice:listenExtra8": "Nghe thêm: luyện nghe tiếng Trung",
  "zhSpeak:chaohoi3": "Chào hỏi/giới thiệu trong thương mại (HSK3+)",
  "zhPh:pairs": "Luyện cặp thanh điệu (Short)",
  "zhPh:song": "Bài hát thanh điệu",
};
Object.entries(newTitles).forEach(([k, t]) => {
  check("E3 " + k + " title moi dung", cur[k] && cur[k].title === t, cur[k] && cur[k].title);
});
// Tat ca cac khoa co gioi han deu co co CỜ (TRU 3 khoa sach 02/03/04: khop HSK1, khong co nang nen note KHONG co CỜ)
Object.keys(exp).forEach(k => {
  if (["zhPractice:xiaoyun02", "zhPractice:xiaoyun03", "zhPractice:xiaoyun04"].includes(k)) return;
  check("E3 " + k + " note co CỜ", cur[k] && cur[k].note.includes("CỜ"), cur[k] && cur[k].note.slice(0, 100));
});
["zhPractice:xiaoyun02", "zhPractice:xiaoyun03", "zhPractice:xiaoyun04"].forEach(k => {
  check("E3 " + k + " khoa sach KHONG co CỜ", cur[k] && !cur[k].note.includes("CỜ"), cur[k] && cur[k].note.slice(0, 100));
});
// Nhom dan tieng Viet o dau
["zhPractice:xiaoyun02", "zhPractice:xiaoyun03", "zhPractice:xiaoyun04"].forEach(k => {
  check("E3 " + k + " note dan tieng Viet o dau", cur[k] && cur[k].note.includes("dẫn tiếng Việt ở đầu"), cur[k] && cur[k].note.slice(0, 140));
});
// Nhom song ngu (khong nhan giang day du)
["zhPractice:listenExtra2", "zhPractice:listenExtra3", "zhPractice:listenExtra8", "zhPractice:xiaoyun14", "zhPh:song"].forEach(k => {
  const v = cur[k];
  check("E3 " + k + " song ngu KHONG nhan giang tieng Viet day du", v && v.note.includes("song ngữ") && v.note.includes("CỜ") && !v.note.startsWith("Dạy bằng tiếng Việt"), v && v.note.slice(0, 120));
});
// xiaoyun15: chi phu de tieng Viet
check("E3 xiaoyun15 phu de tieng Viet + CỜ", cur["zhPractice:xiaoyun15"] && cur["zhPractice:xiaoyun15"].note.includes("phụ đề tiếng Việt") && cur["zhPractice:xiaoyun15"].note.includes("CỜ"), cur["zhPractice:xiaoyun15"] && cur["zhPractice:xiaoyun15"].note.slice(0, 140));
// pairs: giai thich tieng Viet tren man hinh
check("E3 pairs giai thich tieng Viet + Short 39s + AI + chi kiem chung dau", cur["zhPh:pairs"] && cur["zhPh:pairs"].note.includes("giải thích tiếng Việt") && cur["zhPh:pairs"].note.includes("Short 39 giây") && cur["zhPh:pairs"].note.includes("nhãn AI") && cur["zhPh:pairs"].note.includes("chỉ kiểm chứng đầu video + mô tả"), cur["zhPh:pairs"] && cur["zhPh:pairs"].note.slice(0, 160));
// Nhom KHONG nhan ngon ngu (brief khong xac nhan)
["zhPractice:xiaoyun01", "zhPractice:xiaoyun05", "zhPractice:xiaoyun06", "zhPractice:xiaoyun07", "zhPractice:xiaoyun08", "zhPractice:xiaoyun11", "zhPractice:xiaoyun12", "zhPractice:xiaoyun13", "zhPractice:xiaoyun16", "zhPractice:xiaoyun22", "zhSpeak:chaohoi3"].forEach(k => {
  const v = cur[k];
  check("E3 " + k + " note KHONG nhan ngon ngu (brief chua xac nhan)", v && v.note.includes("CỜ") && !v.note.includes("Dạy bằng tiếng Việt") && !v.note.includes("song ngữ") && !v.note.includes("dẫn tiếng Việt"), v && v.note.slice(0, 120));
});
// Co rieng tung khoa
const lim = {
  "zhPractice:listenExtra2": "chưa xác nhận giáo viên nói tiếng Việt xuyên suốt",
  "zhPractice:listenExtra3": "26:39 không đúng 25 phút",
  "zhPractice:listenExtra8": "HSK1–2 thay vì HSK3–4",
  "zhPractice:xiaoyun01": "tại sao học tiếng Trung",
  "zhPractice:xiaoyun05": "HSK2 thay vì HSK1",
  "zhPractice:xiaoyun06": "lớp học, không phải trường học nói chung",
  "zhPractice:xiaoyun07": "phòng ngủ, không nói rõ",
  "zhPractice:xiaoyun08": "HSK3 thay vì HSK1",
  "zhPractice:xiaoyun11": "mùa đông cụ thể",
  "zhPractice:xiaoyun12": "dùng chung video + đoạn với zhListen:anuong",
  "zhPractice:xiaoyun13": "kỳ nghỉ, gần nhưng không đúng chặt",
  "zhPractice:xiaoyun14": "chưa xác nhận rõ giọng dẫn tiếng Việt ở đầu",
  "zhPractice:xiaoyun15": "tiêu đề không ghi rõ HSK1",
  "zhPractice:xiaoyun16": "màu sắc nói chung",
  "zhPractice:xiaoyun22": "không nêu mục tiêu đọc tiếng Trung mười phút mỗi ngày",
  "zhSpeak:chaohoi3": "tiêu đề không ghi rõ HSK3+",
  "zhPh:song": "chưa xác nhận giáo viên nói tiếng Việt xuyên suốt",
};
Object.entries(lim).forEach(([k, frag]) => {
  const v = cur[k];
  check("E3 " + k + " note ghi gioi han: " + frag, v && v.note.includes(frag), v && v.note.slice(0, 180));
});
check("E3 listenExtra3 note ghi nhan AI", cur["zhPractice:listenExtra3"] && cur["zhPractice:listenExtra3"].note.includes("nhãn AI"));
check("E3 chaohoi3 note thuong mai dung pham vi + chi nghe dau", cur["zhSpeak:chaohoi3"] && cur["zhSpeak:chaohoi3"].note.includes("thương mại/ngoại thương đúng phạm vi HSK3+") && cur["zhSpeak:chaohoi3"].note.includes("chỉ nghe đầu video"));

// listenExtra1 tinh chinh: GIU ID/title/channel, them doan 0-545 + co
const e1 = cur["zhPractice:listenExtra1"];
check("E3 listenExtra1 GIU ID Chinese For Real", e1 && e1.id === "z9YYq6e9cLU", JSON.stringify(e1));
check("E3 listenExtra1 co doan 0-545", e1 && e1.start === 0 && e1.end === 545, JSON.stringify(e1));
check("E3 listenExtra1 note co song ngu + mo dau noi tieng Anh + nhan AI", e1 && e1.note.includes("song ngữ") && e1.note.includes("phần mở đầu nói tiếng Anh") && e1.note.includes("không phải giáo viên nói tiếng Việt xuyên suốt") && e1.note.includes("nhãn AI") && e1.note.includes("CỜ"), e1 && e1.note.slice(0, 180));

// Slot render 22 khoa
function slotOk(key, id, s, e) {
  const slot = w.eval("videoSlotHTML(" + JSON.stringify(key) + ")");
  return slot.includes("youtube-nocookie.com/embed/" + id) && slot.includes("start=" + s) && slot.includes("end=" + e) && !slot.includes("watch?v=");
}
Object.entries(exp).forEach(([k, [id, , s, e]]) => {
  check("E3 slot " + k + " render dung ID/doan/nocookie", slotOk(k, id, s, e));
});
check("E3 slot listenExtra1 render dung ID/doan/nocookie", slotOk("zhPractice:listenExtra1", "z9YYq6e9cLU", 0, 545));

// ID moi: moi ID dung 1 lan trong content-new.js, khong co trong index.html — TRU lffZmKvM6gE dung 2 lan co chu y
const jsText = fs.readFileSync(DIR + "/content-new.js", "utf8");
const htmlText = fs.readFileSync(DIR + "/index.html", "utf8");
Object.entries(exp).forEach(([k, [id]]) => {
  if (id === "lffZmKvM6gE") return;
  const n = jsText.split(id).length - 1;
  check("E3 ID moi " + id + " duy nhat trong content-new.js, khong co trong index.html", n === 1 && !htmlText.includes(id), "lan=" + n);
});
{
  const n = jsText.split("lffZmKvM6gE").length - 1;
  check("E3 lffZmKvM6gE dung 2 lan co chu y (anuong + xiaoyun12), khong co trong index.html", n === 2 && !htmlText.includes("lffZmKvM6gE"), "lan=" + n);
}

// ID cu = 0, ID cam = 0 (ca 2 file)
["qE5jbV1JdXA", "gnCXffOg7T8", "EJ6iEfDohpw", "aUDav7vcX3M", "MdgShMyAs30", "J5qYALtivwA", "1bfyOdDiwk4", "qANpRVoOUfA", "t37wKQY7rg0", "lFl28kfjlAg", "DYos63_31iE", "q-adIzKht0w", "QOP_YCe0JHI", "HefZALR5V6M", "b6MEL7_3z18", "tTnyTHuLzD0", "P1qrfbwstSs", "MvjVh9zNYYU", "Wx9u8Ky1oGc", "3wV8B4bx1lM", "ImpcIT0WizQ"].forEach(id => {
  check("E3 ID cu " + id + " = 0 ca 2 file", !jsText.includes(id) && !htmlText.includes(id));
});
["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"].forEach(id => {
  check("E3 ID cam/loai " + id + " = 0 ca 2 file", !jsText.includes(id) && !htmlText.includes(id));
});

// 18 khoa giu nguyen (toan bo entry giong het) + title cac khoa xiaoyun/listenExtra1 giu nguyen, doi chieu snapshot pre-E3
// SUA 19/12 v307: listenExtra6 doi ID/title (video chet 403 ATFJO7WDYuI -> O40jUwWcCiQ) — ra khoi danh sach giu nguyen, con 17 khoa.
const wOld = loadWindow(BASE + "/ielts-push-check/content-new-pre-videoE3-20261029.js");
const old = wOld.eval("GRAMMAR_VIDEOS");
const kept = ["zhPractice:listenExtra4", "zhPractice:listenExtra10", "zhPractice:listenExtra11",
  "zhPractice:xiaoyun09", "zhPractice:xiaoyun10", "zhPractice:xiaoyun18", "zhPractice:xiaoyun19", "zhPractice:xiaoyun20",
  "zhPractice:xiaoyun21", "zhPractice:xiaoyun23", "zhPractice:xiaoyun24", "zhPractice:xiaoyun25", "zhPractice:xiaoyun26",
  "zhPractice:xiaoyun27", "zhPractice:xiaoyun28", "zhPractice:xiaoyun29", "zhPractice:xiaoyun30"];
check("E3 danh sach giu nguyen du 17 khoa (SUA 19/12 v307: 18->17 do listenExtra6 doi ID)", kept.length === 17, "kept=" + kept.length);
let keptOk = true, keptBad = [];
kept.forEach(k => {
  // SUA 01/11 dot batch2: 18 khoa nay chi doi note (ghi ro ban chat bai Trung) — cac truong goc giu nguyen vs pre-E3.
  const a = old[k], b = cur[k];
  const sameCore = a && b && a.id === b.id && a.channel === b.channel && a.start === b.start && a.end === b.end && a.title === b.title;
  if (!sameCore || !b || b.note === a.note) { keptOk = false; keptBad.push(k); }
});
check("E3 17 khoa: truong goc giu nguyen + note doi (batch2) vs pre-E3", keptOk, "lech: " + JSON.stringify(keptBad));
let titleOk = true, titleBad = [];
["zhPractice:listenExtra1", "zhPractice:xiaoyun01", "zhPractice:xiaoyun02", "zhPractice:xiaoyun03", "zhPractice:xiaoyun04", "zhPractice:xiaoyun05", "zhPractice:xiaoyun06", "zhPractice:xiaoyun07", "zhPractice:xiaoyun08", "zhPractice:xiaoyun11", "zhPractice:xiaoyun12", "zhPractice:xiaoyun13", "zhPractice:xiaoyun14", "zhPractice:xiaoyun15", "zhPractice:xiaoyun16", "zhPractice:xiaoyun22"].forEach(k => {
  if (!old[k] || !cur[k] || old[k].title !== cur[k].title) { titleOk = false; titleBad.push(k); }
});
check("E3 title 16 khoa (listenExtra1 + 15 xiaoyun thay) giu nguyen vs pre-E3", titleOk, "lech: " + JSON.stringify(titleBad));
check("E3 anuong nguyen entry vs pre-E3 (dung chung khong doi anuong)", JSON.stringify(old["zhListen:anuong"]) === JSON.stringify(cur["zhListen:anuong"]));
const changed = curKeys.filter(k => {
  const a = old[k], b = cur[k];
  return !a || a.id !== b.id || a.start !== b.start || a.end !== b.end;
});
const expChanged = Object.keys(exp).concat(["zhPractice:listenExtra1", "zhPractice:listenExtra6"]); // SUA 19/12 v307: +listenExtra6 doi ID
check("E3 chi dung 50 khoa thay trong GRAMMAR_VIDEOS (SUA 10/12 v290 W2 DU-C-09: 37->36 do xoa listenLongEp:7 video chet 403; SUA 29/10 dot D3bC3: +12; SUA 01/11 dot R2-D: +1 readEp:69 doi ID/doan; SUA 29/11 v266 E08: +1 gramOld:18 them id/title/channel cap tren; SUA 19/12 v307: 36->37 do thay listenExtra6 video chet 403 ATFJO7WDYuI bang O40jUwWcCiQ; SUA 19/12 v308: 37->42 do Dot A +5 khoa: 3 tcStrategy moi A1a + 2 pronAdv khoi phuc A5; SUA 26/12 v320 lan 2: 42->44 do +2 tpGram:281/298; SUA 30/12 v330: 44->45 do A3d gan lai listenLongEp:52 ID moi XoWhVWqwCb0 (khac baseline pre-E3 45qEAoZiFdY); SUA 30/12 v330 A3g: doi ID sang ban Linh tai lai EWr_p1uS0oM — :53/:54 da doi truoc A3d nen khong tang them); SUA 30/12 v330 A3g3: 45->46 do pronAdv:stress doi ID iAUm827SuVw -> NKLV3J051Sg (video cu bi YouTube go); SUA 02/01 v341: 46->50 do speakEp:26/76 end 1936 -> 1638 + listenLongEp:29 end 27 -> 19 + gramOld:44 end 1297 -> 999.6", changed.length === 50 && changed.includes("speakEp:26") && changed.includes("speakEp:76") && changed.includes("listenLongEp:29") && changed.includes("gramOld:44") && changed.includes("pronAdv:stress") && expChanged.every(k => changed.includes(k)) && changed.includes("gramOld:18") && ["speakEp:86", "readEp:91", "readEp:71", "listenLongEp:54", "listenLongEp:53", "listenLongEp:23", "readEp:118", "readEp:22", "pronAdv:assimTP", "pronAdv:linkingR", "pronAdv:assimS", "pronAdv:plosives"].every(k => changed.includes(k)) && ["tcStrategy:0", "tcStrategy:1", "tcStrategy:2", "pronAdv:wouldYou", "pronAdv:been"].every(k => changed.includes(k)), JSON.stringify(changed));
check("E3 readEp:69 thay ID/doan theo R2-D (tinh vao 42 khoa thay)", cur["readEp:69"] && cur["readEp:69"].id === "RjOM90ty-VI" && cur["readEp:69"].start === undefined && cur["readEp:69"].end === undefined && changed.includes("readEp:69"));

console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
