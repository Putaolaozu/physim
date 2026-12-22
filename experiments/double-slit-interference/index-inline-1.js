const canvas = document.getElementById('canvas');
        const ctx = canvas.getContext('2d');
        
        let animationId;
        let isAnimating = true;
        let time = 0;
        let showLabels = true; // 控制是否显示标注
        let interactionTargetY = null; // 交互目标点Y坐标（光屏上）
        let isInteracting = false; // 是否正在交互（点击/拖动中）
        
        // 参数
        let params = {
            wavelength: 550,      // nm
            slitDistance: 0.15,   // mm - 双缝间距
            screenDistance: 2.0,  // m
            slitWidth: 0.14,      // mm - 修改默认值
            intensity: 1.2,       // 强度比例 - 修改默认值
            maxFringes: 52,       // 最大显示条纹级数 (40 * 1.3)
            wave1WavelengthFactor: 1.0, // 波1波长因子
            wave2WavelengthFactor: 1.0  // 波2波长因子
        };
        
        // 设置画布大小
        function resizeCanvas() {
            const container = canvas.parentElement;
            canvas.width = container.clientWidth - 40;
            canvas.height = 800;
        }
        
        // roundRect polyfill for older browsers
        if (!CanvasRenderingContext2D.prototype.roundRect) {
            CanvasRenderingContext2D.prototype.roundRect = function(x, y, width, height, radius) {
                if (radius > width / 2) radius = width / 2;
                if (radius > height / 2) radius = height / 2;
                
                this.beginPath();
                this.moveTo(x + radius, y);
                this.lineTo(x + width - radius, y);
                this.quadraticCurveTo(x + width, y, x + width, y + radius);
                this.lineTo(x + width, y + height - radius);
                this.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
                this.lineTo(x + radius, y + height);
                this.quadraticCurveTo(x, y + height, x, y + height - radius);
                this.lineTo(x, y + radius);
                this.quadraticCurveTo(x, y, x + radius, y);
                this.closePath();
                return this;
            };
        }
        
        // 波长到颜色
        function wavelengthToColor(wavelength) {
            // 白光返回白色
            if (wavelength === 0) return 'rgb(255, 255, 255)';

            let r, g, b;
            const wl = wavelength;

            if (wl >= 380 && wl < 440) {
                r = -(wl - 440) / (440 - 380);
                g = 0;
                b = 1;
            } else if (wl >= 440 && wl < 490) {
                r = 0;
                g = (wl - 440) / (490 - 440);
                b = 1;
            } else if (wl >= 490 && wl < 510) {
                r = 0;
                g = 1;
                b = -(wl - 510) / (510 - 490);
            } else if (wl >= 510 && wl < 580) {
                r = (wl - 510) / (580 - 510);
                g = 1;
                b = 0;
            } else if (wl >= 580 && wl < 645) {
                r = 1;
                g = -(wl - 645) / (645 - 580);
                b = 0;
            } else if (wl >= 645 && wl <= 780) {
                r = 1;
                g = 0;
                b = 0;
            } else {
                r = 0;
                g = 0;
                b = 0;
            }

            const factor = wl >= 380 && wl < 420 ? 0.3 + 0.7 * (wl - 380) / (420 - 380) :
                         wl >= 420 && wl < 700 ? 1 :
                         wl >= 700 && wl <= 780 ? 0.3 + 0.7 * (780 - wl) / (780 - 700) : 0;

            r = Math.round(r * 255 * factor);
            g = Math.round(g * 255 * factor);
            b = Math.round(b * 255 * factor);

            return `rgb(${r}, ${g}, ${b})`;
        }

        // 白光彩虹色渐变 - HSL转RGB
        function hslToRgb(h, s, l) {
            s /= 100;
            l /= 100;

            const c = (1 - Math.abs(2 * l - 1)) * s;
            const x = c * (1 - Math.abs((h / 60) % 2 - 1));
            const m = l - c / 2;

            let r, g, b;
            if (0 <= h && h < 60) {
                r = c; g = x; b = 0;
            } else if (60 <= h && h < 120) {
                r = x; g = c; b = 0;
            } else if (120 <= h && h < 180) {
                r = 0; g = c; b = x;
            } else if (180 <= h && h < 240) {
                r = 0; g = x; b = c;
            } else if (240 <= h && h < 300) {
                r = x; g = 0; b = c;
            } else if (300 <= h && h < 360) {
                r = c; g = 0; b = x;
            }

            r = Math.round((r + m) * 255);
            g = Math.round((g + m) * 255);
            b = Math.round((b + m) * 255);

            return `rgb(${r},${g},${b})`;
        }
        
        // 调整颜色亮度
        function adjustColorBrightness(colorArray, factor) {
            if (typeof colorArray === 'string') {
                // 如果是字符串格式 "rgb(r,g,b)"
                const match = colorArray.match(/\d+/g);
                if (!match) return colorArray;
                const r = Math.min(255, Math.max(0, parseInt(match[0]) * factor));
                const g = Math.min(255, Math.max(0, parseInt(match[1]) * factor));
                const b = Math.min(255, Math.max(0, parseInt(match[2]) * factor));
                return `rgb(${r},${g},${b})`;
            } else if (Array.isArray(colorArray)) {
                // 如果是数组格式 [r,g,b]
                const r = Math.min(255, Math.max(0, colorArray[0] * factor));
                const g = Math.min(255, Math.max(0, colorArray[1] * factor));
                const b = Math.min(255, Math.max(0, colorArray[2] * factor));
                return `rgb(${r},${g},${b})`;
            }
            return colorArray;
        }
        
        // 计算干涉强度
        function calculateIntensity(x, y, slit1X, slit1Y, slit2X, slit2Y, wavelength) {
            const r1 = Math.sqrt((x - slit1X) ** 2 + (y - slit1Y) ** 2);
            const r2 = Math.sqrt((x - slit2X) ** 2 + (y - slit2Y) ** 2);
            
            const k = 2 * Math.PI / wavelength;
            const phaseDiff = k * (r2 - r1);
            
            return Math.cos(phaseDiff / 2) ** 2;
        }
        
        // 绘制
        function draw() {
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // 设置默认交互目标点为中央亮纹位置
            if (interactionTargetY === null) interactionTargetY = canvas.height / 2;
            
            const slit1X = 100;
            const slit2X = 100;
            const slit1Y = canvas.height / 2 - params.slitDistance * 198;
            const slit2Y = canvas.height / 2 + params.slitDistance * 198;
            
            // 根据缝到屏距离动态调整双缝位置（非线性变化）
            // 距离增大时，双缝向左移动；距离减小时，双缝向右移动
            const minSlitX = 150;
            const maxSlitX = 300;
            const distanceFactor = Math.pow(params.screenDistance / 2, 0.7);
            const actualSlit1X = maxSlitX - (maxSlitX - minSlitX) * distanceFactor;
            const actualSlit2X = actualSlit1X;
            const screenX = canvas.width - 100;
            
            // 使用参数中的缝到屏距离（而不是实际像素距离）来计算条纹
            const L = params.screenDistance;
            
            // 计算条纹间距 (根据双缝干涉公式: Δy = λL/d)
            // 单位转换: λ(nm)→m, d(mm)→m
            const wavelengthM = params.wavelength * 1e-9;
            const slitDistanceM = params.slitDistance * 1e-3;
            const screenDistanceM = params.screenDistance;
            const fringeSpacingPx = (wavelengthM * screenDistanceM / slitDistanceM) * canvas.height * 3;
            
            // 绘制光波传播区域 - 柔和渐进衰变的高级感模式
            const imageData = ctx.createImageData(canvas.width, canvas.height);
            const data = imageData.data;

            const isWhiteLight = params.wavelength === 0;
            const color = wavelengthToColor(params.wavelength);
            const colorMatch = isWhiteLight ? [255, 255, 255] : color.match(/\d+/g).map(Number);
            
            // 高级感参数：柔和推进，远距离传播，极致优雅不突兀
            const wavelengthFactor = 0.095; // 适中的波长因子，波线精细
            const k = 2 * Math.PI / (isWhiteLight ? 550 * wavelengthFactor : params.wavelength * wavelengthFactor);
            
            // 柔和推进感动画
            const timeFactor = 8.4; // 更快的推进速度，三倍速度
            const phase1 = time * timeFactor;
            const phase2 = time * timeFactor + 0.08; // 更协调的相位差

            // 基础亮度：极致浅淡，完全融入背景
            const baseBrightness = 0.15; // 基础亮度，更加浅淡
            const maxDistance = 650; // 更远的传播距离，但衰减更快

            for (let x = 0; x < canvas.width; x++) {
                for (let y = 0; y < canvas.height; y++) {
                    if (x > actualSlit1X && x < screenX) {
                        const r1 = Math.sqrt((x - actualSlit1X) ** 2 + (y - slit1Y) ** 2);
                        const r2 = Math.sqrt((x - actualSlit2X) ** 2 + (y - slit2Y) ** 2);
                        
                        // 计算两个波的振幅（平滑cos）
                        const amp1 = Math.cos(k * r1 - phase1);
                        const amp2 = Math.cos(k * r2 - phase2);
                        
                        // 柔和渐进的高斯衰减，自然消失
                        const decay1 = Math.exp(-Math.pow(r1 / maxDistance, 2.2) * 2.5);
                        const decay2 = Math.exp(-Math.pow(r2 / maxDistance, 2.2) * 2.5);
                        
                        // 计算波的可见度：柔和不突兀
                        const visibility1 = (Math.abs(amp1) * 0.35 + 0.10) * decay1;
                        const visibility2 = (Math.abs(amp2) * 0.35 + 0.10) * decay2;
                        const totalVisibility = Math.max(visibility1, visibility2);
                        
                        // 只在波线部分绘制，柔和连续
                        if (totalVisibility > 0.018) {
                            const idx = (y * canvas.width + x) * 4;
                            
                            // 计算混合颜色
                            let r = 0, g = 0, b = 0;
                            let weightSum = 0;
                            
                            if (visibility1 > 0.012) {
                                const weight = visibility1;
                                if (isWhiteLight) {
                                    // 白光：纯白色波
                                    r += 255 * weight;
                                    g += 255 * weight;
                                    b += 255 * weight;
                                } else {
                                    // 单色光：柔和的主色
                                    r += colorMatch[0] * weight;
                                    g += colorMatch[1] * weight;
                                    b += colorMatch[2] * weight;
                                }
                                weightSum += weight;
                            }
                            
                            if (visibility2 > 0.012) {
                                const weight = visibility2;
                                if (isWhiteLight) {
                                    // 白光：纯白色波
                                    r += 255 * weight;
                                    g += 255 * weight;
                                    b += 255 * weight;
                                } else {
                                    // 单色光：柔和的主色
                                    r += colorMatch[0] * weight;
                                    g += colorMatch[1] * weight;
                                    b += colorMatch[2] * weight;
                                }
                                weightSum += weight;
                            }
                            
                            // 归一化并应用基础亮度，极致美感透明度
                            if (weightSum > 0) {
                                const finalVisibility = Math.min(1, totalVisibility * baseBrightness * 5);
                                const alpha = Math.floor(finalVisibility * 255);
                                
                                data[idx] = Math.min(255, r / weightSum);
                                data[idx + 1] = Math.min(255, g / weightSum);
                                data[idx + 2] = Math.min(255, b / weightSum);
                                data[idx + 3] = alpha; // 渐进透明度
                            }
                        }
                    }
                }
            }
            
            ctx.putImageData(imageData, 0, 0);

            // 绘制双缝（挡板宽度翻两倍，提高亮度）
            const baffleWidth = 8; // 挡板宽度从4增加到8（翻两倍）
            ctx.fillStyle = '#666'; // 提高挡板亮度，从#333改为#666
            ctx.fillRect(actualSlit1X - baffleWidth/2, 0, baffleWidth, slit1Y - params.slitWidth * 20);
            ctx.fillRect(actualSlit1X - baffleWidth/2, slit1Y + params.slitWidth * 20, baffleWidth, slit2Y - slit1Y - params.slitWidth * 40);
            ctx.fillRect(actualSlit1X - baffleWidth/2, slit2Y + params.slitWidth * 20, baffleWidth, canvas.height - (slit2Y + params.slitWidth * 20));

            // 绘制光源（矩形，高度加大，颜色与对应的光一致）
            const sourceColor = wavelengthToColor(params.wavelength);
            const slitHeight = params.slitWidth * 30; // 缝高度更大
            const sourceWidth = 12; // 缝宽度显著加大，更明显

            ctx.fillStyle = sourceColor;
            ctx.shadowColor = sourceColor;
            ctx.shadowBlur = 25; // 大幅增强发光效果

            ctx.fillRect(actualSlit1X - sourceWidth/2, slit1Y - slitHeight/2, sourceWidth, slitHeight);
            ctx.fillRect(actualSlit2X - sourceWidth/2, slit2Y - slitHeight/2, sourceWidth, slitHeight);

            ctx.shadowBlur = 0;

            // 白光时，绘制彩色条纹（isWhiteLight已在前面定义）
            // 绘制屏幕和干涉条纹
            const screenWidth = 60;
            ctx.fillStyle = '#1a1a1a';
            ctx.fillRect(screenX, 0, screenWidth, canvas.height);

            // 计算屏幕上每一点的干涉强度（基于双缝干涉理论）
            // 条纹间距公式: Δy = λL/d，在屏幕上垂直分布
            // 使用简化的线性近似：光程差 δ ≈ (y * d) / L
            const d = params.slitDistance; // 双缝间距
            const lambda = params.wavelength === 0 ? 0.55 : params.wavelength / 1000; // 波长归一化，白光用550nm（0.55）

            for (let y = 0; y < canvas.height; y++) {
                // 计算距离中心的垂直距离
                const yCentered = y - canvas.height / 2;

                // 光程差近似公式，使条纹间距与L成正比
                const pathDiff = (yCentered * d) / (5);

                // 相位差，使用参数中的L值
                const phaseDiff = (2 * Math.PI * pathDiff) / (lambda * L);

                // 干涉强度 I = I₀ * cos²(Δφ/2)
                const intensity = Math.pow(Math.cos(phaseDiff / 2), 2) * params.intensity;

                const brightness = Math.min(255, intensity * 300);

                if (isWhiteLight) {
                    // 白光干涉：RGB三色叠加，模拟不同波长条纹融合效果
                    // 中央条纹为白色，两侧渐变色（类似彩虹）
                    
                    // 白光包含连续光谱，用红、绿、蓝三原色近似
                    const lambda_r = 0.65; // 红650nm归一化
                    const lambda_g = 0.55; // 绿550nm归一化
                    const lambda_b = 0.45; // 蓝450nm归一化
                    
                    // 计算三个波长的相位差（基于相同光程差δ = pathDiff）
                    const phaseDiff_r = (2 * Math.PI * pathDiff) / (lambda_r * L);
                    const phaseDiff_g = (2 * Math.PI * pathDiff) / (lambda_g * L);
                    const phaseDiff_b = (2 * Math.PI * pathDiff) / (lambda_b * L);
                    
                    // 计算三个波长的干涉强度
                    const intensity_r = Math.pow(Math.cos(phaseDiff_r / 2), 2) * params.intensity;
                    const intensity_g = Math.pow(Math.cos(phaseDiff_g / 2), 2) * params.intensity;
                    const intensity_b = Math.pow(Math.cos(phaseDiff_b / 2), 2) * params.intensity;
                    
                    // 转换为RGB值（0-255）
                    const r = Math.min(255, Math.floor(intensity_r * 255));
                    const g = Math.min(255, Math.floor(intensity_g * 255));
                    const b = Math.min(255, Math.floor(intensity_b * 255));
                    
                    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
                    ctx.fillRect(screenX, y, screenWidth, 1);
                } else {
                    ctx.fillStyle = `rgb(
                        ${Math.min(255, colorMatch[0] * brightness / 255)},
                        ${Math.min(255, colorMatch[1] * brightness / 255)},
                        ${Math.min(255, colorMatch[2] * brightness / 255)})`;
                    ctx.fillRect(screenX, y, screenWidth, 1);
                }
            }
            
            // 强度分布曲线已隐藏

            // 标注
            ctx.fillStyle = '#00d4ff';
            ctx.font = 'bold 16px Arial';
            ctx.fillText('双缝', actualSlit1X + 30, 20);

            // 绘制标准双向箭头的辅助函数
            function drawDimensionArrow(x1, y1, x2, y2, color, offset = 0) {
                ctx.strokeStyle = color;
                ctx.fillStyle = color;
                ctx.lineWidth = 1;

                const isHorizontal = Math.abs(x2 - x1) > Math.abs(y2 - y1);
                const arrowSize = 8;

                ctx.beginPath();
                if (isHorizontal) {
                    // 水平双向箭头
                    const y = y1 + offset;
                    ctx.moveTo(x1, y);
                    ctx.lineTo(x2, y);

                    // 左箭头
                    ctx.moveTo(x1 + arrowSize, y - arrowSize * 0.5);
                    ctx.lineTo(x1, y);
                    ctx.lineTo(x1 + arrowSize, y + arrowSize * 0.5);

                    // 右箭头
                    ctx.moveTo(x2 - arrowSize, y - arrowSize * 0.5);
                    ctx.lineTo(x2, y);
                    ctx.lineTo(x2 - arrowSize, y + arrowSize * 0.5);
                } else {
                    // 垂直双向箭头
                    const x = x1 + offset;
                    ctx.moveTo(x, y1);
                    ctx.lineTo(x, y2);

                    // 上箭头
                    ctx.moveTo(x - arrowSize * 0.5, y1 + arrowSize);
                    ctx.lineTo(x, y1);
                    ctx.lineTo(x + arrowSize * 0.5, y1 + arrowSize);

                    // 下箭头
                    ctx.moveTo(x - arrowSize * 0.5, y2 - arrowSize);
                    ctx.lineTo(x, y2);
                    ctx.lineTo(x + arrowSize * 0.5, y2 - arrowSize);
                }
                ctx.stroke();
            }

            // 标注双缝间距 d（在左侧，标注双缝中心之间的距离）- 使用标准双向箭头
            ctx.fillStyle = '#00d4ff';
            ctx.font = '14px Arial';
            
            if (showLabels) {
                // 双缝中心位置
                const slit1CenterY = slit1Y;
                const slit2CenterY = slit2Y;
                const dArrowX = actualSlit1X - baffleWidth/2 - 15; // 在双缝左侧

                drawDimensionArrow(dArrowX, slit1CenterY, dArrowX, slit2CenterY, '#00d4ff');

                // 标注文字（固定在中间位置，与箭头分离，不随双缝移动）
                ctx.fillText(`d = ${params.slitDistance.toFixed(2)} mm`, 20, canvas.height * 0.6);
            }

            // 标注缝到屏距离 L（连接实际双缝位置和屏幕）
            ctx.fillStyle = '#00d4ff';
            ctx.font = 'bold 14px Arial';

            // 使用实际的双缝位置和屏幕位置
            const distanceY = canvas.height - 30; // 向上平移一点，不再非常靠下
            const fixedSlitX = actualSlit1X; // 使用实际双缝位置
            const fixedScreenX = screenX; // 使用实际屏幕位置

            // 绘制水平双向箭头线
            if (showLabels) {
                ctx.beginPath();
                ctx.moveTo(fixedSlitX, distanceY);
                ctx.lineTo(fixedScreenX, distanceY);
                ctx.strokeStyle = '#00d4ff';
                ctx.lineWidth = 1;
                ctx.stroke();

                // 左箭头（空心箭头）
                ctx.beginPath();
                ctx.moveTo(fixedSlitX + 8, distanceY - 3);
                ctx.lineTo(fixedSlitX, distanceY);
                ctx.lineTo(fixedSlitX + 8, distanceY + 3);
                ctx.stroke();

                // 右箭头（空心箭头）
                ctx.beginPath();
                ctx.moveTo(fixedScreenX - 8, distanceY - 3);
                ctx.lineTo(fixedScreenX, distanceY);
                ctx.lineTo(fixedScreenX - 8, distanceY + 3);
                ctx.stroke();

                // 标注文字（显示在线段上方，位置固定）
                const LLabelX = fixedScreenX - 220;
                const LLabelY = distanceY - 15; // 在线段上方
                ctx.fillText(`L = ${params.screenDistance.toFixed(1)} m`, LLabelX, LLabelY);
            }

            // 计算实际亮条纹位置 - 用于标注
            // 第k级亮条纹位置: y_k = k * λL / d
            const fringeSpacing = (lambda * L * 5) / d;

            // 标注条纹间距 Δx - 白光干涉不标注，标注在光屏左侧
            if (!isWhiteLight && showLabels) {
                // 使用实际显示的亮条纹计算间距
                const centerY = canvas.height / 2; // 中央亮纹
                
                // 计算条纹间距：与条纹级数标注使用相同公式
                const fringeSpacing = (lambda * L * 5) / d;
                const brightY0 = centerY; // 中央亮纹
                const brightY1 = centerY - fringeSpacing; // 上方第一级亮纹

                const theoreticalDeltaX = (params.wavelength * params.screenDistance) / params.slitDistance * 1e-3; // Δx(mm) = λ(nm) × L(m) / d(mm) × 10^-3

                // 只当条纹在可见范围内时标注
                if (brightY1 > 30 && brightY1 < canvas.height - 30) {
                    const arrowX = screenX - 20; // 光屏左侧
                    const labelX = screenX - 150;

                    // 标注文字
                    ctx.fillStyle = '#ffff00';
                    ctx.font = 'bold 14px Arial';
                    ctx.fillText(`Δx = ${theoreticalDeltaX.toFixed(2)} mm`, labelX, (brightY0 + brightY1) / 2);

                    // 在两个亮条纹中心之间画垂直双向箭头
                    // 修正参数顺序：确保箭头正确指向
                    drawDimensionArrow(arrowX, brightY1, arrowX, brightY0, '#ffff00');
                }
            }

            // 添加条纹序号标注（基于实际显示的亮条纹）- 白光干涉不标注
            if (!isWhiteLight) {
                ctx.font = 'bold 12px Arial';
                ctx.fillStyle = '#ffffff';

                // 计算条纹间距：根据理论公式 y_m = m * (5 * λ * L) / d
                // 这里的因子5与绘制代码中的 pathDiff = (yCentered * d) / 5 保持一致
                const fringeSpacing = (lambda * L * 5) / d;

                // 标注中央亮纹 k=0
                const centerY = canvas.height / 2;
                ctx.fillText('0', screenX + screenWidth + 10, centerY + 4);

                // 标注各级亮条纹（限制在可见范围内）
                let maxVisibleFringes = 0;
                for (let k = 1; k <= 20; k++) { // 限制最大标注级数
                    // 亮条纹位置：y = centerY ± k * fringeSpacing
                    const brightY1 = centerY - k * fringeSpacing;
                    const brightY2 = centerY + k * fringeSpacing;

                    // 只标注在屏幕范围内的条纹
                    if (brightY1 > 20 && brightY1 < canvas.height - 10) {
                        ctx.fillText(`+${k}`, screenX + screenWidth + 10, brightY1 + 4);
                        maxVisibleFringes = Math.max(maxVisibleFringes, k);
                    }
                    if (brightY2 > 20 && brightY2 < canvas.height - 10) {
                        ctx.fillText(`-${k}`, screenX + screenWidth + 10, brightY2 + 4);
                        maxVisibleFringes = Math.max(maxVisibleFringes, k);
                    }
                }
                
                // 更新最大可见条纹数（用于显示）
                params.maxFringes = maxVisibleFringes;
            }
            
            // 绘制交互波浪线（如果存在目标点）
            if (interactionTargetY !== null) {
                // 使用与波长一致的颜色
                const waveColor = wavelengthToColor(params.wavelength);
                const waveColor1 = waveColor; // 第一条波浪线颜色
                const waveColor2 = waveColor; // 第二条波浪线颜色，与波长对应
                const waveAmplitude = 8; // 波浪振幅（像素）
                const waveCount = 10; // 减少波浪数量使线条更流畅
                
                // 计算相位差 Δφ = π * halfLambdaMultiples (基于路径差Δr)
                // 先计算Δr（毫米）和半波长倍数
                const yCentered = interactionTargetY - canvas.height / 2;
                const lambdaNm = params.wavelength === 0 ? 550 : params.wavelength; // 白光用550nm作为参考
                const dMm = params.slitDistance; // 双缝间距（毫米）
                const LM = params.screenDistance; // 缝到屏距离（米）
                const deltaR = (yCentered * dMm) / (5 * LM); // 单位：毫米
                const halfLambda = lambdaNm * 1e-6 / 2; // 半波长（毫米）
                const halfLambdaMultiples = deltaR / halfLambda;
                // 根据半波长倍数的小数部分判断条纹类型
                let fractionalPartOld = halfLambdaMultiples % 1;
                if (fractionalPartOld < 0) fractionalPartOld += 1; // 处理负数

                let adjustedHalfLambdaMultiples = halfLambdaMultiples;
                // 使用与信息框相同的阈值
                if (fractionalPartOld < 0.25 || fractionalPartOld > 0.75) {
                    // 亮条纹：调整到最近的偶数
                    adjustedHalfLambdaMultiples = 2 * Math.round(halfLambdaMultiples / 2);
                } else if (fractionalPartOld > 0.35 && fractionalPartOld < 0.65) {
                    // 暗条纹：调整到最近的奇数
                    adjustedHalfLambdaMultiples = 2 * Math.round((halfLambdaMultiples + 1) / 2) - 1;
                }
                // 对于过渡区域，使用原始浮点数

                // 根据显示框中的条纹信息确定相位关系
                // 亮条纹：波峰波峰相遇、波谷波谷相遇（相位差为0或2π的整数倍）
                // 暗条纹：波峰波谷相遇（相位差为π或(2k+1)π）
                const centerY = canvas.height / 2;
                const yFromCenter = interactionTargetY - centerY;
                const fringeSpacing = (lambda * L * 5) / d;
                const fringeOrderFloat = yFromCenter / fringeSpacing;
                const fringeOrder = Math.round(fringeOrderFloat);
                const fractionalPart = Math.abs(fringeOrderFloat - fringeOrder);

                // 确定条纹类型和对应的相位差
                let fringeType = 'transition'; // transition, bright, dark
                let phaseDiff = 0; // 两条波在目标点的相位差

                if (fractionalPart < 0.25 || fractionalPart > 0.75) {
                    // 亮条纹：波峰波峰或波谷波谷相遇
                    fringeType = 'bright';
                    phaseDiff = 0; // 同相位
                } else if (fractionalPart > 0.35 && fractionalPart < 0.65) {
                    // 暗条纹：波峰波谷相遇
                    fringeType = 'dark';
                    phaseDiff = Math.PI; // 反相位（π）
                }
                // 过渡区域：保持当前相位差

                // 计算目标点位置（使用当前 interactionTargetY）
                // 注意：自动调节聚焦点的逻辑在信息框部分实现，避免重复
                const endX = screenX;
                const endY = interactionTargetY;

                // 绘制从缝1到目标点的波浪线
                ctx.beginPath();
                ctx.strokeStyle = waveColor1;
                ctx.lineWidth = 2;
                const startX1 = actualSlit1X;
                const startY1 = slit1Y;
                const dx1 = endX - startX1;
                const dy1 = endY - startY1;
                const pathLength1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
                const angle1 = Math.atan2(dy1, dx1);
                const normal1X = -Math.sin(angle1);
                const normal1Y = Math.cos(angle1);

                // 参数化正弦波路径
                const steps = 200;
                for (let i = 0; i <= steps; i++) {
                    const t = i / steps;
                    const x = startX1 + dx1 * t;
                    const y = startY1 + dy1 * t;
                    // 正弦波动：两条波使用相同的波形函数
                    const wave = Math.sin(t * waveCount * 2 * Math.PI - time * 8.4) * waveAmplitude;
                    const wx = x + normal1X * wave;
                    const wy = y + normal1Y * wave;
                    if (i === 0) {
                        ctx.moveTo(wx, wy);
                    } else {
                        ctx.lineTo(wx, wy);
                    }
                }
                ctx.stroke();

                // 绘制从缝2到目标点的波浪线 - 使用大致相同的波形，但微调频率以确保端点相位正确
                ctx.beginPath();
                ctx.strokeStyle = waveColor2;
                ctx.lineWidth = 2;
                const startX2 = actualSlit2X;
                const startY2 = slit2Y;
                const dx2 = endX - startX2;
                const dy2 = endY - startY2;
                const pathLength2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
                const angle2 = Math.atan2(dy2, dx2);
                const normal2X = -Math.sin(angle2);
                const normal2Y = Math.cos(angle2);

                // 为了让两条波在端点处达到正确的相位关系，
                // 微调波2的频率，使其在端点处的相位恰好是波峰或波谷
                // 这样两条波仍然"大致相同"，只是频率有微小差异
                // 波源处（双缝）相位相同，端点处相位关系正确
                const phaseShift2 = phaseDiff; // 端点处需要的相位差
                const totalPhaseAtEnd2 = waveCount * 2 * Math.PI - time * 8.4; // 波2在端点的总相位（无调整时）

                // 计算需要的频率调整因子
                // 如果需要相位差phaseShift2，那么总相位需要增加phaseShift2
                // 通过微调频率来实现：(waveCount + adjustment) * 2 * Math.PI
                const adjustment = phaseShift2 / (2 * Math.PI); // 频率调整量（以波数为单位）

                for (let i = 0; i <= steps; i++) {
                    const t = i / steps;
                    const x = startX2 + dx2 * t;
                    const y = startY2 + dy2 * t;

                    // 正弦波动：使用与波1大致相同的波形，但微调频率
                    // 亮条纹：adjustment ≈ 0，两条波几乎完全相同，波峰对波峰
                    // 暗条纹：adjustment ≈ 0.5，波2偏移半个周期，波峰对波谷
                    // 这样两条波仍然"大致相同"，只是有微小的频率差异
                    const wave = Math.sin((waveCount + adjustment) * 2 * Math.PI * t - time * 8.4) * waveAmplitude;
                    const wx = x + normal2X * wave;
                    const wy = y + normal2Y * wave;
                    if (i === 0) {
                        ctx.moveTo(wx, wy);
                    } else {
                        ctx.lineTo(wx, wy);
                    }
                }
                ctx.stroke();
                
                // 在目标点绘制标记点（白色圆，不带十字架）
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(endX, endY, 5, 0, Math.PI * 2);
                ctx.fill();
                
                // 在光屏左侧显示Δr信息（位于画面上方）
                const infoWidth = 160;
                const infoHeight = 75;
                const infoX = screenX - infoWidth - 20; // 光屏左侧
                const infoY = 60; // 画面上方固定位置
                
                // 白光模式下不显示详细信息和信息框
                if (!isWhiteLight) {
                    // 绘制背景框（半透明，更亮）
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
                    ctx.strokeStyle = 'rgba(0, 212, 255, 0.7)';
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.roundRect(infoX, infoY, infoWidth, infoHeight, 8);
                    ctx.fill();
                    ctx.stroke();
                    
                    // 基于屏幕上的条纹级数判定亮条纹/暗条纹（与屏幕上显示的级数标注一致）
                    // 使用与绘制代码相同的 fringeSpacing 计算
                    const centerY = canvas.height / 2;
                    const fringeSpacing = (lambda * L * 5) / d; // 与屏幕上条纹标注一致的间距
                    const yFromCenter = endY - centerY; // 距离屏幕中心的像素距离
                    const fringeOrderFloat = yFromCenter / fringeSpacing; // 条纹级数（带符号，含小数）
                    const fringeOrder = Math.round(fringeOrderFloat); // 最近的整数级数
                    const fractionalPart = Math.abs(fringeOrderFloat - fringeOrder); // 小数部分（距离最近亮条纹的距离）
                    
                    let interferenceType = '';
                    let interferenceColor = '';
                    let statusText = '';
                    let pathDiffDisplay = ''; // 光程差显示值
                    let halfLambdaMultipleDisplay = ''; // 半波长倍数显示值
                    let targetFringeOrder = null; // 用于自动聚焦的条纹级数
                    
                    // 容差范围：距离亮条纹位置半个条纹间距以内算亮条纹，否则算过渡或暗条纹
                    if (fractionalPart < 0.25 || fractionalPart > 0.75) {
                    // 亮条纹（距离整数级数位置很近）
                    statusText = '加强';
                    interferenceColor = '#00ff00';
                    // 光程差基于级数：m级亮条纹 = 2m × (λ/2)，单位nm，整数显示
                    const halfLambdaMultiple = 2 * Math.abs(fringeOrder);
                    pathDiffDisplay = Math.round(halfLambdaMultiple * lambdaNm / 2).toString();
                    halfLambdaMultipleDisplay = `${halfLambdaMultiple}`;
                    if (fringeOrder === 0) {
                        interferenceType = '● 中央亮条纹';
                    } else {
                        // 亮条纹级数正负相反：上方为正，下方为负
                        const brightFringeOrder = -fringeOrder;
                        const sign = brightFringeOrder > 0 ? '+' : '';
                        interferenceType = `● 第${sign}${brightFringeOrder}级亮条纹`;
                    }
                } else if (fractionalPart > 0.35 && fractionalPart < 0.65) {
                    // 暗条纹（距离半整数级数位置很近）
                    statusText = '减弱';
                    interferenceColor = '#ff4444';
                    // 暗条纹级数：从1级开始，没有0级
                    // 第m级暗条纹位于(m-1)级亮条纹和m级亮条纹之间
                    // 例如：0级和1级亮条纹之间是1级暗条纹，1级和2级之间是2级暗条纹
                    // 使用 fringeOrderFloat 直接计算暗条纹级数
                    let darkFringeOrder;
                    if (fringeOrderFloat < 0) {
                        // 上方：暗条纹级数 = ceil(|fringeOrderFloat|)
                        darkFringeOrder = Math.ceil(Math.abs(fringeOrderFloat));
                    } else {
                        // 下方：暗条纹级数 = ceil(fringeOrderFloat)
                        darkFringeOrder = Math.ceil(fringeOrderFloat);
                    }
                    // 光程差：第m级暗条纹 = (2m-1) × (λ/2)，单位nm，整数显示
                    const halfLambdaMultiple = 2 * darkFringeOrder - 1;
                    pathDiffDisplay = Math.round(halfLambdaMultiple * lambdaNm / 2).toString();
                    halfLambdaMultipleDisplay = `${halfLambdaMultiple}`;
                    // 显示格式：第±m级暗条纹
                    const sign = fringeOrderFloat < 0 ? '+' : '-';
                    interferenceType = `● 第${sign}${darkFringeOrder}级暗条纹`;
                } else {
                    // 过渡区域 - 根据亮条纹和暗条纹的光程差进行线性插值
                    statusText = '过渡';
                    interferenceColor = '#ffff00';
                    
                    // 确定相邻的亮条纹和暗条纹
                    // 如果更靠近亮条纹（fractionalPart < 0.5），则在当前fringeOrder的亮条纹和暗条纹之间
                    // 如果更靠近暗条纹（fractionalPart >= 0.5），则在当前fringeOrder的暗条纹和下一个亮条纹之间
                    let brightHalfLambdaMultiple, darkHalfLambdaMultiple;
                    let brightPathDiff, darkPathDiff;
                    let ratio; // 插值比例
                    
                    // 确定暗条纹级数（从1级开始，没有0级）
                    // 第m级暗条纹位于(m-1)级亮条纹和m级亮条纹之间
                    let darkOrder;
                    if (fringeOrderFloat < 0) {
                        // 上方：暗条纹级数 = ceil(|fringeOrderFloat|)
                        darkOrder = Math.ceil(Math.abs(fringeOrderFloat));
                    } else {
                        // 下方：暗条纹级数 = ceil(fringeOrderFloat)
                        darkOrder = Math.ceil(fringeOrderFloat);
                    }
                    
                    if (fractionalPart < 0.5) {
                        // 在亮条纹（fringeOrder）和暗条纹（darkOrder）之间
                        brightHalfLambdaMultiple = 2 * Math.abs(fringeOrder);
                        darkHalfLambdaMultiple = 2 * darkOrder - 1; // 第m级暗条纹 = (2m-1) × λ/2
                        // 从亮条纹到暗条纹的比例（0到1）
                        ratio = fractionalPart / 0.5;
                    } else {
                        // 在暗条纹（darkOrder）和下一个亮条纹（fringeOrder+1）之间
                        brightHalfLambdaMultiple = 2 * (Math.abs(fringeOrder) + 1);
                        darkHalfLambdaMultiple = 2 * darkOrder - 1; // 第m级暗条纹 = (2m-1) × λ/2
                        // 从暗条纹到亮条纹的比例（0到1）
                        ratio = (fractionalPart - 0.5) / 0.5;
                    }
                    
                    // 计算光程差（单位：nm）
                    brightPathDiff = brightHalfLambdaMultiple * lambdaNm / 2;
                    darkPathDiff = darkHalfLambdaMultiple * lambdaNm / 2;
                    
                    // 线性插值计算过渡区域的光程差
                    let interpolatedPathDiff, interpolatedHalfLambdaMultiple;
                    if (fractionalPart < 0.5) {
                        // 从亮条纹向暗条纹过渡
                        interpolatedPathDiff = brightPathDiff + ratio * (darkPathDiff - brightPathDiff);
                        interpolatedHalfLambdaMultiple = brightHalfLambdaMultiple + ratio * (darkHalfLambdaMultiple - brightHalfLambdaMultiple);
                    } else {
                        // 从暗条纹向亮条纹过渡
                        interpolatedPathDiff = darkPathDiff + ratio * (brightPathDiff - darkPathDiff);
                        interpolatedHalfLambdaMultiple = darkHalfLambdaMultiple + ratio * (brightHalfLambdaMultiple - darkHalfLambdaMultiple);
                    }
                    
                    pathDiffDisplay = Math.round(interpolatedPathDiff).toString();
                    halfLambdaMultipleDisplay = interpolatedHalfLambdaMultiple.toFixed(1);
                    interferenceType = '● 过渡区域';
                }
                
                // 绘制信息文字（重新排版，清晰明了）
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 15px Arial';
                ctx.textAlign = 'left';
                // 第一行：光程差数值
                ctx.fillText(`Δr = ${pathDiffDisplay} nm`, infoX + 10, infoY + 22);
                
                // 第二行：半波长倍数
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 13px Arial';
                ctx.fillText(`= ${halfLambdaMultipleDisplay} × λ/2`, infoX + 35, infoY + 42);
                
                // 第三行：干涉状态 + 条纹类型
                ctx.fillStyle = interferenceColor;
                ctx.font = 'bold 14px Arial';
                ctx.fillText(`${statusText} ${interferenceType}`, infoX + 10, infoY + 64);

                // 根据显示框中的条纹信息自动调节聚焦点
                // 亮条纹：波峰波峰相遇、波谷波谷相遇（相位差为0）
                // 暗条纹：波峰波谷相遇（相位差为π）
                if (targetFringeOrder !== null && !isInteracting) {
                    let adjustedY;
                    if (fractionalPart < 0.25 || fractionalPart > 0.75) {
                        // 亮条纹：吸附到亮条纹中心
                        adjustedY = centerY - targetFringeOrder * fringeSpacing;
                    } else if (fractionalPart > 0.35 && fractionalPart < 0.65) {
                        // 暗条纹：吸附到暗条纹中心
                        const nearestBrightOrder = Math.floor(fringeOrderFloat);
                        adjustedY = centerY - (nearestBrightOrder + 0.5) * fringeSpacing;
                    } else {
                        // 过渡区域：不吸附，保持当前位置
                        adjustedY = interactionTargetY;
                    }

                    // 只有当距离足够大时才进行平滑过渡，避免在目标位置附近抖动
                    const distanceToTarget = Math.abs(adjustedY - interactionTargetY);
                    if (distanceToTarget > 1) { // 超过1像素才移动
                        const easing = 0.15;
                        interactionTargetY = interactionTargetY + (adjustedY - interactionTargetY) * easing;
                    }
                }
                }
            }
            
            // 更新标注位置
            ctx.fillStyle = '#00d4ff';
            ctx.font = 'bold 16px Arial';
            ctx.fillText('光屏', screenX - 20, 20);
            // 隐藏强度分布标注
        }
        
        // 动画循环
        function animate() {
            if (isAnimating) {
                time += 0.018;
                draw();
            }
            animationId = requestAnimationFrame(animate);
        }
        
        // 自动调整到最近的亮条纹
        function adjustToBrightFringe() {
            if (interactionTargetY === null) interactionTargetY = canvas.height / 2;
            
            const centerY = canvas.height / 2;
            const lambda = params.wavelength === 0 ? 0.55 : params.wavelength / 1000;
            const d = params.slitDistance;
            const L = params.screenDistance;
            const fringeSpacing = (lambda * L * 5) / d;
            
            const yFromCenter = interactionTargetY - centerY;
            const fringeOrderFloat = yFromCenter / fringeSpacing;
            
            // 四舍五入到最近的整数级数
            const nearestOrder = Math.round(fringeOrderFloat);
            
            // 计算对应的Y坐标
            const newY = centerY + nearestOrder * fringeSpacing;
            interactionTargetY = newY;
            
            if (!isAnimating) draw();
        }
        
        // 自动调整到最近的暗条纹
        function adjustToDarkFringe() {
            if (interactionTargetY === null) interactionTargetY = canvas.height / 2;
            
            const centerY = canvas.height / 2;
            const lambda = params.wavelength === 0 ? 0.55 : params.wavelength / 1000;
            const d = params.slitDistance;
            const L = params.screenDistance;
            const fringeSpacing = (lambda * L * 5) / d;
            
            const yFromCenter = interactionTargetY - centerY;
            const fringeOrderFloat = yFromCenter / fringeSpacing;
            
            // 计算最近的半整数级数（暗条纹）
            // 暗条纹位于整数级数之间，即 k + 0.5 或 k - 0.5
            // 我们选择最近的半整数
            let nearestHalfOrder;
            const floorOrder = Math.floor(fringeOrderFloat);
            const ceilOrder = Math.ceil(fringeOrderFloat);
            
            // 确定是接近 floorOrder + 0.5 还是 ceilOrder - 0.5
            const distToFloorHalf = Math.abs(fringeOrderFloat - (floorOrder + 0.5));
            const distToCeilHalf = Math.abs(fringeOrderFloat - (ceilOrder - 0.5));
            
            if (distToFloorHalf < distToCeilHalf) {
                nearestHalfOrder = floorOrder + 0.5;
            } else {
                nearestHalfOrder = ceilOrder - 0.5;
            }
            
            // 计算对应的Y坐标
            const newY = centerY + nearestHalfOrder * fringeSpacing;
            interactionTargetY = newY;
            
            if (!isAnimating) draw();
        }
        
        // 事件监听
        document.getElementById('wavelength').addEventListener('input', (e) => {
            params.wavelength = parseFloat(e.target.value);
            document.getElementById('wavelengthValue').textContent = params.wavelength;
            if (!isAnimating) draw();
        });

        function setWavelength(wl) {
            params.wavelength = wl;
            document.getElementById('wavelength').value = wl;
            document.getElementById('wavelengthValue').textContent = wl === 0 ? '白光' : wl;

            // 如果切换到白光模式，初始化参数
            if (wl === 0) {
                // 白色圆聚焦点初始化到中央条纹处
                interactionTargetY = canvas.height / 2;
                // 双缝间距初始化为0.07mm
                params.slitDistance = 0.07;
                document.getElementById('slitDistance').value = 0.07;
                document.getElementById('slitDistanceValue').textContent = '0.07';
            }

            if (!isAnimating) draw();
        }
        
        document.getElementById('slitDistance').addEventListener('input', (e) => {
            params.slitDistance = parseFloat(e.target.value);
            document.getElementById('slitDistanceValue').textContent = params.slitDistance.toFixed(2);
            if (!isAnimating) draw();
        });
        
        document.getElementById('screenDistance').addEventListener('input', (e) => {
            params.screenDistance = parseFloat(e.target.value);
            document.getElementById('screenDistanceValue').textContent = params.screenDistance.toFixed(1);
            if (!isAnimating) draw();
        });
        
        document.getElementById('wave1WavelengthFactor').addEventListener('input', (e) => {
            params.wave1WavelengthFactor = parseFloat(e.target.value);
            document.getElementById('wave1WavelengthFactorValue').textContent = params.wave1WavelengthFactor.toFixed(2);
            if (!isAnimating) draw();
        });

        document.getElementById('wave2WavelengthFactor').addEventListener('input', (e) => {
            params.wave2WavelengthFactor = parseFloat(e.target.value);
            document.getElementById('wave2WavelengthFactorValue').textContent = params.wave2WavelengthFactor.toFixed(2);
            if (!isAnimating) draw();
        });
        
        // 缝宽度、强度比例、显示条纹数量三个参数调节已隐藏，但保留参数更新的内部逻辑
        // 这些参数仍然在计算中使用，只是用户界面隐藏了调节控件
        
        document.getElementById('toggleAnimation').addEventListener('click', () => {
            isAnimating = !isAnimating;
            const btn = document.getElementById('toggleAnimation');
            btn.innerHTML = isAnimating ? '<span>⏸ 暂停动画</span>' : '<span>▶ 继续动画</span>';
        });
        
        document.getElementById('toggleLabels').addEventListener('click', () => {
            showLabels = !showLabels;
            const btn = document.getElementById('toggleLabels');
            btn.innerHTML = showLabels ? '<span>👁 隐藏标注</span>' : '<span>👁️ 显示标注</span>';
            if (!isAnimating) draw();
        });
        
        document.getElementById('resetParams').addEventListener('click', () => {
            params = {
                wavelength: 550,
                slitDistance: 0.15,
                screenDistance: 2.0,
                slitWidth: 0.14,
                intensity: 1.2,
                maxFringes: 52,
                wave1WavelengthFactor: 1.0,
                wave2WavelengthFactor: 1.0
            };

            document.getElementById('wavelength').value = 550;
            document.getElementById('wavelengthValue').textContent = '550';
            document.getElementById('slitDistance').value = 0.15;
            document.getElementById('slitDistanceValue').textContent = '0.15';
            document.getElementById('screenDistance').value = 2.0;
            document.getElementById('screenDistanceValue').textContent = '2.0';
            
            document.getElementById('wave1WavelengthFactor').value = 1.0;
            document.getElementById('wave1WavelengthFactorValue').textContent = '1.00';
            document.getElementById('wave2WavelengthFactor').value = 1.0;
            document.getElementById('wave2WavelengthFactorValue').textContent = '1.00';

            if (!isAnimating) draw();
        });
        
        // 窗口大小调整
        window.addEventListener('resize', () => {
            resizeCanvas();
            if (!isAnimating) draw();
        });
        
        // 交互事件：鼠标和触摸
        function getCanvasPos(clientX, clientY) {
            const rect = canvas.getBoundingClientRect();
            const x = clientX - rect.left;
            const y = clientY - rect.top;
            return { x, y };
        }
        
        function handleInteractionStart(clientX, clientY) {
            // 白光模式下禁用交互
            if (params.wavelength === 0) return;

            const pos = getCanvasPos(clientX, clientY);
            // 检查是否在光屏范围内（screenX 到 screenX+screenWidth）
            const screenX = canvas.width - 100;
            const screenWidth = 60;
            if (pos.x >= screenX && pos.x <= screenX + screenWidth) {
                interactionTargetY = pos.y;
                isInteracting = true;
                if (!isAnimating) draw();
            }
        }

        function handleInteractionMove(clientX, clientY) {
            // 白光模式下禁用交互
            if (params.wavelength === 0) return;

            if (!isInteracting) return;
            const pos = getCanvasPos(clientX, clientY);
            interactionTargetY = pos.y;
            if (!isAnimating) draw();
        }
        
        function handleInteractionEnd() {
            isInteracting = false;
            // 可以不清除 interactionTargetY，保持显示
            if (!isAnimating) draw();
        }
        
        canvas.addEventListener('mousedown', (e) => {
            // 白光模式下禁用交互
            if (params.wavelength === 0) return;
            handleInteractionStart(e.clientX, e.clientY);
        });
        canvas.addEventListener('mousemove', (e) => {
            // 白光模式下禁用交互
            if (params.wavelength === 0) return;
            handleInteractionMove(e.clientX, e.clientY);
        });
        canvas.addEventListener('mouseup', handleInteractionEnd);
        canvas.addEventListener('mouseleave', handleInteractionEnd);

        canvas.addEventListener('touchstart', (e) => {
            // 白光模式下禁用交互
            if (params.wavelength === 0) return;
            e.preventDefault();
            if (e.touches.length > 0) {
                handleInteractionStart(e.touches[0].clientX, e.touches[0].clientY);
            }
        });
        canvas.addEventListener('touchmove', (e) => {
            // 白光模式下禁用交互
            if (params.wavelength === 0) return;
            e.preventDefault();
            if (e.touches.length > 0) {
                handleInteractionMove(e.touches[0].clientX, e.touches[0].clientY);
            }
        });
        canvas.addEventListener('touchend', handleInteractionEnd);
        canvas.addEventListener('touchcancel', handleInteractionEnd);
        
        // 语音讲解逻辑
        const audio = document.getElementById('explanationAudio');
        const playBtn = document.getElementById('playExplanation');
        let isPlaying = false;

        playBtn.addEventListener('click', () => {
            if (!isPlaying) {
                audio.play();
                playBtn.innerHTML = '<span>⏹ 停止讲解</span>';
                isPlaying = true;
            } else {
                audio.pause();
                audio.currentTime = 0;
                playBtn.innerHTML = '<span>🔊 播放男声详细讲解</span>';
                isPlaying = false;
            }
        });

        audio.onended = () => {
            playBtn.innerHTML = '<span>🔊 播放男声详细讲解</span>';
            isPlaying = false;
        };

        // 初始化
        resizeCanvas();
        animate();
