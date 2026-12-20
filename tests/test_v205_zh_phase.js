/* v205: THIET KE LAI PHAN BO VONG PHA ZH (vong ti le).
   Vong cu (round-robin 1 buoc/loai + rai tu vung truoc moi buoc ky nang) gay
   duoi ngu phap dai (chang 4: 24 buoc G lien tiep) + het tu vung tu giua
   chang (gap 33-64 buoc khong tu vung). Vong moi: R = so muc ngu phap,
   moi vong 1 ngu phap; ky nang khac + tu vung chia deu theo phan du lon nhat.
   Kiem: tong buoc + so luong tung loai + tap buoc khong doi; thu tu trong
   cung loai khong doi; maxRun <= 5, badWin10 = 0, duoi G <= 2, gap V rut ngan;
   mo dau VVV + G3; I1/I2/I3; cache v205.
   SUA v213: +24 muc ngu phap ZH (P2-8 12 muc + P2-9 12 muc) + 10 bo tu vung
   HSK6 (bo 91-100): tong buoc chang 2-6 = 86/107/134/156/175; maxRun moi
   3/3/3/3/3/4; tap buoc CHI THEM (khong bot, khong doi muc cu); thu tu cu
   giu nguyen, muc moi them O CUOI moi loai. Cac so duoi day la so v213.
   SUA v214 (dot 3): (d) +4 doan Nghe (chang 4/5/6) + 5 bai Viet (chang 4/5/6)
   + (b) +8 bo tu vung HSK6 (bo 281-288): tong buoc = 87/86/107/138/158/186;
   maxRun 3/3/3/3/3/5 (chang 6: 4 -> 5 do +8 bo tu, van <= 5 theo gioi han
   thiet ke v205); khoi (d) DOI VE CUOI content-new.js (xem ghi chu trong code)
   SUA v218: +242 muc ngu phap ZH (423 muc, 424 diem GF0025-2021; chang 1-6:
   +25/+51/+46/+38/+43/+39): tong buoc = 126/164/187/176/201/225; maxRun moi
   3/8/4/3/3/3, duoiG 3/8/4/2/1/1, gapV 8/21/9/6/6/6. QUYET DINH (xem
   AGENT_v218FIX_STATUS.md): phuong phap v205 khong the dat duoi<=2/maxRun<=5
   voi ti le moi (R=48-81 ngu phap so voi loai khac <=13) — mo phong stretch /
   it-vong deu te hon; nen cap nhat pin theo gia tri that, giu nguyen web.
   Thiet ke lai vong pha (merge can bang giu pha) de vao hang doi phuong phap.
   de muc moi dung cuoi moi loai, idx cu giu nguyen.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v205_zh_phase.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { oldIdxOfNew, REMOVED } = require("./scratch-v230/batch230.js"); /* SUA 21/11 v230: doi chieu key chặng theo chi so CU */
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BAK = "/home/hatch/workspace/backup-v204-pre";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

/* SUA v274: don 91 tu trung xoa 96 the EN (content.js 1786->1704) — file content-new.js CU (backup) ap P use/err vao 7 the da xoa ([25,22-25],[26,18-19],[60,19]) se throw "Cannot set properties of undefined (setting 'use')"; guard chi bo qua muc P tro vao the khong ton tai, cac muc khac ap y nhu cu (voi ban hien tai khong co muc nao thieu nen khong doi hanh vi). */
function guardP(src) {
  return src.split("P.forEach(function(r){var c=CONTENT.vocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.vocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=CONTENT.zhVocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.zhVocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TC_VOCAB[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=TC_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TP_VOCAB[r[0]].cards[r[1]];c.col=r[2];c.use=r[3];c.err=r[4];});").join("P.forEach(function(r){var s=TP_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.col=r[2];c.use=r[3];c.err=r[4];}});");
}

function loadWindow(dir) {
  const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = guardP(fs.readFileSync(path.join(dir, "content-new.js"), "utf8"));
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
function maxrun(types) { let best = 0, run = 0, prev = null; for (const t of types) { run = t === prev ? run + 1 : 1; prev = t; best = Math.max(best, run); } return best; }
function badWin10(types) { let n = 0; for (let i = 0; i <= types.length - 10; i++) if (new Set(types.slice(i, i + 10)).size < 2) n++; return n; }
function tailRun(types, kind) { let n = 0; for (let i = types.length - 1; i >= 0 && types[i] === kind; i--) n++; return n; }
function maxGapNoVocab(types) { let best = 0, gap = 0; for (const t of types) { if (t === "zhVocab") { best = Math.max(best, gap); gap = 0; } else gap++; } return Math.max(best, gap); }

const wn = loadWindow(DIR);
const wo = loadWindow(BAK);

/* So lieu do that truoc/sau (xem AGENT_v205_STATUS.md):
   cu: maxRun 10/15/18/24/3/3, badWin 1/6/9/15/0/0, duoiG 10/15/18/24/1/1, gapV 56/64/53/33/1/1
   moi (v205): maxRun 3/3/3/3/4/5, badWin 0, duoiG 1/2/2/1/1/1, gapV 6/13/7/6/6/6
   moi (v213): maxRun 3/3/3/3/3/4 (them ngu phap -> vong ngan hon), badWin 0, duoiG/tailG + gapV khong doi
   moi (v219): chang 1 +14 bo tu vung HSK1 (zhvocab:289-302): tong 126, zhVocab 31, maxRun 3, badWin 0, duoiG 3->2, gapV 8->6; thu tu trong loai giu nguyen, bo moi o cuoi (do that bang probe)
   moi (v220): chang 2 +27 bo tu vung HSK2 (zhvocab:303-329, 528 the): tong 164, zhVocab 37, maxRun 8->3, badWin 0, duoiG 8->3, gapV 21->8; thu tu trong loai giu nguyen, bo moi o cuoi (do that bang probe)
   moi (v221): chang 3 +34 bo tu vung HSK3 (zhvocab:330-363, 675 the): tong 187, zhVocab 59, maxRun 4->3, badWin 0, duoiG 4->2, gapV 9->7; thu tu trong loai giu nguyen, bo moi o cuoi (do that bang probe)
   moi (v222): chang 4 +37 bo tu vung HSK4 (zhvocab:364-400, 722 the): tong 213, zhVocab 87, maxRun 3, badWin 0, duoiG 2->1, gapV 6; thu tu trong loai giu nguyen, bo moi o cuoi (do that bang probe)
   moi (v223): chang 5 +43 bo tu vung HSK5 (zhvocab:401-443, 844 the): tong 244, zhVocab 123, maxRun 3, badWin 0, duoiG 1, gapV 6; thu tu trong loai giu nguyen, bo moi o cuoi (do that bang probe)
   moi (v224): chang 6 +23 bo tu vung HSK6 (zhvocab:444-466, 451 the): tong 248, zhVocab 131, maxRun 3, badWin 0, duoiG 1, gapV 6; thu tu trong loai giu nguyen, bo moi o cuoi (do that bang probe)
   moi (v227): moi chang +1 bo da am (zhvocab:467-472): tong 127/165/188/214/245/249, zhVocab +1/chang; chang 3 gapV 7->6 do bo moi rut ngan khoang khong tu vung dai nhat, cac chang khac gapV khong doi (do that bang probe)
   moi (v244): chang 2 +3 muc ngu phap moi (v244-l2-52/53/54), chang 3 +2 (v244-l3-47/48): tong 167/184, zhGram 84/83, gapV 8->7 / 6->7; thu tu trong loai giu nguyen, muc moi o cuoi (do that bang probe)
   moi (v266 song 3): +1 buoc kiem tra cuoi chang ZH/chang (X1) + 7 bai Doc (Z3) + 2 doan Nghe (Z3) + 7 bai Viet luan (Z8); tong 129/169/186/209/231/259; gapV chang 4/5/6 6->7 (do that bang probe).
   moi (v253): chunkBy -> chunkStretch (muc cuoi cham vong cuoi): duoi G 2/3/2/1/1/1 -> 0 ca 6 chang; maxRun 3, badWin 0, gapV 6/7/7/6/6/6 khong doi; tong buoc + so luong tung loai + thu tu trong loai khong doi (do that bang probe + test_v253_zh_phase.js) */
const EXPECT_TOTAL = { 1: 138, 2: 174, 3: 203, 4: 227, 5: 261, 6: 284 /* SUA 05/12 v284: chang 3 202->203, chang 4 226->227 do +1 doan Nghe moi moi chang */ }; /* SUA 19/12 v308 A1d: chang 1 136->138 do +2 bai chu Han zhRad; SUA 05/12 v283: chang 1 135->136, chang 2 173->174, chang 3 191->202, chang 4 214->226, chang 5 241->261, chang 6 263->284 do V13 + van hoa S4 */ /* SUA 01/12 v270 V13: chang 1 133->135, chang 2 172->173, chang 5 239->241 do +5 bai Doc (2 bai tranh chang 1, 1 bai tranh chang 2, 2 bai HSK5 P1 chang 5) */ /* SUA 01/12 v269: chang 1 132->133 do +1 buoc gateway Pinyin dau chang 1 */ /* SUA v268 V13+L11: +3/+0/+2/+2/+5/+4 buoc Doc/Noi/Nhap vai moi */ /* SUA 29/11 v266 W6: +3 buoc van hoa/chang 2-5 (1 Doc + 1 Noi + 1 Role) */ /* SUA 28/11 v266: +1 buoc kiem tra cuoi chang/chang (X1) + bai Doc/Nghe/Viet moi (Z3/Z8) */
const EXPECT_COUNTS = {
  1: { zhPh: 1, zhRad: 2, zhVocab: 32, zhGram: 48, zhListen: 13, zhRead: 16, zhSpeak: 12, zhRole: 2, zhWrite: 11, zhChapterTest: 1 }, /* SUA 19/12 v308 A1d: +zhRad:2 (2 bai chu Han bo thu + chiet tu); SUA 01/12 v270 V13: zhRead 13->15 do +2 bai tranh chuyen the */ /* SUA 01/12 v269: +zhPh:1 (gateway Pinyin dau chang 1) */ /* SUA v268: zhRead 12->13, zhSpeak 11->12, zhRole 1->2 (L11 s1-cha) */ /* SUA 28/11 v266: zhRead 11->12, +zhChapterTest:1 */
  2: { zhVocab: 37, zhGram: 84, zhListen: 10, zhRead: 14, zhSpeak: 11, zhRole: 7, zhWrite: 10, zhChapterTest: 1 }, /* SUA 01/12 v270 V13: zhRead 12->13 do +1 bai tranh chuyen the */ /* SUA 29/11 v266 W6: +1 Doc/Noi/Role van hoa */ /* SUA 28/11 v266: zhRead 10->11, +zhChapterTest:1 */
  3: { zhVocab: 54, zhGram: 83, zhListen: 21, /* SUA 05/12 v284: zhListen 20->21 do +1 doan Nghe moi v284-hsk3-l-p3-01 */ zhRead: 15, zhSpeak: 11, zhRole: 8, zhWrite: 10, zhChapterTest: 1 }, /* SUA v268: zhRead 12->14 (V13) */ /* SUA 29/11 v266 W6: +1 Doc/Noi/Role van hoa */ /* SUA 28/11 v266: zhRead 10->11, +zhChapterTest:1 */
  4: { zhVocab: 79, zhGram: 76, zhListen: 22, /* SUA 05/12 v284: zhListen 21->22 do +1 doan Nghe moi v284-hsk4-l-p1-03 */ zhRead: 16, zhSpeak: 12, zhRole: 8, zhWrite: 13, zhChapterTest: 1 }, /* SUA v268: zhRead 12->14 (V13) */ /* SUA 29/11 v266 W6: +1 Doc/Noi/Role van hoa */ /* SUA 28/11 v266: zhListen 11->13, zhRead 10->11, +zhChapterTest:1 */
  5: { zhVocab: 108, zhGram: 71, zhListen: 31, zhRead: 19, zhSpeak: 11, zhRole: 7, zhWrite: 13, zhChapterTest: 1 }, /* SUA 01/12 v270 V13: zhRead 17->19 do +2 bai HSK5 P1 */ /* SUA v268: zhRead 12->17 (V13) */ /* SUA 29/11 v266 W6: +1 Doc/Noi/Role van hoa */ /* SUA 28/11 v266: zhRead 10->11, +zhChapterTest:1 */
  6: { zhVocab: 132, zhGram: 66, zhListen: 30, zhRead: 17, zhSpeak: 11, zhRole: 7, zhWrite: 20, zhChapterTest: 1 } /* SUA v268: zhRead 12->14, zhSpeak 10->11, zhRole 6->7 (V13+L11 s6-changcheng) */ /* SUA 28/11 v266: zhRead 10->12, zhWrite 13->20, +zhChapterTest:1 */
};
const EXPECT_MAXRUN = { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3 }; /* SUA 21/11 v230: chang 6 4->3 do gop bot bo tu vung */ /* SUA 19/11 v220: chang 2 8->3 (do that bang probe); SUA 19/11 v221: chang 3 4->3 (do that bang probe) */
/* SUA v213: muc them so voi backup v204-pre (chi them, khong bot).
   zhGram id 157-168 = 12 muc P2-8; 169-180 = 12 muc P2-9; zhvocab:271-280 = 10 bo HSK6 moi (bo 91-100).
   SUA v214: (d) Nghe 63-66 + Viet 65-69 (khoi doi ve cuoi file de idx cu giu nguyen);
   (b) zhvocab:281-288 = 8 bo HSK6 moi. */
const EXPECT_ADDED = {
  1: ["zhChapterTest:1", "zhGram:181", "zhGram:182", "zhGram:183", "zhGram:184", "zhGram:185", "zhGram:186", "zhGram:187", "zhGram:188", "zhGram:189", "zhGram:190", "zhGram:191", "zhGram:192", "zhGram:193", "zhGram:194", "zhGram:195", "zhGram:196", "zhGram:197", "zhGram:198", "zhGram:199", "zhGram:200", "zhGram:201", "zhGram:202", "zhGram:203", "zhGram:204", "zhGram:205", "zhPh:0", "zhRad:0", "zhRad:1", "zhRead:61", "zhRead:78", "zhRead:89", "zhRead:94", "zhRead:95", "zhRole:36", "zhSpeak:65", "zhVocab:zhvocab:289", "zhVocab:zhvocab:290", "zhVocab:zhvocab:291", "zhVocab:zhvocab:292", "zhVocab:zhvocab:293", "zhVocab:zhvocab:294", "zhVocab:zhvocab:295", "zhVocab:zhvocab:296", "zhVocab:zhvocab:297", "zhVocab:zhvocab:298", "zhVocab:zhvocab:299", "zhVocab:zhvocab:300", "zhVocab:zhvocab:301", "zhVocab:zhvocab:302", "zhVocab:zhvocab:467"], /* SUA 28/11 v266: +zhChapterTest:1 + bai Doc/Nghe/Viet moi (Z3/Z8) */
  2: ["zhChapterTest:2", "zhGram:157", "zhGram:158", "zhGram:169", "zhGram:170", "zhGram:171", "zhGram:206", "zhGram:207", "zhGram:208", "zhGram:209", "zhGram:210", "zhGram:211", "zhGram:212", "zhGram:213", "zhGram:214", "zhGram:215", "zhGram:216", "zhGram:217", "zhGram:218", "zhGram:219", "zhGram:220", "zhGram:221", "zhGram:222", "zhGram:223", "zhGram:224", "zhGram:225", "zhGram:226", "zhGram:227", "zhGram:228", "zhGram:229", "zhGram:230", "zhGram:231", "zhGram:232", "zhGram:233", "zhGram:234", "zhGram:235", "zhGram:236", "zhGram:237", "zhGram:238", "zhGram:239", "zhGram:240", "zhGram:241", "zhGram:242", "zhGram:243", "zhGram:244", "zhGram:245", "zhGram:246", "zhGram:247", "zhGram:248", "zhGram:249", "zhGram:250", "zhGram:251", "zhGram:252", "zhGram:253", "zhGram:254", "zhGram:420", "zhGram:421", "zhGram:423", "zhGram:424", "zhGram:425", "zhRead:62", "zhRead:79", "zhRead:85", "zhRead:96", "zhRole:32", "zhSpeak:61", "zhVocab:zhvocab:303", "zhVocab:zhvocab:304", "zhVocab:zhvocab:305", "zhVocab:zhvocab:306", "zhVocab:zhvocab:307", "zhVocab:zhvocab:308", "zhVocab:zhvocab:309", "zhVocab:zhvocab:310", "zhVocab:zhvocab:311", "zhVocab:zhvocab:312", "zhVocab:zhvocab:313", "zhVocab:zhvocab:314", "zhVocab:zhvocab:315", "zhVocab:zhvocab:316", "zhVocab:zhvocab:317", "zhVocab:zhvocab:318", "zhVocab:zhvocab:319", "zhVocab:zhvocab:320", "zhVocab:zhvocab:321", "zhVocab:zhvocab:322", "zhVocab:zhvocab:323", "zhVocab:zhvocab:324", "zhVocab:zhvocab:325", "zhVocab:zhvocab:326", "zhVocab:zhvocab:327", "zhVocab:zhvocab:328", "zhVocab:zhvocab:329", "zhVocab:zhvocab:468"], /* SUA 28/11 v266: +zhChapterTest:2 + bai Doc/Nghe/Viet moi (Z3/Z8) */
  3: ["zhChapterTest:3", "zhGram:159", "zhGram:160", "zhGram:161", "zhGram:162", "zhGram:163", "zhGram:173", "zhGram:174", "zhGram:255", "zhGram:256", "zhGram:257", "zhGram:258", "zhGram:259", "zhGram:260", "zhGram:261", "zhGram:262", "zhGram:263", "zhGram:264", "zhGram:265", "zhGram:266", "zhGram:267", "zhGram:268", "zhGram:269", "zhGram:270", "zhGram:271", "zhGram:272", "zhGram:273", "zhGram:274", "zhGram:275", "zhGram:276", "zhGram:277", "zhGram:278", "zhGram:279", "zhGram:280", "zhGram:281", "zhGram:282", "zhGram:283", "zhGram:284", "zhGram:285", "zhGram:286", "zhGram:287", "zhGram:288", "zhGram:289", "zhGram:290", "zhGram:291", "zhGram:292", "zhGram:293", "zhGram:294", "zhGram:295", "zhGram:296", "zhGram:297", "zhGram:298", "zhGram:299", "zhGram:422", "zhGram:426", "zhGram:427", "zhListen:113", "zhListen:114", "zhListen:115", "zhListen:116", "zhListen:117", "zhListen:118", "zhListen:119", "zhListen:120", "zhListen:121", "zhListen:122", "zhListen:125", "zhRead:63", "zhRead:71", "zhRead:72", "zhRead:80", "zhRead:86", "zhRole:33", "zhSpeak:62", "zhVocab:zhvocab:330", "zhVocab:zhvocab:331", "zhVocab:zhvocab:332", "zhVocab:zhvocab:333", "zhVocab:zhvocab:334", "zhVocab:zhvocab:335", "zhVocab:zhvocab:336", "zhVocab:zhvocab:337", "zhVocab:zhvocab:338", "zhVocab:zhvocab:339", "zhVocab:zhvocab:340", "zhVocab:zhvocab:341", "zhVocab:zhvocab:342", "zhVocab:zhvocab:343", "zhVocab:zhvocab:344", "zhVocab:zhvocab:345", "zhVocab:zhvocab:346", "zhVocab:zhvocab:347", "zhVocab:zhvocab:348", "zhVocab:zhvocab:349", "zhVocab:zhvocab:350", "zhVocab:zhvocab:351", "zhVocab:zhvocab:352", "zhVocab:zhvocab:353", "zhVocab:zhvocab:354", "zhVocab:zhvocab:355", "zhVocab:zhvocab:356", "zhVocab:zhvocab:357", "zhVocab:zhvocab:358", "zhVocab:zhvocab:359", "zhVocab:zhvocab:360", "zhVocab:zhvocab:361", "zhVocab:zhvocab:362", "zhVocab:zhvocab:363", "zhVocab:zhvocab:469"], /* SUA 28/11 v266: +zhChapterTest:3 + bai Doc/Nghe/Viet moi (Z3/Z8) */
  4: ["zhChapterTest:4", "zhGram:164", "zhGram:172", "zhGram:175", "zhGram:178", "zhGram:300", "zhGram:301", "zhGram:302", "zhGram:303", "zhGram:304", "zhGram:305", "zhGram:306", "zhGram:307", "zhGram:308", "zhGram:309", "zhGram:310", "zhGram:311", "zhGram:312", "zhGram:313", "zhGram:314", "zhGram:315", "zhGram:316", "zhGram:317", "zhGram:318", "zhGram:319", "zhGram:320", "zhGram:321", "zhGram:322", "zhGram:323", "zhGram:324", "zhGram:325", "zhGram:326", "zhGram:327", "zhGram:328", "zhGram:329", "zhGram:330", "zhGram:331", "zhGram:332", "zhGram:333", "zhGram:334", "zhGram:335", "zhGram:336", "zhGram:337", "zhListen:105", "zhListen:106", "zhListen:107", "zhListen:108", "zhListen:109", "zhListen:110", "zhListen:111", "zhListen:112", "zhListen:123", "zhListen:124", "zhListen:126", "zhListen:63", "zhRead:64", "zhRead:69", "zhRead:70", "zhRead:81", "zhRead:87", "zhRead:91", "zhRole:34", "zhRole:38", "zhSpeak:63", "zhSpeak:67", "zhVocab:zhvocab:364", "zhVocab:zhvocab:365", "zhVocab:zhvocab:366", "zhVocab:zhvocab:367", "zhVocab:zhvocab:368", "zhVocab:zhvocab:369", "zhVocab:zhvocab:370", "zhVocab:zhvocab:371", "zhVocab:zhvocab:372", "zhVocab:zhvocab:373", "zhVocab:zhvocab:374", "zhVocab:zhvocab:375", "zhVocab:zhvocab:376", "zhVocab:zhvocab:377", "zhVocab:zhvocab:378", "zhVocab:zhvocab:379", "zhVocab:zhvocab:380", "zhVocab:zhvocab:381", "zhVocab:zhvocab:382", "zhVocab:zhvocab:383", "zhVocab:zhvocab:384", "zhVocab:zhvocab:385", "zhVocab:zhvocab:386", "zhVocab:zhvocab:387", "zhVocab:zhvocab:388", "zhVocab:zhvocab:389", "zhVocab:zhvocab:390", "zhVocab:zhvocab:391", "zhVocab:zhvocab:392", "zhVocab:zhvocab:393", "zhVocab:zhvocab:394", "zhVocab:zhvocab:395", "zhVocab:zhvocab:396", "zhVocab:zhvocab:397", "zhVocab:zhvocab:398", "zhVocab:zhvocab:399", "zhVocab:zhvocab:400", "zhVocab:zhvocab:470", "zhWrite:65", "zhWrite:66", "zhWrite:67"], /* SUA 28/11 v266: +zhChapterTest:4 + bai Doc/Nghe/Viet moi (Z3/Z8) */
  5: ["zhChapterTest:5", "zhGram:165", "zhGram:176", "zhGram:177", "zhGram:338", "zhGram:339", "zhGram:340", "zhGram:341", "zhGram:342", "zhGram:343", "zhGram:344", "zhGram:345", "zhGram:346", "zhGram:347", "zhGram:348", "zhGram:349", "zhGram:350", "zhGram:351", "zhGram:352", "zhGram:353", "zhGram:354", "zhGram:355", "zhGram:356", "zhGram:357", "zhGram:358", "zhGram:359", "zhGram:360", "zhGram:361", "zhGram:362", "zhGram:363", "zhGram:364", "zhGram:365", "zhGram:366", "zhGram:367", "zhGram:368", "zhGram:369", "zhGram:370", "zhGram:371", "zhGram:372", "zhGram:373", "zhGram:374", "zhGram:375", "zhGram:376", "zhGram:377", "zhGram:378", "zhGram:379", "zhGram:380", "zhListen:64", "zhListen:67", "zhListen:68", "zhListen:69", "zhListen:70", "zhListen:71", "zhListen:72", "zhListen:73", "zhListen:74", "zhListen:75", "zhListen:76", "zhListen:77", "zhListen:78", "zhListen:79", "zhListen:80", "zhListen:81", "zhListen:82", "zhListen:83", "zhListen:84", "zhListen:85", "zhListen:86", "zhRead:65", "zhRead:73", "zhRead:74", "zhRead:75", "zhRead:76", "zhRead:77", "zhRead:88", "zhRead:92", "zhRead:93", "zhRole:35", "zhSpeak:64", "zhVocab:zhvocab:401", "zhVocab:zhvocab:402", "zhVocab:zhvocab:403", "zhVocab:zhvocab:404", "zhVocab:zhvocab:405", "zhVocab:zhvocab:406", "zhVocab:zhvocab:407", "zhVocab:zhvocab:408", "zhVocab:zhvocab:409", "zhVocab:zhvocab:410", "zhVocab:zhvocab:411", "zhVocab:zhvocab:412", "zhVocab:zhvocab:413", "zhVocab:zhvocab:414", "zhVocab:zhvocab:415", "zhVocab:zhvocab:416", "zhVocab:zhvocab:417", "zhVocab:zhvocab:418", "zhVocab:zhvocab:419", "zhVocab:zhvocab:420", "zhVocab:zhvocab:421", "zhVocab:zhvocab:422", "zhVocab:zhvocab:423", "zhVocab:zhvocab:424", "zhVocab:zhvocab:425", "zhVocab:zhvocab:426", "zhVocab:zhvocab:427", "zhVocab:zhvocab:428", "zhVocab:zhvocab:429", "zhVocab:zhvocab:430", "zhVocab:zhvocab:431", "zhVocab:zhvocab:432", "zhVocab:zhvocab:433", "zhVocab:zhvocab:434", "zhVocab:zhvocab:435", "zhVocab:zhvocab:436", "zhVocab:zhvocab:437", "zhVocab:zhvocab:438", "zhVocab:zhvocab:439", "zhVocab:zhvocab:440", "zhVocab:zhvocab:441", "zhVocab:zhvocab:442", "zhVocab:zhvocab:443", "zhVocab:zhvocab:471", "zhWrite:68"], /* SUA 28/11 v266: +zhChapterTest:5 + bai Doc/Nghe/Viet moi (Z3/Z8) */
  6: ["zhChapterTest:6", "zhGram:166", "zhGram:167", "zhGram:168", "zhGram:179", "zhGram:180", "zhGram:381", "zhGram:382", "zhGram:383", "zhGram:384", "zhGram:385", "zhGram:386", "zhGram:387", "zhGram:388", "zhGram:389", "zhGram:390", "zhGram:391", "zhGram:392", "zhGram:393", "zhGram:394", "zhGram:395", "zhGram:396", "zhGram:397", "zhGram:398", "zhGram:399", "zhGram:400", "zhGram:401", "zhGram:402", "zhGram:403", "zhGram:404", "zhGram:405", "zhGram:406", "zhGram:407", "zhGram:408", "zhGram:409", "zhGram:410", "zhGram:411", "zhGram:412", "zhGram:413", "zhGram:414", "zhGram:415", "zhGram:416", "zhGram:417", "zhGram:418", "zhGram:419", "zhListen:100", "zhListen:101", "zhListen:102", "zhListen:103", "zhListen:104", "zhListen:65", "zhListen:66", "zhListen:87", "zhListen:88", "zhListen:89", "zhListen:90", "zhListen:91", "zhListen:92", "zhListen:93", "zhListen:94", "zhListen:95", "zhListen:96", "zhListen:97", "zhListen:98", "zhListen:99", "zhRead:66", "zhRead:67", "zhRead:68", "zhRead:82", "zhRead:83", "zhRead:84", "zhRead:90", "zhRole:37", "zhSpeak:66", "zhVocab:zhvocab:271", "zhVocab:zhvocab:272", "zhVocab:zhvocab:273", "zhVocab:zhvocab:274", "zhVocab:zhvocab:275", "zhVocab:zhvocab:276", "zhVocab:zhvocab:277", "zhVocab:zhvocab:278", "zhVocab:zhvocab:279", "zhVocab:zhvocab:280", "zhVocab:zhvocab:281", "zhVocab:zhvocab:282", "zhVocab:zhvocab:283", "zhVocab:zhvocab:284", "zhVocab:zhvocab:285", "zhVocab:zhvocab:286", "zhVocab:zhvocab:287", "zhVocab:zhvocab:288", "zhVocab:zhvocab:444", "zhVocab:zhvocab:445", "zhVocab:zhvocab:446", "zhVocab:zhvocab:447", "zhVocab:zhvocab:448", "zhVocab:zhvocab:449", "zhVocab:zhvocab:450", "zhVocab:zhvocab:451", "zhVocab:zhvocab:452", "zhVocab:zhvocab:453", "zhVocab:zhvocab:454", "zhVocab:zhvocab:455", "zhVocab:zhvocab:456", "zhVocab:zhvocab:457", "zhVocab:zhvocab:458", "zhVocab:zhvocab:459", "zhVocab:zhvocab:460", "zhVocab:zhvocab:461", "zhVocab:zhvocab:462", "zhVocab:zhvocab:463", "zhVocab:zhvocab:464", "zhVocab:zhvocab:465", "zhVocab:zhvocab:466", "zhVocab:zhvocab:472", "zhWrite:69", "zhWrite:70", "zhWrite:71", "zhWrite:72", "zhWrite:73", "zhWrite:74", "zhWrite:75", "zhWrite:76"] /* SUA 28/11 v266: +zhChapterTest:6 + bai Doc/Nghe/Viet moi (Z3/Z8) */
};
/* SUA v213: duoi them vao cuoi moi loai (thu tu cu la tien to cua day moi).
   SUA v214: duoi Nghe/Viet/Tu vung cua (d)+(b) — khoi (d) doi ve cuoi file nen
   duoi dung la muc moi o cuoi moi loai. */
const EXPECT_TAIL = {
  1: { zhVocab: ["zhvocab:289", "zhvocab:290", "zhvocab:291", "zhvocab:292", "zhvocab:293", "zhvocab:294", "zhvocab:295", "zhvocab:296", "zhvocab:297", "zhvocab:298", "zhvocab:299", "zhvocab:300", "zhvocab:301", "zhvocab:302", "zhvocab:467"], zhGram: [181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195, 196, 197, 198, 199, 200, 201, 202, 203, 204, 205], zhRead: [61, 78, 89, 94, 95], zhSpeak: [65], zhRole: [36] }, /* SUA v268: +zhRead 82, +zhSpeak 65, +zhRole 36 (L11 s1-cha) */ /* SUA 28/11 v266: +zhRead:[61] */
  2: { zhVocab: ["zhvocab:303", "zhvocab:304", "zhvocab:305", "zhvocab:306", "zhvocab:307", "zhvocab:308", "zhvocab:309", "zhvocab:310", "zhvocab:311", "zhvocab:312", "zhvocab:313", "zhvocab:314", "zhvocab:315", "zhvocab:316", "zhvocab:317", "zhvocab:318", "zhvocab:319", "zhvocab:320", "zhvocab:321", "zhvocab:322", "zhvocab:323", "zhvocab:324", "zhvocab:325", "zhvocab:326", "zhvocab:327", "zhvocab:328", "zhvocab:329", "zhvocab:468"], zhGram: [157, 158, 169, 170, 171, 206, 207, 208, 209, 210, 211, 212, 213, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 225, 226, 227, 228, 229, 230, 231, 232, 233, 234, 235, 236, 237, 238, 239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 252, 253, 254, 420, 421, 423, 424, 425], zhRead: [62, 79, 85, 96], zhSpeak: [61], zhRole: [32] }, /* SUA v268: zhRead 68->78 (V13 renumber) */ /* SUA 28/11 v266: +zhRead:[62] */
  3: { zhVocab: ["zhvocab:330", "zhvocab:331", "zhvocab:332", "zhvocab:333", "zhvocab:334", "zhvocab:335", "zhvocab:336", "zhvocab:337", "zhvocab:338", "zhvocab:339", "zhvocab:340", "zhvocab:341", "zhvocab:342", "zhvocab:343", "zhvocab:344", "zhvocab:345", "zhvocab:346", "zhvocab:347", "zhvocab:348", "zhvocab:349", "zhvocab:350", "zhvocab:351", "zhvocab:352", "zhvocab:353", "zhvocab:354", "zhvocab:355", "zhvocab:356", "zhvocab:357", "zhvocab:358", "zhvocab:359", "zhvocab:360", "zhvocab:361", "zhvocab:362", "zhvocab:363", "zhvocab:469"], zhGram: [159, 160, 161, 162, 163, 173, 174, 255, 256, 257, 258, 259, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269, 270, 271, 272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282, 283, 284, 285, 286, 287, 288, 289, 290, 291, 292, 293, 294, 295, 296, 297, 298, 299, 422, 426, 427], zhListen: [113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 125], zhRead: [63, 71, 72, 80, 86], zhSpeak: [62], zhRole: [33] }, /* SUA v268: +71,72 (V13), 69->79 (renumber) */ /* SUA 28/11 v266: +zhRead:[63] */
  4: { zhVocab: ["zhvocab:364", "zhvocab:365", "zhvocab:366", "zhvocab:367", "zhvocab:368", "zhvocab:369", "zhvocab:370", "zhvocab:371", "zhvocab:372", "zhvocab:373", "zhvocab:374", "zhvocab:375", "zhvocab:376", "zhvocab:377", "zhvocab:378", "zhvocab:379", "zhvocab:380", "zhvocab:381", "zhvocab:382", "zhvocab:383", "zhvocab:384", "zhvocab:385", "zhvocab:386", "zhvocab:387", "zhvocab:388", "zhvocab:389", "zhvocab:390", "zhvocab:391", "zhvocab:392", "zhvocab:393", "zhvocab:394", "zhvocab:395", "zhvocab:396", "zhvocab:397", "zhvocab:398", "zhvocab:399", "zhvocab:400", "zhvocab:470"], zhGram: [164, 172, 175, 178, 300, 301, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311, 312, 313, 314, 315, 316, 317, 318, 319, 320, 321, 322, 323, 324, 325, 326, 327, 328, 329, 330, 331, 332, 333, 334, 335, 336, 337], zhListen: [63, 105, 106, 107, 108, 109, 110, 111, 112, 123, 124, 126], zhRead: [64, 69, 70, 81, 87, 91], zhWrite: [65, 66, 67], zhSpeak: [63, 67], zhRole: [34, 38] }, /* SUA v268: +69 (V13), 70->80 (renumber) */ /* SUA 28/11 v266: +zhListen:[67,68], +zhRead:[64] */
  5: { zhVocab: ["zhvocab:401", "zhvocab:402", "zhvocab:403", "zhvocab:404", "zhvocab:405", "zhvocab:406", "zhvocab:407", "zhvocab:408", "zhvocab:409", "zhvocab:410", "zhvocab:411", "zhvocab:412", "zhvocab:413", "zhvocab:414", "zhvocab:415", "zhvocab:416", "zhvocab:417", "zhvocab:418", "zhvocab:419", "zhvocab:420", "zhvocab:421", "zhvocab:422", "zhvocab:423", "zhvocab:424", "zhvocab:425", "zhvocab:426", "zhvocab:427", "zhvocab:428", "zhvocab:429", "zhvocab:430", "zhvocab:431", "zhvocab:432", "zhvocab:433", "zhvocab:434", "zhvocab:435", "zhvocab:436", "zhvocab:437", "zhvocab:438", "zhvocab:439", "zhvocab:440", "zhvocab:441", "zhvocab:442", "zhvocab:443", "zhvocab:471"], zhGram: [165, 176, 177, 338, 339, 340, 341, 342, 343, 344, 345, 346, 347, 348, 349, 350, 351, 352, 353, 354, 355, 356, 357, 358, 359, 360, 361, 362, 363, 364, 365, 366, 367, 368, 369, 370, 371, 372, 373, 374, 375, 376, 377, 378, 379, 380], zhListen: [64, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86], zhRead: [65, 73, 74, 75, 76, 77, 88, 92, 93], zhWrite: [68], zhSpeak: [64], zhRole: [35] }, /* SUA v268: +73..77 (V13), 71->81 (renumber) */ /* SUA 28/11 v266: +zhRead:[65] */
  6: { zhVocab: ["zhvocab:271", "zhvocab:272", "zhvocab:273", "zhvocab:274", "zhvocab:275", "zhvocab:276", "zhvocab:277", "zhvocab:278", "zhvocab:279", "zhvocab:280", "zhvocab:281", "zhvocab:282", "zhvocab:283", "zhvocab:284", "zhvocab:285", "zhvocab:286", "zhvocab:287", "zhvocab:288", "zhvocab:444", "zhvocab:445", "zhvocab:446", "zhvocab:447", "zhvocab:448", "zhvocab:449", "zhvocab:450", "zhvocab:451", "zhvocab:452", "zhvocab:453", "zhvocab:454", "zhvocab:455", "zhvocab:456", "zhvocab:457", "zhvocab:458", "zhvocab:459", "zhvocab:460", "zhvocab:461", "zhvocab:462", "zhvocab:463", "zhvocab:464", "zhvocab:465", "zhvocab:466", "zhvocab:472"], zhGram: [166, 167, 168, 179, 180, 381, 382, 383, 384, 385, 386, 387, 388, 389, 390, 391, 392, 393, 394, 395, 396, 397, 398, 399, 400, 401, 402, 403, 404, 405, 406, 407, 408, 409, 410, 411, 412, 413, 414, 415, 416, 417, 418, 419], zhListen: [65, 66, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104], zhRead: [66, 67, 68, 82, 83, 84, 90], zhWrite: [69, 70, 71, 72, 73, 74, 75, 76], zhSpeak: [66], zhRole: [37] } /* SUA v268: +68 (V13), +83 (L11 s6-changcheng), +zhSpeak 66, +zhRole 37 */ /* SUA 28/11 v266: +zhRead:[66,67], +zhWrite:[70..76] */
};
const EXPECT_TAILG = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }; /* SUA 25/11 v253: duoi G 2/3/2/1/1/1 -> 0 ca 6 chang do chunkStretch (do that bang probe); SUA 18/11 v219: chang 1 3->2 (do that bang probe); SUA 19/11 v220: chang 2 8->3 (do that bang probe); SUA 19/11 v221: chang 3 4->2 (do that bang probe); SUA 19/11 v222: chang 4 2->1 (do that bang probe) */
const EXPECT_GAPV = { 1: 7, 2: 7, 3: 7, 4: 7, 5: 7, 6: 7 }; /* SUA v268: chang 1 6->7 (V13+L11 keo dai khoang khong tu vung cuoi) */ /* SUA 28/11 v266: chang 4/5/6 6->7 do buoc kiem tra cuoi chang keo dai khoang khong tu vung cuoi (do that bang probe) */

for (let st = 1; st <= 6; st++) {
  const ns = wn.eval("zhStageSeq(" + st + ")");
  const os = wo.eval("zhStageSeq(" + st + ")");
  const ntypes = ns.map(it => it.target.lesson.type);
  const key = (it) => it.target.lesson.type + ":" + (it.target.lesson.setKey || it.target.lesson.idx);
  check("HSK chang " + st + " tong buoc = " + EXPECT_TOTAL[st], ns.length === EXPECT_TOTAL[st], "got " + ns.length);
  const counts = {};
  ntypes.forEach(t => counts[t] = (counts[t] || 0) + 1);
  check("HSK chang " + st + " so luong tung loai khong doi", JSON.stringify(counts) === JSON.stringify(EXPECT_COUNTS[st]), JSON.stringify(counts));
  /* SUA 21/11 v230: key zhVocab doi chi so sau gop — chuan hoa ve toa do CU de doi chieu;
     32 bo donor bien mat do gop (the da chuyen vao bo nhan) nen key cua chung duoc phep vang. */
  const normKey = (k) => k.indexOf("zhVocab:zhvocab:") === 0 ? "zhVocab:zhvocab:" + oldIdxOfNew(parseInt(k.slice("zhVocab:zhvocab:".length), 10)) : k;
  const donorKeys = new Set(REMOVED.map(d => "zhVocab:zhvocab:" + d));
  const nsKeys = ns.map(key).map(normKey), osKeys = os.map(key);
  check("HSK chang " + st + " tap buoc = backup v204-pre + muc moi v213/v214/v219/v220/v221/v222/v223/v224 + v270 (chi them, khong bot — tru 32 bo gop v230) (SUA 05/12 v284: +zhListen:125 chang 3, +zhListen:126 chang 4)", JSON.stringify(nsKeys.sort().filter(k => osKeys.indexOf(k) < 0)) === JSON.stringify(EXPECT_ADDED[st]) && osKeys.every(k => nsKeys.indexOf(k) >= 0 || donorKeys.has(k)), "them " + JSON.stringify(nsKeys.sort().filter(k => osKeys.indexOf(k) < 0)));
  check("HSK chang " + st + " maxRun = " + EXPECT_MAXRUN[st] + " (cu " + maxrun(os.map(it => it.target.lesson.type)) + ")", maxrun(ntypes) === EXPECT_MAXRUN[st], "got " + maxrun(ntypes));
  check("HSK chang " + st + " badWin10 = 0 (cu " + badWin10(os.map(it => it.target.lesson.type)) + ")", badWin10(ntypes) === 0, "got " + badWin10(ntypes));
  check("HSK chang " + st + " duoi ngu phap = " + EXPECT_TAILG[st] + " (cu " + tailRun(os.map(it => it.target.lesson.type), "zhGram") + ")", tailRun(ntypes, "zhGram") === EXPECT_TAILG[st], "got " + tailRun(ntypes, "zhGram"));
  check("HSK chang " + st + " gap dai nhat khong tu vung = " + EXPECT_GAPV[st] + " (cu " + maxGapNoVocab(os.map(it => it.target.lesson.type)) + ")", maxGapNoVocab(ntypes) === EXPECT_GAPV[st], "got " + maxGapNoVocab(ntypes));
  check("HSK chang " + st + " buoc dau la " + (st === 1 ? "Pinyin roi chu Han (zhRad x2) roi tu vung (SUA 19/12 v308 A1d: +2 bai chu Han zhRad sau gateway; SUA 01/12 v269: gateway Pinyin dau chang 1)" : "tu vung"), st === 1 ? (ntypes[0] === "zhPh" && ntypes[1] === "zhRad" && ntypes[2] === "zhRad" && ntypes[3] === "zhVocab") : ntypes[0] === "zhVocab");
  // Thu tu trong cung loai khong doi: day cu la tien to cua day moi, muc moi them o cuoi (SUA v213).
  const kinds = ["zhVocab", "zhGram", "zhListen", "zhRead", "zhSpeak", "zhRole", "zhWrite"];
  kinds.forEach(k => {
    let nSeq = ns.filter(it => it.target.lesson.type === k).map(it => it.target.lesson.setKey || it.target.lesson.idx);
    let oSeq = os.filter(it => it.target.lesson.type === k).map(it => it.target.lesson.setKey || it.target.lesson.idx);
    if (k === "zhVocab") { /* SUA 21/11 v230: doi chieu theo toa do CU; bo donor khong con day rieng */
      nSeq = nSeq.map(sk => typeof sk === "string" && sk.indexOf("zhvocab:") === 0 ? "zhvocab:" + oldIdxOfNew(parseInt(sk.slice("zhvocab:".length), 10)) : sk);
      const donorSetKeys = new Set(REMOVED.map(d => "zhvocab:" + d));
      oSeq = oSeq.filter(sk => !donorSetKeys.has(sk));
    }
    const tail = (EXPECT_TAIL[st] && EXPECT_TAIL[st][k]) || [];
    check("HSK chang " + st + " thu tu trong loai " + k + " khong doi (muc moi them o cuoi)", JSON.stringify(nSeq.slice(0, oSeq.length)) === JSON.stringify(oSeq) && JSON.stringify(nSeq.slice(oSeq.length)) === JSON.stringify(tail));
  });
}

/* Mo dau chang 1: Pinyin, 2 bai chu Han (bo thu + chiet tu), 3 bo tu vung dau (starter + 2 bo HSK1) roi moi toi ngu phap. */
{
  const s1 = wn.eval("zhStageSeq(1).map(function(it){return it.target.lesson.type;})");
  check("HSK chang 1 mo dau Pinyin roi RR roi VVV roi moi ngu phap (SUA 19/12 v308 A1d: +2 bai chu Han zhRad sau gateway; SUA 01/12 v269: +1 buoc gateway Pinyin dau chang 1)", s1[0] === "zhPh" && s1[1] === "zhRad" && s1[2] === "zhRad" && s1.slice(3, 6).every(t => t === "zhVocab") && s1[6] === "zhGram", s1.slice(0, 7).join(","));
  check("HSK chang 1 buoc dau la Pinyin, buoc 4 la bo khoi dong (starter) (SUA 19/12 v308 A1d: starter doi seq1[1]->seq1[3] do +2 bai chu Han zhRad; SUA 01/12 v269: gateway Pinyin dau chang 1)", wn.eval("zhStageSeq(1)[0].target.lesson.type") === "zhPh" && wn.eval("zhStageSeq(1)[3].target.lesson.setKey") === "starter");
}

/* G3: pinyin + 2 bai chu Han + starter xong -> target la bo HSK1 dau tien. */
{
  const w = loadWindow(DIR);
  w.eval("state.track='zh';");
  w.eval("ZH_PH_STEPS.forEach(function(s){ state.zhPhDone[s.id]=true; }); state.zhPos['starter']=20; state.zhDone['zhRad:radicals']=true; state.zhDone['zhRad:zhezi']=true;");
  const t3 = w.eval("zhSessionTarget()");
  check("G3 luong chung (pinyin + chu Han + khoi dong xong): target la bo HSK1 dau tien, chua nhay toi phan he (SUA 19/12 v308 A1d: setup danh dau xong ca 2 bai zhRad thi moi toi bo HSK1)", t3 && t3.lesson && t3.lesson.type === "zhVocab" && (t3.title || "").includes("HSK1 — Gia đình và bản thân"), JSON.stringify(t3 && { title: t3.title, type: t3.type }));
}

/* I1/I2/I3 (nhu test_zh_modules_2.js): xong G/R/L chang 2 (+tu vung xong) -> Noi dau; xong Noi -> Nhap vai dau; xong Nhap vai -> Viet dau. */
{
  const w = loadWindow(DIR);
  w.eval("state.track='zh';");
  w.eval("state.zhEntryPlaced = {stage: 2, score: 5, total: 10, at: Date.now()}");
  w.eval("zhStageSets(2).forEach(function(d){ state.zhPos[d.key] = d.set.cards.length; })");
  w.eval("ZH_GRAMMAR.forEach(function(g){ if(g.stage===2) state.zhDone['zhGram:'+g.id]=true; }); ZH_READING.forEach(function(r){ if(r.stage===2) state.zhDone['zhRead:'+r.id]=true; }); ZH_LISTENING.forEach(function(r){ if(r.stage===2) state.zhDone['zhListen:'+r.id]=true; });");
  const t1 = w.eval("zhSessionTarget()");
  check("I1 xong het ngu phap/doc/nghe chang 2: target la kich ban noi chang 2 dau tien", t1 && t1.lesson && t1.lesson.type === "zhSpeak" && (t1.type || "").includes("Nói chặng 2"), JSON.stringify(t1 && { title: t1.title, type: t1.type, lesson: t1.lesson }));
  w.eval("ZH_SPEAK.forEach(function(s){ if(s.stage===2) state.zhDone['zhSpeak:'+s.id]=true; });");
  const t2 = w.eval("zhSessionTarget()");
  check("I2 xong het noi chang 2: target la tinh huong nhap vai chang 2 dau tien", t2 && t2.lesson && t2.lesson.type === "zhRole" && (t2.type || "").includes("Nhập vai chặng 2"), JSON.stringify(t2 && { title: t2.title, type: t2.type, lesson: t2.lesson }));
  w.eval("ZH_ROLE.forEach(function(r){ if(r.stage===2) state.zhDone['zhRole:'+r.id]=true; });");
  const t3 = w.eval("zhSessionTarget()");
  check("I3 xong het nhap vai chang 2: target la bai viet chang 2 dau tien", t3 && t3.lesson && t3.lesson.type === "zhWrite" && (t3.type || "").includes("Viết chặng 2"), JSON.stringify(t3 && { title: t3.title, type: t3.type, lesson: t3.lesson }));
  w.eval("ZH_WRITE.forEach(function(x){ if(x.stage===2) state.zhDone['zhWrite:'+x.id]=true; });");
  const t4 = w.eval("zhSessionTarget()");
  check("I4 xong het phan he chang 2: target la kiem tra cuoi chang 2 (SUA 28/11 v266 X1: buoc kiem tra nam cuoi chuoi chang)", t4 && t4.lesson && t4.lesson.type === "zhChapterTest" && (t4.title || "").includes("Kiểm tra cuối chặng 2"), JSON.stringify(t4 && { title: t4.title, type: t4.type, lesson: t4.lesson }));
  w.eval("state.zhChapterTestDone[2]=true;");
  const t5 = w.eval("zhSessionTarget()");
  check("I4b qua kiem tra cuoi chang 2: target sang bo chang 3 that", t5 && (t5.type || "").includes("chặng 3") && t5.lesson && t5.lesson.type === "zhVocab", JSON.stringify(t5 && { title: t5.title, type: t5.type }));
}

/* Cache bump QT-11. */
check("sw.js CACHE_VERSION = ielts-cache-v313; SUA 11/12 v294: cache v293->v294", fs.readFileSync(DIR + "/sw.js", "utf8").includes('CACHE_VERSION = "ielts-cache-v313"'));

console.log("\n==== v205 ZH phase: PASS " + (total - fails) + " / FAIL " + fails + " (total " + total + ") ====");
process.exit(fails === 0 ? 0 : 1);
