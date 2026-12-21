// v311 V311-PWA-1 (21/12/2026): pin PWA — manifest + icon + head + precache.
// - manifest.json hop le, du truong bat buoc; start_url nam trong scope.
// - icon-192.png / icon-512.png dung kich thuoc that (doc IHDR PNG).
// - index.html co link manifest + apple-touch-icon + theme-color (moi thu 1 lan).
// - sw.js CACHE_ASSETS chua du 3 file; chay THAT handler install cua sw.js
//   (vm sandbox, stub self/caches) va kiem addAll nhan du 3 file.
// - index.html van dang ky service worker 1 lan.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v311_pwa.js
//   tai ~/workspace/ielts-rebuild/ (hoac PROBE_BASE=/tmp/pwa311 de chay tren ban copy).
// Luu y packager: 3 file moi chi vao goi deploy nho fs.readFileSync(path.join(DIR, ...))
//   o duoi day (rule 1 cua package-suite-branch.py) — khong doi thanh literal tran.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const DIR = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

let idxSrc = "", swSrc = "", manifestSrc = "";
try { idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8"); }
catch (e) { check("doc duoc index.html", false, e.message); }
try { swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8"); }
catch (e) { check("doc duoc sw.js", false, e.message); }
try { manifestSrc = fs.readFileSync(path.join(DIR, "manifest.json"), "utf8"); }
catch (e) { check("doc duoc manifest.json", false, e.message); }
if (!idxSrc || !swSrc || !manifestSrc) {
  console.log("TONG: " + (total - fails) + " PASS / " + fails + " FAIL / " + total);
  process.exit(1);
}

// ---------- 1. manifest.json ----------
let man = null;
try { man = JSON.parse(manifestSrc); check("manifest: JSON hop le", true); }
catch (e) { check("manifest: JSON hop le", false, e.message); }
if (man) {
  check("manifest: name", man.name === "Học tiếng Anh từ đầu", man.name);
  check("manifest: short_name", typeof man.short_name === "string" && man.short_name.length > 0 && man.short_name.length <= 12, man.short_name);
  check("manifest: start_url", man.start_url === "/hoctieng/", man.start_url);
  check("manifest: scope", man.scope === "/hoctieng/", man.scope);
  check("manifest: start_url nam trong scope", typeof man.start_url === "string" && typeof man.scope === "string" && man.start_url.startsWith(man.scope), man.start_url + " vs " + man.scope);
  check("manifest: display standalone", man.display === "standalone", man.display);
  check("manifest: theme_color #FFB800", man.theme_color === "#FFB800", man.theme_color);
  check("manifest: background_color #FFFBF2", man.background_color === "#FFFBF2", man.background_color);
  const icons = Array.isArray(man.icons) ? man.icons : [];
  const i192 = icons.find(i => i.sizes === "192x192");
  const i512 = icons.find(i => i.sizes === "512x512");
  check("manifest: icon 192x192", !!i192 && i192.src === "icon-192.png" && i192.type === "image/png", JSON.stringify(i192));
  check("manifest: icon 512x512", !!i512 && i512.src === "icon-512.png" && i512.type === "image/png", JSON.stringify(i512));
}

// ---------- 2. Icon: kich thuoc that theo IHDR PNG ----------
function pngSize(rel) {
  const buf = fs.readFileSync(path.join(DIR, rel));
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47 || buf.readUInt32BE(4) !== 0x0d0a1a0a) return null;
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}
const s192 = pngSize("icon-192.png");
const s512 = pngSize("icon-512.png");
check("icon-192.png dung 192x192", !!s192 && s192.w === 192 && s192.h === 192, JSON.stringify(s192));
check("icon-512.png dung 512x512", !!s512 && s512.w === 512 && s512.h === 512, JSON.stringify(s512));

// ---------- 3. index.html head ----------
function count(src, needle) { return src.split(needle).length - 1; }
check("index.html: link manifest x1", count(idxSrc, '<link rel="manifest" href="manifest.json">') === 1, count(idxSrc, '<link rel="manifest" href="manifest.json">'));
check("index.html: apple-touch-icon x1", count(idxSrc, '<link rel="apple-touch-icon" href="icon-192.png">') === 1, count(idxSrc, '<link rel="apple-touch-icon" href="icon-192.png">'));
check("index.html: theme-color meta x1", count(idxSrc, '<meta name="theme-color" content="#FFB800">') === 1, count(idxSrc, '<meta name="theme-color" content="#FFB800">'));
check("index.html: dang ky SW 1 lan", count(idxSrc, 'navigator.serviceWorker.register("sw.js")') === 1, count(idxSrc, 'navigator.serviceWorker.register("sw.js")'));

// ---------- 4. sw.js precache (text + chay that handler install) ----------
check("sw.js: CACHE_ASSETS co manifest.json", swSrc.includes('"manifest.json"'), "");
check("sw.js: CACHE_ASSETS co icon-192.png", swSrc.includes('"icon-192.png"'), "");
check("sw.js: CACHE_ASSETS co icon-512.png", swSrc.includes('"icon-512.png"'), "");
check("sw.js: CACHE_VERSION van co (khong bump tay o GĐ2)", /var CACHE_VERSION = "ielts-cache-v\d+"/.test(swSrc), (swSrc.match(/ielts-cache-v\d+/) || ["?"])[0]);

(async () => {
  const handlers = {};
  let added = null;
  const sandbox = {
    self: {
      addEventListener: (type, fn) => { handlers[type] = fn; },
      skipWaiting: () => Promise.resolve(),
      clients: { claim: () => Promise.resolve() },
      location: { origin: "https://emu2812.github.io" },
    },
    caches: {
      open: () => Promise.resolve({ addAll: (list) => { added = list; return Promise.resolve(); } }),
      keys: () => Promise.resolve([]),
      match: () => Promise.resolve(undefined),
    },
    console,
  };
  sandbox.self.skipWaiting = () => Promise.resolve();
  vm.createContext(sandbox);
  try {
    vm.runInContext(swSrc, sandbox, { filename: "sw.js" });
    check("sw.js: eval duoc (khong loi cu phap)", true);
  } catch (e) {
    check("sw.js: eval duoc (khong loi cu phap)", false, e.message);
    console.log("TONG: " + (total - fails) + " PASS / " + fails + " FAIL / " + total);
    process.exit(1);
  }
  check("sw.js: co handler install", typeof handlers.install === "function");
  if (handlers.install) {
    let p = null;
    handlers.install({ waitUntil: (pr) => { p = pr; } });
    try { await p; check("sw.js: install chay xong", true); }
    catch (e) { check("sw.js: install chay xong", false, e.message); }
    check("sw.js: install addAll chua manifest.json", Array.isArray(added) && added.includes("manifest.json"), JSON.stringify(added && added.slice(0, 5)));
    check("sw.js: install addAll chua icon-192.png", Array.isArray(added) && added.includes("icon-192.png"));
    check("sw.js: install addAll chua icon-512.png", Array.isArray(added) && added.includes("icon-512.png"));
    check("sw.js: install addAll van chua index.html", Array.isArray(added) && added.includes("index.html"));
  }
  console.log("TONG: " + (total - fails) + " PASS / " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})();
