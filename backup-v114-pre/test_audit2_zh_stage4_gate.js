/* AUDIT2 — LOI (tieu chi: CHINH XAC + DE DUNG).
   (a) Ban do ghi chặng 4 "mới có bộ từ, chưa có ngữ pháp/đọc/nghe/nói/nhập vai/viết"
   nhung thuc te chặng 4 DA CO DU: ngữ pháp 6 trạm x6 câu, đọc 4 bài x5 câu, nghe 5
   đoạn x4 câu, nói 6, nhập vai 4, viết 4 (content-new.js, cac muc s4-* push them).
   (b) Cua kiem tra cuoi chang + thi thu chi khoa o TANG NUT (khong co nut chặng 4),
   khong khoa o tang render: mo truc tiep {type:'zhChapterTest',stage:4} du 80% buoc
   thi chay du 30 cau dung cong thuc 10+10+10 (SUA 30/10 dot expand2), qua thi ghi zhChapterTestDone[4]=true +XP;
   mo {type:'zhMock',hsk:4} hien hub thi thu that 10+10+4=24 cau. Test phai FAIL tren
   code hien tai; hanh vi dung: render phai chan chặng 4 (va 1/5/6) bang man "chưa có"
   nhu ban do tuyen bo, khong cho thi/qua/luu moc.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_zh_stage4_gate.js
   Khong sua file that. */

const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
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

function markStage4Done(w) {
  w.eval("state.track='zh'; var seq=zhStageSeq(4); seq.forEach(function(s){ if(s.target.lesson.type==='zhVocab'){ state.zhPos[s.target.lesson.setKey]=999; } else { var k=s.target.lesson.type; var arr={zhGram:ZH_GRAMMAR,zhRead:ZH_READING,zhListen:ZH_LISTENING,zhSpeak:ZH_SPEAK,zhRole:ZH_ROLE,zhWrite:ZH_WRITE}[k]; if(arr) state.zhDone[k+':'+arr[s.target.lesson.idx].id]=true; } }); saveState();");
}
/* SUA 28/10 (dot trung T-V1): kiem tra chang xao dap an luc render — bam theo TEXT
   dap an dung, khong bam theo chi so goc. */
function answerAllCorrect(w) {
  /* SUA 30/10 dot expand2: kiem tra cuoi chang len 30 cau nen vong tra loi 25 -> 30. */
  for (let i = 0; i < 30; i++) {
    const b = qa(w, "[data-zhq]"); if (!b.length) break;
    const qs = w.eval("curLesson.qs"), qi = w.eval("curLesson.qi");
    if (!qs || qi >= qs.length) break;
    const correct = qs[qi].o[qs[qi].a];
    const btn = b.find((x) => (x.textContent || "") === correct);
    if (!btn) throw new Error("khong thay nut dap an dung cau " + (qi + 1));
    btn.click();
    const nx = w.document.querySelector("#zhQuizNext"); if (nx) nx.click(); else break;
  }
}
function main() {
  const { w } = loadWindow();
  /* PHA 3 (probe: chang 4 du bo moi G8 R6 L7 S8 RO6 W6 = 41 muc). B3e/B3f GIU NGUYEN
     (lat co chu y tu pha 2: cong chang 4 da mo theo lenh) — xem bao cao cuoi. */
  check("B3a bang chung: chặng 4 co du phan he (SUA 31/10 dot 17: ngu phap 10/doc 10/nghe 10/noi 10/nhap vai 6/viet 10; cu 9/10/8/8/6/6)", w.eval("ZH_GRAMMAR.filter(function(g){return g.stage===4;}).length") === 10 && w.eval("ZH_READING.filter(function(g){return g.stage===4;}).length") === 10 && w.eval("ZH_LISTENING.filter(function(g){return g.stage===4;}).length") === 10 && w.eval("ZH_SPEAK.filter(function(g){return g.stage===4;}).length") === 10 && w.eval("ZH_ROLE.filter(function(g){return g.stage===4;}).length") === 6 && w.eval("ZH_WRITE.filter(function(g){return g.stage===4;}).length") === 10);
  const map4 = w.eval("zhChapterTestMapHTML(4)");
  check("B3b LOI: ban do chặng 4 KHONG duoc ghi sai 'chưa có ngữ pháp/đọc/nghe/nói/nhập vai/viết'", map4.indexOf("chưa có ngữ pháp") < 0, map4.slice(0, 200));
  check("B3c bang chung: cong thuc kiem tra chặng 4 da du du lieu 10+10+10=30 (SUA 30/10 dot expand2)", w.eval("zhChapterTestQuestions(4).reduce(function(a,p){return a+p.qs.length;},0)") === 30);
  const { w: w3 } = loadWindow();
  markStage4Done(w3);
  check("B3d bang chung: du 80% buoc chặng 4 thi zhChapterTestOpen(4)=true (cua render mo)", w3.eval("zhChapterTestOpen(4)") === true, JSON.stringify(w3.eval("zhChapterTestCount(4)")));
  w3.eval("lessonStart=Date.now(); openLesson({type:'zhChapterTest', stage:4})");
  answerAllCorrect(w3);
  /* SUA 28/10: cong chang 4 da mo theo lenh (cua 80% nhu B3d) — mo truc tiep khi du 80% thi DUOC qua va ghi done. */
  check("B3e (da sua: cong chang 4 mo): mo truc tiep kiem tra chặng 4 khi du 80% thi duoc qua va ghi done", w3.eval("!!(state.zhChapterTestDone||{})[4]") === true, "done4=" + w3.eval("!!(state.zhChapterTestDone||{})[4]"));
  const { w: w4 } = loadWindow();
  w4.eval("state.track='zh'; lessonStart=Date.now(); openLesson({type:'zhMock', hsk:4})");
  const hub = txt(w4, "#app");
  /* SUA 28/10: thi thu HSK4 da mo theo lenh (cung dot mo chang 4-6) — mo truc tiep hien hub thi that. */
  check("B3f (da sua: thi thu HSK4 mo): mo truc tiep thi thu HSK4 hien hub thi that (SUA 30/10 dot expand3: Nghe 32 cau)", hub.includes("Nghe: 32 câu") && hub.includes("Bắt đầu thi thử"), hub.slice(0, 220));
  finish();
}
main();
