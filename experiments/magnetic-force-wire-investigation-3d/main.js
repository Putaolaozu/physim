'use strict';
// domain check removed for authorized deployment
    
    // THREE is provided by the local classic build.
    const { OrbitControls } = THREE;
    const GUI = window.dat.GUI;

    
    const params = {
        B_val: 1.0,
        B_direction: 1,    
        I_val: -2.0,
        termA: 1,
        termB: 2,
        showBField: true,  
        targetAngle: 0,
        currentAngle: 0
    };

    let scene, camera, renderer, controls, gui;
    let magnetGroup, pendulumGroup, horizontalWire, standGroup;
    let bFieldHelpers = new THREE.Group();
    let currentArrow;
    let verticalWires = [];

    init();
    animate();

    function init() {
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0xffffff);

        camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(15, 0, -15);

        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.shadowMap.enabled = true;
        renderer.localClippingEnabled = true;
        document.getElementById('canvas-container').appendChild(renderer.domElement);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        
        scene.add(new THREE.AmbientLight(0xffffff, 0.7));
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(5, 15, 10);
        dirLight.castShadow = true;
        scene.add(dirLight);

        
        createStand();

        
        magnetGroup = new THREE.Group();
        scene.add(magnetGroup);
        createUMagnets();

        
        scene.add(bFieldHelpers);

        
        createPendulum();

        
        createGUI();

        window.addEventListener('resize', onWindowResize);
        updatePhysics();
    }

    function createStand() {
        standGroup = new THREE.Group();
        const silverMat = new THREE.MeshPhongMaterial({ color: 0xaaaaaa, metalness: 0.8, roughness: 0.2 });
        
        
        const base = new THREE.Mesh(new THREE.BoxGeometry(12, 0.2, 4), silverMat);
        base.position.y = -2;
        standGroup.add(base);

        
        const pillarGeo = new THREE.CylinderGeometry(0.1, 0.1, 5.5);
        const p1 = new THREE.Mesh(pillarGeo, silverMat);
        p1.position.set(-5.5, 0.75, 0);
        const p2 = new THREE.Mesh(pillarGeo, silverMat);
        p2.position.set(5.5, 0.75, 0);
        standGroup.add(p1, p2);

        
        const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 12.2), silverMat);
        topBar.rotation.z = Math.PI / 2;
        topBar.position.y = 3.5;
        standGroup.add(topBar);

        scene.add(standGroup);
    }

    function createUMagnets() {
        magnetGroup.clear();
        const shape = new THREE.Shape();
        shape.moveTo(5.5, 1.9);
        shape.lineTo(0, 1.9);
        shape.absarc(0, 0, 1.9, Math.PI / 2, -Math.PI / 2, false);
        shape.lineTo(5.5, -1.9);
        shape.lineTo(5.5, -1.5);
        shape.lineTo(0, -1.5);
        shape.absarc(0, 0, 1.5, -Math.PI / 2, Math.PI / 2, true);
        shape.lineTo(5.5, 1.5);
        shape.closePath();

        const extrudeSettings = { depth: 2.35, bevelEnabled: false };
        const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
        geometry.rotateY(Math.PI / 2);
        geometry.translate(0, 0, -0.6);

        const redMat = new THREE.MeshPhongMaterial({ color: 0xee2222 });
        const blueMat = new THREE.MeshPhongMaterial({ color: 0x2222ee });

        for (let i = 0; i < 3; i++) {
            const m = new THREE.Group();
            const topPart = new THREE.Mesh(geometry, params.B_direction === 1 ? blueMat : redMat);
            const bottomPart = new THREE.Mesh(geometry, params.B_direction === 1 ? redMat : blueMat);
            
            const p1 = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
            const p2 = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
            topPart.material = topPart.material.clone();
            topPart.material.clippingPlanes = [p2];
            bottomPart.material = bottomPart.material.clone();
            bottomPart.material.clippingPlanes = [p1];

            m.add(topPart, bottomPart);
            m.position.x = (i - 1) * 2.47;
            magnetGroup.add(m);
        }
        magnetGroup.position.x=-1.16;
        magnetGroup.position.z=3;
        updateBFieldHelpers();
    }

    function updateBFieldHelpers() {
        bFieldHelpers.clear();
        if (!params.showBField) return;

        
        const dir = new THREE.Vector3(0, params.B_direction, 0); 
        for (let i = 0; i < 3; i++) {
            for (let j = -1; j <= 1; j++) {
                const origin = new THREE.Vector3((i - 1) * 2.5 + j * 0.4, -params.B_direction * 0.6, 0.5);
                const arrow = new THREE.ArrowHelper(dir, origin, 1.2, 0x00ffff, 0.2, 0.1);
                bFieldHelpers.add(arrow);
            }
        }
    }

    function createPendulum() {
        pendulumGroup = new THREE.Group();
        pendulumGroup.position.y = 3.5; 
        scene.add(pendulumGroup);

        const wireMat = new THREE.MeshStandardMaterial({ color: 0xffaa00, metalness: 0.6 });
        horizontalWire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 10), wireMat);
        horizontalWire.rotation.z = Math.PI / 2;
        horizontalWire.position.y = -4.8;
        pendulumGroup.add(horizontalWire);

        
        const lineMat = new THREE.LineBasicMaterial({ color: 0x333333 });
        for (let i = 0; i < 4; i++) {
            const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0), new THREE.Vector3(0,-4.8,0)]);
            const line = new THREE.Line(geo, lineMat.clone());
            line.position.x = (i - 1.5) * 2.5;
            pendulumGroup.add(line);
            verticalWires.push(line);

            
            const sprite = createTextSprite((i + 1).toString());
            sprite.position.set(line.position.x, 4.2, 0);
            scene.add(sprite);
        }

        
        currentArrow = new THREE.ArrowHelper(new THREE.Vector3(1,0,0), new THREE.Vector3(0,-4.8,-0.2), 1, 0xffff00, 0.3, 0.2);
        pendulumGroup.add(currentArrow);
    }

    function createTextSprite(text) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 64; canvas.height = 64;
        ctx.fillStyle = '#2196F3';
        ctx.beginPath(); ctx.arc(32,32,30,0,Math.PI*2); ctx.fill();
        ctx.fillStyle = 'white'; ctx.font = 'bold 45px Arial'; ctx.textAlign = 'center';
        ctx.fillText(text, 32, 46);
        const tex = new THREE.CanvasTexture(canvas);
        return new THREE.Sprite(new THREE.SpriteMaterial({ map: tex }));
    }

    function createGUI() {
        gui = new GUI();
        gui.add(params, 'B_val', 0, 2).name('磁感应强度 B (T)').onChange(updatePhysics);
        gui.add(params, 'B_direction', { 'N极在下': 1, 'N极在上': -1 }).name('磁场方向').onChange(() => {
            createUMagnets();
            updatePhysics();
        });
        gui.add(params, 'showBField').name('显示磁感线').onChange(updateBFieldHelpers);
        gui.add(params, 'I_val', -3, 3).name('电流 I (A)').onChange(updatePhysics);
        gui.add(params, 'termA', [1, 2, 3, 4]).name('接线柱 A').onChange(updatePhysics);
        gui.add(params, 'termB', [1, 2, 3, 4]).name('接线柱 B').onChange(updatePhysics);

        document.getElementById('toggle-ui').onclick = function() {
            if(gui._closed) { gui.open(); this.innerText="隐藏控制面板"; document.getElementById("data-display").style.display = "block";}
            else { gui.close(); this.innerText="显示控制面板"; document.getElementById("data-display").style.display = "none";}
        }; 
    }

    function updatePhysics() {
        const L = Math.abs(params.termA - params.termB);
        
        const F = params.B_val * params.I_val * L;
        
        
        
        const forceEffect = params.B_val * params.B_direction * params.I_val * L * 0.12*(-1);
        params.targetAngle = Math.atan(forceEffect)*0.8;

        
        document.getElementById('val-dirB').innerText = params.B_direction === 1 ? "N极在下" : "N极在上";
        document.getElementById('val-B').innerText = params.B_val.toFixed(1) + " T";
        document.getElementById('val-I').innerText = params.I_val.toFixed(1) + " A";
        document.getElementById('val-L').innerText = L + " 单位";
        document.getElementById('val-F').innerText = Math.abs(F).toFixed(2) + " N";
        document.getElementById('val-angle').innerText = (Math.abs(params.targetAngle)*180/Math.PI).toFixed(2) + "°";

        
        if (Math.abs(params.I_val) < 0.1 || L === 0) {
            currentArrow.visible = false;
        } else {
            currentArrow.visible = true;
            currentArrow.setDirection(new THREE.Vector3(params.I_val > 0 ? 1 : -1, 0, 0));
            currentArrow.position.x = ( (parseInt(params.termA) + parseInt(params.termB)) / 2 - 2.5 ) * 2.5;
            currentArrow.setLength(Math.min(Math.abs(params.I_val) * 0.5, 2));
        }

        
        verticalWires.forEach((line, i) => {
            const n = i + 1;
            line.material.color.setHex((n == params.termA || n == params.termB) ? 0xff0000 : 0x333333);
        });
    }

    function onWindowResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    function animate() {
        requestAnimationFrame(animate);
        
        params.currentAngle += (params.targetAngle - params.currentAngle) * 0.08;
        pendulumGroup.rotation.x = params.currentAngle;
        
        controls.update();
        renderer.render(scene, camera);
    }