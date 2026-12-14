// ONYX 自定义光标：默认紫色箭头 + 悬停六边形
(function () {
  if (!window.matchMedia || !window.matchMedia('(pointer: fine)').matches) return;

  const style = document.createElement('style');
  style.textContent = [
    'html, body { cursor: url("/cursors/default.png?v=3") 3 2, auto !important; }',
    'a, button, .btn, .card, .tab, summary, [role="button"], label, select, input[type="checkbox"], input[type="radio"] { cursor: url("/cursors/pointer.png?v=2") 16 16, pointer !important; }',
    'input[type="text"], input[type="password"], input[type="email"], textarea { cursor: text !important; }'
  ].join('\n');
  document.head.appendChild(style);
})();