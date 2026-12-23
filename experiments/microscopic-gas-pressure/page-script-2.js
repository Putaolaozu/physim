var THREE = window.THREE;
        var OrbitControls = window.THREE.OrbitControls;

        // --- 初始化场景 (黑色基调) ---
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x050b10);
        scene.fog = new THREE.FogExp2(0x050b10, 0.008);
        
        // 相机设置
        const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(13, 11, 16);
        camera.lookAt(0, 0, 0);

        // 渲染器
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.getElementById('canvas-container').appendChild(renderer.domElement);

        // 控制器
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.autoRotate = false;
        controls.maxPolarAngle = Math.PI / 2.2;
        controls.zoomSpeed = 1.2;
        
        // --- 灯光系统 (暗色背景下的柔和照明) ---
        const ambientLight = new THREE.AmbientLight(0x224455, 0.45);
        scene.add(ambientLight);
        
        const mainLight = new THREE.DirectionalLight(0xcceeff, 1.0);
        mainLight.position.set(6, 12, 5);
        mainLight.castShadow = true;
        mainLight.receiveShadow = false;
        mainLight.shadow.mapSize.width = 1024;
        mainLight.shadow.mapSize.height = 1024;
        scene.add(mainLight);
        
        const fillLight = new THREE.PointLight(0x55aa88, 0.55);
        fillLight.position.set(4, 5, 6);
        scene.add(fillLight);
        
        const backRim = new THREE.PointLight(0x88aaff, 0.5);
        backRim.position.set(-5, 3, -8);
        scene.add(backRim);
        
        const warmBack = new THREE.PointLight(0x77cc99, 0.4);
        warmBack.position.set(2, 4, -7);
        scene.add(warmBack);
        
        // 辅助地面微弱光晕
        const gridHelper = new THREE.GridHelper(22, 20, 0x338866, 0x226644);
        gridHelper.position.y = -4.2;
        gridHelper.material.transparent = true;
        gridHelper.material.opacity = 0.18;
        scene.add(gridHelper);
        
        // --- 动态容器参数 ---
        let currentBoxSize = 8.0;
        let currentHalfSize = 4.0;
        let currentVolume = 512.0;
        
        // 容器相关物体
        let containerMesh = null;
        let containerWire = null;
        let cornerMarkers = [];
        
        // 分子系统
        let spheresMesh = null;
        let velocities = [];
        let positions = [];
        
        // 物理参数
        const BASE_SPEED_FACTOR = 0.042;
        let currentN = 150;
        let currentT = 1.5;
        
        // 压强公式: p_rel = (N * T * 512) / (vol * 900)
        function computePressure(N, T, vol) {
            return (N * T * 512) / (vol * 900);
        }
        
        // 表盘最大显示压强 (扩大至4.0)
        const MAX_GAUGE_PRESSURE = 4.0;
        
        // --- 创建容器 (根据当前边长) ---
        function rebuildContainer(size) {
            if (containerMesh) scene.remove(containerMesh);
            if (containerWire) scene.remove(containerWire);
            cornerMarkers.forEach(m => scene.remove(m));
            cornerMarkers = [];
            
            const half = size / 2;
            const boxGeo = new THREE.BoxGeometry(size, size, size);
            const boxMat = new THREE.MeshPhysicalMaterial({
                color: 0x88ccaa,
                transparent: true,
                opacity: 0.028,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            containerMesh = new THREE.Mesh(boxGeo, boxMat);
            scene.add(containerMesh);
            
            const edgesGeo = new THREE.EdgesGeometry(boxGeo);
            const lineMat = new THREE.LineBasicMaterial({ color: 0x66ccaa, transparent: true, opacity: 0.65 });
            containerWire = new THREE.LineSegments(edgesGeo, lineMat);
            scene.add(containerWire);
            
            const cornerGeo = new THREE.SphereGeometry(0.12, 10, 10);
            const cornerMat = new THREE.MeshStandardMaterial({ color: 0x88ffaa, emissive: 0x226644, emissiveIntensity: 0.5 });
            const cornersPos = [
                [1,1,1], [1,1,-1], [1,-1,1], [1,-1,-1],
                [-1,1,1], [-1,1,-1], [-1,-1,1], [-1,-1,-1]
            ];
            cornersPos.forEach(pos => {
                const corner = new THREE.Mesh(cornerGeo, cornerMat);
                corner.position.set(pos[0]*half, pos[1]*half, pos[2]*half);
                scene.add(corner);
                cornerMarkers.push(corner);
            });
        }
        
        // --- 生成粒子 (淡绿色小球)---
        function generateParticles(N, T, boxSize) {
            if (spheresMesh) {
                scene.remove(spheresMesh);
                if (spheresMesh.geometry) spheresMesh.geometry.dispose();
                spheresMesh = null;
            }
            
            const half = boxSize / 2;
            const margin = 0.45;
            const sphereGeo = new THREE.SphereGeometry(0.32, 36, 28);
            const sphereMat = new THREE.MeshPhysicalMaterial({
                color: 0x88ffaa,
                emissive: 0x226633,
                emissiveIntensity: 0.28,
                metalness: 0.35,
                roughness: 0.3,
                clearcoat: 0.7,
                transparent: true,
                opacity: 0.96
            });
            
            spheresMesh = new THREE.InstancedMesh(sphereGeo, sphereMat, N);
            spheresMesh.castShadow = true;
            spheresMesh.receiveShadow = false;
            scene.add(spheresMesh);
            
            positions = [];
            velocities = [];
            const dummy = new THREE.Matrix4();
            const speedScale = BASE_SPEED_FACTOR * T;
            
            for (let i = 0; i < N; i++) {
                const x = (Math.random() - 0.5) * (boxSize - margin * 2);
                const y = (Math.random() - 0.5) * (boxSize - margin * 2);
                const z = (Math.random() - 0.5) * (boxSize - margin * 2);
                positions.push(new THREE.Vector3(x, y, z));
                
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.acos(2 * Math.random() - 1);
                const sp = speedScale * (0.7 + Math.random() * 0.6);
                const vx = Math.sin(phi) * Math.cos(theta) * sp;
                const vy = Math.sin(phi) * Math.sin(theta) * sp;
                const vz = Math.cos(phi) * sp;
                velocities.push(new THREE.Vector3(vx, vy, vz));
                
                dummy.makeTranslation(x, y, z);
                spheresMesh.setMatrixAt(i, dummy);
            }
            spheresMesh.instanceMatrix.needsUpdate = true;
        }
        
        // 温度变化时调整速度
        function adjustSpeedByTemperature(newT) {
            if (!velocities.length) return;
            const scale = newT / currentT;
            for (let i = 0; i < velocities.length; i++) {
                velocities[i].multiplyScalar(scale);
            }
        }
        
        // 体积变化时重新初始化粒子位置和速度
        function onVolumeChange(newSize) {
            currentBoxSize = newSize;
            currentHalfSize = newSize / 2;
            currentVolume = Math.pow(newSize, 3);
            rebuildContainer(newSize);
            if (spheresMesh) {
                const N = currentN;
                const T = currentT;
                const margin = 0.45;
                const dummy = new THREE.Matrix4();
                const speedScale = BASE_SPEED_FACTOR * T;
                
                for (let i = 0; i < N; i++) {
                    const x = (Math.random() - 0.5) * (newSize - margin * 2);
                    const y = (Math.random() - 0.5) * (newSize - margin * 2);
                    const z = (Math.random() - 0.5) * (newSize - margin * 2);
                    positions[i].set(x, y, z);
                    
                    const theta = Math.random() * Math.PI * 2;
                    const phi = Math.acos(2 * Math.random() - 1);
                    const sp = speedScale * (0.7 + Math.random() * 0.6);
                    velocities[i].set(
                        Math.sin(phi) * Math.cos(theta) * sp,
                        Math.sin(phi) * Math.sin(theta) * sp,
                        Math.cos(phi) * sp
                    );
                    dummy.makeTranslation(x, y, z);
                    spheresMesh.setMatrixAt(i, dummy);
                }
                spheresMesh.instanceMatrix.needsUpdate = true;
            } else {
                generateParticles(currentN, currentT, newSize);
            }
            updateAllUI();
        }
        
        // --- 表盘绘制 (支持最大4.0) ---
        const gaugeCanvas = document.getElementById('gauge-canvas');
        const gaugeCtx = gaugeCanvas.getContext('2d');
        
        function drawGauge(pressureValue) {
            const w = 160, h = 160;
            gaugeCtx.clearRect(0, 0, w, h);
            const centerX = w/2, centerY = h/2;
            const radius = 62;
            
            // 外圈暗环
            gaugeCtx.beginPath();
            gaugeCtx.arc(centerX, centerY, radius+2, 0, Math.PI*2);
            gaugeCtx.fillStyle = '#0a1520';
            gaugeCtx.fill();
            
            gaugeCtx.beginPath();
            gaugeCtx.arc(centerX, centerY, radius, 0, Math.PI*2);
            gaugeCtx.fillStyle = '#10222e';
            gaugeCtx.fill();
            gaugeCtx.strokeStyle = '#44aa88';
            gaugeCtx.lineWidth = 1.5;
            gaugeCtx.stroke();
            
            // 刻度范围 0 ~ MAX_GAUGE_PRESSURE (4.0)
            const maxVal = MAX_GAUGE_PRESSURE;
            const steps = 20; // 20等分，每份0.2
            for (let i = 0; i <= steps; i++) {
                const val = (i / steps) * maxVal;
                const angle = -Math.PI/2 + (i / steps) * (2 * Math.PI);
                const isMajor = (i % 5 === 0) || (val === 0); // 每1.0一个主刻度 (0,1,2,3,4)
                const innerR = radius - (isMajor ? 12 : 6);
                const outerR = radius + 2;
                const x1 = centerX + Math.cos(angle) * innerR;
                const y1 = centerY + Math.sin(angle) * innerR;
                const x2 = centerX + Math.cos(angle) * outerR;
                const y2 = centerY + Math.sin(angle) * outerR;
                gaugeCtx.beginPath();
                gaugeCtx.moveTo(x1, y1);
                gaugeCtx.lineTo(x2, y2);
                gaugeCtx.strokeStyle = isMajor ? '#88ffaa' : '#446688';
                gaugeCtx.lineWidth = isMajor ? 2 : 1.2;
                gaugeCtx.stroke();
                
                if (isMajor) {
                    const textR = radius - 24;
                    const textX = centerX + Math.cos(angle) * textR;
                    const textY = centerY + Math.sin(angle) * textR + 4;
                    gaugeCtx.font = 'bold 10px "Segoe UI"';
                    gaugeCtx.fillStyle = '#ccffdd';
                    gaugeCtx.textAlign = 'center';
                    gaugeCtx.fillText(val.toFixed(1), textX, textY);
                }
            }
            
            // 指针: 压强值限制在最大显示范围内
            const displayValue = Math.min(pressureValue, maxVal);
            const pointerAngle = -Math.PI/2 + (displayValue / maxVal) * (2 * Math.PI);
            const len = radius - 16;
            const px = centerX + Math.cos(pointerAngle) * len;
            const py = centerY + Math.sin(pointerAngle) * len;
            gaugeCtx.beginPath();
            gaugeCtx.moveTo(centerX, centerY);
            gaugeCtx.lineTo(px, py);
            gaugeCtx.strokeStyle = '#88ffaa';
            gaugeCtx.lineWidth = 3.5;
            gaugeCtx.lineCap = 'round';
            gaugeCtx.shadowBlur = 4;
            gaugeCtx.shadowColor = '#88ffaa';
            gaugeCtx.stroke();
            gaugeCtx.shadowBlur = 0;
            
            // 中心圆点
            gaugeCtx.beginPath();
            gaugeCtx.arc(centerX, centerY, 8, 0, 2*Math.PI);
            gaugeCtx.fillStyle = '#66cc99';
            gaugeCtx.fill();
            gaugeCtx.beginPath();
            gaugeCtx.arc(centerX, centerY, 4, 0, 2*Math.PI);
            gaugeCtx.fillStyle = '#bbffdd';
            gaugeCtx.fill();
        }
        
        // --- UI元素绑定 ---
        const nSlider = document.getElementById('n-slider');
        const tSlider = document.getElementById('t-slider');
        const volSlider = document.getElementById('vol-slider');
        const nValueSpan = document.getElementById('n-value');
        const tValueSpan = document.getElementById('t-value');
        const volValueSpan = document.getElementById('vol-value');
        const volumeDisplaySpan = document.getElementById('volume-display');
        const n0Display = document.getElementById('n0-display');
        const pDisplay = document.getElementById('p-display');
        const nAbsSpan = document.getElementById('n-abs');
        const gaugeValueSpan = document.getElementById('gauge-value');
        
        function updateAllUI() {
            const N = currentN;
            const T = currentT;
            const vol = currentVolume;
            const size = currentBoxSize;
            
            nValueSpan.textContent = N;
            tValueSpan.textContent = T.toFixed(2);
            volValueSpan.textContent = size.toFixed(2);
            volumeDisplaySpan.textContent = vol.toFixed(1);
            
            const n0 = N / vol;
            n0Display.textContent = n0.toFixed(5);
            const pressure = computePressure(N, T, vol);
            // 显示实际压强值（不截断）
            pDisplay.textContent = pressure.toFixed(4);
            gaugeValueSpan.textContent = pressure.toFixed(4);
            nAbsSpan.textContent = N;
            
            // 表盘绘制，传入实际压强值（内部会限制最大显示范围）
            drawGauge(pressure);
        }
        
        // 分子数量变化
        nSlider.addEventListener('input', (e) => {
            const newN = parseInt(e.target.value);
            currentN = newN;
            generateParticles(currentN, currentT, currentBoxSize);
            updateAllUI();
        });
        
        // 温度变化
        tSlider.addEventListener('input', (e) => {
            const newT = parseFloat(e.target.value);
            adjustSpeedByTemperature(newT);
            currentT = newT;
            updateAllUI();
        });
        
        // 体积变化
        volSlider.addEventListener('input', (e) => {
            const newSize = parseFloat(e.target.value);
            currentBoxSize = newSize;
            currentVolume = Math.pow(newSize, 3);
            currentHalfSize = newSize / 2;
            onVolumeChange(newSize);
            // 速度标度再次校准，确保温度匹配
            if (velocities.length > 0 && currentT) {
                const targetSpeedScale = BASE_SPEED_FACTOR * currentT;
                for(let i=0; i<velocities.length; i++){
                    const spd = velocities[i].length();
                    if(spd > 0.01){
                        const ratio = targetSpeedScale / (spd / (0.8+Math.random()*0.4));
                        velocities[i].multiplyScalar(ratio);
                    }
                }
            }
            updateAllUI();
        });
        
        // --- 动画循环 & 边界碰撞 ---
        const dummyMat = new THREE.Matrix4();
        
        function animate() {
            requestAnimationFrame(animate);
            
            if (spheresMesh && positions.length > 0) {
                const half = currentHalfSize;
                const tol = 0.09;
                for (let i = 0; i < positions.length; i++) {
                    const pos = positions[i];
                    const v = velocities[i];
                    
                    pos.x += v.x;
                    pos.y += v.y;
                    pos.z += v.z;
                    
                    if (pos.x > half) {
                        pos.x = half - (pos.x - half) - tol;
                        v.x = -v.x;
                    } else if (pos.x < -half) {
                        pos.x = -half + (-half - pos.x) + tol;
                        v.x = -v.x;
                    }
                    if (pos.y > half) {
                        pos.y = half - (pos.y - half) - tol;
                        v.y = -v.y;
                    } else if (pos.y < -half) {
                        pos.y = -half + (-half - pos.y) + tol;
                        v.y = -v.y;
                    }
                    if (pos.z > half) {
                        pos.z = half - (pos.z - half) - tol;
                        v.z = -v.z;
                    } else if (pos.z < -half) {
                        pos.z = -half + (-half - pos.z) + tol;
                        v.z = -v.z;
                    }
                    
                    dummyMat.makeTranslation(pos.x, pos.y, pos.z);
                    spheresMesh.setMatrixAt(i, dummyMat);
                }
                spheresMesh.instanceMatrix.needsUpdate = true;
            }
            
            controls.update();
            renderer.render(scene, camera);
        }
        
        // 启动仿真
        function init() {
            rebuildContainer(currentBoxSize);
            generateParticles(currentN, currentT, currentBoxSize);
            updateAllUI();
            animate();
        }
        
        init();
        
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
        
        console.log('气体压强仿真 | 深色主题 | 压强显示范围已扩大至4.0 | 已添加右下角个人信息');
