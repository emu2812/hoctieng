// Bo sung kiem chung: nut Dang ky, countdown (sua loi probe cu), mockPending tren Man chinh,
// Man chinh co ca nextCard + specToday khong, EN practice sau khi mo details.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const qa = (w, s) => [...w.document.querySelectorAll(s)];
const ev = (w, code) => w.eval(code);
function loadRaw() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  return w;
}
function guest(w) { try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {} }
(async function () {
  console.log("== Dang ky tren man vao ==");
  {
    const w = loadRaw();
    const s = w.document.querySelector("#landSignup");
    console.log("  NOTE #landSignup: " + (s ? s.textContent.trim() : "KHONG CO"));
    const l = w.document.querySelector("#landLogin");
    console.log("  NOTE #landLogin: " + (l ? l.textContent.trim() : "KHONG CO"));
  }
  console.log("== Countdown (ban sua: ghi gia tri ngay luc bam) ==");
  {
    const w = loadRaw(); guest(w);
    ev(w, "go('mine')");
    ev(w, "authForgotCountdown(2)");
    const dis0 = ev(w, "document.querySelector('#accForgot').disabled");
    const txt0 = ev(w, "document.querySelector('#accForgot').textContent");
    const wait0 = ev(w, "document.querySelector('#accForgotWait').textContent");
    console.log("  NOTE ngay sau countdown(2): disabled=" + dis0 + " text=" + txt0 + " wait=" + wait0);
    await new Promise(r => setTimeout(r, 2600));
    const dis1 = ev(w, "document.querySelector('#accForgot').disabled");
    const txt1 = ev(w, "document.querySelector('#accForgot').textContent");
    console.log("  NOTE sau 2.6s: disabled=" + dis1 + " text=" + txt1);
    console.log("  " + (dis0 === true && dis1 === false ? "OK countdown khoa roi mo lai" : "FAIL countdown"));
  }
  console.log("== mockPending + muc den han tren Man chinh ==");
  {
    const w = loadRaw(); guest(w);
    ev(w, "var t = todayStr(); state.hard = {k1:{q:'Cau test', lesson:'Bai test', level:1, streak:0, fails:1, due:t}}; state.mockPending = {milestone:'5.5', listenC:10, listenN:20, readC:8, readN:20};");
    ev(w, "go('home')");
    const t = w.document.querySelector("#app").textContent;
    console.log("  NOTE co 'Thi thu dang cho cham'? " + (/Thi thử đang chờ chấm/.test(t) ? "CO" : "KHONG"));
    console.log("  NOTE co nextCard (Hoc tiep)? " + (!!w.document.querySelector("#nextCard") ? "CO" : "KHONG"));
    console.log("  NOTE co specToday (VIEC HOM NAY)? " + (!!w.document.querySelector("#specToday") ? "CO" : "KHONG"));
    const spec = w.document.querySelector("#specToday");
    if (spec) console.log("  NOTE specToday: " + spec.textContent.replace(/\s+/g, " ").slice(0, 260));
  }
  console.log("== EN practice sau khi mo details 'Theo ky nang' ==");
  {
    const w = loadRaw(); guest(w);
    ev(w, "go('practice')");
    const skill = w.document.querySelector("#ppSkill summary");
    if (skill) skill.click();
    const inp = w.document.querySelector('#ppSkillBody input[placeholder*="Tìm bộ từ"]');
    console.log("  NOTE o tim kiem trong ppSkillBody sau khi mo: " + (inp ? "CO (" + inp.placeholder + ")" : "KHONG CO"));
    const anySearch = qa(w, "#app input[placeholder*='Tìm bộ từ']");
    console.log("  NOTE tong so o tim kiem bo tu tren tab EN: " + anySearch.length);
  }
  console.log("PROBE FIX1 DONE");
  process.exit(0);
})();
