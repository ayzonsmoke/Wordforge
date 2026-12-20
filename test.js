const assert = require("node:assert/strict");
const { test } = require("node:test");
process.env.WORDFORGE_DB = ":memory:";
const server = require("./server");

const {
  mark,
  answers,
  attempts,
  visible,
  constraint,
  price,
  power,
  letters,
  combos,
  relics,
  reward,
  dailyScore,
} = require("./engine");
test("all solutions playable and duplicates respected", () => {
  const words = require("./data");
  assert(answers.length > 1200 && answers.every((w) => words.has(w)));
  assert.deepEqual(mark("APPLE", "ALLEY"), [2, 1, 0, 1, 0]);
  assert.deepEqual(mark("STEEL", "EERIE"), [1, 1, 0, 0, 0]);
  assert.deepEqual(combos("QUEEN"), [1, 1, 1]);
});
test("each letter increases in value with diminishing returns", () => {
  for (const c of letters)
    for (let n = 1; n <= 12; n++) {
      assert(price(c, n) > price(c, n - 1));
      assert(power(c, n) > power(c, n - 1));
      assert(power(c, n) - power(c, n - 1) > power(c, n + 1) - power(c, n));
    }
});
test("every answer rewards earlier daily solves", () => {
  for (const w of answers) {
    const guesses = [
      "STONE",
      "RADIO",
      "FROST",
      "WHEEL",
      "BLINK",
      "JUMPY",
    ].filter((g) => g !== w);
    let last = Infinity;
    for (let i = 0; i < 6; i++) {
      let rows = guesses.slice(0, i).concat(w),
        score = dailyScore(
          rows,
          rows.map((g) => mark(w, g)),
        );
      assert(last > score);
      last = score;
    }
  }
});
test("boss rules and legal solutions", () => {
  const q = {
    hero: 2,
    word: "STEEL",
    rows: ["TRAIL"],
    boss: 0,
    items: [41],
    extra: 1,
  };
  assert.equal(attempts(q), 4);
  q.boss = 1;
  assert.equal(visible(q, "TRAIL")[2], 3);
  q.rows.push("STONE", "TIGER");
  assert.equal(visible(q, "TRAIL")[2], 0);
  q.boss = 2;
  assert.equal(visible(q, "WHEEL")[2], 1);
  q.boss = 3;
  assert(!constraint(q, "BUMPY"));
  assert(constraint(q, q.word));
});
test("all relics, heroes and combined effects produce finite rewards", () => {
  const s = {
    prestige: 1,
    lv: [1, 1, 1, 2],
    skills: [1, 2, 3],
    levels: { Q: 8 },
  };
  const q = {
    hero: 0,
    boss: 3,
    word: "QUEEN",
    rows: ["QUEEN"],
    streak: 3,
    used: [0, 0, 0],
    items: [],
    extra: 0,
    chain: 3,
  };
  assert.equal(relics.length, 42);
  for (let i = 0; i < 5; i++) {
    q.hero = i;
    for (const items of [...relics.keys()]
      .map((k) => [k])
      .concat([[...relics.keys()]])) {
      q.items = items;
      const result = reward(s, q);
      assert(
        result.points > 0 &&
          Number.isFinite(result.points) &&
          result.coins > 0 &&
          result.crystals >= 0,
      );
    }
  }
});
test("server controls puzzle, attempts, score and monthly ranking", async (t) => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const base = "http://127.0.0.1:" + server.address().port;
  let first = await fetch(base + "/daily"),
    state = await first.json(),
    date = state.date;
  const cookie = first.headers.get("set-cookie").split(";")[0];
  assert(!state.word);
  const post = (path, data) =>
    fetch(base + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie },
      body: JSON.stringify({ date, ...data }),
    });
  assert.equal(
    (await post("/scores", { name: "Ada", score: 555 })).status,
    400,
  );
  assert.equal((await post("/guess", { g: "ZZZZZ", turn: 0 })).status, 400);
  for (const g of ["TIGER", "FAITH", "STONE", "SHARE", "FORGE", "NIGHT"]) {
    if (state.done) break;
    const turn = state.rows.length;
    state = await (await post("/guess", { g, turn })).json();
    assert.equal(state.rows.length, turn + 1);
    assert.deepEqual(await (await post("/guess", { g, turn })).json(), state);
    if (!state.done) assert(!state.word);
  }
  assert(state.done && state.word);
  assert.equal((await post("/scores", { name: "<test>" })).status, 400);
  await post("/scores", { name: "Ada", score: 999999 });
  await post("/scores", { name: "Ava" });
  assert.deepEqual(await (await fetch(base + "/scores")).json(), [
    { name: "Ada", score: state.score, turns: state.rows.length },
  ]);
  assert.deepEqual(await (await fetch(base + "/season")).json(), [
    { name: "Ada", score: state.score, days: 1 },
  ]);
});
