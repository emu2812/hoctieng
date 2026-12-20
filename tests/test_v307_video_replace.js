// test_v307_video_replace.js — probe đích danh v307: thay 2 video chết.
// (1) ATFJO7WDYuI (oEmbed 403) -> O40jUwWcCiQ, cùng kênh Zhuzhu Chinese, HSK 1–2, tuyển tập 2 giờ.
// (2) PDE5BwIKR1w (oEmbed 404, kênh Ms Hoa TOEIC Official đã bị YouTube chấm dứt)
//     -> qVp_YiFzxTA: KHÔI PHỤC video gốc trước v286 (Ms Thắm TOEIC, Part 6, 2026).
//     SUA 20/12/2026: qVp_YiFzxTA chết/private (oEmbed 403) -> thay bằng 0KlC00h5x98
//     "Mẹo thi Part 6" (Tiếng Anh Mỗi Ngày) theo quyết Linh 20/12.
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v307_video_replace.js
// tại ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const https = require("https");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };

// ---------- 1. ID cũ = 0 trong file live ----------
check("ATFJO7WDYuI = 0 trong content-new.js", (cnSrc.match(/ATFJO7WDYuI/g) || []).length === 0);
check("ATFJO7WDYuI = 0 trong content.js", (contentSrc.match(/ATFJO7WDYuI/g) || []).length === 0);
check("PDE5BwIKR1w = 0 trong content-new.js", (cnSrc.match(/PDE5BwIKR1w/g) || []).length === 0);
check("PDE5BwIKR1w = 0 trong content.js", (contentSrc.match(/PDE5BwIKR1w/g) || []).length === 0);

// ---------- 2. listenExtra6: bản ghi mới ----------
const le6 = get("GRAMMAR_VIDEOS['zhPractice:listenExtra6']");
check("listenExtra6 ton tai", !!le6, JSON.stringify(le6));
check("listenExtra6 id = O40jUwWcCiQ", le6 && le6.id === "O40jUwWcCiQ", le6 && le6.id);
check("listenExtra6 title dung", le6 && le6.title === "2-Hour All-in-One Everyday Chinese: 52 Essential Conversations (HSK 1–2)", le6 && le6.title);
check("listenExtra6 channel = Zhuzhu Chinese (cung kenh video cu)", le6 && le6.channel === "Zhuzhu Chinese", le6 && le6.channel);
check("listenExtra6 note ghi 52 hoi thoai", le6 && String(le6.note).includes("52 hội thoại"), le6 && le6.note);

// ---------- 3. tc-w11: bản ghi thay thế 20/12 (video cũ qVp_YiFzxTA chết/private) ----------
const w11 = get("(function(){ var hit=null; VIDEO_NEW.forEach(function(v){ if(v && v.key==='tc-w11') hit=v; }); return hit; })()");
check("tc-w11 ton tai trong VIDEO_NEW", !!w11, JSON.stringify(w11));
check("tc-w11 id = 0KlC00h5x98", w11 && w11.id === "0KlC00h5x98", w11 && w11.id);
check("tc-w11 title dung", w11 && w11.title === "Mẹo thi Part 6", w11 && w11.title);
check("tc-w11 channel = Tiếng Anh Mỗi Ngày", w11 && w11.channel === "Tiếng Anh Mỗi Ngày", w11 && w11.channel);
check("tc-w11 lang/level/verify giu nguyen", w11 && w11.lang === "Dạy bằng tiếng Việt" && w11.level === "TOEIC · Đọc" && w11.verify === "B", w11 && (w11.lang + " / " + w11.level + " / " + w11.verify));
check("tc-w11 note meo Part 6 dung", w11 && w11.note === "Mẹo làm bài TOEIC Reading Part 6: nhận diện manh mối, chọn đáp án nhanh, tránh bẫy thường gặp; dạy bằng tiếng Việt.", w11 && w11.note);

// ---------- 4. Render ----------
const slotHtml = get("videoSlotLazyHTML('zhPractice:listenExtra6')");
check("listenExtra6 render lazy: data-vid O40jUwWcCiQ", typeof slotHtml === "string" && slotHtml.includes('data-vid="O40jUwWcCiQ"'), String(slotHtml).slice(0, 200));
check("listenExtra6 render lazy: anh dai dien ytimg O40", typeof slotHtml === "string" && slotHtml.includes("i.ytimg.com/vi/O40jUwWcCiQ/hqdefault.jpg"), String(slotHtml).slice(0, 200));
check("listenExtra6 render lazy: khong co 'Sap co' / chua co video", typeof slotHtml === "string" && !slotHtml.includes("chưa có video cho trạm này"), String(slotHtml).slice(0, 200));
const found = get("myLinkFindVideo('0KlC00h5x98')");
check("myLinkFindVideo('0KlC00h5x98') tim duoc tc-w11", found && found.key === "tc-w11", JSON.stringify(found));
const parse = get("parseListenUrl('https://www.youtube.com/watch?v=0KlC00h5x98')");
check("parseListenUrl 0Kl -> youtube videoId 0Kl", parse && parse.kind === "youtube" && parse.videoId === "0KlC00h5x98", JSON.stringify(parse));
const parse2 = get("parseListenUrl('https://www.youtube.com/watch?v=O40jUwWcCiQ')");
check("parseListenUrl O40 -> youtube videoId O40", parse2 && parse2.kind === "youtube" && parse2.videoId === "O40jUwWcCiQ", JSON.stringify(parse2));

// ---------- 5. oEmbed thật (mạng) ----------
function oembed(id) {
  return new Promise((resolve) => {
    const req = https.get("https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=" + id + "&format=json", { timeout: 15000 }, (res) => {
      let d = "";
      res.on("data", (c) => { d += c; });
      res.on("end", () => { try { const j = JSON.parse(d); resolve({ id, http: res.statusCode, title: j.title, author: j.author_name }); } catch (e) { resolve({ id, http: res.statusCode, err: "parse" }); } });
    });
    req.on("error", (e) => resolve({ id, http: 0, err: String(e.message) }));
    req.on("timeout", () => { req.destroy(); resolve({ id, http: 0, err: "timeout" }); });
  });
}
Promise.all([oembed("O40jUwWcCiQ"), oembed("0KlC00h5x98")]).then((rs) => {
  rs.forEach((r) => {
    check("oEmbed 200 " + r.id, r.http === 200, JSON.stringify(r));
  });
  console.log("TONG " + total + " PASS " + (total - fails) + " FAIL " + fails);
  process.exit(fails ? 1 : 0);
});
