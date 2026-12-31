/* v216 B1: probe lap 6 tu vao 3 bo HSK thieu the cho quiz "Nhan mat chu".
   Chay tren BAN SAO trong thu muc nay (content-new.js da ap), KHONG cham nhap.
   Goc doi chieu: content-new.js.pre-fill (md5 6a2807e3, nhap sau khoi phuc NEWCOL)
   va /home/hatch/workspace/backup-v216-pre/content-new.js (v215, 5.786 the). */
/* SUA 21/11 v231: bo 187 (old idx, newIdx 164) LA BO LAP v231 — tu 4 the len 20 the
   (1 the pre + 3 the v216 + 16 the lap co gfl). B187/B187c/D187b co ngoai le rieng
   cho bo 187 (xem EXP_LEN_187 / FILL187 duoi day); bo 161/167 khong doi. */
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const { portionOf } = require("./scratch-v230/batch230.js"); /* SUA 21/11 v230: tra bo theo chi so CU */
const path = require("path");
const { JSDOM } = require("jsdom");
const { loadAll } = require("/home/hatch/workspace/ielts-rebuild/scratch-v214/loader.js");
const DIR = __dirname;
const DRAFT = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const CN = DIR + "/content-new.js";
const PRE = DIR + "/content-new.js.pre-fill";
const ORIG = resolveBackupPath("/home/hatch/workspace/luu-tru-web-cu/backup-v216-pre/content-new.js");

let total = 0, fails = 0;
function check(name, ok, info) {
  total++;
  if (ok) console.log("PASS " + name);
  else { fails++; console.log("FAIL " + name + (info ? " | " + info : "")); }
}

const NEW = {
  161: ["中药", "保养"],
  167: ["降温"],
  187: ["业务", "产业", "收购"],
};
/* SUA 21/11 v231: 16 the lap v231 noi sau 3 the v216 o bo 187 (newIdx 164, old 187),
   theo dung thu tu trong kho (da do bang jsdom — 16 the deu co gfl). */
const FILL187 = ["企业", "管理", "市场", "销售", "利润", "投资", "成本", "品牌", "广告", "顾客", "合同", "谈判", "发展", "竞争", "资金", "贷款"];
/* SUA 21/11 v231: so the ky vong moi bo sau lap v231 — 161/167 van 4 the, 187 len 20 the. */
const EXP_LEN = { 161: 4, 167: 4, 187: 20 };
const ALL_NEW = Object.values(NEW).flat();
const TOPICS = { 161: "HSK5 — Y tế và sức khỏe", 167: "HSK4 — Thời tiết và bốn mùa", 187: "HSK5 — Quản trị doanh nghiệp vừa và nhỏ" };

/* A: so the + tong + tu rieng (runtime loader, ban sao da ap vs ban pre-fill) */
const filled = loadAll(CN);
const pre = loadAll(PRE);
function stats(V) {
  let tot = 0; const per = {}; const all = new Set();
  for (const s of V) { tot += s.cards.length; per[s.hsk] = (per[s.hsk] || 0) + s.cards.length; for (const c of s.cards) all.add(c.han); }
  return { tot, per, distinct: all.size, sets: V.length };
}
const stF = stats(filled), stP = stats(pre);
check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); A1 tong 4.990->14.346; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e) (SUA 23/11 v243: +842 the GF moi, 8802 -> 9644; SUA 21/11 v231: +266 the lap; SUA 18/11 v219: +280 the HSK1 moi; SUA 19/11 v220: +528 the HSK2 moi; pre van 4.990; SUA 19/11 v221: +675 the HSK3 moi; SUA 19/11 v223: +844 the HSK5 moi; SUA 19/11 v224: +451 the HSK6 moi); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", stF.tot === 14400 && stP.tot === 4990, "filled=" + stF.tot + " pre=" + stP.tot); /* SUA 19/11 v222: filled 6479 -> 7201 the (+722 the HSK4 moi); SUA 19/11 v223: filled 7201 -> 8045 the (+844 the HSK5 moi); SUA 19/11 v224: filled 8045 -> 8496 the (+451 the HSK6 moi) */ /* SUA 29/12 v327: HSK7 */
check("SUA 30/12 v328: HSK4 1768->1769, HSK5 2263->2266 (+1/+3 the moi); A2 HSK4 810->1769, HSK5 1.152->2266 (SUA 23/11 v243: HSK4 +172, HSK5 +118 the GF moi; SUA 21/11 v231: HSK4 +53, HSK5 +139 the lap); SUA 04/12 v280: HSK1 679->681, HSK3 1316->1318, HSK4 1770->1768", stF.per.HSK4 === 1775 && stF.per.HSK5 === 2273 && stP.per.HSK4 === 810 && stP.per.HSK5 === 1152, /* SUA 19/11 v222: filled HSK4 811 -> 1533 the; SUA 19/11 v223: filled HSK5 1157 -> 2001 the (+844 the moi) */
  "filled HSK4=" + stF.per.HSK4 + " HSK5=" + stF.per.HSK5);
check("SUA 31/12 v332: HSK6 2688->2718 do +30 the moi A12 (HSK6); SUA 31/12 v331: HSK6 2684->2688 (+4 the moi diem 5); SUA 30/12 v328: HSK6 2683->2684 (+1 the 暴发); A3 cac cap khac (HSK1 682, HSK2 936, HSK3 1318, HSK6 2.688); SUA 19/12 v308: HSK2 935->936 (+1 the 凳子, A1e) (SUA 23/11 v243: HSK1 +66, HSK2 +202, HSK3 +219, HSK6 +65 the GF moi; SUA 21/11 v231: HSK1 590 -> 613 (+23 the lap), HSK2 704 -> 731 (+27), HSK3 1073 -> 1097 (+24), HSK6 2618 khong doi; SUA 18/11 v219: HSK1 307 -> 587, +280 the moi; SUA 19/11 v220: HSK2 170 -> 698, +528 the moi; SUA 19/11 v221: HSK3 391 -> 1066, +675 the moi; SUA 19/11 v224: HSK6 2160 -> 2611, +451 the moi); SUA 04/12 v280: HSK1 679->681, HSK3 1316->1318, HSK4 1770->1768; SUA 06/12 v285: HSK2 933->934 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)",
  stF.per.HSK1 === 682 && stF.per.HSK2 === 936 && stF.per.HSK3 === 1320 && stF.per.HSK6 === 2718,
  JSON.stringify(stF.per));
check("SUA 31/12 v332: tu rieng 12232->12277 do +45 the moi A12 (ZH); SUA 31/12 v331: tu rieng 12228->12232 (+4 the moi diem 5); SUA 30/12 v328: 12223->12228 (+5 tu rieng); A4 tu rieng 4.008->12.223; SUA 19/12 v308: 7536->7537 (+1 tu rieng 凳子, A1e) (SUA 23/11 v243: +1 tu rieng (〇); SUA 21/11 v231: +15 tu rieng moi tu the lap; SUA 18/11 v219: +280 tu rieng HSK1 moi; SUA 19/11 v220: +528 tu rieng HSK2 moi; pre van 4.008; SUA 19/11 v221: +675 tu rieng HSK3 moi; SUA 19/11 v222: +722 tu rieng HSK4 moi; SUA 19/11 v223: +844 tu rieng HSK5 moi; SUA 19/11 v224: +451 tu rieng HSK6 moi); SUA 04/12 v280: tu rieng ZH 7531->7533; SUA 06/12 v285: 7533->7534 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", stF.distinct === 12277 && stP.distinct === 4008, "filled=" + stF.distinct + " pre=" + stP.distinct); /* SUA 29/12 v327: HSK7 */
check("A5 289 bo -> 561 bo (SUA 18/11 v219: +14 bo HSK1 moi; SUA 19/11 v220: +27 bo HSK2 moi; pre van 289 bo; SUA 19/11 v221: +34 bo HSK3 moi; SUA 19/11 v223: +43 bo HSK5 moi; SUA 19/11 v224: +23 bo HSK6 moi)", stF.sets === 561 && stP.sets === 289, "filled=" + stF.sets); /* SUA 19/11 v222: filled 364 -> 401 bo; SUA 19/11 v223: filled 401 -> 444 bo; SUA 19/11 v224: filled 444 -> 467 bo */ /* SUA 29/12 v327: HSK7 */

/* SUA 05/12 v284 L14: gop vi the trung lap — vi cu (trong ban pre-fill) co the da gop thanh vi moi o runtime; chuan hoa vi theo bang L14 (l14_edits.json) truoc khi so, de check van bat duoc moi doi khac ngoai L14. */
const L14_VI = {};
JSON.parse(fs.readFileSync(path.join(DIR, "scratch-fix20261202", "v284", "l14_edits.json"), "utf8")).edits.forEach(function (e) { if (e.track === "ZH") L14_VI[e.word + "\0" + e.oldVi] = e.newVi; });
/* B: 3 bo du 4 the, the cu giu nguyen vi tri, the moi noi vao cuoi (SUA 21/11 v231: bo 187 len 20 the do lap v231 — xem EXP_LEN/FILL187) */
for (const idx of [161, 167, 187]) {
  const s = portionOf(filled, idx), p = pre[idx]; /* SUA 21/11 v230: bo cu 161/167 la donor, 187 dich chi so — lay phan the cua bo cu */
  check("B" + idx + " bo " + idx + " (" + TOPICS[idx] + ") du " + EXP_LEN[idx] + " the",
    s.topic === TOPICS[idx] && s.cards.length === EXP_LEN[idx] && p.cards.length === EXP_LEN[idx] - NEW[idx].length - (idx === 187 ? FILL187.length : 0),
    "topic=" + s.topic + " n=" + s.cards.length + " pre=" + p.cards.length);
  const keptPrefix = p.cards.every((c, i) => s.cards[i].han === c.han && s.cards[i].vi === (L14_VI[c.han + "\0" + c.vi] || c.vi) && s.cards[i].pinyin === c.pinyin);
  check("B" + idx + "b the cu giu nguyen thu tu/noi dung (SUA 05/12 v284 L14: bo 161 饮食 + bo 167 寒冷 gop vi)", keptPrefix, "prefix han=" + s.cards.slice(0, p.cards.length).map(c => c.han).join(","));
  const tail = s.cards.slice(p.cards.length).map(c => c.han);
  /* SUA 21/11 v231: duoi bo 187 = 3 the v216 + 16 the lap v231 (dung thu tu trong kho). */
  check("B" + idx + "c the moi noi vao cuoi dung thu tu", JSON.stringify(tail) === JSON.stringify(idx === 187 ? NEW[idx].concat(FILL187) : NEW[idx]), "tail=" + tail.join(","));
}
/* C: khong bo nao khac doi so the (SUA 21/11 v231: 50 bo lap v231 doi so the — loai khoi so sanh theo chi so CU; 47 bo trong pre (tru 187 da loai rieng + 2 bo old 318/329 ngoai pre 289 bo); SUA 18/11 v219: filled 303 bo, pre 289 bo — 14 bo HSK1 moi 289-302 khong co trong pre, bo qua vi khong phai bo cu doi so the; SUA 19/11 v220: filled 330 bo — 27 bo HSK2 moi 303-329 cung khong co trong pre, bo qua nhu tren; SUA 19/11 v221: filled 364 bo — 34 bo HSK3 moi 330-363 cung khong co trong pre, bo qua nhu tren; SUA 19/11 v222: filled 401 bo — 37 bo HSK4 moi 364-400 cung khong co trong pre, bo qua nhu tren; SUA 19/11 v223: filled 444 bo — 43 bo HSK5 moi 401-443 cung khong co trong pre, bo qua nhu tren; SUA 19/11 v224: filled 467 bo — 23 bo HSK6 moi 444-466 cung khong co trong pre, bo qua nhu tren) */
const FILL_OLD_IDX = new Set([27, 29, 31, 33, 35, 39, 44, 46, 48, 66, 67, 70, 71, 79, 80, 82, 84, 92, 94, 103, 105, 108, 110, 111, 112, 119, 121, 124, 125, 126, 128, 136, 151, 152, 163, 164, 165, 166, 168, 169, 171, 172, 183, 185, 187, 194, 230, 247, 318, 329]); /* SUA 21/11 v231: chi so CU cua 50 bo lap (fill_targets.json chi so MOI -> oldIdxOfNew) */
const V243_OLD_IDX = new Set([0,5,17,19,20,24,25,26,36,38,47,51,54,56,57,58,62,64,69,77,81,133,134,159,199,203,208,210,212,217,218,221,224,228,229,231,233,234,235,236,238,240,243,244,248,251,252,259,269,276,277,278,280,285]); /* SUA 23/11 v243: 54 bo CU nhan them the GF moi (do that — danh sach changedOther o log suite-v243) */
const V280_OLD_IDX = new Set([122]); /* SUA 04/12 v280: chuyen 迟到 HSK4->HSK3 — bo cu 122 mat 1 the (12->11 o phan the doi chieu) */
const V328_OLD_IDX = new Set([1, 4, 6]); /* SUA 30/12 v328: 3 bo nhan 5 the moi — bo 1 +3 (送货单/找货/防潮), bo 4 +1 (诊疗), bo 6 +1 (暴发); nhu FILL/V243/V280 o tren */
const V331_OLD_IDX = new Set([87, 147]); /* SUA 31/12 v331: 2 bo cu nhan 4 the moi diem 5 — bo 87 Lich su va van minh +3 (制瓷/陶工/瓷土, 20->23 the), bo 147 Giao duc dai hoc va nghien cuu +1 (贵校, 20->21 the); pre 289 bo/4990 the, da kiem bang probe slice */
const V332_OLD_IDX = new Set([52, 63, 100, 102, 117, 158, 178, 206, 216, 223, 225, 271]); /* SUA 31/12 v332: 12 bo cu nhan 20 the moi A12 — bo 52 +1 (妨碍), 63 +2 (悼词/逝者), 100 +2 (地幔/世界屋脊), 102 +1 (烽火台), 117 +2 (银杏/禁渔), 158 +1 (均匀), 178 +2 (农作物/浇花), 206 +3 (链接/删除/署), 216 +1 (月壤), 223 +3 (村寨/长廊/胡同), 225 +1 (参保), 271 +1 (白头偕老); cac bo 133/134/147/208/210/221 cung nhan the A12 nhung da nam trong V243/V331_OLD_IDX nen khong can them */
const changedOther = [];
pre.forEach((ps, i) => { const s = portionOf(filled, i); if (s && s.cards.length !== ps.cards.length && ![161, 167, 187].includes(i) && !FILL_OLD_IDX.has(i) && !V243_OLD_IDX.has(i) && !V280_OLD_IDX.has(i) && !V328_OLD_IDX.has(i) && !V331_OLD_IDX.has(i) && !V332_OLD_IDX.has(i)) changedOther.push(i + ":" + ps.cards.length + "->" + s.cards.length); }); /* SUA 21/11 v230: so theo bo cu */
check("SUA 31/12 v332: +12 bo v332 nhan 20 the moi A12 (xem V332_OLD_IDX); SUA 31/12 v331: +2 bo v331 (87/147) nhan 4 the moi; SUA 30/12 v328: +3 bo v328 (1/4/6) nhan 5 the moi; C1 khong bo nao khac doi so the (tru 3 bo v216 + 50 bo lap v231 + 54 bo them the GF v243 + 1 bo v280: 122 mat 迟到 + 3 bo v328: bo 1 +3 the, bo 4 +1 the, bo 6 +1 the + 2 bo v331: bo 87 +3 the, bo 147 +1 the)", changedOther.length === 0, changedOther.join(" "));

/* D: 6 the moi du 6 truong, khong trong */
const FIELDS = ["han", "pinyin", "vi", "col", "ex", "exv"];
for (const idx of [161, 167, 187]) {
  const s = portionOf(filled, idx);
  const news = s.cards.filter(c => ALL_NEW.includes(c.han));
  check("D" + idx + " du " + NEW[idx].length + " the moi trong bo " + idx, news.length === NEW[idx].length, "found=" + news.length);
  for (const c of news) {
    const ok = FIELDS.every(f => typeof c[f] === "string" && c[f].trim().length > 0) && c.col.includes(c.han) && c.ex.includes(c.han);
    check("D" + idx + "-" + c.han + " du 6 truong, col/ex chua han", ok, JSON.stringify(c));
  }
}
/* D2: vi phan biet trong tung bo (quiz can 4 dap an khac nhau) (SUA 21/11 v231: bo 187 co 20 the sau lap v231 nen can 20 vi phan biet, 161/167 van 4) */
for (const idx of [161, 167, 187]) {
  const vis = portionOf(filled, idx).cards.map(c => c.vi);
  check("D" + idx + "b " + EXP_LEN[idx] + " vi trong bo phan biet", new Set(vis).size === EXP_LEN[idx], vis.join(" / "));
}

/* E: 6 han khong co trong kho goc backup-v216-pre (v215, 5.786 the) */
const origSrc = fs.readFileSync(ORIG, "utf8");
for (const h of ALL_NEW) {
  const n = origSrc.split('"han": "' + h + '"').length - 1;
  check("E-" + h + " khong co trong kho goc backup-v216-pre", n === 0, "xuat hien " + n + " lan");
}
/* E2: 6 han cung khong co trong ban pre-fill (khoa truoc khi ap) */
const preSrc = fs.readFileSync(PRE, "utf8");
for (const h of ALL_NEW) {
  const n = preSrc.split('"han": "' + h + '"').length - 1;
  check("E2-" + h + " khong co trong ban pre-fill", n === 0, "xuat hien " + n + " lan");
}

/* F: quiz that — zhFaceItems sinh cau hoi that, 4 dap an phan biet (ham that, jsdom) */
function loadWindow() {
  const htmlSrc = fs.readFileSync(DRAFT + "/index.html", "utf8");
  const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
  const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
  const contentNewSrc = fs.readFileSync(CN, "utf8");
  const inlines = [];
  const re = /<script>([\s\S]*?)<\/script>/g;
  let mm;
  while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  return w;
}
{
  const w = loadWindow();
  for (const idx of [161, 167, 187]) {
    const items = w.eval("zhFaceItems('zhvocab:" + portionOf(filled, idx).newIdx + "')"); /* SUA 21/11 v230: setKey dung chi so moi */
    const bad = items.filter(it => it.o.length !== 4 || new Set(it.o).size !== 4 || it.o[it.a] === undefined);
    check("F" + idx + " zhFaceItems bo " + idx + " sinh >=1 cau, moi cau 4 dap an phan biet",
      items.length >= 1 && bad.length === 0, "items=" + items.length + " bad=" + bad.length);
    console.log("  (bo " + idx + ": zhFaceItems=" + items.length + " cau; dirs=" + items.map(it => it.dir).join(",") + ")");
  }
  /* F4: toan bo 330 bo deu sinh duoc cau (nhu B1 test_zh_face.js) — khong bo rong nao con lai; SUA 19/11 v220: 289 -> 330 bo */
  /* SUA 19/11 v222: mien bo <4 the (cau hoi can 4 dap an phan biet trong bo; bo duoi HSK4 idx 400 chi 2 the 季/汇). */
  const report = w.eval(`(function () {
    var out = [];
    [zhSetByKey("starter")].concat(zhStageSets(1), zhStageSets(2), zhStageSets(3), zhStageSets(4), zhStageSets(5), zhStageSets(6)).forEach(function (d) {
      var sd = zhSetByKey(d.key);
      if (sd && sd.set && sd.set.cards && sd.set.cards.length < 4) { out.push(d.key + ":SKIP"); return; }
      var items = zhFaceItems(d.key);
      var bad = items.filter(function (it) { return it.o.length !== 4 || new Set(it.o).size !== 4 || it.o[it.a] === undefined; });
      out.push(d.key + ":" + items.length + (bad.length ? ":BAD" + bad.length : ""));
    });
    return out.join(" ");
  })()`);
  const badSets = report.split(" ").filter(r => r.includes("BAD"));
  const emptySets = report.split(" ").filter(r => /:0$/.test(r));
  check("F4 moi bo (>=4 the; 442 ke ca starter) (SUA 21/11 v230: 474->442 do gop) deu co cau hoi, dap an 4 cai phan biet (SUA 19/11 v222: 365 -> 402 do +37 bo HSK4 moi; SUA 19/11 v224: 445 -> 468 do +23 bo HSK6 moi (SUA 19/11 v223 bo sot cap nhat nhan 402 -> 445); mien bo <4 the — bo duoi idx 400 chi 2 the, app bao 'Bo nay chua du the…')",
    badSets.length === 0 && emptySets.length === 0,
    "bad=" + JSON.stringify(badSets) + " empty=" + JSON.stringify(emptySets));
}

console.log("\nTỔNG: PASS " + (total - fails) + " / FAIL " + fails);
process.exit(fails ? 1 : 0);
