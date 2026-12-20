/* Test dot v57 04/11/2026: DOI CHIEU VI DU TIENG TRUNG + TIENG HAN TRONG NHIEM VU COT MOC.
   Pham vi: CHI khoi MILESTONES zh (6 nhiem vu) va tp (8 nhiem vu) cua v56.
   KHONG dung kho tu vung HSK 5.400 the (de dot sau).
   Ket qua doi chieu v57: 43 don vi vi du (zh 18, tp 25) deu dung — 0 sua, 0 gan co.
   - ZH: 17 muc co pinyin doi chieu tung am tiet bang pypinyin 0.55.0 (tu dien) +
     doi chieu ngoai: 羽毛球 yǔmáoqiú (Collins/Transparent), 垃圾分类 lājī fēnlèi
     (China Daily/Wiktionary). Cac truong hop pypinyin khac file deu la dang noi
     chuan: thanh nhe (学生 xuésheng, 认识 rènshi, 朋友 péngyou, 谢谢 xièxie,
     箱子 xiāngzi, 我们 wǒmen, 觉得 juéde, 得 bo ngu trong 玩得) va bien dieu
     一杯 yì bēi (一 truoc thanh 1 -> thanh 4).
   - TP: doi chieu ngu phap + dich Viet tung cau; doi chieu ngoai: so tu nhien
     truoc don vi dem (네 명, 여덟 시, 한 장), thi tuong lai -ㄹ/을 거예요,
     기대돼요 (기대되다 + -아/어요, 되+어=돼).
   Check "0 co" khoa ket qua nay: neu dot sau sua/gan co mot vi du cot moc thi
   phai cap nhat check nay + bang doi chieu v57, khong tu y xoa check.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_milestone_v57.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + String(extra).slice(0, 300) : "")); }
}
function loadWindow(lsState) {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  if (lsState) w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(lsState));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines +
    "\n;window.__TEST_CONTENT = CONTENT;");
  return w;
}
const SEED = { entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} };

/* (1) Cache v57 + so lieu cu khong doi */
check("cache sw.js = v59 (SUA 04/11 dot v59: bump cache v58 -> v59)", fs.readFileSync(DIR + "/sw.js", "utf8").indexOf('ielts-cache-v59') >= 0);
{
  const w = loadWindow(SEED);
  const d = w.eval("({v: __TEST_CONTENT.vocab.length, vc: __TEST_CONTENT.vocab.reduce((a,s)=>a+(s.cards||[]).length,0), rd: __TEST_CONTENT.reading.length, ch: RB_CHAPTER_MAP.length, c1: RB_CH1_STEPS.length, gate: RB_CH1_GATE_NEED})");
  check("tu vung 323 bo / 6492 the", d.v === 323 && d.vc === 6492, JSON.stringify(d));
  check("truyen 169, 13 chuong, chuong 1: 8 buoc / cong 6", d.rd === 169 && d.ch === 13 && d.c1 === 8 && d.gate === 6, JSON.stringify(d));
}

/* (2) Cau truc MILESTONES khong doi: 31 muc, zh 6, tp 8 */
{
  const w = loadWindow(SEED);
  const d = w.eval(`(() => {
    const out = { en: Object.keys(MILESTONES.en).length, zh: Object.keys(MILESTONES.zh).length, tc: Object.keys(MILESTONES.tc).length, tp: Object.keys(MILESTONES.tp).length };
    out.total = out.en + out.zh + out.tc + out.tp;
    const zhPy = []; const tpUnits = []; let zhUnits = 0;
    Object.keys(MILESTONES.zh).forEach(k => {
      const m = MILESTONES.zh[k];
      (m.example || []).forEach(e => { zhPy.push(e); zhUnits++; });
      (m.dialogue || []).forEach(e => { zhPy.push(e); zhUnits++; });
      if (m.model) zhUnits++;
    });
    Object.keys(MILESTONES.tp).forEach(k => {
      const m = MILESTONES.tp[k];
      (m.example || []).forEach(e => tpUnits.push(e));
      (m.dialogue || []).forEach(e => tpUnits.push(e));
      if (m.model) tpUnits.push({ t: m.model, vi: m.modelNote || "" });
    });
    out.zhPy = zhPy.length; out.zhUnits = zhUnits; out.tpUnits = tpUnits.length;
    out.zhPyOk = zhPy.every(e => e.t && e.py && e.vi);
    out.tpOk = tpUnits.every(e => e.t && e.vi !== undefined && e.t.length > 0);
    out.flag = JSON.stringify(MILESTONES.zh) + JSON.stringify(MILESTONES.tp);
    return out;
  })()`);
  check("MILESTONES du 31 (EN 13, ZH 6, TC 4, TP 8)", d.en === 13 && d.zh === 6 && d.tc === 4 && d.tp === 8 && d.total === 31, JSON.stringify(d));
  check("ZH: 17 muc co pinyin, deu du t/py/vi", d.zhPy === 17 && d.zhPyOk, "zhPy=" + d.zhPy + " ok=" + d.zhPyOk);
  check("ZH: 18 don vi (17 co pinyin + 1 bai mau viet zh4)", d.zhUnits === 18, "zhUnits=" + d.zhUnits);
  check("TP: 25 don vi, deu du t/vi", d.tpUnits === 25 && d.tpOk, "tpUnits=" + d.tpUnits + " ok=" + d.tpOk);
  check("v57: 0 co '(can doi chieu giao trinh)' trong cot moc zh+tp", d.flag.indexOf("cần đối chiếu giáo trình") < 0);
}

console.log("\nTONG MILESTONE V57: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
