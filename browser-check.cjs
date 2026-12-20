process.env.WORDFORGE_DB = ":memory:";
const server = require("./server"),
  { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const b = await chromium.launch({
      channel: process.env.BROWSER_CHANNEL || "msedge",
    }),
    errors = [];
  try {
    const p = await b.newPage({ reducedMotion: "reduce" });
    p.setDefaultTimeout(2000);
    p.on("pageerror", (e) => errors.push(e.stack));
    const file = require("url").pathToFileURL(
      require("path").resolve(__dirname, "index.html"),
    ).href;
    const click = async (a) =>
        p
          .locator('[data-do="' + a + '"]')
          .first()
          .click(),
      press = async (w) => {
        await p.keyboard.type(w);
        await p.keyboard.press("Enter");
      };
    await p.goto(file);
    await p.locator('[data-do="launch-endless"]').click();
    for (const [width, height] of [
      [320, 640],
      [375, 667],
      [390, 844],
      [768, 1024],
      [801, 620],
      [915, 680],
      [1080, 720],
      [1280, 800],
      [1320, 820],
      [1440, 900],
      [1920, 1080],
    ]) {
      await p.setViewportSize({ width, height });
      const dim = await p.evaluate(() => [
        document.body.scrollWidth,
        document.body.scrollHeight,
        $("#stats .portrait").clientWidth,
        $("header").scrollWidth,
      ]);
      assert(dim[0] <= width && dim[1] <= height && dim[2] > 0);
      console.log(width, height, dim);
    }
    await p.setViewportSize({ width: 1366, height: 768 });
    await click("shop");
    await click("upgrade");
    await click("close");
    await press("zzzzz");
    assert.equal(
      await p.locator("#toast").innerText(),
      "Word not in dictionary",
    );
    await p.reload();
    assert.equal(await p.evaluate(() => s.levels.E), 1);
    await click("spell0");
    await click("use0");
    assert.equal(await p.evaluate(() => r.hints.length), 1);
    await press(await p.evaluate(() => r.word));
    await p.locator(".cards .card").first().click();
    await click("quests");
    await click("claim0");
    await click("close");
    await click("adventure");
    await click("start-adventure-1");
    await p.evaluate(() => {
      const expect = (a, b) => {
        if (!a) throw Error(b);
      };
      for (let i = 1; i <= 25; i++) {
        expect(r.map && r.step === i, "stage " + i);
        const id = r.routes.at(-1);
        action("path" + id);
        dialog.close();
        expect(!r.map && r.step === i, "launch " + i);
        if (i === 5) expect(limit() === 4, "dragon");
        const previousHints = charges()[0];
        if (i === 25) {
          action("use0");
          expect(r.used[0] === 1, "king resource");
        }
        for (let phase = 1; phase <= (i === 25 ? 3 : 1); phase++) {
          if (phase > 1)
            expect(charges()[0] === previousHints - 1, "shared charge");
          for (let c of r.word) type(c);
          type("Enter");
          expect(r.win, "win " + i);
          action("result");
          if (i === 25 && phase < 3) action("phase");
        }
        if (i < 25) {
          expect(new Set(r.offers).size === 3, "draft");
          if (
            i % 5 === 0 &&
            relics.some((v, k) => v[3] === 4 && !r.items.includes(k))
          )
            expect(
              relics[r.offers[0]][3] === 4,
              "legendary: " + JSON.stringify([i, r.items, r.offers]),
            );
          action("take" + r.offers[0]);
        }
      }
      expect(s.kills.length === 5, "bosses");
    });
    console.log(
      "Campaign",
      await p.evaluate(() => [r.score, s.kills, s.found.length]),
    );
    await click("badges");
    await click("wardrobe");
    await click("themeSky");
    await click("skinSunfire");
    await click("close");
    await click("endless");
    await p.waitForTimeout(350);

    await click("shop");
    await click("tools");
    await click("buy1");
    await click("buy2");
    await click("tree");
    await click("skill0");
    await click("prestige");
    await click("confirm");
    await click("ascend");
    await click("close");
    assert.deepEqual(
      await p.evaluate(() => [
        s.prestige,
        s.levels.E,
        s.skills[0],
        r.streak,
        s.lv[1],
        s.lv[2],
      ]),
      [1, 1, 1, 0, 1, 1],
    );
    await click("spell2");
    await click("use2");
    assert.equal(await p.locator(".tile").count(), 35);
    await click("daily");
    await press(await p.evaluate(() => r.word));
    await p.fill("#name", "Test");
    await click("post");
    assert.match(await p.locator("#content").innerText(), /Test/);
    await click("close");
    const url = "http://127.0.0.1:" + server.address().port;
    await p.goto(url);
    await p.locator('[data-do="launch-endless"]').click();
    await click("daily");
    await p.waitForFunction(() => daily());
    for (const word of ["TIGER", "FAITH", "STONE", "SHARE", "FORGE", "NIGHT"]) {
      await press(word);
      await p.waitForFunction(() => !busy);
      if (await p.evaluate(() => r.done)) break;
    }
    await p.fill("#name", "Online");
    await click("post");
    await p.getByText("1. Online").waitFor();
    let other = await b.newPage();
    await other.goto(url);
    await other.locator('[data-do="launch-endless"]').click();
    await other.locator("[data-do=rank]").click();
    await other.getByText("1. Online").waitFor({ timeout: 2000 });
    await other.locator("[data-do=season]").click();
    await other.getByText("1. Online").waitFor({ timeout: 2000 });
    assert.deepEqual(errors, []);
    console.log("ALL PASSED");
  } finally {
    console.log(errors);
    await b.close();
    server.close();
  }
})();
