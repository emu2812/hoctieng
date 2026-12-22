// Test jsdom dot tai khoan len dau + sua doi/quen mat khau + go 3 cho chu cai
// con sot + luat thi Nghe moi (25/10/2026).
// Harness theo mau test_account.js: jsdom + eval inline, fake Supabase client.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra ? ":: " + extra : ""); } else { console.log("PASS:", name); } }
function txt(el) { return (el && el.textContent || "").replace(/\s+/g, " "); }
function appTxt(w) { const el = w.document.querySelector("#app"); return el ? txt(el) : ""; }
const tick = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return {
    open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  };
}

function makeFakeClient(opts) {
  opts = opts || {};
  let session = opts.session || null;
  const upserted = [], authCalls = [];
  const rows = opts.rows || {};
  const client = {
    __upserted: upserted, __authCalls: authCalls,
    auth: {
      getSession: () => Promise.resolve({ data: { session } }),
      signInWithPassword: ({ email, password }) => {
        authCalls.push({ fn: "signIn", email });
        if (opts.signInError) return Promise.resolve({ error: { message: opts.signInError } });
        session = { access_token: "tok123", user: { id: "u1", email } };
        return Promise.resolve({ data: { session }, error: null });
      },
      signUp: ({ email, password }) => {
        authCalls.push({ fn: "signUp", email });
        session = { access_token: "tok123", user: { id: "u1", email } };
        return Promise.resolve({ data: { session }, error: null });
      },
      signOut: () => { authCalls.push({ fn: "signOut" }); session = null; return Promise.resolve({}); },
      updateUser: ({ password }) => {
        authCalls.push({ fn: "updateUser" });
        if (opts.updateError) return Promise.resolve({ error: { message: opts.updateError } });
        return Promise.resolve({ error: null });
      },
      resetPasswordForEmail: (email, options) => { authCalls.push({ fn: "reset", email, options }); return Promise.resolve({ error: null }); },
      onAuthStateChange: (cb) => { client.__authCb = cb; },
    },
    from: (table) => ({
      select: () => ({ eq: () => Promise.resolve({ data: rows[table] || [] }) }),
      upsert: (r) => { upserted.push({ table, rows: r }); return Promise.resolve({}); },
    }),
  };
  return client;
}

function loadWindow(opts, url) {
  opts = opts || {};
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: url || "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake";
  w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeSR { constructor() { this.started = false; } start() { this.started = true; } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "ok" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  const fake = makeFakeClient(opts);
  w.__fakeClient = fake;
  w.__supabaseReady = Promise.resolve(fake);
  /* (v304 S1) man mo dau cu #landGuest/#landEn + nut #onbSkip da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding, roi render — khach van la khach. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}
function click(w, sel) { const el = w.document.querySelector(sel); if (el) el.click(); return el; }
function goMine(w) { click(w, '#appSidebarNav [data-tab="mine"]'); }
function goSettings(w) { click(w, '#appSidebarNav [data-tab="mine"]'); w.eval("go('mineSettings')"); } /* SUA 22/12 v313 GD3 (muc 2): the Tai khoan (#accCard) doi sang man Cai dat. */
function goPractice(w) { click(w, '#appSidebarNav [data-tab="practice"]'); }
function goRoadmap(w) { click(w, '#appSidebarNav [data-tab="roadmap"]'); }
function firstCardId(w) {
  const cards = w.document.querySelectorAll("#app .card");
  return cards.length ? cards[0].id : null;
}
function answerExamAllCorrect(w, getQs) {
  const qs = getQs();
  const blocks = [...w.document.querySelectorAll(".exam-q")];
  if (blocks.length !== qs.length) return false;
  blocks.forEach((blk, i) => {
    const q = qs[i];
    if (q.o) { const btn = blk.querySelector('[data-examopt$=":' + q.a + '"]'); if (btn) btn.click(); }
    else { const inp = blk.querySelector("[data-examinput]"); if (inp) { inp.value = String(q.answer).split("|")[0]; inp.dispatchEvent(new w.Event("input", { bubbles: true })); } }
  });
  return true;
}

async function main() {
  // ---- A: the Tai khoan len dau, khach co 2 lua chon ----
  {
    const w = loadWindow({});
    goMine(w);
    check("A1 (SUA 13/12 v300 N6: nhom 'Toi dang o dau' #mineGrpNext len dau, Tai khoan xuong khoi 3; #mineNextLink o trong #mineGrpNext) (SUA 22/12 v313 GD3 muc 2: #mineGrpNext o man Ho so hoc tap, #accCard o man Cai dat — #mineGrpAccount da bo; kiem 2 man) the dau tien cua tab Cua toi la nhom Toi dang o dau, the Tai khoan van con trong nhom Tai khoan, link Hoc tiep van co trong nhom Toi dang o dau", (() => { const okMine = firstCardId(w) === "mineGrpNext" && !!w.document.querySelector("#mineGrpNext #mineNextLink") && txt(w.document.querySelector("#mineNextLink")).includes("Học tiếp việc hôm nay"); w.eval("go('mineSettings')"); return okMine && !!w.document.querySelector("#accCard"); })(), "first=" + firstCardId(w));
    check("A2 khach thay ca 2 lua chon: Dang nhap va Dung tai khoan khach", !!w.document.querySelector("#accLogin") && !!w.document.querySelector("#accGuest") && txt(w.document.querySelector("#accCard")).includes("Dùng tài khoản khách"));
    click(w, "#accGuest");
    await tick(50);
    check("A3 bam Dung tai khoan khach -> ve man chinh, toast noi ro che do khach", !!w.document.querySelector("#nextBtn") && txt(w.document.querySelector("#toast")).includes("chế độ khách"));
    check("A4 (v304 S1) man chinh van dung 1 CTA chinh — nut chinh ghi ten bai dau that 'Học tiếp: đọc đúng 44 âm tiếng Anh →', link kiem tra dau vao #entryToMyPath dan sang The gioi cap do, khong con #entryStartBtn (SUA v267 S6)", w.document.querySelectorAll("#entryWelcome .btn-primary").length === 1 && txt(w.document.querySelector("#entryStartBtn")) === "" && !w.document.querySelector("#entryStartBtn") && txt(w.document.querySelector("#nextBtn")) === "Học tiếp: đọc đúng 44 âm tiếng Anh →" && !!w.document.querySelector("#entryToMyPath") && txt(w.document.querySelector("#entryToMyPath")).includes("Thế giới cấp độ"));
    {
      const wA4 = loadWindow({});
      click(wA4, "#entryToMyPath");
      check("A4b (v304 S1) bam link kiem tra dau vao o man chinh -> sang Ban do (go('mypath') redirect), thay nut #mapEntryBtn (SUA v267 S6)", !!wA4.document.querySelector("#mapEntryBtn") && txt(wA4.document.querySelector("#mapEntryBtn")) === "🎯 Kiểm tra trình độ đầu vào");
      click(wA4, "#mapEntryBtn");
      check("A4c bam #mapEntryBtn -> mo bai kiem tra dau vao (entryPlace)", wA4.eval("curLesson && curLesson.type") === "entryPlace");
    }
    {
      const wA1 = loadWindow({});
      goMine(wA1);
      click(wA1, "#mineNextLink");
      check("A1b bam link Hoc tiep o Ho so -> mo dung buoc tiep theo (kiem tra dau vao entryPlace, khach chua xep lop) (SUA v267 D-03; SUA 15/12 v302 E1-E10: nextLearnStep khach moi = entryPlace)", wA1.eval("curLesson && curLesson.type") === "entryPlace");
    }
  }
  // ---- B: da dang nhap, the van o dau ----
  {
    const w = loadWindow({});
    goSettings(w); /* SUA 22/12 v313 GD3 (muc 2): form dang nhap o the Tai khoan, man Cai dat. */
    w.document.querySelector("#accEmail").value = "len-dau@test.vn";
    w.document.querySelector("#accPw").value = "matkhau123";
    click(w, "#accLogin");
    await tick(400);
    check("B1 (SUA 13/12 v300 N6: nhom #mineGrpNext len dau, #mineNextLink o trong #mineGrpNext) (SUA 22/12 v313 GD3 muc 2: #mineGrpNext o man Ho so hoc tap, the Tai khoan o man Cai dat — kiem 2 man) da dang nhap: nhom Toi dang o dau o dau, the Tai khoan hien email + Dang xuat, khong con nut khach, link Hoc tiep van co", (() => { w.eval("go('mine')"); const okMine = firstCardId(w) === "mineGrpNext" && !!w.document.querySelector("#mineGrpNext #mineNextLink"); w.eval("go('mineSettings')"); return okMine && txt(w.document.querySelector("#accCard")).includes("len-dau@test.vn") && !!w.document.querySelector("#accLogout") && !w.document.querySelector("#accGuest"); })());
  }
  // ---- C: quen mat khau gui redirectTo dung ----
  {
    const w = loadWindow({});
    goSettings(w); /* SUA 22/12 v313 GD3 (muc 2): form dang nhap/quen mat khau o the Tai khoan, man Cai dat. */
    w.document.querySelector("#accEmail").value = "quen@test.vn";
    click(w, "#accForgot");
    await tick(200);
    const call = w.__fakeClient.__authCalls.find(c => c.fn === "reset");
    check("C1 quen mat khau: resetPasswordForEmail goi voi redirectTo ve web chinh", !!call && call.email === "quen@test.vn" && call.options && call.options.redirectTo === "https://emu2812.github.io/hoctieng/", JSON.stringify(call || {})); /* SUA 31/10 dot sua quen mat khau: web chinh doi tu slb-md.github.io/ielts (404 tu 29/10) sang emu2812.github.io/hoctieng */
    check("C2 toast bao da gui email dat lai", txt(w.document.querySelector("#toast")).includes("Đã gửi email đặt lại mật khẩu"));
  }
  // ---- D: man dat mat khau moi tu link khoi phuc (hash recovery) ----
  {
    const w = loadWindow({}, "https://example.org/#access_token=tok&type=recovery");
    check("D1 mo tu link khoi phuc: hien man Dat mat khau moi, khong hien man chinh thuong", !!w.document.querySelector("#recoveryCard") && !!w.document.querySelector("#recNewPw") && !w.document.querySelector("#nextBtn"));
    w.document.querySelector("#recNewPw").value = "matkhaumoi123";
    click(w, "#recSetPw");
    await tick(300);
    check("D2 nhap xong: goi updateUser, toast bao da dat mat khau moi", w.__fakeClient.__authCalls.some(c => c.fn === "updateUser") && txt(w.document.querySelector("#toast")).includes("Đã đặt mật khẩu mới"));
    check("D3 sau khi dat xong: URL sach (khong con hash recovery), ve the Tai khoan", (w.location.hash || "") === "" && !!w.document.querySelector("#accCard"));
  }
  // ---- E: link het han bao ro ----
  {
    const w = loadWindow({}, "https://example.org/#error=access_denied&error_description=Expired%20link");
    check("E1 link het han: man khoi phuc bao ro het han, co nut ve the Tai khoan", !!w.document.querySelector("#recoveryCard") && txt(w.document.querySelector("#recoveryCard")).includes("đã hết hạn") && !!w.document.querySelector("#recToMine"));
    click(w, "#recToMine");
    check("E2 bam nut -> ve tab Cua toi co the Tai khoan de gui email moi", !!w.document.querySelector("#accCard"));
  }
  // ---- F: go 3 cho chu cai con sot ----
  {
    const w = loadWindow({});
    check("F1 lo trinh khong con buoc video/game chu cai, so buoc hoc con 7, cong 41/51 (Band 0) (SUA 19/12 v308: cong 9/11->41/51 do Band 0 11->51 buoc; SUA 01/11 dot V7: +nghe+doc; SUA 07/12 v286: 6/7->9/11 do cong Band 0 doi sang rbGateSteps 11 buoc, can 9, T1 §3.3; RB_CH1_GATE_NEED {need:6,total:7} chi con la tham chieu cu)", !w.document.querySelector('[data-step="video"]') && !w.document.querySelector('[data-step="game"]') && w.eval("learningSteps().length") === 7 && w.eval("rbGateSteps('Band 0').length") === 51);
    goRoadmap(w);
    check("F2 trang Lo trinh khong con chuoi Bai hat bang chu cai / noi chu voi tu / Alphabet Song", !appTxt(w).includes("Bài hát bảng chữ cái") && !appTxt(w).includes("nối chữ với từ") && !appTxt(w).includes("Alphabet Song"));
    goPractice(w);
    check("F3 Luyen tap khong con nut video/game chu cai", !w.document.querySelector('[data-practice="video"]') && !w.document.querySelector('[data-practice="game"]'));
    /* SUA 15/12 v303 (GAP): RB_CH1_TEST DA BO — kiem tra nhanh dau chuong moi la RB_QUICKCHECK_QS (4 cau, khong parts, khong cau ve chu cai/ten chu); kiem tra cuoi chuong day du (30 cau, 3 phan) nam o chapterTestQuestions("Band 0"), kiem rieng o test_phase15 G5. */
    const qs = w.eval("RB_QUICKCHECK_QS");
    check("F4 kiem tra nhanh chuong 1: du 4 cau, moi cau du q/o/a/why, khong con cau ve chu cai/ten chu (SUA 15/12 v303 GAP: RB_CH1_TEST bo; RB_QUICKCHECK_QS giu 4 cau kho cu idx 0,2,4,6)", Array.isArray(qs) && qs.length === 4 && qs.every(function(q){ return q.q && Array.isArray(q.o) && q.o.length === 4 && typeof q.a === "number" && q.why; }) && !qs.some(q => /bảng chữ cái|Tên chữ|tên chữ|Chữ nào|nguyên âm|chữ cái/i.test(q.q)));
    check("F5 4 cau kho cu giu nguyen (idx 0 ship / idx 1 see / idx 2 gap nguoi moi / idx 3 Thank you)", qs[0].q.includes("ship") && qs[1].q.includes("see") && qs[2].q.includes("gặp người mới") && qs[3].q.includes("Thank you"));
    const src = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
    const srcNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
    check("F6 source khong con RB_VIDEO_BAND0 / renderVideo / renderGame chu cai", !srcNew.includes("RB_VIDEO_BAND0") && !src.includes("function renderVideo") && !src.includes("function renderGame"));
    // Cong mo dung sau 9/11 buoc (Band 0) (SUA 01/11 dot V7; SUA 07/12 v286: 6/7->9/11 do T1 §3.3; cong mo luon — gateBtn khong disabled)
    // SUA v267 S7: 7 buoc ch1 gio la pron1/classroom/gram0/listen0/speak0/gram1/read0 — gram2 da doi xuong chuong 2,
    // seed phai dung speak0 thay gram2 thi moi du 6/7 buoc hoc (seed giu nguyen de F7 kiem cong mo luon)
    const prog = {};
    ["classroom", "gram0", "listen0", "speak0", "gram1", "read0"].forEach(id => { prog["ch1:" + id] = { done: true }; });
    const w2 = loadWindow({});
    w2.eval("state.progress = " + JSON.stringify(prog) + "; render();");
    goRoadmap(w2);
    /* SUA 15/12 v303 (GAP): #gateBtn DA BO; nut kiem tra cuoi chuong moi [data-chtest="Band 0"] nam trong than chuong Band 0 (mo lazy truoc) — cong mo luon, khong disabled. */
    var guardF7 = 0;
    while (w2.document.querySelector("#app [data-lazy-body]") && guardF7++ < 20) { var secF7 = w2.document.querySelector("#app [data-lazy-body]").closest("section"); var btnF7 = secF7 && secF7.querySelector("[data-chapter]"); if (!btnF7) break; btnF7.click(); }
    const testBtnF7 = w2.document.querySelector('[data-chtest="Band 0"]');
    check("F7 hoc xong 6/7 buoc (SUA v267 S7: seed dung speak0 thay gram2) -> nut kiem tra cuoi chuong Band 0 ton tai, khong disabled (SUA 15/12 v303 GAP: #gateBtn bo)", !!testBtnF7 && testBtnF7.disabled === false);
  }
  // ---- G: luat thi Nghe moi (buoi thi) ----
  {
    const w = loadWindow({});
    goPractice(w);
    /* SUA 13/12 v300 N4: cum Thi (G4) bi park luc mo tab Luyen tap — mo cum truoc roi moi bam nut thi ben trong. */
    { const g4 = w.document.querySelector('#app details.g1-cluster[data-g6="G4"]'); if (g4) { g4.open = true; g4.dispatchEvent(new w.Event("toggle")); } }
    click(w, '[data-phaseexam="1"]');
    click(w, '[data-phskill="listening"]');
    click(w, "#psStart");
    const opt = w.document.querySelector("[data-examopt]");
    check("G1 luc dang nghe: dap an KHONG disabled, nut Nop disabled, khong co chu 'chua chon duoc'", !!opt && opt.disabled === false && !!w.document.querySelector("#examSubmit") && w.document.querySelector("#examSubmit").disabled === true && !appTxt(w).includes("chưa chọn được") && !!w.document.querySelector("#examListenDone"));
    let clockBefore = null;
    try { clockBefore = w.eval("examTimer.running()"); } catch (e) { clockBefore = "no-access"; }
    check("G2 truoc khi nghe xong: dong ho chua chay", clockBefore === false, "running=" + clockBefore);
    if (opt) opt.click();
    check("G3 chon duoc ngay trong luc nghe (truoc khi bam Da nghe xong) (SUA v169 N23-N26: dap an hien thi da xao tron — chi assert da ghi duoc dap an, khong assert vi tri 0)", typeof w.eval("curLesson.examAns[0].v") === "number");
    check("G4 truoc khi nop khong hien dap an dung / dung-sai", !appTxt(w).includes("Đáp án đúng:") && !appTxt(w).includes("✓ Đúng"));
    click(w, "#examListenDone");
    let clockAfter = null;
    try { clockAfter = w.eval("examTimer.running()"); } catch (e) { clockAfter = "no-access"; }
    check("G5 sau khi bam Da nghe xong: dong ho bat dau chay, nut Nop mo, dap an van chon duoc", clockAfter === true && w.document.querySelector("#examSubmit").disabled === false && w.document.querySelector("[data-examopt]").disabled === false, "running=" + clockAfter);
    const qs = w.eval("__TEST_CONTENT.listeningPlus[curLesson.itemIdx].questions.filter(q=>q.type!=='TF')");
    check("G6 nop moi hien danh gia chi tiet + dap an dung", (() => { if (!answerExamAllCorrect(w, () => qs)) return false; if (appTxt(w).includes("Đáp án đúng:")) return false; click(w, "#examSubmit"); return appTxt(w).includes("Kết quả: " + qs.length + "/" + qs.length + " câu đúng") && appTxt(w).includes("Đáp án đúng:"); })());
    click(w, "#examContinue");
    const lr = w.eval("phaseRun.results.listening");
    check("G7 tiep tuc -> hub: Nghe dung het", lr && lr.c === qs.length && lr.n === qs.length, JSON.stringify(lr));
  }
  // ---- H: 3 phan thi con lai khong hien dap an truoc khi nop ----
  {
    const w = loadWindow({});
    goPractice(w);
    /* SUA 13/12 v300 N4: mo cum Thi (G4) truoc (cum bi park luc mo tab). */
    { const g4 = w.document.querySelector('#app details.g1-cluster[data-g6="G4"]'); if (g4) { g4.open = true; g4.dispatchEvent(new w.Event("toggle")); } }
    click(w, '[data-phaseexam="1"]');
    click(w, '[data-phskill="reading"]');
    click(w, "#psStart");
    check("H1 Doc truoc khi nop: khong hien dap an dung", !appTxt(w).includes("Đáp án đúng:"));
    const rp = w.eval("__TEST_CONTENT.reading[curLesson.itemIdx]");
    check("H2 Doc nop moi hien ket qua", (() => { if (!answerExamAllCorrect(w, () => rp.questions)) return false; click(w, "#examReadSubmit"); return appTxt(w).includes("Kết quả:") && appTxt(w).includes("Đáp án đúng:"); })());
  }
  {
    const w = loadWindow({});
    goPractice(w);
    /* SUA 13/12 v300 N4: mo cum Thi (G4) truoc (cum bi park luc mo tab). */
    { const g4 = w.document.querySelector('#app details.g1-cluster[data-g6="G4"]'); if (g4) { g4.open = true; g4.dispatchEvent(new w.Event("toggle")); } }
    click(w, '[data-phaseexam="1"]');
    click(w, '[data-phskill="writing"]');
    check("H3 Viet truoc khi cham: khong co nut AI cham, khong co diem May uoc luong", !w.document.querySelector("#aiWriteBtn") && !appTxt(w).includes("Máy ước lượng"));
  }
  {
    const w = loadWindow({});
    goPractice(w);
    /* SUA 13/12 v300 N4: mo cum Thi (G4) truoc (cum bi park luc mo tab). */
    { const g4 = w.document.querySelector('#app details.g1-cluster[data-g6="G4"]'); if (g4) { g4.open = true; g4.dispatchEvent(new w.Event("toggle")); } }
    click(w, '[data-phaseexam="1"]');
    click(w, '[data-phskill="speaking"]');
    check("H4 Noi truoc khi dung ghi: chua co diem AI cham phat am, chi co 1 nut ghi am", !!w.document.querySelector("#psSpoken") && !w.document.querySelector("#spRecBtn") && !w.document.querySelector("#spStopBtn") && !appTxt(w).includes("AI chấm phát âm:"));
  }

  console.log("TOTAL:", total, "FAIL:", fails);
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
