const btn=document.getElementById('playBtn'),audio=document.getElementById('audio');
                audio.play().catch(()=>{});
                btn.onclick=()=>audio.paused?(audio.play(),btn.textContent='⏸️ 暂停讲解'):(audio.pause(),btn.textContent='▶️ 继续讲解');
                audio.onended=()=>btn.textContent='▶️ 原理讲解';
