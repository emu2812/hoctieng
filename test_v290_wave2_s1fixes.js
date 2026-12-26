// test_v290_wave2_s1fixes.js — pin 4 sửa S1 đợt kiểm đủ/đúng v290 W2 (10/12/2026).
// DU-C-09 (3 video chết đã gỡ) + TC diag schedule (sym ʃ->dʒ) + TP mock PBT mẫu 53
// (luận -습니다체 -> mô tả số liệu -다체) + DU-ZH-06 (trạng thái đã ghi nhận của 6 ô
// tranh HSK — KHÔNG bịa nội dung; test assert đúng trạng thái đã ghi trong
// AGENT_v288_STATUS.md, chờ Linh chốt phương án).
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v290_wave2_s1fixes.js
"use strict";
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const picSrc = fs.readFileSync(path.join(DIR, "track5-pic.js"), "utf8");
const inlines = []; const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra !== undefined ? " — " + String(extra).slice(0, 400) : "")); }
}
function count(s, sub) { return s.split(sub).length - 1; }

const vc = new VirtualConsole();
const jsErrs = [];
vc.on("jsdomError", (e) => jsErrs.push(String(e && e.stack || e).slice(0, 300)));
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window;
const doc = w.document;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let loadErr = null;
try { w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + g71Src + "\n" + picSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;"); } catch (e) { loadErr = e; }
check("Z0 nap source khong loi", !loadErr, loadErr && loadErr.stack);
const ev = (s) => { try { return w.eval(s); } catch (e) { return "ERR:" + String(e && e.message).slice(0, 200); } };

/* ================= A. DU-C-09 — 3 video chết đã gỡ ================= */
// oEmbed kiểm lại 10/12/2026 (control dQw4w9WgXcQ 200): chết MyhDkWM4rR4 404,
// JAV4EtrvpjI 403, Es0eoMEYiro 403; sống k5lR87R5N9Y, L1Q5umSFoG4, Yfqa7qPadg8,
// a0WvCoRx60Q, hURxbZQMLVA (200) — chỉ gỡ ID chết.
["MyhDkWM4rR4", "JAV4EtrvpjI", "Es0eoMEYiro"].forEach(function (id) {
  check("A1 video chet " + id + " 0 lan trong content-new.js", count(cnSrc, id) === 0, "dem=" + count(cnSrc, id));
});
check("A1 video chet Es0eoMEYiro 0 lan trong index.html", count(htmlSrc, "Es0eoMEYiro") === 0, "dem=" + count(htmlSrc, "Es0eoMEYiro"));
check("A2 5 video song van con trong VIDEO_NEW", ev("(function(){var ids=VIDEO_NEW.map(function(v){return v.id;}); return ['k5lR87R5N9Y','L1Q5umSFoG4','Yfqa7qPadg8','a0WvCoRx60Q','hURxbZQMLVA'].every(function(id){return ids.indexOf(id)>=0;});})()"), JSON.stringify(ev("VIDEO_NEW.filter(function(v){return ['k5lR87R5N9Y','L1Q5umSFoG4','Yfqa7qPadg8','a0WvCoRx60Q','hURxbZQMLVA'].indexOf(v.id)>=0;}).map(function(v){return v.key;})")));
check("A3 VIDEO_NEW 95 video (SUA 19/12 v308: 92->94 do Đợt A A5 them/khoi phuc 2 video (trong do co wouldYou 5ggehofeWcI — xem PATCH_A5_video_regionPoolNote.md); (93->92 do xoa en-e1); SUA 26/12 v319: 94->95 do thêm tc-w17 (oEmzTPz4wfQ, IIG, cấu trúc đề thi TOEIC); tp-w3 vẫn 1 mục, nay có 2 video con (3H4xg_0nPQ4 + VL5KW1WO0uM))", ev("VIDEO_NEW.length") === 95, "n=" + ev("VIDEO_NEW.length"));
check("A4 GRAMMAR_VIDEOS khong con listenLongEp:7", ev("!GRAMMAR_VIDEOS['listenLongEp:7']"));
check("A5 videoSlotIf(listenLongEp:7) tra chuoi rong (khong khung video rong)", ev("videoSlotIf('listenLongEp:7')") === "", JSON.stringify(ev("videoSlotIf('listenLongEp:7')")));
check("A6 bai CONTENT.listeningPlus[7] van con (kinh te tuan hoan) de hoc bang text+TTS", ev("__TEST_CONTENT.listeningPlus[7] && __TEST_CONTENT.listeningPlus[7].topic") && String(ev("__TEST_CONTENT.listeningPlus[7].topic")).indexOf("kinh tế tuần hoàn") >= 0 && ev("__TEST_CONTENT.listeningPlus[7].questions && __TEST_CONTENT.listeningPlus[7].questions.length") > 0, String(ev("__TEST_CONTENT.listeningPlus[7] && __TEST_CONTENT.listeningPlus[7].topic")));
check("A7 'chi xem' 12 video (13->12 do xoa en-e1)", count(cnSrc, "Chưa lấy được phụ đề dùng được nên chỉ xem") === 12, "dem=" + count(cnSrc, "Chưa lấy được phụ đề dùng được nên chỉ xem"));

/* ================= B. TC diag schedule — sym ʃ->dʒ ================= */
// Chuẩn Mỹ: Cambridge US /ˈskedʒ.uːl/, Merriam-Webster ˈske-(ˌ)jül, Oxford NAmE /ˈskɛdʒul/.
const sch = ev("PRON_DIAG_SETS.tc.filter(function(s){return s.w==='schedule';})[0]");
check("B1 schedule sym = dʒ", sch && sch.sym === "dʒ", JSON.stringify(sch));
check("B2 schedule target.sym = dʒ (route dung)", sch && sch.target && sch.target.sym === "dʒ", JSON.stringify(sch && sch.target));
check("B3 schedule symVi mo ta /dʒ/", sch && sch.symVi.indexOf("/dʒ/") >= 0, sch && sch.symVi);
check("B4 schedule read van /ˈskedʒuːl/ (My)", sch && sch.read === "/ˈskedʒuːl/", sch && sch.read);
check("B5 20/20 mau TC sym co trong read (chuan hoa: ':'='ː', GB ɜ:/əʊ = My ɝ/oʊ); SUA 20/12 v308 Dot C: +chuan hoa ɹ->r — sym la khoa ('r'), read mang IPA (ɹ); dispSymKey('r')='ɹ' khi hien thi; giu sym 'r' thay vi doi sang 'ɹ' nhu verifier C6 (doi se pha khoa SRS/am yeu + khoa v298 + T16 v266)", ev("(function(){function n(s){return String(s).replace(/ː/g,':').replace(/ɝ/g,'ɜ:').replace(/oʊ/g,'əʊ').replace(/ɹ/g,'r');} return PRON_DIAG_SETS.tc.filter(function(s){return n(s.read).indexOf(n(s.sym))>=0;}).length;})()") === 20, "dem=" + ev("(function(){function n(s){return String(s).replace(/ː/g,':').replace(/ɝ/g,'ɜ:').replace(/oʊ/g,'əʊ').replace(/ɹ/g,'r');} return PRON_DIAG_SETS.tc.filter(function(s){return n(s.read).indexOf(n(s.sym))>=0;}).length;})()"));
check("B6 khong mau TC nao dan sang /ʃ/ nua", ev("PRON_DIAG_SETS.tc.filter(function(s){return s.sym==='ʃ';}).length") === 0, "dem=" + ev("PRON_DIAG_SETS.tc.filter(function(s){return s.sym==='ʃ';}).length"));
check("B7 nhom /dʒ/ dung 2 mau schedule,message", ev("PRON_DIAG_SETS.tc.filter(function(s){return s.sym==='dʒ';}).map(function(s){return s.w;}).join(',')") === "schedule,message", ev("PRON_DIAG_SETS.tc.filter(function(s){return s.sym==='dʒ';}).map(function(s){return s.w;}).join(',')"));

/* ================= C. TP mock PBT mẫu 53 — mô tả số liệu -다체 ================= */
const m53 = ev("TP_MOCK2_W.filter(function(x){return x.task===53;})[0]");
check("C1 mau 53 ten 'Mô tả số liệu 53'", m53 && m53.name.indexOf("Mô tả số liệu 53") === 0, m53 && m53.name);
const essay53 = m53.model.slice(m53.model.indexOf("'") + 1, m53.model.lastIndexOf("'"));
check("C2 bai mau 53 dai 200-300 chu (dem ca khoang trang)", essay53.length >= 200 && essay53.length <= 300, "len=" + essay53.length);
check("C3 nhan do dai trong model khop so do that (284)", m53.model.indexOf("(284 chữ") >= 0 && essay53.length === 284, "len=" + essay53.length);
const sens53 = essay53.split(".").map(function (s) { return s.trim(); }).filter(Boolean);
check("C4 6/6 cau -다체", sens53.length === 6 && sens53.every(function (s) { return /다$/.test(s); }), "cau=" + sens53.length);
check("C5 0 cau -습니다체 (아니다 tinh la -다체, theo ghi chu A-TP)", sens53.every(function (s) { return !/(습니다|입니다|됩니다|ㅂ니다)$/.test(s) && !(/니다$/.test(s) && !/아니다$/.test(s)); }), JSON.stringify(sens53.map(function (s) { return s.slice(-12); })));
check("C6 de co bang so lieu 4 nhom (42/31/15/12, tong 100%)", (m53.prompt.match(/\d+%/g) || []).join(",") === "42%,31%,15%,12%", (m53.prompt.match(/\d+%/g) || []).join(","));
check("C7 de yeu cau -다체 + khong dat tieu de", m53.prompt.indexOf("-다체로 쓰십시오") >= 0 && m53.prompt.indexOf("제목을 쓰지 마십시오") >= 0, m53.prompt.slice(0, 200));
check("C8 tieu chi cam neu y kien rieng", m53.criteria.indexOf("KHÔNG nêu ý kiến riêng") >= 0, m53.criteria);
check("C9 mau 53 PBT khac mau 53 IBT (khong trung lap)", ev("(function(){var a=TP_MOCK2_W.filter(function(x){return x.task===53;})[0]; var b=TP_MOCK_IBT2_W.filter(function(x){return x.task===53;})[0]; var ea=a.model.slice(a.model.indexOf(\"'\")+1,a.model.lastIndexOf(\"'\")); var eb=b.model.slice(b.model.indexOf(\"'\")+1,b.model.lastIndexOf(\"'\")); return ea!==eb;})()"));
check("C10 nhat quan TP_WRITE[53] (checklist cam y kien rieng) (SUA W1-C: 53 co 6 de — 3 cu + 3 moi, prompts.length 3->6)", ev("TP_WRITE[53].checklist[0].indexOf('không thêm ý kiến riêng')>=0 && TP_WRITE[53].prompts.length===6"));

/* ================= D. DU-ZH-06 — trạng thái đã ghi nhận (không bịa) ================= */
function zhCell(banks, level, part) {
  return ev("(function(){var n={items:0,qs:0}; " + JSON.stringify(banks) + ".forEach(function(b){(window[b]||[]).forEach(function(it){var p; try{p=zhHskPartFor('listen',it);}catch(e){p=null;} if(p&&p.stage===" + level + "&&p.part===" + part + "){n.items++; n.qs+=(it.qs||it.questions||it.items||[]).length;}});}); return n;})()");
}
const PRAC = ["ZH_LISTENING", "ZH_LISTEN_EXPAND", "ZH_LISTEN_EXPAND3", "ZH_LISTEN_EXPAND17"];
["L1P1", "L1P2", "L2P1", "L3P1"].forEach(function (k) {
  const lv = +k[1], pt = +k[3];
  const c = zhCell(PRAC, lv, pt);
  check("D1 luyen " + k + " 0 bai (da ghi nhan)", c.items === 0 && c.qs === 0, JSON.stringify(c));
});
const l1p3 = zhCell(PRAC, 1, 3), l2p2 = zhCell(PRAC, 2, 2);
check("D2 luyen L1P3 8 bai/32 cau (trac nghiem chu, khong tranh)", l1p3.items === 8 && l1p3.qs === 32, JSON.stringify(l1p3));
check("D2 luyen L2P2 8 bai/32 cau (trac nghiem chu, khong tranh)", l2p2.items === 8 && l2p2.qs === 32, JSON.stringify(l2p2));
const mockExp = { L1P1: [5, 5], L1P2: [5, 5], L1P3: [5, 5], L2P1: [10, 10], L2P2: [10, 10], L3P1: [10, 10] };
Object.keys(mockExp).forEach(function (k) {
  const lv = +k[1], pt = +k[3];
  const c = zhCell(["ZH_MOCK_LISTEN"], lv, pt);
  check("D3 mock " + k + " du so cau chuan " + mockExp[k][0] + "/" + mockExp[k][1], c.items === mockExp[k][0] && c.qs === mockExp[k][1], JSON.stringify(c));
});
check("D4 0 field anh trong toan bo Nghe ZH (luyen + mock)", ev("(function(){var n=0; ['ZH_LISTENING','ZH_LISTEN_EXPAND','ZH_LISTEN_EXPAND3','ZH_LISTEN_EXPAND17','ZH_MOCK_LISTEN'].forEach(function(b){(window[b]||[]).forEach(function(it){if(it.img||it.image||it.pic) n++; (it.qs||it.questions||it.items||[]).forEach(function(q){if(q.img||q.image||q.pic) n++;});});}); return n;})()") === 0, "dem=" + ev("(function(){var n=0; ['ZH_LISTENING','ZH_LISTEN_EXPAND','ZH_LISTEN_EXPAND3','ZH_LISTEN_EXPAND17','ZH_MOCK_LISTEN'].forEach(function(b){(window[b]||[]).forEach(function(it){if(it.img||it.image||it.pic) n++; (it.qs||it.questions||it.items||[]).forEach(function(q){if(q.img||q.image||q.pic) n++;});});}); return n;})()"));
check("D5 moi bai mock o tranh ghi ro 'dang chuyen the' (nhan trung thuc)", ev("(function(){var bad=[]; ['ZH_MOCK_LISTEN'].forEach(function(b){(window[b]||[]).forEach(function(it){var p; try{p=zhHskPartFor('listen',it);}catch(e){p=null;} if(!p) return; var k='L'+p.stage+'P'+p.part; if(['L1P1','L1P2','L1P3','L2P1','L2P2','L3P1'].indexOf(k)<0) return; if(String(it.note||'').indexOf('chuyển thể')<0) bad.push(it.id);});}); return bad;})()").length === 0, JSON.stringify(ev("(function(){var bad=[]; ['ZH_MOCK_LISTEN'].forEach(function(b){(window[b]||[]).forEach(function(it){var p; try{p=zhHskPartFor('listen',it);}catch(e){p=null;} if(!p) return; var k='L'+p.stage+'P'+p.part; if(['L1P1','L1P2','L1P3','L2P1','L2P2','L3P1'].indexOf(k)<0) return; if(String(it.note||'').indexOf('chuyển thể')<0) bad.push(it.id);});}); return bad;})()")));
check("D6 nhan phan tranh ghi 'dang chuyen the (dap an chu thay tranh)'", ev("zhHskPartLabel('listen',1,1,true)").indexOf("dạng chuyển thể") >= 0, ev("zhHskPartLabel('listen',1,1,true)"));

check("Z1 khong jsdomError (tru nhieu scrollTo cua jsdom)", jsErrs.filter(function (e) { return e.indexOf("Not implemented: Window's scrollTo") < 0; }).length === 0, jsErrs.join(" | "));
console.log("TONG " + (pass + fail) + " FAIL " + fail);
process.exit(fail ? 1 : 0);
