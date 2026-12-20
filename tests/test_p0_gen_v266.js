/* test_p0_gen_v266.js — SP-1 (NG-3): kiểm chính bộ sinh, không chỉ đầu ra.
   Bộ sinh v266 W4 (scratch-v266/opt4_gen.js) là IIFE chạy 1 lần lúc tải: thêm lựa chọn thứ 4
   cho câu TC_LISTEN part 1/3/4 + TC_READ part 5/6/7 đang có đúng 3 lựa chọn; Part 2 giữ 3
   theo đúng format ETS. Đã chạy 29/11/2026 (600 câu, 0 failures); các lỗi hệ thống của nó
   (timeSane, dayTime, wordForm...) đã sửa trong chính file bộ sinh.
   Bộ sinh KHÔNG được app nạp lúc chạy (grep runtime = 0 hit) — đầu ra của nó đã nằm trong
   content-new.js. Test này: (a) unit-test trực tiếp các hàm sinh (timeSane/numTweak/dayTime)
   trên dữ liệu tổng hợp; (b) chạy end-to-end IIFE trên dữ liệu TC tổng hợp 3 lựa chọn;
   (c) chốt chặn hồi quy: dữ liệu TC hiện tại đủ 4 lựa chọn (trừ Part 2 = 3); (d) bộ sinh
   không được nạp bởi app. LƯU Ý PHẠM VI: 1.844 câu quiz ngữ pháp TP 3 lựa chọn KHÔNG do
   bộ sinh này sinh ra — đó là vấn đề dữ liệu riêng, cổng P0-3 (Q1) đã chặn (Đợt B sửa).
   Chạy: cd ~/workspace/ielts-rebuild && node test_p0_gen_v266.js
   Fixture: P0_GEN_FIXTURE=bad-timesane — nới lỏng timeSane trong bộ nhớ ("giờ sáng" tới 23)
   để chứng minh test phát hiện được validator hỏng (các check giờ không hợp lệ phải FAIL). */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const FIXTURE = process.env.P0_GEN_FIXTURE || "";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : String(extra).slice(0, 500)); } else { console.log("PASS:", name); } }

let genSrc = fs.readFileSync(path.join(DIR, "scratch-v266", "opt4_gen.js"), "utf8");
if (FIXTURE === "bad-timesane") {
  genSrc = genSrc.replace("parseInt(m[1], 10) > 11", "parseInt(m[1], 10) > 23");
  console.log("FIXTURE bad-timesane: nới lỏng timeSane 'giờ sáng' 1-11 -> 1-23 trong bộ nhớ");
}
/* Bóc IIFE để unit-test hàm sinh: lấy phần thân giữa "(function () {" đầu tiên và "})();"
   cuối cùng (file có comment đầu nên không dùng neo ^$). */
const iifeStart = genSrc.indexOf("(function () {");
const iifeEnd = genSrc.lastIndexOf("})();");
if (iifeStart < 0 || iifeEnd < 0) { console.log("GEN LOAD FAIL: khong tim thay IIFE wrapper"); process.exit(1); }
const body = genSrc.slice(iifeStart + "(function () {".length, iifeEnd);
const ctx = { window: {}, console, TC_LISTEN: [], TC_READ: [] };
vm.createContext(ctx);
try {
  vm.runInNewContext(body + "\n;window.__GEN_TEST__ = { timeSane: timeSane, numTweak: numTweak, dayTime: dayTime, wordForm: wordForm, ok: ok };", ctx);
  console.log("GEN LOAD OK");
} catch (e) { console.log("GEN LOAD FAIL:", e.message); process.exit(1); }
const G = ctx.window.__GEN_TEST__;
const BANNED_OPTS = ["musting", "maying", "mays", "is be", "was be"];

/* ---------- (a) unit-test timeSane ---------- */
check("gen timeSane: 'Từ 8 đến 10 giờ' hợp lệ", G.timeSane("Từ 8 đến 10 giờ") === true);
check("gen timeSane: 'Từ 10 đến 8 giờ' vô lý (X>=Y)", G.timeSane("Từ 10 đến 8 giờ") === false);
check("gen timeSane: '9 giờ sáng' hợp lệ", G.timeSane("9 giờ sáng") === true);
check("gen timeSane: '13 giờ sáng' vô lý (sáng 1-11)", G.timeSane("13 giờ sáng") === false);
check("gen timeSane: '11 giờ chiều' vô lý (chiều 12-18)", G.timeSane("11 giờ chiều") === false);
check("gen timeSane: '15 giờ chiều' hợp lệ", G.timeSane("15 giờ chiều") === true);
check("gen timeSane: '17 giờ tối' vô lý (tối 18-23)", G.timeSane("17 giờ tối") === false);
check("gen timeSane: '20 giờ tối' hợp lệ", G.timeSane("20 giờ tối") === true);
check("gen timeSane: chuỗi không chứa giờ thì qua", G.timeSane("Hello world") === true);

/* ---------- (a) unit-test numTweak / dayTime ---------- */
const nt = G.numTweak(["9 giờ sáng.", "10 giờ sáng.", "8 giờ sáng."], "9 giờ sáng.", 0, 3);
check("gen numTweak: sinh được lựa chọn giờ hợp lệ, không trùng", typeof nt === "string" && G.timeSane(nt) && ["9 giờ sáng.", "10 giờ sáng.", "8 giờ sáng."].indexOf(nt) < 0, "gen=" + nt);
const nt2 = G.numTweak(["11 giờ sáng.", "12 giờ sáng.", "10 giờ sáng."], "11 giờ sáng.", 0, 3);
check("gen numTweak: không sinh được giờ hợp lệ thì trả null (không bịa giờ sai)", nt2 === null, "gen=" + nt2);
const dt = G.dayTime(["Sáng thứ Hai.", "Sáng thứ Ba.", "Sáng thứ Tư."], "Sáng thứ Hai.", 5);
check("gen dayTime: sinh được ngày/buổi không trùng", typeof dt === "string" && ["Sáng thứ Hai.", "Sáng thứ Ba.", "Sáng thứ Tư."].indexOf(dt) < 0, "gen=" + dt);
check("gen dayTime: lựa chọn sinh ra là ngày trong DAYS hoặc buổi + ngày", typeof dt === "string" && /^(Sáng|Chiều|Tối) (thứ (Hai|Ba|Tư|Năm|Sáu|Bảy)|Chủ nhật)\.|^(thứ (Hai|Ba|Tư|Năm|Sáu|Bảy)|Chủ nhật)\.$/.test(dt), "gen=" + dt);

/* ---------- (b) end-to-end: chạy IIFE trên dữ liệu TC tổng hợp ---------- */
const synthListen = [
  { part: 1, script: "A man is here.", qs: [{ q: "Q1", o: ["9 giờ sáng.", "10 giờ sáng.", "8 giờ sáng."], a: 0, why: "x" }] },
  { part: 2, script: "When? At 2 p.m.", qs: [{ q: "Q2", o: ["Lúc 1 giờ.", "Lúc 2 giờ.", "Lúc 3 giờ."], a: 1, why: "x" }] },
  { part: 3, script: "Talk.", qs: [{ q: "Q3", o: ["Sáng thứ Hai.", "Sáng thứ Ba.", "Sáng thứ Tư."], a: 0, why: "x" }] },
  { part: 3, script: "Talk2.", qs: [{ q: "Q4", o: ["Cùng một lựa chọn.", "Cùng một lựa chọn.", "Cùng một lựa chọn."], a: 0, why: "x" }] },
];
const synthRead = [
  { part: 5, qs: [{ q: "Q5", o: ["register", "registers", "registered"], a: 0, why: "x" }] },
  { part: 6, qs: [{ q: "Q6", o: ["more careful", "most careful", "careful"], a: 2, why: "x" }] },
];
const ctx2 = { window: {}, TC_LISTEN: synthListen, TC_READ: synthRead, console };
vm.createContext(ctx2);
try { vm.runInNewContext(genSrc, ctx2); } catch (e) { console.log("GEN E2E LOAD FAIL:", e.message); process.exit(1); }
const stats = ctx2.window.__TC_OPT4_STATS, list = ctx2.window.__TC_OPT4_LIST;
check("gen e2e: câu P1 3 lựa chọn thành 4", synthListen[0].qs[0].o.length === 4, JSON.stringify(synthListen[0].qs[0].o));
check("gen e2e: đáp án đúng được giữ (a vẫn trỏ đúng đáp án)", synthListen[0].qs[0].o[synthListen[0].qs[0].a] === "9 giờ sáng.", JSON.stringify(synthListen[0].qs[0].o));
check("gen e2e: không trùng lựa chọn trong câu đã sinh", new Set(synthListen[0].qs[0].o.map(s => String(s).toLowerCase())).size === 4);
check("gen e2e: câu Part 2 GIỮ 3 lựa chọn (đúng ETS)", synthListen[1].qs[0].o.length === 3, JSON.stringify(synthListen[1].qs[0].o));
check("gen e2e: câu P3 ngày/buổi thành 4", synthListen[2].qs[0].o.length === 4, JSON.stringify(synthListen[2].qs[0].o));
check("gen e2e: câu P5/P6 thành 4", synthRead[0].qs[0].o.length === 4 && synthRead[1].qs[0].o.length === 4,
  JSON.stringify(synthRead[0].qs[0].o) + " / " + JSON.stringify(synthRead[1].qs[0].o));
check("gen e2e: 0 lựa chọn sinh ra là chuỗi cấm (musting/maying/mays/is be/was be)",
  list.every(g => BANNED_OPTS.indexOf(String(g.gen).toLowerCase().trim()) < 0),
  "gen list=" + JSON.stringify(list.map(g => g.gen)));
check("gen e2e: câu suy biến (3 lựa chọn giống hệt) vẫn sinh được lựa chọn thứ 4 phân biệt với đáp án đúng, a không đổi",
  synthListen[3].qs[0].o.length === 4 && synthListen[3].qs[0].o[synthListen[3].qs[0].a] === "Cùng một lựa chọn." &&
  synthListen[3].qs[0].o.some(o => o !== "Cùng một lựa chọn."),
  "o=" + JSON.stringify(synthListen[3].qs[0].o) + " a=" + synthListen[3].qs[0].a);
/* Lưu ý: 3 lựa chọn giống hệt nhau là dữ liệu hỏng từ trước (bộ sinh không sửa được câu hỏi,
   chỉ thêm được lựa chọn thứ 4 phân biệt) — đó là lỗi dữ liệu, không phải lỗi bộ sinh.
   Bộ sinh được thiết kế để luôn sinh được (fallback MODS) nên STATS.failures gần như không
   bao giờ có phần tử với câu 3 lựa chọn hợp lệ; W4 chạy 600 câu 0 failures là đúng thiết kế. */
console.log("INFO gen: failures=" + JSON.stringify(stats.failures) + " (0 là đúng thiết kế khi mọi câu đều sinh được)");
check("gen e2e: tổng số câu sinh thành công = 5", stats.total === 5, "total=" + stats.total + " byRule=" + JSON.stringify(stats.byRule));

/* ---------- (c) hồi quy: dữ liệu TC hiện tại đủ 4 lựa chọn (trừ Part 2) ---------- */
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
let tcBad = 0, tcTotal = 0, tcP2 = 0, tcP2Bad = 0;
[["TC_LISTEN", w.TC_LISTEN], ["TC_READ", w.TC_READ]].forEach(([label, arr]) => {
  Object.values(arr || {}).forEach(it => {
    (it.qs || []).forEach(q => {
      if (!q.o) return;
      tcTotal++;
      if (it.part === 2) { tcP2++; if (q.o.length !== 3) tcP2Bad++; }
      else if (q.o.length !== 4) tcBad++;
    });
  });
});
check("gen runtime: TC luyện (trừ Part 2) đủ 4 lựa chọn", tcBad === 0, "total=" + tcTotal + " bad=" + tcBad);
check("gen runtime: Part 2 giữ đúng 3 lựa chọn", tcP2Bad === 0, "P2 total=" + tcP2 + " bad=" + tcP2Bad);

/* ---------- (d) bộ sinh không được app nạp ---------- */
const runtimeFiles = ["index.html", "content.js", "content-new.js"].concat(fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)));
let refs = [];
runtimeFiles.forEach(f => {
  const src = fs.readFileSync(path.join(DIR, f), "utf8");
  if (src.indexOf("opt4_gen") >= 0) refs.push(f);
});
check("gen guard: app không nạp opt4_gen.js (0 tham chiếu trong runtime)", refs.length === 0, "refs=" + refs.join(","));

console.log("TONG " + total + " PASS " + (total - fails) + " FAIL " + fails);
process.exit(fails ? 1 : 0);
