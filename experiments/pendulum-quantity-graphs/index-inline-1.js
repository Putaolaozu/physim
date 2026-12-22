// --- 物理引擎 ---
        class Pendulum {
            constructor(L, g, theta0) {
                this.L = L;
                this.g = g;
                this.m = 1.0;
                this.theta = theta0 * Math.PI / 180;
                this.omega = 0;
                this.t = 0;
                this.initialTheta = this.theta;
            }

            update(dt) {
                // 使用半隐式欧拉法
                const alpha = -(this.g / this.L) * Math.sin(this.theta);
                this.omega += alpha * dt;
                this.theta += this.omega * dt;
                this.t += dt;
            }

            reset(theta0) {
                this.theta = theta0 * Math.PI / 180;
                this.omega = 0;
                this.t = 0;
                this.initialTheta = this.theta;
            }

            getState() {
                const v = this.L * this.omega;
                const h = this.L * (1 - Math.cos(this.theta));
                const Ek = 0.5 * this.m * v * v;
                const Ep = this.m * this.g * h;
                const Fn = this.m * v * v / this.L;
                return { t: this.t, theta: this.theta, v, Ek, Ep, E: Ek + Ep, Fn };
            }
        }

        // --- 简易实时图表类 ---
        class RealTimeChart {
            constructor(canvasId, colors, labels, forceZeroMin = false, isSymmetric = false) {
                this.canvas = document.getElementById(canvasId);
                this.ctx = this.canvas.getContext('2d');
                this.colors = Array.isArray(colors) ? colors : [colors];
                this.labels = labels; // {x: "t (s)", y: "v (m/s)"}
                this.forceZeroMin = forceZeroMin;
                this.isSymmetric = isSymmetric; // 是否强制对称（用于正余弦图像）
                this.data = this.colors.map(() => []);
                this.maxPoints = 500;
                this.padding = { top: 20, right: 20, bottom: 30, left: 45 };
                this.resize();
                window.addEventListener('resize', () => this.resize());
            }

            resize() {
                const rect = this.canvas.parentElement.getBoundingClientRect();
                this.canvas.width = rect.width * window.devicePixelRatio;
                this.canvas.height = rect.height * window.devicePixelRatio;
                this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
                this.width = rect.width;
                this.height = rect.height;
            }

            push(values) {
                const vals = Array.isArray(values) ? values : [values];
                vals.forEach((v, i) => {
                    this.data[i].push(v);
                    if (this.data[i].length > this.maxPoints) this.data[i].shift();
                });
            }

            reset() {
                this.data = this.colors.map(() => []);
            }

            draw() {
                const ctx = this.ctx;
                const w = this.width;
                const h = this.height;
                const p = this.padding;
                ctx.clearRect(0, 0, w, h);

                const graphW = w - p.left - p.right;
                const graphH = h - p.top - p.bottom;

                // 绘制坐标轴
                ctx.strokeStyle = '#4B5563';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(p.left, p.top);
                ctx.lineTo(p.left, h - p.bottom);
                ctx.lineTo(w - p.right, h - p.bottom);
                ctx.stroke();

                // 绘制轴标签
                ctx.fillStyle = '#9CA3AF';
                ctx.font = '10px sans-serif';
                ctx.textAlign = 'right';
                ctx.fillText(this.labels.y, p.left - 5, p.top + 5);
                ctx.textAlign = 'right';
                ctx.fillText(this.labels.x, w - p.right, h - p.bottom + 15);

                if (this.data[0].length < 2) return;

                // 计算 Y 轴范围
                let min = Infinity, max = -Infinity;
                this.data.forEach(line => {
                    line.forEach(v => {
                        if (v < min) min = v;
                        if (v > max) max = v;
                    });
                });

                if (this.isSymmetric) {
                    const absMax = Math.max(Math.abs(min), Math.abs(max));
                    max = absMax;
                    min = -absMax;
                } else if (this.forceZeroMin) {
                    min = 0;
                }

                let range = max - min;
                if (range === 0) range = 1;
                
                // 增加一点边距
                if (!this.forceZeroMin && !this.isSymmetric) {
                    min -= range * 0.1;
                }
                max += range * 0.1;
                range = max - min;

                // 绘制 0 刻度线（如果是对称图像）
                if (this.isSymmetric) {
                    const y0 = p.top + graphH - ((0 - min) / range) * graphH;
                    ctx.strokeStyle = '#374151';
                    ctx.setLineDash([5, 5]);
                    ctx.beginPath();
                    ctx.moveTo(p.left, y0);
                    ctx.lineTo(w - p.right, y0);
                    ctx.stroke();
                    ctx.setLineDash([]);
                }

                // 绘制曲线
                ctx.save();
                ctx.beginPath();
                ctx.rect(p.left, p.top, graphW, graphH);
                ctx.clip();

                this.data.forEach((line, idx) => {
                    ctx.strokeStyle = this.colors[idx];
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    line.forEach((v, i) => {
                        const x = p.left + (i / (this.maxPoints - 1)) * graphW;
                        const y = p.top + graphH - ((v - min) / range) * graphH;
                        if (i === 0) ctx.moveTo(x, y);
                        else ctx.lineTo(x, y);
                    });
                    ctx.stroke();
                });
                ctx.restore();
            }
        }

        // --- 主逻辑 ---
        const state = {
            isPlaying: false,
            isVoicePlaying: false,
            L: 1.0,
            g: 9.8,
            theta0: 5.0,
            speed: 1.0
        };

        const pendulum = new Pendulum(state.L, state.g, state.theta0);
        const charts = {
            v: new RealTimeChart('chart-velocity', '#3B82F6', {x: "t", y: "v (m/s)"}, false, true),
            energy: new RealTimeChart('chart-energy', ['#10B981', '#EF4444', '#1F2937'], {x: "t", y: "E (J)"}, true),
            force: new RealTimeChart('chart-force', '#F97316', {x: "t", y: "Fn (N)"}, true),
            theta: new RealTimeChart('chart-theta', '#8B5CF6', {x: "t", y: "θ (rad)"}, false, true)
        };

        const els = {
            btnPlay: document.getElementById('btn-play'),
            btnReset: document.getElementById('btn-reset'),
            btnVoice: document.getElementById('btn-voice'),
            inpL: document.getElementById('inp-length'),
            inpg: document.getElementById('inp-gravity'),
            inpTheta: document.getElementById('inp-angle'),
            valL: document.getElementById('val-length'),
            valg: document.getElementById('val-gravity'),
            valTheta: document.getElementById('val-angle'),
            dataPeriod: document.getElementById('data-period'),
            dataAngle: document.getElementById('data-angle'),
            dataVel: document.getElementById('data-velocity'),
            canvas: document.getElementById('pendulum-canvas'),
            selSpeed: document.getElementById('sel-speed')
        };

        const ctx = els.canvas.getContext('2d');

        function updateParams() {
            state.L = parseFloat(els.inpL.value);
            state.g = parseFloat(els.inpg.value);
            state.theta0 = parseFloat(els.inpTheta.value);
            els.valL.textContent = state.L.toFixed(2) + ' m';
            els.valg.textContent = state.g.toFixed(1) + ' m/s²';
            els.valTheta.textContent = state.theta0.toFixed(1) + '°';
            
            const T = 2 * Math.PI * Math.sqrt(state.L / state.g);
            els.dataPeriod.textContent = T.toFixed(2) + 's';
            
            pendulum.L = state.L;
            pendulum.g = state.g;
        }

        els.inpL.addEventListener('input', updateParams);
        els.inpg.addEventListener('input', updateParams);
        els.inpTheta.addEventListener('input', () => {
            updateParams();
            reset();
        });

        els.selSpeed.addEventListener('change', (e) => {
            state.speed = parseFloat(e.target.value);
        });

        els.btnPlay.addEventListener('click', () => {
            state.isPlaying = !state.isPlaying;
            els.btnPlay.innerHTML = state.isPlaying ? 
                `<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg><span>暂停</span>` : 
                `<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg><span>开始</span>`;
        });

        els.btnVoice.addEventListener('click', () => {
            const audio = document.getElementById('audio-narration');
            state.isVoicePlaying = !state.isVoicePlaying;
            if (state.isVoicePlaying) {
                audio.play().catch(e => console.log("Audio play blocked"));
                els.btnVoice.classList.add('bg-blue-600', 'text-white');
                els.btnVoice.classList.remove('bg-gray-800', 'text-blue-400');
            } else {
                audio.pause();
                els.btnVoice.classList.remove('bg-blue-600', 'text-white');
                els.btnVoice.classList.add('bg-gray-800', 'text-blue-400');
            }
        });

        els.btnReset.addEventListener('click', () => {
            const audio = document.getElementById('audio-narration');
            audio.pause();
            audio.currentTime = 0;
            state.isVoicePlaying = false;
            els.btnVoice.classList.remove('bg-blue-600', 'text-white');
            els.btnVoice.classList.add('bg-gray-800', 'text-blue-400');
            reset();
        });

        function reset() {
            state.isPlaying = false;
            els.btnPlay.innerHTML = `<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg><span>开始</span>`;
            pendulum.reset(state.theta0);
            Object.values(charts).forEach(c => c.reset());
        }

        function draw() {
            const w = els.canvas.width / window.devicePixelRatio;
            const h = els.canvas.height / window.devicePixelRatio;
            ctx.clearRect(0, 0, w, h);

            const cx = w / 2;
            const cy = 50;
            const scale = (h - 100) / 10; // 假设最大显示10m
            const px = cx + Math.sin(pendulum.theta) * pendulum.L * scale;
            const py = cy + Math.cos(pendulum.theta) * pendulum.L * scale;

            // 摆线
            ctx.strokeStyle = '#9CA3AF';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(px, py);
            ctx.stroke();

            // 摆球
            ctx.fillStyle = '#FF0000';
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#FF0000';
            ctx.beginPath();
            ctx.arc(px, py, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;

            // 悬点
            ctx.fillStyle = '#E5E7EB';
            ctx.beginPath();
            ctx.arc(cx, cy, 4, 0, Math.PI * 2);
            ctx.fill();
        }

        let lastT = 0;
        function loop(t) {
            const dt = Math.min((t - lastT) / 1000, 0.01) * state.speed;
            lastT = t;

            if (state.isPlaying) {
                const steps = 40;
                for (let i = 0; i < steps; i++) pendulum.update(dt / steps);
                
                const s = pendulum.getState();
                charts.v.push(s.v);
                charts.energy.push([s.Ep, s.Ek, s.E]);
                charts.force.push(s.Fn);
                charts.theta.push(s.theta);

                els.dataAngle.textContent = (s.theta * 180 / Math.PI).toFixed(1) + '°';
                els.dataVel.textContent = s.v.toFixed(2) + ' m/s';
            }

            draw();
            Object.values(charts).forEach(c => c.draw());
            requestAnimationFrame(loop);
        }

        function init() {
            const resize = () => {
                const container = document.getElementById('anim-container');
                els.canvas.width = container.clientWidth * window.devicePixelRatio;
                els.canvas.height = container.clientHeight * window.devicePixelRatio;
                ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
            };
            window.addEventListener('resize', resize);
            resize();
            updateParams();
            requestAnimationFrame(loop);
        }

        init();
