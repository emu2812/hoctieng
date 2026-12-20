// Audit 02/11 - follow-up: merge dung dang, box5, buoi on tron, nhan cham, home trung lap (READ-ONLY).
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
const txt = (el) => (el.textContent || "").replace(/\s+/g, " ").trim();
const ev = (w, c) => w.eval(c);

console.log("== F1. Merge dung dang tra ve {state, report} ==");
{
  const w = loadWindow();
  const r = ev(w, `JSON.stringify((function(){
    var g = {xp:100, tcMockTests:[{at:'2026-11-01T00:00:00Z', l:200, r:150, est:'A'}], tpMockTests:[], hard:{}, cards:{}};
    var a = {xp:50, tcMockTests:[{at:'2026-11-01T00:00:00Z', l:200, r:150, est:'A'}], tpMockTests:[], hard:{}, cards:{}};
    var m = mergeGuestIntoAccount(g, a);
    return {xp: m.state.xp, xpTotal: m.report.xpTotal, tcLen: m.state.tcMockTests.length, note: m.report.note};
  })())`);
  console.log("  gop khach 100 + tk 50, cung moc TC: " + r + " (ky vong xp 150, tcLen 1)");
  const r2 = ev(w, `JSON.stringify((function(){
    var g = {xp:0, tcMockTests:[{at:'2026-11-01T00:00:00Z', l:200, r:150, est:'A'}], tpMockTests:[], hard:{}, cards:{}};
    var a = {xp:0, tcMockTests:[{at:'2026-11-02T00:00:00Z', l:200, r:160, est:'B'}], tpMockTests:[], hard:{}, cards:{}};
    return mergeGuestIntoAccount(g, a).state.tcMockTests.length;
  })())`);
  console.log("  2 moc khac at: tcLen = " + r2 + " (ky vong 2)");
}
console.log("== F2. The box 5 den han co hien khong (loc box<5) ==");
{
  const w = loadWindow();
  ev(w, "var t = todayStr(); state.cards = {'s0:1':{box:5, due:t}};");
  ev(w, "go('review')");
  const t = txt(w.document.querySelector("#app"));
  console.log("  chi co the box5 den han: hien 'The den han'? " + (/Thẻ đến hạn/.test(t) ? "CO" : "KHONG (loc box<5, da thuoc han)"));
  const w2 = loadWindow();
  ev(w2, "var t = todayStr(); state.cards = {'s0:1':{box:4, due:t}};");
  ev(w2, "go('review')");
  const t2 = txt(w2.document.querySelector("#app"));
  console.log("  doi chung the box4 den han: hien 'The den han'? " + (/Thẻ đến hạn/.test(t2) ? "CO" : "KHONG"));
}
console.log("== F3. Bam 'Bat dau buoi on' khi chi 1 muc ==");
{
  const w = loadWindow();
  ev(w, "state.hard = {k1:{q:'Cau sai', lesson:'Bai', level:2, streak:0, fails:1, due:todayStr()}};");
  ev(w, "go('review')");
  const btn = [...w.document.querySelectorAll("#app button")].find(b => /Bắt đầu buổi ôn/.test(txt(b)));
  console.log("  nut Bat dau buoi on: " + (btn ? "CO" : "KHONG"));
  if (btn) { try { btn.click(); } catch (e) { console.log("  click err " + e.message); } }
  const t = txt(w.document.querySelector("#app"));
  console.log("  sau bam: co 'Chua du muc de tron'? " + (/Chưa đủ mục để trộn/.test(t) ? "CO" : "KHONG"));
  console.log("  sau bam: co cau cu 'khong con muc nao'? " + (/không còn mục nào/.test(t) ? "CO (CHUA SUA)" : "KHONG"));
  console.log("  man sau bam (300): " + t.slice(0, 300));
}
console.log("== F4. Nhan cham Noi/Viet tren Cua toi khi co ket qua ==");
{
  const w = loadWindow();
  ev(w, "state.writingAttempts = {w1:{band:6.0, ai:true}}; state.skillDone = {}; state.mockTests = [];");
  ev(w, "go('mine')");
  const t = txt(w.document.querySelector("#app"));
  console.log("  co 'Máy ước lượng'? " + (/Máy ước lượng/i.test(t) ? "CO" : "KHONG"));
  console.log("  co 'Tự đánh giá'? " + (/Tự đánh giá/i.test(t) ? "CO" : "KHONG"));
  const idx = t.indexOf("Máy ước lượng");
  console.log("  ngu canh: " + (idx >= 0 ? t.slice(Math.max(0, idx - 60), idx + 60) : "KHONG"));
}
console.log("== F5. Home khi co mockPending ==");
{
  const w = loadWindow();
  ev(w, "state.mockPending = {stage:'done', overall:6.5};");
  ev(w, "go('home')");
  const t = txt(w.document.querySelector("#app"));
  console.log("  home co 'cho cham'? " + (/chờ chấm/i.test(t) ? "CO" : "KHONG"));
  const idx = t.toLowerCase().indexOf("chờ chấm");
  console.log("  ngu canh: " + (idx >= 0 ? t.slice(Math.max(0, idx - 60), idx + 60) : "KHONG"));
}
console.log("== F6. Home trung lap: 3 lan 'On 2 muc den han' o dau ==");
{
  const w = loadWindow();
  ev(w, "var t = todayStr(); state.hard = {k1:{q:'Cau sai', lesson:'Bai', level:2, streak:0, fails:1, due:t}}; state.cards = {'s0:0':{box:2, due:t}};");
  ev(w, "go('home')");
  const app = w.document.querySelector("#app");
  const walker = w.document.createTreeWalker(app, 4);
  let n = 0; const hits = [];
  while (walker.nextNode()) {
    const nd = walker.currentNode;
    if (nd.nodeValue && /Ôn 2 mục đến hạn/.test(nd.nodeValue)) {
      let el = nd.parentElement;
      let tag = el ? el.tagName + (el.id ? "#" + el.id : "") + (el.className ? "." + String(el.className).split(" ").join(".") : "") : "?";
      hits.push(tag); n++;
    }
  }
  console.log("  so text node chua chuoi: " + n);
  console.log("  container: " + JSON.stringify(hits));
}
console.log("== F7. Home khong den han NHUNG co tien trinh: nextCard vs VIEC ==");
{
  const w = loadWindow();
  ev(w, "state.xp = 120; state.progress = {classroom: true};");
  ev(w, "go('home')");
  const app = w.document.querySelector("#app");
  const nc = w.document.querySelector("#nextCard");
  console.log("  #nextCard: " + (nc ? txt(nc).slice(0, 100) : "KHONG"));
  const t = txt(app);
  const m = t.match(/VIỆC HÔM NAY[\s\S]{0,400}/);
  console.log("  VIEC HOM NAY: " + (m ? m[0].slice(0, 400) : "KHONG"));
  const learnTitle = "hiểu và nói 20 từ dùng trong lớp học";
  const inNext = nc ? txt(nc).indexOf(learnTitle) >= 0 : false;
  const inViec = m ? m[0].indexOf(learnTitle) >= 0 : false;
  console.log("  buoc hoc 'hieu va noi 20 tu' o nextCard? " + inNext + "; o VIEC? " + inViec);
}
console.log("PROBE REVIEW2 DONE");
process.exit(0);
