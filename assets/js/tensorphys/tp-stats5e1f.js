// Author: 物理薛老师 (xsm@mail.sdu.edu.cn)
// 匿名页面使用时长统计（服务端 server/src/lib/page-stats.js；由 html-gate 注入每个页面）。
// 只上报「当前页面路径 + 本页前台时长 + 有操作的时长」，不读写 cookie / localStorage，不生成任何访客标识。
// 前台时长：页面可见即计；互动时长：页面可见且最近 60 秒内有点击/按键/滚动/触摸/鼠标移动。
(function () {
  if (!navigator.sendBeacon || !window.JSON) return;
  try { if (window.top !== window) return; } catch (e) { return; }   // iframe 里的子页面不单独计数
  var ENDPOINT = '/api/stats/beat';
  var TICK_MS = 5000, SEND_MS = 60000, ACTIVE_WINDOW_MS = 60000, MAX_GAP_MS = 15000;
  var path = location.pathname;
  var fg = 0, act = 0;
  var last = Date.now(), lastInput = 0, lastSend = Date.now();   // 没有任何操作前不算互动
  var visible = document.visibilityState === 'visible';
  var viewed = false, started = false;

  function tick() {
    var now = Date.now(), d = now - last;
    last = now;
    if (d < 0 || d > MAX_GAP_MS) d = 0;          // 电脑休眠/计时器被冻结：这段不计
    if (started && visible) {
      fg += d;
      if (now - lastInput <= ACTIVE_WINDOW_MS) act += d;
    }
  }

  function send(isView) {
    tick();
    if (!isView && fg < 1000) return;
    var payload = JSON.stringify({ p: path, v: isView ? 1 : 0, fg: Math.round(fg), act: Math.round(Math.min(act, fg)) });
    var ok = false;
    try { ok = navigator.sendBeacon(ENDPOINT, payload); } catch (e) { /* 统计失败不影响页面 */ }
    lastSend = Date.now();
    if (ok) { fg = 0; act = 0; viewed = viewed || isView; }   // 发送失败则时长留到下次一起报
  }

  function onInput() { lastInput = Date.now(); }
  ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll', 'mousemove'].forEach(function (ev) {
    window.addEventListener(ev, onInput, { passive: true, capture: true });
  });

  document.addEventListener('visibilitychange', function () {
    tick();
    visible = document.visibilityState === 'visible';
    if (!visible) send(false);
    else if (!viewed) send(true);      // 后台打开的标签页：第一次真正看到时才算一次浏览
  });
  window.addEventListener('pagehide', function () { send(false); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { last = Date.now(); viewed = false; if (visible) send(true); } });

  setInterval(function () {
    tick();
    if (Date.now() - lastSend >= SEND_MS) send(false);
  }, TICK_MS);

  function start() { started = true; last = Date.now(); visible = document.visibilityState === 'visible'; if (visible) send(true); }
  // 地址栏预测会预渲染页面，用户真正打开前不计
  if (document.prerendering) document.addEventListener('prerenderingchange', start, { once: true });
  else start();
})();
