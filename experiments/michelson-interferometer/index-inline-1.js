// 物理常数与状态
        let state = {
            d: 5.0,        // μm
            alpha: 0,      // 倾角
            lambda: 0.6328, // μm
            prevD: 5.0,
            isAuto: false,
            autoDir: 1,
            isWhiteLight: false
        };

        // UI 元素
        const elD = document.getElementById('slider-d');
        const elAlpha = document.getElementById('slider-alpha');
        const elLambda = document.getElementById('slider-lambda');
        const valD = document.getElementById('val-d');
        const valDelta = document.getElementById('val-delta');
        const valK = document.getElementById('val-k');
        const valTrend = document.getElementById('val-trend');
        const uiD = document.getElementById('ui-d');
        const uiAlpha = document.getElementById('ui-alpha');
        const uiLambda = document.getElementById('ui-lambda');
        const btnMono = document.getElementById('mode-mono');
        const btnWhite = document.getElementById('mode-white');
        const monoControls = document.getElementById('mono-controls');

        // P5.js 动画
        new p5((p) => {
            let particles = [];
            let interferenceCanvas;

            p.setup = () => {
                const canvas = p.createCanvas(p.windowWidth, p.windowHeight);
                canvas.parent('canvas-container');
                interferenceCanvas = p.createGraphics(400, 400);
                
                // 初始化粒子 (模拟光子流)
                for(let i = 0; i < 100; i++) {
                    particles.push(new Particle(p));
                }
            };

            p.draw = () => {
                p.background(15, 23, 42);
                
                updateState();
                drawOpticalPath(p);
                drawInterference(p);
                updateUI();
            };

            function updateState() {
                if (state.isAuto) {
                    state.d += 0.01 * state.autoDir;
                    if (state.d > 15 || state.d < 1) state.autoDir *= -1;
                    elD.value = state.d;
                } else {
                    state.d = parseFloat(elD.value);
                }
                state.alpha = parseFloat(elAlpha.value);
                state.lambda = parseFloat(elLambda.value) / 1000; // nm to μm
                
                // 计算趋势
                if (Math.abs(state.d - state.prevD) > 0.001) {
                    valTrend.innerText = state.d > state.prevD ? "条纹向外涌出" : "条纹向内吞没";
                    valTrend.className = "text-red-400";
                } else {
                    valTrend.innerText = "稳定";
                    valTrend.className = "text-slate-400";
                }
                state.prevD = state.d;
            }

            function drawOpticalPath(p) {
                const centerX = p.width * 0.35;
                const centerY = p.height * 0.5;
                const size = 120;

                p.push();
                p.translate(centerX, centerY);
                
                // 绘制分束镜 G
                p.stroke(251, 191, 36, 150);
                p.strokeWeight(4);
                p.line(-size/2, size/2, size/2, -size/2);
                p.noStroke();
                p.fill(255, 255, 255, 50);
                p.text("G (分束镜)", -20, 20);

                // 绘制定镜 M2 (垂直方向)
                const m2Y = -size * 1.5;
                p.fill(59, 130, 246);
                p.rect(-size/2, m2Y, size, 10);
                p.fill(255);
                p.text("M2 (定镜)", -30, m2Y - 10);

                // 绘制动镜 M1 (水平方向)
                const m1X = size * 1.5 + (state.d * 5); // 放大位移便于观察
                p.push();
                p.translate(m1X, 0);
                p.rotate(state.alpha * 50); // 放大倾角视觉效果
                p.fill(239, 68, 68);
                p.rect(0, -size/2, 10, size);
                p.fill(255);
                p.text("M1 (动镜)", 15, 0);
                p.pop();

                // 绘制光路粒子
                particles.forEach(pt => {
                    pt.update(m1X, m2Y);
                    pt.display();
                });

                p.pop();
            }

            function drawInterference(p) {
                const viewSize = 350;
                const x = p.width * 0.68; // 进一步向右移动，靠近控制面板
                const y = p.height * 0.5;

                p.fill(0);
                p.stroke(255, 0.2);
                p.rectMode(p.CENTER);
                p.rect(x, y, viewSize, viewSize, 20);
                
                interferenceCanvas.clear();
                interferenceCanvas.noFill();
                
                const d = state.d;
                const alpha = state.alpha;

                if (state.isWhiteLight) {
                    // 白光干涉：叠加红绿蓝三色模拟
                    const wavelengths = [0.700, 0.546, 0.435]; // R, G, B
                    const colors = [[255, 50, 50], [50, 255, 50], [50, 100, 255]];

                    if (alpha < 0.0005) {
                        for (let r = 0; r < 200; r += 2) {
                            let finalR = 0, finalG = 0, finalB = 0;
                            const thetaSq = (r * 0.001) ** 2;
                            
                            wavelengths.forEach((wl, idx) => {
                                const phase = 2 * Math.PI * (2 * d / wl) * (1 - thetaSq);
                                const intensity = (Math.cos(phase) + 1) / 2;
                                finalR += colors[idx][0] * intensity;
                                finalG += colors[idx][1] * intensity;
                                finalB += colors[idx][2] * intensity;
                            });
                            
                            interferenceCanvas.stroke(finalR/2, finalG/2, finalB/2, 255);
                            interferenceCanvas.strokeWeight(2);
                            interferenceCanvas.ellipse(200, 200, r * 2);
                        }
                    } else {
                        for (let i = 0; i < 400; i += 2) {
                            let finalR = 0, finalG = 0, finalB = 0;
                            const localD = d + (i - 200) * alpha;
                            
                            wavelengths.forEach((wl, idx) => {
                                const phase = 2 * Math.PI * (2 * localD / wl);
                                const intensity = (Math.cos(phase) + 1) / 2;
                                finalR += colors[idx][0] * intensity;
                                finalG += colors[idx][1] * intensity;
                                finalB += colors[idx][2] * intensity;
                            });
                            
                            interferenceCanvas.stroke(finalR/2, finalG/2, finalB/2, 255);
                            interferenceCanvas.line(i, 0, i, 400);
                        }
                    }
                } else {
                    // 单色光干涉
                    const lambda = state.lambda;
                    const rCol = p.map(lambda, 0.38, 0.78, 150, 255);
                    const gCol = p.map(lambda, 0.38, 0.78, 0, 50);
                    const bCol = p.map(lambda, 0.38, 0.78, 255, 0);

                    if (alpha < 0.0005) {
                        for (let r = 0; r < 200; r += 2) {
                            const thetaSq = (r * 0.001) ** 2;
                            const phase = 2 * Math.PI * (2 * d / lambda) * (1 - thetaSq);
                            const intensity = (Math.cos(phase) + 1) / 2;
                            interferenceCanvas.stroke(rCol, gCol, bCol, intensity * 255);
                            interferenceCanvas.strokeWeight(2);
                            interferenceCanvas.ellipse(200, 200, r * 2);
                        }
                    } else {
                        for (let i = 0; i < 400; i += 2) {
                            const localD = d + (i - 200) * alpha;
                            const phase = 2 * Math.PI * (2 * localD / lambda);
                            const intensity = (Math.cos(phase) + 1) / 2;
                            interferenceCanvas.stroke(rCol, gCol, bCol, intensity * 255);
                            interferenceCanvas.line(i, 0, i, 400);
                        }
                    }
                }

                p.image(interferenceCanvas, x - 175, y - 175);
                p.fill(255);
                p.textAlign(p.CENTER);
                p.text("观察屏 (干涉图样)", x, y + 200);
            }

            function updateUI() {
                uiD.innerText = state.d.toFixed(2);
                uiAlpha.innerText = state.alpha.toFixed(4);
                uiLambda.innerText = (state.lambda * 1000).toFixed(1);
                valD.innerText = state.d.toFixed(2) + " μm";
                valDelta.innerText = (2 * state.d).toFixed(2) + " μm";
                valK.innerText = ((2 * state.d) / state.lambda).toFixed(2);
            }

            class Particle {
                constructor(p) {
                    this.p = p;
                    this.reset();
                }
                reset() {
                    this.x = -200;
                    this.y = 0;
                    this.speed = this.p.random(2, 5);
                    this.stage = 0; // 0: 入射, 1: 分束后, 2: 反射回
                }
                update(m1X, m2Y) {
                    if (this.stage === 0) {
                        this.x += this.speed;
                        if (this.x >= 0) {
                            this.stage = this.p.random() > 0.5 ? 1 : 2; // 随机分路
                        }
                    } else if (this.stage === 1) { // 向 M1
                        this.x += this.speed;
                        if (this.x >= m1X) this.stage = 3;
                    } else if (this.stage === 2) { // 向 M2
                        this.y -= this.speed;
                        if (this.y <= m2Y) this.stage = 4;
                    } else if (this.stage === 3) { // M1 返回
                        this.x -= this.speed;
                        if (this.x <= 0) this.reset();
                    } else if (this.stage === 4) { // M2 返回
                        this.y += this.speed;
                        if (this.y >= 0) this.reset();
                    }
                }
                display() {
                    this.p.noStroke();
                    this.p.fill(255, 50, 50, 150);
                    this.p.ellipse(this.x, this.y, 3, 3);
                }
            }

            p.windowResized = () => {
                p.resizeCanvas(p.windowWidth, p.windowHeight);
            };

            // 模式切换
            btnMono.onclick = () => {
                state.isWhiteLight = false;
                btnMono.classList.add('bg-blue-600');
                btnWhite.classList.remove('bg-blue-600');
                monoControls.style.display = 'flex';
            };
            btnWhite.onclick = () => {
                state.isWhiteLight = true;
                btnWhite.classList.add('bg-blue-600');
                btnMono.classList.remove('bg-blue-600');
                monoControls.style.display = 'none';
            };

            // 按钮交互
            const audio = document.getElementById('audio-player');
            document.getElementById('btn-voice').onclick = () => {
                if (audio.paused) {
                    audio.play();
                    document.getElementById('btn-voice').innerHTML = '<span>⏸ 暂停讲解</span>';
                } else {
                    audio.pause();
                    document.getElementById('btn-voice').innerHTML = '<span>🔊 语音讲解</span>';
                }
            };
            audio.onended = () => {
                document.getElementById('btn-voice').innerHTML = '<span>🔊 语音讲解</span>';
            };

            document.getElementById('btn-reset').onclick = () => {
                state.d = 5;
                state.alpha = 0;
                state.lambda = 0.6328;
                state.isWhiteLight = false;
                elD.value = 5;
                elAlpha.value = 0;
                elLambda.value = 632.8;
                state.isAuto = false;
                btnMono.click();
            };
            document.getElementById('btn-auto').onclick = (e) => {
                state.isAuto = !state.isAuto;
                e.target.innerText = state.isAuto ? "停止扫描" : "自动扫描";
                e.target.classList.toggle('bg-red-600');
            };
        });
