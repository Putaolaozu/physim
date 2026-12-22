'use strict';
// domain check removed for authorized deployment
    
    // THREE is provided by the local classic build.
    const { OrbitControls } = THREE;

    let scene, camera, renderer, controls;
    let mainGroup = new THREE.Group();
    let wireGroup = new THREE.Group();
    let fieldGroup = new THREE.Group();
    let labelGroup = new THREE.Group();

    const COLORS = {
        wire: 0x0000FF,
        field: 0x000000,
        current: 0xFF0000
    };

    init();
    animate();

    function init() {
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0xffffff);

        camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(20, 15, 25);

        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.setSize(window.innerWidth, window.innerHeight);
        document.body.appendChild(renderer.domElement);

        scene.add(new THREE.AmbientLight(0xffffff, 1.2));
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
        dirLight.position.set(10, 20, 10);
        scene.add(dirLight);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        scene.add(mainGroup);
        mainGroup.add(wireGroup);
        mainGroup.add(fieldGroup);
        mainGroup.add(labelGroup);

        updateModel();
        window.addEventListener('resize', onWindowResize);
    }

    function onWindowResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    function clearAll() {
        [wireGroup, fieldGroup, labelGroup].forEach(g => {
            while(g.children.length) g.remove(g.children[0]);
        });
    }

    function updateModel() {
        clearAll();
        const type = document.getElementById('modelType').value;
        const dir = parseInt(document.getElementById('currentDir').value);
        const count = parseInt(document.getElementById('lineCount').value);
        document.getElementById('lineCountVal').innerText = count;

        if (type === 'straight') drawStraight(dir, count);
        else if (type === 'loop') drawLoop(dir, count);
        else if (type === 'solenoid') drawSolenoid(dir, count);
        
        updateVisibility();
    }

    function drawPath(points, isArrow = true, arrowSize = 0.5) {
        const group = new THREE.Group();
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: COLORS.field, transparent: true, opacity: 0.7 }));
        group.add(line);

        if (isArrow && points.length > 2) {
            const mid = Math.floor(points.length * 0.5);
            const p1 = points[mid];
            const p2 = points[mid + 1] || points[0];
            const dirVec = new THREE.Vector3().subVectors(p2, p1).normalize();
            const arrow = new THREE.ArrowHelper(dirVec, p1, arrowSize, COLORS.field, arrowSize*0.6, arrowSize*0.4);
            group.add(arrow);
        }
        return group;
    }

    
    function drawStraight(dir, count) {
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 18, 16), new THREE.MeshPhongMaterial({ color: COLORS.wire }));
        wireGroup.add(wire);

        const arrowI = new THREE.ArrowHelper(new THREE.Vector3(0, dir, 0), new THREE.Vector3(0, -dir*5, 0), 10, COLORS.current, 1.5, 0.7);
        wireGroup.add(arrowI);
        

        const radii = [1.2, 2.3, 4.0, 6.5, 10.0];
        radii.forEach(radius => {
            for (let y = -6; y <= 6; y += 6) {
                const pts = [];
                for(let a=0; a<=Math.PI*2.01; a+=0.2) {
                    pts.push(new THREE.Vector3(Math.cos(a)*radius, y, Math.sin(a)*radius));
                }
                
                if (dir > 0) pts.reverse(); 
                fieldGroup.add(drawPath(pts, true, 0.6));
            }
        });
    }

    
    function drawLoop(dir, count) {
        const R = 5;
        const torus = new THREE.Mesh(new THREE.TorusGeometry(R, 0.18, 16, 100), new THREE.MeshPhongMaterial({ color: COLORS.wire }));
        torus.rotation.x = Math.PI/2;
        wireGroup.add(torus);

        for(let a=0; a<Math.PI*2; a+=Math.PI/2) {
            const p = new THREE.Vector3(Math.cos(a)*R, 0, Math.sin(a)*R);
            const d = new THREE.Vector3(-Math.sin(a)*dir, 0, Math.cos(a)*dir);
            wireGroup.add(new THREE.ArrowHelper(d, p, 1.8, COLORS.current, 0.6, 0.4));
        }

        
        const loopRadii = [0.8, 1.5, 3.2]; 
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const pivot = new THREE.Group();
            loopRadii.forEach(rDist => {
                const pts = [];
                for (let a = 0; a <= Math.PI * 2.01; a += 0.1) {
                    const x = R + Math.cos(a) * rDist;
                    const y = Math.sin(a) * rDist * 1.5;
                    pts.push(new THREE.Vector3(x, y, 0));
                }
                
                if(dir < 0) pts.reverse(); 
                pivot.add(drawPath(pts, true, 0.4));
            });
            pivot.rotation.y = angle;
            fieldGroup.add(pivot);
        }

        
        const centerLinePts = [new THREE.Vector3(0, -10, 0), new THREE.Vector3(0, 10, 0)];
        if(dir > 0) centerLinePts.reverse(); 
        fieldGroup.add(drawPath(centerLinePts, true, 1.0));
    }

    
    function drawSolenoid(dir, count) {
        const radius = 3.0;
        const len = 10;
        const turns = 12;

        const spiralPts = [];
        for(let i=-100; i<=550; i++) {
            const t = i/450;
            const x = radius * Math.cos(t * Math.PI * 2 * turns);
            const y = (t - 0.5) * len;
            const z = radius * Math.sin(t * Math.PI * 2 * turns);
            spiralPts.push(new THREE.Vector3(x, y, z));
            if(i % 25 === 0 && i < 430) {
                const d = new THREE.Vector3(-Math.sin(t*Math.PI*2*turns)*dir, 0.12*dir, Math.cos(t*Math.PI*2*turns)*dir).normalize();
                wireGroup.add(new THREE.ArrowHelper(d, new THREE.Vector3(x,y,z), 1.0, COLORS.current, 0.4, 0.25));
            }
        }
        const curve = new THREE.CatmullRomCurve3(spiralPts);
        wireGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 400, 0.15, 8, false), new THREE.MeshPhongMaterial({color: COLORS.wire})));

        
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const pivot = new THREE.Group();
            for (let layer = 0; layer < 3; layer++) {
                const rIn = 0.8 + layer * 0.9;
                const rOut = radius + 3 + layer * 3;
                const hExt = len/2 + 3 + layer;
                
                const pts = [];
                for(let y = -len/2; y <= len/2; y += 0.5) pts.push(new THREE.Vector3(rIn, y, 0));
                for(let a = 0; a <= Math.PI; a += 0.1) {
                    const arcY = Math.cos(a) * hExt;
                    const arcX = rIn + Math.sin(a) * (rOut - rIn);
                    pts.push(new THREE.Vector3(arcX, arcY, 0));
                }
                pts.push(pts[0]);
                
                if(dir > 0) pts.reverse(); 
                pivot.add(drawPath(pts, true, 0.45));
            }
            pivot.rotation.y = angle;
            fieldGroup.add(pivot);
        }

        const axisPts = [new THREE.Vector3(0,-12,0), new THREE.Vector3(0,12,0)];
        if(dir > 0) axisPts.reverse();
        

        const isUpN = (dir < 0); 
        addTextLabel("N", new THREE.Vector3(0, isUpN ? len/2+3 : -len/2-3, 0), "#FF0000", 2.5);
        addTextLabel("S", new THREE.Vector3(0, isUpN ? -len/2-3 : len/2+3, 0), "#0000FF", 2.5);
    }

    function addTextLabel(text, pos, color, scale=1.5) {
        const canvas = document.createElement('canvas');
        canvas.width = 128; canvas.height = 128;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = color;
        ctx.font = "bold 90px Arial";
        ctx.textAlign = "center";
        ctx.fillText(text, 64, 90);
        const tex = new THREE.CanvasTexture(canvas);
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex }));
        sprite.position.copy(pos);
        sprite.scale.set(scale, scale, 1);
        labelGroup.add(sprite);
    }

    function updateVisibility() {
        fieldGroup.visible = document.getElementById('showLines').checked;
    }

    function animate() {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
    }

    window.togglePanel = function() {
        document.getElementById('ui-panel').classList.toggle('hidden');
    }
    window.updateModel = updateModel;
    window.updateVisibility = updateVisibility;