function btn(action, name, cls = "secondary") {
  return (
    '<button class="' + cls + '" data-do="' + action + '">' + name + "</button>"
  );
}
function line(name, info, action = "", label = "") {
  return (
    '<div class="line"><div>' +
    name +
    "<small>" +
    info +
    "</small></div>" +
    (action ? btn(action, label) : "") +
    "</div>"
  );
}

const $ = (q) => document.querySelector(q),
  dialog = $("dialog"),
  day = () => new Date().toISOString().slice(0, 10),
  local = location.protocol === "file:";
const random = (a) => a[Math.floor(Math.random() * a.length)];
const sample = (a, n) => {
  a = [...a];
  return Array.from(
    { length: Math.min(n, a.length) },
    () => a.splice(Math.floor(Math.random() * a.length), 1)[0],
  );
};
const abilities = ["Hint", "Eliminate", "Extra try"],
  glyphs = ["hint", "cut", "plus"];
const cleanName = (n) =>
  String(n || "")
    .replace(/[^a-z0-9 _-]/gi, "")
    .slice(0, 16);
let s = {
  coins: 20,
  rare: "",
  theme: "Dusk",
  lv: [0, 0, 0, 0],
  prestige: 0,
  wins: 0,
  best: 0,
  scores: [],
  levels: {},
  skills: [0, 0, 0],
  crystals: 0,
  found: [],
  claims: [],
  lifetime: 0,
  kills: [],
  elites: 0,
  quick: 0,
  pairs: 0,
  maxStreak: 0,
  name: "",
  skin: "Classic",
  music: 15,
  effects: 55,
  ambience: 12,
  weather: "Cycle",
  motion: !matchMedia("(prefers-reduced-motion: reduce)").matches,
  ...JSON.parse(localStorage.getItem("wordforge1") || "{}"),
};
if (s.muted) {
  s.effects = s.ambience = s.music = 0;
  delete s.muted;
}
let mode = "endless",
  r,
  input = "",
  busy = false,
  timer,
  token = 0,
  selected = "E";
function fresh(hero = 0, old = {}, step = 1, node = -1, phase = 1) {
  let recent = old.recent || [];
  return {
    hero,
    word: random(answers.filter((w) => !recent.includes(w))),
    score: old.score || 0,
    streak: old.streak || 0,
    chain: old.chain || 0,
    items: [...(old.items || [])],
    recent,
    chart: old.chart,
    trail: old.trail,
    mods: old.mods,
    step,
    node,
    boss: node === 6 ? step / 5 - 1 : -1,
    phase,
    spent: phase > 1 ? old.spent.map((n, i) => n + old.used[i]) : [0, 0, 0],
    used: [0, 0, 0],
    cuts: [],
    hints: [],
    rows: [],
    extra: 0,
    earned: 0,
  };
}
function prepare(q) {
  if (q.hero === 1) q.hints.push(0);
  if (q.items.includes(33)) {
    const v = [...q.word].findIndex(
      (c, i) => "AEIOU".includes(c) && !q.hints.includes(i),
    );
    if (v >= 0) q.hints.push(v);
  }
  q.cuts = sample(
    [...letters].filter((c) => !q.word.includes(c)),
    [0, 1, 3, 3][s.skills[2]] + (q.items.includes(35) ? 4 : 0),
  );
  return q;
}
if (!s.version) {
  s.lifetime = s.wins;
  s.maxStreak = s.run?.streak || 0;
  if (s.run) {
    s.run = { ...fresh(), ...s.run };
    s.run.used = [s.run.hints.length, +!!s.run.cuts.length, s.run.extra];
    if (s.run.done && s.run.win) s.run.offers = sample([...relics.keys()], 3);
  }
  s.version = 2;
}
r = s.run ??= prepare(fresh());
const daily = () => mode === "daily",
  adv = () => mode === "adventure";
function save() {
  s.lastMode = mode;
  localStorage.setItem("wordforge1", JSON.stringify(s));
}
function put(q) {
  r = q;
  if (adv()) s.adventure = q;
  else if (!daily()) s.run = q;
  input = "";
  render();
}
function toast(msg) {
  clearTimeout(timer);
  $("#toast").textContent = msg;
  timer = setTimeout(() => ($("#toast").textContent = ""), 2050);
}
function show(title, body, wide = false) {
  $("#toast").textContent = "";
  dialog.classList.toggle("wide", wide);
  $("#content").innerHTML = "<h2>" + title + "</h2>" + body;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
const globalBoard = location.hostname === "ayzonsmoke.github.io";
const endpoint = "https://wordforge-ranks.waxyechidna64.chatgpt.site";
async function api(url, data) {
  if (globalBoard) {
    let player = localStorage.getItem("wf-player-v2");
    if (!player) {
      player = crypto.randomUUID();
      localStorage.setItem("wf-player-v2", player);
    }
    const result = await fetch(endpoint + url, {
      cache: "no-store",
      credentials: "omit",
      signal: AbortSignal.timeout(16000),
      ...(data || url === "/daily"
        ? { method: "POST", body: JSON.stringify({ ...data, player }) }
        : {}),
    });
    if (!result.ok) throw Error("Leaderboard unavailable");
    return result.json();
  }

  const res = await fetch(
    url,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : { cache: "no-store" },
  );
  if (!res.ok) throw Error("Unavailable");
  return res.json();
}
async function switchMode(m) {
  if (m === "adventure" && !s.adventure) return chooseHero("adventure");
  if (m === "daily") {
    let q;
    if (local) {
      if (s.dailyV2?.date !== day())
        s.dailyV2 = {
          ...fresh(),
          word: dailyWord(day()),
          date: day(),
          marks: [],
        };
      q = s.dailyV2;
    } else {
      busy = true;
      try {
        q = await api("/daily");
      } catch {
        toast("Daily server unavailable. Try again later.");
        return;
      } finally {
        busy = false;
      }
    }
    r = q;
  } else r = m === "adventure" ? s.adventure : s.run;
  mode = m;
  input = "";
  render();
  if (adv() && r.map) return route();
  if (r.done) return result();
}
function charges() {
  if (daily()) return [0, 0, 0];
  return [
    1 +
      s.lv[0] +
      (r.mods?.[2] || 0) +
      Number(s.skills[2] === 3) +
      Number(r.items.includes(34)) +
      Number(r.node === 0),
    r.hero === 3 ? 0 : s.lv[1],
    r.boss === 0 || attempts(r) >= 8 ? 0 : s.lv[2],
  ].map((n, i) => Math.max(0, n - r.used[i] - r.spent[i]));
}
function marksAt(i) {
  return daily() ? r.marks[i] : visible(r, r.rows[i]);
}
function known() {
  let k = {};
  r.rows.forEach((g, t) =>
    marksAt(t).forEach((v, i) => {
      if (v !== 3) k[g[i]] = Math.max(k[g[i]] || 0, v);
    }),
  );
  for (const c of r.cuts || []) k[c] = 0;
  return k;
}
function clues() {
  return [...r.word]
    .map((c, i) =>
      r.hints.includes(i) || r.rows.some((g, t) => marksAt(t)[i] === 2)
        ? c
        : "_",
    )
    .join("");
}
function limit() {
  return daily() ? 6 : attempts(r);
}
function render(pop = false) {
  save();
  token++;
  document.body.dataset.theme = s.theme;
  document.body.dataset.weather = s.weather;
  document.body.dataset.skin = s.skin;
  document.body.classList.toggle("still", !s.motion);
  document.body.dataset.size = limit();
  $("#coins").innerHTML = art("coin") + s.coins.toLocaleString("en");
  for (const el of $("#mode").children)
    el.classList.toggle("on", mode === el.dataset.do);
  const heading = r.done
    ? btn("result", r.win ? "Word forged! ›" : "View result ›", "")
    : daily()
      ? "Daily · " + r.date.slice(5)
      : adv()
        ? btn(
            "map",
            icons.map +
              " " +
              (r.boss >= 0
                ? bosses[r.boss][0] + (r.boss === 4 ? " " + r.phase + "/3" : "")
                : "Stage " + r.step + " · " + nodes[r.node][0]),
            "",
          )
        : "Word " + (r.streak + 1);
  $("#heading").innerHTML = heading;
  const hint = !daily() && r.hints.length && !r.done ? clues() : "";
  const stats = [
    r.score.toLocaleString("en"),
    daily() ? r.rows.length + "/6" : r.streak,
    daily() ? "UTC" : "×" + Number(baseMult(s, r).toFixed(2)),
  ];
  $("#stats").innerHTML =
    (daily()
      ? btn("rank", icons.trophy + "Daily ranks", "label")
      : btn(
          "hero",
          portrait(r.hero) +
            "<span>" +
            heroes[r.hero][0] +
            "<small>View class</small></span>" +
            icons["chevron-right"],
          "hero",
        )) +
    ["Score", daily() ? "Guesses" : "Streak", daily() ? "Reset" : "Multiplier"]
      .map((n, i) =>
        btn(
          i === 2 ? "combo" : "stats",
          art(["star", "flame", "bolt"][i]) +
            "<span>" +
            n +
            "</span><b>" +
            stats[i] +
            "</b>",
          "",
        ),
      )
      .join("") +
    (daily()
      ? ""
      : btn(
          "relics",
          art("gem") + "Relics <b>" + r.items.length + "</b>",
          "rail",
        ));
  $("#spells").innerHTML =
    btn(
      adv() ? "map" : "help",
      (adv() ? icons.map : icons.zap) + (adv() ? "Adventure" : "Abilities"),
      "label",
    ) +
    abilities
      .map((n, i) =>
        btn(
          "spell" + i,
          art(glyphs[i]) +
            n +
            "<b>" +
            (daily() ||
            (i && !s.lv[i]) ||
            (i === 1 && r.hero === 3) ||
            (i === 2 && r.boss === 0)
              ? icons.lock
              : charges()[i]) +
            "</b>",
          "",
        ),
      )
      .join("") +
    (daily()
      ? ""
      : btn(
          adv() ? "map" : "quests",
          adv() && r.boss >= 0
            ? portrait(5 + r.boss) + "Boss rules"
            : art("chest") +
                (claimCount() ? "Claim " + claimCount() : "Quests") +
                icons["chevron-right"],
          "rail",
        ));
  let board = "";
  for (let t = 0; t < limit(); t++) {
    const g = r.rows[t],
      m = g && marksAt(t),
      active = !r.done && t === r.rows.length;
    for (let i = 0; i < 5; i++) {
      let c = g ? g[i] : active ? input[i] || "" : "",
        h = active && hint && hint[i] !== "_" ? hint[i] : "";
      board +=
        '<div class="tile ' +
        (g
          ? "m" +
            m[i] +
            (pop && t === r.rows.length - 1 ? " pop" : "") +
            (r.win && pop && t === r.rows.length - 1 ? " solved" : "")
          : active
            ? "active" + (c ? " filled" : "")
            : "") +
        '" data-clue="' +
        h +
        '" style="--delay:' +
        i * 78 +
        'ms" aria-label="' +
        (g
          ? c + " " + ["absent", "misplaced", "correct", "frozen"][m[i]]
          : c || h || "empty") +
        '">' +
        c +
        "</div>";
    }
  }
  $("#board").innerHTML = board;
  document.querySelectorAll("aside button").forEach((el) => {
    el.setAttribute(
      "aria-label",
      el.textContent.trim().replace(/\s+/g, " ") || el.dataset.do,
    );
  });
  if (!daily())
    $(".hero").setAttribute(
      "aria-label",
      heroes[r.hero][0] + ", view or change class",
    );
  let k = known();
  $("#keyboard").innerHTML = ["QWERTYUIOP", "ASDFGHJKL", "!ZXCVBNM?"]
    .map(
      (row) =>
        '<div class="row">' +
        [...row]
          .map((c) =>
            c === "!"
              ? btn("Enter", r.done ? "NEXT" : "ENTER", "long enter")
              : c === "?"
                ? '<button aria-label="Backspace" data-do="Backspace" class="long">' +
                  icons.delete +
                  "</button>"
                : btn(
                    c,
                    c +
                      (daily() || !s.levels[c]
                        ? ""
                        : "<sup>" + s.levels[c] + "</sup>"),
                    (c in k ? "m" + k[c] : "") +
                      (!daily() && tier(c) === 4 && !(c in k) ? " shiny" : ""),
                  ),
          )
          .join("") +
        "</div>",
    )
    .join("");
}
function type(c) {
  if (busy) return;
  if (daily() && r.date !== day()) return switchMode("daily");
  if (r.done) return result();
  if (c === "Enter") return submit();
  const del = c === "Backspace";
  if (del) {
    if (!input) return;
    input = input.slice(0, -1);
  } else if (input.length < 5) input += c;
  else return;
  const i = input.length - (del ? 0 : 1),
    el = document.querySelectorAll(".active")[i];
  el.textContent = input[i] || "";
  el.classList.toggle("filled", !del);
  el.setAttribute("aria-label", input[i] || el.dataset.clue || "empty");
  strike(el, c, i, del);
  previewCombo();
}
function draft(q, legend = false) {
  const pool = [...relics.keys()].filter((i) => !q.items.includes(i));
  const draw = (arr) => (arr.length ? random(arr) : null);
  const cards = [];
  while (cards.length < 3 && pool.length) {
    let grade =
      legend && !cards.length ? 4 : random([0, 0, 0, 1, 1, 1, 2, 2, 3, 3, 4]);
    const id = draw(pool.filter((i) => relics[i][3] === grade)) ?? draw(pool);
    cards.push(id);
    pool.splice(pool.indexOf(id), 1);
  }
  return cards;
}
function collect(q, i) {
  q.items.push(i);
  if (!s.found.includes(i)) s.found.push(i);
}
function finish() {
  const pay = (r.pay = reward(s, r));
  r.streak++;
  s.wins++;
  s.lifetime++;
  s.quick += Number(r.rows.length <= 3);
  s.maxStreak = Math.max(s.maxStreak, r.streak);
  s.pairs += Number(pay.combo > 0);
  r.chain = pay.combo ? r.chain + 1 : 0;
  r.score += pay.points;
  s.coins += pay.coins;
  s.crystals += pay.crystals;
  r.earned += pay.coins;
  r.recent = [...r.recent.slice(-49), r.word];
  if (r.node === 1) s.elites++;
  if (r.node === 5) {
    const c = random([...letters].filter((c) => (s.levels[c] || 0) < 12));
    if (c) {
      s.levels[c] = (s.levels[c] || 0) + 1;
      r.gift = c;
    }
  }
  if (r.boss === 4 && r.phase < 3) {
    r.nextPhase = true;
    return;
  }
  if (r.boss >= 0) {
    s.kills.push(r.boss);
    s.crystals += 20;
    r.trophy = true;
  }
  r.offers = draft(r, r.trophy);
}
async function submit() {
  if (input.length !== 5) return rejectGuess("Enter five letters");
  if (!dictionary.has(input)) return rejectGuess("Word not in dictionary");
  if (r.rows.includes(input)) return rejectGuess("Already guessed");
  if (!daily() && !constraint(r, input))
    return rejectGuess("Reuse a green or gold letter");
  const g = input,
    oldScore = r.score,
    before = s.coins,
    previousBank = r.bank?.length || 0;
  if (daily() && !local) {
    busy = true;
    try {
      r = await api("/guess", { g, date: r.date, turn: r.rows.length });
    } catch {
      toast("Connection lost. Press Enter to retry.");
      return;
    } finally {
      busy = false;
    }
  } else {
    const prior = known();
    r.rows.push(g);
    r.win = g === r.word;
    r.done = r.win || r.rows.length === limit();
    if (daily()) {
      r.marks.push(mark(r.word, g));
      r.score = dailyScore(r.rows, r.marks);
    } else {
      const marks = visible(r, g);
      const found = new Set(
        [...g].filter((c, i) => marks[i] !== 3 && marks[i] > 0 && !prior[c]),
      );
      const pay = found.size;
      if (!r.win && pay) {
        r.bank ??= [];
        combos(g).forEach((ok, i) => {
          if (ok && !r.bank.includes(i)) r.bank.push(i);
        });
      }
      for (let c of g)
        if ("JQXZ".includes(c) && !s.rare.includes(c)) s.rare += c;
      r.score += found.size * 5;
      r.earned += pay;
      s.coins += pay;
      if (r.win) finish();
      s.best = Math.max(s.best, r.score);
    }
  }
  if (daily() && r.win)
    s.dailyWins = [...new Set([...(s.dailyWins || []), r.date])];
  input = "";
  render(true);
  resolveFX(
    s.coins - before,
    r.score - oldScore,
    (r.bank?.length || 0) - previousBank,
  );
  const t = token;
  if (r.done)
    setTimeout(
      () => {
        if (t === token && !dialog.open) result();
      },
      s.motion ? 1300 : 180,
    );
}
function spell(i, use = false) {
  if (daily()) return help();
  if (r.done) return result();
  if ((i === 1 && r.hero === 3) || (i === 2 && r.boss === 0))
    return toast("Sealed for this encounter");
  if (i && !s.lv[i]) return shop("tools");
  if (!charges()[i]) return toast("No charges left");
  const slots = [...clues()].flatMap((c, j) => (c === "_" ? [j] : [])),
    pool = [...letters].filter((c) => !r.word.includes(c) && !(c in known()));
  if ((!i && !slots.length) || (i === 1 && !pool.length))
    return toast("No more clues available");
  const cost =
    !i && !r.hero && r.streak && !(r.node === 0 && !r.used[0]) ? 3 : 0;
  if (!use)
    return show(
      abilities[i],
      "<p>" +
        [
          "Reveal a position in the active row. You can still type over it.",
          "Rule out five absent letters on the keyboard.",
          "Add an attempt to this puzzle.",
        ][i] +
        "</p>" +
        btn("use" + i, "Use ability" + (cost ? " · 3 coins" : ""), "primary"),
    );
  if (s.coins < cost) return toast("You need " + cost + " coins");
  s.coins -= cost;
  r.used[i]++;
  if (!i) r.hints.push(random(slots));
  if (i === 1) r.cuts.push(...sample(pool, 5));
  if (i === 2) r.extra = 1;
  render();
  toast(
    [
      clues().split("").join(" "),
      "Absent letters removed",
      "Extra guess added",
    ][i],
  );
}

function action(a) {
  if (busy) return;
  if (a === "home") return welcome();
  if (a === "begin") {
    dialog.close();
    return;
  }
  if (a === "post") return post();
  if (a === "share") return shareDaily();
  if (a === "rename") {
    if (getName()) {
      dialog.close();
      toast("Profile saved");
    }
    return;
  }
  if (dialog.classList.contains("welcome")) {
    dialog.classList.remove("welcome");
    document.body.classList.remove("welcoming");
  }
  if (dialog.open) dialog.close();
  if (a === "close") return;
  if (a.startsWith("launch-")) {
    const m = a.slice(7);
    if (m === mode && !r.map && !r.done) return;
    return switchMode(m);
  }
  if (a === "Enter" || a === "Backspace" || a.length === 1) return type(a);
  tone(490, 0.14, 0.045);
  const i = Number(a.match(/\d+$/)?.[0]);
  if (["daily", "endless", "adventure"].includes(a)) return switchMode(a);
  if (["letters", "tools", "tree", "prestige"].includes(a)) return shop(a);
  if (["wardrobe", "album", "badges", "profile"].includes(a))
    return collection(a);
  const panels = {
    shop,
    collection,
    settings,
    help,
    combo,
    hero,
    quests,
    stats,
    result,
    map: route,
    rank,
    season: () => rank(true),
  };
  if (Object.hasOwn(panels, a)) return panels[a]();
  if (a === "relics")
    return show(
      "Run relics",
      (r.items.length
        ? r.items.map((k) => relicCard(k)).join("")
        : "<p>Solve your first word to pick a relic. Each one stays with you for the rest of this run.</p>") +
        btn("album", "Relic collection", "primary"),
    );
  if (a === "newhero") return chooseHero(mode);
  if (a === "again") return start(mode, r.hero);
  if (a === "change") {
    if (
      !r.rows.length &&
      !r.streak &&
      !r.hints.length &&
      !r.used.some(Boolean) &&
      !r.items.length &&
      !adv()
    )
      return chooseHero(mode);
    return show(
      "Restart this run?",
      "<p>Choosing another class resets this run, its route and its relics. Permanent upgrades stay.</p>" +
        btn("newhero", "Choose a new class", "primary") +
        btn("close", "Keep playing"),
    );
  }
  if (a.startsWith("start-")) return start(a.split("-")[1], i);
  if (a.startsWith("path") && r.map && r.routes.includes(i)) return launch(i);
  if (a.startsWith("take") && r.done && r.offers?.includes(i)) {
    collect(r, i);
    chime();
    nextStage();
    if (!dialog.open) toast(relics[i][0] + " equipped");
    return;
  }
  if (a === "phase" && r.nextPhase) {
    put(prepare(fresh(r.hero, r, r.step, 6, r.phase + 1)));
    return;
  }
  if (a === "next") return nextStage();
  if (a.startsWith("spell") || a.startsWith("use"))
    return spell(i, a.startsWith("use"));
  if (a.startsWith("pick")) {
    selected = a.at(-1);
    return shop();
  }
  if (a === "upgrade") {
    const l = s.levels[selected] || 0,
      p = price(selected, l);
    if (l >= 12 || s.coins < p) return;
    s.levels[selected] = l + 1;
    s.coins -= p;
    render();
    shop();
    chime();
    particles($(".selected"), 18, ["#ffc54c", "#ffeec5"]);
    return;
  }
  if (a.startsWith("buy")) {
    const cost = costs[i] * (s.lv[i] + 1);
    if (s.coins < cost || s.lv[i] >= limits[i] || (i === 3 && !s.prestige))
      return;
    s.coins -= cost;
    s.lv[i]++;
    render();
    shop("tools");
    chime();
    return;
  }
  if (a.startsWith("skill")) {
    const p = [6, 14, 30][s.skills[i]];
    if (p <= s.crystals) {
      s.skills[i]++;
      s.crystals -= p;
      render();
      shop("tree");
      chime();
    }
    return;
  }
  if (a.startsWith("claim") && claimable(i)) {
    const [n, , , , p, key] = goals()[i];
    s.claims.push(n + (key || ""));
    s.crystals += p;
    render();
    quests();
    chime();
    return;
  }
  if (a === "confirm")
    return show(
      "Reset both runs?",
      "<p>This spends your remaining coins and ends both runs. You keep your collection and permanent upgrades.</p>" +
        btn("ascend", "Prestige now", "primary") +
        btn("close", "Cancel"),
    );
  if (a === "ascend" && s.wins >= 5 + 2 * s.prestige) {
    s.wins = s.coins = 0;
    s.prestige++;
    s.crystals += 25;
    s.run = prepare(fresh(s.run.hero));
    s.adventure = null;
    if (!daily()) {
      mode = "endless";
      r = s.run;
      input = "";
    }
    render();
    shop("prestige");
    chime();
    return;
  }
  if (a.startsWith("theme") || a.startsWith("skin")) {
    const k = a.startsWith("skin") ? "skin" : "theme";
    s[k] = a.slice(k.length);
    render();
    collection();
    return;
  }
  if (a === "motion" || a.startsWith("weather")) {
    if (a === "motion") s.motion = !s.motion;
    else s.weather = a.slice(7);
    render();
    settings();
  }
}
document.addEventListener("input", (e) => {
  const k = e.target.dataset.volume;
  if (k) {
    audioStart();
    s[k] = Number(e.target.value);
    mix();
    e.target.nextElementSibling.textContent = s[k] + "%";
    save();
    if (k === "effects") tone(500);
  }
});
document.addEventListener("click", (e) => {
  audioStart();
  const b = e.target.closest("button");
  if (!dialog.open && r.map && !b?.closest("header,#mode")) return route();
  if (b) action(b.dataset.do);
  else if (e.target === dialog) {
    const b = dialog.getBoundingClientRect();
    if (
      e.clientX < b.left ||
      e.clientX > b.right ||
      e.clientY < b.top ||
      e.clientY > b.bottom
    )
      dialog.close();
  }
});
document.addEventListener("keydown", (e) => {
  if (dialog.open || e.altKey || e.ctrlKey || e.metaKey || busy) return;
  if (
    !input &&
    e.key === "Enter" &&
    document.activeElement.matches("button:focus-visible") &&
    !document.activeElement.closest("#keyboard")
  )
    return;
  if (/^[a-z]$/i.test(e.key) || ["Enter", "Backspace"].includes(e.key)) {
    e.preventDefault();
    audioStart();
    document.activeElement.blur();
    if (r.map) return route();
    type(e.key.length === 1 ? e.key.toUpperCase() : e.key);
  }
});
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.innerHTML = icons[el.dataset.icon]));
$("#anvil").innerHTML = art("anvil");
function welcome() {
  const modes = [
    ["endless", "Endless", "Build a streak", "infinity"],
    ["adventure", "Adventure", "Defeat five bosses", "map"],
    [
      "daily",
      "Daily",
      globalBoard ? "Global challenge" : "One word a day",
      "calendar-days",
    ],
  ];
  dialog.classList.add("welcome");
  document.body.classList.add("welcoming");
  const endWelcome = () => {
    dialog.classList.remove("welcome");
    document.body.classList.remove("welcoming");
    localStorage.setItem("wf-intro", "1");
  };
  dialog.addEventListener("close", endWelcome, { once: true });
  $("#content").innerHTML =
    '<img fetchpriority="high" width="1800" height="600" src="banner.webp" srcset="small.webp 900w, banner.webp 1800w" sizes="(max-width: 920px) 94vw, 900px" alt="Wordforge"><section class="entrance"><h1>Choose your path</h1><p>Guess five-letter words, collect relics and power up your forge.</p><div class="paths">' +
    modes
      .map(([id, title, sub, icon]) =>
        btn(
          "launch-" + id,
          icons[icon] +
            "<span>" +
            title +
            "<small>" +
            sub +
            "</small></span>" +
            icons["chevron-right"],
          "entry",
        ),
      )
      .join("") +
    "</div></section>";
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $(".entry").focus({ preventScroll: true });
}
const resume = s.lastMode;
if (resume === "adventure" && s.adventure) {
  mode = "adventure";
  r = s.adventure;
}
render();
atmosphere();
if (r.map) route();
if (resume === "daily") switchMode("daily");
else if (!resume && !localStorage.getItem("wf-intro")) welcome();
