// domain check removed for authorized deployment
    
    // THREE is provided by the local runtime.
    const { OrbitControls } = THREE;
    const { MarchingCubes } = THREE;

    
    const K = 1;
    const CHARGE_R = 0.5; 
    const BOX_HALF = 12;  
    const RESOLUTION = 48; 

    let params = {
        q1: 1, q2: -1, dist: 4, iso: 0.3,
        showLines: true, showSurfaces: true
    };

    
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);

    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(15, 12, 18);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    document.getElementById('container').appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const dLight = new THREE.DirectionalLight(0xffffff, 1.0);
    dLight.position.set(10, 20, 10);
    scene.add(dLight);

    const chargeGroup = new THREE.Group();
    const linesGroup = new THREE.Group();
    scene.add(chargeGroup, linesGroup);

    
    const mcMaterial = new THREE.MeshPhongMaterial({
        color: 0x33ffaa, transparent: true, opacity: 0.5,
        side: THREE.DoubleSide, shininess: 80, specular: 0xffffff
    });
    let effect = new MarchingCubes(RESOLUTION, mcMaterial, true, true, 100000);
    effect.scale.set(BOX_HALF, BOX_HALF, BOX_HALF);
    scene.add(effect);

    
    function getPotential(x, y, z) {
        const d1 = Math.hypot(x + params.dist/2, y, z);
        const d2 = Math.hypot(x - params.dist/2, y, z);
        
        
        const v1 = K * params.q1 / Math.max(d1, CHARGE_R);
        const v2 = K * params.q2 / Math.max(d2, CHARGE_R);
        let v = v1 + v2;

        
        const limit = BOX_HALF - 0.5;
        const distFromCenter = Math.max(Math.abs(x), Math.abs(y), Math.abs(z));
        if (distFromCenter > limit) {
            v *= Math.max(0, 1.0 - (distFromCenter - limit) / 0.5);
        }
        return v;
    }

    function getField(p) {
        const p1 = new THREE.Vector3(-params.dist/2, 0, 0);
        const p2 = new THREE.Vector3(params.dist/2, 0, 0);
        const E1 = new THREE.Vector3().subVectors(p, p1).normalize().multiplyScalar(K * params.q1 / Math.max(p.distanceToSquared(p1), CHARGE_R*CHARGE_R));
        const E2 = new THREE.Vector3().subVectors(p, p2).normalize().multiplyScalar(K * params.q2 / Math.max(p.distanceToSquared(p2), CHARGE_R*CHARGE_R));
        return new THREE.Vector3().addVectors(E1, E2);
    }

    
    function update() {
        
        chargeGroup.clear();
        const sphereGeo = new THREE.SphereGeometry(CHARGE_R, 32, 32);
        const c1 = new THREE.Mesh(sphereGeo, new THREE.MeshPhongMaterial({ color: params.q1 >= 0 ? 0xff4444 : 0x4444ff, shininess: 100 }));
        c1.position.x = -params.dist/2;
        const c2 = new THREE.Mesh(sphereGeo, new THREE.MeshPhongMaterial({ color: params.q2 >= 0 ? 0xff4444 : 0x4444ff, shininess: 100 }));
        c2.position.x = params.dist/2;
        chargeGroup.add(c1, c2);

        
        linesGroup.clear();
        if (params.showLines) {
            drawLines(-params.dist/2, 0, 0, params.q1);
            drawLines(params.dist/2, 0, 0, params.q2);
        }

        
        effect.visible = params.showSurfaces;
        if (params.showSurfaces) {
            effect.reset();
            for (let k = 0; k < RESOLUTION; k++) {
                for (let j = 0; j < RESOLUTION; j++) {
                    for (let i = 0; i < RESOLUTION; i++) {
                        const x = (i / (RESOLUTION - 1) - 0.51) * (BOX_HALF * 2);
                        const y = (j / (RESOLUTION - 1) - 0.51) * (BOX_HALF * 2);
                        const z = (k / (RESOLUTION - 1) - 0.51) * (BOX_HALF * 2);
                        effect.field[i + j*RESOLUTION + k*RESOLUTION*RESOLUTION] = getPotential(x, y, z);
                    }
                }
            }
            effect.isolation = params.iso;
            effect.update();
        }
    }

    function drawLines(cx, cy, cz, q) {
        if (Math.abs(q) < 0.1) return;
        const count = Math.abs(q) * 14;
        const arrowGeo = new THREE.ConeGeometry(0.12, 0.35, 8);
        
        for (let i = 0; i < count; i++) {
            const phi = Math.acos(-1 + (2 * i) / count);
            const theta = Math.sqrt(count * Math.PI) * phi;
            let pos = new THREE.Vector3(
                cx + (CHARGE_R + 0.01) * Math.sin(phi) * Math.cos(theta),
                cy + (CHARGE_R + 0.01) * Math.sin(phi) * Math.sin(theta),
                cz + (CHARGE_R + 0.01) * Math.cos(phi)
            );

            const points = [];
            for (let s = 0; s < 100; s++) {
                points.push(pos.clone());
                const E = getField(pos);
                const unitE = E.clone().normalize();

                if (s === 18) {
                    const arrow = new THREE.Mesh(arrowGeo, new THREE.MeshBasicMaterial({ color: 0x555555 }));
                    arrow.position.copy(pos);
                    const dir = q > 0 ? unitE : unitE.clone().multiplyScalar(-1);
                    arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
                    linesGroup.add(arrow);
                }

                const step = q > 0 ? 0.22 : -0.22;
                pos.add(unitE.multiplyScalar(step));

                if (pos.length() > BOX_HALF || 
                    pos.distanceTo(new THREE.Vector3(-params.dist/2, 0, 0)) < CHARGE_R || 
                    pos.distanceTo(new THREE.Vector3(params.dist/2, 0, 0)) < CHARGE_R) break;
            }
            
            if (points.length > 2) {
                const geo = new THREE.BufferGeometry().setFromPoints(points);
                linesGroup.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xcccccc, transparent: true, opacity: 0.6 })));
            }
        }
    }

    
    const q1I = document.getElementById('q1'), q2I = document.getElementById('q2'), dI = document.getElementById('dist');
    const isoI = document.getElementById('iso'), slI = document.getElementById('showLines'), ssI = document.getElementById('showSurfaces');

    function sync() {
        params.q1 = parseFloat(q1I.value);
        params.q2 = parseFloat(q2I.value);
        params.dist = parseFloat(dI.value);
        params.iso = parseFloat(isoI.value);
        params.showLines = slI.checked;
        params.showSurfaces = ssI.checked;

        document.getElementById('v1').innerText = params.q1;
        document.getElementById('v2').innerText = params.q2;
        document.getElementById('vDist').innerText = params.dist;
        document.getElementById('vIso').innerText = params.iso;
        update();
    }

    [q1I, q2I, dI, isoI, slI, ssI].forEach(el => el.oninput = sync);
    window.toggleUI = () => document.getElementById('ui-panel').classList.toggle('hidden');

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    function animate() {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
    }

    sync();
    animate();