/* Patch test W1-G — doi 8.552 the cu EN sang chuan My + 3 muc nho (W1-E §8).
   Chay: PROBE_BASE=<thu-muc-kiem-chung> NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v315_w1g.js
   (mac dinh BASE = ~/workspace/ielts-rebuild; kiem tren ban copy thi dat PROBE_BASE=<sandbox>.)
   Kiem tren runtime (jsdom): the cu (si<423) khong con dau Anh; IPA tung the khop
   gia tri aligner/override; EN 574 bo / 13.798 the (SUA 25/12 v317 doi chieu: 13.785->13.800 do +15 the CEFR-J v1.6); speciality dung vi tri;
   sulphur / shakespearean / soviet dung; TC khong doi.
   Khong day live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71 = fs.readdirSync(BASE).filter(function (f) { return /^g71_.*\.js$/.test(f); }).sort();
const g71Src = g71.map(function (f) { return fs.readFileSync(BASE + "/" + f, "utf8"); }).join("\n;\n");

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;\n" + g71Src + "\n;window.__CONTENT = (typeof CONTENT !== 'undefined' ? CONTENT : null);");
const C = w.__CONTENT;
check("HARNESS eval xong, CONTENT co vocab", !!C && Array.isArray(C.vocab), "sets=" + (C && C.vocab && C.vocab.length));

const VOW = "aeiouəɛɔʊɪæɑʌ";
const reIE = new RegExp("(?<![" + VOW + "])ɪə");
const reUE = new RegExp("(?<![" + VOW + "])ʊə");
const reEE = new RegExp("(?<![" + VOW + "])eə");
const bareE = (ipa) => (String(ipa || "").match(/e(?![ɪə])/g) || []).length;

let oldTotal = 0, oldGb = 0, oldParen = 0, oldUmlaut = 0, oldBareE = 0, oldCentr = 0;
const oldBad = [];
(C.vocab.slice(0, 423) || []).forEach(function (s, si) {
  (s.cards || []).forEach(function (c, pos) {
    oldTotal++;
    const ipa = c.ipa || "";
    if (ipa.includes("əʊ") || ipa.includes("ɒ")) { oldGb++; oldBad.push(si + ":" + pos + " " + c.w + " " + ipa); }
    if (ipa.includes("(ɹ)")) oldParen++;
    if (ipa.includes("ɜ")) oldUmlaut++;
    if (bareE(ipa) > 0) oldBareE++;
    if (reIE.test(ipa) || reUE.test(ipa) || reEE.test(ipa)) oldCentr++;
  });
});
check("SUA 26/12 v320: 8.554->8.555 do +1 the minster (bo 360) trong 423 bo cu; SUA 25/12 v318 GA-fix: 8.553->8.554 do +1 the storey bo 130 (CEFR-J v1.6, nam trong 423 bo cu); SUA 23/12 v315 F5a: 13.784->13.785 do +1 the recess bo 53; SUA 31/12 v332: the cu 8555->8561 do +6 the A12 trong 423 bo cu (like/class/storybooks/fungi/sweet/telegraph; puppet/vinyl nam ngoai 423 bo cu); W1G-A1 the cu = 8.561", oldTotal === 8561, "total=" + oldTotal);
check("W1G-A2 the cu 0 dau Anh əʊ/ɒ", oldGb === 0, "gb=" + oldGb + " " + oldBad.slice(0, 3).join(" | "));
check("W1G-A3 the cu 0 (ɹ)", oldParen === 0, "paren=" + oldParen);
check("W1G-A4 the cu 0 /ɜ/", oldUmlaut === 0, "umlaut=" + oldUmlaut);
check("W1G-A5 the cu 0 /e/ tran (tru /eɪ/)", oldBareE === 0, "bareE=" + oldBareE);
check("W1G-A6 the cu 0 diphthong tam that ɪə/ʊə/eə", oldCentr === 0, "centr=" + oldCentr);

let enTotal = 0;
C.vocab.forEach(function (s) { enTotal += (s.cards || []).length; });
check("SUA 01/01 v335: 574->575, 13806->13821 do +1 bo/+15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; SUA 23/12 v315 F5a: 13.784->13.785 do +1 the recess bo 53; W1G-B1 EN 574 bo / 13.798 the", C.vocab.length === 575 && enTotal === 13821, "sets=" + C.vocab.length + " cards=" + enTotal);

function enCard(si, ci) { return ((C.vocab[si] || {}).cards || [])[ci]; }
const SP = [
  ["exit", 120, 19, "/ˈɛɡzɪt/"], ["calculator", 107, 16, "/ˈkælkjəˌleɪtɚ/"],
  ["artificial intelligence", 3, 2, "/ˌɑːɹtɪˈfɪʃəl ɪnˈtɛlədʒəns/"],
  ["farewell party", 317, 17, "/ˌfɛɹˈwɛl ˈpɑːɹti/"],
  ["voice message", 320, 9, "/ˈvɔɪs ˌmɛsədʒ/"],
  ["rush hour", 52, 10, "/ˈɹʌʃ ˌaʊɚ/"],
  ["team leader", 309, 9, "/ˈtiːm ˌliːdɚ/"],
  ["smoke alarm", 51, 2, "/ˈsmoʊk əˌlɑːɹm/"],
  ["peer review", 71, 16, "/ˈpɪɹ ɹɪˌvjuː/"],
  ["fire extinguisher", 51, 1, "/ˈfaɪɚ ɪkˈstɪŋɡwɪʃɚ/"],
  ["first aid", 51, 0, "/ˌfɝːst ˈeɪd/"],
  ["put off", 138, 7, "/ˌpʊt ˈɔːf/"],
  ["to upgrade software", 176, 18, "/tə ʌpˈɡɹeɪd ˈsɔːfˌtwɛɹ/"],
  ["route", 10, 11, "/ɹaʊt/"], ["router", 50, 2, "/ˈɹaʊtɚ/"],
  ["torrential", 354, 16, "/təˈɹɛnʃəl/"],
  ["overcast", 49, 9, "/ˈoʊvɚˌkæst/"],
  ["zoologist", 354, 18, "/zoʊˈɑːlədʒɪst/"], /* SUA 23/12 v315 F5a muc 20: IPA My /ɪst/ theo Cambridge US */
  ["zoology", 354, 19, "/zoʊˈɑːlədʒi/"],
  ["an AI-assisted diagnosis", 262, 15, "/ən eɪ aɪ əˈsɪstɪd ˌdaɪəɡˈnoʊsəs/"],
  ["in the near future", 328, 19, "/ɪn ðə nɪɹ ˈfjuːtʃɚ/"],
  ["sulphur", 355, 13, "/ˈsʌlfɚ/"],
  ["buffet", 30, 10, "/bəˈfeɪ/"] /* SUA 23/12 v315 F5a muc 20: IPA My theo Cambridge US */
];
SP.forEach(function (t) {
  const c = enCard(t[1], t[2]);
  check("W1G-C spot " + t[0], !!c && c.w === t[0] && c.ipa === t[3], c ? ("w=" + c.w + " ipa=" + c.ipa) : "MISSING");
});

/* speciality: bo 563, truoc specialty, du 8 truong, IPA /ˌspɛʃiˈæləti/ */
const s563 = C.vocab[563] || {};
const spIdx = (s563.cards || []).findIndex(function (c) { return c.w === "speciality"; });
const stIdx = (s563.cards || []).findIndex(function (c) { return c.w === "specialty"; });
const sp = spIdx >= 0 ? s563.cards[spIdx] : null;
check("W1G-D1 speciality o bo 563 truoc specialty", spIdx >= 0 && stIdx === spIdx + 1, "sp=" + spIdx + " st=" + stIdx + " n=" + (s563.cards || []).length);
check("W1G-D2 speciality IPA /ˌspɛʃiˈæləti/ + du 8 truong", !!sp && sp.ipa === "/ˌspɛʃiˈæləti/" &&
  ["w", "ipa", "vi", "col", "ex", "exv", "use", "err"].every(function (k) { return sp[k]; }),
  sp ? JSON.stringify(sp) : "MISSING");

/* sulphur: err theo IUPAC 1990/RSC 1992, khong con 'IELTS theo en-GB' */
const sul = enCard(355, 13);
check("W1G-E1 sulphur err theo IUPAC + chuan My", !!sul && sul.err.indexOf("IUPAC (1990, RSC 1992)") >= 0 &&
  sul.err.indexOf("IELTS theo en-GB") < 0 && sul.err.indexOf("sulfur") >= 0, sul ? sul.err.slice(0, 120) : "MISSING");
check("W1G-E2 sulphur use chuan My", !!sul && sul.use.indexOf("Anh-Mỹ dùng sulfur") >= 0, sul ? sul.use.slice(0, 120) : "MISSING");

/* viet hoa vi du */
const sh = enCard(560, 23);
check("W1G-F1 shakespearean ex viet hoa Shakespearean", !!sh && sh.ex.indexOf("a Shakespearean play") >= 0, sh ? sh.ex : "MISSING");
const sv = enCard(562, 29); /* SUA 25/12 v318 GA-fix: (562,28)->(562,29) do the moi "southwards" (CEFR-J v1.6) chen vao [562,28] day soviet xuong [562,29] — do bang ham that, probe_en.js: soviet [562,29], southwards [562,28], shakespearean van [560,23], sulphur van [355,13] */
check("W1G-F2 soviet ex viet hoa Soviet", !!sv && sv.ex.indexOf("The Soviet era") >= 0, sv ? sv.ex : "MISSING");

/* use/err khang dinh chuan My: khong con 'track nay dung' dang Anh, khong con 'hoc en-GB' */
let trackGb = 0, hocGb = 0;
C.vocab.slice(0, 423).forEach(function (s) {
  (s.cards || []).forEach(function (c) {
    const t = (c.err || "") + " " + (c.use || "");
    if (/track này dùng (motorway|pavement|queue|petrol station|cash machine|bill|takeaway|film|football|revise|have a shower|do the washing-up|studio flat|lie-in|car park|form tutor|washing-up|rubbish)/.test(t)) trackGb++;
    if (t.indexOf("học en-GB") >= 0) hocGb++;
  });
});
check("W1G-G1 khong con 'track nay dung' dang Anh", trackGb === 0, "n=" + trackGb);
check("W1G-G2 khong con 'hoc en-GB'", hocGb === 0, "n=" + hocGb);

/* TC khong doi (W1-G khong sua TC): /e/ tran van 1.508 the */
let tcBareE = 0, tcTotal = 0;
(w.TC_VOCAB || []).forEach(function (s) {
  (s.cards || []).forEach(function (c) { tcTotal++; if (bareE(c.ipa) > 0) tcBareE++; });
});
check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; W1G-H1 TC khong doi: 6.228 the, /e/ tran 1.508", tcTotal === 6228 && tcBareE === 1508, "total=" + tcTotal + " bareE=" + tcBareE);

console.log("\n==== test_v315_w1g: PASS " + pass + " / FAIL " + fail + " ====");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
