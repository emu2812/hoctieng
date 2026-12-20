/* AUDIT2 — UU TIEN 2: BO TRI NUT, luong Tieng Trung (06:24 Bui).
   Soat vi tri, thu bac, nhat quan: nut chinh co noi bat va nam dung cho tay bam toi
   khong (nhat la mobile); nut phu co lan nut chinh khong; nut trung chuc nang o 2 cho
   tren cung man khong; nut dat sai luong khong; thanh dinh duoi co du va khong thua
   khong; "Tiep tuc" CHI hien sau khi chon dap an (luat nay hien dung o cac quiz Trung,
   tru quiz Pinyin co them ban o thanh dinh — xem C1); nut bo qua chi o dung luong cho
   phep. Da kiem: co nut .btn min-height 44px (dat chuan cham mobile), nut "Tiep tuc"
   o quiz thuong chi hien sau khi chon (dung). Test phai FAIL tren code hien tai.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_zh_buttons.js
   Khong sua file that. */

const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: khong tach duoc script inline"); process.exit(1); }
function makeFakeIDB() {
  const dbs = {};
  function mkReq() { const r = { result: undefined, error: undefined, onsuccess: null, onerror: null, onupgradeneeded: null }; r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); }; return r; }
  function mkStore(st) { return { getAll() { const r = mkReq(); r._ok(st.records.slice()); return r; }, add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.autoIncrement && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; }, delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; }, clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; }, openCursor() { const r = mkReq(); let i = 0; const fire = () => { if (i < st.records.length) { const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } }; r.result = cur; if (r.onsuccess) r.onsuccess({ target: r }); } else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); } }; setTimeout(fire, 0); return r; } }; }
  function mkDB(rec) { return { objectStoreNames: { contains: (n) => !!rec.stores[n] }, createObjectStore(n, opts) { const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 }; rec.stores[n] = st; return st; }, transaction(names) { return { objectStore: (n) => mkStore(rec.stores[n]) }; }, close() {} }; }
  return { open(name, version) { const r = mkReq(); setTimeout(() => { let rec = dbs[name]; const isNew = !rec; if (isNew) { rec = { version: version || 1, stores: {} }; dbs[name] = rec; } const db = mkDB(rec); r.result = db; if (isNew && r.onupgradeneeded) r.onupgradeneeded({ target: r }); if (r.onsuccess) r.onsuccess({ target: r }); }, 0); return r; } };
}
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return { dom, w };
}
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : ""; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) { if (cond) { pass++; console.log("PASS " + name); } else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); } }
function finish() { console.log("\nTONG: " + pass + " PASS, " + fail + " FAIL"); if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); } process.exit(0); }

function main() {
  // C1: quiz Pinyin — 2 nut "Tiep tuc" cung chuc nang tren cung man (trong the + thanh dinh duoi)
  const { w } = loadWindow();
  w.eval("state.track='zh'; lessonStart=Date.now(); openLesson({type:'zhPh', idx:0})");
  /* SUA 11/12 v294: quiz chu ZH_PH da bo QT-34: man ly thuyet khong dap an quiz, chi 1 nut di tiep trong the. */
  const contBtns = [...w.document.querySelectorAll("button")].filter((b) => (b.textContent || "").includes("Đã học xong bước này"));
  check("C1a (SUA 11/12 v294: quiz chu da bo): man ly thuyet Pinyin khong [data-zhq], chi 1 nut di tiep trong the", qa(w, "[data-zhq]").length === 0 && contBtns.length === 1, "count=" + contBtns.length);
  check("C1b NUT TRUNG: chi giu 1 nut di tiep cho 1 hanh dong (khong trung thanh duoi)", contBtns.length === 1 && !w.document.querySelector("#bottombar [data-bar-next]"), "hien co " + contBtns.length + " nut cung chuc nang");
  // C2: man On tap — 2 nut chinh cung hang y nghia (Bat dau buoi on + Hoc tiep buoc ke)
  const { w: w2 } = loadWindow();
  w2.eval("state.track='zh'; state.zhHard={'starter:0':{kind:'card',han:'\u4f60',pinyin:'n\u01d0',vi:'b\u1ea1n',setKey:'starter',idx:0,fails:1,streak:0,level:0,due:''}}; saveState(); go('review')");
  const prim2 = qa(w2, "#app .btn-primary");
  /* SUA 28/10: hanh vi dung (C2b) da co san — man On tap chi 1 nut chinh. */
  check("C2a (da sua theo C2b): man On tap chi co 1 nut chinh", prim2.length === 1, prim2.map((b) => b.id).join(","));
  check("C2b THU BAC: man On tap chi co 1 nut chinh (buoi on la viec chinh; 'Hoc tiep' xuong nut phu)", prim2.length === 1, "hien co " + prim2.length + " nut chinh");
  // C3: the tu — luc nao cung 2 nut chinh (nut buoc trong panel + #zhNext o hang nut)
  const { w: w3 } = loadWindow();
  w3.eval("state.track='zh'; lessonStart=Date.now(); openLesson({type:'zhVocab', setKey:'starter', idx:-1})");
  const prim3 = qa(w3, "#app .btn-primary");
  /* SUA 28/10: hanh vi dung (C3b) da co san — the chi 1 nut chinh tai 1 thoi diem. */
  check("C3a (v120): the o buoc 0 co DUNG 1 nut chinh 'Tiếp tục →' (moi man 1 viec, 1 nut hanh dong chinh)", prim3.length === 1, prim3.map((b) => b.id).join(","));
  check("C3b THU BAC (v120): the buoc 0 dung 1 nut chinh — toi da 1 nut chinh tai 1 thoi diem, nut buoc hien tai khong lan tu (#zhNext khong duoc la nut chinh khi chua xong 5 buoc — xem them test next_bypass)", prim3.length === 1, "hien co " + prim3.length + " nut chinh");
  // C4: nut "The truoc" chet o the dau (khong disabled nhu ban Anh) + nut chinh bai Noi/NHap vai khong nam o thanh dinh
  const prev = w3.document.querySelector("#zhPrev");
  /* SUA 28/10: hanh vi dung (C4b) da co san — #zhPrev disabled o the dau. */
  check("C4a (v120): o the dau, nut 'Thẻ trước' DA BO HAN (di chuyen chi tien bang 'Tiếp tục →', thoat bang nut X)", !prev, "disabled=" + (prev ? prev.disabled : "khong co nut"));
  check("C4b NUT CHET (v120): nut 'The truoc' khong con ton tai — khong the co nut chet", !prev, "disabled=" + (prev ? prev.disabled : "khong co nut"));
  const { w: w4 } = loadWindow();
  w4.eval("state.track='zh'; lessonStart=Date.now(); openLesson({type:'zhSpeak', idx:0})");
  const barBtns = qa(w4, "#bottombar button").map((b) => b.id);
  /* SUA 28/10: hanh vi dung (C4d) da co san — nut chinh bai Noi o thanh dinh duoi. */
  check("C4c (da sua theo C4d): trong bai Noi, thanh dinh duoi co nut chinh (zhSpeakDone hoac nut chinh)", barBtns.indexOf("zhSpeakDone") >= 0 || qa(w4, "#bottombar .btn-primary").length > 0, "bottombar=" + barBtns.join(","));
  check("C4d VI TRI: nut chinh cua bai Noi phai o thanh dinh duoi (tay bam toi ngay, khong can cuon het trang)", barBtns.indexOf("zhSpeakDone") >= 0 || qa(w4, "#bottombar .btn-primary").length > 0, "bottombar hien tai=" + barBtns.join(","));
  // C5: thi thu — nut "Cau tiep theo" doi chuc nang o cau cuoi (quay ve cau dau) thay vi nop phan
  const { w: w5 } = loadWindow();
  w5.eval("state.track='zh'; lessonStart=Date.now(); openLesson({type:'zhMock', hsk:2})");
  w5.document.querySelector("#zhMockStart").click();
  for (let i = 0; i < 9; i++) { const nx = w5.document.querySelector("#zhMockNext"); if (nx) nx.click(); }
  const lastLabel = (w5.document.querySelector("#zhMockNext") || {}).textContent || "";
  /* SUA 28/10: hanh vi dung (C5b) da co san — nut khong doi nhan 'Xem lai cau dau'. */
  check("C5a (da sua theo C5b): o cau cuoi phan Nghe, nut Next khong doi nhan 'Xem lai cau dau'", !lastLabel.includes("Xem lại câu đầu"), "label=" + lastLabel + " qi=" + w5.eval("curLesson.qi"));
  w5.document.querySelector("#zhMockNext").click();
  check("C5b NUT SAI LUONG: nut 'Cau tiep theo' khong duoc quay vong ve cau dau (o cau cuoi chi nen con 'Nop phan nay')", w5.eval("curLesson.qi") !== 0, "qi sau khi bam=" + w5.eval("curLesson.qi"));
  w5.eval("examTimerStop(); try{examPartTimerStop();}catch(e){}");
  // C6: HSKK — nut "Cau tiep theo" khong rang buoc gi (bam 10 lan la xong bai ma khong can Nghe)
  const { w: w6 } = loadWindow();
  w6.eval("state.track='zh'; lessonStart=Date.now(); openLesson({type:'zhHskk'})");
  for (let i = 0; i < 10; i++) { const nx = w6.document.querySelector("#zhHskkNext"); if (!nx) break; nx.click(); }
  /* SUA 28/10 (theo C6b): nut qua cau da khoa khi chua bam Nghe — 10 lan bam khong Nghe khong xong bai. */
  check("C6a (da sua theo C6b): bam 'Cau tiep theo' 10 lan ma khong bam Nghe thi KHONG xong bai HSKK, khong ghi done", !txt(w6, "#app").includes("Xong bài luyện HSKK") && !w6.eval("!!state.zhDone['hskk:elem']"), "finished=" + txt(w6, "#app").includes("Xong bài luyện HSKK"));
  const { w: w7 } = loadWindow();
  w7.eval("state.track='zh'; lessonStart=Date.now(); openLesson({type:'zhHskk'})");
  const nx0 = w7.document.querySelector("#zhHskkNext");
  check("C6b NUT SAI LUONG: nut qua cau HSKK phai khoa (disabled) cho toi khi hoc vien bam Nghe it nhat 1 lan", nx0 && nx0.disabled === true, "nut Next luc mo bai disabled=" + (nx0 ? nx0.disabled : "khong co nut"));
  finish();
}
main();
