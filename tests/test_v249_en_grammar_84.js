/* v249: EN ngu phap 84/84 — KIEM CHUNG, khong them muc moi.
   Ket luan v241 "82/84 (thieu intensifiers; will ? CD)" la LOI PHEP DO, khong phai kho thieu:
   - Intensifiers: matcher v241 tim "intensifier"/"very/really" nhung muc that viet tieng Viet
     "Tu tang cuong" + "very, really, quite" (phay) -> 0 hit -> ket luan THIEU sai.
   - Will: ghi chu tay "khong co muc will rieng" be tu audit 15/11 ma khong kiem lai —
     dot v193 (15/11) da them muc #116 "Will — quyet dinh tuc thi, loi hua va loi de nghi".
   - Cung loi matcher nay con lam lech 2 diem khac (A2-06, B1-04) — nhung tac gia v241 DA sua
     tay 2 diem do trong measure_en.json (note: "auto-rule doi... -> sai"), chi sot lai
     A1-19 + A2-03. Probe nay sua ca 4 cho lech bang may, khong sua tay.
   Ca hai muc deu co tu v193, co trong backup-v241-pre (live v240 — dung ban v241 da do),
   du hook/explain (mo "Vi du truoc nhe:")/3 vi du/quiz 8 cau, va toi duoc qua lo trinh
   (rbBuildChSteps theo band) + tab Luyen tap (Tram ngu phap) + quiz vao kiem tra cuoi chuong.
   Probe nay: (a) tai hien phep do goc -> dung 3 cho lech cua auto-rule (chung minh loi do);
   (b) do lai bang tu khoa DA SUA -> 84/84; (c) kiem cau truc + toi duoc + dap an phan biet
   (QT-12, da soi tung cau bang mat); (d) ghim tong kho khong doi 161 muc / 1.386 quiz.
   v249 KHONG doi file noi dung nao nen KHONG bump cache (sw.js van v248) — probe nay
   co tinh KHONG chua assert cache de tranh bay bulk bump (xem AGENTS.md).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v249_en_grammar_84.js
   tai ~/workspace/ielts-rebuild */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines.join("\n") + "\n;window.__C = CONTENT;");
} catch (e) { console.log("EVAL ERROR:", e.message); process.exit(1); }
const C = w.__C;
const gram = C.grammar || [];

/* Lay danh sach 84 diem chuan goc tu scratch-v241/measure_en.js (khong chep tay). */
const mSrc = fs.readFileSync(path.join(DIR, "scratch-v241", "measure_en.js"), "utf8");
const mRule = /const RULES = \[([\s\S]*?)\n\];/.exec(mSrc);
if (!mRule) { console.log("FAIL: khong tach duoc RULES tu measure_en.js"); process.exit(1); }
const RULES = eval("[" + mRule[1] + "]");

const gtext = gram.map(g => [g.name, g.explain, g.rule, (g.examples || []).join(" "), g.tip, g.note].filter(Boolean).join("\n ").toLowerCase());
function findIdx(kwGroups, excludeRe) {
  const hits = [];
  gtext.forEach((t, i) => {
    if (excludeRe && excludeRe.test(gram[i].name || "")) return;
    if (kwGroups.every(grp => grp.some(k => t.includes(k)))) hits.push(i);
  });
  return hits;
}
function coverage(rules) {
  return rules.map(([code, label, level, groups]) => {
    const excl = code === "EN-B2-01" ? /tiếp diễn/i : null;
    return { code, hits: findIdx(groups, excl) };
  });
}

/* ============ A: tai hien phep do v241 bang tu khoa GOC ============ */
console.log("\n== A: tai hien phep do v241 (tu khoa goc) ==");
{
  const cov = coverage(RULES);
  check("A1 RULES = 84 diem chuan (20 A1 + 18 A2 + 14 B1 + 16 B2 + 9 C1 + 7 IELTS)", RULES.length === 84, "got " + RULES.length);
  const a119 = cov.find(x => x.code === "EN-A1-19");
  check("A2 tu khoa goc EN-A1-19 = 0 hit (tai hien loi do v241: 'intensifier'/'very/really' khong co trong text muc)", a119.hits.length === 0, "hits=" + a119.hits.join(","));
  const a203 = cov.find(x => x.code === "EN-A2-03");
  check("A3 tu khoa goc EN-A2-03 ('will') TRUNG muc #116 — ghi chu tay 'khong co muc will rieng' trai du lieu", a203.hits.includes(116), "hits=" + a203.hits.slice(0, 8).join(","));
  const missOrig = cov.filter(x => !x.hits.length).map(x => x.code);
  check("A4 phep do goc (auto-rule) thieu dung 3 diem: A1-19 + A2-06 + B1-04 (v241 sua tay 2 diem sau, sot A1-19/A2-03)", missOrig.length === 3 && missOrig.join(",") === "EN-A1-19,EN-A2-06,EN-B1-04", "miss=" + missOrig.join(","));
}

/* ============ B: do lai bang tu khoa DA SUA -> 84/84 ============ */
console.log("\n== B: do lai bang tu khoa da sua ==");
{
  const fixed = RULES.map(r => {
    if (r[0] === "EN-A1-19") return ["EN-A1-19", "Intensifiers", "A1", [["từ tăng cường", "intensifier", "very, really", "very/really", "very / really"]]];
    if (r[0] === "EN-A2-03") return ["EN-A2-03", "Will", "A2", [["will — quyết định tức thì"]]];
    if (r[0] === "EN-B1-04") return ["EN-B1-04", "2nd conditional", "B1", [["điều kiện loại 2", "loại 1 và 2", "loại 1, 2, 3"]]];
    return r;
  });
  const cov = coverage(fixed);
  /* EN-A2-06 (Zero & 1st): hai nua duoc day o 2 muc RIENG (#117 zero, #7/#53/#102 loai 1) —
     auto-rule doi ca 2 trong 1 muc la sai (note trong measure_en.json). Kiem cheo muc. */
  const zeroHits = findIdx([["điều kiện loại 0", "zero conditional"]]);
  const firstHits = findIdx([["điều kiện loại 1"]]);
  const miss = cov.filter(x => x.code !== "EN-A2-06" && !x.hits.length).map(x => x.code);
  const a206ok = zeroHits.length > 0 && firstHits.length > 0;
  check("B1 84/84 diem CO day du (0 thieu) voi tu khoa da sua", miss.length === 0 && a206ok, "miss=" + miss.join(",") + " A2-06 zero=" + zeroHits.join(",") + " first=" + firstHits.join(","));
  check("B1a EN-A2-06: zero conditional co muc rieng #117 + loai 1 co #7/#53/#102", zeroHits.includes(117) && firstHits.some(i => [7, 53, 102].includes(i)), "zero=" + zeroHits.join(",") + " first=" + firstHits.join(","));
  check("B2 EN-A1-19 trung muc 'Tu tang cuong: very, really, quite'", coverage(fixed).find(x => x.code === "EN-A1-19").hits.includes(114), "hits=" + coverage(fixed).find(x => x.code === "EN-A1-19").hits.join(","));
  check("B3 EN-A2-03 trung dung muc 'Will — quyet dinh tuc thi...'", coverage(fixed).find(x => x.code === "EN-A2-03").hits.length === 1 && coverage(fixed).find(x => x.code === "EN-A2-03").hits[0] === 116, "hits=" + coverage(fixed).find(x => x.code === "EN-A2-03").hits.join(","));
}

/* ============ C: cau truc 2 muc (tim theo ten, khong ghim chi so cung) ============ */
console.log("\n== C: cau truc 2 muc ==");
const inten = gram.find(g => /tăng cường/i.test(g.name || ""));
const will = gram.find(g => /^will/i.test(g.name || ""));
{
  check("C1 dung 1 muc intensifiers trong kho", gram.filter(g => /tăng cường/i.test(g.name || "")).length === 1);
  check("C2 dung 1 muc will trong kho", gram.filter(g => /^will/i.test(g.name || "")).length === 1);
  check("C3 intensifiers: ten dung 'Tu tang cuong: very, really, quite'", inten && inten.name === "Từ tăng cường: very, really, quite", inten && inten.name);
  check("C4 will: ten dung 'Will — quyet dinh tuc thi, loi hua va loi de nghi'", will && will.name === "Will — quyết định tức thì, lời hứa và lời đề nghị", will && will.name);
  check("C5 intensifiers: fam + level (Band 3,0)", inten && inten.fam === "Tính từ, trạng từ và so sánh" && inten.level === "Band 3,0", inten && (inten.fam + " / " + inten.level));
  check("C6 will: fam + level (Band 3,5)", will && will.fam === "Động từ khuyết thiếu" && will.level === "Band 3,5", will && (will.fam + " / " + will.level));
  [ ["C7", inten], ["C8", will] ].forEach(([tag, g]) => {
    check(tag + " hook co + explain mo bang 'Vi du' (QT-23 vi du truoc)", g && String(g.hook || "").length > 10 && /^ví dụ/i.test(String(g.explain || "").trim()), g && String(g.explain || "").slice(0, 40));
    check(tag + "a 3 vi du, deu co dich tieng Viet", g && (g.examples || []).length === 3 && g.examples.every(e => /—/.test(e)), g && ((g.examples || []).length));
    check(tag + "b quiz = 8 cau, moi cau 3 lua chon, a hop le, why co, lua chon khac nhau", g && (g.quiz || []).length === 8 && g.quiz.every(q => q.q && (q.o || []).length === 3 && q.a >= 0 && q.a <= 2 && String(q.why || "").length > 5 && new Set(q.o).size === 3), g && ((g.quiz || []).length));
  });
}

/* ============ D: noi dung QT-12 — dap an phan biet, da soi tung cau ============ */
console.log("\n== D: noi dung QT-12 (dap an phan biet) ==");
{
  check("D1 intensifiers Q5 'It was ___ perfect!' -> absolutely (tinh tu cuc doan)", inten.quiz[4].o[inten.quiz[4].a] === "absolutely", inten.quiz[4].o[inten.quiz[4].a]);
  check("D2 intensifiers Q4 \"I'm ___ sure...\" -> quite (quite sure = hoan toan chac chan)", inten.quiz[3].o[inten.quiz[3].a] === "quite", inten.quiz[3].o[inten.quiz[3].a]);
  check("D3 intensifiers explain day quite 2 nghia + cam very + tinh tu cuc doan", /quite sure/.test(inten.explain) && /không dùng very với tính từ cực đoan/.test(inten.explain) && /absolutely excellent/.test(inten.explain));
  check("D4 will Q7 chon cau dung -> 'If I have time, I'll help you.' (cam will trong ve if)", will.quiz[6].o[will.quiz[6].a] === "If I have time, I'll help you.", will.quiz[6].o[will.quiz[6].a]);
  check("D5 will Q6 \"He won't help us\" -> tu choi (won't = refuses)", /^He refuses/.test(will.quiz[5].o[will.quiz[5].a]), will.quiz[5].o[will.quiz[5].a]);
  check("D6 will explain du 4 dung: quyet dinh tuc thi + loi hua + de nghi + tu choi, kem won't", /quyết định tức thì/.test(will.explain) && /lời hứa/.test(will.explain) && /đề nghị/.test(will.explain) && /từ chối/.test(will.explain) && /won't/.test(will.explain));
  check("D7 will explain tro dung muc #17 cho du doan (khong day trung)", /mục dự đoán biểu đồ \(#17\)/.test(will.explain));
  check("D8 intensifiers explain phan biet very/really + quite = kha / hoan toan", /nhấn mạnh hơn very/.test(inten.explain) && /quite good = khá tốt/.test(inten.explain) && /quite sure = hoàn toàn chắc chắn/.test(inten.explain));
}

/* ============ E: toi duoc qua lo trinh + tong kho khong doi ============ */
console.log("\n== E: toi duoc + tong kho ==");
{
  const steps = w.eval("rbBuildChSteps()");
  const s30 = (steps["Band 3,0"] || []).filter(s => s.type === "Ngữ pháp");
  const s35 = (steps["Band 3,5"] || []).filter(s => s.type === "Ngữ pháp");
  check("E1 lo trinh Band 3,0 co buoc 'Tu tang cuong: very, really, quite'", s30.some(s => s.title === inten.name), "grammar steps Band 3,0=" + s30.length);
  check("E2 lo trinh Band 3,5 co buoc 'Will — quyet dinh tuc thi...'", s35.some(s => s.title === will.name), "grammar steps Band 3,5=" + s35.length);
  check("E3 buoc ngu phap tro dung chi so muc (skillGramOld idx = vi tri trong CONTENT.grammar)", s30.some(s => s.lesson && s.lesson.idx === gram.indexOf(inten)) && s35.some(s => s.lesson && s.lesson.idx === gram.indexOf(will)));
  check("E4 tong kho khong doi: grammar = 161 muc", gram.length === 161, "got " + gram.length);
  const qTot = gram.reduce((a, g) => a + ((g.quiz || []).length), 0);
  check("E5 tong quiz ngu phap khong doi: 1.386 cau", qTot === 1386, "got " + qTot);
  check("E6 chuoi cam Wav2Vec2 = 0 trong content-new.js (QT-09)", cnSrc.indexOf("Wav2Vec2") < 0);
}

console.log("\nTONG V249 EN GRAMMAR 84: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
process.exit(fails ? 1 : 0);
