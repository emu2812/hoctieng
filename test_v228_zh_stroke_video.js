/* v228: muc "Thu tu net" tu render cho bai Viet chu ZH (mirror TP, QT-05/QT-26).
   Do buoc 0 (scratch-v228/measure.json): ZH_STROKES 2120 chu (SUA 21/11 v229: 439 -> 2115), ZH_WRITE_VIDEOS
   2119 chu co video mau YouTube da kiem chung; 1 chu chua co video
   (之 — tim 3 vong v248 + 2 vong 26/12 khong ra video tung chu). (SUA 24/11 v248; SUA 26/12: 2115->2120 do +5 muc net S2-1/S2-3, 2109->2119 do +10 video) Du lieu net toan
   ven: 0 muc st!=d, 0 path `d` loi.
   Thay doi v228 (index.html, khong dong ZH_STROKES/ZH_WRITE_VIDEOS):
   (1) ham moi zhStrokeOrderSVG(e, opts) — mirror tpStrokeOrderSVG (v210):
       SVG 100x100, 1 <path> moi net dung dung `d` theo thu tu, net dang tap
       mau ho phach #b45309 + badge so tai diem bat dau, net chua toi mo 0,12;
   (2) muc "Thu tu net" trong renderZhStroke (chi man chinh, khong hien o
       che do Viet tu tri nho): SVG + danh sach ten net tieng Viet
       (zhStrokeNameVi) + nut #zhOrderPrev/#zhOrderNext/#zhOrderAll;
   (3) text "439 chữ — sẽ bổ sung dần" -> "2.115 chữ — mỗi chữ đều có sơ đồ
       thứ tự nét (2.114 chữ có video mẫu; 1 chữ chưa có: 之)" (2 cho, van dung 3 lan "2.115 chữ"); (SUA 24/11 v248; SUA 26/12)
   (4) tin nhan no-video doi duoi thanh "— xem sơ đồ thứ tự nét ở dưới...".
   KHONG lam hoat hinh tu chay (lenh Bui 27/10/2026 bo hoat hinh net ve;
   E1 test_zh_modules_4 cam nut Phat/Tam dung/Phat lai). KHONG bia ID
   YouTube, KHONG xoa 2119 video da kiem chung.
   Kiem: (a) cache v228 + chuoi cam QT-09 = 0; (b) dem 2120/2119/1 (SUA 24/11 v248; SUA 26/12) + text
   "2.120 chữ" x3; (c) zhStrokeOrderSVG render that qua jsdom (du N path dung
   `d` theo thu tu, badge, mo); (d) bai 之 (khong video): khong iframe, co
   muc Thu tu net 4 net, bam Nét tiếp theo tang shown; (e) bai 人 (co video):
   iframe Yhihx--4_-Q + co muc Thu tu net, khong nut cam E1; (f) che do
   Viet tu tri nho: KHONG co muc Thu tu net; (g) toan ven du lieu 2120 muc;
   (h) TP parity: tpStrokeOrderSVG van dung; (i) ten net tieng Viet.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v228_zh_stroke_video.js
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

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }

function makeFakeIDB() {
  const dbs = {};
  function mkReq() {
    const r = { result: undefined, error: undefined, onsuccess: null, onerror: null, onupgradeneeded: null };
    r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); };
    r._err = (e) => { r.error = e; setTimeout(() => { if (r.onerror) r.onerror({ target: r }); }, 0); };
    return r;
  }
  function mkStore(st) {
    return {
      getAll() { const r = mkReq(); r._ok(st.records.slice()); return r; },
      add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.keyPath && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; },
      delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; },
      clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; },
      openCursor() {
        const r = mkReq(); let i = 0;
        const fire = () => {
          if (i < st.records.length) { const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } }; r.result = cur; if (r.onsuccess) r.onsuccess({ target: r }); }
          else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); }
        };
        setTimeout(fire, 0); return r;
      },
    };
  }
  function mkDB(rec) {
    return {
      objectStoreNames: { contains: (n) => !!rec.stores[n] },
      createObjectStore(n, opts) { const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 }; rec.stores[n] = st; return st; },
      transaction(names) { return { objectStore: (n) => mkStore(rec.stores[n]) }; },
      close() {},
    };
  }
  return {
    open(name, version) {
      const r = mkReq();
      setTimeout(() => {
        let rec = dbs[name]; const isNew = !rec;
        if (isNew) { rec = { version: version || 1, stores: {} }; dbs[name] = rec; }
        const db = mkDB(rec); r.result = db;
        if (isNew && r.onupgradeneeded) r.onupgradeneeded({ target: r });
        if (r.onsuccess) r.onsuccess({ target: r });
      }, 0); return r;
    },
  };
}

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try {
    Object.defineProperty(w.navigator, "mediaDevices", {
      value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
      configurable: true,
    });
  } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  /* PIN-B3 v304 S1: #land* da bo; onboarding 1 man — dat state truc tiep. */
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; render();"); } catch (e) {}
  return { dom, w };
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function openZhStroke(w, han, extra) {
  const ex = extra ? ", " + extra : "";
  w.eval("curLesson={type:'zhStroke', han:'" + han + "'" + ex + "}; renderZhStroke(document.getElementById('app'), curLesson);");
}

(async function main() {
  /* ============ A: cache + chuoi cam ============ */
  console.log("\n== A: cache + chuoi cam ==");
  {
    check("A1 sw.js CACHE_VERSION = ielts-cache-v359; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328 (P1): v340->v341 theo sw.js hien tai (v349 tu v335, khong phai do v336); SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", /var CACHE_VERSION = "ielts-cache-v359"/.test(swSrc));
    check("A2 sw.js chi co 1 ten cache v359 (khong con v340) (SUA 21/11 v229: am phu dinh doi v227 -> v228); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328 (P1): v340->v341 theo sw.js hien tai; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (swSrc.match(/ielts-cache-v340/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1);
    const noW2v = ["index.html", "sw.js", "content.js", "content-new.js"].every(f => fs.readFileSync(path.join(DIR, f), "utf8").indexOf("Wav2Vec"+"2") < 0);
    check("A3 chuỗi cấm QT-09 = 0 trong 4 file (index/sw/content/content-new)", noW2v);
  }

  /* ============ B: dem ============ */
  console.log("\n== B: dem ==");
  {
    const { w } = loadWindow();
    const zs = w.eval("ZH_STROKES");
    const mv = w.eval("ZH_WRITE_VIDEOS");
    check("SUA 30/12 v328: 2120->3076 (+956 so do net); B1 ZH_STROKES = 2120 chu (SUA 21/11 v229: 439 -> 2115, +1676 chu HSK2-6; SUA 26/12: 2115->2120, +5 chu S2-1/S2-3)", Array.isArray(zs) && zs.length === 3076, "found " + (zs && zs.length));
    check("B2 ZH_WRITE_VIDEOS = 2119 muc (SUA 24/11 v248: +2079 video da kiem chung, khong bia ID; SUA 26/12: +10 video)", mv && Object.keys(mv).length === 2119, "found " + (mv && Object.keys(mv).length));
    const missing = zs.filter(e => !mv[e.han]);
    check("B3 957 chu chua co video mau (3076-2119) (SUA 26/12; SUA 30/12 v328: 1->957, +956 chu moi chang 7 chua co video)", missing.length === 957, "found " + missing.length);
    check("B4 957 chu thieu: 之 + 956 chu moi chang 7 chua co video (SUA 26/12: tim them 2 vong, chi con 之; SUA 30/12 v328: 1->957, danh sach day du 957 chu sap xep theo sort())",
      missing.map(e => e.han).sort().join("") === "丐丘丙丛丫丸丹乃之乖乞亦亩亭仆仇仙伐伺佑佣侃侈侍侣侥侨侮俊俏俘俭俯倔倘倚倦催僧僵僻兀兆兜兢兹兽冗冤冶凄凋凌凑凝凤凯凰凸凹函凿刁刨刹剃削剔剥劈劫勉勋勒勘募勾勿匪卉卓卜卤卦卵厄叛叨叭叮叼吏君吝吟吩吭吻吼呈呐呕呛呜呵呻咐咕咙咧咽哀哄哆哑哗哨哺哼哽唆唐唠唬唾啃啬啰啸喇喉喘喧嗅嗓嗜嗦嘀嘈嘱嘲噩嚏嚣嚷囊囚囱坊坎坑坟坠坪坷垂垦垫垮堕堡堪塌塘墅墟壳夯夷奚奠奢奥奴奸妄妆妒妖妨姆姜姿娇婉婪婿媚媲嫁嫂嫉嫩嬉孔孕孪宰寐寝寡寥寨尸屁屈屉屎屑屠屡屹屿岂岔岖岩岭岳峙峡峭峻崎崖崛崩嵌巡巷帆帐帕帚帜帷幄幢庇庙廓廷弈弛弥弦彬彰徊徐徘徙徽怂怖怠怡怯恍恕恤恭恳恼恿悦悴悼惋惕惬惭惮惹愣慎慑慷憋憔憧憨憬懈戈戳扒扛扯扳抉抖抛抠抡抨抹拄拇拌拎拓拙拢拦拧拯拱拳拴拽挎挚挟挠挪挽捂捅捆捍捎捏捞捣捧捶捷掀掐掠掰掷掺揉揍揠揣揪揽搀搁搂搅搏搓携摧撇撒撕撬撰撵撼擅擎攀攒攘敛敞敦敷斟斥斧斩旬旭旷昂昔昧昼晃晶暄暧暨暮曙曝曰朦朱朴朽杖杜杨枉枕枚枢枣枯柄柏柬柳栋栖栽桂框桑桨桩桶梢梭梳棍棘棱棺椭椰楷榨槐槛橱檐歪歹歼殃殷毅毙毯氏氓汪汹沏沐沛沧沸沼沾泌泞泣泰泽洲洽浊浑浩浴浸涂涌涕涛涡涤涩涮涯涵淀淆淌淤淳渊渗渣渺湃湛溃溅溜溢溪溯溶溺滔滤滨漆漾潇潦潭澄澈澎澜瀑瀚灶灼灿炊炖炫炬烁烘烛烹焕焙焚焰煌煎煲煽熄熏熙熨燕爪爹牡犀犬狈狡狭狸狼猎猖猩猾玄琐瑕瑞瑰璀璨瓣甘甩甸畏畔畜畴畸疆疙疤疵痕痪痰痹瘟瘤瘩瘫瘸癌皱盏盯盹眉眨眯眶眺睐睦睬睹瞄瞎瞒瞩瞪瞻矗矢矣矫砌砸碟碧磅磊磕礁祀祈祭祷祸禽禾秃秤秧秽稀稚稠稻稽窃窄窍窑窒窘窜窝窟窥窿竖竣竭竿笛笼筐筒篷簇簸籽粒粕粪粹糙紊絮纤纬纱纺纽绅绊绑绞绯绰绳绵绷绽缀缅缆缉缕缚缝缠缤缸罕罗翁翔翘翠翼耍耘耸耽耿聆聋肆肇肖肢肴肾胎胚胧脊腊腔腕腥腹腾膛臀臣舔舵舶艇芒芝芬芭芳芽苍苛苟茁茂茉茎茫荆荡荤荧荫荷莅莉莲莹莽菇菩萌萍萎萝萧萨董葱蒂蒜蒸蔑蔓蔚蔼蔽蕴蕾藐藤藻蘑蘸虏虐虔虾蚀蚊蛀蛮蜡蝇螃螺蟹衅衍衔衷袍袱裔裳裸褒覆觅誓譬讥讳讹诀诠诡诧诫诬诱诽谍谎谜谤谴豚豹贞贤贩贪贬贮贱贼贾贿赁赂赃赋赎赐赘赫赴趁趴跤跷踊踹蹊蹋蹦蹬蹭躁躯轰轴轿辕辖辗辙辜辨辫辰辱辽迄迈迪迭迸逊逗逝逞逮遏遛遣遥遮邃邪鄙酌酗酝酣酥酪酬酵酿钉钙钝钞钧钮铲铸锄锈锐锡锤锲镶闺阀阁阎阱陈陋陡陨陵隘隙隶雀雁雅雌霉霍霸靴靶鞭顷颂颇颊颓颖颠颤飘飙饪饲饵饶馁馅馋馨驭驮驯驰骇骏骚骤髓髦魁魄魔鲤鲸鳄鸦鸽鹅鹏鹤鹰鹿麟黎黏鼎龟", "found " + missing.map(e => e.han).join(","));
    check("B5 index.html: \"3.077 chữ\" dung 3 cho + \"3.076 chữ\" dung 3 cho (trong nhan moi) (SUA 30/12 v328: 2.121->3.077, 2.120->3.076) (SUA 05/12 v284 v284-18: 2.115->2.117 chu Han rieng biet; SUA 21/11 v229: 439 -> 2115; SUA v304 S2: +1 \"2.115 chữ\" o tieu de nhom Viet Luyen tap; SUA 26/12: 2117->2121, 2115->2120), khong con \"370 chữ\"",
      (htmlSrc.match(/3.077 chữ/g) || []).length === 3 && (htmlSrc.match(/3.076 chữ/g) || []).length === 3 && (htmlSrc.match(/370 chữ/g) || []).length === 0,
      "3077x" + (htmlSrc.match(/3.077 chữ/g) || []).length + " 3076x" + (htmlSrc.match(/3.076 chữ/g) || []).length + " 370x" + (htmlSrc.match(/370 chữ/g) || []).length);
    check("B6 ham moi zhStrokeOrderSVG + zhStrokeStart co mat trong index.html",
      typeof w.eval("zhStrokeOrderSVG") === "function" && typeof w.eval("zhStrokeStart") === "function");
  }

  /* ============ C: render that zhStrokeOrderSVG ============ */
  console.log("\n== C: render that zhStrokeOrderSVG ==");
  {
    const { w } = loadWindow();
    const e = w.eval("zhStrokeByHan('日')");
    check("C1 lay duoc muc 日 (4 net)", e && e.d.length === 4 && e.st.length === 4, e ? e.st.join(",") : "null");
    const svg1 = w.eval("zhStrokeOrderSVG({han:'日',d:['M10,10 L20,20','M30,30 L40,40','M50,50 L60,60','M70,70 L80,80'],st:['竖','横折','横','横']},{shown:1,cur:0})");
    check("C2 SVG co dung 4 <path> theo dung `d` theo thu tu",
      (svg1.match(/<path /g) || []).length === 4
      && svg1.indexOf('d="M10,10 L20,20"') < svg1.indexOf('d="M30,30 L40,40"')
      && svg1.indexOf('d="M30,30 L40,40"') < svg1.indexOf('d="M50,50 L60,60"')
      && svg1.indexOf('d="M50,50 L60,60"') < svg1.indexOf('d="M70,70 L80,80"'));
    check("C3 shown=1: net 1 dam + badge so 1, 3 net sau mo 0,12",
      (svg1.match(/opacity="1"/g) || []).length === 1 && (svg1.match(/opacity="0.12"/g) || []).length === 3
      && svg1.includes(">1<") && svg1.includes('stroke="#b45309"'));
    const svgAll = w.eval("zhStrokeOrderSVG({han:'日',d:['M10,10 L20,20','M30,30 L40,40','M50,50 L60,60','M70,70 L80,80'],st:['竖','横折','横','横']},{})");
    check("C4 mac dinh (khong opts): ca 4 net hien dam, khong badge",
      (svgAll.match(/opacity="1"/g) || []).length === 4 && !svgAll.includes("<circle"));
    const svgReal = w.eval("zhStrokeOrderSVG(zhStrokeByHan('日'),{shown:2,cur:1})");
    check("C5 du lieu that 日: 4 path dung `d` that, badge so 2 o net 2",
      (svgReal.match(/<path /g) || []).length === 4 && svgReal.includes(">2<")
      && e.d.every(d => svgReal.includes('d="' + d + '"')));
    check("C6 ten net tieng Viet: 横->ngang, 竖->sổ, 撇->phẩy, 捺->mác, 点->chấm",
      w.eval("zhStrokeNameVi('横')") === "ngang" && w.eval("zhStrokeNameVi('竖')") === "sổ"
      && w.eval("zhStrokeNameVi('撇')") === "phẩy" && w.eval("zhStrokeNameVi('捺')") === "mác"
      && w.eval("zhStrokeNameVi('点')") === "chấm");
  }

  /* ============ D: bai 日 (khong video) ============ */
  console.log("\n== D: bai 之 (khong video) ==");
  {
    const { w } = loadWindow();
    openZhStroke(w, "之");
    check("D1 khong co iframe video (chu chua co video mau)", !w.document.querySelector("#zhStrokeVideoFrame"));
    check("D2 van bao ro 'Chưa có video mẫu' + chi xuong so do thu tu net",
      (txt(w, "#zhStrokeVideo") || "").includes("Chưa có video mẫu") && (txt(w, "#zhStrokeVideo") || "").includes("sơ đồ thứ tự nét"));
    const appTxt = txt(w, "#app") || "";
    check("D3 co muc 'Thứ tự nét'", appTxt.includes("Thứ tự nét"));
    const svg = w.document.querySelector('svg[aria-label="Thứ tự nét chữ 之"]');
    check("D4 SVG thu tu net cua 之 co dung 3 path", svg && svg.querySelectorAll("path").length === 3, svg ? svg.querySelectorAll("path").length : "no svg");
    check("D5 danh sach ten net: 3 muc, net 1 to dam mau ho phach",
      qa(w, "#app ol li").length === 3 && (txt(w, "#app") || "").includes("Nét 1:") && (txt(w, "#app") || "").includes("ngang"),
      "li=" + qa(w, "#app ol li").length);
    check("D6 co 3 nut #zhOrderPrev/#zhOrderNext/#zhOrderAll, nut Tiep theo ghi (1/3)",
      !!w.document.querySelector("#zhOrderPrev") && !!w.document.querySelector("#zhOrderNext") && !!w.document.querySelector("#zhOrderAll")
      && (txt(w, "#zhOrderNext") || "").includes("(1/3)"));
    click(w, "#zhOrderNext");
    check("D7 bam Nét tiếp theo: len (2/3), 2 net dam, badge so 2",
      (txt(w, "#zhOrderNext") || "").includes("(2/3)")
      && (w.document.querySelector('svg[aria-label="Thứ tự nét chữ 之"]') || { querySelectorAll: () => [] }).querySelectorAll('path[opacity="1"]').length === 2);
    click(w, "#zhOrderAll");
    check("D8 bam Hiện hết: nut Tiep theo disabled, ca 3 net dam",
      !!w.document.querySelector("#zhOrderNext[disabled]")
      && (w.document.querySelector('svg[aria-label="Thứ tự nét chữ 之"]') || { querySelectorAll: () => [] }).querySelectorAll('path[opacity="1"]').length === 3);
    check("D9 khong co nut cam E1 (Phat/Tam dung/Phat lai/Tung net cu)",
      !w.document.querySelector("#zhStrokePlay") && !w.document.querySelector("#zhStrokePause") && !w.document.querySelector("#zhStrokeReplay")
      && !w.document.querySelector("#zhStrokeNext") && !w.document.querySelector("#zhStrokePrev") && !w.document.querySelector("#zhStrokeStage") && !w.document.querySelector("#zhStrokeInfo"));
  }

  /* ============ E: bai 人 (co video) ============ */
  console.log("\n== E: bai 人 (co video) ==");
  {
    const { w } = loadWindow();
    openZhStroke(w, "人");
    check("E1 van co iframe video mau youtube-nocookie ID Yhihx--4_-Q",
      !!w.document.querySelector("#zhStrokeVideoFrame")
      && (w.document.querySelector("#zhStrokeVideoFrame").getAttribute("src") || "").includes("youtube-nocookie")
      && (w.document.querySelector("#zhStrokeVideoFrame").getAttribute("src") || "").includes("Yhihx--4_-Q"));
    check("E2 bai 人 cung co muc Thu tu net (2 net, SVG 2 path)",
      (txt(w, "#app") || "").includes("Thứ tự nét")
      && (w.document.querySelector('svg[aria-label="Thứ tự nét chữ 人"]') || { querySelectorAll: () => [] }).querySelectorAll("path").length === 2);
    check("E3 bai 人 hien tong so net 2 + nut Nghe doc chu",
      (txt(w, "#app") || "").includes("Tổng số nét: 2") && !!w.document.querySelector("#zhStrokeListen"));
    check("E4 khong co nut cam E1 tren bai 人",
      !w.document.querySelector("#zhStrokePlay") && !w.document.querySelector("#zhStrokePause") && !w.document.querySelector("#zhStrokeReplay")
      && !w.document.querySelector("#zhStrokeNext") && !w.document.querySelector("#zhStrokePrev"));
  }

  /* ============ F: che do Viet tu tri nho ============ */
  console.log("\n== F: che do Viet tu tri nho ==");
  {
    const { w } = loadWindow();
    openZhStroke(w, "日", "recallMode:true");
    check("F1 man Viet tu tri nho: KHONG co muc Thu tu net (khong goi y)",
      !(txt(w, "#app") || "").includes("Thứ tự nét") && !w.document.querySelector("#zhOrderNext"));
    check("F2 man Viet tu tri nho: van co pinyin + tong so net 4",
      (txt(w, "#app") || "").includes("Tổng số nét: 4"));
  }

  /* ============ G: toan ven du lieu 2120 muc ============ */
  console.log("\n== G: toan ven du lieu ==");
  {
    const { w } = loadWindow();
    const zs = w.eval("ZH_STROKES");
    check("G1 moi chu: so net == so path, 1-24 net (SUA 21/11 v229: max 17 -> 23, chu 罐 23 net theo GF; SUA 30/12 v328: cap 23->24 do chu moi 矗 24 net — dung GF/hanzi-writer-data 24 strokes; max toan bo 3076 muc = 24)",
      zs.every(e => e.st.length === e.d.length && e.st.length >= 1 && e.st.length <= 24));
    check("G2 moi path `d` chi co M/L/Q + so, toa do 0-100",
      zs.every(e => e.d.every(d => /^[MLQ0-9,.\s-]+$/.test(d) && d.replace(/[MLQ]/g, " ").trim().split(/[\s,]+/).filter(Boolean).every(n => { const v = Number(n); return !isNaN(v) && v >= 0 && v <= 100; }))));
    check("SUA 30/12 v328: 2120->3076 (+956 so do net); G3 han khong trung, moi chu 1 ky tu",
      new Set(zs.map(e => e.han)).size === 3076 && zs.every(e => e.han.length === 1));
    check("G4 moi chu co pinyin + nghia + nguon tu kho",
      zs.every(e => e.py && e.vi && e.src));
    const ri = w.eval("zhStrokeByHan('日')");
    check("G5 日 = 4 net dung thu tu GF 0023 (竖、横折、横、横) — hoi quy loi 5 net cu (v228)",
      ri && ri.st.join(",") === "竖,横折,横,横"
      && JSON.stringify(ri.d) === JSON.stringify(["M26,14 L26,86", "M26,14 L74,14 L74,86", "M26,48 L74,48", "M26,86 L74,86"]),
      ri ? ri.st.join(",") + " | " + ri.d.join(" / ") : "null");
  }

  /* ============ H: TP parity + card Luyen tap ============ */
  console.log("\n== H: TP parity + card Luyen tap ==");
  {
    const { w } = loadWindow();
    check("H1 tpStrokeOrderSVG van la ham (khong dong TP)", typeof w.eval("tpStrokeOrderSVG") === "function");
    const tpSvg = w.eval("tpStrokeOrderSVG(tpStrokeByHan('ㄱ'),{shown:1,cur:0})");
    check("H2 TP render that: ㄱ co 1 path, badge 1", (tpSvg.match(/<path /g) || []).length === 1 && tpSvg.includes(">1<"));
    w.eval("state.track='zh'; go('practice')");
    /* SUA 13/12 v300 N4: the Viet chu #zhStrokeCard o cum G3 bi park luc mo tab — mo cum truoc roi moi doc. */
    (function () { var c = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
    check("H3 card Viet chu ghi dung pham vi moi v284-18 ('3.077 chữ — 3.076 chữ có sơ đồ thứ tự nét', chu 〇 khong net) (SUA 30/12 v328: 2.121->3.077, 2.120->3.076, 1 chu chua co video->957 chu) (SUA 05/12 v284 v284-18; SUA 21/11 v229; SUA 26/12: 2117->2121, 2115->2120, 姻 da co so do/video)",
      (txt(w, "#zhStrokeCard") || "").includes("3.077 chữ — 3.076 chữ có sơ đồ thứ tự nét (2.119 chữ có video mẫu; 957 chữ chưa có video mẫu; chữ 〇 không có nét nên không có sơ đồ/video)"));
    check("SUA 30/12 v328: 2120->3076 (+956 so do net); H4 danh sach viet chu van du 2120 nut (SUA 21/11 v229; SUA 26/12: 2115->2120)",
      qa(w, "[data-zhstroke-list]").length === 3076, "found " + qa(w, "[data-zhstroke-list]").length);
  }

  console.log("\nTONG v228 ZH stroke video: " + (total - fails) + " PASS, " + fails + " FAIL");
  console.log("==== v228 ZH stroke video: PASS " + (total - fails) + " / FAIL " + fails + " ====");
  process.exit(fails ? 1 : 0);
})();