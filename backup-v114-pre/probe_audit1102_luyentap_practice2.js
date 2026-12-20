// Audit 02/11 - follow-up: EN search that, home trung lap, native full text (READ-ONLY).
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
function openAllDetails(w) { w.document.querySelectorAll("details").forEach(d => { d.open = true; }); }
function visVocab(w) {
  return [...w.document.querySelectorAll("[data-vocabset]")].filter(b => {
    if (b.style && b.style.display === "none") return false;
    let e = b.parentElement;
    while (e) { if (e.tagName === "DETAILS" && !e.open) return false; if (e.style && e.style.display === "none") return false; e = e.parentElement; }
    return true;
  }).length;
}
console.log("== 1b. EN search: mo het details roi moi dem ==");
{
  const w = loadWindow();
  ev(w, "go('practice')");
  openAllDetails(w);
  console.log("  truoc khi go: nut hien = " + visVocab(w) + " / tong " + w.document.querySelectorAll("[data-vocabset]").length);
  const inp = w.document.querySelector("#enVocabSearch");
  const fire = (v) => { inp.value = v; try { inp.dispatchEvent(new w.window.Event("input", { bubbles: true })); } catch (e) {} try { inp.dispatchEvent(new w.window.Event("keyup", { bubbles: true })); } catch (e) {} };
  fire("zzzzkhongco");
  console.log("  sau go tu khoa la: nut hien = " + visVocab(w));
  fire("");
  console.log("  sau xoa query: nut hien = " + visVocab(w));
  fire("lớp học");
  console.log("  sau go 'lớp học': nut hien = " + visVocab(w));
}
console.log("== 1c. TC search (doi chung, cung cach dem) ==");
{
  const w = loadWindow();
  ev(w, 'chooseLandingTrack("tc"); go("practice")');
  openAllDetails(w);
  const inp = w.document.querySelector("#tcVocabSearch");
  console.log("  #tcVocabSearch: " + (inp ? "CO" : "KHONG"));
  if (inp) {
    const fire = (v) => { inp.value = v; try { inp.dispatchEvent(new w.window.Event("input", { bubbles: true })); } catch (e) {} };
    const visTc = () => [...w.document.querySelectorAll("[data-tcvocab], [data-vocabset]")].filter(b => b.style.display !== "none").length;
    console.log("  truoc khi go: nut hien = " + visTc());
    fire("zzzzkhongco"); console.log("  sau go la: " + visTc());
    fire(""); console.log("  sau xoa: " + visTc());
  }
}
console.log("== 4b. Home: trung lap khi co muc den han vs khong ==");
{
  const w = loadWindow();
  ev(w, "var t = todayStr(); state.hard = {k1:{q:'Cau sai', lesson:'Bai', level:2, streak:0, fails:1, due:t}}; state.cards = {'s0:0':{box:2, due:t}};");
  ev(w, "go('home')");
  const t = txt(w.document.querySelector("#app"));
  const nOn = (t.match(/Ôn 2 mục đến hạn/g) || []).length;
  console.log("  CO muc den han: chuoi 'Ôn 2 mục đến hạn' xuat hien " + nOn + " lan tren home");
  const w2 = loadWindow();
  ev(w2, "go('home')");
  const t2 = txt(w2.document.querySelector("#app"));
  const nextT = w2.document.querySelector("#nextCard") ? txt(w2.document.querySelector("#nextCard")).slice(0, 80) : "KHONG";
  console.log("  KHONG muc den han: #nextCard = " + nextT);
  const m2 = t2.match(/VIỆC HÔM NAY[\s\S]{0,400}/);
  console.log("  VIEC HOM NAY (khong den han): " + (m2 ? m2[0].slice(0, 400) : "KHONG"));
}
console.log("== 5b. Native: toan van co 'dang nhap' khong ==");
{
  const w = loadWindow();
  ev(w, "go('native')");
  const t = txt(w.document.querySelector("#app"));
  console.log("  'đăng nhập' (khong phan biet hoa): " + (/đăng nhập/i.test(t) ? "CO" : "KHONG"));
  console.log("  'tài khoản': " + (/tài khoản/i.test(t) ? "CO" : "KHONG"));
  console.log("  'khách': " + (/khách/i.test(t) ? "CO" : "KHONG"));
  console.log("  'không chấm điểm': " + (/không chấm điểm/i.test(t) ? "CO" : "KHONG"));
  console.log("  'không phải người thật': " + (/không phải người thật/i.test(t) ? "CO" : "KHONG"));
  const idx = t.toLowerCase().indexOf("đăng nhập");
  console.log("  ngu canh dang nhap: " + (idx >= 0 ? t.slice(Math.max(0, idx - 60), idx + 80) : "KHONG CO"));
  console.log("  nut tren trang native: " + JSON.stringify([...w.document.querySelectorAll("#app button")].slice(0, 12).map(b => txt(b).slice(0, 45))));
}
console.log("PROBE PRACTICE2 DONE");
process.exit(0);
