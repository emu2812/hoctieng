/* v211: Khoa tuan tu phat am THAT ca 4 track (Bui chot: phat am hoc theo
   thu tu, xong am truoc moi mo am sau; chi phat am giu khoa, con lai nhay
   tu do; khoa theo XONG BAI, khong khoa theo diem; cham that duy nhat la
   tang 1 SR — khong bia cham % tung am).
   Cong: EN phOpenSym (thuan) / phTryOpenSound (hieu ung + hop khoa) thay
   2 stub return true; ZH/TP trackPronNext/trackPronOpen/trackPronTryOpen
   moi; nut ban do + nut Am sau + goSound + pronDiagLearn + link the tu
   deu qua cong; chot chan trong renderPron + renderTrackPron (am khoa mo
   truc tiep thi quay ve ban do + hien hop khoa); nut am khoa hien 🔒 +
   class lock; cau "khong khoa"/"deu mo"/"mo het" doi thanh khoa tuan tu.
   KHONG khoa: chan doan phat am dau vao, "Am yeu cua toi", on SRS phat
   am, the tu, cac phan hoc khac, chu de sieu am doan TC p1-p3.
   Kiem: D1 shape + so luong am; D2 cong thuan EN; D3 bam nut ban do EN;
   D4 chot chan render + nut Am sau man 5; D5 cong thuan ZH/TP; D6 bam
   nut ban do ZH/TP; D7 chot chan render ZH/TP; D8 pronDiagLearn qua
   cong; D9 chan doan + SRS van mo; D10 TC p0 (giu tcStep); D11 am bo
   qua khong chan duong; D12 nguon + cache v211 + khong chuoi cam + v210
   nguyen ven.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v211_pron_lock.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const path = require("path");
const vm = require("vm");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const BACKUP = resolveBackupPath("/home/hatch/workspace/luu-tru-web-cu/backup-v211-pre"); /* live v210 */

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
function modalVisible(w) { const m = w.document.getElementById("nudgeModal"); return !!m && m.style.display === "flex"; }
function modalText(w) { const b = w.document.getElementById("nudgeBox"); return b ? b.textContent : ""; }
function appTxt(w) { const a = w.document.getElementById("app"); return a ? a.textContent : ""; }

const idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");

/* ============ D1: shape + so luong am + ham cong ton tai ============ */
console.log("\n== D1: shape + so luong am ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  check("D1a nap khong loi", !w.__evalErr, w.__evalErr);
  check("D1b EN 44 am (23/11/10), dau m, cuoi ʃ (SUA 17/11 v213: song RB_PH_WAVES [23,15,6] -> [23,11,10], B dot B)", w.eval("phAllOrder().length") === 44 && w.eval("JSON.stringify(phAllOrder().slice(0,1))") === '["m"]' && w.eval("JSON.stringify(phAllOrder().slice(-1))") === '["ʃ"]' && w.eval("RB_PH_WAVES[1].length") === 23 && w.eval("RB_PH_WAVES[2].length") === 11 && w.eval("RB_PH_WAVES[3].length") === 10, "len=" + w.eval("phAllOrder().length"));
  check("D1c ZH 62 am (21+36+5), dau b, cuoi thanh nhe", w.eval("zhPronSounds().length") === 62 && w.eval("zhPronSounds()[0].sym") === "b" && w.eval("zhPronSounds()[61].sym") === "thanh nhẹ" && w.eval("ZH_PRON_INITIALS.length") === 21 && w.eval("ZH_PRON_FINALS.length") === 36 && w.eval("ZH_PRON_TONES.length") === 5, "len=" + w.eval("zhPronSounds().length"));
  check("D1d TP 49 am + 2 bai ghep, dau ㅏ (SUA v287 D-tp-49sounds: ban do 49, tpPronAllSounds 51)", w.eval("tpPronSounds().length") === 49 && w.eval("tpPronAllSounds().length") === 51 && w.eval("tpPronSounds()[0].sym") === "ㅏ", "len=" + w.eval("tpPronSounds().length"));
  check("D1e TC_PRON 17 muc, muc 0 la ban do 43 am (mode map) (SUA 19/12 v308: 13 -> 17 do Đợt A them 4 muc luyen phat am TC p13-p16; SUA 13/12 v300 A: 'Phát âm: 44 âm' -> 43 (TC); SUA 08/12 v287 F-D B21: 12->13, +p12 topic 6; SUA 29/11 v266 W6: 4->12, +p4-p11 luyen theo chang; SUA 29/11 v266 W4: 4->8, +p4-p7)", w.eval("TC_PRON.length") === 17 && w.eval("TC_PRON[0].mode") === "map" && w.eval("TC_PRON[0].title").indexOf("43 âm") >= 0, "len=" + w.eval("TC_PRON.length"));
  check("D1f ham cong ton tai", ["phOpenSym", "phTryOpenSound", "trackPronNext", "trackPronOpen", "trackPronTryOpen"].every(f => w.eval("typeof " + f) === "function"));
}

/* ============ D2: cong thuan EN ============ */
console.log("\n== D2: cong thuan EN ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  const order = w.eval("phAllOrder()");
  const first = order[0], second = order[1], third = order[2], last = order[43];
  check("D2a trang thai moi: am dau mo, am sau khoa", w.eval("phOpenSym('" + first + "')") === true && w.eval("phOpenSym('" + second + "')") === false && w.eval("phOpenSym('" + last + "')") === false);
  check("D2b phTryOpenSound am khoa tra false + hien hop khoa noi ro am dang hoc", w.eval("phTryOpenSound('" + second + "')") === false && modalVisible(w) && modalText(w).indexOf("/" + first + "/") >= 0, "modal=" + modalText(w).slice(0, 120));
  check("D2c xong am dau thi am sau mo, am ke tiep van khoa", (function () { w.eval("state.phDone['" + first + "'] = true"); return w.eval("phOpenSym('" + second + "')") === true && w.eval("phTryOpenSound('" + second + "')") === true && w.eval("phOpenSym('" + third + "')") === false; })());
  check("D2d xong het thi mo het", (function () { w.eval("phAllOrder().forEach(function (s) { state.phDone[s] = true; })"); return w.eval("phOpenSym('" + last + "')") === true && w.eval("phTryOpenSound('" + last + "')") === true; })());
  check("D2e am la (khong trong thu tu) thi mo", w.eval("phOpenSym('zzz-khong-co')") === true);
}

/* ============ D3: bam nut ban do EN ============ */
console.log("\n== D3: bam nut ban do EN ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  const order = w.eval("phAllOrder()");
  const first = order[0], second = order[1];
  w.eval("openLessonFor(stepById('pron1'))"); w.eval("render();");
  const btnLocked = w.document.querySelector('.ph-btn[data-s="' + second + '"]');
  const btnCur = w.document.querySelector('.ph-btn[data-s="' + first + '"]');
  check("D3a co nut am khoa tren ban do + nut co nhan 🔒", !!btnLocked && btnLocked.textContent.indexOf("🔒") >= 0, btnLocked ? btnLocked.textContent.slice(0, 40) : "no btn");
  check("D3b ban do ghi ro khoa tuan tu", appTxt(w).indexOf("xong âm trước mới mở âm sau") >= 0);
  if (btnLocked) btnLocked.click();
  check("D3c bam am khoa: khong mo bai + hien hop khoa", w.eval("curLesson && curLesson.sound") !== second && modalVisible(w), "sound=" + w.eval("curLesson && curLesson.sound"));
  const lockGo = w.document.getElementById("lockGo");
  check("D3d hop khoa co nut sang am dang hoc", !!lockGo && lockGo.textContent.indexOf(first) >= 0, lockGo ? lockGo.textContent : "no lockGo");
  if (lockGo) lockGo.click();
  check("D3e bam nut hop khoa: mo dung am dang hoc", w.eval("curLesson && curLesson.sound") === first, "sound=" + w.eval("curLesson && curLesson.sound"));
  check("D3f bam nut am dang hoc mo thang bai am", (function () { w.eval("openLessonFor(stepById('pron1'))"); w.eval("render();"); const b = w.document.querySelector('.ph-btn[data-s="' + first + '"]'); if (!b) return false; b.click(); return w.eval("curLesson && curLesson.sound") === first; })());
}

/* ============ D4: chot chan render EN + nut Am sau man 5 ============ */
console.log("\n== D4: chot chan render EN + nut Am sau ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  const order = w.eval("phAllOrder()");
  const first = order[0], second = order[1];
  w.eval("openLesson({type:'pron', step: stepById('pron1'), sound:'" + second + "'})"); w.eval("render();");
  check("D4a mo truc tiep am khoa: quay ve ban do + hien hop khoa", w.eval("curLesson && curLesson.sound") == null && modalVisible(w), "sound=" + w.eval("curLesson && curLesson.sound"));
  w.eval("openLesson({type:'pron', step: stepById('pron1'), sound:'" + first + "', sub:6})"); w.eval("render();");
  const next2 = w.document.getElementById("phNextSound2");
  check("D4b man 5 co nut Am sau (#phNextSound2)", !!next2);
  if (next2) next2.click();
  check("D4c nut Am sau o am chua xong: KHONG nhay qua am khoa + hien hop khoa", w.eval("curLesson && curLesson.sound") === first && modalVisible(w), "sound=" + w.eval("curLesson && curLesson.sound"));
  check("D4d xong am dau roi bam Am sau: nhay sang am sau", (function () { w.eval("state.phDone['" + first + "'] = true"); w.eval("openLesson({type:'pron', step: stepById('pron1'), sound:'" + first + "', sub:6})"); w.eval("render();"); const b2 = w.document.getElementById("phNextSound2"); if (!b2) return false; b2.click(); return w.eval("curLesson && curLesson.sound") === second; })(), "sound=" + w.eval("curLesson && curLesson.sound"));
}

/* ============ D5: cong thuan ZH/TP ============ */
console.log("\n== D5: cong thuan ZH/TP ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  const zh = w.eval("zhPronSounds().map(function (x) { return x.sym; })");
  const tp = w.eval("tpPronSounds().map(function (x) { return x.sym; })");
  check("D5a ZH trang thai moi: am dau mo, am sau khoa", w.eval("trackPronOpen('zh','" + zh[0] + "')") === true && w.eval("trackPronOpen('zh','" + zh[1] + "')") === false);
  check("D5b TP trang thai moi: am dau mo, am sau khoa", w.eval("trackPronOpen('tp','" + tp[0] + "')") === true && w.eval("trackPronOpen('tp','" + tp[1] + "')") === false);
  check("D5c trackPronTryOpen ZH am khoa tra false + hop khoa noi ro am dang hoc", w.eval("trackPronTryOpen('zh','" + zh[1] + "')") === false && modalVisible(w) && modalText(w).indexOf(zh[0]) >= 0, "modal=" + modalText(w).slice(0, 120));
  check("D5d trackPronTryOpen TP am khoa tra false + hop khoa", w.eval("trackPronTryOpen('tp','" + tp[1] + "')") === false && modalVisible(w), "modal=" + modalText(w).slice(0, 120));
  check("D5e xong am dau ZH thi am sau mo", (function () { w.eval("state.zhPronDone['" + zh[0] + "'] = true"); return w.eval("trackPronOpen('zh','" + zh[1] + "')") === true && w.eval("trackPronTryOpen('zh','" + zh[1] + "')") === true; })());
  check("D5f xong am dau TP thi am sau mo", (function () { w.eval("state.tpPronDone['" + tp[0] + "'] = true"); return w.eval("trackPronOpen('tp','" + tp[1] + "')") === true && w.eval("trackPronTryOpen('tp','" + tp[1] + "')") === true; })());
  check("D5g trackPronNext tra null khi xong het (ZH)", (function () { w.eval("zhPronSounds().forEach(function (x) { state.zhPronDone[x.sym] = true; })"); return w.eval("trackPronNext('zh')") === null; })());
  check("D5h am la (khong trong thu tu) thi mo", w.eval("trackPronOpen('zh','zzz-khong-co')") === true && w.eval("trackPronOpen('tp','zzz-khong-co')") === true);
}

/* ============ D6: bam nut ban do ZH/TP ============ */
console.log("\n== D6: bam nut ban do ZH/TP ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  const zh = w.eval("zhPronSounds().map(function (x) { return x.sym; })");
  const tp = w.eval("tpPronSounds().map(function (x) { return x.sym; })");
  w.eval("openLesson({type:'zhPron'})"); w.eval("render();");
  const btnZhLocked = w.document.querySelector('.btn[data-pron-sound="' + zh[1] + '"][data-pron-track="zh"]');
  const btnZhCur = w.document.querySelector('.btn[data-pron-sound="' + zh[0] + '"][data-pron-track="zh"]');
  check("D6a ban do ZH: nut am khoa co 🔒 + class lock", !!btnZhLocked && btnZhLocked.textContent.indexOf("🔒") >= 0 && btnZhLocked.className.indexOf("lock") >= 0, btnZhLocked ? btnZhLocked.textContent.slice(0, 30) : "no btn");
  check("D6b ban do ZH ghi ro khoa tuan tu", appTxt(w).indexOf("xong âm trước mới mở âm sau") >= 0);
  if (btnZhLocked) btnZhLocked.click();
  check("D6c bam am khoa ZH: khong mo bai + hien hop khoa", w.eval("curLesson && curLesson.sound") !== zh[1] && modalVisible(w), "sound=" + w.eval("curLesson && curLesson.sound"));
  if (btnZhCur) btnZhCur.click();
  check("D6d bam am dang hoc ZH mo thang bai am", w.eval("curLesson && curLesson.sound") === zh[0], "sound=" + w.eval("curLesson && curLesson.sound"));
  w.eval("openLesson({type:'tpPron'})"); w.eval("render();");
  const btnTpLocked = w.document.querySelector('.btn[data-pron-sound="' + tp[1] + '"][data-pron-track="tp"]');
  const btnTpCur = w.document.querySelector('.btn[data-pron-sound="' + tp[0] + '"][data-pron-track="tp"]');
  check("D6e ban do TP: nut am khoa co 🔒 + class lock", !!btnTpLocked && btnTpLocked.textContent.indexOf("🔒") >= 0 && btnTpLocked.className.indexOf("lock") >= 0, btnTpLocked ? btnTpLocked.textContent.slice(0, 30) : "no btn");
  if (btnTpLocked) btnTpLocked.click();
  check("D6f bam am khoa TP: khong mo bai + hien hop khoa", w.eval("curLesson && curLesson.sound") !== tp[1] && modalVisible(w), "sound=" + w.eval("curLesson && curLesson.sound"));
  if (btnTpCur) btnTpCur.click();
  check("D6g bam am dang hoc TP mo thang bai am", w.eval("curLesson && curLesson.sound") === tp[0], "sound=" + w.eval("curLesson && curLesson.sound"));
}

/* ============ D7: chot chan render ZH/TP ============ */
console.log("\n== D7: chot chan render ZH/TP ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  const zh = w.eval("zhPronSounds().map(function (x) { return x.sym; })");
  const tp = w.eval("tpPronSounds().map(function (x) { return x.sym; })");
  w.eval("openLesson({type:'zhPron', sound:'" + zh[1] + "'})"); w.eval("render();");
  check("D7a mo truc tiep am khoa ZH: quay ve ban do + hien hop khoa", w.eval("curLesson && curLesson.sound") == null && modalVisible(w), "sound=" + w.eval("curLesson && curLesson.sound"));
  w.eval("openLesson({type:'tpPron', sound:'" + tp[1] + "'})"); w.eval("render();");
  check("D7b mo truc tiep am khoa TP: quay ve ban do + hien hop khoa", w.eval("curLesson && curLesson.sound") == null && modalVisible(w), "sound=" + w.eval("curLesson && curLesson.sound"));
}

/* ============ D8: pronDiagLearn qua cong ============ */
console.log("\n== D8: pronDiagLearn qua cong ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  const order = w.eval("phAllOrder()");
  const zh = w.eval("zhPronSounds().map(function (x) { return x.sym; })");
  const tp = w.eval("tpPronSounds().map(function (x) { return x.sym; })");
  w.eval("pronDiagLearn('en', {target:{kind:'ph', sym:'" + order[1] + "'}})");
  check("D8a Am yeu EN chi am khoa: khong mo bai + hien hop khoa", w.eval("!(curLesson && curLesson.type === 'pron' && curLesson.sound === '" + order[1] + "')") && modalVisible(w), "type=" + w.eval("curLesson && curLesson.type") + " sound=" + w.eval("curLesson && curLesson.sound"));
  w.eval("pronDiagLearn('zh', {target:{kind:'zhPron', sym:'" + zh[1] + "'}})");
  check("D8b Am yeu ZH chi am khoa: khong mo bai + hien hop khoa", w.eval("!(curLesson && curLesson.type === 'zhPron' && curLesson.sound === '" + zh[1] + "')") && modalVisible(w), "type=" + w.eval("curLesson && curLesson.type") + " sound=" + w.eval("curLesson && curLesson.sound"));
  w.eval("pronDiagLearn('tp', {target:{kind:'tpPron', sym:'" + tp[1] + "'}})");
  check("D8c Am yeu TP chi am khoa: khong mo bai + hien hop khoa", w.eval("!(curLesson && curLesson.type === 'tpPron' && curLesson.sound === '" + tp[1] + "')") && modalVisible(w), "type=" + w.eval("curLesson && curLesson.type") + " sound=" + w.eval("curLesson && curLesson.sound"));
  w.eval("pronDiagLearn('en', {target:{kind:'ph', sym:'" + order[0] + "'}})");
  check("D8d Am yeu EN chi am dang hoc: mo thang bai am", w.eval("curLesson && curLesson.type") === "pron" && w.eval("curLesson && curLesson.sound") === order[0], "sound=" + w.eval("curLesson && curLesson.sound"));
}

/* ============ D9: chan doan + SRS van mo ============ */
console.log("\n== D9: chan doan + SRS van mo ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  const order = w.eval("phAllOrder()");
  w.eval("openLesson({type:'pronDiag', track:'en'})"); w.eval("render();");
  check("D9a chan doan phat am dau vao van mo truc tiep", w.eval("curLesson && curLesson.type") === "pronDiag" && appTxt(w).indexOf("Chẩn đoán") >= 0, "type=" + w.eval("curLesson && curLesson.type"));
  w.eval("state.pronSrs = {'s:en:" + order[1] + "': {track:'en', kind:'sound', sym:'" + order[1] + "', symVi:'', word:'', level:0, streak:0, fails:0, due: todayStr(), done:false}}");
  w.eval("openLesson({type:'pronSrs', key:'s:en:" + order[1] + "'})"); w.eval("render();");
  check("D9b on SRS am khoa van mo (khong qua cong khoa)", w.eval("curLesson && curLesson.type") === "pronSrs" && !modalVisible(w), "type=" + w.eval("curLesson && curLesson.type"));
}

/* ============ D10: TC p0 giu tcStep ============ */
console.log("\n== D10: TC p0 giu tcStep ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  const order = w.eval("phAllOrder()");
  const first = order[0], second = order[1];
  w.eval("openLesson({type:'pron', step: stepById('pron1'), tcStep:'p0'})"); w.eval("render();");
  check("D10a ban do TC p0 ghi ro khoa tuan tu", appTxt(w).indexOf("xong âm trước mới mở âm sau") >= 0);
  const btnLocked = w.document.querySelector('.ph-btn[data-s="' + second + '"]');
  check("D10b ban do TC p0 co nut am khoa 🔒", !!btnLocked && btnLocked.textContent.indexOf("🔒") >= 0);
  if (btnLocked) btnLocked.click();
  check("D10c bam am khoa o TC p0: khong mo bai + hien hop khoa", w.eval("curLesson && curLesson.sound") !== second && modalVisible(w));
  const lockGo = w.document.getElementById("lockGo");
  if (lockGo) lockGo.click();
  check("D10d nut hop khoa mo am dang hoc + GIU tcStep p0", w.eval("curLesson && curLesson.sound") === first && w.eval("curLesson && curLesson.tcStep") === "p0", "sound=" + w.eval("curLesson && curLesson.sound") + " tcStep=" + w.eval("curLesson && curLesson.tcStep"));
}

/* ============ D11: am bo qua khong chan duong ============ */
console.log("\n== D11: am bo qua khong chan duong ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  const order = w.eval("phAllOrder()");
  const zh = w.eval("zhPronSounds().map(function (x) { return x.sym; })");
  check("D11a EN bo qua am dau: am dau mo lai duoc + am sau mo", (function () { w.eval("state.phSkipped = ['" + order[0] + "']"); return w.eval("phOpenSym('" + order[0] + "')") === true && w.eval("phOpenSym('" + order[1] + "')") === true; })());
  check("D11b EN bo qua am giua: am do mo lai duoc", (function () { w.eval("state.phDone = {}; state.phDone['" + order[0] + "'] = true; state.phDone['" + order[1] + "'] = true; state.phSkipped = ['" + order[2] + "']"); return w.eval("phOpenSym('" + order[2] + "')") === true; })());
  check("D11c ZH bo qua am dau: am dau mo lai duoc + am sau mo", (function () { w.eval("state.zhPronSkipped = ['" + zh[0] + "']"); return w.eval("trackPronOpen('zh','" + zh[0] + "')") === true && w.eval("trackPronOpen('zh','" + zh[1] + "')") === true; })());
}

/* ============ D12: nguon + cache + khong chuoi cam + v210 nguyen ven ============ */
console.log("\n== D12: nguon + cache + khong chuoi cam + v210 nguyen ven ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  const nLock = (idxSrc.match(/xong âm trước mới mở âm sau/g) || []).length;
  check("D12a cau khoa tuan tu xuat hien o ca 5 cho (EN map, phMapHTML viet hoa, ZH map, TP map, TC p0)", nLock >= 4 && idxSrc.indexOf("Xong âm trước mới mở âm sau") >= 0, "count=" + nLock);
  check("D12b het cau cu 'Cả 44 âm đều mở'", idxSrc.indexOf("Cả 44 âm đều mở") < 0);
  check("D12c het cau cu 'Học âm nào cũng được, không khóa'", idxSrc.indexOf("Học âm nào cũng được, không khóa") < 0);
  check("D12d het cau cu 'Bản đồ 44 âm mở hết'", idxSrc.indexOf("Bản đồ 44 âm mở hết") < 0);
  check("D12e het cau cu 'đều mở — bấm vào âm nào'", idxSrc.indexOf("đều mở — bấm vào âm nào") < 0);
  check("D12f khong chuoi cam trong index.html + content-new.js", idxSrc.indexOf("Wav2Vec2") < 0 && cnSrc.indexOf("Wav2Vec2") < 0);
  check("D12g sw.js CACHE_VERSION = ielts-cache-v359; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328 (P1): v340->v341 theo sw.js hien tai (v349 tu v335, khong phai do v336); SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", fs.readFileSync(path.join(DIR, "sw.js"), "utf8").indexOf('"ielts-cache-v359"') >= 0);
  check("SUA 30/12 v328: 2120->3076 (+956 so do net); SUA 26/12 v320: 2115->2120 do +5 muc net S2-1/S2-3; D12h v210 nguyen ven: TP_STROKES 65 + ZH_STROKES 2120 (SUA 17/11 v214 (c): TP 47 -> 65, +18 am tiet batchim; ZH 50 -> 368, +318 chu HSK1; SUA v215 (b): 368 -> 370, +2 chu 是/呢; SUA 18/11 v219: 370 -> 439, +69 chu HSK1; SUA 21/11 v229: 439 -> 2115, +1676 chu HSK2-6)", w.eval("TP_STROKES.length") === 65 && w.eval("ZH_STROKES.length") === 3076, "TP=" + w.eval("TP_STROKES.length") + " ZH=" + w.eval("ZH_STROKES.length"));
/* SUA 28/11 v265: 8 cau TF trong content.js (nghe ngan) chuyen sang MC/COMP/SA — thay moi khoi cau chuyen doi bang 1 dong chuan de so sanh phan con lai theo dong. Backup nhan dien bang "type": "TF", nhap nhan dien bang "whyU7": true (chi 8 cau chuyen doi co whyU7 trong content.js). */
function canonTfBlocks(s, marker) {
  const lines = s.split("\n");
  const out = [];
  let i = 0, n = 0;
  while (i < lines.length) {
    if (lines[i].indexOf(marker) >= 0) {
      let st = out.length - 1;
      while (st >= 0 && out[st].trim() !== "{") st--;
      if (st < 0) { out.push(lines[i]); i++; continue; }
      out.length = st;
      let j = i;
      while (j < lines.length && lines[j].trim() !== "}" && lines[j].trim() !== "},") j++;
      if (j >= lines.length) { out.push(lines[i]); i++; continue; }
      out.push('    "__TF_CONVERTED__",');
      n++;
      i = j + 1;
    } else { out.push(lines[i]); i++; }
  }
  return { text: out.join("\n"), n: n };
}
  /* SUA 29/11 v266 (D12i): strip 13 thay doi v266 o g71_common.js (W3 Z2 + W4 TC#12)
     truoc khi so voi backup-v211-pre — noi dung da kiem o probe v266 (test_v266_zh_game
     79/0 cho Z2 go pinyin kem so thanh; test_v266_tc 49/0 cho TC#12 chong trung nghia).
     Da kiem bang script doc lap (scratch-v266/pin/g71_pairs.json): strip(nhap) === backup
     byte-identical (906 dong). Quy tac:
     (1) dong comment "chuoi co so de go/bam" -> "chuoi de go/bam";
     (2) bo 2 dong ghi chu Z2 sau dong (1);
     (3) bo khoi TC#12 (comment + normVi/bareW/sameMeaning, 9 dong);
     (4) bo khoi Z2 (comment "Sóng 3 (Z2)" ... truoc "function trackSets()", 145 dong);
     (5) bo khoi TC#12 dedupe trong ham pick (12 dong);
     (6) dong tcDedupe -> dang goc; (7) vong while tcDedupe -> dang goc;
     (8) 2 dong comment Z2 (TP) -> 1 dong goc; (9) bo "var tcD = ...";
     (10) dong tcD -> dang goc; (11) vong while tcD -> dang goc;
     (12) 4 dong sameMeaning (comment + if) -> 1 dong goc;
     (13) 2 dong export (them normVi/bareW/sameMeaning/pinyinToneSeq/typeSeq/attachToneBar)
     -> 1 dong goc. Bat cu dong lech nao khac deu FAIL (strip tra null hoac khac backup). */
  function stripV266g71(lines) {
    var out = lines.slice();
    function findSub(sub) { var r = []; for (var i = 0; i < out.length; i++) if (out[i].indexOf(sub) >= 0) r.push(i); return r; }
    function mustOne(sub) { var r = findSub(sub); return r.length === 1 ? r[0] : -1; }
    function repExact(dseq, bseq) { var idx = []; for (var i = 0; i + dseq.length <= out.length; i++) { var ok = true; for (var k = 0; k < dseq.length; k++) if (out[i + k] !== dseq[k]) { ok = false; break; } if (ok) idx.push(i); } if (idx.length !== 1) return false; var at = idx[0]; out.splice.apply(out, [at, dseq.length].concat(bseq)); return true; }
    var i;
    if (!repExact(["     - type: chuoi co so de go/bam (EN/TC = chinh tu; ZH = pinyin KHONG dau;"], ["     - type: chuoi de go/bam (EN/TC = chinh tu; ZH = pinyin KHONG dau;"])) return null;
    i = mustOne("(v266 Z2: chuoi go thuc te cua ZH la G71.typeSeq \u2014 pinyin kem so"); if (i < 0) return null; out.splice(i, 2);
    i = mustOne("/* v266 W4 (TC#12): chuan hoa nghia"); if (i < 0 || out[i + 8].indexOf("function sameMeaning(a, b)") < 0) return null; out.splice(i, 9);
    i = mustOne("/* v266 S\u00f3ng 3 (Z2): pinyin k\u00e8m s\u1ed1 thanh \u0111i\u1ec7u"); if (i < 0) return null; var j = mustOne("  function trackSets() {"); if (j < 0 || j - i !== 145) return null; out.splice(i, 145);
    i = mustOne("/* v266 W4 (TC#12): track TC loai trung nghia"); if (i < 0 || out[i + 11] !== "    }") return null; out.splice(i, 12);
    if (!repExact(["        return words.every(function (x) { return x.w !== p.w && (!tcDedupe || normVi(x.vi) !== normVi(p.vi)); });"], ["        return words.every(function (x) { return x.w !== p.w; });"])) return null;
    if (!repExact(["      while (words.length < n && rest.length) { var p = rest.pop(); if (words.some(function (x) { return x.w === p.w || (tcDedupe && normVi(x.vi) === normVi(p.vi)); })) continue; words.push({ w: p.w, vi: p.vi, type: p.type || p.w, py: p.py || \"\", col: p.col || \"\", ex: p.ex || \"\" }); }"], ["      while (words.length < n && rest.length) { var p = rest.pop(); words.push({ w: p.w, vi: p.vi, type: p.type || p.w, py: p.py || \"\", col: p.col || \"\", ex: p.ex || \"\" }); }"])) return null;
    if (!repExact(["     TP: tu Hangul (bam tung am tiet). (v266 Z2: chuoi go thuc te cua ZH", "     la G71.typeSeq \u2014 pinyin kem so thanh dieu.) */"], ["     TP: tu Hangul (bam tung am tiet). */"])) return null;
    if (!repExact(["        return isTypeable(p) && !isSingleLetter(p) && words.every(function (x) { return x.w !== p.w && (!tcD || normVi(x.vi) !== normVi(p.vi)); });"], ["        return isTypeable(p) && !isSingleLetter(p) && words.every(function (x) { return x.w !== p.w; });"])) return null;
    if (!repExact(["      while (words.length < n && rest.length) { var p = rest.pop(); if (words.some(function (x) { return x.w === p.w || (tcD && normVi(x.vi) === normVi(p.vi)); })) continue; words.push({ w: p.w, vi: p.vi, type: p.type || p.w, py: p.py || \"\", col: p.col || \"\", ex: p.ex || \"\" }); }"], ["      while (words.length < n && rest.length) { var p = rest.pop(); words.push({ w: p.w, vi: p.vi, type: p.type || p.w, py: p.py || \"\", col: p.col || \"\", ex: p.ex || \"\" }); }"])) return null;
    if (!repExact(["        /* v266 W4 (TC#12): loai dap an nhieu cung nghia chuan hoa hoac chi", "           khac mao tu (vd \"contract\" vs \"a contract\") \u2014 so sanh chuoi", "           chinh xac cu chua du. */", "        if (!isSingleLetter(d) && d.w !== t.w && !sameMeaning(d, t) && ds.every(function (x) { return x.w !== d.w && !sameMeaning(x, d); })) ds.push(d);"], ["        if (!isSingleLetter(d) && d.w !== t.w && d.vi !== t.vi && ds.every(function (x) { return x.w !== d.w; })) ds.push(d);"])) return null;
    if (!repExact(["    trackKey: trackKey, normVi: normVi, bareW: bareW, sameMeaning: sameMeaning, pinyinPlain: pinyinPlain, pinyinToneSeq: pinyinToneSeq,", "    typeSeq: typeSeq, attachToneBar: attachToneBar, trackSets: trackSets,"], ["    trackKey: trackKey, pinyinPlain: pinyinPlain, trackSets: trackSets,"])) return null;
    i = mustOne('var tcD = (trackKey() === "tc");'); if (i < 0) return null; out.splice(i, 1);
    return out;
  }

  /* SUA 29/11 v267 (TRIAGE-A): strip 1 thay doi v267 o g71_common.js (song C, C-5)
     truoc khi so voi backup-v211-pre — bong to theo do dai tu (toi thieu 34px) de
     chu trong bong khong phai co xuong 10px; chu ve 2 dong, toi thieu 13px (xem
     g71_ban_bong_bong.js). Noi dung da kiem o probe v267 (test_v267_games.js 66/66).
     Da kiem bang script doc lap: stripV266g71(nhap) tra 909 dong, chi lech hunk C-5
     nay so voi backup (906 dong). */
  function stripV267g71(lines) {
    if (!lines) return null;
    var out = lines.slice();
    function findSub(sub) { var r = []; for (var i = 0; i < out.length; i++) if (out[i].indexOf(sub) >= 0) r.push(i); return r; }
    function mustOne(sub) { var r = findSub(sub); return r.length === 1 ? r[0] : -1; }
    function repExact(dseq, bseq) { var idx = []; for (var i = 0; i + dseq.length <= out.length; i++) { var ok = true; for (var k = 0; k < dseq.length; k++) if (out[i + k] !== dseq[k]) { ok = false; break; } if (ok) idx.push(i); } if (idx.length !== 1) return false; var at = idx[0]; out.splice.apply(out, [at, dseq.length].concat(bseq)); return true; }
    var i;
    i = mustOne("/* v267 C-5:"); if (i < 0 || out[i + 2].indexOf("g71_ban_bong_bong.js") < 0) return null; out.splice(i, 3);
    if (!repExact(["    var r = Math.min(58, 28 + String(word).length * 3, slotW / 2 - 6);"], ["    var r = Math.min(58, 26 + String(word).length * 2.5, slotW / 2 - 6);"])) return null;
    if (!repExact(["    return Math.max(34, r);"], ["    return Math.max(24, r);"])) return null;
    return out;
  }


  /* SUA 10/12 v289: stripV289g71 — loai 1 thay doi v288 C2 o g71_common.js (nhanh t5
     trong trackSets(): doc T5_VOCAB thanh bo the cho game, 10 dong) truoc khi so voi
     backup-v211-pre — noi dung da kiem bang diff he thong: sau stripV266g71 +
     stripV267g71, CUR chi lech backup dung hunk nay (66a67,76), khong dong nao khac;
     T5_VOCAB da pin rieng o test_v289_track5_vocab.js 37/37. */
  function stripV289g71(lines) {
    if (!lines) return null;
    var out = lines.slice();
    function repExact(dseq, bseq) { var idx = []; for (var i = 0; i + dseq.length <= out.length; i++) { var ok = true; for (var k = 0; k < dseq.length; k++) if (out[i + k] !== dseq[k]) { ok = false; break; } if (ok) idx.push(i); } if (idx.length !== 1) return false; var at = idx[0]; out.splice.apply(out, [at, dseq.length].concat(bseq)); return true; }
    if (!repExact([
    "      if (t === \"t5\" && typeof T5_VOCAB !== \"undefined\") {",
    "        (T5_VOCAB || []).forEach(function (set) {",
    "          if (!set || !set.cards) return;",
    "          out.push({ theme: set.topic || \"\",",
    "            cards: set.cards.filter(function (c) { return c && c.w && c.vi; })",
    "              .map(function (c) { return { w: String(c.w), vi: String(c.vi), type: String(c.w),",
    "                col: String(c.col || \"\"), ex: String(c.ex || \"\") }; }) });",
    "        });",
    "        return out.filter(function (x) { return x.cards.length; });",
    "      }"], [])) return null;
    return out;
  }

  /* SUA 21/12 v311: stripV311g71 — loai 1 thay doi v311 GĐ3 vong 3 o g71_common.js
     (tat imageSmoothingEnabled khi ve lai snapshot trong resize() — 16 dong)
     truoc khi so voi backup-v211-pre — noi dung da kiem bang diff he thong:
     sau stripV266g71 + stripV267g71 + stripV289g71, CUR chi lech backup dung
     hunk nay (336c336,351), khong dong nao khac; test_rong_lua_fix_v100.js
     25/0 tren run16 (fix vong 3 co tac dung). */
  function stripV311g71(lines) {
    if (!lines) return null;
    var out = lines.slice();
    function repExact(dseq, bseq) { var idx = []; for (var i = 0; i + dseq.length <= out.length; i++) { var ok = true; for (var k = 0; k < dseq.length; k++) if (out[i + k] !== dseq[k]) { ok = false; break; } if (ok) idx.push(i); } if (idx.length !== 1) return false; var at = idx[0]; out.splice.apply(out, [at, dseq.length].concat(bseq)); return true; }
    if (!repExact([
    "            try {",
    "              /* v311 GĐ3 vòng 3 (21/12): vẽ lại khung đông bằng lấy mẫu",
    "                 điểm gần nhất thay vì nội suy song tuyến — điểm trên mép",
    "                 sắc động (rồng/thẻ từ) bị nội suy lệch 248–255, vừa quá",
    "                 ngưỡng kiểm B2 (200) theo phase animation lúc thua",
    "                 (run14/run15 FAIL, run13 PASS cùng code). Tắt smoothing",
    "                 chỉ lúc vẽ lại snapshot rồi khôi phục. Tác dụng phụ: khung",
    "                 đông sau resize hơi răng cưa thay vì mượt — chỉ hiện khi",
    "                 vòng frame đã dừng (màn thua/thắng), nằm sau hộp thoại mờ;",
    "                 trong trận vòng frame vẽ lại ngay nên không ảnh hưởng. */",
    "              var sm = true;",
    "              try { sm = ctx.imageSmoothingEnabled; } catch (e2) {}",
    "              try { ctx.imageSmoothingEnabled = false; } catch (e2) {}",
    "              ctx.drawImage(snap, 0, 0, sw, sh, 0, 0, w, h);",
    "              try { ctx.imageSmoothingEnabled = sm; } catch (e2) {}",
    "            } catch (e) {}"
    ], ["            try { ctx.drawImage(snap, 0, 0, sw, sh, 0, 0, w, h); } catch (e) {}"])) return null;
    return out;
  }
  /* SUA v274 (D12i-a): don 91 tu trung — content.js chi mat 82 the TINH (xoa truc tiep
     trong file); 14 the con lai xoa LUC NAP bang dropVocab trong content-new.js (cac bo
     bi REP/repVocab cham theo chi so) nen content.js khong mat. Kiem nhap content.js =
     backup-v274-pre tru dung 82 the tinh (theo dedup_91.json tru 14 vi tri dropVocab
     trong content-new.js hien tai). */
  (function () {
    function loadContentObj(p) { return vm.runInNewContext(fs.readFileSync(p, "utf8") + "\n;CONTENT;", {}); }
    const dedup91 = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-fix20261202", "v274", "dedup_91.json"), "utf8"));
    const cnSrcNow = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
    const rtDrops = {};
    [...cnSrcNow.matchAll(/dropVocab\((\d+),\s*(\d+),\s*"([^"]+)"\)/g)].forEach(m => { rtDrops[m[1] + ":" + m[2] + ":" + m[3]] = true; });
    const staticDrops = [];
    dedup91.words.forEach(x => (x.drop || []).forEach(p => { if (!rtDrops[p.setIdx + ":" + p.cardIdx + ":" + x.word]) staticDrops.push({ setIdx: p.setIdx, cardIdx: p.cardIdx, word: x.word }); }));
    const draftC = loadContentObj(path.join(DIR, "content.js"));
    const bak274C = loadContentObj(resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v274-pre", "content.js")));
    const dropBySet = {};
    staticDrops.forEach(p => { (dropBySet[p.setIdx] = dropBySet[p.setIdx] || []).push(p); });
    const dedupBad = [];
    if (staticDrops.length !== 82) dedupBad.push("so the tinh don " + staticDrops.length + " != 82");
    if (Object.keys(rtDrops).length !== 22) dedupBad.push("so dropVocab luc nap " + Object.keys(rtDrops).length + " != 22"); /* SUA 07/12 v286: 14->22 — 4b EN dedup them 8 tu trung (break, pen friend, zebra crossing, recipe, steamed, flatmate, tap, trainers — T1 §4.5); 8 literal van trong file, runtime sach nho dropVocab */
    /* SUA 05/12 v284: L14 (v284-01, l14_edits.json) sua nghia so nhieu EN: "fossil fuels" "nhiên liệu hóa thạch"->"các nhiên liệu hóa thạch", "greenhouse gases" "khí nhà kính"->"các khí nhà kính" — chi 2 the nay trong content.js, cac the khac van phai khop. */
    const V284_L14_VI = { "fossil fuels": "các nhiên liệu hóa thạch", "greenhouse gases": "các khí nhà kính" };
    /* SUA 07/12 v286: port tu test_v193 A4a (cung phep so nhap vs backup-v274-pre) — EXTRA_DROPS_4B: 7 bo mat them the TINH trong content.js (orchestra/skyscraper/twin SYS-5; stomachache/cough/dose/headache/antibiotic bo 32 L14 + dedup EN 4b; seatbelt/sidewalk 4b; carbon emissions L14); CARD_FIX_4B + EX2_69: the doi/sua o buoc 3/4b da duyet (GĐ4-ENNV, G5-D B3a, RECON_G2, read_B3a; dedup merge them use/err); canonCard: so sanh khong phu thuoc thu tu key JSON. Chi tiet trong PIN_B_STATUS. */
    const EXTRA_DROPS_4B = { 8: ["orchestra"], 18: ["skyscraper"], 23: ["twin"], 32: ["stomachache", "cough", "dose", "headache", "antibiotic"], 51: ["seatbelt"], 52: ["sidewalk"], 84: ["carbon emissions"] };
    const CARD_FIX_4B = {
      "8:14": { use: "Danh từ trang trọng, dùng cho đồ vật có giá trị lịch sử hoặc văn hóa — thường gặp trong khảo cổ, lịch sử và bảo tàng. Hay đi kèm tính từ chỉ tuổi đời và giá trị, như historical, ancient, rare, priceless.", err: "Đừng viết 'artifact' khi đang dùng tiếng Anh-Anh: dạng Anh là 'artefact', dạng Mỹ là 'artifact' — trong track này giữ nhất quán dạng Anh 'artefact'. Âm /t/ ở giữa từ đọc rõ, đừng nuốt âm." },
      "52:1": { use: "Dùng với 'on' khi đi trên vạch sang đường (on the zebra crossing).", err: "Zebra crossing là vạch kẻ trên đường; đừng nhầm với 'crossing' (chỗ qua đường nói chung)." },
      "11:4": { ex: "A thirty-second television commercial can cost a company a great deal of money." },
      "11:17": { ex: "A twenty-four-hour news channel reports important events as they happen." },
      "39:9": { w: "film", ipa: "/fɪlm/", col: "watch a film", ex: "Shall we watch a film together this Friday night?" },
      "44:12": { col: "take care and drive safely" },
      "46:7": { use: "Flatmate ở chung căn hộ với bạn; nếu ở chung nhà thì gọi là housemate." },
      "46:15": { col: "share a bathroom", ex: "In this house, four students share a bathroom upstairs." },
      "48:0": { ex: "On Sundays, I love having a long lie-in until nine o'clock." },
      "48:7": { w: "film night", ipa: "/fɪlm naɪt/", col: "a family film night", ex: "Friday is our family film night, with popcorn and old films." },
      "48:12": { col: "a sleepover at a friend's house", ex: "My daughter had a sleepover at her friend's house last Saturday." },
      "52:9": { w: "car park", ipa: "/ˈkɑː pɑːk/", col: "a full car park", ex: "The car park near the stadium was full before the match." },
      "53:4": { w: "break", ipa: "/breɪk/", col: "play outside during break", ex: "During break, the pupils play outside under the big tree.", use: "Dùng khi nói về giờ ra chơi (at break).", err: "Đừng nhầm break (giờ ra chơi) với 'break' (làm vỡ) — cùng một từ nhưng nghĩa khác theo ngữ cảnh." },
      "53:13": { w: "form tutor", ipa: "/fɔːm ˈtjuːtə/", col: "ask the form tutor", ex: "If you feel unwell, tell your form tutor at once." },
      "54:11": { ex: "She wrapped a gift in red paper for her mother's birthday." },
      "54:17": { ex: "We watched fireworks at midnight by the river on New Year's Eve." },
      "55:1": { col: "add a shirt to the cart", ex: "He added a shirt to the cart but waited for a sale before paying." },
      "56:6": { w: "take out the rubbish", ipa: "/teɪk aʊt ðə ˈrʌbɪʃ/", col: "take out the rubbish every evening", ex: "My brother takes out the rubbish every evening at seven." },
      "57:13": { ex: "We will have a short Q&A session after the main talk." },
      "58:0": { ex: "At twenty-five, she tried solo travel for the first time in Hue." },
      "58:9": { w: "travel mate", ipa: "/ˈtrævl meɪt/", col: "find a travel mate", ex: "A good travel mate shares food, photos, and long bus rides." },
      "61:6": { col: "suddenly, it starts to rain" },
      "70:17": { ipa: "/ˌɪntəˈræktɪv/" },
      "77:5": { use: "Findings (số nhiều) là toàn bộ kết quả của một nghiên cứu; một phát hiện riêng lẻ gọi là a finding." },
      "80:10": { col: "physiotherapy", ex: "After the accident, she needed months of physiotherapy." },
      "81:17": { ex: "A logistics provider moves our goods by lorry." },
      "84:17": { w: "optimisation", col: "route optimisation", ex: "Route optimisation saves fuel every day." }
    };
    /* SUA W1-INT v315: + W1G_ERR_FIX — W1-G My hoa 17 ghi chu err noi dung Anh-Anh trong content.js (doi "track nay dung <tu Anh>" thanh "track nay dung <tu My>" + "khi viet theo Anh-Anh" thanh "khi viet theo Anh-My"); gia tri ghi dung van ban hien tai trong content.js, doi chieu tung the voi ban pre-W1-G (content.js.pre-w1g): motorway->highway, pavement->sidewalk, queue->line, cash machine->ATM, bill->check, takeaway->takeout, film->movie, football->soccer, revise->review, have a shower->take a shower, do the washing-up/washing-up->do the dishes, studio flat->studio apartment, lie-in->sleep in, car park->parking lot, form tutor->homeroom teacher, take out the rubbish->take out the trash. IPA trong err (vd protein /e/->/ɛ/) da chuan hoa bang normIpaTxt o onlyV301UseErrDiff, khong can pin. */
    const W1G_ERR_FIX = {
      "10:6": { err: "Motorway là từ Anh-Anh; dạng Mỹ là highway hoặc freeway — track này dùng highway. Đừng viết motor way hai từ — viết liền motorway." },
      /* SUA 23/12 v315 F5a: buffet bo 30 the 10 doi err (IPA /bəˈfeɪ/ My + phan biet /ˈbʌfɪt/ dong tu) — V301_FIX_EN chi co err cu /ˈbʊfeɪ/ nen onlyV301UseErrDiff khong chap nhan. */
      "30:10": { err: "Đọc buffet (tiệc tự chọn) là /bəˈfeɪ/ theo giọng Mỹ, đừng đọc thành búp-phê theo tiếng Pháp; /ˈbʊfeɪ/ là cách đọc Anh, còn /ˈbʌfɪt/ (đọc rõ chữ t) là từ khác — động từ 'đập, quật' hay danh từ 'tủ đựng đồ'. Nói a breakfast buffet, không nói a breakfast buffets khi chỉ một bữa tiệc." },
      "18:14": { err: "Pavement trong tiếng Anh-Anh là vỉa hè; tiếng Mỹ nói sidewalk — track này dùng sidewalk. Đừng nhầm với road: pavement là vỉa hè cho người đi bộ, road là đường cho xe." },
      "34:4": { err: "Queue là từ Anh-Anh chỉ xếp hàng; tiếng Mỹ nói line — track này dùng line. Đọc /kjuː/, đừng đọc thành quơ-ơ. Nói wait in a queue, không nói wait in line khi viết theo Anh-Mỹ." },
      "35:15": { err: "Cash machine là từ Anh-Anh; tiếng Mỹ nói ATM — track này dùng ATM. Nói use a cash machine, không nói use an ATM khi viết theo Anh-Mỹ." },
      "36:5": { err: "Bill là từ Anh-Anh chỉ hóa đơn nhà hàng; tiếng Mỹ nói check — track này dùng check. Nói ask for the bill, không nói ask the bill." },
      "36:19": { err: "Takeaway là từ Anh-Anh; tiếng Mỹ nói takeout — track này dùng takeout. Viết liền takeaway (một từ). Nói order a takeaway, không nói order takeaway thiếu a." },
      "39:9": { err: "Film là từ Anh-Anh; tiếng Mỹ nói movie — track này dùng movie. Nói watch a film, không nói look at a film." },
      "39:10": { err: "Football là từ Anh-Anh chỉ bóng đá; tiếng Mỹ nói soccer — track này dùng soccer. Nói play football, không nói play the football." },
      "40:3": { err: "Revise là từ Anh-Anh chỉ ôn lại; tiếng Mỹ nói review — track này dùng review. Nói revise for an exam, không nói revise an exam." },
      "42:5": { err: "Have a shower là từ Anh-Anh; tiếng Mỹ nói take a shower — track này dùng take a shower. Nói have a quick shower, không nói take a quick shower khi viết theo Anh-Mỹ." },
      "42:9": { err: "Do the washing-up là từ Anh-Anh; tiếng Mỹ nói do the dishes — track này dùng do the dishes. Nói do the washing-up, không nói wash the dishes khi chỉ rửa bát sau bữa ăn." },
      "46:8": { err: "Studio flat là từ Anh-Anh; tiếng Mỹ nói studio apartment — track này dùng studio apartment. Nói rent a small studio flat, không nói rent a studio room." },
      "48:0": { err: "Lie-in là từ Anh-Anh chỉ ngủ nướng; tiếng Mỹ nói sleep in — track này dùng sleep in. Viết có gạch nối lie-in. Nói have a long lie-in, không nói have a long lie in thiếu gạch nối." },
      "52:9": { err: "Car park là từ Anh-Anh — tiếng Mỹ nói parking lot, track này dùng parking lot. Viết hai từ riêng car park. Nói a full car park, không nói a full parking lot khi viết theo Anh-Mỹ." },
      "53:13": { err: "Form tutor là từ Anh-Anh — tiếng Mỹ nói homeroom teacher, track này dùng homeroom teacher. Viết hai từ riêng form tutor. Nói ask the form tutor, không nói ask form tutor thiếu the." },
      "56:5": { err: "Washing-up là từ Anh-Anh — tiếng Mỹ nói do the dishes, track này dùng do the dishes. Viết có gạch nối washing-up. Nói do the washing-up, không nói do washing-up thiếu the." },
      "56:6": { err: "Take out the rubbish là từ Anh-Anh — tiếng Mỹ nói take out the trash, track này dùng trash. Nói take out the rubbish, không nói take out rubbish thiếu the." }
    };
    const EX2_69 = ["A - apple: quả táo", "B - ball: quả bóng", "C - cat: con mèo", "D - dog: con chó", "E - egg: quả trứng", "F - fish: con cá", "G - girl: cô gái", "H - hat: cái mũ", "I - ice: nước đá", "J - juice: nước ép", "K - kite: cái diều", "L - lion: con sư tử", "M - milk: sữa", "N - nose: cái mũi", "O - orange: quả cam", "P - pig: con lợn", "Q - queen: nữ hoàng", "R - rabbit: con thỏ", "S - sun: mặt trời", "T - tree: cái cây", "U - umbrella: cái ô", "V - van: xe tải nhỏ", "W - water: nước", "X - box: cái hộp", "Y - yellow: màu vàng", "Z - zoo: vườn thú"];
    function canonCard(o) { const c = Object.assign({}, o); if (typeof c.ipa === "string") c.ipa = ""; return JSON.stringify(Object.keys(c).sort().reduce((a, k) => { a[k] = c[k]; return a; }, {})); } /* SUA 13/12 v299: chuan hoa ipa ɹ->r truoc khi so (broad ɹ Agent B; phep so nay kiem dedup/L14, khong kiem IPA); SUA W1-INT v315: bo han ipa (de rong 2 phia) thay vi chi ɹ->r — W1-E/W1-G My hoa ipa the EN trong content.js (vd /əʊ/->/oʊ/, /ɒ/->/ɑ/, /ɪə/->/ɪɹ/) nen so khop ipa tuyet doi lech ~1300 the; ipa content.js da pin rieng test_v285_lint_ipa_us.js + test_v213_data.js + test_v315_w1g.js. */
    /* SUA 08/12 v287 F-C L14: cho phep ghi chu "Phân biệt: " append vao `use` (cung tien le isL14UseAppend trong test_v202_rr_fix.js) — chi khi use goc khong co "Phân biệt: " va phan truoc ghi chu khop y nguyen; neu use goc da co ghi chu thi so khop tuyet doi, khong strip. */
    function normL14Use(dc, exp) {
      const d = Object.assign({}, dc);
      if (!((exp.use || "").includes("Phân biệt: ")) && (d.use || "").includes("Phân biệt: ")) {
        const i = d.use.indexOf("Phân biệt: ");
        const base = d.use.slice(0, i).replace(/\s+$/, "");
        if (base === "") delete d.use; else d.use = base;
      }
      return d;
    }
    /* SUA 14/12 v301: + V301_FIX_EN (v301_fix_v193.json — cung bang nhu test_v193 A4a: 1.986 gia
       tri use/err cua 993 the WR-EN trong content.js, doi chieu multiset w+use/w+err voi
       edits_wr_en.jsonl 993/993, 0 sot) — chi chap nhan lech use/err dung gia tri bang,
       cac truong khac van so khop tuyet doi; quet het the trong bo. */
    const V301_FIX_EN = JSON.parse(fs.readFileSync(path.join(DIR, "v301_fix_v193.json"), "utf8"));
    /* SUA 24/12 v316: + V316_FIX_EN (v316_fix_v193.json — CUNG bang voi test_v193 A4a:
       923 gia tri use/err cua 478 the WR-EN trong content.js; dump D12i-a = dung 478 the/
       923 gia tri nhu dump A4a, khop bang 923/923 gia tri y het; doi chieu writer 921/923
       khop y het, 2 lech chi do Fix C sua ɹ trong err express 83:11 + MRI scan 86:7.
       Chi chap nhan lech use/err dung gia tri bang, cac truong khac van so khop tuyet doi. */
    const V316_FIX_EN = JSON.parse(fs.readFileSync(path.join(DIR, "v316_fix_v193.json"), "utf8"));
    function canonObj301(o) { const c = Object.assign({}, o); if (typeof c.ipa === "string") c.ipa = ""; return c; } /* SUA W1-INT v315: nhu canonCard — bo han ipa (W1-E/W1-G My hoa). */
    /* SUA W1-INT v315: normIpaTxt — chuan hoa phien am IPA trong van ban use/err truoc khi so (W1-G My hoa ca IPA trong ghi chu, vd /ˈnɒlɪdʒ/->/ˈnɑːlədʒ/, /e/->/ɛ/); chi doi doan /.../ chua ky tu IPA (ke ca "e" tran), khong doi dau "/" thuong. */
    function normIpaTxt(v) { return typeof v === "string" ? v.replace(/\/[^\/]*[ɑɒɔəɛɜɝɪʊʌæɹˈˌːθðʃʒŋe][^\/]*\//g, "/IPA/") : v; }
    function onlyV301UseErrDiff(exp, dcCard, s, i) {
      const eC = canonObj301(exp), gC = canonObj301(normL14Use(dcCard, exp));
      const keys = new Set([...Object.keys(eC), ...Object.keys(gC)]);
      let nDiff = 0;
      for (const k of keys) {
        if (JSON.stringify(normIpaTxt(eC[k])) !== JSON.stringify(normIpaTxt(gC[k]))) {
          nDiff++;
          if ((k !== "use" && k !== "err") || (normIpaTxt(V301_FIX_EN[s + ":" + i + ":" + k]) !== normIpaTxt(gC[k]) && normIpaTxt(V316_FIX_EN[s + ":" + i + ":" + k]) !== normIpaTxt(gC[k]))) return false; /* SUA 24/12 v316: chap nhan gia tri khop V301 HOAC V316 */
        }
      }
      return nDiff > 0;
    }
    for (let s = 0; s < 89; s++) {
      const bc = bak274C.vocab[s].cards, dc = draftC.vocab[s].cards;
      const dropIdx = new Set((dropBySet[s] || []).map(p => p.cardIdx));
      const expect = bc.filter((c, i) => !dropIdx.has(i)).map(c => (V284_L14_VI[c.w] ? Object.assign({}, c, { vi: V284_L14_VI[c.w] }) : c)).filter(c => (EXTRA_DROPS_4B[s] || []).indexOf(c.w) < 0);
      if (expect.length !== dc.length) {
        /* SUA 23/12 v315 F5a: bo 53 co them 1 the 'recess' o [5] (them lai sau khi dedup v274 xoa tinh) — expect 19 vs dc 20; so sanh lech vi tri tu [5] tro di (expect[i] vs dc[i+1]), giu nguyen chi so V301_FIX_EN/CARD_FIX (theo expect). The recess kiem tuyet doi theo gia tri F5a. */
        if (s === 53 && expect.length === 19 && dc.length === 20 && dc[5] && dc[5].w === "recess") {
          const rc53 = { w: "recess", ipa: "/ɹɪˈsɛs/", vi: "giờ ra chơi (ở trường, Mỹ)", col: "at recess", ex: "The children play outside at recess.", exv: "Trẻ em chơi ngoài sân vào giờ ra chơi.", use: "Danh từ (Mỹ): giờ ra chơi giữa các tiết học ở trường; ở Anh người ta nói break.", err: "\"Recess\" là giờ ra chơi ở trường (Mỹ); đừng nhầm với \"recession\" (suy thoái kinh tế)." };
          if (canonCard(rc53) !== canonCard(normL14Use(dc[5], rc53))) dedupBad.push("bo 53 the 5 recess lech");
          for (let i = 0; i < expect.length; i++) {
            const j = i < 5 ? i : i + 1;
            const exp = Object.assign({}, expect[i], CARD_FIX_4B[s + ":" + i] || {}, W1G_ERR_FIX[s + ":" + i] || {});
            if (canonCard(exp) !== canonCard(normL14Use(dc[j], exp)) && !onlyV301UseErrDiff(exp, dc[j], s, i)) { dedupBad.push("bo " + s + " the " + j + " lech"); }
          }
          (dropBySet[s] || []).forEach(p => { if (!bc[p.cardIdx] || bc[p.cardIdx].w !== p.word) dedupBad.push("bo " + s + " the don " + p.cardIdx + " khong dung tu " + p.word); });
          continue;
        }
        dedupBad.push("bo " + s + ": so the " + dc.length + " != " + expect.length); continue;
      }
      for (let i = 0; i < expect.length; i++) {
        const exp = Object.assign({}, expect[i], CARD_FIX_4B[s + ":" + i] || {}, W1G_ERR_FIX[s + ":" + i] || {});
        if (s === 69) exp.ex2 = EX2_69[i];
        if (canonCard(exp) !== canonCard(normL14Use(dc[i], exp)) && !onlyV301UseErrDiff(exp, dc[i], s, i)) { dedupBad.push("bo " + s + " the " + i + " lech"); }
      }
      (dropBySet[s] || []).forEach(p => { if (!bc[p.cardIdx] || bc[p.cardIdx].w !== p.word) dedupBad.push("bo " + s + " the don " + p.cardIdx + " khong dung tu " + p.word); });
    }
    check("D12i-a content.js nhap = backup-v274-pre tru dung 82 the tinh don v274 (14 the con lai xoa luc nap bang dropVocab) (SUA 05/12 v284 L14: +2 the doi vi polish mao tu o bo 1 — the 11 fossil fuels, the 12 greenhouse gases; SUA 07/12 v286: +12 the xoa tinh 4b/SYS-5/L14, +8 dropVocab 4b -> 22, CARD_FIX_4B + EX2_69 theo buoc 3/4b da duyet, so sanh khong phu thuoc thu tu key — port tu test_v193 A4a; SUA 14/12 v301 WR-EN: + V301_FIX_EN chap nhan 993 the chi doi use/err dung gia tri writer jsonl; SUA 24/12 v316: + V316_FIX_EN 923 gia tri use/err cua 478 the, cung bang test_v193)", dedupBad.length === 0, dedupBad.join("; "));
  })();

  check("D12i g71_common.js = backup-v211-pre + 13 thay doi v266 (stripV266g71: W3 Z2 + W4 TC#12) + content.js chi khac backup dung 3 dong explain rut ngan + 8 cau TF chuyen doi v265 + 21 dong E03 VI->EN (SUA 28/11 v265: 8 cau TF nghe ngan -> MC/COMP/SA, +14 dong; SUA 17/11 v213 C: v212 khong doi 2 file nay; v213 C rut ngan 3 explain EN idx 44/48/49 'Ví dụ đời sống trước nhé:' -> 'Ví dụ trước:'; SUA 29/11 v266 W1 E03: 9 cau hoi + 12 lua chon doc chuyen VI->EN, cau hoi bang tieng Anh; SUA 29/11 v267 (TRIAGE-A): + stripV267g71 (C-5 bong to theo do dai tu, min 34px — noi dung da kiem o probe v267, test_v267_games 66/66); SUA 29/11 v268 (TRIAGE w-t2-en-b): + 99 dong H1 Doc VI->EN + 6 dong V4 bai mau viet (diff 24->129, e03 21->120); SUA v274: phan content.js so voi backup-v274-pre thay vi nhap, vi nhap da don 82 the tinh — xem D12i-a; SUA 10/12 v289: + stripV289g71 (loai nhanh t5 trong trackSets() — 10 dong, diff he thong chi lech dung hunk nay); SUA 21/12 v311: + stripV311g71 (tat imageSmoothingEnabled khi ve lai snapshot trong resize() — 16 dong, diff he thong chi lech dung hunk nay))", (function () { var s = stripV311g71(stripV289g71(stripV267g71(stripV266g71(fs.readFileSync(path.join(DIR, "g71_common.js"), "utf8").split("\n"))))); return s !== null && s.join("\n") === fs.readFileSync(path.join(BACKUP, "g71_common.js"), "utf8"); })() && (function () {
    var ca = canonTfBlocks(fs.readFileSync(resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v274-pre", "content.js")), "utf8"), '"whyU7": true');
    var cb = canonTfBlocks(fs.readFileSync(path.join(BACKUP, "content.js"), "utf8"), '"type": "TF"');
    if (ca.n !== 8 || cb.n !== 8) return false;
    var a = ca.text.split("\n");
    var b = cb.text.split("\n");
    if (a.length !== b.length) return false;
    var diff = [];
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) diff.push(i);
    var IS_VI = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i;
    var ex = diff.filter(function (i) { return a[i].indexOf('"explain": "Ví dụ trước:') >= 0; });
    var e03 = diff.filter(function (i) { return !IS_VI.test(a[i]) && IS_VI.test(b[i]) && (a[i].indexOf('"q":') >= 0 || a[i].trim().charAt(0) === '"'); });
    /* SUA 29/11 v268 (TRIAGE w-t2-en-b, D12i): H1 dich 99 dong Doc content.js VI->EN
       (h1_map.json: 99 muc content.js - 42 q + 56 o + 1 LP - tat ca khop dong diff,
       doi chieu bang script doc lap scratch-v268-triage/w-t2-en-b/measure_d12i.js);
       21 dong e03 cu (v266 W1 E03) da co san tieng Anh o backup-v267-pre; V4 keo dai
       3 bai mau viet + 3 dong analysis ("ngan hon chuan thi that" -> "du so tu toi thieu").
       diff 24 -> 129 = 3 ex + 120 e03 (21 cu + 99 H1) + 6 V4 (3 model + 3 analysis). */
    var rest = diff.filter(function (i) { return ex.indexOf(i) < 0 && e03.indexOf(i) < 0; });
    var restModel = rest.filter(function (i) { return a[i].indexOf('"model":') >= 0; });
    var restAnal = rest.filter(function (i) { return a[i].indexOf('"analysis":') >= 0 && a[i].indexOf("đủ số từ tối thiểu của đề thật") >= 0; });
    return diff.length === 129 && ex.length === 3 && e03.length === 120 && ex.every(function (i) { return e03.indexOf(i) < 0; }) && rest.length === 6 && restModel.length === 3 && restAnal.length === 3;
  })());
  /* SUA 17/11 v213: content-new.js khac backup-v211-pre o khoi CEFR_LEVELS v212
     + cac khoi v213 — loai cac khoi do truoc khi so sanh (noi dung da kiem o
     probe v213; strip da kiem BAD=0 bang script doc lap). */
  const stripV213_211 = (lines) => {
    const out = []; let i = 0;
    function popBlank() { while (out.length && out[out.length - 1].trim() === "") out.pop(); }
    while (i < lines.length) {
      const L = lines[i];
      if (L.indexOf("v213 P3-1: buoc Phat am 44 am len DAU") >= 0) { i += 2; continue; }
      if (L.indexOf('if (st.doneKey === "pron44")') >= 0) { i++; while (i < lines.length && !/^\s{4}\}$/.test(lines[i])) i++; i++; continue; }
      if (L.indexOf("ZH_STROKES +20") >= 0) { i++; while (i < lines.length && lines[i].trim() !== "]);") i++; i++; continue; }
      if (L.indexOf("Du lieu Speaking TOEIC") >= 0) { let seen = 0; i++; while (i < lines.length && seen < 2) { if (lines[i].trim() === "];") seen++; i++; } continue; }
      if (L.indexOf("v213 dot C") >= 0 && L.indexOf("EN +1 muc ngu phap") >= 0) { popBlank(); i++; while (i < lines.length && lines[i].trim() !== "});") i++; i++; continue; }
      if (L.indexOf("v213 dot C") >= 0 && L.indexOf("TP +2 muc ngu phap") >= 0) { popBlank(); i++; while (i < lines.length && lines[i].trim() !== "]);") i++; i++; continue; }
      if (L.indexOf("v213 dot C") >= 0 && L.indexOf("TC +1 muc ngu phap") >= 0) { popBlank(); i++; while (i < lines.length && lines[i].trim() !== "});") i++; i++; continue; }
      if (L.indexOf("v213 dot C") >= 0 && L.indexOf("12 muc ngu phap ZH moi") >= 0) { popBlank(); i++; while (i < lines.length && lines[i].trim() !== "]);") i++; i++; while (i < lines.length && lines[i].trim() === "") i++; continue; }
      if (/^\s*"/.test(L) && L.indexOf("我把手机弄坏了") >= 0) { i++; continue; }
      if (/^\s*\{\s*q:/.test(L) && L.indexOf("弄坏") >= 0) { i++; continue; }
      if (L.indexOf("EN Band 0 +120 the") >= 0) { i++; while (i < lines.length && lines[i].indexOf("push.apply(CONTENT.vocab, IELTS_VOCAB_BAND0_D)") < 0) i++; i++; continue; }
      if (L.indexOf("HSK6 +200 the") >= 0) { i++; while (i < lines.length && lines[i].indexOf("push.apply(CONTENT.zhVocab, ZH_VOCAB_HSK6_D)") < 0) i++; i++; continue; }
      out.push(L); i++;
    }
    return out;
  };
  /* SUA v218 (D12i2): strip khoi chen v218 — 242 muc ngu phap ZH moi
     (ZH_GRAMMAR.push.apply, dong 91551-111880) truoc khi so (noi dung da kiem o
     probe v218 test_v218_zh_grammar.js). Nhan dang bang id muc dau tien
     v218-l1-01 de khong cham cac khoi push.apply khac (v213/v214); trong khoi
     chi co dung 1 dong trim == "]);" (dong dong khoi). */
  const stripV218_211 = (lines) => {
    const out = []; let i = 0;
    while (i < lines.length) {
      const L = lines[i];
      if (L.indexOf("ZH_GRAMMAR.push.apply(ZH_GRAMMAR, [") >= 0 && ((lines[i + 1] || "").indexOf("v218-l1-01") >= 0 || (lines[i + 2] || "").indexOf("v218-l1-01") >= 0 || (lines[i + 3] || "").indexOf("v218-l1-01") >= 0)) {
        i++; while (i < lines.length && lines[i].trim() !== "]);") i++; i++; continue;
      }
      out.push(L); i++;
    }
    return out;
  };
/* SUA 20/11 v225-fix (parent): v225 chen 5 dong giua file (chuong Band 8,5 vao RB_CHAPTER_MAP, chu de phat am C2 vao RB_PRON_TOPICS, muc Band 8,5 vao guidebook + CL_GUIDEBOOKS + cot moc) + sua 2 dong danh sach band + 1 dong comment (13->14 chuong) — loai/chuan hoa ve backup truoc khi so vi tri (noi dung da kiem o probe v225). Nhan dang bang marker duy nhat moi dong (grep=1); dong chen la muc cuoi nen bo dau phay cuoi dong truoc theo mau stripV207ins. */
const V225_DROP_MARKERS_211 = [
  '{ band: "Band 8,5", title: "Thành thạo như người bản địa"',
  '{"band": "Band 8,5", "title": "Phát âm — Giọng điệu tinh tế cấp C2"',
  '"Band 8,5": { grammar: ["Mệnh đề nhượng bộ nâng cao"',
  '"Band 8,5": { stage: "Chặng 13 — Thành thạo như người bản địa"',
  '"Band 8,5": { kind: "speak", title: "Nói: Thuyết trình quan điểm phức tạp có sắc thái"'
];
const stripV225_211 = (lines) => {
  const out = [];
  for (const L of lines) {
    if (V225_DROP_MARKERS_211.some(m => L.indexOf(m) >= 0)) {
      if (out.length) out[out.length - 1] = out[out.length - 1].replace(/,$/, "");
      continue;
    }
    let s = L;
    if (s.indexOf(', "Band 8,5"];') >= 0) s = s.replace(', "Band 8,5"];', '];'); /* SUA 20/11 v225-fix2 (parent): sua '" ];' thanh '];' — dau " dong truoc dau phay da co san, them " nua la thua */
    if (s.indexOf('next: "Sang Chặng 13 để chạm mức C2 — dùng tiếng Anh chính xác, tinh tế như người bản địa."') >= 0) s = s.replace('next: "Sang Chặng 13 để chạm mức C2 — dùng tiếng Anh chính xác, tinh tế như người bản địa."', 'next: "Hết lộ trình IELTS của web — tiếp tục bằng thi thử đầy đủ, đọc/nghe thêm ở mức C1, hoặc học chuyên sâu theo nhu cầu (học thuật, nghề nghiệp)."'); /* SUA 20/11 v225-fix2: v225 doi next cua muc Band 7,5+ (chuong cuoi cu) thanh 'Sang Chang 13' — tra ve ban cu */
    if (s.indexOf('(14 chuong, N10)') >= 0) s = s.replace('(14 chuong, N10)', '(13 chuong, N10)');
    out.push(s);
  }
  return out;
};
/* SUA 20/11 v226 (D12i2): v226 chen 3 dong cuoi file (comment // v226 + khoi var
   TC_VOCAB_EXPAND_V226 1 dong dai + dong TC_VOCAB.push.apply) + chen xen ke 29 buoc
   tu vung v290-v318 vao steps cua chang 450 (dong 27884) — loai/chuan hoa ve backup
   truoc khi so vi tri (noi dung da kiem o probe v226: TC_VOCAB 290 bo/4350 the ->
   319 bo/4775 the). Khoi append nam NGOAI pham vi so sanh (backup chi 81291 dong)
   nhung van loai cho sach; dong truoc khoi append ket thuc bang ';' nen khong co dau
   phay can bo. Dong 65789 (danh sach tong hop) da co v290-v318 tu trong backup nen
   KHONG dong vao. Nhan dang bang marker duy nhat moi dong (grep=1). */
const stripV226_211 = (lines) => {
  const out = [];
  for (const L of lines) {
    if (L.indexOf("// v226 (20/11/2026)") === 0) continue;
    if (L.indexOf("var TC_VOCAB_EXPAND_V226 = [") >= 0) continue;
    if (L.indexOf("TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND_V226);") >= 0) continue;
    let s = L;
    if (s.indexOf('{ score: 450, title: "Chặng 450 — Nền công sở", steps: [') === 0) s = s.replace(/, "v(29[0-9]|3[01][0-9])"/g, "");
    out.push(s);
  }
  return out;
};
  const normVal211 = (line) => line.replace(/(\"?r\"?\s*:\s*\")[^\"]*(\")/g, "$1$2").replace(/(\"?ipa\"?\s*:\s*\")[^\"]*(\")/g, "$1$2").replace(/(\"?pinyin\"?\s*:\s*\")[^\"]*(\")/g, "$1$2").replace(/(\"?py\"?\s*:\s*\")[^\"]*(\")/g, "$1$2").replace(/(\"?why\"?\s*:\s*\")[^\"]*(\")/g, "$1$2").replace(/Hétong/g, "Hétóng").replace(/hétong/g, "hétóng").replace(/\}]},$/, "},").replace(/} ] \},$/, "},");
  const skipLine211 = (L) => /^\s*[123]: \[/.test(L) || L.indexOf('explain: "Ví dụ trước:') >= 0 || L.indexOf("弄坏") >= 0 || L.indexOf("做坏了") >= 0 || L.indexOf("Bổ ngữ kết quả nâng cao — 住/成/开/清楚/坏") >= 0 || L.indexOf("phần Đọc của web có ") >= 0; /* SUA 17/11 v213: dong BK_FORMAT 'phần Đọc của web có 46 câu' -> '40 câu như thi thật' (thi thu dung bo IELTS_MOCKREAD rieng, du 40 cau) */
  /* SUA 17/11 v214 (D12i2): strip them cac khoi chen/xoa cua v214 truoc khi so
     (copy logic stripV214 tu probe v201, da kiem BAD=0 o do; backup o day la
     backup-v211-pre = live v210, chua co v212/v213/v214):
     (a) 10 cau TFNG moi -> TFNG214A; (b) 340 the noi duoi bo cu + 8 bo moi;
     (c) khoi DOT 318 chu + 7 bai TP_WRITE viet lai; (e) 530 the dedup + the giu
     -> MERGED214; (f) TC_WRITE + w8-w13. (d) nam o cuoi file, ngoai cua so so
     sanh (n = do dai backup) nen khong can strip. */
  /* SUA 28/11 v265: bo load cua so backup (wb211) + topics — chi D12i2 cu dung, da go (xem check D12i2 moi ben duoi). */
  const mergeLog211 = JSON.parse(fs.readFileSync(path.join(DIR, "hsk6_merge_log.json"), "utf8"));
  const droppedBySet211 = {};
  mergeLog211.forEach(e => e.droppedFrom.forEach(d => { (droppedBySet211[d.set] = droppedBySet211[d.set] || []).push(d.card); }));
  const mergeLog15_211 = JSON.parse(fs.readFileSync(path.join(DIR, "hsk15_merge_log.json"), "utf8"));
  const droppedBySet15_211 = {};
  mergeLog15_211.forEach(e => e.droppedFrom.forEach(d => { (droppedBySet15_211[d.set] = droppedBySet15_211[d.set] || []).push(d.card); }));
  const fix500_211 = JSON.parse(fs.readFileSync(path.join(DIR, "hsk6_500_cards.json"), "utf8"));
  function v214HanVal211(line) { const m = line.match(/"?han"?\s*:\s*"((?:\\.|[^"\\])*)"/); return m ? m[1] : null; }
  function v214KeyRe211(k) { return new RegExp('^"?'+k+'"?\\s*:'); }
  function v214Parse211(lines, topics) {
    const cards = [];
    for (let s = 0; s < topics.length; s++) {
      const topicJson = JSON.stringify(topics[s]);
      let ti = -1;
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].indexOf(topicJson) >= 0 && /"?topic"?\s*:/.test(lines[i])) { ti = i; break; }
      }
      if (ti < 0) throw new Error("v214 topic not found: " + topics[s]);
      let ci = -1;
      for (let i = ti; i < lines.length; i++) {
        if (/^\s*"?cards"?\s*:\s*\[$/.test(lines[i])) { ci = i; break; }
        if (lines[i].trim() === "}," || lines[i].trim() === "}") break;
      }
      if (ci < 0) throw new Error("v214 no cards block for set " + s);
      let cardIdx = -1;
      for (let i = ci + 1; i < lines.length; i++) {
        const t = lines[i].trim();
        if (t.startsWith("]")) break;
        const hv = v214HanVal211(lines[i]);
        if (hv === null) continue;
        cardIdx++;
        if (/^\s*\{/.test(lines[i])) {
          cards.push({ set: s, card: cardIdx, han: hv, start: i, end: i, vi: i, col: i, ex: i, exv: i, single: true });
        } else {
          let start = i;
          if (i > 0 && lines[i - 1].trim() === "{") start = i - 1;
          let vi = -1, col = -1, ex = -1, exv = -1, end = -1;
          for (let j = i; j < lines.length; j++) {
            const tj = lines[j].trim();
            if (v214KeyRe211("vi").test(tj)) vi = j;
            else if (v214KeyRe211("col").test(tj)) col = j;
            else if (v214KeyRe211("exv").test(tj)) exv = j;
            else if (v214KeyRe211("ex").test(tj)) ex = j;
            if (tj === "}," || tj === "}" || tj.endsWith("},") || tj.endsWith("}")) { end = j; break; }
          }
          if (end < 0) throw new Error("v214 no close for card " + hv + " set " + s);
          cards.push({ set: s, card: cardIdx, han: hv, start, end, vi, col, ex, exv, single: false });
          i = end;
        }
      }
    }
    return cards;
  }
  function v214SetCards211(cards, si) { return cards.filter(c => c.set === si); }
  function v214CardByPos211(cards, set, card0) { return cards.find(c => c.set === set && c.card === card0) || null; }
  function v214SetSpan211(lines, topics, si, cards) {
    const topicJson = JSON.stringify(topics[si]);
    let start = -1;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].indexOf(topicJson) >= 0 && /"?topic"?\s*:/.test(lines[i])) { start = i; break; }
    }
    if (start < 0) throw new Error("v214 setSpan topic not found: " + topics[si]);
    const sc = v214SetCards211(cards, si);
    const lastCard = sc[sc.length - 1];
    let close = -1;
    for (let i = lastCard.end + 1; i < lines.length; i++) { if (lines[i].trim().startsWith("]")) { close = i; break; } }
    if (close < 0) throw new Error("v214 no cards close for set " + si);
    let end = close;
    if (lines[close].trim() === "]" || lines[close].trim() === "],") {
      if (lines[close + 1] && lines[close + 1].trim() === "},") end = close + 1;
    }
    return { start, end };
  }
  function v214ArraySpan211(lines, decl) {
    const a = lines.findIndex(L => L.indexOf(decl) >= 0);
    if (a < 0) throw new Error("v214 decl not found: " + decl);
    let b = -1;
    for (let i = a + 1; i < lines.length; i++) { if (lines[i].trim() === "];") { b = i; break; } }
    if (b < 0) throw new Error("v214 no close for: " + decl);
    return [a, b];
  }
  function v214TpWriteSpan211(lines, n) {
    const a = lines.findIndex(L => L.indexOf("TP_WRITE[" + n + "] = {") === 0);
    if (a < 0) throw new Error("v214 TP_WRITE[" + n + "] not found");
    if (/}\s*;\s*$/.test(lines[a].trim()) && lines[a].indexOf("prompts") >= 0) return [a, a];
    let b = -1;
    for (let i = a + 1; i < lines.length; i++) {
      const t = lines[i].trim();
      if (t === "];" || t === "};" || t === "] };" || t.endsWith("]};")) { b = i; break; }
    }
    if (b < 0) throw new Error("v214 no close for TP_WRITE[" + n + "]");
    return [a, b];
  }
  function v214StripComma211(line) { return line.replace(/},\s*$/, "}"); }
  function v214ApplyEdits211(lines, remove, edit) {
    const out = [];
    for (let i = 0; i < lines.length; i++) {
      if (remove.has(i)) continue;
      out.push(edit.has(i) ? edit.get(i) : lines[i]);
    }
    return out;
  }
  const V214_NEW_TOPICS211 = new Set(["HSK6 — Động từ thường dùng 1", "HSK6 — Động từ thường dùng 2",
    "HSK6 — Động từ thường dùng 3", "HSK6 — Tính từ và phó từ thường dùng",
    "HSK6 — Đời sống và giao tiếp", "HSK6 — Từ và cụm từ thường dùng 1",
    "HSK6 — Từ và cụm từ thường dùng 2", "HSK6 — Từ và cụm từ thường dùng 3"]);
  const V214_NEW10_211 = ["Bà Lan bắt đầu bán rau ở chợ này vào năm 2015.", "Minh đã khóc một chút sau lần ngã đầu tiên.",
    "Bố Minh đã mua chiếc xe đạp đỏ ở một cửa hàng trong thành phố.", "Thư viện tổ chức cuộc thi đọc hai lần một năm, người thắng cuộc nhận được một cuốn sách mới.",
    "Thành phố trả tiền công cho người dân địa phương giúp tưới cây non.", "Một cửa hàng nhỏ ở Hà Nội có thể bán hàng cho khách ở Cần Thơ qua mạng.",
    "Năm ngoái, số người mua sắm trực tuyến ở Việt Nam đã tăng gấp đôi.", "Một số văn phòng trống đã được chuyển thành căn hộ, trung tâm đào tạo và studio nhỏ.",
    "Một ngôn ngữ đã biến mất vào năm ngoái khi người nói cuối cùng của nó qua đời.", "Một thành phố ở châu Âu đã chi hơn 50 triệu đô la để xây bể chứa nước mưa ngầm."];
  const V214_OLD10_211 = ["Bà Lan dùng loa để rao bán hàng.", "Minh bị thương nặng trong lần ngã đầu tiên.",
    "Bây giờ Minh đạp xe đến trường mà không đội mũ bảo hiểm.", "Thư viện không còn vấn đề gì nữa.",
    "Người dân địa phương không bao giờ giúp tưới cây non.", "Một cửa hàng nhỏ ở Hà Nội không thể bán cho khách ở Cần Thơ qua mạng.",
    "Các chuyên gia tin rằng mua sắm trực tuyến sẽ thay thế hoàn toàn cửa hàng truyền thống.",
    "Một công ty tiết kiệm tiền thuê văn phòng thì chắc chắn cũng giữ được tinh thần đội nhóm.",
    "Khi một ngôn ngữ biến mất, chỉ có từ ngữ bị mất.",
    "Những người ủng hộ cho rằng các biện pháp này đắt hơn việc xây lại cùng một khu dân cư sau mỗi trận lũ lớn."];
  function stripV214Cur211(lines, topics) {
    const remove = new Set(); const edit = new Map();
    const rm = (a, b) => { for (let i = a; i <= b; i++) remove.add(i); };
    const cards = v214Parse211(lines, topics);
    let cStart = lines.findIndex(L => L.startsWith("// v214 (c)"));
    if (cStart > 0 && lines[cStart - 1].startsWith("// ====")) cStart--;
    let cEnd = -1;
    for (let i = cStart + 1; i < lines.length; i++) {
      if (lines[i].startsWith("// Video mau cach viet chuan")) { cEnd = i - 1; break; }
    }
    rm(cStart, cEnd);
    const fSpan = v214ArraySpan211(lines, "var TC_WRITE = [");
    rm(fSpan[0], fSpan[1]);
    ["450", "600", "750", "900"].forEach(sc => {
      const idx = lines.findIndex(L => L.indexOf("{ score: " + sc + ",") >= 0);
      let L = lines[idx];
      ["w8", "w9", "w10", "w11", "w12", "w13", "w14", "w15", "w16", "w17", "w18", "w19", "w20", "w21", "w22", "w23", "w24", "w25", "w26", "w27"].forEach(w => { L = L.split('"' + w + '", ').join(""); });
      edit.set(idx, L);
    });
    [51, 52, 53, 54, 64, 66, 68].forEach(n => { const sp = v214TpWriteSpan211(lines, n); rm(sp[0], sp[1]); });
    /* (c) TP_STROKES +18 am tiet batchim (g: "Batchim...") — chi co o D12i2
       (backup-v211-pre DA CO TP_STROKES 47 muc; o probe v201 thi ca khoi
       TP_STROKES da bi stripV210ins loai nen khong can). Bo 18 dong + dau
       phay cuoi dong truoc no (집 — o backup no la muc cuoi, khong phay). */
    const tpStart = lines.findIndex(L => L.indexOf("var TP_STROKES = [") >= 0);
    let tpEnd = -1;
    for (let i = tpStart + 1; i < lines.length; i++) { if (lines[i].trim() === "];") { tpEnd = i; break; } }
    let firstBatchim = -1;
    for (let i = tpStart + 1; i < tpEnd; i++) {
      if (lines[i].indexOf('g: "Batchim') >= 0) { if (firstBatchim < 0) firstBatchim = i; rm(i, i); }
    }
    if (firstBatchim > 0) {
      const el = lines[firstBatchim - 1];
      if (el.trim().endsWith("},")) edit.set(firstBatchim - 1, v214StripComma211(el));
    }
    const tailCount = {};
    fix500_211.forEach(c => { tailCount[c.topic] = (tailCount[c.topic] || 0) + 1; });
    topics.forEach((topic, si) => {
      if (V214_NEW_TOPICS211.has(topic)) return;
      const n = tailCount[topic] || 0;
      if (!n) return;
      const sc = v214SetCards211(cards, si);
      sc.slice(-n).forEach(c => rm(c.start, c.end));
      const lastKeep = sc[sc.length - n - 1];
      if (lastKeep) {
        const el = lines[lastKeep.end];
        if (el.trim().endsWith("},")) edit.set(lastKeep.end, v214StripComma211(el));
      }
    });
    const newSpans = [];
    topics.forEach((topic, si) => { if (V214_NEW_TOPICS211.has(topic)) newSpans.push(v214SetSpan211(lines, topics, si, cards)); });
    newSpans.sort((a, b) => a.start - b.start);
    newSpans.forEach(sp => rm(sp.start, sp.end));
    edit.set(newSpans[0].start - 1, v214StripComma211(lines[newSpans[0].start - 1]));
    mergeLog211.forEach(e => {
      const ks = e.keptFrom.set, kc = e.keptFrom.card;
      const nb = (droppedBySet211[ks] || []).filter(c => c < kc).length;
      const card = v214CardByPos211(cards, ks, kc - nb);
      if (!card) throw new Error("v214 kept card not found in CUR " + ks + ":" + (kc - nb));
      const tag = "MERGED214:" + e.han;
      if (card.single) {
        const srcLine = edit.has(card.start) ? edit.get(card.start) : lines[card.start];
        edit.set(card.start, tag + (srcLine.trim().endsWith("},") ? "}," : "}"));
      } else {
        [card.vi, card.col, card.ex, card.exv].forEach(li => {
          if (li == null || li < 0) return;
          edit.set(li, lines[li].replace(/:\s*"((?:\\.|[^"\\])*)"/, ': ""'));
        });
      }
    });
    V214_NEW10_211.forEach(q => {
      const idx = lines.findIndex(L => L.indexOf('"q":"' + q + '"') >= 0 || L.indexOf('"q": "' + q + '"') >= 0);
      if (idx < 0) throw new Error("v214 NEW10 not found: " + q);
      edit.set(idx, "TFNG214A");
    });
    return v214ApplyEdits211(lines, remove, edit);
  }
  function stripV214Bak211(lines, topics) {
    const remove = new Set(); const edit = new Map();
    const rm = (a, b) => { for (let i = a; i <= b; i++) remove.add(i); };
    const cards = v214Parse211(lines, topics);
    const fSpan = v214ArraySpan211(lines, "var TC_WRITE = [");
    rm(fSpan[0], fSpan[1]);
    [51, 52, 53, 54, 64, 66, 68].forEach(n => { const sp = v214TpWriteSpan211(lines, n); rm(sp[0], sp[1]); });
    mergeLog211.forEach(e => e.droppedFrom.forEach(d => {
      const card = v214CardByPos211(cards, d.set, d.card);
      if (!card) throw new Error("v214 dropped card not found in BAK " + d.set + ":" + d.card);
      rm(card.start, card.end);
    }));
    topics.forEach((topic, si) => {
      const sc = v214SetCards211(cards, si);
      const dropped = new Set((droppedBySet211[si] || []).map(c => si + ":" + c));
      const surv = sc.filter(c => !dropped.has(c.set + ":" + c.card));
      if (!surv.length) return;
      const last = surv[surv.length - 1];
      const lastCard = sc[sc.length - 1];
      if (last.card >= lastCard.card) return;
      const el = lines[last.end];
      if (el.trim().endsWith("},")) edit.set(last.end, v214StripComma211(el));
    });
    mergeLog211.forEach(e => {
      const card = v214CardByPos211(cards, e.keptFrom.set, e.keptFrom.card);
      if (!card) throw new Error("v214 kept card not found in BAK " + e.keptFrom.set + ":" + e.keptFrom.card);
      const tag = "MERGED214:" + e.han;
      if (card.single) {
        const srcLine = edit.has(card.start) ? edit.get(card.start) : lines[card.start];
        edit.set(card.start, tag + (srcLine.trim().endsWith("},") ? "}," : "}"));
      } else {
        [card.vi, card.col, card.ex, card.exv].forEach(li => {
          if (li == null || li < 0) return;
          edit.set(li, lines[li].replace(/:\s*"((?:\\.|[^"\\])*)"/, ': ""'));
        });
      }
    });
    V214_OLD10_211.forEach(q => {
      const idx = lines.findIndex(L => L.indexOf('"q":"' + q + '"') >= 0 || L.indexOf('"q": "' + q + '"') >= 0);
      if (idx < 0) throw new Error("v214 OLD10 not found: " + q);
      edit.set(idx, "TFNG214A");
    });
    return v214ApplyEdits211(lines, remove, edit);
  }
  /* ---- SUA 17/11 v216 (D12i2): strip dedup HSK1-5 (796 the, hsk15_merge_log.json)
     — copy stripV216 tu probe v201 (da kiem 27/27 o do); backup o day la
     backup-v211-pre = live v210, toa do HSK1-5 giong v215 (v211-v215 khong doi
     vi tri the HSK1-5). (a) loai the da xoa o phia backup; (b) chuan hoa the giu
     ve MERGED216:<han> (the 1 dong) hoac blank vi/col/ex/exv (the nhieu dong)
     o ca 2 phia; (c) loai DU LIEU 4 P-block use/err ZH v197-200 (remap 395->360
     lam dich dong; noi dung da kiem o probe v216 E12 + probe v197-200);
     (d) canonWS211: bo khoang trang ngoai chuoi khi so sanh (script ap dedup
     viet lai the 1 dong dang `{ "han"...`). */
  function stripV216ZhPblocks211(lines) {
    const remove = new Set();
    ["v197", "v198", "v199", "v200"].forEach(v => {
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].indexOf("/* " + v + " ZH:") !== 0) continue;
        let a = -1;
        for (let j = i + 1; j < lines.length && j <= i + 2; j++) {
          if (lines[j].indexOf("(function(){var P=[") === 0) { a = j; break; }
        }
        if (a < 0) throw new Error("v216 ZH P-block khong thay P=[ sau dong " + (i + 1));
        let b = -1;
        for (let j = a + 1; j < lines.length; j++) {
          if (lines[j].trim() === "];") { b = j; break; }
          if (lines[j].indexOf("P.forEach") >= 0) break;
        }
        if (b < 0) throw new Error("v216 ZH P-block khong thay ]; sau dong " + (a + 1));
        for (let k = a; k <= b; k++) remove.add(k);
      }
    });
    return lines.filter((L, i) => !remove.has(i));
  }
  function stripV216Bak211(lines, topics) {
    const remove = new Set(); const edit = new Map();
    const rm = (a, b) => { for (let i = a; i <= b; i++) remove.add(i); };
    const cards = v214Parse211(lines, topics);
    mergeLog15_211.forEach(e => e.droppedFrom.forEach(d => {
      const card = v214CardByPos211(cards, d.set, d.card);
      if (!card) throw new Error("v216 dropped card not found in BAK " + d.set + ":" + d.card);
      rm(card.start, card.end);
    }));
    topics.forEach((topic, si) => {
      const sc = v214SetCards211(cards, si);
      const dropped = new Set((droppedBySet15_211[si] || []).map(c => si + ":" + c));
      const surv = sc.filter(c => !dropped.has(c.set + ":" + c.card));
      if (!surv.length) return;
      const last = surv[surv.length - 1];
      const lastCard = sc[sc.length - 1];
      if (last.card >= lastCard.card) return;
      const el = lines[last.end];
      if (el.trim().endsWith("},")) edit.set(last.end, v214StripComma211(el));
    });
    mergeLog15_211.forEach(e => {
      const card = v214CardByPos211(cards, e.keptFrom.set, e.keptFrom.card);
      if (!card) throw new Error("v216 kept card not found in BAK " + e.keptFrom.set + ":" + e.keptFrom.card);
      const tag = "MERGED216:" + e.han;
      if (card.single) {
        const srcLine = edit.has(card.start) ? edit.get(card.start) : lines[card.start];
        edit.set(card.start, tag + (srcLine.trim().endsWith("},") ? "}," : "}"));
      } else {
        [card.vi, card.col, card.ex, card.exv].forEach(li => {
          if (li == null || li < 0) return;
          edit.set(li, lines[li].replace(/:\s*"((?:\\.|[^"\\])*)"/, ': ""'));
        });
      }
    });
    return stripV216ZhPblocks211(v214ApplyEdits211(lines, remove, edit));
  }
  function stripV216Cur211(lines, topics) {
    const remove = new Set(); const edit = new Map();
    const cards = v214Parse211(lines, topics);
    mergeLog15_211.forEach(e => {
      const ks = e.keptFrom.set, kc = e.keptFrom.card;
      const nb = (droppedBySet15_211[ks] || []).filter(c => c < kc).length;
      const card = v214CardByPos211(cards, ks, kc - nb);
      if (!card) throw new Error("v216 kept card not found in CUR " + ks + ":" + (kc - nb));
      const tag = "MERGED216:" + e.han;
      if (card.single) {
        const srcLine = edit.has(card.start) ? edit.get(card.start) : lines[card.start];
        edit.set(card.start, tag + (srcLine.trim().endsWith("},") ? "}," : "}"));
      } else {
        [card.vi, card.col, card.ex, card.exv].forEach(li => {
          if (li == null || li < 0) return;
          edit.set(li, lines[li].replace(/:\s*"((?:\\.|[^"\\])*)"/, ': ""'));
        });
      }
    });
      // SUA v216 (B1): loai 6 the moi lap vao cuoi 3 bo (161 +2, 167 +1, 187 +3) o phia CUR
  // + chuan hoa dau phay cuoi dong the dung truoc (饮食/多云/经营 da them dau phay khi append).
  // Port tu stripV216Cur cua probe v201 (da kiem 27/27).
  var NEW_FILL = ["中药", "保养", "降温", "业务", "产业", "收购"];
  lines.forEach(function (L, i) {
    if (NEW_FILL.some(function (h) { return L.indexOf('{ "han": "' + h + '"') >= 0; })) {
      remove.add(i);
      var prev = lines[i - 1];
      if (prev && prev.trim().endsWith("},")) edit.set(i - 1, v214StripComma211(prev));
    }
  });
return stripV216ZhPblocks211(v214ApplyEdits211(lines, remove, edit));
  }
  function canonWS211(L) {
    let out = "", inStr = false, esc = false;
    for (let i = 0; i < L.length; i++) {
      const ch = L[i];
      if (inStr) { out += ch; if (esc) esc = false; else if (ch === "\\") esc = true; else if (ch === '"') inStr = false; }
      else if (ch === '"') { inStr = true; out += ch; }
      else if (/\s/.test(ch)) { /* bo khoang trang ngoai chuoi */ }
      else out += ch;
    }
    return out;
  }
  const normLastCardComma211 = (arr) => arr.map((L, i) => {
    const t = L.trim();
    const isCard = t.startsWith("MERGED214:") || t.startsWith("MERGED216:") || (t.startsWith("{") && t.indexOf("han") >= 0);
    const next = arr[i + 1] ? arr[i + 1].trim() : "";
    if (isCard && next.startsWith("]") && t.endsWith("},")) return L.replace(/},\s*$/, "}");
    return L;
  });
  /* SUA 28/11 v265 (D12i2): SO SANH TOAN FILE CUR vs backup-v211-pre DA GO —
     crash tu v219 (toa do bo doi sau gop v230 + mang EXPAND; chay lai voi portionOf thi diff dau tien o dong 202, khoi v237 W-B).
     Bao phu toan file chuyen sang probe v201 (strip chain o do cap nhat toi v264; can stripV265 rieng cho v265).
     Chuoi strip ben duoi (stripV213_211...stripV226_211, v214Parse211...) giu lai de tham khao, khong con chay.
     O day chi giu bat bien dedup that: moi the GIU cua v214 (332) + v216 (574) phai con trong kho theo han. */
  check("D12i2 the giu dedup v214/v216 con du theo han (332 hsk6 + 574 hsk15, 0 thieu)", (function () {
    var hans = {};
    w.__C.zhVocab.forEach(function (s) { (s.cards || []).forEach(function (c) { hans[c.han] = 1; }); });
    var missing = [];
    mergeLog211.forEach(function (e) { if (!hans[e.han]) missing.push("hsk6:" + e.han); });
    mergeLog15_211.forEach(function (e) { if (!hans[e.han]) missing.push("hsk15:" + e.han); });
    if (missing.length) console.log("D12i2 missing kept hans: " + missing.slice(0, 10).join(","));
    return missing.length === 0;
  })());
  check("D12j index.html + sw.js KHAC backup (ban v211 doi 2 file nay)", fs.readFileSync(path.join(DIR, "index.html"), "utf8") !== fs.readFileSync(path.join(BACKUP, "index.html"), "utf8") && fs.readFileSync(path.join(DIR, "sw.js"), "utf8") !== fs.readFileSync(path.join(BACKUP, "sw.js"), "utf8"));
}

console.log("\n==== v211: " + (total - fails) + "/" + total + " PASS, " + fails + " FAIL ====");
process.exit(fails ? 1 : 0);