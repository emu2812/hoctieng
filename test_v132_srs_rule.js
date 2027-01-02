/* v132: SUA M1 — HUONG DAN NOI SAI LUAT TOT NGHIEP SO LOI SAI.
   - Dong 3665 (tab Huong dan, viewGuide) viet sai: "lam sai thi tinh lai tu dau".
     Quyet dinh Bui chot 28/10: sai o So loi sai KHONG reset ve 0; sai o on dung
     ngay -> nac giu nguyen, hen on lai ngay mai. Code that (hardJudge 1695-1703,
     zhHardJudge 18639-18649, tcTpHardJudge90 1566-1585): nhanh sai chi fails+1,
     streak=0, due=+1 ngay; h.level KHONG doi.
   - Cau moi: "lam sai thi nac giu nguyen, chuoi dung lien tiep ve 0, hen on lai
     ngay mai." — dung code + dung quyet dinh, tieng Viet don gian.
   - Chi sua chu huong dan + cache; khong doi code chuc nang. M2 ("4–5 tieu chi"
     dong 5229/11099/20355) KHONG sua trong dot nay.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v132_srs_rule.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function cnt(s, sub) { return s.split(sub).length - 1; }

const idx = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const cn = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const sw = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");

// ---------- A. Chuoi sai phai = 0 o ca 2 file ----------
check("A1-old 'lam sai thi tinh lai tu dau' het o index.html", cnt(idx, "làm sai thì tính lại từ đầu") === 0);
check("A2-old 'lam sai thi tinh lai tu dau' het o content-new.js", cnt(cn, "làm sai thì tính lại từ đầu") === 0);
check("A3-old 'tinh lai tu dau' het o ca 2 file", cnt(idx, "tính lại từ đầu") === 0 && cnt(cn, "tính lại từ đầu") === 0);
check("A4-old 'reset ve 0' het o ca 2 file", cnt(idx, "reset về 0") === 0 && cnt(cn, "reset về 0") === 0);

// ---------- B. Cau dung moi co mat ----------
check("B1-new cau dung co dung 1 lan o index.html", cnt(idx, "làm sai thì nấc giữ nguyên, chuỗi đúng liên tiếp về 0, hẹn ôn lại ngày mai") === 1);
check("B2-new van giu cau tot nghiep 2 lan lien tiep", idx.indexOf("ôn đúng 2 lần liên tiếp ở các lần ôn cách quãng mới xong hẳn") >= 0);
check("B3-new van giu lich on gian cach (SUA 13/12 v300 D N11: 'Ôn theo lịch 1-3-7-14-30 ngày' -> 'Ôn theo lịch ôn giãn cách'; lich so 1-3-7-14-30 van giu o man tong ket/ toast)", idx.indexOf("Ôn theo lịch ôn giãn cách") >= 0 && idx.indexOf("1-3-7-14-30") >= 0);

// ---------- C. Khong dong cham M2 + cache ----------
check("C1-M2 da sua (SUA v138): '4–5 tiêu chí' = 0, dung 'AI chấm 4 tiêu chí' (5229/11137/20393)", cnt(idx, "4–5 tiêu chí") === 0 && cnt(idx, "AI chấm 4 tiêu chí") >= 1);
check("C2-cache sw.js 'ielts-cache-v333'; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", sw.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
check("C3-khong con 'ielts-cache-v131' o 3 file", cnt(idx, "ielts-cache-v131") === 0 && cnt(cn, "ielts-cache-v131") === 0 && cnt(sw, "ielts-cache-v131") === 0);

// ---------- D. Mo phong hardJudge bang code that (jsdom) ----------
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = { open: () => ({ result: null, onsuccess: null, onerror: null }) };
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71);
  w.__supabaseReady = Promise.resolve(null);
  return w;
}

(async function () {
  const w = loadWindow();
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  await wait(50);
  const t = w.eval("todayStr()");
  const tomorrow = w.eval("addDaysStr(todayStr(), 1)");

  // D1. hardJudge (EN): muc da on dung 1 lan (streak 1, level 2) -> sai 1 lan
  w.eval("state.hard = { 'quiz:test:0': { kind: 'quiz', streak: 1, level: 2, fails: 0, due: '2026-11-09' } };");
  w.eval("hardJudge('quiz:test:0', false);");
  let h = w.eval("state.hard['quiz:test:0']");
  check("D1-hardJudge sai: level giu nguyen 2", h.level === 2, JSON.stringify(h));
  check("D2-hardJudge sai: streak ve 0, fails 1, due hen mai", h.streak === 0 && h.fails === 1 && h.due === tomorrow, JSON.stringify(h) + " tomorrow=" + tomorrow);
  // D3. v268 V15: dung ngay trong ngay da sai -> chua tinh (return null, state giu nguyen:
  // streak 0, level 2, fails 1, due mai) — dung lan 2 trong ngay chua tinh.
  var r3 = w.eval("hardJudge('quiz:test:0', true);");
  h = w.eval("state.hard['quiz:test:0']");
  check("D3-hardJudge dung ngay sau sai: chua tinh (null, state giu nguyen) (SUA 29/11 v268 V15: dung lan 2 trong ngay chua tinh — nhu tcTpHardJudge90)", r3 === null && h.streak === 0 && h.level === 2 && h.fails === 1 && h.due === tomorrow && !h.done, JSON.stringify(h));
  // D3b. doi qua ngay (due ve qua khu) roi dung: streak 1, level 3 (chua tot nghiep).
  w.eval("state.hard['quiz:test:0'].due = '2026-11-09';");
  w.eval("hardJudge('quiz:test:0', true);");
  h = w.eval("state.hard['quiz:test:0']");
  check("D3b-hardJudge dung sau khi qua ngay: streak 1, level 3, chua done", h.streak === 1 && h.level === 3 && !h.done, JSON.stringify(h));
  // D4. dung lan nua (sau khi doi due ve qua khu): streak 2 -> done, due rong.
  w.eval("state.hard['quiz:test:0'].due = '2026-11-09';");
  w.eval("hardJudge('quiz:test:0', true);");
  h = w.eval("state.hard['quiz:test:0']");
  check("D4-hardJudge dung 2 lan lien tiep (cach ngay): done, due rong", h.done === true && h.due === "", JSON.stringify(h));

  // D5. zhHardJudge: sai -> level giu nguyen, streak 0, due mai
  w.eval("state.zhHard = { 'quiz:zh:0': { kind: 'quiz', streak: 1, level: 2, fails: 0, due: '2026-11-09' } };");
  w.eval("zhHardJudge('quiz:zh:0', false);");
  let zh = w.eval("state.zhHard['quiz:zh:0']");
  check("D5-zhHardJudge sai: level giu 2, streak 0, due mai", zh.level === 2 && zh.streak === 0 && zh.due === tomorrow, JSON.stringify(zh));

  // D6. tcTpHardJudge90: sai -> level giu nguyen, streak 0, due mai
  w.eval("state.tcHard = [{ step: 's1', q: 'q1', streak: 1, level: 2, fails: 0, due: '2026-11-09' }];");
  w.eval("tcHardJudge90('s1', 'q1', false);");
  let tc = w.eval("state.tcHard[0]");
  check("D6-tcHardJudge90 sai: level giu 2, streak 0, due mai", tc.level === 2 && tc.streak === 0 && tc.due === tomorrow, JSON.stringify(tc));

  // D7. Mo tab Huong dan thay cau dung that tren DOM
  w.eval("state.track = 'en'; viewGuide(document.querySelector('#app'));");
  const guideTxt = (w.document.querySelector("#app").textContent || "").replace(/\s+/g, " ");
  check("D7-tab Huong dan hien cau dung moi", guideTxt.indexOf("làm sai thì nấc giữ nguyên, chuỗi đúng liên tiếp về 0, hẹn ôn lại ngày mai") >= 0);
  check("D8-tab Huong dan khong con cau sai cu", guideTxt.indexOf("làm sai thì tính lại từ đầu") < 0);

  console.log("\nTONG V132 SRS RULE: " + (total - fails) + " PASS, " + fails + " FAIL");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log("CRASH:", e && e.stack || e); process.exit(1); });