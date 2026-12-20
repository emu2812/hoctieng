/* AUDIT2 — UU TIEN 1: NOI DUNG THUA VA LAP, luong Tieng Trung (06:24 Bui).
   Luat: mot thong tin chi hien mot lan tren mot man; cung y xuat hien >=2 lan tren
   cung man thi giu ban trong luong doc chinh, xoa ban lap o vi tri phu; noi dung thua
   khong lien quan nguoi hoc thi xoa, muc luong lu khong lien quan thi CHUYEN vao
   "Ghi chu" trong Cai dat (khong xoa han). GIU NGUYEN theo lenh: nhan hskNote, ghi chu
   gioi han that cua web (vd "AI cham tieng Trung dang cho nang cap"), moc 80%, diem so
   gon cua nguoi hoc, huong dan tinh nang (chi rut gon). Vi vay file nay KHONG dung den
   cac muc giu nguyen do. Test phai FAIL tren code hien tai.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_zh_dup_content.js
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
  // D1: khoi video YouGlish tren the Trung — 3 cach noi cung mot viec tren cung mot khoi
  const { w } = loadWindow();
  w.eval("state.track='zh'; lessonStart=Date.now(); openLesson({type:'zhVocab', setKey:'starter', idx:-1})");
  const yg = w.document.querySelector("#ygBox");
  const ygTxt = yg ? yg.textContent : "";
  /* SUA 28/10: hanh vi dung (D1b) da co san — khoi YouGlish khong con du 3 dong trung. */
  check("D1a (da sua theo D1b): khoi YouGlish khong con du ca tieu de + dong trang thai + nut cung noi 'xem nguoi ban dia noi'", !(ygTxt.includes("Video người bản địa nói từ này") && ygTxt.includes("Bấm nút dưới để xem clip người thật nói từ này")), ygTxt.replace(/\s+/g, " ").slice(0, 200));
  check("D1b LAP: gop 3 dong thanh 1 dong hanh dong duy nhat (giu video, xoa ban lap)", !(ygTxt.includes("Video người bản địa nói từ này") && ygTxt.includes("Bấm nút dưới để xem clip người thật nói từ này")), "hien co ca 3 ban tren cung khoi");
  // D2: man On tap — muc den han xuat hien 2 lan tren cung man (muc Den han + muc So)
  const { w: w2 } = loadWindow();
  w2.eval("state.track='zh'; state.trackChosen=true; state.onboardingDone=true; state.zhHard={'starter:0':{kind:'card',han:'\u4f60',pinyin:'n\u01d0',vi:'b\u1ea1n',setKey:'starter',idx:0,fails:1,streak:0,level:0,due:''}}; saveState(); go('review')");
  const doneBtns = qa(w2, "[data-zhhard-done]").filter((b) => b.dataset.zhhardDone === "starter:0");
  /* SUA 28/10: hanh vi dung (D2b) da co san — moi muc chi 1 nut 'Da nho roi'. */
  check("D2a (da sua theo D2b): cung mot muc kho chi co 1 nut 'Da nho roi' tren man On tap", doneBtns.length === 1, "count=" + doneBtns.length);
  check("D2b LAP: moi muc chi xuat hien 1 lan voi 1 bo nut tren man On tap (giu muc Den han, bo ban lap o So)", doneBtns.length === 1, "hien co " + doneBtns.length + " nut cho cung muc");
  // D3: xuyen man — the HSKK day du xuat hien nguyen ven o ca Trang chu va Ban do
  const { w: w3 } = loadWindow();
  w3.eval("state.track='zh'; state.zhEntrySkipped=true; saveState(); go('home')");
  const homeHas = txt(w3, "#app").includes("27 câu");
  w3.eval("go('roadmap')");
  const mapHas = txt(w3, "#app").includes("27 câu");
  /* SUA 28/10 (theo D3b): the day du chi o Ban do, Trang chu chi link gon. */
  check("D3a (da sua theo D3b): the HSKK day du (27 cau) chi o Ban do, khong o Trang chu", !homeHas && mapHas, "home=" + homeHas + " roadmap=" + mapHas);
  check("D3b LAP XUYEN MAN: Trang chu chi giu link gon toi HSKK, ban day du chi o mot noi (Ban do)", !homeHas, "Trang chu hien van chua nguyen the day du");
  // D4: collapseSub — cau dau cua ghi chu dai xuat hien 2 lan trong cung man (tieu de + trong "Xem them")
  const { w: w4 } = loadWindow();
  w4.eval("state.track='zh'; lessonStart=Date.now(); openLesson({type:'zhSpeak', idx:0})");
  const t4 = txt(w4, "#app");
  const sent = "Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn."; // SUA v106: cau dau ghi chu moi sau khi cat tien to nguon
  const n = t4.split(sent).length - 1;
  /* SUA 14/12 v301 U1: cau boilerplate S0 da bo khoi note tat ca bai Noi (thong tin chung ve 1 lan o Tro giup -> Cach tinh diem -> "Diem HSK") nen cau nay khong con tren man Noi: n === 0. */
  check("D4a (da sua theo D4b): cau dau ghi chu chi xuat hien 1 lan trong text man Noi (SUA 14/12 v301 U1: bo note boilerplate khoi bai Noi, cau nay ve 0 lan)", n === 0, "count=" + n);
  check("D4b LAP: mo 'Xem them' thi cau dau chi hien 1 lan (giu ban day du, bo ban tieu de lap) (SUA 14/12 v301 U1: bo note boilerplate khoi bai Noi, cau nay ve 0 lan)", n === 0, "hien co " + n + " ban (luu y: ham collapseSub dung chung ca track Anh, sua can doi chieu Anh)");
  // D4c (SUA 14/12 v301 U1): collapseSub van phai duoc kiem — chuyen sang bai Nghe con ghi chu dai (zhListen idx17 s5-listen-datve, note 188 ky tu).
  const { w: w5 } = loadWindow();
  w5.eval("state.track='zh'; lessonStart=Date.now(); openLesson({type:'zhListen', idx:17})");
  const t5 = txt(w5, "#app");
  const note17 = w5.eval("ZH_LISTENING[17].note") || "";
  const head60 = note17.slice(0, 60);
  const nHead = head60 ? t5.split(head60).length - 1 : -1;
  check("D4c collapseSub van hoat dong o bai Nghe (ghi chu dai chi hien dau 1 lan + nut Xem tiep phan giai thich) (SUA 14/12 v301 U1: cau boilerplate S0 bo khoi bai Noi, collapseSub kiem o bai Nghe idx17)", nHead === 1 && t5.includes("Xem tiếp phần giải thích"), "head60=" + nHead + " xemTiep=" + t5.includes("Xem tiếp phần giải thích"));
  finish();
}
main();
