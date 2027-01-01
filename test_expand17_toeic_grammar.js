// Test dot 17 phan B TOEIC grammar 31/10/2026 (CHI BAN NHAP, khong day live).
// Assert: (1) TC_GRAMMAR = 12 cu + 10 moi = 22, liet ke ten + level tram moi;
// (2) moi tram moi du truong, explain khong rong, dung 6 quiz, moi quiz 3 lua chon khac nhau,
// a trong khoang, why khong rong; (3) 0 trung ten voi 12 tram cu va trong dot moi;
// (4) 3 chu diem bat buoc (hoa hop chu-vi, mao tu, danh-dong tu) deu co tram moi phu;
// (5) so cu khong doi: TC_LISTEN 40, TC_READ 34, TC_VOCAB 287 bo/4305 the,
// TC_CHECK_ALL 30x4, thi thu TC_MOCK_L+TC_MOCK_R 200 cau;
// (6) ID video cam = 0 ca 2 file; (7) du dong push EXPAND17; (8) node --check chay rieng.
// Mau nap file theo test_expand14_toeic.js.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand17_toeic_grammar.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
const OLD12 = [
  ["Thì hiện tại và quá khứ trong email công sở", "450"],
  ["Câu bị động trong thông báo", "450"],
  ["Mệnh đề quan hệ trong mô tả", "600"],
  ["Giới từ chỉ thời gian và địa điểm", "450"],
  ["Từ loại: danh từ, tính từ, trạng từ", "600"],
  ["Liên từ và câu điều kiện trong hợp đồng", "600"],
  ["So sánh hơn và so sánh nhất trong mô tả sản phẩm", "450"],
  ["Mệnh đề quan hệ rút gọn trong mô tả công việc", "750"],
  ["Câu gián tiếp trong báo cáo công việc", "750"],
  ["Động từ khuyết thiếu trong quy định công ty", "600"],
  ["Câu điều kiện loại 2 trong đề xuất", "750"],
  ["Mệnh đề danh từ trong email công sở", "900"]
];
const NEW10 = [
  ["Mạo từ a/an/the trong văn bản công sở", "450"],
  ["Sự hòa hợp chủ-vị trong báo cáo công việc", "600"],
  ["Danh-động từ: V-ing và to-V trong công việc", "750"],
  ["Thì hoàn thành trong báo cáo công việc", "600"],
  ["Thì tương lai trong kế hoạch công sở", "450"],
  ["Câu điều kiện loại 3 trong báo cáo sự cố", "900"],
  ["So sánh bằng và kém trong mô tả sản phẩm", "600"],
  ["Giới từ đi kèm trong công sở", "750"],
  ["Liên từ tương quan và từ nối trong báo cáo", "750"],
  ["Động từ khuyết thiếu chỉ khả năng, xin phép và phỏng đoán", "600"]
];
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines +
  "\n;window.__TCG = TC_GRAMMAR; window.__TCL = TC_LISTEN; window.__TCR = TC_READ; window.__TCV = TC_VOCAB; window.__TCK = TC_CHECK_ALL; window.__TCML = TC_MOCK_L; window.__TCMR = TC_MOCK_R;");
const G = w.eval("__TCG");
check("SUA 31/12 v332: TC_GRAMMAR 58->60 (+2 tram A13 g58/g59); TOEIC dot 17B: tong tram TC_GRAMMAR = 58 (SUA 20/12 v310 F3: 52->58, +6 tram g52-g57; SUA 19/12 v308: 40->52, +12 tram g40-g51 Dot A v308) (22 cu + 10 moi v191 + 2 moi v193 + 1 moi v213 dot C P2-11 phan tu lam tinh tu, chi o hub; SUA 27/11 v262: +5 muc TC-33..TC-37)", G.length === 60, "got " + G.length);
check("TOEIC dot 17B: 12 tram cu giu nguyen ten, dung thu tu (SUA 31/10 dot 18: level sua theo noi dung — g3 450, g4/g5/g9 600, g7 750, g10 750; g8 giu 750; ten + quiz khong doi)",
  JSON.stringify(G.slice(0, 12).map(g => [g.name, g.level])) === JSON.stringify(OLD12),
  JSON.stringify(G.slice(0, 12).map(g => [g.name, g.level])));
const nw = G.slice(12, 22);
check("TOEIC dot 17B: 10 tram moi dung ten + level",
  JSON.stringify(nw.map(g => [g.name, g.level])) === JSON.stringify(NEW10),
  JSON.stringify(nw.map(g => [g.name, g.level])));
console.log("TRAM MOI:");
nw.forEach(g => console.log(" - [" + g.level + "] " + g.name + " (" + (g.quiz ? g.quiz.length : 0) + " quiz)"));
check("TOEIC dot 17B: tram moi du truong, explain khong rong, level hop le",
  nw.every(g => g.name && ["450", "600", "750", "900"].indexOf(g.level) >= 0 && g.explain && g.explain.trim().length > 20 && Array.isArray(g.quiz)));
check("TOEIC dot 17B: moi tram moi dung 6 quiz",
  nw.every(g => g.quiz.length === 6), nw.map(g => g.name + ":" + g.quiz.length).join("; "));
let quizOk = true, quizBad = [];
nw.forEach(g => g.quiz.forEach((q, i) => {
  if (!q.q || !Array.isArray(q.o) || q.o.length !== 3 || new Set(q.o).size !== 3 ||
      typeof q.a !== "number" || q.a < 0 || q.a > 2 || !q.why || !String(q.why).trim()) {
    quizOk = false; quizBad.push(g.name + "#" + i);
  }
}));
check("TOEIC dot 17B: moi quiz 3 lua chon khac nhau, a trong khoang, why khong rong", quizOk, quizBad.join(", "));
{
  const oldNames = new Set(G.slice(0, 12).map(g => g.name));
  const newNames = nw.map(g => g.name);
  check("TOEIC dot 17B: 0 trung ten tram moi voi 12 tram cu", newNames.every(n => !oldNames.has(n)));
  check("TOEIC dot 17B: 0 trung ten trong dot moi", new Set(newNames).size === newNames.length);
  const allNames = G.map(g => g.name);
  check("TOEIC dot 17B: 0 trung ten trong toan bo 34 tram (SUA v191: +10 tram; SUA 15/11 v193: +2 tram)", new Set(allNames).size === allNames.length);
}
{
  const hay = nw.map(g => g.name + " " + g.explain).join(" | ");
  check("TOEIC dot 17B: bat buoc - co tram hoa hop chu-vi", /hòa hợp chủ-vị/i.test(hay));
  check("TOEIC dot 17B: bat buoc - co tram mao tu", /Mạo từ/i.test(hay));
  check("TOEIC dot 17B: bat buoc - co tram danh-dong tu", /Danh-động từ/i.test(hay));
  check("TOEIC dot 17B: co tram thi hoan thanh + thi tuong lai", /Thì hoàn thành/i.test(hay) && /Thì tương lai/i.test(hay));
  check("TOEIC dot 17B: co tram dieu kien loai 3", /loại 3/i.test(hay));
  check("TOEIC dot 17B: co tram so sanh bang/kem", /So sánh bằng và kém/i.test(hay));
}
{
  const tl = w.eval("__TCL.length"), tr = w.eval("__TCR.length");
  check("SUA 01/01 v335: TC_LISTEN 240->242 do F4 +2 hoi thoai Part 3; TOEIC dot 17B: TC_LISTEN 240, TC_READ 241 (SUA 23/12 v315 F5c/F5c2: +47 bai P7 da van ban, tong 194->241; SUA 19/12 v308: 160/130->240/194) (SUA dot (c2): +60 Nghe, +37 Doc; truoc dot (c2): 100/83; SUA 28/11 v264: +6 bo P7 da van ban; SUA 29/11 v266 W6: +4 bai Doc van hoa r126-r129)", tl === 242 && tr === 241, tl + "/" + tr);
  const tot = w.eval("({v: __TCV.length, vc: __TCV.reduce((a,s)=>a+s.cards.length,0)})");
  check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; TOEIC dot 17B: TC_VOCAB 469 bo / 6228 the (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B (integrator): 6497->6154 do xoa 343 the trung headword (G2 fix_06), do lai runtime; SUA 19/12 v308: 381/5473->469/6497 Dot A v308) (SUA 07/12 v286: 5708->5473 do 4b dedup 232 the prefix + 3 the bo moi; SUA 02/11 dot 14: +3 bo; SUA 20/11 v226: +29 bo/+425 the; SUA 22/11 v235: +14 bo/+200 the ETS/IIBC; SUA 23/11 v242: +4 bo/+56 the Barron's 600); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 05/12 v284: 5702->5706 (+4 the: set 380 17->21, zero/twice/pair/single); SUA 06/12 v285: 5706->5708 do +2 the stack (dong tu)/dozen (v285-008/022)", tot.v === 469 && tot.vc === 6228, JSON.stringify(tot));
  const ck = w.eval("__TCK.map(function(c){return c.qs.length;})");
  check("TOEIC dot 17B: TC_CHECK_ALL van 30 cau/chang x6 (SUA 19/12 v308: x4->x6)", JSON.stringify(ck) === "[30,30,30,30,30,30]", JSON.stringify(ck));
  const mk = w.eval("__TCML.length + __TCMR.length");
  check("TOEIC dot 17B: thi thu van 200 cau (SUA 23/12 v315 W3-B: 203->200, bot 3 cau P7; SUA 23/12 v315 F1: 200->203, +1 nhom don P7)", mk === 200, String(mk));
  const st = w.eval("__TCG.slice(0,12).map(function(g){return g.quiz.length;})");
  check("TOEIC dot 17B: 12 tram cu moi tram van 6 quiz", st.every(n => n === 6), JSON.stringify(st));
}
{
  const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("TOEIC dot 17B: ID video cam = 0 ca 2 file", BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
  check("TOEIC dot 17B: du dong push EXPAND17 trong content-new.js",
    cnt.includes("var TC_GRAMMAR_EXPAND17 = [") && cnt.includes("TC_GRAMMAR.push.apply(TC_GRAMMAR, TC_GRAMMAR_EXPAND17);"));
  check("TOEIC dot 17B: chi 1 khai bao TC_GRAMMAR_EXPAND17",
    (cnt.match(/var TC_GRAMMAR_EXPAND17 = \[/g) || []).length === 1);
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
