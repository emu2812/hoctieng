/* v146: S9 — MUC TIEU NGAY THEM 3 NUT PRESET 10/15/20 (ca 4 track).
   - Goc van de: tab Cua toi -> Muc tieu ngay chi co 1 o so (- [30] + phut/ngay),
     mac dinh 30, khong co nut preset nhanh 10/15/20 (ELSA co preset; web da hon
     ELSA o cho chinh tu do 15-180 buoc 5, chi thieu preset).
   - Sua: 3 nut preset 10/15/20 ngay ben canh o so (chung 1 cho, tab Cua toi dung
     chung cho ca 4 track — chi co 1 o muc tieu ngay trong code); nut dang chon
     to dam mau ho phach (btn-amber); bam preset luu ngay nhu bam -/+ (goi setGoal).
   - Van de kep so: setGoal cu kep 15-180 nen preset 10 se bi kep len 15 neu khong
     doi. Xu ly: ha muc toi thieu cua setGoal 15 -> 10 (khop dai ELSA 5-40 phut;
     giu toi da 180 + buoc 5 + o chinh tu do); input min="15" -> min="10".
     Mac dinh 30 + cach tinh tien do ngay (phut hoc / muc tieu) khong doi.
   - Duong nguoi dung that: khach -> chon track -> tab Cua toi -> muc Muc tieu ngay:
     bam tung preset -> o so hien dung so + luu state + nut dang chon doi mau;
     -/+ va go tay van chinh tu do (kep 10-180, buoc 5); tien do ngay doi theo
     muc tieu moi. Kiem ca 4 track (EN/ZH/TC/TP) vi S9 ghi "ca 4 track".
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v146_goal_presets.js */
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
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const lt = w.document.querySelector(landId); if (lt) lt.click(); } catch (e) {}
  await wait(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.migrated=true; render();"); } catch (e) { console.log("LAND_ERR", e.message); }
  await wait(50);
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function goalVal(w) { const el = w.document.querySelector("#goalInp"); return el ? el.value : null; }
/* SUA 13/12 v300: preset dang chon khong con class btn-amber — danh dau bang
   aria-pressed="true" + outline am (index.html render goal). */
function presetAmber(w, v) { const b = w.document.querySelector('.goalPreset[data-goal="' + v + '"]'); return !!(b && b.getAttribute("aria-pressed") === "true"); }
function storedGoal(w) { try { return JSON.parse(w.localStorage.getItem("ielts_rebuild_v1")).goal; } catch (e) { return undefined; } }
function setInput(w, v) { const el = w.document.querySelector("#goalInp"); el.value = String(v); el.dispatchEvent(new w.Event("change", { bubbles: true })); }

(async function main() {
  const idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");

  /* A. Chuoi tinh. */
  check("A1-index sinh 3 nut preset tu [10, 15, 20] (data-goal dong theo v)",
    idxSrc.indexOf("[10, 15, 20].map") >= 0 && idxSrc.indexOf('data-goal="\' + v + \'"') >= 0 && idxSrc.indexOf("goalPreset") >= 0);
  check("A2-setGoal kep toi thieu 10 (khong con Math.max(15",
    idxSrc.indexOf("Math.max(10, Math.min(180") >= 0 && idxSrc.indexOf("Math.max(15, Math.min(180") < 0);
  check("A3-o so min=\"10\" (khong con min=\"15\")",
    idxSrc.indexOf('id="goalInp"') >= 0 && idxSrc.indexOf('min="10" max="180"') >= 0 && idxSrc.indexOf('min="15" max="180"') < 0);
  check("A4-preset noi day setGoal qua $$(\".goalPreset\")",
    idxSrc.indexOf('$$(".goalPreset")') >= 0 && idxSrc.indexOf("setGoal(+b.dataset.goal)") >= 0);
  check("A5-cache v146 trong sw.js, het v145; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
    swSrc.indexOf("ielts-cache-v359") >= 0 && swSrc.indexOf("ielts-cache-v304") < 0 && idxSrc.indexOf("ielts-cache-v304") < 0);

  /* B. Duong nguoi dung that — track EN. */
  const w = loadWindow();
  await landTrack(w, "#landEn");
  w.eval("go('mine')");
  await wait(50);
  check("B1-tab Cua toi co muc Muc tieu ngay: o so 30 + 3 preset 10/15/20",
    goalVal(w) === "30" && ["10", "15", "20"].every(v => !!w.document.querySelector('.goalPreset[data-goal="' + v + '"]'))
    && [...w.document.querySelectorAll(".goalPreset")].map(b => b.textContent.trim()).join(",") === "10,15,20",
    "goal=" + goalVal(w));
  check("B2-mac dinh 30: khong preset nao dang chon (khong btn-amber)",
    ["10", "15", "20"].every(v => !presetAmber(w, v)));
  check("B3-o so min=10", (w.document.querySelector("#goalInp") || {}).min === "10");

  click(w, '.goalPreset[data-goal="10"]');
  await wait(50);
  check("B4-bam preset 10: o so hien dung 10 (KHONG kep len 15) + state.goal=10 + da luu localStorage",
    goalVal(w) === "10" && w.eval("state.goal") === 10 && storedGoal(w) === 10,
    "goal=" + goalVal(w) + " state=" + w.eval("state.goal") + " stored=" + storedGoal(w));
  check("B5-preset 10 dang chon (btn-amber), 15/20 khong",
    presetAmber(w, "10") && !presetAmber(w, "15") && !presetAmber(w, "20"));

  /* Tien do ngay doi theo muc tieu moi: hom nay da hoc 7 phut. */
  w.eval("state.studyLog={}; state.studyLog[todayStr()]=7; render(); go('mine');");
  await wait(50);
  check("B6-tien do ngay: 7/10 phut sau khi chon preset 10",
    (w.document.querySelector("#mineProgressSummary") || { textContent: "" }).textContent.indexOf("7/10 phút") >= 0,
    (w.document.querySelector("#mineProgressSummary") || { textContent: "" }).textContent.slice(0, 120));
  click(w, '.goalPreset[data-goal="20"]');
  await wait(50);
  check("B7-bam preset 20: o so 20 + state.goal=20 + preset 20 amber, 10 het amber + tien do 7/20 phut",
    goalVal(w) === "20" && w.eval("state.goal") === 20 && presetAmber(w, "20") && !presetAmber(w, "10")
    && (w.document.querySelector("#mineProgressSummary") || { textContent: "" }).textContent.indexOf("7/20 phút") >= 0,
    "goal=" + goalVal(w));
  click(w, '.goalPreset[data-goal="15"]');
  await wait(50);
  check("B8-bam preset 15: o so 15 + state.goal=15 + preset 15 amber",
    goalVal(w) === "15" && w.eval("state.goal") === 15 && presetAmber(w, "15") && !presetAmber(w, "20"));

  /* -/+ van chinh tu do, kep 10-180, buoc 5. */
  click(w, "#goalMinus"); await wait(50);
  check("B9-- tu 15 xuong 10", goalVal(w) === "10" && w.eval("state.goal") === 10, "goal=" + goalVal(w));
  click(w, "#goalMinus"); await wait(50);
  check("B10-- tu 10 van giu 10 (kep duoi 10, khong xuong 5)", goalVal(w) === "10" && w.eval("state.goal") === 10, "goal=" + goalVal(w));
  click(w, "#goalPlus"); await wait(50);
  check("B11-+ tu 10 len 15", goalVal(w) === "15" && w.eval("state.goal") === 15, "goal=" + goalVal(w));
  click(w, "#goalPlus"); await wait(50);
  check("B12-+ tu 15 len 20 + preset 20 lai amber", goalVal(w) === "20" && presetAmber(w, "20"), "goal=" + goalVal(w));

  /* Go tay: kep 10-180; so le khong phai preset thi khong nut nao amber. */
  setInput(w, 7); await wait(50);
  check("B13-go tay 7 -> kep len 10", goalVal(w) === "10" && w.eval("state.goal") === 10, "goal=" + goalVal(w));
  setInput(w, 200); await wait(50);
  check("B14-go tay 200 -> kep xuong 180", goalVal(w) === "180" && w.eval("state.goal") === 180, "goal=" + goalVal(w));
  setInput(w, 33); await wait(50);
  check("B15-go tay 33 -> giu 33, khong preset nao amber",
    goalVal(w) === "33" && w.eval("state.goal") === 33 && ["10", "15", "20"].every(v => !presetAmber(w, v)), "goal=" + goalVal(w));
  setInput(w, 10); await wait(50);
  check("B16-go tay 10 -> preset 10 amber (dong bo trang thai chon)",
    goalVal(w) === "10" && presetAmber(w, "10"));

  /* C. 3 track con lai: cung 1 o muc tieu ngay dung chung — preset phai co + bam duoc. */
  for (const [tid, name] of [["#landZh", "ZH"], ["#landTc", "TC"], ["#landTp", "TP"]]) {
    const w2 = loadWindow();
    await landTrack(w2, tid);
    w2.eval("go('mine')");
    await wait(50);
    const has3 = ["10", "15", "20"].every(v => !!w2.document.querySelector('.goalPreset[data-goal="' + v + '"]'));
    check("C-" + name + ": tab Cua toi co du 3 preset 10/15/20", has3);
    click(w2, '.goalPreset[data-goal="15"]');
    await wait(50);
    check("C-" + name + ": bam preset 15 -> o so 15 + state.goal=15 + amber",
      goalVal(w2) === "15" && w2.eval("state.goal") === 15 && presetAmber(w2, "15"),
      "goal=" + goalVal(w2));
  }

  console.log("TONG V146 GOAL PRESETS: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log("CRASH", e && e.stack || e); process.exit(1); });