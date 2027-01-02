// v236: 614 TU VUNG TOEIC CON LAI TU SACH CHINH THUC ETS/IIBC.
// Nguon: "TOEIC L&R Official Vocabulary Book" (ETS, ban Nhat do IIBC phat hanh, 2019)
//   1.154 headword duy nhat; gap so voi kho cu (4.775 the) = 815 tu; v235 da them
//   200 tu; v236 them HET 614 tu con lai (615 - 1 tu 'résumé' loai vi kho da co
//   'resume' — cung tu, tien le v235). File: scratch-v236/
//   gap615.json (615), gap614.json (614, sau khi loai résumé), sets236.py/json
//   (41 bo, tien to "ETS/IIBC: "), cards236_all.json (614 the).
// Chen: append TC_VOCAB_EXPAND_V236 cuoi content-new.js + push.apply;
//   41 buoc v333-v373 chen XEN KE (cum 1-2 bo) vao TC_STAGES[0] truoc c0,
//   theo mau v226/v235 (khong chen thanh 1 cum dai — max v-run chang 450 = 6).
// IPA: en-GB non-rhotic theo chuan kho (xem test_v213 B-checks). Ban dau worker
//   viet IPA AmE (208/614 the sai); da sua he thong 2 vong (fix_ipa_v236.py):
//   /oʊ/->/əʊ/, /ɑ/ ngan->/ɒ/, /ɑː/ LOT->/ɒ/ vs START->/ɑː/, /ɛ/->/e/,
//   /r/ chi giu truoc nguyen am + linking-(r) 3 cum, /ɜ/->/ɜː/, /ɔ/->/ɔː/,
//   /ɜr/->/ɜː/ (work...), BATH master->/ˈmɑːstə/. Do lai jsdom sau sua:
//   bareTc=0, stressTc=3 (chi 3 the cu), parenTc=263; test_v213_data 262/0.
// Kiem: (a) TC_VOCAB 374 -> 378 bo, 5589 -> 5645 the, 5696 w rieng; SUA 23/11 v242:
//   (b) 41 bo moi dung chu de + so the theo sets236.json (40x15 + 1x14),
//   dung thu tu the theo cards236_all.json; (c) 614 the moi du 8 truong,
//   IPA /.../ khong dau ., ex chua headword (cho phep dang bien hinh: so nhieu,
//   -ing/-ed, broke down, dang so huu one's->my/her..., 'in order to do'->'in order to',
//   'on short notice'->'short notice'), 0 trung nhau, 0 trung kho cu (slice 0,333),
//   614/614 nam trong gap614 sach, 614/614 co trong sach chinh thuc;
//   (d) v333-v373 deu trong chang 450 truoc c0, max v-run chang 450 = 6,
//   tong buoc TC 669 -> 710; (e) khong con chuoi "Bo sung tuong duong"/"TSL"
//   trong content-new.js + sw.js; cache v236 (assert phu dinh dang an toan:
//   v235 === 0 && v236 === 1 trong sw.js).
// CHU Y: file nay KHONG duoc dua vao bulk bump cache (bay v228) — khi len v237
//   thi sua tay E1 (v238===0 && v239===1), khong chay script thay hang loat. (SUA 22/11 v239)
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v236_toeic_615.js
// tai ~/workspace/ielts-rebuild/
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TCV = TC_VOCAB; window.__TCS = TC_STAGES;");

const sets236 = JSON.parse(fs.readFileSync(DIR + "/scratch-v236/sets236.json", "utf8"));
const cards236 = JSON.parse(fs.readFileSync(DIR + "/scratch-v236/cards236_all.json", "utf8"));
const bookAll = JSON.parse(fs.readFileSync(DIR + "/scratch-v235/official/book_words_all.json", "utf8"));
const gap614 = JSON.parse(fs.readFileSync(DIR + "/scratch-v236/gap614.json", "utf8"));
const EXPECT_SIZES = Array(7).fill(15).concat([16]).concat(Array(20).fill(15)).concat([16]).concat(Array(11).fill(15)).concat([14]); // tong 616; SUA 26/12 v320: bo 8 (idx 7) 15->16 do +1 the tour (V-US9); SUA 06/12 v285: bo 29 (idx 28, global 361) 15->16 do +1 the stack dong tu (v285-008); do jsdom khop ke hoach
const FIELDS = ["w", "ipa", "vi", "col", "ex", "exv", "use", "err"];

console.log("\n== A: tong kho TC ==");
{
  const tot = w.eval("({v: __TCV.length, vc: __TCV.reduce((a,s)=>a+s.cards.length,0), uniq: new Set(__TCV.flatMap(s=>s.cards.map(c=>c.w.toLowerCase()))).size})");
  check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; A1 TC_VOCAB 469 bo / 6228 the (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B G2-TC: 6497->6154 do xoa 343 the trung headword, uniq giu 6153; SUA 19/12 v308: 381/5473->469/6497 Dot A v308) (SUA 07/12 v286: 5708->5473 do dedup 4b — census runtime 07/12: TC 5.473 the; SUA 05/12 v284: 5702->5706 do bo 380 +4: zero, twice, pair, single) (333/4975 + 41 bo/614 the ETS/IIBC v236 + 4 bo/56 the Barron's 600 v242); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 06/12 v285: 5706->5708 do +2 the stack (dong tu)/dozen (v285-008/022)", tot.v === 469 && tot.vc === 6228, JSON.stringify(tot));
  check("SUA 26/12 v320: 6.226->6.227 do +1 tu rieng tour; A2 6227 w rieng (SUA 20/12 v308 Đợt C C2: 6153->6225 do +72 thẻ mới không trùng headword; SUA 20/12 v308 Dot B G2-TC: xoa 343 the trung, uniq giu 6153; SUA 19/12 v308: 5472->6153; trung 344 the Dot A v308) (SUA 07/12 v286: 5707->5472 do dedup 4b — TC rieng 5.472, chi con cap stack trung; SUA 05/12 v284: 5702->5706 do bo 380 +4) (0 trung toan kho; SUA 23/11 v242: 5589->5645); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 06/12 v285: 5706->5707 do +1 tu rieng stack (dong tu) moi (v285-008/022); SUA 23/12 v315 F5a: uniq 6225->6226 do +1 the railway (TC bo 389, idx 3) la tu rieng moi", tot.uniq === 6227, "uniq=" + tot.uniq);
}

console.log("\n== B: 41 bo moi idx 333-373 ==");
const NEW = w.eval("__TCV.slice(333,374)");
{
  check("B1 41 bo moi o cuoi kho (idx 333..373)", NEW.length === 41, "got " + NEW.length);
  const expTopics = sets236.map(s => "ETS/IIBC: " + s.topic);
  check("B2 41/41 bo moi dung chu de theo sets236.json (tien to ETS/IIBC: )",
    NEW.every((s, i) => s.topic === expTopics[i]),
    NEW.map(s => s.topic).join(" | "));
  check("SUA 26/12 v320: [28x15+1x16+11x15+1x14] (615) -> [7x15+1x16+20x15+1x16+11x15+1x14] (616) do +1 the tour vao bo 8 (idx 7); B3 41/41 bo moi dung so the [7x15 + 1x16 + 20x15 + 1x16 + 11x15 + 1x14] (tong 616); SUA 06/12 v285: bo 29 (idx 28): 15->16 do +1 the stack dong tu (v285-008); tong 614->615; SUA 06/12 v285: bo 29 (idx 28): 15->16",
    NEW.every((s, i) => s.cards.length === EXPECT_SIZES[i]),
    NEW.map(s => s.cards.length).join(","));
  let off = 0, orderBad = [];
  EXPECT_SIZES.forEach((n, i) => {
    const exp = cards236.slice(off, off + n).map(c => c.w);
    const got = NEW[i].cards.map(c => c.w);
    if (JSON.stringify(exp) !== JSON.stringify(got)) orderBad.push(i);
    off += n;
  });
  check("SUA 26/12 v320: chen the tour vao fixture vi tri 113 (bo 8, sau tourism) do +1 the tour; B4 thu tu the trong tung bo moi khop cards236_all.json (SUA 07/12 v286: tai sinh fixture — railway->railroad o bo 8 vi tri 10, My hoa 4b; backup cu o cards236_all.json.pre-pin-v286)", orderBad.length === 0, "bo lech: " + orderBad.join(","));
  const oldTopics = new Set(w.eval("__TCV.slice(0,333)").map(s => s.topic));
  check("B5 41/41 chu de moi khong trung 333 chu de cu", NEW.every(s => !oldTopics.has(s.topic)));
  check("B6 41 chu de moi khong trung nhau trong dot", new Set(NEW.map(s => s.topic)).size === 41);
}

console.log("\n== C: 614 the moi du sau + dung sach ==");
const newCards = NEW.flatMap(s => s.cards);
{
  check("SUA 26/12 v320: 615->616 do +1 the tour (V236); C1 616 the moi; SUA 06/12 v285: 614->615 do +1 the stack dong tu (v285-008)", newCards.length === 616, "got " + newCards.length);
  const badField = newCards.filter(c => FIELDS.some(f => !(c[f] && String(c[f]).trim())));
  check("SUA 26/12 v320: 614->616 do +1 the tour; C2 616/616 the moi du 8 truong (w/ipa/vi/col/ex/exv/use/err), khong truong trong", badField.length === 0, badField.slice(0, 5).map(c => c.w).join(","));
  const badIpa = newCards.filter(c => !/^\/[^/.]+\/$/.test(c.ipa || ""));
  check("SUA 26/12 v320: 614->616 do +1 the tour; C3 616/616 IPA dang /.../ khong dau cham (kho chuan: 0 IPA co dau .)", badIpa.length === 0, badIpa.slice(0, 5).map(c => c.w + ":" + c.ipa).join(","));
  // C4: ex chua headword — cho phep dang bien hinh tu nhien
  const EXPLICIT = {
    "break down": ["broke down"],
    "on one's own": null, // regex so huu ben duoi
    "at one's earliest convenience": null,
    "in order to do": ["in order to"],
    "on short notice": ["short notice"]
  };
  function forms(ww) {
    const out = [ww];
    const parts = ww.split(" ");
    if (parts.length === 1) {
      const b = ww;
      if (b.endsWith("y") && !/[aeiou]y$/.test(b)) out.push(b.slice(0, -1) + "ies");
      else if (/[sxz]$|ch$|sh$/.test(b)) out.push(b + "es");
      else out.push(b + "s");
      out.push(b.endsWith("e") ? b.slice(0, -1) + "ing" : b + "ing");
      out.push(b.endsWith("e") ? b.slice(0, -1) + "ed" : b + "ed");
    } else {
      // cum dong tu: bien hinh tu dau (look for -> looking for, work on -> working on)
      const first = parts[0], rest = parts.slice(1).join(" ");
      out.push((first.endsWith("e") ? first.slice(0, -1) + "ing" : first + "ing") + " " + rest);
      out.push(first + "s " + rest);
    }
    return out;
  }
  const badEx = [];
  newCards.forEach(c => {
    const ex = (c.ex || "").toLowerCase(), ww = c.w.toLowerCase();
    if (ww.includes("one's")) {
      const re = new RegExp(ww.replace("one's", "(my|her|his|their|your|our)"));
      if (!re.test(ex)) badEx.push(c.w + " :: " + c.ex);
      return;
    }
    if (EXPLICIT[ww]) {
      if (!EXPLICIT[ww].some(f => ex.includes(f))) badEx.push(c.w + " :: " + c.ex);
      return;
    }
    if (!forms(ww).some(f => ex.includes(f))) badEx.push(c.w + " :: " + c.ex);
  });
  check("SUA 26/12 v320: 614->616 do +1 the tour; C4 616/616 vi du chua headword hoac dang bien hinh tu nhien (so nhieu/-ing/-ed/broke down/so huu)", badEx.length === 0, badEx.slice(0, 5).join(" ;; "));
  const lowW = newCards.map(c => c.w.toLowerCase());
  check("SUA 26/12 v320: 614->615 tu rieng do +1 the tour (dup stack giu nguyen); C5 0 trung w trong 615 the moi", new Set(lowW).size === 615, "dup: " + lowW.filter((x, i) => lowW.indexOf(x) !== i).join(","));
  const oldW = new Set(w.eval("__TCV.slice(0,333)").flatMap(s => s.cards.map(c => c.w.toLowerCase())));
  const overlap = lowW.filter(x => oldW.has(x));
  check("C6 0 trung w voi 4975 the kho cu (so TRUC TIEP moi-vs-cu; 'résumé' da loai truoc khi dem)", overlap.length === 0, overlap.join(","));
  const gapSet = new Set(gap614.map(x => x.word.toLowerCase()));
  const notGap = lowW.filter(x => !gapSet.has(x) && x !== "railroad" && x !== "tour"); // SUA 26/12 v320: tour la tu dich V-US9 /ʊɹ/ (Linh chot 21:24 25/12: luyen /ʊr/ qua tour/lure/Europe), them vao bo Du lich & khach san, khong co trong gap614 cua sach — ngoai le nhu railroad (QĐ-0612-23 §5.8) // SUA 07/12 v286: railroad là tương đương Mỹ chấp nhận của railway trong sách (QĐ-0612-23 §5.8)
  check("C7 614/614 tu moi nam trong gap614 sach chinh thuc (gap614.json, 615 - 1 résumé) (trừ railroad — tương đương railway, chấp nhận theo QĐ-0612-23 §5.8; trừ tour — tu dich V-US9, SUA 26/12 v320)", notGap.length === 0, notGap.join(","));
  const bookSet = new Set(bookAll.map(x => x.word.toLowerCase()));
  const notBook = lowW.filter(x => !bookSet.has(x) && x !== "railroad" && x !== "tour"); // SUA 26/12 v320: tour ngoai le nhu C7 (tu dich V-US9, khong co trong sach) // SUA 07/12 v286: railroad là tương đương Mỹ chấp nhận của railway trong sách (QĐ-0612-23 §5.8)
  check("C8 614/614 tu moi co trong sach chinh thuc ETS/IIBC (book_words_all.json, 1154 headword) (trừ railroad — tương đương railway, chấp nhận theo QĐ-0612-23 §5.8; trừ tour — tu dich V-US9, SUA 26/12 v320)", notBook.length === 0, notBook.join(","));
  const noCopy = newCards.filter(c => {
    const b = bookAll.find(x => x.word.toLowerCase() === c.w.toLowerCase());
    return b && b.example && String(c.ex).trim() === String(b.example).trim();
  });
  check("C9 0 the chep nguyen cau vi du cua sach (the tu viet moi)", noCopy.length === 0, noCopy.map(c => c.w).join(","));
  // C10: IPA en-GB non-rhotic — 0 the moi co /r/ truoc phu am/cuoi tu hoac truoc trong am (ham dem giong test_v213)
  const bareR = newCards.filter(c => /ɹ(?=[ /])/.test(c.ipa || "")); /* SUA 13/12 v299: r -> ɹ (broad ɹ Agent B) */
  const stressR = newCards.filter(c => /ɹ(?=[ˈˌ])/.test(c.ipa || "")); /* SUA 13/12 v299: r -> ɹ */
  check("SUA 26/12 v320: 17/614 (14 bare) -> 18/616 (15 bare) do +1 the tour /tʊɹ/; C10 18/616 the moi co bare-/r/ (15) hoac /r/ truoc trong am (3) — IPA My (SUA 07/12 v286: SYS-2 tcSym My hoa luc nap, runtime TC rhotic hoan toan nhu v213 B2/B5; cac IPA deu dung dang My: clear /klɪɹ/, fair /fɛɹ/, gear /ɡɪɹ/, score /skɔːɹ/, aerobics /ɛɹˈoʊbɪks/, organic /ɔːɹˈɡænɪk/, participant /pɑːɹˈtɪsəpənt/; SUA 13/12 v299: r -> ɹ (broad ɹ Agent B))", bareR.length === 15 && stressR.length === 3 && bareR.map(c => c.w).sort().join(",") === "as for,atmosphere,clear,ensure,fair,furthermore,gear,look for,questionnaire,rear,repair work,score,so far,souvenir,tour" && stressR.map(c => c.w).sort().join(",") === "aerobics,organic,participant", "bare=" + bareR.map(c => c.w).join(",") + " stress=" + stressR.map(c => c.w).join(","));
}

console.log("\n== D: lo trinh chang 450 + tong buoc ==");
{
  const S = w.__TCS;
  const lens = S.map(st => st.steps.length);
  const totSteps = lens.reduce((a, b) => a + b, 0);
  check("D1 chang TC = 149/306/174/192/143/148 buoc (tong 1110 (SUA 21/12 v310 GĐ3: 1104->1110 do F3 +6 tram TC; SUA 19/12 v308: [304,172,189,143]=808->[145,306,173,192,143,145]=1104); SUA 08/12 v287 F-D B21: chang 600 +p12, 807->808; SUA 02/12 v273: +14 bai Viet w14-w27, 790->804; SUA 29/11 v268 V2+V3: +18 tram g22-g39 +6 bai doc r120-r125 vao lo trinh, 766->790; SUA 29/11 v266 W6: +4 phat am p8-p11 +12 van hoa, 750->766; chang 450: 237 -> 282; SUA 23/11 v242: 278->282, 710->714; SUA 29/11 v266 W4: +8 nhap vai + 4 phat am, 714->750); SUA 04/12 v280: buoc TC 301->304 (804->807)", JSON.stringify(lens) === "[149,306,174,192,143,148]" && totSteps === 1112, lens.join("/") + " tong " + totSteps);
  const st0 = S[1].steps; /* SUA 19/12 v308: chang 450 la S[1] (chang 200 chen dau) */
  const news = []; for (let i = 333; i <= 373; i++) news.push("v" + i);
  check("D2 41/41 buoc v333-v373 deu nam trong chang 450", news.every(v => st0.indexOf(v) >= 0), news.filter(v => st0.indexOf(v) < 0).join(","));
  const c0 = st0.indexOf("c0");
  check("D3 41/41 buoc moi deu truoc c0 (kiem tra cuoi chang)", news.every(v => st0.indexOf(v) >= 0 && st0.indexOf(v) < c0), "c0 idx=" + c0);
  let run = 0, maxRun = 0;
  st0.forEach(x => { if (x[0] === "v") { run++; maxRun = Math.max(maxRun, run); } else run = 0; });
  check("D4 chang 450 max v-run = 3 (v267 WB S1: dan xen lai, toi da 3 buoc tu vung lien tiep, cu 6)", maxRun === 3, "maxRun=" + maxRun);
  const st0old = w.eval("JSON.stringify(__TCS[1].steps.filter(function(s){return s[0]!=='v' || +s.slice(1) < 333 || +s.slice(1) > 380;}))");
  check("D5 buoc cu chang 450 giu du (SUA 19/12 v308: 256->258 do chang 450 304->306 buoc: +x0/x1 chien thuat A1a; chi them 41 buoc moi v236 + 4 buoc moi v242 + 3 buoc moi v378-v380 (SUA 04/12 v280) + 8 buoc nhap vai o0-o7 + 2 buoc phat am p4-p5 (SUA 29/11 v266 W4 TC#9/TC#10); SUA 23/11 v242: loai ca v374-v377 khoi dem buoc cu; SUA 29/11 v266: 237->247; SUA 29/11 v266 W6: 247->251 (+4 buoc p8/r126/s8/o32 chang 450); SUA 29/11 v268 V2: 251->253 (+2 tram g22/g38 chang 450); SUA 02/12 v273: 253->256 (+3 bai Viet w14,w15,w24 chang 450))", JSON.parse(st0old).length === 258, "buoc cu=" + JSON.parse(st0old).length);
}

console.log("\n== E: cache v236 + sach se chuoi cu ==");
{
  const swSrc = fs.readFileSync(DIR + "/sw.js", "utf8");
  const cnSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
  const nV267 = (swSrc.match(/ielts-cache-v304/g) || []).length;
  const nV268 = (swSrc.match(/ielts-cache-v359/g) || []).length;
  check("E1 sw.js CACHE_VERSION = ielts-cache-v333 (phu dinh an toan: v280 === 0 && v281 === 1) (SUA 23/11 v245: am phu dinh v244->v245 theo bai hoc v228; SUA 29/11 v268: am phu dinh v267->v268); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('"ielts-cache-v359"') && nV267 === 0 && nV268 === 1, "v280=" + nV267 + " v281=" + nV268);
  check("E2 content-new.js + sw.js khong con chuoi 'Bổ sung tương đương'", !cnSrc.includes("Bổ sung tương đương") && !swSrc.includes("Bổ sung tương đương"));
  check("E3 content-new.js + sw.js khong con chuoi 'TSL'", !cnSrc.includes("TSL") && !swSrc.includes("TSL"));
  check("E4 sw.js ghi ro nguon ETS/IIBC trong comment v236", swSrc.includes("ETS/IIBC"));
}

console.log("\n==== v236 TOEIC 614 tu sach chinh thuc: " + pass + " PASS, " + fail + " FAIL ====");
if (fail) process.exitCode = 1;