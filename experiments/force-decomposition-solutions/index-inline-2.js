// 变量定义
    let F_mag = 200; // 合力大小 (像素)
    let F1_angle = 30; // F1 角度 (度)
    let F2_mag = 150; // F2 大小 (像素)
    
    // 交互状态
    let isTwoSolutions = false;
    let activeSolIndex = 0; // 0: 解1高亮, 1: 解2高亮
    
    // 拖拽交互变量
    let dragTarget = null; // 'F', 'ANGLE', 'F2', null
    const HANDLE_RADIUS = 10;
    
    let canvas;
    let originX, originY;
    
    // DOM 元素
    const statusCard = document.getElementById('statusCard');
    const statusText = document.getElementById('statusText');
    const statusDesc = document.getElementById('statusDesc');
    const statusIcon = document.getElementById('statusIcon');

    function setup() {
      const container = document.getElementById('canvas-container');
      const w = container.clientWidth;
      const h = container.clientHeight;
      
      canvas = createCanvas(w, h);
      canvas.parent('canvas-container');
      
      originX = w / 4;
      originY = h / 2 + 100;
      
      textFont('sans-serif');
    }

    function windowResized() {
      const container = document.getElementById('canvas-container');
      resizeCanvas(container.clientWidth, container.clientHeight);
      originX = width / 4;
      originY = height / 2 + 100;
    }

    function draw() {
      background(249, 250, 251); // bg-gray-50
      
      // 重置状态标记
      isTwoSolutions = false;
      
      // 坐标系变换
      translate(originX, originY);
      // 翻转Y轴，使向上为正，符合物理习惯
      scale(1, -1); 
      
      // 1. 绘制合力 F (红色)
      // F 固定水平向右
      let F_vec = createVector(F_mag, 0);
      drawArrow(createVector(0, 0), F_vec, '#EF4444', 3, 'F');

      // 2. 绘制 F1 的方向线 (蓝色虚线)
      let dirVec = p5.Vector.fromAngle(radians(F1_angle));
      dirVec.mult(width); // 足够长
      push();
      stroke('#93C5FD'); // blue-300
      strokeWeight(2);
      drawingContext.setLineDash([5, 5]);
      line(0, 0, dirVec.x, dirVec.y);
      pop();
      
      // 标注角度
      drawAngleArc(F1_angle);

      // 3. 绘制 F2 的轨迹圆 (绿色虚线)
      // 圆心在 F 的终点
      push();
      noFill();
      stroke('#6EE7B7'); // green-300
      strokeWeight(2);
      drawingContext.setLineDash([5, 5]);
      ellipse(F_vec.x, F_vec.y, F2_mag * 2, F2_mag * 2);
      pop();

      // 4. 计算并绘制解
      calculateAndDrawSolutions(F_vec);
      
      // 5. 绘制交互手柄 (放在最上层)
      drawHandles(F_vec);
      
      // 6. 绘制参数数值标签
      drawLabels(F_vec);
    }
    
    // 绘制参数数值标签
    function drawLabels(F_vec) {
      push();
      scale(1, -1); // 文字翻转
      textSize(14);
      textStyle(BOLD);
      
      // F 标签
      drawLabelTag(`F = ${Math.round(F_mag)} N`, F_vec.x / 2, -10, '#EF4444', 'bottom');
      
      // F1 角度标签
      let angleVec = p5.Vector.fromAngle(radians(F1_angle)).mult(80);
      drawLabelTag(`&theta; = ${Math.round(F1_angle)}&deg;`, angleVec.x, -angleVec.y, '#3B82F6', 'left');
      
      // F2 大小标签 (跟随 F2 手柄)
      let f2HandleVec = createVector(F_vec.x, F_vec.y + F2_mag);
      drawLabelTag(`F2 = ${Math.round(F2_mag)} N`, f2HandleVec.x, -f2HandleVec.y - 15, '#10B981', 'bottom');
      
      pop();
    }
    
    function drawLabelTag(txt, x, y, colorStr, align) {
      push();
      fill(255);
      stroke(colorStr);
      strokeWeight(1);
      rectMode(CENTER);
      
      let w = textWidth(txt) + 16;
      let h = 24;
      
      // 简单的背景框
      fill('rgba(255, 255, 255, 0.9)');
      stroke(colorStr);
      rect(x, y, w, h, 4);
      
      fill(colorStr);
      noStroke();
      textAlign(CENTER, CENTER);
      text(txt, x, y + 1);
      pop();
    }
    
    // 绘制交互手柄
    function drawHandles(F_vec) {
      // F Handle (红色)
      drawHandle(F_vec.x, F_vec.y, '#EF4444', dragTarget === 'F');
      
      // Angle Handle (蓝色)
      let angleVec = p5.Vector.fromAngle(radians(F1_angle)).mult(150);
      drawHandle(angleVec.x, angleVec.y, '#3B82F6', dragTarget === 'ANGLE');
      
      // F2 Handle (绿色) - 放在圆上，F终点正上方
      let f2HandleVec = createVector(F_vec.x, F_vec.y + F2_mag);
      drawHandle(f2HandleVec.x, f2HandleVec.y, '#10B981', dragTarget === 'F2');
    }
    
    function drawHandle(x, y, color, isActive) {
      push();
      fill(255);
      stroke(color);
      strokeWeight(isActive ? 3 : 2);
      if (isActive) {
        drawingContext.shadowBlur = 10;
        drawingContext.shadowColor = color;
      }
      circle(x, y, isActive ? 16 : 12);
      fill(color);
      noStroke();
      circle(x, y, isActive ? 8 : 6);
      pop();
    }

    function calculateAndDrawSolutions(F_vec) {
      // 几何分析
      let theta = radians(F1_angle);
      let d = F_mag * sin(theta);
      
      // 状态判断
      let state = '';
      let desc = '';
      let colorClass = '';
      let icon = '';
      
      let tolerance = 1.0;

      if (F2_mag < d - tolerance) {
        // 无解
        state = '无解';
        desc = `F2 (${Math.round(F2_mag)}) 太短了，够不到 F1 的方向线 (最短需 ${Math.round(d)})`;
        colorClass = 'border-gray-400 bg-gray-50';
        icon = '🚫';
        
        drawPerpendicular(F_vec, theta);
        
      } else if (Math.abs(F2_mag - d) <= tolerance) {
        // 唯一解 (垂直)
        state = '唯一解 (最小值)';
        desc = `F2 垂直于 F1，此时 F2 取得最小值`;
        colorClass = 'border-yellow-400 bg-yellow-50';
        icon = '✨';
        
        let f1_len = F_mag * cos(theta);
        let F1_vec = p5.Vector.fromAngle(theta).mult(f1_len);
        
        drawSolution(F1_vec, F_vec, 255);
        drawPerpendicular(F_vec, theta);

      } else if (F2_mag > d && F2_mag < F_mag) {
        // 两解
        state = '两解';
        desc = `F&middot;sin&theta; < F2 < F，存在两个可能的三角形`;
        colorClass = 'border-purple-500 bg-purple-50';
        icon = '✌️';
        isTwoSolutions = true;
        
        let a = 1;
        let b = -2 * F_mag * cos(theta);
        let c = F_mag * F_mag - F2_mag * F2_mag;
        
        let delta = Math.sqrt(b*b - 4*a*c);
        let x1 = (-b + delta) / (2*a);
        let x2 = (-b - delta) / (2*a);
        
        let F1_vec_1 = p5.Vector.fromAngle(theta).mult(x1);
        let F1_vec_2 = p5.Vector.fromAngle(theta).mult(x2);
        
        // 根据 activeSolIndex 决定高亮
        let alpha1 = activeSolIndex === 0 ? 255 : 60;
        let style1 = activeSolIndex === 0 ? 'solid' : 'dashed';
        drawSolution(F1_vec_1, F_vec, alpha1, "解1", style1);
        
        let alpha2 = activeSolIndex === 1 ? 255 : 60;
        let style2 = activeSolIndex === 1 ? 'solid' : 'dashed';
        drawSolution(F1_vec_2, F_vec, alpha2, "解2", style2);

        drawClickHint();

      } else if (F2_mag >= F_mag) {
        // 唯一解 (单向)
        state = '唯一解';
        desc = `F2 &ge; F，F2 与 F1 方向线只有一个正向交点`;
        colorClass = 'border-green-500 bg-green-50';
        icon = '✅';
        
        let a = 1;
        let b = -2 * F_mag * cos(theta);
        let c = F_mag * F_mag - F2_mag * F2_mag;
        
        let delta = Math.sqrt(b*b - 4*a*c);
        let x1 = (-b + delta) / (2*a);
        
        let F1_vec = p5.Vector.fromAngle(theta).mult(x1);
        drawSolution(F1_vec, F_vec, 255);
      }

      // 更新 UI
      if (statusText.textContent !== state) {
        statusText.textContent = state;
        statusDesc.textContent = desc;
        statusIcon.textContent = icon;
        statusCard.className = `glass-panel px-6 py-4 rounded-full border-l-8 transition-all duration-300 shadow-lg flex items-center justify-between gap-4 ${colorClass}`;
      }
    }

    function drawSolution(F1_vec, F_vec, alpha, labelSuffix = "", style = 'solid') {
      let c1 = color('#3B82F6');
      c1.setAlpha(alpha);
      drawArrow(createVector(0,0), F1_vec, c1, 3, labelSuffix ? `F1(${labelSuffix})` : "F1", style);
      
      let start = F1_vec.copy();
      let end = F_vec.copy();
      let c2 = color('#10B981');
      c2.setAlpha(alpha);
      
      drawArrow(start, p5.Vector.sub(end, start), c2, 3, labelSuffix ? `F2(${labelSuffix})` : "F2", style);
    }

    function drawClickHint() {
      push();
      scale(1, -1);
      fill(100);
      noStroke();
      textAlign(CENTER);
      textSize(14);
      text("👆 点击画面切换解的视图", 0, -height/2 + 40);
      pop();
    }

    // 鼠标点击事件
    function mousePressed() {
      let mx = mouseX - originX;
      let my = -(mouseY - originY);
      
      if (dist(mx, my, F_mag, 0) < HANDLE_RADIUS * 2) {
        dragTarget = 'F';
        return;
      }
      
      let angleVec = p5.Vector.fromAngle(radians(F1_angle)).mult(150);
      if (dist(mx, my, angleVec.x, angleVec.y) < HANDLE_RADIUS * 2) {
        dragTarget = 'ANGLE';
        return;
      }
      
      let f2HandleVec = createVector(F_mag, F2_mag); // 简化检测区域
      // 更精确的检测：检测 F 终点正上方的点
      if (dist(mx, my, F_mag, F2_mag) < HANDLE_RADIUS * 2) {
        dragTarget = 'F2';
        return;
      }

      if (mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height) {
        if (isTwoSolutions) {
          activeSolIndex = 1 - activeSolIndex;
        }
      }
    }
    
    function mouseDragged() {
      if (!dragTarget) return;
      
      let mx = mouseX - originX;
      let my = -(mouseY - originY);
      
      if (dragTarget === 'F') {
        F_mag = constrain(mx, 100, 300);
      } else if (dragTarget === 'ANGLE') {
        let v = createVector(mx, my);
        let ang = degrees(v.heading());
        F1_angle = constrain(ang, 15, 75);
      } else if (dragTarget === 'F2') {
        let fEnd = createVector(F_mag, 0);
        let mouseVec = createVector(mx, my);
        let d = p5.Vector.dist(fEnd, mouseVec);
        F2_mag = constrain(d, 50, 350);
      }
    }
    
    function mouseReleased() {
      dragTarget = null;
    }
    
    function mouseMoved() {
      let mx = mouseX - originX;
      let my = -(mouseY - originY);
      
      let hover = false;
      if (dist(mx, my, F_mag, 0) < HANDLE_RADIUS) hover = true;
      let angleVec = p5.Vector.fromAngle(radians(F1_angle)).mult(150);
      if (dist(mx, my, angleVec.x, angleVec.y) < HANDLE_RADIUS) hover = true;
      if (dist(mx, my, F_mag, F2_mag) < HANDLE_RADIUS) hover = true;
      
      cursor(hover ? 'pointer' : 'default');
    }

    function drawPerpendicular(F_vec, theta) {
      let d = F_mag * sin(theta);
      let distOnF1 = F_mag * cos(theta);
      let p = p5.Vector.fromAngle(theta).mult(distOnF1);
      
      push();
      stroke('#9CA3AF');
      drawingContext.setLineDash([2, 2]);
      line(F_vec.x, F_vec.y, p.x, p.y);
      
      noStroke();
      fill('#9CA3AF');
      circle(p.x, p.y, 4);
      pop();
    }

    function drawArrow(base, vec, myColor, weight, label, style = 'solid') {
      push();
      stroke(myColor);
      strokeWeight(weight);
      fill(myColor);
      
      if (style === 'dashed') {
        drawingContext.setLineDash([5, 5]);
      }

      translate(base.x, base.y);
      line(0, 0, vec.x, vec.y);
      rotate(vec.heading());
      let arrowSize = 7;
      translate(vec.mag() - arrowSize, 0);
      
      drawingContext.setLineDash([]);
      triangle(0, arrowSize / 2, 0, -arrowSize / 2, arrowSize, 0);
      
      if (label) {
        scale(1, -1);
        noStroke();
        textSize(14);
        textAlign(LEFT, CENTER);
        text(label, 10, 0);
      }
      pop();
    }
    
    function drawAngleArc(angleDeg) {
      push();
      noFill();
      stroke('#6B7280');
      strokeWeight(1);
      arc(0, 0, 60, 60, 0, radians(angleDeg));
      
      scale(1, -1);
      noStroke();
      fill('#6B7280');
      textSize(12);
      text(angleDeg + "&deg;", 35, -10);
      pop();
    }
