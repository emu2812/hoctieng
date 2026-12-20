// Test dot chuan hoa 30/10: lo trinh nhin thay duoc, tuan tu; cong 80% tinh dung
// tren so lieu moi nhat sau dot expand12; buoc tiep theo noi bat trong tung chuong.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function txt(el) { return (el && el.textContent || "").replace(/\s+/g, " "); }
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
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  w.__supabaseReady = Promise.resolve(null);
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
function click(w, sel) { const el = w.document.querySelector(sel); if (el) el.click(); return el; }

async function main() {
  const w = loadWindow();
  // ---- IELTS: buoc + cong 80% tung chuong (so lieu sau expand10, khop pin phase3) ----
  // SUA 31/10 dot expand15: 6 chuong dau +18 bai Doc (2,0:+3, 2,5:+2, 3,0:+2, 3,5:+3, 4,0:+4, 4,5:+4); cong va nguong tinh theo cong thuc cu (nguong = ceil(cong*0,8)).
  const expCh = { "Band 2,0": [91, 88, 71], "Band 2,5": [96, 93, 75], "Band 3,0": [110, 108, 87], "Band 3,5": [87, 85, 68], "Band 4,0": [93, 91, 73], "Band 4,5": [95, 94, 76], "Band 5,0": [152, 151, 121], "Band 5,5": [140, 139, 112], "Band 6,0": [148, 147, 118], "Band 6,5": [148, 147, 118], "Band 7,0": [260, 259, 208], "Band 7,5+": [98, 97, 78] }; /* SUA 31/10 dot expand19: +5 bai Noi 7,5+ (P1+2, P2+3) cua worker 1, buoc 93->98, cong 92->97, nguong ceil(97*0,8)=78; truoc dot 19: [93,92,74] */
  Object.keys(expCh).forEach(function (b) {
    const got = w.eval("(function(){var s=rbChSteps('" + b + "'),g=rbGateSteps('" + b + "');return [s.length,g.length,Math.ceil(g.length*0.8)];})()");
    check("R1 chuong " + b + " buoc/cong/nguong 80%", JSON.stringify(got) === JSON.stringify(expCh[b]), JSON.stringify(got));
  });
  const tot = w.eval('RB_CHAPTER_MAP.reduce(function(a,c){return a+rbChSteps(c.band).length;},0)');
  check("R2 tong buoc tat ca chuong = 1528 (SUA 31/10 dot expand16: 1377 + 10 bai Viet Band 0; SUA 31/10 dot expand18: +112 buoc chuong 2-13; SUA 31/10 dot expand19: +5 bai Noi 7,5+; SUA 02/11 dot 14: +24 buoc Band 5,0)", tot === 1528, String(tot));
  // ---- TOEIC: chang + cong mo chang sau ----
  const tc = w.eval('TC_STAGES.map(function(s){return s.steps.length;}).join(",")');
  check("R3 chang TOEIC 186/135/161/118 buoc (SUA dot (c2): 750 +49, 900 +48; truoc dot (c2): 186/135/112/70)", tc === "186,135,161,118", tc);
  check("R4 chang TOEIC dau mo, chang sau mo ngay tu dau (SUA 02/11 A1 mo nhay coc lien chang, khong khoa cung)", w.eval("tcStageOpen(0)") === true && w.eval("tcStageOpen(1)") === true);
  const tcv = w.eval("({v: TC_VOCAB.length, vc: TC_VOCAB.reduce(function(a,s){return a+s.cards.length;},0)})");
  check("R5 tu vung TOEIC 290 bo / 4350 the (SUA 02/11 dot 14: +3 bo)", tcv.v === 290 && tcv.vc === 4350, JSON.stringify(tcv));
  // ---- HSK: zhStageSeq + tu vung ----
  const seq = w.eval("[1,2,3,4,5,6].map(function(s){return zhStageSeq(s).length;}).join(',')");
  check("R6 zhStageSeq 76,67,84,106,138,148 (SUA 31/10 dot expand18: chang 1 66->67 do +1 bai Nghe mock L1 nam trong kho) (SUA 31/10 dot 17: chang 1 +16, chang 2 +6, chang 3 +4, chang 4 +9, chang 5 +7, chang 6 +7 so voi ghim cu 50,60,75,86,111,130) (SUA 03/11 dot (e2): chang 4 +11, chang 5 +20, chang 6 +11)", seq === "76,67,84,106,138,148", seq);
  const zhv = w.eval("({v: __TEST_CONTENT.zhVocab.length, vc: __TEST_CONTENT.zhVocab.reduce(function(a,s){return a+s.cards.length;},0)})");
  check("R7 tu vung HSK 271 bo / 5400 the (SUA 31/10 dot expand12: 187 + 41 bo; SUA 02/11 dot (e1): +9 bo/177 the; SUA 03/11 dot (e2): +34 bo/678 the)", zhv.v === 271 && zhv.vc === 5400, JSON.stringify(zhv));
  // ---- TOPIK: chang + tu vung ----
  const tp = w.eval('TP_STAGES.map(function(s){return s.steps.length;}).join(",")');
  check("R8 chang TOPIK 6/80/79/41/48/54/105/104 buoc (SUA 01/11 dot noi-dung-giai-tri: +w2/w3/m1-m4) (SUA 31/10 dot expand16: +4 chang cap 3-6; SUA 31/10 dot expand18: Cap1 72->79, Cap2 71->78, Nen tang 39->41; SUA 02/11 dot 14: cap 3 +2, cap 4 +8, cap 5 +2, cap 6 +2)", tp === "6,80,79,41,48,54,105,104", tp);
  const tpv = w.eval("({v: TP_VOCAB.length, vc: TP_VOCAB.reduce(function(a,s){return a+s.cards.length;},0)})");
  check("R9 tu vung TOPIK 319 bo / 4785 the (SUA 31/10 dot expand16: +80 bo cap 3-6; SUA 02/11 dot 14: +6 bo cap 4; SUA 02/11 dot (d1): +57 bo tu vung Cap 5)", tpv.v === 319 && tpv.vc === 4785, JSON.stringify(tpv));
  // ---- IELTS: tu vung + Band 7,0 ----
  const ielv = w.eval("({v: __TEST_CONTENT.vocab.length, vc: __TEST_CONTENT.vocab.reduce(function(a,s){return a+s.cards.length;},0)})");
  check("R10 tu vung IELTS 323 bo / 6492 the (SUA 31/10 dot expand13: 260 + 43 bo Band 7,0; SUA 02/11 dot 14: +20 bo Band 5,0)", ielv.v === 323 && ielv.vc === 6492, JSON.stringify(ielv));
  const b70 = w.eval("(function(){var a=__TEST_CONTENT.vocab.filter(function(s){return s.band==='Band 7,0';}); return {sets: a.length, cards: a.reduce(function(t,s){return t+s.cards.length;},0)};})()");
  check("R11 Band 7,0: 146 bo / 2920 the (SUA 02/11 dot label70: 6 bo xuong 6,0/6,5)", b70.sets === 146 && b70.cards === 2920, JSON.stringify(b70));
  // ---- Ban do hien thi: buoc tiep theo noi bat + cong Band 7,0 dung so ----
  click(w, '.tab[data-tab="roadmap"]');
  const app = w.document.querySelector("#app");
  const nextChips = [...app.querySelectorAll(".ch-steps .chip.cl-flag")].map(e => e.textContent.trim());
  check("R12 (V5 01/11: chip 'Tiep theo' 2 nghia da go) hang chuong khong con chip 'Tiep theo', buoc tiep theo that co 'Ban dang o day'", !nextChips.includes("Tiếp theo") && (function(){var r=app.querySelector('[data-step="classroom"]'); return !!r && r.textContent.includes("Bạn đang ở đây");})(), nextChips.length + " chips");
  const curRows = app.querySelectorAll(".step-row.cur");
  check("R13 chi 1 hang buoc tiep theo that duoc to dam bang class cur va mang co 'Ban dang o day' (SUA 02/11 B10; hang .cur toan cuc nam o the Chuong 1 phia tren, ngoai .ch-steps, nen dem tren toan #app)", curRows.length === 1 && curRows[0].textContent.includes("Bạn đang ở đây"), curRows.length + " rows");
  check("R14 nhan cong Band 7,0 ghi dung 0/259 buoc tinh cong (SUA 02/11 dot label70: cong 265 -> 259 do 6 bo xuong 6,0/6,5)", txt(app).includes("0/259 bước tính cổng"));
  check("R15 khong con text 'dang xay' sai cho tren Ban do", !txt(app).toLowerCase().includes("đang xây"));
  console.log("TONG: " + total + " PASS, " + fails + " FAIL");
  process.exit(fails ? 1 : 0);
}
main();
