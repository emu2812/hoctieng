// v278: probe thi thu TOPIK IBT (I + II) — chi do, khong sua noi dung.
// IBT1_L/R 26/26, IBT2_L/R/W 30/30/3; 0 script/passage trung PBT mock;
// tpEstIBT1/2 dung nguong; 1 dong ho 70'/125'; nut IBT hien trong man PBT;
// cache sw.js = ielts-cache-v333. SUA 04/12 v281: cache v280->v281.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v278_ibt.js
// tai ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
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
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const doc = w.document;

// ---------- 1. Dem mang IBT + PBT khong doi ----------
check("IBT1_L: 26 cau", get("TP_MOCK_IBT1_L").length === 26, "got " + get("TP_MOCK_IBT1_L").length);
check("IBT1_R: 26 cau", get("TP_MOCK_IBT1_R").length === 26, "got " + get("TP_MOCK_IBT1_R").length);
check("IBT2_L: 30 cau", get("TP_MOCK_IBT2_L").length === 30, "got " + get("TP_MOCK_IBT2_L").length);
check("IBT2_R: 30 cau", get("TP_MOCK_IBT2_R").length === 30, "got " + get("TP_MOCK_IBT2_R").length);
check("IBT2_W: 3 nhiem vu", get("TP_MOCK_IBT2_W").length === 3, "got " + get("TP_MOCK_IBT2_W").length);
check("PBT khong doi: L30/R40/2L50/2R50/2W4",
  get("TP_MOCK_L").length === 30 && get("TP_MOCK_R").length === 40 && get("TP_MOCK2_L").length === 50 && get("TP_MOCK2_R").length === 50 && get("TP_MOCK2_W").length === 4,
  [get("TP_MOCK_L").length, get("TP_MOCK_R").length, get("TP_MOCK2_L").length, get("TP_MOCK2_R").length, get("TP_MOCK2_W").length].join("/"));
check("IBT2_W: task 51/53/54", JSON.stringify(get("TP_MOCK_IBT2_W").map(x => x.task)) === "[51,53,54]", JSON.stringify(get("TP_MOCK_IBT2_W").map(x => x.task)));

// ---------- 2. Shape ----------
function shapeBadL(arr) { return arr.filter(q => typeof q.q !== "string" || typeof q.script !== "string" || !Array.isArray(q.o) || q.o.length !== 4 || !(q.a >= 0 && q.a <= 3) || typeof q.why !== "string").length; }
function shapeBadR(arr) { return arr.filter(q => typeof q.q !== "string" || typeof q.passage !== "string" || !Array.isArray(q.o) || q.o.length !== 4 || !(q.a >= 0 && q.a <= 3) || typeof q.why !== "string").length; }
check("IBT shape L/R: 0 loi", shapeBadL(get("TP_MOCK_IBT1_L")) === 0 && shapeBadL(get("TP_MOCK_IBT2_L")) === 0 && shapeBadR(get("TP_MOCK_IBT1_R")) === 0 && shapeBadR(get("TP_MOCK_IBT2_R")) === 0);
check("IBT2_W shape: task/name/prompt/model/why/criteria", get("TP_MOCK_IBT2_W").every(x => typeof x.task === "number" && typeof x.name === "string" && typeof x.prompt === "string" && typeof x.model === "string" && typeof x.why === "string" && typeof x.criteria === "string"));
check("IBT2_R Q6 bang so lieu: tong moi nam 100%", (function () {
  const p = get("TP_MOCK_IBT2_R")[5].passage;
  const rows = p.split("\n").filter(l => (l.match(/%/g) || []).length === 2);
  if (rows.length !== 5) return false;
  let s20 = 0, s25 = 0;
  rows.forEach(r => { const m = r.match(/(\d+)%\s*\|\s*(\d+)%/); if (m) { s20 += +m[1]; s25 += +m[2]; } });
  return s20 === 100 && s25 === 100;
})());

// ---------- 3. 0 trung PBT mock (script/passage) ----------
const pbtScripts = new Set();
["TP_MOCK_L", "TP_MOCK_L_EXPAND", "TP_MOCK2_L"].forEach(n => (get(n) || []).forEach(q => pbtScripts.add(q.script)));
const pbtPass = new Set();
["TP_MOCK_R", "TP_MOCK_R_EXPAND", "TP_MOCK2_R"].forEach(n => (get(n) || []).forEach(q => pbtPass.add(q.passage)));
check("IBT1_L script trung PBT: 0", get("TP_MOCK_IBT1_L").filter(q => pbtScripts.has(q.script)).length === 0);
check("IBT2_L script trung PBT: 0", get("TP_MOCK_IBT2_L").filter(q => pbtScripts.has(q.script)).length === 0);
check("IBT1_R passage trung PBT: 0", get("TP_MOCK_IBT1_R").filter(q => pbtPass.has(q.passage)).length === 0);
check("IBT2_R passage trung PBT: 0", get("TP_MOCK_IBT2_R").filter(q => pbtPass.has(q.passage)).length === 0);

// ---------- 4. tpEstIBT1 nguong ----------
check("tpEstIBT1(26,26) = 400 cap 2", (function () { const e = get("tpEstIBT1(26,26)"); return e.total === 400 && e.l === 200 && e.r === 200 && e.level === "TOPIK I cấp 2"; })(), JSON.stringify(get("tpEstIBT1(26,26)")));
check("tpEstIBT1(13,13) = 200 cap 1", (function () { const e = get("tpEstIBT1(13,13)"); return e.total === 200 && e.level === "TOPIK I cấp 1"; })(), JSON.stringify(get("tpEstIBT1(13,13)")));
check("tpEstIBT1(16,15) = 238 cap 2 (tren nguong 236)", (function () { const e = get("tpEstIBT1(16,15)"); return e.total === 238 && e.level === "TOPIK I cấp 2"; })(), JSON.stringify(get("tpEstIBT1(16,15)")));
check("tpEstIBT1(15,15) = 230 cap 1 (duoi nguong 236)", (function () { const e = get("tpEstIBT1(15,15)"); return e.total === 230 && e.level === "TOPIK I cấp 1"; })(), JSON.stringify(get("tpEstIBT1(15,15)")));
check("tpEstIBT1(8,8) = 124 cap 1 (tren nguong 121)", (function () { const e = get("tpEstIBT1(8,8)"); return e.total === 124 && e.level === "TOPIK I cấp 1"; })(), JSON.stringify(get("tpEstIBT1(8,8)")));
check("tpEstIBT1(7,7) = 108 chua dat (duoi 121)", (function () { const e = get("tpEstIBT1(7,7)"); return e.total === 108 && e.level === "chưa đạt cấp 1"; })(), JSON.stringify(get("tpEstIBT1(7,7)")));
check("tpEstIBT1(0,0) = 0 chua dat", (function () { const e = get("tpEstIBT1(0,0)"); return e.total === 0 && e.level === "chưa đạt cấp 1"; })(), JSON.stringify(get("tpEstIBT1(0,0)")));

// ---------- 5. tpEstIBT2 + tpLevelMinIBT nguong /600 ----------
check("tpEstIBT2(30,30) = 400, cap 5 toi thieu", (function () { const e = get("tpEstIBT2(30,30)"); return e.total === 400 && e.l === 200 && e.r === 200 && /cấp 5/.test(e.levelMin); })(), JSON.stringify(get("tpEstIBT2(30,30)")));
check("tpEstIBT2(15,15) = 200, cap 3 toi thieu (>=191)", (function () { const e = get("tpEstIBT2(15,15)"); return e.total === 200 && /cấp 3/.test(e.levelMin); })(), JSON.stringify(get("tpEstIBT2(15,15)")));
check("tpEstIBT2(22,22) = 294, cap 4 toi thieu (>=291)", (function () { const e = get("tpEstIBT2(22,22)"); return e.total === 294 && /cấp 4/.test(e.levelMin); })(), JSON.stringify(get("tpEstIBT2(22,22)")));
check("tpEstIBT2(14,14) = 186, chua dat cap nao (<191)", (function () { const e = get("tpEstIBT2(14,14)"); return e.total === 186 && /Chưa đạt/.test(e.levelMin); })(), JSON.stringify(get("tpEstIBT2(14,14)")));
check("tpLevelMinIBT bien: 431 cap6 / 430 cap5 / 361 cap5 / 360 cap4 / 291 cap4 / 290 cap3 / 191 cap3 / 190 chua dat",
  /cấp 6/.test(get("tpLevelMinIBT(431)")) && /cấp 5/.test(get("tpLevelMinIBT(430)")) && /cấp 5/.test(get("tpLevelMinIBT(361)")) && /cấp 4/.test(get("tpLevelMinIBT(360)")) && /cấp 4/.test(get("tpLevelMinIBT(291)")) && /cấp 3/.test(get("tpLevelMinIBT(290)")) && /cấp 3/.test(get("tpLevelMinIBT(191)")) && /Chưa đạt/.test(get("tpLevelMinIBT(190)")));

// ---------- 6. Nut IBT trong man PBT + cap nhat dong cu ----------
w.eval("tpOpenMock('home')");
check("Man PBT I: co nut IBT1", !!doc.getElementById("tpMockIBT1Btn") && /52 câu · 70 phút/.test(doc.getElementById("tpMockIBT1Btn").textContent), doc.getElementById("tpMockIBT1Btn") ? doc.getElementById("tpMockIBT1Btn").textContent : "thieu nut");
check("Man PBT I: khong con dong 'Web hiện chỉ có thi thử dạng giấy'", !/Web hiện chỉ có thi thử dạng giấy/.test(doc.getElementById("app").innerHTML));
check("Man PBT I: co cau dan sang IBT", /Web đã có thi thử TOPIK I dạng IBT đầy đủ/.test(doc.getElementById("app").innerHTML));
w.eval("tpOpenMock2('home')");
check("Man PBT II: co nut IBT2", !!doc.getElementById("tpMock2IBT2Btn") && /63 nhiệm vụ · 125 phút/.test(doc.getElementById("tpMock2IBT2Btn").textContent), doc.getElementById("tpMock2IBT2Btn") ? doc.getElementById("tpMock2IBT2Btn").textContent : "thieu nut");
check("Man PBT II: khong con dong 'Web hiện chỉ có thi thử dạng giấy'", !/Web hiện chỉ có thi thử dạng giấy/.test(doc.getElementById("app").innerHTML));
check("Man PBT II: co cau dan sang IBT", /Web đã có thi thử TOPIK II dạng IBT đầy đủ/.test(doc.getElementById("app").innerHTML));

// ---------- 7. Mo man IBT1: dong ho 70', 52 cau, nhan trung thuc ----------
w.eval("tpOpenMockIBT1('home')");
check("IBT1: nhan dung '52 câu · 70 phút · thang 400'", /Thi thử TOPIK I \(IBT — thi trên máy\) · 52 câu · 70 phút · thang 400/.test(doc.getElementById("app").innerHTML));
check("IBT1: dong trung thuc NIIED/IBT lan 5", /NIIED, từ kỳ IBT lần 5 — 22\/02\/2025/.test(doc.getElementById("app").innerHTML) && /không phải đề thi thật/.test(doc.getElementById("app").innerHTML));
doc.getElementById("tpIBT1Start").click();
check("IBT1: dong ho 70:00", doc.getElementById("tpIBT1Clock") && doc.getElementById("tpIBT1Clock").textContent === "70:00", doc.getElementById("tpIBT1Clock") ? doc.getElementById("tpIBT1Clock").textContent : "thieu dong ho");
check("IBT1: 52 khoi cau (26 Nghe + 26 Doc)", doc.querySelectorAll("#tpIBT1Body .tpq").length === 52, "got " + doc.querySelectorAll("#tpIBT1Body .tpq").length);
check("IBT1: 26 nut Nghe", doc.querySelectorAll(".tpibt1listen").length === 26, "got " + doc.querySelectorAll(".tpibt1listen").length);
check("IBT1: thu tu Nghe truoc Doc", (function () { const h = [...doc.querySelectorAll("#tpIBT1Body h3")].map(e => e.textContent); return h[0].indexOf("Phần Nghe") === 0 && h[1].indexOf("Phần Đọc") === 0; })(), [...doc.querySelectorAll("#tpIBT1Body h3")].map(e => e.textContent).join(" | "));

// ---------- 8. Mo man IBT2: dong ho 125', 63 nhiem vu, thu tu L->R->W, khong nghi ----------
w.eval("if(tpMockTimer){clearInterval(tpMockTimer);tpMockTimer=null;} tpOpenMockIBT2('home')");
check("IBT2: nhan dung '63 nhiệm vụ · 125 phút · thang 600'", /Thi thử TOPIK II \(IBT\) · 63 nhiệm vụ · 125 phút · thang 600/.test(doc.getElementById("app").innerHTML));
check("IBT2: dong trung thuc NIIED/IBT lan 5", /NIIED, từ kỳ IBT lần 5 — 22\/02\/2025/.test(doc.getElementById("app").innerHTML) && /không phải đề thi thật/.test(doc.getElementById("app").innerHTML));
check("IBT2: ghi ro Viet 2 theo dang giay + luan 400-500 theo NIIED", /200–300 chữ\) ghi độ dài theo dạng giấy/.test(doc.getElementById("app").innerHTML) && /400–500 chữ\) theo hướng dẫn chính thức IBT của NIIED/.test(doc.getElementById("app").innerHTML));
doc.getElementById("tpIBT2Start").click();
check("IBT2: dong ho 125:00", doc.getElementById("tpIBT2Clock") && doc.getElementById("tpIBT2Clock").textContent === "125:00", doc.getElementById("tpIBT2Clock") ? doc.getElementById("tpIBT2Clock").textContent : "thieu dong ho");
check("IBT2: 60 khoi trac nghiem (30 Nghe + 30 Doc)", doc.querySelectorAll("#tpIBT2Body .tpq").length === 60, "got " + doc.querySelectorAll("#tpIBT2Body .tpq").length);
check("IBT2: 30 nut Nghe", doc.querySelectorAll(".tpibt2listen").length === 30, "got " + doc.querySelectorAll(".tpibt2listen").length);
check("IBT2: 3 nhiem vu Viet (3 textarea)", doc.querySelectorAll(".tpibt2draft").length === 3, "got " + doc.querySelectorAll(".tpibt2draft").length);
check("IBT2: thu tu Nghe -> Doc -> Viet", (function () { const h = [...doc.querySelectorAll("#tpIBT2Body h3")].map(e => e.textContent); return h[0].indexOf("Phần Nghe") === 0 && h[1].indexOf("Phần Đọc") === 0 && h[2].indexOf("Phần Viết") === 0; })(), [...doc.querySelectorAll("#tpIBT2Body h3")].map(e => e.textContent).join(" | "));
check("IBT2: khong co man nghi giua gio", !/Nghỉ giữa giờ/.test(doc.getElementById("tpIBT2Body").innerHTML));
check("IBT2: Viet hien du 3 ten nhiem vu 51/53/54", /Viết 51/.test(doc.getElementById("tpIBT2Body").innerHTML) && /Viết 53/.test(doc.getElementById("tpIBT2Body").innerHTML) && /Viết 54/.test(doc.getElementById("tpIBT2Body").innerHTML));

// ---------- 9. Cache v278 ----------
check("sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (swSrc.match(/var CACHE_VERSION = "[^"]*"/) || ["?"])[0] === 'var CACHE_VERSION = "ielts-cache-v359"', "got: " + (swSrc.match(/var CACHE_VERSION = "[^"]*"/) || ["?"])[0]);
check("sw.js khong con chuoi ielts-cache-v304; SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (swSrc.match(/ielts-cache-v304/g) || []).length === 0, "con " + (swSrc.match(/ielts-cache-v359/g) || []).length + " lan");

w.eval("if(tpMockTimer){clearInterval(tpMockTimer);tpMockTimer=null;}");
console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
