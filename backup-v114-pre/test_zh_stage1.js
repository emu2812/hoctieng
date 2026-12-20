// Test B8 (28/10/2026): mo-dun rieng chặng 1 Trung — 1 mo-dun moi ky nang,
// chi dung tu chặng 1 + kiem tra cuoi chặng 1 tu dong co bai.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
const qa = (w, s) => [...w.document.querySelectorAll(s)];
const click = (w, s) => { const el = w.document.querySelector(s); if (el) el.click(); };
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.SpeechSynthesisUtterance = function (t) { this.text = t; };
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  try { var __lg = w.document.querySelector("#landGuest"); if (__lg) __lg.click(); var __le = w.document.querySelector("#landEn"); if (__le) __le.click(); } catch (e) {}
  return { w, html };
}
function toZh(w) { click(w, '[data-track-switch="zh"]'); }

console.log("\n== B8: mo-dun rieng chặng 1 ==");
{
  const { w } = loadWindow();
  const counts = w.eval(`(function () {
    var c = {};
    [['ZH_GRAMMAR','G'],['ZH_READING','R'],['ZH_LISTENING','L'],['ZH_SPEAK','S'],['ZH_ROLE','RO'],['ZH_WRITE','W']].forEach(function (kv) {
      c[kv[1]] = (eval(kv[0]) || []).filter(function (x) { return x.stage === 1; }).length;
      c[kv[1] + 'T'] = (eval(kv[0]) || []).length;
    });
    return c;
  })()`);
  check("S1 moi ky nang chặng 1 (SUA 01/11 dot noi-dung-giai-tri: G12 R11 L13 S11 RO1 W11 — them cum 7: 1G+1R+2L+1S+1W)", counts.G === 12 && counts.R === 11 && counts.L === 13 && counts.S === 11 && counts.RO === 1 && counts.W === 11, JSON.stringify(counts));
  check("S2 tong mo-dun 347 (G65 R61 L63 S61 RO32 W65, SUA 01/11 dot noi-dung-giai-tri: +6 muc chang 1; SUA 03/11 dot (e2): G+4, W+4)", counts.GT === 65 && counts.RT === 61 && counts.LT === 63 && counts.ST === 61 && counts.ROT === 32 && counts.WT === 65, JSON.stringify(counts));
  const vocab = w.eval(`(function () {
    var cardChars = {};
    var sets = [zhSetByKey('starter')].concat(zhStageSets(1));
    sets.forEach(function (d) { (d.set.cards || []).forEach(function (c) { for (var i = 0; i < c.han.length; i++) cardChars[c.han[i]] = true; }); });
    var allowed = { '的': 1, '在': 1, '很': 1, '个': 1 };
    var bad = [];
    function scan(s) {
      if (!s) return;
      for (var i = 0; i < s.length; i++) { var ch = s[i]; if (/[\\u4e00-\\u9fff]/.test(ch) && !cardChars[ch] && !allowed[ch]) bad.push(ch); }
    }
    ['ZH_GRAMMAR','ZH_READING','ZH_LISTENING','ZH_SPEAK','ZH_ROLE','ZH_WRITE'].forEach(function (k) {
      (eval(k) || []).forEach(function (m) {
        if (m.stage !== 1) return;
        scan(m.text); scan(m.speak);
        (m.examples || []).forEach(scan);
        (m.lines || []).forEach(function (l) { scan(l.han); });
        (m.turns || []).forEach(function (t) { scan(t.han); });
        (m.chunks || []).forEach(scan);
        (m.questions || []).forEach(function (q) { scan(q.q); (q.o || []).forEach(scan); });
      });
    });
    return bad;
  })()`);
  check("S3 moi chu Han trong mo-dun chặng 1 deu la tu chặng 1 (+ 的/在/很/个)", vocab.length === 0, vocab.join(","));
  const seq = w.eval("zhStageSeq(1).map(function (x) { return x.target.lesson.type; })");
  const cntS4 = {}; seq.forEach(t => { cntS4[t] = (cntS4[t] || 0) + 1; });
  let bestS4 = 0, runS4 = 0, prevS4 = null; seq.forEach(t => { runS4 = t === prevS4 ? runS4 + 1 : 1; prevS4 = t; if (runS4 > bestS4) bestS4 = runS4; });
  let winS4 = true; for (let i = 0; i <= seq.length - 10; i++) { if (new Set(seq.slice(i, i + 10)).size < 2) { winS4 = false; break; } }
  check("S4 trinh tu chặng 1 dan xen (SUA 01/11 dot dan-xen: 14 vocab + 12 gram + 11 read + 13 listen + 11 speak + role + 11 write = 73; SUA 02/11 dot (e1): 17 vocab + 12 gram + 11 read + 13 listen + 11 speak + role + 11 write = 76, bat dau bang tu vung, doan cung loai <= 10)",
    seq.length === 76 && cntS4.zhVocab === 17 && cntS4.zhGram === 12 && cntS4.zhRead === 11 && cntS4.zhListen === 13 && cntS4.zhSpeak === 11 && cntS4.zhRole === 1 && cntS4.zhWrite === 11 && seq[0] === "zhVocab" && bestS4 <= 10 && winS4, seq.join(","));
  const ct = w.eval("zhChapterTestCount(1)");
  check("S5 cong chặng 1: 76 buoc, can 61 (80%, SUA 01/11 dot noi-dung-giai-tri: 67->73, can 54->59; SUA 02/11 dot (e1): 73->76, can 59->61)", ct.total === 76 && ct.need === 61, JSON.stringify(ct));
  const parts = w.eval("zhChapterTestQuestions(1)");
  const nq = parts.reduce(function (a, p) { return a + p.qs.length; }, 0);
  check("S6 kiem tra cuoi chặng 1 co bai (10 ngu phap + 10 doc + 10 nghe = 30 cau, SUA 30/10 dot expand2: ngan hang chang 1 du)", nq === 30 && parts.length === 3, parts.map(function (p) { return p.name + ":" + p.qs.length; }).join(","));
}
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("go('roadmap')");
  check("S7 Ban do co mo-dun chặng 1 + nut kiem tra cuoi chặng 1", !!w.document.querySelector('[data-zhgram]') && !!w.document.querySelector('[data-zhchaptertest="1"]'));
  w.eval("go('practice')");
  const body = w.document.body.textContent || "";
  check("S8 tab Luyen tap co mo-dun chặng 1", body.includes("Nhà của tôi") && body.includes("Ăn tối ở nhà"));
}

console.log("\nTỔNG: PASS " + (total - fails) + " / FAIL " + fails);
process.exit(fails ? 1 : 0);
