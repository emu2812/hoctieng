/* v251: AI CHAM SAU HSKK (VIP, 4 tieu chi, thang 0-100).
   Kiem: A nut ghi am cau tra loi mo o tung muc mo (So 12, Trung 4, Cao
   chinh thuc 5), muc mic khong co nut moi, id khac zhHskkRec, bam nut thi
   luu l.hskkOpen; B man ket thuc: khong transcript -> chi nhac ghi am,
   khong nut AI; co transcript + khong VIP -> notice VIP + nut Yeu cau VIP,
   KHONG nut AI, KHONG goi ai-tutor; VIP -> co nut AI; C hskkAiResultHTML:
   du 4 tieu chi -> 4 dong Diem /100 + diem chung = trung binh + dau tu 60,
   chua du dinh dang -> toan van + nhac cham lai; D prompt ham AI rieng
   HSKK (thanh dieu), khac prompt IELTS; E diem uoc luong SR+rubric khong
   doi (toan lai B1..B5 cua test_v250); F nut Lam lai reset hskkOpen/hskkAi.
   KHONG assert cache.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v251_hskk_ai.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}

/* Stub fetch: dem moi loi goi toi ai-tutor + ghi body de kiem prompt/mode. */
let aiCalls = 0; const aiBodies = [];
let aiMode = "ok";
const AI_REPLY = [
  "TIÊU CHÍ: Phát âm | Band 80 | Thanh điệu rõ, pinyin đúng.",
  "TIÊU CHÍ: Trôi chảy và mạch lạc | Band 70 | Nói liền mạch, hơi ngập ngừng.",
  "TIÊU CHÍ: Từ vựng | Band 90 | Dùng đúng từ cho tình huống.",
  "TIÊU CHÍ: Ngữ pháp và câu | Band 60 | Câu đơn đúng, câu dài còn lỗi.",
  "BAND CHUNG: 75",
  "TỐT: 我喜欢学习汉语 — Nói đúng ý, thanh điệu rõ.",
  "SỬA: 我喜欢学习汉语 — Câu còn ngắn — Sửa thành: 我很喜欢学习汉语，因为很有意思。",
  "KHUYẾN NGHỊ: 我喜欢学习汉语 — Thêm lý do sẽ hay hơn — Viết lại: 我喜欢学习汉语，因为我想去中国旅游。"
].join("\n");

function loadWindow() {
  const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = function (url, opts) {
    const u = String(url || "");
    if (u.indexOf("ai-tutor") >= 0) {
      aiCalls++;
      let body = {}; try { body = JSON.parse((opts && opts.body) || "{}"); } catch (e) {}
      aiBodies.push(body);
      if (aiMode === "403") return Promise.resolve({ ok: false, status: 403, json: () => Promise.resolve({ error: "vip_required" }) });
      if (aiMode === "empty") return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ reply: "" }) });
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ reply: AI_REPLY }) });
    }
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
  };
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__C = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__evalErr = evalErr;
  w.__sess = { access_token: "tok-test" };
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: w.__sess } }); } } });
  return w;
}

const w = loadWindow();
function html() { return w.document.getElementById("app").innerHTML; }
function renderHskk(lv, i, extra) {
  w.eval(`(function(){ var l = Object.assign({type:'zhHskk', hskkLevel:'${lv}', i:${i}}, ${JSON.stringify(extra || {})}); curLesson = l; window.__l = l; renderZhHskk(document.getElementById('app'), l); })()`);
  return w.eval("window.__l");
}
const flat = (lv) => w.eval(`zhHskkFlat('${lv}')`);
const est = (lv, l) => w.eval(`hskkEstimateScore('${lv}', zhHskkFlat('${lv}'), ${JSON.stringify(l || {})})`);
function kindAt(lv, i) { return w.eval(`hskkScoreKind(zhHskkFlat('${lv}')[${i}])`); }
function sampleParsed() { return w.eval("parseAiDetailReply(" + JSON.stringify(AI_REPLY) + ", 'speaking')"); }

(async function () {
  check("nap khong loi", !w.__evalErr, w.__evalErr);
  check("A0 ham moi + khoi AI ton tai, mac dinh KHONG VIP", typeof w.eval("callAiTutorHskkSpeak") === "function" && typeof w.eval("hskkAiHTML") === "function" && typeof w.eval("hskkAiResultHTML") === "function" && w.eval("msIsVip()") === false);
  check("A0b khong chuoi cam trong index.html", !/Wav2Vec2/i.test(fs.readFileSync(path.join(DIR, "index.html"), "utf8")));

  /* A: nut ghi am mo o tung muc mo; muc mic khong co nut moi. */
  const openExpect = { elem: 12, inter: 4, adv: 5 };
  let openOk = true, micOk = true;
  ["elem", "inter", "adv"].forEach(lv => {
    const f = flat(lv);
    let openCount = 0;
    f.forEach((e, i) => {
      if (kindAt(lv, i) === "open" && e.official) {
        openCount++;
        renderHskk(lv, i);
        const b = w.document.getElementById("zhHskkOpenRec");
        if (!b || w.document.getElementById("zhHskkRec") || (b.textContent || "").indexOf("Ghi âm câu trả lời") < 0) openOk = false;
      } else if (kindAt(lv, i) === "mic") {
        renderHskk(lv, i);
        if (w.document.getElementById("zhHskkOpenRec") || !w.document.getElementById("zhHskkRec")) micOk = false;
      }
    });
    if (openCount !== openExpect[lv]) openOk = false;
  });
  check("A1 So cap 12 / Trung cap 4 / Cao cap chinh thuc 5 muc mo deu co nut 'Ghi âm câu trả lời', id zhHskkOpenRec, khong co zhHskkRec", openOk);
  check("A2 muc mic (nhac lai/doc to) khong co nut ghi am mo, van co nut mic cu", micOk);

  /* A3: bam nut ghi am mo (khong co SR trong jsdom -> loi nosr) luu l.hskkOpen + hien loi. */
  renderHskk("elem", 15);
  const openBtn = w.document.getElementById("zhHskkOpenRec");
  check("A3a muc P2 tra loi So cap co nut ghi am mo de bam", !!openBtn);
  if (openBtn) { openBtn.click(); await sleep(120); }
  check("A3b bam nut -> l.hskkOpen[15] tried + err nosr, hien loi mic", (() => {
    const r = w.eval("window.__l.hskkOpen && window.__l.hskkOpen[15]");
    return r && r.tried === true && r.heard === "" && typeof r.err === "string" && r.err.length > 0 && html().indexOf("không hỗ trợ ghi âm") >= 0;
  })(), JSON.stringify(w.eval("window.__l.hskkOpen")));

  /* B: man ket thuc. */
  const t1full = {}; for (let k = 0; k < 15; k++) t1full[k] = { tried: true, ok: true };
  const openHeard = { 15: { tried: true, heard: "我喜欢学习汉语", err: "" } };
  renderHskk("elem", 27, { hskkT1: t1full });
  check("B1 khong transcript mo -> chi nhac ghi am, khong nut AI, khong nut Yeu cau VIP", html().includes("Chưa có bản ghi câu trả lời mở để AI chấm") && !w.document.getElementById("hskkAiBtn") && !w.document.getElementById("aiVipReqBtn"));
  renderHskk("elem", 27, { hskkT1: t1full, hskkOpen: openHeard });
  check("B2 co transcript + khong VIP -> co notice VIP + nut Yeu cau VIP, KHONG nut AI", html().includes("chỉ mở cho VIP") && !!w.document.getElementById("aiVipReqBtn") && !w.document.getElementById("hskkAiBtn"));
  check("B2b khong VIP: nut Yeu cau VIP da gan onclick, KHONG goi ai-tutor khi render", (() => { const vr = w.document.getElementById("aiVipReqBtn"); return vr && typeof vr.onclick === "function" && aiCalls === 0; })(), "aiCalls=" + aiCalls);
  check("B2c khong VIP: ghi chu checklist rubric la bang tu doi chieu", html().includes("Checklist rubric tự chấm ở trên màn kết thúc chính là bảng tự đối chiếu"));
  w.eval("authState.vip = true;");
  renderHskk("elem", 27, { hskkT1: t1full, hskkOpen: openHeard });
  check("B3 co transcript + VIP -> co nut AI 'AI chấm Nói HSKK 4 tiêu chí (VIP)', khong notice VIP", !!w.document.getElementById("hskkAiBtn") && (w.document.getElementById("hskkAiBtn").textContent || "").indexOf("AI chấm Nói HSKK 4 tiêu chí (VIP)") >= 0 && !w.document.getElementById("aiVipReqBtn"));
  renderHskk("elem", 27, { hskkT1: t1full, hskkOpen: openHeard, hskkAi: { parsed: sampleParsed(), overall: 75, err: "", busy: false } });
  check("B4 VIP + da co ket qua -> nut doi thanh 'Chấm lại bằng AI' + hien diem AI", !!w.document.getElementById("hskkAiBtn") && (w.document.getElementById("hskkAiBtn").textContent || "").indexOf("Chấm lại bằng AI") >= 0 && html().includes("Điểm AI chung (Máy ước lượng): 75/100"));

  /* B5/B6: bam nut AI that (fetch stub): 403 -> loi ro, khong diem; ok -> du 4 tieu chi. */
  aiMode = "403";
  renderHskk("elem", 27, { hskkT1: t1full, hskkOpen: openHeard });
  const aiBtn403 = w.document.getElementById("hskkAiBtn");
  check("B5a VIP: nut AI co onclick", !!aiBtn403 && typeof aiBtn403.onclick === "function");
  if (aiBtn403) { aiBtn403.click(); await sleep(300); }
  check("B5b AI loi 403: hien loi ro 'chỉ mở cho tài khoản VIP', khong diem AI, dung 1 loi goi", html().includes("chỉ mở cho tài khoản VIP") && html().indexOf("Điểm AI chung") < 0 && aiCalls === 1, "aiCalls=" + aiCalls);
  check("B5c AI loi: khong luu moc diem uoc luong (state.zhHskkScores van rong)", !w.eval("state.zhHskkScores") || w.eval("state.zhHskkScores").length === 0);
  aiMode = "ok";
  const aiBtnOk = w.document.getElementById("hskkAiBtn");
  check("B6a nut AI van con sau loi de cham lai", !!aiBtnOk);
  if (aiBtnOk) { aiBtnOk.click(); await sleep(300); }
  check("B6b VIP cham ok: hien 'Điểm AI chung (Máy ước lượng): 75/100 (đậu từ 60)'", html().includes("Điểm AI chung (Máy ước lượng): 75/100 (đậu từ 60)"));
  check("B6c VIP cham ok: du 4 dong Diem /100 (80/70/90/60)", html().includes("Phát âm: Điểm 80/100") && html().includes("Trôi chảy và mạch lạc: Điểm 70/100") && html().includes("Từ vựng: Điểm 90/100") && html().includes("Ngữ pháp và câu: Điểm 60/100"));
  check("B6d VIP cham ok: co PHAN ON + PHAN CAN SUA + NOTE, nut 'Chấm lại bằng AI', dung 2 loi goi", html().includes("PHẦN ỔN") && html().includes("PHẦN CẦN SỬA") && html().includes("ĐỌC HAY HƠN") && (w.document.getElementById("hskkAiBtn").textContent || "").indexOf("Chấm lại bằng AI") >= 0 && aiCalls === 2, "aiCalls=" + aiCalls);
  const lastBody = aiBodies[aiBodies.length - 1] || {};
  check("B6e body gui dung: mode speaking, transcript + refText co cau mo, pronounce 100% + 'Phần 1: nghe ra đúng 15/15 mục'", lastBody.mode === "speaking" && String(lastBody.context || "").indexOf("我喜欢学习汉语") >= 0 && String(lastBody.context || "").indexOf("100%") >= 0 && String(lastBody.context || "").indexOf("Phần 1: nghe ra đúng 15/15 mục") >= 0, String(lastBody.context || "").slice(0, 200));
  check("B6f AI cham ok: khong luu moc diem uoc luong", !w.eval("state.zhHskkScores") || w.eval("state.zhHskkScores").length === 0);
  w.eval("authState.vip = false;");

  /* C: hskkAiResultHTML truc tiep. */
  const resHtml = w.eval("hskkAiResultHTML(parseAiDetailReply(" + JSON.stringify(AI_REPLY) + ", 'speaking'))");
  check("C1 du 4 tieu chi -> 4 dong Diem /100 + diem chung 75/100 (trung binh) + dau tu 60, khong chu 'Band'", resHtml.includes("Phát âm: Điểm 80/100") && resHtml.includes("Trôi chảy và mạch lạc: Điểm 70/100") && resHtml.includes("Từ vựng: Điểm 90/100") && resHtml.includes("Ngữ pháp và câu: Điểm 60/100") && resHtml.includes("Điểm AI chung (Máy ước lượng): 75/100 (đậu từ 60)") && resHtml.indexOf("Band") < 0);
  check("C2 du 4 tieu chi -> co PHAN ON / PHAN CAN SUA / NOTE + dong 'Điểm AI là máy ước lượng...'", resHtml.includes("PHẦN ỔN") && resHtml.includes("PHẦN CẦN SỬA") && resHtml.includes("ĐỌC HAY HƠN") && resHtml.includes("Điểm AI là máy ước lượng, chỉ để tham khảo — không phải điểm thi thật."));
  const badHtml = w.eval("hskkAiResultHTML(parseAiDetailReply('Xin chào, bài nói rất tốt.', 'speaking'))");
  check("C3 chua du dinh dang -> hien toan van + nhac cham lai", badHtml.includes("Xin chào, bài nói rất tốt.") && badHtml.includes("Chưa có điểm cho lần chấm này") && badHtml.includes("Chấm lại bằng AI"));

  /* D: prompt ham AI rieng HSKK. */
  const fnSrc = w.eval("callAiTutorHskkSpeak.toString()");
  check("D1 prompt ham AI nhac HSKK + thanh dieu + thang 0-100 + bat 403 vip_required + parse speaking", fnSrc.indexOf("HSKK") >= 0 && fnSrc.indexOf("thanh điệu") >= 0 && fnSrc.indexOf("cho điểm mỗi tiêu chí theo thang 0–100") >= 0 && fnSrc.indexOf("vip_required") >= 0 && fnSrc.indexOf('parseAiDetailReply(data.reply, "speaking")') >= 0);
  check("D2 prompt KHONG copy prompt IELTS", fnSrc.indexOf("Chấm bài Nói IELTS") < 0);
  check("D3 ham IELTS goc khong nhac HSKK (2 prompt khac nhau)", w.eval("callAiTutorSpeaking.toString()").indexOf("HSKK") < 0);

  /* E: diem uoc luong SR+rubric khong doi (B1..B5 cua test_v250). */
  check("E1 So cap: mic 15/15 + chua tu cham -> tong 33, chua dat", (() => { const r = est("elem", { hskkT1: t1full }); return r.total === 33 && r.pass === false && r.parts[1].score === 100; })());
  check("E2 So cap: mic 15/15 + tu cham du het -> tong 100, dat", (() => { const self = {}; for (let k = 15; k < 27; k++) self[k] = { idea: true, time: true, clear: true }; const r = est("elem", { hskkT1: t1full, hskkSelf: self }); return r.total === 100 && r.pass === true; })());
  check("E3 Trung cap: P1 5/10 mic + P2 tu cham du + P3 0 -> 50", (() => { const t1 = {}; for (let k = 0; k < 5; k++) t1[k] = { tried: true, ok: true }; const self = { 10: { idea: true, time: true, clear: true }, 11: { idea: true, time: true, clear: true } }; const r = est("inter", { hskkT1: t1, hskkSelf: self }); return r.total === 50 && r.parts[1].score === 50 && r.parts[2].score === 100 && r.parts[3].score === 0; })());
  check("E4 Cao cap: P1 tu cham du + P2 doc to dung + P3 0 -> 67, dat; luyen them khong tinh", (() => { const t1 = { 3: { tried: true, ok: true } }; const self = {}; [0, 1, 2].forEach(k => { self[k] = { idea: true, time: true, clear: true }; }); const r = est("adv", { hskkT1: t1, hskkSelf: self }); return r.total === 67 && r.pass === true && r.extra.mic === 10 && r.extra.micOk === 0; })());
  check("E5 muc chua thu mic tinh 0: So cap mic 0/15 + tu cham du het -> tong 67", (() => { const self = {}; for (let k = 15; k < 27; k++) self[k] = { idea: true, time: true, clear: true }; const r = est("elem", { hskkT1: {}, hskkSelf: self }); return r.total === 67 && r.parts[1].score === 0; })());

  /* F: nut Lam lai reset hskkOpen/hskkAi. */
  w.eval("authState.vip = true;");
  renderHskk("elem", 27, { hskkT1: t1full, hskkOpen: openHeard, hskkAi: { parsed: sampleParsed(), overall: 75, err: "", busy: false } });
  const rb = w.document.getElementById("btnRedo");
  check("F1 man ket thuc co nut Lam lai", !!rb);
  if (rb) { rb.click(); await sleep(120); }
  check("F2 bam Lam lai -> i=0, hskkOpen/hskkAi reset, ve muc 1/27", w.eval("window.__l.i") === 0 && JSON.stringify(w.eval("window.__l.hskkOpen")) === "{}" && w.eval("window.__l.hskkAi") === null && html().indexOf("Mục 1/27") >= 0);
  w.eval("authState.vip = false;");

  /* G: the HSKK noi VIP duoc AI cham (khong con 'se co o dot sau'). */
  check("G1 the HSKK: VIP duoc AI cham sau 4 tieu chi o man ket thuc, khong 'sẽ có ở đợt sau'", (() => { const card = w.eval("zhHskkHTML()"); return card.indexOf("AI chấm sâu 4 tiêu chí sẽ có ở đợt sau") < 0 && card.indexOf("VIP được AI chấm sâu 4 tiêu chí") >= 0; })());

  console.log("TOTAL " + total + " FAIL " + fails);
  process.exit(fails ? 1 : 0);
})();
