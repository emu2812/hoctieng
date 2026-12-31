// Test dot bo sung 14 TOEIC 31/10/2026.
// Assert: (1) tong that: 287 bo/4305 the (dot 13: 259/3885 + 28 bo/420 the);
// (2) lo trinh: 123/66/100/59 buoc; tich luy tu: 450: 1605, 600: 2400, 750: 3645, 900: 4305
// (450 vuot nguong 1600 dung 5 the; 600 dung nguong 2400);
// (3) tu moi dot 14 slice(259,287): 28 bo/420 the, du 6 truong, 0 trung kho cu (so TRUC TIEP),
// 0 trung trong dot moi, chu de moi; gan dung chang (v259-v284 truoc c0, v285-v286 truoc c1);
// (4) kiem tra cuoi chang van 30 cau/chang, thi thu van 200 cau; ID video cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand14_toeic.js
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
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TCV = TC_VOCAB; window.__TCS = TC_STAGES; window.__TCK = TC_CHECK_ALL; window.__TCML = TC_MOCK_L; window.__TCMR = TC_MOCK_R;");
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
{
  const tot = w.eval("({v: __TCV.length, vc: __TCV.reduce((a,s)=>a+s.cards.length,0)})");
  check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; TOEIC dot 14: tong 469 bo / 6228 the (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B (integrator): 6497->6154 do xoa 343 the trung headword (G2 fix_06), do lai runtime; SUA 19/12 v308: 381/5473->469/6497 Dot A v308) (SUA 07/12 v286: 5708->5473 do 4b dedup 232 the prefix + 3 the bo moi; SUA 20/11 v226: +29 bo/+425 the Barron's 600; SUA 22/11 v236: +41 bo/+614 the ETS/IIBC; SUA 23/11 v242: +4 bo/+56 the Barron's 600); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 05/12 v284: 5702->5706 (+4 the: set 380 17->21, zero/twice/pair/single); SUA 06/12 v285: 5706->5708 do +2 the stack (dong tu)/dozen (v285-008/022)", tot.v === 469 && tot.vc === 6228, JSON.stringify(tot));
  const st = w.eval("(__TCS.map(function(s){ var vs=s.steps.filter(function(x){return x[0]==='v';}); var cards=vs.reduce(function(a,x){return a+__TCV[+x.slice(1)].cards.length;},0); return {score: s.score, steps: s.steps.length, cards: cards}; }))");
  const cum = [367, 3234, 4018, 5206, 5849, 6228]; /* SUA 20/12 v308 Đợt C C2: cum moi do +40 the chang 200 (5 bo mong: 385/409/412/420/425) +32 the chang 960 (4 bo mong: 393/395/397/399); st cards [367,2867,784,1188,643,379] */ /* SUA 20/12 v308 Dot B (integrator): cum cu [512,3378,4162,5350,5993,6497] -> moi do chang 200 mat 186 the trung (512->326), cac chang khac khong doi; tong 6154 */ /* SUA 19/12 v308: [2858,3642,4830,5473]->[512,3378,4162,5350,5993,6497] do chang 200 moi (512 the) + Dot A v308; st cards [326,2866,784,1188,643,347] */ /* SUA 07/12 v286: [2978,3803,5048,5708]->[2858,3642,4830,5473] do 4b dedup 232 the prefix (st cards [2858,784,1188,643]) */ /* SUA 04/12 v281: [2966,3791,5036,5696]->[2972,3797,5042,5702] (+6 the so thu tu v281 vao bo 380, chang 450); SUA 05/12 v284: [2972,3797,5042,5702]->[2976,3801,5046,5706] (+4 the so dem v284 vao bo 380, chang 450) */ /* SUA 20/11 v226: +425 the vao chang 450; SUA 22/11 v235: +200 the vao chang 450; SUA 22/11 v236: +614 the vao chang 450; SUA 23/11 v242: +56 the vao chang 450 */
  let ok = st.length === 6 && st[0].steps === 149 && st[1].steps === 306 && st[2].steps === 174 && st[3].steps === 192 && st[4].steps === 143 && st[5].steps === 148 /* SUA 19/12 v308: 4 chang [304,172,189,143]->6 chang [145,306,173,192,143,145] */; /* SUA 08/12 v287 F-D B21: chang 600 171->172 */ /* SUA 29/11 v268 V2+V3: 296/156/178/136 -> 298/167/185/140; SUA 29/11 v266 W4: 282/142/166/124 -> 292/152/174/132; SUA 29/11 v266 W6: +4 buoc van hoa/chang (1 phat am + 1 Doc + 1 Noi + 1 role), 292/152/174/132 -> 296/156/178/136 */ /* v127: +2 bai Noi moi chang; SUA v152 S15: +2 bai Viet moi chang; SUA v214 (f): +w8,w9,w10 / +w11,w12 / +w13 */
  let c = 0; st.forEach((s, i) => { c += s.cards; if (c !== cum[i]) ok = false; });
  check("SUA 31/12 v332: chang 200 148->149 (+g59 A13), chang 600 173->174 (+g58 A13), tich luy the khong doi; SUA 26/12 v320: tich luy 3233->3234, 4017->4018, 5205->5206, 5848->5849 do +1 the tour (V236) vao chang 450; SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; TOEIC dot 14: lo trinh 149/306/174/192/143/148, tich luy 367/3234/4018/5206/5849/6228 (SUA 21/12 v310 GĐ3: 145->148 chang 200/960 do F3 +6 tram TC, tich luy the khong doi; SUA 20/12 v308 Đợt C C2: cum moi do +40 the chang 200 +32 the chang 960; (SUA 19/12 v308: 304/171/189/143->145/306/173/192/143/145, tich luy 2858/3642/4830/5473->512/3378/4162/5350/5993/6497) (SUA 07/12 v286: do 4b dedup the) (SUA 04/12 v281: 2966/3791/5036/5696->2972/3797/5042/5702 (+6 the so thu tu v281 vao bo 380, chang 450); SUA 05/12 v284: tich luy 2972/3797/5042/5702->2976/3801/5046/5706 (+4 the so dem v284 vao bo 380, chang 450); SUA 02/12 v273: +14 bai Viet w14-w27; SUA 29/11 v268 V2+V3: +18 tram g22-g39 +6 bai doc r120-r125 vao lo trinh; SUA 29/11 v266 W4: 282/142/166/124 -> 292/152/174/132; SUA 29/11 v266 W6: +4 buoc van hoa/chang, 292/152/174/132 -> 296/156/178/136) (SUA 20/11 v226: +29 buoc v290-v318 vao chang 450; SUA 22/11 v235: +14 buoc v319-v332 vao chang 450; SUA 23/11 v242: +4 buoc v374-v377 vao chang 450) (v127: +2 bai Noi moi chang; SUA v152 S15: +2 bai Viet moi chang; SUA dot (c2): chi doi so buoc lo trinh 750/900, tich luy tu khong doi); SUA 04/12 v280: buoc TC 301->304 (804->807); tich luy TC 2915/3740/4985/5645->2966/3791/5036/5696; SUA 04/12 v281: st[0].cards 2966->2972, tich luy 5696->5702 (+6 the so thu tu v281 vao bo 380); 'dung 1592' = 3192-1600 (SUA 19/12 v308: 1258->1778, tich luy qua chang 450 = 512+2866); 'dung 1644' (tich luy chang 600 tru bo cuoi kho 374-380: (3976-118)-2400=1458 (SUA 19/12 v308: 1124->1644); SUA 05/12 v284: st[0].cards 2972->2976, tich luy 5702->5706, +4 the so dem v284 vao bo 380); SUA 06/12 v285: tich luy 2976/3801/5046/5706->2978/3803/5048/5708 do +2 the vao bo 380, chang 450 (v285-008/022)", ok, JSON.stringify(st));
  check("SUA 26/12 v320: dung 1633->1634, 1499->1500 do +1 the tour vao chang 450 (tich luy 3233->3234, 4017->4018); SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; TOEIC dot 14: chang 450 vuot nguong 1600 dung 1634 the, chang 600 vuot nguong 2400 dung 1500 the (SUA 20/12 v308 Đợt C C2: 1592->1632, 1458->1498 do +40 the chang 200 +32 the chang 960; SUA 19/12 v308: 1258->1778, 1124->1644) (SUA 07/12 v286: 1378->1258, 1285->1124 do 4b dedup the) (SUA 20/11 v226: +29 buoc v290-v318 vao chang 450; SUA 22/11 v235: +14 buoc v319-v332 vao chang 450; SUA 23/11 v242: +4 buoc v374-v377 vao chang 450); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: st[0].cards 2966->2972, tich luy 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 05/12 v284: st[0].cards 2972->2976, tich luy 5702->5706 (+4 the so dem v284 vao bo 380), dung 1372->1376, dung 1284->1285 (SUA 06/12 v285; bo 380 them 2 the moi); tich luy TC 2915/3740/4985/5645->2966/3791/5036/5696; SUA 06/12 v285: dung 1376->1378, dung 1284->1285 do +2 the vao chang 450 (v285-008/022)", (st[0].cards + st[1].cards) === 3234 && c === 6228 /* SUA 19/12 v308: tich luy qua chang 450 = 512+2866=3378 (cu: st[0].cards=2858 vi chang 450 la chang dau); tong 5473->6497 */);
}
{
  const nv = w.eval("__TCV.slice(259,287)");
  check("TOEIC moi dot 14: 28 bo / 387 the (SUA 07/12 v286: 420->387 do 4b dedup the trong dot)", nv.length === 28 && nv.reduce((a, s) => a + s.cards.length, 0) === 387, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("TOEIC moi dot 14: the du 6 truong", nv.every((s) => s.cards.every((c) => c.w && c.ipa && c.vi && c.col && c.ex && c.exv)));
  check("TOEIC moi dot 14: moi bo 12-15 the (SUA 07/12 v286: 15 the -> 12-15 the do 4b dedup the trong dot; kich thuoc do duoc: 12-15)", nv.every((s) => s.cards.length >= 12 && s.cards.length <= 15));
  const oldTopics = new Set(w.eval("__TCV.slice(0,259)").map((s) => s.topic));
  const topicDup = nv.map((s) => s.topic).filter((t) => oldTopics.has(t));
  check("TOEIC moi dot 14: chu de moi, khong trung chu de cu", topicDup.length === 0, topicDup.join(","));
  const oldWords = new Set(w.eval("__TCV.slice(0,259)").flatMap((s) => s.cards.map((c) => c.w.toLowerCase())));
  const overlap = nv.flatMap((s) => s.cards.map((c) => c.w)).filter((x) => oldWords.has(x.toLowerCase()));
  check("TOEIC moi dot 14: 0 trung tu kho cu (so TRUC TIEP moi-vs-cu)", overlap.length === 0, overlap.join(","));
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.w.toLowerCase()));
  check("TOEIC moi dot 14: 0 trung trong dot moi", new Set(allNew).size === allNew.length);
// SUA 19/12 v308: chang 200 chen dau -> 450/600/750/900 la TC_STAGES[1..4] (cu [0..3])
    const s450 = w.eval("__TCS[1].steps"), s600 = w.eval("__TCS[2].steps");
  const beforeC0 = s450.slice(0, s450.indexOf("c0"));
  const beforeC1 = s600.slice(0, s600.indexOf("c1"));
  const v450 = []; for (let i = 259; i <= 284; i++) v450.push("v" + i);
  check("TOEIC dot 14: v259-v284 dung truoc c0 (chang 450)", v450.every((v) => beforeC0.indexOf(v) >= 0));
  check("TOEIC dot 14: v285-v286 dung truoc c1 (chang 600)", beforeC1.indexOf("v285") >= 0 && beforeC1.indexOf("v286") >= 0);
}
{
  const ck = w.eval("__TCK.map(function(c){return c.qs.length;})");
  check("TOEIC dot 14: kiem tra cuoi chang van 30 cau/chang (SUA 19/12 v308: x4->x6 chang)", JSON.stringify(ck) === "[30,30,30,30,30,30]" /* SUA 19/12 v308: x4->x6 chang */, JSON.stringify(ck));
  const mk = w.eval("__TCML.length + __TCMR.length");
  check("TOEIC dot 14: thi thu van 200 cau (100 Nghe + 100 Doc) (SUA 23/12 v315 W3-B: doc 103->100, bot 3 cau P7; SUA 23/12 v315 F1: doc 100->103, +1 nhom don P7)", mk === 200, String(mk));
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("TOEIC dot 14: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
