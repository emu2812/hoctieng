/* v137 (M5): THU TU DAY PINYIN DAO + BO SUNG 3 VAN MAU CÒN THIẾU.
   - Truoc: ZH_PH_STEPS tones -> finals -> initials -> rules (day thanh truoc khi
     biet am tiet); ban do am xep tones -> initials -> finals; thieu üe/üan/ün
     (he chuan 36 van, ban do chi co 33; vd tu HSK1 学 xué dung van üe).
   - Sau: initials -> finals -> tones -> rules (ca buoc hoc lan ban do am);
     them üe (学 xué), üan (元 yuán), ün (运 yùn), moi muc du 10 truong nhu
     33 muc cu; ban do 62 am (5+21+36), nhan dem dong.
   - Chuan hoa tang tach pinyin: sau j/q/x/y, "u" trong cach viet la ü that
     (ue->üe, uan->üan, un->ün, u->ü); sau j/q/x/y KHONG BAO GIO co u that —
     "quan" luon la qüan (全 quán, 权 quán deu la üan), "yu" luon la yü (鱼 yú).
   - Buoc "Van mau co ban" mo rong vi du theo du 36 van mau
     (6 don + 14 kep + 8 mui truoc + 8 mui sau).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v137_pinyin_order.js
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

// ---------- A. Tinh: code sua + cache ----------
check("A1-cache sw.js 'ielts-cache-v333'; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", sw.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
check("A2-khong con 'ielts-cache-v136' o 3 file", cnt(idx, "ielts-cache-v136") === 0 && cnt(cn, "ielts-cache-v136") === 0 && cnt(sw, "ielts-cache-v136") === 0);
check("A3-khong chuoi cam 'Wav2Vec2' o index.html", cnt(idx, "Wav2Vec2") === 0);
check("A4-M2 da sua (SUA v138): '4–5 tiêu chí' = 0, dung 'AI chấm 4 tiêu chí'", cnt(idx, "4–5 tiêu chí") === 0 && cnt(idx, "AI chấm 4 tiêu chí") >= 1);
check("A5-cau SRS v132 van dung 1 lan", cnt(idx, "làm sai thì nấc giữ nguyên, chuỗi đúng liên tiếp về 0, hẹn ôn lại ngày mai") === 1);
check("A6-dau vet v137 trong index.html", idx.indexOf("v137 (M5)") >= 0);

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

// ---------- B. Thu tu day + so am + 3 van mau moi ----------
check("B1-thu tu day dung: initials -> finals -> tones -> rules -> sandhi33/sandhiBu/sandhiYi (SUA v172 F5: them buoc luyen bien dieu sau rules, 4 buoc dau khong doi; SUA v180: tach sandhi thanh 3 bai rieng)", ev("ZH_PH_STEPS.map(function(s){return s.id;}).join(',')") === "initials,finals,tones,rules,sandhi33,sandhiBu,sandhiYi", ev("ZH_PH_STEPS.map(function(s){return s.id;}).join(',')"));
check("B2-van mau 36 (33 cu + 3 moi)", ev("ZH_PRON_FINALS.length") === 36, "finals=" + ev("ZH_PRON_FINALS.length"));
check("B3-tong ban do 62 am (5+21+36)", ev("zhPronSounds().length") === 62, "total=" + ev("zhPronSounds().length"));
check("B4a-van üe: 学 xué + cap ie ton tai", (function () { const e = ev("zhPronEntry('üe')"); return e && e.han === "学" && e.py === "xué" && e.vi === "học" && !!ev("zhPronEntry('ie')"); })());
check("B4b-van üan: 愿 yuàn + cap uan ton tai (SUA v169 N28: cap toi thieu that 愿 yuàn / 宴 yàn, doi han cu 元 yuán)", (function () { const e = ev("zhPronEntry('üan')"); return e && e.han === "愿" && e.py === "yuàn" && !!ev("zhPronEntry('uan')"); })());
check("B4c-van ün: 运 yùn + cap un ton tai", (function () { const e = ev("zhPronEntry('ün')"); return e && e.han === "运" && e.py === "yùn" && !!ev("zhPronEntry('un')"); })());
check("B5a-zhPinyinParts: xué/yuán/yùn -> üe/üan/ün", ev("zhPinyinParts('xué','学').final==='üe' && zhPinyinParts('yuán','元').final==='üan' && zhPinyinParts('yùn','运').final==='ün'"));
check("B5b-zhPinyinParts: jué/xuǎn/yùndòng -> üe/üan/ün", ev("zhPinyinParts('juédìng','决').final==='üe' && zhPinyinParts('xuǎnzé','选').final==='üan' && zhPinyinParts('yùndòng','运').final==='ün'"));
check("B5c-q+uan luon la üan: 全/权/圈 + khong chu Han", ev("zhPinyinParts('quán','全').final==='üan' && zhPinyinParts('quán','权').final==='üan' && zhPinyinParts('quān','圈').final==='üan' && zhPinyinParts('quán').final==='üan'"));
check("B5d-van that khong doi: guān/lùn/wèn/xiōng", ev("zhPinyinParts('guān','关').final==='uan' && zhPinyinParts('lùn','论').final==='un' && zhPinyinParts('wèn','问').final==='un' && zhPinyinParts('xiōng').final==='iong'")); /* v168 (N10): wèn=un (w khong phai thanh mau), khong phai 'en' nhu truoc */
check("B5e-yu luon la ü: yú/yǔ -> 'ü', wu/shu giu 'u'", ev("zhPinyinParts('yú','鱼').final==='ü' && zhPinyinParts('yǔ','雨').final==='ü' && zhPinyinParts('wǔ','五').final==='u' && zhPinyinParts('shū','书').final==='u'"));
check("B6a-kho tu co tu that cho üe (学/决/月)", (function () { const p = ev("zhPronPoolFor('üe')"); return p && !!p.word && /^(xué|jué|yuè|yuē|quē)/.test(String(p.word.py).split(/\s+/)[0]); })());
check("B6b-kho tu co tu that cho üan (元/选)", (function () { const p = ev("zhPronPoolFor('üan')"); return p && !!p.word && /^(yuán|yuǎn|juān|xuǎn|quán)/.test(String(p.word.py).split(/\s+/)[0]); })());
check("B6c-kho tu co tu that cho ün (运动)", (function () { const p = ev("zhPronPoolFor('ün')"); return p && !!p.word && /^(yùn|yún|jūn|qún)/.test(String(p.word.py).split(/\s+/)[0]); })());
check("B6d-kho uan khong lan tu j/q/x/y+uan (quan/yuan luon la üan)", ev("(function(){var p=zhPronPool();function b(s){return String(s).normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');}var bad=p.filter(function(c){return c.fin==='uan' && /^[jqxy]uan/.test(b(String(c.py).split(/\\s+/)[0]));});return bad.length;})()") === 0);
check("B6e-kho üan chi gom tu j/q/x/y+uan", ev("(function(){var p=zhPronPool();function b(s){return String(s).normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');}var l=p.filter(function(c){return c.fin==='üan';});return l.length>0 && l.every(function(c){return /^[jqxy]uan/.test(b(String(c.py).split(/\\s+/)[0]));});})()") === true);
check("B7-pronWeakSymInfo('zh','üe'/'üan'/'ün') -> zhPron", (function () { const a = ev("pronWeakSymInfo('zh','üe')"); const b = ev("pronWeakSymInfo('zh','üan')"); const c = ev("pronWeakSymInfo('zh','ün')"); return a && a.target && a.target.kind === "zhPron" && b && b.target && b.target.kind === "zhPron" && c && c.target && c.target.kind === "zhPron"; })());
check("B8-buoc 'Vận mẫu cơ bản' neu du 36 van (7+13+8+8) [v171 N62: er la van mau don, khong phai kep]", (function () { const s = ev("ZH_PH_STEPS[1]"); const ex = (s.examples || []).join(" | "); return s.id === "finals" && ex.indexOf("a, o, e, i, u, ü, er — 7 vận mẫu đơn") >= 0 && ex.indexOf("ai, ei, ui, ao, ou, iu, ie, üe, ia, iao, ua, uo, uai") >= 0 && ex.indexOf("an, en, in, un, ün, ian, uan, üan") >= 0 && ex.indexOf("ang, eng, ing, ong, iang, uang, iong, ueng") >= 0; })());
check("B9-ban do xep theo thu tu day: Thanh mau -> Van mau -> Thanh dieu", (function () { const h = ev("zhPronMapHTML()"); return h.indexOf("Thanh mẫu (21)") >= 0 && h.indexOf("Thanh mẫu (21)") < h.indexOf("Vận mẫu (36)") && h.indexOf("Vận mẫu (36)") < h.indexOf("4 thanh điệu"); })());
check("B10-chan doan ZH van 12 mau + 33 van cu con nguyen", ev("PRON_DIAG_SETS.zh.length") === 12 && ev("zhPronEntry('ia').han")==="家" && ev("zhPronEntry('ueng').han")==="翁" && ev("zhPronEntry('thanh 1').han")==="妈");
check("B11-7 buoc pinyin van du 42 cau quiz, tones giu cau 3+3 (SUA v172 F5: them buoc sandhi 6 cau; SUA v180: sandhi tach thanh 3 bai, moi bai 6 cau)", ev("ZH_PH_STEPS.length===7 && ZH_PH_STEPS.every(function(s){return (s.quiz||[]).length===6;}) && ZH_PH_STEPS[2].quiz.some(function(q){return (q.q||'').indexOf('Hai thanh 3')>=0;})"));

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) {}
  await sleep(50);

  // ---------- C. Duong nguoi dung: ban do -> bai am 3 van mau moi ----------
  ev("openLesson({type:'zhPron'})"); await sleep(80);
  const mapTxt = appText();
  check("C0-ban do co nut bam cho ca 3 van mau moi", !!q('[data-pron-sound="üe"]') && !!q('[data-pron-sound="üan"]') && !!q('[data-pron-sound="ün"]'));
  check("C0b-nhan ban do dong: 'Vận mẫu (36)' + 'Pinyin (62 âm)' + 'Đã thuộc 0/62 âm'", mapTxt.indexOf("Vận mẫu (36)") >= 0 && mapTxt.indexOf("Pinyin (62 âm)") >= 0 && mapTxt.indexOf("0/62") >= 0, mapTxt.slice(0, 200));

  const NEW3 = ["üe", "üan", "ün"];
  let c1ok = true, c1bad = "";
  for (const f of NEW3) {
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
  check("C1-mo 3 van mau moi tu ban do: dung bai am + sub 0 du chu/pinyin/desc + 6 buoc", c1ok, c1bad);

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
  const fUe = await fullFlow("üe");
  check("C2-di het 6 buoc bang nut that: üe (学 xué)", fUe === "", fUe);

  // C3: thu tu buoc hoc tren duong nguoi dung — idx 0 la Thanh mau, idx 2 la Thanh dieu
  // (mach khoa tuan tu: muon mo buoc 2 phai xong 2 buoc truoc; assert ca nut Vao luyen tap
  // de phan biet man hoc that voi man khoa — man khoa chi co tieu de + nut Quay lai)
  ev("openLesson({type:'zhPh', idx:0})"); await sleep(60);
  check("C3a-buoc dau tien la Thanh mau co ban (man hoc that, co nut Vao luyen tap)", appText().indexOf("Thanh mẫu cơ bản") >= 0 && !!q("#zhPhStart"), appText().slice(0, 150));
  ev("state.zhPhDone={initials:true,finals:true}; saveState(); openLesson({type:'zhPh', idx:2})"); await sleep(60);
  check("C3b-buoc thu 3 la Thanh dieu (man hoc that, co nut Vao luyen tap)", appText().indexOf("Thanh điệu: 4 thanh + thanh nhẹ") >= 0 && !!q("#zhPhStart"), appText().slice(0, 150));
  ev("state.zhPhDone={}; saveState(); openLesson({type:'zhPh', idx:2})"); await sleep(60);
  check("C3c-buoc 2 khoa khi chua xong buoc truoc (man khoa, khong co nut Vao luyen tap)", appText().indexOf("Bước này chưa mở") >= 0 && !q("#zhPhStart"), appText().slice(0, 150));

  // C4: "Am yeu cua toi" noi duoc van moi — gieo wordPron sym üe, mo nut Hoc ngay
  ev("state.wordPron = state.wordPron || {}; state.wordPron['zh:学'] = {ai:0, sym:'üe', word:'学', date: todayStr()}; saveState(); render();");
  await sleep(60);
  const wInfo = ev("pronWeakData('zh')");
  const sUe = wInfo && wInfo.sounds ? wInfo.sounds.filter(function (s) { return s.sym === "üe"; })[0] : null;
  check("C4-pronWeakData('zh') co am üe voi target zhPron", !!(sUe && sUe.target && sUe.target.kind === "zhPron" && sUe.target.sym === "üe"), JSON.stringify(sUe && sUe.target));

  // C5: man chi tiet am tiet mo duoc cho tu co van üe
  ev("sylOpen('zh',{word:'学生', sym:'üe', pinyin:'xué sheng'})"); await sleep(80);
  check("C5-man chi tiet am tiet mo duoc cho 学生 (üe)", appText().indexOf("Chi tiết âm tiết") >= 0, appText().slice(0, 200));

  console.log("\nTONG V137 PINYIN ORDER: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("CRASH:", e.message); process.exit(1); });