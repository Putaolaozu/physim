function fitScreen() {
        const container = document.getElementById('app-container');
        const targetW = 1600;
        const targetH = 900;
        const windowW = window.innerWidth;
        const windowH = window.innerHeight;
        const scale = Math.min(windowW / targetW, windowH / targetH);
        container.style.transform = `scale(${scale})`;
    }
    window.addEventListener('resize', fitScreen);
    window.addEventListener('load', fitScreen);

    const state = {
        switchClosed: false,
        sliderValue: 0.5,
        voltage: 6,
        resistanceR: 10,
        maxResistanceRp: 20,
        isDragging: false,
        scale: 1,
        offsetX: 0,
        offsetY: 0
    };

    const colors = {
        wire: '#ffffff',
        text: '#e2e8f0',
        axis: '#94a3b8',
        curve: '#3b82f6',
        point: '#ef4444',
        bg: '#1a1a1a'
    };

    const canvas = document.getElementById('circuitCanvas');
    const ctx = canvas.getContext('2d');
    const graphCanvases = ['graphCanvas', 'graphCanvasURp', 'graphCanvasI', 'graphCanvasP', 'graphCanvasPRp', 'graphCanvasPTotal'];
    const graphCtxs = graphCanvases.map(id => document.getElementById(id).getContext('2d'));

    // 布局坐标常量
    const DESIGN_SIZE = { width: 800, height: 500 }; 
    const layout = {
        padding: 30, // 减小内边距，让电路图更舒展
        wireColor: colors.wire,
        lineWidth: 3,
        symbolSize: 40
    };

    // 坐标点定义 (优化纵向分布，减少压缩感)
    const points = {
        topLeft: { x: 120, y: 100 },
        topRight: { x: 680, y: 100 },
        bottomRight: { x: 680, y: 420 },
        bottomLeft: { x: 120, y: 420 },
        
        // 元件位置
        resistorPos: { x: 280, y: 100 }, 
        rheostatPos: { x: 520, y: 100 }, 
        ammeterPos: { x: 120, y: 260 },  
        batteryPos: { x: 400, y: 420 },  
        switchPos: { x: 250, y: 420 },   
        
        // 电压表连接点
        voltmeterLeft: { x: 220, y: 100 },
        voltmeterRight: { x: 340, y: 100 },
        voltmeterTop: { x: 280, y: 40 }  
    };

    const hitAreas = {
        switch: { x: points.switchPos.x - 30, y: points.switchPos.y - 30, w: 60, h: 60 },
        slider: { x: 0, y: 0, w: 20, h: 40 }
    };

    function drawCircuit() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const scaleX = canvas.width / DESIGN_SIZE.width;
        const scaleY = canvas.height / DESIGN_SIZE.height;
        state.scale = Math.min(scaleX, scaleY) * 1.15; // 提高缩放比例，使电路图充满方框
        state.offsetX = (canvas.width - DESIGN_SIZE.width * state.scale) / 2;
        state.offsetY = (canvas.height - DESIGN_SIZE.height * state.scale) / 2;

        ctx.save();
        ctx.translate(state.offsetX, state.offsetY);
        ctx.scale(state.scale, state.scale);

        const currentRp = state.sliderValue * state.maxResistanceRp;
        const totalR = state.resistanceR + currentRp;
        let currentI = state.switchClosed ? (totalR < 0.01 ? (state.voltage > 0 ? 99.9 : 0) : state.voltage / totalR) : 0;
        const voltageR = currentI * state.resistanceR;
        const voltageRp = currentI * currentRp;
        const powerR = currentI * currentI * state.resistanceR;
        const powerRp = currentI * currentI * currentRp;
        const powerTotal = state.voltage * currentI;

        ctx.beginPath();
        ctx.strokeStyle = colors.wire;
        ctx.lineWidth = 3;
        ctx.moveTo(points.topLeft.x, points.topLeft.y);
        ctx.lineTo(points.bottomLeft.x, points.bottomLeft.y);
        ctx.lineTo(points.bottomRight.x, points.bottomRight.y);
        ctx.lineTo(points.topRight.x, points.topRight.y);
        ctx.lineTo(points.topLeft.x, points.topLeft.y);
        ctx.moveTo(points.voltmeterLeft.x, points.voltmeterLeft.y);
        ctx.lineTo(points.voltmeterLeft.x, points.voltmeterTop.y);
        ctx.lineTo(points.voltmeterRight.x, points.voltmeterTop.y);
        ctx.lineTo(points.voltmeterRight.x, points.voltmeterRight.y);
        ctx.stroke();

        drawResistor(points.resistorPos.x, points.resistorPos.y, 'R');
        drawRheostat(points.rheostatPos.x, points.rheostatPos.y, 'R\'');
        drawMeter(points.ammeterPos.x, points.ammeterPos.y, 'A', currentI.toFixed(2) + 'A');
        drawMeter(points.voltmeterTop.x, points.voltmeterTop.y, 'V', voltageR.toFixed(1) + 'V');
        drawBattery(points.batteryPos.x, points.batteryPos.y);
        drawSwitch(points.switchPos.x, points.switchPos.y, state.switchClosed);
        drawNode(points.voltmeterLeft.x, points.voltmeterLeft.y);
        drawNode(points.voltmeterRight.x, points.voltmeterRight.y);
        
        updateGraphs(currentRp, voltageR, voltageRp, currentI, powerR, powerRp, powerTotal);
        ctx.restore();
    }

    function drawResistor(x, y, label) {
        const w = 80, h = 24;
        ctx.fillStyle = colors.bg;
        ctx.fillRect(x - w/2, y - h/2, w, h);
        ctx.strokeStyle = colors.wire;
        ctx.strokeRect(x - w/2, y - h/2, w, h);
        ctx.fillStyle = colors.text;
        ctx.font = 'italic 20px Times New Roman';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, y + 40);
    }

    function drawRheostat(x, y, label) {
        const w = 80, h = 24, arrowH = 30;
        ctx.fillStyle = colors.bg;
        ctx.fillRect(x - w/2 - 10, y - arrowH - 10, w + 20, h + arrowH + 20);
        ctx.strokeStyle = colors.wire;
        ctx.strokeRect(x - w/2, y - h/2, w, h);
        const activeW = state.sliderValue * w;
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(x - w/2 + 2, y - h/2 + 2, activeW - 4, h - 4);
        const sliderX = (x - w/2) + state.sliderValue * w;
        ctx.beginPath();
        ctx.moveTo(sliderX, y - h/2);
        ctx.lineTo(sliderX, y - arrowH);
        ctx.lineTo(x + w/2 + 20, y - arrowH);
        ctx.lineTo(x + w/2 + 20, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(sliderX, y - h/2);
        ctx.lineTo(sliderX - 5, y - h/2 - 8);
        ctx.moveTo(sliderX, y - h/2);
        ctx.lineTo(sliderX + 5, y - h/2 - 8);
        ctx.stroke();
        hitAreas.slider = { x: sliderX - 15, y: y - arrowH - 5, w: 30, h: arrowH + 15 };
        ctx.fillStyle = colors.text;
        ctx.fillText(label, x, y + 45);
        ctx.fillText('P', sliderX, y - arrowH - 10);
    }

    function drawMeter(x, y, type, reading) {
        const r = 25;
        ctx.fillStyle = colors.bg;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = colors.wire;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.stroke();
        ctx.fillStyle = colors.text;
        ctx.font = 'bold 24px Times New Roman';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(type, x, y);
        if (state.switchClosed) {
            ctx.fillStyle = '#ef4444';
            ctx.font = 'bold 18px Times New Roman';
            ctx.fillText(reading, x, y - 40);
        }
    }

    function drawBattery(x, y) {
        ctx.fillStyle = colors.bg;
        ctx.fillRect(x - 15, y - 25, 30, 50);
        ctx.strokeStyle = colors.wire;
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(x - 5, y - 10); ctx.lineTo(x - 5, y + 10); ctx.stroke();
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x + 5, y - 20); ctx.lineTo(x + 5, y + 20); ctx.stroke();
    }

    function drawSwitch(x, y, closed) {
        ctx.fillStyle = colors.bg;
        ctx.fillRect(x - 30, y - 20, 60, 40);
        ctx.strokeStyle = colors.wire;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x - 20, y, 4, 0, Math.PI*2); ctx.stroke();
        ctx.beginPath(); ctx.arc(x + 20, y, 4, 0, Math.PI*2); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x - 20, y);
        if (closed) ctx.lineTo(x + 20, y);
        else ctx.lineTo(x + 15, y - 20);
        ctx.stroke();
        ctx.fillStyle = colors.text;
        ctx.fillText('S', x, y + 35);
    }

    function drawNode(x, y) {
        ctx.fillStyle = colors.wire;
        ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI*2); ctx.fill();
    }

    function updateGraphs(rp, ur, urp, i, pr, prp, pt) {
        drawGraph(graphCtxs[0], rp, ur, "U", "R", "V", r => (state.voltage * state.resistanceR) / (state.resistanceR + r), state.voltage);
        drawGraph(graphCtxs[1], rp, urp, "U", "R'", "V", r => (state.voltage * r) / (state.resistanceR + r), state.voltage);
        drawGraph(graphCtxs[2], rp, i, "I", "", "A", r => state.voltage / (state.resistanceR + r), state.voltage / state.resistanceR);
        drawGraph(graphCtxs[3], rp, pr, "P", "R", "W", r => Math.pow(state.voltage / (state.resistanceR + r), 2) * state.resistanceR, Math.pow(state.voltage, 2) / state.resistanceR);
        drawGraph(graphCtxs[4], rp, prp, "P", "R'", "W", r => Math.pow(state.voltage / (state.resistanceR + r), 2) * r, (state.voltage**2)/(4*state.resistanceR));
        drawGraph(graphCtxs[5], rp, pt, "P", "total", "W", r => (state.voltage**2) / (state.resistanceR + r), (state.voltage**2) / state.resistanceR);
    }

    function drawGraph(gctx, curX, curY, yLabel, ySub, unit, func, maxYVal) {
        const w = gctx.canvas.width, h = gctx.canvas.height, p = 40;
        gctx.clearRect(0, 0, w, h);
        gctx.strokeStyle = colors.axis;
        gctx.lineWidth = 2;
        gctx.beginPath();
        gctx.moveTo(p, p); gctx.lineTo(p, h - p); gctx.lineTo(w - p, h - p);
        gctx.stroke();

        gctx.fillStyle = colors.text;
        gctx.font = 'italic 14px Times New Roman';
        gctx.fillText(yLabel, p - 20, p);
        gctx.font = '10px Times New Roman';
        gctx.fillText(ySub, p - 12, p + 5);
        gctx.font = '14px Times New Roman';
        gctx.fillText("/ " + unit, p + 15, p);
        gctx.fillText("R' / &Omega;", w - p, h - p + 20);

        const maxR = state.maxResistanceRp || 20;
        const scaleX = (w - 2*p) * 0.8 / maxR;
        const scaleY = (h - 2*p) * 0.8 / (maxYVal || 1);

        gctx.strokeStyle = colors.curve;
        gctx.beginPath();
        for(let r=0; r<=maxR; r+=maxR/50) {
            const x = p + r * scaleX;
            const y = h - p - func(r) * scaleY;
            if(r===0) gctx.moveTo(x, y); else gctx.lineTo(x, y);
        }
        gctx.stroke();

        if(state.switchClosed) {
            const cx = p + curX * scaleX;
            const cy = h - p - curY * scaleY;
            gctx.fillStyle = colors.point;
            gctx.beginPath(); gctx.arc(cx, cy, 5, 0, Math.PI*2); gctx.fill();
            gctx.setLineDash([5, 5]);
            gctx.beginPath(); gctx.moveTo(cx, h-p); gctx.lineTo(cx, cy); gctx.lineTo(p, cy); gctx.stroke();
            gctx.setLineDash([]);
            gctx.fillStyle = colors.text;
            gctx.fillText(curY.toFixed(2), p - 25, cy);
        }
    }

    function getMousePos(e) {
        const rect = canvas.getBoundingClientRect();
        const px = (e.clientX - rect.left) * (canvas.width / rect.width);
        const py = (e.clientY - rect.top) * (canvas.height / rect.height);
        return { x: (px - state.offsetX) / state.scale, y: (py - state.offsetY) / state.scale };
    }

    canvas.addEventListener('mousedown', e => {
        const pos = getMousePos(e);
        if (pos.x > hitAreas.switch.x && pos.x < hitAreas.switch.x + hitAreas.switch.w && pos.y > hitAreas.switch.y && pos.y < hitAreas.switch.y + hitAreas.switch.h) {
            state.switchClosed = !state.switchClosed;
            drawCircuit();
        }
        if (pos.x > hitAreas.slider.x && pos.x < hitAreas.slider.x + hitAreas.slider.w && pos.y > hitAreas.slider.y && pos.y < hitAreas.slider.y + hitAreas.slider.h) {
            state.isDragging = true;
        }
    });

    window.addEventListener('mousemove', e => {
        if (!state.isDragging) return;
        const pos = getMousePos(e);
        const w = 80, minX = points.rheostatPos.x - w/2, maxX = points.rheostatPos.x + w/2;
        state.sliderValue = Math.max(0, Math.min(1, (pos.x - minX) / w));
        drawCircuit();
    });

    window.addEventListener('mouseup', () => state.isDragging = false);

    const inputs = ['voltage', 'resistor', 'rheostat'];
    inputs.forEach(id => {
        const r = document.getElementById(id + 'Input'), n = document.getElementById(id + 'Number');
        r.oninput = () => n.value = r.value;
        n.oninput = () => r.value = n.value;
    });

    document.getElementById('applyBtn').onclick = () => {
        state.voltage = parseFloat(document.getElementById('voltageNumber').value);
        state.resistanceR = parseFloat(document.getElementById('resistorNumber').value);
        state.maxResistanceRp = parseFloat(document.getElementById('rheostatNumber').value);
        drawCircuit();
    };

    window.toggleGraph = function(id) {
        const c = document.getElementById(id);
        c.style.display = c.style.display === 'none' ? 'block' : 'none';
    };

    drawCircuit();
