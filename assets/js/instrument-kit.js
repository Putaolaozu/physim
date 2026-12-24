(function (_0xfb24d5) {
  "use strict";
  function _0x305528(_0x49be95) {
    const _0x3f35c2 = { THREE: _0x49be95, aniso: 0x8 },
      _0x224044 = new Map(),
      _0x2e3c61 = (_0x5607f9, _0x473356) => {
        if (!_0x224044["has"](_0x5607f9))
          _0x224044["set"](_0x5607f9, _0x473356());
        return _0x224044["get"](_0x5607f9);
      };
    ((_0x3f35c2["rng"] = function (_0x725b63) {
      let _0x4353ce = _0x725b63 >>> (0x2197 + -0xbb7 + -0x15e0);
      return function () {
        _0x4353ce =
          (_0x4353ce + (0x1 * -0xae17f519 + 0xd5665171 + 0x45dd1d9d)) >>>
          (-0x3 * 0x4b9 + 0xdc2 * 0x2 + -0xd59);
        let _0x4f5b6b = _0x4353ce;
        return (
          (_0x4f5b6b = Math["imul"](
            _0x4f5b6b ^ (_0x4f5b6b >>> (0x12ad * 0x1 + 0x8fc + -0x1b9a)),
            _0x4f5b6b | (0x441 * 0x9 + 0x6b4 + -0x4 * 0xb3f),
          )),
          (_0x4f5b6b ^=
            _0x4f5b6b +
            Math["imul"](
              _0x4f5b6b ^ (_0x4f5b6b >>> (0x20ed + 0x21a9 + 0x1 * -0x428f)),
              _0x4f5b6b | (0x181d + 0x1629 + -0x2e09),
            )),
          ((_0x4f5b6b ^
            (_0x4f5b6b >>> (0x22e7 + -0x1d39 * -0x1 + 0x116 * -0x3b))) >>>
            (-0x46 * 0x1 + -0xb * 0xaf + 0x7cb)) /
            (-0x1c20b4ec0 + 0x2e17155c + -0x4 * -0xa4fd0e59)
        );
      };
    }),
      (_0x3f35c2["canvasTex"] = function (
        _0x43cb53,
        _0x49fc12,
        _0x54b731,
        _0x2561f2,
      ) {
        _0x2561f2 = _0x2561f2 || {};
        const _0x41e927 = document["createElement"]("canvas");
        ((_0x41e927["width"] = _0x43cb53),
          (_0x41e927["height"] = _0x49fc12),
          _0x54b731(_0x41e927["getContext"]("2d"), _0x43cb53, _0x49fc12));
        const _0x46dae8 = new _0x49be95["CanvasTexture"](_0x41e927);
        _0x46dae8["anisotropy"] = _0x3f35c2["aniso"];
        if (_0x2561f2["srgb"])
          _0x46dae8["colorSpace"] = _0x49be95["SRGBColorSpace"];
        if (_0x2561f2["wrap"] !== ![])
          _0x46dae8["wrapS"] = _0x46dae8["wrapT"] = _0x49be95["RepeatWrapping"];
        if (_0x2561f2["repeat"])
          _0x46dae8["repeat"]["set"](
            _0x2561f2["repeat"][0x2b * 0xaf + 0x500 * 0x1 + -0x2265],
            _0x2561f2["repeat"][-0x186f + 0x534 * 0x7 + -0x2ff * 0x4],
          );
        return ((_0x46dae8["needsUpdate"] = !![]), _0x46dae8);
      }),
      (_0x3f35c2["withRepeat"] = function (_0x17e4ac, _0xfe9ca, _0x281047) {
        const _0x1d2f65 = _0x17e4ac["clone"]();
        return (
          _0x1d2f65["repeat"]["set"](_0xfe9ca, _0x281047),
          (_0x1d2f65["needsUpdate"] = !![]),
          _0x1d2f65
        );
      }),
      (_0x3f35c2["P"] = function (_0x45e964, _0x401194) {
        return { x: _0x45e964, r: _0x401194 };
      }),
      (_0x3f35c2["revolve"] = function (_0x5f3a19, _0x2b72e3, _0x4aff70) {
        _0x4aff70 = _0x4aff70 || 0x190b + -0x2 * -0x1f5 + 0x1d * -0xf9;
        const _0x4ccfcc = [],
          _0x41b75e = [],
          _0x57abab = [],
          _0x3ef19c = [],
          _0x3eb471 = new _0x49be95["BufferGeometry"]();
        let _0x45dd8d = -0x709 + 0x23ed * 0x1 + -0x1ce4;
        for (
          let _0x3a3df5 = -0x128d + -0xd78 + -0x7 * -0x493;
          _0x3a3df5 < _0x5f3a19["length"] - (-0x116a + -0x97a * 0x2 + 0x245f);
          _0x3a3df5++
        ) {
          const _0x5378f8 = _0x5f3a19[_0x3a3df5],
            _0x40aec6 =
              _0x5f3a19[
                _0x3a3df5 + (-0x6 * 0x5fe + -0x4f * -0x7 + -0x1 * -0x21cc)
              ],
            _0x6c3893 = _0x40aec6["x"] - _0x5378f8["x"],
            _0x3948de = _0x40aec6["r"] - _0x5378f8["r"],
            _0x3e7570 =
              Math["hypot"](_0x6c3893, _0x3948de) ||
              0x2 * 0xcaf + 0x6b8 + -0x2015,
            _0x243c1c = -_0x3948de / _0x3e7570,
            _0x4edd0a = _0x6c3893 / _0x3e7570,
            _0x4e6358 = _0x3ef19c["length"];
          for (
            let _0x28358f = 0x9f1 * 0x1 + -0x11 * -0x3e + -0x3d * 0x3b;
            _0x28358f <= _0x4aff70;
            _0x28358f++
          ) {
            const _0x4d3db1 = _0x28358f / _0x4aff70,
              _0x1ef222 =
                (_0x4d3db1 - (0x1751 * 0x1 + -0x1 * 0x1a4b + 0x2fa + 0.5)) *
                Math["PI"] *
                (0x1628 + -0x11 * -0x11f + -0x2935),
              _0x548374 = Math["sin"](_0x1ef222),
              _0x593909 = Math["cos"](_0x1ef222);
            (_0x4ccfcc["push"](
              _0x5378f8["x"],
              _0x5378f8["r"] * _0x548374,
              _0x5378f8["r"] * _0x593909,
              _0x40aec6["x"],
              _0x40aec6["r"] * _0x548374,
              _0x40aec6["r"] * _0x593909,
            ),
              _0x41b75e["push"](
                _0x243c1c,
                _0x4edd0a * _0x548374,
                _0x4edd0a * _0x593909,
                _0x243c1c,
                _0x4edd0a * _0x548374,
                _0x4edd0a * _0x593909,
              ),
              _0x57abab["push"](
                -0xb50 + 0x7d * 0x32 + -0xd1a,
                _0x4d3db1,
                -0x2 * -0xa4e + -0x8a4 + 0xbf7 * -0x1,
                _0x4d3db1,
              ));
          }
          for (
            let _0x593d2e = 0x115f + 0x26b3 + -0x3812;
            _0x593d2e < _0x4aff70;
            _0x593d2e++
          ) {
            const _0x4d4337 =
              _0x45dd8d + _0x593d2e * (0xb02 + -0x1 * 0x1645 + 0x241 * 0x5);
            _0x3ef19c["push"](
              _0x4d4337,
              _0x4d4337 + (0x1 * -0x1537 + -0x2096 + 0x35ce),
              _0x4d4337 + (-0x1 * 0x10ff + -0x4ff * 0x1 + 0x1600),
              _0x4d4337 + (0x58f * 0x3 + -0x2237 + -0x5d9 * -0x3),
              _0x4d4337 + (-0x727 * -0x1 + -0x3e * 0x8d + 0x1b02),
              _0x4d4337 + (-0x3 * 0x96d + 0x17b3 * 0x1 + -0x1 * -0x496),
            );
          }
          (_0x3eb471["addGroup"](
            _0x4e6358,
            _0x3ef19c["length"] - _0x4e6358,
            _0x2b72e3 && _0x2b72e3[_0x3a3df5] != null
              ? _0x2b72e3[_0x3a3df5]
              : -0xe9b * 0x1 + -0x14 * -0x1c9 + 0x1eb * -0xb,
          ),
            (_0x45dd8d +=
              (_0x4aff70 + (0xd * -0x243 + 0x107 + 0x5ad * 0x5)) *
              (-0xb74 + 0x107c + -0x506)));
        }
        return (
          _0x3eb471["setAttribute"](
            "position",
            new _0x49be95["Float32BufferAttribute"](
              _0x4ccfcc,
              -0x5 * -0x1ac + 0x195 * 0xd + -0x1cea,
            ),
          ),
          _0x3eb471["setAttribute"](
            "normal",
            new _0x49be95["Float32BufferAttribute"](
              _0x41b75e,
              0x1 * 0x207b + 0xc34 + -0x2cac * 0x1,
            ),
          ),
          _0x3eb471["setAttribute"](
            "uv",
            new _0x49be95["Float32BufferAttribute"](
              _0x57abab,
              -0xf * -0x182 + 0x8ff + 0x3 * -0xa89,
            ),
          ),
          _0x3eb471["setIndex"](_0x3ef19c),
          _0x3eb471
        );
      }),
      (_0x3f35c2["creaseNormals"] = function (_0x56ebdc, _0x1e1988) {
        const _0x1ba9c7 = _0x56ebdc["index"]
            ? _0x56ebdc["toNonIndexed"]()
            : _0x56ebdc,
          _0x4b4ca9 = _0x1ba9c7["attributes"]["position"],
          _0x4da6d4 = _0x4b4ca9["count"],
          _0x2bfb6e = new Float32Array(
            _0x4da6d4 * (-0x29 * 0x80 + -0x32 + -0x24d * -0x9),
          ),
          _0x262fef = new _0x49be95["Vector3"](),
          _0x58c644 = new _0x49be95["Vector3"](),
          _0x27564a = new _0x49be95["Vector3"](),
          _0x254abd = new _0x49be95["Vector3"](),
          _0x533982 = new _0x49be95["Vector3"]();
        for (
          let _0xd2b29 = 0x21f8 + 0x1be7 + 0x1 * -0x3ddf;
          _0xd2b29 < _0x4da6d4;
          _0xd2b29 += 0x22b3 + -0x75d + -0x1b53
        ) {
          (_0x262fef["fromBufferAttribute"](_0x4b4ca9, _0xd2b29),
            _0x58c644["fromBufferAttribute"](
              _0x4b4ca9,
              _0xd2b29 + (0xe0d + 0x2107 + -0x2f13),
            ),
            _0x27564a["fromBufferAttribute"](
              _0x4b4ca9,
              _0xd2b29 + (0xebb * 0x2 + 0x1a0d + 0xd * -0x445),
            ),
            _0x254abd["subVectors"](_0x27564a, _0x58c644),
            _0x533982["subVectors"](_0x262fef, _0x58c644),
            _0x254abd["cross"](_0x533982)["normalize"]());
          for (
            let _0xd3f0f7 = 0x97a + -0x1f7 + -0x783;
            _0xd3f0f7 < 0x2403 + 0x13f1 + 0x1 * -0x37f1;
            _0xd3f0f7++
          ) {
            ((_0x2bfb6e[
              (_0xd2b29 + _0xd3f0f7) * (0x2575 + 0x1e56 * 0x1 + -0x2d3 * 0x18)
            ] = _0x254abd["x"]),
              (_0x2bfb6e[
                (_0xd2b29 + _0xd3f0f7) *
                  (-0x1 * 0x2367 + -0x1ce2 + -0x1013 * -0x4) +
                  (-0x12f2 + 0x2060 + -0xd6d)
              ] = _0x254abd["y"]),
              (_0x2bfb6e[
                (_0xd2b29 + _0xd3f0f7) *
                  (0x17 * -0xf7 + -0xb7 * -0x9 + -0x1 * -0xfc5) +
                  (0x155f * -0x1 + -0x8c8 + 0x1e29)
              ] = _0x254abd["z"]));
          }
        }
        const _0x1730e = new Map();
        for (
          let _0x3f3712 = 0x1518 + -0x1454 + -0xc4;
          _0x3f3712 < _0x4da6d4;
          _0x3f3712++
        ) {
          const _0x2b0c20 =
            Math["round"](
              _0x4b4ca9["getX"](_0x3f3712) *
                (0x22 * 0x6 + -0xa42 + -0x3ce * -0x3),
            ) +
            "_" +
            Math["round"](
              _0x4b4ca9["getY"](_0x3f3712) * (-0x2 * 0x8ed + 0x1be5 + -0x817),
            ) +
            "_" +
            Math["round"](
              _0x4b4ca9["getZ"](_0x3f3712) * (-0x227 + -0x7 * 0x4f4 + 0x26c7),
            );
          let _0x52b23d = _0x1730e["get"](_0x2b0c20);
          if (!_0x52b23d) _0x1730e["set"](_0x2b0c20, (_0x52b23d = []));
          _0x52b23d["push"](_0x3f3712);
        }
        const _0x5bd89b = new Float32Array(
            _0x4da6d4 * (-0xa43 + -0x6bf * 0x1 + 0x1105),
          ),
          _0x16505f = Math["cos"](
            ((_0x1e1988 || 0x8 * -0x3be + 0x3b2 * 0x2 + -0x5ad * -0x4) *
              Math["PI"]) /
              (-0x15 * -0x89 + 0x1ca0 * -0x1 + -0x1 * -0x1217),
          );
        for (const _0x1972ae of _0x1730e["values"]()) {
          for (const _0x117b0e of _0x1972ae) {
            const _0x1b42d1 =
                _0x2bfb6e[
                  _0x117b0e * (-0x1 * 0x23ce + 0x1 * 0x2329 + 0xe * 0xc)
                ],
              _0x210207 =
                _0x2bfb6e[
                  _0x117b0e * (0x15b * -0x1c + 0x1e78 + 0x77f) +
                    (-0x1cb3 + -0x47 * 0x59 + 0x3563)
                ],
              _0x1417e3 =
                _0x2bfb6e[
                  _0x117b0e * (0x1e03 + -0x3b4 * -0x5 + 0x5 * -0x9b4) +
                    (-0x37 * 0x53 + 0x2 * -0x1247 + -0xae1 * -0x5)
                ];
            let _0x296e00 = -0x160c + 0x1a02 + 0x6 * -0xa9,
              _0x80f56a = 0x2 * -0x7eb + -0x1 * -0xc81 + 0x355,
              _0x517674 = 0x20df * -0x1 + 0x2252 + -0x173;
            for (const _0x453cce of _0x1972ae) {
              const _0x1d722f =
                  _0x2bfb6e[_0x453cce * (0x84d + -0x1e21 + 0x15d7 * 0x1)],
                _0x127316 =
                  _0x2bfb6e[
                    _0x453cce * (-0x1188 + 0x1e0f + -0xc84) +
                      (-0x220 * -0x11 + -0xb2e + -0x18f1 * 0x1)
                  ],
                _0x20a6b6 =
                  _0x2bfb6e[
                    _0x453cce * (-0x12f2 + -0x42 * -0x3 + 0x122f) +
                      (0x4 * -0x1c8 + 0x7da + -0xb8)
                  ];
              _0x1b42d1 * _0x1d722f +
                _0x210207 * _0x127316 +
                _0x1417e3 * _0x20a6b6 >=
                _0x16505f &&
                ((_0x296e00 += _0x1d722f),
                (_0x80f56a += _0x127316),
                (_0x517674 += _0x20a6b6));
            }
            const _0x5a8826 =
              Math["hypot"](_0x296e00, _0x80f56a, _0x517674) ||
              -0x14 * 0x191 + 0x2613 + 0x35f * -0x2;
            ((_0x5bd89b[_0x117b0e * (-0xaab * -0x1 + -0x239f + 0x391 * 0x7)] =
              _0x296e00 / _0x5a8826),
              (_0x5bd89b[
                _0x117b0e * (0x1b1 + 0x302 + -0x4b0) +
                  (-0x25d1 + 0x973 + 0x1c5f)
              ] = _0x80f56a / _0x5a8826),
              (_0x5bd89b[
                _0x117b0e * (0x23a4 + 0xd97 + -0x3138) +
                  (0xd4a + 0x2107 + -0x2e4f)
              ] = _0x517674 / _0x5a8826));
          }
        }
        return (
          _0x1ba9c7["setAttribute"](
            "normal",
            new _0x49be95["BufferAttribute"](
              _0x5bd89b,
              0x1 * -0x126d + -0xeb7 + -0x45 * -0x7b,
            ),
          ),
          _0x1ba9c7
        );
      }),
      (_0x3f35c2["extrude"] = function (
        _0x208baf,
        _0x4a14e2,
        _0x405677,
        _0x1f87bc,
      ) {
        _0x1f87bc = _0x1f87bc || {};
        const _0x1e19c4 = Math["max"](
          -0x180e + -0x85 + 0x831 * 0x3 + 0.01,
          _0x4a14e2 - (0x1e34 + 0x2 * -0xf9d + 0x108) * _0x405677,
        );
        let _0x5e755b = new _0x49be95["ExtrudeGeometry"](_0x208baf, {
          depth: _0x1e19c4,
          bevelEnabled: _0x405677 > 0x1 * -0x161 + -0x24d5 + -0x92 * -0x43,
          bevelThickness: _0x405677,
          bevelSize:
            _0x1f87bc["bevelSize"] != null ? _0x1f87bc["bevelSize"] : _0x405677,
          bevelSegments:
            _0x1f87bc["segments"] || -0x2b * 0x3d + -0x91f * -0x2 + -0x7fb,
          curveSegments:
            _0x1f87bc["curveSegments"] || 0x1 * 0x4f9 + 0x1417 + -0x18e0,
        });
        return (
          _0x5e755b["translate"](
            -0x49f * 0x1 + 0x304 * 0xb + -0x1c8d,
            -0x242a + -0xe * -0xf9 + -0x4e * -0x4a,
            -_0x1e19c4 / (0x5 * 0x15b + -0x20ff + 0x1a3a),
          ),
          (_0x5e755b = _0x3f35c2["creaseNormals"](
            _0x5e755b,
            _0x1f87bc["crease"] || -0x60d * -0x6 + 0x206 * -0xe + -0x7d0,
          )),
          _0x5e755b
        );
      }),
      (_0x3f35c2["roundRect"] = function (
        _0x2059e7,
        _0x27af89,
        _0xb6e963,
        _0x57d081,
        _0x3d17c8,
      ) {
        const _0x3fa4f7 = new _0x49be95["Shape"]();
        return (
          _0x3fa4f7["moveTo"](_0x2059e7 + _0x3d17c8, _0x27af89),
          _0x3fa4f7["lineTo"](_0xb6e963 - _0x3d17c8, _0x27af89),
          _0x3fa4f7["absarc"](
            _0xb6e963 - _0x3d17c8,
            _0x27af89 + _0x3d17c8,
            _0x3d17c8,
            -Math["PI"] / (0x1da6 + -0x28d * -0x2 + 0x2 * -0x115f),
            -0x15b * 0xd + -0x45b * -0x4 + 0x33,
            ![],
          ),
          _0x3fa4f7["lineTo"](_0xb6e963, _0x57d081 - _0x3d17c8),
          _0x3fa4f7["absarc"](
            _0xb6e963 - _0x3d17c8,
            _0x57d081 - _0x3d17c8,
            _0x3d17c8,
            0xc61 + -0x3b4 + -0x8ad,
            Math["PI"] / (0x194e + -0x1 * 0x1b83 + -0x15 * -0x1b),
            ![],
          ),
          _0x3fa4f7["lineTo"](_0x2059e7 + _0x3d17c8, _0x57d081),
          _0x3fa4f7["absarc"](
            _0x2059e7 + _0x3d17c8,
            _0x57d081 - _0x3d17c8,
            _0x3d17c8,
            Math["PI"] / (0x15 + 0xa8a + -0x8f * 0x13),
            Math["PI"],
            ![],
          ),
          _0x3fa4f7["lineTo"](_0x2059e7, _0x27af89 + _0x3d17c8),
          _0x3fa4f7["absarc"](
            _0x2059e7 + _0x3d17c8,
            _0x27af89 + _0x3d17c8,
            _0x3d17c8,
            Math["PI"],
            Math["PI"] * (0x1 * -0x1b1f + 0x2 * -0x6b0 + 0x2880 + 0.5),
            ![],
          ),
          _0x3fa4f7
        );
      }),
      (_0x3f35c2["roundRectPath"] = function (
        _0x3a03b6,
        _0x650056,
        _0x376eb3,
        _0x101a58,
        _0x5dbc41,
      ) {
        const _0xf035a3 = new _0x49be95["Path"]();
        return (
          _0xf035a3["moveTo"](_0x3a03b6 + _0x5dbc41, _0x650056),
          _0xf035a3["lineTo"](_0x376eb3 - _0x5dbc41, _0x650056),
          _0xf035a3["absarc"](
            _0x376eb3 - _0x5dbc41,
            _0x650056 + _0x5dbc41,
            _0x5dbc41,
            -Math["PI"] / (0x2ef + -0x193b + 0x164e),
            -0xbb8 + -0x1d4 + 0xd8c,
            ![],
          ),
          _0xf035a3["lineTo"](_0x376eb3, _0x101a58 - _0x5dbc41),
          _0xf035a3["absarc"](
            _0x376eb3 - _0x5dbc41,
            _0x101a58 - _0x5dbc41,
            _0x5dbc41,
            0x1226 + 0xcc8 + -0x1eee,
            Math["PI"] / (-0x1b93 + -0x17e9 + 0x337e),
            ![],
          ),
          _0xf035a3["lineTo"](_0x3a03b6 + _0x5dbc41, _0x101a58),
          _0xf035a3["absarc"](
            _0x3a03b6 + _0x5dbc41,
            _0x101a58 - _0x5dbc41,
            _0x5dbc41,
            Math["PI"] / (0x8 * 0x300 + -0x9 * -0x2f0 + -0x326e),
            Math["PI"],
            ![],
          ),
          _0xf035a3["lineTo"](_0x3a03b6, _0x650056 + _0x5dbc41),
          _0xf035a3["absarc"](
            _0x3a03b6 + _0x5dbc41,
            _0x650056 + _0x5dbc41,
            _0x5dbc41,
            Math["PI"],
            Math["PI"] * (-0xe34 + 0x1319 + -0x4e4 + 0.5),
            ![],
          ),
          _0xf035a3
        );
      }),
      (_0x3f35c2["tex"] = {
        turned: () =>
          _0x2e3c61("tex-turned", () =>
            _0x3f35c2["canvasTex"](
              -0x1f * 0xfe + 0x3a9 * -0x7 + 0x29 * 0x179,
              -0x1d58 + 0x1b43 * -0x1 + 0xb5f * 0x5,
              (_0x41b16b, _0x399ed6, _0x356206) => {
                const _0x36cef0 = _0x3f35c2["rng"](
                  0x62f * 0x4 + -0x1f * -0xa1 + 0xb0d * -0x4,
                );
                ((_0x41b16b["fillStyle"] = "rgb(140,140,140)"),
                  _0x41b16b["fillRect"](
                    -0x11 * -0x187 + 0x223 * -0x1 + -0x2 * 0xbea,
                    0x1bc9 + -0x20f * -0x3 + -0x21f6,
                    _0x399ed6,
                    _0x356206,
                  ));
                for (
                  let _0x809822 = -0x1d43 + 0x1e20 + 0x11 * -0xd;
                  _0x809822 < 0x2 * 0xbdd + -0xca9 + -0x599;
                  _0x809822++
                ) {
                  const _0x1a1fa8 =
                    -0x41b +
                    -0x163c +
                    0x1ac0 +
                    _0x36cef0() *
                      (0x14 * -0x2f + -0x15 * 0xf3 + -0x1 * -0x17eb);
                  ((_0x41b16b["fillStyle"] =
                    "rgba(" +
                    _0x1a1fa8 +
                    "," +
                    _0x1a1fa8 +
                    "," +
                    _0x1a1fa8 +
                    "," +
                    (-0x2219 +
                      0x2027 * -0x1 +
                      0x35 * 0x140 +
                      0.25 +
                      _0x36cef0() *
                        (-0xb2 * -0x28 + 0x1 * -0x9c8 + -0x904 * 0x2 + 0.5)) +
                    ")"),
                    _0x41b16b["fillRect"](
                      _0x36cef0() * _0x399ed6,
                      -0xb * -0x2cf + -0x6d1 + 0x2 * -0xc0a,
                      0x251 * -0x1 +
                        -0x655 * 0x1 +
                        0x52 * 0x1b +
                        0.6 +
                        _0x36cef0() *
                          (0x1 * 0x18c7 +
                            0x2373 +
                            -0x3c39 +
                            0.6000000000000001),
                      _0x356206,
                    ));
                }
              },
              {
                repeat: [
                  0x127 * 0x13 + -0x5 * 0x617 + 0x891,
                  0x2 * 0x125e + -0x1d7 + -0x22e4,
                ],
              },
            ),
          ),
        brushed: () =>
          _0x2e3c61("tex-brushed", () =>
            _0x3f35c2["canvasTex"](
              -0xaa0 + 0x3e * 0x72 + -0x1 * 0xcfc,
              -0x1318 + 0x2d * -0xcb + 0x3ac7,
              (_0x52c170, _0x28c041, _0x2447b2) => {
                const _0x5df7f9 = _0x3f35c2["rng"](
                  0x1859 + 0x15e0 + 0xa * -0x49e,
                );
                ((_0x52c170["fillStyle"] = "rgb(150,150,150)"),
                  _0x52c170["fillRect"](
                    -0xc * -0x1bf + 0x1fb8 + -0x2 * 0x1a56,
                    -0x21 * 0x11 + 0x2 * 0xe98 + 0x1aff * -0x1,
                    _0x28c041,
                    _0x2447b2,
                  ));
                for (
                  let _0x2253a5 = 0x1712 + 0x4ab + 0x315 * -0x9;
                  _0x2253a5 < -0x5f6 * -0x1 + -0x1430 + -0x2 * -0xc31;
                  _0x2253a5++
                ) {
                  const _0x51dbe5 =
                    0xb02 +
                    0x14d2 +
                    -0xfb3 * 0x2 +
                    _0x5df7f9() *
                      (-0x2296 * -0x1 + -0x4 * -0x5 + -0x2250 * 0x1);
                  ((_0x52c170["fillStyle"] =
                    "rgba(" +
                    _0x51dbe5 +
                    "," +
                    _0x51dbe5 +
                    "," +
                    _0x51dbe5 +
                    "," +
                    (0x4cf * 0x7 +
                      0xe04 +
                      -0x2fad +
                      0.2 +
                      _0x5df7f9() * (0x10f3 + 0x2052 + -0x3145 + 0.5)) +
                    ")"),
                    _0x52c170["fillRect"](
                      -0xa * 0x389 + -0x204a + 0x9 * 0x784,
                      _0x5df7f9() * _0x2447b2,
                      _0x28c041,
                      0x2 * 0xac1 +
                        -0x4 * 0x394 +
                        -0x732 +
                        0.5 +
                        _0x5df7f9() *
                          (-0x458 * 0x1 +
                            -0x90 * -0x36 +
                            0x3 * -0x8ad +
                            0.3999999999999999),
                    ));
                }
              },
              {
                repeat: [
                  (-0x7d4 + -0x2 * 0xeed + 0x1 * 0x25af) /
                    (-0x19 * 0x121 + -0x244a + 0x158d * 0x3),
                  (-0x4ab * -0x4 + 0x83b + 0xd73 * -0x2) /
                    (0x1 * 0x2195 + 0x32 * -0x43 + -0x145b),
                ],
              },
            ),
          ),
        speckle: (_0x378cf6, _0x3ce900, _0x3bbdc5) =>
          _0x2e3c61(
            "tex-speckle-" +
              _0x378cf6 +
              _0x3ce900 +
              (_0x3bbdc5 ? _0x3bbdc5["join"]() : ""),
            () =>
              _0x3f35c2["canvasTex"](
                -0x1e3f + -0x1ad3 + -0x3d12 * -0x1,
                -0x76 * 0x4a + 0x11c7 * 0x1 + 0x1455,
                (_0x45cd90, _0x17d360, _0x5ed415) => {
                  const _0x4ebab8 = _0x3f35c2["rng"](_0x378cf6),
                    _0x12e783 = _0x3bbdc5 || [
                      "#3d444c",
                      "84,94,104",
                      "28,32,37",
                    ];
                  ((_0x45cd90["fillStyle"] =
                    _0x3ce900 === "color"
                      ? _0x12e783[0x3 * 0x32d + -0x1 * -0x1cd8 + -0x265f]
                      : "#808080"),
                    _0x45cd90["fillRect"](
                      0x2d * -0xcf + 0xc7 * -0x10 + 0x1af * 0x1d,
                      0x1076 * -0x2 + -0x1bd8 + 0xf31 * 0x4,
                      _0x17d360,
                      _0x5ed415,
                    ));
                  const _0x4286e2 = (
                    _0x49caad,
                    _0x1ea141,
                    _0x3c8c8d,
                    _0x10a484,
                    _0x5f290f,
                  ) => {
                    for (const _0xe0472b of [
                      -_0x17d360,
                      -0x2545 + -0xda + -0xcb5 * -0x3,
                      _0x17d360,
                    ]) {
                      for (const _0x1e6fc0 of [
                        -_0x5ed415,
                        -0x12fa + 0xa21 * -0x3 + 0x315d * 0x1,
                        _0x5ed415,
                      ]) {
                        const _0x8732d7 = _0x45cd90["createRadialGradient"](
                            _0x49caad + _0xe0472b,
                            _0x1ea141 + _0x1e6fc0,
                            -0x8 * -0x4cf + 0x20d7 + 0xe43 * -0x5,
                            _0x49caad + _0xe0472b,
                            _0x1ea141 + _0x1e6fc0,
                            _0x3c8c8d,
                          ),
                          _0x1a171e =
                            _0x3ce900 === "color"
                              ? _0x10a484
                                ? _0x12e783[
                                    -0x1e8e * 0x1 + 0x71 * -0x22 + 0x2d91
                                  ]
                                : _0x12e783[
                                    0x5d1 * 0x1 + -0x5 * -0x565 + -0x4 * 0x832
                                  ]
                              : _0x10a484
                                ? "255,255,255"
                                : "0,0,0";
                        (_0x8732d7["addColorStop"](
                          -0x5 * 0x36 + 0x1 * 0x14ae + 0x274 * -0x8,
                          "rgba(" + _0x1a171e + "," + _0x5f290f + ")",
                        ),
                          _0x8732d7["addColorStop"](
                            0x47 * -0x74 + -0x388 + 0x23b5,
                            "rgba(" + _0x1a171e + ",0)",
                          ),
                          (_0x45cd90["fillStyle"] = _0x8732d7),
                          _0x45cd90["fillRect"](
                            _0x49caad + _0xe0472b - _0x3c8c8d,
                            _0x1ea141 + _0x1e6fc0 - _0x3c8c8d,
                            _0x3c8c8d * (0x261 + 0x2 * -0x3fa + 0x595),
                            _0x3c8c8d * (0x146e + -0x266e + 0x1202),
                          ));
                      }
                    }
                  };
                  for (
                    let _0x4bbf2d = 0x1e2f + -0x6 * 0x486 + -0x30b;
                    _0x4bbf2d < -0x1 * 0x14d1 + 0x24f2 * 0x1 + -0xc9d;
                    _0x4bbf2d++
                  )
                    _0x4286e2(
                      _0x4ebab8() * _0x17d360,
                      _0x4ebab8() * _0x5ed415,
                      0x16fe +
                        0x2404 +
                        -0x3af4 +
                        _0x4ebab8() * (0x1c0 + 0x117 * -0x17 + 0x7 * 0x359),
                      _0x4ebab8() > -0x25 * 0x59 + -0x125 + 0xe02 + 0.5,
                      -0xae0 * -0x1 +
                        0x749 +
                        -0x1229 +
                        0.1 +
                        _0x4ebab8() *
                          (0x959 + -0x2a5 * -0x4 + 0x1 * -0x13ed + 0.16),
                    );
                  for (
                    let _0x403170 =
                      -0xa2f * -0x1 + -0x3d1 * -0x3 + -0x8e * 0x27;
                    _0x403170 < -0x1ef8 * -0x1 + -0x5 * 0x487 + 0x1d3 * 0x1;
                    _0x403170++
                  )
                    _0x4286e2(
                      _0x4ebab8() * _0x17d360,
                      _0x4ebab8() * _0x5ed415,
                      -0x1caa +
                        -0x1538 +
                        -0x3 * -0x10a2 +
                        _0x4ebab8() * (0x870 + -0x3 * -0xaf5 + -0x2 * 0x14a3),
                      _0x4ebab8() > -0x146 + 0x2c * -0x77 + 0x15ba + 0.5,
                      -0x419 * -0x7 +
                        0x2149 +
                        -0x3df8 +
                        0.08 +
                        _0x4ebab8() *
                          (-0x233 * -0xf +
                            -0x1aa4 * -0x1 +
                            0x163 * -0x2b +
                            0.14),
                    );
                },
                {
                  srgb: _0x3ce900 === "color",
                  repeat: [
                    (0x4ee + -0xbb5 + 0x6c8) /
                      (0x2 * -0x1cf + -0x2 * -0x95b + 0xca * -0x13),
                    (0x114c + 0x1 * 0xcfd + -0x3 * 0xa18) /
                      (-0x1 * -0x773 + -0x2327 + 0x1bce),
                  ],
                },
              ),
          ),
        knurl: (_0x23a534) =>
          _0x2e3c61("tex-knurl-" + _0x23a534, () =>
            _0x3f35c2["canvasTex"](
              -0x2612 + 0x221a + -0xbf * -0x8,
              0x5c2 + 0x2 * -0xaf8 + -0x917 * -0x2,
              (_0x23e252, _0x409a17, _0x56fbf2) => {
                const _0x5a1229 = _0x23e252["createImageData"](
                    _0x409a17,
                    _0x56fbf2,
                  ),
                  _0x24f206 = -0x107f * -0x1 + -0xc87 + -0x7 * 0x88,
                  _0x77289d = (_0x272c06) =>
                    0x238b +
                    -0x138 +
                    -0x17 * 0x17e -
                    Math["abs"](
                      (0x6b * 0x3b + -0x106b + -0x22 * 0x3e) * _0x272c06 -
                        (-0x1435 + -0x26d * 0x9 + 0x2a0b),
                    );
                for (
                  let _0x110209 = -0xa * -0x3bf + -0xf0 + -0x2486;
                  _0x110209 < _0x56fbf2;
                  _0x110209++
                ) {
                  for (
                    let _0x11764b = 0x225f + 0x2060 + -0x42bf;
                    _0x11764b < _0x409a17;
                    _0x11764b++
                  ) {
                    const _0x10460a =
                        ((((_0x11764b + _0x110209) % _0x24f206) + _0x24f206) %
                          _0x24f206) /
                        _0x24f206,
                      _0xae3f5a =
                        ((((_0x11764b - _0x110209) % _0x24f206) + _0x24f206) %
                          _0x24f206) /
                        _0x24f206,
                      _0x5e7bcf = Math["min"](
                        _0x77289d(_0x10460a),
                        _0x77289d(_0xae3f5a),
                      ),
                      _0x237c6b =
                        (_0x110209 * _0x409a17 + _0x11764b) *
                        (-0x1 * 0xf29 + -0x21 * 0x11c + 0x1b * 0x1eb);
                    if (_0x23a534 === "color") {
                      const _0x246d2a =
                        0x12c0 +
                        -0x1c2 +
                        -0x2 * 0x85c +
                        (0x8 * 0x304 + -0x55b * 0x2 + -0x2 * 0x66a) *
                          Math["pow"](
                            _0x5e7bcf,
                            -0xb98 + 0x1 * 0x7bb + 0x3dd + 0.7,
                          );
                      ((_0x5a1229["data"][_0x237c6b] = _0x246d2a),
                        (_0x5a1229["data"][
                          _0x237c6b +
                            (-0x3 * -0x89 + -0x3 * 0xa67 + -0xb * -0x2b1)
                        ] = _0x246d2a + (-0x1b31 + -0x23d9 + 0x3f0d * 0x1)),
                        (_0x5a1229["data"][
                          _0x237c6b +
                            (-0x1 * -0x1cfd + -0xd * 0x20c + -0x1 * 0x25f)
                        ] = _0x246d2a + (-0x2397 + 0x20 * -0xd7 + 0x3e7e)));
                    } else
                      ((_0x5a1229["data"][_0x237c6b] =
                        (-0x4d * -0x6f + -0x253c + 0x4d8 * 0x1) * _0x5e7bcf),
                        (_0x5a1229["data"][
                          _0x237c6b + (0x5bc + 0x2 * 0x17f + -0xcb * 0xb)
                        ] =
                          0x11c6 +
                          -0x11 * -0x77 +
                          -0x18ae -
                          (-0x4e9 + -0x11 * 0x7a + 0xd7b) * _0x5e7bcf),
                        (_0x5a1229["data"][
                          _0x237c6b + (0x9 * -0x2a7 + 0x1bcd + -0x3ec)
                        ] = 0x1c54 + -0x1dd + -0x1978));
                    _0x5a1229["data"][
                      _0x237c6b + (0x2294 + -0x1675 * 0x1 + -0xc1c)
                    ] = 0x51 * -0xa + -0x8f8 + 0x1 * 0xd21;
                  }
                }
                _0x23e252["putImageData"](
                  _0x5a1229,
                  0xd2f + 0x3 * 0x33d + -0x16e6,
                  0x4a3 * 0x2 + 0x1743 + 0x2089 * -0x1,
                );
              },
              { srgb: _0x23a534 === "color" },
            ),
          ),
        ribs: () =>
          _0x2e3c61("tex-ribs", () =>
            _0x3f35c2["canvasTex"](
              0x3b2 + 0x498 * -0x4 + 0xe * 0x111,
              0x9e * 0x11 + -0x1c14 + 0x1396,
              (_0x20213a, _0x385cb7, _0x194997) => {
                const _0x1771f0 = _0x20213a["createImageData"](
                  _0x385cb7,
                  _0x194997,
                );
                for (
                  let _0x2ce72b = -0x13 * 0x16f + -0x1 * -0x1c99 + 0x74 * -0x3;
                  _0x2ce72b < _0x194997;
                  _0x2ce72b++
                ) {
                  const _0x82435a =
                      (_0x2ce72b %
                        (-0x1 * 0x65b + 0x2 * -0xd74 + -0x1c1 * -0x13)) /
                      (0xd97 + 0x3 * 0xbc3 + 0x11c * -0x2c),
                    _0x37e921 =
                      -0x1 * 0x964 +
                      -0x33b +
                      0xca0 -
                      Math["abs"](
                        (0x185f + 0x60 * -0x2c + -0xb * 0xb7) * _0x82435a -
                          (-0x2615 + 0x2335 + 0x2e1),
                      );
                  for (
                    let _0x4c4109 = -0x11ca + -0x2 * 0x318 + 0x17fa;
                    _0x4c4109 < _0x385cb7;
                    _0x4c4109++
                  ) {
                    const _0x1841c =
                      (_0x2ce72b * _0x385cb7 + _0x4c4109) *
                      (-0x20bd + 0x1659 + 0x128 * 0x9);
                    ((_0x1771f0["data"][_0x1841c] =
                      (-0x1b51 + 0x4a6 + 0xd * 0x1d2) * _0x37e921),
                      (_0x1771f0["data"][
                        _0x1841c + (0x11f + 0x36 * -0xa5 + 0xb0 * 0x31)
                      ] =
                        0x1082 +
                        -0xf6 * -0x2 +
                        -0x11a6 -
                        (0x1d08 + -0x1 * 0x1422 + 0xe * -0x9d) * _0x37e921),
                      (_0x1771f0["data"][
                        _0x1841c + (-0xc9e + 0x1a3 * -0x6 + 0x1672)
                      ] = -0xf34 + -0x66d * -0x1 + -0x4e3 * -0x2),
                      (_0x1771f0["data"][
                        _0x1841c + (0x26a5 * -0x1 + 0x593 * -0x2 + 0x109a * 0x3)
                      ] = 0x372 + 0x13ad + -0x1620));
                  }
                }
                _0x20213a["putImageData"](
                  _0x1771f0,
                  -0x144b + -0x1d15 * 0x1 + 0x3160,
                  0xda3 * -0x2 + 0x35 * 0x19 + 0x1619,
                );
              },
            ),
          ),
        blob: () =>
          _0x2e3c61("tex-blob", () =>
            _0x3f35c2["canvasTex"](
              0x1 * -0x60a + 0xa5c + -0x32 * 0x11,
              -0x1f * -0xd + 0x1fb4 + -0x2047,
              (_0x35ae60, _0x4074a2, _0x4e41f5) => {
                const _0x280c9e = _0x35ae60["createRadialGradient"](
                  _0x4074a2 / (-0x1f01 + 0x79f + -0x5d9 * -0x4),
                  _0x4e41f5 / (-0x404 + -0x1 * -0x222d + -0x3 * 0xa0d),
                  0x162a * 0x1 + -0x1b * -0x1 + 0x1645 * -0x1,
                  _0x4074a2 / (-0x231f + -0x6bd + 0x29de),
                  _0x4e41f5 / (0x678 + 0x20b * 0x9 + -0x18d9),
                  _0x4074a2 / (0x1 * -0x7db + -0xd * -0xb4 + -0x147),
                );
                (_0x280c9e["addColorStop"](
                  0x1eea * 0x1 + -0x1286 + -0xc64,
                  "rgba(0,0,0,0.62)",
                ),
                  _0x280c9e["addColorStop"](
                    -0x3 * -0x66a + -0x4a1 + -0xe9d + 0.45,
                    "rgba(0,0,0,0.26)",
                  ),
                  _0x280c9e["addColorStop"](
                    -0x463 * 0x2 + -0xb7 * 0x35 + 0x2eaa,
                    "rgba(0,0,0,0)",
                  ),
                  (_0x35ae60["fillStyle"] = _0x280c9e),
                  _0x35ae60["fillRect"](
                    0xe4 * -0xc + 0x1 * 0xc23 + -0x173,
                    -0x20 * -0xc + -0x1 * 0x1b31 + 0x19b1,
                    _0x4074a2,
                    _0x4e41f5,
                  ));
              },
              { srgb: !![], wrap: ![] },
            ),
          ),
      }),
      (_0x3f35c2["packed"] = function (
        _0x2d8cb3,
        _0x53a88e,
        _0x1f83eb,
        _0x37de4a,
        _0x536b13,
      ) {
        return new _0x49be95["MeshPhysicalMaterial"](
          Object["assign"](
            {
              color: 0xffffff,
              map: _0x2d8cb3,
              metalness: 0x1,
              roughness:
                _0x37de4a == null
                  ? -0x7f4 * 0x1 + 0x2ed * 0x4 + -0x3bf
                  : _0x37de4a,
              metalnessMap: _0x53a88e,
              roughnessMap: _0x53a88e,
              bumpMap: _0x53a88e,
              bumpScale: _0x1f83eb,
            },
            _0x536b13 || {},
          ),
        );
      }),
      (_0x3f35c2["mat"] = {
        satin: () =>
          _0x2e3c61(
            "m-satin",
            () =>
              new _0x49be95["MeshPhysicalMaterial"]({
                color: 0xd0d5da,
                metalness: 0x1,
                roughness: 0.62,
                roughnessMap: _0x3f35c2["tex"]["turned"](),
                bumpMap: _0x3f35c2["tex"]["turned"](),
                bumpScale: 0.02,
              }),
          ),
        satinDark: () =>
          _0x2e3c61(
            "m-satinDark",
            () =>
              new _0x49be95["MeshPhysicalMaterial"]({
                color: 0x8e959c,
                metalness: 0x1,
                roughness: 0.5,
              }),
          ),
        polished: () =>
          _0x2e3c61(
            "m-polished",
            () =>
              new _0x49be95["MeshPhysicalMaterial"]({
                color: 0xe9ecef,
                metalness: 0x1,
                roughness: 0.1,
              }),
          ),
        carbide: () =>
          _0x2e3c61(
            "m-carbide",
            () =>
              new _0x49be95["MeshPhysicalMaterial"]({
                color: 0x8b9197,
                metalness: 0.9,
                roughness: 0.2,
              }),
          ),
        steel: () =>
          _0x2e3c61(
            "m-steel",
            () =>
              new _0x49be95["MeshPhysicalMaterial"]({
                color: 0xdadee3,
                metalness: 0x1,
                roughness: 0.5,
                roughnessMap: _0x3f35c2["tex"]["brushed"](),
                bumpMap: _0x3f35c2["tex"]["brushed"](),
                bumpScale: 0.012,
              }),
          ),
        brass: () =>
          _0x2e3c61(
            "m-brass",
            () =>
              new _0x49be95["MeshPhysicalMaterial"]({
                color: 0xc9a25a,
                metalness: 0x1,
                roughness: 0.34,
                roughnessMap: _0x3f35c2["tex"]["turned"](),
                bumpMap: _0x3f35c2["tex"]["turned"](),
                bumpScale: 0.015,
              }),
          ),
        chromeScrew: () =>
          _0x2e3c61(
            "m-chromeScrew",
            () =>
              new _0x49be95["MeshPhysicalMaterial"]({
                color: 0xdfe3e7,
                metalness: 0x1,
                roughness: 0.22,
              }),
          ),
        plastic: (_0x49b122, _0x1b68f4) => {
          return (
            (_0x1b68f4 = _0x1b68f4 || {}),
            new _0x49be95["MeshPhysicalMaterial"]({
              color: _0x49b122,
              metalness: 0x0,
              roughness:
                _0x1b68f4["roughness"] != null
                  ? _0x1b68f4["roughness"]
                  : -0x13 * -0x209 + 0x34 * 0x5e + 0x9f * -0x5d + 0.34,
              clearcoat:
                _0x1b68f4["clearcoat"] != null
                  ? _0x1b68f4["clearcoat"]
                  : 0x222d + -0x9d4 + -0x1859 + 0.6,
              clearcoatRoughness:
                _0x1b68f4["clearcoatRoughness"] != null
                  ? _0x1b68f4["clearcoatRoughness"]
                  : 0x477 * 0x6 + 0x23d6 + -0x3ea0 + 0.14,
            })
          );
        },
        glass: () =>
          _0x2e3c61(
            "m-glass",
            () =>
              new _0x49be95["MeshPhysicalMaterial"]({
                color: 0x0,
                metalness: 0x0,
                roughness: 0.03,
                transparent: !![],
                blending: _0x49be95["CustomBlending"],
                blendEquation: _0x49be95["AddEquation"],
                blendSrc: _0x49be95["OneFactor"],
                blendDst: _0x49be95["OneFactor"],
                blendSrcAlpha: _0x49be95["ZeroFactor"],
                blendDstAlpha: _0x49be95["OneFactor"],
                depthWrite: ![],
                clearcoat: 0x1,
                clearcoatRoughness: 0.02,
                envMapIntensity: 0.85,
              }),
          ),
        ink: (_0x41dec2) =>
          new _0x49be95["MeshStandardMaterial"]({
            color:
              _0x41dec2 == null ? -0x14e5b1 + 0x1d6a0 + 0x252327 : _0x41dec2,
            roughness: 0.55,
            metalness: 0x0,
            polygonOffset: !![],
            polygonOffsetFactor: -(0x1296 + 0x574 * 0x5 + -0x2dd8),
            polygonOffsetUnits: -(-0xc13 + -0x3 * 0x7cf + 0x2 * 0x11c1),
          }),
      }),
      (_0x3f35c2["knurlMat"] = function (_0x4df7cc, _0x39abea, _0x2f3add) {
        _0x2f3add = _0x2f3add || {};
        const _0x2902f2 = _0x3f35c2["packed"](
          _0x3f35c2["withRepeat"](
            _0x3f35c2["tex"]["knurl"]("color"),
            _0x4df7cc,
            _0x39abea,
          ),
          _0x3f35c2["withRepeat"](
            _0x3f35c2["tex"]["knurl"]("props"),
            _0x4df7cc,
            _0x39abea,
          ),
          _0x2f3add["bumpScale"] != null
            ? _0x2f3add["bumpScale"]
            : -0x11 * 0x12b + -0xc * 0x87 + -0x1a2f * -0x1 + 0.22,
          _0x2f3add["roughness"] != null
            ? _0x2f3add["roughness"]
            : -0x8 * 0x3f8 + -0x182f + -0x81 * -0x6f + 0.62,
        );
        if (_0x2f3add["color"] != null)
          _0x2902f2["color"]["setHex"](_0x2f3add["color"]);
        if (_0x2f3add["metalness"] != null)
          _0x2902f2["metalness"] = _0x2f3add["metalness"];
        return (
          _0x2f3add["clearcoat"] &&
            ((_0x2902f2["clearcoat"] = _0x2f3add["clearcoat"]),
            (_0x2902f2["clearcoatRoughness"] =
              0x19f7 + -0x10cc + 0x92b * -0x1 + 0.2)),
          _0x2902f2
        );
      }),
      (_0x3f35c2["paintMat"] = function (_0x5d8e0a, _0x1e95be, _0x554c11) {
        return (
          (_0x554c11 = _0x554c11 || {}),
          new _0x49be95["MeshPhysicalMaterial"]({
            color: 0xffffff,
            map: _0x3f35c2["tex"]["speckle"](_0x5d8e0a, "color", _0x1e95be),
            metalness:
              _0x554c11["metalness"] != null
                ? _0x554c11["metalness"]
                : -0x2257 + -0x165f + 0x38b6 + 0.35,
            roughness:
              _0x554c11["roughness"] != null
                ? _0x554c11["roughness"]
                : -0x1472 + 0x1142 + 0x330 + 0.46,
            bumpMap: _0x3f35c2["tex"]["speckle"](_0x5d8e0a, "bump"),
            bumpScale:
              _0x554c11["bumpScale"] != null
                ? _0x554c11["bumpScale"]
                : 0x1153 + 0x2 * -0xeb4 + 0xc15 + 0.55,
            clearcoat:
              _0x554c11["clearcoat"] != null
                ? _0x554c11["clearcoat"]
                : 0xffa + 0x11e4 + -0x21de + 0.55,
            clearcoatRoughness: 0.28,
          })
        );
      }),
      (_0x3f35c2["label"] = function (_0x4ef62e, _0x4c0033) {
        _0x4c0033 = Object["assign"](
          {
            height: 0x2,
            color: "#121416",
            weight: 0x258,
            align: "center",
            pxPerMm: 0x40,
            roughness: 0.6,
            font: "\x22Helvetica\x20Neue\x22,\x20Arial,\x20\x22PingFang\x20SC\x22,\x20\x22Microsoft\x20YaHei\x22,\x20sans-serif",
          },
          _0x4c0033 || {},
        );
        const _0x24692d = Math["max"](
            -0x225 * 0x1 + -0x272 + 0x4a3,
            Math["round"](_0x4c0033["height"] * _0x4c0033["pxPerMm"]),
          ),
          _0x924a11 = document["createElement"]("canvas")["getContext"]("2d");
        _0x924a11["font"] =
          _0x4c0033["weight"] +
          "\x20" +
          _0x24692d +
          "px\x20" +
          _0x4c0033["font"];
        const _0x281237 = Math["ceil"](
            _0x924a11["measureText"](_0x4ef62e)["width"],
          ),
          _0x304027 =
            _0x281237 +
            Math["ceil"](
              _0x24692d * (0x15c4 * -0x1 + -0x2d2 * 0x8 + 0x162a * 0x2 + 0.3),
            ),
          _0x3fe7a2 = Math["ceil"](
            _0x24692d *
              (0x1341 + -0xb02 * 0x1 + 0xd3 * -0xa + 0.32000000000000006),
          ),
          _0x4020f1 = _0x3f35c2["canvasTex"](
            _0x304027,
            _0x3fe7a2,
            (_0x242764, _0x46ed58, _0x289400) => {
              (_0x242764["clearRect"](
                -0x495 * 0x8 + -0x37d * 0x9 + 0x440d,
                -0x332 * -0x9 + 0x408 * -0x3 + -0x855 * 0x2,
                _0x46ed58,
                _0x289400,
              ),
                (_0x242764["font"] =
                  _0x4c0033["weight"] +
                  "\x20" +
                  _0x24692d +
                  "px\x20" +
                  _0x4c0033["font"]),
                (_0x242764["fillStyle"] = _0x4c0033["color"]),
                (_0x242764["textAlign"] = "center"),
                (_0x242764["textBaseline"] = "middle"),
                _0x242764["fillText"](
                  _0x4ef62e,
                  _0x46ed58 / (-0x1 * 0x1e9d + 0x879 * -0x3 + 0x380a),
                  _0x289400 / (-0xc5 + 0x5 * -0xfd + -0x7a * -0xc) +
                    _0x24692d * (-0x10d9 + 0xec * 0x25 + -0x1143 + 0.04),
                ));
            },
            { srgb: !![], wrap: ![] },
          ),
          _0xe2ff35 = _0x304027 / _0x4c0033["pxPerMm"],
          _0x13353c = _0x3fe7a2 / _0x4c0033["pxPerMm"],
          _0x5e6027 = new _0x49be95["PlaneGeometry"](_0xe2ff35, _0x13353c);
        if (_0x4c0033["align"] === "left")
          _0x5e6027["translate"](
            _0xe2ff35 / (0xc8f + -0x1b05 + 0xe78) -
              (_0x24692d * (-0x25de + -0x13 * 0x13 + 0x2747 + 0.15)) /
                _0x4c0033["pxPerMm"],
            -0x2069 * 0x1 + -0x26a7 * -0x1 + -0x31f * 0x2,
            0x1ed * 0x6 + 0x17a7 + 0x1 * -0x2335,
          );
        if (_0x4c0033["align"] === "right")
          _0x5e6027["translate"](
            -_0xe2ff35 / (0x4c7 * -0x2 + 0x2671 + -0x1ce1) +
              (_0x24692d * (0x13e4 + -0x482 + -0xf62 + 0.15)) /
                _0x4c0033["pxPerMm"],
            -0x1 * 0x1436 + 0x15b6 + -0x180,
            -0x7 * 0x2c + 0x144f + -0x131b,
          );
        const _0x1ff9b9 = new _0x49be95["MeshStandardMaterial"]({
            map: _0x4020f1,
            transparent: !![],
            roughness: _0x4c0033["roughness"],
            metalness: 0x0,
            depthWrite: ![],
            polygonOffset: !![],
            polygonOffsetFactor: -(-0x4 * 0xeb + -0x1c55 + 0x2004),
            polygonOffsetUnits: -(-0x13 * -0x133 + -0x3c1 + -0x1305),
          }),
          _0x4f57fa = new _0x49be95["Mesh"](_0x5e6027, _0x1ff9b9);
        return (
          (_0x4f57fa["renderOrder"] = -0xd * 0x116 + -0x1798 + 0x25b8),
          _0x4f57fa
        );
      }),
      (_0x3f35c2["inkLines"] = function (_0x4e473e, _0x8e3568) {
        const _0xc5f00e = new _0x49be95["InstancedMesh"](
            new _0x49be95["PlaneGeometry"](
              -0x3bd + -0x4 * 0x77f + 0x59f * 0x6,
              -0x3a6 + 0x1894 + -0x1e7 * 0xb,
            ),
            _0x3f35c2["mat"]["ink"](_0x8e3568),
            Math["max"](0x1c3b + 0x32 * 0xc6 + -0x42e6, _0x4e473e["length"]),
          ),
          _0xf2cc75 = new _0x49be95["Matrix4"]();
        return (
          _0x4e473e["forEach"]((_0x7d4f8b, _0x19ce74) => {
            (_0xf2cc75["makeScale"](
              _0x7d4f8b["w"],
              _0x7d4f8b["h"],
              -0x69 * 0x23 + 0x2cf * -0x3 + -0x16c9 * -0x1,
            ),
              _0xf2cc75["setPosition"](
                _0x7d4f8b["x"],
                _0x7d4f8b["y"],
                0x4be * 0x6 + 0x1189 + -0x2dfd,
              ),
              _0xc5f00e["setMatrixAt"](_0x19ce74, _0xf2cc75));
          }),
          (_0xc5f00e["count"] = _0x4e473e["length"]),
          (_0xc5f00e["instanceMatrix"]["needsUpdate"] = !![]),
          (_0xc5f00e["frustumCulled"] = ![]),
          (_0xc5f00e["renderOrder"] = 0x5 * 0x3ee + -0x10b1 * 0x1 + -0x2f4),
          _0xc5f00e
        );
      }),
      (_0x3f35c2["cable"] = function (_0x4c65be, _0x28c6e4, _0x47d8c7) {
        const _0x356f0e = new _0x49be95["CatmullRomCurve3"](
            _0x4c65be["map"](
              (_0x1bf663) =>
                new _0x49be95["Vector3"](
                  _0x1bf663[0xbf2 + -0xd2f + 0x13d],
                  _0x1bf663[0x22e6 + 0x1 * -0x4fd + 0x3a * -0x84],
                  _0x1bf663[-0x20b8 + -0x1d8 * 0x1 + 0x3 * 0xb86],
                ),
            ),
          ),
          _0x47859d = new _0x49be95["Mesh"](
            new _0x49be95["TubeGeometry"](
              _0x356f0e,
              -0x7 * -0x2e1 + -0xb5 * 0x2a + 0x9eb,
              _0x28c6e4,
              -0xca4 + 0x6b * 0x4b + 0x19 * -0xbf,
              ![],
            ),
            _0x3f35c2["mat"]["plastic"](_0x47d8c7, {
              roughness: 0.38,
              clearcoat: 0.5,
            }),
          );
        return ((_0x47859d["castShadow"] = !![]), _0x47859d);
      }),
      (_0x3f35c2["bindingPost"] = function (_0x3f8287, _0xbe4a82) {
        _0xbe4a82 = _0xbe4a82 || {};
        const _0x1675ab =
            _0xbe4a82["scale"] || 0x3 * 0xad9 + -0xe8f * -0x1 + -0x2f19,
          _0x531357 = _0x3f35c2["P"],
          _0x5fcf49 = _0x3f35c2["revolve"](
            [
              _0x531357(
                -0x1474 + 0x20cb + -0x51 * 0x27,
                0x79b * 0x2 + -0xdc + -0xe5a,
              ),
              _0x531357(
                0x1 * -0xfb3 + 0x11f * -0x3 + -0x4 * -0x4c4,
                (0x3ea + -0x8ba * 0x3 + 0x475 * 0x5 + 0.5999999999999996) *
                  _0x1675ab,
              ),
              _0x531357(
                (-0x1 * 0xdf0 + 0x26a2 + -0x18b1) * _0x1675ab,
                (-0x80 * 0x27 + -0x1991 + 0x2d16 + 0.5999999999999996) *
                  _0x1675ab,
              ),
              _0x531357(
                (0x116c + -0x17b2 + 0x647 + 0.19999999999999996) * _0x1675ab,
                (0x1969 + -0x1 * -0x17a + -0x1ade + 0.20000000000000018) *
                  _0x1675ab,
              ),
              _0x531357(
                (-0x1ec6 + 0x2f * -0x5f + 0x4 * 0xc0e + 0.19999999999999996) *
                  _0x1675ab,
                (-0x930 + 0x1 * 0x26c9 + -0x1d97 + 0.6000000000000001) *
                  _0x1675ab,
              ),
              _0x531357(
                (-0x2 * -0x43e + -0x19d + 0x6d9 * -0x1 + 0.20000000000000018) *
                  _0x1675ab,
                (-0x1279 + 0x14b2 + -0x237 + 0.6000000000000001) * _0x1675ab,
              ),
              _0x531357(
                (-0x21c6 + -0x647 * 0x5 + -0xb * -0x5ed + 0.20000000000000018) *
                  _0x1675ab,
                (-0x5ab * 0x1 + 0x21d0 + -0x1c20 + 0.40000000000000036) *
                  _0x1675ab,
              ),
              _0x531357(
                (0x23af + 0x2a * 0xc1 + 0x1671 * -0x3 + 0.7999999999999998) *
                  _0x1675ab,
                (0x2 * -0x1023 + -0x9 * 0x317 + 0x3c1b + 0.20000000000000018) *
                  _0x1675ab,
              ),
              _0x531357(
                (0xf6b * -0x2 + -0x26 * 0xfe + 0x4497 + 0.1999999999999993) *
                  _0x1675ab,
                (0xff5 + 0x1549 + -0x2538 + 0.20000000000000018) * _0x1675ab,
              ),
              _0x531357(
                (0x161a + -0x1fe + 0x5 * -0x403 + 0.8000000000000007) *
                  _0x1675ab,
                (0x941 + 0x5b8 + -0xef4 + 0.5999999999999996) * _0x1675ab,
              ),
              _0x531357(
                (0x5 * 0x697 + 0x24d4 + 0x55d * -0xd + 0.1999999999999993) *
                  _0x1675ab,
                (0x1e47 + 0x168a + -0x34ce + 0.3999999999999999) * _0x1675ab,
              ),
              _0x531357(
                (0x1e37 + -0x1 * -0x1ec5 + 0xb * -0x58a + 0.3000000000000007) *
                  _0x1675ab,
                -0x16d6 + -0x1 * -0x1eab + -0x7d5,
              ),
            ],
            [
              0x5b3 * -0x2 + -0x22 * 0x4d + 0x15a0,
              0x242a + -0x154 * -0x17 + -0x42b6,
              0x167 * -0x2 + 0x1 * -0x1fd8 + 0x22a6,
              -0x1c8c + -0xd6e + 0x1b * 0x18e,
              0x1093 + 0x126 + 0x15d * -0xd,
              -0x7d3 + -0x15d6 + -0xed5 * -0x2,
              0x1fa8 + 0x5e8 + -0x258f,
              0x2584 + 0x1 * -0xff7 + -0x158b,
              0x9db * 0x1 + -0xb * 0x2b3 + 0x13d7,
              0x270e * 0x1 + 0x1f75 * -0x1 + 0x6 * -0x144,
              0x29f + 0x1a12 * 0x1 + -0x1cb0,
            ],
            0xa9a + 0x240e * -0x1 + 0x19d4,
          ),
          _0x2a68db = _0x3f35c2["mat"]["plastic"](_0x3f8287, {
            roughness: 0.32,
            clearcoat: 0.7,
          }),
          _0x514be1 = _0x3f35c2["knurlMat"](
            -0x1 * -0x13a3 + -0x14e + -0x61c * 0x3,
            0x15f5 + -0xc6 * 0x17 + 0x427 * -0x1,
            {
              color: _0x3f8287,
              metalness: 0x0,
              roughness: 0.42,
              bumpScale: 0.16,
              clearcoat: 0.5,
            },
          ),
          _0x1344ff = new _0x49be95["Mesh"](_0x5fcf49, [
            _0x3f35c2["mat"]["brass"](),
            _0x2a68db,
            _0x514be1,
          ]);
        ((_0x1344ff["rotation"]["z"] =
          Math["PI"] / (-0x1 * -0x1709 + 0x539 * 0x5 + -0x3124)),
          (_0x1344ff["castShadow"] = _0x1344ff["receiveShadow"] = !![]));
        const _0x3d243e = new _0x49be95["Group"]();
        return (_0x3d243e["add"](_0x1344ff), _0x3d243e);
      }),
      (_0x3f35c2["shadowed"] = function (_0x360807) {
        return (
          (_0x360807["castShadow"] = !![]),
          (_0x360807["receiveShadow"] = !![]),
          _0x360807
        );
      }),
      (_0x3f35c2["tex"]["glowLine"] = () =>
        _0x2e3c61("tex-glowLine", () =>
          _0x3f35c2["canvasTex"](
            0xeb8 + -0x1dba + 0xf0a,
            0x1278 * -0x1 + -0x1180 + 0x2478,
            (_0x53b15b, _0x4ab03a, _0x54a737) => {
              const _0x4f4518 = _0x53b15b["createLinearGradient"](
                -0xdf7 + 0x2009 + 0x202 * -0x9,
                -0xbf * 0x1f + -0x1 * -0x13ca + -0x1 * -0x357,
                0x57f * -0x2 + -0x13 * -0xea + -0x660,
                _0x54a737,
              );
              (_0x4f4518["addColorStop"](
                -0x13ea + 0x21 * 0x11f + -0x1115,
                "rgba(255,255,255,0)",
              ),
                _0x4f4518["addColorStop"](
                  -0x1 * -0x18f9 + -0x7 * 0x121 + -0x26 * 0x73 + 0.32,
                  "rgba(255,255,255,0.22)",
                ),
                _0x4f4518["addColorStop"](
                  0xd0 + 0x1 * -0x1027 + 0x3 * 0x51d + 0.5,
                  "rgba(255,255,255,1)",
                ),
                _0x4f4518["addColorStop"](
                  0x15c3 + -0x15a3 * 0x1 + 0x1 * -0x20 + 0.68,
                  "rgba(255,255,255,0.22)",
                ),
                _0x4f4518["addColorStop"](
                  -0x770 * 0x4 + -0x2115 + -0x3 * -0x14f2,
                  "rgba(255,255,255,0)",
                ),
                (_0x53b15b["fillStyle"] = _0x4f4518),
                _0x53b15b["fillRect"](
                  -0x6 * -0x4c1 + 0xd6b + -0x29f1,
                  0x35f * -0x2 + -0x1 * 0x260e + 0xf4 * 0x2f,
                  _0x4ab03a,
                  _0x54a737,
                ));
            },
            { srgb: !![], wrap: ![] },
          ),
        )),
      (_0x3f35c2["tex"]["glowDot"] = () =>
        _0x2e3c61("tex-glowDot", () =>
          _0x3f35c2["canvasTex"](
            -0x1 * 0x15fe + 0x11 * -0x127 + 0x2a15,
            -0x1b * -0x13d + 0xf1e + -0x300d,
            (_0x4eaadd, _0x55e791, _0x385d13) => {
              const _0x11303e = _0x4eaadd["createRadialGradient"](
                _0x55e791 / (0x26a0 + 0xa43 + -0x2b * 0x123),
                _0x385d13 / (-0x87c * -0x2 + 0x2 * 0xfa8 + 0xa7 * -0x4a),
                -0x10b1 * 0x2 + 0x36e * 0xa + 0x27 * -0x6,
                _0x55e791 / (0x1 * 0x43 + -0x29 * 0x34 + -0x1 * -0x813),
                _0x385d13 / (-0x7 * -0x279 + 0x3b * 0x1d + 0x1 * -0x17fc),
                _0x55e791 / (-0xbe9 * 0x2 + -0x893 + 0x67b * 0x5),
              );
              (_0x11303e["addColorStop"](
                0x1dd * 0x6 + 0x9 * -0x23 + -0x351 * 0x3,
                "rgba(255,255,255,1)",
              ),
                _0x11303e["addColorStop"](
                  -0x2446 + -0x1f0c + 0x4352 + 0.18,
                  "rgba(255,255,255,0.75)",
                ),
                _0x11303e["addColorStop"](
                  0xeaa + -0x3c7 + -0xae3 + 0.45,
                  "rgba(255,255,255,0.18)",
                ),
                _0x11303e["addColorStop"](
                  -0x1 * -0x26ef + 0x1 * 0x159d + -0x3c8b,
                  "rgba(255,255,255,0)",
                ),
                (_0x4eaadd["fillStyle"] = _0x11303e),
                _0x4eaadd["fillRect"](
                  0xe40 + -0x24e4 + 0x16a4,
                  0x17af * -0x1 + 0x1aeb + -0x33c,
                  _0x55e791,
                  _0x385d13,
                ));
            },
            { srgb: !![], wrap: ![] },
          ),
        )),
      (_0x3f35c2["laserBeams"] = function (_0x119bbe, _0x53f2e7) {
        _0x53f2e7 = Object["assign"](
          {
            color: 0xff1a0a,
            core: 0xff5238,
            traceWidth: 0x1,
            glowWidth: 0x6,
            airRadius: 0.55,
            airGlow: 2.6,
          },
          _0x53f2e7 || {},
        );
        const _0x589346 = (_0x33deab, _0x33b886) =>
            new _0x49be95["MeshBasicMaterial"]({
              color: _0x33b886,
              map: _0x33deab || null,
              transparent: !![],
              depthWrite: ![],
              toneMapped: ![],
              blending: _0x53f2e7["additive"]
                ? _0x49be95["AdditiveBlending"]
                : _0x49be95["NormalBlending"],
              side: _0x49be95["DoubleSide"],
            }),
          _0x566045 = new _0x49be95["PlaneGeometry"](
            0x7ab + 0x2 * -0x277 + -0x2bc,
            -0x1 * -0x78d + -0x1 * -0x185b + 0x1 * -0x1fe7,
          )["translate"](
            -0x210c + -0x62f * -0x2 + 0x14ae + 0.5,
            0x21a1 + -0xb4b + -0x1656,
            0x122e + -0x19b8 + -0x3c5 * -0x2,
          ),
          _0x435b3a = new _0x49be95["CylinderGeometry"](
            0x123b + 0x1 * -0x158a + 0x10 * 0x35,
            0xc6d + 0x249 * 0x3 + -0x1347,
            0xb5d + 0x4a3 * 0x1 + 0x249 * -0x7,
            0x3 * -0x517 + 0xf6 * 0x3 + -0x3 * -0x425,
            -0x7ca * -0x1 + -0x1ddc + 0x1613,
            !![],
          )["translate"](
            0x1981 + -0x1334 + 0x1 * -0x64d,
            0xc77 * 0x1 + -0x26cb + 0x1a54 + 0.5,
            -0xce7 * -0x1 + -0xd04 + -0x1d * -0x1,
          ),
          _0x1802ce = new _0x49be95["PlaneGeometry"](
            0x17d6 + 0x2 * 0x97c + -0x2acd,
            0x2347 + -0x9ce + -0x1978,
          ),
          _0x59b542 = { trace: [], air: [], spot: [] },
          _0x2ec555 = { trace: 0x0, air: 0x0, spot: 0x0 },
          _0x3be09f = new _0x49be95["Group"]();
        _0x119bbe["add"](_0x3be09f);
        function _0xf13400(_0x1792e6) {
          const _0x1f2a39 = _0x59b542[_0x1792e6];
          let _0x11973d = _0x1f2a39[_0x2ec555[_0x1792e6]];
          if (!_0x11973d) {
            if (_0x1792e6 === "trace")
              _0x11973d = [
                new _0x49be95["Mesh"](
                  _0x566045,
                  _0x589346(_0x3f35c2["tex"]["glowLine"](), _0x53f2e7["color"]),
                ),
                new _0x49be95["Mesh"](
                  _0x566045,
                  _0x589346(null, _0x53f2e7["core"]),
                ),
              ];
            else {
              if (_0x1792e6 === "air")
                _0x11973d = [
                  new _0x49be95["Mesh"](
                    _0x435b3a,
                    _0x589346(null, _0x53f2e7["color"]),
                  ),
                  new _0x49be95["Mesh"](
                    _0x435b3a,
                    _0x589346(null, _0x53f2e7["core"]),
                  ),
                ];
              else
                _0x11973d = [
                  new _0x49be95["Mesh"](
                    _0x1802ce,
                    _0x589346(
                      _0x3f35c2["tex"]["glowDot"](),
                      _0x53f2e7["color"],
                    ),
                  ),
                  new _0x49be95["Mesh"](
                    _0x1802ce,
                    _0x589346(_0x3f35c2["tex"]["glowDot"](), _0x53f2e7["core"]),
                  ),
                ];
            }
            (_0x11973d["forEach"]((_0x4d8c6b) => {
              ((_0x4d8c6b["renderOrder"] = 0x1df4 + -0x7 * -0x1f3 + -0x2b94),
                (_0x4d8c6b["frustumCulled"] = ![]),
                _0x3be09f["add"](_0x4d8c6b));
            }),
              _0x1f2a39["push"](_0x11973d));
          }
          return (
            _0x2ec555[_0x1792e6]++,
            _0x11973d["forEach"]((_0x4bca35) => {
              _0x4bca35["visible"] = !![];
            }),
            _0x11973d
          );
        }
        const _0x5c41ec = new _0x49be95["Vector3"](),
          _0x244da7 = new _0x49be95["Vector3"](),
          _0x4edf92 = new _0x49be95["Vector3"](),
          _0x49c44a = new _0x49be95["Matrix4"](),
          _0x10d845 = new _0x49be95["Vector3"](
            -0xaf4 + 0xa4d * 0x3 + -0x13f3,
            -0x118 + -0x16ba + 0x39 * 0x6b,
            0x1ea2 + -0x4f0 + 0x11e * -0x17,
          ),
          _0x2c628d = { group: _0x3be09f, color: _0x53f2e7["color"] };
        return (
          (_0x2c628d["begin"] = function () {
            _0x2ec555["trace"] =
              _0x2ec555["air"] =
              _0x2ec555["spot"] =
                0x4 * 0x14b + -0x7b4 + 0x288;
          }),
          (_0x2c628d["end"] = function () {
            for (const _0x1873e2 of Object["keys"](_0x59b542))
              _0x59b542[_0x1873e2]["forEach"]((_0x3d12d9, _0x49e335) => {
                if (_0x49e335 >= _0x2ec555[_0x1873e2])
                  _0x3d12d9["forEach"]((_0x1cc29a) => {
                    _0x1cc29a["visible"] = ![];
                  });
              });
          }),
          (_0x2c628d["trace"] = function (
            _0x4e675d,
            _0x225778,
            _0x125fe3,
            _0x54e004,
          ) {
            const _0x561342 =
              _0x54e004 == null
                ? -0x147b + -0xb * -0x11c + -0xa * -0xd4
                : _0x54e004;
            if (_0x561342 <= -0x1 * -0x26f2 + -0x2 * 0x111 + -0x24d0 + 0.003)
              return;
            _0x5c41ec["subVectors"](_0x225778, _0x4e675d);
            const _0xaf8833 = _0x5c41ec["length"]();
            if (_0xaf8833 < 0xd8 * 0x18 + 0x3 * -0x377 + -0x9db + 0.001) return;
            (_0x5c41ec["divideScalar"](_0xaf8833),
              _0x4edf92["copy"](_0x125fe3)["normalize"](),
              _0x244da7["crossVectors"](_0x4edf92, _0x5c41ec)["normalize"](),
              _0x4edf92["crossVectors"](_0x5c41ec, _0x244da7));
            const _0x33c654 = _0xf13400("trace");
            [
              [_0x53f2e7["glowWidth"], -0x2b * 0x53 + 0x15e5 + -0x7f4 + 0.42],
              [_0x53f2e7["traceWidth"], -0x6d4 + 0x6dd * -0x4 + 0x2248 + 0.95],
            ]["forEach"]((_0x1d91f9, _0x500c09) => {
              (_0x49c44a["makeBasis"](_0x5c41ec, _0x244da7, _0x4edf92)
                ["scale"](
                  new _0x49be95["Vector3"](
                    _0xaf8833,
                    _0x1d91f9[0xb23 + -0xa57 + 0x4 * -0x33],
                    -0x13d2 + 0x24da + -0x1107,
                  ),
                )
                ["setPosition"](_0x4e675d),
                (_0x33c654[_0x500c09]["matrixAutoUpdate"] = ![]),
                _0x33c654[_0x500c09]["matrix"]["copy"](_0x49c44a),
                (_0x33c654[_0x500c09]["matrixWorldNeedsUpdate"] = !![]),
                (_0x33c654[_0x500c09]["material"]["opacity"] = Math["min"](
                  0x1c6 + 0x1860 + -0x1 * 0x1a25,
                  _0x1d91f9[0xd99 + 0x1eb6 + -0x2c4e] *
                    Math["pow"](
                      _0x561342,
                      -0xf0d + 0x4 * -0x2dd + 0x1a81 + 0.7,
                    ),
                )));
            });
          }),
          (_0x2c628d["air"] = function (_0x5033db, _0x5091f1, _0x2b9015) {
            const _0x3d7bcf =
              _0x2b9015 == null ? 0xfc5 + 0x1b54 + -0x1 * 0x2b18 : _0x2b9015;
            if (_0x3d7bcf <= 0x6 * -0x14 + -0x2 * 0x710 + 0x3a6 * 0x4 + 0.003)
              return;
            _0x5c41ec["subVectors"](_0x5091f1, _0x5033db);
            const _0x559534 = _0x5c41ec["length"]();
            if (_0x559534 < 0x1081 + -0x322 * -0xc + -0x3619 + 0.001) return;
            const _0x4e94da = _0xf13400("air"),
              _0x193f1e = new _0x49be95["Quaternion"]()["setFromUnitVectors"](
                _0x10d845,
                _0x5c41ec["divideScalar"](_0x559534),
              );
            [
              [_0x53f2e7["airGlow"], -0xe85 + 0x1146 + 0xeb * -0x3 + 0.12],
              [
                _0x53f2e7["airRadius"],
                -0x1 * -0x28d + 0x43 * -0x66 + 0x1825 + 0.7,
              ],
            ]["forEach"]((_0x1bc776, _0x39feac) => {
              ((_0x4e94da[_0x39feac]["matrixAutoUpdate"] = !![]),
                _0x4e94da[_0x39feac]["position"]["copy"](_0x5033db),
                _0x4e94da[_0x39feac]["quaternion"]["copy"](_0x193f1e),
                _0x4e94da[_0x39feac]["scale"]["set"](
                  _0x1bc776[-0x4 * -0x2bd + -0x1ec8 + 0x13d4],
                  _0x559534,
                  _0x1bc776[0x177d + 0x1fa3 + -0x3720],
                ),
                (_0x4e94da[_0x39feac]["material"]["opacity"] = Math["min"](
                  -0x359 * 0xb + 0x16d + 0x2367,
                  _0x1bc776[-0x2 * -0xe9f + 0x71b + -0x48b * 0x8] *
                    Math["pow"](
                      _0x3d7bcf,
                      -0x14ad * 0x1 + -0x1 * 0x1bae + -0x1 * -0x305b + 0.7,
                    ),
                )));
            });
          }),
          (_0x2c628d["spot"] = function (
            _0x14792f,
            _0x3f8c3d,
            _0x374616,
            _0x12e06f,
          ) {
            const _0x4dd0e0 =
              _0x12e06f == null
                ? -0xc8 * 0x25 + -0x6 * -0x5c4 + -0x5af
                : _0x12e06f;
            if (_0x4dd0e0 <= -0x1 * -0x1f51 + 0x23de + -0x432f + 0.003) return;
            const _0x1763d2 = _0xf13400("spot"),
              _0x3ee126 = new _0x49be95["Quaternion"]()["setFromUnitVectors"](
                new _0x49be95["Vector3"](
                  0x17ac + -0x1 * 0x1fb2 + 0x806,
                  -0x9a9 * 0x1 + 0x1930 + -0xf87,
                  -0x2209 + 0x2277 + 0x6d * -0x1,
                ),
                _0x3f8c3d["clone"]()["normalize"](),
              );
            [
              [_0x374616, 0x85a * -0x1 + -0x1b93 + -0x21d * -0x11 + 0.7],
              [
                _0x374616 * (-0x1da3 + 0x2093 + -0x2f0 + 0.34),
                0x12e * -0xf + 0xf1f + 0x293 + 0.95,
              ],
            ]["forEach"]((_0x17c1d2, _0x3dc0cb) => {
              ((_0x1763d2[_0x3dc0cb]["matrixAutoUpdate"] = !![]),
                _0x1763d2[_0x3dc0cb]["position"]
                  ["copy"](_0x14792f)
                  [
                    "addScaledVector"
                  ](_0x3f8c3d, 0x7 * 0x139 + 0x1 * -0xdd + -0x7b2 + 0.25 + _0x3dc0cb * (-0x470 * -0x2 + -0xd3d * 0x1 + -0x45d * -0x1 + 0.05)),
                _0x1763d2[_0x3dc0cb]["quaternion"]["copy"](_0x3ee126),
                _0x1763d2[_0x3dc0cb]["scale"]["set"](
                  _0x17c1d2[-0x202b + -0x18c4 * 0x1 + 0x38ef],
                  _0x17c1d2[0x1 * -0xd4b + 0x1cd7 * 0x1 + -0xf8c],
                  -0x13cf + 0x1 * -0x1829 + 0x2bf9,
                ),
                (_0x1763d2[_0x3dc0cb]["material"]["opacity"] = Math["min"](
                  -0x10 * -0x188 + -0x15 * -0x16b + 0x1 * -0x3646,
                  _0x17c1d2[-0x2216 + 0x4a0 + 0x1d77] *
                    Math["pow"](
                      _0x4dd0e0,
                      0x249b + 0x152e * 0x1 + -0x1 * 0x39c9 + 0.6,
                    ),
                )));
            });
          }),
          _0x2c628d
        );
      }),
      (_0x3f35c2["planarMirror"] = function (
        _0x5205d1,
        _0x3d4dfb,
        _0x1553db,
        _0x1ec515,
      ) {
        _0x1ec515 = Object["assign"](
          { tint: 0xdfe6ea, strength: 0.9, fallback: 0xd7dde3, scale: 0x1 },
          _0x1ec515 || {},
        );
        const _0x46192b = _0x5205d1["renderer"],
          _0x1423c0 = new _0x49be95["WebGLRenderTarget"](
            0x7 * 0x29f + -0x1579 * 0x1 + 0x88 * 0x6,
            -0xb31 + 0xe02 + 0x5 * -0x8d,
            { type: _0x49be95["HalfFloatType"], samples: 0x4 },
          ),
          _0x202360 = new _0x49be95["Matrix4"](),
          _0x4db957 = new _0x49be95["ShaderMaterial"]({
            uniforms: {
              tMirror: { value: _0x1423c0["texture"] },
              textureMatrix: { value: _0x202360 },
              tint: { value: new _0x49be95["Color"](_0x1ec515["tint"]) },
              fallback: {
                value: new _0x49be95["Color"](_0x1ec515["fallback"]),
              },
              strength: { value: _0x1ec515["strength"] },
            },
            vertexShader:
              "uniform\x20mat4\x20textureMatrix;\x20varying\x20vec4\x20vUv;\x20void\x20main(){\x20vUv\x20=\x20textureMatrix\x20*\x20vec4(position,\x201.0);\x20gl_Position\x20=\x20projectionMatrix\x20*\x20modelViewMatrix\x20*\x20vec4(position,\x201.0);\x20}",
            fragmentShader:
              "uniform\x20sampler2D\x20tMirror;\x20uniform\x20vec3\x20tint;\x20uniform\x20vec3\x20fallback;\x20uniform\x20float\x20strength;\x20varying\x20vec4\x20vUv;" +
              "void\x20main(){\x20vec4\x20r\x20=\x20texture2DProj(tMirror,\x20vUv);\x20vec3\x20c\x20=\x20mix(fallback,\x20r.rgb,\x20clamp(r.a,\x200.0,\x201.0))\x20*\x20tint\x20*\x20strength;" +
              "\x20gl_FragColor\x20=\x20vec4(c,\x201.0);\x0a#include\x20<tonemapping_fragment>\x0a#include\x20<colorspace_fragment>\x0a}",
          }),
          _0x30b9f6 = new _0x49be95["Mesh"](
            new _0x49be95["PlaneGeometry"](_0x3d4dfb, _0x1553db)["rotateX"](
              -Math["PI"] / (-0xa * -0x14c + 0x1922 + -0x2618),
            ),
            _0x4db957,
          ),
          _0x504eed = new _0x49be95["PerspectiveCamera"](),
          _0x275f69 = new _0x49be95["Plane"](),
          _0x2970c2 = new _0x49be95["Vector4"](),
          _0x52f71f = new _0x49be95["Vector4"](),
          _0x25690d = new _0x49be95["Vector3"](),
          _0x1fb85c = new _0x49be95["Vector3"](),
          _0x223804 = new _0x49be95["Vector3"](),
          _0x51b27e = new _0x49be95["Matrix4"](),
          _0x4d7432 = new _0x49be95["Vector3"](),
          _0x57fbed = new _0x49be95["Vector3"](),
          _0x26f82b = new _0x49be95["Vector3"](),
          _0x44ab9a = new _0x49be95["Vector2"]();
        return (
          (_0x30b9f6["onBeforeRender"] = function (
            _0x12314b,
            _0x38e1b0,
            _0x4a5d64,
          ) {
            if (_0x4a5d64 === _0x504eed) return;
            _0x12314b["getDrawingBufferSize"](_0x44ab9a);
            const _0x5216fc = Math["max"](
                0x83 + -0x3ee * -0x2 + -0x2c5 * 0x3,
                Math["round"](_0x44ab9a["x"] * _0x1ec515["scale"]),
              ),
              _0x3b970f = Math["max"](
                0x745 * 0x5 + -0x3 * 0x7db + -0xcb8,
                Math["round"](_0x44ab9a["y"] * _0x1ec515["scale"]),
              );
            if (
              _0x1423c0["width"] !== _0x5216fc ||
              _0x1423c0["height"] !== _0x3b970f
            )
              _0x1423c0["setSize"](_0x5216fc, _0x3b970f);
            (_0x25690d["setFromMatrixPosition"](_0x30b9f6["matrixWorld"]),
              _0x1fb85c["setFromMatrixPosition"](_0x4a5d64["matrixWorld"]),
              _0x51b27e["extractRotation"](_0x30b9f6["matrixWorld"]),
              _0x223804["set"](
                0x18f * -0x1 + 0xd6c + -0xbdd,
                0xc2 * -0x2e + 0xf92 + 0x134b,
                -0x10e + -0x20e1 + 0x21ef,
              )["applyMatrix4"](_0x51b27e),
              _0x26f82b["subVectors"](_0x25690d, _0x1fb85c));
            if (
              _0x26f82b["dot"](_0x223804) >
              0x1 * 0x17cc + 0x1f8d + -0x3759 * 0x1
            )
              return;
            (_0x26f82b["reflect"](_0x223804)["negate"]()["add"](_0x25690d),
              _0x51b27e["extractRotation"](_0x4a5d64["matrixWorld"]),
              _0x4d7432["set"](
                0x39d * -0x8 + 0x274 * -0xc + -0x1 * -0x3a58,
                0x1 * -0xd25 + -0x1a06 + -0x1 * -0x272b,
                -(-0x3a5 + -0x586 * 0x1 + -0x496 * -0x2),
              )
                ["applyMatrix4"](_0x51b27e)
                ["add"](_0x1fb85c),
              _0x57fbed["subVectors"](_0x25690d, _0x4d7432)
                ["reflect"](_0x223804)
                ["negate"]()
                ["add"](_0x25690d),
              _0x504eed["position"]["copy"](_0x26f82b),
              _0x504eed["up"]
                ["set"](
                  0xe91 + -0x1a66 + -0xe9 * -0xd,
                  0x1917 + 0x2f9 * -0x5 + -0xa39,
                  0x55 * -0x26 + 0x1100 + 0x3 * -0x176,
                )
                ["applyMatrix4"](_0x51b27e)
                ["reflect"](_0x223804),
              _0x504eed["lookAt"](_0x57fbed),
              (_0x504eed["far"] = _0x4a5d64["far"]),
              _0x504eed["updateMatrixWorld"](),
              _0x504eed["projectionMatrix"]["copy"](
                _0x4a5d64["projectionMatrix"],
              ),
              _0x202360["set"](
                0x1d18 * 0x1 + 0x1 * 0x1879 + 0x3591 * -0x1 + 0.5,
                -0x4 * -0x5d7 + -0x75 * -0x2c + 0xd * -0x358,
                0x45b * 0x6 + 0x1 * -0x32b + 0x1 * -0x16f7,
                0x4 * 0x6be + -0x8 * 0xfc + -0x1318 + 0.5,
                0x216 * -0x10 + 0x9fd + 0x1763,
                -0xce * -0x13 + 0x19d3 + 0x1a5 * -0x19 + 0.5,
                -0x229e + -0xb * -0x20a + 0xc30,
                0x1f78 + -0x1e6d + -0x1 * 0x10b + 0.5,
                -0x23d * -0x2 + 0x1b9 * -0x7 + 0x3 * 0x287,
                -0x12a9 * 0x2 + 0x66 * -0x2b + 0x3674,
                0x198 + 0x3 * -0x1c1 + 0x3ab + 0.5,
                0x2446 + -0xa0a + -0x4 * 0x68f + 0.5,
                -0x7 * -0x3a4 + -0x724 * 0x5 + -0x3 * -0x368,
                -0x779 * 0x1 + -0x1 * 0x1c4e + -0x23c7 * -0x1,
                0x5 * 0x71 + 0xe * 0x25a + 0x11 * -0x211,
                -0x1591 + -0x1072 + 0x2604,
              ),
              _0x202360["multiply"](_0x504eed["projectionMatrix"])
                ["multiply"](_0x504eed["matrixWorldInverse"])
                ["multiply"](_0x30b9f6["matrixWorld"]),
              _0x275f69["setFromNormalAndCoplanarPoint"](_0x223804, _0x25690d)[
                "applyMatrix4"
              ](_0x504eed["matrixWorldInverse"]),
              _0x2970c2["set"](
                _0x275f69["normal"]["x"],
                _0x275f69["normal"]["y"],
                _0x275f69["normal"]["z"],
                _0x275f69["constant"],
              ));
            const _0x3ff37f = _0x504eed["projectionMatrix"]["elements"];
            ((_0x52f71f["x"] =
              (Math["sign"](_0x2970c2["x"]) +
                _0x3ff37f[-0x1429 + 0x5c9 * 0x4 + -0x5 * 0x97]) /
              _0x3ff37f[0xbd5 + -0x6c4 + -0x511]),
              (_0x52f71f["y"] =
                (Math["sign"](_0x2970c2["y"]) +
                  _0x3ff37f[-0x1 * -0x97a + -0x14ad + 0xb3c * 0x1]) /
                _0x3ff37f[0x12f0 + -0x2c * -0xe3 + -0x1 * 0x39ef]),
              (_0x52f71f["z"] = -(-0x3 * 0x2ef + -0x1aef + 0x23bd)),
              (_0x52f71f["w"] =
                (0x8d5 +
                  0x1fee +
                  0x5e * -0x6f +
                  _0x3ff37f[0x515 + 0x1967 + -0x6 * 0x513]) /
                _0x3ff37f[0xa0a + 0x179 * 0x7 + -0x5 * 0x40f]),
              _0x2970c2["multiplyScalar"](
                (-0x4a5 * -0x1 + 0x1 * 0x1007 + -0x14aa) /
                  _0x2970c2["dot"](_0x52f71f),
              ),
              (_0x3ff37f[0x17a6 + -0x17eb + 0x47] = _0x2970c2["x"]),
              (_0x3ff37f[-0x2471 * 0x1 + -0x1d20 + 0x57 * 0xc1] =
                _0x2970c2["y"]),
              (_0x3ff37f[0xdd0 + 0x4 * -0x2b + -0x4e * 0x2b] =
                _0x2970c2["z"] +
                (-0x22e + -0x5de + 0x80d * 0x1) -
                (0x1d3b + -0x418 + -0x1 * 0x1923 + 0.003)),
              (_0x3ff37f[0x4b0 + 0x1 * -0x142a + 0xf88] = _0x2970c2["w"]),
              (_0x30b9f6["visible"] = ![]));
            const _0x388d90 = _0x12314b["getRenderTarget"](),
              _0x245d29 = _0x12314b["shadowMap"]["autoUpdate"];
            ((_0x12314b["shadowMap"]["autoUpdate"] = ![]),
              _0x12314b["setRenderTarget"](_0x1423c0),
              _0x12314b["state"]["buffers"]["depth"]["setMask"](!![]),
              _0x12314b["clear"](),
              _0x12314b["render"](_0x38e1b0, _0x504eed),
              (_0x12314b["shadowMap"]["autoUpdate"] = _0x245d29),
              _0x12314b["setRenderTarget"](_0x388d90),
              (_0x30b9f6["visible"] = !![]));
          }),
          _0x30b9f6
        );
      }),
      (_0x3f35c2["radialTicks"] = function (
        _0x425e95,
        _0x3307b2,
        _0xb45c,
        _0x14ab4c,
        _0x5cbd94,
        _0x3f9c00,
        _0x4a2aa3,
        _0x56725e,
      ) {
        const _0x46395f = Math["round"]((_0x5cbd94 - _0x14ab4c) / _0x3f9c00),
          _0x311099 = new _0x49be95["InstancedMesh"](
            new _0x49be95["PlaneGeometry"](
              -0x23c7 + -0x1131 + 0x34f9,
              0x1325 + -0xddc * -0x1 + 0x100 * -0x21,
            )["translate"](
              -(-0x1654 * 0x1 + -0x1f6 * -0x8 + -0x352 * -0x2 + 0.5),
              -0x1 * 0x1fe1 + -0x1 * -0x2361 + -0x1c0 * 0x2,
              0x1 * -0x260b + 0x461 * -0x2 + 0x2ecd,
            ),
            _0x3f35c2["mat"]["ink"](_0x56725e),
            _0x46395f + (-0x255d + 0xdd4 + 0x178a),
          ),
          _0x333a1b = new _0x49be95["Matrix4"](),
          _0x3d9f51 = new _0x49be95["Matrix4"](),
          _0x555361 = new _0x49be95["Matrix4"]();
        for (
          let _0x4c7b27 = 0x36b + 0x22a0 * 0x1 + 0x260b * -0x1;
          _0x4c7b27 <= _0x46395f;
          _0x4c7b27++
        ) {
          const _0xefc53b = _0x14ab4c + _0x4c7b27 * _0x3f9c00,
            _0x57df5a = _0x4a2aa3(_0x4c7b27);
          (_0x3d9f51["makeScale"](
            _0x57df5a[-0x1 * 0x16b3 + -0x20 * -0x6a + 0x973],
            _0x57df5a[0x11 * -0x137 + 0x6dc * 0x5 + -0xda4],
            -0x2617 + 0x25b * -0x9 + -0x2b * -0x161,
          ),
            _0x555361["makeRotationZ"](_0xefc53b),
            _0x333a1b["makeTranslation"](
              _0x425e95 + Math["cos"](_0xefc53b) * _0xb45c,
              _0x3307b2 + Math["sin"](_0xefc53b) * _0xb45c,
              0x128c + -0x1 * -0x2c2 + 0x3 * -0x71a,
            )
              ["multiply"](_0x555361)
              ["multiply"](_0x3d9f51),
            _0x311099["setMatrixAt"](_0x4c7b27, _0x333a1b));
        }
        return (
          (_0x311099["instanceMatrix"]["needsUpdate"] = !![]),
          (_0x311099["frustumCulled"] = ![]),
          (_0x311099["renderOrder"] = 0x10 * -0x2b + 0x9b3 * 0x4 + -0x241b),
          _0x311099
        );
      }),
      (_0x3f35c2["fresnel"] = function (_0x2ecc96, _0x20ce32, _0x46e9dc) {
        const _0x599016 = Math["sqrt"](
            Math["max"](
              0x2041 * -0x1 + -0xe * -0x1d3 + 0x6b7,
              0x7 * -0x76 + 0x7fa + 0x4bf * -0x1 - _0x46e9dc * _0x46e9dc,
            ),
          ),
          _0x5f3720 = (_0x2ecc96 / _0x20ce32) * _0x599016;
        if (_0x5f3720 >= -0xdb7 + -0x1dd * 0xf + 0x29ab)
          return { R: 0x1, T: 0x0, cost: 0x0, tir: !![] };
        const _0x2259bf = Math["sqrt"](
            -0x1 * 0xf21 + -0x17 * 0x183 + 0x31e7 * 0x1 - _0x5f3720 * _0x5f3720,
          ),
          _0x137e4d =
            (_0x2ecc96 * _0x46e9dc - _0x20ce32 * _0x2259bf) /
            (_0x2ecc96 * _0x46e9dc + _0x20ce32 * _0x2259bf),
          _0x51b055 =
            (_0x20ce32 * _0x46e9dc - _0x2ecc96 * _0x2259bf) /
            (_0x20ce32 * _0x46e9dc + _0x2ecc96 * _0x2259bf),
          _0x167718 =
            (_0x137e4d * _0x137e4d + _0x51b055 * _0x51b055) /
            (0x79d * 0x5 + -0xb9 * 0x35 + 0x3e);
        return {
          R: _0x167718,
          T: -0x10ba * -0x1 + 0x2 * 0xb12 + 0x1 * -0x26dd - _0x167718,
          cost: _0x2259bf,
          tir: ![],
        };
      }),
      (_0x3f35c2["laserPen"] = function (_0x3472b1) {
        _0x3472b1 = Object["assign"](
          { body: 0x2b4a6f, length: 0x84, r: 6.2 },
          _0x3472b1 || {},
        );
        const _0x50bc5c = _0x3f35c2["P"],
          _0x417939 = _0x3472b1["length"],
          _0x4d741d = _0x3472b1["r"],
          _0x500f77 = _0x3f35c2["revolve"](
            [
              _0x50bc5c(-_0x417939, -0x202c + -0x1afa * -0x1 + -0x299 * -0x2),
              _0x50bc5c(
                -_0x417939,
                _0x4d741d * (-0x1178 + -0xf * 0x18d + -0x28bb * -0x1 + 0.82),
              ),
              _0x50bc5c(
                -_0x417939 +
                  (0x119a + -0x9 * 0x259 + 0x1c4 * 0x2 + 0.19999999999999996),
                _0x4d741d,
              ),
              _0x50bc5c(
                -_0x417939 + (0xb * 0x259 + 0xa48 + -0x240b),
                _0x4d741d,
              ),
              _0x50bc5c(
                -_0x417939 +
                  (-0x4 * 0x359 +
                    0x4 * -0x440 +
                    -0x2 * -0xf3a +
                    0.6000000000000014),
                _0x4d741d * (0x1 * 0x981 + 0x4d8 * -0x1 + -0x4a9 + 0.95),
              ),
              _0x50bc5c(
                -_0x417939 +
                  (-0x9e + -0x1 * 0x246f + 0x251e + 0.1999999999999993),
                _0x4d741d,
              ),
              _0x50bc5c(-(-0x65 * -0x1 + -0x1e60 + 0x1e19), _0x4d741d),
              _0x50bc5c(
                -(-0x108d + -0x1 * -0x515 + 0xb95 + 0.3999999999999986),
                _0x4d741d *
                  (0x1a5f * -0x1 + 0x1 * -0x907 + 0x1 * 0x2366 + 0.96),
              ),
              _0x50bc5c(
                -(0x1 * 0x1c13 + -0x1d77 + -0x60 * -0x4 + 0.8000000000000007),
                _0x4d741d,
              ),
              _0x50bc5c(-(0x187c + 0x2 * -0xff5 + 0x2 * 0x3bd), _0x4d741d),
              _0x50bc5c(
                -(0x1e33 + -0x3f1 * 0x4 + -0x2 * 0x736 + 0.20000000000000018),
                _0x4d741d * (0x1dcf + -0xfc4 + -0xe0b * 0x1 + 0.74),
              ),
              _0x50bc5c(
                -(0x7b6 * -0x2 + 0x465 + 0xb08 + 0.19999999999999996),
                _0x4d741d * (-0xdcd + 0x1 * 0x1f9f + -0x11d2 + 0.6),
              ),
              _0x50bc5c(
                -(-0x1 * -0x806 + 0x1e47 + -0x109 * 0x25 + 0.4),
                _0x4d741d * (-0x18bc + 0x1151 + 0x76b + 0.5),
              ),
              _0x50bc5c(
                -0x1706 + 0x1451 + -0x9 * -0x4d,
                _0x4d741d * (-0xbaa * -0x1 + 0xdbb * 0x1 + -0x24f * 0xb + 0.36),
              ),
              _0x50bc5c(-0xf30 + 0x1fd7 + -0x10a7, -0x18ce + -0xab8 + 0x2386),
            ],
            [
              0x24b4 + -0x1 * -0x3dd + -0x43 * 0x9b,
              -0x1f * 0x7a + -0xa87 + 0x194e,
              -0x262b + -0x1517 * 0x1 + 0x3b43 * 0x1,
              -0x23ec + 0x1 * 0x23db + 0x1 * 0x13,
              -0x242a + 0x1 * -0x92b + -0xe * -0x33d,
              0x5 * -0x4c7 + -0x1 * 0x15cd + -0x15 * -0x22d,
              0x64 + -0x896 + -0x1c * -0x4b,
              0x15d + -0x8e * 0x2c + 0x170c,
              -0x1f6 + -0xb * -0xc7 + 0x2 * -0x34b,
              0xc27 + 0x1 * 0x293 + 0xeb7 * -0x1,
              -0x1a90 + -0x1 * 0x1f69 + 0x39fc,
              0x1d6a + 0x124f + -0x1f * 0x18a,
              -0x7 + -0x1f * 0x3a + 0x710,
              -0x1a85 + 0x1139 * 0x1 + -0x4a8 * -0x2,
            ],
            -0xf0e + -0x202 * 0x1 + 0x1170,
          ),
          _0x18d0c6 = _0x3f35c2["mat"]["plastic"](_0x3472b1["body"], {
            roughness: 0.3,
            clearcoat: 0.8,
            clearcoatRoughness: 0.12,
          });
        _0x18d0c6["metalness"] = 0x10 * 0x1e + -0x58 * -0x30 + -0x1260 + 0.55;
        const _0xbed61e = _0x3f35c2["mat"]["plastic"](
            -0x219fe * 0x1 + 0x1 * 0x23bdde + 0x6c6e4 * -0x2,
            { roughness: 0.4, clearcoat: 0.4 },
          ),
          _0x17c63b = new _0x49be95["MeshPhysicalMaterial"]({
            color: 0x3a0c08,
            metalness: 0x0,
            roughness: 0.05,
            clearcoat: 0x1,
            emissive: new _0x49be95["Color"](
              _0x3472b1["glow"] || 0x1 * -0x13428a1 + 0x1cb766a + 0x89b * 0xc11,
            ),
            emissiveIntensity: 0.6,
          }),
          _0x5c0499 = new _0x49be95["Mesh"](_0x500f77, [
            _0xbed61e,
            _0x18d0c6,
            _0x3f35c2["mat"]["satin"](),
            _0x3f35c2["mat"]["polished"](),
            _0x17c63b,
          ]);
        _0x5c0499["castShadow"] = _0x5c0499["receiveShadow"] = !![];
        const _0x3ae7f2 = new _0x49be95["Mesh"](
          new _0x49be95["CylinderGeometry"](
            -0x1b9 * 0x6 + 0xfa9 * -0x2 + 0x29aa + 0.20000000000000018,
            -0x473 * 0x1 + -0xdb + 0x55 * 0x10 + 0.3999999999999999,
            -0x193f + -0x2 * 0xc17 + 0x316f + 0.20000000000000018,
            -0x5 * 0x4d9 + -0x1954 + 0x31b1,
          ),
          _0x3f35c2["mat"]["plastic"](
            0xa2605d + -0x16a7d9e + -0x50bd * -0x4dc,
            { roughness: 0.4 },
          ),
        );
        (_0x3ae7f2["position"]["set"](
          -_0x417939 + (0x1d5f + 0x2ad * -0x5 + -0x5 * 0x32c),
          _0x4d741d + (-0xc16 + 0x2df + 0x1 * 0x937 + 0.6),
          0x2376 + -0x2 * 0x50f + -0x1958,
        ),
          (_0x3ae7f2["castShadow"] = !![]));
        const _0x225507 = new _0x49be95["Mesh"](
          new _0x49be95["BoxGeometry"](
            0x8be + 0x42c + -0xcd0,
            -0x246 + 0x158c + -0x1345 + 0.19999999999999996,
            -0x24fa + -0x1f1e + -0x441b * -0x1 + 0.20000000000000018,
          ),
          _0x3f35c2["mat"]["polished"](),
        );
        _0x225507["position"]["set"](
          -_0x417939 + (-0x1af * 0x16 + 0x6d * 0x3e + -0x2 * -0x55f),
          -_0x4d741d - (-0x29 * -0x91 + -0xf0 + -0x32f * 0x7 + 0.4),
          0x16b3 * -0x1 + -0x2408 + -0x3abb * -0x1,
        );
        const _0x1adbfa = new _0x49be95["Group"]();
        return (
          _0x1adbfa["add"](_0x5c0499, _0x3ae7f2, _0x225507),
          (_0x1adbfa["userData"]["lens"] = _0x17c63b),
          _0x1adbfa
        );
      }));
    function _0x1af361(_0x46aa14) {
      const _0x71d4f0 = new _0x49be95["Scene"](),
        _0x73f50e = -0x6 * 0x1d4 + -0x4dd + 0xffd,
        _0x4d6ae8 = new _0x49be95["SphereGeometry"](
          _0x73f50e,
          0x189d + 0x29e * 0x1 + -0x1afb,
          0x1fa6 + 0x523 + -0x24a9,
        ),
        _0x172b90 = _0x4d6ae8["attributes"]["position"],
        _0x59f374 = [],
        _0x176c22 = new _0x49be95["Color"](
          0x10adbe * -0x5 + 0x216 * 0x2506 + -0x6 * -0x29b007,
        ),
        _0x5bd96b = new _0x49be95["Color"](
          -0x1 * 0xfe14f9 + -0xcc373 * 0xd + 0x24eb58d,
        ),
        _0x54550f = new _0x49be95["Color"](0x239e7b + -0x104376 + 0x18d633);
      for (
        let _0x41ba9e = 0xd22 + -0x1dfa * -0x1 + -0x2b1c;
        _0x41ba9e < _0x172b90["count"];
        _0x41ba9e++
      ) {
        const _0x34c154 = _0x172b90["getY"](_0x41ba9e) / _0x73f50e,
          _0x4e1131 =
            _0x34c154 > 0x1c09 + 0x69d + -0x377 * 0xa
              ? _0x5bd96b["clone"]()["lerp"](
                  _0x176c22,
                  Math["pow"](_0x34c154, -0x793 * -0x2 + 0xce + -0xff4 + 0.55),
                )
              : _0x5bd96b["clone"]()["lerp"](
                  _0x54550f,
                  Math["pow"](
                    -_0x34c154,
                    -0x1ab3 + -0x2206 + 0xc25 * 0x5 + 0.45,
                  ),
                );
        _0x59f374["push"](_0x4e1131["r"], _0x4e1131["g"], _0x4e1131["b"]);
      }
      (_0x4d6ae8["setAttribute"](
        "color",
        new _0x49be95["Float32BufferAttribute"](
          _0x59f374,
          0x3cd * 0x3 + -0x2 * -0x475 + -0x1 * 0x144e,
        ),
      ),
        _0x71d4f0["add"](
          new _0x49be95["Mesh"](
            _0x4d6ae8,
            new _0x49be95["MeshBasicMaterial"]({
              vertexColors: !![],
              side: _0x49be95["BackSide"],
            }),
          ),
        ));
      const _0xf03c73 = (
        _0x5b3aba,
        _0x43aa97,
        _0x33c4f1,
        _0x13810e,
        _0x385402,
        _0xbb5526,
        _0x5a3305,
      ) => {
        const _0x260941 = new _0x49be95["Mesh"](
          new _0x49be95["PlaneGeometry"](_0x5b3aba, _0x43aa97),
          new _0x49be95["MeshBasicMaterial"]({
            color: new _0x49be95["Color"](
              _0x5a3305 == null
                ? 0x25f * 0x319d + -0x1bfe66a + 0x24a4326
                : _0x5a3305,
            )["multiplyScalar"](_0x33c4f1),
            side: _0x49be95["DoubleSide"],
          }),
        );
        (_0x260941["position"]["set"](_0x13810e, _0x385402, _0xbb5526),
          _0x260941["lookAt"](
            -0x139f * -0x1 + -0x9ce + 0x9d1 * -0x1,
            0x20e9 + 0x2576 + -0xf * 0x4b1,
            0x5ba * 0x3 + 0x1150 + -0xa * 0x373,
          ),
          _0x71d4f0["add"](_0x260941));
      };
      (_0xf03c73(
        0x6 * -0x4fd + 0x6e2 + 0x172a,
        -0x1 * -0x211d + 0x19cb + -0x51 * 0xba,
        0x1287 + 0x1f1 + -0x1471,
        0x13ec + -0x7 * -0x1bf + -0x2025,
        -0x173e + -0x5e7 + -0x1 * -0x1d47,
        0xc62 * -0x2 + 0x15f * 0x1 + 0x176b,
      ),
        _0xf03c73(
          -0x18ff + -0x24cb + 0x1 * 0x3dd6,
          0x2587 + -0x1 * -0x943 + -0x4 * 0xbad,
          0x6bf + -0xd3c + -0x77 * -0xe,
          -(0x33 * 0x8 + -0x145 * -0x1a + -0x227c),
          -0x15ed + -0x5f3 + 0x1bea,
          -0x21b0 + -0xa2d + -0x45 * -0xa3,
          0x57 * -0x1ddb0 + 0x39 * 0x599ae + 0x2 * 0x3187f7,
        ),
        _0xf03c73(
          -0x4 * -0x700 + 0xbad + -0x27a9,
          0x1 * 0x190e + 0x27 * -0x76 + -0x6fa,
          0xb41 + 0x107 * 0x7 + -0x2a2 * 0x7 + 0.5,
          0xdc7 + -0x7bf + -0x11 * 0x59,
          0x7da * 0x4 + -0x2291 * -0x1 + -0x41f3,
          -(0x78a + 0x107 + -0x885),
          0x1 * -0xff2a59 + -0x1 * 0x74cf83 + -0x11 * -0x22a42b,
        ),
        _0xf03c73(
          0x1af * 0x11 + 0x1 * -0x19af + 0xe * -0x34,
          -0x17f8 + 0x12 * -0x223 + 0x5 * 0xc7d,
          -0x7b3 + 0x2702 + 0x4 * -0x7d3,
          0x14fb + -0x167 * -0x6 + 0x19 * -0x12d,
          0x1c8d + 0x20d4 + 0x71 * -0x8b,
          -(-0x233a + 0x1 * 0x16e3 + 0x1 * 0xc79),
        ),
        _0xf03c73(
          -0x1e08 + -0x12ac + 0x30ba,
          -0x2 * 0x50b + 0x5b1 + 0x477,
          0x2 * -0x1333 + 0xa0a + -0x1 * -0x1c5e + 0.20000000000000018,
          -0x3ca * 0x9 + 0x1a80 + 0x18 * 0x52,
          0x1449 + 0x22b6 * 0x1 + -0x36fb,
          -0x20d3 + 0x26f1 + -0x1 * 0x602,
        ),
        _0xf03c73(
          0x8e6 + -0x3e * -0x5b + -0x1ede,
          -0x25 * -0x4 + -0xc27 * 0x1 + 0xba9,
          -0x430 * 0x2 + -0x9 * -0x385 + 0x1 * -0x174d,
          -(0x20cb + -0x3b * 0x13 + -0x1c52),
          -(0x3 * -0xc45 + 0x22b4 + 0x221),
          0x1f7 + 0xd2 * 0x2b + 0x2b * -0xdd,
        ),
        _0xf03c73(
          -0x3ef * 0x7 + -0x1 * 0x24a0 + -0x1 * -0x4037,
          -0xb8e + 0x2287 + 0x11 * -0x159,
          0x1ec9 + 0x6b + -0x1f34,
          0xd50 + -0xf91 + 0x25f,
          -(0x26 * -0x4 + 0x6 * 0x206 + -0xb84),
          -0xd2f + -0x4 * 0x31 + 0xe03,
        ),
        _0xf03c73(
          0x67 * 0x48 + -0x281 * -0x6 + -0x2be0,
          0x26f3 + 0x1e31 + -0xa * 0x6e9,
          -0x1 * 0x22c4 + -0x1cbd * -0x1 + 0x607,
          0x1 * 0xaad + -0x1 * 0x23d + -0x86c,
          -(-0x1221 + -0xf * -0x21 + -0x1 * -0x1034),
          -0x3ec + 0x18ff + -0x14ed,
        ));
      const _0x4bff83 = new _0x49be95["PMREMGenerator"](_0x46aa14),
        _0x5d72e4 = _0x4bff83["fromScene"](
          _0x71d4f0,
          0x9dc + -0x1411 + 0xa35 + 0.015,
          0xeb5 + 0x7e4 + -0x1699 + 0.1,
          -0x7ad + -0x1526 + 0x1d37,
        )["texture"];
      return (_0x4bff83["dispose"](), _0x5d72e4);
    }
    return (
      (_0x3f35c2["createStage"] = function (_0x5776f7) {
        const _0x4e0870 = _0x5776f7["canvas"],
          _0x1e4435 = new _0x49be95["WebGLRenderer"]({
            canvas: _0x4e0870,
            antialias: !![],
            alpha: !![],
          });
        (_0x1e4435["setPixelRatio"](
          Math["min"](
            window["devicePixelRatio"] || 0x1 * -0x1ba7 + 0x1 * -0x1fd + 0x1da5,
            -0x1f15 + -0x1360 * 0x1 + 0x3277,
          ),
        ),
          _0x1e4435["setClearColor"](
            -0xe14 + -0x1d * 0x1 + -0x4bb * -0x3,
            -0x322 * 0x3 + -0x20b * 0x11 + 0x2c21,
          ),
          (_0x1e4435["toneMapping"] = _0x49be95["NeutralToneMapping"]),
          (_0x1e4435["toneMappingExposure"] =
            _0x5776f7["exposure"] || -0xbb7 * 0x1 + -0x1cf9 * -0x1 + -0x1141),
          (_0x1e4435["shadowMap"]["enabled"] = !![]),
          (_0x1e4435["shadowMap"]["type"] = _0x49be95["PCFShadowMap"]),
          (_0x3f35c2["aniso"] =
            _0x1e4435["capabilities"]["getMaxAnisotropy"]()));
        const _0x2c9f45 = new _0x49be95["Scene"](),
          _0x4900e0 = new _0x49be95["PerspectiveCamera"](
            _0x5776f7["fov"] || -0x1cf9 + 0x24cb + -0x7b6 * 0x1,
            -0x856 + 0xfb7 + -0x760,
            _0x5776f7["near"] || -0xf9f + -0x2 * -0x12f2 + 0x8b * -0x29,
            _0x5776f7["far"] || -0x17bc * 0x1 + -0x1ebf * 0x1 + 0x4a03,
          );
        ((_0x2c9f45["environment"] = _0x1af361(_0x1e4435)),
          (_0x2c9f45["environmentIntensity"] =
            _0x5776f7["envIntensity"] != null
              ? _0x5776f7["envIntensity"]
              : -0x1a7d + -0x2d * 0xca + -0x200 * -0x1f));
        const _0x33c882 = _0x5776f7["shadow"] || {},
          _0x434e75 = new _0x49be95["DirectionalLight"](
            -0x5b * -0x3dc78 + 0x1318bff + -0x4478 * 0x5db,
            _0x33c882["intensity"] != null
              ? _0x33c882["intensity"]
              : 0x407 + 0x14c8 + -0x18ce + 0.3500000000000001,
          );
        (_0x434e75["position"]["fromArray"](
          _0x33c882["keyPos"] || [
            -(-0x23d9 + 0x3 * 0x76d + 0xdd8),
            0x1355 + 0x1ef * 0x11 + -0x338a,
            -0x6cd + -0x9b8 + 0x10f3,
          ],
        ),
          _0x434e75["target"]["position"]["fromArray"](
            _0x33c882["target"] || [
              0xa1f * 0x1 + 0x1 * -0x1561 + 0xb42,
              0x1 * -0x2563 + -0x52 * -0x8 + 0x22d3,
              0x5 * 0x63d + -0x2685 + 0x754,
            ],
          ),
          (_0x434e75["castShadow"] = !![]),
          _0x434e75["shadow"]["mapSize"]["set"](
            0x1 * -0xfc2 + 0x3 * -0x97a + 0x14 * 0x29c,
            0x1711 * 0x1 + -0xa80 + -0x1 * 0x491,
          ));
        const _0x444cfe =
          _0x33c882["size"] || -0x2 * 0xa14 + 0x25b9 + -0x1 * 0x110f;
        ((_0x434e75["shadow"]["camera"]["left"] = -_0x444cfe),
          (_0x434e75["shadow"]["camera"]["right"] = _0x444cfe),
          (_0x434e75["shadow"]["camera"]["top"] = _0x444cfe),
          (_0x434e75["shadow"]["camera"]["bottom"] = -_0x444cfe),
          (_0x434e75["shadow"]["camera"]["near"] =
            0x3 * 0x7a5 + -0x4d * 0x64 + 0x72f),
          (_0x434e75["shadow"]["camera"]["far"] =
            _0x33c882["far"] || -0xd45 + -0x1189 + -0x2 * -0x1093),
          (_0x434e75["shadow"]["radius"] = -0x18dc + -0x168 + 0x1a49),
          (_0x434e75["shadow"]["bias"] = -(
            -0x25fd +
            -0x1 * 0x55b +
            0x2b58 +
            0.0003
          )),
          (_0x434e75["shadow"]["normalBias"] =
            _0x33c882["normalBias"] != null
              ? _0x33c882["normalBias"]
              : 0x42 * -0x49 + -0x330 + 0x2 * 0xb01 + 0.12),
          _0x2c9f45["add"](_0x434e75, _0x434e75["target"]));
        const _0x511b2c =
            _0x33c882["groundY"] != null
              ? _0x33c882["groundY"]
              : -(-0x35 * 0x86 + 0x12d3 + -0x30b * -0x3),
          _0x35574f = new _0x49be95["Mesh"](
            new _0x49be95["PlaneGeometry"](
              0x1 * 0x1f9d + -0x9bf + -0x63e,
              -0x217 * -0xb + -0x1 * -0xa4b + -0x11a8,
            ),
            new _0x49be95["ShadowMaterial"]({
              opacity:
                _0x33c882["opacity"] != null
                  ? _0x33c882["opacity"]
                  : 0x1900 + -0x1 * -0x1f76 + -0x3876 + 0.16,
            }),
          );
        ((_0x35574f["rotation"]["x"] =
          -Math["PI"] / (0x12ba + -0x2f * -0x85 + -0x4cb * 0x9)),
          (_0x35574f["position"]["y"] = _0x511b2c),
          (_0x35574f["receiveShadow"] = !![]),
          _0x2c9f45["add"](_0x35574f));
        const _0x20972b = {
          renderer: _0x1e4435,
          scene: _0x2c9f45,
          camera: _0x4900e0,
          key: _0x434e75,
          groundY: _0x511b2c,
          current: "overview",
        };
        _0x20972b["addBlob"] = function (
          _0x5cbcc6,
          _0x38612c,
          _0x5f03db,
          _0x39bc7f,
          _0x53facb,
        ) {
          const _0x2a9dd1 = new _0x49be95["Mesh"](
            new _0x49be95["PlaneGeometry"](_0x5f03db, _0x39bc7f),
            new _0x49be95["MeshBasicMaterial"]({
              map: _0x3f35c2["tex"]["blob"](),
              transparent: !![],
              depthWrite: ![],
              opacity:
                _0x53facb == null
                  ? 0x26e6 + -0x8 * 0x3b + 0x132 * -0x1f + 0.55
                  : _0x53facb,
              color: 0x18202a,
            }),
          );
          return (
            (_0x2a9dd1["rotation"]["x"] =
              -Math["PI"] / (-0x9d4 + -0x1401 * 0x1 + 0x1 * 0x1dd7)),
            _0x2a9dd1["position"]["set"](
              _0x5cbcc6,
              _0x511b2c + (0x115 * -0x17 + -0x1aa0 + -0x1 * -0x3383 + 0.05),
              _0x38612c,
            ),
            _0x2c9f45["add"](_0x2a9dd1),
            _0x2a9dd1
          );
        };
        const _0x16a622 = {
            target: new _0x49be95["Vector3"](),
            r: 0xc8,
            theta: 0x0,
            phi: 1.3,
          },
          _0x4b03b9 = {
            target: new _0x49be95["Vector3"](),
            r: 0xc8,
            theta: 0x0,
            phi: 1.3,
          },
          _0x5b7949 =
            window["matchMedia"] &&
            window["matchMedia"]("(prefers-reduced-motion:\x20reduce)")[
              "matches"
            ],
          _0x4bd6f4 = _0x5776f7["views"],
          _0x2f804b =
            _0x5776f7["rMin"] || -0x35 * -0xad + -0x43 * 0x86 + 0xa1 * -0x1,
          _0x1dabb7 =
            _0x5776f7["rMax"] || 0x1 * -0x169f + -0x2b * 0xad + 0x2 * 0x1cf7;
        _0x20972b["setView"] = function (_0x5c2ff1, _0x58d489) {
          const _0x244a5e = _0x4bd6f4[_0x5c2ff1];
          if (!_0x244a5e) return;
          _0x20972b["current"] = _0x5c2ff1;
          const _0x257ceb =
            typeof _0x244a5e["target"] === "function"
              ? _0x244a5e["target"]()
              : _0x244a5e["target"];
          _0x4b03b9["target"]["set"](
            _0x257ceb[0x22b6 + 0xef * 0x6 + -0x1 * 0x2850],
            _0x257ceb[0x1 * 0x597 + -0x14 * 0x5f + 0x1d6],
            _0x257ceb[0x1b7 * 0x5 + -0x18bf + 0x1 * 0x102e],
          );
          const _0x578db5 = Math["max"](
            -0x1 * -0x1fcd + -0x1217 + -0xdb5,
            (_0x5776f7["fitAspect"] ||
              -0x5 * 0x2bb + 0x65f * -0x3 + 0x20c5 + 0.44999999999999996) /
              _0x4900e0["aspect"],
          );
          _0x4b03b9["r"] =
            _0x244a5e["r"] *
            Math["pow"](
              _0x578db5,
              _0x244a5e["fitPower"] != null
                ? _0x244a5e["fitPower"]
                : 0x309 + 0x423 + 0x1 * -0x72b,
            );
          if (_0x4900e0["aspect"] < -0x1b * -0xaf + -0x1924 + 0x6af + 0.8)
            _0x4b03b9["target"]["y"] -=
              _0x4b03b9["r"] *
              (_0x5776f7["mobileLift"] != null
                ? _0x5776f7["mobileLift"]
                : -0x605 + 0x1f33 + -0x24a * 0xb + 0.05);
          ((_0x4b03b9["theta"] = _0x244a5e["theta"]),
            (_0x4b03b9["phi"] = _0x244a5e["phi"]),
            (_0x58d489 || _0x5b7949) &&
              (_0x16a622["target"]["copy"](_0x4b03b9["target"]),
              (_0x16a622["r"] = _0x4b03b9["r"]),
              (_0x16a622["theta"] = _0x4b03b9["theta"]),
              (_0x16a622["phi"] = _0x4b03b9["phi"])),
            document["querySelectorAll"](".views\x20[data-view]")["forEach"](
              (_0x459ada) =>
                _0x459ada["classList"]["toggle"](
                  "on",
                  _0x459ada["dataset"]["view"] === _0x5c2ff1,
                ),
            ));
        };
        function _0x39f571() {
          const _0x125d41 = _0x5b7949
            ? -0x1 * 0x1fd3 + -0x3a7 * 0x5 + 0x1 * 0x3217
            : -0x2474 + -0x184 + -0x3cc * -0xa + 0.14;
          (_0x16a622["target"]["lerp"](_0x4b03b9["target"], _0x125d41),
            (_0x16a622["r"] += (_0x4b03b9["r"] - _0x16a622["r"]) * _0x125d41),
            (_0x16a622["theta"] +=
              (_0x4b03b9["theta"] - _0x16a622["theta"]) * _0x125d41),
            (_0x16a622["phi"] +=
              (_0x4b03b9["phi"] - _0x16a622["phi"]) * _0x125d41));
          const _0x11bcad = Math["sin"](_0x16a622["phi"]);
          (_0x4900e0["position"]["set"](
            _0x16a622["target"]["x"] +
              _0x16a622["r"] * _0x11bcad * Math["sin"](_0x16a622["theta"]),
            _0x16a622["target"]["y"] +
              _0x16a622["r"] * Math["cos"](_0x16a622["phi"]),
            _0x16a622["target"]["z"] +
              _0x16a622["r"] * _0x11bcad * Math["cos"](_0x16a622["theta"]),
          ),
            _0x4900e0["lookAt"](_0x16a622["target"]));
        }
        _0x20972b["worldPerPixel"] = function (_0x591db5) {
          const _0x3914b8 = _0x4900e0["position"]["distanceTo"](
            _0x591db5 || _0x16a622["target"],
          );
          return (
            ((0x1760 + -0x15 * -0x15 + 0x1 * -0x1917) *
              _0x3914b8 *
              Math["tan"](
                (_0x4900e0["fov"] * Math["PI"]) /
                  (0x197d + -0xfe * -0x10 + -0x27f5),
              )) /
            Math["max"](0x850 + 0x89a + -0x10e9, _0x4e0870["clientHeight"])
          );
        };
        const _0x29c2a1 = [];
        _0x20972b["addHandle"] = function (_0x551106, _0x1d4eb0) {
          return (
            (_0x1d4eb0["objects"] = _0x551106),
            _0x29c2a1["push"](_0x1d4eb0),
            _0x1d4eb0
          );
        };
        const _0x2e29cf = new _0x49be95["Raycaster"](),
          _0x23271c = new _0x49be95["Vector2"]();
        function _0xcf0bc2(_0x2fae5c) {
          if (!_0x29c2a1["length"]) return null;
          const _0x8d83a0 = _0x4e0870["getBoundingClientRect"]();
          (_0x23271c["set"](
            ((_0x2fae5c["clientX"] - _0x8d83a0["left"]) / _0x8d83a0["width"]) *
              (-0xb37 + -0x1 * -0x9a2 + 0x197) -
              (-0x7 * -0x427 + 0x1 * 0x2299 + -0x3fa9),
            -((_0x2fae5c["clientY"] - _0x8d83a0["top"]) / _0x8d83a0["height"]) *
              (-0x3 * 0xa54 + -0x1fd1 + -0x8f9 * -0x7) +
              (0x928 + -0x611 * -0x3 + -0x1b5a),
          ),
            _0x2e29cf["setFromCamera"](_0x23271c, _0x4900e0));
          let _0x2e234b = null;
          for (const _0x42d49d of _0x29c2a1) {
            if (_0x42d49d["enabled"] === ![]) continue;
            const _0xfb103b = _0x2e29cf["intersectObjects"](
              _0x42d49d["objects"],
              !![],
            )[0xdf7 + 0x1 * 0x1a56 + 0x21f * -0x13];
            if (
              _0xfb103b &&
              (!_0x2e234b ||
                _0xfb103b["distance"] < _0x2e234b["hit"]["distance"])
            )
              _0x2e234b = { h: _0x42d49d, hit: _0xfb103b };
          }
          return _0x2e234b;
        }
        const _0x41942d = new Map();
        let _0x1c33c5 = null;
        (_0x4e0870["addEventListener"]("contextmenu", (_0xaa488f) =>
          _0xaa488f["preventDefault"](),
        ),
          _0x4e0870["addEventListener"]("pointerdown", (_0xc5d516) => {
            (_0x4e0870["setPointerCapture"](_0xc5d516["pointerId"]),
              _0x41942d["set"](_0xc5d516["pointerId"], {
                x: _0xc5d516["clientX"],
                y: _0xc5d516["clientY"],
              }));
            if (_0x41942d["size"] === -0xa25 + 0xa9 + -0x5a * -0x1b) {
              const _0xa9570b = Array["from"](_0x41942d["values"]());
              _0x1c33c5 = {
                mode: "pinch",
                d: Math["hypot"](
                  _0xa9570b[-0x1e9d + -0x1 * 0x258a + -0x1 * -0x4427]["x"] -
                    _0xa9570b[-0x221d + 0x19 * 0x179 + -0x2b3]["x"],
                  _0xa9570b[0x1853 + 0x1 * -0x925 + -0x1 * 0xf2e]["y"] -
                    _0xa9570b[0x29 * 0x13 + 0x18e7 + 0x17 * -0x137]["y"],
                ),
              };
              return;
            }
            const _0x9c46f3 = _0xcf0bc2(_0xc5d516);
            if (_0x9c46f3) {
              _0x1c33c5 = {
                mode: "handle",
                h: _0x9c46f3["h"],
                hit: _0x9c46f3["hit"],
                x: _0xc5d516["clientX"],
                y: _0xc5d516["clientY"],
                moved: 0x0,
              };
              if (_0x9c46f3["h"]["onDown"])
                _0x9c46f3["h"]["onDown"](_0xc5d516, _0x9c46f3["hit"]);
            } else
              _0x1c33c5 = {
                mode:
                  _0xc5d516["button"] ===
                    -0x2293 + -0x9f8 * -0x1 + 0x189d * 0x1 ||
                  _0xc5d516["shiftKey"]
                    ? "pan"
                    : "orbit",
                x: _0xc5d516["clientX"],
                y: _0xc5d516["clientY"],
              };
            _0x4e0870["classList"]["add"]("dragging");
          }));
        let _0x2b2ab1 = ![],
          _0x2f42f8 = null;
        _0x4e0870["addEventListener"]("pointermove", (_0x46a083) => {
          if (_0x41942d["has"](_0x46a083["pointerId"]))
            _0x41942d["set"](_0x46a083["pointerId"], {
              x: _0x46a083["clientX"],
              y: _0x46a083["clientY"],
            });
          if (!_0x1c33c5) {
            _0x2f42f8 = _0x46a083;
            !_0x2b2ab1 &&
              ((_0x2b2ab1 = !![]),
              requestAnimationFrame(() => {
                _0x2b2ab1 = ![];
                const _0x57527e = _0x2f42f8 && _0xcf0bc2(_0x2f42f8);
                _0x4e0870["style"]["cursor"] = _0x57527e
                  ? _0x57527e["h"]["cursor"] || "pointer"
                  : "";
              }));
            return;
          }
          if (_0x1c33c5["mode"] === "pinch") {
            if (_0x41942d["size"] < -0x2a0 + -0x13 * 0xd3 + 0x124b) return;
            const _0x386d63 = Array["from"](_0x41942d["values"]()),
              _0x5d5151 = Math["hypot"](
                _0x386d63[-0x644 + 0x899 * -0x2 + 0x1776]["x"] -
                  _0x386d63[-0x565 * -0x1 + -0x3 * 0x3e6 + -0x64e * -0x1]["x"],
                _0x386d63[-0xe1 * 0x27 + 0x1 * -0xcc7 + 0x2f0e]["y"] -
                  _0x386d63[-0x4f9 * 0x1 + -0x2a * -0x7 + 0x46 * 0xe]["y"],
              );
            ((_0x4b03b9["r"] = Math["min"](
              _0x1dabb7,
              Math["max"](
                _0x2f804b,
                _0x4b03b9["r"] * (_0x1c33c5["d"] / _0x5d5151),
              ),
            )),
              (_0x1c33c5["d"] = _0x5d5151));
            return;
          }
          const _0x3cc4d7 = _0x46a083["clientX"] - _0x1c33c5["x"],
            _0x34f4ed = _0x46a083["clientY"] - _0x1c33c5["y"];
          ((_0x1c33c5["x"] = _0x46a083["clientX"]),
            (_0x1c33c5["y"] = _0x46a083["clientY"]));
          if (_0x1c33c5["mode"] === "handle") {
            _0x1c33c5["moved"] +=
              Math["abs"](_0x3cc4d7) + Math["abs"](_0x34f4ed);
            if (
              _0x1c33c5["h"]["onDrag"] &&
              _0x1c33c5["moved"] > 0xeee + 0x982 * -0x2 + 0x1 * 0x419
            )
              _0x1c33c5["h"]["onDrag"](
                _0x3cc4d7,
                _0x34f4ed,
                _0x46a083,
                _0x1c33c5["hit"],
              );
          } else {
            if (_0x1c33c5["mode"] === "orbit")
              ((_0x4b03b9["theta"] -=
                _0x3cc4d7 * (0x128 + 0x1eb * 0x5 + -0xabf + 0.0065)),
                (_0x4b03b9["phi"] = Math["min"](
                  Math["PI"] -
                    (0xe25 * 0x1 + -0x2a1 * 0x9 + -0x1 * -0x984 + 0.12),
                  Math["max"](
                    -0x1ccf + 0x1b6f + 0x20 * 0xb + 0.12,
                    _0x4b03b9["phi"] -
                      _0x34f4ed *
                        (0x40c * 0x5 + 0x2223 + -0x365f * 0x1 + 0.0065),
                  ),
                )));
            else {
              const _0xf6d554 = _0x20972b["worldPerPixel"](),
                _0x58a3b6 = new _0x49be95["Vector3"]()["setFromMatrixColumn"](
                  _0x4900e0["matrix"],
                  -0xf98 + -0x8c2 + 0x185a,
                ),
                _0x3b286a = new _0x49be95["Vector3"]()["setFromMatrixColumn"](
                  _0x4900e0["matrix"],
                  -0x1ece + 0x3 * -0x89b + 0xe28 * 0x4,
                );
              _0x4b03b9["target"]
                ["addScaledVector"](_0x58a3b6, -_0x3cc4d7 * _0xf6d554)
                ["addScaledVector"](_0x3b286a, _0x34f4ed * _0xf6d554);
            }
          }
        });
        const _0x1524d2 = (_0x5084bd) => {
          if (_0x1c33c5 && _0x1c33c5["mode"] === "handle") {
            if (
              _0x1c33c5["moved"] <= -0x18d7 * 0x1 + -0x1ad * 0x6 + 0x22e8 &&
              _0x1c33c5["h"]["onClick"]
            )
              _0x1c33c5["h"]["onClick"](_0x5084bd, _0x1c33c5["hit"]);
            if (_0x1c33c5["h"]["onUp"])
              _0x1c33c5["h"]["onUp"](_0x5084bd, _0x1c33c5["hit"]);
          }
          (_0x41942d["delete"](_0x5084bd["pointerId"]),
            _0x41942d["size"] === -0x116f + -0x15a * 0x17 + -0x3085 * -0x1 &&
              ((_0x1c33c5 = null),
              _0x4e0870["classList"]["remove"]("dragging")));
        };
        (_0x4e0870["addEventListener"]("pointerup", _0x1524d2),
          _0x4e0870["addEventListener"]("pointercancel", _0x1524d2),
          _0x4e0870["addEventListener"](
            "wheel",
            (_0x5048c7) => {
              (_0x5048c7["preventDefault"](),
                (_0x4b03b9["r"] = Math["min"](
                  _0x1dabb7,
                  Math["max"](
                    _0x2f804b,
                    _0x4b03b9["r"] *
                      Math["exp"](
                        _0x5048c7["deltaY"] *
                          (-0x1b87 + 0xb7 + -0xd * -0x210 + 0.0012),
                      ),
                  ),
                )));
            },
            { passive: ![] },
          ));
        const _0x5134b4 = document["getElementById"]("tags");
        let _0x324062 = [],
          _0x23376a = [],
          _0x11e909 = ![];
        ((_0x20972b["setTags"] = function (_0x1930af) {
          _0x324062 = _0x1930af;
          if (!_0x5134b4) return;
          ((_0x5134b4["innerHTML"] = ""),
            (_0x23376a = _0x1930af["map"]((_0x584428) => {
              const _0x36b272 = document["createElement"]("div");
              _0x36b272["className"] = "tag";
              const _0x42518f = document["createElement"]("b");
              return (
                (_0x42518f["textContent"] = _0x584428["name"]),
                _0x36b272["appendChild"](_0x42518f),
                _0x36b272["appendChild"](document["createElement"]("i")),
                _0x36b272["appendChild"](document["createElement"]("u")),
                _0x5134b4["appendChild"](_0x36b272),
                _0x36b272
              );
            })));
        }),
          (_0x20972b["showTags"] = function (_0x449412) {
            _0x11e909 = _0x449412;
            if (_0x5134b4) _0x5134b4["classList"]["toggle"]("show", _0x449412);
          }));
        const _0x2201a5 = new _0x49be95["Vector3"]();
        function _0x5b520f() {
          if (!_0x11e909) return;
          const _0x1ba8e3 = _0x4e0870["clientWidth"],
            _0x28a7c5 = _0x4e0870["clientHeight"];
          _0x324062["forEach"]((_0x432f8d, _0x5794ff) => {
            _0x2201a5["fromArray"](_0x432f8d["at"]())["project"](_0x4900e0);
            const _0x234c8e = _0x23376a[_0x5794ff];
            if (_0x2201a5["z"] > -0xfbd + 0xa54 * 0x3 + -0xf3e) {
              _0x234c8e["style"]["display"] = "none";
              return;
            }
            ((_0x234c8e["style"]["display"] = ""),
              (_0x234c8e["style"]["transform"] =
                "translate(" +
                (_0x2201a5["x"] * (-0x45 * 0x33 + 0x1d * 0xbe + -0x7c7 + 0.5) +
                  (0x116f + -0x17e3 * -0x1 + -0x2952 + 0.5)) *
                  _0x1ba8e3 +
                "px,\x20" +
                (-_0x2201a5["y"] * (0x99e + -0x26 * 0x67 + 0x5ac + 0.5) +
                  (0x1ef4 + 0x484 + -0x2378 + 0.5)) *
                  _0x28a7c5 +
                "px)\x20translate(-50%,\x20-100%)"));
          });
        }
        const _0x34d74b = document["querySelector"](".panel");
        function _0x2f1afc() {
          const _0x2f9e8f = window["innerWidth"],
            _0x380410 = window["innerHeight"];
          (_0x1e4435["setSize"](_0x2f9e8f, _0x380410, ![]),
            (_0x4900e0["aspect"] = _0x2f9e8f / _0x380410),
            _0x4900e0["updateProjectionMatrix"]());
          if (_0x34d74b)
            document["documentElement"]["style"]["setProperty"](
              "--panel-h",
              _0x34d74b["offsetHeight"] + "px",
            );
        }
        (window["addEventListener"]("resize", () => {
          (_0x2f1afc(), _0x20972b["setView"](_0x20972b["current"]));
        }),
          _0x2f1afc());
        _0x34d74b &&
          window["ResizeObserver"] &&
          new ResizeObserver(() =>
            document["documentElement"]["style"]["setProperty"](
              "--panel-h",
              _0x34d74b["offsetHeight"] + "px",
            ),
          )["observe"](_0x34d74b);
        document["querySelectorAll"](".views\x20[data-view]")["forEach"](
          (_0x407426) =>
            _0x407426["addEventListener"]("click", () =>
              _0x20972b["setView"](_0x407426["dataset"]["view"]),
            ),
        );
        const _0xc738e6 = [];
        return (
          (_0x20972b["onFrame"] = function (_0x275cee) {
            _0xc738e6["push"](_0x275cee);
          }),
          (_0x20972b["resize"] = _0x2f1afc),
          (_0x20972b["start"] = function (_0x34830c) {
            const _0x2a8360 = new URLSearchParams(location["search"]),
              _0x1f42cd = _0x2a8360["get"]("view");
            _0x20972b["setView"](
              _0x4bd6f4[_0x1f42cd] ? _0x1f42cd : _0x34830c || "overview",
              !![],
            );
            let _0x404d97 = performance["now"]();
            function _0x47c8aa(_0x110630) {
              const _0x23dea6 = Math["min"](
                0x168a * -0x1 + -0x7 * 0x4f4 + 0x3936 + 0.05,
                Math["max"](
                  0x176d + -0x1f94 + 0x827 * 0x1,
                  (_0x110630 - _0x404d97) /
                    (0x202 * 0x2 + -0x7d8 * -0x2 + 0x544 * -0x3),
                ),
              );
              _0x404d97 = _0x110630;
              for (const _0x107f17 of _0xc738e6)
                _0x107f17(_0x23dea6, _0x110630);
              (_0x39f571(),
                _0x1e4435["render"](_0x2c9f45, _0x4900e0),
                _0x5b520f(),
                requestAnimationFrame(_0x47c8aa));
            }
            requestAnimationFrame(_0x47c8aa);
          }),
          (_0x20972b["reduceMotion"] = _0x5b7949),
          _0x20972b
        );
      }),
      (_0x3f35c2["readingCard"] = function (_0x44d019) {
        const _0x38f619 = document["getElementById"]("revealBtn"),
          _0x90bcca = document["getElementById"]("readout"),
          _0x4c0b87 = document["getElementById"]("formula"),
          _0x729264 = _0x4c0b87 ? _0x4c0b87["textContent"] : "";
        let _0x1335ba = ![];
        function _0x256a72() {
          const _0x38b007 = _0x44d019();
          if (!_0x1335ba) {
            ((_0x90bcca["innerHTML"] =
              "?\x20<small>" + _0x38b007["unit"] + "</small>"),
              (_0x4c0b87["textContent"] = _0x38b007["hint"] || _0x729264));
            return;
          }
          ((_0x90bcca["innerHTML"] =
            _0x38b007["value"] +
            "\x20<small>" +
            _0x38b007["unit"] +
            "</small>"),
            (_0x4c0b87["textContent"] = _0x38b007["formula"]));
        }
        const _0x21cc84 = _0x38f619["dataset"]["show"] || "显示读数",
          _0x3d8a8e = _0x38f619["dataset"]["hide"] || "隐藏读数";
        function _0x55a223(_0x581c77) {
          ((_0x1335ba = _0x581c77),
            (_0x38f619["textContent"] = _0x1335ba ? _0x3d8a8e : _0x21cc84),
            _0x38f619["setAttribute"]("aria-pressed", String(_0x1335ba)),
            _0x256a72());
        }
        return (
          _0x38f619["addEventListener"]("click", () => _0x55a223(!_0x1335ba)),
          {
            update: _0x256a72,
            hide: () => _0x55a223(![]),
            isShown: () => _0x1335ba,
          }
        );
      }),
      (_0x3f35c2["bindSeg"] = function (_0x2397cd, _0x3bdce1) {
        const _0xc0feca = document["querySelector"](
          "[data-seg=\x22" + _0x2397cd + "\x22]",
        );
        if (!_0xc0feca) return { set: () => {} };
        const _0x146851 = Array["from"](
          _0xc0feca["querySelectorAll"]("button[data-v]"),
        );
        function _0x10292b(_0x2af196, _0x5bfcc0) {
          _0x146851["forEach"]((_0x26400d) => {
            const _0x3a06b9 = _0x26400d["dataset"]["v"] === String(_0x2af196);
            (_0x26400d["classList"]["toggle"]("on", _0x3a06b9),
              _0x26400d["setAttribute"]("aria-pressed", String(_0x3a06b9)));
          });
          if (!_0x5bfcc0) _0x3bdce1(_0x2af196);
        }
        return (
          _0x146851["forEach"]((_0x4dd54e) =>
            _0x4dd54e["addEventListener"]("click", () =>
              _0x10292b(_0x4dd54e["dataset"]["v"]),
            ),
          ),
          { set: _0x10292b }
        );
      }),
      (_0x3f35c2["bindTagButton"] = function (_0x31f04e) {
        const _0x2cd2d5 = document["getElementById"]("tagBtn");
        if (!_0x2cd2d5) return;
        let _0x5e1785 = ![];
        _0x2cd2d5["addEventListener"]("click", () => {
          ((_0x5e1785 = !_0x5e1785),
            _0x2cd2d5["setAttribute"]("aria-pressed", String(_0x5e1785)),
            _0x31f04e["showTags"](_0x5e1785));
        });
      }),
      _0x3f35c2
    );
  }
  _0xfb24d5["TPInstrumentKit"] = _0x305528;
})(window);
