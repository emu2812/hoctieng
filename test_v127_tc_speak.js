/* v127: BAI NOI TOEIC — 8 bai s0-s7 (2 moi chang), luong ly thuyet -> noi theo
   mau (tang 1 SR) -> noi tu do -> tu doi chieu 4 tieu chi.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v127_tc_speak.js */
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

// ---------- (1) Du lieu: 8 bai Noi, du truong, 2 moi chang ----------
{
  const w = loadWindow({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] });
  const sp = w.eval("TC_SPEAK");
  check("TC_SPEAK co 18 bai (SUA 19/12 v308: 12->18, +6 bai s12-s17 Dot A v308)", sp && sp.length === 18, "got=" + (sp && sp.length));
  check("Moi bai du truong (title/setting/goal/chunks/lines/free/sample/tip)",
    sp.every(s => s.title && s.setting && s.goal && (s.chunks || []).length >= 3 && (s.lines || []).length >= 3 && s.free && s.free.prompt && (s.free.hints || []).length >= 2 && s.sample && s.tip),
    JSON.stringify(sp.map(s => (s.lines || []).length)));
  check("Moi cau mau co en + vi, tieng Anh khong rong",
    sp.every(s => s.lines.every(ln => ln.en && ln.en.trim() && ln.vi && ln.vi.trim())));
  check("Khong trung tieu de bai Noi (SUA 19/12 v308: 12->18 bai, da do distinct=18)", new Set(sp.map(s => s.title)).size === 18);
  const d = w.eval("({st: TC_STAGES.map(s=>s.steps.length).join(','), tot: TC_STAGES.reduce((a,s)=>a+s.steps.length,0), s: TC_STAGES.map(s=>s.steps.filter(x=>x[0]==='s').length).join(','), w: TC_STAGES.map(s=>s.steps.filter(x=>x[0]==='w').length).join(',')})");
  check("Lo trinh TC 149+306+174+192+143+148=1112 buoc (SUA 20/12 v310 F3: chang 200 +3, chang 960 +3; SUA 19/12 v308: 808->1104, 6 chang [145,306,173,192,143,145]; moi chang 3 bai Noi, Viet 7/8/8/6/6/7; chang 200 mo dau p13/p14, chang 450 p0/p4/p5; cu: 304+172+189+143=808 buoc (SUA 02/12 v273: +14 bai Viet w14-w27, 790->804; SUA 29/11 v268 V2+V3: +18 tram g22-g39 +6 bai doc r120-r125 vao lo trinh), moi chang 2 bai Noi + 2-5 buoc Phat am (450/600: 4 buoc p0+p4+p5+p8 / 5 buoc p1+p6+p7+p9+p12 — SUA 29/11 v266 W4 TC#10), Viet moi chang 8/8/6/6 (SUA 02/12 v273: +14 bai Viet w14-w27; v127; SUA v152 S15: +8 bai Viet w0-w7; SUA v167 F3: +4 buoc phat am p0-p3, 1 dau moi chang; SUA v214: +6 bai Viet w8-w13: w8-w10 chang 450, w11-w12 chang 600, w13 chang 900; SUA 20/11 v226: +29 buoc v290-v318 chang 450; SUA 22/11 v235: +14 buoc v319-v332 vao chang 450; SUA 23/11 v242: +4 buoc v374-v377 vao chang 450; SUA 29/11 v266 W4: +8 nhap vai o0-o31 + 4 phat am p4-p7); SUA 04/12 v280: buoc TC 301->304 (804->807); SUA 09/12 v287 F-D B21: +p12 topic 6 (chang 600), 807->808", d.st === "149,306,174,192,143,148" && d.tot === 1112 && d.s === "3,3,3,3,3,3" && d.w === "7,8,8,6,6,7", JSON.stringify(d));
  check("Bai Noi dung truoc kiem tra cuoi chang (s0,s1 truoc c0; s6,s7 truoc c3) (SUA 19/12 v308: chang 450/900 gio la stages[1]/[4], id kiem tra c0/c3 giu nguyen)",
    w.eval("TC_STAGES[1].steps.indexOf('s1') < TC_STAGES[1].steps.indexOf('c0') && TC_STAGES[4].steps.indexOf('s7') < TC_STAGES[4].steps.indexOf('c3')"));
  check("Chang van ket check,mock (c,m)",
    w.eval("TC_STAGES.every(s=>s.steps.slice(-2).map(x=>x[0]).join(',')==='c,m')"));
  check("tcStepMeta('s0'..'s7') tra kind speak dung bai",
    w.eval("[0,1,2,3,4,5,6,7].every(i=>{var m=tcStepMeta('s'+i);return m&&m.kind==='speak'&&m.ref===i;})"));
  check("tcNextStep van chay duoc (buoc dau p13 — buoc Phat am dau chang 200, v167 F3; SUA 19/12 v308: p0->p13 do chang 200 chen dau)", w.eval("tcNextStep() && tcNextStep().id === 'p13'"));
}

// ---------- (2) Mo bai Noi s2 di het luong (ly thuyet -> luyen tap -> xong) ----------
{
  const w = loadWindow({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] });
  w.eval("tcOpenStep('s2','practice')");
  check("Man ly thuyet bai Noi: co tinh huong + muc tieu + cum cau + nut Vao luyen tap",
    appText(w).includes("Tình huống") && appText(w).includes("Mục tiêu") && appText(w).includes("Cụm câu") && !!w.document.querySelector("#tcSpeakStart"));
  w.document.querySelector("#tcSpeakStart").click();
  const t = appText(w);
  check("Man luyen tap: co 3 muc (Noi theo mau / Noi tu do / Tu doi chieu 4 tieu chi)",
    t.includes("1. Đọc mẫu") && t.includes("Nói tự do") && t.includes("Tự đối chiếu 4 tiêu chí"));
  check("Man luyen tap: co nut Nghe toan doan + nut Doc to tung cau + nut Noi tu do",
    !!w.document.querySelector("#tcSpeakAll") && w.document.querySelectorAll("[data-tcspeakrec]").length === 1 && !!w.document.querySelector("#tcSpeakFree"));
  check("Man luyen tap: 4 tieu chi tu doi chieu hien du (troi chay, tu vung, ngu phap, phat am)",
    t.includes("trôi chảy") && t.includes("từ vựng") && t.includes("ngữ pháp") && t.includes("phát âm"));
  check("Man luyen tap: noi ro phan noi tu do khong cham diem + khong mic van hoc duoc",
    t.includes("không chấm điểm phần này") && t.includes("Không có mic vẫn học tiếp được"));
  const fin = w.document.querySelector("#tcSpeakFinish");
  check("Nut Xong tat khi chua nghe het cau mau (may khong mic van mo duoc bang cach nghe)",
    !!fin && fin.disabled === true);
  check("Nghe het cau mau mo nut Xong (nut Nghe toan doan)",
    (() => { w.document.querySelector("#tcSpeakAll").click(); return !w.document.querySelector("#tcSpeakFinish").disabled && appText(w).includes("Đã nghe: 4/4"); })());
  check("Bam Xong ghi tcDone + 10 XP",
    (() => { w.document.querySelector("#tcSpeakFinish").click(); return w.eval("!!state.tcDone['s2'] && state.xp === 10"); })());
  check("Bam Xong doi nut thanh Da xong + tat nut",
    (() => { const b = w.document.querySelector("#tcSpeakFinish"); return b && b.textContent.includes("Đã xong") && b.disabled; })());
}

// ---------- (3) Mo bai Noi chang 900 + nut loi vao loai Noi bat ----------
{
  const w = loadWindow({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] });
  w.eval("tcOpenStep('s7','practice')");
  check("Bai Noi chang 900 (s7) mo duoc: tieu de Xử lý phàn nàn",
    appText(w).includes("Xử lý phàn nàn của khách"));
  const r = w.eval("typeEntryResolve('tc','speak')");
  check("Nut loi vao loai Noi TOEIC bat (tim duoc bai s0, khong con tat)",
    r && r.status !== "missing" && r.title && r.title.indexOf("Nói") >= 0, JSON.stringify(r && { status: r.status, title: r.title }));
  const rW = w.eval("typeEntryResolve('tc','write')");
  check("Nut loi vao loai Viet TOEIC nay mo duoc (SUA v152 S15: TC da co 8 bai Viet w0-w7)",
    rW && rW.status === "open" && rW.title && rW.title.indexOf("Viết") >= 0, JSON.stringify(rW && { status: rW.status, title: rW.title }));
  const rTp = w.eval("typeEntryResolve('tp','speak')");
  check("Nut loi vao loai Noi TOPIK nay mo duoc (v136: TP da co 16 bai Noi s0-s15)",
    rTp && rTp.status === "open" && rTp.title && rTp.title.indexOf("Nói") >= 0, JSON.stringify(rTp && { status: rTp.status, title: rTp.title }));
}

// ---------- (4) EN/ZH/TP khong doi ----------
{
  const w = loadWindow({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] });
  const d = w.eval("({tp: TP_STAGES.reduce((a,s)=>a+s.steps.length,0), zhSpeak: (typeof ZH_SPEAK!=='undefined'?ZH_SPEAK.length:0), enSpeakOpen: typeEntryResolve('en','speak').status})");
  check("SUA 31/12 v332: tong buoc TP 1112->1114, lens 14,155->14,157 do +2 bai ngu phap moi A13 (g325/g326 vao chang 1); SUA 29/12 v324: tong buoc TP 1033->1112, lens 14,154,138,50,145,174,174,184->14,155,138,50,146,174,212,223 do +79 bo NIKL moi vao lo trinh; SUA 27/12 v321: tong buoc TP 1002->1033 do 31 bo NIKL vao lo trinh; TP 1001 buoc (SUA 21/12 v311: 980->981 do +v428; SUA 19/12 v308: 880->980 Dot A v308, do that TP_STAGES lens [13,153,138,50,139,168,165,175]) (v136: +16 bai Noi s0-s15, 517→533) (SỬA v172 F4: +7 buoc bien am b0-b6, 533→540) (SUA 27/11 v263: +277 g-step TP, 540→817), ZH_SPEAK + EN speaking khong doi", d.tp === 1114 /* SUA 31/12 v332: 1112->1114 do +g325/g326 A13 */ && d.zhSpeak > 0 && d.enSpeakOpen !== "missing", JSON.stringify(d));
  check("SUA 01/01 v335: TC_LISTEN 240->242 do F4 +2 hoi thoai Part 3; TC_VOCAB/LISTEN/READ/GRAMMAR so luong (LISTEN/READ/GRAMMAR khong doi; TC_VOCAB 378->381 v280) (SUA v193: GRAMMAR 32 -> 34; SUA 17/11 v213: GRAMMAR 34 -> 35, +1 muc P2-11 phan tu lam tinh tu; SUA 27/11 v262: GRAMMAR 35 -> 40, +5 muc TC-33..TC-37; SUA 20/11 v226: TC_VOCAB 290 -> 319 (+29 bo Barron's 600); SUA 22/11 v235: 319 -> 333 (+14 bo ETS/IIBC); SUA 22/11 v236: 333 -> 374 (+41 bo ETS/IIBC); SUA 23/11 v242: 374 -> 378 (+4 bo Barron's 600); SUA 04/12 v280: 378 -> 381 (+3 bo so dem); SUA 28/11 v264: TC_READ 120 -> 126, +6 bo P7 da van ban; SUA 23/12 v315 F5c: TC_READ 194->241 do +47 bai P7 da van ban)", w.eval("TC_VOCAB.length===469 && TC_LISTEN.length===242 && TC_READ.length===241 && TC_GRAMMAR.length===60 /* SUA 31/12 v332: 58->60 do +g58/g59 A13 */") /* SUA 21/12 v310: GRAMMAR 52->58 (+6 tram F3 g52-g57); SUA 19/12 v308: 381/160/130/40 -> 469/240/194/52 Dot A v308 */);
}

console.log("TONG V127 TC SPEAK: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
