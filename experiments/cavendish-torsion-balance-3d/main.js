'use strict';
// domain check removed for authorized deployment
    
    // THREE is provided by the local classic build.
    const { OrbitControls } = THREE;

    
    let scene, camera, renderer, controls;
    let tBarGroup, bigBallL, bigBallR;
    let mirror, laserLine, lightSpot, scaleGroup;
    
    
    const R_BIG = 0.6;        
    const R_SMALL = 0.25;     
    const ARM_HALF_LEN = 3;   
    const K_FACTOR = 0.015;   

    init();
    animate();

    function init() {
        
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0xffffff);

        camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(15, 8, 20);

        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        document.body.appendChild(renderer.domElement);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        
        scene.add(new THREE.AmbientLight(0xffffff, 0.8));
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
        dirLight.position.set(10, 20, 10);
        scene.add(dirLight);

        
        const supportMat = new THREE.MeshStandardMaterial({ color: 0x95a5a6 });
        const support = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1), supportMat);
        support.rotation.z = Math.PI/2;
        support.position.y = 8.2;
        scene.add(support);

        const fiber = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 6), new THREE.MeshBasicMaterial({color: 0x000000}));
        fiber.position.y = 5.2;
        scene.add(fiber);

        
        tBarGroup = new THREE.Group();
        tBarGroup.position.y = 2.2;
        scene.add(tBarGroup);

        const metalMat = new THREE.MeshStandardMaterial({ color: 0x95a5a6, metalness: 0.8, roughness: 0.2 });
        const hBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, ARM_HALF_LEN * 2), metalMat);
        hBar.rotation.z = Math.PI / 2;
        tBarGroup.add(hBar);

        
        mirror = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 0.6, 0.04), 
            new THREE.MeshStandardMaterial({ color: 0xe0e0e0, metalness: 1, roughness: 0 })
        );
        mirror.position.y = 0.6;
        tBarGroup.add(mirror);

        
        const smallBallGeo = new THREE.SphereGeometry(R_SMALL, 32, 32);
        const smallBallMat = new THREE.MeshStandardMaterial({ color: 0xbdc3c7 });
        const m1 = new THREE.Mesh(smallBallGeo, smallBallMat);
        m1.position.x = -ARM_HALF_LEN;
        tBarGroup.add(m1);
        const m2 = new THREE.Mesh(smallBallGeo, smallBallMat);
        m2.position.x = ARM_HALF_LEN;
        tBarGroup.add(m2);

        
        const bigBallMat = new THREE.MeshStandardMaterial({ color: 0x34495e});
        const bigBallGeo = new THREE.SphereGeometry(R_BIG, 32, 32); 
        bigBallL = new THREE.Mesh(bigBallGeo, bigBallMat);
        bigBallR = new THREE.Mesh(bigBallGeo, bigBallMat);
        scene.add(bigBallL);
        scene.add(bigBallR);

        
        scaleGroup = new THREE.Group();
        scene.add(scaleGroup);

        
        const canvas = document.createElement('canvas');
        canvas.width = 1024; canvas.height = 128;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'white'; ctx.fillRect(0,0,1024,128);
        ctx.strokeStyle = '#333'; ctx.lineWidth = 2;
        for(let i=0; i<=100; i++) {
            let x = i * (1024/100);
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, i%10==0?60:30); ctx.stroke();
        }
        const scaleTex = new THREE.CanvasTexture(canvas);
        const scaleMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(16, 1.2), 
            new THREE.MeshBasicMaterial({ map: scaleTex, side: THREE.DoubleSide })
        );
        scaleMesh.position.set(0, 2.3, 0); 
        scaleGroup.add(scaleMesh);

        
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), new THREE.MeshBasicMaterial({color: 0x000}));
        lamp.position.set(2.0, 2.8, 0.1); 
        scaleGroup.add(lamp);

        
        laserLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({color: 0xff0000}));
        scene.add(laserLine);

        
        lightSpot = new THREE.Mesh(
            new THREE.SphereGeometry(0.08, 16, 16), 
            new THREE.MeshBasicMaterial({color: 0xff0000})
        );
        scene.add(lightSpot);

        window.addEventListener('resize', onWindowResize);
    }

    function onWindowResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    function updateLogic() {
        
        let rVal = parseFloat(document.getElementById('distSlider').value);
        let lVal = parseFloat(document.getElementById('scaleDistSlider').value);

        
        const collisionThreshold = R_BIG + R_SMALL + 0.01;
        if(rVal < collisionThreshold) {
            rVal = collisionThreshold;
            document.getElementById('warning').style.display = 'block';
        } else {
            document.getElementById('warning').style.display = 'none';
        }
        document.getElementById('rLabel').innerText = rVal.toFixed(2) + " m";
        document.getElementById('lLabel').innerText = lVal.toFixed(1) + " m";

        
        bigBallL.position.set(-ARM_HALF_LEN, 2.2, rVal);
        bigBallR.position.set(ARM_HALF_LEN, 2.2, -rVal);

        
        scaleGroup.position.z = lVal;

        
        
        const targetTheta = (1 / (rVal * rVal)) * K_FACTOR;
        tBarGroup.rotation.y += (targetTheta - tBarGroup.rotation.y) * 0.05;

        
        const mirrorPos = new THREE.Vector3();
        mirror.getWorldPosition(mirrorPos);
        
        
        const sourcePos = new THREE.Vector3(2.0, 2.8, lVal);
        
        
        const incident = new THREE.Vector3().subVectors(mirrorPos, sourcePos).normalize();
        
        
        const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(tBarGroup.quaternion);
        
        
        const reflectVec = incident.clone().reflect(normal).normalize();
        
        
        const t = (lVal - mirrorPos.z) / reflectVec.z;
        const intersect = mirrorPos.clone().add(reflectVec.multiplyScalar(t));

        
        laserLine.geometry.setFromPoints([sourcePos, mirrorPos, intersect]);
        lightSpot.position.copy(intersect);

        
        document.getElementById('thetaVal').innerText = tBarGroup.rotation.y.toFixed(5);
        document.getElementById('sVal').innerText = (intersect.x * 10).toFixed(2);
    }

    function animate() {
        requestAnimationFrame(animate);
        updateLogic();
        controls.update();
        renderer.render(scene, camera);
    }