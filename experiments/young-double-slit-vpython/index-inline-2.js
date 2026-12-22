(function () {
    function fmt(v, n) { return Number(v).toFixed(n); }
    function bind(sliderId, labelId, decimals) {
        var s = document.getElementById(sliderId);
        var l = document.getElementById(labelId);
        function go() {
            l.textContent = fmt(s.value, decimals);
            if (window.vp_update) {
                window.vp_update(
                    parseFloat(document.getElementById('s-wl').value),
                    parseFloat(document.getElementById('s-d').value),
                    parseFloat(document.getElementById('s-L').value)
                );
            }
        }
        s.addEventListener('input', go);
    }
    bind('s-wl', 'v-wl', 0);
    bind('s-d',  'v-d',  2);
    bind('s-L',  'v-L',  2);

    document.addEventListener('DOMContentLoaded', function () {
        GlowScriptLoader.run('vp-source', { containerId: 'glowscript' });
    });
})();
