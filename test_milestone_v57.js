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
  // SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
  w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines +
    "\n;window.__TEST_CONTENT = CONTENT;");
  return w;
}
const SEED = { entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} };

/* (1) Cache v57 + so lieu cu khong doi */
check("cache sw.js = v225 (SUA 20/11 v225: pin cache stale tu v59, cap nhat theo CACHE_VERSION hien tai; SUA 04/11 dot v59: bump cache v58 -> v59); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", fs.readFileSync(DIR + "/sw.js", "utf8").indexOf('ielts-cache-v359') >= 0);
{
  const w = loadWindow(SEED);
  const d = w.eval("({v: __TEST_CONTENT.vocab.length, vc: __TEST_CONTENT.vocab.reduce((a,s)=>a+(s.cards||[]).length,0), rd: __TEST_CONTENT.reading.length, ch: RB_CHAPTER_MAP.length, c1: RB_CH1_STEPS.length, gate: RB_CH1_GATE_NEED})");
  check("SUA 01/01 v335: 574->575, 13806->13821 do +1 bo/+15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; tu vung 574 bo / 13798 the (SUA 19/12 v308: 423/8552->574/13783 do Đợt A +151 bộ/+5.231 thẻ từ lõi EN; SUA 15/12 v303 L-08: 422/8532->423/8552 do bo 24 doi thanh bo chao hoi + bo cu doi thanh bo phu 422; SUA 07/12 v286: 8592->8532 do 4b gop 10 cap + xoa 1 ban sao EXPAND4; SUA 05/12 v284: 8579->8590 do +10 the so dem bo 421 + 1 the 'shambles' bo 371; SUA 28/11 v266 E11: +190 the; SUA 17/11 v213: +6 bo/120 the Band 0, 323->329 bo; SUA 20/11 v225: +48 bo/950 the EN C2 moi; SUA 03/12 v276: +44 bo/903 the EN C2 moi); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 06/12 v285: EN +2 the bo 421", d.v === 575 && d.vc === 13821 /* SUA 23/12 v315 F5b: vc 13783->13785 do F5a +1 the recess bo 53 (13784->13785); F5b: drift co san (W1-G +1 the 'speciality') */, JSON.stringify(d));
  check("truyen 204, 18 chuong, chuong 1: 7 buoc / cong {need:6,total:7} (SUA 23/12 v315 F5b P2-S2-13: 14->18 chuong) (SUA 19/12 v308: 194->204 do +10 bai Doc C2; SUA 15/12 v303: 8->7 do bo buoc test; SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), truyen 191->194; SUA 07/12 v286: gate 6 -> object {need:6,total:7} do inline index.html override RB_CH1_GATE_NEED; SUA 05/12 v284: truyen 186->187 do +1 bai van hoa tranh luan; SUA 29/11 v266 W6: +4 bai Doc van hoa, 182->186; SUA 28/11 v266 E16: +13 bo reading; SUA 20/11 v225: +1 chuong Band 8,5 moi); SUA 06/12 v285: Doc +4 bai van hoa v285-012", d.rd === 204 && d.ch === 18 && d.c1 === 7 && JSON.stringify(d.gate) === JSON.stringify({ need: 6, total: 7 }), JSON.stringify(d));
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
  check("MILESTONES du 38 (EN 18, ZH 6, TC 6, TP 8) (SUA 23/12 v315 F5b P2-S2-13: 34->38 do +4 cot moc chang dem/nang cao) (SUA 20/12 v308 Dot B G2-TC: TC 4->6) (SUA 20/11 v225: +1 cot moc Band 8,5 moi)", d.en === 18 && d.zh === 6 && d.tc === 6 && d.tp === 8 && d.total === 38, JSON.stringify(d));
  check("ZH: 17 muc co pinyin, deu du t/py/vi", d.zhPy === 17 && d.zhPyOk, "zhPy=" + d.zhPy + " ok=" + d.zhPyOk);
  check("ZH: 18 don vi (17 co pinyin + 1 bai mau viet zh4)", d.zhUnits === 18, "zhUnits=" + d.zhUnits);
  check("TP: 25 don vi, deu du t/vi", d.tpUnits === 25 && d.tpOk, "tpUnits=" + d.tpUnits + " ok=" + d.tpOk);
  check("v57: 0 co '(can doi chieu giao trinh)' trong cot moc zh+tp", d.flag.indexOf("cần đối chiếu giáo trình") < 0);
}

console.log("\nTONG MILESTONE V57: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;