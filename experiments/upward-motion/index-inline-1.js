(function() {
        // ---------- DOM 元素 ----------
        const canvas = document.getElementById('simulation-canvas');
        const ctx = canvas.getContext('2d');
        
        // 滑动条
        const heightSlider = document.getElementById('height');
        const velocitySlider = document.getElementById('velocity');
        const gravitySlider = document.getElementById('gravity');
        const heightVal = document.getElementById('height-value');
        const velocityVal = document.getElementById('velocity-value');
        const gravityVal = document.getElementById('gravity-value');
        
        // 按钮
        const startBtn = document.getElementById('start-btn');
        const pauseBtn = document.getElementById('pause-btn');
        const resetBtn = document.getElementById('reset-btn');
        
        // 数据显示区
        const currentHeightSpan = document.getElementById('current-height');
        const currentTimeSpan = document.getElementById('current-time');
        const currentVelocitySpan = document.getElementById('current-velocity');
        const directionSpan = document.getElementById('velocity-direction');
        const maxHeightSpan = document.getElementById('max-height');
        const totalTimeSpan = document.getElementById('total-time');
        const riseTimeSpan = document.getElementById('rise-time');
        const impactVelocitySpan = document.getElementById('impact-velocity');
        
        // ---------- 物理参数 ----------
        let h0 = 15;          // 初始高度(m)
        let v0 = 20;          // 初速度(m/s) 向上为正
        let g = 9.8;          // 重力加速度(m/s²)
        
        // 运动状态
        let currentTime = 0;          // 当前经过时间 (秒)
        let isAnimating = false;       // 是否正在运行动画
        let animationId = null;
        let currentY = h0;              // 当前高度实时更新
        
        // 运动边界: 落地时间为总时间 (从初始高度到落地)
        let totalFlightTime = 0;
        let maxAltitude = 0;
        let riseDuration = 0;
        let landingSpeed = 0;
        
        // 缓存理论值 (根据当前参数实时刷新)
        function updateTheoreticalValues() {
            // 最大高度: h_max = h0 + v0^2/(2g)
            maxAltitude = h0 + (v0 * v0) / (2 * g);
            // 上升时间: t_up = v0/g
            riseDuration = v0 / g;
            // 落地速度 (取向下为正大小) v_land = sqrt(v0^2 + 2*g*h0)  方向向下
            landingSpeed = Math.sqrt(v0 * v0 + 2 * g * h0);
            // 总运动时间 (从抛出到落地) 解方程 h0 + v0*t - 0.5*g*t^2 = 0 => 0.5*g*t^2 - v0*t - h0 = 0
            let discriminant = v0 * v0 + 2 * g * h0;
            totalFlightTime = (v0 + Math.sqrt(discriminant)) / g;
            
            // 更新理论数据显示
            maxHeightSpan.innerText = maxAltitude.toFixed(2) + ' m';
            riseTimeSpan.innerText = riseDuration.toFixed(2) + ' s';
            totalTimeSpan.innerText = totalFlightTime.toFixed(2) + ' s';
            impactVelocitySpan.innerText = landingSpeed.toFixed(2) + ' m/s';
        }
        
        // 根据当前时间获取高度、速度 (物理模型)
        function getPhysicsState(time) {
            if (time < 0) time = 0;
            // 高度公式: h = h0 + v0*t - 0.5*g*t^2
            let height = h0 + v0 * time - 0.5 * g * time * time;
            let velocity = v0 - g * time;
            // 落地判定: 如果高度 <= 0 则钳位为0, 速度理论上变为落地后速度0(静止)
            let isOnGround = false;
            if (height <= 0) {
                height = 0;
                isOnGround = true;
            }
            if (isOnGround && time > 0) {
                velocity = 0;
            }
            return { height, velocity, isOnGround };
        }
        
        // 刷新实时显示面板 (基于当前时间)
        function updateRealTimeDisplay() {
            const state = getPhysicsState(currentTime);
            let hNow = state.height;
            let vNow = state.velocity;
            currentY = hNow;
            
            currentHeightSpan.innerText = hNow.toFixed(2) + ' m';
            currentTimeSpan.innerText = currentTime.toFixed(2) + ' s';
            currentVelocitySpan.innerText = Math.abs(vNow).toFixed(2) + ' m/s';
            // 速度方向判断
            if (state.isOnGround) {
                directionSpan.innerText = '静止';
            } else if (vNow > 0.01) {
                directionSpan.innerText = '向上 ↑';
            } else if (vNow < -0.01) {
                directionSpan.innerText = '向下 ↓';
            } else {
                directionSpan.innerText = '瞬时静止';
            }
        }
        
        // 刷新所有参数滑动条数值和重新计算理论值，重置运动状态（如果不在动画中强制重置）
        function syncSlidersAndParams() {
            h0 = parseFloat(heightSlider.value);
            v0 = parseFloat(velocitySlider.value);
            g = parseFloat(gravitySlider.value);
            
            heightVal.innerText = h0;
            velocityVal.innerText = v0;
            gravityVal.innerText = g.toFixed(1);
            
            updateTheoreticalValues();
            
            // 如果当前时间超出新的总飞行时间或小于0，做边界保护
            if (currentTime > totalFlightTime) {
                currentTime = totalFlightTime;
            }
            if (currentTime < 0) currentTime = 0;
            const state = getPhysicsState(currentTime);
            currentY = state.height;
            updateRealTimeDisplay();
        }
        
        // 重置动画 (保持参数不变，时间归零)
        function resetSimulation() {
            if (animationId) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
            isAnimating = false;
            currentTime = 0;
            syncSlidersAndParams();   // 重新基于当前滑块计算理论值并且更新实时数据
            drawCanvas();              // 立即绘制初始位置
        }
        
        // 开始/继续动画
        function startAnimation() {
            if (isAnimating) return;
            // 如果已经落地且时间>=总时间，重置再启动？更符合直觉：若已落地，重置再开始或者继续无效；我们做智能处理：若当前时间 >= totalFlightTime - 0.001 且落地，重置后再启动。
            const groundState = getPhysicsState(currentTime);
            if (groundState.isOnGround && currentTime >= totalFlightTime - 0.001) {
                resetSimulation();
            }
            isAnimating = true;
            let lastTimestamp = null;
            let lastTime = currentTime;
            
            function animate(nowMs) {
                if (!isAnimating) return;
                if (!lastTimestamp) {
                    lastTimestamp = nowMs;
                    requestAnimationFrame(animate);
                    return;
                }
                // 时间差(秒)
                let delta = Math.min(0.05, (nowMs - lastTimestamp) / 1000);
                if (delta <= 0) {
                    lastTimestamp = nowMs;
                    requestAnimationFrame(animate);
                    return;
                }
                lastTimestamp = nowMs;
                let newTime = currentTime + delta;
                // 超出落地时间则钳位，停止动画
                if (newTime >= totalFlightTime) {
                    newTime = totalFlightTime;
                    currentTime = newTime;
                    const finalState = getPhysicsState(currentTime);
                    currentY = finalState.height;
                    updateRealTimeDisplay();
                    drawCanvas();
                    isAnimating = false;
                    if (animationId) cancelAnimationFrame(animationId);
                    animationId = null;
                    return;
                }
                currentTime = newTime;
                const state = getPhysicsState(currentTime);
                currentY = state.height;
                updateRealTimeDisplay();
                drawCanvas();
                animationId = requestAnimationFrame(animate);
            }
            
            if (animationId) cancelAnimationFrame(animationId);
            animationId = requestAnimationFrame(animate);
        }
        
        // 暂停动画
        function pauseAnimation() {
            if (!isAnimating) return;
            isAnimating = false;
            if (animationId) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
        }
        
        // ---------- Canvas 绘制 (全屏感且适配尺寸) ----------
        function drawCanvas() {
            // 确保画布尺寸适应显示区域，保留宽高比, 但实际canvas像素尺寸固定500*500，缩放适配CSS
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            canvas.width = 500;
            canvas.height = 500;
            ctx.clearRect(0, 0, 500, 500);
            
            // 背景: 深邃星空黑渐变 (黑色主基调，协调)
            const grad = ctx.createLinearGradient(0, 0, 0, 500);
            grad.addColorStop(0, '#03070f');
            grad.addColorStop(1, '#00101c');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 500, 500);
            
            // 绘制辅助网格线 (科技感)
            ctx.strokeStyle = '#1e6f8f';
            ctx.lineWidth = 0.6;
            for (let i = 0; i <= 5; i++) {
                let yPos = 50 + i * 80;
                ctx.beginPath();
                ctx.moveTo(40, yPos);
                ctx.lineTo(460, yPos);
                ctx.stroke();
            }
            for (let i = 0; i <= 4; i++) {
                let xPos = 70 + i * 90;
                ctx.beginPath();
                ctx.moveTo(xPos, 30);
                ctx.lineTo(xPos, 470);
                ctx.stroke();
            }
            
            // 定义坐标映射: Y轴底部为地面，顶部为最大理论高度之上范围
            // 参考高度范围: 0 到 maxAltitude + 5 (至少显示最高点)
            let maxDisplayHeight = Math.max(maxAltitude + 3, h0 + 2, 25);
            let groundY = 470;          // canvas 底部留边距30
            let topY = 50;              // 天花板留白
            
            // 映射函数: 真实高度 -> canvas Y
            function mapHeightToY(heightReal) {
                let hRealClamped = Math.min(maxDisplayHeight, Math.max(0, heightReal));
                let ratio = hRealClamped / maxDisplayHeight;
                // 翻转: 高度0 => groundY, 最大高度 => topY
                return groundY - ratio * (groundY - topY);
            }
            
            // 绘制地面 (发光地平面)
            ctx.shadowBlur = 0;
            ctx.beginPath();
            ctx.moveTo(20, groundY);
            ctx.lineTo(480, groundY);
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#0fc7ff';
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(20, groundY+2);
            ctx.lineTo(480, groundY+2);
            ctx.strokeStyle = '#2b7c9e';
            ctx.lineWidth = 1;
            ctx.stroke();
            
            // 绘制运动轨迹(实时点+虚线)
            ctx.beginPath();
            ctx.setLineDash([6, 8]);
            ctx.strokeStyle = '#5cc8ff';
            ctx.lineWidth = 1.5;
            // 简易绘制模拟最近轨迹：从时间0到当前时间的分段，计算若干个点
            ctx.beginPath();
            let steps = 40;
            let startPoint = null;
            for (let i = 0; i <= steps; i++) {
                let t = (currentTime * i) / steps;
                let ht = getPhysicsState(t).height;
                if (ht < 0) ht = 0;
                let yCoord = mapHeightToY(ht);
                let xCoord = 250;
                if (startPoint === null) {
                    startPoint = { x: xCoord, y: yCoord };
                    ctx.moveTo(xCoord, yCoord);
                } else {
                    ctx.lineTo(xCoord, yCoord);
                }
            }
            ctx.stroke();
            ctx.setLineDash([]);
            
            // 绘制球体 (模拟小球)
            let ballY = mapHeightToY(currentY);
            let ballX = 250;
            // 发光球
            ctx.shadowBlur = 12;
            ctx.shadowColor = '#00ccff';
            ctx.beginPath();
            ctx.arc(ballX, ballY, 18, 0, Math.PI * 2);
            ctx.fillStyle = '#ffd966';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ballX, ballY, 13, 0, Math.PI * 2);
            ctx.fillStyle = '#ffb347';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(ballX, ballY, 6, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
            ctx.shadowBlur = 0;
            
            // 添加速度箭头指示
            let stateNow = getPhysicsState(currentTime);
            if (!stateNow.isOnGround && Math.abs(stateNow.velocity) > 0.1) {
                ctx.beginPath();
                let arrowLength = 28;
                let dirY = (stateNow.velocity > 0) ? -1 : 1;
                let arrowStartX = ballX + 24;
                let arrowStartY = ballY;
                let arrowEndX = ballX + 24;
                let arrowEndY = ballY + dirY * arrowLength;
                ctx.moveTo(arrowStartX, arrowStartY);
                ctx.lineTo(arrowEndX, arrowEndY);
                ctx.lineWidth = 2.5;
                ctx.strokeStyle = stateNow.velocity > 0 ? '#88ff88' : '#ff8888';
                ctx.stroke();
                // 箭头三角形
                ctx.beginPath();
                let angle = stateNow.velocity > 0 ? -Math.PI/2 : Math.PI/2;
                let arrowHeadX = arrowEndX;
                let arrowHeadY = arrowEndY;
                ctx.moveTo(arrowHeadX, arrowHeadY);
                ctx.lineTo(arrowHeadX - 6, arrowHeadY + (dirY * -6));
                ctx.lineTo(arrowHeadX + 6, arrowHeadY + (dirY * -6));
                ctx.fillStyle = stateNow.velocity > 0 ? '#aaffaa' : '#ffaaaa';
                ctx.fill();
            }
            
            // 显示高度文字
            ctx.font = "bold 14px 'Segoe UI'";
            ctx.fillStyle = "#caf0ff";
            ctx.shadowBlur = 2;
            ctx.fillText(`高度: ${currentY.toFixed(2)} m`, ballX - 45, ballY - 15);
            ctx.fillStyle = "#ffffff";
            ctx.font = "12px monospace";
            ctx.fillText(`t = ${currentTime.toFixed(2)} s`, 20, 40);
            ctx.fillStyle = "#bbddff";
            ctx.fillText(`v₀=${v0}m/s  g=${g.toFixed(1)}m/s²`, 20, 70);
            ctx.shadowBlur = 0;
        }
        
        // 监听滑块事件 (在非动画重置参数时，重置运动时间并重绘)
        function onParamChange() {
            if (isAnimating) {
                pauseAnimation();
            }
            // 重置运动时间为0
            currentTime = 0;
            syncSlidersAndParams();
            drawCanvas();
        }
        
        // 绑定事件
        heightSlider.addEventListener('input', () => {
            onParamChange();
        });
        velocitySlider.addEventListener('input', () => {
            onParamChange();
        });
        gravitySlider.addEventListener('input', () => {
            onParamChange();
        });
        
        startBtn.addEventListener('click', startAnimation);
        pauseBtn.addEventListener('click', pauseAnimation);
        resetBtn.addEventListener('click', resetSimulation);
        
        // 初始化
        function init() {
            syncSlidersAndParams();
            currentTime = 0;
            isAnimating = false;
            drawCanvas();
            // 自适应画布大小保证全屏体验
            window.addEventListener('resize', () => drawCanvas());
        }
        
        init();
    })();
