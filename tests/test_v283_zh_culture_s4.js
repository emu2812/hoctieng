// v283 §6.12 (05/12/2026): pin van hoa ZH chang 4 — Tet Doan Ngo (s4-duanwujie),
// du 3 dang Doc + Noi + Nhap vai, cung id, stage 4, topic "Le hoi".
// Chi do, khong sua noi dung.
// Chay (tren ban copy da apply):
//   NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v283_zh_culture_s4.js [duong-dan-content-new.js]
// Mac dinh doc ~/workspace/ielts-rebuild/content-new.js.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const CN_PATH = process.argv[2] || path.join(DIR, "content-new.js");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(CN_PATH, "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  console.log("LOAD OK:", CN_PATH);
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const C = w.__C;

const hanCount = s => (s.match(/[\u4e00-\u9fff]/g) || []).length;
// Moi chu Han = 1 am tiet pinyin (cum nguyen am = 1 am tiet; khong co nhi hoa).
const sylCount = s => (s.match(/[aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+/gi) || []).length;
const noPlainJQXU = s => !/[jqx]u/i.test(s || ""); // sau j/q/x, u phai viet ü (Qū/qù), khong viet u tron
const CULTURE_TOPICS = ["Văn hóa", "Lễ hội", "Ẩm thực", "Lịch sử"];
const OLD_CULTURE_IDS = ["s1-cha", "s2-chunjie", "s3-zhongqiu", "s4-liyi", "s5-chizhuo",
  "s6-changcheng", "s1-qingcha", "s2-bainian", "s3-shangyue", "s4-songli",
  "s5-qingke", "s6-pachangcheng", "s5-chizhuo-moicom"];

const ZR = get("ZH_READING"), ZS = get("ZH_SPEAK"), ZROLE = get("ZH_ROLE");
const byId = (arr, id) => (arr || []).filter(x => x.id === id);

// ---------- 1. Doc: 1 muc duy nhat, stage 4, topic Le hoi ----------
const rd = byId(ZR, "s4-duanwujie");
check("Doc: dung 1 muc s4-duanwujie", rd.length === 1, "got " + rd.length);
const R = rd[0] || {};
check("Doc: stage 4 + topic Le hoi + title dung", R.stage === 4 && R.topic === "Lễ hội" && R.title === "Tết Đoan Ngọ ở Trung Quốc", JSON.stringify([R.stage, R.topic, R.title]));
check("Doc: text 150-200 chu Han", hanCount(R.text || "") >= 150 && hanCount(R.text || "") <= 200, "got " + hanCount(R.text || ""));
check("Doc: text co du tu khoa (粽子/赛龙舟/屈原/汨罗江/香包)",
  ["粽子", "赛龙舟", "屈原", "汨罗江", "香包"].every(k => (R.text || "").includes(k)));
check("Doc: pinyin/vi/note day du, khong U+FFFD",
  (R.pinyin || "").length > 50 && (R.vi || "").length > 50 && (R.note || "").length > 0 && !/\uFFFD/.test(R.pinyin + R.vi + R.text));
check("Doc: so am tiet pinyin = so chu Han (kiem cheo pinyin day du)",
  sylCount(R.pinyin || "") === hanCount(R.text || ""), "py " + sylCount(R.pinyin || "") + " vs han " + hanCount(R.text || ""));
check("Doc: pinyin khong co j/q/x + u tron", noPlainJQXU(R.pinyin), R.pinyin);
check("Doc: dung 5 cau hoi", Array.isArray(R.questions) && R.questions.length === 5, "got " + (R.questions || []).length);
const EXPECT_A = ["Mùng 5 tháng 5 Âm lịch", "Bánh ú", "Sợ cá ăn mất thi thể của Khuất Nguyên", "Tiếng trống", "粽子"]; // SUA 07/12 v286: Doc Q2 "Bánh chưng"->"Bánh ú" (粽子 = bánh ú; 4 cho s4-duanwujie da sua thanh "bánh ú" o 4b)
(R.questions || []).forEach((q, i) => {
  check("Doc Q" + (i + 1) + ": 4 lua chon, a trong khoang, dap an dung nhu du doan",
    Array.isArray(q.o) && q.o.length === 4 && Number.isInteger(q.a) && q.a >= 0 && q.a < 4 && q.o[q.a] === EXPECT_A[i],
    JSON.stringify([q.o, q.a]));
  check("Doc Q" + (i + 1) + ": why khong rong, bam text (co chu Han hoac 'Bài viết')",
    typeof q.why === "string" && q.why.length > 5 && (/[\u4e00-\u9fff]/.test(q.why) || q.why.includes("Bài viết")), q.why);
});

// ---------- 2. Noi: 1 muc duy nhat, 4 luot thoai ----------
const sp = byId(ZS, "s4-duanwujie");
check("Noi: dung 1 muc s4-duanwujie", sp.length === 1, "got " + sp.length);
const S = sp[0] || {};
check("Noi: stage 4 + topic Le hoi + title dung", S.stage === 4 && S.topic === "Lễ hội" && S.title === "Kể về Tết Đoan Ngọ", JSON.stringify([S.stage, S.topic, S.title]));
check("Noi: hook co '端午安康'", (S.hook || "").includes("端午安康"), S.hook);
check("Noi: dung 4 luot thoai", Array.isArray(S.lines) && S.lines.length === 4, "got " + (S.lines || []).length);
(S.lines || []).forEach((ln, i) => {
  check("Noi L" + (i + 1) + ": han/py/vi day du, am tiet pinyin = chu Han, khong u tron",
    (ln.han || "").length > 0 && (ln.py || "").length > 0 && (ln.vi || "").length > 0 &&
    sylCount(ln.py) === hanCount(ln.han) && noPlainJQXU(ln.py),
    JSON.stringify([ln.han, ln.py, "han " + hanCount(ln.han || ""), "py " + sylCount(ln.py || "")]));
});

// ---------- 3. Nhap vai: 1 muc duy nhat (role KHONG co truong topic) ----------
const rl = byId(ZROLE, "s4-duanwujie");
check("Role: dung 1 muc s4-duanwujie", rl.length === 1, "got " + rl.length);
const RL = rl[0] || {};
check("Role: stage 4 + title dung + topic Le hoi (SUA 05/12 v284: v284-19 them topic cho role van hoa s4-duanwujie — ca 39 ZH_ROLE deu co topic, role van hoa khac cung co; pin cu khoa shape thieu topic da loi thoi)",
  RL.stage === 4 && RL.title === "Cùng bạn xem đua thuyền rồng" && RL.topic === "Lễ hội",
  JSON.stringify([RL.stage, RL.title, RL.topic]));
check("Role: setting/you/partner/goal day du",
  (RL.setting || "").length > 0 && (RL.you || "").length > 0 && (RL.partner || "").length > 0 && (RL.goal || "").includes("端午安康"));
check("Role: dung 6 luot, xen ke partner/you, bat dau partner",
  Array.isArray(RL.turns) && RL.turns.length === 6 &&
  RL.turns.every((t, i) => t.from === (i % 2 === 0 ? "partner" : "you")),
  JSON.stringify((RL.turns || []).map(t => t.from)));
(RL.turns || []).forEach((t, i) => {
  check("Role T" + (i + 1) + ": han/py/vi day du, am tiet pinyin = chu Han, khong u tron",
    (t.han || "").length > 0 && (t.py || "").length > 0 && (t.vi || "").length > 0 &&
    sylCount(t.py) === hanCount(t.han) && noPlainJQXU(t.py),
    JSON.stringify([t.han, t.py, "han " + hanCount(t.han || ""), "py " + sylCount(t.py || "")]));
});
check("Role: 4 chunks + tip co '端午安康' + note day du",
  Array.isArray(RL.chunks) && RL.chunks.length === 4 && (RL.tip || "").includes("端午安康") && (RL.note || "").length > 0);

// ---------- 4. Khong trung id/title cu ----------
check("Khong trung id van hoa cu", !OLD_CULTURE_IDS.includes("s4-duanwujie"));
check("Khong co muc Doc/Noi/Role nao khac cung title 'Tết Đoan Ngọ'",
  [...(ZR || []), ...(ZS || []), ...(ZROLE || [])].filter(x => (x.title || "").includes("Đoan Ngọ")).length === 2 &&
  [...(ZR || []), ...(ZS || [])].filter(x => (x.title || "").includes("Đoan Ngọ")).every(x => x.id === "s4-duanwujie"),
  "Doc/Noi title Doan Ngo: " + JSON.stringify([...(ZR || []), ...(ZS || [])].filter(x => (x.title || "").includes("Đoan Ngọ")).map(x => x.id)));
check("Cac muc van hoa cu van du (khong mat muc nao)",
  OLD_CULTURE_IDS.every(id =>
    byId(ZR, id).length + byId(ZS, id).length + byId(ZROLE, id).length >= 1),
  OLD_CULTURE_IDS.filter(id => byId(ZR, id).length + byId(ZS, id).length + byId(ZROLE, id).length === 0));

// ---------- 5. zhStageSeq(4): dung 3 buoc van hoa moi ----------
const seq4 = w.eval("zhStageSeq(4)");
const resolve = (step) => {
  const l = step.target && step.target.lesson;
  if (!l) return null;
  if (l.type === "zhRead") return ZR[l.idx];
  if (l.type === "zhSpeak") return ZS[l.idx];
  if (l.type === "zhRole") return ZROLE[l.idx];
  return null;
};
const newSteps = (seq4 || []).filter(s => { const it = resolve(s); return it && it.id === "s4-duanwujie"; });
check("zhStageSeq(4): dung 3 buoc moi s4-duanwujie", newSteps.length === 3, "got " + newSteps.length);
check("zhStageSeq(4): 3 buoc du 3 loai zhRead + zhSpeak + zhRole",
  ["zhRead", "zhSpeak", "zhRole"].every(t => newSteps.some(s => s.target.lesson.type === t)),
  JSON.stringify(newSteps.map(s => s.target.lesson.type)));
// Dem theo dinh nghia bao cao: Doc/Noi stage 4 co topic trong 4 nhan van hoa.
const cultReadSpeak4 = [...(ZR || []), ...(ZS || [])].filter(x => x.stage === 4 && CULTURE_TOPICS.includes(x.topic));
check("Doc+Noi van hoa stage 4 (4 nhan): dung 2, deu la s4-duanwujie",
  cultReadSpeak4.length === 2 && cultReadSpeak4.every(x => x.id === "s4-duanwujie"),
  JSON.stringify(cultReadSpeak4.map(x => x.id + ":" + x.topic)));
// s4-liyi (topic Le nghi) van ton tai, khong bi dem nham thanh van hoa.
check("s4-liyi (Le nghi) van ton tai rieng, khong bi xoa/ghi de",
  byId(ZR, "s4-liyi").length === 1 && byId(ZS, "s4-liyi").length === 1 && byId(ZR, "s4-liyi")[0].topic === "Lễ nghi");

console.log("\n" + total + " checks, " + fails + " FAIL");
process.exit(fails ? 1 : 0);
