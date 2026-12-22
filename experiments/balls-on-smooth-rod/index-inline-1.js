var THREE = window.THREE;
        var OrbitControls = window.THREE.OrbitControls;

        // --- 初始化场景、相机、渲染器 ---
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x111122);
        
        const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(10, 6, 15);
        camera.lookAt(0, 2, 0);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.setPixelRatio(window.devicePixelRatio);
        document.body.appendChild(renderer.domElement);

        // --- 轨道控制器 ---
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.autoRotate = false;
        controls.enableZoom = true;
        controls.target.set(0, 2, 0);
        controls.maxPolarAngle = Math.PI / 2;

        // --- 灯光系统 ---
        const ambientLight = new THREE.AmbientLight(0x404060);
        scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
        dirLight.position.set(3, 8, 4);
        dirLight.castShadow = true;
        dirLight.receiveShadow = true;
        dirLight.shadow.mapSize.width = 1024;
        dirLight.shadow.mapSize.height = 1024;
        const d = 15;
        dirLight.shadow.camera.left = -d;
        dirLight.shadow.camera.right = d;
        dirLight.shadow.camera.top = d;
        dirLight.shadow.camera.bottom = -d;
        dirLight.shadow.camera.near = 1;
        dirLight.shadow.camera.far = 30;
        scene.add(dirLight);

        const backLight = new THREE.PointLight(0x4466ff, 0.3);
        backLight.position.set(-3, 2, -5);
        scene.add(backLight);
        
        const fillLight = new THREE.PointLight(0xffaa66, 0.4);
        fillLight.position.set(2, 1, 5);
        scene.add(fillLight);

        const originLight = new THREE.PointLight(0xffaa00, 0.5);
        originLight.position.set(0, 0.5, 0);
        scene.add(originLight);

        // --- 静态辅助元素 ---
        const gridHelper = new THREE.GridHelper(20, 40, 0x88aaff, 0x335588);
        gridHelper.position.y = -0.01;
        scene.add(gridHelper);

        // 原点金色球
        const originSphereGeo = new THREE.SphereGeometry(0.15, 32, 16);
        const originSphereMat = new THREE.MeshStandardMaterial({ color: 0xffaa00, emissive: 0x442200, roughness: 0.2, metalness: 0.8 });
        const originSphere = new THREE.Mesh(originSphereGeo, originSphereMat);
        originSphere.position.set(0, 0, 0);
        originSphere.castShadow = true;
        originSphere.receiveShadow = true;
        scene.add(originSphere);

        // 星星粒子
        const starsGeo = new THREE.BufferGeometry();
        const starsCount = 400;
        const starPositions = new Float32Array(starsCount * 3);
        for (let i = 0; i < starsCount; i++) {
            starPositions[i*3] = (Math.random() - 0.5) * 60;
            starPositions[i*3+1] = (Math.random() - 0.5) * 40;
            starPositions[i*3+2] = (Math.random() - 0.5) * 60;
        }
        starsGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
        const starsMat = new THREE.PointsMaterial({ color: 0xaaccff, size: 0.15, transparent: true, opacity: 0.5 });
        const stars = new THREE.Points(starsGeo, starsMat);
        scene.add(stars);

        // --- 常量定义 ---
        const g = 7.0;
        const ballRadius = 0.10;
        
        // 基础角度范围 (度)
        const baseMinAngle = 25;
        const baseMaxAngle = 155;
        const totalRods = 20;

        // 存储动态物体的数组
        let dynamicObjects = [];

        // --- 工具函数：移除所有动态物体 ---
        function removeDynamicObjects() {
            dynamicObjects.forEach(obj => {
                if (obj.parent) {
                    scene.remove(obj);
                }
            });
            dynamicObjects = [];
        }

        // --- 重建所有杆、小球以及水平虚线 (杆顶小球半径减半为0.04) ---
        function rebuild(initY, angleOffsetDeg) {
            removeDynamicObjects();

            // 生成当前角度数组 (基础角度 + 偏移)
            const angleDegrees = [];
            for (let i = 0; i < totalRods; i++) {
                const deg = baseMinAngle + (baseMaxAngle - baseMinAngle) * i / (totalRods - 1) + angleOffsetDeg;
                angleDegrees.push(deg);
            }

            // 20种鲜艳颜色
            const colors = [];
            for (let i = 0; i < totalRods; i++) {
                colors.push(new THREE.Color().setHSL(i / totalRods, 1.0, 0.6));
            }

            const newBalls = [];
            // 用于计算虚线范围的起始点X坐标数组
            const startXPositions = [];

            function degToRad(deg) {
                return deg * Math.PI / 180;
            }

            // 循环创建杆和小球
            angleDegrees.forEach((deg, index) => {
                const rad = degToRad(deg);
                const dir = new THREE.Vector3(Math.cos(rad), Math.sin(rad), 0);

                const sinRad = Math.sin(rad);
                // 计算小球初始距离原点的距离
                const d0 = initY / sinRad;
                
                // 记录起始点X坐标
                startXPositions.push(d0 * dir.x);

                // 确定杆的长度：比 d0 长一点，让小球在杆内部
                const margin = 0.3;
                let rodLength = d0 + margin;
                if (rodLength < 1.0) rodLength = 1.0;

                // 1. 创建杆 (圆柱体)
                const rodGeo = new THREE.CylinderGeometry(0.04, 0.04, rodLength, 8);
                const rodMat = new THREE.MeshStandardMaterial({ 
                    color: 0xccccdd, 
                    emissive: 0x111122,
                    roughness: 0.3, 
                    metalness: 0.7,
                    transparent: true,
                    opacity: 0.9
                });
                const rodMesh = new THREE.Mesh(rodGeo, rodMat);
                rodMesh.castShadow = true;
                rodMesh.receiveShadow = true;

                const quaternion = new THREE.Quaternion().setFromUnitVectors(
                    new THREE.Vector3(0, 1, 0),
                    dir
                );
                rodMesh.applyQuaternion(quaternion);
                rodMesh.position.copy(dir.clone().multiplyScalar(rodLength / 2));
                
                scene.add(rodMesh);
                dynamicObjects.push(rodMesh);

                // 2. 杆顶端小球标记 (半径减半：原0.08 -> 0.04)
                const capGeo = new THREE.SphereGeometry(0.04, 16, 16);
                const capMat = new THREE.MeshStandardMaterial({ color: 0xaaccff, emissive: 0x224466 });
                const capEnd = new THREE.Mesh(capGeo, capMat);
                capEnd.position.copy(dir.clone().multiplyScalar(rodLength));
                capEnd.castShadow = true;
                capEnd.receiveShadow = true;
                scene.add(capEnd);
                dynamicObjects.push(capEnd);

                // 3. 下滑小球
                const ballGeo = new THREE.SphereGeometry(ballRadius, 32, 32);
                const ballMat = new THREE.MeshStandardMaterial({ 
                    color: colors[index],
                    emissive: 0x222222,
                    roughness: 0.2,
                    metalness: 0.1
                });
                const ballMesh = new THREE.Mesh(ballGeo, ballMat);
                ballMesh.castShadow = true;
                ballMesh.receiveShadow = true;

                const initialPos = dir.clone().multiplyScalar(d0);
                ballMesh.position.copy(initialPos);
                
                scene.add(ballMesh);
                dynamicObjects.push(ballMesh);

                // 存储小球数据用于动画
                newBalls.push({
                    mesh: ballMesh,
                    dir: dir.clone(),
                    d0: d0,
                    a: g * sinRad,
                    angle: rad
                });
            });

            // 更新全局 balls 数组
            window.balls = newBalls;

            // --- 重建水平虚直线 (Z=0, 高度为 initY, 长度自适应) ---
            // 计算起始点X坐标的最小值和最大值
            const minX = Math.min(...startXPositions);
            const maxX = Math.max(...startXPositions);
            // 添加余量 (0.5)
            const xStart = minX - 0.5;
            const xEnd = maxX + 0.5;

            const y = initY;
            const z = 0;
            const dashLength = 0.6;
            const gapLength = 0.4;
            const segmentLength = dashLength + gapLength;

            const dashedLinePoints = [];
            let x = xStart;
            while (x < xEnd) {
                const startX = x;
                const endX = Math.min(x + dashLength, xEnd);
                dashedLinePoints.push(new THREE.Vector3(startX, y, z));
                dashedLinePoints.push(new THREE.Vector3(endX, y, z));
                x += segmentLength;
            }

            const dashedLineGeo = new THREE.BufferGeometry().setFromPoints(dashedLinePoints);
            const dashedLineMat = new THREE.LineBasicMaterial({ color: 0x66ccff, opacity: 0.8, transparent: true });
            const dashedLines = new THREE.LineSegments(dashedLineGeo, dashedLineMat);
            scene.add(dashedLines);
            dynamicObjects.push(dashedLines);
        }

        // --- 初始构建 ---
        let currentHeight = 2.0;
        let currentOffset = 0;
        rebuild(currentHeight, currentOffset);

        // --- 绑定UI滑块事件 ---
        const heightSlider = document.getElementById('height-slider');
        const heightValue = document.getElementById('height-value');
        const angleSlider = document.getElementById('angle-offset-slider');
        const angleValue = document.getElementById('angle-offset-value');

        heightSlider.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            heightValue.textContent = val.toFixed(1);
            currentHeight = val;
            rebuild(currentHeight, currentOffset);
            t = 0.0;
        });

        angleSlider.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            angleValue.textContent = val + '°';
            currentOffset = val;
            rebuild(currentHeight, currentOffset);
            t = 0.0;
        });

        // --- 动画循环 ---
        const clock = new THREE.Clock();
        let t = 0.0;

        function animate() {
            requestAnimationFrame(animate);

            const delta = clock.getDelta();
            const safeDelta = Math.min(delta, 0.1);
            t += safeDelta;

            const balls = window.balls || [];
            
            // 检查是否所有小球都已到达底部
            let allFinished = true;
            balls.forEach(ball => {
                const s = ball.d0 - 0.5 * ball.a * t * t;
                if (s > 0.02) {
                    allFinished = false;
                }
            });

            if (allFinished && t > 0.2) {
                t = 0.0;
            }

            // 更新小球位置
            balls.forEach(ball => {
                let s = ball.d0 - 0.5 * ball.a * t * t;
                if (s < 0.0) s = 0.0;
                ball.mesh.position.copy(ball.dir.clone().multiplyScalar(s));
            });

            stars.rotation.y += 0.0003;
            stars.rotation.x += 0.0001;

            controls.update();
            renderer.render(scene, camera);
        }

        animate();

        // --- 窗口自适应 ---
        window.addEventListener('resize', onWindowResize, false);
        function onWindowResize() {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        }

        console.log('3D动画已启动：杆顶小球半径0.04，右下角已添加个人信息。');
