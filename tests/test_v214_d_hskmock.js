/* Probe v214 (d) — Thi thu HSK4-6 du cau de that.
   Chay tren NHAP CHINH (mac dinh PROBE_BASE = thu muc chua probe nay):
     NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v214_d_hskmock.js
   (truoc day mac dinh ./applied — chi co trong thu muc applied/ cua agent (d);
   da sua v214 dot 3 ve goc cay, chay lai -> 104/104 PASS.)
   Harness theo mau test_v213_data.js: eval GOP config.js (english-web-standalone)
   + content.js + content-new.js (ban sao) + inline scripts trong index.html (ban
   sao) + g71_*.js; noi window.__CONTENT = CONTENT.
   Kiem: HSK1-6 du 40/60/80/100/100/101; HSK4/5/6 dung so cau tung phan
   (45/40/15, 45/45/10, 50/50/1); shape cau moi dung; bang tgt moi co trong source.
   Luu y: probe nay KHONG kiem render/cham bai luan hay nhan "(rut gon)" —
   cac phan do thuoc SPEC §3.2-§3.7, do dot 2 ap dung roi kiem o probe v214 day du.
*/
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || __dirname;
const htmlSrc = fs.readFileSync(path.join(BASE, "index.html"), "utf8");
const configSrc = fs.readFileSync("/home/hatch/workspace/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync("/home/hatch/workspace/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(path.join(BASE, "content-new.js"), "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71 = fs.readdirSync(BASE).filter(function (f) { return /^g71_.*\.js$/.test(f); }).sort();
const g71Src = g71.map(function (f) { return fs.readFileSync(path.join(BASE, f), "utf8"); }).join("\n;\n");

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;\n" + g71Src + "\n;window.__CONTENT = (typeof CONTENT !== 'undefined' ? CONTENT : null);");
check("HARNESS eval xong, zhMockBuild co san", typeof w.zhMockBuild === "function");

/* ---- A. Tong + tung phan HSK1-6 ---- */
const EXPECT = { 1: [20, 20, 0, 40], 2: [35, 25, 0, 60], 3: [40, 30, 10, 80], 4: [45, 40, 15, 100], 5: [45, 45, 10, 100], 6: [50, 50, 1, 101] };
[1, 2, 3, 4, 5, 6].forEach(function (h) {
  const m = w.zhMockBuild(h), e = EXPECT[h];
  check("A zhMockBuild(" + h + ") = Nghe " + e[0] + " + Doc " + e[1] + " + Viet " + e[2] + " = " + e[3],
    m && m.listen.n === e[0] && m.read.n === e[1] && m.write.n === e[2] && m.total === e[3],
    "got " + (m ? m.listen.n + "/" + m.read.n + "/" + m.write.n + "=" + m.total : "null"));
});
/* Bang chuan {1:40,2:60,3:80,4:100,5:100,6:101} van dung (bang zt o hub khong doi). */
check("A2 bang tgt moi co trong source index.html (nhap chinh)",
  htmlSrc.indexOf("{ 2: [35, 25, 0], 3: [40, 30, 10], 4: [45, 40, 15], 5: [45, 45, 10], 6: [50, 50, 1] }") >= 0
  && htmlSrc.indexOf("4: [40, 40, 12]") < 0 && htmlSrc.indexOf("5: [40, 45, 9]") < 0 && htmlSrc.indexOf("6: [40, 50, 0]") < 0);
check("A3 bang zt {1:40,2:60,3:80,4:100,5:100,6:101} van con trong source",
  htmlSrc.indexOf("{ 1: 40, 2: 60, 3: 80, 4: 100, 5: 100, 6: 101 }") >= 0);

/* ---- B. Shape doan Nghe moi ---- */
const VOW = /[aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+/g;
function syl(py) { const m = String(py || "").match(VOW); return m ? m.length : 0; }
function hanCt(h) { return (String(h || "").match(/[\u4e00-\u9fff]/g) || []).length; }
const NEW_L = ["v214-s4-l-doive", "v214-s5-l-xinnghi", "v214-s6-l-ai-giaovien", "v214-s6-l-apluc"];
NEW_L.forEach(function (id) {
  const s = (w.ZH_LISTENING || []).find(function (x) { return x.id === id; });
  check("B doan Nghe moi ton tai: " + id, !!s);
  if (!s) return;
  check("B " + id + " co 5 cau hoi", (s.questions || []).length === 5, "got " + (s.questions || []).length);
  check("B " + id + " co 8 dong hoi thoai", (s.lines || []).length === 8, "got " + (s.lines || []).length);
  (s.questions || []).forEach(function (q, i) {
    check("B " + id + " Q" + (i + 1) + ": 4 phuong an, dap an hop le, why co, phuong an khong trung",
      (q.o || []).length === 4 && q.a >= 0 && q.a < 4 && new Set(q.o).size === 4 && (q.why || "").length > 3,
      JSON.stringify(q).slice(0, 100));
  });
  (s.lines || []).forEach(function (ln, i) {
    const er = (ln.han.match(/儿/g) || []).length; // nhi hoa: 1 am tiet / 2 chu Han
    check("B " + id + " line" + (i + 1) + ": pinyin khop so chu Han" + (er ? " (nhi hoa)" : ""),
      syl(ln.py) === hanCt(ln.han) || syl(ln.py) === hanCt(ln.han) - er,
      ln.han + " | " + ln.py);
  });
  // SUA 28/11 v265: thi thu dung doan mock-only (ZH_MOCK_LISTEN), khong dung lai doan luyen tap — cau cua doan luyen tap KHONG vao mock nua; doan van nam trong ngan hang luyen tap (check ton tai + shape o tren).
  const mock = w.zhMockBuild(s.stage);
  const mq = mock.listen.qs;
  const inMock = (s.questions || []).every(function (q) { return mq.some(function (x) { return x.q === q.q; }); });
  const mockSegs = mock.listen.segments || [];
  check("B " + id + ": cau luyen tap khong vao mock HSK" + s.stage + ", mock dung doan mock-only (SUA 28/11 v265)", !inMock && mockSegs.length > 0 && mockSegs.every(function (sg) { return (sg.id || "").indexOf("zh-mock-") === 0; }));
});

/* ---- C. Shape Viet moi ---- */
const NEW_W = [
  ["v214-s4-w-suiran", "order"], ["v214-s4-w-budan", "order"],
  ["v214-s4-w-yuelaiyue", "order"], ["v214-s5-w-jiran", "order"]
];
NEW_W.forEach(function (t) {
  const x = (w.ZH_WRITE || []).find(function (v) { return v.id === t[0]; });
  check("C item Viet moi ton tai: " + t[0], !!x);
  if (!x) return;
  check("C " + t[0] + " kind=order, words khong trung, cau ghep dung",
    x.kind === "order" && Array.isArray(x.words) && x.words.length >= 5
    && new Set(x.words).size === x.words.length && (x.why || "").length > 3
    && x.words.join("").length > 0, x.words ? x.words.join("/") : "no words");
  const mq = w.zhMockBuild(x.stage).write.qs;
  const mine = mq.find(function (q) { return q.q && q.q.indexOf(x.words.join(" · ")) >= 0; });
  // SUA 03/12 v277: thi thu dung cau mock-only (ZH_MOCK_WRITE du so) — cau sap xep
  // luyen tap KHONG vao mock nua (nhu Nghe tu SUA 28/11 v265); mock Viết khop ngan
  // hang mock theo thu tu da kiem o pin test_v277_v14.js (75 checks). Chi khi mock
  // thieu so (fallback) cau luyen moi vao mock — hanh vi fallback giu nguyen o
  // zhMockBuild, khong doi o day.
  check("C " + t[0] + ": cau sap xep luyen tap KHONG vao mock HSK" + x.stage + " (SUA 03/12 v277: mock-only — ngan hang mock ZH_MOCK_WRITE du so nen cau luyen khong vao mock nua)", !mine);
  if (mine) check("C " + t[0] + ": MCQ sap xep co dap an dung la cau goc",
    mine.o[mine.a] === x.words.join(""), "got a=" + mine.a + " o=" + JSON.stringify(mine.o));
});
const es = (w.ZH_WRITE || []).find(function (v) { return v.id === "v214-s6-write-luan-treem"; });
check("C item luan HSK6 ton tai: v214-s6-write-luan-treem", !!es);
if (es) {
  check("C luan: kind=essay, stage=6, minChars=400", es.kind === "essay" && es.stage === 6 && es.minChars === 400);
  const pc = (es.passage || "").replace(/[^\u4e00-\u9fff]/g, "").length;
  const mc = (es.model || "").replace(/[^\u4e00-\u9fff]/g, "").length;
  check("C luan: doan doc 500-800 chu Han", pc >= 500 && pc <= 800, "got " + pc);
  check("C luan: bai mau 350-450 chu Han", mc >= 350 && mc <= 450, "got " + mc);
  check("C luan: du prompt/analysis/phrases/note", !!(es.prompt && es.analysis && (es.phrases || []).length >= 2 && es.note));
  const m6 = w.zhMockBuild(6);
  check("C luan: mock HSK6 Viet = 1 cau, kind=essay, co passage/model/minChars",
    m6.write.n === 1 && m6.write.qs[0] && m6.write.qs[0].kind === "essay"
    && (m6.write.qs[0].passage || "").length > 100 && m6.write.qs[0].minChars === 400
    && (m6.write.qs[0].model || "").length > 100,
    JSON.stringify(m6.write.qs[0] || {}).slice(0, 120));
}

/* ---- D. Khong vo ngan hang cu + khong co chuoi cam ---- */
[1, 2, 3].forEach(function (h) {
  const m = w.zhMockBuild(h), e = EXPECT[h];
  check("D HSK" + h + " khong doi (" + e[3] + " cau)", m.total === e[3]);
});
const sn1 = fs.readFileSync(path.join(__dirname, "snippet-1-listen.js"), "utf8");
const sn2 = fs.readFileSync(path.join(__dirname, "snippet-2-write.js"), "utf8");
check("D snippet khong chua chuoi cam (QT-09)", sn1.indexOf("Wav2Vec2") < 0 && sn2.indexOf("Wav2Vec2") < 0);
check("D khong co id moi trung voi ngan hang cu",
  NEW_L.concat(NEW_W.map(function (t) { return t[0]; }), ["v214-s6-write-luan-treem"]).every(function (id) {
    return (w.ZH_LISTENING || []).filter(function (x) { return x.id === id; }).length
      + (w.ZH_WRITE || []).filter(function (x) { return x.id === id; }).length === 1;
  }));

console.log("\n" + pass + " PASS, " + fail + " FAIL" + (failures.length ? " :: " + failures.join(" | ") : ""));
process.exit(fail ? 1 : 0);
