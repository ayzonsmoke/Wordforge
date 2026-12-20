const fs = require("fs");
const { answers, mark, dailyScore, combos } = require("../engine");
const rules =
  "const answers=" +
  JSON.stringify(answers) +
  ",words=new Set(" +
  JSON.stringify([...require("../data")]) +
  ");\n" +
  [mark, dailyScore, combos].join("\n");
fs.writeFileSync(
  __dirname + "/worker.mjs",
  rules + "\n" + fs.readFileSync(__dirname + "/handler.js", "utf8"),
);
