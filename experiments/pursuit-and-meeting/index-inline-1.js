const mainCanvas = document.getElementById('mainCanvas');
        const ctx = mainCanvas.getContext('2d');
        const stCanvas = document.getElementById('chartST');
        const stCtx = stCanvas.getContext('2d');
        const vtCanvas = document.getElementById('chartVT');
        const vtCtx = vtCanvas.getContext('2d');

        let params = { v0A: 8, aA: 0, s0A: 0, v0B: 5, aB: 0, s0B: 25 };
        let state = { isRunning: false, time: 0, history: [] };
        let audioPlaying = false;

        const scenarioData = {
            chase: { v0A: 8, aA: 0, s0A: 0, v0B: 5, aB: 0, s0B: 25, desc: "同向追及：后方追前方。关键在于速度相等时距离最近。", tip: "sA = sB 时追上。" },
            meet: { v0A: 6, aA: 0, s0A: 0, v0B: -4, aB: 0, s0B: 80, desc: "相向相遇：迎面而来。相对速度为两者速度之和。", tip: "sA + |sB| = L 时相遇。" },
            accel: { v0A: 0, aA: 2, s0A: 0, v0B: 6, aB: 0, s0B: 18, desc: "加速追匀速：等速分析。速度相等时距离最大。", tip: "vA = vB 时距离最大。" },
            brake: { v0A: 20, aA: -2, s0A: 0, v0B: 10, aB: 0, s0B: 30, desc: "刹车追及：安全距离判断。防止追尾。", tip: "判断速度相等前是否位移重叠。" }
        };

        function init() {
            document.querySelectorAll('.scenario-btn').forEach(btn => {
                btn.onclick = () => {
                    document.querySelector('.scenario-btn.active').classList.remove('active');
                    btn.classList.add('active');
                    const s = scenarioData[btn.dataset.scenario];
                    params = { ...params, ...s };
                    updateUI();
                    reset();
                };
            });

            document.getElementById('btnStart').onclick = () => state.isRunning = true;
            document.getElementById('btnPause').onclick = () => state.isRunning = false;
            document.getElementById('btnReset').onclick = reset;
            
            const audio = document.getElementById('bgAudio');
            document.getElementById('btnAudio').onclick = () => {
                if(audioPlaying) {
                    audio.pause();
                    document.getElementById('btnAudio').innerText = "🔊 播放讲解";
                } else {
                    audio.play();
                    document.getElementById('btnAudio').innerText = "⏸ 暂停讲解";
                }
                audioPlaying = !audioPlaying;
            };

            ['V0A', 'AA', 'V0B'].forEach(id => {
                const slider = document.getElementById('slider' + id);
                slider.oninput = () => {
                    params[id.toLowerCase()] = parseFloat(slider.value);
                    updateUI();
                    reset();
                };
            });

            requestAnimationFrame(loop);
        }

        function updateUI() {
            document.getElementById('valV0A').innerText = params.v0A.toFixed(1);
            document.getElementById('valAA').innerText = params.aA.toFixed(1);
            document.getElementById('valV0B').innerText = params.v0B.toFixed(1);
            const activeScenario = document.querySelector('.scenario-btn.active').dataset.scenario;
            document.getElementById('scenarioInfo').innerHTML = scenarioData[activeScenario].desc;
            document.getElementById('solutionTip').innerHTML = scenarioData[activeScenario].tip;
        }

        function reset() {
            state.time = 0;
            state.isRunning = false;
            state.history = [];
            document.getElementById('keyEvents').innerText = "等待运动开始...";
        }

        function loop() {
            if (state.isRunning && state.time < 15) {
                state.time += 0.02;
                const posA = params.s0A + params.v0A * state.time + 0.5 * params.aA * state.time**2;
                const posB = params.s0B + params.v0B * state.time + 0.5 * params.aB * state.time**2;
                const velA = params.v0A + params.aA * state.time;
                const velB = params.v0B + params.aB * state.time;
                state.history.push({ t: state.time, sA: posA, sB: posB, vA: velA, vB: velB });
                
                document.getElementById('statusTime').innerText = state.time.toFixed(2) + " s";
                document.getElementById('statusPosA').innerText = posA.toFixed(2) + " m";
                document.getElementById('statusPosB').innerText = posB.toFixed(2) + " m";
                document.getElementById('statusDist').innerText = Math.abs(posB - posA).toFixed(2) + " m";
                document.getElementById('statusVelA').innerText = velA.toFixed(2) + " m/s";
                document.getElementById('statusVelB').innerText = velB.toFixed(2) + " m/s";

                if (Math.abs(posA - posB) < 0.5) {
                    document.getElementById('keyEvents').innerText = `🎯 在 ${state.time.toFixed(2)}s 时相遇！`;
                }
            }
            draw();
            requestAnimationFrame(loop);
        }

        function draw() {
            ctx.clearRect(0, 0, mainCanvas.width, mainCanvas.height);
            const groundY = 200;
            ctx.strokeStyle = "#444";
            ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(mainCanvas.width, groundY); ctx.stroke();

            const last = state.history[state.history.length - 1] || { sA: params.s0A, sB: params.s0B };
            const scale = 8;
            
            // Draw A
            ctx.fillStyle = "#ff4757";
            ctx.beginPath(); ctx.arc(100 + last.sA * scale, groundY - 20, 15, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = "white"; ctx.fillText("A", 95 + last.sA * scale, groundY - 15);

            // Draw B
            ctx.fillStyle = "#2e86de";
            ctx.beginPath(); ctx.arc(100 + last.sB * scale, groundY - 20, 15, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = "white"; ctx.fillText("B", 95 + last.sB * scale, groundY - 15);

            drawCharts();
        }

        function drawCharts() {
            stCtx.clearRect(0, 0, 600, 250);
            vtCtx.clearRect(0, 0, 600, 250);
            stCtx.strokeStyle = "#555"; vtCtx.strokeStyle = "#555";
            stCtx.strokeRect(40, 20, 540, 200); vtCtx.strokeRect(40, 20, 540, 200);

            if (state.history.length < 2) return;

            stCtx.lineWidth = 2; vtCtx.lineWidth = 2;
            stCtx.beginPath(); vtCtx.beginPath();
            state.history.forEach((d, i) => {
                const x = 40 + (d.t / 15) * 540;
                const yS = 220 - (d.sA / 120) * 200;
                const yV = 220 - ((d.vA + 10) / 50) * 200;
                if(i===0) { stCtx.moveTo(x, yS); vtCtx.moveTo(x, yV); }
                else { stCtx.lineTo(x, yS); vtCtx.lineTo(x, yV); }
            });
            stCtx.strokeStyle = "#ff4757"; stCtx.stroke();
            vtCtx.strokeStyle = "#ff4757"; vtCtx.stroke();

            stCtx.beginPath(); vtCtx.beginPath();
            state.history.forEach((d, i) => {
                const x = 40 + (d.t / 15) * 540;
                const yS = 220 - (d.sB / 120) * 200;
                const yV = 220 - ((d.vB + 10) / 50) * 200;
                if(i===0) { stCtx.moveTo(x, yS); vtCtx.moveTo(x, yV); }
                else { stCtx.lineTo(x, yS); vtCtx.lineTo(x, yV); }
            });
            stCtx.strokeStyle = "#2e86de"; stCtx.stroke();
            vtCtx.strokeStyle = "#2e86de"; vtCtx.stroke();
        }

        init();
