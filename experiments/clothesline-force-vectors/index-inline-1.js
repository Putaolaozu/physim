// --- 参数配置 ---
    const config = {
        d: 8.0,         // 间距
        h: 0.0,         // 高度差
        L: 12.0,        // 绳长
        mg: 10.0,       // 重力
        wind: 5.0,      // 风力 (默认给一点风以便观察合成)
        scale: 40,      // 屏幕像素比例
        vecScale: 8,    // 矢量箭头显示缩放倍数
        auto: false,    // 自动摆动
        showVectors: true // 开关矢量显示
    };

    const canvas = document.getElementById('simCanvas');
    const ctx = canvas.getContext('2d');
    let width, height;

    // 物理状态
    const state = {
        p: { x: 0, y: 0 },
        vel: { x: 0, y: 0 },
        T: 0,           // 计算出的张力
        forceExt: {x:0, y:0} // 外力合力
    };

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    }
    window.addEventListener('resize', resize);
    resize();

    // --- 物理核心 ---
    function updatePhysics() {
        const Ax = -config.d / 2;
        const Ay = 0;
        const Bx = config.d / 2;
        const By = -config.h;

        // 1. 力的计算
        const Fx = config.wind;
        const Fy = config.mg; // y向下为正
        state.forceExt = { x: Fx, y: Fy };

        // 2. 简单的 Verlet 积分模拟运动寻找平衡点
        // 阻尼让其停下
        const damping = 0.85; 
        const dt = 0.1;

        state.vel.x += Fx * dt;
        state.vel.y += Fy * dt;
        state.vel.x *= damping;
        state.vel.y *= damping;
        state.p.x += state.vel.x * dt;
        state.p.y += state.vel.y * dt;

        // 3. 绳长几何约束 (椭圆投影)
        for(let i=0; i<10; i++) {
            const dxA = state.p.x - Ax;
            const dyA = state.p.y - Ay;
            const distA = Math.sqrt(dxA*dxA + dyA*dyA);

            const dxB = state.p.x - Bx;
            const dyB = state.p.y - By;
            const distB = Math.sqrt(dxB*dxB + dyB*dyB);

            const diff = (distA + distB) - config.L;

            if (Math.abs(diff) > 0.001) {
                // 沿着角平分线方向移动
                const nx = (dxA/distA + dxB/distB);
                const ny = (dyA/distA + dyB/distB);
                const len = Math.sqrt(nx*nx + ny*ny);
                if (len > 0.0001) {
                    const step = (diff / len) * 0.8; // 修正因子
                    state.p.x -= nx * step;
                    state.p.y -= ny * step;
                }
            }
        }

        // 4. 计算张力 (用于显示)
        // 平衡时： 2 * T * cos(theta) = F_ext
        // cos(theta) = (DirA + DirB) 的长度 / 2
        const dxA = Ax - state.p.x; const dyA = Ay - state.p.y;
        const distA = Math.sqrt(dxA*dxA + dyA*dyA);
        const dxB = Bx - state.p.x; const dyB = By - state.p.y;
        const distB = Math.sqrt(dxB*dxB + dyB*dyB);

        // 单位向量
        const uAx = dxA/distA; const uAy = dyA/distA;
        const uBx = dxB/distB; const uBy = dyB/distB;
        
        // 合成方向向量 (未归一化)
        const bisectorX = uAx + uBx;
        const bisectorY = uAy + uBy;
        const bisectorLen = Math.sqrt(bisectorX*bisectorX + bisectorY*bisectorY);
        
        const F_ext_mag = Math.sqrt(Fx*Fx + Fy*Fy);
        
        // cosTheta = bisectorLen / 2
        // T = F_ext / bisectorLen
        if (bisectorLen > 0.01) {
            state.T = F_ext_mag / bisectorLen;
        } else {
            state.T = 0;
        }

        // 更新 UI
        document.getElementById('out-T').innerText = state.T.toFixed(1) + " N";
        document.getElementById('out-G').innerText = config.mg.toFixed(1) + " N";
        document.getElementById('out-W').innerText = config.wind.toFixed(1) + " N";
        document.getElementById('out-Fext').innerText = F_ext_mag.toFixed(1) + " N";
    }

    // --- 绘图核心 ---
    function draw() {
        ctx.fillStyle = '#121212';
        ctx.fillRect(0, 0, width, height);

        // 坐标系中心化
        ctx.save();
        ctx.translate(width/2, height*0.3);
        const s = config.scale;

        const Ax = -config.d/2 * s; const Ay = 0;
        const Bx = config.d/2 * s;  const By = -config.h * s;
        const Px = state.p.x * s;   const Py = state.p.y * s;

        // 1. 画杆子
        ctx.strokeStyle = '#555'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(Ax, Ay); ctx.lineTo(Ax, Ay+400); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(Bx, By); ctx.lineTo(Bx, By+400+config.h*s); ctx.stroke();
        
        // 地面
        ctx.strokeStyle = '#333'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-width, 400); ctx.lineTo(width, 400); ctx.stroke();

        // 2. 画绳子
        ctx.strokeStyle = '#eee'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(Ax, Ay); ctx.lineTo(Px, Py); ctx.lineTo(Bx, By); ctx.stroke();

        // 3. 画重物
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(Px, Py, 8, 0, Math.PI*2); ctx.fill();

        // 4. --- 矢量分析绘制 (核心部分) ---
        if (config.showVectors) {
            const vScale = config.vecScale; // 矢量像素缩放

            // --- A. 外力合成 (下半部分) ---
            const vecG = { x: 0, y: config.mg * vScale }; // 重力向下
            const vecW = { x: config.wind * vScale, y: 0 }; // 风力向右
            const vecExt = { x: vecW.x + vecG.x, y: vecW.y + vecG.y }; // 合力

            // 画重力 G (蓝色)
            drawVector(ctx, Px, Py, vecG.x, vecG.y, '#3498db', 'mg');
            // 画风力 W (青色)
            drawVector(ctx, Px, Py, vecW.x, vecW.y, '#00bcd4', 'Wind');
            
            // 画平行四边形虚线 (外力)
            drawDashedLine(ctx, Px + vecG.x, Py + vecG.y, Px + vecExt.x, Py + vecExt.y, '#3498db');
            drawDashedLine(ctx, Px + vecW.x, Py + vecW.y, Px + vecExt.x, Py + vecExt.y, '#00bcd4');

            // 画外力合力 F_ext (黄色)
            drawVector(ctx, Px, Py, vecExt.x, vecExt.y, '#f1c40f', 'F_ext', 3);


            // --- B. 绳子张力合成 (上半部分) ---
            // 计算单位方向向量
            const dxA = Ax - Px; const dyA = Ay - Py;
            const distA = Math.sqrt(dxA*dxA + dyA*dyA);
            const dxB = Bx - Px; const dyB = By - Py;
            const distB = Math.sqrt(dxB*dxB + dyB*dyB);

            // 实际显示的张力矢量长度
            const T_len = state.T * vScale;
            const vecT1 = { x: (dxA/distA)*T_len, y: (dyA/distA)*T_len };
            const vecT2 = { x: (dxB/distB)*T_len, y: (dyB/distB)*T_len };
            const vecRopeNet = { x: vecT1.x + vecT2.x, y: vecT1.y + vecT2.y };

            // 画 T1 (左绳, 绿色)
            drawVector(ctx, Px, Py, vecT1.x, vecT1.y, '#00f260', 'T1');
            // 画 T2 (右绳, 绿色)
            drawVector(ctx, Px, Py, vecT2.x, vecT2.y, '#00f260', 'T2');

            // 画平行四边形虚线 (张力)
            drawDashedLine(ctx, Px + vecT1.x, Py + vecT1.y, Px + vecRopeNet.x, Py + vecRopeNet.y, '#00f260');
            drawDashedLine(ctx, Px + vecT2.x, Py + vecT2.y, Px + vecRopeNet.x, Py + vecRopeNet.y, '#00f260');

            // 画绳子合力 F_rope (品红)
            drawVector(ctx, Px, Py, vecRopeNet.x, vecRopeNet.y, '#ff00ff', 'F_rope', 3);
        }

        // 标签 (A, B)
        ctx.fillStyle = '#888'; ctx.font = '12px Arial';
        ctx.fillText('A', Ax-15, Ay-10); ctx.fillText('B', Bx+5, By-10);

        ctx.restore();
    }

    // --- 绘图辅助工具 ---
    function drawVector(ctx, x, y, dx, dy, color, label, width=2) {
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = width;
        
        // 线身
        const endX = x + dx;
        const endY = y + dy;
        ctx.moveTo(x, y);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        // 箭头
        const headLen = 10;
        const angle = Math.atan2(dy, dx);
        ctx.beginPath();
        ctx.moveTo(endX, endY);
        ctx.lineTo(endX - headLen * Math.cos(angle - Math.PI/6), endY - headLen * Math.sin(angle - Math.PI/6));
        ctx.lineTo(endX - headLen * Math.cos(angle + Math.PI/6), endY - headLen * Math.sin(angle + Math.PI/6));
        ctx.closePath();
        ctx.fill();

        // 标签
        if (label) {
            ctx.font = '12px Arial';
            ctx.fillText(label, endX + 10, endY);
        }
    }

    function drawDashedLine(ctx, x1, y1, x2, y2, color) {
        ctx.beginPath();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.setLineDash([]);
    }

    // --- 循环 ---
    let time = 0;
    function loop() {
        requestAnimationFrame(loop);
        
        if (config.auto) {
            time += 0.02;
            config.d = 8 + 3 * Math.sin(time);
            for(let i in gui.__controllers) gui.__controllers[i].updateDisplay();
        }

        // 绳长保护
        const minLen = Math.sqrt(Math.pow(config.d, 2) + Math.pow(config.h, 2)) * 1.05;
        if(config.L < minLen) config.L = minLen;

        updatePhysics();
        draw();
    }

    // --- GUI ---
    const gui = new dat.GUI({ autoPlace: false });
    gui.domElement.style.position = 'absolute';
    gui.domElement.style.top = '20px';
    gui.domElement.style.right = '20px';
    document.body.appendChild(gui.domElement);

    const f1 = gui.addFolder('受力参数');
    f1.add(config, 'wind', 0.0, 20.0).name('风力 (Wind)');
    f1.add(config, 'mg', 5.0, 30.0).name('重力 (G)');
    f1.open();

    const f2 = gui.addFolder('几何参数');
    f2.add(config, 'd', 1.0, 15.0).name('杆间距 (d)');
    f2.add(config, 'h', -5.0, 5.0).name('高度差 (h)');
    f2.add(config, 'L', 5.0, 20.0).name('绳长 (L)');
    f2.open();

    const f3 = gui.addFolder('显示控制');
    f3.add(config, 'showVectors').name('显示矢量分析');
    f3.add(config, 'auto').name('自动移动演示');
    f3.open();

    loop();
