// 全局变量
    let molecules = [];
    let containerWidth = 800;
    let containerHeight = 450;
    let containerDepth = 450;
    let pistonPosition = 0.5; // 活塞位置比例 (0-1)
    let isPaused = false;
    let collisionCount = 0;
    let lastCollisionTime = 0;
    let collisionRate = 0;
    let moleculeSpeed = 12;
    let temperature = 300; // 温度（K）
    let moleculeNumber = 150; // 分子数量
    let trackedMolecule = null; // 红色追踪分子
    
    // 分子类
    class Molecule {
      constructor(isTracked = false) {
        this.isTracked = isTracked;
        this.reset();
      }
      
      reset() {
        const maxX = -containerWidth/2 + pistonPosition * containerWidth;
        this.pos = createVector(
          random(-containerWidth/2, maxX - 10),
          random(-containerHeight/2, containerHeight/2),
          random(-containerDepth/2, containerDepth/2)
        );
        this.vel = p5.Vector.random3D().mult(moleculeSpeed);
        this.radius = 4;
      }
      
      update() {
        if (isPaused) return;
        
        this.pos.add(this.vel);
        
        // 碰撞检测 - 容器壁
        if (this.pos.x - this.radius < -containerWidth/2) {
          this.pos.x = -containerWidth/2 + this.radius;
          this.vel.x *= -1;
          collisionCount++;
        }
        if (this.pos.y - this.radius < -containerHeight/2 || 
            this.pos.y + this.radius > containerHeight/2) {
          this.vel.y *= -1;
          collisionCount++;
        }
        if (this.pos.z - this.radius < -containerDepth/2 || 
            this.pos.z + this.radius > containerDepth/2) {
          this.vel.z *= -1;
          collisionCount++;
        }
        
        // 碰撞检测 - 活塞
        const pistonX = -containerWidth/2 + pistonPosition * containerWidth;
        if (this.pos.x + this.radius > pistonX) {
          this.pos.x = pistonX - this.radius;
          this.vel.x *= -1;
          collisionCount++;
        }
      }
      
      display() {
        push();
        translate(this.pos.x, this.pos.y, this.pos.z);
        if (this.isTracked) {
          // 明亮的蓝色追踪分子
          ambientMaterial(100, 150, 255);
          specularMaterial(150, 200, 255);
          emissiveMaterial(80, 130, 255, 40);
          shininess(80);
          sphere(this.radius * 1.5);
        } else {
          // 明亮的蓝色小球
          ambientMaterial(96, 165, 250);
          noStroke();
          sphere(this.radius);
        }
        noStroke();
        pop();
      }
    }
    
    function setup() {
      let canvas = createCanvas(1000, 750, WEBGL);
      canvas.parent('canvas-container');
      
      // 初始化分子（全部为普通分子，无追踪分子）
      for (let i = 0; i < moleculeNumber; i++) {
        molecules.push(new Molecule(false));
      }
      
      // 事件监听
      document.getElementById('pistonSlider').addEventListener('input', function(e) {
        pistonPosition = e.target.value / 100;
        document.getElementById('pistonPosLabel').textContent = e.target.value + '%';
        updateVolume();
        
        // 重新定位超出范围的分子
        molecules.forEach(m => {
          const pistonX = -containerWidth/2 + pistonPosition * containerWidth;
          if (m.pos.x > pistonX - m.radius) {
            m.pos.x = pistonX - m.radius - 5;
          }
        });
      });
      
      document.getElementById('tempSlider').addEventListener('input', function(e) {
        temperature = parseInt(e.target.value);
        document.getElementById('tempLabel').textContent = temperature + 'K';
        
        // 温度影响分子速度：v ∝ √T
        moleculeSpeed = 6 + Math.sqrt(temperature / 40) * 3;
        molecules.forEach(m => {
          m.vel.setMag(moleculeSpeed);
        });
        updateVolume(); // 更新压强
      });
      
      document.getElementById('moleculeSlider').addEventListener('input', function(e) {
        const newNumber = parseInt(e.target.value);
        document.getElementById('moleculeLabel').textContent = newNumber;
        
        if (newNumber > molecules.length) {
          // 增加分子
          for (let i = molecules.length; i < newNumber; i++) {
            molecules.push(new Molecule(false));
          }
        } else if (newNumber < molecules.length) {
          // 减少分子
          molecules = molecules.slice(0, newNumber);
        }
        moleculeNumber = newNumber;
        document.getElementById('moleculeCount').textContent = molecules.length;
        updateVolume(); // 更新压强
      });
      
      document.getElementById('pauseBtn').addEventListener('click', function() {
        isPaused = !isPaused;
        this.textContent = isPaused ? '继续' : '暂停';
      });
      
      document.getElementById('resetBtn').addEventListener('click', function() {
        pistonPosition = 0.5;
        temperature = 300;
        moleculeSpeed = 12;
        moleculeNumber = 150;
        document.getElementById('pistonSlider').value = 50;
        document.getElementById('tempSlider').value = 300;
        document.getElementById('moleculeSlider').value = 150;
        document.getElementById('pistonPosLabel').textContent = '50%';
        document.getElementById('tempLabel').textContent = '300K';
        document.getElementById('moleculeLabel').textContent = '150';
        
        // 重置分子数组（全部为普通分子）
        molecules = [];
        for (let i = 0; i < moleculeNumber; i++) {
          molecules.push(new Molecule(false));
        }
        molecules.forEach(m => m.reset());
        collisionCount = 0;
        updateVolume();
      });
      
      updateVolume();
    }
    
    function draw() {
      background(15, 23, 42);
      
      // 强烈光照，让蓝色分子在深色背景下非常清晰
      ambientLight(150);
      directionalLight(255, 255, 255, 1, 1, -1);
      pointLight(96, 165, 250, 0, 0, 500);
      pointLight(34, 211, 238, 0, 0, -500);
      
      // 相机控制
      orbitControl();
      
      // 绘制固定容器外框
      push();
      stroke(6, 182, 212, 220);
      strokeWeight(4);
      noFill();
      
      // 左侧固定壁
      beginShape();
      vertex(-containerWidth/2, -containerHeight/2, -containerDepth/2);
      vertex(-containerWidth/2, -containerHeight/2, containerDepth/2);
      vertex(-containerWidth/2, containerHeight/2, containerDepth/2);
      vertex(-containerWidth/2, containerHeight/2, -containerDepth/2);
      endShape(CLOSE);
      
      // 右侧固定壁
      beginShape();
      vertex(containerWidth/2, -containerHeight/2, -containerDepth/2);
      vertex(containerWidth/2, -containerHeight/2, containerDepth/2);
      vertex(containerWidth/2, containerHeight/2, containerDepth/2);
      vertex(containerWidth/2, containerHeight/2, -containerDepth/2);
      endShape(CLOSE);
      
      // 上下前后边框
      stroke(6, 182, 212, 180);
      strokeWeight(3);
      
      // 顶部边框
      line(-containerWidth/2, -containerHeight/2, -containerDepth/2,
           containerWidth/2, -containerHeight/2, -containerDepth/2);
      line(-containerWidth/2, -containerHeight/2, containerDepth/2,
           containerWidth/2, -containerHeight/2, containerDepth/2);
      
      // 底部边框
      line(-containerWidth/2, containerHeight/2, -containerDepth/2,
           containerWidth/2, containerHeight/2, -containerDepth/2);
      line(-containerWidth/2, containerHeight/2, containerDepth/2,
           containerWidth/2, containerHeight/2, containerDepth/2);
      
      // 前后边框
      line(-containerWidth/2, -containerHeight/2, -containerDepth/2,
           -containerWidth/2, containerHeight/2, -containerDepth/2);
      line(containerWidth/2, -containerHeight/2, -containerDepth/2,
           containerWidth/2, containerHeight/2, -containerDepth/2);
      line(-containerWidth/2, -containerHeight/2, containerDepth/2,
           -containerWidth/2, containerHeight/2, containerDepth/2);
      line(containerWidth/2, -containerHeight/2, containerDepth/2,
           containerWidth/2, containerHeight/2, containerDepth/2);
      pop();
      
      // 绘制活塞（金属质感）
      push();
      translate(-containerWidth/2 + pistonPosition * containerWidth, 0, 0);
      // 活塞主体（减薄）
      ambientMaterial(100, 116, 139);
      specularMaterial(148, 163, 184);
      shininess(50);
      box(6, containerHeight, containerDepth);
      
      // 活塞边缘高光
      stroke(148, 163, 184, 180);
      strokeWeight(1);
      noFill();
      box(7, containerHeight + 2, containerDepth + 2);
      pop();
      
      // 更新和绘制分子
      molecules.forEach(m => {
        m.update();
        m.display();
      });
      
      // 计算碰撞频率
      if (millis() - lastCollisionTime > 1000) {
        collisionRate = collisionCount;
        collisionCount = 0;
        lastCollisionTime = millis();
        document.getElementById('collisionRate').textContent = collisionRate;
      }
    }
    
    function updateVolume() {
      const volume = Math.round(pistonPosition * containerWidth * containerHeight * containerDepth / 1000);
      document.getElementById('volumeDisplay').textContent = volume;
      document.getElementById('tempDisplay').textContent = temperature;
      
      // 计算压强 P = nRT/V
      // 使用相对值：假设标准状态下(273K, 1000cm³, 150分子) = 1 atm
      const R = 8.314; // 气体常数
      const n_relative = molecules.length / 150; // 相对物质的量
      const V_relative = volume / 1000; // 相对体积
      const T_relative = temperature / 273; // 相对温度
      
      // P = (n × T) / V (相对于标准大气压)
      const pressure = (n_relative * T_relative) / V_relative;
      document.getElementById('pressureDisplay').textContent = pressure.toFixed(2);
    }
