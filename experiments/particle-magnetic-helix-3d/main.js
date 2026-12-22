'use strict';
// domain check removed for authorized deployment
    
    // THREE is provided by the local classic build.
    const { OrbitControls } = THREE;

    
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    document.body.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    const groundY = -8;
    const grid = new THREE.GridHelper(30, 15, 0xcccccc, 0xeeeeee);
    grid.position.y = groundY;
    scene.add(grid);

    camera.position.set(15, 12, 15);
    controls.update();

    
    const particle = new THREE.Mesh(new THREE.SphereGeometry(0.3), new THREE.MeshPhongMaterial({color: 0xff0000}));
    const shadowBall = new THREE.Mesh(new THREE.SphereGeometry(0.2), new THREE.MeshBasicMaterial({color: 0x007AFF}));
    const centerBall = new THREE.Mesh(new THREE.SphereGeometry(0.2), new THREE.MeshBasicMaterial({color: 0xff00ff}));
    
    
    const orbitRadiusSegments = 64;
    const orbitGeometry = new THREE.BufferGeometry();
    const orbitVertices = [];
    for (let i = 0; i <= orbitRadiusSegments; i++) {
        const theta = (i / orbitRadiusSegments) * Math.PI * 2;
        orbitVertices.push(new THREE.Vector3(Math.cos(theta), 0, Math.sin(theta)));
    }
    orbitGeometry.setFromPoints(orbitVertices);
    const risingOrbit = new THREE.LineLoop(orbitGeometry, new THREE.LineBasicMaterial({ color: 0x007AFF, transparent: true, opacity: 0.3 }));
    
    scene.add(particle, shadowBall, centerBall, risingOrbit);

    
    const createLine = (color) => new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({color}));
    const trailMain = createLine(0xff0000);
    const trailShadow = createLine(0x007AFF);
    const trailCenter = createLine(0xff00ff);
    scene.add(trailMain, trailShadow, trailCenter);

    
    const vArrow = new THREE.ArrowHelper(new THREE.Vector3(), new THREE.Vector3(), 1, 0xff0000);
    const fArrow = new THREE.ArrowHelper(new THREE.Vector3(), new THREE.Vector3(), 1, 0x0000ff);
    const vParaArrow = new THREE.ArrowHelper(new THREE.Vector3(0,1,0), new THREE.Vector3(), 1, 0xdddd00);
    const vPerpArrow = new THREE.ArrowHelper(new THREE.Vector3(), new THREE.Vector3(), 1, 0xaaaa00);
    scene.add(vArrow, fArrow, vParaArrow, vPerpArrow);

    
    let time = 0;
    let isPaused = false;
    let history = { main: [], shadow: [], center: [] };
    let P = { v0: 4, theta: 60, qm: 1, B: 1.2, sign: 1 };
    let calc = { vPara: 0, vPerp: 0, omega: 0, R: 0, T: 0 };

    function updatePhysicsParams() {
        P.v0 = parseFloat(document.getElementById('v0').value);
        const thetaRad = parseFloat(document.getElementById('theta').value) * (Math.PI / 180);
        P.qm = parseFloat(document.getElementById('qm').value) * parseFloat(document.getElementById('charge-sign').value);
        P.B = parseFloat(document.getElementById('b-field').value);
        
        calc.vPara = P.v0 * Math.cos(thetaRad);
        calc.vPerp = P.v0 * Math.sin(thetaRad);
        calc.omega = P.qm * P.B; 
        calc.R = Math.abs(calc.vPerp / calc.omega);
        calc.T = Math.abs((2 * Math.PI) / calc.omega);

        document.getElementById('d-r').innerText = calc.R.toFixed(2);
        document.getElementById('d-t').innerText = calc.T.toFixed(2);
        document.getElementById('d-h').innerText = (calc.vPara * calc.T).toFixed(2);

        
        risingOrbit.scale.set(calc.R, 1, calc.R);
    }

    function getPositionAt(t) {
        const y = groundY + calc.vPara * t;
        const x = (calc.vPerp / calc.omega) * Math.sin(calc.omega * t);
        const z = (calc.vPerp / calc.omega) * (1 - Math.cos(calc.omega * t));
        
        const pos = new THREE.Vector3(x, y, z);
        const shadow = new THREE.Vector3(x, groundY, z);
        const center = new THREE.Vector3(0, y, calc.vPerp / calc.omega); 
        
        const vx = calc.vPerp * Math.cos(calc.omega * t);
        const vy = calc.vPara;
        const vz = calc.vPerp * Math.sin(calc.omega * t);
        const vel = new THREE.Vector3(vx, vy, vz);

        return { pos, shadow, center, vel };
    }

    function reset() {
        time = 0;
        history = { main: [], shadow: [], center: [] };
        updatePhysicsParams();
        createBField();
        createGround();
    }

    
    const dt = 0.016;
    function animate() {
        requestAnimationFrame(animate);

        if (!isPaused) {
            time += dt;
            const res = getPositionAt(time);

            particle.position.copy(res.pos);
            
            const isShowSub = document.getElementById('show-sub').checked;
            shadowBall.visible = centerBall.visible = risingOrbit.visible = isShowSub;
            
            shadowBall.position.copy(res.shadow);
            centerBall.position.copy(res.center);

            
            risingOrbit.position.copy(res.center);

            history.main.push(res.pos.clone());
            if (isShowSub) {
                history.shadow.push(res.shadow.clone());
                history.center.push(res.center.clone());
            }

            trailMain.geometry.setFromPoints(history.main);
            trailShadow.visible = isShowSub;
            trailCenter.visible = isShowSub;
            if(isShowSub) {
                trailShadow.geometry.setFromPoints(history.shadow);
                trailCenter.geometry.setFromPoints(history.center);
            }

            
            if(document.getElementById('show-v').checked) {
                vArrow.visible = true;
                vArrow.position.copy(res.pos);
                vArrow.setDirection(res.vel.clone().normalize());
                vArrow.setLength(res.vel.length() * 0.5);
            } else vArrow.visible = false;

            if(document.getElementById('show-f').checked) {
                fArrow.visible = true;
                const force = new THREE.Vector3().crossVectors(res.vel, new THREE.Vector3(0, P.B, 0)).multiplyScalar(P.qm);
                fArrow.position.copy(res.pos);
                if(force.length() > 0.01) {
                    fArrow.setDirection(force.clone().normalize());
                    fArrow.setLength(force.length() * 1.5);
                } else fArrow.visible = false;
            } else fArrow.visible = false;

            if(document.getElementById('show-comp-v').checked) {
                vParaArrow.visible = vPerpArrow.visible = true;
                vParaArrow.position.copy(res.pos);
                vParaArrow.setLength(Math.abs(calc.vPara) * 0.5);
                const vPerpVec = new THREE.Vector3(res.vel.x, 0, res.vel.z);
                vPerpArrow.position.copy(res.pos);
                if(vPerpVec.length()>0.1) {
                    vPerpArrow.setDirection(vPerpVec.clone().normalize());
                    vPerpArrow.setLength(vPerpVec.length() * 0.5);
                }
            } else vParaArrow.visible = vPerpArrow.visible = false;

            if (res.pos.y > 30) isPaused = true;
        }
        renderer.render(scene, camera);
    }

    
    const bLines = new THREE.Group();
    function createBField() {
        const bopacity = document.getElementById('bopacity').value;
        bLines.clear();
        if(!document.getElementById('show-b').checked) return;
        for(let x = -15; x <= 15; x += 5) {
            for(let z = -15; z <= 15; z += 5) {
                const arrow = new THREE.ArrowHelper(new THREE.Vector3(0,1,0), new THREE.Vector3(x, groundY, z), 40, 0x00aaff, 0.4, 0.2);
                arrow.line.material.transparent = true;
                arrow.line.material.opacity = bopacity;
                bLines.add(arrow);
            }
        }
    }
    scene.add(bLines);

    let ground = null;
    function createGround() {
        const showGround = document.getElementById('show-g').checked;
        if (showGround) {
            if (ground) return;
            const groundGeometry = new THREE.PlaneGeometry(50, 50);
            const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x808080, transparent: true, opacity: 0.5, side: THREE.DoubleSide });
            ground = new THREE.Mesh(groundGeometry, groundMaterial);
            ground.rotation.x = -Math.PI / 2;
            ground.position.y = -8;
            scene.add(ground);
        } else {
            if (ground) {
                scene.remove(ground);
                ground.geometry.dispose();
                ground.material.dispose();
                ground = null;
            }
        }
    }

    
    document.getElementById('toggle-ui').onclick = () => document.getElementById('ui-panel').classList.toggle('hidden');
    document.getElementById('play-pause').onclick = (e) => {
        isPaused = !isPaused;
        e.target.innerText = isPaused ? "继续" : "暂停";
    };
    document.getElementById('step').onclick = () => {
        isPaused = true;
        time += dt;
        const res = getPositionAt(time);
        particle.position.copy(res.pos);
        risingOrbit.position.copy(res.center);
        history.main.push(res.pos.clone());
        trailMain.geometry.setFromPoints(history.main);
    };
    document.getElementById('reset').onclick = reset;
    document.getElementById('show-g').onchange = createGround;
    document.getElementById('show-b').onchange = createBField;
    document.getElementById('bopacity').addEventListener('input', (e) => {
        document.getElementById('v-bopacity').innerText = e.target.value;
        createBField();
    });
    
    ['b-field', 'v0', 'theta', 'qm', 'charge-sign'].forEach(id => {
        document.getElementById(id).oninput = (e) => {
            const displayId = 'v-' + id.split('-')[0];
            if(document.getElementById(displayId)) 
                document.getElementById(displayId).innerText = e.target.value + (id==='theta'?'°':'');
            reset();
        };
    });

    window.onresize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    };

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const light = new THREE.DirectionalLight(0xffffff, 0.4);
    light.position.set(5, 10, 7);
    scene.add(light);

    reset();
    animate();