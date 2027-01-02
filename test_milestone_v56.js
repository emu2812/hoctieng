/* Test dot v56 04/11/2026: Nhiem vu giao tiep that — cot moc cuoi moi chang.
   Assert: (1) so lieu cu khong doi (tu vung 377 bo / 7562 the — SUA 17/11 v213: +6 bo/120 the Band 0, nghe ngan 256,
   nghe dai 130, truyen 169, 14 chuong, chuong 1: 8 buoc / cong 6);
   (2) MILESTONES du 34 muc (EN 14, ZH 6, TC 6, TP 8) (SUA 20/12 v308 Dot B G2-TC: TC 4->6), dung dang theo loai, khoa
   chang khop chang that, dap an nghe trong khoang;
   (3) cong 80% khong doi sau khi ve hang cot moc (rbGateSteps giu nguyen);
   (4) probe render that: Ban do 4 track deu co nut cot moc; 1 nhiem vu moi loai
   (noi EN, nghe ZH, viet TC, viet TP) lam duoc tron vong, dau hoan thanh hien
   dung o trang chu bang ngon ngu ket qua; phat am khong bi danh dau xong.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_milestone_v56.js */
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
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); }
const SEED = { entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} };

/* (1) So lieu cu khong doi */
{
  const w = loadWindow(SEED);
  const d = w.eval("({v: __TEST_CONTENT.vocab.length, vc: __TEST_CONTENT.vocab.reduce((a,s)=>a+(s.cards||[]).length,0), ln: __TEST_CONTENT.listening.length, lp: __TEST_CONTENT.listeningPlus.length, rd: __TEST_CONTENT.reading.length, ch: RB_CHAPTER_MAP.length, c1: RB_CH1_STEPS.length, gate: RB_CH1_GATE_NEED})");
  check("SUA 01/01 v335: 574->575, 13806->13821 do +1 bo/+15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; tu vung 574 bo / 13798 the (SUA 19/12 v308: 423/8552->574/13783 do Đợt A +151 bộ/+5.231 thẻ từ lõi EN; SUA 15/12 v303 L-08: 422/8532->423/8552 do bo 24 doi thanh bo chao hoi + bo cu doi thanh bo phu 422; SUA 07/12 v286: 8592->8532 do 4b gop 10 cap + xoa 1 ban sao EXPAND4; SUA 05/12 v284: 8579->8590 do +10 the so dem bo 421 + 1 the 'shambles' bo 371; SUA 28/11 v266 E11: +190 the; SUA 17/11 v213: +6 bo/120 the Band 0, 323->329 bo; SUA 03/12 v276: +44 bo/903 the EN C2 moi); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 06/12 v285: EN +2 the bo 421", d.v === 575 && d.vc === 13821 /* SUA 23/12 v315 F5b: vc 13783->13785 do F5a +1 the recess bo 53 (13784->13785); F5b: drift co san (W1-G +1 the 'speciality') */, JSON.stringify(d));
  check("nghe ngan 266, nghe dai 174, truyen 204 (SUA 19/12 v308: 256/164/194->266/174/204 do +10 bai moi kho C2; SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), truyen 191->194; SUA 05/12 v284: nghe dai 156->164 do +8 bo S4, truyen 186->187 do +1 bai van hoa tranh luan; SUA 05/12 v282: nghe dai 146->156 do +10 bo Nghe dai §6.8; SUA 29/11 v266 W6: +4 bai Doc van hoa, 182->186; SUA 28/11 v266 E02: +8 bo completion; SUA 28/11 v266 E16: +13 bo reading; SUA 28/11 v265: +6 bo labelling); SUA 06/12 v285: Doc +4 bai van hoa v285-012", d.ln === 266 && d.lp === 174 && d.rd === 204, JSON.stringify(d));
  check("18 chuong, chuong 1: 7 buoc / cong {need:6,total:7} (SUA 23/12 v315 F5b P2-S2-13: 14->18 chuong) (SUA 15/12 v303: 8->7 do bo buoc test; SUA 07/12 v286: gate 6 -> object {need:6,total:7} do inline index.html override RB_CH1_GATE_NEED)", d.ch === 18 && d.c1 === 7 && JSON.stringify(d.gate) === JSON.stringify({ need: 6, total: 7 }), JSON.stringify(d));
  check("cache sw.js = v268 (SUA 20/11 v225: pin cache stale tu v59, cap nhat theo CACHE_VERSION hien tai; SUA 04/11 dot v59: bump cache v58 -> v59; SUA 29/11 v268: bump v267 -> v268); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", fs.readFileSync(DIR + "/sw.js", "utf8").indexOf('ielts-cache-v359') >= 0);
}

/* (2) Du lieu MILESTONES */
{
  const w = loadWindow(SEED);
  const d = w.eval(`(() => {
    const out = { en: Object.keys(MILESTONES.en).length, zh: Object.keys(MILESTONES.zh).length, tc: Object.keys(MILESTONES.tc).length, tp: Object.keys(MILESTONES.tp).length };
    out.total = out.en + out.zh + out.tc + out.tp;
    out.kinds = {}; out.bad = [];
    Object.keys(MILESTONES).forEach(tr => Object.keys(MILESTONES[tr]).forEach(k => {
      const m = MILESTONES[tr][k];
      out.kinds[m.kind] = (out.kinds[m.kind] || 0) + 1;
      if (!m.title || !m.situation || !m.guide || !m.outcome) out.bad.push(tr + ":" + k + " thieu truong co ban");
      if (m.kind === "speak" && (!m.example || !m.example.length)) out.bad.push(tr + ":" + k + " thieu example");
      if (m.kind === "listen") {
        if (!m.dialogue || m.dialogue.length < 2 || !m.questions || !m.questions.length) out.bad.push(tr + ":" + k + " listen thieu");
        (m.questions || []).forEach((qq, qi) => { if (qq.a < 0 || qq.a >= qq.o.length || !qq.why) out.bad.push(tr + ":" + k + " q" + qi + " dap an sai"); });
      }
      if (m.kind === "write" && (!m.prompt || !m.model || !m.modelNote)) out.bad.push(tr + ":" + k + " write thieu");
    }));
    out.enBandsOk = RB_CHAPTER_MAP.every(c => !!MILESTONES.en[c.band]) && Object.keys(MILESTONES.en).length === RB_CHAPTER_MAP.length;
    out.zhOk = [1, 2, 3, 4, 5, 6].every(s => !!MILESTONES.zh[s]);
    out.tcOk = TC_STAGES.every(s => !!MILESTONES.tc[s.score]);
    out.tpOk = TP_STAGES.every((s, i) => !!MILESTONES.tp[i]);
    return out;
  })()`);
  check("MILESTONES du 38 muc (EN 18, ZH 6, TC 6, TP 8) (SUA 23/12 v315 F5b P2-S2-13: 34->38 do +4 cot moc chang dem/nang cao) (SUA 20/12 v308 Dot B G2-TC: TC 4->6 do +200 speak, +960 listen)", d.total === 38 && d.en === 18 && d.zh === 6 && d.tc === 6 && d.tp === 8, JSON.stringify(d));
  check("MILESTONES co ca 3 loai (noi/nghe/viet) (SUA 23/12 v315 F5b P2-S2-13: speak 17->21 do 4 cot moc moi dung lai object chang goc Band 0/2,0/8,5 — deu loai Noi) (SUA 20/12 v308 Dot B G2-TC: speak 16->17, listen 9->10 do +200 speak, +960 listen)", d.kinds.speak === 21 && d.kinds.listen === 10 && d.kinds.write === 7 /* SUA 20/11 v225: +1 cot moc Noi Band 8,5 moi */, JSON.stringify(d.kinds));
  check("MILESTONES dung dang, dap an trong khoang", d.bad.length === 0, d.bad.join(" | "));
  check("khoa chang khop chang that ca 4 track", d.enBandsOk && d.zhOk && d.tcOk && d.tpOk, JSON.stringify({ en: d.enBandsOk, zh: d.zhOk, tc: d.tcOk, tp: d.tpOk }));
}

/* (3) Cong 80% khong doi */
{
  const w = loadWindow(SEED);
  const before = w.eval("RB_CHAPTER_MAP.map(c => rbGateSteps(c.band).length).join(',')");
  w.eval("RB_CHAPTER_MAP.forEach(c => msRowHTML('en', c.band)); TC_STAGES.forEach(s => msRowHTML('tc', s.score)); TP_STAGES.forEach((s, i) => msRowHTML('tp', i)); [1,2,3,4,5,6].forEach(s => msRowHTML('zh', s));");
  const after = w.eval("RB_CHAPTER_MAP.map(c => rbGateSteps(c.band).length).join(',')");
  check("cong 80% giu nguyen sau khi ve hang cot moc", before === after, before + " -> " + after);
  check("chapterTestDone khong bi dong vao khi chi ve hang", w.eval("Object.keys(state.chapterTestDone || {}).length") === 0);
}


function openAllLazy(w, tr) {
  /* v170 N3: ban do nap luoi — mo het than chuong/chang chua nap truoc khi dem.
     EN: bam nut [data-chapter] cua section chua [data-lazy-body];
     ZH: bam summary cua details[data-zhlazy]; TC/TP: bam nut [data-stage-node]
     cua section chua [data-lazy-stage]. Nap dong bo ngay khi bam. */
  var guard = 0;
  if (tr === "en") {
    while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
      var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
      var btn = sec && sec.querySelector("[data-chapter]");
      if (!btn) break;
      btn.click();
    }
  } else if (tr === "zh") {
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 10) {
      var det = w.document.querySelector("#app [data-zhlazy]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else {
    while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
      var sec2 = w.document.querySelector("#app [data-lazy-stage]").closest("section");
      var btn2 = sec2 && sec2.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click();
    }
  }
}

/* (4) Probe render that */
{
  const w = loadWindow(SEED);
  /* 4a. Ban do EN: 13 nut cot moc */
  w.eval("go('roadmap')");
  openAllLazy(w, "en"); /* v170 N3: nut cot moc o than chuong nap luoi */
  check("Ban do EN co 18 nut cot moc (SUA 23/12 v315 F5b P2-S2-13: 14->18 do +4 chang; SUA 20/11 v225: +1 nut cot moc Band 8,5 moi)", qa(w, "[data-ms]").length === 18, qa(w, "[data-ms]").length);
  check("nut cot moc EN ghi ro buoc cuoi cua chang", txt(w, "#app").indexOf("bước cuối của chặng") >= 0);
  /* 4b. Nhiem vu noi EN tron vong */
  w.eval("openLesson({type:'milestone', track:'en', stageKey:'Band 2,0'})");
  check("nhiem vu noi EN hien 4 cau mau co nut nghe", qa(w, "[data-msplay]").length === 4, qa(w, "[data-msplay]").length);
  check("nhiem vu noi EN co nut hoan thanh", !!q(w, "#msDoneSpeak"));
  check("nhiem vu noi EN ghi ro khong phai diem may cham", txt(w, "#app").indexOf("không phải điểm máy chấm") >= 0);
  click(w, "#msDoneSpeak");
  check("noi EN xong: milestoneDone ghi dung outcome", w.eval("state.milestoneDone['en:Band 2,0'] && state.milestoneDone['en:Band 2,0'].outcome") === "đã nói được đoạn giới thiệu bản thân");
  check("noi EN xong: tom tat hien outcome", txt(w, "#app").indexOf("đã nói được đoạn giới thiệu bản thân") >= 0);
  w.eval("go('home')");
  /* SUA v267 TRIAGE-B (A2): the "Da giao tiep duoc" da bo khoi trang chu ("Nhiem vu
     cuoi chang" = The gioi cap do) — ket qua cot moc hien o dong cot moc tren Ban
     do (msRowHTML, da xac minh bang jsdom: roadmap hien outcome sau khi xong). */
  check("trang chu EN khong con the Da giao tiep duoc (A2)", !q(w, "#msHomeCard"));
  w.eval("go('roadmap')");
  openAllLazy(w, "en"); /* mo than chuong nap luoi de thay dong cot moc */
  check("ban do EN hien dau 'da giao tiep duoc' o dong cot moc", txt(w, "#app").indexOf("đã nói được đoạn giới thiệu bản thân") >= 0);
  /* 4c. Nhiem vu nghe ZH tron vong: tra loi dung het y chinh */
  w.eval("openLesson({type:'milestone', track:'zh', stageKey:2})");
  check("nhiem vu nghe ZH hien hoi thoai + cau hoi", qa(w, "[data-msline]").length === 4 && qa(w, "[data-msq]").length === 8, "lines=" + qa(w, "[data-msline]").length + " opts=" + qa(w, "[data-msq]").length);
  check("nghe ZH chua co nut hoan thanh khi chua tra loi dung", !q(w, "#msDoneListen"));
  click(w, '[data-msq="0:0"]');
  click(w, '[data-msq="1:0"]');
  check("nghe ZH tra loi dung het thi hien nut hoan thanh", !!q(w, "#msDoneListen"));
  click(w, "#msDoneListen");
  check("nghe ZH xong: milestoneDone ghi dung outcome", w.eval("state.milestoneDone['zh:2'] && state.milestoneDone['zh:2'].outcome") === "đã nghe hiểu đoạn mua đồ và trả lời đúng ý chính");
  /* 4d. Nhiem vu viet TC 6 buoc Builder (v185; khach: tu doi chieu, khong co nut AI) */
  w.eval("openLesson({type:'milestone', track:'tc', stageKey:750})");
  check("viet TC hien de + Builder 6 buoc", txt(w, "#app").indexOf("dời cuộc họp") >= 0 && txt(w, "#app").indexOf("Bước 0: Đọc đề") >= 0);
  click(w, "#wbNext"); // 0 -> 1
  q(w, "#wbIdeas").value = "Ý 1: dời cuộc họp sang thứ Năm.\nÝ 2: có việc gấp sáng mai.";
  click(w, "#wbNext"); // 1 -> 2
  q(w, "#wbOutline").value = "Mở đầu: xin dời họp.\nThân bài: lý do + đề xuất giờ mới.\nKết bài: nhờ xác nhận.";
  click(w, "#wbNext"); // 2 -> 3
  q(w, ".wbSent").value = "Dear Anna, I want to move the meeting to Thursday at 9 o'clock because I am busy tomorrow. Please let me know if it is OK. Thank you, Lan";
  click(w, "#wbNext"); // 3 -> 4
  click(w, "#wbNext"); // 4 -> 5
  check("viet TC buoc 5 hien doi chieu 2 cot + tu doi chieu (khach, khong AI)", txt(w, "#app").indexOf("Bài mẫu") >= 0 && txt(w, "#app").indexOf("không phải điểm máy chấm") >= 0 && !q(w, "#wbAiBtn"));
  q(w, "#wbRewrite").value = "Dear Anna, I am writing to ask if we can move tomorrow's meeting to Thursday at 9 o'clock. I have an urgent task tomorrow morning. Please let me know if Thursday works for you. Thank you, Lan";
  click(w, "#wbSave");
  check("viet TC xong: milestoneDone ghi dung outcome + luu ca 2 ban", w.eval("state.milestoneDone['tc:750'] && state.milestoneDone['tc:750'].outcome") === "đã viết được email công việc ngắn" && !!w.eval("state.milestoneDone['tc:750'].draft") && !!w.eval("state.milestoneDone['tc:750'].rewrite"));
  /* 4e. Nhiem vu viet TP 6 buoc Builder (v185) */
  w.eval("openLesson({type:'milestone', track:'tp', stageKey:3})");
  click(w, "#wbNext"); // 0 -> 1
  q(w, "#wbIdeas").value = "Ý 1: đi Seoul.\nÝ 2: thăm cung điện.";
  click(w, "#wbNext"); // 1 -> 2
  q(w, "#wbOutline").value = "Mở đầu: kế hoạch cuối tuần.\nThân bài: đi đâu, làm gì.\nKết bài: mong chờ.";
  click(w, "#wbNext"); // 2 -> 3
  q(w, ".wbSent").value = "이번 주말에 저는 서울에 갈 거예요. 친구와 함께 갈 거예요.";
  click(w, "#wbNext"); // 3 -> 4
  click(w, "#wbNext"); // 4 -> 5
  q(w, "#wbRewrite").value = "이번 주말에 저는 친구와 함께 서울에 갈 거예요. 토요일에 경복궁에 갈 거예요. 저는 이번 주말이 기대돼요.";
  click(w, "#wbSave");
  check("viet TP xong: milestoneDone ghi dung outcome", w.eval("state.milestoneDone['tp:3'] && state.milestoneDone['tp:3'].outcome") === "đã viết được đoạn ngắn về kế hoạch bằng tiếng Hàn");
  /* 4f. Ban do 3 track con lai */
  w.eval("state.track='zh'; go('roadmap')");
  openAllLazy(w, "zh");
  check("Ban do ZH co 6 nut cot moc", qa(w, "[data-ms]").length === 6, qa(w, "[data-ms]").length);
  w.eval("state.track='tc'; go('roadmap')");
  openAllLazy(w, "tc");
  check("Ban do TC co 6 nut cot moc (SUA 20/12 v308 Dot B G2-TC: 4->6 do +200, +960)", qa(w, "[data-ms]").length === 6, qa(w, "[data-ms]").length);
  w.eval("state.track='tp'; go('roadmap')");
  openAllLazy(w, "tp");
  check("Ban do TP co 8 nut cot moc", qa(w, "[data-ms]").length === 8, qa(w, "[data-ms]").length);
  /* 4g. (SUA v267 TRIAGE-B, A2) The "Da giao tiep duoc" da bo khoi trang chu ca 4
     track — ket qua cot moc hien o dong cot moc tren Ban do tung track. */
  w.eval("state.track='zh'; go('home')");
  check("trang chu ZH khong con the Da giao tiep duoc (A2)", !q(w, "#msHomeCard"));
  w.eval("state.track='zh'; go('roadmap')");
  openAllLazy(w, "zh");
  check("ban do ZH hien dau cot moc Nghe da xong", txt(w, "#app").indexOf("đã nghe hiểu đoạn mua đồ và trả lời đúng ý chính") >= 0);
  w.eval("state.track='tc'; go('home')");
  check("trang chu TC khong con the Da giao tiep duoc (A2)", !q(w, "#msHomeCard"));
  w.eval("state.track='tc'; go('roadmap')");
  openAllLazy(w, "tc");
  check("ban do TC hien dau cot moc Viet da xong", txt(w, "#app").indexOf("đã viết được email công việc ngắn") >= 0);
  w.eval("state.track='tp'; go('home')");
  check("trang chu TP khong con the Da giao tiep duoc (A2)", !q(w, "#msHomeCard"));
  w.eval("state.track='tp'; go('roadmap')");
  openAllLazy(w, "tp");
  check("ban do TP hien dau cot moc Viet da xong", txt(w, "#app").indexOf("đã viết được đoạn ngắn về kế hoạch bằng tiếng Hàn") >= 0);
  /* 4h. XP + phat am khong bi dong */
  check("XP +10 moi nhiem vu dau tien (4 nhiem vu = 40)", w.eval("state.xp") === 40, w.eval("state.xp"));
  check("phat am khong bi danh dau xong boi cot moc", w.eval("Object.keys(state.phDone || {}).length === 0 && Object.keys(state.zhPhDone || {}).length === 0"));
  check("chapterTestDone van rong sau 4 cot moc", w.eval("Object.keys(state.chapterTestDone || {}).length === 0"));
}

/* (5) Tuong thich nguoc: state cu khong co milestoneDone van chay duoc */
{
  const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
  check("state cu khong co milestoneDone van mo duoc nhiem vu", (() => { try { w.eval("openLesson({type:'milestone', track:'en', stageKey:'Band 0'})"); return !!q(w, "#msDoneSpeak"); } catch (e) { return false; } })());
  click(w, "#msDoneSpeak");
  check("state cu tu tao milestoneDone khi hoan thanh", w.eval("state.milestoneDone['en:Band 0'] && state.milestoneDone['en:Band 0'].outcome") === "đã nói được câu chào hỏi và giới thiệu tên");
}

console.log("TONG: PASS " + pass + " / FAIL " + fail);
if (fail) process.exit(1);