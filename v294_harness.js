"use strict";
const fs=require("fs"),path=require("path");const {JSDOM,VirtualConsole}=require("jsdom");
const DIR=__dirname; // root harness v294: chay tu goc repo, khong phu thuoc scratch
const read=f=>fs.readFileSync(path.join(DIR,f),"utf8");
function load(){
 const html=read("index.html");const inlines=[];const re=/<script>([\s\S]*?)<\/script>/g;let m;while((m=re.exec(html)))inlines.push(m[1]);
 const g71=fs.readdirSync(DIR).filter(f=>/^g71_.*\.js$/.test(f)).sort().map(read).join("\n");
 const vc=new VirtualConsole();const errs=[];vc.on("jsdomError",e=>errs.push(String(e&&e.stack||e).slice(0,300)));
 const dom=new JSDOM(html,{url:"http://localhost/",runScripts:"outside-only",pretendToBeVisual:true,virtualConsole:vc});
 const w=dom.window;w.speechSynthesis={cancel(){},speak(){},getVoices:()=>[]};
 try{Object.defineProperty(w.navigator,"mediaDevices",{value:{getUserMedia:()=>Promise.reject(new Error("no")),enumerateDevices:()=>Promise.resolve([])},configurable:true});}catch(e){}
 let loadErr=null;
 try{w.eval(read("config.js")+"\n"+read("content.js")+"\n"+read("content-new.js")+"\n"+g71+"\n"+read("track5-pic.js")+"\n"+inlines.join("\n")+"\n;window.__V294_CONTENT=(typeof CONTENT!=='undefined'?CONTENT:null);");}catch(e){loadErr=e;}
 return {w,doc:w.document,html,errs,loadErr,ev:s=>{try{return w.eval(s);}catch(e){return "ERR:"+String(e&&e.message).slice(0,400);}}};
}
function checker(){let pass=0,fail=0;const fails=[];
 function check(name,ok,extra){if(ok){pass++;console.log("PASS "+name);}else{fail++;fails.push(name);console.log("FAIL "+name+(extra!==undefined?" — "+String(extra).slice(0,600):""));}}
 function done(label){console.log(label+" RESULT pass="+pass+" fail="+fail+(fails.length?" fails="+fails.join("|"):""));process.exit(fail?1:0);}
 return {check,done,get pass(){return pass;},get fail(){return fail;}};
}
module.exports={load,checker,read,DIR};
