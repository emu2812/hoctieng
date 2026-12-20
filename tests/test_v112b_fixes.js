/* v112b — probe 4 loi render live v112 (kiem tren DOM DA RENDER, dung duong vao live).
   L1: buoc 4 tu vung EN/TC/ZH tren may KHONG mic/camera THAT:
       getUserMedia TON TAI (goi thi reject NotFoundError) + enumerateDevices tra []
       -> nut thoat co NGAY luc moi vao buoc 4, khong can bam Phat am truoc.
       v112c SUA DIEU KIEN THOAT: buoc 4 can CA HAI (soi guong can camera,
       AI cham can mic) nen thieu MOT TRONG HAI la thoat — [audioinput]
       (khong videoinput) va [videoinput] (khong audioinput) DEU thoat.
       Ban v112b ma hoa sai: doi chung [audioinput] -> "KHONG thoat" (la
       dung case live v112b: may co audio, thieu video, van ket buoc 4).
       Doi chung dung: DU CA audioinput + videoinput -> KHONG co nut thoat.
       Hoi quy: mediaDevices vang han -> duong cu (mrSupported=false) van chay.
   L2: Shadowing buoc 4-8 di dung duong vao mau (Luyen tap -> "Thu Shadowing mau"
       -> "Shadowing 10 buoc"): o buoc 4/10 va 8/10 co nut "Da nghe xong, sang phan
       nhai lai" khi chua nhai; bam thi hien "Toi nhai duoc". Che do Luyen rieng
       (renderShadowListen) cung co nut tuong tu. KHONG set shadowTurn bang eval
       (probe Chang 10 da set tay nen PASS mu duong ket turn).
   L3: trang chu nguoi QUAY LAI (entrySkipped=true) co chuoi "ban dong hanh".
   L4b: HINT Rong Lua ghi "vien trang" (khong con "vien vang").
   L4a (van vo cay, pixel): xem test_v112b_bark.js rieng (can node-canvas).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v112b_fixes.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
let pass = 0, fail = 0;
function check(name, ok, detail) { if (ok) { pass++; console.log("PASS: " + name); } else { fail++; console.log("FAIL: " + name + (detail ? " — " + detail : "")); } }
function q(w, sel) { return w.document.querySelector(sel); }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function appTxt(w) { return (w.document.querySelector("#app") || { textContent: "" }).textContent; }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function loadWindow(mode) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  /* speechSynthesis stub KHONG goi onend — dung dieu kien may khong TTS nhu live. */
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  if (mode === "nodevices") {
    /* May THAT khong mic/camera: API van ton tai, goi thi loi, enumerateDevices tra []. */
    try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.reject(new Error("NotFoundError")), enumerateDevices: () => Promise.resolve([]) }, configurable: true }); } catch (e) {}
  } else if (mode === "hasdevices") {
    /* v112c: may DU CA mic + camera — day moi la doi chung "lam duoc buoc 4". */
    try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }), enumerateDevices: () => Promise.resolve([{ kind: "audioinput", deviceId: "mic1", label: "", groupId: "" }, { kind: "videoinput", deviceId: "cam1", label: "", groupId: "" }]) }, configurable: true }); } catch (e) {}
  } else if (mode === "audioonly") {
    /* v112c: co mic, THIEU camera — dung case live v112b (bam Phat am loi "Khong tim thay camera") -> PHAI thoat. */
    try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.reject(new Error("NotFoundError")), enumerateDevices: () => Promise.resolve([{ kind: "audioinput", deviceId: "mic1", label: "", groupId: "" }]) }, configurable: true }); } catch (e) {}
  } else if (mode === "videoonly") {
    /* v112c: co camera, THIEU mic — AI cham can mic nen buoc khong chay duoc -> PHAI thoat. */
    try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.reject(new Error("NotFoundError")), enumerateDevices: () => Promise.resolve([{ kind: "videoinput", deviceId: "cam1", label: "", groupId: "" }]) }, configurable: true }); } catch (e) {}
  }
  /* mode "absent": khong co mediaDevices (duong cu cua probe Chang 10). */
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.SpeechRecognition = class { constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; } start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); } stop() {} };
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return w;
}
function answerChoice(w, attr, bank, cardExpr, cardsExpr, pos, step) {
  const a = w.eval("(function(){return vkStepChoice('" + bank + "', " + cardExpr + ", " + cardsExpr + ", " + pos + ", " + step + ").a;})()");
  click(w, '[data-' + attr + '="' + a + '"]');
}
function toStep4En(w) {
  w.eval("lessonStart = Date.now(); openLesson({type:'vocab', setIdx:0})");
  click(w, "#vocabHeardNext");
  answerChoice(w, "vkchoice", "en", "__TEST_CONTENT.vocab[0].cards[0]", "__TEST_CONTENT.vocab[0].cards", 0, 1);
  click(w, "#vocabChoiceNext");
  answerChoice(w, "vkchoice", "en", "__TEST_CONTENT.vocab[0].cards[0]", "__TEST_CONTENT.vocab[0].cards", 0, 2);
  click(w, "#vocabChoiceNext");
}
function toStep4Tc(w) {
  const id = w.eval("tcFlatOrder().filter(function(id){var m=tcStepMeta(id);return m&&m.kind==='vocab';})[0]");
  w.eval("state.track='tc'; tcOpenStep('" + id + "', 'practice');");
  click(w, "#ttHeardNext");
  answerChoice(w, "ttchoice", "tc", "tcTpVocab5Set('tc','" + id + "').cards[0]", "tcTpVocab5Set('tc','" + id + "').cards", 0, 1);
  click(w, "#ttChoiceNext");
  answerChoice(w, "ttchoice", "tc", "tcTpVocab5Set('tc','" + id + "').cards[0]", "tcTpVocab5Set('tc','" + id + "').cards", 0, 2);
  click(w, "#ttChoiceNext");
}
function toStep4Zh(w) {
  w.eval("lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'starter'})");
  click(w, "#zhHeardNext");
  answerChoice(w, "zhchoice", "zh", "ZH_STARTER.cards[0]", "ZH_STARTER.cards", 0, 1);
  click(w, "#zhChoiceNext");
  answerChoice(w, "zhchoice", "zh", "ZH_STARTER.cards[0]", "ZH_STARTER.cards", 0, 2);
  click(w, "#zhChoiceNext");
}

(async function main() {
  /* ============ L1 EN: may khong thiet bi that ============ */
  {
    const w = loadWindow("nodevices");
    check("L1a EN: mrSupported()=true (API ton tai du may khong thiet bi)", w.eval("mrSupported()") === true);
    toStep4En(w);
    await sleep(150); /* cho enumerateDevices() resolve + cb ve lai (neu can) */
    check("L1b EN buoc 4: nut 'Sang buoc go' CO NGAY (khong can bam Phat am)", !!q(w, "#vocabPronNext"), appTxt(w).slice(0, 120));
    check("L1c EN buoc 4 (v124): dong giai thich chi nhac mic (\"Máy này không có mic để ghi âm…\"), khong nhac camera", appTxt(w).indexOf("Máy này không có mic để ghi âm") >= 0 && appTxt(w).indexOf("không có mic/camera") < 0);
    click(w, "#vocabPronNext");
    check("L1d EN (v118b): bam nut thi sang buoc 5 (o go #vocabTypeInp)", !!q(w, "#vocabTypeInp"));
  }
  /* L1 EN doi chung: may CO mic -> chua doc thi KHONG co nut thoat */
  {
    const w = loadWindow("hasdevices");
    toStep4En(w);
    await sleep(150);
    check("L1e EN doi chung (du mic + camera): chua doc thi KHONG co nut thoat", !q(w, "#vocabPronNext"));
    check("L1f EN doi chung (SUA 11/12 v294: guong the tu da bo): van co nut Doc to #enT1Rec de ghi, khong nut guong", !!q(w, "#enT1Rec") && !q(w, "#btnPronounce"));
  }
  /* v112c: EN thieu MOT TRONG HAI -> thoat hien ngay luc moi vao buoc 4 */
  {
    const w = loadWindow("audioonly");
    toStep4En(w);
    await sleep(150);
    /* v124: audioonly = co mic, thieu camera -> #vocabPronNext CHI hien sau
       khi doc xong (pronDone/pronAttempted); panel chi nhac rieng camera,
       van doc to cham bang mic duoc. */
    check("L1e2 EN audioonly (co mic, thieu camera): chua doc thi KHONG co nut thoat", !q(w, "#vocabPronNext"));
    check("L1e3 EN audioonly: dong giai thich nhac rieng camera (guong khong mo duoc), van doc to cham bang mic (SUA 17/11 v213: bo tu 'quỹ đạo' — 'gương quỹ đạo không mở được' -> 'gương không mở được')", appTxt(w).indexOf("Máy này không có camera — gương không mở được") >= 0 && appTxt(w).indexOf("vẫn đọc to chấm bằng mic được") >= 0 && !!q(w, "#enT1Rec"));
    { const wd = (q(w, "#cardBig") || { textContent: "" }).textContent.trim(); w.__srTx = wd; w.__srErr = null; click(w, "#enT1Rec"); await sleep(150); }
    check("L1e3b EN audioonly: doc dung tang 1 thi hien nut thoat", !!q(w, "#vocabPronNext"));
    click(w, "#vocabPronNext");
    check("L1e4 EN audioonly (v118b): bam nut thi sang buoc 5", !!q(w, "#vocabTypeInp"));
  }
  {
    const w = loadWindow("videoonly");
    toStep4En(w);
    await sleep(150);
    check("L1e5 EN videoonly (co camera, thieu mic): nut thoat CO NGAY", !!q(w, "#vocabPronNext"));
    click(w, "#vocabPronNext");
    check("L1e6 EN videoonly (v118b): bam nut thi sang buoc 5", !!q(w, "#vocabTypeInp"));
  }
  /* L1 EN hoi quy: mediaDevices vang han -> duong cu van chay */
  {
    const w = loadWindow("absent");
    check("L1g EN hoi quy: khong mediaDevices -> mrSupported()=false", w.eval("mrSupported()") === false);
    toStep4En(w);
    await sleep(50);
    check("L1h EN hoi quy: nut thoat CO NGAY nhu cu", !!q(w, "#vocabPronNext"));
  }
  /* ============ L1 TC ============ */
  {
    const w = loadWindow("nodevices");
    toStep4Tc(w);
    await sleep(150);
    check("L1i TC buoc 4: nut 'Sang buoc go' CO NGAY", !!q(w, "#ttPronNext"));
    click(w, "#ttPronNext");
    check("L1j TC (v118b): bam nut thi sang buoc 5 (o go #ttTypeInp)", !!q(w, "#ttTypeInp"));
  }
  {
    const w = loadWindow("hasdevices");
    toStep4Tc(w);
    await sleep(150);
    check("L1k TC doi chung (du mic + camera): chua doc thi KHONG co nut thoat", !q(w, "#ttPronNext"));
  }
  /* v112c: TC thieu MOT TRONG HAI -> thoat hien ngay */
  {
    const w = loadWindow("audioonly");
    toStep4Tc(w);
    await sleep(150);
    /* v124: TC nhu EN — nut thoat chi hien sau khi doc xong tang 1. */
    check("L1k2 TC audioonly (co mic, thieu camera): chua doc thi KHONG co nut thoat", !q(w, "#ttPronNext"));
    { const wd = (q(w, "#cardBig") || { textContent: "" }).textContent.trim(); w.__srTx = wd; w.__srErr = null; click(w, "#tcT1Rec"); await sleep(150); }
    check("L1k2b TC audioonly: doc dung tang 1 thi hien nut thoat", !!q(w, "#ttPronNext"));
    click(w, "#ttPronNext");
    check("L1k3 TC audioonly (v118b): bam nut thi sang buoc 5", !!q(w, "#ttTypeInp"));
  }
  {
    const w = loadWindow("videoonly");
    toStep4Tc(w);
    await sleep(150);
    check("L1k4 TC videoonly (co camera, thieu mic): nut thoat CO NGAY", !!q(w, "#ttPronNext"));
  }
  /* ============ L1 ZH ============ */
  {
    const w = loadWindow("nodevices");
    toStep4Zh(w);
    await sleep(150);
    check("L1l ZH buoc 4: nut 'Sang buoc go pinyin' CO NGAY", !!q(w, "#zhPronNext"), appTxt(w).slice(0, 120));
    click(w, "#zhPronNext");
    check("L1m ZH (v118b): bam nut thi sang buoc 5", !!q(w, "#zhTypeInp"));
  }
  {
    const w = loadWindow("hasdevices");
    toStep4Zh(w);
    await sleep(150);
    check("L1n ZH doi chung (du mic + camera): chua doc thi KHONG co nut thoat", !q(w, "#zhPronNext"));
  }
  /* v112c: ZH thieu MOT TRONG HAI -> thoat hien ngay (canNext co mrNoDevices) */
  {
    const w = loadWindow("audioonly");
    toStep4Zh(w);
    await sleep(150);
    /* v124: ZH nhu EN — nut thoat chi hien sau khi doc xong tang 1 (canNext). */
    check("L1n2 ZH audioonly (co mic, thieu camera): chua doc thi KHONG co nut thoat", !q(w, "#zhPronNext"));
    { const wd = (q(w, "#zhCardHan") || { textContent: "" }).textContent.trim(); w.__srTx = wd; w.__srErr = null; click(w, "#zhT1Rec"); await sleep(150); }
    check("L1n2b ZH audioonly: doc dung tang 1 thi hien nut thoat", !!q(w, "#zhPronNext"));
    click(w, "#zhPronNext");
    check("L1n3 ZH audioonly (v118b): bam nut thi sang buoc 5", !!q(w, "#zhTypeInp"));
  }
  {
    const w = loadWindow("videoonly");
    toStep4Zh(w);
    await sleep(150);
    check("L1n4 ZH videoonly (co camera, thieu mic): nut thoat CO NGAY", !!q(w, "#zhPronNext"));
  }
  /* ============ L2 Shadowing 10 buoc — dung duong vao mau ============ */
  {
    const w = loadWindow("hasdevices");
    w.eval("go('practice')");
    /* SUA 13/12 v299 (E1 QT-34): 4 nut data-vsample da bo khoi DOM — mo truc tiep bai Noi mau qua videoSampleEnsure (dung ham wire cu videoSampleWire), khong qua nut. */
    check("L2a0 (v299 E1) Luyen tap EN khong con nut mau thu Shadowing", !q(w, '[data-vsample="shadow"]') && !q(w, '[data-vsample]'));
    w.eval("var __si = videoSampleEnsure(); lessonStart = Date.now(); openLesson({type:'skillSpeak', idx: __si.speak});");
    check("L2a (S9) Duong mau: bai Nghe mau KHONG con nut Shadowing tren bai (gom ve hub K3)", !q(w, "#shStepsBtn") && !q(w, "#listenMethods108"), appTxt(w).slice(0, 100));
    w.eval("var idx = videoSampleEnsure().listen; lessonStart = Date.now(); openLesson({type:'skillListenLong', idx: idx, shadow:true, shadowMode:'steps', shadowStep:1, shadowStepsDone:{}, shadowWeak:[], shadowStepIdx:0, shadowTurn:'listen', shadowRecUrl:'', shadowStepsFinished:false});");
    check("L2b Buoc 1: dang o Shadowing 10 buoc", appTxt(w).indexOf("Bước 1/10") >= 0);
    click(w, '[data-shstep="4"]');
    check("L2c Buoc 4/10: dang o buoc 4", appTxt(w).indexOf("Bước 4/10") >= 0);
    check("L2d Buoc 4/10: co nut sang phan nhai khi chua nhai", !!q(w, "#shStepToUser") && appTxt(w).indexOf("Đã nghe xong, sang phần nhại lại") >= 0);
    check("L2e Buoc 4/10 (chua nhai): CHUA co nut 'Toi nhai duoc'", !q(w, "#shStepGood"));
    click(w, "#shStepToUser");
    check("L2f Buoc 4/10: bam nut thi hien nut 'Toi nhai duoc'", !!q(w, "#shStepGood") && appTxt(w).indexOf("Tôi nhại được") >= 0);
    click(w, "#shStepGood");
    check("L2g Buoc 4/10: bam 'Toi nhai duoc' van o trong luong Shadowing", appTxt(w).indexOf("Bước 4/10") >= 0 || appTxt(w).indexOf("Bước 5/10") >= 0);
    click(w, '[data-shstep="8"]');
    check("L2h Buoc 8/10: dang o buoc 8", appTxt(w).indexOf("Bước 8/10") >= 0);
    check("L2i Buoc 8/10: co nut sang phan nhai khi chua nhai", !!q(w, "#shStepToUser"));
    click(w, "#shStepToUser");
    check("L2j Buoc 8/10: bam nut thi hien nut 'Toi nhai duoc'", !!q(w, "#shStepGood"));
  }
  /* ============ L2 che do Luyen rieng (renderShadowListen) ============ */
  {
    const w = loadWindow("hasdevices");
    w.eval("var idx = videoSampleEnsure().listen; lessonStart = Date.now(); openLesson({type:'skillListenLong', idx: idx, shadow:true, shadowMode:'practice', shadowIdx:0, shadowTurn:'listen'});");
    check("L2k Luyen rieng: co nut sang phan nhai khi chua nhai", !!q(w, "#shToUser") && appTxt(w).indexOf("Đã nghe xong, sang phần nhại lại") >= 0);
    check("L2l Luyen rieng (chua nhai): CHUA co nut 'Toi nhai duoc'", !q(w, "#shGood"));
    click(w, "#shToUser");
    check("L2m Luyen rieng: bam nut thi hien nut 'Toi nhai duoc'", !!q(w, "#shGood") && appTxt(w).indexOf("Tôi nhại được") >= 0);
  }
  /* ============ L3 trang chu nguoi quay lai ============ */
  {
    const w = loadWindow("hasdevices");
    w.eval("state.entrySkipped = true; state.trackChosen = true; go('home');");
    check("L3a Trang chu nguoi quay lai: KHONG con the CHAO BAN MOI", !q(w, "#entryWelcome"));
    check("L3b Trang chu nguoi quay lai: loi chao van nhac Rong Lua (v170 L1)", appTxt(w).indexOf("Hôm nay mình cùng Rồng Lửa học tiếp nhé.") >= 0);
    check("L3c (G2) Trang chu nguoi quay lai: cau giai thich Rong Lua da go (chi con loi chao nhac ten, L3b)", appTxt(w).indexOf("Rồng Lửa là bạn đồng hành học tập của web") < 0);
  }
  /* ============ L4b HINT Rong Lua ============ */
  {
    const g71 = fs.readFileSync(BASE + "/ielts-rebuild/g71_rong_lua.js", "utf8");
    check("L4a (S5/D-D13) HINT Rong Lua: 'viền trắng' doi ve the game tab Tro choi (luat: 'Chạm quái để khóa'); vong khoa trang van ve o code", fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8").indexOf("Chạm quái để khóa") >= 0 && g71.indexOf('locked ? "#FFFFFF"') >= 0);
    check("L4b Khong con cho nao ghi 'viền vàng'", g71.indexOf("viền vàng") < 0);
  }
  console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("FAIL loi chay :: " + (e && e.stack || e)); process.exit(1); });
