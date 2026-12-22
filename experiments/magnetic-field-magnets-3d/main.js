'use strict';
// domain check removed for authorized deployment
    
    // THREE is provided by the local classic build.
    const { OrbitControls } = THREE;

    
    let scene, camera, renderer, controls;
    let magnets = [];
    let fieldLines = [];
    let magneticSources = []; 

    const COLORS = { N: 0xff0000, S: 0x0000bb, Line: 0x222222 };

    
    function init() {
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0xffffff);

        camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(15, 12, 20);

        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        document.body.appendChild(renderer.domElement);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
        scene.add(ambientLight);
        const sunLight = new THREE.DirectionalLight(0xffffff, 0.6);
        sunLight.position.set(10, 20, 10);
        scene.add(sunLight);

        
        document.getElementById('magnetType').addEventListener('change', initSimulation);
        document.getElementById('lineCount').addEventListener('input', (e) => {
            document.getElementById('lineCountVal').innerText = e.target.value;
            generateFieldLines();
        });
        document.getElementById('lineopacity').addEventListener('input', (e) => {
            document.getElementById('lineopacityVal').innerText = e.target.value;
            generateFieldLines();
        });
        document.getElementById('showLines').addEventListener('change', generateFieldLines);
        document.getElementById('menuBtn').addEventListener('click', () => {
            document.getElementById('ui-panel').classList.toggle('hidden');
        });

        window.addEventListener('resize', onWindowResize);

        
        initSimulation();
        animate();
    }

    
    function createBarMagnet(x, y, z, reversed = false) {
        const group = new THREE.Group();
        const matN = new THREE.MeshPhongMaterial({ color: COLORS.N });
        const matS = new THREE.MeshPhongMaterial({ color: COLORS.S });
        const geo = new THREE.BoxGeometry(4, 1.2, 1.2);

        const meshN = new THREE.Mesh(geo, matN);
        const meshS = new THREE.Mesh(geo, matS);

        if (!reversed) {
            meshN.position.x = 2; meshS.position.x = -2;
            magneticSources.push({ pos: new THREE.Vector3(x + 3.8, y, z), strength: 1.5 });
            magneticSources.push({ pos: new THREE.Vector3(x - 3.8, y, z), strength: -1.5 });
        } else {
            meshN.position.x = -2; meshS.position.x = 2;
            magneticSources.push({ pos: new THREE.Vector3(x - 3.8, y, z), strength: 1.5 });
            magneticSources.push({ pos: new THREE.Vector3(x + 3.8, y, z), strength: -1.5 });
        }

        group.add(meshN, meshS);
        group.position.set(x, y, z);
        scene.add(group);
        magnets.push(group);
    }

    function createHorseshoeMagnet() {
        const group = new THREE.Group();
        
        const armGeo = new THREE.BoxGeometry(5, 1, 1);
        const armN = new THREE.Mesh(armGeo, new THREE.MeshPhongMaterial({ color: COLORS.N }));
        const armS = new THREE.Mesh(armGeo, new THREE.MeshPhongMaterial({ color: COLORS.S }));
        armN.position.set(0, -2, 0); 
        armS.position.set(0, 2, 0);  

        const arcGeo = new THREE.TorusGeometry(2, 0.5, 12, 24, Math.PI/2);
        const arc = new THREE.Mesh(arcGeo, new THREE.MeshPhongMaterial({ color: COLORS.N }));
        arc.position.set(2.5, 0, 0);
        arc.rotation.z = -Math.PI / 2;

        const arcGeo2 = new THREE.TorusGeometry(2, 0.5, 12, 24, Math.PI/2);
        const arc2 = new THREE.Mesh(arcGeo2, new THREE.MeshPhongMaterial({ color: COLORS.S }));
        arc2.position.set(2.5, 0, 0);
        arc2.rotation.z = 0;

        group.add(armN, armS, arc, arc2);
        scene.add(group);
        magnets.push(group);

        
        magneticSources.push({ pos: new THREE.Vector3(-2.5, -2, 0), strength: 2.0 }); 
        magneticSources.push({ pos: new THREE.Vector3(-2.5, 2, 0), strength: -2.0 }); 
    }

    
    function getBField(point) {
        let B = new THREE.Vector3(0, 0, 0);
        magneticSources.forEach(s => {
            let r = new THREE.Vector3().subVectors(point, s.pos);
            let d2 = Math.max(r.lengthSq(), 0.1);
            B.add(r.normalize().multiplyScalar(s.strength / d2));
        });
        return B;
    }

    function trace(start, dir) {
        let points = [];
        let curr = start.clone();
        const step = 0.3;
        let foundEnd = false;

        for (let i = 0; i < 120; i++) {
            points.push(curr.clone());
            let B = getBField(curr);
            if (B.length() < 0.01) break;
            curr.add(B.normalize().multiplyScalar(step * dir));

            
            for (let s of magneticSources) {
                if (curr.distanceTo(s.pos) < 0.6) {
                    points.push(s.pos.clone());
                    foundEnd = true;
                    break;
                }
            }
            if (foundEnd || curr.length() > 35) break;
        }
        return { points, foundEnd };
    }

    function generateFieldLines() {
        fieldLines.forEach(l => scene.remove(l));
        fieldLines = [];
        if (!document.getElementById('showLines').checked) return;

        const count = parseInt(document.getElementById('lineCount').value);

        magneticSources.forEach(src => {
            
            if (src.strength > 0) {
                for (let i = 0; i < count; i++) {
                    const phi = Math.acos(-1 + (2 * i) / count);
                    const theta = Math.sqrt(count * Math.PI) * phi;
                    let p = new THREE.Vector3(Math.sin(phi)*Math.cos(theta), Math.sin(phi)*Math.sin(theta), Math.cos(phi)).multiplyScalar(0.6).add(src.pos);
                    let res = trace(p, 1);
                    if (res.points.length > 2) draw(res.points);
                }
            }
            
            else {
                for (let i = 0; i < count; i++) {
                    const phi = Math.acos(-1 + (2 * i) / count);
                    const theta = Math.sqrt(count * Math.PI) * phi;
                    let p = new THREE.Vector3(Math.sin(phi)*Math.cos(theta), Math.sin(phi)*Math.sin(theta), Math.cos(phi)).multiplyScalar(0.6).add(src.pos);
                    let res = trace(p, -1);
                    
                    if (res.points.length > 2 && !res.foundEnd) {
                        draw(res.points.reverse()); 
                    }
                }
            }
        });
    }

    function draw(pts) {
        const lineopacity = document.getElementById('lineopacity').value;
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: COLORS.Line, transparent: true, opacity: lineopacity }));
        scene.add(line);
        fieldLines.push(line);

        if (pts.length > 10) {
            const mid = Math.floor(pts.length * 0.5);
            const dir = new THREE.Vector3().subVectors(pts[mid+1], pts[mid]).normalize();
            const arrow = new THREE.ArrowHelper(dir, pts[mid], 0.6, COLORS.Line, 0.3, 0.2);
            scene.add(arrow);
            fieldLines.push(arrow);
        }
    }

    function initSimulation() {
        magnets.forEach(m => scene.remove(m));
        fieldLines.forEach(l => scene.remove(l));
        magnets = []; fieldLines = []; magneticSources = [];

        const type = document.getElementById('magnetType').value;
        if (type === 'bar') createBarMagnet(0, 0, 0);
        else if (type === 'horseshoe') createHorseshoeMagnet();
        else if (type === 'opposite') { createBarMagnet(-6, 0, 0); createBarMagnet(6, 0, 0); }
        else if (type === 'same') { createBarMagnet(-6, 0, 0); createBarMagnet(6, 0, 0, true); }

        generateFieldLines();
    }

    function onWindowResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    function animate() {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
    }

    
    init();