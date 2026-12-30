// v283 §6.15-Nghe (05/12/2026): pin +75 cau Nghe HSK — chi do, khong sua noi dung.
// HSK5-P1 +20, HSK6-P1 +15, HSK6-P2 +15, HSK4-P2 +15, HSK3-P2 +10 (56 muc moi).
// Kiem: bang phu 5 o dat dung so muc tieu (bang zhHskPartFor that, nhu
// measure_v283c.js); moi muc moi co hskPart tuong minh + stage dung cap;
// moi cau co a trong khoang o + why khong rong + why trich loi thoai;
// moi luot thoai co han+py+vi; id khong trung; muc moi tu vao zhStageSeq;
// cac o khac khong doi (HSK5-P2 45, HSK6-P3 50).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v283_v13_listen.js [duong-dan content-new.js]
// tai ~/workspace/ielts-rebuild/ (mac dinh dung content-new.js cua nhap).
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const cnPath = process.argv[2] || path.join(DIR, "content-new.js");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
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
const ZL = get("ZH_LISTENING");
const PARTS = get("ZH_HSK_PARTS");

check("SUA 30/12 v328: Nghe 131->167 (+36 doan chặng 7); ZH_LISTENING tong 167 muc (SUA 21/12 v311: 127->131 do +4 doan Nghe L-08; SUA 05/12 v284: 125->127 do +2 doan; 69 cu + 56 moi + 2 moi)", ZL.length === 167, "got " + ZL.length);
const ids = ZL.map(x => x.id);
check("id khong trung trong toan bo ZH_LISTENING", new Set(ids).size === ids.length,
  "dup: " + ids.filter((id, i) => ids.indexOf(id) !== i).join(","));
const NEW = ZL.filter(x => (x.id || "").indexOf("v283-hsk") === 0);
check("dung 56 muc moi v283-hsk*", NEW.length === 56, "got " + NEW.length);

// ---------- 1. Bang phu 5 o bang zhHskPartFor that ----------
const cells = {};
ZL.forEach(it => {
  const pi = w.eval("zhHskPartFor(\"listen\", ZH_LISTENING.find(function(x){return x.id===\"" + it.id + "\"}))");
  if (!pi) return;
  const k = "L" + pi.stage + "-P" + pi.part;
  cells[k] = cells[k] || { q: 0, qExp: 0, items: 0 };
  cells[k].q += (it.questions || []).length;
  cells[k].items += 1;
  if (typeof it.hskPart === "number") cells[k].qExp += (it.questions || []).length;
});
const TARGET = { "L5-P1": [20, 20], "L6-P1": [15, 15], "L6-P2": [15, 15], "L4-P2": [15, 15], "L3-P2": [10, 10] };
Object.keys(TARGET).forEach(k => {
  const c = cells[k] || { q: 0, qExp: 0, items: 0 };
  const exp = (PARTS.listen[+k[1]][+k[4]] || [])[1];
  check("o " + k + ": " + c.q + "/" + exp + " cau, tuong minh " + c.qExp,
    c.q === TARGET[k][0] && c.qExp === TARGET[k][1],
    "got q=" + c.q + " qExp=" + c.qExp + " items=" + c.items);
});
// ---------- 2. Cac o khac khong doi ----------
check("o HSK5-P2 giu nguyen 45 cau", (cells["L5-P2"] || {}).q === 45, "got " + ((cells["L5-P2"] || {}).q));
check("o HSK6-P3 giu nguyen 50 cau", (cells["L6-P3"] || {}).q === 50, "got " + ((cells["L6-P3"] || {}).q));

// ---------- 3. Moi muc moi: hskPart + stage + hinh dang ----------
const CELL_ITEMS = { "5-1": 20, "6-1": 15, "6-2": 3, "4-2": 8, "3-2": 10 };
const CELL_Q = { "5-1": 20, "6-1": 15, "6-2": 15, "4-2": 15, "3-2": 10 };
const gotItems = {}, gotQ = {};
let badShape = [];
NEW.forEach(it => {
  const m = it.id.match(/^v283-hsk(\d)-l-p(\d)-(\d+)$/);
  if (!m) { badShape.push(it.id + ": id sai dang"); return; }
  const st = +m[1], pt = +m[2];
  if (it.stage !== st) badShape.push(it.id + ": stage " + it.stage + " != cap " + st);
  if (it.hskPart !== pt) badShape.push(it.id + ": hskPart " + it.hskPart + " != phan " + pt);
  if (!it.title || !it.topic) badShape.push(it.id + ": thieu title/topic");
  const k = st + "-" + pt;
  gotItems[k] = (gotItems[k] || 0) + 1;
  gotQ[k] = (gotQ[k] || 0) + (it.questions || []).length;
  // so luot thoai hop dang phan
  const turns = (it.lines || []).length;
  if (k === "5-1" && !(turns >= 2 && turns <= 4)) badShape.push(it.id + ": HSK5-P1 " + turns + " luot (can 2-4)");
  if (k === "6-1" && !(turns >= 3 && turns <= 4)) badShape.push(it.id + ": HSK6-P1 " + turns + " luot (can 3-4)");
  if (k === "6-2" && turns < 5) badShape.push(it.id + ": HSK6-P2 " + turns + " luot (can >=5)");
  if (k === "4-2" && !(turns >= 3 && turns <= 4)) badShape.push(it.id + ": HSK4-P2 " + turns + " luot (can 3-4)");
  if (k === "3-2" && !(turns >= 2 && turns <= 4)) badShape.push(it.id + ": HSK3-P2 " + turns + " luot (can 2-4)");
  // HSK6-P1 la doan van (1 nguoi dan chuyen); HSK6-P2 phong van (2 nguoi)
  if (k === "6-1" && new Set(it.lines.map(l => l.sp)).size !== 1) badShape.push(it.id + ": HSK6-P1 phai 1 giong ke");
  if (k === "6-2" && new Set(it.lines.map(l => l.sp)).size < 2) badShape.push(it.id + ": HSK6-P2 phai 2 giong");
  // HSK3-P2: 1 cau dung/sai 2 lua chon; HSK6-P2: 5 cau/muc; HSK4-P2: 1-2 cau/muc
  if (k === "3-2") {
    if (it.questions.length !== 1) badShape.push(it.id + ": HSK3-P2 phai 1 cau/muc");
    const q0 = it.questions[0];
    if (q0 && (q0.o.length !== 2 || q0.o[0] !== "Đúng" || q0.o[1] !== "Sai")) badShape.push(it.id + ": HSK3-P2 lua chon phai [Đúng,Sai]");
  }
  if (k === "6-2" && it.questions.length !== 5) badShape.push(it.id + ": HSK6-P2 phai 5 cau/muc");
  if (k === "4-2" && !(it.questions.length === 1 || it.questions.length === 2)) badShape.push(it.id + ": HSK4-P2 phai 1-2 cau/muc");
  if (k === "5-1" && it.questions.length !== 1) badShape.push(it.id + ": HSK5-P1 phai 1 cau/muc");
  if (k === "6-1" && it.questions.length !== 1) badShape.push(it.id + ": HSK6-P1 phai 1 cau/muc");
  // moi luot thoai co han+py+vi; moi cau co a trong khoang o + why khong rong + why trich loi thoai
  it.lines.forEach((ln, i) => {
    if (!ln.han || !ln.py || !ln.vi) badShape.push(it.id + ": line " + i + " thieu han/py/vi");
    if (!ln.sp) badShape.push(it.id + ": line " + i + " thieu sp");
  });
  it.questions.forEach((q, i) => {
    if (!q.q || !q.o || q.o.length < 2) badShape.push(it.id + ": Q" + i + " thieu q/o");
    if (!(q.a >= 0 && q.a < (q.o || []).length)) badShape.push(it.id + ": Q" + i + " a ngoai khoang o");
    if (!q.why) badShape.push(it.id + ": Q" + i + " why rong");
    else {
      // why phai trich dung loi thoai: chua 1 cum >=4 ky tu Han lay tu bat ky luot thoai nao
      const hit = it.lines.some(ln => {
        const h = ln.han;
        for (let s = 0; s + 4 <= h.length; s++) {
          if (q.why.indexOf(h.slice(s, s + 4)) !== -1) return true;
        }
        return false;
      });
      if (!hit) badShape.push(it.id + ": Q" + i + " why khong trich loi thoai");
    }
    if (q.o && new Set(q.o).size !== q.o.length) badShape.push(it.id + ": Q" + i + " lua chon trung nhau");
  });
});
Object.keys(CELL_ITEMS).forEach(k => {
  check("o " + k + ": " + (gotItems[k] || 0) + " muc moi / " + (gotQ[k] || 0) + " cau moi",
    gotItems[k] === CELL_ITEMS[k] && gotQ[k] === CELL_Q[k],
    "got muc=" + (gotItems[k] || 0) + " cau=" + (gotQ[k] || 0));
});
check("tong 75 cau moi", NEW.reduce((n, it) => n + (it.questions || []).length, 0) === 75,
  "got " + NEW.reduce((n, it) => n + (it.questions || []).length, 0));
check("hinh dang muc moi OK (hskPart/stage/luot thoai/why/a)", badShape.length === 0,
  badShape.slice(0, 10).join(" | "));

// ---------- 4. Muc moi tu vao zhStageSeq theo stage ----------
[3, 4, 5, 6].forEach(st => {
  const seq = w.eval("zhStageSeq(" + st + ")");
  const newNodes = seq.filter(s => s.target && s.target.lesson && s.target.lesson.type === "zhListen" &&
    (ZL[s.target.lesson.idx] || {}).id && ZL[s.target.lesson.idx].id.indexOf("v283-hsk") === 0);
  const expect = { 3: 10, 4: 8, 5: 20, 6: 18 }[st];
  check("zhStageSeq(" + st + "): " + newNodes.length + " nut Nghe moi (can " + expect + ")",
    newNodes.length === expect, "got " + newNodes.length);
});

// ---------- 5. Nhan phan dang hien thi dung ----------
check("nhan HSK5-P1 hien dung", w.eval("zhHskPartLabel(\"listen\",5,1,false)") === "HSK5 · Nghe Phần 1 — Nghe hội thoại ngắn (1 câu hỏi mỗi đoạn) (đề thật: 20 câu)",
  w.eval("zhHskPartLabel(\"listen\",5,1,false)"));
check("nhan HSK6-P2 hien dung", w.eval("zhHskPartLabel(\"listen\",6,2,false)") === "HSK6 · Nghe Phần 2 — Nghe phỏng vấn (3 bài × 5 câu) (đề thật: 15 câu)",
  w.eval("zhHskPartLabel(\"listen\",6,2,false)"));

console.log("\n" + total + " checks, " + fails + " FAIL");
process.exit(fails ? 1 : 0);
