// Test dot dong bo title 31 khoa nhom D (D2: 24 + D3: 7), 29/10/2026.
// Assert: (1) 31 khoa co title moi tieng Viet, id/kenh/doan/note GIU NGUYEN
// so voi snapshot truoc dot; (2) moi khoa khac trong GRAMMAR_VIDEOS giu
// nguyen toan bo entry so voi snapshot; (3) 31 title BBC cu khong con xuat
// hien lam title; (4) GRAMMAR_VIDEOS van 185 khoa (SUA 10/12 v290 W2 DU-C-09: 186->185 do xoa listenLongEp:7 video chet 403) (SUA 07/12 v286: 192->186 do 4b xoa/gop 6 video); (5) ID cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_title_sync_d.js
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
  // SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
  w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
    fs.readFileSync(contentNewPath, "utf8") + "\n" + inlines);
  return w;
}
const cur = loadWindow(DIR + "/content-new.js").eval("GRAMMAR_VIDEOS");
const snapText = fs.readFileSync(BASE + "/ielts-push-check/content-new-pre-title-20261029.js", "utf8");
// Parse snapshot entries by regex (same shape as D3bC3 test).
function snapEntry(key) {
  const re = new RegExp('"' + key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '":\\s*\\{[^}]*\\}');
  const m = snapText.match(re);
  return m ? m[0] : null;
}
// field() tra ve chuoi THO ben trong dau ngoac kep (giu nguyen escape \"),
// vi note cua mot so khoa chua dau ngoac kep da escape (vd readEp:17) nen
// mau "[^"]*" cu cat dut note va gay FAIL gia. So sanh dang tho ca 2 phia
// thi dung vi ca snapshot va ban hien tai cung dinh dang text.
function field(body, name) {
  const m = body.match(new RegExp(name + ':\\s*"((?:[^"\\\\]|\\\\.)*)"'));
  if (m) return '"' + m[1] + '"';
  const n = body.match(new RegExp(name + ':\\s*(\\d+)'));
  return n ? n[1] : null;
}
// key: [oldTitle, id, channel, start, end, newTitle]
const EXP = {
  "speakEp:13": ["Controlling the weather", "1D-hkbXKprE", "KISS English Center", 0, 798, "Từ vựng thời tiết"],
  "speakEp:11": ["What is the key to happiness?", "KgDK8m94rRI", "KISS English Center", 0, 1211, "Từ vựng về thành công"],
  "speakEp:57": ["What makes you happy?", "CFFAHfcbKFQ", "KISS English Center", 0, 2344, "Cảm xúc và kỷ niệm vui"],
  "speakEp:72": ["What's your favourite kind of noodle?", "mV3vDcHKs2w", "Học Tiếng Anh cùng Uspeak English", 0, 1653, "Mô tả món phở"],
  "speakEp:90": ["Why read books, not screens?", "eRWTRUcwb0Y", "Tiếng Anh cho người Việt", 0, 989, "Từ vựng về đọc sách"],
  "speakEp:77": ["The soothing power of books", "eRWTRUcwb0Y", "Tiếng Anh cho người Việt", 0, 989, "Từ vựng về đọc sách"],
  "speakEp:110": ["What is the future of work?", "zQuIjnzk42c", "KISS English Center", 0, 2208, "Từ vựng nghề nghiệp và công việc"],
  "speakEp:120": ["Restoring trust in science", "EiKneOe2b7A", "IELTS Fighter", 0, 968, "Từ vựng khoa học và công nghệ"],
  "speakEp:49": ["Could humans live in underwater cities?", "YjTcHGnS1sI", "Khánh Vy OFFICIAL", 0, 716, "Từ vựng về nhà cửa"],
  "speakEp:26": ["The future of transport", "t1YzDbnAPwY", "KISS English Center", 0, 1638, "Từ vựng về giao thông"],
  "speakEp:76": ["Keeping cars out of city centres", "t1YzDbnAPwY", "KISS English Center", 0, 1638, "Từ vựng về giao thông"],
  "readEp:102": ["Is breakfast the most important meal of the day?", "VYdMmvhXyoo", "Uspeak English", 0, 405, "Từ vựng về bữa sáng"],
  "readEp:10": ["Should we pay more for chocolate?", "5su0IsfOaqc", "The IELTS Workshop", 0, 486, "Sô-cô-la"],
  "readEp:51": ["Chocolate: Meet a real Willy Wonka", "5su0IsfOaqc", "The IELTS Workshop", 0, 486, "Sô-cô-la"],
  "readEp:103": ["Stress-free family meals", "FjQAAUTrR0g", "KISS English Center", 0, 1110, "Từ vựng về gia đình"],
  "readEp:0": ["Elephant-proof farming", "AbQpMPxNTrA", "Uspeak English", 0, 606, "Nông nghiệp"],
  "readEp:20": ["Do trees have memories?", "Y-IcsB5Qhjs", "Tran Tran", 0, 243, "Thiên nhiên"],
  "readEp:114": ["Algorithms", "I4r6Iu9e2s8", "Uspeak English", 0, 539, "Công nghệ và phát minh"],
  "readEp:30": ["Flexible working", "zQuIjnzk42c", "KISS English Center", 0, 2208, "Từ vựng nghề nghiệp và công việc"],
  "readEp:110": ["Could you give up fast fashion?", "oud8-tYTJwE", "KISS English Center", 0, 2665, "Từ vựng về quần áo"],
  "listenLongEp:59": ["How climate change affects animal migration", "ULyT4Q5IdMU", "IELTS Fighter", 0, 1020, "Từ vựng về môi trường"],
  "speakEp:12": ["Why do people like sad music?", "EGNa0Oi3itw", "Học Tiếng Anh Langmaster", 0, 511, "Âm nhạc"],
  "speakEp:112": ["Is social media dead?", "ZNQVMmJCkzA", "Langmaster", 0, 460, "Mạng xã hội"],
  "speakEp:45": ["How bubble tea got its bubbles", "_7Bva2ha-xw", "Ms Hoa Giao Tiếp", 0, 361, "Trà và cà phê"],
  "readEp:112": ["Are you drinking enough water?", "xY49tns2ZF0", "@phatminhdinhcao", 0, 60, "Nước biển thành nước uống"],
  "readEp:69": ["How can we help wild bees?", "o63cAmVFrNw", "Trung Tâm Anh Ngữ Kaisa", 0, 60, "Từ vựng về ong mật"],
  "readEp:21": ["Artificial Intelligence - what can and can't it do?", "s0NWBJQ1qyE", "@LanalaniHub", 0, 60, "Đạo đức trí tuệ nhân tạo"],
  "readEp:17": ["New uses for drones", "YqCFyTUAXHY", "@EnglishnMore-l1i", 0, 60, "Máy bay phun thuốc (spraying drone)"],
  "readEp:3": ["Can we live without plastic?", "hOJ-2LOw4Yc", "IELTS NEST", 0, 25, "Nhựa trong đại dương"],
  "listenLongEp:29": ["Birthday cakes", "hJ9kSzMz1Ns", "Katie's English", 0, 19, "Đặt bánh sinh nhật"],
  "listenLongEp:52": ["Are you addicted to your smartphone?", "EWr_p1uS0oM", "@NHL_LUCKY", undefined, undefined, "Thông báo hoãn chuyến bay do thời tiết"], /* SUA 30/12 v330 A3d: gan lai video moi (nguyen video, khong doan); title BBC cu giu lam oldT de kiem title cu khong con; SUA 30/12 v330 A3g: doi ID sang ban Linh tai lai @NHL_LUCKY EWr_p1uS0oM (QD-1230-02) */
};
check("Title-sync: dung 31 khoa", Object.keys(EXP).length === 31);
check("GRAMMAR_VIDEOS van 192 khoa (SUA 26/12 v320 lan 2: 190->192 do +2 tpGram:281/298 video phuong ngu moi); SUA 19/12 v308 Dot A: 185->190 do +3 tcStrategy:0/1/2 (A1a) +2 pronAdv:wouldYou/been khoi phuc (A5); SUA 10/12 v290 W2 DU-C-09: 186->185 do xoa listenLongEp:7 video chet 403) (SUA 07/12 v286: 192->186 do 4b xoa/gop 6 video)", Object.keys(cur).length === 192, "cur=" + Object.keys(cur).length);
Object.entries(EXP).forEach(([k, [oldT, id, ch, s, e, newT]]) => {
  if (k === "readEp:69" || k === "readEp:17" || k === "listenLongEp:52" || k === "listenLongEp:29") return; // SUA 02/01 v341: :29 doi kenh/end/note — kiem tra rieng duoi. SUA 01/11: 2 khoa nay co kiem tra rieng duoi (batch2 doi note readEp:17, R2-D doi clip readEp:69). SUA 30/12 v330 A3d: :52 gan lai video moi (doi ca id/kenh/doan/title/note) — kiem tra rieng duoi.
  const v = cur[k];
  const snap = snapEntry(k);
  const unesc = t => t === null ? null : t.slice(1, -1).replace(/\\(.)/g, "$1");
  const snapNote = snap ? unesc(field(snap, "note")) : null;
  const snapTitle = snap ? unesc(field(snap, "title")) : null;
  check("Title-sync " + k + " title moi + id/kenh/doan giu nguyen",
    v && v.title === newT && v.id === id && v.channel === ch && v.start === s && v.end === e,
    JSON.stringify(v));
  check("Title-sync " + k + " note giu nguyen + title cu dung snapshot",
    snap && snapTitle === oldT && v && v.note === snapNote,
    "snapTitle=" + snapTitle + " snapNote=" + (snapNote || "").slice(0, 60));
});
// SUA 01/11 (batch2 + R2-D): 2 khoa co thay doi ngoai title — kiem tra rieng, khong dung vong chung.
check("Title-sync readEp:69 clip moi R2-D (doi clip doc day bang tieng Viet, thay clip tu vung tre em gan sai loai)",
  cur["readEp:69"] && cur["readEp:69"].id === "RjOM90ty-VI" && cur["readEp:69"].channel === "IELTS Từ Đầu by Thế Quang" && cur["readEp:69"].title === "Phương pháp nhân đôi tốc độ đọc — 9.0 IELTS Reading (Part 2)" && cur["readEp:69"].start === undefined && cur["readEp:69"].end === undefined && (cur["readEp:69"].note || "").includes("Thay clip cũ"), JSON.stringify(cur["readEp:69"]));
check("Title-sync readEp:17 note moi batch2 (ghi ro tieu de tieng Viet da kiem chung)",
  cur["readEp:17"] && cur["readEp:17"].id === "YqCFyTUAXHY" && cur["readEp:17"].channel === "@EnglishnMore-l1i" && (cur["readEp:17"].note || "").includes("Tiêu đề video tiếng Việt (kiểm chứng qua trang video 01/11/2026)"), JSON.stringify(cur["readEp:17"]));
// SUA 30/12 v330 A3d: :52 gan lai video moi — kiem tra rieng (doi ca id/kenh/title/note, khong dung vong chung).
check("Title-sync listenLongEp:52 clip moi A3g2 (thong bao hoan chuyen bay, nguyen video, khong doan start/end; ban Linh tai lai @NHL_LUCKY)",
  cur["listenLongEp:52"] && cur["listenLongEp:52"].id === "EWr_p1uS0oM" && cur["listenLongEp:52"].channel === "@NHL_LUCKY" && cur["listenLongEp:52"].title === "Thông báo hoãn chuyến bay do thời tiết" && cur["listenLongEp:52"].start === undefined && cur["listenLongEp:52"].end === undefined && (cur["listenLongEp:52"].note || "").includes("Parent đã xem trực tiếp 30/12") && (cur["listenLongEp:52"].note || "").includes("Nguồn gốc"),
  JSON.stringify(cur["listenLongEp:52"]));
// SUA 02/01 v341: :29 doi kenh/end/note (kenh @KVN0320 -> Katie's English, end 27 -> 19, note 0-27 -> 0-19 giay) — kiem tra rieng, khong dung vong chung.
check("Title-sync listenLongEp:29 kenh/end/note moi v341 (Katie's English, 0-19 giay)",
  cur["listenLongEp:29"] && cur["listenLongEp:29"].id === "hJ9kSzMz1Ns" && cur["listenLongEp:29"].channel === "Katie's English" && cur["listenLongEp:29"].title === "Đặt bánh sinh nhật" && cur["listenLongEp:29"].start === 0 && cur["listenLongEp:29"].end === 19 && (cur["listenLongEp:29"].note || "").includes("không phải bài liệt kê từ vựng") && (cur["listenLongEp:29"].note || "").includes("0–19 giây"),
  JSON.stringify(cur["listenLongEp:29"]));
// Moi khoa khac: toan bo entry giong snapshot, SO THEO OBJECT jsdom ca 2 phia.
// (So theo text that bai gia: mot so entry cu khong co start/end — vd
// xiaoyun30, assimDB — nen so text theo truong bat buoc start/end sai lech
// du object thuc te giong het nhau. Doi chieu object-vs-object da chung
// minh: chi dung 31 khoa doi, 161 khoa con lai giong het.)
const snapObj = loadWindow(BASE + "/ielts-push-check/content-new-pre-title-20261029.js").eval("GRAMMAR_VIDEOS");
let othersOk = true, othersN = 0;
const BATCH2_KEYS = new Set("gramOld:18,pronAdv:wouldYou,pronAdv:assimNP,pronAdv:assimDG,pronAdv:been,pronAdv:assimTK,pronAdv:assimDB,zhPractice:listenExtra4,zhPractice:listenExtra5,zhPractice:listenExtra6,zhPractice:listenExtra7,zhPractice:listenExtra9,zhPractice:listenExtra10,zhPractice:listenExtra11,zhPractice:xiaoyun01,zhPractice:xiaoyun05,zhPractice:xiaoyun06,zhPractice:xiaoyun07,zhPractice:xiaoyun08,zhPractice:xiaoyun09,zhPractice:xiaoyun10,zhPractice:xiaoyun11,zhPractice:xiaoyun12,zhPractice:xiaoyun13,zhPractice:xiaoyun16,zhPractice:xiaoyun18,zhPractice:xiaoyun19,zhPractice:xiaoyun20,zhPractice:xiaoyun21,zhPractice:xiaoyun22,zhPractice:xiaoyun23,zhPractice:xiaoyun24,zhPractice:xiaoyun25,zhPractice:xiaoyun26,zhPractice:xiaoyun27,zhPractice:xiaoyun28,zhPractice:xiaoyun29,zhPractice:xiaoyun30,zhReview:words300,zhSpeak:chaohoi3".split(","));
// SUA 01/11: 40 khoa tren doi note theo dot ra soat video batch2 (probe 16/16) — khong tinh vao "khoa ngoai dot".
// SUA 13/12 v300: 3 khoa doi co chu y ngoai dot title-sync — mockSheet:lizMock ("mocktest" -> "thi thử", REPORT_A) + pronAdv:intrusiveR/linkingR (/r/ -> /ɹ/ theo luat phien am IPA 12/12, mang qua kho video o v300).
const V300_KEYS = new Set("mockSheet:lizMock,pronAdv:intrusiveR,pronAdv:linkingR".split(","));
// SUA 19/12 v308 Dot A A1a: 3 khoa tcStrategy moi (tai dung video thu vien tc-w2/tc-w3/tc-w11) — khong co trong snapshot pre-title, khong tinh vao "khoa ngoai dot".
const V308_KEYS = new Set("tcStrategy:0,tcStrategy:1,tcStrategy:2".split(","));
// SUA 26/12 v320 lan 2: 2 khoa tpGram:281/298 moi (video phuong ngu) — khong co trong snapshot pre-title, khong tinh vao "khoa ngoai dot".
const V320_KEYS = new Set("tpGram:281,tpGram:298".split(","));
// SUA 30/12 v330 A3d: 2 khoa listenLongEp:53/54 gan lai video moi (PRdJp2XvmBs 355-510 / InU0gQwaNEo) — doi co chu y ngoai dot title-sync, khong tinh vao "khoa ngoai dot". SUA 30/12 v330 A3g: doi ID sang ban Linh tai lai @NHL_LUCKY (BuGYX7Rqvlg / W2wDdRVPdPk, :53 bo doan) — van ngoai dot.
const V330_KEYS = new Set("listenLongEp:53,listenLongEp:54,pronAdv:stress".split(","));
// SUA 02/01 v341: + gramOld:44 end 1297 -> 999.6 (moc cuoi that 999.6s) — doi co chu y ngoai dot title-sync, khong tinh vao "khoa ngoai dot".
const V331_KEYS = new Set("gramOld:44".split(","));
// SUA 30/12 v330 A3g3: + pronAdv:stress doi ID iAUm827SuVw -> NKLV3J051Sg (video cu bi YouTube go, ban thay the tren @NHL_LUCKY) — doi co chu y ngoai dot title-sync, khong tinh vao "khoa ngoai dot".
Object.keys(cur).forEach(k => {
  if (EXP[k] || BATCH2_KEYS.has(k) || V300_KEYS.has(k) || V308_KEYS.has(k) || V320_KEYS.has(k) || V330_KEYS.has(k) || V331_KEYS.has(k)) return;
  if (JSON.stringify(cur[k]) !== JSON.stringify(snapObj[k])) {
    othersOk = false; console.log("  (khoa ngoai dot bi doi: " + k + ")");
  }
  othersN++;
});
check("Title-sync: cac khoa ngoai 31 khoa giu nguyen entry", othersOk, "checked=" + othersN);
// Title cu khong con lam title cua bat ky khoa nao.
const oldTitles = new Set(Object.values(EXP).map(x => x[0]));
const leaked = Object.entries(cur).filter(([k, v]) => oldTitles.has(v.title)).map(([k]) => k);
check("Title-sync: 31 title BBC cu khong con xuat hien lam title", leaked.length === 0, leaked.join(","));
// ID cam = 0 ca 2 file.
const banned = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"];
const txt = fs.readFileSync(DIR + "/content-new.js", "utf8") + fs.readFileSync(DIR + "/index.html", "utf8");
check("ID video cam = 0 ca 2 file", banned.every(id => !txt.includes(id)));
console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
