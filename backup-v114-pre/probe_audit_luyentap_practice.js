// Audit Luyen tap + Man chinh (chi doc + probe, KHONG sua file web).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_audit_luyentap_practice.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let FAIL = 0;
function check(name, ok, extra) { if (ok) console.log("  OK " + name); else { FAIL++; console.log("  FAIL " + name, extra || ""); } }
function note(name, val) { console.log("  NOTE " + name + ": " + val); }
const qa = (w, s) => [...w.document.querySelectorAll(s)];
const ev = (w, code) => w.eval(code);
function loadWindow(seed) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seed || { xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}

console.log("== Luyen tap EN: co phai cho tra cuu khong ==");
{
  const w = loadWindow();
  ev(w, "go('practice')");
  const txt = w.document.querySelector("#app").textContent;
  const nextCard = w.document.querySelector("#practiceNextCard");
  note("the TIEP THEO NEN LUYEN", nextCard ? nextCard.textContent.replace(/\s+/g, " ").slice(0, 120) : "KHONG CO");
  note("tab noi 'tra cuu'?", /tra cứu/i.test(txt) ? "CO" : "KHONG");
  note("tab noi 'luyen rieng theo tung ky nang'?", /Luyện riêng theo từng kỹ năng/.test(txt) ? "CO" : "KHONG");
  const searchInp = w.document.querySelector('input[placeholder*="Tìm bộ từ"]');
  check("co o tim kiem bo tu (placeholder Tim bo tu theo chu diem)", !!searchInp, searchInp ? searchInp.id : "khong thay");
  const groups = qa(w, "#app details");
  note("so khoi details tren tab", groups.length);
  // Hanh vi tim kiem: go tu khoa khong khop -> cac nhom an di; xoa -> hien lai
  if (searchInp) {
    const wrapId = searchInp.id.replace(/Search$/, "") || "";
    const visBefore = qa(w, "#app details").filter(d => d.style.display !== "none").length;
    searchInp.value = "zzzzqqq";
    searchInp.dispatchEvent(new w.Event("input", { bubbles: true }));
    const visNoMatch = qa(w, "#app details").filter(d => d.style.display !== "none").length;
    searchInp.value = "";
    searchInp.dispatchEvent(new w.Event("input", { bubbles: true }));
    const visClear = qa(w, "#app details").filter(d => d.style.display !== "none").length;
    note("nhom hien truoc/sau khi go tu khoa la/khi xoa", visBefore + "/" + visNoMatch + "/" + visClear);
    check("tim kiem loc that (tu khoa la lam an nhom, xoa thi hien lai)", visNoMatch < visBefore && visClear === visBefore, "");
  }
  const primaryBtns = qa(w, "#app .btn-primary").map(b => b.textContent.trim());
  note("cac nut chinh (btn-primary) tren tab Luyen tap", JSON.stringify(primaryBtns));
  check("tab Luyen tap co nut 'Theo chang: bam chuong de hoc tiep buoc chua xong' (duong hoc thu 2, khong chi tra cuu)",
    /học tiếp bước chưa xong đầu tiên/.test(txt), "");
}

console.log("== Luyen tap TC: nhom tu + tim kiem ==");
{
  const w = loadWindow();
  const sw = w.document.querySelector('[data-track-switch="tc"]');
  if (sw) sw.click();
  ev(w, "go('practice')");
  const txt = w.document.querySelector("#app").textContent;
  const searchInp = w.document.querySelector('input[placeholder*="Tìm bộ từ"]');
  check("TC co o tim kiem bo tu", !!searchInp, searchInp ? searchInp.id : "khong thay");
  note("TC co chu 'tra cuu'?", /tra cứu/i.test(txt) ? "CO" : "KHONG");
}

console.log("== Man chinh: 1 hanh dong tiep theo? thong tin lap? ==");
{
  const w = loadWindow();
  ev(w, "go('home')");
  const homeTxt = w.document.querySelector("#app").textContent;
  const primaries = qa(w, "#app .btn-primary").map(b => b.textContent.trim());
  note("man chinh (khach moi): nut chinh", JSON.stringify(primaries));
  note("man chinh co khoi VIEC HOM NAY?", /VIỆC HÔM NAY/.test(homeTxt) ? "CO" : "KHONG (fresh -> chi man chao)");
  // Nguoi da co tien trinh: seed 1 buoc xong
  const w2 = loadWindow();
  ev(w2, "state.progress = state.progress || {}; state.xp = 40;");
  ev(w2, "go('home')");
  const t2 = w2.document.querySelector("#app").textContent;
  const p2 = qa(w2, "#app .btn-primary").map(b => b.textContent.trim());
  note("man chinh (da co XP=40): nut chinh", JSON.stringify(p2));
  note("man chinh (da co XP): co khoi VIEC HOM NAY?", /VIỆC HÔM NAY/.test(t2) ? "CO" : "KHONG");
  const xpCount = (t2.match(/XP/g) || []).length;
  note("so lan xuat hien chu 'XP' tren man chinh", xpCount);
  // Man chinh khi co muc den han: seed hard due + card due
  const w3 = loadWindow();
  ev(w3, "var t = todayStr(); state.hard = {k1:{q:'Cau test', lesson:'Bai test', level:2, streak:0, fails:1, due:t}}; state.cards = {'s0:0':{box:2, due:t}};");
  ev(w3, "go('home')");
  const t3 = w3.document.querySelector("#app").textContent;
  note("man chinh (co 2 muc den han): co nhac on?", /đến hạn|Ôn|việc hôm nay/i.test(t3) ? "CO" : "KHONG");
  const spec = w3.document.querySelector("#specToday");
  note("khoi #specToday noi gi", spec ? spec.textContent.replace(/\s+/g, " ").slice(0, 200) : "KHONG CO");
}

console.log(FAIL === 0 ? "PROBE PRACTICE: ALL OK (chi ghi nhan, khong co nghia dat tieu chi)" : "PROBE PRACTICE: " + FAIL + " FAIL");
process.exit(0);
