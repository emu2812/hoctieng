/* test_v232_zh_accuracy.js — v232: vong kiem chinh xac net Han + nghia Viet.
   (1) 41 nghia Viet uncertain v229: vi trong ZH_STROKES la NGHIA CUA CHU (man viet chu
   hien "{han} {py} — {vi}"), khong phai nghia cua ca tu mau; chu bam ghi ro "(chi dung
   trong X)". Sua 13 vi + them note lam ro cho 13 chu; 15 chu giu nguyen.
   (2) Pinyin khong dau: 呀/嘛 giu khong dau (GF0025-2021: ya/ma); 匙 giu shi (yàoshi);
   似乎 giu sìhū (GF: 乎 giu thanh 1). Sua 4 cho xínglǐ→xíngli (GF: 行李 = xíngli):
   src muc 李 + 3 the tu 行李箱/托运行李/打包行李.
   (3) Net Han: 午 #3/#4 dao (GF 3112, quy tac 先横后竖); 再 #3 横→横折钩 (GF 125211);
   车 #2 竖折→撇折 (SUA 25/12 v318 GA-fix: tro ve 撇折 theo GF 2001-2001 §7 5.7 — van ban chuan liet ke 车、东 lam vi du 撇折; gia tri v232 竖折 theo bai pho thong "国家规定的汉字笔顺规则" la sai, mau thuan voi van ban chuan); 市 #2 横折→横
   (GF 41252); 打 #2/#5 竖→竖钩 (chuan: 横、竖钩、提、横、竖钩; GF 12112); 足 #6/#7
   横、竖→撇、捺 (GF 2512134). `d` cua ca 6 chu lay tu median hanzi-writer (medianToD).
   (4) 讠 #2 横折钩→横折提 cho 57 chu bo 讠 (median hw net #2 ket thuc hat len-phai;
   雕 KHONG phai bo 讠 — giu 横折钩); them "横折提": "ngang gập hất" vao zhStrokeNameVi.
   Kiem: (A) cache v232 + chuoi cam; (B) tong so; (C) vi/note/src/pinyin; (D) st+d 6 chu;
   (E) 57 chu 讠 + 雕 + dem 横折钩 + map; (F) khong doi ngoai y muon (doi chieu pre-v232).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v232_zh_accuracy.js
   tai ~/workspace/ielts-rebuild */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const contentNewSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort().map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }

/* SUA v274: don 91 tu trung xoa 96 the EN (content.js 1786->1704) — file content-new.js CU (snapshot pre-v232) ap P use/err vao 7 the da xoa ([25,22-25],[26,18-19],[60,19]) se throw "Cannot set properties of undefined (setting 'use')"; guard chi bo qua muc P tro vao the khong ton tai, cac muc khac ap y nhu cu (voi ban hien tai khong co muc nao thieu nen khong doi hanh vi). */
function guardP(src) {
  return src.split("P.forEach(function(r){var c=CONTENT.vocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.vocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=CONTENT.zhVocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.zhVocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TC_VOCAB[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=TC_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TP_VOCAB[r[0]].cards[r[1]];c.col=r[2];c.use=r[3];c.err=r[4];});").join("P.forEach(function(r){var s=TP_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.col=r[2];c.use=r[3];c.err=r[4];}});");
}

function makeWindow(cnPath) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const cnSrc = guardP(fs.readFileSync(cnPath, "utf8"));
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines.join("\n") + "\n" + g71Src + "\n;window.__C = CONTENT; window.__ZS = ZH_STROKES;");
  return w;
}

/* (A) Cache + chuoi cam. */
check("A1 sw.js CACHE_VERSION = ielts-cache-v359; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328 (P1): v340->v341 theo sw.js hien tai (v349 tu v335, khong phai do v336); SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", /var CACHE_VERSION = "ielts-cache-v359"/.test(swSrc));
check("A2 sw.js chi co 1 ten cache v359 (khong con v340); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328 (P1): v340->v341 theo sw.js hien tai; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (swSrc.match(/ielts-cache-v340/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1);
check("A3 khong co chuoi cam Wav2Vec2", (htmlSrc.match(/Wav2Vec2/g) || []).length === 0 && (contentNewSrc.match(/Wav2Vec2/g) || []).length === 0);

const w = makeWindow(path.join(DIR, "content-new.js"));
const zv = w.eval("__C.zhVocab");
const ZS = w.eval("__ZS");
const byHan = {}; ZS.forEach(e => { byHan[e.han] = e; });

/* (B) Tong so. */
check("SUA 30/12 v328: 2120->3076 (+956 so do net); B1 ZH_STROKES = 2.120 muc (SUA 26/12 v320 GA-fix: 2115->2120, +5 muc net moi S2-1/S2-3 26/12: 亥/凳/姻/帖/瓦)", ZS.length === 3076, "got " + ZS.length);
check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); B2 zhVocab = 561 bo / 14.346 the; SUA 19/12 v308: 9649->14346 (+1 the 凳子, A1e); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", zv.length === 561 && zv.reduce((a, s) => a + (s.cards || []).length, 0) === 14400, /* SUA 23/11 v243: +842 the doi chieu nghia GF */ /* SUA 29/12 v327: HSK7 */
  "got " + zv.length + " bo / " + zv.reduce((a, s) => a + (s.cards || []).length, 0) + " the");

/* (C) Nghia Viet + pinyin. */
const VI_EXP = { "故": "cũ; sự cố; vì vậy", "际": "ranh giới; lúc; thực tế", "士": "người làm nghề; học giả", "额": "trán; mức, số tiền", "乎": "tiểu từ (chỉ dùng trong 似乎)", "津": "bến đò; phụ cấp (trong 津贴)", "慕": "ngưỡng mộ", "征": "chinh phạt; tượng trưng", "辑": "biên tập; sưu tập", "逻": "tuần tra", "舆": "công chúng; xe", "丁": "đinh; miếng vá (trong 补丁)", "巴": "mong ngóng; hậu tố (trong 嘴巴)" };
for (const [h, v] of Object.entries(VI_EXP)) check("C-vi " + h, byHan[h] && byHan[h].vi === v, byHan[h] ? byHan[h].vi : "MISSING");
const NOTE_EXP = { "匙": "còn đọc chí", "相": "còn đọc xiāng", "姑": "cô bên nội", "航": "đi tàu", "临": "có mặt tại chỗ", "慕": "âm dịch", "辑": "âm dịch", "逻": "âm dịch", "舆": "công chúng", "仔": "cao bồi", "糕": "không mang nghĩa 'bánh'", "蓬": "cỏ bồng", "痧": "Đông y" };
const noteBad = Object.entries(NOTE_EXP).filter(([h, sub]) => !(byHan[h] && (byHan[h].note || "").includes(sub))).map(([h]) => h);
check("C-note 13 chu co note lam ro", noteBad.length === 0, "thieu: " + noteBad.join(","));
check("C-src 李 xíngli (khong con xínglǐ)", byHan["李"] && byHan["李"].src.includes("xíngli") && !byHan["李"].src.includes("xínglǐ"), byHan["李"] ? byHan["李"].src : "MISSING");
let cardPyBad = [];
zv.forEach(s => (s.cards || []).forEach(c => {
  if (c.han === "行李箱" && c.pinyin !== "xínglixiāng") cardPyBad.push("行李箱:" + c.pinyin);
  if (c.han === "托运行李" && c.pinyin !== "tuōyùn xíngli") cardPyBad.push("托运行李:" + c.pinyin);
  if (c.han === "打包行李" && c.pinyin !== "dǎbāo xíngli") cardPyBad.push("打包行李:" + c.pinyin);
  if ((c.pinyin || "").includes("xínglǐ")) cardPyBad.push(c.han + ":" + c.pinyin);
}));
check("C-py 3 the 行李 dung xíngli, khong the nao con xínglǐ", cardPyBad.length === 0, cardPyBad.join("; "));
check("C-py 匙 shi / 呀 ya / 嘛 ma (khong dau)", byHan["匙"].py === "shi" && byHan["呀"].py === "ya" && byHan["嘛"].py === "ma",
  [byHan["匙"].py, byHan["呀"].py, byHan["嘛"].py].join("/"));

/* (D) 6 chu net: st + d (d = median hanzi-writer qua medianToD). */
const ST_EXP = { "午": ["撇", "横", "横", "竖"], "再": ["横", "竖", "横折钩", "竖", "横", "横"], "车": ["横", "撇折", "横", "竖"] /* SUA 25/12 v318 GA-fix: 竖折->撇折 theo GF 2001-2001 §7 5.7 */, "市": ["点", "横", "竖", "横折", "竖"], "打": ["横", "竖钩", "提", "横", "竖钩"], "足": ["竖", "横折", "横", "竖", "横", "撇", "捺"] };
for (const [h, st] of Object.entries(ST_EXP)) check("D-st " + h, JSON.stringify(byHan[h].st) === JSON.stringify(st), JSON.stringify(byHan[h].st));
const D_EXP = {
  "午": ["M38,21 L41,25 L37,33 L23,50", "M38,38 L72,34", "M11,65 L82,59 L92,61", "M48,41 L52,46 L51,100"],
  "再": ["M26,28 L75,23", "M30,43 L34,48 L34,57 L30,96", "M36,44 L62,40 L69,44 L69,92 L68,95 L57,92", "M47,29 L50,32 L48,68", "M40,57 L60,55", "M10,73 L16,75 L83,67 L91,70"],
  "车": ["M27,38 L72,34", "M46,19 L49,24 L31,62 L73,59", "M11,79 L18,81 L78,75 L89,78", "M47,49 L50,53 L51,100"],
  "市": ["M42,18 L54,27", "M12,39 L19,41 L78,32 L89,34", "M27,52 L30,57 L29,81", "M33,53 L70,50 L70,75 L58,73", "M46,39 L50,42 L50,100"],
  "打": ["M14,49 L44,44", "M29,21 L34,25 L33,89 L31,93 L21,90", "M6,77 L11,78 L42,58", "M47,50 L82,45 L90,47", "M65,51 L69,54 L69,94 L67,99 L55,94"],
  "足": ["M31,26 L35,31 L40,49", "M38,26 L62,25 L65,28 L58,41", "M42,47 L64,44", "M47,47 L50,50 L52,78", "M53,63 L71,60", "M29,58 L32,62 L26,76 L10,95", "M34,67 L45,77 L67,91 L92,92"]
};
const dBad = Object.entries(D_EXP).filter(([h, d]) => JSON.stringify(byHan[h].d) !== JSON.stringify(d)).map(([h]) => h);
check("D-d 6 chu dung median hw", dBad.length === 0, "sai: " + dBad.join(","));
check("D-src 足 la 足球", byHan["足"] && byHan["足"].src.includes("足球"), byHan["足"] ? byHan["足"].src : "MISSING");

/* (E) 57 chu 讠. */
const YAN = "认识试话语说请读课谁谢记诉计订讨让训议讯讲讶许论讼讽设访证评诈诊词译诗诚诞询该详误诵诸诺调谅谈谊谋谐谓谚谣谦谨谬谱".split("");
const yanBad = YAN.filter(h => !(byHan[h] && byHan[h].st[1] === "横折提"));
check("E1 57 chu 讠 st[1]==横折提", yanBad.length === 0, "sai: " + yanBad.join(","));
check("E2 雕 KHONG phai bo 讠, giu st[1]==横折钩", byHan["雕"] && byHan["雕"].st[1] === "横折钩", byHan["雕"] ? byHan["雕"].st[1] : "MISSING");
const restHook = ZS.filter(e => e.st && e.st[1] === "横折钩").length;
check("E3 st[1]==横折钩 con dung 96 chu (SUA 26/12 v320 GA-fix: 66->67, +1 chu 帖 st[1]=横折钩 — muc net moi S2-1/S2-3 26/12; SUA 30/12 v328: 67->96, +29 chu moi chang 7 co st[1]==横折钩)", restHook === 96, "got " + restHook);
check("E4 zhStrokeNameVi('横折提') = 'ngang gập hất'", w.eval("zhStrokeNameVi('横折提')") === "ngang gập hất", w.eval("zhStrokeNameVi('横折提')"));

/* (F) Khong doi ngoai y muon (doi chieu pre-v232). */
const wPre = makeWindow(path.join(DIR, "scratch-v232", "content-new.js.pre-v232"));
const preZS = wPre.eval("__ZS"), preZv = wPre.eval("__C.zhVocab");
const preMap = {}; preZS.forEach(e => { preMap[e.han] = e; });
const EXPECTED = new Set("午车打市再足认识试话语说请读课谁谢记诉丁临乎仔匙士姑巴征慕故李津痧相糕舆航蓬计订讨让训议讯讲讶许论讼讽设访证评诈诊词译诗诚诞询该详误诵诸诺调谅谈谊谋谐谓谚谣谦谨谬谱辑逻际额般起好杀姓长怅胀账子小今耳竹东么教红给绩绿裤转链里丝乡军冻剩哇坛垒岸库悉愧拣挥摆摔晕暂构沟渐滚炼璃素紧累繁纂纠约级纪纯纲纳纵纷纸纹线练组细织终绍绎经绒结绕绘络绝统绣继绪续维绸综缓缔编缘缩缴药蓄薪购轨轮软轻载较辅辆辈辉辐输连钩阵鬼魂互亥凳姻帖瓦针钓钥钦钻铃铅铜铭银铺销锁锅锦键锻镇镜饥饮饰饼馈馒丐丘丙丛丫丸丹乃乖乞亦亩亭仆仇仙伐伺佑佣侃侈侍侣侥侨侮俊俏俘俭俯倔倘倚倦催僧僵僻兀兆兜兢兹兽冗冤冶凄凋凌凑凝凤凯凰凸凹函凿刁刨刹剃削剔剥劈劫勉勋勒勘募勾勿匪卉卓卜卤卦卵厄叛叨叭叮叼吏君吝吟吩吭吻吼呈呐呕呛呜呵呻咐咕咙咧咽哀哄哆哑哗哨哺哼哽唆唐唠唬唾啃啬啰啸喇喉喘喧嗅嗓嗜嗦嘀嘈嘱嘲噩嚏嚣嚷囊囚囱坊坎坑坟坠坪坷垂垦垫垮堕堡堪塌塘墅墟壳夯夷奚奠奢奥奴奸妄妆妒妖妨姆姜姿娇婉婪婿媚媲嫁嫂嫉嫩嬉孔孕孪宰寐寝寡寥寨尸屁屈屉屎屑屠屡屹屿岂岔岖岩岭岳峙峡峭峻崎崖崛崩嵌巡巷帆帐帕帚帜帷幄幢庇庙廓廷弈弛弥弦彬彰徊徐徘徙徽怂怖怠怡怯恍恕恤恭恳恼恿悦悴悼惋惕惬惭惮惹愣慎慑慷憋憔憧憨憬懈戈戳扒扛扯扳抉抖抛抠抡抨抹拄拇拌拎拓拙拢拦拧拯拱拳拴拽挎挚挟挠挪挽捂捅捆捍捎捏捞捣捧捶捷掀掐掠掰掷掺揉揍揠揣揪揽搀搁搂搅搏搓携摧撇撒撕撬撰撵撼擅擎攀攒攘敛敞敦敷斟斥斧斩旬旭旷昂昔昧昼晃晶暄暧暨暮曙曝曰朦朱朴朽杖杜杨枉枕枚枢枣枯柄柏柬柳栋栖栽桂框桑桨桩桶梢梭梳棍棘棱棺椭椰楷榨槐槛橱檐歪歹歼殃殷毅毙毯氏氓汪汹沏沐沛沧沸沼沾泌泞泣泰泽洲洽浊浑浩浴浸涂涌涕涛涡涤涩涮涯涵淀淆淌淤淳渊渗渣渺湃湛溃溅溜溢溪溯溶溺滔滤滨漆漾潇潦潭澄澈澎澜瀑瀚灶灼灿炊炖炫炬烁烘烛烹焕焙焚焰煌煎煲煽熄熏熙熨燕爪爹牡犀犬狈狡狭狸狼猎猖猩猾玄琐瑕瑞瑰璀璨瓣甘甩甸畏畔畜畴畸疆疙疤疵痕痪痰痹瘟瘤瘩瘫瘸癌皱盏盯盹眉眨眯眶眺睐睦睬睹瞄瞎瞒瞩瞪瞻矗矢矣矫砌砸碟碧磅磊磕礁祀祈祭祷祸禽禾秃秤秧秽稀稚稠稻稽窃窄窍窑窒窘窜窝窟窥窿竖竣竭竿笛笼筐筒篷簇簸籽粒粕粪粹糙紊絮纤纬纱纺纽绅绊绑绞绯绰绳绵绷绽缀缅缆缉缕缚缝缠缤缸罕罗翁翔翘翠翼耍耘耸耽耿聆聋肆肇肖肢肴肾胎胚胧脊腊腔腕腥腹腾膛臀臣舔舵舶艇芒芝芬芭芳芽苍苛苟茁茂茉茎茫荆荡荤荧荫荷莅莉莲莹莽菇菩萌萍萎萝萧萨董葱蒂蒜蒸蔑蔓蔚蔼蔽蕴蕾藐藤藻蘑蘸虏虐虔虾蚀蚊蛀蛮蜡蝇螃螺蟹衅衍衔衷袍袱裔裳裸褒覆觅誓譬讥讳讹诀诠诡诧诫诬诱诽谍谎谜谤谴豚豹贞贤贩贪贬贮贱贼贾贿赁赂赃赋赎赐赘赫赴趁趴跤跷踊踹蹊蹋蹦蹬蹭躁躯轰轴轿辕辖辗辙辜辨辫辰辱辽迄迈迪迭迸逊逗逝逞逮遏遛遣遥遮邃邪鄙酌酗酝酣酥酪酬酵酿钉钙钝钞钧钮铲铸锄锈锐锡锤锲镶闺阀阁阎阱陈陋陡陨陵隘隙隶雀雁雅雌霉霍霸靴靶鞭顷颂颇颊颓颖颠颤飘飙饪饲饵饶馁馅馋馨驭驮驯驰骇骏骚骤髓髦魁魄魔鲤鲸鳄鸦鸽鹅鹏鹤鹰鹿麟黎黏鼎龟板饭饱饺饿馆反版返".split("")); /* SUA v268 V12: +般; SUA 01/12 v270: +对/起 — src 对不起 duìbuqǐ -> duìbùqǐ; SUA 07/12 v286: +杀 — GIU 杀, duoc day (the rieng [373][0] + 病毒查杀/剧本杀/杀毒/自杀), doi duy nhat la sua S1 dung chā->chá trong src (read_B4b S1-1 + fix_ZHTP.md:24), QĐ-0612-23(5); SUA 07/12 v286 (4e): +姓 — v284 (QĐ-0612-25(5)) doi vi 'họ'->'họ; họ (tên họ)', st/src/note giong het; SUA 25/12 v318 GA-fix: 96->201 do +106 chu (10 chu zh-fix GF: 子/小/今/耳/竹/东/教/红/乡/哇 + 91 chu patch 撇折 151 net, 2 tu dien dong thuan + 5 chu src thanh nhe 里/剩/岸/悉/薪) -1 chu 对 (src 对不起 tro ve duìbuqǐ = gia tri pre-v232, khong con doi) — doi chieu field-level day du bang probe_f1.js (st 238 net, d 9 chu, py 教/哇, src 10 chu, vi/note 25 chu cu); SUA 26/12 v320 GA-fix: 201->207, +6: 5 muc net moi S2-1/S2-3 (亥/凳/姻/帖/瓦 — them 26/12, ZH_STROKES 2115->2120) + 互 (st#3 横折->横撇, doi them trong nhap moi 26/12, khong co trong PR #30); SUA 30/12 v328: 207->1188, +25 chu cu 钅/饣 doi ten net 竖折折钩->竖提 (针钓钥钦钻铃铅铜铭银铺销锁锅锦键锻镇镜/饥饮饰饼馈馒, d giu nguyen) +956 chu moi chang 7 (khong co trong pre-v232 nen tinh la doi); SUA 31/12 v331: 1188->1197, +9 chu diem 6 doi ten net (板/饭/饱/饺/饿/馆: 饣[2] 横折->横钩; 反/版/返: 横折->横撇 — chi lech truong st, d giu nguyen, da kiem field-level bang probe; 16 chu con lai cua diem 6 (贩/饥/饮/饰/饼/馈/馒/蚀/饪/饲/饵/饶/馁/馅/馋) da co trong EXPECTED tu truoc) */
const changed = ZS.filter(e => JSON.stringify(preMap[e.han]) !== JSON.stringify(e)).map(e => e.han);
const unexpected = changed.filter(h => !EXPECTED.has(h));
const missing = [...EXPECTED].filter(h => !changed.includes(h));
check("SUA 31/12 v331: 1188->1197 (+9 chu diem 6 doi ten net); F1 ZH_STROKES doi dung 1197 muc (khong thua/khong thieu) (SUA 30/12 v328: 207->1188, +25 chu cu doi ten net 竖折折钩->竖提 +956 chu moi chang 7 — xem ghi chu o EXPECTED) (SUA v268 V12: +般; SUA 01/12 v270: +对/起; SUA 06/12 v285: 89->90 do them 好; SUA 07/12 v286: 90->91 do GIU 杀; SUA 07/12 v286 (4e): 91->92 do +姓; SUA 20/12 v308 Dot B verifier: 92->96 do 4 chu ho 长 斜钩->竖提 theo GF 0023-2020; SUA 25/12 v318 GA-fix: 96->201, +106 -1 对 — xem ghi chu o EXPECTED; SUA 26/12 v320 GA-fix: 201->207, +6 — xem ghi chu o EXPECTED)", changed.length === 1197 && unexpected.length === 0 /* SUA 26/12 v320 GA-fix (bo sung): dieu kien dem 201->207, khop EXPECTED +6 (亥/凳/姻/帖/瓦/互); lan sua truoc chi doi EXPECTED + nhan ma sot so 201 */ && missing.length === 0,
  "doi " + changed.length + " | thua: " + unexpected.join(",") + " | thieu: " + missing.join(","));
/* SUA 23/11 v243: the v243 chen cuoi file lam the N append-luc-load dich vi tri — loai lat the
   v243 khoi mang runtime truoc khi so theo vi tri (lat the v243 = [fileCount, fileCount+v243n),
   fileCount = runtime - so the N - v243n; the trong file + the N giu nguyen 100%). */
/* SUA 05/12 v284 L14: gop vi the trung lap — 727 the chi doi vi do gop vi; chuan hoa vi hien tai ve vi cu (theo bang L14) truoc khi so, de check van bat duoc moi doi khac ngoai L14 (pin 37 the + danh sach giu nguyen). */
/* SUA 06/12 v285: chuan hoa dau cau toan giac -> nua giac + bo field note truoc khi so (v285-017 quet dau cau 137 the .exv/.ex/.use chi doi 。->.; v285-051 them note cho 3 the 婚姻/亲戚/婚礼) */
const PUNCT_MAP = { "，": ",", "。": ".", "、": ",", "？": "?", "！": "!", "；": ";", "：": ":", "“": '"', "”": '"', "‘": "'", "’": "'", "（": "(", "）": ")", "《": "<", "》": ">" };
function normPunctCard(c) { if (!c) return c; const o = {}; Object.keys(c).forEach(function (k) { if (k === "note") return; o[k] = (typeof c[k] === "string") ? c[k].replace(/[，。、？！；：""''（）《》]/g, function (m) { return PUNCT_MAP[m] || m; }) : c[k]; }); return o; }
const L14_VI = {};
JSON.parse(fs.readFileSync(path.join(DIR, "scratch-fix20261202", "v284", "l14_edits.json"), "utf8")).edits.forEach(function (e) { if (e.track === "ZH") L14_VI[e.word + "\0" + e.oldVi] = e.newVi; });
const V243N = {}; fs.readdirSync(path.join(DIR, "scratch-v243")).filter(f => /^cards243_.*\.json$/.test(f)).forEach(f => JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v243", f), "utf8")).forEach(c => { V243N[c.set] = (V243N[c.set] || 0) + 1; }));
const APPEND_N = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v243", "append_map.json"), "utf8"));
/* SUA 14/12 v301 WR-ZH: + V301_FIX_V232 (v301_fix_v232.json, 2.000 gia tri use/err cua 1.000 the WR-ZH, key set:card:field theo worklist_zh.json/wr_zh_all.json; toa do doi chieu cay live 1.000/1.000) — chi chap nhan lech use/err dung gia tri bang. */
/* SUA 24/12 v316: + V316_FIX_V232 (v316_fix_v232.json, 6.695 gia tri use/err cua 2.656 the WR-ZH dien moi — the dem F2 tang 1565->4221 (+2.656), tat ca chi lech use/err; doi chieu tung gia tri voi edits_wr_zh.jsonl qua wl_zh_full.json: 6.695/6.695 khop y het, 0 mo ho; 1.141 field khac khong khop deu la gia tri cu (ghi chu "Phân biệt:" L14 220 + "Ôn xoắn ốc" 365 + use/err cu khac), khong co edit writer — giu nguyen trong tap dem; mo phong ap fixture: 2.656 the roi khoi tap dem, con dung 1.565 the + danh sach cu; dump scratch-v316/gd3-fix/v232_f2_dump.json, verify scratch-v316/gd3-fix/probe_fixE_v232_verify.js) — chi chap nhan lech use/err dung gia tri bang. */
const V301_FIX_V232 = JSON.parse(fs.readFileSync(path.join(DIR, "v301_fix_v232.json"), "utf8"));
const V316_FIX_V232 = JSON.parse(fs.readFileSync(path.join(DIR, "v316_fix_v232.json"), "utf8"));
/* SUA 25/12 v317 GĐ2: + V317_FIX_V232 (v317_fix_v232.json, 391 gia tri use/err cua 391 the ZH — B-S2-01 263 use + B-S2-02 24 err + B-S3-05 104 use; sinh co hoc tu dump day du F2, scratch-v317/dodot2/GD2FIX/content/v232_f2_dump.json; doi chieu tung gia tri voi fixes_s201/s202/s305 + backup pre-GĐ2: 391/391 khop newUse/newErr va oldUse/oldErr, 0 lech truong khac; 42 fix con lai nam ngoai pham vi F2 (the v243 chen, pre-v232 khong co); 17 muc lech vi tri do dich 迟到 v280 / 表示 v286 da doi chieu rieng theo han — chi chap nhan lech use/err dung gia tri bang. */
const V317_FIX_V232 = JSON.parse(fs.readFileSync(path.join(DIR, "v317_fix_v232.json"), "utf8"));
function normPunctStr232(v) { return (typeof v === "string") ? v.replace(/[，。、？！；：""''（）《》]/g, function (m) { return PUNCT_MAP[m] || m; }) : v; }
let cardChanged = 0; const cardNames = [];
preZv.forEach((s, si) => s.cards.forEach((c, ci) => {
  const cur = zv[si].cards || [];
  const v243n = V243N[si] || 0;
  const nN = (APPEND_N[String(si)] || {}).n || 0;
  const fileCount = cur.length - nN - v243n;
  const stripped0 = cur.slice(0, fileCount).concat(cur.slice(fileCount + v243n));
  const curIdx = ci < fileCount ? ci : ci + v243n;
  let stripped = stripped0;
  if (si === 19 && stripped[13] && stripped[13].han === "一千") stripped = stripped.slice(0, 13).concat(stripped.slice(14)); /* SUA 14/12 v301 DU-C-13: loai the chen 一千 truoc khi so theo vi tri */
  if (si === 281 && stripped[1] && stripped[1].han === "一万") stripped = stripped.slice(0, 1).concat(stripped.slice(2)); /* SUA 14/12 v301 DU-C-13: loai the chen 一万 truoc khi so theo vi tri */
  if (si === 6 && stripped[4] && stripped[4].han === "暴发") stripped = stripped.slice(0, 4).concat(stripped.slice(5)); /* SUA 30/12 v328: loai the chen 暴发 (bo 6 Y tế 3, vi tri 4) truoc khi so theo vi tri — nhu 一千/一万 o tren; 13 the sau no dich vi tri +1, khong doi noi dung */
  const g0 = stripped[ci];
  const gNorm = (g0 && L14_VI[c.han + "\0" + c.vi] === g0.vi) ? Object.assign({}, g0, { vi: c.vi }) : g0; /* SUA 05/12 v284 L14 */
  const nc = normPunctCard(c), ng = normPunctCard(gNorm);
  if (JSON.stringify(nc) !== JSON.stringify(ng)) {
    const keys = new Set([...Object.keys(nc), ...Object.keys(ng || {})]);
    let onlyWR = true;
    keys.forEach(k => {
      if (JSON.stringify(nc[k]) !== JSON.stringify(ng ? ng[k] : undefined)) {
        if ((k === "use" || k === "err") && normPunctStr232(V301_FIX_V232[si + ":" + curIdx + ":" + k]) === (ng ? ng[k] : undefined)) return;
        if ((k === "use" || k === "err") && normPunctStr232(V316_FIX_V232[si + ":" + curIdx + ":" + k]) === (ng ? ng[k] : undefined)) return; /* SUA 24/12 v316 WR-ZH: chi chap nhan use/err dung gia tri writer jsonl (V316_FIX_V232, 6.695 gia tri) */
        if ((k === "use" || k === "err") && normPunctStr232(V317_FIX_V232[si + ":" + curIdx + ":" + k]) === (ng ? ng[k] : undefined)) return; /* SUA 25/12 v317 GĐ2: chi chap nhan use/err dung gia tri GĐ2 (V317_FIX_V232, 391 gia tri) */
        onlyWR = false;
      }
    });
    if (!onlyWR) { cardChanged++; cardNames.push(c.han); }
  }
}));
check("F2 the tu doi dung 1681 the (SUA 07/12 v286: 38 ky vong cu deu co du; 1.162 thua deu la sua buoc 3 co can cu — noi pinyin 415, ghi chu xoan oc use 582, err 166, exv 129, ex 119, vi 118, col 51; dich vi v280; 表示 da khoi phuc dung vao HSK2 [273][30]; 0 truong nao bi xoa trang — AGENT_4b_D_STATUS nhom 2(i)) (24 the cu + 13 the lech vi tri do 迟到 chuyen bo v280: 11 the sau 迟到 o bo 122 + 迟到/抄写 o bo 147 — cac the giong het, chi dich vi tri -1; SUA 04/12 v280) (4 the goc + 86 the V12 bien dieu + 9 the V12 §2/§3: 背水一战 use, 一会儿/一下儿/不一会儿 yīhuìr, 再三/没想到/无所谓/固定/一番 err) (SUA v268 V12; SUA 01/12 v270: +对不起 pinyin duìbuqǐ -> duìbùqǐ) (SUA 05/12 v284 L14: +727 the chi doi vi do gop vi — chuan hoa vi truoc khi so, pin 37 the giu nguyen); SUA 06/12 v285: 37->38: them 采访 do v285-045 gop vi “phỏng vấn; phỏng vấn (báo chí)” -> “phỏng vấn (báo chí)”; 137 the chi doi dau cau v285-017 + 3 the them note v285-051 da chuan hoa truoc khi so (SUA 09/12 v287 F-C L14: +365 the gan ghi chu \"Phân biệt: \" vao use — 201 note-only + 160 append + 4 artefact toa do/dau cau da xac minh la L14 (游@36[18], 泳@36[19], 辩@185[6], 比如@291[16]); pin 1200->1565, EXTRA 365 / GONE 0 — kiem chung bang probe jsdom tren cay nhap, doi chieu multiset theo gia tri) (SUA 14/12 v301: +strip 2 the chen DU-C-13 (一千 19:13, 一万 281:1) truoc khi so theo vi tri + chap nhan 920 the chi doi use/err dung gia tri writer jsonl (V301_FIX_V232, doi chieu toa do set:card 920 the)  — pin 1565 + danh sach giu nguyen, GONE 0 / NEW 0) (SUA 24/12 v316: + V316_FIX_V232, 6.695 gia tri use/err cua 2.656 the WR-ZH dien moi — F2 do duoc 4221 truoc khi ap fixture (+2.656 so voi pin 1565), ap xong tro ve dung 1565 the + danh sach cu; doi chieu 6.695/6.695 khop edits writer, khop GA run 51525169044 dem duoc 4221) (SUA 25/12 v317 GĐ2: + V317_FIX_V232, 391 gia tri use/err — pin 1565 -> 1518: +291 the moi do noi pinyin S2-03 (295 cho noi, 4 the da co trong pin), -338 the roi khoi tap do use/err viet lai S2-01/S2-02/S3-05 duoc chap nhan qua fixture; 0 the lech truong khac; 17 muc lech vi tri 迟到 v280 / 表示 v286 giu nguyen trong pin) (SUA 25/12 v318 GA-fix: pin 1518 -> 1595: +77 the moi do thanh nhe GF 0025-2021 + 教/量/谁/熟/势力; 0 the roi khoi tap; 8 tu trong pham vi da co trong pin cu (对不起/剩下/忍不住/想不到/心里/位置/用处/量) — doi chieu multiset day du, 77/77 nam trong pham vi zh-fix); SUA 26/12 v320 GA-fix: pin 1595->1597, +2 the moi do thanh nhe GF 0025-2021 — 熟练 err 熟悉 shúxī->shúxi (PY-029) + 大妈 err 大爷 dàyé->dàye (PY-025); doi chieu multiset day du, 2/2 nam trong pham vi 77 fix; 0 the roi khoi tap) (SUA 28/12 v322 S1-ZH2: pin 1597->1598, +1 the 背包 do sua pinyin bèibāo->bēibāo theo GF 0025-2021 + HSK大纲2025 + 汉典; the 背包 HSK1 + 量 da co trong tap tu truoc nen khong doi so dem) (SUA 29/12 v327: pin 1598->1606, +8 the gop vi tu vung HSK7 — 和, 粉丝, 转机, 自负, 调, 作为, 签, 命; 0 the roi khoi tap) (SUA 01/01 v336: pin 1606->1681, +75 the moi do fix-zh v2 — 224 the doi pinyin, 75 the chua co trong pin (149 the da co trong pin); 0 the roi khoi tap)", cardChanged === 1681 && cardNames.sort().join(",") === "一下儿,一下子,一举两得,一些,一代,一会儿,一共,一再,一切,一半,一口气,一句话,一同,一向,一块儿,一定,一带,一带一路,一律,一方面,一旦,一时,一样,一模一样,一次性,一流,一点儿,一点点,一生,一番,一百,一直,一致,一般,一般来说,一行,一贯,一起,一路,一路上,一路平安,一路顺风,一身,一辈子,一边,一道,一部分,一齐,七天无理由,丈夫,上下班高峰,上个月,上传照片,上午,上午,上台,上当,上来,上课,下个月,下来,下棋,下课,下载文件,下边,下雨,下雨,下雪,下雪,不一会儿,不一定,不仅,不仅仅,不但,不便,不光,不再,不利,不在乎,不够,不大,不太,不客气,不对,不幸,不必,不料,不断,不易,不用,不禁,不耐烦,不至于,不良反应,不要,不要紧,不见,不论,不过,不错,不顾,专注工作,专用,世界杯,业主委员会,丝绸之路,两边,严厉,严寒天气,严格,丧失,中华,中国,中外,中学生,中文,中期,中秋节,中等,临床试验,临时任务,为何,为自己辩护,主人公,主动打招呼,主持会议,主流,主编,主角,举报,举报不良,久别重逢,之类,乐曲,乐观面对,习俗,习惯,乡,书房,书架分类,买卖,争吵,争夺,争端,事后,事实上,亏损,互相信任,互相原谅,五,交朋友,交物业费,交货,交通事故,交通堵塞,交通拥堵,交通违章,产生误会,产量,亲子活动,亲戚,人口,人口密集,人工智能,人工智能,人行横道,从,付款,付钱,代,代替,以事实说话,以理服人,仪器,仲裁,价钱,任,仿冒产品,企业,休息,优先处理,优惠,优质,会员积分,会议,会议纪要,会议议程,会议记录,传统,伦理,似乎,位置,低,体力,体力,体能,作为,作废,作战,佩服对手,使馆,例如,供给关系,便,促销手段,保,保价服务,保持联系,信仰,信号不好,信用卡账单,修改密码,修理,修车,倒是,借书还书,借阅,债务危机,值得,值机柜台,假冒伪劣,假日,做作业,做出让步,做饭,停下,停火,停电停水,停车,停车位,健康,健康,健康,健身,偶像明星,储蓄,储蓄,储蓄习惯,儒家,儿子,允许,光合作用,免得,免赔额,全新,全职工作,八段锦,公众,公共卫生,公共汽车,公共汽车,公共汽车,公共汽车,公共设施,公园,公园,公斤,公证材料,公鸡,共享单车,共享单车,关上,关心,关爱,关系,关系,关联,兴奋,养成习惯,养老,兼职工作,内,内外,内容摘要,内衣,再三,再见,再说,写作,军队,农贸市场,冠军,冠军,冲动购物,冷静下来,凉鞋,减肥,凶手,出发,出发,出名,出差,出差,出来,分,分享玩具,分工,分期付款,切,刊物,刚刚,刚好,初,判断,利润,利率市场化,别人,刮风,刮风,到达,制定计划,制裁,刷牙,刷牙,刻板印象,前方,前来,前边,前面,剩,剩下,力,力量,办事流程,办公室,办公室,办理入职,办理证件,加以批评,加强,加班加点,加盟,助产士,劳逸结合,势力,包,化解矛盾,北,北京,区域一体化,医保,医疗体系,十字路口,十字路口,千克,升职,午睡,午餐,午饭,半决赛,半决赛,协商解决,单,博物馆,博物馆,博物馆,占据,卧铺,卫生间,却是,厂,压力,压力,压力大,厕所,厨房用具,去掉,参与,参加,参加,参加面试,参考书目,参观,及格,双打,双赢局面,反响,反驳对方,发射,发展,发现,发短信,发脾气,发表,发表意见,发货,取号办事,取款机,受灾群众,变为,变化,变化,变成,叙事,叙述,口袋,古,古迹,句,句子,另一方面,只不过,只得,只管,只顾,可持续,可持续,可能,可重复性,台灯,台风,台风,台风登陆,吃早饭,各执一词,合作,合作,合同,合同,合同,合同,合同,合理安排,合租室友,合约,吉利,吉祥,同一,同事,同事,同期,同样,同胞,同行,同行评审,同行评议,名义,名额,听到,听取,听见,听音乐,启蒙教育,吵架,员,员工,员工,周,味道,味道,命,和,和解,和谐,咖啡,品牌,品牌形象,哇,响声,哥,哥哥,哥哥,哪,哪儿,哪里,唱歌,商品,商城,商店,商店,商店,啊,善良热心,噪音扰民,四处,回复邮件,回应,回收,回收,回收,回来,团购优惠,园地,围,围绕,固定,国内生产总值,图,图书,图书目录,图书馆,在线课程,地,地上,地下通道,地段,地震,地震逃生,垃圾分类,垄断,城,城乡差距,城市化,城市化进程,城镇化,城镇化,基因,基因治疗,基本上,填写表格,壮观,处,处方,复印资料,复印身份证,夏天,外出,外头,外来,外来人口,外衣,外资,外边,外部,外面,多少钱,多数同意,多穿衣服,大使馆,大妈,大学生,大洋,大流行,大爷,大雨,天人合一,天气,天气预报,太阳,太阳,夫人,失业,失业率,失望,奔跑,奖学金,奖金收入,女子,女性,女生,奶,奶牛,奶粉,好似,好转,如一,如何,妇女,妈,妈妈,妈妈,妹,妹妹,妹妹,妻子,姐,姐姐,姐姐,姑姑,娃娃,娱乐,婚姻,字典,存在分歧,存钱买房,孝顺,孝顺父母,季节,孤独,学习榜样,学会,学术期刊,学生,学生,学生,学生社团,学生食堂,学问,宇航员,安全检查,安检,宏观经济,宗教,官,实习单位,实习报告,实际上,实验,审核通过,客户,宣传,室,宫,宫殿,害羞内向,宴会,家乡,家庭作业,家庭预算,家里,容易分心,宽,宽容大度,宾馆,寓教于乐,对不起,寻找,导游,封面设计,尊老爱幼,尊重长辈,小于,小区保安,小学生,小时,小朋友,少儿,少数反对,就算,展览,属,山坡,山峰,山谷,岁,岁数,岸上,工作效率,工作机会,工作表现,工作证明,工艺,工艺,工资,工资,工资到账,差一点儿,已,市场,市场,市民,带好雨具,带货,帮助,帮助,帮助,帮助,帮忙,干旱缺水,平天下,年,幸福,幸运,广,广告,广告代言,庆祝,库存,应,应对,应急,底下,店铺,延时退房,建议,开会,开关,开发票,开头,开设,开车,开通,异常,式样,引用名言,弟,弟弟,弟弟,弯曲,弹吉他,弹钢琴,强势,强化,强盗,录,形影不离,往后,往年,往来,待办事项,心中,心情不好,心理健康,心里,必,忍不住,志愿服务,忘,忘记,忠心,快递,怎样,思考,急救,急诊,急诊,急诊,性,总监,总结发言,总部,恶心,患者,悲观情绪,情形,情绪稳定,惊人,惊喜,惩罚,想不到,愉快,意想不到,意愿,意见不合,感人,感到孤独,感动,感谢,感谢,慢车,懒,懒惰,戏剧,戏剧,戏曲,成本,成本,成本,成本,成绩,战友,战场,战略,截止日期,截至,户外,房东房客,房价高涨,房租水电,房间,房间,所,所长,手术,手术,手术,手里,才,扎实,打乒乓球,打包行李,打印,打电话,打篮球,打羽毛球,托运行李,扫描文件,批准,找钱,找零,技术,抄写,抄写,抑郁,抑郁,抑郁症,投票表决,投稿,投诉渠道,投资,投递简历,折扣,护照,护照,护照,护理,护理,报,报纸,报纸,报销,报销车费,抱歉,拆迁安置,拍照,拒绝,拖延习惯,招牌菜,拿走,持续,持续高温,指头,指定,指导老师,指数,指纹解锁,捐助,换乘地铁,换门锁,据理力争,掌声,排放,排队等候,探测,探讨,控制情绪,控告,推出,推论,推论,推迟交稿,描写,描述,提交,提出建议,提出质疑,提出辞职,提前完成,提高效率,插图精美,搜索,搜索,搬家公司,摆动,支援,支撑,收入,收入,收入证明,收养,收割,收取,收成,收获,改装,攻击,放下,放松心情,故乡,效率,救援队伍,教,教授,教训,敢于,散,数字,数字货币,数据,数据,整顿,文化,文娱,文学,文明礼貌,文物,斑马线,新人,新兴,新同事,新鲜,新鲜,旁边,旅游,旅游,旅游,旅游,旅游,旅游,旅游团,旅行,旅行,旅行,旅行,旅行,旅行团,旅行社,旋转,无,无所谓,无效,无犯罪记录,无线网络,日夜,旧城改造,早上,早上,早晚,早晨,时时,时期,时而,时节,时间管理,明日,星期,星期,星期天,星期日,星球,春天,春节,是不是,显出,显然,晋升,晓得,晕车,景点,暖和,暴雨,暴雨预警,暴雪封路,更改,更是,替代,最佳,最后一公里,最终,月亮,月球,月饼,有一些,有一点儿,有关,有名,有时,有时候,有点儿,服饰,望见,期刊,未必,本地居民,机会,机会,机会,机器,机器学习,机场,机械,机票,机遇,杂志,杂志,村,村庄,条例草案,来往,杰出,板,极,极其,果酱,查询,查阅资料,柱子,校园,核磁共振,检查,检查,检查,检票进站,森林,楼上楼下,楼房,楼道,概念,款式,正常,正式录用,正当,正版保证,此,步行,死亡率,殖民,殖民地,段落大意,母,母鸡,每月开支,毒,比如,比赛,毕业论文,毛毛雨,民间,气氛,气温,气温,水泥,水管漏水,求同存异,汇报,汇款,汇率,汇率,汉语,污染,汽油,沙滩,沙漠化,沟通,沟通障碍,没关系,没想到,治理,治理,治理,治疗,治疗,治疗,治病,沿海,沿着,法,法律,注册商标,注意保暖,泳,洗手间,洗脸,洗脸,洗衣服,洪水泛滥,活泼,派出,流动人口,测验,海平面,海洋,海洋,海滩,消费,消费升级,消费者权益,深呼吸,深度学习,混乱,清楚,渐渐,渠道,温室效应,温度,温暖,游,游人,游客,游泳,游泳,游泳,游玩,满减活动,演唱会,灌溉,炸弹,炸药,点菜,烟花,热身,焦点,焦虑,煤,煤炭,照样,照相,照耀,照顾,熟,熟悉,熟练,爬山,父女,父子,爸,爸爸,爸爸,版面,牙,牙齿,物业管理,物价上涨,物品,特,特地,特大,特快,特意,牺牲,独家,独生子女,独立自主,玩手机,玩游戏,环境,环境绿化,现金,珠宝,球员,球拍,球星,理性消费,理财观念,瑜伽,生态系统,生活节奏,生活费用,用品,用处,用心,用法,田径,申请加薪,电子签名,电影,男子,男性,男生,画儿,留下,留守儿童,留言,番茄,疫苗,疾病,病人,病人,病毒查杀,症状,登山,登录账号,登机,百,皮,皮球,监控,监测,监督,监督,目标,盲人,直播带货,盼望,省钱,看上去,看书,看好,看来,看电视,看电视,看管,看起来,眼,眼看,眼里,睡前故事,睡觉,睡觉,知名,知情同意,知识,矮,砍价,砍价还价,研究,破纪录,破镜重圆,碳中和,碳排放,磋商,礼,礼仪,礼堂,礼貌待人,社会,社会主义,社区服务,祖国,祖母,祖父,祝愿,票价调整,福,福利,福利,离职,离职,秋天,种种,种草拔草,科学假说,租房市场,租房押金,积雪融化,程序,稍,税,税收,税收,稿子,空气潮湿,窗口服务,窗子,窗户,立,立即,站台,竞争,章节标题,端午节,笑声,笑容,笑脸,笑话儿,笔记,答,答辩,策划,策略,签,签名,签字,签收,签约,签署,签证,签证,签证,算是,管理,管道,篮球,米饭,米饭,米饭,粉丝,粉刷墙壁,精品,糖,糖,系好安全带,素质,紧张,紧急会议,纠纷,红灯停绿灯行,红绿灯,约定,纸箱,练,经济一体化,经理,绕行,绕路,绘画,给予,给手机充电,续借图书,续租合同,维修,绿色,绿色,绿色,缓解压力,缴费账单,缺少材料,缺陷,网上,网上朋友,网上预约,网友,网站,网红推荐,网络,网课,网页,罚款通知,罪恶,罪行,美容,羞愧,羞耻,羡慕别人,老婆,老是,老板,老板,老虎,老邻居,考勤记录,者,耐心等待,职业,职责,联手,聘请,聪明,肚子疼,肥,背包,背水一战,胖,能不能,能力,能否,能够,能源,自,自主学习,自习,自信满满,自在,自学,自我,自由职业,自负,至于,舌头,舞蹈,航天员,艺人,艺术,节奏,节日,节能,花费,英语,英雄,苹果,茶,茶,茶,荒漠化,药,药,药品,药物,药物,获得升职,著名,蓝,蓝色,蓝领,薪水,薯条,薯片,虎,融入,融合,血液,血管,行为艺术,行人,行人,行星,行李,行李,行李箱,行程,补交材料,补充说明,补考,表,表扬,表示,表示反对,表示赞同,表示赞成,袋子,袖珍,裁判,装修房子,装备,西红柿,要好,要素,观众,计划,订单,认真听取,讨价还价,讨论议题,让座,让步妥协,议价,议题,讲价,讲座,讲座,讲座,讲座,讲故事,论据充足,论文答辩,论点明确,论证过程,证,证明,评选,诉讼,词,词典,词典,词典编纂,译者序言,试卷,试卷,试用期,诗歌,诚信,语言障碍,说不定,说法,请电工,请病假,诸位,读书,课后作业,课堂,课堂,课堂,课外活动,课文,谁,调,调整心态,调解,谈判,谈判代表,谦虚好学,财产,责任,货比三家,货物,货真价实,贫困,贫富差距,贵,贷款,贸易,费用,资产,资本主义,资金,赚钱,赛场,赞扬,赤字,走,走路,走进,起来,起点,超,超出,足以,足球,跑,跑步,路,路,路过,路面结冰,跳舞,踢毽子,踢足球,身份证,身份证件,身心疲惫,车上,车位,车票,车站,车站,转动,转动,转发邮件,转机,转正,转账汇款,轮流发言,较,辅导功课,辞典,辩,辩论,达成一致,达成共识,过后,过时,过来,过马路,运动,运动,运动,运动,近日,近视,返乡创业,返现,还价,这儿,这边,这里,进一步,进入,进口,进攻,进来,远方,远离,远远,违法,违章,违章,迟到,迟到,迟到早退,退休,退换货,退款,退款,退票,退票,退票,送礼,送货,逆向物流,逐渐,途径,通,通报,通红,通行,通讯,通讯,通话,通货膨胀,通货膨胀,通道,逾期罚款,道,道家,道歉,道歉,遗憾,遭到,遭受,遭遇,遵守交规,遵守规则,避难场所,那儿,那边,那里,邮件主题,邻里,邻里关系,郊区发展,部长,配置,配送,配送,配送,酒店,采访,采访,里边,里面,重考,野生,量,量化宽松,针锋相对,钟头,银,销售,长久,长远,阅读,阅读,阅读,阔,防,防守,防御,防暑降温,防治,防范,阳台晾衣,阴影,阴谋,降雪,限速标志,院,陪同,陪孩子玩,陷入,随身物品,隐藏,隔代教育,隔壁邻居,障碍,雄伟,雨衣,零,零食,雾霾天气,需求,需求,面向,面条,面条,面条,面条儿,面试,鞋,鞋,鞋子,音乐,音乐会,音像,音量,韵律,页码标注,项目,顽强,顽皮,顾客,预约,预订,预防,预防,预防,领,领取,领导,风俗,风景,食欲,饮食,饱,首次,香蕉,马上,马车,驾驶,骄傲自满,骑自行车,骨头,骨骼,高层,高手,高档,高楼,高速,麻醉师,黄,黄色,黑", "doi " + cardChanged + ": " + cardNames.join(","));
check("F3 khong con chuoi xínglǐ trong content-new.js", (contentNewSrc.match(/xínglǐ/g) || []).length === 0);

console.log("TONG: " + total + " checks, " + fails + " FAIL");
process.exit(fails ? 1 : 0);