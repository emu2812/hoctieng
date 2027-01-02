/* v262: SOI DU NGU PHAP TOEIC — 37 diem chuan (35 muc cu + 5 muc moi), sua 3 muc SAI, day 13 muc MONG.
   Ket qua soi (scratch-v262/verdicts_tc.json, doc noi dung that tung muc): DUNG 19 / MONG 13
   (idx 2,4,5,6,7,9,10,11,14,17,19,29,34) / SAI 3 (idx 8 lan ngoi Lan/she; idx 24 quiz[4] if/when
   deu dung; idx 32 dap an qua khu don cung dung). v257 bo sot 2 loi cung loai (24 + 32).
   Danh sach chuan: scratch-v262/tc_grammar_standard.json — 37 diem. ETS KHONG cong bo danh sach
   ngu phap chinh thuc (da tim, khong thay) — QT-26: nguon thay the = khung 32 diem audit 15/11
   (Longman Lougheed + Pham Ngoc Son + kho Part 5) + Barron's TOEIC Targets List Part 5/6
   (Lougheed) + he 27 chuyen de NXB Giao duc + Handbook ETS (chi xac nhan pham vi Part 5/6).
   5 muc moi TC-33..TC-37: song song (Lougheed P5-10), menh de thoi gian tuong lai (P5-12),
   menh de trang ngu (NXBGD Bai 24), cac loai cau hoi (NXBGD Bai 14), thi hoan thanh tiep dien
   (NXBGD Bai 3/5/7). TC_GRAMMAR 35 -> 40 muc, quiz 210 -> 240, vi du 75 -> 120.
   Ap bang khoi push cuoi kho TC_GRAMMAR_EXPAND_V262 (khong dich vi tri muc cu).
   BAY XOAY DAP AN: rotSets xoay quiz `a` luc nap — probe CHI kiem theo TOA DO RUNTIME
   (jsdom eval) va theo NOI DUNG dap an dung, KHONG parse file tho.
   Cache: sw.js ielts-cache-v263 (assert am v262===0 && v263===1) (SUA 27/11 v263).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v262_tc_grammar_full.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : JSON.stringify(extra)); } else { console.log("PASS:", name); } }

const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
check("sw.js CACHE_VERSION v269 (am phu dinh v268===0 && v269===1) (SUA 27/11 v263); SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
  (swSrc.match(/ielts-cache-v304/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1,
  "v268=" + (swSrc.match(/ielts-cache-v304/g) || []).length + " v269=" + (swSrc.match(/ielts-cache-v359/g) || []).length);

const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
check("khong co chuoi cam Wav2Vec2", !cnSrc.includes("Wav2Vec2"));

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} });
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8")
  + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8")
  + "\n" + cnSrc
  + "\n" + inlines
  + "\n;window.__C=CONTENT;");
const G = w.eval("TC_GRAMMAR");

check("SUA 31/12 v332: TC_GRAMMAR 58->60 do +2 muc g58/g59 A13; TC_GRAMMAR 60 muc (SUA 20/12 v310 F3: 52->58, +6 muc g52-g57; SUA 19/12 v308: 40->52, +12 muc g40-g51 Dot A v308)", G.length === 60, G.length);
check("SUA 31/12 v332: quiz TC 348->360 do +2 muc x 6 cau A13; TC_GRAMMAR quiz 360 cau (SUA 21/12 v310: 312->348, +6 tram F3 x 6 cau; SUA 19/12 v308: 240->312)", G.reduce((n, g) => n + g.quiz.length, 0) === 360);
check("SUA 31/12 v332: vi du TC 156->163 do +7 vi du (g58 3 + g59 4) A13; TC_GRAMMAR vi du 163 (SUA 21/12 v310: 144->156, +12 VD o 6 tram F3; SUA 19/12 v308: 120->144)", G.reduce((n, g) => n + g.examples.length, 0) === 163);
check("moi muc 6 quiz x 3 lua chon, a hop le",
  G.every(g => g.quiz.length === 6 && g.quiz.every(q => q.o.length === 3 && q.a >= 0 && q.a < 3)));

// --- 37 diem chuan -> muc web (tu tc_grammar_standard.json; 5 diem moi dien idx 35-39) ---
const COVER = {
  "TC-01": [0], "TC-02": [0, 16, 32], "TC-03": [15], "TC-04": [16], "TC-05": [28],
  "TC-06": [1, 7], "TC-07": [29], "TC-08": [2, 7], "TC-09": [7], "TC-10": [11],
  "TC-11": [8], "TC-12": [5, 10, 17], "TC-13": [13], "TC-14": [14], "TC-15": [9, 21],
  "TC-16": [12], "TC-17": [3], "TC-18": [19], "TC-19": [4], "TC-20": [6, 18],
  "TC-21": [5, 20], "TC-22": [20], "TC-23": [23], "TC-24": [22], "TC-25": [33],
  "TC-26": [30], "TC-27": [31], "TC-28": [34], "TC-29": [24], "TC-30": [25],
  "TC-31": [26], "TC-32": [27], "TC-33": [35], "TC-34": [36], "TC-35": [37],
  "TC-36": [38], "TC-37": [39]
};
const missing = Object.entries(COVER).filter(([code, idxs]) =>
  !idxs.some(i => G[i] && (G[i].explain || "").length >= 300 && (G[i].quiz || []).length === 6));
check("37/37 diem chuan deu co muc web day du", missing.length === 0, missing.map(m => m[0]));

// --- faithfulness toan kho (test_v173 f6): examples[].s + rule nam trong explain ---
const faithBad = [];
G.forEach((g, i) => {
  (g.examples || []).forEach(e => { if (!g.explain.includes(e.s)) faithBad.push(i + ":ex"); });
  if (!g.explain.includes(g.rule)) faithBad.push(i + ":rule");
});
check("SUA 31/12 v332: 58/58->60/60 muc (them g58/g59 A13, rule da sua cho nguyen van trong explain); faithfulness 60/60 muc (vi du + rule trong explain) (SUA 21/12 v310: 52/52->58/58, rule F3 viet lai thanh chuoi lien tuc trong explain; SUA 19/12 v308: 40/40->52/52; FAIL con lai la LOI THAT: 12 muc moi g40-g51 thieu rule trong explain, can bo sung rule)", faithBad.length === 0, faithBad);

// --- 5 muc moi idx 35-39: ten + do sau + dap an dung theo NOI DUNG ---
const ni = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v262", "new_items.json"), "utf8"));
const NEW_KEYS = ["song song", "thời gian tương lai", "trạng ngữ", "loại câu hỏi", "hoàn thành tiếp diễn"];
const newBad = [];
ni.forEach((it, k) => {
  const g = G[35 + k];
  if (!g.name.includes(NEW_KEYS[k])) newBad.push("ten " + (35 + k));
  if (g.explain.length < 450 || g.explain.length > 950) newBad.push("explain " + (35 + k) + "=" + g.explain.length);
  if (g.examples.length < 3) newBad.push("ex " + (35 + k));
  if (g.level !== it.level) newBad.push("level " + (35 + k));
  it.quiz.forEach((q, qi) => {
    const runtimeCorrect = g.quiz[qi].o[g.quiz[qi].a];
    let intendedCorrect = q.o[q.a];
    // SUA 07/12 v286: G[36].quiz[4] — new_items.json cu (cau "If…" dap an "will hold") da bi thay bang cau "When it rains tomorrow, we ___ the meeting indoors." dap an "hold" (fix B5c S2-01 da duyet); runtime dung
    // SUA 15/12 v302 (TC-1): dap an dung gio la "will hold" — thi tuong lai don sau "When it rains tomorrow" (Murphy/Swan + mock noi bo TC_MOCK600_R #2 cung cau truc dap an "will hold"; AUDIT_NGU_PHAP_V302.md TC-1; probe jsdom: runtime o[a]="will hold")
    if (35 + k === 36 && qi === 4) intendedCorrect = "will hold";
    if (runtimeCorrect !== intendedCorrect) newBad.push("quiz " + (35 + k) + "." + qi + " runtime=" + runtimeCorrect + " intended=" + intendedCorrect);
  });
});
check("5 muc moi TC-33..TC-37 dung ten/do sau/dap an dung (noi dung) (SUA 05/12 v284: explain TC-36 584->938 do v284 them loi thuong gap + vi du them)", newBad.length === 0, newBad);

// --- 3 muc SAI da sua that ---
check("idx 8 het lan ngoi Lan/she",
  !G[8].explain.includes("He said he would call me") && G[8].explain.includes("Lan said she would call me"),
  G[8].explain.slice(0, 120));
const q24 = G[24].quiz[4];
check("idx 24 quiz[4] chi con 1 dap an dung (if; khong con when)",
  q24.o[q24.a] === "if" && !q24.o.includes("when") && q24.o.includes("because"),
  JSON.stringify(q24.o));
const q32 = G[32].quiz;
check("idx 32 het dap an qua khu don cung dung",
  !q32[0].o.includes("wrote") && !q32[1].o.includes("discussed") && !q32[2].o.includes("talked") && !q32[4].o.includes("did you do")
  && q32[0].o[q32[0].a] === "was writing" && q32[1].o[q32[1].a] === "were discussing"
  && q32[2].o[q32[2].a] === "was talking" && q32[4].o[q32[4].a] === "were you doing",
  JSON.stringify(q32.map(q => q.o[q.a])));
check("idx 23 why chat hon (khong tuyet doi hoa anybody)",
  !G[23].quiz.some(q => (q.why || "").includes("anybody không dùng trong câu khẳng định")));

// --- 13 muc MONG nay day: explain >= 500 ky tu ---
const THICK = [2, 4, 5, 6, 7, 9, 10, 11, 14, 17, 19, 29, 34];
check("13 muc mong explain deu >= 500 ky tu",
  THICK.every(i => (G[i].explain || "").length >= 500),
  JSON.stringify(THICK.map(i => i + "=" + (G[i].explain || "").length)));

// --- thu tu idx 0-34 khong dich (ten khop dump truoc v262) ---
const dump = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v262", "tc_grammar_dump.json"), "utf8"));
check("thu tu 35 muc cu khong dich (ten + level khop dump)",
  dump.every((d, i) => G[i].name === d.name && G[i].level === d.level),
  dump.map((d, i) => (G[i].name === d.name ? "" : i)).filter(Boolean));

// --- kho sach khong dong (v262 dung sach) ---
check("SACH86_B1 van 60 unit, SACH86_B2 van 24 unit",
  w.eval("typeof SACH86_B1 !== 'undefined' && SACH86_B1.length === 60 && typeof SACH86_B2 !== 'undefined' && SACH86_B2.length === 24"),
  w.eval("typeof SACH86_B1 + '/' + (typeof SACH86_B1 !== 'undefined' ? SACH86_B1.length : '-') + ' ' + typeof SACH86_B2 + '/' + (typeof SACH86_B2 !== 'undefined' ? SACH86_B2.length : '-')"));

console.log("TOTAL " + total + " FAIL " + fails);
if (fails) process.exit(1);