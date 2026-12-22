'use strict';
// domain check removed for authorized deployment
    
    // THREE is provided by the local classic build.
    const { OrbitControls } = THREE;

    
    const R_EARTH = 6371; 
    const GM = 3.986e5;   
    const T_EARTH = 86400; 
    const R_MOON = 384400; 
    const T_MOON = 27.3 * 86400;

    
    let scene, camera, renderer, controls;
    let earth, earthGroup, moon, moonOrbit, earthAxis, satellite, orbitLine, projectionLine, subSatPoint;
    let arrowF, arrowV;
    let tracePoints = [];
    let traceLine;

    const state = {
        h: 2000, 
        inclination: 45 * Math.PI / 180,
        earthRotate: true,
        showAxis: true,
        earthStyle: 'smooth',
        earthOpacity: 0.8,
        direction: 1,
        showProjection: false,
        showMoon: false,
        showVectorF: false,
        showVectorV: false,
        timeScale: 1000,
        simTime: 0
    };

    init();
    animate();

    function init() {
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0xffffff);

        camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 10000);
        camera.position.set(15, 12, 20);

        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        document.body.appendChild(renderer.domElement);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        const sunLight = new THREE.DirectionalLight(0xffffff, 1.8);
        sunLight.position.set(50, 50, 50);
        scene.add(sunLight);
        scene.add(new THREE.AmbientLight(0xaaaaaa));

        
        earthGroup = new THREE.Group();
        
        earth = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 64), createEarthMaterial(state.earthStyle));
        earthGroup.add(earth);

        const eqGeom = new THREE.TorusGeometry(1, 0.005, 16, 100);
        const eqMat = new THREE.MeshBasicMaterial({ color: 0xFFD600 });
        const equator = new THREE.Mesh(eqGeom, eqMat);
        equator.rotation.x = Math.PI / 2;
        earthGroup.add(equator);

        const axisPoints = [new THREE.Vector3(0, 1.6, 0), new THREE.Vector3(0, -1.6, 0)];
        earthAxis = new THREE.Line(new THREE.BufferGeometry().setFromPoints(axisPoints), new THREE.LineBasicMaterial({ color: 0x333333 }));
        earthGroup.add(earthAxis);

        const marker = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 16), new THREE.MeshBasicMaterial({ color: 0xff0000 }));
        marker.position.set(1, 0, 0);
        earthGroup.add(marker);

        scene.add(earthGroup);

        
        satellite = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), new THREE.MeshBasicMaterial({ color: 0x000000 }));
        scene.add(satellite);

        orbitLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x1565C0, transparent: true, opacity: 0.8 }));
        scene.add(orbitLine);

        arrowF = new THREE.ArrowHelper(new THREE.Vector3(1,0,0), new THREE.Vector3(0,0,0), 1.5, 0xff5722, 0.3, 0.2);
        arrowV = new THREE.ArrowHelper(new THREE.Vector3(0,1,0), new THREE.Vector3(0,0,0), 1.5, 0xFBC02D, 0.3, 0.2);
        scene.add(arrowF);
        scene.add(arrowV);

        
        projectionLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: 0x333333, dashSize: 0.1, gapSize: 0.1 }));
        subSatPoint = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 16), new THREE.MeshBasicMaterial({ color: 0x2E7D32 }));
        scene.add(projectionLine);
        scene.add(subSatPoint);

        traceLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x2E7D32, linewidth: 2 }));
        earthGroup.add(traceLine);

        
        moon = new THREE.Mesh(new THREE.SphereGeometry(0.27, 32, 32), new THREE.MeshPhongMaterial({ color: 0x999999 }));
        scene.add(moon);
        const moonOrbitRadius = R_MOON / R_EARTH;
        moonOrbit = new THREE.Mesh(new THREE.RingGeometry(moonOrbitRadius - 0.1, moonOrbitRadius + 0.1, 128), new THREE.MeshBasicMaterial({ color: 0xcccccc, side: THREE.DoubleSide, transparent: true, opacity: 0.5 }));
        moonOrbit.rotation.x = Math.PI / 2;
        scene.add(moonOrbit);

        setupControls();
        window.addEventListener('resize', onWindowResize);
    }

    function createEarthMaterial(style) {
        const isSmooth = style === 'smooth';
        return new THREE.MeshPhongMaterial({
            color: isSmooth ? 0x90CAF9 : 0x2196F3,
            wireframe: !isSmooth,
            transparent: true,
            opacity: state.earthOpacity,
            shininess: isSmooth ? 30 : 0
        });
    }

    function setupControls() {
        const listen = (id, evt, fn) => document.getElementById(id).addEventListener(evt, fn);
        
        listen('select-earth-style', 'change', (e) => {
            state.earthStyle = e.target.value;
            earth.material = createEarthMaterial(state.earthStyle);
        });
        
        listen('range-opacity', 'input', (e) => {
            state.earthOpacity = parseFloat(e.target.value);
            document.getElementById('label-opacity').innerText = state.earthOpacity;
            earth.material.opacity = state.earthOpacity;
        });

        listen('check-axis', 'change', (e) => state.showAxis = e.target.checked);
        listen('select-direction', 'change', (e) => { state.direction = parseInt(e.target.value); clearTrace(); });
        listen('range-inclination', 'input', (e) => {
            state.inclination = e.target.value * Math.PI / 180;
            document.getElementById('label-inclination').innerText = e.target.value + '°';
            clearTrace();
        });
        listen('range-height', 'input', (e) => { state.h = parseFloat(e.target.value); clearTrace(); });
        listen('range-timescale', 'input', (e) => {
            state.timeScale = parseFloat(e.target.value);
            document.getElementById('label-timescale').innerText = e.target.value;
        });
        listen('check-earth-rotate', 'change', (e) => state.earthRotate = e.target.checked);
        listen('check-projection', 'change', (e) => state.showProjection = e.target.checked);
        listen('check-moon', 'change', (e) => state.showMoon = e.target.checked);
        listen('check-vector-f', 'change', (e) => state.showVectorF = e.target.checked);
        listen('check-vector-v', 'change', (e) => state.showVectorV = e.target.checked);
    }

    window.setOrbit = (type) => {
        if(type === 'leo') { state.h = 400; state.inclination = 45 * Math.PI / 180; }
        else if(type === 'geo') { state.h = 35786; state.inclination = 0; state.direction = 1; document.getElementById('select-direction').value = "1"; }
        document.getElementById('range-height').value = state.h;
        document.getElementById('range-inclination').value = state.inclination * 180 / Math.PI;
        document.getElementById('label-inclination').innerText = Math.round(state.inclination * 180 / Math.PI) + '°';
        clearTrace();
    };

    window.clearTrace = () => { tracePoints = []; traceLine.geometry.setFromPoints([]); };
    window.togglePanel = () => document.getElementById('control-panel').classList.toggle('hidden');

    function onWindowResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    function updatePhysics() {
        const r = R_EARTH + state.h;
        const r_units = r / R_EARTH;
        const omega = Math.sqrt(GM / Math.pow(r, 3));

        document.getElementById('val-h').innerText = state.h.toFixed(1);
        document.getElementById('val-r').innerText = r.toFixed(1);
        document.getElementById('val-v').innerText = Math.sqrt(GM / r).toFixed(3);
        document.getElementById('val-w').innerText = omega.toExponential(4);
        document.getElementById('val-t').innerText = (2 * Math.PI / omega / 3600).toFixed(2);
        document.getElementById('val-a').innerText = (GM / Math.pow(r, 2) * 1000).toFixed(4);

        const theta = state.direction * omega * state.simTime;
        const axisX = new THREE.Vector3(1, 0, 0);
        let pos = new THREE.Vector3(Math.cos(theta) * r_units, Math.sin(theta) * r_units, 0);
        pos.applyAxisAngle(axisX, state.inclination);
        satellite.position.copy(pos);

        const orbitPts = [];
        for(let i=0; i<=128; i++){
            let phi = (i/128) * Math.PI * 2;
            let p = new THREE.Vector3(Math.cos(phi) * r_units, Math.sin(phi) * r_units, 0);
            p.applyAxisAngle(axisX, state.inclination);
            orbitPts.push(p);
        }
        orbitLine.geometry.setFromPoints(orbitPts);

        arrowF.visible = state.showVectorF;
        if(state.showVectorF) {
            arrowF.position.copy(pos);
            arrowF.setDirection(pos.clone().negate().normalize());
        }
        arrowV.visible = state.showVectorV;
        if(state.showVectorV) {
            arrowV.position.copy(pos);
            let vDir = new THREE.Vector3(-Math.sin(theta)*state.direction, Math.cos(theta)*state.direction, 0);
            vDir.applyAxisAngle(axisX, state.inclination);
            arrowV.setDirection(vDir.normalize());
        }

        if(state.earthRotate) earthGroup.rotation.y = (2 * Math.PI / T_EARTH) * state.simTime;
        earthAxis.visible = state.showAxis;

        if(state.showProjection) {
            projectionLine.visible = subSatPoint.visible = traceLine.visible = true;
            const subPos = pos.clone().normalize();
            subSatPoint.position.copy(subPos.multiplyScalar(1.002));
            projectionLine.geometry.setFromPoints([pos, subSatPoint.position]);
            projectionLine.computeLineDistances();
            const localPos = earthGroup.worldToLocal(subSatPoint.position.clone().normalize());
            if(tracePoints.length === 0 || tracePoints[tracePoints.length-1].distanceTo(localPos) > 0.01) {
                tracePoints.push(localPos);
                if(tracePoints.length > 1500) tracePoints.shift();
                traceLine.geometry.setFromPoints(tracePoints);
            }
        } else {
            projectionLine.visible = subSatPoint.visible = traceLine.visible = false;
        }

        moon.visible = moonOrbit.visible = state.showMoon;
        if(state.showMoon) {
            const m_theta = (2 * Math.PI / T_MOON) * state.simTime;
            const m_r = R_MOON / R_EARTH;
            moon.position.set(Math.cos(m_theta) * m_r, 0, Math.sin(m_theta) * m_r);
        }
    }

    function animate() {
        requestAnimationFrame(animate);
        state.simTime += (1/60) * state.timeScale;
        updatePhysics();
        controls.update();
        renderer.render(scene, camera);
    }