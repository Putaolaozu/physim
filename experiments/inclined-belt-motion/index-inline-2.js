// 全局变量
    let currentDirection = 'up';
    let currentMotionType = 'up-1';
    let playSpeed = 1.0;
    let isPlaying = false;
    let animationFrame = null;
    let startTime = 0;
    let elapsedTime = 0;

    // Canvas 上下文
    const beltCanvas = document.getElementById('beltCanvas');
    const beltCtx = beltCanvas.getContext('2d');
    const chartCanvas = document.getElementById('chartCanvas');
    const chartCtx = chartCanvas.getContext('2d');

    // 物理参数
    const BELT_SPEED = 2.0; // 传送带速度 m/s
    const BELT_ANGLE = 30; // 传送带倾角（度）
    const G = 10; // 重力加速度 m/s&sup2;

    // 图片资源
    const boxImg = new Image();
    boxImg.src = 'vendor/pLBZSeSqhxK6PVs925Luk7.jpg';
    const arrowUpImg = new Image();
    arrowUpImg.src = 'vendor/ZHvXYYPhDfVvjfz3U7p8TD.jpg';
    const arrowDownImg = new Image();
    arrowDownImg.src = 'vendor/QjwDnkYvazD72AtYAeGWBL.jpg';

    // 运动参数配置（确保物块最终离开传送带，需要位移>11米）
    const motionConfigs = {
      'up-1': { // 向上一直加速（速度始终<传送带速度2.0 m/s）
        phases: [
          { duration: 14, a: 0.13, vStart: 0, vEnd: 1.82 }
        ]
      },
      'up-2': { // 向上先加速后匀速（共速时速度=2.0 m/s）
        phases: [
          { duration: 1.33, a: 1.5, vStart: 0, vEnd: 2.0 },
          { duration: 6.67, a: 0, vStart: 2.0, vEnd: 2.0 }
        ]
      },
      'down-1': { // 向下一直加速（速度始终<传送带速度2.0 m/s）
        phases: [
          { duration: 13, a: 0.14, vStart: 0, vEnd: 1.82 }
        ]
      },
      'down-2': { // 向下先加速后匀速（共速时速度=2.0 m/s）
        phases: [
          { duration: 1.0, a: 2.0, vStart: 0, vEnd: 2.0 },
          { duration: 6.0, a: 0, vStart: 2.0, vEnd: 2.0 }
        ]
      },
      'down-3': { // 向下先a1加速后a2加速（第一阶段共速时速度=2.0 m/s）
        phases: [
          { duration: 1.0, a: 2.0, vStart: 0, vEnd: 2.0 },
          { duration: 6.0, a: 0.5, vStart: 2.0, vEnd: null }
        ]
      }
    };

    // 计算当前速度和位置
    function getMotionState(t) {
      const config = motionConfigs[currentMotionType];
      let accumulatedTime = 0;
      let accumulatedDist = 0;
      let currentV = 0;
      let currentA = 0;
      let frictionDir = '';

      for (let phase of config.phases) {
        if (t <= accumulatedTime + phase.duration) {
          const phaseTime = t - accumulatedTime;
          currentV = phase.vStart + phase.a * phaseTime;
          currentA = phase.a;
          const phaseDist = phase.vStart * phaseTime + 0.5 * phase.a * phaseTime * phaseTime;
          accumulatedDist += phaseDist;

          // 判断摩擦力方向
          if (currentV < BELT_SPEED) {
            frictionDir = currentDirection === 'up' ? '向上' : '向下';
          } else if (currentV > BELT_SPEED) {
            frictionDir = currentDirection === 'up' ? '向下' : '向上';
          } else {
            frictionDir = '无滑动摩擦力';
          }

          return { v: currentV, dist: accumulatedDist, a: currentA, frictionDir };
        }
        accumulatedTime += phase.duration;
        const phaseDist = phase.vStart * phase.duration + 0.5 * phase.a * phase.duration * phase.duration;
        accumulatedDist += phaseDist;
      }

      // 超出时间范围，返回最后状态
      const lastPhase = config.phases[config.phases.length - 1];
      currentV = lastPhase.vEnd || (lastPhase.vStart + lastPhase.a * lastPhase.duration);
      return { v: currentV, dist: accumulatedDist, a: 0, frictionDir: '无滑动摩擦力' };
    }

    // 绘制传送带场景
    function drawBelt(t) {
      beltCtx.clearRect(0, 0, beltCanvas.width, beltCanvas.height);

      const centerY = beltCanvas.height / 2;
      const beltWidth = 600;
      const beltHeight = 80;
      // 向上传送：-30&deg;，向下传送：150&deg;（顺时针旋转180&deg;-30&deg;）
      const angle = currentDirection === 'up' ? -BELT_ANGLE * Math.PI / 180 : (180 - BELT_ANGLE) * Math.PI / 180;

      beltCtx.save();
      beltCtx.translate(beltCanvas.width / 2, centerY);
      beltCtx.rotate(angle);

      // 绘制传送带
      beltCtx.fillStyle = '#555';
      beltCtx.fillRect(-beltWidth / 2, -beltHeight / 2, beltWidth, beltHeight);

      // 绘制白色传送带纹理（垂直于传送带的线条，以传送带速度2.0m/s运动）
      // 物体位置缩放比例是50像素/米，所以白线速度也要使用相同比例
      // 白线速度 = 2.0 m/s &times; 50 像素/m = 100 像素/s
      const patternOffset = (t * BELT_SPEED * 50) % 20;
      beltCtx.strokeStyle = '#ffffff';
      beltCtx.lineWidth = 2;
      
      // 绘制垂直于传送带的白色线条
      for (let i = -beltWidth / 2 - 20 + patternOffset; i < beltWidth / 2 + beltHeight; i += 20) {
        beltCtx.beginPath();
        beltCtx.moveTo(i, -beltHeight / 2);
        beltCtx.lineTo(i, beltHeight / 2);
        beltCtx.stroke();
      }

      // 绘制物体
      const state = getMotionState(t);
      const objX = -beltWidth / 2 + 50 + state.dist * 50; // 增加缩放比例，确保能离开传送带
      const objSize = 40;

      if (boxImg.complete) {
        beltCtx.drawImage(boxImg, objX - objSize / 2, -objSize / 2, objSize, objSize);
      } else {
        beltCtx.fillStyle = '#FF8941';
        beltCtx.fillRect(objX - objSize / 2, -objSize / 2, objSize, objSize);
      }

      // 绘制摩擦力箭头
      const arrowImg = state.frictionDir === '向上' ? arrowUpImg : arrowDownImg;
      if (state.frictionDir !== '无滑动摩擦力' && arrowImg.complete) {
        const arrowSize = 30;
        const arrowY = state.frictionDir === '向上' ? -objSize - 20 : objSize + 20;
        beltCtx.drawImage(arrowImg, objX - arrowSize / 2, arrowY - arrowSize / 2, arrowSize, arrowSize);
      }

      beltCtx.restore();

      // 更新显示
      document.getElementById('objSpeed').textContent = state.v.toFixed(2) + ' m/s';
      document.getElementById('frictionDir').textContent = state.frictionDir;
    }

    // 绘制v-t图像
    let chartData = [{ t: 0, v: 0 }]; // 初始化时包含原点
    function drawChart(t) {
      const state = getMotionState(t);
      
      // 确保chartData始终包含原点
      if (chartData.length === 0 || chartData[0].t !== 0) {
        chartData = [{ t: 0, v: 0 }];
      }
      
      // 添加当前数据点（避免重复）
      if (t > 0 && (chartData.length === 1 || t > chartData[chartData.length - 1].t)) {
        chartData.push({ t, v: state.v });
      }

      // 限制数据点数量，但保留原点
      if (chartData.length > 500) {
        // 保留第一个点(原点)和最后499个点
        chartData = [chartData[0], ...chartData.slice(-499)];
      }

      chartCtx.clearRect(0, 0, chartCanvas.width, chartCanvas.height);

      // 绘制坐标轴
      const padding = 50;
      const chartWidth = chartCanvas.width - 2 * padding;
      const chartHeight = chartCanvas.height - 2 * padding;

      chartCtx.strokeStyle = '#0C0302';
      chartCtx.lineWidth = 2;
      chartCtx.beginPath();
      chartCtx.moveTo(padding, padding);
      chartCtx.lineTo(padding, chartCanvas.height - padding);
      chartCtx.lineTo(chartCanvas.width - padding, chartCanvas.height - padding);
      chartCtx.stroke();

      // 绘制标签
      chartCtx.fillStyle = '#0C0302';
      chartCtx.font = '14px sans-serif';
      chartCtx.fillText('v (m/s)', 10, 30);
      chartCtx.fillText('t (s)', chartCanvas.width - 60, chartCanvas.height - 10);

      // 使用固定的速度范围（0-4 m/s）确保比例一致
      const maxVRange = 4.0;
      
      // 绘制参考线（传送带速度）
      const beltSpeedY = chartCanvas.height - padding - (BELT_SPEED / maxVRange) * chartHeight;
      chartCtx.strokeStyle = '#FF5600';
      chartCtx.lineWidth = 1;
      chartCtx.setLineDash([5, 5]);
      chartCtx.beginPath();
      chartCtx.moveTo(padding, beltSpeedY);
      chartCtx.lineTo(chartCanvas.width - padding, beltSpeedY);
      chartCtx.stroke();
      chartCtx.setLineDash([]);
      chartCtx.fillStyle = '#FF5600';
      chartCtx.fillText('v带 = 2.0 m/s', chartCanvas.width - padding - 100, beltSpeedY - 5);

      // 绘制曲线（确保从坐标原点(0,0)开始）
      if (chartData.length > 0) {
        chartCtx.strokeStyle = '#FF8941';
        chartCtx.lineWidth = 3;
        
        // 使用固定的时间和速度范围
        const totalDuration = motionConfigs[currentMotionType].phases.reduce((sum, p) => sum + p.duration, 0);
        const maxVRange = 4.0; // 固定速度范围0-4 m/s
        
        // 确保从原点开始绘制
        chartCtx.beginPath();
        
        // 第一个点必须是原点(0,0)
        const originX = padding;
        const originY = chartCanvas.height - padding;
        chartCtx.moveTo(originX, originY);
        
        // 绘制后续点
        for (let i = 1; i < chartData.length; i++) {
          const x = padding + (chartData[i].t / totalDuration) * chartWidth;
          const y = chartCanvas.height - padding - (chartData[i].v / maxVRange) * chartHeight;
          chartCtx.lineTo(x, y);
        }
        chartCtx.stroke();
      }
    }

    // 动画循环
    function animate(timestamp) {
      if (!isPlaying) return;

      if (startTime === 0) {
        startTime = timestamp;
      }

      const deltaTime = (timestamp - startTime) / 1000 * playSpeed;
      elapsedTime = deltaTime;

      // 检查是否结束
      const totalDuration = motionConfigs[currentMotionType].phases.reduce((sum, p) => sum + p.duration, 0);
      if (elapsedTime >= totalDuration) {
        isPlaying = false;
        document.getElementById('playBtn').textContent = '▶ 播放';
        return;
      }

      drawBelt(elapsedTime);
      drawChart(elapsedTime);

      animationFrame = requestAnimationFrame(animate);
    }

    // 播放/暂停
    document.getElementById('playBtn').addEventListener('click', function() {
      if (isPlaying) {
        isPlaying = false;
        this.textContent = '▶ 播放';
        cancelAnimationFrame(animationFrame);
      } else {
        isPlaying = true;
        this.textContent = '⏸ 暂停';
        startTime = 0;
        animationFrame = requestAnimationFrame(animate);
      }
    });

    // 重置
    document.getElementById('resetBtn').addEventListener('click', function() {
      isPlaying = false;
      document.getElementById('playBtn').textContent = '▶ 播放';
      cancelAnimationFrame(animationFrame);
      startTime = 0;
      elapsedTime = 0;
      chartData = [{ t: 0, v: 0 }]; // 重置时包含原点
      drawBelt(0);
      drawChart(0);
    });

    // 速度调节
    document.getElementById('speedSlider').addEventListener('input', function() {
      playSpeed = parseFloat(this.value);
      document.getElementById('speedValue').textContent = playSpeed.toFixed(1);
    });

    // 传送方向切换
    document.querySelectorAll('[data-direction]').forEach(btn => {
      btn.addEventListener('click', function() {
        document.querySelectorAll('[data-direction]').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        currentDirection = this.dataset.direction;

        // 切换运动类型选项
        if (currentDirection === 'up') {
          document.getElementById('motionTypesUp').classList.remove('hidden');
          document.getElementById('motionTypesDown').classList.add('hidden');
          currentMotionType = 'up-1';
          document.querySelector('[data-type="up-1"]').classList.add('active');
        } else {
          document.getElementById('motionTypesUp').classList.add('hidden');
          document.getElementById('motionTypesDown').classList.remove('hidden');
          currentMotionType = 'down-1';
          document.querySelector('[data-type="down-1"]').classList.add('active');
        }

        // 重置动画
        document.getElementById('resetBtn').click();
      });
    });

    // 运动类型切换
    document.querySelectorAll('[data-type]').forEach(btn => {
      btn.addEventListener('click', function() {
        const parent = this.parentElement;
        parent.querySelectorAll('.btn-option').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        currentMotionType = this.dataset.type;

        // 重置动画
        document.getElementById('resetBtn').click();
      });
    });

    // 初始化
    drawBelt(0);
    drawChart(0);
