// A1d: kiem chung chiet tu bang IDS (Ideographic Description Sequences)
// nguon: CHISE IDS Database qua cjkvi/cjkvi-ids (ids.txt) — mo ta cau truc
// chu bang toan tu ⿰ (trai-phai) / ⿱ (tren-duoi) / ... So sanh cac bo phan
// cap 1 cua IDS voi cach chiet du kien. Ket hop voi kiem tra net o
// /tmp/a1d_zhezi.js (24 mau da khop net 100%).
const fs = require("fs");
const strokes = JSON.parse(fs.readFileSync("/tmp/zh_strokes_map.json", "utf8"));
const hsk = JSON.parse(fs.readFileSync("/tmp/hsk_chars.json", "utf8"));
const ids = {};
for (const ln of fs.readFileSync("/tmp/ids.txt", "utf8").split("\n")) {
  if (!ln || ln.startsWith("#")) continue;
  const p = ln.split("\t");
  if (p.length < 3) continue;
  const ch = String.fromCodePoint(parseInt(p[0].slice(2), 16));
  if (!ids[ch]) ids[ch] = p[2];
}
console.log("IDS entries:", Object.keys(ids).length);
const OPS = new Set(["⿰", "⿱", "⿲", "⿳", "⿴", "⿵", "⿶", "⿷", "⿸", "⿹", "⿺", "⿻", "⿼", "⿽", "⿾", "⿿"]);
// tach IDS thanh cac bo phan cap 1 (lam phang 1 cap long nhau)
function topParts(s0) {
  const s = Array.from(s0);
  // parse: doc toan tu dau, roi tach cac thanh phan con (moi thanh phan co
  // the la 1 ky tu hoac 1 IDS con bat dau bang toan tu)
  const out = [];
  let i = 0;
  function parse() {
    if (i >= s.length) return null;
    const c = s[i];
    if (OPS.has(c)) {
      i++;
      const n = (c === "⿰" || c === "⿱") ? 2 : (c === "⿲" || c === "⿳") ? 3 : 2;
      const kids = [];
      for (let k = 0; k < n; k++) kids.push(parse());
      return kids;
    }
    i++;
    return c;
  }
  const tree = parse();
  function flat(t) {
    if (Array.isArray(t)) t.forEach(flat);
    else if (t) out.push(t);
  }
  flat(tree);
  // chi mo rong 5 la long nhau co dinh (林, 从, 吅, 昍, 𠬝) — cac bo phan
  // cap 1 khac giu nguyen, khong tach sau hon (vd 力, 可, 交 la bo phan
  // day du, khong tach thanh net).
  const EXPAND = { "林": ["木", "木"], "从": ["人", "人"], "吅": ["口", "口"], "昍": ["日", "日"], "𠬝": ["卩", "又"] };
  const out2 = [];
  for (const leaf of out) { if (EXPAND[leaf]) out2.push(...EXPAND[leaf]); else out2.push(leaf); }
  return out2;
}
const CAND = [
  ["休", ["亻", "木"], "会意"], ["林", ["木", "木"], "会意"], ["森", ["木", "木", "木"], "会意"],
  ["从", ["人", "人"], "会意"], ["众", ["人", "人", "人"], "会意"], ["明", ["日", "月"], "会意"],
  ["好", ["女", "子"], "会意"], ["安", ["宀", "女"], "会意"], ["男", ["田", "力"], "会意"],
  ["朋", ["月", "月"], "会意"], ["品", ["口", "口", "口"], "会意"], ["晶", ["日", "日", "日"], "会意"],
  ["想", ["相", "心"], "会意"], ["意", ["音", "心"], "会意"], ["感", ["咸", "心"], "会意"],
  ["妈", ["女", "马"], "形声"], ["河", ["氵", "可"], "形声"], ["海", ["氵", "每"], "形声"],
  ["活", ["氵", "舌"], "形声"], ["打", ["扌", "丁"], "形声"], ["找", ["扌", "戈"], "形声"],
  ["把", ["扌", "巴"], "形声"], ["认", ["讠", "人"], "形声"], ["话", ["讠", "舌"], "形声"],
  ["语", ["讠", "吾"], "形声"], ["讲", ["讠", "井"], "形声"], ["计", ["讠", "十"], "形声"],
  ["许", ["讠", "午"], "形声"], ["请", ["讠", "青"], "形声"], ["读", ["讠", "卖"], "形声"],
  ["课", ["讠", "果"], "形声"], ["词", ["讠", "司"], "形声"], ["时", ["日", "寸"], "形声"],
  ["星", ["日", "生"], "形声"], ["晴", ["日", "青"], "形声"], ["晚", ["日", "免"], "形声"],
  ["晨", ["日", "辰"], "形声"], ["校", ["木", "交"], "形声"], ["桥", ["木", "乔"], "形声"],
  ["杯", ["木", "不"], "形声"], ["板", ["木", "反"], "形声"], ["机", ["木", "几"], "形声"],
  ["树", ["木", "对"], "形声"], ["椅", ["木", "奇"], "形声"], ["样", ["木", "羊"], "形声"],
  ["楼", ["木", "娄"], "形声"], ["姓", ["女", "生"], "形声"], ["吧", ["口", "巴"], "形声"],
  ["吗", ["口", "马"], "形声"], ["呢", ["口", "尼"], "形声"], ["听", ["口", "斤"], "形声"],
  ["吃", ["口", "乞"], "形声"], ["的", ["白", "勺"], "形声"], ["服", ["月", "卩", "又"], "形声"],
  ["期", ["其", "月"], "形声"], ["你", ["亻", "尔"], "形声"], ["们", ["亻", "门"], "形声"],
  ["体", ["亻", "本"], "形声"], ["住", ["亻", "主"], "形声"], ["作", ["亻", "乍"], "形声"],
  ["什", ["亻", "十"], "形声"], ["姐", ["女", "且"], "形声"], ["妹", ["女", "未"], "形声"],
  ["奶", ["女", "乃"], "形声"], ["她", ["女", "也"], "形声"], ["洗", ["氵", "先"], "形声"],
  ["喝", ["口", "曷"], "形声"]
];
const lvlOf = {};
["HSK1", "HSK2", "HSK3", "HSK4", "HSK5", "HSK6"].forEach(lv => {
  hsk[lv].forEach(c => { if (!lvlOf[c]) lvlOf[c] = lv; });
});
const pass = [], fail = [];
for (const [ch, parts, kind] of CAND) {
  const id = ids[ch];
  if (!id) { fail.push([ch, "khong co IDS"]); continue; }
  const got = topParts(id);
  const same = got.length === parts.length && got.every((v, i) => v === parts[i]);
  const lv = lvlOf[ch] || "?";
  if (same) pass.push({ han: ch, py: (strokes[ch] || {}).py || "", vi: (strokes[ch] || {}).vi || "", parts, kind, lv, ids: id });
  else fail.push([ch, "IDS=" + id + " -> " + got.join("+") + " | du kien " + parts.join("+")]);
}
console.log("IDS PASS:", pass.length, "FAIL:", fail.length);
fail.forEach(f => console.log("  FAIL", f[0], "-", f[1]));
const h1 = pass.filter(p => p.lv === "HSK1"), h2 = pass.filter(p => p.lv === "HSK2"), hx = pass.filter(p => p.lv !== "HSK1" && p.lv !== "HSK2");
console.log("HSK1:", h1.length, "HSK2:", h2.length, "khac:", hx.map(p => p.han + "(" + p.lv + ")").join(","));
console.log("HSK1 mau:", h1.map(p => p.han).join(""));
console.log("HSK2 mau:", h2.map(p => p.han).join(""));
fs.writeFileSync("/tmp/zh_zhezi_ids.json", JSON.stringify(pass, null, 1));
