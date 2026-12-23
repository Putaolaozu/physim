const canvas = document.getElementById('simCanvas');
        const ctx = canvas.getContext('2d');
        const graphCanvas = document.getElementById('graphCanvas');
        const gCtx = graphCanvas.getContext('2d');

        // State
        let isPlaying = true;
        let time = 0;
        let lastTimestamp = 0;
        let history = [];

        // Params
        let A = 100;
        let omega = 2;
        let phi0 = 0;

        // UI Elements
        const radiusRange = document.getElementById('radiusRange');
        const omegaRange = document.getElementById('omegaRange');
        const phaseRange = document.getElementById('phaseRange');
        const playPauseBtn = document.getElementById('playPauseBtn');
        const resetBtn = document.getElementById('resetBtn');

        function resize() {
            const container = canvas.parentElement;
            canvas.width = container.clientWidth;
            canvas.height = container.clientHeight;
            
            const gContainer = graphCanvas.parentElement;
            graphCanvas.width = gContainer.clientWidth;
            graphCanvas.height = gContainer.clientHeight;
        }

        window.addEventListener('resize', resize);
        resize();

        // Controls
        radiusRange.addEventListener('input', (e) => {
            A = parseFloat(e.target.value);
            document.getElementById('radiusVal').innerText = (A/100).toFixed(1);
        });
        omegaRange.addEventListener('input', (e) => {
            omega = parseFloat(e.target.value);
            document.getElementById('omegaVal').innerText = omega.toFixed(1);
        });
        phaseRange.addEventListener('input', (e) => {
            phi0 = parseFloat(e.target.value);
            document.getElementById('phaseVal').innerText = phi0.toFixed(2);
        });

        playPauseBtn.addEventListener('click', () => {
            isPlaying = !isPlaying;
            playPauseBtn.innerText = isPlaying ? '暂停' : '播放';
        });

        resetBtn.addEventListener('click', () => {
            time = 0;
            history = [];
            if (!isPlaying) {
                isPlaying = true;
                playPauseBtn.innerText = '暂停';
            }
        });

        function drawArrow(ctx, fromx, fromy, tox, toy, color, label = '', width = 2) {
            const headlen = 10;
            const dx = tox - fromx;
            const dy = toy - fromy;
            if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return; // 太短不画
            const angle = Math.atan2(dy, dx);
            ctx.beginPath();
            ctx.moveTo(fromx, fromy);
            ctx.lineTo(tox, toy);
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(tox, toy);
            ctx.lineTo(tox - headlen * Math.cos(angle - Math.PI / 6), toy - headlen * Math.sin(angle - Math.PI / 6));
            ctx.lineTo(tox - headlen * Math.cos(angle + Math.PI / 6), toy - headlen * Math.sin(angle + Math.PI / 6));
            ctx.closePath();
            ctx.fillStyle = color;
            ctx.fill();
            if (label) {
                ctx.fillStyle = color;
                ctx.font = 'bold 14px Arial';
                ctx.fillText(label, tox + 5, toy + 5);
            }
        }

        function drawSpring(ctx, x, y, width, height, coils) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            const step = height / coils;
            for (let i = 0; i < coils; i++) {
                const currY = y + i * step;
                // 模拟立体感：深浅交替
                ctx.strokeStyle = i % 2 === 0 ? '#9CA3AF' : '#4B5563';
                ctx.lineWidth = 2.5;
                ctx.lineTo(x + width, currY + step * 0.25);
                ctx.lineTo(x - width, currY + step * 0.75);
                ctx.lineTo(x, currY + step);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(x, currY + step);
            }
        }

        function draw3DBall(ctx, x, y, radius, color) {
            const gradient = ctx.createRadialGradient(x - radius/3, y - radius/3, radius/10, x, y, radius);
            gradient.addColorStop(0, '#FFFFFF');
            gradient.addColorStop(0.3, color);
            gradient.addColorStop(1, '#000000');
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            ctx.fill();
        }

        function animate(timestamp) {
            if (!lastTimestamp) lastTimestamp = timestamp;
            const dt = (timestamp - lastTimestamp) / 1000;
            lastTimestamp = timestamp;

            if (isPlaying) {
                time += dt;
            }

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            const centerX = canvas.width * 0.35;
            const centerY = canvas.height * 0.5;
            const springX = canvas.width * 0.75;

            // 统一高度对齐：确保右侧图像的 midY 与这里的 centerY 逻辑一致
            // 在 updateGraphs 中会用到这个 centerY 作为基准

            // 1. Draw Coordinate System for Circle
            ctx.beginPath();
            ctx.setLineDash([]);
            ctx.strokeStyle = '#9CA3AF';
            ctx.lineWidth = 1;
            // X-axis
            ctx.moveTo(centerX - A - 40, centerY);
            ctx.lineTo(centerX + A + 40, centerY);
            // Y-axis
            ctx.moveTo(centerX, centerY - A - 40);
            ctx.lineTo(centerX, centerY + A + 40);
            ctx.stroke();
            
            // Axis Labels
            ctx.fillStyle = '#6B7280';
            ctx.font = 'italic 14px Times New Roman';
            ctx.fillText('x', centerX + A + 45, centerY + 5);
            ctx.fillText('y', centerX - 5, centerY - A - 45);
            ctx.fillText('O', centerX - 15, centerY + 15);

            // 2. Draw Circle
            ctx.beginPath();
            ctx.arc(centerX, centerY, A, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(139, 92, 246, 0.8)'; // 更清晰的圆
            ctx.lineWidth = 2;
            ctx.stroke();

            // 3. Ball Position & Logic
            const angle = omega * time + phi0;
            const ballX = centerX + A * Math.cos(angle);
            const ballY = centerY - A * Math.sin(angle);
            const projY = ballY;
            const displacementY = centerY - projY; // 向上为正

            // Radius Line (虚线连接小球和圆心)
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.lineTo(ballX, ballY);
            ctx.strokeStyle = 'rgba(139, 92, 246, 0.6)';
            ctx.setLineDash([4, 4]);
            ctx.stroke();
            ctx.setLineDash([]);

            // 4. Projection Point on Y-axis & Displacement Vector
            ctx.beginPath();
            ctx.setLineDash([2, 2]);
            ctx.moveTo(ballX, ballY);
            ctx.lineTo(centerX, projY);
            ctx.strokeStyle = 'rgba(139, 92, 246, 0.4)';
            ctx.stroke();
            ctx.setLineDash([]);
            
            // 竖直位移矢量 y (加粗清晰)
            drawArrow(ctx, centerX, centerY, centerX, projY, '#F472B6', 'y', 3);
            draw3DBall(ctx, centerX, projY, 6, '#F472B6'); // Y轴上的投影点

            // 5. Spring Oscillator Reference Lines (平衡位置和最大位移)
            ctx.beginPath();
            ctx.setLineDash([8, 4]);
            ctx.strokeStyle = 'rgba(139, 92, 246, 0.3)';
            ctx.lineWidth = 1.5;
            // 平衡位置
            ctx.moveTo(springX - 60, centerY);
            ctx.lineTo(springX + 60, centerY);
            // 最大位移 (上)
            ctx.moveTo(springX - 40, centerY - A);
            ctx.lineTo(springX + 40, centerY - A);
            // 最大位移 (下)
            ctx.moveTo(springX - 40, centerY + A);
            ctx.lineTo(springX + 40, centerY + A);
            ctx.stroke();
            ctx.setLineDash([]);
            
            ctx.fillStyle = 'rgba(139, 92, 246, 0.8)';
            ctx.font = 'bold 12px Arial';
            ctx.fillText('平衡位置', springX + 65, centerY + 5);
            ctx.fillText('+A', springX + 45, centerY - A + 5);
            ctx.fillText('-A', springX + 45, centerY + A + 5);

            // 6. Horizontal Sync Line (连接小球、投影点和振子)
            ctx.beginPath();
            ctx.moveTo(centerX, projY);
            ctx.lineTo(springX, projY);
            ctx.strokeStyle = 'rgba(244, 114, 182, 0.2)';
            ctx.setLineDash([5, 5]);
            ctx.stroke();
            ctx.setLineDash([]);

            // 7. Ball and Oscillator
            draw3DBall(ctx, ballX, ballY, 10, '#8B5CF6');

            // 8. Spring Oscillator (Vertical)
            const springBaseY = 20; // 弹簧悬点固定在画布顶部
            const springCurrentHeight = projY - springBaseY;
            drawSpring(ctx, springX, springBaseY, 12, springCurrentHeight, 25); 
            draw3DBall(ctx, springX, projY, 12, '#8B5CF6');

            // 9. Vectors with Parallelogram Rule
            if (document.getElementById('showVelocity').checked) {
                const vScale = 0.8; // 稍微加大
                const vx = -A * omega * Math.sin(angle) * vScale;
                const vy = -A * omega * Math.cos(angle) * vScale;
                // Components
                drawArrow(ctx, ballX, ballY, ballX + vx, ballY, 'rgba(16, 185, 129, 0.5)', 'v_x');
                drawArrow(ctx, ballX, ballY, ballX, ballY + vy, 'rgba(16, 185, 129, 0.5)', 'v_y');
                // Parallelogram
                ctx.setLineDash([3, 3]);
                ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
                ctx.strokeRect(ballX, ballY, vx, vy);
                ctx.setLineDash([]);
                // Resultant
                drawArrow(ctx, ballX, ballY, ballX + vx, ballY + vy, '#10B981', 'v', 3);
            }

            if (document.getElementById('showForce').checked) {
                const fScale = 0.2; // 稍微加大
                const fx = -A * omega * omega * Math.cos(angle) * fScale;
                const fy = A * omega * omega * Math.sin(angle) * fScale;
                
                // 在圆周小球上显示分解
                drawArrow(ctx, ballX, ballY, ballX + fx, ballY, 'rgba(239, 68, 68, 0.5)', 'F_x');
                drawArrow(ctx, ballX, ballY, ballX, ballY + fy, 'rgba(239, 68, 68, 0.5)', 'F_y');
                // Parallelogram
                ctx.setLineDash([3, 3]);
                ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
                ctx.strokeRect(ballX, ballY, fx, fy);
                ctx.setLineDash([]);
                drawArrow(ctx, ballX, ballY, ballX + fx, ballY + fy, '#EF4444', 'F_向', 3);

                // 在振子球上显示回复力 F = -ky (即向心力的竖直分量 Fy)
                drawArrow(ctx, springX, projY, springX, projY + fy, '#EF4444', 'F_回', 4);
                
                // 动态显示 F = -ky 关系
                ctx.fillStyle = '#EF4444';
                ctx.font = 'bold 14px Arial';
                const k_eff = (omega * omega).toFixed(2);
                ctx.fillText(`F_回 = -${k_eff}y`, springX - 70, projY + fy/2);
            }

            // 10. Graphs & Status
            updateGraphs(displacementY, projY);
            
            document.getElementById('timeVal').innerText = time.toFixed(2);
            document.getElementById('xVal').innerText = (displacementY/100).toFixed(2);
            document.getElementById('vVal').innerText = (A*omega*Math.cos(angle)/100).toFixed(2);
            document.getElementById('aVal').innerText = (-A*omega*omega*Math.sin(angle)/100).toFixed(2);

            requestAnimationFrame(animate);
        }

        function updateGraphs(currentY, absoluteY) {
            if (isPlaying) {
                const angle = omega * time + phi0;
                history.push({
                    t: time,
                    y: currentY,
                    absY: absoluteY,
                    v: A * omega * Math.cos(angle),
                    a: -A * omega * omega * Math.sin(angle)
                });
                if (history.length > 2000) history.shift();
            }

            gCtx.clearRect(0, 0, graphCanvas.width, graphCanvas.height);
            
            // 绝对对齐逻辑：直接使用仿真画布的 centerY 映射到图像画布
            // 确保两个 canvas 的高度和在页面中的位置是完全一致的
            const midY = graphCanvas.height * 0.5; 

            const scaleX = 60; 
            const scaleY = 1.0; 

            // Graph Axes
            gCtx.beginPath();
            gCtx.setLineDash([]);
            gCtx.strokeStyle = '#9CA3AF';
            gCtx.lineWidth = 2;
            // y-axis
            gCtx.moveTo(30, 20);
            gCtx.lineTo(30, graphCanvas.height - 20);
            // t-axis
            gCtx.moveTo(30, midY);
            gCtx.lineTo(graphCanvas.width - 20, midY);
            gCtx.stroke();

            // 绘制图像振幅虚线 (与振子同步高度)
            gCtx.beginPath();
            gCtx.setLineDash([8, 4]);
            gCtx.strokeStyle = 'rgba(139, 92, 246, 0.3)';
            gCtx.lineWidth = 1.5;
            gCtx.moveTo(30, midY - A);
            gCtx.lineTo(graphCanvas.width - 20, midY - A);
            gCtx.moveTo(30, midY + A);
            gCtx.lineTo(graphCanvas.width - 20, midY + A);
            gCtx.stroke();
            gCtx.setLineDash([]);
            
            gCtx.fillStyle = 'rgba(139, 92, 246, 0.8)';
            gCtx.font = 'bold 12px Arial';
            gCtx.fillText('+A', 5, midY - A + 5);
            gCtx.fillText('-A', 5, midY + A + 5);
            
            gCtx.fillStyle = '#6B7280';
            gCtx.font = 'bold 14px Arial';
            gCtx.fillText('y', 40, 30);
            gCtx.fillText('t', graphCanvas.width - 35, midY + 20);

            if (history.length < 2) return;

            // 从左向右延伸逻辑：固定起点在左侧坐标轴
            const startTime = history[0].t;
            const maxDuration = (graphCanvas.width - 60) / scaleX;
            
            // 如果时间超过画布宽度，则滚动
            let offsetT = 0;
            const currentDuration = history[history.length - 1].t - startTime;
            if (currentDuration > maxDuration) {
                offsetT = currentDuration - maxDuration;
            }

            // 关键：y 坐标直接使用 midY - p[prop] * scaleY，确保与左侧 centerY - y 逻辑完全一致
            drawCurve(history, 'y', '#8B5CF6', startTime + offsetT, scaleX, scaleY, midY);
            if (document.getElementById('showVGraph').checked) drawCurve(history, 'v', '#10B981', startTime + offsetT, scaleX, scaleY * 0.5, midY);
            if (document.getElementById('showAGraph').checked) drawCurve(history, 'a', '#EF4444', startTime + offsetT, scaleX, scaleY * 0.2, midY);

            // Sync Indicator
            const lastPoint = history[history.length - 1];
            const indicatorX = 30 + (lastPoint.t - (startTime + offsetT)) * scaleX;
            const indicatorY = midY - lastPoint.y * scaleY;
            
            // 绘制当前点的小球，增强同步感
            gCtx.beginPath();
            gCtx.arc(indicatorX, indicatorY, 4, 0, Math.PI * 2);
            gCtx.fillStyle = '#8B5CF6';
            gCtx.fill();

            // 跨画布同步虚线
            ctx.beginPath();
            ctx.setLineDash([5, 5]);
            ctx.moveTo(canvas.width * 0.75, lastPoint.absY);
            // 逻辑上引导至右侧画布的当前点高度
            ctx.strokeStyle = 'rgba(139, 92, 246, 0.15)';
            ctx.stroke();
        }

        function drawCurve(data, prop, color, startTime, scaleX, scaleY, midY) {
            gCtx.beginPath();
            let first = true;
            data.forEach(p => {
                if (p.t < startTime) return;
                const x = 30 + (p.t - startTime) * scaleX;
                const y = midY - p[prop] * scaleY;
                if (first) { gCtx.moveTo(x, y); first = false; }
                else gCtx.lineTo(x, y);
            });
            gCtx.strokeStyle = color;
            gCtx.lineWidth = 3; // 更粗更漂亮的线条
            gCtx.stroke();
        }

        requestAnimationFrame(animate);
