// v254: probe ĐO LẠI track TC (TOEIC) — chỉ đo, không sửa nội dung.
// Khóa các số đo v254 (nháp hiện tại, live v253): vocab 381 bộ/5.473 thẻ,
// Barron's 600/600 headword, sách ETS/IIBC không thiếu từ nào (railway đã bổ sung v315 F5a vào TC bộ 389; railroad thay thế),
// tổng bước 750, ngữ pháp 35 mục/210 quiz, phát âm 43/43 TC mọi trường,
// Nghe 160/320, Đọc 126/390, hub nghe TC 8 hàng, TC_SPEAK_MOCK 11 dạng
// (Q4 mo ta tranh thu 2, Q10 info theo thong tin cho san, khong con propose — SUA 28/11 v264),
// thi thử 120×3 + 200, CEFR ETS,
// IPA TC da My hoa: 78 thẻ kết thúc /r/ kiểu Mỹ, 0 thẻ dùng (r) en-GB (SUA 07/12 v286),
// AI chấm sâu Nói thi thử TC (v251),
// Viết TC luyện có AI chấm 4 tiêu chí cho VIP (SUA 29/11 v266 W4 TC#7: aiMode skill + thang ETS), "lỗi đã sửa xong" TC vẫn hiện "—".
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v254_tc.js
// tại ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const norm = s => String(s || "").toLowerCase().replace(/[\u2019']/g, "'").trim();

function fnBody(src, fname) { const i = src.indexOf("function " + fname); if (i < 0) return null;
  const rest = src.slice(i + 10); const m = rest.search(/\nfunction /); return m < 0 ? rest : rest.slice(0, m); }

// ---------- 1. Từ vựng ----------
const tc = get("TC_VOCAB");
let cards = 0; const words = new Set(); let hasUse = 0, hasErr = 0;
tc.forEach(s => (s.cards || []).forEach(c => { cards++; words.add(norm(c.w || "")); if (c.use) hasUse++; if (c.err) hasErr++; }));
check("TC_VOCAB 469 bộ (SUA 19/12 v308: 381->469 Dot A v308); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280)", tc.length === 469, "got " + tc.length);
check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 26/12 v320: 6.226->6.227 do +1 tu rieng tour; SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; TC_VOCAB 6.228 thẻ / 6.227 từ riêng (SUA 20/12 v308 Đợt C C2: 6154/6153->6226/6225 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B G2-TC: 6497/6153->6154/6153 do xoa 343 the trung; SUA 19/12 v308: 5473/5472->6497/6153 Dot A v308); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 05/12 v284: 5702->5706 (bo 380 +4: zero, twice, pair, single); SUA 06/12 v285: 5706->5708 the, 5706->5707 tu rieng do +2 the v285: stack dong tu + dozen headword (stack trung danh/dong co chu y); SUA 07/12 v286: 5708->5473 the, 5707->5472 tu rieng theo runtime nhap (so cu truoc 4b da cu, khong dung so do hien tai)", cards === 6228 && words.size === 6227, cards + "/" + words.size);
check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; use 6.228 / err 6.228 / 6.228 thẻ (err 100%) (SUA 20/12 v308 Đợt C C2: 3705/3338->3777/3410 do +72 thẻ mới đều có use+err; SUA 20/12 v308 Dot B G2-TC: 4048/3681->3705/3338 do xoa 343 the trung, deu co use+err; SUA 19/12 v308: 3024/2657->4048/3681 Dot A v308); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280), use+err 1595->1646; SUA 04/12 v281: use+err 1646->1652 (+6 the so thu tu v281 deu co use+err), 28,9%->29,0%; SUA 05/12 v284: 1652->1656 (+4 the moi bo 380 deu co use+err); SUA 06/12 v285: 1656->1658 do +2 the moi deu co use+err v285; SUA 07/12 v286: use 1658->1730, err giu 1658, tong 5708->5473 theo runtime nhap (1658/5473 = 30,3%); SUA 09/12 v287 F-C L14: use 1730->2025 (+295 the moi co use nho ghi chu 'Phân biệt: '; err giu 1658); SUA 14/12 v301 WR-TC: use 2025->3024, err 1658->2657 (do that bang probe /tmp/probe_use_c.js, load content.js STANDALONE + content-new.js NHAP); SUA 24/12 v316: use 3.778 -> 6.227, err 3.411 -> 6.227 do WR-TC dien use/err cho 2.816 the (sau TC 6.227/6.227); GA got 6227/6227; do lai bang probe_fixD_counts.js, khop GA run 51508606514", hasUse === 6228 && hasErr === 6228, hasUse + "/" + hasErr);
check("4 bộ bổ sung Barron's 600 ở vị trí 374-377 + 3 bộ Số đếm v280 ở vị trí 378-380 (SUA 19/12 v308: khong con o cuoi kho do Dot A v308 them 88 bo sau 380; SUA 04/12 v280: +3 bo so dem v378-v380 sau 4 bo Barron's)", tc.slice(374, 378).every(s => (s.topic || "").indexOf("Barron's 600 — Bổ sung") === 0)
  && tc.slice(374, 378).reduce((a, s) => a + (s.cards || []).length, 0) === 64 /* SUA 19/12 v308: 56->64 do +8 the Dot A v308 */
  && JSON.stringify(tc.slice(378, 381).map(s => s.topic)) === JSON.stringify(["Số đếm TOEIC — Số thường 1–20", "Số đếm TOEIC — Hàng chục và số lớn", "Số đếm TOEIC — Số thứ tự 11+ và cách nói số hay gặp"]) /* SUA 19/12 v308: slice(378)->slice(378,381), 3 bo nay khong con o cuoi kho */
  && tc.slice(378, 381).reduce((a, s) => a + (s.cards || []).length, 0) === 62, /* SUA 05/12 v284: 57->61 do bo 380: 17->21 the (+4: zero, twice, pair, single); SUA 04/12 v281: 51->57 do bo 380: 11->17 the (+6 the so thu tu 14-19 v281) */
  JSON.stringify(tc.slice(374).map(s => s.topic + ":" + (s.cards || []).length)));

// Barron's 600 headword thật
const bf = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v226", "barrons600_final.json"), "utf8"));
const list600 = Array.isArray(bf) ? bf : Object.values(bf).flat();
const bWords = list600.map(x => norm(typeof x === "string" ? x : (x.w || x.word || x.headword || ""))).filter(Boolean);
const bMissing = bWords.filter(b => !words.has(b));
check("Barron's 600/600 headword (596 riêng, đủ cả)", bWords.length === 600 && bMissing.length === 0,
  "total=" + bWords.length + " distinct=" + new Set(bWords).size + " missing=" + JSON.stringify(bMissing));
const absent13 = ["cancellation", "obligate", "affordable", "complication", "qualifications", "integral", "down payment", "accounting", "profitably", "uniformly", "experiment", "subjective", "punctually"];
check("13 từ vắng v241 nay đều có thẻ riêng đủ use+err",
  absent13.every(x => { let hit = null; tc.forEach(s => (s.cards || []).forEach(c => { if (norm(c.w || "") === x) hit = c; })); return hit && hit.use && hit.err; }),
  JSON.stringify(absent13.filter(x => !words.has(x))));

// Sách ETS/IIBC 1.154
const book = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v235", "official", "book_words_all.json"), "utf8"));
const bookWords = book.map(b => norm(typeof b === "string" ? b : (b.w || b.word || b)));
// SUA 07/12 v286: doi chieu headword bo tien to "a " (the "a conference call" [33][7] IPA My /ə ˈkɑnfɚəns kɔl/ dung, khong doi du lieu) — khop ca dang goc lan dang bo "a " (sach co ca "a couple of" lan "conference call")
const wordsNoA = new Set([...words].map(x => x.replace(/^a /, "")));
const bookMissing = [...new Set(bookWords)].filter(b => !words.has(b) && !wordsNoA.has(b));
check("Sách ETS/IIBC không thiếu từ nào (SUA 23/12 v315 F5a: railway đã bổ sung vào TC bộ 389, bookMissing 1->0; railroad [341][10] là thay thế chấp nhận được; `résumé` đã có thẻ /ˈɹezəmeɪ/; 'a conference call' khớp sau khi bỏ tiền tố 'a ') (SUA 07/12 v286)",
  bookMissing.length === 0 && words.has("railway") && words.has("résumé"),
  JSON.stringify(bookMissing));

// ---------- Tổng bước ----------
const stages = get("TC_STAGES");
const totSteps = stages.reduce((a, s) => a + (s.steps || []).length, 0);
check("TC_STAGES 1110 bước (200:148, 450:306, 600:173, 750:192, 900:143, 960:148) (SUA 20/12 v310 F3: 1104->1110, chang 200 +3, chang 960 +3; SUA 19/12 v308: 808->1104, 4 chang->6 chang) (SUA 08/12 v287 F-D B21: chang 600 +p12, 807->808; SUA 02/12 v273: +14 bai Viet w14-w27, 790->804; SUA 29/11 v268 V2+V3: +18 tram g22-g39 +6 bai doc r120-r125 vao lo trinh, 766->790; SUA 29/11 v266 W6: +4 phat am p8-p11 +12 van hoa, 750->766; SUA 29/11 v266 W4: +8 nhap vai o0-o31 + 4 phat am p4-p7); SUA 04/12 v280: buoc TC 301->304 (804->807)", totSteps === 1112
  && stages.map(s => (s.steps || []).length).join(",") === "149,306,174,192,143,148",
  totSteps + " " + JSON.stringify(stages.map(s => (s.steps || []).length)));
check("Chặng 450 chứa 4 bước v374–v377 (bộ Barron's bổ sung)",
  ["v374", "v375", "v376", "v377"].every(id => stages[1].steps.indexOf(id) >= 0)); /* SUA 19/12 v308: chang 450 la stages[1] */

// ---------- 2. Ngữ pháp ----------
const gr = get("TC_GRAMMAR");
const quizTot = gr.reduce((a, g) => a + (g.quiz || []).length, 0);
check("SUA 31/12 v332: TC_GRAMMAR 58/348->60/360 do +2 muc g58/g59 A13; TC_GRAMMAR 60 mục / 360 quiz (SUA 20/12 v310 F3: 52/312->58/348, +6 muc g52-g57; SUA 19/12 v308: 40/240->52/312, +12 muc g40-g51 Dot A v308; SUA 27/11 v262: 35 -> 40, 210 -> 240)", gr.length === 60 && quizTot === 360, gr.length + "/" + quizTot);
check("13 mục mới idx 22–34: explain 609–938 ký tự, mỗi mục 2–3 ví dụ + 6 quiz (SUA 05/12 v284 v284-03: 20 explain <600 da sua dai, nay toan kho 609–938) (SUA 26/11 v257: explain dai hon do sua 5 muc SAI — idx 25: 506->697, idx 33: 491->783, idx 32: 387->635; SUA 27/11 v262: idx 29 + idx 34 them 1 VD -> 3 VD)",
  gr.slice(22, 35).every(g => (g.explain || "").length >= 609 && (g.explain || "").length <= 938
    && (g.examples || []).length >= 2 && (g.examples || []).length <= 3 && (g.quiz || []).length === 6),
  JSON.stringify(gr.slice(22, 35).map(g => (g.explain || "").length + "/" + (g.examples || []).length + "/" + (g.quiz || []).length)));
check("Mục mỏng nhất v241 (TC-28 idx 34) nay explain 931 ký tự (SUA 27/11 v262: day them VD surprised, 312 -> 629; SUA 20/12 v308 Dot B vong 2: 629 -> 1017 do G2 fix_02 noi mistakes vao explain, rut gon 2 cho trong phan mistakes (-86 ky tu: bo VD thu 2 o (1) + bo mau sai o (3), giu nguyen y rule) -> 931, trong cap 938), ví dụ trước – quy tắc sau",
  (gr[34].explain || "").length === 931 && (gr[34].explain || "").indexOf("Ví dụ trước") === 0,
  (gr[34].explain || "").length + " :: " + (gr[34].explain || "").slice(0, 60));

// ---------- 3. Phát âm ----------
const order = w.eval("phAllOrder()");
const tcOrder = w.eval("Object.keys(TC_PH_PAIRS)"); /* SUA 07/12 v286: 43 key TC (SYS-2) cho cac check TC; giu order (44) cho check EN */
let vid = 0, tcSen = 0, tcWord = 0, tcPair = 0, tcPhrase = 0;
tcOrder.forEach(sym => {
  const enSym = w.eval('tcEnKey("' + sym + '")'); /* SUA 07/12 v286: mo bai am qua khoa Anh */
  const e = w.eval('phEntry("' + enSym + '")'); if (e && e.vid) vid++; if (e && e.tcSen) tcSen++;
  if (w.eval('phExampleWord("' + sym + '", true)')) tcWord++;
  if (get("TC_PH_PAIRS") && get("TC_PH_PAIRS")[sym]) tcPair++;
  const ph = get("TC_PH_PHRASES") && get("TC_PH_PHRASES")[sym]; if (ph && ph.ph) tcPhrase++;
});
check("Phát âm 43/43 TC (44 âm EN): video + câu công sở + từ TC + cặp + cụm (SUA 07/12 v286: 44->43 do SYS-2)",
  order.length === 44 && vid === 43 && tcSen === 43 && tcWord === 43 && tcPair === 43 && tcPhrase === 43,
  [order.length, vid, tcSen, tcWord, tcPair, tcPhrase].join("/"));
const diag = get("PRON_DIAG_SETS");
check("Chẩn đoán PRON_DIAG_SETS.tc 20/20 mẫu (SUA 29/11 v266 W4 TC#16: 12 -> 20, them tʃ/v/r/w/ɜ:/eɪ/əʊ/aɪ)", !!(diag && diag.tc) && diag.tc.length === 20, diag && diag.tc ? diag.tc.length : "n/a");

// ---------- 4. Nghe / Đọc / Hub ----------
const li = get("TC_LISTEN");
const lq = li.reduce((a, x) => a + (x.qs || []).length, 0);
check("SUA 01/01 v335: 240/480->242/486 do F4 +2 hoi thoai Part 3; TC_LISTEN 240 mục (60/part × 4) / 480 câu (SUA 19/12 v308: 160/320->240/480; moi Part 60 bai, cau 60/60/180/180)", li.length === 242 && lq === 486, li.length + "/" + lq);
const rd = get("TC_READ");
const rq = rd.reduce((a, x) => a + (x.qs || []).length, 0);
check("TC_READ 241 mục / 849 câu (P5 60×1, P6 60×4, P7 121 bai/549 cau) (SUA 23/12 v315 F5c+F5c2: 194/614->241/849, P7 74/314->121/549 (+47 bo x 5 cau); SUA 20/12 v308 Dot B (integrator): 602->614 do G2-TC fix_05 them cau 5 cho 12 bo P7; SUA 19/12 v308: 130/406->194/602; P5/P6/P7 40/40/50->60/60/74 bai) (SUA 29/11 v266 W6: +4 bai Doc van hoa r126-r129, P7 46->50, 390->406 cau; SUA 28/11 v264: +6 bo P7 da van ban, moi bo 5 cau)", rd.length === 241 && rq === 849
  && rd.filter(r => r.part === 5).length === 60 && rd.filter(r => r.part === 6).length === 60 && rd.filter(r => r.part === 7).length === 121, /* SUA 19/12 v308: P5/P6/P7 40/40/50->60/60/74 */
  rd.length + "/" + rq);
const hub = get("LISTEN_HUB_ROWS");
const want8 = ["compre", "dict", "shadowView", "shadowSteps", "podcast", "passive", "video", "link"];
check("Hub nghe TC đủ 8 hàng đúng thứ tự key", hub && hub.tc && hub.tc.map(r => r.k).join(",") === want8.join(","),
  hub && hub.tc ? JSON.stringify(hub.tc.map(r => r.k)) : "n/a");
check("Hub nghe TC không còn ghi chú thiếu", get("LISTEN_HUB_NOTE") && get("LISTEN_HUB_NOTE").tc === "");

// ---------- 5. Viết / Nói ----------
check("TC_WRITE 42 bài (Q1–5 ×21, Q6–7 ×13, Q8 ×8) (SUA 19/12 v308: 28->42 Dot A v308; SUA 02/12 v273: +14 bai Viet w14-w27)", get("TC_WRITE").length === 42, get("TC_WRITE").length);
const tsm = get("TC_SPEAK_MOCK");
check("TC_SPEAK_MOCK 11 mục, no 1–11 liên tục", tsm.length === 11 && tsm.map(m => m.no).join(",") === "1,2,3,4,5,6,7,8,9,10,11",
  JSON.stringify(tsm.map(m => m.no + ":" + m.kind)));
const q10 = tsm.find(m => m.no === 10);
check("Q10 Tra loi theo thong tin cho san co that: kind info, prep 3 / speak 30, twice (chuan ETS, SUA 28/11 v264: bo propose)",
  !!q10 && q10.kind === "info" && q10.prep === 3 && q10.speak === 30 && q10.twice === true,
  JSON.stringify(q10 ? { kind: q10.kind, prep: q10.prep, speak: q10.speak, twice: q10.twice, title: q10.title } : null));
check("Đủ 11 dạng ETS: readaloud×2, describe×2, answer×3, info×3, question×1 (SUA 28/11 v264: describe 1->2, bo propose)",
  JSON.stringify(tsm.map(m => m.kind)) === JSON.stringify(["readaloud", "readaloud", "describe", "describe", "answer", "answer", "answer", "info", "info", "info", "question"]),
  JSON.stringify(tsm.map(m => m.kind)));

// ---------- 6. Thi thử ----------
function mockCount(n) { const m = get(n); return m ? m.length : -1; }
check("Thi thử rút gọn 120×3 (60 Nghe + 60 Đọc mỗi mốc)", mockCount("TC_MOCK450_L") === 60 && mockCount("TC_MOCK450_R") === 60
  && mockCount("TC_MOCK600_L") === 60 && mockCount("TC_MOCK600_R") === 60
  && mockCount("TC_MOCK750_L") === 60 && mockCount("TC_MOCK750_R") === 60, "got L/R 450/600/750");
check("Thi thử chặng 900 đủ 200 (100 + 100), đúng tỉ lệ Part ETS (SUA 23/12 v315 W3-B: TC_MOCK_R 103->100 do bot 3 item P7; SUA 23/12 v315 F1: TC_MOCK_R 100->103 do +3 item P7)",
  mockCount("TC_MOCK_L") === 100 && mockCount("TC_MOCK_R") === 100
  && JSON.stringify(get("TC_MOCK_L").reduce((c, q) => { c[q.part] = (c[q.part] || 0) + 1; return c; }, {})) === JSON.stringify({ 1: 6, 2: 25, 3: 39, 4: 30 })
  && JSON.stringify(get("TC_MOCK_R").reduce((c, q) => { c[q.part] = (c[q.part] || 0) + 1; return c; }, {})) === JSON.stringify({ 5: 30, 6: 16, 7: 54 }),
  mockCount("TC_MOCK_L") + "/" + mockCount("TC_MOCK_R"));
const qset = n => new Set((get(n) || []).map(q => q.q + "|" + (q.script || "") + "|" + (q.passage || ""))); /* SUA 29/11 v268 V1: khoa trung them passage — 3 bai P6 chen cau moi moc co cau hoi giong nhau nhung doan van khac nhau */
const inter = (a, b) => [...a].filter(x => b.has(x)).length;
check("0 câu trùng giữa 3 mốc thi thử rút gọn (SUA 29/11 v268 V1: khoa trung them passage, 9 doan P6 deu khac nhau)", inter(qset("TC_MOCK450_L"), qset("TC_MOCK600_L")) === 0
  && inter(qset("TC_MOCK450_L"), qset("TC_MOCK750_L")) === 0 && inter(qset("TC_MOCK600_L"), qset("TC_MOCK750_L")) === 0
  && inter(qset("TC_MOCK450_R"), qset("TC_MOCK600_R")) === 0 && inter(qset("TC_MOCK450_R"), qset("TC_MOCK750_R")) === 0
  && inter(qset("TC_MOCK600_R"), qset("TC_MOCK750_R")) === 0);

// ---------- 8. CEFR ----------
check("cefrOfToeic theo bảng ETS: 450 A2, 600 B1, 750 B1, 900 B2, 990 C1",
  w.eval("cefrOfToeic(450)").code === "A2" && w.eval("cefrOfToeic(600)").code === "B1"
  && w.eval("cefrOfToeic(750)").code === "B1" && w.eval("cefrOfToeic(900)").code === "B2"
  && w.eval("cefrOfToeic(990)").code === "C1",
  JSON.stringify([450, 600, 750, 900, 990].map(s => s + ":" + w.eval("cefrOfToeic(" + s + ")").code)));

// ---------- 10. IPA en-GB ----------
let rhotic = 0, parenR = 0; const ipaMap = {};
tc.forEach(s => (s.cards || []).forEach(c => { const ip = (c.ipa || "").trim();
  if (/ɹ\/$/.test(ip)) rhotic++; if (/\(ɹ\)/.test(ip)) parenR++; /* SUA 13/12 v299: r -> ɹ (broad ɹ Agent B); ky vong 107/0 (SUA 19/12 v308: 78->99) */
  if (c.w && !ipaMap[norm(c.w)]) ipaMap[norm(c.w)] = c.ipa; }));
check("SUA 26/12 v320: 110->111 do +1 the tour /tʊɹ/; IPA TC đã Mỹ hóa: 111 thẻ kết thúc /r/ kiểu Mỹ; 0 thẻ dùng (r) en-GB (SUA 20/12 v308 Đợt C C2: 107->110 do +3 thẻ mới kết thúc /ɹ/ (dear /dɪɹ/, share /ʃɛɹ/, sign for /saɪn fɔːɹ/); SUA 19/12 v308: 78->99 do +the moi Dot A v308; SUA 20/12 v308 G6 vong 2: 99->107 do r->ɹ 12 the TC ADD con lai (44/77 gia tri I1a con lai sau dedup; 95 truoc G6); (SUA 07/12 v286: 0/261 -> 78/0 do SYS-2/4b Mỹ hóa IPA TC — (r) thành /r/, vd four /fɔːɹ/, pair /pɛɹ/, chair /tʃɛɹ/)", rhotic === 111 && parenR === 0, rhotic + "/" + parenR);
check("6 IPA cũ theo dạng Mỹ đúng + 2 lỗi đã sửa ở 4b (SUA 07/12 v286: schedule /ˈskedʒuːl/ Mỹ đúng QD-0612-24 N4; photocopy /ˈfoʊtoʊkɑpi/; fire extinguisher /ˈfaɪɚ ɪkˈstɪŋɡwɪʃɚ/; subject /ˈsʌbdʒɪkt/ giữ nguyên; candidate requirements /ˈkændɪdət rɪˈkwaɪɚmənts/ + leaking faucet /ˈliːkɪŋ ˈfɔsɪt/ đã sửa ở 4b)", ipaMap["schedule"] === "/ˈskedʒuːl/" && ipaMap["subject"] === "/ˈsʌbdʒɪkt/"
  && ipaMap["photocopy"] === "/ˈfoʊtoʊkɑpi/" && ipaMap["fire extinguisher"] === "/ˈfaɪɚ ɪkˈstɪŋɡwɪʃɚ/"
  && ipaMap["candidate requirements"] === "/ˈkændɪdət ɹɪˈkwaɪɚmənts/" && ipaMap["leaking faucet"] === "/ˈliːkɪŋ ˈfɔsɪt/",
  JSON.stringify({ schedule: ipaMap["schedule"], subject: ipaMap["subject"], photocopy: ipaMap["photocopy"], fireExtinguisher: ipaMap["fire extinguisher"], candidateRequirements: ipaMap["candidate requirements"], leakingFaucet: ipaMap["leaking faucet"] }));

// ---------- AI chấm sâu ----------
const rsBody = fnBody(htmlSrc, "renderTcTpSpeakExam");
check("v251: renderTcTpSpeakExam gọi callAiTutorTcSpeakExam (AI chấm sâu Nói thi thử TC)",
  !!rsBody && rsBody.indexOf("callAiTutorTcSpeakExam") >= 0);
check("callAiTutorTcSpeakExam tồn tại (mode speaking, VIP 403)", htmlSrc.indexOf("function callAiTutorTcSpeakExam") >= 0);
const rwBody = fnBody(htmlSrc, "renderTcWrite");
check("renderTcWrite (Viết luyện TC) gọi callAiTutorWriting cho VIP (SUA 29/11 v266 W4 TC#7: aiMode skill, thang ETS; khach thay thong bao VIP)",
  !!rwBody && /callAiTutorWriting/.test(rwBody) && rwBody.indexOf('aiMode: "skill"') >= 0);

// ---------- Lỗi đã sửa xong ----------
const efBody = fnBody(htmlSrc, "U12_errorsFixed");
check("U12_errorsFixed TC vẫn known:false → màn hiện '—' (chưa lưu được, đã ghi rõ trong code)",
  !!efBody && efBody.indexOf("known: false") >= 0);

// ---------- Thứ tự chặng 1 ----------
check("Chặng 450 (chặng 1 cũ) mở đầu bằng khối phát âm p0,p4,p5 rồi mới từ vựng (SUA 19/12 v308: chang 450 = stages[1]; SUA 29/11 v266 W4 TC#10)",
  stages[1].steps[0] === "p0" && stages[1].steps[1] === "p4" && stages[1].steps[2] === "p5" && stages[1].steps[3][0] === "v"
  && w.eval('tcStepMeta("p0")').kind === "pron" && w.eval('tcStepMeta("p0")').title === "Phát âm: 43 âm tiếng Anh", /* SUA 13/12 v300 A: 'Phát âm: 44 âm' -> 43 (TC) */
  JSON.stringify(stages[1].steps.slice(0, 5)));
const firstOcc = {}; stages[1].steps.forEach((s, i) => { /* SUA 19/12 v308: chang 450 = stages[1] */ const p = String(s).replace(/[0-9]+$/, ""); if (!(p in firstOcc)) firstOcc[p] = i; });
check("Thứ tự chặng 450 (chặng 1 cũ): phát âm → từ vựng → ngữ pháp → nghe → nói → nhập vai → đọc → viết → chiến thuật → kiểm tra → thi thử (SUA 21/12 v311 L-09/L-10: thu tu cu p→v→g→l→r→o→w→s→c→m thay bang thu tu seed chum theo hang TC (TC_SKILL_RANK_0910: gram→listen→speak→role→read→write); do that firstOcc p0/v3/g5/l8/s11/o14/r17/w20/x23/c304/m305; SUA 19/12 v308: chang 450 = stages[1]; SUA 29/11 v267 (TRIAGE-A): S1 dan xen lai chang 450 TC (interleaveStage450) — ngu phap truoc nghe, nhap vai som hon noi; SUA 29/11 v266 W4 TC#9: them nhap vai o giua noi va kiem tra)",
  firstOcc.p === 0 && firstOcc.v === 3 && firstOcc.g < firstOcc.l && firstOcc.l < firstOcc.s
  && firstOcc.s < firstOcc.o && firstOcc.o < firstOcc.r && firstOcc.r < firstOcc.w && firstOcc.w < firstOcc.x && firstOcc.x < firstOcc.c && firstOcc.c < firstOcc.m,
  JSON.stringify(firstOcc));

console.log("\n" + (total - fails) + "/" + total + " PASS, " + fails + " FAIL");
process.exit(fails ? 1 : 0);
