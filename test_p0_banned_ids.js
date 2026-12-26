// test_p0_banned_ids.js — pin P0-1: danh sach cam ID video dang may + pin ID video.
// Nguon luat: QUY_TAC_DUNG.md [QD-0612-20(10)] + [QD-0612-24(2)] (07/12/2026);
// quyet ghi de: Linh 13:28 19/12/2026 (chi 3 video tc-w11, tp-w3, tp-w14); tc-w11 HET hieu luc 20/12/2026 (video qVp_YiFzxTA chet/private, thay bang 0KlC00h5x98 — video meo, khong can ghi de; chi con tp-w3, tp-w14). SUA 25/12: tc-w11 thay lai bang 2 video IIG (tJfFUEiBT8w + oEmzTPz4wfQ, Linh 21:11 lay ca 2).
// SUA 25/12 QT-30: Linh quyet 22:02 25/12 GO LENH CAM DE THI THAT (de thi that cung duoc, vi sau web se bao mat, khong con cong khai); Linh noi them 22:04 25/12: CON UU TIEN de thi that hon cho cac video. 8 muc trong JSON nay chi con la LICH SU, deu status "allowed" — khong con muc banned/overridden nao; pin nay ghim trang thai da go lenh cam (khong duoc tu y khoi phuc lenh cam).
// Danh sach cam: p0_banned_video_ids.json (cung thu muc).
// Pin kiem:
//  (a) khong ID nao status "banned" xuat hien trong VIDEO_NEW runtime (content-new.js:204207)
//      o bat ky key nao;
//  (b) moi ID "overridden" ma xuat hien trong VIDEO_NEW deu phai co muc ghi de trong JSON
//      (khong chap nhan lang le) + phai dung key da ghi;
//  (c) quet text tho cua content-new.js, content.js, index.html: 0 lan ID bi cam con hieu luc.
//      KHONG quet file test_*.js — bay: test_v201_hsk1_chars.js chua ID bi cam trong
//      V286_VMAP (map strip CUR->BAK), khong phai noi dung;
//  (d) JSON hop le, moi muc banned co decision_ref + date + replacement_id.
// Chay: cd ~/workspace/ielts-rebuild && NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules NODE_OPTIONS="--max-old-space-size=2048 --expose-gc" node test_p0_banned_ids.js
// Dry-run / mutation test (khong sua file noi dung that):
//  - P0_MUTATE_BANNED_ID=<id> : chen <id> vao VIDEO_NEW TRONG BO NHO (1 key gia
//    "__P0_MUTATION__") truoc khi kiem — pin phai FAIL o (a).
//  - P0_BANNED_JSON=<duong dan json tam> : dung JSON khac thay cho JSON chinh — dung de
//    mo phong trang thai v307 (JSON chua co muc ghi de cua qVp_YiFzxTA): pin phai FAIL.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

// Danh sach ky vong — pin doc lap voi JSON: xoa 1 muc khoi JSON cung phai FAIL.
// SUA 25/12 QT-30: lenh cam da go (Linh 22:02 25/12) — khong con muc banned/overridden nao.
// 8 muc cu giu lam LICH SU, deu status "allowed".
const EXPECTED_BANNED = [];
const EXPECTED_OVERRIDDEN = [];
const EXPECTED_ALLOWED = [
  { id: "_Ky9ZtZLmcE", key: "tp-w9", replacement_id: "v3sqOWFpVrA" },
  { id: "EcIUpHLqKWI", key: "tp-w10a", replacement_id: "M7_fndelakw" },
  { id: "RnVOkKEPWPI", key: "tp-w10b", replacement_id: "kESuAoxy8XY" },
  { id: "DN-fu669eXE", key: "tp-w10c", replacement_id: "a6Fdj_9E0gE" },
  { id: "LZmbVl2U87w", key: "tp-w16", replacement_id: "uxY1VcYz2eg" },
  { id: "HhQD5JjYeDw", key: "tp-w17b", replacement_id: "hcrK1crGz8E" },
  { id: "mk4yKgIVBds", key: "tp-w3" },
  { id: "RXvrbicfSPM", key: "tp-w14" },
];

// ---------- 0. JSON danh sach cam ----------
const jsonPath = process.env.P0_BANNED_JSON || path.join(DIR, "p0_banned_video_ids.json");
let banDoc = null;
try { banDoc = JSON.parse(fs.readFileSync(jsonPath, "utf8")); } catch (e) { banDoc = null; }
check("JSON doc duoc (" + jsonPath + ")", !!banDoc, banDoc ? "" : "khong doc/parse duoc JSON");
if (!banDoc) { console.log("TONG " + total + " PASS " + (total - fails) + " FAIL " + fails); process.exit(1); }
check("JSON version = 1", banDoc.version === 1, "version=" + banDoc.version);
check("JSON updated = 2026-12-25", banDoc.updated === "2026-12-25", "updated=" + banDoc.updated);
check("JSON ghi ro lenh cam da go (lifted.date = 2026-12-25)", !!banDoc.lifted && banDoc.lifted.date === "2026-12-25", JSON.stringify(banDoc.lifted));
const decisions = Array.isArray(banDoc.decisions) ? banDoc.decisions : [];
check("JSON co 8 muc lich su (0 banned + 0 overridden + 8 allowed)", decisions.length === 8, "decisions.length=" + decisions.length);
const byId = {};
let dup = false;
decisions.forEach((d) => { if (d && d.id) { if (byId[d.id]) dup = true; byId[d.id] = d; } });
check("JSON khong trung id", !dup);
const bannedInJson = decisions.filter((d) => d.status === "banned");
const overriddenInJson = decisions.filter((d) => d.status === "overridden");
const allowedInJson = decisions.filter((d) => d.status === "allowed");
check("JSON co 0 muc banned", bannedInJson.length === 0, "banned=" + bannedInJson.length);
check("JSON co 0 muc overridden", overriddenInJson.length === 0, "overridden=" + overriddenInJson.length);
check("JSON co 8 muc allowed", allowedInJson.length === 8, "allowed=" + allowedInJson.length);

// ---------- (d) moi muc lich su co decision_ref + date + ghi ro da go lenh cam ----------
// SUA 25/12 QT-30: khong con muc banned/overridden — 8 muc cu deu status "allowed" (lich su).
EXPECTED_ALLOWED.forEach((exp) => {
  const d = byId[exp.id];
  const ok = !!d && d.status === "allowed" && d.key === exp.key
    && typeof d.decision_ref === "string" && d.decision_ref.length > 0
    && d.date === "2026-12-07"
    && typeof d.lifted_by === "string" && d.lifted_by.length > 0;
  check("allowed " + exp.id + " (" + exp.key + "): muc lich su day du decision_ref + date 2026-12-07 + lifted_by",
    ok, d ? JSON.stringify(d) : "khong co muc trong JSON");
});

// ---------- Load runtime (mau test_v307_video_replace.js) ----------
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
const videoNew = get("VIDEO_NEW");
check("VIDEO_NEW load duoc tu runtime", Array.isArray(videoNew), "VIDEO_NEW=" + typeof videoNew);
if (!Array.isArray(videoNew)) { console.log("TONG " + total + " PASS " + (total - fails) + " FAIL " + fails); process.exit(1); }

// Mutation test trong bo nho: chen 1 ID bi cam vao VIDEO_NEW (khong sua file that).
if (process.env.P0_MUTATE_BANNED_ID) {
  videoNew.push({ key: "__P0_MUTATION__", track: "tp", kind: "day", id: process.env.P0_MUTATE_BANNED_ID });
  console.log("MUTATION: da chen " + process.env.P0_MUTATE_BANNED_ID + " vao VIDEO_NEW trong bo nho");
}
const videoByKey = {};
videoNew.forEach((v) => { if (v && v.key) videoByKey[v.key] = v; });

// ---------- (a) khong ID banned nao trong VIDEO_NEW runtime ----------
bannedInJson.forEach((d) => {
  const hits = videoNew.filter((v) => v && v.id === d.id);
  check("(a) VIDEO_NEW: 0 x " + d.id + " (" + d.key + ")", hits.length === 0,
    hits.length ? "xuat hien o key: " + hits.map((h) => h.key).join(",") : "");
});

// ---------- (b) ID trong JSON ma con xuat hien trong VIDEO_NEW phai co status allowed ----------
// SUA 25/12 QT-30: lenh cam da go — khong con yeu cau overridden; ID nao trong JSON ma van
// dung trong VIDEO_NEW (vd tp-w14 RXvrbicfSPM) phai co status "allowed" (khong lang le).
const silentOverride = videoNew.filter((v) => v && byId[v.id] && byId[v.id].status !== "allowed");
check("(b) VIDEO_NEW: moi id co trong JSON deu co status allowed (lenh cam da go 25/12)",
  silentOverride.length === 0,
  silentOverride.length ? silentOverride.map((v) => v.key + "=" + v.id).join(",") : "");

// ---------- (c) quet text tho 3 file noi dung: 0 lan ID bi cam con hieu luc ----------
// CHI quet content-new.js, content.js, index.html. KHONG quet test_*.js:
// test_v201_hsk1_chars.js chua ID bi cam trong V286_VMAP (map strip CUR->BAK).
const rawFiles = { "content-new.js": cnSrc, "content.js": contentSrc, "index.html": htmlSrc };
bannedInJson.forEach((d) => {
  const counts = Object.keys(rawFiles).map((f) => f + "=" + ((rawFiles[f].match(new RegExp(d.id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length));
  const tot = counts.reduce((s, c) => s + Number(c.split("=")[1]), 0);
  check("(c) text tho 3 file: 0 x " + d.id + " (" + d.key + ")", tot === 0, counts.join(" "));
});

// ---------- ID thay the phai co mat dung key ----------
bannedInJson.forEach((d) => {
  const v = videoByKey[d.key];
  check("thay the " + d.key + ": VIDEO_NEW id = " + d.replacement_id,
    !!v && v.id === d.replacement_id, v ? v.id : "khong co key " + d.key);
});

console.log("TONG " + total + " PASS " + (total - fails) + " FAIL " + fails);
process.exit(fails ? 1 : 0);
