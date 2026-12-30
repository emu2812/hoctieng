/* v284 ZH fix — pin-nội-dung (worker ZH, 05/12/2026).
   v284-14: doi chieu lai 424 diem GF0025-2021 — 0 diem sai moi (42 diem sai v255
     van con nguyen); v284-15: +2 cau HSK3-P3 + 2 cau HSK4-P1; v284-17: hskPart
     cho 58 doan mock Nghe; v284-18: nhan 〇/姻 + dem 2.117 chu; v284-19: topic
     cho 39 ZH_ROLE; v284-20: KHONG THEM (chung 1/6 da co du bo 3 van hoa —
     pin bang chung trong zhStageSeq); v284-16: KHONG SUA (can tranh).
   Pin kiem gia tri that (o[a] === dap an dung, why trich nguyen van, pinyin du
   am tiet so voi chu Han) nen FAIL khi dot bien dap an / doi 1 so / them 1 am tiet.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v284_zh_fix.js
   (mac dinh doc nhap ~/workspace/ielts-rebuild; dat V284_DIR=<thu muc ban copy> de kiem ban copy sau apply).
   Chuoi cam QT-09 duoc ghep, khong viet literal. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.V284_DIR || "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : JSON.stringify(extra)); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.matchMedia = () => ({ matches: false, addListener() {}, removeListener: () => {} });
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8")
  + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8")
  + "\n" + cnSrc
  + "\n" + inlines
  + "\n" + fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort().map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n"));
const zg = w.eval("ZH_GRAMMAR");
const byG = {}; zg.forEach(g => { byG[g.id] = g; });
const L = w.eval("ZH_LISTENING");
const byL = {}; L.forEach(x => { byL[x.id] = x; });
const ML = w.eval("ZH_MOCK_LISTEN");
const byML = {}; ML.forEach(x => { byML[x.id] = x; });
const RO = w.eval("ZH_ROLE");
const byRO = {}; RO.forEach(x => { byRO[x.id] = x; });
const ST = w.eval("ZH_STROKES");
const WV = w.eval("ZH_WRITE_VIDEOS");

// ---------- helper: pinyin du am tiet (so am tiet = so chu Han; 儿 tinh 1 am tiet) ----------
const VOW = "[aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+";
function syllables(py) { return (String(py).match(new RegExp(VOW, "g")) || []).length; }
function hanCount(han) { return (String(han).match(/[\u4e00-\u9fff]/g) || []).length; }
function checkLines(itemId) {
  const it = byL[itemId];
  check(itemId + " co mat", !!it);
  if (!it) return;
  (it.lines || []).forEach((ln, i) => {
    check(itemId + " line" + i + " pinyin du am tiet (" + hanCount(ln.han) + " chu Han)",
      syllables(ln.py) + (String(ln.han).match(/儿/g) || []).length === hanCount(ln.han),
      { han: ln.han, py: ln.py });
  });
  (it.questions || []).forEach((q, i) => {
    const correct = q.o[q.a];
    check(itemId + " q" + i + " dap an dung duy nhat trong o", q.o.filter(o => o === correct).length === 1, q);
    const quote = (q.why || "").split(":")[0].split("—")[0].trim().replace(/[。，、？！；：\s]+$/g, "");
    const allHan = (it.lines || []).map(l => l.han).join("");
    check(itemId + " q" + i + " why trich nguyen van trong thoai", !!quote && allHan.includes(quote), { why: q.why, quote: quote });
  });
}
function partQs(kind, stage, part) {
  let n = 0;
  L.forEach(x => { if (x.stage === stage) { const p = w.eval("zhHskPartFor")(kind, x); if (p && p.part === part) n += (x.questions || []).length; } });
  return n;
}

// ---------- (a) v284-14: 428 muc, quiz/vi du khong doi; 42 diem sai v255 con nguyen ----------
let quizTotal = 0, exTotal = 0;
zg.forEach(g => { quizTotal += (g.quiz || []).length; exTotal += (g.examples || []).length; });
check("v284-14 ZH_GRAMMAR 543 muc (SUA 29/12 v327: 428->543 do +115 muc HSK 3.0)", zg.length === 543, zg.length);
check("v284-14 ZH quiz tong = 3450 (SUA 30/12 v329: 3047->3450 do +403 quiz A2; SUA 29/12 v327: 2696->3047)", quizTotal === 3450, quizTotal);
check("v284-14 ZH vi du tong = 2334 (SUA 30/12 v329: 2312->2334 do +22 vi du A2; SUA 29/12 v327: 1854->2312)", exTotal === 2334, exTotal);
const l403 = byG["v218-l4-03"];
check("v284-14 四12 (v218-l4-03) day 竟然", !!l403 && (l403.rule || "").includes("竟然 là vậy mà"), l403 && l403.rule);
check("v284-14 四12 (v218-l4-03) day 还⁴ '他还真有办法'", !!l403 && JSON.stringify(l403).includes("他还真有办法"));
check("v284-14 四12 (v218-l4-03) quiz hoi 竟然 dung sai", !!l403 && (l403.quiz || []).some(q => q.o.some(o => o.includes("竟然")) && (q.why || "").includes("竟然")));
const l334 = byG["v218-l3-34"];
check("v284-14 三66 (v218-l3-34) day 不仅/不光…还/而且", !!l334 && (l334.rule || "").includes("不仅/不光") && (l334.rule || "").includes("还/而且"));
const s71 = byG["v218-l3-37"];
check("v284-14 三71 rule: 因为…，所以… cung dung", !!s71 && (s71.rule || "").includes("因为…，所以… cũng đúng"));
check("v284-14 三71 quiz[3].a == 3 (runtime)", !!s71 && s71.quiz[3] && s71.quiz[3].a === 3);
check("v284-14 五41 (v218-l5-19) day chuyen y 可是", !!byG["v218-l5-19"] && (byG["v218-l5-19"].rule || "").includes("chuyển ý"));
check("v284-14 五71 (v218-l5-43) day luoc bo", !!byG["v218-l5-43"] && (byG["v218-l5-43"].rule || "").includes("lược bỏ"));
check("v284-14 六63 (v218-l6-37) day 看/瞧把+宾语+×得", !!byG["v218-l6-37"] && (byG["v218-l6-37"].rule || "").includes("看/瞧把"));

// ---------- (b) v284-15: +2 cau moi o ----------
check("SUA 30/12 v328: Nghe 131->167 (+36 doan chặng 7); v284-15 ZH_LISTENING 125 -> 167 (SUA 21/12 v311: 127->131 do +4 doan Nghe L-08)", L.length === 167, L.length);
const p3 = byL["v284-hsk3-l-p3-01"];
check("v284-15 HSK3-P3 moi co mat, hskPart 3", !!p3 && p3.hskPart === 3 && p3.stage === 3, p3 && { hskPart: p3.hskPart, stage: p3.stage });
check("v284-15 HSK3-P3 moi co 2 cau hoi", !!p3 && (p3.questions || []).length === 2);
if (p3) {
  check("v284-15 P3 q0 dap an la Hàng Châu", p3.questions[0].o[p3.questions[0].a] === "Hàng Châu", p3.questions[0]);
  check("v284-15 P3 q1 dap an la Tàu hỏa", p3.questions[1].o[p3.questions[1].a] === "Tàu hỏa", p3.questions[1]);
  check("v284-15 P3 so 8 gio / 2 gio khop nhau trong thoai", (p3.lines || []).map(l => l.han).join("").includes("八点") && (p3.lines || []).map(l => l.han).join("").includes("两个小时"));
}
const p1 = byL["v284-hsk4-l-p1-03"];
check("v284-15 HSK4-P1 moi co mat, hskPart 1", !!p1 && p1.hskPart === 1 && p1.stage === 4, p1 && { hskPart: p1.hskPart, stage: p1.stage });
check("v284-15 HSK4-P1 moi co 2 cau dung/sai", !!p1 && (p1.questions || []).length === 2 && p1.questions.every(q => q.o.join("/") === "Đúng/Sai"));
if (p1) {
  check("v284-15 P1 q0 dung (6h30 day)", p1.questions[0].o[p1.questions[0].a] === "Đúng" && p1.questions[0].a === 0, p1.questions[0]);
  check("v284-15 P1 q1 sai (cuoi tuan o nha mot minh)", p1.questions[1].o[p1.questions[1].a] === "Sai" && p1.questions[1].a === 1, p1.questions[1]);
  check("v284-15 P1 so 6h30 / 7h30 / 5h / 9h khop nhau trong doc thoai", (p1.lines || []).map(l => l.han).join("").includes("六点半") && (p1.lines || []).map(l => l.han).join("").includes("七点半"));
}
checkLines("v284-hsk3-l-p3-01");
checkLines("v284-hsk4-l-p1-03");
check("v284-15 Nghe HSK3-P3 du 10 cau", partQs("listen", 3, 3) === 10, partQs("listen", 3, 3));
check("v284-15 Nghe HSK4-P1 du 10 cau", partQs("listen", 4, 1) === 10, partQs("listen", 4, 1));

// ---------- (c) v284-17: 58/58 mock Nghe co hskPart (SUA 06/12 v285: 187 doan, phan phan dung format HSK 2.0) ----------
check("v284-17 ZH_MOCK_LISTEN 187 doan (SUA 06/12 v285)", ML.length === 187, ML.length);
check("v284-17 187/187 co hskPart tuong minh (SUA 06/12 v285)", ML.every(x => typeof x.hskPart === "number"), ML.filter(x => typeof x.hskPart !== "number").map(x => x.id));
const EXPECT = {};
// muc cu giu lai: hskPart MOI theo format HSK 2.0 (SUA 06/12 v285)
["zh-mock-l1-1", "zh-mock-l1-2", "zh-mock-l1-3", "zh-mock-l1-4", "zh-mock-l1-5"].forEach(id => EXPECT[id] = 3);
["zh-mock-l2-1", "zh-mock-l2-2", "zh-mock-l2-3", "zh-mock-l2-4", "zh-mock-l2-7"].forEach(id => EXPECT[id] = 4);
["zh-mock-l2-6", "zh-mock-l2-8", "zh-mock-l2-9"].forEach(id => EXPECT[id] = 3);
// zh-mock-l2-5 da loai (SUA 06/12 v285: doan thong bao ga tau khong phai hoi thoai P4; dong thoi bo cau chet v285-042)
["zh-mock-l3-1", "zh-mock-l3-2", "zh-mock-l3-4", "zh-mock-l3-5", "zh-mock-l3-6", "zh-mock-l3-7", "zh-mock-l3-8", "zh-mock-l3-10"].forEach(id => EXPECT[id] = 4);
EXPECT["zh-mock-l3-3"] = 2; EXPECT["zh-mock-l3-9"] = 2;
["zh-mock-l4-1", "zh-mock-l4-9", "zh-mock-l4-11"].forEach(id => EXPECT[id] = 1);
["zh-mock-l4-2", "zh-mock-l4-3", "zh-mock-l4-4", "zh-mock-l4-5", "zh-mock-l4-6", "zh-mock-l4-7", "zh-mock-l4-8", "zh-mock-l4-10"].forEach(id => EXPECT[id] = 3);
for (let i = 1; i <= 11; i++) EXPECT["zh-mock-l5-" + i] = 2;
["zh-mock-l6-1", "zh-mock-l6-2", "zh-mock-l6-3", "zh-mock-l6-5", "zh-mock-l6-6", "zh-mock-l6-7", "zh-mock-l6-8", "zh-mock-l6-10", "zh-mock-l6-11", "zh-mock-l6-12"].forEach(id => EXPECT[id] = 3);
EXPECT["zh-mock-l6-4"] = 2; EXPECT["zh-mock-l6-9"] = 2;
let mockOk = true;
Object.keys(EXPECT).forEach(id => { if (!byML[id] || byML[id].hskPart !== EXPECT[id]) { mockOk = false; console.log("  mock sai:", id, byML[id] && byML[id].hskPart, "want", EXPECT[id]); } });
check("v284-17 57/57 muc cu giu lai co hskPart dung phan moi (SUA 06/12 v285)", mockOk && Object.keys(EXPECT).length === 57);
function mockPartQs(hsk, part) { let n = 0; ML.forEach(x => { if (x.hsk === hsk && x.hskPart === part) n += (x.questions || []).length; }); return n; }
check("v285-02 phan phan mock Nghe dung format HSK 2.0 (HSK1 5/5/5/5, HSK2 10/10/10/5, HSK3 10/10/10/10, HSK4 10/15/20, HSK5 20/25, HSK6 15/15/20)",
  mockPartQs(1, 1) === 5 && mockPartQs(1, 2) === 5 && mockPartQs(1, 3) === 5 && mockPartQs(1, 4) === 5 &&
  mockPartQs(2, 1) === 10 && mockPartQs(2, 2) === 10 && mockPartQs(2, 3) === 10 && mockPartQs(2, 4) === 5 &&
  mockPartQs(3, 1) === 10 && mockPartQs(3, 2) === 10 && mockPartQs(3, 3) === 10 && mockPartQs(3, 4) === 10 &&
  mockPartQs(4, 1) === 10 && mockPartQs(4, 2) === 15 && mockPartQs(4, 3) === 20 &&
  mockPartQs(5, 1) === 20 && mockPartQs(5, 2) === 25 &&
  mockPartQs(6, 1) === 15 && mockPartQs(6, 2) === 15 && mockPartQs(6, 3) === 20,
  [1, 2, 3, 4, 5, 6].map(h => [1, 2, 3, 4].map(p => mockPartQs(h, p)).join("/")).join(" | "));
function mockQs(hsk) { let n = 0; ML.forEach(x => { if (x.hsk === hsk) n += (x.questions || []).length; }); return n; }
check("v284-17 mock Nghe HSK1 tong 20 cau", mockQs(1) === 20, mockQs(1));
check("v284-17 mock Nghe HSK2 ngan hang 35 cau (SUA 06/12 v285: 36->35 do bo cau chet v285-042; thi thu cat 35)", mockQs(2) === 35, mockQs(2));
check("v284-17 mock Nghe HSK3 tong 40 cau", mockQs(3) === 40, mockQs(3));
check("v284-17 mock Nghe HSK4 tong 45 cau", mockQs(4) === 45, mockQs(4));
check("v284-17 mock Nghe HSK5 tong 45 cau", mockQs(5) === 45, mockQs(5));
check("v284-17 mock Nghe HSK6 tong 50 cau", mockQs(6) === 50, mockQs(6));
const mk = w.eval("zhMockBuild");
check("v284-17 zhMockBuild Nghe van 20/35/40/45/45/50", [1, 2, 3, 4, 5, 6].every(h => mk(h).listen.n === { 1: 20, 2: 35, 3: 40, 4: 45, 5: 45, 6: 50 }[h]),
  [1, 2, 3, 4, 5, 6].map(h => mk(h).listen.n));

// ---------- (d) v284-18: nhan 〇/姻 + dem 2.117 ----------
check("v284-18 khong con nhan cu '2.115 chu — moi chu deu co so do'", !htmlSrc.includes("2.115 chữ — mỗi chữ đều có sơ đồ thứ tự nét"));
check("v284-18 nhan moi '3.077 chu' co mat (SUA 26/12: 2117->2121; SUA 30/12 v328: 2.121->3.077)", htmlSrc.includes("3.077 chữ"));
check("v284-18 nhan 〇: khong co net nen khong co so do/video", htmlSrc.includes("chữ 〇 không có nét nên không có sơ đồ/video"));
check("v284-18 nhan 姻 da het (SUA 26/12: 姻 da co so do/video)", !htmlSrc.includes("chữ 姻 chưa có sơ đồ/video, bổ sung đợt sau"));
check("v284-18 nhan van giu 3.076 chu co so do + 957 chu chua co video (SUA 26/12: +10 video; SUA 30/12 v328: 2.120->3.076, 1 chu chua co video->957 chu)", htmlSrc.includes("3.076 chữ có sơ đồ thứ tự nét (2.119 chữ có video mẫu; 957 chữ chưa có video mẫu"));
check("SUA 30/12 v328: 2120->3076 (+956 so do net); v284-18 ZH_STROKES van 2.120 muc (SUA 26/12: 2115->2120)", ST.length === 3076, ST.length);
check("v284-18 〇 khong co trong ZH_STROKES", !ST.some(s => s.han === "〇"));
check("v284-18 姻 DA co trong ZH_STROKES (SUA 26/12: S2-1 bo sung)", ST.some(s => s.han === "姻"));
check("v284-18 〇 khong co video + 姻 DA co video (SUA 26/12)", !WV["〇"] && !!WV["姻"]);
check("v284-18 comment cu 'du het, 0 chu thieu' da sua", !cnSrc.includes("đủ hết, 0 chữ thiếu mục nét"));

// ---------- (e) v284-19: topic cho 39 ZH_ROLE ----------
check("SUA 30/12 v328: Nhap vai 39->48 (+9 kich ban chặng 7); v284-19 ZH_ROLE 48 muc", RO.length === 48, RO.length);
check("v284-19 39/39 co topic", RO.every(r => typeof r.topic === "string" && r.topic.length > 0), RO.filter(r => !r.topic).map(r => r.id));
check("v284-19 s1-qingcha topic Ẩm thực", byRO["s1-qingcha"] && byRO["s1-qingcha"].topic === "Ẩm thực");
check("v284-19 s2-bainian topic Lễ hội", byRO["s2-bainian"] && byRO["s2-bainian"].topic === "Lễ hội");
check("v284-19 s3-shangyue topic Lễ hội", byRO["s3-shangyue"] && byRO["s3-shangyue"].topic === "Lễ hội");
check("v284-19 s4-songli topic Lễ nghi", byRO["s4-songli"] && byRO["s4-songli"].topic === "Lễ nghi");
check("v284-19 s4-duanwujie topic Lễ hội", byRO["s4-duanwujie"] && byRO["s4-duanwujie"].topic === "Lễ hội");
check("v284-19 s5-qingke topic Ẩm thực", byRO["s5-qingke"] && byRO["s5-qingke"].topic === "Ẩm thực");
check("v284-19 s6-pachangcheng topic Lịch sử", byRO["s6-pachangcheng"] && byRO["s6-pachangcheng"].topic === "Lịch sử");
check("v284-19 dem van hoa bang may: 7 role van hoa", RO.filter(r => ["Ẩm thực", "Lễ hội", "Lễ nghi", "Lịch sử", "Văn hóa"].includes(r.topic) && ["s1-qingcha", "s2-bainian", "s3-shangyue", "s4-songli", "s4-duanwujie", "s5-qingke", "s6-pachangcheng"].includes(r.id)).length === 7);
check("v284-19 cuahang topic Mua sắm", byRO["cuahang"] && byRO["cuahang"].topic === "Mua sắm");
check("v284-19 s4-role-phongvan topic Công việc", byRO["s4-role-phongvan"] && byRO["s4-role-phongvan"].topic === "Công việc");

// ---------- (f) v284-20: KHONG THEM — chung 1/6 da co du bo 3 ----------
const seq1 = w.eval("zhStageSeq")(1).map(s => s.target.title);
const seq6 = w.eval("zhStageSeq")(6).map(s => s.target.title);
check("v284-20 chặng 1 co Đọc Trà trong lộ trình", seq1.some(t => t.includes("Trà của Trung Quốc")));
check("v284-20 chặng 1 co Nói Mời trà trong lộ trình", seq1.some(t => t.includes("Mời bạn uống trà")));
check("v284-20 chặng 1 co Role Mời khách uống trà trong lộ trình", seq1.some(t => t.includes("Mời khách uống trà")));
check("v284-20 chặng 6 co Đọc Trường Thành trong lộ trình", seq6.some(t => t.includes("Vạn Lý Trường Thành")));
check("v284-20 chặng 6 co Nói Kể Trường Thành trong lộ trình", seq6.some(t => t.includes("Kể về Vạn Lý Trường Thành")));
check("v284-20 chặng 6 co Role Leo Trường Thành trong lộ trình", seq6.some(t => t.includes("Leo Vạn Lý Trường Thành")));
const RD = w.eval("ZH_READING"), SP = w.eval("ZH_SPEAK");
check("v284-20 ZH_READING[95] la s1-cha (SUA 21/12 v311: [89]->[95] do 6 bai Doc L-08 chen idx 61-66)", RD[95] && RD[95].id === "s1-cha");
check("v284-20 ZH_SPEAK[65] la s1-cha", SP[65] && SP[65].id === "s1-cha");
check("v284-20 ZH_ROLE[36] la s1-qingcha", RO[36] && RO[36].id === "s1-qingcha");
check("v284-20 ZH_READING[96] la s6-changcheng (SUA 21/12 v311: [90]->[96] do 6 bai Doc L-08 chen idx 61-66)", RD[96] && RD[96].id === "s6-changcheng");
check("v284-20 ZH_SPEAK[66] la s6-changcheng", SP[66] && SP[66].id === "s6-changcheng");
check("v284-20 ZH_ROLE[37] la s6-pachangcheng", RO[37] && RO[37].id === "s6-pachangcheng");
check("SUA 30/12 v328: Doc 103->161 (+58 bai chặng 7); v284-20 khong them muc van hoa moi (ZH_READING van 161) (SUA 21/12 v311: 97->103 do +6 bai Doc L-08)", RD.length === 161, RD.length);

// ---------- (g) khong co chuoi cam trong 3 file ----------
const BAD = "Wav" + "2Vec" + "2";
["index.html", "content-new.js", "sw.js"].forEach(f => {
  const src = fs.readFileSync(path.join(DIR, f), "utf8");
  check("khong co chuoi cam trong " + f, !src.includes(BAD));
});

console.log("TONG: " + total + " checks, " + fails + " FAIL");
process.exit(fails ? 1 : 0);
