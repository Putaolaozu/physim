(function () {
'use strict';

        const canvas = document.getElementById('simCanvas');
        const ctx = canvas.getContext('2d');
        const chartACanvas = document.getElementById('chartA');
        const chartBCanvas = document.getElementById('chartB');
        const chartRelCanvas = document.getElementById('chartRelation');
        const ctxA = chartACanvas.getContext('2d');
        const ctxB = chartBCanvas.getContext('2d');
        const ctxRel = chartRelCanvas.getContext('2d');
        
        const progressRange = document.getElementById('progressRange');
        const rodLengthRange = document.getElementById('rodLengthRange');
        const playBtn = document.getElementById('playBtn');
        const resetBtn = document.getElementById('resetBtn');
        const voiceBtn = document.getElementById('voiceBtn');
        const audio = new Audio('vendor/aZgdwZKcFVE5qkhFt9FqkL.mp3');

        // 物理参数
        let L = 15; // 杆长 15cm
        const SCALE = 20; // 1cm = 20px
        const g = 10; // 重力加速度
        
        let theta = 0; // 弧度
        let isPlaying = false;
        let animationId = null;
        
        // 历史数据用于绘图
        let historyA = [];
        let historyB = [];

        function initCanvas() {
            const container = canvas.parentElement;
            canvas.width = Math.min(container.clientWidth * 0.8, 600);
            canvas.height = Math.min(container.clientHeight * 0.8, 600);
            
            chartACanvas.width = chartACanvas.parentElement.clientWidth;
            chartACanvas.height = chartACanvas.parentElement.clientHeight;
            chartBCanvas.width = chartBCanvas.parentElement.clientWidth;
            chartBCanvas.height = chartBCanvas.parentElement.clientHeight;
            chartRelCanvas.width = chartRelCanvas.parentElement.clientWidth;
            chartRelCanvas.height = chartRelCanvas.parentElement.clientHeight;
        }

        function drawRelationChart(ctx, dataA, dataB, labelX, labelY, color) {
            ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
            const padding = 40;
            const w = ctx.canvas.width - padding * 2;
            const h = ctx.canvas.height - padding * 2;

            ctx.strokeStyle = '#444';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(padding, padding);
            ctx.lineTo(padding, padding + h);
            ctx.lineTo(padding + w, padding + h);
            ctx.stroke();

            // 标签 - 再次增大1号字体 (14px)
            ctx.fillStyle = '#AAA';
            ctx.font = 'italic 14px "Times New Roman", serif';
            
            // 纵轴 v_a
            ctx.fillText('v', padding - 20, padding - 15);
            ctx.font = '11px "Times New Roman", serif';
            ctx.fillText('a', padding - 12, padding - 10);
            
            // 横轴 v_b
            ctx.font = 'italic 14px "Times New Roman", serif';
            ctx.fillText('v', padding + w + 5, padding + h + 5);
            ctx.font = '11px "Times New Roman", serif';
            ctx.fillText('b', padding + w + 12, padding + h + 10);

            if (dataA.length < 2) return;

            ctx.strokeStyle = color;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            const maxV = 2.5;
            dataA.forEach((va, i) => {
                const vb = dataB[i];
                const x = padding + (vb / maxV) * w;
                const y = padding + h - (va / maxV) * h;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.stroke();
        }

        function drawChart(ctx, data, label, color) {
            ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
            const padding = 40;
            const w = ctx.canvas.width - padding * 2;
            const h = ctx.canvas.height - padding * 2;

            // 坐标轴
            ctx.strokeStyle = '#444';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(padding, padding);
            ctx.lineTo(padding, padding + h);
            ctx.lineTo(padding + w, padding + h);
            ctx.stroke();

            // 标签 - 再次增大1号字体 (12px -> 14px) 并使用斜体和下标
            ctx.fillStyle = '#AAA';
            ctx.font = 'italic 14px "Times New Roman", serif';
            
            const isA = label.includes('v_a');
            ctx.fillText('v', padding - 20, padding - 15);
            ctx.font = '11px "Times New Roman", serif'; 
            ctx.fillText(isA ? 'a' : 'b', padding - 12, padding - 10);
            
            ctx.font = '11px Arial';
            ctx.fillText('(m/s)', padding + 5, padding - 15);

            ctx.font = 'italic 14px "Times New Roman", serif';
            ctx.fillText('t', padding + w + 5, padding + h + 5);

            if (data.length < 2) return;

            // 绘制曲线
            ctx.strokeStyle = color;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            const maxV = 2.5; 
            data.forEach((v, i) => {
                const x = padding + (i / 180) * w; 
                const y = padding + h - (v / maxV) * h;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.stroke();
        }

        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            const originX = 50;
            const originY = canvas.height - 40; // 进一步下移原点，贴近画布底边
            const rodLen = L * SCALE;

            // 坐标轴
            ctx.strokeStyle = '#74706E';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(originX, 0);
            ctx.lineTo(originX, originY);
            ctx.lineTo(canvas.width, originY);
            ctx.stroke();

            // 计算位置
            const ax = originX;
            const ay = originY - rodLen * Math.cos(theta);
            const bx = originX + rodLen * Math.sin(theta);
            const by = originY;

            // 绘制轻杆
            ctx.strokeStyle = '#888';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();

            // 绘制立体感小球函数
            function drawSphere(x, y, radius, color, label) {
                const gradient = ctx.createRadialGradient(x - radius/3, y - radius/3, radius/10, x, y, radius);
                gradient.addColorStop(0, '#FFFFFF');
                gradient.addColorStop(0.2, color);
                gradient.addColorStop(1, '#000000');
                
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(x, y, radius, 0, Math.PI * 2);
                ctx.fill();
                
                // 绘制标签
                ctx.fillStyle = '#FFFFFF';
                ctx.font = 'bold 14px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(label, x, y);
            }

            // 绘制小球 a 和 b
            drawSphere(ax, ay, 15, '#00FFCC', 'a');
            drawSphere(bx, by, 15, '#00FFCC', 'b');

            // 物理计算
            const h0 = L / 100;
            const h = (L / 100) * Math.cos(theta);
            const vTotal = Math.sqrt(2 * g * (h0 - h));
            const va = vTotal * Math.sin(theta);
            const vb = vTotal * Math.cos(theta);

            // 绘制速度矢量分解
            if (theta > 0) {
                const vScale = 80;
                const va_para = va * Math.cos(theta);
                const va_perp = va * Math.sin(theta);
                
                drawArrow(ax, ay, ax, ay + va * vScale, '#22D3EE', 'v_a');
                drawArrow(ax, ay, ax + va_para * Math.sin(theta) * vScale, ay + va_para * Math.cos(theta) * vScale, '#FACC15', '');
                drawArrow(ax, ay, ax - va_perp * Math.cos(theta) * vScale, ay + va_perp * Math.sin(theta) * vScale, '#EC4899', '');

                const vb_para = vb * Math.sin(theta);
                const vb_perp = vb * Math.cos(theta);

                drawArrow(bx, by, bx + vb * vScale, by, '#22D3EE', 'v_b');
                drawArrow(bx, by, bx + vb_para * Math.sin(theta) * vScale, by + vb_para * Math.cos(theta) * vScale, '#FACC15', '');
                drawArrow(bx, by, bx + vb_perp * Math.cos(theta) * vScale, by - vb_perp * Math.sin(theta) * vScale, '#EC4899', '');
                
                // 辅助虚线
                ctx.setLineDash([5, 5]);
                ctx.strokeStyle = '#555';
                ctx.beginPath();
                ctx.moveTo(ax, ay + va * vScale);
                ctx.lineTo(ax + va_para * Math.sin(theta) * vScale, ay + va_para * Math.cos(theta) * vScale);
                ctx.moveTo(ax, ay + va * vScale);
                ctx.lineTo(ax - va_perp * Math.cos(theta) * vScale, ay + va_perp * Math.sin(theta) * vScale);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(bx + vb * vScale, by);
                ctx.lineTo(bx + vb_para * Math.sin(theta) * vScale, by + vb_para * Math.cos(theta) * vScale);
                ctx.moveTo(bx + vb * vScale, by);
                ctx.lineTo(bx + vb_perp * Math.cos(theta) * vScale, by - vb_perp * Math.sin(theta) * vScale);
                ctx.stroke();
                ctx.setLineDash([]);
            }

            // 更新图表数据
            if (isPlaying) {
                historyA.push(va);
                historyB.push(vb);
            }
            drawChart(ctxA, historyA, 'v_a (m/s)', '#00FFCC'); // 青色
            drawChart(ctxB, historyB, 'v_b (m/s)', '#00FFCC'); // 青色
            drawRelationChart(ctxRel, historyA, historyB, 'v_b', 'v_a', '#00FFCC'); // 青色

            updateData(theta);
        }

        function drawArrow(fromx, fromy, tox, toy, color, label) {
            const headlen = 10;
            const dx = tox - fromx;
            const dy = toy - fromy;
            const angle = Math.atan2(dy, dx);
            ctx.strokeStyle = color;
            ctx.fillStyle = color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(fromx, fromy);
            ctx.lineTo(tox, toy);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(tox, toy);
            ctx.lineTo(tox - headlen * Math.cos(angle - Math.PI / 6), toy - headlen * Math.sin(angle - Math.PI / 6));
            ctx.lineTo(tox - headlen * Math.cos(angle + Math.PI / 6), toy - headlen * Math.sin(angle + Math.PI / 6));
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = color;
            ctx.fillText(label, tox + 5, toy + 5);
        }

        function updateData(rad) {
            const deg = (rad * 180 / Math.PI).toFixed(1);
            document.getElementById('angleVal').innerText = deg + '°';
            
            const h0 = L / 100;
            const h = (L / 100) * Math.cos(rad);
            const vTotal = Math.sqrt(2 * g * (h0 - h));
            const va = vTotal * Math.sin(rad);
            const vb = vTotal * Math.cos(rad);

            document.getElementById('vaVal').innerText = va.toFixed(2) + ' m/s';
            document.getElementById('vbVal').innerText = vb.toFixed(2) + ' m/s';
            
            if (vb > 0.01) {
                document.getElementById('ratioVal').innerText = (va/vb).toFixed(2);
            } else {
                document.getElementById('ratioVal').innerText = '-';
            }
        }

        voiceBtn.addEventListener('click', () => {
            if (audio.paused) {
                audio.play();
                voiceBtn.innerHTML = '<span>⏸ 暂停语音讲解</span>';
            } else {
                audio.pause();
                voiceBtn.innerHTML = '<span>🔊 播放语音讲解</span>';
            }
        });

        audio.onended = () => {
            voiceBtn.innerHTML = '<span>🔊 播放语音讲解</span>';
        };

        rodLengthRange.addEventListener('input', (e) => {
            L = parseFloat(e.target.value);
            draw();
        });

        progressRange.addEventListener('input', (e) => {
            theta = (e.target.value * Math.PI / 180);
            draw();
        });

        playBtn.addEventListener('click', () => {
            if (isPlaying) {
                isPlaying = false;
                playBtn.innerText = '播放';
                cancelAnimationFrame(animationId);
            } else {
                isPlaying = true;
                playBtn.innerText = '暂停';
                animate();
            }
        });

        resetBtn.addEventListener('click', () => {
            isPlaying = false;
            playBtn.innerText = '播放';
            cancelAnimationFrame(animationId);
            theta = 0;
            progressRange.value = 0;
            historyA = [];
            historyB = [];
            draw();
        });

        function animate() {
            if (!isPlaying) return;
            let currentDeg = parseFloat(progressRange.value);
            if (currentDeg < 90) {
                currentDeg += 0.5;
                progressRange.value = currentDeg;
                theta = (currentDeg * Math.PI / 180);
                draw();
                animationId = requestAnimationFrame(animate);
            } else {
                isPlaying = false;
                playBtn.innerText = '播放';
            }
        }

        window.addEventListener('resize', () => {
            initCanvas();
            draw();
        });

        initCanvas();
        draw();
    
})();
