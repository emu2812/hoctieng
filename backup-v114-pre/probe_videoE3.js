// Probe jsdom E3: render slot cho 22 khoa moi/tinh chinh, 0 loi.
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
const exp = {
  "zhPractice:listenExtra1": ["z9YYq6e9cLU", 0, 545], "zhPractice:listenExtra2": ["CDlfPWJrS5I", 0, 176],
  "zhPractice:listenExtra3": ["eTMt643IrtI", 0, 1599], "zhPractice:listenExtra8": ["TZ7aYInp86U", 0, 431],
  "zhPractice:xiaoyun01": ["y8MrvMfLV9o", 0, 239], "zhPractice:xiaoyun02": ["cNDhoF-4j70", 0, 227],
  "zhPractice:xiaoyun03": ["cuVH6yixNQ0", 0, 256], "zhPractice:xiaoyun04": ["FjF8beCbN-E", 0, 237],
  "zhPractice:xiaoyun05": ["mv12IyLC5G4", 0, 255], "zhPractice:xiaoyun06": ["uak-YkMzcIM", 0, 243],
  "zhPractice:xiaoyun07": ["WLPnV8I2bOs", 0, 254], "zhPractice:xiaoyun08": ["220SPiohH6o", 0, 194],
  "zhPractice:xiaoyun11": ["EkPuqbFkQ0U", 0, 266], "zhPractice:xiaoyun12": ["lffZmKvM6gE", 0, 191],
  "zhPractice:xiaoyun13": ["KUvM65cTdck", 0, 251], "zhPractice:xiaoyun14": ["MACXxgJUf4A", 0, 180],
  "zhPractice:xiaoyun15": ["PnzpkBo0jnc", 0, 315], "zhPractice:xiaoyun16": ["_7uD0lIkfes", 0, 221],
  "zhPractice:xiaoyun22": ["koIh4DpkQ9E", 0, 240], "zhSpeak:chaohoi3": ["gI4NInzzjOs", 0, 315],
  "zhPh:pairs": ["QoT57Mai2CM", 0, 39], "zhPh:song": ["ovh5asU80nI", 0, 122],
};
let ok = 0, bad = [];
Object.entries(exp).forEach(([k, [id, s, e]]) => {
  const slot = w.eval("videoSlotHTML(" + JSON.stringify(k) + ")");
  const good = slot.includes("youtube-nocookie.com/embed/" + id) && slot.includes("start=" + s) && slot.includes("end=" + e) && !slot.includes("watch?v=");
  if (good) ok++; else bad.push(k);
});
console.log("PROBE E3: " + ok + "/" + Object.keys(exp).length + " slot OK" + (bad.length ? " :: LOI: " + JSON.stringify(bad) : ""));
process.exit(bad.length ? 1 : 0);
