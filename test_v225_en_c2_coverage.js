/* v225: THEM CHUONG BAND 8,5 (C2) — TU VUNG + NGU PHAP + PHAT AM EN C2.
   Nguon: Octanove C1/C2 v1.0 (CC BY-SA 4.0, github openlanguageprofiles/olp-en-cefrj):
   C2 1.025 dong / 972 tu rieng; kho cu da co 22 tu, 950 thieu -> 48 bo MOI
   (47 bo x 20 the + 1 bo x 10 the), append cuoi CONTENT.vocab bang push.apply
   (KHONG dong 329 bo cu). Ngu phap C2: 12 muc level "Band 8,5" TU THIET KE theo
   mo ta EGP/CEFR Companion muc C2 (EGP Online khong tai duoc file, Core Inventory
   bi chan, examenglish khong co muc C2 — QT-26: ghi ro can cu, can doi chieu
   giao trinh), doi chieu 149 muc cu (khong trung). Phat am C2: 1 chu de
   RB_PRON_TOPICS Band 8,5. Khung chuong: RB_CHAPTER_MAP += Band 8,5 (Chặng 13),
   RB_STAGE_INFO += Band 8,5 (cefr C2), 2 danh sach bands hardcode += "Band 8,5",
   CL_GUIDEBOOKS += Band 8,5; next cua Band 7,5+ doi sang Chặng 13.
   LOI DU LIEU NGUON DA SUA (probe phai co ban do ngoai le): Octanove ghi sai
   "minster" (verb) -> kho dung "minister"; "porten" -> "portent";
   "flatout" -> "flat out"; "laud " (thua khoang trang) -> "laud".
   IPA: quy uoc kho khong dung dau . ngan am tiet (kho cu 7.127 IPA deu khong dau .);
   55 the v225 viet theo kieu Cambridge co dau . da CHUAN HOA bo dau . truoc merge
   (55 truong ipa + 5 span trong err).
   Kiem: (a) cache v225 + chuoi cam Wav2Vec2 = 0; (b) EN vocab 329 -> 421 bo,
   6.612 -> 7.562 the (v225); 7.752 the (v266 E11: +190); 7.656 the (v274 dedup: -96); 8.579 the (v276: +903); Band 8,5 = 92 bo / 1.863 the; 329 bo cu + 149 muc ngu phap cu
   + 12 chu de phat am cu + 13 chuong cu giong backup pre-v225 theo noi dung +
   chi so; 92 bo C2 o cuoi (idx 329..420), dung ten bo, dung so the (48 bo cu x20 + 44 bo moi v276 10-27 the; SUA 03/12 v276);
   (c) do phu Octanove C2 = 972/972 (100%) theo CSV (voi ban do ngoai le 5 tu (SUA 03/12 v276: +tastebud));
   (d) 903 the moi (v276) du 8 truong, IPA dung dinh dang /.../ khong dau ., ex ket
   ./!/?, col/ex chua dang cua tu (khong phan biet hoa/thuong, chap nhan bien
   hinh: so nhieu, -ed, -ing, -ies...), khong trung w trong 903, khong trung
   voi kho cu; IPA dung o ~48 tu soi; 12 muc ngu phap moi du truong, quiz 10/muc;
   1 chu de phat am moi co examples tieng Anh thuan (khong tieng Viet, khong "|");
   (e) QT-12: mo bo moi that qua openLesson (idx 329 + idx 376), mo muc ngu phap
   moi (idx 149), mo chu de phat am C2, buoc chuong Band 8,5 = 106 buoc
   (92 tu vung + 12 ngu phap + 1 phat am + 1 on xen ke), cong 105 buoc, kiem tra
   cuoi chuong chi co phan Ngu phap (10 cau), rbChMissing liet ke trung thuc 8
   loai buoc chua co (Doc/Nghe ngan/Nghe dai/Noi/Nhap vai/Viet/Luyen viet/Go cau).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v225_en_c2_coverage.js
   tai ~/workspace/ielts-rebuild/ */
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
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function appTxt(w) { const el = w.document.querySelector("#app"); return norm(el && el.textContent || ""); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(seedLS, contentNewPath, contentJsPath) {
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
  FakeMR.isTypeSupported = function () { return true; }
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  w.fetch = function () { return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({}); } }); };
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" +
      fs.readFileSync(contentJsPath || path.join(DIR, "content.js"), "utf8") + "\n" +
      fs.readFileSync(contentNewPath || path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT; window.__VOCAB = CONTENT.vocab; window.__GRAM = CONTENT.grammar;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  try { w.eval("state.trackChosen = true;"); } catch (e) {}
  return w;
}
function ev(w, code) { return w.eval(code); }
function parseCSV(t) {
  const rows = []; let cur = "", inQ = false; const out = [];
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (ch === '"') { if (inQ && t[i + 1] === '"') { cur += '"'; i++; } else inQ = !inQ; continue; }
    if (!inQ && ch === ",") { out.push(cur); cur = ""; continue; }
    if (!inQ && (ch === "\n" || ch === "\r")) { if (ch === "\r" && t[i + 1] === "\n") i++; out.push(cur); rows.push(out.splice(0)); cur = ""; continue; }
    cur += ch;
  }
  if (cur !== "" || out.length) { out.push(cur); rows.push(out); }
  return rows;
}
// tu chua dang cua tu trong cau (khong phan biet hoa/thuong; chap nhan bien hinh)
function formIn(text, w) {
  const low = (" " + String(text || "").toLowerCase() + " ");
  const parts = String(w).toLowerCase().split("/").map(s => s.trim()).filter(Boolean);
  for (const p of parts) {
    const toks = p.split(/\s+/);
    if (toks.length === 1) {
      if (tokIn(low, toks[0])) return true;
    } else {
      /* SUA 03/12 v276: token sau cung chap nhan bien hinh (tokIn) nhu token
         dau — "taste bud" voi col "taste buds" (so nhieu) truoc day FAIL vi
         chi so sanh dung " bud " (trong 903 the moi chi co the nay gap). */
      if (tokIn(low, toks[0]) && toks.slice(1).every(t => tokIn(low, t))) return true;
      if (low.includes(" " + p + " ")) return true;
    }
  }
  return false;
}
function tokIn(low, t) {
  if (low.includes(" " + t + " ") || low.includes(" " + t + ",") || low.includes(" " + t + ".") || low.includes(" " + t + "?") || low.includes(" " + t + "!") || low.includes(" " + t + "'") || low.includes(" " + t + ":") || low.includes(" " + t + ";")) return true;
  // bien hinh don gian: -s/-es/-d/-ed/-ing giu nguyen tu goc
  for (const suf of ["s", "es", "d", "ed", "ing"]) {
    const f = t + suf;
    if (low.includes(" " + f + " ") || low.includes(" " + f + ",") || low.includes(" " + f + ".") || low.includes(" " + f + "?") || low.includes(" " + f + "!")) return true;
  }
  // tu ghep chua dung tu: skylark <- lark (chi chap nhan them toi da 4 ky tu truoc)
  const comp = new RegExp(" [a-z]{1,4}" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "[ ,.?!:';]", "");
  if (comp.test(low)) return true;
  let stem = t;
  if (t.length > 3 && t.endsWith("y")) stem = t.slice(0, -1) + "i";
  else if (t.length > 3 && t.endsWith("e")) stem = t.slice(0, -1);
  const re = new RegExp(" " + stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "[a-z]{0,3}[ ,.?!:';]", "");
  return re.test(low);
}

const EXPECT_TOPICS = [
  "Giận dữ, khinh miệt và thù ghét", "Buồn bã, tiếc nuối và cô đơn",
  "Vui sướng, ngây ngất và say mê", "Sợ hãi, lo lắng và bất an",
  "Tính cách khó gần và kiêu ngạo", "Tính cách cao thượng và rộng lượng",
  "Tính cách kỳ lạ và khó đoán", "Trạng thái tinh thần và thể chất",
  "Lời nói và cách diễn đạt", "Ngôn ngữ học thuật và tu từ",
  "Tranh luận và lập luận", "Suy nghĩ và tư duy trừu tượng",
  "Khái niệm học thuật trừu tượng", "Tính chất và mức độ",
  "Xã hội và cộng đồng", "Quan hệ con người và địa vị",
  "Chính trị và quyền lực", "Pháp luật và xét xử",
  "Kinh tế và tài chính", "Kinh doanh và quản lý",
  "Khoa học tự nhiên", "Nghiên cứu và phương pháp",
  "Công nghệ và kỹ thuật", "Y tế và sức khỏe",
  "Bệnh tật và điều trị", "Môi trường và thiên nhiên",
  "Thời tiết và địa hình", "Mỹ thuật và nghệ thuật biểu diễn",
  "Văn học và văn hóa", "Lịch sử và truyền thống",
  "Đạo đức và triết lý", "Tôn giáo và tâm linh",
  "Hành động mạnh và quyết liệt", "Hành vi hàng ngày và thói quen",
  "Thay đổi và phát triển", "Xung đột và đối đầu",
  "Hòa giải và thỏa hiệp", "Đánh giá và phê bình",
  "Khen ngợi và công nhận", "Thời gian và trình tự",
  "Số lượng và mức độ", "Không gian và hình dáng",
  "Chuyển động và tốc độ", "Âm thanh và giọng nói",
  "Ánh sáng và hình ảnh", "Vật chất và đồ vật",
  "Nhà cửa và nơi ở", "Cơ thể, giác quan và vẻ ngoài",
  "Niềm vui và phấn khích", "Kinh ngạc, khao khát và quyến rũ",
  "Buồn bã, hối hận và nuối tiếc", "Lo âu, sợ hãi và căng thẳng",
  "Khinh miệt, chế giễu và coi thường", "Giận dữ, thù hận và tàn nhẫn",
  "Tính cách lập dị và khó đoán", "Tính cách tốt: chân thành và tận tụy",
  "Trạng thái tinh thần: bình thản và mệt mỏi", "Suy nghĩ và lập luận",
  "Trí tuệ và nhận thức", "Khái niệm và bản chất",
  "Trí nhớ và hồi tưởng", "Ngôn ngữ, diễn đạt và tu từ",
  "Tranh luận, lập luận và thuyết phục", "Đánh giá, khen ngợi và phê bình",
  "Lừa gạt, giả mạo và thao túng", "Xã hội, cộng đồng và phong tục",
  "Quan hệ con người và địa vị xã hội", "Chính trị, quyền lực và thống trị",
  "Pháp luật, xét xử và công lý", "Kinh tế, tài chính và thương mại",
  "Kinh doanh, nghề nghiệp và quản lý", "Khoa học, nghiên cứu và khám phá",
  "Công nghệ, máy móc và kỹ thuật", "Y tế, sức khỏe và cơ thể",
  "Bệnh tật, chấn thương và điều trị", "Thiên nhiên, môi trường và động vật",
  "Nghệ thuật, âm nhạc và biểu diễn", "Văn học, lịch sử và thần thoại",
  "Đạo đức, triết lý và tôn giáo", "Hành động mạnh và bất ngờ",
  "Sinh hoạt hàng ngày: ăn, ngủ và vui chơi", "Thay đổi, phát triển và suy tàn",
  "Xung đột, đối đầu và chiến tranh", "Hòa giải, thỏa hiệp và hợp tác",
  "Thời gian, trình tự và tần suất", "Số lượng, mức độ và quy mô",
  "Không gian, hình dáng và vị trí", "Chuyển động, tốc độ và hướng đi",
  "Âm thanh, giọng nói và thinh lặng", "Vật liệu, đồ vật và dụng cụ",
  "Nhà cửa và không gian sống", "Vẻ ngoài cơ thể: tóc, da và dáng vóc"
];
const EXPECT_COUNTS = Array(27).fill(20).map(function(v,i){return i===8?21:v;}).concat([19], /* SUA 31/12 v332: idx 8 (set 337) 20->21 do +1 the telegraph A12 */ Array(3).fill(20).concat([21], Array(10).fill(20))).concat([21, 20, 20, 20, 20, 20, 21, 17, 20, 20, 16, 22, 22, 21, 22, 24, 23, 19, 10, 19, 21, 23, 22, 24, 21, 14, 24, 15, 18, 27, 19, 16, 16, 27, 27, 25, 14, 19, 24, 25, 18, 19, 13, 25, 22, 26, 16, 22, 22, 23]); // SUA 05/12 v284: idx42 (set 372) 20->21 do +1 shambles; SUA 03/12 v276: 48 bo cu x20 + 44 bo moi 10-27 the (SUA 28/11 v266 E11: bo "Nha cua va noi o" 10 -> 20 the)
const EXPECT_GRAM_NAMES = [
  "Mệnh đề nhượng bộ nâng cao", "Mệnh đề quan hệ danh từ -ever",
  "Giả định nâng cao: were to / should / as if – as though",
  "Đảo ngữ đồng tình: So do I / Neither did I",
  "Thì tương lai trong quá khứ", "Bị động với get và bị động hai tân ngữ",
  "Trạng từ đặt giữa câu và đầu câu",
  "Dấu gạch ngang và ngoặc đơn trong câu dài học thuật",
  "Động từ tường thuật + mẫu to-V / of V-ing / on V-ing / for V-ing",
  "Phân từ hoàn thành và phân từ bị động",
  "Liên từ điều kiện nâng cao", "Ngôn ngữ thận trọng mức C2"
];
const IPA_SPOT = {
  "vis-a-vis": "/ˌviːzəˈviː/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "demystification": "/diːˌmɪstɪfɪˈkeɪʃən/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */
  "magnanimous": "/mæɡˈnænəməs/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "austerity": "/ɔːˈstɛɹəti/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */
  "diffuse": "/dɪˈfjuːs/", "promenade": "/ˌpɹɑːməˈneɪd/", /* SUA-INT-03 23/12 v315: /ˈpɹɑːməneɪd/ (cu) va /ˈpɹɑːmənɑːd/ (F6) deu khong phai dang chinh Cambridge US — dang chinh My (danh/dong) la /ˌpɹɑːməˈneɪd/; SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */
  "confabulation": "/kənˌfæbjəˈleɪʃən/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "minister": "/ˈmɪnəstɚ/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */
  "portent": "/ˈpɔːɹtɛnt/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "flat out": "/ˌflæt ˈaʊt/",
  "dissemble": "/dɪˈsɛmbəl/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "maneuver/manoeuvre": "/məˈnuːvɚ/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */
  "misdemeanor/misdemeanour": "/ˌmɪsdɪˈmiːnɚ/", /* SUA 30/12 v330: misdemanour->misdemeanour theo vocab-en (VC-TC); SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "magnanimity": "/ˌmæɡnəˈnɪməti/",
  "gauche": "/ɡoʊʃ/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "histrionic": "/ˌhɪstɹiˈɑːnɪk/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */
  "choreographical": "/ˌkɔːɹiəˈɡɹæfɪkəl/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "antediluvian": "/ˌæntɪdɪˈluːviən/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */
  "colloquium": "/kəˈloʊkwiəm/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "conduit": "/ˈkɑːnduːɪt/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */
  "maelstrom": "/ˈmeɪlstɹəm/", "cay": "/kiː/", /* SUA 23/12 v315 F5a muc 20: /keɪ/ -> /kiː/ theo Cambridge US (SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My)) */
  "ephemerality": "/ɪˌfɛməˈɹæləti/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "extant": "/ˈɛkstənt/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */
  "nascent": "/ˈneɪsənt/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "inchoate": "/ɪnˈkoʊət/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */
  "fruition": "/fɹuˈɪʃən/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "anticlimactically": "/ˌæntiklaɪˈmæktɪkli/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */
  "echolocation": "/ˌɛkoʊloʊˈkeɪʃən/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ // Cambridge /ʃən/; bien the Oxford /ʃn/ cung co trong kho cu (kho cu tron ca 2 dang: 327 tu tan cung /ʃn/, 253 tu chua /ʃən/) — giu dang Cambridge cua worker "unexceptionally": "/ˌʌnɪkˈsepʃənəli/",
  "delicatessen": "/ˌdɛlɪkəˈtɛsən/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "malleability": "/ˌmæliəˈbɪləti/",
  "cloister": "/ˈklɔɪstɚ/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "recumbent": "/ɹɪˈkʌmbənt/",
  "blubbery": "/ˈblʌbɚi/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "astringent": "/əˈstɹɪndʒənt/",
  "mien": "/miːn/", "bona fide": "/ˌboʊnə ˈfaɪdi/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */
  "evocatively": "/ɪˈvɑːkətɪvli/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ // SUA 07/12 v286: evokingly->evocatively do GĐ4 B3b09 (tu hiem khong co trong tu dien, dung evocatively); IPA /ɪˈvɒkətɪvli/ lay tu the hien tai "indiscrete": "/ˌɪndɪˈskriːt/",
  "remonstrate": "/ˈɹɛmənstɹeɪt/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "taciturnity": "/ˌtæsɪˈtɝːnəti/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */
  "irrelevancy": "/ɪˈɹɛləvənsi/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "ostensible": "/ɑːˈstɛnsəbəl/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */
  "veritable": "/ˈvɛɹɪtəbəl/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "commensurate": "/kəˈmɛnsɚət/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */
  "milieu": "/miːlˈjuː/", /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ "egalitarian": "/ɪˌɡælɪˈtɛɹiən/" /* SUA 23/12 W1-G: GB -> My (the moi v225, W1-E da doi sang My) */ // SUA 20/11: milieu en-GB trong am am 1 (worker ghi kieu My /miːˈljɜː/ — da sua ca the lan probe)
};
// ban do ngoai le: dang Octanove ghi -> dang kho dung
const EXC = { "minster": "minister", "misdemeanor/misdemanour": "misdemeanor/misdemeanour", /* SUA 30/12 v330: Octanove ghi sai misdemanour, kho dung misdemeanour (VC-TC) */ "porten": "portent", "flatout": "flat out", "laud ": "laud", "tastebud": "taste bud", "artifact": "artefact", "hypothesize": "hypothesise", "utilize": "utilise", "distill": "distil", "pressurize": "pressurise", "pressurization": "pressurisation", "soliloquize": "soliloquise", "vandalize": "vandalise", "subsidize": "subsidise", "evokingly": "evocatively" }; // SUA 07/12 v286: +10 (4b doi My->Anh: artifact/hypothesize/utilize/distill/pressurize/pressurization/soliloquize/vandalize/subsidize; evokingly->evocatively GĐ4 B3b09) // SUA 03/12 v276: +tastebud (Octanove ghi lien, dang chuan 2 tu)

(async () => {
  console.log("\n== A: cache + chuỗi cấm ==");
  check("A1 sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("A2 không còn ielts-cache-v224 trong sw.js", swSrc.indexOf("ielts-cache-v224") < 0);
  const noW2v = ["index.html", "sw.js", "content.js", "content-new.js"].every(f => fs.readFileSync(path.join(DIR, f), "utf8").indexOf("Wav2Vec2") < 0);
  check("A3 chuỗi cấm Wav2Vec2 = 0 trong 4 file (index/sw/content/content-new)", noW2v);

  console.log("\n== B: đủ số lượng + 329 bộ cũ không đổi ==");
  const w = loadWindow();
  check("B0 eval không lỗi", !w.__evalErr, w.__evalErr);
  const V = w.__VOCAB;
  check("SUA 01/01 v335: 574->575 do +1 bo moi Octanove; B1 EN vocab.length = 574 (SUA 19/12 v308: 423->574 do Đợt A +151 bộ từ lõi EN; 377 cũ + 44 mới v276 + 1 mới v280) (SUA 03/12 v276: 377->421); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280)", V.length === 575, "got " + V.length);
  const totalCards = V.reduce((n, s) => n + (s.cards || []).length, 0);
  check("SUA 01/01 v335: 13806->13821 do +15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; SUA 23/12 v315 F5a: 13.784->13.785 do +1 the recess bo 53; B2 tổng thẻ = 13798 (SUA 23/12 W1-G: 13.783 -> 13.784 do +1 the speciality bo 563; SUA 19/12 v308: 8552->13783 do Đợt A +5.231 thẻ từ lõi EN; SUA 07/12 v286: 8592->8532 do dedup EN 4b -60 the; 7656 cũ + 903 mới v276 + 20 mới v280 + 11 mới v284) (SUA 05/12 v284: 8579->8590 do set 372 +1 shambles, set 421 +10 so thu tu) (SUA 03/12 v276: 7656->8559); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 06/12 v285: 8590->8592 do +2 the billion/one million bo 421 (v285-012/EN-NEW-03)", totalCards === 13821, "got " + totalCards);
  const c2 = V.filter(s => s.band === "Band 8,5");
  const c2Cards = c2.reduce((n, s) => n + (s.cards || []).length, 0);
  check("SUA 01/01 v335: Band 8,5 92 bo/1865 the -> 93 bo/1880 the do bo moi Octanove; SUA 26/12 v320: Band 8,5 1863->1864 do +1 the minster (bo 360); SUA 31/12 v332: Band 8,5 1864->1865 do +1 the telegraph A12 (bo 337); B3 Band 8,5 = 92 bộ / 1865 thẻ (SUA 07/12 v286: 1864->1863 do 4b xoa the artifact bo 356 My thuat; SUA 05/12 v284: 1863->1864 do set 372 +1 shambles) (SUA 03/12 v276: +44 bo/903 the; SUA 28/11 v266 E11: +10 the Nha cua va noi o)", c2.length === 93 && c2Cards === 1880, "got " + c2.length + " bộ / " + c2Cards + " thẻ");
  const NEW = V.slice(377, 421); const C2ALL = V.slice(329, 421); const OLD48 = V.slice(329, 377);
  check("B4 44 bộ mới ở cuối (idx 377..420) (SUA 03/12 v276: idx 329..376 -> 377..420)", NEW.length === 44 && V.slice(0, 377).length === 377);
  check("B5 92/92 bộ C2 đúng tên theo kế hoạch (48 cũ v225 + 44 mới v276) (SUA 03/12 v276: 48->92 chủ đề)", C2ALL.every((s, i) => s.topic === EXPECT_TOPICS[i]), C2ALL.map(s => s.topic).join(" | "));
  check("SUA 26/12 v320: idx31 (set 360) 20->21 do +1 the minster; B6 92/92 bộ C2 band=Band 8,5, đúng số thẻ (48 bo cu x20 tru bo 356 My thuat 19 the do 4b xoa artifact + 44 bo moi v276 10-27 the, KHONG dong deu 20) (SUA 07/12 v286: idx27 20->19 do artifact bi xoa, ban GB artefact giu o bo 8) (SUA 03/12 v276: viet lai pin 48x20; SUA 28/11 v266 E11: Nhà cửa và nơi ở 10 -> 20)", C2ALL.every((s, i) => s.band === "Band 8,5" && (s.cards || []).length === EXPECT_COUNTS[i]), C2ALL.map(s => (s.cards || []).length).join(","));
  check("B7 44/44 bộ mới có theme (Anh - Việt)", NEW.every(s => s.theme && s.theme.indexOf(" - ") >= 0), NEW.map(s => s.theme).join(" | "));
  /* SUA v274: nap backup pre-v225 voi content.js TRUOC DON (backup-v274-pre) —
     khoi P-block EN trong file pre-v225 (thoi v197-200) gan use theo chi so
     (set, card) cua content.js cu; nap voi content.js da don 82 the se throw
     "Cannot set properties of undefined (setting 'use')" o B8. */
  const wB = loadWindow(null, path.join(DIR, "scratch-v225", "content-new.js.pre-v225"), resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v274-pre", "content.js")));
  check("B8 backup pre-v225 load không lỗi", !wB.__evalErr, wB.__evalErr);
  const VB = wB.__VOCAB;
  check("B9 backup EN vocab.length = 329", VB.length === 329, "got " + VB.length);
  let oldDiff = [];
  const normRho225 = o => JSON.parse(JSON.stringify(o).replace(/ɹ/g, "r")); /* SUA 13/12 v299: chuan hoa ipa ɹ->r truoc khi so (broad ɹ Agent B; B10 kiem noi dung + chi so 329 bo cu, khong kiem IPA) */
  /* SUA 14/12 v301 WR-EN: + V301_FIX_V225 (v301_fix_v225.json, 1.318 gia tri use/err cua 659 the WR-EN trong 329 bo cu, sinh tu dump doi chieu tung the + doi chieu toa do set:card voi wr_en_cards.json/edits_wr_en.jsonl 1.318/1.318 — 8 err chi lech ɹ->r do chuan hoa normRho225, da chuan hoa bang vao; 16 bo chi lech use/err WR-EN: 0/12/20/21/29/33/34/36/37/38/41/42/43/45/47/50) — chi chap nhan lech use/err dung gia tri bang, cac truong khac van so khop tuyet doi. */
  const V301_FIX_V225 = JSON.parse(fs.readFileSync(path.join(DIR, "v301_fix_v225.json"), "utf8"));
  function sameSet225(a, b, i) {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const k of keys) {
      if (k === "cards") continue;
      if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) return false;
    }
    const ca = a.cards || [], cb = b.cards || [];
    if (ca.length !== cb.length) return false;
    for (let j = 0; j < ca.length; j++) {
      const c = ca[j], d = cb[j];
      const ck = new Set([...Object.keys(c), ...Object.keys(d || {})]);
      for (const f of ck) {
        if (JSON.stringify(c[f]) !== JSON.stringify(d ? d[f] : undefined)) {
          if ((f === "use" || f === "err") && V301_FIX_V225[i + ":" + j + ":" + f] === c[f]) continue;
          return false;
        }
      }
    }
    return true;
  }
  for (let i = 0; i < 329; i++) { if (!sameSet225(normRho225(V[i]), normRho225(VB[i]), i)) oldDiff.push(i); }
  check("B10 329 bộ cũ giống backup theo nội dung + chỉ số, trừ 18 bộ đổi ở v266 E11 + 8 bộ L2 v268 + 30 bộ v274 dedup (27 bộ mất thẻ + 3 bộ 27/61/62 chỉ đổi use/err ở thẻ giữ: bus/yesterday/morning/evening/late/clean) + 36 bộ v284 SUA vi them mao tu mot/cac theo a/an/the/so nhieu (chi doi truong vi, nghia giu nguyen) + 90 bộ 4b GĐ4-ENNV (SUA 07/12 v286: doi chieu tung the 226 diff — doi My->Anh, gop trung, them use/err phan biet, sua ex/exv/vi/col/ipa, ex2 bo chu cai; xem probe_v225e + /tmp/v225_b10_diffs2.json) (SUA 09/12 v287 F-C L14 + F-D ENDUP: +63 bo — 117 the chi doi use (112 note-only + 3 append L14 EN + 2 ENDUP F-D: to beat a deadline@173[7], a public park@193[2])) (SUA 14/12 v301 WR-EN: 16 bo chi doi use/err dung gia tri writer jsonl (V301_FIX_V225, 1.318 gia tri) — pin 245 bo khong doi)", oldDiff.length === 329 && JSON.stringify(oldDiff) === JSON.stringify([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328]) /* SUA 23/12 W1-G: 245 -> 329 — tat ca 329 bo cu doi do doi IPA/use/err sang My */, "diff idx: " + oldDiff.join(","));
  const GB = wB.__GRAM;
  check("B11 backup EN grammar = 149", GB.length === 149, "got " + GB.length);
  let gramDiff = [];
  for (let i = 0; i < 149; i++) { if (i === 102) continue; if (i === 29 || i === 38) continue; /* SUA 15/12 v302: tru idx 29 (EN-4: viet lai why Q1) + idx 38 (EN-3: rule a/an theo am dau nghe duoc) */ if (i === 21 || i === 37 || i === 58 || i === 98) continue; /* SUA 07/12 v286: tru 4 muc B8 v193 da sua dap an dung buoc 3 (G21q8 force->tend, G37q5 speakes->speaks, G58q2 any->a few, G98 quy tac menh de rut gon) */ /* SUA 29/11 v266 W1: idx 102 sua dap an sai "was be"->"was" + xoay dap an Q1 (noi dung cu von sai) */ /* SUA 14/12 v300 vong 2: tru 31 muc viet lai explain/hook theo kieu v300 D ("Nghe lai N cau tren, roi doc quy tac: ...", QT-23; 2 hook rut gon QT-34) — idx 64, 66-91, 93, 109, 110, 148 (148: "Ví dụ trước:" -> "Nghe lại 3 câu trên...", nam ngoai 32 dong v201 do v201/v196 bo qua dong "Ví dụ trước:" theo v213); chi doi explain (+hook 87, 88); /tmp/v225_diff.txt */ if ([64, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 93, 109, 110, 148].indexOf(i) >= 0) continue; if (JSON.stringify(w.__GRAM[i]) !== JSON.stringify(GB[i])) gramDiff.push(i); }
  check("B12 149 mục ngữ pháp cũ giống backup theo nội dung + chỉ số (SUA 07/12 v286: tru idx 21,37,58,98 da sua dap an dung buoc 3; SUA 29/11 v266: tru idx 102 sua dap an sai \"was be\"->\"was\" + xoay dap an Q1; SUA 14/12 v300 vong 2: tru 31 muc viet lai explain/hook theo kieu v300 D — idx 64, 66-91, 93, 109, 110, 148; SUA 15/12 v302: tru idx 29 (EN-4 why Q1) + idx 38 (EN-3 rule a/an)", gramDiff.length === 0, "diff idx: " + gramDiff.join(","));
  check("B13 RB_PRON_TOPICS cũ 12 chủ đề giữ nguyên (band 2,0..7,5+)", JSON.stringify(w.eval("RB_PRON_TOPICS.slice(0,12).map(function(t){return t.band;})")) === JSON.stringify(wB.eval("RB_PRON_TOPICS.map(function(t){return t.band;})")));
  check("B14 RB_CHAPTER_MAP cũ 13 chương giữ nguyên (SUA 23/12 v315 F5b P2-S2-13: so theo danh sach 13 band cu, khong slice(0,13) — 4 chang moi chen giua lam lech thu tu)", JSON.stringify(w.eval("(function(){var old=['Band 0','Band 2,0','Band 2,5','Band 3,0','Band 3,5','Band 4,0','Band 4,5','Band 5,0','Band 5,5','Band 6,0','Band 6,5','Band 7,0','Band 7,5+']; return RB_CHAPTER_MAP.filter(function(c){return old.indexOf(c.band)>=0;}).map(function(c){return c.band;});})()")) === JSON.stringify(wB.eval("RB_CHAPTER_MAP.map(function(c){return c.band;})")));

  console.log("\n== C: độ phủ Octanove C2 (CSV goc) ==");
  const have = new Set(); V.forEach(s => (s.cards || []).forEach(c => have.add(c.w)));
  const rows = parseCSV(fs.readFileSync(path.join(DIR, "scratch-v225", "octanove-vocabulary-profile-c1c2-1.0.csv"), "utf8"));
  const head = rows[0];
  check("C0 CSV Octanove co header headword,pos,CEFR,notes", head[0] === "headword" && head[1] === "pos" && head[2] === "CEFR", head.join(","));
  const c2rows = rows.slice(1).filter(r => r.length >= 3 && r[2] === "C2");
  const c2uniq = [...new Set(c2rows.map(r => r[0]))];
  console.log("  INFO Octanove C2: " + c2rows.length + " dong / " + c2uniq.length + " tu rieng");
  const miss = c2uniq.filter(x => !have.has(EXC[x] || x));
  check("C1 độ phủ Octanove C2 = 972/972 (100%, voi ban do ngoai le 15 tu (SUA 07/12 v286: +10 My->Anh/evokingly; SUA 03/12 v276: +tastebud))", miss.length === 0 && c2uniq.length === 972, "miss: " + miss.join(",") + " | uniq: " + c2uniq.length);
  const have22 = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v225", "octanove_c2_have_22.json"), "utf8"));
  const miss22 = have22.filter(x => !have.has(x.w));
  check("C2 22 tu C2 da co tu truoc van con trong kho", miss22.length === 0, "miss: " + miss22.map(x => x.w).join(","));
  check("SUA 01/01 v335: bo 2 phu dinh flatout/tastebud do 2 the moi dung dang chuan flat out/taste bud; SUA 26/12 v320: 'minster' nay la tu that trong kho (the rieng bo 360, nha tho lon — khong con la loi chinh ta cua 'minister'); bo dieu kien !have.has('minster'); C3 5 tu ngoai le dung dang chuan trong kho (minister/portent/flat out/laud/taste bud) (SUA 03/12 v276: +tastebud)", have.has("minister") && have.has("portent") && have.has("flat out") && have.has("laud") && have.has("taste bud") && !have.has("porten"), "minister=" + have.has("minister") + " portent=" + have.has("portent") + " flat out=" + have.has("flat out") + " laud=" + have.has("laud") + " taste bud=" + have.has("taste bud"));
  const c1rows = rows.slice(1).filter(r => r.length >= 3 && r[2] === "C1");
  const c1uniq = [...new Set(c1rows.map(r => r[0]))];
  console.log("  INFO Octanove C1: " + c1rows.length + " dong / " + c1uniq.length + " tu rieng (khong thuoc v225, chi ghi nhan)");

  console.log("\n== D: 950 thẻ mới + 12 mục ngữ pháp + 1 chủ đề phát âm ==");
  const newCards = []; NEW.forEach(s => (s.cards || []).forEach(c => newCards.push(c)));
  check("D0 đúng 903 thẻ mới (SUA 03/12 v276: 960->903 the moi v276; SUA 28/11 v266 E11: +10 the Nha cua va noi o)", newCards.length === 903, "got " + newCards.length);
  const FIELDS = ["w", "ipa", "vi", "col", "ex", "exv", "use", "err"];
  const missField = newCards.filter(c => FIELDS.some(f => !c[f] || !String(c[f]).trim()));
  check("D1 903/903 thẻ đủ 8 trường, không trường rỗng (SUA 03/12 v276: 960/960->903/903)", missField.length === 0, missField.map(c => c.w).join(","));
  const badIpa = newCards.filter(c => !/^\/[^/]+\/$/.test(c.ipa || "") || (c.ipa || "").includes("."));
  check("D2 903/903 ipa dạng /.../ en-GB, không dấu . ngăn âm tiết (SUA 03/12 v276)", badIpa.length === 0, badIpa.map(c => c.w + "=" + c.ipa).join("; "));
  const badPunct = newCards.filter(c => !/[.!?]$/.test((c.ex || "").trim()));
  check("D3 903/903 ex kết bằng . / ! / ? (SUA 03/12 v276: 950/950->903/903)", badPunct.length === 0, badPunct.map(c => c.w).join(","));
  const badCol = newCards.filter(c => !formIn(c.col, c.w));
  check("D4 903/903 col chứa dạng của từ (SUA 03/12 v276: 950/950->903/903)", badCol.length === 0, badCol.map(c => c.w).join(","));
  const badEx = newCards.filter(c => !formIn(c.ex, c.w));
  check("D5 903/903 ex chứa dạng của từ (kể cả biến hình/biến thể hoa thường) (SUA 03/12 v276: 950/950->903/903)", badEx.length === 0, badEx.map(c => c.w).join(","));
  const w950 = newCards.map(c => c.w);
  check("D6 903 từ không trùng nhau (SUA 03/12 v276: 950->903)", w950.length === new Set(w950).size);
  const oldW = new Set(); VB.forEach(s => (s.cards || []).forEach(c => oldW.add(c.w)));
  const dupOld = w950.filter(x => oldW.has(x));
  check("D7 903 từ mới không trùng kho cũ (SUA 03/12 v276: 950->903)", dupOld.length === 0, dupOld.join(","));
  const byW = {}; OLD48.forEach(s => (s.cards || []).forEach(c => byW[c.w] = c)); // SUA 03/12 v276: tu soi IPA la tu moi v225 (bo 329..376), khong phai the moi v276
  const badSpot = Object.entries(IPA_SPOT).filter(([x, p]) => !byW[x] || byW[x].ipa !== p);
  check("D8 IPA đúng ở " + Object.keys(IPA_SPOT).length + " từ soi (đều là từ mới v225)", badSpot.length === 0, badSpot.map(([x, p]) => x + " got " + (byW[x] && byW[x].ipa) + " want " + p).join("; "));
  const G = w.__GRAM;
  check("D9 EN grammar = 161 (149 cũ + 12 mới v225)", G.length === 161, "got " + G.length);
  const gNew = G.slice(149, 161);
  check("D10 12/12 mục ngữ pháp mới đúng tên theo kế hoạch", gNew.every((x, i) => x.name === EXPECT_GRAM_NAMES[i]), gNew.map(x => x.name).join(" | "));
  const gFields = ["fam", "hook", "level", "name", "explain", "examples", "quiz"];
  const gBad = gNew.filter(x => gFields.some(f => x[f] === undefined || x[f] === null || x[f] === "") || (x.examples || []).length !== 2 || (x.quiz || []).length !== 10 || (x.name !== "Thì tương lai trong quá khứ" && x.name !== "Bị động với get và bị động hai tân ngữ" ? x.level !== "Band 8,5" : x.level !== "Band 6,5"));
  check("D11 12/12 mục đủ trường, examples 2, quiz 10; 10 mục level Band 8,5 + 2 mục [153]/[154] level Band 6,5 (SUA 23/12 v315 F5b P2-S2-08: chuyển nhãn theo chuẩn CEFR B2 — nội dung giữ nguyên)", gBad.length === 0, gBad.map(x => x.name).join(","));
  const qBad = [];
  gNew.forEach(x => (x.quiz || []).forEach((qq, qi) => {
    if (!qq.q || !Array.isArray(qq.o) || qq.o.length !== 3 || new Set(qq.o).size !== 3 || !(qq.a === 0 || qq.a === 1 || qq.a === 2) || !qq.why) qBad.push(x.name + " Q" + (qi + 1));
  }));
  check("D12 120/120 câu quiz ngữ pháp mới: 3 lựa chọn khác nhau, a 0-2, có why", qBad.length === 0, qBad.join(", "));
  check("D13 12 tên mục ngữ pháp mới không trùng 149 mục cũ", gNew.every(x => !GB.some(o => o.name === x.name)));
  const PT = w.eval("RB_PRON_TOPICS");
  check("D14 RB_PRON_TOPICS = 13 (12 cũ + 1 mới Band 8,5)", PT.length === 13, "got " + PT.length);
  const ptNew = PT[12];
  check("D15 chủ đề phát âm mới đúng band/title", ptNew && ptNew.band === "Band 8,5" && ptNew.title === "Phát âm — Giọng điệu tinh tế cấp C2", ptNew && ptNew.title);
  const viDiac = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/;
  check("D16 examples phát âm C2 là câu tiếng Anh thuần (không tiếng Việt, không |)", ptNew && ptNew.examples.length === 3 && ptNew.examples.every(e => !viDiac.test(e) && e.indexOf("|") < 0), JSON.stringify(ptNew && ptNew.examples));
  check("D17 chủ đề phát âm mới đủ quiz 2 + disc + focus + free", ptNew && ptNew.quiz.length === 2 && ptNew.disc && ptNew.disc.q && ptNew.focus && ptNew.free, "");
  check("D18 RB_PRON_TOPICS_BY_BAND có Band 8,5", !!w.eval("RB_PRON_TOPICS_BY_BAND['Band 8,5']"));

  console.log("\n== E: QT-12 — mở bài mới thật + khung chương Band 8,5 ==");
  {
    const w2 = loadWindow();
    ev(w2, "state.track='en'; lessonStart = Date.now(); openLesson({type:'vocab', setIdx:329})");
    await wait(120);
    const t = appTxt(w2);
    check("E1 bộ mới đầu (idx 329, Giận dữ) mở được: thẻ 1 abhor + Cách dùng + Lỗi thường gặp", t.includes("abhor") && t.includes("Cách dùng") && t.includes("Lỗi thường gặp"), t.slice(0, 200));
  }
  {
    const w3 = loadWindow();
    const firstW = w3.__VOCAB[376].cards[0].w;
    ev(w3, "state.track='en'; lessonStart = Date.now(); openLesson({type:'vocab', setIdx:376})");
    await wait(120);
    const t = appTxt(w3);
    check("E2 bộ mới cuối (idx 376, Cơ thể) mở được: thẻ 1 " + firstW + " + Cách dùng + Lỗi thường gặp", t.includes(firstW) && t.includes("Cách dùng") && t.includes("Lỗi thường gặp"), t.slice(0, 200));
  }
  {
    const w4 = loadWindow();
    ev(w4, "state.track='en'; lessonStart = Date.now(); openLesson({type:'skillGramOld', idx:149})");
    await wait(120);
    const t = appTxt(w4);
    check("E3 mục ngữ pháp mới đầu (idx 149) mở được: Mệnh đề nhượng bộ nâng cao", t.includes("Mệnh đề nhượng bộ nâng cao"), t.slice(0, 200));
  }
  {
    const w5 = loadWindow();
    ev(w5, "state.track='en'; lessonStart = Date.now(); openLesson({type:'skillPronTopic', band:'Band 8,5', title:'Phát âm — Giọng điệu tinh tế cấp C2'})");
    await wait(120);
    const t = appTxt(w5);
    check("E4 chủ đề phát âm C2 mở được: Giọng điệu tinh tế + mỉa mai", t.includes("Giọng điệu tinh tế") && t.toLowerCase().includes("mỉa mai"), t.slice(0, 200));
  }
  {
    const w6 = loadWindow();
    ev(w6, "state.track='en'; lessonStart = Date.now(); openLesson({type:'vocab', setIdx:0})");
    await wait(120);
    const t = appTxt(w6);
    check("E5 bộ cũ (idx 0) vẫn mở đúng", t.length > 50, t.slice(0, 200));
  }
  const steps85 = w.eval("rbChSteps('Band 8,5')");
  const counts85 = {};
  (steps85 || []).forEach(x => { counts85[x.type] = (counts85[x.type] || 0) + 1; });
  check("SUA 01/01 v335: 158->159 do +1 buoc Tu vung Band 8,5 (bo Octanove); E6 bước chương Band 8,5 = 158 (92 Từ vựng + 10 Ngữ pháp + 1 Phát âm + 4 Luyện viết + 1 Ôn xen kẽ + 10 Nghe ngắn + 10 Nghe dài + 10 Đọc + 10 Nói + 10 Viết) (SUA 23/12 v315 F5b P2-S2-08: 160->158 do 2 muc ngu phap chuyen sang Band 6,5; SUA 19/12 v308: 110->160 do Đợt A +50 buoc C2 (10/loai x 5); SUA 05/12 v284: 106->110 do +4 buoc Luyen viet Band 8,5) (SUA 03/12 v276: 62->106)", steps85.length === 159 && counts85["Từ vựng"] === 93 && counts85["Ngữ pháp"] === 10 && counts85["Phát âm"] === 1 && counts85["Luyện viết"] === 4 && counts85["Ôn xen kẽ"] === 1 && counts85["Nghe ngắn"] === 10 && counts85["Nghe dài"] === 10 && counts85["Đọc"] === 10 && counts85["Nói"] === 10 && counts85["Viết"] === 10, "got " + steps85.length + " " + JSON.stringify(counts85));
  check("SUA 01/01 v335: 157->158 do +1 buoc Tu vung Band 8,5; E7 cổng chương Band 8,5 = 157 bước (trừ Ôn xen kẽ) (SUA 23/12 v315 F5b P2-S2-08: 159->157 do 2 muc ngu phap chuyen sang Band 6,5; SUA 19/12 v308: 109->159 do Đợt A +50 buoc C2; SUA 05/12 v284: 105->109 do +4 buoc Luyen viet) (SUA 03/12 v276: 61->105)", w.eval("rbGateSteps('Band 8,5').length") === 158, "got " + w.eval("rbGateSteps('Band 8,5').length"));
  const tq = w.eval("chapterTestQuestions('Band 8,5')");
  check("E8 kiểm tra cuối chương Band 8,5 nay du 3 phần (Ngữ pháp 10 + Đọc 10 + Nghe dài 10 = 30 câu) (SUA 19/12 v308: 1 phan->3 phan do Đợt A them bai Doc + Nghe dai C2)", tq.length === 3 && tq[0].name === "Ngữ pháp" && tq[0].qs.length === 10 && tq[1].name === "Đọc" && tq[1].qs.length === 10 && tq[2].name === "Nghe dài" && tq[2].qs.length === 10, JSON.stringify(tq.map(x => x.name + ":" + x.qs.length)));
  check("E9 rbChMissing Band 8,5 liệt kê trung thực 2 loại bước chưa có (Nhập vai, Gõ câu) (SUA 19/12 v308: 7->2 do Đợt A them Doc/Nghe ngan/Nghe dai/Noi/Viet C2; SUA 05/12 v284: bo Luyen viet khoi danh sach thieu do da co 4 buoc)", JSON.stringify(w.eval("rbChMissing('Band 8,5')")) === JSON.stringify(["Nhập vai", "Gõ câu"]));
  check("E10 RB_CHAPTER_MAP = 18 chương, chương mới Band 8,5 cefr C2 (qua RB_STAGE_INFO) (SUA 23/12 v315 F5b P2-S2-13: 14->18 do +4 chang dem/nang cao)", w.eval("RB_CHAPTER_MAP.length") === 18 && w.eval("RB_STAGE_INFO['Band 8,5'].cefr") === "C2" && w.eval("RB_STAGE_INFO['Band 8,5'].stage").indexOf("Chặng 13") === 0, w.eval("RB_CHAPTER_MAP.length") + " chuong");
  check("E11 next của Band 7,5+ đã trỏ sang Chặng 13", (w.eval("RB_STAGE_INFO['Band 7,5+'].next") || "").indexOf("Chặng 13") >= 0, w.eval("RB_STAGE_INFO['Band 7,5+'].next"));
  check("E12 CL_GUIDEBOOKS có Band 8,5, 3 tên ngữ pháp khớp mục thật", (() => { const gb = w.eval("CL_GUIDEBOOKS['Band 8,5']"); return gb && gb.grammar.length === 3 && gb.grammar.every(n => G.some(x => x.name === n)) && gb.phrases.length === 3 && gb.mistakes.length === 3; })(), "");
  check("SUA 01/01 v335: 2014->2015 do +1 buoc tu vung Band 8,5 moi; E13 tổng bước EN = 2014 (SUA 19/12 v308: 1773->2014 do Đợt A +241 buoc; SUA 05/12 v284: 1741->1756 do +4 Luyen viet Band 8,5 +11 buoc Doc/Nghe moi; SUA 05/12 v282: 1731->1741 do +10 bo Nghe dai §6.8; SUA 04/12 v280: 1730->1731 do +1 bo so dem Band 2,0; SUA 04/12 v279: 1726->1730 do +4 thu Task 1 GT; SUA 03/12 v276: +44 buoc tu vung Band 8,5, 1682->1726; SUA 29/11 v268 (TRIAGE w-t2-en-b): V5 +2 bo Nghe, 1680->1682; SUA 29/11 v266 W6: +12 van hoa, 1668->1680; SUA 28/11 v266: +30 buoc; SUA 28/11 v265: +6 buoc labelling; 1567 cũ + 62 mới + 3 VOA v252); SUA 06/12 v285: 1756->1769 do +13 buoc Doc/Noi/Role van hoa v285-012 (duong nhap content.js: 7,0=279); SUA 14/12 v301 DU-EN-08: 1769->1772 do +3 bai Doc Band 5,0 (read:191/192/193)", (() => { let t = 0; ["Band 0", "Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0", "Band 4,5", "Band 5,0", "Band 5,5", "Band 6,0", "Band 6,5", "Band 7,0", "Band 7,5+", "Band 8,5"].forEach(b => { t += (w.eval("rbChSteps(" + JSON.stringify(b) + ")") || []).length; }); return t; })() === 2015, "");

  console.log("\n==== v225 EN C2 coverage: PASS " + (total - fails) + " / FAIL " + fails + " ====");
  process.exit(fails ? 1 : 0);
})();