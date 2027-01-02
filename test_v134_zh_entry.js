/* v134: KIEM TRA DAU VAO HSK (M3) — v217 viet lai theo entryFour 4 ky nang.
   - Cu (v134): 16 cau trac nghiem theo thang HSK1->6, nguong xep toi chang 6.
   - Moi (v217): bai kiem tra chinh la zhEntryFour 4 ky nang (Nghe 6 cau/2
     doan, Doc 5 cau, Noi 3 cau, Viet 30-50 chu Han + tu cham 4 tieu chi);
     bai 16 cau cu con o nut phu "Kiem tra nhanh (chi trac nghiem)".
   - Probe nay di bang DUONG NGUOI DUNG THAT (nut Kiem tra HSK tren trang
     chu -> Bat dau kiem tra -> tra loi tung cau bang nut that) + goi thang ham.
     Phan Noi: jsdom khong co SpeechRecognition nen bam "Bo qua phan Noi"
     (duong bo qua hop le cua web, ghi "chua do duoc").
   - Cong thuc xep chang (code phase 5): mean cac ti le do duoc -> eqScore =
     round(mean * 16) -> zhEntryStageFor. Dung het Nghe/Doc + Viet muc 6 ->
     mean (1+1+0,5)/3 = 0,833 -> 13/16 -> chang 5 (HSK 5). Nghe 4/6 + Doc 3/5
     + Viet muc 6 -> mean 0,589 -> 9/16 -> chang 3. Sai het + Viet qua ngan
     -> chang 1 (0/16).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v134_zh_entry.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function cnt(s, sub) { return s.split(sub).length - 1; }

const idx = fs.readFileSync(DIR + "/index.html", "utf8");
const cn = fs.readFileSync(DIR + "/content-new.js", "utf8");
const sw = fs.readFileSync(DIR + "/sw.js", "utf8");

// ---------- A. Tinh: noi dung sua + cache ----------
check("A1-cache sw.js 'ielts-cache-v333'; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", sw.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
check("A2-khong con 'ielts-cache-v133' o 3 file", cnt(idx, "ielts-cache-v133") === 0 && cnt(cn, "ielts-cache-v133") === 0 && cnt(sw, "ielts-cache-v133") === 0);
check("A3-khong chuoi cam o index.html", cnt(idx, "Wav" + "2Vec2") === 0); /* PIN-B3: literal cam go bang noi chuoi (QT-09) */
check("A4-cau hoi 'ma khong dau' gay hieu nham da bo", cnt(cn, "không dấu thường là gì") === 0 && cnt(cn, "“ma” không dấu") === 0);
check("A4b-cau thanh nhe trong bai hoc thanh dieu da neo vao chu 吗 that", cn.indexOf("Chữ “吗” trong câu hỏi thường đọc bằng thanh nào?") >= 0);
check("A5-mo dau ghi '16 câu — xếp chặng 1–7.' (SUA 29/12 v327: 1–6 -> 1–7 do +chặng 7)", idx.indexOf("16 câu — xếp chặng 1–7.") >= 0);
check("A6-khong con '10 câu — xếp chặng 1–4.'", idx.indexOf("10 câu — xếp chặng 1–4.") < 0);
check("A7-man ket qua ghi nguong moi toi chang 7 (SUA 29/12 v327: 15–16 → chặng 6 truoc day)", idx.indexOf("13–14 → chặng 5, 15 → chặng 6, 16 → chặng 7.") >= 0);

// ---------- B. Nap web vao jsdom (nhu probe kd/v133) ----------
const htmlSrc = idx;
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = cn;
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(DIR + "/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }), enumerateDevices: () => Promise.resolve([]) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalErr = e.message; }
check("B0-web nap khong loi eval", evalErr === "", evalErr);

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
const d = w.document;
const app = d.querySelector("#app");
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function clickTab(tab) { const b = d.querySelector('[data-tab="' + tab + '"]'); if (!b) return false; b.click(); return true; }
function switchTrack(t) { const b = d.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }
function appText() { return norm(app.textContent); }
async function clickSel(sel) { const el = q(sel); if (!el) return false; el.click(); await sleep(50); return true; }

/* Tra loi quiz engine: nCorrect cau dau dung, cac cau sau sai (bam theo TEXT
   dap an dung — mien nhiem xao tron thu tu hien thi). */
async function answerE4Quiz(qs, nCorrect) {
  for (let guard = 0; guard < 40; guard++) {
    const enc = q("#encOk"); if (enc) { enc.click(); await sleep(40); }
    const opts = qa(".q-opt");
    if (!opts.length) return "done";
    const qi = ev("curLesson.qi");
    const qq = qs[qi];
    if (!qq) return "QI_OOR qi=" + qi + " total=" + qs.length;
    const correct = qq.o[qq.a];
    const want = qi < nCorrect;
    const btn = opts.find(function (x) { return want ? norm(x.textContent) === norm(correct) : norm(x.textContent) !== norm(correct); });
    if (!btn) return "NO_BTN qi=" + qi;
    btn.click(); await sleep(40);
    const enc2 = q("#encOk"); if (enc2) { enc2.click(); await sleep(40); }
    const nx = q("#quizNext");
    if (!nx) return "NO_NEXT qi=" + qi;
    nx.click(); await sleep(40);
  }
  return "GUARD";
}
const ZH_DRAFT = "大家好，我叫小兰，今年二十八岁。我在河内的一家公司工作。每天早上我七点起床，九点开会。下班后我做饭，晚上读汉语书。"; // 49 chu Han
/* Chay tron 1 luot zhEntryFour tu man mo dau (phase 0). writeLevel=null =
   viet qua ngan, khong cham. */
async function runZhEntryFour(listenCorrect, readCorrect, draft, writeLevel) {
  if (!q("#e4tStart")) return "NO_START";
  await clickSel("#e4tStart");
  let left = listenCorrect;
  for (let li = 0; li < 2; li++) {
    if (ev("curLesson.e4t.phase") !== 1) return "PHASE_LECH Nghe li=" + li + " phase=" + ev("curLesson.e4t.phase");
    if (!await clickSel("#e4tLisPlay")) return "NO_PLAY li=" + li;
    if (!await clickSel("#e4tLisStart")) return "NO_LISSTART li=" + li;
    const n = Math.min(3, left); left -= n;
    const qs = ev("E4_TRACK_CFG.zh.listenAt(" + li + ").qs");
    const r = await answerE4Quiz(qs, n);
    if (r !== "done") return "LISTEN_FAIL li=" + li + " " + r;
    await sleep(60);
  }
  if (ev("curLesson.e4t.phase") !== 2) return "PHASE_LECH Doc phase=" + ev("curLesson.e4t.phase");
  if (!await clickSel("#e4tReadStart")) return "NO_READSTART";
  const rr = await answerE4Quiz(ev("E4_TRACK_CFG.zh.read().qs"), readCorrect);
  if (rr !== "done") return "READ_FAIL " + rr;
  await sleep(60);
  if (ev("curLesson.e4t.phase") !== 3) return "PHASE_LECH Noi phase=" + ev("curLesson.e4t.phase");
  if (!await clickSel("#e4tSpkSkip")) return "NO_SPKSKIP";
  await sleep(60);
  if (ev("curLesson.e4t.phase") !== 4) return "PHASE_LECH Viet phase=" + ev("curLesson.e4t.phase");
  const ta = q("#e4tWriteArea");
  if (!ta) return "NO_TEXTAREA";
  ta.value = draft; ta.dispatchEvent(new w.Event("input", { bubbles: true }));
  await sleep(40);
  if (!await clickSel("#e4tWriteSave")) return "NO_WRITESAVE";
  await sleep(60);
  if (writeLevel != null) {
    const keys = ev("ZH4_WRITE.criteria").map(function (c) { return c.key; });
    for (const k of keys) { if (!await clickSel('[data-e4tcrit="' + k + ':' + writeLevel + '"]')) return "NO_CRIT " + k; }
    await sleep(40);
  }
  if (!await clickSel("#e4tWriteDone")) return "NO_WRITEDONE";
  await sleep(80);
  if (ev("curLesson.e4t.phase") !== 5) return "PHASE_LECH Ketqua phase=" + ev("curLesson.e4t.phase");
  return "done";
}
function startEntry() {
  /* PIN-B3 v304 S1: onboarding 1 man chan trang chu khi chua xong (khong con #onbSkip/#land*) — dat onboardingDone roi moi render. */
  ev("state.track='zh'; state.trackChosen=true; state.onboardingDone=true; state.zhEntrySkipped=false; state.zhEntryPlaced=null; saveState(); render();");
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) {}
  await sleep(50);

  // ---------- B. Goi thang ham + cau truc de ----------
  check("B1-ZH_ENTRY_QS 16 cau", ev("ZH_ENTRY_QS.length") === 16, "len=" + ev("ZH_ENTRY_QS.length"));
  check("B2-moi cau du 4 lua chon + dap an hop le + co giai thich", (function () {
    const qs = ev("ZH_ENTRY_QS"); if (!Array.isArray(qs)) return false;
    return qs.every(function (x) { return x.q && Array.isArray(x.o) && x.o.length === 4 && x.a >= 0 && x.a < 4 && x.why && String(x.why).length > 3; });
  })());
  check("B3-phu cap: Q1-4 thanh dieu, Q5-9 tu vung HSK1-2, Q10-12 HSK3-4, Q13-14 ngu phap, Q15-16 doc hieu", (function () {
    const qs = ev("ZH_ENTRY_QS"); if (!Array.isArray(qs) || qs.length !== 16) return false;
    const all = JSON.stringify(qs);
    return all.indexOf("考试") >= 0 && all.indexOf("银行") >= 0 && all.indexOf("决定") >= 0
      && all.indexOf("影响") >= 0 && all.indexOf("复杂") >= 0 && all.indexOf("锻炼") >= 0
      && all.indexOf("尽管") >= 0 && all.indexOf("小明") >= 0 && all.indexOf("科技") >= 0;
  })());
  check("B4-nguong xep chang: 0-3->1, 4-6->2, 7-9->3, 10-12->4, 13-14->5, 15->6, 16->7 (SUA 29/12 v327: 15-16->6 truoc day)",
    ev("zhEntryStageFor(0,16)") === 1 && ev("zhEntryStageFor(3,16)") === 1
    && ev("zhEntryStageFor(4,16)") === 2 && ev("zhEntryStageFor(6,16)") === 2
    && ev("zhEntryStageFor(7,16)") === 3 && ev("zhEntryStageFor(9,16)") === 3
    && ev("zhEntryStageFor(10,16)") === 4 && ev("zhEntryStageFor(12,16)") === 4
    && ev("zhEntryStageFor(13,16)") === 5 && ev("zhEntryStageFor(14,16)") === 5
    && ev("zhEntryStageFor(15,16)") === 6 && ev("zhEntryStageFor(16,16)") === 7);
  check("B5-cau bien dieu 3+3 co mat (你好 -> thanh 2)", (function () {
    const qs = ev("ZH_ENTRY_QS"); if (!Array.isArray(qs)) return false;
    return qs.some(function (x) { return String(x.q).indexOf("你好") >= 0 && String(x.why).indexOf("3+3") >= 0; });
  })());

  // ---------- C. Duong nguoi dung: lam bai 4 ky nang that ----------
  // C1: the chao co nut Kiem tra HSK
  startEntry(); await sleep(60);
  check("C1-trang chu ZH co nut Kiem tra trinh do HSK", !!q("#zhEntryStartBtn"));
  // C2: mo bai, man mo dau ghi 4 ky nang
  const eb = q("#zhEntryStartBtn"); if (eb) eb.click(); await sleep(60);
  check("C2-man mo dau ghi 4 ky nang — Nghe · Doc · Noi · Viet", appText().indexOf("Kiểm tra đầu vào 4 kỹ năng — Tiếng Trung") >= 0 && appText().indexOf("Nghe · Đọc · Nói · Viết") >= 0 && appText().indexOf("khoảng 15 phút") >= 0, appText().slice(0, 200));
  // C3: man mo dau co nut Bat dau kiem tra (bam o C4, khong bam o day)
  check("C3-man mo dau co nut Bat dau kiem tra", !!q("#e4tStart"), "nut Bat dau kiem tra -> phan Nghe, doan 1/2, lam 3 cau");
  await sleep(60);
  // C4: lam dung het Nghe/Doc, bo qua Noi, Viet muc 6 -> xep chang 5 (HSK 5)
  check("C4-dung het Nghe/Doc + Viet muc 6 -> xep chang 5", (await runZhEntryFour(6, 5, ZH_DRAFT, 6)) === "done", "lam xong 4 phan ZH");
  await sleep(40);
  check("C4b-placed chang 5, score 13/16", ev("state.zhEntryPlaced") && ev("state.zhEntryPlaced.stage") === 5 && ev("state.zhEntryPlaced.score") === 13 && ev("state.zhEntryPlaced.total") === 16, JSON.stringify(ev("state.zhEntryPlaced")));
  check("C5-man ket qua ghi 'HSK 5' + 'chặng 5' + 6/6 + 5/5", appText().indexOf("HSK 5") >= 0 && appText().indexOf("Bạn bắt đầu ở chặng 5 (HSK 5)") >= 0 && appText().indexOf("Nghe: 6/6") >= 0 && appText().indexOf("Đọc: 5/5") >= 0, appText().slice(0, 400));
  check("C5b-buoc tiep theo dung chang 5 (SUA 21/12 v311 run14-fix huong (b) — parent quyet 12:56 21/12: buoc dau chang 5 lai la bo tu Logistics 2, do that rerun-test_v134_zh_entry-after.log; SUA 21/12 v311 L-10 gom chum: buoc dau chang 5 la ngu phap 随着, khong phai Logistics 2)", ev("zhSessionTarget() && zhSessionTarget().title") === "Logistics 2 — Kho bãi và đóng gói", JSON.stringify(ev("zhSessionTarget() && zhSessionTarget().title")));
  check("C6-co nut Lam lai / Ve man chinh sau khi xong", !!q("#e4tRedo") && !!q("#e4tHome"));
  // C7: lam lai, Nghe 4/6 + Doc 3/5 + Viet muc 6 -> xep chang 3
  const rb = q("#e4tRedo"); if (rb) rb.click(); await sleep(60);
  check("C7-dung 4/6 + 3/5 + Viet muc 6 -> xep chang 3", (await runZhEntryFour(4, 3, ZH_DRAFT, 6)) === "done" && ev("state.zhEntryPlaced") && ev("state.zhEntryPlaced.stage") === 3 && ev("state.zhEntryPlaced.score") === 9, JSON.stringify(ev("state.zhEntryPlaced")));
  // C8: lam lai, sai het + Viet qua ngan -> xep chang 1, sai KHONG vao So loi sai
  const rb2 = q("#e4tRedo"); if (rb2) rb2.click(); await sleep(60);
  check("C8-sai het + Viet qua ngan -> xep chang 1", (await runZhEntryFour(0, 0, "你好", null)) === "done" && ev("state.zhEntryPlaced") && ev("state.zhEntryPlaced.stage") === 1 && ev("state.zhEntryPlaced.score") === 0, JSON.stringify(ev("state.zhEntryPlaced")));
  check("C9-sai o entry KHONG vao So loi sai (zhHard rong)", Object.keys(ev("state.zhHard") || {}).length === 0, "zhHard keys=" + Object.keys(ev("state.zhHard") || {}).length);

  // ---------- D. Chong hoi quy: TC/TP khong doi ----------
  check("D1-entry TC 16 cau (A4), TP van 16 cau", ev("TC_ENTRY_QS.length") === 16 && ev("TP_ENTRY_QS.length") === 16); /* SUA 19/12 v308: entry TC 12->16 cau (A4) */
  check("D2-nguong TC moi 16 cau (13-14>4, 15-16>5) + TP khong doi", ev("tcEntryStageFor(12,16)") === 3 && ev("tcEntryStageFor(0,16)") === 0 && ev("tcEntryStageFor(15,16)") === 5 && ev("tpEntryStageFor(16,16)") === 7 && ev("tpEntryStageFor(0,16)") === 0); /* SUA 19/12 v308: nguong entry TC theo tong 16 cau (A4) */
  check("D3-cau SRS v132 van nguyen + M2 da sua (SUA v138): '4–5 tiêu chí' = 0", cnt(idx, "làm sai thì nấc giữ nguyên, chuỗi đúng liên tiếp về 0, hẹn ôn lại ngày mai") === 1 && cnt(idx, "4–5 tiêu chí") === 0);

  console.log("\nTONG V134 ZH ENTRY: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("CRASH:", e.message); process.exit(1); });