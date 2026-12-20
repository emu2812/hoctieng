/* SUA 11/12 v294: quiz shadowing 348 cau da bo han (QT-34 + chan hai); thay bang kiem tra 3 cau sub6 co metadata validated. */
const fs=require("fs");const src=fs.readFileSync(__dirname+"/index.html","utf8");
let pass=0,fail=0;function check(n,c){if(c){pass++;console.log("PASS "+n)}else{fail++;console.log("FAIL "+n)}}
check("quiz shadowing ham da bo",!src.includes("phShadowQuizQs")&&!src.includes("shadowQuizBox"));
check("cau kiem tra sub6 co validated",src.includes("validated"));
check("khong chu trong video vua xem",!src.includes("trong video vừa xem"));
console.log("TONG QUIZ SHADOWING V294: "+pass+" PASS, "+fail+" FAIL");process.exit(fail?1:0);
