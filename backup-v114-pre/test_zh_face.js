/* 28/10: bai luyen Nhan mat chu track Trung (zhFace) — nhin chu Han (khong
   pinyin) roi chon nghia, va nguoc lai; dap an nhieu tu that cung bo; sai
   vao So loi sai; sau khi tra loi moi hien pinyin + nut nghe. */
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
let total = 0, fails = 0;
function check(name, ok, info) { total++; if (ok) console.log("PASS " + name); else { fails++; console.log("FAIL " + name + (info ? " | " + info : "")); } }
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  return { dom, w };
}
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function guestZh(w) {
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  w.document.querySelector('[data-track-switch="zh"]').click();
}
function openFace(w, setKey) { w.eval("openLesson({type:'zhFace', setKey:'" + setKey + "'})"); }

/* A: tab Luyen tap co the Nhan mat chu + du bo */
{
  const { w } = loadWindow();
  guestZh(w);
  w.eval("go('practice')");
  const sel = w.document.querySelector("#zhFaceSet");
  const opts = sel ? [...sel.options].map((o) => o.value) : [];
  check("A1 tab Luyen tap track Trung co the Nhan mat chu + nut Bat dau luyen", !!sel && !!w.document.querySelector("#zhFaceStartBtn"));
  check("A2 select du 272 bo (SUA 30/10 dot expand10: starter + 228 zhVocab; SUA 02/11 dot (e1): starter + 237 zhVocab; SUA 03/11 dot (e2): starter + 271 zhVocab)", opts.length === 272 && opts[0] === "starter", "n=" + opts.length + " first=" + opts[0]);
}

/* B: moi bo deu sinh duoc cau hoi, dap an that + phan biet */
{
  const { w } = loadWindow();
  guestZh(w);
  const report = w.eval(`(function () {
    var out = [];
    [zhSetByKey("starter")].concat(zhStageSets(1), zhStageSets(2), zhStageSets(3), zhStageSets(4), zhStageSets(5), zhStageSets(6)).forEach(function (d) {
      var items = zhFaceItems(d.key);
      var bad = items.filter(function (it) { return it.o.length !== 4 || new Set(it.o).size !== 4 || it.o[it.a] === undefined; });
      out.push(d.key + ":" + items.length + (bad.length ? ":BAD" + bad.length : ""));
    });
    return out.join(" ");
  })()`);
  const badSets = report.split(" ").filter((r) => r.includes("BAD"));
  const emptySets = report.split(" ").filter((r) => /:0$/.test(r));
  check("B1 moi bo deu co cau hoi (khong bo rong), dap an 4 cai phan biet", badSets.length === 0 && emptySets.length === 0, report.slice(0, 300));
  const starterN = w.eval("zhFaceItems('starter').length");
  check("B2 mot luot toi da 10 cau", starterN === 10, "starter=" + starterN);
}

/* C: cau han->nghia: truoc khi tra loi KHONG hien pinyin; sau khi sai hien pinyin + vao So loi sai */
{
  const { w } = loadWindow();
  guestZh(w);
  openFace(w, "starter");
  const it0 = w.eval("curLesson.items[0]");
  const app0 = txt(w, "#app") || "";
  const opts0 = qa(w, "[data-face]").map((b) => (b.textContent || "").trim());
  check("C1 cau dau co 4 dap an phan biet, dap an dung co mat", opts0.length === 4 && new Set(opts0).size === 4 && opts0.indexOf(it0.o[it0.a]) >= 0, JSON.stringify(opts0));
  check("C2 truoc khi tra loi khong hien pinyin (chi hien mat chu / nghia)", it0.py ? !app0.includes(it0.py) : true, "dir=" + it0.dir + " py=" + it0.py);
  const wrongIdx = (it0.a + 1) % 4;
  const wrongBtn = qa(w, "[data-face]")[wrongIdx];
  const errBefore = w.eval("(state.zhErrs || state.zhErrors || []).length");
  if (wrongBtn) wrongBtn.click();
  const appAfter = txt(w, "#app") || "";
  check("C3 tra loi sai: hien pinyin + dap an dung, co nut Tiep tuc", appAfter.includes(it0.py) && appAfter.includes(it0.o[it0.a]) && !!w.document.querySelector("#zhFaceNext"), "py=" + it0.py);
  const errAfter = w.eval("JSON.stringify(state).includes('zhFace:starter')");
  check("C4 tra loi sai vao So loi sai (state co zhFace:starter)", !!errAfter, "before=" + errBefore);
  const nx = w.document.querySelector("#zhFaceNext");
  if (nx) nx.click();
  check("C5 bam Tiep tuc sang cau 2", w.eval("curLesson.qi") === 1);
}

/* D: tra loi dung +10, het luot co tong ket + the Buoc tiep theo (chi 1 nut chinh) */
{
  const { w } = loadWindow();
  guestZh(w);
  openFace(w, "starter");
  let guard = 0;
  while (w.eval("curLesson.qi") < w.eval("curLesson.items.length") && guard++ < 30) {
    const it = w.eval("curLesson.items[curLesson.qi]");
    const btn = qa(w, "[data-face]")[it.a];
    if (!btn) break;
    btn.click();
    const nx = w.document.querySelector("#zhFaceNext");
    if (nx) nx.click(); else break;
  }
  const app = txt(w, "#app") || "";
  const prims = qa(w, ".btn-primary").map((b) => (b.textContent || "").trim());
  check("D1 het luot: tong ket 'Luyen xong!' + dung 10/10", app.includes("Luyện xong!") && app.includes("10/10"), app.slice(0, 200));
  check("D2 tong ket co the Buoc tiep theo, chi 1 nut chinh (khong trung thanh duoi)", !!w.document.querySelector("#zhNextStepBtn") && !w.document.querySelector("#btnNextStep") && prims.length === 1, JSON.stringify(prims));
  const rb = w.document.querySelector("#btnRedo");
  if (rb) rb.click();
  check("D3 bam Lam lai: luot moi bat dau lai tu cau 1", w.eval("curLesson.qi") === 0 && w.eval("curLesson.score") === 0);
}

/* E: man hoc xong bo tu co nut luyen nhan mat chu (nut phu) + the Buoc tiep theo van la nut chinh duy nhat */
{
  const { w } = loadWindow();
  guestZh(w);
  w.eval("state.zhPos['starter'] = 999; render();");
  w.eval("openLesson({type:'zhVocab', setKey:'starter'})");
  const app = txt(w, "#app") || "";
  const prims = qa(w, ".btn-primary").map((b) => (b.textContent || "").trim());
  check("E1 man hoc xong bo tu: co nut 'Luyen nhan mat chu bo nay' (nut phu)", !!w.document.querySelector("#zhFaceBtn"));
  check("E2 the Buoc tiep theo van la nut chinh duy nhat", prims.length === 1 && prims[0].indexOf("Học tiếp:") === 0, JSON.stringify(prims));
  const fb = w.document.querySelector("#zhFaceBtn");
  if (fb) fb.click();
  check("E3 bam nut luyen: mo dung bai luyen cua bo starter", w.eval("curLesson.type") === "zhFace" && w.eval("curLesson.setKey") === "starter");
}

console.log("\nTỔNG: PASS " + (total - fails) + " / FAIL " + fails);
process.exit(fails ? 1 : 0);
