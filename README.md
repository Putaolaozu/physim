# Physim｜高中物理仿真实验

高中物理课堂交互仿真合集。项目包含 298 个实验目录。

## 离线使用

将整个项目文件夹复制到电脑或一体机，双击根目录的 `index.html`，从目录中打开实验。

离线浏览器测试仍发现 8 个页面存在跳转或运行错误，具体见 [离线问题清单](tools/reports/offline-limitations.json)。清单中的页面需要进一步处理，课堂使用前请先验证。3D 页面也取决于设备的图形支持。

## 目录

```text
index.html                  总目录
experiments/
  <英文实验名>/
    index.html              页面结构
    style.css               页面样式
    *-inline-*.js           从原页面分离的脚本
    *-events.js             事件绑定，按需存在
    images/ audio/ data/     按需保存专属资源
assets/
  vendor/                   本地第三方库、字体及配套资源
  css/ js/ data/            公共站点样式、脚本和数据
tools/
  reports/                  分批迁移及离线回归记录
```

## 本地运行库

GlowScript 3.2、Three.js r160 和 p5.js 1.4.0 的本地版本用于离线运行。相关许可和来源见 `assets/vendor/glowscript/3.2/`、`assets/vendor/js/vendor/physim-filemode/THREE-LICENSE.txt` 及对应库文件的许可声明。
