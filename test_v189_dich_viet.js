/* v189: DICH VIET CAP DOAN VAN (passagev) CHO 80 DOAN TC_READ + 42 DOAN TP_READ.
   Probe đi bằng ĐƯỜNG NGƯỜI DÙNG (mở bài Đọc thật TC/TP qua tcOpenStep /
   tpOpenStep, bấm "Làm bài" thật để sang pha quiz, đọc bản dịch thật trên màn).
   Kiểm: (a) đủ 144/144 mục có passagev (TC 86/86, TP 58/58), không rỗng;
   (b) dấu chỗ trống [n] / (n)___ giữ nguyên đúng vị trí và số lượng;
   (c) mẫu dịch đúng nội dung gốc (đọc text thật: tên riêng, số liệu, tiền,
   giờ giấc, thuật ngữ phải khớp đoạn gốc); (d) không sửa passage/qs/title/part
   (đối chiếu với backup-v189-pre = live v188); (e) bản dịch hiện ở màn bài
   Đọc TC cả 2 pha (pha 1 + pha quiz) và TP cả 2 pha, đúng kiểu <p class="mut">
   ngay sau đoạn văn như TP đã có từ DOT 19 UI GATE; (f) cache v189;
   (g) chuỗi cấm "Wav2Vec2" = 0.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v189_dich_viet.js
   tại ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.from(w.document.querySelectorAll(sel)); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function appTxt(w) { const el = w.document.querySelector("#app"); return norm(el && el.textContent || ""); }
function appHTML(w) { const el = w.document.querySelector("#app"); return el ? el.innerHTML : ""; }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(seedLS, contentNewPath) {
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seedLS || { xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.__spoken = [];
  w.speechSynthesis = { speak: (u) => { w.__spoken.push({ text: u.text, lang: u.lang, rate: u.rate }); }, cancel: () => {}, getVoices: () => [] };
  class FakeMR {
    constructor(stream, opts) { this.stream = stream; this.mimeType = (opts && opts.mimeType) || "audio/webm"; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
    start() { this.state = "recording"; if (this.ondataavailable) this.ondataavailable({ data: "audio-chunk" }); }
    stop() { this.state = "inactive"; if (this.onstop) this.onstop(); }
  }
  FakeMR.isTypeSupported = function () { return true; };
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  w.fetch = function () { return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({}); } }); };
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
      fs.readFileSync(contentNewPath || path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT; window.__TC = TC_READ; window.__TP = TP_READ;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  try { w.eval("state.trackChosen = true;"); } catch (e) {}
  return w;
}
function ev(w, code) { return w.eval(code); }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); }

(async () => {
  console.log("\n== A: cache + chuỗi cấm ==");
  check("A1 sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("A2 không còn ielts-cache-v188 trong sw.js", swSrc.indexOf("ielts-cache-v188") < 0);
  const noW2v = ["index.html", "sw.js", "content-new.js"].every(f => fs.readFileSync(path.join(DIR, f), "utf8").indexOf("Wav2Vec2") < 0);
  check("A3 chuỗi cấm Wav2Vec2 = 0 trong cả 3 file", noW2v);

  console.log("\n== B: đủ số lượng passagev ==");
  const w = loadWindow();
  check("B0 eval không lỗi", !w.__evalErr, w.__evalErr);
  const TC = w.__TC, TP = w.__TP;
  check("B1 TC_READ.length = 241 (SUA 19/12 v308: 130 -> 194 do Đợt A them 64 bai Doc TC; SUA 28/11 v264: +6 bo P7 da van ban; SUA 23/12 v315 F5c: 194->241 do +47 bai P7 da van ban)", TC.length === 241, "got " + TC.length);
  check("B2 TP_READ.length = 84", TP.length === 84, "got " + TP.length);
  const tcP = TC.filter(x => x.passage), tpP = TP.filter(x => x.passage);
  const tcV = TC.filter(x => x.passagev), tpV = TP.filter(x => x.passagev);
  check("B3 TC có passage = 181 (SUA 19/12 v308: 90 -> 134 do Đợt A; SUA 28/11 v264: +6 bo P7 da van ban; SUA 23/12 v315 F5c: 134->181 do +47 bai P7 da van ban)", tcP.length === 181, "got " + tcP.length);
  check("B4 TC có passagev = 181 (SUA 19/12 v308: 90 -> 134 do Đợt A; SUA 28/11 v264: +6 bo P7 da van ban; SUA 23/12 v315 F5c: 134->181 do +47 bai P7 da van ban)", tcV.length === 181, "got " + tcV.length);
  check("B5 TP có passage = 72", tpP.length === 72, "got " + tpP.length);
  check("B6 TP có passagev = 72", tpV.length === 72, "got " + tpV.length);
  const badEmpty = TC.concat(TP).filter(x => x.passage && (!x.passagev || !String(x.passagev).trim()));
  check("B7 không mục nào có passage mà thiếu/rỗng passagev", badEmpty.length === 0, "thiếu: " + badEmpty.map((x, i) => i).join(","));
  const badOnEmpty = TC.concat(TP).filter(x => !x.passage && x.passagev);
  check("B8 không mục nào không có passage mà lại có passagev", badOnEmpty.length === 0);
  const badJunk = TC.concat(TP).filter(x => x.passagev && /undefined|\[object|TODO|cần đối chiếu giáo trình/.test(x.passagev));
  check("B9 passagev không chứa undefined/[object/TODO/ghi chú đối chiếu", badJunk.length === 0);

  console.log("\n== C: dấu chỗ trống giữ nguyên ==");
  function markers(s, re) { return (String(s).match(re) || []).slice().sort().join(","); }
  let tcMarkBad = [];
  TC.forEach((r, i) => { if (r.passage && markers(r.passage, /\[\d+\]/g) !== markers(r.passagev || "", /\[\d+\]/g)) tcMarkBad.push(i); });
  check("C1 TC: dấu [n] trong passagev khớp passage ở cả 86 đoạn (SUA 28/11 v264: 80 -> 86)", tcMarkBad.length === 0, "lệch idx: " + tcMarkBad.join(","));
  let tpMarkBad = [];
  TP.forEach((r, i) => { if (r.passage && markers(r.passage, /\(\d+\)___/g) !== markers(r.passagev || "", /\(\d+\)___/g)) tpMarkBad.push(i); });
  check("C2 TP: dấu (n)___ trong passagev khớp passage ở cả 58 đoạn", tpMarkBad.length === 0, "lệch idx: " + tpMarkBad.join(","));
  const tcCloze = TC.filter(x => x.passage && /\[\d+\]/.test(x.passage)).length;
  check("C3 TC có đúng 60 đoạn cloze, mỗi đoạn đủ 4 dấu [1]-[4] (SUA 19/12 v308: 40 -> 60 do Đợt A them 20 doan cloze)", tcCloze === 60 && TC.filter(x => x.passage && (x.passage.match(/\[\d+\]/g) || []).length === 4).length === 60, "cloze=" + tcCloze);

  console.log("\n== D: mẫu dịch đúng nội dung gốc (text thật) ==");
  function pv(arr, i) { return String(arr[i].passagev || ""); }
  check("D1 TC8: Hoa Nguyễn + hội thảo đào tạo + [1]", /Hoa Nguyễn/.test(pv(TC, 8)) && /hội thảo đào tạo/.test(pv(TC, 8)) && /\[1\]/.test(pv(TC, 8)));
  check("D2 TC10: Tòa nhà B + bảo trì", /Tòa nhà B/.test(pv(TC, 10)) && /bảo trì/.test(pv(TC, 10)));
  check("D3 TC11: lương 12–15 triệu đồng", /12–15 triệu đồng/.test(pv(TC, 11)));
  check("D4 TC21: Quận 1 + 12 triệu đồng", /Quận 1/.test(pv(TC, 21)) && /12 triệu đồng/.test(pv(TC, 21)));
  check("D5 TC29: Hà Nội – Hải Phòng + vé 120.000 đồng ghế thường", /HẢI PHÒNG/.test(pv(TC, 29)) && /120\.000 đồng cho ghế thường/.test(pv(TC, 29)));
  check("D6 TC32: hang Sửng Sốt + chèo thuyền kayak", /hang Sửng Sốt/.test(pv(TC, 32)) && /chèo thuyền kayak/.test(pv(TC, 32)));
  check("D7 TC57: xe 7 giờ 40 phút sáng", /7 giờ 40 phút sáng/.test(pv(TC, 57)));
  check("D8 TC73: doanh số 2,4 tỉ đồng", /2,4 tỉ đồng/.test(pv(TC, 73)));
  check("D9 TC75: khóa học 1.200.000 đồng", /1\.200\.000 đồng/.test(pv(TC, 75)));
  check("D10 TC77: lối thoát hiểm + Bình chữa cháy", /lối thoát hiểm/.test(pv(TC, 77)) && /Bình chữa cháy/.test(pv(TC, 77)));
  check("D11 TC94: Tọa đàm về xu hướng thị trường", /Tọa đàm về xu hướng thị trường/.test(pv(TC, 94)));
  check("D12 TC97: gói Cao cấp 3.000.000 đồng", /3\.000\.000 đồng/.test(pv(TC, 97)));
  check("D13 TC100: Tọa đàm với các nhà sáng lập thành công", /Tọa đàm với các nhà sáng lập thành công/.test(pv(TC, 100)));
  check("D14 TC113: ông Lee + hợp tác", /ông Lee/.test(pv(TC, 113)) && /hợp tác/.test(pv(TC, 113)));
  check("D15 TC118: ghế 1.800.000 đồng + bảo hành hai năm", /1\.800\.000 đồng/.test(pv(TC, 118)) && /bảo hành hai năm/.test(pv(TC, 118)));
  check("D16 TP11: Seoul là thủ đô + Gyeongbokgung", /thủ đô/.test(pv(TP, 11)) && /Gyeongbokgung/.test(pv(TP, 11)));
  check("D17 TP16: áo sơ mi 30.000 won", /30\.000 won/.test(pv(TP, 16)));
  check("D18 TP19: hiểu phim Hàn không cần phụ đề", /không cần phụ đề/.test(pv(TP, 19)));
  check("D19 TP30: Lan thử sức TOPIK cấp 3", /TOPIK cấp 3/.test(pv(TP, 30)));
  check("D20 TP33: chuẩn bị phỏng vấn", /phỏng vấn/.test(pv(TP, 33)));
  check("D21 TP50: chợ truyền thống + mặc cả", /mặc cả/.test(pv(TP, 50)));
  check("D22 TP51: Jimin nghiên cứu môi trường", /Jimin/.test(pv(TP, 51)) && /môi trường/.test(pv(TP, 51)));

  console.log("\n== E: không sửa gì khác (đối chiếu backup-v189-pre = live v188) ==");
  const wb = loadWindow(undefined, resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v189-pre", "content-new.js")));
  check("E0 backup eval không lỗi", !wb.__evalErr, wb.__evalErr);
  const bTC = wb.__TC, bTP = wb.__TP;
  check("E1 backup TC passagev = 0, TP passagev = 16 (đúng số liệu gốc)", bTC.filter(x => x.passagev).length === 0 && bTP.filter(x => x.passagev).length === 16, "TC=" + bTC.filter(x => x.passagev).length + " TP=" + bTP.filter(x => x.passagev).length);
  /* SUA v204 V204-6: xoay dap an luc nap trang doi thu tu lua chon + vi tri a —
     so qs theo NOI DUNG (cac truong khac giu nguyen + tap lua chon da sap xep +
     dap an dung), khong so thu tu lua chon. */
  function qKey204(q) {
    const o = Object.assign({}, q);
    const opts = (o.o || o.options || []);
    const ans = opts[o.a];
    delete o.o; delete o.options; delete o.a;
    o.__opts = opts.slice().sort(); o.__ans = ans;
    return JSON.stringify(o);
  }
  function sameQs204(a, b) {
    const qa = (a || []).map(qKey204), qb = (b || []).map(qKey204);
    return qa.length === qb.length && qa.every((x, i) => x === qb[i]);
  }
  /* SUA 28/11 v264: v264 sua 40 muc P6 luyen (chen cau ETS 4 lua chon thay cau
     "Cho trong [n] dien gi?" 3 lua chon + chen cau vao doan van o khe) — noi dung
     da kiem o probe v264 (31/0); loai 40 muc nay khoi phep so prefix, chi so
     120 muc cu con lai; 6 muc P7 moi o cuoi ngoai pham vi (backup chi 120 muc). */
  const P6V264 = new Set([8, 9, 18, 19, 20, 24, 25, 26, 27, 28, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 90, 91, 92, 93, 112, 113, 114, 115, 116, 117]);
  /* SUA 29/11 v266 W4: 80 muc TC_READ doi 3->4 lua chon theo format ETS (600 cau W4:
     cau hoi + dap an dung + why khong doi, chi them 1 lua chon — do that: 80/80 diff
     chi o qs, deu pure 3->4, part/title/passage giu nguyen) — loai khoi phep so prefix
     nhu P6V264; cung danh sach voi EXCL TCr o test_v204 P1. */const TC34V266 = new Set([0, 1, 2, 3, 4, 5, 6, 7, 10, 11, 12, 13, 14, 15, 16, 17, 21, 22, 23, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 118, 119]);
  /* SUA 29/11 v268: V18/V19 keo dai 33 doan TP_READ (78-142 -> 255-301 ky tu); doan cu con NGUYEN VEN trong doan moi (da kiem 33/33, cau hoi khong doi) — loai khoi phep so nhu P6V264/TC34V266. */
  const TP33V268 = new Set([10, 11, 20, 21, 22, 23, 29, 30, 31, 32, 33, 34, 35, 37, 38, 40, 41, 43, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63]);
  /* SUA 07/12 v286: 7 muc TP doi buoc 3 — SYS-7 chuan hoa 3->4 lua chon (fix_SYS7.md §1-§2 dong 60-65, fix_RECON_SYS.md dot 2: TP0 q0 them 한테, TP3 q0 them 저는 밥와 먹어요., TP5 q0 them 봅니다, TP25 q0 them 거나, TP45 q0 them 려고 + q1 them 까지; chi them nhieu, a/why khong doi); TP8 S1-04 them can cu "저는 서울에서 태어났어요." vao passage + why q1 moi (fix_G1_CN.md:137, V286_ERRORS.md:201); TP16 S3-03 백화점: dap an "Trung tâm thương mại" -> "Cửa hàng bách hóa" (fix_G5_E.md:17,32). Probe jsdom doi chieu tung muc: dung 7 muc nay, khong muc nao khac — KHONG phai why-strip nhu T1 §3.8 ghi. */
  const TP7V286 = new Set([0, 3, 5, 8, 16, 25, 45]);
  /* SUA 21/12 v311 run13-fix: TP_READ[12] mo rong doan van (them cau "만나서 반갑습니다." sau "안녕하세요.") de du 20/20 tu bo moi L-08 "Chao hoi va gioi thieu" xuat hien trong van ban Nghe+Doc Cap 1 (tp_report.md §1.3, probe TP 151/0); part/title/qs khong doi — chi passage dai them 1 cau. */
  const TP1V311 = new Set([12]);
  let fieldBad = 0;
  TC.slice(0, bTC.length).forEach((r, i) => { if (P6V264.has(i) || TC34V266.has(i)) return; if (r.part !== bTC[i].part || r.title !== bTC[i].title || r.passage !== bTC[i].passage || !sameQs204(r.qs, bTC[i].qs)) fieldBad++; });
  TP.slice(0, bTP.length).forEach((r, i) => { if (TP33V268.has(i) || TP7V286.has(i) || TP1V311.has(i)) return; if (r.part !== bTP[i].part || r.title !== bTP[i].title || r.passage !== bTP[i].passage || !sameQs204(r.qs, bTP[i].qs)) fieldBad++; });
  check("E2 part/title/passage/qs của 150 mục cũ (80 TC + 70 TP; SUA 29/11 v268: loại 33 mục TP kéo dài đoạn V18/V19, đoạn cũ còn nguyên trong đoạn mới) giống backup theo nội dung (SUA v204 V204-6: xoay dap an khong tinh thu tu; SUA 28/11 v264: loai 40 muc P6 luyen chen cau ETS + 6 muc P7 moi o cuoi; SUA 29/11 v266: loai 80 muc TC doi 3->4 lua chon W4 theo ETS; SUA 07/12 v286: loai 7 muc TP buoc 3 — SYS-7 3->4 lua chon TP0/3/5/25/45, TP8 them can cu Seoul, TP16 백화점 -> Cửa hàng bách hóa)", fieldBad === 0, "lệch " + fieldBad + " mục");
  let newOnly = 0;
  TC.forEach((r, i) => { if (r.passagev && !(bTC[i] || {}).passagev) newOnly++; });
  TP.forEach((r, i) => { if (r.passagev && !(bTP[i] || {}).passagev) newOnly++; });
  check("E3 đúng 237 passagev mới (TC 181 + TP 56), không mục cũ nào đổi passagev (SUA 19/12 v308: TC 90 -> 134 do Đợt A, tong 146 -> 190; SUA 28/11 v264: TC 80 -> 86, +6 bo P7 da van ban; SUA 23/12 v315 F5c: 190->237 (TC 134->181, TP 56 khong doi)", newOnly === 237, "mới=" + newOnly);

  console.log("\n== F: hiển thị bản dịch ở màn bài Đọc (đường người dùng) ==");
  {
    const w2 = loadWindow();
    ev(w2, "state.track='tc'; tcOpenStep('r8','practice')");
    await wait(60);
    check("F1 TC r8 pha 1: hiện đoạn gốc + bản dịch (Hoa Nguyễn)", appTxt(w2).indexOf("training workshop") >= 0 && appTxt(w2).indexOf("Hoa Nguyễn") >= 0);
    check("F2 TC r8 pha 1: bản dịch nằm trong <p class=\"mut\"> ngay sau bài đọc", /<p class="mut">Kính gửi cả đội/.test(appHTML(w2)), appHTML(w2).slice(0, 200));
    click(w2, "#tcReadStart"); await wait(60);
    check("F3 TC r8 pha quiz: vẫn xem được bản dịch (Hoa Nguyễn)", appTxt(w2).indexOf("Hoa Nguyễn") >= 0 && appTxt(w2).indexOf("training workshop") >= 0);
    check("F4 TC r8 pha quiz: bản dịch trong #tcReadPassageBody", (q(w2, "#tcReadPassageBody") || { textContent: "" }).textContent.indexOf("Hoa Nguyễn") >= 0);
  }
  {
    const w3 = loadWindow();
    ev(w3, "state.track='tc'; tcOpenStep('r43','practice')");
    await wait(60);
    check("F5 TC r43 (chunk C1, kiểu khóa JSON): pha 1 hiện bản dịch tiệc cuối năm", appTxt(w3).indexOf("tiệc cuối năm") >= 0);
  }
  {
    const w4 = loadWindow();
    ev(w4, "state.track='tp'; tpOpenStep('r11','practice')");
    await wait(60);
    check("F6 TP r11 pha 1: hiện đoạn gốc + bản dịch (thủ đô)", appTxt(w4).indexOf("서울은 한국의 수도입니다") >= 0 && appTxt(w4).indexOf("thủ đô") >= 0);
    check("F7 TP r11 pha 1: bản dịch trong <p class=\"mut\">", /<p class="mut">Seoul là thủ đô/.test(appHTML(w4)));
    click(w4, "#tpReadStart"); await wait(60);
    check("F8 TP r11 pha quiz: vẫn xem được bản dịch (thủ đô)", appTxt(w4).indexOf("thủ đô") >= 0);
    check("F9 TP r11 pha quiz: bản dịch trong #tpReadPassageBody", (q(w4, "#tpReadPassageBody") || { textContent: "" }).textContent.indexOf("thủ đô") >= 0);
  }
  {
    const w5 = loadWindow();
    ev(w5, "state.track='tp'; tpOpenStep('r30','practice')");
    await wait(60);
    check("F10 TP r30 pha 1: hiện bản dịch Lan + TOPIK cấp 3", appTxt(w5).indexOf("TOPIK cấp 3") >= 0);
  }

  console.log("\n==== v189 dich Viet: PASS " + (total - fails) + " / FAIL " + fails + " ====");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error("HARNESS ERROR:", e && e.stack || e); process.exit(2); });
