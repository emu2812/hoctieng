/* v217 (1): Kiem tra dau vao 4 ky nang ZH (zhEntryFour) — sao chep mau EN v209.
   Nghe: ZH_LISTENING[37] chang 1 (3/4 cau dau) + [5] chang 3 (3/4 cau dau).
   Doc: ZH_READING[4] chang 3, du 5 cau. Noi: 3 cau tu soan (han + pinyin + VI).
   Viet: 1 de 30-50 chu Han + bai mau 46 chu + tu cham 4 tieu chi (AI chi VIP).
   Xep chang: ti le dung trung binh -> diem tuong duong /16 -> zhEntryStageFor.
   Kiem: N1 du lieu; N2 nhan muc; N3 ghep Noi; N4 Viet; N5 ket qua (5/6+4/5+
   Noi ~84%+Viet muc 6 -> chang 4/HSK 4); N6 bo qua Noi+Viet -> van ra chang
   cao nhat; N7 dung 0 -> chang 1; N8 lesson type + man chao; N9 mini cu;
   N10 khong chuoi cam (QT-09).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v217_entry_zh.js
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
check("nap khong loi (nhap v217 ZH)", !wNew.__evalErr, wNew.__evalErr);
const C = wNew.__C;
const L = wNew.eval("ZH4_LISTEN"), R = wNew.eval("ZH4_READ"), S = wNew.eval("ZH4_SPEAK"), W = wNew.eval("ZH4_WRITE");
const CFG = wNew.eval("E4_TRACK_CFG.zh");

/* N1: du lieu ZH4. */
check("N1a Nghe: 2 doan ZH_LISTENING chang 1 -> chang 3, moi doan 3 cau MC hop le", (() => {
  if (!Array.isArray(L) || L.length !== 2) return false;
  if (L[0].li === L[1].li) return false;
  return L.every(function (s) {
    const it = wNew.eval("ZH_LISTENING") [s.li];
    if (!it || !it.lines || !it.lines.length) return false;
    const qs = (it.questions || []).slice(0, s.take);
    return s.take === 3 && qs.length === 3 && qs.every(validMC);
  }) && wNew.eval("ZH_LISTENING")[L[0].li].stage === 1 && wNew.eval("ZH_LISTENING")[L[1].li].stage === 3;
})(), JSON.stringify(L));
check("N1b Doc: ZH_READING[4] chang 3, 5 cau hop le, co pinyin + ban dich Viet", (() => {
  const rd = wNew.eval("ZH_READING")[R.ri];
  if (!rd || rd.stage !== 3 || !rd.text || !rd.pinyin || !rd.vi) return false;
  return Array.isArray(rd.questions) && rd.questions.length === 5 && rd.questions.every(validMC);
})(), "ri=" + R.ri);
check("N1c Noi: 3 cau Han + pinyin + VI, moi cau >= 8 chu Han", Array.isArray(S) && S.length === 3 && S.every(s => s.han && s.py && s.vi && wNew.eval("e4ZhCharCount(" + JSON.stringify(s.han) + ")") >= 8));
check("N1d Viet: de + bai mau 30-50 chu Han + 4 tieu chi x 5 muc (tieu chi 4: Chu viet)", (() => {
  if (!W.prompt || !W.model) return false;
  const n = wNew.eval("e4ZhCharCount(ZH4_WRITE.model)");
  if (n < 30 || n > 50) return false;
  return Array.isArray(W.criteria) && W.criteria.length === 4 && W.criteria[3].name === "Chữ viết" &&
    W.criteria.every(c => c.name && c.lv && c.lv[3] && c.lv[4] && c.lv[5] && c.lv[6] && c.lv[7]);
})(), "model chars=" + wNew.eval("e4ZhCharCount(ZH4_WRITE.model)"));
check("N1e Viet phase 4 (WF-1): man tu cham render du 5 nut/tieu chi (muc 3-7), co nut :3/:4 moi (4 tieu chi x 2 muc)", (() => {
  try {
    wNew.eval("(function(){ var l={type:'zhEntryFour', e4t:{phase:4, write:{draft:ZH4_WRITE.model, saved:true, self:{}, ai:null, aiBusy:false, aiErr:''}}}; curLesson=l; renderZhEntryFour(document.getElementById('app'), l); })()");
    var all = wNew.document.querySelectorAll('[data-e4tcrit]').length;
    var b3 = wNew.document.querySelectorAll('[data-e4tcrit$=":3"]').length;
    var b4 = wNew.document.querySelectorAll('[data-e4tcrit$=":4"]').length;
    return all === 20 && b3 === 4 && b4 === 4;
  } catch (e) { return false; }
})());

/* N2: nhan muc theo ti le (qua dung ham xep chang cua bai mini). */
check("N2 muc ZH: 0->HSK 1; 0,5->HSK 3; 1->HSK 7 (SUA 29/12 v327: 1->HSK 6 truoc day, nay chang cao nhat la 7)", (() => {
  const f = (r) => wNew.eval("e4SkillLevel(E4_TRACK_CFG.zh," + r + ")");
  return f(0) === "HSK 1" && f(0.5) === "HSK 3" && f(1) === "HSK 7" && f(5 / 6) === "HSK 5";
})());

/* N3: ghep Noi (tang 1 SR, dem theo chu Han, da tap). */
check("N3 Noi ZH: doc dung -> 1,0 (10/10); thieu chu -> ti le dung; rong -> 0", (() => {
  const ref = S[0].han;
  const m1 = wNew.eval("e4SpeakMatch(" + JSON.stringify(ref) + "," + JSON.stringify(ref) + ",'zh')");
  const m2 = wNew.eval("e4SpeakMatch('你好，我是学生'," + JSON.stringify(ref) + ",'zh')");
  const m3 = wNew.eval("e4SpeakMatch(''," + JSON.stringify(ref) + ",'zh')");
  return m1.ratio === 1 && m1.hit === 10 && m1.total === 10 && m2.ratio > 0 && m2.ratio < 1 && m2.hit === 6 && m3.ratio === 0;
})());

/* N4: Viet (ti le tu muc trung binh + doi band AI sang muc). */
check("N4 Viet: muc tb 7->1,0; 6->0,5; 5->0; band AI 6,5->muc 7; 6,0->6; 5,0->5", (() => {
  return wNew.eval("e4WriteRatioFromAvg(7)") === 1 && wNew.eval("e4WriteRatioFromAvg(6)") === 0.5 &&
    wNew.eval("e4WriteRatioFromAvg(5)") === 0 &&
    wNew.eval("e4AiBandToLevel(6.5)") === 7 && wNew.eval("e4AiBandToLevel(6)") === 6 && wNew.eval("e4AiBandToLevel(5)") === 5;
})());

/* N5: ket qua day du — Nghe 5/6 + Doc 4/5 + Noi ~84% + Viet muc 6 -> chang 4 (HSK 4). */
function runPhase5(e4t) {
  wNew.eval(`(function(){ var l={type:'zhEntryFour', title:'Kiểm tra đầu vào 4 kỹ năng — Tiếng Trung', e4t:${JSON.stringify(e4t)}}; curLesson=l; renderZhEntryFour(document.getElementById('app'), l); window.__e4tl=l; })()`);
  return wNew.eval("window.__e4tl");
}
check("N5a intro render duoc (nut Bat dau kiem tra + 4 ky nang)", (() => {
  try {
    wNew.eval("curLesson={type:'zhEntryFour'}; renderZhEntryFour(document.getElementById('app'), {type:'zhEntryFour'});");
    const h = wNew.document.getElementById("app").innerHTML;
    return h.includes("Bắt đầu kiểm tra") && h.includes("Nghe") && h.includes("Viết") && h.includes("30–50 chữ Hán");
  } catch (e) { return false; }
})());
check("N5b ket qua: Nghe 5/6 + Doc 4/5 + Noi ~84% + Viet muc 6 -> chang 4 (HSK 4); state + placedTarget dung", (() => {
  try {
    const l = runPhase5({ phase: 5, li: 2, quiz: false, listened: { 0: true, 1: true }, listen: { c: 5, n: 6 }, readQuiz: true, read: { c: 4, n: 5 }, speak: { res: [{ transcript: "你好！我叫小明，我是学生。", hit: 11, total: 11, ratio: 1 }, { transcript: "我家在北京，我每天坐地铁去学校。", hit: 11, total: 14, ratio: 0.79 }, { transcript: "我喜欢学中文，因为中文很有意思。", hit: 11, total: 14, ratio: 0.79 }], skipped: false }, write: { draft: "大家好，我叫小明，今年十六岁。我家在北京。我每天早上六点起床，坐地铁去学校。放学以后，我做作业，帮助妈妈做饭。", saved: true, self: { task: 6, lex: 6, gram: 6, char: 6 }, levelAvg: 6, ai: null }, saved: false, result: null });
    const pl = wNew.eval("state.zhEntryPlaced"), ef = wNew.eval("state.zhEntryFour");
    const h = wNew.document.getElementById("app").innerHTML;
    return pl && pl.stage === 4 && pl.score === 12 && pl.total === 16 &&
      ef && ef.stage === 4 && ef.stageLabel === "HSK 4" && ef.listen.level === "HSK 5" && ef.read.level === "HSK 5" &&
      ef.speak && ef.speak.level === "HSK 5" && ef.write && ef.write.level === "HSK 3" &&
      h.includes("Kết quả") && h.includes("HSK 4") && h.includes("B1–B2") &&
      !!l.placedTarget && !!l.placedTarget.title && !!l.placedTarget.lesson;
  } catch (e) { return false; }
})(), "placed=" + JSON.stringify(wNew.eval("state.zhEntryPlaced")));

/* N6: bo qua Noi + Viet qua ngan -> van ra ket qua, 2 ky nang do "chua do duoc", chang cao nhat. */
check("N6 bo qua Noi + Viet qua ngan: Nghe 6/6 + Doc 5/5 -> chang 7 (SUA 29/12 v327: chang 6 truoc day); Noi/Viet null + 'chưa đo được'", (() => {
  try {
    runPhase5({ phase: 5, li: 2, quiz: false, listened: { 0: true, 1: true }, listen: { c: 6, n: 6 }, readQuiz: true, read: { c: 5, n: 5 }, speak: { res: [null, null, null], skipped: true }, write: { draft: "你好", saved: true, self: {}, levelAvg: null, ai: null }, saved: false, result: null });
    const ef = wNew.eval("state.zhEntryFour");
    const h = wNew.document.getElementById("app").innerHTML;
    return ef && ef.stage === 7 && ef.speak === null && ef.write === null && h.includes("chưa đo được");
  } catch (e) { return false; }
})());

/* N7: dung 0 het -> chang 1. */
check("N7 dung 0 het -> chang 1 (HSK 1)", (() => {
  try {
    runPhase5({ phase: 5, li: 2, quiz: false, listened: { 0: true, 1: true }, listen: { c: 0, n: 6 }, readQuiz: true, read: { c: 0, n: 5 }, speak: { res: [{ transcript: "xxx", hit: 0, total: 11, ratio: 0 }, { transcript: "xxx", hit: 0, total: 14, ratio: 0 }, { transcript: "xxx", hit: 0, total: 14, ratio: 0 }], skipped: false }, write: { draft: "大家好，我叫小明，今年十六岁。我家在北京。我每天早上六点起床，坐地铁去学校。放学以后，我做作业，帮助妈妈做饭。", saved: true, self: { task: 5, lex: 5, gram: 5, char: 5 }, levelAvg: 5, ai: null }, saved: false, result: null });
    const ef = wNew.eval("state.zhEntryFour");
    return ef && ef.stage === 1 && ef.stageLabel === "HSK 1";
  } catch (e) { return false; }
})());

/* N8: lesson type da dang ky + man chao doi nut chinh, giu mini lam nut phu. */
check("N8a renderLesson co zhEntryFour", (() => {
  try {
    wNew.eval("curLesson={type:'zhEntryFour'}; renderLesson(document.getElementById('app'));");
    return wNew.document.getElementById("app").innerHTML.includes("Bắt đầu kiểm tra");
  } catch (e) { return false; }
})());
check("N8b man chao ZH: nut chinh 'Kiểm tra đầu vào 4 kỹ năng' + nut phu 'Kiểm tra nhanh (chỉ trắc nghiệm)'", (() => {
  const src = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  return src.includes('id="zhEntryStartBtn">Kiểm tra đầu vào 4 kỹ năng') && src.includes('id="zhEntryQuickBtn">Kiểm tra nhanh (chỉ trắc nghiệm)');
})());

/* N9: mini cu nguyen ven. */
check("N9 mini cu: ZH_ENTRY_QS 16 cau, zhEntryStageFor(15,16)=6, (3,16)=1", (() => {
  return wNew.eval("ZH_ENTRY_QS").length === 16 && wNew.eval("zhEntryStageFor(15,16)") === 6 && wNew.eval("zhEntryStageFor(3,16)") === 1;
})());

/* N10: khong viet chuoi cam vao code/comment (QT-09). */
check("N10 khong co chuoi cam trong index.html + content-new.js", !/Wav2Vec2/i.test(fs.readFileSync(path.join(DIR, "index.html"), "utf8")) && !/Wav2Vec2/i.test(fs.readFileSync(path.join(DIR, "content-new.js"), "utf8")));

console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
