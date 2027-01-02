// test_v266_zh_game.js — SOI Sóng 3 (ZH-game + cấu trúc) bản v266 — chỉ đo, không sửa nội dung.
// Z2: game ZH gõ pinyin CÓ thanh điệu (sai/thiếu thanh = sai; đúng thanh mới qua),
//   bàn phím (số 1–5) + cảm ứng (bàn phím ảo chọn thanh điệu); các track khác không ảnh hưởng.
// Z3: Đọc/Nghe ZH phân dạng theo phần thi HSK chính thức (nhãn + 7 bài Đọc + 2 đoạn Nghe độc thoại).
// Z4: HSKK Cao cấp — 6 câu chính thức + 10 bài luyện thêm (không trình bày "16" như cỡ đề thật).
// Z8: 8 bài luận ZH chặng 6 (300–350 chữ).
// X1: bước kiểm tra cuối chặng ZH trong chuỗi học (6 chặng), cổng 80% tính trên bước HỌC.
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v266_zh_game.js
// tại ~/workspace/ielts-rebuild/
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = BASE + "/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8"); // NHAP
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(DIR + "/" + f, "utf8")).join("\n");
const swSrc = fs.readFileSync(DIR + "/sw.js", "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : String(extra).slice(0, 400)); } else { console.log("PASS:", name); } }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
let loadErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;"); console.log("LOAD OK"); }
catch (e) { loadErr = e.message; console.log("LOAD FAIL:", e.message); }
check("LOAD OK", loadErr === "", loadErr);
const ev = (x) => { try { return w.eval(x); } catch (e) { return "EVALERR:" + e.message; } };
const appTxt = () => { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); };
ev("state.track='zh'");
const G71 = ev("window.G71");

// ---------- 0. Cache v267 + không chuỗi cấm ----------
check("C0 sw.js CACHE_VERSION = ielts-cache-v359; SUA 30/12 v328: bump pin v340->v341, 0 lần v304; SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"') && (swSrc.match(/ielts-cache-v304/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1);
check("C0b không chuỗi cấm Wav2Vec2", htmlSrc.indexOf("Wav2Vec2") < 0 && contentNewSrc.indexOf("Wav2Vec2") < 0);

// ---------- Z2: gõ pinyin có thanh ----------
check("Z2 typeSeq nǚ -> nv3", G71.typeSeq({ w: "女", type: "nv", py: "nǚ" }) === "nv3");
check("Z2 typeSeq Zhōngguó -> zhong1guo2", G71.typeSeq({ w: "中国", type: "zhongguo", py: "Zhōngguó" }) === "zhong1guo2");
check("Z2 typeSeq ma (thanh nhẹ) -> ma5", G71.typeSeq({ w: "吗", type: "ma", py: "ma" }) === "ma5");
check("Z2 typeSeq không py -> type (track khác không đổi)", G71.typeSeq({ w: "apple", type: "apple" }) === "apple");

// Luyện Gõ
const LG = ev("window.G71LuyenGo.logic");
function lgState() {
  const st = LG.createState([{ w: "女", vi: "nữ", type: "nv", py: "nǚ" }]);
  st.words[0].y = 0.5; st.words[0].status = "falling";
  return st;
}
let st = lgState();
check("Z2-LG seq = nv3", st.words[0].seq === "nv3", st.words[0].seq);
let r = LG.typeLetter(st, "n", Date.now()); check("Z2-LG 'n' ok", r.ok === true);
r = LG.typeLetter(st, "v", Date.now()); check("Z2-LG 'v' ok", r.ok === true);
r = LG.typeLetter(st, "2", Date.now()); check("Z2-LG '2' sai thanh -> wrong", r.ok === false && r.wrong === true, JSON.stringify(r));
check("Z2-LG sau gõ sai progress giữ 2", st.words[0].progress === 2, String(st.words[0].progress));
r = LG.typeLetter(st, "3", Date.now()); check("Z2-LG '3' đúng thanh -> xong từ", r.ok === true && st.words[0].progress === 3, JSON.stringify(r));
ev("state.track='en'");
const stEn = LG.createState([{ w: "apple", vi: "quả táo", type: "apple" }]);
stEn.words[0].y = 0.5;
check("Z2-LG EN seq = apple (không ảnh hưởng)", stEn.words[0].seq === "apple", stEn.words[0].seq);
ev("state.track='zh'");

// Rồng Lửa
const RL = ev("window.G71RongLua.logic");
let b = RL.createBattle([{ w: "妈妈", vi: "mẹ", type: "mama", py: "māma" }], { level: 1, region: 1 });
b.words[0].y = 0.5;
check("Z2-RL seq = ma1ma5", b.words[0].seq === "ma1ma5", b.words[0].seq);
r = RL.typeLetter(b, "m", Date.now(), "fire", 1, []); check("Z2-RL 'm' ok", r.ok === true);
r = RL.typeLetter(b, "a", Date.now(), "fire", 1, []); check("Z2-RL 'a' ok", r.ok === true);
r = RL.typeLetter(b, "2", Date.now(), "fire", 1, []); check("Z2-RL '2' sai thanh -> wrong", r.ok === false && r.wrong === true, JSON.stringify(r));
r = RL.typeLetter(b, "1", Date.now(), "fire", 1, []); check("Z2-RL '1' đúng", r.ok === true);
r = RL.typeLetter(b, "m", Date.now(), "fire", 1, []); check("Z2-RL 'm' (âm 2) ok", r.ok === true);
r = RL.typeLetter(b, "a", Date.now(), "fire", 1, []); check("Z2-RL 'a' (âm 2) ok", r.ok === true);
r = RL.typeLetter(b, "5", Date.now(), "fire", 1, []); check("Z2-RL '5' thanh nhẹ -> tung chiêu", r.ok === true && r.completed === true, JSON.stringify(r));
check("Z2-RL meaningHint len theo seq (6)", RL.meaningHint(b.words[0], "zh").len === 6);
const ph = RL.phraseFor({ w: "中国", col: "中国人", vi: "người Trung Quốc" },
  [{ w: "中国", type: "zhongguo", py: "Zhōngguó" }, { w: "人", type: "ren", py: "rén" }]);
check("Z2-RL phraseFor ZH parts có py", !!ph && ph.parts.length === 2 && ph.parts[0].py === "Zhōngguó" && ph.parts[1].py === "rén", JSON.stringify(ph));
if (ph) {
  const b2 = RL.createBattle([{ w: "中国", vi: "người Trung Quốc", type: "zhongguoren", py: "Zhōngguó", phrase: ph }], { level: 2, region: 1 });
  check("Z2-RL phrase seq = zhong1guo2ren2", b2.words[0].seq === "zhong1guo2ren2", b2.words[0].seq);
}

// Giải Đố
const GD = ev("window.G71GiaiDo.logic");
function gdState(ans) {
  return GD.createState([{ w: "女", vi: "nữ", type: "nv", py: "nǚ", answer: ans, display: "女 (nǚ)", kind: "meaning" }]);
}
let g = gdState("nv3");
r = GD.submit(g, "nv", "zh"); check("Z2-GD 'nv' (thiếu thanh) -> sai", r.ok === true && r.correct === false, JSON.stringify(r));
g = gdState("nv3");
r = GD.submit(g, "nv3", "zh"); check("Z2-GD 'nv3' -> đúng", r.correct === true, JSON.stringify(r));
g = gdState("nv3");
r = GD.submit(g, "nǚ", "zh"); check("Z2-GD 'nǚ' (gõ dấu trực tiếp) -> đúng", r.correct === true, JSON.stringify(r));
g = gdState("ma5");
r = GD.submit(g, "ma", "zh"); check("Z2-GD 'ma' vs ma5 (thanh nhẹ) -> sai", r.correct === false, JSON.stringify(r));
g = gdState("ma5");
r = GD.submit(g, "ma5", "zh"); check("Z2-GD 'ma5' -> đúng", r.correct === true, JSON.stringify(r));
g = gdState("ma5");
r = GD.submit(g, "mǎ", "zh"); check("Z2-GD 'mǎ' (ma3) vs ma5 -> sai", r.correct === false, JSON.stringify(r));
g = gdState("zhong1guo2");
r = GD.submit(g, "zhōngguó", "zh"); check("Z2-GD 'zhōngguó' -> đúng", r.correct === true, JSON.stringify(r));
g = GD.createState([{ w: "apple", vi: "quả táo", type: "apple", answer: "apple", display: "apple", kind: "meaning" }]);
r = GD.submit(g, "apple", "en"); check("Z2-GD EN 'apple' -> đúng (không ảnh hưởng)", r.correct === true, JSON.stringify(r));
check("Z2-GD normalizeAnswer zh 'zhōng guo2' -> zhong1guo2", GD.normalizeAnswer("zhōng guo2", "zh") === "zhong1guo2", GD.normalizeAnswer("zhōng guo2", "zh"));
check("Z2-GD normalizeAnswer zh 'ma' -> ma (không nâng lên 5)", GD.normalizeAnswer("ma", "zh") === "ma", GD.normalizeAnswer("ma", "zh"));
const qs = ev("window.G71GiaiDo.buildQuestions()");
check("Z2-GD buildQuestions ZH trả 10 câu", Array.isArray(qs) && qs.length === 10, Array.isArray(qs) ? "n=" + qs.length : String(qs));
if (Array.isArray(qs) && qs.length) {
  const bad = qs.filter(q => q.answer !== G71.typeSeq(q));
  check("Z2-GD mọi q.answer ZH = typeSeq", bad.length === 0, bad.slice(0, 2).map(q => q.w + "/" + q.answer + "/" + G71.typeSeq(q)).join(";"));
}

// Bàn phím ảo chọn thanh điệu (cảm ứng)
const toneParent = w.document.createElement("div");
const toneInput = w.document.createElement("input");
w.document.body.appendChild(toneParent); toneParent.appendChild(toneInput);
const toneBar = G71.attachToneBar(toneParent, toneInput);
check("Z2-tonebar ZH tạo 5 nút thanh điệu", !!toneBar && toneBar.querySelectorAll("button").length === 5, toneBar ? String(toneBar.querySelectorAll("button").length) : "null");
if (toneBar) {
  const btns = toneBar.querySelectorAll("button");
  check("Z2-tonebar nhãn nút ˉ1 ˊ2 ˇ3 ˋ4 ·5", ["ˉ1", "ˊ2", "ˇ3", "ˋ4", "·5"].every((t, i) => btns[i].textContent === t), Array.from(btns).map(x => x.textContent).join(","));
  toneInput.value = "ma";
  btns[2].click();
  check("Z2-tonebar bấm ˇ3 chèn số 3 vào ô nhập", toneInput.value === "ma3", toneInput.value);
}
ev("state.track='en'");
const toneParentEn = w.document.createElement("div");
const toneInputEn = w.document.createElement("input");
check("Z2-tonebar EN trả null (không hiện)", G71.attachToneBar(toneParentEn, toneInputEn) === null);
ev("state.track='zh'");

// ---------- Z3: phân dạng HSK ----------
check("SUA 30/12 v328: Doc 103->161 bai, 500->790 cau (+58 bai chặng 7); Z3 ZH_READING 161 bài / 790 câu (SUA 21/12 v311: +6 bai Doc L-08, +30 cau; SUA 05/12 v283: +7 bai Doc V13 +1 bai Doc van hoa S4, +40 cau; SUA 01/12 v270 V13: +5 bai Doc — 2 bai HSK5 P1 + 3 bai tranh chuyen the; SUA v268 V13+L11: +12 bai Doc moi; W6 +4 văn hóa, +20 câu)", ev("ZH_READING.length") === 161 && ev("ZH_READING.reduce((a,x)=>a+x.questions.length,0)") === 790,
  ev("ZH_READING.length") + "/" + ev("ZH_READING.reduce((a,x)=>a+x.questions.length,0)"));
check("SUA 30/12 v328: Nghe 131->167 doan, 375->519 cau (+36 doan chặng 7); Z3 ZH_LISTENING 167 đoạn / 519 câu (SUA 21/12 v311: +4 doan Nghe L-08, +16 cau; SUA 05/12 v284: 125/355->127/359 do +2 doan; SUA 05/12 v283: +56 doan Nghe V13, +75 cau)", ev("ZH_LISTENING.length") === 167 && ev("ZH_LISTENING.reduce((a,x)=>a+x.questions.length,0)") === 519,
  ev("ZH_LISTENING.length") + "/" + ev("ZH_LISTENING.reduce((a,x)=>a+x.questions.length,0)"));
check("Z3 6 bài Đọc điền từ (hskPart 4/2/2/1/1/2) + 1 bài chọn câu sai (P1) (SUA 21/12 v311: [61]->[67] do 6 bai Doc L-08 chen idx 61-66, hskPart null)",
  JSON.stringify(ev("ZH_READING.slice(67, 74).map(x=>x.hskPart)")) === JSON.stringify([4, 2, 2, 1, 1, 2, 1])
  && ev("ZH_READING.slice(67,73).every(x=>x.questions.length===5)") && ev("ZH_READING[73].questions.length") === 1,
  JSON.stringify(ev("ZH_READING.slice(61).map(x=>x.hskPart)")));
check("Z3 bài chọn câu sai: đáp án là câu C (qua…使… mất chủ ngữ) (SUA 21/12 v311: [67]->[73] do 6 bai Doc L-08 chen idx 61-66)", ev("ZH_READING[73].questions[0].a") === 2
  && ev("ZH_READING[73].questions[0].o[2]").indexOf("通过这次活动，使我们") === 0);
check("Z3 2 đoạn Nghe độc thoại chặng 4 (1 lượt nói, sp 独白, 4 câu Đúng/Sai) (SUA 21/12 v311: [123]->[127] do 4 bai Nghe L-08 chen idx 63-66; SUA 05/12 v283: dich idx 67->123 do V13 Nghe chen truoc)",
  ev("ZH_LISTENING.slice(127,129).every(x=>x.lines.length===1 && x.lines[0].sp==='独白' && x.questions.length===4 && x.hskPart===1)")
  && ev("ZH_LISTENING.slice(127,129).every(x=>x.questions.every(q=>q.o.length===2))"));
check("Z3 nhãn phần: Đọc HSK3 P3 đủ tên + số câu đề thật", ev("zhHskPartLabel('read',3,3,false)") === "HSK3 · Đọc Phần 3 — Đọc đoạn văn ngắn, trả lời câu hỏi (đề thật: 10 câu)", ev("zhHskPartLabel('read',3,3,false)"));
check("Z3 nhãn phần: Nghe HSK4 P1 độc thoại", ev("zhHskPartLabel('listen',4,1,false)") === "HSK4 · Nghe Phần 1 — Nghe độc thoại, chọn đúng/sai (đề thật: 10 câu)", ev("zhHskPartLabel('listen',4,1,false)"));
check("Z3 nhãn phần cần tranh ghi dạng chuyển thể", ev("zhHskPartLabel('listen',1,3,true)").indexOf("dạng chuyển thể (đáp án chữ thay tranh)") >= 0, ev("zhHskPartLabel('listen',1,3,true)"));
check("Z3 bài cũ suy động: Đọc chặng 2 -> P4, Nghe chặng 2 (6 lượt) -> P3",
  JSON.stringify(ev("zhHskPartFor('read',ZH_READING[0])")) === JSON.stringify({ stage: 2, part: 4, adapted: false })
  && JSON.stringify(ev("zhHskPartFor('listen',ZH_LISTENING[0])")) === JSON.stringify({ stage: 2, part: 3, adapted: false }));
check("Z3 Đọc chặng 1 không có phần tương ứng -> null (luyện nền HSK2 P4) (SUA 21/12 v311: [61]->[67] do 6 bai Doc L-08 chen idx 61-66, hskPart null)", ev("zhHskPartFor('read',ZH_READING[67])") !== null
  && ev("zhHskPartFor('read',{stage:1})") === null);
check("Z3 tổng số câu phần thi HSK khớp đề thật (Nghe 20/35/40/45/45/50, Đọc 20/25/30/40/45/50)",
  [1, 2, 3, 4, 5, 6].every(s => {
    const L = ev("Object.values(ZH_HSK_PARTS.listen[" + s + "]).reduce((a,e)=>a+e[1],0)");
    const R = ev("Object.values(ZH_HSK_PARTS.read[" + s + "]).reduce((a,e)=>a+e[1],0)");
    return L === [20, 35, 40, 45, 45, 50][s - 1] && R === [20, 25, 30, 40, 45, 50][s - 1];
  }));
ev("renderZhRead(document.querySelector('#app'), {idx:67})");
check("Z3 render bài Đọc mới hiện nhãn HSK1 Đọc P4", appTxt().indexOf("HSK1 · Đọc Phần 4 — Đọc câu có chỗ trống, điền từ đúng (đề thật: 5 câu)") >= 0, appTxt().slice(0, 300));
ev("renderZhListen(document.querySelector('#app'), {idx:127})");
check("Z3 render độc thoại hiện nhãn HSK4 Nghe P1 + câu 'Độc thoại (1 lượt nói dài)'", appTxt().indexOf("HSK4 · Nghe Phần 1 — Nghe độc thoại, chọn đúng/sai (đề thật: 10 câu)") >= 0 && appTxt().indexOf("Độc thoại (1 lượt nói dài), 4 câu hỏi.") >= 0, appTxt().slice(0, 400));
ev("renderZhRead(document.querySelector('#app'), {idx:0})");
check("Z3 render bài Đọc cũ hiện nhãn suy động HSK2 Đọc P4", appTxt().indexOf("HSK2 · Đọc Phần 4 — Đọc đoạn văn, trả lời câu hỏi (đề thật: 10 câu)") >= 0, appTxt().slice(0, 300));
check("Z3 node bản đồ Đọc mới có nhãn ngắn HSK1 Đọc P4 (SUA 21/12 v311: idx 61->67 do 6 bai Doc L-08 chen truoc)", ev("zhModNodeHTML('zhRead',67,ZH_READING[67],1)").indexOf("HSK1 · Đọc P4") >= 0);
check("Z3 node bản đồ Nghe độc thoại có nhãn ngắn HSK4 Nghe P1 (SUA 21/12 v311: idx 123->127 do 4 bai Nghe L-08 chen truoc)", ev("zhModNodeHTML('zhListen',127,ZH_LISTENING[127],4)").indexOf("HSK4 · Nghe P1") >= 0);
check("Z3 mock HSK [40,60,80,100,100,101,91] (SUA 29/12 v327: +HSK7 91 cau ban B, HSK1-6 khong doi)", JSON.stringify([1, 2, 3, 4, 5, 6, 7].map(s => ev("zhMockBuild(" + s + ").total"))) === JSON.stringify([40, 60, 80, 100, 100, 101, 91]));

// ---------- Z4: HSKK Cao cấp ----------
check("Z4 HSKK Cao: flat 16 = 6 chính thức + 10 luyện thêm", ev("zhHskkFlat('adv').length") === 16
  && ev("zhHskkFlat('adv').filter(x=>x.official).length") === 6
  && ev("zhHskkFlat('adv').filter(x=>!x.official).length") === 10);
check("Z4 HSKK Sơ 27 / Trung 14 không đổi", ev("zhHskkFlat('elem').length") === 27 && ev("zhHskkFlat('inter').length") === 14);
ev("renderZhHskk(document.querySelector('#app'), {hskkLevel:'adv', i:0})");
check("Z4 render mục 1: 'Mục 1/16 · Câu chính thức 1/6'", appTxt().indexOf("Mục 1/16 · Câu chính thức 1/6") >= 0, appTxt().slice(0, 300));
ev("renderZhHskk(document.querySelector('#app'), {hskkLevel:'adv', i:5})");
check("Z4 render mục 6: 'Mục 6/16 · Câu chính thức 6/6'", appTxt().indexOf("Mục 6/16 · Câu chính thức 6/6") >= 0, appTxt().slice(0, 300));
ev("renderZhHskk(document.querySelector('#app'), {hskkLevel:'adv', i:6})");
check("Z4 render mục 7: 'Mục 7/16 · Luyện thêm 1/10'", appTxt().indexOf("Mục 7/16 · Luyện thêm 1/10") >= 0, appTxt().slice(0, 300));
ev("renderZhHskk(document.querySelector('#app'), {hskkLevel:'adv', i:15})");
check("Z4 render mục 16: 'Mục 16/16 · Luyện thêm 10/10'", appTxt().indexOf("Mục 16/16 · Luyện thêm 10/10") >= 0, appTxt().slice(0, 300));
ev("renderZhHskk(document.querySelector('#app'), {hskkLevel:'adv', i:16})");
check("Z4 màn kết thúc Cao: 'Bạn đã luyện 6 câu chính thức + 10 bài luyện thêm'", appTxt().indexOf("Bạn đã luyện 6 câu chính thức + 10 bài luyện thêm") >= 0, appTxt().slice(0, 300));
check("Z4 chuỗi test v144 pin còn nguyên (ternary gốc + 'Mục n/16' 1 lần)",
  htmlSrc.indexOf("(lv === \"adv\" ? (entry.official ? ' · Câu chính thức' : ' · Luyện thêm') : '')") >= 0
  && (htmlSrc.match(/Mục ' \+ \(i \+ 1\) \+ '\/' \+ flat\.length/g) || []).length === 1);

// ---------- Z8: viết luận ----------
check("SUA 30/12 v328: Viet 77->118 (+41 bai chặng 7); Z8 ZH_WRITE 118 bài, luận 8 bài", ev("ZH_WRITE.length") === 118 && ev("ZH_WRITE.filter(x=>x.kind==='essay').length") === 8,
  ev("ZH_WRITE.length") + "/" + ev("ZH_WRITE.filter(x=>x.kind==='essay').length"));
check("SUA 30/12 v328: slice(70)->slice(70,77) giu dung 7 bai luan chặng 6 (41 bai Viet chặng 7 chen sau idx 77); Z8 7 bài luận mới đều chặng 6, minChars 300, model 300–350 chữ Hán, prompt ghi 300–350 (SUA v268: dem chu Han U+4E00-U+9FFF, khong dem do dai chuoi — dau cau khong phai chu Han; do that: 319-329 chu Han)",
  ev("ZH_WRITE.slice(70,77).every(x=>x.stage===6 && x.kind==='essay' && x.minChars===300 && [...x.model].filter(c=>c.charCodeAt(0)>=0x4e00&&c.charCodeAt(0)<=0x9fff).length>=300 && [...x.model].filter(c=>c.charCodeAt(0)>=0x4e00&&c.charCodeAt(0)<=0x9fff).length<=350 && x.prompt.indexOf('300–350')>=0)"),
  JSON.stringify(ev("ZH_WRITE.slice(70,77).map(x=>[...x.model].filter(c=>c.charCodeAt(0)>=0x4e00&&c.charCodeAt(0)<=0x9fff).length)")));
check("Z8 mock HSK6 vẫn lấy bài luận ĐẦU TIÊN (v214, minChars 400)", ev("ZH_WRITE.filter(x=>x.kind==='essay')[0].id") === "v214-s6-write-luan-treem"
  && ev("ZH_WRITE.filter(x=>x.kind==='essay')[0].minChars") === 400,
  ev("ZH_WRITE.filter(x=>x.kind==='essay')[0].id"));

// ---------- X1: kiểm tra cuối chặng trong chuỗi học ----------
check("SUA 30/12 v328: chang 7 219->420 (+201 bai ky nang chặng 7: 166 + 35 Dich); SUA 21/12 v311: chang 1 138->148 (+10 muc L-08: 6 bai Doc + 4 bai Nghe); X1 zhStageSeq [148,174,203,227,261,284] (SUA 19/12 v308 A1d: chang 1 136->138 do +2 bai chu Han zhRad; SUA 05/12 v284: chang 3 202->203, chang 4 226->227 do +1 Doc moi moi chang; SUA 05/12 v283: chang 1 +1, chang 2 +1, chang 3 +11, chang 4 +12, chang 5 +20, chang 6 +21 do V13 + van hoa S4; SUA 01/12 v270 V13: chang 1 +2, chang 2 +1, chang 5 +2 do +5 bai Doc) (SUA 01/12 v269: chang 1 132->133 do +1 buoc gateway Pinyin dau chang 1) (SUA v268 V13+L11; W6 +3/chặng 2-5)", JSON.stringify([1, 2, 3, 4, 5, 6, 7].map(s => ev("zhStageSeq(" + s + ").length"))) === JSON.stringify([152, 180, 209, 230, 262, 288, 420]),
  JSON.stringify([1, 2, 3, 4, 5, 6].map(s => ev("zhStageSeq(" + s + ").length"))));
check("SUA 30/12 v328: 1547->1748; X1 zhFullSeq 1748 (7 Pinyin + 1741) (SUA 29/12 v327: 1310->1547 do +237 buoc ZH) (SUA 21/12 v311: 1294->1304 do +10 bai Doc/Nghe L-08; SUA 19/12 v308 A1d: 1292->1294 do +2 bai chu Han zhRad chang 1; SUA 05/12 v284: 1290->1292 do +2 buoc; SUA 05/12 v283: 1224->1290 do V13 + van hoa S4; SUA 01/12 v270 V13: 1219->1224 do +5 bai Doc) (SUA 01/12 v269: +1 gateway Pinyin chang 1) (SUA v268 V13+L11; W6)", ev("zhFullSeq().length") === 1748, String(ev("zhFullSeq().length")));
check("X1 bước cuối mỗi chặng là zhChapterTest:N", [1, 2, 3, 4, 5, 6, 7].every(s => {
  const a = ev("zhStageSeq(" + s + ")");
  const last = a[a.length - 1].target.lesson;
  return last.type === "zhChapterTest" && last.idx === s;
}));
check("SUA 30/12 v328: chang 7 total 218->419, need 175->336; X1 cổng 80% trên bước HỌC: total [151,179,208,229,261,287,419], need [121,144,167,184,209,230,336] (SUA 29/12 v327: +chang 7 total 218/need 175) (SUA 21/12 v311: chang 1 total 137->147, need 110->118 do +10 bai L-08; SUA 19/12 v308 A1d: chang 1 total 135->137, need 108->110 do +2 bai chu Han zhRad; SUA 05/12 v284: total = seq-1 (136/174/203/227/261/284 - 1), need = ceil(80% total); SUA 05/12 v283: total = seq-1 (136/174/202/226/261/284 - 1), need = ceil(80% total) do V13 + van hoa S4; SUA 01/12 v270 V13: total [132,171,190,213,238,262]->[134,172,190,213,240,262] do +5 bai Doc; SUA 01/12 v269: chang 1 total 131->132, need 105->106 do +1 gateway Pinyin) (SUA v268 V13+L11; W6)",
  JSON.stringify([1, 2, 3, 4, 5, 6, 7].map(s => ev("zhChapterTestCount(" + s + ")"))) === JSON.stringify([
    { total: 151, done: 0, need: 121 }, { total: 179, done: 0, need: 144 }, { total: 208, done: 0, need: 167 },
    { total: 229, done: 0, need: 184 }, { total: 261, done: 0, need: 209 }, { total: 287, done: 0, need: 230 }, { total: 419, done: 0, need: 336 }]),
  JSON.stringify([1, 2, 3, 4, 5, 6, 7].map(s => ev("zhChapterTestCount(" + s + ")"))));
check("X1 cổng chưa mở khi chưa học (done 0 < need)", [1, 2, 3, 4, 5, 6, 7].every(s => ev("zhChapterTestOpen(" + s + ")") === false));
check("X1 node kiểm tra chưa đủ 80%: KHÔNG disabled + ghi 'Vẫn bấm được' (hiện 0/151) (SUA 29/12 v327: 0/148->0/151 do +3 muc ngu phap moi chang 1; SUA 21/12 v311: 0/137->0/147 do +10 bai L-08; SUA 19/12 v308 A1d: 0/135->0/137 do +2 bai chu Han zhRad; SUA 05/12 v283: 0/134->0/135 do +1 bai Doc V13 chang 1; SUA v274: cổng 80% chỉ còn là gợi ý; SUA 01/12 v270 V13: 0/132->0/134 do +2 bai Doc chang 1) (SUA 01/12 v269: 0/131->0/132 do +1 gateway Pinyin) (SUA v268 V13+L11)", ev("zhChapterTestNodeHTML(1)").indexOf("disabled") < 0
  && ev("zhChapterTestNodeHTML(1)").indexOf("Chưa đủ 80% (hiện 0/151) · Vẫn bấm được") >= 0
  && ev("zhChapterTestNodeHTML(1)").indexOf("30 câu (Ngữ pháp 10 + Đọc 10 + Nghe 10)") >= 0, ev("zhChapterTestNodeHTML(1)").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 250));
check("X1 kiểm tra cuối chặng vẫn đủ 30 câu/chặng (10+10+10)", [1, 2, 3, 4, 5, 6].every(s => JSON.stringify(ev("zhChapterTestQuestions(" + s + ").map(p=>p.qs.length)")) === JSON.stringify([10, 10, 10])));
check("X1 bỏ nút riêng zhChapterTestMapHTML ở 2 stage body (chỉ còn định nghĩa hàm)", (htmlSrc.match(/zhChapterTestMapHTML\(/g) || []).length === 1, String((htmlSrc.match(/zhChapterTestMapHTML\(/g) || []).length));
check("X1 zhSeqNodeHTML render được node kiểm tra (không rỗng)", ev("zhSeqNodeHTML(zhStageSeq(1)[zhStageSeq(1).length-1],1)").indexOf("Kiểm tra cuối chặng 1") >= 0);
check("X1 zhStageSeq không còn nút kiểm tra trùng (mỗi chặng đúng 1 bước zhChapterTest)", [1, 2, 3, 4, 5, 6].every(s => ev("zhStageSeq(" + s + ").filter(x=>x.target.lesson.type==='zhChapterTest').length") === 1));

console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
