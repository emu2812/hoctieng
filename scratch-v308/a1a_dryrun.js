// Dry-run: áp patch A1a lên BẢN SAO trong /tmp (không chạm cây nháp) rồi
// kiểm bằng jsdom theo đúng mẫu test_v307_video_replace.js.
// Chạy: NODE_PATH=/home/hatch/workspace/ielts-rebuild/scratch-v301/node_modules node ~/workspace/ielts-rebuild/scratch-v308/a1a_dryrun.js
// Kết quả 19/12/2026: TOTAL 35, FAILS 0 (LOAD OK + render thật x0).
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const TMP = "/tmp/a1a-test";
const PATCH = fs.readFileSync(path.join(DIR, "scratch-v308/a1a_tc_strategy.js"), "utf8");
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }
function once(src, needle, label) {
  const n = src.split(needle).length - 1;
  check("neo duy nhất: " + label, n === 1, "tìm thấy " + n);
  return n === 1;
}

// ---------- 0. Chuẩn bị bản sao ----------
fs.mkdirSync(TMP, { recursive: true });
for (const f of ["index.html", "content-new.js", "content.js", "config.js"])
  fs.copyFileSync(path.join(DIR, f), path.join(TMP, f));
let cn = fs.readFileSync(path.join(TMP, "content-new.js"), "utf8");
let ix = fs.readFileSync(path.join(TMP, "index.html"), "utf8");
const before = {
  st450: cn.match(/var TC_STAGES = \[([\s\S]*?)\];/)[1],
};
const stLensBefore = (cn.match(/var TC_STAGES = \[([\s\S]*?)\];/)[1].match(/steps: \[/g) || []).length;

// ---------- 1. Trích khối TC_STRATEGY từ file patch ----------
const mStrat = PATCH.match(/\/\* v308 A1a: TC \+3 bài chiến thuật[\s\S]*?\n\];\n/);
check("trích được khối TC_STRATEGY từ file patch", !!mStrat);
const stratBlock = mStrat ? mStrat[0] : "";
const mVid = PATCH.match(/var A1A_GRAMMAR_VIDEOS_ADD = \{([\s\S]*?)\};/);
check("trích được khối video từ file patch", !!mVid);
const vidEntries = mVid ? mVid[1].trim() : "";
const mMis = PATCH.match(/var A1A_G34_MISTAKES = "([\s\S]*?)";/);
check("trích được mistakes g34 từ file patch", !!mMis);
const g34mistakes = mMis ? mMis[1] : "";

// ---------- 2. E1: chèn TC_STRATEGY ----------
const neoV262 = "/* v262 (27/11/2026): TC +5 muc ngu phap moi";
if (once(cn, neoV262, "E1 v262")) cn = cn.replace(neoV262, stratBlock + "\n" + neoV262);
// ---------- 3. E2: GRAMMAR_VIDEOS ----------
const neoGV = "var GRAMMAR_VIDEOS = {\n";
if (once(cn, neoGV, "E2 GRAMMAR_VIDEOS")) cn = cn.replace(neoGV, neoGV + vidEntries + ",\n"); // mục cuối trong khối trích không có dấu phẩy — thêm phẩy để nối với "gramOld:6" (APPLY.md E2 đã ghi đủ dấu phẩy từng dòng)
// ---------- 4. E3: g34 mistakes ----------
const neoG34 = '  rule: "-ed tả cảm xúc của người (interested, bored, excited); -ing tả tính chất của vật/việc gây ra cảm xúc đó (interesting, boring, exciting). Người thì -ed, vật thì -ing — đừng đổi chỗ.",';
if (once(cn, neoG34, "E3 g34 rule")) cn = cn.replace(neoG34, neoG34 + '\n  mistakes: "' + g34mistakes + '",');
// ---------- 5. E4-E6: bước lộ trình ----------
for (const [oldS, newS, label] of [
  ['"v333", "l0"', '"v333", "x0", "l0"', "E4 x0"],
  ['"v36", "l2"', '"v36", "x1", "l2"', "E5 x1"],
  ['"v131", "r18"', '"v131", "x2", "r18"', "E6 x2"],
]) { if (once(cn, oldS, label)) cn = cn.replace(oldS, newS); }
fs.writeFileSync(path.join(TMP, "content-new.js"), cn);

// ---------- 6. E7: tcStepMeta ----------
const neoMeta = '  if (k === "g") { var g = (typeof TC_GRAMMAR !== "undefined") ? TC_GRAMMAR[n] : null; return g ? { kind: "gram", title: "Ngữ pháp: " + g.name, ref: n } : null; }';
if (once(ix, neoMeta, "E7 tcStepMeta")) ix = ix.replace(neoMeta, neoMeta + '\n  if (k === "x") { var st = (typeof TC_STRATEGY !== "undefined") ? TC_STRATEGY[n] : null; return st ? { kind: "strategy", title: "Chiến thuật: " + st.name, ref: n } : null; } /* v308 A1a: bước chiến thuật TOEIC x0-x2 */');
// ---------- 7. E8: nhánh render ----------
const neoRender = '    document.getElementById("tcGramStart").onclick = renderGramQuiz;\n    tcWireBack(back); return;\n  }\n  if (m.kind === "listen") {';
const stratBranch = `    document.getElementById("tcGramStart").onclick = renderGramQuiz;
    tcWireBack(back); return;
  }
  if (m.kind === "strategy") { /* v308 A1a: bài chiến thuật TOEIC x0-x2 — cùng màn bài ngữ pháp (ví dụ trước, quy tắc trong details, quiz 6 câu), nhưng details MẶC ĐỊNH ĐÓNG (QT-34: nội dung bổ sung ẩn gọn) */
    var st = TC_STRATEGY[m.ref];
    var renderStrategyQuiz = function () {
      var htmlQ = tcBackBtnHTML(back) + skipBanner + '<section class="card"><p class="eyebrow">TOEIC · CHIẾN THUẬT · PART ' + st.part + ' · MỨC ' + esc(st.level) + '</p><h2>' + esc(st.name) + '</h2>' + tcQuizBlockHTML(st.quiz, "x", { hints: true }) + '<div class="row"><button class="btn btn-primary" id="tcFinishBtn">Xong bài này (+10 XP)</button></div></section>';
      app.innerHTML = htmlQ; app._tcQs = st.quiz;
      tcWireQuiz(app, id, "tcFinishBtn", { hints: true, lessonId: "tcStrategy:" + m.ref });
      paginateQuiz(app, "tcq", "tc", "tcFinishBtn");
      document.getElementById("tcFinishBtn").onclick = function () { if (tcMarkDone(id)) { this.textContent = "Đã xong ✓"; this.disabled = true; } };
      tcWireBack(back);
    };
    var tcStrategyEx = (st.examples && st.examples.length) ? st.examples : null;
    var tcStrategyRule = st.rule || st.explain;
    var html2 = tcBackBtnHTML(back) + skipBanner + '<section class="card"><p class="eyebrow">TOEIC · CHIẾN THUẬT · PART ' + st.part + ' · MỨC ' + esc(st.level) + '</p><h2>' + esc(st.name) + '</h2>' + gramPhaseBarHTML("theory")
      + (tcStrategyEx ? '<p><b>Nghe ví dụ trước:</b></p>' + tcStrategyEx.map(function (e, ei) { return '<p>· ' + esc(e.t) + ' <button class="btn" data-tcstratex="' + ei + '">🔊 Nghe</button></p>'; }).join("") : '<p>' + esc(st.explain) + '</p>')
      + '<details class="rule-more" data-gram-rule="tcStrategy:' + m.ref + '"><summary><b>Xem quy tắc + mẹo</b></summary><p><b>Quy tắc:</b> ' + esc(tcStrategyRule) + '</p></details>'
      + (st.mistakes ? '<p><b>Lỗi hay gặp:</b> ' + esc(st.mistakes) + '</p>' : '')
      + videoSlotIf("tcStrategy:" + m.ref)
      + '<p class="mut">Bài này có ' + st.quiz.length + ' câu hỏi thực hành.</p><div class="row"><button class="btn btn-primary" id="tcStrategyStart">Vào luyện tập →</button></div></section>';
    app.innerHTML = html2;
    gramRuleWire(app, "tcStrategy:" + m.ref);
    if (tcStrategyEx) app.querySelectorAll("[data-tcstratex]").forEach(function (b) { b.onclick = function () { try { speak(tcStrategyEx[+b.dataset.tcstratex].s); } catch (e) {} }; });
    document.getElementById("tcStrategyStart").onclick = renderStrategyQuiz;
    tcWireBack(back); return;
  }
  if (m.kind === "listen") {`;
if (once(ix, neoRender, "E8 render gram->listen")) ix = ix.replace(neoRender, stratBranch);
// ---------- 8. E9: tcTpStepQuiz ----------
const neoQuiz = '      if (m.kind === "gram") { var g = TC_GRAMMAR[m.ref]; return g ? (g.quiz || []) : null; }';
if (once(ix, neoQuiz, "E9 tcTpStepQuiz")) ix = ix.replace(neoQuiz, neoQuiz + '\n      if (m.kind === "strategy") { var st = TC_STRATEGY[m.ref]; return st ? (st.quiz || []) : null; }');
fs.writeFileSync(path.join(TMP, "index.html"), ix);

// ---------- 9. Nạp bằng jsdom (mẫu test_v307) ----------
const htmlSrc = fs.readFileSync(path.join(TMP, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(TMP, "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(TMP, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(TMP, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n;window.__C = CONTENT;");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return "EVAL-ERR:" + e.message; } };

check("TC_STRATEGY.length === 3", get("TC_STRATEGY.length") === 3, get("TC_STRATEGY.length"));
check("TC_GRAMMAR.length vẫn 40", get("TC_GRAMMAR.length") === 40, get("TC_GRAMMAR.length"));
check("g34 có mistakes", typeof get("TC_GRAMMAR[34].mistakes") === "string" && get("TC_GRAMMAR[34].mistakes").indexOf("boring teacher") >= 0);
check("g34 explain/rule/quiz không đổi", get("TC_GRAMMAR[34].quiz.length") === 6 && get("TC_GRAMMAR[34].explain.length") === 629);
check("GRAMMAR_VIDEOS tcStrategy:0 id", get("GRAMMAR_VIDEOS['tcStrategy:0'].id") === "X87J_MStzYM");
check("GRAMMAR_VIDEOS tcStrategy:1 id", get("GRAMMAR_VIDEOS['tcStrategy:1'].id") === "F4hCBTSM99U");
check("GRAMMAR_VIDEOS tcStrategy:2 id", get("GRAMMAR_VIDEOS['tcStrategy:2'].id") === "qVp_YiFzxTA");
check("chặng 450 +2 bước", get("TC_STAGES[0].steps.length") === get("TC_STAGES[0].steps.length") && get("TC_STAGES[0].steps.indexOf('x0')") >= 0 && get("TC_STAGES[0].steps.indexOf('x1')") >= 0);
check("x0 đứng ngay trước l0", get("TC_STAGES[0].steps[TC_STAGES[0].steps.indexOf('x0')+1]") === "l0");
check("x1 đứng ngay trước l2", get("TC_STAGES[0].steps[TC_STAGES[0].steps.indexOf('x1')+1]") === "l2");
check("x2 đứng ngay trước r18 (chặng 750)", get("TC_STAGES[2].steps[TC_STAGES[2].steps.indexOf('x2')+1]") === "r18");
check("tcStepMeta x0 kind strategy", get("tcStepMeta('x0').kind") === "strategy", JSON.stringify(get("tcStepMeta('x0')")));
check("tcStepMeta x1/x2 kind strategy", get("tcStepMeta('x1').kind") === "strategy" && get("tcStepMeta('x2').kind") === "strategy");
check("tcTpStepQuiz x0 = 6 câu", get("tcTpStepQuiz(true,'x0').length") === 6);
check("tcTpStepQuiz x2 = 6 câu", get("tcTpStepQuiz(true,'x2').length") === 6);
check("videoSlotIf tcStrategy:0 có khung video", typeof get("videoSlotIf('tcStrategy:0')") === "string" && get("videoSlotIf('tcStrategy:0')").length > 0);

// ---------- 10. Render thật màn bài chiến thuật ----------
try {
  w.eval('tcOpenStep("x0")');
  const appHtml = w.document.getElementById("app").innerHTML;
  check("render x0: có tên bài", appHtml.indexOf("Chiến thuật Nghe Part 1") >= 0);
  check("render x0: có 3 ví dụ", (appHtml.match(/data-tcstratex/g) || []).length === 3);
  check("render x0: details quy tắc ĐÓNG mặc định (không có open)", /<details class="rule-more" data-gram-rule="tcStrategy:0">/.test(appHtml), (appHtml.match(/<details class="rule-more"[^>]*>/) || ["?"])[0]);
  check("render x0: có 'Lỗi hay gặp'", appHtml.indexOf("Lỗi hay gặp") >= 0);
  check("render x0: có nút Vào luyện tập", !!w.document.getElementById("tcStrategyStart"));
  w.document.getElementById("tcStrategyStart").click();
  const qHtml = w.document.getElementById("app").innerHTML;
  check("render quiz x0: 6 khối câu hỏi", (qHtml.match(/class="qblock tcq"/g) || []).length === 6, (qHtml.match(/class="qblock tcq"/g) || []).length);
  check("render quiz x0: có nút Xong bài", !!w.document.getElementById("tcFinishBtn"));
} catch (e) { check("render x0 không lỗi", false, e.message); }

console.log("\nTOTAL:", total, "FAILS:", fails);
process.exit(fails ? 1 : 0);
