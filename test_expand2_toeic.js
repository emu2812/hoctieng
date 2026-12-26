// Test dot bo sung 2 TOEIC 30/10/2026 (chi append, khong sua noi dung cu).
// Assert: (1) so luong that sau va: 25 bo/375 the, lo trinh 27+18+22+19=86 buoc
// (chang 450: 21 -> 27); thi thu van 50+50=100 cau; (2) phan moi slice(19):
// 6 bo/90 the, du 6 truong, 0 trung kho cu, 0 trung trong dot moi;
// (3) buoc vocab moi chay duoc qua tcStepMeta (v19-v24) va nam trong chang 450;
// (4) ID video cam = 0; (5) man thi thu co dong "chua du de goi san sang thi".
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand2_toeic.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
function loadWindow(lsState) {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(lsState));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  // SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
  w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"];
const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
{
  const d = w.eval("({v: TC_VOCAB.length, vc: TC_VOCAB.reduce((a,s)=>a+s.cards.length,0), ml: TC_MOCK_L.length, mr: TC_MOCK_R.length, st: TC_STAGES.map((s)=>s.steps.length).join(','), tot: TC_STAGES.reduce((a,s)=>a+s.steps.length,0)})");
  check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; TOEIC sau va dot 3: 469 bo / 6228 the (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B (integrator): 6497->6154 do xoa 343 the trung headword (G2 fix_06), do lai runtime; SUA 19/12 v308: 381/5473->469/6497 Dot A v308) (SUA 07/12 v286: 5708->5473 do 4b dedup 232 the prefix + 3 the bo moi; SUA 20/11 v226: +29 bo/+425 the Barron's 600; SUA 22/11 v235: +14 bo/+200 the ETS/IIBC; SUA 22/11 v236: +41 bo/+614 the ETS/IIBC; SUA 23/11 v242: +4 bo/+56 the Barron's 600) (SUA 30/10 dot expand5: +30 bo; truoc do dot expand4: 49/735); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 05/12 v284: 5702->5706 (+4 the: set 380 17->21, zero/twice/pair/single); SUA 06/12 v285: 5706->5708 do +2 the stack (dong tu)/dozen (v285-008/022)", d.v === 469 && d.vc === 6228, JSON.stringify(d));
  check("TOEIC sau va dot 3: lo trinh 148+306+173+192+143+148=1110 (SUA 20/12 v310 F3: 1104->1110, chang 200 +3, chang 960 +3; SUA 19/12 v308: 304+172+189+143=808->148+306+173+192+143+148=1110) buoc (SUA 02/12 v273: +14 bai Viet w14-w27, 790->804; SUA 29/11 v268 V2+V3: +18 tram g22-g39 +6 bai doc r120-r125 vao lo trinh; SUA 20/11 v226: +29 buoc v290-v318 vao chang 450; SUA 22/11 v235: +14 buoc v319-v332 vao chang 450; SUA 23/11 v242: +4 buoc v374-v377 vao chang 450; SUA 29/11 v266 W4: +8 nhap vai o0-o31 + 4 phat am p4-p7) (v127: +8 bai Noi s0-s7; SUA v152 S15: +8 bai Viet w0-w7, 2 moi chang; SUA v167 F3: +4 buoc phat am p0-p3 (1 dau moi chang)) (SUA 31/10 dot 18: noi 10 tram ngu phap + 30 bai luyen vao lo trinh, sua level 7 tram; truoc dot 18: 123+66+100+59=348); SUA 04/12 v280: buoc TC 301->304 (804->807); SUA 09/12 v287 F-D B21: +p12 topic 6 (chang 600), 807->808", d.st === "148,306,173,192,143,148" && d.tot === 1110, JSON.stringify(d));
  check("TOEIC sau va dot 3: thi thu 100+100=200 cau (SUA 23/12 v315 W3-B: doc 103->100, bot 3 cau P7; SUA 23/12 v315 F1: doc 100->103, +1 nhom don P7; SUA 30/10 dot expand3)", d.ml === 100 && d.mr === 100, JSON.stringify(d));
}
{
  const nv = w.eval("TC_VOCAB.slice(19, 25)"); // SUA 30/10 dot expand3: gioi han batch dot 2 (6 bo moi nam o 25-30)
  check("TOEIC moi dot 2: 6 bo / 90 the", nv.length === 6 && nv.reduce((a, s) => a + s.cards.length, 0) === 90, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("TOEIC moi dot 2: the du 6 truong", nv.every((s) => s.cards.every((c) => c.w && c.ipa && c.vi && c.col && c.ex && c.exv)));
  const oldWords = new Set(w.eval("TC_VOCAB.slice(0,19)").flatMap((s) => s.cards.map((c) => c.w.toLowerCase())));
  const overlap = nv.flatMap((s) => s.cards.map((c) => c.w)).filter((x) => oldWords.has(x.toLowerCase()));
  check("TOEIC moi dot 2: 0 trung tu kho cu", overlap.length === 0, overlap.join(","));
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.w.toLowerCase()));
  check("TOEIC moi dot 2: 0 trung trong dot moi", new Set(allNew).size === allNew.length);
  check("TOEIC moi dot 2: chu de dung 6 chu de chang 450", JSON.stringify(nv.map((s) => s.topic)) === JSON.stringify(["Đặt lịch và cuộc hẹn", "Thư từ và bưu phẩm", "Đi lại trong thành phố vì công việc", "Văn phòng phẩm và đồ dùng văn phòng", "Ăn trưa và nghỉ giải lao ở công sở", "Bảo trì và sửa chữa văn phòng"]));
}
{
  const metas = w.eval("[19,20,21,22,23,24].map(function(i){ return tcStepMeta('v'+i); })");
  check("TOEIC moi dot 2: buoc v19-v24 chay duoc qua tcStepMeta", metas.every((m) => m && m.kind === "vocab"), JSON.stringify(metas));
// SUA 19/12 v308: chang 200 chen dau -> 450/600/750/900 la TC_STAGES[1..4] (cu [0..3])
    const in450 = w.eval("TC_STAGES[1].steps.slice(0, TC_STAGES[1].steps.indexOf('c0'))");
  check("TOEIC moi dot 2: v19-v24 nam trong chang 450 truoc nut kiem tra", ["v19", "v20", "v21", "v22", "v23", "v24"].every((v) => in450.includes(v)), in450.join(","));
}
{
  const src = fs.readFileSync(DIR + "/content-new.js", "utf8") + fs.readFileSync(DIR + "/index.html", "utf8");
  check("TOEIC dot 2: ID video cam = 0", BANNED.every((id) => !src.includes(id)));
  check("TOEIC dot 3: man thi thu ghi ro 200/200 du cau goi san sang thi (SUA 30/10 dot expand3)", src.includes("200/200 câu (100%)") && src.includes('đủ câu để gọi là "sẵn sàng thi"'));
}
console.log("TONG EXPAND2 TOEIC: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
