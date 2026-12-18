// m35.js — code goc trich NGUYEN VAN tu content-new.js (cay nhap).
// Nguon: L168702-168720. Muc dich: #35: dan xen id moi vao TC_STAGES[2..3].steps.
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
      var at = Math.floor(j * pos.length / ids.length);
      todo.push({ after: pos[at], j: j, id: id });
    });
    todo.sort(function (a, b) { return (b.after - a.after) || (b.j - a.j); });
    todo.forEach(function (t) { st.steps.splice(t.after + 1, 0, t.id); });
  }
  insertKind(2, ["l100","l101","l102","l103","l104","l105","l106","l107","l108","l109","l110","l111","l112","l113","l114","l115","l116","l117","l118","l119","l120","l121","l122","l123","l124","l125","l126","l127","l128","l129"], "l");
  insertKind(2, ["r83","r84","r85","r86","r87","r88","r89","r90","r91","r92","r93","r94","r95","r96","r97","r98","r99","r100","r101"], "r");
  insertKind(3, ["l130","l131","l132","l133","l134","l135","l136","l137","l138","l139","l140","l141","l142","l143","l144","l145","l146","l147","l148","l149","l150","l151","l152","l153","l154","l155","l156","l157","l158","l159"], "l");
  insertKind(3, ["r102","r103","r104","r105","r106","r107","r108","r109","r110","r111","r112","r113","r114","r115","r116","r117","r118","r119"], "r");
})();
