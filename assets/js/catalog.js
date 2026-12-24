(function () {
  "use strict";
  var _0x2fa76f = document["querySelector"](".nav-toggle"),
    _0x33878d = document["getElementById"]("mobileMenu");
  if (_0x2fa76f && _0x33878d) {
    var _0x2aaf65 = function (_0x1e39ab) {
      var _0x1f5786 =
        !_0x1e39ab && _0x33878d["contains"](document["activeElement"]);
      ((_0x33878d["hidden"] = !_0x1e39ab),
        _0x2fa76f["setAttribute"](
          "aria-expanded",
          _0x1e39ab ? "true" : "false",
        ),
        _0x2fa76f["setAttribute"](
          "aria-label",
          _0x1e39ab ? "关闭菜单" : "打开菜单",
        ));
      if (_0x1f5786) _0x2fa76f["focus"]();
    };
    (_0x2fa76f["addEventListener"]("click", function () {
      _0x2aaf65(_0x33878d["hidden"]);
    }),
      _0x33878d["addEventListener"]("click", function (_0x54ebf6) {
        if (_0x54ebf6["target"]["closest"]("a")) _0x2aaf65(![]);
      }),
      document["addEventListener"]("keydown", function (_0x5a32c7) {
        _0x5a32c7["key"] === "Escape" &&
          !_0x33878d["hidden"] &&
          (_0x2aaf65(![]), _0x2fa76f["focus"]());
      }),
      document["addEventListener"]("click", function (_0x122258) {
        if (_0x33878d["hidden"]) return;
        if (
          !_0x33878d["contains"](_0x122258["target"]) &&
          !_0x2fa76f["contains"](_0x122258["target"])
        )
          _0x2aaf65(![]);
      }),
      window["addEventListener"]("resize", function () {
        if (
          window["innerWidth"] >= 0x24c6 + 0x193 * 0xb + 0x3217 * -0x1 &&
          !_0x33878d["hidden"]
        )
          _0x2aaf65(![]);
      }));
  }
  var _0x4f4b3a = document["getElementById"]("cardGrid");
  if (!_0x4f4b3a) return;
  var _0x24bb95 = Array["prototype"]["slice"]["call"](
    _0x4f4b3a["querySelectorAll"](".card"),
  );
  if (!_0x24bb95["length"]) return;
  var _0x14ee1a = document["getElementById"]("filterBar"),
    _0x3f7ea5 = _0x14ee1a && _0x14ee1a["querySelector"](".filter-row.primary"),
    _0x1d8d22 =
      _0x14ee1a && _0x14ee1a["querySelector"](".filter-row.secondary"),
    _0x449f96 = _0x14ee1a && _0x14ee1a["querySelector"](".sub-select"),
    _0x54c552 = document["getElementById"]("searchBox"),
    _0x39ef5a = document["querySelector"](".search-box\x20.clear"),
    _0x36dde6 = document["getElementById"]("mainTitle"),
    _0x831ff1 = document["getElementById"]("breadcrumb"),
    _0x4d520d = document["getElementById"]("statCount"),
    _0x14771c = document["getElementById"]("emptyState"),
    _0xa4a48e = (_0x4f4b3a["getAttribute"]("data-page-name") ||
      document["title"]["split"]("\x20-\x20")[
        -0x519 + 0x2 * 0x56e + 0x1 * -0x5c3
      ] ||
      "目录")["trim"](),
    _0x198c64 = [],
    _0x1c0d13 = {},
    _0x4a7f42 = {},
    _0x53e19e = {};
  _0x24bb95["forEach"](function (_0xa50518) {
    var _0x5837ce = _0xa50518["getAttribute"]("data-cat") || "",
      _0x53ea13 = _0xa50518["getAttribute"]("data-sub") || "";
    _0x5837ce &&
      _0x198c64["indexOf"](_0x5837ce) <
        -0x3 * -0xb5d + 0x1 * -0x8e1 + -0xc9b * 0x2 &&
      (_0x198c64["push"](_0x5837ce), (_0x1c0d13[_0x5837ce] = []));
    _0x4a7f42[_0x5837ce] =
      (_0x4a7f42[_0x5837ce] || 0x1 * 0x18be + 0x1661 * -0x1 + -0xb * 0x37) +
      (0x12a + -0x53 * 0x26 + 0xb29);
    if (_0x5837ce && _0x53ea13) {
      if (
        _0x1c0d13[_0x5837ce]["indexOf"](_0x53ea13) <
        0x1f24 + 0x2265 + -0x13 * 0x373
      )
        _0x1c0d13[_0x5837ce]["push"](_0x53ea13);
      _0x53e19e[_0x5837ce + "|" + _0x53ea13] =
        (_0x53e19e[_0x5837ce + "|" + _0x53ea13] ||
          -0x236f * 0x1 + 0x8c5 + 0x1aaa) +
        (-0x2199 + -0x8 * 0x152 + 0x2c2a);
    }
  });
  var _0x141176 =
      Object["keys"](_0x53e19e)["length"] > -0x847 + 0x1a12 * -0x1 + 0x2259,
    _0x1bf26f = { cat: "", sub: "", q: "" },
    _0x5f48a3 = document["body"]["getAttribute"]("data-layout") === "grouped",
    _0x5edead = _0x5f48a3 && _0x141176,
    _0x1b1238 = {},
    _0x597f13 = [];
  function _0x19889d(_0x2566fe, _0x48361e) {
    return _0x5edead ? _0x2566fe + "|" + (_0x48361e || "") : _0x2566fe;
  }
  var _0x114aef = document["getElementById"]("recentBar"),
    _0x5babdd = _0x114aef && _0x114aef["querySelector"](".recent-list"),
    _0x3e234a =
      "tp-recent-" +
      (_0x4f4b3a["getAttribute"]("data-recent-key") || _0xa4a48e),
    _0x21f543 = 0x1b80 + -0x1931 * 0x1 + 0xc5 * -0x3;
  function _0x3813d9(_0x32f70e) {
    return String(_0x32f70e)["replace"](/[^\w\u4e00-\u9fa5]+/g, "-");
  }
  function _0x5ec09f() {
    var _0x1ec5ea = document["createDocumentFragment"]();
    (_0x24bb95["forEach"](function (_0x3c1336) {
      var _0x32f50b = _0x3c1336["getAttribute"]("data-cat") || "",
        _0x5543ef = _0x3c1336["getAttribute"]("data-sub") || "",
        _0xc889e2 = _0x19889d(_0x32f50b, _0x5543ef),
        _0x2bd5c3 = _0x1b1238[_0xc889e2];
      (!_0x2bd5c3 &&
        ((_0x2bd5c3 = document["createElement"]("section")),
        (_0x2bd5c3["className"] = "cat-section"),
        (_0x2bd5c3["id"] =
          "cat-" +
          _0x3813d9(
            _0x5edead ? _0x32f50b + "-" + (_0x5543ef || "其他") : _0x32f50b,
          )),
        _0x2bd5c3["setAttribute"]("data-cat", _0x32f50b),
        _0x2bd5c3["setAttribute"]("data-sub", _0x5543ef),
        (_0x2bd5c3["innerHTML"] =
          "<h2\x20class=\x22cat-head\x22><span\x20class=\x22cat-prefix\x22></span><span\x20class=\x22cat-name\x22></span><span\x20class=\x22n\x22></span></h2><div\x20class=\x22cat-list\x22></div>"),
        (_0x2bd5c3["querySelector"](".cat-prefix")["textContent"] = _0x5edead
          ? _0x32f50b + "\x20·\x20"
          : ""),
        (_0x2bd5c3["querySelector"](".cat-name")["textContent"] = _0x5edead
          ? _0x5543ef || "其他"
          : _0x32f50b),
        (_0x1b1238[_0xc889e2] = _0x2bd5c3),
        _0x597f13["push"](_0x2bd5c3),
        _0x1ec5ea["appendChild"](_0x2bd5c3)),
        _0x2bd5c3["querySelector"](".cat-list")["appendChild"](_0x3c1336));
    }),
      _0x597f13["forEach"](function (_0x279c9d) {
        _0x279c9d["querySelector"](".n")["textContent"] =
          _0x279c9d["querySelectorAll"](".card")["length"] + "\x20项";
      }));
    if (_0x14771c && _0x14771c["parentNode"] === _0x4f4b3a)
      _0x4f4b3a["insertBefore"](_0x1ec5ea, _0x14771c);
    else _0x4f4b3a["appendChild"](_0x1ec5ea);
    _0x4f4b3a["setAttribute"]("data-grouped", "true");
  }
  function _0x5e74f9() {
    try {
      var _0x3cfbf7 = JSON["parse"](localStorage["getItem"](_0x3e234a) || "[]");
      return Array["isArray"](_0x3cfbf7)
        ? _0x3cfbf7["filter"](function (_0x39d682) {
            return (
              _0x39d682 &&
              typeof _0x39d682["href"] === "string" &&
              typeof _0x39d682["title"] === "string"
            );
          })["slice"](
            -0x1961 + -0x52 * 0x5f + -0x37cf * -0x1,
            -0xd * 0x2b + -0x1f46 + 0x217b,
          )
        : [];
    } catch (_0x5f32dc) {
      return [];
    }
  }
  function _0x13a801(_0x3e9672) {
    for (
      var _0x3123db = -0xe95 * 0x1 + -0x462 + -0x12f7 * -0x1;
      _0x3123db < _0x24bb95["length"];
      _0x3123db++
    )
      if (_0x24bb95[_0x3123db]["getAttribute"]("href") === _0x3e9672)
        return _0x24bb95[_0x3123db];
    return null;
  }
  function _0x264c5e() {
    if (!_0x114aef || !_0x5babdd) return;
    var _0x56f02f = _0x5e74f9()["filter"](function (_0x64988b) {
      return !!_0x13a801(_0x64988b["href"]);
    });
    if (!_0x56f02f["length"] || _0x1bf26f["q"]["trim"]()) {
      _0x114aef["hidden"] = !![];
      return;
    }
    ((_0x5babdd["innerHTML"] = _0x56f02f["map"](function (_0x35df50) {
      var _0x121a2c = _0x13a801(_0x35df50["href"]),
        _0x37911f = _0x121a2c && _0x121a2c["querySelector"](".card-icon");
      return (
        "<a\x20class=\x22recent-item\x22\x20href=\x22" +
        _0x1de5f7(_0x35df50["href"]) +
        "\x22><span\x20class=\x22recent-icon\x22\x20aria-hidden=\x22true\x22>" +
        _0x1de5f7(_0x37911f ? _0x37911f["textContent"]["trim"]() : "") +
        "</span><span\x20class=\x22recent-title\x22>" +
        _0x1de5f7(_0x35df50["title"]) +
        "</span></a>"
      );
    })["join"]("")),
      (_0x114aef["hidden"] = ![]));
  }
  function _0x4b7684(_0x40af68) {
    try {
      var _0x243029 = _0x40af68["getAttribute"]("href"),
        _0x44f694 = _0x40af68["querySelector"](".card-title"),
        _0x1db80b =
          _0x40af68["getAttribute"]("data-title") ||
          (_0x44f694 ? _0x44f694["textContent"]["trim"]() : _0x243029),
        _0x37aa17 = _0x5e74f9()["filter"](function (_0x4ff9c0) {
          return _0x4ff9c0["href"] !== _0x243029;
        });
      (_0x37aa17["unshift"]({
        href: _0x243029,
        title: _0x1db80b,
        t: Date["now"](),
      }),
        localStorage["setItem"](
          _0x3e234a,
          JSON["stringify"](
            _0x37aa17["slice"](
              0x23ef + 0x9e3 + 0xff * -0x2e,
              -0x15e3 * -0x1 + -0x4f * -0x52 + -0x2f2b,
            ),
          ),
        ));
    } catch (_0x6cf17d) {}
  }
  function _0x3a1e9d() {
    var _0x5652f9 = -0x2 * -0x11f + 0x1d44 * 0x1 + -0x4a * 0x6d,
      _0x4abf6c = document["querySelector"](".site-header");
    if (_0x4abf6c) _0x5652f9 += _0x4abf6c["offsetHeight"];
    if (_0x14ee1a) _0x5652f9 += _0x14ee1a["offsetHeight"];
    return _0x5652f9 + (-0xbb * -0x17 + -0x4 * -0x8e7 + -0x3461);
  }
  function _0x1e6fcf() {
    return !!(
      window["matchMedia"] &&
      window["matchMedia"]("(prefers-reduced-motion:\x20reduce)")["matches"]
    );
  }
  function _0xc7d127(_0x4e1933, _0x12ee98) {
    var _0x260eac = _0x4e1933
      ? _0x1b1238[_0x5edead ? _0x19889d(_0x4e1933, _0x12ee98) : _0x4e1933]
      : _0x4f4b3a;
    if (_0x4e1933 && _0x5edead && !_0x12ee98) _0x260eac = _0x4f4b3a;
    if (!_0x260eac) return;
    var _0x470d19 =
      _0x260eac["getBoundingClientRect"]()["top"] +
      window["pageYOffset"] -
      _0x3a1e9d();
    _0x21f543 = Date["now"]() + (0x22ff + 0x786 * 0x1 + -0x2701);
    try {
      window["scrollTo"]({
        top: Math["max"](0x2081 + -0x261a + -0x1 * -0x599, _0x470d19),
        behavior: _0x1e6fcf() ? "auto" : "smooth",
      });
    } catch (_0x3a493e) {
      window["scrollTo"](
        -0xe42 + -0x161e + -0x8 * -0x48c,
        Math["max"](-0x1589 + -0x1 * -0x4d2 + 0x10b7, _0x470d19),
      );
    }
  }
  function _0x2f968f(_0x3261d0) {
    if (!_0x3f7ea5) return;
    Array["prototype"]["forEach"]["call"](
      _0x3f7ea5["querySelectorAll"]("[data-cat]"),
      function (_0x6bcba0) {
        _0x6bcba0["setAttribute"](
          "aria-pressed",
          _0x6bcba0["getAttribute"]("data-cat") === _0x3261d0
            ? "true"
            : "false",
        );
      },
    );
  }
  function _0x4012ec(_0x2ebbf2) {
    if (_0x1d8d22)
      Array["prototype"]["forEach"]["call"](
        _0x1d8d22["querySelectorAll"]("[data-sub]"),
        function (_0x28e566) {
          _0x28e566["setAttribute"](
            "aria-pressed",
            _0x28e566["getAttribute"]("data-sub") === _0x2ebbf2
              ? "true"
              : "false",
          );
        },
      );
    if (_0x449f96 && _0x449f96["value"] !== _0x2ebbf2)
      _0x449f96["value"] = _0x2ebbf2;
  }
  function _0x12ba39() {
    if (!_0x597f13["length"]) return;
    var _0x223176 = ![];
    function _0x590676() {
      _0x223176 = ![];
      if (Date["now"]() < _0x21f543 || _0x1bf26f["q"]["trim"]()) return;
      var _0x121cd6 = _0x3a1e9d(),
        _0x4421b3 = null,
        _0x21ef7f = -Infinity;
      _0x597f13["forEach"](function (_0x2d4ced) {
        if (_0x2d4ced["hidden"]) return;
        var _0xf803a9 = _0x2d4ced["getBoundingClientRect"]()["top"];
        _0xf803a9 <= _0x121cd6 + (0x1d47 + -0x9d * -0x3c + -0x41fb) &&
          _0xf803a9 > _0x21ef7f &&
          ((_0x4421b3 = _0x2d4ced), (_0x21ef7f = _0xf803a9));
      });
      if (_0x5edead) {
        if (!_0x1bf26f["cat"]) return;
        var _0x5b8ecf = _0x4421b3 ? _0x4421b3["getAttribute"]("data-sub") : "";
        _0x5b8ecf !== _0x1bf26f["sub"] &&
          ((_0x1bf26f["sub"] = _0x5b8ecf), _0x4012ec(_0x5b8ecf));
      } else {
        var _0x453400 = _0x4421b3 ? _0x4421b3["getAttribute"]("data-cat") : "";
        _0x453400 !== _0x1bf26f["cat"] &&
          ((_0x1bf26f["cat"] = _0x453400), _0x2f968f(_0x453400));
      }
    }
    (window["addEventListener"](
      "scroll",
      function () {
        !_0x223176 &&
          ((_0x223176 = !![]), window["requestAnimationFrame"](_0x590676));
      },
      { passive: !![] },
    ),
      _0x590676());
  }
  function _0x1de5f7(_0x5a8b8d) {
    return String(_0x5a8b8d)["replace"](/[&<>"']/g, function (_0x318bd4) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\x22": "&quot;",
        "\x27": "&#39;",
      }[_0x318bd4];
    });
  }
  function _0x448dab(_0x363f02, _0x109aa9, _0x508e2e, _0x548117) {
    return (
      "<button\x20type=\x22button\x22\x20class=\x22filter-btn\x22\x20aria-pressed=\x22" +
      (_0x548117 ? "true" : "false") +
      "\x22\x20" +
      _0x508e2e +
      ">" +
      _0x1de5f7(_0x363f02) +
      (_0x109aa9 != null
        ? "\x20<span\x20class=\x22n\x22>" + _0x109aa9 + "</span>"
        : "") +
      "</button>"
    );
  }
  function _0x1be24a() {
    if (!_0x3f7ea5) return;
    var _0x852ac2 = _0x448dab(
      "全部",
      _0x24bb95["length"],
      "data-cat=\x22\x22",
      _0x1bf26f["cat"] === "",
    );
    (_0x198c64["forEach"](function (_0x420533) {
      _0x852ac2 += _0x448dab(
        _0x420533,
        _0x4a7f42[_0x420533],
        "data-cat=\x22" + _0x1de5f7(_0x420533) + "\x22",
        _0x1bf26f["cat"] === _0x420533,
      );
    }),
      (_0x3f7ea5["innerHTML"] = _0x852ac2));
  }
  function _0x2921e9() {
    if (!_0x1d8d22) return;
    var _0x4ab769 = _0x1bf26f["cat"] ? _0x1c0d13[_0x1bf26f["cat"]] || [] : [];
    if (!_0x141176 || !_0x4ab769["length"]) {
      _0x1d8d22["hidden"] = !![];
      if (_0x449f96) _0x449f96["hidden"] = !![];
      return;
    }
    var _0xb732cf = _0x448dab(
      "全部" + _0x1bf26f["cat"],
      _0x4a7f42[_0x1bf26f["cat"]],
      "data-sub=\x22\x22",
      _0x1bf26f["sub"] === "",
    );
    (_0x4ab769["forEach"](function (_0x2049c7) {
      _0xb732cf += _0x448dab(
        _0x2049c7,
        _0x53e19e[_0x1bf26f["cat"] + "|" + _0x2049c7],
        "data-sub=\x22" + _0x1de5f7(_0x2049c7) + "\x22",
        _0x1bf26f["sub"] === _0x2049c7,
      );
    }),
      (_0x1d8d22["innerHTML"] = _0xb732cf),
      (_0x1d8d22["hidden"] = ![]),
      _0x449f96 &&
        ((_0x449f96["innerHTML"] =
          "<option\x20value=\x22\x22>全部" +
          _0x1de5f7(_0x1bf26f["cat"]) +
          "（" +
          _0x4a7f42[_0x1bf26f["cat"]] +
          "）</option>" +
          _0x4ab769["map"](function (_0x139760) {
            return (
              "<option\x20value=\x22" +
              _0x1de5f7(_0x139760) +
              "\x22" +
              (_0x1bf26f["sub"] === _0x139760 ? "\x20selected" : "") +
              ">" +
              _0x1de5f7(_0x139760) +
              "（" +
              _0x53e19e[_0x1bf26f["cat"] + "|" + _0x139760] +
              "）</option>"
            );
          })["join"]("")),
        (_0x449f96["hidden"] = ![])));
  }
  function _0x54bdc9() {
    var _0x86df86 = _0x1bf26f["q"]["trim"]()["toLowerCase"](),
      _0x13fa30 = -0x13 * -0xf1 + 0xf40 + -0x2123;
    _0x24bb95["forEach"](function (_0x144185) {
      var _0x208894 = !![];
      if (
        (!_0x5f48a3 || _0x5edead) &&
        _0x1bf26f["cat"] &&
        _0x144185["getAttribute"]("data-cat") !== _0x1bf26f["cat"]
      )
        _0x208894 = ![];
      if (
        !_0x5f48a3 &&
        _0x208894 &&
        _0x1bf26f["sub"] &&
        _0x144185["getAttribute"]("data-sub") !== _0x1bf26f["sub"]
      )
        _0x208894 = ![];
      if (_0x208894 && _0x86df86) {
        var _0x5ac570 = ((_0x144185["getAttribute"]("data-title") || "") +
          "\x20" +
          (_0x144185["getAttribute"]("data-sub") || "") +
          "\x20" +
          _0x144185["textContent"])["toLowerCase"]();
        _0x208894 =
          _0x5ac570["indexOf"](_0x86df86) >= 0x1 * 0x35e + -0x4b3 + 0x155;
      }
      _0x144185["hidden"] = !_0x208894;
      if (_0x208894) _0x13fa30++;
    });
    _0x5f48a3 &&
      (_0x597f13["forEach"](function (_0x2d3e2f) {
        _0x2d3e2f["hidden"] = !Array["prototype"]["some"]["call"](
          _0x2d3e2f["querySelectorAll"](".card"),
          function (_0x23ce14) {
            return !_0x23ce14["hidden"];
          },
        );
      }),
      _0x4f4b3a["setAttribute"](
        "data-filtered",
        _0x1bf26f["cat"] ? "true" : "false",
      ),
      _0x264c5e());
    if (_0x14771c)
      _0x14771c["hidden"] =
        _0x13fa30 > -0x1 * 0x1273 + -0x155a + -0x1bb * -0x17;
    if (_0x36dde6)
      _0x36dde6["textContent"] = _0x86df86
        ? "搜索「" + _0x1bf26f["q"]["trim"]() + "」"
        : _0x5f48a3
          ? _0x1bf26f["cat"] || "全部" + _0xa4a48e
          : _0x1bf26f["sub"] || _0x1bf26f["cat"] || "全部" + _0xa4a48e;
    if (_0x4d520d)
      _0x4d520d["textContent"] =
        _0x13fa30 === _0x24bb95["length"]
          ? "共\x20" + _0x24bb95["length"] + "\x20项"
          : "显示\x20" +
            _0x13fa30 +
            "\x20/\x20" +
            _0x24bb95["length"] +
            "\x20项";
    if (_0x831ff1 && _0x5f48a3)
      _0x831ff1["innerHTML"] = _0x86df86 ? "搜索结果" : "";
    else {
      if (_0x831ff1) {
        var _0x467dc6 = [
          "<button\x20type=\x22button\x22\x20data-crumb=\x22all\x22>全部</button>",
        ];
        if (_0x1bf26f["cat"])
          _0x467dc6["push"](
            _0x1bf26f["sub"]
              ? "<button\x20type=\x22button\x22\x20data-crumb=\x22cat\x22>" +
                  _0x1de5f7(_0x1bf26f["cat"]) +
                  "</button>"
              : _0x1de5f7(_0x1bf26f["cat"]),
          );
        if (_0x1bf26f["sub"]) _0x467dc6["push"](_0x1de5f7(_0x1bf26f["sub"]));
        if (_0x86df86) _0x467dc6["push"]("搜索结果");
        _0x831ff1["innerHTML"] = _0x467dc6["join"]("\x20/\x20");
      }
    }
    if (_0x39ef5a) _0x39ef5a["hidden"] = !_0x1bf26f["q"];
  }
  function _0x13c788(_0x269804) {
    var _0x58c213 =
      _0x269804 && _0x269804["querySelector"]("[aria-pressed=\x22true\x22]");
    if (_0x58c213) _0x58c213["focus"]();
  }
  function _0x131917(_0x1073b2) {
    if (_0x5f48a3 && !_0x5edead) {
      ((_0x1bf26f["cat"] = _0x1073b2), (_0x1bf26f["sub"] = ""));
      if (_0x1bf26f["q"]["trim"]()) {
        _0x1bf26f["q"] = "";
        if (_0x54c552) _0x54c552["value"] = "";
        _0x54bdc9();
      }
      (_0x2f968f(_0x1073b2), _0xc7d127(_0x1073b2));
      return;
    }
    var _0x56b805 =
        _0x3f7ea5 && _0x3f7ea5["contains"](document["activeElement"]),
      _0x46fb75 = _0x1d8d22 && _0x1d8d22["contains"](document["activeElement"]);
    ((_0x1bf26f["cat"] = _0x1073b2),
      (_0x1bf26f["sub"] = ""),
      (_0x1bf26f["q"] = ""));
    if (_0x54c552) _0x54c552["value"] = "";
    (_0x1be24a(), _0x2921e9(), _0x54bdc9());
    if (_0x56b805) _0x13c788(_0x3f7ea5);
    else {
      if (_0x46fb75) _0x13c788(_0x1d8d22["hidden"] ? _0x3f7ea5 : _0x1d8d22);
    }
    if (_0x5f48a3) _0xc7d127("");
  }
  function _0x3a5237(_0x2bf083) {
    if (_0x5f48a3) {
      _0x1bf26f["sub"] = _0x2bf083;
      if (_0x1bf26f["q"]["trim"]()) {
        _0x1bf26f["q"] = "";
        if (_0x54c552) _0x54c552["value"] = "";
        _0x54bdc9();
      }
      (_0x4012ec(_0x2bf083), _0xc7d127(_0x1bf26f["cat"], _0x2bf083));
      return;
    }
    var _0x218ef5 =
      _0x1d8d22 && _0x1d8d22["contains"](document["activeElement"]);
    ((_0x1bf26f["sub"] = _0x2bf083), (_0x1bf26f["q"] = ""));
    if (_0x54c552) _0x54c552["value"] = "";
    (_0x2921e9(), _0x54bdc9());
    if (_0x218ef5) _0x13c788(_0x1d8d22);
  }
  if (_0x3f7ea5)
    _0x3f7ea5["addEventListener"]("click", function (_0x56c73a) {
      var _0x5725fc = _0x56c73a["target"]["closest"]("[data-cat]");
      if (_0x5725fc) _0x131917(_0x5725fc["getAttribute"]("data-cat"));
    });
  if (_0x1d8d22)
    _0x1d8d22["addEventListener"]("click", function (_0x36785c) {
      var _0x300e92 = _0x36785c["target"]["closest"]("[data-sub]");
      if (_0x300e92) _0x3a5237(_0x300e92["getAttribute"]("data-sub"));
    });
  if (_0x449f96)
    _0x449f96["addEventListener"]("change", function () {
      _0x3a5237(_0x449f96["value"]);
    });
  if (_0x831ff1)
    _0x831ff1["addEventListener"]("click", function (_0x3b8eb9) {
      var _0x448b35 = _0x3b8eb9["target"]["closest"]("[data-crumb]");
      if (!_0x448b35) return;
      if (_0x448b35["getAttribute"]("data-crumb") === "all") _0x131917("");
      else _0x3a5237("");
    });
  if (_0x54c552) {
    var _0x53a931 = null;
    (_0x54c552["addEventListener"]("input", function () {
      (clearTimeout(_0x53a931),
        (_0x53a931 = setTimeout(
          function () {
            ((_0x1bf26f["q"] = _0x54c552["value"]),
              _0x1bf26f["q"]["trim"]() &&
                ((_0x1bf26f["cat"] = ""),
                (_0x1bf26f["sub"] = ""),
                _0x1be24a(),
                _0x2921e9()),
              _0x54bdc9());
          },
          -0x2247 + -0x22b4 + 0x4573,
        )));
    }),
      _0x54c552["addEventListener"]("keydown", function (_0xdaf138) {
        _0xdaf138["key"] === "Escape" &&
          ((_0x54c552["value"] = ""), (_0x1bf26f["q"] = ""), _0x54bdc9());
      }));
  }
  if (_0x39ef5a)
    _0x39ef5a["addEventListener"]("click", function () {
      (_0x54c552 && ((_0x54c552["value"] = ""), _0x54c552["focus"]()),
        (_0x1bf26f["q"] = ""),
        _0x54bdc9());
    });
  function _0x3d643b() {
    try {
      var _0x334a30 = new URLSearchParams(
        location["hash"]["replace"](/^#/, ""),
      );
      if (
        _0x334a30["get"]("cat") &&
        _0x198c64["indexOf"](_0x334a30["get"]("cat")) >=
          -0x1214 + 0xbc4 * 0x2 + -0x574
      ) {
        ((_0x1bf26f["cat"] = _0x334a30["get"]("cat")),
          (_0x1bf26f["sub"] =
            _0x334a30["get"]("sub") &&
            (_0x1c0d13[_0x1bf26f["cat"]] || [])["indexOf"](
              _0x334a30["get"]("sub"),
            ) >=
              0x1f1b + 0x1 * -0x2e9 + 0x2 * -0xe19
              ? _0x334a30["get"]("sub")
              : ""),
          (_0x1bf26f["q"] = ""));
        if (_0x54c552) _0x54c552["value"] = "";
      } else {
        if (_0x334a30["get"]("q")) {
          ((_0x1bf26f["cat"] = ""),
            (_0x1bf26f["sub"] = ""),
            (_0x1bf26f["q"] = _0x334a30["get"]("q")));
          if (_0x54c552) _0x54c552["value"] = _0x1bf26f["q"];
        } else {
          ((_0x1bf26f["cat"] = ""),
            (_0x1bf26f["sub"] = ""),
            (_0x1bf26f["q"] = ""));
          if (_0x54c552) _0x54c552["value"] = "";
        }
      }
    } catch (_0x3f4d11) {}
    (_0x1be24a(), _0x2921e9(), _0x54bdc9());
    if (_0x5f48a3 && _0x1bf26f["cat"]) {
      var _0x1a9532 = _0x1bf26f["cat"],
        _0x1fee06 = _0x1bf26f["sub"];
      setTimeout(
        function () {
          _0xc7d127(_0x1a9532, _0x1fee06);
        },
        0x2615 + -0x12a2 + -0x1337,
      );
    }
  }
  (_0x5f48a3 &&
    (_0x5ec09f(),
    _0x4f4b3a["addEventListener"]("click", function (_0x1c59bc) {
      var _0x554288 = _0x1c59bc["target"]["closest"]("a.card");
      if (_0x554288) _0x4b7684(_0x554288);
    }),
    _0x12ba39()),
    window["addEventListener"]("hashchange", _0x3d643b),
    _0x3d643b());
})();
