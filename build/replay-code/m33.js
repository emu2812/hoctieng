// m33.js — code goc trich NGUYEN VAN tu content-new.js (cay nhap).
// Nguon: L159319-159341. Muc dich: #33: dan xen id moi vao TP_STAGES[1..3].steps.
// KHONG sua tay file nay: sua bang cach trich lai tu file goc (build2/extract-replay-code.js).
// Logic bien doi giu lai trong script build (co version Git); file sinh ra (build2/out/) khong chua code nay.
(function () {
  function insertKind(stageIdx, ids, kindLetter) {
    var st = TP_STAGES[stageIdx]; if (!st) return;
    var pos = [];
    st.steps.forEach(function (id, i) { if (id[0] === kindLetter) pos.push(i); });
    // DOT DAN-XEN 01/11: chen deu cac id moi giua cac vi tri cung loai hien co
    // (thay vi don tat ca sau vi tri cung loai cuoi cung) de giu luong xen ke.
    var todo = [];
    ids.forEach(function (id, j) {
      if (st.steps.indexOf(id) >= 0) return;
      var at = Math.floor((j + 1) * pos.length / (ids.length + 1)) - 1;
      if (at < 0) at = 0;
      todo.push({ after: pos[at], j: j, id: id });
    });
    todo.sort(function (a, b) { return (b.after - a.after) || (b.j - a.j); });
    todo.forEach(function (t) { st.steps.splice(t.after + 1, 0, t.id); });
  }
  insertKind(1, ["l60", "l61", "l62", "l63"], "l");
  insertKind(1, ["r64", "r65", "r66"], "r");
  insertKind(2, ["l64", "l65", "l66", "l67"], "l");
  insertKind(2, ["r67", "r68", "r69"], "r");
  insertKind(3, ["l68", "l69"], "l");
})();
