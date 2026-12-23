let scene,
  camera,
  renderer,
  controls,
  planets = [],
  isPaused = ![],
  speedMultiplier = -0x1b4a + 0x2 * 0x883 + 0xa45;
const solarData = [
  { name: "水星", color: 0xa9a9a9, size: 0.8, distance: 0xc, speed: 4.7 },
  { name: "金星", color: 0xffc649, size: 1.2, distance: 0x12, speed: 3.5 },
  { name: "地球", color: 0x2e86c1, size: 1.3, distance: 0x18, speed: 0x3 },
  { name: "火星", color: 0xc0392b, size: 0x1, distance: 0x1e, speed: 2.4 },
  { name: "木星", color: 0xd4ac0d, size: 3.5, distance: 0x2a, speed: 1.3 },
  {
    name: "土星",
    color: 0xf5cba7,
    size: 0x3,
    distance: 0x36,
    speed: 0.9,
    hasRing: !![],
  },
  { name: "天王星", color: 0x5dade2, size: 0x2, distance: 0x42, speed: 0.6 },
  { name: "海王星", color: 0x2874a6, size: 1.9, distance: 0x4c, speed: 0.5 },
];
function init() {
  const _0x232124 = (function () {
    let _0x3c6eca = !![];
    return function (_0x43ee1e, _0x2cf1f1) {
      const _0x31902c = _0x3c6eca
        ? function () {
            if (_0x2cf1f1) {
              const _0x32b0ce = _0x2cf1f1["apply"](_0x43ee1e, arguments);
              return ((_0x2cf1f1 = null), _0x32b0ce);
            }
          }
        : function () {};
      return ((_0x3c6eca = ![]), _0x31902c);
    };
  })()(
    (scene = new THREE["Scene"]()),
    (camera = new THREE["PerspectiveCamera"](
      0xae * 0x37 + -0xe * 0x2e + -0x22b1,
      window["innerWidth"] / window["innerHeight"],
      -0x265 * -0x2 + 0x3d * 0x31 + -0x1077 + 0.1,
      -0x2178 + 0xaa9 * 0x2 + 0x2ad * 0x6,
    )),
    camera["position"]["set"](
      -(-0x2 * 0x9fa + 0x10ab * -0x1 + 0x24b3),
      0x3 * 0x1a5 + -0x1c * 0xc7 + 0x53 * 0x35,
      0x19ef * 0x1 + 0x28d * -0x1 + 0x4a * -0x4f,
    ),
    camera["lookAt"](
      -0x25b6 + -0x2fd * -0x8 + 0xdce,
      0x10d0 + 0x5e5 * 0x1 + 0x16b5 * -0x1,
      0x1 * 0x134f + -0xb98 + -0x7b7,
    ),
    (renderer = new THREE["WebGLRenderer"]({ antialias: !![] })),
    renderer["setSize"](window["innerWidth"], window["innerHeight"]),
    renderer["setPixelRatio"](window["devicePixelRatio"]),
    document["getElementById"]("canvas-container")["appendChild"](
      renderer["domElement"],
    ),
    (controls = new THREE["OrbitControls"](camera, renderer["domElement"])),
    (controls["enableDamping"] = !![]),
    (controls["dampingFactor"] =
      0x6e4 * -0x3 + 0x21 * -0x3b + -0x1 * -0x1c47 + 0.05),
  );
  const _0x3fbe4c = new THREE["AmbientLight"](
    0x76977a + 0x5f6e3 * 0x1 + -0x3c4e1d,
  );
  scene["add"](_0x3fbe4c);
  const _0x97c5ce = new THREE["PointLight"](
    -0x1bd7d3a + 0x10c8d76 + 0x1b0efc3 * 0x1,
    0x121f + -0x2 * -0xed1 + 0x10 * -0x2fc + 0.5,
    0x35f * 0x2 + 0x59e * 0x2 + -0x106a,
  );
  (_0x97c5ce["position"]["set"](
    0x124 * 0x4 + -0xe9 * -0x11 + -0x1409,
    0x1215 + 0x1dcf + -0x2fe4,
    0xca * 0xc + 0x749 * -0x3 + 0x15 * 0x97,
  ),
    scene["add"](_0x97c5ce),
    createStars(),
    createSun(),
    createPlanets(),
    initChart(),
    animate());
}
function createStars() {
  const _0x30255a = new THREE["BufferGeometry"](),
    _0x32072b = [];
  for (
    let _0x38dbbb = 0xbbe + 0x971 + -0x152f;
    _0x38dbbb < -0x1b9c * -0x1 + -0x169f + 0x1 * 0xe8b;
    _0x38dbbb++
  ) {
    _0x32072b["push"](
      THREE["MathUtils"]["randFloatSpread"](-0xd6d + -0xe1d * -0x1 + 0x338),
      THREE["MathUtils"]["randFloatSpread"](-0x3 * 0x343 + 0x1 * 0x7cf + 0x5e2),
      THREE["MathUtils"]["randFloatSpread"](
        -0x1 * -0x1ab9 + -0x26 * 0x6a + -0x715 * 0x1,
      ),
    );
  }
  _0x30255a["setAttribute"](
    "position",
    new THREE["Float32BufferAttribute"](
      _0x32072b,
      0x232c + -0x1db9 + -0x4 * 0x15c,
    ),
  );
  const _0x49102d = new THREE["PointsMaterial"]({
      color: 0xffffff,
      size: 0.5,
      transparent: !![],
      opacity: 0.8,
    }),
    _0x27786c = new THREE["Points"](_0x30255a, _0x49102d);
  scene["add"](_0x27786c);
}
function createSun() {
  const _0x1dea4b = new THREE["SphereGeometry"](
      0x3a * 0x9a + 0x2088 + -0x4366,
      -0x1 * -0x1c7 + 0x682 + 0x79 * -0x11,
      0x97f + -0x110a + 0x7cb,
    ),
    _0x417e1b = new THREE["MeshBasicMaterial"]({ color: 0xffd700 }),
    _0x128dcf = new THREE["Mesh"](_0x1dea4b, _0x417e1b),
    _0x47f121 = new THREE["SphereGeometry"](
      -0x1170 + -0x528 + 0x169e + 0.7999999999999998,
      -0x247a + 0xa3 * -0x29 + -0x14e7 * -0x3,
      -0x5 * 0x283 + -0x1d2a + 0x3 * 0xdf3,
    ),
    _0x15c848 = new THREE["MeshBasicMaterial"]({
      color: 0xffaa00,
      transparent: !![],
      opacity: 0.25,
      side: THREE["BackSide"],
    }),
    _0x1da28e = new THREE["Mesh"](_0x47f121, _0x15c848);
  (_0x128dcf["add"](_0x1da28e), scene["add"](_0x128dcf));
}
function createLabel(_0x20875c) {
  const _0x221669 = document["createElement"]("canvas"),
    _0x33ead5 = _0x221669["getContext"]("2d"),
    _0x2b86a6 = -0x10e1 + 0x26c + 0x1 * 0xe9f;
  _0x33ead5["font"] = "bold\x20" + _0x2b86a6 + "px\x20Arial";
  const _0x7698f5 = _0x33ead5["measureText"](_0x20875c),
    _0xdd9268 = _0x7698f5["width"];
  ((_0x221669["width"] = _0xdd9268 + (0x252c + 0xb26 * -0x1 + -0xf6 * 0x1b)),
    (_0x221669["height"] =
      _0x2b86a6 + (0x40 * 0x56 + 0x1 * 0x58f + -0x1b05 * 0x1)),
    (_0x33ead5["font"] = "bold\x20" + _0x2b86a6 + "px\x20Arial"),
    (_0x33ead5["fillStyle"] = "rgba(255,\x20255,\x20255,\x201)"),
    (_0x33ead5["shadowColor"] = "rgba(0,0,0,1)"),
    (_0x33ead5["shadowBlur"] = 0x2f * -0xc5 + -0x40 * 0x1 + 0x246f),
    _0x33ead5["fillText"](
      _0x20875c,
      -0x9e + 0x1d5f + -0x1cb7,
      _0x2b86a6 - (0x1a56 * 0x1 + -0x12c0 + 0x791 * -0x1),
    ));
  const _0x4f718a = new THREE["CanvasTexture"](_0x221669);
  _0x4f718a["minFilter"] = THREE["LinearFilter"];
  const _0xde3efb = new THREE["SpriteMaterial"]({
      map: _0x4f718a,
      transparent: !![],
    }),
    _0xad9603 = new THREE["Sprite"](_0xde3efb);
  return (
    _0xad9603["scale"]["set"](
      _0xdd9268 / (-0x1c7d + -0x1 * -0x1f0f + -0x28a),
      (_0x2b86a6 + (-0x1bf2 + 0x2325 + -0x729)) /
        (-0x1 * -0x2c + -0x17a1 + -0x35b * -0x7),
      0x515 * -0x4 + 0xbbe + 0x897,
    ),
    _0xad9603
  );
}
function createPlanets() {
  solarData["forEach"]((_0x1f5990) => {
    const _0x14f889 = new THREE["RingGeometry"](
        _0x1f5990["distance"] -
          (0xf * 0x1c3 + -0x1 * 0x1025 + -0x1c * 0x5e + 0.15),
        _0x1f5990["distance"] + (-0x1 * -0x4a3 + -0x1f * -0x11 + -0x6b2 + 0.15),
        -0xdd2 + 0xcad + 0x1 * 0x1a5,
      ),
      _0x424949 = new THREE["MeshBasicMaterial"]({
        color: 0x666666,
        side: THREE["DoubleSide"],
        transparent: !![],
        opacity: 0.2,
      }),
      _0x221738 = new THREE["Mesh"](_0x14f889, _0x424949);
    ((_0x221738["rotation"]["x"] =
      Math["PI"] / (-0x8b * 0x12 + -0x2 * -0x1189 + -0x194a)),
      scene["add"](_0x221738));
    const _0x1328fe = new THREE["SphereGeometry"](
        _0x1f5990["size"],
        -0x1119 + 0x4 * 0x209 + 0x4b * 0x1f,
        -0x744 + 0x20 * 0xd0 + -0x129c,
      ),
      _0x18a9d8 = new THREE["MeshLambertMaterial"]({
        color: _0x1f5990["color"],
      }),
      _0x3fc1b1 = new THREE["Mesh"](_0x1328fe, _0x18a9d8),
      _0x35e4ce = createLabel(_0x1f5990["name"]);
    scene["add"](_0x35e4ce);
    if (_0x1f5990["hasRing"]) {
      const _0x36c115 = new THREE["RingGeometry"](
          _0x1f5990["size"] + (-0xf4f * 0x2 + 0x2696 + -0x1 * 0x7f8 + 0.8),
          _0x1f5990["size"] + (-0xa37 * -0x1 + -0x17ba + -0xd85 * -0x1 + 0.5),
          0x1cb * 0xd + -0x9 * 0x9b + -0x119c,
        ),
        _0x25bf09 = new THREE["MeshBasicMaterial"]({
          color: 0xcbaa88,
          side: THREE["DoubleSide"],
          transparent: !![],
          opacity: 0.6,
        }),
        _0x938e5a = new THREE["Mesh"](_0x36c115, _0x25bf09);
      ((_0x938e5a["rotation"]["x"] =
        Math["PI"] / (-0x1 * 0x130a + 0xe7d * -0x1 + -0x2189 * -0x1 + 0.5)),
        _0x3fc1b1["add"](_0x938e5a));
    }
    (scene["add"](_0x3fc1b1),
      planets["push"]({
        mesh: _0x3fc1b1,
        label: _0x35e4ce,
        distance: _0x1f5990["distance"],
        speed: _0x1f5990["speed"],
        size: _0x1f5990["size"],
        angle:
          Math["random"]() *
          Math["PI"] *
          (-0xb9 * -0x22 + 0xbe4 + -0x1 * 0x2474),
      }));
  });
}
function animate() {
  requestAnimationFrame(animate);
  !isPaused &&
    planets["forEach"]((_0x599a98) => {
      _0x599a98["angle"] +=
        _0x599a98["speed"] *
        (0x1e + -0x244b + 0x242d + 0.005) *
        speedMultiplier;
      const _0x9d427 = Math["cos"](_0x599a98["angle"]) * _0x599a98["distance"],
        _0x2ca82b = Math["sin"](_0x599a98["angle"]) * _0x599a98["distance"];
      (_0x599a98["mesh"]["position"]["set"](
        _0x9d427,
        0xa2 * 0x32 + 0x4e4 * -0x1 + -0x1ac * 0x10,
        _0x2ca82b,
      ),
        (_0x599a98["mesh"]["rotation"]["y"] +=
          0x1f78 + 0x169 * -0x4 + -0x19d4 + 0.02),
        _0x599a98["label"]["position"]["set"](
          _0x9d427,
          _0x599a98["size"] + (-0x21b4 + 0x1c34 + 0x11 * 0x53),
          _0x2ca82b,
        ));
    });
  if (controls) controls["update"]();
  renderer["render"](scene, camera);
}
function toggleAnimation() {
  isPaused = !isPaused;
  const _0x21ae35 = document["getElementById"]("btn-pause-start");
  ((_0x21ae35["innerText"] = isPaused ? "继续运行" : "暂停运行"),
    (_0x21ae35["style"]["backgroundColor"] = isPaused ? "#27ae60" : "#4a90e2"));
}
function resetSystem() {
  (camera["position"]["set"](
    -(0x86b + 0x1293 * -0x1 + -0x5 * -0x20c),
    -0x779 + -0x11ab * -0x1 + 0x12 * -0x8c,
    -0x16 * -0x1f + 0xa8 * -0x26 + 0x16d2,
  ),
    camera["lookAt"](
      -0x167 + 0xdc2 + -0xc5b,
      -0x6e5 + 0x29 * -0x32 + -0x5 * -0x2fb,
      0x1e07 + 0x9 * -0x97 + 0x8 * -0x317,
    ),
    controls["reset"]());
}
function updateSpeed(_0x473383) {
  ((speedMultiplier = parseFloat(_0x473383)),
    (document["getElementById"]("speed-val")["innerText"] = _0x473383 + "x"));
}
window["addEventListener"]("resize", () => {
  ((camera["aspect"] = window["innerWidth"] / window["innerHeight"]),
    camera["updateProjectionMatrix"](),
    renderer["setSize"](window["innerWidth"], window["innerHeight"]));
});
function initChart() {
  const _0x5867c8 = document["getElementById"]("myChart")["getContext"]("2d"),
    _0x453122 = solarData["map"]((_0x585806) => _0x585806["name"]),
    _0x27163c = solarData["map"]((_0x207dd4) => _0x207dd4["size"]),
    _0x2a43ab = solarData["map"](
      (_0x16850c) =>
        "#" +
        _0x16850c["color"]
          ["toString"](0x3d1 + 0xf9d + -0x135e)
          ["padStart"](0x19ff + -0x16c7 * 0x1 + -0x332, "0"),
    );
  new Chart(_0x5867c8, {
    type: "bar",
    data: {
      labels: _0x453122,
      datasets: [
        {
          label: "直径",
          data: _0x27163c,
          backgroundColor: _0x2a43ab,
          borderWidth: 0x0,
          borderRadius: 0x4,
        },
      ],
    },
    options: {
      responsive: !![],
      maintainAspectRatio: ![],
      plugins: {
        legend: { display: ![] },
        tooltip: {
          callbacks: {
            label: function (_0xc7564d) {
              return "相对直径:\x20" + _0xc7564d["raw"];
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: !![],
          grid: { color: "#eee" },
          ticks: { font: { size: 0xc } },
        },
        x: { grid: { display: ![] }, ticks: { font: { size: 0xc } } },
      },
    },
  });
}
init();
