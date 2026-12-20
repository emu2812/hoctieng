// SOI 02/11 - mo bai EN tuan tu + hub thi thu + marker video dung + ZH expand.
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const vc = new VirtualConsole();
vc.on("jsdomError", e => console.log("JSDOM_ERROR: " + (e.message || e)));
function fresh() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
  w.eval("render();");
  return w;
}
function txt(el) { return (el ? (el.textContent || "") : "").replace(/\s+/g, " ").trim(); }
function ev(w, code) { try { return w.eval(code); } catch (e) { return "THROW:" + e.message; } }

console.log("===== EN mo tuan tu: gram0 -> listen0 -> gram1 -> read0 -> gram2 -> pron1 =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("en");');
  const seq = ["classroom", "gram0", "listen0", "gram1", "read0", "gram2", "pron1"];
  seq.forEach(function (id, i) {
    if (i > 0) w.eval("finishStep('" + seq[i - 1] + "');");
    w.eval("openStep(stepById('" + id + "'));");
    const t = txt(w.document.querySelector("#app"));
    const chip = (t.match(/Chương 1 · Bước \d\/7/g) || [])[0] || "-";
    console.log(id + ": mo=" + (ev(w, "curLesson && curLesson.step ? curLesson.step.id : 'null'") === id) + " | chip=" + chip + " | dau bai=" + t.slice(0, 150));
  });
  // gram0: vi du truoc quy tac?
  const w2 = fresh();
  w2.eval('chooseLandingTrack("en"); finishStep("classroom"); openStep(stepById("gram0"));');
  const t2 = txt(w2.document.querySelector("#app"));
  console.log("gram0: vi tri 'Vi du'=" + t2.indexOf("Ví dụ") + " | 'Quy tac'=" + t2.indexOf("Quy tắc") + " | 'Ly thuyet'=" + t2.indexOf("Lý thuyết") + " | doan dau=" + t2.slice(0, 400));
  // listen0: cau truc
  const w3 = fresh();
  w3.eval('chooseLandingTrack("en"); finishStep("classroom"); finishStep("gram0"); openStep(stepById("listen0"));');
  const t3 = txt(w3.document.querySelector("#app"));
  console.log("listen0: nut phat=" + (t3.indexOf("🔊") >= 0) + " | 'loi thoai'=" + (t3.indexOf("lời thoại") >= 0) + " | 'Cau 1'=" + (t3.indexOf("Câu 1") >= 0) + " | '+10 XP'=" + (t3.indexOf("+10 XP") >= 0) + " | dau=" + t3.slice(0, 400));
  // read0
  const w4 = fresh();
  w4.eval('chooseLandingTrack("en"); finishStep("classroom"); finishStep("gram0"); finishStep("listen0"); finishStep("gram1"); openStep(stepById("read0"));');
  const t4 = txt(w4.document.querySelector("#app"));
  console.log("read0: 'Cau 1'=" + (t4.indexOf("Câu 1") >= 0) + " | 'Dich'=" + (t4.indexOf("Dịch") >= 0 || t4.indexOf("dịch") >= 0) + " | dau=" + t4.slice(0, 400));
  // pron1
  const w5 = fresh();
  w5.eval('chooseLandingTrack("en"); finishStep("classroom"); finishStep("gram0"); finishStep("listen0"); finishStep("gram1"); finishStep("read0"); finishStep("gram2"); openStep(stepById("pron1"));');
  const t5 = txt(w5.document.querySelector("#app"));
  console.log("pron1: '44 am'=" + (t5.indexOf("44 âm") >= 0) + " | 'Phat am'=" + (t5.indexOf("Phát âm") >= 0) + " | 'Soi guong'=" + (t5.indexOf("Soi gương") >= 0) + " | dau=" + t5.slice(0, 300));
})();

console.log("\n===== HUB THI THU: EN 4.5 / TP I / TP II / TC =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("en"); openLesson({type: "mockTest", milestone: "4.5"});');
  const t = txt(w.document.querySelector("#app"));
  console.log("EN mock hub: co '40'=" + (t.indexOf("40") >= 0) + " | co 'Nghe'=" + (t.indexOf("Nghe") >= 0) + " | co 'Band uoc luong'=" + (t.indexOf("Band ước lượng") >= 0) + " | co 'tham khao'=" + (t.indexOf("tham khảo") >= 0));
  console.log("  hub text (800): " + t.slice(0, 800));
  const w2 = fresh();
  w2.eval('chooseLandingTrack("tp"); tpOpenStep("mI");');
  const t2 = txt(w2.document.querySelector("#app"));
  console.log("TP mock I: co '70'=" + (t2.indexOf("70") >= 0) + " | dau=" + t2.slice(0, 400));
  const w3 = fresh();
  w3.eval('chooseLandingTrack("tp"); tpOpenStep("mII");');
  const t3 = txt(w3.document.querySelector("#app"));
  console.log("TP mock II: co '104'=" + (t3.indexOf("104") >= 0) + " | dau=" + t3.slice(0, 400));
  const w4 = fresh();
  w4.eval('chooseLandingTrack("tc"); tcOpenStep("m200");');
  const t4 = txt(w4.document.querySelector("#app"));
  console.log("TC mock: co '200'=" + (t4.indexOf("200") >= 0) + " | dau=" + t4.slice(0, 400));
})();

console.log("\n===== MARKER VIDEO DUNG (quet ca videos[]) =====");
(function () {
  const w = fresh();
  const r = ev(w, "(function(){ var ks = Object.keys(GRAMMAR_VIDEOS); var noMark = []; var bbc = []; ks.forEach(function(k){ var v = GRAMMAR_VIDEOS[k]; var notes = []; if (v.note) notes.push(v.note); if (v.videos) v.videos.forEach(function(c){ if (c.note) notes.push(c.note); }); var all = notes.join(' '); if (/BBC|CỜ: dạy bằng tiếng Anh/.test(all)) bbc.push(k); else if (!/tiếng Việt|song ngữ|Vietsub|nghe tiếng Trung|Tiếng Việt/.test(all)) noMark.push(k); }); return JSON.stringify({total: ks.length, bbc: bbc.length, noMark: noMark.length, noMarkList: noMark}); })()");
  console.log("GRAMMAR_VIDEOS (dung): " + r);
})();

console.log("\n===== ZH_VOCAB_EXPAND: truong trong =====");
(function () {
  const w = fresh();
  const r = ev(w, "(function(){ var sets = ZH_VOCAB_EXPAND; var tot = 0, eHan = 0, ePin = 0, eVi = 0, eEx = 0; sets.forEach(function(s){ (s.cards || []).forEach(function(c){ tot++; if (!c.han) eHan++; if (!c.pinyin) ePin++; if (!c.vi) eVi++; if (!c.ex) eEx++; }); }); return JSON.stringify({sets: sets.length, cards: tot, emptyHan: eHan, emptyPinyin: ePin, emptyVi: eVi, emptyEx: eEx}); })()");
  console.log("ZH expand: " + r);
})();
console.log("\nDONE lesson2");
