(function () {
'use strict';

        // --- 初始化 Three.js 场景 ---
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0f172a);

        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(8, 6, 10);

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        document.getElementById('canvas-container').appendChild(renderer.domElement);

        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        // --- 光照 ---
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
        scene.add(ambientLight);
        const pointLight = new THREE.PointLight(0xffffff, 1);
        pointLight.position.set(10, 10, 10);
        scene.add(pointLight);

        // --- 辅助元素：坐标轴 ---
        const axesHelper = new THREE.AxesHelper(15);
        scene.add(axesHelper);

        // 坐标轴标签
        function createLabel(text, pos, color) {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = 128;
            canvas.height = 64;
            ctx.fillStyle = color;
            ctx.font = 'Bold 40px Arial';
            ctx.fillText(text, 10, 45);
            const texture = new THREE.CanvasTexture(canvas);
            const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
            const sprite = new THREE.Sprite(spriteMaterial);
            sprite.position.copy(pos);
            sprite.scale.set(1.5, 0.75, 1);
            scene.add(sprite);
        }
        createLabel('E (x)', new THREE.Vector3(5.5, 0, 0), '#60a5fa');
        createLabel('B (y)', new THREE.Vector3(0, 5.5, 0), '#f87171');
        createLabel('v (z)', new THREE.Vector3(0, 0, 15), '#fbbf24');

        // --- 物理参数 ---
        let state = {
            freq: 1.0,
            amp: 1.0,
            time: 0,
            isPlaying: true,
            showWave: true
        };

        // --- 核心模型：电场与磁场矢量 ---
        const waveGroup = new THREE.Group();
        scene.add(waveGroup);

        const numPoints = 320;
        const spacing = 0.25;
        const eVectors = [];
        const bVectors = [];

        // --- 曲线绘制 ---
        const eCurveGeometry = new THREE.BufferGeometry();
        const bCurveGeometry = new THREE.BufferGeometry();
        const eCurveMaterial = new THREE.LineBasicMaterial({ color: 0x3b82f6, linewidth: 2 });
        const bCurveMaterial = new THREE.LineBasicMaterial({ color: 0xef4444, linewidth: 2 });
        const eCurveLine = new THREE.Line(eCurveGeometry, eCurveMaterial);
        const bCurveLine = new THREE.Line(bCurveGeometry, bCurveMaterial);
        waveGroup.add(eCurveLine);
        waveGroup.add(bCurveLine);

        for (let i = 0; i < numPoints; i++) {
            // 电场矢量 (蓝色)
            const eDir = new THREE.Vector3(1, 0, 0);
            const eOrigin = new THREE.Vector3(0, 0, i * spacing - (numPoints * spacing) / 2);
            const eArrow = new THREE.ArrowHelper(eDir, eOrigin, 0, 0x3b82f6, 0.2, 0.1);
            waveGroup.add(eArrow);
            eVectors.push(eArrow);

            // 磁场矢量 (红色)
            const bDir = new THREE.Vector3(0, 1, 0);
            const bArrow = new THREE.ArrowHelper(bDir, eOrigin, 0, 0xef4444, 0.2, 0.1);
            waveGroup.add(bArrow);
            bVectors.push(bArrow);
        }

        // 传播路径线
        const pathGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0, -45),
            new THREE.Vector3(0, 0, 45)
        ]);
        const pathMaterial = new THREE.LineBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.5 });
        const pathLine = new THREE.Line(pathGeometry, pathMaterial);
        scene.add(pathLine);

        // --- 交互逻辑 ---
        const freqSlider = document.getElementById('freq-slider');
        const ampSlider = document.getElementById('amp-slider');
        const freqVal = document.getElementById('freq-val');
        const ampVal = document.getElementById('amp-val');
        const playBtn = document.getElementById('play-pause');
        const resetBtn = document.getElementById('reset-view');
        const waveCheck = document.getElementById('show-wave');

        freqSlider.addEventListener('input', (e) => {
            state.freq = parseFloat(e.target.value);
            freqVal.innerText = state.freq.toFixed(1) + ' Hz';
        });

        ampSlider.addEventListener('input', (e) => {
            state.amp = parseFloat(e.target.value);
            ampVal.innerText = state.amp.toFixed(1);
        });

        // --- 语音讲解 ---
        const audioBtn = document.getElementById('audio-toggle');
        const audio = new Audio('');
        let isAudioPlaying = false;
        audioBtn.addEventListener('click', () => {
            if (!isAudioPlaying && audio.src) {
                isAudioPlaying = true;
                audio.play();
                audioBtn.innerText = '暂停讲解';
                audioBtn.classList.replace('bg-purple-600', 'bg-pink-600');
            } else {
                isAudioPlaying = false;
                audio.pause();
                audioBtn.innerText = '播放讲解';
                audioBtn.classList.replace('bg-pink-600', 'bg-purple-600');
            }
        });

        audio.addEventListener('ended', () => {
            isAudioPlaying = false;
            audioBtn.innerText = '播放讲解';
            audioBtn.classList.replace('bg-pink-600', 'bg-purple-600');
        });
        
        playBtn.addEventListener('click', () => {
            state.isPlaying = !state.isPlaying;
            playBtn.innerText = state.isPlaying ? '暂停动画' : '开始动画';
            playBtn.className = state.isPlaying ? 'flex-1 btn bg-blue-600 py-2 rounded-lg font-bold text-xs' : 'flex-1 btn bg-green-600 py-2 rounded-lg font-bold text-xs';
        });

        resetBtn.addEventListener('click', () => {
            anime({
                targets: camera.position,
                x: 8, y: 6, z: 10,
                duration: 1000,
                easing: 'easeOutExpo'
            });
            controls.target.set(0, 0, 0);
        });

        waveCheck.addEventListener('change', (e) => {
            state.showWave = e.target.checked;
            waveGroup.visible = state.showWave;
        });

        // --- 渲染循环 ---
        const clock = new THREE.Clock();

        function animate() {
            requestAnimationFrame(animate);
            
            if (state.isPlaying) {
                const delta = clock.getDelta();
                state.time += delta * state.freq * 2;

                const ePoints = [];
                const bPoints = [];

                // 更新矢量
                eVectors.forEach((arrow, i) => {
                    const z = arrow.position.z;
                    // 电场 E = E0 * sin(kz - wt)
                    const val = Math.sin(z * 1.5 - state.time) * state.amp * 2;
                    
                    arrow.setLength(Math.abs(val) + 0.01, 0.2, 0.1);
                    arrow.setDirection(new THREE.Vector3(val >= 0 ? 1 : -1, 0, 0));
                    
                    // 记录曲线点 (过箭头处)
                    ePoints.push(new THREE.Vector3(val, 0, z));

                    // 同步更新磁场 (同相位，垂直)
                    const bArrow = bVectors[i];
                    bArrow.setLength(Math.abs(val) + 0.01, 0.2, 0.1);
                    bArrow.setDirection(new THREE.Vector3(0, val >= 0 ? 1 : -1, 0));
                    
                    // 记录曲线点 (过箭头处)
                    bPoints.push(new THREE.Vector3(0, val, z));

                    // 实时数值更新 (取中心点)
                    if (i === Math.floor(numPoints / 2)) {
                        document.getElementById('realtime-e').innerText = val.toFixed(2);
                        document.getElementById('realtime-b').innerText = val.toFixed(2);
                    }
                });

                // 更新曲线几何体
                eCurveGeometry.setFromPoints(ePoints);
                bCurveGeometry.setFromPoints(bPoints);
            }

            controls.update();
            renderer.render(scene, camera);
        }

        // 响应式窗口
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });

        animate();
    
})();
