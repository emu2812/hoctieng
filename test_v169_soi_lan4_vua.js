/* Probe v169 — soi lan 4, 26 loi VUA (N22-N45, N50, N71, N77).
   Duong nguoi dung that o moi noi lam duoc: mo man that (openLesson /
   bam nut lo trinh that), bam nut dap an that THEO CHU (khong bam theo
   chi so — dap an da xao tron), doc text THAT tren man hinh.
   Chi 3 cho dung doc ham truc tiep (khong co mat hien thi don le):
   (a) N34: elsaSoundVerdict — chuoi guide chinh la chuoi man chi tiet am
       tiet hien (verdict.guide.join); (b) N37: sylGuessWeak — chuoi suy
       luan man chi tiet am tiet hien; (c) N45-phu: doi chieu speak voi
       examples (nhung nut Nghe that thi bam that + bat utterance).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v169_soi_lan4_vua.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak(u) { w.__lastSpoken = (u && u.text) || ""; }, getVoices() { return []; } };
w.SpeechRecognition = function () {
  this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
  const self = this;
  this.start = function () {
    const tx = ((w.__diagTx || []).shift() || "");
    setTimeout(function () { if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] }); }, 0);
  };
};
/* Bat cau doc ra khi bam nut Nghe (zhSpeak dung SpeechSynthesisUtterance). */
w.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = ""; this.rate = 1; };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;"); }
catch (e) { evalOk = false; evalErr = e.message; }

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
const d = w.document;
const app = d.querySelector("#app");
function q(s, root) { return (root || d).querySelector(s); }
function qa(s, root) { return Array.prototype.slice.call((root || d).querySelectorAll(s)); }
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function appText() { return norm(app ? app.textContent : ""); }
function appHTML() { return app ? app.innerHTML : ""; }
async function switchTrack(t) {
  try { w.eval("curLesson = null; render();"); } catch (e) {}
  await sleep(60);
  const sw = d.querySelector('[data-track-switch="' + t + '"]');
  if (sw) sw.click();
  await sleep(80);
}
function clickBtnByText(root, text) {
  const btns = qa("button", root);
  for (let i = 0; i < btns.length; i++) if (norm(btns[i].textContent) === text) { btns[i].click(); return true; }
  return false;
}
/* Khoi quiz TC/TP: tim block co cau hoi chua `frag`, bam dap an co text `opt`, tra text phan hoi (.tcwhy/.tpwhy). */
async function answerTcTp(kind, frag, opt) {
  const cls = kind === "tc" ? ".tcq" : ".tpq";
  const whyCls = kind === "tc" ? ".tcwhy" : ".tpwhy";
  const blocks = qa(cls);
  for (let i = 0; i < blocks.length; i++) {
    if (norm(blocks[i].textContent).indexOf(frag) < 0) continue;
    const ok = clickBtnByText(blocks[i], opt);
    if (!ok) return "NO_BTN:" + opt;
    await sleep(60);
    const why = blocks[i].querySelector(whyCls);
    return why ? norm(why.textContent) : "NO_WHY";
  }
  return "NO_BLOCK:" + frag;
}
async function openTcTpStep(kind, id, frag) {
  const attr = kind === "tc" ? "data-tcstep" : "data-tpstep";
  const btn = d.querySelector("[" + attr + "=\"" + id + "\"]");
  if (btn) { btn.click(); await sleep(80); }
  if (appText().indexOf(frag) < 0) {
    ev((kind === "tc" ? "tcOpenStep" : "tpOpenStep") + "('" + id + "','roadmap')");
    await sleep(80);
  }
  if (appText().indexOf(frag) < 0) {
    const go = qa("button").find(function (b) { return norm(b.textContent) === "Vào luyện tập →"; });
    if (go) { go.click(); await sleep(80); }
  }
  return appText().indexOf(frag) >= 0;
}
/* Di 1 luot entry/quiz: bam dap an dung THEO CHU, ghi vi tri hien thi cua dap an dung moi cau.
   Tra { pos: [vi tri], score, total }. */
async function walkEntryOnce(openCode, startBtnId, qsVar, optSel, nextSel) {
  ev(openCode); await sleep(80);
  const go = startBtnId ? q("#" + startBtnId) : null;
  if (go) { go.click(); await sleep(80); }
  const qs = ev(qsVar);
  const pos = [];
  let qi = 0, guard = 0;
  while (qi < qs.length && guard++ < qs.length + 2) {
    const qq0 = qs[qi];
    const qq = { q: qq0.q, o: qq0.o || qq0.options || null, a: qq0.a }; /* giong normSkillQ: trial dung 'options' */
    if (!qq.o) { pos.push(-1); break; }
    const btns = qa(optSel);
    if (!btns.length) break;
    let p = -1;
    for (let i = 0; i < btns.length; i++) if (norm(btns[i].textContent) === norm(qq.o[qq.a])) { p = i; break; }
    pos.push(p);
    if (p < 0) return { pos: pos, score: -1, total: qs.length, err: "NO_CORRECT_BTN q" + qi };
    btns[p].click(); await sleep(70);
    const nx = q(nextSel);
    if (nx) { nx.click(); await sleep(70); } else break;
    qi++;
  }
  await sleep(60);
  const t = appText();
  const m = t.match(/Bạn đúng (\d+)\/(\d+) câu/) || t.match(/Kết quả: (\d+)\/(\d+) câu đúng ngay lần đầu/);
  return { pos: pos, score: m ? +m[1] : -1, total: qs.length, tail: t.slice(0, 120) };
}
function countChanged(a, b) {
  let c = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i] && a[i] >= 0 && b[i] >= 0) c++;
  return c;
}
function distinctPos(a) { return new Set(a.filter(function (x) { return x >= 0; })).size; }

(async function () {
  check("C0 app + 4 file g71 nap duoc (eval sach)", evalOk, evalErr);
  if (!evalOk) { console.log("TONG V169 SOI LAN 4 VUA: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail)); process.exit(1); }
  check("C0b cache sw.js la ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  // ================= N23 — entry TC xao tron =================
  await switchTrack("tc");
  const tc1 = await walkEntryOnce("openLesson({type:'tcEntry'})", "tcEntryGo", "TC_ENTRY_QS", "[data-tcentryq]", "#tcTpEntryNext");
  const rbTc = q("#btnRedo"); if (rbTc) { rbTc.click(); await sleep(80); }
  const tc2 = await walkEntryOnce("openLesson({type:'tcEntry'})", "tcEntryGo", "TC_ENTRY_QS", "[data-tcentryq]", "#tcTpEntryNext");
  check("N23a entry TC: bam dung theo chu ca 2 luot deu 16/16 (SUA 19/12 v308: 12 -> 16 do Đợt A them 4 cau entry TC, TC_ENTRY_QS 12->16)", tc1.score === 16 && tc2.score === 16, JSON.stringify({ s1: tc1.score, s2: tc2.score, e1: tc1.err || "", e2: tc2.err || "" }));
  check("N23b entry TC: vi tri dap an dung khong phai luc nao cung A (luot 1 dung >=2 vi tri khac nhau)", distinctPos(tc1.pos) >= 2, "pos1=" + tc1.pos.join(","));
  check("N23c entry TC: lam lai 2 lan, vi tri dap an dung doi o >=1 cau", countChanged(tc1.pos, tc2.pos) >= 1, "doi " + countChanged(tc1.pos, tc2.pos) + " cau; pos1=" + tc1.pos.join(",") + " pos2=" + tc2.pos.join(","));

  // ================= N24 — entry TP xao tron =================
  await switchTrack("tp");
  const tp1 = await walkEntryOnce("openLesson({type:'tpEntry'})", "tpEntryGo", "TP_ENTRY_QS", "[data-tcentryq]", "#tcTpEntryNext");
  const rbTp = q("#btnRedo"); if (rbTp) { rbTp.click(); await sleep(80); }
  const tp2 = await walkEntryOnce("openLesson({type:'tpEntry'})", "tpEntryGo", "TP_ENTRY_QS", "[data-tcentryq]", "#tcTpEntryNext");
  check("N24a entry TP: bam dung theo chu ca 2 luot deu 16/16", tp1.score === 16 && tp2.score === 16, JSON.stringify({ s1: tp1.score, s2: tp2.score, e1: tp1.err || "", e2: tp2.err || "" }));
  check("N24b entry TP: vi tri dap an dung khong phai luc nao cung A", distinctPos(tp1.pos) >= 2, "pos1=" + tp1.pos.join(","));
  check("N24c entry TP: lam lai 2 lan, vi tri dap an dung doi o >=1 cau", countChanged(tp1.pos, tp2.pos) >= 1, "doi " + countChanged(tp1.pos, tp2.pos) + " cau; pos1=" + tp1.pos.join(",") + " pos2=" + tp2.pos.join(","));

  // ================= N25 — entry ZH xao tron =================
  await switchTrack("zh");
  const zh1 = await walkEntryOnce("openLesson({type:'zhEntry'})", "zhEntryGo", "ZH_ENTRY_QS", "[data-zhq]", "#zhQuizNext");
  const rbZh = q("#btnRedo"); if (rbZh) { rbZh.click(); await sleep(80); }
  const zh2 = await walkEntryOnce("openLesson({type:'zhEntry'})", "zhEntryGo", "ZH_ENTRY_QS", "[data-zhq]", "#zhQuizNext");
  check("N25a entry ZH: bam dung theo chu ca 2 luot deu 16/16", zh1.score === 16 && zh2.score === 16, JSON.stringify({ s1: zh1.score, s2: zh2.score, e1: zh1.err || "", e2: zh2.err || "" }));
  check("N25b entry ZH: vi tri dap an dung khong phai luc nao cung A", distinctPos(zh1.pos) >= 2, "pos1=" + zh1.pos.join(","));
  check("N25c entry ZH: lam lai 2 lan, vi tri dap an dung doi o >=1 cau", countChanged(zh1.pos, zh2.pos) >= 1, "doi " + countChanged(zh1.pos, zh2.pos) + " cau; pos1=" + zh1.pos.join(",") + " pos2=" + zh2.pos.join(","));

  // ================= N26 — trial EN xao tron =================
  await switchTrack("en");
  const en1 = await walkEntryOnce("openLesson({type:'entryCheck'})", null, "__TEST_CONTENT.trial", "#quizBox .q-opt", "#quizNext");
  const rbEn = q("#btnRedo"); if (rbEn) { rbEn.click(); await sleep(80); }
  const en2 = await walkEntryOnce("openLesson({type:'entryCheck'})", null, "__TEST_CONTENT.trial", "#quizBox .q-opt", "#quizNext");
  check("N26a trial EN: bam dung theo chu ca 2 luot deu 16/16", en1.score === 16 && en2.score === 16, JSON.stringify({ s1: en1.score, s2: en2.score, e1: en1.err || "", e2: en2.err || "", t1: en1.tail || "" }));
  check("N26b trial EN: vi tri dap an dung khong phai luc nao cung A (9/16 o A truoc sua)", distinctPos(en1.pos) >= 2, "pos1=" + en1.pos.join(","));
  check("N26c trial EN: lam lai 2 lan, vi tri dap an dung doi o >=1 cau", countChanged(en1.pos, en2.pos) >= 1, "doi " + countChanged(en1.pos, en2.pos) + " cau; pos1=" + en1.pos.join(",") + " pos2=" + en2.pos.join(","));

  // ================= N29/N32/N33/N36 — ban do Hangul =================
  await switchTrack("tp");
  ev("openLesson({type:'tpPron'})"); await sleep(80);
  const mapHTML = appHTML();
  const g1 = mapHTML.split("<b>Nguyên âm cơ bản</b>")[1] || "";
  const g1seg = g1.split("<b>Nguyên âm đôi")[0];
  const g2 = mapHTML.split("<b>Nguyên âm đôi (có y, có w)</b>")[1] || "";
  const g2seg = g2.split("<b>Ghép")[0]; /* SUA 29/11 v266 W5: nguyen am doi doi xuong bai 4, sau no la Ghep */
  check("N29a bai 1 (nguyen am co ban) Hangul co ㅚ + ㅟ, bai 4 (nguyen am doi) khong con 2 am nay (man ban do that)", g1seg.indexOf("ㅚ") >= 0 && g1seg.indexOf("ㅟ") >= 0 && g2seg.indexOf("ㅚ") < 0 && g2seg.indexOf("ㅟ") < 0, "g1 co ㅚ=" + (g1seg.indexOf("ㅚ") >= 0) + " ㅟ=" + (g1seg.indexOf("ㅟ") >= 0) + " g2 co ㅚ=" + (g2seg.indexOf("ㅚ") >= 0) + " ㅟ=" + (g2seg.indexOf("ㅟ") >= 0));
  check("N29b so muc Hangul: bai 1 nguyen am co ban = 10, bai 2 phu am co ban = 14, bai 3 phu am cang = 5, bai 4 nguyen am doi = 11, bai 5 ghep = 11, tong van 51 (SUA 29/11 v266 W5: doi thu tu — phu am truoc nguyen am doi; SUA 09/12 v287 D-tp-49sounds: ban do 49 am, 2 bai ghep rieng)", ev("JSON.stringify(TP_HANGUL.map(function(g){return g.items.length;}))") === "[10,14,5,11,11]" && ev("TP_HANGUL.reduce((a,s)=>a+s.items.length,0)") === 51 && ev("tpPronSounds().length") === 49 && ev("tpPronAllSounds().length") === 51, JSON.stringify(ev("TP_HANGUL.map(function(g){return g.items.length;})")));
  check("N33a ban do TP co khoi 겹받침 11 to hop + quy tac 2 nhom", appText().indexOf("겹받침") >= 0 && appText().indexOf("đọc âm trái") >= 0 && appText().indexOf("đọc âm phải") >= 0, appText().slice(appText().indexOf("겹받침"), appText().indexOf("겹받침") + 120));
  check("N33b 겹받침: vi du 읽다 [익따], 앉다 [안따], 없다 [업따], 값 [갑], 밟다 đọc [밥따], 읽고 [일꼬]", ["읽다 [익따]", "앉다 [안따]", "없다 [업따]", "값 [갑]", "밟다 đọc [밥따]", "읽고 [일꼬]"].every(function (s) { return appText().indexOf(s) >= 0; }), appText().slice(appText().indexOf("ㄳ"), appText().indexOf("ㄳ") + 200));
  ev("tpPronSounds().slice(0, tpPronSounds().findIndex(function(x){return x.sym==='ㅅ';})).forEach(function(x){ state.tpPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'ㅅ' */
  ev("openLesson({type:'tpPron', sound:'ㅅ', sub:2})"); await sleep(80);
  check("N32 man am ㅅ hien [ɕ] (truoc ㅣ doc mem gan 'sh')", appText().indexOf("[ɕ]") >= 0, appText().slice(0, 200));
  ev("tpPronSounds().slice(0, tpPronSounds().findIndex(function(x){return x.sym==='ㅢ';})).forEach(function(x){ state.tpPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'ㅢ' */
  ev("openLesson({type:'tpPron', sound:'ㅢ', sub:2})"); await sleep(80);
  check("N36 man am ㅢ hien quy tac tro tu 의 doc 'ê': 나의 [나에]", appText().indexOf("나의 [나에]") >= 0, appText().slice(0, 200));

  // ================= N30/N31 — mo ta /l/ va /ŋ/ EN =================
  await switchTrack("en");
  ev("phAllOrder().slice(0, phAllOrder().indexOf('l')).forEach(function(s){ state.phDone[s] = true; })"); /* SUA v211: mo khoa cac am truoc 'l' */
  ev("openLesson({type:'pron', sound:'l', sub:2})"); await sleep(80);
  check("N30 /l/ khau hinh gon + dark l con trong du lieu (SUA 11/12 v294: man <=3 dong, E soi do phu)", appText().indexOf("Đầu lưỡi chạm nướu trên") >= 0 && ev("phEntry('l').ex").indexOf("dark l") >= 0, appText().slice(0, 300));
  ev("phAllOrder().slice(0, phAllOrder().indexOf('ŋ')).forEach(function(s){ state.phDone[s] = true; })"); /* SUA v211: mo khoa cac am truoc 'ŋ' */
  ev("openLesson({type:'pron', sound:'ŋ', sub:2})"); await sleep(80);
  check("N31 man am /ŋ/ mo ta dung: lung luoi nang cham vom mem, vom mem ha xuong de hoi qua mui", appText().indexOf("Lưng lưỡi nâng chạm vòm mềm") >= 0 && appText().indexOf("vòm mềm hạ xuống để hơi đi qua mũi") >= 0, appText().slice(0, 300));

  // ================= N35 — mo ta /s/ ZH =================
  await switchTrack("zh");
  ev("zhPronSounds().slice(0, zhPronSounds().findIndex(function(x){return x.sym==='s';})).forEach(function(x){ state.zhPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 's' */
  ev("openLesson({type:'zhPron', sound:'s', sub:2})"); await sleep(80);
  check("N35 man am /s/ ZH: dau luoi dua gan rang tren nhung khong cham, hoi xi qua khe hep", appText().indexOf("đầu lưỡi đưa gần răng trên nhưng không chạm") >= 0 && appText().indexOf("hơi xì qua khe hẹp") >= 0, appText().slice(0, 300));

  // ================= N34 — elsaSoundVerdict =================
  const v34 = ev("['h','ʊə','ə','ʒ'].map(function(s){ return elsaSoundVerdict(s,'hat',null).guide.join(' · '); })");
  check("N34a 4 am h/ʊə/ə/ʒ: 'Cach sua' khong con '[object Object]'", Array.isArray(v34) && v34.every(function (g) { return g.indexOf("[object Object]") < 0; }), JSON.stringify(v34));
  check("N34b hien dung partner: /ɔ:/ o ʊə; 'khong co /h/, /ə/, /ʒ/' o 3 am con lai", Array.isArray(v34) && v34[1].indexOf("/ɔ:/") >= 0 && v34[0].indexOf("không có /h/") >= 0 && v34[2].indexOf("không có /ə/") >= 0 && v34[3].indexOf("không có /ʒ/") >= 0, JSON.stringify(v34));

  // ================= N37 — sylGuessWeak =================
  check("N37a ship→sheep KHONG gan nham loi /ʃ/→/s/ (loi o nguyen am, chua dinh vi)", ev("sylGuessWeak('ship','sheep','en')").indexOf("/ʃ/ thành /s/") < 0 && ev("sylGuessWeak('ship','sheep','en')").indexOf("chưa rõ lệch ở âm nào") >= 0 /* SUA 12/12 v296: cau doi thuong */, ev("sylGuessWeak('ship','sheep','en')"));
  check("N37b think→tink van dinh vi dung /θ/→/t/", ev("sylGuessWeak('think','tink','en')").indexOf("/θ/ thành /t/") >= 0, ev("sylGuessWeak('think','tink','en')"));
  check("N37c ship→sip van dinh vi dung /ʃ/→/s/ (s that, khong phai s trong sh)", ev("sylGuessWeak('ship','sip','en')").indexOf("/ʃ/ thành /s/") >= 0, ev("sylGuessWeak('ship','sip','en')"));
  check("N37d sip→ship van dinh vi dung /s/→/ʃ/", ev("sylGuessWeak('sip','ship','en')").indexOf("/s/ thành /ʃ/") >= 0, ev("sylGuessWeak('sip','ship','en')"));

  // ================= N38/N43/N77 — quiz ngu phap TC =================
  await switchTrack("tc");
  const ok38 = await openTcTpStep("tc", "g8", "She told me she");
  const why38 = ok38 ? await answerTcTp("tc", "the day before", "had met") : "NO_OPEN";
  check("N38 quiz TC g8: cau 'the day before' + dap an 'had met' cham dung, why day lui thi", ok38 && why38.indexOf("had met") >= 0 && why38.indexOf("Đúng") >= 0, "open=" + ok38 + " why=" + why38);
  check("N38-guard cau cu 'yesterday' + dap an 'met' khong con trong bai g8", appText().indexOf("the client yesterday") < 0, appText().slice(0, 200));
  const ok43 = await openTcTpStep("tc", "g0", "in this office right now");
  const why43 = ok43 ? await answerTcTp("tc", "in this office right now", "is working") : "NO_OPEN";
  check("N43 quiz TC g0: 'He ___ in this office right now.' dap an 'is working' (hien tai tiep dien) (SUA 15/12 v302 TC-2: stem them 'right' — cau goc 'now' khong ro rang; AUDIT_NGU_PHAP_V302.md TC-2)", ok43 && why43.indexOf("is working") >= 0 && why43.indexOf("Đúng") >= 0, "open=" + ok43 + " why=" + why43);
  const ok77 = await openTcTpStep("tc", "g1", "The meeting ___ postponed");
  const why77 = ok77 ? await answerTcTp("tc", "The meeting ___ postponed", "was") : "NO_OPEN";
  check("N77 quiz TC g1: why viet ro 'de da cho postponed nen chi can dien was'", ok77 && why77.indexOf("đề đã cho 'postponed' nên chỉ cần điền 'was'") >= 0, "open=" + ok77 + " why=" + why77);

  // ================= N39/N44 — ngu phap TP =================
  await switchTrack("tp");
  const ok39 = await openTcTpStep("tp", "g0", "trang trọng");
  const why39a = ok39 ? await answerTcTp("tp", "Tôi là giáo viên", "저는 선생님입니다.") : "NO_OPEN";
  const why39b = ok39 ? await answerTcTp("tp", "Anh ấy là bác sĩ", "그는 의사입니다.") : "NO_OPEN";
  check("N39a quiz TP g0 Q0: hoi 'cau trang trong' + dap an 입니다 cham dung", ok39 && why39a.indexOf("Đúng") >= 0 && why39a.indexOf("trang trọng") >= 0, "open=" + ok39 + " why=" + why39a);
  check("N39b quiz TP g0 Q3: dap an 의사입니다 cham dung, why ghi ro 예요 cung dung nhung than mat", ok39 && why39b.indexOf("Đúng") >= 0 && why39b.indexOf("lịch sự thân mật") >= 0, "why=" + why39b);
  ev("tpOpenStep('g5','practice')"); await sleep(80);
  check("N44 rule TP g5 tach 3 y: 고 / 지만 / 그래서 (SUA 26/11 v256: bo noi dung 아서/어서 sai pham vi khoi muc nay — 아서/어서 hoc rieng o muc 128; pin cu khop noi dung sai)", appText().indexOf("고 nối hai việc cùng chiều") >= 0 && appText().indexOf("지만 nối hai việc trái ngược") >= 0 && appText().indexOf("그래서 đứng đầu câu sau") >= 0, appText().slice(0, 300));

  // ================= N40/N41/N45/N71 — ngu phap ZH =================
  await switchTrack("zh");
  async function walkZhGramTo(idx, targetQi) {
    ev("openLesson({type:'zhGram', idx:" + idx + "})"); await sleep(80);
    const go = q("#zhGramStart"); if (go) { go.click(); await sleep(80); }
    const qs = ev("ZH_GRAMMAR[" + idx + "].quiz");
    for (let k = 0; k < targetQi; k++) {
      const qq = qs[k];
      const btns = qa("[data-zhq]");
      let p = -1;
      for (let i = 0; i < btns.length; i++) if (norm(btns[i].textContent) === norm(qq.o[qq.a])) { p = i; break; }
      if (p < 0) return { err: "NO_BTN q" + k };
      btns[p].click(); await sleep(70);
      const nx = q("#zhQuizNext"); if (nx) { nx.click(); await sleep(70); }
    }
    return { qText: appText(), qs: qs };
  }
  const idxSuiran = ev("ZH_GRAMMAR.findIndex(function(x){return x.id==='suiran';})");
  const w40 = await walkZhGramTo(idxSuiran, 5);
  check("N40 quiz ZH suiran Q6: cau hoi moi 'nguyen nhan – ket qua (khac voi nhuong bo)'", !w40.err && w40.qText.indexOf("Cặp nào nói về nguyên nhân – kết quả (khác với nhượng bộ)?") >= 0, w40.err || w40.qText.slice(0, 200));
  {
    const qq = w40.qs[5];
    const btns = qa("[data-zhq]");
    let p = -1;
    for (let i = 0; i < btns.length; i++) if (norm(btns[i].textContent) === norm(qq.o[qq.a])) { p = i; break; }
    if (p >= 0) { btns[p].click(); await sleep(70); }
    const whyEl = q(".why.show");
    check("N40b dap an 因为…所以 cham dung", p >= 0 && whyEl && norm(whyEl.textContent).indexOf("Đúng") >= 0, whyEl ? norm(whyEl.textContent).slice(0, 160) : "NO_WHY");
  }
  const idxBi = ev("ZH_GRAMMAR.findIndex(function(x){return x.id==='s1-gram-bi';})");
  const w41 = await walkZhGramTo(idxBi, 5);
  check("N41 quiz ZH s1-gram-bi Q6: nhieu '我不比他高' da doi thanh '我比他没高'", !w41.err && w41.qText.indexOf("我比他没高") >= 0 && w41.qText.indexOf("我不比他高") < 0, w41.err || w41.qText.slice(0, 300));
  {
    const qq = w41.qs[5];
    const btns = qa("[data-zhq]");
    let p = -1;
    for (let i = 0; i < btns.length; i++) if (norm(btns[i].textContent) === norm(qq.o[qq.a])) { p = i; break; }
    if (p >= 0) { btns[p].click(); await sleep(70); }
    const whyEl = q(".why.show");
    check("N41b dap an 我没有他高 cham dung", p >= 0 && whyEl && norm(whyEl.textContent).indexOf("Đúng") >= 0, whyEl ? norm(whyEl.textContent).slice(0, 160) : "NO_WHY");
  }
  // N45 + N71: man ly thuyet 5 muc s4-* (speak + ten moi)
  const s4checks = [
    { id: "s4-suiran", title: "虽然…但是 (câu dài)", long: "昨天晚上工作到很晚", short: "虽然今天下雨，但是我们还是去公园。" },
    { id: "s4-budan", title: "不但…而且 (câu dài)", long: "每天早上跑步锻炼身体", short: null },
    { id: "s4-ruguo", title: "如果…就 (câu dài)", long: "如果你明天有时间的话", short: null },
    { id: "s4-ba", title: "把字句", long: "昨天晚上我没把作业做完", short: null },
    { id: "s4-bei", title: "被字句", long: "他的钱包去年在地铁上被小偷偷过一次", short: null }
  ];
  for (const c of s4checks) {
    const idx = ev("ZH_GRAMMAR.findIndex(function(x){return x.id==='" + c.id + "';})");
    ev("openLesson({type:'zhGram', idx:" + idx + "})"); await sleep(80);
    const t = appText();
    check("N71/N45 " + c.id + ": tieu de '" + c.title + "' + vi du dai hien tren man", t.indexOf(c.title) >= 0 && t.indexOf(c.long) >= 0, t.slice(0, 160));
    w.__lastSpoken = "";
    const gl = q("#zhGramListen");
    if (gl) { gl.click(); await sleep(120); }
    const spoken = w.__lastSpoken || "";
    check("N45 " + c.id + ": bam 🔊 Nghe doc dung cau dai dang hien (khong doc cau ngan cu)", spoken.indexOf(c.long) >= 0 && (!c.short || spoken.indexOf(c.short) < 0), "spoken=" + spoken.slice(0, 120));
  }
  const idxExp = ev("ZH_GRAMMAR.findIndex(function(x){return x.id==='exp-suiran';})");
  ev("openLesson({type:'zhGram', idx:" + idxExp + "})"); await sleep(80);
  check("N71 exp-suiran: tieu de '虽然...但是... (mở rộng)'", appText().indexOf("虽然...但是... (mở rộng)") >= 0, appText().slice(0, 120));
  const idxB2 = ev("ZH_GRAMMAR.findIndex(function(x){return x.id==='s4-budan2';})");
  ev("openLesson({type:'zhGram', idx:" + idxB2 + "})"); await sleep(80);
  check("N71 s4-budan2: tieu de '不但...而且... (mở rộng)'", appText().indexOf("不但...而且... (mở rộng)") >= 0, appText().slice(0, 120));
  check("N71-guard 3 muc goc giu ten cu (suiran/budan/ruguo khong doi)", ev("ZH_GRAMMAR.filter(function(x){return x.id==='suiran'||x.id==='budan'||x.id==='ruguo';}).every(function(x){return x.title.indexOf('(câu dài)')<0 && x.title.indexOf('(mở rộng)')<0;})"), JSON.stringify(ev("ZH_GRAMMAR.filter(function(x){return x.id==='suiran'||x.id==='budan'||x.id==='ruguo';}).map(function(x){return x.title;})")));
  check("N45-guard speak = noi cac cau examples (chi phan chu Han) o ca 5 muc", ev("['s4-suiran','s4-budan','s4-ruguo','s4-ba','s4-bei'].every(function(id){var g=ZH_GRAMMAR.filter(function(x){return x.id===id;})[0];var sp=g.examples.map(function(e){return e.split('(')[0];}).join('');return g.speak===sp;})"), JSON.stringify(ev("['s4-suiran','s4-budan','s4-ruguo','s4-ba','s4-bei'].map(function(id){var g=ZH_GRAMMAR.filter(function(x){return x.id===id;})[0];return id+': speak==examples? '+(g.speak===g.examples.map(function(e){return e.split('(')[0];}).join(''));})")));

  // ================= N42 — verdict thi thu HSK5/6 =================
  ev("openLesson({type:'zhMock', hsk:5})"); await sleep(80);
  const h5 = appText();
  check("N42a hub HSK5: tieu de 'du tong so cau — Viet P1 don gian hoa' + '✓ Đủ 100 câu' (SUA 29/11 v268 V10: 'de mau HSK 3.0' -> 'he 6 cap cu (HSK 2.0)'; SUA v214 (d): HSK5 du 100/100; SUA v213: rut gon 94/100 — thieu Nghe 5 + Viet 1); SUA 06/12 v285: tieu de hub doi theo v285 (Viet P1 don gian hoa thay cho “khac dang de that”)", h5.indexOf("Thi thử HSK5 (hệ 6 cấp cũ — HSK 2.0) (đủ tổng số câu — Viết P1 đơn giản hóa)") >= 0 && h5.indexOf("✓ Đủ 100 câu theo hệ 6 cấp cũ (HSK 2.0)") >= 0, h5.slice(0, 200));
  check("N42b hub HSK5: verdict 'du cau de goi san sang thi' + ghi ro Viet khac dang (8 sap xep + 2 viet doan ngan that ~80 chu) (SUA v214 (d): HSK5 du 100/100 nen verdict doi thanh 'du cau'; SUA v213: 'chưa đủ câu để gọi sẵn sàng thi'; SUA 03/12 v277: 'phần Viết khác dạng đề thật' -> 'Phần Viết khác dạng đề thật' do ghi chú hub HSK5 viết lại); SUA 06/12 v285: hub HSK5 viet lai mo ta Viet o v285", h5.indexOf("2 bài Viết cuối là viết đoạn văn ngắn thật") >= 0 && h5.indexOf("8 câu đầu là sắp xếp từ thành câu") >= 0 && h5.indexOf("đủ câu để gọi sẵn sàng thi") >= 0 && h5.indexOf("chưa đủ câu") < 0, h5.slice(h5.indexOf("Tỉ lệ"), h5.indexOf("Tỉ lệ") + 300));
  check("N42c hub HSK5: Viet 10/10, ghi ro Viet: 2 bai cuoi viet doan ngan that (SUA v214 (d): Viet 9->10/10; SUA 03/12 v277: 'phần Viết khác dạng đề thật' -> 'Phần Viết khác dạng đề thật' do ghi chú hub HSK5 viết lại); SUA 06/12 v285: hub HSK5 viet lai mo ta Viet o v285", h5.indexOf("Viết 10/10") >= 0 && h5.indexOf("2 bài Viết cuối là viết đoạn văn ngắn thật") >= 0, h5.slice(h5.indexOf("Viết"), h5.indexOf("Viết") + 200));
  ev("openLesson({type:'zhMock', hsk:6})"); await sleep(80);
  const h6 = appText();
  check("N42d hub HSK6: '✓ Đủ 101 câu' + 'Viết 1/1 bài tóm tắt (缩写)' (SUA 29/11 v268 V10: 'de mau HSK 3.0' -> 'he 6 cap cu (HSK 2.0)'), khong con 'thieu Nghe' (SUA v214 (d): HSK6 du 101/101; SUA v213: rut gon 90/101 — thieu Nghe 10; Viet de that la 1 bai luan); SUA 06/12 v285: HSK6 Viet doi sang dang 缩写 tom tat o v285-006", h6.indexOf("✓ Đủ 101 câu theo hệ 6 cấp cũ (HSK 2.0)") >= 0 && h6.indexOf("Viết 1/1 bài tóm tắt (缩写)") >= 0 && h6.indexOf("thiếu Nghe") < 0, h6.slice(0, 300));
  ev("openLesson({type:'zhMock', hsk:2})"); await sleep(80);
  check("N42e hub HSK2 van 'Du cau theo he 6 cap cu' (SUA 29/11 v268 V10) (khong hoi quy)", appText().indexOf("Đủ câu theo hệ 6 cấp cũ (HSK 2.0)") >= 0, appText().slice(0, 200));

  // ================= N50 — chan doan TC #6 ticket (SUA 22/11 v238: W-B viet lai 7/12 mau TC bang tu TOEIC that — tc[5] live -> ticket; "live" khong con trong bo mau) =================
  await switchTrack("tc");
  check("N50 du lieu: PRON_DIAG_SETS.tc[5] ticket vi 'vé'", ev("PRON_DIAG_SETS.tc[5].w") === "ticket" && ev("PRON_DIAG_SETS.tc[5].vi") === "vé" && ev("PRON_DIAG_SETS.tc[5].read") === "/ˈtɪkɪt/", JSON.stringify(ev("PRON_DIAG_SETS.tc[5]")));
  w.eval("openLesson({ type: 'pronDiag', track: 'tc' })"); await sleep(80);
  for (let i = 0; i < 5; i++) { const sk = q("#pdSkip"); if (!sk) break; sk.click(); await sleep(70); }
  const diagT = appText();
  check("N50 man chan doan TC mau #6: 'ticket' /ˈtɪkɪt/ nghia 'vé'", diagT.indexOf("ticket") >= 0 && diagT.indexOf("vé") >= 0 && diagT.indexOf("trực tiếp") < 0, diagT.slice(0, 200));

  console.log("TONG V169 SOI LAN 4 VUA: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail));
  process.exit(fail ? 1 : 0);
})();