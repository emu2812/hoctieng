// test_v284_cross_fix.js — pin-nội-dung cho worker cắt ngang v284 (v284-01/02/04/05).
// Usage: NODE_PATH=<jsdom node_modules> node test_v284_cross_fix.js <dir>
//   <dir>: thư mục chứa index.html + content-new.js + content.js + g71_common.js
//          (nháp gốc = "mutant" phải FAIL; bản copy đã apply = phải 0 FAIL).
// Mỗi pin đều FAIL khi đột biến nội dung tương ứng (đảo đáp án, đổi 1 con số,
// khôi phục chuỗi cũ). Không dùng số tổng làm bằng chứng đúng.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.argv[2] || "/home/hatch/workspace/ielts-rebuild";
let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function count(hay, needle) { return hay.split(needle).length - 1; }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");

// ---- load window (giống cc_loader.js) ----
const configSrc = fs.readFileSync("/home/hatch/workspace/ielts-rebuild/config.js", "utf8");
const g71Src = fs.readFileSync(path.join(DIR, "g71_common.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
let loadErr = null;
try { w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;"); }
catch (e) { loadErr = e; }
check("LOAD window evals without error", !loadErr, loadErr && String(loadErr).slice(0, 300));
const C = w.__C || {};

// ================= v284-04a: comment V10 =================
check("04a lat-cat comment moi co mat x2; SUA 06/12 v285: v285-034: bo '(he 6 cap cu)' (stale, web da chuyen HSK 3.0 9 cap); chi dem 'lat cat theo de mau hien hanh' x2",
  count(htmlSrc, "lat cat theo de mau hien hanh") === 2,
  "found " + count(htmlSrc, "lat cat theo de mau hien hanh"));
check("04a khong con 'lat cat theo de mau HSK 3.0'",
  count(htmlSrc, "lat cat theo de mau HSK 3.0") === 0);
check("04a so lieu lat cat van dung ([35,25,0] HSK2, [50,50,1] HSK6)",
  htmlSrc.includes("HSK2 [35,25,0], HSK3 [40,30,10]") && htmlSrc.includes("6: [50, 50, 1]"));

// ================= v284-04b: comment V16 =================
check("04b khong con comment 'KHÔNG có AI chấm tiếng Trung'",
  count(htmlSrc, "KHÔNG có AI chấm tiếng Trung") === 0);
check("04b comment moi ghi AI cham Viet ZH (v268 V16)",
  htmlSrc.includes("AI chấm Viết 4 tiêu chí cho ZH (VIP, mẫu EN/TC — v268 V16)"));
check("04b code aiMode skill van 4, none 0",
  count(htmlSrc, 'aiMode: "skill"') === 4 || count(htmlSrc, "aiMode:\"skill\"") === 4,
  "skill=" + count(htmlSrc, 'aiMode: "skill"') + " none=" + count(htmlSrc, 'aiMode: "none"'));

// ================= v284-04c: chip "Đang mở" =================
check("04c chi con 2 'Đang mở' (camera/khau hinh), khong con tren nut chat",
  count(htmlSrc, "Đang mở") === 2, "found " + count(htmlSrc, "Đang mở"));
check("04c nut go tay co chip 'Chỉ VIP'",
  htmlSrc.includes('data-chat="type">Trò chuyện gõ tay với AI</button> <span class="chip">Chỉ VIP</span>'));
check("04c nut noi live co chip 'Chỉ VIP'",
  htmlSrc.includes('data-chat="voice">Trò chuyện nói live với AI</button> <span class="chip">Chỉ VIP</span>'));
check("04c cong chat van ton tai (chatGateHTML duoc goi khi mo chat)",
  typeof w.chatGateHTML === "function" || htmlSrc.includes("chatGateHTML(l.chatMode"));

// ================= v284-04d: "ngắn hơn chuẩn" =================
/* SUA 20/12 v308 Dot B vong 2: MIEN TRU VIDEO_GUIDE khoi 04d — khoi nay la HUONG DAN CHAM BAI (khong phai noi dung bai hoc); mau 129 tu phai ngan moi day duoc cach cham bai thieu tu. Ca duy nhat nam trong VIDEO_GUIDE (en-w3) da ghi ro co y; guard duoi dam bao chi dung 1 ca do. */
const _vgBegin = cnSrc.indexOf("/* v308 G4: VIDEO_GUIDE BEGIN");
const _vgEnd = cnSrc.indexOf("/* v308 G4: VIDEO_GUIDE END */");
const cnNoGuide = (_vgBegin >= 0 && _vgEnd > _vgBegin)
  ? cnSrc.slice(0, _vgBegin) + cnSrc.slice(_vgEnd + "/* v308 G4: VIDEO_GUIDE END */".length)
  : cnSrc;
check("04d 'ngắn hơn chuẩn' = 0 ca ngoai VIDEO_GUIDE, 2 file (SUA 20/12 v308 Dot B vong 2: mien tru VIDEO_GUIDE — huong dan cham, mau phai ngan moi day duoc cach cham bai thieu tu)",
  count(cnNoGuide, "ngắn hơn chuẩn") === 0 && count(contentSrc, "ngắn hơn chuẩn") === 0,
  "cn=" + count(cnNoGuide, "ngắn hơn chuẩn") + " content=" + count(contentSrc, "ngắn hơn chuẩn"));
check("04d trong VIDEO_GUIDE chi dung 1 ca 'ngắn hơn chuẩn' co y (en-w3, mau 129 tu)",
  count(cnSrc, "ngắn hơn chuẩn") - count(cnNoGuide, "ngắn hơn chuẩn") === 1
  && cnSrc.includes("Bài mẫu này ngắn hơn chuẩn thi thật (250 từ) — cố ý để học cách chấm khi thiếu từ."),
  "trong VIDEO_GUIDE=" + (count(cnSrc, "ngắn hơn chuẩn") - count(cnNoGuide, "ngắn hơn chuẩn")));
check("04d nhan moi 'CÓ CHỦ Ý' du 76 lan (65 CN + 11 content.js) (SUA 30/12 v330: 71->76 do A3b them ghi chu do dai vao 5 analysis, quyet parent 15:22 30/12)",
  count(cnSrc, "CÓ CHỦ Ý") === 65 && count(contentSrc, "CÓ CHỦ Ý") === 11,
  "cn=" + count(cnSrc, "CÓ CHỦ Ý") + " content=" + count(contentSrc, "CÓ CHỦ Ý"));
check("04d nhan moi van giu chuan thi that 150/250 tu",
  cnSrc.includes("(chuẩn thi thật: Task 1 tối thiểu 150 từ, Task 2 tối thiểu 250 từ)"));

// ================= v284-05a: E4 — IBT1_R #24 =================
const ibt1r = w.TP_MOCK_IBT1_R || [];
check("05a TP_MOCK_IBT1_R du 26 cau", Array.isArray(ibt1r) && ibt1r.length === 26, "len=" + (ibt1r && ibt1r.length));
if (ibt1r.length >= 24) {
  const q24 = ibt1r[23], q23 = ibt1r[22];
  check("05a #24 hoi muc dich bai, dap an 3",
    q24.q === "이 글의 목적으로 가장 알맞은 것을 고르십시오." && q24.a === 3);
  check("05a #24 passage KHONG con dau (㉠)–(㉣)",
    !/[㉠㉡㉢㉣]/.test(q24.passage || ""), q24.passage && q24.passage.slice(0, 80));
  check("05a #24 passage van ke du quy trinh lam so (ngan hang, CMND, nhan so)",
    (q24.passage || "").includes("은행에서 통장을 만들려고 했습니다") &&
    (q24.passage || "").includes("신분증을 보여 달라고 했습니다") &&
    (q24.passage || "").includes("새 통장을 만들어 주었습니다"));
  check("05a #24 dap an dung la 'quy trinh lam so tiet kiem'",
    (q24.o || [])[3] === "은행에서 통장을 만드는 과정을 알리려고");
  check("05a #23 (cau dien ㉠) VAN CON dau — khong bi xoa lan",
    /\( ㉠ \)/.test(q23.passage || "") && /\( ㉣ \)/.test(q23.passage || "") && q23.a === 2);
}

// ================= v284-05b: E6 — TP_MOCK2_L Q3 bieu do THAT ky 60 =================
// SUA 26/12: Q3 tu soan (thoi tiet: bui min 10 / nang 12 / may 8) thay bang cau
// bieu do THAT de thi TOPIK II ky 60 (29/11/2018) — anh 4 bieu do that,
// transcript that + dap an chinh thuc ④. Pin cu (thoi tiet) da bo.
const mock2l = w.TP_MOCK2_L || [];
check("05b TP_MOCK2_L du 50 cau", Array.isArray(mock2l) && mock2l.length === 50, "len=" + (mock2l && mock2l.length));
if (mock2l.length >= 3) {
  const q3 = mock2l[2];
  check("05b Q3 hoi chon DO PHEO (도표), khong con tranh thoi tiet",
    (q3.q || "").includes("도표") && !(q3.q || "").includes("그림을 고르십시오"),
    q3.q);
  check("05b Q3 ghi ro nguon de that ky 60",
    (q3.q || "").includes("Đề thật dùng biểu đồ thật") && (q3.q || "").includes("kỳ 60"),
    q3.q);
  check("05b Q3 script la transcript that ky 60: 1시간 70% / 1시간 30분 20% / 1시간 미만 10% + thu hang hoat dong",
    (q3.script || "").includes("한 시간이 70%였고") &&
    (q3.script || "").includes("한 시간 삼십 분은 20%") &&
    (q3.script || "").includes("한 시간 미만은 10%였습니다") &&
    (q3.script || "").includes("'동료와 차 마시기'가 가장 많았으며") &&
    (q3.script || "").includes("'산책하기', '낮잠 자기'가 뒤를 이었습니다"));
  check("05b Q3 co img bieu do that + file ton tai tren dia",
    q3.img === "assets/topik/mock2-l3-chart-60th.webp" && fs.existsSync(path.join(DIR, q3.img)),
    "img=" + (q3.img || ""));
  // (LƯU Ý: loader xoay vị trí lựa chọn bằng rot() + remap a, nên pin phải
  //  kiểm tra theo o[a] và theo tập hợp, KHÔNG theo vị trí 0..3 trong file.)
  check("05b Q3 dap an dung o[a] la ④번 도표 (dap an chinh thuc ky 60)",
    (q3.o || [])[q3.a] === "④번 도표",
    "a=" + q3.a + " o[a]=" + ((q3.o || [])[q3.a] || ""));
  check("05b Q3 tap 4 lua chon la 4 so bieu do ①-④",
    JSON.stringify([...(q3.o || [])].sort()) === JSON.stringify([
      "①번 도표",
      "②번 도표",
      "③번 도표",
      "④번 도표"].sort()));
  check("05b Q3 why giai dung so lieu that + thu hang (theo noi dung, khong theo vi tri)",
    (q3.why || "").includes("1위 동료와 차 마시기") &&
    (q3.why || "").includes("2위 산책하기") &&
    (q3.why || "").includes("3위 낮잠 자기") &&
    (q3.why || "").includes("1시간 70%") &&
    (q3.why || "").includes("1시간 30분 20%") &&
    (q3.why || "").includes("1시간 미만 10%") &&
    (q3.why || "").includes("Đáp án chính thức đề thi TOPIK II kỳ 60: ④"));
}

// ================= v284-05c: caveat IBT II =================
check("05c intro IBT II co caveat + nhac IIG",
  htmlSrc.includes("theo NIIED và đơn vị tổ chức thi tại Việt Nam — IIG") &&
  htmlSrc.includes("một số nguồn quốc tế ghi thứ tự Đọc và Viết đổi chỗ cho nhau"));
check("05c intro IBT II van giu thu tu Nghe → Đọc → Viết + 125 phut + NIIED",
  htmlSrc.includes("thứ tự Nghe → Đọc → Viết") &&
  htmlSrc.includes("1 đồng hồ 125 phút duy nhất") &&
  htmlSrc.includes("(NIIED, từ kỳ IBT lần 5 — 22/02/2025)"));

// ================= v284-02: VIDEO_LINES that =================
const VL = w.VIDEO_LINES || {};
const expect02 = { "en-e2": 12, "en-e3": 11, "en-e4": 5, "tc-e1": 12, "tc-e3": 5, "tc-e4": 8, "tp-e6": 5, "tp-e8": 4 };
let total02 = 0;
for (const [k, n] of Object.entries(expect02)) {
  const arr = VL[k] || [];
  total02 += arr.length;
  check("02 VIDEO_LINES['" + k + "'] co " + n + " cau",
    Array.isArray(arr) && arr.length === n, "found " + arr.length);
  check("02 VIDEO_LINES['" + k + "'] moi cau co en + vi khong rong",
    arr.every(x => x && String(x.en || "").trim() && String(x.vi || "").trim()));
}
check("02 tong cong 62 cau moi", total02 === 62, "found " + total02);
check("02 TP lines co py (Romanization tu soan)",
  (VL["tp-e6"] || []).every(x => String(x.py || "").trim()) &&
  (VL["tp-e8"] || []).every(x => String(x.py || "").trim()));
check("02 en-e2 co cau 'friend zone' + dap an dung",
  (VL["en-e2"] || []).some(x => x.en === "Because you waited too long to make your move, and now you're in the 'friend zone'." && x.vi.includes("vùng bạn bè")));
check("02 en-e3 co cau 'laundry virgin'",
  (VL["en-e3"] || []).some(x => x.en === "Okay. You caught me. I'm a laundry virgin."));
check("02 en-e4 co du 5 cau cau dieu kien (omnipotent/wish/theoretical)",
  (VL["en-e4"] || []).some(x => x.en.includes("If I were omnipotent for a day")) &&
  (VL["en-e4"] || []).some(x => x.en.includes("three more wishes")) &&
  (VL["en-e4"] || []).some(x => x.en.includes("theoretical question")));
check("02 tc-e1 co 12 cau Let It Go, cau mo dau + cau ket dung",
  (VL["tc-e1"] || [])[0] && VL["tc-e1"][0].en === "The snow glows white on the mountain tonight." &&
  (VL["tc-e1"] || []).some(x => x.en === "The cold never bothered me anyway."));
check("02 tc-e3 co 'Daddy cut me off' + 'Make it on my own'",
  (VL["tc-e3"] || []).some(x => x.en === "Daddy cut me off.") &&
  (VL["tc-e3"] || []).some(x => x.en === "Make it on my own."));
check("02 tc-e4 co 'Who's FICA?' (khong phai 'Spiker' nhu phu de tu dong nghe nham)",
  (VL["tc-e4"] || []).some(x => x.en === "Who's FICA? Why is he getting all my money?") &&
  !(VL["tc-e4"] || []).some(x => /Spiker/.test(x.en)));
check("02 tp-e6 co cau phan doi thoi gian bieu cua Ja Doo",
  (VL["tp-e6"] || []).some(x => x.en === "선생님, 하루하루가 다른데 계획표를 짜는 건 의미가 없다고 생각합니다."));
check("02 tp-e8 co cau dinh menh '운명인 걸까' (SUA 07/12 v286: '운명인걸까'->'운명인 걸까' theo cach viet dung khoang trang tieng Han trong VIDEO_LINES)",
  (VL["tp-e8"] || []).some(x => x.en === "정말 네가 나의 운명인 걸까"));
check("02 video chet/khong phu de KHONG co VIDEO_LINES (khong bia cau)",
  ["zh-e1", "zh-e8", "zh-e9", "en-e1", "zh-e2", "zh-e3", "zh-e4", "zh-e5", "tp-e1", "tc-e2",
   "tp-e2", "tp-e3", "tp-e5", "tp-e7", "tp-e9", "tp-e4", "zh-e6"].every(k => !VL[k] || !VL[k].length));
check("02 VIDEO_NEW note 8 video da cap nhat (co cau that, kiem 05/12/2026)",
  ["en-e2", "en-e3", "en-e4", "tc-e1", "tc-e3", "tc-e4", "tp-e6", "tp-e8"].every(k =>
    (cnSrc.match(new RegExp('key: "' + k + '"[^\\n]*')) || [""])[0].includes("kiểm 05/12/2026")));
check("02 note 'chi xem' con 12 video chua co phu de (khong bi thay lan) (SUA 10/12 v290 W2 DU-C-09: 13->12 do xoa en-e1 video chet oEmbed 404)",
  count(cnSrc, "Chưa lấy được phụ đề dùng được nên chỉ xem") === 12,
  "found " + count(cnSrc, "Chưa lấy được phụ đề dùng được nên chỉ xem"));
if (typeof w.videoLinesEnsure === "function") {
  const ens = w.videoLinesEnsure("en-e2");
  check("02 videoLinesEnsure('en-e2') mo duoc 3 bai (nghe/doc/Shadowing)",
    !!ens && typeof ens.listen === "number" && typeof ens.read === "number" && typeof ens.speak === "number");
  const sp = (C.speaking || [])[ens ? ens.speak : -1] || {};
  check("02 bai Shadowing en-e2 co du 12 cau thoai",
    Array.isArray(sp.lines) && sp.lines.length === 12);
  const ens8 = w.videoLinesEnsure("tp-e8");
  check("02 videoLinesEnsure('tp-e8') mo duoc bai Shadowing 4 cau",
    !!ens8 && Array.isArray(((C.speaking || [])[ens8.speak] || {}).lines) &&
    ((C.speaking || [])[ens8.speak] || {}).lines.length === 4);
}

// ================= v284-01: L14 chuan hoa nghia trung =================
function g71normVi(s) { return String(s || "").toLowerCase().trim().replace(/\s+/g, " ").replace(/[.,;:!?()""''\-]+$/g, "").trim(); }
function dupCount(sets, getW, getVi) {
  const m = {};
  let cards = 0, setsN = 0;
  sets.forEach((s) => { setsN++; (s.cards || []).forEach((c) => { cards++; const k = String(getVi(c) || "").trim(); if (k) { (m[k] = m[k] || new Set()).add(String(getW(c) || "").toLowerCase().trim()); } }); });
  const rg = Object.entries(m).filter(([, v]) => v.size >= 2);
  return { sets: setsN, cards, rawGroups: rg.length, rawCards: rg.reduce((a, [, v]) => a + v.size, 0) };
}
function findCards(sets, getW, word) {
  const out = [];
  sets.forEach((s) => (s.cards || []).forEach((c) => { if (String(getW(c) || "").toLowerCase().trim() === word) out.push(c); }));
  return out;
}
const L14 = {
  en: dupCount(C.vocab, (c) => c.w, (c) => c.vi),
  zh: dupCount(C.zhVocab, (c) => c.han || c.w, (c) => c.vi),
  tc: dupCount(w.TC_VOCAB, (c) => c.w, (c) => c.vi),
  tp: dupCount(w.TP_VOCAB, (c) => c.w, (c) => c.vi),
};
check("SUA 01/01 v337: 14268->14270 do +2 the 고/로맨틱하다; SUA 01/01 v335: EN 574->575, 13806->13821 do +1 bo/+15 the moi Octanove; SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v330: EN 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 30/12 v328: 14346->14351 (+5 the moi); SUA 29/12 v324: 460->539 bo, 10373->14263 the do +79 bo/+3890 the NIKL moi vao lo trinh; SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; SUA 23/12 v315 F4: 429/8.916->460/10.373 do +31 bo/+1.457 the NIKL; SUA 21/12 v311 run13-fix: 428->429 bo, 8896->8916 the (bo moi v428 'Chao hoi va gioi thieu' 20 the, L-08 GĐ2); SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; 01 so bo/the khong doi (SUA 19/12 v308: EN 423/8552 -> 574/13783, ZH 9649 -> 9650, TC 381/5473 -> 469/6497 -> 469/6154 -> 469/6226 (SUA 20/12 v308 Đợt C C2: +72 thẻ 9 bộ mỏng lên 10 thẻ/bộ; SUA 20/12 v308 Dot B G2-TC: xoa 343 the trung), TP 324/4865 -> 427/8807 do Đợt A; SUA 20/12 V-BB-3: 427/8807->428/8896; SUA 05/12 v284 tich hop: EN +11 the so dem/shambles v284-08/09, TC +4 the v284-24, TP +11 the so thu tu v284-25; ZH khong doi); SUA 06/12 v285: v285: EN 8590->8592, ZH 9646->9647, TC 5706->5708 (pin dem nhom (a)); SUA 07/12 v286: EN 8592->8532, TC 5708->5473 theo runtime nhap; SUA 08/12 v287 F-D B16: TP 4848->4865 (+17 the bo 319-323); SUA 08/12 v287: TP 4854->4848 (L14 drop 6 the TP trung khoang trang); SUA 14/12 v301 DU-C-13: ZH 9647->9649 (+2 thẻ 一千 HSK1 / 一万 HSK2)",
  L14.en.sets === 575 && L14.en.cards === 13821 && L14.zh.sets === 561 && L14.zh.cards === 14400 && /* SUA 15/12 v303 L-08: EN 422/8532->423/8552 do bo 24 doi thanh bo chao hoi + bo cu doi thanh bo phu 422 */ /* SUA 29/12 v327: HSK7 */
  L14.tc.sets === 469 && L14.tc.cards === 6228 && L14.tp.sets === 539 && L14.tp.cards === 14270,
  JSON.stringify(L14));
check("SUA 01/01 v335: EN 443->451 do +8 nhom dong nghia moi (8 cap bien the My/Anh Octanove: pressurisation/pressurization, pressurise/pressurize, tranquillity/tranquility, organisational/organizational, socialisation/socialization, popularisation/popularization, immortalise/immortalize, taste bud/tastebud — do bang ham dupCount that, probe_gafix_r1.js); SUA 29/12 v324: TP rawGroups 549->620 do +3890 the NIKL moi tao them nhom dong nghia (vi trung nhau); 01 nhom trung tho giam: EN 443, ZH 188, TC 261, TP 549 (SUA 25/12 v318 GA-fix: ZH 193->188 do 5 nhom dong nghia GIA tan khi v318 ZH them hau to \"(thanh nhe)\" vao vi — 对不起 \"xin lỗi (thanh nhẹ)\", 位置 \"vị trí (thanh nhẹ)\", 想不到 \"không ngờ (thanh nhẹ)\", 心里 \"trong lòng; trong tâm (thanh nhẹ)\", 剩下 \"còn lại, còn thừa (thanh nhẹ)\" — moi nhom tach thanh 2 vi khac nhau nen khong con la nhom trung; EN 443/TC 261/TP 549 khong doi; do bang ham dupCount that, doi chieu live-main 193 vs pkg 188 — probe_en.js, khop GA run 51764706449; SUA 24/12 v316: TP-B-FIX sua vi 40 the set 324 (vi cu lech 1 nac — vi cua the ke sau) lam tan 14 nhom dong nghia GIA, 0 nhom moi — hoan lai 40 vi tren ban sao du lieu -> 563 (probe_fixD_v284_revert.js); SUA 23/12 v315 F4+F5a: EN 442->443 do the moi recess tao nhom dong nghia moi; TP 375->563 do +31 bo NIKL tao nhom dong nghia moi) (SUA 20/12 v308 Dot B vong 2: TP 377->375 do G1 sua 3 vi SAI SU THAT (Incheon 'dao Jeju'->'Incheon', 잊다 'thang (don vi dem)'->'quen'): 2 nhom dong nghia GIA mat — chung minh bang hoan lai 3 vi tren ban sao -> 377; SUA 20/12 v308 Dot B G2-TC: TC 269->261 do xoa 343 the trung; SUA 20/12 V-BB-3: 376->377 do nhom moi vi 'đi làm' {출근하다, 일하다}; SUA 19/12 v308: EN 161->442, TC 229->269, TP 160->376 do Dot A them the moi tao nhom dong nghia moi; ZH giu 193; SUA 08/12 v287 F-D B16: TP 158->160 do +2 nhom dong nghia that (종종~가끔 'thỉnh thoảng', 색깔~색상 'màu sắc'); SUA 05/12 v284: 163 sau X +3 nhom tu 11 the so thu tu TP v284-25: thu nhat/hai/ba = 첫째/첫 번째...; SUA 07/12 v286: rawGroups do lai runtime nhap sau L14 4b — EN 191->161, ZH 188->193, TC 268->229, TP 166->164; SUA 08/12 v287: TP 164->158 do L14 drop 6 the TP (6 nhom A tan bien)) ",
  L14.en.rawGroups === 451 && L14.zh.rawGroups === 243 && L14.tc.rawGroups === 261 && L14.tp.rawGroups === 620, /* SUA 25/12 v318 GA-fix: ZH 193->188 (5 nhom GIA tan do hau to "(thanh nhe)" o vi, xem ten check); SUA 15/12 v303 L-08: EN 161->162 do nhom moi vi "bạn" {friend, you} — bo chao hoi them tu "you" (vi "bạn"), ghep voi "friend" (vi "bạn", bo 26) thanh nhom dong nghia moi */
  JSON.stringify({ en: L14.en.rawGroups, zh: L14.zh.rawGroups, tc: L14.tc.rawGroups, tp: L14.tp.rawGroups }));
check("01 TC 'a contract' -> 'một hợp đồng', dang tran 'contract' giu 'hợp đồng'",
  findCards(w.TC_VOCAB, (c) => c.w, "a contract").length >= 1 &&
  findCards(w.TC_VOCAB, (c) => c.w, "a contract").every((c) => c.vi === "một hợp đồng") &&
  findCards(w.TC_VOCAB, (c) => c.w, "contract").some((c) => c.vi === "hợp đồng"));
check("01 TC+EN 'a carbon footprint' -> 'một dấu chân carbon' ca 2 kho",
  findCards(w.TC_VOCAB, (c) => c.w, "a carbon footprint").every((c) => c.vi === "một dấu chân carbon") &&
  findCards(C.vocab, (c) => c.w, "a carbon footprint").every((c) => c.vi === "một dấu chân carbon"));
check("01 EN so nhieu: 'herbs' -> 'các rau thơm', 'fossil fuels' -> 'các nhiên liệu hóa thạch'",
  findCards(C.vocab, (c) => c.w, "herbs").every((c) => c.vi === "các rau thơm") &&
  findCards(C.vocab, (c) => c.w, "fossil fuels").every((c) => c.vi === "các nhiên liệu hóa thạch"));
check("01 EN ngoai le viet lai: 'a flood' -> 'một trận lũ lụt', 'a bilingual education' -> 'một nền giáo dục song ngữ'",
  findCards(C.vocab, (c) => c.w, "a flood").every((c) => c.vi === "một trận lũ lụt") &&
  findCards(C.vocab, (c) => c.w, "a bilingual education").every((c) => c.vi === "một nền giáo dục song ngữ"));
check("01 KHONG sua sai: khong co 'sự thông tin', khong 'một đạo đức nghiên cứu', khong 'một mua số lượng lớn', khong 'các phòng ngừa thua lỗ' (SUA 07/12 v286: the EN dung la 'research ethics' (khong 'a') o bo 'Giáo dục đại học và nghiên cứu', vi 'đạo đức nghiên cứu'; the 'a research ethics' khong ton tai — l14 drop dup-w set 196)",
  !findCards(C.vocab, (c) => c.w, "information").some((c) => c.vi === "sự thông tin") &&
  !findCards(C.vocab, (c) => c.w, "a research ethics").some((c) => c.vi === "một đạo đức nghiên cứu") &&
  findCards(C.vocab, (c) => c.w, "research ethics").some((c) => c.vi === "đạo đức nghiên cứu") &&
  !findCards(w.TC_VOCAB, (c) => c.w, "a bulk purchase").some((c) => c.vi === "một mua số lượng lớn") &&
  !findCards(w.TC_VOCAB, (c) => c.w, "to hedge against losses").some((c) => c.vi === "các phòng ngừa thua lỗ"));
check("01 TP dong am 'ga': 역 -> 'ga (nhà ga)', 가스 -> 'ga (khí gas)'",
  findCards(w.TP_VOCAB, (c) => c.w, "역").every((c) => c.vi === "ga (nhà ga)") &&
  findCards(w.TP_VOCAB, (c) => c.w, "가스").every((c) => c.vi === "ga (khí gas)"));
check("01 TP -하다: 출근 -> 'sự đi làm', 출근하다 giu 'đi làm'",
  findCards(w.TP_VOCAB, (c) => c.w, "출근").every((c) => c.vi === "sự đi làm") &&
  findCards(w.TP_VOCAB, (c) => c.w, "출근하다").every((c) => c.vi === "đi làm"));
check("01 ZH 468 hop nhat: 仓库 -> 'nhà kho; kho hàng' moi the cung pinyin",
  findCards(C.zhVocab, (c) => c.han, "仓库").length >= 2 &&
  findCards(C.zhVocab, (c) => c.han, "仓库").every((c) => c.vi === "nhà kho; kho hàng"));
check("01 ZH hop nhat giu du nghia: 一会儿 du 4 nghia, 储存 du 3 phan, khong mat 'một lát'",
  findCards(C.zhVocab, (c) => c.han, "一会儿").every((c) => c.vi === "một lát; một lúc; một lát nữa; chốc nữa") &&
  findCards(C.zhVocab, (c) => c.han, "储存").every((c) => c.vi === "lưu trữ, cất giữ; bảo quản"));
check("01 ZH_STARTER dong bo: 姓 -> 'họ; họ (tên họ)' ca o bo khoi dong",
  findCards(C.zhVocab, (c) => c.han, "姓").every((c) => c.vi === "họ; họ (tên họ)") &&
  (w.ZH_STARTER && w.ZH_STARTER.cards || []).filter((c) => c.han === "姓").every((c) => c.vi === "họ; họ (tên họ)"));
check("SUA 29/12 v324: TP rawGroups 549->620 (xem check 01); 01 dong nghia that van giu (ZH/TP con nhom trung, khong xoa bua) (SUA 25/12 v318 GA-fix: ZH 193->188, 5 nhom GIA tan do hau to \"(thanh nhe)\" o vi — xem check 01; SUA 24/12 v316: TP 563->549 do TP-B-FIX sua vi 40 the set 324, tan 14 nhom GIA, 0 nhom moi; SUA 19/12 v308: TP rawGroups 160 -> 376 do Đợt A them nhom dong nghia; SUA 20/12 V-BB-3: 376->377 do nhom moi vi 'đi làm' {출근하다, 일하다}; SUA 07/12 v286: ZH 188->193, TP 166->164 theo runtime nhap sau L14 4b; SUA 08/12 v287 F-D B16: TP 158->160 do +2 nhom dong nghia that; SUA 08/12 v287: TP 164->158 do L14 drop 6 the TP)",
  L14.zh.rawGroups === 243 && L14.zh.rawGroups > 0 && L14.tp.rawGroups === 620 && L14.tp.rawGroups > 0); // SUA 20/12 v308 Dot B vong 2: TP 377->375 (2 nhom GIA do vi sai, xem check 01); SUA 05/12 v284: TP 163->166 do the so thu tu moi
// guard game that: 3000 vong/track, 0 mo ho
{
  const poolOf = {
    en: () => { const m = {}; C.vocab.forEach((s) => (s.cards || []).forEach((c) => { m[String(c.w || "").toLowerCase()] = c.vi; })); return m; },
    zh: () => { const m = {}; C.zhVocab.forEach((s) => (s.cards || []).forEach((c) => { m[String(c.han || c.w || "").toLowerCase()] = c.vi; })); return m; },
    tc: () => { const m = {}; w.TC_VOCAB.forEach((s) => (s.cards || []).forEach((c) => { m[String(c.w || "").toLowerCase()] = c.vi; })); return m; },
    tp: () => { const m = {}; w.TP_VOCAB.forEach((s) => (s.cards || []).forEach((c) => { m[String(c.w || "").toLowerCase()] = c.vi; })); return m; },
  };
  for (const tr of ["en", "zh", "tc", "tp"]) {
    let amb = -1, rounds = -1, err = null;
    try {
      w.state.track = tr;
      const rs = w.G71.buildRounds(3000, 3);
      rounds = rs.length;
      const viOf = poolOf[tr]();
      amb = 0;
      for (const r of rs) {
        const ansVi = g71normVi(r.vi);
        if ((r.options || []).some((o) => String(o).toLowerCase() !== String(r.correct).toLowerCase() && g71normVi(viOf[String(o).toLowerCase()]) === ansVi)) amb++;
      }
    } catch (e) { err = String(e && e.message || e).slice(0, 200); }
    check("01 guard game " + tr + ": 3000 vong, 0 mo ho",
      err === null && rounds === 3000 && amb === 0, "rounds=" + rounds + " amb=" + amb + " err=" + err);
  }
}

console.log("\n== v284 cross-fix pins: " + pass + " PASS / " + fail + " FAIL ==");
process.exit(fail ? 1 : 0);
