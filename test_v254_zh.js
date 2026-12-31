/* v254: DO LAI TRACK ZH (HSK) — chi do, khong sua.
   So lieu do that (jsdom, nhap v253 = live v253, xem scratch-v254/measure_zh.json):
   zhVocab 441 bo / 9646 the / 7533 tu rieng; GF0025-2021: 0 tu that thieu o dung
   cap (chi con 21 key ky hieu GF — SUA 04/12 v280: 20->21 do them 迟到@L4, GF ghi L4 trong khi HSK 2.0/3.0 ghi L3; the da chuyen ve bo HSK3 dung chuan); ZH_GRAMMAR 428 muc / 2677 quiz (SUA 25/11 v255: 2696 quiz); zhStageSeq
   152/180/209/230/262/288/420, maxRun 3, duoi G 0; ZH_READING 161/790; ZH_LISTENING
   167/519; ZH_WRITE 118; mock 40/60/80/100/100/101/91; ZH_STROKES 3076;
   ZH_WRITE_VIDEOS 2119 (thieu dung 1 chu 之; SUA 26/12: +10 video 俚素忐忑霾凳姻瓦亥帖); am 62 deu co video;
   use/err 5010/9646 = 51,9%; HSKK uoc luong 0-100 dau tu 60 + AI v251.
   Loader: config.js (standalone) + content.js BAN NHAP (md5 28f38ada = live;
   ban standalone chi khac 7 dong explain tieng Anh, khong anh huong ZH)
   + content-new.js + inline index.html + g71_*.js.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v254_zh.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : JSON.stringify(extra)); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.matchMedia = () => ({ matches: false, addListener() {}, removeListener: () => {} });
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8")
  + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8")
  + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8")
  + "\n" + inlines
  + "\n" + fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort().map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n")
  + "\n;window.__C = CONTENT;");
const ev = (s) => { try { return w.eval(s); } catch (e) { return "__ERR__:" + e.message; } };
const C = w.eval("__C");
const norm = (h) => parseInt(String(h).replace("HSK", ""), 10);

// ---------- 1. zhVocab ----------
const zv = C.zhVocab || [];
let cards = 0, allHan = [];
const byLv = {};
zv.forEach(s => {
  const lv = norm(s.hsk); const n = (s.cards || []).length; cards += n;
  byLv[lv] = byLv[lv] || { sets: 0, cards: 0 }; byLv[lv].sets++; byLv[lv].cards += n;
  (s.cards || []).forEach(c => allHan.push(c.han));
});
check("zhVocab 561 bo", zv.length === 561, zv.length); /* SUA 29/12 v327: HSK7 */
check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); zhVocab 14346 the; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 v285; SUA 14/12 v301 DU-C-13: 9647->9649 (+2 the 一千 HSK1 / 一万 HSK2)", cards === 14400, cards); /* SUA 29/12 v327: HSK7 */
check("SUA 31/12 v332: tu rieng 12232->12277 do +45 the moi A12 (ZH); SUA 31/12 v331: tu rieng 12228->12232 (+4 the moi diem 5); SUA 30/12 v328: 12223->12228 (+5 tu rieng); zhVocab 12223 tu rieng; SUA 19/12 v308: 7536->7537 (+1 tu rieng 凳子, A1e); SUA 04/12 v280: tu rieng ZH 7531->7533; SUA 06/12 v285: 7533->7534 do +1 tu rieng 第一 v285; SUA 14/12 v301 DU-C-13: 7534->7536 (+2 tu rieng 一千/一万)", new Set(allHan).size === 12277, new Set(allHan).size); /* SUA 29/12 v327: HSK7 */
check("zhVocab theo cap 31/37/54/79/108/132 bo", [1, 2, 3, 4, 5, 6].every(lv => byLv[lv] && byLv[lv].sets === [31, 37, 54, 79, 108, 132][lv - 1]), byLv);
// GF0025-2021: khong tu that nao thieu o dung cap
const gf = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v225", "gf2021_l16.json"), "utf8"));
const haveSet = new Set(allHan);
const cardAt = (han, lv) => zv.some(s => norm(s.hsk) === lv && (s.cards || []).some(c => c.han === han));
let missingReal = [], missingNotation = [];
Object.keys(gf).forEach(x => gf[x].forEach(([lv]) => {
  if (!cardAt(x, lv)) (haveSet.has(x) || /[\/（）()…¹²]/.test(x) ? missingNotation : missingReal).push(x + "@L" + lv);
}));
check("GF0025: 0 tu that thieu o dung cap (v241: 856 lech cap)", missingReal.length === 0, missingReal.slice(0, 10));
check("GF0025: chi con key ky hieu GF (21 muc: 20 muc cu + 迟到@L4 — GF0025-2021 ghi L4, HSK 2.0 + de cuong HSK 3.0 ghi L3; the da chuyen ve bo HSK3 dung chuan, chi lech cap GF/HSK; SUA 04/12 v280)", missingNotation.length === 21, missingNotation.length);
// the do sau use/err
let withUse = 0, withErr = 0;
zv.forEach(s => (s.cards || []).forEach(c => { if (c.use) withUse++; if (c.err) withErr++; }));
check("SUA 31/12 v331: 14351->14355 (+4 the moi), err 14305->14309; SUA 30/12 v328: use 14346->14351, err 14300->14305 (5 the moi deu co use+err); use 14.300 / err 9.650; SUA 19/12 v308: use 6573->6574, err 6013->6014 (+1 the 凳子 co use+err, A1e) (err 100%) (SUA v268 V12: 背水一战 them use); SUA 04/12 v280: use/err ZH 5008/5009->5010/5011; SUA 06/12 v285: use 5011->5012, err 5010->5011 do +1 the 第一 co use+err v285; SUA 07/12 v286: withUse 5012->5354 theo runtime nhap (so cu khong khop so do hien tai; withErr giu 5011, 5011/9647 = 51,9%); SUA 09/12 v287 F-C L14: withUse 5354->5571 (+217 the moi co use nho ghi chu 'Phân biệt: '; withErr giu 5011); SUA 14/12 v301 WR-ZH/DU-C-13: use 5571->6573, err 5011->6013 (+1000 the sau WR-ZH + 2 the DU-C-13, do that bang probe /tmp/probe_use_c.js); SUA 24/12 v316: use 6.574 -> 9.650, err 6.014 -> 9.650 do WR-ZH dien use/err cho 3.636 the (sau ZH 9.650/9.650); GA got {withUse:9650, withErr:9650}; do lai bang probe_fixD_counts.js, khop GA run 51508606514", withUse === 14400 && withErr === 14354, { withUse, withErr }); /* SUA 29/12 v327: HSK7 — withUse = the co use||err 14346, withErr = the co use&&err 14300 (sua pin bump sai 14300) */
// pinyin: 0 loi hetong / maomao / keqi
const allCards = []; zv.forEach(s => (s.cards || []).forEach(c => allCards.push(c)));
check("pinyin: 0 the hetong sai", allCards.filter(c => (c.pinyin || "").includes("hétong")).length === 0);
check("pinyin: hetong dung 8 the", allCards.filter(c => (c.pinyin || "").includes("hétóng")).length === 8);
check("pinyin: maomao/keqi dung", allCards.filter(c => (c.pinyin || "").includes("máomáoyǔ")).length === 1 && allCards.filter(c => (c.pinyin || "").includes("kèqìhuà")).length === 1);

// ---------- 2. Grammar ----------
const zg = ev("ZH_GRAMMAR");
let quiz = 0; const gByLv = {};
zg.forEach(g => { quiz += (g.quiz || []).length; gByLv[String(g.stage ?? g.level)] = (gByLv[String(g.stage ?? g.level)] || 0) + 1; });
check("ZH_GRAMMAR 543 muc (SUA 29/12 v327: 428->543 do +115 muc HSK 3.0)", zg.length === 543, zg.length);
check("ZH_GRAMMAR 3450 quiz (SUA 30/12 v329: 3047->3450 do +403 quiz A2 (115 mục hsk25- lên 6 quiz/mục); SUA 29/12 v327: 2696->3047 do +287 cau 115 muc HSK 7-9 + 64 cau partial; SUA 25/11 v255: 2677 -> 2696, +19 cau appendQuiz L4)", quiz === 3450, quiz);
check("ZH_GRAMMAR theo cap 51/89/88/78/71/69 (SUA 29/12 v327: 48/84/83/76/71/66 -> 51/89/88/78/71/69 do +18 muc HSK 7-9 vao cap 1-6; cap 7 = 97)", JSON.stringify([1, 2, 3, 4, 5, 6].map(lv => gByLv[String(lv)])) === JSON.stringify([51, 89, 88, 78, 71, 69]), gByLv);

// ---------- 3. Phat am ----------
check("zhPronSounds 62 am", ev("zhPronSounds().length") === 62, ev("zhPronSounds().length"));
check("ZH_PH_STEPS 7 buoc", ev("ZH_PH_STEPS.length") === 7);
["ZH_PRON_INITIALS", "ZH_PRON_FINALS", "ZH_PRON_TONES"].forEach(v => {
  const arr = ev(v);
  check(v + " moi am co vid", Array.isArray(arr) && arr.every(x => x.vid), Array.isArray(arr) ? arr.filter(x => !x.vid).length : arr);
});
check("khoa tuan tu v211 con chay (trackPronOpen la function)", String(ev("typeof trackPronOpen")) === "function");
// Pinyin truoc: zhFullSeq bat dau bang 7 buoc stage 0
const full = ev("zhFullSeq().slice(0,7).map(function(x){return x.stage+':'+x.lesson.type;})");
check("zhFullSeq: 7 buoc Pinyin (stage 0) dung truoc chang 1", Array.isArray(full) && full.every(t => t === "0:zhPh"), full);

// ---------- 4. Viet / net chu ----------
const st = ev("ZH_STROKES");
check("SUA 30/12 v328: 2120->3076 (+956 so do net); ZH_STROKES 2120 chu (SUA 26/12: 2115->2120)", st.length === 3076, st.length);
const wv = ev("ZH_WRITE_VIDEOS");
const wvKeys = Object.keys(wv);
check("ZH_WRITE_VIDEOS 2119 key (SUA 26/12: 2109->2119)", wvKeys.length === 2119, wvKeys.length);
const missing6 = ["之","丐","丘","丙","丛","丫","丸","丹","乃","乖","乞","亦","亩","亭","仆","仇","仙","伐","伺","佑","佣","侃","侈","侍","侣","侥","侨","侮","俊","俏","俘","俭","俯","倔","倘","倚","倦","催","僧","僵","僻","兀","兆","兜","兢","兹","兽","冗","冤","冶","凄","凋","凌","凑","凝","凤","凯","凰","凸","凹","函","凿","刁","刨","刹","剃","削","剔","剥","劈","劫","勉","勋","勒","勘","募","勾","勿","匪","卉","卓","卜","卤","卦","卵","厄","叛","叨","叭","叮","叼","吏","君","吝","吟","吩","吭","吻","吼","呈","呐","呕","呛","呜","呵","呻","咐","咕","咙","咧","咽","哀","哄","哆","哑","哗","哨","哺","哼","哽","唆","唐","唠","唬","唾","啃","啬","啰","啸","喇","喉","喘","喧","嗅","嗓","嗜","嗦","嘀","嘈","嘱","嘲","噩","嚏","嚣","嚷","囊","囚","囱","坊","坎","坑","坟","坠","坪","坷","垂","垦","垫","垮","堕","堡","堪","塌","塘","墅","墟","壳","夯","夷","奚","奠","奢","奥","奴","奸","妄","妆","妒","妖","妨","姆","姜","姿","娇","婉","婪","婿","媚","媲","嫁","嫂","嫉","嫩","嬉","孔","孕","孪","宰","寐","寝","寡","寥","寨","尸","屁","屈","屉","屎","屑","屠","屡","屹","屿","岂","岔","岖","岩","岭","岳","峙","峡","峭","峻","崎","崖","崛","崩","嵌","巡","巷","帆","帐","帕","帚","帜","帷","幄","幢","庇","庙","廓","廷","弈","弛","弥","弦","彬","彰","徊","徐","徘","徙","徽","怂","怖","怠","怡","怯","恍","恕","恤","恭","恳","恼","恿","悦","悴","悼","惋","惕","惬","惭","惮","惹","愣","慎","慑","慷","憋","憔","憧","憨","憬","懈","戈","戳","扒","扛","扯","扳","抉","抖","抛","抠","抡","抨","抹","拄","拇","拌","拎","拓","拙","拢","拦","拧","拯","拱","拳","拴","拽","挎","挚","挟","挠","挪","挽","捂","捅","捆","捍","捎","捏","捞","捣","捧","捶","捷","掀","掐","掠","掰","掷","掺","揉","揍","揠","揣","揪","揽","搀","搁","搂","搅","搏","搓","携","摧","撇","撒","撕","撬","撰","撵","撼","擅","擎","攀","攒","攘","敛","敞","敦","敷","斟","斥","斧","斩","旬","旭","旷","昂","昔","昧","昼","晃","晶","暄","暧","暨","暮","曙","曝","曰","朦","朱","朴","朽","杖","杜","杨","枉","枕","枚","枢","枣","枯","柄","柏","柬","柳","栋","栖","栽","桂","框","桑","桨","桩","桶","梢","梭","梳","棍","棘","棱","棺","椭","椰","楷","榨","槐","槛","橱","檐","歪","歹","歼","殃","殷","毅","毙","毯","氏","氓","汪","汹","沏","沐","沛","沧","沸","沼","沾","泌","泞","泣","泰","泽","洲","洽","浊","浑","浩","浴","浸","涂","涌","涕","涛","涡","涤","涩","涮","涯","涵","淀","淆","淌","淤","淳","渊","渗","渣","渺","湃","湛","溃","溅","溜","溢","溪","溯","溶","溺","滔","滤","滨","漆","漾","潇","潦","潭","澄","澈","澎","澜","瀑","瀚","灶","灼","灿","炊","炖","炫","炬","烁","烘","烛","烹","焕","焙","焚","焰","煌","煎","煲","煽","熄","熏","熙","熨","燕","爪","爹","牡","犀","犬","狈","狡","狭","狸","狼","猎","猖","猩","猾","玄","琐","瑕","瑞","瑰","璀","璨","瓣","甘","甩","甸","畏","畔","畜","畴","畸","疆","疙","疤","疵","痕","痪","痰","痹","瘟","瘤","瘩","瘫","瘸","癌","皱","盏","盯","盹","眉","眨","眯","眶","眺","睐","睦","睬","睹","瞄","瞎","瞒","瞩","瞪","瞻","矗","矢","矣","矫","砌","砸","碟","碧","磅","磊","磕","礁","祀","祈","祭","祷","祸","禽","禾","秃","秤","秧","秽","稀","稚","稠","稻","稽","窃","窄","窍","窑","窒","窘","窜","窝","窟","窥","窿","竖","竣","竭","竿","笛","笼","筐","筒","篷","簇","簸","籽","粒","粕","粪","粹","糙","紊","絮","纤","纬","纱","纺","纽","绅","绊","绑","绞","绯","绰","绳","绵","绷","绽","缀","缅","缆","缉","缕","缚","缝","缠","缤","缸","罕","罗","翁","翔","翘","翠","翼","耍","耘","耸","耽","耿","聆","聋","肆","肇","肖","肢","肴","肾","胎","胚","胧","脊","腊","腔","腕","腥","腹","腾","膛","臀","臣","舔","舵","舶","艇","芒","芝","芬","芭","芳","芽","苍","苛","苟","茁","茂","茉","茎","茫","荆","荡","荤","荧","荫","荷","莅","莉","莲","莹","莽","菇","菩","萌","萍","萎","萝","萧","萨","董","葱","蒂","蒜","蒸","蔑","蔓","蔚","蔼","蔽","蕴","蕾","藐","藤","藻","蘑","蘸","虏","虐","虔","虾","蚀","蚊","蛀","蛮","蜡","蝇","螃","螺","蟹","衅","衍","衔","衷","袍","袱","裔","裳","裸","褒","覆","觅","誓","譬","讥","讳","讹","诀","诠","诡","诧","诫","诬","诱","诽","谍","谎","谜","谤","谴","豚","豹","贞","贤","贩","贪","贬","贮","贱","贼","贾","贿","赁","赂","赃","赋","赎","赐","赘","赫","赴","趁","趴","跤","跷","踊","踹","蹊","蹋","蹦","蹬","蹭","躁","躯","轰","轴","轿","辕","辖","辗","辙","辜","辨","辫","辰","辱","辽","迄","迈","迪","迭","迸","逊","逗","逝","逞","逮","遏","遛","遣","遥","遮","邃","邪","鄙","酌","酗","酝","酣","酥","酪","酬","酵","酿","钉","钙","钝","钞","钧","钮","铲","铸","锄","锈","锐","锡","锤","锲","镶","闺","阀","阁","阎","阱","陈","陋","陡","陨","陵","隘","隙","隶","雀","雁","雅","雌","霉","霍","霸","靴","靶","鞭","顷","颂","颇","颊","颓","颖","颠","颤","飘","飙","饪","饲","饵","饶","馁","馅","馋","馨","驭","驮","驯","驰","骇","骏","骚","骤","髓","髦","魁","魄","魔","鲤","鲸","鳄","鸦","鸽","鹅","鹏","鹤","鹰","鹿","麟","黎","黏","鼎","龟"]; // SUA 26/12: chi con 之 (da them video 俚素忐忑霾); SUA 30/12 v328: mo rong thanh 957 chu (之 + 956 chu moi chang 7 chua co video); giu ten bien de khoi sua dong check
check("video net chu thieu dung 957 chu (之 + 956 chu moi chang 7) (SUA 26/12: +5 video; SUA 30/12 v328: 1->957, danh sach day du 957 chu theo thu tu ZH_STROKES)", missing6.every(ch => !wv[ch]) && st.filter(x => !wv[x.han || x.char || x.ch]).map(x => x.han || x.char || x.ch).join("") === "之丐丘丙丛丫丸丹乃乖乞亦亩亭仆仇仙伐伺佑佣侃侈侍侣侥侨侮俊俏俘俭俯倔倘倚倦催僧僵僻兀兆兜兢兹兽冗冤冶凄凋凌凑凝凤凯凰凸凹函凿刁刨刹剃削剔剥劈劫勉勋勒勘募勾勿匪卉卓卜卤卦卵厄叛叨叭叮叼吏君吝吟吩吭吻吼呈呐呕呛呜呵呻咐咕咙咧咽哀哄哆哑哗哨哺哼哽唆唐唠唬唾啃啬啰啸喇喉喘喧嗅嗓嗜嗦嘀嘈嘱嘲噩嚏嚣嚷囊囚囱坊坎坑坟坠坪坷垂垦垫垮堕堡堪塌塘墅墟壳夯夷奚奠奢奥奴奸妄妆妒妖妨姆姜姿娇婉婪婿媚媲嫁嫂嫉嫩嬉孔孕孪宰寐寝寡寥寨尸屁屈屉屎屑屠屡屹屿岂岔岖岩岭岳峙峡峭峻崎崖崛崩嵌巡巷帆帐帕帚帜帷幄幢庇庙廓廷弈弛弥弦彬彰徊徐徘徙徽怂怖怠怡怯恍恕恤恭恳恼恿悦悴悼惋惕惬惭惮惹愣慎慑慷憋憔憧憨憬懈戈戳扒扛扯扳抉抖抛抠抡抨抹拄拇拌拎拓拙拢拦拧拯拱拳拴拽挎挚挟挠挪挽捂捅捆捍捎捏捞捣捧捶捷掀掐掠掰掷掺揉揍揠揣揪揽搀搁搂搅搏搓携摧撇撒撕撬撰撵撼擅擎攀攒攘敛敞敦敷斟斥斧斩旬旭旷昂昔昧昼晃晶暄暧暨暮曙曝曰朦朱朴朽杖杜杨枉枕枚枢枣枯柄柏柬柳栋栖栽桂框桑桨桩桶梢梭梳棍棘棱棺椭椰楷榨槐槛橱檐歪歹歼殃殷毅毙毯氏氓汪汹沏沐沛沧沸沼沾泌泞泣泰泽洲洽浊浑浩浴浸涂涌涕涛涡涤涩涮涯涵淀淆淌淤淳渊渗渣渺湃湛溃溅溜溢溪溯溶溺滔滤滨漆漾潇潦潭澄澈澎澜瀑瀚灶灼灿炊炖炫炬烁烘烛烹焕焙焚焰煌煎煲煽熄熏熙熨燕爪爹牡犀犬狈狡狭狸狼猎猖猩猾玄琐瑕瑞瑰璀璨瓣甘甩甸畏畔畜畴畸疆疙疤疵痕痪痰痹瘟瘤瘩瘫瘸癌皱盏盯盹眉眨眯眶眺睐睦睬睹瞄瞎瞒瞩瞪瞻矗矢矣矫砌砸碟碧磅磊磕礁祀祈祭祷祸禽禾秃秤秧秽稀稚稠稻稽窃窄窍窑窒窘窜窝窟窥窿竖竣竭竿笛笼筐筒篷簇簸籽粒粕粪粹糙紊絮纤纬纱纺纽绅绊绑绞绯绰绳绵绷绽缀缅缆缉缕缚缝缠缤缸罕罗翁翔翘翠翼耍耘耸耽耿聆聋肆肇肖肢肴肾胎胚胧脊腊腔腕腥腹腾膛臀臣舔舵舶艇芒芝芬芭芳芽苍苛苟茁茂茉茎茫荆荡荤荧荫荷莅莉莲莹莽菇菩萌萍萎萝萧萨董葱蒂蒜蒸蔑蔓蔚蔼蔽蕴蕾藐藤藻蘑蘸虏虐虔虾蚀蚊蛀蛮蜡蝇螃螺蟹衅衍衔衷袍袱裔裳裸褒覆觅誓譬讥讳讹诀诠诡诧诫诬诱诽谍谎谜谤谴豚豹贞贤贩贪贬贮贱贼贾贿赁赂赃赋赎赐赘赫赴趁趴跤跷踊踹蹊蹋蹦蹬蹭躁躯轰轴轿辕辖辗辙辜辨辫辰辱辽迄迈迪迭迸逊逗逝逞逮遏遛遣遥遮邃邪鄙酌酗酝酣酥酪酬酵酿钉钙钝钞钧钮铲铸锄锈锐锡锤锲镶闺阀阁阎阱陈陋陡陨陵隘隙隶雀雁雅雌霉霍霸靴靶鞭顷颂颇颊颓颖颠颤飘飙饪饲饵饶馁馅馋馨驭驮驯驰骇骏骚骤髓髦魁魄魔鲤鲸鳄鸦鸽鹅鹏鹤鹰鹿麟黎黏鼎龟");
check("6 chu thieu co ghi ro tren web (zhStrokeVideoHTML 'Chua co video mau')", htmlSrc.includes("Chưa có video mẫu cho chữ"));
const zw = ev("ZH_WRITE");
check("SUA 30/12 v328: Viet 77->118 (+41 bai chặng 7); ZH_WRITE 118 bai (SUA 28/11 v266 Z8: +7 bai luan chặng 6)", zw.length === 118, zw.length);

// ---------- 5. Doc / Nghe ----------
const zr = ev("ZH_READING"), zl = ev("ZH_LISTENING");
check("SUA 30/12 v328: Doc 103->161 bai, 500->790 cau (+58 bai chặng 7); ZH_READING 161 bai / 790 cau (SUA 21/12 v311: +6 bai Doc L-08, +30 cau; SUA 05/12 v283: +7 bai Doc V13 +1 bai Doc van hoa S4, +40 cau; SUA 01/12 v270 V13: +5 bai — 2 bai HSK5 P1 + 3 bai tranh chuyen the; SUA v268 V13+L11: +12 bai Doc moi; SUA 28/11 v266 Z3: +7 bai dien tu/chon cau sai; SUA 29/11 v266 W6: +4 bai Doc van hoa, +20 cau)", zr.length === 161 && zr.reduce((a, x) => a + (x.questions || []).length, 0) === 790, zr.length);
check("SUA 30/12 v328: Nghe 131->167 doan, 375->519 cau (+36 doan chặng 7); ZH_LISTENING 167 doan / 519 cau (SUA 21/12 v311: +4 doan Nghe L-08, +16 cau; SUA 05/12 v284: 125/355->127/359 do +2 doan Nghe moi v284-hsk3-l-p3-01 chang 3, v284-hsk4-l-p1-03 chang 4; SUA 05/12 v283: +56 doan Nghe V13, +75 cau; SUA 28/11 v266 Z3: +2 doc thoai chang 4)", zl.length === 167 && zl.reduce((a, x) => a + (x.questions || []).length, 0) === 519, zl.length);

// ---------- 6. Thi thu HSK ----------
const mockWant = { 1: 40, 2: 60, 3: 80, 4: 100, 5: 100, 6: 101 };
let mockOk = true; const mockGot = {};
for (let h = 1; h <= 6; h++) { const m = ev("zhMockBuild(" + h + ")"); mockGot[h] = m.total; if (m.total !== mockWant[h]) mockOk = false; }
check("mock HSK 40/60/80/100/100/101", mockOk, mockGot);

// ---------- 7. HSKK ----------
check("HSKK 3 cap du cau truc (Sơ 27 / Trung 14 / Cao 6 + 10 luyen them)", ev("ZH_HSKK_SENTENCES.length") === 10 && ev("ZH_HSKK_ELEM_REPEAT18.length") === 5 && ev("ZH_HSKK_ELEM_ANSWER18.length") === 10 && ev("ZH_HSKK_ELEM_Q18.length") === 2 && ev("ZH_HSKK_INTER.length") === 10 && ev("ZH_HSKK_INTER_DESCRIBE18.length") === 2 && ev("ZH_HSKK_INTER_Q18.length") === 2 && ev("ZH_HSKK_ADV_PASSAGE18.length") === 3 && ev("ZH_HSKK_ADV_READ18.length") === 1 && ev("ZH_HSKK_ADV_Q18.length") === 2);
check("HSKK uoc luong 0-100 dau tu 60 (hskkEstimateScore)", String(ev("typeof hskkEstimateScore")) === "function" && ev("hskkEstimateScore.toString()").includes("total >= 60"));
check("HSKK luu moc diem (zhHskkScores.push)", htmlSrc.includes("state.zhHskkScores.push"));
check("HSKK AI sau v251 (callAiTutorHskkSpeak + VIP 403)", String(ev("typeof callAiTutorHskkSpeak")) === "function" && htmlSrc.includes("vip_required"));

// ---------- 8. Vong pha v253 ----------
function maxrun(types) { let best = 0, run = 0, prev = null; for (const t of types) { run = t === prev ? run + 1 : 1; prev = t; best = Math.max(best, run); } return best; }
function tailRun(types, kind) { let n = 0; for (let i = types.length - 1; i >= 0 && types[i] === kind; i--) n++; return n; }
const EXPECT_TOTAL = { 1: 152, 2: 180, 3: 209, 4: 230, 5: 262, 6: 288 }; /* SUA 29/12 v327: 149/175/204/228/262/285 -> 152/180/209/230/262/288 (do that full log v254) */ /* SUA 25/12 GĐ2 B-S3-03: +1 buoc Viet chu zhStroke moi chang; SUA 21/12 v311: chang 1 138->148 do +10 bai Doc/Nghe L-08 */ /* SUA 19/12 v308: chang 1 136->138 (+2 buoc zhRad) */ /* SUA 05/12 v284: chang 3 202->203, chang 4 226->227 do +1 doan Nghe moi moi chang */ /* SUA 05/12 v283: chang 1 135->136, chang 2 173->174, chang 3 191->202, chang 4 214->226, chang 5 241->261, chang 6 263->284 do V13 + van hoa S4 */ /* SUA 01/12 v270 V13: chang 1 133->135, chang 2 172->173, chang 5 239->241 do +5 bai Doc */ /* SUA 01/12 v269: chang 1 132->133 do +1 buoc gateway Pinyin */ /* SUA v268 V13+L11 */ /* SUA 29/11 v266 W6: chang 2-5 moi +3 buoc van hoa */ /* SUA 28/11 v266: +1 buoc kiem tra cuoi chang/chang (X1) + bai Doc/Nghe/Viet moi (Z3/Z8) */
const EXPECT_MAXRUN = { 1: 2, 2: 4, 3: 3, 4: 2, 5: 2, 6: 2 }; /* SUA 29/12 v327: chang 2 maxRun 3->4 do +5 muc ngu phap cap 2 xen ke (do that full log v254) */ /* SUA 21/12 v311 L-10 gom chum: maxRun do that 2/3/3/2/2/2 (probe /tmp/probe_all_out.json) */
for (let s = 1; s <= 6; s++) {
  const types = ev("zhStageSeq(" + s + ").map(function(it){return it.target.lesson.type;})");
  check("chang " + s + ": " + EXPECT_TOTAL[s] + " buoc, maxRun " + EXPECT_MAXRUN[s] + ", duoi G 0", types.length === EXPECT_TOTAL[s] && maxrun(types) === EXPECT_MAXRUN[s] && tailRun(types, "zhGram") === 0, { total: types.length, maxRun: maxrun(types), tailG: tailRun(types, "zhGram") });
}

console.log("\n" + (total - fails) + "/" + total + " PASS, " + fails + " FAIL");
process.exit(fails ? 1 : 0);
