// 音频配置
        const audioUrls = [
            "/hs/vendor/Edg2bTaWibxvGSTFvrQXT8.mp3",
            "../../assets/vendor/audio/tensorphys/hs/vendor/Nd6znNqiXieih8VXoJcjMh.mp3",
            "../../assets/vendor/audio/tensorphys/hs/vendor/AXgKgNYNgDWT3xe9tMtqV6.mp3"
        ];
        let currentAudio = null;

        function playAudio(index) {
            if (currentAudio) {
                currentAudio.pause();
                currentAudio.currentTime = 0;
            }
            if (index >= 0 && index < audioUrls.length) {
                currentAudio = new Audio(audioUrls[index]);
                currentAudio.play().catch(e => console.log("Audio play failed", e));
            }
        }

        // P5.js 逻辑
        let R = 180; // 固定辅助圆半径
        let gLen = 200; // 重力长度 (弦长)
        let rotationAngle = 0;
        let isPlaying = false;
        let centerX, centerY;
        let isCritical = false; // 是否超过临界值

        function setup() {
            const container = document.getElementById('canvas-container');
            const canvas = createCanvas(container.clientWidth, container.clientHeight);
            canvas.parent('canvas-container');
            centerX = width / 2;
            centerY = height / 2;

            // 事件监听
            document.getElementById('gravitySlider').addEventListener('input', (e) => {
                gLen = parseInt(e.target.value);
                updateData();
            });

            document.getElementById('playBtn').addEventListener('click', () => {
                isPlaying = !isPlaying;
                const btn = document.getElementById('playBtn');
                btn.innerHTML = isPlaying ? 
                    '<span class="text-lg">⏸</span> 暂停演示' : 
                    '<span class="text-lg">▶</span> 自动演示';
                btn.classList.toggle('active');
            });

            document.getElementById('resetBtn').addEventListener('click', () => {
                gLen = 200;
                rotationAngle = 0;
                isPlaying = false;
                document.getElementById('gravitySlider').value = 200;
                document.getElementById('playBtn').innerHTML = '<span class="text-lg">▶</span> 自动演示';
                document.getElementById('playBtn').classList.remove('active');
                updateData();
            });
            
            updateData();
        }

        function windowResized() {
            const container = document.getElementById('canvas-container');
            resizeCanvas(container.clientWidth, container.clientHeight);
            centerX = width / 2;
            centerY = height / 2;
        }

        function updateData() {
            document.getElementById('val-g').innerText = gLen + 'N';
            
            // 计算夹角 theta
            // 弦长 G = 2R * sin(alpha/2), 其中 alpha 是圆心角
            // 矢量三角形顶角 (180-theta) = 圆周角 = alpha/2
            // 所以 G = 2R * sin(180-theta)
            // sin(180-theta) = G / 2R
            // 180-theta = asin(G/2R)
            // theta = 180 - asin(G/2R)
            
            if (gLen > 2 * R) {
                isCritical = true;
                document.getElementById('val-theta').innerText = "ERROR";
                document.getElementById('status-text').innerText = "CRITICAL ERROR";
                document.getElementById('status-text').className = "text-sm font-mono text-cyber-accent animate-pulse";
            } else {
                isCritical = false;
                let sinVal = gLen / (2 * R);
                let topAngle = asin(sinVal);
                let theta = degrees(PI - topAngle);
                document.getElementById('val-theta').innerText = theta.toFixed(1) + '&deg;';
                document.getElementById('status-text').innerText = "SYSTEM STABLE";
                document.getElementById('status-text').className = "text-sm font-mono text-green-400";
            }
        }

        function draw() {
            clear();
            
            // 动画逻辑
            if (isPlaying && !isCritical) {
                rotationAngle += 0.01;
                if (rotationAngle > PI/3) rotationAngle = -PI/3;
            }

            // 绘制辅助圆 (固定大小)
            noFill();
            stroke(0, 240, 255, 50);
            strokeWeight(2);
            drawingContext.setLineDash([10, 10]);
            circle(centerX, centerY, 2 * R);
            drawingContext.setLineDash([]);
            
            // 发光效果
            drawingContext.shadowBlur = 20;
            drawingContext.shadowColor = 'rgba(0, 240, 255, 0.5)';
            stroke(0, 240, 255, 100);
            circle(centerX, centerY, 2 * R);
            drawingContext.shadowBlur = 0;

            // 绘制重力 G (弦)
            // G 始终垂直向下？不，为了配合圆，我们让 G 垂直居中
            // 圆心在 (centerX, centerY)
            // 弦长 gLen
            // 弦心距 d = sqrt(R^2 - (gLen/2)^2)
            // 弦的位置：为了美观，我们让弦水平放置？或者竖直？
            // 原设计 G 是竖直向下的。我们保持 G 竖直向下。
            // 弦的中点在 X 轴上偏移？
            // 设圆心为原点。G 是竖直弦。X坐标 = -d (在左侧) 或 +d
            // 让我们把 G 放在圆的右侧弦位置，这样 F1, F2 指向左边？
            // 或者 G 在中间，圆心偏移？
            // 题目要求：圆直径不变。所以圆心固定在屏幕中心最好。
            // 那么 G (弦) 的位置会随 G 大小变化而移动（弦心距变化）。
            
            let d = 0;
            if (!isCritical) {
                d = sqrt(R*R - (gLen/2)*(gLen/2));
            } else {
                d = 0; // 临界时
            }
            
            // G 是竖直的。圆心在 (centerX, centerY)
            // 弦的 X 坐标。为了让三角形看起来在中间，我们让弦在圆的右侧？
            // 设弦 X = centerX + d
            // G 起点 (centerX + d, centerY - gLen/2)
            // G 终点 (centerX + d, centerY + gLen/2)
            // 这样当 G 变大，d 变小，弦向圆心靠近。当 G=2R，d=0，弦在直径上。
            
            let chordX = centerX + d;
            let gStart = createVector(chordX, centerY - gLen/2);
            let gEnd = createVector(chordX, centerY + gLen/2);

            // 绘制 G
            stroke(255);
            strokeWeight(4);
            drawingContext.shadowBlur = 15;
            drawingContext.shadowColor = 'white';
            
            if (isCritical) {
                // 临界状态：G 变红且断裂
                stroke(255, 0, 60);
                drawingContext.shadowColor = '#FF003C';
                line(centerX, centerY - gLen/2, centerX, centerY - gLen/2 + gLen/3);
                line(centerX, centerY + gLen/2 - gLen/3, centerX, centerY + gLen/2);
                text("WARNING", centerX + 20, centerY);
            } else {
                line(gStart.x, gStart.y, gEnd.x, gEnd.y);
                // 箭头
                noStroke();
                fill(255);
                triangle(gEnd.x, gEnd.y, gEnd.x - 6, gEnd.y - 12, gEnd.x + 6, gEnd.y - 12);
                
                // 文字 G
                textSize(16);
                text("G", gEnd.x + 15, gEnd.y);
            }
            drawingContext.shadowBlur = 0;

            if (!isCritical) {
                // 计算顶点 P
                // P 在圆周上。圆心 (centerX, centerY)
                // 弦在右侧。P 应该在左侧弧上。
                // 弦的两端角度：
                let angStart = atan2(gStart.y - centerY, gStart.x - centerX);
                let angEnd = atan2(gEnd.y - centerY, gEnd.x - centerX);
                
                // P 的基准角度是 PI (180度，正左方)
                // 加上 rotationAngle
                let pAngle = PI + rotationAngle;
                
                let px = centerX + R * cos(pAngle);
                let py = centerY + R * sin(pAngle);

                // 绘制 F1 (G起点 -> P)
                stroke(255, 0, 60); // Cyber Accent
                strokeWeight(3);
                drawingContext.shadowBlur = 10;
                drawingContext.shadowColor = '#FF003C';
                line(gStart.x, gStart.y, px, py);
                
                // F1 箭头
                push();
                translate(px, py);
                rotate(atan2(py - gStart.y, px - gStart.x));
                fill(255, 0, 60);
                noStroke();
                triangle(0, 0, -10, -4, -10, 4);
                pop();

                // 绘制 F2 (P -> G终点)
                stroke(0, 240, 255); // Cyber Primary
                strokeWeight(3);
                drawingContext.shadowBlur = 10;
                drawingContext.shadowColor = '#00F0FF';
                line(px, py, gEnd.x, gEnd.y);
                
                // F2 箭头
                push();
                translate(gEnd.x, gEnd.y);
                rotate(atan2(gEnd.y - py, gEnd.x - px));
                fill(0, 240, 255);
                noStroke();
                triangle(0, 0, -10, -4, -10, 4);
                pop();
                drawingContext.shadowBlur = 0;

                // 交互热区
                if (dist(mouseX, mouseY, px, py) < 30) {
                    cursor('pointer');
                    noFill();
                    stroke(255);
                    circle(px, py, 40);
                    if (mouseIsPressed) {
                        rotationAngle = atan2(mouseY - centerY, mouseX - centerX) - PI;
                    }
                } else {
                    cursor('default');
                }
            }
        }
