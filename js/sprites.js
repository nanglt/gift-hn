/* Pixel-art sprites drawn from text maps. One character = one pixel, "." = transparent. */
window.Sprites = (() => {
  const PAL = {
    k: "#1b1325", // outline
    s: "#ffd7b5", // skin
    r: "#ff8fa3", // blush
    h: "#3a2418", // boy hair
    H: "#5e3b26",
    b: "#4a7bd8", // boy hoodie
    B: "#3459a8",
    p: "#2d2f4f", // pants
    c: "#e8435a", // red (scarf, heart)
    C: "#b52d45",
    g: "#6b3a24", // girl hair
    G: "#8c5233",
    o: "#4cc283", // girl coat (xanh lá)
    O: "#2f9a5e",
    m: "#ff8fb6", // girl scarf (hồng)
    M: "#e0558a",
    n: "#7a4a2a", // boots
    f: "#3b3f6b", // boy glasses frame
    L: "#d6ecff", // glasses lens
    w: "#ffffff",
    W: "#e9dcc9",
    y: "#ffd84a",
    Y: "#e0a82e",
  };

  function make(rows) {
    const h = rows.length;
    const w = Math.max(...rows.map((r) => r.length));
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const x = cv.getContext("2d");
    rows.forEach((row, y) => {
      for (let i = 0; i < row.length; i++) {
        const col = PAL[row[i]];
        if (col) {
          x.fillStyle = col;
          x.fillRect(i, y, 1, 1);
        }
      }
    });
    return cv;
  }

  // ---------- Boy (faces right) ----------
  const BOY_HEAD = [
    "...kkkkkk...",
    "..khhhhhhk..",
    ".khhHhhhhhk.",
    ".khhhhhhhhk.",
    ".khhhhhshhk.",
    ".khhfffffsk.",
    ".khfLkfLkfk.",
    ".khfLkfLkfk.",
    ".khrffsffrk.",
    "..ksssskssk.",
    "...kkkkkkk..",
    "..kcccccck..",
  ];
  const BOY_HEAD_BLINK = BOY_HEAD.map((r, i) => (i === 6 ? ".khfLLfLLfk." : r));
  const BOY_BODY = [".kbBbbbbbBk.", ".kbBbbbbbBk.", ".ksbbbbbbsk.", "..kbbbbbbk..", "..kppppppk..", "..kppppppk.."];
  const BOY_GIVE = [".kbBbbbbbBkkk.", ".kbBbbbbbbbbsk", ".ksbbbbbbbkkk.", "..kbbbbbbk..", "..kppppppk..", "..kppppppk.."];
  const LEGS_A = ["..kppkkppk..", "..kkk..kkk.."];
  const LEGS_B = [".kppk..kppk.", ".kkk....kkk."];

  // ---------- Girl (faces left) ----------
  const GIRL_HEAD = [
    "...kkkkkk...",
    "..kggGgggk..",
    ".kggggggygk.",
    ".kggggggggk.",
    ".kgsggggggk.",
    ".kgsssssggk.",
    ".kgksskssgk.",
    ".kgksskssgk.",
    ".kgrsssrsgk.",
    "..kssksssgk.",
    "...kkkkkkgk.",
  ];
  const GIRL_HEAD_BLINK = GIRL_HEAD.map((r, i) => (i === 6 ? ".kgssssssgk." : r));
  // Dáng mảnh: áo khoác dài, khăn quàng, quần tất, bốt; tóc dài buông sau lưng
  const GIRL_BODY = [
    "..kmmmmmmkgk",
    "..kmmoooOkgk",
    "..kMMoooOkk.",
    "..ksoooOsk..",
    "..koooooOk..",
    "..kkkkkkkk..",
    "...kpkkpk...",
    "..knnkknnk..",
  ];

  const sprites = {
    boyStand: make([...BOY_HEAD, ...BOY_BODY, ...LEGS_A]),
    boyBlink: make([...BOY_HEAD_BLINK, ...BOY_BODY, ...LEGS_A]),
    boyStep: make([...BOY_HEAD, ...BOY_BODY, ...LEGS_B]),
    boyGive: make([...BOY_HEAD, ...BOY_GIVE, ...LEGS_A]),
    girlStand: make([...GIRL_HEAD, ...GIRL_BODY]),
    girlBlink: make([...GIRL_HEAD_BLINK, ...GIRL_BODY]),
    letter: make([
      "kkkkkkkk",
      "kkwwwwkk",
      "kwkwwkwk",
      "kwwccwwk",
      "kwwwwwwk",
      "kkkkkkkk",
    ]),
    heart: make([
      ".cc.cc.",
      "cwcccCc",
      "cccccCc",
      ".cccCc.",
      "..cCc..",
      "...c...",
    ]),
    bubbleBang: make([
      ".kkkkk.",
      "kwwcwwk",
      "kwwcwwk",
      "kwwcwwk",
      "kwwwwwk",
      "kwwcwwk",
      ".kkkkk.",
      "..kk...",
      "..k....",
    ]),
    bubbleHeart: make([
      ".kkkkkkk.",
      "kwwwwwwwk",
      "kwccwccwk",
      "kccccccck",
      "kwcccccwk",
      "kwwcccwwk",
      "kwwwcwwwk",
      ".kkkkkkk.",
      "..kk.....",
      "..k......",
    ]),
  };

  sprites.PAL = PAL;
  sprites.make = make;
  return sprites;
})();
