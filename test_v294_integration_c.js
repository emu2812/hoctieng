"use strict";
const fs=require("fs"),path=require("path");
const {load,checker,read,DIR}=require("./v294_harness.js");
const {w,doc,html,loadErr,ev}=load();const {check,done}=checker();
check("load",!loadErr,loadErr&&loadErr.stack);
// Nap du lieu tich hop vao window (jsdom khong tai script src; trinh duyet that nap luoi)
for(const f of ["pronunciada-targets.js","pron-v294-perception-en.js","pron-v294-perception-tc.js","pron-v294-perception-zh.js","pron-v294-perception-tp.js","pron-v294-suprasegmental.js"]){
  try{w.eval(read(f));}catch(e){check("eval "+f,false,e.message);}
}
// Root probe v294: trich dong Bai Noi truc tiep tu du lieu bai hoc hien hanh (khong doc scratch/extract_c.json)
const ext=JSON.parse(ev(`(function(){var en=[],tc=[],tp=[];
 window.__V294_CONTENT.speaking.forEach(function(s,idx){(s.lines||[]).forEach(function(ln,i){en.push({lessonRef:idx,lineIdx:i,text:ln.en});});});
 Object.keys(TC_SPEAK).forEach(function(ref){(TC_SPEAK[ref].lines||[]).forEach(function(ln,i){tc.push({lessonRef:ref,lineIdx:i,text:ln.en});});});
 Object.keys(TP_SPEAK).forEach(function(ref){(TP_SPEAK[ref].lines||[]).forEach(function(ln,i){tp.push({lessonRef:ref,lineIdx:i,text:ln.ko});});});
 return JSON.stringify({en:en,tc:tc,tp:tp});})()`));
const census=JSON.parse(ev(`(function(){
 var T=window.PRON_TARGETS,M=window.PRON_ALT_META;
 function cnt(pred){return Object.keys(T).filter(pred).length;}
 var out={total:Object.keys(T).length,meta:Object.keys(M).length,
  spk:{en:cnt(function(k){return k.indexOf("en:spk:")===0&&k.slice(-4)!==":alt"}),
       tc:cnt(function(k){return k.indexOf("tc:spk:")===0}),
       tp:cnt(function(k){return k.indexOf("tp:spk:")===0}),
       zh:cnt(function(k){return k.indexOf("zh:spk:")===0&&k.slice(-4)!==":alt"})},
  anchor:cnt(function(k){return k.indexOf(":anchor:")>0}),
  supra:cnt(function(k){return k.indexOf("supra:")===0}),
  zhTone:cnt(function(k){return k.indexOf("zh:tone:")===0}),
  quarantine:Object.keys(M).filter(function(k){return M[k].quarantine}).length,
  tierA:Object.keys(M).filter(function(k){return M[k].tier==="A"}).length,
  tierB:Object.keys(M).filter(function(k){return M[k].tier==="B"&&M[k].feedbackOnly}).length};
 ["en","tc"].forEach(function(tr){
   var kinds=["word","phr","sen","diag","exw","exp","exs"];
   var base=Object.keys(T).filter(function(k){var p=k.split(":");return p[0]===tr&&kinds.indexOf(p[1])>=0&&k.slice(-4)!==":alt";});
   var gate=base.filter(function(k){var m=M[k+":alt"];return T[k+":alt"]&&m&&!m.feedbackOnly&&!m.quarantine;});
   var feedback=base.filter(function(k){var m=M[k+":alt"];return T[k+":alt"]&&m&&m.feedbackOnly;});
   out[tr+"Alt"]={base:base.length,gate:gate.length,feedback:feedback.length,
     gatePct:Math.round(1000*gate.length/base.length)/10,
     gatePlusFeedbackPct:Math.round(1000*(gate.length+feedback.length)/base.length)/10};
 });
 return JSON.stringify(out);})()`));
console.log("CENSUS "+JSON.stringify(census));
check("targets 8475 key / alt meta 3035 (SUA 20/12 v308 G3b: 8393->8475 do +82 target spk moi sinh bang phones_for; 5 anchor sinh lai, meta giu 3035)",census.total===8475&&census.meta===3035,JSON.stringify(census));
check("spk EN1183 TC71 TP80 ZH358 (SUA 20/12 v308 G3b: EN 1125->1183, TC 47->71 do sinh target cho bai Noi moi Dot A: EN 168-177 + TC 12-17)",census.spk.en===1183&&census.spk.tc===71&&census.spk.tp===80&&census.spk.zh===358,JSON.stringify(census.spk));
check("anchor targets 600",census.anchor===600,census.anchor);
check("supra machine targets 20",census.supra===20,census.supra);
check("zh:tone removed 0",census.zhTone===0,census.zhTone);
check("quarantine 145 (SUA 12/12 v294 F S1: correct_v1.fail 135 + correct_v2.fail ngoai tap 10)",census.quarantine===145,census.quarantine);
check("alt tier A175 gate + B204 feedback",census.tierA===175&&census.tierB===204,JSON.stringify(census));
check("alt gate coverage EN/TC (A only) (SUA 12/12 v294 F S1: EN 151->150 do en:phr:ɜ quarantine, TC 154 giu)",census.enAlt.gate===150&&census.tcAlt.gate===154,JSON.stringify(census));
// spk text khop extract that
/* SUA 23/12 v315 F5c: 45 dong EN (cue card Speaking P2) co them parenthetical "(Thoi gian thi that: 1 phut
   chuan bi, roi noi 1-2 phut.)" o cuoi dong bai hoc, trong khi PRON_TARGETS giu text cu khong co
   parenthetical (khong sua PRON_TARGETS, khong sua lesson line) — strip dung parenthetical nay truoc
   khi so. Do that: 45/45 lech deu dang line == target + PAREN, 0 lech dang khac — tru 3 dong
   moi en:171/172/173 ma PRON_TARGETS da sinh theo dong moi (target DA co parenthetical): strip ca
   hai phia de ca 2 dang deu khop. */
const F5C_PAREN=" (Thời gian thi thật: 1 phút chuẩn bị, rồi nói 1–2 phút.)";
const normSpkText=t=>typeof t==="string"&&t.endsWith(F5C_PAREN)?t.slice(0,-F5C_PAREN.length):t;
let spkBad=0;
for(const tr of ["en","tc","tp"])for(const ln of ext[tr]){
  const t=ev(`(window.PRON_TARGETS[${JSON.stringify(tr+":spk:"+ln.lessonRef+":"+ln.lineIdx)}]||{}).text`);
  if(normSpkText(t)!==normSpkText(ln.text))spkBad++;
}
check("spk target text match lesson lines",spkBad===0,spkBad);
// anchor: cum/cau chua neo 200/200 + target text khop
const anch=JSON.parse(ev(`(function(){
 var out={};
 [["en",(typeof phOrderEn === "function" ? phOrderEn() : phAllOrder())], /* SUA 30/12 v330 PR-SYS: anchor EN duyet theo khung (mac dinh US 43 am, bo /ɒ/ nhu TC); /ɒ/ chi co o khung UK */["tc",tcPhKeys().map(tcEnKey)],["zh",zhPronSounds().map(function(e){return e.sym})],["tp",tpPronAllSounds().map(function(e){return e.sym})]].forEach(function(p){
  var r={n:p[1].length,phr:0,sen:0,tgt:0,bad:[]};
  p[1].forEach(function(sym){var d=pronFlowAnchorData(p[0],sym);
   if(pronFlowHasWord(d.phrase,d.anchor))r.phr++;else r.bad.push(sym+":phr:"+d.anchor+"/"+d.phrase);
   if(pronFlowHasWord(d.sentence,d.anchor))r.sen++;else r.bad.push(sym+":sen:"+d.anchor+"/"+d.sentence);
   [[d.wordTargetKey,d.anchor],[d.phraseTargetKey,d.phrase],[d.sentenceTargetKey,d.sentence]].forEach(function(pair){
     var t=window.PRON_TARGETS[pair[0]];if(t&&t.text===pair[1])r.tgt++;else r.bad.push(sym+":tgt:"+pair[0]);
   });
  });
  out[p[0]]=r;
 });
 return JSON.stringify(out);})()`));
console.log("ANCHOR "+JSON.stringify(anch));
for(const tr of ["en","tc","zh","tp"])check(tr+" anchor phrase/sentence/target 100%",anch[tr].phr===anch[tr].n&&anch[tr].sen===anch[tr].n&&anch[tr].tgt===3*anch[tr].n,JSON.stringify(anch[tr].bad.slice(0,5)));
// perception data + session items
const perc=JSON.parse(ev(`(function(){
 var out={};
 ["en","tc","zh","tp"].forEach(function(tr){var d=window["PRON_PERCEPTION_V294_"+tr.toUpperCase()];
  out[tr]={items:d.items.length,contrasts:d.contrasts.length};});
 out.theta=pronPercSessionItems(window.PRON_PERCEPTION_V294_EN,"en","θ",0).items.length;
 out.zhTone=pronPercSessionItems(window.PRON_PERCEPTION_V294_ZH,"zh","thanh 1",0).items.length;
 out.tpG=pronPercSessionItems(window.PRON_PERCEPTION_V294_TP,"tp","ㄱ",0).items.length;
 out.hook=PRON_FLOW_HOOKS.perception("en","θ").length;
 return JSON.stringify(out);})()`));
console.log("PERC "+JSON.stringify(perc));
check("perception 512x4/16x4 + session 8",perc.en.items===512&&perc.tc.items===512&&perc.zh.items===512&&perc.tp.items===512&&perc.theta===8&&perc.zhTone===8&&perc.tpG===8,JSON.stringify(perc));
// supra data
const supra=JSON.parse(ev(`(function(){
 var d=window.PRON_SUPRA_V294,out={topics:d.topics.length,items:0,perceive:0,produce:0,shadow:0,machine:0,shadowScoring:0,byTrack:{}};
 d.topics.forEach(function(t){out.byTrack[t.track]=(out.byTrack[t.track]||0)+1;
  t.items.forEach(function(it){out.items++;out[it.type]++;
   if(String(it.scoring).indexOf("machine")===0){out.machine++;if(!window.PRON_TARGETS["supra:"+it.id])out.machine-=100;}
   if(it.scoring==="shadow-self-compare")out.shadowScoring++;
  });});
 return JSON.stringify(out);})()`));
console.log("SUPRA "+JSON.stringify(supra));
check("supra 32/320 128/128/64 machine20",supra.topics===32&&supra.items===320&&supra.perceive===128&&supra.produce===128&&supra.shadow===64&&supra.machine===20,JSON.stringify(supra));
// alt feedback khong chan: checkContrast + render
const fb=ev(`(function(){
 var el=document.createElement("div");
 var r={scores:{total:0.9},words:[{text:"ship",prob:0.9,phones:[{ipa:"ʃ",prob:0.95},{ipa:"ɪ",prob:0.95},{ipa:"p",prob:0.95}]}],
  _contrast:{passed:true,feedback:true,altText:"sheep",targetText:"ship",reason:"nghe giong sheep",wordIdx:0,phoneIdx:1,targetIpa:"ɪ",altIpa:"iː"}};
 PronScore.renderPhonemeResult(el,r,{lang:"en"});
 return el.innerHTML;})()`);
check("feedback alt: dat + chua tinh truot",/Đạt ✓/.test(fb)&&/chưa tính trượt/.test(fb),fb.slice(0,300));
check("pronDoRead feedbackOnly/quarantine guard in source",/meta\.feedbackOnly \|\| meta\.quarantine/.test(html)&&/feedbackOnly \? true : con\.passed/.test(html));
// Render: bai am sub3 diffOk -> perception; supra list/topic; speak lesson
async function tick(){await new Promise(r=>setTimeout(r,30));}
(async()=>{
  ev(`curLesson={type:"pron",sound:"θ",sub:3,diffOk:true,diffHeard1:true,diffHeard2:true};renderPronLesson(document.querySelector("#app"),curLesson)`);
  await tick();
  let h=doc.querySelector("#app").innerHTML;
  check("perception in lesson sub3 one place",/Nghe phân biệt/.test(h)&&/Giọng máy — chưa phải nhiều giọng thật/.test(h)&&/percHear/.test(h),h.slice(0,400));
  check("perception no earDisc surface",!/Nghe-chọn-phiên-âm|earDiscBtn/.test(h));
  // chon dung dap an perception
  const ans=ev(`curLesson.__percV294.items[curLesson.__percV294.idx].answerIndex`);
  const btn=doc.querySelectorAll(".perc-opt")[ans];
  if(btn)btn.click();
  h=doc.querySelector("#app").innerHTML;
  check("perception correct + production button",/Đúng rồi/.test(h)&&/Đọc to từ đúng/.test(h),h.slice(0,400));
  // supra list EN + topic perceive
  ev(`curLesson={type:"pronSupra",track:"en"};renderPronSupra(document.querySelector("#app"),curLesson)`);
  await tick();
  h=doc.querySelector("#app").innerHTML;
  check("supra EN list 8 topics",((h.match(/data-supra-topic/g)||[]).length===8),h.slice(0,300));
  ev(`curLesson.topicId="en-word-stress-nv";curLesson.supraIdx=-1;renderPronSupra(document.querySelector("#app"),curLesson)`);
  await tick();
  h=doc.querySelector("#app").innerHTML;
  check("supra intro explain+machineNote",/REcord/.test(h)&&/supraStart/.test(h),h.slice(0,300));
  ev(`curLesson.supraIdx=0;renderPronSupra(document.querySelector("#app"),curLesson)`);
  await tick();
  h=doc.querySelector("#app").innerHTML;
  check("supra perceive screen",/Nghe chọn/.test(h)&&/supraHear/.test(h)&&/supra-opt/.test(h),h.slice(0,300));
  // supra ZH machine produce
  ev(`curLesson={type:"pronSupra",track:"zh",topicId:"zh-tone-disyll",supraIdx:4};renderPronSupra(document.querySelector("#app"),curLesson)`);
  await tick();
  h=doc.querySelector("#app").innerHTML;
  check("supra ZH machine-tone produce",/Máy chấm từng âm\/thanh/.test(h)&&/supraRec/.test(h),h.slice(0,400));
  // supra TP shadow
  ev(`curLesson={type:"pronSupra",track:"tp",topicId:"tp-phrasing",supraIdx:8};renderPronSupra(document.querySelector("#app"),curLesson)`);
  await tick();
  h=doc.querySelector("#app").innerHTML;
  check("supra TP shadow self-compare no machine score",/Máy không chấm nhịp\/ngữ điệu/.test(h)&&/supraSelfRec/.test(h),h.slice(0,400));
  // Bai Noi EN mot cau/man + target ton tai
  const speak=ev(`(function(){var s=null;try{s=CONTENT.speaking[0];}catch(e){}
   return window.PRON_TARGETS["en:spk:0:0"]?window.PRON_TARGETS["en:spk:0:0"].text:"";})()`);
  check("speak EN target sample",!!speak,speak);
  // QT34 DOM absence tren cac man mau + ngan sach ket qua
  const screens=[];
  for(const code of [
    `curLesson={type:"pron",sound:"θ",sub:5};renderPronLesson(document.querySelector("#app"),curLesson)`,
    `curLesson={type:"zhPron",sound:zhPronSounds()[0].sym,sub:5};renderTrackPron(document.querySelector("#app"),curLesson,"zh")`,
    `curLesson={type:"tpPron",sound:tpPronAllSounds()[0].sym,sub:3,diffOk:true,diffHeard1:true,diffHeard2:true};renderTrackPron(document.querySelector("#app"),curLesson,"tp")`,
  ]){ev(code);await tick();screens.push(doc.querySelector("#app").innerHTML);}
  const joined=screens.join("\n");
  check("QT34 absence DOM (tech/quiz/map-in-lesson)",!/dBFS|accuracy|fluency|trong video vừa xem|Xóa hết video|Thư viện video|phMap/.test(joined));
  const res=ev(`(function(){var el=document.createElement("div");
   var r={scores:{total:0.62},words:[{text:"think",prob:0.4,phones:[{ipa:"θ",prob:0.9,score:0.4},{ipa:"ɪ",prob:0.95,score:0.9}]}],
    _contrast:{passed:false,reason:"nghe giống sink hơn think — âm đích /θ/ (nghe như /s/)",wordIdx:0,phoneIdx:0,targetIpa:"θ",altIpa:"s"}};
   PronScore.renderPhonemeResult(el,r,{lang:"en"});return el.innerHTML;})()`);
  const first=res.split("<details")[0].replace(/<[^>]+>/g," ");
  const words=first.split(/\s+/).filter(Boolean);
  const pcts=(first.match(/%/g)||[]).length;
  console.log("RESULT_BUDGET words="+words.length+" pct="+pcts+" text="+first.trim().slice(0,220));
  check("QT34 result budget v296 ghi chu tung am <=80 words <=2 pct (SUA 12/12 v296: +2 dong tong ket 3 y la noi dung chinh theo Linh 14:55/15:33, lop dau van chi 1 %)",words.length<=80&&pcts<=2,words.length+"/"+pcts);
  check("phone inline >=44 touch, khong chip min-width (v295)",/\.pron-ph\{[^}]*min-height:44px/.test(html)&&!/\.pron-ph\{[^}]*min-width/.test(html));
  // guest/VIP DOM giong nhau o man bai am (cham mo cho moi nguoi)
  const guest=ev(`state.vip=false;curLesson={type:"pron",sound:"θ",sub:4};renderPronLesson(document.querySelector("#app"),curLesson);document.querySelector("#app").innerHTML.length`);
  const vip=ev(`state.vip=true;curLesson={type:"pron",sound:"θ",sub:4};renderPronLesson(document.querySelector("#app"),curLesson);document.querySelector("#app").innerHTML.length`);
  console.log("GUEST_VIP lessonLen guest="+guest+" vip="+vip+" (jsdom khong layout 360/desktop)");
  check("guest=VIP pron lesson DOM",guest===vip,guest+"/"+vip);
  done("test_v294_integration_c");
})();
