const tabs = (arr, on) =>
  '<div class="tabs">' +
  arr.map(([a, n]) => btn(a, n, a === on ? "chosen" : "")).join("") +
  "</div>";
const chip = (text, kind = "") =>
  '<span class="chip ' + kind + '">' + text + "</span>";
const costText = (value, unit = "coin") => art(unit) + value;
const toolNames = ["Hint", "Eliminate", "Extra try", "Masterwork"],
  costs = [50, 30, 75, 120],
  limits = [1, 1, 1, 4];
function shop(tab = "letters") {
  const bar = tabs(
    [
      ["letters", "Letters"],
      ["tools", "Abilities"],
      ["tree", "Skills"],
      ["prestige", "Prestige"],
    ],
    tab,
  );
  let body = "";
  if (tab === "letters") {
    let c = selected,
      l = s.levels[c] || 0,
      p = price(c, l);
    body =
      '<div class="alphabet">' +
      [...letters]
        .map((k) =>
          btn(
            "pick" + k,
            k +
              "<small>" +
              (s.levels[k] ? "Lv " + s.levels[k] : "·") +
              "</small>",
            "tier" + tier(k) + (k === c ? " selected" : ""),
          ),
        )
        .join("") +
      "</div>" +
      '<div class="detail tier' +
      tier(c) +
      '"><strong>' +
      c +
      "</strong><div><b>" +
      rarities[tier(c)] +
      " · Level " +
      l +
      "</b><small>Tile value ×" +
      power(c, l).toFixed(2) +
      (l < 12 ? " → ×" + power(c, l + 1).toFixed(2) : " · Maxed") +
      "</small></div></div>" +
      (l >= 12
        ? ""
        : s.coins >= p
          ? btn("upgrade", "Temper " + c + " · " + costText(p), "primary")
          : "<p>Earn " + (p - s.coins) + " more coins to upgrade.</p>") +
      "<small>Every copy in a solved word earns 15 × its tile value. Rare letters gain more per level. Daily uses standard tiles.</small>";
  } else if (tab === "tools") {
    body =
      "<p>Permanent tools refill each word, except in the Forgotten King battle.</p>" +
      toolNames
        .map((n, i) => {
          let cost = costs[i] * (s.lv[i] + 1),
            lock = i === 3 && !s.prestige,
            full = s.lv[i] >= limits[i];
          return line(
            n,
            [
              "A second hint",
              "Rule out five absent letters",
              "Take one more guess",
              "+0.5× multiplier per level",
            ][i] +
              (full
                ? " · Maxed"
                : lock
                  ? " · Prestige required"
                  : cost > s.coins
                    ? " · " + cost + " coins"
                    : ""),
            !full && !lock && s.coins >= cost ? "buy" + i : "",
            costText(cost),
          );
        })
        .join("");
  } else if (tab === "tree") {
    body =
      "<p>Spend crystals earned from bosses, quests and vaults. Each branch keeps all earlier effects.</p>" +
      traits
        .map(([n, ...perks], i) => {
          const l = s.skills[i],
            cost = [6, 14, 30][l];
          return (
            '<div class="branch"><h3>' +
            n +
            "</h3>" +
            perks
              .map((p, k) =>
                line(
                  (l > k ? "◆ " : "◇ ") + p,
                  k === l
                    ? cost + " crystals"
                    : l > k
                      ? "Learned"
                      : "Requires previous skill",
                  l === k && s.crystals >= cost ? "skill" + i : "",
                  "Learn",
                ),
              )
              .join("") +
            "</div>"
          );
        })
        .join("");
  } else {
    const need = 5 + 2 * s.prestige;
    body =
      '<div class="banner">' +
      art("anvil") +
      "<h3>Prestige " +
      s.prestige +
      "</h3>" +
      meter(s.wins, need) +
      "</div><p>" +
      s.wins +
      " / " +
      need +
      " wins. Gain +0.25× permanently, 25 crystals and access to Masterwork.</p><p>Prestige resets your coins, win counter and both active runs. Your upgrades, skills, collection and records stay.</p>" +
      (s.wins >= need ? btn("confirm", "Review reset", "primary") : "");
  }
  show(
    'Forge <span class="wallet">' +
      costText(s.coins) +
      " " +
      costText(s.crystals, "gem") +
      "</span>",
    bar + body,
  );
}
function relicCard(id, action = "", obscure = false) {
  const [name, desc, , k] = relics[id];
  const html =
    relicIcon(id) +
    "<span><small>" +
    rarities[k] +
    "</small><b>" +
    (obscure ? "Undiscovered" : name) +
    "</b><small>" +
    (obscure ? "Find this relic during a run." : desc) +
    "</small></span>";
  return action
    ? btn(action, html + "<em>Choose</em>", "card tier" + k)
    : '<div class="card tier' +
        k +
        (obscure ? " hidden" : "") +
        '">' +
        html +
        "</div>";
}
function collection(tab = "wardrobe") {
  const bar = tabs(
    [
      ["wardrobe", "Styles"],
      ["album", "Relics"],
      ["badges", "Trophies"],
      ["profile", "Profile"],
    ],
    tab,
  );
  let body = "";
  if (tab === "wardrobe") {
    body =
      '<p>Use rare letters in valid Endless or Adventure guesses to collect them.</p><div class="choices">' +
      [..."JQXZ"]
        .map(
          (c) =>
            '<span class="rare ' +
            (s.rare.includes(c) ? "found" : "") +
            '">' +
            c +
            "</span>",
        )
        .join("") +
      "</div><h3>Landscapes</h3>";
    const themes = ["Dusk", "Frost", "Rose", "Sky"],
      skins = ["Classic", "Jade", "Royal", "Sunfire"];
    body +=
      themes
        .map((t, i) => {
          let lock = [
            false,
            s.rare.length < 2,
            s.rare.length < 4,
            !s.kills.length,
          ][i];
          return line(
            t,
            lock
              ? i === 3
                ? "Defeat your first boss"
                : "Collect " + i * 2 + " rare letters"
              : s.theme === t
                ? "Equipped"
                : "Unlocked",
            !lock && s.theme !== t ? "theme" + t : "",
            "Equip",
          );
        })
        .join("") +
      "<h3>Tiles and keyboard</h3>" +
      skins
        .map((t, i) => {
          let lock = [false, s.lifetime < 3, !s.prestige, !s.kills.includes(4)][
            i
          ];
          return line(
            t,
            lock
              ? [
                  "",
                  "Solve three words",
                  "Prestige once",
                  "Defeat the Forgotten King",
                ][i]
              : s.skin === t
                ? "Equipped"
                : "Unlocked",
            !lock && s.skin !== t ? "skin" + t : "",
            "Equip",
          );
        })
        .join("");
  } else if (tab === "album") {
    body =
      "<p>" +
      s.found.length +
      " / " +
      relics.length +
      " collected. Effects last for the run in which you take them.</p>" +
      [...relics.keys()]
        .sort((a, b) => +s.found.includes(b) - +s.found.includes(a))
        .map((i) => relicCard(i, "", !s.found.includes(i)))
        .join("");
  } else if (tab === "badges") {
    body =
      bosses
        .map(
          ([n, d], i) =>
            '<div class="champ ' +
            (s.kills.includes(i) ? "" : "hidden") +
            '">' +
            portrait(i + 5) +
            "<div>" +
            n +
            "<small>" +
            (s.kills.includes(i)
              ? "Defeated · " +
                s.kills.filter((k) => k === i).length +
                " victories"
              : "Adventure stage " + 5 * (i + 1)) +
            "</small></div></div>",
        )
        .join("") +
      goals()
        .slice(3)
        .map(([n, d, v, m]) => line((v >= m ? "◆ " : "◇ ") + n, d))
        .join("");
  } else
    body =
      '<label>Player name<input id="name" maxlength="16" value="' +
      cleanName(s.name) +
      '" placeholder="Your name"></label><small id="notice">Used for future daily submissions.</small>' +
      btn("rename", "Save profile", "primary") +
      line("Best run", s.best + " points") +
      line("Longest streak", s.maxStreak + " words") +
      line("Lifetime solves", s.lifetime) +
      line("Boss victories", s.kills.length) +
      line("Prestige", s.prestige) +
      line(
        "Season",
        day().slice(0, 7) + " · " + seasonCount() + " daily solves",
      );
  show("Collection", bar + body);
}
function seasonCount() {
  return (s.dailyWins || []).filter((d) => d.startsWith(day().slice(0, 7)))
    .length;
}
function goals() {
  return [
    ["First sparks", "Solve a word", s.lifetime, 1, 4],
    ["Full bellows", "Solve with a combo", s.pairs, 3, 6],
    ["Quick draw", "Solve in three guesses or fewer", s.quick, 3, 8],
    ["Trailblazer", "Clear elite stages", s.elites, 3, 10],
    ["Curator", "Collect different relics", s.found.length, 10, 12],
    ["Dragon slayer", "Defeat a boss", s.kills.length, 1, 15],
    ["Rare breed", "Collect J, Q, X and Z", s.rare.length, 4, 12],
    ["Perfect ten", "Reach a ten-word streak", s.maxStreak, 10, 15],
    ["High king", "Finish the adventure", +s.kills.includes(4), 1, 40],
    [
      "Season champion",
      "Solve seven dailies this month",
      seasonCount(),
      7,
      25,
      day().slice(0, 7),
    ],
  ];
}
function claimable(i) {
  const [n, , v, m] = goals()[i];
  return v >= m && !s.claims.includes(n + (goals()[i][5] || ""));
}
function claimCount() {
  return goals().filter((_, i) => claimable(i)).length;
}
const meter = (v, m) =>
  '<div class="meter"><div style="width:' +
  Math.min(100, (100 * v) / m) +
  '%"></div></div>';
function quests() {
  show(
    "Quests " + chip(costText(s.crystals, "gem")),
    "<p>Earn crystals to spend on permanent skills.</p>" +
      goals()
        .map(([n, d, v, m, p, key], i) => {
          const done = s.claims.includes(n + (key || ""));
          return line(
            n,
            d +
              " · " +
              (done ? "Claimed" : Math.min(m, v) + "/" + m) +
              meter(v, m),
            claimable(i) ? "claim" + i : "",
            costText(p, "gem"),
          );
        })
        .join("") +
      btn("tree", "Skill tree", "primary"),
  );
}
function settings() {
  show(
    "Settings",
    ["effects", "music", "ambience"]
      .map(
        (n, i) =>
          '<label class="slider">' +
          ["Effects", "Music", "Ambience"][i] +
          '<input aria-label="' +
          n +
          '" type="range" data-volume="' +
          n +
          '" value="' +
          s[n] +
          '"><output>' +
          s[n] +
          "%</output></label>",
      )
      .join("") +
      line(
        "Animations",
        "Typing, rewards and weather",
        "motion",
        s.motion ? "On" : "Off",
      ) +
      "<h3>Weather</h3>" +
      tabs(
        ["Cycle", "Night", "Dawn", "Rain", "Snow"].map((n) => [
          "weather" + n,
          n,
        ]),
        "weather" + s.weather,
      ) +
      line("Styles", s.theme + " · " + s.skin, "wardrobe", "Change") +
      "<small>Progress saves in this browser. Sound starts after your first interaction.</small>",
  );
}
function help() {
  show(
    "How to play",
    "<p>Guess a five-letter word. Type or tap the keys, then press Enter.</p>" +
      [
        "Green · Correct spot",
        "Gold · Right letter, wrong spot",
        "Dark · No remaining copy",
      ]
        .map(
          (n, i) =>
            '<div class="demo"><div class="tile m' +
            (2 - i) +
            '">' +
            "OAK"[i] +
            "</div>" +
            n +
            "</div>",
        )
        .join("") +
      "<p>Endless keeps going while you win. Take a relic after each solve. Losing ends the run, but you keep your coins and upgrades.</p><p>Adventure adds routes and bosses. Tap the stage name for its rules. Daily gives everyone six attempts without upgrades and resets at midnight UTC.</p>" +
      btn("combo", "Scoring and combos", "primary"),
  );
}
function combo() {
  show(
    "Scoring",
    daily()
      ? "<p>Daily awards 200 points per remaining attempt including the winning turn, plus 25 per combo in the answer. Each distinct matched letter earns 5 points, rising to 10 for an exact match.</p>"
      : "<p>Each new matching letter earns one coin and 5 points. Solve to earn 100 points per remaining turn including this one, plus the value of all five tiles. Your multiplier applies to the solve.</p><p>Double letters, adjacent vowels and rare metal each add +0.5× on a solve. On earlier guesses, discover a new matching letter to bank +0.15× per combo type for this word. Each type banks once.</p>",
    false,
  );
  $("#content").innerHTML +=
    line("Double letters", "Two in a row · BELLS") +
    line("Vowel pair", "Adjacent vowels · HEART") +
    line("Rare metal", "J, Q, X or Z · QUART");
}
function stats() {
  if (daily()) return combo();
  show(
    "Run stats",
    line("Score", r.score + " points") +
      line("Streak", r.streak + " words") +
      line("Personal best", s.best + " points") +
      line("Base multiplier", "×" + baseMult(s, r).toFixed(2)) +
      btn("relics", "Active relics · " + r.items.length, "primary") +
      btn("combo", "Scoring rules") +
      btn("hero", "Class"),
  );
}
function hero() {
  show(
    heroes[r.hero][0],
    '<div class="banner">' +
      portrait(r.hero) +
      "</div><p>" +
      heroes[r.hero][1] +
      "</p>" +
      btn("change", "Change class", "primary") +
      "<small>Changing class starts a new " +
      (adv() ? "Adventure" : "Endless") +
      " run.</small>",
  );
}
function chooseHero(m) {
  show(
    "Choose a class",
    "<small>" +
      (m === "adventure"
        ? "Adventure · 25 stages, five bosses and branching paths."
        : "Endless · Solve until you miss a word.") +
      "</small>" +
      heroes
        .map(([n, d], i) =>
          btn(
            "start-" + m + "-" + i,
            portrait(i) +
              "<span>" +
              n +
              "<small>" +
              d +
              "</small></span>" +
              icons["chevron-right"],
            "champ",
          ),
        )
        .join(""),
  );
}
function start(m, i) {
  mode = m;
  if (adv()) {
    s.adventure = { ...fresh(i), map: true };
    r = s.adventure;
    enterMap();
  } else put(prepare(fresh(i)));
}
function enterMap() {
  r.map = true;
  r.chart ??= Array.from({ length: 25 }, (_, i) =>
    i % 5 === 4
      ? [6]
      : [i % 2 ? random([2, 5]) : 0, i % 2 ? 1 : random([1, 3, 4])],
  );
  r.trail ??= [];
  r.routes = r.chart[r.step - 1];
  r.offer = draft(r)[0];
  r.mystery = random([0, 1, 2]);
  launch(r.routes[0], true);
}
function launch(id, preview = false) {
  const q = prepare(fresh(r.hero, r, r.step, id));
  q.routes = r.routes;
  q.offer = r.offer;
  q.mystery = r.mystery;
  if (preview) {
    q.map = true;
    put(q);
    route();
    return;
  }
  if (id === 2 && q.offer != null) {
    if (s.coins < 18) {
      route();
      $("#content").insertAdjacentHTML(
        "beforeend",
        "<p>You need 18 coins. Choose another path.</p>",
      );
      return;
    }
    s.coins -= 18;
    collect(q, q.offer);
    q.hints = [];
    prepare(q);
  }
  q.trail ??= [];
  q.trail[q.step - 1] = id;
  if (id === 3) {
    q.event = q.mystery;
    if (!q.event) s.crystals += 6;
  }
  put(q);
  if (id === 3)
    show(
      "Mystery shrine",
      "<p>" +
        [
          "A cracked geode gives you six crystals.",
          "The moon grants +0.75× for this stage.",
          "Solve in five base attempts for 35 extra coins.",
        ][r.event] +
        "</p>" +
        btn("close", "Continue", "primary"),
    );
}
function route() {
  const chapter = Math.ceil(r.step / 5) - 1,
    b = bosses[chapter],
    boss = r.step % 5 === 0;
  let body =
    '<div class="chapter">' +
    portrait(chapter + 5) +
    "<div><small>CHAPTER " +
    (chapter + 1) +
    " / 5</small><strong>" +
    b[0] +
    "</strong><small>" +
    b[1] +
    "</small></div></div>" +
    journey(chapter);
  if (r.map) {
    body +=
      "<h3>" +
      (boss ? "Boss battle" : "Choose a route") +
      '</h3><div class="roads">' +
      r.routes
        .map((id) => {
          if (id === 6)
            return btn("path6", icons.swords + "Face " + b[0], "primary");
          const n = nodes[id],
            shop = id === 2 && r.offer != null;
          return btn(
            "path" + id,
            art(n[2]) +
              "<b>" +
              n[0] +
              "</b><small>" +
              (shop
                ? relics[r.offer][0] + " · 18 coins. " + relics[r.offer][1]
                : n[1]) +
              "</small>",
            "road",
          );
        })
        .join("") +
      "</div>";
  } else
    body +=
      line(
        boss ? "Boss stage" : nodes[r.node][0],
        limit() + " guesses · " + (boss ? b[1] : nodes[r.node][1]),
      ) + btn("close", "Back to puzzle", "primary");
  show("Adventure · " + r.step + " / 25", body);
}

function result() {
  if (!r.done) return;
  let heading = r.win
    ? r.trophy
      ? "Boss defeated!"
      : "Word forged!"
    : "The word was " + r.word;
  let body =
    '<div class="summary">' +
    (r.win ? '<div class="loot">' + art("chest") + "</div>" : "") +
    "<div>" +
    (r.win ? r.word + " · " : "") +
    r.rows.length +
    " / " +
    limit() +
    " guesses<small>" +
    r.score.toLocaleString("en") +
    " points " +
    (daily() ? "" : " · +" + r.earned + " coins") +
    "</small></div></div>";
  if (daily()) {
    body += r.posted
      ? btn("rank", "Leaderboard", "primary")
      : '<label>Player name<input id="name" maxlength="16" placeholder="Your name" value="' +
        cleanName(s.name) +
        '"></label><small id="notice">' +
        (local
          ? "Scores stay on this device."
          : "Your name and score will be public. Choose a nickname.") +
        "</small>" +
        btn("post", "Submit score", "primary");
    body +=
      btn("share", "Share result") +
      btn("endless", "Play Endless") +
      '<small id="shared"></small>';
  } else if (!r.win) {
    body +=
      "<p>Your upgrades, coins and collection are safe. A new run starts without relics.</p>" +
      btn("again", "Try again · " + heroes[r.hero][0], "primary") +
      btn("newhero", "Choose another class");
  } else {
    const pay = r.pay;
    if (pay)
      body +=
        '<div class="payout">' +
        chip(pay.tile + " tile pts") +
        chip("+" + pay.speed + " speed") +
        chip("×" + pay.m) +
        (pay.crystals || r.trophy
          ? chip(costText(pay.crystals + (r.trophy ? 20 : 0), "gem"))
          : "") +
        "</div>" +
        (pay.procs.length
          ? "<small>Activated · " +
            pay.procs.map((i) => relics[i][0]).join(", ") +
            "</small>"
          : "");
    if (r.gift) body += "<p>Foundry · " + r.gift + " gained one level.</p>";
    if (r.trophy)
      body +=
        "<p>" +
        bosses[r.boss][0] +
        " defeated · " +
        (r.boss === 4
          ? "Sunfire tiles earned"
          : s.kills.length === 1
            ? "Sky landscape unlocked"
            : "20 boss crystals included above") +
        "</p>";
    if (r.nextPhase)
      body += btn(
        "phase",
        "Face the King · " + (r.phase + 1) + " / 3",
        "primary",
      );
    else if (r.boss === 4)
      body +=
        "<h3>The crown is yours</h3><p>All five bosses defeated. Your expedition is complete.</p>" +
        btn("newhero", "New expedition", "primary") +
        btn("badges", "View trophies");
    else if (r.offers?.length)
      body +=
        '<h3>Choose a relic</h3><div class="cards">' +
        r.offers.map((i) => relicCard(i, "take" + i)).join("") +
        "</div>";
    else body += btn("next", "Continue", "primary");
  }
  show(
    heading,
    body,
    !!(!daily() && r.win && r.offers?.length && r.boss !== 4),
  );
}
function nextStage() {
  if (adv()) {
    r.step++;
    enterMap();
  } else put(prepare(fresh(r.hero, r)));
}
async function rank(season = false) {
  const date = day();
  show(
    "Leaderboard",
    tabs(
      [
        ["rank", "Daily"],
        ["season", "Season"],
      ],
      season ? "season" : "rank",
    ) +
      "<small>" +
      (season
        ? date.slice(0, 7) + " · Total daily points"
        : date + " · Resets at midnight UTC") +
      " · " +
      (local ? "This device" : globalBoard ? "Global" : "Shared") +
      '</small><div id="list">Loading…</div>' +
      btn("daily", "Daily challenge", "primary"),
  );
  const list = $("#list");
  let data = s.scores.filter((x) => x.day === date);
  if (local && season) {
    const totals = {};
    for (const item of s.scores.filter((x) =>
      x.day.startsWith(date.slice(0, 7)),
    )) {
      const key = "@" + item.name;
      totals[key] ??= { name: item.name, score: 0, days: 0 };
      totals[key].score += item.score;
      totals[key].days++;
    }
    data = Object.values(totals).sort((a, b) => b.score - a.score);
  }
  if (!local)
    try {
      data = await api(season ? "/season" : "/scores");
    } catch {
      list.textContent =
        "Could not load rankings. Check your connection and try again.";
      return;
    }
  list.innerHTML = data.length
    ? data
        .map((x, i) =>
          line(
            i + 1 + ". " + cleanName(x.name),
            Number(x.score) +
              " points · " +
              (season
                ? Number(x.days) + " daily entries"
                : Number(x.turns) + " / 6 guesses"),
          ),
        )
        .join("")
    : "<p>No entries yet. Play the daily to set the first score.</p>";
}
function getName() {
  let n = $("#name").value.trim();
  if (!/^[a-z0-9 _-]{1,16}$/i.test(n)) {
    $("#notice").textContent =
      "Use letters, numbers, spaces, hyphens or underscores.";
    return "";
  }
  s.name = n;
  save();
  return n;
}
async function post() {
  const name = getName();
  if (!name || busy) return;
  const notice = $("#notice");
  if (r.date !== day()) {
    dialog.close();
    return switchMode("daily");
  }
  if (local)
    s.scores.push({ name, day: r.date, score: r.score, turns: r.rows.length });
  else {
    busy = true;
    try {
      await api("/scores", { name, date: r.date });
    } catch {
      notice.textContent = "Submission failed. Try again.";
      return;
    } finally {
      busy = false;
    }
  }
  r.posted = true;
  save();
  if (notice.isConnected) rank();
}

function journey(chapter) {
  if (!r.chart) return "";
  const stage = chapter * 5;
  let paths = "",
    stops = "";
  for (let i = 0; i < 5; i++) {
    const ids = r.chart[stage + i],
      x = 8 + i * 21,
      step = stage + i + 1;
    ids.forEach((n, j) => {
      const y = n === 6 ? 50 : 24 + j * 52,
        chosen = r.trail[step - 1],
        isTaken = n === chosen,
        now = step === r.step && r.map;
      const status = isTaken
        ? "past"
        : now
          ? "here"
          : chosen != null
            ? "missed"
            : "";
      const title = n === 6 ? bosses[chapter][0] : nodes[n][0];
      stops +=
        '<span title="' +
        title +
        '" class="' +
        status +
        '" style="top:' +
        y +
        "%;left:" +
        x +
        '%">' +
        (n === 6 ? portrait(5 + chapter) : art(nodes[n][2])) +
        "</span>";
      if (i === 4) return;
      const next = r.chart[step];
      next.forEach((m, k) => {
        const active = isTaken && r.trail[step] === m;
        paths +=
          '<line x1="' +
          x +
          '%" x2="' +
          (x + 21) +
          '%" y1="' +
          y +
          '%" y2="' +
          (m === 6 ? 50 : 24 + k * 52) +
          '%" stroke="' +
          (active ? "#ffd67c" : "#625879") +
          '" stroke-width="' +
          (active ? 3 : 1.6) +
          '" stroke-dasharray="' +
          (active ? "none" : "4 3") +
          '"/>';
      });
    });
  }
  return (
    '<div class="journey"><svg aria-hidden="true">' +
    paths +
    "</svg>" +
    stops +
    "</div>"
  );
}
async function shareDaily() {
  const text = [
    "Wordforge · " +
      r.date +
      " · " +
      (r.win ? r.rows.length : "X") +
      "/6 · " +
      r.score +
      " pts",
    ...r.marks.map((row) => row.map((v) => ["⬛", "🟨", "🟩"][v]).join("")),
  ].join("\n");
  const out = $("#shared");
  try {
    await navigator.clipboard.writeText(text);
    out.textContent = "Result copied without the answer.";
  } catch {
    out.textContent = text;
    out.style.whiteSpace = "pre-wrap";
    out.style.userSelect = "all";
  }
}
