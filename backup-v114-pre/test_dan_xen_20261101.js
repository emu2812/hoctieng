// Test dot DAN-XEN (01/11/2026): thu tu buoc trong moi chang/band cua ca 4 track
// (IELTS, HSK, TOEIC, TOPIK) duoc dan xen cac loai thay vi don cuc theo loai.
//   Nguong (ly do): doan cung loai dai nhat <= 10 buoc; doan cu cao nhat la
//   83 (tu vung HSK chang 6) va 152 (tu vung IELTS Band 7,0); sau dan xen doan
//   dai nhat thuc te la 9 (HSK chang 6) nen nguong 10 vua du chat de bat loi
//   don cuc cu, vua du rong cho luot tu vung lon nhat. Them dieu kien: moi
//   cua 10 buoc lien tiep co it nhat 2 loai (chang da loai) — dam bao cac
//   loai khac xuat hien deu khap chang, khong chi doi cho.
//   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_dan_xen_20261101.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BAK = DIR + "/backup-dan-xen-20261101";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

function loadWindow(dir) {
  const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(dir, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
function maxrun(types) { let best = 0, run = 0, prev = null; for (const t of types) { run = t === prev ? run + 1 : 1; prev = t; best = Math.max(best, run); } return best; }
function win10ok(types) { if (new Set(types).size < 2 || types.length < 10) return true; for (let i = 0; i <= types.length - 10; i++) if (new Set(types.slice(i, i + 10)).size < 2) return false; return true; }
function kindsOf(ids, map) { return ids.map((id) => map[id[0]] || "other"); }

const wn = loadWindow(DIR);
const wo = loadWindow(BAK);
const MAP_TC = { v: "vocab", g: "gram", l: "listen", r: "read", c: "check", m: "mock" };
const MAP_TP = { v: "vocab", g: "gram", l: "listen", r: "read", w: "write", h: "hangul", k: "check", m: "mock" };

function main() {
  // ---------- (a)(b)(c) TOEIC / TOPIK ----------
  /* SUA 02/11 dot 14: buoc moi them co chu dich theo tung chang (xem bang DOT14_ADD);
     kiem tra doi tu "bang backup" sang "buoc cu van du + buoc moi dung tap dot 14". */
  const DOT14_ADD = { TC0: ["r34", "r35", "r36", "r37", "r38", "v287"], TC1: ["l40", "r39", "r40", "r41", "r42", "v288", "v289"], TC3: ["l41", "l42", "l43"], TP4: ["w4", "w5"], TP5: ["v200", "v201", "v202", "v203", "v204", "v205", "w6", "w7"], TP6: ["w8", "w9"], TP7: ["w10", "w11"] };
  /* SUA 02/11 dot v39 mock TOEIC: moi chang 450/600/750 them 1 mock rieng o cuoi, sau kiem tra. */
  const DOT39_ADD = { TC0: ["m450"], TC1: ["m600"], TC2: ["m750"] };
  /* SUA dot (c1) 02/11: bu Part TOEIC — chang 450 +46 (Nghe l44-l69, Doc r43-r62), chang 600 +50 (Nghe l70-l99, Doc r63-r82). */
  const DOTC1_ADD = { TC0: ["l44", "l45", "l46", "l47", "l48", "l49", "l50", "l51", "l52", "l53", "l54", "l55", "l56", "l57", "l58", "l59", "l60", "l61", "l62", "l63", "l64", "l65", "l66", "l67", "l68", "l69", "r43", "r44", "r45", "r46", "r47", "r48", "r49", "r50", "r51", "r52", "r53", "r54", "r55", "r56", "r57", "r58", "r59", "r60", "r61", "r62"], TC1: ["l70", "l71", "l72", "l73", "l74", "l75", "l76", "l77", "l78", "l79", "l80", "l81", "l82", "l83", "l84", "l85", "l86", "l87", "l88", "l89", "l90", "l91", "l92", "l93", "l94", "l95", "l96", "l97", "l98", "l99", "r63", "r64", "r65", "r66", "r67", "r68", "r69", "r70", "r71", "r72", "r73", "r74", "r75", "r76", "r77", "r78", "r79", "r80", "r81", "r82"] };
  /* SUA dot (c2) 02/11: bu Part TOEIC — chang 750 +49 (Nghe l100-l129, Doc r83-r101), chang 900 +48 (Nghe l130-l159, Doc r102-r119). */
  /* SUA dot (d1) 02/11: bu tu vung TOPIK Cap 5 — chang Cap 5 +57 bo (v206-v262). */
  /* SUA dot (d2a) 02/11: bu tu vung TOPIK Cap 6 (nua dau) — chang Cap 6 +30 bo (v263-v292). */
  const DOTD2A_ADD = { TP7: ["v263", "v264", "v265", "v266", "v267", "v268", "v269", "v270", "v271", "v272", "v273", "v274", "v275", "v276", "v277", "v278", "v279", "v280", "v281", "v282", "v283", "v284", "v285", "v286", "v287", "v288", "v289", "v290", "v291", "v292"] };
  const DOTD1_ADD = { TP6: ["v206", "v207", "v208", "v209", "v210", "v211", "v212", "v213", "v214", "v215", "v216", "v217", "v218", "v219", "v220", "v221", "v222", "v223", "v224", "v225", "v226", "v227", "v228", "v229", "v230", "v231", "v232", "v233", "v234", "v235", "v236", "v237", "v238", "v239", "v240", "v241", "v242", "v243", "v244", "v245", "v246", "v247", "v248", "v249", "v250", "v251", "v252", "v253", "v254", "v255", "v256", "v257", "v258", "v259", "v260", "v261", "v262"] };
  const DOTC2_ADD = { TC2: ["l100", "l101", "l102", "l103", "l104", "l105", "l106", "l107", "l108", "l109", "l110", "l111", "l112", "l113", "l114", "l115", "l116", "l117", "l118", "l119", "l120", "l121", "l122", "l123", "l124", "l125", "l126", "l127", "l128", "l129", "r83", "r84", "r85", "r86", "r87", "r88", "r89", "r90", "r91", "r92", "r93", "r94", "r95", "r96", "r97", "r98", "r99", "r100", "r101"], TC3: ["l130", "l131", "l132", "l133", "l134", "l135", "l136", "l137", "l138", "l139", "l140", "l141", "l142", "l143", "l144", "l145", "l146", "l147", "l148", "l149", "l150", "l151", "l152", "l153", "l154", "l155", "l156", "l157", "l158", "l159", "r102", "r103", "r104", "r105", "r106", "r107", "r108", "r109", "r110", "r111", "r112", "r113", "r114", "r115", "r116", "r117", "r118", "r119"] };
  [["TC_STAGES", "TC", MAP_TC], ["TP_STAGES", "TP", MAP_TP]].forEach(([varname, label, lmap]) => {
    const ns = wn.eval(varname), os = wo.eval(varname);
    check(label + " so chang = backup", ns.length === os.length, ns.length + " vs " + os.length);
    ns.forEach((st, i) => {
      const o = os[i];
  /* SUA dot (d2b) 02/11: bu tu vung TOPIK Cap 6 (nua sau) — chang Cap 6 +26 bo (v293-v318). */
  const DOTD2B_ADD = { TP7: ["v293", "v294", "v295", "v296", "v297", "v298", "v299", "v300", "v301", "v302", "v303", "v304", "v305", "v306", "v307", "v308", "v309", "v310", "v311", "v312", "v313", "v314", "v315", "v316", "v317", "v318"] };
      const add = DOT14_ADD[label + i] || [];
      const add39 = DOT39_ADD[label + i] || [];
      const addC1 = DOTC1_ADD[label + i] || [];
      const addC2 = DOTC2_ADD[label + i] || [];
      const addD1 = DOTD1_ADD[label + i] || [];
      const addD2a = DOTD2A_ADD[label + i] || [];
      const addD2b = DOTD2B_ADD[label + i] || [];
      check(label + " chang " + i + " tong buoc = backup + dot14 + dot39 + dotC1 + dotC2 + dotD1 + dotD2a + dotD2b", st.steps.length === o.steps.length + add.length + add39.length + addC1.length + addC2.length + addD1.length + addD2a.length + addD2b.length, st.steps.length + " vs " + o.steps.length);
      check(label + " chang " + i + " tap buoc cu van du + buoc moi dung dot14 + dot39 + dotC1 + dotC2 + dotD1 + dotD2a + dotD2b", JSON.stringify(st.steps.filter(s => o.steps.indexOf(s) < 0).sort()) === JSON.stringify(add.concat(add39).concat(addC1).concat(addC2).concat(addD1).concat(addD2a).concat(addD2b).slice().sort()) && o.steps.every(s => st.steps.indexOf(s) >= 0));
      const types = kindsOf(st.steps, lmap);
      if (label === "TP" && i === 0) {
        check("TP Hangul giu nguyen thu tu tung buoc", JSON.stringify(st.steps) === JSON.stringify(o.steps));
      } else {
        check(label + " chang " + i + " maxRun <= 10 (cu " + maxrun(kindsOf(o.steps, lmap)) + " -> moi " + maxrun(types) + ")", maxrun(types) <= 10);
        check(label + " chang " + i + " cua 10 buoc co >= 2 loai", win10ok(types));
      }
    });
  });
  const tc = wn.eval("TC_STAGES");
  check("TC chang 0-2 ket check,mock (SUA 02/11 dot v39: mock rieng sau kiem tra, nhu chang 900)", tc.slice(0, 3).every(s => s.steps.slice(-2).map(x => x[0]).join(",") === "c,m"));
  check("TC chang 900 ket check,mock", tc[3].steps.slice(-2).map(x => x[0]).join(",") === "c,m");
  const tp = wn.eval("TP_STAGES");
  check("TP Hangul ket check", tp[0].steps[tp[0].steps.length - 1][0] === "k");
  check("TP Cap1/Cap2 ket check", tp[1].steps[tp[1].steps.length - 1][0] === "k" && tp[2].steps[tp[2].steps.length - 1][0] === "k");
  check("TP Nen tang + Cap3-6 ket check,mock", tp.slice(3).every(s => s.steps.slice(-2).map(x => x[0]).join(",") === "k,m"));

  // ---------- (a)(b)(c) IELTS ----------
  const bands = wn.eval("RB_CHAPTER_MAP.map(function(c){return c.band;})");
  bands.forEach((b) => {
    const ns = wn.eval("rbChSteps('" + b + "')");
    const os = wo.eval("rbChSteps('" + b + "')");
    /* SUA 02/11 dot 14: chi Band 5,0 them buoc (20 bo tu 303-322 + 4 bai Noi 155-158 = 24 buoc, cong +24);
       cac band khac giu nguyen. Kiem tra: buoc cu van du + so buoc = backup + 24 (5,0) / = backup (band khac). */
    const d14 = b === "Band 5,0" ? 24 : 0;
    /* SUA 02/11 dot label70 (HYBRID wo): wo nap backup content-new + content.js hien tai (ban sao standalone da dong bo bo 5 -> 6,5) nen wo DA mang buoc vocabPos:5 o 6,5; delta wo->wn chi con 5 bo trong content-new: 6,0 +4, 6,5 +1, 7,0 -5. Tong buoc toan kho wn khong doi so voi truoc label70. */
    const d70 = b === "Band 6,0" ? 4 : b === "Band 6,5" ? 1 : b === "Band 7,0" ? -5 : 0;
    const movedKeys = ["vocabPos:169", "vocabPos:170", "vocabPos:171", "vocabPos:177", "vocabPos:197"];
    check("IELTS " + b + " tong buoc = backup" + (d14 ? " + dot14" : "") + (d70 ? " + label70 (" + d70 + ")" : ""), ns.length === os.length + d14 + d70, ns.length + " vs " + os.length);
    check("IELTS " + b + " tap buoc cu van du" + (d14 ? " + 24 buoc moi dot14" : " (khop 100%)") + (d70 ? " (tru 6 bo label70 doi chuong)" : ""), os.filter(s => movedKeys.indexOf(s.doneKey) < 0).every(s => ns.some(n => n.doneKey === s.doneKey)) && ns.length === os.length + d14 + d70);
    check("IELTS " + b + " 6 bo label70 dung chuong moi", b === "Band 6,0" ? ["vocabPos:170", "vocabPos:171", "vocabPos:177", "vocabPos:197"].every(k => ns.some(n => n.doneKey === k)) && ["vocabPos:5", "vocabPos:169"].every(k => !ns.some(n => n.doneKey === k)) : b === "Band 6,5" ? ["vocabPos:5", "vocabPos:169"].every(k => ns.some(n => n.doneKey === k)) && ["vocabPos:170", "vocabPos:171", "vocabPos:177", "vocabPos:197"].every(k => !ns.some(n => n.doneKey === k)) : b === "Band 7,0" ? movedKeys.every(k => !ns.some(n => n.doneKey === k)) : true);
    const ntypes = ns.map(s => s.type);
    if (b === "Band 0") {
      check("IELTS Band 0 giu nguyen thu tu (chi 1 loai Viet)", JSON.stringify(ns.map(s => s.doneKey)) === JSON.stringify(os.map(s => s.doneKey)));
      check("IELTS Band 0 khong co buoc On xen ke", ns.filter(s => s.review).length === 0);
    } else {
      check("IELTS " + b + " maxRun <= 10 (cu " + maxrun(os.map(s => s.type)) + " -> moi " + maxrun(ntypes) + ")", maxrun(ntypes) <= 10);
      check("IELTS " + b + " cua 10 buoc co >= 2 loai", win10ok(ntypes));
      const rev = ns.filter(s => s.review);
      check("IELTS " + b + " buoc On xen ke o cuoi chuong", rev.length === 1 && ns[ns.length - 1].review === true);
    }
    check("IELTS " + b + " so buoc tinh cong = backup" + (d14 ? " + dot14 (24)" : "") + (d70 ? " + label70 (" + d70 + ")" : ""), wn.eval("rbGateSteps('" + b + "').length") === wo.eval("rbGateSteps('" + b + "').length") + d14 + d70);
  });
  check("IELTS RB_CH1_STEPS theo V7 01/11 (7 buoc hoc dan xen nghe/doc + test)", JSON.stringify(wn.eval("RB_CH1_STEPS.map(function(s){return s.id;})")) === JSON.stringify(["classroom","gram0","listen0","gram1","read0","gram2","pron1","test"]));

  // ---------- (a)(b) HSK ----------
  /* SUA 02/11 dot (e1): bu tu vung HSK cap 1-3 — chang 1 +3 bo, chang 2 +1 bo, chang 3 +5 bo (key day du "zhVocab:zhvocab:<idx>"). */
  const DOTE1_ADD = { 1: ["zhVocab:zhvocab:228", "zhVocab:zhvocab:229", "zhVocab:zhvocab:230"], 2: ["zhVocab:zhvocab:231"], 3: ["zhVocab:zhvocab:232", "zhVocab:zhvocab:233", "zhVocab:zhvocab:234", "zhVocab:zhvocab:235", "zhVocab:zhvocab:236"] };
  /* SUA 03/11 dot (e2): chang 4 +11 bo tu; chang 5 +16 bo tu + 2 tram ngu phap (idx 61,62) + 2 bai Viet (idx 61,62); chang 6 +7 bo tu + 2 tram ngu phap (idx 63,64) + 2 bai Viet (idx 63,64). */
  const DOTE2_ADD = { 4: ['zhVocab:zhvocab:237', 'zhVocab:zhvocab:238', 'zhVocab:zhvocab:239', 'zhVocab:zhvocab:240', 'zhVocab:zhvocab:241', 'zhVocab:zhvocab:242', 'zhVocab:zhvocab:243', 'zhVocab:zhvocab:244', 'zhVocab:zhvocab:245', 'zhVocab:zhvocab:246', 'zhVocab:zhvocab:247'], 5: ['zhVocab:zhvocab:248', 'zhVocab:zhvocab:249', 'zhVocab:zhvocab:250', 'zhVocab:zhvocab:251', 'zhVocab:zhvocab:252', 'zhVocab:zhvocab:253', 'zhVocab:zhvocab:254', 'zhVocab:zhvocab:255', 'zhVocab:zhvocab:256', 'zhVocab:zhvocab:257', 'zhVocab:zhvocab:258', 'zhVocab:zhvocab:259', 'zhVocab:zhvocab:260', 'zhVocab:zhvocab:261', 'zhVocab:zhvocab:262', 'zhVocab:zhvocab:263', 'zhGram:61', 'zhGram:62', 'zhWrite:61', 'zhWrite:62'], 6: ['zhVocab:zhvocab:264', 'zhVocab:zhvocab:265', 'zhVocab:zhvocab:266', 'zhVocab:zhvocab:267', 'zhVocab:zhvocab:268', 'zhVocab:zhvocab:269', 'zhVocab:zhvocab:270', 'zhGram:63', 'zhGram:64', 'zhWrite:63', 'zhWrite:64'] };
  for (let st = 1; st <= 6; st++) {
    const ns = wn.eval("zhStageSeq(" + st + ")");
    const os = wo.eval("zhStageSeq(" + st + ")");
    const key = (it) => it.target.lesson.type + ":" + (it.target.lesson.setKey || it.target.lesson.idx);
    check("HSK chang " + st + " tong buoc = backup + dot (e1) + dot (e2)", ns.length === os.length + (DOTE1_ADD[st] || []).length + (DOTE2_ADD[st] || []).length, ns.length + " vs " + os.length);
    check("HSK chang " + st + " tap buoc = backup + dot (e1) + dot (e2)", JSON.stringify(ns.map(key).sort()) === JSON.stringify(os.map(key).sort().concat(DOTE1_ADD[st] || []).concat(DOTE2_ADD[st] || []).sort()));
    const ntypes = ns.map(it => it.target.lesson.type);
    check("HSK chang " + st + " maxRun <= 10 (cu " + maxrun(os.map(it => it.target.lesson.type)) + " -> moi " + maxrun(ntypes) + ")", maxrun(ntypes) <= 10);
    check("HSK chang " + st + " cua 10 buoc co >= 2 loai", win10ok(ntypes));
  }

  // ---------- (d) mach khoa giu nguyen ----------
  check("HSK mach pinyin giu nguyen thu tu", JSON.stringify(wn.eval("ZH_PH_STEPS.map(function(s){return s.id;})")) === JSON.stringify(wo.eval("ZH_PH_STEPS.map(function(s){return s.id;})")));
  check("IELTS mach 44 am (RB_PH_WAVES) giu nguyen", JSON.stringify(wn.eval("RB_PH_WAVES")) === JSON.stringify(wo.eval("RB_PH_WAVES")));
  check("IELTS chu diem phat am moi band (RB_PRON_TOPICS) giu nguyen", JSON.stringify(wn.eval("RB_PRON_TOPICS")) === JSON.stringify(wo.eval("RB_PRON_TOPICS")));

  // ---------- (e) thu tu nut Ban do khop thu tu buoc di hoc ----------
  const app = wn.document.querySelector("#app");
  // TOEIC
  wn.eval("state.track='tc'; go('roadmap');");
  const tcBtns = [...app.querySelectorAll("[data-tcstep]")].map(b => b.dataset.tcstep);
  check("Ban do TOEIC: thu tu nut khop thu tu buoc", JSON.stringify(tcBtns) === JSON.stringify(tc.reduce((a, s) => a.concat(s.steps), [])));
  check("Ban do TOEIC: khong con khoi nhom v29", app.querySelectorAll("[data-roadmap-group]").length === 0);
  // TOPIK
  wn.eval("state.track='tp'; go('roadmap');");
  const tpBtns = [...app.querySelectorAll("[data-tpstep]")].map(b => b.dataset.tpstep);
  check("Ban do TOPIK: thu tu nut khop thu tu buoc", JSON.stringify(tpBtns) === JSON.stringify(tp.reduce((a, s) => a.concat(s.steps), [])));
  check("Ban do TOPIK: khong con khoi nhom v29", app.querySelectorAll("[data-roadmap-group]").length === 0);
  // IELTS
  wn.eval("state.track='rb'; go('roadmap');");
  bands.forEach((b) => {
    const rows = [...app.querySelectorAll('[data-ch-steps="' + b + '"] [data-rstep]')].map(el => {
      const parts = el.dataset.rstep.split(":");
      return { band: parts[0], si: parseInt(parts[1], 10) };
    });
    const sis = rows.filter(r => r.band === b).map(r => r.si);
    const n = wn.eval("rbChSteps('" + b + "').length");
    const expect = Array.from({ length: n }, (_, i) => i);
    check("Ban do IELTS " + b + ": thu tu hang khop thu tu buoc", JSON.stringify(sis) === JSON.stringify(expect), JSON.stringify(sis.slice(0, 12)) + " vs 0.." + (n - 1));
  });
  // HSK
  wn.eval("state.track='zh'; go('roadmap');");
  const ATTR2KIND = { zhset: "zhVocab", zhgram: "zhGram", zhread: "zhRead", zhlisten: "zhListen", zhspeak: "zhSpeak", zhrole: "zhRole", zhwrite: "zhWrite" };
  const domKeys = [];
  app.querySelectorAll("button").forEach((el) => {
    for (const [attr, kind] of Object.entries(ATTR2KIND)) {
      if (el.dataset[attr] !== undefined) { domKeys.push(kind + ":" + el.dataset[attr]); break; }
    }
  });
  const expKeys = [];
  for (let st = 1; st <= 6; st++) {
    wn.eval("zhStageSeq(" + st + ")").forEach((it) => { const ls = it.target.lesson; expKeys.push(ls.type + ":" + (ls.setKey || ls.idx)); });
  }
  check("Ban do HSK: thu tu nut khop thu tu buoc di hoc (ca 6 chang)", JSON.stringify(domKeys) === JSON.stringify(expKeys), "dom=" + domKeys.length + " exp=" + expKeys.length);

  // ---------- (f) nut "Hoc tiep" di theo luong moi ----------
  // TOEIC: trang thai trang -> buoc dau tien cua luong moi; xong 3 buoc dau -> buoc thu 4 cua luong moi
  wn.eval("state.track='tc'; go('home');");
  check("TOEIC Hoc tiep (trang) = buoc dau luong moi", wn.eval("tcNextStep().id") === tc[0].steps[0]);
  tc[0].steps.slice(0, 3).forEach((id) => wn.eval("tcMarkDone('" + id + "');"));
  check("TOEIC Hoc tiep (xong 3 buoc) = buoc thu 4 luong moi", wn.eval("tcNextStep().id") === tc[0].steps[3]);
  // TOPIK: xong het chang Hangul -> buoc dau Cap 1 luong moi; xong 3 buoc -> buoc thu 4
  wn.eval("state.track='tp'; go('home');");
  tp[0].steps.forEach((id) => wn.eval("state.tpDone['" + id + "']=true;"));
  check("TOPIK Hoc tiep (xong Hangul) = buoc dau Cap 1 luong moi", wn.eval("tpNextStep().id") === tp[1].steps[0]);
  tp[1].steps.slice(0, 3).forEach((id) => wn.eval("state.tpDone['" + id + "']=true;"));
  check("TOPIK Hoc tiep (xong 3 buoc Cap 1) = buoc thu 4 luong moi", wn.eval("tpNextStep().id") === tp[1].steps[3]);
  // IELTS: co "Tiep theo" tren Ban do roi vao hang dau tien cua chuong (trang thai trang)
  wn.eval("state.track='rb'; go('roadmap');");
  const firstFlag = app.querySelector('[data-ch-steps="Band 2,0"] [data-rstep] .cl-flag');
  const firstRow = app.querySelector('[data-ch-steps="Band 2,0"] [data-rstep="Band 2,0:0"]');
  check("IELTS (V5 01/11) hang dau chuong Band 2,0 khong con chip 'Tiep theo' gay nham, buoc tiep theo that (classroom) co 'Ban dang o day'", !!firstRow && !(firstRow.querySelector(".cl-flag") && firstRow.querySelector(".cl-flag").textContent.includes("Tiếp theo")) && (function(){var r=app.querySelector('[data-step="classroom"]'); return !!r && r.textContent.includes("Bạn đang ở đây");})());
  // HSK: pinyin xong + dat o chang 2 -> muc tieu la buoc dau zhStageSeq(2) luong moi
  wn.eval("state.track='zh'; go('home');");
  wn.eval("ZH_PH_STEPS.forEach(function(s){ state.zhPhDone[s.id]=true; }); state.zhEntryPlaced={stage:2};");
  const tgt = wn.eval("zhSessionTarget()");
  const exp0 = wn.eval("zhStageSeq(2)[0].target");
  check("HSK Hoc tiep (pinyin xong, o chang 2) = buoc dau luong moi", tgt && tgt.lesson && exp0 && exp0.lesson && tgt.lesson.type === exp0.lesson.type && (tgt.lesson.setKey || tgt.lesson.idx) === (exp0.lesson.setKey || exp0.lesson.idx), JSON.stringify(tgt && tgt.lesson) + " vs " + JSON.stringify(exp0 && exp0.lesson));

  console.log("\n" + total + " checks, " + fails + " FAIL");
  process.exit(fails === 0 ? 0 : 1);
}
main();
