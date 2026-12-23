// 变量定义
      let amp1Slider,
        freq1Slider,
        phase1Slider,
        amp2Slider,
        freq2Slider,
        phase2Slider,
        speedSlider,
        timeScaleSlider;
      let valAmp1,
        valFreq1,
        valPhase1,
        valAmp2,
        valFreq2,
        valPhase2,
        valSpeed,
        valTimeScale;
      let time = 0;
      let isSingleWave = false; // 模式切换变量

      // p5.js Setup
      function setup() {
        const container = document.getElementById("canvas-container");
        const canvas = createCanvas(
          container.offsetWidth,
          container.offsetHeight,
        );
        canvas.parent("canvas-container");

        // 获取DOM元素
        amp1Slider = document.getElementById("amp1");
        freq1Slider = document.getElementById("freq1");
        phase1Slider = document.getElementById("phase1");
        amp2Slider = document.getElementById("amp2");
        freq2Slider = document.getElementById("freq2");
        phase2Slider = document.getElementById("phase2");
        speedSlider = document.getElementById("speed");
        timeScaleSlider = document.getElementById("timeScale");

        valAmp1 = document.getElementById("val-amp1");
        valFreq1 = document.getElementById("val-freq1");
        valPhase1 = document.getElementById("val-phase1");
        valAmp2 = document.getElementById("val-amp2");
        valFreq2 = document.getElementById("val-freq2");
        valPhase2 = document.getElementById("val-phase2");
        valSpeed = document.getElementById("val-speed");
        valTimeScale = document.getElementById("val-timeScale");

        // 绑定重置按钮
        document
          .getElementById("resetBtn")
          .addEventListener("click", resetParams);

        // 模式切换逻辑
        const multiBtn = document.getElementById("multiWaveBtn");
        const singleBtn = document.getElementById("singleWaveBtn");

        multiBtn.addEventListener("click", () => {
          isSingleWave = false;
          multiBtn.className =
            "flex-1 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium transition-all shadow-lg";
          singleBtn.className =
            "flex-1 py-2 rounded-lg bg-slate-700 text-slate-300 text-xs font-medium hover:bg-slate-600 transition-all";
        });

        singleBtn.addEventListener("click", () => {
          isSingleWave = true;
          singleBtn.className =
            "flex-1 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium transition-all shadow-lg";
          multiBtn.className =
            "flex-1 py-2 rounded-lg bg-slate-700 text-slate-300 text-xs font-medium hover:bg-slate-600 transition-all";
        });

        // 语音播放逻辑
        const audio = document.getElementById("explainerAudio");
        const playBtn = document.getElementById("playVoiceBtn");
        const voiceIcon = document.getElementById("voiceIcon");
        const voiceText = document.getElementById("voiceText");

        playBtn.addEventListener("click", () => {
          if (audio.paused) {
            audio.play();
            voiceIcon.innerText = "⏸";
            voiceText.innerText = "暂停讲解";
          } else {
            audio.pause();
            voiceIcon.innerText = "▶";
            voiceText.innerText = "播放详细讲解";
          }
        });

        audio.addEventListener("ended", () => {
          voiceIcon.innerText = "▶";
          voiceText.innerText = "播放详细讲解";
        });

        // 监听窗口大小变化
        window.addEventListener("resize", () => {
          resizeCanvas(container.offsetWidth, container.offsetHeight);
        });
      }

      // p5.js Draw Loop
      function draw() {
        background(15, 23, 42); // Slate 900

        // 获取当前参数值
        let a1 = parseFloat(amp1Slider.value);
        let f1 = parseFloat(freq1Slider.value);
        let p1 = radians(parseFloat(phase1Slider.value)); // 转为弧度

        let a2 = parseFloat(amp2Slider.value);
        let f2 = parseFloat(freq2Slider.value);
        let p2 = radians(parseFloat(phase2Slider.value)); // 转为弧度

        let s = parseFloat(speedSlider.value);
        let ts = parseFloat(timeScaleSlider.value);

        // 更新UI数值显示
        valAmp1.innerText = a1;
        valFreq1.innerText = f1.toFixed(3);
        valPhase1.innerText = phase1Slider.value + "°";

        valAmp2.innerText = a2;
        valFreq2.innerText = f2.toFixed(3);
        valPhase2.innerText = phase2Slider.value + "°";

        valSpeed.innerText = s.toFixed(1);
        valTimeScale.innerText = ts.toFixed(1) + "x";

        // 绘制参考线
        drawGrid();

        // 计算波形位置
        // 将屏幕高度分为三份：波A，波B，叠加波
        let h1 = height * 0.2;
        let h2 = height * 0.45;
        let h3 = height * 0.75;

        noFill();
        strokeWeight(2);

        // 1. 绘制波 A (红色)
        stroke(239, 68, 68); // Red 500
        beginShape();
        for (let x = 0; x < width; x += 5) {
          let angle = f1 * x - time * s + p1;
          let y = a1 * sin(angle);

          if (isSingleWave) {
            // 只保留一个完整波长 (0 到 2π)
            let normalizedAngle = angle % TWO_PI;
            if (normalizedAngle < 0) normalizedAngle += TWO_PI;
            if (normalizedAngle > TWO_PI * 0.98) y = 0; // 边缘平滑
            // 简单的窗口函数，只显示中心附近的一个波长
            let centerX = width / 2 + (((time * s) / f1) % width);
            let dist = abs(x - centerX);
            let wavelength = TWO_PI / f1;
            if (dist > wavelength / 2) y = 0;
          }

          vertex(x, h1 + y);
        }
        endShape();
        // 绘制基准线
        stroke(239, 68, 68, 50);
        strokeWeight(1);
        line(0, h1, width, h1);

        // 2. 绘制波 B (青色) - 向左传播 (+ time * s)
        strokeWeight(2);
        stroke(6, 182, 212); // Cyan 500
        beginShape();
        for (let x = 0; x < width; x += 5) {
          let angle = f2 * x + time * s + p2;
          let y = a2 * sin(angle);

          if (isSingleWave) {
            let centerX = width / 2 - (((time * s) / f2) % width);
            let dist = abs(x - centerX);
            let wavelength = TWO_PI / f2;
            if (dist > wavelength / 2) y = 0;
          }

          vertex(x, h2 + y);
        }
        endShape();
        // 绘制基准线
        stroke(6, 182, 212, 50);
        strokeWeight(1);
        line(0, h2, width, h2);

        // 3. 绘制叠加波 (紫色) - 重点展示
        strokeWeight(3);
        stroke(168, 85, 247); // Purple 500
        // 添加发光效果
        drawingContext.shadowBlur = 15;
        drawingContext.shadowColor = "rgba(168, 85, 247, 0.6)";

        beginShape();
        for (let x = 0; x < width; x += 2) {
          // 采样率更高以保证平滑
          let angle1 = f1 * x - time * s + p1;
          let y1 = a1 * sin(angle1);
          let angle2 = f2 * x + time * s + p2;
          let y2 = a2 * sin(angle2);

          if (isSingleWave) {
            let wavelength1 = TWO_PI / f1;
            let centerX1 = width / 2 + (((time * s) / f1) % width);
            if (abs(x - centerX1) > wavelength1 / 2) y1 = 0;

            let wavelength2 = TWO_PI / f2;
            let centerX2 = width / 2 - (((time * s) / f2) % width);
            if (abs(x - centerX2) > wavelength2 / 2) y2 = 0;
          }

          vertex(x, h3 + (y1 + y2));
        }
        endShape();

        // 重置阴影以免影响其他元素
        drawingContext.shadowBlur = 0;

        // 绘制叠加波基准线
        stroke(168, 85, 247, 50);
        strokeWeight(1);
        line(0, h3, width, h3);

        // 绘制均匀分布的竖直分析虚线 (仅在连续波模式下显示质点)
        drawDistributedAnalysisLines(h1, h2, h3, a1, f1, p1, a2, f2, p2, s);

        // 绘制连接线（演示叠加原理）
        // 在鼠标位置画一条竖线，显示 y1, y2 和 y_sum 的关系
        if (mouseX > 0 && mouseX < width) {
          drawAnalysisLine(mouseX, h1, h2, h3, a1, f1, p1, a2, f2, p2, s);
        }

        time += 0.05 * ts;
      }

      function drawGrid() {
        stroke(255, 255, 255, 10);
        strokeWeight(1);
        for (let x = 0; x < width; x += 50) {
          line(x, 0, x, height);
        }
        for (let y = 0; y < height; y += 50) {
          line(0, y, width, y);
        }
      }

      function drawDistributedAnalysisLines(
        h1,
        h2,
        h3,
        a1,
        f1,
        p1,
        a2,
        f2,
        p2,
        s,
      ) {
        const step = 150; // 虚线间距
        const startX = step / 2;

        for (let x = startX; x < width; x += step) {
          let angle1 = f1 * x - time * s + p1;
          let y1 = a1 * sin(angle1);
          let angle2 = f2 * x + time * s + p2;
          let y2 = a2 * sin(angle2);

          if (isSingleWave) {
            let wavelength1 = TWO_PI / f1;
            let centerX1 = width / 2 + (((time * s) / f1) % width);
            if (abs(x - centerX1) > wavelength1 / 2) y1 = 0;

            let wavelength2 = TWO_PI / f2;
            let centerX2 = width / 2 - (((time * s) / f2) % width);
            if (abs(x - centerX2) > wavelength2 / 2) y2 = 0;
          }

          let ySum = y1 + y2;

          // 绘制背景虚线
          stroke(255, 255, 255, 30);
          strokeWeight(1);
          setLineDash([4, 4]);
          line(x, h1 - 100, x, h3 + 100);
          setLineDash([]);

          // 仅在连续波模式下绘制质点圆点，单波长模式下只显示数值
          if (!isSingleWave) {
            noStroke();
            // 点 A
            fill(239, 68, 68, 150);
            circle(x, h1 + y1, 5);
            // 点 B
            fill(6, 182, 212, 150);
            circle(x, h2 + y2, 5);
            // 点 Sum
            fill(168, 85, 247, 200);
            circle(x, h3 + ySum, 6);
          }

          // 实时数据标签 (始终显示)
          if (ySum !== 0 || !isSingleWave) {
            fill(255, 255, 255, 120);
            textSize(10);
            textAlign(CENTER);
            text(Math.round(ySum), x, h3 + ySum - 12);
          }
        }
      }

      function drawAnalysisLine(x, h1, h2, h3, a1, f1, p1, a2, f2, p2, s) {
        let angle1 = f1 * x - time * s + p1;
        let y1 = a1 * sin(angle1);
        let angle2 = f2 * x + time * s + p2;
        let y2 = a2 * sin(angle2);

        if (isSingleWave) {
          let wavelength1 = TWO_PI / f1;
          let centerX1 = width / 2 + (((time * s) / f1) % width);
          if (abs(x - centerX1) > wavelength1 / 2) y1 = 0;

          let wavelength2 = TWO_PI / f2;
          let centerX2 = width / 2 - (((time * s) / f2) % width);
          if (abs(x - centerX2) > wavelength2 / 2) y2 = 0;
        }

        let ySum = y1 + y2;

        stroke(255, 255, 255, 100);
        setLineDash([5, 5]);
        line(x, 0, x, height);
        setLineDash([]);

        // 仅在连续波模式下绘制质点圆点
        if (!isSingleWave) {
          noStroke();
          // 点 A
          fill(239, 68, 68);
          circle(x, h1 + y1, 8);
          // 点 B
          fill(6, 182, 212);
          circle(x, h2 + y2, 8);
          // 点 Sum
          fill(168, 85, 247);
          circle(x, h3 + ySum, 10);
        }

        // 显示数值文本
        fill(255);
        textSize(12);
        textAlign(LEFT);
        text(`y₁: ${Math.round(y1)}`, x + 10, h1 + y1);
        text(`y₂: ${Math.round(y2)}`, x + 10, h2 + y2);
        text(`Sum: ${Math.round(ySum)}`, x + 10, h3 + ySum);
      }

      function setLineDash(list) {
        drawingContext.setLineDash(list);
      }

      function resetParams() {
        amp1Slider.value = 50;
        freq1Slider.value = 0.02;
        phase1Slider.value = 0;

        amp2Slider.value = 50;
        freq2Slider.value = 0.03;
        phase2Slider.value = 0;

        speedSlider.value = 2;
        timeScaleSlider.value = 1;
      }
