let audioCtx,
  themeBus,
  windBus,
  beat = 0;
function audioStart() {
  if (!window.AudioContext) return;
  if (audioCtx) {
    if (audioCtx.state === "suspended") audioCtx.resume();
    return;
  }
  const a = (audioCtx = new AudioContext());
  themeBus = a.createGain();
  themeBus.connect(a.destination);
  windBus = a.createGain();
  windBus.connect(a.destination);
  const noise = a.createBuffer(1, a.sampleRate * 4, a.sampleRate),
    data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const air = a.createBufferSource(),
    low = a.createBiquadFilter();
  low.frequency.value = 420;
  air.buffer = noise;
  air.loop = true;
  air.connect(low);
  low.connect(windBus);
  air.start();
  mix();
  const song = () => {
    if (document.hidden || !s.music) return;
    const chords =
      adv() && r.boss >= 0
        ? [
            [45, 52, 57, 60],
            [41, 48, 53, 56],
            [43, 50, 55, 58],
            [40, 47, 52, 56],
          ]
        : [
            [50, 57, 62, 65],
            [46, 53, 60, 65],
            [41, 48, 57, 60],
            [48, 55, 60, 64],
          ];
    const chord = chords[Math.floor(beat / 8) % 4],
      step = beat % 8,
      hz = (n) => 440 * 2 ** ((n - 69) / 12);
    if (!step) tone(hz(chord[0] - 12), 3, 0.14, 0, "triangle", themeBus);
    if (step !== 5)
      tone(
        hz(chord[[0, 2, 1, 3, 2, 1, 3, 2][step]] + (step === 6 ? 12 : 0)),
        1.35,
        0.08,
        0,
        "sine",
        themeBus,
      );
    beat++;
  };
  song();
  setInterval(song, 370);
  setInterval(() => {
    if (!document.hidden && s.ambience && Math.random() < 0.45)
      tone(140 + Math.random() * 400, 0.025, 0.045, 0, "triangle", windBus);
  }, 260);
}
function mix() {
  if (!audioCtx) return;
  themeBus.gain.setTargetAtTime(
    document.hidden ? 0 : s.music / 100,
    audioCtx.currentTime,
    0.04,
  );
  windBus.gain.setTargetAtTime(
    document.hidden ? 0 : s.ambience / 550,
    audioCtx.currentTime,
    0.04,
  );
}
document.addEventListener("visibilitychange", mix);
function tone(hz, dur = 0.14, vol = 0.055, wait = 0, shape = "sine", bus) {
  if (!audioCtx || (!s.effects && !bus)) return;
  const a = audioCtx,
    t = a.currentTime + wait,
    o = a.createOscillator(),
    g = a.createGain();
  o.type = shape;
  o.frequency.value = hz;
  g.gain.setValueAtTime(0.00001, t);
  g.gain.exponentialRampToValueAtTime(
    Math.max(0.0001, vol * (bus ? 1 : s.effects / 100)),
    t + 0.008,
  );
  g.gain.exponentialRampToValueAtTime(0.00001, t + dur);
  o.connect(g);
  g.connect(bus || a.destination);
  o.start(t);
  o.stop(t + dur);
}
function chime() {
  [392, 494, 587, 784, 988].forEach((v, i) => tone(v, 0.55, 0.1, i * 0.085));
}
function animateAt(el, frames, time, delay = 0) {
  if (s.motion && el)
    return el.animate(frames, { duration: time, delay, easing: "ease-out" });
}
function particles(el, n, palette, wide = false) {
  if (!s.motion || !el) return;
  const box = el.getBoundingClientRect(),
    container = el.closest("dialog") || document.body;
  const off =
    container === document.body
      ? { x: 0, y: 0 }
      : container.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    let p = document.createElement("span"),
      x = box.x + box.width / 2 - off.x,
      y = box.y + box.height * 0.45 - off.y,
      dir = Math.random() * 2 * Math.PI,
      d = (wide ? 115 : 20) + Math.random() * (wide ? 200 : 36),
      dx = Math.cos(dir) * d,
      dy = Math.sin(dir) * d;
    p.className = "dust";
    p.style.cssText =
      "left:" + x + "px;top:" + y + "px;color:" + random(palette);
    container.append(p);
    p.animate(
      [
        { transform: "translate(0,0) scale(.4)" },
        {
          transform: "translate(" + dx * 0.7 + "px," + (dy * 0.7 - 12) + "px)",
          offset: 0.36,
          opacity: 1,
        },
        {
          transform:
            "translate(" +
            dx +
            "px," +
            (dy + (wide ? 110 : 25)) +
            "px) scale(.3)",
          opacity: 0,
        },
      ],
      {
        duration: (wide ? 800 : 310) + Math.random() * 200,
        easing: "ease-out",
      },
    ).onfinish = () => p.remove();
  }
}
function strike(el, c, i, del) {
  if (!del) lastHit = performance.now();
  tone(del ? 190 : [392, 440, 523, 587, 784][i], 0.25, 0.078, 0, "triangle");
  tone(del ? 95 : 165, 0.065, 0.07);
  const rare = !del && !daily() && tier(c) === 4;
  const color = rare ? "#de92ff" : "#ffbf56";
  el.getAnimations().forEach((a) => a.cancel());
  animateAt(
    el,
    del
      ? [{ transform: "scale(.84)" }, { transform: "scale(1)" }]
      : [
          {
            transform: "scale(.78) translateY(-12%) rotate(-6deg)",
            background: "#ffda81",
          },
          {
            transform: "scale(1.15,.95)",
            boxShadow: "0 0 25px " + color,
            background: rare ? "#a531cd" : "#b46031",
            offset: 0.31,
          },
          { transform: "scale(.99,1.06)", offset: 0.65 },
          { transform: "scale(1)" },
        ],
    del ? 120 : 245,
  );
  animateAt(
    $('#keyboard [data-do="' + c + '"]'),
    [
      { transform: "translateY(4px)", background: color, color: "#14142d" },
      { transform: "translateY(0)" },
    ],
    160,
  );
  if (!del)
    particles(
      el,
      rare ? 18 : 7,
      rare
        ? ["#ffdaff", "#be76ff", "#9de8ff"]
        : ["#fff1b5", "#ffb334", "#ff8233"],
    );
}
function rejectGuess(msg) {
  tone(147, 0.21, 0.11, 0, "triangle");
  tone(110, 0.22, 0.07, 0.09);
  animateAt(
    $("#board"),
    [0, -7, 6, -4, 3, 0].map((n) => ({ transform: "translateX(" + n + "px)" })),
    280,
  );
  toast(msg);
}
function resolveFX(coins, points, bank) {
  const t = token,
    tiles = [...document.querySelectorAll(".pop")];
  tiles.forEach((el, i) => {
    tone(
      [230, 350, 520, 270][marksAt(r.rows.length - 1)[i]],
      0.16,
      0.06,
      0.12 + 0.078 * i,
    );
    if (el.classList.contains("m2"))
      setTimeout(() => particles(el, 8, ["#69ffbb", "#fffccc"]), 160 + i * 78);
  });
  if (s.motion && coins && tiles.length) {
    const a = tiles[2].getBoundingClientRect(),
      b = $("#coins").getBoundingClientRect();
    for (let i = 0; i < Math.min(coins, 9); i++) {
      const p = document.createElement("div");
      p.className = "flying";
      p.innerHTML = art("coin");
      p.style.cssText = "left:" + a.x + "px;top:" + a.y + "px";
      document.body.append(p);
      p.animate(
        [
          { transform: "scale(0)" },
          {
            transform:
              "translate(" +
              (Math.random() * 160 - 80) +
              "px,-70px) scale(1.1)",
            offset: 0.38,
          },
          {
            transform:
              "translate(" +
              (b.x - a.x + 15) +
              "px," +
              (b.y - a.y + 6) +
              "px) scale(.72)",
          },
        ],
        {
          duration: 520,
          delay: 275 + 36 * i,
          fill: "both",
          easing: "ease-in-out",
        },
      ).onfinish = () => p.remove();
    }
    animateAt(
      $("#coins"),
      [
        { transform: "scale(1)" },
        { transform: "scale(1.2)", borderColor: "#ffe27b" },
        { transform: "scale(1)" },
      ],
      300,
      780,
    );
  }
  setTimeout(
    () => {
      if (t !== token || dialog.open) return;
      if (r.win) {
        chime();
        particles(
          tiles[2],
          58,
          ["#ffca60", "#73fff7", "#e29bff", "#fff3bb"],
          true,
        );
      } else if (!r.done && (coins || points))
        toast(
          "+" +
            points +
            " points" +
            (coins ? " · +" + coins + " coins" : "") +
            (bank ? " · +" + (bank * 0.15).toFixed(2) + "× banked" : ""),
        );
    },
    s.motion ? 540 : 5,
  );
}
function atmosphere() {
  const canvas = $("#weather"),
    g = canvas.getContext("2d"),
    fire = Array.from({ length: 50 }, () => [
      Math.random(),
      Math.random(),
      Math.random(),
    ]);
  let previous = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    if (!s.motion || document.hidden) {
      if (previous) g.clearRect(0, 0, canvas.width, canvas.height);
      previous = 0;
      return;
    }
    if (t - previous < 48) return;
    previous = t;
    const w = Math.ceil(canvas.clientWidth / 2),
      h = Math.ceil(canvas.clientHeight / 2);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    } else g.clearRect(0, 0, w, h);
    const cycle = s.weather === "Cycle",
      sky = s.theme === "Sky",
      rain = s.weather === "Rain" || (cycle && t % 150000 > 121000),
      snow = s.weather === "Snow" || (s.theme === "Frost" && cycle);
    if (cycle) {
      g.fillStyle =
        "rgba(255,156,73," + (0.045 - 0.045 * Math.cos(t / 16500)) + ")";
      g.fillRect(0, 0, w, h);
    }
    if (w > 515) {
      const x = w * (sky ? 0.107 : 0.065),
        y = h * 0.62;
      g.save();
      g.globalCompositeOperation = "lighter";
      const grad = g.createRadialGradient(x, y, 0, x, y, w * 0.115);
      grad.addColorStop(
        0,
        "rgba(255,130,16," +
          (0.18 + 0.07 * Math.sin(t / 85) + Math.random() * 0.065) +
          ")",
      );
      grad.addColorStop(1, "transparent");
      g.fillStyle = grad;
      g.fillRect(0, 0, w * 0.25, h);
      for (const [a, b, c] of fire) {
        let p = (b + t / (1250 + c * 1800)) % 1;
        g.globalAlpha = 1 - p;
        g.fillStyle = a > 0.4 ? "#ffac34" : "#fff8a2";
        g.fillRect(
          Math.floor(
            x + (a - 0.5) * w * 0.09 + p * 15 + Math.sin(p * 6 + a * 4) * 4,
          ),
          Math.floor(y - p * h * 0.24),
          1,
          1 + Math.floor(c * 2),
        );
      }
      g.restore();
    }
    paintSmith(g, w, h, t);
    if (rain || snow) {
      g.fillStyle = snow ? "#e6eeff99" : "#9fc8ff66";
      for (let i = 0; i < 140; i++)
        g.fillRect(
          Math.floor((i * 97 + t / (snow ? 110 : 21)) % w),
          Math.floor((i * 73 + t / (snow ? 33 : 3)) % h),
          1,
          snow ? 1 : 6,
        );
    }
  }
  requestAnimationFrame(frame);
}

function relicIcon(i) {
  return (
    '<span class="sigil" style="background-position:' +
    ((i % 7) * 100) / 6 +
    "% " +
    Math.floor(i / 7) * 20 +
    '%"></span>'
  );
}
function previewCombo() {
  const head = $("#heading");
  const flags = combos(input);
  const labels = ["Twins", "Vowels", "Rare"];
  const matching = labels.filter((n, i) => flags[i]);
  const html = matching.length
    ? btn(
        "combo",
        '<span class="runes">' +
          matching.join(" · ") +
          " <b>+" +
          (daily()
            ? 25 * matching.length + " pts"
            : 0.5 * matching.length + "×") +
          "</b></span>",
        "",
      )
    : head.dataset.normal;
  if (html !== head.innerHTML) {
    head.innerHTML = html;
    animateAt(
      head,
      [{ transform: "scale(.92)" }, { transform: "scale(1)" }],
      140,
    );
  }
}
const smithPalette = {
  k: "#130f21",
  d: "#352139",
  b: "#623439",
  r: "#aa4023",
  o: "#eb6b27",
  y: "#ffb344",
  w: "#fff09a",
  s: "#db7145",
  h: "#ffb56a",
  m: "#645573",
  c: "#b7b4cf",
  l: "#ffe5bb",
  a: "#291e35",
  f: "#974128",
};
const smithBody = [
  "......kkk..kk....",
  ".....koorokrok...",
  "...kkyyooyoyrrk..",
  "..kryooroorrrbk..",
  "..korrrrbbkkkdmk.",
  ".krbkkkmmyykwwyk.",
  ".kkdmmmkyckyyckk.",
  ".krobbhhkkykkshk.",
  ".krrbrshhshkyhhhk",
  "..kbbrroosssrssk.",
  "..kbbrooyorrrook.",
  "...kbrroyobbbrok.",
  "..kmdbrrorooyok..",
  ".kcmddbrroooork..",
  "kmcmmmdkbrorrkdk.",
  "kmdmmdddbbrrkbmk.",
  "kssbbdbkbbykbbdk.",
  "kyhsrdbfdbbddbk..",
  "khssbkbrffrrfbk..",
  ".kbdkdbfoorrfbk..",
  "..kdkbbffrrrbbk..",
  "..kdkdddyyyydmk..",
  "..kdkbdbbyybdbk..",
  "..kkbrbbbbbbbbk..",
  "..kbbrbbbdbbfbbk.",
  ".kbfrfbdddbbbbrk.",
  ".kkbbbdkkkkdbbkk.",
  "..kmdmdk..kmmmk..",
  "..kddbdk..kddbdk.",
  ".kbbbbbk..kbbbbbk",
  ".kbddddk..kdddddk",
  ".kkkkkkk..kkkkkkk",
];
let lastHit = -500;
function paintSmith(g, w, h, t) {
  if (s.theme === "Sky" || w < 535) return;
  const unit = Math.max(1.2, Math.min(w / 192, h / 143));
  g.save();
  g.translate(
    Math.round(w * 0.159 - 15 * unit),
    Math.round(h * 0.706 - 10 * unit),
  );
  g.scale(unit, unit);
  const age = t - lastHit,
    cycle = t % 4200;
  const beat = age < 360 ? age : cycle;
  const swing =
    beat < 100 ? beat / 100 : beat < 330 ? 1 - (beat - 100) / 230 : 0;
  const frame = (sprite, x, y) =>
    sprite.forEach((row, j) =>
      [...row].forEach((p, i) => {
        if (p !== ".") {
          g.fillStyle = smithPalette[p];
          g.fillRect(x + i, y + j, 1.07, 1.07);
        }
      }),
    );
  g.fillStyle = "#140f22aa";
  g.fillRect(0, 31, 18, 2);
  frame(smithBody, 0, Math.floor(t / 840) % 2 && beat > 330 ? -0.4 : 0);
  g.save();
  g.translate(13, 15);
  g.rotate(-0.08 + swing * 0.63);
  frame(
    [
      "....kkk..",
      "...ksssk.",
      "..kyhsbk.",
      ".kmyhbk..",
      "kmmmdk...",
      "kcdmk....",
      ".kkk.....",
    ],
    0,
    -4,
  );
  g.translate(6, -2);
  frame(
    [
      ".kkkkkkk.",
      "klcccccmk",
      "kcccmmmmk",
      "kmddmmddk",
      ".kkkkkkk.",
      "...kyk...",
      "...krk...",
      "...krk...",
      "...kbk...",
      "...kok...",
      "...kbk...",
      "...kkk...",
    ],
    -4,
    -9,
  );
  g.restore();
  if (beat >= 80 && beat < 255) {
    const p = (beat - 80) / 175;
    for (let i = 0; i < 11; i++) {
      g.fillStyle = i % 2 ? "#ffb531" : "#ffed98";
      g.fillRect(
        22 + Math.floor(Math.cos(i * 7) * p * 9),
        10 - Math.floor((6 + (i % 5)) * Math.sin(p * 2.2)),
        0.7,
        0.8,
      );
    }
  }
  g.restore();
}
