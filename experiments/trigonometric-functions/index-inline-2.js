// 单位圆参数
        const circleCenter = { x: 200, y: 200 };
        const circleRadius = 150;
        let currentAngle = 0; // 弧度 (-2π 到 2π)
        let isDragging = false;
        let isPlaying = false;
        let animationId = null;
        let dragStartAngle = 0;
        let rotationDirection = 1; // 1 表示逆时针，-1 表示顺时针
        let currentFunction = 'sin'; // 当前显示的函数

        // 函数图像参数
        const graphWidth = 800;
        const graphHeight = 400;
        const graphScaleX = graphWidth / (4 * Math.PI); // 显示-2π到2π
        const graphScaleY = 150; // 放大倍数便于观察
        const graphOffsetX = graphWidth / 2; // x轴偏移量
        const graphOffsetY = graphHeight / 2; // y轴偏移量

        // 单位圆画布
        const unitCircleCanvas = document.getElementById('unitCircle');
        const ctxCircle = unitCircleCanvas.getContext('2d');

        // 函数图像画布
        const functionGraphCanvas = document.getElementById('functionGraph');
        const ctxGraph = functionGraphCanvas.getContext('2d');

        // DOM元素
        const angleSlider = document.getElementById('angleSlider');
        const angleInput = document.getElementById('angleInput');
        const angleDegElement = document.getElementById('angleDeg');
        const angleRadElement = document.getElementById('angleRad');
        const sinValueElement = document.getElementById('sinValue');
        const cosValueElement = document.getElementById('cosValue');
        const sinFractionElement = document.getElementById('sinFraction');
        const cosFractionElement = document.getElementById('cosFraction');
        const playPauseBtn = document.getElementById('playPauseBtn');
        const resetBtn = document.getElementById('resetBtn');
        const directionBtn = document.getElementById('directionBtn');
        const sineBtn = document.getElementById('sineBtn');
        const cosineBtn = document.getElementById('cosineBtn');
        const functionTitle = document.getElementById('functionTitle');

        // 特殊角度的三角函数值（分数形式）
        const specialAngles = {
            '0': { sin: '0', cos: '1' },
            '30': { sin: '1/2', cos: '√3/2' },
            '45': { sin: '√2/2', cos: '√2/2' },
            '60': { sin: '√3/2', cos: '1/2' },
            '90': { sin: '1', cos: '0' },
            '120': { sin: '√3/2', cos: '-1/2' },
            '135': { sin: '√2/2', cos: '-√2/2' },
            '150': { sin: '1/2', cos: '-√3/2' },
            '180': { sin: '0', cos: '-1' },
            '210': { sin: '-1/2', cos: '-√3/2' },
            '225': { sin: '-√2/2', cos: '-√2/2' },
            '240': { sin: '-√3/2', cos: '-1/2' },
            '270': { sin: '-1', cos: '0' },
            '300': { sin: '-√3/2', cos: '1/2' },
            '315': { sin: '-√2/2', cos: '√2/2' },
            '330': { sin: '-1/2', cos: '√3/2' },
            '360': { sin: '0', cos: '1' }
        };

        // 绘制单位圆
        function drawUnitCircle() {
            ctxCircle.clearRect(0, 0, 400, 400);
            
            // 绘制坐标轴
            ctxCircle.strokeStyle = '#666';
            ctxCircle.lineWidth = 1;
            ctxCircle.beginPath();
            ctxCircle.moveTo(0, circleCenter.y);
            ctxCircle.lineTo(400, circleCenter.y); // x轴
            ctxCircle.moveTo(circleCenter.x, 0);
            ctxCircle.lineTo(circleCenter.x, 400); // y轴
            ctxCircle.stroke();

            // 绘制坐标轴刻度和单位
            drawAxisMarkers();

            // 绘制单位圆
            ctxCircle.beginPath();
            ctxCircle.arc(circleCenter.x, circleCenter.y, circleRadius, 0, 2 * Math.PI);
            ctxCircle.strokeStyle = '#3B82F6';
            ctxCircle.lineWidth = 2;
            ctxCircle.stroke();
            ctxCircle.fillStyle = '#3B82F6';
            ctxCircle.fillText('单位圆 (r=1)', circleCenter.x + 80, circleCenter.y + 20);

            // 计算点坐标
            const pointX = circleCenter.x + circleRadius * Math.cos(currentAngle);
            const pointY = circleCenter.y - circleRadius * Math.sin(currentAngle); // 画布y轴向下，需反转

            // 绘制角度射线
            ctxCircle.beginPath();
            ctxCircle.moveTo(circleCenter.x, circleCenter.y);
            ctxCircle.lineTo(pointX, pointY);
            ctxCircle.strokeStyle = '#F97316';
            ctxCircle.lineWidth = 2;
            ctxCircle.stroke();

            // 绘制点P
            ctxCircle.beginPath();
            ctxCircle.arc(pointX, pointY, 8, 0, 2 * Math.PI);
            ctxCircle.fillStyle = '#F97316';
            ctxCircle.fill();
            ctxCircle.strokeStyle = '#ffffff';
            ctxCircle.lineWidth = 2;
            ctxCircle.stroke();
            ctxCircle.fillText('P', pointX + 10, pointY - 5);

            // 绘制正弦线（对边）
            if (Math.abs(Math.cos(currentAngle)) > 0.01) { // 避免接近90度/270度时线条过长
                ctxCircle.beginPath();
                ctxCircle.moveTo(pointX, pointY);
                ctxCircle.lineTo(pointX, circleCenter.y);
                ctxCircle.strokeStyle = '#22C55E'; // 绿色表示正弦
                ctxCircle.setLineDash([5, 3]);
                ctxCircle.lineWidth = 1.5;
                ctxCircle.stroke();
                ctxCircle.setLineDash([]);
                ctxCircle.fillText('对边 (y)', pointX + 5, (pointY + circleCenter.y) / 2);
            }

            // 绘制余弦线（邻边）
            if (Math.abs(Math.sin(currentAngle)) > 0.01) { // 避免接近0度/180度时线条过长
                ctxCircle.beginPath();
                ctxCircle.moveTo(circleCenter.x, circleCenter.y);
                ctxCircle.lineTo(pointX, circleCenter.y);
                ctxCircle.strokeStyle = '#14B8A6'; // 青色表示余弦
                ctxCircle.setLineDash([5, 3]);
                ctxCircle.lineWidth = 1.5;
                ctxCircle.stroke();
                ctxCircle.setLineDash([]);
                ctxCircle.fillText('邻边 (x)', (pointX + circleCenter.x) / 2, circleCenter.y - 15);
            }

            // 标注坐标
            ctxCircle.fillStyle = '#1F2937';
            ctxCircle.fillText(`x = ${Math.cos(currentAngle).toFixed(2)}`, pointX + 20, pointY);
            ctxCircle.fillText(`y = ${Math.sin(currentAngle).toFixed(2)}`, pointX + 20, pointY + 20);
            
            // 绘制旋转方向指示
            drawRotationIndicator();
            
            // 绘制角度标记
            drawAngleIndicator();
        }

        // 绘制旋转方向指示
        function drawRotationIndicator() {
            ctxCircle.fillStyle = '#666';
            ctxCircle.font = '12px Arial';
            const directionText = rotationDirection === 1 ? '逆时针旋转 (正方向)' : '顺时针旋转 (负方向)';
            ctxCircle.fillText(directionText, circleCenter.x - 80, circleCenter.y + circleRadius + 20);
        }

        // 绘制角度标记
        function drawAngleIndicator() {
            const degrees = currentAngle * (180 / Math.PI);
            const absDegrees = Math.abs(degrees);
            
            ctxCircle.fillStyle = '#666';
            ctxCircle.font = '12px Arial';
            
            // 只在角度不为0时显示
            if (degrees !== 0) {
                // 计算角度圆弧的半径
                const arcRadius = circleRadius / 3;
                
                // 绘制角度圆弧
                ctxCircle.beginPath();
                ctxCircle.arc(circleCenter.x, circleCenter.y, arcRadius, 0, -currentAngle, degrees < 0);
                ctxCircle.strokeStyle = '#666';
                ctxCircle.setLineDash([3, 2]);
                ctxCircle.lineWidth = 1;
                ctxCircle.stroke();
                ctxCircle.setLineDash([]);
                
                // 计算角度文本位置
                const textAngle = currentAngle / 2;
                const textX = circleCenter.x + arcRadius * 1.3 * Math.cos(textAngle);
                const textY = circleCenter.y - arcRadius * 1.3 * Math.sin(textAngle);
                
                // 显示角度值
                ctxCircle.fillText(`${Math.round(degrees)}°`, textX, textY);
            }
        }

        // 绘制坐标轴刻度
        function drawAxisMarkers() {
            ctxCircle.fillStyle = '#666';
            ctxCircle.font = '12px Arial';
            
            // x轴刻度
            for (let i = -1; i <= 1; i++) {
                if (i === 0) continue; // 跳过原点
                const x = circleCenter.x + i * circleRadius;
                ctxCircle.beginPath();
                ctxCircle.moveTo(x, circleCenter.y - 5);
                ctxCircle.lineTo(x, circleCenter.y + 5);
                ctxCircle.stroke();
                ctxCircle.fillText(`${i}`, x - 5, circleCenter.y + 20);
            }
            
            // y轴刻度
            for (let i = -1; i <= 1; i++) {
                if (i === 0) continue; // 跳过原点
                const y = circleCenter.y - i * circleRadius;
                ctxCircle.beginPath();
                ctxCircle.moveTo(circleCenter.x - 5, y);
                ctxCircle.lineTo(circleCenter.x + 5, y);
                ctxCircle.stroke();
                ctxCircle.fillText(`${i}`, circleCenter.x + 10, y + 4);
            }
            
            // 标注原点
            ctxCircle.fillText('O', circleCenter.x - 15, circleCenter.y + 20);
        }

        // 绘制函数图像
        function drawFunctionGraph() {
            ctxGraph.clearRect(0, 0, graphWidth, graphHeight);
            
            // 绘制坐标轴
            ctxGraph.strokeStyle = '#666';
            ctxGraph.lineWidth = 1;
            ctxGraph.beginPath();
            ctxGraph.moveTo(0, graphOffsetY);
            ctxGraph.lineTo(graphWidth, graphOffsetY); // x轴
            ctxGraph.moveTo(graphOffsetX, 0);
            ctxGraph.lineTo(graphOffsetX, graphHeight); // y轴
            ctxGraph.stroke();

            // 绘制x轴刻度（-2π到2π）
            ctxGraph.fillStyle = '#666';
            ctxGraph.font = '12px Arial';
            for (let i = -2; i <= 2; i++) {
                if (i === 0) continue; // 跳过原点
                const x = graphOffsetX + i * Math.PI * graphScaleX;
                ctxGraph.beginPath();
                ctxGraph.moveTo(x, graphOffsetY - 5);
                ctxGraph.lineTo(x, graphOffsetY + 5);
                ctxGraph.stroke();
                
                let label = i === 1 ? 'π' : i === -1 ? '-π' : 
                           i === 2 ? '2π' : i === -2 ? '-2π' : 
                           `${i}π`;
                ctxGraph.fillText(label, x - 12, graphOffsetY + 20);
            }

            // 绘制y轴刻度（-1到1）
            for (let i = -1; i <= 1; i++) {
                if (i === 0) continue; // 跳过原点
                const y = graphOffsetY - i * graphScaleY;
                ctxGraph.beginPath();
                ctxGraph.moveTo(graphOffsetX - 5, y);
                ctxGraph.lineTo(graphOffsetX + 5, y);
                ctxGraph.stroke();
                ctxGraph.fillText(`${i}`, graphOffsetX + 10, y + 4);
            }

            // 绘制函数曲线
            const functionColor = currentFunction === 'sin' ? '#22C55E' : '#14B8A6';
            ctxGraph.strokeStyle = functionColor;
            ctxGraph.lineWidth = 2;
            ctxGraph.beginPath();
            
            for (let x = 0; x < graphWidth; x++) {
                const angle = (x - graphOffsetX) / graphScaleX;
                const y = graphOffsetY - (currentFunction === 'sin' ? Math.sin(angle) : Math.cos(angle)) * graphScaleY;
                if (x === 0) {
                    ctxGraph.moveTo(x, y);
                } else {
                    ctxGraph.lineTo(x, y);
                }
            }
            ctxGraph.stroke();
            
            // 标注函数名
            const functionName = currentFunction === 'sin' ? 'sin(θ)' : 'cos(θ)';
            ctxGraph.fillText(functionName, graphWidth - 40, currentFunction === 'sin' ? graphOffsetY - 20 : graphOffsetY + 20);

            // 绘制当前角度在函数图像上的标记
            const xPos = graphOffsetX + currentAngle * graphScaleX;
            ctxGraph.fillStyle = '#F97316';
            
            // 函数值标记
            const funcValue = currentFunction === 'sin' ? Math.sin(currentAngle) : Math.cos(currentAngle);
            const funcY = graphOffsetY - funcValue * graphScaleY;
            ctxGraph.beginPath();
            ctxGraph.arc(xPos, funcY, 6, 0, 2 * Math.PI);
            ctxGraph.fill();
            ctxGraph.strokeStyle = '#ffffff';
            ctxGraph.lineWidth = 1.5;
            ctxGraph.stroke();
            
            // 绘制垂直参考线
            ctxGraph.beginPath();
            ctxGraph.moveTo(xPos, 0);
            ctxGraph.lineTo(xPos, graphHeight);
            ctxGraph.strokeStyle = '#F97316';
            ctxGraph.setLineDash([5, 3]);
            ctxGraph.lineWidth = 1;
            ctxGraph.stroke();
            ctxGraph.setLineDash([]);
        }

        // 将角度转换为0-360度范围内
        function normalizeAngle(degrees) {
            let normalized = degrees % 360;
            if (normalized < 0) normalized += 360;
            return normalized;
        }

        // 获取特殊角度的分数形式表示
        function getTrigFraction(degrees, type) {
            const normalizedDeg = normalizeAngle(degrees);
            if (specialAngles[normalizedDeg]) {
                return specialAngles[normalizedDeg][type];
            }
            
            // 对于非特殊角度，返回近似值
            return Math[type](degrees * (Math.PI / 180)).toFixed(4);
        }

        // 更新角度显示和三角函数值
        function updateInfo() {
            const deg = currentAngle * (180 / Math.PI);
            angleDegElement.textContent = `${deg.toFixed(1)}°`;
            angleRadElement.textContent = `${currentAngle.toFixed(3)} rad`;
            
            // 更新函数值
            sinValueElement.textContent = Math.sin(currentAngle).toFixed(4);
            cosValueElement.textContent = Math.cos(currentAngle).toFixed(4);
            
            // 更新分数形式
            sinFractionElement.textContent = getTrigFraction(Math.round(deg), 'sin');
            cosFractionElement.textContent = getTrigFraction(Math.round(deg), 'cos');
            
            // 更新滑块和输入框
            angleSlider.value = Math.round(deg);
            angleInput.value = Math.round(deg);
        }

        // 设置角度（处理-360°到360°范围）
        function setAngle(degrees) {
            // 确保角度在-360°到360°范围内
            let normalizedDeg = degrees;
            while (normalizedDeg > 360) normalizedDeg -= 360;
            while (normalizedDeg < -360) normalizedDeg += 360;
            
            currentAngle = normalizedDeg * (Math.PI / 180);
            updateInfo();
            drawUnitCircle();
            drawFunctionGraph();
        }

        // 自动动画
        function animate() {
            if (!isPlaying) return;
            
            // 根据旋转方向增加或减少角度
            setAngle(currentAngle * (180 / Math.PI) + rotationDirection);
            animationId = requestAnimationFrame(animate);
        }

        // 鼠标拖动事件
        function onMouseDown(e) {
            const rect = unitCircleCanvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            
            // 计算鼠标位置相对于圆心的坐标
            const dx = mouseX - circleCenter.x;
            const dy = mouseY - circleCenter.y;
            const distance = Math.sqrt(dx*dx + dy*dy);
            
            if (distance < circleRadius + 10) { // 允许一定容错范围
                isDragging = true;
                isPlaying = false;
                playPauseBtn.innerHTML = '<i class="fa fa-play mr-1"></i> 播放';
                
                // 计算当前鼠标位置对应的角度
                const mouseAngle = Math.atan2(-dy, dx); // y轴向下，所以取负
                dragStartAngle = currentAngle - mouseAngle;
            }
        }

        function onMouseMove(e) {
            if (!isDragging) return;
            
            const rect = unitCircleCanvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            
            // 计算鼠标位置相对于圆心的角度
            const dx = mouseX - circleCenter.x;
            const dy = mouseY - circleCenter.y;
            const mouseAngle = Math.atan2(-dy, dx); // y轴向下，所以取负
            
            setAngle((mouseAngle + dragStartAngle) * (180 / Math.PI));
        }

        function onMouseUp() {
            isDragging = false;
        }

        // 初始化事件监听
        function initEventListeners() {
            // 单位圆拖动事件
            unitCircleCanvas.addEventListener('mousedown', onMouseDown);
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
            
            // 触摸屏支持
            unitCircleCanvas.addEventListener('touchstart', (e) => {
                if (e.touches.length === 1) {
                    const touch = e.touches[0];
                    const rect = unitCircleCanvas.getBoundingClientRect();
                    e.clientX = touch.clientX;
                    e.clientY = touch.clientY;
                    onMouseDown(e);
                    e.preventDefault();
                }
            });
            
            unitCircleCanvas.addEventListener('touchmove', (e) => {
                if (e.touches.length === 1) {
                    const touch = e.touches[0];
                    const rect = unitCircleCanvas.getBoundingClientRect();
                    e.clientX = touch.clientX;
                    e.clientY = touch.clientY;
                    onMouseMove(e);
                    e.preventDefault();
                }
            });
            
            unitCircleCanvas.addEventListener('touchend', onMouseUp);
            
            // 滑块事件
            angleSlider.addEventListener('input', () => {
                setAngle(parseInt(angleSlider.value));
                isPlaying = false;
                playPauseBtn.innerHTML = '<i class="fa fa-play mr-1"></i> 播放';
            });
            
            // 输入框事件
            angleInput.addEventListener('change', () => {
                let value = parseInt(angleInput.value);
                if (isNaN(value)) value = 0;
                setAngle(value);
                isPlaying = false;
                playPauseBtn.innerHTML = '<i class="fa fa-play mr-1"></i> 播放';
            });
            
            // 播放/暂停按钮
            playPauseBtn.addEventListener('click', () => {
                isPlaying = !isPlaying;
                if (isPlaying) {
                    playPauseBtn.innerHTML = '<i class="fa fa-pause mr-1"></i> 暂停';
                    animate();
                } else {
                    playPauseBtn.innerHTML = '<i class="fa fa-play mr-1"></i> 播放';
                    if (animationId) {
                        cancelAnimationFrame(animationId);
                        animationId = null;
                    }
                }
            });
            
            // 重置按钮
            resetBtn.addEventListener('click', () => {
                isPlaying = false;
                playPauseBtn.innerHTML = '<i class="fa fa-play mr-1"></i> 播放';
                if (animationId) {
                    cancelAnimationFrame(animationId);
                    animationId = null;
                }
                setAngle(0);
            });
            
            // 方向切换按钮
            directionBtn.addEventListener('click', () => {
                rotationDirection *= -1;
                directionBtn.innerHTML = rotationDirection === 1 
                    ? '<i class="fa fa-rotate-right mr-1"></i> 逆时针' 
                    : '<i class="fa fa-rotate-left mr-1"></i> 顺时针';
                
                // 如果正在播放，保持播放状态
                if (isPlaying) {
                    cancelAnimationFrame(animationId);
                    animate();
                } else {
                    // 如果没在播放，更新显示
                    drawUnitCircle();
                }
            });
            
            // 正弦/余弦切换按钮
            sineBtn.addEventListener('click', () => {
                if (currentFunction !== 'sin') {
                    currentFunction = 'sin';
                    functionTitle.textContent = '正弦函数图像';
                    sineBtn.classList.remove('bg-gray-200', 'hover:bg-gray-300', 'text-neutral');
                    sineBtn.classList.add('bg-sine', 'hover:bg-sine/90', 'text-white');
                    cosineBtn.classList.remove('bg-cosine', 'hover:bg-cosine/90', 'text-white');
                    cosineBtn.classList.add('bg-gray-200', 'hover:bg-gray-300', 'text-neutral');
                    drawFunctionGraph();
                }
            });
            
            cosineBtn.addEventListener('click', () => {
                if (currentFunction !== 'cos') {
                    currentFunction = 'cos';
                    functionTitle.textContent = '余弦函数图像';
                    cosineBtn.classList.remove('bg-gray-200', 'hover:bg-gray-300', 'text-neutral');
                    cosineBtn.classList.add('bg-cosine', 'hover:bg-cosine/90', 'text-white');
                    sineBtn.classList.remove('bg-sine', 'hover:bg-sine/90', 'text-white');
                    sineBtn.classList.add('bg-gray-200', 'hover:bg-gray-300', 'text-neutral');
                    drawFunctionGraph();
                }
            });
            
            // 窗口大小调整时重新绘制
            window.addEventListener('resize', () => {
                drawUnitCircle();
                drawFunctionGraph();
            });
        }

        // 初始化
        function init() {
            setAngle(0);
            initEventListeners();
        }

        init();
