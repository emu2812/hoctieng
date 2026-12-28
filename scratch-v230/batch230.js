// batch230.js — helper dung chung cho cac probe kiem batch cu theo slice chi so.
// v230 gop 28 lan bo ZH: 32 bo bi gop (donor) bien mat, the cua chung chuyen vao bo
// nhan (receiver) o vi tri offset; cac bo con lai chi dich chi so (newIdx =
// oldIdx - so bo bi gop co idx nho hon). Slice theo chi so CU khong con dung nua:
// phai lay dung PHAN THE cua tung bo cu (receiver: receiverOldN the dau; donor:
// donorOldN the tu offset trong bo nhan; bo thuong: ca bo tai chi so moi).
// topic/hsk/hskNote lay tu BO CU (backup pre-v230) de giu dung danh tinh batch;
// cards lay tu kho MOI tai vi tri moi. Tong the cua batch KHONG DOI sau gop.
// Dung: batchPortions(Z, a, b) tra ve danh sach {oldIdx, newIdx, hsk, topic,
// hskNote, cards} cho cac bo cu co idx trong [a, b).
const fs = require("fs");
const { resolveBackupPath } = require("../backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const path = require("path");
const MIG = JSON.parse(fs.readFileSync(path.join(__dirname, "migration_v230.json"), "utf8"));
const REMOVED = MIG.removed.slice().sort((a, b) => a - b);
const DONOR = {}; // oldIdx -> { to: receiverNewIdx, off: offset }
const RECEIVER = {}; // oldIdx -> { newIdx, oldN }
MIG.merges.forEach((m) => {
  RECEIVER[m.receiver] = { newIdx: m.receiverNewIdx, oldN: m.receiverOldN };
  m.donors.forEach((d) => { DONOR[d.donor] = { to: d.receiverNewIdx, off: d.offset }; });
});
function newIdxOf(old) { let n = 0; for (const r of REMOVED) if (r < old) n++; return old - n; }
// Chi so CU cua mot bo o chi so MOI (dao cua newIdxOf; bo nhan -> idx cu cua bo nhan).
let _oldByNewMap = null;
function oldIdxOfNew(ni) {
  if (!_oldByNewMap) {
    _oldByNewMap = {};
    for (let old = 0; old < 473; old++) {
      if (DONOR[old]) continue;
      _oldByNewMap[newIdxOf(old)] = old;
    }
  }
  return _oldByNewMap[ni];
}
let _oldZ = null;
function oldZhVocab() {
  if (!_oldZ) {
    const { loadAll } = require(path.join(__dirname, "..", "scratch-v214", "loader.js"));
    /* SUA v274: snapshot pre-v230 nap cung content.js TRUOC DEDUP (backup-v274-pre):
       P-block EN trong snapshot gan use theo chi so cu; standalone da don 96 the
       trung (v274) nen chi so cu vuot pham vi -> throw o loadAll. */
    _oldZ = loadAll(path.join(__dirname, "content-new.js.pre-v230"), resolveBackupPath(path.join(__dirname, "..", "..", "luu-tru-web-cu", "backup-v274-pre", "content.js"))); /* SUA 27/12 v321: duong dan backup-v274-pre doi theo thu muc luu-tru-web-cu (parent doi 27/12) */
  }
  return _oldZ;
}
// Phan the cua mot bo CU trong kho MOI (Z = zhVocab hien tai).
function portionOf(Z, oldIdx) {
  const old = oldZhVocab()[oldIdx];
  if (!old) return null;
  const meta = { oldIdx, hsk: old.hsk, topic: old.topic, hskNote: old.hskNote };
  if (DONOR[oldIdx]) {
    const d = DONOR[oldIdx];
    const recv = MIG.merges.find((m) => m.receiverNewIdx === d.to);
    const donorInfo = recv.donors.find((x) => x.donor === oldIdx);
    const s = Z[d.to];
    if (!s) return null;
    return Object.assign(meta, { newIdx: d.to, cards: (s.cards || []).slice(d.off, d.off + donorInfo.donorOldN) });
  }
  const ni = newIdxOf(oldIdx);
  const s = Z[ni];
  if (!s) return null;
  if (RECEIVER[oldIdx]) return Object.assign(meta, { newIdx: ni, cards: (s.cards || []).slice(0, RECEIVER[oldIdx].oldN) });
  return Object.assign(meta, { newIdx: ni, cards: s.cards || [] });
}
function batchPortions(Z, a, b) {
  const out = [];
  for (let i = a; i < b; i++) { const p = portionOf(Z, i); if (p) out.push(p); }
  return out;
}
// Bo CU chua the o vi tri (chi so MOI si, vi tri the ci) trong kho hien tai.
// Bo gop: the dau thuoc bo nhan, the tiep theo thuoc tung bo donor theo offset.
function oldSetOfCard(si, ci) {
  const m = MIG.merges.find((x) => x.receiverNewIdx === si);
  if (!m) return oldIdxOfNew(si);
  let pos = m.receiverOldN;
  if (ci < pos) return m.receiver;
  for (const d of m.donors) { if (ci < pos + d.donorOldN) return d.donor; pos += d.donorOldN; }
  return m.receiver;
}
module.exports = { REMOVED, DONOR, RECEIVER, newIdxOf, oldIdxOfNew, oldSetOfCard, portionOf, batchPortions, oldZhVocab };
