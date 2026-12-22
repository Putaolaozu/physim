// 物理引擎参数
        let g = 9.8;
        let initialH = 10;
        let currentH = 10;
        let velocity = 0;
        let time = 0;
        let isRunning = false;
        let animationId = null;
        let startTime = null;

        // DOM 元素
        const ball = document.getElementById('ball');
        const container = document.getElementById('simulation-container');
        const dragHandle = document.getElementById('drag-handle');
        const gSlider = document.getElementById('g-slider');
        const hSlider = document.getElementById('h-slider');
        const gDisplay = document.getElementById('g-value');
        const hDisplay = document.getElementById('h-value');
        const timeDisplay = document.getElementById('display-time');
        const velocityDisplay = document.getElementById('display-velocity');
        const heightDisplay = document.getElementById('display-height');
        const startBtn = document.getElementById('start-btn');
        const resetBtn = document.getElementById('reset-btn');
        const summaryPanel = document.getElementById('summary-panel');

        // 图表初始化
        const ctx = document.getElementById('heightChart').getContext('2d');
        const heightChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: '高度 (m)',
                    data: [],
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { display: true, title: { display: true, text: '时间 (s)', color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                    y: { min: 0, max: 20, title: { display: true, text: '高度 (m)', color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
                },
                plugins: { legend: { display: false } }
            }
        });

        // 坐标转换：物理高度(0-20m) -> 像素(containerHeight - 0)
        function updateBallPosition(h) {
            const containerHeight = container.clientHeight;
            const pixelY = containerHeight - (h / 20 * containerHeight) - 30; // 30是球的高度
            ball.style.top = `${pixelY}px`;
            dragHandle.style.top = `${pixelY - 5}px`;
        }

        // 初始化刻度线
        function initGrid() {
            const grid = document.getElementById('grid-lines');
            grid.innerHTML = '';
            for (let i = 0; i <= 20; i += 2) {
                const line = document.createElement('div');
                line.className = 'height-line';
                const pos = container.clientHeight - (i / 20 * container.clientHeight);
                line.style.top = `${pos}px`;
                const label = document.createElement('span');
                label.className = 'height-label';
                label.style.top = `${pos - 15}px`;
                label.innerText = `${i}m`;
                grid.appendChild(line);
                grid.appendChild(label);
            }
        }

        // 仿真循环
        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            const elapsed = (timestamp - startTime) / 1000;
            
            // 物理计算
            time = elapsed;
            const dropDist = 0.5 * g * time * time;
            currentH = initialH - dropDist;
            velocity = g * time;

            if (currentH <= 0) {
                currentH = 0;
                velocity = Math.sqrt(2 * g * initialH);
                isRunning = false;
                cancelAnimationFrame(animationId);
                updateUI();
                return;
            }

            updateUI();
            animationId = requestAnimationFrame(step);
        }

        function updateUI() {
            updateBallPosition(currentH);
            heightDisplay.innerText = currentH.toFixed(2);
            velocityDisplay.innerText = velocity.toFixed(2);
            timeDisplay.innerText = time.toFixed(2);

            // 更新图表
            if (isRunning) {
                heightChart.data.labels.push(time.toFixed(1));
                heightChart.data.datasets[0].data.push(currentH);
                if (heightChart.data.labels.length > 50) {
                    heightChart.data.labels.shift();
                    heightChart.data.datasets[0].data.shift();
                }
                heightChart.update('none');

                // 更新速度条
                const bar = document.createElement('div');
                bar.className = 'w-1 bg-green-500/50 rounded-t';
                bar.style.height = `${(velocity / 20) * 100}%`;
                const container = document.getElementById('velocity-bar-container');
                container.appendChild(bar);
                if (container.children.length > 40) container.removeChild(container.firstChild);
            }
        }

        // 事件监听
        startBtn.addEventListener('click', () => {
            if (isRunning) return;
            isRunning = true;
            startTime = null;
            heightChart.data.labels = [];
            heightChart.data.datasets[0].data = [];
            document.getElementById('velocity-bar-container').innerHTML = '';
            animationId = requestAnimationFrame(step);
            startBtn.innerText = "正在下落...";
            startBtn.classList.add('opacity-50');
        });

        resetBtn.addEventListener('click', () => {
            isRunning = false;
            cancelAnimationFrame(animationId);
            currentH = initialH;
            velocity = 0;
            time = 0;
            updateUI();
            startBtn.innerText = "开始实验";
            startBtn.classList.remove('opacity-50');
        });

        gSlider.addEventListener('input', (e) => {
            g = parseFloat(e.target.value);
            gDisplay.innerText = g.toFixed(1);
        });

        hSlider.addEventListener('input', (e) => {
            initialH = parseFloat(e.target.value);
            currentH = initialH;
            hDisplay.innerText = initialH.toFixed(1);
            updateBallPosition(currentH);
        });

        // 拖拽逻辑
        let isDragging = false;
        dragHandle.addEventListener('mousedown', () => isDragging = true);
        window.addEventListener('mousemove', (e) => {
            if (!isDragging || isRunning) return;
            const rect = container.getBoundingClientRect();
            let y = e.clientY - rect.top;
            y = Math.max(0, Math.min(y, container.clientHeight));
            initialH = 20 * (1 - y / container.clientHeight);
            currentH = initialH;
            hSlider.value = initialH;
            hDisplay.innerText = initialH.toFixed(1);
            updateBallPosition(currentH);
        });
        window.addEventListener('mouseup', () => isDragging = false);

        // 闯关挑战逻辑
        const challenges = [
            { q: "在地球上(g=9.8)，从20m高处落下，落地时间约为多少秒？", a: ["1.43s", "2.02s", "2.86s", "4.08s"], correct: 1 },
            { q: "如果重力加速度减半，下落相同高度所需的时间将变为原来的多少倍？", a: ["0.5倍", "1.41倍", "2倍", "4倍"], correct: 1 },
            { q: "自由落体运动的初速度是多少？", a: ["9.8m/s", "1m/s", "0m/s", "取决于质量"], correct: 2 },
            { q: "在月球上(g=1.6)，从5m高处落下的落地速度约为？", a: ["2m/s", "4m/s", "8m/s", "16m/s"], correct: 1 },
            { q: "下落2秒后，物体的速度是下落1秒后速度的几倍？", a: ["2倍", "4倍", "1.41倍", "不变"], correct: 0 },
            { q: "下落2秒后的位移是下落1秒后位移的几倍？", a: ["2倍", "4倍", "1.41倍", "8倍"], correct: 1 },
            { q: "两个质量不同的球从同一高度同时自由落下，哪个先落地？", a: ["重的", "轻的", "同时", "取决于形状"], correct: 2 },
            { q: "自由落体运动的轨迹是？", a: ["抛物线", "直线", "圆弧", "不规则"], correct: 1 },
            { q: "公式 h = 1/2 gt&sup2; 中，h与t的关系是？", a: ["正比", "反比", "与t的平方成正比", "无关"], correct: 2 },
            { q: "如果g=10，下落3秒后的速度是？", a: ["10m/s", "20m/s", "30m/s", "45m/s"], correct: 2 }
        ];
        let currentChallengeIdx = 0;

        document.getElementById('challenge-btn').addEventListener('click', () => {
            document.getElementById('challenge-ui').style.display = 'flex';
            loadChallenge();
        });

        document.getElementById('close-challenge').addEventListener('click', () => {
            document.getElementById('challenge-ui').style.display = 'none';
        });

        function loadChallenge() {
            const c = challenges[currentChallengeIdx];
            document.getElementById('challenge-title').innerText = `挑战 ${currentChallengeIdx + 1}/10`;
            document.getElementById('challenge-question').innerText = c.q;
            const optionsContainer = document.getElementById('challenge-options');
            optionsContainer.innerHTML = '';
            c.a.forEach((opt, i) => {
                const btn = document.createElement('button');
                btn.className = 'p-3 bg-slate-700 hover:bg-blue-600 rounded-lg transition text-sm';
                btn.innerText = opt;
                btn.onclick = () => checkAnswer(i);
                optionsContainer.appendChild(btn);
            });
        }

        function checkAnswer(idx) {
            const feedback = document.getElementById('challenge-feedback');
            feedback.classList.remove('hidden', 'bg-green-600', 'bg-red-600');
            if (idx === challenges[currentChallengeIdx].correct) {
                feedback.innerText = "✅ 回答正确！";
                feedback.classList.add('bg-green-600');
                setTimeout(() => {
                    currentChallengeIdx++;
                    if (currentChallengeIdx < challenges.length) {
                        loadChallenge();
                        feedback.classList.add('hidden');
                    } else {
                        document.getElementById('challenge-question').innerText = "🎉 恭喜完成所有挑战！";
                        document.getElementById('challenge-options').innerHTML = '<button onclick="location.reload()" class="w-full p-3 bg-blue-600 rounded-lg">重新开始</button>';
                    }
                }, 1000);
            } else {
                feedback.innerText = "❌ 再试一次吧！";
                feedback.classList.add('bg-red-600');
            }
        }

        // 规律总结面板控制
        document.getElementById('show-summary').addEventListener('click', () => summaryPanel.classList.add('active'));
        document.getElementById('close-summary').addEventListener('click', () => summaryPanel.classList.remove('active'));
        
        // 音频控制
        document.getElementById('play-audio').addEventListener('click', () => {
            const audio = document.getElementById('bg-audio');
            if (audio.paused) audio.play();
            else audio.pause();
        });

        // 初始化
        window.onload = () => {
            initGrid();
            updateBallPosition(initialH);
        };
        window.onresize = initGrid;
