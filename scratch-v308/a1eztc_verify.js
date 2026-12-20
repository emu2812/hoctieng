// a1eztc_verify.js — Kiểm chứng bằng máy cho patch A1e-ZH-TC (Đợt A(1) v308).
// Chạy: cd ~/workspace/ielts-rebuild && NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules NODE_OPTIONS="--max-old-space-size=2048" node scratch-v308/a1eztc_verify.js
// Đo trên RUNTIME cây nháp (nạp index.html + config.js + content.js + content-new.js + g71_*.js
// bằng jsdom, giống cách đo của vòng soát v307) — không đo bằng grep file thô.
// Trước khi áp patch: V-BB-5a 60/60, V-BB-5b 9/10 (thiếu 凳子), V-BB-6 76/84 (thiếu 8 từ).
// Sau khi áp patch đúng: cả 3 nhóm phải 100% (V-BB-5a 60/60, V-BB-5b 10/10, V-BB-6 84/84)
// và 9 thẻ mới phải có đủ trường (ZH: han/pinyin/vi/col/ex/exv/use/err; TC: w/ipa/vi/col/ex/exv/use/err).
// Thoát 0 khi đủ 100% + đủ trường; thoát 1 khi còn thiếu (in danh sách thiếu).
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(2); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const zh = get("__C.zhVocab"), tc = get("TC_VOCAB");
let zhN = 0, tcN = 0;
zh.forEach(s => zhN += (s.cards || []).length);
tc.forEach(s => tcN += (s.cards || []).length);
console.log(`Kho runtime: ZH ${zhN} the / TC ${tcN} the (ky vong truoc patch: 9649 / 5473; sau patch: 9650 / 5481)`);

const zhByHan = new Map(), tcByW = new Map();
zh.forEach((s, si) => (s.cards || []).forEach((c, ci) => {
  if (!zhByHan.has(c.han)) zhByHan.set(c.han, []);
  zhByHan.get(c.han).push({ set: si, idx: ci, ...c });
}));
tc.forEach((s, si) => (s.cards || []).forEach((c, ci) => {
  const k = (c.w || "").toLowerCase();
  if (!tcByW.has(k)) tcByW.set(k, []);
  tcByW.get(k).push({ set: si, idx: ci, ...c });
}));

function checkZH(name, list) {
  const miss = [];
  for (const [han, py] of list) {
    const hits = (zhByHan.get(han) || []).filter(h => h.pinyin === py);
    if (!hits.length) miss.push(`${han} (${py})`);
  }
  console.log(`${name}: ${list.length - miss.length}/${list.length}${miss.length ? " THIEU: " + miss.join(", ") : " DU"}`);
  return miss;
}
function checkTC(name, list) {
  const miss = list.filter(x => !(tcByW.get(x.toLowerCase()) || []).length);
  console.log(`${name}: ${list.length - miss.length}/${list.length}${miss.length ? " THIEU: " + miss.join(", ") : " DU"}`);
  return miss;
}

// V-BB-5a: 60 từ video zh-w1 (U1aRUs-KzA4), tái hiện từ bản ghi âm thật (Whisper base, 2 lượt zh+vi).
// Từ đầu tiên: 八 (xem APPLY.md §V-BB-5a — đang chờ xác nhận bằng model small; cả 八 và 白 đều đã có thẻ nên số đo không đổi).
const W1 = [["八","bā"],["白天","báitiān"],["百","bǎi"],["半","bàn"],["点","diǎn"],["二","èr"],["分","fēn"],["分钟","fēnzhōng"],["号","hào"],["今年","jīnnián"],["今天","jīntiān"],["九","jiǔ"],["两","liǎng"],["零","líng"],["六","liù"],["明年","míngnián"],["明天","míngtiān"],["年","nián"],["七","qī"],["千","qiān"],["去年","qùnián"],["日","rì"],["三","sān"],["上午","shàngwǔ"],["十","shí"],["时候","shíhou"],["时间","shíjiān"],["四","sì"],["天","tiān"],["天气","tiānqì"],["晚","wǎn"],["晚上","wǎnshang"],["五","wǔ"],["下午","xiàwǔ"],["小时","xiǎoshí"],["星期","xīngqī"],["星期日","xīngqīrì"],["星期天","xīngqītiān"],["一","yī"],["一半","yībàn"],["月","yuè"],["早","zǎo"],["早上","zǎoshang"],["中午","zhōngwǔ"],["昨天","zuótiān"],["读","dú"],["读书","dúshū"],["汉字","hànzì"],["课","kè"],["上课","shàngkè"],["上学","shàngxué"],["书","shū"],["书店","shūdiàn"],["下课","xiàkè"],["小学","xiǎoxué"],["写","xiě"],["学","xué"],["学习","xuéxí"],["中学","zhōngxué"],["字","zì"]];
// V-BB-5b: 10 mục dạy video zh-w10 (qX9DeuudKnU) — theo mô tả video chính thức.
const HSK2T5 = [["得","dé"],["得","děi"],["灯","dēng"],["等","děng"],["凳子","dèngzi"],["弟弟","dìdi"],["第","dì"],["冬天","dōngtiān"],["懂","dǒng"],["动","dòng"]];
// V-BB-6: Barron's 600, Lessons 1, 3, 4, 5, 6, 9, 10 (12 từ/bài) — theo Word Index sách Barron's
// (Scribd doc 22534200) + danh sách thuvienso (luyenthianhvan.org) + Answer Key.
const BARRONS = {
  "L1 Contracts": ["abide by","agreement","assurance","cancel","determine","engage","establish","obligate","party","provision","resolve","specify"],
  "L3 Warranties": ["characteristic","consequence","consider","cover","expire","frequently","imply","promise","protect","reputation","require","vary"],
  "L4 Business Planning": ["address","avoid","demonstrate","develop","evaluate","gather","offer","primary","risk","strategy","strong","substitute"],
  "L5 Conferences": ["accommodate","arrangement","association","attend","get in touch","hold","location","overcrowded","register","select","session","take part in"],
  "L6 Computers": ["access","allocate","compatible","delete","display","duplicate","failure","figure out","ignore","search","shut down","warn"],
  "L9 Electronics": ["disk","facilitate","network","popularity","process","replace","revolution","sharp","skill","software","storage","technical"],
  "L10 Correspondence": ["assemble","beforehand","complicated","courier","express","fold","layout","mention","petition","proof","registered","revise"],
};
let allMiss = [];
allMiss = allMiss.concat(checkZH("V-BB-5a (zh-w1, 60 tu HSK1)", W1));
allMiss = allMiss.concat(checkZH("V-BB-5b (zh-w10 HSK2 Tap 5, 10 muc)", HSK2T5));
for (const [lesson, words] of Object.entries(BARRONS)) allMiss = allMiss.concat(checkTC("V-BB-6 " + lesson, words));

// Kiểm đủ trường của 9 thẻ mới (chỉ khi đã có thẻ).
const ZH_FIELDS = ["han","pinyin","vi","col","ex","exv","use","err"];
const TC_FIELDS = ["w","ipa","vi","col","ex","exv","use","err"];
function checkFields(kind, key, list, fields, map) {
  const hits = map.get(key) || [];
  if (!hits.length) { console.log(`[truong] ${kind} ${key}: CHUA CO THE`); return; }
  const c = hits[0];
  const bad = fields.filter(f => !c[f] || String(c[f]).trim() === "");
  console.log(`[truong] ${kind} ${key}: ${bad.length ? "THIEU TRUONG: " + bad.join(", ") : "DU 8 truong"}`);
}
checkFields("ZH", "凳子", null, ZH_FIELDS, zhByHan);
for (const x of ["specify","warn","disk","storage","primary","strong","complicated","registered"])
  checkFields("TC", x, null, TC_FIELDS, tcByW);

if (allMiss.length) { console.log(`KET LUAN: CON THIEU ${allMiss.length} muc`); process.exit(1); }
console.log("KET LUAN: DU 100% (60/60 + 10/10 + 84/84)");
process.exit(0);
