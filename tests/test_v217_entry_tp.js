/* v217 (1): Kiem tra dau vao 4 ky nang TP (tpEntryFour) — sao chep mau EN v209.
   Nghe: TP_LISTEN[6] part 3 (3 cau) + [8] part 4 (3 cau).
   Doc: TP_READ[10] "Doc hieu: mot ngay cua Minjun" (4 cau san) + 1 cau tu soan
   ve bua trua = 5 cau. Noi: 3 cau tieng Han tu soan (ko + romanization + VI).
   Viet: 1 de 30-50 tu + bai mau 30 tu + tu cham 4 tieu chi (AI chi VIP).
   Xep chang: ti le dung trung binh -> diem tuong duong /16 -> tpEntryStageFor.
   Kiem: N1 du lieu; N2 nhan muc; N3 ghep Noi; N4 Viet; N5 ket qua (5/6+4/5+
   Noi ~84%+Viet muc 6 -> chang 6/TOPIK II Cap 5); N6 bo qua Noi+Viet -> van ra
   chang cao nhat; N7 dung 0 -> chang 0; N8 lesson type + man chao; N9 mini cu;
   N10 khong chuoi cam (QT-09).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v217_entry_tp.js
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
check("nap khong loi (nhap v217 TP)", !wNew.__evalErr, wNew.__evalErr);
const C = wNew.__C;
const L = wNew.eval("TP4_LISTEN"), R = wNew.eval("TP4_READ"), S = wNew.eval("TP4_SPEAK"), W = wNew.eval("TP4_WRITE");
const CFG = wNew.eval("E4_TRACK_CFG.tp");

/* N1: du lieu ZH4. */
check("N1a Nghe: 2 doan TP_LISTEN part 3 -> part 4, moi doan 3 cau MC hop le", (() => {
  if (!Array.isArray(L) || L.length !== 2) return false;
  if (L[0].li === L[1].li) return false;
  const bank = wNew.eval("TP_LISTEN");
  return L.every(function (s) {
    const it = bank[s.li];
    if (!it || !it.script) return false;
    return Array.isArray(it.qs) && it.qs.length === 3 && it.qs.every(validMC);
  }) && bank[L[0].li].part === 3 && bank[L[1].li].part === 4;
})(), JSON.stringify(L));
check("N1b Doc: TP_READ[10] part 3, 4 cau san + 1 cau tu soan = 5 cau hop le, co ban dich Viet", (() => {
  const rd = wNew.eval("TP_READ")[R.ri];
  if (!rd || rd.part !== 3 || !rd.passage || !rd.passagev) return false;
  const qs = (rd.qs || []).concat(R.extra || []);
  return qs.length === 5 && qs.every(validMC) && R.extra && R.extra.length === 1;
})(), "ri=" + R.ri);
check("N1c Noi: 3 cau Han + romanization + VI, moi cau >= 3 tu", Array.isArray(S) && S.length === 3 && S.every(s => s.ko && s.rr && s.vi && s.ko.trim().split(/\s+/).length >= 3));
check("N1d Viet: de + bai mau 30-50 tu + 4 tieu chi x 5 muc (tieu chi 4: Chinh ta & khoang trang)", (() => {
  if (!W.prompt || !W.model) return false;
  const n = wNew.eval("e4WordCount(TP4_WRITE.model)");
  if (n < 30 || n > 50) return false;
  return Array.isArray(W.criteria) && W.criteria.length === 4 && W.criteria[3].name === "Chính tả & khoảng trắng" &&
    W.criteria.every(c => c.name && c.lv && c.lv[3] && c.lv[4] && c.lv[5] && c.lv[6] && c.lv[7]);
})(), "model words=" + wNew.eval("e4WordCount(TP4_WRITE.model)"));
check("N1e Viet phase 4 (WF-1): man tu cham render du 5 nut/tieu chi (muc 3-7), co nut :3/:4 moi (4 tieu chi x 2 muc)", (() => {
  try {
    wNew.eval("(function(){ var l={type:'tpEntryFour', e4t:{phase:4, write:{draft:TP4_WRITE.model, saved:true, self:{}, ai:null, aiBusy:false, aiErr:''}}}; curLesson=l; renderTpEntryFour(document.getElementById('app'), l); })()");
    var all = wNew.document.querySelectorAll('[data-e4tcrit]').length;
    var b3 = wNew.document.querySelectorAll('[data-e4tcrit$=":3"]').length;
    var b4 = wNew.document.querySelectorAll('[data-e4tcrit$=":4"]').length;
    return all === 20 && b3 === 4 && b4 === 4;
  } catch (e) { return false; }
})());

/* N2: nhan muc theo ti le (qua dung ham xep chang cua bai mini). */
check("N2 muc TP: 0->Hangul; 0,5->TOPIK II Cap 3; 1->TOPIK II Cap 6", (() => {
  const f = (r) => wNew.eval("e4SkillLevel(E4_TRACK_CFG.tp," + r + ")");
  return f(0) === "Hangul — bảng chữ" && f(0.5) === "TOPIK II — Cấp 3" && f(1) === "TOPIK II — Cấp 6" && f(5 / 6) === "TOPIK II — Cấp 5";
})());

/* N3: ghep Noi (tang 1 SR, dem theo chu Han, da tap). */
check("N3 Noi TP: doc dung -> 1,0 (5/5); thieu tu -> ti le dung; rong -> 0", (() => {
  const ref = S[0].ko;
  const m1 = wNew.eval("e4SpeakMatch(" + JSON.stringify(ref) + "," + JSON.stringify(ref) + ",'tp')");
  const m2 = wNew.eval("e4SpeakMatch('안녕하세요 저는 학생입니다'," + JSON.stringify(ref) + ",'tp')");
  const m3 = wNew.eval("e4SpeakMatch(''," + JSON.stringify(ref) + ",'tp')");
  return m1.ratio === 1 && m1.hit === 5 && m1.total === 5 && m2.ratio > 0 && m2.ratio < 1 && m2.hit === 3 && m3.ratio === 0;
})());

/* N4: Viet (ti le tu muc trung binh + doi band AI sang muc). */
check("N4 Viet: muc tb 7->1,0; 6->0,5; 5->0; band AI 6,5->muc 7; 6,0->6; 5,0->5", (() => {
  return wNew.eval("e4WriteRatioFromAvg(7)") === 1 && wNew.eval("e4WriteRatioFromAvg(6)") === 0.5 &&
    wNew.eval("e4WriteRatioFromAvg(5)") === 0 &&
    wNew.eval("e4AiBandToLevel(6.5)") === 7 && wNew.eval("e4AiBandToLevel(6)") === 6 && wNew.eval("e4AiBandToLevel(5)") === 5;
})());

/* N5: ket qua day du — Nghe 5/6 + Doc 4/5 + Noi ~84% + Viet muc 6 -> chang 4 (HSK 4). */
function runPhase5(e4t) {
  wNew.eval(`(function(){ var l={type:'tpEntryFour', title:'Kiểm tra đầu vào 4 kỹ năng — TOPIK', e4t:${JSON.stringify(e4t)}}; curLesson=l; renderTpEntryFour(document.getElementById('app'), l); window.__e4tl=l; })()`);
  return wNew.eval("window.__e4tl");
}
check("N5a intro render duoc (nut Bat dau kiem tra + 4 ky nang)", (() => {
  try {
    wNew.eval("curLesson={type:'tpEntryFour'}; renderTpEntryFour(document.getElementById('app'), {type:'tpEntryFour'});");
    const h = wNew.document.getElementById("app").innerHTML;
    return h.includes("Bắt đầu kiểm tra") && h.includes("Nghe") && h.includes("Viết") && h.includes("30–50 từ");
  } catch (e) { return false; }
})());
check("N5b ket qua: Nghe 5/6 + Doc 4/5 + Noi ~84% + Viet muc 6 -> chang 6 (TOPIK II Cap 5); state + placedTarget dung", (() => {
  try {
    const l = runPhase5({ phase: 5, li: 2, quiz: false, listened: { 0: true, 1: true }, listen: { c: 5, n: 6 }, readQuiz: true, read: { c: 4, n: 5 }, speak: { res: [{ transcript: "안녕하세요. 저는 민수입니다. 저는 학생입니다.", hit: 5, total: 5, ratio: 1 }, { transcript: "저는 매일 아침 7시에 일어나요. 학교에 버스로 가요.", hit: 6, total: 7, ratio: 0.86 }, { transcript: "저는 한국어를 좋아해요. 한국 드라마를 보면서 공부해요.", hit: 5, total: 6, ratio: 0.83 }], skipped: false }, write: { draft: "안녕하세요. 저는 민수입니다. 스물여덟 살이고 하노이 회사에서 일합니다. 매일 아침 7시에 일어나서 이메일을 확인하고 9시에 회의에 참석합니다. 퇴근 후에 저녁을 만들고 자기 전에 한국어 책을 읽습니다. 주말에는 친구하고 한국어로 이야기합니다.", saved: true, self: { task: 6, lex: 6, gram: 6, spell: 6 }, levelAvg: 6, ai: null }, saved: false, result: null });
    const pl = wNew.eval("state.tpEntryPlaced"), ef = wNew.eval("state.tpEntryFour");
    const h = wNew.document.getElementById("app").innerHTML;
    return pl && pl.stage === 6 && pl.score === 12 && pl.total === 16 &&
      ef && ef.stage === 6 && ef.stageLabel === "TOPIK II — Cấp 5" && ef.listen.level === "TOPIK II — Cấp 5" && ef.read.level === "TOPIK II — Cấp 5" &&
      ef.speak && ef.speak.level === "TOPIK II — Cấp 6" && ef.write && ef.write.level === "TOPIK II — Cấp 3" &&
      h.includes("Kết quả") && h.includes("TOPIK II — Cấp 5") && h.includes("CEFR (tham khảo)") && h.includes("C1") && /* SUA 26/11 v258: ket qua TP hien CEFR that (C1 theo bang NIIED 12/2023) thay cho 'cần đối chiếu giáo trình' */
      !!l.placedTarget && !!l.placedTarget.title && !!l.placedTarget.id;
  } catch (e) { return false; }
})(), "placed=" + JSON.stringify(wNew.eval("state.tpEntryPlaced")));

/* N6: bo qua Noi + Viet qua ngan -> van ra ket qua, 2 ky nang do "chua do duoc", chang cao nhat. */
/* N6: bo qua Noi + Viet qua ngan -> van ra ket qua, 2 ky nang do "chua do duoc", chang cao nhat. */
check("N6 bo qua Noi + Viet qua ngan: Nghe 6/6 + Doc 5/5 -> chang 7; Noi/Viet null + 'chưa đo được'", (() => {
  try {
    runPhase5({ phase: 5, li: 2, quiz: false, listened: { 0: true, 1: true }, listen: { c: 6, n: 6 }, readQuiz: true, read: { c: 5, n: 5 }, speak: { res: [null, null, null], skipped: true }, write: { draft: "안녕하세요", saved: true, self: {}, levelAvg: null, ai: null }, saved: false, result: null });
    const ef = wNew.eval("state.tpEntryFour");
    const h = wNew.document.getElementById("app").innerHTML;
    return ef && ef.stage === 7 && ef.speak === null && ef.write === null && h.includes("chưa đo được");
  } catch (e) { return false; }
})());

/* N7: dung 0 het -> chang 1. */
check("N7 dung 0 het -> chang 0 (Hangul)", (() => {
  try {
    runPhase5({ phase: 5, li: 2, quiz: false, listened: { 0: true, 1: true }, listen: { c: 0, n: 6 }, readQuiz: true, read: { c: 0, n: 5 }, speak: { res: [{ transcript: "xxx", hit: 0, total: 5, ratio: 0 }, { transcript: "xxx", hit: 0, total: 7, ratio: 0 }, { transcript: "xxx", hit: 0, total: 6, ratio: 0 }], skipped: false }, write: { draft: "안녕하세요. 저는 민수입니다. 스물여덟 살이고 하노이 회사에서 일합니다. 매일 아침 7시에 일어나서 이메일을 확인하고 9시에 회의에 참석합니다. 퇴근 후에 저녁을 만들고 자기 전에 한국어 책을 읽습니다. 주말에는 친구하고 한국어로 이야기합니다.", saved: true, self: { task: 5, lex: 5, gram: 5, spell: 5 }, levelAvg: 5, ai: null }, saved: false, result: null });
    const ef = wNew.eval("state.tpEntryFour");
    return ef && ef.stage === 0 && ef.stageLabel === "Hangul — bảng chữ";
  } catch (e) { return false; }
})());

/* N8: lesson type da dang ky + man chao doi nut chinh, giu mini lam nut phu. */
check("N8a renderLesson co tpEntryFour", (() => {
  try {
    wNew.eval("curLesson={type:'tpEntryFour'}; renderLesson(document.getElementById('app'));");
    return wNew.document.getElementById("app").innerHTML.includes("Bắt đầu kiểm tra");
  } catch (e) { return false; }
})());
check("N8b man chao TP: nut chinh 'Kiểm tra đầu vào 4 kỹ năng' + nut phu 'Kiểm tra nhanh (chỉ trắc nghiệm)'", (() => {
  const src = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  return src.includes('id="tpEntryStartBtn">Kiểm tra đầu vào 4 kỹ năng') && src.includes('id="tpEntryQuickBtn">Kiểm tra nhanh (chỉ trắc nghiệm)');
})());

/* N9: mini cu nguyen ven. */
check("N9 mini cu: TP_ENTRY_QS 16 cau, tpEntryStageFor(14,16)=7, (1,16)=0", (() => {
  return wNew.eval("TP_ENTRY_QS").length === 16 && wNew.eval("tpEntryStageFor(14,16)") === 7 && wNew.eval("tpEntryStageFor(1,16)") === 0;
})());

/* N10: khong viet chuoi cam vao code/comment (QT-09). */
check("N10 khong co chuoi cam trong index.html + content-new.js", !/Wav2Vec2/i.test(fs.readFileSync(path.join(DIR, "index.html"), "utf8")) && !/Wav2Vec2/i.test(fs.readFileSync(path.join(DIR, "content-new.js"), "utf8")));

console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
