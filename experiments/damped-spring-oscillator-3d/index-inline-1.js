const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x111122);
        scene.fog = new THREE.Fog(0x111122, 5, 15);

        const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(3, 1.5, 5);
        camera.lookAt(0, 0, 0);

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.shadowMap.enabled = true;
        document.body.appendChild(renderer.domElement);

        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.maxPolarAngle = Math.PI / 2;

        scene.add(new THREE.AmbientLight(0x404060));
        const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
        dirLight.position.set(2, 5, 3);
        dirLight.castShadow = true;
        scene.add(dirLight);

        const gridHelper = new THREE.GridHelper(10, 40, 0x335588, 0x223344);
        gridHelper.position.y = -0.21;
        scene.add(gridHelper);

        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.8, 1), new THREE.MeshStandardMaterial({ color: 0xaaaaaa }));
        wall.position.set(-1.5, 0.2, 0);
        scene.add(wall);

        const block = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), new THREE.MeshStandardMaterial({ color: 0x3399ff }));
        scene.add(block);

        let springLine;
        function createSpring(endX) {
            if(springLine) scene.remove(springLine);
            const points = [];
            const startX = -1.4;
            const segments = 200;
            const turns = 20;
            for (let i = 0; i <= segments; i++) {
                const t = i / segments;
                const x = startX + (endX - startX - 0.2) * t;
                const angle = t * Math.PI * 2 * turns;
                points.push(new THREE.Vector3(x, Math.sin(angle) * 0.1, Math.cos(angle) * 0.1));
            }
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            springLine = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: 0xfff0cc }));
            scene.add(springLine);
        }

        const params = { x: 0.9, v: 0.0, m: 1.0, k: 20, mu: 0.3, g: 9.8, t: 0 };
        const history = { t: [], x: [], v: [], ek: [], ep: [] };
        const maxHistory = 300;

        function physicsUpdate(dt) {
            const frictionForce = params.mu * params.m * params.g;
            const springForce = -params.k * params.x;
            let netForce = springForce;

            if (Math.abs(params.v) > 0.001) {
                netForce -= Math.sign(params.v) * frictionForce;
            } else {
                if (Math.abs(springForce) <= frictionForce) {
                    params.v = 0;
                    netForce = 0;
                } else {
                    netForce -= Math.sign(springForce) * frictionForce;
                }
            }

            const acc = netForce / params.m;
            params.v += acc * dt;
            params.x += params.v * dt;
            params.t += dt;

            history.t.push(params.t);
            history.x.push(params.x);
            history.v.push(params.v);
            history.ek.push(0.5 * params.m * params.v * params.v);
            history.ep.push(0.5 * params.k * params.x * params.x);

            if (history.t.length > maxHistory) {
                for (let key in history) history[key].shift();
            }
        }

        const chartCanvases = {
            x: document.getElementById('chart-x'),
            v: document.getElementById('chart-v'),
            ek: document.getElementById('chart-ek'),
            ep: document.getElementById('chart-ep')
        };
        const ctxs = {};
        for (let k in chartCanvases) {
            ctxs[k] = chartCanvases[k].getContext('2d');
            chartCanvases[k].width = chartCanvases[k].offsetWidth * window.devicePixelRatio;
            chartCanvases[k].height = chartCanvases[k].offsetHeight * window.devicePixelRatio;
        }

        function drawChart(ctx, data, color, min, max) {
            const w = ctx.canvas.width;
            const h = ctx.canvas.height;
            ctx.clearRect(0, 0, w, h);
            ctx.strokeStyle = 'rgba(255,255,255,0.1)';
            ctx.beginPath();
            ctx.moveTo(0, h/2); ctx.lineTo(w, h/2);
            ctx.stroke();
            if (data.length < 2) return;

            ctx.beginPath();
            ctx.strokeStyle = color;
            ctx.lineWidth = 2 * window.devicePixelRatio;
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';

            data.forEach((val, i) => {
                const px = (i / maxHistory) * w;
                const py = h - ((val - min) / (max - min)) * h;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            });
            ctx.stroke();
        }

        const audio = new Audio("");
        const playBtn = document.getElementById('play-audio');
        playBtn.onclick = () => {
            if (audio.paused) { audio.play(); playBtn.innerHTML = "<span>⏸</span> 暂停讲解"; playBtn.classList.add('playing'); }
            else { audio.pause(); playBtn.innerHTML = "<span>▶️</span> 播放讲解"; playBtn.classList.remove('playing'); }
        };

        document.getElementById('reset-sim').onclick = () => {
            params.x = parseFloat(document.getElementById('x0-slider').value);
            params.v = 0; params.t = 0;
            for (let k in history) history[k] = [];
        };

        const updateParam = (id, key) => {
            const el = document.getElementById(id + '-slider');
            const valEl = document.getElementById(id + '-val');
            el.oninput = (e) => {
                const val = parseFloat(e.target.value);
                valEl.textContent = val.toFixed(2);
                params[key] = val;
                if(key === 'x') params.v = 0;
            };
        };
        updateParam('x0', 'x'); updateParam('mass', 'm'); updateParam('k', 'k'); updateParam('mu', 'mu');

        let clock = new THREE.Clock();
        function animate() {
            requestAnimationFrame(animate);
            const dt = Math.min(clock.getDelta(), 0.05);
            physicsUpdate(dt);
            block.position.x = params.x;
            createSpring(params.x);
            
            document.getElementById('pos-value').textContent = params.x.toFixed(3);
            document.getElementById('vel-value').textContent = params.v.toFixed(3);
            const ke = 0.5 * params.m * params.v * params.v;
            const pe = 0.5 * params.k * params.x * params.x;
            document.getElementById('ke-value').textContent = ke.toFixed(3);
            document.getElementById('pe-value').textContent = pe.toFixed(3);
            document.getElementById('te-value').textContent = (ke + pe).toFixed(3);

            drawChart(ctxs.x, history.x, '#ffaa00', -1.5, 1.5);
            drawChart(ctxs.v, history.v, '#00ffcc', -4, 4); 
            drawChart(ctxs.ek, history.ek, '#ff55ff', 0, 15);
            drawChart(ctxs.ep, history.ep, '#55aaff', 0, 15);
            controls.update();
            renderer.render(scene, camera);
        }
        animate();

        window.onresize = () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
            for (let k in chartCanvases) {
                chartCanvases[k].width = chartCanvases[k].offsetWidth * window.devicePixelRatio;
                chartCanvases[k].height = chartCanvases[k].offsetHeight * window.devicePixelRatio;
            }
        };
