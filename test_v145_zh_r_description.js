/* v145: S8 — MO TA AM "r" TIENG TRUNG GAY HIEU NHAM ("rung nhe" -> "hoi ma sat nhe, day thanh rung").
   - Goc van de: /r/ pinyin [ʐ] la am xat huu thanh quat luoi, KHONG phai am rung (trill);
     chu "rung" cu de nguoi hoc rung luoi. Can doi chieu giao trinh roi sua.
   - Doi chieu (3 nguon doc lap, deu noi dung 1 y): r la am xat huu thanh quat luoi —
     dau luoi cuon len gan vom mieng, hoi ma sat qua khe hep, DAY THANH RUNG (huu thanh),
     luoi KHONG rung:
     (1) "r 是一个舌尖后浊擦音，发音时舌面前部抬起靠近硬腭，气流通过舌面和硬腭之间的
         缝隙摩擦发出声音，并振动声带。" (汉语拼音字母表读法26)
     (2) "舌尖后音（翘舌音）：舌尖上翘抵住或接近硬腭前部…包括 zh、ch、sh、r" +
         "浊音：发音时，声带颤动…包括 m、n、l、r、y、w" — r la thanh mau huu thanh
         DUY NHAT trong nhom tac am/xat (汉语拼音学习完整版)
     (3) "r は sh と同じ口の構えのまま声帯を震わせます" — r giong sh nhung day thanh rung.
   - Sua 3 cho (chi chu mo ta r, khong doi logic): ZH_PRON_INITIALS r.desc (index.html:7879),
     mau chan doan ZH symVi (index.html:7729, PRON_DIAG_SETS.zh), quiz buoc initials
     (content-new.js:3965 — dap an dung + why).
   - Chu moi dung 1 kieu xuyen suot, khop cach web van dung cho am huu thanh EN
     ("rung day thanh" o /ð/, /ʒ/): "dau luoi cuon len, hoi ma sat nhe, day thanh rung".
   - zh/ch/sh KHONG sua: mo ta cu da dung (zh khong bat hoi, ch bat hoi manh, sh hoi
     thoat nhe — ca 3 deu vo thanh, khong nhan huu thanh). Cac mo ta am ZH khac da
     soat het ZH_PRON_INITIALS (21 thanh mau) + ZH_PRON_FINALS: chi r sai.
   - "rung" con lai trong code: mo ta am EN huu thanh ("co rung co hong" = day thanh
     rung — dung nghia) + phuong an SAI cua quiz ("r rung manh nhu tieng Viet" —
     dap an sai co y, giu nguyen de van phan biet duoc).
   - Duong nguoi dung that: khach -> track ZH -> ban do Pinyin -> bam am r (sub 0 hien
     desc moi); buoc initials -> Vao luyen tap -> tra loi 6 cau quiz (cau r dung chu
     moi); the "Am yeu cua toi" -> bam chip tu 人 -> man chi tiet tung am tiet ZH
     hien desc moi.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v145_zh_r_description.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeSR { start() { const self = this; setTimeout(() => { if (self.onresult) self.onresult({ results: [[{ transcript: "" }]] }); }, 10); } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71);
  w.__supabaseReady = Promise.resolve(null);
  w.__CONTENT = w.eval("typeof CONTENT !== 'undefined' ? CONTENT : null");
  return w;
}
async function landTrack(w, landId) {
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const lt = w.document.querySelector(landId); if (lt) lt.click(); } catch (e) {}
  await wait(50);
  try { var __tr = {"#landZh":"zh","#landEn":"en","#landTc":"tc","#landTp":"tp"}[landId] || "en"; w.eval("authState.authLoading=false; state.authSkipped=true; state.track='" + __tr + "'; state.trackChosen=true; state.onboardingDone=true; render();"); } catch (e) { console.log("LAND_ERR", e.message); }
  await wait(50);
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
const NEW_DESC = "Thanh mẫu r — đầu lưỡi cuộn lên, hơi ma sát nhẹ, dây thanh rung.";
const NEW_SYMVI = "thanh mẫu r — quặt lưỡi, dây thanh rung";
const NEW_OPT = "r mềm, gần như “z” nhẹ, dây thanh rung";
const NEW_WHY = "r tiếng Trung mềm và có ma sát, dây thanh rung — đầu lưỡi cuộn lên nhưng không rung lưỡi.";

(async function () {
  const idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");

  // ---------- A. Tinh: chu moi dung cho, chu cu gay hieu nham het ----------
  check("A1-ZH_PRON_INITIALS r.desc dung chu moi", idxSrc.indexOf('desc: "' + NEW_DESC + '"') >= 0);
  check("A2-'rung nhẹ' chi 3 lan trong index.html, deu la co hong rung o meo sua am ZH ʐ/b + cap ʐ>l, khong phai mo ta ZH r cu (SUA 12/12 v296: viet lai meo doi thuong, 'cổ họng rung nhẹ' x3 dung ngu canh; SUA 12/12 v295: bang meo sua am them 1 lan dung ngu canh; chu cu ZH r het)", (idxSrc.match(/rung nhẹ/g) || []).length === 3 && idxSrc.indexOf("cổ họng rung nhẹ") >= 0, "con " + (idxSrc.match(/rung nhẹ/g) || []).length);
  check("A3-mau chan doan ZH symVi dung chu moi", idxSrc.indexOf('symVi: "' + NEW_SYMVI + '"') >= 0);
  check("A4-quiz initials: dap an dung dung chu moi", cnSrc.indexOf('"' + NEW_OPT + '"') >= 0);
  check("A5-quiz initials: why dung chu moi, noi ro khong rung luoi", cnSrc.indexOf('why: "' + NEW_WHY + '"') >= 0);
  check("A6-chu cu trong quiz het ('nhẹ có rung' / 'không rung mạnh' = 0)", cnSrc.indexOf("nhẹ có rung") < 0 && cnSrc.indexOf("không rung mạnh") < 0);
  check("A7-zh/ch/sh KHONG doi (mo ta cu da dung: vo thanh)", idxSrc.indexOf('desc: "Thanh mẫu zh — đầu lưỡi cuộn lên, không bật hơi."') >= 0 && idxSrc.indexOf('desc: "Thanh mẫu ch — đầu lưỡi cuộn lên, bật hơi mạnh."') >= 0 && idxSrc.indexOf('desc: "Thanh mẫu sh — đầu lưỡi cuộn lên, hơi thoát nhẹ."') >= 0);
  check("A8-'rung lưỡi' chi 3 lan o content-new + 6 lan o index (SUA 19/12 v308: index 4 -> 6 do Đợt A them 2 cho phu dinh dung o meo moi; SUA 13/12 v298: sua nhan 3->4 theo code tu v296; chi doi /r/->/ɹ/ o the report) (ca 6 deu la phu dinh dung; SUA 12/12 v295 idx +2 o bang meo EN r/ɹ: EN /r/ ex + tip [v171 N68]; why ZH moi; SUA 29/11 v266: idx +1 phu dinh dung o the report \"âm /r/ — đầu lưỡi cong lên, không chạm vòm, không rung lưỡi\")", (cnSrc.match(/rung lưỡi/g) || []).length === 3 && cnSrc.indexOf("Không rung lưỡi và không đọc như chữ r giọng Hà Nội") >= 0 && cnSrc.indexOf("tuyệt đối không rung lưỡi, không đọc như 'r' Hà Nội") >= 0 && cnSrc.indexOf("không rung lưỡi.") >= 0 && (idxSrc.match(/rung lưỡi/g) || []).length === 6 /* SUA 12/12 v296: idx +1 phu dinh dung o meo TC r 'không rung lưỡi dài' */ && idxSrc.indexOf("âm /ɹ/ — đầu lưỡi cong lên, không chạm vòm, không rung lưỡi") >= 0 /* SUA 13/12 v298: khoi phuc ɹ (dao v297) — so lan "rung lưỡi" khong doi (cn 3, idx 4), chi doi ky hieu /r/ -> /ɹ/ */ && (idxSrc.match(/không rung lưỡi/g) || []).length === 4 /* SUA 12/12 v296: +1 phu dinh dung o meo TC r "không rung lưỡi dài"; SUA 12/12 v295: +2 phu dinh dung o bang meo EN r/ɹ */, "cn:" + (cnSrc.match(/rung lưỡi/g) || []).length + " idx:" + (idxSrc.match(/rung lưỡi/g) || []).length);
  check("A9-phuong an sai 'r rung mạnh như tiếng Việt' van giu (dap an sai co y)", cnSrc.indexOf('"r rung mạnh như tiếng Việt"') >= 0);
  check("A10-cache v145 trong sw.js, het v144; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf("ielts-cache-v359") >= 0 && swSrc.indexOf("ielts-cache-v304") < 0 && idxSrc.indexOf("ielts-cache-v304") < 0);

  // ---------- B. Du lieu runtime ----------
  const w = loadWindow();
  await landTrack(w, "#landZh");
  check("B1-track ZH (SUA v304 S1: #landZh da bo; dat state.track truc tiep)", w.eval("state.track") === "zh", String(w.eval("state.track")));
  check("B2-zhPronEntry('r').desc = chu moi", w.eval("zhPronEntry('r').desc") === NEW_DESC, String(w.eval("zhPronEntry('r').desc")));
  check("B3-zhPronEntry zh/ch/sh khong doi", (() => { const e = w.eval("({zh: zhPronEntry('zh').desc, ch: zhPronEntry('ch').desc, sh: zhPronEntry('sh').desc})"); return e.zh === "Thanh mẫu zh — đầu lưỡi cuộn lên, không bật hơi." && e.ch === "Thanh mẫu ch — đầu lưỡi cuộn lên, bật hơi mạnh." && e.sh === "Thanh mẫu sh — đầu lưỡi cuộn lên, hơi thoát nhẹ."; })());
  check("B4-PRON_DIAG_SETS.zh mau 人 symVi = chu moi", (() => { const s = w.eval("PRON_DIAG_SETS.zh.filter(function(x){return x.w==='人';})[0]"); return s && s.sym === "r" && s.symVi === NEW_SYMVI; })());
  check("B5-quiz buoc initials: 6 cau, cau r dap an 1/4 dung chu moi + why moi", (() => { const qz = w.eval("ZH_PH_STEPS[0].quiz"); const r = qz.filter(function (q) { return (q.q || "").indexOf("“r” trong pinyin") >= 0; })[0]; return qz.length === 6 && r && r.o.length === 4 && r.a === 1 && r.o[1] === NEW_OPT && r.why === NEW_WHY; })());
  check("B6-7 buoc pinyin van du 6 cau quiz moi buoc (SUA v172 F5: them buoc sandhi; SUA v180: tach sandhi thanh 3 bai)", w.eval("ZH_PH_STEPS.length===7 && ZH_PH_STEPS.every(function(s){return (s.quiz||[]).length===6;})"));
  check("B7-ban do Pinyin van 62 am (5 thanh + 21 thanh mau + 36 van mau)", w.eval("zhPronSounds().length===62"));

  // ---------- C. Duong nguoi dung that: ban do Pinyin -> bam am r ----------
  w.eval("openLesson({type:'zhPron'})"); await wait(80);
  check("C1-ban do Pinyin mo, co nut am r", !!w.document.querySelector('[data-pron-sound="r"]'));
  check("C2-ban do hien nut am r (r · 日 rì; desc chi hien trong bai am) (SUA v169 N28: cap toi thieu that 日 rì / 是 shì, doi vi du cu 人 rén)", appTxt(w).indexOf("r · 日 rì") >= 0, appTxt(w).slice(0, 200));
  w.eval("zhPronSounds().slice(0, zhPronSounds().findIndex(function(x){return x.sym==='r';})).forEach(function(x){ state.zhPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'r' de bam nut ban do mo dung bai am */
  click(w, '[data-pron-sound="r"]'); await wait(80);
  check("C3-bam am r mo dung bai am r (sub 0)", w.eval("curLesson && curLesson.type") === "zhPron" && w.eval("curLesson.sound") === "r", JSON.stringify(w.eval("curLesson")));
  const sub0 = appTxt(w);
  w.eval("curLesson.sub = 2; render();"); await wait(60);
  const sub2 = appTxt(w);
  check("C4-neo 日 rì sub0 + desc khau hinh sub2, khong 'rung nhẹ' (SUA 11/12 v294)", sub0.indexOf("日") >= 0 && sub0.indexOf("rì") >= 0 && sub2.indexOf("Khẩu hình") >= 0 && sub2.indexOf("rung nhẹ") < 0, sub2.slice(0, 300));

  // D (SUA 11/12 v294): quiz chu ZH_PH da bo
  w.eval("openLesson({type:'zhPh', idx:0})"); await wait(80);
  check("D1-buoc initials ly thuyet, khong quiz", appTxt(w).indexOf("Thanh mẫu cơ bản") >= 0 && !w.document.querySelector("[data-zhq]"));

  // ---------- E. Duong nguoi dung that: man chi tiet tung am tiet ZH ----------
  w.eval("state.wordPron = state.wordPron || {}; state.wordPron['zh:人'] = {ai:0, sym:'r', word:'人', date: todayStr()}; saveState();");
  w.eval("document.querySelector('#app').innerHTML = pronWeakHTML('zh'); pronWeakWire(document, 'zh');");
  await wait(60);
  check("E1-the 'Âm yếu của tôi' ZH co chip tu 人 (sym r)", !!w.document.querySelector('[data-elsa-word="人"][data-elsa-track="zh"]'));
  click(w, '[data-elsa-word="人"]'); await wait(80);
  check("E2-bam chip mo man sylDetail ZH tu 人 sym r", w.eval("curLesson && curLesson.type") === "sylDetail" && w.eval("curLesson.track") === "zh" && w.eval("curLesson.sym") === "r", JSON.stringify(w.eval("curLesson")));
  const det = appTxt(w);
  check("E3-man chi tiet hien desc moi cua r, khong con 'rung nhẹ'", det.indexOf(NEW_DESC) >= 0 && det.indexOf("rung nhẹ") < 0, det.slice(0, 400));
  check("E4-man chi tiet van co ghi chu quat luoi zh/ch/sh/r", det.indexOf("Ghi chú quặt lưỡi") >= 0, det.slice(0, 400));

  console.log("\nTONG V145 ZH R DESCRIPTION: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})();