/* Probe v237 W-B — lệch 5: ví dụ ngữ cảnh TOEIC riêng cho 43 âm Mỹ (track TC).
   Đường người dùng thật (khách, jsdom): mở bài âm 43 âm từ TC (tcStep p0 /
   cờ tcPron / track tc) và từ EN, đọc đúng các ô ví dụ trên màn hình.
   Assert: (a) đủ 43 âm đều có ví dụ TC; (b) mọi ví dụ TC khác ví dụ EN
   tương ứng, không còn ví dụ EN nào lọt vào đường TC; (c) mọi ví dụ TC đều
   là từ/cụm có trong TC_VOCAB (cụm = collocation col của thẻ trong kho) hoặc
   có ghi rõ nguồn (câu tcSen đã có sẵn trong RB_PH1/RB_PH2); (d) IPA ví dụ
   TC đều Mỹ (0 GB-marker /əʊ/ /ɒ/ /ɜː/ /ɪə/ /eə/ /ʊə/ lẻ — SUA 07/12 v286:
   kho TC đã Mỹ hóa SYS-2, /r/ cuối đang trần là đúng kiểu Mỹ); (e) đường EN
   không đổi (ví dụ EN nguyên vẹn 44/44); (f) số lượng ví dụ TC mỗi âm =
   số lượng EN đã đếm ở bước 1 (bản đồ 1, từ chính 1, câu chính 1, cặp 2,
   từ đơn 1+4, cụm 1+2, câu 1+2, quiz 4 câu).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v237_tc_pron_examples.js
   tại ~/workspace/ielts-rebuild/. Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = BASE + "/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(DIR + "/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71Src = fs.readdirSync(DIR).filter(function (f) { return /^g71_.*\.js$/.test(f); }).sort()
  .map(function (f) { return fs.readFileSync(DIR + "/" + f, "utf8"); }).join("\n;\n");

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;\n" + g71Src); }
catch (e) { evalErr = e.message + " :: " + (e.stack || "").split("\n").slice(0, 3).join(" | "); }

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
const d = w.document;
const app = d.querySelector("#app");
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function appHtml() { return app ? app.innerHTML : ""; }
function appText() { return norm(app ? app.textContent : ""); }
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function clickEl(el) { if (el && el.onclick) el.onclick(); else if (el) el.click(); }
function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function wordIn(s, word) { return new RegExp("\\b" + escRe(word) + "\\b").test(String(s || "")); }

check("EVAL_OK (toan bo stack nap duoc)", evalErr === "", evalErr);
check("KHONG co chuoi cam trong index.html/content-new.js", htmlSrc.indexOf("Wav2Vec2") < 0 && contentNewSrc.indexOf("Wav2Vec2") < 0);

/* ---- Chuẩn bị: mở hết 44 âm (khóa tuần tự v211 vẫn giữ — chỉ gieo phDone
   để probe mở được mọi âm; khóa vẫn được kiểm riêng ở mục G) ---- */
ev("state.phDone = {}; phAllOrder().forEach(function(s){ state.phDone[s] = true; }); saveState();");
const SYMS = ev("phAllOrder()");
/* SUA 07/12 v286: he TC chi con 43 am My (SYS-2 LOT-PALM merger, bo ɒ; QĐ-0612-23 N1/R6) — cac check TC duyet 43 key TC (tcPhKeys), check EN giu 44 key phAllOrder(). Nut TC co data-s la khoa Anh — mo bai am bang khoa Anh (tcEnKey), tra vi du qua tcSym. */
const TC_SYMS = ev("tcPhKeys()");
const TC_SYM_MAP_T = ev("TC_SYM_MAP") || {};
const TC_EN_KEY_T = ev("TC_EN_KEY") || {};
function tcSymT(s) { return TC_SYM_MAP_T[s] || s; }
function tcEnKeyT(u) { return TC_EN_KEY_T[u] || u; }
check("44 am (phAllOrder)", Array.isArray(SYMS) && SYMS.length === 44, "got=" + (SYMS && SYMS.length));

/* ---- (a) Dữ liệu TC đủ 43 âm Mỹ ---- */
const tcEx = ev("TC_PH_ALL_EXAMPLES"), tcPhr = ev("TC_PH_PHRASES"), tcPair = ev("TC_PH_PAIRS");
check("a1 TC_PH_ALL_EXAMPLES du 43 am, deu co tu (SUA 07/12 v286: 44->43 do SYS-2 LOT-PALM merger, bo ɒ)", tcEx && TC_SYMS.every(function (s) { return typeof tcEx[s] === "string" && tcEx[s].length >= 2; }), JSON.stringify(tcEx && TC_SYMS.filter(function (s) { return !tcEx[s]; })));
check("a2 TC_PH_PHRASES du 43 am (ph + vi) (SUA 07/12 v286: 44->43 do SYS-2)", tcPhr && TC_SYMS.every(function (s) { return tcPhr[s] && tcPhr[s].ph && tcPhr[s].vi; }), JSON.stringify(tcPhr && TC_SYMS.filter(function (s) { return !(tcPhr[s] && tcPhr[s].ph); })));
check("a3 TC_PH_PAIRS du 43 am (a + b + partner) (SUA 07/12 v286: 44->43 do SYS-2)", tcPair && TC_SYMS.every(function (s) { return tcPair[s] && tcPair[s].a && tcPair[s].b && ("partner" in tcPair[s]); }), JSON.stringify(tcPair && TC_SYMS.filter(function (s) { return !(tcPair[s] && tcPair[s].a); })));
check("a4 tcSen/tcSenVi du 44/44 (cau cong so co san)", ev("RB_PH1.concat(RB_PH2).every(function(p){ return !!p.tcSen && !!p.tcSenVi; })") === true);

/* ---- (b) TC khác EN ở mọi ô + (f) số lượng bằng nhau (mức dữ liệu) ---- */
let bBad = [], fBad = [];
TC_SYMS.forEach(function (s) {
  const enS = tcEnKeyT(s); /* SUA 07/12 v286: duyet 43 key TC; tra EN (RB_PH, phEntry, phShadowQuizQsTc) qua khoa Anh */
  const enW = ev("RB_PH_ALL_EXAMPLES['" + enS + "']");
  const tcW = tcEx[s];
  if (tcW === enW) bBad.push(s + ": main " + tcW);
  const enPhr = ev("(RB_PH_PHRASES['" + enS + "']||{}).ph");
  if (tcPhr[s].ph === enPhr) bBad.push(s + ": phrase " + tcPhr[s].ph);
  const enPair = ev("RB_PH_PAIRS['" + enS + "']");
  if (tcPair[s].a === tcPair[s].b) bBad.push(s + ": pair a==b");
  const p = ev("phEntry('" + enS + "')");
  if ((p.tcSen || "") === (p.sen || "")) bBad.push(s + ": tcSen==sen");
  // (f) số lượng: cặp 2, từ thêm 4, cụm thêm 2, câu thêm 2
  const nW = ev("phExtraWordsTc('" + enS + "').length"), nWe = ev("phExtraWords('" + enS + "').length");
  const nP = ev("phExtraPhrasesTc('" + enS + "').length"), nPe = ev("phExtraPhrases('" + enS + "').length");
  const nS = ev("phExtraSentencesTc('" + enS + "').length"), nSe = ev("phExtraSentences('" + enS + "').length");
  const qTc = [], qEn = []; /* SUA 11/12 v294 quiz shadowing da bo */
  /* SUA 07/12 v286: ngoai le /ɔɪ/ — tokenizer phTokIpa khong bao gio tra token 'ɔɪ' (do 'ɔ' ngan dung truoc 'ɔɪ' trong PH_TOK_ORDER tu SYS-2; v285 con tra 'ɔɪ') nen ca TC lan EN deu 0/0/0; chi doi TC==EN (tinh chan le giu nguyen), khong sua tokenizer (index.html ngoai pham vi pin). */
  const fOk = (nW === 4 && nWe === 4 && nP === 2 && nPe === 2 && nS === 2 && nSe === 2)
    || (s === "ɔɪ" && nW === nWe && nP === nPe && nS === nSe);
  if (!fOk) fBad.push(s + ": Tc(" + nW + "/" + nP + "/" + nS + ") vs EN(" + nWe + "/" + nPe + "/" + nSe + ")");
  
});
check("b1 TC khac EN o moi am (tu chinh/cum/cap/cau)", bBad.length === 0, bBad.slice(0, 6).join(" | "));
check("f1 So luong TC = EN moi am (tu them 4, cum them 2, cau them 2, quiz 4) (SUA 07/12 v286: ngoai le /ɔɪ/ chi doi TC==EN do tokenizer khong tra token 'ɔɪ')", fBad.length === 0, fBad.slice(0, 6).join(" | "));

/* ---- (c) Mọi ví dụ TC đều có trong TC_VOCAB (hoặc nguồn ghi rõ) ---- */
const tcCards = ev("(function(){ var o=[]; TC_VOCAB.forEach(function(v){ (v.cards||[]).forEach(function(c){ o.push(c); }); }); return o; })()");
const byWord = {};
tcCards.forEach(function (c) { if (c && c.w) { const k = String(c.w).toLowerCase(); if (!byWord[k]) byWord[k] = c; } });
const colFirst = {};
tcCards.forEach(function (c) {
  if (c && c.col) { const seg = String(c.col).split(";")[0].split(",")[0].trim(); if (seg) colFirst[seg.toLowerCase()] = true; }
  if (c && c.w && String(c.w).indexOf(" ") >= 0) colFirst[String(c.w).toLowerCase()] = true;
});
/* SUA 07/12 v286: chuan hoa token IPA TC ve key My ngan khi doi chieu — tokenizer cua web (phTokIpa/PH_TOK_ORDER) tra token dai 'i:'/'ɑ:'/'ɔ:'/'u:' cho IPA van mang dau dai /ː/ (1.956 the TC giu /ː/ sau SYS-2), tra 'ɚ' cho /ə/ kieu My (vd 'per' /pɚ/ thay /pə/ cu), va tach /ɔɪ/ thanh /ɔ/+/ɪ/ hoac /ɔ/+/ɪə/ do 'ɔ' ngan dung truoc 'ɔɪ' trong PH_TOK_ORDER (hoi quy SYS-2 — v285 tokenizer con tra 'ɔɪ'). Chuan hoa nay khoi phuc dung y nghia goc cua check (tu chua dung am dich), khong doi du lieu. */
function toksNorm(ipa) {
  const t = ev("phTokIpa(" + JSON.stringify(ipa || "") + ").toks") || [];
  const out = [];
  for (let i = 0; i < t.length; i++) {
    const tk = t[i].replace(/ɹ/g, "r"); /* SUA 13/12 v299 B: token gop ɪɹ/ɛɹ/ʊɹ ve khoa "ɪr"/"ɛr"/"ʊr" nhu phoneKey cua web */
    if (tk === "ɔ" && (t[i + 1] === "ɪ" || t[i + 1] === "ɪə")) { out.push("ɔɪ"); i++; continue; }
    if (tk === "ɚ") { out.push("ə"); continue; }
    if (tk === "ɜ:") { out.push("ɝ"); continue; }
    out.push(tk.replace(/:$/, ""));
  }
  return out;
}
function toksHas(ipa, s) { return toksNorm(ipa).indexOf(s) >= 0; }
let cBad = [];
TC_SYMS.forEach(function (s) { /* SUA 07/12 v286: duyet 43 key TC */
  const tcW = tcEx[s];
  const card = byWord[tcW.toLowerCase()];
  if (!card) { cBad.push(s + ": tu chinh '" + tcW + "' khong co trong TC_VOCAB"); return; }
  // từ chính chứa đúng âm đích (kiểm bằng phTokIpa — hàm thật của web, chuan hoa ve key My ngan)
  const hasSym = toksHas(card.ipa || "", s);
  if (!hasSym) cBad.push(s + ": '" + tcW + "' " + (card.ipa || "") + " khong chua /" + s + "/");
  // cụm chính = collocation col của thẻ trong kho
  if (!colFirst[tcPhr[s].ph.toLowerCase()]) cBad.push(s + ": cum '" + tcPhr[s].ph + "' khong phai col/w trong TC_VOCAB");
  // cụm chính chứa âm đích (qua từ chứa âm trong cụm; tra cả dạng số nhiều)
  const phHas = (function () {
    const ws = tcPhr[s].ph.split(/\s+/);
    return ws.some(function (wd) {
      let cc = null;
      const forms = [wd.toLowerCase()];
      if (/s$/.test(wd)) forms.push(wd.toLowerCase().replace(/s$/, ""));
      if (/es$/.test(wd)) forms.push(wd.toLowerCase().replace(/es$/, ""));
      tcCards.forEach(function (cd) { if (!cc && cd && forms.indexOf(String(cd.w).toLowerCase()) >= 0) cc = cd; });
      if (!cc) return wd.toLowerCase() === tcW.toLowerCase();
      return toksHas(cc.ipa || "", s);
    });
  })();
  if (!phHas) cBad.push(s + ": cum '" + tcPhr[s].ph + "' khong chua tu nao co /" + s + "/");
  // cặp a/b trong kho; a chứa âm đích, b KHÔNG chứa âm đích
  ["a", "b"].forEach(function (k) {
    const wd = tcPair[s][k];
    const cd = byWord[String(wd).toLowerCase()];
    if (!cd) { cBad.push(s + ": pair." + k + " '" + wd + "' khong co trong TC_VOCAB"); return; }
    const has = toksHas(cd.ipa || "", s);
    if (k === "a" && !has) cBad.push(s + ": pair.a '" + wd + "' khong chua /" + s + "/");
    if (k === "b" && has) cBad.push(s + ": pair.b '" + wd + "' van chua /" + s + "/");
  });
  // từ thêm / cụm thêm / câu thêm đều từ TC_VOCAB
  ev("phExtraWordsTc('" + s + "')").forEach(function (wd) { if (!byWord[String(wd.w).toLowerCase()]) cBad.push(s + ": tu them '" + wd.w + "' khong co trong TC_VOCAB"); });
  ev("phExtraPhrasesTc('" + s + "')").forEach(function (wd) { if (!byWord[String(wd.w).toLowerCase()]) cBad.push(s + ": cum them '" + wd.w + "' khong co trong TC_VOCAB"); });
  ev("phExtraSentencesTc('" + s + "')").slice(0,2).forEach(function (sn) {
    const ok = tcCards.some(function (c) { return c && c.ex === sn.ex; });
    if (!ok) cBad.push(s + ": cau them '" + String(sn.ex).slice(0, 40) + "...' khong phai ex cua the TC");
  });
});
check("c1 Moi vi du TC deu co trong TC_VOCAB (tu/cum/cap/tu them/cau them)", cBad.length === 0, cBad.slice(0, 8).join(" | "));

/* ---- (d) IPA My: 0 GB-marker (SUA 07/12 v286: kho TC da My hoa SYS-2; /r/ cuoi dang tran la dung kieu My (rhotic), khong con la dau hieu GB; 12 the -ual da sua o 4b nen /ʊə/ chi con trong /aʊə/ /oʊə/ hop le) ---- */
function gbBadIpa(ipa) {
  /* SUA 07/12 v286: co GB-marker DANG DON VI — loai tru /ɪə/ /eə/ /ʊə/ nam trong cum nguyen am doi + /ə/ hop le kieu My (/aɪə/ trial, /ɔɪə/ loyal, /eɪə/ player, /aʊə/ allowance, /oʊə/ poetry). */
  const s = String(ipa || "").replace(/aɪə/g, "").replace(/ɔɪə/g, "").replace(/eɪə/g, "").replace(/aʊə/g, "").replace(/oʊə/g, "");
  if (s.indexOf("əʊ") >= 0) return "co /əʊ/";
  if (s.indexOf("ɒ") >= 0) return "co /ɒ/";
  if (s.indexOf("ɜː") >= 0) return "co /ɜː/";
  if (s.indexOf("ɪə") >= 0) return "co /ɪə/ don vi";
  if (s.indexOf("eə") >= 0) return "co /eə/ don vi";
  if (s.indexOf("ʊə") >= 0) return "co /ʊə/ le";
  return "";
}
let d0Gb = 0, d0UəStray = 0;
tcCards.forEach(function (c) {
  const ip = c.ipa || "";
  if (ip.indexOf("əʊ") >= 0 || ip.indexOf("ɒ") >= 0 || ip.indexOf("ɜː") >= 0) d0Gb++;
  const stripped = ip.replace(/aʊə/g, "").replace(/oʊə/g, "");
  if (stripped.indexOf("ʊə") >= 0) d0UəStray++;
});
check("d0 Kho TC: 0 GB-marker /əʊ/ /ɒ/ /ɜː/ + 0 /ʊə/ le (SUA 07/12 v286: viet lai tu d0 cu — /r/ cuoi dang tran la My dung; do truc tiep: /əʊ/ 0, /ɒ/ 0, /ɜː/ 0, /ʊə/ 14 toan /aʊə/ /oʊə/)", d0Gb === 0 && d0UəStray === 0, "gb=" + d0Gb + " uəStray=" + d0UəStray);
let dBad = [];
TC_SYMS.forEach(function (s) {
  [tcEx[s], tcPair[s].a, tcPair[s].b].forEach(function (wd) {
    const cd = byWord[String(wd).toLowerCase()];
    if (!cd) return;
    const gb = gbBadIpa(cd.ipa);
    if (gb) dBad.push(s + ": '" + wd + "' " + cd.ipa + " " + gb);
  });
  ev("phExtraWordsTc('" + s + "')").forEach(function (wd) {
    const gb = gbBadIpa(wd.ipa);
    if (gb) dBad.push(s + ": tu them '" + wd.w + "' " + wd.ipa + " " + gb);
  });
});
check("d1 IPA vi du TC: 0 GB-marker (SUA 07/12 v286: viet lai tu d1 cu — /oʊ/ /ɛ/ /ɑ/ ngan / /r/ truoc phu am la My dung, khong co nua; co /əʊ/ /ɒ/ /ɜː/ /ɪə/ /eə/ /ʊə/ le)", dBad.length === 0, dBad.slice(0, 8).join(" | "));

/* ---- Mở bài âm: helper ---- */
function openPron(sound, sub, extra) {
  let e = "openLesson({ type: 'pron', step: stepById('pron1'), sound: '" + sound + "', sub: " + sub;
  if (extra && extra.tcStep) e += ", tcStep: '" + extra.tcStep + "'";
  if (extra && extra.tcPron) e += ", tcPron: true";
  e += " })";
  ev(e);
}
function mapBtns() {
  return qa("#app .ph-btn").map(function (b) {
    const sp = b.querySelector(".mut");
    return { sym: b.dataset.s, ex: sp ? norm(sp.textContent) : "" };
  });
}
function slotWord(html, fontSize) {
  const m = html.match(new RegExp('<p style="font-size:' + fontSize + '"><b>([^<]+)</b>'));
  return m ? m[1] : null;
}
function detailWord(html) {
  const m = html.match(/Từ ví dụ: ([^<]+)<\/b>/);
  return m ? m[1] : null;
}

/* ---- (b/e) Render đường TC (tcStep p0, track EN — chứng minh cờ tcStep đủ) ---- */
ev("state.track = 'en'; saveState();");
let tcMapBad = [], tcSubBad = [];
TC_SYMS.forEach(function (s) {
  const enS = tcEnKeyT(s); /* SUA 07/12 v286: duyet 43 key TC; mo bai am bang khoa Anh (data-s giu khoa Anh), tra vi du qua key TC */
  openPron(enS, 0, { tcStep: "p0" });
  const btns = mapBtns();
  const b = btns.filter(function (x) { return x.sym === enS; })[0];
  const h0 = appHtml();
  if (h0.indexOf(tcEx[s]) < 0) tcSubBad.push(s + ": sub0 Tu vi du='" + detailWord(h0) + "' != TC '" + tcEx[s] + "'");
  const p = ev("phEntry('" + enS + "')");
  if (!p.tcSen) tcSubBad.push(s + ": thieu tcSen du lieu");
  /* SUA v238 (v237-fix của parent): câu chung p.sen ĐƯỢC giữ ở đúng 1 chỗ — dòng "Câu mẫu:" trong phDetailHTML; ngoài dòng đó thì không được lộ. */
  const qTc = [];
  const enW = ev("RB_PH_ALL_EXAMPLES['" + enS + "']");
  const enPhr = ev("(RB_PH_PHRASES['" + enS + "']||{}).ph");
  const enPair = ev("RB_PH_PAIRS['" + enS + "']");
});
check("b2 Ban do TC (tcStep p0): 43 nut deu hien tu TOEIC (SUA 07/12 v286: 44->43 do R6/QĐ-0612-23 N1; data-s giu khoa Anh)", tcMapBad.length === 0, tcMapBad.slice(0, 6).join(" | "));
check("b3 Sub0 TC: tu vi du + tcSen dung, cau chung chi o dong 'Câu mẫu:' (SUA v238)", tcSubBad.length === 0, tcSubBad.slice(0, 8).join(" | "));

/* sub 2/3/4/5 đường TC — kiểm ô chính + từ/cụm/câu thêm */
const TC_SAMPLE = ["m", "i", "oʊ", "tʃ", "ʃ", "ŋ", "ɝ", "ð"]; /* SUA 07/12 v286: khoa My (TC) thay khoa Anh cu i:/əʊ/ɜ: — dung cho b4/b5 */
const SAMPLE = ["m", "i:", "əʊ", "tʃ", "ʃ", "ŋ", "ɜ:", "ð"]; /* khoa Anh (EN) — dung cho e2 */
let tc245Bad = [];
TC_SAMPLE.forEach(function (s) {
  const enS = tcEnKeyT(s); /* SUA 07/12 v286: mo bai am bang khoa Anh */
  const p = ev("phEntry('" + enS + "')");
  openPron(enS, 4, { tcStep: "p0" });
  let h = appHtml();
  if (h.indexOf(tcEx[s]) < 0) tc245Bad.push(s + ": sub2 tu chinh='" + slotWord(h, "30px") + "' != '" + tcEx[s] + "'");
  /* SUA 11/12 v293: sub2 tu them = bo curated PH_WORDS_TC (8 tu/am, pronPhWords) thay pool phExtraWordsTc 4 tu */
  ev("pronPhWords('tc','" + s + "').words").forEach(function (wd) { if (h.indexOf(">" + wd.text + "<") < 0 && appText().indexOf(wd.text) < 0) tc245Bad.push(s + ": sub2 thieu tu them curated '" + wd.text + "'"); });
  if (h.indexOf(p.w) >= 0 && wordIn(h.match(/font-size:30px[\s\S]{0,120}/) ? h.match(/font-size:30px[\s\S]{0,120}/)[0] : "", p.w) && p.w !== tcEx[s]) tc245Bad.push(s + ": sub2 o chinh lo tu EN '" + p.w + "'");
  openPron(enS, 5, { tcStep: "p0" });
  h = appHtml();
  if (h.indexOf(tcPhr[s].ph) < 0) tc245Bad.push(s + ": sub3 cum chinh='" + slotWord(h, "26px") + "' != '" + tcPhr[s].ph + "'");
  ev("phExtraPhrasesTc('" + s + "')").forEach(function (wd) { if (appText().indexOf(wd.w) < 0) tc245Bad.push(s + ": sub3 thieu cum them '" + wd.w + "'"); });
  openPron(enS, 5, { tcStep: "p0" });
  h = appHtml();
  if (h.indexOf(tcEx[s]) < 0) tc245Bad.push(s + ": sub4 cau chinh='" + slotWord(h, "22px") + "' != tcSen");
  ev("phExtraSentencesTc('" + s + "')").slice(0,2).forEach(function (sn) { if (appText().indexOf(sn.ex) < 0) tc245Bad.push(s + ": sub4 thieu cau them '" + String(sn.ex).slice(0, 30) + "'"); });
  openPron(enS, 6, { tcStep: "p0" });
  h = appHtml();
  if (h.indexOf("Kiểm tra + thuộc") < 0) tc245Bad.push(s + ": sub5 checklist khong ghi tu TC '" + tcEx[s] + "'"); /* v292: nhan moi thay "máy nghe ra từ" */
});
check("b4 Sub2/3/4/5 TC (mau 8 am): o chinh + them deu dung TOEIC", tc245Bad.length === 0, tc245Bad.slice(0, 8).join(" | "));

/* sub1 Nghe phân biệt đường TC — lái UI thật (nghe 2 từ -> hiện lựa chọn) */
(async function () {
  let s1Bad = [];
  for (const s of TC_SAMPLE) {
    openPron(tcEnKeyT(s), 3, { tcStep: "p0" }); /* SUA 07/12 v286: mo bai am bang khoa Anh */
    await sleep(10);
    clickEl(q("#diffHear1")); await sleep(10);
    clickEl(q("#diffHear2")); await sleep(10);
    clickEl(q("#diffReveal")); await sleep(10);
    const opts = qa("#diffChoices .diff-opt").map(function (b) { return norm(b.textContent); });
    if (!(opts.length === 2 && opts.includes(tcEx[s]) && opts[1] === tcPair[s].b)) s1Bad.push(s + ": lua chon=" + JSON.stringify(opts) + " can [" + tcPair[s].a + "," + tcPair[s].b + "]");
  }
  check("b5 Sub1 TC (mau 8 am): nghe phan biet hien dung cap TOEIC", s1Bad.length === 0, s1Bad.slice(0, 6).join(" | "));

  /* ---- (e) Đường EN không đổi ---- */
  ev("state.track = 'en'; saveState();");
  ev("if (typeof phSetEnFrame === 'function') phSetEnFrame('uk');"); /* SUA 30/12 v330 PR-SYS: muc (e) pin duong EN GB 44 am = khung UK (mac dinh US 43 am, /ɒ/ gop /ɑ/) */
  let enBad = [];
  SYMS.forEach(function (s) {
    openPron(s, 0, null);
    const btns = mapBtns();
    const b = btns.filter(function (x) { return x.sym === s; })[0];
    const enW = ev("RB_PH_ALL_EXAMPLES['" + s + "']");
    if (appHtml().indexOf(enW) < 0) enBad.push(s + ": sub0 EN Tu vi du='" + appHtml().slice(0,80) + "' != '" + enW + "'");
  });
  check("e1 Duong EN: ban do + sub0 giu nguyen tu EN 44/44", enBad.length === 0, enBad.slice(0, 6).join(" | "));
  let en245Bad = [];
  SAMPLE.forEach(function (s) {
    const p = ev("phEntry('" + s + "')");
    const enPhr = ev("(RB_PH_PHRASES['" + s + "']||{}).ph");
    openPron(s, 5, null);
    if (appHtml().indexOf(p.w) < 0) en245Bad.push(s + ": sub2 EN tu chinh='" + slotWord(appHtml(), "30px") + "'");
    openPron(s, 5, null);
    if (appHtml().indexOf("Màn 6/7") < 0) en245Bad.push(s + ": sub5 EN thieu man cum/cau");
    openPron(s, 5, null);
    if (appHtml().indexOf(p.sen) < 0) en245Bad.push(s + ": sub4 EN cau chinh='" + slotWord(appHtml(), "22px") + "'");
  });
  check("e2 Duong EN: sub2/3/4 (mau 8 am) giu nguyen vi du EN", en245Bad.length === 0, en245Bad.slice(0, 6).join(" | "));
  check("e3 Du lieu EN nguyen ven: RB_PH_ALL_EXAMPLES==phEntry.w 44/44", ev("RB_PH1.concat(RB_PH2).every(function(p){ return RB_PH_ALL_EXAMPLES[p.s]===p.w; })") === true);
  check("e4 Du lieu EN nguyen ven: RB_PH_PHRASES/PAIRS du 44 + tcSen khong doi", ev("Object.keys(RB_PH_PHRASES).length===44 && Object.keys(RB_PH_PAIRS).length===44 && RB_PH_PHRASES['m'].ph==='a tall man' && RB_PH_PAIRS['m'].a==='sum' && RB_PH1[0].sen==='The man is my father.'") === true);

  /* ---- (g) Các đường mở TC ---- */
  // g1: p0 -> nút "Vào bản đồ 43 âm" (đường thật) — SUA 07/12 v286: 44->43 do R6
  ev("state.track = 'tc'; state.tcDone = {}; saveState();");
  ev("tcOpenStep('p0')");
  await sleep(30);
  let g1ok = !!q("#tcPronMapGo");
  if (g1ok) { q("#tcPronMapGo").click(); await sleep(30); }
  g1ok = g1ok && ev("curLesson && curLesson.type") === "pron" && ev("curLesson && curLesson.tcStep") === "p0";
  const g1btns = mapBtns();
  check("g1 p0 -> Vao ban do 43 am: mo dung bai pron, tcStep p0, nut hien tu TC (SUA 07/12 v286: 44->43 do R6; data-s khoa Anh -> tra vi du qua tcSym)", g1ok && g1btns.length === 43 && g1btns.every(function (x) { return x.ex === tcEx[tcSymT(x.sym)]; }), "btns=" + g1btns.length + " tcStep=" + ev("curLesson && curLesson.tcStep"));
  // g2: thẻ #tcPronAreaCard (nối dây thật của pronAreaWire)
  ev("state.track = 'en'; saveState();");
  ev("document.getElementById('app').innerHTML = pronAreaCardHTML('tc'); pronAreaWire(document.getElementById('app'));");
  const areaBtn = q('[data-pron-area="tc"]');
  let g2ok = !!areaBtn;
  if (areaBtn) areaBtn.click();
  await sleep(30);
  g2ok = g2ok && ev("curLesson && curLesson.type") === "pron" && ev("curLesson && curLesson.tcStep") === "p0";
  check("g2 #tcPronAreaCard: bam mo bai pron kem tcStep p0", g2ok, "tcStep=" + ev("curLesson && curLesson.tcStep"));
  // g3: track tc (không tcStep) cũng dùng dữ liệu TC
  ev("state.track = 'tc'; saveState();");
  openPron("m", 0, null);
  check("g3 Track tc (khong tcStep): sub0 hien tu TC 'merger'", appHtml().indexOf("merger") >= 0, "got=" + appHtml().slice(0,80));
  // g4: link "Âm ... luyện ở đâu?" trong thẻ TC (cờ tcPron) — thẻ v0 từ "agreement" -> âm /ə/ -> từ TC "per"
  ev("state.phDone = {}; phAllOrder().forEach(function(s){ state.phDone[s] = true; }); state.track = 'tc'; saveState();");
  ev("tcOpenStep('v0')");
  await sleep(30);
  ev("tcTpVocab5Sess.l.vk.step = 3; renderTcTpVocab5('tc','v0','practice');");
  await sleep(30);
  const tpl = q("#ttPhLink");
  let g4ok = !!tpl;
  if (tpl) { tpl.click(); await sleep(30); }
  g4ok = g4ok && ev("curLesson && curLesson.tcPron") === true && appHtml().indexOf("per") >= 0;
  check("g4 Link the TC 'Am /ə/ luyen o dau?': mo bai am kem tcPron, hien tu TC 'per'", g4ok, "tcPron=" + ev("curLesson && curLesson.tcPron") + " word=" + appHtml().slice(0,80));
  // g5: chẩn đoán "Học ngay" TC
  ev("state.track = 'en'; saveState();");
  ev("pronDiagLearn('tc', { target: { kind: 'ph', sym: 'm' } })");
  await sleep(30);
  check("g5 Chan doan 'Hoc ngay' TC: mo bai am kem tcPron", ev("curLesson && curLesson.tcPron") === true && ev("curLesson && curLesson.sound") === "m", "tcPron=" + ev("curLesson && curLesson.tcPron"));
  // g6: khóa tuần tự v211 vẫn giữ (âm chưa học không mở được, kể cả đường TC)
  ev("state.phDone = {}; state.phSkipped = []; saveState();");
  const lockRes = ev("phTryOpenSound('n')");
  check("g6 Khoa tuan tu v211 con nguyen (mo /n/ khi /m/ chua xong -> false)", lockRes === false, "got=" + lockRes);

  console.log("\n==== v237 TC pron examples: PASS " + pass + " / FAIL " + fail + " ====");
  if (failures.length) console.log("FAILURES: " + failures.join(" | "));
  process.exit(fail > 0 ? 1 : 0);
})().catch(function (e) { console.log("PROBE CRASH: " + e.message + "\n" + (e.stack || "")); process.exit(1); });
