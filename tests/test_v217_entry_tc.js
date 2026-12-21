/* v217 (1): Kiem tra dau vao 4 ky nang TC (tcEntryFour) — sao chep mau EN v209.
   Nghe: TC_LISTEN[6] part 3 (3 cau) + [8] part 4 (3 cau).
   Doc: TC_READ[11] "Quang cao tuyen dung" (4 cau san) + 1 cau tu soan ve luong = 5 cau.
   Noi: 3 cau tieng Anh cong so tu soan. Viet: 1 de 30-50 tu + bai mau 42 tu +
   tu cham 4 tieu chi (AI chi VIP). Xep chang: ti le dung trung binh ->
   diem tuong duong /12 -> tcEntryStageFor.
   Kiem: N1 du lieu; N2 nhan muc; N3 ghep Noi; N4 Viet; N5 ket qua (5/6+4/5+
   Noi ~84%+Viet muc 6 -> chang 2/TOEIC ~750); N6 bo qua Noi+Viet -> van ra
   chang cao nhat; N7 dung 0 -> chang 0; N8 lesson type + man chao; N9 mini cu;
   N10 khong chuoi cam (QT-09).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v217_entry_tc.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(cjsPath, cnPath, htmlPath) {
  const htmlSrc = fs.readFileSync(htmlPath, "utf8");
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
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(cjsPath, "utf8") + "\n" + fs.readFileSync(cnPath, "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__C = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__evalErr = evalErr;
  return w;
}
function validMC(q) {
  const opts = q.o || q.options;
  return Array.isArray(opts) && opts.length >= 2 && typeof q.a === "number" && q.a >= 0 && q.a < opts.length && opts.every(o => typeof o === "string" && o.trim());
}
function qText(q) { return String(q.q || q.text || q.prompt || ""); }

const wNew = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
check("nap khong loi (nhap v217 TC)", !wNew.__evalErr, wNew.__evalErr);
const C = wNew.__C;
const L = wNew.eval("TC4_LISTEN"), R = wNew.eval("TC4_READ"), S = wNew.eval("TC4_SPEAK"), W = wNew.eval("TC4_WRITE");
const CFG = wNew.eval("E4_TRACK_CFG.tc");

/* N1: du lieu ZH4. */
check("N1a Nghe: 2 doan TC_LISTEN part 3 -> part 4, moi doan 3 cau MC hop le", (() => {
  if (!Array.isArray(L) || L.length !== 2) return false;
  if (L[0].li === L[1].li) return false;
  const bank = wNew.eval("TC_LISTEN");
  return L.every(function (s) {
    const it = bank[s.li];
    if (!it || !it.script) return false;
    return Array.isArray(it.qs) && it.qs.length === 3 && it.qs.every(validMC);
  }) && bank[L[0].li].part === 3 && bank[L[1].li].part === 4;
})(), JSON.stringify(L));
check("N1b Doc: TC_READ[11] part 7, 4 cau san + 1 cau tu soan = 5 cau hop le, co ban dich Viet", (() => {
  const rd = wNew.eval("TC_READ")[R.ri];
  if (!rd || rd.part !== 7 || !rd.passage || !rd.passagev) return false;
  const qs = (rd.qs || []).concat(R.extra || []);
  return qs.length === 5 && qs.every(validMC) && R.extra && R.extra.length === 1;
})(), "ri=" + R.ri);
check("N1c Noi: 3 cau EN + VI, moi cau >= 4 tu", Array.isArray(S) && S.length === 3 && S.every(s => s.en && s.vi && s.en.trim().split(/\s+/).length >= 4));
check("N1d Viet: de + bai mau 30-50 tu + 4 tieu chi x 5 muc (tieu chi 4: Chinh ta & dau cau)", (() => {
  if (!W.prompt || !W.model) return false;
  const n = wNew.eval("e4WordCount(TC4_WRITE.model)");
  if (n < 30 || n > 50) return false;
  return Array.isArray(W.criteria) && W.criteria.length === 4 && W.criteria[3].name === "Chính tả & dấu câu" &&
    W.criteria.every(c => c.name && c.lv && c.lv[3] && c.lv[4] && c.lv[5] && c.lv[6] && c.lv[7]);
})(), "model words=" + wNew.eval("e4WordCount(TC4_WRITE.model)"));
check("N1e Viet phase 4 (WF-1): man tu cham render du 5 nut/tieu chi (muc 3-7), co nut :3/:4 moi (4 tieu chi x 2 muc)", (() => {
  try {
    wNew.eval("(function(){ var l={type:'tcEntryFour', e4t:{phase:4, write:{draft:TC4_WRITE.model, saved:true, self:{}, ai:null, aiBusy:false, aiErr:''}}}; curLesson=l; renderTcEntryFour(document.getElementById('app'), l); })()");
    var all = wNew.document.querySelectorAll('[data-e4tcrit]').length;
    var b3 = wNew.document.querySelectorAll('[data-e4tcrit$=":3"]').length;
    var b4 = wNew.document.querySelectorAll('[data-e4tcrit$=":4"]').length;
    return all === 20 && b3 === 4 && b4 === 4;
  } catch (e) { return false; }
})());

/* N2: nhan muc theo ti le (qua dung ham xep chang cua bai mini). */
check("N2 muc TC: 0->TOEIC ~450; 0,5->TOEIC ~600; 1->TOEIC ~900", (() => {
  const f = (r) => wNew.eval("e4SkillLevel(E4_TRACK_CFG.tc," + r + ")");
  return f(0) === "TOEIC ~450" && f(0.5) === "TOEIC ~600" && f(1) === "TOEIC ~900" && f(5 / 6) === "TOEIC ~900";
})());

/* N3: ghep Noi (tang 1 SR, dem theo chu Han, da tap). */
check("N3 Noi TC: doc dung -> 1,0 (12/12); thieu tu -> ti le dung; rong -> 0", (() => {
  const ref = S[0].en;
  const m1 = wNew.eval("e4SpeakMatch(" + JSON.stringify(ref) + "," + JSON.stringify(ref) + ",'en')");
  const m2 = wNew.eval("e4SpeakMatch('Hello my name is Lan'," + JSON.stringify(ref) + ",'en')");
  const m3 = wNew.eval("e4SpeakMatch(''," + JSON.stringify(ref) + ",'en')");
  return m1.ratio === 1 && m1.hit === 12 && m1.total === 12 && m2.ratio > 0 && m2.ratio < 1 && m2.hit === 5 && m3.ratio === 0;
})());

/* N4: Viet (ti le tu muc trung binh + doi band AI sang muc). */
check("N4 Viet: muc tb 7->1,0; 6->0,5; 5->0; band AI 6,5->muc 7; 6,0->6; 5,0->5", (() => {
  return wNew.eval("e4WriteRatioFromAvg(7)") === 1 && wNew.eval("e4WriteRatioFromAvg(6)") === 0.5 &&
    wNew.eval("e4WriteRatioFromAvg(5)") === 0 &&
    wNew.eval("e4AiBandToLevel(6.5)") === 7 && wNew.eval("e4AiBandToLevel(6)") === 6 && wNew.eval("e4AiBandToLevel(5)") === 5;
})());

/* N5: ket qua day du — Nghe 5/6 + Doc 4/5 + Noi ~84% + Viet muc 6 -> chang 4 (HSK 4). */
function runPhase5(e4t) {
  wNew.eval(`(function(){ var l={type:'tcEntryFour', title:'Kiểm tra đầu vào 4 kỹ năng — TOEIC', e4t:${JSON.stringify(e4t)}}; curLesson=l; renderTcEntryFour(document.getElementById('app'), l); window.__e4tl=l; })()`);
  return wNew.eval("window.__e4tl");
}
check("N5a intro render duoc (nut Bat dau kiem tra + 4 ky nang)", (() => {
  try {
    wNew.eval("curLesson={type:'tcEntryFour'}; renderTcEntryFour(document.getElementById('app'), {type:'tcEntryFour'});");
    const h = wNew.document.getElementById("app").innerHTML;
    return h.includes("Bắt đầu kiểm tra") && h.includes("Nghe") && h.includes("Viết") && h.includes("30–50 từ");
  } catch (e) { return false; }
})());
check("N5b ket qua: Nghe 5/6 + Doc 4/5 + Noi ~84% + Viet muc 6 -> chang 3 (TOEIC ~750); state + placedTarget dung (SUA 19/12 v308 D9: E4 +1 chang, 2->3)", (() => {
  try {
    const l = runPhase5({ phase: 5, li: 2, quiz: false, listened: { 0: true, 1: true }, listen: { c: 5, n: 6 }, readQuiz: true, read: { c: 4, n: 5 }, speak: { res: [{ transcript: "Hello, my name is Lan. I work in an office in Hanoi.", hit: 12, total: 12, ratio: 1 }, { transcript: "Every morning, I check my emails and prepare for the meeting.", hit: 10, total: 13, ratio: 0.77 }, { transcript: "I usually speak English with my foreign clients.", hit: 8, total: 10, ratio: 0.8 }], skipped: false }, write: { draft: "Hello, my name is Lan. I am 28 years old and I work in an office in Hanoi. Every morning, I check my emails and join a meeting at 9 oclock. After work, I cook dinner and read English books before bed.", saved: true, self: { task: 6, lex: 6, gram: 6, spell: 6 }, levelAvg: 6, ai: null }, saved: false, result: null });
    const pl = wNew.eval("state.tcEntryPlaced"), ef = wNew.eval("state.tcEntryFour");
    const h = wNew.document.getElementById("app").innerHTML;
    return pl && pl.stage === 3 /* SUA 19/12 v308 D9: E4 +1 chang */ && pl.score === 9 && pl.total === 12 &&
      ef && ef.stage === 3 /* SUA 19/12 v308 D9 */ && ef.stageLabel === "TOEIC ~750" && ef.listen.level === "TOEIC ~900" && ef.read.level === "TOEIC ~900" &&
      ef.speak && ef.speak.level === "TOEIC ~900" && ef.write && ef.write.level === "TOEIC ~600" &&
      h.includes("Kết quả") && h.includes("TOEIC ~750") && h.includes("B1") &&
      !!l.placedTarget && !!l.placedTarget.title && !!l.placedTarget.id;
  } catch (e) { return false; }
})(), "placed=" + JSON.stringify(wNew.eval("state.tcEntryPlaced")));

/* N6: bo qua Noi + Viet qua ngan -> van ra ket qua, 2 ky nang do "chua do duoc", chang cao nhat. */
/* N6: bo qua Noi + Viet qua ngan -> van ra ket qua, 2 ky nang do "chua do duoc", chang cao nhat. */
check("N6 bo qua Noi + Viet qua ngan: Nghe 6/6 + Doc 5/5 -> chang 4; Noi/Viet null + 'chưa đo được' (SUA 19/12 v308 D9: E4 +1 chang, 3->4)", (() => {
  try {
    runPhase5({ phase: 5, li: 2, quiz: false, listened: { 0: true, 1: true }, listen: { c: 6, n: 6 }, readQuiz: true, read: { c: 5, n: 5 }, speak: { res: [null, null, null], skipped: true }, write: { draft: "Hello", saved: true, self: {}, levelAvg: null, ai: null }, saved: false, result: null });
    const ef = wNew.eval("state.tcEntryFour");
    const h = wNew.document.getElementById("app").innerHTML;
    return ef && ef.stage === 4 /* SUA 19/12 v308 D9 */ && ef.speak === null && ef.write === null && h.includes("chưa đo được");
  } catch (e) { return false; }
})());

/* N7: dung 0 het -> chang 1. */
check("N7 dung 0 het -> chang 1 (TOEIC ~450) (SUA 19/12 v308 D9: E4 +1 chang, 0->1)", (() => {
  try {
    runPhase5({ phase: 5, li: 2, quiz: false, listened: { 0: true, 1: true }, listen: { c: 0, n: 6 }, readQuiz: true, read: { c: 0, n: 5 }, speak: { res: [{ transcript: "xxx", hit: 0, total: 12, ratio: 0 }, { transcript: "xxx", hit: 0, total: 13, ratio: 0 }, { transcript: "xxx", hit: 0, total: 13, ratio: 0 }], skipped: false }, write: { draft: "Hello, my name is Lan. I am 28 years old and I work in an office in Hanoi. Every morning, I check my emails and join a meeting at 9 oclock. After work, I cook dinner and read English books before bed.", saved: true, self: { task: 5, lex: 5, gram: 5, spell: 5 }, levelAvg: 5, ai: null }, saved: false, result: null });
    const ef = wNew.eval("state.tcEntryFour");
    return ef && ef.stage === 1 /* SUA 19/12 v308 D9 */ && ef.stageLabel === "TOEIC ~450";
  } catch (e) { return false; }
})());

/* N8: lesson type da dang ky + man chao doi nut chinh, giu mini lam nut phu. */
check("N8a renderLesson co tcEntryFour", (() => {
  try {
    wNew.eval("curLesson={type:'tcEntryFour'}; renderLesson(document.getElementById('app'));");
    return wNew.document.getElementById("app").innerHTML.includes("Bắt đầu kiểm tra");
  } catch (e) { return false; }
})());
check("N8b man chao TC: nut chinh 'Kiểm tra đầu vào 4 kỹ năng' + nut phu 'Kiểm tra nhanh (chỉ trắc nghiệm)'", (() => {
  const src = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  return src.includes('id="tcEntryStartBtn">Kiểm tra đầu vào 4 kỹ năng') && src.includes('id="tcEntryQuickBtn">Kiểm tra nhanh (chỉ trắc nghiệm)');
})());

/* N9: mini cu nguyen ven. */
check("N9 mini cu: TC_ENTRY_QS 16 cau, tcEntryStageFor(10,16)=3, (3,16)=0", (() => {
  return wNew.eval("TC_ENTRY_QS").length === 16 && wNew.eval("tcEntryStageFor(10,16)") === 3 && wNew.eval("tcEntryStageFor(3,16)") === 0; /* SUA 19/12 v308: entry TC 12->16 cau (A4) */
})());

/* N10: khong viet chuoi cam vao code/comment (QT-09). */
check("N10 khong co chuoi cam trong index.html + content-new.js", !/Wav2Vec2/i.test(fs.readFileSync(path.join(DIR, "index.html"), "utf8")) && !/Wav2Vec2/i.test(fs.readFileSync(path.join(DIR, "content-new.js"), "utf8")));

console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
