(function(){
    function fmt(v, n){return Number(v).toFixed(n);}
    function bind(id, lid, dec){
        var s = document.getElementById(id);
        var l = document.getElementById(lid);
        s.addEventListener('input', function(){
            l.textContent = fmt(s.value, dec);
            push();
        });
    }
    function push(){
        if (!window.vp_update) return;
        window.vp_update(
            parseFloat(document.getElementById('s-wl').value),
            parseFloat(document.getElementById('s-d').value),
            parseFloat(document.getElementById('s-L').value),
            parseFloat(document.getElementById('s-y').value)
        );
    }
    bind('s-wl', 'v-wl', 0);
    bind('s-d',  'v-d',  2);
    bind('s-L',  'v-L',  2);
    bind('s-y',  'v-y',  1);

    window.show_readout = function(r1mm, r2mm, drnm, phi, I, y0mm){
        document.getElementById('r-r1').textContent = fmt(r1mm, 3);
        document.getElementById('r-r2').textContent = fmt(r2mm, 3);
        document.getElementById('r-dr').textContent = fmt(drnm, 1);
        document.getElementById('r-phi').textContent = fmt(phi, 3);
        document.getElementById('r-I').textContent = fmt(I, 3);
        document.getElementById('r-y0').textContent = fmt(y0mm, 2);
    };

    document.addEventListener('DOMContentLoaded', function(){
        GlowScriptLoader.run('vp-source', {containerId:'glowscript'});
    });
})();
