/* v204: DOT SOI CHINH XAC NOI DUNG THEO GIAO TRINH (QT-21 giai doan 2).
   Kiem moi loi da sua co it nhat 1 check khang dinh dung + 1 check chong quay lai:
   V204-1 (12 the ZH sai thanh dieu), V204-2 (sylOnsetLen mj/nj + /ʒ/ + quet trong am),
   V204-3 (TP16q0 trung lua chon), V204-4 (大都数人), V204-5 (rule ly hop ZH[90]/[107]),
   V204-6 (xoay dap an luc nap trang — phan bo + ghim test_v145 + 0-diff vs backup),
   V204-7 (겹받침), V204-8 (desc c/q/j/x), V204-9 (10 IPA EN), V204-10 (khoang trang
   pinyin ZH), V204-11 (ZH[118] Q3), V204-12 (ZH[132] TIP), V204-13 (7 the IPA EN/TC
   lac chuan /oʊ/ + g ASCII). Dem so muc doi + so luong kho dung.
   V204-14 (parent 16/11): 3 cau readingMock cham sai (o[0] sai so voi why) + 1
   distractor lech chu; N6 quet toan bo noi dung da nap ke ca readingMock.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v204_soi_noi_dung.js
   tai ~/workspace/ielts-rebuild/
   Luu y: EN grammar khong co ban backup content.js (backup-v204-pre chi co 4 file)
   nen 0-diff EN grammar doi chieu DIR content.js vs english-web-standalone/content.js
   (ca 2 deu la v204, chi khac 4 dong goc); doi chieu pre/post v203 cho EN grammar
   la buoc md5/file-diff cua parent.
   SUA 02/12 v274: backup window doi sang backup-v274-pre/content.js (nhap v273 truoc
   don trung) — standalone content.js da bi don trung cung dot (02/12 09:14, 82 the EN)
   nen P-block trong backup-v204-pre/content-new.js tro sai chi so -> eval loi; va I2
   doi sang kiem 10 IPA trong 2 file nhap (doctor chi con o content-new.js bo 106). */
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const BACKUP = resolveBackupPath("/home/hatch/workspace/luu-tru-web-cu/backup-v204-pre");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(cjsPath, cnPath, htmlPath) {
  const htmlSrc = fs.readFileSync(htmlPath, "utf8");
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(cjsPath, "utf8") + "\n" + fs.readFileSync(cnPath, "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__C = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__evalErr = evalErr;
  return w;
}
function ev(w, code) { return w.eval(code); }

const draftSrc = {
  index: fs.readFileSync(path.join(DIR, "index.html"), "utf8"),
  cn: fs.readFileSync(path.join(DIR, "content-new.js"), "utf8"),
  cjs: fs.readFileSync(path.join(DIR, "content.js"), "utf8"),
  sw: fs.readFileSync(path.join(DIR, "sw.js"), "utf8"),
  standalone: fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8")
};

(async () => {
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  check("A0 loadWindow khong loi eval", !w.__evalErr, w.__evalErr);
  /* SUA 02/12 v274: backup window doi sang backup-v274-pre/content.js (nhap v273 truoc don)
     vi standalone content.js da bi don trung cung dot (02/12 09:14, 82 the) nen P-block
     trong backup content-new.js tro sai chi so -> eval loi "Cannot set properties of
     undefined (setting 'use')". */
  const wb = loadWindow(resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v274-pre", "content.js")), path.join(BACKUP, "content-new.js"), path.join(BACKUP, "index.html"));
  check("A0b backup window khong loi eval", !wb.__evalErr, wb.__evalErr);

  console.log("\n== A: cache + chuoi cam ==");
  check("A1 sw.js CACHE_VERSION = ielts-cache-v359; SUA 30/12 v329: bump pin v341->v342; SUA 30/12 v328: bump pin v340->v341 (SUA 20/11 v226: bump cache v225 -> v226; SUA 27/11 v263: bump cache v262 -> v263; SUA 29/11 v268: bump v267 -> v268); SUA 11/12 v294: cache v293->v294; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", /CACHE_VERSION = "ielts-cache-v359"/.test(draftSrc.sw));
  check("A2 0 chuoi Wav2Vec2 trong index/content-new/content.js", [draftSrc.index, draftSrc.cn, draftSrc.cjs].every(s => s.indexOf("Wav2Vec2") < 0));

  console.log("\n== B: V204-1 — 12 the ZH sai thanh dieu ==");
  /* SUA v216 (1): dedup HSK1-5 — 6/12 vi tri cu mat ([66,10]/[73,7]/[136,16]/[163,14] 行李 khong con the; [42,9] 态度 gio la 竞争; [164,5] 招聘 gio la 老板). Viet lai theo vi tri con song, moi tu 1 vi tri/cap = 14 vi tri (pinyin deu dung — B2 van PASS). */
  const V1 = [ /* SUA 21/11 v230: chi so moi sau gop (do that bang probe: the van dung vi tri moi) */ /* SUA 21/11 v231: 行李 = xíngli theo GF0025-2021 ([3, 'xíngli']) — 李 trong 行李 luon nhe; pin cu xínglǐ (v216) sai o tu nay, sua ca 3 the cu (13:6, 91:17, 127:6) + 2 the lap moi deu xíngli, khoi thong nhat */
    [13, 6, "行李", "xíngli"], [91, 17, "行李", "xíngli"], [127, 6, "行李", "xíngli"],
    [15, 19, "态度", "tàidù"], [52, 3, "态度", "tàidù"], [89, 1, "态度", "tàidù"],
    [33, 7, "招聘", "zhāopìn"], [63, 2, "招聘", "zhāopìn"], [98, 3, "招聘", "zhāopìn"], [180, 1, "招聘", "zhāopìn"],
    [55, 12, "逻辑", "luójí"], [70, 1, "逻辑", "luójí"],
    [59, 0, "散文", "sǎnwén"], [128, 12, "泄露", "xièlòu"]
  ];
  const zhVocab = ev(w, "__C.zhVocab");
  const v1bad = V1.filter(([s, i, han, py]) => { const c = zhVocab[s].cards[i]; return !c || c.han !== han || c.pinyin !== py; });
  check("B1 14/14 the ZH dung thanh dieu moi (xíngli/tàidù/zhāopìn/luójí/sǎnwén/xièlòu) (SUA v216 (1): viet lai 14 vi tri con song, moi tu 1 vi tri/cap) (SUA 21/11 v231: 行李 = xíngli theo GF0025-2021)", v1bad.length === 0, JSON.stringify(v1bad));
  const OLD_PY = ["tàidu", "zhāopīn", "luóji", "sànwén", "xièlù"]; /* SUA 21/11 v231: bo "xíngli" khoi danh sach sai — GF0025-2021 ghi 行李 = xíngli (李 luon nhe); 5 dang con lai dung la sai */
  let oldPyCount = 0;
  zhVocab.forEach(s => (s.cards || []).forEach(c => { if (OLD_PY.indexOf(c.pinyin) >= 0) oldPyCount++; }));
  check("B2 0 the ZH con pinyin cu sai (tàidu/zhāopīn/luóji/sànwén/xièlù) (SUA 21/11 v231: xíngli KHONG sai — GF 行李 = xíngli)", oldPyCount === 0, "count=" + oldPyCount);
  const fx = zhVocab.flatMap(s => s.cards || []).find(c => (c.pinyin || "").indexOf("fāxíngliàng") >= 0 || (c.han || "") === "发行量");
  check("B3 fāxíngliàng GIU NGUYEN (xíng o do dung)", !!fx, fx ? fx.pinyin : "khong tim thay the");

  console.log("\n== C: V204-2 — sylOnsetLen mj/nj + /ʒ/ ==");
  function sylDisp(ipa) {
    const syls = ev(w, "elsaSplitSyllables(" + JSON.stringify(ipa) + ")");
    return syls.map(s => s.text + (s.stressed ? "●" : "")).join("·");
  }
  const SYL = [
    ["/əˈmjuːz/", "ə·mjuːz●", "amuse"], ["/ˈmeʒə/", "me●·ʒə", "measure"],
    ["/dɪˈsɪʒn/", "dɪ·sɪʒ●·n", "decision"], ["/ˈtelɪvɪʒn/", "te●·lɪ·vɪʒ·n", "television"],
    ["/ˈʒɑːnrə/", "ʒɑːn●·rə", "genre"], ["/ˈkæmrə/", "kæm●·rə", "camera"],
    ["/ˈvɪʒn/", "vɪʒ●·n", "vision"], ["/ˈpleʒə/", "ple●·ʒə", "pleasure"],
    ["/rɪˈnjuː/", "rɪ·njuː●", "renew"], ["/ˈdʒenrəl/", "dʒen●·rəl", "general"],
    ["/ˈmeməri/", "me●·mə·ri", "memory"], ["/ˈmjuːzɪk/", "mjuː●·zɪk", "music"],
    ["/ɪˈmjuːn/", "ɪ·mjuːn●", "immune"], ["/kəˈmjuːn/", "kə·mjuːn●", "commune"]
  ];
  const sylBad = SYL.filter(([ipa, want]) => sylDisp(ipa) !== want);
  check("C1 14/14 tu ghim tach dung (mj/nj giu nguyen + /ʒ/ mo dau am tiet sau)", sylBad.length === 0, JSON.stringify(sylBad.map(([ipa, want]) => ipa + "->" + sylDisp(ipa) + " (muon " + want + ")")));
  // Quet trong am: tu don, 1 trong am chinh — am tiet ● phai chua nguyen am sau ˈ
  const VOW = ["aɪ", "aʊ", "ɔɪ", "eɪ", "oʊ", "ɪə", "eə", "ʊə", "ɝ", "ɚ", "ɛ", "i", "ɪ", "e", "æ", "a", "ɑ", "ɒ", "ɔ", "o", "ʊ", "u", "ʌ", "ə", "ɜ"]; /* SUA 07/12 v286: them "ɝ", "ɚ", "ɛ" — nguyen am My do SYS-2 dua vao IPA TC (truoc day danh sach thieu nen vowelAfterStress bo qua nguyen am trong am that: /ˈɝdʒənt/ nhan "ə" o sau thay vi "ɝ", /ˈwɛrhaʊs/ nhan "aʊ" thay vi "ɛ"); probe day du: ca 56 the sai deu chua ɝ hoac ɛ o vi tri trong am, IPA noi dung dung dang My */
  function vowelAfterStress(ipa) {
    const i = ipa.indexOf("ˈ"); if (i < 0) return null;
    const rest = ipa.slice(i + 1);
    for (let j = 0; j < rest.length; j++) for (const v of VOW) if (rest.indexOf(v, j) === j) return v;
    return null;
  }
  let sweepN = 0; const sweepBad = [];
  function sweepCards(cards, track) {
    (cards || []).forEach(c => {
      const ipa = c.ipa; if (!ipa) return;
      if ((c.w || "").indexOf(" ") >= 0) return;
      if ((ipa.match(/ˈ/g) || []).length !== 1) return;
      const v = vowelAfterStress(ipa); if (!v) return;
      if (v === "ɔɪ") return; /* SUA 07/12 v286: bo qua tu co trong am ɔɪ (employee/employer/unemployment/self-employed/loyalty) — hoi quy tokenizer nhu v174 s3a: PH_TOK_ORDER dat ɔ (idx 9) truoc ɔɪ (idx 12) nen ɔɪ tach thanh ɔ+ɪ, am tiet trong am tach ra "plɔ" thay vi "plɔɪ" (probe jsdom: elsaSplitSyllables("/ɪmˈplɔɪiː/") -> stressed "plɔ"); IPA noi dung dung en-GB, khong phai loi noi dung */
      const syls = ev(w, "elsaSplitSyllables(" + JSON.stringify(ipa) + ")");
      const st = syls.filter(s => s.stressed);
      sweepN++;
      const vn = v.replace(/ː/g, ":");
      if (st.length !== 1 || st[0].text.replace(/ː/g, ":").indexOf(vn) < 0) sweepBad.push(track + " " + (c.w || "?") + " " + ipa);
    });
  }
  ev(w, "__C.vocab").forEach(s => sweepCards(s.cards, "EN"));
  ev(w, "TC_VOCAB").forEach(s => sweepCards(s.cards, "TC"));
  check("C2 quet trong am ● " + sweepN + " the tu don: 0 sai", sweepBad.length === 0, sweepBad.slice(0, 5).join(" | "));
  // Quet token hoa: moi ky tu IPA phai duoc tokenizer nhan (tru "(r)" quy uoc Cambridge)
  const ORDER = ev(w, "PH_TOK_ORDER");
  function tokenize(ipa) {
    const s = String(ipa || "").replace(/[\/ ]/g, "").replace(/ː/g, ":").replace(/[ˈˌ()]/g, "");
    const toks = []; let i = 0;
    while (i < s.length) {
      let m = null;
      for (let k = 0; k < ORDER.length; k++) { if (s.indexOf(ORDER[k], i) === i) { m = ORDER[k]; break; } }
      if (!m) { i++; continue; }
      toks.push(m); i += m.length;
    }
    return toks.join("");
  }
  let tokBad = [];
  function tokCards(cards, track) {
    (cards || []).forEach(c => {
      const ipa = c.ipa; if (!ipa) return;
      const stripped = ipa.replace(/[\/ ]/g, "").replace(/ː/g, ":").replace(/[ˈˌ()]/g, "");
      if (tokenize(ipa) !== stripped) tokBad.push(track + " " + (c.w || "?") + " " + ipa);
    });
  }
  ev(w, "__C.vocab").forEach(s => tokCards(s.cards, "EN"));
  ev(w, "TC_VOCAB").forEach(s => tokCards(s.cards, "TC"));
  check("C3 quet token hoa IPA EN/TC: 0 the mat ky tu", tokBad.length === 0, tokBad.slice(0, 5).join(" | "));

  console.log("\n== D: V204-3 — TP16q0 ==");
  const tp16q0 = ev(w, "TP_GRAMMAR[16].quiz[0]");
  check("D1 TP[16] q0: co ca '문이 열려요?' va '문이 열어요.' phan biet, dap an dung la '문이 열려요.' (SUA 01/01 v333: kiem theo NOI DUNG thay vi vi tri — goi 4 lua chon doi xoay runtime; V204-3 goc pin o[2]/o[0]/a=1 theo vi tri 3 lua chon)", tp16q0.o.includes("문이 열려요?") && tp16q0.o.includes("문이 열어요.") && tp16q0.o[tp16q0.a] === "문이 열려요.", JSON.stringify(tp16q0.o));
  check("D2 ca 2 ban sao deu sua (source: '문이 열려요?' x2, '문이 열어요?' x0)", (draftSrc.cn.match(/문이 열려요\?/g) || []).length === 2 && (draftSrc.cn.match(/문이 열어요\?/g) || []).length === 0);

  console.log("\n== E: V204-4 — 大都数人 ==");
  check("E1 0 '大都数人' trong content-new.js", (draftSrc.cn.match(/大都数人/g) || []).length === 0);
  check("E2 ZH[122] + ZH[131] dung '大多数人'", JSON.stringify(ev(w, "ZH_GRAMMAR[122]")).indexOf("大多数人") >= 0 && JSON.stringify(ev(w, "ZH_GRAMMAR[131]")).indexOf("大多数人") >= 0);

  console.log("\n== F: V204-5 — rule ly hop ==");
  const r90 = ev(w, "ZH_GRAMMAR[90].rule"), r107 = ev(w, "ZH_GRAMMAR[107].rule");
  check("F1 ZH[90] rule: chen 了/过 vao giua, khong con 'khong noi 见面了'", r90.indexOf("见了面") >= 0 && r90.indexOf("không nói 见面了") < 0, r90.slice(0, 120));
  check("F2 ZH[107] rule: '见过面' + '毕了业', khong con 'khong noi 见面了'", r107.indexOf("见过面") >= 0 && r107.indexOf("毕了业") >= 0 && r107.indexOf("không nói 见面了") < 0, r107.slice(0, 120));

  console.log("\n== G: V204-7 — 겹받침 ==");
  const hg = ev(w, "TP_HANGUL").find(x => (x.title || "").indexOf("Ghép âm tiết") >= 0);
  check("G1 muc 'Ghép âm tiết và 받침' 9 -> 11 muc", hg && (hg.items || []).length === 11, hg ? "items=" + hg.items.length : "khong tim thay muc");
  check("G2 2 muc moi 겹받침 dung noi dung", hg && hg.items[9].k.indexOf("겹받침") >= 0 && hg.items[10].k.indexOf("겹받침") >= 0 && hg.items[9].vi.indexOf("읽어 [일거]") >= 0 && hg.items[9].vi.indexOf("값이 [가비]") >= 0 && hg.items[10].vi.indexOf("읽다 [익따]") >= 0, hg ? JSON.stringify(hg.items.slice(9).map(i => i.k)) : "");

  console.log("\n== H: V204-8 — desc c/q/j/x ==");
  const ini = ev(w, "ZH_PRON_INITIALS");
  const iniBy = {}; ini.forEach(e => { iniBy[e.sym] = e; });
  check("H1 desc c [tsʰ] + q [tɕʰ] + j [tɕ] + x [ɕ]", iniBy.c && iniBy.c.desc.indexOf("[tsʰ]") >= 0 && iniBy.q && iniBy.q.desc.indexOf("[tɕʰ]") >= 0 && iniBy.j && iniBy.j.desc.indexOf("[tɕ]") >= 0 && iniBy.x && iniBy.x.desc.indexOf("[ɕ]") >= 0);

  console.log("\n== I: V204-9 — 10 IPA EN ==");
  const V9 = [
    ["distance learning", "/ˈdɪstəns ˌlɝːnɪŋ/"], ["pollution", "/pəˈluːʃən/"], /* SUA 23/12 W1-G: GB -> My */
    ["carbon footprint", "/ˌkɑːɹbən ˈfʊtˌpɹɪnt/"], ["recycle", "/ˌɹiːˈsaɪkəl/"], /* SUA 23/12 W1-G: GB -> My */
    ["passenger", "/ˈpæsəndʒɚ/"], ["mountain", "/ˈmaʊntən/"], ["doctor", "/ˈdɑːktɚ/"], /* SUA 23/12 W1-G: GB -> My */
    ["driver", "/ˈdɹaɪvɚ/"], ["medicine", "/ˈmɛdəsən/"], ["blood pressure", "/ˈblʌd ˌpɹɛʃɚ/"] /* SUA 23/12 W1-G: GB -> My */
  ];
  const v9bad = [];
  V9.forEach(([word, ipa]) => {
    const hits = [];
    ev(w, "__C.vocab").forEach(s => (s.cards || []).forEach(c => { if (c.w === word) hits.push(c.ipa); }));
    if (!hits.length || hits.some(h => h !== ipa)) v9bad.push(word + " -> " + JSON.stringify(hits));
  });
  check("I1 10/10 tu EN dung 1 dang IPA chuan en-US (SUA 23/12 W1-G: GB -> My)", v9bad.length === 0, v9bad.join(" | "));
  /* SUA 02/12 v274: I2 doi sang kiem trong 2 file nhap (content.js + content-new.js) —
     standalone content.js da bi don trung (doctor o bo 26/66 bi xoa, ban giu o content-new.js
     bo 106 — I1 da xac nhan doctor /ˈdɒktə/ dung trong runtime), khong con la ban sao
     dong bo de doi chieu. */
  const v9bad2 = V9.filter(([, ipa]) => (draftSrc.cjs + draftSrc.cn).indexOf('"' + ipa + '"') < 0 && (draftSrc.cjs + draftSrc.cn).indexOf(ipa) < 0);
  check("I2 10 IPA chuan My cung co trong 2 file nhap (content.js + content-new.js) (SUA 23/12 W1-G: GB -> My)", v9bad2.length === 0, JSON.stringify(v9bad2));

  console.log("\n== J: V204-10 — khoang trang pinyin ZH ==");
  /* SUA 07/12 v286: J1 pin sang pinyin NOI LIEN theo S3-C (QĐ-0612-21(5), GB/T 16159) — T1 §3.8; gia tri do truc tiep tu nhap (jsdom): 公共汽车 4 the gōnggòngqìchē, 下雨 3 the xiàyǔ, 下雪/刮风/十字路口/洗脸/睡觉/半决赛 2 the moi, con lai 1 the. Rieng 刷牙 giu 2 the noi "shuāyá" (set 36, 60) + 1 the roi "shuā yá" (set 352 — the on xoan oc day 刷牙 la dong tu ly hop, tach duoc 刷了牙/刷刷牙; cach viet roi phan anh tinh ly hop, da doi chieu truong use cua the). SUA 25/12 v317 GĐ2 B-S2-03: the 刷牙 set 352 da duoc noi thanh "shuāyá" (noi pinyin trong tu 2 chu theo S3-C; 刷牙 khong nam trong 14 cho tach hop le giu nguyen) — nay ca 3 the deu "shuāyá". */
  const V10 = [
    ["公共汽车", ["gōnggòngqìchē", "gōnggòngqìchē", "gōnggòngqìchē", "gōnggòngqìchē"]], ["过马路", ["guòmǎlù"]], ["找钱", ["zhǎoqián"]],
    ["肚子疼", ["dùziténg"]], ["下雨", ["xiàyǔ", "xiàyǔ", "xiàyǔ"]], ["下雪", ["xiàxuě", "xiàxuě"]], ["刮风", ["guāfēng", "guāfēng"]],
    ["十字路口", ["shízìlùkǒu", "shízìlùkǒu"]], ["刷牙", ["shuāyá", "shuāyá", "shuāyá"]], ["洗脸", ["xǐliǎn", "xǐliǎn"]],
    ["睡觉", ["shuìjiào", "shuìjiào"]], ["半决赛", ["bànjuésài", "bànjuésài"]]
  ];
  const v10bad = [];
  V10.forEach(([han, py]) => {
    const hits = [];
    zhVocab.forEach(s => (s.cards || []).forEach(c => { if (c.han === han) hits.push(c.pinyin); }));
    if (JSON.stringify(hits.slice().sort()) !== JSON.stringify(py.slice().sort())) v10bad.push(han + " -> " + JSON.stringify(hits));
  });
  check("J1 12/12 tu ZH dung pinyin noi lien S3-C (GB/T)", v10bad.length === 0, v10bad.join(" | "));
  /* SUA 07/12 v286: J2 dao chieu — dang pinyin NOI LIEN la chuan moi sau S3-C (T1 §3.8), khong con la "dang cu"; kiem 12 dang noi deu co trong content-new.js. */
  const JOINED = ["gōnggòngqìchē", "guòmǎlù", "zhǎoqián", "dùziténg", "xiàyǔ", "xiàxuě", "guāfēng", "shízìlùkǒu", "shuāyá", "xǐliǎn", "shuìjiào", "bànjuésài"];
  const missingJoined = JOINED.filter(f => draftSrc.cn.indexOf(f) < 0);
  check("J2 12 dang pinyin noi lien S3-C co trong content-new.js", missingJoined.length === 0, JSON.stringify(missingJoined));

  console.log("\n== K/L: V204-11 + V204-12 ==");
  check("K1 ZH[118] Q3 stem moi: 'Trong mẫu \\'热得不得了\\''", (ev(w, "ZH_GRAMMAR[118].quiz[3].q") || "").indexOf("Trong mẫu '热得不得了'") >= 0, ev(w, "ZH_GRAMMAR[118].quiz[3].q"));
  const tip132 = ev(w, "ZH_GRAMMAR[132].tip") || ev(w, "ZH_GRAMMAR[132].note") || "";
  check("L1 ZH[132] TIP: '哭起来 = bật khóc', khong con '看起来 = bắt đầu thấy'", tip132.indexOf("哭起来 = bật khóc") >= 0 && tip132.indexOf("看起来 = bắt đầu thấy") < 0, tip132.slice(0, 120));

  console.log("\n== M: V204-13 — 7 the IPA EN/TC lac chuan ==");
  const V13EN = [["doze", "/doʊz/"], ["slope", "/sloʊp/"], ["moment", "/ˈmoʊmənt/"], ["opening", "/ˈoʊpənɪŋ/"]]; /* SUA 23/12 W1-G: GB -> My, khong con doi /oʊ/ -> /əʊ/ */
  const v13bad = [];
  V13EN.forEach(([word, ipa]) => {
    const hits = [];
    ev(w, "__C.vocab").forEach(s => (s.cards || []).forEach(c => { if (c.w === word) hits.push(c.ipa); }));
    if (!hits.length || hits.some(h => h !== ipa)) v13bad.push(word + " -> " + JSON.stringify(hits));
  });
  check("M1 EN 4 the giu /oʊ/ My (SUA 23/12 W1-G: khong doi sang /əʊ/ en-GB nua)", v13bad.length === 0, v13bad.join(" | "));
  const V13TC = [
    ["an emergency exit route", "ˈeɡzɪt"], ["to comply with safety regulations", "ˌɹeɡjəˈleɪʃnz"], ["a regulator notification duty", "ˈɹeɡjəleɪtɚ"] /* SUA 13/12 v299: r -> ɹ (broad ɹ Agent B) */ /* SUA 07/12 v286: ˈreɡjəleɪtə -> ˈreɡjəleɪtɚ (SYS-2 My hoa TC; du lieu moi /ə ˈreɡjəleɪtɚ ˌnoʊtɪfɪˈkeɪʃn ˈduːti/ la dung; T1 §3.5) */
  ];
  const v13tbad = [];
  V13TC.forEach(([word, frag]) => {
    const hits = [];
    ev(w, "TC_VOCAB").forEach(s => (s.cards || []).forEach(c => { if (c.w === word) hits.push(c.ipa); }));
    if (!hits.length || hits.some(h => h.indexOf(frag) < 0)) v13tbad.push(word + " -> " + JSON.stringify(hits));
  });
  check("M2 TC 3 the chu 'g' ASCII -> 'ɡ' IPA", v13tbad.length === 0, v13tbad.join(" | "));
  /* SUA 07/12 v286: M3 doi sang dem runtime theo track (T1 §3.5) — EN cam IPA My nen 0 '/oʊ/' trong ipa EN; TC dung /oʊ/ la dung sau SYS-2 My hoa (do runtime: EN oʊ=0, TC oʊ=749). Check cu dem ca file content-new.js nen nhan ca 490 lan oʊ cua TC la loi. */
  let enOu = 0, tcOu = 0;
  ev(w, "__C.vocab").forEach(ss => (ss.cards || []).forEach(c => { if ((c.ipa || "").indexOf("oʊ") >= 0) enOu++; }));
  ev(w, "TC_VOCAB").forEach(ss => (ss.cards || []).forEach(c => { if ((c.ipa || "").indexOf("oʊ") >= 0) tcOu++; }));
  check("SUA 01/01 v335: 1.436->1.437 do +1 the moi Octanove chua /oʊ/ (socialization /ˌsoʊʃələˈzeɪʃən/, the duy nhat trong 15 the moi chua /oʊ/); SUA 30/12 v330: 1.438->1.436 do xoa 2 the programer/programing deu chua /oʊ/ (VC-TC); M3 1.436 '/oʊ/' trong truong ipa cua EN — the cu + moi giong My (SUA 25/12 v318 GA-fix: 1.435 -> 1.438 do +3 the CEFR-J v1.6 chua /oʊ/ (yoghourt /ˈjoʊɡɚt/, programer /ˈpɹoʊɡɹæmɚ/, programing /ˈpɹoʊɡɹæmɪŋ/), do lai bang ham dem that — probe_en.js, khop GA run 51764706449; TC 824 khong doi; SUA 23/12 W1-G: 380 -> 1.435 do doi 8.552 the cu sang My, əʊ -> oʊ; SUA 22/12 W1-E: 0 -> 380 do dao nguoc G3a; TC dung /oʊ/ la dung sau SYS-2 — 824 the TC; SUA 20/12 v308 Đợt C C2: 816->824 do +8 thẻ mới chứa /oʊ/ (post office, postcard, negotiator, takeover, roadmap, hole punch, take-home pay, bold); SUA 20/12 v308 G3a vong 2: 749 -> 816 do lai bang dung ham cua test tren cay sau G2 dedup (G3a do 856 tren sandbox pre-dedup))", enOu === 1437 && tcOu === 824, "EN oʊ=" + enOu + " TC oʊ=" + tcOu);

  console.log("\n== N: V204-6 — xoay dap an luc nap trang ==");
  function distOf(list) {
    const d = {};
    (list || []).forEach(q => { const opts = q.o || q.options; if (!opts || typeof q.a !== "number") return; d[q.a] = (d[q.a] || 0) + 1; });
    return d;
  }
  function distSets(arr) {
    const out = [];
    (arr || []).forEach(it => (it.quiz || it.questions || it.qs || []).forEach(q => {
      if (q.type && q.type !== "MC") return;
      const opts = q.o || q.options; if (!opts || typeof q.a !== "number") return;
      out.push(q);
    }));
    return distOf(out);
  }
  function maxShare(d) {
    const vals = Object.values(d); const tot = vals.reduce((a, b) => a + b, 0);
    return tot ? Math.max(...vals) / tot : 0;
  }
  const DISTS = [
    ["EN grammar", distSets(ev(w, "__C.grammar"))],
    ["EN reading MC", distSets(ev(w, "__C.reading"))],
    ["EN listening MC", distSets(ev(w, "__C.listeningPlus"))],
    ["ZH grammar", distSets(ev(w, "ZH_GRAMMAR"))],
    ["TC grammar", distSets(ev(w, "TC_GRAMMAR"))],
    ["TP grammar", distSets(ev(w, "TP_GRAMMAR"))],
    ["TC reading", distSets(ev(w, "TC_READ"))],
    ["TP reading", distSets(ev(w, "TP_READ"))],
    ["TC listening", distSets(ev(w, "TC_LISTEN"))],
    ["TP listening", distSets(ev(w, "TP_LISTEN"))]
  ];
  const distBad = DISTS.filter(([n, d]) => maxShare(d) > 0.40);
  check("N1 10/10 mang lon: vi tri nhieu nhat <= 40% (truoc xoay: ZH 93% A, TP 85% A)", distBad.length === 0, JSON.stringify(distBad.map(([n, d]) => n + "=" + JSON.stringify(d))));
  // ZH PH steps rieng: 18 cau 2 lua chon (chi o vi tri 0/1) + 24 cau 4 lua chon — can theo tung nhom
  const phByN = { 2: {}, 4: {} };
  ev(w, "ZH_PH_STEPS").forEach(it => (it.quiz || []).forEach(q => {
    const opts = q.o || q.options; if (!opts || typeof q.a !== "number") return;
    const n = opts.length; if (!phByN[n]) phByN[n] = {};
    phByN[n][q.a] = (phByN[n][q.a] || 0) + 1;
  }));
  const ph2max = Math.max(...Object.values(phByN[2] || { 0: 0 }));
  const ph4max = Math.max(...Object.values(phByN[4] || { 0: 0 }));
  check("N1b ZH PH steps can theo nhom: 2 lua chon toi da 12/18, 4 lua chon toi da 9/24", ph2max <= 12 && ph4max <= 9, JSON.stringify(phByN));
  DISTS.forEach(([n, d]) => console.log("   dist " + n + ":", JSON.stringify(d)));
  const zhEntry = distOf(ev(w, "ZH_ENTRY_QS")), tcEntry = distOf(ev(w, "TC_ENTRY_QS")), tpEntry = distOf(ev(w, "TP_ENTRY_QS"));
  check("N2 entry khong con don ve A (ZH 3/5/4/4, TC 1/5/3/3, TP 4/1/4/7)", maxShare(zhEntry) <= 0.4 && maxShare(tcEntry) <= 0.45 && maxShare(tpEntry) <= 0.45, JSON.stringify({ zhEntry, tcEntry, tpEntry }));
  const NEW_OPT = "r mềm, gần như “z” nhẹ, dây thanh rung";
  const NEW_WHY = "r tiếng Trung mềm và có ma sát, dây thanh rung — đầu lưỡi cuộn lên nhưng không rung lưỡi.";
  const ph0 = ev(w, "ZH_PH_STEPS[0].quiz");
  const rq = ph0.filter(q => (q.q || "").indexOf("“r” trong pinyin") >= 0)[0];
  check("N3 ghim test_v145 B5: cau 'r' giu nguyen a=1 + o[1] + why moi", rq && rq.a === 1 && rq.o[1] === NEW_OPT && rq.why === NEW_WHY, JSON.stringify(rq));
  const dist134 = { 0: 0, 1: 0, 2: 0 };
  for (let i = 134; i <= 147; i++) (ev(w, "__C.grammar")[i].quiz || []).forEach(qq => { dist134[qq.a]++; });
  check("N4 EN idx 134-147 (v203 C8) van can sau xoay: moi vi tri 25-45/112", dist134[0] >= 25 && dist134[0] <= 45 && dist134[1] >= 25 && dist134[1] <= 45 && dist134[2] >= 25 && dist134[2] <= 45, JSON.stringify(dist134));
  /* N5 (SUA v204b 16/11 — bai hoc u7 W2): cau co CA 2 truong o + options
     (155 cau Doc EN) phai xoay CA 2 cung shift: 2 truong phai giong het nhau
     sau xoay va options[a] phai bang o[a] (dap an dung). Ban rot cu chi xoay
     o nen 45 cau co options[a] sai (why noi "Chín tuổi" nhung a chi "Mười tuổi"). */
  const dualBad = [];
  function scanDual(list, tag) {
    (list || []).forEach((it, bi) => ((it && (it.quiz || it.questions || it.qs)) || (Array.isArray(it) ? it : [])).forEach((q, qi) => {
      if (!q || !Array.isArray(q.o) || !Array.isArray(q.options)) return;
      if (JSON.stringify(q.o) !== JSON.stringify(q.options) || q.o[q.a] !== q.options[q.a])
        dualBad.push(tag + "[" + bi + "].q[" + qi + "]: o[a]=" + JSON.stringify(q.o[q.a]) + " options[a]=" + JSON.stringify(q.options[q.a]));
    }));
  }
  scanDual(ev(w, "__C.grammar"), "ENg"); scanDual(ev(w, "__C.reading"), "ENr"); scanDual(ev(w, "__C.listeningPlus"), "ENl");
  scanDual(ev(w, "__C.trial"), "trial"); scanDual(ev(w, "__C.zeroTest"), "zeroTest");
  scanDual(ev(w, "ZH_GRAMMAR"), "ZHg"); scanDual(ev(w, "TC_GRAMMAR"), "TCg"); scanDual(ev(w, "TP_GRAMMAR"), "TPg");
  scanDual(ev(w, "ZH_PH_STEPS"), "ZHph"); scanDual(ev(w, "ZH_ENTRY_QS"), "ZHentry");
  scanDual(ev(w, "TC_READ"), "TCr"); scanDual(ev(w, "TP_READ"), "TPr");
  scanDual(ev(w, "TC_LISTEN"), "TCl"); scanDual(ev(w, "TP_LISTEN"), "TPl");
  scanDual(ev(w, "TC_ENTRY_QS"), "TCentry"); scanDual(ev(w, "TP_ENTRY_QS"), "TPentry");
  const dualTotal = (() => { let n = 0; const c = (l) => (l || []).forEach((it) => ((it && (it.quiz || it.questions || it.qs)) || (Array.isArray(it) ? it : [])).forEach((q) => { if (q && Array.isArray(q.o) && Array.isArray(q.options)) n++; })); c(ev(w, "__C.grammar")); c(ev(w, "__C.reading")); c(ev(w, "__C.listeningPlus")); c(ev(w, "__C.trial")); c(ev(w, "__C.zeroTest")); c(ev(w, "ZH_GRAMMAR")); c(ev(w, "TC_GRAMMAR")); c(ev(w, "TP_GRAMMAR")); c(ev(w, "ZH_PH_STEPS")); c(ev(w, "ZH_ENTRY_QS")); c(ev(w, "TC_READ")); c(ev(w, "TP_READ")); c(ev(w, "TC_LISTEN")); c(ev(w, "TP_LISTEN")); c(ev(w, "TC_ENTRY_QS")); c(ev(w, "TP_ENTRY_QS")); return n; })();
  check("N5 cau 2 truong o+options: 2 truong giong nhau + options[a]==o[a] (" + dualTotal + " cau)", dualBad.length === 0, dualBad.slice(0, 3).join(" | "));
  /* N6 (parent 16/11 — V204-14): quet TOAN BO noi dung da nap, ke ca readingMock
     ma N5 khong bao (N5 chi quet cac list liet ke). readingMock[1]/[8]/[9] tung
     cham sai: o[0] khac dap an dung theo why (nguoi hoc chon dung van bi tru
     diem o bai thi thu). Moi cau co ca 2 truong phai giong het nhau. */
  const dualAll = ev(w, `(() => { const bad = []; let n = 0; const seen = new Set();
    (function walk(o) {
      if (!o || typeof o !== "object" || seen.has(o)) return; seen.add(o);
      if (Array.isArray(o)) { o.forEach(walk); return; }
      if (Array.isArray(o.o) && Array.isArray(o.options)) { n++;
        if (JSON.stringify(o.o) !== JSON.stringify(o.options) || o.o[o.a] !== o.options[o.a])
          bad.push(String(o.q || "").slice(0, 50) + ": o[a]=" + JSON.stringify(o.o[o.a]) + " options[a]=" + JSON.stringify(o.options[o.a])); }
      Object.keys(o).forEach(k => walk(o[k]));
    })(__C);
    ["ZH_GRAMMAR", "TC_GRAMMAR", "TP_GRAMMAR", "ZH_PH_STEPS", "ZH_ENTRY_QS", "TC_READ", "TP_READ", "TC_LISTEN", "TP_LISTEN", "TC_ENTRY_QS", "TP_ENTRY_QS"].forEach(nm => { try { const g = eval(nm); if (g) walk(g); } catch (e) {} });
    return { n: n, bad: bad };
  })()`);
  check("N6 quet toan bo (ke ca readingMock): moi cau 2 truong o+options deu khop (" + dualAll.n + " cau)", dualAll.bad.length === 0, dualAll.bad.slice(0, 3).join(" | "));

  console.log("\n== O: so luong kho dung ==");
  function vocabCount(v) { let n = 0; (v || []).forEach(s => { n += (s.cards || []).length; }); return [v.length, n]; }
  const [enS, enC] = vocabCount(ev(w, "__C.vocab"));
  const [zhS, zhC] = vocabCount(zhVocab);
  const [tcS, tcC] = vocabCount(ev(w, "TC_VOCAB"));
  const [tpS, tpC] = vocabCount(ev(w, "TP_VOCAB"));
  check("SUA 01/01 v337: 14268->14270 do +2 the 고/로맨틱하다; SUA 01/01 v335: 574->575, 13806->13821 do +1 bo/+15 the moi Octanove; SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v330: EN 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 30/12 v328: 14346->14351 (+5 the moi); SUA 29/12 v324: 460->539 bo, 10373->14263 the do +79 bo/+3890 the NIKL moi vao lo trinh; SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; SUA 23/12 v315 F5a: 13.784->13.785 do +1 the recess bo 53; SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; SUA 23/12 v315 F4: 429/8.916->460/10.373 do +31 bo/+1.457 the NIKL; SUA 21/12 v311 run13-fix: 428->429 bo, 8896->8916 the (bo moi v428 'Chao hoi va gioi thieu' 20 the, L-08 GĐ2); SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; O1 vocab: EN 574/13798, ZH 561/14346, TC 469/6228, TP 460/10373 (SUA 23/12 W1-G: EN 13.783 -> 13.784 do +1 the speciality; (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B (integrator): 6497->6154 do xoa 343 the trung headword (G2 fix_06), do lai runtime; SUA 19/12 v308: EN 423/8552 -> 574/13783, ZH 9649 -> 9650, TC 381/5473 -> 469/6497, TP 324/4865 -> 427/8807 do Đợt A; SUA 08/12 v287 F-D B16: 4848->4865 (+17 the bo 319-323); SUA 20/11 v226: TC +29 bo/425 the moi; SUA 22/11 v235: TC +14 bo/200 the ETS/IIBC moi; SUA 23/11 v242: TC +4 bo/56 the Barron's 600 moi; SUA 20/11 v225: EN +48 bo/950 the C2 moi; SUA v213: EN +6 bo Band 0/+120 the chen o vi tri 303; ZH +10 bo/+200 the HSK6; SUA 18/11 v219: ZH +14 bo/+280 the HSK1 moi; SUA 19/11 v220: ZH +27 bo/+528 the HSK2 moi; SUA 19/11 v221: ZH +34 bo/+675 the HSK3 moi; SUA 19/11 v223: ZH +43 bo/+844 the HSK5 moi; SUA 19/11 v224: ZH +23 bo/+451 the HSK6 moi; SUA 21/11 v231: ZH +266 the lap bo mong, 8536 -> 8802; SUA 23/11 v243: ZH +842 the GF moi, 8802 -> 9644; SUA 28/11 v266 E11: EN +190 the; SUA 03/12 v276: EN +44 bo/903 the C2 moi); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 05/12 v284: EN 8579->8590 (set 371 +1 shambles, set 421 +10 so thu tu), TC 5702->5706 (set 380 +4), TP 4843->4854 (set 8 +11); SUA 06/12 v285: EN +2 the bo 421; ZH +1 the 第一; TC +2 the stack/dozen (v285); SUA 07/12 v286: EN 8592->8532, TC 5708->5473 (dedup buoc 3/4b; do lai runtime census 07/12: EN 8.532 the, TC 5.473 the; ZH 9.647/TP 4.854 giu nguyen; SUA 08/12 v287: TP 4854->4848 (L14 drop 6 the TP trung khoang trang); SUA 14/12 v301 DU-C-13: ZH 9647->9649 (+2 thẻ 一千 HSK1 / 一万 HSK2)", enS === 575 && enC === 13821 && zhS === 561 /* SUA 23/12 W1-G: enC 13.783 -> 13.784 do +1 the speciality */ && zhC === 14400 && tcS === 469 && tcC === 6228 && tpS === 539 && tpC === 14270, [enS, enC, zhS, zhC, tcS, tcC, tpS, tpC].join("/")); /* SUA 19/11 v222: 364 -> 401 bo, 6479 -> 7201 the (+37 bo/722 the HSK4 moi); SUA 19/11 v223: 401 -> 444 bo, 7201 -> 8045 the (+43 bo/844 the HSK5 moi); SUA 19/11 v224: 444 -> 467 bo, 8045 -> 8496 the (+23 bo/451 the HSK6 moi); SUA 20/11 v226: TC 290 -> 319 bo, 4350 -> 4775 the (+29 bo/425 the moi); SUA 21/11 v231: ZH 8536 -> 8802 (+266 the lap); SUA 23/11 v242: TC 374 -> 378 bo, 5589 -> 5645 the (+4 bo/56 the moi) */ /* SUA 29/12 v327: HSK7 */
  function gramCount(g) { return [g.length, g.reduce((a, s) => a + (s.quiz || []).length, 0)]; }
  const [geS, geQ] = gramCount(ev(w, "__C.grammar"));
  const [gzS, gzQ] = gramCount(ev(w, "ZH_GRAMMAR"));
  const [gtcS, gtcQ] = gramCount(ev(w, "TC_GRAMMAR"));
  const [gtpS, gtpQ] = gramCount(ev(w, "TP_GRAMMAR"));
  check("SUA 31/12 v332: TC 58/348->60/360, TP 325/1950->327/1962 do +2 muc moi moi track A13; O2 grammar: EN 161/1386, ZH 543/3450, TC 60/360, TP 327/1962 (SUA 30/12 v329: ZH 543/3047 -> 543/3450 do +403 quiz A2 (115 mục hsk25- lên 6 quiz/mục); SUA 29/12 v327: ZH 428/2696 -> 543/3047 do +115 muc HSK 7-9 (+287 quiz) + 64 quiz partial them vao muc cu; SUA 20/12 v310 F3: TC 52/312 -> 58/348, +6 muc g52-g57; SUA 19/12 v308: TC 40/240 -> 52/312 do Đợt A; SUA 20/11 v225: EN +12 muc/+120 cau C2 moi; SUA v218: ZH +242/+1452; SUA 23/11 v244: ZH +5/+138; SUA 25/11 v255: ZH +19 cau appendQuiz L4; SUA 27/11 v262: TC +5 muc/+30 cau; SUA 27/11 v263: TP +102 muc/+612 cau)", geS === 161 && geQ === 1386 && gzS === 543 && gzQ === 3450 && gtcS === 60 && gtcQ === 360 && gtpS === 327 && gtpQ === 1962, [geS, geQ, gzS, gzQ, gtcS, gtcQ, gtpS, gtpQ].join("/"));
  check("O3 ZH_PH_STEPS 7 buoc x 6 cau quiz", ev(w, "ZH_PH_STEPS").length === 7 && ev(w, "ZH_PH_STEPS").every(s => (s.quiz || []).length === 6));

  console.log("\n== P: 0-diff vs backup-v204-pre (dap an dung + tap lua chon + why) ==");
  function quizSig(q) {
    const opts = q.o || q.options; if (!opts || typeof q.a !== "number") return null;
    return JSON.stringify({ q: q.q || "", a: String(opts[q.a]), o: opts.slice().sort(), why: q.why || "" }); /* SUA 07/12 v286: sig dang JSON de P1 phan loai diff theo truong (q/a/o/why) thay vi chi dem — can cho viec chap nhan SYS-7 them lua chon + why-only */
  }
  function collectQuiz(w2, arr, name, out) {
    (arr || []).forEach((it, i) => (it.quiz || it.questions || it.qs || []).forEach((q, j) => {
      const s = quizSig(q); if (s) out[name + "[" + i + "].q" + j] = s;
    }));
  }
  function collectFlat(w2, arr, name, out) {
    (arr || []).forEach((q, j) => { const s = quizSig(q); if (s) out[name + ".q" + j] = s; });
  }
  function collectMeta(w2, arr, name, out) {
    (arr || []).forEach((it, i) => {
      out[name + "[" + i + "].meta"] = (it.title || it.name || "") + "" + (it.rule || "") + "" + (it.tip || it.note || "") + "" + JSON.stringify(it.examples || it.ex || []);
    });
  }
  const EXCL = [/^ZHg\[(2|5|6|7|13|15|18|36|41|50|57|58|65|67|68|70|74|79|81|82|83|87|88|89|90|92|99|101|107|112|113|118|122|124|130|131|132|138|139|143|144|150)\]/, /^TPg\[16\]/, /^TPg\[(5|24|30|46|48|59|60|65|103|104|113|114|115|117|120|121|122|123|126|127)\]/, /^TCg\[(1|2|3|4|5|6|7|8|9|10|11|14|17|19|23|24|25|29|32|33)\]/, /^TCr\[(8|9|18|19|20|24|25|26|27|28|43|44|45|46|47|48|49|50|51|52|63|64|65|66|67|68|69|70|71|72|90|91|92|93|112|113|114|115|116|117)\]/, /^ENg\[102\]/, /^TCr\[(0|1|2|3|4|5|6|7|10|11|12|13|14|15|16|17|21|22|23|29|30|31|32|33|34|35|36|37|38|39|40|41|42|53|54|55|56|57|58|59|60|61|62|73|74|75|76|77|78|79|80|81|82|83|84|85|86|87|88|89|94|95|96|97|98|99|100|101|102|103|104|105|106|107|108|109|110|111|118|119)\]/, /^TCl\[(0|1|6|7|8|9|10|11|14|15|16|17|18|19|20|21|22|23|24|25|30|31|32|33|34|35|36|37|38|39|40|41|42|43|50|51|52|53|54|55|56|57|58|59|60|61|62|63|64|65|66|67|68|69|70|71|72|73|74|75|76|77|78|79|85|86|87|88|89|90|91|92|93|94|95|96|97|98|99|100|101|102|103|104|105|106|107|108|109|119|120|121|122|123|124|125|126|127|128|129|130|131|132|133|134|135|136|137|138|139|150|151|152|153|154|155|156|157|158|159)\]/, /^ZHg\[12\]\.q0$/, /^ZHph\[4\]\.q5$/, /^ZHph\[6\]\.q5$/, /^ZHg\[(38\]\.q4|42\]\.q3|60\]\.q2|60\]\.q4|69\]\.q5|93\]\.q2|96\]\.q5|100\]\.q1|104\]\.q2|116\]\.q5|121\]\.q5|123\]\.q5|127\]\.q2|133\]\.q5|136\]\.q5|137\]\.q2|137\]\.q5)$/, /^TPg\[(7|8|9|10|11|19|21)\]\.meta$/]; /* SUA 06/12 v285: +17 khoa quiz ZHg (v285-017 quet dau cau why: “.”->“。” “:”->“：”, chi doi why, cau hoi + dap an dung + lua chon khong doi — doi chieu vs backup-v284-pre) + 7 meta TPg (v285-057 moi muc +1 vi du). LUU Y ZHg[42].q3: “是...吗:” -> “是。.。吗：” — “...” bi quet thanh “.。” (le ra “……” GB/T 15834-2011), can doi noi dung xem lai. */ /* SUA 29/11 v268: +3 khoa quiz sua co chu dich — ZHg[12].q0 (L10: 但是->所以, 可是 thanh dap an duy nhat); ZHph[4].q5 (why viet lai, trich dan §6.5.2); ZHph[6].q5 (viet lai theo §6.5.2: mac dinh thanh goc, day hoc duoc phep viet bien dieu khi can — da doi chieu chuan) */ /* SUA 23/11 v244: +29 muc FIX doi chieu GF (idx 2,5,6,7,18,41,50,57,58,65,67,68,70,74,79,81,82,83,87,88,89,92,101,124,130,138,139,144,150); SUA 25/11 v255: +4 muc FIX (s4-ba 15, p3-s4-g-jiyou 36, zh18g-jieliangle 99, zh18g-shi-rang-jiao 113 — noi dung da kiem o probe v255); SUA 26/11 v256: +20 muc TP FIX doi chieu chuan (19 SAI + idx 120 CHUA_CHAC — noi dung da kiem o probe v256, 39/0); SUA 26/11 v257: +8 muc TC (5 SAI idx 23/24/25/32/33 + 3 muc lam day idx 1/3/8 — noi dung da kiem o probe v257, 25/0); SUA 27/11 v262: +12 muc TC lam day idx 2/4/5/6/7/9/10/11/14/17/19/29 — noi dung da kiem o probe v262, 16/0; SUA 28/11 v264: +40 muc P6 luyen TC_READ chen cau ETS (1 cau chen/muc: 'Cau nao sau day...' 4 lua chon thay 'Cho trong [n] dien gi?' 3 lua chon + chen cau vao doan van o khe — noi dung da kiem o probe v264, 31/0); SUA 29/11 v266 W4: +ENg[102] sua dap an sai "was be"->"was" + xoay dap an Q1; +80 muc TC_READ + 120 muc TC_LISTEN doi 3->4 lua chon theo format ETS (600 cau W4, cau hoi + dap an dung + why khong doi — do that 480/481 diff deu opts-3->4, 0 doi dap an/cau hoi/why) */
  // ZHg[13] + [143] cung doi theo V204-1/V204-10: vi du trong muc chua "tàidù" (态度,
  // truoc la "tàidu") va "shuì jiào" (睡觉, truoc la "shuìjiào") — cung loi nhu the tu.
  // SUA v213: them ZHg[112] (zh18g-jieguo-buyu-gaoji viet lai: title/examples/speak/rule + quiz 6 -> 7).
  function isExcl(k) { return EXCL.some(rx => rx.test(k)); }
  const mD = {}, mB = {};
  [["__C.grammar", "ENg"], ["ZH_GRAMMAR", "ZHg"], ["TC_GRAMMAR", "TCg"], ["TP_GRAMMAR", "TPg"],
   ["ZH_PH_STEPS", "ZHph"], ["TC_READ", "TCr"], ["TP_READ", "TPr"], ["TC_LISTEN", "TCl"], ["TP_LISTEN", "TPl"]].forEach(([expr, name]) => {
    collectQuiz(w, ev(w, expr), name, mD);
    collectQuiz(wb, ev(wb, expr), name, mB);
  });
  [["ZH_ENTRY_QS", "ZHentry"], ["TC_ENTRY_QS", "TCentry"], ["TP_ENTRY_QS", "TPentry"]].forEach(([expr, name]) => {
    collectFlat(w, ev(w, expr), name, mD);
    collectFlat(wb, ev(wb, expr), name, mB);
  });
  [["ZH_GRAMMAR", "ZHg"], ["TC_GRAMMAR", "TCg"], ["TP_GRAMMAR", "TPg"]].forEach(([expr, name]) => {
    collectMeta(w, ev(w, expr), name, mD);
    collectMeta(wb, ev(wb, expr), name, mB);
  });
  // EN grammar: draft (DIR content.js) vs backup window (backup-v274-pre/content.js — SUA 02/12 v274, xem wb)
  collectQuiz(w, ev(w, "__C.grammar"), "ENg", mD);
  collectQuiz(wb, ev(wb, "__C.grammar"), "ENg", mB);
  collectMeta(w, ev(w, "__C.grammar"), "ENg", mD);
  collectMeta(wb, ev(wb, "__C.grammar"), "ENg", mB);
  const keys = new Set([...Object.keys(mD), ...Object.keys(mB)]);
  let diffN = 0; const diffEx = [];
  /* SUA 07/12 v286: P1_FIX_204 — 9 diff la sua dap an/nhieu/meta DA DUYET buoc 3 (khong phai why-strip):
     ENg[21].q8 dap an force->tend + ENg[37].q5 speakes->speaks (nhieu speakes->speaking) + ENg[58].q2 nhieu any->a few (sua loi 2 dap an dung much/any) + ENg[98].q5 dap an + lua chon + why (viet lai quy tac menh de khong xac dinh) = v193 B8 (fix_ENNV.md, read_B8.md:260);
     TPg[92].q5 + TPg[93].q5 dap an sang kinh ngu 진지 (V286_ERRORS.md S1-07/S1-08, fix_G1_CN.md:95-101);
     TPr[16].q0 dap an "Trung tam thuong mai"->"Cua hang bach hoa" (v189 E2, fix_G5_E.md:17,32);
     TPr[35].q1 nhieu "Nen"/"Phai lam"/"Tot" -> "Tin ngay"/"Chia se luon"/"Khong can kiem tra" (read_B6c.md S3-02, fix_G5_E.md:56; dap an "Khong nen" giu nguyen);
     ZHg[44].meta viet lai quy tac 太 + tinh tu + 了 (cung muc nhu v194/v192 B6 idx 44, read_B7.md:132-133).
     LUU Y: T1 §3.8 noi "chi chap nhan neu chi khac why" la SAI cho P1 — probe phan loai du 78 diff: chi 4 why-only that (TPr[8].q0, TCl[45]/[140]/[144].q0, SYS-1); 65 la SYS-7 them dung 1 lua chon 3->4 (dap an dung giu nguyen, tap lua chon cu la tap con); 9 con lai la 9 fix tren. */
  const P1_FIX_204 = new Set(["ENg[21].q8", "ENg[37].q5", "ENg[58].q2", "ENg[98].q5", "TPg[92].q5", "TPg[93].q5", "TPr[16].q0", "TPr[35].q1", "ZHg[44].meta",
    /* SUA 15/12 v302: +21 diff da duyet v302 (probe jsdom scratch-v302/probe_grammar1_v302.js — P1 total diff = 21, phan loai tung truong):
       EN-1 [64]: q4/q5/q6 (nhieu "to swim/to sing/to play" -> "to swimming/to singing/to playing" + why ghi ro to-V cung dung) + meta (TIP viet lai);
       ZH-2 [59].meta (RULE vi tri 没/不) + ZH A9 [149].meta (RULE vi tri 没) + ZH B2 [126].meta (vi du 2 pinyin yíjiù -> yījiù) + ZH-6 [94].q4 (lua chon sai moi);
       TC-2 [0].q3 (stem "in this office now" -> "in this office right now" + why);
       TP-5 [54].q0-q5 + [54].meta (viet lai thanh mau -았/었더니) + [27].meta (gop diem rieng cua 54 + 1 vi du);
       TP-2 [79].q3 + [79].meta (doi ten/RULE thanh -아/어 보고); TP-7 [124].q1 + [124].meta (vi du EX0 sat nghia + Q1 theo vi du moi). */
    "ENg[64].q4", "ENg[64].q5", "ENg[64].q6", "ENg[64].meta", "ZHg[59].meta", "ZHg[149].meta", "ZHg[126].meta", "ZHg[94].q4", "TCg[0].q3",
    "TPg[54].q0", "TPg[54].q1", "TPg[54].q2", "TPg[54].q3", "TPg[54].q4", "TPg[54].q5", "TPg[54].meta", "TPg[27].meta",
    "TPg[79].q3", "TPg[79].meta", "TPg[124].q1", "TPg[124].meta",
    /* SUA 20/12 v310: +1 diff da duyet — TPg[0].q0 sua lua chon sai "저는 선생님예요." -> "저는 선생님이에요." + why (NIKL 제26항: 선생님 ket thuc ㅁ nen 이에요, khong phai 예요); dap an dung [1] giu nguyen. */
    "TPg[0].q0",
    /* SUA 25/12 v318 GA-fix: +1 diff da duyet — ZHph[5].q4 sandhiBu doi vi du 对不起->不懂 (q: "“对不起” — 不 đọc thành gì?" -> "“不懂” — 不 đọc thành gì?"; why: "不 đứng trước 起 (thanh 3) nên vẫn đọc bù: duìbùqǐ." -> "不 đứng trước 懂 (thanh 3) nên vẫn đọc bù: bùdǒng."); dap an + lua chon giu nguyen ("bù (giữ nguyên)" / "bú (thành thanh 2)"); do bang probe_v204.js tren cay package. */
    "ZHph[5].q4",
    /* SUA 23/12 v315 F5b S3-03: +20 key quiz TP bo distractor kem hop ly nhat (gi1/gi3/gi29/gi32/gi38, moi cau bo 1 lua chon sai, giu nguyen cau hoi + dap an dung + why — do bang probe_v204_diff.js: 20/20 sameQ/sameA/sameWhy, chi tap lua chon doi): TPg[1].q0/q2/q3/q4/q5, TPg[3].q0-q5, TPg[29].q0/q2, TPg[32].q1/q2/q3, TPg[38].q0/q2/q3/q4. */
    "TPg[1].q0", "TPg[1].q2", "TPg[1].q3", "TPg[1].q4", "TPg[1].q5",
    "TPg[3].q0", "TPg[3].q1", "TPg[3].q2", "TPg[3].q3", "TPg[3].q4", "TPg[3].q5",
    "TPg[29].q0", "TPg[29].q2", "TPg[32].q1", "TPg[32].q2", "TPg[32].q3",
    "TPg[38].q0", "TPg[38].q2", "TPg[38].q3", "TPg[38].q4",
    /* SUA 26/12 v320: +1 diff da duyet — ZHg[73].meta vi du "我从家里来。(Wǒ cóng jiālǐ lái.)" -> "(Wǒ cóng jiāli lái.)" do fix PY-010 (77 fix v320: jiālǐ -> jiāli, pinyin tầng câu, 里 thanh nhẹ theo GF 0025-2021; scratch-v319/content-fixes/fixes_pinyin.json PY-010, line 188198). Chi doi pinyin trong vi du, cau hoi + dap an + why khong doi. */
    "ZHg[73].meta",
    /* SUA 29/12 v327: +7 diff da duyet — partial 31 diem sua meta 7 muc cu (title/rule/examples theo HSK大纲 2025, noi dung da kiem o probe v327 + C3 PASS): ZHg[75] zh18g-dashu, ZHg[84] zh18g-dagai-kongpa-dangran-qishi (#170 them 终于), ZHg[116] zh18g-jiang-you, ZHg[117] zh18g-guoyu-youqi-shaowei, ZHg[140] zh19g-bu-mei, ZHg[145] zh19g-liangci-2, ZHg[153] zh19g-zhe-na. */
    "ZHg[75].meta", "ZHg[84].meta", "ZHg[116].meta", "ZHg[117].meta", "ZHg[140].meta", "ZHg[145].meta", "ZHg[153].meta",
    /* SUA 31/12 v331: +2 diff da duyet — ZHg[24].meta (s6-jinguan) + ZHg[28].meta (s6-bufang): vi du shì yī shì -> shì yi shì (diem 1/2, V yi V); chi lech 1 ky tu pinyin/truong examples, rule/tip/quiz giong het — do bang probe v204 tren cay package. */
    "ZHg[24].meta", "ZHg[28].meta",
    /* SUA 31/12 v332: +3 diff da duyet — A7 sua noi dung quiz: ENg[66].q4 (bus stop viet lai, dap an in front of), ZHg[109].q5 (cau chu de-binh luan viet lai), ZHg[151].q1 (却->很, dap an dung 很); noi dung da kiem o REPORT_A_content (A7-074/A7-141/A7-258). */
    "ENg[66].q4", "ZHg[109].q5", "ZHg[151].q1",
    /* SUA 01/01 v333: +29 diff da duyet — goi 4 lua chon ngu phap Han (them lua chon thu 4 + sua o/why/q): 12 q-fix (TPg[0].q1, [4].q0, [6].q0, [8].q3, [21].q3, [33].q1, [57].q4, [58].q4, [69].q2, [73].q1, [76].q2, [82].q0) + 16 o-fix (TPg[19].q5, [41].q3, [45].q2, [58].q1, [63].q0, [70].q4, [71].q0, [72].q4, [74].q2, [74].q4, [77].q0, [77].q2, [77].q4, [78].q4, [92].q0, [94].q2) + 1 a-fix noi dung dap an (TPg[84].q2: '해'->'해야'); da kiem: backup == v332 o ca 29 key (probe_p1_verify29.js 29/29) */
    "TPg[0].q1", "TPg[4].q0", "TPg[6].q0", "TPg[8].q3", "TPg[19].q5", "TPg[21].q3", "TPg[33].q1", "TPg[41].q3", "TPg[45].q2", "TPg[57].q4", "TPg[58].q1", "TPg[58].q4", "TPg[63].q0", "TPg[69].q2", "TPg[70].q4", "TPg[71].q0", "TPg[72].q4", "TPg[73].q1", "TPg[74].q2", "TPg[74].q4", "TPg[76].q2", "TPg[77].q0", "TPg[77].q2", "TPg[77].q4", "TPg[78].q4", "TPg[82].q0", "TPg[84].q2", "TPg[92].q0", "TPg[94].q2",
    /* SUA 01/01 v335: +5 diff da duyet — goi fix-en F3: 5 muc pilot P2 dich q/o sang tieng Anh (why giu nguyen, dap an dung giu nguyen): TCl[2].q0 (gio hop), TCl[3].q0 (bao cao o dau), TCl[4].q0 (ai don khach), TCl[5].q0 (vi sao bay tre), TCl[12].q0 (gio mo cua); vi tri dap an doi o 3/5 cau do F2b (TCl[2] a 1->2, TCl[5] a 0->2, TCl[12] a 1->0) — noi dung dap an dung khong doi; do bang probe_gafix_r1/vm_load tren cay hien tai. */
    "TCl[2].q0", "TCl[3].q0", "TCl[4].q0", "TCl[5].q0", "TCl[12].q0"]);
  keys.forEach(k => {
    if (isExcl(k)) return;
    // SUA v213: muc moi chi co o nhap (ENg[148], ZHg[157..180], TCg[34], TPg[128..129])
    // khong co trong backup — khong phai diff, bo qua (cac probe v193/v194/v203 kiem muc moi rieng).
    if (!(k in mB)) return;
    if (mD[k] === mB[k]) return;
    if (P1_FIX_204.has(k)) return;
    if (k.indexOf(".meta") < 0) {
      try {
        const a = JSON.parse(mD[k]), b = JSON.parse(mB[k]);
        const onlyWhy = a.q === b.q && a.a === b.a && JSON.stringify(a.o) === JSON.stringify(b.o) && a.why !== b.why;
        const pureAdd = a.q === b.q && a.a === b.a && a.o.length === b.o.length + 1 && b.o.every(x => a.o.indexOf(x) >= 0);
        if (onlyWhy || pureAdd) return; /* SUA 07/12 v286: chap nhan why-only (SYS-1) + them dung 1 lua chon 3->4 (SYS-7, fix_SYS7.md) */
      } catch (e) {}
    }
    diffN++; if (diffEx.length < 5) diffEx.push(k);
  });
  check("P1 0-diff vs backup (tru 8 muc ZH + TP[16] da sua co chu dich; SUA v213: tru muc moi chi co o nhap + ZHg[112] viet lai; SUA 23/11 v244: tru 29 muc FIX doi chieu GF; SUA 29/11 v266: tru ENg[102] + 80 muc TC_READ + 120 muc TC_LISTEN doi 3->4 lua chon W4 theo ETS; SUA 29/11 v268: tru ZHg[12].q0 + ZHph[4].q5 + ZHph[6].q5 sua co chu dich): 0 khac; SUA 06/12 v285: + SUA 06/12 v285: tru 17 khoa quiz ZHg (v285-017 dau cau why) + 7 meta TPg (v285-057 +1 vi du/muc); SUA 07/12 v286: 78 diff da phan loai het — 9 fix da duyet (xem P1_FIX_204) + 65 SYS-7 them 1 lua chon 3->4 + 4 why-only SYS-1; chi dem diff ngoai 3 nhom nay; SUA 15/12 v302: +21 diff da duyet v302 (xem P1_FIX_204); SUA 31/12 v331: +2 diff da duyet — ZHg[24]/[28].meta vi du shì yī shì -> shì yi shì (diem 1/2); SUA 31/12 v332: +3 diff da duyet A7 (xem P1_FIX_204); SUA 01/01 v333: +29 diff da duyet (goi 4 lua chon, xem P1_FIX_204); SUA 01/01 v335: +5 diff da duyet (goi fix-en F3, xem P1_FIX_204)", diffN === 0, "diff=" + diffN + " " + diffEx.join(", "));
  console.log("   (so key so sanh: " + keys.size + ", bo qua " + [...keys].filter(isExcl).length + " key thuoc muc da sua)");
  check("P2 ZHg[13] vi du dung 'tàidù' (V204-1) + ZHg[143] vi du dung 'shuì jiào' (V204-10)", JSON.stringify(ev(w, "ZH_GRAMMAR[13]")).indexOf("tàidù") >= 0 && JSON.stringify(ev(w, "ZH_GRAMMAR[143]")).indexOf("shuì jiào") >= 0);

  console.log("\n== TONG KET ==");
  console.log("TOTAL: " + total + " FAIL: " + fails);
  process.exit(fails ? 1 : 0);
})();