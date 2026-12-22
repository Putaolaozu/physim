'use strict';
// domain check removed for authorized deployment
    
    // THREE is provided by the local classic build.
    const { OrbitControls } = THREE;

    
    let params = { L: 2.5, theta: 30 * Math.PI / 180, g: 9.8, m: 1.0, time: 0 };
    let isPaused = false;
    let clock = new THREE.Clock();
    const GROUND_Y = -6;

    const viewConfig = {
        showForces: true, showCentripetal: true, showVelocity: false, 
        showOrbit: true, showProjection: true
    };

    
    let scene, camera, renderer, controls;
    let ball, string, orbitLine, orbitCenter, altitudeLine;
    let arrowG, arrowT, arrowFn, arrowV;
    let groundBall, projectionLine, projectionOrbit;

    init();
    animate();

    function init() {
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0xf0f2f5);

        camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(5, 3, 8);

        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        renderer.shadowMap.enabled = false;
        document.body.appendChild(renderer.domElement);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        
        scene.add(new THREE.AmbientLight(0xffffff, 0.9));
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
        dirLight.position.set(5, 10, 5);
        scene.add(dirLight);

        
        const ground = new THREE.Mesh(
            new THREE.PlaneGeometry(30, 30),
            new THREE.MeshPhongMaterial({ color: 0x999999, side: THREE.DoubleSide })
        );
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = GROUND_Y;
        scene.add(ground);
        
        const grid = new THREE.GridHelper(30, 20, 0x777777, 0x888888);
        grid.position.y = GROUND_Y + 0.01;
        scene.add(grid);

        
        const pivot = new THREE.Mesh(new THREE.SphereGeometry(0.08), new THREE.MeshPhongMaterial({color:0x222}));
        scene.add(pivot);

        
        ball = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 32, 32),
            new THREE.MeshPhongMaterial({ color: 0xff4757 })
        );
        scene.add(ball);

        string = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
            new THREE.LineBasicMaterial({ color: 0x2f3542 })
        );
        scene.add(string);

        
        orbitLine = new THREE.Mesh(
            new THREE.RingGeometry(0.98, 1.02, 128),
            new THREE.MeshBasicMaterial({ color: 0x1e90ff, side: THREE.DoubleSide, transparent: true, opacity: 0.5 })
        );
        orbitLine.rotation.x = Math.PI / 2;
        scene.add(orbitLine);

        
        orbitCenter = new THREE.Mesh(
            new THREE.SphereGeometry(0.06, 16, 16), 
            new THREE.MeshBasicMaterial({ color: 0xff0000 })
        );
        scene.add(orbitCenter);

        
        altitudeLine = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0,-1,0)]),
            new THREE.LineDashedMaterial({ color: 0x666666, dashSize: 0.1, gapSize: 0.1 })
        );
        scene.add(altitudeLine);

        
        groundBall = new THREE.Mesh(
            new THREE.SphereGeometry(0.12, 16, 16),
            new THREE.MeshBasicMaterial({ color: 0x333333, transparent: true, opacity: 0.6 })
        );
        scene.add(groundBall);

        projectionLine = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
            new THREE.LineDashedMaterial({ color: 0x888888, dashSize: 0.2, gapSize: 0.1 })
        );
        scene.add(projectionLine);

        projectionOrbit = new THREE.LineLoop(
            new THREE.BufferGeometry().setFromPoints(new THREE.EllipseCurve(0, 0, 1, 1).getPoints(64)),
            new THREE.LineBasicMaterial({ color: 0x444444, transparent: true, opacity: 0.4 })
        );
        projectionOrbit.rotation.x = Math.PI / 2;
        projectionOrbit.position.y = GROUND_Y + 0.02;
        scene.add(projectionOrbit);

        
        arrowG = new THREE.ArrowHelper(new THREE.Vector3(0,-1,0), new THREE.Vector3(), 1, 0x2ed573);
        arrowT = new THREE.ArrowHelper(new THREE.Vector3(0,1,0), new THREE.Vector3(), 1, 0xffa502);
        arrowFn = new THREE.ArrowHelper(new THREE.Vector3(1,0,0), new THREE.Vector3(), 1, 0x1e90ff);
        arrowV = new THREE.ArrowHelper(new THREE.Vector3(0,0,1), new THREE.Vector3(), 1, 0xe84393);
        scene.add(arrowG, arrowT, arrowFn, arrowV);

        setupUI();
        window.addEventListener('resize', onWindowResize);
    }

    function setupUI() {
        const updateVal = (id, key, isAngle=false) => {
            const input = document.getElementById('input-' + id);
            const lab = document.getElementById('val-' + id);
            input.oninput = (e) => {
                let v = parseFloat(e.target.value);
                lab.innerText = v;
                params[key] = isAngle ? v * Math.PI / 180 : v;
            };
        };
        updateVal('L', 'L'); updateVal('theta', 'theta', true); updateVal('g', 'g'); updateVal('m', 'm');

        const bindCheck = (id, key) => {
            document.getElementById(id).onchange = e => viewConfig[key] = e.target.checked;
        };
        bindCheck('show-forces', 'showForces');
        bindCheck('show-centripetal', 'showCentripetal');
        bindCheck('show-velocity', 'showVelocity');
        bindCheck('show-orbit', 'showOrbit');
        bindCheck('show-projection', 'showProjection');

        const pBtn = document.getElementById('pause-btn');
        pBtn.onclick = () => {
            isPaused = !isPaused;
            pBtn.innerText = isPaused ? "继续动画" : "暂停动画";
            pBtn.classList.toggle('paused');
        };

        const panel = document.getElementById('ui-panel');
        document.getElementById('toggle-btn').onclick = () => panel.classList.toggle('collapsed');
    }

    function updatePhysics() {
        const { L, theta, g, m } = params;
        const R = L * Math.sin(theta);
        const H = L * Math.cos(theta);
        const omega = Math.sqrt(g / (L * Math.cos(theta))); 
        
        if (!isPaused) {
            params.time += clock.getDelta();
        } else {
            clock.getDelta(); 
        }

        const angle = params.time * omega;
        const x = Math.cos(angle) * R;
        const z = Math.sin(angle) * R;
        const y = -H;

        
        ball.position.set(x, y, z);
        const stringPos = string.geometry.attributes.position;
        stringPos.setXYZ(1, x, y, z);
        stringPos.needsUpdate = true;

        
        orbitLine.position.y = y;
        orbitLine.scale.set(R, R, 1);
        orbitLine.visible = viewConfig.showOrbit;
        
        orbitCenter.position.set(0, y, 0);
        orbitCenter.visible = viewConfig.showOrbit;

        const altPos = altitudeLine.geometry.attributes.position;
        altPos.setXYZ(1, 0, y, 0);
        altPos.needsUpdate = true;
        altitudeLine.computeLineDistances();
        altitudeLine.visible = viewConfig.showOrbit;

        
        groundBall.position.set(x, GROUND_Y + 0.05, z);
        groundBall.visible = viewConfig.showProjection;

        const projLinePos = projectionLine.geometry.attributes.position;
        projLinePos.setXYZ(0, x, y, z);
        projLinePos.setXYZ(1, x, GROUND_Y, z);
        projLinePos.needsUpdate = true;
        projectionLine.computeLineDistances();
        projectionLine.visible = viewConfig.showProjection;

        projectionOrbit.scale.set(R, R, 1);
        projectionOrbit.visible = viewConfig.showProjection;

        
        const fScale = 0.25;
        arrowG.position.copy(ball.position);
        arrowG.setLength(m * g * fScale, 0.15, 0.06);
        arrowG.visible = viewConfig.showForces;

        arrowT.position.copy(ball.position);
        const dirT = new THREE.Vector3(-x, -y, -z).normalize();
        arrowT.setDirection(dirT);
        arrowT.setLength((m * g / Math.cos(theta)) * fScale, 0.15, 0.06);
        arrowT.visible = viewConfig.showForces;

        arrowFn.position.copy(ball.position);
        const dirFn = new THREE.Vector3(-x, 0, -z).normalize();
        arrowFn.setDirection(dirFn);
        arrowFn.setLength((m * g * Math.tan(theta)) * fScale, 0.15, 0.06);
        arrowFn.visible = viewConfig.showCentripetal;

        arrowV.position.copy(ball.position);
        const dirV = new THREE.Vector3(-z, 0, x).normalize();
        arrowV.setDirection(dirV);
        arrowV.setLength(omega * R * 0.5, 0.15, 0.06);
        arrowV.visible = viewConfig.showVelocity;

        
        document.getElementById('data-board').innerHTML = `
            <div class="data-item"><span>轨道半径 R</span><span>${R.toFixed(2)} m</span></div>
            <div class="data-item"><span>线速度 v</span><span>${(omega * R).toFixed(2)} m/s</span></div>
            <div class="data-item"><span>周期 T</span><span>${(2*Math.PI/omega).toFixed(2)} s</span></div>
            <div class="data-item"><span>向心加速度 aₙ</span><span>${(g*Math.tan(theta)).toFixed(2)} m/s²</span></div>
        `;
    }

    function onWindowResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    function animate() {
        requestAnimationFrame(animate);
        updatePhysics();
        controls.update();
        renderer.render(scene, camera);
    }