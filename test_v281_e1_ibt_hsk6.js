// v281 (04/12/2026): pin §6.5 E1 + §6.13 IBT/HSK6 + 6 the TC 14-19 — chi do, khong sua noi dung.
// E1: PBT dem CA khoang trang (chuẩn TOPIK, 띄어쓰기 포함): 12 cho "không tính khoảng trắng" -> 0;
//   dang 53: 3 bai mau 273 chu (khung 200-300); dang 54 + luyen Viet: 7 luan viet lai ve khung 600-700
//   (54: 647/637/624/646; 68: 639; 70: 649/655), van viet -다, note ghi dung so moi.
//   SUA 05/12 (sua 26 loi van -다): 651/638/625/646->647/637/624/646; 641->639; 653/656->649/655.
//   SUA 04/12 v281 (dinh chinh brief): do duoc 7 bai vuot khung, khong phai 5 (brief sot 2 bai o [70]
//   792/801; khong co bai nao 907 chu theo cach dem model.length).
// IBT: giu nguong phan cap NIIED trong code (IBT I 121/236; IBT II 191/291/361/431) — chi doi NHAN HIEN THI
//   thanh moc dat duoc gan nhat: IBT I cap 1: 123-231, cap 2: 238-400; IBT II cap toi thieu 3 tu 193,
//   4 tu 293, 5 tu 366, cap 6 can them diem Viet (toi da Nghe+Doc 400 < 431).
// HSK6: SUA 06/12 v285 S1 — CTI bo nguong do HSK5/6 tu 02/2013: khong con nhan "Đỗ"
// tuyet doi o HSK6/HSK5; HSK6 luon "Chưa kết luận được đỗ/trượt" (tom tat 缩写 tu cham,
// chua cong diem) + ghi chu 02/2013; HSK5 chi moc tham khao 180/300.
// TC: +6 the so thu tu 14-19 APPEND cuoi bo 380 (11->17 the; TC 381 bo/5.696->5.702 the).
// cache sw.js = ielts-cache-v333 (v280 con 0 lan).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v281_e1_ibt_hsk6.js
// tai ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT; /* CONTENT la const: giu lai qua __C */");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const C = w.__C;
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const TC = get("TC_VOCAB");
const TPW = get("TP_WRITE");
const cnt = a => a.reduce((n, s) => n + s.cards.length, 0);
const PH = "đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함";
const noteNum = (note) => { const m = (note || "").match(/(\d+)\s*chữ/); return m ? +m[1] : null; };

// ---------- 1. Quy uoc dem: 0 cho "khong tinh khoang trang" ----------
check("E1: 'không tính khoảng trắng' = 0 trong content-new.js", (cnSrc.match(/không tính khoảng trắng/g) || []).length === 0);
check("E1: 'không tính khoảng trắng' = 0 trong index.html", (htmlSrc.match(/không tính khoảng trắng/g) || []).length === 0);
check("E1: checklist 53 dung quy uoc moi", (TPW[53].checklist || []).some(c => c.includes("Đủ 200–300 chữ") && c.includes(PH)));
check("E1: checklist 54 dung quy uoc moi", (TPW[54].checklist || []).some(c => c.includes("Độ dài 600–700 chữ") && c.includes(PH)));

// ---------- 2. Dang 53: bai mau trong khung 200-300, note dung so ----------
// SUA 23/12 v315 F5a: do that tung prompt [273,273,229,279,298,299] — [2] 273->229 do bo cau suy doan (53-3), [5] 270->299 do them cau lam ro mau so (53-6); [3]=279/[4]=298 la so that tu baseline (pin cu 273 cho ca 6 la SAI tu baseline, do lai tu backup 0cb451d0 — file nay khong co trong bo 118 cuoi W1-INT nen chua ai phat hien).
const WANT53 = [273, 273, 294, 279, 298, 299]; /* SUA 23/12 v315 INT: bai 3 229->294 do them 2 cau mo ta so lieu (F5a rut cau suy doan xuong 229/172 chu, duoi san 200 khong tinh khoang trang) */
TPW[53].prompts.forEach((p, i) => {
  check("53[" + i + "] " + p.topic + ": " + WANT53[i] + " chu, trong khung 200-300",
    p.model.length === WANT53[i] && p.model.length >= 200 && p.model.length <= 300, "got " + p.model.length);
  check("53[" + i + "] note ghi dung " + WANT53[i] + " chu + quy uoc moi",
    noteNum(p.note) === WANT53[i] && (p.note || "").includes(PH), p.note);
});

// ---------- 3. 7 luan 54: trong khung 600-700, van -다, note dung so ----------
const essays = [
  [54, 0, 647], [54, 1, 637], [54, 2, 624], [54, 3, 646],
  [68, 1, 639], [70, 0, 649], [70, 1, 655],
];
essays.forEach(([task, idx, want]) => {
  const p = TPW[task].prompts[idx];
  check("luan task " + task + "[" + idx + "] " + p.topic + ": " + want + " chu, trong khung 600-700",
    p.model.length === want && p.model.length >= 600 && p.model.length <= 700, "got " + p.model.length);
  check("luan task " + task + "[" + idx + "] note ghi dung " + want + " chu + quy uoc moi",
    noteNum(p.note) === want && (p.note || "").includes(PH), p.note);
  // SUA 05/12: check -다 cu qua hep (chi soi 습니다/입니다/합니다/됩니다) nen PASS gia — nay soi CAU KET bang 니다 (bai hoc verifier §0.1).
  // Dem moi "니다." trong bai: tat ca phai la "아니다." (dang -다 binh thuong). Khong split(". ") vi split an mat dau "." cuoi cau.
  check("luan task " + task + "[" + idx + "] van viet -다 (co '생각한다', khong cau nao ket bang 니다 tru 아니다)",
    p.model.includes("생각한다") && (p.model.match(/니다\./g) || []).length === (p.model.match(/아니다\./g) || []).length);
  check("luan task " + task + "[" + idx + "] khong co ky tu U+FFFD", !p.model.includes("�"));
});
// ---------- 3b. Pin moi SUA 05/12 (sua 26 loi van -다, verifier §1.4) ----------
// (i) moi cau trong 7 bai KHONG ket bang 니다 — tru 아니다 la dang -다 binh thuong
//     (soi CAU KET, khong soi chuoi con: -ㅂ니다 hien dang 넓어집니다/생깁니다/떨어집니다...);
// (ii) cam cac dang tinh tu sai 중요한다/편리한다/필요한다/흔한다 (khong ton tai trong tieng Han);
// (iii) khong con cau ket bang nguyen the 죽이다./남다.
// KHONG cam cac dang dung: -야 하다 (써야 한다/이어야 한다/누려야 한다/져야 한다),
// -게 하다 (하게 한다/지치게 한다), -이다 (이기도 한다).
const badAdj = /(중요|편리|필요|흔)한다/;
essays.forEach(([task, idx]) => {
  const p = TPW[task].prompts[idx];
  check("luan task " + task + "[" + idx + "] khong cau nao ket bang 니다 (tru 아니다)",
    (p.model.match(/니다\./g) || []).length === (p.model.match(/아니다\./g) || []).length,
    (p.model.match(/[^.]*니다\./g) || []).filter(function (s) { return !/아니다\.$/.test(s); }).join(" | "));
  check("luan task " + task + "[" + idx + "] cam dang tinh tu sai 중요한다/편리한다/필요한다/흔한다",
    !badAdj.test(p.model));
  check("luan task " + task + "[" + idx + "] khong cau nao ket bang 죽이다./남다.",
    !/(죽이다|남다)\./.test(p.model));
});
check("54[3] note ghi dung 3 luan diem theo dan y (khong phai 4)",
  (TPW[54].prompts[3].note || "").includes("3 luận điểm"));

// ---------- 4. Bai mau luyen Viet: so chu trong note khop do dem ca khoang trang ----------
const approx = [
  [62, 0, 139, 140], [62, 1, 132, 130],
  [64, 0, 296, 300], [64, 1, 288, 290], [64, 2, 291, 290],
  [66, 0, 283, 280], [66, 1, 278, 280], [68, 0, 269, 270],
];
approx.forEach(([task, idx, len, num]) => {
  const p = TPW[task].prompts[idx];
  check("luyen Viet task " + task + "[" + idx + "] " + p.topic + ": " + len + " chu, note khoang " + num,
    p.model.length === len && noteNum(p.note) === num && Math.abs(len - num) <= 5 && (p.note || "").includes(PH),
    "got len=" + p.model.length + " note=" + p.note);
});
[[64, 3, 272], [64, 4, 236], [64, 5, 227]].forEach(([task, idx, len]) => {
  const p = TPW[task].prompts[idx];
  check("luyen Viet task " + task + "[" + idx + "] " + p.topic + ": note ghi dung " + len + " chu",
    p.model.length === len && noteNum(p.note) === len && (p.note || "").includes(PH),
    "got len=" + p.model.length + " note=" + p.note);
});

// ---------- 5. IBT I: moc hien thi dat duoc, nguong phan cap khong doi ----------
const f1 = get("tpEstIBT1"), f2 = get("tpEstIBT2"), lm = get("tpLevelMinIBT");
const set1 = new Set(), set2 = new Set();
for (let lc = 0; lc <= 26; lc++) for (let rc = 0; rc <= 26; rc++) set1.add(f1(lc, rc).total);
for (let lc = 0; lc <= 30; lc++) for (let rc = 0; rc <= 30; rc++) set2.add(f2(lc, rc).total);
const combo1 = (t) => { for (let a = 0; a <= 26; a++) for (let b = 0; b <= 26; b++) if (f1(a, b).total === t) return "lc=" + a + ",rc=" + b; return "none"; };
const combo2 = (t) => { for (let a = 0; a <= 30; a++) for (let b = 0; b <= 30; b++) if (f2(a, b).total === t) return "lc=" + a + ",rc=" + b; return "none"; };
check("IBT I: 121/235/236 khong bao gio dat (nhu bao cao)", !set1.has(121) && !set1.has(235) && !set1.has(236));
check("IBT I: tong 123 dat duoc -> cap 1 (" + combo1(123) + ")", set1.has(123) && f1(0, 16).total === 123 && f1(0, 16).level === "TOPIK I cấp 1");
check("IBT I: tong 231 dat duoc -> cap 1 (" + combo1(231) + ")", set1.has(231) && f1(4, 26).total === 231 && f1(4, 26).level === "TOPIK I cấp 1");
check("IBT I: tong 238 dat duoc -> cap 2 (" + combo1(238) + ")", set1.has(238) && f1(5, 26).total === 238 && f1(5, 26).level === "TOPIK I cấp 2");
check("IBT I: code giu nguong phan cap NIIED 121/236", f1.toString().includes("236") && f1.toString().includes("121"));
check("IBT I: nhan hien thi 'cấp 1: 123–231, cấp 2: 238–400' + nguong chinh thuc", htmlSrc.includes("cấp 1: 123–231, cấp 2: 238–400") && htmlSrc.includes("ngưỡng chính thức NIIED: cấp 1 ≥121, cấp 2 ≥236"));
check("IBT I: khong con nhan cu '121–235'/'236–400'", !htmlSrc.includes("121–235") && !htmlSrc.includes("236–400"));
check("IBT I: ket qua ghi moc dat duoc 123/238", htmlSrc.includes("123 (cấp 1) và 238 (cấp 2)"));
check("IBT II: 191/291/361/431 khong bao gio dat tren /400", ![191, 291, 361, 431].some(t => set2.has(t)));
check("IBT II: tong 193 dat duoc -> toi thieu cap 3 (" + combo2(193) + ")", set2.has(193) && /cấp 3/.test(f2(0, 29).levelMin));
check("IBT II: tong 293 dat duoc -> toi thieu cap 4 (" + combo2(293) + ")", set2.has(293) && /cấp 4/.test(f2(14, 30).levelMin));
check("IBT II: tong 366 dat duoc -> toi thieu cap 5 (" + combo2(366) + ")", set2.has(366) && /cấp 5/.test(f2(26, 29).levelMin));
check("IBT II: code giu nguong /600 (191/291/361/431)", [191, 291, 361, 431].every(t => lm.toString().includes(String(t))));
check("IBT II: nhan hien thi 'cấp tối thiểu 3 từ 193, cấp 4 từ 293, cấp 5 từ 366'", htmlSrc.includes("cấp tối thiểu 3 từ 193, cấp 4 từ 293, cấp 5 từ 366"));
check("IBT II: nhan ghi ro cap 6 can them diem Viet (400 < 431)", htmlSrc.includes("cấp 6 không đạt được chỉ từ Nghe+Đọc (tối đa 400 < 431)") || htmlSrc.includes("cấp 6 cần thêm điểm Viết"));

// ---------- 6. HSK6: khong con nhan "Do" tuyet doi (SUA 06/12 v285 S1) ----------
const zs = get("zhMockScaled"), zsh = get("zhMockScaledHTML");
const h6 = zs(6, { n: 35, c: 35 }, { n: 50, c: 50 }, { n: 0, c: 0 });
check("HSK6 perfect: total 200/max 200/pass null (SUA 07/12 v286: pass 180->null — CTI bai bo nguong do co dinh cho HSK 5-6, giu passNote 'Chưa kết luận được đỗ/trượt')", h6.total === 200 && h6.max === 200 && h6.pass === null, JSON.stringify(h6));
check("HSK6 perfect: passNote 'Chưa kết luận được đỗ/trượt...' + ghi chu 02/2013 (v285 S1)", h6.passNote.indexOf("Chưa kết luận được đỗ/trượt") === 0 && h6.passNote.indexOf("02/2013") > 0, h6.passNote);
check("HSK6 181/200 -> van chua ket luan (khong nhan do)", zs(6, { n: 35, c: 32 }, { n: 50, c: 45 }, { n: 0, c: 0 }).passNote.indexOf("Chưa kết luận được đỗ/trượt") === 0);
check("HSK6 180/200 -> van chua ket luan (khong nhan do)", zs(6, { n: 50, c: 45 }, { n: 50, c: 45 }, { n: 0, c: 0 }).total === 180 && zs(6, { n: 50, c: 45 }, { n: 50, c: 45 }, { n: 0, c: 0 }).passNote.indexOf("Chưa kết luận được đỗ/trượt") === 0);
check("HSK6 179/200 -> chua ket luan (khong nhan do sai)", zs(6, { n: 35, c: 31 }, { n: 50, c: 45 }, { n: 0, c: 0 }).passNote.indexOf("Chưa kết luận được đỗ/trượt") === 0);
check("HSK6 HTML: 'Tổng trắc nghiệm 200/200' + khong con 'Đỗ (Nghe+Đọc'", zsh(6, { n: 35, c: 35 }, { n: 50, c: 50 }, { n: 0, c: 0 }).includes("Tổng trắc nghiệm 200/200") && !zsh(6, { n: 35, c: 35 }, { n: 50, c: 50 }, { n: 0, c: 0 }).includes("Đỗ (Nghe+Đọc"));
check("HSK6: khong con 'Đỗ (≥180/300)' cho HSK6", !zsh(6, { n: 35, c: 35 }, { n: 50, c: 50 }, { n: 0, c: 0 }).includes("Đỗ (≥180/300)"));
check("HSK1/2 khong doi: 'Đỗ (≥120/200)'", zs(1, { n: 20, c: 20 }, { n: 20, c: 20 }, { n: 0, c: 0 }).passNote === "Đỗ (≥120/200)" && zs(2, { n: 20, c: 20 }, { n: 20, c: 20 }, { n: 0, c: 0 }).passNote === "Đỗ (≥120/200)");
check("HSK3/4 khong doi: 'Đỗ (≥180/300)'", [3, 4].every(h => zs(h, { n: 20, c: 20 }, { n: 20, c: 20 }, { n: 10, c: 10 }).passNote === "Đỗ (≥180/300)"));
check("HSK5 khong doi nhan do: chi moc tham khao 180/300 (v285 S1)", zs(5, { n: 20, c: 20 }, { n: 20, c: 20 }, { n: 10, c: 10 }).passNote.indexOf("Đạt mốc tham khảo 180/300") === 0 && zs(5, { n: 20, c: 20 }, { n: 20, c: 20 }, { n: 10, c: 10 }).pass === null);

// ---------- 7. TC: +6 the 14-19 ----------
check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; TC: 469 bo / 6.228 the (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B G2-TC: 6497->6154 do xoa 343 the trung; SUA 19/12 v308: 381/5.473->469/6.497 do Đợt A +88 bộ/+1.024 thẻ TC A1; SUA 05/12 v284: 5.702->5.706 do bo 380 +4 the); SUA 06/12 v285: 5706->5708 do +2 the v285: stack dong tu + dozen headword; SUA 07/12 v286: 5708->5473 theo runtime nhap", TC.length === 469 && cnt(TC) === 6228, "got " + TC.length + "/" + cnt(TC));
const last = TC[380]; // SUA 19/12 v308: bo 380 la TC[380] co dinh (khong phai bo cuoi nua — TC nay 469 bo, bo cuoi la bo A1 moi); kiem tra bang probe /tmp/probe_tc281.js: TC[380] van 22 the, du 6 tu 14-19
check("TC bo 380: 22 the, dung topic (SUA 05/12 v284: 17->21 do +4 the zero/twice/pair/single); SUA 06/12 v285: bo 380 21->22 do +1 the dozen headword v285-022", last.topic === "Số đếm TOEIC — Số thứ tự 11+ và cách nói số hay gặp" && last.cards.length === 22, last.cards.length);
["fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth"].forEach(word => {
  const c = last.cards.find(x => x.w === word);
  check("TC bo 380 co the: " + word, !!c);
  check("TC the " + word + ": du 8 truong + col chua w",
    !!c && ["w", "ipa", "vi", "col", "ex", "exv", "use", "err"].every(k => c[k] !== undefined && c[k] !== "")
    && c.col.toLowerCase().includes(word));
});
const tcSeen = {}; let tcDup = [];
TC.forEach(s => s.cards.forEach(c => { const k = c.w.toLowerCase(); if (tcSeen[k]) tcDup.push(k); else tcSeen[k] = 1; }));
check("TC: 1 headword trung (stack); SUA 06/12 v285: trung 1 co chu y: stack danh/dong (v285-008)", tcDup.length === 1 && tcDup[0] === "stack", "dup: " + tcDup.join(","));

// ---------- 8. sw.js ----------
check("sw.js: ielts-cache-v333 dung 1 lan; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (swSrc.match(/ielts-cache-v359/g) || []).length === 1);
check("sw.js: khong con ielts-cache-v304", (swSrc.match(/ielts-cache-v304/g) || []).length === 0);

console.log("TOTAL:", total, "FAIL:", fails);
process.exit(fails ? 1 : 0);
