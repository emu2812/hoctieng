/* v130: DON CHU THICH CODE — 9 chu thich sai/lac hau da sua, 0 code chuc nang doi.
   - (A) header v119b: ZH/TP buoc 4 khong luu state + TP chua co AI cham + tu con
     sai chi lay tu chan doan (sai tu v123: wordPron luu ca 2 track, gom ca tu chan doan).
   - (B/C) GĐ2 + bang 44 am: khoa tuan tu (sai tu v122: mo het 44 am, khong khoa).
   - (D) content-new.js: kiem tra cuoi chuong chi co o chuong 1 (sai: co o moi chuong).
   - (E) sw.js: URL goc slb-md.github.io/ielts (sai: emu2812.github.io/hoctieng).
   - (F) khoi header the tu: mo ta luong v93 (1 nut camera+mic, AI cham dat la thuoc,
     dat 80 tu sang buoc go, khong duong lach) — sai tu v107/v124/v125.
   - (G) hub nghe v113 S9: ZH khong co nghe chep/Shadowing/Podcast (sai tu v126).
   - (H) TOPIK II cap 3-6 chi la khung nen tang (sai: da co lo trinh day du).
   - (I) lazy v117c: 72 iframe / 23 Video moi (sai tu v126: 73 / 24).
   - Khong TODO/FIXME/XXX/HACK trong ca 2 file; khong khoi chu thich trung lap nao
     (trung chi la chu thich cuoi dong lap theo tung track + dau phan cach).
   - Cache: sw.js len ielts-cache-v168; assert cache trong 59 probe cu da bump theo.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v130_comments.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const idx = fs.readFileSync(DIR + "/index.html", "utf8");
const cn = fs.readFileSync(DIR + "/content-new.js", "utf8");
const sw = fs.readFileSync(DIR + "/sw.js", "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function cnt(s, sub) { return s.split(sub).length - 1; }

// ---------- A. Chuoi cu phai = 0 ----------
check("A1-old v119b 'diem buoc 4 chi o' da het", cnt(idx, "diem buoc 4 chi o") === 0);
check("A2-old GĐ2 'khoa tuan tu U6' da het", cnt(idx, "khoa tuan tu U6") === 0);
check("A3-old bang 44 am 'khoa tien tuan tu trong dot' da het", cnt(idx, "khoa tien tuan tu trong dot") === 0);
check("A4-old kiem tra chuong 'chi co o chuong 1' da het", cnt(cn, "chi co o chuong 1; cac chuong sau chua co") === 0);
check("A5-old sw.js URL 'slb-md.github.io/ielts' da het", cnt(sw, "slb-md.github.io/ielts") === 0);
check("A6-old the tu 'AI cham dat moi qua' da het", cnt(idx, "AI cham dat moi qua") === 0);
check("A7-old the tu 'dat 80/80 o buoc doc lai thi tu sang' da het", cnt(idx, "dat 80/80 o buoc doc lai thi tu sang") === 0);
check("A8-old the tu 'Bam lai nut \"Phat am\" trong luc dang ghi' da het", cnt(idx, "Bam lai nut \"Phat am\" trong luc dang ghi") === 0);
check("A9-old hub nghe 'ZH khong co nghe chep/Shadowing/Podcast' da het", cnt(idx, "ZH khong co nghe chep/Shadowing/Podcast") === 0);
check("A10-old TOPIK 'moi chi la khung nen tang o chang cuoi' da het", cnt(idx, "moi chi la khung nen tang o chang cuoi") === 0);
check("A11-old lazy 'co 72 iframe' da het", cnt(idx, "co 72 iframe") === 0);

// ---------- B. Chuoi moi phai co ----------
check("B1-new v119b 'Tu v123: diem buoc 4 ZH/TP deu luu state.wordPron'", cnt(idx, "Tu v123: diem buoc 4 ZH/TP deu luu state.wordPron") === 1);
check("B2-new GĐ2 'v122: mo het 44 am' (1 moi + 1 co san o danh sach am)", cnt(idx, "v122: mo het 44 am") >= 1);
check("B3-new bang 44 am 'MỘT bảng 44 âm, mở hết'", cnt(idx, "MỘT bảng 44 âm, mở hết") === 1);
check("B4-new kiem tra chuong 'chapterTestQuestions(band) gom 10 câu mỗi phần'", cnt(cn, "chapterTestQuestions(band) gom 10 câu mỗi phần") === 1);
check("B5-new sw.js URL 'emu2812.github.io/hoctieng/sw.js'", cnt(sw, "emu2812.github.io/hoctieng/sw.js") === 1);
check("B6-new the tu 'Thẻ từ: 5 bước nghe -> chọn nghĩa'", cnt(idx, "Thẻ từ: 5 bước nghe -> chọn nghĩa") === 1);
check("B7-new the tu 'không bao giờ bắt mic + camera cùng lúc' (bo qua xuong dong)", idx.replace(/\s+/g, " ").indexOf("không bao giờ bắt mic + camera cùng lúc") >= 0);
check("B8-new hub nghe 'Tu v246 ca 4 track du 8 cach' (comment v126 cu da het vi du cach)", idx.replace(/\s+/g, " ").indexOf("Tu v246 ca 4 track du 8 cach") >= 0);
check("B9-new TOPIK 'TOPIK II cấp 3–6: có lộ trình đầy đủ'", cnt(idx, "TOPIK II cấp 3–6: có lộ trình đầy đủ") === 1);
check("B10-new lazy 'co 73 iframe' + '24 Video moi'", cnt(idx, "co 73 iframe") === 1 && cnt(idx, "24 Video moi") === 1);
check("B11-cache sw.js 'CACHE_VERSION = \"ielts-cache-v333\"'; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", sw.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);

// ---------- C. Chu thich dung con nguyen (nguon / luat / co che cham) ----------
check("C1-keep ghi chu nguon video zh-e10 'Better in Chinese' trong content-new.js", cn.indexOf("Better in Chinese") >= 0);
check("C2-keep VIDEO_NEW zh-e10 id '5IgodoE6WUk' trong content-new.js", cn.indexOf("5IgodoE6WUk") >= 0);
check("C3-keep ghi chu lich su 'Đấu Bài' 'v116 — GỠ Đấu Bài'", idx.indexOf("v116 — GỠ Đấu Bài") >= 0);
check("C4-keep ghi chu EN wordPron 'state.wordPron luu tu vocabKnownGrade'", idx.indexOf("state.wordPron luu tu vocabKnownGrade") >= 0);
check("C5-keep co che cham tang 1 'tang 1 SR nhi phan' trong sw.js", sw.indexOf("tang 1 SR nhi phan") >= 0);
check("C6-keep cong VIP 'vip_required' trong index.html", idx.indexOf("vip_required") >= 0);
check("C7-keep khong TODO/FIXME/XXX/HACK trong index.html", !/TODO|FIXME|XXX|HACK/.test(idx));
check("C8-keep khong TODO/FIXME/XXX/HACK trong content-new.js", !/TODO|FIXME|XXX|HACK/.test(cn));

// ---------- D. Code chuc nang con nguyen (chi chu thich doi) ----------
check("D1-code phOpenSym van tra true", idx.indexOf("function phOpenSym") >= 0 && idx.indexOf("return true") >= 0);
check("D2-code chapterTestQuestions van co", idx.indexOf("function chapterTestQuestions") >= 0 || cn.indexOf("chapterTestQuestions") >= 0);
check("D3-code pronWeakData van co", idx.indexOf("function pronWeakData") >= 0);
check("D4-code chapterTestOpen van co", idx.indexOf("chapterTestOpen") >= 0);
check("D5-code TP_STAGE_EXPAND16_L3 van co", idx.indexOf("TP_STAGE_EXPAND16_L3") >= 0);
check("D6-code zh-e10 VIDEO_LINES van co", cn.indexOf("zh-e10") >= 0);

console.log("\nTONG V130 COMMENTS: " + (total - fails) + " PASS, " + fails + " FAIL");
process.exit(fails ? 1 : 0);