// 音效管理器
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        let soundEnabled = true;

        function playCollisionSound(intensity) {
            if (!soundEnabled || audioCtx.state === 'suspended') audioCtx.resume();
            if (!soundEnabled) return;
            const t = audioCtx.currentTime;
            const vol = Math.min(intensity / 20, 1); // 调整灵敏度

            // 1. 冲击声 (Click) - 降低频率，使用三角波模拟树脂撞击
            const osc1 = audioCtx.createOscillator();
            osc1.type = 'triangle';
            osc1.frequency.setValueAtTime(1000, t);
            osc1.frequency.exponentialRampToValueAtTime(200, t + 0.02);
            const gain1 = audioCtx.createGain();
            gain1.gain.setValueAtTime(vol * 0.8, t);
            gain1.gain.exponentialRampToValueAtTime(0.01, t + 0.02);
            osc1.connect(gain1);
            gain1.connect(audioCtx.destination);
            osc1.start(t);
            osc1.stop(t + 0.02);

            // 2. 球体共振 (Body) - 树脂球的沉闷感
            const osc2 = audioCtx.createOscillator();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(450, t); // 降低共振频率到 450Hz
            const gain2 = audioCtx.createGain();
            gain2.gain.setValueAtTime(vol * 0.6, t);
            gain2.gain.exponentialRampToValueAtTime(0.01, t + 0.15);
            osc2.connect(gain2);
            gain2.connect(audioCtx.destination);
            osc2.start(t);
            osc2.stop(t + 0.15);
        }

        function playPocketSound() {
            if (!soundEnabled || audioCtx.state === 'suspended') audioCtx.resume();
            if (!soundEnabled) return;
            
            const t = audioCtx.currentTime;
            
            // 成功的进球音效 (Major Chord Arpeggio)
            // 1. 根音
            const osc1 = audioCtx.createOscillator();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(523.25, t); // C5
            const gain1 = audioCtx.createGain();
            gain1.gain.setValueAtTime(0.3, t);
            gain1.gain.exponentialRampToValueAtTime(0.01, t + 0.4);
            osc1.connect(gain1);
            gain1.connect(audioCtx.destination);
            osc1.start(t);
            osc1.stop(t + 0.4);

            // 2. 三度音
            const osc2 = audioCtx.createOscillator();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(659.25, t + 0.1); // E5
            const gain2 = audioCtx.createGain();
            gain2.gain.setValueAtTime(0, t);
            gain2.gain.linearRampToValueAtTime(0.3, t + 0.1);
            gain2.gain.exponentialRampToValueAtTime(0.01, t + 0.5);
            osc2.connect(gain2);
            gain2.connect(audioCtx.destination);
            osc2.start(t);
            osc2.stop(t + 0.5);

            // 3. 进袋落网声 (Noise burst)
            const bufferSize = audioCtx.sampleRate * 0.3;
            const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.05));
            }
            const noise = audioCtx.createBufferSource();
            noise.buffer = buffer;
            const noiseGain = audioCtx.createGain();
            noiseGain.gain.setValueAtTime(0.2, t);
            noise.connect(noiseGain);
            noiseGain.connect(audioCtx.destination);
            noise.start(t);
        }

        // 向量类
        class Vector {
            constructor(x, y) {
                this.x = x;
                this.y = y;
            }
            add(v) { return new Vector(this.x + v.x, this.y + v.y); }
            sub(v) { return new Vector(this.x - v.x, this.y - v.y); }
            mult(n) { return new Vector(this.x * n, this.y * n); }
            div(n) { return new Vector(this.x / n, this.y / n); }
            mag() { return Math.sqrt(this.x * this.x + this.y * this.y); }
            normalize() {
                let m = this.mag();
                return m !== 0 ? this.div(m) : new Vector(0, 0);
            }
            dot(v) { return this.x * v.x + this.y * v.y; }
            static dist(v1, v2) { return v1.sub(v2).mag(); }
        }

        // 球体类
        class Ball {
            constructor(x, y, r, color, id) {
                this.pos = new Vector(x, y);
                this.vel = new Vector(0, 0);
                this.acc = new Vector(0, 0);
                this.r = r;
                this.color = color;
                this.mass = r; // 质量与半径成正比
                this.id = id; // 0 是白球
                this.trail = []; // 轨迹
                this.angle = 0; // 旋转角度
                this.angularVel = 0; // 角速度
                this.isPotted = false; // 是否进球
                this.scale = 1; // 缩放比例 (用于进球动画)
            }

            update(friction, showTrace) {
                // 进球动画逻辑
                if (this.isPotted) {
                    this.scale -= 0.1;
                    if (this.scale < 0) this.scale = 0;
                    return; // 进球后不再更新物理
                }

                this.vel = this.vel.add(this.acc);
                this.pos = this.pos.add(this.vel);
                this.acc = new Vector(0, 0);

                // 摩擦力
                this.vel = this.vel.mult(friction);
                if (this.vel.mag() < 0.05) this.vel = new Vector(0, 0);

                // 旋转更新
                this.angle += this.angularVel;
                this.angularVel *= 0.98; // 旋转阻尼
                if (Math.abs(this.angularVel) < 0.01) this.angularVel = 0;

                // 记录轨迹
                if (this.vel.mag() > 0.1 && showTrace) {
                    if (this.trail.length === 0 || Vector.dist(this.pos, this.trail[this.trail.length-1]) > 5) {
                        this.trail.push(new Vector(this.pos.x, this.pos.y));
                        if (this.trail.length > 50) this.trail.shift();
                    }
                } else if (this.vel.mag() === 0 && this.trail.length > 0) {
                    // 静止时慢慢清除轨迹
                    this.trail.shift();
                }
            }

            draw(ctx, showVectors, showTrace) {
                if (this.scale <= 0) return; // 消失后不绘制

                // 绘制轨迹
                if (showTrace && this.trail.length > 1 && !this.isPotted) {
                    ctx.save();
                    ctx.beginPath();
                    // 渐变轨迹
                    let gradient = ctx.createLinearGradient(
                        this.trail[0].x, this.trail[0].y, 
                        this.trail[this.trail.length-1].x, this.trail[this.trail.length-1].y
                    );
                    gradient.addColorStop(0, 'rgba(255,255,255,0)');
                    gradient.addColorStop(1, this.color);
                    
                    ctx.strokeStyle = gradient;
                    ctx.lineWidth = 3;
                    ctx.lineCap = 'round';
                    ctx.lineJoin = 'round';
                    ctx.moveTo(this.trail[0].x, this.trail[0].y);
                    for (let i = 1; i < this.trail.length; i++) {
                        ctx.lineTo(this.trail[i].x, this.trail[i].y);
                    }
                    ctx.stroke();
                    ctx.restore();
                }

                // --- 1. 绘制球体 (应用旋转) ---
                ctx.save();
                ctx.translate(this.pos.x, this.pos.y);
                ctx.scale(this.scale, this.scale); // 应用缩放动画
                
                // 阴影 (先画，不随球转，但在translate下需要反向偏移)
                // 简单起见，阴影直接画在球下层，这里只画球体本身
                
                // 旋转坐标系
                ctx.rotate(this.angle);

                // 球体底色
                ctx.beginPath();
                ctx.arc(0, 0, this.r, 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                ctx.fill();

                // 特殊球体纹理
                if (this.id === 0) {
                    // 白球红点 (显示旋转)
                    ctx.fillStyle = '#ef4444';
                    ctx.beginPath();
                    ctx.arc(this.r * 0.5, 0, 3, 0, Math.PI*2);
                    ctx.fill();
                } else if (this.id > 8) {
                    // 花球白色底
                    ctx.fillStyle = '#ffffff';
                    ctx.fill();
                    // 条纹 (使用 clip 限制在球体内)
                    ctx.save();
                    ctx.beginPath();
                    ctx.arc(0, 0, this.r, 0, Math.PI * 2);
                    ctx.clip();
                    
                    ctx.fillStyle = this.color;
                    ctx.beginPath();
                    ctx.rect(-this.r, -this.r * 0.6, this.r * 2, this.r * 1.2);
                    ctx.fill();
                    ctx.restore();
                }

                // 号码圈 (所有球都有，除了白球)
                if (this.id !== 0) {
                    ctx.fillStyle = 'rgba(255,255,255,0.9)';
                    ctx.beginPath();
                    ctx.arc(0, 0, this.r * 0.45, 0, Math.PI*2);
                    ctx.fill();
                    
                    ctx.fillStyle = '#000';
                    ctx.font = `bold ${this.r * 0.5}px Arial`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(this.id, 0, 0);
                }

                ctx.restore();

                // --- 2. 光照与高光 (不随球转，固定光源) ---
                ctx.save();
                ctx.translate(this.pos.x, this.pos.y);
                
                // 整体光照渐变
                let gradient = ctx.createRadialGradient(
                    -this.r * 0.3, -this.r * 0.3, this.r * 0.1, 
                    0, 0, this.r
                );
                gradient.addColorStop(0, 'rgba(255,255,255,0.2)');
                gradient.addColorStop(1, 'rgba(0,0,0,0.3)');
                
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(0, 0, this.r, 0, Math.PI*2);
                ctx.fill();
                
                // 高光点
                ctx.fillStyle = 'rgba(255,255,255,0.4)';
                ctx.beginPath();
                ctx.arc(-this.r*0.3, -this.r*0.3, this.r*0.15, 0, Math.PI*2);
                ctx.fill();
                
                // 描边
                ctx.strokeStyle = 'rgba(0,0,0,0.2)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.arc(0, 0, this.r, 0, Math.PI*2);
                ctx.stroke();
                
                ctx.restore();

                // 绘制速度矢量
                if (showVectors && this.vel.mag() > 0.1) {
                    ctx.save();
                    ctx.beginPath();
                    ctx.strokeStyle = '#ef4444';
                    ctx.lineWidth = 3;
                    ctx.shadowColor = 'rgba(0,0,0,0.5)';
                    ctx.shadowBlur = 2;
                    
                    ctx.moveTo(this.pos.x, this.pos.y);
                    let end = this.pos.add(this.vel.mult(15)); // 放大显示
                    ctx.lineTo(end.x, end.y);
                    ctx.stroke();
                    
                    // 箭头
                    let angle = Math.atan2(this.vel.y, this.vel.x);
                    ctx.translate(end.x, end.y);
                    ctx.rotate(angle);
                    ctx.fillStyle = '#ef4444';
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.lineTo(-10, -4);
                    ctx.lineTo(-10, 4);
                    ctx.closePath();
                    ctx.fill();
                    ctx.restore();
                }
            }

            // 辅助函数：颜色变亮
            lightenColor(color, percent) {
                // 简单处理，假设输入是 hex
                return color; // 暂不实现复杂颜色处理，依赖渐变
            }
        }

        // 游戏主控类
        class Game {
            constructor() {
                this.canvas = document.getElementById('gameCanvas');
                this.ctx = this.canvas.getContext('2d');
                
                // 真实物理尺寸 (毫米)
                // 标准8英尺台球桌内径: 2240mm x 1120mm
                this.tableLongSide = 2240;
                this.tableShortSide = 1120;
                this.ballRadius = 28.5; // 直径 57mm
                this.pocketRadius = 55; // 袋口半径

                this.orientation = 'horizontal'; // 'horizontal' or 'vertical'
                this.tableWidth = this.tableLongSide;
                this.tableHeight = this.tableShortSide;

                this.balls = [];
                this.pockets = []; // 袋口位置
                this.pottedBalls = []; // 已进球
                this.friction = 0.985;
                this.restitution = 0.9;
                this.showVectors = false;
                this.showTrace = false;
                this.showAimLine = false; // 默认关闭
                this.isDragging = false;
                this.dragStart = null;
                this.dragCurrent = null;
                this.collisionCount = 0;
                this.currentBallCount = 15;
                this.isGameOver = false;
                
                // 颜色库
                this.colors = [
                    '#ffffff', // 0: Cue Ball
                    '#FDD017', // 1 Yellow
                    '#0000FF', // 2 Blue
                    '#FF0000', // 3 Red
                    '#800080', // 4 Purple
                    '#FFA500', // 5 Orange
                    '#008000', // 6 Green
                    '#800000', // 7 Maroon
                    '#000000', // 8 Black
                    '#FDD017', // 9 Yellow Stripe
                    '#0000FF', // 10 Blue Stripe
                    '#FF0000', // 11 Red Stripe
                    '#800080', // 12 Purple Stripe
                    '#FFA500', // 13 Orange Stripe
                    '#008000', // 14 Green Stripe
                    '#800000'  // 15 Maroon Stripe
                ];

                // 配色主题
                this.themes = [
                    { name: '经典绿', table: '#0f4c3a', wood: '#5d4037', body: '#111827' },
                    { name: '皇家蓝', table: '#1e3a8a', wood: '#1e293b', body: '#0f172a' },
                    { name: '绅士灰', table: '#374151', wood: '#000000', body: '#1f2937' },
                    { name: '复古红', table: '#4a0404', wood: '#2d0202', body: '#270808' },
                    { name: '赛博紫', table: '#2e1065', wood: '#581c87', body: '#020617' }
                ];

                this.init();
                this.setupEvents();
                // this.loop(); // 移出构造函数，防止 TDZ 问题
            }

            init() {
                // 移动端默认纵向
                if (window.innerWidth < 768) {
                    this.orientation = 'vertical';
                }
                this.updateTableDimensions();
                this.initPockets();
                this.resize();
                window.addEventListener('resize', () => this.resize());
                this.resetBalls(15);
            }

            updateTableDimensions() {
                if (this.orientation === 'horizontal') {
                    this.tableWidth = this.tableLongSide;
                    this.tableHeight = this.tableShortSide;
                } else {
                    this.tableWidth = this.tableShortSide;
                    this.tableHeight = this.tableLongSide;
                }
            }

            initPockets() {
                // 6个袋口位置 (左上, 中上, 右上, 左下, 中下, 右下)
                // 稍微向外偏移一点，让球心出界才算进
                const w = this.tableWidth;
                const h = this.tableHeight;
                
                if (this.orientation === 'horizontal') {
                    this.pockets = [
                        new Vector(0, 0),
                        new Vector(w/2, 0),
                        new Vector(w, 0),
                        new Vector(0, h),
                        new Vector(w/2, h),
                        new Vector(w, h)
                    ];
                } else {
                    this.pockets = [
                        new Vector(0, 0),
                        new Vector(w, 0),
                        new Vector(0, h/2),
                        new Vector(w, h/2),
                        new Vector(0, h),
                        new Vector(w, h)
                    ];
                }
            }

            resize() {
                const main = document.querySelector('main');
                const container = document.getElementById('tableContainer');
                
                // 获取可用空间 (减去 padding)
                // 移动端减少 padding 以最大化显示区域
                const isMobile = window.innerWidth < 768;
                const padding = isMobile ? 10 : 40;
                const availableW = main.clientWidth - padding;
                const availableH = main.clientHeight - padding;

                // 目标比例
                const ratio = this.tableWidth / this.tableHeight;
                
                let w = availableW;
                let h = w / ratio;

                // 如果高度超出了，就按高度适配
                if (h > availableH) {
                    h = availableH;
                    w = h * ratio;
                }

                // 设置 Canvas 分辨率等于物理尺寸
                this.canvas.width = this.tableWidth;
                this.canvas.height = this.tableHeight;
                
                // CSS 尺寸
                container.style.width = `${w}px`;
                container.style.height = `${h}px`;
                
                // 记录显示缩放比 (用于鼠标事件坐标转换)
                this.displayScale = w / this.tableWidth;
            }

            resetBalls(count) {
                this.currentBallCount = count;
                this.balls = [];
                this.pottedBalls = [];
                this.updatePottedUI();
                this.collisionCount = 0;
                this.isGameOver = false;
                document.getElementById('collisionCount').innerText = 0;
                
                // 隐藏游戏结束弹窗
                const modal = document.getElementById('gameOverModal');
                modal.classList.add('opacity-0', 'pointer-events-none');
                modal.querySelector('div').classList.remove('scale-100');
                modal.querySelector('div').classList.add('scale-95');
                
                const r = this.ballRadius;
                let startX, startY, dx, dy;

                if (this.orientation === 'horizontal') {
                    // 白球在左，球堆在右
                    this.balls.push(new Ball(this.tableWidth * 0.25, this.tableHeight / 2, r, '#ffffff', 0));
                    startX = this.tableWidth * 0.75;
                    startY = this.tableHeight / 2;
                    dx = r * 2 * 0.866;
                    dy = r;
                } else {
                    // 白球在下，球堆在上
                    this.balls.push(new Ball(this.tableWidth / 2, this.tableHeight * 0.75, r, '#ffffff', 0));
                    startX = this.tableWidth / 2;
                    startY = this.tableHeight * 0.25;
                    dx = r;
                    dy = -r * 2 * 0.866; // 向上堆叠
                }

                // 三角形排列
                let currentBall = 1;
                let rows = 0;
                
                if (count === 1) rows = 1;
                else if (count === 3) rows = 2;
                else if (count === 6) rows = 3;
                else if (count === 10) rows = 4;
                else rows = 5;

                for (let i = 0; i < rows; i++) {
                    for (let j = 0; j <= i; j++) {
                        if (currentBall > count) break;
                        
                        let x, y;
                        if (this.orientation === 'horizontal') {
                            x = startX + i * dx;
                            y = startY - (i * dy) + (j * dy * 2);
                        } else {
                            x = startX - (i * dx) + (j * dx * 2);
                            y = startY + i * dy;
                        }
                        
                        // 随机扰动
                        x += (Math.random() - 0.5) * 0.1;
                        y += (Math.random() - 0.5) * 0.1;
                        
                        let color = this.colors[currentBall % 8 || 8];
                        if (currentBall === 8) color = '#000000';
                        
                        this.balls.push(new Ball(x, y, r, color, currentBall));
                        currentBall++;
                    }
                }
            }

            toggleOrientation() {
                this.orientation = this.orientation === 'horizontal' ? 'vertical' : 'horizontal';
                this.updateTableDimensions();
                this.initPockets();
                this.resize();
                this.resetBalls(this.currentBallCount);
            }

            resetGame() {
                this.resetBalls(this.currentBallCount);
            }

            checkGameOver() {
                // 检查是否所有目标球都已进袋 (只剩白球)
                const remainingBalls = this.balls.filter(b => !b.isPotted);
                if (remainingBalls.length === 1 && remainingBalls[0].id === 0 && !this.isGameOver) {
                    this.isGameOver = true;
                    
                    // 白球迅速停止
                    const cueBall = remainingBalls[0];
                    // 简单的减速动画效果，或者直接停止
                    // 这里选择给一个强阻尼，让它快速停下
                    const stopInterval = setInterval(() => {
                        cueBall.vel = cueBall.vel.mult(0.8);
                        cueBall.angularVel *= 0.8;
                        if (cueBall.vel.mag() < 0.1) {
                            cueBall.vel = new Vector(0, 0);
                            cueBall.angularVel = 0;
                            clearInterval(stopInterval);
                            this.showGameOverModal();
                        }
                    }, 16);
                }
            }

            showGameOverModal() {
                const modal = document.getElementById('gameOverModal');
                modal.classList.remove('opacity-0', 'pointer-events-none');
                modal.querySelector('div').classList.remove('scale-95');
                modal.querySelector('div').classList.add('scale-100');
            }

            updatePottedUI() {
                const container = document.getElementById('pottedBalls');
                if (this.pottedBalls.length === 0) {
                    container.innerHTML = '<span class="text-xs text-gray-500 w-full text-center py-2">暂无进球</span>';
                    return;
                }
                container.innerHTML = '';
                this.pottedBalls.forEach(ball => {
                    const div = document.createElement('div');
                    div.className = 'w-6 h-6 rounded-full shadow-sm border border-gray-600 flex items-center justify-center text-[10px] font-bold';
                    div.style.backgroundColor = ball.color;
                    div.style.color = ball.id === 8 ? 'white' : (ball.id > 8 ? 'white' : 'black');
                    if (ball.id === 8) div.style.color = 'white';
                    // 简单处理文字颜色
                    if (['#000000', '#881337', '#ef4444', '#3b82f6', '#a855f7', '#1a6b54'].includes(ball.color)) {
                        div.style.color = 'white';
                    }
                    div.innerText = ball.id;
                    container.appendChild(div);
                });
            }

            setupEvents() {
                // 鼠标/触摸事件
                const getPos = (e) => {
                    const rect = this.canvas.getBoundingClientRect();
                    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
                    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
                    
                    // 实时计算缩放比例，解决 Resize 时的热区偏移 Bug
                    // 物理宽度 / CSS显示宽度
                    const scaleX = this.canvas.width / rect.width;
                    const scaleY = this.canvas.height / rect.height;

                    // 转换回物理坐标系
                    return new Vector(
                        (clientX - rect.left) * scaleX,
                        (clientY - rect.top) * scaleY
                    );
                };

                const start = (e) => {
                    const pos = getPos(e);
                    // 查找白球 (防止数组顺序变化导致引用错误)
                    const cueBall = this.balls.find(b => b.id === 0);
                    if (!cueBall) return;

                    // 判定条件：速度足够小，且点击在范围内
                    // 优化：放宽速度限制 (0.5)，增加操作流畅度
                    if (cueBall.vel.mag() < 0.5 && Vector.dist(pos, cueBall.pos) < cueBall.r * 3) {
                        this.isDragging = true;
                        // 强制停止白球，确保击球时是静止的
                        cueBall.vel = new Vector(0, 0);
                        this.dragStart = cueBall.pos;
                        this.dragCurrent = pos;
                        document.getElementById('tutorial').style.opacity = '0';
                    }
                };

                const move = (e) => {
                    const pos = getPos(e);
                    if (this.isDragging) {
                        this.dragCurrent = pos;
                    } else {
                        // 悬停反馈：当鼠标在白球可操作范围内时显示手型
                        const cueBall = this.balls.find(b => b.id === 0);
                        if (cueBall && cueBall.vel.mag() < 0.5 && Vector.dist(pos, cueBall.pos) < cueBall.r * 3) {
                            this.canvas.style.cursor = 'pointer';
                        } else {
                            this.canvas.style.cursor = 'crosshair';
                        }
                    }
                };

                const end = (e) => {
                    if (this.isDragging) {
                        const cueBall = this.balls.find(b => b.id === 0);
                        if (cueBall) {
                            // 计算力度向量 (反向)
                            let force = this.dragStart.sub(this.dragCurrent);
                            // 限制最大力度
                            if (force.mag() > 300) force = force.normalize().mult(300);
                            
                            cueBall.vel = force.mult(0.15); // 力度系数
                        }
                        this.isDragging = false;
                    }
                };

                this.canvas.addEventListener('mousedown', start);
                window.addEventListener('mousemove', move); // 允许移出球桌
                window.addEventListener('mouseup', end);
                
                this.canvas.addEventListener('touchstart', start);
                window.addEventListener('touchmove', move); // 允许移出球桌
                window.addEventListener('touchend', end);

                // 键盘快捷键
                window.addEventListener('keydown', (e) => {
                    if (e.key.toLowerCase() === 'r') {
                        this.resetBalls(this.balls.length - 1);
                    }
                });
            }

            update() {
                // 物理更新
                for (let i = this.balls.length - 1; i >= 0; i--) {
                    let b = this.balls[i];
                    b.update(this.friction, this.showTrace);

                    // 进球检测
                    let inPocket = false;
                    // 坡度引力范围
                    const gravityRadius = this.pocketRadius * 1.5;

                    for (let p of this.pockets) {
                        let dist = Vector.dist(b.pos, p);
                        
                        // 坡度引力逻辑
                        if (dist < gravityRadius) {
                            // 计算引力方向
                            let forceDir = p.sub(b.pos).normalize();
                            // 引力大小：越近越大
                            let forceMag = (gravityRadius - dist) / gravityRadius * 0.8;
                            b.vel = b.vel.add(forceDir.mult(forceMag));
                        }

                        if (dist < this.pocketRadius) {
                            // 进球了
                            if (b.id === 0) {
                                // 白球进袋：重置位置，惩罚性停止
                                playPocketSound(); // 白球进袋也播放音效
                                if (this.orientation === 'horizontal') {
                                    b.pos = new Vector(this.tableWidth * 0.25, this.tableHeight / 2);
                                } else {
                                    b.pos = new Vector(this.tableWidth / 2, this.tableHeight * 0.75);
                                }
                                b.vel = new Vector(0, 0);
                                b.trail = [];
                            } else {
                                // 其他球：标记为进球，开始缩放动画
                                if (!b.isPotted) {
                                    b.isPotted = true;
                                    playPocketSound(); // 仅在首次标记为进球时播放一次
                                    this.pottedBalls.push({id: b.id, color: b.color});
                                    this.updatePottedUI();
                                    // 检查游戏结束
                                    this.checkGameOver();
                                }
                            }
                            break;
                        }
                    }
                    if (inPocket) continue;

                    // 边界碰撞 (考虑半径)
                    if (b.pos.x - b.r < 0) {
                        b.pos.x = b.r;
                        b.vel.x = Math.abs(b.vel.x) * this.restitution;
                    } else if (b.pos.x + b.r > this.tableWidth) {
                        b.pos.x = this.tableWidth - b.r;
                        b.vel.x = -Math.abs(b.vel.x) * this.restitution;
                    }
                    if (b.pos.y - b.r < 0) {
                        b.pos.y = b.r;
                        b.vel.y = Math.abs(b.vel.y) * this.restitution;
                    } else if (b.pos.y + b.r > this.tableHeight) {
                        b.pos.y = this.tableHeight - b.r;
                        b.vel.y = -Math.abs(b.vel.y) * this.restitution;
                    }
                }

                // 球球碰撞
                // 迭代多次以解决重叠问题 (Solver Iterations)
                const iterations = 4;
                for (let k = 0; k < iterations; k++) {
                    for (let i = 0; i < this.balls.length; i++) {
                        // 跳过已进球的球
                        if (this.balls[i].isPotted) continue;
                        
                        for (let j = i + 1; j < this.balls.length; j++) {
                            // 跳过已进球的球
                            if (this.balls[j].isPotted) continue;

                            let b1 = this.balls[i];
                            let b2 = this.balls[j];
                            let dist = Vector.dist(b1.pos, b2.pos);
                            
                            // 边缘碰撞检测：距离小于两半径之和
                            if (dist < b1.r + b2.r) {
                                this.resolveCollision(b1, b2);
                            }
                        }
                    }
                }

                // 计算总能量
                let totalE = 0;
                this.balls.forEach(b => {
                    if (!b.isPotted) {
                        totalE += 0.5 * b.mass * Math.pow(b.vel.mag(), 2);
                    }
                });

                // 蓄力时叠加预测动能
                if (this.isDragging && this.dragStart && this.dragCurrent) {
                    const cueBall = this.balls.find(b => b.id === 0);
                    if (cueBall) {
                        let force = this.dragStart.sub(this.dragCurrent);
                        if (force.mag() > 300) force = force.normalize().mult(300);
                        const predictedVel = force.mult(0.15);
                        totalE += 0.5 * cueBall.mass * Math.pow(predictedVel.mag(), 2);
                    }
                }

                document.getElementById('totalEnergy').innerText = (totalE / 10000).toFixed(2) + ' J';
            }

            resolveCollision(b1, b2) {
                let xVelocityDiff = b1.vel.x - b2.vel.x;
                let yVelocityDiff = b1.vel.y - b2.vel.y;

                let xDist = b2.pos.x - b1.pos.x;
                let yDist = b2.pos.y - b1.pos.y;

                // 1. 位置修正 (Position Correction) - 必须执行以防止视觉重叠
                // 即使速度方向是分离的，如果位置重叠了，也需要推开
                let dist = Vector.dist(b1.pos, b2.pos);
                // 防止除以0
                if (dist === 0) {
                    dist = 0.01;
                    b2.pos.x += 0.01;
                }

                let overlap = (b1.r + b2.r - dist);
                if (overlap > 0) {
                    let direction = b2.pos.sub(b1.pos).normalize();
                    // 质量相等，各退一半
                    let correction = direction.mult(overlap / 2);
                    b1.pos = b1.pos.sub(correction);
                    b2.pos = b2.pos.add(correction);
                }

                // 2. 速度冲量 (Impulse)
                // 只有当球正在相互靠近时才计算冲量
                if (xVelocityDiff * xDist + yVelocityDiff * yDist > 0) {
                    // 连心线单位向量 (Normal)
                    const n = b2.pos.sub(b1.pos).normalize();
                    // 切线单位向量 (Tangent)
                    const t = new Vector(-n.y, n.x);

                    // 投影速度
                    const v1n = n.dot(b1.vel);
                    const v1t = t.dot(b1.vel);
                    const v2n = n.dot(b2.vel);
                    const v2t = t.dot(b2.vel);

                    // 碰撞计数：仅当相对速度大于阈值时才计数，防止静止堆叠时的计数抖动
                    if (Math.abs(v1n - v2n) > 0.1) {
                        this.collisionCount++;
                        document.getElementById('collisionCount').innerText = this.collisionCount;
                        playCollisionSound(Math.abs(v1n - v2n));
                    }

                    // 弹性碰撞公式
                    const e = this.restitution;
                    const v1n_new = (v1n * (1 - e) + v2n * (1 + e)) / 2;
                    const v2n_new = (v2n * (1 - e) + v1n * (1 + e)) / 2;

                    // 切向摩擦与旋转
                    // 切向相对速度
                    const vt_rel = v1t - v2t;

                    // 如果有切向相对运动，施加摩擦力
                    let tangentImpulse = 0;
                    if (Math.abs(vt_rel) > 0.01) {
                        const mu = 0.15; // 切向摩擦系数
                        tangentImpulse = vt_rel * mu;
                        
                        // 旋转效应：切向力产生力矩
                        // 简化模型：直接改变角速度
                        const spinFactor = 0.08;
                        b1.angularVel += tangentImpulse * spinFactor;
                        b2.angularVel -= tangentImpulse * spinFactor;
                    }

                    // 合成新速度 (法向弹力 + 切向摩擦)
                    // 切向速度也会因摩擦而改变
                    const v1t_new = v1t - tangentImpulse * 0.5;
                    const v2t_new = v2t + tangentImpulse * 0.5;

                    b1.vel = n.mult(v1n_new).add(t.mult(v1t_new));
                    b2.vel = n.mult(v2n_new).add(t.mult(v2t_new));
                }
            }

            draw() {
                this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
                // 不需要 scale 了，因为 canvas 尺寸就是物理尺寸
                // this.ctx.scale(this.scale, this.scale);

                // 绘制袋口
                this.ctx.fillStyle = '#000000';
                for (let p of this.pockets) {
                    this.ctx.beginPath();
                    this.ctx.arc(p.x, p.y, this.pocketRadius, 0, Math.PI * 2);
                    this.ctx.fill();
                    // 袋口边缘高光
                    this.ctx.strokeStyle = '#333';
                    this.ctx.lineWidth = 2;
                    this.ctx.stroke();
                }

                // 绘制球
                this.balls.forEach(b => b.draw(this.ctx, this.showVectors, this.showTrace));

                // 绘制瞄准线
                if (this.isDragging) {
                    const cueBall = this.balls.find(b => b.id === 0);
                    if (!cueBall) return;
                    
                    // 杆子线条
                    this.ctx.beginPath();
                    this.ctx.moveTo(cueBall.pos.x, cueBall.pos.y);
                    this.ctx.lineTo(this.dragCurrent.x, this.dragCurrent.y);
                    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
                    this.ctx.lineWidth = 4;
                    this.ctx.setLineDash([10, 10]);
                    this.ctx.stroke();
                    this.ctx.setLineDash([]);

                    // 预测线 (反向)
                    let force = this.dragStart.sub(this.dragCurrent);
                    if (force.mag() > 300) force = force.normalize().mult(300);
                    
                    // 1. 基础预测线 (始终显示)
                    let predictEnd = cueBall.pos.add(force.mult(3)); 
                    this.ctx.beginPath();
                    this.ctx.moveTo(cueBall.pos.x, cueBall.pos.y);
                    this.ctx.lineTo(predictEnd.x, predictEnd.y);
                    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
                    this.ctx.lineWidth = 4;
                    this.ctx.stroke();

                    // 2. 高级瞄准辅助线 (开启时显示)
                    if (this.showAimLine && force.mag() > 10) {
                        this.drawAimAssist(cueBall, force.normalize(), force.mag() * 0.15);
                    }

                    // 绘制"球杆"视觉效果
                    let angle = Math.atan2(this.dragCurrent.y - cueBall.pos.y, this.dragCurrent.x - cueBall.pos.x);
                    this.ctx.save();
                    this.ctx.translate(cueBall.pos.x, cueBall.pos.y);
                    this.ctx.rotate(angle);
                    // 杆身
                    this.ctx.fillStyle = '#d97706'; // 木色
                    this.ctx.fillRect(40, -6, 400, 12);
                    // 杆头
                    this.ctx.fillStyle = '#fff';
                    this.ctx.fillRect(30, -6, 10, 12);
                    this.ctx.restore();
                }
            }

            drawAimAssist(cueBall, dir, initialSpeed) {
                // 1. 计算物理极限距离 (模拟摩擦力减速)
                let maxPhysDist = 0;
                let v = initialSpeed;
                // 预计算能滚多远
                while (v > 0.05) {
                    maxPhysDist += v;
                    v *= this.friction;
                }

                // 射线检测
                let targetBall = null;
                let hitPocket = false;
                
                // 步进参数 - 减小步长以提高边缘检测精度
                const step = this.ballRadius * 0.2;
                
                let currentPos = cueBall.pos.add(dir.mult(this.ballRadius + 2));
                let currentDir = new Vector(dir.x, dir.y);
                let travelDist = 0;
                let bounces = 0;
                const maxBounces = 10;

                // 记录路径点
                let pathPoints = [cueBall.pos];

                while (travelDist < maxPhysDist) {
                    // A. 检查是否进袋 (球洞引力捕捉)
                    // 简化处理：如果进入袋口半径范围，视为进袋
                    for (let p of this.pockets) {
                        if (Vector.dist(currentPos, p) < this.pocketRadius) {
                            hitPocket = true;
                            break;
                        }
                    }
                    if (hitPocket) break;

                    // B. 检查是否碰到球
                    for (let b of this.balls) {
                        if (b.id === 0) continue;
                        if (b.isPotted) continue;
                        // 保守判定：使用 1.95 倍半径，避免预测擦边但实际未击中的情况
                        if (Vector.dist(currentPos, b.pos) < this.ballRadius * 1.95) {
                            targetBall = b;
                            break;
                        }
                    }
                    if (targetBall) break;

                    // C. 检查是否碰到墙壁 (精确反弹计算)
                    let hitWall = false;
                    let moveVec = currentDir.mult(step);
                    let nextPos = currentPos.add(moveVec);
                    
                    // 计算各墙面的撞击时间 t (0 到 1 之间)
                    let tMin = 1.0;
                    let wallType = null; // 'x' or 'y'

                    // 左墙 (x = r)
                    if (nextPos.x < this.ballRadius) {
                        let t = (this.ballRadius - currentPos.x) / moveVec.x;
                        if (t >= 0 && t < tMin) { tMin = t; wallType = 'x'; }
                    }
                    // 右墙 (x = w - r)
                    else if (nextPos.x > this.tableWidth - this.ballRadius) {
                        let t = (this.tableWidth - this.ballRadius - currentPos.x) / moveVec.x;
                        if (t >= 0 && t < tMin) { tMin = t; wallType = 'x'; }
                    }

                    // 上墙 (y = r)
                    if (nextPos.y < this.ballRadius) {
                        let t = (this.ballRadius - currentPos.y) / moveVec.y;
                        if (t >= 0 && t < tMin) { tMin = t; wallType = 'y'; }
                    }
                    // 下墙 (y = h - r)
                    else if (nextPos.y > this.tableHeight - this.ballRadius) {
                        let t = (this.tableHeight - this.ballRadius - currentPos.y) / moveVec.y;
                        if (t >= 0 && t < tMin) { tMin = t; wallType = 'y'; }
                    }

                    if (wallType) {
                        // 发生撞墙
                        hitWall = true;
                        
                        // 1. 移动到精确撞击点
                        currentPos = currentPos.add(moveVec.mult(tMin));
                        
                        // 2. 反转方向
                        if (wallType === 'x') currentDir.x *= -1;
                        if (wallType === 'y') currentDir.y *= -1;
                        
                        // 3. 补足剩余步长 (1 - tMin)
                        // 注意：这里简单处理，直接沿新方向移动剩余距离
                        // 严格来说可能在剩余距离内再次撞墙（角落情况），但概率极低可忽略
                        currentPos = currentPos.add(currentDir.mult(step * (1 - tMin)));

                        if (bounces >= maxBounces) break;
                        bounces++;
                        pathPoints.push(new Vector(currentPos.x, currentPos.y));
                    } else {
                        // 未撞墙，正常移动
                        currentPos = nextPos;
                    }

                    travelDist += step;
                }

                // --- 绘制逻辑 ---
                this.ctx.save();
                this.ctx.lineCap = 'round';
                this.ctx.lineJoin = 'round';

                if (targetBall) {
                    // 情况1: 预测击中目标球 -> 高亮显示完整路径
                    
                    // 外发光
                    this.ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
                    this.ctx.shadowBlur = 10;
                    
                    this.ctx.beginPath();
                    this.ctx.moveTo(pathPoints[0].x, pathPoints[0].y);
                    for (let i = 1; i < pathPoints.length; i++) {
                        this.ctx.lineTo(pathPoints[i].x, pathPoints[i].y);
                    }
                    this.ctx.lineTo(currentPos.x, currentPos.y);
                    
                    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
                    this.ctx.lineWidth = 3;
                    this.ctx.setLineDash([8, 6]);
                    this.ctx.stroke();

                    // 绘制幽灵球和分离角
                    this.drawGhostBallAndDirections(targetBall, currentPos, currentDir);

                } else {
                    // 情况2: 未击中目标球 (或进袋/停止) -> 低调显示，只画第一段
                    
                    this.ctx.beginPath();
                    this.ctx.moveTo(pathPoints[0].x, pathPoints[0].y);
                    
                    // 如果有反弹，只画到第一个反弹点；否则画到当前停止点
                    let endPoint = pathPoints.length > 1 ? pathPoints[1] : currentPos;
                    this.ctx.lineTo(endPoint.x, endPoint.y);

                    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)'; // 很淡的颜色
                    this.ctx.lineWidth = 2;
                    this.ctx.setLineDash([4, 4]);
                    this.ctx.stroke();
                }

                this.ctx.restore();
            }

            drawGhostBallAndDirections(targetBall, currentPos, currentDir) {
                const n = targetBall.pos.sub(currentPos).normalize();
                const ghostPos = targetBall.pos.sub(n.mult(this.ballRadius * 2));

                this.ctx.save();
                
                // 幽灵球填充
                this.ctx.beginPath();
                this.ctx.arc(ghostPos.x, ghostPos.y, this.ballRadius, 0, Math.PI*2);
                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
                this.ctx.fill();
                
                // 幽灵球轮廓
                this.ctx.strokeStyle = '#fff';
                this.ctx.lineWidth = 2;
                this.ctx.setLineDash([4, 4]);
                this.ctx.stroke();

                // 目标球预期走向 (红色)
                const impactDir = targetBall.pos.sub(ghostPos).normalize();
                const targetEnd = targetBall.pos.add(impactDir.mult(300));
                
                this.ctx.beginPath();
                this.ctx.moveTo(targetBall.pos.x, targetBall.pos.y);
                this.ctx.lineTo(targetEnd.x, targetEnd.y);
                this.ctx.strokeStyle = '#ef4444';
                this.ctx.lineWidth = 4;
                this.ctx.setLineDash([]);
                this.ctx.stroke();
                this.drawArrowHead(targetEnd, Math.atan2(impactDir.y, impactDir.x), '#ef4444');

                // 白球预期走向 (白色)
                const incidentDir = currentDir.normalize();
                const tangentDir = new Vector(-impactDir.y, impactDir.x);
                let whiteBallDir = tangentDir;
                if (incidentDir.dot(tangentDir) < 0) {
                    whiteBallDir = tangentDir.mult(-1);
                }
                const whiteEnd = ghostPos.add(whiteBallDir.mult(200));

                this.ctx.beginPath();
                this.ctx.moveTo(ghostPos.x, ghostPos.y);
                this.ctx.lineTo(whiteEnd.x, whiteEnd.y);
                this.ctx.strokeStyle = '#fff';
                this.ctx.lineWidth = 3;
                this.ctx.stroke();
                this.drawArrowHead(whiteEnd, Math.atan2(whiteBallDir.y, whiteBallDir.x), '#fff');

                this.ctx.restore();
            }

            drawArrowHead(pos, angle, color) {
                this.ctx.save();
                this.ctx.translate(pos.x, pos.y);
                this.ctx.rotate(angle);
                this.ctx.fillStyle = color;
                this.ctx.beginPath();
                this.ctx.moveTo(0, 0);
                this.ctx.lineTo(-12, -6);
                this.ctx.lineTo(-12, 6);
                this.ctx.closePath();
                this.ctx.fill();
                this.ctx.restore();
            }

            loop() {
                this.update();
                this.draw();
                requestAnimationFrame(() => this.loop());
            }

            // UI 控制接口
            updateFriction(val) {
                this.friction = parseFloat(val);
                document.getElementById('frictionVal').innerText = this.friction.toFixed(3);
            }
            
            updateRestitution(val) {
                this.restitution = parseFloat(val);
                document.getElementById('restitutionVal').innerText = this.restitution.toFixed(2);
            }

            setTheme(index) {
                const theme = this.themes[index];
                if (!theme) return;

                // 更新 DOM 样式
                document.getElementById('tableFelt').style.backgroundColor = theme.table;
                document.getElementById('tableContainer').style.borderColor = theme.wood;
                document.getElementById('gameMain').style.backgroundColor = theme.body;
                document.body.style.backgroundColor = theme.body;

                // 更新按钮状态
                const btns = document.querySelectorAll('.theme-btn');
                btns.forEach((btn, i) => {
                    if (i === index) {
                        btn.classList.add('border-white', 'ring-2', 'ring-emerald-500', 'shadow-lg', 'transform', 'scale-110');
                        btn.classList.remove('border-transparent', 'hover:border-white/50');
                    } else {
                        btn.classList.remove('border-white', 'ring-2', 'ring-emerald-500', 'shadow-lg', 'transform', 'scale-110');
                        btn.classList.add('border-transparent', 'hover:border-white/50');
                    }
                });
            }

            toggleVectors(checked) {
                this.showVectors = checked;
            }

            toggleTrace(checked) {
                this.showTrace = checked;
                if (!checked) {
                    this.balls.forEach(b => b.trail = []);
                }
            }

            toggleAimLine(checked) {
                this.showAimLine = checked;
            }

            toggleSound(checked) {
                soundEnabled = checked;
                if (checked && audioCtx.state === 'suspended') {
                    audioCtx.resume();
                }
            }
        }

        // 启动游戏
        window.game = new Game();
        window.game.loop();

        // 按钮样式激活逻辑
        const btns = document.querySelectorAll('.ball-btn');
        btns.forEach(btn => {
            btn.addEventListener('click', function() {
                btns.forEach(b => {
                    b.classList.remove('bg-emerald-600', 'text-white', 'border-emerald-500', 'shadow-[0_0_15px_rgba(16,185,129,0.3)]');
                    b.classList.add('bg-gray-700', 'border-gray-600');
                });
                this.classList.remove('bg-gray-700', 'border-gray-600');
                this.classList.add('bg-emerald-600', 'text-white', 'border-emerald-500', 'shadow-[0_0_15px_rgba(16,185,129,0.3)]');
            });
        });

        // 移动端菜单逻辑
        const menuToggle = document.getElementById('menuToggle');
        const menuClose = document.getElementById('menuClose');
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('overlay');

        function toggleMenu() {
            const isOpen = !sidebar.classList.contains('-translate-x-full');
            if (isOpen) {
                sidebar.classList.add('-translate-x-full');
                overlay.classList.add('opacity-0');
                setTimeout(() => overlay.classList.add('hidden'), 300);
            } else {
                overlay.classList.remove('hidden');
                // 强制重绘
                overlay.offsetHeight;
                overlay.classList.remove('opacity-0');
                sidebar.classList.remove('-translate-x-full');
            }
        }

        if (menuToggle) {
            menuToggle.addEventListener('click', toggleMenu);
            menuClose.addEventListener('click', toggleMenu);
            overlay.addEventListener('click', toggleMenu);
        }

        // 初始化默认主题
        // game.setTheme(0); // 已经在HTML中默认设置了样式，这里不需要强制调用，或者可以在 init 中调用
