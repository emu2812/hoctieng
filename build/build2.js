// build2.js — Build v2 thoi admin (W-F, Giai doan 0).
//
// MUC DICH: nap JSON tho (data/) + JSON literal bien doi da tach (data/mutations/),
// ap TAT CA bien doi theo dung thu tu nap goc (33 buoc mutations.json + 14 nhom
// literal), roi phat ra content.js + content-new.js chua DU LIEU CUOI — code bien
// doi goc rut khoi file sinh ra (logic giu lai trong script build nay + cac slice
// build2/replay-code/, co version Git).
// v2.1 (W-H, 18/12/2026): tach them 9 nhom literal con lai (#21/#22, NEW s4 #24,
// repRead #25, #32, storyVi #37/#38, FIX IPA #58, topic map #67) thanh JSON;
// cac slice tuong ung trong replay-code/ chi con la ban tham chieu (khong chay
// nua), buoc data-driven trong file nay ap tu JSON.
//
// CUA DUNG: TUONG DUONG RUNTIME 0 lech (deep-compare CONTENT + toan bo global,
// ke ca chia se tham chieu ===) — KHONG phai byte-khop (byte-khop la bang chung
// di chuyen, da qua o build v1). Sau nay cong them full suite 0 FAIL + verifier DAT.
//
// NGUYEN TAC PHAT (emission):
// - GIU merge/push.apply top-level (khai bao/cau truc file theo brief) — literal
//   phat theo truncate: prefix dau K phan tu cua trang thai replay (K = litLen
//   trong manifest cnew-regions.json). Merge se ghep phan con lai luc nap.
// - NGOAI LE truncate (extra khong den tu merge kept ma den tu code bien doi
//   da go): R0556 (TC_STAGES steps — extra tu #34/#35 chen), R0580 [3,"steps"]
//   (TP_STAGES — extra tu #33 chen) — phat TOAN BO steps cuoi, bo qua truncate
//   cua cac muc nay.
// - #30 la REPLACE (khong phai remove): giu lai phan ASSEMBLY (push MOCK3 +
//   byPart + merge TP_MOCK2 + merge ZH EXPAND3) vi literal TC_MOCK/TP/ZH chi la
//   prefix; bo phan gan part + rot (literal da mang part + da xoay).
// - #66/#70 la REPLACE bang IIFE dat du lieu cuoi (GEN/STATS; oldCards + push
//   set 422 + SETIDX + EXTRA_STEPS). #70 dat ca RB_CLASSROOM_SUPP_OLD_CARDS
//   (von do #1 dat — #1 da go).
// - KHONG ap stripKeys (du lieu cuoi giu ca khoa moi nhu `part`).
// - Truncate ap bang phan tu GOC da ghi truoc replay (by-reference) de dung khi
//   #33-36 chen xen ke / #36 sap xep lai steps / #30 byPart doi thu tu; neu phan
//   tu goc khong con trong mang cuoi (mang bi thay han, vd quiz #24) thi fallback
//   ve positional (K phan tu dau cua mang cuoi).
// - Region khong doi (gia tri phat raw == replay) dung lai leaf-template + restore
//   cua v1 (byte-identical voi goc); region da doi phat fresh literal compact.
// - content.js: prefix moi bang JSON.stringify(prefix, null, 1) (file goc 0 escape
//   \u, dinh dang 1-space khop goc), ap counts + truncate cua contentjs-assembly.
//
// THU TU REPLAY (theo file goc; xem AGENT_BUILD2_STATUS.md + BUILD2_REPORT.md):
//   u7n-defs -> M02a (reading 78/listeningPlus 26) -> #1 greet -> M02b (120/63)
//   -> #20 REP -> #21 maps (writing/grammar/vocab/writingDrills/typing)
//   -> #22 maps (can-do + pronFix + band/level + typing roadmap + INF)
//   -> #23 -> #24 zh-grammar-s4 -> #25 repRead -> #26 repVocab+pushOld -> #27 repVocab -> #28
//   -> M02c (123/63) -> TC_MOCK merge/part/byPart + kiem tra sinh L 100 cau
//   -> TC_MOCK merge/part/byPart + TP_MOCK2 (JSON da post-merge, chi link MOCK3) + ZH merge EXPAND3 (truncate ZH 52/51/45)
//   -> m30rot -> #31 -> #32 lpSection -> #33 -> #34 -> #35 -> #36 -> #37 storyVi53 -> #38 storyVi55
//   -> patch #39-55 -> #57 rotList (grammar 149/reading 182/TC_READ 120/TP_READ 80)
//   -> #58 fixIpa -> #66 -> #67 zhRoleTopics -> #68 -> patch #69 -> #71.
//
// CHAY: node --max-old-space-size=512 build2/build2.js
// RA: build2/out/content.js, build2/out/content-new.js, build2/build2-stats.json,
//     build2/build-map.json (map vi tri phat de phan loai diff).
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const vm = require('vm');
const HOME = process.env.HOME;
const ROOT = path.join(HOME, 'workspace/ielts-rebuild');
const SA = path.join(ROOT, 'scratch-admin');
const B2 = path.join(SA, 'build2');
const TPL = path.join(SA, 'build/templates');
const RC = path.join(B2, 'replay-code');
const OUT = path.join(B2, 'out');
fs.mkdirSync(OUT, { recursive: true });

const LOG = [];
function log(s) { LOG.push(s); console.log(s); }
function md5(s) { return crypto.createHash('md5').update(s, 'utf8').digest('hex'); }
function canon(v) { return JSON.stringify(v); }
function canonMd5(v) { const s = canon(v); if (s === undefined) throw new Error('canon undefined'); return md5(s); }
function resolvePath(root, p) { let cur = root; for (const k of p) cur = cur[k]; return cur; }
// Thay marker bang noi dung: dung split/join (KHONG dung String.replace vi noi dung
// chua ky tu $ se bi hieu la mau thay the — bai hoc AGENTS.md 23/10).
function spliceOnce(text, marker, content) {
  const parts = text.split(marker);
  if (parts.length !== 2) throw new Error('marker khong xuat hien dung 1 lan: ' + marker + ' (gap ' + (parts.length - 1) + ')');
  return parts[0] + content + parts[1];
}
function assert(cond, msg) { if (!cond) throw new Error('ASSERT: ' + msg); }

// ---------- nap du lieu (giong walk W-C v5 / build v1; doc danh sach tu layout.json) ----------
const layout = JSON.parse(fs.readFileSync(path.join(SA, 'schema/layout.json'), 'utf8'));
const CONTENT_FILES = {};
for (const e of layout.contentFiles) {
  if (!CONTENT_FILES[e.collection]) CONTENT_FILES[e.collection] = [];
  CONTENT_FILES[e.collection].push(e.file.replace(/^content\//, ''));
}
const GLOBAL_FILE = {};
for (const e of layout.globalFiles) {
  for (const g of e.globals || []) GLOBAL_FILE[g.name] = e.file.replace(/^globals\//, '');
}
function stripIdx(rec) {
  if (rec && typeof rec === 'object' && !Array.isArray(rec)) {
    const o = {};
    for (const k of Object.keys(rec)) { if (k === '_idx') continue; o[k] = rec[k]; }
    return o;
  }
  return rec;
}
const content = {};
for (const [coll, files] of Object.entries(CONTENT_FILES)) {
  let recs = [];
  for (const f of files) {
    const d = JSON.parse(fs.readFileSync(path.join(SA, 'data/content', f), 'utf8'));
    recs = recs.concat(d.records);
  }
  recs.sort((a, b) => (a._idx ?? 0) - (b._idx ?? 0));
  content[coll] = recs.map(stripIdx);
}
const globalsCache = new Map();
function getGlobalRaw(name) {
  const f = GLOBAL_FILE[name];
  if (!f) throw new Error('khong biet file cua global ' + name);
  if (!globalsCache.has(f)) {
    const d = JSON.parse(fs.readFileSync(path.join(SA, 'data/globals', f), 'utf8'));
    globalsCache.set(f, d.globals);
  }
  const g = globalsCache.get(f);
  if (!(name in g)) throw new Error('global ' + name + ' khong co trong ' + f);
  return g[name];
}
function resolveGlobalValue(name, globals) {
  const v = globals[name];
  if (v && typeof v === 'object' && !Array.isArray(v) && v.$projectedFrom) {
    const pf = v.$projectedFrom;
    return content[pf.collection].slice(pf.indexRange[0], pf.indexRange[1] + 1);
  }
  return v;
}
// Globals: lay tat ca ten global tu layout, resolve projection C2, alias TP_ROLE.
const GLOBAL_NAMES = [];
for (const e of layout.globalFiles) for (const g of e.globals || []) GLOBAL_NAMES.push(g.name);
const globalsRaw = {};
for (const n of GLOBAL_NAMES) globalsRaw[n] = getGlobalRaw(n);
// ---------- noi chia se tham chieu (linkSharedRefs) ----------
// Ly do: JSON tach rieng EXPAND/global nguon khoi CONTENT/global dich (2 ban
// sao object khac nhau); o runtime goc, push.apply/push day CHINH object nguon
// vao dich nen 2 phia CUNG object. Mutation (m57 rotList, m66 OPT4, M02, ...)
// chay tren dich se khong toi duoc ban sao nguon, lam emission (lay tu nguon)
// phat gia tri chua bien doi. Vi vay, ngay sau khi nap JSON (truoc replay,
// truoc capture rawCanon), noi cac phan tu nguon vao dich bang khop noi dung
// (canon): thay phan tu dich bang object nguon (cung reference). Sau do moi
// mutation tren dich deu anh huong nguon va nguoc lai, dung nhu runtime goc.
// Cap (source->target) trich tu tpl bang build2/extract-shared-links.js.
// Loai TC_MOCK/TP_MOCK2 (stepTCMock dung rieng).
function resolveTargetArray(name) {
  if (name.startsWith('CONTENT.')) return content[name.slice(8)];
  const v = resolveGlobalValue(name, globalsRaw);
  return Array.isArray(v) ? v : undefined;
}
function linkSharedRefs() {
  const links = JSON.parse(fs.readFileSync(path.join(SA, 'build2', 'shared-links.json'), 'utf8'));
  // Index theo target array (cache): canon -> danh sach index chua khop.
  const idxCache = new Map();
  function targetIndex(arr) {
    if (idxCache.has(arr)) return idxCache.get(arr);
    const idx = new Map();
    for (let i = 0; i < arr.length; i++) {
      const k = canon(arr[i]);
      if (!idx.has(k)) idx.set(k, []);
      idx.get(k).push(i);
    }
    idxCache.set(arr, idx);
    return idx;
  }
  let linked = 0, missing = 0, noSrc = 0;
  for (const l of links) {
    const srcVal = resolveGlobalValue(l.source, globalsRaw);
    const tgt = resolveTargetArray(l.target);
    if (srcVal === undefined) { noSrc++; continue; }
    if (!tgt) { missing++; continue; }
    const idx = targetIndex(tgt);
    const used = new Set();
    const elems = l.mode === 'apply' ? srcVal : (l.index !== undefined ? [srcVal[l.index]] : [srcVal]);
    for (const el of elems) {
      if (el === undefined) { missing++; continue; }
      const k = canon(el);
      const cands = idx.get(k) || [];
      let done = false;
      for (const ci of cands) {
        if (used.has(ci)) continue;
        // Chi noi khi chua cung object (neu da cung thi bo qua).
        if (tgt[ci] !== el) tgt[ci] = el;
        used.add(ci);
        linked++;
        done = true;
        break;
      }
      if (!done) missing++;
    }
  }
  log('linkSharedRefs: da noi ' + linked + ' phan tu (khong khop ' + missing + ', thieu nguon ' + noSrc + ').');
}
linkSharedRefs();
const ALIAS = { TP_ROLE: 'TP_ROLE_V266' };
function canonTarget(name) { return ALIAS[name] || name; }
function findById(arr, id) {
  if (!Array.isArray(arr)) return undefined;
  return arr.find((x) => x && x.id === id);
}
// Nap 14 file mutation (doc tu layout.mutationFiles).
// count = so muc payload: entries/cards/questions neu co; rieng maps21/maps22
// (nhieu map nho trong 1 file) thi count = tong so muc cua tat ca map + mang.
function mutationCount(kind, d) {
  if (d.entries) return d.entries.length;
  if (d.cards) return d.cards.length;
  if (d.questions) return d.questions.length;
  if (kind === 'maps21') {
    return Object.keys(d.letterWt).length + Object.keys(d.letterTy).length
      + Object.keys(d.gramReview).length + Object.keys(d.vocabTopic).length
      + Object.keys(d.typingChBand).length
      + d.writingBand.reduce((n, g) => n + g.idx.length, 0)
      + d.vocabBand.reduce((n, g) => n + g.idx.length, 0)
      + d.drillsBand.reduce((n, g) => n + g.idx.length, 0);
  }
  if (kind === 'maps22') {
    return Object.keys(d.canRoadmap).length + Object.keys(d.pronFix).length
      + Object.keys(d.typingChBandRoadmap).length + 1 // readFormGuideInf
      + Object.keys(d.grammarLevel).length
      + d.vocabBand.reduce((n, g) => n + g.idx.length, 0)
      + d.writingBand.reduce((n, g) => n + g.idx.length, 0);
  }
  throw new Error('khong biet dem count cho kind ' + kind);
}
const MUT = {};
for (const m of layout.mutationFiles) {
  const d = JSON.parse(fs.readFileSync(path.join(SA, 'data', m.file), 'utf8'));
  MUT[m.kind] = d;
  assert(d.count === mutationCount(m.kind, d), 'mutation count lech: ' + m.kind);
}
log('nap xong: CONTENT ' + Object.keys(content).map((c) => c + '=' + content[c].length).join(', '));
log('nap xong: globals ' + GLOBAL_NAMES.length + ' ten; mutations: ' +
  Object.keys(MUT).map((k) => k + '=' + MUT[k].count).join(', '));

// ---------- sandbox: CONTENT + globals (cung object Node — vm mutate truc tiep) ----------
const sandbox = {};
sandbox.CONTENT = content;
for (const n of GLOBAL_NAMES) sandbox[n] = resolveGlobalValue(n, globalsRaw);
sandbox.TP_ROLE = sandbox.TP_ROLE_V266; // alias cung object
sandbox.window = sandbox;
sandbox.document = undefined;
vm.createContext(sandbox);
// Resolver source cua region (giong v1) nhung tham so hoa theo state (content + globals).
// state = { content, globals } — globals la map ten -> gia tri (da resolve projection).
function resolveSource(r, state) {
  const s = r.source;
  if (!s) return undefined;
  if (s.type === 'global') {
    const name = canonTarget(s.name);
    const v = state.globals[name];
    if (v && typeof v === 'object' && !Array.isArray(v) && v.$projectedFrom) {
      const pf = v.$projectedFrom;
      return state.content[pf.collection].slice(pf.indexRange[0], pf.indexRange[1] + 1);
    }
    return v;
  }
  if (s.type === 'collSlice') {
    const slice = state.content[s.coll].slice(s.start, s.start + s.count);
    if (r.type === 'push' && s.count === 1) return slice[0];
    return slice;
  }
  if (s.type === 'globalSlice') {
    const gv = resolveGlobalValue(s.name, state.globals);
    const slice = gv.slice(s.start, s.start + s.count);
    if (r.type === 'push' && s.count === 1) return slice[0];
    return slice;
  }
  if (s.type === 'collElems') {
    const slice = state.content[s.coll][s.recIdx][s.field].slice(s.startIdx, s.startIdx + s.count);
    if (r.type === 'push' && s.count === 1) return slice[0];
    return slice;
  }
  if (s.type === 'globalElems') {
    const rec = findById(resolveGlobalValue(s.global, state.globals), s.recId);
    if (!rec) return undefined;
    const slice = rec[s.field].slice(s.startIdx, s.startIdx + s.count);
    if (r.type === 'push' && s.count === 1) return slice[0];
    return slice;
  }
  if (s.type === 'globalField') {
    const rec = findById(resolveGlobalValue(s.global, state.globals), s.recId);
    if (!rec) return undefined;
    return rec[s.field];
  }
  if (s.type === 'collElem') return state.content[s.coll][s.recIdx][s.field][s.elemIdx];
  if (s.type === 'narray') return { __narray: true, pointers: s.pointers };
  return undefined;
}
function resolveNarray(base, state) {
  // Giai narray thanh mang [setIdx, card] thuc (de so sanh canon + phat fresh).
  // Pointer chi co recIdx (chi so set trong collection), khong co setIdx.
  return base.pointers.map((ptr) => {
    const card = state.content[ptr.coll][ptr.recIdx][ptr.field][ptr.elemIdx];
    return [ptr.recIdx, card];
  });
}
// State hien tai (replay): globals lay tu sandbox (sau khi vm chay se doi).
function currentState() {
  const g = {};
  for (const n of GLOBAL_NAMES) g[n] = sandbox[n];
  g.TP_ROLE = sandbox.TP_ROLE;
  return { content: sandbox.CONTENT, globals: g };
}
// ---------- capture truoc replay: canon gia tri phat + rawPrefix cho truncate ----------
// Cac truncate ma extra KHONG den tu merge kept (den tu code bien doi da go) —
// bo qua khi phat (phat toan bo mang cuoi): R0556 tat ca steps, R0580 [3,"steps"].
const IGNORE_TRUNCATE = { R0556: ['[0,"steps"]', '[1,"steps"]', '[2,"steps"]', '[3,"steps"]'], R0580: ['[3,"steps"]'] };
const manifest = JSON.parse(fs.readFileSync(path.join(TPL, 'cnew-regions.json'), 'utf8'));
const okRegions = manifest.filter((m) => m.status === 'ok');
// R1179/R1180/R1181 nam trong span #70 (replace) — khong dien generic.
const FILL_REGIONS = okRegions.filter((r) => !['R1179', 'R1180', 'R1181'].includes(r.id));
const rawState = { content, globals: {} };
for (const n of GLOBAL_NAMES) rawState.globals[n] = resolveGlobalValue(n, globalsRaw);
rawState.globals.TP_ROLE = rawState.globals.TP_ROLE_V266;
// ---------- pre-load gia tri why/whyOrig/whyU7 viet san (hand-fix) tu restore ----------
// Ly do: literal (content.js + vung content-new.js) co san whyOrig (hand-fix) +
// whyU7=true o 908 cau; M02 phai bo qua nhung cau nay (guard q.whyU7). JSON da
// dao nguoc (khong co whyOrig/whyU7) nen phai nap lai tu restore truoc khi chay
// M02, neu khong M02 se tinh lai sai (khac ban hand-fix). Chi ap cho key
// whyOrig/whyU7 (cac restore khac — ident, so, escape — la van ban goc cua leaf,
// khong phai du lieu can nap vao state).
function parseRestoreRaw(raw) {
  try { return JSON.parse(raw); } catch (e) { return vm.runInNewContext('(' + raw + ')', {}); }
}
function preloadWhyFixes() {
  let n = 0;
  for (const r of okRegions) {
    const restore = JSON.parse(fs.readFileSync(path.join(TPL, 'cnew-regions', r.id + '-restore.json'), 'utf8'));
    const base = resolveSource(r, rawState);
    if (!base || base.__narray) continue;
    for (const [key, entry] of Object.entries(restore)) {
      const p = JSON.parse(key);
      const last = p[p.length - 1];
      if (last !== 'why' && last !== 'whyOrig' && last !== 'whyU7') continue;
      const parent = resolvePath(base, p.slice(0, -1));
      if (!parent || typeof parent !== 'object') throw new Error('preloadWhy: khong giai duoc parent ' + r.id + ' ' + key);
      parent[last] = parseRestoreRaw(entry.raw);
      n++;
    }
  }
  const cRestore = JSON.parse(fs.readFileSync(path.join(TPL, 'contentjs-restore.json'), 'utf8'));
  for (const [key, entry] of Object.entries(cRestore)) {
    const p = JSON.parse(key);
    const last = p[p.length - 1];
    if (last !== 'why' && last !== 'whyOrig' && last !== 'whyU7') continue;
    const parent = resolvePath(content, p.slice(0, -1));
    if (!parent || typeof parent !== 'object') throw new Error('preloadWhy contentjs: khong giai duoc parent ' + key);
    parent[last] = parseRestoreRaw(entry.raw);
    n++;
  }
  log('preload why fix: ' + n + ' gia tri why/whyOrig/whyU7 viet san da nap (M02 se bo qua nhung cau nay).');
}
preloadWhyFixes();
// ---------- lan truyen whyOrig/whyU7 tu global EXPAND sang CONTENT ----------
// Ly do: JSON tach rieng EXPAND (vd IELTS_READING_EXPAND) voi CONTENT.reading /
// listeningPlus (2 ban sao object khac nhau); o runtime goc, push.apply day
// CHINH object EXPAND vao CONTENT nen cau trong CONTENT CHINH LA cau EXPAND
// (cung whyU7/whyOrig viet san). Preload chi dat len object EXPAND; phai lan
// sang cau CONTENT co cung noi dung (khoa: type+q+o+a+why+answer) de replay
// state dung nhu runtime goc (assert + emission region changed moi dung).
function qkey(q) {
  const o = {};
  for (const k of ['type', 'q', 'o', 'a', 'why', 'answer', 'options', 'script', 'passage']) {
    if (q[k] !== undefined) o[k] = q[k];
  }
  return JSON.stringify(o);
}
function propagateWhyFromExpands() {
  // Index cau CONTENT.reading + listeningPlus theo qkey.
  const idx = new Map();
  for (const coll of ['reading', 'listeningPlus']) {
    for (const b of content[coll]) {
      for (const q of (b.questions || [])) {
        const k = qkey(q);
        if (!idx.has(k)) idx.set(k, []);
        idx.get(k).push(q);
      }
    }
  }
  let n = 0, multi = 0, nomatch = 0;
  for (const name of Object.keys(sandbox)) {
    if (!/EXPAND/.test(name)) continue;
    const g = sandbox[name];
    if (!Array.isArray(g)) continue;
    const walk = (v) => {
      if (Array.isArray(v)) { for (const x of v) walk(x); return; }
      if (v && typeof v === 'object') {
        if (v.whyU7 !== undefined && v.q !== undefined) {
          const ms = idx.get(qkey(v));
          if (!ms || !ms.length) { nomatch++; return; }
          if (ms.length > 1) multi++;
          for (const m of ms) { if (m.whyU7 === undefined) { m.whyU7 = v.whyU7; if (v.whyOrig !== undefined) m.whyOrig = v.whyOrig; n++; } }
          return;
        }
        for (const k of ['questions', 'quiz']) if (Array.isArray(v[k])) walk(v[k]);
      }
    };
    walk(g);
  }
  log('propagate why: lan ' + n + ' cau CONTENT tu EXPAND (multi-match ' + multi + ', no-match ' + nomatch + ').');
}
propagateWhyFromExpands();
// rawPrefix[regionId][pathJson] = mang cac phan tu dau litLen (by-reference) cua raw.
const rawPrefix = {};
// emissionValue(region, state): gia tri phat cua region (base + truncate ap bang rawPrefix).
// Base TC_MOCK da luu (dung cho literal R0551/R0552); khai bao som de emissionValue dung duoc trong capture.
let savedBaseL = null, savedBaseR = null;
function emissionValue(r, state, useRawPrefix) {
  // R0552 (TC_MOCK_R) sau replay: base 6 bi clone trong stepTCMock nen
  // rawPrefix khong khop theo reference; fallback positional lay sai 6 cau dau
  // cua mang cuoi (da byPart+rotate). Phat truc tiep savedBaseR (6 cau base
  // goc, thu tu goc, pre-rotate; co part vi replacement #30 khong gan part).
  // Khi capture (savedBaseR null) thi dung logic chung.
  if (r.id === 'R0552' && savedBaseR) return savedBaseR;
  let base = resolveSource(r, state);
  if (base === undefined) throw new Error('khong giai duoc source cho ' + r.id);
  if (base && base.__narray) base = resolveNarray(base, state);
  if (!r.truncate || !r.truncate.length) return base;
  const ignore = IGNORE_TRUNCATE[r.id] || [];
  const truncs = r.truncate.filter((t) => !ignore.includes(JSON.stringify(JSON.parse(t.path))));
  if (!truncs.length) return base;
  return applyTruncate(base, truncs, useRawPrefix ? rawPrefix[r.id] : null, r.id, state);
}
function applyTruncate(base, truncs, prefixMap, regionId, state) {
  // prefixMap: null => dung positional (K phan tu dau cua mang hien tai).
  // prefixMap co => dung rawPrefix (by-reference); neu phan tu goc khong con trong
  // mang hien tai (mang bi thay han) thi fallback positional cho muc do.
  let emit = base;
  const sorted = [...truncs].sort((a, b) => JSON.parse(a.path).length - JSON.parse(b.path).length);
  for (const t of sorted) {
    const p = JSON.parse(t.path);
    const key = JSON.stringify(p);
    if (p.length === 0) {
      const cur = emit;
      assert(Array.isArray(cur), regionId + ': truncate [] tren gia tri khong phai mang');
      let pref;
      if (prefixMap && prefixMap[key]) {
        pref = prefixMap[key];
        // Kiem tra: moi phan tu goc con trong mang hien tai (by-reference / by-value).
        const stillThere = pref.every((el) => cur.indexOf(el) >= 0);
        if (!stillThere) {
          pref = cur.slice(0, t.litLen);
          log('  truncate fallback positional: ' + regionId + ' path [] (' + pref.length + ' phan tu)');
        }
      } else pref = cur.slice(0, t.litLen);
      assert(pref.length === t.litLen, regionId + ': prefix [] duoc ' + pref.length + ' muon ' + t.litLen);
      emit = pref.slice();
    } else {
      emit = Array.isArray(emit) ? emit.slice() : Object.assign({}, emit);
      let cur = emit;
      for (let i = 0; i < p.length - 1; i++) {
        const k = p[i];
        cur[k] = Array.isArray(cur[k]) ? cur[k].slice() : Object.assign({}, cur[k]);
        cur = cur[k];
      }
      const arr = cur[p[p.length - 1]];
      assert(Array.isArray(arr), regionId + ': truncate tai ' + key + ' khong phai mang');
      let pref;
      if (prefixMap && prefixMap[key]) {
        pref = prefixMap[key];
        const stillThere = pref.every((el) => arr.indexOf(el) >= 0);
        if (!stillThere) {
          pref = arr.slice(0, t.litLen);
          log('  truncate fallback positional: ' + regionId + ' path ' + key);
        }
      } else pref = arr.slice(0, t.litLen);
      assert(pref.length === t.litLen, regionId + ': prefix ' + key + ' duoc ' + pref.length + ' muon ' + t.litLen);
      cur[p[p.length - 1]] = pref.slice();
    }
  }
  return emit;
}
// Ghi rawPrefix + canon gia tri phat raw cho tung region.
const rawCanon = {};
for (const r of FILL_REGIONS) {
  if (r.truncate && r.truncate.length) {
    const base = resolveSource(r, rawState);
    const b = (base && base.__narray) ? resolveNarray(base, rawState) : base;
    rawPrefix[r.id] = {};
    for (const t of r.truncate) {
      const p = JSON.parse(t.path);
      const arr = p.length === 0 ? b : resolvePath(b, p);
      assert(Array.isArray(arr) && arr.length >= t.litLen,
        r.id + ': raw array tai ' + t.path + ' ngan hon litLen (' + (arr && arr.length) + ' < ' + t.litLen + ')');
      rawPrefix[r.id][JSON.stringify(p)] = arr.slice(0, t.litLen);
    }
  }
  rawCanon[r.id] = canonMd5(emissionValue(r, rawState, true));
}
log('capture xong: ' + FILL_REGIONS.length + ' region dien generic; rawCanon + rawPrefix da ghi.');

// ---------- replay helpers ----------
function deepEqual(a, b) { return canon(a) === canon(b); }
function runSlice(name) {
  const code = fs.readFileSync(path.join(RC, name + '.js'), 'utf8');
  vm.runInContext(code, sandbox, { filename: name + '.js' });
  log('replay: slice ' + name + ' OK');
}
let tailStack = [];
function trunc(specs) {
  // specs: [[holder, key, len], ...]; holder la object chua mang (content/sandbox).
  const saved = [];
  for (const [holder, key, len] of specs) {
    const arr = holder[key];
    assert(Array.isArray(arr) && arr.length >= len, 'trunc: ' + key + ' len ' + (arr && arr.length) + ' < ' + len);
    saved.push([holder, key, arr.slice(len)]);
    arr.length = len;
  }
  tailStack.push(saved);
}
function restoreTails() {
  const saved = tailStack.pop();
  assert(saved, 'restoreTails: stack rong');
  for (const [holder, key, tail] of saved) holder[key].push(...tail);
}
function countCards(arr) {
  let n = 0;
  for (const s of arr) n += (s.cards || []).length;
  return n;
}

// ---------- buoc data-driven ----------
// #1 GREET_CARDS (data-driven, theo code goc L19-66 + semantics runtime goc):
//   oldCards = copy the set 24 tho + SUPP_FIX; set 24 <- GREET_CARDS;
//   set 422.cards CHINH LA oldCards (cung array — o runtime goc do #70 push
//   {cards: oldCards}; o day gan truc tiep, khac setup v5 chi noi toi mang tho).
function stepGreet() {
  const g = MUT.greetCards;
  const s24 = content.vocab[24];
  const oldCards = s24.cards.slice();
  for (const c of oldCards) { const fix = g.suppFix[c.w]; if (fix) Object.assign(c, fix); }
  // Cross-check: oldCards (tho + SUPP_FIX) phai deep-equal JSON vocab[422].cards.
  assert(deepEqual(oldCards, content.vocab[422].cards), '#1: oldCards khong khop JSON vocab[422].cards');
  content.vocab[422].cards = oldCards;
  s24.topic = g.topic;
  s24.theme = g.theme;
  s24.cards = g.cards;
  sandbox.RB_CLASSROOM_SUPP_OLD_CARDS = oldCards;
  assert(content.vocab[422].cards === sandbox.RB_CLASSROOM_SUPP_OLD_CARDS, '#1: set422.cards !== OLD_CARDS');
  log('replay: #1 greet OK (oldCards 20, set24 <- GREET_CARDS, set422.cards === OLD_CARDS)');
}
// #20 REP (data-driven, theo code goc: guard ton tai the, Object.assign in-place).
function stepRep20() {
  let applied = 0, noop = 0;
  for (const e of MUT.rep20.entries) {
    const s = content.vocab[e.set];
    if (s && s.cards && s.cards[e.card]) { Object.assign(s.cards[e.card], e.fields); applied++; }
    else noop++;
  }
  assert(applied === 276 && noop === 1, '#20: applied=' + applied + ' noop=' + noop + ' (muon 276/1)');
  log('replay: #20 REP OK (applied 276, noop 1 — [111,19] banquet, dung nhu validator)');
}
// #26/#27 repVocab + pushOld (data-driven, ham y het code goc).
function repVocab(setIdx, pos, oldW, nw) {
  const s = content.vocab && content.vocab[setIdx];
  if (!s || !s.cards[pos] || s.cards[pos].w !== oldW) return null;
  const old = {};
  ['w', 'ipa', 'vi', 'col', 'ex', 'exv'].forEach(function (k) { old[k] = s.cards[pos][k]; });
  Object.assign(s.cards[pos], nw);
  return old;
}
function pushOld(setIdx, old) {
  if (!old) return;
  const d = content.vocab && content.vocab[setIdx];
  if (!d) return;
  if (d.cards.some(function (c) { return c.w === old.w; })) return;
  d.cards.push({ w: old.w, ipa: old.ipa, vi: old.vi, col: old.col, ex: old.ex, exv: old.exv });
}
function stepRepVocab(block) {
  const entries = MUT.repVocab.entries.filter((e) => e.block === block);
  let ok = 0, fail = 0, pushed = 0;
  for (const e of entries) {
    const old = repVocab(e.set, e.card, e.oldW, e.nw);
    if (old) { ok++; if (e.pushOldTo !== null && e.pushOldTo !== undefined) { const before = content.vocab[e.pushOldTo].cards.length; pushOld(e.pushOldTo, old); if (content.vocab[e.pushOldTo].cards.length > before) pushed++; } }
    else fail++;
  }
  log('replay: ' + block + ' repVocab OK (guard qua ' + ok + '/' + entries.length + ', fail ' + fail + ', pushOld them ' + pushed + ' the)');
  return { ok, fail, pushed };
}
// Patch use/err/col (data-driven). target: vocab|zhVocab|TC_VOCAB|TP_VOCAB.
function targetArray(t) {
  if (t === 'vocab') return content.vocab;
  if (t === 'zhVocab') return content.zhVocab;
  if (t === 'TC_VOCAB') return sandbox.TC_VOCAB;
  if (t === 'TP_VOCAB') return sandbox.TP_VOCAB;
  throw new Error('patch target la: ' + t);
}
function stepPatch(blocks) {
  const entries = MUT.patch.entries.filter((e) => blocks.includes(e.block));
  let add = 0, noop = 0, over = 0, wordFail = 0;
  for (const e of entries) {
    const arr = targetArray(e.target);
    const s = arr[e.set];
    if (!s || !s.cards || !s.cards[e.card]) throw new Error('patch ' + e.block + ': khong co the (' + e.set + ',' + e.card + ')');
    const c = s.cards[e.card];
    if (e.word !== undefined && c.w !== e.word) { wordFail++; continue; }
    for (const k of ['use', 'err', 'col']) {
      if (e[k] !== undefined) {
        if (c[k] === undefined) add++;
        else if (c[k] === e[k]) noop++;
        else over++;
        c[k] = e[k];
      }
    }
  }
  log('replay: patch ' + blocks.join(',') + ' OK (' + entries.length + ' muc; ADD ' + add + ', NOOP ' + noop + ', OVERWRITE ' + over + ', wordGuardFail ' + wordFail + ')');
  return { entries: entries.length, add, noop, over, wordFail };
}
// ---------- buoc data-driven v2.1 (W-H): 9 nhom literal con lai ----------
// #21 maps (data-driven, logic y het code goc m21.js: P0-1 nhan/track viet,
// P0-2 tram ngu phap lap, P0-5 band viet Task 2, P0-6 ten bo tu theo chu de con,
// san band vocab, P0-7 band drills + chBand typing). IIFE s25 push giu lai o
// output (span-plan "partial") nen khong chay o day.
function stepMaps21() {
  const m = MUT.maps21;
  for (const w of (content.writing || [])) {
    let track, suf;
    if (m.letterWt[w.wtype] || m.letterTy[w.type]) { track = 'G'; suf = ' · General Training'; }
    else if (w.type === 'Task 1') { track = 'A'; suf = ' · Academic'; }
    else if (w.type === 'Task 2') { track = 'AG'; suf = ' · Academic + General Training'; }
    else { track = 'N'; suf = ' · Nền tảng'; }
    w.track = track;
    if (w.title && w.title.indexOf(suf) < 0) w.title += suf;
  }
  let gr = 0;
  for (const k of Object.keys(m.gramReview)) {
    const g = content.grammar[+k];
    if (g && g.name.indexOf('ôn + nâng cao:') < 0) { g.name += ' — ôn + nâng cao: ' + m.gramReview[k]; gr++; }
  }
  for (const g of m.writingBand) for (const i of g.idx) { if (content.writing[i]) content.writing[i].band = g.band; }
  for (const k of Object.keys(m.vocabTopic)) { const s = content.vocab[+k]; if (s) s.topic = m.vocabTopic[k]; }
  for (const g of m.vocabBand) for (const i of g.idx) { if (content.vocab[i]) content.vocab[i].band = g.band; }
  for (const g of m.drillsBand) for (const i of g.idx) { if (content.writingDrills[i]) content.writingDrills[i].band = g.band; }
  for (const k of Object.keys(m.typingChBand)) { const s = content.typing[+k]; if (s) s.chBand = m.typingChBand[k]; }
  log('replay: #21 maps OK (gramReview ap ' + gr + '/' + Object.keys(m.gramReview).length +
    ', vocabTopic ' + Object.keys(m.vocabTopic).length + ', typingChBand ' + Object.keys(m.typingChBand).length + ')');
}
// #22 maps (data-driven, logic y het code goc m22.js: ROADMAP-1 can-do, ROADMAP-3
// pronFix, ROADMAP-4 level/band, ROADMAP-5 typing roadmap, ROADMAP-7 INF).
// 4 lenh push (grammar/roleplay/listening/reading) giu lai o output nen khong
// chay o day; ROADMAP-6a..6d la comment rong, khong co code.
function stepMaps22() {
  const m = MUT.maps22;
  for (const ch of sandbox.RB_CHAPTER_MAP) { if (m.canRoadmap[ch.band]) ch.can = m.canRoadmap[ch.band]; }
  let pronN = 0;
  for (const b of Object.keys(m.pronFix)) {
    const t = sandbox.RB_PRON_TOPICS_BY_BAND[b];
    if (!t) continue;
    const f = m.pronFix[b];
    t.title = f.title; t.explain = f.explain; t.examples = f.examples; t.quiz = f.quiz;
    pronN++;
  }
  if (content.grammar[8]) content.grammar[8].level = m.grammarLevel['8'];
  if (content.grammar[33]) content.grammar[33].level = m.grammarLevel['33'];
  for (const g of m.vocabBand) for (const i of g.idx) { if (content.vocab[i]) content.vocab[i].band = g.band; }
  for (const g of m.writingBand) for (const i of g.idx) { if (content.writing[i]) content.writing[i].band = g.band; }
  for (const k of Object.keys(m.typingChBandRoadmap)) { const s = content.typing[+k]; if (s) s.chBand = m.typingChBandRoadmap[k]; }
  sandbox.RB_READ_FORM_GUIDE.INF = m.readFormGuideInf;
  log('replay: #22 maps OK (canRoadmap ' + Object.keys(m.canRoadmap).length + ' band, pronFix ' + pronN +
    ' band, typingRoadmap ' + Object.keys(m.typingChBandRoadmap).length + ' muc, INF dat)');
}
// #24 ZH_GRAMMAR s4 (data-driven, logic y het code goc m24.js: thay hook/rule/
// tip/examples/quiz + speak (neu co) theo id).
function stepZhGrammarS4() {
  const byId = {};
  for (const e of MUT.zhGrammarS4.entries) byId[e.id] = e;
  let n = 0;
  for (const g of (sandbox.ZH_GRAMMAR || [])) {
    const e = byId[g.id];
    if (!e) continue;
    g.hook = e.hook; g.rule = e.rule; g.tip = e.tip; g.examples = e.examples; g.quiz = e.quiz;
    if (e.speak) g.speak = e.speak;
    n++;
  }
  assert(n === 5, '#24: ap dung ' + n + ' (muon 5)');
  log('replay: #24 zh-grammar-s4 OK (5 muc: s4-suiran/budan/ruguo/ba/bei)');
}
// #25 repRead (data-driven, ham y het code goc m25.js: thay OBJECT cau hoi co
// q === oldQ trong CONTENT.reading[pass].questions).
function stepRepRead() {
  let applied = 0, noop = 0;
  for (const e of MUT.repRead.entries) {
    const p = content.reading[e.pass];
    let done = false;
    if (p && p.questions) {
      for (let j = 0; j < p.questions.length; j++) {
        if (p.questions[j].q === e.oldQ) { p.questions[j] = e.tfng; done = true; break; }
      }
    }
    if (done) applied++; else noop++;
  }
  log('replay: #25 repRead OK (applied ' + applied + '/' + MUT.repRead.entries.length + ', noop ' + noop + ')');
  return { applied, noop };
}
// #32 listeningPlus section (data-driven, logic y het code goc m32.js: band +
// topic khop + section la Section 1/2 -> "Section 3").
function stepLpSection() {
  const FIX = MUT.lpSection.entries;
  let changed = 0;
  for (const x of (content.listeningPlus || [])) {
    for (let i = 0; i < FIX.length; i++) {
      if (x.band === FIX[i].band && x.topic === FIX[i].topic && /^Section [12]$/.test(x.section || '')) {
        x.section = 'Section 3';
        changed++;
      }
    }
  }
  log('replay: #32 lpSection OK (doi ' + changed + ' muc sang Section 3)');
  return changed;
}
// #37/#38 storyVi (data-driven, logic y het code goc m37.js/m38.js: gan
// translation cho CONTENT.reading[idx]. #38 chay sau #37 nen ghi de 23 bai
// trung idx — giu nguyen thu tu nay).
function stepStoryVi(kind) {
  const entries = MUT[kind].entries;
  let n = 0;
  for (const e of entries) {
    if (content.reading[e.idx]) { content.reading[e.idx].translation = e.translation; n++; }
  }
  log('replay: ' + kind + ' OK (gan translation ' + n + '/' + entries.length + ' bai doc)');
  return n;
}
// #58 FIX IPA (data-driven, logic y het code goc m58.js: guard w + ipa cu,
// thay ipa moi; break sau lan khop dau tien).
function stepFixIpa58() {
  const FIX = MUT.fixIpa58.entries;
  let n = 0;
  for (const s of content.vocab) {
    for (const c of (s.cards || [])) {
      for (let i = 0; i < FIX.length; i++) {
        if (c.w === FIX[i].w && c.ipa === FIX[i].old) { c.ipa = FIX[i].nw; n++; break; }
      }
    }
  }
  log('replay: #58 fixIpa OK (sua ' + n + ' the)');
  return n;
}
// #67 ZH_ROLE topics (data-driven, logic y het code goc m67.js: gan topic theo id).
function stepZhRoleTopics() {
  const byId = {};
  for (const e of MUT.zhRoleTopics.entries) byId[e.id] = e.topic;
  let n = 0;
  for (const r of sandbox.ZH_ROLE) { if (byId[r.id]) { r.topic = byId[r.id]; n++; } }
  log('replay: #67 zhRoleTopics OK (gan topic ' + n + ' record)');
  return n;
}
// TC_MOCK merge/part/byPart (data-driven, theo #30 goc L153731-153769 —
// phan merge/part/byPart; rot chay sau bang m30rot.js).
// L: base 10 (pre) + EXPAND 7 + EXPAND2 30; part bucketL; + MOCK3 53; byPart [1,2,3,4].
// R: base 6 (JSON TC_MOCK_R[0..5] bo `part`) + EXPAND 6 + EXPAND2 19; part
//    passage?7:5; + MOCK3 69; byPart [5,6,7].
// L la DU LIEU SUY RA (fix dual-source 18/12/2026, phuong an 3): 100 cau post-byPart
// duoc build SINH RA tu tc-mock-l-pre.json + EXPAND + MOCK3; ban sao 100 cau trong
// globals-tc-a.json da XOA (xem build2/reference-tc-mock-l-removed.json — chi de
// doi chieu 1 lan, KHONG phai nguon). Kiem tra sinh thay cho cross-check cu:
// du 100 cau + moi cau dung dinh dang + 10 cau goc co mat dung 1 lan.
// (R van cross-check JSON 100 cau vi base 6 cua R van lay tu globals.)
function bucketL(q) {
  const s = q.script || '';
  if (s.indexOf('Man:') >= 0 && s.indexOf('Woman:') >= 0) return 3;
  if (s.length > 150) return 4;
  return 2;
}
function byPart(arr, order) {
  const out = [];
  order.forEach(function (p) { arr.forEach(function (q) { if (q.part === p) out.push(q); }); });
  return out;
}
// Kiem tra SINH cho TC_MOCK_L (thay assert cross-check JSON 100 cau cu):
// moi cau phai dung dinh dang cau hoi nghe TC — script/q/why la chuoi khac rong,
// o la mang >= 2 chuoi, a la so nguyen trong pham vi o, part la 1..4. Cau hoi nghe
// TC khong co field `type` nhu schema cau hoi chung (question.json) nen khong
// doi `type` o day. Them: 10 cau goc tu pre-file phai co mat dung 1 lan trong
// mang sinh (khop script+q+o+a+why; part do bucketL gan nen khong so).
function checkGeneratedL(finalL, preL) {
  assert(finalL.length === 100, 'TC_MOCK_L sinh: ' + finalL.length + ' (muon 100)');
  for (let i = 0; i < finalL.length; i++) {
    const q = finalL[i];
    const bad = !q || typeof q !== 'object'
      || typeof q.script !== 'string' || !q.script
      || typeof q.q !== 'string' || !q.q
      || !Array.isArray(q.o) || q.o.length < 2 || q.o.some((x) => typeof x !== 'string')
      || !Number.isInteger(q.a) || q.a < 0 || q.a >= q.o.length
      || typeof q.why !== 'string' || !q.why
      || (q.part !== 1 && q.part !== 2 && q.part !== 3 && q.part !== 4);
    assert(!bad, 'TC_MOCK_L sinh: cau [' + i + '] sai dinh dang: ' + JSON.stringify(q));
  }
  for (const pq of preL) {
    const n = finalL.filter((q) => q.script === pq.script && q.q === pq.q
      && deepEqual(q.o, pq.o) && q.a === pq.a && q.why === pq.why).length;
    assert(n === 1, 'TC_MOCK_L sinh: cau goc "' + pq.q + '" xuat hien ' + n + ' lan (muon 1)');
  }
}
function stepTCMock() {
  // L
  const preL = MUT.tcMockLPre.questions.map((q) => Object.assign({}, q));
  const arrL = preL.concat(sandbox.TC_MOCK_L_EXPAND, sandbox.TC_MOCK_L_EXPAND2);
  arrL.forEach(function (q) { if (!q.part) q.part = bucketL(q); });
  arrL.push(...sandbox.TC_MOCK3_L);
  savedBaseL = arrL.slice(0, 10); // base 10 (by-reference) — dung cho literal R0551
  const finalL = byPart(arrL, [1, 2, 3, 4]);
  checkGeneratedL(finalL, preL); // 100 cau sinh, khong doi chieu ban sao (da xoa)
  sandbox.TC_MOCK_L = finalL;
  // R
  const baseR = globalsRaw.TC_MOCK_R.slice(0, 6).map((q) => { const c = Object.assign({}, q); delete c.part; return c; });
  const arrR = baseR.concat(sandbox.TC_MOCK_R_EXPAND, sandbox.TC_MOCK_R_EXPAND2);
  arrR.forEach(function (q) { if (!q.part) q.part = q.passage ? 7 : 5; });
  arrR.push(...sandbox.TC_MOCK3_R);
  savedBaseR = arrR.slice(0, 6); // base 6 (by-reference) — dung cho literal R0552
  const finalR = byPart(arrR, [5, 6, 7]);
  assert(finalR.length === 100, 'TC_MOCK_R sau byPart: ' + finalR.length + ' (muon 100)');
  assert(deepEqual(finalR, globalsRaw.TC_MOCK_R), 'TC_MOCK_R truoc rot KHONG khop JSON 100 cau');
  sandbox.TC_MOCK_R = finalR;
  // TP_MOCK2: JSON da post-merge (50/50/4) — KHONG push MOCK3 them (day 2 lan
  // thanh 75 se xoay sai index). Chi can link MOCK3 vao TP_MOCK2 (shared-links,
  // lam luc load) de rot #30 lan sang TP_MOCK3 nhu goc. Assert do dai JSON.
  assert(sandbox.TP_MOCK2_L.length === 50 && sandbox.TP_MOCK2_R.length === 50 && sandbox.TP_MOCK2_W.length === 4,
    'TP_MOCK2 (JSON post-merge): ' + sandbox.TP_MOCK2_L.length + '/' + sandbox.TP_MOCK2_R.length + '/' + sandbox.TP_MOCK2_W.length);
  assert(sandbox.TP_MOCK2_L.slice(25).every((q, i) => q === sandbox.TP_MOCK3_L[i]),
    'TP_MOCK2_L[25..49] phai === TP_MOCK3_L (link)');
  assert(sandbox.TP_MOCK2_R.slice(25).every((q, i) => q === sandbox.TP_MOCK3_R[i]),
    'TP_MOCK2_R[25..49] phai === TP_MOCK3_R (link)');
  assert(sandbox.TP_MOCK2_W.slice(2).every((q, i) => q === sandbox.TP_MOCK3_W[i]),
    'TP_MOCK2_W[2..3] phai === TP_MOCK3_W (link)');
  log('replay: TC_MOCK merge/part/byPart OK (L 100 sinh + kiem tra sinh, R 100 cross-check JSON; TP_MOCK2 50/50/4, MOCK3 linked)');
}

// ---------- chuoi replay chinh ----------
function replay() {
  runSlice('u7n-defs');
  trunc([[content, 'reading', 78], [content, 'listeningPlus', 26]]);
  runSlice('m02a');
  restoreTails();
  stepGreet(); // #1
  trunc([[content, 'reading', 120], [content, 'listeningPlus', 63]]);
  runSlice('m02b');
  restoreTails();
  stepRep20(); // #20
  trunc([[content, 'writing', 95], [content, 'grammar', 94], [content, 'vocab', 131], [content, 'writingDrills', 66]]);
  stepMaps21(); // #21 (s25 IIFE giu lai o output, khong chay o day)
  restoreTails();
  trunc([[content, 'writing', 95], [content, 'grammar', 94], [content, 'vocab', 131], [content, 'writingDrills', 66]]);
  // #22setup (v5): noi lai BY_BAND[b] thanh dung phan tu trong RB_PRON_TOPICS.
  vm.runInContext('(function(){ Object.keys(RB_PRON_TOPICS_BY_BAND).forEach(function(b){ for (var i=0;i<RB_PRON_TOPICS.length;i++) if (RB_PRON_TOPICS[i].band===b) { RB_PRON_TOPICS_BY_BAND[b]=RB_PRON_TOPICS[i]; break; } }); })();', sandbox);
  stepMaps22(); // #22 (4 push giu lai o output, khong chay o day)
  restoreTails();
  runSlice('m23');
  stepZhGrammarS4(); // #24
  stepRepRead(); // #25
  const r26 = stepRepVocab('#26');
  assert(r26.ok === 20 && r26.fail === 0, '#26 guard: ' + r26.ok + '/20');
  const r27 = stepRepVocab('#27');
  assert(r27.ok === 59 && r27.fail === 0, '#27 guard: ' + r27.ok + '/59');
  runSlice('m28');
  trunc([[content, 'reading', 123], [content, 'listeningPlus', 63]]);
  runSlice('m02c');
  restoreTails();
  stepTCMock();
  // #30 (phan ZH): JSON sap san [base, EXPAND3, tiep] — base 47/48/43, EXPAND3 o
  // 47..51 / 48..50 / 43..44. Cat ve 52/51/45 (da gom EXPAND3, dung nhu v5),
  // xoay (m30rot), khoi phuc duoi (tu 52/51/45).
  assert(deepEqual(sandbox.ZH_LISTENING.slice(47, 52), sandbox.ZH_LISTEN_EXPAND3), 'ZH_LISTENING[47..51] != EXPAND3');
  assert(deepEqual(sandbox.ZH_READING.slice(48, 51), sandbox.ZH_READ_EXPAND3), 'ZH_READING[48..50] != EXPAND3');
  assert(deepEqual(sandbox.ZH_WRITE.slice(43, 45), sandbox.ZH_WRITE_EXPAND3), 'ZH_WRITE[43..44] != EXPAND3');
  trunc([[sandbox, 'ZH_LISTENING', 52], [sandbox, 'ZH_READING', 51], [sandbox, 'ZH_WRITE', 45]]);
  runSlice('m30rot');
  restoreTails();
  log('replay: #30 rot OK (ZH 52/51/45 xoay, duoi khoi phuc)');
  runSlice('m31');
  stepLpSection(); // #32
  runSlice('m33');
  runSlice('m34');
  runSlice('m35');
  runSlice('m36');
  stepStoryVi('storyVi53'); // #37
  stepStoryVi('storyVi55'); // #38 (ghi de 23 bai trung idx voi #37)
  const p1 = stepPatch(['#39', '#40', '#41', '#42', '#43', '#44', '#45', '#46', '#47', '#48', '#49', '#50', '#51', '#52', '#53', '#54', '#55']);
  assert(p1.entries === 2355, 'patch #39-55 entries: ' + p1.entries);
  trunc([[content, 'grammar', 149], [content, 'reading', 182], [sandbox, 'TC_READ', 120], [sandbox, 'TP_READ', 80]]);
  runSlice('m57'); // rotList
  restoreTails();
  stepFixIpa58(); // #58
  runSlice('m66'); // TC_OPT4 (dat window.__TC_OPT4_LIST/STATS trong sandbox)
  stepZhRoleTopics(); // #67
  runSlice('m68');
  const p69 = stepPatch(['#69']);
  assert(p69.entries === 7 && p69.wordFail === 0, 'patch #69: ' + JSON.stringify(p69));
  // #70: push set 422 da co trong raw (bo qua push) — chi dat SETIDX nhu goc.
  sandbox.RB_CLASSROOM_SUPP_SETIDX = content.vocab.length - 1;
  const p71 = stepPatch(['#71']);
  assert(p71.entries === 20 && p71.wordFail === 0, 'patch #71: ' + JSON.stringify(p71));
  log('replay: #69/#70/#71 OK');
}
// ---------- assert sau replay ----------
function assertPostReplay() {
  const expect = { typing: 131, vocab: 423, grammar: 161, reading: 194, listening: 256, speaking: 168, writing: 159, trial: 16, roleplay: 91, listeningPlus: 164, writingDrills: 94, zeroTest: 6, zhVocab: 441, readingMock: 21 };
  let total = 0;
  for (const [c, n] of Object.entries(expect)) {
    assert(content[c].length === n, 'CONTENT.' + c + ' = ' + content[c].length + ' (muon ' + n + ')');
    total += n;
  }
  assert(total === 2325, 'CONTENT tong = ' + total);
  assert(countCards(content.vocab) === 8552, 'vocab cards = ' + countCards(content.vocab));
  assert(countCards(content.zhVocab) === 9649, 'zhVocab cards = ' + countCards(content.zhVocab));
  assert(countCards(sandbox.TC_VOCAB) === 5473, 'TC_VOCAB cards = ' + countCards(sandbox.TC_VOCAB));
  assert(countCards(sandbox.TP_VOCAB) === 4865, 'TP_VOCAB cards = ' + countCards(sandbox.TP_VOCAB) + ' (1612 la so the CO use/err/col, khong phai tong)');
  assert(sandbox.TC_MOCK_L.length === 100 && sandbox.TC_MOCK_R.length === 100, 'TC_MOCK 100/100');
  assert(sandbox.ZH_LISTENING.length === 127 && sandbox.ZH_READING.length === 97 && sandbox.ZH_WRITE.length === 77, 'ZH 127/97/77');
  assert(sandbox.__TC_OPT4_LIST && sandbox.__TC_OPT4_LIST.length === 429, 'TC_OPT4_LIST = ' + (sandbox.__TC_OPT4_LIST && sandbox.__TC_OPT4_LIST.length));
  assert(sandbox.__TC_OPT4_STATS && sandbox.__TC_OPT4_STATS.total === 429, 'TC_OPT4_STATS.total = ' + (sandbox.__TC_OPT4_STATS && sandbox.__TC_OPT4_STATS.total));
  let whyR = 0, whyL = 0;
  for (const b of content.reading) for (const q of (b.questions || [])) if (q.whyOrig !== undefined && q.whyU7 !== undefined) whyR++;
  for (const b of content.listeningPlus) for (const q of (b.questions || [])) if (q.whyOrig !== undefined && q.whyU7 !== undefined) whyL++;
  assert(whyR === 974, 'reading whyOrig/whyU7 = ' + whyR + ' (muon 974)');
  assert(whyL === 810, 'listeningPlus whyOrig/whyU7 = ' + whyL + ' (muon 810)');
  const whyRM = content.readingMock.some((b) => (b.questions || []).some((q) => q.whyOrig !== undefined));
  assert(!whyRM, 'readingMock khong duoc co whyOrig/whyU7');
  assert(sandbox.RB_CLASSROOM_SUPP_SETIDX === 422, 'SETIDX = ' + sandbox.RB_CLASSROOM_SUPP_SETIDX);
  assert(sandbox.RB_EXTRA_STEPS && sandbox.RB_EXTRA_STEPS.length === 1, 'RB_EXTRA_STEPS len');
  assert(content.vocab[422].cards === sandbox.RB_CLASSROOM_SUPP_OLD_CARDS, 'sharing set422.cards === OLD_CARDS');
  assert(sandbox.TP_ROLE === sandbox.TP_ROLE_V266, 'sharing TP_ROLE === TP_ROLE_V266');
  assert(sandbox.IELTS_VOCAB_EXPAND_C2.length === 92, 'C2 len 92');
  assert(sandbox.IELTS_VOCAB_EXPAND_C2[0] === content.vocab[329], 'sharing C2[0] === vocab[329]');
  assert(sandbox.IELTS_VOCAB_EXPAND_C2[91] === content.vocab[420], 'sharing C2[91] === vocab[420]');
  let byBandOk = true;
  for (const b of Object.keys(sandbox.RB_PRON_TOPICS_BY_BAND)) {
    const t = sandbox.RB_PRON_TOPICS.find((x) => x.band === b);
    if (sandbox.RB_PRON_TOPICS_BY_BAND[b] !== t) byBandOk = false;
  }
  assert(byBandOk, 'sharing RB_PRON_TOPICS_BY_BAND');
  log('assert sau replay: PASS (CONTENT 2325; vocab 8552; zhVocab 9649; TC 5473; TP 1612; why 974/810; TC_OPT4 429; sharing OK)');
}

// ---------- dien 1 template literal: leaves + restore -> chuoi (giong v1) ----------
function fillTemplate(tplText, leaves, restore, lookup) {
  const parts = tplText.split(/__MUSE_LEAF_(\d+)__/);
  if (parts.length !== leaves.length * 2 + 1) {
    throw new Error('so placeholder khong khop leaves: ' + parts.length + ' vs ' + (leaves.length * 2 + 1));
  }
  let out = parts[0];
  let restoreUsed = 0, jsonUsed = 0;
  for (let i = 0; i < leaves.length; i++) {
    const idx = Number(parts[2 * i + 1]);
    if (idx !== i) throw new Error('thu tu placeholder lech tai ' + i + ' gap ' + idx);
    const p = leaves[i];
    const key = JSON.stringify(p);
    let s;
    if (Object.prototype.hasOwnProperty.call(restore, key)) {
      s = restore[key].raw;
      restoreUsed++;
    } else {
      const v = lookup(p);
      if (v === undefined) throw new Error('khong giai duoc leaf path: ' + key);
      s = JSON.stringify(v);
      if (s === undefined) throw new Error('JSON.stringify undefined tai: ' + key);
      jsonUsed++;
    }
    out += s + parts[2 * i + 2];
  }
  return { text: out, restoreUsed, jsonUsed };
}
// ---------- phat content.js ----------
function emitContentJs() {
  const fileTpl = fs.readFileSync(path.join(TPL, 'content.js.tpl'), 'utf8');
  const assembly = JSON.parse(fs.readFileSync(path.join(TPL, 'contentjs-assembly.json'), 'utf8'));
  const prefix = {};
  for (const coll of Object.keys(assembly.counts)) {
    prefix[coll] = content[coll].slice(0, assembly.counts[coll]);
  }
  // Deep-clone truoc khi cat: prefix la slice NONG, record duoc chia se voi
  // state replay; neu cat truc tiep (arr.length=litLen) se cat luon mang cards
  // trong state replay (vocab[25] 22 -> 16) lam hong emission content-new.js.
  const prefixClone = JSON.parse(JSON.stringify(prefix));
  for (const t of assembly.truncate) {
    const p = JSON.parse(t.path);
    const arr = resolvePath(prefixClone, p);
    if (!Array.isArray(arr) || arr.length !== t.jsonLen) throw new Error('content.js truncate khong khop: ' + t.path + ' len=' + (arr && arr.length) + ' muon ' + t.jsonLen);
    arr.length = t.litLen;
  }
  // Fresh literal (JSON.stringify indent 1 — dinh dang khop goc, tru 1988 dong
  // trong goc dat truoc key use/err ma JSON.stringify khong phat; phan loai diff
  // se ghi ro day la khac biet dinh dang, khong phai du lieu).
  const lit = JSON.stringify(prefixClone, null, 1);
  const file = spliceOnce(fileTpl, '@@CONTENT_LITERAL@@', lit);
  fs.writeFileSync(path.join(OUT, 'content.js'), file, 'utf8');
  return { bytes: Buffer.byteLength(file, 'utf8'), md5: md5(file) };
}
// ---------- phat content-new.js ----------
function emitContentNewJs() {
  const spanPlan = JSON.parse(fs.readFileSync(path.join(B2, 'span-plan.json'), 'utf8'));
  let tpl = fs.readFileSync(path.join(TPL, 'content-new.js.tpl'), 'utf8');
  assert(md5(tpl) === spanPlan.tplMd5, 'tpl md5 lech span-plan (tpl da doi?)');
  // --- replacement #66: IIFE dat GEN/STATS cuoi (mirror duoi m66 goc) ---
  const gen = sandbox.__TC_OPT4_LIST;
  const stats = sandbox.__TC_OPT4_STATS;
  assert(Array.isArray(gen) && gen.length === 429, 'GEN len ' + (gen && gen.length));
  const repl66 = '(function () {\n  var GEN = ' + JSON.stringify(gen) + ';\n  var STATS = ' + JSON.stringify(stats) + ';\n  window.__TC_OPT4_STATS = STATS;\n  window.__TC_OPT4_LIST = GEN;\n})();';
  // --- replacement #70: IIFE dat OLD_CARDS + push set 422 + SETIDX + EXTRA_STEPS ---
  const set422 = content.vocab[422];
  const oldCards = content.vocab[422].cards;
  assert(oldCards === sandbox.RB_CLASSROOM_SUPP_OLD_CARDS, '#70: oldCards phai === OLD_CARDS');
  const extra = sandbox.RB_EXTRA_STEPS[0];
  // extra.setIdx phai la bien RB_SUPP (nhu restore goc R1180/R1181).
  const extraObj = Object.assign({}, extra, { setIdx: '__RB_SUPP__' });
  const extraLit2 = JSON.stringify(extraObj).split('"__RB_SUPP__"').join('RB_SUPP');
  assert(extraLit2.includes('RB_SUPP') && !extraLit2.includes('__RB_SUPP__'), '#70: extra setIdx phai la RB_SUPP');
  const repl70 = '(function () {\n  if (typeof CONTENT === "undefined") return;\n  var oldCards = ' + JSON.stringify(oldCards) + ';\n  if (typeof window !== "undefined") { window.RB_CLASSROOM_SUPP_OLD_CARDS = oldCards; }\n  if (typeof globalThis !== "undefined") { try { globalThis.RB_CLASSROOM_SUPP_OLD_CARDS = oldCards; } catch (e) {} }\n  var suppIdx = CONTENT.vocab.length;\n  CONTENT.vocab.push({ topic: ' + JSON.stringify(set422.topic) + ', theme: ' + JSON.stringify(set422.theme) + ', cards: oldCards });\n  var RB_SUPP = suppIdx;\n  if (typeof window !== "undefined") { window.RB_CLASSROOM_SUPP_SETIDX = RB_SUPP; }\n  if (typeof globalThis !== "undefined") { try { globalThis.RB_CLASSROOM_SUPP_SETIDX = RB_SUPP; } catch (e) {} }\n  var RB_CLASSROOM_SUPP_SETIDX = RB_SUPP;\n  if (typeof window !== "undefined") { window.RB_EXTRA_STEPS = [' + extraLit2 + ']; }\n  if (typeof globalThis !== "undefined") { try { globalThis.RB_EXTRA_STEPS = [' + extraLit2 + ']; } catch (e) {} }\n})();';
  // --- replacement #30: chi ASSEMBLY (push MOCK3 + byPart + merge TP_MOCK2 + ZH EXPAND3);
  // bo gan part + rot (literal da mang part + da xoay).
  const repl30 = '(function () {\n  TC_MOCK_L.push.apply(TC_MOCK_L, TC_MOCK3_L);\n  TC_MOCK_R.push.apply(TC_MOCK_R, TC_MOCK3_R);\n  function byPart(arr, order) {\n    var out = [];\n    order.forEach(function (p) { arr.forEach(function (q) { if (q.part === p) out.push(q); }); });\n    return out;\n  }\n  TC_MOCK_L = byPart(TC_MOCK_L, [1, 2, 3, 4]);\n  TC_MOCK_R = byPart(TC_MOCK_R, [5, 6, 7]);\n  TP_MOCK2_L.push.apply(TP_MOCK2_L, TP_MOCK3_L);\n  TP_MOCK2_R.push.apply(TP_MOCK2_R, TP_MOCK3_R);\n  TP_MOCK2_W.push.apply(TP_MOCK2_W, TP_MOCK3_W);\n  ZH_LISTENING.push.apply(ZH_LISTENING, ZH_LISTEN_EXPAND3);\n  ZH_READING.push.apply(ZH_READING, ZH_READ_EXPAND3);\n  ZH_WRITE.push.apply(ZH_WRITE, ZH_WRITE_EXPAND3);\n})();';
  // --- R0551: thay literal TC_MOCK_L nguyen van (tpl L3485) bang base 10 cuoi ---
  // (R0551 khong co marker; base 10 da luu by-reference o savedBaseL, gia tri cuoi
  //  sau part + rot.)
  assert(savedBaseL && savedBaseL.length === 10, 'savedBaseL phai 10');
  const r0551Lit = 'var TC_MOCK_L = ' + JSON.stringify(savedBaseL) + ';';
  // --- gop edit: removedParts (TRU #30/#66/#70 — 3 span replace, xu ly rieng duoi)
  // + 3 replace + R0551 ---
  const edits = [];
  for (const p of spanPlan.removedParts) {
    if (p.name === '#30' || p.name === '#66' || p.name === '#70') continue;
    edits.push({ start: p.start, end: p.end, insert: '', name: p.name });
  }
  const spanByName = {};
  for (const s of spanPlan.spans) spanByName[s.name] = s;
  edits.push({ start: spanByName['#66'].start, end: spanByName['#66'].end, insert: repl66, name: '#66-replace' });
  edits.push({ start: spanByName['#70'].start, end: spanByName['#70'].end, insert: repl70, name: '#70-replace' });
  edits.push({ start: spanByName['#30'].start, end: spanByName['#30'].end, insert: repl30, name: '#30-replace' });
  // Tim R0551 trong tpl (sau khi da co span plan — vi tri khong doi vi chua sua tpl).
  const r0551Anchor = tpl.indexOf('var TC_MOCK_L = [');
  assert(r0551Anchor >= 0, 'khong thay var TC_MOCK_L trong tpl');
  // bracket-match mang [ ... ] tu vi tri '['.
  const openIdx = tpl.indexOf('[', r0551Anchor);
  let depth = 0, inStr = false, esc = false, strCh = '';
  let closeIdx = -1;
  for (let i = openIdx; i < tpl.length; i++) {
    const ch = tpl[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === strCh) inStr = false;
      continue;
    }
    if (ch === '"' || ch === "'") { inStr = true; strCh = ch; continue; }
    if (ch === '[' || ch === '{') depth++;
    else if (ch === ']' || ch === '}') { depth--; if (depth === 0) { closeIdx = i; break; } }
  }
  assert(closeIdx > 0, 'khong dong duoc bracket TC_MOCK_L');
  assert(tpl[closeIdx + 1] === ';', 'sau ] TC_MOCK_L phai co ;');
  edits.push({ start: r0551Anchor, end: closeIdx + 2, insert: r0551Lit, name: 'R0551-replace' });
  // Go dong append _wf.note (filterPush): literal ZH_WRITE[11] da chua note cuoi
  // (256 ky tu, ca 2 cau); giu lai dong nay se append lan 2 -> 398 ky tu.
  // Chi go dong append, GIU lai dong `var _wf = ...` (can _wf resolve dung record).
  // Guard goc kiem "chưa có AI chấm" khong chan duoc append lan 2 vi note cuoi
  // noi "VIP có AI chấm" chu khong noi "chưa có AI chấm".
  const wfAnchor = 'if (_wf && (_wf.note || "").indexOf("chưa có AI chấm") < 0) _wf.note +=';
  const wfPos = tpl.indexOf(wfAnchor);
  assert(wfPos >= 0, 'khong thay dong append _wf.note trong tpl');
  let wfEnd = tpl.indexOf('\n', wfPos);
  assert(wfEnd > wfPos, 'khong tim duoc cuoi dong _wf append');
  edits.push({ start: wfPos, end: wfEnd + 1, insert: '', name: 'wf-note-append-remove' });
  // 2 khoi ZH_ROLE.push.apply INLINE (tpl L2304, L2391) chua 12 record p3-*
  // (idx 20-24, 25-31) — khong phai region marker nen khong duoc phat fresh.
  // Topic cua 12 record nay do #67 (m67) gan sau literal; m67 da go khoi output
  // nen phai thay mang literal bang gia tri cuoi tu replay (da co topic).
  // Tim 2 khoi bang anchor 'ZH_ROLE.push.apply(ZH_ROLE, [' + bracket-match.
  const zhRoleInline = [];
  let searchFrom = 0;
  while (true) {
    const a = tpl.indexOf('ZH_ROLE.push.apply(ZH_ROLE, [', searchFrom);
    if (a < 0) break;
    const after = tpl.slice(a, a + 60);
    if (after.includes('@@CNREGION')) { searchFrom = a + 1; continue; } // bo qua R0228 (marker)
    const openI = tpl.indexOf('[', a);
    let d = 0, inS = false, esc2 = false, strC = '', closeI = -1;
    for (let i = openI; i < tpl.length; i++) {
      const ch = tpl[i];
      if (inS) { if (esc2) esc2 = false; else if (ch === '\\') esc2 = true; else if (ch === strC) inS = false; continue; }
      if (ch === '"' || ch === "'") { inS = true; strC = ch; continue; }
      if (ch === '[' || ch === '{') d++;
      else if (ch === ']' || ch === '}') { d--; if (d === 0) { closeI = i; break; } }
    }
    assert(closeI > 0, 'khong dong duoc bracket ZH_ROLE inline');
    zhRoleInline.push({ start: openI, end: closeI + 1 });
    searchFrom = closeI + 1;
  }
  assert(zhRoleInline.length === 2, 'muon 2 khoi ZH_ROLE inline, gap ' + zhRoleInline.length);
  const zhRoleState = currentState().globals.ZH_ROLE;
  assert(zhRoleState && zhRoleState.length === 39, 'ZH_ROLE replay phai co 39 record');
  edits.push({ start: zhRoleInline[0].start, end: zhRoleInline[0].end, insert: JSON.stringify(zhRoleState.slice(20, 25)), name: 'ZH_ROLE-inline-20-24' });
  edits.push({ start: zhRoleInline[1].start, end: zhRoleInline[1].end, insert: JSON.stringify(zhRoleState.slice(25, 32)), name: 'ZH_ROLE-inline-25-31' });
  // Kiem chong lap + sap xep.
  edits.sort((a, b) => a.start - b.start);
  for (let i = 1; i < edits.length; i++) assert(edits[i].start >= edits[i - 1].end, 'edit chong lap: ' + edits[i - 1].name + ' vs ' + edits[i].name);
  // Ap edit bang segment walk (1 pass).
  let out = '';
  let pos = 0;
  const buildMap = [];
  for (const e of edits) {
    out += tpl.slice(pos, e.start);
    if (e.insert) { out += e.insert; buildMap.push({ kind: 'replace', name: e.name, at: out.length - e.insert.length, len: e.insert.length }); }
    else buildMap.push({ kind: 'remove', name: e.name, at: e.start, len: e.end - e.start });
    pos = e.end;
  }
  out += tpl.slice(pos);
  return { text: out, buildMap, spanPlan };
}

// ---------- dien region vao content-new.js (1 pass) ----------
// FORCE_FRESH: leaf-template cua cac region nay la literal TRUOC bien doi
// (vd R0556 literal 258 step, R0580 stage3 48 step) trong khi gia tri cuoi
// (JSON post-mutation + replay no-op do guard) la 304/50. So repCanon voi
// rawCanon (ca hai deu tu JSON) thi "khong doi" nhung leaf-template lai sai.
// Ep phat fresh literal tu gia tri replay.
const FORCE_FRESH = new Set(['R0556', 'R0580']);
// leafCanonCache: canon cua gia tri ma leaf-template sinh ra (literal goc,
// truoc bien doi). Dung de phat hien region "nhin nhu khong doi" (replay ==
// JSON tho) nhung leaf-template lai thieu khoa moi do bien doi them vao
// (vd topic do #67, field moi do patch). Tra null neu khong tinh duoc
// (literal chua identifier tu restore) — khi do giu hanh vi cu.
const leafCanonCache = new Map();
function leafCanon(r) {
  if (leafCanonCache.has(r.id)) return leafCanonCache.get(r.id);
  let out = null;
  try {
    const regionTpl = fs.readFileSync(path.join(TPL, 'cnew-regions', r.id + '.tpl'), 'utf8');
    const leaves = JSON.parse(fs.readFileSync(path.join(TPL, 'cnew-regions', r.id + '-leaves.json'), 'utf8'));
    const restore = JSON.parse(fs.readFileSync(path.join(TPL, 'cnew-regions', r.id + '-restore.json'), 'utf8'));
    const base = resolveSource(r, rawState);
    const b = (base && base.__narray) ? resolveNarray(base, rawState) : base;
    let lookup;
    if (base && base.__narray) {
      lookup = (p) => {
        if (p[1] === 0) return undefined;
        const ptr = base.pointers[p[0]];
        const card = rawState.content[ptr.coll][ptr.recIdx][ptr.field][ptr.elemIdx];
        return resolvePath(card, p.slice(2));
      };
    } else lookup = (p) => resolvePath(b, p);
    const f = fillTemplate(regionTpl, leaves, restore, lookup);
    const v = vm.runInNewContext('(' + f.text + ')', {});
    out = canonMd5(v);
  } catch (e) { out = null; }
  leafCanonCache.set(r.id, out);
  return out;
}
function fillRegions(text) {
  const state = currentState();
  const parts = text.split(/@@CNREGION:(R\d+)@@/);
  // parts: [text, id, text, id, ...] — so id = (parts.length-1)/2.
  const filledIds = new Set();
  let changed = 0, unchanged = 0, leavesTotal = 0, restoreTotal = 0;
  const changedIds = [];
  let out = parts[0];
  for (let i = 1; i < parts.length; i += 2) {
    const id = parts[i];
    const r = FILL_REGIONS.find((x) => x.id === id);
    assert(r, 'marker khong co trong FILL_REGIONS: ' + id);
    assert(!filledIds.has(id), 'marker lap: ' + id);
    filledIds.add(id);
    const repCanon = canonMd5(emissionValue(r, state, true));
    let filled;
    // "Khong doi" chi dung khi leaf-template cung sinh ra dung gia tri replay.
    // Neu leaf-template thieu khoa moi do bien doi them (vd topic #67) thi
    // repCanon==rawCanon (ca hai tu JSON) nhung leaf-template sai -> phat fresh.
    let useLeaf = repCanon === rawCanon[id] && !FORCE_FRESH.has(id);
    if (useLeaf) {
      const lc = leafCanon(r);
      if (lc !== null && lc !== repCanon) useLeaf = false;
    }
    if (useLeaf) {
      // Khong doi: dung lai leaf-template + restore (byte-identical voi goc).
      const regionTpl = fs.readFileSync(path.join(TPL, 'cnew-regions', id + '.tpl'), 'utf8');
      const leaves = JSON.parse(fs.readFileSync(path.join(TPL, 'cnew-regions', id + '-leaves.json'), 'utf8'));
      const restore = JSON.parse(fs.readFileSync(path.join(TPL, 'cnew-regions', id + '-restore.json'), 'utf8'));
      const base = resolveSource(r, state);
      const b = (base && base.__narray) ? resolveNarray(base, state) : base;
      let lookup;
      if (base && base.__narray) {
        lookup = (p) => {
          if (p[1] === 0) return undefined; // bat buoc co restore narray-idx
          const ptr = base.pointers[p[0]];
          const card = state.content[ptr.coll][ptr.recIdx][ptr.field][ptr.elemIdx];
          return resolvePath(card, p.slice(2));
        };
      } else lookup = (p) => resolvePath(b, p);
      const f = fillTemplate(regionTpl, leaves, restore, lookup);
      filled = f.text;
      leavesTotal += leaves.length; restoreTotal += f.restoreUsed;
      unchanged++;
    } else {
      // Da doi: fresh literal compact tu gia tri phat (trang thai replay).
      const v = emissionValue(r, state, true);
      filled = JSON.stringify(v);
      assert(filled !== undefined, 'fresh literal undefined: ' + id);
      changed++;
      changedIds.push(id);
    }
    out += filled + parts[i + 1];
  }
  assert(filledIds.size === FILL_REGIONS.length, 'so region da dien ' + filledIds.size + ' != ' + FILL_REGIONS.length);
  return { text: out, changed, unchanged, leavesTotal, restoreTotal, changedIds };
}
// ---------- main ----------
function main() {
  const t0 = Date.now();
  replay();
  assertPostReplay();
  const cjs = emitContentJs();
  log('content.js: bytes ' + cjs.bytes + ' md5 ' + cjs.md5);
  const cnew = emitContentNewJs();
  const filled = fillRegions(cnew.text);
  assert(!filled.text.includes('@@CNREGION:'), 'con marker CNREGION chua duoc thay');
  fs.writeFileSync(path.join(OUT, 'content-new.js'), filled.text, 'utf8');
  const cnewMd5 = md5(filled.text);
  log('content-new.js: bytes ' + Buffer.byteLength(filled.text, 'utf8') + ' md5 ' + cnewMd5);
  log('regions: unchanged(leaf-template) ' + filled.unchanged + ', changed(fresh) ' + filled.changed +
    ' (leaves ' + filled.leavesTotal + ', restore ' + filled.restoreTotal + ')');
  // Kiem JS hop le bang node vm (nap vao sandbox rong).
  const sb1 = { window: null, document: undefined };
  sb1.window = sb1;
  vm.createContext(sb1);
  vm.runInContext(fs.readFileSync(path.join(OUT, 'content.js'), 'utf8') + '\n;globalThis.__C=CONTENT;', sb1, { filename: 'content.js' });
  assert(sb1.__C && sb1.__C.vocab && sb1.__C.vocab.length === 89, 'content.js vm: vocab prefix 89');
  const sb2 = { window: null, document: undefined };
  sb2.window = sb2;
  vm.createContext(sb2);
  sb2.CONTENT = sb1.__C;
  vm.runInContext(fs.readFileSync(path.join(OUT, 'content-new.js'), 'utf8'), sb2, { filename: 'content-new.js' });
  log('vm check: ca 2 file nap duoc (content-new.js chay het, khong throw)');
  const stats = {
    when: new Date().toISOString(),
    contentJs: cjs,
    contentNewJs: { bytes: Buffer.byteLength(filled.text, 'utf8'), md5: cnewMd5 },
    regions: { total: FILL_REGIONS.length, unchanged: filled.unchanged, changed: filled.changed, leaves: filled.leavesTotal, restore: filled.restoreTotal },
    changedRegionIds: filled.changedIds,
    ms: Date.now() - t0,
  };
  fs.writeFileSync(path.join(B2, 'build2-stats.json'), JSON.stringify(stats, null, 2), 'utf8');
  fs.writeFileSync(path.join(B2, 'build-map.json'), JSON.stringify(cnew.buildMap, null, 2), 'utf8');
  fs.writeFileSync(path.join(B2, 'build-log.txt'), LOG.join('\n') + '\n', 'utf8');
  log('thoi gian: ' + ((Date.now() - t0) / 1000).toFixed(1) + 's');
  log('BUILD2 XONG — xem build2-stats.json / build-map.json / build-log.txt');
}
main();
