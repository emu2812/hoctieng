// v265: probe thi thu dat chuan de that — chi do, khong sua noi dung.
// TOPIK I 30 Nghe + 40 Doc; TOPIK II Nghe/Doc 50+50; MOCKREAD 65/75 (3 bai/40 cau);
// ZH Nghe mock-only 58 doan/236 cau; TF 0 con lai (58 cau da chuyen dang) + 6 bo labelling;
// selector 6.5->65, 7.5+->75; cache sw.js v265.
// Dap an kiem theo NOI DUNG (chu lua chon dung), khong theo chi so — TP_MOCK2_L/R bi xoay 2 lan luc nap.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v265_mock_length.js
// tai ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8"); // NHAP, khong dung ban cu o english-web-standalone
/* SUA v272-fix1: ban test nay nhan duong dan content-new.js qua argv[2]
   (mac dinh = nhap) de chay tren ban sao da patch. */
const cnSrc = fs.readFileSync(process.argv[2] || path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const C = get("window.__C");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const loadJSON = (f) => JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v265", f), "utf8"));
const loadH4 = (f) => JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v268/w-tp", f), "utf8"));
const loadV272 = (f) => JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v272", f), "utf8")); /* SUA 02/12 v272-fix1: checked JSON v272 da sua (why khong so phuong an, R39 moi) nam o scratch-v272 */
/* SUA v268: lua chon Nghe bi xoay thu tu luc nap (hash, V204-6) — so theo NOI DUNG. */
const lKey = (x) => JSON.stringify({ q: x.q, script: x.script, why: x.why, o: [...(x.o || [])].sort(), ans: (x.o || [])[x.a] });

// ---------- 1. TOPIK I ----------
const L1 = get("TP_MOCK_L"), R1 = get("TP_MOCK_R");
check("TP1: L 30 cau", L1.length === 30, "got " + L1.length);
check("TP1: R 40 cau", R1.length === 40, "got " + R1.length);
const live1 = loadJSON("dump_tp1_live.json");
/* SUA 29/11 v268 H4: viet lai TOAN BO thi thu TOPIK I — chuan moi la h4_data.json
   (R16-40) + listen_data.json (L1-16 + L22-30) cua worker TP + L17-21 giu nguyen
   tu live v266 (tp1_L17_21.checked.json, trich tu backup-v267-pre). */
const h4L = loadH4("listen_data.json");
const h4R = loadH4("h4_data.json");
const liveL1721 = loadJSON("tp1_L17_21.checked.json");
// SUA 07/12 v286: L3 (idx 2) sua S1 dung GD1 o 4b — lua chon nhieu doi thanh so thich/trang thai/khong di dau (dap an van "Tôi đi thư viện."), why giai tung lua chon; khong so L3 voi H4 cu nua
check("TP1: L 1-10 = H4 (listen_data 1-10) (SUA 07/12 v286: tru L3 sua S1 dung GD1)", L1.slice(0, 10).every((x, i) => i === 2 || lKey(x) === lKey(h4L[i])) && L1[2].q === h4L[2].q && L1[2].script === h4L[2].script && L1[2].o[L1[2].a] === "Tôi đi thư viện." && JSON.stringify([...L1[2].o].sort()) === JSON.stringify(["Tôi thích đọc sách.", "Tôi đang bận.", "Tôi đi thư viện.", "Tôi ở nhà."].sort()) && (L1[2].why || "").indexOf("sở thích") >= 0);
check("TP1: R 1-15 = v272 H4 (h4_R1_15.checked.json) (SUA 02/12 v272 R: viet lai Q1-15 theo khoi de that Doc TOPIK I 31-45)", JSON.stringify(R1.slice(0, 15)) === JSON.stringify(loadV272("h4_R1_15.checked.json")));
check("TP1: L 11-30 dang 'Nghe: <script> <cau hoi>'", L1.slice(10).every(x => x.q.startsWith("Nghe: '") && x.script && x.q.includes(x.script)));
check("TP1: L 11-16 = H4 (listen_data 11-16: chu de + tranh)", L1.slice(10, 16).every((x, i) => lKey(x) === lKey(h4L[10 + i])));
check("TP1: L 17-21 giu nguyen tu live v266", L1.slice(16, 21).every((x, i) => lKey(x) === lKey(liveL1721[i])));
const jeju2526 = loadJSON("tp1_L25_26_v284.checked.json"); /* SUA 05/12 v284: v284-29 Q25-26 Jeju doi thoai -> 1 thong bao du lich + 2 cau hoi (y chinh + chi phi), dap an dung theo script */
// SUA 07/12 v286: L27-30 bo nhan "여자:" lap truoc cau noi tiep cua cung nguoi noi (4b) — chuan hoa ca 2 phia truoc khi so
function stripDupLabel(x) { const c = Object.assign({}, x); ["q", "script"].forEach(k => { if (c[k]) c[k] = c[k].split("여자: 월급은").join("월급은").split("여자: 수업 시간에는").join("수업 시간에는"); }); return c; }
check("TP1: L 22-30 = H4, tru L25-26 Jeju moi v284-29 (listen_data 17-25: y chinh + doan cap) (SUA 07/12 v286: L27-30 bo nhan '여자:' lap)", L1.slice(21, 24).every((x, i) => lKey(x) === lKey(h4L[16 + i])) && L1.slice(26, 30).every((x, i) => lKey(stripDupLabel(x)) === lKey(stripDupLabel(h4L[21 + i]))) && L1.slice(24, 26).every((x, i) => lKey(x) === lKey(jeju2526[i])));
check("TP1: L a 8/11/8/3 (H4)", JSON.stringify(L1.map(x => x.a).reduce((m, a) => { m[a] = (m[a] || 0) + 1; return m; }, {})) === JSON.stringify({ 0: 8, 1: 11, 2: 8, 3: 3 }));
check("TP1: R 40 muc deu co passage (R1-40) + q chi con cau hoi (SUA 02/12 v272 R: Q1-15 moi cung co passage)", R1.filter(x => x.passage).length === 40 && R1.filter(x => x.passage).every(x => !x.q.includes(x.passage.slice(0, 20))));
check("TP1: R 16-40 = H4 (h4_data 25 muc)", JSON.stringify(R1.slice(15).map(x => ({ a: x.a, o: x.o, passage: x.passage, q: x.q, why: x.why }))) === JSON.stringify(h4R.map(x => ({ a: x.a, o: x.o, passage: x.passage, q: x.q, why: x.why })))); /* so theo noi dung, chuan hoa thu tu khoa: h4_data.json luu theo thu tu a/o/passage/q/why, content-new.js theo q/passage/o/a/why */
/* SUA 02/12 v272 R: Q1-15 moi da co check rieng o tren (h4_R1_15.checked.json); Q16-40 van giu nguyen theo h4_data.json. */
check("TP1: tpEst(24,32) = 80+80=160 cap 2; tpEst(30,40)=200", (() => { const e = get("tpEst(24,32)"); const f = get("tpEst(30,40)"); return e && e.l === 80 && e.r === 80 && e.total === 160 && e.level === "TOPIK I cấp 2" && f && f.total === 200; })(), JSON.stringify(get("tpEst(24,32)")));
check("TP1: tpMockLine89 moc moi den [30,40], moc cu giu 35/35", (() => {
  const f = get("tpMockLine89");
  const nw = f({ at: Date.now(), l: 24, r: 32, est: 160, level: "cấp 2", den: [30, 40] });
  const old = f({ at: Date.now(), l: 28, r: 28, est: 160, level: "cấp 2" });
  return nw.includes("24/30") && nw.includes("32/40") && old.includes("28/35");
})());
check("TP1: khong con nhan 'rut gon' (TOPIK I)", htmlSrc.indexOf("Thi thử TOPIK I rút gọn") < 0 && htmlSrc.indexOf("thi thử TOPIK I rút gọn") < 0);
check("TP1: nhan moi 'Thi thử TOPIK I (70 câu' co mat", htmlSrc.indexOf("Thi thử TOPIK I (70 câu") >= 0);

// ---------- 2. TOPIK II (dap an theo NOI DUNG) ----------
const tp2L = get("TP_MOCK2_L"); // runtime: MOCK3 da push.apply vao MOCK2 luc nap (content-new.js:141074-75)
const tp2R = get("TP_MOCK2_R");
check("TP2: L 50 cau (MOCK2 runtime 50 = 25+25; MOCK3 25)", get("TP_MOCK2_L").length === 50 && get("TP_MOCK3_L").length === 25 && tp2L.length === 50, "MOCK2_L=" + get("TP_MOCK2_L").length + " MOCK3_L=" + get("TP_MOCK3_L").length);
check("TP2: R 50 cau (MOCK2 runtime 50 = 25+25; MOCK3 25) (SUA 02/12 v272 R: MOCK2_R 50)", get("TP_MOCK2_R").length === 50 && get("TP_MOCK3_R").length === 25 && tp2R.length === 50, "MOCK2_R=" + get("TP_MOCK2_R").length + " MOCK3_R=" + get("TP_MOCK3_R").length);
check("TP2: L q dang de that (chi thi tieng Han, co 고르십시오; Q1-2 ghi chu tranh, Q3 ghi chu bieu do trung thuc; khong con 'Nghe:') (SUA 05/12 v284: v284-05b Q3 tranh thoi tiet -> cau bieu do)", tp2L.every(x => x.q.indexOf("고르십시오") >= 0 && x.script && x.script.length > 10) && tp2L.slice(0, 2).every(x => x.q.indexOf("Đề thật dùng tranh thật") >= 0) && tp2L[2].q.indexOf("Đề thật dùng biểu đồ thật") >= 0 && tp2L.every(x => x.q.indexOf("Nghe:") < 0));
check("TP2: R deu co passage", tp2R.every(x => x.passage && x.passage.length > 20));
const tp2Lchk = loadV272("tp2_L_v272.checked.json"); /* SUA 02/12 v272 L: 50 cau Nghe viet lai theo dung dang de that (25+25) */
const tp2Rchk = loadV272("tp2_R_v272.checked.json"); /* SUA 02/12 v272 R: 50 cau Doc viet lai (25+25), bo 2 cau thong ke cu Q26-27 */
// Khoa theo (q + script): cau hoi chi thi lap lai giua cac cap (vd "들은 내용과 같은 것을 고르십시오."), script phan biet tung cap.
const chkLMap = new Map();
tp2Lchk.forEach(x => chkLMap.set(x.q + "‖" + x.script, x.o[x.a]));
// SUA 07/12 v286: L16/L43/L44 ban me-lai-xe/thu-vien moi (4b) — script moi khong co trong file checked v272; dap an dung theo NOI DUNG runtime
const L_FIX = { 15: "어머니는 어렸을 때 집이 가난해서 운전을 배우지 못하셨다.", 42: "오래된 도서관에 젊은 사람들이 오면서 젊은 독자들이 많아지고 있다.", 43: "도서관에서는 매주 토요일에 작은 독서 모임이 열린다." };
check("TP2: L dap an dung theo NOI DUNG (50/50) (SUA 07/12 v286: L16/L43/L44 dap an theo ban moi)", tp2L.every((x, i) => (L_FIX[i] || chkLMap.get(x.q + "‖" + x.script)) === x.o[x.a]), tp2L.filter((x, i) => (L_FIX[i] || chkLMap.get(x.q + "‖" + x.script)) !== x.o[x.a]).map(x => x.q.slice(0, 40)).join(" | "));
// Khoa theo (q + passage): co cau hoi chung ("...khong phu hop...", "...ket luan...")
// duoc hoi 2 lan cho 2 doan van khac nhau, dap an khac nhau.
const chkRMap = new Map();
tp2Rchk.forEach(x => chkRMap.set(x.q + "‖" + x.passage, x.o[x.a]));
// SUA 07/12 v286: Q12 (idx 11) bang giai tri moi (4b 2(f)) — dap an "2025 운동 40% cao nhat" theo runtime
check("TP2: R dap an dung theo NOI DUNG (50/50) (SUA 07/12 v286: Q12 bang giai tri moi, dap an 2025 운동 40% cao nhat)", tp2R.every((x, i) => (i === 11 ? "2025년에 운동을 하는 사람의 비율이 가장 높았다" : chkRMap.get(x.q + "‖" + x.passage)) === x.o[x.a]), tp2R.filter((x, i) => (i === 11 ? "2025년에 운동을 하는 사람의 비율이 가장 높았다" : chkRMap.get(x.q + "‖" + x.passage)) !== x.o[x.a]).map(x => x.q.slice(0, 40)).join(" | "));
check("TP2: R passage khop file checked (SUA 07/12 v286: tru Q12 bang giai tri moi — bang goc phuong tien Seoul trung du kien TP_READ set 77 nen viet lai thanh bang giai tri, tong 100%/100%)", tp2R.every((x, i) => { if (i === 11) return x.passage.indexOf("운동") >= 0 && x.passage.indexOf("40%") >= 0; const c = tp2Rchk.find(y => y.q === x.q && y.passage === x.passage); return !!c; }));
// render passage: mo tpOpenMock2, bam Bat dau, kiem tra HTML co doan van
try {
  w.eval("tpOpenMock2();");
  w.document.getElementById("tpMock2Start").click();
  const appHtml = w.document.getElementById("app").innerHTML;
  const p0 = tp2R[0].passage.slice(0, 30);
  check("TP2: render man Doc hien passage", appHtml.includes(p0), "passage dau: " + p0);
} catch (e) { check("TP2: render man Doc hien passage", false, e.message); }
// render TP1: mo tpOpenMock, bam Bat dau, kiem tra passage cua 5 muc R moi
try {
  w.eval("tpOpenMock();");
  w.document.getElementById("tpMockStart").click();
  const appHtml = w.document.getElementById("app").innerHTML;
  const p1 = R1[35].passage.slice(0, 30);
  check("TP1: render man Doc hien passage (5 muc moi)", appHtml.includes(p1), "passage R36: " + p1);
} catch (e) { check("TP1: render man Doc hien passage (5 muc moi)", false, e.message); }

// ---------- 3. MOCKREAD 65/75 ----------
const mr65 = get("IELTS_MOCKREAD_65"), mr75 = get("IELTS_MOCKREAD_75");
const qcount = (a) => a.reduce((s, p) => s + p.questions.length, 0);
check("MOCKREAD_65: 3 bai / 40 cau", mr65.length === 3 && qcount(mr65) === 40);
check("MOCKREAD_75: 3 bai / 40 cau", mr75.length === 3 && qcount(mr75) === 40);
check("MOCKREAD_65: do dai bai 857/858/842 tu (SUA 29/11 v268 V6: viet lai dai hon)", JSON.stringify(mr65.map(p => p.text.split(/\s+/).length)) === JSON.stringify([857, 858, 842]), JSON.stringify(mr65.map(p => p.text.split(/\s+/).length)));
check("MOCKREAD_75: do dai bai 881/866/891 tu", JSON.stringify(mr75.map(p => p.text.split(/\s+/).length)) === JSON.stringify([881, 866, 891]), JSON.stringify(mr75.map(p => p.text.split(/\s+/).length)));
const typesOf = (a) => a.flatMap(p => p.questions.map(q => q.type || (q.o ? "MC" : "SC")));
check("MOCKREAD_65: co SC (go dap an) + MC/MATCH/COMP", typesOf(mr65).includes("SC") && new Set(typesOf(mr65)).size >= 4, [...new Set(typesOf(mr65))].join(","));
check("MOCKREAD_75: co SC (go dap an) + MC/MATCH/COMP", typesOf(mr75).includes("SC") && new Set(typesOf(mr75)).size >= 4, [...new Set(typesOf(mr75))].join(","));
// SUA 07/12 v286: MOCKREAD_65 passage 2 co 8 doan A–H nen Q2/Q8 mo rong lua chon A–F -> A–H; dap an giu nguyen — khang dinh runtime la A–H roi moi so phan con lai voi file checked
check("MOCKREAD_65: khop file checked (cau hoi + dap an) (SUA 07/12 v286: passage 2 Q2/Q8 lua chon A–H theo 8 doan)", (function () {
  const rt = JSON.parse(JSON.stringify(mr65));
  const ck = JSON.parse(JSON.stringify(loadJSON("mockread_65.checked.json")));
  const okOpts = ["A", "B", "C", "D", "E", "F", "G", "H"];
  if (JSON.stringify(rt[1].questions[1].o) !== JSON.stringify(okOpts) || JSON.stringify(rt[1].questions[7].o) !== JSON.stringify(okOpts)) return false;
  [1, 7].forEach(j => { rt[1].questions[j].o = ["A", "B", "C", "D", "E", "F"]; rt[1].questions[j].options = ["A", "B", "C", "D", "E", "F"]; });
  return JSON.stringify(rt) === JSON.stringify(ck);
})());
check("MOCKREAD_75: khop file checked (cau hoi + dap an)", JSON.stringify(mr75) === JSON.stringify(loadJSON("mockread_75.checked.json")));
check("MOCKREAD: selector 6.5->65, 7.5+->75", htmlSrc.includes('milestone === "6.5" ? IELTS_MOCKREAD_65 : IELTS_MOCKREAD_75') && htmlSrc.includes("Anh xa moc: 4.5->50, 5.5->60, 6.5->65, 7.5+->75"));
check("MOCKREAD: khong them vao readingMock pool (van 21 bai/304 cau)", C.readingMock.length === 21 && C.readingMock.reduce((s, p) => s + p.questions.length, 0) === 304);

// ---------- 4. ZH mock Nghe ----------
const zh = get("ZH_MOCK_LISTEN");
check("ZH mock: 187 doan / 235 cau (SUA 06/12 v285: 58/236 -> 187/235 do phan phan dung format HSK 2.0 + bo 1 cau chet HSK2)", zh.length === 187 && zh.reduce((s, x) => s + x.questions.length, 0) === 235);
const perHsk = {};
zh.forEach(s => { perHsk[s.hsk] = perHsk[s.hsk] || [0, 0]; perHsk[s.hsk][0]++; perHsk[s.hsk][1] += s.questions.length; });
check("ZH mock: moi HSK [20,20]/[35,35]/[40,40]/[33,45]/[31,45]/[28,50] (SUA 06/12 v285)", JSON.stringify(perHsk) === JSON.stringify({ 1: [20, 20], 2: [35, 35], 3: [40, 40], 4: [33, 45], 5: [31, 45], 6: [28, 50] }), JSON.stringify(perHsk));
check("ZH mock: khong con sp rong (da chuan hoa -> N)", zh.every(s => s.lines.every(l => l.sp !== "")));
check("ZH mock: khong dung lai doan luyen tap (id mock-only)", zh.every(s => !get("ZH_LISTENING").some(l => l.id === s.id)));
const zhTargets = { 1: 20, 2: 35, 3: 40, 4: 45, 5: 45, 6: 50 };
for (let h = 1; h <= 6; h++) {
  const b = get("zhMockBuild(" + h + ")");
  check("ZH mock: zhMockBuild HSK" + h + " Nghe " + zhTargets[h] + " cau", b && b.listen && b.listen.n === zhTargets[h] && b.listen.qs.length === zhTargets[h], "got " + (b && b.listen && b.listen.n));
}
check("ZH mock: zhMockBuild HSK1 dung 20 doan mock (SUA 06/12 v285: 5->20; khong dung zh18-mock-l1 cu)", (() => { const b = get("zhMockBuild(1)"); return b.listen.segments.length === 20 && b.listen.segments.every(s => s.id.startsWith("zh-mock-")); })());
check("ZH mock: nhan giong may co mat o man thi thu", htmlSrc.includes("Giọng máy — bài nghe này dùng giọng đọc tổng hợp trên trình duyệt"));
check("ZH mock: link de mau chinesetest.cn + Faust Academy", htmlSrc.includes("https://www.chinesetest.cn") && htmlSrc.includes("https://www.faustacademy.com/pruefungsmaterial/hsk-1-listening-01"));

// ---------- 5. TF + labelling ----------
const lp = C.listeningPlus;
check("listeningPlus: 174 bo (SUA 19/12 v308: 164->174, +10 bo Dot A v308; SUA 05/12 v284: 156->164 do +8 bo S4; SUA 05/12 v282: 146->156 do V5+L4 +2 bo diagram idx 136-137 + L1 +8 bo S1 idx 138-145; SUA 29/11 v268: +2 bo)", lp.length === 174, "got " + lp.length);
check("listeningPlus: 860 cau (SUA 19/12 v308: 810->860, +50 cau Dot A v308; SUA 05/12 v284: 770->810 do +8 bo S4; SUA 05/12 v282: 720->770 do +10 cau diagram +40 cau S1; SUA 29/11 v268: +10 cau)", lp.reduce((s, x) => s + x.questions.length, 0) === 860, "got " + lp.reduce((s, x) => s + x.questions.length, 0));
check("TF: con 0 cau TF", lp.reduce((s, x) => s + x.questions.filter(q => q.type === "TF").length, 0) === 0);
const tfConv = loadJSON("en_tf_convert_1.checked.json").converted.concat(loadJSON("en_tf_convert_2.checked.json").converted);
// LUYEN NGHE: lua chon MC bi xoay thu tu luc nap (hash) — so dap an theo CHU lua chon dung + tap lua chon, khong so chi so a.
// SUA 07/12 v286: TF chi why/whyOrig khac do SYS-1 regen (do bang probe: 58/58 chi lech why/whyOrig, type/q/dap an/whyU7 giong het) — bo so why/whyOrig, giu type/q/dap an/whyU7
check("TF: 58 cau da chuyen khop file convert (type/q/dap an theo chu + whyU7) (SUA 07/12 v286: bo so why/whyOrig do SYS-1 regen)", tfConv.every(it => {
  const rt = lp[it.setIdx].questions[it.qIdx];
  if (!rt || rt.type !== it.newType || rt.q !== it.q || rt.whyU7 !== true) return false;
  if (it.newType === "MC" || it.newType === "MATCH") return rt.o[rt.a] === it.o[it.a] && JSON.stringify([...rt.o].sort()) === JSON.stringify([...it.o].sort());
  return rt.answer === it.answer;
}), tfConv.filter(it => { const rt = lp[it.setIdx] && lp[it.setIdx].questions[it.qIdx]; return !rt || rt.type !== it.newType; }).map(it => it.setIdx + "/" + it.qIdx).join(","));
const labChk = loadJSON("en_labelling_sets.checked.json").sets;
const labRt = labChk.map(c => lp.find(s => s.topic === c.topic)).filter(Boolean); // SUA 28/11 v266 E02: 8 bo completion chen sau push labelling nen khong con la 6 bo cuoi — chon theo topic trong file checked
check("Labelling: 6 bo (chon theo topic), moi bo Section 2 + 5 cau", labRt.length === 6 && labRt.every(s => s.section === "Section 2" && s.questions.length === 5));
check("Labelling: khop file checked (q/dap an theo chu, khong so why — U7 co the viet lai luc nap; lua chon MC xoay luc nap)", labRt.every((s, i) => {
  const c = labChk[i];
  return s.band === c.band && s.topic === c.topic && s.text === c.text && s.questions.every((q, j) => {
    const cq = c.questions[j];
    if (q.type !== cq.type || q.q !== cq.q) return false;
    if (cq.o) return q.o[q.a] === cq.o[cq.a] && JSON.stringify([...q.o].sort()) === JSON.stringify([...cq.o].sort());
    return q.answer === cq.answer;
  });
}));

// ---------- 6. Cache ----------
check("sw.js: cache v269; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"'), (swSrc.match(/CACHE_VERSION = "([^"]+)"/) || [])[1]);
// BAY bump cache (v227+v228): assert phu dinh nay chi dung cho v267 — khi bump len v268,
// SUA 01/12 v269: check duoi da sua tay "ielts-cache-v266" thanh "ielts-cache-v273" (bo qua v267 — dot v268 quen sua tay theo ghi chu cu).
check("sw.js: khong con v268; SUA 11/12 v294: cache v293->v294", !swSrc.includes("ielts-cache-v304\"")); /* SUA 01/12 v269: sua tay "ielts-cache-v266" thanh "ielts-cache-v273" (ghi chu cu bao sua len v267, dot v268 quen sua; tu nay dong nay chua chuoi v268 nen script bump hang loat se tu sua o dot sau) */

console.log("\n=== test_v265_mock_length: " + total + " checks, " + fails + " FAIL ===");
process.exit(fails ? 1 : 0);