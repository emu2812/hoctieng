// v284 TP fix pins (05/12/2026) — test_v284_tp_fix.js
// Pin-noi-dung cho v284-25..29, 31 + pin-kiem-chung cho v284-30/32 (khong sua code).
// Moi pin: dap an duy nhat, why trich nguyen van co trong text; pin FAIL khi dot bien.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v284_tp_fix.js
//   (mac dinh nap ~/workspace/ielts-rebuild/content-new.js;
//    de kiem ban copy khac: CN_PATH=<duong dan> node test_v284_tp_fix.js)
// tai ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const CN_PATH = process.env.CN_PATH || path.join(DIR, "content-new.js");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(CN_PATH, "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src);
  console.log("LOAD OK:", CN_PATH);
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return "ERR:" + e.message; } };
const J = o => JSON.stringify(o);

// ---------- v284-25: 11 the so thu tu ----------
const ORD = [
  { w: "셋째", r: "setjjae", vi: "thứ ba" }, { w: "넷째", r: "netjjae", vi: "thứ tư" },
  { w: "다섯째", r: "daseotjjae", vi: "thứ năm" }, { w: "여섯째", r: "yeoseotjjae", vi: "thứ sáu" },
  { w: "일곱째", r: "ilgopjjae", vi: "thứ bảy" }, { w: "여덟째", r: "yeodeoljjae", vi: "thứ tám" },
  { w: "아홉째", r: "ahopjjae", vi: "thứ chín" }, { w: "열째", r: "yeoljjae", vi: "thứ mười" },
  { w: "첫 번째", r: "cheot beonjjae", vi: "thứ nhất" },
  { w: "두 번째", r: "du beonjjae", vi: "thứ hai" },
  { w: "세 번째", r: "se beonjjae", vi: "thứ ba" },
];
const cards8 = get(`TP_VOCAB[8].cards`);
check("v284-25: topic 8 'Số đếm và thời gian' co 26 the (15 cu + 11 moi)", cards8.length === 26, "got " + cards8.length);
ORD.forEach(c => {
  const hit = cards8.filter(x => x.w === c.w);
  check("v284-25: the '" + c.w + "' co mat, r='" + c.r + "', vi='" + c.vi + "'",
    hit.length === 1 && hit[0].r === c.r && hit[0].vi === c.vi, J(hit));
  check("v284-25: the '" + c.w + "' du sau (col/use/err khong rong)",
    hit.length === 1 && hit[0].col && hit[0].use && hit[0].err, hit.length ? J(hit[0]) : "missing");
});
check("v284-25: '첫째'/'둘째' van con, khong trung the trong topic 8",
  get(`(function(){var ws=TP_VOCAB[8].cards.map(function(c){return c.w;});return ws.indexOf("첫째")>=0&&ws.indexOf("둘째")>=0&&new Set(ws).size===ws.length;})()`));
check("SUA 01/01 v337: 14268->14270 do +2 the 고/로맨틱하다; SUA 31/12 v332: 14263->14268 do +5 the moi A12 (TP); SUA 29/12 v324: TP 10373->14263 the do +3890 the NIKL moi; SUA 23/12 v315 F4: 429/8.916->460/10.373 do +31 bo/+1.457 the NIKL; SUA 21/12 v311 run13-fix: 428->429 bo, 8896->8916 the (bo moi v428 'Chao hoi va gioi thieu' 20 the, L-08 GĐ2); SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; v284-25: tong the TP 10373; SUA 19/12 v308: 4865->8807 (A1e +3 bo, A2 +100 bo) (SUA 08/12 v287 F-D B16: 4848->4865 (+17 the bo 319-323); SUA 08/12 v287: 4854->4848 do L14 drop 6 the TP trung khoang trang; goc v284: 4843 + 11)",
  get(`TP_VOCAB.reduce(function(a,t){return a+t.cards.length;},0)`) === 14270,
  "got " + get(`TP_VOCAB.reduce(function(a,t){return a+t.cards.length;},0)`));
check("v284-25: '세 번째' dung dang rut gon 세 (khong phai '셋 번째')",
  get(`TP_VOCAB[8].cards.filter(function(c){return c.w==="세 번째";})[0].err`).indexOf("셋 rút thành 세") >= 0);
check("v284-25: RR 째 dung 'jj' (am cang ㅉ trong chinh ta), QT-07",
  get(`TP_VOCAB[8].cards.filter(function(c){return c.w==="셋째";})[0].r`) === "setjjae");

// ---------- v284-26: muc in-situ DA CO (g216) — dinh chinh census, chi lam day ----------
// Census bo sot: muc rieng "Vi tri tu de hoi trong cau (dung tai cho)" da co san
// tai TP_GRAMMAR[216] (TOPIK I, trong TP_STAGES[1]); khong them muc moi.
check("SUA 31/12 v332: TP_GRAMMAR 325->327 do +2 muc g325/g326 A13; v284-26: TP_GRAMMAR 327 muc (SUA 22/12 W1-A: +20 muc L6 co dien/van chuong, 305->325)", get(`TP_GRAMMAR.length`) === 327, "got " + get(`TP_GRAMMAR.length`));
const g216 = get(`TP_GRAMMAR[216]`);
check("v284-26: g216 la muc rieng ve vi tri tu de hoi (da co san)",
  g216 && g216.name === "Vị trí từ hỏi trong câu (đứng tại chỗ)", g216 && g216.name);
check("v284-26: g216 explain neu dung vi tri (tan ngu/noi chon/chu ngu/thoi gian)",
  g216.explain.indexOf("đứng đúng vị trí của thành phần mà nó hỏi") >= 0 &&
  g216.explain.indexOf("뭐 먹어요") >= 0 && g216.explain.indexOf("어디에 가요") >= 0 &&
  g216.explain.indexOf("누가 왔어요") >= 0 && g216.explain.indexOf("언제 가요") >= 0);
check("v284-26: g216 quiz du 6 cau, dap an duy nhat",
  Array.isArray(g216.quiz) && g216.quiz.length === 6 &&
  g216.quiz.every(q => q.o[q.a] !== undefined && new Set(q.o).size === q.o.length));
check("v284-26: g216 quiz 'Muốn hỏi ai đã đến' dap an duy nhat la '누가 왔어요?'",
  g216.quiz[3].o[g216.quiz[3].a] === "누가 왔어요?", J(g216.quiz[3]));
check("v284-26: g216 duoc lam day: 누가 rut gon (khong noi 누구가)",
  g216.rule.indexOf("누구 + 가 rút thành 누가, không nói 누구가") >= 0);
check("v284-26: g216 duoc lam day: 2 tu hoi trong 1 cau '누가 뭐 시켰어요?'",
  g216.rule.indexOf("누가 뭐 시켰어요?") >= 0);
check("v284-26: g216 duoc lam day: 무엇 rut thanh 뭐 + 왜/어떻게 dung tai cho",
  g216.rule.indexOf("무엇 trong nói thường rút thành 뭐") >= 0 && g216.rule.indexOf("왜 안 왔어요?") >= 0);
check("SUA 31/12 v332: g216 108->110, chang 1 155->157 do +g325 (chen idx 15) +g326 (chen idx 75) A13; SUA 29/12 v324: g216 107->108, chang 1 154->155 do +1 bo v460 NIKL cap A vao chang 1; SUA 27/12 v321: g216 106->107, chang 1 153->154 do +1 bo NIKL A (v459); SUA 21/12 v311 run13-fix: g216 111->106 (bo v428 chen dau chang 1 + gom chum tpClusterHalf0910 xep lai thu tu trong chang), chang 1 152->153; v284-26: g216 nam trong lo trinh chang 1 (vi tri 107), chang 1 van 154 buoc; SUA 19/12 v308: vi tri 105->111, chang 1 144->152 (A1e/A2 dan xen)",
  get(`TP_STAGES[1].steps.indexOf("g216")`) === 110 && get(`TP_STAGES[1].steps.length`) === 157);
check("v284-26: chi co 1 muc 'Vị trí từ hỏi' (khong trung lap)",
  get(`TP_GRAMMAR.filter(function(g){return g.name.indexOf("Vị trí từ hỏi")===0;}).length`) === 1);
check("v284-26: tpStepMeta('g216') mo duoc bai ngu phap",
  get(`(function(){var m=tpStepMeta("g216");return m&&m.kind==="gram"&&m.ref===216;})()`));
check("v284-26: g214 (SOV) khong lech chi so sau sua", get(`TP_GRAMMAR[214].name`).indexOf("Trật tự câu SOV") === 0);

// ---------- v284-27: lam day 9 muc partial ----------
const THICK = [
  { id: 222, frag: "한, 두, 세, 네 (한 개, 두 명, 세 시, 네 살)", pos: "pos60" },
  { id: 228, frag: "어제 읽던 책", pos: "pos100/206" },
  { id: 259, frag: "어디에 가냐고 물었어요", pos: "pos152" },
  { id: 261, frag: "안녕하십니까, 저는", pos: "pos168" },
  { id: 281, frag: "좋수다", pos: "pos236/275" },
  { id: 297, frag: "갑분싸", pos: "pos274" },
];
THICK.forEach(t => {
  const g = get(`TP_GRAMMAR[${t.id}]`);
  check("v284-27 " + t.pos + " g" + t.id + ": rule co y moi '" + t.frag + "'",
    g.rule.indexOf(t.frag) >= 0);
  check("v284-27 " + t.pos + " g" + t.id + ": explain dong bo y moi",
    g.explain.indexOf(t.frag) >= 0);
  check("v284-27 g" + t.id + ": quiz van 6 cau (khong doi so luong)",
    (g.quiz || []).length === 6);
});
check("v284-27 g297: them '어쩔티비' (tu long thu 2)", get(`TP_GRAMMAR[297].rule`).indexOf("어쩔티비") >= 0);
check("v284-27 g281: them duoi -노 (경상)", get(`TP_GRAMMAR[281].rule`).indexOf("뭐 하노") >= 0);
check("v284-27 g222: gioi han 99 + so lon Han-Han", get(`TP_GRAMMAR[222].rule`).indexOf("từ 100 trở lên chỉ dùng số Hán-Hàn") >= 0);
check("v284-27 g278 (pos188): van giu trich dan long 2 tang '온대요라고 했어요'",
  get(`TP_GRAMMAR[278].rule`).indexOf("온대요") >= 0 || get(`TP_GRAMMAR[259].explain`).indexOf("온대요라고 했어요") >= 0);

// ---------- v284-28: 4 bai Doc bieu do bang bang that ----------
const charts = get(`TP_READ_V266.slice(6)`);
check("v284-28: 4 bai 'Đọc biểu đồ' trong TP_READ_V266", charts.length === 4 && charts.every(r => r.title.indexOf("Đọc biểu đồ") === 0));
const chartRows = [
  ["50대 이상 | 35분", "지식을 얻기 위해서 | 45%"],
  ["자가용 | 45% | 30%", "지하철 | 35% | 45%", "버스 | 15% | 18%"],
  ["2020년 | 2,000만 명", "2024년 | 3,100만 명"],
  ["2020년 | 1.2킬로그램 | 60%", "2024년 | 1.0킬로그램 | 70%"],
];
charts.forEach((r, i) => {
  chartRows[i].forEach(row => {
    check("v284-28 bai " + (i + 1) + ": bang co hang '" + row + "'", r.passage.indexOf(row) >= 0);
  });
  check("v284-28 bai " + (i + 1) + ": 3 cau hoi, dap an hop le",
    r.qs.length === 3 && r.qs.every(q => q.a >= 0 && q.a < q.o.length && q.why));
  // why trich nguyen van: moi manh hang bang (tach theo ", ") trong phan truoc " — " phai co trong passage
  r.qs.forEach((q, qi) => {
    const frag = q.why.split(" — ")[0];
    frag.split(", ").forEach(piece => {
      if (piece.indexOf("|") >= 0) {
        check("v284-28 bai " + (i + 1) + " Q" + (qi + 1) + ": why trich dung hang bang '" + piece + "'",
          r.passage.indexOf(piece) >= 0);
      }
    });
  });
});
check("v284-28 bai 1: khong con van xuoi '20대는 하루 평균 15분, 30대는 20분'",
  charts[0].passage.indexOf("20대는 하루 평균 15분, 30대는 20분") < 0);
check("v284-28 bai 2: khong con van xuoi '2015년에는 자가용이 45퍼센트'",
  charts[1].passage.indexOf("2015년에는 자가용이 45퍼센트") < 0);
check("v284-28 bai 3: bang cho tinh duoc tang lon nhat 2020-2021 (+400만)",
  charts[2].passage.indexOf("2021년 | 2,400만 명") >= 0 && charts[2].qs[1].o[charts[2].qs[1].a].indexOf("2020–2021") >= 0);
check("v284-28 bai 4: 80% chi la muc tieu (why Q3 noi ro)",
  charts[3].qs[2].why.indexOf("80% chỉ là mục tiêu") >= 0 && charts[3].passage.indexOf("80퍼센트까지 올리는 것을 목표로") >= 0);
check("v284-28 bai 1 Q3: van KHONG cho ti le khong doc theo tung nhom tuoi",
  charts[0].qs[2].o[charts[0].qs[2].a].indexOf("theo từng nhóm tuổi") >= 0);

// ---------- v284-29: Q25-26 Jeju -> thong bao/doc thoai ----------
const q25 = get(`TP_MOCK_L[24]`), q26 = get(`TP_MOCK_L[25]`);
check("v284-29: Q25+Q26 dung chung 1 script thong bao (khong phai hoi thoai)",
  q25.script === q26.script && q25.script.indexOf("안내 말씀드립니다") >= 0, "len=" + (q25.script || "").length);
check("v284-29: script KHONG con '여자:'/'남자:' (hoi thoai cu)",
  q25.script.indexOf("여자:") < 0 && q25.script.indexOf("남자:") < 0);
check("v284-29: script la doc thoai: lich trinh 2박 3일, 한라산, 바다, 30만 원",
  q25.script.indexOf("2박 3일") >= 0 && q25.script.indexOf("한라산") >= 0 && q25.script.indexOf("30만 원") >= 0);
check("v284-29: Q25 hoi noi dung thong bao, dap an duy nhat 'Lịch trình và cách đăng ký...'",
  q25.o[q25.a] === "Lịch trình và cách đăng ký chuyến du lịch Jeju.");
check("v284-29: Q25 why trich nguyen van '제주도 여행 안내 말씀드립니다'",
  q25.why.indexOf("제주도 여행 안내 말씀드립니다") >= 0);
check("v284-29: Q26 hoi chi phi, dap an duy nhat '30만 원.'",
  q26.o[q26.a] === "30만 원." && q26.why.indexOf("여행 비용은 한 사람당 30만 원입니다") >= 0);
check("v284-29: Q27-30 van la hoi thoai (khong dong)",
  get(`TP_MOCK_L[26].script`).indexOf("여자:") >= 0 || get(`TP_MOCK_L[26].script`).indexOf("남자:") >= 0);

// ---------- v284-30: TP_CHECK DA xao khi render (kiem chung, khong sua du lieu) ----------
check("v284-30: du lieu goc van 198/248 o A (SUA 07/12 v286: 197->198 o A, 31->30 o B — bai 7 qi 11 dap an dung doi thanh '음에도 불구하고' theo T1 §3.7 va xep o vi tri A; tong van 248; render da xao nen vi tri goc khong anh huong hien thi)",
  get(`(function(){var d={0:0,1:0,2:0,3:0};TP_CHECK.forEach(function(t){t.qs.forEach(function(q){d[q.a]++;});});return d[0]===198&&d[1]===30&&d[2]===10&&d[3]===10;})()`));
check("v284-30: tpQuizBlockHTML DUNG gameShuffle (xao that, khong phai ham rong)",
  htmlSrc.indexOf("gameShuffle(q.o.map") >= 0 && get(`typeof gameShuffle`) === "function");
check("v284-30: 2 lan render TP_CHECK cho thu tu khac nhau",
  get(`tpQuizBlockHTML(TP_CHECK[0].qs,"k",{})`) !== get(`tpQuizBlockHTML(TP_CHECK[0].qs,"k",{})`));
const dist = get(`(function(){
  var pos={0:0,1:0,2:0,3:0}, n=0;
  for(var r=0;r<100;r++){
    TP_CHECK.forEach(function(t){
      var html=tpQuizBlockHTML(t.qs,"k",{});
      var blocks=html.split('<div class="qblock tpq"').slice(1);
      blocks.forEach(function(b,qi){
        var ois=[...b.matchAll(/data-oi="(\\d)"/g)].map(function(m){return +m[1];});
        if(ois.length!==4) return;
        pos[ois.indexOf(t.qs[qi].a)]++; n++;
      });
    });
  }
  return {pos:pos,n:n};
})()`);
check("v284-30: vi tri dap an dung HIEN THI deu ~25% moi vi tri (100 lan render x 248 cau)",
  dist.n === 24800 && [0, 1, 2, 3].every(k => dist.pos[k] / dist.n > 0.20 && dist.pos[k] / dist.n < 0.30),
  J(dist));
check("v284-30: nut co data-oi==a thi text dung la dap an dung (cham van dung sau xao)",
  get(`(function(){
    var html=tpQuizBlockHTML(TP_CHECK[0].qs,"k",{});
    var blocks=html.split('<div class="qblock tpq"').slice(1);
    return blocks.every(function(b,qi){
      var q=TP_CHECK[0].qs[qi];
      var m=b.match(new RegExp('<button class="btn tpopt" data-qi="'+qi+'" data-oi="'+q.a+'">([^<]*)</button>'));
      return m && m[1]===q.o[q.a];
    });
  })()`));
check("v284-30: TP_CHECK van 248 cau, why/a hop le (khong doi du lieu)",
  get(`TP_CHECK.reduce(function(a,t){return a+t.qs.length;},0)`) === 248);

// ---------- v284-31: mau luan mock 54 <=700 chu ----------
const m54 = get(`TP_MOCK2_W[3]`);
const inner = (function () {
  const mod = m54.model;
  const i1 = mod.indexOf("'");
  const i2 = mod.lastIndexOf("'");
  return mod.slice(i1 + 1, i2);
})();
check("v284-31: bai mau 54 trong khung 600-700 chu (tinh ca khoang trang): " + inner.length,
  inner.length >= 600 && inner.length <= 700, "got " + inner.length);
check("v284-31: nhan ghi dung so chu thuc (663 chu)",
  m54.model.indexOf("Bài mẫu (663 chữ, đếm cả khoảng trắng)") === 0, m54.model.slice(0, 50));
check("v284-31: nhan cu 'khoảng 600 chữ' da het", m54.model.indexOf("khoảng 600 chữ") < 0);
check("v284-31: van viet -다 (khong co '요'/'습니다')",
  inner.indexOf("요") < 0 && inner.indexOf("습니다") < 0 && inner.slice(-1) === ".");
check("v284-31: du 3 phan (먼저/그러나/따라서 + ket 그러므로)",
  ["먼저", "그러나", "따라서", "그러므로"].every(k => inner.indexOf(k) >= 0));
check("v284-31: co ca loi va hai (thong tin + suc khoe + gia mao)",
  inner.indexOf("가짜 정보") >= 0 && inner.indexOf("건강이 나빠질") >= 0 && inner.indexOf("영상 통화") >= 0);
check("v284-31: prompt + ten van '600–700 chữ'", m54.prompt.indexOf("600–700") >= 0 && m54.name.indexOf("600–700") >= 0);

// ---------- v284-32: nhan IBT (kiem chung, KHONG sua ham) ----------
const reach1 = get(`(function(){var s={};for(var l=0;l<=26;l++)for(var r=0;r<=26;r++){s[tpEstIBT1(l,r).total]=1;}return s;})()`);
check("v284-32: IBT1 dat duoc 123/231/238, khong bao gio 121/235/236",
  reach1[123] && reach1[231] && reach1[238] && !reach1[121] && !reach1[235] && !reach1[236], J(Object.keys(reach1).map(Number).sort((a, b) => a - b).filter(x => x >= 115 && x <= 245)));
const reach2 = get(`(function(){var s={};for(var l=0;l<=30;l++)for(var r=0;r<=30;r++){s[tpEstIBT2(l,r).total]=1;}return s;})()`);
check("v284-32: IBT2 dat duoc 193/293/366, khong bao gio 191/291/361/431",
  reach2[193] && reach2[293] && reach2[366] && !reach2[191] && !reach2[291] && !reach2[361] && !reach2[431]);
check("v284-32: nhan IBT I ghi dung moc hien thi + nguong chinh thuc NIIED",
  htmlSrc.indexOf("cấp 1: 123–231, cấp 2: 238–400") >= 0 && htmlSrc.indexOf("cấp 1 ≥121, cấp 2 ≥236") >= 0);
check("v284-32: nhan IBT II ghi dung moc toi thieu + nguong /600",
  htmlSrc.indexOf("cấp tối thiểu 3 từ 193, cấp 4 từ 293, cấp 5 từ 366") >= 0 &&
  htmlSrc.indexOf("cấp 3 ≥191, cấp 4 ≥291, cấp 5 ≥361, cấp 6 ≥431") >= 0);
check("v284-32: tpLevelMinIBT dung nguong /600 (193->cap 3, 293->cap 4, 366->cap 5)",
  get(`tpLevelMinIBT(193)`).indexOf("cấp 3") >= 0 && get(`tpLevelMinIBT(293)`).indexOf("cấp 4") >= 0 && get(`tpLevelMinIBT(366)`).indexOf("cấp 5") >= 0);
check("v284-32: ham tpEstIBT1/2 KHONG doi (lam tron Math.round nhu quyet v281)",
  get(`tpEstIBT1.toString()`).indexOf("Math.round(lc / nl * 200)") >= 0 &&
  get(`tpEstIBT2.toString()`).indexOf("Math.round(lc / nl * 200)") >= 0);

console.log("TOTAL:", total, "FAIL:", fails);
process.exit(fails ? 1 : 0);
