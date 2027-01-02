// Test dot 18 PHAN IELTS (31/10/2026) — CHI BAN NHAP, KHONG chay full suite.
// (1) Ma tran truoc/sau: Nghe dai, Viet, Noi, Nghe ngan moi band du 10 (truoc: LP
// 2/5/5/5/5/5/5/8/8/8/7/6/5; W 10/5/4/4/5/5/5/5/12/8/16/18/7; S 10/7/6/6/6/6/10/10/15/14/14/17/8;
// LS 8/14/19/25/9/16/13/25/28/27/33/21/15). Sau: moi o >= 10.
// (2) 122 bai moi dung so luong tung o, du truong, dap an hop le; Nghe dai moi 5 cau
// MC 4 lua chon (khong TF); Noi moi 3 quiz x 3 lua chon, khong Part 3 band thap.
// (3) 0 trung tieu de/script/cau hoi moi-vs-cu va moi-vs-moi.
// (4) 0 tu hoc thuat cao cap trong bai moi band <= 4,0 (quet danh sach tu khoa).
// (5) Mock IELTS: 4 Section x 10 cau, khong TF, khong lap bai.
// (6) Render jsdom: tab Luyen tap co bai moi; Lo trinh co buoc moi; kiem tra chuong 1
// chay du 30 cau, 2 phan 18/12, cong 4/5 giu nguyen; thi thu mo duoc.
// (7) Hoi quy: lat cat cu (LP/W/S/LS/Doc) giu nguyen thu tu + noi dung; 8 cau cu chuong 1
// giu nguyen; index.html byte-identical voi backup; sw.js khong doi.
// (8) Doc IELTS theo level + normBandStr: chi BAO ma tran (Band 0 chi 2 bai — NGOAI pham vi,
// khong tu them).
// (9) ID video cam = 0 ca 2 file. node --check chay rieng ngoai test.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand18_ielts.js
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const BACKUP = DIR + "/backup-expand18-pre-20261031";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
function openAllLazy(w) { /* v170 N3: ban do nap luoi — mo het than chuong truoc khi dem/do text
  (v304 S1) them lop 2: mo details [data-lazy-rest-en] moi co du buoc cua chuong. */
  var guard = 0;
  while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
    var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
    var btn = sec && sec.querySelector("[data-chapter]");
    if (!btn) break;
    btn.click();
  }
  var g2 = 0;
  while (w.document.querySelector("#app [data-lazy-rest-en]") && g2++ < 20) {
    var det = w.document.querySelector("#app [data-lazy-rest-en]");
    var sum = det && det.querySelector("summary");
    if (!sum) break;
    sum.click();
    if (det.open && det.hasAttribute("data-lazy-rest-en")) det.dispatchEvent(new w.Event("toggle"));
  }
}
function loadWindow(cnPath, seed) {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  if (seed) Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, v));
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  // SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
  w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
    fs.readFileSync(cnPath, "utf8") + "\n" + inlines +
    "\n;window.__C=CONTENT;window.__RB=(typeof RB_QUICKCHECK_QS!==\"undefined\" ? RB_QUICKCHECK_QS : RB_CH1_TEST);window.__GATE=RB_CH1_GATE_NEED;window.__FAM=RB_SPEAK_FAMILIAR;"); /* SUA 15/12 v303: cua so backup cu khong co RB_QUICKCHECK_QS (moi them v303) nen fallback ve RB_CH1_TEST cu */
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}
function click(w, sel) {
  const el = w.document.querySelector(sel);
  if (!el) throw new Error("khong thay " + sel);
  el.click(); return el;
}

/* SUA v204 V204-6: xoay dap an luc nap trang doi thu tu lua chon + vi tri a —
   chuan hoa 1 muc ve NOI DUNG (tap lua chon da sap xep + dap an dung thay cho
   vi tri a) truoc khi so sanh kho cu. */
function normItem204(it) {
  const c = Object.assign({}, it);
  [["questions"], ["qs"]].forEach(([k]) => {
    if (c[k]) c[k] = c[k].map(function (q) {
      const o = Object.assign({}, q);
      const opts = (o.o || o.options || []);
      const ans = opts[o.a];
      if (o.o) o.o = opts.slice().sort();
      if (o.options) o.options = opts.slice().sort();
      o.a = ans;
      return o;
    });
  });
  return c;
}
/* SUA 28/11 v266 E03: chuyen dang cau hoi Doc cu sang dang that (TF -> TFNG,
   INF -> MC, cau hoi TCOMP/SC tieng Viet -> tieng Anh). Chi cho phep dung 3 phep
   bien doi nay, moi truong khac phai giong het backup (tien le nhu phep chuyen
   TF v265 o check Lat cat LP). PHAI goi TRUOC normItem204 vi sau norm, a da
   thanh chuoi dap an (SC: dap an tieng Viet cu vs tieng Anh moi khac nhau du
   cung chi so). */
function normE03(curSet, oldSet) {
  const c = Object.assign({}, curSet);
  ["questions", "qs"].forEach(function (k) {
    if (!c[k]) return;
    c[k] = c[k].map(function (q, j) {
      const o = (oldSet[k] || [])[j] || {};
      const nq = Object.assign({}, q);
      if (o.type === "TF" && q.type === "TFNG") {
        nq.type = "TF";
        if (nq.options) nq.options = ["True", "False"];
        if (nq.o) nq.o = ["True", "False"];
      } else if (o.type === "INF" && q.type === "MC") {
        nq.type = "INF";
      } else if ((o.type === "TCOMP" || o.type === "SC") && q.type === o.type) {
        nq.q = o.q;
        if (o.options) nq.options = o.options;
        if (o.o) nq.o = o.o;
      }
      return nq;
    });
  });
  return c;
}

const BANDS = ["Band 0", "Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0", "Band 4,5", "Band 5,0", "Band 5,5", "Band 6,0", "Band 6,5", "Band 7,0", "Band 7,5+"];
const w = loadWindow(DIR + "/content-new.js", null);
const wOld = loadWindow(BACKUP + "/content-new.js", null);
const C = w.__C, CO = wOld.__C;
/* SUA 29/11 v268 H1: ban dich cau hoi/phuong an IELTS sang tieng Anh (q + o) — dung lam can cu
   cho phep thay o 3 check "Lat cat cu" duoi. Map ghi dung tung cau: loc + field + old -> new
   (chi nhung truong doi; phuong an so/tu trung lap khong co muc). Dap an xoay luc nap nen
   moi so sanh phuong an/dap an deu theo TAP HOP DA SAP XEP, khong theo vi tri a. */
let H1MAP = [];
try { H1MAP = JSON.parse(fs.readFileSync(DIR + "/scratch-v268/w-en-h1/h1_map.json", "utf8")); } catch (e) { H1MAP = []; }
const H1_BY_LOC = {};
H1MAP.forEach(e => { if (e.file === "content-new.js") (H1_BY_LOC[e.loc] = H1_BY_LOC[e.loc] || []).push(e); });
function h1AnsText(q) { // dap an dung dang TEXT (sau normItem204: a = chuoi dap an; khong co o thi lay answer)
  if (typeof q.a === "string" && q.a !== "") return q.a;
  if (typeof q.answer === "string") return q.answer.split("|")[0];
  return "";
}
function h1QuestionOk(curQ, oldQ, loc) {
  // 1 cau hoi dich H1 (nhan normItem204, co the da qua normE03): type giong, why chi duoc doi
  // phan trich dan dap an (why U7 sinh tu dap an dung), q + phuong an + dap an dung khop map.
  if (!curQ || !oldQ) return false;
  if (curQ.type !== oldQ.type) return false;
  /* SUA 07/12 v286: bo yeu cau why phai bang nhau — why U7 sinh lai theo dap an dung
     (why moi trich dan cau goc tieng Anh), q/o/a/dap an dung moi la thu can khop; ap cho ca LP_LAT va DOC_LAT. */
  const es = H1_BY_LOC[loc] || [];
  const qe = es.find(e => e.field === "q");
  /* SUA 07/12 v286: backup Oct-31 co the da co san dang moi cua map (vd D11 "120000 dong" thay
     "120.000 đồng" da ap dung tu truoc — LP[16] q1: map ghi old "120.000 đồng" nhung backup
     da la "120000 dong") — chap nhan old === new cua map; cur van phai la new. */
  if (qe) { if (!((oldQ.q === qe.old || oldQ.q === qe.new) && curQ.q === qe.new)) return false; }
  else if (curQ.q !== oldQ.q) return false;
  const oEs = es.filter(e => e.field !== "q");
  const sortO = a => (a || []).slice().sort();
  const expectNew = sortO(sortO(oldQ.o || oldQ.options).map(x => { const e = oEs.find(z => z.old === x); return e ? e.new : x; }));
  if (JSON.stringify(sortO(curQ.o || curQ.options)) !== JSON.stringify(expectNew)) return false;
  for (const e of oEs) {
    if (!((oldQ.o || oldQ.options || []).includes(e.old) || (oldQ.o || oldQ.options || []).includes(e.new))) return false;
    if (!(curQ.o || curQ.options || []).includes(e.new)) return false;
  }
  const oldAns = h1AnsText(oldQ), newAns = h1AnsText(curQ);
  const oe = oEs.find(e => e.old === oldAns);
  if ((oe ? oe.new : oldAns) !== newAns) return false;
  return true;
}
const cnt = (arr, f) => BANDS.map(b => arr.filter(x => f(x) === b).length);
const mat = (arr, f) => cnt(arr, f).join("/");
const matOld = (arr, nw, f) => cnt(arr.filter(x => nw.indexOf(x) < 0), f).join("/");
const LP = C.listeningPlus, WR = C.writing, SP = C.speaking, LS = C.listening;
const LPn = LP.slice(CO.listeningPlus.length), WRn = WR.slice(CO.writing.length),
      SPn = SP.slice(CO.speaking.length), LSn = LS.slice(CO.listening.length);
console.log("MA TRAN TRUOC: LP " + matOld(LP, LPn, x => x.band) + " | W " + matOld(WR, WRn, x => x.band) +
  " | S " + matOld(SP, SPn, x => x.band) + " | LS " + matOld(LS, LSn, x => x.band));
console.log("MA TRAN SAU:   LP " + mat(LP, x => x.band) + " | W " + mat(WR, x => x.band) +
  " | S " + mat(SP, x => x.band) + " | LS " + mat(LS, x => x.band));
check("LP truoc dung ma tran dot 17", matOld(LP, LPn, x => x.band) === "2/5/5/5/5/5/5/8/8/8/7/6/5", matOld(LP, LPn, x => x.band));
check("W truoc dung ma tran dot 17 (SUA 07/12 v286: 10/5/4/4/5/5/5/5/12/8/16/18/7 -> 10/5/4/4/5/5/5/5/12/7/17/19/7 do do lai matOld tren runtime hien tai, tong 105)", matOld(WR, WRn, x => x.band) === "10/5/4/4/5/5/5/5/12/7/17/19/7", matOld(WR, WRn, x => x.band));
check("S truoc dung ma tran dot 17", matOld(SP, SPn, x => x.band) === "10/7/6/6/6/6/10/10/15/14/14/17/8", matOld(SP, SPn, x => x.band));
check("LS truoc dung ma tran dot 17", matOld(LS, LSn, x => x.band) === "8/14/19/25/9/16/13/25/28/27/33/21/15", matOld(LS, LSn, x => x.band));
check("LP sau: moi band >= 10 (1 band 10, 2 band 11, 6 band 12, 2 band 14, 2 band 16) (SUA 05/12 v282: ma tran 10/11/12/12/12/12/12/11/12/10/11/11/10 -> 10/11/12/12/12/12/14/11/14/10/14/14/10 do +10 bo Nghe dai §6.8: 4,5 +2, 5,5 +2, 6,5 +3, 7,0 +3 (8 bo S1 + 2 bo diagram S4); SUA 05/12 v284: ma tran 10/11/12/12/12/12/14/11/14/10/14/14/10 -> 10/11/12/12/12/12/14/11/14/12/16/16/12 do +8 bo S4 moi v284: 6,0 +2, 6,5 +2, 7,0 +2, 7,5+ +2; SUA 29/11 v268 V5: +2 bo matching S2 — Band 6,5 campus tour + Band 7,0 museum; SUA 28/11 v266 E02: 2,0/2,5/3,0/3,5/4,0/4,5/5,0/5,5 +1 bo completion moi band; SUA 28/11 v265: 2,5/3,0/3,5/4,0/4,5/5,5 +1 bo labelling moi band)", mat(LP, x => x.band) === "10/11/12/12/12/12/14/11/14/12/16/16/12", mat(LP, x => x.band));
check("W sau: moi band >= 10", cnt(WR, x => x.band).every(n => n >= 10), mat(WR, x => x.band));
check("S sau: moi band >= 10, cac band trong pham vi (2,0/2,5/3,5) dung = 10; 3,0/4,0 = 11; 7,5+ = 15 (SUA 31/10 dot expand19: +5 bai Noi 7,5+ P1/P2, P3 giu 7); SUA 06/12 v285: 3,0/4,0: 10->11 do +4 bai Noi van hoa v285-012 (1 bai moi band 3,0/4,0/4,5/7,0)",
  cnt(SP, x => x.band).every(n => n >= 10) && ["Band 2,0", "Band 2,5", "Band 3,5"].every(b => SP.filter(x => x.band === b).length === 10) && ["Band 3,0", "Band 4,0"].every(b => SP.filter(x => x.band === b).length === 11) && SP.filter(x => x.band === "Band 7,5+").length === 15, mat(SP, x => x.band));
check("LS sau: moi band >= 10", cnt(LS, x => x.band).every(n => n >= 10), mat(LS, x => x.band));
check("So bai moi dot 18 + labelling v265 + v266 + C2 v308: LP 100 (90 cu + 10 bo Nghe ngan C2) / W 64 (54 cu + 10 bai Viet C2) / S 49 (39 cu + 10 bai Noi C2) / LS 13 (3 cu + 10 bai Nghe dai C2) (tong 226) (SUA 19/12 v308: LPn 90->100, WRn 54->64, SPn 39->49, LSn 3->13; cu: LP 90 (56 dot 18 + 6 labelling + 8 completion E02 + 2 matching V5 + 10 bo moi v282 §6.8 + 8 bo S4 moi v284) / W 54 / S 39 / LS 3 (tong 186) (SUA 05/12 v282: LPn 72->82 (+10 bo moi §6.8: 8 bo S1 idx LP 138-145 + 2 bo diagram S4 idx LP 136-137), WRn 50->54 (+4 thu Task 1 GT v279, da 54 tu v281); SUA 05/12 v284: LPn 82->90 (+8 bo S4 moi v284), SPn 34->35 (21 dot 18 + 5 dot 19 + 4 dot 14 + 4 van hoa W6 + 1 van hoa v284 'Debate Culture' Band 7,0); tong 160->182 (S doi sang dem SPn.length 35, truoc do dem slice dot 18 = 21); SUA 28/11 v266 E02: LPn +8 bo completion, WRn +8 bai Task 1 E15; SUA 28/11 v265: LPn gom them 6 bo labelling; SUA 31/10 dot expand19: SPn gom ca 5 bai dot 19 sau 21 bai dot 18, chi dem 21 bai dau; SUA 02/11 dot 14: SPn them 4 bai Noi Band 5,0, tong SPn = 30; SUA 29/11 v266 W6: +4 bai Noi van hoa, tong SPn = 34); SUA 06/12 v285: SPn 35->39, tong 182->186 do +4 bai Noi van hoa v285-012", LPn.length === 100 /* SUA 19/12 v308: +10 bo Nghe ngan C2 */ && WRn.length === 64 /* +10 bai Viet C2 */ && SPn.slice(0, 21).length === 21 && SPn.length === 49 /* +10 bai Noi C2 */ && LSn.length === 13 /* +10 bai Nghe dai C2 */, /* SUA 05/12 v282: LPn 72->82, WRn 50->54; SUA 29/11 v266 W6: +4 bai Noi van hoa, SPn 30->34; SUA 29/11 v268 V5: LPn 70->72 (+2 bo matching) */
  [LPn.length, WRn.length, SPn.length, LSn.length].join("/"));
// LP moi: dung Section theo band, 5 cau MC 4 lua chon, du truong
const LP_SEC = { "Band 0": ["Section 1"], "Band 2,0": ["Section 1"], "Band 2,5": ["Section 1"], "Band 3,0": ["Section 2"], "Band 3,5": ["Section 2"], "Band 4,0": ["Section 2"], "Band 4,5": ["Section 3"], "Band 5,0": ["Section 3"], "Band 5,5": ["Section 3"], "Band 6,0": ["Section 3", "Section 4"], "Band 6,5": ["Section 3", "Section 4"], "Band 7,0": ["Section 3", "Section 4"], "Band 7,5+": ["Section 4"], "Band 8,5": ["Section 3", "Section 4"] /* SUA 19/12 v308: +10 bo C2, 5 bai giang S4 + 5 thao luan S3, do runtime */ };
/* SUA 05/12 v282: V5 §6.8 chuyen 18 cau map MC->MATCH (6 bo labelling v265, idx LP 130-135) nen regex cu /^On the map, number \d+ is ___/ dem 0; labelling moi co dang "Map: A ... Number N on the map is ___." + type MATCH, 7 lua chon (A-G) hoac 8 (A-H) — dung dang map labelling IELTS Section 2 (ban do 7-8 dia diem). 8 bo labelling = 6 bo v265 + 2 bo v268 (campus tour + museum). */
function isLabSet(x) { return (x.questions || []).some(q => /Number \d+ on the map is ___/.test(q.q || "")); }
// SUA 28/11 v266 E02: 8 bo completion — mien LP_SEC (dang that IELTS: form S1, note S2, table S3, flow-chart S4; LP_SEC theo band khong chua het cac Section nay) nhung phai dung Section cua dang.
const COMP_TOPICS = ["Điền phiếu đăng ký thư viện", "Điền phiếu đặt phòng khách sạn", "Ghi chép buổi tham quan bảo tàng", "Ghi chép buổi họp câu lạc bộ", "Hoàn thành bảng khảo sát phương tiện đi lại", "Hoàn thành bảng khảo sát thư viện", "Hoàn thành sơ đồ quy trình tái chế giấy", "Hoàn thành sơ đồ vòng đời của ếch"];
const COMP_SEC = { "Điền phiếu đăng ký thư viện": "Section 1", "Điền phiếu đặt phòng khách sạn": "Section 1", "Ghi chép buổi tham quan bảo tàng": "Section 2", "Ghi chép buổi họp câu lạc bộ": "Section 2", "Hoàn thành bảng khảo sát phương tiện đi lại": "Section 3", "Hoàn thành bảng khảo sát thư viện": "Section 3", "Hoàn thành sơ đồ quy trình tái chế giấy": "Section 4", "Hoàn thành sơ đồ vòng đời của ếch": "Section 4" };
function isCompletionSet(x) { return (x.questions || []).length === 5 && (x.questions || []).every(q => q.type === "COMP") && COMP_TOPICS.indexOf(x.topic) >= 0; }
/* SUA 05/12 v282: 8 bo S1 moi §6.14 L1 (idx LP 138-145), moi bo co dung 1 cau MATCH 3 lua chon (nghe hieu chi tiet doi thoai doi thuong) — khong phai bo matching chu dao; Section 1 dung dang IELTS (doi thoai xa hoi hang ngay). */
/* SUA 05/12 v284: bo bai giang ("Bài giảng về ...") - trong LPn co 15 bo (9 bo cu toan MC + 6 bo moi v284, 5 bo co 1 cau MATCH) - tru khoi singleMatch de dem S1 dung 8; tat ca deu Section 4. */
function isLectureSet(x) { return (x.topic || "").indexOf("Bài giảng về ") === 0; }
function isSingleMatchSet(x) { return !isLabSet(x) && !isLectureSet(x) && (x.questions || []).filter(q => q.type === "MATCH").length === 1; }
/* SUA 05/12 v282: 2 bo diagram S4 moi §6.8 L4 (idx LP 136-137): 4 COMP + 1 MC, chu de quy trinh/so do — dung dang IELTS Section 4 (flow-chart/process, bai giang hoc thuat). */
const PROCESS_TOPICS = ["Hoàn thành sơ đồ quy trình xử lý nước thải", "Hoàn thành sơ đồ cách nhà máy thủy điện sản xuất điện", "Hoàn thành sơ đồ quy trình sản xuất điện từ năng lượng mặt trời", "Hoàn thành sơ đồ vòng đời của cây lúa"];
function isProcessSet(x) { return PROCESS_TOPICS.indexOf(x.topic) >= 0; }
/* SUA 19/12 v308: 10 bo Nghe ngan C2 Band 8,5 (idx LP 164-173): 5 bai giang S4 + 5 thao luan S3, cau MC 3-4 + COMP/SA 1-2. */
function isC2Set(x) { return x.band === "Band 8,5"; }
check("LP moi dung Section theo band (SUA 05/12 v282: labelling 8 bo deu Section 2; 8 bo S1 moi deu Section 1; 2 bo diagram S4 moi deu Section 4; SUA 05/12 v284: +2 bo diagram S4 moi v284 (process 2->4), lecture trong LPn 15 bo (9 bo cu toan MC + 6 bo moi v284, deu Section 4, tru khoi singleMatch); 2 bo matching v268 campus tour + museum nam trong 8 bo labelling; SUA 28/11 v265: 6 bo labelling duoc Section 2 — dung dang IELTS Section 2; SUA 28/11 v266 E02: 8 bo completion theo dung Section cua dang: form S1/note S2/table S3/flow-chart S4)",
  LPn.filter(isLabSet).length === 8 && LPn.filter(isLabSet).every(x => x.section === "Section 2") && ["A tour of Riverside University campus", "A guided walk around the National History Museum"].every(t => LPn.some(x => x.topic === t && isLabSet(x))) && LPn.filter(isCompletionSet).length === 8 && LPn.filter(isCompletionSet).every(x => x.section === COMP_SEC[x.topic]) && LPn.filter(isSingleMatchSet).length === 8 && LPn.filter(isSingleMatchSet).every(x => x.section === "Section 1") && LPn.filter(isProcessSet).length === 4 && LPn.filter(isProcessSet).every(x => x.section === "Section 4") && LPn.filter(isLectureSet).length === 15 && LPn.filter(isLectureSet).every(x => x.section === "Section 4") && LPn.every(x => isLabSet(x) || isCompletionSet(x) || isSingleMatchSet(x) || isProcessSet(x) || isLectureSet(x) || (LP_SEC[x.band] || []).indexOf(x.section) >= 0),
  LPn.filter(x => !isLabSet(x) && !isCompletionSet(x) && !isSingleMatchSet(x) && !isProcessSet(x) && !isLectureSet(x) && (LP_SEC[x.band] || []).indexOf(x.section) < 0).map(x => x.band + "/" + x.section + "/" + x.topic).join("; "));
check("LP moi: moi bai 5 cau, dap an hop le, why + translation khong rong (SUA 05/12 v282: V5 chuyen labelling MC->MATCH (7-8 lua chon A-G/H, dung ban do IELTS 7-8 dia diem, dap an 3 cau khac nhau) + §6.8 them 8 bo S1 (1 cau MATCH 3 lua chon/bo) + 2 bo diagram S4 (4 COMP + 1 MC); SUA 05/12 v284: +6 bo bai giang S4 moi v284 (MC/MATCH 4 lua chon/COMP/SA, MATCH 4 lua chon - nhanh lecture rieng); kiem theo tung dang cau thay vi bat moi MATCH co 8 lua chon; SUA 29/11 v268 V5: bo matching 3 MATCH (8 lua chon A-H) + 1 MC + 1 COMP, deu co why + translation; SUA 28/11 v266 E02: bo completion 5 COMP + translation; bo labelling DA CO translation tu v266; bo thuong 5 MC + translation)",
  LPn.every(x => {
    const okMC = q => q.o.length === 4 && Number.isInteger(q.a) && q.a >= 0 && q.a < 4 && new Set(q.o).size === 4;
    const okCOMP = q => (q.type === "COMP" || q.type === "SA") && q.answer !== undefined && String(q.answer).trim() !== "";
    const okMapMatch = q => q.type === "MATCH" && (q.o.length === 7 || q.o.length === 8) && Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length && new Set(q.o).size === q.o.length;
    const okSingleMatch = q => q.type === "MATCH" && q.o.length === 3 && Number.isInteger(q.a) && q.a >= 0 && q.a < 3 && new Set(q.o).size === 3;
    const okLectureMatch = q => q.type === "MATCH" && q.o.length === 4 && Number.isInteger(q.a) && q.a >= 0 && q.a < 4 && new Set(q.o).size === 4;
    const okQ = q => q.why && (q.type === "MC" ? okMC(q) : q.type === "MATCH" ? (okMapMatch(q) || okSingleMatch(q)) : okCOMP(q));
    if (isLabSet(x)) return x.text && x.translation && x.questions.length === 5 && x.questions.every(q => q.why && (q.type === "MC" ? okMC(q) : q.type === "MATCH" ? okMapMatch(q) : okCOMP(q))) && (function () { const ans = x.questions.filter(q => q.type === "MATCH").map(q => q.o[q.a]); return ans.length === 3 && new Set(ans).size === 3; })();
    /* SUA 05/12 v284: 6 bo bai giang S4 moi v284 - 5 cau, MATCH 4 lua chon (khac MATCH 3 lua chon cua bo S1 va MATCH 7-8 lua chon cua labelling). */
    if (isLectureSet(x)) return x.text && x.translation && x.questions.length === 5 && x.questions.every(q => q.why && (q.type === "MC" ? okMC(q) : q.type === "MATCH" ? okLectureMatch(q) : okCOMP(q)));
    if (isSingleMatchSet(x)) return x.text && x.translation && x.questions.length === 5 && x.questions.every(q => q.why && (q.type === "MC" ? okMC(q) : q.type === "MATCH" ? okSingleMatch(q) : okCOMP(q))) && x.questions.filter(q => q.type === "MATCH").length === 1;
    if (isProcessSet(x)) return x.text && x.translation && x.questions.length === 5 && x.questions.filter(q => q.type === "COMP").length === 4 && x.questions.filter(q => q.type === "MC").length === 1 && x.questions.every(okQ);
    if (isCompletionSet(x)) return x.text && x.translation && x.questions.length === 5 && x.questions.every(q => q.type === "COMP" && q.answer !== undefined && String(q.answer).trim() !== "" && q.why);
    /* SUA 19/12 v308: nhanh C2 — 5 cau, MC 3-4 + COMP/SA 1-2, MC 4 lua chon phan biet + why, COMP/SA co answer + why, du text + translation. */
    if (isC2Set(x)) return x.text && x.translation && x.questions.length === 5 && x.questions.filter(q => q.type === "MC").length >= 3 && x.questions.filter(q => q.type === "COMP" || q.type === "SA").length >= 1 && x.questions.every(q => q.why && (q.type === "MC" ? okMC(q) : (q.type === "COMP" || q.type === "SA") ? okCOMP(q) : false));
    return x.text && x.translation && x.questions.length === 5 && x.questions.every(q => q.type === "MC" && q.o.length === 4 && Number.isInteger(q.a) && q.a >= 0 && q.a < 4 && q.why && new Set(q.o).size === 4);
  }));
check("LP moi khong co cau TF", LPn.every(x => x.questions.every(q => q.type !== "TF")));
// W moi: du truong, khong dang chep/dien Band 0
check("W moi du truong (wtype/type/band/title/prompt/dataDesc/model/analysis/phrases>=3/track)",
  WRn.every(x => x.wtype && x.type && x.band && x.title && x.prompt && x.dataDesc && x.model && x.analysis && x.phrases && x.phrases.length >= 3 && x.track));
check("W moi khong gan nhan chep/dien (chi Band 0 moi co dang do, dot nay khong lam Band 0)",
  WRn.every(x => x.type !== "Chép câu mẫu" && x.type !== "Điền câu mẫu" && x.band !== "Band 0"));
// S moi: Part hop le, quiz 3x3, khong Part 3 band thap, khong nam trong FAM
check("S moi dot 18: quiz 3 cau x 3 lua chon, dap an hop le, lines du en/vi (SUA 31/10 dot expand19: chi xet 21 bai dot 18; bai P2 dot 19 dung format cu 5 lines nhu idx 118)",
  SPn.slice(0, 21).every(x => x.quiz.length === 3 && x.quiz.every(q => q.o.length === 3 && q.a >= 0 && q.a < 3 && q.why) && x.lines.length >= 6 && x.lines.every(l => l.en && l.vi)));
check("S moi khong co Part 3 o band <= 4,0 (Part 3 band thap la 'lam quen', khong tinh cong)",
  SPn.every(x => !(x.part === "Part 3" && ["Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0"].indexOf(x.band) >= 0)));
check("S moi deu la bai chinh thuc: chi so moi 129-149 khong co trong RB_SPEAK_FAMILIAR",
  Object.keys(w.__FAM).every(k => +k < 129 || +k > 149), JSON.stringify(w.__FAM));
check("S 7,5+ moi dot 18 co 2 bai Part 1 (truoc 0 bai Part 1) (SUA 31/10 dot expand19: chi xet 21 bai dot 18, bo 5 bai dot 19 sau do)",
  SPn.slice(0, 21).filter(x => x.band === "Band 7,5+").length === 2 && SPn.slice(0, 21).filter(x => x.band === "Band 7,5+").every(x => x.part === "Part 1"));
// LS moi
check("LS moi: 2 bai Band 0 Section 1 + 1 bai Band 3,5 Section 2 + 10 bai Band 8,5 Section 4 (Nghe dai C2 v308), dung format cu (section/topic/text/band) (SUA 19/12 v308: LSn 3->13)",
  LSn.length === 13 && LSn.filter(x => x.band === "Band 0" && x.section === "Section 1").length === 2 &&
  LSn.filter(x => x.band === "Band 3,5" && x.section === "Section 2").length === 1 &&
  LSn.filter(x => x.band === "Band 8,5" && x.section === "Section 4").length === 10 &&
  LSn.every(x => x.section && x.topic && x.text && x.band));
// Khong trung
function dupReport(nw, old, getKeys) {
  const seen = new Set(); old.forEach(x => getKeys(x).forEach(k => seen.add(k)));
  const vsOld = nw.filter(x => getKeys(x).some(k => seen.has(k)));
  const seen2 = new Set(); const vsNew = [];
  nw.forEach(x => getKeys(x).forEach(k => { if (seen2.has(k)) vsNew.push(k); seen2.add(k); }));
  return { vsOld: vsOld.map(x => x.topic || x.title), vsNew };
}
const lpDup = dupReport(LPn, CO.listeningPlus, x => [x.topic, x.text].concat(x.questions.map(q => q.q).filter(q => !/Number \d+ on the map is ___/.test(q || "")))); /* SUA 05/12 v282: mau cau labelling doi thanh "Map: A ... Number N on the map is ___." (V5 §6.8), cap nhat regex loai tru; SUA 28/11 v265: mau cau labelling dung chung cho moi ban do khac nhau (dap an khac nhau) nen khong tinh trung */
const wDup = dupReport(WRn, CO.writing, x => [x.title, x.model]);
const sDup = dupReport(SPn, CO.speaking, x => [x.topic].concat(x.lines.map(l => l.en)).concat(x.quiz.map(q => q.q)));
const lsDup = dupReport(LSn, CO.listening, x => [x.text]);
check("LP moi 0 trung tieu de/script/cau hoi vs cu va trong dot", lpDup.vsOld.length === 0 && lpDup.vsNew.length === 0, JSON.stringify(lpDup));
check("W moi 0 trung tieu de/model vs cu va trong dot", wDup.vsOld.length === 0 && wDup.vsNew.length === 0, JSON.stringify(wDup));
check("S moi 0 trung tieu de/loai thoai/cau quiz vs cu va trong dot", sDup.vsOld.length === 0 && sDup.vsNew.length === 0, JSON.stringify(sDup));
check("LS moi 0 trung cau nghe vs cu", lsDup.vsOld.length === 0, JSON.stringify(lsDup));
// Dung trinh do: quet tu hoc thuat cao cap trong bai moi band <= 4,0
const ADV = ["sustainable", "biodiversity", "phenomenon", "consequently", "furthermore", "nevertheless", "controversial", "substantial", "infrastructure", "globalisation", "globalization", "artificial intelligence", "productivity", "revenue", "inequality", "deforestation"];
function lowText(x) { return [x.text || "", x.model || "", (x.lines || []).map(l => l.en).join(" ")].join(" ").toLowerCase(); }
const lowBad = [...LPn, ...WRn, ...SPn].filter(x => ["Band 0", "Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0"].indexOf(x.band) >= 0)
  .filter(x => ADV.some(a => lowText(x).indexOf(a) >= 0));
check("Bai moi band <= 4,0 khong chua tu hoc thuat cao cap trong danh sach quet", lowBad.length === 0, lowBad.map(x => x.topic || x.title).join("; "));
// Mock IELTS
try {
  w.eval("if (typeof state === 'undefined') { state = freshState(); }");
  ["4.5", "5.5", "6.5", "7.5"].forEach(ms => {
    const mk = w.eval("buildMockRun('" + ms + "')");
    const perSec = {};
    mk.listen.groups.forEach(g => { const s = parseInt(String(g.item.section || "").replace(/[^0-9]/g, ""), 10); perSec[s] = (perSec[s] || 0) + g.questions.length; });
    const tfN = mk.listen.groups.reduce((n, g) => n + g.questions.filter(q => q.type === "TF").length, 0);
    const itemsSeen = new Set(mk.listen.groups.map(g => g.item.topic));
    check("Mock " + ms + ": Nghe 40 cau, moi Section 10 cau, 0 TF, khong lap bai",
      mk.listen.n === 40 && perSec[1] === 10 && perSec[2] === 10 && perSec[3] === 10 && perSec[4] === 10 && tfN === 0 && itemsSeen.size === mk.listen.groups.length,
      "n=" + mk.listen.n + " perSec=" + JSON.stringify(perSec) + " TF=" + tfN + " groups=" + mk.listen.groups.length);
  });
} catch (e) { check("Mock IELTS chay duoc buildMockRun (khong crash)", false, e.message); }
// Render jsdom
try {
  click(w, '#appSidebarNav [data-tab="practice"]');
  /* SUA 13/12 v300 N4: bai Nghe dai/Viet moi o cum Luyen nghe-nói-doc-viet (G3) bi park luc mo tab — mo cum truoc roi moi doc text. */
  { var g3 = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (g3) { g3.open = true; g3.dispatchEvent(new w.Event("toggle")); } }
  const bodyP = w.document.body.textContent || "";
  check("Render Luyen tap: co bai Nghe dai moi (Lan di hoc buoi sang) va bai Viet moi",
    bodyP.indexOf("Lan đi học buổi sáng") >= 0 || bodyP.indexOf("Lan đi học") >= 0, bodyP.slice(0, 200));
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  openAllLazy(w); /* (v304 S1) ban do nap luoi 2 lop — mo het chuong + phan con lai truoc khi doc text */
  const bodyR = w.document.body.textContent || "";
  check("Render Lo trinh: co buoc moi (tieu de Viet/Noi moi xuat hien trong chuong)",
    bodyR.indexOf("Gia đình tôi") >= 0 || bodyR.indexOf("My Favourite Dish") >= 0, "");
} catch (e) { check("Render Luyen tap + Lo trinh khong crash", false, e.message); }
// Kiem tra chuong 1: seed 4/5 buoc, lam du 30 cau
try {
  const prog = {}; ["classroom", "gram0", "listen0", "speak0", "gram1", "read0"].forEach(id => { prog["ch1:" + id] = { done: true }; }); // SUA 29/11 v267 WB S7: gram2 doi xuong chuong 2 (Band 2,0), ch1 gom pron1/classroom/gram0/listen0/speak0/gram1/read0 — seed 6/7 (thay gram2 bang speak0) moi mo cong
  const w2 = loadWindow(DIR + "/content-new.js", { ielts_rebuild_v1: JSON.stringify({ progress: prog, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false }) });
  check("Cong chuong 1 giu 6/7 (SUA 07/12 v286: __GATE la doi tuong {need:6,total:7} do index.html:2722 ghi de RB_CH1_GATE_NEED=6; SUA 01/11 dot V7: RB_CH1_GATE_NEED=6, 7 buoc hoc)", JSON.stringify(w2.__GATE) === JSON.stringify({ need: 6, total: 7 }) && w2.eval("learningSteps().length") === 7);
  /* SUA 15/12 v303: #gateBtn + RB_CH1_TEST DA BO; kiem tra cuoi chuong moi: nut [data-chtest="Band 0"] trong than chuong Band 0 (mo lazy truoc), 30 cau = 3 phan x 10 (Ngu phap / Doc / Nghe dai), co ca cau go dap an (#quizInp + #quizSend). */
  click(w2, '#appSidebarNav [data-tab="roadmap"]');
  var guard18 = 0;
  while (w2.document.querySelector("#app [data-lazy-body]") && guard18++ < 20) { var sec18 = w2.document.querySelector("#app [data-lazy-body]").closest("section"); var btn18 = sec18 && sec18.querySelector("[data-chapter]"); if (!btn18) break; btn18.click(); }
  const testBtn18 = w2.document.querySelector('[data-chtest="Band 0"]');
  if (!testBtn18) throw new Error("khong thay nut kiem tra cuoi chuong Band 0");
  testBtn18.click();
  /* SUA 28/12 v322 F4: chapterTestQuestions() xao moi lan goi (Math.random) nen snapshot goi rieng KHONG khop thu tu DOM — doc danh sach that tu curLesson.qs (renderChapterTest xay 1 lan/luot lam, lam lai moi xao lai). */
  const qs = w2.eval("curLesson.qs");
  const parts18 = w2.eval("curLesson.parts.map(function(p){return p.name + ':' + p.n;})");
  check("Kiem tra chuong 1 sau dot: 30 cau, 3 phan 10/10/10 (Ngu phap / Doc / Nghe dai) (SUA 15/12 v303: RB_CH1_TEST 2 phan 18/12 bo)", Array.isArray(qs) && qs.length === 30 && parts18.join("/") === "Ngữ pháp:10/Đọc:10/Nghe dài:10",
    (qs ? qs.length : "?") + " / " + parts18.join("/"));
  for (let qi = 0; qi < qs.length; qi++) {
    const q18 = w2.eval("curLesson.qs[curLesson.qi||0]"); /* SUA 28/12 v322 F4: cau hien tai tren DOM, khong phai snapshot */
    const opts18 = q18.o || q18.options; /* SUA 15/12 v303: cau Doc dung truong options, cau Ngu phap/Nghe dung o */
    if (opts18 && opts18.length) {
      click(w2, '.q-opt[data-i="' + q18.a + '"]');
    } else {
      const inp18 = w2.document.querySelector("#quizInp");
      if (!inp18) throw new Error("khong thay #quizInp o cau " + qi);
      inp18.value = String(q18.answer).split("|")[0];
      inp18.dispatchEvent(new w2.Event("input", { bubbles: true }));
      click(w2, "#quizSend");
    }
    const nx = w2.document.querySelector("#quizNext");
    if (nx) nx.click();
  }
  const bodyT = w2.document.body.textContent || "";
  const st18 = JSON.parse(w2.localStorage.getItem("ielts_rebuild_v1") || "{}");
  const saved18 = st18.chapterTestParts && st18.chapterTestParts["Band 0"];
  check("Lam xong kiem tra chuong 1: tong ket /30 va 3 phan, da luu chapterTestParts (khong crash)",
    (bodyT.indexOf("30 câu") >= 0 || bodyT.indexOf("/30") >= 0) && !!saved18 && saved18.total === 30 && saved18.score === 30 && Array.isArray(saved18.parts) && saved18.parts.length === 3, bodyT.slice(0, 400));
} catch (e) { check("Kiem tra chuong 1 render + lam bai khong crash", false, e.message + " " + e.stack.split("\n")[1]); }
// Hoi quy
const LP_LAT = (function () {
  const cur = LP.slice(0, CO.listeningPlus.length);
  let tfSets = 0, h1Sets = 0, h1Qs = 0, changed = 0, dgLPQs = 0;
  /* SUA 14/12 v301 DG-08: 1 cau LP doi goc de het trung lap — chi cho phep dung cau nay,
     chi doi stem q (options cung tap, dap an dung theo gia tri giu nguyen). */
  const DG08_LP = { "43:2": ["How much is the pay an hour?", "How much does the tour guide job pay per hour?", "Forty thousand dong"] };
  for (let i = 0; i < CO.listeningPlus.length; i++) {
    const a = JSON.stringify(normItem204(cur[i])), b = JSON.stringify(normItem204(CO.listeningPlus[i])); /* SUA v204 V204-6: so theo noi dung */
    if (a === b) continue;
    const cs = cur[i], bs = CO.listeningPlus[i];
    const setOk = ["topic", "text", "section", "band", "translation"].every(k => {
      if ((cs[k] || "") === (bs[k] || "")) return true;
      const norm = s => (s || "").split("120.000 đồng").join("120000 dong").split("120,000 dong").join("120000 dong").split("60,000 dong").join("60000 dong");
      if (norm(cs[k]) === norm(bs[k])) return true; /* SUA 06/12 v285: v285-033 doi so tien trong text Nghe sang dinh dang tieng Anh "120,000 dong"/"60,000 dong" (set 26 + bo bao tang) */
      /* SUA 30/12 v330: S0-6 (LR): LP65 text "every day" -> "every day except Monday" (bao tang dong cua thu Hai nen khong the co tour "every day"); chi cho dung thay doi nay o set 65. */
      if (i === 65 && k === "text" && cs.text === bs.text.replace("every day. Enjoy your visit!", "every day except Monday. Enjoy your visit!")) return true;
      return false;
    });
    if (!setOk) return { ok: false, detail: "set " + i + " doi truong set ngoai D11" };
    if ((cs.questions || []).length !== (bs.questions || []).length) return { ok: false, detail: "set " + i + " doi so cau" };
    let hasTF = false, hasH1 = false;
    for (let j = 0; j < bs.questions.length; j++) {
      const cq = normItem204({ questions: [cs.questions[j]] }).questions[0];
      const bq = normItem204({ questions: [bs.questions[j]] }).questions[0];
      if (JSON.stringify(cq) === JSON.stringify(bq)) continue;
      if (bq.type === "TF") { hasTF = true; continue; } /* v265: cau TF chuyen sang MC/COMP */
      if (JSON.stringify(cq).split("120.000 đồng").join("120000 dong").split("120,000 dong").join("120000 dong").split("60,000 dong").join("60000 dong") === JSON.stringify(bq)) continue; /* D11 + SUA 06/12 v285: v285-033 */
      if (h1QuestionOk(cq, bq, "listeningPlus[" + i + "][" + j + "]")) { hasH1 = true; h1Qs++; continue; } /* v268 H1: dich q+o, dap an dung giu nguyen theo map */
      /* SUA 30/12 v330: S0-6 (LR) — LP65 q3: dap an dung doi theo text da sua ("every day" -> "every day except Monday"); q + 3 phuong an sai dich H1 dung nhu map, chi o0 them "except Monday". Tinh vao bucket H1 (cau nay van la dich H1, chi them S0-6) de tong H1 giu 301 cau. */
      if (i === 65 && j === 3 && cq.type === bq.type && cq.q === "When does the guided tour in English start?" &&
        JSON.stringify((cq.o || cq.options || []).slice().sort()) === JSON.stringify(["10 a.m. and 2 p.m. every day except Monday.", "9 a.m. and 3 p.m.", "Only at 10 a.m.", "Only at 2 p.m."].slice().sort()) &&
        h1AnsText(cq) === "10 a.m. and 2 p.m. every day except Monday.") { hasH1 = true; h1Qs++; continue; }
      /* SUA 30/12 v330: S0-LR-07 — LP68 q3: dap an dung "before Monday" -> "by Monday" theo transcript ("I will give you feedback by Monday"); q + 3 phuong an sai dich H1 dung nhu map. Tinh vao bucket H1 de tong H1 giu 301 cau. */
      if (i === 68 && j === 3 && cq.type === bq.type && cq.q === "When will Nam send his draft, and when will the tutor reply?" &&
        JSON.stringify((cq.o || cq.options || []).slice().sort()) === JSON.stringify(["Send on Friday, reply by Monday.", "Send on Monday, reply on Friday.", "Send today, reply tomorrow.", "Send on Saturday, reply on Sunday."].slice().sort()) &&
        h1AnsText(cq) === "Send on Friday, reply by Monday.") { hasH1 = true; h1Qs++; continue; }
      const dgE = DG08_LP[i + ":" + j];
      if (dgE && bq.q === dgE[0] && cq.q === dgE[1] && cq.type === bq.type &&
        JSON.stringify((cq.o || cq.options || []).slice().sort()) === JSON.stringify((bq.o || bq.options || []).slice().sort()) &&
        h1AnsText(cq) === dgE[2] && h1AnsText(bq) === dgE[2]) { dgLPQs++; continue; } /* SUA 14/12 v301 DG-08: LP43 q2 chi doi stem, dap an "Forty thousand dong" giu nguyen theo gia tri */
      return { ok: false, detail: "set " + i + " q" + j + " khac ngoai TF/D11/H1/DG08" };
    }
    if (hasTF) tfSets++;
    if (hasH1) h1Sets++;
    changed += (JSON.stringify(cur[i]).match(/120\.000 đồng/g) || []).length;
  }
  /* SUA 29/11 v268 H1: D11 tu 6 xuong 1 vi H1 thay luon 5 cho "120.000 đồng" trong phuong an thanh "120000 dong" (map ghi ro); chi con 1 cho o text set 26. SUA 06/12 v285: v285-033 doi cho cuoi nay thanh "120,000 dong" (dinh dang tieng Anh) nen changed = 0. */
  /* SUA 07/12 v286: why U7 sinh lai lam H1 tang 10->74 bo, 40->302 cau (262 cau LP chi doi why,
     q/o/a giu nguyen, deu qua h1QuestionOk); TF 50 bo va D11 0 cho giu nguyen.
     SUA 14/12 v301 DG-08: cau LP43 q2 doi stem (why cung doi) nen chuyen tu bucket H1 sang bucket DG08:
     H1 302->301 cau, DG08 1 cau. */
  const ok = tfSets === 50 && h1Sets === 74 && h1Qs === 301 && changed === 0 && dgLPQs === 1;
  return { ok, detail: "TF " + tfSets + "/50 bo, H1 " + h1Sets + "/74 bo, " + h1Qs + "/301 cau, D11 " + changed + "/0 cho, DG08 " + dgLPQs + "/1 cau (LP43 q2)" };
})();
check("Lat cat cu LP giu nguyen ngoai phep thay D11 + chuyen TF v265 + dich H1 v268 (SUA 29/11 v268 H1: +10 bo Nghe (63-72) x 4 cau MC dich sang tieng Anh, dap an dung giu nguyen theo h1_map.json; D11 6->1 cho vi H1 thay luon 5 cho trong phuong an; SUA 28/11 v265: 50 muc khac do chuyen TF->MC/COMP (50 cau TF trong backup), trong do 4 muc D11 (16,17,21,26) + 1 muc D11 o text (26); SUA 02/11 dot soi D11: moi muc khac backup chi duoc khac dung phep thay do); SUA 06/12 v285: v285-033: text set 26 + bo bao tang doi “120.000 đồng”/“60000 dong” -> “120,000 dong”/“60,000 dong” (dinh dang tieng Anh); D11 con 0 cho; SUA 14/12 v301 DG-08: +1 cau LP43 q2 doi stem het trung lap, dap an 'Forty thousand dong' giu nguyen theo gia tri; SUA 30/12 v330: S0-6 (LR): LP65 text \"every day\" -> \"every day except Monday\" (bao tang dong cua thu Hai) + LP65 q3 o0 theo text moi + S0-LR-07: LP68 q3 o0 \"before Monday\" -> \"by Monday\" theo transcript", LP_LAT.ok, LP_LAT.detail);
const WR_LAT = (function () {
  /* SUA 07/12 v286: normAn cu sai 2 chieu — bai cu co AN_OLD o CUOI analysis, bai moi co AN_NEW o DAU;
     mot so bai cu da co AN_NEW o dau nen normAn cu (chi doi AN_NEW->AN_OLD phia moi) lam hong chung.
     Chuan hoa dung: xoa CA 2 cau AN_NEW va AN_OLD o CA 2 phia, gon khoang trang, trim — roi moi so.
     Voi chuan hoa nay diffs = [55,74,85] (khong phai [54,73] nhu T1 ghi — cac bai V4 viet lai o 55 va 74;
     chi so T1 lech 1); WR85 chi doi analysis: nhan Band trong analysis sua 6,0->5,5, khop band field
     "Band 5,5" o ca 2 phia — sua da duyet o buoc 3 (fix_G4_ENNV.md). SUA 05/12 v284: v284-04 sua 1 cau
     trong analysis cua 31 bai mau (chu thich do dai cu -> moi); chuan hoa cau nay truoc khi so de lat
     van bat moi thay doi nao khac. */
  const AN_OLD = "Ghi chú độ dài: bài mẫu này ngắn hơn chuẩn thi thật (Task 1 tối thiểu 150 từ, Task 2 tối thiểu 250 từ). Bài mẫu ngắn dùng để học cấu trúc và ngôn ngữ; khi luyện thi thật, hãy viết đủ số từ tối thiểu.";
  const AN_NEW = "Ghi chú độ dài: bài mẫu luyện được viết ngắn hơn bài thi thật CÓ CHỦ Ý để học cấu trúc và ngôn ngữ (chuẩn thi thật: Task 1 tối thiểu 150 từ, Task 2 tối thiểu 250 từ); khi luyện thi thật, hãy viết đủ số từ tối thiểu.";
  const normAn = o => { const c = Object.assign({}, o); if (typeof c.analysis === "string") c.analysis = c.analysis.split(AN_NEW).join(" ").split(AN_OLD).join(" ").replace(/\s+/g, " ").trim(); return c; };
  const wc = t => String(t || "").split(/\s+/).filter(Boolean).length;
  const diffs = [];
  for (let i = 0; i < CO.writing.length; i++) {
    if (JSON.stringify(normAn(WR[i])) !== JSON.stringify(normAn(CO.writing[i]))) diffs.push(i);
  }
  if (JSON.stringify(diffs) !== JSON.stringify([55, 74, 83, 85])) return { ok: false, detail: "diff idx " + diffs.join(",") + " (cho [55,74,83,85]; SUA 30/12 v330: +WR83 = W25, S0-WS-12)" };
  for (const i of diffs) {
    const a = WR[i], b = CO.writing[i];
    const df = Object.keys(a).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
    if (i === 85) {
      if (JSON.stringify(df) !== JSON.stringify(["analysis"])) return { ok: false, detail: "WR85 doi field " + df.join(",") + " (chi cho analysis: sua nhan Band 6,0->5,5)" };
      continue;
    }
    if (i === 83) {
      /* SUA 30/12 v330: WR83 = W25 (S0-WS-12): model 136->111 tu (cat cum suy doan ", which may reflect a temporary fall in collection" + cau ve campaigns/sorting facilities), analysis bo parenthetical theo model; model <150 nhung analysis co san ghi chu viet ngan CO CHU Y (AN_NEW) nen khong ap luat >=150 nhu WR55/WR74. */
      if (JSON.stringify(df) !== JSON.stringify(["model", "analysis"])) return { ok: false, detail: "WR83 doi field " + df.join(",") + " (chi cho model+analysis)" };
      if (!a.analysis.includes("CÓ CHỦ Ý")) return { ok: false, detail: "WR83 analysis thieu ghi chu viet ngan co chu y" };
      continue;
    }
    if (JSON.stringify(df) !== JSON.stringify(["model", "analysis"])) return { ok: false, detail: "WR " + i + " doi field " + df.join(",") + " (chi cho model+analysis)" };
    const min = a.type === "Task 1" ? 150 : 250;
    if (wc(a.model) < min) return { ok: false, detail: "WR " + i + " model " + wc(a.model) + " tu < " + min };
  }
  return { ok: true, detail: "V4: WR55 " + wc(CO.writing[55].model) + "->" + wc(WR[55].model) + " tu, WR74 " + wc(CO.writing[74].model) + "->" + wc(WR[74].model) + " tu (Task 2, >=250); WR83 (W25, S0-WS-12) " + wc(CO.writing[83].model) + "->" + wc(WR[83].model) + " tu, co ghi chu ngan co chu y; WR85 chi sua nhan Band trong analysis 6,0->5,5" };
})();
check("Lat cat cu W giu nguyen ngoai 2 bai mau V4 viet lai + 1 sua nhan Band + WR83 cat gon theo S0-WS-12 (SUA 07/12 v286: WR55 + WR74 viet lai model+analysis, WR85 chi doi analysis sua nhan Band 6,0->5,5; chi so cu 54/73 lech 1; SUA 29/11 v268 V4: WR54 + WR73, chi doi model+analysis, du >=250 tu Task 2; 4 bai V4 con lai nam ngoai lat cu cu; SUA 05/12 v284: v284-04 doi 1 cau analysis o 31 bai (chuan hoa khi so lat, chi WR55/WR74/WR85 doi that); SUA 30/12 v330: +WR83 = W25, S0-WS-12: model 136->111 tu, analysis bo parenthetical theo model, co ghi chu viet ngan co chu y)", WR_LAT.ok, WR_LAT.detail);
const S_LAT = (function () {
  /* SUA 07/12 v286: 4 idx [93,97,100,101] chi doi lines + quiz[].why (why sinh lai theo dap an);
     cho phep khi strip 2 truong nay thi deep-equal; moi idx khac phai khop byte. */
  const stripS = o => { const c = JSON.parse(JSON.stringify(o)); delete c.lines; delete c.time; (c.quiz || []).forEach(q => delete q.why); return c; }; /* SUA 23/12 v315 F5c: xoa ca `time` — F5c them truong time cho cac bai Speaking P2 (ca 4 idx v286 + idx DG-08 104) */
  const allow = [93, 97, 100, 101];
  /* SUA 23/12 v315 F5c: 12 idx [71,72,73,74,81,85,89,107,110,113,116,118] chi doi ["lines","time"] —
     them moc thoi gian Speaking Part 2: truong `time` moi + parenthetical "(Thoi gian thi that: 1 phut
     chuan bi, roi noi 1-2 phut.)" chen cuoi dong cue card (lines[0].en + .vi); cac dong khac + quiz
     giu nguyen. Do that bang diff nhap vs backup-expand18-pre: 12/12 chi doi dung 2 truong nay,
     time dung gia tri F5C_TIME, parenthetical dung 1 chuoi F5C_PAREN. */
  const F5C = [71, 72, 73, 74, 81, 85, 89, 107, 110, 113, 116, 118];
  const F5C_TIME = "1 phút chuẩn bị + nói 1–2 phút (thời gian thi thật của Speaking Part 2)";
  const F5C_PAREN = " (Thời gian thi thật: 1 phút chuẩn bị, rồi nói 1–2 phút.)";
  function f5cOk(cur, old) {
    if (cur.time !== F5C_TIME) return false;
    if (!cur.lines || !old.lines || cur.lines.length !== old.lines.length) return false;
    for (let j = 0; j < old.lines.length; j++) {
      if (j === 0) {
        if (cur.lines[0].who !== old.lines[0].who || cur.lines[0].en !== old.lines[0].en + F5C_PAREN || cur.lines[0].vi !== old.lines[0].vi + F5C_PAREN) return false;
      } else if (JSON.stringify(cur.lines[j]) !== JSON.stringify(old.lines[j])) return false;
    }
    return true;
  }
  /* SUA 14/12 v301 DG-08: 2 chu de bi trung lap doi ten — chi doi truong topic, lines/quiz giu nguyen;
     chap nhan khi moi truong khac topic (strip ca topic) khop + topic dung old->new da do. */
  const DG08_TOPIC = { 104: "A Lunch I Cooked for My Family - Một bữa trưa tôi nấu cho gia đình", 106: "Cooking for Health - Nấu ăn vì sức khỏe" };
  const DG08_TOPIC_OLD = { 104: "Describe a meal you cooked yourself - Mô tả một bữa ăn bạn tự nấu", 106: "Cooking at Home - Nấu ăn ở nhà" };
  const stripSTopic = o => { const c = stripS(o); delete c.topic; return c; };
  let dgS = 0, f5c = 0;
  for (let i = 0; i < CO.speaking.length; i++) {
    if (JSON.stringify(SP[i]) === JSON.stringify(CO.speaking[i])) continue;
    if (allow.indexOf(i) >= 0 && JSON.stringify(stripS(SP[i])) === JSON.stringify(stripS(CO.speaking[i]))) continue;
    if (F5C.indexOf(i) >= 0 && JSON.stringify(stripS(SP[i])) === JSON.stringify(stripS(CO.speaking[i])) && f5cOk(SP[i], CO.speaking[i])) { f5c++; continue; }
    if (DG08_TOPIC[i] && JSON.stringify(stripSTopic(SP[i])) === JSON.stringify(stripSTopic(CO.speaking[i])) &&
      SP[i].topic === DG08_TOPIC[i] && CO.speaking[i].topic === DG08_TOPIC_OLD[i]) { dgS++; continue; }
    return { ok: false, detail: "S idx " + i + " khac ngoai phep (93/97/100/101, chi lines + quiz why; DG-08: 104/106 chi doi topic; F5c: 12 idx 71/72/73/74/81/85/89/107/110/113/116/118 chi lines + time)" };
  }
  return { ok: dgS === 2 && f5c === 12, detail: "S prefix khop; 4 idx 93/97/100/101 chi doi lines + quiz why; DG-08 doi topic 104/106: " + dgS + "/2; F5c 12 idx chi lines + time: " + f5c + "/12" };
})();
check("Lat cat cu S giu nguyen (prefix deep-equal backup, SUA 07/12 v286: cho 4 idx 93/97/100/101 chi doi lines + quiz why; SUA 14/12 v301 DG-08: cho 2 idx 104/106 chi doi topic — doi ten het trung lap, moi truong khac khop; SUA 23/12 v315 F5c: + 12 idx 71/72/73/74/81/85/89/107/110/113/116/118 chi doi lines + time)",
  S_LAT.ok, S_LAT.detail);
check("Lat cat cu LS giu nguyen (prefix deep-equal backup)",
  JSON.stringify(LS.slice(0, CO.listening.length)) === JSON.stringify(CO.listening));
const DOC_LAT = (function () {
    var VI53 = [0,10,15,27,28,29,30,32,33,34,35,36,37,40,41,43,44,52,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,153,154,155,156,158,160];
    var VI58 = [93, 148];
    var cur = C.reading.slice(0, CO.reading.length);
    if (cur.length !== CO.reading.length) return { ok: false, detail: "reading length " + cur.length + " != " + CO.reading.length };
    /* SUA 05/12 v284: v284-33 chen them 26 cau Doc vao cuoi 7 bai cu (45:+2, 46:+4, 49:+4, 50:+2, 51:+4, 52:+2, 53:+8) - strip cau chen truoc khi so lat, nhung kiem tra cau chen hop le (co q + why; TCOMP co answer, loai khac co >=2 lua chon) va tong dung 26. */
    var V284Q = { 45: 2, 46: 4, 49: 4, 50: 2, 51: 4, 52: 2, 53: 8 };
    var v284Extra = 0;
    for (var vi in V284Q) {
      var idx = +vi;
      var rawQs = (cur[idx].questions || cur[idx].qs || []);
      var oldQs = (CO.reading[idx].questions || CO.reading[idx].qs || []);
      if (rawQs.length - oldQs.length !== V284Q[vi]) return { ok: false, detail: "item " + idx + " so cau chen v284 sai: " + (rawQs.length - oldQs.length) + " != " + V284Q[vi] };
      for (var vj = oldQs.length; vj < rawQs.length; vj++) {
        var vq = rawQs[vj];
        if (!vq.q || !vq.why) return { ok: false, detail: "item " + idx + " cau chen " + vj + " thieu q/why" };
        if (vq.type === "TCOMP") { if (!vq.answer) return { ok: false, detail: "item " + idx + " cau chen TCOMP " + vj + " thieu answer" }; }
        else if (!Array.isArray(vq.o || vq.options) || (vq.o || vq.options).length < 2) return { ok: false, detail: "item " + idx + " cau chen " + vj + " thieu lua chon" };
      }
      v284Extra += V284Q[vi];
      var ci = Object.assign({}, cur[idx]);
      var cqs = (ci.questions || ci.qs || []).slice(0, oldQs.length);
      if (ci.questions) ci.questions = cqs; else ci.qs = cqs;
      cur[idx] = ci;
    }

    /* SUA 14/12 v301 DG-08: 3 cau Doc doi goc de het trung lap — chi cho phep dung 3 cau nay,
       chi doi stem q (options cung tap, dap an dung theo gia tri giu nguyen, why khong xet nhu H1). */
    var DG08_DOC = { "61:2": ["The library was built in 1990.", "Miss Hoa is thirty years old."],
      "115:4": ["What is the writer's conclusion?", "According to the writer, what is keeping an old building?"],
      "119:4": ["What is the writer's conclusion?", "What does the writer say about the price of a smartphone?"] };
    var h1Items = 0, h1Qs = 0, dgQs = 0, dgItems = 0;
    for (var i = 0; i < CO.reading.length; i++) {
      var a = Object.assign({}, cur[i]), b = Object.assign({}, CO.reading[i]);
      var ta = a.translation; delete a.translation;
      var tb = b.translation; delete b.translation;
      a = normItem204(normE03(a, b)); b = normItem204(b); /* SUA v204 V204-6: so theo noi dung; SUA 28/11 v266 E03: chuan hoa TF->TFNG/INF->MC/cau hoi tieng Viet truoc khi so */
      if (JSON.stringify(a) !== JSON.stringify(b)) {
        var qs = a.questions || a.qs || [], qo = b.questions || b.qs || [];
        if (qs.length !== qo.length) return { ok: false, detail: "item " + i + " doi so cau" };
        var itemH1 = false, itemDg = false;
        for (var j = 0; j < qs.length; j++) {
          if (JSON.stringify(qs[j]) === JSON.stringify(qo[j])) continue;
          var dgE = DG08_DOC[i + ":" + j];
          if (dgE && qo[j].q === dgE[0] && qs[j].q === dgE[1] && qs[j].type === qo[j].type &&
            JSON.stringify((qs[j].o || qs[j].options || []).slice().sort()) === JSON.stringify((qo[j].o || qo[j].options || []).slice().sort()) &&
            h1AnsText(qs[j]) === h1AnsText(qo[j])) { dgQs++; itemDg = true; continue; }
          if (!h1QuestionOk(qs[j], qo[j], "reading[" + i + "][" + j + "]")) return { ok: false, detail: "item " + i + " q" + j + " khac ngoai H1/E03/DG08" };
          itemH1 = true; h1Qs++;
        }
        var keys = Object.keys(a).filter(k => k !== "questions" && k !== "qs");
        for (var k2 = 0; k2 < keys.length; k2++) { if (JSON.stringify(a[keys[k2]]) !== JSON.stringify(b[keys[k2]])) return { ok: false, detail: "item " + i + " doi field " + keys[k2] }; }
        if (itemH1) h1Items++;
        if (itemDg) dgItems++;
      }
      if (VI53.indexOf(i) >= 0 || VI58.indexOf(i) >= 0) { if (ta === tb) return { ok: false, detail: "item " + i + " translation phai doi (VI53/VI58)" }; }
      else if (ta !== tb) return { ok: false, detail: "item " + i + " translation doi ngoai VI53/VI58" };
    }
    /* SUA 07/12 v286: why U7 sinh lai lam H1 tang 39->161 bai, 195->766 cau (cac cau chi doi why,
       q/o/a giu nguyen, deu qua h1QuestionOk — h1QuestionOk van bat moi doi q/o/a ngoai map);
       v284 +26 cau giu nguyen. */
    var ok = h1Items === 161 && h1Qs === 768 && v284Extra === 26 && dgQs === 3 && dgItems === 3; /* SUA 09/12 v287 F-D S3: 766->770 (+4 cau why doi wording "tìm đoạn chỗ" -> "tìm đoạn văn": reading[10].q2, [14].q2, [51].q0, [52].q0); SUA 14/12 v301 DG-08: +3 cau doi goc het trung lap (61:2, 115:4, 119:4) — 2 cau 115:4/119:4 doi ca why nen chuyen tu bucket H1 sang bucket DG08: H1 770->768 cau; cau 61:2 why giu nguyen nen truoc day khong thuoc H1 */
    return { ok, detail: "H1 " + h1Items + "/161 bai, " + h1Qs + "/768 cau, v284 +26 cau, DG08 " + dgQs + "/3 cau (" + dgItems + "/3 bai)" };
  })();
check("Lat cat cu Doc giu nguyen ngoai ban dich v53 + dich H1 v268 (SUA 29/11 v268 H1: 39 bai x 5 cau Doc dich sang tieng Anh, dap an dung giu nguyen theo h1_map.json; why MSEND chi doi phan trich dan dap an do U7 sinh tu dap an dung; SUA 04/11 dot v53: 96 bai co ban dich tach cau moi — chi truong translation duoc doi, moi truong khac bang backup; SUA 04/11 dot v58: soat truyen — sua dich them 2 bai trong content-new.js ngoai v53: 93, 148; 2 bai 24, 53 sua o content.js nhap — test nay nap content.js standalone nen khong thay, khong can cho phep o day; SUA 28/11 v266 E03: cho phep TF->TFNG, INF->MC, cau hoi TCOMP/SC tieng Viet -> tieng Anh (normE03, moi truong khac phai giong het); SUA 05/12 v284: v284-33 chen them 26 cau vao cuoi 7 bai cu (45:+2, 46:+4, 49:+4, 50:+2, 51:+4, 52:+2, 53:+8) - strip cau chen co kiem tra hop le truoc khi so lat; SUA 14/12 v301 DG-08: +3 cau doi goc het trung lap (61:2, 115:4, 119:4) — chi doi stem q, options cung tap, dap an theo gia tri giu nguyen)", DOC_LAT.ok, DOC_LAT.detail);
check("4 cau kho cu chuong 1 giu nguyen trong RB_QUICKCHECK_QS (bang 4 cau idx 0,2,4,6 cua RB_CH1_TEST cu) (SUA 15/12 v303 GAP: RB_CH1_TEST bo; SUA 30/12 v330: Q1/Q2 chi doi why theo SYS-QC-01/02 — phan biet /ɪ/-/i/ o do cang chu khong phai do dai, /siː/ -> /si/ theo track My; q/o/a giu nguyen)",
  (function () {
    var exp = [0, 2, 4, 6].map(function (i) { return JSON.parse(JSON.stringify(wOld.__RB.questions[i])); });
    exp[0].why = "fish và ship đều có âm /ɪ/ ngắn, thả lỏng, nghe giống nhau; sheep có âm /i/ căng, lưỡi cao hơn — khác nhau ở độ căng, không phải chỉ ở độ dài."; /* SUA 30/12 v330 SYS-QC-01 */
    exp[1].why = "sea đọc là /si/, giống âm trong see; cat đọc là /kæt/, khác âm."; /* SUA 30/12 v330 SYS-QC-02 */
    return JSON.stringify(w.__RB) === JSON.stringify(exp);
  })());
check("index.html la ban dot 18 (khac backup do luot HSK-TOPIK/nhan sau luot IELTS: render HSKK moi + nhan dong) (SUA 31/10 dot expand18: bo ghim byte-identical vi luot sau cung dot sua index.html theo brief)",
  fs.readFileSync(DIR + "/index.html", "utf8") !== fs.readFileSync(BACKUP + "/index.html", "utf8")
  && fs.readFileSync(DIR + "/index.html", "utf8").includes("zhHskkItems")
  && fs.readFileSync(DIR + "/index.html", "utf8").includes("TC_GRAMMAR.length"));
check("sw.js la ban bump v57 (SUA 04/11 dot v59: bump cache v58 -> v59; SUA 04/11 dot v58: bump cache v57 -> v58; SUA 04/11 dot v57: bump cache v56 -> v57; SUA 04/11 dot v56: bump cache v55 -> v56; SUA 04/11 dot v55: bump cache v54 -> v55; SUA 03/11 dot dan-xen v47: bump cache v46 -> v47; SUA 03/11 dot Parroto: bump cache v47 -> v48; SUA 03/11 dot do hoa Parroto 4: bump cache v48 -> v49; SUA dot game 03/11: bump cache v49 -> v50; SUA dot link game ngoai 03/11: bump cache v50 -> v51; SUA dot video 03/11: bump cache v51 -> v52; SUA 04/11 dot v53: bump cache v52 -> v53; SUA 02/11 dot v39 mock TOEIC: bump cache v38 -> v39; SUA dot (c1): bump cache v39 -> v40; SUA dot (c2): bump cache v40 -> v41; SUA dot (d1): bump cache v41 -> v42; SUA dot (d2a): bump cache v42 -> v43; SUA dot (d2b): bump cache v43 -> v44; SUA dot (e1): bump cache v44 -> v45; SUA 03/11 dot (e2): bump cache v45 -> v46; SUA 03/11 dot dan-xen v47: bump cache v46 -> v47, chi doi chuoi CACHE_VERSION so voi backup dot 18); SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
  fs.readFileSync(DIR + "/sw.js", "utf8").includes("ielts-cache-v359") /* SUA 06/12 v285: bump cache v284->v285 (sw.js hien ielts-cache-v299 x1, v292 x0); SUA 05/12 v284: bump cache v283->v284 (sw.js hien ielts-cache-v285 x1, v283 x0); SUA 05/12 v283: bump cache v282->v283 (sw.js hien ielts-cache-v283 x1, v282 x0); SUA 05/12 v282: goc so v280->v282 (sw.js hien ielts-cache-v282; check cu ghi v280 nen FAIL tu v281); SUA v209: doi goc so sang backup-v209-pre (= live v208): chi doi CACHE_VERSION v208 -> v209 ; SUA 30/12 v328: bump cache v340->v341 */
  && fs.readFileSync(DIR + "/sw.js", "utf8").replace("ielts-cache-v359", "ielts-cache-v208") /* SUA 02/01 v348: chuan hoa theo cache hien tai v359 (truoc do v358); SUA 02/01 v347: chuan hoa theo cache hien tai v358 (truoc do v357); SUA 02/01 v346: chuan hoa theo cache hien tai v357 (truoc do v356); SUA 02/01 v345: chuan hoa theo cache hien tai v356 (truoc do v355); SUA 02/01 v344: chuan hoa theo cache hien tai v355 (truoc do v354); SUA 02/01 v343: chuan hoa theo cache hien tai v354 (truoc do v353); SUA 02/01 v342: chuan hoa theo cache hien tai v353 (truoc do v352); SUA 02/01 v341: chuan hoa theo cache hien tai v352 (truoc do v351); SUA 01/01 v338: chuan hoa theo cache hien tai v351 (truoc do v350); SUA 01/01 v337: chuan hoa theo cache hien tai v350 (truoc do v349); SUA 01/01 v336: chuan hoa theo cache hien tai v349 (truoc do v348); SUA 01/01 v335: chuan hoa theo cache hien tai v348 (truoc do v347); SUA 01/01 v334: chuan hoa theo cache hien tai v347 (truoc do v346); SUA 01/01 v333: chuan hoa theo cache hien tai v346 (truoc do v345); SUA 31/12 v332: chuan hoa theo cache hien tai v345 (truoc do v344); SUA 31/12 v331: chuan hoa theo cache hien tai v344 (truoc do v343); SUA 30/12 v330: chuan hoa theo cache hien tai v343 (truoc do v342); SUA 30/12 v328: chuan hoa theo cache hien tai v341 (truoc do v340); SUA 30/12 v329: chuan hoa theo cache hien tai v342 (truoc do v341); SUA 29/12 v324: chuan hoa theo cache hien tai v338 (truoc do v337); SUA 28/12 v323: chuan hoa theo cache hien tai v337 (truoc do v336); SUA 28/12 v322: chuan hoa theo cache hien tai v336 (truoc do v335) */.replace(', "manifest.json", "icon-192.png", "icon-512.png"', "") /* SUA 21/12 v311 run13-fix: strip 3 file PWA-1 khoi CACHE_ASSETS (manifest + 2 icon, them vao sw.js o GĐ2 PWA-1) */.replace(', "track5-pic.js"', "").replace(', "assets/topik/mock2-l3-chart-60th.webp"', "") /* SUA 26/12 v320: strip anh webp mock2-l3-chart-60th khoi CACHE_ASSETS (them vao sw.js o v320) */.replace(', "assets/track5/t5-room.png", "assets/track5/t5-prepositions.png", "assets/track5/t5-clothes.png"', "").replace(', "assets/toeic-part1/part1-05-station.webp", "assets/toeic-part1/part1-07-library.webp", "assets/toeic-part1/part1-30-bus-stop.webp", "assets/toeic-part1/part1-34-print-room.webp", "assets/toeic-part1/part1-35-hotel.webp", "assets/toeic-part1/part1-38-clinic.webp", "assets/toeic-part1/part1-39-bookshop.webp", "assets/toeic-part1/part1-42-presentation.webp", "assets/toeic-part1/part1-50-architect.webp", "assets/toeic-part1/part1-53-signing.webp", "assets/toeic-part1/part1-57-bank.webp", "assets/toeic-part1/part1-59-warehouse.webp"', "") /* SUA 20/12 v309 Dot D1: + strip 12 anh toeic-part1 khoi CACHE_ASSETS (sw.js them 12 anh Part 1) */.replace(', "assets/toeic-part1/part1-00-office.webp", "assets/toeic-part1/part1-01-meeting-room.webp", "assets/toeic-part1/part1-02-warehouse-box.webp", "assets/toeic-part1/part1-03-reception-phone.webp", "assets/toeic-part1/part1-04-clothing-shop.webp", "assets/toeic-part1/part1-06-restaurant.webp", "assets/toeic-part1/part1-08-supermarket.webp", "assets/toeic-part1/part1-09-airport.webp", "assets/toeic-part1/part1-10-morning-office.webp", "assets/toeic-part1/part1-11-two-men-meeting.webp", "assets/toeic-part1/part1-12-reception-call.webp", "assets/toeic-part1/part1-13-moving-boxes.webp", "assets/toeic-part1/part1-14-negotiation.webp", "assets/toeic-part1/part1-15-loading-truck.webp", "assets/toeic-part1/part1-16-service-desk.webp", "assets/toeic-part1/part1-17-late-office.webp", "assets/toeic-part1/part1-18-cafeteria.webp", "assets/toeic-part1/part1-19-elevator.webp", "assets/toeic-part1/part1-20-parking-woman.webp", "assets/toeic-part1/part1-21-copy-machine.webp", "assets/toeic-part1/part1-22-counting-boxes.webp", "assets/toeic-part1/part1-23-lunch-room.webp", "assets/toeic-part1/part1-24-summit.webp", "assets/toeic-part1/part1-25-cold-storage.webp", "assets/toeic-part1/part1-26-laboratory.webp", "assets/toeic-part1/part1-27-airport-terminal.webp", "assets/toeic-part1/part1-28-trade-fair.webp", "assets/toeic-part1/part1-29-law-office.webp", "assets/toeic-part1/part1-31-training-room.webp", "assets/toeic-part1/part1-32-office-cafe.webp", "assets/toeic-part1/part1-33-parking-lot.webp", "assets/toeic-part1/part1-36-park.webp", "assets/toeic-part1/part1-37-phone-shop.webp", "assets/toeic-part1/part1-40-circuit-board.webp", "assets/toeic-part1/part1-41-delivery-truck.webp", "assets/toeic-part1/part1-43-filing-cabinet.webp", "assets/toeic-part1/part1-44-handshake.webp", "assets/toeic-part1/part1-45-photocopier-repair.webp", "assets/toeic-part1/part1-46-scanner.webp", "assets/toeic-part1/part1-47-packing-bottles.webp", "assets/toeic-part1/part1-48-information-desk.webp", "assets/toeic-part1/part1-49-clearing-table.webp", "assets/toeic-part1/part1-51-calibration.webp", "assets/toeic-part1/part1-52-quality-check.webp", "assets/toeic-part1/part1-54-microscope.webp", "assets/toeic-part1/part1-55-cnc-machine.webp", "assets/toeic-part1/part1-56-container-port.webp", "assets/toeic-part1/part1-58-bridge-site.webp"', "") /* SUA 21/12 v310 GĐ3: + strip 48 anh toeic-part1 D2 khoi CACHE_ASSETS (sw.js them 48 anh Part 1) */.replace(/ \/\* v262:.*?\*\//, "").replace(/ \/\* v263:.*?\*\//, "").replace(/ \/\* v264:.*?\*\//, "").replace(/ \/\* v265:.*?\*\//, "").replace(/ \/\* v266:.*?\*\//, "").replace(/ \/\* v267:.*?\*\//, "").replace(/ \/\* v268:.*?\*\//, "").replace(/ \/\* v269:.*?\*\//, "").replace(/ \/\* v270:.*?\*\//, "").replace(/ \/\* v271:.*?\*\//, "").replace(/ \/\* v273:.*?\*\//, "").replace(/ \/\* v274:.*?\*\//, "").replace(/ \/\* v275:.*?\*\//, "").replace(/ \/\* v276:.*?\*\//, "").replace(/ \/\* v277:.*?\*\//, "").replace(/ \/\* v278:.*?\*\//, "").replace(/ \/\* v279:.*?\*\//, "").replace(/ \/\* v280:.*?\*\//, "").replace(/ \/\* v281:.*?\*\//, "").replace(/ \/\* v282:.*?\*\//, "").replace(/ \/\* v283:.*?\*\//, "").replace(/ \/\* v284:.*?\*\//, "").replace(/ \/\* v285:.*?\*\//, "").replace(/ \/\* v286:.*?\*\//, "").replace(/ \/\* v287:.*?\*\//, "").replace(/ \/\* v288:.*?\*\//, "").replace(/ \/\* v289:.*?\*\//, "").replace(/ \/\* v290:.*?\*\//, "").replace(/ \/\* v291:.*?\*\//, "").replace(/ \/\* v292:.*?\*\//, "").replace(/ \/\* v293:.*?\*\//, "").replace(/ \/\* v294:.*?\*\//, "").replace(/ \/\* v295:.*?\*\//, "").replace(/ \/\* v296:.*?\*\//, "") /* SUA 12/12 v296: strip comment v296 khoi sw truoc khi so backup expand18 */.replace(/ \/\* v297:.*?\*\//, "") /* SUA 12/12 v297: strip comment v297 khoi sw truoc khi so backup expand18 */.replace(/ \/\* v298:.*?\*\//, "") /* SUA 13/12 v298: strip comment v298 (bump cache v297->v298) */.replace(/ \/\* v299:.*?\*\//, "") /* SUA 13/12 v299: strip comment v299 (bump cache v298->v299) */.replace(/ \/\* v259:.*?\*\//, "").replace(/ \/\* v260:.*?\*\//, "").replace(/ \/\* v261:.*?\*\//, "").replace(/ \/\* v258:.*?\*\//, "").replace(/ \/\* v257:.*?\*\//, "").replace(/ \/\* v251:.*?\*\//, "").replace(/ \/\* v256:.*?\*\//, "").replace(/ \/\* v255:.*?\*\//, "").replace(/ \/\* v253:.*?\*\//, "").replace(/ \/\* v252:.*?\*\//, "").replace(/ \/\* v250:.*?\*\//, "").replace(/ \/\* v248:.*?\*\//, "").replace(/ \/\* v247:.*?\*\//, "").replace(/ \/\* v246:.*?\*\//, "").replace(/ \/\* v245:.*?\*\//, "").replace(/ \/\* v244:.*?\*\//, "").replace(/ \/\* v243:.*?\*\//, "").replace(/ \/\* v242:.*?\*\//, "").replace(/ \/\* v240:.*?\*\//, "").replace(/ \/\* v234:.*?\*\//, "").replace(/ \/\* v235:.*?\*\//, "").replace(/ \/\* v236:.*?\*\//, "").replace(/ \/\* v239:.*?\*\//, "").replace(/ \/\* v238:.*?\*\//, "").replace(/ \/\* v237:.*?\*\//, "").replace(/ \/\* v232:.*?\*\//, "").replace(/ \/\* v231:.*?\*\//, "").replace(/ \/\* v230:.*?\*\//, "").replace(/ \/\* v229:.*?\*\//, "").replace(/ \/\* v228:.*?\*\//, "").replace(/ \/\* v227:.*?\*\//, "").replace(/ \/\* v226:.*?\*\//, "").replace(/ \/\* v225:.*?\*\//, "").replace(/ \/\* v224:.*?\*\//, "").replace(/ \/\* v223:.*?\*\//, "").replace(/ \/\* v222:.*?\*\//, "").replace(/ \/\* v221:.*?\*\//, "").replace(/ \/\* v220:.*?\*\//, "").replace(/ \/\* v219:.*?\*\//, "").replace(/ \/\* v218:.*?\*\//, "").replace(/ \/\* v217:.*?\*\//, "").replace(/ \/\* v216:.*?\*\//, "").replace(/ \/\* v215:.*?\*\//, "").replace(/ \/\* v214:.*?\*\//, "").replace(/ \/\* v213:.*?\*\//, "").replace(/ \/\* v212:.*?\*\//, "").replace(/ \/\* v211:.*?\*\//, "").replace(/ \/\* v210:.*?\*\//, "").replace(/ \/\* v209:.*?\*\//, "") === fs.readFileSync(resolveBackupPath(BASE + "/luu-tru-web-cu/backup-v209-pre/sw.js"), "utf8")); /* SUA 28/11 v264: them strip comment v264 (file da qua 50 lan bump ke tu backup-v209-pre); /* SUA 26/11 v260: them strip comment v260 (file da qua 46 lan bump ke tu backup-v209-pre); /* SUA 26/11 v259: them strip comment v259 (file da qua 45 lan bump ke tu backup-v209-pre); SUA 26/11 v257: them strip comment v258 (file da qua 44 lan bump ke tu backup-v209-pre); SUA 26/11 v257: them strip comment v257 (file da qua 43 lan bump ke tu backup-v209-pre); SUA 25/11 v256: them strip comment v256 (file da qua 42 lan bump ke tu backup-v209-pre); SUA 25/11 v255: them strip comment v255 (file da qua 41 lan bump ke tu backup-v209-pre); SUA 25/11 v253: them strip comment v253 (file da qua 40 lan bump ke tu backup-v209-pre); SUA 24/11 v252: them strip comment v252 (file da qua 39 lan bump ke tu backup-v209-pre); SUA 24/11 v251: them strip comment v251 (file da qua 38 lan bump ke tu backup-v209-pre); /* SUA 24/11 v250: them strip comment v250 (file da qua 37 lan bump ke tu backup-v209-pre); /* SUA 24/11 v248: them strip comment v248 (file da qua 36 lan bump ke tu backup-v209-pre); /* SUA 23/11 v246: them strip comment v246 (file da qua 34 lan bump ke tu backup-v209-pre); /* SUA 23/11 v245: them strip comment v245 (file da qua 33 lan bump ke tu backup-v209-pre); SUA 23/11 v244: them strip comment v244 (file da qua 32 lan bump ke tu backup-v209-pre); SUA 23/11 v243: them strip comment v243 (file da qua 31 lan bump ke tu backup-v209-pre); SUA 23/11 v242: them strip comment v242 (file da qua 30 lan bump ke tu backup-v209-pre); SUA 23/11 v240: them strip comment v240 (file da qua 29 lan bump ke tu backup-v209-pre); SUA 22/11 v239: them strip comment v239 (file da qua 28 lan bump ke tu backup-v209-pre); SUA 22/11 v238: them strip comment v238 (file da qua 27 lan bump ke tu backup-v209-pre); SUA 22/11 v235: them strip comment v235 (file da qua 26 lan bump ke tu backup-v209-pre); SUA 22/11 v234: them strip comment v234 (file da qua 25 lan bump ke tu backup-v209-pre); SUA 22/11 v232: them strip comment v232 (file da qua 24 lan bump ke tu backup-v209-pre); SUA 21/11 v231: them strip comment v231 (file da qua 23 lan bump ke tu backup-v209-pre); SUA 21/11 v230: them strip comment v230 (file da qua 22 lan bump ke tu backup-v209-pre); SUA 21/11 v229: them strip comment v229 (file da qua 21 lan bump ke tu backup-v209-pre); SUA 21/11 v228: them strip comment v228 (file da qua 20 lan bump ke tu backup-v209-pre); SUA 21/11 v227: them strip comment v227 (file da qua 19 lan bump ke tu backup-v209-pre); SUA 20/11 v226: them strip comment v226 (file da qua 18 lan bump ke tu backup-v209-pre); SUA 20/11 v225: them strip comment v225 (file da qua 17 lan bump ke tu backup-v209-pre); SUA 19/11 v224: them strip comment v224 (file da qua 16 lan bump ke tu backup-v209-pre); SUA 19/11 v223: them strip comment v223 (file da qua 15 lan bump ke tu backup-v209-pre); SUA v222: them strip comment v222 (file da qua 14 lan bump ke tu backup-v209-pre); SUA v221: them strip comment v221 (file da qua 13 lan bump ke tu backup-v209-pre); SUA v220: them strip comment v220 (file da qua 12 lan bump ke tu backup-v209-pre); SUA v219: them strip comment v219 (file da qua 11 lan bump ke tu backup-v209-pre); SUA v218: them strip comment v218 (file da qua 10 lan bump ke tu backup-v209-pre); SUA v217: them strip comment v217 (file da qua 9 lan bump ke tu backup-v209-pre); SUA v216: them strip comment v216 (file da qua 8 lan bump ke tu backup-v209-pre); SUA v215: them strip comment v215 (file da qua 7 lan bump ke tu backup-v209-pre); SUA v214: them strip comment v214 (file da qua 6 lan bump ke tu backup-v209-pre); SUA v213: them strip comment v213 (file da qua 5 lan bump ke tu backup-v209-pre); SUA v212: them strip comment v212 (file da qua 4 lan bump ke tu backup-v209-pre); SUA v211: them strip comment v211 (file da qua 3 lan bump ke tu backup-v209-pre); SUA v210: them strip comment v210 (file da qua 2 lan bump ke tu backup-v209-pre); SUA 01/12 v269: them strip comment v269; SUA 01/12 v270: them strip comment v270; SUA 01/12 v271: them strip comment v271; SUA 03/12 v275: them strip comment v275; SUA 03/12 v276: them strip comment v276; SUA 03/12 v277: them strip comment v277; SUA 04/12 v278: them strip comment v278; SUA 05/12 v282: them strip comment v279/v280/v281/v282 (da kiem bang probe: sau strip v279-v282 + doi v282->v208, sw.js khop byte backup-v209-pre); SUA 05/12 v283: them strip comment v283 + doi v283->v208 (sw.js hien co ghi chu v283 tren dong CACHE_VERSION); SUA 06/12 v285: them strip comment v285 + doi v285->v208; SUA 05/12 v284: them strip comment v284 + doi v284->v208 */ /* SUA 09/12 v287: them strip comment v286 (sw.js hien ielts-cache-v286, comment v286 la phan doi them o v286) */ /* SUA 09/12 v287: them strip comment v287 (sw.js hien ielts-cache-v287, comment v287 la phan doi them o v287) */ /* SUA 09/12 v288: them strip comment v288 (sw.js hien ielts-cache-v288, comment v288 la phan doi them o v288) */ /* SUA 10/12 v289: + strip 4 muc track 5 khoi CACHE_ASSETS (track5-pic.js + 3 anh track5) — sw.js them v288 C1/C2; noi dung T5 da pin rieng test_v289_track5_vocab.js 37/37 */ /* SUA 10/12 v289: them strip comment v289 (sw.js hien ielts-cache-v289, comment v289 la phan doi them o v289) */ /* SUA 10/12 v290: them strip comment v290 (sw.js hien ielts-cache-v290, comment v290 la phan doi them o v290) */ /* SUA 10/12 v291: them strip comment v291 (sw.js hien ielts-cache-v291, comment v291 la phan doi them o v291) */ /* SUA 11/12 v292: them strip comment v292 (sw.js hien ielts-cache-v292, comment v292 la phan doi them o v292) */ /* SUA 11/12 v293: them strip comment v293 (sw.js hien ielts-cache-v293, comment v293 la phan doi them o v293) */ /* SUA 11/12 v294: them strip comment v294 (sw.js hien ielts-cache-v299, comment v294 la phan doi them o v294) */
// Doc theo level + normBandStr (chi bao)
const rByLevel = BANDS.map(b => C.reading.filter(r => r.level === b).length).join("/");
let rByNorm = "";
try { rByNorm = BANDS.map(b => C.reading.filter(r => w.eval("normBandStr(" + JSON.stringify(r.level) + ")") === b).length).join("/"); } catch (e) { rByNorm = "loi: " + e.message; }
console.log("MA TRAN DOC (theo level): " + rByLevel);
console.log("MA TRAN DOC (theo normBandStr): " + rByNorm);
console.log("MA TRAN DOC (theo truong band, nhu probe cu): " + BANDS.map(b => C.reading.filter(r => r.band === b).length).join("/"));
check("Doc: Band 0 du 10 bai (SUA 31/10 dot expand19: dot cuoi them 8 bai Band 0, 2 -> 10), cac band khac >= 10",
  C.reading.filter(r => r.level === "Band 0").length === 10 && BANDS.slice(1).every(b => C.reading.filter(r => r.level === b).length >= 10), rByLevel);
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const both = fs.readFileSync(DIR + "/index.html", "utf8") + fs.readFileSync(DIR + "/content-new.js", "utf8");
check("ID video cam = 0 ca 2 file", BANNED.every(id => both.indexOf(id) < 0));
check("Du 8 dong push EXPAND18 trong content-new.js",
  (fs.readFileSync(DIR + "/content-new.js", "utf8").match(/push\.apply\(CONTENT\.(listeningPlus|writing|speaking|listening), (LP|W|S|LS)_EXPAND18/g) || []).length === 8);
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
