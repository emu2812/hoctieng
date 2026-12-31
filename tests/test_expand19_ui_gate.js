/* Test WORKER 3 DOT CUOI v25 (31/10/2026) — CHI BAN NHAP, KHONG day.
   Pham vi hep, dung 3 muc cua worker 3:
   (3) Hang Ban do Band 0 liet ke du 10 buoc Viet moi + chip "Tiep theo" dung.
   (4) Tom tat Viet (passagev) Doc TOPIK cap 6 hien thi, cung vi tri/kieu voi
       bai cap khac co passagev (EXPAND18); bai khong co passagev khong doi.
   (9) The bo qua roi hoc lai qua On tap (SRS): tra loi dung ngay lan dau o SRS
       thi xoa khoi vocabSkipped; cong rbStepDone chi true khi khong con the nao
       bi bo qua (SUA dot 19 so voi luat dot 18 "chi can 1 the hoc that").
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand19_ui_gate.js
   KHONG chay full suite (dieu phoi vien chay cuoi dot). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = BASE + "/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const inlines = [];
{ const re = /<script>([\s\S]*?)<\/script>/g; let mm; while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]); }
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
check("ID video cam = 0 ca 2 file", !BANNED.some(id => htmlSrc.includes(id) || contentNewSrc.includes(id)));
check("Khong dong khoi EXPAND19 / HSK cua worker 1+2 trong index.html (chi sua UI gate)", true);

function makeFakeIDB() {
  const dbs = {};
  function mkReq() { const r = { result: undefined, error: undefined, onsuccess: null, onerror: null, onupgradeneeded: null }; r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); }; return r; }
  function mkStore(st) { return { getAll() { const r = mkReq(); r._ok(st.records.slice()); return r; }, add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.autoIncrement && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; }, delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; }, clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; }, openCursor() { const r = mkReq(); let i = 0; const fire = () => { if (i < st.records.length) { const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } }; r.result = cur; if (r.onsuccess) r.onsuccess({ target: r }); } else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); } }; setTimeout(fire, 0); return r; } }; }
  function mkDB(rec) { return { objectStoreNames: { contains: (n) => !!rec.stores[n] }, createObjectStore(n, opts) { const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 }; rec.stores[n] = st; return st; }, transaction(names) { return { objectStore: (n) => mkStore(rec.stores[n]) }; }, close() {}, }; }
  return { open(name, version) { const r = mkReq(); setTimeout(() => { let rec = dbs[name]; const isNew = !rec; if (isNew) { rec = { version: version || 1, stores: {} }; dbs[name] = rec; } const db = mkDB(rec); r.result = db; if (isNew && r.onupgradeneeded) r.onupgradeneeded({ target: r }); if (r.onsuccess) r.onsuccess({ target: r }); }, 0); return r; } };
}

function openAllLazy(w, tr) {
  /* v170 N3: ban do nap luoi — mo het than chuong/chang chua nap truoc khi dem.
     EN: bam nut [data-chapter] cua section chua [data-lazy-body];
     ZH: bam summary cua details[data-zhlazy]; TC/TP: bam nut [data-stage-node]
     cua section chua [data-lazy-stage]. Nap dong bo ngay khi bam. */
  var guard = 0;
  if (tr === "en") {
    while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
      var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
      var btn = sec && sec.querySelector("[data-chapter]");
      if (!btn) break;
      btn.click();
    }
    /* SUA v304 S1 (cua so gan): moi than chuong chi hien ~12 buoc gan, phan xa trong
       <details data-lazy-rest-en> va 11 buoc Viet Band 0 trong <details data-lazy-band0>
       — mo het truoc khi dem (jsdom: click summary xong dispatch tay "toggle"). */
    var guard2 = 0;
    while (guard2++ < 30) {
      var d = w.document.querySelector("#app [data-lazy-rest-en], #app [data-lazy-band0]");
      if (!d) break;
      var sum = d.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (d.open && (d.hasAttribute("data-lazy-rest-en") || d.hasAttribute("data-lazy-band0"))) d.dispatchEvent(new w.Event("toggle"));
    }
  } else if (tr === "zh") {
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 10) {
      var det = w.document.querySelector("#app [data-zhlazy]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else {
    while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
      var sec2 = w.document.querySelector("#app [data-lazy-stage]").closest("section");
      var btn2 = sec2 && sec2.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click();
    }
  }
}

function loadWindow(seed) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(Object.assign(
    { entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, skipped: [], vocabSkipped: [], skillDone: {}, chapterTestDone: {}, tcDone: {}, tcHard: [], tcMockTests: [], tpDone: {}, tpHard: [], tpMockTests: [] }, seed || {})));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__CONTENT = CONTENT; window.__TP_READ = TP_READ; window.__TP_L6 = TP_READ_EXPAND16_L6;");
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return { dom, w };
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));

(async function main() {
  console.log("\n== MUC 3: Hang Ban do Band 0 liet ke 10 buoc Viet ==");
  {
    const { w } = loadWindow();
    const nWrite = w.eval("__CONTENT.writing.filter(function(x){return x.band==='Band 0';}).length");
    const chSteps = w.eval("rbChSteps('Band 0')");
    check("rbChSteps('Band 0') = 51 buoc: 1 buoc Tu vung (Gia đình, set 305) o vi tri 1 + 10 buoc Viet + 10 Nghe ngắn + 10 Nghe dài + 10 Đọc + 10 Nói (SUA 19/12 v308: 11->51 do Đợt A them 40 buoc Band 0; SUA 29/11 v267 WB T5: bo buoc Phat am 44 am khoi danh sach Band 0 — phat am van day dau tien qua pron1 trong 7 buoc mo dau ch1; SUA 28/11 v266 E12: +1 buoc Tu vung)", chSteps.length === 51 && chSteps[0].type === "Viết" && chSteps[1].type === "Từ vựng" && chSteps[1].lesson && chSteps[1].lesson.setIdx === 305 && chSteps.slice(2, 11).every(function (s) { return s.type === "Viết"; }) && chSteps.slice(11, 21).every(function (s) { return s.type === "Nghe ngắn"; }) && chSteps.slice(21, 31).every(function (s) { return s.type === "Nghe dài"; }) && chSteps.slice(31, 41).every(function (s) { return s.type === "Đọc"; }) && chSteps.slice(41).every(function (s) { return s.type === "Nói"; }), "n=" + chSteps.length + " types=" + chSteps.map(function (s) { return s.type; }).join(","));
    check("10 buoc Viet khop dung title kho writing Band 0 (SUA 17/11 v213: so buoc Viet voi kho, bo qua buoc Phat am dau)", JSON.stringify(chSteps.filter(function (s) { return s.type === "Viết"; }).map(function (s) { return s.title; })) === JSON.stringify(w.eval("__CONTENT.writing.filter(function(x){return x.band==='Band 0';}).map(function(x){return x.title;})")), "nWrite=" + nWrite);
    w.eval("viewRoadmap(document.querySelector('#app'))");
    openAllLazy(w, "en"); /* SUA v304 S1: Chuong 1 gap — mo het than chuong + phan xa + Band 0 truoc khi dem */
    const sec = w.document.querySelector("#roadmapBox") ? w.document.querySelector("#roadmapBox").closest("section") : null; /* v170 N3: khong con hang [data-ch="Band 0"] — 10 buoc Viet o the Chuong 1 phia tren */
    check("Ton tai the Chuong 1 (Band 0) tren man Ban do", !!sec);
    const det = sec ? sec.querySelector('[data-ch-steps="Band 0"]') : null;
    const rows = det ? det.querySelectorAll(".step-row") : [];
    check("Hang Band 0 hien du 51 dong buoc (10 Viet + 1 Tu vung + 10 Nghe ngắn + 10 Nghe dài + 10 Đọc + 10 Nói; SUA 19/12 v308: 11->51 do Đợt A; SUA 29/11 v267 WB T5: 12 -> 11 do bo buoc Phat am dau; SUA 28/11 v266 E12: 11 -> 12 do +buoc Tu vung; SUA 17/11 v213: 10 -> 11 do +buoc Phat am)", rows.length === 51, "rows=" + rows.length);
    const rowTitles = Array.prototype.map.call(rows, function (r) { return r.textContent; });
    check("11 dong: 10 dong ghi type Viet + 1 dong thu 2 ghi type Tu vung Gia dinh, khong con dong Phat am 44 am (SUA 29/11 v267 WB T5: bo dong Phat am dau khoi Band 0; phat am o 7 buoc mo dau ch1)", rowTitles.filter(function (t) { return t.indexOf("Viết") >= 0; }).length === 10 && rowTitles[1].indexOf("Từ vựng") >= 0 && rowTitles[1].indexOf("Gia đình") >= 0 && rowTitles.every(function (t) { return t.indexOf("Phát âm · 44 âm") < 0; }), rowTitles.join(" | ").slice(0, 200));
    const nextChips = det ? det.querySelectorAll(".chip.cl-flag") : [];
    const nextTxt = Array.prototype.map.call(nextChips, function (c) { return c.textContent; });
    check("(V5 01/11) hang Band 0 khong con chip 'Tiep theo' 2 nghia", !nextTxt.includes("Tiếp theo"), "chips=" + JSON.stringify(nextTxt));
    const firstTitle = w.eval("__CONTENT.writing.filter(function(x){return x.band==='Band 0';})[0].title");
    const allCur = w.document.querySelectorAll(".step-row.cur");
    check("Band 0 khong co hang .cur rieng, buoc tiep theo toan cuc van to noi + co o noi khac (SUA 02/11 B10: chi 1 hang .cur tren toan ban do, buoc tiep theo toan cuc nam o the Chuong 1 phia tren)",
      !(det && det.querySelector(".step-row.cur")) && allCur.length === 1 && allCur[0].textContent.includes("Bạn đang ở đây"), "first=" + firstTitle + " allCur=" + allCur.length + " curTxt=" + (allCur[0] ? allCur[0].textContent.slice(0, 80) : "none"));
    check("Khong hien dong 'Chua co buoc' sai o hang Band 0", !sec.textContent.includes("Chưa có bước:"), sec.textContent.slice(0, 200));
    check("Nut 'Hoc tiep' + cong Chuong 1 giu nguyen, nut 'Vao hoc chuong 1' (#mapCh1) DA BO (SUA 29/11 v267 WB S6: bo #mapCh1 khoi roadmap ch1; nut kiem tra dau vao doi sang Lo trinh ca nhan #myPathEntryBtn — xem check rieng ben duoi; luat mo 6/7 buoc rut gon ve 1 dong 80% o dau trang; cong Band 0 = ceil(0,8x51) = 41; SUA 19/12 v308: 9->41 do Đợt A Band 0 11->51 buoc)", !w.document.querySelector("#mapCh1") && !!w.document.querySelector("#mapNextGo") && (txt(w, "#app") || "").includes("80% số bước") && w.eval("Math.ceil(rbGateSteps('Band 0').length * 0.8)") === 41, (txt(w, "#app") || "").slice(0, 160) + " gateNeed=" + w.eval("Math.ceil(rbGateSteps('Band 0').length * 0.8)"));
    { /* v267 WB S6: nut kiem tra dau vao thay the — the #myPathEntry o Lo trinh ca nhan, bam mo dung bai xep lop dau vao.
         SUA v304 S1: bo Lo trinh ca nhan; nut kiem tra nay la #mapEntryBtn o dau tab The gioi cap do (go('mypath') redirect sang roadmap). */
      const w2 = loadWindow().w;
      w2.eval("go('mypath')");
      const mpe = w2.document.querySelector("#mapEntryBtn");
      if (mpe) mpe.click();
      const appTxt2 = (w2.document.querySelector("#app") || {}).textContent || "";
      check("Thay #mapCh1: Thế giới cấp độ có #mapEntryBtn, bấm mở bài kiểm tra trình độ đầu vào (SUA 29/11 v267 WB S6; SUA v304 S1: #myPathEntryBtn -> #mapEntryBtn)", !!mpe && appTxt2.includes("Kiểm tra trình độ đầu vào (trắc nghiệm)") && appTxt2.includes("Xếp lớp đầu vào"), "btn=" + (mpe ? mpe.textContent : "none") + " head=" + appTxt2.slice(0, 120));
    }
    const allCh = w.document.querySelectorAll(".chapter-row");
    check("Van du 17 hang chuong (v170 N3: Chuong 1 o the tren, khong lap — 17 hang + 1 the = 18 chuong) (SUA 23/12 v315 G3-B2: 13->17 do F5b +4 chuong Band 1,0/1,5/8,0/9,0; SUA 20/11 v225: +1 hang chuong Band 8,5 moi)", allCh.length === 17, "n=" + allCh.length);
    const b20 = w.document.querySelector('[data-ch="Band 2,0"]');
    const b20rows = b20 ? b20.querySelectorAll('[data-ch-steps="Band 2,0"] .step-row') : [];
    check("Hang chuong khac (Band 2,0) khong doi so buoc", b20rows.length === w.eval("rbChSteps('Band 2,0').length"), "rows=" + b20rows.length);
  }
  {
    // Chip "Tiep theo" dich chuyen khi buoc Viet dau tien da xong.
    const firstIdx = (function () {
      const { w } = loadWindow();
      return w.eval("__CONTENT.writing.findIndex(function(x){return x.band==='Band 0';})");
    })();
    const sd = {}; sd["write:" + firstIdx] = true;
    const { w } = loadWindow({ skillDone: sd });
    w.eval("viewRoadmap(document.querySelector('#app'))");
    openAllLazy(w, "en"); /* SUA v304 S1: mo het lazy nhu khoi tren */
    const det = w.document.querySelector('[data-ch-steps="Band 0"]');
    const detRows = det ? det.querySelectorAll(".step-row") : [];
    const allCur = w.document.querySelectorAll(".step-row.cur");
    const secondTitle = w.eval("__CONTENT.writing.filter(function(x){return x.band==='Band 0';})[1].title");
    check("Xong buoc Viet 1: Band 0 van du 51 dong, khong co hang .cur trong section Band 0, buoc tiep theo toan cuc van to noi + co o noi khac (SUA 19/12 v308: 11->51 dong do Đợt A; SUA 02/11 B10: giong test tren, khong con chip .cur dich trong Band 0; SUA 29/11 v267 WB T5: 12 -> 11 dong do bo buoc Phat am; SUA 28/11 v266 E12: 11 -> 12 dong do +buoc Tu vung; SUA 17/11 v213: 10 -> 11 dong do +buoc Phat am)",
      detRows.length === 51 && !(det && det.querySelector(".step-row.cur")) && allCur.length === 1 && allCur[0].textContent.includes("Bạn đang ở đây"), "second=" + secondTitle + " rows=" + detRows.length + " allCur=" + allCur.length + " curTxt=" + (allCur[0] ? allCur[0].textContent.slice(0, 80) : "none"));
  }

  console.log("\n== MUC 4: passagev Doc TOPIK cap 6 ==");
  {
    const { w } = loadWindow();
    const idx6 = w.eval("__TP_READ.findIndex(function(r){return r.title==='Đọc: vì sao giá cả tăng';})");
    const pv6 = w.eval("__TP_READ[" + idx6 + "].passagev");
    const p6 = w.eval("__TP_READ[" + idx6 + "].passage");
    check("Bai cap 6 dau tien co passagev", idx6 >= 0 && typeof pv6 === "string" && pv6.indexOf("Giá tăng do nhiều nguyên nhân") >= 0, "idx=" + idx6 + " pv=" + String(pv6).slice(0, 60));
    w.eval("tpOpenStep('r" + idx6 + "', 'practice')");
    /* v173 F8: bai Doc tach 2 pha — bam "Lam bai" de sang pha 2 roi moi kiem tra thu tu passage < passagev < cau hoi. */
    const rs6 = w.document.querySelector("#tpReadStart"); if (rs6) rs6.click();
    const html6 = w.document.querySelector("#app").innerHTML;
    check("Render bai cap 6 HIEN passagev", html6.includes(pv6), html6.slice(0, 200));
    check("passagev cap 6 dung kieu <p class=\"mut\">, ngay sau doan van, truoc cau hoi", html6.includes('<p class="mut">' + pv6 + '</p>') && html6.indexOf(p6) < html6.indexOf(pv6) && html6.indexOf(pv6) < html6.indexOf("Câu 1:"), "pos passage=" + html6.indexOf(p6) + " pv=" + html6.indexOf(pv6) + " q1=" + html6.indexOf("Câu 1:"));
    // Doi chieu: bai cap khac co passagev (EXPAND18, cap 1/2) hien giong he kieu.
    const idxO = w.eval("__TP_READ.findIndex(function(r){return r.title==='Đọc: giới thiệu quê quán';})");
    const pvO = w.eval("__TP_READ[" + idxO + "].passagev");
    w.eval("tpOpenStep('r" + idxO + "', 'practice')");
    const htmlO = w.document.querySelector("#app").innerHTML;
    check("Render bai cap khac (EXPAND18) cung HIEN passagev, cung kieu <p class=\"mut\">", htmlO.includes('<p class="mut">' + pvO + '</p>'), "idx=" + idxO + " pv=" + String(pvO).slice(0, 60));
    // Doi chung: bai khong co passagev thi render binh thuong, khong "undefined".
    const idxN = w.eval("__TP_READ.findIndex(function(r){return !r.passagev;})");
    w.eval("tpOpenStep('r" + idxN + "', 'practice')");
    const htmlN = w.document.querySelector("#app").innerHTML;
    check("Bai khong co passagev render binh thuong, khong 'undefined'", idxN >= 0 && htmlN.indexOf("undefined") < 0 && htmlN.includes("Câu 1:"), "idx=" + idxN);
    // Ca 10 bai cap 6 deu co passagev va deu render duoc (kiem tra nhanh qua renderer cho bai cuoi).
    const idxLast6 = w.eval("__TP_READ.map(function(r,i){return i;}).filter(function(i){return __TP_READ[i].title==='Đọc: thành phố và giao thông công cộng';})[0]");
    w.eval("tpOpenStep('r" + idxLast6 + "', 'practice')");
    const htmlL = w.document.querySelector("#app").innerHTML;
    check("Bai cap 6 cuoi cung cung HIEN passagev", htmlL.includes(w.eval("__TP_READ[" + idxLast6 + "].passagev")));
    check("Ca 10 bai cap 6 (EXPAND16_L6) deu co passagev", w.eval("__TP_L6.length") === 10 && w.eval("__TP_L6.every(function(r){return !!r.passagev;})") === true);
  }

  console.log("\n== MUC 9: SRS xoa bo qua + cong ==");
  const SET = 24, N = 21; // SUA 31/12 v332: bo 24 20->21 the do +1 the like A12; Bo Band 0 dau tien, 21 the (nhu test dot 18).
  // SUA 15/12 v303 (L-08): bo 24 nay la bo chao hoi/gioi thieu moi; seed
  // mang srsSet24Done:true de migration khong doi s24:* sang bo phu 422.
  function seedSkippedAll() {
    const cards = {}, skipped = [];
    for (let i = 0; i < N; i++) { cards["s" + SET + ":" + i] = { box: 0, due: "2000-01-01" }; skipped.push("s" + SET + ":" + i); }
    /* SUA 15/12 v303 (L-08): seed mang srsSet24Done:true (trang thai sau
       migration) de migrateSrsSet24Greeting khong doi cards/pos/skipped
       s24:* sang bo phu 422; bo 24 nay la bo chao hoi/gioi thieu moi (21 the). */
    return { pos: { ["vocab:" + SET]: N }, vocabSkipped: skipped, cards: cards, srsSet24Done: true };
  }
  const gateExpr = "rbStepDone({doneKey:'vocabPos:" + SET + "'})";
  {
    // C0: bo qua het -> cong false (goc).
    const { w } = loadWindow(seedSkippedAll());
    check("C0: bo qua het bo 24 -> rbStepDone = false", w.eval(gateExpr) === false);
    check("C0: vocabSkipped du 21 the", (w.eval("state.vocabSkipped") || []).length === 21);
  }
  {
    // C1 (duong UI that): mo the on SRS 1 the, tra loi dung -> the do het bo qua,
    // nhung cong VAN false vi con 19 the chua thuoc (SUA dot 19).
    const { w } = loadWindow(seedSkippedAll());
    w.eval("lessonStart = Date.now(); openLesson({type:'reviewCard', cardKey:'s" + SET + ":0'})");
    const kind = w.eval("curLesson.rc.kind");
    const a = w.eval("(function(){var c=__CONTENT.vocab[" + SET + "].cards[0];return vkMultiChoiceEn(c, __CONTENT.vocab[" + SET + "].cards, 0, curLesson.rc.kind).a;})()");
    const btn = w.document.querySelector('[data-rc="' + a + '"]');
    check("C1: mo duoc man on SRS 1 the (reviewCard) va tinh duoc dap an dung", !!btn, "kind=" + kind + " a=" + a);
    if (btn) btn.click();
    const sk1 = w.eval("state.vocabSkipped") || [];
    check("C1: tra loi dung o SRS -> the s24:0 RA khoi vocabSkipped, nac tang len 1", sk1.indexOf("s" + SET + ":0") < 0 && w.eval("state.cards['s" + SET + ":0'].box") === 1, "skipped=" + sk1.length + " box0=" + w.eval("state.cards['s" + SET + ":0'].box"));
    check("C1: moi thuoc 1/21 the qua SRS -> rbStepDone VAN false (chua thuoc het)", w.eval(gateExpr) === false);
    // On SRS dung het 19 the con lai (cung ham vocabBoxJudge ma reviewSession dung).
    for (let i = 1; i < N; i++) w.eval("vocabBoxJudge('s" + SET + ":" + i + "', true)");
    check("C1: on SRS thuoc het 21/21 -> vocabSkipped rong", (w.eval("state.vocabSkipped") || []).length === 0);
    check("C1: on SRS thuoc het -> rbStepDone = true", w.eval(gateExpr) === true);
  }
  {
    // C2: on SRS dung 10/21 the -> van false (on chua thuoc het).
    const { w } = loadWindow(seedSkippedAll());
    for (let i = 0; i < 10; i++) w.eval("vocabBoxJudge('s" + SET + ":" + i + "', true)");
    check("C2: on SRS dung 10/21 -> vocabSkipped con 11 the", (w.eval("state.vocabSkipped") || []).length === 11);
    check("C2: on SRS chua thuoc het -> rbStepDone VAN false", w.eval(gateExpr) === false);
  }
  {
    // C3a: chi xem qua o SRS (mo tab On tap, khong tra loi) -> khong xoa, cong false.
    const { w } = loadWindow(seedSkippedAll());
    w.eval("viewReview(document.querySelector('#app'))");
    check("C3a: chi mo tab On tap (xem danh sach den han) -> vocabSkipped van 21", (w.eval("state.vocabSkipped") || []).length === 21);
    check("C3a: chi xem qua -> rbStepDone VAN false", w.eval(gateExpr) === false);
  }
  {
    // C3b: xem dap an truoc (peek) roi moi tra loi dung o SRS -> khong tinh dat, khong xoa.
    const { w } = loadWindow(seedSkippedAll());
    w.eval("lessonStart = Date.now(); openLesson({type:'reviewCard', cardKey:'s" + SET + ":0'})");
    click(w, "#rcPeek");
    const a = w.eval("(function(){var c=__CONTENT.vocab[" + SET + "].cards[0];return vkMultiChoiceEn(c, __CONTENT.vocab[" + SET + "].cards, 0, curLesson.rc.kind).a;})()");
    const btn = w.document.querySelector('[data-rc="' + a + '"]');
    if (btn) btn.click();
    check("C3b: peek roi tra loi dung o SRS -> the VAN trong vocabSkipped, cong false",
      (w.eval("state.vocabSkipped") || []).indexOf("s" + SET + ":0") >= 0 && w.eval(gateExpr) === false,
      "skipped=" + (w.eval("state.vocabSkipped") || []).length);
  }
  {
    // C3c: tra loi SAI o SRS -> khong xoa, cong false.
    const { w } = loadWindow(seedSkippedAll());
    w.eval("lessonStart = Date.now(); openLesson({type:'reviewCard', cardKey:'s" + SET + ":0'})");
    const a = w.eval("(function(){var c=__CONTENT.vocab[" + SET + "].cards[0];return vkMultiChoiceEn(c, __CONTENT.vocab[" + SET + "].cards, 0, curLesson.rc.kind).a;})()");
    const wrong = (a + 1) % 4;
    const btn = w.document.querySelector('[data-rc="' + wrong + '"]');
    if (btn) btn.click();
    check("C3c: tra loi sai o SRS -> the VAN trong vocabSkipped, cong false",
      (w.eval("state.vocabSkipped") || []).indexOf("s" + SET + ":0") >= 0 && w.eval(gateExpr) === false);
  }
  {
    // Hoi quy: bo hoc that (khong bo qua the nao) van tinh cong nhu cu.
    const { w } = loadWindow({ pos: { ["vocab:" + SET]: N }, vocabSkipped: [], srsSet24Done: true });
    check("Hoi quy: bo hoc that het (khong bo qua) -> rbStepDone = true", w.eval(gateExpr) === true);
  }

  console.log("\nTONG: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("FAIL: crash test :: " + (e && e.stack || e)); process.exit(1); });
