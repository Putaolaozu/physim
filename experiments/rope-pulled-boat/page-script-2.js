// 音频控制
        const audioBtn = document.getElementById('audioBtn');
        const bgAudio = document.getElementById('bgAudio');
        const audioIcon = document.getElementById('audioIcon');
        audioBtn.addEventListener('click', () => {
            if (bgAudio.paused) {
                bgAudio.play();
                audioIcon.innerText = '⏸';
                audioBtn.querySelector('span:last-child').innerText = '暂停讲解';
            } else {
                bgAudio.pause();
                audioIcon.innerText = '▶';
                audioBtn.querySelector('span:last-child').innerText = '播放讲解';
            }
        });

        let boatX;
        let pulleyX = 200;
        let pulleyY;
        let waterLevel;
        let isPlaying = false;
        let mode = 'boat_const'; 
        let baseSpeed = 2;
        let history = []; // 运动轨迹
        
        // DOM
        const heightSlider = document.getElementById('heightSlider');
        const speedSlider = document.getElementById('speedSlider');
        const timeSlider = document.getElementById('timeSlider');
        const heightVal = document.getElementById('heightVal');
        const speedVal = document.getElementById('speedVal');
        const speedLabel = document.getElementById('speedLabel');
        const thetaDisplay = document.getElementById('thetaDisplay');
        const vRopeDisplay = document.getElementById('vRopeDisplay');
        const vBoatDisplay = document.getElementById('vBoatDisplay');
        const floatTheta = document.getElementById('floatTheta');
        const floatVBoat = document.getElementById('floatVBoat');
        const playBtn = document.getElementById('playBtn');
        const resetBtn = document.getElementById('resetBtn');
        const modeBoatBtn = document.getElementById('modeBoat');
        const modeRopeBtn = document.getElementById('modeRope');

        function setup() {
            const container = document.getElementById('canvas-container');
            const canvas = createCanvas(container.clientWidth, container.clientHeight, WEBGL);
            canvas.parent('canvas-container');
            
            waterLevel = 150; 
            pulleyY = waterLevel - parseInt(heightSlider.value);
            resetSimulation();
        }

        function windowResized() {
            const container = document.getElementById('canvas-container');
            resizeCanvas(container.clientWidth, container.clientHeight);
        }

        function draw() {
            background(5, 5, 8);
            
            // 调整视角 (3D 效果)
            orbitControl();
            rotateX(-0.1);
            rotateY(0.2);
            translate(-width/4, 0, 0);

            if (isPlaying) {
                updatePhysics();
            }
            
            drawEnvironment();
            drawTrajectory();
            drawBoatAndRope();
            drawVectorSystem();
            updateUI();
        }

        function updatePhysics() {
            let h = waterLevel - pulleyY;
            let dx = boatX - pulleyX;
            let theta = Math.atan2(h, dx);
            
            if (dx <= 30) {
                isPlaying = false;
                updatePlayButton();
                return;
            }

            let vBoat;
            if (mode === 'boat_const') {
                vBoat = baseSpeed;
            } else {
                vBoat = baseSpeed / Math.cos(theta);
            }
            
            boatX -= vBoat;
            
            // 记录轨迹
            if (frameCount % 2 === 0) {
                history.push({x: boatX, y: waterLevel, z: 0});
                if (history.length > 100) history.shift();
            }

            // 同步时间轴滑块 (简化模拟)
            timeSlider.value = map(boatX, width, pulleyX + 30, 0, 1000);
        }

        function drawEnvironment() {
            // 绘制网格底座 (水面感)
            push();
            translate(width/2, waterLevel + 2, 0);
            rotateX(HALF_PI);
            stroke(0, 243, 255, 30);
            noFill();
            for(let i = -1000; i <= 1000; i += 50) {
                line(i, -1000, i, 1000);
                line(-1000, i, 1000, i);
            }
            pop();

            // 岸边
            push();
            translate(pulleyX/2, waterLevel + 50, 0);
            fill(20, 20, 30);
            stroke(0, 243, 255, 50);
            box(pulleyX, 100, 400);
            pop();

            // 滑轮支架
            push();
            translate(pulleyX, (pulleyY + waterLevel)/2, 0);
            fill(40);
            box(10, waterLevel - pulleyY, 10);
            pop();

            // 滑轮
            push();
            translate(pulleyX, pulleyY, 0);
            rotateY(HALF_PI);
            fill(0, 243, 255);
            specularMaterial(250);
            torus(15, 3);
            pop();
        }

        function drawTrajectory() {
            noFill();
            stroke(0, 243, 255, 150);
            strokeWeight(2);
            beginShape();
            for (let p of history) {
                vertex(p.x, p.y, p.z);
            }
            endShape();
        }

        function drawBoatAndRope() {
            // 绳子 (发光蓝)
            stroke(0, 243, 255);
            strokeWeight(2);
            line(pulleyX, pulleyY, 0, boatX, waterLevel, 0);

            // 船 (赛博风格几何体)
            push();
            translate(boatX, waterLevel, 0);
            fill(255, 0, 255, 180);
            stroke(255, 255, 255);
            // 船身
            beginShape();
            vertex(-30, 0, -15);
            vertex(30, 0, -15);
            vertex(20, 15, -10);
            vertex(-20, 15, -10);
            endShape(CLOSE);
            beginShape();
            vertex(-30, 0, 15);
            vertex(30, 0, 15);
            vertex(20, 15, 10);
            vertex(-20, 15, 10);
            endShape(CLOSE);
            // 侧面连接
            line(-30, 0, -15, -30, 0, 15);
            line(30, 0, -15, 30, 0, 15);
            pop();
        }

        function drawVectorSystem() {
            let h = waterLevel - pulleyY;
            let dx = boatX - pulleyX;
            let theta = Math.atan2(h, dx);
            
            let vBoatMag, vRopeMag, vPerpMag;
            let visualScale = 30;
            
            if (mode === 'boat_const') {
                vBoatMag = baseSpeed * visualScale;
                vRopeMag = vBoatMag * Math.cos(theta);
                vPerpMag = vBoatMag * Math.sin(theta);
            } else {
                vRopeMag = baseSpeed * visualScale;
                vBoatMag = vRopeMag / Math.cos(theta);
                vPerpMag = vBoatMag * Math.sin(theta);
            }

            push();
            translate(boatX, waterLevel, 20); // 稍微偏移 z 轴防止重叠

            // 1. 合速度 vBoat (水平向左) - 玫红
            drawCyberArrow(0, 0, -vBoatMag, 0, '#FF0055', 4);
            
            // 2. 分速度 vRope (沿绳方向) - 亮绿
            let rx = -Math.cos(theta) * vRopeMag;
            let ry = -Math.sin(theta) * vRopeMag;
            drawCyberArrow(0, 0, rx, ry, '#00FF41', 3);
            
            // 3. 分速度 vPerp (垂直绳方向) - 亮蓝
            let px = -Math.sin(theta) * vPerpMag;
            let py = Math.cos(theta) * vPerpMag;
            drawCyberArrow(0, 0, px, py, '#00F3FF', 3);
            
            // 辅助虚线
            stroke(255, 255, 255, 50);
            strokeWeight(1);
            line(rx, ry, -vBoatMag, 0);
            line(px, py, -vBoatMag, 0);
            
            pop();
        }

        function drawCyberArrow(x, y, dx, dy, col, weight) {
            stroke(col);
            strokeWeight(weight);
            line(x, y, dx, dy);
            push();
            translate(dx, dy);
            rotate(Math.atan2(dy, dx));
            fill(col);
            noStroke();
            triangle(0, 0, -8, 4, -8, -4);
            pop();
        }

        function updateUI() {
            let h = waterLevel - pulleyY;
            let dx = boatX - pulleyX;
            let theta = Math.atan2(h, dx);
            let thetaDeg = (theta * 180 / Math.PI).toFixed(1);
            
            let vBoatReal, vRopeReal;
            if (mode === 'boat_const') {
                vBoatReal = baseSpeed;
                vRopeReal = vBoatReal * Math.cos(theta);
            } else {
                vRopeReal = baseSpeed;
                vBoatReal = vRopeReal / Math.cos(theta);
            }

            thetaDisplay.innerText = thetaDeg + "&deg;";
            vRopeDisplay.innerText = vRopeReal.toFixed(2);
            vBoatDisplay.innerText = vBoatReal.toFixed(2);
            floatTheta.innerText = thetaDeg + "&deg;";
            floatVBoat.innerText = vBoatReal.toFixed(2) + " m/s";
        }

        function resetSimulation() {
            boatX = width * 0.8;
            history = [];
            isPlaying = false;
            updatePlayButton();
        }

        function updatePlayButton() {
            const icon = document.getElementById('playIcon');
            const text = document.getElementById('playText');
            if (isPlaying) {
                icon.innerText = '⏸';
                text.innerText = '暂停模拟';
                playBtn.classList.replace('bg-white', 'bg-cyber-pink');
                playBtn.classList.replace('text-black', 'text-white');
            } else {
                icon.innerText = '▶';
                text.innerText = '执行模拟';
                playBtn.classList.replace('bg-cyber-pink', 'bg-white');
                playBtn.classList.replace('text-white', 'text-black');
            }
        }

        // 事件
        playBtn.addEventListener('click', () => {
            isPlaying = !isPlaying;
            updatePlayButton();
        });

        resetBtn.addEventListener('click', resetSimulation);

        heightSlider.addEventListener('input', (e) => {
            pulleyY = waterLevel - parseInt(e.target.value);
            heightVal.innerText = e.target.value + "m";
        });

        speedSlider.addEventListener('input', (e) => {
            baseSpeed = parseFloat(e.target.value);
            speedVal.innerText = baseSpeed.toFixed(1) + " m/s";
        });

        timeSlider.addEventListener('input', (e) => {
            isPlaying = false;
            updatePlayButton();
            boatX = map(e.target.value, 0, 1000, width, pulleyX + 30);
        });

        modeBoatBtn.addEventListener('click', () => {
            mode = 'boat_const';
            modeBoatBtn.className = "py-2 text-xs font-bold border border-cyber-blue bg-cyber-blue/20 text-cyber-blue rounded transition-all";
            modeRopeBtn.className = "py-2 text-xs font-bold border border-white/10 text-gray-500 rounded hover:border-white/30 transition-all";
            speedLabel.innerText = "船速 (v)";
            resetSimulation();
        });

        modeRopeBtn.addEventListener('click', () => {
            mode = 'rope_const';
            modeRopeBtn.className = "py-2 text-xs font-bold border border-cyber-blue bg-cyber-blue/20 text-cyber-blue rounded transition-all";
            modeBoatBtn.className = "py-2 text-xs font-bold border border-white/10 text-gray-500 rounded hover:border-white/30 transition-all";
            speedLabel.innerText = "绳速 (v)";
            resetSimulation();
        });

        // 点击画布暂停
        document.getElementById('canvas-container').addEventListener('mousedown', () => {
            isPlaying = false;
            updatePlayButton();
        });
