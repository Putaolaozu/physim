// 物理参数模拟 (Lennard-Jones 衍生力与势能)
        const epsilon = 50; 
        const sigma = 200;  
        const r0 = sigma * Math.pow(2, 1/6); // 平衡距离约 224.5

        const slider = document.getElementById('distSlider');
        const movingMol = document.getElementById('movingMol');
        const fixedMolPos = 550;
        const forceArrow = document.getElementById('forceArrow');
        const statusIndicator = document.getElementById('statusIndicator');

        // D3.js 绘图配置
        const margin = {top: 30, right: 20, bottom: 40, left: 50};
        const width = 384 - margin.left - margin.right;
        const height = 350 - margin.top - margin.bottom;

        const svg = d3.select("#chartSvg")
            .attr("viewBox", `0 0 384 350`)
            .append("g")
            .attr("transform", `translate(${margin.left},${margin.top})`);

        const x = d3.scaleLinear().domain([100, 600]).range([0, width]);
        const y = d3.scaleLinear().domain([-100, 150]).range([height, 0]);

        // 坐标轴
        svg.append("g")
            .attr("transform", `translate(0,${y(0)})`)
            .call(d3.axisBottom(x).ticks(0).tickSize(0))
            .attr("color", "rgba(255,255,255,0.2)");
        
        svg.append("g")
            .call(d3.axisLeft(y).ticks(0).tickSize(0))
            .attr("color", "rgba(255,255,255,0.2)");

        // 轴标签
        svg.append("text").attr("x", width).attr("y", y(0) + 20).attr("text-anchor", "end").attr("fill", "#94a3b8").style("font-size", "10px").text("距离 r");
        svg.append("text").attr("x", -10).attr("y", 0).attr("text-anchor", "end").attr("fill", "#94a3b8").style("font-size", "10px").text("F / Ep");

        // 生成曲线数据
        const repData = [], attData = [], netData = [], potData = [];
        for (let r = 140; r <= 600; r += 2) {
            const s_r = sigma / r;
            // 斥力 (1/r^13 趋势)
            const f_rep = 48 * epsilon * Math.pow(s_r, 12) / r;
            // 引力 (1/r^7 趋势)
            const f_att = -24 * epsilon * Math.pow(s_r, 6) / r; 
            const f_net = f_rep + f_att;
            // 势能 (L-J 势)
            const ep = 4 * epsilon * (Math.pow(s_r, 12) - Math.pow(s_r, 6));
            
            if (f_rep < 300) repData.push({r, f: f_rep});
            if (f_att > -300) attData.push({r, f: f_att});
            if (f_net < 300 && f_net > -300) netData.push({r, f: f_net});
            if (ep < 300 && ep > -300) potData.push({r, f: ep});
        }

        const lineGen = d3.line().x(d => x(d.r)).y(d => y(d.f)).curve(d3.curveMonotoneX);

        // 绘制曲线
        svg.append("path").datum(repData).attr("class", "force-line-rep").attr("d", lineGen);
        svg.append("path").datum(attData).attr("class", "force-line-att").attr("d", lineGen);
        svg.append("path").datum(netData).attr("class", "force-line-net").attr("d", lineGen);
        svg.append("path").datum(potData).attr("class", "potential-line").attr("d", lineGen);

        // 动态指示点
        const dotNet = svg.append("circle").attr("r", 5).attr("fill", "white").attr("class", "highlight-point");
        const dotPot = svg.append("circle").attr("r", 5).attr("fill", "var(--potential)");

        const r0Line = svg.append("line")
            .attr("stroke", "var(--equilibrium)")
            .attr("stroke-dasharray", "4")
            .attr("y1", 0).attr("y2", height)
            .attr("opacity", 0.5);

        function update(rVal) {
            const currentR = fixedMolPos - rVal;
            const s_r = sigma / currentR;
            
            const f_rep = 48 * epsilon * Math.pow(s_r, 12) / currentR;
            const f_att_abs = 24 * epsilon * Math.pow(s_r, 6) / currentR;
            const netForce = f_rep - f_att_abs;
            const ep = 4 * epsilon * (Math.pow(s_r, 12) - Math.pow(s_r, 6));

            // 更新UI数值
            movingMol.setAttribute('transform', `translate(${rVal}, 200)`);
            document.getElementById('distValue').innerText = `r = ${(currentR/50).toFixed(2)} Å`;
            document.getElementById('repulsionVal').innerText = f_rep.toFixed(2);
            document.getElementById('attractionVal').innerText = f_att_abs.toFixed(2);
            document.getElementById('netForceVal').innerText = netForce.toFixed(2);

            // 更新状态
            let statusText = "平衡位置 (r = r₀)";
            let statusClass = "bg-emerald-500/20 text-emerald-400";
            let molColor = "#94a3b8";

            if (netForce > 0.5) {
                statusText = "斥力主导 (r < r₀)";
                statusClass = "bg-blue-500/20 text-blue-400";
                molColor = "var(--repulsion)";
            } else if (netForce < -0.5) {
                statusText = "引力主导 (r > r₀)";
                statusClass = "bg-red-500/20 text-red-400";
                molColor = "var(--attraction)";
            }
            
            movingMol.querySelector('circle').setAttribute('fill', molColor);
            statusIndicator.innerText = statusText;
            statusIndicator.className = `px-3 py-1 rounded-full text-xs font-medium ${statusClass}`;

            // 更新箭头
            const arrowLen = Math.min(Math.abs(netForce) * 4, 120);
            if (Math.abs(netForce) > 0.1) {
                const startX = rVal + 45;
                const endX = netForce > 0 ? startX - arrowLen : startX + arrowLen;
                forceArrow.setAttribute('d', `M ${startX} 200 L ${endX} 200`);
                forceArrow.setAttribute('stroke', netForce > 0 ? "var(--repulsion)" : "var(--attraction)");
                forceArrow.style.opacity = 1;
            } else {
                forceArrow.style.opacity = 0;
            }

            // 更新图表点
            dotNet.attr("cx", x(currentR)).attr("cy", y(netForce));
            dotPot.attr("cx", x(currentR)).attr("cy", y(ep));
            
            r0Line.attr("x1", x(r0)).attr("x2", x(r0));
        }

        slider.addEventListener('input', (e) => update(parseInt(e.target.value)));

        // 初始状态
        update(250);

        // 交互功能
        document.getElementById('playAudio').addEventListener('click', () => {
            const audio = document.getElementById('bgAudio');
            audio.currentTime = 0;
            audio.play();
            
            // 配合语音的自动演示
            anime({
                targets: slider,
                value: [250, 180, 450, 325],
                round: 1,
                duration: 15000,
                easing: 'easeInOutQuad',
                update: function() {
                    update(parseInt(slider.value));
                }
            });
        });

        document.getElementById('resetBtn').addEventListener('click', () => {
            slider.value = 250;
            update(250);
        });

        // 窗口适配
        function handleResize() {
            const width = window.innerWidth;
            const height = window.innerHeight;
            if (width < 1024 && width > height) {
                document.documentElement.style.fontSize = Math.min(width / 812 * 16, 20) + 'px';
            } else {
                document.documentElement.style.fontSize = '16px';
            }
        }
        window.addEventListener('resize', handleResize);
        handleResize();
