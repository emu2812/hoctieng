/* v254: SOI CHEO TINH NANG x TRACK + MAU THUAN NOI BO + CACH VIET (QT-23).
   CHI DO, KHONG SUA file web. Do lai ma tran v241 tren nhap hien tai (= live
   v253, commit c3a75fb) sau v242-v253 (14/14 viec v241 + vong pha ZH v253).
   Ket qua day du: scratch-v254/cross_track.json + cross_track.md.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v254_cross.js
   tai ~/workspace/ielts-rebuild/
   LUU Y: so "den han" tren trang chu phu thuoc gio (slot Tom tat cuoi ngay chi
   hien sau 18:00 va tu no chua them 0-2 lan "den han") nen probe chi pin
   khoang [co so buoi sang, co so + 2], khong pin so tuyet doi. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = []; const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort().map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : String(extra).slice(0, 300)); } else { console.log("PASS:", name); } }
const countOcc = (s, pat) => (s.match(pat) || []).length;
const stripBlockComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, " ");
const wordCount = (s) => String(s || "").trim().split(/\s+/).filter(Boolean).length;

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines.join("\n") + "\n" + g71Src + "\n;window.__C = CONTENT;");
const C = w.__C;
const ev = (s) => { try { return w.eval(s); } catch (e) { return "ERR:" + String(e.message).slice(0, 80); } };

/* ---------- A. HUB NGHE ---------- */
const hub = ev("LISTEN_HUB_ROWS");
check("A1 hub EN 9 hang (them voa v252)", hub.en.length === 9 && hub.en.map(r => r.k).join(",") === "compre,voa,dict,shadowView,shadowSteps,podcast,passive,video,link", JSON.stringify(hub.en.map(r => r.k)));
for (const t of ["zh", "tc", "tp"]) {
  check("A2 hub " + t + " 8 hang, cung thu tu key", hub[t].length === 8 && hub[t].map(r => r.k).join(",") === "compre,dict,shadowView,shadowSteps,podcast,passive,video,link", JSON.stringify(hub[t].map(r => r.k)));
  check("A3 " + t + " co shadowSteps + passive", hub[t].some(r => r.k === "shadowSteps") && hub[t].some(r => r.k === "passive"));
}
check("A4 LISTEN_HUB_NOTE rong ca 4 track (khong con ghi chu thieu)", ["en", "zh", "tc", "tp"].every(t => ev("LISTEN_HUB_NOTE")[t] === ""));
check("A5 VIDEO_LINES 12 key + so cau voa 11 / zh-e10 24 / tc-e5 5 / tp-e10 11 / en-e2 12 / en-e3 11 / en-e4 5 / tc-e1 12 / tc-e3 5 / tc-e4 8 / tp-e6 5 / tp-e8 4 (SUA 05/12 v284 v284-02: +8 key phu de video giai tri; SUA 29/11 v266 W4 TC#13: tc-e5 30 cau BBC -> 5 cum Friends da kiem chung; SUA 07/12 v286: voa 12->11 theo transcript VOA moi, QD-0612-23)", (() => { const vl = ev("VIDEO_LINES"); return Object.keys(vl).length === 12 && vl["voa-break-the-news"].length === 11 && vl["zh-e10"].length === 24 && vl["tc-e5"].length === 5 && vl["tp-e10"].length === 11 && vl["en-e2"].length === 12 && vl["en-e3"].length === 11 && vl["en-e4"].length === 5 && vl["tc-e1"].length === 12 && vl["tc-e3"].length === 5 && vl["tc-e4"].length === 8 && vl["tp-e6"].length === 5 && vl["tp-e8"].length === 4; })());

/* ---------- B. VIDEO RIENG TUNG AM (v247) ---------- */
{
  const z = ev("zhPronSounds()"), t = ev("tpPronSounds()");
  check("B1 ZH 62/62 am co vid", z.length === 62 && z.filter(x => x.vid).length === 62);
  check("B2 TP 49/49 am co vid (SUA 09/12 v287 D-tp-49sounds: ban do 49 am)", t.length === 49 && t.filter(x => x.vid).length === 49);
  check("B3 ZH 13 video rieng biet, 62/62 co seg (SUA 28/11 v266 W2: 4 video nhom -> 13 video Weiwei, moi am co doan rieng chapters da kiem)", new Set(z.map(x => x.vid)).size === 13 && z.filter(x => x.seg && x.seg.length === 2).length === 62, "distinct=" + new Set(z.map(x => x.vid)).size + " seg=" + z.filter(x => x.seg && x.seg.length === 2).length);
  check("B4 TP 18 video rieng biet, 8 am co video rieng that (SUA 09/12 v287 D-tp-49sounds: 2 bai ghep chung vid l9jaOUFOOpE, khong tinh vao 49 am)", new Set(t.map(x => x.vid)).size === 18 && [...new Set(t.map(x => x.vid))].filter(v => t.filter(x => x.vid === v).length === 1).length === 8);
  check("B5 EN 44/44 am co vid (RB_PH1+RB_PH2)", ev("RB_PH1").filter(x => x.vid).length + ev("RB_PH2").filter(x => x.vid).length === 44);
}

/* ---------- C. VIDEO NET CHU (v248) ---------- */
{
  const zv = ev("ZH_WRITE_VIDEOS"), zs = ev("ZH_STROKES");
  check("SUA 30/12 v328: 2120->3076 (+956 so do net); C1 ZH_WRITE_VIDEOS 2119/3076 chu (SUA 26/12: 2109->2119, 2115->2120; SUA 30/12 v328: 2120->3076)", Object.keys(zv).length === 2119 && zs.length === 3076);
  const missing = zs.filter(x => !zv[x.han]).map(x => x.han);
  check("C2 ZH thieu dung 957 chu video (之 + 956 chu moi chang 7) (SUA 26/12: +5 video 俚素忐忑霾; SUA 30/12 v328: 1->957, danh sach day du 957 chu theo thu tu ZH_STROKES)", missing.join("") === "之丐丘丙丛丫丸丹乃乖乞亦亩亭仆仇仙伐伺佑佣侃侈侍侣侥侨侮俊俏俘俭俯倔倘倚倦催僧僵僻兀兆兜兢兹兽冗冤冶凄凋凌凑凝凤凯凰凸凹函凿刁刨刹剃削剔剥劈劫勉勋勒勘募勾勿匪卉卓卜卤卦卵厄叛叨叭叮叼吏君吝吟吩吭吻吼呈呐呕呛呜呵呻咐咕咙咧咽哀哄哆哑哗哨哺哼哽唆唐唠唬唾啃啬啰啸喇喉喘喧嗅嗓嗜嗦嘀嘈嘱嘲噩嚏嚣嚷囊囚囱坊坎坑坟坠坪坷垂垦垫垮堕堡堪塌塘墅墟壳夯夷奚奠奢奥奴奸妄妆妒妖妨姆姜姿娇婉婪婿媚媲嫁嫂嫉嫩嬉孔孕孪宰寐寝寡寥寨尸屁屈屉屎屑屠屡屹屿岂岔岖岩岭岳峙峡峭峻崎崖崛崩嵌巡巷帆帐帕帚帜帷幄幢庇庙廓廷弈弛弥弦彬彰徊徐徘徙徽怂怖怠怡怯恍恕恤恭恳恼恿悦悴悼惋惕惬惭惮惹愣慎慑慷憋憔憧憨憬懈戈戳扒扛扯扳抉抖抛抠抡抨抹拄拇拌拎拓拙拢拦拧拯拱拳拴拽挎挚挟挠挪挽捂捅捆捍捎捏捞捣捧捶捷掀掐掠掰掷掺揉揍揠揣揪揽搀搁搂搅搏搓携摧撇撒撕撬撰撵撼擅擎攀攒攘敛敞敦敷斟斥斧斩旬旭旷昂昔昧昼晃晶暄暧暨暮曙曝曰朦朱朴朽杖杜杨枉枕枚枢枣枯柄柏柬柳栋栖栽桂框桑桨桩桶梢梭梳棍棘棱棺椭椰楷榨槐槛橱檐歪歹歼殃殷毅毙毯氏氓汪汹沏沐沛沧沸沼沾泌泞泣泰泽洲洽浊浑浩浴浸涂涌涕涛涡涤涩涮涯涵淀淆淌淤淳渊渗渣渺湃湛溃溅溜溢溪溯溶溺滔滤滨漆漾潇潦潭澄澈澎澜瀑瀚灶灼灿炊炖炫炬烁烘烛烹焕焙焚焰煌煎煲煽熄熏熙熨燕爪爹牡犀犬狈狡狭狸狼猎猖猩猾玄琐瑕瑞瑰璀璨瓣甘甩甸畏畔畜畴畸疆疙疤疵痕痪痰痹瘟瘤瘩瘫瘸癌皱盏盯盹眉眨眯眶眺睐睦睬睹瞄瞎瞒瞩瞪瞻矗矢矣矫砌砸碟碧磅磊磕礁祀祈祭祷祸禽禾秃秤秧秽稀稚稠稻稽窃窄窍窑窒窘窜窝窟窥窿竖竣竭竿笛笼筐筒篷簇簸籽粒粕粪粹糙紊絮纤纬纱纺纽绅绊绑绞绯绰绳绵绷绽缀缅缆缉缕缚缝缠缤缸罕罗翁翔翘翠翼耍耘耸耽耿聆聋肆肇肖肢肴肾胎胚胧脊腊腔腕腥腹腾膛臀臣舔舵舶艇芒芝芬芭芳芽苍苛苟茁茂茉茎茫荆荡荤荧荫荷莅莉莲莹莽菇菩萌萍萎萝萧萨董葱蒂蒜蒸蔑蔓蔚蔼蔽蕴蕾藐藤藻蘑蘸虏虐虔虾蚀蚊蛀蛮蜡蝇螃螺蟹衅衍衔衷袍袱裔裳裸褒覆觅誓譬讥讳讹诀诠诡诧诫诬诱诽谍谎谜谤谴豚豹贞贤贩贪贬贮贱贼贾贿赁赂赃赋赎赐赘赫赴趁趴跤跷踊踹蹊蹋蹦蹬蹭躁躯轰轴轿辕辖辗辙辜辨辫辰辱辽迄迈迪迭迸逊逗逝逞逮遏遛遣遥遮邃邪鄙酌酗酝酣酥酪酬酵酿钉钙钝钞钧钮铲铸锄锈锐锡锤锲镶闺阀阁阎阱陈陋陡陨陵隘隙隶雀雁雅雌霉霍霸靴靶鞭顷颂颇颊颓颖颠颤飘飙饪饲饵饶馁馅馋馨驭驮驯驰骇骏骚骤髓髦魁魄魔鲤鲸鳄鸦鸽鹅鹏鹤鹰鹿麟黎黏鼎龟", JSON.stringify(missing));
  check("C3 TP_WRITE_VIDEOS 49/65 chu cai/am tiet (SUA 29/11 v268 V21: +15 video ca bai; SUA 26/12 v320 GĐ4-C: +2 국/잎; SUA 01/01 v334 audit de-thi-that: +2 — 밖/읊)", Object.keys(ev("TP_WRITE_VIDEOS")).length === 49 && ev("TP_STROKES").length === 65);
}

/* ---------- D. SO CAU THI THU vs NHAN ---------- */
for (const ms of ["4.5", "5.5", "6.5", "7.5"]) {
  const r = ev("buildMockRun('" + ms + "')");
  check("D1 EN thi thu " + ms + ": Nghe 40 + Doc 40", r.listen.n === 40 && r.read.n === 40, JSON.stringify({ l: r.listen && r.listen.n, r: r.read && r.read.n }));
}
{
  const exp = { 1: [40, 20, 20, 0], 2: [60, 35, 25, 0], 3: [80, 40, 30, 10], 4: [100, 45, 40, 15], 5: [100, 45, 45, 10], 6: [101, 50, 50, 1] };
  for (let h = 1; h <= 6; h++) {
    const m = ev("zhMockBuild(" + h + ")");
    check("D2 ZH thi thu HSK" + h + " dung so cau " + exp[h][0], m.total === exp[h][0] && m.listen.qs.length === exp[h][1] && m.read.qs.length === exp[h][2] && m.write.qs.length === exp[h][3], JSON.stringify({ t: m.total, l: m.listen.qs.length, r: m.read.qs.length, w: m.write.qs.length }));
  }
}
check("D3 TC thi thu 200 cau (L/R 100/100) (SUA 23/12 v315 W3-B: R 103->100, bot 3 cau P7; SUA 23/12 v315 F1: R 100->103, +1 nhom don P7)", ev("TC_MOCK_L").length === 100 && ev("TC_MOCK_R").length === 100);
for (const s of ["450", "600", "750"]) check("D4 TC thi thu chang " + s + " 120 cau (60/60)", ev("TC_MOCK" + s + "_L").length === 60 && ev("TC_MOCK" + s + "_R").length === 60);
check("D5 TP TOPIK I 70 cau (30/40)", ev("TP_MOCK_L").length === 30 && ev("TP_MOCK_R").length === 40); /* SUA 28/11 v265: TOPIK I 35/35 -> 30/40 theo de that */
check("D6 TP TOPIK II 104 nhiem vu (50+50+4 viet) (SUA 02/12 v272 R: Doc 52->50)", ev("TP_MOCK2_L").length === 50 && ev("TP_MOCK2_R").length === 50 && ev("TP_MOCK2_W").length === 4);

/* ---------- E. THI NOI MOCK ---------- */
{
  const tc = ev("TC_SPEAK_MOCK"), tp = ev("TP_SPEAK_MOCK");
  check("E1 TC_SPEAK_MOCK 11 nhiem vu, dung dang ETS v264 (describe x2, khong propose)", tc.length === 11 && !tc.some(x => x.kind === "propose") && JSON.stringify(tc.map(x => x.kind)) === JSON.stringify(["readaloud", "readaloud", "describe", "describe", "answer", "answer", "answer", "info", "info", "info", "question"]) && tc.map(x => x.no).join(",") === "1,2,3,4,5,6,7,8,9,10,11", JSON.stringify(tc.map(x => x.kind)));
  check("E2 TP_SPEAK_MOCK 6 nhiem vu", tp.length === 6 && tp.map(x => x.no).join(",") === "1,2,3,4,5,6");
  check("E3 tcSpeakHTML ghi dung 11 nhiem vu v264 (mo ta 2, khong de xuat)", htmlSrc.includes("gồm 11 nhiệm vụ: đọc to 2, mô tả tranh 2, trả lời câu hỏi 3, trả lời theo thông tin cho sẵn 3, nêu ý kiến 1"));
  check("E4 tpSpeakHTML ghi dung 6 nhiem vu", htmlSrc.includes("gồm 6 nhiệm vụ: trả lời câu hỏi"));
{
  const tot = (n) => { const v = ev(n); return Array.isArray(v) ? v.length : 0; };
  // So: SENTENCES 10 + REPEAT18 5 + ANSWER18 10 + Q18 2 = 27
  // Trung: INTER 10 + DESCRIBE18 2 + Q18 2 = 14
  // Cao: ADV 10 + PASSAGE18 3 + READ18 1 + Q18 2 = 16 (6 chinh thuc + 10 luyen them theo v241)
  const soN = tot("ZH_HSKK_SENTENCES") + tot("ZH_HSKK_ELEM_REPEAT18") + tot("ZH_HSKK_ELEM_ANSWER18") + tot("ZH_HSKK_ELEM_Q18");
  const trungN = tot("ZH_HSKK_INTER") + tot("ZH_HSKK_INTER_DESCRIBE18") + tot("ZH_HSKK_INTER_Q18");
  const caoN = tot("ZH_HSKK_ADV") + tot("ZH_HSKK_ADV_PASSAGE18") + tot("ZH_HSKK_ADV_READ18") + tot("ZH_HSKK_ADV_Q18");
  check("E5 HSKK So 27 / Trung 14 / Cao 16", soN === 27 && trungN === 14 && caoN === 16, JSON.stringify({ so: soN, trung: trungN, cao: caoN }));
}
}

/* ---------- F. VIP GATE AI CHAM SAU (chi kiem code) ---------- */
{
  const i = htmlSrc.indexOf("function speakExamAiHTML");
  const s = htmlSrc.slice(i, i + 2500);
  check("F1 speakExamAiHTML (TC/TP thi noi): khong VIP -> aiVipNoticeHTML", s.includes("if (!msIsVip())") && s.includes('aiVipNoticeHTML("speaking")'));
  check("F2 speakExamAiHTML: VIP moi co nut AI cham", s.includes('AI chấm Nói 4 tiêu chí (VIP)'));
  const j = htmlSrc.indexOf("function hskkAiHTML");
  const s2 = htmlSrc.slice(j, j + 2500);
  check("F3 hskkAiHTML: khong VIP -> aiVipNoticeHTML, khong nut AI", s2.includes("if (!msIsVip())") && s2.includes('aiVipNoticeHTML("speaking")'));
  const k = htmlSrc.indexOf("function callAiTutorSpeaking");
  const s3 = htmlSrc.slice(k, k + 3000);
  check("F4 callAiTutorSpeaking doi JWT (khong session -> reject)", s3.includes("access_token") && s3.includes("authLoginMsg"));
  check("F5 403 vip_required duoc bat (aiReject + roleplay)", htmlSrc.includes("function aiReject") && htmlSrc.includes('d.error === "vip_required"'));
  check("F6 callAiTutorHskkSpeak + Tc/TpSpeakExam ton tai (v251)", typeof w.callAiTutorHskkSpeak === "function" && typeof w.callAiTutorTcSpeakExam === "function" && typeof w.callAiTutorTpSpeakExam === "function");
}

/* ---------- G. 2 QUYET DINH CHO BUI (chi ghi hien trang) ---------- */
{
  const i = htmlSrc.indexOf("function renderChat");
  const s = htmlSrc.slice(i, i + 9000);
  check("G-a1 renderChat KHONG co kiem tra dang nhap (cho Bui)", !/authState|isLoggedIn|requireLogin|__supabaseReady/.test(s) && !/Vui lòng đăng nhập|đăng nhập để dùng/.test(s));
  check("G-a2 viewNative CO cua phan biet khach/thuong/VIP (2 nut + 2 chip Chi VIP o nhanh VIP; cua khach ghi 'cần đăng nhập', cua thuong ghi 'chỉ mở cho VIP') (SUA v304 S3: dem chip that span-chip-Chi-VIP thay vi chuoi tran — cua so 4200 ky tu gio chom ca doan code go chip cho VIP nen dem tran = 3; hanh vi khong doi: 2 nut + 2 chip. SUA 13/12 v300 C N8: them cua phan biet ngay tren tab, truoc khi bam; SUA 05/12 v284 DG-16: chip 'Dang mo' -> 'Chi VIP' theo quyet dinh Bui 01/12 chat AI khach chan, chi VIP/dang nhap)", (() => { const j = htmlSrc.indexOf("function viewNative"); const v = htmlSrc.slice(j, j + 4200); return (v.match(/<span class="chip">Chỉ VIP<\/span>/g) || []).length === 2 && v.indexOf("cần đăng nhập") >= 0 && v.indexOf("chỉ mở cho VIP") >= 0 && v.indexOf('id="nativeQuick"') >= 0; })());
  check("G-a3 chatSendUser: khach bam Gui -> toast login (khong chan truoc)", (() => { const j = htmlSrc.indexOf("function chatSendUser"); const v = htmlSrc.slice(j, j + 2200); return v.includes("callAiTutorChat") && v.includes("toast(err)"); })());
  const lines = cnSrc.split("\n");
  const find = (w_) => { const ln = lines.find(l => l.includes('"' + w_ + '"') || l.includes("w: \"" + w_ + "\"")); return ln ? ln.trim().slice(0, 160) : null; };
  const normQ = (s) => (s || "").replace(/"/g, "");
  check("G-b1 다운로드 van ghi daunnodeu (cho Bui)", normQ(find("다운로드")).includes('r: daunnodeu'), find("다운로드"));
  check("G-b2 다운로드하다 van ghi daunnodeuhada", normQ(find("다운로드하다")).includes('r: daunnodeuhada'), find("다운로드하다"));
  check("G-b3 다운로드속도 van ghi daunnodeusokdo (SUA 07/12 v286: 'daunnodeu sokdo' -> 'daunnodeusokdo' — RR dung, khong tach khoang)", normQ(find("다운로드속도")).includes('r: daunnodeusokdo'), find("다운로드속도"));
}

/* ---------- H. G6/G7/G8/G4/G5 ---------- */
check("H1 G6 van mo: nut guong theo luot thoai bai noi ZH (zhspeakmirror x4: render+wire+dataset+reset)", countOcc(htmlSrc, /zhspeakmirror/g) === 4);
check("H2 G7 van mo: TC chang 1 mo dau p13,p14 phat am A1 truoc tu vung cong so (SUA 19/12 v308: Đợt A them chang 200 moi (145 buoc) mo dau bang 2 buoc phat am A1 p13/p14 — 'Phát âm A1: 11 âm đầu' + '12 âm tiếp theo'; p0,p4,p5 chuyen ve dau chang 450; SUA 29/11 v266 W4 TC#10: p4,p5 chen ngay sau p0)", ev("TC_STAGES[0]").steps[0] === "p13" && ev("TC_STAGES[0]").steps[1] === "p14" && ev("tcStepMeta(TC_STAGES[0].steps[2]).kind") === "vocab");
check("H3 G8 van mo: EN/TC dung chung state.phDone", /en: \{ speak: "phSpeak", diff: "phDiff", done: "phDone" \}, tc: \{ speak: "phSpeak"/.test(htmlSrc) && typeof w.phDone === "function");
{
  const i = htmlSrc.indexOf("function U12_errorsFixed");
  const s = htmlSrc.slice(i, i + 700);
  check("H4 G4 van mo: U12_errorsFixed chi biet EN/ZH, TC/TP unknown", s.includes('t === "en"') && s.includes('t === "zh"') && !/tcHard|tpHard/.test(s));
}
/* SUA 29/11 v267 D-12: section clCanDo (Trang cap do, chi EN) da bo khoi Tro giup;
   noi dung can-do theo cap van con trong cefrGuideHTML (id=cefrGuide), hien o
   Ho so -> Nguon noi dung (sourcesHTML). CO: WD tung du kien doi sang The gioi
   cap do nhung thuc te doi ve Nguon noi dung — ghi ro de parent quyet. */
check("H5 (SUA 29/11 v267 D-12) can-do theo cap CEFR con du trong cefrGuideHTML (id=cefrGuide, du 6 cap A1-C2, o Ho so -> Nguon noi dung); clCanDo cu da bo", w.eval("cefrGuideHTML()").includes('id="cefrGuide"') && ["A1", "A2", "B1", "B2", "C1", "C2"].every(function (l) { return w.eval("cefrGuideHTML()").includes(l + " —"); }) && w.eval("sourcesHTML()").includes('id="cefrGuide"') && !htmlSrc.includes('id="clCanDo"'));
check("H6 CEFR: TP_STAGES CO truong cefr (Dưới A1..C2) + tpStageCefr 0..7 theo bang NIIED 12/2023 + 'can doi chieu giao trinh' con dung 19 (SUA 19/12 v308: 18 -> 19, +1 lan xuat hien trong index.html do Đợt A; SUA 07/12 v286: GIU truong cefr theo QD-0612-24; SUA 26/11 v258: truoc 20, bo 4 cho CEFR TP); SUA 06/12 v285: 16->15 do v285 doi cau ket HSKK (bo cum 'can doi chieu giao trinh', ghi thi tuong lai HSK 3.0)", ev("TP_STAGES").map(s => s.cefr).join(",") === "Dưới A1,A1,A2,B1,B1,B2,C1,C2" /* SUA 08/12 v287 F-D B14: truong cefr luu doi theo tpStageCefr (Pre-A1->Dưới A1, A2–B1->B1); lech S3 theo QD-0612-24(5) da dong */ && ev("[0,1,2,3,4,5,6,7].map(function(s){return tpStageCefr(s).label}).join(',')") === "Dưới A1,A1,A2,B1,B1,B2,C1,C2" && countOcc(htmlSrc, /cần đối chiếu giáo trình/g) === 19 /* SUA 12/12 v295: +1 trong comment nguon bang meo sua am; SUA 11/12 v294: +2 nhan can doi chieu (perception/supra) */);

/* ---------- I. EXPLAIN NGU PHAP >180 TU ---------- */
{
  const over = C.grammar.map((x, i) => ({ i, t: x.title, w: wordCount(x.explain) })).filter(x => x.w > 180);
  check("I1 EN explain >180 tu: 0 muc (SUA 18/12 v306: 3 muc (idx 44,48,49) -> 0 — v300 vong 2 viet lai explain kieu QT-23 rut ngan; do bang probe_v254.js: dai nhat 180 tu, idx 44/48/49 con 101/85/81 tu)", over.length === 0 && over.map(x => x.i).join(",") === "", JSON.stringify(over.map(x => x.i + ":" + x.w))); /* SUA 28/11 v266 E13: 12 muc C2 #149-160 rut <=180 tu (341 -> <=180); chi con 44,48,49 */
  check("I2 EN explain dai nhat 180 tu (SUA 18/12 v306: 224->180 — explain idx44 viet lai ngan gon 'Nhớ lại chuyện hôm qua nhé...'; do bang probe_v254.js)", Math.max(...C.grammar.map(x => wordCount(x.explain))) === 180); /* SUA 28/11 v266 E13: dai nhat cu 341 (#149) -> 224 (#44) */
  for (const [g, field, max] of [["TC_GRAMMAR", "rule", 115]]) { /* SUA 26/11 v257: TC rule dai nhat 93 -> 115 tu (idx 33 lam day + sua SAI; probe v257 25/0) */
    const arr = ev(g);
    check("I3 " + g + " khong muc nao >180 tu (max " + max + ")", arr.filter(x => wordCount(x[field]) > 180).length === 0 && Math.max(...arr.map(x => wordCount(x[field]))) === max);
  }
  { /* SUA 29/12 v327: ZH tach rieng khoi loop (tien le TP I3) — dung 13 muc rule >180 tu, deu co y: 9 muc cu do partial them ruleAdd (HSK 3.0), 4 muc moi hsk25- la muc liet ke dai (474: 35 pho tu cach thuc). Ghi dung tap + so tu tung muc; muc moi vuot 180 se FAIL. Max 589 (hsk25-474). */
    const arr = ev("ZH_GRAMMAR");
    const over = arr.map((x, i) => ({ i, id: x.id, w: wordCount(x.rule) })).filter((x) => x.w > 180);
    const want = [["zh17g-fangwei", 216], ["zh19g-lianci-wen", 193], ["zh19g-zhuci-wen", 303], ["v218-l3-01", 214], ["v218-l3-02", 191], ["v218-l5-05", 511], ["v218-l6-04", 271], ["v218-l6-05", 218], ["v244-l3-47", 224], ["hsk25-467", 186], ["hsk25-470", 273], ["hsk25-472", 206], ["hsk25-474", 589]];
    check("I3 ZH_GRAMMAR dung 13 muc rule >180 tu (SUA 29/12 v327: 9 muc cu +ruleAdd partial, 4 muc hsk25- liet ke; max 589)", JSON.stringify(over.map((x) => [x.id, x.w])) === JSON.stringify(want) && Math.max(...arr.map((x) => wordCount(x.rule))) === 589, "over=" + JSON.stringify(over));
  }
  { /* SUA 05/12 v284: TP tach rieng khoi loop — dung 2 muc >180 tu do lam day CO Y (v284-26: idx 216 vi tri tu hoi in-situ 187 tu; idx 228 dinh ngu 3 thi + -던 240 tu, DOI_CHIEU_TP pos100/206 xac nhan du sau dung chuan); cac muc con lai van <=180 tu, dai nhat trong so do la idx 218 (162 tu). */
    const arr = ev("TP_GRAMMAR");
    const over = arr.map((x, i) => ({ i, w: wordCount(x.rule) })).filter(x => x.w > 180);
    check("I3 TP_GRAMMAR dung 4 muc >180 tu (idx 216: 187 tu, idx 228: 240 tu — lam day co y v284-26; idx 259: 181 tu — lam day co y v284-27 worker 4; idx 261: 415 tu — mau email hoan chinh TOPIK II 51번, SUA 26/12 fix-mismatch) + dai nhat 415 tu, cac muc khac <=180 (max 171 o idx 277)", over.length === 4 && over[0].i === 216 && over[0].w === 187 && over[1].i === 228 && over[1].w === 240 && over[2].i === 259 && over[2].w === 181 && over[3].i === 261 && over[3].w === 415 && Math.max(...arr.map(x => wordCount(x.rule))) === 415, JSON.stringify(over));
  }
}

/* ---------- J. CACH VIET (QT-23) ---------- */
check("SUA 31/12 v332: cn 502->506 do +4 muc ngu phap moi A13 (g58/g59/g325/g326, moi explain 1 lan 'Vi du truoc'), tong 564->568; J1 'Vi du truoc' tong 568 lan (cn 506 + content.js 45 + index 17) (SUA 23/12 v315 F5b: 560->564 do +4 dong speak chang moi (Band 1,0/1,5/8,0/9,0, moi dong chua 1 lan 'Ví dụ trước'); SUA 23/12 W1-INT (W1-A): 540->560 do +20 muc TP L6 g305..g324, moi explain chua 1 lan 'Ví dụ trước'; (SUA 21/12 v310 GĐ3: 534->540 do F3 +6 tram TC, moi explain chua 1 lan 'Ví dụ trước'; SUA 20/12 v308 Dot B (integrator): 521->534 do G4 VIDEO_GUIDE them 11 lan + G2 fix_08 them 2 milestone co cum nay; SUA 19/12 v308: 488 -> 521 do Đợt A: cn 427 -> 459 (+32 explain ngu phap moi), index 16 -> 17; SUA 18/12 v306: 485->488 do content.js 42->45 (+3 explain ngu phap that: reported speech, menh de quan he, hien tai don); SUA 27/11 v263: cn 326 -> 428 do +102 muc TP moi; SUA v259: cn 253 -> 326 do +73 muc TP moi, moi muc explain bat dau 'Ví dụ trước:'; SUA 10/12 v289: index 14 -> 16 (+2 chuoi 'Ví dụ trước:' o t5 tutor guideW/guideS, index.html:23458-23459, theo mau QT-23 vi du truoc — quy tac sau); SUA 14/12 v300 vong 2: cn 428 -> 427 do v300 D viet lai explain muc 148 'Ke chuyen bang thi qua khu' ('Ví dụ trước:' -> 'Nghe lại 3 câu trên, rồi đọc quy tắc: ...'); 30 explain khac viet lai tu 'Nhìn ví dụ trước nhé'/'Nghe hai câu này trước'... khong chua chuoi 'Ví dụ trước' nen khong doi dem nay)", countOcc(cnSrc, /Ví dụ trước/g) === 506 && countOcc(contentSrc, /Ví dụ trước/g) === 45 && countOcc(htmlSrc, /Ví dụ trước/g) === 17);
{
  const nc = stripBlockComments(htmlSrc);
  check("J2 index.html (da boc comment): 0 'tầng 1/2/3'", !/tầng 1|tầng 2|tầng 3/.test(nc));
  check("J3 index.html (da boc comment): 0 'quỹ đạo', 0 'YIN'", !/quỹ đạo/.test(nc) && !/YIN/.test(nc));
  const srsHits = (nc.match(/SRS/g) || []).length;
  const srsLines = nc.split("\n").filter(l => l.includes("SRS"));
  check("J4 'SRS' trong index.html chi la ten ham saveWordToSRS (4 cho, khong text hoc)", srsHits === 4 && srsLines.every(l => l.includes("saveWordToSRS")));
}
{
  const nc = stripBlockComments(cnSrc);
  const tang = (nc.match(/tầng 1/g) || []).length;
  check("SUA 01/01 v335: 19->18 do F3 dich muc pilot 'Thông báo: chuyển văn phòng' sang tieng Anh (mat phuong an 'Xuống tầng 1.'); J5 content-new 'tầng 1' (18) deu la noi dung bai hoc (SUA 29/12 v327: 17->19 do +2 cho: phuong an phong tang 1 (partial) + tang 1 bao tang (mock HSK7), deu la noi dung bai hoc (tang nha), khong phai thuat ngu cham (SUA 23/12 v315 F3: 19 -> 17 do dich 2 phuong an luyen P7 sang tieng Anh ('Ở tầng 1.' -> 'On the first floor.'): cau Buu tiec + cau Phong hop van phong moi; SUA 23/12 v315 F1: 21 -> 19 do dich 2 phuong an P2 mock sang tieng Anh ('Ở tầng 1.' -> 'On the first floor.'): cau May in m0 + cau Phong trong m600; SUA 19/12 v308: 17 -> 21 do Đợt A them 4 cho trong bai Nghe/Doc TC-TP moi (van phong/thu vien), da kiem tay tung cho — deu la noi dung bai hoc; SUA 04/12 v278: 16 -> 17, +1 la phuong an IBT1_L (phong hop tang 1, nhieu cho cau hoi tang 3); SUA 02/12 v272 R: 17 -> 16 do viet lai TP_MOCK2_R, bo phuong an cu 'Chờ ở sảnh tầng 1'; SUA 28/11 v264: 10 -> 11; SUA 29/11 v268: 11 -> 17, +6 deu la noi dung bai hoc: H4 doan van thu vien x2 + why x1, LISTEN scriptv chuyen phong/trien lam x3)", tang === 18 && cnSrc.includes("Xuống tầng 1"));
}

/* ---------- K. MAU THUAN NOI BO: TRUNG TU KHAC PHIEN AM/NGHIA ---------- */
{
  const dupCheck = (sets, keyFn, valFn) => {
    const map = new Map(); let n = 0;
    (sets || []).forEach((set) => {
      (set.cards || []).forEach((c) => {
        const k = keyFn(c); if (!k) return;
        const v = valFn(c);
        if (map.has(k)) { if (map.get(k) !== v) n++; } else map.set(k, v);
      });
    });
    return n;
  };
  check("K1 TP_VOCAB: 0 tu trung nhau khac r", dupCheck(ev("TP_VOCAB"), c => c.w, c => c.r) === 0);
  check("K2 TC_VOCAB: 0 tu trung nhau khac ipa", dupCheck(ev("TC_VOCAB"), c => c.w, c => c.ipa) === 0);
  const zhSets = ev("zhSets()");
  check("K3 ZH sets: 0 chu trung nhau khac pinyin", dupCheck(zhSets, c => c.w, c => c.p) === 0);
  check("K4 EAR_DISC 8 cap/track", ["en", "zh", "tc", "tp"].every(t => ev("EAR_DISC")[t].length === 8));
  check("K5 ROLEPLAY_SCEN 6 tinh huong/track", ["en", "zh", "tc", "tp"].every(t => ev("ROLEPLAY_SCEN")[t].length === 6));
}

/* ---------- L. TRANG CHU (seed y het probe_home2 v241) ---------- */
{
  const today = w.eval("todayStr()");
  const yest = w.eval("addDaysStr(todayStr(), -1)");
  const yest2 = w.eval("addDaysStr(todayStr(), -2)");
  const seed = { xp: 250, goal: 20, checkin: {}, studyLog: {}, hard: {}, zhHard: {}, tcHard: [], tpHard: [], cards: {}, progress: {}, phDone: {}, pronDiag: {}, track: "en" };
  seed.checkin[today] = true; seed.checkin[yest] = true; seed.checkin[yest2] = true;
  seed.studyLog[today] = 12;
  seed.hard["q1"] = { kind: "quiz", q: "Test Q1", options: ["a", "b"], a: 0, why: "w", streak: 0, level: 0, fails: 1, due: today };
  seed.hard["q2"] = { kind: "quiz", q: "Test Q2", options: ["a", "b"], a: 1, why: "w", streak: 0, level: 0, fails: 2, due: today };
  seed.zhHard["z1"] = { kind: "quiz", q: "你好 nghĩa là gì?", options: ["Chào bạn", "Tạm biệt"], a: 0, why: "w", streak: 0, level: 0, fails: 1, due: today };
  seed.zhHard["z2"] = { kind: "quiz", q: "谢谢 nghĩa là gì?", options: ["Cảm ơn", "Xin lỗi"], a: 0, why: "w", streak: 0, level: 0, fails: 1, due: today };
  seed.tcHard.push({ kind: "quiz", step: "v0", qi: "q1", q: "TC Q1", ans: "a", why: "w", fails: 1, due: today });
  seed.tcHard.push({ kind: "quiz", step: "v0", qi: "q2", q: "TC Q2", ans: "b", why: "w", fails: 1, due: today });
  seed.tpHard.push({ kind: "quiz", step: "v0", qi: "q1", q: "TP Q1", ans: "a", why: "w", fails: 1, due: today });
  seed.tpHard.push({ kind: "quiz", step: "v0", qi: "q2", q: "TP Q2", ans: "b", why: "w", fails: 1, due: today });
  seed.progress["ch1:pron1"] = { done: true, at: Date.now() };
  seed.progress["ch1:classroom"] = { done: true, at: Date.now() };
  w.eval("state = Object.assign(freshState(), " + JSON.stringify(seed) + ")");
  w.eval("curTab = 'home'");
  const base = { en: 1, zh: 1, tc: 1, tp: 1 }; /* SUA W1-INT v315: en 2->1 do W1-D REVIEW-01 doi nut Hoc tiep thanh "On N cau trong phien tron" (do dai phien that), khong con chu "den han" — chi con chip hero "2 muc den han on"; cac track khac khong doi. */ /* SUA v304 S1: bo khoi specToday khoi trang chu — ZH mat 2 lan 'den han' tu khoi "On 2 muc tieng Trung den han" (do truc tiep v303: zh=3, v304: zh=1 — chi con chip hero "2 muc den han on"); EN tang 2->3 do nut Hoc tiep gio ghi ten bai ("Hoc tiep: On 2 muc den han") nhung van trong [2,4]. SUA 29/11 v267 song A A1: bo khoi adaptiveNext khoi trang chu (moi track -1 lan 'đến hạn'); cu: {en:3, zh:4, tc:2, tp:2} */
  for (const [trk, fn] of [["en", "viewHome"], ["zh", "viewHomeZh"], ["tc", "viewHomeTc"], ["tp", "viewHomeTp"]]) {
    w.eval("state.track = '" + trk + "'");
    w.eval(fn + "(document.getElementById('app'))");
    const txt = w.document.getElementById("app").textContent;
    const n = (txt.match(/đến hạn/g) || []).length;
    check("L1 trang chu " + trk + ": 'đến hạn' trong [" + base[trk] + ", " + (base[trk] + 2) + "] (buoi sang = " + base[trk] + ")", n >= base[trk] && n <= base[trk] + 2, "do=" + n);
    check("L2 trang chu " + trk + ": 'Chuỗi 3 ngày' 1 lan, '250 XP' 1 lan", (txt.match(/Chuỗi 3 ngày/g) || []).length === 1 && (txt.match(/250 XP/g) || []).length === 1);
  }
}

console.log("\n==== v254 cross-track: PASS " + (total - fails) + " / FAIL " + fails + " (total " + total + ") ====");
process.exit(fails === 0 ? 0 : 1);
