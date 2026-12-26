// test_v307_video_replace.js — probe đích danh v307: thay 2 video chết.
// (1) ATFJO7WDYuI (oEmbed 403) -> O40jUwWcCiQ, cùng kênh Zhuzhu Chinese, HSK 1–2, tuyển tập 2 giờ.
// (2) PDE5BwIKR1w (oEmbed 404, kênh Ms Hoa TOEIC Official đã bị YouTube chấm dứt)
//     -> qVp_YiFzxTA: KHÔI PHỤC video gốc trước v286 (Ms Thắm TOEIC, Part 6, 2026).
//     SUA 20/12/2026: qVp_YiFzxTA chết/private (oEmbed 403) -> thay bằng 0KlC00h5x98
//     "Mẹo thi Part 6" (Tiếng Anh Mỗi Ngày) theo quyết Linh 20/12.
//     SUA 25/12/2026: 0KlC00h5x98 nội dung không kiểm được (không phụ đề, 429) ->
//     thay bằng CẢ 2 video IIG (Linh 21:11 25/12 "lấy cả 2 luôn đi"): tc-w11 =
//     tJfFUEiBT8w (chiến thuật Part 6) + tc-w17 mới = oEmzTPz4wfQ (cấu trúc Part 6).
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

// ---------- 3. tc-w11: bản ghi thay thế 25/12 (video cũ 0KlC00h5x98 nội dung không kiểm được) ----------
const w11 = get("(function(){ var hit=null; VIDEO_NEW.forEach(function(v){ if(v && v.key==='tc-w11') hit=v; }); return hit; })()");
check("tc-w11 ton tai trong VIDEO_NEW", !!w11, JSON.stringify(w11));
check("tc-w11 id = tJfFUEiBT8w", w11 && w11.id === "tJfFUEiBT8w", w11 && w11.id);
check("tc-w11 title dung", w11 && w11.title === "TOEIC Reading Part 6: Text Completion - Điền câu vào chỗ trống | IIG Việt Nam", w11 && w11.title);
check("tc-w11 channel = IIG Vietnam", w11 && w11.channel === "IIG Vietnam", w11 && w11.channel);
check("tc-w11 lang/level/verify giu nguyen", w11 && w11.lang === "Dạy bằng tiếng Việt" && w11.level === "TOEIC · Đọc" && w11.verify === "B", w11 && (w11.lang + " / " + w11.level + " / " + w11.verify));
check("tc-w11 note chien thuat Part 6 dung", w11 && w11.note === "Chiến thuật Part 6 (Text Completion) bằng tiếng Việt: 3 bước xác định mục đích văn bản, tìm mối liên hệ giữa các câu, đọc hiểu các phương án; ví dụ memo bảo tàng. Đã kiểm 25/12/2026 (phụ đề tiếng Việt 96 dòng).", w11 && w11.note);

// ---------- 3b. tc-w17: bản ghi mới 25/12 (video IIG thứ 2, cấu trúc Part 6) ----------
const w17 = get("(function(){ var hit=null; VIDEO_NEW.forEach(function(v){ if(v && v.key==='tc-w17') hit=v; }); return hit; })()");
check("tc-w17 ton tai trong VIDEO_NEW", !!w17, JSON.stringify(w17));
check("tc-w17 id = oEmzTPz4wfQ", w17 && w17.id === "oEmzTPz4wfQ", w17 && w17.id);
check("tc-w17 title dung", w17 && w17.title === "TOEIC Reading Part 6: Cấu trúc đề thi và cách làm bài hiệu quả | Khóa học TOEIC Online IIG Việt Nam", w17 && w17.title);
check("tc-w17 channel = IIG Vietnam", w17 && w17.channel === "IIG Vietnam", w17 && w17.channel);
check("tc-w17 lang/level/verify dung", w17 && w17.lang === "Dạy bằng tiếng Việt" && w17.level === "TOEIC · Đọc" && w17.verify === "B", w17 && (w17.lang + " / " + w17.level + " / " + w17.verify));
check("tc-w17 note cau truc Part 6 dung", w17 && w17.note === "Cấu trúc Part 6 (16 câu, 131–146, 4 văn bản) và cách làm bài hiệu quả bằng tiếng Việt. Đã kiểm 25/12/2026 (phụ đề tiếng Việt 125 dòng).", w17 && w17.note);

// ---------- 3c. tcStrategy:2 render cả 2 video; TC_STRATEGY Part 6 trỏ cả 2 ----------
const s2 = get("GRAMMAR_VIDEOS['tcStrategy:2']");
check("tcStrategy:2 co videos [2 video IIG]", s2 && s2.videos && s2.videos.length === 2, JSON.stringify(s2 && s2.videos && s2.videos.map(function(x){return x.id;})));
check("tcStrategy:2 videos[0] = tJfFUEiBT8w", s2 && s2.videos && s2.videos[0] && s2.videos[0].id === "tJfFUEiBT8w", s2 && s2.videos && s2.videos[0] && s2.videos[0].id);
check("tcStrategy:2 videos[1] = oEmzTPz4wfQ", s2 && s2.videos && s2.videos[1] && s2.videos[1].id === "oEmzTPz4wfQ", s2 && s2.videos && s2.videos[1] && s2.videos[1].id);
check("tcStrategy:2 id goc = tJfFUEiBT8w (giong tc-w11)", s2 && s2.id === "tJfFUEiBT8w", s2 && s2.id);
const strat6 = get("(function(){ var hit=null; TC_STRATEGY.forEach(function(s){ if(s && s.part===6) hit=s; }); return hit; })()");
check("TC_STRATEGY Part 6 video = tc-w11, tc-w17", strat6 && strat6.video === "tc-w11, tc-w17", strat6 && strat6.video);
const slot2 = get("videoSlotHTML('tcStrategy:2')");
check("tcStrategy:2 render ca 2 video (embed tJf + oEm)", typeof slot2 === "string" && slot2.includes("tJfFUEiBT8w") && slot2.includes("oEmzTPz4wfQ"), String(slot2).slice(0, 200));

// ---------- 3d. tp-w3: 2 video YouTube Khong cong khai 26/12 (co Thanh Nguyen, Q1-2 + Q3-4; Linh quyet 22:45 25/12 doi tu self-host sang YouTube Unlisted thay vi R2/GitHub — R2 can the, da bo) ----------
// Video cu mk4yKgIVBds (YouTube, hoi thoai Han) da go. Q3-4 la de thi that ky 35 — DUOC DUNG
// vi Linh go lenh cam de thi that 22:02 25/12 (uu tien de thi that 22:04 25/12).
// 2 video da len kenh Hai Linh Nguyen dang Khong cong khai, da kiem oEmbed 26/12/2026:
// Q1-2 = 3H4xg_0nPQ4, Q3-4 = VL5KW1WO0uM.
check("mk4yKgIVBds = 0 trong content-new.js", (cnSrc.match(/mk4yKgIVBds/g) || []).length === 0);
check("hoctieng-video = 0 trong content-new.js (khong con self-host)", (cnSrc.match(/hoctieng-video/g) || []).length === 0);
const tp3 = get("(function(){ var hit=null; VIDEO_NEW.forEach(function(v){ if(v && v.key==='tp-w3') hit=v; }); return hit; })()");
check("tp-w3 ton tai trong VIDEO_NEW", !!tp3, JSON.stringify(tp3));
check("tp-w3 id = 3H4xg_0nPQ4 (video chinh Q1-2)", tp3 && tp3.id === "3H4xg_0nPQ4", tp3 && JSON.stringify(tp3.id));
check("tp-w3 title dung", tp3 && tp3.title === "Luyện nghe TOPIK I — câu 1–2 và câu 3–4 (cô Thanh Nguyên giảng bằng tiếng Việt)", tp3 && tp3.title);
check("tp-w3 channel = Hai Linh Nguyen (SUA 26/12 v320: 2 video tp-w3 da tai lai len kenh Linh dang Khong cong khai, Linh quyet 22:45 25/12, oEmbed da kiem — channel cu 'Thanh Nguyên (Tiếng Hàn Thú Vị)' khong con dung)", tp3 && tp3.channel === "Hải Linh Nguyễn", tp3 && tp3.channel);
check("tp-w3 lang/level/verify dung", tp3 && tp3.lang === "Dạy bằng tiếng Việt" && tp3.level === "TOPIK I · Nghe" && tp3.verify === "B", tp3 && (tp3.lang + " / " + tp3.level + " / " + tp3.verify));
check("tp-w3 note ghi ro Q1-2 + Q3-4 de that ky 35 + YouTube Khong cong khai", tp3 && String(tp3.note).includes("câu 1–2 (5:38") && String(tp3.note).includes("câu 3–4 (2:53, câu hỏi đề thi thật kỳ 35)") && String(tp3.note).includes("Không công khai"), tp3 && tp3.note);
check("tp-w3 co videos [2 video YouTube]", tp3 && tp3.videos && tp3.videos.length === 2, JSON.stringify(tp3 && tp3.videos));
check("tp-w3 videos[0] = Q1-2 YouTube 3H4xg_0nPQ4", tp3 && tp3.videos && tp3.videos[0] && tp3.videos[0].id === "3H4xg_0nPQ4" && String(tp3.videos[0].label).includes("Câu 1–2") && !tp3.videos[0].mp4, tp3 && JSON.stringify(tp3.videos && tp3.videos[0]));
check("tp-w3 videos[1] = Q3-4 YouTube VL5KW1WO0uM", tp3 && tp3.videos && tp3.videos[1] && tp3.videos[1].id === "VL5KW1WO0uM" && String(tp3.videos[1].label).includes("Câu 3–4") && !tp3.videos[1].mp4, tp3 && JSON.stringify(tp3.videos && tp3.videos[1]));
const tp3html = get("(function(){ var h=null; VIDEO_NEW.forEach(function(v){ if(v&&v.key==='tp-w3') h=v; }); return videoNewDetailHTML(h); })()");
check("tp-w3 render: co data-vid Q1-2 + Q3-4", typeof tp3html === "string" && tp3html.includes('data-vid="3H4xg_0nPQ4"') && tp3html.includes('data-vid="VL5KW1WO0uM"'), String(tp3html).slice(0, 300));
check("tp-w3 render: co thumbnail i.ytimg.com Q1-2 + Q3-4", typeof tp3html === "string" && tp3html.includes("i.ytimg.com/vi/3H4xg_0nPQ4/hqdefault.jpg") && tp3html.includes("i.ytimg.com/vi/VL5KW1WO0uM/hqdefault.jpg"), String(tp3html).slice(0, 300));
check("tp-w3 render: co nhan Cau 1-2 + Cau 3-4, khong data-mp4, khong youtube-nocookie (lazy), khong mk4yKgIVBds", typeof tp3html === "string" && tp3html.includes("Câu 1–2 (5:38)") && tp3html.includes("Câu 3–4 (2:53)") && !tp3html.includes("data-mp4") && !tp3html.includes("youtube-nocookie") && !tp3html.includes("mk4yKgIVBds"), String(tp3html).slice(0, 300));

// ---------- 4. Render ----------
const slotHtml = get("videoSlotLazyHTML('zhPractice:listenExtra6')");
check("listenExtra6 render lazy: data-vid O40jUwWcCiQ", typeof slotHtml === "string" && slotHtml.includes('data-vid="O40jUwWcCiQ"'), String(slotHtml).slice(0, 200));
check("listenExtra6 render lazy: anh dai dien ytimg O40", typeof slotHtml === "string" && slotHtml.includes("i.ytimg.com/vi/O40jUwWcCiQ/hqdefault.jpg"), String(slotHtml).slice(0, 200));
check("listenExtra6 render lazy: khong co 'Sap co' / chua co video", typeof slotHtml === "string" && !slotHtml.includes("chưa có video cho trạm này"), String(slotHtml).slice(0, 200));
const found = get("myLinkFindVideo('tJfFUEiBT8w')");
check("myLinkFindVideo('tJfFUEiBT8w') tim duoc tc-w11", found && found.key === "tc-w11", JSON.stringify(found));
const found17 = get("myLinkFindVideo('oEmzTPz4wfQ')");
check("myLinkFindVideo('oEmzTPz4wfQ') tim duoc tc-w17", found17 && found17.key === "tc-w17", JSON.stringify(found17));
const parse = get("parseListenUrl('https://www.youtube.com/watch?v=tJfFUEiBT8w')");
check("parseListenUrl tJf -> youtube videoId tJf", parse && parse.kind === "youtube" && parse.videoId === "tJfFUEiBT8w", JSON.stringify(parse));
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
Promise.all([oembed("O40jUwWcCiQ"), oembed("tJfFUEiBT8w"), oembed("oEmzTPz4wfQ")]).then((rs) => {
  rs.forEach((r) => {
    check("oEmbed 200 " + r.id, r.http === 200, JSON.stringify(r));
  });
  console.log("TONG " + total + " PASS " + (total - fails) + " FAIL " + fails);
  process.exit(fails ? 1 : 0);
});
