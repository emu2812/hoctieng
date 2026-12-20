/* Test dot v56 04/11/2026: Nhiem vu giao tiep that — cot moc cuoi moi chang.
   Assert: (1) so lieu cu khong doi (tu vung 323 bo / 6492 the, nghe ngan 256,
   nghe dai 130, truyen 169, 13 chuong, chuong 1: 8 buoc / cong 6);
   (2) MILESTONES du 31 muc (EN 13, ZH 6, TC 4, TP 8), dung dang theo loai, khoa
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
  w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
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
  check("tu vung 323 bo / 6492 the", d.v === 323 && d.vc === 6492, JSON.stringify(d));
  check("nghe ngan 256, nghe dai 130, truyen 169", d.ln === 256 && d.lp === 130 && d.rd === 169, JSON.stringify(d));
  check("13 chuong, chuong 1: 8 buoc / cong 6", d.ch === 13 && d.c1 === 8 && d.gate === 6, JSON.stringify(d));
  check("cache sw.js = v59 (SUA 04/11 dot v59: bump cache v58 -> v59)", fs.readFileSync(DIR + "/sw.js", "utf8").indexOf('ielts-cache-v59') >= 0);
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
  check("MILESTONES du 31 muc (EN 13, ZH 6, TC 4, TP 8)", d.total === 31 && d.en === 13 && d.zh === 6 && d.tc === 4 && d.tp === 8, JSON.stringify(d));
  check("MILESTONES co ca 3 loai (noi/nghe/viet)", d.kinds.speak === 15 && d.kinds.listen === 9 && d.kinds.write === 7, JSON.stringify(d.kinds));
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

/* (4) Probe render that */
{
  const w = loadWindow(SEED);
  /* 4a. Ban do EN: 13 nut cot moc */
  w.eval("go('roadmap')");
  check("Ban do EN co 13 nut cot moc", qa(w, "[data-ms]").length === 13, qa(w, "[data-ms]").length);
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
  check("trang chu EN hien dau 'da giao tiep duoc'", !!q(w, "#msHomeCard") && txt(w, "#msHomeCard").indexOf("đã nói được đoạn giới thiệu bản thân") >= 0);
  /* 4c. Nhiem vu nghe ZH tron vong: tra loi dung het y chinh */
  w.eval("openLesson({type:'milestone', track:'zh', stageKey:2})");
  check("nhiem vu nghe ZH hien hoi thoai + cau hoi", qa(w, "[data-msline]").length === 4 && qa(w, "[data-msq]").length === 8, "lines=" + qa(w, "[data-msline]").length + " opts=" + qa(w, "[data-msq]").length);
  check("nghe ZH chua co nut hoan thanh khi chua tra loi dung", !q(w, "#msDoneListen"));
  click(w, '[data-msq="0:0"]');
  click(w, '[data-msq="1:0"]');
  check("nghe ZH tra loi dung het thi hien nut hoan thanh", !!q(w, "#msDoneListen"));
  click(w, "#msDoneListen");
  check("nghe ZH xong: milestoneDone ghi dung outcome", w.eval("state.milestoneDone['zh:2'] && state.milestoneDone['zh:2'].outcome") === "đã nghe hiểu đoạn mua đồ và trả lời đúng ý chính");
  /* 4d. Nhiem vu viet TC 3 buoc (khach: tu doi chieu, khong co nut AI) */
  w.eval("openLesson({type:'milestone', track:'tc', stageKey:750})");
  check("viet TC hien de + o viet ban nhap", !!q(w, "#msDraft") && txt(w, "#app").indexOf("dời cuộc họp") >= 0);
  q(w, "#msDraft").value = "Dear Anna, I want to move the meeting to Thursday at 9 o'clock because I am busy tomorrow. Please let me know if it is OK. Thank you, Lan";
  click(w, "#msNext1");
  check("viet TC buoc 2 hien doi chieu 2 cot + tu doi chieu (khach, khong AI)", txt(w, "#app").indexOf("Bài mẫu") >= 0 && txt(w, "#app").indexOf("không phải điểm máy chấm") >= 0 && !q(w, "#msAiWriteBtn"));
  click(w, "#msNext2");
  q(w, "#msRewrite").value = "Dear Anna, I am writing to ask if we can move tomorrow's meeting to Thursday at 9 o'clock. I have an urgent task tomorrow morning. Please let me know if Thursday works for you. Thank you, Lan";
  click(w, "#msSave");
  check("viet TC xong: milestoneDone ghi dung outcome + luu ca 2 ban", w.eval("state.milestoneDone['tc:750'] && state.milestoneDone['tc:750'].outcome") === "đã viết được email công việc ngắn" && !!w.eval("state.milestoneDone['tc:750'].draft") && !!w.eval("state.milestoneDone['tc:750'].rewrite"));
  /* 4e. Nhiem vu viet TP 3 buoc */
  w.eval("openLesson({type:'milestone', track:'tp', stageKey:3})");
  q(w, "#msDraft").value = "이번 주말에 저는 서울에 갈 거예요. 친구와 함께 갈 거예요.";
  click(w, "#msNext1");
  click(w, "#msNext2");
  q(w, "#msRewrite").value = "이번 주말에 저는 친구와 함께 서울에 갈 거예요. 토요일에 경복궁에 갈 거예요. 저는 이번 주말이 기대돼요.";
  click(w, "#msSave");
  check("viet TP xong: milestoneDone ghi dung outcome", w.eval("state.milestoneDone['tp:3'] && state.milestoneDone['tp:3'].outcome") === "đã viết được đoạn ngắn về kế hoạch bằng tiếng Hàn");
  /* 4f. Ban do 3 track con lai */
  w.eval("state.track='zh'; go('roadmap')");
  check("Ban do ZH co 6 nut cot moc", qa(w, "[data-ms]").length === 6, qa(w, "[data-ms]").length);
  w.eval("state.track='tc'; go('roadmap')");
  check("Ban do TC co 4 nut cot moc", qa(w, "[data-ms]").length === 4, qa(w, "[data-ms]").length);
  w.eval("state.track='tp'; go('roadmap')");
  check("Ban do TP co 8 nut cot moc", qa(w, "[data-ms]").length === 8, qa(w, "[data-ms]").length);
  /* 4g. Trang chu 3 track con lai co the 'Da giao tiep duoc' */
  w.eval("state.track='zh'; go('home')");
  check("trang chu ZH co the Da giao tiep duoc", !!q(w, "#msHomeCard"));
  w.eval("state.track='tc'; go('home')");
  check("trang chu TC co the Da giao tiep duoc", !!q(w, "#msHomeCard"));
  w.eval("state.track='tp'; go('home')");
  check("trang chu TP co the Da giao tiep duoc", !!q(w, "#msHomeCard"));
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
