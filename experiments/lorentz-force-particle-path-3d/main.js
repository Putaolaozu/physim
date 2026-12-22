'use strict';
// domain check removed for authorized deployment
    
    // THREE is provided by the local classic build.
    const { OrbitControls } = THREE;

    let scene, camera, renderer, controls;
    let bArrows = [], electronBeam, vArrow, fArrow;
    
    const params = {
        B: 1.5,
        V: 2.0,
        Theta: 90,
        Phi: 90,
        showB: true,
        showF: true
    };

    function init() {
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x080808);

        camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(16, 12, 18);

        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        document.body.appendChild(renderer.domElement);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        
        scene.add(new THREE.AmbientLight(0xffffff, 0.4));
        const dirLight = new THREE.DirectionalLight(0xffffff, 1);
        dirLight.position.set(5, 10, 7);
        scene.add(dirLight);

        createHelmholtzCoils();
        createPhysicsElements();
        setupUI();
        animate();
        updatePhysics();
    }

    function createHelmholtzCoils() {
        const coilGeo = new THREE.TorusGeometry(8, 0.35, 16, 100);
        const coilMat = new THREE.MeshPhongMaterial({ color: 0x222222, specular: 0x555555 });
        const coilPos = 4.5;
        
        const c1 = new THREE.Mesh(coilGeo, coilMat); c1.position.z = coilPos; scene.add(c1);
        const c2 = new THREE.Mesh(coilGeo, coilMat); c2.position.z = -coilPos; scene.add(c2);

        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 9), coilMat);
        bar.rotation.x = Math.PI/2; bar.position.y = -8; scene.add(bar);

        const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.2), new THREE.MeshPhongMaterial({color: 0x444444}));
        gun.position.y = -7.5; scene.add(gun);
    }

    function createPhysicsElements() {
        
        for(let x = -6; x <= 6; x += 3) {
            for(let y = -6; y <= 6; y += 3) {
                const arrow = new THREE.ArrowHelper(new THREE.Vector3(0,0,1), new THREE.Vector3(x,y,0), 12, 0x2196F3, 0.4, 0.2);
                scene.add(arrow);
                bArrows.push(arrow);
            }
        }
        
        vArrow = new THREE.ArrowHelper(new THREE.Vector3(0,1,0), new THREE.Vector3(0,-7,0), 3, 0xff00ff, 0.6, 0.3);
        scene.add(vArrow);
        fArrow = new THREE.ArrowHelper(new THREE.Vector3(1,0,0), new THREE.Vector3(0,-7,0), 2, 0xff0000, 0.6, 0.3);
        scene.add(fArrow);
        
        electronBeam = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x00f2ff, transparent: true, opacity: 0.9 }));
        scene.add(electronBeam);
    }

    function updatePhysics() {
        const B = params.B;
        const v_mag = params.V * 2; 
        const theta = (params.Theta * Math.PI) / 180;
        const phi = (params.Phi * Math.PI) / 180;
        
        
        const v0z = v_mag * Math.cos(theta);
        const v_perp = v_mag * Math.sin(theta);
        const v0x = v_perp * Math.sin(phi);
        const v0y = v_perp * Math.cos(phi);

        
        const vDir = new THREE.Vector3(v0x, v0y, v0z).normalize();
        vArrow.setDirection(vDir);
        vArrow.setLength(v_mag);

        
        bArrows.forEach(a => {
            a.visible = params.showB && Math.abs(B) > 0.01;
            if (B > 0) {
                a.position.z = -6;
                a.setDirection(new THREE.Vector3(0, 0, 1));
            } else {
                a.position.z = 6;
                a.setDirection(new THREE.Vector3(0, 0, -1));
            }
        });

        
        const points = [];
        const dt = 0.08, steps = 450;
        const x0 = 0, y0 = -7, z0 = 0;

        if (Math.abs(B) < 0.05) {
            
            for(let i = 0; i < steps; i++) {
                const t = i * dt;
                const p = new THREE.Vector3(x0 + v0x*t, y0 + v0y*t, z0 + v0z*t);
                if (p.length() > 15) break;
                points.push(p);
            }
            fArrow.visible = false;
        } else {
            
            const w = B; 
            for(let i = 0; i < steps; i++) {
                const t = i * dt;
                
                const x = x0 + (v0x/w) * Math.sin(w*t) - (v0y/w) * (1 - Math.cos(w*t));
                const y = y0 + (v0y/w) * Math.sin(w*t) + (v0x/w) * (1 - Math.cos(w*t));
                const z = z0 + v0z * t;
                const p = new THREE.Vector3(x, y, z);
                if (p.length() > 15) break;
                points.push(p);
            }

            
            fArrow.visible = params.showF && v_perp > 0.1;
            const forceVec = new THREE.Vector3(-v0y * B, v0x * B, 0).normalize();
            fArrow.setDirection(forceVec);
            fArrow.setLength(v_perp * Math.abs(B) * 0.7);
        }

        electronBeam.geometry.dispose();
        electronBeam.geometry = new THREE.BufferGeometry().setFromPoints(points);

        
        const mode = Math.abs(B) < 0.05 ? "直线运动" : (params.Theta == 90 ? "圆周运动" : "螺旋运动");
        document.getElementById('data-screen').innerHTML = 
            `磁感应强度 B: ${B.toFixed(2)} T<br>` +
            `初速度速率 v: ${v_mag.toFixed(2)} ×10⁴ m/s<br>` +
            `仰角 θ: ${params.Theta}° | 旋角 φ: ${params.Phi}°<br>` +
            `状态: <span style="color:#00ff66">${mode}</span>`;
        document.getElementById('slider-b-v').innerHTML =B.toFixed(2);
        document.getElementById('slider-v-v').innerHTML =params.V.toFixed(2);
    }

    function setupUI() {
        
        const panel = document.getElementById('ui-panel');
        const btn = document.getElementById('toggle-btn');
        btn.onclick = () => {
            panel.classList.toggle('hidden');
            btn.innerHTML = panel.classList.contains('hidden') ? "⚙" : "☰";
        };

        const bind = (id, key) => {
            document.getElementById(id).oninput = (e) => { 
                params[key] = parseFloat(e.target.value); 
                updatePhysics(); 
            };
        };
        bind('slider-b', 'B');
        bind('slider-v', 'V');
        bind('slider-theta', 'Theta');
        bind('slider-phi', 'Phi');

        document.getElementById('check-b').onchange = (e) => { params.showB = e.target.checked; updatePhysics(); };
        document.getElementById('check-f').onchange = (e) => { params.showF = e.target.checked; updatePhysics(); };

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    function animate() {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
    }

    init();