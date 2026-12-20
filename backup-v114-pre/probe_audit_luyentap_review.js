// Audit On tap / SRS / So loi sai (chi doc + probe, KHONG sua file web).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_audit_luyentap_review.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let FAIL = 0;
function check(name, ok, extra) { if (ok) console.log("  OK " + name); else { FAIL++; console.log("  FAIL " + name, extra || ""); } }
function note(name, val) { console.log("  NOTE " + name + ": " + val); }
const qa = (w, s) => [...w.document.querySelectorAll(s)];
const ev = (w, code) => w.eval(code);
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
function seedDue(w) {
  ev(w, "var t = todayStr(); state.hard = {k1:{q:'Cau test sai', lesson:'Bai test', level:2, streak:1, fails:1, due:t}}; state.cards = {'s0:0':{box:2, due:t}};");
}

console.log("== Tab On tap: hien thi hang doi ==");
{
  const w = loadWindow();
  seedDue(w);
  ev(w, "go('review')");
  const txt = w.document.querySelector("#app").textContent;
  note("co khoi BUOI ON HOM NAY?", /BUỔI ÔN HÔM NAY/.test(txt) ? "CO" : "KHONG");
  note("co khoi Diem yeu cua ban?", /Điểm yếu của bạn/.test(txt) ? "CO" : "KHONG");
  note("co nut Da on xong?", !!w.document.querySelector("[data-hard-ok]") ? "CO" : "KHONG");
  note("co khoi The den han + Nac 2/5?", /Thẻ đến hạn/.test(txt) && /Nấc 2\/5/.test(txt) ? "CO" : "KHONG");
  note("co dong 'on toi khi sua xong'?", /ôn tới khi sửa xong/.test(txt) ? "CO" : "KHONG");
  note("co dong 'Da on xong chi doi ngay, khong tang nac'?", /chỉ dời ngày ôn, không tăng nấc/.test(txt) ? "CO" : "KHONG");
  note("co dong 'Test truoc, hien sau'?", /Test trước, hiện sau/.test(txt) ? "CO" : "KHONG");
}

console.log("== Hanh vi SRS: sai dung ngay, dung 2 lan cach quang ==");
{
  const w = loadWindow();
  seedDue(w);
  const today = ev(w, "todayStr()");
  const tomorrow = ev(w, "addDaysStr(todayStr(), 1)");
  // 1) Sai o muc kho den han: nac GIU NGUYEN, hen mai, streak ve 0
  ev(w, "hardJudge('k1', false)");
  const h1 = ev(w, "JSON.stringify(state.hard.k1)");
  note("sau hardJudge SAI: " + h1, "");
  check("sai muc kho den han: level giu 2, due = mai, streak 0, fails 2",
    ev(w, "state.hard.k1.level") === 2 && ev(w, "state.hard.k1.due") === tomorrow && ev(w, "state.hard.k1.streak") === 0 && ev(w, "state.hard.k1.fails") === 2, h1);
  // 2) Dung lan 1: streak 1, level +1, due +14 (RB_INTERVALS[3])
  ev(w, "state.hard.k1.due = todayStr(); hardJudge('k1', true)");
  const h2 = ev(w, "JSON.stringify(state.hard.k1)");
  note("sau hardJudge DUNG lan 1: " + h2, "");
  check("dung lan 1: streak 1, level 3, due = +14 ngay",
    ev(w, "state.hard.k1.streak") === 1 && ev(w, "state.hard.k1.level") === 3 && ev(w, "state.hard.k1.due") === ev(w, "addDaysStr(todayStr(), 14)"), h2);
  // 3) Dung lan 2 (cach quang: gia due lai ve hom nay): tot nghiep
  ev(w, "state.hard.k1.due = todayStr(); hardJudge('k1', true)");
  check("dung lan 2 cach quang: done = true", ev(w, "state.hard.k1.done") === true, ev(w, "JSON.stringify(state.hard.k1)"));
  // 4) The tu: sai dung ngay giu nac, hen mai
  ev(w, "var r = vocabBoxJudge('s0:0', false, {});");
  check("the sai dung ngay: box giu 2, due mai",
    ev(w, "state.cards['s0:0'].box") === 2 && ev(w, "state.cards['s0:0'].due") === tomorrow, ev(w, "JSON.stringify(state.cards['s0:0'])"));
  // 5) The dung lan dau: box +1
  ev(w, "var r2 = vocabBoxJudge('s0:0', true, {});");
  check("the dung lan dau: box 3", ev(w, "state.cards['s0:0'].box") === 3, ev(w, "JSON.stringify(state.cards['s0:0'])"));
  // 6) Nut Da on xong: chi doi ngay, khong tang nac
  seedDue(w);
  ev(w, "go('review')");
  const btn = w.document.querySelector("[data-hard-ok]");
  const lvBefore = ev(w, "state.hard.k1.level");
  if (btn) btn.click();
  check("bam Da on xong: level khong doi, due doi sang ngay khac",
    ev(w, "state.hard.k1.level") === lvBefore && ev(w, "state.hard.k1.due") !== today, "level=" + ev(w, "state.hard.k1.level") + " due=" + ev(w, "state.hard.k1.due"));
}

console.log("== On tap trong: co duong cut khong ==");
{
  const w = loadWindow();
  ev(w, "go('review')");
  const txt = w.document.querySelector("#app").textContent;
  note("thong bao khi khong co muc den han", /Hôm nay không có mục nào đến hạn/.test(txt) ? "CO" : "KHONG");
  note("co nut Hoc tiep buoc ke tiep?", !!w.document.querySelector("#reviewNextStep") ? "CO" : "KHONG");
  note("co nut Xem lo trinh?", !!w.document.querySelector("#reviewRoadmap") ? "CO" : "KHONG");
}

console.log("== Nhiem vu thuc chien + bang tieu chi tu danh gia ==");
{
  const w = loadWindow();
  ev(w, "go('review')");
  const txt = w.document.querySelector("#app").textContent;
  note("tab On tap co khoi nhiem vu thuc chien?", /thực chiến/i.test(txt) ? "CO (can xem ten khoi)" : "KHONG THAY TU 'thuc chien'");
  ev(w, "go('practice')");
  const ptxt = w.document.querySelector("#app").textContent;
  note("tab Luyen tap co 'nhiem vu thuc chien'?", /thực chiến/i.test(ptxt) ? "CO" : "KHONG");
  note("tab Luyen tap co 'bang tieu chi tu danh gia'?", /tiêu chí tự đánh giá|tự đánh giá theo tiêu chí/i.test(ptxt) ? "CO" : "KHONG");
}

console.log("PROBE REVIEW DONE (FAIL chi dem loi ky thuat probe, khong phai ket luan audit)");
process.exit(0);
