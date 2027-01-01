// v285-082(b) REWRITE 22/12 W1-E — lint IPA theo ky nguyen bo (Linh quyet giong My 13:28 19/12).
// LY DO VIET LAI:
//  (1) Ban cu quet TEXT bang regex /"ipa"\s*:\s*"([^"]*)"/ — chi khop truong ipa
//      co key trong ngoac kep (dang JSON). The tu vung viet dang JS literal
//      (ipa: "..." khong ngoac kep) HOAN TOAN khong duoc quet: sau W1-E chi
//      108/1.273 the moi chua oʊ/ɚ/ɝ lot vao tam quet cu (108 the nam o khoi
//      JSON-style, vd partner /ˈpɑɹtnɚ/ dong 222074 content-new.js).
//  (2) Tien de cu "EN la en-GB, cam oʊ/ɚ/ɝ" da sai: W1-E dao nguoc G3a, dua
//      5.231 the moi (si>=423) ve IPA My theo quyet cua Linh; the cu (si<423)
//      van giu en-GB. Track EN hien la 2 ky nguyen: cu Anh, moi My.
// KIEM BANG RUNTIME (jsdom, nhu test_v213_data.js): nap config + content.js +
// content-new.js + inline index.html + g71_*.js, bat CONTENT trong cung eval
// (jsdom khong giu const qua cac eval rieng — xem test_v213/v204).
// Chay: PROBE_BASE=<thu-muc-kiem-chung> NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v285_lint_ipa_us.js
//   (mac dinh PROBE_BASE = ~/workspace/ielts-rebuild; kiem tren ban copy thi
//   dat PROBE_BASE=<sandbox> va chay tu thu muc sandbox.)
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }
const htmlSrc = fs.readFileSync(path.join(BASE, "index.html"), "utf8");
const read = (f) => fs.readFileSync(path.join(BASE, f), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(BASE).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(BASE, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(read("config.js") + "\n" + read("content.js") + "\n" + read("content-new.js") + "\n" + inlines + "\n" + g71Src + "\n;window.__W1E={CONTENT:CONTENT,TC_VOCAB:TC_VOCAB};");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(2); }
const vocab = w.__W1E.CONTENT.vocab;
const usPat = /oʊ|ɚ|ɝ/;
const gbPat = /əʊ|ɒ|ɜː|\(ɹ\)/;
const bareE = (ipa) => (String(ipa || "").match(/e(?![ɪə])/g) || []).length;
let oldUs = 0, oldGb = 0, oldTotal = 0, newUs = 0, newGb = 0, newBareE = 0, newTotal = 0;
const newGbList = [], newBareEList = [];
vocab.forEach((s, si) => (s.cards || []).forEach((c) => {
  const ipa = c.ipa || "";
  if (si < 423) {
    oldTotal++;
    if (usPat.test(ipa)) oldUs++;
    if (ipa.includes("əʊ") || ipa.includes("ɒ")) oldGb++;
  } else {
    newTotal++;
    if (usPat.test(ipa)) newUs++;
    if (gbPat.test(ipa)) { newGb++; newGbList.push(si + ":" + c.w + "=" + ipa); }
    if (bareE(ipa) > 0) { newBareE++; newBareEList.push(si + ":" + c.w + "=" + ipa); }
  }
}));
// yeah /jeə/ la truong hop /eə/ duy nhat duoc phep o the moi (Cambridge US /jeə/).
const newEa = [];
vocab.forEach((s, si) => { if (si >= 423) (s.cards || []).forEach((c) => { if ((c.ipa || "").includes("eə")) newEa.push(c.w + "=" + c.ipa); }); });
check("SUA 26/12 v320: 2.852->2.853 do +1 the minster (bo 360, /ɚ/) trong 423 bo cu; b-cu: 2.853 the cu (si<423) chua oʊ/ɚ/ɝ (" + oldTotal + " the cu) (SUA 23/12 v315 F6: 2.851 -> 2.852 do proceeds them /oʊ/ theo Cambridge US) (SUA 23/12 W1-G: 0 -> 2.851 do doi the cu sang My)", oldUs === 2853, "bad=" + oldUs);
check("b-moi-gb: 0 the moi (si>=423) chua dau Anh əʊ/ɒ/ɜː/(ɹ) (" + newTotal + " the moi)", newGb === 0, JSON.stringify(newGbList.slice(0, 5)));
check("b-moi-e: 0 the moi chua /e/ tran (ngoai /eɪ/, /eə/)", newBareE === 0, JSON.stringify(newBareEList.slice(0, 5)));
check("b-moi-ea: /eə/ o the moi chi co yeah /jeə/ (SUA 22/12 W1-E)", newEa.length === 1 && newEa[0] === "yeah=/jeə/", JSON.stringify(newEa));
check("SUA 01/01 v335: 1.280->1.282 do +2 the moi Octanove chua oʊ/ɚ/ɝ (socialization /oʊ/, pressurization /ɚ/); b-moi-us: 1.282 the moi chua oʊ/ɚ/ɝ (pin W1-E, do lai runtime 22/12; SUA 25/12 v318 GA-fix: 1.273 -> 1.282 do +9 the CEFR-J v1.6 chua oʊ/ɚ/ɝ — yoghourt, forwards, westwards, eastwards, northwards, programer, programing, skywards, southwards — do lai bang ham that, probe_en.js, khop GA run 51764706449; SUA 30/12 v330: 1.282->1.280 do xoa 2 the programer/programing chua oʊ (VC-TC))", newUs === 1282, "us=" + newUs);
check("b-cu-gb: 0 the cu chua əʊ/ɒ (SUA 23/12 W1-G: 2.149 -> 0 do doi the cu sang My)", oldGb === 0, "gb=" + oldGb);
check("SUA 01/01 v335: 574->575, 13806->13821 do +1 bo/+15 the moi Octanove; SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; SUA 23/12 v315 F5a: 13.784->13.785 do +1 the recess bo 53; b-tong: EN 574 bo / 13.798 the (SUA 23/12 W1-G: 13.783 -> 13.784 do +1 the speciality; SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC))", vocab.length === 575 && oldTotal + newTotal === 13821, "sets=" + vocab.length + " cards=" + (oldTotal + newTotal));
console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
