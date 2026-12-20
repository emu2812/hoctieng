/* v214(a): Thi thu Doc IELTS — cau "Not Given" trong 3 bo IELTS_MOCKREAD_50/60/70.
   Truoc (v213): bo 50 TFNG 0/6/0, bo 60 TFNG 1/5/0, bo 70 TFNG 0/5/0 (True/False/Not
   Given); khong bo nao co dap an Not Given, khong bo nao co cau YNNG.
   Sau (v214a): thay 1-doi-1 10 cau TFNG False du bang cau moi tu soan (4 True + 6 NG):
   bo 50 TFNG 2/2/2, bo 60 TFNG 2/2/2, bo 70 TFNG 1/2/2; moi bo van 40 cau (13+13+14);
   pool readingMock 21 bai / 304 cau, TFNG pool 29/18/22, YNNG pool 6/7/7 khong doi.
   Kiem: so cau + phan bo dap an moi bo; shape cau TFNG; why co trich dan/chung cu;
   10 cau moi dung q/a, 10 cau cu bien mat; moi cau khac nguyen ven so voi ban v213;
   thi thu that qua buildMockRun moi moc 40 cau, NG-TF = 2; MC/MSEND khong dong.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v214_a_reading_ng.js
   tai ~/workspace/v214-work/ielts-ng/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/v214-work/ielts-ng";
/* P0-2 (19/12): config.js nap tu cay nhap (truoc day nap tu cay cu english-web-standalone).
   index/content van nap tu snapshot DIR theo thiet ke (so sanh truoc/sau v213),
   chi config.js doi sang cay nhap — config.js byte-identical giua 2 cay (kiem 19/12). */
const DRAFT = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(cnPath) {
  const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(DRAFT, "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(cnPath, "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__C = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__evalErr = evalErr;
  return w;
}
function distTF(list) { const d = [0, 0, 0]; list.filter(q => q.type === "TFNG").forEach(q => { if (typeof q.a === "number") d[q.a]++; }); return d; }
function flatSets(w) { const out = []; ["IELTS_MOCKREAD_50", "IELTS_MOCKREAD_60", "IELTS_MOCKREAD_70"].forEach(n => w.eval(n).forEach(r => (r.questions || []).forEach(q => out.push(q)))); return out; }

const wOld = loadWindow(path.join(DIR, "content-new.v213-orig.js"));
const wNew = loadWindow(path.join(DIR, "content-new.js"));
check("nap khong loi (ban v213 goc + ban sao v214a)", !wOld.__evalErr && !wNew.__evalErr, [wOld.__evalErr, wNew.__evalErr].join(" | "));

/* A1: moi bo 3 bai, 13+13+14 = 40 cau. */
const EXPECT_COUNTS = { IELTS_MOCKREAD_50: [13, 13, 14], IELTS_MOCKREAD_60: [13, 13, 14], IELTS_MOCKREAD_70: [13, 13, 14] };
let countBad = [];
Object.keys(EXPECT_COUNTS).forEach(n => {
  const s = wNew.eval(n);
  const ns = s.map(r => (r.questions || []).length);
  if (s.length !== 3 || JSON.stringify(ns) !== JSON.stringify(EXPECT_COUNTS[n])) countBad.push(n + ":" + JSON.stringify(ns));
});
check("A1 moi bo 3 bai, 13+13+14 = 40 cau", countBad.length === 0, countBad.join(" | "));

/* A2: phan bo TFNG moi bo. */
const d50 = distTF(flatSets(wNew).slice(0, 40)), d60 = distTF(wNew.eval("IELTS_MOCKREAD_60").reduce((a, r) => a.concat(r.questions || []), [])),
      d70 = distTF(wNew.eval("IELTS_MOCKREAD_70").reduce((a, r) => a.concat(r.questions || []), []));
check("A2a bo 50 TFNG [2,2,2] (True/False/Not Given)", JSON.stringify(d50) === "[2,2,2]", JSON.stringify(d50));
check("A2b bo 60 TFNG [2,2,2] (True/False/Not Given)", JSON.stringify(d60) === "[2,2,2]", JSON.stringify(d60));
check("A2c bo 70 TFNG [1,2,2] (True/False/Not Given)", JSON.stringify(d70) === "[1,2,2]", JSON.stringify(d70));
const d50old = distTF(wOld.eval("IELTS_MOCKREAD_50").reduce((a, r) => a.concat(r.questions || []), [])),
      d60old = distTF(wOld.eval("IELTS_MOCKREAD_60").reduce((a, r) => a.concat(r.questions || []), [])),
      d70old = distTF(wOld.eval("IELTS_MOCKREAD_70").reduce((a, r) => a.concat(r.questions || []), []));
check("A2d truoc: bo 50 [0,6,0], bo 60 [1,5,0], bo 70 [0,5,0] — dung nhu brief",
  JSON.stringify(d50old) === "[0,6,0]" && JSON.stringify(d60old) === "[1,5,0]" && JSON.stringify(d70old) === "[0,5,0]",
  JSON.stringify(d50old) + " " + JSON.stringify(d60old) + " " + JSON.stringify(d70old));

/* A3: 10 cau moi dung q/a; 10 cau cu bien mat. */
const NEW10 = [
  ["Bà Lan bắt đầu bán rau ở chợ này vào năm 2015.", 2],
  ["Minh đã khóc một chút sau lần ngã đầu tiên.", 0],
  ["Bố Minh đã mua chiếc xe đạp đỏ ở một cửa hàng trong thành phố.", 2],
  ["Thư viện tổ chức cuộc thi đọc hai lần một năm, người thắng cuộc nhận được một cuốn sách mới.", 0],
  ["Thành phố trả tiền công cho người dân địa phương giúp tưới cây non.", 2],
  ["Một cửa hàng nhỏ ở Hà Nội có thể bán hàng cho khách ở Cần Thơ qua mạng.", 0],
  ["Năm ngoái, số người mua sắm trực tuyến ở Việt Nam đã tăng gấp đôi.", 2],
  ["Một số văn phòng trống đã được chuyển thành căn hộ, trung tâm đào tạo và studio nhỏ.", 0],
  ["Một ngôn ngữ đã biến mất vào năm ngoái khi người nói cuối cùng của nó qua đời.", 2],
  ["Một thành phố ở châu Âu đã chi hơn 50 triệu đô la để xây bể chứa nước mưa ngầm.", 2]
];
const OLD10 = [
  "Bà Lan dùng loa để rao bán hàng.", "Minh bị thương nặng trong lần ngã đầu tiên.",
  "Bây giờ Minh đạp xe đến trường mà không đội mũ bảo hiểm.", "Thư viện không còn vấn đề gì nữa.",
  "Người dân địa phương không bao giờ giúp tưới cây non.",
  "Một cửa hàng nhỏ ở Hà Nội không thể bán cho khách ở Cần Thơ qua mạng.",
  "Các chuyên gia tin rằng mua sắm trực tuyến sẽ thay thế hoàn toàn cửa hàng truyền thống.",
  "Một công ty tiết kiệm tiền thuê văn phòng thì chắc chắn cũng giữ được tinh thần đội nhóm.",
  "Khi một ngôn ngữ biến mất, chỉ có từ ngữ bị mất.",
  "Những người ủng hộ cho rằng các biện pháp này đắt hơn việc xây lại cùng một khu dân cư sau mỗi trận lũ lớn."
];
const newQs = flatSets(wNew);
let newBad = [];
NEW10.forEach(([q, a]) => { const f = newQs.find(x => x.q === q); if (!f || f.a !== a || f.type !== "TFNG") newBad.push(q.slice(0, 30) + " a=" + (f && f.a)); });
check("A3a 10 cau moi co mat, dung type TFNG + dung a", newBad.length === 0, newBad.join(" | "));
const oldStill = OLD10.filter(q => newQs.some(x => x.q === q));
check("A3b 10 cau cu da bien mat khoi 3 bo", oldStill.length === 0, oldStill.join(" | "));

/* A4: shape + why cua MOI cau TFNG/YNNG trong 3 bo (17 cau: 10 moi + 7 cu giu lai). */
let shapeBad = [];
newQs.filter(q => q.type === "TFNG" || q.type === "YNNG").forEach(q => {
  const std = q.type === "TFNG" ? ["True", "False", "Not Given"] : ["Yes", "No", "Not Given"];
  const why = q.why || "";
  const ansWord = ["True", "False", "Not Given"][q.a];
  const whyOk = why.trim().length > 0 && (q.a === 2 ? why.indexOf("Not Given") >= 0 : q.a === 0 ? (why.indexOf("True") >= 0 || why.indexOf("Đúng") >= 0) : (why.indexOf("Sai") >= 0 || why.indexOf("False") >= 0));
  if (!q.q || q.type !== "TFNG" || JSON.stringify(q.o) !== JSON.stringify(std) || JSON.stringify(q.options) !== JSON.stringify(std) || typeof q.a !== "number" || q.a < 0 || q.a > 2 || !whyOk)
    shapeBad.push(q.q.slice(0, 40) + " a=" + q.a + " whyOk=" + whyOk);
});
check("A4 shape TFNG 3 bo: o=options=tap chuan, a 0..2, why khong rong + noi ro dap an", shapeBad.length === 0, shapeBad.join(" | "));

/* A5: 10 cau moi khong trung nhau, khong trung cau nao trong 3 bo, khong trung pool [0..11].
   (GHI CHU: cau MC chung "Thông điệp chính của bài là gì?" lap lai o 60[2]:13 va
   70[2]:13 — co san tu v213, khong phai do v214a, nam ngoai muc nay nen khong dem o day.) */
const seen = {}; let dupNew = 0;
NEW10.forEach(([q]) => { const n = newQs.filter(x => x.q === q).length; if (n !== 1) dupNew++; });
const pool011 = []; wNew.__C.readingMock.slice(0, 12).forEach(r => (r.questions || []).forEach(q => pool011.push(q.q)));
const dupPool = NEW10.filter(([q]) => pool011.indexOf(q) >= 0).map(([q]) => q.slice(0, 30));
check("A5 10 cau moi xuat hien dung 1 lan trong 3 bo, khong trung pool bai [0..11]", dupNew === 0 && dupPool.length === 0, "sai so lan: " + dupNew + " trung pool: " + dupPool.join("|"));

/* A6: moi cau khac trong 3 bo nguyen ven so voi v213 (q/type/a/o/options/why). */
const REPLACED = new Set(NEW10.map(([q]) => q).concat(OLD10));
let diffBad = [];
["IELTS_MOCKREAD_50", "IELTS_MOCKREAD_60", "IELTS_MOCKREAD_70"].forEach(n => {
  const o = wOld.eval(n), nw = wNew.eval(n);
  o.forEach((r, pi) => {
    (r.questions || []).forEach((oq, j) => {
      const nq = (nw[pi].questions || [])[j];
      if (REPLACED.has(oq.q) || REPLACED.has(nq.q)) return; // 10 vi tri thay
      if (!nq || oq.q !== nq.q || oq.type !== nq.type || oq.a !== nq.a || JSON.stringify(oq.o) !== JSON.stringify(nq.o) || JSON.stringify(oq.options) !== JSON.stringify(nq.options) || oq.why !== nq.why)
        diffBad.push(n + "[" + pi + "]:" + j);
    });
  });
});
check("A6 110 cau khong thay nguyen ven (q/type/a/o/options/why) so voi v213", diffBad.length === 0, "lech " + diffBad.slice(0, 5).join(","));

/* A7: MC/MSEND moi bo khong dong (so luong + phan bo a). */
function typeCount(list, t) { return list.filter(q => q.type === t).length; }
const mcBad = [];
[["IELTS_MOCKREAD_50", 30, 4], ["IELTS_MOCKREAD_60", 28, 6], ["IELTS_MOCKREAD_70", 30, 5]].forEach(([n, mc, ms]) => {
  const o = wOld.eval(n).reduce((a, r) => a.concat(r.questions || []), []);
  const nw = wNew.eval(n).reduce((a, r) => a.concat(r.questions || []), []);
  if (typeCount(nw, "MC") !== mc || typeCount(nw, "MSEND") !== ms ||
      JSON.stringify(o.filter(q => q.type === "MC").map(q => q.a)) !== JSON.stringify(nw.filter(q => q.type === "MC").map(q => q.a)))
    mcBad.push(n);
});
check("A7 MC/MSEND moi bo khong dong (50: 30/4, 60: 28/6, 70: 30/5; a cua MC giong het)", mcBad.length === 0, mcBad.join(" | "));

/* A8: readingMock[12..20] dong bo voi IELTS_MOCKREAD (cung object sau push). */
let syncBad = [];
["IELTS_MOCKREAD_50", "IELTS_MOCKREAD_60", "IELTS_MOCKREAD_70"].forEach((n, si) => {
  wNew.eval(n).forEach((r, pi) => {
    const rm = wNew.__C.readingMock[12 + si * 3 + pi];
    if (!rm || rm.title !== r.title || JSON.stringify(rm.questions) !== JSON.stringify(r.questions)) syncBad.push(n + "[" + pi + "]");
  });
});
check("A8 readingMock[12..20] dong bo IELTS_MOCKREAD (sua literal la cap nhat ca hai)", syncBad.length === 0, syncBad.join(" | "));

/* A9: pool + thi thu that. */
const rm = wNew.__C.readingMock;
const rmQs = rm.reduce((a, r) => a + (r.questions || []).length, 0);
check("A9a pool readingMock 21 bai / 304 cau (khong doi)", rm.length === 21 && rmQs === 304, rm.length + "/" + rmQs);
const allQ = []; rm.forEach(r => (r.questions || []).forEach(q => allQ.push(q)));
check("A9b TFNG pool [29,18,22] (n=69)", JSON.stringify(distTF(allQ)) === "[29,18,22]", JSON.stringify(distTF(allQ)));
const dYN = [0, 0, 0]; allQ.filter(q => q.type === "YNNG").forEach(q => dYN[q.a]++);
check("A9c YNNG pool [6,7,7] khong doi; 3 bo mock 0 cau YNNG", JSON.stringify(dYN) === "[6,7,7]" && newQs.filter(q => q.type === "YNNG").length === 0, JSON.stringify(dYN));
let mockBad = [];
["4.5", "5.5", "6.5", "7.5"].forEach(m => {
  const mr = wNew.eval("buildMockRun(" + JSON.stringify(m) + ")");
  const qs = mr.read.passages.reduce((a, r) => a.concat(r.questions || []), []);
  const ngTF = qs.filter(q => q.type === "TFNG" && q.a === 2).length;
  const d = distTF(qs);
  const want = m === "7.5" || m === "6.5" ? "[1,2,2]" : "[2,2,2]";
  if (mr.read.n !== 40 || mr.read.passages.length !== 3 || ngTF !== 2 || JSON.stringify(d) !== want)
    mockBad.push(m + ": n=" + mr.read.n + " NG-TF=" + ngTF + " TFNG=" + JSON.stringify(d));
});
check("A9d thi thu 4 moc: Doc 40 cau, NG-TF = 2, TFNG 50/60 [2,2,2], 70 [1,2,2]", mockBad.length === 0, mockBad.join(" | "));

console.log("==== v214(a) reading NG: PASS " + (total - fails) + " / FAIL " + fails + " (total " + total + ") ====");
console.log("   TFNG bo 50 " + JSON.stringify(d50) + " | bo 60 " + JSON.stringify(d60) + " | bo 70 " + JSON.stringify(d70));
if (fails) process.exit(1);
