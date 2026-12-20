"use strict";
const {load,checker}=require("./v294_harness.js");
const {w,doc,html,loadErr,ev}=load();const {check,done}=checker();
check("load",!loadErr,loadErr&&loadErr.stack);
check("no old quiz generator",!/phShadowQuiz|trong video vừa xem/.test(html));
check("7 screens",ev(`PRON_FLOW_SCREENS.length`)===7,ev(`PRON_FLOW_SCREENS.join(",")`));
const data=JSON.parse(ev(`(function(){
var out={};
[["en",phAllOrder()],["tc",tcPhKeys().map(tcEnKey)],["zh",zhPronSounds().map(function(e){return e.sym})],["tp",tpPronAllSounds().map(function(e){return e.sym})]].forEach(function(pair){
 var tr=pair[0],syms=pair[1],r={n:syms.length,phrHas:0,senHas:0,phrExc:[],senExc:[],mouth:0,checkQs:0,pairBad:[],distr:{},mouthDistr:{},metaBad:0,unvalidated:0,anchorMissing:0};
 syms.forEach(function(sym){var d=pronFlowAnchorData(tr,sym);
  if(!d.anchor)r.anchorMissing++;
  if(pronFlowHasWord(d.phrase,d.anchor))r.phrHas++;else r.phrExc.push(sym+":"+d.anchor);
  if(pronFlowHasWord(d.sentence,d.anchor))r.senHas++;else r.senExc.push(sym+":"+d.anchor);
  if(d.mouthLines.length>=1&&d.mouthLines.length<=3)r.mouth++;
  if((tr==="en"||tr==="tc")&&pronFlowWordHasSym(tr,d.pairWord,sym)!==false)r.pairBad.push(sym+":"+d.pairWord);
  var qs=pronFlowCheckQuestions(tr,sym,d);r.checkQs+=qs.length;
  qs.forEach(function(q){
    if(!q.meta||q.meta.track!==tr||q.meta.sym!==sym||!q.meta.sourceScreen)r.metaBad++;
    if(q.validated!==true)r.unvalidated++;
    if(q.o)q.o.forEach(function(o,i){if(i!==q.a){var bag=q.kind==="mouth"?r.mouthDistr:r.distr;bag[o]=(bag[o]||0)+1;}});
  });
 });
 r.maxDistr=Math.max.apply(null,[0].concat(Object.values(r.distr)));
 r.maxMouthDistr=Math.max.apply(null,[0].concat(Object.values(r.mouthDistr)));
 delete r.distr;delete r.mouthDistr;out[tr]=r;
});
return JSON.stringify(out);})()`));
console.log("FLOWDATA "+JSON.stringify(data));
for(const tr of ["en","tc","zh","tp"]){
 const r=data[tr];
 check(tr+" mouth<=3 all",r.mouth===r.n,r.mouth+"/"+r.n);
 check(tr+" checkQs=3/sound",r.checkQs===3*r.n,r.checkQs);
 check(tr+" meta trace",r.metaBad===0,r.metaBad);
 check(tr+" validated",r.unvalidated===0,r.unvalidated);
 check(tr+" pair IPA clean",r.pairBad.length===0,r.pairBad.join(","));
 check(tr+" distractor repeat <=10% checkQs",r.maxDistr<=Math.ceil(r.checkQs*0.10),r.maxDistr+"/"+r.checkQs);
 check(tr+" mouth distractor repeat <=10% sounds(+1)",r.maxMouthDistr<=Math.ceil(r.n*0.10)+1,r.maxMouthDistr+"/"+r.n);
}
check("en phrase+sentence anchor",data.en.phrHas===44&&data.en.senHas===44,JSON.stringify(data.en));
check("tc phrase+sentence anchor",data.tc.phrHas===43&&data.tc.senHas===43,JSON.stringify(data.tc));
// Track5 same EN flow, no new class content: source guard + cards count via data if exposed
check("track5 flow comment",/Sửa cả Track 5|Track 5.*7 màn|t5Step/.test(html));
// Render lessons all subs EN/TC/ZH/TP/T5: absence P0
function renderLesson(code){ev(code);const app=doc.querySelector("#app");return app?app.innerHTML:"";}
const cases=[
 ["en",sub=>`curLesson={type:"pron",sound:phAllOrder()[0],sub:${sub}};renderPronLesson(document.querySelector("#app"),curLesson)`],
 ["tc",sub=>`curLesson={type:"pron",sound:tcEnKey(tcPhKeys()[0]),sub:${sub},tcPron:true};renderPronLesson(document.querySelector("#app"),curLesson)`],
 ["t5",sub=>`curLesson={type:"pron",sound:phAllOrder()[0],sub:${sub},t5Step:"p0"};renderPronLesson(document.querySelector("#app"),curLesson)`],
 ["zh",sub=>`curLesson={type:"zhPron",sound:zhPronSounds()[0].sym,sub:${sub}};renderTrackPron(document.querySelector("#app"),curLesson,"zh")`],
 ["tp",sub=>`curLesson={type:"tpPron",sound:tpPronAllSounds()[0].sym,sub:${sub}};renderTrackPron(document.querySelector("#app"),curLesson,"tp")`],
];
for(const [name,fn] of cases){
 let bad=[];
 for(let sub=0;sub<7;sub++){
  const h=renderLesson(fn(sub));
  if(/phMap|data-ph-sub|pron-step-pill|Xóa hết video|Thư viện video|trong video vừa xem|dBFS|accuracy|fluency/i.test(h))bad.push(sub+":p0");
  if(sub!==1&&/<iframe/i.test(h))bad.push(sub+":iframe");
  if(!h||h.length<100)bad.push(sub+":empty"+h.length);
 }
 check(name+" 7 screens DOM P0 absence",bad.length===0,bad.join(","));
}
done("test_v294_block_harm_flow");
