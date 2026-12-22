const canvas = document.getElementById('wave-canvas');
        const ctx = canvas.getContext('2d');
        const ampSlider = document.getElementById('amp-slider');
        const velSlider = document.getElementById('vel-slider');
        const ampVal = document.getElementById('amp-val');
        const velVal = document.getElementById('vel-val');
        
        const modeSelect = document.getElementById('mode-select');
        const s2Controls = document.getElementById('soliton2-controls');
        const amp2Slider = document.getElementById('amp2-slider');
        const vel2Slider = document.getElementById('vel2-slider');
        const amp2Val = document.getElementById('amp2-val');
        const vel2Val = document.getElementById('vel2-val');

        const posDisplay = document.getElementById('pos-display');
        const timeDisplay = document.getElementById('time-display');
        const resetBtn = document.getElementById('reset-btn');
        const freezeBtn = document.getElementById('freeze-btn');
        const audioBtn = document.getElementById('audio-toggle');
        const audio = document.getElementById('bg-audio');
        const p5Container = document.getElementById('p5-container');

        let width, height;
        let time = 0;
        let amplitude = 2.0;
        let velocity = 1.0;
        let amplitude2 = 4.0;
        let velocity2 = 2.0;
        let mode = 'single';
        let frozenWaves = [];
        let isRunning = true;

        // 缩放与平移状态
        let scale = 1.0;
        let offsetX = 0;
        let offsetY = 0;
        let isDragging = false;
        let lastMouseX, lastMouseY;

        function resize() {
            width = canvas.width = canvas.offsetWidth * window.devicePixelRatio;
            height = canvas.height = canvas.offsetHeight * window.devicePixelRatio;
        }

        window.addEventListener('resize', resize);
        resize();

        // KdV 孤立子解析解函数
        function soliton(x, t, a, v, xOffset = 0) {
            const x0 = -width / 4 + xOffset;
            const phase = (Math.sqrt(v) / 2) * (x - v * t * 100 - x0);
            const sech = 1 / Math.cosh(phase);
            return (a * 50) * (sech * sech);
        }

        function draw() {
            ctx.clearRect(0, 0, width, height);
            
            ctx.save();
            ctx.translate(width / 2 + offsetX, height / 2 + offsetY);
            ctx.scale(scale, scale);
            ctx.translate(-width / 2, -height / 2);

            drawAxes();

            // 绘制当前波形
            ctx.beginPath();
            ctx.strokeStyle = '#FF5600';
            ctx.lineWidth = 3 / scale;
            ctx.shadowBlur = 15 / scale;
            ctx.shadowColor = 'rgba(255, 86, 0, 0.5)';
            
            let currentXPos = 0;
            let maxVal = 0;

            for (let x = -width; x < width * 2; x += 2) {
                let val = soliton(x, time, amplitude, velocity);
                
                if (mode === 'double') {
                    // 简单的非线性叠加模拟（在碰撞瞬间 KdV 有更复杂的解析形式，此处采用叠加以示原理）
                    val += soliton(x, time, amplitude2, velocity2, -300);
                }

                const y = height / 2 - val;
                if (x === -width) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);

                if (val > maxVal) {
                    maxVal = val;
                    currentXPos = x;
                }
            }
            ctx.stroke();
            ctx.restore();

            // 更新显示数据
            if (isRunning) {
                time += 0.016;
                posDisplay.textContent = (currentXPos / 100).toFixed(2);
                timeDisplay.textContent = time.toFixed(2);
            }

            if (currentXPos > width * 1.5) {
                time = 0;
            }

            requestAnimationFrame(draw);
        }

        function drawAxes() {
            const step = 100;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.font = `${12 / scale}px monospace`;
            ctx.lineWidth = 1 / scale;

            // X轴
            ctx.beginPath();
            ctx.moveTo(-width, height / 2);
            ctx.lineTo(width * 2, height / 2);
            ctx.stroke();

            // Y轴
            ctx.beginPath();
            ctx.moveTo(width / 4, 0);
            ctx.lineTo(width / 4, height);
            ctx.stroke();

            // 刻度
            for (let x = -width; x < width * 2; x += step) {
                ctx.beginPath();
                ctx.moveTo(x, height / 2 - 5 / scale);
                ctx.lineTo(x, height / 2 + 5 / scale);
                ctx.stroke();
                ctx.fillText(((x - width / 4) / 100).toFixed(0), x - 5 / scale, height / 2 + 20 / scale);
            }

            for (let y = 0; y < height; y += step) {
                ctx.beginPath();
                ctx.moveTo(width / 4 - 5 / scale, y);
                ctx.lineTo(width / 4 + 5 / scale, y);
                ctx.stroke();
                ctx.fillText(((height / 2 - y) / 50).toFixed(1), width / 4 + 10 / scale, y + 5 / scale);
            }
        }

        // 缩放与平移交互
        canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            const zoomSpeed = 0.001;
            scale -= e.deltaY * zoomSpeed;
            scale = Math.max(0.5, Math.min(5, scale));
        });

        canvas.addEventListener('mousedown', (e) => {
            isDragging = true;
            lastMouseX = e.clientX;
            lastMouseY = e.clientY;
        });

        window.addEventListener('mousemove', (e) => {
            if (isDragging) {
                offsetX += e.clientX - lastMouseX;
                offsetY += e.clientY - lastMouseY;
                lastMouseX = e.clientX;
                lastMouseY = e.clientY;
            }
        });

        window.addEventListener('mouseup', () => {
            isDragging = false;
        });

        // 交互逻辑
        modeSelect.onchange = (e) => {
            mode = e.target.value;
            if (mode === 'double') {
                s2Controls.classList.remove('hidden');
                canvas.classList.remove('hidden');
                p5Container.classList.add('hidden');
            } else if (mode === '3d-ring') {
                s2Controls.classList.remove('hidden');
                canvas.classList.add('hidden');
                p5Container.classList.remove('hidden');
                initP5();
            } else {
                s2Controls.classList.add('hidden');
                canvas.classList.remove('hidden');
                p5Container.classList.add('hidden');
            }
            time = 0;
        };

        // p5.js 3D 模式实现
        let p5Instance = null;
        function initP5() {
            if (p5Instance) return;
            
            const sketch = (p) => {
                p.setup = () => {
                    const renderer = p.createCanvas(p5Container.offsetWidth, p5Container.offsetHeight, p.WEBGL);
                    renderer.parent('p5-container');
                };

                p.draw = () => {
                    p.background(12, 3, 2);
                    p.orbitControl();
                    p.rotateX(p.PI / 3);

                    p.noFill();
                    p.stroke(255, 86, 0, 150);
                    p.strokeWeight(1);

                    const gridSize = 40;
                    const spacing = 15;
                    
                    for (let i = -gridSize/2; i < gridSize/2; i++) {
                        p.beginShape();
                        for (let j = -gridSize/2; j < gridSize/2; j++) {
                            const x = i * spacing;
                            const y = j * spacing;
                            const d = p.dist(x, y, 0, 0);
                            
                            // 计算圆环波纹 (KdV 孤立子形式)
                            let z = calculate3DWave(d, time, amplitude, velocity);
                            if (mode === '3d-ring') {
                                z += calculate3DWave(d, time, amplitude2, velocity2, 200);
                            }
                            
                            p.vertex(x, y, z);
                        }
                        p.endShape();
                    }
                };

                function calculate3DWave(d, t, a, v, offset = 0) {
                    const waveTime = t * 50;
                    const phase = (Math.sqrt(v) / 2) * (d - v * waveTime - offset);
                    const sech = 1 / Math.cosh(phase);
                    return (a * 30) * (sech * sech);
                }

                p.windowResized = () => {
                    p.resizeCanvas(p5Container.offsetWidth, p5Container.offsetHeight);
                };
            };
            p5Instance = new p5(sketch);
        }

        ampSlider.oninput = (e) => {
            amplitude = parseFloat(e.target.value);
            ampVal.textContent = amplitude.toFixed(1);
        };

        velSlider.oninput = (e) => {
            velocity = parseFloat(e.target.value);
            velVal.textContent = velocity.toFixed(1);
        };

        amp2Slider.oninput = (e) => {
            amplitude2 = parseFloat(e.target.value);
            amp2Val.textContent = amplitude2.toFixed(1);
        };

        vel2Slider.oninput = (e) => {
            velocity2 = parseFloat(e.target.value);
            vel2Val.textContent = velocity2.toFixed(1);
        };

        resetBtn.onclick = () => {
            time = 0;
            frozenWaves = [];
        };

        freezeBtn.onclick = () => {
            if (frozenWaves.length > 3) frozenWaves.shift();
            frozenWaves.push({ t: time, a: amplitude, v: velocity });
        };

        audioBtn.onclick = () => {
            if (audio.paused) {
                audio.play();
                audioBtn.textContent = "⏸ 暂停语音讲解";
            } else {
                audio.pause();
                audioBtn.textContent = "🔊 播放语音讲解";
            }
        };

        // 入场动画
        anime({
            targets: 'aside',
            translateX: [-300, 0],
            opacity: [0, 1],
            duration: 1000,
            easing: 'easeOutExpo'
        });

        anime({
            targets: '.control-group',
            translateY: [20, 0],
            opacity: [0, 1],
            delay: anime.stagger(100, {start: 500}),
            easing: 'easeOutExpo'
        });

        draw();
