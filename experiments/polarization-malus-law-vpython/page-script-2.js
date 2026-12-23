(function(){
    function fmt(v,n){return Number(v).toFixed(n);}
    function push(){
        if (!window.vp_update) return;
        var mode = document.querySelector('.seg button.on').dataset.mode;
        window.vp_update(
            mode,
            parseFloat(document.getElementById('s-src').value),
            parseFloat(document.getElementById('s-p1').value),
            parseFloat(document.getElementById('s-p2').value)
        );
    }
    function bind(id, lid, dec){
        var s = document.getElementById(id), l = document.getElementById(lid);
        s.addEventListener('input', function(){l.textContent = fmt(s.value, dec); push();});
    }
    bind('s-src', 'v-src', 0);
    bind('s-p1',  'v-p1',  0);
    bind('s-p2',  'v-p2',  0);
    document.querySelectorAll('.seg button').forEach(function(b){
        b.addEventListener('click', function(){
            document.querySelectorAll('.seg button').forEach(function(x){x.classList.remove('on');});
            b.classList.add('on');
            push();
        });
    });

    window.show_intensity = function(i1, i2, tr){
        document.getElementById('r-i1').textContent = fmt(i1, 3);
        document.getElementById('r-i2').textContent = fmt(i2, 3);
        document.getElementById('r-tr').textContent = fmt(tr, 1);
    };

    document.addEventListener('DOMContentLoaded', function(){
        GlowScriptLoader.run('vp-source', {containerId:'glowscript'});
    });
})();
