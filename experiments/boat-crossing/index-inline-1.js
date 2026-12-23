const RIVER_W = -0x15e8 + 0x144 + -0x44 * -0x4e,
  START_X = -0x13c5 + -0x20f * -0x4 + -0x33 * -0x3a,
  cv = document["getElementById"]("cv"),
  ctx = cv["getContext"]("2d"),
  wrap = document["getElementById"]("canvasWrap");
let W,
  H,
  topBankH,
  botBankH,
  riverH,
  scale,
  viewOffsetX = -0x1 * 0x10b1 + -0x2524 + -0x35d5 * -0x1;
const MARGIN_L = 0x2603 + -0x10 * -0x24d + -0x11d * 0x43,
  S = {
    waterSpeed: 0x2,
    boatSpeed: 0x3,
    angle: 0x5a,
    bx: START_X,
    by: RIVER_W,
    running: ![],
    paused: ![],
    finished: ![],
    time: 0x0,
    traj: [],
    showVec: !![],
    showTraj: !![],
  };
let particles = [],
  waveOffset = 0x231f + 0x6b1 * -0x5 + 0x8e * -0x3,
  lastTime = -0x16c6 + -0x1ce * 0x8 + -0x1b1 * -0x16;
function resize() {
  ((W = wrap["clientWidth"]),
    (H = wrap["clientHeight"]),
    (cv["width"] = W),
    (cv["height"] = H),
    (topBankH = Math["max"](
      -0x1d70 + 0x248b + -0x6e9,
      H * (0x2c * 0x44 + -0x1 * -0xdab + -0x195b + 0.13),
    )),
    (botBankH = Math["max"](
      0x10de + -0x17e3 + -0x737 * -0x1,
      H * (-0x1ee9 + 0x82f * -0x3 + 0x3776 + 0.13),
    )),
    (riverH = H - topBankH - botBankH),
    (scale = riverH / RIVER_W),
    initParticles());
}
function initParticles() {
  particles = [];
  for (
    let _0x129fc1 = -0x1 * -0x7d2 + 0x6f5 * -0x1 + -0xdd;
    _0x129fc1 < 0xdf9 * 0x1 + -0x24a2 + 0x1721;
    _0x129fc1++
  ) {
    particles["push"]({
      x:
        Math["random"]() * (W + (-0x5b8 + -0x119d + 0x181d)) -
        (0x6cf + 0x137d * -0x1 + 0xd12),
      y: topBankH + Math["random"]() * riverH,
      r:
        0x36b * 0x7 +
        -0x215 * 0x1 +
        -0x1 * 0x15d7 +
        Math["random"]() * (-0x1079 * -0x1 + 0x1ecd + 0x2c * -0x113),
      a:
        0x454 * -0x5 +
        -0x1401 +
        0x1 * 0x29a5 +
        0.15 +
        Math["random"]() * (-0x580 + -0x1 * -0xfb6 + -0x2 * 0x51b + 0.25),
      sp:
        0x1a05 +
        -0x4cf * 0x5 +
        -0x1fa +
        0.7 +
        Math["random"]() * (0xda3 + 0x1 * -0x6fb + 0x11c * -0x6 + 0.6),
    });
  }
}
function w2sx(_0x47ef8c) {
  return MARGIN_L + _0x47ef8c * scale - viewOffsetX;
}
function w2sy(_0x5e5508) {
  return topBankH + (_0x5e5508 / RIVER_W) * riverH;
}
function getTimeScale() {
  return parseFloat(document["getElementById"]("selSpeed")["value"]);
}
function drawArrow(
  _0x2a2c64,
  _0x1f2e84,
  _0x56da6a,
  _0x17e287,
  _0x22f049,
  _0x242ed6,
) {
  const _0x346587 = _0x56da6a - _0x2a2c64,
    _0x4dd6c4 = _0x17e287 - _0x1f2e84,
    _0x237adf = Math["sqrt"](_0x346587 * _0x346587 + _0x4dd6c4 * _0x4dd6c4);
  if (_0x237adf < -0x5cf + -0x136d * 0x2 + 0x2cab) return;
  const _0x46f4b8 = Math["atan2"](_0x4dd6c4, _0x346587),
    _0x11b4d3 = Math["min"](
      -0x1 * 0x6eb + -0x24 * 0xe7 + -0x1 * -0x2773,
      _0x237adf * (-0x7b * 0x19 + 0x1b22 + 0x7 * -0x229 + 0.35),
    );
  (ctx["beginPath"](),
    ctx["moveTo"](_0x2a2c64, _0x1f2e84),
    ctx["lineTo"](_0x56da6a, _0x17e287),
    (ctx["strokeStyle"] = _0x22f049),
    (ctx["lineWidth"] =
      _0x242ed6 || 0x5 * 0x3f3 + -0x95 * -0x43 + -0x3abc + 0.5),
    (ctx["lineCap"] = "round"),
    ctx["stroke"](),
    ctx["beginPath"](),
    ctx["moveTo"](_0x56da6a, _0x17e287),
    ctx["lineTo"](
      _0x56da6a -
        _0x11b4d3 *
          Math["cos"](
            _0x46f4b8 - (0x1 * -0x1791 + -0x81b * 0x2 + -0x257 * -0x11 + 0.4),
          ),
      _0x17e287 -
        _0x11b4d3 *
          Math["sin"](_0x46f4b8 - (0x1298 + 0x2 * 0x837 + -0x2 * 0x1183 + 0.4)),
    ),
    ctx["lineTo"](
      _0x56da6a -
        _0x11b4d3 * (0x2539 + 0x80d + -0x2d46 + 0.4) * Math["cos"](_0x46f4b8),
      _0x17e287 -
        _0x11b4d3 *
          (-0xd7 * 0x3 + 0x10 * 0x4c + -0x23b + 0.4) *
          Math["sin"](_0x46f4b8),
    ),
    ctx["lineTo"](
      _0x56da6a -
        _0x11b4d3 * Math["cos"](_0x46f4b8 + (-0x2ef + -0x1f8d + 0x227c + 0.4)),
      _0x17e287 -
        _0x11b4d3 *
          Math["sin"](_0x46f4b8 + (-0xcc8 + 0x8c1 + -0x407 * -0x1 + 0.4)),
    ),
    ctx["closePath"](),
    (ctx["fillStyle"] = _0x22f049),
    ctx["fill"]());
}
function drawBoat(_0x52246d, _0x4558bc, _0x14cbf4) {
  (ctx["save"](),
    ctx["translate"](_0x52246d, _0x4558bc),
    ctx["rotate"](
      (-_0x14cbf4 * Math["PI"]) / (-0x1f63 + 0x1f7b * -0x1 + 0x1 * 0x3f92),
    ));
  const _0x13077b = Math["max"](
      0x979 + 0xc5 * -0x2e + -0x8a7 * -0x3,
      scale * (0x11e7 + -0x1321 + -0x3 * -0x69 + 0.5),
    ),
    _0x2ce35c = _0x13077b * (-0xd * 0x2e3 + 0x45b + -0x84b * -0x4 + 0.38);
  (ctx["beginPath"](),
    ctx["moveTo"](_0x13077b, 0x2181 + -0x65c + -0x1 * 0x1b25),
    ctx["bezierCurveTo"](
      _0x13077b * (-0x3 * -0xb91 + 0x10f2 + -0x33a5 + 0.6),
      -_0x2ce35c * (-0x509 + -0x1 * -0x1b16 + -0x160c + 0.10000000000000009),
      -_0x13077b * (0x1edc + -0x1718 + -0x7c4 + 0.3),
      -_0x2ce35c,
      -_0x13077b * (-0x1 * 0x3e1 + -0x2 * -0x5 + 0x3d7 * 0x1 + 0.7),
      -_0x2ce35c * (0x1b86 * 0x1 + 0xd0e * 0x1 + -0x2894 + 0.9),
    ),
    ctx["lineTo"](
      -_0x13077b * (-0xfc6 + -0x1048 + -0x200e * -0x1 + 0.85),
      -_0x2ce35c * (0x5df + -0x11 * 0x24b + 0x211c + 0.4),
    ),
    ctx["lineTo"](
      -_0x13077b * (0xf * -0x1ba + -0x2b * -0xa + 0x1838 * 0x1 + 0.85),
      _0x2ce35c * (-0xc7c + 0x1ec * -0xc + 0x2bc * 0xd + 0.4),
    ),
    ctx["lineTo"](
      -_0x13077b * (-0x2103 + 0xd0a + 0x13f9 + 0.7),
      _0x2ce35c * (-0x6bf + 0x18af + -0x11f0 + 0.9),
    ),
    ctx["bezierCurveTo"](
      -_0x13077b * (0x4 * 0x5bb + 0x412 + -0x1afe * 0x1 + 0.3),
      _0x2ce35c,
      _0x13077b * (0x57 + 0x5f3 * -0x2 + 0x10d * 0xb + 0.6),
      _0x2ce35c * (-0x1 * 0x1ece + -0x7 * -0x3b7 + 0x4ce + 0.10000000000000009),
      _0x13077b,
      0x1eaf + -0x11 * 0x1fc + -0x1 * -0x30d,
    ),
    ctx["closePath"](),
    (ctx["fillStyle"] = "#5D4037"),
    ctx["fill"](),
    (ctx["strokeStyle"] = "#3E2723"),
    (ctx["lineWidth"] = -0x2 * -0x1079 + -0x26d2 + 0x5e1 + 0.5),
    ctx["stroke"](),
    ctx["beginPath"](),
    ctx["moveTo"](
      -_0x13077b * (0x2ef * 0x8 + -0x1c58 + 0x4e0 + 0.4),
      0x1d35 + 0x4e * -0x1b + -0x14fb,
    ),
    ctx["lineTo"](
      _0x13077b * (0x300 + 0xc61 * 0x1 + -0xf61 + 0.6),
      0x39e * -0x2 + -0xc38 * 0x2 + -0x4 * -0x7eb,
    ),
    (ctx["strokeStyle"] = "#FFCA28"),
    (ctx["lineWidth"] = 0x1263 + -0x1 * 0xe2d + -0x434),
    (ctx["lineCap"] = "round"),
    ctx["stroke"](),
    ctx["restore"]());
}
function drawBanks() {
  const _0x2b0517 = ctx["createLinearGradient"](
    0x12 * 0x112 + 0x7a2 * 0x4 + 0x18e6 * -0x2,
    0x1acc + -0x1 * 0x1d36 + 0x26a,
    0x581 + 0x2b * -0xa0 + -0x155f * -0x1,
    topBankH,
  );
  (_0x2b0517["addColorStop"](0xd04 + 0x244d * -0x1 + 0x1 * 0x1749, "#388E3C"),
    _0x2b0517["addColorStop"](
      0x51c * -0x5 + 0x1d * -0x25 + -0x14b * -0x17 + 0.5,
      "#4CAF50",
    ),
    _0x2b0517["addColorStop"](-0xd35 + -0x257 * 0x2 + 0x11e4, "#66BB6A"),
    (ctx["fillStyle"] = _0x2b0517),
    ctx["fillRect"](
      -0x2b * 0x1 + 0x25f4 + 0x25c9 * -0x1,
      -0x2609 + 0x5bf * -0x1 + 0x2bc8,
      W,
      topBankH,
    ),
    (ctx["fillStyle"] = "#A1887F"),
    ctx["fillRect"](
      -0x215b + -0x125 + 0xc * 0x2e0,
      topBankH - (0x94f * 0x3 + -0x569 * 0x2 + -0x1117),
      W,
      0x1 * -0x2605 + 0x11 * -0x6d + -0x131 * -0x26,
    ));
  const _0x4dbe9b = ctx["createLinearGradient"](
    -0x16d9 + 0x1999 * -0x1 + 0x3072 * 0x1,
    H - botBankH,
    0xb0d + -0x13a * 0xd + 0x4e5,
    H,
  );
  (_0x4dbe9b["addColorStop"](-0x1 * -0x17e5 + -0x25a2 + 0xdbd, "#66BB6A"),
    _0x4dbe9b["addColorStop"](
      -0x6 * -0xdd + 0x4 * -0x470 + 0xc92 + 0.5,
      "#4CAF50",
    ),
    _0x4dbe9b["addColorStop"](-0x3 * 0xc31 + 0x2306 + -0xc7 * -0x2, "#388E3C"),
    (ctx["fillStyle"] = _0x4dbe9b),
    ctx["fillRect"](-0x2f * 0x7f + -0xbbd + 0x230e, H - botBankH, W, botBankH),
    (ctx["fillStyle"] = "#A1887F"),
    ctx["fillRect"](
      -0x61a * 0x6 + -0xa93 * -0x1 + 0x2b * 0x9b,
      H - botBankH,
      W,
      -0x13 * 0x84 + -0x2603 + 0x2fd3,
    ),
    ctx["save"]());
  const _0x51b6a9 = -0x2 * 0x1334 + 0x3 * 0xaa1 + -0x739 * -0x1,
    _0x318171 =
      Math["floor"](viewOffsetX / _0x51b6a9) - (-0x4fd + -0x6 * 0xec + 0xa86),
    _0x57573a =
      Math["ceil"]((viewOffsetX + W) / _0x51b6a9) +
      (-0x143b * 0x1 + -0x260d * 0x1 + -0x3a49 * -0x1);
  for (let _0x367666 = _0x318171; _0x367666 <= _0x57573a; _0x367666++) {
    const _0x291b51 = _0x367666 * _0x51b6a9,
      _0x27a547 = _0x291b51 - viewOffsetX;
    ((ctx["fillStyle"] = "#2E7D32"),
      ctx["beginPath"](),
      ctx["arc"](
        _0x27a547,
        topBankH * (0x33d * -0x7 + 0x17a6 * -0x1 + 0x2e51 + 0.4),
        -0x1 * -0x48c + 0xcc * 0x15 + -0x1536,
        0x1a96 * 0x1 + 0x4fa + -0x1f90,
        Math["PI"] * (-0x19d9 * 0x1 + 0x1 * 0x1bf7 + -0x21c),
      ),
      ctx["fill"](),
      (ctx["fillStyle"] = "#1B5E20"),
      ctx["beginPath"](),
      ctx["arc"](
        _0x27a547 - (0x3 * 0x541 + 0x25c3 + -0x52 * 0xa7),
        topBankH * (0xf29 + -0x10e2 + -0x1 * -0x1b9 + 0.4) +
          (-0x11a6 + 0x119 * 0x8 + -0x8e4 * -0x1),
        0xe1 + -0x427 * -0x7 + -0x1de6,
        -0x2398 + 0x1f3a + -0x45e * -0x1,
        Math["PI"] * (-0x227e + -0x1 * -0xdc7 + 0x14b9 * 0x1),
      ),
      ctx["fill"](),
      (ctx["fillStyle"] = "#4CAF50"),
      ctx["beginPath"](),
      ctx["arc"](
        _0x27a547 + (0x1bbe + -0x2f * -0x14 + -0x1f60),
        topBankH * (-0x169f + 0x1 * -0xf4f + -0x3cb * -0xa + 0.4) +
          (0x1 * 0x220d + -0x54e + -0x1 * 0x1cbb),
        -0x177d + -0xd3 * -0x21 + 0xa * -0x5e,
        0x10b1 * -0x2 + 0x1e02 + 0x360,
        Math["PI"] * (0x8 * -0x192 + -0x3c1 * -0x3 + 0x5 * 0x43),
      ),
      ctx["fill"]());
    const _0x204ec1 = _0x27a547 + (-0x500 + 0x178 * -0xe + 0x19cc);
    ((ctx["fillStyle"] = "#33691E"),
      ctx["beginPath"](),
      ctx["arc"](
        _0x204ec1,
        H - botBankH * (-0x1573 + -0xe44 + 0x23b7 + 0.4),
        -0x1f0b + 0x6 * -0x452 + 0x390b,
        -0x12b + 0x137e * 0x2 + -0x7 * 0x567,
        Math["PI"] * (-0x1789 + 0xb2f + 0x71 * 0x1c),
      ),
      ctx["fill"](),
      (ctx["fillStyle"] = "#1B5E20"),
      ctx["beginPath"](),
      ctx["arc"](
        _0x204ec1 + (-0x17c0 + 0x569 * 0x1 + 0x1263),
        H -
          botBankH * (-0xb01 * -0x1 + -0x957 * 0x1 + -0x1aa + 0.4) -
          (-0x3d8 + 0x31 * -0x7d + 0x1bcd),
        0x21e + 0x4 * 0x99 + -0x474,
        -0x2606 + 0x3a * 0xa0 + 0x1c6,
        Math["PI"] * (0xbc7 + 0x649 * -0x3 + 0x716),
      ),
      ctx["fill"]());
  }
  (ctx["restore"](),
    (ctx["font"] = "bold\x2014px\x20sans-serif"),
    (ctx["textAlign"] = "center"),
    (ctx["shadowColor"] = "rgba(0,0,0,0.5)"),
    (ctx["shadowBlur"] = 0x156f + 0x216a + 0x3 * -0x1247),
    (ctx["fillStyle"] = "#fff"),
    ctx["fillText"](
      "对\x20岸（目的地）",
      W / (0x322 + 0x30 * -0x38 + 0x760),
      topBankH / (-0x11 * 0x21e + -0x523 * -0x2 + -0x59 * -0x4a) +
        (-0xc16 * -0x2 + -0x2448 + 0xf * 0xcf),
    ),
    ctx["fillText"](
      "出\x20发\x20岸",
      W / (-0x266 + 0xdbc * -0x2 + -0x1de * -0x10),
      H -
        botBankH / (-0x7ab + -0x992 + -0x5 * -0x373) +
        (0x253c * -0x1 + 0x220b + 0x1 * 0x336),
    ),
    (ctx["shadowBlur"] = 0xceb + -0xba9 + -0x142));
}
function drawRiver(_0x433f49) {
  const _0x7853a9 = ctx["createLinearGradient"](
    -0xb7c + -0xa49 + -0x1 * -0x15c5,
    topBankH,
    -0x1 * -0x5ea + -0x1 * 0x10d2 + -0x4 * -0x2ba,
    H - botBankH,
  );
  (_0x7853a9["addColorStop"](0x1 * 0x6f4 + -0x261f + 0x1f2b, "#1E88E5"),
    _0x7853a9["addColorStop"](
      0x12a4 * -0x1 + 0x1 * 0x22b9 + -0x1015 + 0.3,
      "#2196F3",
    ),
    _0x7853a9["addColorStop"](
      0x1d * 0x12d + 0x5f4 + -0x1 * 0x280d + 0.7,
      "#2196F3",
    ),
    _0x7853a9["addColorStop"](0xad3 + -0x1dc5 * 0x1 + -0x21b * -0x9, "#1976D2"),
    (ctx["fillStyle"] = _0x7853a9),
    ctx["fillRect"](-0x4b7 + -0x6c1 + 0x2 * 0x5bc, topBankH, W, riverH));
  const _0x2d8229 =
    S["waterSpeed"] * scale * (0x6b9 + 0x301 * -0xb + 0x463 * 0x6 + 0.15);
  waveOffset += _0x2d8229 * _0x433f49 * getTimeScale();
  if (waveOffset > -0x18d + 0x1e93 + -0x1cca)
    waveOffset -= -0x2 * 0xc3b + -0x1ff7 + -0x3 * -0x12e3;
  (ctx["save"](),
    (ctx["globalAlpha"] = 0x4b7 * -0x4 + -0x53e + -0xa * -0x269 + 0.12));
  for (
    let _0x1c10e8 = -0x110 * 0x22 + 0xd * -0x1ca + 0x2 * 0x1db1;
    _0x1c10e8 < 0x1 * 0x1ca5 + 0x1 * 0xef9 + 0x2 * -0x15ca;
    _0x1c10e8++
  ) {
    const _0xf69237 =
      topBankH +
      (riverH * (_0x1c10e8 + (0x26c8 + -0x13b0 + -0x1318 + 0.5))) /
        (-0x68d + 0x16c8 + 0x5 * -0x33d);
    ctx["beginPath"]();
    for (
      let _0xd6d586 = -(-0x1 * 0x291 + -0x2612 + 0x28df);
      _0xd6d586 < W + (0x1 * 0xa58 + -0x148d + 0xa71);
      _0xd6d586 += -0x28e * 0x2 + -0x1eff + -0x5 * -0x739
    ) {
      const _0x5128e8 =
        Math["sin"](
          (_0xd6d586 + waveOffset + _0x1c10e8 * (0x1735 + 0x1a14 + -0x3121)) *
            (-0xafa + 0x17e * 0xe + -0x9ea + 0.06),
        ) *
        (-0x1953 + -0x23fa + 0x3d50);
      if (_0xd6d586 === -(-0xda5 + 0x10c6 + -0x27 * 0x13))
        ctx["moveTo"](_0xd6d586, _0xf69237 + _0x5128e8);
      else ctx["lineTo"](_0xd6d586, _0xf69237 + _0x5128e8);
    }
    ((ctx["strokeStyle"] = "#fff"),
      (ctx["lineWidth"] = 0x584 * -0x5 + 0x1 * 0x139f + 0x1 * 0x7f6),
      ctx["stroke"]());
  }
  (ctx["restore"](),
    particles["forEach"]((_0x290ebf) => {
      _0x290ebf["x"] +=
        _0x2d8229 *
        _0x290ebf["sp"] *
        _0x433f49 *
        getTimeScale() *
        (-0x5 * -0x239 + -0x1 * 0x239f + -0x4d * -0x52);
      if (_0x290ebf["x"] > W + (0x12b1 + -0x626 * 0x1 + -0xc59))
        _0x290ebf["x"] = -(0x187f + 0xce9 + -0x2536);
      (ctx["beginPath"](),
        ctx["arc"](
          _0x290ebf["x"],
          _0x290ebf["y"],
          _0x290ebf["r"],
          -0x290 * -0xc + -0x1a * -0x11b + 0xbe6 * -0x5,
          Math["PI"] * (-0x7 * 0x392 + 0x14ab + 0x455 * 0x1),
        ),
        (ctx["fillStyle"] = "rgba(255,255,255," + _0x290ebf["a"] + ")"),
        ctx["fill"]());
    }));
}
function drawTraj() {
  if (
    !S["showTraj"] ||
    S["traj"]["length"] < 0x366 * -0xa + 0x230d + -0x10f * 0x1
  )
    return;
  (ctx["beginPath"](),
    S["traj"]["forEach"]((_0x5255a4, _0x56bcf0) => {
      const _0x2c69d6 = w2sx(_0x5255a4["x"]),
        _0x5c4038 = w2sy(_0x5255a4["y"]);
      if (_0x56bcf0 === -0x1be6 * 0x1 + 0x18f2 + 0x4 * 0xbd)
        ctx["moveTo"](_0x2c69d6, _0x5c4038);
      else ctx["lineTo"](_0x2c69d6, _0x5c4038);
    }),
    (ctx["strokeStyle"] = "#FF9800"),
    (ctx["lineWidth"] = 0x1556 * -0x1 + -0x4 * -0x1f + 0x14dc + 0.5),
    ctx["setLineDash"]([
      -0xa2 + 0x3a2 * 0x7 + -0x18c6,
      -0x1799 * 0x1 + -0xb0a + -0x3 * -0xb8d,
    ]),
    ctx["stroke"](),
    ctx["setLineDash"]([]));
}
function drawVectors(_0x462ad0, _0x5265dd) {
  if (!S["showVec"]) return;
  const _0x5c3b95 = scale * (0x1 * -0x80b + 0x28d * 0x3 + 0x33 * 0x2),
    _0x14ed28 = S["waterSpeed"] * _0x5c3b95,
    _0x10852b = 0x6bd + 0x547 + -0xc04,
    _0x46d74c = (S["angle"] * Math["PI"]) / (-0xa51 + 0x9 * -0x43 + 0xd60),
    _0x89b361 = S["boatSpeed"] * Math["cos"](_0x46d74c) * _0x5c3b95,
    _0x34f82b = -S["boatSpeed"] * Math["sin"](_0x46d74c) * _0x5c3b95,
    _0x5d1382 = _0x14ed28 + _0x89b361,
    _0x5bf555 = _0x10852b + _0x34f82b;
  (drawArrow(
    _0x462ad0,
    _0x5265dd,
    _0x462ad0 + _0x14ed28,
    _0x5265dd,
    "#FFEB3B",
    -0x6d * 0x9 + 0x86b + -0x493 * 0x1,
  ),
    drawArrow(
      _0x462ad0,
      _0x5265dd,
      _0x462ad0 + _0x89b361,
      _0x5265dd + _0x34f82b,
      "#F44336",
      -0x24dd * 0x1 + -0x2 * 0x885 + 0x35ea,
    ),
    drawArrow(
      _0x462ad0,
      _0x5265dd,
      _0x462ad0 + _0x5d1382,
      _0x5265dd + _0x5bf555,
      "#4CAF50",
      0x102 + -0x71f + 0x620 + 0.5,
    ),
    (ctx["font"] = "bold\x2016px\x20Arial,\x20sans-serif"),
    (ctx["textAlign"] = "center"),
    (ctx["textBaseline"] = "middle"));
  const _0x52a78c = (_0x66659c, _0xce4d78, _0x3db866, _0x266086) => {
    ((ctx["strokeStyle"] = "rgba(0,0,0,0.7)"),
      (ctx["lineWidth"] = 0x2189 + -0x11 + -0x3 * 0xb27),
      ctx["strokeText"](_0x66659c, _0xce4d78, _0x3db866),
      (ctx["fillStyle"] = _0x266086),
      ctx["fillText"](_0x66659c, _0xce4d78, _0x3db866));
  };
  if (_0x14ed28 > -0x1a * 0xbe + 0x59f * 0x3 + 0x13a * 0x2)
    _0x52a78c(
      "v水",
      _0x462ad0 + _0x14ed28 + (-0x6e * -0x4c + 0x14 * -0x3d + 0x4b * -0x5f),
      _0x5265dd,
      "#FFEB3B",
    );
  if (
    Math["hypot"](_0x89b361, _0x34f82b) >
    -0x67 * -0x25 + -0x6 * -0x2ef + -0x2078
  ) {
    const _0xcc2fa0 = Math["atan2"](_0x34f82b, _0x89b361);
    _0x52a78c(
      "v船",
      _0x462ad0 +
        _0x89b361 +
        (-0x23 * -0x1c + -0x125b + 0x65 * 0x25) * Math["cos"](_0xcc2fa0),
      _0x5265dd +
        _0x34f82b +
        (-0x99a + -0x1 * -0xb75 + -0x1 * 0x1c9) * Math["sin"](_0xcc2fa0),
      "#F44336",
    );
  }
  if (Math["hypot"](_0x5d1382, _0x5bf555) > -0x1077 + -0xf7f * 0x1 + 0x1ffb) {
    const _0x305654 = Math["atan2"](_0x5bf555, _0x5d1382);
    _0x52a78c(
      "v合",
      _0x462ad0 +
        _0x5d1382 +
        (-0x1 * -0x171 + -0x7c2 * 0x4 + 0x1da9) * Math["cos"](_0x305654),
      _0x5265dd +
        _0x5bf555 +
        (0x53 * 0x71 + -0x114b + -0x1346) * Math["sin"](_0x305654),
      "#4CAF50",
    );
  }
}
function drawStartMarker() {
  const _0x4b8cdc = w2sx(START_X),
    _0xf238ed = w2sy(RIVER_W);
  (ctx["beginPath"](),
    ctx["arc"](
      _0x4b8cdc,
      _0xf238ed,
      0x471 + -0x3 * 0xcab + -0x2 * -0x10cc,
      0xca2 + 0x2 * -0xfb3 + 0x4 * 0x4b1,
      Math["PI"] * (0x13df + -0x679 * -0x2 + -0x20cf),
    ),
    (ctx["fillStyle"] = "rgba(255,152,0,0.4)"),
    ctx["fill"](),
    ctx["beginPath"](),
    ctx["arc"](
      _0x4b8cdc,
      _0xf238ed,
      -0x2005 + 0x1306 + 0x1 * 0xd03,
      0x25b * -0xc + 0x1 * -0x8b9 + -0x24fd * -0x1,
      Math["PI"] * (0xa9b + -0x1 * 0xbf6 + 0x15d),
    ),
    (ctx["fillStyle"] = "#FF9800"),
    ctx["fill"]());
}
function updateDataPanel() {
  const _0x4a6693 = S["bx"] - START_X,
    _0x2cd3ec = RIVER_W - S["by"],
    _0x5f0e8b = Math["sqrt"](_0x4a6693 * _0x4a6693 + _0x2cd3ec * _0x2cd3ec);
  document["getElementById"]("dataPanel")["innerHTML"] =
    "\x0a\x20\x20\x20\x20\x20\x20\x20\x20<div\x20class=\x22flex\x20justify-between\x20py-1.5\x20border-b\x20border-gray-300\x22><span\x20class=\x22text-gray-800\x20font-bold\x20text-base\x22>经过时间</span><span\x20class=\x22font-black\x20text-lg\x20text-gray-900\x22>" +
    S["time"]["toFixed"](-0x17f6 + -0xdeb * 0x1 + -0x3 * -0xca1) +
    "\x20s</span></div>\x0a\x20\x20\x20\x20\x20\x20\x20\x20<div\x20class=\x22flex\x20justify-between\x20py-1.5\x20border-b\x20border-gray-300\x22><span\x20class=\x22text-gray-800\x20font-bold\x20text-base\x22>沿岸位移</span><span\x20class=\x22font-black\x20text-lg\x20text-gray-900\x22>" +
    _0x4a6693["toFixed"](-0x1bc9 * 0x1 + 0x1c0 * -0xf + 0x360b) +
    "\x20m</span></div>\x0a\x20\x20\x20\x20\x20\x20\x20\x20<div\x20class=\x22flex\x20justify-between\x20py-1.5\x20border-b\x20border-gray-300\x22><span\x20class=\x22text-gray-800\x20font-bold\x20text-base\x22>垂直位移</span><span\x20class=\x22font-black\x20text-lg\x20text-gray-900\x22>" +
    _0x2cd3ec["toFixed"](-0x208c + 0x1159 + 0xf35) +
    "\x20m</span></div>\x0a\x20\x20\x20\x20\x20\x20\x20\x20<div\x20class=\x22flex\x20justify-between\x20py-1.5\x22><span\x20class=\x22text-gray-800\x20font-bold\x20text-base\x22>总位移</span><span\x20class=\x22font-black\x20text-lg\x20text-orange-600\x22>" +
    _0x5f0e8b["toFixed"](-0x2b * -0xaf + -0x217b + -0x106 * -0x4) +
    "\x20m</span></div>\x0a\x20\x20\x20\x20";
}
function update(_0x2b82ca) {
  if (!S["running"] || S["finished"]) return;
  const _0x1b3f4a = getTimeScale(),
    _0x51aa03 = (S["angle"] * Math["PI"]) / (0x1ed9 + 0x11a + -0x1f3f * 0x1),
    _0x3b5719 = S["waterSpeed"] + S["boatSpeed"] * Math["cos"](_0x51aa03),
    _0x153f22 = S["boatSpeed"] * Math["sin"](_0x51aa03);
  ((S["bx"] += _0x3b5719 * _0x2b82ca * _0x1b3f4a),
    (S["by"] -= _0x153f22 * _0x2b82ca * _0x1b3f4a),
    (S["time"] += _0x2b82ca * _0x1b3f4a));
  ((S["time"] > 0x6 * 0x281 + 0x2189 + -0x308f + 0.05 &&
    S["traj"]["length"] === 0x1f39 * -0x1 + 0x3df * -0x3 + 0x2 * 0x156b) ||
    (S["traj"]["length"] > 0xc6b + -0xf * 0xf3 + 0x1d2 &&
      Math["hypot"](
        S["bx"] -
          S["traj"][S["traj"]["length"] - (0x247 * 0x9 + 0xd * 0xf5 + -0x20ef)][
            "x"
          ],
        S["by"] -
          S["traj"][
            S["traj"]["length"] - (-0x33 * 0x26 + -0x1 * -0x1ae6 + 0x671 * -0x3)
          ]["y"],
      ) >
        -0x3 * -0x511 + 0xa59 * 0x3 + -0x2e3e + 0.15)) &&
    S["traj"]["push"]({ x: S["bx"], y: S["by"] });
  if (S["by"] <= 0x98e + 0x5 * 0x479 + -0x1feb) {
    if (_0x153f22 > -0x1861 * -0x1 + -0x2660 + 0xdff) {
      const _0x59459a = -S["by"] / _0x153f22;
      ((S["time"] -= _0x59459a), (S["bx"] -= _0x3b5719 * _0x59459a));
    }
    ((S["by"] = -0x1e81 + 0x407 * -0x7 + 0x3ab2),
      (S["finished"] = !![]),
      (S["running"] = ![]),
      showResult(!![]));
  }
  (S["bx"] > 0x56f * 0x6 + 0x1497 + 0x155 * -0x25 ||
    S["bx"] < -(-0x1 * 0x1165 + -0x545 + 0xb87 * 0x2) ||
    S["time"] > 0x1eac + -0x1a4f + 0x2f * -0xb) &&
    ((S["finished"] = !![]), (S["running"] = ![]), showResult(![]));
}
function showResult(_0x1e8a1d) {
  const _0x237145 = S["bx"] - START_X,
    _0x51d1b0 = Math["sqrt"](_0x237145 * _0x237145 + RIVER_W * RIVER_W),
    _0xdcc0c6 = document["getElementById"]("resultOverlay");
  ((document["getElementById"]("resultIcon")["innerHTML"] = _0x1e8a1d
    ? "🎉"
    : "⚠️"),
    (document["getElementById"]("resultTitle")["textContent"] = _0x1e8a1d
      ? "成功到达对岸！"
      : "渡河失败"),
    (document["getElementById"]("resultBody")["innerHTML"] = _0x1e8a1d
      ? "渡河时间:\x20<span\x20class=\x22text-blue-600\x20font-black\x22>" +
        S["time"]["toFixed"](-0x10ef + -0x1b00 + 0x2bf1) +
        "\x20s</span><br>沿岸漂移:\x20<span\x20class=\x22text-blue-600\x20font-black\x22>" +
        _0x237145["toFixed"](0x1c0d + -0x1 * -0x12cb + 0xda * -0x37) +
        "\x20m</span><br>总位移:\x20<span\x20class=\x22text-orange-600\x20font-black\x22>" +
        _0x51d1b0["toFixed"](0xcf5 + 0x5d * 0x59 + -0x9 * 0x508) +
        "\x20m</span>"
      : "船只漂流过远或超时"),
    _0xdcc0c6["classList"]["remove"]("hidden"),
    (document["getElementById"]("btnStart")["innerHTML"] =
      "<i\x20class=\x22fa-solid\x20fa-play\x20mr-1\x22></i>开始"));
}
function draw(_0x262c1c) {
  const _0x2e6403 = lastTime
    ? Math["min"](
        (_0x262c1c - lastTime) / (0x2456 * -0x1 + 0x33 * -0x47 + 0x7c5 * 0x7),
        -0x5 * -0x26 + 0xe4d + 0xf0b * -0x1 + 0.05,
      )
    : -0x196a + -0xda7 + 0x2711 + 0.016;
  ((lastTime = _0x262c1c), update(_0x2e6403));
  let _0xbfb896 =
    S["bx"] * scale +
    MARGIN_L -
    W * (0x1867 * -0x1 + -0x9 * -0x1f3 + 0x6dc + 0.7);
  if (_0xbfb896 < 0x1703 + 0x18a0 + -0x1 * 0x2fa3)
    _0xbfb896 = -0x1 * -0xcbf + -0x17 * 0x85 + -0xcc;
  ((viewOffsetX +=
    (_0xbfb896 - viewOffsetX) * (0x3 * 0x422 + -0x2185 + 0x151f + 0.1)),
    ctx["clearRect"](
      0x23cb + -0x13db + 0x88 * -0x1e,
      -0x1c65 + -0x7b5 + -0x241a * -0x1,
      W,
      H,
    ),
    drawBanks(),
    drawRiver(_0x2e6403),
    drawStartMarker(),
    drawTraj());
  const _0x29e4a7 = w2sx(S["bx"]),
    _0x5e3860 = w2sy(S["by"]);
  (drawVectors(_0x29e4a7, _0x5e3860),
    drawBoat(_0x29e4a7, _0x5e3860, S["angle"]),
    updateDataPanel(),
    requestAnimationFrame(draw));
}
function toggleRun() {
  if (S["finished"]) {
    resetSim();
    return;
  }
  ((S["running"] = !S["running"]),
    (document["getElementById"]("btnStart")["innerHTML"] = S["running"]
      ? "<i\x20class=\x22fa-solid\x20fa-pause\x20mr-1\x22></i>暂停"
      : "<i\x20class=\x22fa-solid\x20fa-play\x20mr-1\x22></i>开始"));
}
function resetSim() {
  ((S["bx"] = START_X),
    (S["by"] = RIVER_W),
    (S["time"] = -0xa3c + -0x26e1 + 0x311d),
    (S["traj"] = []),
    (S["running"] = ![]),
    (S["finished"] = ![]),
    (viewOffsetX = -0x1f86 + -0x7 * -0xd7 + -0x19a5 * -0x1),
    (document["getElementById"]("btnStart")["innerHTML"] =
      "<i\x20class=\x22fa-solid\x20fa-play\x20mr-1\x22></i>开始"),
    document["getElementById"]("resultOverlay")["classList"]["add"]("hidden"));
}
function applyPreset(_0x5bec41) {
  (resetSim(),
    document["querySelectorAll"](".btn-preset")["forEach"]((_0x222b49) =>
      _0x222b49["classList"]["remove"]("active"),
    ),
    event["target"]["closest"]("button")["classList"]["add"]("active"));
  if (_0x5bec41 === "drift")
    ((S["boatSpeed"] = 0x14db + 0x1 * 0xaa6 + -0x1f81),
      (S["angle"] = 0x3 * -0xb3d + -0x1f8c * 0x1 + 0x419d));
  else {
    if (_0x5bec41 === "minTime") S["angle"] = 0x25dc + 0x1041 + 0x35c3 * -0x1;
    else {
      if (_0x5bec41 === "minDisp") {
        if (S["boatSpeed"] > S["waterSpeed"])
          S["angle"] =
            (Math["acos"](-S["waterSpeed"] / S["boatSpeed"]) *
              (0x1 * -0x207e + -0x1 * 0x28d + 0x23bf * 0x1)) /
            Math["PI"];
        else
          S["boatSpeed"] > 0x1d56 + 0x11a6 + -0x177e * 0x2
            ? (S["angle"] =
                0x3 * 0x5a +
                -0x593 +
                0x539 -
                (Math["acos"](S["boatSpeed"] / S["waterSpeed"]) *
                  (-0x1eb8 * 0x1 + 0x216c + 0x8 * -0x40)) /
                  Math["PI"])
            : (S["angle"] = 0x164b + -0x8 * 0x263 + -0x3 * 0xf3);
      }
    }
  }
  ((document["getElementById"]("slWater")["value"] = S["waterSpeed"]),
    (document["getElementById"]("slBoat")["value"] = S["boatSpeed"]),
    (document["getElementById"]("slAngle")["value"] = S["angle"]),
    updateLabels());
}
function updateLabels() {
  ((document["getElementById"]("lblWater")["textContent"] =
    S["waterSpeed"]["toFixed"](-0xd * 0x251 + 0x432 * -0x8 + 0x3fae) +
    "\x20m/s"),
    (document["getElementById"]("lblBoat")["textContent"] =
      S["boatSpeed"]["toFixed"](-0x12dd + -0x1 * 0x1671 + -0x2d * -0xeb) +
      "\x20m/s"),
    (document["getElementById"]("lblAngle")["textContent"] =
      Math["round"](S["angle"]) + "°"));
}
(document["getElementById"]("slWater")["addEventListener"](
  "input",
  (_0x512cc5) => {
    ((S["waterSpeed"] = parseFloat(_0x512cc5["target"]["value"])),
      updateLabels());
  },
),
  document["getElementById"]("slBoat")["addEventListener"](
    "input",
    (_0x5579a3) => {
      ((S["boatSpeed"] = parseFloat(_0x5579a3["target"]["value"])),
        updateLabels());
    },
  ),
  document["getElementById"]("slAngle")["addEventListener"](
    "input",
    (_0x2dfb30) => {
      ((S["angle"] = parseFloat(_0x2dfb30["target"]["value"])), updateLabels());
    },
  ),
  window["addEventListener"]("resize", resize),
  resize(),
  requestAnimationFrame(draw));
