/* v193: BO SUNG 25 MUC NGU PHAP THIEU theo kiem do phu 15/11:
   EN 23 muc (15 THIEU + 8 CAN DOI CHIEU) vao CONTENT.grammar (111 -> 134,
   964 -> 1148 quiz, 8 quiz/muc); TC 2 muc (past continuous, adverbs of
   frequency + position) vao TC_GRAMMAR (32 -> 34, 192 -> 204 quiz, 6 quiz/muc).
   CHEN APPEND CUOI MANG (content-new.js push) — KHONG chen vao giua vi
   GRAM_REVIEW doi ten theo CHI SO (0-93); muc moi o idx 111-133 (EN),
   g32-g33 (TC); content.js KHONG doi so voi live v192.
   Probe di bang DUONG NGUOI DUNG (mo tram Ngu phap EN that qua openSkill
   skillGramOld, mo muc TC that qua tcOpenStep, bam "Vao luyen tap" sang quiz).
   Kiem: (a) so luong; (b) 111 muc EN cu + 32 muc TC cu 0 diff theo CHI SO
   (runtime, da qua GRAM_REVIEW) so voi backup-v193-pre (= live v192);
   (c) muc moi du truong, quiz du so cau, 3 lua chon + dap an dung + why;
   (d) TC rule + vi du nguyen van trong explain (faithful); EN explain chua
   doan quy tac; (e) noi dung that tung muc da soi; (f) man that mo duoc muc
   moi EN idx 111 + idx 133 + muc cu idx 0, muc TC g32 + g33, bam vao luyen
   tap ra quiz that; (g) cache v193; (h) chuoi cam "Wav2Vec2" = 0;
   (i) content.js nhap = backup (khong doi).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v193_en_grammar.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const path = require("path");
const vm = require("vm");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function appTxt(w) { const el = w.document.querySelector("#app"); return norm(el && el.textContent || ""); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(cjsPath, cnPath) {
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.__spoken = [];
  w.speechSynthesis = { speak: (u) => { w.__spoken.push({ text: u.text, lang: u.lang, rate: u.rate }); }, cancel: () => {}, getVoices: () => [] };
  class FakeMR {
    constructor(stream, opts) { this.stream = stream; this.mimeType = (opts && opts.mimeType) || "audio/webm"; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
    start() { this.state = "recording"; if (this.ondataavailable) this.ondataavailable({ data: "audio-chunk" }); }
    stop() { this.state = "inactive"; if (this.onstop) this.onstop(); }
  }
  FakeMR.isTypeSupported = function () { return true; };
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  w.fetch = function () { return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({}); } }); };
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(cjsPath, "utf8") + "\n" +
      fs.readFileSync(cnPath, "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT; window.__EN = CONTENT.grammar; window.__TC = TC_GRAMMAR;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  try { w.eval("state.trackChosen = true;"); } catch (e) {}
  return w;
}
function ev(w, code) { return w.eval(code); }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); }

(async () => {
  console.log("\n== A: cache + content.js không đổi + chuỗi cấm ==");
  check("A1 sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("A2 không còn ielts-cache-v192 trong sw.js", swSrc.indexOf("ielts-cache-v192") < 0);
  const noW2v = ["index.html", "sw.js", "content.js", "content-new.js"].every(f => fs.readFileSync(path.join(DIR, f), "utf8").indexOf("Wav2Vec2") < 0);
  check("A3 chuỗi cấm Wav2Vec2 = 0 trong cả 4 file", noW2v);
  /* SUA v274: don 91 tu trung — content.js chi mat 82 the TINH (xoa truc tiep trong file);
     14 the con lai xoa LUC NAP bang dropVocab trong content-new.js (cac bo bi REP/repVocab
     cham theo chi so) nen content.js khong mat. A4 tach 2 phan:
     A4a: nhap content.js = backup-v274-pre tru dung 82 the tinh (theo dedup_91.json tru
       14 vi tri dropVocab trong content-new.js hien tai);
     A4b: backup-v274-pre = backup-v193-pre tru cac diff cu da biet (IPA/TF/E03/V4/explain)
       — giu nguyen logic so dong cu (2 file nay cung so dong sau canon TF). */
  function loadContentObj(p) { return vm.runInNewContext(fs.readFileSync(p, "utf8") + "\n;CONTENT;", {}); }
  const dedup91 = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-fix20261202", "v274", "dedup_91.json"), "utf8"));
  const cnSrcNow = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const rtDrops = {};
  [...cnSrcNow.matchAll(/dropVocab\((\d+),\s*(\d+),\s*"([^"]+)"\)/g)].forEach(m => { rtDrops[m[1] + ":" + m[2] + ":" + m[3]] = true; });
  const staticDrops = [];
  dedup91.words.forEach(x => (x.drop || []).forEach(p => { if (!rtDrops[p.setIdx + ":" + p.cardIdx + ":" + x.word]) staticDrops.push({ setIdx: p.setIdx, cardIdx: p.cardIdx, word: x.word }); }));
  const draftC = loadContentObj(path.join(DIR, "content.js"));
  const bak274C = loadContentObj(resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v274-pre", "content.js")));
  const dropBySet = {};
  staticDrops.forEach(p => { (dropBySet[p.setIdx] = dropBySet[p.setIdx] || []).push(p); });
  const dedupBad = [];
  if (staticDrops.length !== 82) dedupBad.push("so the tinh don " + staticDrops.length + " != 82");
  if (Object.keys(rtDrops).length !== 22) dedupBad.push("so dropVocab luc nap " + Object.keys(rtDrops).length + " != 22"); /* SUA 07/12 v286: 14->22 — 4b EN dedup them 8 tu trung (break, pen friend, zebra crossing, recipe, steamed, flatmate, tap, trainers — T1 §4.5); 8 literal van trong file, runtime sach nho dropVocab */
  /* SUA 05/12 v284: L14 (v284-01, l14_edits.json) sua nghia so nhieu EN: "fossil fuels" "nhiên liệu hóa thạch"->"các nhiên liệu hóa thạch", "greenhouse gases" "khí nhà kính"->"các khí nhà kính" — chi 2 the nay trong content.js, cac the khac van phai khop. */
  const V284_L14_VI = { "fossil fuels": "các nhiên liệu hóa thạch", "greenhouse gases": "các khí nhà kính" };
  /* SUA 07/12 v286: A4a pin theo thay doi buoc 3/4b da duyet (chi tiet trong PIN_B_STATUS):
     - EXTRA_DROPS_4B: 7 bo mat them the TINH trong content.js — orchestra/skyscraper/twin
       (SYS-5, fix_SYS5.md:28); stomachache/cough/dose/headache/antibiotic bo 32 (L14
       l14_edits.json + dedup EN 4b: ban goc van con o bo 79/80 nen chi giu 1 ban);
       seatbelt/sidewalk (4b EN dedup; giu "seat belt" [31:11] + "pavement" [18:14]);
       carbon emissions (L14 l14_edits.json:226).
     - CARD_FIX_4B: the doi/sua o buoc 3/4b (vi tri = chi so sau khi tru drop tinh v274):
       GĐ4-ENNV fix_G4_ENV.md (bang chu cai bo 69 ex2=col 26 the, therapy bo 80 col/ex,
       shared bathroom bo 46); G5-D B3a fix_G5_D.md:32 (movie->film, travel buddy->travel
       mate, take care col, gach noi thirty-second/twenty-four-hour/twenty-five, Q&A,
       truck->lorry); RECON_G2 (car park, form tutor, optimisation, recess->break,
       take out the rubbish); read_B3a B70#18 interactive IPA en-GB, B61#7 suddenly col;
       dedup merge them use/err (flatmate bo 46, findings bo 77, break bo 53, artefact bo 8, zebra bo 52).
     - canonCard: so sanh khong phu thuoc thu tu key JSON (flatmate/findings/zebra/artefact
       chi lech thu tu key). */
  const EXTRA_DROPS_4B = { 8: ["orchestra"], 18: ["skyscraper"], 23: ["twin"], 32: ["stomachache", "cough", "dose", "headache", "antibiotic"], 51: ["seatbelt"], 52: ["sidewalk"], 84: ["carbon emissions"] };
  const CARD_FIX_4B = {
    "8:14": { use: "Danh từ trang trọng, dùng cho đồ vật có giá trị lịch sử hoặc văn hóa — thường gặp trong khảo cổ, lịch sử và bảo tàng. Hay đi kèm tính từ chỉ tuổi đời và giá trị, như historical, ancient, rare, priceless.", err: "Đừng viết 'artifact' khi đang dùng tiếng Anh-Anh: dạng Anh là 'artefact', dạng Mỹ là 'artifact' — trong track này giữ nhất quán dạng Anh 'artefact'. Âm /t/ ở giữa từ đọc rõ, đừng nuốt âm." },
    "52:1": { use: "Dùng với 'on' khi đi trên vạch sang đường (on the zebra crossing).", err: "Zebra crossing là vạch kẻ trên đường; đừng nhầm với 'crossing' (chỗ qua đường nói chung)." },
    "11:4": { ex: "A thirty-second television commercial can cost a company a great deal of money." },
    "11:17": { ex: "A twenty-four-hour news channel reports important events as they happen." },
    "39:9": { w: "film", ipa: "/fɪlm/", col: "watch a film", ex: "Shall we watch a film together this Friday night?" },
    "44:12": { col: "take care and drive safely" },
    "46:7": { use: "Flatmate ở chung căn hộ với bạn; nếu ở chung nhà thì gọi là housemate." },
    "46:15": { col: "share a bathroom", ex: "In this house, four students share a bathroom upstairs." },
    "48:0": { ex: "On Sundays, I love having a long lie-in until nine o'clock." },
    "48:7": { w: "film night", ipa: "/fɪlm naɪt/", col: "a family film night", ex: "Friday is our family film night, with popcorn and old films." },
    "48:12": { col: "a sleepover at a friend's house", ex: "My daughter had a sleepover at her friend's house last Saturday." },
    "52:9": { w: "car park", ipa: "/ˈkɑː pɑːk/", col: "a full car park", ex: "The car park near the stadium was full before the match." },
    "53:4": { w: "break", ipa: "/breɪk/", col: "play outside during break", ex: "During break, the pupils play outside under the big tree.", use: "Dùng khi nói về giờ ra chơi (at break).", err: "Đừng nhầm break (giờ ra chơi) với 'break' (làm vỡ) — cùng một từ nhưng nghĩa khác theo ngữ cảnh." },
    "53:13": { w: "form tutor", ipa: "/fɔːm ˈtjuːtə/", col: "ask the form tutor", ex: "If you feel unwell, tell your form tutor at once." },
    "54:11": { ex: "She wrapped a gift in red paper for her mother's birthday." },
    "54:17": { ex: "We watched fireworks at midnight by the river on New Year's Eve." },
    "55:1": { col: "add a shirt to the cart", ex: "He added a shirt to the cart but waited for a sale before paying." },
    "56:6": { w: "take out the rubbish", ipa: "/teɪk aʊt ðə ˈrʌbɪʃ/", col: "take out the rubbish every evening", ex: "My brother takes out the rubbish every evening at seven." },
    "57:13": { ex: "We will have a short Q&A session after the main talk." },
    "58:0": { ex: "At twenty-five, she tried solo travel for the first time in Hue." },
    "58:9": { w: "travel mate", ipa: "/ˈtrævl meɪt/", col: "find a travel mate", ex: "A good travel mate shares food, photos, and long bus rides." },
    "61:6": { col: "suddenly, it starts to rain" },
    "70:17": { ipa: "/ˌɪntəˈræktɪv/" },
    "77:5": { use: "Findings (số nhiều) là toàn bộ kết quả của một nghiên cứu; một phát hiện riêng lẻ gọi là a finding." },
    "80:10": { col: "physiotherapy", ex: "After the accident, she needed months of physiotherapy." },
    "81:17": { ex: "A logistics provider moves our goods by lorry." },
    "84:17": { w: "optimisation", col: "route optimisation", ex: "Route optimisation saves fuel every day." }
  };
  const EX2_69 = ["A - apple: quả táo", "B - ball: quả bóng", "C - cat: con mèo", "D - dog: con chó", "E - egg: quả trứng", "F - fish: con cá", "G - girl: cô gái", "H - hat: cái mũ", "I - ice: nước đá", "J - juice: nước ép", "K - kite: cái diều", "L - lion: con sư tử", "M - milk: sữa", "N - nose: cái mũi", "O - orange: quả cam", "P - pig: con lợn", "Q - queen: nữ hoàng", "R - rabbit: con thỏ", "S - sun: mặt trời", "T - tree: cái cây", "U - umbrella: cái ô", "V - van: xe tải nhỏ", "W - water: nước", "X - box: cái hộp", "Y - yellow: màu vàng", "Z - zoo: vườn thú"];
  function canonCard(o) { const c = Object.assign({}, o); if (typeof c.ipa === "string") c.ipa = c.ipa.replace(/ɹ/g, "r"); return JSON.stringify(Object.keys(c).sort().reduce((a, k) => { a[k] = c[k]; return a; }, {})); } /* SUA 13/12 v299: chuan hoa ipa ɹ->r truoc khi so (broad ɹ Agent B; phep so nay kiem dedup/L14, khong kiem IPA) */
  /* SUA 09/12 v287 F-C L14: cho phep ghi chu "Phân biệt: " append vao `use` (tien le normL14Use trong test_v211_pron_lock.js D12i-a) — chi khi use goc khong co "Phân biệt: " va phan truoc ghi chu khop y nguyen; neu use goc da co ghi chu thi so khop tuyet doi, khong strip. */
  function normL14Use(dc, exp) {
    const d = Object.assign({}, dc);
    if (!((exp.use || "").includes("Phân biệt: ")) && (d.use || "").includes("Phân biệt: ")) {
      const i = d.use.indexOf("Phân biệt: ");
      const base = d.use.slice(0, i).replace(/\s+$/, "");
      if (base === "") delete d.use; else d.use = base;
    }
    return d;
  }
  /* SUA 14/12 v301: + V301_FIX_EN (v301_fix_v193.json, 1.986 gia tri use/err cua 993 the
     WR-EN trong content.js, sinh tu dump doi chieu tung truong + doi chieu multiset w+use /
     w+err voi edits_wr_en.jsonl 993/993, 0 sot; 7 muc writer con lai la 7 the DOT3/T-V6 o
     content-new.js, khong thuoc content.js) — chi chap nhan lech use/err dung gia tri bang,
     cac truong khac van so khop tuyet doi; quet het the trong bo (khong dung o the lech dau). */
  /* SUA 23/12 v315: + V315_FIX_EN (v315_fix_v193.json, 2.612 gia tri ipa/use/err cua 1.164 the
     WR-EN trong content.js, sinh tu dump doi chieu tung truong giong cach sinh v301) —
     IPA My hoa 1.156 the + use/err moi 728/728 the; ZERO lech w/vi/col/ex/exv.
     Mo rong co che cu: ngoai use/err, chap nhan ca lech `ipa` khi khop gia tri bang
     (IPA My hoa la thay doi co chu y v315, khong phai loi dedup); cac truong khac van
     so khop tuyet doi. GĐ3 dem 1.149 the la thieu: bo 53 bi bo qua do lech do dai
     (chen recess) nen 15 the cua bo 53 chua duoc dem — dem lai day du = 1.164 the. */
  const V301_FIX_EN = JSON.parse(fs.readFileSync(path.join(DIR, "v301_fix_v193.json"), "utf8")); /* giu lai lam fallback: V315 chi ghi cac gia tri MOI/DOI so voi v301; cac gia tri use/err cu van nam o day */
  const V315_FIX_EN = JSON.parse(fs.readFileSync(path.join(DIR, "v315_fix_v193.json"), "utf8"));
  /* SUA 24/12 v316: + V316_FIX_EN (v316_fix_v193.json, 923 gia tri use/err cua 478 the
     WR-EN trong content.js, sinh tu dump doi chieu tung truong giong cach sinh v301/v315)
     — 921/923 khop y het edits WR-EN-A/B (multiset w+use/w+err); 2 lech chi do Fix C sua
     ɹ trong err (express 83:11 /ɪkˈsprɛs/->/ɪkˈspɹɛs/, MRI scan 86:7 /ɛm ɑːr aɪ/->/ɛm ɑːɹ aɪ/;
     gia tri trong bang la gia tri live, tien le v202). ZERO lech w/vi/col/ex/exv/ipa.
     Cung bang nay phuc vu test_v211_pron_lock.js D12i-a (dump v211 = dung 478 the/923 gia tri). */
  const V316_FIX_EN = JSON.parse(fs.readFileSync(path.join(DIR, "v316_fix_v193.json"), "utf8"));
  function canonObj315(o) { const c = Object.assign({}, o); if (typeof c.ipa === "string") c.ipa = c.ipa.replace(/ɹ/g, "r"); return c; }
  function onlyV315Diff(exp, dcCard, s, i) {
    const eC = canonObj315(exp), gC = canonObj315(normL14Use(dcCard, exp));
    const keys = new Set([...Object.keys(eC), ...Object.keys(gC)]);
    let nDiff = 0;
    for (const k of keys) {
      if (JSON.stringify(eC[k]) !== JSON.stringify(gC[k])) {
        nDiff++;
        if ((k !== "use" && k !== "err" && k !== "ipa") || (V315_FIX_EN[s + ":" + i + ":" + k] !== gC[k] && V301_FIX_EN[s + ":" + i + ":" + k] !== gC[k] && V316_FIX_EN[s + ":" + i + ":" + k] !== gC[k])) return false; /* chap nhan gia tri khop V315 HOAC V301 HOAC V316 (SUA 24/12 v316) */
      }
    }
    return nDiff > 0;
  }
  /* SUA 23/12 v315 F5a: bo 53 chen them 1 the `recess` o [53:5] (ban ghi pin day du duoi) — the nay
     nam ngoai expect (backup-v274-pre tru drop) nen loai ra khoi phep so sau khi kiem tra khop
     y nguyen ban ghi; cac the con lai van so theo chi so cu (CARD_FIX_4B 53:4 break, 53:13
     form tutor giu nguyen chi so). Do that: nhap bo 53 = 20 the, main v314 = 19 the (khong
     recess); F5A_REPORT ghi "+1 recess bo 53", EN 13.784->13.785. */
  const EXTRA_CARDS_315 = { "53:5": { w: "recess", ipa: "/ɹɪˈsɛs/", vi: "giờ ra chơi (ở trường, Mỹ)", col: "at recess", ex: "The children play outside at recess.", exv: "Trẻ em chơi ngoài sân vào giờ ra chơi.", use: "Danh từ (Mỹ): giờ ra chơi giữa các tiết học ở trường; ở Anh người ta nói break.", err: "\"Recess\" là giờ ra chơi ở trường (Mỹ); đừng nhầm với \"recession\" (suy thoái kinh tế)." } };
  for (let s = 0; s < 89; s++) {
    const bc = bak274C.vocab[s].cards; let dc = draftC.vocab[s].cards;
    if (s === 53) {
      if (JSON.stringify(dc[5]) !== JSON.stringify(EXTRA_CARDS_315["53:5"])) dedupBad.push("bo 53 the chen recess [53:5] khong dung ban ghi da duyet");
      dc = dc.filter((c, i) => i !== 5);
    }
    const dropIdx = new Set((dropBySet[s] || []).map(p => p.cardIdx));
    const expect = bc.filter((c, i) => !dropIdx.has(i)).map(c => (V284_L14_VI[c.w] ? Object.assign({}, c, { vi: V284_L14_VI[c.w] }) : c)).filter(c => (EXTRA_DROPS_4B[s] || []).indexOf(c.w) < 0);
    if (expect.length !== dc.length) { dedupBad.push("bo " + s + ": so the " + dc.length + " != " + expect.length); continue; }
    for (let i = 0; i < expect.length; i++) {
      const exp = Object.assign({}, expect[i], CARD_FIX_4B[s + ":" + i] || {});
      if (s === 69) exp.ex2 = EX2_69[i];
      if (canonCard(exp) !== canonCard(normL14Use(dc[i], exp)) && !onlyV315Diff(exp, dc[i], s, i)) { dedupBad.push("bo " + s + " the " + i + " lech"); }
    }
    (dropBySet[s] || []).forEach(p => { if (!bc[p.cardIdx] || bc[p.cardIdx].w !== p.word) dedupBad.push("bo " + s + " the don " + p.cardIdx + " khong dung tu " + p.word); });
  }
  check("A4a content.js nhap = backup-v274-pre tru dung 82 the tinh don v274 (14 the con lai xoa luc nap bang dropVocab) (SUA 05/12 v284: tru 2 the L14 fossil fuels + greenhouse gases; SUA 07/12 v286: +12 the xoa tinh 4b/SYS-5/L14, +8 dropVocab 4b -> 22, CARD_FIX_4B + EX2_69 theo buoc 3/4b da duyet, so sanh khong phu thuoc thu tu key; SUA 09/12 v287 F-C L14: normL14Use chap nhan ghi chu \"Phân biệt: \" append vao use — 33 the EN; SUA 14/12 v301 WR-EN: + V301_FIX_EN chap nhan 993 the chi doi use/err dung gia tri writer jsonl; SUA 23/12 v315: + V315_FIX_EN 2.612 gia tri ipa/use/err cua 1.164 the (IPA My hoa 1.156 + use/err 728/728, ZERO lech w/vi/col/ex/exv) + EXTRA_CARDS_315 the chen recess [53:5] pin dung ban ghi; SUA 24/12 v316: + V316_FIX_EN 923 gia tri use/err cua 478 the (921/923 khop writer, 2 lech chi do Fix C sua ɹ trong err express/MRI scan))", dedupBad.length === 0, dedupBad.join("; "));
  const bak274Cjs = fs.readFileSync(resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v274-pre", "content.js")), "utf8");
  const backCjs = fs.readFileSync(resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v193-pre", "content.js")), "utf8");
  const stripIpa204 = (s) => s.replace(/("?ipa"?\s*:\s*")[^"]*(")/g, "$1$2");
  /* SUA v213: v213 rut gon explain 3 muc EN trong content.js (P5-V2, explain >180 chu
     -> <=150): idx 44 (224 -> 101 tu), idx 48 (181 -> 85), idx 49 (181 -> 81).
     So theo dong: chi 3 dong explain nay duoc lech, cac dong khac phai khop. */
/* SUA 28/11 v265: 8 cau TF trong content.js (nghe ngan) chuyen sang MC/COMP/SA — thay moi khoi cau chuyen doi bang 1 dong chuan de so sanh phan con lai theo dong. Backup nhan dien bang "type": "TF", nhap nhan dien bang "whyU7": true (chi 8 cau chuyen doi co whyU7 trong content.js). */
function canonTfBlocks(s, marker) {
  const lines = s.split("\n");
  const out = [];
  let i = 0, n = 0;
  while (i < lines.length) {
    if (lines[i].indexOf(marker) >= 0) {
      let st = out.length - 1;
      while (st >= 0 && out[st].trim() !== "{") st--;
      if (st < 0) { out.push(lines[i]); i++; continue; }
      out.length = st;
      let j = i;
      while (j < lines.length && lines[j].trim() !== "}" && lines[j].trim() !== "},") j++;
      if (j >= lines.length) { out.push(lines[i]); i++; continue; }
      out.push('    "__TF_CONVERTED__",');
      n++;
      i = j + 1;
    } else { out.push(lines[i]); i++; }
  }
  return { text: out.join("\n"), n: n };
}
  /* SUA 29/11 v266 W1 E03: 9 cau hoi + 12 lua chon doc chuyen VI->EN (cau hoi bang tieng Anh) —
     cho phep dung 21 dong nay: dong nhap khong dau tieng Viet, dong backup co dau tieng Viet,
     dong "q": hoac dong chuoi lua chon; vuot 21 dong hoac dong lech khac loai van FAIL. */
  const IS_VI = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i;
  function cjsDiffLines(a, b) {
    const al = stripIpa204(a).split("\n"), bl = stripIpa204(b).split("\n");
    const bad = [], e03q = [], e03o = [];
    if (al.length !== bl.length) return { bad: ["so-dong " + al.length + " vs " + bl.length], e03q: e03q, e03o: e03o };
    for (let i = 0; i < al.length; i++) {
      if (al[i] !== bl[i] && !(al[i].indexOf('"explain":') >= 0 && al[i].length < bl[i].length)) {
        if (!IS_VI.test(al[i]) && IS_VI.test(bl[i]) && (al[i].indexOf('"q":') >= 0 || al[i].trim().startsWith('"'))) {
          if (al[i].indexOf('"q":') >= 0) e03q.push("dong " + (i + 1)); else e03o.push("dong " + (i + 1));
        } else bad.push("dong " + (i + 1));
      }
    }
    return { bad: bad, e03q: e03q, e03o: e03o };
  }
  const dTf = canonTfBlocks(bak274Cjs, '"whyU7": true');
  const bTf = canonTfBlocks(backCjs, '"type": "TF"');
  const cjsBad = (dTf.n === 8 && bTf.n === 8) ? cjsDiffLines(dTf.text, bTf.text) : { bad: ["tf-blocks " + dTf.n + " vs " + bTf.n], e03q: [], e03o: [] };
  check("A4b backup-v274-pre = backup-v193-pre trừ IPA + 8 cau TF chuyen doi v265 + 120 dong E03 VI->EN + 6 dong V4 (SUA v274: so voi backup-v274-pre thay vi nhap, vi nhap da don 82 the tinh — xem A4a; SUA v204 V204-9: 10 IPA EN chuan hoa theo Cambridge en-GB; probe v204 kiem soat IPA; SUA v213: tru 3 explain idx 44/48/49 rut gon; SUA 28/11 v265: 8 cau TF nghe ngan -> MC/COMP/SA, +14 dong; SUA 29/11 v266 W1 E03: 9 cau hoi + 12 lua chon doc chuyen VI->EN; SUA 29/11 v268 H1: +99 dong E03 VI->EN (42 q + 56 o + 1 o2) -> q/o 51/69; SUA 29/11 v268 V4: 6 dong model/analysis — 3 model dai len du so tu that (T1 131->180, T2 210->264, 203->279) + 3 analysis \"ngắn hơn chuẩn thi thật\" -> \"đủ số từ tối thiểu\" (dong 37102/37103/37326/37327/37422/37423))", JSON.stringify(cjsBad.bad) === JSON.stringify(["dong 37102", "dong 37103", "dong 37326", "dong 37327", "dong 37422", "dong 37423"]) && cjsBad.e03q.length === 51 && cjsBad.e03o.length === 69, "bad: " + cjsBad.bad.join("; ") + " | E03 q/o: " + cjsBad.e03q.length + "/" + cjsBad.e03o.length);

  console.log("\n== B: đủ số lượng + mục cũ không đổi ==");
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"));
  check("B0 eval không lỗi", !w.__evalErr, w.__evalErr);
  const EN = w.__EN, TC = w.__TC;
  check("B1 CONTENT.grammar.length = 161 (SUA v203: +14 muc register; SUA v213: +1 muc ke chuyen thi qua khu; SUA 20/11 v225: +12 muc ngu phap EN C2 moi)", EN.length === 161, "got " + EN.length);
  const enQuiz = EN.reduce((n, g) => n + (g.quiz || []).length, 0);
  check("B2 tổng quiz EN = 1386 (SUA v203: +112 cau; SUA v213: +6 cau; SUA 20/11 v225: +120 cau 12 muc EN C2 moi)", enQuiz === 1386, "got " + enQuiz);
  check("SUA 31/12 v332: TC_GRAMMAR 58->60 do +2 muc g58/g59 A13; B3 TC_GRAMMAR.length = 60 (SUA 21/12 v310 GĐ3: 52->58 do F3 +6 tram TC; SUA 19/12 v308: 40->52 do Đợt A +12 muc ngu phap TC A1 (idx 40..51); SUA v213: +1 muc phan tu lam tinh tu; SUA 27/11 v262: +5 muc TC-33..TC-37)", TC.length === 60, "got " + TC.length);
  const tcQuiz = TC.reduce((n, g) => n + (g.quiz || []).length, 0);
  check("SUA 31/12 v332: quiz TC 348->360 do +2 muc x 6 cau A13; B4 tổng quiz TC = 360 (SUA 21/12 v310 GĐ3: 312->348 do F3 +36 quiz; SUA 19/12 v308: 240->312 do +12 muc x 6 cau quiz; SUA v213: +6; SUA 27/11 v262: +30)", tcQuiz === 360, "got " + tcQuiz);
  const wB = loadWindow(resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v193-pre", "content.js")), resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v193-pre", "content-new.js")));
  check("B5 backup load không lỗi", !wB.__evalErr, wB.__evalErr);
  const ENB = wB.__EN, TCB = wB.__TC;
  check("B6 backup EN = 111 mục", ENB.length === 111, "got " + ENB.length);
  check("B7 backup TC = 32 mục", TCB.length === 32, "got " + TCB.length);
/* SUA v204 V204-6: xoay dap an luc nap trang doi thu tu lua chon + vi tri a —
   so muc cu theo NOI DUNG (dap an dung + tap lua chon + why), khong so thu tu.
   (Mau v203 B7 / v195 B5.) */
function quizKey204(q) {
  const opts = (q.o || q.options || []);
  return JSON.stringify([q.q, opts.slice().sort(), opts[q.a], q.why, q.type || ""]);
}
function sameItem204(a, b) {
  if (!a || !b) return a === b;
  const ka = Object.keys(a).filter(k => k !== "quiz").sort();
  const kb = Object.keys(b).filter(k => k !== "quiz").sort();
  if (JSON.stringify(ka) !== JSON.stringify(kb)) return false;
  for (const k of ka) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) return false;
  const qa = (a.quiz || []).map(quizKey204), qb = (b.quiz || []).map(quizKey204);
  return qa.length === qb.length && qa.every((x, i) => x === qb[i]);
}
  let oldDiffEN = [];
  /* SUA v213: tru idx 44/48/49 — explain rut gon (P5-V2, >180 chu -> <=150), nhu v203 B7 (idx 131). */
  const SKIP213_EN = new Set([44, 48, 49, 102, 21, 37, 58, 98, 64, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 93, 109, 110, 29, 38]); /* SUA 15/12 v302: +29 EN-4 (viet lai why Q1) +38 EN-3 (rule a/an theo am dau nghe duoc) */ /* SUA 29/11 v266 W1: idx 102 sua dap an sai "was be"->"was" + xoay dap an Q1 (noi dung cu von sai); SUA 07/12 v286: tru idx 21/37/58/98 — sua dap an sai buoc 3, KHONG phai why-strip (T1 §3.8 ghi nham: probe truc tiep thay dap an/lua chon/explain doi): G21q8 force->tend, G37q5 speakes->speaks + o[2]->speaking, G58q2 any->a few (fix_ENNV.md, read_B8.md:260); G98 sua quy tac menh de khong xac dinh van rut duoc + quiz[5] theo (fix_G1_EN.md:55, fix_B.md B1.9), quiz 0/1/2/4 cua G98 chi xoay dap an v204 da chuan hoa trong sameItem204; SUA 14/12 v300 vong 2: tru 30 muc viet lai explain/hook theo kieu v300 D — idx 64, 66-91, 93, 109, 110 (chi doi explain +hook 87, 88; /tmp/v203_diff.txt, /tmp/v201_restdiff.txt) */
  for (let i = 0; i < 111; i++) { if (SKIP213_EN.has(i)) continue; if (!sameItem204(EN[i], ENB[i])) oldDiffEN.push(i); }
  check("B8 111 mục EN cũ giống backup theo nội dung (SUA v204 V204-6: xoay dap an khong tinh thu tu; SUA v213: tru idx 44/48/49 rut gon explain; SUA 29/11 v266: tru idx 102 sua dap an sai \"was be\"->\"was\" + xoay dap an Q1; SUA 07/12 v286: tru idx 21/37/58/98 sua dap an sai buoc 3 — G21q8 tend, G37q5 speaks, G58q2 a few, G98 quy tac + quiz[5]; SUA 14/12 v300 vong 2: tru 30 muc viet lai explain/hook theo kieu v300 D — idx 64, 66-91, 93, 109, 110; SUA 15/12 v302: tru idx 29 (EN-4 viet lai why Q1) + idx 38 (EN-3 rule a/an theo am dau)", oldDiffEN.length === 0, "diff idx: " + oldDiffEN.join(","));
  let oldDiffTC = [];
  /* SUA 26/11 v257: tru idx 1/3/8 (lam day) + idx 23/24/25 (sua SAI doi chieu chuan) — noi dung moi da kiem o probe v257, 25/0. SUA 27/11 v262: tru idx 2/4/5/6/7/9/10/11/14/17/19/29 (lam day) — noi dung moi da kiem o probe v262, 16/0. SUA 05/12 v284: tru idx 0,12,13,15,16,18,20,21,22,26,27,28,30,31 (v284-03 lam day 20 explain TC >=600 ky tu: chi them duoi explain, quiz khong doi — da kiem bang diff that tung muc, firstDiff == do dai cu). */
  for (let i = 0; i < 32; i++) { if (i === 1 || i === 3 || i === 8 || i === 23 || i === 24 || i === 25 || i === 2 || i === 4 || i === 5 || i === 6 || i === 7 || i === 9 || i === 10 || i === 11 || i === 14 || i === 17 || i === 19 || i === 29 || i === 0 || i === 12 || i === 13 || i === 15 || i === 16 || i === 18 || i === 20 || i === 21 || i === 22 || i === 26 || i === 27 || i === 28 || i === 30 || i === 31) continue; if (!sameItem204(TC[i], TCB[i])) oldDiffTC.push(i); }
  check("B9 32 mục TC cũ giống backup theo nội dung (SUA 05/12 v284: tru 14 muc lam day v284-03: 0,12,13,15,16,18,20,21,22,26,27,28,30,31; SUA v204 V204-6: xoay dap an khong tinh thu tu)", oldDiffTC.length === 0, "diff idx: " + oldDiffTC.join(","));
  const NEWEN = EN.slice(111, 134); /* SUA v203: gioi han 111..133 (v203 them idx 134-147) */
  check("B10 đúng 23 mục EN mới ở cuối (idx 111..133)", NEWEN.length === 23, "got " + NEWEN.length);
  const names = EN.map(g => g.name);
  check("B11 không trùng tên mục EN", names.length === new Set(names).size);
  const NEWTC = TC.slice(35);
  check("SUA 31/12 v332: 23->25 muc TC moi o cuoi do +g58/g59 A13 (idx 35..59); B12 đúng 25 mục TC mới ở cuối (idx 35..59; SUA 21/12 v310 GĐ3: 17->23 do F3 +6 tram TC o cuoi; SUA 19/12 v308: 5->17 do Đợt A +12 muc A1 o cuoi; SUA 27/11 v262: +5 mục TC-33..TC-37)", NEWTC.length === 25, "got " + NEWTC.length);
  const tcNames = TC.map(g => g.name);
  check("B13 không trùng tên mục TC", tcNames.length === new Set(tcNames).size);

  console.log("\n== C: mục mới đủ trường + quiz chuẩn + faithful ==");
  const ENF = ["fam", "hook", "level", "name", "explain", "examples", "quiz"];
  const missEN = NEWEN.filter(g => ENF.some(k => g[k] == null || g[k] === ""));
  check("C1 23/23 mục EN mới đủ 7 trường", missEN.length === 0, missEN.map(g => g.name).join(","));
  const badQuizN = NEWEN.filter(g => (g.quiz || []).length !== 8);
  check("C2 23/23 mục EN mới đủ 8 câu quiz", badQuizN.length === 0, badQuizN.map(g => g.name).join(","));
  const badExN = NEWEN.filter(g => (g.examples || []).length !== 3);
  check("C3 23/23 mục EN mới đủ 3 ví dụ", badExN.length === 0, badExN.map(g => g.name).join(","));
  const badQ = [];
  NEWEN.forEach(g => (g.quiz || []).forEach((qq, i) => { if (!qq.q || !qq.o || qq.o.length !== 3 || qq.a == null || qq.a < 0 || qq.a > 2 || !qq.why) badQ.push(g.name + "#" + i); }));
  check("C4 184/184 câu quiz EN: 3 lựa chọn + đáp án trong khoảng + why", badQ.length === 0, badQ.slice(0, 5).join(","));
  const noRule = NEWEN.filter(g => !/quy tắc/i.test(g.explain || ""));
  check("C5 23/23 explain EN mới chứa đoạn quy tắc", noRule.length === 0, noRule.map(g => g.name).join(","));
  const junk = NEWEN.filter(g => /undefined|\[object|TODO/.test(JSON.stringify(g)));
  check("C6 0 mục EN mới chứa undefined/[object/TODO", junk.length === 0);
  const TCF = ["name", "level", "explain", "examples", "rule", "quiz"];
  const missTC = NEWTC.filter(g => TCF.some(k => g[k] == null || g[k] === ""));
  check("SUA 31/12 v332: 23->25 muc TC moi; C7 25/25 mục TC mới đủ 6 trường (SUA 19/12 v308: 5->17 do Đợt A +12 muc; SUA v213: 2 -> 3; SUA 27/11 v262: 3 -> 5)", missTC.length === 0, missTC.map(g => g.name).join(","));
  const badQuizTC = NEWTC.filter(g => (g.quiz || []).length !== 6);
  check("SUA 31/12 v332: 23->25 muc TC moi; C8 25/25 mục TC mới đủ 6 câu quiz (SUA 19/12 v308: 5->17 do Đợt A +12 muc; SUA v213: 2 -> 3; SUA 27/11 v262: 3 -> 5)", badQuizTC.length === 0);
  const faithBad = [];
  NEWTC.forEach(g => {
    if (g.explain.indexOf(g.rule) < 0) faithBad.push(g.name + ":rule không nguyên văn trong explain");
    (g.examples || []).forEach((e, j) => { if (g.explain.indexOf(e.t) < 0) faithBad.push(g.name + ":ex" + j + " t không trong explain"); });
  });
  check("SUA 31/12 v332: 5->7 muc TC moi (them g58/g59 A13; rule g58/g59 da sua cho nguyen van trong explain); C9 rule + ví dụ của 7 mục TC mới đều nguyên văn trong explain (faithful; SUA v213: 2 -> 3; SUA 27/11 v262: 3 -> 5)", faithBad.length === 0, faithBad.slice(0, 3).join(" | "));
  const badQTC = [];
  NEWTC.forEach(g => (g.quiz || []).forEach((qq, i) => { if (!qq.q || !qq.o || qq.o.length !== 3 || qq.a == null || qq.a < 0 || qq.a > 2 || !qq.why) badQTC.push(g.name + "#" + i); }));
  check("C10 138/138 câu quiz TC: 3 lựa chọn + đáp án trong khoảng + why (SUA 19/12 v308: 30->102 do Đợt A +12 muc x 6 cau; SUA v213: 12 -> 18; SUA 27/11 v262: 18 -> 30)", badQTC.length === 0, badQTC.slice(0, 5).join(","));

  console.log("\n== D: nội dung thật (tên + ví dụ + quy tắc) ==");
  function gen(i) { return EN[i]; }
  function gtc(i) { return TC[i]; }
  check("D1 demonstratives: This book is mine + this + danh từ số ít", /This book is mine/.test(gen(111).explain) && /this \+ danh từ số ít/.test(gen(111).explain));
  check("D2 adverbs of frequency: always (100%) + đứng TRƯỚC động từ thường", /always \(100%/.test(gen(112).explain) && /đứng TRƯỚC động từ thường/.test(gen(112).explain));
  check("D3 phrasal verbs: give up = từ bỏ + turn it off", /give up = từ bỏ/.test(gen(115).explain) && /turn it off/.test(gen(115).explain));
  check("D4 present perfect continuous: have\/has + been + V-ing + for five years", /have\/has \+ been \+ V-ing/.test(gen(121).explain) && /for five years/.test(gen(121).explain));
  check("D5 future perfect: will + have + V3 + by 2030", /will \+ have \+ V3/.test(gen(124).explain) && /by 2030/i.test(gen(124).explain));
  check("D6 mixed conditionals: If I had studied harder + would have a better job", /If I had studied harder/.test(gen(127).explain) && /would have a better job/.test(gen(127).explain));
  check("D7 causative: have\/get + tân ngữ + V3 + had my hair cut", /have\/get \+ tân ngữ/.test(gen(128).explain) && /had my hair cut/.test(gen(128).explain));
  check("D8 fronting: That movie I have watched twice + GIỮ NGUYÊN vị trí", /That movie I have watched twice/.test(gen(130).explain) && /GIỮ NGUYÊN vị trí/.test(gen(130).explain));
  check("D9 TC g32 past continuous: was\/were + V-ing + While I was writing", /was\/were \+ V-ing/.test(gtc(32).rule) && /While I was writing/.test(gtc(32).explain));
  check("D10 TC g33 frequency: always (lúc nào cũng) + đứng SAU động từ be", /always \(lúc nào cũng\)/.test(gtc(33).rule) && /đứng SAU động từ be/.test(gtc(33).rule));

  console.log("\n== E: đường người dùng — mở mục mới trên màn ==");
  {
    const w2 = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"));
    ev(w2, "state.track='en'; openLesson({type:'skillGramOld', idx:111, skillKey:'gramOld:111', title:'Đại từ chỉ định this/that/these/those'})");
    await wait(80);
    check("E1 EN idx 111 trên màn: This book is mine + Quy tắc", appTxt(w2).indexOf("This book is mine") >= 0 && appTxt(w2).indexOf("Quy tắc") >= 0);
    check("E2 EN idx 111 trên màn: có nút Vào luyện tập + 8 câu hỏi", appTxt(w2).indexOf("Vào luyện tập") >= 0 && appTxt(w2).indexOf("8 câu hỏi") >= 0);
    click(w2, "#gramOldStart"); await wait(80);
    check("E3 EN idx 111 quiz: hiện câu hỏi đầu + 3 lựa chọn", appTxt(w2).indexOf("___ pen is mine") >= 0 && appTxt(w2).indexOf("This") >= 0);
  }
  {
    const w3 = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"));
    ev(w3, "state.track='en'; openLesson({type:'skillGramOld', idx:133, skillKey:'gramOld:133', title:'Perfect modals'})");
    await wait(80);
    check("E4 EN idx 133 (mục cuối) trên màn: You should have called me earlier", appTxt(w3).indexOf("You should have called me earlier") >= 0);
  }
  {
    const w4 = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"));
    ev(w4, "state.track='en'; openLesson({type:'skillGramOld', idx:0, skillKey:'gramOld:0', title:'Hiện tại đơn'})");
    await wait(80);
    check("E5 EN idx 0 mục cũ vẫn mở đúng: The sun rises in the east", appTxt(w4).indexOf("The sun rises in the east") >= 0);
  }
  {
    const w5 = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"));
    ev(w5, "state.track='tc'; tcOpenStep('g32','practice')");
    await wait(80);
    check("E6 TC g32 trên màn: quá khứ tiếp diễn + While I was writing", appTxt(w5).indexOf("quá khứ tiếp diễn") >= 0 && appTxt(w5).indexOf("While I was writing") >= 0);
    check("E7 TC g32 trên màn: có nút Vào luyện tập + Quy tắc", appTxt(w5).indexOf("Vào luyện tập") >= 0 && appTxt(w5).indexOf("Quy tắc") >= 0);
    click(w5, "#tcGramStart"); await wait(80);
    check("E8 TC g32 quiz: màn luyện tập hiện đủ 6 câu", qa(w5, ".tcq").length === 6, "tcq=" + qa(w5, ".tcq").length);
  }
  {
    const w6 = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"));
    ev(w6, "state.track='tc'; tcOpenStep('g33','practice')");
    await wait(80);
    check("E9 TC g33 trên màn: trạng từ tần suất + She always arrives on time", appTxt(w6).indexOf("trạng từ tần suất") >= 0 && appTxt(w6).indexOf("She always arrives on time") >= 0);
  }

  console.log("\n==== v193 EN grammar: PASS " + (total - fails) + " / FAIL " + fails + " ====");
  process.exit(fails ? 1 : 0);
})();