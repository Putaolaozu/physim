// GlowScript / Web VPython 离线 loader
// 用法：
//   <div id="glowscript" class="glowscript"></div>
//   <script type="text/vpython" id="vp-source">Web VPython 3.2 ... </script>
//   <script src="/assets/vendor/glowscript-loader.js"></script>
//   <script>GlowScriptLoader.run('vp-source', { containerId: 'glowscript' });</script>
(function (window, document) {
    'use strict';
    var VENDOR = new URL('../../../glowscript/3.2/', document.currentScript.src).href;
    var VERSION = '3.2';
    var loaded = false;

    function loadScript(url) {
        return new Promise(function (resolve, reject) {
            var s = document.createElement('script');
            s.src = url;
            s.async = false;
            s.onload = function () { resolve(); };
            s.onerror = function () { reject(new Error('加载失败：' + url)); };
            document.head.appendChild(s);
        });
    }

    function loadCss(url) {
        var l = document.createElement('link');
        l.rel = 'stylesheet';
        l.href = url;
        document.head.appendChild(l);
    }

    function loadRuntime() {
        if (loaded) return Promise.resolve();
        loadCss(VENDOR + 'css/redmond/2.1/jquery-ui.custom.css');
        loadCss(VENDOR + 'css/ide.css');
        var seq = [
            VENDOR + 'lib/jquery/2.1/jquery.min.js',
            VENDOR + 'lib/jquery/2.1/jquery-ui.custom.min.js',
            VENDOR + 'package/glow.' + VERSION + '.min.js',
            VENDOR + 'package/RSrun.' + VERSION + '.min.js'
        ];
        if (typeof window.__vpCompiled !== 'function') {
            seq.push(VENDOR + 'package/RScompiler.' + VERSION + '.min.js');
        }
        return seq.reduce(function (p, url) {
            return p.then(function () { return loadScript(url); });
        }, Promise.resolve()).then(function () { loaded = true; });
    }

    // 构建产物里的源码块是 XOR+base64（只防 Ctrl+U 直接可读）；KEY 必须与 scripts/build.js 的 VP_XOR_KEY 一致
    var KEY = 'tp%vp#lab*2026!src&Kq4';
    function decodeSource(b64) {
        var s = atob(String(b64).replace(/\s+/g, ''));
        var a = new Uint8Array(s.length);
        for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) ^ KEY.charCodeAt(i % KEY.length);
        if (window.TextDecoder) return new TextDecoder('utf-8').decode(a);
        var str = '';
        for (var j = 0; j < a.length; j++) str += String.fromCharCode(a[j]);
        return decodeURIComponent(escape(str));
    }

    function normalizeSource(src) {
        // GlowScript 编译器要求严格首行是版本头：剥掉所有前导空白行
        var stripped = src.replace(/^\s+/, '');
        var nl = stripped.indexOf('\n');
        var firstLine = (nl === -1 ? stripped : stripped.slice(0, nl)).trim();
        if (/^Web VPython|^GlowScript\s+\d/.test(firstLine)) {
            return stripped;
        }
        return 'Web VPython ' + VERSION + '\n' + stripped;
    }

    function compileAndRun(src, containerId) {
        var compile = window.glowscript_compile;
        if (!compile) throw new Error('GlowScript compiler 未加载');
        var compiled = compile(src, { lang: 'vpython', version: VERSION });
        // 标准启动 stub（参考 GlowScript IDE export 输出）
        var stub = '(function(){' + compiled +
                   ';$(function(){window.__context={glowscript_container:$("#' + containerId +
                   '").removeAttr("id")};__main__();});})();';
        // eslint-disable-next-line no-eval
        eval(stub);
    }

    function showError(containerId, e) {
        console.error('VPython 编译/运行错误：', e);
        var box = document.getElementById(containerId);
        if (box) {
            box.innerHTML = '<pre style="color:#f88;padding:16px;font-family:monospace;">VPython 加载失败：' +
                            String(e).replace(/[<>&]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }) +
                            '</pre>';
        }
    }

    var GlowScriptLoader = {
        run: function (sourceElId, opts) {
            opts = opts || {};
            var containerId = opts.containerId || 'glowscript';
            // 构建期已预编译（scripts/build.js precompileVpython）：页面里没有任何 Python 源码，直接跑编译产物
            if (typeof window.__vpCompiled === 'function') {
                return loadRuntime().then(function () {
                    try { window.__vpCompiled(containerId); }
                    catch (e) { showError(containerId, e); }
                });
            }
            var srcEl = document.getElementById(sourceElId);
            if (!srcEl) {
                console.error('找不到源码元素：', sourceElId);
                return;
            }
            var raw = srcEl.textContent || srcEl.innerText;
            if (srcEl.getAttribute('data-tpenc') === '1') raw = decodeSource(raw);   // 构建期已编码（见 scripts/build.js encodeVpythonBlocks）
            var src = normalizeSource(raw);
            return loadRuntime().then(function () {
                try {
                    compileAndRun(src, containerId);
                } catch (e) { showError(containerId, e); }
            });
        }
    };

    window.GlowScriptLoader = GlowScriptLoader;
})(window, document);
