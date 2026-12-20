"use strict";
const fs=require("fs");
const {load,checker,read}=require("./v294_harness.js");
const {doc,html,loadErr,ev}=load();const {check,done}=checker();
check("load",!loadErr,loadErr&&loadErr.stack);
// P0 surfaces absent from learner entry routes (data may remain in background)
check("no earDisc entry buttons",!/earDiscBtn(En|Zh|Tc|Tp)/.test(html));
check("perception HVPT provider merged (EAR fallback)",/pronEarDiscProvider/.test(html)&&/PRON_PERCEPTION_V294_/.test(html)&&/pronPerceptionWire/.test(html));
const earCounts=JSON.parse(ev(`JSON.stringify(Object.fromEntries(["en","tc","zh","tp"].map(function(tr){return [tr,pronEarDiscProvider(tr).reduce(function(a,p){return a+(p.items?p.items.length:0);},0)];})))`));
console.log("EAR "+JSON.stringify(earCounts));
check("ear pairs preserved 81",earCounts.en+earCounts.tc+earCounts.zh+earCounts.tp===81,JSON.stringify(earCounts));
check("no weakDrill entry",!/data-adaptive-go=\\"weakDrill:/.test(html)&&!/weakDrill:' \+ track/.test(html));
check("pron-topic quiz surface gone",!/pronTopicStart|ptToQuiz|Vào luyện tập \(quiz\)/.test(html));
check("zhph quiz surface gone",!/Bài này có ' \+ step\.quiz\.length/.test(html));
check("hangul no iframe tour text",!/video nhóm có ở màn chi tiết/.test(html)&&/tpHangulPronMap/.test(html));
// coverage guards
const cov=JSON.parse(ev(`(function(){
 function cnt(o){return o?Object.keys(o).length:0;}
 var ph={};["en","tc","zh","tp"].forEach(function(tr){try{ph[tr]=(PH_WORDS[tr]||[]).length;}catch(e){ph[tr]=-1;}});
 return JSON.stringify({en:phAllOrder().length,tc:tcPhKeys().length,zh:zhPronSounds().length,tp:tpPronAllSounds().length,ph:ph,
 diag:{en:PRON_DIAG_SETS.en.length,tc:PRON_DIAG_SETS.tc.length,zh:PRON_DIAG_SETS.zh.length,tp:PRON_DIAG_SETS.tp.length}});})()`));
console.log("COV "+JSON.stringify(cov));
check("sounds 44/43/62/51",cov.en===44&&cov.tc===43&&cov.zh===62&&cov.tp===51,JSON.stringify(cov));
check("diag preserved",cov.diag.en===12&&cov.diag.tc===20&&cov.diag.zh===12&&cov.diag.tp===25,JSON.stringify(cov.diag));
// targets dead zh:tone reported, not claimed in UI
const tgt=read("pronunciada-targets.js");
const toneKeys=(tgt.match(/"zh:tone:/g)||[]).length;
console.log("ZH_TONE_KEYS "+toneKeys);
check("zh:tone only ledger comment in index",(html.match(/zh:tone:/g)||[]).length<=1,"keys="+toneKeys);
// render pron-topic theory + zhPh theory DOM absence quiz
let h=ev(`curLesson={type:"skillPronTopic",band:Object.keys(RB_PRON_TOPICS_BY_BAND)[0]};renderSkillPronTopic(document.querySelector("#app"),curLesson);document.querySelector("#app").innerHTML`);
check("pron-topic DOM no quiz",!/quiz/i.test(String(h)),String(h).slice(0,300));
h=ev(`curLesson={type:"zhPh",idx:0};renderZhPh(document.querySelector("#app"),curLesson);document.querySelector("#app").innerHTML`);
check("zhPh DOM no quiz count",!/câu hỏi thực hành/.test(String(h)),String(h).slice(0,300));
done("test_v294_content_opt");
