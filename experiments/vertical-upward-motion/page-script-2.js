// ---------- 全局物理仿真变量 黑色主题适配 ----------
            let isPlaying = false;
            let showTrace = false;
            let t = 0;
            let v0 = 30;
            const g = 10;
            let y = 0;
            let v = v0;
            let maxH = 0, tUp = 0;
            let history = [];   // 存储 {t, y, v}
            let simP5, chartsP5;
            let groundWorldY = 0; // 动态更新
            
            function updateV0(val) {
                v0 = parseInt(val);
                document.getElementById('v0-val').innerText = v0;
                resetSim();
            }
            function togglePlay() {
                isPlaying = !isPlaying;
                const btn = document.getElementById('btn-start');
                const icon = document.getElementById('icon-play');
                const text = document.getElementById('text-play');
                if(isPlaying) {
                    btn.classList.replace('bg-primary', 'bg-red-600');
                    icon.innerText = '⏸';
                    text.innerText = '暂停';
                } else {
                    btn.classList.replace('bg-red-600', 'bg-primary');
                    icon.innerText = '▶';
                    text.innerText = '开始';
                }
            }
            function resetSim() {
                isPlaying = false;
                t = 0;
                y = 0;
                v = v0;
                history = [];
                const btn = document.getElementById('btn-start');
                const icon = document.getElementById('icon-play');
                const text = document.getElementById('text-play');
                btn.classList.replace('bg-red-600', 'bg-primary');
                icon.innerText = '▶';
                text.innerText = '开始';
                maxH = (v0 * v0) / (2 * g);
                tUp = v0 / g;
                document.getElementById('data-hmax').innerHTML = maxH.toFixed(2) + ' m';
                document.getElementById('data-tup').innerHTML = tUp.toFixed(2) + ' s';
                updateDOM();
            }
            function toggleTrace() {
                showTrace = !showTrace;
                const btn = document.getElementById('btn-trace');
                if(showTrace) btn.classList.add('ring-2', 'ring-indigo-400', 'bg-indigo-800/70');
                else btn.classList.remove('ring-2', 'ring-indigo-400', 'bg-indigo-800/70');
            }
            function updateDOM() {
                document.getElementById('data-t').innerText = t.toFixed(2);
                document.getElementById('data-h').innerText = y.toFixed(2);
                document.getElementById('data-v').innerText = v.toFixed(2);
            }
            function playAudio(idx) {
                const aud = document.getElementById(`audio-${idx}`);
                if(aud) { [0,1,2].forEach(i=>{ let a = document.getElementById(`audio-${i}`); if(a) {a.pause(); a.currentTime=0;}}); aud.play(); }
            }

            // ----- 运动演示 p5 (黑底白字/荧光配色) -----
            const s1 = (p) => {
                p.setup = () => {
                    let container = document.getElementById('canvas-simulation');
                    let canvas = p.createCanvas(container.clientWidth, container.clientHeight);
                    canvas.parent('canvas-simulation');
                    p.textFont('sans-serif');
                    groundWorldY = p.height - 48;
                    resetSim();
                };
                p.windowResized = () => {
                    let container = document.getElementById('canvas-simulation');
                    p.resizeCanvas(container.clientWidth, container.clientHeight);
                    groundWorldY = p.height - 48;
                };
                p.draw = () => {
                    p.background(8, 8, 12);  // 深邃黑底色
                    // 网格线 (暗夜风格)
                    p.stroke(35, 35, 45);
                    p.strokeWeight(0.8);
                    for(let i=0; i<p.width; i+=40) p.line(i, 0, i, p.height);
                    for(let i=0; i<p.height; i+=40) p.line(0, i, p.width, i);
                    
                    // 物理积分
                    if(isPlaying) {
                        let dt = 1/60;
                        t += dt;
                        v = v0 - g * t;
                        y = v0 * t - 0.5 * g * t * t;
                        if(y < 0) {
                            y = 0;
                            v = -v0;
                            isPlaying = false;
                            t = 2 * v0 / g;
                            window.togglePlay();
                        }
                        if(p.frameCount % 3 === 0) history.push({t: t, y: y, v: v});
                        updateDOM();
                    }
                    
                    // 地面
                    p.noStroke();
                    p.fill(28, 28, 36);
                    p.rect(0, groundWorldY, p.width, p.height - groundWorldY);
                    p.stroke(70, 130, 200);
                    p.strokeWeight(2);
                    p.line(0, groundWorldY, p.width, groundWorldY);
                    
                    p.push();
                    p.translate(p.width/2, groundWorldY);
                    // 动态缩放 (最大高度范围)
                    let theoreticalMax = (v0*v0)/(2*g) + 5;
                    let safeMax = Math.max(theoreticalMax, 50);
                    let scaleFactor = (p.height * 0.75) / safeMax;
                    scaleFactor = Math.min(scaleFactor, 5.5);
                    // 绘制标尺 (暗色)
                    p.stroke(100, 100, 140);
                    p.strokeWeight(1);
                    p.line(-50, 0, -50, -p.height);
                    p.fill(180, 180, 210);
                    p.noStroke();
                    p.textAlign(p.RIGHT);
                    p.textSize(11);
                    for(let h=0; h<=safeMax+10; h+=10) {
                        let yPos = -h * scaleFactor;
                        if(yPos > -p.height) {
                            p.stroke(100,100,140);
                            p.line(-50, yPos, -40, yPos);
                            p.fill(200,200,220);
                            p.text(h+'m', -55, yPos);
                        }
                    }
                    
                    // 轨迹显示 (发光绿)
                    if(showTrace && history.length > 0) {
                        p.noFill();
                        p.stroke(100, 255, 150, 180);
                        p.strokeWeight(2);
                        p.beginShape();
                        for(let pt of history) {
                            let py = -pt.y * scaleFactor;
                            p.vertex(0, py);
                        }
                        p.endShape();
                        // 最高点标记
                        let maxPt = history.reduce((a,b)=> a.y > b.y ? a : b, {y:0});
                        if(maxPt.y > 0) {
                            p.fill(255, 180, 60);
                            p.noStroke();
                            p.circle(0, -maxPt.y * scaleFactor, 8);
                            p.fill(255,200,100);
                            p.text(`Hmax ${maxPt.y.toFixed(1)}m`, 20, -maxPt.y * scaleFactor);
                        }
                    }
                    
                    // 小球: 荧光蓝
                    let ballY = -y * scaleFactor;
                    p.fill(59, 130, 246);
                    p.shadowBlur = 6;
                    p.ellipse(0, ballY, 22, 22);
                    p.fill(255,255,255);
                    p.ellipse(-3, ballY-3, 5, 5);
                    // 速度矢量箭头 (翠绿)
                    let vecLen = v * 1.8;
                    p.stroke(16, 185, 129);
                    p.strokeWeight(2.5);
                    drawArrow(p, 0, ballY, 0, ballY - vecLen);
                    p.fill(16, 185, 129);
                    p.noStroke();
                    p.textSize(12);
                    p.text(`v = ${v.toFixed(1)} m/s`, 25, ballY - vecLen/2);
                    p.pop();
                };
            };
            
            function drawArrow(p, x1, y1, x2, y2) {
                p.line(x1, y1, x2, y2);
                let angle = Math.atan2(y2-y1, x2-x1);
                let sz = 8;
                p.push();
                p.translate(x2, y2);
                p.rotate(angle);
                p.triangle(0, 0, -sz, sz/2.5, -sz, -sz/2.5);
                p.pop();
            }
            
            // 图表模块: 黑色背景，亮色曲线
            const s2 = (p) => {
                p.setup = () => {
                    let container = document.getElementById('canvas-charts');
                    let canvas = p.createCanvas(container.clientWidth, container.clientHeight);
                    canvas.parent('canvas-charts');
                };
                p.windowResized = () => {
                    let container = document.getElementById('canvas-charts');
                    p.resizeCanvas(container.clientWidth, container.clientHeight);
                };
                p.draw = () => {
                    p.background(8, 8, 12);
                    let w = p.width/2;
                    let h = p.height;
                    // 位移图
                    drawDarkChart(p, 0, 0, w, h, history, 't', 'y', '位移 x (m)', '#3B82F6', 130, false);
                    // 速度图
                    drawDarkChart(p, w, 0, w, h, history, 't', 'v', '速度 v (m/s)', '#10B981', 60, true);
                };
            };
            
            function drawDarkChart(p, x, y, w, h, data, keyX, keyY, title, color, maxYRange, isCenteredZero) {
                p.push();
                p.translate(x, y);
                let chartX = 48;
                let chartY = 32;
                let chartW = w - 70;
                let chartH = h - 60;
                // 坐标轴
                p.stroke(80, 80, 110);
                p.strokeWeight(1.2);
                p.line(chartX, chartY, chartX, chartY+chartH);
                let zeroY = isCenteredZero ? chartY + chartH/2 : chartY + chartH;
                p.line(chartX, zeroY, chartX+chartW, zeroY);
                p.fill(220,220,240);
                p.noStroke();
                p.textAlign(p.CENTER);
                p.textSize(13);
                p.text(title, chartX+chartW/2, 20);
                
                if(data.length > 1) {
                    let maxTime = Math.min(12, v0/g * 2.2);
                    let scaleX = chartW / maxTime;
                    let scaleY = isCenteredZero ? (chartH/2)/maxYRange : chartH/maxYRange;
                    p.noFill();
                    p.stroke(color);
                    p.strokeWeight(2.5);
                    p.beginShape();
                    for(let d of data) {
                        let px = chartX + d[keyX] * scaleX;
                        let py = isCenteredZero ? zeroY - d[keyY] * scaleY : zeroY - d[keyY] * scaleY;
                        if(px <= chartX+chartW && px>=chartX) p.vertex(px, py);
                    }
                    p.endShape();
                    // 当前点
                    if(data.length){
                        let last = data[data.length-1];
                        let cx = chartX + last[keyX] * scaleX;
                        let cy = isCenteredZero ? zeroY - last[keyY] * scaleY : zeroY - last[keyY] * scaleY;
                        if(cx <= chartX+chartW && cx>=chartX) {
                            p.fill(color);
                            p.noStroke();
                            p.circle(cx, cy, 6);
                        }
                    }
                }
                // 轴标签
                p.fill(150,150,180);
                p.textSize(9);
                p.text('t (s)', chartX+chartW+2, zeroY+4);
                p.pop();
            }
            
            window.updateV0 = updateV0;
            window.togglePlay = togglePlay;
            window.resetSim = resetSim;
            window.toggleTrace = toggleTrace;
            window.playAudio = playAudio;
            
            new p5(s1);
            new p5(s2);
