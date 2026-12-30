// Test B8 (28/10/2026): mo-dun rieng chặng 1 Trung — 1 mo-dun moi ky nang,
// chi dung tu chặng 1 + kiem tra cuoi chặng 1 tu dong co bai.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
const qa = (w, s) => [...w.document.querySelectorAll(s)];
const click = (w, s) => { const el = w.document.querySelector(s); if (el) el.click(); };
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.SpeechSynthesisUtterance = function (t) { this.text = t; };
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  /* PIN-B3 v304 S1: nut land da bo; onboarding 1 man chan tab — dat track ZH + state truc tiep. */
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.track='zh'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return { w, html };
}
function toZh(w) { click(w, '[data-track-switch="zh"]'); }

console.log("\n== B8: mo-dun rieng chặng 1 ==");
{
  const { w } = loadWindow();
  const counts = w.eval(`(function () {
    var c = {};
    [['ZH_GRAMMAR','G'],['ZH_READING','R'],['ZH_LISTENING','L'],['ZH_SPEAK','S'],['ZH_ROLE','RO'],['ZH_WRITE','W']].forEach(function (kv) {
      c[kv[1]] = (eval(kv[0]) || []).filter(function (x) { return x.stage === 1; }).length;
      c[kv[1] + 'T'] = (eval(kv[0]) || []).length;
    });
    return c;
  })()`);
  check("S1 moi ky nang chặng 1 (SUA 29/12 v327: G 48->51 do +3 muc ngu phap HSK 3.0 chang 1 (hsk25-33/34/59); SUA 21/12 v311: R 16->22 (+6 bai Doc L-08), L 13->17 (+4 bai Nghe L-08); SUA 05/12 v283: R15->16 do +1 bai Doc V13 HSK1 P3 chang 1; SUA 01/12 v270 V13: R13->15 do +2 bai tranh chuyen the chang 1) (SUA v268 L11: R12->13, S11->12, RO1->2 do +s1-cha (Doc/Noi/Nhap vai van hoa tra); SUA 29/11 v266 W1: R11->12 do +v266-s1-read-tiankong; SUA 01/11 dot noi-dung-giai-tri: G12 R11 L13 S11 RO1 W11 — them cum 7: 1G+1R+2L+1S+1W; SUA 15/11 v192: G18 = 12 cu + 6 moi; SUA 15/11 v194: G23 = 18 cu + 5 moi; SUA v218: G48 = 23 cu + 25 moi, 424 diem GF0025-2021)", counts.G === 51 && counts.R === 22 && counts.L === 17 && counts.S === 12 && counts.RO === 2 && counts.W === 11 /* SUA v268 L11: R 12->13, S 11->12, RO 1->2 (s1-cha) */, JSON.stringify(counts));
  check("SUA 30/12 v328: tong 961->1127 (R 103->161, L 131->167, S 68->90, RO 39->48, W 77->118; G 543 khong doi); S2 tong mo-dun 1127 (G543 R161 L167 S90 RO48 W118 (SUA 29/12 v327: G 428->543 do +115 muc ngu phap HSK 3.0, tong 846->961; SUA 21/12 v311: R 97->103 (+6 bai Doc L-08), L 127->131 (+4 bai Nghe L-08), tong 836->846; SUA 05/12 v284: L 125->127, tong 834->836 do +2 doan Nghe mock HSK moi (v284-hsk3-l-p3-01 + v284-hsk4-l-p1-03); SUA 05/12 v283: R 89->97, L 69->125, S 67->68, RO 38->39 do V13 + van hoa S4, tong 768->834; SUA 01/12 v270 V13: R84->89, tong 763->768; SUA v268 V13+L11: R72->84, S65->67, RO36->38) (SUA 29/11 v266 W6: +4 doc, +2 nghe, +4 noi, +4 nhap vai, +7 viet), SUA 01/11 dot noi-dung-giai-tri: +6 muc chang 1; SUA 03/11 dot (e2): G+4, W+4; SUA 15/11 v192: G65->139; SUA 15/11 v194: G139->157; SUA 17/11 v213: G157->181 do +24 muc ZH moi; SUA v214 (d): L63->67 (+4 bai Nghe mock), W65->70 (+5 bai Viet mock); SUA v218: G181->423 do +242 muc ZH moi; SUA 23/11 v244: G423->428 do +5 muc moi)", counts.GT === 543 && counts.RT === 161 && counts.LT === 167 && counts.ST === 90 && counts.ROT === 48 && counts.WT === 118 /* SUA v268 V13+L11 */, JSON.stringify(counts));
  const vocab = w.eval(`(function () {
    var cardChars = {};
    var sets = [zhSetByKey('starter')].concat(zhStageSets(1));
    sets.forEach(function (d) { (d.set.cards || []).forEach(function (c) { for (var i = 0; i < c.han.length; i++) cardChars[c.han[i]] = true; }); });
    var allowed = { /* SUA 29/12 v327: + 冬/活 (zh17g-fangwei: 北方的冬天/生活习惯), 抽/烟 (zh19g-bu-mei: 抽烟), 其/只/除/足/赛 (v218-l1-02: 其他/只有/除了/足球/比赛) — chu moi do ruleAdd/examplesAdd HSK 3.0 vao tram chang 1 */ '冬': 1, '活': 1, '抽': 1, '烟': 1, '其': 1, '只': 1, '除': 1, '足': 1, '赛': 1, '的': 1, '在': 1, '很': 1, '个': 1, '东': 1, '西': 1, '跟': 1, '想': 1, '杯': 1, '都': 1, '英': 1, '几': 1, '半': 1, '谁': 1, '怎': 1, '非': 1, '常': 1, '特': 1, '别': 1, '件': 1, '服': 1, '挺': 1, '忙': 1, '能': 1, '游': 1, '泳': 1, '帮': 1, '事': 1, '正': 1, '话': 1, '那': 1, '些': 1, '先': 1, '从': 1, '还': 1, '号': 1, '刻': 1, '差': 1, '迟': 1, '骑': 1, '惯': 1, '主': 1, '倒': 1, '种': 1, '题': 1, '片': 1, '步': 1, '安': 1, '支': 1, '应': 1, '该': 1 }; /* SUA 05/12 v283: +3 chu 支/应/该 trong bai Doc HSK1 P3 v283 (一支笔 trong bai + 应该 trong cau hoi mau cua de that); SUA 01/12 v270 V13: +3 chu trong 2 bai tranh chuyen the chang 1 (v270-s1-read-pic-1/2) — 片 (图片, mo ta tranh + cau hoi), 步 (跑步, dap an nhieu), 安 (晚安, dap an nhieu); GHI CHU (parent quyet 14:10 01/12): GIU NGUYEN 3 chu nay — 3 chu KHONG thuoc HSK1 (图片 HSK3, 跑步 HSK2, 安 ngoai HSK1) nhung duoc giu theo tien le v192/v194/v218 vi bai co day du pinyin + dich Viet toan doan + giai thich */ /* SUA v268 L11: +5 chu HSK1 trong bai doc van hoa s1-cha (习惯/主人/倒茶/很多种 + 问题 o dap an cau 5), co day du pinyin + dich Viet toan doan + giai thich trong why; theo tien le v192/v194/v218 */ /* SUA 29/11 v266: +迟/骑 — 2 chu HSK1 trong bai doc tiankong chang 1 (迟到 o cau '上学要迟到了', 骑 la dap an nhieu o cau 5), co day du pinyin + dich Viet toan doan + giai thich trong why; theo tien le v192/v194/v218 (chu HSK1 chua co the tu vung chang 1, vao hang doi dot tu vung) — KHONG xoa noi dung goc HSK1 */ /* SUA 15/11 v192: +11 chu HSK1 do 6 muc ngu phap moi chang 1 day (跟/想/都/几/半/谁/怎/杯/英/东/西) — cac chu nay chua co the tu vung chang 1 (lo hong phu tu vung, hang doi dot sau); SUA 15/11 v194: +15 chu do 5 muc ngu phap moi chang 1 day (非常/特别/挺/这件衣服/忙/能/游泳/帮/事/正在/话) — cung chua co the tu vung chang 1, vao hang doi dot tu vung; SUA 18/11 v218: +7 chu do 5 muc ngu phap moi chang 1 day (那/些 l1-02 chi thi dai tu, 先 l1-05 pho tu thoi gian, 从 l1-07 gioi tu, 还 l1-18 cau hoi 还是, 号/刻/差 l1-25 noi gio ngay) — chu cua chinh diem ngu phap, day kem pinyin/giai thich trong muc, parent quyet theo tien le v192/v194 */
    var bad = [];
    function scan(s) {
      if (!s) return;
      for (var i = 0; i < s.length; i++) { var ch = s[i]; if (/[\\u4e00-\\u9fff]/.test(ch) && !cardChars[ch] && !allowed[ch]) bad.push(ch); }
    }
    ['ZH_GRAMMAR','ZH_READING','ZH_LISTENING','ZH_SPEAK','ZH_ROLE','ZH_WRITE'].forEach(function (k) {
      (eval(k) || []).forEach(function (m) {
        if (m.stage !== 1) return;
        scan(m.text); scan(m.speak);
        (m.examples || []).forEach(scan);
        (m.lines || []).forEach(function (l) { scan(l.han); });
        (m.turns || []).forEach(function (t) { scan(t.han); });
        (m.chunks || []).forEach(scan);
        (m.questions || []).forEach(function (q) { scan(q.q); (q.o || []).forEach(scan); });
      });
    });
    return bad;
  })()`);
  check("S3 moi chu Han trong mo-dun chặng 1 deu la tu chặng 1 (SUA 29/12 v327: + 9 chu cua ruleAdd/examplesAdd HSK 3.0 vao tram chang 1; SUA 05/12 v283: + 支/应/该 cua bai Doc HSK1 P3 v283 (一支笔 + 应该 la mau cau hoi co dinh cua de that HSK1 P3); + 的/在/很/个 + 11 chu HSK1 cua muc ngu phap moi v192 + 15 chu cua muc moi v194 + 迟/骑 cua bai doc tiankong W1 + 惯/主/倒/种/题 cua bai doc van hoa s1-cha L11; SUA 21/12 v311: nhieu Q5 s1-cha 害怕/讨厌 -> 不想/不喝, chu trong bo chang 1 (想 da co trong allowed, 不/喝 da co trong the chang 1))", vocab.length === 0, vocab.join(","));
  const seq = w.eval("zhStageSeq(1).map(function (x) { return x.target.lesson.type; })");
  const cntS4 = {}; seq.forEach(t => { cntS4[t] = (cntS4[t] || 0) + 1; });
  let bestS4 = 0, runS4 = 0, prevS4 = null; seq.forEach(t => { runS4 = t === prevS4 ? runS4 + 1 : 1; prevS4 = t; if (runS4 > bestS4) bestS4 = runS4; });
  let badS4 = 0; for (let i = 0; i <= seq.length - 10; i++) { if (new Set(seq.slice(i, i + 10)).size < 2) { badS4++; } } /* SUA 16/11 v205: thiet ke lai vong pha ZH — duoi ngu phap chang 1 10 buoc -> 1, badWin 1 -> 0, maxRun 10 -> 3; gioi han biet truoc v194 da duoc sua, khong con cua 10 buoc 1 loai */
  check("S4 trinh tu chặng 1 dan xen (SUA 29/12 v327: 149->152 buoc, zhGram 48->51 do +3 muc ngu phap chang 1; SUA 21/12 v311 run14-fix huong (b) — parent quyet 12:56 21/12: buoc 4 la tu vung (starter o vi tri 3), do that probe dump-shift2.log; SUA 21/12 v311 L-10 gom chum: 138->148 buoc, Doc 16->22, Nghe 13->17, buoc 4 la ngu phap (starter o vi tri 6), doan dai nhat 2, cua 10 loai 0; SUA 19/12 v308 A1d: 136->138 buoc do +2 bai chu Han zhRad, buoc dau la Pinyin (zhPh), ke la 2 bai chu Han (zhRad), roi moi toi tu vung (starter); dan xen van tot: doan dai nhat 2, cua 10 loai 0; SUA 05/12 v283: 135->136 buoc do +1 bai Doc V13 chang 1, Doc 15->16; SUA 01/12 v270 V13: 133->135 buoc do +2 bai tranh chuyen the chang 1, Doc 13->15; SUA 01/12 v269: 132->133 buoc do +1 buoc gateway Pinyin dau chang 1; buoc dau la Pinyin (zhPh), ke la tu vung (starter); dan xen van tot: doan dai nhat 3, cua 10 loai 0) (SUA v268 L11: 129->132 buoc (+s1-cha Doc/Noi/Nhap vai), Doc 12->13, Noi 11->12, Nhap vai 1->2; SUA 29/11 v266: 127->129 buoc (+1 tiankong W1, +1 kiem tra cuoi chang W3), Doc 11->12; dan xen van tot: doan dai nhat 3, cua 10 loai 0; SUA 01/11 dot dan-xen: 14 vocab + 12 gram + 11 read + 13 listen + 11 speak + role + 11 write = 73; SUA 02/11 dot (e1): 17 vocab + 12 gram + 11 read + 13 listen + 11 speak + role + 11 write = 76, bat dau bang tu vung, doan cung loai <= 10; SUA 15/11 v192: 17 vocab + 23 gram + 11 read + 13 listen + 11 speak + role + 11 write = 87; SUA 15/11 v194: +5 muc ngu phap chang 1, duoi ngu phap 10 buoc -> badWin=1; SUA 16/11 v205: vong pha moi, duoi ngu phap -> 1 buoc, badWin -> 0, maxRun -> 3; SUA v218: 17 vocab + 48 gram + 11 read + 13 listen + 11 speak + role + 11 write = 112, duoi ngu phap 1->3, maxRun van 3, badWin van 0 — xem QUYET DINH P2 o AGENT_v218FIX_STATUS.md; SUA 18/11 v219: 31 vocab + 48 gram + 11 read + 13 listen + 11 speak + role + 11 write = 126, duoi ngu phap 3->2, maxRun van 3, badWin van 0 (do that bang probe); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 25/11 v253: chunkStretch, duoi ngu phap 2->0, maxRun van 3, badWin van 0 (do that bang probe)",
    seq.length === 152 && cntS4.zhPh === 1 && cntS4.zhRad === 2 && cntS4.zhVocab === 32 && cntS4.zhGram === 51 && cntS4.zhRead === 22 && cntS4.zhListen === 17 && cntS4.zhSpeak === 12 && cntS4.zhRole === 2 && cntS4.zhWrite === 11 && cntS4.zhStroke === 1 && cntS4.zhChapterTest === 1 /* SUA 01/12 v269: +1 gateway Pinyin */ && seq[0] === "zhPh" && seq[1] === "zhRad" && seq[2] === "zhRad" && seq[3] === "zhVocab" && bestS4 <= 3 && badS4 === 0, seq.join(",")); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
  const ct = w.eval("zhChapterTestCount(1)");
  check("S5 cong chặng 1: 151 buoc, can 121 (80%, (SUA 29/12 v327: 148->151 buoc, can 119->121 (ceil(151*0.8)=121); SUA 21/12 v311: 137->147 buoc, can 110->118 do +10 bai Doc/Nghe L-08; SUA 19/12 v308 A1d: 135->137 buoc, can 108->110 do +2 bai chu Han zhRad; SUA 05/12 v283: 134->135 buoc do +1 bai Doc V13 chang 1, can 108 khong doi (80% cua 135 = 108); SUA 01/12 v270 V13: 132->134, can 106->108 do +2 bai tranh chuyen the chang 1) (SUA 01/12 v269: 131->132, can 105->106 do +1 buoc gateway Pinyin dau chang 1; SUA v268 L11: 128->131, can 103->105; SUA 29/11 v266 W6: 127->128, can 102->103) SUA 01/11 dot noi-dung-giai-tri: 67->73, can 54->60; SUA 02/11 dot (e1): 73->76, can 60->61; SUA 15/11 v192: 76->82, can 61->66 do +6 muc ngu phap; SUA 15/11 v194: 82->88, can 66->70 do +5 muc ngu phap; SUA v218: 88->112, can 70->90 do +25 muc ngu phap; SUA 18/11 v219: 112->127, can 90->102 do +14 bo tu vung HSK1); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the)", ct.total === 151 && ct.need === 121 /* SUA 01/12 v270 V13: 132->134, can 106->108 */, JSON.stringify(ct)); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
  const parts = w.eval("zhChapterTestQuestions(1)");
  const nq = parts.reduce(function (a, p) { return a + p.qs.length; }, 0);
  check("S6 kiem tra cuoi chặng 1 co bai (10 ngu phap + 10 doc + 10 nghe = 30 cau, SUA 30/10 dot expand2: ngan hang chang 1 du)", nq === 30 && parts.length === 3, parts.map(function (p) { return p.name + ":" + p.qs.length; }).join(","));
}
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("go('roadmap')");
  /* SUA 13/12 v300 N5: nut kiem tra cuoi chang 1 o details nap luoi — mo het details data-zhlazy truoc roi moi kiem. */
  (function () { var guard = 0; while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 50) { var det = w.document.querySelector("#app [data-zhlazy]"); var sum = det && det.querySelector("summary"); if (!sum) break; sum.click(); if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle")); } })();
  check("S7 Ban do co mo-dun chặng 1 + nut kiem tra cuoi chặng 1", !!w.document.querySelector('[data-zhgram]') && !!w.document.querySelector('[data-zhchaptertest="1"]'));
  w.eval("go('practice')");
  /* SUA 13/12 v300 N4: bai doc chang 1 ('Nhà của tôi', 'Ăn tối ở nhà') o cum G3 bi park luc mo tab — mo het cum truoc roi moi doc. */
  (function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
  const body = w.document.body.textContent || "";
  check("S8 tab Luyen tap co mo-dun chặng 1", body.includes("Nhà của tôi") && body.includes("Ăn tối ở nhà"));
}

console.log("\nTỔNG: PASS " + (total - fails) + " / FAIL " + fails);
process.exit(fails ? 1 : 0);
