/* Test dot 2 (27/10/2026) + SUA v107 (07/11/2026): cong the Trung pronounce v5.
   - callPronounce / mrCallPronounce gui kem language + referencePinyin.
   - v107: diem AI zh KHONG khoa the nua — buoc 4 (Soi guong + ghi am) chi ghi
     nhan diem; dat 80 hay chua dat deu sang duoc buoc go pinyin; the chi xong
     khi go dung pinyin o buoc 5/5 (#zhNext chi mo sau khi go dung).
   - The Trung buoc 4: khong diem -> panel bao "Chưa có điểm AI", khong co
     nut Xong the, #zhNext khoa.
   - ZH_PRON zh 85 -> panel bao "trên mốc nội bộ 80" + co nut sang buoc go;
     50 -> panel bao "dưới mốc nội bộ 80" + "Điểm không khóa thẻ" + van co nut
     sang buoc go (diem thap khong khoa). (SUA 06/12 v285: "đã đạt chuẩn 80"/
     "chưa đạt 80" -> "trên/dưới mốc nội bộ 80".)
   - May chu cu (khong gradedLanguage) + da ghi am -> panel bao may chu
     "chưa phải bản mới", van sang buoc go duoc (da ghi am), #zhNext van khoa.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_zh_pron_gate.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" + fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" + fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8") + "\n" + inlines.join("\n"));
let fail = 0;
function check(name, cond, extra) {
  console.log((cond ? "PASS " : "FAIL ") + name + (extra !== undefined ? " | " + extra : ""));
  if (!cond) fail++;
}
function nextBtn() { return w.document.querySelector("#zhNext"); }
function nextOpen() { const b = nextBtn(); return !!(b && !b.disabled && (b.className || "").includes("btn-primary")); }
function hasFinish() { return !!w.document.querySelector("#zhMultiFinish"); }
function panelText() { const el = w.document.querySelector("#zhMulti"); return el ? el.textContent : ""; }

(async () => {
  // Stub supabase + fetch de bat body request cua callPronounce.
  const captured = [];
  w.__supabaseReady = Promise.resolve({ auth: { getSession: () => Promise.resolve({ data: { session: { access_token: "tok-test" } } }) } });
  w.fetch = function (url, opts) {
    captured.push({ url: String(url), body: JSON.parse(opts.body) });
    return Promise.resolve({ ok: true, json: () => Promise.resolve({ score: 90, transcript: "你好", words: [{ word: "你", ok: true }, { word: "好", ok: true }], issues: [], toneIssues: [], gradedLanguage: "zh" }) });
  };
  const r1 = await w.callPronounce("AAAA", "audio/webm", "你好", { language: "zh", referencePinyin: "Nǐ hǎo" });
  check("G1 callPronounce gui language zh", captured[0] && captured[0].body.language === "zh", JSON.stringify(captured[0] && captured[0].body));
  check("G1 callPronounce gui referencePinyin", captured[0] && captured[0].body.referencePinyin === "Nǐ hǎo");
  check("G1 callPronounce doc duoc response v5", r1 && r1.gradedLanguage === "zh" && r1.score === 90);
  const r2 = await w.mrCallPronounce("AAAA", "audio/webm", "你好", { language: "zh", referencePinyin: "Nǐ hǎo" });
  check("G2 mrCallPronounce gui language zh", captured[1] && captured[1].body.language === "zh");
  check("G2 mrCallPronounce gui referencePinyin", captured[1] && captured[1].body.referencePinyin === "Nǐ hǎo");
  check("G2 mrCallPronounce doc duoc response v5", r2 && r2.gradedLanguage === "zh");

  // Mo the tu vung Trung bo khoi dong, dua len buoc 4 (Soi guong + ghi am, v107).
  w.eval("openLesson({type:'zhVocab', setKey:'starter'}); curLesson.vk.step = 3; render();");
  check("G3 khong diem: nut Xong the khoa (#zhNext)", !nextOpen());
  check("G3 khong diem (v113 G3 §4): panel KHONG tuyen bo diem nao (khong 'AI cham:', khong 'null%')", !panelText().includes("AI chấm:") && !panelText().includes("null%"));
  check("G3 khong diem: khong co nut Xong the", !hasFinish());

  // Diem AI zh 85 -> panel bao da dat 80 + co nut sang buoc go; the VAN chua xong
  // (chi xong khi go dung pinyin o buoc 5/5).
  w.eval("ZH_PRON['starter:0'] = {score: 85, gradedLanguage: 'zh', toneIssues: []}; render();");
  check("G4 diem 85: panel bao tren moc noi bo 80 (SUA 06/12 v285: 'đã đạt chuẩn 80' -> 'trên mốc nội bộ 80')", panelText().includes("AI chấm theo từ (ước lượng): 85%") && panelText().includes("trên mốc nội bộ 80"));
  check("G4 diem 85: co nut sang buoc go pinyin", !!w.document.querySelector("#zhPronNext"));
  check("G4 diem 85: #zhNext VAN khoa (chua go pinyin)", !nextOpen());
  check("G4 diem 85: khong co nut Xong the o buoc ghi am", !hasFinish());

  // Diem AI zh 50 -> panel bao chua dat 80 + diem khong khoa the; van sang buoc go duoc.
  w.eval("ZH_PRON['starter:0'] = {score: 50, gradedLanguage: 'zh', toneIssues: []}; render();");
  check("G5 diem 50: panel bao duoi moc noi bo 80 (SUA 06/12 v285: 'chưa đạt 80' -> 'dưới mốc nội bộ 80')", panelText().includes("AI chấm theo từ (ước lượng): 50%") && panelText().includes("dưới mốc nội bộ 80"));
  check("G5 diem 50 (v113 G3 §4): luat 'diem khong khoa the' doi ve Huong dan #guideVocab", htmlSrc.includes("80 là mức đủ tốt để đi tiếp, không khóa thẻ")); /* v125: cau huong dan buoc 4 viet lai (tang 1 SR nhi phan, 80 la muc du tot de di tiep, khong khoa the) — assert theo cau moi. */
  check("G5 diem 50: VAN co nut sang buoc go pinyin (diem thap khong khoa)", !!w.document.querySelector("#zhPronNext"));
  check("G5 diem 50: #zhNext khoa", !nextOpen());
  check("G5 diem 50: khong co nut Xong the", !hasFinish());

  // SUA 28/10 (L4) + v107: may chu cu (khong gradedLanguage) + da ghi am ->
  // panel bao may chu chua phai ban moi; da ghi am thi sang buoc go duoc,
  // #zhNext van khoa (chua go pinyin).
  w.eval("ZH_PRON['starter:0'] = {score: null, gradedLanguage: null}; curLesson.vk.pronRecorded = true; render();");
  check("G6 may chu cu + ghi am: #zhNext KHOA (chua go pinyin)", !nextOpen());
  check("G6 may chu cu + ghi am: khong co nut Xong the", !hasFinish());
  check("G6 may chu cu (v113 G3 §4): panel KHONG tuyen bo diem nao; thong bao may chu cu doi ve luong cham (htmlSrc)", !panelText().includes("AI chấm:") && !panelText().includes("null%") && htmlSrc.includes("Hàm chấm trên máy chủ chưa phải bản mới"));
  check("G6 may chu cu + ghi am: co nut sang buoc go pinyin", !!w.document.querySelector("#zhPronNext"));

  // May chu cu nhung chua ghi am -> #zhNext van khoa (khong lo hong tu qua).
  w.eval("curLesson.vk.pronRecorded = false; render();");
  check("G7 may chu cu chua ghi am: #zhNext khoa", !nextOpen());

  console.log(fail === 0 ? "ALL PASS" : fail + " FAIL");
  process.exit(fail === 0 ? 0 : 1);
})().catch((e) => { console.error("FAIL harness:", e); process.exit(1); });
