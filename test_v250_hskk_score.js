/* v250: HSKK CHAM DIEM UOC LUONG (SR + rubric tu cham).
   Kiem: A phan loai mic/mo theo kind; B toan diem uoc luong (trung binh 3 phan
   chinh thuc, dau tu 60, muc luyen them khong tinh); C man ket thuc that
   (checklist tu cham + doi diem truc tiep + luu moc); D muc tra loi tu do
   khong con nut mic (het "chua khop" sai); E the HSKK + chuoi trung thuc +
   khong chuoi cam; F cache v250.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v250_hskk_score.js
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
check("nap khong loi", !w.__evalErr, w.__evalErr);
function html() { return w.document.getElementById("app").innerHTML; }
function renderHskk(lv, i, extra) {
  w.eval(`(function(){ var l = Object.assign({type:'zhHskk', hskkLevel:'${lv}', i:${i}}, ${JSON.stringify(extra || {})}); curLesson = l; window.__l = l; renderZhHskk(document.getElementById('app'), l); })()`);
  return w.eval("window.__l");
}
const flat = (lv) => w.eval(`zhHskkFlat('${lv}')`);
const est = (lv, l) => w.eval(`hskkEstimateScore('${lv}', zhHskkFlat('${lv}'), ${JSON.stringify(l || {})})`);

/* A: phan loai mic/mo. */
check("A1 So cap: mic 15 (nhac lai) / mo 12 (P2 10 + P3 2)", (() => {
  const f = flat("elem");
  const mic = f.filter(e => w.eval(`hskkScoreKind(zhHskkFlat('elem')[${f.indexOf(e)}])`) === "mic").length;
  return mic === 15 && f.length - mic === 12;
})());
check("A2 Trung cap: mic 10 / mo 4 (mo ta 2 + hoi 2)", (() => {
  const f = flat("inter");
  let mic = 0; f.forEach((e, i) => { if (w.eval(`hskkScoreKind(zhHskkFlat('inter')[${i}])`) === "mic") mic++; });
  return mic === 10 && f.length - mic === 4;
})());
check("A3 Cao cap chinh thuc: mic 1 (doc to) / mo 5 (tom tat 3 + hoi 2); luyen them mic 10", (() => {
  const f = flat("adv");
  let micOff = 0, openOff = 0, micExtra = 0;
  f.forEach((e, i) => {
    const k = w.eval(`hskkScoreKind(zhHskkFlat('adv')[${i}])`);
    if (e.official) { if (k === "mic") micOff++; else openOff++; }
    else if (k === "mic") micExtra++;
  });
  return micOff === 1 && openOff === 5 && micExtra === 10;
})());
check("A4 zhHskkMicRef: P2 tra loi + P1 Cao cap tom tat khong co mic (het dem sai)", (() => {
  const fE = flat("elem"), fA = flat("adv");
  return w.eval("zhHskkMicRef(zhHskkFlat('elem')[15])") === "" &&
    w.eval("zhHskkMicRef(zhHskkFlat('adv')[0])") === "" &&
    w.eval("zhHskkMicRef(zhHskkFlat('elem')[0])") !== "" &&
    w.eval("zhHskkMicRef(zhHskkFlat('adv')[3])") !== "";
})());

/* B: toan diem uoc luong. */
check("B1 So cap: mic 15/15 + chua tu cham -> tong 33 (100+0+0)/3, chua dat", (() => {
  const t1 = {}; for (let k = 0; k < 15; k++) t1[k] = { tried: true, ok: true };
  const r = est("elem", { hskkT1: t1 });
  return r.total === 33 && r.pass === false && r.parts[1].score === 100 && r.parts[2].score === 0 && r.parts[3].score === 0;
})(), JSON.stringify(est("elem", { hskkT1: (() => { const t = {}; for (let k = 0; k < 15; k++) t[k] = { tried: true, ok: true }; return t; })() })));
check("B2 So cap: mic 15/15 + tu cham du het -> tong 100, dat", (() => {
  const t1 = {}; for (let k = 0; k < 15; k++) t1[k] = { tried: true, ok: true };
  const self = {}; for (let k = 15; k < 27; k++) self[k] = { idea: true, time: true, clear: true };
  const r = est("elem", { hskkT1: t1, hskkSelf: self });
  return r.total === 100 && r.pass === true;
})());
check("B3 Trung cap: P1 5/10 mic + P2 tu cham du + P3 0 -> (50+100+0)/3 = 50", (() => {
  const t1 = {}; for (let k = 0; k < 5; k++) t1[k] = { tried: true, ok: true };
  const self = { 10: { idea: true, time: true, clear: true }, 11: { idea: true, time: true, clear: true } };
  const r = est("inter", { hskkT1: t1, hskkSelf: self });
  return r.total === 50 && r.parts[1].score === 50 && r.parts[2].score === 100 && r.parts[3].score === 0;
})());
check("B4 Cao cap: P1 tu cham du + P2 doc to dung + P3 0 -> (100+100+0)/3 = 67, dat; luyen them khong tinh", (() => {
  const t1 = { 3: { tried: true, ok: true } };
  const self = {}; [0, 1, 2].forEach(k => { self[k] = { idea: true, time: true, clear: true }; });
  const r = est("adv", { hskkT1: t1, hskkSelf: self });
  return r.total === 67 && r.pass === true && r.extra.mic === 10 && r.extra.micOk === 0;
})());
check("B5 muc chua thu mic tinh 0: So cap mic 0/15 + tu cham du het -> tong 67", (() => {
  const self = {}; for (let k = 15; k < 27; k++) self[k] = { idea: true, time: true, clear: true };
  const r = est("elem", { hskkT1: {}, hskkSelf: self });
  return r.total === 67 && r.parts[1].score === 0;
})());

/* C: man ket thuc that. */
check("C1 man ket thuc So cap: checklist 12 cau mo, 36 o tick, co hop diem uoc luong + nut luu", (() => {
  const t1 = {}; for (let k = 0; k < 15; k++) t1[k] = { tried: true, ok: true };
  renderHskk("elem", 27, { hskkT1: t1 });
  const h = html();
  return h.includes("Bảng điểm ước lượng HSKK — Sơ cấp") && h.includes("Tự chấm các câu trả lời mở (12 câu)") &&
    w.document.querySelectorAll("[data-hskk-self]").length === 36 && !!w.document.getElementById("hskkSaveScore") &&
    h.includes("Điểm ước lượng HSKK: 33/100");
})());
check("C2 tick 3 o cua 1 cau mo P3 -> hop diem cap nhat ngay thanh 50/100 (khong can render lai)", (() => {
  const t1 = {}; for (let k = 0; k < 15; k++) t1[k] = { tried: true, ok: true };
  renderHskk("elem", 27, { hskkT1: t1 });
  ["idea", "time", "clear"].forEach(c => {
    const cb = w.document.querySelector(`[data-hskk-self="25"][data-hskk-crit="${c}"]`);
    cb.checked = true; cb.dispatchEvent(new w.Event("change", { bubbles: true }));
  });
  return w.document.getElementById("hskkEstBox").innerHTML.includes("Điểm ước lượng HSKK: 50/100");
})());
check("C3 bam Luu moc -> state.zhHskkScores co moc, nut khoa, ghi chu cap nhat", (() => {
  const t1 = {}; for (let k = 0; k < 15; k++) t1[k] = { tried: true, ok: true };
  renderHskk("elem", 27, { hskkT1: t1 });
  w.document.getElementById("hskkSaveScore").click();
  const sc = w.eval("state.zhHskkScores");
  return sc && sc.length >= 1 && sc[sc.length - 1].level === "elem" && sc[sc.length - 1].score === 33 &&
    w.document.getElementById("hskkSaveScore").disabled === true &&
    w.document.getElementById("hskkSaveNote").textContent.includes("Đã lưu mốc điểm ước lượng 33/100");
})());
check("C4 man ket thuc ghi ro cach tinh + khong cong bo ti trong + khong phai diem thi that", (() => {
  renderHskk("elem", 27, { hskkT1: {} });
  const h = html();
  return h.includes("mỗi phần thi tính bằng nhau (1/3 tổng điểm)") && h.includes("không công bố tỉ trọng từng phần") &&
    h.includes("Máy ước lượng, chỉ để tham khảo — không phải điểm thi thật") &&
    h.includes("điểm thi thật do giám khảo chấm từ bản ghi âm") &&
    !h.includes("Web KHÔNG tính ra điểm thang thi thật");
})());

/* D: muc tra loi tu do khong con nut mic. */
check("D1 muc P2 tra loi (So cap idx 15) khong co nut mic, ghi cau tra loi mo", (() => {
  renderHskk("elem", 15);
  return !w.document.getElementById("zhHskkRec") && html().includes("Câu trả lời mở — máy không chấm được");
})());
check("D2 muc tom tat doan van (Cao cap idx 0) khong co nut mic", (() => {
  renderHskk("adv", 0);
  return !w.document.getElementById("zhHskkRec");
})());
check("D3 muc nhac lai (So cap idx 0) van co nut mic", (() => {
  renderHskk("elem", 0);
  return !!w.document.getElementById("zhHskkRec");
})());

/* E: the HSKK + chuoi trung thuc + khong chuoi cam. */
check("E1 the HSKK ghi cham diem uoc luong, giu 'doc to cau mau' + 'máy chỉ kiểm tra có nghe ra không', khong 'chưa chấm điểm'/'tầng 1'", (() => {
  const card = w.eval("zhHskkHTML()");
  return card.includes("Chấm điểm ước lượng thang 0–100") && card.includes("đọc to câu mẫu") &&
    card.includes("máy chỉ kiểm tra có nghe ra không") && card.indexOf("chưa chấm điểm") < 0 && card.indexOf("tầng 1") < 0;
})());
check("E2 the HSKK hien moc da luu sau khi luu", (() => {
  const card = w.eval("zhHskkHTML()");
  return card.includes("Đã lưu trước đây:") && card.includes("/100");
})());
check("E3 khong co chuoi cam trong index.html + content-new.js", !/Wav2Vec2/i.test(fs.readFileSync(path.join(DIR, "index.html"), "utf8")) && !/Wav2Vec2/i.test(fs.readFileSync(path.join(DIR, "content-new.js"), "utf8")));
check("E4 man ket thuc khong mạo nhận AI đã chấm: chua co transcript mo thi chi nhac ghi am de AI cham (v251), khong 'se co o dot sau'", (() => {
  renderHskk("elem", 27, { hskkT1: {} });
  const h = html();
  return h.includes("AI chấm sâu bài nói HSKK 4 tiêu chí") && h.includes("Chưa có bản ghi câu trả lời mở để AI chấm") &&
    h.indexOf("AI chấm sâu bài nói (4 tiêu chí) sẽ có ở đợt sau") < 0 && !/AI đã chấm/i.test(h) && !w.document.getElementById("hskkAiBtn");
})());

/* F: cache v250. */
check("F1 sw.js cache ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", fs.readFileSync(path.join(DIR, "sw.js"), "utf8").includes("ielts-cache-v359"));
check("F2 am phu dinh an toan: sw.js v268===0 && v269===1; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (() => {
  const sw = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  return (sw.match(/ielts-cache-v304/g) || []).length === 0 && (sw.match(/ielts-cache-v359/g) || []).length === 1;
})());

console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);