// v91 — THONG NHAT GAME + GIAO TIEP BAN DIA THEO TRACK.
// Kiem o moi track (khach):
//  - Tab Tro choi: 5 the, moi game 1 icon rieng (khong phai ca 5 deu rong),
//    luoi .g91-games-grid 5 cot desktop (khong con 1 the le loi xuong
//    hang rieng); mo ta Bong Bong dung nhan tu cua track; o ZH/TP khong
//    con chu "tu tieng Anh" trong hub.
//  - Kho tu game theo track: pool / pickTypingWords / buildRounds lay tu
//    dung kho that cua track (EN CONTENT.vocab, ZH zhSets, TC TC_VOCAB,
//    TP TP_VOCAB); moi tu tra ve deu thuoc kho do, khong lan kho khac;
//    tu go/bam duoc (EN/TC chu cai, ZH pinyin khong dau, TP am tiet Hangul).
//  - Tab Giao tiep ban dia: noi live bang ngon ngu cua track — ZH co
//    "CHI TIENG TRUNG", TP co "CHI TIENG HAN", het "CHI TIENG ANH" o ZH/TP.
//  - The "Tro chuyen voi AI" trong Cua toi ghi dung ngon ngu cua track.
//  - Helper chat: loi chao / cau ro y live / tach doan theo ngon ngu.
//  - sw.js da bump ielts-cache-v168.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  w.__supabaseReady = Promise.resolve(null);
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
    .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  // Ghi chu: CONTENT la const nen eval rieng khong thay — cau noi o day
  // (cung 1 eval) de probe doc duoc kho EN qua __CONTENT91.
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n" + g71 + "\n;window.__CONTENT91 = CONTENT;");
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}
let total = 0, fails = 0;
function check(name, ok, info) { total++; if (!ok) { fails++; console.log("FAIL: " + name + (info !== undefined ? " | " + info : "")); } else console.log("ok: " + name); }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function goTab(w, tr, tab) { w.eval("state.track='" + tr + "'; go('" + tab + "');"); return q(w, "#app"); }
function ev(w, code) { return w.eval(code); }

// Kho that cua tung track, dem trong 1 eval (CONTENT la const).
function khoCheck(w, tr) {
  const code = "(function(){ state.track='" + tr + "';"
    + " var kho={}; var wKho={};"
    + " if ('" + tr + "'==='en') { (__CONTENT91.vocab||[]).forEach(function(s){ (s.cards||[]).forEach(function(c){ if(c.w) { kho[String(c.w).toLowerCase()]=1; wKho[String(c.w).toLowerCase()]=1; } }); }); }"
    + " else if ('" + tr + "'==='zh') { zhSets().forEach(function(d){ (d.set.cards||[]).forEach(function(c){ if(c.pinyin) kho[G71.pinyinPlain(c.pinyin).toLowerCase()]=1; if(c.han) wKho[c.han]=1; }); }); }"
    + " else if ('" + tr + "'==='tc') { (TC_VOCAB||[]).forEach(function(s){ (s.cards||[]).forEach(function(c){ if(c.w) { kho[String(c.w).toLowerCase()]=1; wKho[String(c.w).toLowerCase()]=1; } }); }); }"
    + " else { (TP_VOCAB||[]).forEach(function(s){ (s.cards||[]).forEach(function(c){ if(c.w) { kho[c.w]=1; wKho[c.w]=1; } }); }); }"
    + " var pool=G71.trackPool();"
    + " var key=function(p){ return '" + tr + "'==='tp' ? p.type : String(p.type).toLowerCase(); };"
    + " var bad=pool.filter(function(p){ return !kho[key(p)]; }).slice(0,3).map(function(p){ return p.type; });"
    + " var tw=G71.pickTypingWords(20);"
    + " var twBad=tw.words.filter(function(p){ return !kho[key(p)] || !G71.isTypeable(p); }).slice(0,3).map(function(p){ return p.type; });"
    + " var br=G71.buildRounds(5,3);"
    + " var brBad=br.filter(function(r){ var k='" + tr + "'==='tp' ? r.correct : String(r.correct).toLowerCase(); return !wKho[k]; }).slice(0,3).map(function(r){ return r.correct; });"
    + " var sw=G71.pickSetWords(10);"
    + " var swBad=sw.words.filter(function(p){ return !kho[key(p)]; }).slice(0,3).map(function(p){ return p.type; });"
    + " return JSON.stringify({pool:pool.length, bad:bad, tw:tw.words.length, twBad:twBad, br:br.length, brBad:brBad, sw:sw.words.length, swBad:swBad}); })()";
  return JSON.parse(ev(w, code));
}
function crossCheck(w, tr, otherKho) {
  // Pool cua track nay co it nhat 1 tu KHONG thuoc kho cua track khac
  // (chung to khong phai lay nham kho khac).
  const code = "(function(){ state.track='" + tr + "'; var kho={};"
    + otherKho
    + " var pool=G71.trackPool(); var outside=pool.filter(function(p){ return !kho[String(p.type).toLowerCase()]; });"
    + " return JSON.stringify({n:pool.length, outside:outside.length, sample:outside.slice(0,2).map(function(p){return p.type;})}); })()";
  return JSON.parse(ev(w, code));
}

// ---------- A. sw.js + G71 exports ----------
(function () {
  const w = loadWindow();
  const sw = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  check("sw.js CACHE_VERSION da len ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", sw.includes('CACHE_VERSION = "ielts-cache-v359"'));
  check("G71 co du ham theo track", ["trackKey", "pinyinPlain", "trackSets", "trackPool", "isTypeable", "pickSetWords", "pickTypingWords", "buildRounds"].every(function (f) { return typeof w.G71[f] === "function"; }));
  check("G71.pinyinPlain bo dau thanh (nǐ hǎo -> ni hao)", ev(w, "G71.pinyinPlain('nǐ hǎo')") === "ni hao");
  check("G71.isTypeable: chu cai duoc, pinyin co khoang trang khong duoc, Hangul duoc", ev(w, "G71.isTypeable({type:'apple'})") === true && ev(w, "G71.isTypeable({type:'ni hao'})") === false && ev(w, "G71.isTypeable({type:'학생'})") === true);
  check("nativeLangMeta co du 4 track", ["en", "zh", "tc", "tp"].every(function (tr) { return ev(w, "state.track='" + tr + "'; nativeLangMeta().code") === (tr === "zh" ? "zh" : tr === "tp" ? "ko" : "en"); }));
})();

// ---------- B. Tab Tro choi: 4 the trong luoi + hero G0 Rong Lua, icon rieng, luoi 5 cot (SUA 13/12 v299 E3: the Rong Lua trung o G1 da bo) ----------
(function () {
  const w = loadWindow();
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  check("CSS .g91-games-grid: 5 cot desktop, 3 cot vua, 1 cot hep", html.includes(".g91-games-grid{display:grid;gap:16px;grid-template-columns:repeat(5,minmax(0,1fr))") && html.includes(".g91-games-grid{grid-template-columns:repeat(3,minmax(0,1fr))}") && html.includes(".g91-games-grid{grid-template-columns:1fr}"));
  ["en", "zh", "tc", "tp"].forEach(tr => {
    goTab(w, tr, "games");
    const cards = qa(w, "#app .g91-games-grid section.card");
    check(tr.toUpperCase() + " hub: dung 4 the game trong luoi g91 (v299 E3: Rong Lua chi o hero G0)", cards.length === 4, "got " + cards.length);
    const icons = cards.map(c => (c.children[0] ? c.children[0].textContent.trim() : ""));
    check(tr.toUpperCase() + " hub: 4 icon lon khac nhau (khong phai ca 4 deu rong) (v299 E3)", new Set(icons).size === 4, icons.join(" "));
    check(tr.toUpperCase() + " hub: icon dung tung game, thu tu cum G1 (giai-do) roi G2 (go/bay/bong bong) (v113 G1; SUA 08/11 v116: 🃏 -> ❓; SUA 13/12 v299 E3: Rong Lua chi o hero G0, khong con the trong luoi)", icons.join("") === "❓⌨️🐉🫧", icons.join(" "));
    check(tr.toUpperCase() + " hub: hero G0 van co Rồng Lửa — game chủ lực, 5 vùng × 10 ải (v299 E3)", !!q(w, "#gamesNextCard [data-g71game=\"ronglua\"]") && q(w, "#gamesNextCard").textContent.indexOf("Rồng Lửa — game chủ lực") >= 0 && q(w, "#gamesNextCard").textContent.indexOf("5 vùng × 10 ải") >= 0);
    const hubTxt = qa(w, "#app .g91-games-grid").map(function (g) { return g.textContent; }).join(""); /* v113 G1: hub co 3 luoi (chinh + cum G1/G2) — doc het */
    if (tr === "zh") {
      check("ZH hub: mo ta Bong Bong ghi 'từ tiếng Trung', khong con 'từ tiếng Anh'", hubTxt.includes("từ tiếng Trung") && !hubTxt.includes("từ tiếng Anh"), hubTxt.slice(0, 200));
    } else if (tr === "tp") {
      check("TP hub: mo ta Bong Bong ghi 'từ tiếng Hàn', khong con 'từ tiếng Anh'", hubTxt.includes("từ tiếng Hàn") && !hubTxt.includes("từ tiếng Anh"), hubTxt.slice(0, 200));
    } else {
      check(tr.toUpperCase() + " hub: mo ta Bong Bong ghi 'từ tiếng Anh' (tieng Anh that)", hubTxt.includes("từ tiếng Anh"));
    }
  });
})();

// ---------- C. Kho tu game theo track ----------
(function () {
  const w = loadWindow();
  ["en", "zh", "tc", "tp"].forEach(tr => {
    const r = khoCheck(w, tr);
    check(tr.toUpperCase() + " pool: >1000 tu tu kho that cua track", r.pool > 1000, "pool=" + r.pool);
    check(tr.toUpperCase() + " pool: moi tu deu thuoc kho track (khong lan kho khac)", r.bad.length === 0, "bad=" + JSON.stringify(r.bad));
    check(tr.toUpperCase() + " pickTypingWords(20): du 20 tu, deu thuoc kho + go/bam duoc", r.tw === 20 && r.twBad.length === 0, "tw=" + r.tw + " twBad=" + JSON.stringify(r.twBad));
    check(tr.toUpperCase() + " pickSetWords(10): du 10 tu thuoc kho track", r.sw === 10 && r.swBad.length === 0, "sw=" + r.sw + " swBad=" + JSON.stringify(r.swBad));
    check(tr.toUpperCase() + " buildRounds(5,3): du 5 vong, dap an dung thuoc kho track", r.br === 5 && r.brBad.length === 0, "br=" + r.br + " brBad=" + JSON.stringify(r.brBad));
  });
  // Doi chieu cheo: kho ZH khong phai kho EN, kho TP khong phai kho EN.
  const zhX = crossCheck(w, "zh", "(__CONTENT91.vocab||[]).forEach(function(s){ (s.cards||[]).forEach(function(c){ if(c.w) kho[String(c.w).toLowerCase()]=1; }); });");
  check("ZH pool: co tu ngoai kho EN (khong lay nham kho IELTS)", zhX.outside > 1000, "outside=" + zhX.outside + " sample=" + JSON.stringify(zhX.sample));
  const tpX = crossCheck(w, "tp", "(__CONTENT91.vocab||[]).forEach(function(s){ (s.cards||[]).forEach(function(c){ if(c.w) kho[String(c.w).toLowerCase()]=1; }); });");
  check("TP pool: co tu ngoai kho EN (khong lay nham kho IELTS)", tpX.outside > 1000, "outside=" + tpX.outside + " sample=" + JSON.stringify(tpX.sample));
  const enX = crossCheck(w, "en", "zhSets().forEach(function(d){ (d.set.cards||[]).forEach(function(c){ if(c.pinyin) kho[G71.pinyinPlain(c.pinyin)]=1; }); });");
  check("EN pool: co tu ngoai kho pinyin ZH (khong lay nham kho HSK)", enX.outside > 1000, "outside=" + enX.outside);
})();

// ---------- D. Tab Giao tiep ban dia theo track ----------
(function () {
  const w = loadWindow();
  ["en", "zh", "tc", "tp"].forEach(tr => {
    goTab(w, tr, "native");
    const t = txt(w, "#app");
    if (tr === "zh") {
      check("ZH native: ghi 'CHỈ TIẾNG TRUNG', het 'CHỈ TIẾNG ANH'/'chỉ tiếng Anh'", t.includes("CHỈ TIẾNG TRUNG") && !t.includes("CHỈ TIẾNG ANH") && !t.includes("chỉ tiếng Anh"));
    } else if (tr === "tp") {
      check("TP native: ghi 'CHỈ TIẾNG HÀN', het 'CHỈ TIẾNG ANH'/'chỉ tiếng Anh'", t.includes("CHỈ TIẾNG HÀN") && !t.includes("CHỈ TIẾNG ANH") && !t.includes("chỉ tiếng Anh"));
    } else {
      check(tr.toUpperCase() + " native: ghi 'CHỈ TIẾNG ANH' (tieng Anh that)", t.includes("CHỈ TIẾNG ANH"));
    }
    const g = ev(w, "state.track='" + tr + "'; chatGreeting('voice')");
    if (tr === "zh") check("ZH greeting live: cau chao bang tieng Trung", g.indexOf("你好") === 0, g.slice(0, 40));
    else if (tr === "tp") check("TP greeting live: cau chao bang tieng Han", g.indexOf("안녕") === 0, g.slice(0, 40));
    else check(tr.toUpperCase() + " greeting live: cau chao bang tieng Anh", g.indexOf("Hello") === 0, g.slice(0, 40));
    const gt = ev(w, "state.track='" + tr + "'; chatGreeting('type')");
    const want = tr === "zh" ? "tiếng Trung" : tr === "tp" ? "tiếng Hàn" : "tiếng Anh";
    check(tr.toUpperCase() + " greeting go tay: nhac dung '" + want + "'", gt.includes(want), gt.slice(0, 80));
  });
  // Cau ro y live: luat rieng cho cau tieng Trung/Han (khong dem tu).
  check("Cau ro y live: '你好吗？' ro y", ev(w, "chatLiveSentenceComplete('你好吗？')") === true);
  check("Cau ro y live: '你好' chua ro y (ngan, khong dau cau ket)", ev(w, "chatLiveSentenceComplete('你好')") === false);
  check("Cau ro y live: '我喜欢踢足球' (6 ky tu) ro y", ev(w, "chatLiveSentenceComplete('我喜欢踢足球')") === true);
  check("Cau ro y live: '저는 학생입니다' ro y", ev(w, "chatLiveSentenceComplete('저는 학생입니다')") === true);
  check("Cau ro y live: '안녕' chua ro y", ev(w, "chatLiveSentenceComplete('안녕')") === false);
  check("Cau ro y live: tieng Anh cu van dung ('I like playing football' ro y, 'Hello there' chua ro y)", ev(w, "chatLiveSentenceComplete('I like playing football')") === true && ev(w, "chatLiveSentenceComplete('Hello there')") === false);
  // Tach doan theo ngon ngu de doc giong.
  check("Tach doan: cau tieng Trung -> zh", ev(w, "chatSplitLangSegments('你好。我是学生。').map(function(s){return s.lang;}).join(',')") === "zh,zh");
  check("Tach doan: cau tieng Han -> ko", ev(w, "chatSplitLangSegments('안녕하세요. 저는 학생입니다.').map(function(s){return s.lang;}).join(',')") === "ko,ko");
  check("Tach doan: cau tieng Anh -> en", ev(w, "chatSplitLangSegments('Hello, how are you?').map(function(s){return s.lang;}).join(',')") === "en");
  check("Tach doan: cau tieng Viet -> vi", ev(w, "chatSplitLangSegments('Xin chào, tôi là học viên.').map(function(s){return s.lang;}).join(',')") === "vi");
  // Nhan dang giong + doc giong theo track.
  check("msSrLang: zh->zh-CN, tp->ko-KR, en->en-US, tc->en-US (SUA W1-INT: EN giong My)", ev(w, "msSrLang('zh')") === "zh-CN" && ev(w, "msSrLang('tp')") === "ko-KR" && ev(w, "msSrLang('en')") === "en-US" && ev(w, "msSrLang('tc')") === "en-US");
  check("nativeLangMeta: zh sr/tts zh-CN, tp ko-KR", ev(w, "state.track='zh'; nativeLangMeta().sr") === "zh-CN" && ev(w, "state.track='tp'; nativeLangMeta().tts") === "ko-KR");
})();

// ---------- E. (v304 S4) The "Tro chuyen voi AI" DA BO khoi Cua toi ----------
// AI chi con 1 cua duy nhat la tab Hoi thoai AI; ghi chu ngon ngu theo track
// ("CHỈ TIẾNG TRUNG/HÀN/ANH") nay chi o tab Hoi thoai AI (da pin o muc D).
// Muc E nay pin: Cua toi khong con the AI nao + tab Hoi thoai AI van ghi dung ngon ngu theo track.
(function () {
  const w = loadWindow();
  ["en", "zh", "tc", "tp"].forEach(tr => {
    goTab(w, tr, "mine");
    const det = qa(w, "#app details").filter(d => d.textContent.includes("Trò chuyện với AI"))[0];
    check(tr.toUpperCase() + " Cua toi: khong con the 'Trò chuyện với AI' (v304 S4: AI chi con 1 cua o tab Hoi thoai AI)", !det);
    goTab(w, tr, "native");
    const t = txt(w, "#app");
    const want = tr === "zh" ? "CHỈ TIẾNG TRUNG" : tr === "tp" ? "CHỈ TIẾNG HÀN" : "CHỈ TIẾNG ANH";
    check(tr.toUpperCase() + " Hoi thoai AI: ghi '" + want + "' theo track", t.includes(want), t.slice(0, 160));
    if (tr === "zh" || tr === "tp") check(tr.toUpperCase() + " Hoi thoai AI: khong con 'CHỈ TIẾNG ANH'", !t.includes("CHỈ TIẾNG ANH"));
  });
})();

console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);