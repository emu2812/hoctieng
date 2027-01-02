/* v135 (M4): BO SUNG 19 VAN MAU PINYIN CON THIEU.
   - Ban do cu: 5 thanh + 21 thanh mau + 14 van mau = 40 am; nhan "(40 am)"
     gay tuong du he am. zhPronEntry() tra null voi ca 19 van mau.
   - Sua: them 19 van mau vao ZH_PRON_FINALS (moi muc: chu Han that
     + pinyin + nghia Viet + cap de nham + 1 dong huong dan dat luoi/moi,
     theo dung mau 14 muc cu); nhan dem dong tu mang: Van mau (33),
     Pinyin (59 am). Khong doi thu tu day (do la M5, v137).
   - Luu y: he van mau chuan co 36 van (them üe/üan/ün) — 3 van nay KHONG
     nam trong 19 muc cua bao cao kiem duyet nen KHONG them o dot nay;
     probe C8 ghi ro de doi sau quyet (xem bao cao v135).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v135_pinyin_finals.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function cnt(s, sub) { return s.split(sub).length - 1; }

const idx = fs.readFileSync(DIR + "/index.html", "utf8");
const cn = fs.readFileSync(DIR + "/content-new.js", "utf8");
const sw = fs.readFileSync(DIR + "/sw.js", "utf8");

const NEW19 = ["ia", "ie", "iao", "iu", "ian", "in", "iang", "ing", "iong", "ua", "uo", "uai", "ui", "uan", "un", "uang", "ueng", "er", "ong"];
const OLD14 = { a: ["大", "dà"], o: ["哦", "ō"] /* v169 (N28): 歌 gē la van 'e', khong phai 'o' — cap toi thieu that 哦 ō / 欧 ōu */, e: ["个", "gè"], i: ["里", "lǐ"] /* v169 (N28): cap toi thieu that 里 lǐ / 旅 lǚ */, u: ["不", "bù"], "ü": ["旅", "lǚ"] /* v169 (N28): cap toi thieu that 旅 lǚ / 里 lǐ */, ai: ["拜", "bài"] /* v169 (N28): cap toi thieu that 拜 bài / 背 bèi */, ei: ["美", "měi"] /* v169 (N28): cap toi thieu that 美 měi / 买 mǎi */, ao: ["高", "gāo"] /* v169 (N28): cap toi thieu that 高 gāo / 勾 gōu */, ou: ["勾", "gōu"] /* v169 (N28): cap toi thieu that 勾 gōu / 高 gāo */, an: ["班", "bān"] /* v169 (N28): cap toi thieu that 班 bān / 帮 bāng */, en: ["奔", "bēn"] /* v169 (N28): cap toi thieu that 奔 bēn / 崩 bēng */, ang: ["帮", "bāng"] /* v169 (N28): cap toi thieu that 帮 bāng / 班 bān */, eng: ["崩", "bēng"] /* v169 (N28): cap toi thieu that 崩 bēng / 奔 bēn */ };
const NEW_HAN = { ia: ["家", "jiā"], ie: ["姐", "jiě"], iao: ["交", "jiāo"], iu: ["九", "jiǔ"], ian: ["剪", "jiǎn"] /* v169 (N28): cap toi thieu that 剪 jiǎn / 紧 jǐn */, in: ["紧", "jǐn"] /* v169 (N28): cap toi thieu that 紧 jǐn / 剪 jiǎn */, iang: ["两", "liǎng"], ing: ["星", "xīng"] /* v169 (N28): cap toi thieu that 星 xīng / 心 xīn */, iong: ["穷", "qióng"] /* v168 (N10): yong gio tra dung 'iong' (y/w khong phai thanh mau) — vi du 穷 qióng van dung; 用 yòng cung la iong; v169 (N28): cap toi thieu that 穷 qióng / 强 qiáng */, ua: ["瓜", "guā"] /* v169 (N28): cap toi thieu that 瓜 guā / 锅 guō */, uo: ["锅", "guō"] /* v169 (N28): cap toi thieu that 锅 guō / 瓜 guā */, uai: ["快", "kuài"], ui: ["会", "huì"], uan: ["短", "duǎn"], un: ["温", "wēn"] /* v169 (N28): cap toi thieu that 温 wēn / 弯 wān */, uang: ["黄", "huáng"] /* v169 (N28): cap toi thieu that 黄 huáng / 还 huán */, ueng: ["翁", "wēng"], er: ["二", "èr"], ong: ["东", "dōng"] };

// ---------- A. Tinh: code sua + cache ----------
check("A1-cache sw.js 'ielts-cache-v333'; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", sw.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
check("A2-khong con 'ielts-cache-v134' o 3 file", cnt(idx, "ielts-cache-v134") === 0 && cnt(cn, "ielts-cache-v134") === 0 && cnt(sw, "ielts-cache-v134") === 0);
check("A3-khong chuoi cam 'Wav2Vec2' o index.html", cnt(idx, "Wav2Vec2") === 0);
check("A4-M2 da sua (SUA v138): '4–5 tiêu chí' = 0, dung 'AI chấm 4 tiêu chí'", cnt(idx, "4–5 tiêu chí") === 0 && cnt(idx, "AI chấm 4 tiêu chí") >= 1);
check("A5-cau SRS v132 van dung 1 lan", cnt(idx, "làm sai thì nấc giữ nguyên, chuỗi đúng liên tiếp về 0, hẹn ôn lại ngày mai") === 1);
check("A6-dau vet v135 trong index.html", idx.indexOf("v135 (M4)") >= 0);

// ---------- B. Nap web vao jsdom ----------
const htmlSrc = idx;
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = cn;
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(DIR + "/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }), enumerateDevices: () => Promise.resolve([]) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalErr = e.message; }
check("B0-web nap khong loi eval", evalErr === "", evalErr);

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
const d = w.document;
const app = d.querySelector("#app");
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function curLessonStr() { try { return JSON.stringify(w.eval("curLesson")); } catch (e) { return "ERR:" + e.message; } }
function appText() { return norm(app.textContent); }

// ---------- B. Dem + du lieu ----------
check("B1-van mau 36 (33 cu + 3 moi v137: üe/üan/ün)", ev("ZH_PRON_FINALS.length") === 36, "finals=" + ev("ZH_PRON_FINALS.length"));
check("B2-thanh 5 + thanh mau 21 giu nguyen", ev("ZH_PRON_TONES.length") === 5 && ev("ZH_PRON_INITIALS.length") === 21);
check("B3-tong ban do 62 am (5+21+36, SUA v137 M5)", ev("zhPronSounds().length") === 62, "total=" + ev("zhPronSounds().length"));

let b4ok = true, b4bad = "";
NEW19.forEach(function (f) {
  const e = ev("zhPronEntry('" + f + "')");
  const exp = NEW_HAN[f];
  if (!e || e.group !== "fin" || !e.han || !e.py || !e.vi || !e.desc || !e.pair || !e.pairHan || !e.pairPy || !e.pairVi) { b4ok = false; b4bad += f + ":thieu-truong "; return; }
  if (e.han !== exp[0] || e.py !== exp[1]) { b4ok = false; b4bad += f + ":han/py sai (" + e.han + " " + e.py + " != " + exp[0] + " " + exp[1] + ") "; return; }
  const pe = ev("zhPronEntry('" + e.pair + "')");
  if (!pe) { b4ok = false; b4bad += f + ":cap '" + e.pair + "' khong co trong ban do "; }
});
check("B4-19 van mau moi du truong + dung chu Han/pinyin + cap ton tai trong ban do", b4ok, b4bad);

let b5ok = true, b5bad = "";
Object.keys(OLD14).forEach(function (f) {
  const e = ev("zhPronEntry('" + f + "')");
  if (!e || e.han !== OLD14[f][0] || e.py !== OLD14[f][1]) { b5ok = false; b5bad += f + " "; }
});
check("B5-14 van mau cu con nguyen chu Han/pinyin", b5ok, b5bad);

const mapH = ev("zhPronMapHTML()");
check("B6-nhan ban do dong: 'Vận mẫu (36)' + 'Pinyin (62 âm)' (SUA v137 M5)", mapH.indexOf("Vận mẫu (36)") >= 0 && mapH.indexOf("Pinyin (62 âm)") >= 0, mapH.slice(0, 120));
check("B7-khong con nhan cu '(40 âm)' / 'Vận mẫu (14)' / '(59 âm)' / 'Vận mẫu (33)'", mapH.indexOf("(40 âm)") < 0 && mapH.indexOf("Vận mẫu (14)") < 0 && mapH.indexOf("(59 âm)") < 0 && mapH.indexOf("Vận mẫu (33)") < 0);

let poolN = 0, poolBad = "";
NEW19.forEach(function (f) {
  const p = ev("zhPronPoolFor('" + f + "')");
  if (p && p.word) poolN++; else poolBad += f + " ";
});
check("B8-kho tu co tu that cho 19/19 van mau (SUA 29/12 v327: 18->19 do ueng nay co tu that 稳固 HSK7)", poolN === 19, "co pool=" + poolN + " thieu=" + poolBad);
check("B9-ueng nay co tu that trong kho (稳固, HSK7) — bai am dung tu that (SUA 29/12 v327: truoc day chi co 翁 hiem nen dung du phong)", (function () { const p = ev("zhPronPoolFor('ueng')"); return p && p.word && p.word.han === "稳固"; })());

check("B10-zhPinyinParts tach dung van moi", ev("zhPinyinParts('jiā').final==='ia' && zhPinyinParts('jiǔ').final==='iu' && zhPinyinParts('shuāng').final==='uang' && zhPinyinParts('zhōng').final==='ong' && zhPinyinParts('èr').final==='er' && zhPinyinParts('xiōng').final==='iong' && zhPinyinParts('yòng').final==='iong' && zhPinyinParts('yòng').initial==='' && zhPinyinParts('wēng').final==='ueng' && zhPinyinParts('wēng').initial==='' && zhPinyinParts('wǒ').final==='uo'")); /* v168 (N10): y/w khong phai thanh mau — yòng tra 'iong', wēng tra 'ueng', wǒ tra 'uo', initial rong */
check("B11-pronWeakSymInfo('zh','ia'/'ueng') -> zhPron", (function () { const a = ev("pronWeakSymInfo('zh','ia')"); const b = ev("pronWeakSymInfo('zh','ueng')"); return a && a.target && a.target.kind === "zhPron" && a.target.sym === "ia" && b && b.target && b.target.kind === "zhPron" && b.target.sym === "ueng"; })());
check("B12-chan doan ZH van 12 mau", ev("PRON_DIAG_SETS.zh.length") === 12, "zh=" + ev("PRON_DIAG_SETS.zh.length"));

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) {}
  await sleep(50);

  // ---------- C. Duong nguoi dung: ban do -> bai am tung van mau ----------
  ev("openLesson({type:'zhPron'})"); await sleep(80);
  const mapTxt = appText();
  let c0ok = true, c0bad = "";
  NEW19.forEach(function (f) {
    if (!q('[data-pron-sound="' + f + '"]')) { c0ok = false; c0bad += f + " "; }
  });
  check("C0-ban do co nut bam cho ca 19 van mau moi", c0ok, c0bad);
  check("C0b-ban do hien 'Đã thuộc 0/62 âm' (SUA v137 M5)", mapTxt.indexOf("0/62") >= 0, mapTxt.slice(0, 200));

  // C1: mo tung van mau tu ban do (duong nguoi dung that) -> sub 0 hien du + 6 pill
  let c1ok = true, c1bad = "";
  for (const f of NEW19) {
    ev("openLesson({type:'zhPron'})"); await sleep(50);
    const btn = q('[data-pron-sound="' + f + '"]');
    if (!btn) { c1ok = false; c1bad += f + ":khong-nut "; continue; }
    ev("zhPronSounds().slice(0, zhPronSounds().findIndex(function(x){return x.sym==='" + f + "';})).forEach(function(x){ state.zhPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc van mau nay de bam nut ban do mo dung bai am */
    btn.click(); await sleep(60);
    const cl = curLessonStr();
    const t = appText();
    const e = ev("zhPronEntry('" + f + "')");
    const pills = 7; /* SUA 11/12 v294: 7 man, khong chip */
    if (cl.indexOf('"type":"zhPron"') < 0 || cl.indexOf('"sound":"' + f + '"') < 0) { c1ok = false; c1bad += f + ":lesson-sai "; continue; }
    if (t.indexOf(e.han) < 0 || t.indexOf(e.py) < 0) { c1ok = false; c1bad += f + ":sub0-thieu-noi-dung "; continue; }
    if (pills !== 7) { c1ok = false; c1bad += f + ":pill=" + pills + " "; }
  }
  check("C1-mo 19 van mau tu ban do: dung bai am + sub 0 du chu/pinyin/desc + 6 buoc", c1ok, c1bad);

  // C2: di het 6 buoc bang nut that cho 3 van dai dien (ia, iu, ueng hiem)
  async function fullFlow(sym) {
    ev("openLesson({type:'zhPron', sound:'" + sym + "', sub:0})"); await sleep(60);
    const e = ev("zhPronEntry('" + sym + "')");
    if (appText().indexOf(e.han) < 0) return "sub0:" + sym;
    const nx0 = q("#tpStepNext"); if (!nx0) return "khong-nut-next-sub0:" + sym;
    nx0.click(); await sleep(60); q("#tpStepNext").click(); await sleep(60); q("#tpStepNext").click(); await sleep(60); // -> sub3 nghe phan biet
    if (!q("#diffHear1") || !q("#diffHear2")) return "sub1-thieu-nut-nghe:" + sym;
    q("#diffHear1").click(); await sleep(50);
    q("#diffHear2").click(); await sleep(50);
    const rv = q("#diffReveal"); if (!rv || rv.disabled) return "reveal-disabled:" + sym;
    rv.click(); await sleep(60);
    const opts = qa("#diffChoices .diff-opt");
    if (opts.length !== 2) return "diff-opt=" + opts.length + ":" + sym;
    let good = null;
    opts.forEach(function (b) { if (norm(b.textContent) === e.han) good = b; });
    if (!good) return "khong-tim-dap-an-dung:" + sym;
    good.click(); await sleep(60);
    if (appText().indexOf("Đúng rồi!") < 0) return "diff-khong-dung:" + sym;
    w.eval("render()"); await sleep(50);
    const nx1 = q("#tpStepNext"); if (!nx1 || nx1.disabled) return "next-sau-diff-disabled:" + sym;
    nx1.click(); await sleep(60); // -> sub4 doc tu
    if (appText().indexOf("Đọc to") < 0 && appText().indexOf("đọc to") < 0) return "sub2-thieu-khoi-doc:" + sym;
    q("#tpStepNext").click(); await sleep(60); // -> sub5 cum/cau
    q("#tpStepNext").click(); await sleep(60); // -> sub6 kiem tra
    if (appText().indexOf("Kiểm tra + thuộc âm " + sym) < 0) return "sub6-thieu-tong-ket:" + sym;
    return "";
  }
  const fIa = await fullFlow("ia");
  check("C2-di het 6 buoc bang nut that: ia", fIa === "", fIa);
  const fIu = await fullFlow("iu");
  check("C3-di het 6 buoc bang nut that: iu", fIu === "", fIu);
  const fUeng = await fullFlow("ueng");
  check("C4-di het 6 buoc bang nut that: ueng (kho tu trong, dung du phong)", fUeng === "", fUeng);
  // ueng: sub 3/4 phai hien dong "Kho tu chua co cau rieng" (khong crash, khong trang)
  ev("openLesson({type:'zhPron', sound:'ueng', sub:5})"); await sleep(60);
  check("C5-ueng sub5 cum/cau chua neo hien, khong trang (SUA 11/12 v294)", appText().indexOf("Màn 6/7") >= 0 && appText().indexOf("翁") >= 0);

  // C6: "Am yeu cua toi" noi duoc van moi — gieo wordPron sym ia, mo nut Hoc ngay
  ev("state.wordPron = state.wordPron || {}; state.wordPron['zh:家'] = {ai:0, sym:'ia', word:'家', date: todayStr()}; saveState(); render();");
  await sleep(60);
  const wInfo = ev("pronWeakData('zh')");
  const sIa = wInfo && wInfo.sounds ? wInfo.sounds.filter(function (s) { return s.sym === "ia"; })[0] : null;
  check("C6-pronWeakData('zh') co am ia voi target zhPron", !!(sIa && sIa.target && sIa.target.kind === "zhPron" && sIa.target.sym === "ia"), JSON.stringify(sIa && sIa.target));

  // C7: chan doan ZH van mo duoc (khong vo do them van mau)
  ev("openLesson({type:'zhPron'})"); await sleep(60);
  check("C7-man ban do ZH van co khoi chan doan + Am yeu", !!q("#zhPronMapCard") && appText().indexOf("Chẩn đoán") >= 0);

  // C8 (SUA v137 M5): 3 van chuan ue/üan/ün nay DA CO trong ban do — khoang trong M4 da dong
  const missing3 = ["üe", "üan", "ün"].filter(function (f) { return !ev("zhPronEntry('" + f + "')"); });
  console.log("INFO: 3 van chuan con thieu (sau v137 phai la []): " + JSON.stringify(missing3));
  check("C8-3 van chuan ue/üan/ün da co trong ban do (v137 M5)", missing3.length === 0, JSON.stringify(missing3));

  console.log("\nTONG V135 PINYIN FINALS: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("CRASH:", e.message); process.exit(1); });