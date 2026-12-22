(function(){
    function fmt(v,n){return Number(v).toFixed(n);}
    function push(){
        if (!window.vp_update) return;
        var mode = parseInt(document.querySelector('.seg button.on').dataset.mode, 10);
        window.vp_update(
            parseFloat(document.getElementById('s-wl').value),
            parseFloat(document.getElementById('s-a').value),
            mode
        );
    }
    function bind(id, lid, dec){
        var s = document.getElementById(id), l = document.getElementById(lid);
        s.addEventListener('input', function(){l.textContent = fmt(s.value, dec); push();});
    }
    bind('s-wl', 'v-wl', 0);
    bind('s-a',  'v-a',  0);
    document.querySelectorAll('.seg button').forEach(function(b){
        b.addEventListener('click', function(){
            document.querySelectorAll('.seg button').forEach(function(x){x.classList.remove('on');});
            b.classList.add('on');
            push();
        });
    });
    document.addEventListener('DOMContentLoaded', function(){
        GlowScriptLoader.run('vp-source', {containerId:'glowscript'});
    });
})();
