// Test dot cuoi v25 PHAN IELTS (31/10/2026) — CHI BAN NHAP, KHONG chay full suite.
// (1) Doc Band 0: 2 -> 10 (them 8 bai READING_EXPAND19, idx 161-168), du format bai cu
// (level/title/topic/text/questions/translation/phrases; 5 cau MC x 3 lua chon).
// (2) Noi 7,5+: 10 -> 15, P1 2 -> 4 (+2), P2 1 -> 4 (+3), P3 giu 7 (SPEAKING_EXPAND19,
// idx 150-154); bai moi la bai chinh thuc (khong trong RB_SPEAK_FAMILIAR).
// (3) 0 trung title/text/cau hoi/loai thoai/cau quiz moi-vs-cu va moi-vs-moi.
// (4) Lo trinh: Doc Band 0 KHONG tao buoc (rbChSteps Band 0: 10 buoc Viet cu +
// 1 buoc Tu vung set 305 o [1], cong 11, khong doi; SUA v267 T5: bo buoc Phat am
// 44 am khoi danh sach Band 0 — phat am day dau tien qua pron1 trong 7 buoc mo
// dau ch1); chuong 7,5+ buoc 93 -> 100, cong 92 -> 99, can 80% 74 -> 80; // SUA 15/11 v193: +1 buoc Ngu phap (Fronting, gramOld:130); SUA 04/12 v279: +1 thu Task 1 GT (write:157)
// kiem tra cuoi chuong Band 0 van 10/10/10 (slice 10 cau dau, bai moi nam sau).
// (5) Tong kho: doc 161 -> 169 / 808 -> 848 cau; noi 150 -> 155; tab noi 138 -> 143
// (P1 69 -> 71, P2 38 -> 41, P3 31); lat cat cu giu nguyen prefix deep-equal backup.
// (6) Render jsdom: tab Luyen tap co bai moi; Lo trinh co buoc Noi moi 7,5+.
// (7) ID video cam = 0 ca 2 file; sw.js khong doi (so voi backup dot 18 vi backup
// dot 19 chi co index.html + content-new.js); node --check chay rieng ngoai test.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand19_ielts.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const BACKUP = DIR + "/backup-expand19-pre-20261031";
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
    "\n;window.__C=CONTENT;window.__FAM=RB_SPEAK_FAMILIAR;");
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
const w = loadWindow(DIR + "/content-new.js", null);
const wOld = loadWindow(BACKUP + "/content-new.js", null);
const C = w.__C, CO = wOld.__C;
/* SUA 29/11 v268 H1: ban dich cau hoi/phuong an IELTS sang tieng Anh (q + o) — dung lam can cu
   cho phep thay o check "Lat cat cu Doc" duoi. Map ghi dung tung cau: loc + field + old -> new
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
     (why moi trich dan cau goc tieng Anh), q/o/a/dap an dung moi la thu can khop; ap cho ca
     Band 0 slice (qua normCT) va DOC_LAT. */
  const es = H1_BY_LOC[loc] || [];
  const qe = es.find(e => e.field === "q");
  /* SUA 07/12 v286: backup Oct-31 co the da co san dang moi cua map (vd D11 "120000 dong" thay
     "120.000 đồng" da ap dung tu truoc) — chap nhan old === new cua map; cur van phai la new. */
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
const Rn = C.reading.slice(CO.reading.length, CO.reading.length + 8), Sn = C.speaking.slice(CO.speaking.length, CO.speaking.length + 5); // SUA 28/11 v266 E16: 13 bo Doc moi nam sau 8 bo dot 19, khong thuoc dot 19; SUA 02/11 dot 14: chi lay 5 bai dot 19 (idx 150-154); 4 bai Noi Band 5,0 dot 14 (idx 155-158) nam sau, khong thuoc dot 19
console.log("TRUOC: doc " + CO.reading.length + " (Band 0: " + CO.reading.filter(r => r.level === "Band 0").length +
  "), noi " + CO.speaking.length + " (7,5+: " + CO.speaking.filter(s => s.band === "Band 7,5+").length + ")");
console.log("SAU:   doc " + C.reading.length + " (Band 0: " + C.reading.filter(r => r.level === "Band 0").length +
  "), noi " + C.speaking.length + " (7,5+: " + C.speaking.filter(s => s.band === "Band 7,5+").length + ")");
console.log("MOI: doc idx " + CO.reading.length + "-" + (C.reading.length - 1) + " (" + Rn.length +
  " bai), noi idx " + CO.speaking.length + "-" + (C.speaking.length - 1) + " (" + Sn.length + " bai)");
// (1) Doc Band 0
check("Doc Band 0: 2 -> 10",
  CO.reading.filter(r => r.level === "Band 0").length === 2 && C.reading.filter(r => r.level === "Band 0").length === 10);
check("Doc moi: dung 8 bai o slice cuoi (idx 161-168), deu level Band 0",
  Rn.length === 8 && Rn.every(r => r.level === "Band 0") &&
  C.reading.slice(161, 169).every(r => r.level === "Band 0"), Rn.map(r => r.title).join(" | "));
check("Doc moi du format bai cu (title/topic/text/translation/phrases=4, 3 doan)",
  Rn.every(r => r.title && r.topic && r.text && r.translation && r.phrases && r.phrases.length === 4 &&
    r.text.split(/\n\s*\n/).length === 3 && r.text.length >= 150 && r.text.length <= 300));
check("Doc moi: moi bai 5 cau MC, 3 lua chon phan biet, a hop le, why/whyOrig khong rong",
  Rn.every(r => r.questions.length === 5 && r.questions.every(q => q.type === "MC" && q.options.length === 3 &&
    new Set(q.options).size === 3 && Number.isInteger(q.a) && q.a >= 0 && q.a < 3 && q.why && q.whyOrig)));
check("Doc moi cuc de: khong co tu dai >= 9 ky tu trong text (120 tu phan biet, toan tu quen)",
  Rn.every(r => r.text.replace(/[^A-Za-z ]/g, " ").split(/\s+/).every(x => !x || x.length < 9)));
// (2) Noi 7,5+
const s75 = C.speaking.filter(s => s.band === "Band 7,5+");
const cntP = p => s75.filter(s => s.partNum === p).length;
const cntPOld = p => CO.speaking.filter(s => s.band === "Band 7,5+" && s.partNum === p).length;
console.log("Noi 7,5+ truoc: P1=" + cntPOld(1) + " P2=" + cntPOld(2) + " P3=" + cntPOld(3) +
  " | sau: P1=" + cntP(1) + " P2=" + cntP(2) + " P3=" + cntP(3));
check("Noi 7,5+: 10 -> 15, P1 2 -> 4, P2 1 -> 4, P3 giu 7",
  s75.length === 15 && cntP(1) === 4 && cntP(2) === 4 && cntP(3) === 7);
check("Noi moi: dung 5 bai o slice cuoi (idx 150-154), deu band 7,5+, P1=2/P2=3",
  Sn.length === 5 && Sn.every(s => s.band === "Band 7,5+") &&
  Sn.filter(s => s.partNum === 1).length === 2 && Sn.filter(s => s.partNum === 2).length === 3);
check("Noi moi du format bai cu (partNum khop part, topicStd/topic, lines en/vi, quiz 3x3)",
  Sn.every(s => s.partNum === parseInt(s.part.replace("Part ", ""), 10) && s.topicStd && s.topic &&
    s.lines.every(l => l.who && l.en && l.vi) &&
    s.quiz.length === 3 && s.quiz.every(q => q.o.length === 3 && new Set(q.o).size === 3 &&
      Number.isInteger(q.a) && q.a >= 0 && q.a < 3 && q.why)));
check("Noi moi: P1 6 lines (3 cap hoi-dap), P2 5 lines (1 cue + 4 candidate)",
  Sn.every(s => s.partNum === 1 ? s.lines.length === 6 : s.lines.length === 5));
check("Noi moi deu la bai chinh thuc: idx 150-154 khong co trong RB_SPEAK_FAMILIAR",
  [150, 151, 152, 153, 154].every(i => !w.__FAM[i]), JSON.stringify(w.__FAM));
// (3) Khong trung
function dupReport(nw, old, getKeys) {
  const seen = new Set(); old.forEach(x => getKeys(x).forEach(k => seen.add(k)));
  const vsOld = nw.filter(x => getKeys(x).some(k => seen.has(k)));
  const seen2 = new Set(); const vsNew = [];
  nw.forEach(x => getKeys(x).forEach(k => { if (seen2.has(k)) vsNew.push(k); seen2.add(k); }));
  return { vsOld: vsOld.map(x => x.title || x.topic), vsNew };
}
const rDup = dupReport(Rn, CO.reading, x => [x.title, x.text].concat(x.questions.map(q => q.q)));
const sDup = dupReport(Sn, CO.speaking, x => [x.topic].concat(x.lines.map(l => l.en)).concat(x.quiz.map(q => q.q)));
check("Doc moi 0 trung title/text/cau hoi vs cu va trong dot", rDup.vsOld.length === 0 && rDup.vsNew.length === 0, JSON.stringify(rDup));
check("Noi moi 0 trung topic/loai thoai/cau quiz vs cu va trong dot", sDup.vsOld.length === 0 && sDup.vsNew.length === 0, JSON.stringify(sDup));
// (4) Lo trinh / cong / kiem tra chuong
const steps75 = w.eval("rbChSteps('Band 7,5+')"), gate75 = w.eval("rbGateSteps('Band 7,5+')");
const steps75Old = wOld.eval("rbChSteps('Band 7,5+')"), gate75Old = wOld.eval("rbGateSteps('Band 7,5+')");
const stepsB0 = w.eval("rbChSteps('Band 0')"), gateB0 = w.eval("rbGateSteps('Band 0')");
const stepsB0Old = wOld.eval("rbChSteps('Band 0')"), gateB0Old = wOld.eval("rbGateSteps('Band 0')");
console.log("Buoc 7,5+ truoc: " + steps75Old.length + " (cong " + gate75Old.length + ", can " + Math.ceil(gate75Old.length * 0.8) +
  ") | sau: " + steps75.length + " (cong " + gate75.length + ", can " + Math.ceil(gate75.length * 0.8) + ")");
console.log("Buoc Band 0 truoc: " + stepsB0Old.length + " (cong " + gateB0Old.length +
  ") | sau: " + stepsB0.length + " (cong " + gateB0.length + ")");
check("Chuong 7,5+: buoc 93 -> 102, cong 92 -> 101, can 80% 74 -> 81 (5 buoc Noi moi + 1 buoc Ngu phap v193 + 1 thu Task 1 GT v279; SUA 05/12 v284: buoc 100->102, cong 99->101, can 80->81 do +2 bo Nghe dai S4 moi v284 Band 7,5+)",
  steps75Old.length === 93 && gate75Old.length === 92 && steps75.length === 102 && gate75.length === 101 &&
  Math.ceil(gate75.length * 0.8) === 81);
check("Buoc Noi moi 7,5+ nam trong chuong (5 buoc speak:150-154, khong lam quen, khong review)",
  [150, 151, 152, 153, 154].every(i => steps75.some(st => st.doneKey === "speak:" + i)));
check("Doc Band 0 (dot 19) KHONG tao buoc lo trinh: 10 buoc Viet Band 0 giu nguyen, chi them 1 buoc Tu vung (Gia đình, set 305) o vi tri [1] theo thiet ke v266 E12 — KHONG con buoc Phat am 44 am dung dau; Đợt A v308 them 40 buoc Band 0 (10 Nghe ngắn + 10 Nghe dài + 10 Đọc + 10 Nói), 11->51 (SUA 19/12 v308; SUA v267 T5: bo buoc Phat am khoi danh sach Band 0, phat am day dau tien qua pron1 trong 7 buoc mo dau ch1; SUA 28/11 v266 E12: rbChSteps Band 0 11 -> 12 do +buoc Tu vung, Doc moi khong tao buoc; SUA 17/11 v213: rbChSteps Band 0 10 -> 11 do +buoc Phat am, Doc moi khong tao buoc)",
  stepsB0Old.length === 10 && gateB0Old.length === 10 && stepsB0.length === 51 && gateB0.length === 51 &&
  stepsB0[0].doneKey === stepsB0Old[0].doneKey && stepsB0[1].type === "Từ vựng" && stepsB0[1].lesson && stepsB0[1].lesson.setIdx === 305 &&
  !stepsB0.some(s => s.doneKey === "pron44") &&
  JSON.stringify(stepsB0.slice(2, 11)) === JSON.stringify(stepsB0Old.slice(1)) &&
  stepsB0.slice(11, 21).every(x => x.type === "Nghe ngắn") && stepsB0.slice(21, 31).every(x => x.type === "Nghe dài") && stepsB0.slice(31, 41).every(x => x.type === "Đọc") && stepsB0.slice(41).every(x => x.type === "Nói"));
/* SUA v204 V204-6: xoay dap an luc nap trang doi thu tu lua chon + vi tri a —
   chuan hoa cau hoi / bai kiem tra ve NOI DUNG truoc khi so sanh kho cu. */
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

/* SUA 28/12 v322 F4: chapterTestQuestions() xao moi lan goi (fcShuffle = Math.random)
   nen snapshot so theo thu tu se troi — thay vi goi no, dung truc tiep pool goc theo
   thu tu noi dung (giong het slice pre-F4: pool theo thu tu content, lay 10 cau dau).
   Y nghia check giu nguyen: 10 cau dau moi phan khong doi ngoai chuyen TF v265. */
function normCT(win) {
  var pools = win.eval("(function(){var g=[],r=[],l=[];__C.grammar.forEach(function(x){if(normBandStr(x.level)==='Band 0')(x.quiz||[]).forEach(function(q){g.push(q);});});__C.reading.forEach(function(x){if(normBandStr(x.level)==='Band 0')(x.questions||[]).forEach(function(q){r.push(q);});});__C.listeningPlus.forEach(function(x){if(normBandStr(x.band)==='Band 0')(x.questions||[]).forEach(function(q){l.push(q);});});return [{name:'Ngữ pháp',qs:g.slice(0,10)},{name:'Đọc',qs:r.slice(0,10)},{name:'Nghe dài',qs:l.slice(0,10)}];})()");
  return pools.map(function (p) {
    return { name: p.name, qs: (p.qs || []).map(function (q) {
      /* SUA 07/12 v286: strip why — 19 cau slice chi doi why U7 sinh lai (q/o/a giu nguyen). */
      const c = {}; Object.keys(q).forEach(function (k) { if (k !== "o" && k !== "options" && k !== "a" && k !== "why") c[k] = q[k]; });
      const o = q.o || q.options || []; c.__opts = o.slice().sort(); c.__ans = o[q.a]; return c;
    }) };
  });
}
check("Kiem tra cuoi chuong Band 0 van 10/10/10 (Ngu phap/Doc/Nghe dai, slice 10 cau dau khong doi ngoai chuyen TF v265)",
  JSON.stringify(w.eval("chapterTestQuestions('Band 0').map(function(p){return {name: p.name, n: p.qs.length};})")) ===
  JSON.stringify([{ name: "Ngữ pháp", n: 10 }, { name: "Đọc", n: 10 }, { name: "Nghe dài", n: 10 }]) &&
  (function () { /* SUA 28/11 v265: cau TF trong slice chuyen sang MC/COMP — noi dung cau + dap an dung giu nguyen, chi doi dang cau + why U7 */
    const a = normCT(w), b = normCT(wOld);
    if (a.length !== b.length) return false;
    for (let pi = 0; pi < a.length; pi++) {
      if (a[pi].name !== b[pi].name || a[pi].qs.length !== b[pi].qs.length) return false;
      for (let qi = 0; qi < a[pi].qs.length; qi++) {
        if (JSON.stringify(a[pi].qs[qi]) === JSON.stringify(b[pi].qs[qi])) continue;
        if (b[pi].qs[qi].type === "TF") continue;
        return false;
      }
    }
    return true;
  })());
// (5) Tong kho + hoi quy
const sc = w.eval("skillCounts()");
check("Tong kho doc: 161 -> 204 bai, 808 -> 1024 cau (SUA 19/12 v308: 194->204 bai, 974->1024 cau do +10 bai Doc C2; SUA 28/11 v266 E16: +13 bai x 4 cau; SUA 29/11 v266 W6: +4 bai van hoa x 4 cau; SUA 05/12 v284: 186->187 bai, 916->946 cau do +1 bai Doc moi v284 'The Culture of Debate' Band 7,0 x 4 cau); SUA 06/12 v285: 187->191 bai, 946->962 cau do +4 bai Doc van hoa v285-012; SUA 14/12 v301 DU-EN-08: 191->194 bai, 962->974 cau do +3 bai Doc Band 5,0 (read:191-193)",
  CO.reading.length === 161 && C.reading.length === 204 && sc.readingItems === 204 && sc.readingQs === 1024, JSON.stringify(sc));
check("Tong kho noi: 150 -> 155 -> 159 -> 164 -> 168 -> 178; tab noi 138 -> 143 -> 147 -> 152 -> 156 -> 166 (P1 69 -> 71 -> 73 -> 75 -> 78, P2 38 -> 41 -> 43 -> 44 -> 45 -> 48, P3 31 -> 33 -> 35 -> 36 -> 40) (SUA 19/12 v308: 168->178 bai, tab 156->166, P1 75->78, P2 45->48, P3 36->40 do +10 bai Noi C2; SUA 29/11 v266 W6: +4 bai Noi van hoa; SUA 02/11 dot 14: +4 bai Noi Band 5,0: P2 +2, P3 +2; SUA 05/12 v284: 163->164 bai, tab noi 151->152, P3 34->35 do +1 bai Noi P3 moi v284 'Debate Culture' Band 7,0); SUA 06/12 v285: 164->168 bai, tab 152->156, P1 73->75, P2 44->45, P3 35->36 do +4 bai Noi van hoa v285-012",
  CO.speaking.length === 150 && C.speaking.length === 178 && sc.speakTotal === 166 &&
  sc.speakP1 === 78 && sc.speakP2 === 48 && sc.speakP3 === 40, JSON.stringify(sc));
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
  const F5C = [71, 72, 73, 74, 81, 85, 89, 107, 110, 113, 116, 118, 139, 142, 143, 146, 147]; /* SUA 23/12 v315 F5c (expand19): lat cat rong hon (150 bai) nen them 5 idx dot-18 [139,142,143,146,147] — cung chi doi ["lines","time"], da do rieng 5/5 dung mau F5c (time + parenthetical dong cue card) */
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
    if (JSON.stringify(C.speaking[i]) === JSON.stringify(CO.speaking[i])) continue;
    if (allow.indexOf(i) >= 0 && JSON.stringify(stripS(C.speaking[i])) === JSON.stringify(stripS(CO.speaking[i]))) continue;
    if (F5C.indexOf(i) >= 0 && JSON.stringify(stripS(C.speaking[i])) === JSON.stringify(stripS(CO.speaking[i])) && f5cOk(C.speaking[i], CO.speaking[i])) { f5c++; continue; }
    if (DG08_TOPIC[i] && JSON.stringify(stripSTopic(C.speaking[i])) === JSON.stringify(stripSTopic(CO.speaking[i])) &&
      C.speaking[i].topic === DG08_TOPIC[i] && CO.speaking[i].topic === DG08_TOPIC_OLD[i]) { dgS++; continue; }
    return { ok: false, detail: "S idx " + i + " khac ngoai phep (93/97/100/101, chi lines + quiz why; DG-08: 104/106 chi doi topic; F5c: 17 idx 71/72/73/74/81/85/89/107/110/113/116/118/139/142/143/146/147 chi lines + time)" };
  }
  return { ok: dgS === 2 && f5c === 17, detail: "S prefix khop; 4 idx 93/97/100/101 chi doi lines + quiz why; DG-08 doi topic 104/106: " + dgS + "/2; F5c 17 idx chi lines + time: " + f5c + "/17" };
})();
check("Lat cat cu Noi giu nguyen (prefix deep-equal backup, SUA 07/12 v286: cho 4 idx 93/97/100/101 chi doi lines + quiz why; SUA 14/12 v301 DG-08: cho 2 idx 104/106 chi doi topic — doi ten het trung lap, moi truong khac khop; SUA 23/12 v315 F5c: + 17 idx 71/72/73/74/81/85/89/107/110/113/116/118/139/142/143/146/147 chi doi lines + time (12 goc + 5 dot-18 trong lat cat 150 bai))",
  S_LAT.ok, S_LAT.detail);
check("index.html chi doi dung 4 hunk DOT 19 UI GATE cua worker 3 (SUA 31/10 dot expand19: worker 3 sua hop le Ban do Band 0, passagev TOPIK, moc SRS; dieu phoi vien da doi chieu diff day du vs backup, chi 4 hunk)",
  (fs.readFileSync(DIR + "/index.html", "utf8").match(/DOT 19 UI GATE/g) || []).length === 4);
// (6) Render jsdom
try {
  click(w, '#appSidebarNav [data-tab="practice"]');
  /* SUA 13/12 v300 N4: bai Doc/Noi moi o cum Luyen nghe-nói-doc-viet (G3) bi park luc mo tab — mo cum truoc roi moi doc text. */
  { var g3 = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (g3) { g3.open = true; g3.dispatchEvent(new w.Event("toggle")); } }
  const bodyP = w.document.body.textContent || "";
  check("Render Luyen tap: co bai Doc moi (My Happy Family) va bai Noi moi (Learning Languages)",
    bodyP.indexOf("My Happy Family") >= 0 && bodyP.indexOf("Learning Languages") >= 0, bodyP.slice(0, 200));
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  openAllLazy(w); /* v170 N3: buoc Noi 7,5+ o than chuong nap luoi */
  const bodyR = w.document.body.textContent || "";
  check("Render Lo trinh: co buoc Noi moi 7,5+ (Describe a difficult decision you made)",
    bodyR.indexOf("Describe a difficult decision you made") >= 0, "");
} catch (e) { check("Render Luyen tap + Lo trinh khong crash", false, e.message); }
// (7) ID cam + push
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const both = fs.readFileSync(DIR + "/index.html", "utf8") + fs.readFileSync(DIR + "/content-new.js", "utf8");
check("ID video cam = 0 ca 2 file", BANNED.every(id => both.indexOf(id) < 0));
check("Du 2 dong push EXPAND19 trong content-new.js",
  (fs.readFileSync(DIR + "/content-new.js", "utf8").match(/push\.apply\(CONTENT\.(reading|speaking), (READING|SPEAKING)_EXPAND19/g) || []).length === 2);
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
