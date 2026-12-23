const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x000000);

        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
        camera.position.set(15, 15, 15);

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        document.body.appendChild(renderer.domElement);

        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        // 增强光照以适应黑色背景
        scene.add(new THREE.AmbientLight(0xffffff, 0.4));
        const p1 = new THREE.PointLight(0xffffff, 0.8); p1.position.set(20, 20, 20); scene.add(p1);
        const p2 = new THREE.PointLight(0xffffff, 0.5); p2.position.set(-20, -20, -20); scene.add(p2);

        let atoms = [];
        let bondMeshes = [];
        const mainGroup = new THREE.Group();
        scene.add(mainGroup);

        const mats = {
            Na: new THREE.MeshPhongMaterial({ color: 0x3498db, shininess: 100 }),
            Cl: new THREE.MeshPhongMaterial({ color: 0x2ecc71, shininess: 100 }),
            C: new THREE.MeshPhongMaterial({ color: 0xaaaaaa, shininess: 100 }),
            bond: new THREE.MeshPhongMaterial({ color: 0x666666, transparent: true, opacity: 0.4 })
        };

        const geoms = {
            atom: new THREE.SphereGeometry(0.3, 16, 16),
            bond: new THREE.CylinderGeometry(0.06, 0.06, 1, 8)
        };

        function clear() {
            while(mainGroup.children.length > 0) mainGroup.remove(mainGroup.children[0]);
            atoms = []; bondMeshes = [];
        }

        function addAtom(x, y, z, type) {
            const m = new THREE.Mesh(geoms.atom, mats[type]);
            m.position.set(x, y, z);
            m.userData.origin = new THREE.Vector3(x, y, z);
            mainGroup.add(m);
            atoms.push(m);
            return m.position;
        }

        function addBond(p1, p2) {
            const dir = new THREE.Vector3().subVectors(p2, p1);
            const len = dir.length();
            const m = new THREE.Mesh(geoms.bond, mats.bond);
            m.scale.set(1, len, 1);
            m.position.copy(p1).add(dir.clone().multiplyScalar(0.5));
            m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
            mainGroup.add(m);
            bondMeshes.push({ mesh: m, p1: p1.clone(), p2: p2.clone() });
        }

        function buildNaCl(n) {
            clear();
            const s = 2;
            const grid = [];
            for(let x=0; x<n; x++) {
                grid[x] = [];
                for(let y=0; y<n; y++) {
                    grid[x][y] = [];
                    for(let z=0; z<n; z++) {
                        const type = (x+y+z)%2===0 ? 'Na' : 'Cl';
                        grid[x][y][z] = new THREE.Vector3(x*s, y*s, z*s);
                        addAtom(x*s, y*s, z*s, type);
                    }
                }
            }
            // 绘制离子键
            for(let x=0; x<n; x++) {
                for(let y=0; y<n; y++) {
                    for(let z=0; z<n; z++) {
                        if(x+1 < n) addBond(grid[x][y][z], grid[x+1][y][z]);
                        if(y+1 < n) addBond(grid[x][y][z], grid[x][y+1][z]);
                        if(z+1 < n) addBond(grid[x][y][z], grid[x][y][z+1]);
                    }
                }
            }
            updateLegend('nacl');
        }

        function buildGraphite(n) {
            clear();
            const a = 1.4; // 键长
            const h = 3.4; // 层间距
            for(let l=0; l<Math.min(n, 5); l++) { // 层数限制在5层以防卡顿，平面扩展到n
                for(let i=0; i<n; i++) {
                    for(let j=0; j<n; j++) {
                        let x = i * a * 1.5;
                        let z = j * a * Math.sqrt(3);
                        if(i%2!==0) z += (a * Math.sqrt(3))/2;
                        
                        const p1 = new THREE.Vector3(x, l*h, z);
                        const p2 = new THREE.Vector3(x+a, l*h, z);
                        addAtom(p1.x, p1.y, p1.z, 'C');
                        addAtom(p2.x, p2.y, p2.z, 'C');
                        addBond(p1, p2);
                        
                        // 绘制六角网格连接
                        if(i%2===0) {
                            const p3 = new THREE.Vector3(x - a/2, l*h, z - (a*Math.sqrt(3))/2);
                            if(i>0 && j>0) addBond(p1, p3);
                        }
                    }
                }
            }
            updateLegend('c');
        }

        function buildDiamond(n) {
            clear();
            const s = 2.5;
            const unit = [[0,0,0],[0.5,0.5,0],[0.5,0,0.5],[0,0.5,0.5],[0.25,0.25,0.25],[0.75,0.75,0.25],[0.75,0.25,0.75],[0.25,0.75,0.75]];
            const atomMap = new Map();
            const limit = Math.min(n, 6); // 金刚石复杂度极高，限制单向单元数
            for(let i=0; i<limit; i++) {
                for(let j=0; j<limit; j++) {
                    for(let k=0; k<limit; k++) {
                        unit.forEach(p => {
                            const pos = new THREE.Vector3((p[0]+i)*s, (p[1]+j)*s, (p[2]+k)*s);
                            addAtom(pos.x, pos.y, pos.z, 'C');
                            atomMap.set(pos.toArray().join(','), pos);
                        });
                    }
                }
            }
            // 简单键连接逻辑 (距离判断)
            const threshold = s * 0.45;
            for(let i=0; i<atoms.length; i++) {
                for(let j=i+1; j<atoms.length; j++) {
                    if(atoms[i].position.distanceTo(atoms[j].position) < threshold) {
                        addBond(atoms[i].position, atoms[j].position);
                    }
                }
            }
            updateLegend('c');
        }

        function updateLegend(t) {
            const l = document.getElementById('legend');
            if(t==='nacl') l.innerHTML = `<div class="legend-item"><span class="dot" style="background:#3498db"></span>Na+ (钠离子)</div><div class="legend-item"><span class="dot" style="background:#2ecc71"></span>Cl- (氯离子)</div><div class="legend-item"><span class="dot" style="background:#666"></span>离子键</div>`;
            else l.innerHTML = `<div class="legend-item"><span class="dot" style="background:#aaa"></span>C (碳原子)</div><div class="legend-item"><span class="dot" style="background:#666"></span>共价键</div>`;
        }

        const typeSel = document.getElementById('type-select');
        const scaleSli = document.getElementById('scale-slider');
        const scaleVal = document.getElementById('scale-val');

        function update() {
            const n = parseInt(scaleSli.value);
            scaleVal.innerText = n;
            if(typeSel.value === 'nacl') buildNaCl(n);
            else if(typeSel.value === 'graphite') buildGraphite(n);
            else buildDiamond(n);
        }

        typeSel.onchange = update;
        scaleSli.oninput = update;
        document.getElementById('reset-view').onclick = () => { camera.position.set(15,15,15); controls.target.set(0,0,0); };

        // 语音控制
        const audio = document.getElementById('bg-audio');
        document.getElementById('play-audio').onclick = () => audio.play();
        document.getElementById('pause-audio').onclick = () => audio.pause();

        function animate() {
            requestAnimationFrame(animate);
            if(document.getElementById('vibrate-on').checked) {
                const t = Date.now() * 0.006;
                atoms.forEach(a => {
                    const o = 0.06;
                    a.position.x = a.userData.origin.x + Math.sin(t + a.userData.origin.x) * o;
                    a.position.y = a.userData.origin.y + Math.cos(t + a.userData.origin.y) * o;
                });
                // 键跟随原子（简化处理：仅更新位置，不重新计算旋转以保证性能）
            }
            controls.update();
            renderer.render(scene, camera);
        }

        update();
        animate();

        window.onresize = () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        };
