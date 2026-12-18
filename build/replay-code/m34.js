// m34.js — code goc trich NGUYEN VAN tu content-new.js (cay nhap).
// Nguon: L168673-168695. Muc dich: #34: dan xen id moi vao TC_STAGES[0..1].steps.
// KHONG sua tay file nay: sua bang cach trich lai tu file goc (build2/extract-replay-code.js).
// Logic bien doi giu lai trong script build (co version Git); file sinh ra (build2/out/) khong chua code nay.
(function () {
  function insertKind(stageIdx, ids, kindLetter) {
    var st = TC_STAGES[stageIdx]; if (!st) return;
    var pos = [];
    st.steps.forEach(function (id, i) { if (id[0] === kindLetter) pos.push(i); });
    var todo = [];
    ids.forEach(function (id, j) {
      if (st.steps.indexOf(id) >= 0) return;
      // Dan deu that su: moi vi tri cung loai cu nhan xap xi ids.length/pos.length bai moi,
      // khong don sau vi tri dau tien (cong thuc cu (j+1)*pos/(ids+1)-1 kep ve 0 lam
      // 6 bai Nghe moi don sau l3 o chang 600, khien 10 nut dau chang chi co 2 loai
      // va rot check roadmap_groups "10 nut dau co >= 3 loai").
      var at = Math.floor(j * pos.length / ids.length);
      todo.push({ after: pos[at], j: j, id: id });
    });
    todo.sort(function (a, b) { return (b.after - a.after) || (b.j - a.j); });
    todo.forEach(function (t) { st.steps.splice(t.after + 1, 0, t.id); });
  }
  insertKind(0, ["l44", "l45", "l46", "l47", "l48", "l49", "l50", "l51", "l52", "l53", "l54", "l55", "l56", "l57", "l58", "l59", "l60", "l61", "l62", "l63", "l64", "l65", "l66", "l67", "l68", "l69"], "l");
  insertKind(0, ["r43", "r44", "r45", "r46", "r47", "r48", "r49", "r50", "r51", "r52", "r53", "r54", "r55", "r56", "r57", "r58", "r59", "r60", "r61", "r62"], "r");
  insertKind(1, ["l70", "l71", "l72", "l73", "l74", "l75", "l76", "l77", "l78", "l79", "l80", "l81", "l82", "l83", "l84", "l85", "l86", "l87", "l88", "l89", "l90", "l91", "l92", "l93", "l94", "l95", "l96", "l97", "l98", "l99"], "l");
  insertKind(1, ["r63", "r64", "r65", "r66", "r67", "r68", "r69", "r70", "r71", "r72", "r73", "r74", "r75", "r76", "r77", "r78", "r79", "r80", "r81", "r82"], "r");
})();
