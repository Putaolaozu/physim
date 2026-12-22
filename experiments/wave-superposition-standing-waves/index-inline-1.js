// --- 初始化场景 ---
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x050510);
        
        // 星星
        const starsGeometry = new THREE.BufferGeometry();
        const starsCount = 4000;
        const starPositions = new Float32Array(starsCount * 3);
        for (let i = 0; i < starsCount * 3; i += 3) {
            starPositions[i] = (Math.random() - 0.5) * 5000;
            starPositions[i+1] = (Math.random() - 0.5) * 5000;
            starPositions[i+2] = (Math.random() - 0.5) * 5000;
        }
        starsGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
        const starsMaterial = new THREE.PointsMaterial({color: 0xffffff, size: 0.5});
        const stars = new THREE.Points(starsGeometry, starsMaterial);
        scene.add(stars);

        const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(25, 18, 32);
        camera.lookAt(0, 0, 0);

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        document.body.appendChild(renderer.domElement);

        const css2DRenderer = new THREE.CSS2DRenderer();
        css2DRenderer.setSize(window.innerWidth, window.innerHeight);
        css2DRenderer.domElement.style.position = 'absolute';
        css2DRenderer.domElement.style.top = '0px';
        css2DRenderer.domElement.style.left = '0px';
        css2DRenderer.domElement.style.pointerEvents = 'none';
        document.body.appendChild(css2DRenderer.domElement);

        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.3;
        controls.enableZoom = true;
        controls.enablePan = true;
        controls.target.set(0, 0, 0);
        controls.maxPolarAngle = Math.PI / 1.8;

        // 光照
        scene.add(new THREE.AmbientLight(0x404060));
        const light1 = new THREE.PointLight(0xffffff, 1);
        light1.position.set(15, 25, 25);
        scene.add(light1);
        const light2 = new THREE.PointLight(0x446688, 0.6);
        light2.position.set(-15, 15, 25);
        scene.add(light2);
        
        // 网格
        const gridHelper = new THREE.GridHelper(100, 100, 0x88aaff, 0x334466);
        gridHelper.position.y = -8;
        scene.add(gridHelper);
        
        // 三条中心线
        const layerYPositions = [6.0, 0, -6.0];
        layerYPositions.forEach(y => {
            const points = [];
            for (let x = -24; x <= 24; x+=0.3) points.push(new THREE.Vector3(x, y, 0));
            const line = new THREE.Line(
                new THREE.BufferGeometry().setFromPoints(points),
                new THREE.LineBasicMaterial({ color: 0xffffff, opacity: 0.2, transparent: true })
            );
            scene.add(line);
        });

        // 标签系统
        function createLabel(text, position, fontSize = '16px', color = '#fff', bg = 'rgba(0,0,0,0.6)') {
            const div = document.createElement('div');
            div.textContent = text;
            div.style.color = color;
            div.style.fontSize = fontSize;
            div.style.fontWeight = 'bold';
            div.style.textShadow = '1px 1px 3px black';
            div.style.padding = '4px 12px';
            div.style.borderRadius = '20px';
            div.style.background = bg;
            div.style.backdropFilter = 'blur(4px)';
            div.style.border = '1px solid '+color;
            div.style.pointerEvents = 'none';
            const label = new THREE.CSS2DObject(div);
            label.position.copy(position);
            scene.add(label);
            return label;
        }

        createLabel('🔴 主波形 (可调)', new THREE.Vector3(-22, 9.0, 2), '16px', '#ffaa00', 'rgba(60,40,0,0.7)');
        createLabel('🔵 高频波形 (f=3.0Hz, λ=3.0m)', new THREE.Vector3(-22, 3.0, 2), '16px', '#88ccff', 'rgba(0,40,80,0.7)');
        createLabel('🟢 长波波形 (f=1.2Hz, λ=6.0m)', new THREE.Vector3(-22, -3.0, 2), '16px', '#aaffaa', 'rgba(0,60,0,0.7)');

        // ========== 波形管理器 ==========
        class WaveformLayer {
            constructor(params) {
                this.yOffset = params.yOffset;
                this.frequency = params.frequency;
                this.wavelength = params.wavelength;
                this.amplitude = params.amplitude || 1.8;
                this.colorRight = params.colorRight || 0xff4d4d;
                this.colorLeft = params.colorLeft || 0x3d9eff;
                this.colorStanding = params.colorStanding || 0xffaa00;
                this.visible = true;
                this.rangeX = 24.0;
                this.segments = 800;
                this.pointsCount = this.segments + 1;
                this.initObjects();
                this.initAntinodeSpheres();
            }
            initObjects() {
                this.rightLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: this.colorRight }));
                this.leftLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: this.colorLeft }));
                this.standingLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: this.colorStanding, linewidth: 2 }));
                this.rightLine.position.y = this.yOffset;
                this.leftLine.position.y = this.yOffset;
                this.standingLine.position.y = this.yOffset;
                scene.add(this.rightLine);
                scene.add(this.leftLine);
                scene.add(this.standingLine);
                this.rightPositions = new Float32Array(this.pointsCount * 3);
                this.leftPositions = new Float32Array(this.pointsCount * 3);
                this.standingPositions = new Float32Array(this.pointsCount * 3);
            }
            initAntinodeSpheres() {
                this.antinodeSpheres = [];
                this.rebuildAntinodeSpheres();
            }
            rebuildAntinodeSpheres() {
                this.antinodeSpheres.forEach(s => scene.remove(s));
                this.antinodeSpheres = [];
                const spacing = this.wavelength / 2;
                for (let x = -this.rangeX; x <= this.rangeX + 0.01; x += spacing) {
                    const mid = x + spacing/2;
                    if (mid >= -this.rangeX + 0.3 && mid <= this.rangeX - 0.3) {
                        const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), 
                            new THREE.MeshStandardMaterial({ color: this.colorStanding, emissive: new THREE.Color(0x553300) }));
                        sphere.position.set(mid, this.yOffset, 0);
                        scene.add(sphere);
                        this.antinodeSpheres.push(sphere);
                    }
                }
            }
            updateParameters(freq, wl) {
                this.frequency = freq;
                this.wavelength = wl;
                this.rebuildAntinodeSpheres();
            }
            setVisible(vis) {
                this.visible = vis;
                this.rightLine.visible = vis;
                this.leftLine.visible = vis;
                this.standingLine.visible = vis;
                this.antinodeSpheres.forEach(s => s.visible = vis);
            }
            update(elapsedTime, speedFactor = 1.0) {
                if (!this.visible) return;
                const k = (2 * Math.PI) / this.wavelength;
                const omega = 2 * Math.PI * this.frequency;
                const phase = omega * elapsedTime * speedFactor;
                const amp = this.amplitude;
                for (let i = 0; i <= this.segments; i++) {
                    const x = -this.rangeX + (2 * this.rangeX * i) / this.segments;
                    const yRight = amp * Math.cos(k * x - phase);
                    const yLeft = amp * Math.cos(k * x + phase);
                    const yStanding = 2 * amp * Math.cos(k * x) * Math.cos(phase);
                    const idx = i * 3;
                    this.rightPositions[idx] = x; this.rightPositions[idx+1] = yRight; this.rightPositions[idx+2] = 0;
                    this.leftPositions[idx] = x; this.leftPositions[idx+1] = yLeft; this.leftPositions[idx+2] = 0;
                    this.standingPositions[idx] = x; this.standingPositions[idx+1] = yStanding; this.standingPositions[idx+2] = 0;
                }
                this.rightLine.geometry.setAttribute('position', new THREE.BufferAttribute(this.rightPositions, 3));
                this.leftLine.geometry.setAttribute('position', new THREE.BufferAttribute(this.leftPositions, 3));
                this.standingLine.geometry.setAttribute('position', new THREE.BufferAttribute(this.standingPositions, 3));
                this.rightLine.geometry.attributes.position.needsUpdate = true;
                this.leftLine.geometry.attributes.position.needsUpdate = true;
                this.standingLine.geometry.attributes.position.needsUpdate = true;
                this.antinodeSpheres.forEach(sphere => {
                    const x = sphere.position.x;
                    sphere.position.y = this.yOffset + 2 * amp * Math.cos(k * x) * Math.cos(phase);
                });
            }
        }

        const wave1 = new WaveformLayer({ yOffset: 6.0, frequency: 2.0, wavelength: 4.0 });
        const wave2 = new WaveformLayer({ yOffset: 0, frequency: 3.0, wavelength: 3.0, colorStanding: 0x88ccff });
        const wave3 = new WaveformLayer({ yOffset: -6.0, frequency: 1.2, wavelength: 6.0, colorStanding: 0xaaffaa });

        const freqSlider = document.getElementById('freq-slider');
        const wlSlider = document.getElementById('wavelength-slider');
        const speedSlider = document.getElementById('speed-slider');
        let animationSpeed = 1.0;
        
        function updateUI() {
            const f = wave1.frequency; const wl = wave1.wavelength;
            document.getElementById('freq-value').textContent = f.toFixed(2) + ' Hz';
            document.getElementById('wavelength-value').textContent = wl.toFixed(2) + ' m';
            document.getElementById('speed-value').textContent = animationSpeed.toFixed(2) + 'x';
            document.getElementById('k-value').textContent = ((2*Math.PI)/wl).toFixed(3);
            document.getElementById('omega-value').textContent = (2*Math.PI*f).toFixed(2);
            document.getElementById('node-spacing').textContent = (wl/2).toFixed(2);
            document.getElementById('wave-speed').textContent = (f*wl).toFixed(2);
        }
        
        freqSlider.addEventListener('input', (e) => { wave1.updateParameters(parseFloat(e.target.value), wave1.wavelength); updateUI(); });
        wlSlider.addEventListener('input', (e) => { wave1.updateParameters(wave1.frequency, parseFloat(e.target.value)); updateUI(); });
        speedSlider.addEventListener('input', (e) => { animationSpeed = parseFloat(e.target.value); updateUI(); });
        document.getElementById('reset-btn').addEventListener('click', () => { freqSlider.value = '2.0'; wlSlider.value = '4.0'; wave1.updateParameters(2.0, 4.0); updateUI(); });
        document.getElementById('show-wave1').addEventListener('change', (e) => wave1.setVisible(e.target.checked));
        document.getElementById('show-wave2').addEventListener('change', (e) => wave2.setVisible(e.target.checked));
        document.getElementById('show-wave3').addEventListener('change', (e) => wave3.setVisible(e.target.checked));
        
        // 语音控制逻辑
        const voiceAudio = document.getElementById('bg-voice');
        const playVoiceBtn = document.getElementById('play-voice-btn');
        const pauseVoiceBtn = document.getElementById('pause-voice-btn');

        playVoiceBtn.addEventListener('click', () => {
            voiceAudio.play();
            playVoiceBtn.classList.add('active');
            pauseVoiceBtn.classList.remove('active');
        });

        pauseVoiceBtn.addEventListener('click', () => {
            voiceAudio.pause();
            pauseVoiceBtn.classList.add('active');
            playVoiceBtn.classList.remove('active');
        });

        voiceAudio.addEventListener('ended', () => {
            playVoiceBtn.classList.remove('active');
            pauseVoiceBtn.classList.remove('active');
        });

        updateUI();
        const clock = new THREE.Clock();
        let baseTime = 0;
        function animate() {
            baseTime += clock.getDelta() * animationSpeed;
            controls.update();
            wave1.update(baseTime); wave2.update(baseTime); wave3.update(baseTime);
            renderer.render(scene, camera);
            css2DRenderer.render(scene, camera);
            requestAnimationFrame(animate);
        }
        animate();
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight); css2DRenderer.setSize(window.innerWidth, window.innerHeight);
        });
