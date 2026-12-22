(function() {
        const canvas = document.getElementById('forceCanvas');
        const ctx = canvas.getContext('2d');
        
        let forces = [];
        let nextColorIndex = 0;
        const colorPalette = ['#FF6B6B', '#4D9DE0', '#6FCF97', '#F2C94C', '#B77DFF', '#57E0D1', '#F2994A', '#BB6BD9'];
        
        let scale = 1;
        let offsetX = 0, offsetY = 0;
        let isDragging = false;
        let dragStartX = 0, dragStartY = 0;
        
        let animationId = null;
        let isAnimating = false;
        let isPaused = false;
        let animDirection = 1;
        
        const BALANCE_THRESHOLD = 0.9;
        
        const forcesContainer = document.getElementById('forcesContainer');
        const addForceBtn = document.getElementById('addForceBtn');
        const resultantValue = document.getElementById('resultantValue');
        const resultantAngle = document.getElementById('resultantAngle');
        const balanceIndicator = document.getElementById('balanceIndicator');
        
        const animInfoMini = document.getElementById('animInfoMini');
        const miniAngle = document.getElementById('miniAngle');
        const miniResultant = document.getElementById('miniResultant');
        
        const playBtn = document.getElementById('playBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const continueBtn = document.getElementById('continueBtn');
        const stopBtn = document.getElementById('stopBtn');
        const zoomIn = document.getElementById('zoomIn');
        const zoomOut = document.getElementById('zoomOut');
        const zoomReset = document.getElementById('zoomReset');
        
        function initForces() {
            forces = [
                { mag: 55, ang: 30, color: colorPalette[0] },
                { mag: 55, ang: 150, color: colorPalette[1] },
                { mag: 55, ang: 270, color: colorPalette[2] }
            ];
            nextColorIndex = 3;
            renderForceCards();
            updateDisplay();
        }
        
        function renderForceCards() {
            forcesContainer.innerHTML = '';
            forces.forEach((force, index) => {
                const card = document.createElement('div');
                card.className = 'force-card';
                card.innerHTML = `
                    <div class="force-header">
                        <div class="force-title">
                            <span class="color-dot" style="background:${force.color}; box-shadow:0 0 4px ${force.color}"></span>
                            力 F<sub>${index+1}</sub>
                        </div>
                        ${forces.length > 2 ? `<button class="delete-btn" data-index="${index}">删除</button>` : ''}
                    </div>
                    <div class="slider-item">
                        <div class="slider-label">
                            <span>📏 大小 (N)</span>
                            <span class="value-badge" id="magVal-${index}">${force.mag}</span>
                        </div>
                        <input type="range" class="mag-slider" data-index="${index}" min="0" max="150" value="${force.mag}" step="1">
                    </div>
                    <div class="slider-item">
                        <div class="slider-label">
                            <span>🔄 角度 (°)</span>
                            <span class="value-badge" id="angVal-${index}">${force.ang}</span>
                        </div>
                        <input type="range" class="ang-slider" data-index="${index}" min="0" max="360" value="${force.ang}" step="1">
                    </div>
                `;
                forcesContainer.appendChild(card);
            });
            
            document.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const index = parseInt(e.target.dataset.index);
                    if (forces.length > 2) {
                        forces.splice(index, 1);
                        renderForceCards();
                        updateDisplay();
                    }
                });
            });
            
            document.querySelectorAll('.mag-slider').forEach(slider => {
                slider.addEventListener('input', (e) => {
                    const index = parseInt(e.target.dataset.index);
                    forces[index].mag = parseInt(e.target.value);
                    document.getElementById(`magVal-${index}`).textContent = forces[index].mag;
                    updateDisplay();
                });
            });
            
            document.querySelectorAll('.ang-slider').forEach(slider => {
                slider.addEventListener('input', (e) => {
                    const index = parseInt(e.target.dataset.index);
                    forces[index].ang = parseInt(e.target.value);
                    document.getElementById(`angVal-${index}`).textContent = forces[index].ang;
                    updateDisplay();
                });
            });
        }
        
        addForceBtn.addEventListener('click', () => {
            if (forces.length < 12) {
                forces.push({
                    mag: 45,
                    ang: 0,
                    color: colorPalette[nextColorIndex % colorPalette.length]
                });
                nextColorIndex++;
                renderForceCards();
                updateDisplay();
            } else {
                alert('最多支12个力');
            }
        });
        
        function calculateResultant() {
            let rx = 0, ry = 0;
            forces.forEach(f => {
                const rad = f.ang * Math.PI / 180;
                rx += f.mag * Math.cos(rad);
                ry += f.mag * Math.sin(rad);
            });
            const magnitude = Math.sqrt(rx * rx + ry * ry);
            let direction = Math.atan2(ry, rx) * 180 / Math.PI;
            if (direction < 0) direction += 360;
            return { magnitude, direction, rx, ry };
        }
        
        function updateDisplay() {
            const result = calculateResultant();
            resultantValue.textContent = result.magnitude.toFixed(1) + ' N';
            resultantAngle.textContent = result.direction.toFixed(1) + '°';
            
            if (result.magnitude < BALANCE_THRESHOLD) {
                balanceIndicator.style.display = 'inline-block';
            } else {
                balanceIndicator.style.display = 'none';
            }
            
            if (isAnimating && forces.length > 0) {
                miniAngle.textContent = forces[0]?.ang.toFixed(0) + '°';
                miniResultant.textContent = result.magnitude.toFixed(1) + 'N';
            }
            draw();
        }
        
        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.save();
            ctx.translate(canvas.width/2 + offsetX, canvas.height/2 + offsetY);
            ctx.scale(scale, scale);
            
            const centerX = 0, centerY = 0;
            const pixelScale = 2.2;
            
            drawGridDark();
            drawAxesDark();
            
            const points = forces.map(f => {
                const rad = f.ang * Math.PI / 180;
                return {
                    x: f.mag * pixelScale * Math.cos(rad),
                    y: -f.mag * pixelScale * Math.sin(rad)
                };
            });
            
            if (forces.length >= 2) {
                ctx.save();
                ctx.strokeStyle = '#5E6F8A';
                ctx.lineWidth = 1.2;
                ctx.setLineDash([5, 4]);
                
                let currX = points[0].x;
                let currY = points[0].y;
                for (let i = 1; i < forces.length; i++) {
                    const next = points[i];
                    const p4x = currX + next.x;
                    const p4y = currY + next.y;
                    
                    ctx.beginPath();
                    ctx.moveTo(centerX, centerY);
                    ctx.lineTo(currX, currY);
                    ctx.lineTo(p4x, p4y);
                    ctx.lineTo(next.x, next.y);
                    ctx.closePath();
                    ctx.stroke();
                    
                    ctx.beginPath();
                    ctx.moveTo(centerX, centerY);
                    ctx.lineTo(p4x, p4y);
                    ctx.strokeStyle = '#5D9B9B';
                    ctx.lineWidth = 2.3;
                    ctx.setLineDash([7, 5]);
                    ctx.stroke();
                    
                    if (i < forces.length - 1) {
                        ctx.fillStyle = '#9EB0CF';
                        ctx.font = '10px "Segoe UI"';
                        ctx.shadowBlur = 0;
                        ctx.fillText(`F${i+1}合`, p4x/2 - 12, p4y/2 - 8);
                    }
                    currX = p4x;
                    currY = p4y;
                }
                ctx.restore();
            }
            
            forces.forEach((f, i) => {
                const p = points[i];
                drawArrowDark(centerX, centerY, p.x, p.y, f.color, `F${i+1}`, f.mag);
            });
            
            const result = calculateResultant();
            const rx = result.rx * pixelScale;
            const ry = -result.ry * pixelScale;
            if (result.magnitude > 0.1) {
                drawArrowDark(centerX, centerY, rx, ry, '#B77DFF', 'F合', result.magnitude.toFixed(1));
            }
            
            ctx.beginPath();
            ctx.arc(centerX, centerY, 5, 0, 2*Math.PI);
            ctx.fillStyle = '#C0E0FF';
            ctx.shadowBlur = 6;
            ctx.fill();
            ctx.strokeStyle = '#0A0C12';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.shadowBlur = 0;
            
            ctx.restore();
        }
        
        function drawGridDark() {
            ctx.strokeStyle = '#232838';
            ctx.lineWidth = 0.8;
            const gridSize = 50;
            for (let i = -8; i <= 8; i++) {
                ctx.beginPath();
                ctx.moveTo(i * gridSize, -400);
                ctx.lineTo(i * gridSize, 400);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(-400, i * gridSize);
                ctx.lineTo(400, i * gridSize);
                ctx.stroke();
            }
        }
        
        function drawAxesDark() {
            ctx.strokeStyle = '#5D7EB6';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(-450, 0);
            ctx.lineTo(450, 0);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, -350);
            ctx.lineTo(0, 350);
            ctx.stroke();
            drawArrowHeadDark(450, 0, 0, '#5D7EB6');
            drawArrowHeadDark(0, -350, -Math.PI/2, '#5D7EB6');
            ctx.fillStyle = '#8AADF0';
            ctx.font = 'bold 12px "Segoe UI"';
            ctx.fillText('X', 430, 20);
            ctx.fillText('Y', -20, -330);
        }
        
        function drawArrowDark(fromX, fromY, toX, toY, color, label, value) {
            const headLength = 12;
            const angle = Math.atan2(toY - fromY, toX - fromX);
            ctx.beginPath();
            ctx.strokeStyle = color;
            ctx.lineWidth = 3;
            ctx.moveTo(fromX, fromY);
            ctx.lineTo(toX, toY);
            ctx.stroke();
            drawArrowHeadDark(toX, toY, angle, color);
            ctx.fillStyle = color;
            ctx.font = 'bold 11px "Segoe UI"';
            ctx.shadowBlur = 0;
            const midX = (fromX + toX) / 2;
            const midY = (fromY + toY) / 2;
            ctx.fillText(label, midX - 12, midY - 8);
            ctx.font = '9px monospace';
            ctx.fillText(value + 'N', midX - 12, midY + 6);
        }
        
        function drawArrowHeadDark(x, y, angle, color) {
            const headLength = 11;
            ctx.beginPath();
            ctx.fillStyle = color;
            ctx.moveTo(x, y);
            ctx.lineTo(x - headLength * Math.cos(angle - Math.PI/6), y - headLength * Math.sin(angle - Math.PI/6));
            ctx.lineTo(x - headLength * Math.cos(angle + Math.PI/6), y - headLength * Math.sin(angle + Math.PI/6));
            ctx.closePath();
            ctx.fill();
        }
        
        function startAnimation() {
            if (forces.length === 0) return;
            if (isAnimating) return;
            isAnimating = true;
            isPaused = false;
            animInfoMini.classList.add('active');
            animDirection = 1;
            animateStep();
        }
        
        function animateStep() {
            if (!isAnimating || isPaused) return;
            if (forces.length > 0) {
                forces[0].ang += animDirection;
                if (forces[0].ang >= 360) { forces[0].ang = 360; animDirection = -1; }
                else if (forces[0].ang <= 0) { forces[0].ang = 0; animDirection = 1; }
                const angSlider = document.querySelector(`.ang-slider[data-index="0"]`);
                if (angSlider) {
                    angSlider.value = forces[0].ang;
                    const valSpan = document.getElementById(`angVal-0`);
                    if (valSpan) valSpan.textContent = forces[0].ang;
                }
            }
            updateDisplay();
            animationId = requestAnimationFrame(() => { setTimeout(animateStep, 28); });
        }
        
        function pauseAnimation() { isPaused = true; }
        function continueAnimation() { if (isAnimating && isPaused) { isPaused = false; animateStep(); } }
        function stopAnimation() { isAnimating = false; isPaused = false; if (animationId) cancelAnimationFrame(animationId); animInfoMini.classList.remove('active'); updateDisplay(); }
        
        playBtn.addEventListener('click', startAnimation);
        pauseBtn.addEventListener('click', pauseAnimation);
        continueBtn.addEventListener('click', continueAnimation);
        stopBtn.addEventListener('click', stopAnimation);
        
        zoomIn.addEventListener('click', () => { scale = Math.min(scale * 1.2, 3.2); draw(); });
        zoomOut.addEventListener('click', () => { scale = Math.max(scale / 1.2, 0.35); draw(); });
        zoomReset.addEventListener('click', () => { scale = 1; offsetX = 0; offsetY = 0; draw(); });
        
        canvas.addEventListener('mousedown', (e) => { isDragging = true; dragStartX = e.clientX; dragStartY = e.clientY; });
        document.addEventListener('mousemove', (e) => { if (!isDragging) return; offsetX += e.clientX - dragStartX; offsetY += e.clientY - dragStartY; dragStartX = e.clientX; dragStartY = e.clientY; draw(); });
        document.addEventListener('mouseup', () => { isDragging = false; });
        canvas.addEventListener('wheel', (e) => { e.preventDefault(); if (e.deltaY > 0) scale = Math.max(scale / 1.08, 0.35); else scale = Math.min(scale * 1.08, 3.2); draw(); });
        
        initForces();
    })();
