/* Analysis for v214(a): distribution of IELTS_MOCKREAD sets in v213 copy. */
const fs = require("fs"); const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/v214-work/ielts-ng";
const BASE = "/home/hatch/workspace";
function makeFakeIDB(){const s={};function req(r){const x={result:r,onsuccess:null,onerror:null};setTimeout(()=>x.onsuccess&&x.onsuccess({target:x}),0);return x;}return{open:()=>{const r=req({objectStoreNames:[],transaction:()=>({objectStore:(n)=>({getAll:()=>req(s[n]||[]),put:(v)=>{s[n]=s[n]||[];s[n].push(v);return req(undefined);},delete:(k)=>{s[n]=(s[n]||[]).filter(y=>y.id!==k);return req(undefined);}})})});setTimeout(()=>r.onupgradeneeded&&r.onupgradeneeded({target:r}),0);setTimeout(()=>r.onsuccess&&r.onsuccess({target:r}),0);return r;}};}
const htmlSrc = fs.readFileSync(path.join(DIR,"index.html"),"utf8");
const dom = new JSDOM(htmlSrc,{url:"https://example.org/",runScripts:"outside-only",pretendToBeVisual:true});
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1",JSON.stringify({xp:0,hard:{},state:{},lessons:{}}));
w.indexedDB = makeFakeIDB();
w.URL.createObjectURL=()=>"blob:fake"; w.URL.revokeObjectURL=()=>{};
w.matchMedia=()=>({matches:false,addListener:()=>{},removeListener:()=>{}});
w.SpeechSynthesisUtterance=class{constructor(t){this.text=t;}};
w.speechSynthesis={speak:()=>{},cancel:()=>{},getVoices:()=>[]};
w.fetch=()=>Promise.resolve({ok:true,status:200,json:()=>Promise.resolve({})});
const inlines=[...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join("\n");
const g71=["g71_common.js"].map(f=>fs.readFileSync(path.join(DIR,f),"utf8")).join("\n");
try{w.eval(fs.readFileSync(path.join(BASE,"english-web-standalone","config.js"),"utf8")+"\n"+fs.readFileSync(path.join(DIR,"content.js"),"utf8")+"\n"+fs.readFileSync(path.join(DIR,"content-new.js"),"utf8")+"\n"+inlines+"\n"+g71+"\n;window.__C=CONTENT;");}catch(e){console.log("EVAL ERR",e.message);process.exit(1);}
console.log("evalErr:",w.__evalErr||"(none)");
const RM=w.__C.readingMock;
console.log("readingMock passages:",RM.length,"total Q:",RM.reduce((a,r)=>a+(r.questions||[]).length,0));
RM.forEach((r,i)=>console.log(" RM["+i+"] level="+r.level+" title="+r.title+" nQ="+(r.questions||[]).length));
console.log("--- MOCKREAD globals (via w.eval) ---");
["IELTS_MOCKREAD_50","IELTS_MOCKREAD_60","IELTS_MOCKREAD_70"].forEach(n=>{
  const s=w.eval(n);
  console.log(n, "passages:",s.length);
  s.forEach((r,i)=>{
    const d={}; (r.questions||[]).forEach(q=>{const k=q.type+":a"+q.a; d[k]=(d[k]||0)+1;});
    console.log("  ["+i+"] "+r.title+" level="+r.level+" nQ="+(r.questions||[]).length+" dist="+JSON.stringify(d));
    (r.questions||[]).forEach((q,j)=>console.log("    "+j+" "+q.type+" a="+q.a+" q="+q.q.slice(0,70)));
  });
});
console.log("--- readingMock pool TFNG/YNNG totals ---");
const all=[]; RM.forEach(r=>(r.questions||[]).forEach(q=>all.push(q)));
["TFNG","YNNG"].forEach(t=>{const d=[0,0,0]; all.filter(q=>q.type===t).forEach(q=>d[q.a]++); console.log(t, JSON.stringify(d), "n="+d.reduce((a,b)=>a+b,0));});
console.log("--- buildMockRun per milestone ---");
["4.5","5.5","6.5","7.5"].forEach(m=>{
  const mr=w.eval("buildMockRun("+JSON.stringify(m)+")");
  console.log(m, "read.n="+mr.read.n, "titles="+mr.read.passages.map(r=>r.title).join(" | "));
  const d={}; mr.read.passages.forEach(r=>(r.questions||[]).forEach(q=>{const k=q.type+":a"+q.a; d[k]=(d[k]||0)+1;}));
  console.log("   dist="+JSON.stringify(d));
});
console.log("--- mockPickByBand def ---");
console.log(String(w.eval("mockPickByBand")).slice(0,1200));
