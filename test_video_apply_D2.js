// Test dot gan video D2 (29/10/2026): CHI 24 khoa episode thay, 16 khoa giu nguyen.
// SUA 29/10 dot D3: 7 khoa trong danh sach giu nguyen da thay video moi
// (kiem chung trong test_video_apply_D3.js), con 9 khoa giu nguyen.
// Nguyen tac: khop CHU DE CHUNG (nhu dot 1); 3 khoa song ngu khong nhan "Day bang tieng Viet".
// Chay: NODE_PATH=... node test_video_apply_D2.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
function loadWindow(contentNewPath) {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
    fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
    fs.readFileSync(contentNewPath, "utf8") + "\n" + inlines);
  return w;
}
const w = loadWindow(DIR + "/content-new.js");
const cur = w.eval("GRAMMAR_VIDEOS");
const curKeys = Object.keys(cur);
check("D2 GRAMMAR_VIDEOS van 192 khoa (SUA 26/12 v320 lan 2: 190->192 do +2 tpGram:281/298 video phuong ngu moi); SUA 19/12 v308: 185->190, Dot A +5 khoa: 3 tcStrategy:0/1/2 moi A1a + 2 pronAdv:wouldYou/been khoi phuc A5; SUA 10/12 v290 W2 DU-C-09: 186->185 do xoa listenLongEp:7 video chet 403) (SUA 07/12 v286: 192->186 do 6 key pronAdv da xoa co chu y, T2 P11)", curKeys.length === 192, "cur=" + curKeys.length);

// 24 khoa thay: [id, kenh, start, end]
const exp = {
  "speakEp:13": ["1D-hkbXKprE", "KISS English Center", 0, 798],
  "speakEp:11": ["KgDK8m94rRI", "KISS English Center", 0, 1211],
  "speakEp:57": ["CFFAHfcbKFQ", "KISS English Center", 0, 2344],
  "speakEp:72": ["mV3vDcHKs2w", "Học Tiếng Anh cùng Uspeak English", 0, 1653],
  "speakEp:90": ["eRWTRUcwb0Y", "Tiếng Anh cho người Việt", 0, 989],
  "speakEp:77": ["eRWTRUcwb0Y", "Tiếng Anh cho người Việt", 0, 989],
  "speakEp:110": ["zQuIjnzk42c", "KISS English Center", 0, 2208],
  "speakEp:120": ["EiKneOe2b7A", "IELTS Fighter", 0, 968],
  "speakEp:49": ["YjTcHGnS1sI", "Khánh Vy OFFICIAL", 0, 716],
  "speakEp:26": ["t1YzDbnAPwY", "KISS English Center", 0, 1638], /* SUA 02/01 v341: end 1936 -> 1638, thoi luong that 1638s */
  "speakEp:76": ["t1YzDbnAPwY", "KISS English Center", 0, 1638], /* SUA 02/01 v341: end 1936 -> 1638, thoi luong that 1638s */
  "readEp:102": ["VYdMmvhXyoo", "Uspeak English", 0, 405],
  "readEp:10": ["5su0IsfOaqc", "The IELTS Workshop", 0, 486],
  "readEp:51": ["5su0IsfOaqc", "The IELTS Workshop", 0, 486],
  "readEp:103": ["FjQAAUTrR0g", "KISS English Center", 0, 1110],
  "readEp:0": ["AbQpMPxNTrA", "Uspeak English", 0, 606],
  "readEp:20": ["Y-IcsB5Qhjs", "Tran Tran", 0, 243],
  "readEp:114": ["I4r6Iu9e2s8", "Uspeak English", 0, 539],
  "readEp:30": ["zQuIjnzk42c", "KISS English Center", 0, 2208],
  "readEp:110": ["oud8-tYTJwE", "KISS English Center", 0, 2665],
  "listenLongEp:59": ["ULyT4Q5IdMU", "IELTS Fighter", 0, 1020],
  "speakEp:12": ["EGNa0Oi3itw", "Học Tiếng Anh Langmaster", 0, 511],
  "speakEp:112": ["ZNQVMmJCkzA", "Langmaster", 0, 460],
  "speakEp:45": ["_7Bva2ha-xw", "Ms Hoa Giao Tiếp", 0, 361],
};
const viet21 = Object.keys(exp).filter(k => !["speakEp:12", "speakEp:112", "speakEp:45"].includes(k));
const biling3 = ["speakEp:12", "speakEp:112", "speakEp:45"];
Object.entries(exp).forEach(([k, [id, ch, s, e]]) => {
  const v = cur[k];
  check("D2 " + k + " dung ID/kenh/doan", v && v.id === id && v.channel === ch && v.start === s && v.end === e, JSON.stringify(v));
});
viet21.forEach(k => {
  const v = cur[k];
  check("D2 " + k + " note giang tieng Viet + khop chu de chung + co CỜ", v && v.note.includes("Dạy bằng tiếng Việt") && v.note.includes("khớp chủ đề chung") && v.note.includes("CỜ"), v && v.note.slice(0, 100));
});
biling3.forEach(k => {
  const v = cur[k];
  check("D2 " + k + " song ngu KHONG nhan giang tieng Viet day du", v && v.note.includes("Song ngữ chú thích") && v.note.includes("CỜ") && !v.note.startsWith("Dạy bằng tiếng Việt"), v && v.note.slice(0, 100));
});
// Co rieng tung khoa (muc khop hep hon chu de chung)
const lim = {
  "speakEp:11": "KHÔNG bao quát hạnh phúc",
  "speakEp:110": "không riêng công việc tương lai",
  "speakEp:120": "không riêng đạo đức khoa học",
  "speakEp:49": "không riêng thành phố tương lai",
  "speakEp:26": "không riêng giao thông tương lai",
  "speakEp:76": "không riêng việc giữ ô tô",
  "readEp:102": "không riêng quầy ăn sáng",
  "readEp:103": "không riêng gia đình ăn tối",
  "readEp:0": "không riêng nông nghiệp đô thị",
  "readEp:20": "kênh nhỏ (391 đăng ký)",
  "readEp:114": "không riêng thuật toán",
  "readEp:30": "không riêng chính sách làm việc linh hoạt",
  "readEp:110": "không riêng thời trang nhanh",
  "listenLongEp:59": "không riêng biến đổi khí hậu",
  "speakEp:45": "chưa chứng minh được đoạn giảng bằng tiếng Việt",
};
Object.entries(lim).forEach(([k, frag]) => {
  const v = cur[k];
  check("D2 " + k + " note ghi gioi han: " + frag, v && v.note.includes(frag), v && v.note.slice(0, 160));
});

// Slot render 24 khoa
function slotOk(key, id, s, e) {
  const slot = w.eval("videoSlotHTML(" + JSON.stringify(key) + ")");
  return slot.includes("youtube-nocookie.com/embed/" + id) && slot.includes("start=" + s) && slot.includes("end=" + e) && !slot.includes("watch?v=");
}
Object.entries(exp).forEach(([k, [id, , s, e]]) => {
  check("D2 slot " + k + " render dung ID/doan/nocookie", slotOk(k, id, s, e));
});

// Cap dung chung video phai giong het ID/start/end
[["speakEp:90", "speakEp:77"], ["speakEp:110", "readEp:30"], ["speakEp:26", "speakEp:76"], ["readEp:10", "readEp:51"], ["listenLongEp:59", "speakEp:10"]].forEach(([a, b]) => {
  const va = cur[a], vb = cur[b];
  check("D2 dung chung " + a + " = " + b, !!va && !!vb && va.id === vb.id && va.start === vb.start && va.end === vb.end, JSON.stringify(va) + " vs " + JSON.stringify(vb));
});

// ID cu = 0, ID cam = 0 (ca 2 file)
const jsText = fs.readFileSync(DIR + "/content-new.js", "utf8");
const htmlText = fs.readFileSync(DIR + "/index.html", "utf8");
["l1DLZhZXsw0", "uxtXEuK05-w", "JjESWHykTJQ", "aOiuSsnWEik", "h_pvijqmolQ", "oviVRMuVgAs", "s1HxJVusR2w", "obpKWRcXezA", "GUGtU7Ii1yk", "YY1mN_ibteU", "bJq9kPc_-tw", "C830bmzNjDc", "fi3uJy8KsUU", "MmODCOXX_2c", "-idY8F7LOSE", "XMfNMnH8KyQ", "fGeQH4_lH3Q", "KNhwmHq1asM", "8E8DQnmd4zs", "3-icphihD6Y", "Dfc3ZqVwrNc", "Mqnlb_yj3bY", "iMcP-ZydB6s", "O3tp5Y9lH88"].forEach(id => {
  check("D2 ID cu " + id + " = 0 ca 2 file", !jsText.includes(id) && !htmlText.includes(id));
});
["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"].forEach(id => {
  check("D2 ID cam/loai " + id + " = 0 ca 2 file", !jsText.includes(id) && !htmlText.includes(id));
});

// 0 khoa giu nguyen (SUA 29/10 dot D3bC3: 9 khoa cuoi da thay, xem test_video_apply_D3bC3.js)
// + title 24 khoa thay: SUA 29/10 dot title-sync D — title BBC cu duoc doi sang
// tieu de bai hoc tieng Viet (theo tien le E3/D3bC3), ID/kenh/doan/note giu nguyen
const wOld = loadWindow(BASE + "/ielts-push-check/content-new-pre-videoD2-20261029.js");
const old = wOld.eval("GRAMMAR_VIDEOS");
const kept = []; // SUA 29/10 dot D3bC3: 9 khoa cuoi da thay
let keptOk = true, keptBad = [];
kept.forEach(k => {
  const a = old[k], b = cur[k];
  if (!a || !b || a.id !== b.id || a.start !== b.start || a.end !== b.end) { keptOk = false; keptBad.push(k); }
});
check("D2 0 khoa giu nguyen (SUA 29/10 dot D3bC3: 9 khoa cuoi da thay)", keptOk, "lech: " + JSON.stringify(keptBad));
const newTitlesD2 = {
  "speakEp:13": "Từ vựng thời tiết", "speakEp:11": "Từ vựng về thành công",
  "speakEp:57": "Cảm xúc và kỷ niệm vui", "speakEp:72": "Mô tả món phở",
  "speakEp:90": "Từ vựng về đọc sách", "speakEp:77": "Từ vựng về đọc sách",
  "speakEp:110": "Từ vựng nghề nghiệp và công việc", "speakEp:120": "Từ vựng khoa học và công nghệ",
  "speakEp:49": "Từ vựng về nhà cửa", "speakEp:26": "Từ vựng về giao thông",
  "speakEp:76": "Từ vựng về giao thông", "readEp:102": "Từ vựng về bữa sáng",
  "readEp:10": "Sô-cô-la", "readEp:51": "Sô-cô-la",
  "readEp:103": "Từ vựng về gia đình", "readEp:0": "Nông nghiệp",
  "readEp:20": "Thiên nhiên", "readEp:114": "Công nghệ và phát minh",
  "readEp:30": "Từ vựng nghề nghiệp và công việc", "readEp:110": "Từ vựng về quần áo",
  "listenLongEp:59": "Từ vựng về môi trường", "speakEp:12": "Âm nhạc",
  "speakEp:112": "Mạng xã hội", "speakEp:45": "Trà và cà phê",
};
let titleOk = true, titleBad = [];
Object.keys(exp).forEach(k => {
  if (!cur[k] || cur[k].title !== newTitlesD2[k] || !old[k] || old[k].title === cur[k].title) { titleOk = false; titleBad.push(k); }
});
check("D2 title 24 khoa thay = tieu de bai hoc tieng Viet (SUA 29/10 dot title-sync D) vs pre-D2", titleOk, "lech: " + JSON.stringify(titleBad));
const changed = curKeys.filter(k => {
  const a = old[k], b = cur[k];
  return !a || a.id !== b.id || a.start !== b.start || a.end !== b.end;
});
check("D2 chi dung 76 khoa thay trong GRAMMAR_VIDEOS (24 D2 + 7 D3 + 22 E3 + 12 D3bC3 + 1 E08 v266 gramOld:18 + 1 v307 listenExtra6 + 3 A1a tcStrategy:0/1/2 + 2 A5 pronAdv:wouldYou/been + 2 v320 lan 2 tpGram:281/298 + 1 A3g3 pronAdv:stress + 1 v341 gramOld:44) (SUA 10/12 v290 W2 DU-C-09: 67->66 do xoa listenLongEp:7 video chet 403) (SUA 19/12 v307: 66->67 do listenExtra6 doi ID) (SUA 29/10 dot D3bC3) (SUA 19/12 v308: Dot A +5 khoa: 3 tcStrategy moi A1a + 2 pronAdv khoi phuc A5): 67->72 do Dot A +5 khoa) vs pre-D2; SUA 30/12 v330 A3g3: 74->75 do pronAdv:stress doi ID iAUm827SuVw -> NKLV3J051Sg (video cu bi YouTube go); SUA 02/01 v341: 75->76 do gramOld:44 end 1297 -> 999.6", changed.length === 76 && changed.includes("gramOld:44") && changed.includes("pronAdv:stress") && Object.keys(exp).every(k => changed.includes(k)) && ["readEp:112", "readEp:69", "readEp:21", "readEp:17", "readEp:3", "listenLongEp:29", "listenLongEp:52"].every(k => changed.includes(k)) && ["zhPractice:listenExtra1", "zhPractice:listenExtra2", "zhPractice:listenExtra3", "zhPractice:listenExtra8", "zhSpeak:chaohoi3", "zhPh:pairs", "zhPh:song", "zhPractice:xiaoyun01", "zhPractice:xiaoyun02", "zhPractice:xiaoyun03", "zhPractice:xiaoyun04", "zhPractice:xiaoyun05", "zhPractice:xiaoyun06", "zhPractice:xiaoyun07", "zhPractice:xiaoyun08", "zhPractice:xiaoyun11", "zhPractice:xiaoyun12", "zhPractice:xiaoyun13", "zhPractice:xiaoyun14", "zhPractice:xiaoyun15", "zhPractice:xiaoyun16", "zhPractice:xiaoyun22"].every(k => changed.includes(k)) && ["speakEp:86", "readEp:91", "readEp:71", "listenLongEp:54", "listenLongEp:53", "listenLongEp:23", "readEp:118", "readEp:22", "pronAdv:assimTP", "pronAdv:linkingR", "pronAdv:assimS", "pronAdv:plosives", "gramOld:18"].every(k => changed.includes(k)) && ["tcStrategy:0", "tcStrategy:1", "tcStrategy:2", "pronAdv:wouldYou", "pronAdv:been"].every(k => changed.includes(k)), JSON.stringify(changed)); /* SUA 29/11 v266 E08: gramOld:18 them id/title/channel cap tren */

console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
