/* v217 (2): Soi HSKK — so luong + pinyin + dong ho + tong ket trung thuc.
   De that (ban doi chieu coordinator 18/11): 3 cap, thang 0-100, dau 60.
   So cap 27 cau ~17 phut (nhac lai 15 + nghe tra loi 10 + tra loi 2, toi
   thieu 5 cau/cau); Trung cap 14 cau ~21 phut (nhac lai 10 + mo ta tranh
   2 + tra loi 2); Cao cap 6 cau ~24 phut (tom tat doan van 3 + doc to 1 +
   tra loi 2) + 10 cau luyen them nhac lai (ghi ro "Luyen them").
   Thoi gian tung muc theo brief: So cap P3 chuan bi 10s/cau; Trung cap P3
   chuan bi 30s/cau; Cao cap P2 chuan bi 2 phut, P3 chuan bi 2 phut/cau +
   noi 3 phut/cau. Trung cap P2 KHONG chot so tung tranh (nguon venh nhau)
   — ghi "can doi chieu giao trinh".
   Kiem: H1 so luong + ten phan; H2 pinyin (thanh goc, khong thanh bien am);
   H3 pha tung muc + dong ho (fake timer); H4 Trung cap P2 khong dem gio
   + ghi can doi chieu; H5 tong ket trung thuc + ghi chu HSK 3.0;
   H6 khong chuoi cam (QT-09).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v217_speak_hskk.js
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
function loadWindow() {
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
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__C = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__evalErr = evalErr;
  return w;
}

const w = loadWindow();
check("nap khong loi (nhap v217 HSKK)", !w.__evalErr, w.__evalErr);
let timers = {}, nextId = 1, tickErrs = [];
w.setInterval = (fn) => { const id = nextId++; timers[id] = fn; return id; };
w.clearInterval = (id) => { delete timers[id]; };
function tickAll(n) { for (let k = 0; k < n; k++) { Object.values(timers).forEach(fn => { try { fn(); } catch (e) { tickErrs.push(e.message); } }); } }
function html() { return w.document.getElementById("app").innerHTML; }
function renderHskk(lv, i, extra) {
  w.eval(`(function(){ var l = Object.assign({type:'zhHskk', hskkLevel:'${lv}', i:${i}}, ${JSON.stringify(extra || {})}); curLesson = l; window.__l = l; renderZhHskk(document.getElementById('app'), l); })()`);
  return w.eval("window.__l");
}
const flat = (lv) => w.eval(`zhHskkFlat('${lv}')`);
const phases = (lv, idx) => w.eval(`zhHskkPhases('${lv}', zhHskkFlat('${lv}')[${idx}])`);

/* H1: so luong + ten phan. */
check("H1a So cap 27 muc: P1 nhac lai 15 + P2 nghe tra loi 10 + P3 tra loi 2", (() => {
  const f = flat("elem");
  return f.length === 27 && f.filter(e => e.part.indexOf("Phần 1") === 0).length === 15 &&
    f.filter(e => e.part.indexOf("Phần 2") === 0).length === 10 && f.filter(e => e.part.indexOf("Phần 3") === 0).length === 2;
})());
check("H1b Trung cap 14 muc: P1 nhac lai 10 + P2 mo ta 2 + P3 tra loi 2", (() => {
  const f = flat("inter");
  return f.length === 14 && f.filter(e => e.part.indexOf("Phần 1") === 0).length === 10 &&
    f.filter(e => e.part.indexOf("Phần 2") === 0).length === 2 && f.filter(e => e.part.indexOf("Phần 3") === 0).length === 2;
})());
check("H1c Cao cap 6 cau chinh thuc (3+1+2) + 10 luyen them ghi ro khong phai P1", (() => {
  const f = flat("adv");
  const off = f.filter(e => e.official), extra = f.filter(e => !e.official);
  return f.length === 16 && off.length === 6 && extra.length === 10 &&
    off.filter(e => e.part.indexOf("Phần 1") === 0).length === 3 &&
    off.filter(e => e.part.indexOf("Phần 2") === 0).length === 1 &&
    off.filter(e => e.part.indexOf("Phần 3") === 0).length === 2 &&
    f[6].part.indexOf("Bài luyện thêm") === 0;
})());
check("H1d tong thoi gian 3 cap: 17 / 21 / 24 phut", (() => {
  return w.eval("zhHskkPartTimes('elem').total") === "17 phút" && w.eval("zhHskkPartTimes('inter').total") === "21 phút" && w.eval("zhHskkPartTimes('adv').total") === "24 phút";
})());

/* H2: pinyin + nghia Viet (soi tung cau — mau dai dien co kiem chung + quy tac). */
check("H2a pinyin thanh goc: 'Wǒ xǐhuan chī mǐfàn' (khong viet thanh bien), 'Qǐng shuō shuo nǐ' (shuo nhe)", (() => {
  const s = w.eval("ZH_HSKK_SENTENCES"), r = w.eval("ZH_HSKK_ELEM_REPEAT18");
  return r[0].pinyin === "Wǒ xǐhuan chī mǐfàn." && w.eval("ZH_HSKK_ELEM_Q18")[0].pinyin === "Qǐng shuō shuo nǐ." && s[7].pinyin === "Qǐngwèn, nǐ jiào shénme míngzi?";
})());
check("H2b 'háizimen' viet lien 1 tu (sua loi tach 'háizi men'); khong con 'háizi men'", (() => {
  const src = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  return w.eval("ZH_HSKK_ADV_READ18")[0].pinyin.includes("háizimen") && !src.includes("háizi men");
})());
check("H2c nghia Viet dung: 'Tôi tên là Lý Minh' / 'Tôi là người Việt Nam' / 'Mùa xuân đến'", (() => {
  return w.eval("ZH_HSKK_ELEM_ANSWER18")[0].vi === "Tôi tên là Lý Minh." &&
    w.eval("ZH_HSKK_ELEM_ANSWER18")[2].vi === "Tôi là người Việt Nam." &&
    w.eval("ZH_HSKK_ADV_READ18")[0].vi.indexOf("Mùa xuân đến") === 0;
})());
check("H2d So cap P3 ghi ro toi thieu 5 cau/cau hoi", w.eval("ZH_HSKK_ELEM_Q18").every(q => (q.guide || "").includes("tối thiểu 5 câu")));
check("H2e moi muc HSKK deu co han + pinyin + vi (khong muc trong)", (() => {
  return ["elem", "inter", "adv"].every(lv => flat(lv).every(e => e.it.han && e.it.pinyin && e.it.vi));
})());

/* H3: pha + dong ho tung muc. */
check("H3a So cap P3: chuan bi 10s -> noi 90s", (() => {
  const ph = phases("elem", 25);
  return ph.length === 2 && ph[0].id === "prep" && ph[0].secs === 10 && ph[1].id === "speak" && ph[1].secs === 90;
})(), JSON.stringify(phases("elem", 25)));
check("H3b Trung cap P3: chuan bi 30s -> noi 120s", (() => {
  const ph = phases("inter", 12);
  return ph.length === 2 && ph[0].secs === 30 && ph[1].secs === 120;
})(), JSON.stringify(phases("inter", 12)));
check("H3c Cao cap P2: chuan bi 120s; P3: chuan bi 120s -> noi 180s", (() => {
  const p2 = phases("adv", 3), p3 = phases("adv", 4);
  return p2.length === 2 && p2[0].secs === 120 && p3.length === 2 && p3[0].secs === 120 && p3[1].secs === 180;
})(), JSON.stringify(phases("adv", 3)) + " / " + JSON.stringify(phases("adv", 4)));
check("H3d So cap P1: nghe (thu cong) -> noi 10s; luyen them Cao cap cung 10s", (() => {
  const p1 = phases("elem", 0), ex = phases("adv", 10);
  return p1[0].secs === null && p1[1].secs === 10 && ex[0].secs === null && ex[1].secs === 10;
})());
check("H3e chay that: So cap P1 muc 0 — bam 'Bắt đầu nói' -> dem 10s -> mo nut Tiep theo", (() => {
  renderHskk("elem", 0);
  if (w.eval("window.__l").speakPhase !== 0) return false;
  w.document.getElementById("speakPhaseNext").click();
  if (w.eval("window.__l").speakPhase !== 1) return false;
  tickAll(10);
  const l = w.eval("window.__l");
  return l.speakDone === true && !w.document.getElementById("zhHskkNext").disabled;
})(), "tickErrs=" + tickErrs.join(";"));
check("H3f chay that: So cap P3 muc 25 — prep 10s tu chuyen pha Noi 90s -> het 90s mo nut", (() => {
  renderHskk("elem", 25);
  tickAll(10);
  if (w.eval("window.__l").speakPhase !== 1) return false;
  tickAll(90);
  return w.eval("window.__l").speakDone === true;
})(), "tickErrs=" + tickErrs.join(";"));
check("H3g chay that: Cao cap P3 muc 4 — prep 120s -> noi 180s -> mo nut", (() => {
  renderHskk("adv", 4);
  tickAll(120);
  if (w.eval("window.__l").speakPhase !== 1) return false;
  tickAll(180);
  return w.eval("window.__l").speakDone === true;
})(), "tickErrs=" + tickErrs.join(";"));

/* H4: Trung cap P2 khong chot so tung tranh. */
check("H4a Trung cap P2: ca 2 pha deu khong dem gio (secs null)", (() => {
  const ph = phases("inter", 10);
  return ph.length === 2 && ph[0].secs === null && ph[1].secs === null;
})(), JSON.stringify(phases("inter", 10)));
check("H4b Trung cap P2: man hinh ghi 'cần đối chiếu giáo trình' cho thoi gian tung tranh", (() => {
  renderHskk("inter", 10);
  return html().includes("cần đối chiếu giáo trình") && html().includes("4 phút (2 tranh)");
})());
check("H4c Trung cap P2: bam tay 2 pha van mo duoc nut (khong ket dem gio)", (() => {
  renderHskk("inter", 10);
  w.document.getElementById("speakPhaseNext").click();
  w.document.getElementById("speakPhaseNext").click();
  return w.eval("window.__l").speakDone === true && !w.document.getElementById("zhHskkNext").disabled;
})());
check("H4d Trung cap P2 giu dang chuyen the: tinh huong mo ta bang chu thay tranh", (() => {
  renderHskk("inter", 10);
  return html().includes("Dạng chuyển thể: đề thật dùng tranh");
})());

/* H5: tong ket trung thuc + HSK 3.0. (v250: HSKK co cham diem uoc luong — SR +
   rubric tu cham. Mic chi dem muc doc lai nguyen van: So cap 15/15; mo 12
   muc (P2 10 + P3 2); tong = trung binh 3 phan. Khong con dong "Web KHONG
   tinh ra diem thang thi that" o man ket thuc HSKK — thay bang bang diem
   uoc luong co ghi ro "May uoc luong, chi de tham khao".) */
check("H5a tong ket So cap: mic 15/15, mo 12 muc, diem uoc luong 33/100 (P1 100, P2/P3 chua tu cham = 0), thang 0-100 dau 60 (SUA 06/12 v285: verdict 'Chua dat' -> 'Duoi moc tham khao 60/100 (moc noi bo, khong phai nguong do HSKK chinh thuc)', khong gan verdict Dat/Chua dat len diem uoc luong)", (() => {
  const t1 = {};
  for (let k = 0; k < 15; k++) t1[k] = { tried: true, ok: true, heard: "x", err: "" };
  renderHskk("elem", 27, { hskkT1: t1 });
  const h = html();
  return h.includes("máy nghe ra đúng") && h.includes("15/15") && h.includes("(100%)") &&
    h.includes("Tự chấm các câu trả lời mở (12 câu)") && h.includes("không chấm được câu trả lời mở") &&
    h.includes("Thang điểm chính thức của HSKK là 0–100, đậu từ 60 điểm") &&
    h.includes("Điểm ước lượng HSKK: 33/100") && h.includes("Dưới mốc tham khảo 60/100 (mốc nội bộ, không phải ngưỡng đỗ HSKK chính thức)") && !h.includes("Chưa đạt") &&
    h.includes("Máy ước lượng, chỉ để tham khảo") &&
    !h.includes("Web KHÔNG tính ra điểm thang thi thật") &&
    !/\d+\s*\/\s*100\s*điểm thi thật/i.test(h);
})());
check("H5a2 tu cham doi diem uoc luong: tick du 3 o cho 1 cau mo P3 -> tong len 50/100", (() => {
  const t1 = {};
  for (let k = 0; k < 15; k++) t1[k] = { tried: true, ok: true, heard: "x", err: "" };
  const self = { 25: { idea: true, time: true, clear: true } };
  renderHskk("elem", 27, { hskkT1: t1, hskkSelf: self });
  const h = html();
  return h.includes("Điểm ước lượng HSKK: 50/100") && h.includes("Phần 3 · Trả lời câu hỏi") && h.includes("3/6 ô (50%)");
})());
check("H5a3 nut Luu moc: bam luu -> state.zhHskkScores co 1 moc 33/100", (() => {
  const t1 = {};
  for (let k = 0; k < 15; k++) t1[k] = { tried: true, ok: true, heard: "x", err: "" };
  renderHskk("elem", 27, { hskkT1: t1 });
  w.document.getElementById("hskkSaveScore").click();
  const sc = w.eval("state.zhHskkScores");
  return sc && sc.length === 1 && sc[0].level === "elem" && sc[0].score === 33 && sc[0].pass === false &&
    w.document.getElementById("hskkSaveScore").disabled === true;
})());
check("H5b tong ket ghi chu HSK 3.0 than trong (co the gop, cap nhat sau khi doi chieu de cuong thi chinh thuc) (SUA 06/12 v285: bo cau 'noi gop vao bai chinh tu HSK 3 tro len' khong xac minh duoc)", (() => {
  renderHskk("elem", 27, { hskkT1: {} });
  return html().includes("HSK 3.0") && html().includes("có thể gộp") && html().includes("sẽ cập nhật sau khi đối chiếu đề cương thi chính thức") && !html().includes("từ cấp HSK 3 trở lên");
})());
check("H5c muc mo (cau hoi) khong co nut mic", (() => {
  renderHskk("elem", 25);
  return !w.document.getElementById("zhHskkRec") && html().includes("máy không chấm được");
})());

/* H6: khong chuoi cam. */
check("H6 khong co chuoi cam trong index.html + content-new.js", !/Wav2Vec2/i.test(fs.readFileSync(path.join(DIR, "index.html"), "utf8")) && !/Wav2Vec2/i.test(fs.readFileSync(path.join(DIR, "content-new.js"), "utf8")));
check("H7 khong loi trong fake timer", tickErrs.length === 0, tickErrs.join(";"));

console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
