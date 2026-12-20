const origin = "https://ayzonsmoke.github.io";
const hits = new Map();
function allow(key) {
  const minute = Math.floor(Date.now() / 60000);
  if (hits.size > 2000) hits.clear();
  const last = hits.get(key);
  if (last?.minute === minute) return ++last.count <= 180;
  hits.set(key, { minute, count: 1 });
  return true;
}
export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname,
      day = new Date().toISOString().slice(0, 10);
    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Cache-Control": "no-store",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    const send = (value, status = 200) =>
      Response.json(value, { headers, status });
    if (request.method === "OPTIONS")
      return new Response(null, { status: 204, headers });
    if (path === "/") return Response.redirect(origin + "/Wordforge/", 302);
    if (!allow(request.headers.get("CF-Connecting-IP") || "edge"))
      return send({ error: "Rate limited" }, 429);
    const db = env.DB;
    const query = (sql, ...params) => db.prepare(sql).bind(...params);
    if (request.method === "GET" && path === "/scores") {
      const { results } = await query(
        "SELECT name, score, turns FROM runs WHERE day=? AND name IS NOT NULL ORDER BY score DESC, turns, rowid LIMIT 100",
        day,
      ).all();
      return send(results);
    }
    if (request.method === "GET" && path === "/season") {
      const { results } = await query(
        "WITH entries AS (SELECT *,row_number() OVER(PARTITION BY player ORDER BY day DESC) AS pos FROM runs WHERE day LIKE ? AND name IS NOT NULL) SELECT MAX(CASE WHEN pos=1 THEN name END) AS name,SUM(score) AS score,COUNT(*) AS days FROM entries GROUP BY player ORDER BY score DESC,name LIMIT 100",
        day.slice(0, 7) + "%",
      ).all();
      return send(results);
    }
    if (
      request.method !== "POST" ||
      !["/daily", "/guess", "/scores", "/withdraw"].includes(path)
    )
      return send({}, 404);
    if (Number(request.headers.get("content-length")) > 1024)
      return send({}, 413);
    const a = await request.json().catch(() => null);
    if (typeof a?.player !== "string" || !/^[0-9a-f-]{36}$/.test(a.player))
      return send({}, 400);
    if (path !== "/daily" && a.date !== day) return send({ day }, 409);
    const id = a.player;
    if (path === "/withdraw") {
      await query(
        "UPDATE runs SET name=NULL WHERE day=? AND player=?",
        day,
        id,
      ).run();
      return send({ posted: false });
    }
    let puzzle = await query(
      "SELECT answer FROM puzzles WHERE day=?",
      day,
    ).first();
    if (!puzzle) {
      const index =
        crypto.getRandomValues(new Uint32Array(1))[0] % answers.length;
      await query(
        "INSERT OR IGNORE INTO puzzles VALUES (?,?)",
        day,
        answers[index],
      ).run();
      puzzle = await query(
        "SELECT answer FROM puzzles WHERE day=?",
        day,
      ).first();
    }
    const word = puzzle.answer;
    const load = async () => {
      const record = await query(
        "SELECT guesses,name FROM runs WHERE day=? AND player=?",
        day,
        id,
      ).first();
      const rows = JSON.parse(record?.guesses || "[]"),
        marks = rows.map((g) => mark(word, g)),
        win = rows.at(-1) === word,
        done = win || rows.length === 6;
      return {
        rows,
        marks,
        win,
        done,
        score: dailyScore(rows, marks),
        posted: !!record?.name,
        date: day,
        ...(done ? { word } : {}),
      };
    };
    const state = await load();
    if (path === "/guess" && !state.done && state.rows.length === a.turn) {
      if (!words.has(a.g) || state.rows.includes(a.g)) return send({}, 400);
      await query(
        "INSERT INTO runs(day,player,guesses) VALUES(?,?,?) ON CONFLICT(day,player) DO UPDATE SET guesses=excluded.guesses WHERE guesses=?",
        day,
        id,
        JSON.stringify([...state.rows, a.g]),
        JSON.stringify(state.rows),
      ).run();
      return send(await load());
    }
    if (path === "/scores") {
      if (
        !state.done ||
        typeof a.name !== "string" ||
        !/^[A-Za-z0-9 _-]{1,16}$/.test(a.name) ||
        !a.name.trim()
      )
        return send({}, 400);
      await query(
        "UPDATE runs SET name=?,score=?,turns=? WHERE day=? AND player=? AND name IS NULL",
        a.name.trim(),
        state.score,
        state.rows.length,
        day,
        id,
      ).run();
      return send({ posted: true });
    }
    return send(state);
  },
};
