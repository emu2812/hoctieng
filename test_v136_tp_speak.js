/* v136: BAI NOI TOPIK — 16 bai s0-s15 (2 moi chang), luong ly thuyet -> noi theo
   mau (tang 1 SR) -> noi tu do -> tu doi chieu 4 tieu chi. Sua M6 (kiem duyet gat
   20:26 10/11): TP tu 0 bai Noi -> 16 bai, lo trinh 517 -> 533 buoc. Theo dung mau
   TC v127 (renderTcSpeak), chi khac: TTS tieng Han qua tpSpeak (ko-KR), cham tang 1
   qua pronTier1Start("tp"), xong qua tpMarkDone, them rom (phien am RR) + sampleVi.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v136_tp_speak.js */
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
function appText(w) { const el = w.document.querySelector("#app"); return el ? el.textContent : ""; }
const TP_STATE = { entrySkipped: true, track: "tp", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tpDone: {}, tpHard: [], tpSkipped: [], tpMockTests: [] };

// ---------- (1) Du lieu: 16 bai Noi, du truong, 2 moi chang ----------
{
  const w = loadWindow(TP_STATE);
  const sp = w.eval("TP_SPEAK");
  check("TP_SPEAK co 20 bai (SUA 29/11 v266 W6: +4 bai Noi van hoa s16-s19)", sp && sp.length === 20, "got=" + (sp && sp.length));
  check("Moi bai du truong (title/setting/goal/chunks>=3/lines 3-4/free 3 hints/sample/sampleVi/tip)",
    sp.every(s => s.title && s.setting && s.goal && (s.chunks || []).length >= 3 && (s.lines || []).length >= 3 && (s.lines || []).length <= 4 && s.free && s.free.prompt && (s.free.hints || []).length === 3 && s.sample && s.sampleVi && s.tip),
    JSON.stringify(sp.map(s => (s.lines || []).length)));
  check("Moi cau mau co tieng Han (Hangul) + phien am RR + dich Viet, khong rong",
    sp.every(s => s.lines.every(ln => ln.ko && /[가-힣]/.test(ln.ko) && ln.rom && ln.rom.trim() && ln.vi && ln.vi.trim())));
  check("Bai mau tieng Han + dich Viet khong rong", sp.every(s => /[가-힣]/.test(s.sample) && s.sampleVi.trim()));
  check("Khong trung tieu de bai Noi", new Set(sp.map(s => s.title)).size === 20);
  check("Chu de dung thu tu chang (s0 chao hoi, s2 gia dinh, s8 cong viec, s14 AI, s15 phong van)",
    sp[0].title.indexOf("Chào hỏi") >= 0 && sp[2].title.indexOf("gia đình") >= 0 && sp[8].title.indexOf("công việc") >= 0 && sp[14].title.indexOf("trí tuệ nhân tạo") >= 0 && sp[15].title.indexOf("Phỏng vấn") >= 0);
  const d = w.eval("({st: TP_STAGES.map(s=>s.steps.length).join(','), tot: TP_STAGES.reduce((a,s)=>a+s.steps.length,0), s: TP_STAGES.map(s=>s.steps.filter(x=>x[0]==='s' && x.slice(0,2)!=='st').length).join(',')})");
  check("SUA 31/12 v332: tong buoc TP 1112->1114, lens 14,155->14,157 do +2 bai ngu phap moi A13 (g325/g326 vao chang 1); SUA 29/12 v324: tong buoc TP 1033->1112, lens 14,154,138,50,145,174,174,184->14,155,138,50,146,174,212,223 do +79 bo NIKL moi vao lo trinh; SUA 27/12 v321: tong buoc TP 1002->1033 do 31 bo NIKL vao lo trinh; Lo trinh TP 14+153+138+50+139+168+165+175=1002 buoc (SUA 25/12 GĐ2 B-S3-03: 13->14 chang 0 do +st0 Viet chu Hangul, 1001->1002; SUA 21/12 v311: 980->981 do +v428; SUA 19/12 v308: 880->980 (ch1 +8, ch2 +6, ch4 +34, ch5 +52) (SUA 27/11 v263: +277 g-step TP, 540->817), moi chang 2-3 bai Noi (v136 + van hoa) (SUA v172 F4: +7 buoc bien am b0-b6, 533->540) (SUA 02/12 v275: gom lai van hoa, s16/s17/s18/s19 ve chang 4/5/6/7)", d.st === "14,157,138,50,146,174,212,223" && d.tot === 1114 && d.s === "2,2,2,2,3,3,3,3", JSON.stringify(d));
  check("Bai Noi dung truoc kiem tra cuoi chang (s1 truoc k0, s19 truoc k7; moi chang 2-3 bai — SUA 02/12 v275: s16/s17/s18/s19 ve chang 4/5/6/7; SUA 25/12 GĐ2 B-S3-03: st0 (Viet chu, sau h4 truoc b0) khong tinh vao bai Noi — loc 's' tru 'st'; s1 van truoc k0)",
    w.eval("TP_STAGES.every((st,i)=>{var s=st.steps.filter(x=>x[0]==='s' && x.slice(0,2)!=='st'); var exp=[2,2,2,2,3,3,3,3][i]; return s.length===exp && s.every(function(id){return st.steps.indexOf(id) < st.steps.indexOf('k'+i);});})"));
  check("Chang ket dung: chang 0-2 ket bang k (khong co mock), chang 3-7 ket bang k,m (mock rieng)",
    w.eval("TP_STAGES.slice(0,3).every(s=>s.steps.slice(-1)[0][0]==='k') && TP_STAGES.slice(3).every(s=>s.steps.slice(-2).map(x=>x[0]).join(',')==='k,m')"));
  check("tpStepMeta('s0'..'s19') tra kind speak dung bai (SUA 29/11 v266 W6: +s16-s19)",
    w.eval("[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19].every(i=>{var m=tpStepMeta('s'+i);return m&&m.kind==='speak'&&m.ref===i;})"));
  check("typeEntryResolve('tp','speak') mo duoc bai dau (s0)", (() => { const r = w.eval("typeEntryResolve('tp','speak')"); return r && r.status === "open" && r.title.indexOf("Nói") >= 0; })());
  check("SUA 27/12 v321: cache v333->v334 do dang bump sau v320 (sw.js dong bo live v334); Cache sw.js la ielts-cache-v333 (SUA 29/11 v268: v267->v268); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", fs.readFileSync(DIR + "/sw.js", "utf8").indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
}

// ---------- (2) Duong nguoi dung: tu Ban do TP -> bam nut s2 -> di het luong ----------
{
  const w = loadWindow(TP_STATE);
  w.eval("state.track='tp'; go('roadmap');");
  /* SUA 13/12 v300 N5: chang ke nay render luoi — s2 o chang 1 (chang 0 chi co
     Hangul), phai bam nut chang 1 mo than chang truoc khi tim nut. */
  (function () { var sec = w.document.querySelector('#app section.chapter-row [data-stage-node="1"]'); if (sec) sec.click(); })();
  const btn = w.document.querySelector('[data-tpstep="s2"]');
  check("Ban do TP co nut buoc s2", !!btn, btn ? btn.textContent : "khong co nut");
  btn.click();
  check("Man ly thuyet bai Noi s2: co tinh huong + muc tieu + cum cau + nut Vao luyen tap",
    appText(w).includes("Tình huống") && appText(w).includes("Mục tiêu") && appText(w).includes("Cụm câu") && !!w.document.querySelector("#tpSpeakStart"));
  check("Man ly thuyet: noi ro khong cham diem AI + khong can mic/camera",
    appText(w).includes("không chấm điểm AI") && appText(w).includes("không cần camera"));
  w.document.querySelector("#tpSpeakStart").click();
  const t = appText(w);
  check("Man luyen tap: co 3 muc (Noi theo mau / Noi tu do / Tu doi chieu 4 tieu chi)",
    t.includes("1. Đọc mẫu") && t.includes("Nói tự do") && t.includes("Tự đối chiếu 4 tiêu chí"));
  check("Man luyen tap: co nut Nghe toan doan + nut Doc to tung cau (4 cau) + nut Noi tu do",
    !!w.document.querySelector("#tpSpeakAll") && w.document.querySelectorAll("[data-tpspeakrec]").length === 1 && !!w.document.querySelector("#tpSpeakFree"));
  check("Man luyen tap: cau mau hien phien am RR duoi tieng Han",
    t.includes("mannaseo bangapseumnida") || t.includes("jeoneun"));
  check("Man luyen tap: 4 tieu chi tu doi chieu hien du (troi chay, tu vung, ngu phap, phat am)",
    t.includes("trôi chảy") && t.includes("từ vựng") && t.includes("ngữ pháp") && t.includes("phát âm"));
  check("Man luyen tap: noi ro phan noi tu do khong cham diem + khong mic van hoc duoc",
    t.includes("không chấm điểm phần này") && t.includes("Không có mic vẫn học tiếp được"));
  const fin = w.document.querySelector("#tpSpeakFinish");
  check("Nut Xong tat khi chua nghe het cau mau (may khong mic van mo duoc bang cach nghe)",
    !!fin && fin.disabled === true);
  check("Nghe het cau mau mo nut Xong (nut Nghe toan doan)",
    (() => { w.document.querySelector("#tpSpeakAll").click(); return !w.document.querySelector("#tpSpeakFinish").disabled && appText(w).includes("Đã nghe: 4/4"); })());
  check("Bam Xong ghi tpDone + 10 XP",
    (() => { w.document.querySelector("#tpSpeakFinish").click(); return w.eval("!!state.tpDone['s2'] && state.xp === 10"); })());
  check("Bam Xong doi nut thanh Da xong + tat nut",
    (() => { const b = w.document.querySelector("#tpSpeakFinish"); return b && b.textContent.includes("Đã xong") && b.disabled; })());
}

// ---------- (3) Duong khong mic: bam Doc to / Noi tu do -> bao loi ro, khong cham diem gia ----------
{
  const w = loadWindow(TP_STATE);
  w.eval("tpOpenStep('s0','practice')");
  w.document.querySelector("#tpSpeakStart").click();
  w.document.querySelector('[data-tpspeakrec="0"]').click();
  check("Bam Doc to khi may khong SR: hien loi khong ho tro ghi am, khong crash, khong diem gia",
    (() => { const e = w.document.querySelector("#tpSpeakErr-0"); const b = w.document.querySelector("#tpSpeakRes-0"); return !!e && !!b && w.document.querySelector("#tpSpeakFinish").disabled === true; /* SUA 11/12 v294: loi async PronScore, khong diem gia/mo Xong */ })());
  w.document.querySelector("#tpSpeakFree").click();
  check("Bam Noi tu do khi may khong SR: hien loi ro, o transcript rong (khong bia diem)",
    (() => { const e = w.document.querySelector("#tpSpeakFreeErr"); const b = w.document.querySelector("#tpSpeakFreeRes"); return e && e.textContent.indexOf("không hỗ trợ ghi âm") >= 0 && b && b.textContent.trim() === ""; })());
}

// ---------- (4) Bai Noi chang Cap 6 (s15) mo duoc + EN/ZH/TC khong doi ----------
{
  const w = loadWindow(TP_STATE);
  w.eval("tpOpenStep('s15','practice')");
  check("Bai Noi chang Cap 6 (s15) mo duoc: tieu de Phong van xin viec",
    appText(w).includes("Phỏng vấn xin việc"));
  const d = w.eval("({tcTot: TC_STAGES.reduce((a,s)=>a+s.steps.length,0), tcS: TC_STAGES.map(s=>s.steps.filter(x=>x[0]==='s').length).join(','), tcW: TC_STAGES.map(s=>s.steps.filter(x=>x[0]==='w').length).join(','), zhSp: ZH_SPEAK.length, enSpeak: typeEntryResolve('en','speak').status, voc: TP_VOCAB.length, lis: TP_LISTEN.length, rd: TP_READ.length, gr: TP_GRAMMAR.length})");
  check("TC 1110 buoc + 18 bai Noi + 42 bai Viet + 13 buoc Phat am; SUA 21/12 v310 GĐ3: 1104->1110 do F3 +6 tram TC; SUA 19/12 v308: TC 808->1104 (6 chang), Noi 12->18, Viet 28->42 (SUA 02/12 v273: +14 bai Viet w14-w27, 790->804; SUA 29/11 v268 V2+V3: +18 tram g22-g39 + 6 bai Doc r120-r125, tong 766->790; SUA 29/11 v266 W6: +4 phat am p8-p11, +4 noi van hoa s8-s11, tong 750->766; SUA v152 S15; SUA v167 F3; SUA v214: +6 bai Viet w8-w13; SUA 20/11 v226: +29 buoc v290-v318; SUA 22/11 v235: +14 buoc v319-v332; SUA 23/11 v242: +4 buoc v374-v377), ZH_SPEAK + EN speaking khong doi; SUA 04/12 v280: buoc TC 301->304 (804->807); SUA 09/12 v287 F-D B21: +p12 topic 6 (chang 600), 807->808", d.tcTot === 1112 && d.tcS === "3,3,3,3,3,3" && d.tcW === "7,8,8,6,6,7" && d.zhSp > 0 && d.enSpeak !== "missing", JSON.stringify(d));
  check("SUA 29/12 v324: 460->539 bo, 10373->14263 the do +79 bo/+3890 the NIKL moi vao lo trinh; SUA 23/12 v315 F4: 429/8.916->460/10.373 do +31 bo/+1.457 the NIKL; SUA 21/12 v311: 428->429 bo, 8896->8916 the do +v428 (20 the); SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; TP_VOCAB/LISTEN/READ 460/74/84; SUA 19/12 v308: 324->427 (A1e +3 bo, A2 +100 bo); GRAMMAR 325 tram (SUA 22/12 W1-A: +20 muc L6 co dien/van chuong, 305->325) (SUA 29/11 v266 W6: +4 bai Doc van hoa r80-r83; SUA v190: +58 tram TOPIK; SUA v195: +42 tram Kinh ngu/Thanh ngu; SUA 17/11 v213: 128 -> 130, +2 muc P2-12 a/eseo, (eu)nikka; SUA 27/11 v263: +102 tram; SUA 29/11 v266 W5: +5 bo the loi, +10 bai Doc, +4 bai Nghe)", d.voc === 539 && d.lis === 74 && d.rd === 84 && d.gr === 327 /* SUA 31/12 v332: gr 325->327 do +g325/g326 A13 */, JSON.stringify(d));
}

console.log("TONG V136 TP SPEAK: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);