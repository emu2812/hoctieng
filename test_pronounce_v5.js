/* Test pronounce v5 (27/10/2026) bang Node type-stripping: nap that file
   supabase/functions/pronounce/index.ts voi Deno + fetch gia, goi handler
   nhu request that, khong can mang, khong can secret that.
   Kiem: nhanh "en" giu hanh vi v4; nhanh "zh" cham theo tung am tiet,
   thanh dieu la chieu rieng, toneIssues vo hieu bi loai; tra gradedLanguage.
   Chay: node test_pronounce_v5.js */
const path = require("path");

const ENV = {
  SUPABASE_URL: "https://test.supabase.co",
  SUPABASE_ANON_KEY: "test-anon",
  GEMINI_API_KEY: "test-gemini",
  GEMINI_MODEL: "gemini-3.5-flash",
};
let handler = null;
globalThis.Deno = {
  serve: (fn) => { handler = fn; },
  env: { get: (k) => ENV[k] },
};
const captured = [];
let modelQueue = [];
globalThis.fetch = async (url, opts) => {
  const u = String(url);
  if (u.includes("/auth/v1/user")) {
    return { ok: true, status: 200, json: async () => ({}), text: async () => "{}" };
  }
  if (u.includes("generativelanguage.googleapis.com")) {
    captured.push(JSON.parse(opts.body));
    const out = modelQueue.shift();
    return {
      ok: true,
      status: 200,
      json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(out) }] } }] }),
      text: async () => "",
    };
  }
  throw new Error("unexpected fetch " + u);
};

const audioB64 = Buffer.from("x".repeat(800)).toString("base64");
async function call(body) {
  const req = new Request("https://test.supabase.co/functions/v1/pronounce", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer test-jwt", apikey: "test-anon" },
    body: JSON.stringify(body),
  });
  const res = await handler(req);
  return { status: res.status, data: await res.json() };
}

let fail = 0;
function check(name, cond, extra) {
  console.log((cond ? "PASS " : "FAIL ") + name + (extra !== undefined ? " | " + extra : ""));
  if (!cond) fail++;
}

(async () => {
  await import(path.resolve("/home/hatch/workspace/luu-tru-web-cu/english-web-standalone/supabase/functions/pronounce/index.ts")); /* SUA 27/12 v321: duong dan doi theo thu muc luu-tru-web-cu (parent doi 27/12) */
  if (!handler) { console.log("FAIL: khong bat duoc Deno.serve handler"); process.exit(1); }

  // 1. EN mac dinh (khong gui language): giu hanh vi v4.
  modelQueue = [{ transcript: "hello world", issues: [] }];
  let r = await call({ audioBase64: audioB64, mimeType: "audio/webm", referenceText: "hello world" });
  check("V1 EN perfect score 100", r.data.score === 100, "score=" + r.data.score);
  check("V1 EN gradedLanguage en", r.data.gradedLanguage === "en");
  check("V1 EN prompt tieng Anh", captured[0].system_instruction.parts[0].text.includes("English words"));
  check("V1 EN schema khong co toneIssues", !("toneIssues" in captured[0].generationConfig.responseSchema.properties));

  // 2. EN mot tu sai that (there vs world): 50.
  modelQueue = [{ transcript: "hello there", issues: [{ word: "world", heard: "there", ipa: "wɜːld", sound: "w" }] }];
  r = await call({ audioBase64: audioB64, mimeType: "audio/webm", referenceText: "hello world" });
  check("V2 EN mot tu sai score 50", r.data.score === 50, "score=" + r.data.score);
  check("V2 EN words[1] khong ok", r.data.words[1].ok === false);
  check("V2 EN issue giu lai world", r.data.issues.length === 1 && r.data.issues[0].word === "world");

  // 3. language la -> ve en.
  modelQueue = [{ transcript: "bonjour", issues: [] }];
  r = await call({ audioBase64: audioB64, mimeType: "audio/webm", referenceText: "bonjour", language: "fr" });
  check("V3 language la ve en", r.data.gradedLanguage === "en" && captured[2].system_instruction.parts[0].text.includes("English words"));

  // 4. ZH hoan hao.
  modelQueue = [{ transcript: "你好", issues: [], toneIssues: [] }];
  r = await call({ audioBase64: audioB64, mimeType: "audio/webm", referenceText: "你好", language: "zh", referencePinyin: "Nǐ hǎo" });
  check("V4 ZH perfect score 100", r.data.score === 100, "score=" + r.data.score);
  check("V4 ZH gradedLanguage zh", r.data.gradedLanguage === "zh");
  check("V4 ZH words theo tung chu", r.data.words.length === 2 && r.data.words[0].word === "你" && r.data.words[1].word === "好" && r.data.words.every((w) => w.ok));
  check("V4 ZH prompt chu Han", captured[3].system_instruction.parts[0].text.includes("Chinese characters"));
  check("V4 ZH schema co toneIssues", "toneIssues" in captured[3].generationConfig.responseSchema.properties);
  check("V4 ZH gui referencePinyin cho model", captured[3].contents[0].parts[1].text.includes("Nǐ hǎo"));

  // 5. ZH sai thanh (chu dung, thanh sai o am tiet 2): 50, toneIssues giu lai.
  modelQueue = [{ transcript: "你好", issues: [], toneIssues: [{ index: 1, char: "好", pinyin: "hǎo", heardTone: 2 }] }];
  r = await call({ audioBase64: audioB64, mimeType: "audio/webm", referenceText: "你好", language: "zh", referencePinyin: "Nǐ hǎo" });
  check("V5 ZH sai thanh score 50", r.data.score === 50, "score=" + r.data.score);
  check("V5 ZH words[1] khong ok do thanh", r.data.words[1].ok === false && r.data.words[0].ok === true);
  check("V5 ZH toneIssues giu lai + pinyin chuan", r.data.toneIssues.length === 1 && r.data.toneIssues[0].heardTone === 2 && r.data.toneIssues[0].pinyin === "hǎo");

  // 6. ZH sai chu (好 -> 坏): 50, issue chu Han + ipa tu referencePinyin.
  modelQueue = [{ transcript: "你坏", issues: [{ word: "好", heard: "坏", ipa: "huài", sound: "tone 4" }], toneIssues: [] }];
  r = await call({ audioBase64: audioB64, mimeType: "audio/webm", referenceText: "你好", language: "zh", referencePinyin: "Nǐ hǎo" });
  check("V6 ZH sai chu score 50", r.data.score === 50, "score=" + r.data.score);
  check("V6 ZH issue giu chu 好 + ipa hǎo", r.data.issues.length === 1 && r.data.issues[0].word === "好" && r.data.issues[0].ipa === "hǎo");

  // 7. ZH toneIssues vo hieu bi loai (chi so vuot, chu khong khop): van 100.
  modelQueue = [{ transcript: "你好", issues: [], toneIssues: [{ index: 5, char: "好", pinyin: "hǎo", heardTone: 2 }, { index: 0, char: "错", pinyin: "cuò", heardTone: 4 }] }];
  r = await call({ audioBase64: audioB64, mimeType: "audio/webm", referenceText: "你好", language: "zh", referencePinyin: "Nǐ hǎo" });
  check("V7 ZH toneIssues vo hieu bi loai", r.data.score === 100 && r.data.toneIssues.length === 0, "score=" + r.data.score);

  // 8. ZH khong co chu Han trong reference -> 400.
  modelQueue = [{ transcript: "hello", issues: [], toneIssues: [] }];
  r = await call({ audioBase64: audioB64, mimeType: "audio/webm", referenceText: "hello", language: "zh" });
  check("V8 ZH reference khong co chu Han -> 400", r.status === 400 && r.data.error === "missing_reference", "status=" + r.status);

  console.log(fail === 0 ? "ALL PASS" : fail + " FAIL");
  process.exit(fail === 0 ? 0 : 1);
})().catch((e) => { console.error("FAIL harness:", e); process.exit(1); });
