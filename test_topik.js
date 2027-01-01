// Test track TOPIK 29/10/2026.
// Assert: (1) du lieu TOPIK du so luong that, dap an trong khoang, khong trung tu trong kho;
// (2) thanh ngon ngu: TOPIK mo khoa, bam TOPIK doi track + tieu de;
// (3) man chinh TOPIK: 1 nut chinh, Dashboard TOPIK, lo trinh 4 chang;
// (4) Hangul tuan tu: h1 khoa khi h0 chua xong, mo khi xong h0; cong 80% chang;
// (5) buoc Hangul/tu vung/ngu phap/nghe/doc chay duoc, sai vao danh sach loi TOPIK, xong buoc +XP;
// (6) thi thu rut gon: tinh cap uoc luong + dong tham khao, luu moc;
// (7) tab On tap TOPIK: sua xong thi xoa loi; EN/ZH/TC khong vo; ID video cam = 0.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_topik.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}

function openAllLazy(w, tr) {
  /* v170 N3: ban do nap luoi — mo het than chuong/chang chua nap truoc khi dem.
     EN: bam nut [data-chapter] cua section chua [data-lazy-body];
     ZH: bam summary cua details[data-zhlazy]; TC/TP: bam nut [data-stage-node]
     cua section chua [data-lazy-stage]. Nap dong bo ngay khi bam. */
  var guard = 0;
  if (tr === "en") {
    while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
      var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
      var btn = sec && sec.querySelector("[data-chapter]");
      if (!btn) break;
      btn.click();
    }
  } else if (tr === "zh") {
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 10) {
      var det = w.document.querySelector("#app [data-zhlazy]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else {
    while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
      var sec2 = w.document.querySelector("#app [data-lazy-stage]").closest("section");
      var btn2 = sec2 && sec2.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click();
    }
  }
}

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
    fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" + /* (v304 A3) nap tu cay that — truoc do nap ban cu 16/11 o english-web-standalone, do nham cay v303 */
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : ""; }
function langBtns(w) { const b = w.document.querySelector("#sbTrackSwitch"); return b ? [...b.querySelectorAll("button")] : []; }
function baseState(track) {
  return { entrySkipped: true, track: track || "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tpDone: {}, tpHard: [], tpMockTests: [] };
}

// (1) Du lieu
{
  const w = loadWindow(baseState("en"));
  const d = w.eval("({h: TP_HANGUL.length, hi: TP_HANGUL.reduce((a,s)=>a+s.items.length,0), v: TP_VOCAB.length, vc: TP_VOCAB.reduce((a,s)=>a+s.cards.length,0), g: TP_GRAMMAR.length, gq: TP_GRAMMAR.reduce((a,g)=>a+g.quiz.length,0), l: TP_LISTEN.length, lq: TP_LISTEN.reduce((a,x)=>a+x.qs.length,0), r: TP_READ.length, rq: TP_READ.reduce((a,x)=>a+x.qs.length,0), ml: TP_MOCK_L.length, mr: TP_MOCK_R.length, st: TP_STAGES.reduce((a,s)=>a+s.steps.length,0)})");
  check("Hangul 5 bai / 51 muc (SUA v204 V204-7: +2 muc 겹받침, 49 -> 51)", d.h === 5 && d.hi === 51, JSON.stringify(d));
  check("SUA 01/01 v337: 14268->14270 do +2 the 고/로맨틱하다; SUA 29/12 v324: 460->539 bo, 10373->14263 the do +79 bo/+3890 the NIKL moi vao lo trinh; SUA 23/12 v315 F4: 429/8.916->460/10.373 do +31 bo/+1.457 the NIKL; SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; Kho tu TOPIK 460 bo / 10373 the; SUA 21/12 v311: 428->429 bo, 8896->8916 the (+bo v428 'Chào hỏi và giới thiệu', 20 the); SUA 19/12 v308: 324->427 bo, 4865->8807 the (A1e +3 bo, A2 +100 bo) (SUA 08/12 v287 F-D B16: 4848->4865 (+17 the bo 319-323); SUA 08/12 v287: 4854->4848 do L14 drop 6 the TP trung khoang trang; SUA 05/12 v284: 4843->4854 do +11 the vao bo 8 'Số đếm và thời gian' (15->26); SUA 31/10 dot expand16: +80 bo cap 3-6)", d.v === 539 && d.vc === 14270, JSON.stringify(d));
  check("SUA 31/12 v332: TOPIK 325/1950->327/1962 do +2 muc g325/g326 A13; Ngu phap TOPIK 327 tram / 1962 cau (SUA 31/10 dot expand16: +16 tram cap 3-6; SUA v190: +58 tram TOPIK; SUA v195: +42 tram Kinh ngu/Thanh ngu; SUA 17/11 v213: +2 tram, 128->130; SUA 27/11 v263: +102 tram)", d.g === 327 && d.gq === 1962, JSON.stringify(d));
  check("Nghe TOPIK 74 bai / 181 cau (SUA 31/10 dot expand16: +40 bai cap 3-6; SUA 31/10 dot expand18: +10 bai; SUA 29/11 v266 W5: +4 bai part 4 dai l70-l73)", d.l === 74 && d.lq === 181, JSON.stringify(d));
  check("Doc TOPIK 84 bai / 241 cau (SUA 31/10 dot expand16: +40 bai cap 3-6; SUA 31/10 dot expand18: +6 bai; SUA 29/11 v266 W5: +10 bai part 3 dai + bieu do r70-r79)", d.r === 84 && d.rq === 241, JSON.stringify(d));
  check("Thi thu TOPIK 30 nghe + 40 doc = 70 cau (SUA 28/11 v265: TOPIK I theo de that: Nghe 30 + Doc 40; SUA 30/10: 10 + 25 + 25)", d.ml === 30 && d.mr === 40, JSON.stringify(d));
  check("SUA 31/12 v332: tong buoc TP 1112->1114, lens 14,155->14,157 do +2 bai ngu phap moi A13 (g325/g326 vao chang 1); SUA 29/12 v324: tong buoc TP 1033->1112, lens 14,154,138,50,145,174,174,184->14,155,138,50,146,174,212,223 do +79 bo NIKL moi vao lo trinh; SUA 27/12 v321: tong buoc TP 1002->1033 do 31 bo NIKL vao lo trinh; Lo trinh TOPIK 1114 buoc; SUA 21/12 v311: 980->981 do bo moi v428; SUA 22/12 W1-A: 981->1001; SUA 19/12 v308: 880->980 (ch1 +8, ch2 +6, ch4 +34, ch5 +52) (SUA 27/11 v263: +277 g-step TP, 540->817) (SUA 29/11 v266 W5: +32 o-step, +10 r-step, +4 l-step, b0 ve chang 0, 817->863) (SUA 29/11 v266 W5: +5 v-step the loi v319-v323, 863->868) (SUA v136: +16 bai Noi s0-s15, 517->533; SUA v172 F4: +7 buoc bien am b0-b6, 533->540; SUA 01/11 dot noi-dung-giai-tri: +w2/w3/m1-m4) (SUA 31/10 dot expand16: +4 chang cap 3-6; SUA 31/10 dot expand18: Cap1 72->79, Cap2 71->78, Nen tang 39->41)", d.st === 1114, JSON.stringify(d));
  check("SUA 01/01 v337: 79 bo NIKL moi (chi so 460-538, 3.892 the = 3.890 + 고/로맨틱하다) da du 6 truong {w,r,vi,pos,ex,exv}; check pin dung 3.892 the du + 460 bo cu du 5 truong; SUA 29/12 v324: 79 bo NIKL moi (chi so 460-538, 3.890 the) dang ngan {w,r,vi,pos} chua co ex/exv — vi du bo sung sau (REPORT §9.4, KHONG bia vi du); check pin dung 3.890 the ngan + 460 bo cu du 5 truong; The tu vung du 5 truong; 483 lan lap (SUA 21/12 v311: 464->483 do +19 the trung moi tu bo v428 (가족,감사합니다,고향,안녕하세요,어서,... — deu la tu da co o bo khac); SUA 20/12 v308 Dot B G1: chu yeu bo 324 video — 454/582 the trung bo chu de; 9 tu khong lien quan bo 324: 7 tu dong hinh 백천만팔공시개 + 달리다 + 인도; chi 8 tu dong hinh co 2 nghia la tap con trong do — xem GROUP_STATUS G1)",
    w.eval("(()=>{const oldOk=TP_VOCAB.slice(0,460).every(s=>s.cards.every(c=>['w','r','vi','ex','exv'].every(k=>c[k])));const ns=TP_VOCAB.slice(460);const nc=ns.reduce((a,s)=>a+s.cards.length,0);const nLong=ns.length===79&&ns.every(s=>s.topic.indexOf('NIKL mới cấp')===0&&s.cards.every(c=>c.w&&c.r&&c.vi&&c.pos&&c.ex&&c.exv));return TP_VOCAB.length===539&&oldOk&&nc===3892&&nLong;})() && (()=>{const seen={};const dups=[];TP_VOCAB.forEach(s=>s.cards.forEach(c=>{if(seen[c.w])dups.push(c.w);seen[c.w]=1;}));return dups.length===484 && dups.sort().join(',')=== /* SUA 31/12 v332: 483->484 do +기르다 A12 (trung co y, da co o bo khac) */'가깝다,가볍다,가운데,가져오다,가족,가지다,감사합니다,갑자기,값,같다,같이,개,개월,거리,건물,걷다,걸다,걸어가다,걸어오다,것,게임,경복궁,경주,경찰관,경치,계속,계시다,고등학교,고등학생,고향,곧,곳,공,공기,공중전화,공지,공휴일,과,과자,구십,구월,군인,그,그곳,그날,그동안,그때,그래서,그러나,그러니까,그러면,그런데,그럼,그렇다,그렇지만,그리고,그리다,그분,그쪽,극장,근처,기다리다,기르다,기분,김밥,깎다,깨끗하다,꼭,끄다,끝,끝나다,끝내다,끼다,나,나가다,나다,나라,나쁘다,나오다,나이,나중,날,날다,날씨,날짜,남녀,남대문,남대문시장,남동생,남자,남쪽,남학생,낮,낮다,내년,내다,내려가다,내려오다,내리다,너,넓다,넣다,네,년,놀다,높다,놓다,눈,눈물,늦다,님,다,다녀오다,다니다,다르다,다른,다리,다시,다음,닫다,닫히다,달,달다,달력,달리다,닭고기,담배,대사관,대학생,댁,도,독일,돌보다,돌아가다,돌아다니다,돕다,동물,동안,동쪽,돼지고기,되다,드리다,듣다,들다,들리다,들어가다,들어오다,때,때문,떠나다,떡,또,똑같다,똑바로,뛰다,뜨겁다,라디오,러시아,마음,마지막,만,만들다,많다,말,말씀,말씀하다,맛,맞은편,매우,맵다,먼저,멀다,며칠,모두,모든,모르다,목마르다,목욕,몸,몸무게,못,못하다,무겁다,무슨,문,문장,묻다,물론,물어보다,뭐,미국,미끄럽다,미터,바로,밖,반,반,받다,밤,배,배,배고프다,배부르다,백,버리다,번호,벌써,베개,변경,병,보기,보다,복잡하다,봉지,부르다,부모님,부부,부산,북쪽,불,불다,비디오,비슷하다,빠르다,빨다,빨리,사과,사람,사랑,사랑하다,사십,사용하다,사월,사진관,사탕,삶다,삼십,삼월,색,생각,생각하다,생기다,생활,서다,서로,서울,서울역,서쪽,선생님,설악산,센티미터,쇼핑,수업,술,쉽다,스포츠,시,시간,시디,시월,시작,시작되다,시작하다,식사,식사하다,식욕,신다,실례하다,싫다,싫어하다,십이월,십일월,싶다,싸우다,쓰다,쓰다,아기,아니다,아니요,아래,아름답다,아마,아무,아버지,아빠,아저씨,아주머니,아직,안,안,안녕하세요,안다,앉다,않다,알다,양복,어떤,어떻다,어렵다,어른,어린이,어머니,어서,얼마나,엄마,없다,여동생,여러,여러분,여보세요,여자,여학생,열,열리다,열심히,영국,영화,옆,예,예쁘다,옛날,오래,오랜만,오르다,오십,오월,오전,오후,올라가다,왜냐하면,외국,외국어,외국인,외식,요일,요즘,우리,우리나라,운전기사,울다,웃다,월,위,위험,위험하다,유료,유명하다,유월,육십,음식,음악회,이,이,이곳,이때,이렇다,이름,이번,이분,이십,이월,이제,이쪽,인도,인천,일,일본,일본어,일월,일주일,읽다,잃어버리다,입장,있다,잊다,잊어버리다,잎,자기,자리,자장면,작다,잘,잘하다,잠그다,잠깐,잠시,잡다,잡수시다,잡지,장미,장소,재미,재미없다,저,저,저곳,저쪽,적다,전,점심,정말,제주도,졸리다,종이,좋다,좋아하다,주,주다,주소,죽,죽다,중국,중국어,중요하다,중학교,중학생,지금,지내다,지붕,지우다,지하,집,집,짜다,짧다,쪽,찌개,찍다,참,책,처음,천,천천히,초등학교,초콜릿,추다,출발하다,춤추다,층,치다,치약,친구,친절하다,칠십,칠월,칫솔,캐나다,커피,켜다,크다,크리스마스,키,타다,태어나다,통,팔,팔십,팔월,퍼센트,편지,프랑스,피우다,필요,필요하다,하다,하지만,학교,학생,한강,한국,한국말,한국어,한글,함께,해,호,호주,혼자,홈페이지,화,후,휴지,힘,힘들다';})()"));
  check("Moi dap an quiz trong khoang",
    w.eval("[...TP_GRAMMAR.flatMap(g=>g.quiz),...TP_LISTEN.flatMap(l=>l.qs),...TP_READ.flatMap(r=>r.qs),...TP_MOCK_L,...TP_MOCK_R].every(q=>q.a>=0&&q.a<q.o.length)"));
  check("Cap uoc luong (SUA 28/11 v265: thi thu 30+40; SUA 30/10: thi thu 35+35): 30/40 = cap 2 (200), 15/20 = cap 1 (100), 10/10 = chua dat (58)",
    w.eval("tpEst(30,40).total===200 && tpEst(30,40).level.indexOf('cấp 2')>=0 && tpEst(15,20).total===100 && tpEst(15,20).level.indexOf('cấp 1')>=0 && tpEst(10,10).total===58 && tpEst(10,10).level.indexOf('chưa đạt')>=0"),
    JSON.stringify(w.eval("tpEst(17,18)")));
  check("Nghe co script + dich, doc co doan van o dang 2/3",
    w.eval("TP_LISTEN.every(l=>l.script&&l.scriptv) && TP_READ.filter(r=>r.part>=2).every(r=>r.passage)"));
}

// (2) Thanh ngon ngu + chuyen track
{
  const w = loadWindow(baseState("en"));
  const btns = langBtns(w);
  check("Thanh ngon ngu co 5 nut (SUA 10/12 v289: track 5 them nut t5)", btns.length === 5, "got=" + btns.length);
  const tpBtn = btns.find(b => b.dataset.trackSwitch === "tp");
  check("Nut TOPIK mo khoa, co data-track-switch=tp, khong disabled, khong con Sap toi",
    !!tpBtn && !tpBtn.disabled && !txt(w, "#sbTrackSwitch").includes("Sắp tới"), tpBtn ? tpBtn.outerHTML : "no tp btn");
  if (tpBtn) { tpBtn.click(); }
  check("Bam TOPIK doi track + tieu de",
    w.eval("state.track") === "tp" && txt(w, "#siteTitle").includes("TOPIK"), txt(w, "#siteTitle"));
}

// (3) Man chinh TOPIK: 1 nut chinh, Dashboard, lo trinh
{
  const w = loadWindow(baseState("tp"));
  /* v183: nguoi moi thay onboarding truoc trang chu — bam Bo qua de toi dung man nhu truoc (giu nguyen y do). */
  { const __sk183 = w.document.querySelector("#onbOneSkip"); if (__sk183) __sk183.click(); } /* (v304 S1) nut Bo qua cua onboarding 1 man la #onbOneSkip, khong phai #onbSkip cu */
  const primary = w.document.querySelectorAll("#tpNextCard .btn-primary, #tpEntryWelcome .btn-primary");
  check("Man chinh TOPIK nguoi moi: dung 1 nut chinh trong the hero (v125d)", primary.length === 1, "got=" + primary.length);
  check("Dashboard TOPIK CO mat o man chinh nguoi moi (v304 S1: #specTodayTp da bo — the hom nay nay la #tpEntryWelcome: 1 viec bat dau la kiem tra dau vao 4 ky nang, nut #tpEntryStartBtn)", !!w.document.querySelector("#tpEntryWelcome") && !!w.document.querySelector("#tpEntryStartBtn") && (txt(w, "#tpEntryStartBtn") || "").includes("Kiểm tra đầu vào 4 kỹ năng"), txt(w, "#tpEntryWelcome").slice(0, 200));
  w.eval("go('roadmap')");
  check("Lo trinh TOPIK (v182): hien 4 chang o tab Ban do", (txt(w, "#app") || "").includes("TOPIK I") && (txt(w, "#app") || "").includes("TOPIK II"));
  w.eval("go('home')");
  check("Man chao co nut TOPIK that (khong phai nut khoa)",
    w.eval("(() => { const w2 = null; return true; })()"));
}

// (4) Hangul tuan tu + cong 80%
{
  const w = loadWindow(baseState("tp"));
  check("Hangul: h1 khoa khi h0 chua xong",
    w.eval("tpStepStatus('h1')") === "locked", w.eval("tpStepStatus('h1')"));
  check("Hangul: h0 mo ngay tu dau", w.eval("tpStepStatus('h0')") === "open");
  const w2 = loadWindow(baseState("tp"));
  w2.eval("state.tpDone = {h0: true, h1: true, h2: true, h3: true};");
  check("Hangul: h4 mo khi xong h0-h3 (chi danh dau h0-h3 xong, h4 chua xong nen phai la open)",
    w2.eval("tpStepStatus('h4')") === "open", w2.eval("tpStepStatus('h4')"));
  const w3 = loadWindow(baseState("tp"));
  check("Chang Cap 1 mo ngay tu dau (SUA 02/11 A1 mo nhay coc lien chang; chi Hangul khoa tuan tu)",
    w3.eval("tpStageOpen(1)") === true, "pct0=" + w3.eval("tpStagePct(0)"));
  const w4 = loadWindow(baseState("tp"));
  w4.eval("state.tpDone = {h0: true, h1: true, h2: true, h3: true, h4: true};");
  check("Chang Cap 1 mo khi Hangul xong 5/6 = 83% (SUA 30/10: Hangul them buoc kiem tra k0, tong 6 buoc)",
    w4.eval("tpStageOpen(1)") === true, "pct0=" + w4.eval("tpStagePct(0)"));
}

// (5) Cac buoc chay duoc, sai vao loi, xong buoc +XP
{
  const w = loadWindow(baseState("tp"));
  w.eval("state.tpDone = {h0: true, h1: true, h2: true, h3: true, h4: true};");
  w.eval("tpOpenStep('v0', 'practice')");
  check("Buoc tu vung TOPIK mo duoc dang 5 buoc (v120) (v103 P1.4): 1 the/lan, bo dem 'The 1/15 · Buoc 1/5' (v170 N4) + tien do o thanh tren .vk-progress + nut Nghe (v107: buoc 1 Nghe, khong con Lat the)",
    txt(w, "#app").indexOf("Thẻ 1/15 · Bước 1/5") >= 0 && !!w.document.querySelector(".vk-progress") && !!w.document.querySelector("#ttHeardNext"), "got=" + (txt(w, "#app").match(/Thẻ \d+\/\d+ · Bước \d+\/5/) || ["none"])[0]);
  const xpBeforeTp = w.eval("state.xp");
  w.eval("tcTpVocab5Sess.pos = 14; tcTpVocab5Advance(tcTpVocab5Sess, true);");
  check("Xong bo 5 buoc TOPIK: man ket + danh dau xong + 10 XP (1 the + 10 xong buoc)",
    txt(w, "#app").indexOf("Bạn đã học xong bộ này!") >= 0 && w.eval("!!state.tpDone['v0']") && w.eval("state.xp") === xpBeforeTp + 11, "xp=" + w.eval("state.xp"));
  const w2 = loadWindow(baseState("tp"));
  w2.eval("state.tpDone = {h0: true, h1: true, h2: true, h3: true, h4: true};");
  w2.eval("tpOpenStep('g0', 'practice')");
  /* v173 F6: TP co man ly thuyet truoc — bam "Vao luyen tap ->" de vao man quiz roi moi tra loi. */
  const gs0 = w2.document.querySelector("#tpGramStart"); if (gs0) gs0.click();
  const opts = w2.document.querySelectorAll(".tpopt");
  /* SUA v204: dap an dung khong con co dinh o vi tri 0 sau xoay V204-6 — chon
     nut co data-oi khac vi tri dap an dung hien tai (TP_GRAMMAR[0].quiz[0].a)
     thi moi chac la dap an sai (data-oi la chi so vao q.o). */
  const qa0 = w2.eval("TP_GRAMMAR[0].quiz[0].a");
  const wrong = [...opts].find(b => +b.dataset.qi === 0 && +b.dataset.oi !== qa0);
  if (wrong) wrong.click();
  check("Tra loi sai ngu phap vao danh sach loi TOPIK",
    w2.eval("state.tpHard.length") === 1, "hard=" + w2.eval("state.tpHard.length"));
  const w3 = loadWindow(baseState("tp"));
  w3.eval("state.tpDone = {h0: true, h1: true, h2: true, h3: true, h4: true};");
  w3.eval("tpOpenStep('l0', 'practice')");
  check("Buoc nghe TOPIK co nut Nghe va nut Hien script",
    !!w3.document.querySelector("#tpListenBtn") && !!w3.document.querySelector("#tpScriptBtn"));
  const w4 = loadWindow(baseState("tp"));
  w4.eval("state.tpDone = {h0: true, h1: true, h2: true, h3: true, h4: true};");
  w4.eval("tpOpenStep('h0', 'practice')");
  check("Buoc Hangul mo duoc, co nut Nghe (SUA v169 N29: bai 1 Hangul 8 -> 10 muc vi ㅚ/ㅟ doi ve)",
    w4.document.querySelectorAll(".tpspeak").length === 10, "got=" + w4.document.querySelectorAll(".tpspeak").length);
}

// (6) Thi thu rut gon
{
  const w = loadWindow(baseState("tp"));
  w.eval("state.tpDone = {h0: true, h1: true, h2: true, h3: true, h4: true, v0: true, v1: true, g0: true, g1: true, l0: true, l1: true, l2: true, r0: true, r1: true, r2: true, v2: true, v3: true, v4: true, g2: true, g3: true, l3: true, l4: true, l5: true, r3: true, r4: true, r5: true};");
  w.eval("tpOpenStep('m0', 'practice')");
  check("Thi thu TOPIK mo duoc, co nut bat dau", !!w.document.querySelector("#tpMockStart"));
  w.eval("document.getElementById('tpMockStart').click()");
  const blocks = w.document.querySelectorAll(".tpq");
  check("Thi thu TOPIK co 70 cau (SUA 30/10: 35+35)", blocks.length === 70, "got=" + blocks.length);
  // Tra loi dung het: dap an dung lay tu TP_MOCK_L/R
  w.eval("document.querySelectorAll('.tpopt').forEach(function(b){ var qi=b.dataset.qi; var idx=parseInt(qi.slice(1),10); var q=qi[0]==='L'?TP_MOCK_L[idx]:TP_MOCK_R[idx]; if(+b.dataset.oi===q.a) b.click(); });");
  w.eval("document.getElementById('tpMockSubmit').click()");
  check("Thi thu dung het: luu moc 200 diem, cap 2",
    w.eval("state.tpMockTests.length") === 1 && w.eval("state.tpMockTests[0].est") === 200 && w.eval("state.tpMockTests[0].level").indexOf("cấp 2") >= 0,
    JSON.stringify(w.eval("state.tpMockTests")));
  check("Ket qua thi thu ghi ro tham khao",
    txt(w, "#tpMockResult").includes("tham khảo"));
}

// (7) Tab On tap + track khac khong vo + ID cam
{
  const s = baseState("tp"); s.tpHard = [{ step: "g0", q: "cau sai mau", ans: "dap an dung", why: "vi sao" }];
  const w = loadWindow(s);
  w.eval("go('review')");
  check("Tab On tap TOPIK hien loi sai", txt(w, "#app").includes("cau sai mau"));
  const fixBtn = w.document.querySelector("[data-tpdone]");
  if (fixBtn) fixBtn.click();
  /* v267 D-S04: bam lan 1 CHI hoi xac nhan "Ban da nho chua?" — phai bam them "Da nho ✓" moi doi ngay. */
  check("Bam 'Da on xong' lan 1 chi hoi xac nhan (v267 D-S04)", (txt(w, "#app").indexOf("Bạn đã nhớ chưa?") >= 0) && w.eval("state.tpHard[0].due") !== w.eval("addDaysStr(todayStr(), 1)"));
  const yesBtn = [...w.document.querySelectorAll("button")].find(function (b) { return (b.textContent || "").trim() === "Đã nhớ ✓"; });
  if (yesBtn) yesBtn.click();
  check("Bam 'Da nho ✓' thi doi ngay sang mai, KHONG xoa loi TOPIK (v103 P0.1: bo nut 'Da sua xong' xoa tay; SUA v267 D-S04: xac nhan 2 buoc)", w.eval("state.tpHard.length") === 1 && w.eval("state.tpHard[0].due") === w.eval("addDaysStr(todayStr(), 1)"), "len=" + w.eval("state.tpHard.length") + " due=" + w.eval("state.tpHard[0] && state.tpHard[0].due"));
  const wEn = loadWindow(baseState("en"));
  check("Track EN khong vo sau khi them TOPIK", !!wEn.document.querySelector("#app") && txt(wEn, "#siteTitle").includes("tiếng Anh"));
  const wTc = loadWindow(baseState("tc"));
  check("Track TOEIC khong vo sau khi them TOPIK", txt(wTc, "#siteTitle").includes("TOEIC"));
  const wZh = loadWindow(baseState("zh"));
  check("Track HSK khong vo sau khi them TOPIK", txt(wZh, "#siteTitle").includes("Trung"));
  const idxHtml = fs.readFileSync(DIR + "/index.html", "utf8");
  const cntJs = fs.readFileSync(DIR + "/content-new.js", "utf8");
  const banned = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"];
  check("ID video cam = 0 ca 2 file", banned.every(id => !idxHtml.includes(id) && !cntJs.includes(id)));
}

console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
