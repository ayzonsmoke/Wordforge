const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");
const { dailyWord, dailyScore, mark, answers } = require("./engine");
const words = require("./data");
const db = new DatabaseSync(
  process.env.WORDFORGE_DB || path.join(__dirname, "scores.sqlite"),
);
const assets = {
  "favicon.svg": "image/svg+xml",
  "banner.webp": "image/webp",
  "small.webp": "image/webp",
  "index.html": "text/html",
  "style.css": "text/css",
  "title.woff2": "font/woff2",
  "body.woff2": "font/woff2",
  "dawn.webp": "image/webp",
  "relics.webp": "image/webp",
  "heroes.webp": "image/webp",
  "sky.webp": "image/webp",
  "shine.css": "text/css",
  "forge.webp": "image/webp",
  "licenses.txt": "text/plain",
};
for (const f of ["game", "engine", "data", "art", "panels", "fx"])
  assets[f + ".js"] = "text/javascript";

const { randomUUID, randomInt } = require("node:crypto");
db.exec(`
 CREATE TABLE IF NOT EXISTS calendar(date TEXT PRIMARY KEY,word TEXT);
 CREATE TABLE IF NOT EXISTS players(id TEXT PRIMARY KEY);
 CREATE TABLE IF NOT EXISTS rounds(date TEXT,id TEXT,guesses TEXT,PRIMARY KEY(date,id));
 CREATE TABLE IF NOT EXISTS ranks(day TEXT,id TEXT,name TEXT,score INTEGER,turns INTEGER,PRIMARY KEY(day,id));
`);
const buckets = new Map();
function allowed(ip) {
  const minute = Math.floor(Date.now() / 60000);
  if (buckets.size > 5000)
    for (const [k, v] of buckets) if (v.minute !== minute) buckets.delete(k);
  const current = buckets.get(ip);
  if (!current || current.minute !== minute) {
    buckets.set(ip, { minute, n: 1 });
    return true;
  }
  return ++current.n <= 160;
}
function session(req, res) {
  const cookie = req.headers.cookie?.match(
    /(?:^|; )wf=([0-9a-f-]{36})(?:;|$)/,
  )?.[1];
  if (cookie && db.prepare("SELECT 1 FROM players WHERE id=?").get(cookie))
    return cookie;
  const id = randomUUID();
  db.prepare("INSERT INTO players VALUES(?)").run(id);
  res.setHeader(
    "Set-Cookie",
    "wf=" +
      id +
      "; Max-Age=31536000; HttpOnly; SameSite=Strict; Path=/" +
      (process.env.SECURE_COOKIE === "1" ? "; Secure" : ""),
  );
  return id;
}
function puzzle(date) {
  const cached = db.prepare("SELECT word FROM calendar WHERE date=?").get(date);
  if (cached) return cached.word;
  const recent = db
    .prepare("SELECT word FROM calendar ORDER BY date DESC LIMIT 60")
    .all()
    .map((x) => x.word);
  const pool = answers.filter((w) => !recent.includes(w));
  const chosen = pool[randomInt(pool.length)];
  db.prepare("INSERT OR IGNORE INTO calendar VALUES(?,?)").run(date, chosen);
  return db.prepare("SELECT word FROM calendar WHERE date=?").get(date).word;
}
function dailyState(date, id, word, rows) {
  const marks = rows.map((g) => mark(word, g)),
    win = rows.at(-1) === word,
    done = win || rows.length === 6;
  const posted = !!db
    .prepare("SELECT 1 FROM ranks WHERE day=? AND id=?")
    .get(date, id);
  return {
    date,
    rows,
    marks,
    win,
    done,
    score: dailyScore(rows, marks),
    posted,
    ...(done ? { word } : {}),
  };
}
const server = http.createServer(async (req, res) => {
  const date = new Date().toISOString().slice(0, 10);
  function send(code, data = {}, format = "application/json") {
    res.writeHead(code, {
      "Content-Type": format,
      "Cache-Control": format === "application/json" ? "no-store" : "no-cache",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; object-src 'none'",
    });
    res.end(format === "application/json" ? JSON.stringify(data) : data);
  }
  try {
    const url = req.url.split("?")[0];
    if (req.method === "GET") {
      let file = url === "/" ? "index.html" : url.slice(1);
      if (Object.hasOwn(assets, file))
        return send(
          200,
          fs.readFileSync(path.join(__dirname, file)),
          assets[file],
        );
      if (url === "/scores")
        return send(
          200,
          db
            .prepare(
              "SELECT name,score,turns FROM ranks WHERE day=? ORDER BY score DESC,turns,rowid LIMIT 100",
            )
            .all(date),
        );
      if (url === "/season")
        return send(
          200,
          db
            .prepare(
              "WITH recent AS (SELECT *,row_number() OVER(PARTITION BY id ORDER BY day DESC) AS pos FROM ranks WHERE day LIKE ?) SELECT MAX(CASE WHEN pos=1 THEN name END) AS name,SUM(score) AS score,COUNT(*) AS days FROM recent GROUP BY id ORDER BY score DESC,name LIMIT 100",
            )
            .all(date.slice(0, 7) + "%"),
        );
      if (url !== "/daily") return send(404);
    } else if (req.method !== "POST" || !["/guess", "/scores"].includes(url))
      return send(405);
    if (!allowed(req.socket.remoteAddress)) return send(429);
    let body;
    if (req.method === "POST") {
      if (
        req.headers["content-type"] !== "application/json" ||
        req.headers["sec-fetch-site"] === "cross-site"
      )
        return send(400);
      let data = "";
      for await (const chunk of req) {
        data += chunk;
        if (data.length > 1024) return send(413);
      }
      body = JSON.parse(data);
      if (body?.date !== date) return send(400);
    }
    const id = session(req, res),
      word = puzzle(date);
    const rows = JSON.parse(
      db
        .prepare("SELECT guesses FROM rounds WHERE date=? AND id=?")
        .get(date, id)?.guesses || "[]",
    );
    let state = dailyState(date, id, word, rows);
    if (url === "/guess" && !state.done && body.turn === rows.length) {
      if (!words.has(body.g) || rows.includes(body.g)) return send(400);
      rows.push(body.g);
      db.prepare("INSERT OR REPLACE INTO rounds VALUES(?,?,?)").run(
        date,
        id,
        JSON.stringify(rows),
      );
      state = dailyState(date, id, word, rows);
    }
    if (url === "/scores") {
      if (
        !state.done ||
        typeof body.name !== "string" ||
        !body.name.trim() ||
        !/^[A-Za-z0-9 _-]{1,16}$/.test(body.name)
      )
        return send(400);
      db.prepare("INSERT OR IGNORE INTO ranks VALUES(?,?,?,?,?)").run(
        date,
        id,
        body.name.trim(),
        state.score,
        rows.length,
      );
      return send(200, { posted: true });
    }
    return send(200, state);
  } catch (e) {
    if (!(e instanceof SyntaxError)) console.error(e);
    send(e instanceof SyntaxError ? 400 : 500);
  }
});
if (require.main === module)
  server.listen(
    Number(process.env.PORT || 3000),
    process.env.HOST || "127.0.0.1",
    () =>
      console.log(
        "Wordforge running at http://" +
          server.address().address +
          ":" +
          server.address().port,
      ),
  );
module.exports = server;

