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
  w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
    fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"];
const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
{
  const d = w.eval("({v: TC_VOCAB.length, vc: TC_VOCAB.reduce((a,s)=>a+s.cards.length,0), ml: TC_MOCK_L.length, mr: TC_MOCK_R.length, st: TC_STAGES.map((s)=>s.steps.length).join(','), tot: TC_STAGES.reduce((a,s)=>a+s.steps.length,0)})");
  check("TOEIC sau va dot 3: 290 bo / 4350 the (SUA 30/10 dot expand5: +30 bo; truoc do dot expand4: 49/735)", d.v === 290 && d.vc === 4350, JSON.stringify(d));
  check("TOEIC sau va dot 3: lo trinh 186+135+161+118=600 buoc (SUA 31/10 dot 18: noi 10 tram ngu phap + 30 bai luyen vao lo trinh, sua level 7 tram; truoc dot 18: 123+66+100+59=348)", d.st === "186,135,161,118" && d.tot === 600, JSON.stringify(d));
  check("TOEIC sau va dot 3: thi thu 100+100=200 cau (SUA 30/10 dot expand3)", d.ml === 100 && d.mr === 100, JSON.stringify(d));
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
  const in450 = w.eval("TC_STAGES[0].steps.slice(0, TC_STAGES[0].steps.indexOf('c0'))");
  check("TOEIC moi dot 2: v19-v24 nam trong chang 450 truoc nut kiem tra", ["v19", "v20", "v21", "v22", "v23", "v24"].every((v) => in450.includes(v)), in450.join(","));
}
{
  const src = fs.readFileSync(DIR + "/content-new.js", "utf8") + fs.readFileSync(DIR + "/index.html", "utf8");
  check("TOEIC dot 2: ID video cam = 0", BANNED.every((id) => !src.includes(id)));
  check("TOEIC dot 3: man thi thu ghi ro 200/200 du cau goi san sang thi (SUA 30/10 dot expand3)", src.includes("200/200 câu (100%)") && src.includes('đủ câu để gọi là "sẵn sàng thi"'));
}
console.log("TONG EXPAND2 TOEIC: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
