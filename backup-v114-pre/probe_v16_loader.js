/* Kiem tra loader: mo index.html qua jsdom fromFile, de trinh duyet tu nap
   cac script theo tag src (sau khi sua tag ve config.js/content.js). */
const { JSDOM } = require("jsdom");
(async () => {
  const dom = await JSDOM.fromFile("/home/hatch/workspace/ielts-rebuild/index.html", {
    url: "file:///home/hatch/workspace/ielts-rebuild/index.html",
    resources: "usable",
    runScripts: "dangerously",
    pretendToBeVisual: true,
  });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  await new Promise((r) => setTimeout(r, 4000));
  const app = w.document.querySelector("main") || w.document.getElementById("app");
  const t = (app ? app.textContent : "").replace(/\s+/g, " ").trim();
  console.log("loader main len: " + t.length + " | " + JSON.stringify(t.slice(0, 200)));
  const errs = [];
  w.addEventListener("error", (e) => errs.push(e.message));
  console.log("loader xong (co loi load script thi main se rong hoac ngan)");
  dom.window.close();
})().catch((e) => { console.log("loader loi: " + e.message); process.exit(1); });
