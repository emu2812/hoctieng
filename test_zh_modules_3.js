/* Test jsdom dot 2e "Kiem tra cuoi chang + thi thu HSK + game track Trung" (26/10/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_zh_modules_3.js
   Hoc mau harness tu test_track_trung_dot1.js (tach script inline, eval
   config + content + content-new + inline, bo qua man mo dau bang nut
   khach + chon tieng Anh, roi chuyen track sang tieng Trung).
   Assert: (1) kiem tra cuoi chang chang 2-3: cau truc co dinh Ngu phap 10 +
   Doc 10 + Nghe 10 = 30 cau tu dung ngan hang chang do (SUA 30/10 dot expand2); moi phan >=50% dung
   lan dau moi qua; cong mo o 80% buoc chang (chang 2: 34 buoc/can 28,
   chang 3: 32 buoc/can 26); chua du thi nut disabled + "chua mo", du thi
   mo, qua roi thi lam lai duoc, ket qua luu zhChapterTestDone; chua qua
   thi chi hoc lai dung phan yeu; chang 4-6 khong nut, chi ghi "cho phan he";
   (2) thi thu HSK2/HSK3 rut gon: du 3 phan Nghe + Doc + Viet, so cau dem
   that (HSK2: 10+10+6=26; HSK3: 10+10+3=23), co dong ho dem nguoc tung phan
   (Nghe 10 / Doc 15 / Viet 10 phut) + het gio tu chuyen phan (cung ham
   zhMockAdvance voi nut Nop), xong co bang diem + xem lai chi tiet + luu
   moc zhMockTests, moc mockTests cua Anh khong dung; (3) 7 game chay duoc
   bang nguon Trung khi track=zh (mo van + cham dung/sai 1 luot), ky luc
   tach rieng (khoa match:zh, khong dung khoa match cua Anh); game Anh
   khong doi; (4) ban do/luyen tap co nut thi + game; khong con chu
   "hoc noi" cho chang 2-3. Khong hoan doi file that. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

function makeFakeIDB() {
  const dbs = {};
  function mkReq() {
    const r = { result: undefined, error: undefined, onsuccess: null, onerror: null, onupgradeneeded: null };
    r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); };
    r._err = (e) => { r.error = e; setTimeout(() => { if (r.onerror) r.onerror({ target: r }); }, 0); };
    return r;
  }
  function mkStore(st) {
    return {
      getAll() { const r = mkReq(); r._ok(st.records.slice()); return r; },
      add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.autoIncrement && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; },
      delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; },
      clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; },
      openCursor() {
        const r = mkReq(); let i = 0;
        const fire = () => {
          if (i < st.records.length) { const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } }; r.result = cur; if (r.onsuccess) r.onsuccess({ target: r }); }
          else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); }
        };
        setTimeout(fire, 0); return r;
      },
    };
  }
  function mkDB(rec) {
    return {
      objectStoreNames: { contains: (n) => !!rec.stores[n] },
      createObjectStore(n, opts) { const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 }; rec.stores[n] = st; return st; },
      transaction(names) { return { objectStore: (n) => mkStore(rec.stores[n]) }; },
      close() {},
    };
  }
  return {
    open(name, version) {
      const r = mkReq();
      setTimeout(() => {
        let rec = dbs[name]; const isNew = !rec;
        if (isNew) { rec = { version: version || 1, stores: {} }; dbs[name] = rec; }
        const db = mkDB(rec); r.result = db;
        if (isNew && r.onupgradeneeded) r.onupgradeneeded({ target: r });
        if (r.onsuccess) r.onsuccess({ target: r });
      }, 0); return r;
    },
  };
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
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 50) { /* SUA 13/12 v300 N5: chặng xa nap luoi thanh nhieu details data-zhlazy — guard 10 khong mo het (moi mo duoc 314/442 bo); tang len 50 de khoi phuc so dem v299. */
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

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try {
    Object.defineProperty(w.navigator, "mediaDevices", {
      value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
      configurable: true,
    });
  } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  /* PIN-B3 v304 S1: nut land da bo; onboarding 1 man chan tab — dat track ZH + state truc tiep. */
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.track='zh'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return { dom, w };
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function toZh(w) { click(w, '[data-track-switch="zh"]'); }
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function completeStage2(w, skipGramGlobalIdx) {
  const skip = skipGramGlobalIdx == null ? -1 : skipGramGlobalIdx;
  w.eval("zhStageSets(2).forEach(function(d){ state.zhPos[d.key] = d.set.cards.length; });"
    + "ZH_GRAMMAR.forEach(function(g,i){ if(g.stage===2 && i!==" + skip + ") state.zhDone['zhGram:'+g.id]=true; });"
    + "ZH_READING.forEach(function(r){ if(r.stage===2) state.zhDone['zhRead:'+r.id]=true; });"
    + "ZH_LISTENING.forEach(function(r){ if(r.stage===2) state.zhDone['zhListen:'+r.id]=true; });"
    + "ZH_SPEAK.forEach(function(s){ if(s.stage===2) state.zhDone['zhSpeak:'+s.id]=true; });"
    + "ZH_ROLE.forEach(function(r){ if(r.stage===2) state.zhDone['zhRole:'+r.id]=true; });"
    + "ZH_WRITE.forEach(function(x){ if(x.stage===2) state.zhDone['zhWrite:'+x.id]=true; });");
}
/* SUA 28/10 (dot trung T-V1): kiem tra chang + thi thu xao dap an luc render —
   tra loi theo TEXT dap an, khong bam theo chi so goc. */
function btnZhText(w, sel, q, wrong) {
  const correct = q.o[q.a];
  const btns = qa(w, sel);
  const b = wrong ? btns.find((x) => (x.textContent || "") !== correct) : btns.find((x) => (x.textContent || "") === correct);
  if (!b) throw new Error("không thấy nút đáp án " + (wrong ? "sai" : "đúng"));
  return b;
}
function answerZhCtAll(w, qs, wrongFirstN) {
  for (let i = 0; i < qs.length; i++) {
    const wantWrong = wrongFirstN != null && i < wrongFirstN;
    btnZhText(w, "[data-zhq]", qs[i], wantWrong).click();
    click(w, "#zhQuizNext");
  }
}
function answerMockPart(w, qs) {
  for (let i = 0; i < qs.length; i++) {
    btnZhText(w, "[data-zhmockopt]", qs[i], false).click();
    if (i < qs.length - 1) click(w, "#zhMockNext");
    else click(w, "#zhMockSubmit");
  }
}

async function main() {
  /* ============ A: cấu trúc bài kiểm tra + thi thử (hàm thuần) ============ */
  console.log("\n== A: cấu trúc ==");
  {
    const { w } = loadWindow();
    const ct2 = w.eval("zhChapterTestQuestions(2)");
    check("A1 kiểm tra chặng 2: 3 phần Ngữ pháp/Đọc/Nghe", ct2.map((p) => p.name).join("|") === "Ngữ pháp|Đọc|Nghe", ct2.map((p) => p.name).join("|"));
    check("A2 kiểm tra chặng 2: 10 + 10 + 10 = 30 câu (SUA 30/10 dot expand2)", ct2[0].qs.length === 10 && ct2[1].qs.length === 10 && ct2[2].qs.length === 10, ct2.map((p) => p.qs.length).join("+"));
    const ct3 = w.eval("zhChapterTestQuestions(3)");
    check("A3 kiểm tra chặng 3: cũng 10 + 10 + 10 = 30 câu (SUA 30/10 dot expand2)", ct3[0].qs.length === 10 && ct3[1].qs.length === 10 && ct3[2].qs.length === 10, ct3.map((p) => p.qs.length).join("+"));
    const c2 = w.eval("zhChapterTestCount(2)"), c3 = w.eval("zhChapterTestCount(3)");
    /* PHA 3 (probe: chang 2 tong 48 buoc, can ceil(48*0,8)=39; chang 3 tong 53, can 43). */
    check("A4 cổng 80%: chặng 2 có 179 bước, cần 144 (SUA 29/12 v327: tong 174->179 (seq 180-1), can 140->144 (ceil(179*0.8)=144); SUA 05/12 v283: tong 172->173, can 138->139 do +1 bai Doc V13 chang 2 (tong = seq-1 = 174-1, can ceil(173*0.8)=139); SUA 01/12 v270 V13: tong 171->172, can 137->138 do +1 bai tranh chuyen the chang 2; tong = seq-1 = 173-1, can ceil(172*0.8)=138; SUA 23/11 v244: chang 2 164->167, can 132->134 do +3 muc ngu phap moi; SUA 31/10 dot 17: chang 2 +6 mo-dun dot 17: 1 doc + 2 noi + 3 viet; cu 60 can 48; SUA 02/11 dot (e1): chang 2 +1 bo tu vung; SUA 15/11 v192: 67->75, can 54->60 do +8 muc ngu phap chang 2; SUA 15/11 v194: 75->81, can 60->65 do +6 muc ngu phap chang 2; SUA 17/11 v213: 81->86, can 65->69 do +5 muc ngu phap chang 2; SUA v218: 86->137, can 69->110 do +51 muc ngu phap chang 2; SUA 19/11 v220: 137->164, can 110->132 do +27 bo tu vung chang 2; SUA 21/11 v230: chang 2 165->164 do gop 32 bo ZH (473->441 bo)", c2.total === 179 && c2.need === 144, JSON.stringify(c2));
    check("A5 cổng 80%: chặng 3 có 208 bước, cần 167 (SUA 29/12 v327: tong 203->208 (seq 209-1), can 163->167 (ceil(208*0.8)=167); SUA 05/12 v284: tong 201->202, can 161->162 do +1 doan Nghe mock HSK v284-hsk3-l-p3-01 chang 3 (tong = seq-1 = 203-1, can ceil(202*0.8)=162); SUA 05/12 v283: tong 190->201, can 152->161 do +1 bai Doc V13 +10 bai Nghe V13 chang 3 (tong = seq-1 = 202-1, can ceil(201*0.8)=161); SUA v268 V13: +2 bai Doc moi (SUA 23/11 v244: chang 3 182->184, can 146->148 do +2 muc ngu phap moi; SUA 31/10 dot 17: chang 3 +4: 1 ngu phap + 1 doc + 1 noi + 1 viet; cu 75 can 60; SUA 02/11 dot (e1): chang 3 +5 bo tu vung; SUA 15/11 v192: 84->99, can 68->80 do +15 muc ngu phap chang 3; SUA 15/11 v194: 99->100, can 80->80 do +1 muc ngu phap chang 3; SUA 17/11 v213: 100->107, can 80->86 do +7 muc ngu phap chang 3; SUA v218: 107->153, can 86->123 do +46 muc ngu phap chang 3; SUA 19/11 v221: 153->187, can 123->150 do +34 bo tu vung chang 3; SUA 21/11 v230: chang 3 188->182, can 151->146 do gop 32 bo ZH (473->441 bo)", c3.total === 208 && c3.need === 167 /* SUA v268 V13 */, JSON.stringify(c3));
    check("A6 khóa state mới có trong freshState", w.eval("('zhChapterTestDone' in freshState()) && ('zhMockTests' in freshState())") === true);
    const m2 = w.eval("zhMockBuild(2)"), m3 = w.eval("zhMockBuild(3)");
    /* PHA 3 (probe: thi thu HSK2 Viet 6 -> 10, tong 30; HSK3 Viet 3 -> 8, tong 28 —
       them cau Viet tu module viet moi; Nghe/Doc van 10/10). */
    check("A7 thi thử HSK2: Nghe 35 + Đọc 25 + Viết 0 = 60 câu (SUA 30/10 dot expand3: du cau theo de mau; SUA 17/11 v213: Nghe 25->35, Viet 10->0 — de that HSK2 khong co phan Viet)", m2.listen.n === 35 && m2.read.n === 25 && m2.write.n === 0 && m2.total === 60, JSON.stringify({ l: m2.listen.n, r: m2.read.n, w: m2.write.n, t: m2.total }));
    check("A8 thi thử HSK3: Nghe 40 + Đọc 30 + Viết 10 = 80 câu (SUA 30/10 dot expand3: du cau theo de mau; SUA 17/11 v213: Nghe 30->40 — du cau theo de mau HSK 3.0)", m3.listen.n === 40 && m3.read.n === 30 && m3.write.n === 10 && m3.total === 80, JSON.stringify({ l: m3.listen.n, r: m3.read.n, w: m3.write.n, t: m3.total }));
    const wq = m2.write.qs;
    check("A9 câu Viết thi thử: sắp xếp chuyển thành trắc nghiệm, đáp án đúng nằm trong lựa chọn", wq.every((q) => q.o && q.o[q.a] && q.o.length >= 2), wq.map((q) => q.o.length).join(","));
  }

  /* ============ B: cổng 80% trên bản đồ + màn cổng ============ */
  console.log("\n== B: cổng 80% ==");
  {
    const { w } = loadWindow();
    toZh(w);
    w.eval("go('roadmap')");
    openAllLazy(w, "zh"); /* v170 N3: nut kiem tra cuoi chang o chang nap luoi */
    const ctBtns = qa(w, "[data-zhchaptertest]");
    /* SUA 28/10: chang 4-6 da co kiem tra cuoi chang (mo theo lenh) — ban do co 6 nut (1-6, B8). */
    check("B1 bản đồ: có 7 nút kiểm tra cuối chặng (chặng 1-7, B8) (SUA 29/12 v327: 6->7 do +chặng 7)", ctBtns.length === 7, "found " + ctBtns.length);
    check("B2 chưa đủ 80% (SUA v274: cổng chỉ còn là gợi ý — cả 2 nút KHÔNG disabled, ghi 'Vẫn bấm được')", ctBtns.every((b) => !b.disabled) && (txt(w, "#app") || "").includes("Vẫn bấm được"), ctBtns.map((b) => b.disabled).join(","));
    /* SUA 28/10: chang 4-6 da co du phan he — ban do khong con ghi 'cho phan he' cho 4-6. */
    check("B3 bản đồ không còn ghi chặng 4-6 chờ phân hệ", !(txt(w, "#app") || "").includes("chờ phân hệ"));
    check("B4 bản đồ không còn chữ 'học nối' cho chặng 2-3", !(txt(w, "#app") || "").includes("học nối"));
    check("B5 bản đồ có nút thi thử HSK2/HSK3/HSK7 (SUA 29/12 v327: 2->3 nut do +thi thu HSK 7–9)", qa(w, "[data-zhmock]").length === 3);
    w.eval("lessonStart = Date.now(); openLesson({type:'zhChapterTest', stage:2})");
    /* SUA 13/12 v300 C N12: kiem tra cuoi chang ZH co man mo dau — bam #zhCtStart moi vao bai (cung goc test_audit2_zh_stage4_gate.js). */
    (function () { var s = w.document.querySelector("#zhCtStart"); if (s) s.click(); })();
    const gateTxt = txt(w, "#app") || "";
    check("B6 mở bài khi chưa đủ 80% (SUA v274: cổng chỉ còn là gợi ý — vào được bài + banner nhắc nhẹ ghi Hiện xong 0/179, Cần 144 (SUA 29/12 v327: 0/174->0/179, Cần 140->144); (SUA 05/12 v283: 0/172->0/173, Can 138->139 do +1 bai Doc V13 chang 2) SUA 01/12 v270 V13: 0/171->0/172, Can 137->138 do +1 bai tranh chuyen the chang 2; SUA 23/11 v244: chang 2 164->167, can 132->134 do +3 muc ngu phap moi; SUA 31/10 dot 17: chang 2 nay 66 buoc can 53; SUA 02/11 dot (e1): chang 2 nay 67 buoc can 54; SUA 15/11 v192: 0/67 can 54 -> 0/75 can 60 do +8 muc ngu phap chang 2; SUA 15/11 v194: 0/75 can 60 -> 0/81 can 65 do +6 muc ngu phap chang 2; SUA 17/11 v213: 0/81 can 65 -> 0/86 can 69 do +5 muc ngu phap chang 2; SUA v218: 0/86 can 69 -> 0/137 can 110 do +51 muc ngu phap chang 2; SUA 19/11 v220: 0/137 can 110 -> 0/164 can 132 do +27 bo tu vung chang 2; SUA 21/11 v230: chang 2 165->164 do gop 32 bo ZH (473->441 bo)", gateTxt.includes("Hiện xong: 0/179") && gateTxt.includes("Cần: 144") && gateTxt.includes("Câu 1/"), gateTxt.slice(0, 200));
    completeStage2(w);
    check("B7 đủ bước chặng 2 thì cổng mở", w.eval("zhChapterTestOpen(2)") === true);
    w.eval("go('roadmap')");
    /* SUA 13/12 v300 N5: ban do nap luoi — mo het details xa truoc roi moi tim nut kiem tra chang 2. */
    openAllLazy(w, "zh");
    const b2 = w.document.querySelector('[data-zhchaptertest="2"]');
    check("B8 đủ 80%: nút chặng 2 hết disabled + ghi 'Đã mở'", !!b2 && !b2.disabled && (txt(w, "#app") || "").includes("Đã mở (đủ 80% bước chặng)"));
  }

  /* ============ C: làm bài kiểm tra qua + làm lại ============ */
  console.log("\n== C: kiểm tra qua + làm lại ==");
  {
    const { w } = loadWindow();
    toZh(w);
    completeStage2(w);
    w.eval("lessonStart = Date.now(); openLesson({type:'zhChapterTest', stage:2})");
    /* SUA 13/12 v300 C N12: man mo dau ghi cau truc 'Ngữ pháp 10 + Đọc 10 + Nghe 10' (trong cau 'Kiểm tra cuối chặng 2 gồm 30 câu (...)', khong co '= 30 câu'); bam #zhCtStart moi vao bai 'Câu 1/30'. */
    const introTxt = txt(w, "#app") || "";
    const introOk = introTxt.includes("Ngữ pháp 10 + Đọc 10 + Nghe 10");
    (function () { var s = w.document.querySelector("#zhCtStart"); if (s) s.click(); })();
    check("C1 vào bài: Câu 1/30 + ghi cấu trúc 10+10+10 (SUA 30/10 dot expand2)", introOk && (txt(w, "#app") || "").includes("Câu 1/30"));
    const qs = w.eval("curLesson.qs");
    answerZhCtAll(w, qs, null);
    const finTxt = txt(w, "#app") || "";
    check("C2 làm đúng hết: kết quả 30/30, từng phần đạt (SUA 30/10 dot expand2)", finTxt.includes("Kết quả kiểm tra cuối chặng 2") && finTxt.includes("30/30") && finTxt.includes('Phần "Ngữ pháp": 10/10') && finTxt.includes('Phần "Đọc": 10/10') && finTxt.includes('Phần "Nghe": 10/10'), finTxt.slice(0, 300));
    check("C3 qua bài: ghi zhChapterTestDone[2] + báo đã qua", w.eval("!!state.zhChapterTestDone[2]") === true && finTxt.includes("Bạn đã qua bài kiểm tra cuối chặng này!"));
    w.eval("go('roadmap')");
    /* SUA 13/12 v300 N5: ban do nap luoi — mo het details xa truoc roi moi tim nut kiem tra chang 2. */
    openAllLazy(w, "zh");
    const b2 = w.document.querySelector('[data-zhchaptertest="2"]');
    check("C4 qua rồi: nút bản đồ ghi 'Đã qua (làm lại)'", !!b2 && (b2.textContent || "").includes("Đã xong · bấm để làm lại"));
    b2.click();
    /* SUA 13/12 v300 C N12: bam 'lam lai' mo lai man mo dau — bam #zhCtStart moi vao bai. */
    (function () { var s = w.document.querySelector("#zhCtStart"); if (s) s.click(); })();
    check("C5 bấm 'làm lại': vào lại bài Câu 1/30 (không bị cổng chặn, SUA 30/10 dot expand2)", (txt(w, "#app") || "").includes("Câu 1/30"));
  }

  /* ============ D: chưa qua — chỉ học lại phần yếu ============ */
  console.log("\n== D: chưa qua, học lại phần yếu ==");
  {
    const { w } = loadWindow();
    toZh(w);
    completeStage2(w, 5); // SUA 31/10 dot 17: chừa 1 trạm ngữ pháp chặng 2 (65/66 bước, vẫn đủ 80% can 53; nhan cu 47/48 la cua pha 3)
    check("D0 chừa 1 trạm vẫn đủ cổng (65/66 >= 53, SUA 31/10 dot 17)", w.eval("zhChapterTestOpen(2)") === true);
    w.eval("lessonStart = Date.now(); openLesson({type:'zhChapterTest', stage:2})");
    /* SUA 13/12 v300 C N12: kiem tra cuoi chang ZH co man mo dau — bam #zhCtStart moi vao bai (neu khong curLesson.qs null, answerZhCtAll crash 'không thấy nút đáp án sai'). */
    (function () { var s = w.document.querySelector("#zhCtStart"); if (s) s.click(); })();
    const qs = w.eval("curLesson.qs");
    answerZhCtAll(w, qs, 10); // sai hết 10 câu ngữ pháp (SUA 30/10 dot expand2), đúng 20 câu còn lại
    const finTxt = txt(w, "#app") || "";
    check("D1 sai hết ngữ pháp: kết quả 20/30, ngữ pháp chưa đạt, đọc/nghe đạt (SUA 30/10 dot expand2)", finTxt.includes("20/30") && finTxt.includes('Phần "Ngữ pháp": 0/10') && finTxt.includes("chưa đạt") && finTxt.includes('Phần "Đọc": 10/10') && finTxt.includes('Phần "Nghe": 10/10'), finTxt.slice(0, 300));
    check("D2 chưa qua: KHÔNG ghi zhChapterTestDone[2], có nút 'Học lại phần Ngữ pháp'", !w.eval("state.zhChapterTestDone[2]") && !!qa(w, "[data-zhctweak]").find((b) => (b.textContent || "").includes("Học lại phần Ngữ pháp")));
    check("D3 màn kết quả nói rõ chỉ học lại phần yếu, vẫn đi tiếp", finTxt.includes("Chỉ cần học lại đúng phần yếu") && finTxt.includes("vẫn đi tiếp"));
    qa(w, "[data-zhctweak]").find((b) => (b.textContent || "").includes("Học lại phần Ngữ pháp")).click();
    check("D4 bấm học lại phần yếu: mở đúng trạm ngữ pháp còn thiếu của chặng 2", w.eval("curLesson.type") === "zhGram" && w.eval("curLesson.idx") === 5, "cur=" + JSON.stringify(w.eval("curLesson")));
  }

  /* ============ E: thi thử HSK2 — hub, đồng hồ, hết giờ, bảng điểm, lưu mốc ============ */
  console.log("\n== E: thi thử HSK2 ==");
  {
    const { w } = loadWindow();
    toZh(w);
    // E0: đường hết giờ (cùng hàm với nút Nộp) trên một lượt thi riêng.
    w.eval("lessonStart = Date.now(); openLesson({type:'zhMock', hsk:2})");
    click(w, "#zhMockStart");
    check("E0a phần Nghe có đồng hồ 'Còn 25:00' + ghi hết giờ tự chuyển phần (SUA v268 V9: HSK2 Nghe 25 phut)", (txt(w, "#app") || "").includes("Còn 25:00") && (txt(w, "#app") || "").includes("Hết giờ phần này tự chuyển phần tiếp theo"));
    w.eval("zhMockAdvance(curLesson, true)");
    check("E0b gọi đường hết giờ: tự chuyển sang phần Đọc, Nghe tính 0/10", w.eval("curLesson.stage") === "read" && w.eval("curLesson.scores.listen.c") === 0);
    w.eval("examTimerStop(); backFromLesson();");
    // Lượt thi chính: làm đúng hết.
    w.eval("lessonStart = Date.now(); openLesson({type:'zhMock', hsk:2})");
    const hubTxt = txt(w, "#app") || "";
    check("E1 màn thi ghi rõ ĐỦ CÂU + số câu thật + không có Nói (SUA 30/10 dot expand3: Nghe 25, Đọc 25, Viết 10, Tổng 60 câu; SUA 17/11 v213: Nghe 35, Đọc 25, Viết luyen them ngoai de thi, Tổng 60 câu — de that HSK2 khong co phan Viet)", hubTxt.includes("Đủ câu theo hệ 6 cấp cũ (HSK 2.0)") /* SUA v268 V10 */ && hubTxt.includes("Nghe: 35 câu") && hubTxt.includes("Đọc: 25 câu") && hubTxt.includes("Viết: luyện thêm ngoài đề thi") && hubTxt.includes("Tổng: 60 câu") && hubTxt.includes("Không có phần Nói"));
    click(w, "#zhMockStart");
    const listenQs = w.eval("curLesson.mock.listen.qs");
    answerMockPart(w, listenQs);
    check("E2 nộp phần Nghe: sang phần Đọc, đồng hồ Đọc 'Còn 22:00' (SUA v268 V9: HSK2 Đọc 22 phut)", w.eval("curLesson.stage") === "read" && (txt(w, "#app") || "").includes("Còn 22:00"));
    const readQs = w.eval("curLesson.mock.read.qs");
    answerMockPart(w, readQs);
    check("E3 nộp phần Đọc: khong co phan Viet — sang thang bang diem (SUA v213: de that HSK2 khong co phan Viet, nop Doc xong ra bang diem luon)", w.eval("curLesson.stage") === "sheet" && (txt(w, "#app") || "").includes("Bảng điểm thi thử — HSK2"));
    const writeQs = w.eval("curLesson.mock.write.qs");
    answerMockPart(w, writeQs);
    const sheetTxt = txt(w, "#app") || "";
    check("E4 xong thi: bảng điểm Nghe 35/35 + Đọc 25/25 + Tổng 60/60, khong co 'Viết: 10/10' (SUA 30/10 dot expand3; SUA 17/11 v213: Nghe 25->35, Viet 10->0)", sheetTxt.includes("Bảng điểm thi thử — HSK2") && sheetTxt.includes("Nghe: 35/35") && sheetTxt.includes("Đọc: 25/25") && !sheetTxt.includes("Viết: 10/10") && sheetTxt.includes("Tổng: 60/60"), sheetTxt.slice(0, 300));
    check("E5 bảng điểm có xem lại chi tiết từng phần (SUA v213: chi Nghe + Đọc — HSK2 khong co phan Viet nen khong co nut xem lai Viet)", sheetTxt.includes("Xem lại phần Nghe") && sheetTxt.includes("Xem lại phần Đọc") && !sheetTxt.includes("Xem lại phần Viết"));
    click(w, "#zhMockSave");
    const savedTxt = txt(w, "#app") || "";
    check("E6 lưu mốc: báo 'Đã lưu mốc' + zhMockTests có 1 mốc HSK2 60/60 (SUA 30/10 dot expand3)", savedTxt.includes("Đã lưu mốc") && w.eval("state.zhMockTests.length") === 1 && w.eval("state.zhMockTests[0].hsk") === 2 && w.eval("state.zhMockTests[0].total.c") === 60, JSON.stringify(w.eval("state.zhMockTests")));
    check("E7 mốc mockTests của Anh không bị đụng (vẫn rỗng)", w.eval("state.mockTests.length") === 0);
    w.eval("examTimerStop()");
    // HSK3 chỉ kiểm tra màn hub (số câu).
    w.eval("lessonStart = Date.now(); openLesson({type:'zhMock', hsk:3})");
    const hub3 = txt(w, "#app") || "";
    check("E8 màn thi HSK3: Nghe 40 + Đọc 30 + Viết 10 = Tổng 80 câu (SUA 30/10 dot expand3; SUA 17/11 v213: Nghe 30->40)", hub3.includes("Nghe: 40 câu") && hub3.includes("Đọc: 30 câu") && hub3.includes("Viết: 10 câu") && hub3.includes("Tổng: 80 câu"));
    w.eval("examTimerStop()");
  }

  /* ============ F: tab Luyện tập Trung — nhóm Thi + thẻ game ============ */
  console.log("\n== F: tab Luyện tập ==");
  {
    const { w } = loadWindow();
    toZh(w);
    w.eval("go('practice')");
    /* SUA 13/12 v300 N4: nhom Thi (G4) + the video (G5) bi park luc mo tab — mo het cum truoc roi moi dem/bam. F4 van FAIL: 2 nut chinh o tab Luyen tap — nghi hoi quy cho coordinator quyet, khong doi pin. */
    (function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
    const appTxt = txt(w, "#app") || "";
    check("F1 tab Luyện tập có nhóm 'Thi — kiểm tra cuối chặng + thi thử HSK'", appTxt.includes("Thi — kiểm tra cuối chặng + thi thử HSK"));
    /* SUA 28/10: nhom Thi co du chang 1-6 — 6 nut kiem tra (chua mo) + 5 nut thi thu (B8). */
    check("F2 nhóm Thi có 7 nút kiểm tra (mở được — SUA v274: cổng chỉ còn là gợi ý, không còn disabled/'chưa mở') + 7 nút thi thử (SUA 29/12 v327: 6->7 do +chặng 7/thi thu HSK 7–9; SUA 30/10: them thi thu HSK1)", qa(w, "[data-zhchaptertest]").length === 7 && qa(w, "[data-zhmock]").length === 7 && qa(w, "[data-zhchaptertest]").every((b) => !b.disabled));
    check("F3 tab Luyện tập không còn nút game track Trung (thẻ video giữ lại)", !!w.document.querySelector("#zhGameCardPractice") && qa(w, "#zhGameCardPractice [data-gamebtn]").length === 0 && qa(w, "[data-gamebtn]").length === 0);
    check("F4 tab Luyện tập vẫn chỉ 1 nút chính (Tiếp theo nên luyện)", qa(w, ".btn-primary").length === 1, "found " + qa(w, ".btn-primary").length);
    const mkBtn = qa(w, "[data-zhmock]").find((b) => b.dataset.zhmock === "2");
    check("F5 bấm thi thử từ tab Luyện tập: mở màn thi HSK2", !!mkBtn && (mkBtn.click(), w.eval("curLesson.type") === "zhMock" && w.eval("curLesson.hsk") === 2));
    w.eval("examTimerStop()");
  }

  /* ============ G: game track Trung (ĐÃ GỠ 04/11 — lệnh Bùi 21:51) ============ */
  console.log("\n== G: game track Trung (đã gỡ) ==");
  {
    const { w } = loadWindow();
    toZh(w);
    w.eval("go('practice')");
    w.eval("if (typeof practiceEntFlush === 'function') practiceEntFlush();");
    /* SUA 13/12 v300 N4: the video #zhGameCardPractice o cum G5 bi park luc mo tab — mo het cum truoc roi moi kiem. */
    (function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
    check("G1 tab Luyện tập Trung không còn nút game nào", w.document.querySelectorAll("[data-gamebtn]").length === 0);
    check("G2 thẻ video track Trung vẫn còn (video không phải game)", !!w.document.querySelector("#zhGameCardPractice"));
    w.eval("openLesson({type:'game', gameId:'flipmatch'})");
    check("G3 mở game track Trung cũ không còn vào game (curLesson null)", w.eval("curLesson") === null);
    check("G4 không còn màn bắt đầu game (#fmStart/#wfStart)", !w.document.querySelector("#fmStart") && !w.document.querySelector("#wfStart"));
  }


  /* ============ H: game Anh (ĐÃ GỠ 04/11 — lệnh Bùi 21:51) ============ */
  console.log("\n== H: game Anh (đã gỡ) ==");
  {
    const { w } = loadWindow();
    w.eval("state.track='en'; go('practice')"); /* PIN-B3 v304 S1: khoi H la game ANH — dat track EN ro rang (loadWindow mac dinh ZH cho file nay) */
    w.eval("if (typeof practiceEntFlush === 'function') practiceEntFlush();");
    /* SUA 13/12 v300 N4: the video #u7PlayCardPractice o cum G5 bi park luc mo tab — mo het cum truoc roi moi kiem. */
    (function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
    check("H1 thẻ u7PlayCardPractice còn (video) nhưng không còn nút game", !!w.document.querySelector("#u7PlayCardPractice") && w.document.querySelectorAll("#u7PlayCardPractice [data-gamebtn]").length === 0);
    w.eval("openLesson({ type: 'game', gameId: 'flipmatch' })");
    check("H2 mở game Anh cũ không còn vào game (curLesson null)", w.eval("curLesson") === null);
  }


  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
