// Test dot gan video D3b (9 khoa D) + C3 (4 khoa C), 29/10/2026.
// Assert: (1) 12 khoa dung ID/kenh/doan/title moi (SUA 10/12 v290 W2 DU-C-09: 13->12 do xoa listenLongEp:7 video chet JAV4EtrvpjI oEmbed 403); (2) title 12 khoa doi sang
// tieu de bai hoc tieng Viet (theo tien le E3) vi title cu la title video BBC cu
// hien duoi video moi se gay hieu nham; (3) note ngon ngu trung thuc:
// 4 khoa giang tieng Viet, 9 khoa song ngu du phong (KHONG nhan giang day du);
// (4) co BẮT BUỘC cua linkingR nguyen ven; (5) slot render dung ID/doan/nocookie;
// (6) 13 ID moi duy nhat, 13 ID cu = 0, ID cam = 0; (7) 4 khoa C pronAdv VAN XOA
// khoi GRAMMAR_VIDEOS (SUA 07/12 v286: xoa co chu y, T2 P11; SUA 19/12 v308: wouldYou/been da khoi phuc Dot A A5); (8) nhom D du 40/40 khoa da thay;
// (9) chi dung 13 khoa thay vs snapshot pre-D3bC3 (SUA 29/10 dot title-sync D:
// them 31 khoa D2/D3 chi doi title, tong 43); (10) 190 khoa. (SUA 19/12 v308: 185->190, Dot A +5 khoa: 3 tcStrategy:0/1/2 moi A1a + 2 pronAdv:wouldYou/been khoi phuc A5; SUA 10/12 v290 W2 DU-C-09: 186->185 do xoa listenLongEp:7 video chet 403; SUA 07/12 v286: 192->186 do 6 key pronAdv da xoa co chu y, T2 P11)
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_video_apply_D3bC3.js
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
check("D3bC3 GRAMMAR_VIDEOS van 192 khoa (SUA 26/12 v320 lan 2: 190->192 do +2 tpGram:281/298 video phuong ngu moi); SUA 19/12 v308: 185->190, Dot A +5 khoa: 3 tcStrategy:0/1/2 moi A1a + 2 pronAdv:wouldYou/been khoi phuc A5; SUA 10/12 v290 W2 DU-C-09: 186->185 do xoa listenLongEp:7 video chet 403) (SUA 07/12 v286: 192->186 do 6 key pronAdv da xoa co chu y, T2 P11)", curKeys.length === 192, "cur=" + curKeys.length);

// 13 khoa thay: [id, kenh, start, end, title moi]
const exp = {
  "speakEp:86": ["sZY0m4M0QVI", "Owl Talk", 5, 58, "Trẻ em và giới hạn thời gian xem màn hình"],
  "readEp:91": ["Fvzbnrihyfw", "Phương Thúy English", 0, 164, "Bữa sáng trong gia đình"],
  "readEp:71": ["89HX4BlQf98", "May's", 106, 228, "Rác thải nhựa"],
  "listenLongEp:54": ["W2wDdRVPdPk", "@NHL_LUCKY", undefined, undefined, "Bàn luận văn với gia sư"], /* SUA 30/12 v330 A3d: gan lai video moi (nguyen video, khong doan); SUA 30/12 v330 A3g: doi ID sang ban Linh tai lai @NHL_LUCKY; SUA 30/12 v330 A3g2: doi kenh sang @NHL_LUCKY, note them "(ban tai lai tren @NHL_LUCKY)" sau "dang lai" */
  "listenLongEp:53": ["BuGYX7Rqvlg", "@NHL_LUCKY", undefined, undefined, "Thuyết trình về rác thải nhựa ở trường"], /* SUA 30/12 v330 A3d: gan lai video moi, chi doan 355-510; SUA 30/12 v330 A3g: doi sang ban Linh tai lai @NHL_LUCKY, video doc lap 2:35, bo doan; SUA 30/12 v330 A3g2: doi kenh sang @NHL_LUCKY, viet lai note, bo CỜ quang cao */
  "listenLongEp:23": ["IbT2cAfc_i8", "GIANGTES", 0, 72, "Ăn uống lành mạnh"],
  "readEp:118": ["EFcfzLHM5QI", "May's", 154, 259, "Con đường Tơ lụa"],
  "readEp:22": ["PrGUiq3KqwA", "Storied", 240, 507, "Ngôn ngữ biến mất như thế nào"],
  "pronAdv:assimTP": ["WlEo5Fuk50Q", "Khởi nghiệp cùng Fed English", 150, 210, "Đồng hóa /t/ + /p/"],
  "pronAdv:linkingR": ["FS6IWaaS5B0", "Tiếng Anh Global Success", 85, 173, "Nối âm /ɹ/ — linking R và intrusive R"], /* SUA 13/12 v300: title /r/ -> /ɹ/ theo luat phien am chuan quoc te (Linh 13/12). */
  "pronAdv:assimS": ["2Mv2T533wSw", "Khởi nghiệp cùng Fed English", 60, 180, "Đồng hóa /s/ + /j/"],
  "pronAdv:plosives": ["0iPlYCJmi4I", "Thắng Phạm", 0, 50, "Phụ âm bật (plosives)"],
};
Object.entries(exp).forEach(([k, [id, ch, s, e, t]]) => {
  const v = cur[k];
  check("D3bC3 " + k + " dung ID/kenh/doan/title", v && v.id === id && v.channel === ch && v.start === s && v.end === e && v.title === t, JSON.stringify(v));
});
// Nhom giang tieng Viet (note bat dau bang "Dạy bằng tiếng Việt")
["pronAdv:assimTP", "pronAdv:assimS", "pronAdv:plosives"].forEach(k => {
  const v = cur[k];
  check("D3bC3 " + k + " note giang tieng Viet + co CỜ", v && v.note.startsWith("Dạy bằng tiếng Việt") && v.note.includes("CỜ"), v && v.note.slice(0, 100));
});
// Nhom song ngu du phong (KHONG nhan giang day du)
["speakEp:86", "readEp:91", "readEp:71", "listenLongEp:23", "readEp:118", "readEp:22", "pronAdv:linkingR"].forEach(k => { /* SUA 30/12 v330 A3d: bo listenLongEp:54/53 khoi nhom song ngu — video moi KHONG song ngu (:54 ban ghi am IELTS tieng Anh; :53 hoc sinh Viet thuyet trinh tieng Anh), khong con cum "Song ngữ" trong note */
  const v = cur[k];
  check("D3bC3 " + k + " song ngu du phong KHONG nhan giang tieng Viet day du", v && (v.note.includes("Song ngữ") || v.note.includes("song ngữ")) && v.note.includes("CỜ") && !v.note.startsWith("Dạy bằng tiếng Việt"), v && v.note.slice(0, 100));
});
// Co BAT BUOC cua linkingR (nguyen ven y)
const lr = cur["pronAdv:linkingR"];
check("D3bC3 linkingR co phu de Viet da doc kiem tra, khong phai tu dong", lr && lr.note.includes("phụ đề tiếng Việt trên màn hình đã đọc kiểm tra, không phải phụ đề tự động"), lr && lr.note.slice(0, 200));
check("D3bC3 linkingR co LAN intrusive R + linking R that", lr && lr.note.includes("LẪN ví dụ intrusive R") && lr.note.includes("'saw a'") && lr.note.includes("'draw attention'") && lr.note.includes("'more adverts'") && lr.note.includes("'for example'"), lr && lr.note.slice(0, 300));
check("D3bC3 linkingR KHONG gioi thieu nhu bai chi day linking R thuan tuy", lr && lr.note.includes("KHÔNG được giới thiệu như bài chỉ dạy linking R thuần túy") && lr.note.includes("intrusiveR riêng"), lr && lr.note.slice(0, 300));
// Co rieng tung khoa
const lim = {
  "speakEp:86": "trước phần lặp chậm bắt đầu ở 64 giây",
  "readEp:91": "bữa tối bắt đầu ở 164–167 giây",
  "readEp:71": "sau 228 giây là lặp từ vựng",
  "listenLongEp:54": "audio Cambridge do kênh IELTS ACADEMY đăng lại", /* SUA 30/12 v330 A3d: video cu tiet kiem nuoc da thay bang ban luan van IELTS 9 Test 3 Sec 3 */
  "listenLongEp:23": "27–30 giây, 46–47 giây",
  "readEp:118": "thay cho phương án từ vựng thương mại hiện đại đã loại",
  "readEp:22": "phương án hẹp hơn chỉ nguyên nhân là 240–381 giây",
  "pronAdv:assimTP": "cụm 'that pen' CHƯA kiểm chứng",
  "pronAdv:assimS": "không dùng cho wouldYou",
  "pronAdv:plosives": "không kiểm tra toàn bộ video 49 phút",
};
Object.entries(lim).forEach(([k, frag]) => {
  const v = cur[k];
  check("D3bC3 " + k + " note ghi gioi han: " + frag, v && v.note.includes(frag), v && v.note.slice(0, 160));
});
// Slot render 13 khoa
function slotOk(key, id, s, e) {
  const slot = w.eval("videoSlotHTML(" + JSON.stringify(key) + ")");
  if (s === undefined || e === undefined) return slot.includes("youtube-nocookie.com/embed/" + id) && !slot.includes("start=") && !slot.includes("end=") && !slot.includes("watch?v="); /* SUA 30/12 v330 A3d: khoa khong doan (nhu readEp:69) render nguyen video, khong start=/end= */
  return slot.includes("youtube-nocookie.com/embed/" + id) && slot.includes("start=" + s) && slot.includes("end=" + e) && !slot.includes("watch?v=");
}
Object.entries(exp).forEach(([k, [id, , s, e]]) => {
  check("D3bC3 slot " + k + " render dung ID/doan/nocookie", slotOk(k, id, s, e));
});
// ID moi duy nhat (dung 1 lan trong content-new.js, khong co trong index.html) — 12 ID (SUA 10/12 v290 W2 DU-C-09: 13->12 do xoa listenLongEp:7)
const jsText = fs.readFileSync(DIR + "/content-new.js", "utf8");
const htmlText = fs.readFileSync(DIR + "/index.html", "utf8");
Object.entries(exp).forEach(([k, [id]]) => {
  const n = jsText.split(id).length - 1;
  check("D3bC3 ID moi " + id + " duy nhat trong content-new.js, khong co trong index.html", n === 1 && !htmlText.includes(id), "lan=" + n);
});
// ID cu = 0, ID cam = 0 (ca 2 file)
["m7IlyBEyi3c", "3hwEplr-g5w", "bRzP7hwIGWE", "JFIhleM0Kbo", "Z51Q29u4CWc", "H4yeMxZ07zY", "vezrsZv5UcE", "E8VSFuirfzA", "8P_ya85lxzw", "i_ohrkQmzdQ", "wLprxwzWtc4", "t-8FkAqstTU", "vW77q1IGlmI", "XoKRj_DDQAs", "gMFf75cWjVg"] /* SUA 30/12 v330 A3d: them ID cu :54/:53 */.forEach(id => {
  check("D3bC3 ID cu " + id + " = 0 ca 2 file", !jsText.includes(id) && !htmlText.includes(id));
});
["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"].forEach(id => {
  check("D3bC3 ID cam/loai " + id + " = 0 ca 2 file", !jsText.includes(id) && !htmlText.includes(id));
});
// 4 khoa C pronAdv VAN XOA khoi GRAMMAR_VIDEOS (SUA 07/12 v286: xoa co chu y, khoi phuc clip Viet dot QT-30; doi chieu snapshot pre-D3bC3: truoc day co, gio vang) — khong phai giu nguyen nua; SUA 19/12 v308 Dot A A5: wouldYou/been da khoi phuc, chi con 4 khoa assim van xoa
const wOld = loadWindow(BASE + "/ielts-push-check/content-new-pre-videoD3bC3-20261029.js");
const old = wOld.eval("GRAMMAR_VIDEOS");
const kept = ["pronAdv:assimNP", "pronAdv:assimDG", "pronAdv:assimDB", "pronAdv:assimTK"]; // SUA 19/12 v308: wouldYou/been da khoi phuc Dot A A5 — chi con 4 khoa assim van xoa
let keptOk = true, keptBad = [];
kept.forEach(k => {
  const a = old[k], b = cur[k];
  if (!a || b) { keptOk = false; keptBad.push(k); }
});
check("D3bC3 4 khoa C pronAdv van xoa khoi GRAMMAR_VIDEOS (co trong pre-D3bC3, vang o hien tai) (SUA 07/12 v286: T2 P11; SUA 19/12 v308: wouldYou/been da khoi phuc Dot A A5)", keptOk, "lech: " + JSON.stringify(keptBad));
check("D3bC3 listenLongEp:7 DA XOA (SUA 10/12 v290 W2 DU-C-09: video JAV4EtrvpjI oEmbed 403; bai nghe dai van render khong video qua videoSlotIf)", !cur["listenLongEp:7"] && !jsText.includes("JAV4EtrvpjI") && !htmlText.includes("JAV4EtrvpjI"), "cur7=" + JSON.stringify(cur["listenLongEp:7"]));
// Chi dung 12 khoa D3bC3 thay (SUA 10/12 v290 W2 DU-C-09: 13->12 do xoa listenLongEp:7 video chet 403) + 31 khoa title-sync D thay title (SUA 29/10 dot
// title-sync D: 24 D2 + 7 D3 doi title sang tieng Viet, ID/kenh/doan/note giu
// nguyen) vs snapshot pre-D3bC3 — tong 44 khoa, khong khoa nao khac bi dong.
// SUA 19/12 v307: +1 khoa listenExtra6 doi ID (video chet 403 ATFJO7WDYuI -> O40jUwWcCiQ) — tong 47 khoa thay.
const titleSync31 = ["speakEp:13", "speakEp:11", "speakEp:57", "speakEp:72", "speakEp:90", "speakEp:77", "speakEp:110", "speakEp:120", "speakEp:49", "speakEp:26", "speakEp:76", "readEp:102", "readEp:10", "readEp:51", "readEp:103", "readEp:0", "readEp:20", "readEp:114", "readEp:30", "readEp:110", "listenLongEp:59", "speakEp:12", "speakEp:112", "speakEp:45", "readEp:112", "readEp:69", "readEp:21", "readEp:17", "readEp:3", "listenLongEp:29", "listenLongEp:52"];
const changed = curKeys.filter(k => {
  const a = old[k], b = cur[k];
  return !a || a.id !== b.id || a.start !== b.start || a.end !== b.end || a.title !== b.title || a.channel !== b.channel;
});
check("D3bC3 chi dung 56 khoa thay (12 D3bC3 + 31 title-sync D + 1 E08 v266 gramOld:18 + 2 v300: mockSheet:lizMock title 'mocktest'->'thi thử' theo A + pronAdv:intrusiveR title /r/->/ɹ/ theo luat phien am + 1 v307 listenExtra6 doi ID + 3 A1a tcStrategy:0/1/2 + 2 A5 pronAdv:wouldYou/been + 2 v320 lan 2 tpGram:281/298 + 1 A3g3 pronAdv:stress + 1 v341 gramOld:44) (SUA 10/12 v290 W2 DU-C-09: 45->44 do xoa listenLongEp:7 video chet 403) (SUA 29/10 dot title-sync D) (SUA 13/12 v300: 44->46) (SUA 19/12 v308: Dot A +5 khoa: 3 tcStrategy moi A1a + 2 pronAdv khoi phuc A5): 47->52 do Dot A +5 khoa) (SUA 30/12 v330 A3d: :53/:54 gan lai video moi PRdJp2XvmBs 355-510 / InU0gQwaNEo — van trong changed; SUA 30/12 v330 A3g: doi ID sang ban Linh tai lai BuGYX7Rqvlg / W2wDdRVPdPk, :53 bo doan) vs pre-D3bC3; SUA 30/12 v330 A3g3: 54->55 do pronAdv:stress doi ID iAUm827SuVw -> NKLV3J051Sg (video cu bi YouTube go); SUA 02/01 v341: 55->56 do gramOld:44 end 1297 -> 999.6", changed.length === 56 && changed.includes("gramOld:44") && changed.includes("pronAdv:stress") && Object.keys(exp).every(k => changed.includes(k)) && titleSync31.every(k => changed.includes(k)) && ["gramOld:18", "mockSheet:lizMock", "pronAdv:intrusiveR"].every(k => changed.includes(k)) && ["tcStrategy:0", "tcStrategy:1", "tcStrategy:2", "pronAdv:wouldYou", "pronAdv:been"].every(k => changed.includes(k)), JSON.stringify(changed)); /* SUA 29/11 v266 E08: gramOld:18 them id/title/channel cap tren */
// Nhom D du 40/40: D2 (24) + D3 (7) + D3b (9) — assert ID tung khoa
const d40 = {
  "speakEp:13": "1D-hkbXKprE", "speakEp:11": "KgDK8m94rRI", "speakEp:57": "CFFAHfcbKFQ", "speakEp:72": "mV3vDcHKs2w",
  "speakEp:90": "eRWTRUcwb0Y", "speakEp:77": "eRWTRUcwb0Y", "speakEp:110": "zQuIjnzk42c", "speakEp:120": "EiKneOe2b7A",
  "speakEp:49": "YjTcHGnS1sI", "speakEp:26": "t1YzDbnAPwY", "speakEp:76": "t1YzDbnAPwY", "readEp:102": "VYdMmvhXyoo",
  "readEp:10": "5su0IsfOaqc", "readEp:51": "5su0IsfOaqc", "readEp:103": "FjQAAUTrR0g", "readEp:0": "AbQpMPxNTrA",
  "readEp:20": "Y-IcsB5Qhjs", "readEp:114": "I4r6Iu9e2s8", "readEp:30": "zQuIjnzk42c", "readEp:110": "oud8-tYTJwE",
  "listenLongEp:59": "ULyT4Q5IdMU", "speakEp:12": "EGNa0Oi3itw", "speakEp:112": "ZNQVMmJCkzA", "speakEp:45": "_7Bva2ha-xw",
  "readEp:112": "xY49tns2ZF0", "readEp:69": "RjOM90ty-VI", "readEp:21": "s0NWBJQ1qyE", "readEp:17": "YqCFyTUAXHY", // SUA 01/11 dot R2-D: readEp:69 doi clip (o63cAmVFrNw -> RjOM90ty-VI)
  "readEp:3": "hOJ-2LOw4Yc", "listenLongEp:29": "hJ9kSzMz1Ns", "listenLongEp:52": "EWr_p1uS0oM", /* SUA 30/12 v330 A3d; SUA 30/12 v330 A3g: ban Linh tai lai */
  "speakEp:86": "sZY0m4M0QVI", "readEp:91": "Fvzbnrihyfw", "readEp:71": "89HX4BlQf98",
  "listenLongEp:54": "W2wDdRVPdPk", "listenLongEp:53": "BuGYX7Rqvlg", "listenLongEp:23": "IbT2cAfc_i8", /* SUA 30/12 v330 A3d; SUA 30/12 v330 A3g: ban Linh tai lai */
"readEp:118": "EFcfzLHM5QI", "readEp:22": "PrGUiq3KqwA",
};
let dOk = true, dBad = [];
Object.entries(d40).forEach(([k, id]) => {
  if (!cur[k] || cur[k].id !== id) { dOk = false; dBad.push(k); }
});
check("D3bC3 nhom D du 39/39 khoa da thay (D2 24 + D3 7 + D3b 8) (SUA 10/12 v290 W2 DU-C-09: 40->39 do xoa listenLongEp:7 video chet 403)", Object.keys(d40).length === 39 && dOk, "lech: " + JSON.stringify(dBad));
// Khong con khoa episode nao giu video BBC cu
const bbcEp = curKeys.filter(k => /^(speakEp|readEp|listenLongEp):/.test(k) && cur[k].channel === "BBC Learning English");
check("D3bC3 khong con khoa episode nao kenh BBC", bbcEp.length === 0, JSON.stringify(bbcEp));

console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
