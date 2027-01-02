/* v144: S7 — HSKK CAO CAP: MUC 1-6 DANH DAU "CAU CHINH THUC", MUC 7-16 DANH DAU "LUYEN THEM".
   - Goc van de: nut ghi "Cao cap (6 cau chinh thuc, du 3 phan + luyen them)" nhung trong bai chi dem
     "Muc 1/16", khong phan biet cau nao la chinh thuc.
   - Sua (chi index.html, renderZhHskk + zhHskkItems + zhHskkFlat): muc extra cua adv mang
     official:false; flat truyen co official: sec.official !== false; dong dem muc o adv them
     " · Câu chính thức" (muc 1-6) hay " · Luyện thêm" (muc 7-16). So/Trung toan bo la cau
     chinh thuc nen KHONG danh dau them (khong co loi nay o 2 cap do).
   - So lieu da doi chieu bang code (khong doan) + doi chieu voi de cuong HSKK chinh thuc
     (Hanban/PKU + de mau Hanban: Cao cap 3 phan tong 6 cau = P1 nghe doan van tom tat 3 +
     P2 doc to 1 + P3 tra loi cau hoi 2; So cap 27 = 15+10+2; Trung cap 14 = 10+2+2):
     Cao: ZH_HSKK_ADV_PASSAGE18 3 + ADV_READ18 1 + ADV_Q18 2 = 6 chinh thuc, + ZH_HSKK_ADV 10
     luyen them = 16 muc; thu tu that trong code: chinh thuc nam dau (muc 1-6).
     So: ZH_HSKK_SENTENCES 10 + ELEM_REPEAT18 5 + ELEM_ANSWER18 10 + ELEM_Q18 2 = 27.
     Trung: ZH_HSKK_INTER 10 + INTER_DESCRIBE18 2 + INTER_Q18 2 = 14.
   - Nut vao bai giu nguyen chu (so lieu da xac minh dung, khong can "can doi chieu giao trinh").
   - Duong nguoi dung that: khach -> track ZH -> tab Luyen tap -> nut HSKK Cao cap -> bam Nghe
     roi "Muc tiep theo" di het 16 muc, doc nhan tung muc; lam tuong tu So/Trung (khong co nhan).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v144_hskk_official_labels.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeSR { start() { const self = this; setTimeout(() => { if (self.onresult) self.onresult({ results: [[{ transcript: "" }]] }); }, 10); } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71);
  w.__supabaseReady = Promise.resolve(null);
  w.__CONTENT = w.eval("typeof CONTENT !== 'undefined' ? CONTENT : null");
  return w;
}
async function landTrack(w, landId) {
  /* PIN-B3 v304 S1: #land* da bo, onboarding 1 man chan tab — dat state truc tiep
     (track theo landId) roi render. */
  const tr = landId.replace("#land", "").toLowerCase();
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; state.track='" + tr + "'; render();"); } catch (e) { console.log("LAND_ERR", e.message); }
  await wait(50);
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
// Di het cac muc cua 1 bai HSKK: bam Nghe roi bam #speakPhaseNext qua het cac pha Noi de mo khoa nut Tiep, roi bam Tiep; tra ve mang nhan dem muc + ten phan.
async function walkHskk(w) {
  const labels = [];
  for (let guard = 0; guard < 40; guard++) {
    const t = appTxt(w);
    const m = t.match(/Mục (\d+)\/(\d+)( · (Câu chính thức|Luyện thêm))?/);
    if (!m) break;
    const partEl = [...w.document.querySelectorAll("#app p.mut")].find(p => /Mục \d+\/\d+/.test(p.textContent));
    const partTxt = partEl ? partEl.textContent.replace(/\s+/g, " ") : "";
    labels.push({ i: +m[1], n: +m[2], tag: m[4] || "", part: partTxt });
    if (+m[1] >= +m[2]) break;
    click(w, "#zhHskkListen"); await wait(30);
    for (let p = 0; p < 5; p++) { const nx2 = w.document.querySelector("#zhHskkNext"); if (nx2 && !nx2.disabled) break; const ph = w.document.querySelector("#speakPhaseNext"); if (!ph) break; ph.click(); await wait(30); }
    const nx = w.document.querySelector("#zhHskkNext");
    if (!nx || nx.disabled) throw new Error("nut Tiep van khoa o muc " + m[1]);
    nx.click(); await wait(30);
  }
  return labels;
}

// Sau muc cuoi: bam Nghe roi bam #speakPhaseNext qua het cac pha Noi de mo khoa nut Tiep, roi bam Tiep de sang man ket thuc.
async function finishHskk(w) {
  click(w, "#zhHskkListen"); await wait(30);
  for (let p = 0; p < 5; p++) { const nx2 = w.document.querySelector("#zhHskkNext"); if (nx2 && !nx2.disabled) break; const ph = w.document.querySelector("#speakPhaseNext"); if (!ph) break; ph.click(); await wait(30); }
  const nx = w.document.querySelector("#zhHskkNext");
  if (nx && !nx.disabled) { nx.click(); await wait(50); }
}

(async function () {
  const idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");

  // ---------- A. Tinh: sua dung cho, so lieu doi chieu duoc ----------
  check("A1-muc luyen them cua adv mang official:false", idxSrc.indexOf('official: false, items: ZH_HSKK_ADV') >= 0);
  check("A2-zhHskkFlat truyen co official", idxSrc.indexOf("official: sec.official !== false") >= 0);
  check("A3-dong dem muc them nhan chi o adv", idxSrc.indexOf("(lv === \"adv\" ? (entry.official ? ' · Câu chính thức' : ' · Luyện thêm') : '')") >= 0);
  /* PIN-B3 v304 S1: nhan nut HSKK rut gon — so lieu chuyen vao details "Xem cau truc" (noi dung giu nguyen, chi doi cho). */
  check("A4-nut 3 cap giu nguyen so lieu (S1 rut nhan)", idxSrc.indexOf("HSKK Sơ cấp (27 câu)") >= 0 && idxSrc.indexOf("HSKK Trung cấp (14 câu)") >= 0 && idxSrc.indexOf("HSKK Cao cấp (6 câu chính thức + luyện thêm)") >= 0);
  check("A4b-details 'Xem cau truc' van du so lieu 3 cap (27/14/6+10)", idxSrc.indexOf("<b>Sơ cấp:</b> 27 câu") >= 0 && idxSrc.indexOf("<b>Trung cấp:</b> 14 câu") >= 0 && idxSrc.indexOf("<b>Cao cấp:</b> 6 câu chính thức") >= 0 && idxSrc.indexOf("10 câu luyện thêm") >= 0);
  check("A5-khong con dong dem muc cu khong nhan o adv (chi 1 cho dem)", (idxSrc.match(/Mục ' \+ \(i \+ 1\) \+ '\/' \+ flat\.length/g) || []).length === 1);
  check("A6-cache v144 trong sw.js, het v143; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf("ielts-cache-v359") >= 0 && swSrc.indexOf("ielts-cache-v304") < 0 && idxSrc.indexOf("ielts-cache-v304") < 0);

  // ---------- B. Duong nguoi dung that ----------
  const w = loadWindow();
  await landTrack(w, "#landZh");
  // So lieu kho: dem truc tiep tu mang runtime (khong tin comment).
  const cnt = w.eval("({advP: ZH_HSKK_ADV_PASSAGE18.length, advR: ZH_HSKK_ADV_READ18.length, advQ: ZH_HSKK_ADV_Q18.length, advX: ZH_HSKK_ADV.length, elS: ZH_HSKK_SENTENCES.length, elR: ZH_HSKK_ELEM_REPEAT18.length, elA: ZH_HSKK_ELEM_ANSWER18.length, elQ: ZH_HSKK_ELEM_Q18.length, inI: ZH_HSKK_INTER.length, inD: ZH_HSKK_INTER_DESCRIBE18.length, inQ: ZH_HSKK_INTER_Q18.length})");
  check("B0a-Cao: 3 doan van + 1 doc to + 2 hoi = 6 chinh thuc, + 10 luyen them", cnt.advP === 3 && cnt.advR === 1 && cnt.advQ === 2 && cnt.advX === 10, JSON.stringify(cnt));
  check("B0b-So: 10 + 5 + 10 + 2 = 27, toan chinh thuc", cnt.elS === 10 && cnt.elR === 5 && cnt.elA === 10 && cnt.elQ === 2, JSON.stringify(cnt));
  check("B0c-Trung: 10 + 2 + 2 = 14, toan chinh thuc", cnt.inI === 10 && cnt.inD === 2 && cnt.inQ === 2, JSON.stringify(cnt));
  check("B0d-flat adv 16 muc, 6 official dau + 10 extra sau", (() => { const f = w.eval("zhHskkFlat('adv')"); return f.length === 16 && f.slice(0, 6).every(e => e.official) && f.slice(6).every(e => !e.official); })());
  check("B0e-flat So 27 muc deu official, Trung 14 muc deu official", (() => { const e = w.eval("zhHskkFlat('elem')"), i = w.eval("zhHskkFlat('inter')"); return e.length === 27 && e.every(x => x.official) && i.length === 14 && i.every(x => x.official); })());

  /* SUA 14/12 v300 vong 2 (funcsep F4): khoi HSKK bo khoi Luyen tap ZH — nay chi o The gioi cap do (#zhHskkCard, 3 nut cap); do that /tmp/probe_pins2b.js + /tmp/probe_pins2g.js. */
  const tab = w.document.querySelector('[data-tab="roadmap"]');
  check("B1-co tab The gioi cap do ZH", !!tab);
  tab.click(); await wait(80);
  check("B2-the HSKK co du 3 nut So/Trung/Cao", !!w.document.querySelector("#zhHskkBtn") && !!w.document.querySelector("#zhHskkBtnInter") && !!w.document.querySelector("#zhHskkBtnAdv"));

  // Cao cap: di het 16 muc.
  click(w, "#zhHskkBtnAdv"); await wait(80);
  const adv = await walkHskk(w);
  check("B3-Cao: di het 16 muc", adv.length === 16, "got " + adv.length);
  check("B4-Cao: muc 1-6 ghi 'Câu chính thức'", adv.slice(0, 6).every(x => x.tag === "Câu chính thức"), JSON.stringify(adv.slice(0, 6)));
  check("B5-Cao: muc 7-16 ghi 'Luyện thêm'", adv.slice(6).every(x => x.tag === "Luyện thêm"), JSON.stringify(adv.slice(6)));
  check("B6-Cao: muc 1-3 thuoc Phan 1, muc 4 Phan 2, muc 5-6 Phan 3, muc 7-16 la Bai luyen them", adv.slice(0, 3).every(x => x.part.indexOf("Phần 1") === 0) && adv[3].part.indexOf("Phần 2") === 0 && adv.slice(4, 6).every(x => x.part.indexOf("Phần 3") === 0) && adv.slice(6).every(x => x.part.indexOf("Bài luyện thêm") === 0), JSON.stringify(adv.map(x => x.part)));
  await finishHskk(w);
  check("B7-Cao: man ket thuc hien sau muc 16", appTxt(w).indexOf("Xong bài luyện HSKK Cao cấp") >= 0, appTxt(w).slice(0, 200));

  // So cap: di het 27 muc, khong co nhan chinh thuc/luyen them (toan bo deu chinh thuc).
  tab.click(); await wait(80);
  click(w, "#zhHskkBtn"); await wait(80);
  const el = await walkHskk(w);
  check("B8-So: di het 27 muc", el.length === 27, "got " + el.length);
  check("B9-So: khong muc nao mang nhan (toan bo chinh thuc, khong co loi S7)", el.every(x => x.tag === ""), JSON.stringify(el.filter(x => x.tag)));
  await finishHskk(w);
  check("B10-So: man ket thuc hien sau muc 27", appTxt(w).indexOf("Xong bài luyện HSKK Sơ cấp") >= 0);

  // Trung cap: di het 14 muc, khong co nhan.
  tab.click(); await wait(80);
  click(w, "#zhHskkBtnInter"); await wait(80);
  const it = await walkHskk(w);
  check("B11-Trung: di het 14 muc", it.length === 14, "got " + it.length);
  check("B12-Trung: khong muc nao mang nhan (toan bo chinh thuc, khong co loi S7)", it.every(x => x.tag === ""), JSON.stringify(it.filter(x => x.tag)));
  await finishHskk(w);
  check("B13-Trung: man ket thuc hien sau muc 14", appTxt(w).indexOf("Xong bài luyện HSKK Trung cấp") >= 0);

  console.log("\nTONG V144 HSKK OFFICIAL LABELS: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})();