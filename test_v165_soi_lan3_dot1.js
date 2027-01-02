/* Probe v165 — SOI LAN 3 DOT 1: sua 4 loi noi dung.
   (a) Q2 entry TP doi thanh dang ghep am theo tung am tiet + why day bien am hakkyo;
   (b) "onrain"/"yerul" = 0 trong content-new.js + index.html (ollain=8, yereul=3, opeurain=2 khong doi);
   (c) cay micro-skill TP hien "Ngữ pháp trong câu" khi gieo du lieu tp:read:gram;
   (d) zhPinyinParts qiong->iong, yong->ong + ban do iong vi du 穷 qióng.
   + sw.js CACHE_VERSION = ielts-cache-v168.
   Duong nguoi dung (khach): trang chu TP -> nut kiem tra -> lam Q1 + Q2 -> doc why;
   tab Cua toi (mine) xem cay micro-skill.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v165_soi_lan3_dot1.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
/* SUA 07/12 v286: nạp config.js/content.js từ cây nháp (trước đây nạp cây cũ english-web-standalone) do §3.9 */
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }), enumerateDevices: () => Promise.resolve([]) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;"); }
catch (e) { evalErr = e.message; }
console.log("EVAL_OK=" + (evalErr === "") + (evalErr ? " ERR=" + evalErr : ""));

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
const d = w.document;
const app = d.querySelector("#app");
function q(s) { return d.querySelector(s); }
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function clickTab(tab) { const b = d.querySelector('[data-tab="' + tab + '"]'); if (!b) return false; b.click(); return true; }
function switchTrack(t) { const b = d.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }
function appText() { return norm(app.textContent); }
function countIn(src, sub) { return src.split(sub).length - 1; }

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); } // SUA v304 S1: onboarding 1 man chan home khi chua xong — dat onboardingDone de toi home that
  await sleep(50);

  // ---------- 0. Cache v165 ----------
  check("S0 cache v165 trong sw.js; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0 && swSrc.indexOf("ielts-cache-v304") < 0);

  // ---------- A. Q2 entry TP — du lieu ----------
  check("A1 TP_ENTRY_QS van 16 cau", ev("TP_ENTRY_QS.length") === 16, "len=" + ev("TP_ENTRY_QS.length"));
  check("A2 Q2 hoi phien am Latin (SUA v167 dung N27 soi lan 4: RR hakgyo, khong phai hakkyo)", String(ev("TP_ENTRY_QS[1].q")) === "“학교” phiên âm Latin là gì?", ev("TP_ENTRY_QS[1].q"));
  check("A3 Q2 dap an dung hakgyo RR (a=0; hakkyo la dap an nhieu — cach doc that)", ev("TP_ENTRY_QS[1].a") === 0 && ev("TP_ENTRY_QS[1].o[0]") === "hakgyo" && ev("TP_ENTRY_QS[1].o").indexOf("hakkyo") === 1, JSON.stringify(ev("TP_ENTRY_QS[1].o")));
  check("A4 Q2 why day ca RR hakgyo lan cach doc hakkyo + 경음화", String(ev("TP_ENTRY_QS[1].why")).indexOf("hakgyo") >= 0 && String(ev("TP_ENTRY_QS[1].why")).indexOf("RR") >= 0 && String(ev("TP_ENTRY_QS[1].why")).indexOf("hakkyo") >= 0 && String(ev("TP_ENTRY_QS[1].why")).indexOf("경음화") >= 0 && String(ev("TP_ENTRY_QS[1].why")).indexOf("[학꾜]") >= 0, ev("TP_ENTRY_QS[1].why"));
  check("A5 15 cau entry TP con lai khong doi (Q1/Q3/Q4 mau)", ev("TP_ENTRY_QS[0].q") === "Chữ “ㅏ” đọc là gì?" && ev("TP_ENTRY_QS[2].q") === "“가족” nghĩa là gì?" && ev("TP_ENTRY_QS[3].q") === "“사랑” nghĩa là gì?", "Q1/Q3/Q4 nguyen");
  check("A11 N27 2 muc tp_pron vi du 학교 giu exr hakgyo (RR) + vi ghi chu [학꾜] hakkyo", ev("TP_HANGUL.flatMap(function(g){return g.items;}).filter(function(it){return it.ex===\"학교\";}).length") === 2 && ev("TP_HANGUL.flatMap(function(g){return g.items;}).filter(function(it){return it.ex===\"학교\" && it.exr===\"hakgyo\";}).length") === 2 && ev("TP_HANGUL.flatMap(function(g){return g.items;}).filter(function(it){return it.ex===\"학교\" && String(it.vi).indexOf(\"[학꾜]\")>=0 && String(it.vi).indexOf(\"hakkyo\")>=0;}).length") === 2, "ex 학교: " + ev("TP_HANGUL.flatMap(function(g){return g.items;}).filter(function(it){return it.ex===\"학교\";}).map(function(it){return it.k+\" | \"+it.exr;}).join(\"; \")"));
  check("A12 N27 2 muc do la ㅎ (ban do) + ㅎ+ㅏ+ㄱ=학 (composite), khong doi exr", String(ev("TP_HANGUL.flatMap(function(g){return g.items;}).filter(function(it){return it.ex===\"학교\";}).map(function(it){return it.k;}).join(\"|\")")) === "ㅎ|ㅎ + ㅏ + ㄱ = 학", ev("TP_HANGUL.flatMap(function(g){return g.items;}).filter(function(it){return it.ex===\"학교\";}).map(function(it){return it.k;}).join(\"|\")"));

  // ---------- A2. Q2 — duong nguoi dung: mo entry TP, lam Q1 dung, Q2 dung, doc why ----------
  clickTab("home"); await sleep(60);
  switchTrack("tp"); await sleep(60);
  clickTab("home"); await sleep(60);
  /* v183: nguoi moi thay onboarding truoc trang chu — bam Bo qua de toi dung man nhu truoc (giu nguyen y do). */
  { const __sk183 = q("#onbSkip"); if (__sk183) { __sk183.click(); await sleep(60); } }
  const start = q("#tpEntryStartBtn");
  check("A6 nut Kiem tra TOPIK tren trang chu TP", !!start);
  if (start) {
    /* v217: bai trac nghiem cu (16 cau) o nut phu "Kiem tra nhanh" tren the
       chao — bam nut phu (khong bam nut chinh, nut chinh mo bai 4 ky nang). */
    const quick = q("#tpEntryQuickBtn"); if (quick) { quick.click(); await sleep(60); }
    const go = q("#tpEntryGo");
    check("A7 nut vao bai entry TP", !!go);
    if (go) {
      go.click(); await sleep(60);
      check("A8 dang o cau 1 entry TP", ev("curLesson.qi") === 0, "qi=" + ev("curLesson.qi"));
      // Tra loi Q1 dung: tim vi tri hien cua dap an dung qua tcTpDisp
      let okA = false;
      for (let qi = 0; qi < 2; qi++) {
        const curQi = ev("curLesson.qi");
        if (curQi !== qi) break;
        const a = ev("TP_ENTRY_QS[" + curQi + "].a");
        const disp = String(ev("curLesson.tcTpDisp[" + curQi + "].join(',')")).split(",").map(Number);
        let dd = -1;
        for (let j = 0; j < disp.length; j++) { if (disp[j] === a) { dd = j; break; } }
        if (dd < 0) break;
        const btn = q('[data-tcentryq="' + dd + '"]');
        if (!btn) break;
        btn.click(); await sleep(40);
        if (qi === 1) {
          const t = appText();
          check("A9 sau khi tra loi dung Q2: why hien bien am hakkyo", t.indexOf("hakkyo") >= 0 && t.indexOf("경음화") >= 0, t.slice(0, 300));
          check("A10 Q2 hien cau hoi moi, khong con 2 dang cu (ghep am tiet + doc nhu the nao)", t.indexOf("“학교” phiên âm Latin là gì?") >= 0 && t.indexOf("Đọc theo từng âm tiết") < 0 && t.indexOf("“학교” đọc như thế nào?") < 0, t.slice(0, 300));
          okA = true;
        }
        const nx = q("#tcTpEntryNext");
        if (!nx) break;
        nx.click(); await sleep(40);
      }
      if (!okA) check("A9/A10 lam Q1+Q2 dung de doc why", false, "khong bam duoc dap an");
    }
  }

  // ---------- B. onrain / yerul = 0 ----------
  check("B1 onrain = 0 trong content-new.js + index.html", countIn(contentNewSrc, "onrain") === 0 && countIn(htmlSrc, "onrain") === 0, "content-new=" + countIn(contentNewSrc, "onrain") + " index=" + countIn(htmlSrc, "onrain"));
  check("B2 yerul = 0 trong content-new.js + index.html", countIn(contentNewSrc, "yerul") === 0 && countIn(htmlSrc, "yerul") === 0, "content-new=" + countIn(contentNewSrc, "yerul") + " index=" + countIn(htmlSrc, "yerul"));
  check("B3 ollain = 9 (3 cu + 5 sua + 1 moi v316) (SUA 24/12 v316: +1 do WR-TP-A dien err cho the 온라인여론 [243:2] — err \"'ㅇ' đầu âm tiết không đọc — '온라인여론' đọc 'ollainyeoron', đừng thêm âm 'ng' ở đầu.\" (edits_wr_tp_a.jsonl idx 3652, patch IIFE content-new.js:218494); do lai grep content-new.js = 9, khop GA run 51525169044)", countIn(contentNewSrc, "ollain") === 9, "got=" + countIn(contentNewSrc, "ollain"));
  check("B4 yereul deureo = 4 (1 cu + 2 sua + 1 moi v316; loai 'chegyereul' la false positive cua dem chuoi con) (SUA 24/12 v316: +1 do WR-TP-A dien err cho the 예를 들어 [191:5] — err \"'ㅡ' trong '예를 들어' đọc là 'ư' — '예를 들어' đọc 'yereul deureo', đừng đọc thành 'ê'.\" (edits_wr_tp_a.jsonl idx 2875, patch IIFE content-new.js:217717); do lai grep content-new.js = 4, khop GA run 51525169044)", countIn(contentNewSrc, "yereul deureo") === 4, "got=" + countIn(contentNewSrc, "yereul deureo"));
  check("B5 opeurain = 2 khong doi", countIn(contentNewSrc, "opeurain") === 2, "got=" + countIn(contentNewSrc, "opeurain"));
  check("B6 khoang trang thong nhat: ollainsyoping / ollainsyopingmol / ollainyeoron (noi lien)", contentNewSrc.indexOf('"ollainsyoping"') >= 0 && contentNewSrc.indexOf('"ollainsyopingmol"') >= 0 && contentNewSrc.indexOf('"ollainyeoron"') >= 0 && contentNewSrc.indexOf("onrainsyoping") < 0 && contentNewSrc.indexOf('"ollain syoping"') < 0); /* SUA 07/12 v286: dang roi "ollain syoping/syopingmol/yeoron" -> dang noi lien do SYS-8 QƯ-1 (w 1 tu thi noi: 온라인쇼핑/온라인쇼핑몰/온라인여론); T1 §3.8 */
  check("B7 TP_SPEAK s11 dung ollain + opeurain dung cho", String(ev("TP_SPEAK[11].lines.map(function(l){return l.rom;}).join(' ')")).indexOf("ollain") >= 0 && String(ev("TP_SPEAK[11].lines.map(function(l){return l.rom;}).join(' ')")).indexOf("opeurain") >= 0, "s11 rom co ollain + opeurain");

  // ---------- C. Micro-skill gram TP ----------
  check("C1 MICRO_SKILLS.tp.read co gram", ev("MICRO_SKILLS.tp.branches.filter(function(b){return b.id==='read';})[0].skills.some(function(s){return s.id==='gram';})") === true, JSON.stringify(ev("MICRO_SKILLS.tp.branches.filter(function(b){return b.id==='read';})[0].skills.map(function(s){return s.id;})")));
  check("C2 ten gram TP = Ngu phap trong cau (giong TC)", ev("(MICRO_SKILLS.tp.branches.filter(function(b){return b.id==='read';})[0].skills.filter(function(s){return s.id==='gram';})[0]||{}).name") === "Ngữ pháp trong câu");
  check("C3 readMicroFor tp srcPart<3 van tra gram", ev("readMicroFor('tp',{srcPart:1})") === "gram" && ev("readMicroFor('tp',{srcPart:2})") === "gram" && ev("readMicroFor('tp',{srcPart:3})") === "loc", "p1/p2=gram p3=loc");
  // Gieo du lieu roi mo tab Cua toi, xem cay hien nhanh gram TP
  w.eval("state.track='tp'; state.microSkill={'tp:read:gram':{ok:2,total:3}}; render();");
  await sleep(60);
  switchTrack("tp"); await sleep(60);
  check("C4 tab Cua toi mo duoc", clickTab("mine"));
  await sleep(80);
  const mineTxt = appText();
  check("C5 cay micro-skill TP hien 'Ngữ pháp trong câu'", mineTxt.indexOf("Ngữ pháp trong câu") >= 0, mineTxt.slice(0, 400));
  check("C6 nhanh gram TP hien trang thai Kha (2/3 dung)", mineTxt.indexOf("Ngữ pháp trong câu") >= 0 && mineTxt.indexOf("Khá") >= 0, mineTxt.slice(mineTxt.indexOf("Ngữ pháp trong câu"), mineTxt.indexOf("Ngữ pháp trong câu") + 120));

  // ---------- D. iong / yong ----------
  check("D1 zhPinyinParts qiong -> final iong", JSON.stringify(ev("zhPinyinParts('qióng')")) === JSON.stringify({ initial: "q", final: "iong", tone: 2, base: "qiong" }), JSON.stringify(ev("zhPinyinParts('qióng')")));
  check("D2 zhPinyinParts yong -> final iong, initial rong (v168 N10: y khong phai thanh mau)", JSON.stringify(ev("zhPinyinParts('yòng')")) === JSON.stringify({ initial: "", final: "iong", tone: 4, base: "yong" }), JSON.stringify(ev("zhPinyinParts('yòng')")));
  check("D3 ban do iong vi du 穷 qiong (khong con 用 lam vi du chinh)", ev("ZH_PRON_FINALS.filter(function(x){return x.sym==='iong';})[0].han") === "穷" && ev("ZH_PRON_FINALS.filter(function(x){return x.sym==='iong';})[0].py") === "qióng" && ev("ZH_PRON_FINALS.filter(function(x){return x.sym==='iong';})[0].vi") === "nghèo", JSON.stringify(ev("ZH_PRON_FINALS.filter(function(x){return x.sym==='iong';})[0]")));
  check("D4 muc ong giu pair ang/当 lam doi chieu (SUA v169 N28: ong/iong khong the toi thieu — iong chi sau j/q/x/y, ong khong sau cac am do; ong/ang dōng/dāng moi la cap toi thieu that; doi chieu cu iong/用 khong toi thieu)", ev("ZH_PRON_FINALS.filter(function(x){return x.sym==='ong';})[0].pair") === "ang" && ev("ZH_PRON_FINALS.filter(function(x){return x.sym==='ong';})[0].pairHan") === "当");
  check("D5 zhPronSounds van 62 am", ev("zhPronSounds().length") === 62, "got=" + ev("zhPronSounds().length"));

  console.log("TONG: " + passes + " PASS, " + fails + " FAIL / " + (passes + fails));
  process.exit(fails ? 1 : 0);
})();