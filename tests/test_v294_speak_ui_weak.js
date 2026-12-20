"use strict";
const {load,checker}=require("./v294_harness.js");
const {w,doc,html,loadErr,ev}=load();const {check,done}=checker();
check("load",!loadErr,loadErr&&loadErr.stack);
// Scoring result fixture: contrast fail, chip verdict, budget first layer
const resHtml=ev(`(function(){
 var el=document.createElement("div");document.body.appendChild(el);
 var result={scores:{total:0.82,accuracy:0.5,fluency:0.5},prob:0.82,
  words:[{text:"think",prob:0.4,phones:[{ipa:"θ",prob:0.9,pro_score:0.4},{ipa:"ɪ",prob:0.95},{ipa:"ŋ",prob:0.95},{ipa:"k",prob:0.95}]}],
  _contrast:{passed:false,reason:"Âm θ đang nghe thành s",wordIdx:0,phoneIdx:0,targetIpa:"θ",altIpa:"s"}};
 PronScore.renderPhonemeResult(el,result,{lang:"en"});
 return el.innerHTML;})()`);
console.log("RESULT_HTML_LEN "+String(resHtml).length);
check("result no tech numbers",!/dBFS|RMS|accuracy|fluency|HTTP|SHA/i.test(resHtml));
check("result ghi chu contrast once (v295 thay mainReason)",String(resHtml).split("Đang nghe như /s/").length-1===1&&!/Âm θ đang nghe thành s/.test(resHtml));
const firstLayer=String(resHtml).split("<details")[0];
check("first layer <=2 pct",(firstLayer.match(/%/g)||[]).length<=2,firstLayer);
/* SUA 12/12 v297: ngan sach lop dau 45 -> 65 — 45 do tren ca "think" (meo ngan);
   ca "right" that cua Linh = 60 tu (meo /t/ 2 menh de + nguyen nhan day du; rut du
   15 tu se mat y sua /t/ cuoi). Dat 65 (du phong 5 tu), van ≤3 dong ghi chu + 1 so %. */
check("first layer words <=65",firstLayer.replace(/<[^>]+>/g," ").split(/\s+/).filter(Boolean).length<=65,firstLayer.replace(/<[^>]+>/g," "));
check("day phien am inline do/xanh (v295, khong chip)",/pron-ipa/.test(firstLayer)&&/pron-ph is-bad/.test(firstLayer)&&/\/θɪŋk\//.test(firstLayer.replace(/<[^>]+>/g,"")),firstLayer);
check("phone inline css 44 touch, khong min-width chip (v295)",/\.pron-ph\{[^}]*min-height:44px/.test(html)&&!/\.pron-ph\{[^}]*min-width/.test(html));
// weak sym from contrast + continuous score
const weak=JSON.parse(ev(`(function(){
 var result={scores:{total:0.62},words:[{text:"think",prob:0.4,phones:[{ipa:"θ",prob:0.9,pro_score:0.4}]}],
 _contrast:{passed:false,reason:"x",wordIdx:0,phoneIdx:0,targetIpa:"θ",altIpa:"s"}};
 var check=PronScore.checkPass(result,"en",{});
 var rec=pronRecordWordPron("probe:think",result,check,"t","think");
 return JSON.stringify({check:check,rec:rec});})()`));
console.log("WEAK "+JSON.stringify(weak));
check("weak sym real not first",weak.rec.sym==="θ",JSON.stringify(weak.rec));
check("continuous ai<80 not 0",weak.rec.ai>0&&weak.rec.ai<80,weak.rec.ai);
check("altIpa stored",weak.rec.altIpa==="s");
// user error
check("user error no http",!/HTTP|SHA|key/i.test(String(ev(`pronUserError(new Error("HTTP 500 SHA abc key xyz"))`))),ev(`pronUserError(new Error("HTTP 500"))`));
// speak one sentence: source + render EN if possible
check("speak target hook",/pronSpeakTargetKey/.test(html)&&/spk:/.test(html));
check("speak fallback label",/chưa có mục chấm từng âm/.test(html));
check("free speak separated",/không câu mẫu cố định/.test(html));
// display numbers
check("tc 43 card",/43 âm/.test(html));
check("tp 49+2",/49 âm \+ 2 bài ghép/.test(html));
check("zh speak no chua cham",!/chưa chấm điểm/.test(html.split("renderZhSpeak")[1]?.slice(0,4000)||""));
check("yin syllable",/tonePy = e.py/.test(html));
// SRS/diag retry source
check("srs retry practice",/psRetryPractice/.test(html)&&/không tính lượt ôn/.test(html));
check("diag retry",/pdRetry/.test(html));
// vocab primary flip source
check("vocab read primary flip",(html.match(/pron-main-btn/g)||[]).length>=8,(html.match(/pron-main-btn/g)||[]).length);
done("test_v294_speak_ui_weak");
