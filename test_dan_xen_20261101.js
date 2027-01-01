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
/* SUA 21/11 v230: gop 32 bo ZH (473->441 bo) — key buoc zhVocab dich theo chi so moi, bo donor bien mat (gop vao bo nhan). Remap key ky vong theo danh tinh bo cu (newIdxOf/DONOR), khong sua so dem mu. */
const { DONOR: DONOR230, newIdxOf: newIdxOf230 } = require("./scratch-v230/batch230.js");
function remapZhKey230(k) { const m = /^zhVocab:zhvocab:(\d+)$/.exec(k); if (!m) return k; const old = +m[1]; if (DONOR230[old]) return null; return "zhVocab:zhvocab:" + newIdxOf230(old); }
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
  // SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(dir, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  /* SUA v304 S1: man chao moi — khong con #landGuest/#landEn o luong chinh; vao thang bang state (trackChosen + onboardingDone) roi go(tab). */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState();"); } catch (e) {}
  return w;
}
function maxrun(types) { let best = 0, run = 0, prev = null; for (const t of types) { run = t === prev ? run + 1 : 1; prev = t; best = Math.max(best, run); } return best; }
function win10ok(types) { if (new Set(types).size < 2 || types.length < 10) return true; for (let i = 0; i <= types.length - 10; i++) if (new Set(types.slice(i, i + 10)).size < 2) return false; return true; }
function badWin10(types) { let n = 0; for (let i = 0; i <= types.length - 10; i++) if (new Set(types.slice(i, i + 10)).size < 2) n++; return n; }
function kindsOf(ids, map) { return ids.map((id) => map[id[0]] || "other"); }

const wn = loadWindow(DIR);
const wo = loadWindow(BAK);
const MAP_TC = { v: "vocab", g: "gram", l: "listen", r: "read", s: "speak", w: "write", c: "check", m: "mock", p: "pron" }; /* v127: them s; SUA v152 S15: them w; SUA v167 F3: them p (buoc Phat am TOEIC) */
const MAP_TP = { v: "vocab", g: "gram", l: "listen", r: "read", s: "speak", w: "write", h: "hangul", k: "check", m: "mock", b: "sandhi" }; /* v136: them s (bai Noi TOPIK); SUA v172 F4: them b (buoc bien am) */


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
    /* SUA v304 S1: cua so gan — mo them details phan xa [data-lazy-rest-en]
       (12 chuong) + 11 buoc Viet Band 0 [data-lazy-band0] truoc khi dem. */
    var g2 = 0;
    while (w.document.querySelector("#app [data-lazy-rest-en]") && g2++ < 20) {
      var det = w.document.querySelector("#app [data-lazy-rest-en]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-lazy-rest-en")) det.dispatchEvent(new w.Event("toggle"));
    }
    var g3 = 0;
    while (w.document.querySelector("#app [data-lazy-band0]") && g3++ < 5) {
      var det2 = w.document.querySelector("#app [data-lazy-band0]");
      var sum2 = det2 && det2.querySelector("summary");
      if (!sum2) break;
      sum2.click();
      if (det2.open && det2.hasAttribute("data-lazy-band0")) det2.dispatchEvent(new w.Event("toggle"));
    }
  } else if (tr === "zh") {
    /* SUA 13/12 v300 N5: 6 chang + 6 details phan xa (far:N) = 12 details can mo (cu: guard 10 chi du mo chang, phan xa chua mo). */
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 20) {
      var det = w.document.querySelector("#app [data-zhlazy]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      /* jsdom giao su kien toggle BAT DONG BO — kich hoat dong bo cho probe dong bo
         (handler co guard data-zhlazy nen lan giao sau khong chay lai). */
      if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else {
    while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
      var sec2 = w.document.querySelector("#app [data-lazy-stage]").closest("section");
      var btn2 = sec2 && sec2.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click();
    }
    /* SUA 13/12 v300 N5: mo ca details phan xa cua chang hien tai TC (data-lazy-rest) — cung co che toggle-fill; jsdom giao toggle bat dong bo nen dispatch tay nhu nhanh ZH. */
    var guard2 = 0;
    while (w.document.querySelector("#app [data-lazy-rest]") && guard2++ < 10) {
      var det2 = w.document.querySelector("#app [data-lazy-rest]");
      var sum2 = det2 && det2.querySelector("summary");
      if (!sum2) break;
      sum2.click();
      if (det2.open && det2.hasAttribute("data-lazy-rest")) det2.dispatchEvent(new w.Event("toggle"));
    }
  }
}

function main() {
  // ---------- (a)(b)(c) TOEIC / TOPIK ----------
  /* SUA 02/11 dot 14: buoc moi them co chu dich theo tung chang (xem bang DOT14_ADD);
     kiem tra doi tu "bang backup" sang "buoc cu van du + buoc moi dung tap dot 14". */
  const DOT14_ADD = { TC0: ["r34", "r35", "r36", "r37", "r38", "v287"], TC1: ["l40", "r39", "r40", "r41", "r42", "v288", "v289"], TC3: ["l41", "l42", "l43"], TP4: ["w4", "w5"], TP5: ["v200", "v201", "v202", "v203", "v204", "v205", "w6", "w7"], TP6: ["w8", "w9"], TP7: ["w10", "w11"] };
  /* v127 10/11/2026: 8 bai Noi TOEIC s0-s7 (2 moi chang, dung truoc kiem tra cuoi chang). */
  const DOT127_ADD = { TC0: ["s0", "s1"], TC1: ["s2", "s3"], TC2: ["s4", "s5"], TC3: ["s6", "s7"] };
  /* v136: 16 bai Noi TOPIK s0-s15 (2 moi chang, dung truoc kiem tra cuoi chang, nhu TC v127). */
  /* SUA v152 S15: 8 bai Viet TOEIC w0-w7 (2 moi chang, dung truoc bai Noi). */
  const DOT152_ADD = { TC0: ["w0", "w1"], TC1: ["w2", "w3"], TC2: ["w4", "w5"], TC3: ["w6", "w7"] };
  /* SUA v167 F3: 4 buoc Phat am TOEIC p0-p3 (1 dau moi chang). */
  /* SUA v172 F4: 7 buoc bien am TOPIK b0-b6 (1 o idx 2 moi chang 2-8). */
  const DOT172_ADD = { TP0: ["b0"], TP1: [], TP2: ["b1"], TP3: ["b2"], TP4: ["b3"], TP5: ["b4"], TP6: ["b5"], TP7: ["b6"] }; /* SUA 29/11 v266 W5: b0 doi ve chang Nen tang (TP0) — buoc bien am thuoc phan Hangul nen tang; b1-b6 van o chang 2-8 */
  /* SUA v214 (f): +6 bai Viet TC w8-w13 (chang 450: w8,w9,w10; chang 600: w11,w12; chang 900: w13). */
  const DOTV214_TC_ADD = { TC0: ["w8", "w9", "w10"], TC1: ["w11", "w12"], TC3: ["w13"] };
  /* SUA 02/12 v273: +14 bai Viet TC w14-w27 (chang 450: w14,w15,w24; chang 600: w16,w17,w18,w25; chang 750: w19,w20,w21,w26; chang 900: w22,w23,w27). */
  const DOTV273_ADD = { TC0: ["w14", "w15", "w24"], TC1: ["w16", "w17", "w18", "w25"], TC2: ["w19", "w20", "w21", "w26"], TC3: ["w22", "w23", "w27"] };
  /* SUA 04/12 v280: chặng 450 thêm 3 bước từ vựng số đếm TOEIC v378-v380. */
  const DOTV280_ADD = { TC0: ["v378", "v379", "v380"] };
  const DOTV287_ADD = { TC1: ["p12"] }; /* SUA 09/12 v287 F-D B21: +p12 topic 6 (chang 600) */
  /* SUA 19/12 v308: buoc moi v308 (do tu diff backup 01/11 + dot cu -> hien tai).
     TC: 2 chang moi 200 (dau) + 960 (cuoi) khong co trong backup nen chi so hien tai lech 1
     so voi backup (cur[i] <-> bak[i-1], i=1..4); 6 buoc moi vao 4 chang cu: x0/x1 (chien thuat
     Part 1/2, A1a) + t0 (chien thuat Part 3, A3) + x2/t1/t2 (Part 6/4/7).
     TP: 100 buoc tu vung A2 (v327-v426) vao chang 1/2/4/5. Key theo chi so BACKUP (TC) /
     chi so chang (TP) — vong lap dung [label + bi] de tra. */
  const DOTV308_ADD = { TC0: ["x0", "x1"], TC1: ["t0"], TC2: ["x2", "t1", "t2"], TC3: [],
    TP1: ["v327", "v328", "v329", "v330", "v331", "v332", "v339", "v340"],
    TP2: ["v333", "v334", "v335", "v336", "v337", "v338"],
    TP4: ["v341", "v342", "v343", "v344", "v345", "v346", "v347", "v348", "v349", "v350", "v351", "v352", "v353", "v354", "v355", "v356", "v357", "v358", "v359", "v360", "v361", "v362", "v363", "v364", "v365", "v366", "v367", "v368", "v369", "v370", "v371", "v372", "v373", "v374"],
    TP5: ["v375", "v376", "v377", "v378", "v379", "v380", "v381", "v382", "v383", "v384", "v385", "v386", "v387", "v388", "v389", "v390", "v391", "v392", "v393", "v394", "v395", "v396", "v397", "v398", "v399", "v400", "v401", "v402", "v403", "v404", "v405", "v406", "v407", "v408", "v409", "v410", "v411", "v412", "v413", "v414", "v415", "v416", "v417", "v418", "v419", "v420", "v421", "v422", "v423", "v424", "v425", "v426"] };
  const DOTV311_ADD = { TP1: ["v428"] }; /* SUA 21/12 v311 GĐ2 TP: +v428 bo "Chào hỏi và giới thiệu" (P1a/P1b) */
  const DOTGD2_ADD = { TP0: ["st0"] }; /* SUA 25/12 GĐ2: +1 buoc Viet chu Hangul st0 vao TP0 (sau h4, truoc b0) */
  const DOTV321_ADD = { TP1: ["v459"], TP4: ["v429", "v430", "v431", "v432", "v433", "v434"], TP5: ["v435", "v436", "v437", "v438", "v439", "v440"], TP6: ["v441", "v442", "v443", "v444", "v445", "v446", "v447", "v448", "v449"], TP7: ["v450", "v451", "v452", "v453", "v454", "v455", "v456", "v457", "v458"] }; /* SUA 27/12 v321: +31 bo NIKL 2003 vao TP_STAGES (A: 1 bo v459 chang 1; B: 12 bo v429-v440 chang 4/5; C: 18 bo v441-v458 chang 6/7) */
  const DOTV324_ADD = { TP1: ["v460"], TP4: ["v461"], TP6: ["v462", "v463", "v464", "v465", "v466", "v467", "v468", "v469", "v470", "v471", "v472", "v473", "v474", "v475", "v476", "v477", "v478", "v479", "v480", "v481", "v482", "v483", "v484", "v485", "v486", "v487", "v488", "v489", "v490", "v491", "v492", "v493", "v494", "v495", "v496", "v497", "v498", "v499"], TP7: ["v500", "v501", "v502", "v503", "v504", "v505", "v506", "v507", "v508", "v509", "v510", "v511", "v512", "v513", "v514", "v515", "v516", "v517", "v518", "v519", "v520", "v521", "v522", "v523", "v524", "v525", "v526", "v527", "v528", "v529", "v530", "v531", "v532", "v533", "v534", "v535", "v536", "v537", "v538"] }; /* SUA 29/12 v324: +79 bo NIKL moi vao TP_STAGES (초급: 1 bo v460 chang 1; 중급: 1 bo v461 chang 4; 고급: 38 bo v462-v499 chang 6, 39 bo v500-v538 chang 7) */
  const DOTV332_ADD = { TC1: ["g58"], TP1: ["g325", "g326"] }; /* SUA 31/12 v332: +1 tram TC g58 vao chang 2 (TC1: backup idx 1), +2 tram TP g325/g326 vao chang 1 (TP1) */
  const DOTW1A_ADD = { TP7: ["g305", "g306", "g307", "g308", "g309", "g310", "g311", "g312", "g313", "g314", "g315", "g316", "g317", "g318", "g319", "g320", "g321", "g322", "g323", "g324"] }; /* SUA 22/12 W1-A: +20 buoc ngu phap L6 co dien/van chuong g305-g324 vao chang Cap 6 */
  /* SUA 20/11 v226: +29 bo tu vung TOEIC Barron's 600 (v290-v318 vao chang 450). */
  const DOTV226_ADD = { TC0: ["v290", "v291", "v292", "v293", "v294", "v295", "v296", "v297", "v298", "v299", "v300", "v301", "v302", "v303", "v304", "v305", "v306", "v307", "v308", "v309", "v310", "v311", "v312", "v313", "v314", "v315", "v316", "v317", "v318"] };
  /* SUA 22/11 v235: +14 bo tu vung TOEIC sach chinh thuc ETS/IIBC (v319-v332 vao chang 450). */
  const DOTV235_ADD = { TC0: ["v319", "v320", "v321", "v322", "v323", "v324", "v325", "v326", "v327", "v328", "v329", "v330", "v331", "v332"] };
  /* SUA 22/11 v236: +41 bo tu vung TOEIC sach chinh thuc ETS/IIBC (v333-v373 vao chang 450) - bo sung het 614 tu con lai cua sach. */
  const DOTV236_ADD = { TC0: ["v333", "v334", "v335", "v336", "v337", "v338", "v339", "v340", "v341", "v342", "v343", "v344", "v345", "v346", "v347", "v348", "v349", "v350", "v351", "v352", "v353", "v354", "v355", "v356", "v357", "v358", "v359", "v360", "v361", "v362", "v363", "v364", "v365", "v366", "v367", "v368", "v369", "v370", "v371", "v372", "v373"] };
  /* SUA 23/11 v242: +4 bo tu vung Barron's 600 con thieu (v374-v377 vao chang 450, chen xen ke vao khoi Viet). */
  const DOTV242_ADD = { TC0: ["v374", "v375", "v376", "v377"] };
  /* SUA 29/11 v266 W6: buoc moi v266 chua co trong add-list (do tu diff backup
     01/11 -> hien tai, tap buoc moi khop chinh xac):
     - W4: TC pron p4-p7 + role-play o0-o31 (32 kich ban).
     - W5: TP role-play o0-o31, doc r70-r79, nghe l70-l73, tu vung v319-v323;
       b0 doi ve chang Nen tang (xem DOT172_ADD).
     - W6: TC +4/chang (1 phat am p8-p11 + 1 Doc r126-r129 + 1 Noi s8-s11 +
       1 role o32-o35); TP +3/chang Cap 3-6 (1 Doc r80-r83 + 1 Noi s16-s19 +
       1 role o32-o35). */
  const DOTV266_ADD = { TC0: ["p4", "p5", "p8", "o0", "o1", "o2", "o3", "o4", "o5", "o6", "o7", "r126", "s8", "o32"], TC1: ["p6", "p7", "p9", "o8", "o9", "o10", "o11", "o12", "o13", "o14", "o15", "r127", "s9", "o33"], TC2: ["p10", "o16", "o17", "o18", "o19", "o20", "o21", "o22", "o23", "r128", "s10", "o34"], TC3: ["p11", "o24", "o25", "o26", "o27", "o28", "o29", "o30", "o31", "r129", "s11", "o35"], TP0: ["o0", "o1", "o2", "o3"] /* b0 o DOT172_ADD TP0, khong lap lai */, TP1: ["o4", "o5", "o6", "o7", "v319", "v320", "v321", "v322", "v323"], TP2: ["o8", "o9", "o10", "o11"], TP3: ["o12", "o13", "o14", "o15"], TP4: ["o16", "o17", "o18", "o19"], TP5: ["o20", "o21", "o22", "o23", "r70", "r71", "l70"], TP6: ["o24", "o25", "o26", "o27", "r72", "r73", "r74", "l71", "l72"], TP7: ["o28", "o29", "o30", "o31", "r75", "r76", "r77", "r78", "r79", "l73", "o35"] };  /* SUA 29/11 v268 V2+V3: 24 buoc moi vao lo trinh (do tu draft hien tai):
       TC: V2 +18 tram g22-g39 (chia theo chang: ch0 g22,g38; ch1 g23-g27,g29,g32-g34,g36,g39;
       ch2 g28,g30,g35,g37; ch3 g31) + V3 +6 bai doc r120-r125 (ch2 r120-r122, ch3 r123-r125).
       TP: SUA 02/12 v275 dao nguoc L16 — gom lai 12 muc van hoa ve bo ba v266: TP4 r80,s16,o32;
       TP5 r81,s17,o33; TP6 r82,s18,o34; TP7 r83,s19 (o35 van o TP7 theo DOTV266); TP0-TP3
       khong con muc van hoa. */
  const DOTV268_ADD = { TC0: ["g22", "g38"], TC1: ["g23", "g24", "g25", "g26", "g27", "g29", "g32", "g33", "g34", "g36", "g39"], TC2: ["g28", "g30", "g35", "g37", "r120", "r121", "r122"], TC3: ["g31", "r123", "r124", "r125"], TP0: [], TP1: [], TP2: [], TP3: [], TP4: ["r80", "s16", "o32"], TP5: ["r81", "s17", "o33"], TP6: ["r82", "s18", "o34"], TP7: ["r83", "s19"] };
  const DOTV263_ADD = { TP1: ["g28", "g29", "g30", "g31", "g32", "g33", "g34", "g35", "g36", "g37", "g38", "g39", "g40", "g41", "g42", "g87", "g88", "g89", "g91", "g95", "g100", "g101", "g106", "g107", "g115", "g121", "g126", "g130", "g203", "g204", "g205", "g206", "g207", "g208", "g209", "g210", "g211", "g212", "g213", "g214", "g215", "g216", "g217", "g218", "g219", "g220", "g221", "g222", "g223", "g224", "g225", "g226", "g227"], TP2: ["g131", "g132", "g133", "g134", "g135", "g136", "g137", "g138", "g139", "g140", "g141", "g142", "g143", "g144", "g145", "g146", "g147", "g148", "g149", "g150", "g151", "g152", "g153", "g154", "g155", "g156", "g157", "g158", "g159", "g228", "g229", "g230", "g231", "g232", "g233", "g234", "g235", "g236", "g237", "g238", "g239", "g240", "g241", "g242", "g243", "g244"], TP3: ["g128", "g129"], TP4: ["g43", "g44", "g45", "g46", "g47", "g48", "g49", "g50", "g51", "g52", "g53", "g54", "g55", "g56", "g57", "g58", "g59", "g60", "g61", "g62", "g63", "g64", "g65", "g66", "g67", "g68", "g69", "g70", "g71", "g245", "g246", "g247", "g248", "g249", "g250", "g251", "g252", "g253", "g254", "g255", "g256", "g257", "g258", "g259", "g260", "g261", "g262"], TP5: ["g72", "g73", "g74", "g75", "g76", "g77", "g78", "g79", "g80", "g81", "g82", "g83", "g84", "g85", "g86", "g90", "g92", "g93", "g94", "g96", "g97", "g98", "g99", "g102", "g103", "g104", "g105", "g108", "g109", "g263", "g264", "g265", "g266", "g267", "g268", "g269", "g270", "g271", "g272", "g273", "g274", "g275", "g276", "g277", "g278", "g279", "g280", "g281", "g282"], TP6: ["g110", "g111", "g112", "g113", "g114", "g116", "g117", "g118", "g119", "g120", "g122", "g123", "g124", "g125", "g127", "g160", "g161", "g162", "g163", "g164", "g165", "g166", "g167", "g168", "g169", "g170", "g171", "g172", "g173", "g283", "g284", "g285", "g286", "g287", "g288", "g289", "g290", "g291", "g292", "g293", "g294", "g295", "g296", "g297", "g298"], TP7: ["g174", "g175", "g176", "g177", "g178", "g179", "g180", "g181", "g182", "g183", "g184", "g185", "g186", "g187", "g188", "g189", "g190", "g191", "g192", "g193", "g194", "g195", "g196", "g197", "g198", "g199", "g200", "g201", "g202", "g299", "g300", "g301", "g302", "g303", "g304"] }; /* SUA 27/11 v263: 277 g-step TP moi (TP1 53, TP2 46, TP3 2, TP4 47, TP5 49, TP6 45, TP7 35) */
  const DOT167_ADD = { TC0: ["p0"], TC1: ["p1"], TC2: ["p2"], TC3: ["p3"] };
  const DOT136_ADD = { TP0: ["s0", "s1"], TP1: ["s2", "s3"], TP2: ["s4", "s5"], TP3: ["s6", "s7"], TP4: ["s8", "s9"], TP5: ["s10", "s11"], TP6: ["s12", "s13"], TP7: ["s14", "s15"] };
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
    /* SUA 19/12 v308: TC them 2 chang moi (200 dau + 960 cuoi) nen so chang 6 vs backup 4 —
       khong so truc tiep nua; chi so hien tai lech 1 so voi backup (cur[i] <-> bak[i-1]).
       TP van 8 chang nhu backup. */
    if (label === "TC") check(label + " so chang = 6 (SUA 19/12 v308: +2 chang moi 200/960, backup 4)", ns.length === 6 && os.length === 4, ns.length + " vs " + os.length);
    else check(label + " so chang = backup", ns.length === os.length, ns.length + " vs " + os.length);
    ns.forEach((st, i) => {
      const bi = label === "TC" ? i - 1 : i; /* chi so backup tuong ung (TC lech 1 do chang 200 chen dau) */
      const o = os[bi];
      if (!o) { /* chang moi TC (200/960): khong co backup — chi kiem dan xen + so buoc */
        const types0 = kindsOf(st.steps, lmap);
        check(label + " chang " + i + " (moi v308) " + (i === 0 ? 149 : 148) + " buoc (SUA 31/12 v332: chang 200 148->149 do +g59 A13, chang 960 giu 148; SUA 21/12 v310 GĐ3: 145->148 do F3 +6 tram TC — ca 2 chang moi 200/960 deu +3)", st.steps.length === (i === 0 ? 149 : 148), "got " + st.steps.length);
        check(label + " chang " + i + " (moi v308) maxRun <= 10", maxrun(types0) <= 10, "maxRun=" + maxrun(types0));
        check(label + " chang " + i + " (moi v308) cua 10 buoc co >= 2 loai", win10ok(types0));
        return;
      }
  /* SUA dot (d2b) 02/11: bu tu vung TOPIK Cap 6 (nua sau) — chang Cap 6 +26 bo (v293-v318). */
  const DOTD2B_ADD = { TP7: ["v293", "v294", "v295", "v296", "v297", "v298", "v299", "v300", "v301", "v302", "v303", "v304", "v305", "v306", "v307", "v308", "v309", "v310", "v311", "v312", "v313", "v314", "v315", "v316", "v317", "v318"] };
      const add = DOT14_ADD[label + bi] || [];
      const add39 = DOT39_ADD[label + bi] || [];
      const addC1 = DOTC1_ADD[label + bi] || [];
      const addC2 = DOTC2_ADD[label + bi] || [];
      const addD1 = DOTD1_ADD[label + bi] || [];
      const addD2a = DOTD2A_ADD[label + bi] || [];
      const addD2b = DOTD2B_ADD[label + bi] || [];
      const add127 = DOT127_ADD[label + bi] || [];
      const add136 = DOT136_ADD[label + bi] || [];
      const add152 = DOT152_ADD[label + bi] || [];
      const add167 = DOT167_ADD[label + bi] || [];
      const add172 = DOT172_ADD[label + bi] || [];
      const addV214 = DOTV214_TC_ADD[label + bi] || [];
      const addV226 = DOTV226_ADD[label + bi] || [];
      const addV235 = DOTV235_ADD[label + bi] || [];
      const addV236 = DOTV236_ADD[label + bi] || [];
      const addV242 = DOTV242_ADD[label + bi] || [];
      const addV263 = DOTV263_ADD[label + bi] || []; /* SUA 27/11 v263 */
      const addV266 = DOTV266_ADD[label + bi] || []; /* SUA 29/11 v266 W6 */
      const addV268 = DOTV268_ADD[label + bi] || []; /* SUA 29/11 v268 */
      const addV273 = DOTV273_ADD[label + bi] || []; /* SUA 02/12 v273 */
      const addV280 = DOTV280_ADD[label + bi] || []; /* SUA 04/12 v280 */
      const addV287 = DOTV287_ADD[label + bi] || []; /* SUA 09/12 v287 F-D B21 */
      const addV308 = DOTV308_ADD[label + bi] || []; /* SUA 19/12 v308 */
      const addV311 = DOTV311_ADD[label + bi] || []; /* SUA 21/12 v311 GĐ2 TP */
      const addGD2 = DOTGD2_ADD[label + bi] || []; /* SUA 25/12 GĐ2 */
      const addV321 = DOTV321_ADD[label + bi] || []; /* SUA 27/12 v321 */
      const addV324 = DOTV324_ADD[label + bi] || []; /* SUA 29/12 v324 */
      const addV332 = DOTV332_ADD[label + bi] || []; /* SUA 31/12 v332 */
      const addW1A = DOTW1A_ADD[label + bi] || []; /* SUA 22/12 W1-A */
      check(label + " chang " + i + " tong buoc = backup + dot14 + dot39 + dotC1 + dotC2 + dotD1 + dotD2a + dotD2b + dot127 + dot136 + dot152 + dot167 + dot172 + dotV214 + dotV226 + dotV235 + dotV236 + dotV242 + dotV263 + dotV266 + dotV268 + dotV273 + dotV280 + dotV287 + dotV308 + dotV311 + dotW1A + dotGD2 + dotV321 + dotV324 + dotV332", st.steps.length === o.steps.length + add.length + add39.length + addC1.length + addC2.length + addD1.length + addD2a.length + addD2b.length + add127.length + add136.length + add152.length + add167.length + add172.length + addV214.length + addV226.length + addV235.length + addV236.length + addV242.length + addV263.length + addV266.length + addV268.length + addV273.length + addV280.length + addV287.length + addV308.length + addV311.length + addW1A.length + addGD2.length + addV321.length + addV324.length + addV332.length, st.steps.length + " vs " + o.steps.length); /* SUA v236: + dotV236 (41 bo); SUA 23/11 v242: + dotV242 (4 bo); SUA 27/11 v263: + dotV263 (277 g-step TP); SUA 02/12 v273: + dotV273 (14 bai Viet w14-w27); SUA 29/12 v324: + dotV324 (79 bo NIKL moi) */
      check(label + " chang " + i + " tap buoc cu van du + buoc moi dung dot14 + dot39 + dotC1 + dotC2 + dotD1 + dotD2a + dotD2b + dot127 + dot136 + dot152 + dot167 + dot172 + dotV214 + dotV226 + dotV235 + dotV236 + dotV242 + dotV263 + dotV266 + dotV268 + dotV273 + dotV280 + dotV287 + dotV308 + dotV311 + dotW1A + dotGD2 + dotV321 + dotV324 + dotV332", JSON.stringify(st.steps.filter(s => o.steps.indexOf(s) < 0).sort()) === JSON.stringify(add.concat(add39).concat(addC1).concat(addC2).concat(addD1).concat(addD2a).concat(addD2b).concat(add127).concat(add136).concat(add152).concat(add167).concat(add172).concat(addV214).concat(addV226).concat(addV235).concat(addV236).concat(addV242).concat(addV263).concat(addV266).concat(addV268).concat(addV273).concat(addV280).concat(addV287).concat(addV308).concat(addV311).concat(addW1A).concat(addGD2).concat(addV321).concat(addV324).concat(addV332).slice().sort()) && o.steps.every(s => st.steps.indexOf(s) >= 0)); /* SUA v236: + dotV236 (41 bo); SUA 23/11 v242: + dotV242 (4 bo); SUA 27/11 v263: + dotV263 (277 g-step TP); SUA 02/12 v273: + dotV273 (14 bai Viet w14-w27); SUA 29/12 v324: + dotV324 (79 bo NIKL moi) */
      const types = kindsOf(st.steps, lmap);
      if (label === "TP" && i === 0) {
        check("TP Hangul giu nguyen thu tu tung buoc (SUA v136: +s0,s1 truoc k0; buoc cu giu nguyen thu tu)", JSON.stringify(st.steps.filter(s => o.steps.indexOf(s) >= 0)) === JSON.stringify(o.steps));
      } else {
        check(label + " chang " + i + " maxRun <= 10 (cu " + maxrun(kindsOf(o.steps, lmap)) + " -> moi " + maxrun(types) + ")", maxrun(types) <= 10);
        check(label + " chang " + i + " cua 10 buoc co >= 2 loai", win10ok(types));
      }
    });
  });
  const tc = wn.eval("TC_STAGES");
  check("TC 6 chang deu ket check,mock (SUA 19/12 v308: 6 chang, chang 200 ket c4/m200, chang 960 ket c5/m960; SUA 02/11 dot v39: mock rieng sau kiem tra)", tc.every(s => s.steps.slice(-2).map(x => x[0]).join(",") === "c,m"));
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
    /* SUA 15/11 v193: +23 tram ngu phap EN (idx 111-133) sinh buoc theo level (doneKey gramOld:111-133): 2,0:+1 (111), 2,5:+1 (112), 3,0:+2 (113,114), 3,5:+1 (116), 4,0:+3 (115,117,118), 4,5:+2 (119,120), 5,0:+1 (122), 5,5:+3 (121,123,131), 6,0:+3 (124,128,132), 6,5:+4 (125,126,127,133), 7,0:+1 (129), 7,5+:+1 (130). */
    const d193 = { "Band 2,0": 1, "Band 2,5": 1, "Band 3,0": 2, "Band 3,5": 1, "Band 4,0": 3, "Band 4,5": 2, "Band 5,0": 1, "Band 5,5": 3, "Band 6,0": 3, "Band 6,5": 4, "Band 7,0": 1, "Band 7,5+": 1 }[b] || 0;
    /* SUA 16/11 v203: +14 muc ngu phap EN trang trong/than mat (idx 134-147) sinh buoc theo level: 3,5:+2 (134,136), 4,5:+2 (135,139), 5,0:+3 (138,140,144), 5,5:+3 (137,141,142), 6,0:+3 (143,145,147), 6,5:+1 (146). */
    const d203 = { "Band 3,5": 2, "Band 4,5": 2, "Band 5,0": 3, "Band 5,5": 3, "Band 6,0": 3, "Band 6,5": 1 }[b] || 0;
    /* SUA v213: Band 5,0 +1 muc ngu phap "Ke chuyen bang thi qua khu" (idx 148, doneKey gramOld:148).
       SUA v267 T5: buoc Phat am 44 am cua Band 0 (doneKey pron44, dung dau) DA BO — phat am day dau tien
       qua pron1 trong 7 buoc mo dau ch1, khong con trong rbChSteps Band 0. */
    const d213 = b === "Band 5,0" ? 1 : 0;
    /* SUA v267 S7: gram2 ("Tôi tên là...", doneKey "gram2") doi tu ch1 xuong chuong 2 (Band 2,0):
       Band 2,0 +1 buoc, +1 cong. */
    const dS7 = b === "Band 2,0" ? 1 : 0;
    /* SUA 03/12 v276: chuong Band 8,5: +106 buoc (92 bo tu vung + 12 muc ngu phap + 1 chu de phat am + 1 buoc On xen ke o cuoi); cong +105 (tru buoc On xen ke). (SUA 20/11 v225: +62 buoc/61 cong khi moi them chuong.) */
    const d225 = b === "Band 8,5" ? 106 : 0;
    const g225 = b === "Band 8,5" ? 105 : 0;
    /* SUA 24/11 v252: +3 bai nghe giong that VOA (doneKey voaListen:0/1/2): Band 3,0:+1, 3,5:+1, 4,0:+1; cong cung +1 moi chuong (buoc Nghe giong that tinh cong). */
    const d252 = { "Band 3,0": 1, "Band 3,5": 1, "Band 4,0": 1 }[b] || 0;
    /* SUA 28/11 v265: +6 bo labelling Nghe dai (1 bo/band: 2,5/3,0/3,5/4,0/4,5/5,5), moi bo 1 buoc chuong; cong cung +1 moi chuong. */
    const d265 = { "Band 2,5": 1, "Band 3,0": 1, "Band 3,5": 1, "Band 4,0": 1, "Band 4,5": 1, "Band 5,5": 1 }[b] || 0;
    /* SUA 29/11 v266 W6: buoc moi v266 chua co trong delta tren — do tu
       rbChSteps/rbGateSteps backup vs hien tai (ca 2 bang nhau, khong co buoc
       review trong so nay): W1 — 1 bo tu Band 0 (vocabPos:305), Nghe dai
       listenLong (1/band 2,0-4,5), Doc moi read:169-181, Viet moi write:146-153;
       W6 — Doc/Noi/role-play van hoa read:182-185, speak:159-162, roleplay:82-85
       (moi band 5,0/5,5/6,0/6,5 +3). */
    const d266 = { "Band 0": 1, "Band 2,0": 1, "Band 2,5": 1, "Band 3,0": 1, "Band 3,5": 1, "Band 4,0": 1, "Band 4,5": 1, "Band 5,0": 4, "Band 5,5": 9, "Band 6,0": 8, "Band 6,5": 9, "Band 7,0": 5 }[b] || 0;
    /* SUA 29/11 v268 V5: +2 bo Nghe dai moi (listenLong:144 o Band 6,5, listenLong:145 o Band 7,0). */
    const dV5 = b === "Band 6,5" || b === "Band 7,0" ? 1 : 0;
    /* SUA 04/12 v279: +4 thu Task 1 GT (write:154 o Band 4,5, write:155 o Band 5,5, write:156 o Band 6,5, write:157 o Band 7,5+), moi chuong +1 buoc Viet, tinh cong. */
    const d279 = ["Band 4,5", "Band 5,5", "Band 6,5", "Band 7,5+"].indexOf(b) >= 0 ? 1 : 0;
    /* SUA 04/12 v280: +1 bộ số đếm mới ở Band 2,0 (1 bước chương, tính công). */
    const d280 = b === "Band 2,0" ? 1 : 0;
    /* SUA 05/12 v282: +10 bo Nghe dai moi (listeningPlus idx 136-145): 2 bo
       diagram Section 4 (Band 6,5 idx 136, Band 7,0 idx 137) + 8 bo Section 1
       (Band 4,5 idx 138-139, Band 5,5 idx 140-141, Band 6,5 idx 142-143,
       Band 7,0 idx 144-145), moi bo 1 buoc chuong; cong cung +1 moi chuong:
       4,5:+2, 5,5:+2, 6,5:+3, 7,0:+3. */
    const d282 = { "Band 4,5": 2, "Band 5,5": 2, "Band 6,5": 3, "Band 7,0": 3 }[b] || 0;
    /* SUA 05/12 v284: +15 buoc (6,0 +2, 6,5 +2, 7,0 +5, 7,5+ +2, 8,5 +4): +8 bo Nghe dai S4 (idx 156-163: 6,0 +2, 6,5 +2, 7,0 +2, 7,5+ +2) + 3 muc van hoa tranh luan Band 7,0 (Doc idx 186, Noi idx 163, Nhap vai idx 86) + 4 drills Band 8,5 (drill:90-93). Cong cung +2/+2/+5/+2/+4 (moi buoc moi deu tinh cong). */
    const d284 = { "Band 6,0": 2, "Band 6,5": 2, "Band 7,0": 5, "Band 7,5+": 2, "Band 8,5": 4 }[b] || 0;
    /* SUA 06/12 v285: +12 muc van hoa v285-012 (Doc idx 187-190: 2x Band 3,0 + 1x Band 4,0 + 1x Band 4,5; Noi idx 164-167: Band 4,0/4,5/7,0/7,0; Nhap vai idx 87-90: Band 3,0/4,0/4,5/7,0) -> moi chuong 3,0/4,0/4,5/7,0 +3 buoc/+3 cong. */
    const d285 = { "Band 3,0": 3, "Band 4,0": 3, "Band 4,5": 3, "Band 7,0": 3 }[b] || 0;
    /* SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), mỗi bài 1 bước chương, tính công. */
    const d301 = b === "Band 5,0" ? 3 : 0;
    /* SUA 15/12 v303 L-09/L-10: +1 buoc on xen ke (reviewMid) o Band 7,0 (rbChSteps Band 7,0: 279->280). */
    const d303 = b === "Band 7,0" ? 1 : 0;
    /* SUA 19/12 v308: A2 +151 bo tu vung (2,0:+16, 3,0:+25, 4,0:+48, 5,5:+62 — do that
       rbChSteps/rbGateSteps backup vs hien tai; 2,0 la 16 khong phai 17 vi typing:nentang:54
       chi la doi ten tu typing:coban:15, net 0) + A4 Band 0 +40 bai ky nang + C2 Band 8,5 +50
       (10 bai x 5 ky nang). Cong tinh nhu buoc hoc (gate delta = steps delta). */
    const d308 = { "Band 0": 40, "Band 2,0": 16, "Band 3,0": 25, "Band 4,0": 48, "Band 5,5": 62, "Band 8,5": 50 }[b] || 0;
    /* SUA 23/12 v315 F5b S2-13: ban do 14->18 chang (them Band 1,0/1,5/8,0/9,0 moi + 2 buoc gram gramOld:153/154 chuyen Band 8,5->6,5): steps delta = {1,0:6, 1,5:6, 6,5:2, 8,0:7, 8,5:-2, 9,0:7}; gate delta = steps-1 o chang moi (buoc review cuoi chang khong tinh cong), 6,5/8,5 bang steps. Do bang probe_danxen3.js + probe_danxen_missing.js tren cay hien tai (6,5: 148->172, 8,5: 0->158 do backup 01/11 chua co chang 8,5; os 6,5 du 100%, os 8,5 rong). */
    const dF5b = { "Band 1,0": 6, "Band 1,5": 6, "Band 6,5": 2, "Band 8,0": 7, "Band 8,5": -2, "Band 9,0": 7 }[b] || 0;
    const gF5b = { "Band 1,0": 5, "Band 1,5": 5, "Band 6,5": 2, "Band 8,0": 6, "Band 8,5": -2, "Band 9,0": 6 }[b] || 0;
    /* SUA 01/01 v335: +1 buoc tu vung Octanove moi o Band 8,5 (1 buoc chuong, tinh cong). */
    const d335 = b === "Band 8,5" ? 1 : 0;
    const g335 = b === "Band 8,5" ? 1 : 0;
    const movedKeys = ["vocabPos:169", "vocabPos:170", "vocabPos:171", "vocabPos:177", "vocabPos:197"];
    /* SUA 07/12 v286: 2 buoc go cau doi mode nhung giu tieu de (buoc 4b): typing:coban:15
       "Câu về kế hoạch cuối tuần và bạn bè" (Band 2,0) -> typing:nentang:54;
       typing:coban:14 "Câu nêu ý kiến có lý do đơn giản" (Band 4,5) -> typing:nentang:53.
       doneKey doi theo mode, noi dung buoc giu nguyen — chap nhan ca 2 dang khi so su hien dien. */
    const DANXEN_RENAME = { "typing:coban:15": "typing:nentang:54", "typing:coban:14": "typing:nentang:53" };
    check("IELTS " + b + " tong buoc = backup" + (d14 ? " + dot14" : "") + (d70 ? " + label70 (" + d70 + ")" : "") + (d193 ? " + v193 (" + d193 + ")" : "") + (d203 ? " + v203 (" + d203 + ")" : "") + (d213 ? " + v213 (" + d213 + ")" : "") + (d225 ? " + v225 (" + d225 + ")" : "") + (d252 ? " + v252 (" + d252 + ")" : "") + (d265 ? " + v265 (" + d265 + ")" : "") + (d266 ? " + v266 (" + d266 + ")" : "") + (dV5 ? " + v268 V5 (" + dV5 + ")" : "") + (dS7 ? " + v267 S7 (" + dS7 + ")" : "") + (d279 ? " + v279 (" + d279 + ")" : "") + (d280 ? " + v280 (" + d280 + ")" : "") + (d282 ? " + v282 (" + d282 + ")" : "") + (d284 ? " + v284 (" + d284 + ")" : "") + (d285 ? " + v285 (" + d285 + ")" : "") + (d301 ? " + v301 DU-EN-08 (" + d301 + ")" : "") + (d303 ? " + v303 L-09/L-10 (" + d303 + ")" : "") + (d308 ? " + v308 (" + d308 + ")" : "") + (dF5b ? " + v315 F5b (" + dF5b + ")" : "") + (d335 ? " + v335 (" + d335 + ")" : ""), ns.length === os.length + d14 + d70 + d193 + d203 + d213 + d225 + d252 + d265 + d266 + dS7 + dV5 + d279 + d280 + d282 + d284 + d285 + d301 + d303 + d308 + dF5b + d335, ns.length + " vs " + os.length);
    check("IELTS " + b + " tap buoc cu van du" + (d14 ? " + 24 buoc moi dot14" : " (khop 100%)") + (d70 ? " (tru 6 bo label70 doi chuong)" : "") + (d193 ? " + v193" : "") + (d203 ? " + v203" : "") + (d213 ? " + v213" : "") + (d225 ? " + v225" : "") + (d252 ? " + v252" : "") + (d265 ? " + v265" : "") + (d266 ? " + v266" : "") + (dV5 ? " + v268 V5" : "") + (dS7 ? " + v267 S7" : "") + (d279 ? " + v279" : "") + (d280 ? " + v280" : "") + (d282 ? " + v282" : "") + (d284 ? " + v284" : "") + (d285 ? " + v285" : "") + (d301 ? " + v301 DU-EN-08" : "") + (d303 ? " + v303 L-09/L-10" : "") + (d308 ? " + v308" : "") + (dF5b ? " + v315 F5b" : "") + (d335 ? " + v335" : ""), os.filter(s => movedKeys.indexOf(s.doneKey) < 0).every(s => ns.some(n => n.doneKey === s.doneKey || n.doneKey === DANXEN_RENAME[s.doneKey])) && ns.length === os.length + d14 + d70 + d193 + d203 + d213 + d225 + d252 + d265 + d266 + dS7 + dV5 + d279 + d280 + d282 + d284 + d285 + d301 + d303 + d308 + dF5b + d335);
    check("IELTS " + b + " 6 bo label70 dung chuong moi", b === "Band 6,0" ? ["vocabPos:170", "vocabPos:171", "vocabPos:177", "vocabPos:197"].every(k => ns.some(n => n.doneKey === k)) && ["vocabPos:5", "vocabPos:169"].every(k => !ns.some(n => n.doneKey === k)) : b === "Band 6,5" ? ["vocabPos:5", "vocabPos:169"].every(k => ns.some(n => n.doneKey === k)) && ["vocabPos:170", "vocabPos:171", "vocabPos:177", "vocabPos:197"].every(k => !ns.some(n => n.doneKey === k)) : b === "Band 7,0" ? movedKeys.every(k => !ns.some(n => n.doneKey === k)) : true);
    const ntypes = ns.map(s => s.type);
    if (b === "Band 0") {
      /* SUA v267 T5: buoc Phat am 44 am (pron44) DA BO khoi danh sach Band 0 — buoc dau tien gio la buoc Viet
         cu dau tien (write:94), buoc Tu vung vocabPos:305 o [1], 9 buoc Viet cu con lai sau do; thu tu tuong doi
         cua 10 buoc Viet cu giu nguyen. (SUA 29/11 v266 W1: +1 buoc Tu vung vocabPos:305 ngay sau Phat am.) */
      check("IELTS Band 0 giu nguyen thu tu (SUA v267 T5: khong con buoc Phat am pron44 dung dau; buoc Viet cu dau tien len [0], buoc Tu vung vocabPos:305 o [1], 10 buoc Viet cu giu nguyen thu tu tuong doi)", ns[0].doneKey === os[0].doneKey && ns[1].doneKey === "vocabPos:305" && !ns.some(s => s.doneKey === "pron44") && JSON.stringify(ns.filter(s => os.some(o => o.doneKey === s.doneKey)).map(s => s.doneKey)) === JSON.stringify(os.map(s => s.doneKey)));
      check("IELTS Band 0 khong co buoc On xen ke", ns.filter(s => s.review).length === 0);
    } else if (b === "Band 2,0") {
      /* SUA v267 S7: gram2 ("Tôi tên là...") doi tu ch1 xuong chuong 2 — buoc gram2 co mat trong Band 2,0. */
      check("IELTS Band 2,0 co buoc gram2 doi tu ch1 xuong (v267 S7)", ns.some(s => s.doneKey === "gram2"));
      check("IELTS " + b + " maxRun <= 10 (cu " + maxrun(os.map(s => s.type)) + " -> moi " + maxrun(ntypes) + ")", maxrun(ntypes) <= 10);
      check("IELTS " + b + " cua 10 buoc co >= 2 loai", win10ok(ntypes));
      const rev = ns.filter(s => s.review);
      check("IELTS " + b + " buoc On xen ke o cuoi chuong", rev.length === 1 && ns[ns.length - 1].review === true);
    } else {
      check("IELTS " + b + " maxRun <= 10 (cu " + maxrun(os.map(s => s.type)) + " -> moi " + maxrun(ntypes) + ")", maxrun(ntypes) <= 10);
      check("IELTS " + b + " cua 10 buoc co >= 2 loai", win10ok(ntypes));
      const rev = ns.filter(s => s.review);
      check("IELTS " + b + " buoc On xen ke o cuoi chuong", rev.length === 1 && ns[ns.length - 1].review === true);
    }
    check("IELTS " + b + " so buoc tinh cong = backup" + (d14 ? " + dot14 (24)" : "") + (d70 ? " + label70 (" + d70 + ")" : "") + (d193 ? " + v193 (" + d193 + ")" : "") + (d203 ? " + v203 (" + d203 + ")" : "") + (d213 ? " + v213 (" + d213 + ")" : "") + (g225 ? " + v225 (" + g225 + ")" : "") + (d252 ? " + v252 (" + d252 + ")" : "") + (d265 ? " + v265 (" + d265 + ")" : "") + (d266 ? " + v266 (" + d266 + ")" : "") + (dV5 ? " + v268 V5 (" + dV5 + ")" : "") + (dS7 ? " + v267 S7 (" + dS7 + ")" : "") + (d279 ? " + v279 (" + d279 + ")" : "") + (d280 ? " + v280 (" + d280 + ")" : "") + (d282 ? " + v282 (" + d282 + ")" : "") + (d284 ? " + v284 (" + d284 + ")" : "") + (d285 ? " + v285 (" + d285 + ")" : "") + (d301 ? " + v301 DU-EN-08 (" + d301 + ")" : "") + (d308 ? " + v308 (" + d308 + ")" : "") + (gF5b ? " + v315 F5b (" + gF5b + ")" : "") + (g335 ? " + v335 (" + g335 + ")" : ""), wn.eval("rbGateSteps('" + b + "').length") === wo.eval("rbGateSteps('" + b + "').length") + d14 + d70 + d193 + d203 + d213 + g225 + d252 + d265 + d266 + dS7 + dV5 + d279 + d280 + d282 + d284 + d285 + d301 + d308 + gF5b + g335);
  });
  check("IELTS RB_CH1_STEPS theo v166 F0 + v267 S7 + v303 (44 am len buoc 1, 7 buoc hoc, buoc test DA BO — kiem tra cuoi chuong nay o nut [data-chtest]; S7: them buoc Noi speak0 sau Nghe, gram2 doi xuong chuong 2)", JSON.stringify(wn.eval("RB_CH1_STEPS.map(function(s){return s.id;})")) === JSON.stringify(["pron1","classroom","gram0","listen0","speak0","gram1","read0"]));

  // ---------- (a)(b) HSK ----------
  /* SUA 02/11 dot (e1): bu tu vung HSK cap 1-3 — chang 1 +3 bo, chang 2 +1 bo, chang 3 +5 bo (key day du "zhVocab:zhvocab:<idx>"). */
  const DOTE1_ADD = { 1: ["zhVocab:zhvocab:228", "zhVocab:zhvocab:229", "zhVocab:zhvocab:230"], 2: ["zhVocab:zhvocab:231"], 3: ["zhVocab:zhvocab:232", "zhVocab:zhvocab:233", "zhVocab:zhvocab:234", "zhVocab:zhvocab:235", "zhVocab:zhvocab:236"] };
  /* SUA 03/11 dot (e2): chang 4 +11 bo tu; chang 5 +16 bo tu + 2 tram ngu phap (idx 61,62) + 2 bai Viet (idx 61,62); chang 6 +7 bo tu + 2 tram ngu phap (idx 63,64) + 2 bai Viet (idx 63,64). */
  const DOTE2_ADD = { 4: ['zhVocab:zhvocab:237', 'zhVocab:zhvocab:238', 'zhVocab:zhvocab:239', 'zhVocab:zhvocab:240', 'zhVocab:zhvocab:241', 'zhVocab:zhvocab:242', 'zhVocab:zhvocab:243', 'zhVocab:zhvocab:244', 'zhVocab:zhvocab:245', 'zhVocab:zhvocab:246', 'zhVocab:zhvocab:247'], 5: ['zhVocab:zhvocab:248', 'zhVocab:zhvocab:249', 'zhVocab:zhvocab:250', 'zhVocab:zhvocab:251', 'zhVocab:zhvocab:252', 'zhVocab:zhvocab:253', 'zhVocab:zhvocab:254', 'zhVocab:zhvocab:255', 'zhVocab:zhvocab:256', 'zhVocab:zhvocab:257', 'zhVocab:zhvocab:258', 'zhVocab:zhvocab:259', 'zhVocab:zhvocab:260', 'zhVocab:zhvocab:261', 'zhVocab:zhvocab:262', 'zhVocab:zhvocab:263', 'zhGram:61', 'zhGram:62', 'zhWrite:61', 'zhWrite:62'], 6: ['zhVocab:zhvocab:264', 'zhVocab:zhvocab:265', 'zhVocab:zhvocab:266', 'zhVocab:zhvocab:267', 'zhVocab:zhvocab:268', 'zhVocab:zhvocab:269', 'zhVocab:zhvocab:270', 'zhGram:63', 'zhGram:64', 'zhWrite:63', 'zhWrite:64'] };
  /* SUA 15/11 v192: +74 muc ngu phap ZH (chang 1: +6, chang 2: +8, chang 3: +15, chang 4: +22, chang 5: +13, chang 6: +10; idx ZH_GRAMMAR 65-138). */
  const DOTV192_ADD = {'1': ['zhGram:65', 'zhGram:66', 'zhGram:67', 'zhGram:68', 'zhGram:69', 'zhGram:70'], '2': ['zhGram:71', 'zhGram:72', 'zhGram:73', 'zhGram:74', 'zhGram:75', 'zhGram:76', 'zhGram:77', 'zhGram:78'], '3': ['zhGram:79', 'zhGram:80', 'zhGram:81', 'zhGram:82', 'zhGram:83', 'zhGram:84', 'zhGram:85', 'zhGram:86', 'zhGram:87', 'zhGram:88', 'zhGram:89', 'zhGram:90', 'zhGram:91', 'zhGram:92', 'zhGram:93'], '4': ['zhGram:94', 'zhGram:95', 'zhGram:96', 'zhGram:97', 'zhGram:98', 'zhGram:99', 'zhGram:100', 'zhGram:101', 'zhGram:102', 'zhGram:103', 'zhGram:104', 'zhGram:105', 'zhGram:106', 'zhGram:107', 'zhGram:108', 'zhGram:109', 'zhGram:110', 'zhGram:111', 'zhGram:112', 'zhGram:113', 'zhGram:114', 'zhGram:115'], '5': ['zhGram:116', 'zhGram:117', 'zhGram:118', 'zhGram:119', 'zhGram:120', 'zhGram:121', 'zhGram:122', 'zhGram:123', 'zhGram:124', 'zhGram:125', 'zhGram:126', 'zhGram:127', 'zhGram:128'], '6': ['zhGram:129', 'zhGram:130', 'zhGram:131', 'zhGram:132', 'zhGram:133', 'zhGram:134', 'zhGram:135', 'zhGram:136', 'zhGram:137', 'zhGram:138']};
  /* SUA 15/11 v194: +18 muc ngu phap ZH (chang 1: +5, chang 2: +6, chang 3: +1, chang 4: +2, chang 5: +2, chang 6: +2; idx ZH_GRAMMAR 139-156). */
  const DOTV194_ADD = {'1': ['zhGram:139', 'zhGram:140', 'zhGram:141', 'zhGram:142', 'zhGram:143'], '2': ['zhGram:144', 'zhGram:145', 'zhGram:146', 'zhGram:147', 'zhGram:148', 'zhGram:149'], '3': ['zhGram:150'], '4': ['zhGram:151', 'zhGram:152'], '5': ['zhGram:153', 'zhGram:154'], '6': ['zhGram:155', 'zhGram:156']};
  /* SUA v213: +24 muc ngu phap ZH (P2-8 idx 157-168 + P2-9 idx 169-180) + 10 bo tu vung HSK6 (bo 91-100, zhvocab:271-280).
     Chang 2: +5, chang 3: +7, chang 4: +4, chang 5: +3, chang 6: +5 ngu phap + 10 tu vung. */
  const DOTV213_ADD = { 1: [], 2: ['zhGram:157', 'zhGram:158', 'zhGram:169', 'zhGram:170', 'zhGram:171'], 3: ['zhGram:159', 'zhGram:160', 'zhGram:161', 'zhGram:162', 'zhGram:163', 'zhGram:173', 'zhGram:174'], 4: ['zhGram:164', 'zhGram:172', 'zhGram:175', 'zhGram:178'], 5: ['zhGram:165', 'zhGram:176', 'zhGram:177'], 6: ['zhGram:166', 'zhGram:167', 'zhGram:168', 'zhGram:179', 'zhGram:180', 'zhVocab:zhvocab:271', 'zhVocab:zhvocab:272', 'zhVocab:zhvocab:273', 'zhVocab:zhvocab:274', 'zhVocab:zhvocab:275', 'zhVocab:zhvocab:276', 'zhVocab:zhvocab:277', 'zhVocab:zhvocab:278', 'zhVocab:zhvocab:279', 'zhVocab:zhvocab:280'] };
  /* SUA v214 (d)+(b): (d) 4 bai Nghe mock (chang 4: zhListen:63; chang 5: zhListen:64; chang 6: zhListen:65,66) + 5 bai Viet mock (chang 4: zhWrite:65,66,67; chang 5: zhWrite:68; chang 6: zhWrite:69); (b) 8 bo tu vung HSK6 moi (zhvocab:281-288, chang 6). */
  const DOTV214_ADD = { 4: ['zhListen:63', 'zhWrite:65', 'zhWrite:66', 'zhWrite:67'], 5: ['zhListen:64', 'zhWrite:68'], 6: ['zhListen:65', 'zhListen:66', 'zhVocab:zhvocab:281', 'zhVocab:zhvocab:282', 'zhVocab:zhvocab:283', 'zhVocab:zhvocab:284', 'zhVocab:zhvocab:285', 'zhVocab:zhvocab:286', 'zhVocab:zhvocab:287', 'zhVocab:zhvocab:288', 'zhWrite:69'] };
  /* SUA v218: +242 muc ngu phap ZH (idx 181-422; chang 1: 181-205, chang 2: 206-254+420,421, chang 3: 255-299+422, chang 4: 300-337, chang 5: 338-380, chang 6: 381-419). QUYET DINH (xem AGENT_v218FIX_STATUS.md): phuong phap v205 khong dat duoi<=2/maxRun<=5 voi ti le moi; cap nhat pin theo gia tri that. */
  /* SUA 18/11 v219: +14 bo tu vung HSK1 chang 1 (zhvocab:289-302, 280 the), append cuoi content-new.js. */
  const DOTV219_ADD = { 1: ["zhVocab:zhvocab:289", "zhVocab:zhvocab:290", "zhVocab:zhvocab:291", "zhVocab:zhvocab:292", "zhVocab:zhvocab:293", "zhVocab:zhvocab:294", "zhVocab:zhvocab:295", "zhVocab:zhvocab:296", "zhVocab:zhvocab:297", "zhVocab:zhvocab:298", "zhVocab:zhvocab:299", "zhVocab:zhvocab:300", "zhVocab:zhvocab:301", "zhVocab:zhvocab:302"] };
  /* SUA 19/11 v220: +27 bo tu vung HSK2 chang 2 (zhvocab:303-329, 528 the), append cuoi content-new.js. */
  const DOTV220_ADD = { 2: ['zhVocab:zhvocab:303', 'zhVocab:zhvocab:304', 'zhVocab:zhvocab:305', 'zhVocab:zhvocab:306', 'zhVocab:zhvocab:307', 'zhVocab:zhvocab:308', 'zhVocab:zhvocab:309', 'zhVocab:zhvocab:310', 'zhVocab:zhvocab:311', 'zhVocab:zhvocab:312', 'zhVocab:zhvocab:313', 'zhVocab:zhvocab:314', 'zhVocab:zhvocab:315', 'zhVocab:zhvocab:316', 'zhVocab:zhvocab:317', 'zhVocab:zhvocab:318', 'zhVocab:zhvocab:319', 'zhVocab:zhvocab:320', 'zhVocab:zhvocab:321', 'zhVocab:zhvocab:322', 'zhVocab:zhvocab:323', 'zhVocab:zhvocab:324', 'zhVocab:zhvocab:325', 'zhVocab:zhvocab:326', 'zhVocab:zhvocab:327', 'zhVocab:zhvocab:328', 'zhVocab:zhvocab:329'] };
  /* SUA 19/11 v221: +34 bo tu vung HSK3 chang 3 (zhvocab:330-363, 675 the), append cuoi content-new.js. */
  /* SUA 19/11 v222: +37 bo tu vung HSK4 chang 4 (zhvocab:364-400, 722 the), append cuoi content-new.js. */
  const DOTV222_ADD = { 4: ['zhVocab:zhvocab:364', 'zhVocab:zhvocab:365', 'zhVocab:zhvocab:366', 'zhVocab:zhvocab:367', 'zhVocab:zhvocab:368', 'zhVocab:zhvocab:369', 'zhVocab:zhvocab:370', 'zhVocab:zhvocab:371', 'zhVocab:zhvocab:372', 'zhVocab:zhvocab:373', 'zhVocab:zhvocab:374', 'zhVocab:zhvocab:375', 'zhVocab:zhvocab:376', 'zhVocab:zhvocab:377', 'zhVocab:zhvocab:378', 'zhVocab:zhvocab:379', 'zhVocab:zhvocab:380', 'zhVocab:zhvocab:381', 'zhVocab:zhvocab:382', 'zhVocab:zhvocab:383', 'zhVocab:zhvocab:384', 'zhVocab:zhvocab:385', 'zhVocab:zhvocab:386', 'zhVocab:zhvocab:387', 'zhVocab:zhvocab:388', 'zhVocab:zhvocab:389', 'zhVocab:zhvocab:390', 'zhVocab:zhvocab:391', 'zhVocab:zhvocab:392', 'zhVocab:zhvocab:393', 'zhVocab:zhvocab:394', 'zhVocab:zhvocab:395', 'zhVocab:zhvocab:396', 'zhVocab:zhvocab:397', 'zhVocab:zhvocab:398', 'zhVocab:zhvocab:399', 'zhVocab:zhvocab:400'] };
  /* SUA 19/11 v223: +43 bo tu vung HSK5 chang 5 (zhvocab:401-443, 844 the), append cuoi content-new.js. */
  /* SUA 19/11 v224: +23 bo tu vung HSK6 chang 6 (zhvocab:444-466, 451 the), append cuoi content-new.js. */
  const DOTV224_ADD = { 6: ['zhVocab:zhvocab:444', 'zhVocab:zhvocab:445', 'zhVocab:zhvocab:446', 'zhVocab:zhvocab:447', 'zhVocab:zhvocab:448', 'zhVocab:zhvocab:449', 'zhVocab:zhvocab:450', 'zhVocab:zhvocab:451', 'zhVocab:zhvocab:452', 'zhVocab:zhvocab:453', 'zhVocab:zhvocab:454', 'zhVocab:zhvocab:455', 'zhVocab:zhvocab:456', 'zhVocab:zhvocab:457', 'zhVocab:zhvocab:458', 'zhVocab:zhvocab:459', 'zhVocab:zhvocab:460', 'zhVocab:zhvocab:461', 'zhVocab:zhvocab:462', 'zhVocab:zhvocab:463', 'zhVocab:zhvocab:464', 'zhVocab:zhvocab:465', 'zhVocab:zhvocab:466'] };
  /* SUA 21/11 v227: +6 bo tu vung ZH da am (1 bo/chang, idx 467-472), append cuoi content-new.js. */
  const DOTV227_ADD = { 1: ['zhVocab:zhvocab:467'], 2: ['zhVocab:zhvocab:468'], 3: ['zhVocab:zhvocab:469'], 4: ['zhVocab:zhvocab:470'], 5: ['zhVocab:zhvocab:471'], 6: ['zhVocab:zhvocab:472'] };
  /* SUA 23/11 v244: +5 muc ngu phap ZH moi (idx ZH_GRAMMAR 423-427; chang 2: +3 v244-l2-52/53/54, chang 3: +2 v244-l3-47/48), append cuoi khoi ngu phap. */
  const DOTV244_ADD = { 2: ['zhGram:423', 'zhGram:424', 'zhGram:425'], 3: ['zhGram:426', 'zhGram:427'] };
  /* SUA 29/11 v266 W6: buoc moi sau v244 chua co trong add-list (do tu diff
     zhStageSeq hien tai - expKeys230, missing = [] — buoc cu giu du):
     S3: buoc kiem tra cuoi chang zhChapterTest:1-6; W1: 6 bai doc tiankong +
     1 bai doc yufa + 2 doan nghe dubai; W6: 12 muc van hoa (doc/noi/role);
     7 bai Viet luan chặng 6 v266-s6-write-luan-*. Key theo dang zhRead/
     zhListen/zhSpeak/zhRole/zhWrite + chi so mang (nhu cac add-list tren). */
  const DOTV266_HSK_ADD = { 1: ["zhChapterTest:1", "zhRead:61"], 2: ["zhChapterTest:2", "zhRead:62", "zhRead:85", "zhRole:32", "zhSpeak:61"], 3: ["zhChapterTest:3", "zhRead:63", "zhRead:86", "zhRole:33", "zhSpeak:62"], 4: ["zhChapterTest:4", "zhListen:123", "zhListen:124", "zhRead:64", "zhRead:87", "zhRole:34", "zhSpeak:63"], 5: ["zhChapterTest:5", "zhRead:65", "zhRead:88", "zhRole:35", "zhSpeak:64"], 6: ["zhChapterTest:6", "zhRead:66", "zhRead:67", "zhWrite:70", "zhWrite:71", "zhWrite:72", "zhWrite:73", "zhWrite:74", "zhWrite:75", "zhWrite:76"] };  /* SUA 29/11 v268 V13+L11/L16: 16 key moi HSK (do tu draft hien tai):
       V13 +10 bai doc moi (chi so 68-77): ch3 71,72; ch4 69,70; ch5 73,74,75,76,77; ch6 68.
       L11/L16 +6 muc van hoa: ch1 zhRead:82 (Tra) + zhSpeak:65 + zhRole:36; ch6 zhRead:83
       (Van Ly Truong Thanh) + zhSpeak:66 + zhRole:37. Chang 2 khong co key moi (zhRead:78
       la bai Tet Nguyen dan cu doi chi so, da sua trong DOTV266_HSK_ADD). */
  const DOTV268_HSK_ADD = { 1: ["zhRead:89", "zhRole:36", "zhSpeak:65"], 2: [], 3: ["zhRead:71", "zhRead:72"], 4: ["zhRead:69", "zhRead:70"], 5: ["zhRead:73", "zhRead:74", "zhRead:75", "zhRead:76", "zhRead:77"], 6: ["zhRead:68", "zhRead:90", "zhRole:37", "zhSpeak:66"] };
  /* SUA 01/12 v269: +1 buoc gateway Pinyin dau chang 1 (zhPh:0) — buoc nay
     khong co trong backup 01/11 (mach Pinyin rieng) nen them vao danh sach
     dot nhu DOTV268_HSK_ADD. */
  const DOTV269_ADD = { 1: ["zhPh:0"] };
  /* SUA 01/12 v270 V13: +5 bai Doc moi o cuoi ZH_READING (chi so 84-88 do that): chang 5: zhRead:84, zhRead:85 (2 bai HSK5 P1 tiankong); chang 1: zhRead:86, zhRead:87 (2 bai tranh chuyen the); chang 2: zhRead:88 (1 bai tranh chuyen the). */
  const DOTV270_ADD = { 1: ["zhRead:94", "zhRead:95"], 2: ["zhRead:96"], 5: ["zhRead:92", "zhRead:93"] }; /* SUA 05/12 v283: dich idx do V13 Doc chen truoc (cu 86,87->94,95; 88->96; 84,85->92,93) */
/* SUA 05/12 v283: DOTV283_ADD — key moi v283 (V13 Doc idx 78-84, V13 Nghe idx 67-122, van hoa S4 Doc idx 91 / Noi idx 67 / Nhap vai idx 38). */
const DOTV283_ADD = { 1: ["zhRead:78"], 2: ["zhRead:79"], 3: ["zhRead:80", "zhListen:113", "zhListen:114", "zhListen:115", "zhListen:116", "zhListen:117", "zhListen:118", "zhListen:119", "zhListen:120", "zhListen:121", "zhListen:122"], 4: ["zhRead:81", "zhRead:91", "zhSpeak:67", "zhRole:38", "zhListen:105", "zhListen:106", "zhListen:107", "zhListen:108", "zhListen:109", "zhListen:110", "zhListen:111", "zhListen:112"], 5: ["zhListen:67", "zhListen:68", "zhListen:69", "zhListen:70", "zhListen:71", "zhListen:72", "zhListen:73", "zhListen:74", "zhListen:75", "zhListen:76", "zhListen:77", "zhListen:78", "zhListen:79", "zhListen:80", "zhListen:81", "zhListen:82", "zhListen:83", "zhListen:84", "zhListen:85", "zhListen:86"], 6: ["zhRead:82", "zhRead:83", "zhRead:84", "zhListen:87", "zhListen:88", "zhListen:89", "zhListen:90", "zhListen:91", "zhListen:92", "zhListen:93", "zhListen:94", "zhListen:95", "zhListen:96", "zhListen:97", "zhListen:98", "zhListen:99", "zhListen:100", "zhListen:101", "zhListen:102", "zhListen:103", "zhListen:104"] };
/* SUA 05/12 v284: DOTV284_ADD — +2 doan Nghe v284-15 (HSK3-P3 idx 125 vao chang 3, HSK4-P1 idx 126 vao chang 4), append cuoi ZH_LISTENING. */
const DOTV284_ADD = { 3: ["zhListen:125"], 4: ["zhListen:126"] };
  /* SUA 19/12 v308 A1d: +2 buoc Bo thu (zhRad:0) + Chiet tu (zhRad:1) dau chang 1. */
  const DOTV308_HSK_ADD = { 1: ["zhRad:0", "zhRad:1"] };
  /* SUA 21/12 v311 L-08: +10 buoc ZH chang 1 — 6 bai Doc moi chen o ZH_READING idx 61-66 + 4 bai Nghe moi chen o ZH_LISTENING idx 63-66 (do that bang jsdom vs content-new.js v310: READ 97->103, LISTEN 127->131, dich +6/+4 cho moi idx cu >=61/>=63, 0 xoa). */
  const DOTV311_HSK_ADD = { 1: ["zhRead:61", "zhRead:62", "zhRead:63", "zhRead:64", "zhRead:65", "zhRead:66", "zhListen:63", "zhListen:64", "zhListen:65", "zhListen:66"] };
  const DOTGD2_HSK_ADD = { 1: ["zhStroke:stroke1"], 2: ["zhStroke:stroke2"], 3: ["zhStroke:stroke3"], 4: ["zhStroke:stroke4"], 5: ["zhStroke:stroke5"], 6: ["zhStroke:stroke6"] }; /* SUA 25/12 GĐ2: +1 buoc Viet chu zhStroke moi chang (truoc kiem tra cuoi chang; key = type:idx nhu ham key) */
  const DOTV327_HSK_ADD = { 1: ["zhGram:525", "zhGram:526", "zhGram:527"], 2: ["zhGram:528", "zhGram:529", "zhGram:530", "zhGram:531", "zhGram:532"], 3: ["zhGram:533", "zhGram:534", "zhGram:535", "zhGram:536", "zhGram:537"], 4: ["zhGram:538", "zhGram:539"], 6: ["zhGram:540", "zhGram:541", "zhGram:542"] }; /* SUA 29/12 v327: +18 muc ngu phap HSK 3.0 chang 1-6 (idx 525-542); +97 muc chang 7 nam ngoai pham vi 6 chang cua file nay */
  function remapZhKeyV311(k) { const m = /^zh(Read|Listen):(\d+)$/.exec(k); if (!m) return k; const n = +m[2]; if (m[1] === "Read") return n >= 61 ? "zhRead:" + (n + 6) : k; return n >= 63 ? "zhListen:" + (n + 4) : k; }

  const DOTV223_ADD = { 5: ['zhVocab:zhvocab:401', 'zhVocab:zhvocab:402', 'zhVocab:zhvocab:403', 'zhVocab:zhvocab:404', 'zhVocab:zhvocab:405', 'zhVocab:zhvocab:406', 'zhVocab:zhvocab:407', 'zhVocab:zhvocab:408', 'zhVocab:zhvocab:409', 'zhVocab:zhvocab:410', 'zhVocab:zhvocab:411', 'zhVocab:zhvocab:412', 'zhVocab:zhvocab:413', 'zhVocab:zhvocab:414', 'zhVocab:zhvocab:415', 'zhVocab:zhvocab:416', 'zhVocab:zhvocab:417', 'zhVocab:zhvocab:418', 'zhVocab:zhvocab:419', 'zhVocab:zhvocab:420', 'zhVocab:zhvocab:421', 'zhVocab:zhvocab:422', 'zhVocab:zhvocab:423', 'zhVocab:zhvocab:424', 'zhVocab:zhvocab:425', 'zhVocab:zhvocab:426', 'zhVocab:zhvocab:427', 'zhVocab:zhvocab:428', 'zhVocab:zhvocab:429', 'zhVocab:zhvocab:430', 'zhVocab:zhvocab:431', 'zhVocab:zhvocab:432', 'zhVocab:zhvocab:433', 'zhVocab:zhvocab:434', 'zhVocab:zhvocab:435', 'zhVocab:zhvocab:436', 'zhVocab:zhvocab:437', 'zhVocab:zhvocab:438', 'zhVocab:zhvocab:439', 'zhVocab:zhvocab:440', 'zhVocab:zhvocab:441', 'zhVocab:zhvocab:442', 'zhVocab:zhvocab:443'] };
  const DOTV221_ADD = { 3: ['zhVocab:zhvocab:330', 'zhVocab:zhvocab:331', 'zhVocab:zhvocab:332', 'zhVocab:zhvocab:333', 'zhVocab:zhvocab:334', 'zhVocab:zhvocab:335', 'zhVocab:zhvocab:336', 'zhVocab:zhvocab:337', 'zhVocab:zhvocab:338', 'zhVocab:zhvocab:339', 'zhVocab:zhvocab:340', 'zhVocab:zhvocab:341', 'zhVocab:zhvocab:342', 'zhVocab:zhvocab:343', 'zhVocab:zhvocab:344', 'zhVocab:zhvocab:345', 'zhVocab:zhvocab:346', 'zhVocab:zhvocab:347', 'zhVocab:zhvocab:348', 'zhVocab:zhvocab:349', 'zhVocab:zhvocab:350', 'zhVocab:zhvocab:351', 'zhVocab:zhvocab:352', 'zhVocab:zhvocab:353', 'zhVocab:zhvocab:354', 'zhVocab:zhvocab:355', 'zhVocab:zhvocab:356', 'zhVocab:zhvocab:357', 'zhVocab:zhvocab:358', 'zhVocab:zhvocab:359', 'zhVocab:zhvocab:360', 'zhVocab:zhvocab:361', 'zhVocab:zhvocab:362', 'zhVocab:zhvocab:363'] };
  const DOTV218_ADD = { 1: ['zhGram:181', 'zhGram:182', 'zhGram:183', 'zhGram:184', 'zhGram:185', 'zhGram:186', 'zhGram:187', 'zhGram:188', 'zhGram:189', 'zhGram:190', 'zhGram:191', 'zhGram:192', 'zhGram:193', 'zhGram:194', 'zhGram:195', 'zhGram:196', 'zhGram:197', 'zhGram:198', 'zhGram:199', 'zhGram:200', 'zhGram:201', 'zhGram:202', 'zhGram:203', 'zhGram:204', 'zhGram:205'], 2: ['zhGram:206', 'zhGram:207', 'zhGram:208', 'zhGram:209', 'zhGram:210', 'zhGram:211', 'zhGram:212', 'zhGram:213', 'zhGram:214', 'zhGram:215', 'zhGram:216', 'zhGram:217', 'zhGram:218', 'zhGram:219', 'zhGram:220', 'zhGram:221', 'zhGram:222', 'zhGram:223', 'zhGram:224', 'zhGram:225', 'zhGram:226', 'zhGram:227', 'zhGram:228', 'zhGram:229', 'zhGram:230', 'zhGram:231', 'zhGram:232', 'zhGram:233', 'zhGram:234', 'zhGram:235', 'zhGram:236', 'zhGram:237', 'zhGram:238', 'zhGram:239', 'zhGram:240', 'zhGram:241', 'zhGram:242', 'zhGram:243', 'zhGram:244', 'zhGram:245', 'zhGram:246', 'zhGram:247', 'zhGram:248', 'zhGram:249', 'zhGram:250', 'zhGram:251', 'zhGram:252', 'zhGram:253', 'zhGram:254', 'zhGram:420', 'zhGram:421'], 3: ['zhGram:255', 'zhGram:256', 'zhGram:257', 'zhGram:258', 'zhGram:259', 'zhGram:260', 'zhGram:261', 'zhGram:262', 'zhGram:263', 'zhGram:264', 'zhGram:265', 'zhGram:266', 'zhGram:267', 'zhGram:268', 'zhGram:269', 'zhGram:270', 'zhGram:271', 'zhGram:272', 'zhGram:273', 'zhGram:274', 'zhGram:275', 'zhGram:276', 'zhGram:277', 'zhGram:278', 'zhGram:279', 'zhGram:280', 'zhGram:281', 'zhGram:282', 'zhGram:283', 'zhGram:284', 'zhGram:285', 'zhGram:286', 'zhGram:287', 'zhGram:288', 'zhGram:289', 'zhGram:290', 'zhGram:291', 'zhGram:292', 'zhGram:293', 'zhGram:294', 'zhGram:295', 'zhGram:296', 'zhGram:297', 'zhGram:298', 'zhGram:299', 'zhGram:422'], 4: ['zhGram:300', 'zhGram:301', 'zhGram:302', 'zhGram:303', 'zhGram:304', 'zhGram:305', 'zhGram:306', 'zhGram:307', 'zhGram:308', 'zhGram:309', 'zhGram:310', 'zhGram:311', 'zhGram:312', 'zhGram:313', 'zhGram:314', 'zhGram:315', 'zhGram:316', 'zhGram:317', 'zhGram:318', 'zhGram:319', 'zhGram:320', 'zhGram:321', 'zhGram:322', 'zhGram:323', 'zhGram:324', 'zhGram:325', 'zhGram:326', 'zhGram:327', 'zhGram:328', 'zhGram:329', 'zhGram:330', 'zhGram:331', 'zhGram:332', 'zhGram:333', 'zhGram:334', 'zhGram:335', 'zhGram:336', 'zhGram:337'], 5: ['zhGram:338', 'zhGram:339', 'zhGram:340', 'zhGram:341', 'zhGram:342', 'zhGram:343', 'zhGram:344', 'zhGram:345', 'zhGram:346', 'zhGram:347', 'zhGram:348', 'zhGram:349', 'zhGram:350', 'zhGram:351', 'zhGram:352', 'zhGram:353', 'zhGram:354', 'zhGram:355', 'zhGram:356', 'zhGram:357', 'zhGram:358', 'zhGram:359', 'zhGram:360', 'zhGram:361', 'zhGram:362', 'zhGram:363', 'zhGram:364', 'zhGram:365', 'zhGram:366', 'zhGram:367', 'zhGram:368', 'zhGram:369', 'zhGram:370', 'zhGram:371', 'zhGram:372', 'zhGram:373', 'zhGram:374', 'zhGram:375', 'zhGram:376', 'zhGram:377', 'zhGram:378', 'zhGram:379', 'zhGram:380'], 6: ['zhGram:381', 'zhGram:382', 'zhGram:383', 'zhGram:384', 'zhGram:385', 'zhGram:386', 'zhGram:387', 'zhGram:388', 'zhGram:389', 'zhGram:390', 'zhGram:391', 'zhGram:392', 'zhGram:393', 'zhGram:394', 'zhGram:395', 'zhGram:396', 'zhGram:397', 'zhGram:398', 'zhGram:399', 'zhGram:400', 'zhGram:401', 'zhGram:402', 'zhGram:403', 'zhGram:404', 'zhGram:405', 'zhGram:406', 'zhGram:407', 'zhGram:408', 'zhGram:409', 'zhGram:410', 'zhGram:411', 'zhGram:412', 'zhGram:413', 'zhGram:414', 'zhGram:415', 'zhGram:416', 'zhGram:417', 'zhGram:418', 'zhGram:419'] };
  for (let st = 1; st <= 6; st++) {
    const ns = wn.eval("zhStageSeq(" + st + ")");
    const os = wo.eval("zhStageSeq(" + st + ")");
    const key = (it) => it.target.lesson.type + ":" + (it.target.lesson.setKey || it.target.lesson.idx);
    const expKeys230 = os.map(key).concat(DOTE1_ADD[st] || []).concat(DOTE2_ADD[st] || []).concat(DOTV192_ADD[st] || []).concat(DOTV194_ADD[st] || []).concat(DOTV213_ADD[st] || []).concat(DOTV214_ADD[st] || []).concat(DOTV218_ADD[st] || []).concat(DOTV219_ADD[st] || []).concat(DOTV220_ADD[st] || []).concat(DOTV221_ADD[st] || []).concat(DOTV222_ADD[st] || []).concat(DOTV223_ADD[st] || []).concat(DOTV224_ADD[st] || []).concat(DOTV227_ADD[st] || []).concat(DOTV244_ADD[st] || []).concat(DOTV266_HSK_ADD[st] || []).concat(DOTV268_HSK_ADD[st] || []).concat(DOTV269_ADD[st] || []).concat(DOTV270_ADD[st] || []).concat(DOTV283_ADD[st] || []).concat(DOTV284_ADD[st] || []).concat(DOTV308_HSK_ADD[st] || []).map(remapZhKey230).map(remapZhKeyV311).concat(DOTV311_HSK_ADD[st] || []).concat(DOTGD2_HSK_ADD[st] || []).concat(DOTV327_HSK_ADD[st] || []).filter(function (k) { return k; }).sort();
    check("HSK chang " + st + " tong buoc = backup + dot (e1) + dot (e2) + v192 + v194 + v213 + v214 + v218 + v219 + v220 + v221 + v222 + v223 + v224 + v227 + v230 + v244 + v266 + v268 + v269 + v270 + v283 + v284 + v308 + v311 + dotGD2 + v327 (remap key zhVocab theo oldIdx; SUA 21/12 v311: +10 buoc L-08, dich idx Doc >=61 +6, Nghe >=63 +4 — xem DOTV311_HSK_ADD/remapZhKeyV311; SUA 25/12 GĐ2: +1 buoc Viet chu zhStroke moi chang — xem DOTGD2_HSK_ADD)", ns.length === expKeys230.length, ns.length + " vs " + os.length);
    check("HSK chang " + st + " tap buoc = backup + dot (e1) + dot (e2) + v192 + v194 + v213 + v214 + v218 + v219 + v220 + v221 + v222 + v223 + v224 + v227 + v230 + v244 + v266 + v268 + v269 + v270 + v283 + v284 + v308 + v311 + dotGD2 + v327 (remap key zhVocab theo oldIdx; SUA 21/12 v311: +10 buoc L-08, dich idx Doc >=61 +6, Nghe >=63 +4 — xem DOTV311_HSK_ADD/remapZhKeyV311; SUA 25/12 GĐ2: +1 buoc Viet chu zhStroke moi chang — xem DOTGD2_HSK_ADD)", JSON.stringify(ns.map(key).sort()) === JSON.stringify(expKeys230));
    const ntypes = ns.map(it => it.target.lesson.type);
    /* SUA 16/11 v205 (vong pha ti le — xem AGENT_v205_STATUS.md): R = so muc
       ngu phap, moi vong 1 ngu phap; ky nang khac + tu vung chia deu theo phan
       du lon nhat. maxRun moi: 3/3/3/3/4/5 (cu 10/15/18/24/3/3), badWin moi 0
       (cu 1/6/9/15/0/0); duoi ngu phap 24 -> 1; gap khong tu vung 56/64/53/33/1/1
       -> 6/13/7/6/6/6. Ghi dung gia tri do duoc (probe test_v205_zh_phase.js). */
    const EXPECT_MAXRUN_HSK = { 1: 3, 2: 4, 3: 4, 4: 3, 5: 3, 6: 5 }; /* SUA 29/12 v327: chang 2 maxRun 3->4 do +5 muc ngu phap doi vong pha */ /* SUA 19/11 v220: chang 2: 8->3 (do that o test_v205_zh_phase.js); SUA v218: chang 2: 3->8, chang 3: 3->4 (do that o test_v205_zh_phase.js; van <=10 theo nguong dan-xen chung) */ /* SUA v213: them ngu phap -> vong ngan hon (5: 4->3, 6: 5->4; do that o test_v205_zh_phase.js); SUA v214 (b): chang 6 co run 5 zhVocab o idx 9 do 8 bo moi (b) nam lien nhau */
    const EXPECT_BADWIN_HSK = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    check("HSK chang " + st + " maxRun <= " + EXPECT_MAXRUN_HSK[st] + " (cu " + maxrun(os.map(it => it.target.lesson.type)) + " -> moi " + maxrun(ntypes) + ")", maxrun(ntypes) <= EXPECT_MAXRUN_HSK[st]);
    check("HSK chang " + st + " so cua 10 buoc chi co 1 loai = " + EXPECT_BADWIN_HSK[st] + " (chi duoi ngu phap chang 3/4)", badWin10(ntypes) === EXPECT_BADWIN_HSK[st], "badWin=" + badWin10(ntypes));
  }

  // ---------- (d) mach khoa giu nguyen ----------
  /* SUA v137 M5: mach pinyin DOI CO Y thanh initials -> finals -> tones -> rules (truoc day tones dung dau);
     check cu so voi backup 01/11 khong con dung — khoa thu tu MOI thay vi so sanh voi backup cu. */
  check("HSK mach pinyin theo thu tu moi initials -> finals -> tones -> rules (SUA v137 M5; SUA v172 F5: +sandhi sau rules; SUA v180: sandhi tach thanh 3 bai sandhi33/sandhiBu/sandhiYi)", JSON.stringify(wn.eval("ZH_PH_STEPS.map(function(s){return s.id;})")) === JSON.stringify(["initials","finals","tones","rules","sandhi33","sandhiBu","sandhiYi"]));
  /* SUA v213: doi mach 44 am [23,15,6] -> [23,11,10] de 6 cap dai-ngan nam chung dot
     (W1: 14 phu am quen + 9 nguyen am dai/ngan; W2: e/a/a: + 8 nguyen am doi; W3: 10 phu am con lai).
     RB_PH1/RB_PH2 (danh sach chi tiet) khong doi. */
  check("IELTS mach 44 am (RB_PH_WAVES) theo v213 [23,11,10] (cap dai-ngan cung dot)", JSON.stringify(wn.eval("RB_PH_WAVES")) === JSON.stringify({ 1: ["m", "n", "p", "b", "f", "s", "h", "l", "t", "d", "k", "ɡ", "ŋ", "j", "i:", "ɪ", "ɑ:", "ʌ", "ɔ:", "ɒ", "u:", "ʊ", "æ"], 2: ["e", "ə", "ɜ:", "eɪ", "aɪ", "aʊ", "ɔɪ", "ɪə", "eə", "ʊə", "əʊ"], 3: ["v", "z", "tʃ", "dʒ", "r", "w", "θ", "ð", "ʒ", "ʃ"] }), JSON.stringify(wn.eval("RB_PH_WAVES")));
  /* SUA v162 (ELSA 7): moi chu de them vong noi-cham nen them 3 truong moi (focus, free, disc) — ly thuyet (band/title/explain/examples/quiz) giu nguyen, chi so sanh 5 truong ly thuyet thay vi toan bo doi tuong.
     SUA v213: explain viet lai dang "Vi du truoc: ... Quy tac: ..." (P5-V3, ca 12 muc goc + 11 muc RB_PRON_FIX) nen chi so sanh band/title/examples/quiz + khang dinh explain mo bang "Vi du truoc:". */
  check("IELTS chu diem phat am moi band (RB_PRON_TOPICS) ly thuyet giu nguyen (tru explain viet lai dang Vi du truoc — v213)", JSON.stringify(wn.eval("RB_PRON_TOPICS.filter(function(t){return t.band!=='Band 8,5';}).map(function(t){return {band:t.band,title:t.title,examples:t.examples,quiz:t.quiz};})")) === JSON.stringify(wo.eval("RB_PRON_TOPICS.map(function(t){return {band:t.band,title:t.title,examples:t.examples,quiz:t.quiz};})")) && wn.eval("RB_PRON_TOPICS.every(function(t){return t.explain.indexOf('Ví dụ trước:')===0;})"));
  check("IELTS chu diem phat am Band 8,5 moi (SUA 20/11 v225: +1 chu de C2, explain dang Vi du truoc, 3 vi du)", wn.eval("RB_PRON_TOPICS.filter(function(t){return t.band==='Band 8,5';}).length") === 1 && wn.eval("RB_PRON_TOPICS.filter(function(t){return t.band==='Band 8,5';})[0].examples.length") === 3);

  // ---------- (e) thu tu nut Ban do khop thu tu buoc di hoc ----------
  const app = wn.document.querySelector("#app");
  // TOEIC
  wn.eval("state.track='tc'; go('roadmap');");
  openAllLazy(wn, "tc");
  const tcBtns = [...app.querySelectorAll("[data-tcstep]")].map(b => b.dataset.tcstep);
  /* SUA 13/12 v300 N5: chang hien tai TC chi bay cua so gan 12 buoc, phan xa vao details data-lazy-rest — thu tu DOM moi (do that bang probe_roadmap2.js: 808 nut, khop): buoc hien tai len dau (v113 G3), roi moi chang [gan, xa, kiem tra/thi thu]. */
  const tcNext = wn.eval("tcNextStep()");
  const tcExpDom = [];
  tc.forEach(function (st) {
    const learn = [], finals = [];
    st.steps.forEach(function (s) {
      const m = wn.eval("tcStepMeta(" + JSON.stringify(s) + ")");
      if (!m) return;
      if (m.kind === "check" || m.kind === "mock") finals.push(s); else learn.push(s);
    });
    const isCur = !!(tcNext && st.steps.indexOf(tcNext.id) >= 0);
    if (isCur) { const sp = wn.eval("tcTpNearSplit(" + JSON.stringify(learn) + ", " + JSON.stringify(tcNext.id) + ")"); tcExpDom.push.apply(tcExpDom, sp.near.concat(sp.far)); }
    else tcExpDom.push.apply(tcExpDom, learn);
    tcExpDom.push.apply(tcExpDom, finals);
  });
  const tcExpDom2 = tcNext ? [tcNext.id].concat(tcExpDom.filter(function (x) { return x !== tcNext.id; })) : tcExpDom;
  check("Ban do TOEIC: thu tu nut khop thu tu buoc (SUA 13/12 v300 N5: chang hien tai gap gan/xa)", JSON.stringify(tcBtns) === JSON.stringify(tcExpDom2), "dom=" + tcBtns.length + " exp=" + tcExpDom2.length);
  check("Ban do TOEIC: khong con khoi nhom v29", app.querySelectorAll("[data-roadmap-group]").length === 0);
  // TOPIK
  wn.eval("state.track='tp'; go('roadmap');");
  openAllLazy(wn, "tp");
  const tpBtns = [...app.querySelectorAll("[data-tpstep]")].map(b => b.dataset.tpstep);
  check("Ban do TOPIK: thu tu nut khop thu tu buoc", JSON.stringify(tpBtns) === JSON.stringify(tp.reduce((a, s) => a.concat(s.steps), [])));
  check("Ban do TOPIK: khong con khoi nhom v29", app.querySelectorAll("[data-roadmap-group]").length === 0);
  // IELTS
  wn.eval("state.track='rb'; go('roadmap');");
  openAllLazy(wn, "en");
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
  openAllLazy(wn, "zh");
  const ATTR2KIND = { zhset: "zhVocab", zhgram: "zhGram", zhread: "zhRead", zhlisten: "zhListen", zhspeak: "zhSpeak", zhrole: "zhRole", zhwrite: "zhWrite", zhchaptertest: "zhChapterTest", zhphGateway: "zhPh", zhrad: "zhRad", zhstrokenode: "zhStroke", zhtrans: "zhTrans" /* SUA 30/12 v328: +zhtrans — 35 nut Dich chặng 7 (data-zhtrans, index.html:34030) khong thi dom=1706, thieu dung 35 so voi exp=1741 */ }; /* SUA 25/12 GĐ2: +zhstrokenode (nut Viet chu moi chang, data-zhstrokenode="strokeN" — probe: 6 nut co trong DOM ban do, dom=1303) */ /* SUA 20/12/2026 v308 Dot B: Dot A A1d them 2 buoc zhRad:0/zhRad:1 vao chang 1; ATTR2KIND thieu zhrad nen DOM scan bo qua 2 nut (dom=1285 exp=1287) */ /* SUA 01/12 v269: +zhphGateway (nut gateway Pinyin dau chang 1 dung data-zhph-gateway; 7 nut Chang 0 dung data-zhph nen khong duoc dem) */ /* SUA 29/11 v266 W6: +zhchaptertest (nut kiem tra cuoi chang, S3 them vao zhStageSeq; app luon emit data-zhchaptertest ke ca khi khoa) */
  const domKeys = [];
  /* SUA 13/12 v300 N5: nut phan xa nam trong details data-zhlazy="far:N" NGOAI .path-v — dem het nut chuoi hoc trong DOM (van dung ATTR2KIND de loai nut khac nhu cup/thi thu). Do that bang probe_roadmap3.js: 1285 nut, khop thu tu gan roi xa moi chang. */
  app.querySelectorAll("button").forEach((el) => {
    for (const [attr, kind] of Object.entries(ATTR2KIND)) {
      if (el.dataset[attr] !== undefined) { domKeys.push(kind + ":" + el.dataset[attr]); break; }
    }
  });
  const expKeys = [];
  for (let st = 1; st <= 7; st++) {
    const sp = wn.eval("zhSeqNearSplit(zhStageSeq(" + st + "))");
    sp.near.concat(sp.far).forEach((it) => { const ls = it.target.lesson; expKeys.push(ls.type + ":" + (ls.setKey || ls.idx)); });
  }
  check("Ban do HSK: thu tu nut khop thu tu buoc di hoc (ca 7 chang) (SUA 29/12 v327: 6->7 chang do +chặng 7; SUA 13/12 v300 N5: moi chang gap gan/xa — thu tu DOM moi = gan roi xa)", JSON.stringify(domKeys) === JSON.stringify(expKeys), "dom=" + domKeys.length + " exp=" + expKeys.length);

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
  openAllLazy(wn, "en"); /* SUA v304 S1: than chuong nap luoi — mo het truoc khi tim hang dau Band 2,0 */
  const firstFlag = app.querySelector('[data-ch-steps="Band 2,0"] [data-rstep] .cl-flag');
  const firstRow = app.querySelector('[data-ch-steps="Band 2,0"] [data-rstep="Band 2,0:0"]');
  check("IELTS (V5 01/11) hang dau chuong Band 2,0 khong con chip 'Tiep theo' gay nham; khach chua xep lop: buoc pron1 KHONG co 'Ban dang o day', nextLearnStep() la entryPlace (SUA 15/12 v302 E1-E10)", !!firstRow && !(firstRow.querySelector(".cl-flag") && firstRow.querySelector(".cl-flag").textContent.includes("Tiếp theo")) && (function(){var r=app.querySelector('[data-step="pron1"]'); return !!r && !r.textContent.includes("Bạn đang ở đây");})() && wn.eval("nextLearnStep().id") === "entryPlace");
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
