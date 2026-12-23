(function(){
    function fmt(v,n){return Number(v).toFixed(n);}
    function push(){
        if (!window.vp_update) return;
        window.vp_update(
            parseFloat(document.getElementById('s-d').value),
            parseFloat(document.getElementById('s-L').value),
            parseFloat(document.getElementById('s-b').value),
            document.getElementById('c-r').checked ? 1 : 0,
            document.getElementById('c-g').checked ? 1 : 0,
            document.getElementById('c-b').checked ? 1 : 0
        );
    }
    function bindSlider(id, lid, dec){
        var s = document.getElementById(id);
        var l = document.getElementById(lid);
        s.addEventListener('input', function(){l.textContent = fmt(s.value, dec); push();});
    }
    bindSlider('s-d', 'v-d', 0);
    bindSlider('s-L', 'v-L', 2);
    bindSlider('s-b', 'v-b', 2);
    ['c-r','c-g','c-b'].forEach(function(id){
        document.getElementById(id).addEventListener('change', push);
    });

    document.addEventListener('DOMContentLoaded', function(){
        GlowScriptLoader.run('vp-source', {containerId:'glowscript'});
    });
})();
