/* test_p0_rule_sweep.js — P0-3: kiểm mức QUY TẮC (pattern sweep) sau mỗi lần đổi nội dung.
   Bài học: 59 lỗi ㅎ (NG-3) — một luật sai trong bộ sinh/khuôn sinh hàng trăm thẻ sai;
   đọc từng mục không bắt được lỗi mức luật. Sweep này quét TOÀN BỘ kho theo quy tắc,
   trên dữ liệu RUNTIME qua jsdom (không quét text thô — TP vocab có 2 dạng nhúng,
   regex text thô bỏ sót; IIFE use/err merge vào thẻ lúc nạp nên runtime thấy đủ).
   Thêm quét text thô làm backstop cho dữ liệu chết ngoài runtime (xem SW-RAW).
   SP-2 (NG-4): mỗi sweep ghi rõ ĐIỀU KHOẢN CHUẨN nó thực thi ngay trong file này;
   check SW-SP2 assert mọi sweep đều có dẫn chiếu điều khoản (một agent thứ hai phải
   xác minh dẫn chiếu từ văn bản chuẩn, không từ tóm tắt của tác giả dữ liệu).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_p0_rule_sweep.js
   Fixture: P0_SWEEP_FIXTURE=corrected — chạy cùng các vị từ (predicate) trên dữ liệu
   ĐÃ SỬA ĐÚNG (lấy từ cột "Đúng" của báo cáo soát) để chứng minh sweep PASS khi sửa đúng,
   không phải FAIL mãi mãi.
   TRẠNG THÁI DỰ KIẾN trên cây v307 (chưa sửa Đợt B): H1/H2/H5/Q1/L1/L2 FAIL (lỗi thật);
   H4 PASS sau đính chính SP-2 19/12 (FAIL trước đó là oan: bài dạy đúng bị flag);
   I2/S1/S3 PASS (chốt chặn hồi quy). Các FAIL này là EXPECTED cho tới khi Đợt B sửa xong. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : String(extra).slice(0, 600)); } else { console.log("PASS:", name); } }

/* ---------- SP-2: bảng sweep + điều khoản chuẩn (mỗi sweep phải có clause) ---------- */
const SWEEPS = [
  { id: "H1", name: "RR -하다: không giữ ㅎ sau phụ âm tắc", clause: "NIKL 표준 발음법 제12항 1 + [붙임 1] + 제12항 4: 받침 ㅎ + ㄱ/ㄷ/ㅈ → ㅋ/ㅌ/ㅊ (좋다 [조타]); 받침 ㄱ/ㄷ/ㅂ/ㅈ + ㅎ → ㅋ/ㅌ/ㅍ/ㅊ (따뜻하다 [따뜨타다], 먹히다 [머키다]); ㅎ trước nguyên âm thì rụng (좋아요 [조아요]). RR động từ/tính từ ghi theo phát âm, không giữ h. (Quy tắc danh từ giữ h là chính tả RR — xem H4, không phải luật phát âm.)" },
  { id: "H2", name: "Prose 'X đọc Y': RR dạy trong câu chữ phải theo cùng luật", clause: "NIKL 표준 발음법 제12항 (như H1) — áp cho mọi chỗ dạy cách đọc, kể cả trường use/err." },
  { id: "H3", name: "RR TP không chứa 'th'/'ts'", clause: "국어의 로마자 표기법 (문체부 고시 제2000-8호, sửa đổi 제2014-42호): ㅌ=t, ㅊ=ch, ㅆ=ss, ㅈ=j; RR không có tổ hợp 'th'/'ts'." },
  { id: "H4", name: "축하: RR danh từ giữ ㅎ → chukha ở mọi trường rr", clause: "HAI LUẬT RIÊNG BIỆT, không lẫn: (a) CHÍNH TẢ RR — 국어의 로마자 표기법: 체언 (danh từ/đại từ/số từ) giữ 'h' sau ㄱ/ㄷ/ㅂ (축하 chukha, 입학 iphak, 역할 yeokhal, 맏형 mathyeong) — áp cho MỌI trường rr, kể cả ví dụ bài dạy biến âm (quy ước TP_SANDHI: rr = RR của mặt chữ, vd 학교 hakgyo dù đọc [학꾜]); (b) PHÁT ÂM — NIKL 표준 발음법 제12항 [붙임 1]: danh từ vẫn biến âm như thường (축하 [추카], 입학 [이팍]) — KHÔNG có ngoại lệ danh từ trong phát âm; 'chuka' chỉ đúng làm RR của dạng đọc [추카], vd trong phương án quiz '추카 (chuka)', không bao giờ làm rr của từ 축하." },
  { id: "H5", name: "15 dạng sai mức câu (hồi quy theo bảng audit §4.1.3)", clause: "NIKL 표준 발음법 제12항 [붙임 1] (ㄱ/ㄷ/ㅂ/ㅈ + ㅎ → ㅋ/ㅌ/ㅍ/ㅊ), 제12항 2 (ㅎ+ㅅ → ㅆ: 좋습니다 [조씀니다]), 제12항 [붙임 2] (ㅅ/ㅈ/ㅊ/ㅌ đọc thành ㄷ rồi + ㅎ → ㅌ: 첫해 [처태], mẫu 낮 한때 [나탄때])." },
  { id: "I1", name: "IPA dùng ɹ, không dùng r thường", clause: "Chuẩn IPA quốc tế + quyết Linh 13/12/2026 (phiên âm nào chuẩn quốc tế thì lấy như thế): phụ âm /r/ tiếng Anh là ɹ." },
  { id: "I2", name: "IPA TC không dùng ký hiệu Anh /ɒ|əʊ/; module đủ 43 âm", clause: "Quyết Linh 13:28 19/12: giọng chuẩn mục tiêu là Mỹ (American); /ɒ/ (AmE /ɑ/) và /əʊ/ (AmE /oʊ/) là ký hiệu Anh. /ɪə|eə|ʊə/ KHÔNG flag (dãy hợp lệ qua ranh giới âm tiết trong AmE: client/dial/loyal/violation). PH_WORDS_TC = 19 nguyên âm + 24 phụ âm = 43, khớp nhãn '43 âm'." },
  { id: "S1", name: "Tên nét ZH thuộc tập tên chuẩn GF", clause: "GF 0023-2020 《现代汉语通用字笔顺规范》 (8.105 chữ, hiệu lực 2021-03-01; bổ sung GF 3002-1999/《现代汉语通用字表》1988): tên nét theo văn bản chuẩn quốc gia. (GF 0025-2021 là tiêu chuẩn trình độ HSK 3.0 — KHÔNG phải chuẩn nét chữ, đã gỡ.)" },
  { id: "S2", name: "Họ 长: nét thứ 3/6/7 là 竖提, không phải 斜钩", clause: "GF 0023-2020 + 4 nguồn độc lập (hyddcp/zitie/yys.ac.cn/jindyey): 长 = 撇、横、竖提、捺; 怅/胀/账 cùng họ." },
  { id: "S3", name: "车 dùng 撇折 (GF 2001-2001 §7 5.7)", clause: "GF 2001-2001 《汉字部首表》§7 5.7 (撇折横：公、离、云、红、乡、亥；车、东)：车 = 横、撇折、横、竖. (SUA 25/12 v318 GA-fix: bai pho thong '国家规定的汉字笔顺规则' ghi 竖折 mau thuan voi van ban chuan GF 2001 — khong dung lam can cu sua nguoc.)" },
  { id: "Q1", name: "Item dạng đề thi TP đủ 4 lựa chọn", clause: "NIIED TOPIK official guide (topik.go.kr): trắc nghiệm Nghe/Đọc TOPIK I/II đều 4 lựa chọn (①–④); chỉ phần Viết TOPIK II là tự luận. AUDIT_TOPIK S2 (19/12): quiz ngữ pháp 1.866 câu 3 lựa chọn + quiz biến âm 14 câu 2 lựa chọn là thiết kế riêng đã ghi (v286), không thuộc chuẩn đề thi — Q1 chỉ áp item dạng đề thi (Nghe/Đọc/Kiểm tra/mock)." },
  { id: "L1", name: "Script Nghe Part 2 TOEIC không đọc đáp án", clause: "ETS TOEIC Listening Part 2: nghe 1 câu hỏi + 3 câu trả lời nói, chọn 1; script dạy không được chứa sẵn đáp án đúng." },
  { id: "L2", name: "Part 1 TOEIC: đủ 4 mô tả nói bằng tiếng Anh", clause: "ETS TOEIC Listening Part 1: 1 ảnh + 4 câu nói tiếng Anh, chọn 1 câu đúng; không hỏi/lựa chọn bằng tiếng Việt." },
  { id: "RAW", name: "Backstop text thô: không có bản sao chết của lỗi ㅎ", clause: "NG-3/NG-7: mọi chuỗi sai trong file phải xuất hiện trong runtime (đã merge); chuỗi sai chỉ có trong file mà runtime không thấy = dữ liệu chết." },
];
check("SP-2: mọi sweep đều có dẫn chiếu điều khoản chuẩn", SWEEPS.every(s => typeof s.clause === "string" && s.clause.length > 40 && /NIKL|IPA|GF|ETS|NIIED|로마자|[Qq]uyết Linh|Bài |NG-/.test(s.clause)), "thiếu clause: " + SWEEPS.filter(s => !s.clause || s.clause.length <= 40 || !/NIKL|IPA|GF|ETS|NIIED|로마자|[Qq]uyết Linh|Bài |NG-/.test(s.clause)).map(s => s.id).join(","));

/* ---------- Vị từ (predicate) thuần — dùng chung cho runtime + fixture ---------- */
function verbRRBad(korean, rr) { return typeof korean === "string" && /하다$/.test(korean) && typeof rr === "string" && /(kh|ph|th)/.test(rr); }
function hadaRRHasBad(rr) { return typeof rr === "string" && /(kh|ph|th)ada\b/.test(rr); }
/* H4 — hai luật riêng (SP-2, đính chính 26/12): (a) CHÍNH TẢ RR: danh từ giữ h
   sau ㄱ/ㄷ/ㅂ → 축하 chukha — áp cho MỌI trường rr, kể cả ví dụ bài dạy biến âm
   (quy ước TP_SANDHI: rr = RR của mặt chữ, như 학교 hakgyo dù đọc [학꾜]);
   (b) PHÁT ÂM: danh từ vẫn biến âm theo 제12항 [붙임 1] → [추카] — 'chuka'
   chỉ đúng làm RR của dạng đọc (vd phương án quiz '추카 (chuka)'), không
   bao giờ làm rr của từ 축하. Vị từ không miễn trừ path .examples nữa. */
function h4RRBad(path, ko, rr) {
  if (ko !== "축하" || rr !== "chuka") return false;
  return true;
}
function rrHasTH(rr) { return typeof rr === "string" && /th/.test(rr); }
function ipaHasPlainR(ipa) { return typeof ipa === "string" && /r/.test(ipa); }
/* I2 — CHỈ /ɒ|əʊ/ là ký hiệu Anh không mơ hồ. /ɪə|eə|ʊə/ KHÔNG được flag: trong tiếng Mỹ
   các dãy này xuất hiện hợp lệ qua ranh giới âm tiết (client /ˈklaɪənt/, dial /ˈdaɪəl/,
   loyal /ˈlɔɪəl/, violation /vaɪəˈleɪʃn/) — đo 19/12: cả 75 hit TC_VOCAB đều là dạng này.
   Đo thật 19/12: PH_WORDS_TC 43 khóa = 19 nguyên âm + 24 phụ âm, đúng nhãn "43 âm";
   0 mục chứa /ɒ|əʊ/ trong PH_WORDS_TC + TC_VOCAB. */
function ipaHasGB(ipa) { return typeof ipa === "string" && /ɒ|əʊ/.test(ipa); }
function quizOptionsBad(n) { return n !== 4; }
function changStrokeBad(han, st) {
  if (han === "长") return !(Array.isArray(st) && st[2] === "竖提");
  if (han === "怅") return !(Array.isArray(st) && st[5] === "竖提");
  if (han === "胀" || han === "账") return !(Array.isArray(st) && st[6] === "竖提");
  return false;
}
function cheStrokeBad(han, st) { if (han !== "车") return false; return JSON.stringify(st) !== JSON.stringify(["横", "撇折", "横", "竖"]); } /* SUA 25/12 v318 GA-fix: 竖折->撇折 theo GF 2001-2001 §7 5.7 */
/* P2 leak: why trích span đáp án mà span đó nằm trong phần script KHÔNG phải câu hỏi. */
function p2Leaks(script, why) {
  if (typeof script !== "string" || typeof why !== "string") return false;
  const qSent = (script.match(/[^.?!]*\?/) || [""])[0];
  const nonQ = script.replace(qSent, "");
  const spans = [];
  (why.match(/"([^"]+)"/g) || []).forEach(s => spans.push(s.replace(/"/g, "")));
  const ac = why.match(/:\s*([A-Za-z0-9][^.;]*)/);
  if (ac) spans.push(ac[1].trim());
  return spans.some(s => s.length >= 3 && nonQ.toLowerCase().includes(s.toLowerCase()));
}
const VI_RE = /[àáâãèéêìíòóôõùúýăđĩũơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/;
function p1Bad(script, descs, q) {
  const engSents = (typeof script === "string" ? script.split(/[.!?]+/).filter(s => s.trim().length > 3) : []).length;
  const descCount = Array.isArray(descs) ? descs.length : 0;
  const statements = Math.max(engSents, descCount);
  const qVi = typeof q === "string" && VI_RE.test(q);
  return statements < 4 || qVi;
}

/* ---------- Hồi quy 59: dạng sai (phải bị bắt) + dạng đúng (không được bắt oan) ---------- */
const WRONG_CARDS = ["ttatteuthada", "seuphada", "haengbokhada", "guiphada", "geomsaekhada", "dapdaphada", "seopseophada", "aeteuthada", "ppudeuthada", "gapgaphada", "aneukhada", "nungnukhada", "hoebokhada", "gyeyakhada", "sajikhada", "ijikhada", "joreophada", "yeseuphada", "bokseuphada", "hapgyeokhada", "bulhapgyeokhada", "rogeu-authada", "gudokhada", "gyehoekhada", "noryeokhada", "uljeokhada", "yeyakhada", "dochakhada", "daedaphada", "bujokhada", "yeollakhada", "yaksokhada", "butakhada", "jeoryakhada", "jeochukhada", "jeopsokhada", "jijeokhada", "banbakhada", "akhwahada", "doiphada", "jeongchakhada", "birothada", "solgithada"];
const RIGHT_CARDS = ["ttatteutada", "seupada", "haengbokada", "guipada", "geomsaekada", "dapdapada", "seopseopada", "aeteutada", "ppudeutada", "gapgapada", "aneukada", "nungnukada", "hoebokada", "gyeyakada", "sajikada", "ijikada", "joreopada", "yeseupada", "bokseupada", "hapgyeokada", "bulhapgyeokada", "rogeu-autada", "gudokada", "gyehoekada", "noryeokada", "uljeokada", "yeyakada", "dochakada", "daedapada", "bujokada", "yeollakada", "yaksokada", "butakada", "jeoryakada", "jeochukada", "jeopsokada", "jijeokada", "banbakada", "akwahada", "doipada", "jeongchakada", "birotada", "solgitada"];
const WRONG_SENT = ["yeyakhago", "kkaekkeuthaeyo", "saenggakhamnida", "yeyakhasigesseoyo", "jotseumnida", "gyeyakhagesseumnida", "cheothaee", "saenggakhasimnikka", "saenggakhan"];
const RIGHT_SENT = ["yeyakago", "kkaekkeutaeyo", "saenggakamnida", "yeyakasigesseoyo", "joseumnida", "gyeyakagesseumnida", "cheotae", "saenggakasimnikka", "saenggakan"];
/* Kiểm hồi quy trên chính các vị từ (không cần runtime): dạng sai phải bị bắt, dạng đúng không bị bắt oan.
   Lưu ý: vị từ đúng cho thẻ -하다 là verbRRBad (kh/ph/th BẤT KỲ ĐÂU trong RR), không phải
   /(kh|ph|th)ada$/ hẹp — vd akhwahada chứa "kh" ở giữa thân (akhwa-), không ở cuối. */
check("Hồi quy H1: 43 dạng sai -하다 đều bị bắt", WRONG_CARDS.every(r => verbRRBad("악화하다", r)), "không bắt: " + WRONG_CARDS.filter(r => !verbRRBad("악화하다", r)).join(","));
check("Hồi quy H1: 43 dạng đúng -하다 không bị bắt oan", RIGHT_CARDS.every(r => !verbRRBad("악화하다", r)), "bắt oan: " + RIGHT_CARDS.filter(r => verbRRBad("악화하다", r)).join(","));
check("Hồi quy H5: 9 dạng sai mức câu đều nằm trong danh sách literal", WRONG_SENT.length === 9, "");
check("Hồi quy H4: RR 'chuka' sai ở mọi trường rr (thẻ từ lẫn ví dụ bài dạy); 'chukha' đúng", h4RRBad("TP_VOCAB[0].r", "축하", "chuka") === true && h4RRBad("TP_VOCAB[0].r", "축하", "chukha") === false && h4RRBad("TP_SANDHI[4].examples[1].rr", "축하", "chuka") === true && h4RRBad("TP_SANDHI[4].examples[1].rr", "축하", "chukha") === false, "h4RRBad phải bắt 'chuka' ở mọi trường rr của 축하");

/* ---------- Fixture: cùng vị từ trên dữ liệu ĐÃ SỬA ĐÚNG → phải PASS hết ---------- */
if (process.env.P0_SWEEP_FIXTURE === "corrected") {
  const fx = [];
  function fxCheck(name, ok, extra) { fx.push([name, ok, extra]); }
  fxCheck("FX H1: RR đúng không chứa kh/ph/th", RIGHT_CARDS.every(r => !hadaRRHasBad(r)));
  fxCheck("FX H1b: thẻ -하다 đúng qua verbRRBad", RIGHT_CARDS.every((r, i) => !verbRRBad("따뜻하다", r)));
  fxCheck("FX H4: RR 축하 = chukha qua ở cả thẻ từ lẫn ví dụ bài dạy", !h4RRBad("TP_VOCAB[0].r", "축하", "chukha") && !h4RRBad("TP_SANDHI[4].examples[1].rr", "축하", "chukha"));
  fxCheck("FX Q1: quiz 4 lựa chọn qua", !quizOptionsBad(4));
  fxCheck("FX S2: 长 đúng [撇,横,竖提,捺]", !changStrokeBad("长", ["撇", "横", "竖提", "捺"]));
  fxCheck("FX S2b: 怅 đúng vị trí 6 = 竖提", !changStrokeBad("怅", ["点", "点", "竖", "撇", "横", "竖提", "捺"]));
  fxCheck("FX S3: 车 dùng [横,撇折,横,竖] (GF 2001-2001 §7 5.7; SUA 25/12 v318 GA-fix)", !cheStrokeBad("车", ["横", "撇折", "横", "竖"]));
  fxCheck("FX I1: IPA ɹ không chứa r thường", !ipaHasPlainR("/ɡet ˈɹedi/"));
  fxCheck("FX I2: IPA Mỹ không chứa ký hiệu GB", !ipaHasGB("/ˈskedʒuːl/"));
  fxCheck("FX L1: script P2 không chứa đáp án thì không rò", !p2Leaks("When will the meeting start?", "Câu trả lời trong đoạn: At 2 p.m."));
  fxCheck("FX L2: P1 đủ 4 mô tả tiếng Anh thì qua", !p1Bad("A man is here. A woman is there. A boy is reading. A girl is writing.", null, "Which statement describes the picture?"));
  fx.forEach(([n, ok, ex]) => check("FIXTURE " + n, ok, ex));
  console.log("TONG " + total + " PASS " + (total - fails) + " FAIL " + fails);
  process.exit(fails ? 1 : 0);
}

/* ---------- Nạp runtime ---------- */
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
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
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }

/* ---------- Thu thập: deep-walk mọi global, gom chuỗi + cấu trúc ---------- */
const seen = new Set();
const allStrings = []; // {path, s}
const rrFields = []; // {path, ko, rr} — trường r/rr/rom/read kèm từ Hàn kề bên
const ipaFields = []; // {path, ipa}
const strokeEntries = new Map(); // han -> {st, from}
function walk(v, path, depth, parentKo) {
  if (v === null || v === undefined || depth > 9) return;
  if (typeof v === "string") { allStrings.push({ path, s: v }); return; }
  if (typeof v !== "object") return;
  if (seen.has(v)) return;
  seen.add(v);
  if (Array.isArray(v)) { v.forEach((e, i) => walk(e, path + "[" + i + "]", depth + 1, parentKo)); return; }
  const ko = (typeof v.w === "string" && /[가-힣]/.test(v.w)) ? v.w
    : (typeof v.text === "string" && /[가-힣]/.test(v.text)) ? v.text
    : (typeof v.ko === "string" && /[가-힣]/.test(v.ko)) ? v.ko : parentKo;
  /* Chỉ nhận trường RR khi giá trị là chữ Latin thuần (không dấu tiếng Việt) — loại
     trường hướng dẫn tiếng Việt trùng tên 'r' (vd PronScore.guidance.TIPS.tp.r). */
  const isRR = s => typeof s === "string" && /^[a-zA-Z0-9\s\-'.,!?()]+$/.test(s);
  if (isRR(v.r)) rrFields.push({ path: path + ".r", ko, rr: v.r });
  if (isRR(v.rr)) rrFields.push({ path: path + ".rr", ko: ko || v.w, rr: v.rr });
  if (isRR(v.rom)) rrFields.push({ path: path + ".rom", ko, rr: v.rom });
  if (isRR(v.read)) rrFields.push({ path: path + ".read", ko: ko || v.w, rr: v.read });
  if (typeof v.ipa === "string") ipaFields.push({ path: path + ".ipa", ipa: v.ipa });
  if (typeof v.han === "string" && /[\u4e00-\u9fff]/.test(v.han) && Array.isArray(v.st)) {
    if (!strokeEntries.has(v.han)) strokeEntries.set(v.han, { st: v.st, from: path });
  }
  Object.keys(v).forEach(k => { try { walk(v[k], path + "." + k, depth + 1, ko); } catch (e) {} });
}
Object.keys(w).forEach(k => {
  if (k === "window" || k === "self" || k === "globalThis" || k === "document" || k === "location" || k === "navigator") return;
  try { walk(w[k], k, 0, null); } catch (e) {}
});
console.log("COLLECT strings=" + allStrings.length + " rrFields=" + rrFields.length + " ipaFields=" + ipaFields.length + " strokeHan=" + strokeEntries.size);

/* ---------- H1: RR thẻ -하다 ---------- */
const h1Bad = rrFields.filter(f => verbRRBad(f.ko, f.rr));
check("H1: RR thẻ -하다 không giữ ㅎ (0 lỗi)", h1Bad.length === 0,
  "violations=" + h1Bad.length + " | " + h1Bad.slice(0, 5).map(f => f.path + " " + (f.ko || "?") + "=" + f.rr).join(" ; "));

/* ---------- H2: prose 'X đọc Y' ---------- */
const h2Bad = [];
allStrings.forEach(({ path, s }) => {
  const re = /([가-힣]+하다)\s+đọc\s+([a-z][a-z\- ]*?)(?:\s|—|;|,|\.|$)/g;
  let m;
  while ((m = re.exec(s)) !== null) {
    const before = s.slice(Math.max(0, m.index - 12), m.index);
    if (/đừng\s*$/.test(before)) continue; // ví dụ phủ định ("đừng đọc thành...") không tính
    if (/(kh|ph|th)/.test(m[2])) h2Bad.push({ path, ko: m[1], rr: m[2].trim() });
  }
});
check("H2: prose 'X đọc Y' theo đúng luật ㅎ (0 lỗi)", h2Bad.length === 0,
  "violations=" + h2Bad.length + " | " + h2Bad.slice(0, 5).map(f => f.path + " " + f.ko + "=" + f.rr).join(" ; "));

/* ---------- H3: 'th' trong trường RR; 'jotseumnida' (lỗi ㅎ+ㅅ→ㅆ) ----------
   'th': RR Hàn không có 'th' (ㅌ=t, ㅊ=ch; ㅎ sau phụ âm tắc hợp thành, không giữ h).
   'ts': KHÔNG flag chung — 'ts' hợp lệ qua ranh giới âm tiết (ㅆ cuối âm "t" + ㅅ đầu âm "s":
   itseumnida, manajyeotseumnida, balpyoyeotseumnida... — đo 19/12: 6/9 dạng 'tseu' là đúng).
   Chỉ 'jotseumnida' là sai (좋습니다 → joseumnida, ㅎ+ㅅ→ㅆ căng hóa không ghi trong RR). */
/* SUA 29/12 v324: loai tru DUNG 1 truong hop 맏형 mathyeong (TP_VOCAB[485].cards[8].r) — oan theo
   dieu khoan H4 ngay trong file nay: 체언 (danh tu) giu 'h' sau ㄱ/ㄷ/ㅂ theo 국어의 로마자 표기법
   (맏형 mathyeong); 'th' o day la t+h qua ranh gioi am tiet, khong phai ㅌ viet thanh 'th'.
   KHONG mien tru danh tu chung — chi dung tu 맏형 nay (ko === "맏형"). */
const h3th = rrFields.filter(f => rrHasTH(f.rr) && f.ko !== "맏형");
const h3jot = rrFields.filter(f => typeof f.rr === "string" && f.rr.indexOf("jotseumnida") >= 0);
check("H3a: không có 'th' trong trường RR TP (0 lỗi) (SUA 29/12 v324: tru 맏형 mathyeong — danh tu giu 'h' sau ㄷ theo H4/국어의 로마자 표기법)", h3th.length === 0,
  "violations=" + h3th.length + " | " + h3th.slice(0, 5).map(f => f.path + "=" + f.rr).join(" ; "));
check("H3b: không có 'jotseumnida' (đúng joseumnida) (0 lỗi)", h3jot.length === 0,
  "violations=" + h3jot.length + " | " + h3jot.slice(0, 5).map(f => f.path + "=" + f.rr).join(" ; "));

/* ---------- H4: RR danh từ 축하 = chukha ở mọi trường rr (SP-2, đính chính 26/12:
   quy ước TP_SANDHI: rr = RR của mặt chữ, như 학교 hakgyo dù đọc [학꾜];
   'chuka' chỉ đúng làm RR của dạng đọc [추카], vd phương án quiz '추카 (chuka)') ---------- */
const chukhaBad = rrFields.filter(f => h4RRBad(f.path, f.ko, f.rr));
check("H4: RR danh từ 축하 = chukha ở mọi trường rr (thẻ từ + ví dụ bài dạy)", chukhaBad.length === 0,
  "violations=" + chukhaBad.length + " | " + chukhaBad.slice(0, 3).map(f => f.path + "=" + f.rr).join(" ; "));

/* ---------- H5: 15 dạng sai mức câu (literal hồi quy) ---------- */
const h5Hits = [];
allStrings.forEach(({ path, s }) => {
  WRONG_SENT.forEach(lit => {
    if (s.indexOf(lit) >= 0) h5Hits.push({ path, lit });
  });
});
const h5Distinct = [...new Set(h5Hits.map(h => h.lit))];
check("H5: 0 dạng sai mức câu trong dữ liệu (" + WRONG_SENT.length + " literal)", h5Hits.length === 0,
  "occurrences=" + h5Hits.length + " distinct=" + h5Distinct.join(",") + " | " + h5Hits.slice(0, 5).map(h => h.path + " " + h.lit).join(" ; "));
check("H5b: sweep bắt đủ 9/9 dạng sai mức câu đã biết", h5Distinct.length === WRONG_SENT.length || h5Hits.length === 0,
  "bắt được " + h5Distinct.length + "/9 dạng (0 = đã sửa hết, kiểm này chỉ có ý nghĩa khi còn lỗi)");

/* ---------- I1: IPA ɹ ---------- */
const i1Bad = ipaFields.filter(f => ipaHasPlainR(f.ipa));
check("I1a: trường ipa không chứa r thường (0 lỗi)", i1Bad.length === 0,
  "violations=" + i1Bad.length + " | " + i1Bad.slice(0, 5).map(f => f.path + "=" + f.ipa).join(" ; "));
const IPA_DIAC = /[ˈˌː̩̯̪̺̥̬̹̜̟̠̃̄̂̌̆̇̈̉̋̏̽̃]/;
const i1Prose = [];
allStrings.forEach(({ path, s }) => {
  const spans = s.match(/\/[^\/\n]{2,60}\//g) || [];
  spans.forEach(sp => {
    if (IPA_DIAC.test(sp) && /r/.test(sp)) i1Prose.push({ path, span: sp });
  });
});
check("I1b: span IPA trong prose không chứa r thường (0 lỗi)", i1Prose.length === 0,
  "violations=" + i1Prose.length + " | " + i1Prose.slice(0, 5).map(f => f.path + " " + f.span).join(" ; "));

/* ---------- I2: ký hiệu GB trong IPA TC (chỉ /ɒ|əʊ/ không mơ hồ) ---------- */
const i2Fields = ipaFields.filter(f => /(^|\.)(TC_|PH_WORDS_TC)/.test(f.path));
const i2Bad = i2Fields.filter(f => ipaHasGB(f.ipa));
check("I2a: IPA TC không chứa /ɒ|əʊ/ (0 lỗi)", i2Bad.length === 0,
  "TC ipa fields=" + i2Fields.length + " violations=" + i2Bad.length + " | " + i2Bad.slice(0, 5).map(f => f.path + "=" + f.ipa).join(" ; "));
let tcKeys = 0;
try { tcKeys = Object.keys(w.PH_WORDS_TC || {}).length; } catch (e) {}
check("I2b: module phát âm TC đủ 43 âm như nhãn '43 âm'", tcKeys === 43, "PH_WORDS_TC keys=" + tcKeys);

/* ---------- S1/S2/S3: nét chữ Hán ---------- */
const STROKE_ALLOW = ["横", "竖", "撇", "捺", "点", "提", "横折", "横撇", "横钩", "竖钩", "竖提", "竖弯", "竖折", "竖折撇", "斜钩", "卧钩", "弯钩", "横折钩", "横折提", "横折弯钩", "横斜钩", "撇折", "横折折撇", "横折折折钩", "竖折折钩", "撇点", "竖弯钩", "竖折弯钩", "横折折折", "竖折折"]; /* SUA 26/12 v320 GA-fix: +竖折撇 (GF 2001-2001 §7 5.18 — ten net chuan, xuat hien o 转; khop ALLOWED o test_v214_c_strokes.js); SUA 30/12 v328: +横折折折 (凸) +竖折折 (鼎) — 2 ten net chuan GF 2001-2001 §7, 2 chu moi chang 7; khop ALLOWED o test_v214_c_strokes.js + test_v216_stroke_labels.js */
const s1Bad = [];
strokeEntries.forEach(({ st }, han) => {
  (st || []).forEach(nm => { if (STROKE_ALLOW.indexOf(nm) < 0) s1Bad.push({ han, nm }); });
});
check("S1: tên nét thuộc tập chuẩn GF (0 tên lạ)", s1Bad.length === 0,
  "violations=" + s1Bad.length + " | " + s1Bad.slice(0, 5).map(f => f.han + ":" + f.nm).join(" ; "));
const s2Bad = [];
["长", "怅", "胀", "账"].forEach(han => {
  const e = strokeEntries.get(han);
  if (!e) s2Bad.push({ han, why: "thiếu mục nét" });
  else if (changStrokeBad(han, e.st)) s2Bad.push({ han, st: e.st });
});
check("S2: họ 长 dùng 竖提 (0 lỗi)", s2Bad.length === 0,
  "violations=" + s2Bad.length + " | " + s2Bad.map(f => f.han + "=" + JSON.stringify(f.st || f.why)).join(" ; "));
const che = strokeEntries.get("车");
check("S3: 车 dùng 撇折 [横,撇折,横,竖] (GF 2001-2001 §7 5.7; SUA 25/12 v318 GA-fix)", !!che && !cheStrokeBad("车", che.st),
  che ? "车 st=" + JSON.stringify(che.st) : "thiếu mục 车");
/* So net 竖折/撇折 (SUA 25/12 v318 GA-fix: "140 net" la so cu truoc v318 — 151 net da chot 竖折->撇折 theo 2 tu dien; so dem that in o dong INFO ben duoi): chi dem, KHÔNG fail. */
let unconfirmed = 0;
strokeEntries.forEach(({ st }) => { (st || []).forEach(nm => { if (nm === "竖折" || nm === "撇折") unconfirmed++; }); });
console.log("INFO S2-1: " + unconfirmed + " nét 竖折/撇折 (chi dem, khong tinh FAIL — SUA 25/12 v318 GA-fix: 151 net da chot 竖折->撇折 theo 2 tu dien)");

/* ---------- Q1: item dạng đề thi TP đủ 4 lựa chọn ----------
   SUA 20/12 v308 Đợt B: Q1 chỉ áp item dạng đề thi theo AUDIT_TOPIK S2;
   quiz luyện 3 lựa chọn là thiết kế riêng, chuyển 4 lựa chọn là việc mới.
   (AUDIT_TOPIK.md dòng 73 + 130; AGENT_AUDIT_STATUS.md: chỉ còn quiz ngữ
   pháp 1.866 câu 3 lựa chọn thiết kế riêng + quiz biến âm 14 câu 2 lựa chọn;
   0 câu 3 lựa chọn trong Nghe/Đọc/Kiểm tra/mock.) Vì vậy KHÔNG quét
   TP_GRAMMAR/TP_SANDHI (quiz luyện) nữa — chỉ quét các kho dạng đề thi:
   TP_LISTEN, TP_READ, TP_MOCK_L/R (+MOCK2/3, IBT1/2), TP_CHECK. */
/* Quét đệ quy kho dạng đề thi: đếm mọi item có o/options/choices (kể cả
   trong qs[]), tránh đếm trùng tham chiếu chung bằng seen-set. */
let qTotal = 0, qBad = 0; const qSamples = [];
function scanExamOpts(obj, path, seen) {
  if (!obj || typeof obj !== "object") return;
  if (seen.has(obj)) return;
  seen.add(obj);
  if (Array.isArray(obj)) { obj.forEach((e, i) => scanExamOpts(e, path + "[" + i + "]", seen)); return; }
  const o = obj.o || obj.options || obj.choices;
  if (Array.isArray(o)) {
    qTotal++;
    if (quizOptionsBad(o.length)) { qBad++; if (qSamples.length < 5) qSamples.push(path + " o=" + o.length); }
  }
  Object.keys(obj).forEach(k => { if (k !== "o" && k !== "options" && k !== "choices") scanExamOpts(obj[k], path + "." + k, seen); });
}
const qSeen = new Set();
["TP_LISTEN", "TP_READ", "TP_MOCK_L", "TP_MOCK_R", "TP_MOCK2_L", "TP_MOCK2_R", "TP_MOCK3_L", "TP_MOCK3_R", "TP_MOCK_IBT1_L", "TP_MOCK_IBT1_R", "TP_MOCK_IBT2_L", "TP_MOCK_IBT2_R", "TP_CHECK"].forEach(g => {
  try { scanExamOpts(w[g], g, qSeen); } catch (e) { console.log("Q1 SCAN ERR " + g + ":", e.message); }
});
check("Q1: item dạng đề thi TP đủ 4 lựa chọn (0 lỗi) — SUA 20/12 v308 Đợt B: Q1 chỉ áp item dạng đề thi theo AUDIT_TOPIK S2; quiz luyện 3 lựa chọn là thiết kế riêng, chuyển 4 lựa chọn là việc mới", qBad === 0,
  "items=" + qTotal + " bad=" + qBad + " | " + qSamples.join(" ; "));

/* ---------- L1/L2: TOEIC Listening ---------- */
function collectListen(src, label) {
  const items = [];
  Object.keys(src || {}).forEach(k => { const it = src[k]; if (it && typeof it === "object") items.push({ key: label + ":" + k, it }); });
  return items;
}
let tcListen = [];
try { tcListen = tcListen.concat(collectListen(w.TC_LISTEN, "TC_LISTEN")); } catch (e) {}
try { tcListen = tcListen.concat(collectListen(w.TC_MOCK_L, "TC_MOCK_L")); } catch (e) {}
const p2Items = tcListen.filter(x => x.it.part === 2);
const p1Items = tcListen.filter(x => x.it.part === 1);
const l1Bad = [];
let l1Digit = 0;
p2Items.forEach(({ key, it }) => {
  (it.qs || []).forEach((q, i) => {
    if (p2Leaks(it.script, q.why)) l1Bad.push({ key, i, script: it.script, why: q.why });
    /* Tín hiệu thứ hai: đáp án đúng chứa chữ số mà cùng chữ số đó nằm trong script (phần không phải câu hỏi). */
    const opt = (q.o || [])[q.a];
    if (opt && /\d/.test(opt)) {
      const qSent = (it.script.match(/[^.?!]*\?/) || [""])[0];
      const nonQ = (it.script || "").replace(qSent, "");
      if ((opt.match(/\d+/g) || []).some(x => nonQ.includes(x))) l1Digit++;
    }
  });
});
check("L1: script Part 2 không đọc đáp án (0 rò rỉ)", l1Bad.length === 0,
  "P2 items=" + p2Items.length + " leaks(why-span)=" + l1Bad.length + " leaks(digit)=" + l1Digit + " | " + l1Bad.slice(0, 3).map(f => f.key + " script=" + JSON.stringify(f.script)).join(" ; "));
const l2Bad = [];
p1Items.forEach(({ key, it }) => {
  const q0 = (it.qs && it.qs[0]) || it;
  if (p1Bad(it.script, it.descs || it.statements || it.desc, q0.q || it.q)) l2Bad.push({ key, script: it.script, q: q0.q || it.q });
});
check("L2: Part 1 đủ 4 mô tả tiếng Anh (0 lỗi)", l2Bad.length === 0,
  "P1 items=" + p1Items.length + " bad=" + l2Bad.length + " | " + l2Bad.slice(0, 3).map(f => f.key + " script=" + JSON.stringify(f.script)).join(" ; "));

/* ---------- RAW backstop: text thô vs runtime ---------- */
function rawMatches(re) {
  let n = 0; const hits = [];
  [["content-new.js", cnSrc], ["content.js", contentSrc], ["index.html", htmlSrc]].forEach(([fn, src]) => {
    src.split("\n").forEach((ln, i) => {
      let m; const rx = new RegExp(re.source, "g");
      while ((m = rx.exec(ln)) !== null) {
        const before = ln.slice(Math.max(0, m.index - 40), m.index);
        if (/đừng[^.]{0,40}$/.test(before)) return; // ví dụ phủ định
        n++; if (hits.length < 5) hits.push(fn + ":" + (i + 1) + " " + m[0]);
      }
    });
  });
  return { n, hits };
}
const rawHada = rawMatches(/(kh|ph|th)ada\b/g);
let runtimeHada = 0;
allStrings.forEach(({ s }) => {
  const rx = /(kh|ph|th)ada\b/g; let m;
  while ((m = rx.exec(s)) !== null) {
    const before = s.slice(Math.max(0, m.index - 40), m.index);
    if (/đừng[^.]{0,40}$/.test(before)) continue;
    runtimeHada++;
  }
});
check("RAW: text thô không có bản sao chết của lỗi ㅎ (raw == runtime)", rawHada.n === runtimeHada,
  "raw=" + rawHada.n + " runtime=" + runtimeHada + " | " + rawHada.hits.join(" ; "));
/* RAW "chuka" (SP-2, đính chính 26/12): chuỗi RR "chuka" cho 축하 không còn đúng
   ở đâu nữa — rr của từ 축하 (thẻ từ lẫn ví dụ bài dạy) phải là "chukha".
   'chuka' chỉ còn đúng trong phương án quiz '추카 (chuka)' (RR của dạng đọc),
   mà regex /"chuka"/ không khớp vì trước chuka là '(' chứ không phải '"'.
   Mọi lần xuất hiện "chuka" = lỗi. */
const rawChuka = (cnSrc.match(/"chuka"/g) || []).length + (contentSrc.match(/"chuka"/g) || []).length;
check("RAW: không còn chuỗi RR \"chuka\" cho 축하 (chỉ còn '추카 (chuka)' trong quiz)", rawChuka === 0, "raw chuka=" + rawChuka);

console.log("TONG " + total + " PASS " + (total - fails) + " FAIL " + fails);
process.exit(fails ? 1 : 0);
