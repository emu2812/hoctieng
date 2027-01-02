/* v142: SUA S5 — NUT "XONG BAI NAY" O BAI NOI TC/TP CHI MO SAU KHI NGHE HET MAU
   VA DOC TO IT NHAT 1 CAU (cham tang 1, dung/sai deu duoc). May khong mic /
   trinh duyet khong ho tro ghi am (SR) thi mien doc to (luat thoat mic v112).
   TP co dung loi nhu TC (renderTpSpeak xay dung mau renderTcSpeak v127) nen
   sua giong het. EN/ZH khong dong (luong Noi khac, AI cham).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v142_tc_speak_must_speak.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) { if (ok) { pass++; console.log("PASS: " + name); } else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); } }
function loadWindow(lsState) {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(lsState));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
    fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
/* Gia lap thiet bi CO mic + CO SR: mediaDevices co audioinput, MR_HAS_AUDIO=true,
   SpeechRecognition gia tra transcript theo window.__srTranscript hoac loi theo
   window.__srError ("no-speech" = bam Doc to nhung khong noi gi). */
function makeCapable(w) {
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [] }), enumerateDevices: () => Promise.resolve([{ kind: "audioinput" }, { kind: "videoinput" }]) }, configurable: true }); } catch (e) {}
  w.eval("MR_HAS_AUDIO = true; MR_HAS_VIDEO = true; MR_NO_DEVICES = false; if (typeof PronScore!=='undefined') PronScore.loadTargets = undefined;"); /* SUA 11/12 v294: ep SR fallback dong bo, PronScore da pin rieng */
  w.eval(`
    window.SpeechRecognition = function () { this.lang = ""; };
    window.SpeechRecognition.prototype.start = function () {
      var self = this;
      if (window.__srError) { if (self.onerror) self.onerror({ error: window.__srError }); return; }
      var tx = (typeof window.__srTranscript === "string") ? window.__srTranscript : "";
      if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] });
    };
    window.webkitSpeechRecognition = window.SpeechRecognition;
  `);
  return w;
}
function appText(w) { const el = w.document.querySelector("#app"); return el ? el.textContent : ""; }
const TC_STATE = { entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] };
const TP_STATE = { entrySkipped: true, track: "tp", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tpDone: {}, tpHard: [], tpSkipped: [], tpMockTests: [] };

// ---------- (A) Chuoi tinh: luat moi co mat, luat cu het, cache v142 ----------
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  check("A1-luat moi tren man hinh: nghe het + doc to it nhat 1 cau (TC + TP)",
    (idx.match(/Nút Xong mở khi nghe hết câu mẫu và đọc to ít nhất 1 câu/g) || []).length === 2, "count=" + (idx.match(/Nút Xong mở khi nghe hết câu mẫu và đọc to ít nhất 1 câu/g) || []).length);
  check("A2-luat cu het: khong con cau 'chi mo khi da nghe het cac cau mau.' (dau cham)",
    idx.indexOf("chỉ mở khi đã nghe hết các câu mẫu.") < 0);
  check("A3-co dong dem Da doc to o ca 2 man (tcSpeakRead + tpSpeakRead)",
    idx.indexOf('id="tcSpeakRead"') >= 0 && idx.indexOf('id="tpSpeakRead"') >= 0);
  check("A4-co cua mien doc to cho may khong mic / khong SR (noMicGate, 2 cho)",
    (idx.match(/function noMicGate\(\)/g) || []).length === 2 && idx.indexOf("mrNoMic() || !srAvail()") >= 0);
  check("A5-cache sw.js la ielts-cache-v333, het v141; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
    fs.readFileSync(DIR + "/sw.js", "utf8").indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0 && fs.readFileSync(DIR + "/sw.js", "utf8").indexOf("ielts-cache-v304") < 0);
  check("A6-co nut phu 'Bỏ qua đọc to' o ca 2 man (tcSpeakSkip + tpSpeakSkip, v274)",
    idx.indexOf('id="tcSpeakSkip"') >= 0 && idx.indexOf('id="tpSpeakSkip"') >= 0);
  check("A7-freshState co map ghi nhan bo qua doc to (tcSpeakSkip + tpSpeakSkip, v274)",
    idx.indexOf("tcSpeakSkip: {}") >= 0 && idx.indexOf("tpSpeakSkip: {}") >= 0);
}

// ---------- (B) TC, may CO mic+SR: chi nghe thi nut Xong VAN TAT; doc dung thi mo ----------
{
  const w = makeCapable(loadWindow(TC_STATE));
  const n = w.eval("TC_SPEAK[0].lines.length");
  w.eval("tcOpenStep('s0','practice')");
  w.document.querySelector("#tcSpeakStart").click();
  check("B1-TC s0: nut Xong tat luc moi mo man luyen tap", w.document.querySelector("#tcSpeakFinish").disabled === true);
  check("B2-TC s0: man hien luat moi + dong dem Da doc to 0 cau",
    appText(w).includes("đọc to ít nhất 1 câu") && appText(w).includes("Đã đọc to: 0 câu") && !appText(w).includes("chỉ mở khi đã nghe hết các câu mẫu."));
  w.document.querySelector("#tcSpeakAll").click();
  check("B3-TC s0: chi nghe het (" + n + "/" + n + ") ma chua doc -> nut Xong VAN TAT",
    w.document.querySelector("#tcSpeakFinish").disabled === true && appText(w).includes("Đã nghe: " + n + "/" + n), appText(w).slice(0, 200));
  const ref = w.eval("TC_SPEAK[0].lines[0].en");
  w.__srTranscript = ref; w.__srError = null;
  w.document.querySelector('[data-tcspeakrec="0"]').click();
  check("B4-TC s0: doc to dung 1 cau (may nghe ra) -> dong dem 1 cau + nut Xong MO",
    appText(w).includes("Đã đọc to: 1 câu") && w.document.querySelector("#tcSpeakFinish").disabled === false, appText(w).slice(0, 300));
  check("B5-TC s0: ket qua doc hien 'May nghe ra'",
    (w.document.querySelector("#tcSpeakRes-0") || { textContent: "" }).textContent.includes("Máy nghe ra"));
  w.document.querySelector("#tcSpeakFinish").click();
  check("B6-TC s0: bam Xong ghi tcDone + 10 XP, nut doi Da xong",
    w.eval("!!state.tcDone['s0'] && state.xp === 10") && w.document.querySelector("#tcSpeakFinish").textContent.includes("Đã xong"));
}

// ---------- (C) TC, may CO mic+SR: doc SAI van mo nut (dung/sai deu duoc) ----------
{
  const w = makeCapable(loadWindow(TC_STATE));
  w.eval("tcOpenStep('s0','practice')");
  w.document.querySelector("#tcSpeakStart").click();
  w.document.querySelector("#tcSpeakAll").click();
  check("C1-TC s0: nghe het ma chua doc -> nut Xong tat", w.document.querySelector("#tcSpeakFinish").disabled === true);
  w.__srTranscript = "blabla nonsense words xyz"; w.__srError = null;
  w.document.querySelector('[data-tcspeakrec="0"]').click();
  check("C2-TC s0: doc to SAI (may khong nghe ra) nhung da doc -> nut Xong MO",
    w.document.querySelector("#tcSpeakFinish").disabled === false, appText(w).slice(0, 300));
  check("C3-TC s0: ket qua doc hien 'May chua nghe ra' (khong bia dung)",
    (w.document.querySelector("#tcSpeakRes-0") || { textContent: "" }).textContent.includes("Máy chưa nghe ra"));
}

// ---------- (D) TC, may CO mic+SR: bam Doc to nhung KHONG noi gi -> nut VAN TAT, doc lai thi mo ----------
{
  const w = makeCapable(loadWindow(TC_STATE));
  w.eval("tcOpenStep('s0','practice')");
  w.document.querySelector("#tcSpeakStart").click();
  w.document.querySelector("#tcSpeakAll").click();
  w.__srTranscript = ""; w.__srError = "no-speech";
  w.document.querySelector('[data-tcspeakrec="0"]').click();
  check("D1-TC s0: bam Doc to nhung im lang (loi no-speech) -> nut Xong VAN TAT",
    w.document.querySelector("#tcSpeakFinish").disabled === true, (w.document.querySelector("#tcSpeakErr-0") || { textContent: "" }).textContent);
  check("D2-TC s0: loi hien ro 'Khong nghe thay tieng noi'",
    (w.document.querySelector("#tcSpeakErr-0") || { textContent: "" }).textContent.includes("Không nghe thấy tiếng nói"));
  const ref = w.eval("TC_SPEAK[0].lines[0].en");
  w.__srTranscript = ref; w.__srError = null;
  w.document.querySelector('[data-tcspeakrec="0"]').click();
  check("D3-TC s0: doc lai that -> nut Xong MO", w.document.querySelector("#tcSpeakFinish").disabled === false);
}

// ---------- (E) TC, may KHONG mic/SR (jsdom mac dinh): nghe het van mo duoc (luat v112) ----------
{
  const w = loadWindow(TC_STATE); /* khong makeCapable: khong mediaDevices, khong SR */
  w.eval("tcOpenStep('s0','practice')");
  w.document.querySelector("#tcSpeakStart").click();
  w.document.querySelector("#tcSpeakAll").click();
  check("E1-TC s0 khong mic/SR: nghe het -> nut Xong MO (mien doc to), dong dem ghi ro",
    w.document.querySelector("#tcSpeakFinish").disabled === false && appText(w).includes("không có mic / không hỗ trợ ghi âm"), appText(w).slice(0, 300));
  w.document.querySelector("#tcSpeakFinish").click();
  check("E2-TC s0 khong mic/SR: bam Xong ghi tcDone + 10 XP (khong ket)",
    w.eval("!!state.tcDone['s0'] && state.xp === 10"));
}

// ---------- (F) TP, may CO mic+SR: cung luat moi nhu TC ----------
{
  const w = makeCapable(loadWindow(TP_STATE));
  const n = w.eval("TP_SPEAK[0].lines.length");
  w.eval("tpOpenStep('s0','practice')");
  w.document.querySelector("#tpSpeakStart").click();
  check("F1-TP s0: man hien luat moi + dong dem Da doc to 0 cau",
    appText(w).includes("đọc to ít nhất 1 câu") && appText(w).includes("Đã đọc to: 0 câu"));
  w.document.querySelector("#tpSpeakAll").click();
  check("F2-TP s0: chi nghe het (" + n + "/" + n + ") ma chua doc -> nut Xong VAN TAT",
    w.document.querySelector("#tpSpeakFinish").disabled === true, appText(w).slice(0, 200));
  const ref = w.eval("TP_SPEAK[0].lines[0].ko");
  w.__srTranscript = ref; w.__srError = null;
  w.document.querySelector('[data-tpspeakrec="0"]').click();
  check("F3-TP s0: doc to dung 1 cau -> nut Xong MO",
    w.document.querySelector("#tpSpeakFinish").disabled === false, appText(w).slice(0, 300));
  w.document.querySelector("#tpSpeakFinish").click();
  check("F4-TP s0: bam Xong ghi tpDone + 10 XP, nut doi Da xong",
    w.eval("!!state.tpDone['s0'] && state.xp === 10") && w.document.querySelector("#tpSpeakFinish").textContent.includes("Đã xong"));
}

// ---------- (G) TP, may CO mic+SR: doc SAI van mo; TP khong mic: nghe het mo duoc ----------
{
  const w = makeCapable(loadWindow(TP_STATE));
  w.eval("tpOpenStep('s0','practice')");
  w.document.querySelector("#tpSpeakStart").click();
  w.document.querySelector("#tpSpeakAll").click();
  w.__srTranscript = "엉뚱한 말"; w.__srError = null;
  w.document.querySelector('[data-tpspeakrec="0"]').click();
  check("G1-TP s0: doc to SAI nhung da doc -> nut Xong MO",
    w.document.querySelector("#tpSpeakFinish").disabled === false);
  const w2 = loadWindow(TP_STATE); /* khong mic/SR */
  w2.eval("tpOpenStep('s0','practice')");
  w2.document.querySelector("#tpSpeakStart").click();
  w2.document.querySelector("#tpSpeakAll").click();
  check("G2-TP s0 khong mic/SR: nghe het -> nut Xong MO (mien doc to)",
    w2.document.querySelector("#tpSpeakFinish").disabled === false);
  w2.document.querySelector("#tpSpeakFinish").click();
  check("G3-TP s0 khong mic/SR: bam Xong ghi tpDone + 10 XP",
    w2.eval("!!state.tpDone['s0'] && state.xp === 10"));
}

// ---------- (H) TC, may CO mic+SR nhung TU CHOI quyen mic (loi not-allowed): nut "Bo qua doc to" mo duong ra (v274) ----------
{
  const w = makeCapable(loadWindow(TC_STATE));
  w.eval("tcOpenStep('s0','practice')");
  w.document.querySelector("#tcSpeakStart").click();
  w.document.querySelector("#tcSpeakAll").click();
  check("H1-TC s0: co nut 'Bỏ qua đọc to' cung hang nut Xong", !!w.document.querySelector("#tcSpeakSkip"));
  check("H2-TC s0: nghe het ma chua doc, chua bam bo qua -> nut Xong VAN TAT", w.document.querySelector("#tcSpeakFinish").disabled === true);
  w.__srTranscript = ""; w.__srError = "not-allowed";
  w.document.querySelector('[data-tcspeakrec="0"]').click();
  check("H3-TC s0: doc to loi not-allowed -> nut Xong VAN TAT, loi goi y nut bo qua",
    w.document.querySelector("#tcSpeakFinish").disabled === true && (w.document.querySelector("#tcSpeakErr-0") || { textContent: "" }).textContent.includes("Mic chưa được cho phép"));
  w.document.querySelector("#tcSpeakSkip").click();
  check("H4-TC s0: bam 'Bỏ qua đọc to' -> dong dem ghi bo qua + nut Xong MO",
    appText(w).includes("Đã bỏ qua đọc to") && w.document.querySelector("#tcSpeakFinish").disabled === false);
  w.document.querySelector("#tcSpeakFinish").click();
  check("H5-TC s0: bam Xong sau khi bo qua -> ghi tcDone + 10 XP + ghi nhan tcSpeakSkip",
    w.eval("!!state.tcDone['s0'] && state.xp === 10 && !!(state.tcSpeakSkip||{})['s0']"));
  const w2 = makeCapable(loadWindow(TC_STATE));
  w2.eval("tcOpenStep('s0','practice')");
  w2.document.querySelector("#tcSpeakStart").click();
  w2.document.querySelector("#tcSpeakAll").click();
  w2.document.querySelector("#tcSpeakSkip").click();
  const ref2 = w2.eval("TC_SPEAK[0].lines[0].en");
  w2.__srTranscript = ref2; w2.__srError = null;
  w2.document.querySelector('[data-tcspeakrec="0"]').click();
  check("H6-TC s0: bam bo qua xong doc to that -> co bo qua tu xoa, dong dem tro lai 'Đã đọc to: 1 câu'",
    appText(w2).includes("Đã đọc to: 1 câu") && !appText(w2).includes("Đã bỏ qua đọc to") && w2.document.querySelector("#tcSpeakFinish").disabled === false);
}

// ---------- (I) TP, may CO mic+SR nhung TU CHOI quyen mic (loi not-allowed): nhu TC (v274) ----------
{
  const w = makeCapable(loadWindow(TP_STATE));
  w.eval("tpOpenStep('s0','practice')");
  w.document.querySelector("#tpSpeakStart").click();
  w.document.querySelector("#tpSpeakAll").click();
  check("I1-TP s0: co nut 'Bỏ qua đọc to' cung hang nut Xong", !!w.document.querySelector("#tpSpeakSkip"));
  w.__srTranscript = ""; w.__srError = "not-allowed";
  w.document.querySelector('[data-tpspeakrec="0"]').click();
  check("I2-TP s0: doc to loi not-allowed -> nut Xong VAN TAT, loi goi y nut bo qua",
    w.document.querySelector("#tpSpeakFinish").disabled === true && (w.document.querySelector("#tpSpeakErr-0") || { textContent: "" }).textContent.includes("Mic chưa được cho phép"));
  w.document.querySelector("#tpSpeakSkip").click();
  check("I3-TP s0: bam 'Bỏ qua đọc to' -> nut Xong MO", w.document.querySelector("#tpSpeakFinish").disabled === false);
  w.document.querySelector("#tpSpeakFinish").click();
  check("I4-TP s0: bam Xong sau khi bo qua -> ghi tpDone + 10 XP + ghi nhan tpSpeakSkip",
    w.eval("!!state.tpDone['s0'] && state.xp === 10 && !!(state.tpSpeakSkip||{})['s0']"));
}

console.log("TONG V142 TC SPEAK MUST SPEAK: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);