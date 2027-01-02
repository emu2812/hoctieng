/* v209: Kiem tra dau vao 4 ky nang EN (entryFour).
   Nghe: 6 cau MC — LP[74] Band 0 (3 cau dau) + LP[63] Band 5,0 (3 cau dau).
   Doc: 1 bai reading[29] Band 4,5, 5 cau. Noi: 3 cau doc to, cham tang 1 SR.
   Viet: 1 de 30-50 tu + bai mau + tu danh gia 4 tieu chi (AI chi VIP).
   Thang xep rieng (khong dung rawToBand): ti le dung -> band; xep toi da 6,5.
   Bai mini cu (zeroTest 6 + trial 16) GIU NGUYEN lam duong nhanh.
   Kiem: N1 du lieu ENTRY4; N2 bang thang; N3 ghep Noi (SR); N4 bang Viet;
   N5 band chung; N6 khong trung lap; N7 mini cu nguyen ven; N8 man chon bai
   + cache v210; N9 render smoke (intro + ket qua ghi dung state).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v209_entry_4skills.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const BACKUP = resolveBackupPath("/home/hatch/workspace/luu-tru-web-cu/backup-v209-pre"); /* live v208 */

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
check("nap khong loi (nhap v209)", !wNew.__evalErr, wNew.__evalErr);
const C = wNew.__C;
const E4L = wNew.eval("ENTRY4_LISTEN"), E4R = wNew.eval("ENTRY4_READ"), E4S = wNew.eval("ENTRY4_SPEAK"), E4W = wNew.eval("ENTRY4_WRITE");

/* N1: du lieu ENTRY4 du + hop le. */
check("N1a Nghe: 2 doan x 3 cau MC hop le, do kho tang dan (Band 0 -> Band 5,0)", (() => {
  if (!Array.isArray(E4L) || E4L.length !== 2) return false;
  if (E4L[0].lp === E4L[1].lp) return false;
  return E4L.every(function (s) {
    const it = C.listeningPlus[s.lp];
    if (!it || !it.text || !it.topic) return false;
    const qs = (it.questions || []).slice(0, s.take);
    return s.take === 3 && qs.length === 3 && qs.every(validMC);
  }) && C.listeningPlus[E4L[0].lp].band === "Band 0" && C.listeningPlus[E4L[1].lp].band === "Band 5,0";
})(), JSON.stringify(E4L));
check("N1b Doc: 1 bai reading[29] Band 4,5, 5 cau hop le, co ban dich", (() => {
  const rd = C.reading[E4R.rd];
  if (!rd || rd.level !== "Band 4,5" || !rd.text || !rd.translation) return false;
  return Array.isArray(rd.questions) && rd.questions.length === 5 && rd.questions.every(validMC);
})(), "reading[29] level=" + (C.reading[E4R.rd] && C.reading[E4R.rd].level) + " nQ=" + (C.reading[E4R.rd] && C.reading[E4R.rd].questions.length));
check("N1c Noi: 3 cau EN + VI, moi cau >= 4 tu", Array.isArray(E4S) && E4S.length === 3 && E4S.every(s => s.en && s.vi && s.en.trim().split(/\s+/).length >= 4));
check("N1d Viet: de + bai mau 30-50 tu + 4 tieu chi x 3 muc", (() => {
  if (!E4W.prompt || !E4W.model) return false;
  const wc = wNew.eval("e4WordCount(ENTRY4_WRITE.model)");
  if (wc < 30 || wc > 50) return false;
  return Array.isArray(E4W.criteria) && E4W.criteria.length === 4 && E4W.criteria.every(c => c.name && c.lv && c.lv[5] && c.lv[6] && c.lv[7]);
})(), "model words=" + wNew.eval("e4WordCount(ENTRY4_WRITE.model)"));

/* N2: bang thang ti le -> band. */
check("N2 ti le Nghe/Doc -> band (0->0; 1/6->2,0; 2/6->2,5; 3/6->4,0; 4/6->5,0; 5/6->5,5; 6/6->6,0)", (() => {
  const f = (r) => wNew.eval("entryFourRatioBand(" + r + ")");
  return f(0) === "Band 0" && f(1 / 6) === "Band 2,0" && f(2 / 6) === "Band 2,5" && f(3 / 6) === "Band 4,0" &&
    f(4 / 6) === "Band 5,0" && f(5 / 6) === "Band 5,5" && f(1) === "Band 6,0" && f(3 / 5) === "Band 5,0" && f(5 / 5) === "Band 6,0";
})());

/* N3: ghep Noi (SR tang 1). */
check("N3 Noi: khop dung -> 1,0; thieu tu -> ti le dung; rong -> 0", (() => {
  const m1 = wNew.eval("entryFourSpeakMatch('Hello, my name is Lan. I am a student.','Hello, my name is Lan. I am a student.')");
  const m2 = wNew.eval("entryFourSpeakMatch('Hello my name Lan','Hello, my name is Lan. I am a student.')");
  const m3 = wNew.eval("entryFourSpeakMatch('','Hello, my name is Lan.')");
  return m1.ratio === 1 && m1.hit === 9 && m2.ratio > 0 && m2.ratio < 1 && m3.ratio === 0 && m3.hit === 0;
})());

/* N4: bang Viet. */
check("N4 Viet: [7,7,6,6]->6,5; [6,6,6,6]->6,0; [5,5,5,5]->5,0", (() => {
  return wNew.eval("entryFourWriteBand([7,7,6,6])") === "Band 6,5" &&
    wNew.eval("entryFourWriteBand([6,6,6,6])") === "Band 6,0" &&
    wNew.eval("entryFourWriteBand([5,5,5,5])") === "Band 5,0" &&
    wNew.eval("entryFourWriteBand([6,6,6,5])") === "Band 5,5";
})());

/* N5: band chung. */
check("N5 band chung: 4 ky nang 5,0 -> 5,0; thieu Noi -> tb 3 ky nang; toi da -> 6,5; toan 0 -> Band 0", (() => {
  const o = (x) => wNew.eval("entryFourOverallBand(" + JSON.stringify(x) + ")");
  return o({ listen: "Band 5,0", read: "Band 5,0", speak: "Band 5,0", write: "Band 5,0" }) === "Band 5,0" &&
    o({ listen: "Band 5,0", read: "Band 5,0", speak: null, write: "Band 5,0" }) === "Band 5,0" &&
    o({ listen: "Band 6,0", read: "Band 6,0", speak: "Band 6,0", write: "Band 6,5" }) === "Band 6,5" &&
    o({ listen: "Band 0", read: "Band 0", speak: "Band 0", write: null }) === "Band 0" &&
    o({ listen: "Band 5,0", read: "Band 5,0", speak: "Band 5,5", write: "Band 5,5" }) === "Band 5,5";
})());

/* N6: khong trung lap giua cac phan. */
check("N6 khong trung lap: cau Nghe != cau Doc; 2 doan Nghe khac nhau", (() => {
  const lq = []; E4L.forEach(s => (C.listeningPlus[s.lp].questions || []).slice(0, s.take).forEach(q => lq.push(qText(q))));
  const rq = C.reading[E4R.rd].questions.map(qText);
  return E4L[0].lp !== E4L[1].lp && lq.every(t => t && rq.indexOf(t) < 0) && new Set(lq).size === lq.length;
})());

/* N7: mini cu nguyen ven. */
check("N7 mini cu: trial 16 cau, zeroTest 6 cau, entryBandFor 14/16 -> Band 7,5+", (() => {
  return C.trial && C.trial.length === 16 && C.zeroTest && C.zeroTest.length === 6 &&
    wNew.eval("entryBandFor('trial',14,16)") === "Band 7,5+" && wNew.eval("entryBandFor('trial',10,16)") === "Band 6,5";
})(), "trial=" + (C.trial && C.trial.length));

/* N8: man chon bai + cache. */
check("N8a man chon bai co nut 4 ky nang + 'Khuyên dùng' + 3 bai", (() => {
  try {
    wNew.eval("curLesson={type:'entryPlace'}; renderEntryPlace(document.getElementById('app'), curLesson);");
    const h = wNew.document.getElementById("app").innerHTML;
    return h.includes("4 kỹ năng") && h.includes("Khuyên dùng") && h.includes("Chọn 1 trong 3 bài") && h.includes('data-entrypart="four"');
  } catch (e) { return false; }
})());
check("N8b sw.js cache v210; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", fs.readFileSync(path.join(DIR, "sw.js"), "utf8").includes("ielts-cache-v359"));

/* N9: render smoke — intro + ket qua ghi dung state. */
check("N9a intro 4 ky nang render duoc (nut Bat dau kiem tra)", (() => {
  try {
    wNew.eval("curLesson={type:'entryFour'}; renderEntryFour(document.getElementById('app'), {type:'entryFour'});");
    const h = wNew.document.getElementById("app").innerHTML;
    return h.includes("Bắt đầu kiểm tra") && h.includes("Nghe") && h.includes("Viết");
  } catch (e) { return false; }
})());
check("N9b ket qua: Nghe 5/6 + Doc 4/5 + Noi ~84% + Viet 6,0 -> Band 5,5; ghi dung entryPlaced part four + entryFour", (() => {
  try {
    wNew.eval(`(function(){ var l={type:'entryFour', title:'Kiểm tra đầu vào 4 kỹ năng', e4:{phase:5, li:2, quiz:false, listened:{0:true,1:true}, listen:{c:5,n:6}, readQuiz:true, read:{c:4,n:5}, speak:{res:[{transcript:'Hello, my name is Lan. I am a student.', hit:9, total:9, ratio:1},{transcript:'I live in Hanoi with my family.', hit:6, total:8, ratio:0.75},{transcript:'I usually ride my bike to school.', hit:7, total:9, ratio:0.78}], skipped:false}, write:{draft:'Hello, my name is Lan. I am 16 years old and I live in Hanoi with my family. Every morning, I get up at 6 oclock.', saved:true, self:{task:6,coh:6,lex:6,gram:6}, band:'Band 6,0'}, saved:false, result:null}}; curLesson=l; renderEntryFour(document.getElementById('app'), l); window.__e4l=l; })()`);
    const ep = wNew.eval("state.entryPlaced"), ef = wNew.eval("state.entryFour");
    const h = wNew.document.getElementById("app").innerHTML;
    return ep && ep.band === "Band 5,5" && ep.part === "four" && ep.score === 9 && ep.total === 11 &&
      ef && ef.band === "Band 5,5" && ef.listen.band === "Band 5,5" && ef.read.band === "Band 5,5" &&
      ef.speak && ef.speak.band === "Band 5,5" && ef.write && ef.write.band === "Band 6,0" &&
      h.includes("Kết quả") && h.includes("Band 5,5") && !!wNew.eval("window.__e4l.placedTarget");
  } catch (e) { return false; }
})(), "entryPlaced=" + JSON.stringify(wNew.eval("state.entryPlaced")));

/* N10: khong viet chuoi cam vao code/comment (QT-09). */
check("N10 khong co chuoi cam trong index.html", !/Wav2Vec2/i.test(fs.readFileSync(path.join(DIR, "index.html"), "utf8")));

console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);