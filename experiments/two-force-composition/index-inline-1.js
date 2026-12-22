// 获取DOM元素
        const f1Slider = document.getElementById('f1Slider');
        const f2Slider = document.getElementById('f2Slider');
        const angleSlider = document.getElementById('angleSlider');
        const f1Value = document.getElementById('f1Value');
        const f2Value = document.getElementById('f2Value');
        const angleValue = document.getElementById('angleValue');
        const resultF = document.getElementById('resultF');
        const resultAngle = document.getElementById('resultAngle');
        const resultMin = document.getElementById('resultMin');
        const resultMax = document.getElementById('resultMax');
        const resultPercent = document.getElementById('resultPercent');
        const progressBar = document.getElementById('progressBar');
        
        const vectorCanvas = document.getElementById('vectorCanvas');
        const chartCanvas = document.getElementById('chartCanvas');
        const vectorCtx = vectorCanvas.getContext('2d');
        const chartCtx = chartCanvas.getContext('2d');
        
        // 当前参数
        let F1 = 3;
        let F2 = 4;
        let angle = 141.6;
        
        // 更新显示
        function update() {
            F1 = parseFloat(f1Slider.value);
            F2 = parseFloat(f2Slider.value);
            angle = parseFloat(angleSlider.value);
            
            f1Value.textContent = F1.toFixed(1) + ' N';
            f2Value.textContent = F2.toFixed(1) + ' N';
            angleValue.textContent = angle.toFixed(1) + '°';
            
            // 计算合力
            const angleRad = angle * Math.PI / 180;
            const F = Math.sqrt(F1*F1 + F2*F2 + 2*F1*F2*Math.cos(angleRad));
            
            // 计算合力方向
            let beta = 0;
            if (F1 + F2*Math.cos(angleRad) !== 0) {
                beta = Math.atan(F2*Math.sin(angleRad)/(F1 + F2*Math.cos(angleRad))) * 180 / Math.PI;
            }
            
            // 计算范围
            const minF = Math.abs(F1 - F2);
            const maxF = F1 + F2;
            
            // 更新结果
            resultF.textContent = F.toFixed(2) + ' N';
            resultAngle.textContent = beta.toFixed(1) + '°';
            resultMin.textContent = minF.toFixed(2) + ' N';
            resultMax.textContent = maxF.toFixed(2) + ' N';
            
            // 计算百分位
            const percent = maxF > minF ? ((F - minF) / (maxF - minF) * 100) : 0;
            resultPercent.textContent = percent.toFixed(1) + '%';
            progressBar.style.width = percent + '%';
            
            // 绘制图形
            drawVector();
            drawChart();
        }
        
        // 绘制矢量图 - 坐标系居中
        function drawVector() {
            vectorCtx.clearRect(0, 0, vectorCanvas.width, vectorCanvas.height);
            
            const scale = 40;
            const originX = vectorCanvas.width / 2;  // 中心X坐标
            const originY = vectorCanvas.height / 2; // 中心Y坐标
            
            // 绘制网格
            vectorCtx.strokeStyle = '#f5f5f5';
            vectorCtx.lineWidth = 1;
            for (let i = 0; i <= vectorCanvas.width; i += 40) {
                vectorCtx.beginPath();
                vectorCtx.moveTo(i, 0);
                vectorCtx.lineTo(i, vectorCanvas.height);
                vectorCtx.stroke();
            }
            for (let i = 0; i <= vectorCanvas.height; i += 40) {
                vectorCtx.beginPath();
                vectorCtx.moveTo(0, i);
                vectorCtx.lineTo(vectorCanvas.width, i);
                vectorCtx.stroke();
            }
            
            // 绘制坐标轴
            vectorCtx.strokeStyle = '#666';
            vectorCtx.lineWidth = 2;
            
            // X轴
            vectorCtx.beginPath();
            vectorCtx.moveTo(30, originY);
            vectorCtx.lineTo(vectorCanvas.width - 30, originY);
            vectorCtx.stroke();
            
            // Y轴
            vectorCtx.beginPath();
            vectorCtx.moveTo(originX, 30);
            vectorCtx.lineTo(originX, vectorCanvas.height - 30);
            vectorCtx.stroke();
            
            // 坐标轴箭头
            vectorCtx.fillStyle = '#666';
            
            // X轴箭头
            vectorCtx.beginPath();
            vectorCtx.moveTo(vectorCanvas.width - 30, originY);
            vectorCtx.lineTo(vectorCanvas.width - 40, originY - 5);
            vectorCtx.lineTo(vectorCanvas.width - 40, originY + 5);
            vectorCtx.closePath();
            vectorCtx.fill();
            
            // Y轴箭头
            vectorCtx.beginPath();
            vectorCtx.moveTo(originX, 30);
            vectorCtx.lineTo(originX - 5, 40);
            vectorCtx.lineTo(originX + 5, 40);
            vectorCtx.closePath();
            vectorCtx.fill();
            
            // 坐标轴标签
            vectorCtx.fillStyle = '#666';
            vectorCtx.font = 'bold 13px Arial';
            vectorCtx.fillText('x', vectorCanvas.width - 20, originY + 18);
            vectorCtx.fillText('y', originX + 10, 25);
            vectorCtx.fillText('O', originX + 10, originY + 18);
            
            const angleRad = angle * Math.PI / 180;
            
            // 绘制 F1 (红色) - 沿X轴正方向
            const f1EndX = originX + F1*scale;
            const f1EndY = originY;
            drawArrow(originX, originY, f1EndX, f1EndY, '#ff4757', 'F₁=' + F1.toFixed(1) + 'N', 3);
            
            // 绘制 F2 (蓝色) - 按角度旋转
            const f2EndX = originX + F2*scale*Math.cos(angleRad);
            const f2EndY = originY - F2*scale*Math.sin(angleRad);
            drawArrow(originX, originY, f2EndX, f2EndY, '#5352ed', 'F₂=' + F2.toFixed(1) + 'N', 3);
            
            // 绘制平行四边形辅助线
            vectorCtx.strokeStyle = '#999';
            vectorCtx.lineWidth = 2;
            vectorCtx.setLineDash([8, 4]);
            
            const parallelEndX = f1EndX + F2*scale*Math.cos(angleRad);
            const parallelEndY = f1EndY - F2*scale*Math.sin(angleRad);
            
            // 从F1终点到合力终点
            vectorCtx.beginPath();
            vectorCtx.moveTo(f1EndX, f1EndY);
            vectorCtx.lineTo(parallelEndX, parallelEndY);
            vectorCtx.stroke();
            
            // 从F2终点到合力终点
            vectorCtx.beginPath();
            vectorCtx.moveTo(f2EndX, f2EndY);
            vectorCtx.lineTo(parallelEndX, parallelEndY);
            vectorCtx.stroke();
            
            vectorCtx.setLineDash([]);
            
            // 绘制合力 F (绿色)
            const F = Math.sqrt(F1*F1 + F2*F2 + 2*F1*F2*Math.cos(angleRad));
            drawArrow(originX, originY, parallelEndX, parallelEndY, '#2ed573', 'F=' + F.toFixed(2) + 'N', 4);
            
            // 绘制夹角
            drawAngle(originX, originY, 60, angleRad);
        }
        
        // 绘制箭头
        function drawArrow(x1, y1, x2, y2, color, label, width) {
            const headlen = 14;
            const angle = Math.atan2(y2 - y1, x2 - x1);
            
            vectorCtx.strokeStyle = color;
            vectorCtx.fillStyle = color;
            vectorCtx.lineWidth = width;
            
            // 箭身
            vectorCtx.beginPath();
            vectorCtx.moveTo(x1, y1);
            vectorCtx.lineTo(x2, y2);
            vectorCtx.stroke();
            
            // 箭头
            vectorCtx.beginPath();
            vectorCtx.moveTo(x2, y2);
            vectorCtx.lineTo(x2 - headlen*Math.cos(angle - Math.PI/6), y2 - headlen*Math.sin(angle - Math.PI/6));
            vectorCtx.lineTo(x2 - headlen*Math.cos(angle + Math.PI/6), y2 - headlen*Math.sin(angle + Math.PI/6));
            vectorCtx.closePath();
            vectorCtx.fill();
            
            // 标签背景
            vectorCtx.font = 'bold 12px Arial';
            const textWidth = vectorCtx.measureText(label).width;
            const midX = (x1 + x2) / 2;
            const midY = (y1 + y2) / 2;
            
            // 计算标签位置，避免遮挡箭头
            const perpAngle = angle + Math.PI / 2;
            const labelOffsetDist = 20;
            const labelX = midX + Math.cos(perpAngle) * labelOffsetDist;
            const labelY = midY + Math.sin(perpAngle) * labelOffsetDist;
            
            vectorCtx.fillStyle = 'rgba(255,255,255,0.95)';
            vectorCtx.fillRect(labelX - textWidth/2 - 4, labelY - 14, textWidth + 8, 18);
            
            vectorCtx.fillStyle = color;
            vectorCtx.textAlign = 'center';
            vectorCtx.fillText(label, labelX, labelY);
        }
        
        // 绘制角度
        function drawAngle(x, y, radius, angle) {
            vectorCtx.strokeStyle = '#ff6b6b';
            vectorCtx.lineWidth = 2;
            vectorCtx.beginPath();
            vectorCtx.arc(x, y, radius, 0, -angle, true);
            vectorCtx.stroke();
            
            vectorCtx.font = 'bold 13px Arial';
            vectorCtx.fillStyle = '#ff6b6b';
            const degrees = (angle * 180 / Math.PI).toFixed(1);
            
            // 角度标签位置
            const labelAngle = -angle / 2;
            const labelX = x + (radius + 20) * Math.cos(labelAngle);
            const labelY = y - (radius + 20) * Math.sin(labelAngle);
            
            vectorCtx.textAlign = 'center';
            vectorCtx.fillText('α=' + degrees + '°', labelX, labelY);
        }
        
        // 绘制曲线图
        function drawChart() {
            chartCtx.clearRect(0, 0, chartCanvas.width, chartCanvas.height);
            
            const padding = 55;
            const width = chartCanvas.width - 2*padding;
            const height = chartCanvas.height - 2*padding;
            
            const maxF = F1 + F2;
            const minF = Math.abs(F1 - F2);
            const yRange = Math.max(maxF + 1, 10);
            const yScale = height / yRange;
            
            // 绘制背景网格
            chartCtx.strokeStyle = '#f0f0f0';
            chartCtx.lineWidth = 1;
            
            // 垂直网格线
            for (let a = 0; a <= 360; a += 30) {
                const x = padding + (a/360) * width;
                chartCtx.beginPath();
                chartCtx.moveTo(x, padding);
                chartCtx.lineTo(x, padding + height);
                chartCtx.stroke();
                
                if (a % 60 === 0) {
                    chartCtx.fillStyle = '#999';
                    chartCtx.font = '10px Arial';
                    chartCtx.textAlign = 'center';
                    chartCtx.fillText(a + '°', x, padding + height + 16);
                }
            }
            
            // 水平网格线
            const ySteps = 6;
            for (let i = 0; i <= ySteps; i++) {
                const y = padding + height - (i * height / ySteps);
                chartCtx.strokeStyle = '#f0f0f0';
                chartCtx.beginPath();
                chartCtx.moveTo(padding, y);
                chartCtx.lineTo(padding + width, y);
                chartCtx.stroke();
                
                const value = (i * yRange / ySteps).toFixed(1);
                chartCtx.fillStyle = '#999';
                chartCtx.font = '10px Arial';
                chartCtx.textAlign = 'right';
                chartCtx.fillText(value, padding - 6, y + 3);
            }
            
            // 绘制坐标轴
            chartCtx.strokeStyle = '#333';
            chartCtx.lineWidth = 2;
            chartCtx.beginPath();
            chartCtx.moveTo(padding, padding);
            chartCtx.lineTo(padding, padding + height);
            chartCtx.lineTo(padding + width, padding + height);
            chartCtx.stroke();
            
            // 坐标轴标签
            chartCtx.font = 'bold 12px Arial';
            chartCtx.fillStyle = '#333';
            chartCtx.textAlign = 'center';
            chartCtx.fillText('夹角 α (度)', padding + width/2, padding + height + 38);
            
            chartCtx.save();
            chartCtx.translate(padding - 40, padding + height/2);
            chartCtx.rotate(-Math.PI/2);
            chartCtx.fillText('合力 F (牛顿)', 0, 0);
            chartCtx.restore();
            
            // 绘制理论范围区域
            if (maxF > minF) {
                chartCtx.fillStyle = 'rgba(102,126,234,0.08)';
                chartCtx.fillRect(padding, padding + height - maxF * yScale, width, (maxF - minF) * yScale);
            }
            
            // 绘制最大值和最小值参考线
            chartCtx.strokeStyle = 'rgba(46,213,115,0.3)';
            chartCtx.lineWidth = 1.5;
            chartCtx.setLineDash([5, 5]);
            
            const maxY = padding + height - maxF * yScale;
            chartCtx.beginPath();
            chartCtx.moveTo(padding, maxY);
            chartCtx.lineTo(padding + width, maxY);
            chartCtx.stroke();
            
            const minY = padding + height - minF * yScale;
            chartCtx.beginPath();
            chartCtx.moveTo(padding, minY);
            chartCtx.lineTo(padding + width, minY);
            chartCtx.stroke();
            
            chartCtx.setLineDash([]);
            
            // 计算并绘制曲线
            chartCtx.strokeStyle = '#667eea';
            chartCtx.lineWidth = 3;
            chartCtx.beginPath();
            
            for (let a = 0; a <= 360; a += 1) {
                const rad = a * Math.PI / 180;
                const f = Math.sqrt(F1*F1 + F2*F2 + 2*F1*F2*Math.cos(rad));
                const x = padding + (a/360) * width;
                const y = padding + height - f * yScale;
                
                if (a === 0) {
                    chartCtx.moveTo(x, y);
                } else {
                    chartCtx.lineTo(x, y);
                }
            }
            chartCtx.stroke();
            
            // 标记极值点
            chartCtx.fillStyle = '#2ed573';
            
            // 最大值点 (0度和360度)
            chartCtx.beginPath();
            chartCtx.arc(padding, maxY, 5, 0, 2*Math.PI);
            chartCtx.fill();
            chartCtx.beginPath();
            chartCtx.arc(padding + width, maxY, 5, 0, 2*Math.PI);
            chartCtx.fill();
            
            chartCtx.fillStyle = '#2ed573';
            chartCtx.font = 'bold 10px Arial';
            chartCtx.textAlign = 'left';
            chartCtx.fillText('max: ' + maxF.toFixed(2) + 'N', padding + 6, maxY - 6);
            
            // 最小值点 (180度)
            chartCtx.fillStyle = '#2ed573';
            chartCtx.beginPath();
            chartCtx.arc(padding + width/2, minY, 5, 0, 2*Math.PI);
            chartCtx.fill();
            
            chartCtx.textAlign = 'center';
            chartCtx.fillText('min: ' + minF.toFixed(2) + 'N', padding + width/2, minY - 6);
            
            // 标记当前点
            const currentRad = angle * Math.PI / 180;
            const currentF = Math.sqrt(F1*F1 + F2*F2 + 2*F1*F2*Math.cos(currentRad));
            const currentX = padding + (angle/360) * width;
            const currentY = padding + height - currentF * yScale;
            
            // 垂直辅助线
            chartCtx.strokeStyle = 'rgba(255,71,87,0.3)';
            chartCtx.lineWidth = 2;
            chartCtx.setLineDash([3, 3]);
            chartCtx.beginPath();
            chartCtx.moveTo(currentX, padding + height);
            chartCtx.lineTo(currentX, currentY);
            chartCtx.stroke();
            chartCtx.setLineDash([]);
            
            // 当前点外圈
            chartCtx.strokeStyle = 'white';
            chartCtx.lineWidth = 3;
            chartCtx.beginPath();
            chartCtx.arc(currentX, currentY, 7, 0, 2*Math.PI);
            chartCtx.stroke();
            
            // 当前点
            chartCtx.fillStyle = '#ff4757';
            chartCtx.beginPath();
            chartCtx.arc(currentX, currentY, 7, 0, 2*Math.PI);
            chartCtx.fill();
            
            // 当前点标签
            chartCtx.fillStyle = '#ff4757';
            chartCtx.font = 'bold 11px Arial';
            chartCtx.textAlign = 'center';
            const labelY = currentY > padding + height/2 ? currentY - 14 : currentY + 20;
            chartCtx.fillText(currentF.toFixed(2) + 'N', currentX, labelY);
        }
        
        // 预设案例
        function setPreset(type) {
            switch(type) {
                case 'same':
                    f1Slider.value = 5;
                    f2Slider.value = 3;
                    angleSlider.value = 0;
                    break;
                case 'opposite':
                    f1Slider.value = 5;
                    f2Slider.value = 3;
                    angleSlider.value = 180;
                    break;
                case 'perpendicular':
                    f1Slider.value = 3;
                    f2Slider.value = 4;
                    angleSlider.value = 90;
                    break;
                case 'example':
                    f1Slider.value = 3;
                    f2Slider.value = 4;
                    angleSlider.value = 141.6;
                    break;
                case 'acute':
                    f1Slider.value = 4;
                    f2Slider.value = 3;
                    angleSlider.value = 60;
                    break;
                case 'obtuse':
                    f1Slider.value = 5;
                    f2Slider.value = 4;
                    angleSlider.value = 120;
                    break;
            }
            update();
        }
        
        // 事件监听
        f1Slider.addEventListener('input', update);
        f2Slider.addEventListener('input', update);
        angleSlider.addEventListener('input', update);
        
        // 初始化
        update();
