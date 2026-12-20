// A1d: sinh ZH_RADICALS (214 bo thu Khang Hi) — co so: bang Wikipedia
// "Kangxi radical" (ban 2024-06, doi chieu 19/12/2026): so thu tu, dang bo,
// pinyin, nghia tieng Anh/Han-Viet. Nghia tieng Viet do Muse dich tu nghia
// tieng Anh + Han-Viet cua bang. Vi du: chu HSK tren web, doi chieu bo thu
// bang Unihan kRSUnicode (Unicode 18.0.0, 2026-07-31) — moi chu vi du deu
// co bo thu Khang Hi dung so cua no theo Unihan.
const fs = require("fs");
const byRad = JSON.parse(fs.readFileSync("/tmp/radical_map.json", "utf8"));
const hsk = JSON.parse(fs.readFileSync("/tmp/hsk_chars.json", "utf8"));
const strokes = JSON.parse(fs.readFileSync("/tmp/zh_strokes_map.json", "utf8"));
const src = fs.readFileSync("/home/hatch/workspace/ielts-rebuild/content-new.js", "utf8");

// level lookup for any char
const lvlOf = {};
["HSK1", "HSK2", "HSK3", "HSK4", "HSK5", "HSK6"].forEach(lv => {
  hsk[lv].forEach(c => { if (!lvlOf[c]) lvlOf[c] = lv; });
});
const strokeCount = c => (strokes[c] ? strokes[c].st.length : 99);

// [n, r, full, var, py, vi] — r = dang gian the nguoi hoc thay trong chu;
// full = dang phan the / Khang Hi goc khi khac r; var = dang bien the trong chu.
const BASE = [
[1,"一","","","yī","một"],[2,"丨","","","gǔn","nét sổ"],[3,"丶","","","zhǔ","nét chấm"],
[4,"丿","","","piě","nét phẩy"],[5,"乙","","","yǐ","can Ất; nét gập"],[6,"亅","","","jué","nét móc"],
[7,"二","","","èr","hai"],[8,"亠","","","tóu","cái nắp"],[9,"人","","亻","rén","người"],
[10,"儿","","","ér","con; chân"],[11,"入","","","rù","vào"],[12,"八","","丷","bā","tám"],
[13,"冂","","","jiōng","khung bao ngoài"],[14,"冖","","","mì","tấm phủ"],[15,"冫","","","bīng","băng; lạnh"],
[16,"几","","","jī","cái bàn; mấy"],[17,"凵","","","kǎn","hộp mở"],[18,"刀","","刂","dāo","dao"],
[19,"力","","","lì","sức mạnh"],[20,"勹","","","bāo","bao; ôm"],[21,"匕","","","bǐ","cái thìa"],
[22,"匚","","","fāng","cái hộp"],[23,"匸","","","xì","chỗ giấu"],[24,"十","","","shí","mười"],
[25,"卜","","","bǔ","bói"],[26,"卩","","㔾","jié","con dấu"],[27,"厂","廠","","hǎn","vách núi; xưởng"],
[28,"厶","","","sī","riêng; tư"],[29,"又","","","yòu","lại; nữa"],[30,"口","","","kǒu","miệng"],
[31,"囗","","","wéi","bao quanh"],[32,"土","","","tǔ","đất"],[33,"士","","","shì","sĩ; học trò"],
[34,"夂","","","zhǐ","đi"],[35,"夊","","","suī","đi chậm"],[36,"夕","","","xī","buổi tối"],
[37,"大","","","dà","lớn; to"],[38,"女","","","nǚ","phụ nữ; con gái"],[39,"子","","","zǐ","con; trẻ"],
[40,"宀","","","mián","mái nhà"],[41,"寸","","","cùn","tấc; đo"],[42,"小","","⺍","xiǎo","nhỏ"],
[43,"尢","","尣","wāng","què chân"],[44,"尸","","","shī","xác; thây"],[45,"屮","","","chè","mầm non"],
[46,"山","","","shān","núi"],[47,"巛","","川","chuān","sông"],[48,"工","","","gōng","việc; thợ"],
[49,"己","","","jǐ","mình; bản thân"],[50,"巾","","","jīn","khăn"],[51,"干","","","gān","khô; can"],
[52,"幺","","么","yāo","sợi nhỏ"],[53,"广","廣","","yǎn","mái nghiêng; nhà"],[54,"廴","","","yǐn","bước dài"],
[55,"廾","","","gǒng","chắp tay; nâng"],[56,"弋","","","yì","bắn"],[57,"弓","","","gōng","cung"],
[58,"彐","","彑","jì","mõm; mũi"],[59,"彡","","","shān","lông; sợi"],[60,"彳","","","chì","bước đi"],
[61,"心","","忄","xīn","tim; lòng"],[62,"戈","","","gē","qua; giáo"],[63,"户","戶","","hù","cửa; hộ"],
[64,"手","","扌","shǒu","tay"],[65,"支","","","zhī","cành; chống"],[66,"攴","","攵","pū","đánh; gõ"],
[67,"文","","","wén","văn; chữ"],[68,"斗","","","dǒu","cái đấu; đong"],[69,"斤","","","jīn","rìu; cân"],
[70,"方","","","fāng","vuông; phương"],[71,"无","無","","wú","không; không có"],[72,"日","","","rì","mặt trời; ngày"],
[73,"曰","","","yuē","nói; rằng"],[74,"月","","","yuè","mặt trăng; tháng"],[75,"木","","","mù","cây; gỗ"],
[76,"欠","","","qiàn","thiếu; ngáp"],[77,"止","","","zhǐ","dừng"],[78,"歹","","歺","dǎi","chết; xấu"],
[79,"殳","","","shū","binh khí"],[80,"毋","","母","wú","chớ; đừng"],[81,"比","","","bǐ","so sánh"],
[82,"毛","","","máo","lông; len"],[83,"氏","","","shì","họ; dòng họ"],[84,"气","氣","","qì","hơi; khí"],
[85,"水","","氵","shuǐ","nước"],[86,"火","","灬","huǒ","lửa"],[87,"爪","","爫","zhǎo","móng; vuốt"],
[88,"父","","","fù","cha"],[89,"爻","","","yáo","quẻ; hào"],[90,"爿","","丬","qiáng","tấm gỗ"],
[91,"片","","","piàn","mảnh; lát"],[92,"牙","","","yá","răng; ngà"],[93,"牛","","牜","niú","bò"],
[94,"犬","","犭","quǎn","chó"],[95,"玄","","","xuán","đen thẫm; huyền"],[96,"玉","","王","yù","ngọc"],
[97,"瓜","","","guā","dưa; quả"],[98,"瓦","","","wǎ","ngói"],[99,"甘","","","gān","ngọt"],
[100,"生","","","shēng","sống; sinh"],[101,"用","","","yòng","dùng"],[102,"田","","","tián","ruộng"],
[103,"疋","","⺪","pǐ","tấm vải"],[104,"疒","","","nè","bệnh"],[105,"癶","","","bō","bước chân"],
[106,"白","","","bái","trắng"],[107,"皮","","","pí","da"],[108,"皿","","","mǐn","đĩa; bát"],
[109,"目","","⺫","mù","mắt"],[110,"矛","","","máo","giáo; mâu"],[111,"矢","","","shǐ","tên; mũi tên"],
[112,"石","","","shí","đá"],[113,"示","","礻","shì","thờ; chỉ"],[114,"禸","","","róu","dấu chân"],
[115,"禾","","","hé","lúa"],[116,"穴","","","xué","hang; lỗ"],[117,"立","","","lì","đứng"],
[118,"竹","","⺮","zhú","tre"],[119,"米","","","mǐ","gạo"],[120,"纟","糸","","mì","tơ; lụa"],
[121,"缶","","","fǒu","vò; bình"],[122,"网","網","罓","wǎng","lưới"],[123,"羊","","⺶","yáng","cừu; dê"],
[124,"羽","","","yǔ","lông vũ"],[125,"老","","耂","lǎo","già"],[126,"而","","","ér","mà; và"],
[127,"耒","","","lěi","cày"],[128,"耳","","","ěr","tai"],[129,"聿","","⺺","yù","bút"],
[130,"肉","","月","ròu","thịt"],[131,"臣","","","chén","quan; bầy tôi"],[132,"自","","","zì","tự; mình"],
[133,"至","","","zhì","đến"],[134,"臼","","","jiù","cối"],[135,"舌","","","shé","lưỡi"],
[136,"舛","","","chuǎn","trái; ngược"],[137,"舟","","","zhōu","thuyền"],[138,"艮","","","gèn","dừng; núi (quẻ Cấn)"],
[139,"色","","","sè","màu; sắc"],[140,"艹","艸","⺾","cǎo","cỏ"],[141,"虍","","","hū","hổ"],
[142,"虫","","","chóng","sâu; côn trùng"],[143,"血","","","xuè","máu"],[144,"行","","","xíng","đi; đường"],
[145,"衣","","衤","yī","áo; quần áo"],[146,"襾","","覀","yà","che; phủ"],[147,"见","見","","jiàn","thấy; nhìn"],
[148,"角","","⻇","jiǎo","sừng"],[149,"讠","言","","yán","lời; nói"],[150,"谷","","","gǔ","thung lũng"],
[151,"豆","","","dòu","đậu"],[152,"豕","","","shǐ","lợn; heo"],[153,"豸","","","zhì","chồn; lửng"],
[154,"贝","貝","","bèi","vỏ sò; tiền"],[155,"赤","","","chì","đỏ"],[156,"走","","","zǒu","chạy; đi"],
[157,"足","","⻊","zú","chân"],[158,"身","","","shēn","thân; mình"],[159,"车","車","","chē","xe"],
[160,"辛","","","xīn","cay; đắng"],[161,"辰","","","chén","buổi sáng; giờ Thìn"],[162,"辶","辵","","chuò","đi; chạy"],
[163,"邑","","⻏","yì","thành; ấp"],[164,"酉","","","yǒu","rượu; giờ Dậu"],[165,"釆","","","biàn","phân biệt"],
[166,"里","","","lǐ","làng; dặm"],[167,"钅","金","","jīn","vàng; kim loại"],[168,"长","長","镸","cháng","dài; lớn"],
[169,"门","門","","mén","cổng; cửa"],[170,"阜","","⻖","fù","gò; đồi"],[171,"隶","","","lì","lệ thuộc; đầy tớ"],
[172,"隹","","","zhuī","chim"],[173,"雨","","","yǔ","mưa"],[174,"青","靑","","qīng","xanh"],
[175,"非","","","fēi","sai; không phải"],[176,"面","","","miàn","mặt"],[177,"革","","","gé","da thuộc"],
[178,"韦","韋","","wéi","da thuộc"],[179,"韭","","","jiǔ","hẹ"],[180,"音","","","yīn","âm; tiếng"],
[181,"页","頁","","yè","đầu; trang"],[182,"风","風","","fēng","gió"],[183,"飞","飛","","fēi","bay"],
[184,"饣","食","","shí","ăn; cơm"],[185,"首","","","shǒu","đầu"],[186,"香","","","xiāng","thơm"],
[187,"马","馬","","mǎ","ngựa"],[188,"骨","","⻣","gǔ","xương"],[189,"高","","髙","gāo","cao"],
[190,"髟","","","biāo","tóc"],[191,"鬥","","","dòu","đánh nhau"],[192,"鬯","","","chàng","rượu cúng"],
[193,"鬲","","","lì","nồi; vạc"],[194,"鬼","","","guǐ","ma; quỷ"],[195,"鱼","魚","","yú","cá"],
[196,"鸟","鳥","","niǎo","chim"],[197,"卤","鹵","","lǔ","muối"],[198,"鹿","","","lù","hươu"],
[199,"麦","麥","","mài","lúa mì"],[200,"麻","","","má","gai; đay"],[201,"黄","黃","","huáng","vàng"],
[202,"黍","","","shǔ","kê; lúa"],[203,"黑","","","hēi","đen"],[204,"黹","","","zhǐ","thêu"],
[205,"黾","黽","","mǐn","ếch"],[206,"鼎","","","dǐng","vạc; đỉnh"],[207,"鼓","","","gǔ","trống"],
[208,"鼠","","","shǔ","chuột"],[209,"鼻","","","bí","mũi"],[210,"齐","齊","","qí","đều; bằng"],
[211,"齿","齒","","chǐ","răng"],[212,"龙","龍","","lóng","rồng"],[213,"龟","龜","","guī","rùa"],
[214,"龠","","","yuè","sáo"]
];
if (BASE.length !== 214) { console.error("BASE length", BASE.length); process.exit(1); }

function pickEx(n) {
  const b = byRad[n];
  const pool = [];
  const add = (arr, lv) => arr.forEach(c => { if (c !== "〇") pool.push({ c, lv, sc: strokeCount(c) }); });
  add([...b.hsk1].sort(), "HSK1");
  add([...b.hsk2].sort(), "HSK2");
  // HSK3-6: from ZH_STROKES chars with this radical
  const rest = b.strokes.filter(c => !b.hsk1.includes(c) && !b.hsk2.includes(c) && lvlOf[c]);
  add(rest, null); // lv resolved per char below
  pool.sort((a, b2) => {
    const la = a.lv === "HSK1" ? 0 : a.lv === "HSK2" ? 1 : 2;
    const lb = b2.lv === "HSK1" ? 0 : b2.lv === "HSK2" ? 1 : 2;
    if (la !== lb) return la - lb;
    return a.sc - b2.sc || (a.c < b2.c ? -1 : 1);
  });
  const seen = new Set(), ex = [], lvs = [];
  for (const p of pool) {
    if (seen.has(p.c)) continue;
    seen.add(p.c);
    ex.push(p.c);
    lvs.push(p.lv || lvlOf[p.c]);
    if (ex.length === 3) break;
  }
  return { ex, lvs };
}

const out = [];
let nH12 = 0, nH36 = 0, nNone = 0;
const noneList = [];
for (const [n, r, full, vr, py, vi] of BASE) {
  const { ex, lvs } = pickEx(n);
  const e = { n, r, py, vi, ex };
  if (full) e.full = full;
  if (vr) e.var = vr;
  if (ex.length === 0) {
    nNone++;
    noneList.push(n);
    e.noEx = true;
    // does the radical char itself appear in any web word?
    const radChar = full || r;
    const inWord = src.includes('"' + radChar + '"') || src.includes(radChar);
    e.radInWeb = inWord;
  } else {
    const lvSet = [...new Set(lvs)];
    e.lv = lvSet.length === 1 ? lvSet[0] : (lvSet.includes("HSK1") || lvSet.includes("HSK2")) ? "HSK1–2" : "HSK3–6";
    if (e.lv === "HSK1" || e.lv === "HSK1–2") nH12++; else nH36++;
  }
  out.push(e);
}
console.log("total:", out.length);
console.log("ex from HSK1/HSK1-2:", nH12, "| ex from HSK3-6 only:", nH36, "| no ex:", nNone, "->", noneList.join(","));
fs.writeFileSync("/tmp/zh_radicals.json", JSON.stringify(out, null, 1));
// show the noEx radicals + a few samples
for (const e of out) if (e.noEx) console.log("NOEX", e.n, e.r, e.py, e.vi, "radCharInWeb:", e.radInWeb);
console.log(JSON.stringify(out.slice(8, 10)));
console.log(JSON.stringify(out.slice(148, 150)));
console.log(JSON.stringify(out.slice(84, 86)));
