// Đo track EN cho v241 — CHỈ ĐO, KHÔNG SỬA. jsdom loader theo mẫu scratch-v214/loader.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "english-web-standalone", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(BASE, "english-web-standalone", "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = []; const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort().map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const capture = `;window.__C = CONTENT;
window.__M = {};
["RB_PH_WAVES","RB_PH1","RB_PH2","RB_PRON_TOPICS","RB_PRON_FIX","RB_PRON_TOPICS_BY_BAND","RB_CHAPTER_MAP","RB_STAGE_INFO","CEFR_LEVELS","IELTS_MOCKREAD_50","IELTS_MOCKREAD_60","IELTS_MOCKREAD_70","PRON_DIAG_SETS","RB_CH1_STEPS","IELTS_BAND_CEFR","RB_XP_LEVELS"].forEach(function(n){ try { window.__M[n] = eval(n); } catch(e){ window.__M[n] = "__ERR__:" + e.message; } });
["phAllOrder","rbBuildChSteps","learningSteps","homeProgressText","phOpenSym","phNextSym","rbChMissing","chapterTestQuestions","msOrder","cefrCoverageHTML","pronWeakData","renderMockTest","homePathInfo","trackCurrentScope89","rbChSteps"].forEach(function(n){ try { window.__M["fn_"+n] = typeof eval(n); } catch(e){ window.__M["fn_"+n] = "err:" + e.message; } });
try { window.__M.phOrder = phAllOrder(); } catch(e){ window.__M.phOrder = "err:" + e.message; }
try { window.__M.learnSteps = learningSteps(); } catch(e){ window.__M.learnSteps = "err:" + e.message; }
try { window.__M.homeProg = homeProgressText(); } catch(e){ window.__M.homeProg = "err:" + e.message; }
try { window.__M.chSteps = rbBuildChSteps(); } catch(e){ window.__M.chSteps = "err:" + e.message; }
try { window.__M.phOpen_m = phOpenSym("m"); window.__M.phOpen_ae = phOpenSym("\\u00e6"); window.__M.phOpen_sh = phOpenSym("\\u0283"); } catch(e){ window.__M.phOpen_err = e.message; }
try { window.__M.keys = Object.keys(CONTENT); } catch(e){ window.__M.keys = "err"; }
`;
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines.join("\n") + "\n" + g71Src + "\n" + capture);
} catch (e) {
  console.log("EVAL ERROR:", e.message);
  process.exit(1);
}
const C = w.__C, M = w.__M;
const out = { meta: { date: "2026-11-23", draft: "v240 live", md5_index: "917361be" } };

// ---------- 1. VOCAB ----------
const vocab = C.vocab || [];
let cards = [];
vocab.forEach(s => { const cs = Array.isArray(s.cards) ? s.cards : (Array.isArray(s) ? s : []); cs.forEach(c => cards.push({ set: s.topic || s.name, band: s.band, c })); });
const uniq = new Set(cards.map(x => String(x.c.w || "").trim().toLowerCase()));
const byBand = {};
cards.forEach(x => { const b = String(x.band || "?"); byBand[b] = (byBand[b] || 0) + 1; });
const setsByBand = {};
vocab.forEach(s => { const b = String(s.band || "?"); setsByBand[b] = (setsByBand[b] || 0) + 1; });
out.vocab = { sets: vocab.length, cards: cards.length, uniqueWords: uniq.size, cardsByBand: byBand, setsByBand,
  cardKeys: cards[0] ? Object.keys(cards[0].c) : [], setKeys: vocab[0] ? Object.keys(vocab[0]) : [] };

// ---------- 5. CARD DEPTH ----------
const hasUse = cards.filter(x => x.c.use).length;
const hasErr = cards.filter(x => x.c.err).length;
const hasCol = cards.filter(x => x.c.col).length;
const hasUseErr = cards.filter(x => x.c.use && x.c.err).length;
out.cardDepth = { use: hasUse, err: hasErr, col: hasCol, useAndErr: hasUseErr, total: cards.length,
  pctUse: +(100 * hasUse / cards.length).toFixed(1), pctErr: +(100 * hasErr / cards.length).toFixed(1), pctCol: +(100 * hasCol / cards.length).toFixed(1) };

// ---------- 2. GRAMMAR ----------
const gram = C.grammar || [];
const qTotal = gram.reduce((a, g) => a + ((g.quiz || g.questions || []).length), 0);
const exTotal = gram.reduce((a, g) => a + ((g.examples || []).length), 0);
out.grammar = { items: gram.length, quizTotal: qTotal, examplesTotal: exTotal,
  explainOver180: gram.map((g, i) => ({ i, name: g.name, len: String(g.explain || "").length })).filter(x => x.len > 180),
  explainOver150count: gram.filter(g => String(g.explain || "").length > 150).length,
  names: gram.map((g, i) => i + ": " + g.name) };
// Coverage vs 84 points
const gtext = gram.map(g => [g.name, g.explain, g.rule, (g.examples || []).join(" "), g.tip, g.note].filter(Boolean).join(" \n ").toLowerCase());
function findIdx(kwGroups, excludeRe) {
  const hits = [];
  gtext.forEach((t, i) => {
    if (excludeRe && excludeRe.test(gram[i].name || "")) return;
    const ok = kwGroups.every(grp => grp.some(k => t.includes(k)));
    if (ok) hits.push(i);
  });
  return hits;
}
// rule: [code, label, level, keywordGroups]
const RULES = [
 ["EN-A1-01","To be","A1",[["am, is, are","động từ be","to be"]]],
 ["EN-A1-02","Present simple","A1",[["hiện tại đơn"]]],
 ["EN-A1-03","Present continuous","A1",[["hiện tại tiếp diễn"]]],
 ["EN-A1-04","Past simple","A1",[["quá khứ đơn"]]],
 ["EN-A1-05","Going to","A1",[["going to"]]],
 ["EN-A1-06","Imperatives","A1",[["mệnh lệnh","imperative"]]],
 ["EN-A1-07","Can/could ability","A1",[["can và can't","can/can't","can và can"]]],
 ["EN-A1-08","Articles + plural","A1",[["mạo từ"]]],
 ["EN-A1-09","Possessives","A1",[["sở hữu"]]],
 ["EN-A1-10","Demonstratives","A1",[["chỉ định","this/that","these/those","this, that"]]],
 ["EN-A1-11","There is/are","A1",[["there is"]]],
 ["EN-A1-12","Like/love + V-ing","A1",[["like và love","love + v-ing"]]],
 ["EN-A1-13","Adverbs of frequency","A1",[["tần suất"]]],
 ["EN-A1-14","Comparatives basic","A1",[["so sánh hơn"]]],
 ["EN-A1-15","Prepositions in/on/at","A1",[["in, on, at","in/on/at"]]],
 ["EN-A1-16","How much/many","A1",[["how much","how many","lượng từ"]]],
 ["EN-A1-17","Would like / want + to-V","A1",[["would like"]]],
 ["EN-A1-18","Wh-questions","A1",[["câu hỏi wh","wh-"]]],
 ["EN-A1-19","Intensifiers","A1",[["intensifier","very/really","very / really"]]],
 ["EN-A1-20","Prepositions of place","A1",[["giới từ chỉ chỗ","under, behind","next to"]]],
 ["EN-A2-01","Past continuous","A2",[["quá khứ tiếp diễn"]]],
 ["EN-A2-02","Present perfect intro","A2",[["hiện tại hoàn thành"]]],
 ["EN-A2-03","Will","A2",[["will"]]],
 ["EN-A2-04","Have to / must","A2",[["must","have to"]]],
 ["EN-A2-05","Should advice","A2",[["should"]]],
 ["EN-A2-06","Zero & 1st conditional","A2",[["điều kiện loại 0","zero conditional"],["điều kiện loại 1"]]],
 ["EN-A2-07","Quantifiers","A2",[["lượng từ"]]],
 ["EN-A2-08","Too / enough","A2",[["too","enough"]]],
 ["EN-A2-09","Infinitive of purpose","A2",[["mục đích","infinitive of purpose"]]],
 ["EN-A2-10","Used to","A2",[["used to"]]],
 ["EN-A2-11","Adverbs of manner","A2",[["trạng từ","tính từ và trạng từ"]]],
 ["EN-A2-12","Connectors","A2",[["liên từ","nối câu","từ nối"]]],
 ["EN-A2-13","Phrasal verbs","A2",[["cụm động từ","phrasal"]]],
 ["EN-A2-14","Gerunds","A2",[["gerund"]]],
 ["EN-A2-15","Adverbial phrases + word order","A2",[["trật tự từ","cụm trạng ngữ"]]],
 ["EN-A2-16","Articles countable","A2",[["mạo từ"]]],
 ["EN-A2-17","Wh-questions past simple","A2",[["câu hỏi wh- ở quá khứ"]]],
 ["EN-A2-18","Present continuous future arrangement","A2",[["sắp xếp tương lai"]]],
 ["EN-B1-01","PP vs PS","B1",[["đối chiếu quá khứ đơn","hiện tại hoàn thành đối chiếu"]]],
 ["EN-B1-02","Present perfect continuous","B1",[["hiện tại hoàn thành tiếp diễn"]]],
 ["EN-B1-03","Past perfect","B1",[["quá khứ hoàn thành"]]],
 ["EN-B1-04","2nd conditional","B1",[["điều kiện loại 2"]]],
 ["EN-B1-05","3rd conditional","B1",[["điều kiện loại 3"]]],
 ["EN-B1-06","Reported speech","B1",[["tường thuật"]]],
 ["EN-B1-07","Passive","B1",[["bị động"]]],
 ["EN-B1-08","Modals of deduction","B1",[["suy luận","phỏng đoán","deduction"]]],
 ["EN-B1-09","Defining relative clauses","B1",[["mệnh đề quan hệ"]]],
 ["EN-B1-10","Question tags","B1",[["câu hỏi đuôi"]]],
 ["EN-B1-11","Verb patterns","B1",[["mẫu động từ","gerund và infinitive","v + to v"]]],
 ["EN-B1-12","So / such","B1",[["so/such","so … that","such … that","so...that","so …that"]]],
 ["EN-B1-13","Future continuous","B1",[["tương lai tiếp diễn"]]],
 ["EN-B1-14","Linking words","B1",[["từ nối","liên từ học thuật","phó từ liên kết"]]],
 ["EN-B2-01","Future perfect","B2",[["tương lai hoàn thành"]]],
 ["EN-B2-02","Future perfect continuous","B2",[["tương lai hoàn thành tiếp diễn"]]],
 ["EN-B2-03","Past perfect continuous","B2",[["quá khứ hoàn thành tiếp diễn"]]],
 ["EN-B2-04","Mixed conditionals","B2",[["điều kiện hỗn hợp","mixed conditional"]]],
 ["EN-B2-05","Passive reporting","B2",[["bị động tường thuật","passive reporting"]]],
 ["EN-B2-06","Reported speech full","B2",[["tường thuật"]]],
 ["EN-B2-07","Wish / if only","B2",[["wish","if only"]]],
 ["EN-B2-08","Would past habit","B2",[["would"],["thói quen quá khứ"]]],
 ["EN-B2-09","Perfect modals","B2",[["should have","must have","might have","could have","khuyết thiếu hoàn thành","have + v3"]]],
 ["EN-B2-10","Non-defining relative","B2",[["không xác định"]]],
 ["EN-B2-11","Causative","B2",[["causative","have/get","sai khiến","nhờ ai làm"]]],
 ["EN-B2-12","Narrative tenses","B2",[["kể chuyện","narrative","thì kể"]]],
 ["EN-B2-13","Discourse markers","B2",[["câu chủ đề","discourse"]]],
 ["EN-B2-14","Cleft sentences","B2",[["câu chẻ","cleft"]]],
 ["EN-B2-15","Participle clauses","B2",[["mệnh đề phân từ","participle"]]],
 ["EN-B2-16","Inversion","B2",[["đảo ngữ","inversion"]]],
 ["EN-C1-01","Inversion advanced","C1",[["đảo ngữ nâng cao","hardly","no sooner"]]],
 ["EN-C1-02","Ellipsis & substitution","C1",[["lược bỏ","ellipsis","thay thế"]]],
 ["EN-C1-03","Nominalization","C1",[["danh hóa","nominali"]]],
 ["EN-C1-04","Subjunctive","C1",[["giả định","subjunctive"]]],
 ["EN-C1-05","Fronting","C1",[["fronting","đưa lên đầu"]]],
 ["EN-C1-06","Hedging","C1",[["hedging","thận trọng"]]],
 ["EN-C1-07","Punctuation","C1",[["dấu chấm phẩy","dấu hai chấm"]]],
 ["EN-C1-08","Articles advanced","C1",[["mạo từ nâng cao"]]],
 ["EN-C1-09","Quantifiers advanced","C1",[["the number of","the amount of"]]],
 ["EN-IELTS-01","Past simple charts","IELTS",[["quá khứ đơn cho biểu đồ"]]],
 ["EN-IELTS-02","Comparatives Task 1","IELTS",[["so sánh cho task 1"]]],
 ["EN-IELTS-03","Passive process Task 1","IELTS",[["bị động cho quy trình"]]],
 ["EN-IELTS-04","Future prediction charts","IELTS",[["dự đoán tương lai cho biểu đồ"]]],
 ["EN-IELTS-05","Noun clauses Task 2","IELTS",[["mệnh đề danh từ"]]],
 ["EN-IELTS-06","Complex sentences","IELTS",[["câu phức nhiều tầng"]]],
 ["EN-IELTS-07","Paraphrase","IELTS",[["paraphrase"]]],
];
out.grammarCoverage = RULES.map(([code, label, level, groups]) => {
  const excl = code === "EN-B2-01" ? /tiếp diễn/i : null;
  const hits = findIdx(groups, excl);
  return { code, label, level, status: hits.length ? "CO" : "THIEU", evidence: hits.slice(0, 3).map(i => "#" + i + " " + gram[i].name) };
});
out.grammarCoverageSummary = {
  co: out.grammarCoverage.filter(x => x.status === "CO").length,
  thieu: out.grammarCoverage.filter(x => x.status === "THIEU").length,
  missingCodes: out.grammarCoverage.filter(x => x.status === "THIEU").map(x => x.code)
};

// ---------- 3. PRONUNCIATION ----------
const order = M.phOrder || [];
const pos = s => order.indexOf(s);
const pairs = [["i:", "ɪ"], ["u:", "ʊ"], ["ɑ:", "ʌ"], ["ɔ:", "ɒ"], ["ɜ:", "ə"], ["æ", "ʌ"]];
out.pron = {
  total: order.length, order,
  waves: M.RB_PH_WAVES ? { w1: M.RB_PH_WAVES[1].length, w2: M.RB_PH_WAVES[2].length, w3: M.RB_PH_WAVES[3].length,
    w1list: M.RB_PH_WAVES[1], w2list: M.RB_PH_WAVES[2], w3list: M.RB_PH_WAVES[3] } : null,
  pairDistances: pairs.map(([a, b]) => ({ a, b, posA: pos(a), posB: pos(b), dist: Math.abs(pos(a) - pos(b)), adjacent: Math.abs(pos(a) - pos(b)) === 1, sameWave: (M.RB_PH_WAVES ? (M.RB_PH_WAVES[1].includes(a) ? 1 : M.RB_PH_WAVES[2].includes(a) ? 2 : 3) === (M.RB_PH_WAVES[1].includes(b) ? 1 : M.RB_PH_WAVES[2].includes(b) ? 2 : 3) : null) })),
  phOpenSym_fn: M.fn_phOpenSym, phOpen_m_freshGuest: M.phOpen_m, phOpen_ae_freshGuest: M.phOpen_ae, phOpen_sh_freshGuest: M.phOpen_sh,
  pronTopics: null, diagEn: null
};
if (M.RB_PRON_TOPICS) {
  const t = M.RB_PRON_TOPICS;
  out.pron.pronTopics = { count: t.length,
    exampleFirst: t.filter(x => String(x.explain || "").startsWith("Ví dụ trước")).length,
    ruleFirst: t.filter(x => !String(x.explain || "").startsWith("Ví dụ trước")).length,
    items: t.map((x, i) => ({ i, band: x.band, name: x.name || x.topic, explainStart: String(x.explain || "").slice(0, 60) })) };
}
if (M.RB_PRON_FIX) out.pron.pronFix = { type: Array.isArray(M.RB_PRON_FIX) ? "array len " + M.RB_PRON_FIX.length : typeof M.RB_PRON_FIX };
if (M.RB_PRON_TOPICS_BY_BAND) out.pron.topicsByBandKeys = Object.keys(M.RB_PRON_TOPICS_BY_BAND);
if (M.PRON_DIAG_SETS && M.PRON_DIAG_SETS.en) {
  const d = M.PRON_DIAG_SETS.en;
  out.pron.diagEn = { sets: d.length, items: d.map((s, i) => ({ i, keys: Object.keys(s), sample: JSON.stringify(s).slice(0, 200) })) };
} else if (M.PRON_DIAG_SETS) { out.pron.diagEn = { keys: Object.keys(M.PRON_DIAG_SETS) }; }

// ---------- 4. SKILLS ----------
function countQs(arr) { return (arr || []).reduce((a, x) => a + ((x.qs || x.questions || x.items || []).length), 0); }
out.skills = {
  contentKeys: M.keys,
  listeningPlus: C.listeningPlus ? { sets: C.listeningPlus.length, totalQs: countQs(C.listeningPlus), sampleKeys: Object.keys(C.listeningPlus[0] || {}) } : "ABSENT",
  readingMock: C.readingMock ? { sets: C.readingMock.length, totalQs: countQs(C.readingMock), perSetQs: C.readingMock.map(x => (x.qs || x.questions || []).length) } : "ABSENT",
  mockread50: M.IELTS_MOCKREAD_50 ? { passages: M.IELTS_MOCKREAD_50.length, qsPer: M.IELTS_MOCKREAD_50.map(p => (p.qs || p.questions || []).length), total: countQs(M.IELTS_MOCKREAD_50) } : "ABSENT",
  mockread60: M.IELTS_MOCKREAD_60 ? { passages: M.IELTS_MOCKREAD_60.length, qsPer: M.IELTS_MOCKREAD_60.map(p => (p.qs || p.questions || []).length), total: countQs(M.IELTS_MOCKREAD_60) } : "ABSENT",
  mockread70: M.IELTS_MOCKREAD_70 ? { passages: M.IELTS_MOCKREAD_70.length, qsPer: M.IELTS_MOCKREAD_70.map(p => (p.qs || p.questions || []).length), total: countQs(M.IELTS_MOCKREAD_70) } : "ABSENT",
  writing: C.writing ? { count: C.writing.length, keys: Object.keys(C.writing[0] || {}), tasks: C.writing.map(x => x.task || x.type || x.title).slice(0, 40) } : "ABSENT",
  listening: C.listening ? { sets: C.listening.length, totalQs: countQs(C.listening) } : "ABSENT",
  speaking: C.speaking ? { count: C.speaking.length, sample: JSON.stringify(C.speaking[0]).slice(0, 300) } : "ABSENT",
  reading: C.reading ? { sets: C.reading.length, totalQs: countQs(C.reading) } : "ABSENT"
};

// ---------- 6. CEFR ----------
out.cefr = {
  CEFR_LEVELS: M.CEFR_LEVELS ? M.CEFR_LEVELS.map(x => x.level + ":" + x.name) : "ABSENT",
  stageInfo: M.RB_STAGE_INFO ? (Array.isArray(M.RB_STAGE_INFO) ? M.RB_STAGE_INFO.map((s, i) => ({ i, band: s.band || s.stage, cefr: s.cefr || null, keys: Object.keys(s) })) : Object.keys(M.RB_STAGE_INFO).map(k => ({ band: k, val: M.RB_STAGE_INFO[k] }))) : "ABSENT",
  chapterMap: M.RB_CHAPTER_MAP ? M.RB_CHAPTER_MAP.map((c, i) => ({ i, band: c.band, cefr: c.cefr || null, title: c.title, keys: Object.keys(c) })) : "ABSENT",
  cefrCoverageHTML_fn: M.fn_cefrCoverageHTML,
  IELTS_BAND_CEFR: M.IELTS_BAND_CEFR || "ABSENT"
};

// ---------- 7. STEPS ----------
const chSteps = M.chSteps || {};
let totalChSteps = 0; const perBand = {};
Object.keys(chSteps).forEach(b => { const arr = chSteps[b] || []; perBand[b] = { n: arr.length, types: {} }; arr.forEach(s => { const t = s.type || s.kind || "?"; perBand[b].types[t] = (perBand[b].types[t] || 0) + 1; }); totalChSteps += arr.length; });
out.steps = {
  totalChSteps, perBand,
  learningStepsLen: Array.isArray(M.learnSteps) ? M.learnSteps.length : M.learnSteps,
  learningStepsTypes: Array.isArray(M.learnSteps) ? M.learnSteps.map(s => (s.type || s.kind) + ":" + (s.title || s.name || "")).slice(0, 20) : null,
  homeProgFreshGuest: M.homeProg,
  fn: { rbBuildChSteps: M.fn_rbBuildChSteps, learningSteps: M.fn_learningSteps, homeProgressText: M.fn_homeProgressText, homePathInfo: M.fn_homePathInfo, trackCurrentScope89: M.fn_trackCurrentScope89 }
};

// ---------- 8. WORDING (file grep) ----------
function countOcc(src, needle) { return src.split(needle).length - 1; }
function countTextOcc(src, needle) {
  // count lines containing needle that are NOT comment-only lines
  const lines = src.split("\n");
  let total = 0, text = 0, comment = 0;
  lines.forEach(l => {
    const n = l.split(needle).length - 1;
    if (!n) return; total += n;
    const t = l.trim();
    if (t.startsWith("//") || t.startsWith("*") || t.startsWith("<!--") || t.startsWith("/*")) comment += n; else text += n;
  });
  return { total, textLines: text, commentLines: comment };
}
out.wording = {
  index: {
    "tầng 1": countTextOcc(htmlSrc, "tầng 1"),
    "tầng 2": countTextOcc(htmlSrc, "tầng 2"),
    "tầng 3": countTextOcc(htmlSrc, "tầng 3"),
    "quỹ đạo": countTextOcc(htmlSrc, "quỹ đạo"),
    "YIN": countTextOcc(htmlSrc, "YIN"),
    "nhị phân": countTextOcc(htmlSrc, "nhị phân"),
    "SRS": countTextOcc(htmlSrc, "SRS"),
    "CEFR": countTextOcc(htmlSrc, "CEFR"),
    "Âm yếu của tôi": countTextOcc(htmlSrc, "Âm yếu của tôi"),
    "Soi gương quỹ đạo": countTextOcc(htmlSrc, "Soi gương quỹ đạo"),
    "vip_required": countTextOcc(htmlSrc, "vip_required"),
    "3 tầng đánh giá": countTextOcc(htmlSrc, "3 tầng đánh giá")
  },
  contentNew: { "Ví dụ trước:": countOcc(cnSrc, "Ví dụ trước:"), "tầng 1": countOcc(cnSrc, "tầng 1"), "quỹ đạo": countOcc(cnSrc, "quỹ đạo") },
  contentJs: { "tầng 1": countOcc(contentSrc, "tầng 1") }
};
// CEFR label occurrences on rendered home/map: check rbChBody + home source for CEFR string presence
out.cefr.renderCheck = {
  indexHasCEFR: countOcc(htmlSrc, "CEFR"),
  indexHasA1label: countOcc(htmlSrc, "A1"),
  cefrCoverageFn: M.fn_cefrCoverageHTML
};

fs.writeFileSync(path.join(DIR, "scratch-v241", "measure_en.json"), JSON.stringify(out, null, 2), "utf8");
console.log(JSON.stringify({
  vocabSets: out.vocab.sets, vocabCards: out.vocab.cards, uniq: out.vocab.uniqueWords,
  cardsByBand: out.vocab.cardsByBand,
  cardDepth: out.cardDepth,
  grammarItems: out.grammar.items, grammarQuiz: out.grammar.quizTotal, grammarEx: out.grammar.examplesTotal,
  explainOver180: out.grammar.explainOver180.length, explainOver150: out.grammar.explainOver150count,
  coverageCO: out.grammarCoverageSummary.co, coverageMissing: out.grammarCoverageSummary.missingCodes,
  pronTotal: out.pron.total, waves: out.pron.waves ? [out.pron.waves.w1, out.pron.waves.w2, out.pron.waves.w3] : null,
  pairDistances: out.pron.pairDistances,
  phOpen: [M.phOpen_m, M.phOpen_ae, M.phOpen_sh],
  pronTopics: out.pron.pronTopics ? { count: out.pron.pronTopics.count, exampleFirst: out.pron.pronTopics.exampleFirst } : null,
  diagEn: out.pron.diagEn,
  skills: { listeningPlus: out.skills.listeningPlus.sets, readingMock: out.skills.readingMock, mockread50: out.skills.mockread50, mockread60: out.skills.mockread60, mockread70: out.skills.mockread70, writing: out.skills.writing.count, listening: out.skills.listening, speaking: out.skills.speaking.count, reading: out.skills.reading },
  cefrLevels: out.cefr.CEFR_LEVELS, chapters: out.cefr.chapterMap ? out.cefr.chapterMap.length : null,
  steps: { totalChSteps, learningStepsLen: out.steps.learningStepsLen, homeProg: out.steps.homeProgFreshGuest },
  wording: out.wording
}, null, 2));
