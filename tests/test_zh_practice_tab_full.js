/* Test dot 1 (27/10/2026): tab Luyen tap track Trung phai liet ke du:
   - 6 bo tu vung chang 1 (bo khoi dong + 5 bo HSK1 zhvocab:18-22)
   - module chang 5-6 cho ca 6 phan he (ngu phap/doc/nghe/noi/nhap vai/viet),
     khong chi chang 2-4 nhu truoc.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_zh_practice_tab_full.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" + fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" + fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8") + "\n" + inlines.join("\n"));
/* PIN-B3 v304 S1: nut land da bo; onboarding 1 man chan tab — dat state truc tiep. */
try { w.eval("authState.authLoading=false; state.authSkipped=true; state.track='zh'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (err) {}
w.eval("state.track='zh'; go('practice');");
/* SUA 13/12 v300 N4: cum G1-G6 bi park luc mo tab — mo het cum truoc roi moi doc body (khoi phuc hanh vi v299). */
["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
const body = w.document.body.textContent || "";
let fail = 0;
function check(name, cond, extra) {
  console.log((cond ? "PASS " : "FAIL ") + name + (extra !== undefined ? " | " + extra : ""));
  if (!cond) fail++;
}
// 1. Tu vung chang 1: 6 bo
check("T1 summary chang 1 ghi 32 bo (SUA 30/10 dot expand5: 1 khoi dong + 13 bo HSK1; SUA 02/11 dot (e1): 1 khoi dong + 16 bo HSK1; SUA 18/11 v219: 1 khoi dong + 30 bo HSK1); SUA 21/11 v227: HSK1 30 -> 31 bo do +1 bo da am (v227)", body.includes("Từ vựng chặng 1 (32 bộ)")); /* SUA 21/11 v227: HSK1 30 -> 31 bo do +1 bo da am (v227) */
const topics = ["HSK1 — Gia đình và bản thân", "HSK1 — Số và thời gian", "HSK1 — Ăn uống hằng ngày", "HSK1 — Trường học và lớp học", "HSK1 — Đi lại trong thành phố"];
topics.forEach(function (t, i) { check("T1 HSK1 set " + (18 + i) + " co trong tab", body.includes(t), t); });
// 2. Module chang 5-6: dem nut theo kind, doi chieu tong chang 2-6
/* SUA 30/10: tab liet ke ca chang 1 (probe: got = tong toan kho, khong phai rieng chang 2-6). */
const expect = { zhgram: 543, /* SUA 29/12 v327: 428->543 */ zhread: 161, /* SUA 30/12 v328: 103->161 do +58 bai Doc chang 7 HSK 7-9 */ zhlisten: 167, /* SUA 30/12 v328: 131->167 do +36 bai Nghe chang 7 HSK 7-9; SUA 21/12 v311 run13-fix: zhread 97->103, zhlisten 127->131 do +6 Doc +4 Nghe L-08 chang 1, GĐ2 */ zhspeak: 90, /* SUA 30/12 v328: 68->90 do +22 bai Noi chang 7 */ zhrole: 48, /* SUA 30/12 v328: 39->48 do +9 bai Nhap vai chang 7 */ zhwrite: 118 /* SUA 30/12 v328: 77->118 do +41 bai Viet chang 7 */ }; /* SUA 05/12 v284: zhlisten 125->127 do +2 doan Nghe mock HSK moi (v284-hsk3-l-p3-01 + v284-hsk4-l-p1-03); SUA 05/12 v283: doc 89->97, nghe 69->125, noi 67->68, nhap vai 38->39 do V13 + van hoa S4 */ /* SUA 01/12 v270: doc 84->89 do +5 bai Doc (G) — do that bang jsdom; SUA v268 V13+L11: doc 72->84, noi 65->67, nhap vai 36->38 */ // SUA 29/11 v266: doc 61->72, nghe 67->69, noi 61->65, role 32->36, viet 70->77 // SUA 23/11 v244: zhgram 423->428 do +5 muc ngu phap moi; SUA v214 (d): zhlisten 63->67 (+4 bai Nghe mock), zhwrite 65->70 (+5 bai Viet mock); SUA v218: zhgram 181->423 do +242 muc ngu phap // SUA 31/10 dot 17: moi phan he (tru nhap vai) len 60; cu 52/51/52/51/32/45; SUA 31/10 dot expand18: zhlisten 60->61 do +1 bai Nghe mock L1; SUA 01/11 dot noi-dung-giai-tri: +cum 7 chang 1 (G/R/L/S/W +1/+1/+2/+1/+1); SUA 03/11 dot (e2): zhgram +4, zhwrite +4; SUA 15/11 v192: zhgram 65->139; SUA 15/11 v194: zhgram 139->157; SUA 17/11 v213: zhgram 157->181 do +24 muc ZH moi
Object.keys(expect).forEach(function (attr) {
  const n = w.document.querySelectorAll("[data-" + attr + "]").length;
  check("T2 nut " + attr + " du chang 2-6", n === expect[attr], "got=" + n + " expect=" + expect[attr]);
});
// 3. Nhan chang 5 va 6 xuat hien trong tab (qua text node loai)
check("T3 co nhan chang 5", body.includes("chặng 5"));
check("T3 co nhan chang 6", body.includes("chặng 6"));
// 4. Tieu de cac phan he ghi chang 2-6, khong con chang 2-4
["Ngữ pháp chặng 1–7", "Đọc chặng 1–7", "Nghe chặng 1–7", "Nói chặng 1–7", "Nhập vai chặng 1–7", "Viết chặng 1–7"].forEach(function (s) { /* SUA 30/12 v328 B1: nhan 1-6 -> 1-7 (index.html: cac tieu de muc Luyen tap ZH doi theo chang 7) */
  check("T4 tieu de " + s, body.includes(s));
});
check("T4 khong con nhan chang 2–4", !body.includes("chặng 2–4"));
console.log(fail === 0 ? "ALL PASS" : fail + " FAIL");
process.exit(fail === 0 ? 0 : 1);
