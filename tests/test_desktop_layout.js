// Test bo cuc desktop chung (25/10/2026): bai hoc 2 cot tren desktop,
// mobile 1 cot, khong thu hep phat am dot 3.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok) { total++; if (!ok) { fails++; console.log("FAIL:", name); } else { console.log("PASS:", name); } }

function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  return { w, html };
}

async function main() {
  const { w, html } = loadWindow();
  const doc = w.document;
  const app = doc.querySelector("#app");
  const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];

  // T1: boc truc tiep mot man bai hoc gia lap.
  app.innerHTML = '<div class="lessonframe"><div class="row"><button class="btn" id="btnBack">← Quay lại</button></div></div>'
    + '<div class="qblock"><p>Day la mot doan van dai de kiem tra chieu rong cot chinh khong bi keo qua dai khi doc tren man hinh lon.</p><button class="btn btn-primary" id="ctaBtn">Phát âm</button></div>'
    + '<div class="qblock"><p>Khoi thu hai.</p></div>';
  w.eval("applyLessonLayout(document.querySelector('#app'))");
  check("T1a app co class lesson-view sau khi boc", app.classList.contains("lesson-view"));
  check("T1b co .lesson-main chua 2 qblock", !!app.querySelector(".lesson-main") && app.querySelectorAll(".lesson-main .qblock").length === 2);
  check("T1c lessonframe van o dau, khong bi boc vao main", app.firstElementChild.classList.contains("lessonframe"));
  check("T1d dot khu lap 26/10: khong con .lesson-side (nut Dieu huong lap tabBar da bo)", !app.querySelector(".lesson-side") && !app.querySelector("#sideRoadmap") && !app.querySelector("#sideReview"));
  check("T1d2 sau khi boc, toan man chi co dung 1 nut Quay lai (o lessonframe)", [...app.querySelectorAll("button")].filter(b => b.textContent.trim() === "← Quay lại").length === 1);
  check("T1e nut CTA/Nop/Phat am van nam trong cot chinh, khong bi chuyen sang cot phu", !!app.querySelector(".lesson-main #ctaBtn") && !app.querySelector(".lesson-side #ctaBtn"));
  check("T1f cot phu khong chua nut CTA chinh cua bai", !app.querySelector(".lesson-side .btn-primary"));

  // T2: man khong co lessonframe thi khong boc, khong vo.
  app.innerHTML = '<div class="qblock"><p>Chi co noi dung, khong co khung bai hoc.</p></div>';
  w.eval("applyLessonLayout(document.querySelector('#app'))");
  check("T2a khong co lessonframe thi khong them lesson-view", !app.classList.contains("lesson-view") && !app.querySelector(".lesson-main"));

  // T3: CSS — hai cot chi trong media desktop, mobile mac dinh 1 cot.
  check("T3a khong con CSS chet .lesson-side (v170 L3: da go; cot phai con lai la .bento-side)", !/\.lesson-side/.test(css));
  const media1200 = css.match(/@media \(min-width:1200px\)\{[^}]*lesson-view[^}]*\}/);
  check("T3b quy tac grid 2 cot nam trong @media min-width:1200px", !!media1200);
  check("T3c dot khu lap 26/10: man bai hoc 1 cot toi da 820px, khoang cach 24px (khong con cot phu)", /grid-template-columns:minmax\(0,820px\);gap:24px/.test(css));
  check("T3d grid chi bat khi co .lesson-main (man tu ve lai thi roi ve 1 cot)", /#app\.lesson-view:has\(>\.lesson-main\)\{display:grid/.test(css));
  check("T3e khong co quy tac grid ngoai media desktop", (() => {
    const idxGrid = css.indexOf("display:grid");
    const idxMedia = css.indexOf("@media (min-width:1200px){#app.lesson-view");
    return idxGrid > 0 && idxMedia > 0 && idxGrid >= idxMedia;
  })());

  // T4: so phat am dot 3 giu nguyen, khong thu hep.
  check("T4a .wrap desktop van min(1360px,94vw) padding ngang 24px", css.includes("@media (min-width:1200px){.wrap{max-width:min(1360px,94vw);padding:12px 24px 96px}}"));
  check("T4b chu trong qblock van gioi han 820px", css.includes(".qblock p{max-width:820px}"));

  // T5: duong render that — mo bai tu vung qua renderLesson.
  const w2 = loadWindow().w;
  const ok = w2.eval(`(function(){ try {
    curLesson = { type: "vocab", step: { id: "vocab:0", type: "Từ vựng", title: "Bộ kiểm tra" }, setIdx: 0 };
    render();
    var a = document.querySelector("#app");
    return !!(a && a.classList.contains("lesson-view") && a.querySelector(".lesson-main") && !a.querySelector(".lesson-side") && a.querySelector(".vocab-layout"));
  } catch (e) { return "ERR:" + e.message; } })()`);
  check("T5a mo bai tu vung qua render() thi co lesson-view + lesson-main, KHONG con lesson-side, the tu tu co bo cuc 2 cot rieng (.vocab-layout)", ok === true, ok);

  // T6: roi khoi bai hoc thi go class, tab khac khong bi grid.
  const ok6 = w2.eval(`(function(){ try {
    curLesson = null; go("home");
    var a = document.querySelector("#app");
    return !a.classList.contains("lesson-view");
  } catch (e) { return "ERR:" + e.message; } })()`);
  check("T6a ve tab Hoc thi go lesson-view", ok6 === true, ok6);

  console.log("\n== TỔNG DESKTOP LAYOUT: " + (total - fails) + " PASS / " + fails + " FAIL / " + total + " ==");
  process.exit(fails ? 1 : 0);
}
main();
