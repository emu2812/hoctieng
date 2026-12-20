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
w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" + fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" + fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8") + "\n" + inlines.join("\n"));
try { var l = w.document.querySelector("#landGuest"); if (l) l.click(); var e = w.document.querySelector("#landEn"); if (e) e.click(); } catch (err) {}
w.eval("state.track='zh'; go('practice');");
const body = w.document.body.textContent || "";
let fail = 0;
function check(name, cond, extra) {
  console.log((cond ? "PASS " : "FAIL ") + name + (extra !== undefined ? " | " + extra : ""));
  if (!cond) fail++;
}
// 1. Tu vung chang 1: 6 bo
check("T1 summary chang 1 ghi 17 bo (SUA 30/10 dot expand5: 1 khoi dong + 13 bo HSK1; SUA 02/11 dot (e1): 1 khoi dong + 16 bo HSK1)", body.includes("Từ vựng chặng 1 (17 bộ)"));
const topics = ["HSK1 — Gia đình và bản thân", "HSK1 — Số và thời gian", "HSK1 — Ăn uống hằng ngày", "HSK1 — Trường học và lớp học", "HSK1 — Đi lại trong thành phố"];
topics.forEach(function (t, i) { check("T1 HSK1 set " + (18 + i) + " co trong tab", body.includes(t), t); });
// 2. Module chang 5-6: dem nut theo kind, doi chieu tong chang 2-6
/* SUA 30/10: tab liet ke ca chang 1 (probe: got = tong toan kho, khong phai rieng chang 2-6). */
const expect = { zhgram: 65, zhread: 61, zhlisten: 63, zhspeak: 61, zhrole: 32, zhwrite: 65 }; // SUA 31/10 dot 17: moi phan he (tru nhap vai) len 60; cu 52/51/52/51/32/45; SUA 31/10 dot expand18: zhlisten 60->61 do +1 bai Nghe mock L1; SUA 01/11 dot noi-dung-giai-tri: +cum 7 chang 1 (G/R/L/S/W +1/+1/+2/+1/+1); SUA 03/11 dot (e2): zhgram +4, zhwrite +4
Object.keys(expect).forEach(function (attr) {
  const n = w.document.querySelectorAll("[data-" + attr + "]").length;
  check("T2 nut " + attr + " du chang 2-6", n === expect[attr], "got=" + n + " expect=" + expect[attr]);
});
// 3. Nhan chang 5 va 6 xuat hien trong tab (qua text node loai)
check("T3 co nhan chang 5", body.includes("chặng 5"));
check("T3 co nhan chang 6", body.includes("chặng 6"));
// 4. Tieu de cac phan he ghi chang 2-6, khong con chang 2-4
["Ngữ pháp chặng 1–6", "Đọc chặng 1–6", "Nghe chặng 1–6", "Nói chặng 1–6", "Nhập vai chặng 1–6", "Viết chặng 1–6"].forEach(function (s) {
  check("T4 tieu de " + s, body.includes(s));
});
check("T4 khong con nhan chang 2–4", !body.includes("chặng 2–4"));
console.log(fail === 0 ? "ALL PASS" : fail + " FAIL");
process.exit(fail === 0 ? 0 : 1);
