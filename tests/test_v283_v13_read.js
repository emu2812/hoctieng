// v283 V13 (§6.15-Đọc) — pin: 35 câu Đọc HSK mới vào ngân hàng LUYỆN.
// Chỉ đo, không sửa nội dung. Kiểm: bảng phủ 6 ô đạt đúng số mục tiêu;
// mọi mục mới có hskPart tường minh + stage đúng; mọi câu a trong khoảng o,
// why không rỗng, why chứa đáp án đúng; đáp án đúng runtime khớp đáp án
// trong file (không bị xoay); id không trùng; mục mới tự vào zhStageSeq.
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v283_v13_read.js [content-new.js]
// tại ~/workspace/ielts-rebuild/ — không đối số thì đo file nháp hiện tại.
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
const cnPath = process.argv[2] || path.join(DIR, "content-new.js");
const cnSrc = fs.readFileSync(cnPath, "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src);
  console.log("LOAD OK:", cnPath);
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const ZR = get("ZH_READING");
const PARTS = get("ZH_HSK_PARTS");

// ---------- 1. Số mục + id duy nhất ----------
check("SUA 30/12 v328: Doc 103->161 (+58 bai chặng 7); ZH_READING 89 -> 161 muc (SUA 21/12 v311: 97->103 do +6 bai Doc L-08; SUA 05/12 v283-tich-hop: 89+7 V13 +1 van hoa S4 s4-duanwujie)", ZR.length === 161, "got " + ZR.length);
const ids = ZR.map(x => x.id);
check("id khong trung", new Set(ids).size === ids.length);
const NEW = [
  { id: "v283-hsk1-r-p3-01", stage: 1, part: 3, nq: 5, ans: ["好的，你要什么样的笔？", "我要红笔。", "红笔三块钱，黑笔两块钱。", "给你。谢谢！", "再见！"] }, /* SUA 21/12 v311: Q2 ans bo 一支 theo quyet parent 06:47 21/12 (g2_zh_report.md §2.3: 支 THAY -> bo 一支; why moi khop dap an moi) */
  { id: "v283-hsk2-r-p3-01", stage: 2, part: 3, nq: 5, ans: ["去，我明天七点去学校。", "我坐公共汽车去。", "七点十分来。", "我六点半起床。", "好啊！明天早上七点，我们在学校门口见。"] },
  { id: "v283-hsk3-r-p2-01", stage: 3, part: 2, nq: 5, ans: ["做", "惊喜", "鸡蛋", "碗", "好吃"] },
  { id: "v283-hsk4-r-p1-01", stage: 4, part: 1, nq: 5, ans: ["跑步", "累", "终点", "全程", "坚持"] },
  { id: "v283-hsk6-r-p2-01", stage: 6, part: 2, nq: 5, ans: ["他对周围的一切都不熟悉。", "因为网上有很多免费的学习资源。", "这是因为温水能让身体慢慢醒过来。", "说错了也没有关系，不要害怕。", "现在很多人出门都选择骑共享单车。"] },
  { id: "v283-hsk6-r-p3-01", stage: 6, part: 3, nq: 5, ans: ["可是，一个人和孤单并不是一回事。", "独处的时候，我们也可以做很多有意思的事。", "这些看起来很简单的小事，却能让人觉得生活很美好。", "因为他们知道怎么跟自己相处。", "只有这样，我们才能在热闹和安静之间找到平衡。"] },
  { id: "v283-hsk6-r-p3-02", stage: 6, part: 3, nq: 5, ans: ["看到别人成功的时候，我们常常只看到结果，看不到他们走过的弯路。", "历史上很多成功的人，都经历过很多次失败。", "他说，每一次失败都让他离成功更近了一步。", "如果他失败一次就放弃了，世界可能会完全不一样。", "只有这样，失败才能变成走向成功的台阶。"] },
];
NEW.forEach(nw => {
  const items = ZR.filter(x => x.id === nw.id);
  check(nw.id + ": dung 1 muc", items.length === 1, "got " + items.length);
  if (items.length !== 1) return;
  const it = items[0];
  check(nw.id + ": hskPart tuong minh = " + nw.part, it.hskPart === nw.part, "got " + it.hskPart);
  check(nw.id + ": stage = " + nw.stage, it.stage === nw.stage, "got " + it.stage);
  check(nw.id + ": " + nw.nq + " cau", (it.questions || []).length === nw.nq, "got " + (it.questions || []).length);
  check(nw.id + ": text/pinyin/vi/note khong rong",
    [it.text, it.pinyin, it.vi, it.note].every(s => typeof s === "string" && s.trim().length > 0));
  (it.questions || []).forEach((q, i) => {
    const okA = Number.isInteger(q.a) && q.a >= 0 && q.a < (q.o || []).length;
    check(nw.id + " Q" + (i + 1) + ": 4 lua chon, a trong khoang", (q.o || []).length === 4 && okA, "o=" + (q.o || []).length + " a=" + q.a);
    check(nw.id + " Q" + (i + 1) + ": dap an dung runtime = dap an file", okA && q.o[q.a] === nw.ans[i], okA ? ("got " + q.o[q.a]) : "a ngoai khoang");
    check(nw.id + " Q" + (i + 1) + ": why khong rong + chua dap an dung",
      typeof q.why === "string" && q.why.trim().length > 0 && okA
        && q.why.indexOf(nw.ans[i].replace(/[。？！]+$/, "")) !== -1);
    // (Le nha: why trich cau dung KHONG kem dau 。 cuoi — nhu mock r6-03/05:
    // "..., 出门不方便 — nên câu sau..."; nen so sanh sau khi bo dau cuoi cau.)
    if (nw.part === 1 || nw.part === 2) {
      // Dien tu/cau: cau hoi phai co cho trong; P3 HSK6: cau hoi dang "第（n）处…"
      const hasBlank = (q.q || "").indexOf("___") !== -1 || (q.q || "").indexOf("______") !== -1;
      check(nw.id + " Q" + (i + 1) + ": cau hoi co cho trong", hasBlank, q.q);
    }
  });
  // zhStageSeq: muc moi tu vao lo trinh theo stage.
  let inSeq = false;
  try {
    const seq = w.eval("zhStageSeq(" + nw.stage + ")");
    inSeq = seq.some(s => s.target && s.target.lesson && s.target.lesson.type === "zhRead"
      && ZR[s.target.lesson.idx] && ZR[s.target.lesson.idx].id === nw.id);
  } catch (e) { inSeq = false; }
  check(nw.id + ": tu vao zhStageSeq(" + nw.stage + ")", inSeq);
});

// ---------- 2. Bang phu 6 o (bang ham that zhHskPartFor, nhu measure_v283c) ----------
const cells = {};
ZR.forEach(it => {
  const pi = w.eval("zhHskPartFor(\"read\", ZH_READING.find(function(x){return x.id===\"" + it.id + "\"}))");
  if (!pi) return;
  const k = "R" + pi.stage + "-P" + pi.part;
  cells[k] = cells[k] || { q: 0, qExp: 0 };
  cells[k].q += (it.questions || []).length;
  if (typeof it.hskPart === "number") cells[k].qExp += (it.questions || []).length;
});
const TARGETS = [
  ["R1-P3", 5, 5], ["R2-P3", 5, 5], ["R3-P2", 10, 10],
  ["R4-P1", 10, 10], ["R6-P2", 10, 10], ["R6-P3", 10, 10],
];
TARGETS.forEach(([k, want, wantExp]) => {
  const c = cells[k] || { q: 0, qExp: 0 };
  const exp = (PARTS.read[+k[1]] || {})[+k[4]] || [];
  check("O " + k + ": " + c.q + "/" + (exp[1] || "?") + " cau (tuong minh " + c.qExp + ")",
    c.q === want && c.qExp === wantExp, "got " + c.q + "/" + c.qExp);
});

// ---------- 3. Khong dong o khac: tong cau luyen Doc khong doi ngoai 35 cau moi ----------
// (So tong cau Doc truoc v283 = 89 muc; chi kiem tong so muc moi + 6 o tren;
//  o da du HSK2-P4 55 cau giu nguyen lam neo.)
const c24 = cells["R2-P4"] || { q: 0 };
check("Neo: o da du R2-P4 giu nguyen 55 cau", c24.q === 55, "got " + c24.q);

console.log("TOTAL: " + total + " | FAIL: " + fails);
process.exit(fails ? 1 : 0);
