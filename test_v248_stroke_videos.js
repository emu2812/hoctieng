/* v248: video net chu ZH 30 -> 2109/2115 + TP 0 -> 30/65.
   ZH: 2.079 video moi da kiem chung (2.015 trainchinese + 64 kenh khac);
   6 chu chua co video tung chu (之 俚 忐 忑 素 霾 — tim 3 vong).
   SUA 26/12: +5 video (俚 素 HanziPaper; 忐 忑 霾 Chinese Dictionary — da kiem yt-dlp co stream) -> 2114/2115, chi con 之 chua co; +5 video nua cho 5 chu moi co net (凳 姻 瓦 亥 帖, worker 2 them S2-1/S2-3) -> 2119/2120, van chi con 之 chua co.
   TP: 30 muc video nhom co chapter YouTube ghi ro tung chu + start/end
   (evidence scratch-v248/tp_videos.json, tp_segs.json); 35 muc chua co
   (11 nguyen am doi + 24 am tiet). Render TP seek dung chapter (mau v247).
   Kiem: (a) cache v248 (am phu dinh dang an toan) + chuoi cam QT-09 = 0;
   (b) dem that ZH 2120/2119/1 + TP 65/30/35 + ID hop le + seg hop le; (SUA 26/12: 2109->2119, 6->1; 2115->2120 do worker 2 them 5 muc net)
   (c) render ZH: 日 co iframe dung ID, 之 khong video + SVG 3 net,
   日 SVG 4 net dung thu tu GF, 语 net #2 = 横折提 (v232);
   (d) render TP: ㄱ iframe seek start=12&end=22 + caption video nhom,
   가 seek 23/274, ㅢ khong video + SVG; (e) text nguoi dung thay ZH/TP.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v248_stroke_videos.js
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
function openTpStroke(w, han) {
  w.eval("curLesson={type:'tpStroke', han:'" + han + "'}; renderTpStroke(document.getElementById('app'), curLesson);");
}

(async function main() {
  /* ============ A: cache + chuoi cam ============ */
  console.log("\n== A: cache + chuoi cam ==");
  {
    check("A1 sw.js CACHE_VERSION = ielts-cache-v359; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328 (P1): v340->v341 theo sw.js hien tai (v349 tu v335, khong phai do v336); SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", /var CACHE_VERSION = "ielts-cache-v359"/.test(swSrc));
    check("A2 sw.js v340===0 && v359===1 (am phu dinh dang an toan); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328 (P1): v340->v341 theo sw.js hien tai; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (swSrc.match(/ielts-cache-v340/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1,
      "v340=" + (swSrc.match(/ielts-cache-v340/g) || []).length + " v350=" + (swSrc.match(/ielts-cache-v359/g) || []).length);
    const noW2v = ["index.html", "sw.js", "content.js", "content-new.js"].every(f => fs.readFileSync(path.join(DIR, f), "utf8").indexOf("Wav2Vec"+"2") < 0);
    check("A3 chuỗi cấm QT-09 = 0 trong 4 file (index/sw/content/content-new)", noW2v);
  }

  /* ============ B: dem ZH ============ */
  console.log("\n== B: dem ZH ==");
  {
    const { w } = loadWindow();
    const zs = w.eval("ZH_STROKES");
    const mv = w.eval("ZH_WRITE_VIDEOS");
    check("SUA 30/12 v328: 2120->3076 (+956 so do net); B1 ZH_STROKES = 2120 chu (SUA 26/12: 2115->2120, +5 muc net S2-1/S2-3)", Array.isArray(zs) && zs.length === 3076, "found " + (zs && zs.length));
    check("B2 ZH_WRITE_VIDEOS = 2119 muc (SUA 26/12: 2109->2119)", mv && Object.keys(mv).length === 2119, "found " + (mv && Object.keys(mv).length));
    const missing = zs.filter(e => !mv[e.han]);
    check("B3 957 chu chua co video (之 + 956 chu moi chang 7) (SUA 26/12: +5 video 俚素忐忑霾; SUA 30/12 v328: 1->957, danh sach day du 957 chu sap xep theo sort())",
      missing.length === 957 && missing.map(e => e.han).sort().join("") === "丐丘丙丛丫丸丹乃之乖乞亦亩亭仆仇仙伐伺佑佣侃侈侍侣侥侨侮俊俏俘俭俯倔倘倚倦催僧僵僻兀兆兜兢兹兽冗冤冶凄凋凌凑凝凤凯凰凸凹函凿刁刨刹剃削剔剥劈劫勉勋勒勘募勾勿匪卉卓卜卤卦卵厄叛叨叭叮叼吏君吝吟吩吭吻吼呈呐呕呛呜呵呻咐咕咙咧咽哀哄哆哑哗哨哺哼哽唆唐唠唬唾啃啬啰啸喇喉喘喧嗅嗓嗜嗦嘀嘈嘱嘲噩嚏嚣嚷囊囚囱坊坎坑坟坠坪坷垂垦垫垮堕堡堪塌塘墅墟壳夯夷奚奠奢奥奴奸妄妆妒妖妨姆姜姿娇婉婪婿媚媲嫁嫂嫉嫩嬉孔孕孪宰寐寝寡寥寨尸屁屈屉屎屑屠屡屹屿岂岔岖岩岭岳峙峡峭峻崎崖崛崩嵌巡巷帆帐帕帚帜帷幄幢庇庙廓廷弈弛弥弦彬彰徊徐徘徙徽怂怖怠怡怯恍恕恤恭恳恼恿悦悴悼惋惕惬惭惮惹愣慎慑慷憋憔憧憨憬懈戈戳扒扛扯扳抉抖抛抠抡抨抹拄拇拌拎拓拙拢拦拧拯拱拳拴拽挎挚挟挠挪挽捂捅捆捍捎捏捞捣捧捶捷掀掐掠掰掷掺揉揍揠揣揪揽搀搁搂搅搏搓携摧撇撒撕撬撰撵撼擅擎攀攒攘敛敞敦敷斟斥斧斩旬旭旷昂昔昧昼晃晶暄暧暨暮曙曝曰朦朱朴朽杖杜杨枉枕枚枢枣枯柄柏柬柳栋栖栽桂框桑桨桩桶梢梭梳棍棘棱棺椭椰楷榨槐槛橱檐歪歹歼殃殷毅毙毯氏氓汪汹沏沐沛沧沸沼沾泌泞泣泰泽洲洽浊浑浩浴浸涂涌涕涛涡涤涩涮涯涵淀淆淌淤淳渊渗渣渺湃湛溃溅溜溢溪溯溶溺滔滤滨漆漾潇潦潭澄澈澎澜瀑瀚灶灼灿炊炖炫炬烁烘烛烹焕焙焚焰煌煎煲煽熄熏熙熨燕爪爹牡犀犬狈狡狭狸狼猎猖猩猾玄琐瑕瑞瑰璀璨瓣甘甩甸畏畔畜畴畸疆疙疤疵痕痪痰痹瘟瘤瘩瘫瘸癌皱盏盯盹眉眨眯眶眺睐睦睬睹瞄瞎瞒瞩瞪瞻矗矢矣矫砌砸碟碧磅磊磕礁祀祈祭祷祸禽禾秃秤秧秽稀稚稠稻稽窃窄窍窑窒窘窜窝窟窥窿竖竣竭竿笛笼筐筒篷簇簸籽粒粕粪粹糙紊絮纤纬纱纺纽绅绊绑绞绯绰绳绵绷绽缀缅缆缉缕缚缝缠缤缸罕罗翁翔翘翠翼耍耘耸耽耿聆聋肆肇肖肢肴肾胎胚胧脊腊腔腕腥腹腾膛臀臣舔舵舶艇芒芝芬芭芳芽苍苛苟茁茂茉茎茫荆荡荤荧荫荷莅莉莲莹莽菇菩萌萍萎萝萧萨董葱蒂蒜蒸蔑蔓蔚蔼蔽蕴蕾藐藤藻蘑蘸虏虐虔虾蚀蚊蛀蛮蜡蝇螃螺蟹衅衍衔衷袍袱裔裳裸褒覆觅誓譬讥讳讹诀诠诡诧诫诬诱诽谍谎谜谤谴豚豹贞贤贩贪贬贮贱贼贾贿赁赂赃赋赎赐赘赫赴趁趴跤跷踊踹蹊蹋蹦蹬蹭躁躯轰轴轿辕辖辗辙辜辨辫辰辱辽迄迈迪迭迸逊逗逝逞逮遏遛遣遥遮邃邪鄙酌酗酝酣酥酪酬酵酿钉钙钝钞钧钮铲铸锄锈锐锡锤锲镶闺阀阁阎阱陈陋陡陨陵隘隙隶雀雁雅雌霉霍霸靴靶鞭顷颂颇颊颓颖颠颤飘飙饪饲饵饶馁馅馋馨驭驮驯驰骇骏骚骤髓髦魁魄魔鲤鲸鳄鸦鸽鹅鹏鹤鹰鹿麟黎黏鼎龟",
      "found " + missing.map(e => e.han).join(","));
    const banned = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"];
    check("B4 tat ca 2119 ID dung 11 ky tu, khong ID cam",
      Object.values(mv).every(id => /^[A-Za-z0-9_-]{11}$/.test(id) && !banned.includes(id)));
    const ri = w.eval("zhStrokeByHan('日')");
    check("B5 日 = 4 net dung thu tu GF 0023 (竖、横折、横、横)",
      ri && ri.st.join(",") === "竖,横折,横,横", ri ? ri.st.join(",") : "null");
    const yu = w.eval("zhStrokeByHan('语')");
    check("B6 chu chua 讠: 语 net #2 = 横折提 (v232)",
      yu && yu.st[1] === "横折提", yu ? yu.st.join(",") : "null");
  }

  /* ============ C: dem TP ============ */
  console.log("\n== C: dem TP ==");
  {
    const { w } = loadWindow();
    const ts = w.eval("TP_STROKES");
    const mv = w.eval("TP_WRITE_VIDEOS");
    check("C1 TP_STROKES = 65 muc", Array.isArray(ts) && ts.length === 65, "found " + (ts && ts.length));
    check("C2 TP_WRITE_VIDEOS = 49 muc (SUA v268 V21: +15 — 11 nguyen am doi + 한/산/밥/옷; SUA 26/12 v320 GĐ4-C: +2 — 국/잎; SUA v334 audit de-thi-that: +2 — 밖/읊)", mv && Object.keys(mv).length === 49, "found " + (mv && Object.keys(mv).length));
    const missing = ts.filter(e => !mv[e.han]);
    const missSyl = ["어", "학", "말", "집", "박", "눈", "꽃", "물", "달", "밤", "봄", "방", "강", "값", "읽", "삶"]; /* SUA v268 V21: 11 nguyen am doi + 한/산/밥/옷 da co video; SUA 26/12 v320 GĐ4-C: 국/잎 da co video; SUA v334 audit de-thi-that: 밖/읊 da co video */
    check("C3 16 chu chua co video = 16 am tiet (11 nguyen am doi da du)",
      missing.length === 16 && missSyl.every(h => missing.some(e => e.han === h)),
      "found " + missing.map(e => e.han).join(","));
    check("C4 tat ca 49 muc: chuoi ID 11 ky tu (video nguyen) hoac {id,start,end} (0 <= start < end) (SUA v268 V21)",
      Object.values(mv).every(x => (typeof x === "string" && /^[A-Za-z0-9_-]{11}$/.test(x)) || (x && /^[A-Za-z0-9_-]{11}$/.test(x.id) && typeof x.start === "number" && typeof x.end === "number" && x.start >= 0 && x.end > x.start)));
    const dur = { "-7RaanNNcJE": 223, "TPSg_hppsi0": 161, "GQ3uQhs092s": 382, "3l9cp5ikdr4": 274, "56uAOtlVtEU": 456, "Hsn1w4ZpcnE": 297 }; /* SUA v334: +2 video 밖/읊, thoi luong lay tu trang watch YouTube 27/12 */
    const segOk = Object.entries(mv).every(([h, x]) => typeof x === "string" || x.end <= (dur[x.id] || 0)); /* SUA v268 V21: muc chuoi khong co end */
    check("C5 end <= thoi luong video that (223/161/382/274) — chi ap cho muc {id,start,end}", segOk);
    const perVid = {};
    Object.entries(mv).forEach(([h, x]) => { if (typeof x === "object") (perVid[x.id] = perVid[x.id] || []).push(x.start); }); /* SUA v268 V21: chi nhom muc {id,start,end} */
    const ascOk = Object.values(perVid).every(a => { const s = a.slice().sort((p, q) => p - q); return a.every((v, i) => i === 0 || v > a[i - 1]) && JSON.stringify(a) === JSON.stringify(s); });
    check("C6 chapter tang dan trong moi video (khong trung moc)", ascOk);
    const ga = w.eval("tpStrokeByHan('가')");
    check("C7 가 = 3 net (ㄱ 1 + ㅏ 2)", ga && ga.st.length === 3, ga ? ga.st.join(",") : "null");
  }

  /* ============ D: render ZH ============ */
  console.log("\n== D: render ZH ==");
  {
    const { w } = loadWindow();
    openZhStroke(w, "日");
    check("D1 bai 日 (co video): iframe youtube-nocookie ID DvGtdRrnPw4",
      !!w.document.querySelector("#zhStrokeVideoFrame")
      && (w.document.querySelector("#zhStrokeVideoFrame").getAttribute("src") || "").includes("youtube-nocookie")
      && (w.document.querySelector("#zhStrokeVideoFrame").getAttribute("src") || "").includes("DvGtdRrnPw4"));
    const svgRi = w.document.querySelector('svg[aria-label="Thứ tự nét chữ 日"]');
    check("D2 SVG thu tu net cua 日 co dung 4 path", svgRi && svgRi.querySelectorAll("path").length === 4, svgRi ? svgRi.querySelectorAll("path").length : "no svg");
  }
  {
    const { w } = loadWindow();
    openZhStroke(w, "之");
    check("D3 bai 之 (khong video): khong iframe", !w.document.querySelector("#zhStrokeVideoFrame"));
    check("D4 bai 之 van bao ro 'Chưa có video mẫu' + chi xuong so do thu tu net",
      (txt(w, "#zhStrokeVideo") || "").includes("Chưa có video mẫu") && (txt(w, "#zhStrokeVideo") || "").includes("sơ đồ thứ tự nét"));
    const svg = w.document.querySelector('svg[aria-label="Thứ tự nét chữ 之"]');
    check("D5 SVG thu tu net cua 之 co dung 3 path", svg && svg.querySelectorAll("path").length === 3, svg ? svg.querySelectorAll("path").length : "no svg");
    check("D6 khong co nut cam E1 (Phat/Tam dung/Phat lai)",
      !w.document.querySelector("#zhStrokePlay") && !w.document.querySelector("#zhStrokePause") && !w.document.querySelector("#zhStrokeReplay"));
  }

  /* ============ E: render TP ============ */
  console.log("\n== E: render TP ==");
  {
    const { w } = loadWindow();
    openTpStroke(w, "ㄱ");
    const fr = w.document.querySelector("#tpStrokeVideoFrame");
    const src = fr ? fr.getAttribute("src") || "" : "";
    check("E1 bai ㄱ: iframe seek dung chapter (start=12&end=22)",
      !!fr && src.includes("-7RaanNNcJE") && src.includes("start=12") && src.includes("end=22"), src);
    check("E2 caption noi ro video nhom + moc chapter (từ 0:12 đến 0:22)",
      (txt(w, "#tpStrokeVideo") || "").includes("Video nhóm") && (txt(w, "#tpStrokeVideo") || "").includes("0:12") && (txt(w, "#tpStrokeVideo") || "").includes("0:22"));
    const svg = w.document.querySelector('svg[aria-label="Thứ tự nét chữ ㄱ"]');
    check("E3 SVG thu tu net cua ㄱ co dung 1 path", svg && svg.querySelectorAll("path").length === 1, svg ? svg.querySelectorAll("path").length : "no svg");
  }
  {
    const { w } = loadWindow();
    openTpStroke(w, "가");
    const fr = w.document.querySelector("#tpStrokeVideoFrame");
    const src = fr ? fr.getAttribute("src") || "" : "";
    check("E4 bai 가: iframe seek dung chapter (start=23&end=274)",
      !!fr && src.includes("3l9cp5ikdr4") && src.includes("start=23") && src.includes("end=274"), src);
  }
  {
    const { w } = loadWindow();
    openTpStroke(w, "어"); /* SUA v268 V21: ㅢ da co video — doi mau khong-video sang 어 */
    check("E5 bai 어 (khong video): khong iframe", !w.document.querySelector("#tpStrokeVideoFrame"));
    check("E6 bai 어 van bao ro 'Chưa có video mẫu'",
      (txt(w, "#tpStrokeVideo") || "").includes("Chưa có video mẫu"));
    openTpStroke(w, "ㅢ");
    check("E5b bai ㅢ (co video nguyen): iframe ID AlJGz8EVHDw, khong start/end, caption video mau (SUA v268 V21)",
      !!w.document.querySelector("#tpStrokeVideoFrame")
      && (w.document.querySelector("#tpStrokeVideoFrame").getAttribute("src") || "").includes("AlJGz8EVHDw")
      && (w.document.querySelector("#tpStrokeVideoFrame").getAttribute("src") || "").indexOf("start=") < 0
      && (txt(w, "#tpStrokeVideo") || "").includes("Video mẫu cách viết chữ ㅢ"));
    const svg = w.document.querySelector('svg[aria-label="Thứ tự nét chữ ㅢ"]');
    check("E7 SVG thu tu net cua ㅢ co dung 2 path", svg && svg.querySelectorAll("path").length === 2, svg ? svg.querySelectorAll("path").length : "no svg");
  }

  /* ============ F: text nguoi dung thay ============ */
  console.log("\n== F: text nguoi dung thay ==");
  {
    const { w } = loadWindow();
    w.eval("state.track='zh'; go('practice')");
    /* SUA 13/12 v300 N4: the Viet chu #zhStrokeCard o cum G3 bi park luc mo tab — mo cum truoc roi moi doc. */
    (function () { var c = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
    check("F1 card Viet chu ZH ghi '3.077 chữ — 3.076 chữ có sơ đồ thứ tự nét (2.119 chữ có video mẫu; 957 chữ chưa có video mẫu; chữ 〇 không có nét nên không có sơ đồ/video)' (SUA 30/12 v328: 2.121->3.077, 2.120->3.076, 1 chu chua co video->957 chu) (SUA 05/12 v284 v284-18; SUA 26/12: 2117->2121, 2115->2120, 2109->2119, 6 chu->1 chu 之)",
      (txt(w, "#zhStrokeCard") || "").includes("3.077 chữ — 3.076 chữ có sơ đồ thứ tự nét (2.119 chữ có video mẫu; 957 chữ chưa có video mẫu; chữ 〇 không có nét nên không có sơ đồ/video)"));
    w.eval("state.track='tp'; go('practice')");
    /* SUA 13/12 v300 N4: the Viet chu #tpStrokeCard o cum G3 bi park — mo cum truoc roi moi doc. */
    (function () { var c = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
    check("F2 card Viet chu TP ghi '49/65 mục có video mẫu' (SUA v268 V21; SUA 26/12 v320 GĐ4-C: 45->47 do +국/잎; SUA v334 audit de-thi-that: 47->49 do +밖/읊)",
      (txt(w, "#tpStrokeCard") || "").includes("49/65 mục có video mẫu"));
  }

  console.log("\nTOTAL: " + total + " checks, " + fails + " FAIL");
  process.exit(fails ? 1 : 0);
})();