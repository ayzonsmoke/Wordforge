const sprites = {
  anvil: `........y.......
.....o..Y..o....
......Yo..Y.....
...o..oyo..o....
....yyyyyyyyyyy.
.hhhwwwwwwwwwww.
..hhhhhhhhhhhhh.
...bbbhhhhbbbb..
......bbbbbb....
.......bhhb.....
......bhhhhb....
.....bhhhhhhb...
....wwwwwwwwww..
....bbbbbbbbbb..`,
  coin: `...YYYY...
..YwwwwY..
.YwyyooyY.
YwyYyYooYo
YwyYoYooYo
YyyYoYooYo
YoyYyYooYo
.Yoyyyoyoo
..YoooYYo.
...YYYYo..`,
  star: `.....Y.....
....YwY....
....YwY....
YYYYwwwYYYY
oYwwyyyyyYo
.oYyyyyyYo.
..YyyyyyY..
..YyyoyyY..
.YyYo.oYyY.
.Yo.....oY.
.o.......o.`,
  flame: `.....r.....
.....or....
....roor...
...royoor..
.r.royoor..
.rroyyyo.r.
rooyyyyoor.
royywwyyorr
roywwwwyyor
.oywwwwyyo.
..oywwyyo..
....ooo....`,
  bolt: `......ppppp
.....plllp.
....plllp..
...plllp...
..plllllpp.
.pppplllp..
....pllp...
...pllp....
..pllp.....
..plp......
..p........`,
  hint: `....yyy....
..yywwwyy..
.ywwyyyyyy.
.ywyyyyyyy.
.yyywwwyyy.
.oyywywyyo.
..oywwwyo..
...oyyyo...
...hhhhh...
...bbbbb...
....hhh....`,
  cut: `...cccc....
..cwwwwc...
.cwcccccC..
.cwc..ccC..
.cc..cccC..
.c..ccc.C..
.ccccc..C..
..ccc..C...
...CCCC....`,
  plus: `...gggg...
...gwwg...
...gwwg...
ggggwwgggg
gwwwwwwwwg
gGGGGGGGGg
ggggGGgggg
...gGGg...
...gGGg...
...gggg...`,
};
function art(name) {
  const palette = {
    o: "#f58720",
    r: "#ef4829",
    y: "#ffc43d",
    Y: "#ffdf64",
    w: "#fff5bd",
    h: "#b6c6e7",
    b: "#656391",
    p: "#9654fa",
    l: "#e2a6ff",
    c: "#81e1ff",
    C: "#4494d3",
    g: "#38ae7d",
    G: "#70f7a5",
  };
  const rows = sprites[name].split("\n");
  return (
    '<svg aria-hidden="true" class="pixel" shape-rendering="crispEdges" viewBox="0 0 ' +
    rows[0].length +
    " " +
    rows.length +
    '">' +
    rows
      .map((row, y) =>
        [...row]
          .map((c, x) =>
            c === "."
              ? ""
              : '<rect x="' +
                x +
                '" y="' +
                y +
                '" width="1" height="1" fill="' +
                palette[c] +
                '"/>',
          )
          .join(""),
      )
      .join("") +
    "</svg>"
  );
}

icons["map"] =
  '<!-- @license lucide-static v1.94.0 - ISC -->\n<svg\n  class="lucide lucide-map"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z" />\n  <path d="M15 5.764v15" />\n  <path d="M9 3.236v15" />\n</svg>\n';
icons["scroll-text"] =
  '<!-- @license lucide-static v1.94.0 - ISC -->\n<svg\n  class="lucide lucide-scroll-text"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M15 12h-5" />\n  <path d="M15 8h-5" />\n  <path d="M19 17V5a2 2 0 0 0-2-2H4" />\n  <path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3" />\n</svg>\n';
icons["swords"] =
  '<!-- @license lucide-static v1.94.0 - ISC -->\n<svg\n  class="lucide lucide-swords"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m13 19 6-6" />\n  <path d="M14.5 17.5 3.586 6.586A2 2 0 0 1 3 5.172V3h2.172a2 2 0 0 1 1.414.586L17.5 14.5" />\n  <path d="m14.828 6.172 2.586-2.586A2 2 0 0 1 18.828 3H21v2.172a2 2 0 0 1-.586 1.414l-2.586 2.586" />\n  <path d="m16 16 4 4" />\n  <path d="m19 21 2-2" />\n  <path d="m5 14 4 4" />\n  <path d="m5 21-2-2" />\n  <path d="M7.5 16.5 4 20" />\n</svg>\n';
icons["backpack"] =
  '<!-- @license lucide-static v1.94.0 - ISC -->\n<svg\n  class="lucide lucide-backpack"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />\n  <path d="M8 10h8" />\n  <path d="M8 18h8" />\n  <path d="M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6" />\n  <path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />\n</svg>\n';
icons["user"] =
  '<!-- @license lucide-static v1.94.0 - ISC -->\n<svg\n  class="lucide lucide-user"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />\n  <circle cx="12" cy="7" r="4" />\n</svg>\n';
icons["wand-sparkles"] =
  '<!-- @license lucide-static v1.94.0 - ISC -->\n<svg\n  class="lucide lucide-wand-sparkles"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72" />\n  <path d="m14 7 3 3" />\n  <path d="M5 6v4" />\n  <path d="M19 14v4" />\n  <path d="M10 2v2" />\n  <path d="M7 8H3" />\n  <path d="M21 16h-4" />\n  <path d="M11 3H9" />\n</svg>\n';
icons["chevron-left"] =
  '<!-- @license lucide-static v1.94.0 - ISC -->\n<svg\n  class="lucide lucide-chevron-left"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m15 18-6-6 6-6" />\n</svg>\n';
icons["gem"] =
  '<!-- @license lucide-static v1.94.0 - ISC -->\n<svg\n  class="lucide lucide-gem"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M10.5 3 8 9l4 13 4-13-2.5-6" />\n  <path d="M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z" />\n  <path d="M2 9h20" />\n</svg>\n';
icons["sparkles"] =
  '<!-- @license lucide-static v1.94.0 - ISC -->\n<svg\n  class="lucide lucide-sparkles"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />\n  <path d="M20 2v4" />\n  <path d="M22 4h-4" />\n  <circle cx="4" cy="20" r="2" />\n</svg>\n';
icons["crown"] =
  '<!-- @license lucide-static v1.94.0 - ISC -->\n<svg\n  class="lucide lucide-crown"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z" />\n  <path d="M5 21h14" />\n</svg>\n';
icons["shield"] =
  '<!-- @license lucide-static v1.94.0 - ISC -->\n<svg\n  class="lucide lucide-shield"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />\n</svg>\n';
icons["music"] =
  '<!-- @license lucide-static v1.94.0 - ISC -->\n<svg\n  class="lucide lucide-music"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19" />\n  <circle cx="18" cy="16" r="3" />\n  <circle cx="6" cy="19" r="3" />\n</svg>\n';
icons["volume-2"] =
  '<!-- @license lucide-static v1.94.0 - ISC -->\n<svg\n  class="lucide lucide-volume-2"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />\n  <path d="M16 9a5 5 0 0 1 0 6" />\n  <path d="M19.364 18.364a9 9 0 0 0 0-12.728" />\n</svg>\n';
icons["audio-lines"] =
  '<!-- @license lucide-static v1.94.0 - ISC -->\n<svg\n  class="lucide lucide-audio-lines"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M2 10v3" />\n  <path d="M6 6v11" />\n  <path d="M10 3v18" />\n  <path d="M14 8v7" />\n  <path d="M18 5v13" />\n  <path d="M22 10v3" />\n</svg>\n';
icons["route"] =
  '<!-- @license lucide-static v1.94.0 - ISC -->\n<svg\n  class="lucide lucide-route"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M9 5h8.5a1 1 0 0 1 0 7h-11a1 1 0 0 0 0 7H15" />\n  <circle cx="18" cy="19" r="3" />\n  <circle cx="6" cy="5" r="3" />\n</svg>\n';
icons["compass"] =
  '<!-- @license lucide-static v1.94.0 - ISC -->\n<svg\n  class="lucide lucide-compass"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <circle cx="12" cy="12" r="10" />\n  <path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z" />\n</svg>\n';
icons["arrow-right"] =
  '<!-- @license lucide-static v1.94.0 - ISC -->\n<svg\n  class="lucide lucide-arrow-right"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M5 12h14" />\n  <path d="m12 5 7 7-7 7" />\n</svg>\n';
Object.assign(sprites, {
  gem: `...cccccc...
..cwwwccCc..
.cwwccCCCpp.
cwwccccCCCcp
.ccCCccCCpp.
.cCCpccCppp.
..CCpccCpp..
...ppccpp...
....pccp....
.....pp.....`,
  heart: `.rrr...rrr.
rwwrr.rrrrr
rwrrrrrrrrr
rrrrrrrrrrr
.rrrrrrrrr.
..rrrrrrr..
...rrrrr...
....rrr....
.....r.....`,
  chest: `..YYYYYYYYYY..
.YoyooooooyoY.
YroyrrrrrryorY
YroyooooooyorY
yyyyyYYYYyyyyy
bbbbbYwwYbbbbb
yooryYbbYyrooy
yroyoyyyyoyory
yroyrrrrrryory
YooyooooooyooY
YYYYYYYYYYYYYY`,
});
const portrait = (i) =>
  '<span class="portrait" style="background-position:' +
  (i % 5) * 25 +
  "% " +
  (i >= 5 ? 100 : 0) +
  '%"></span>';
