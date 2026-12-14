(function () {
  if (window.onyxToast) return;

  var DURATION = 3200;

  var style = document.createElement('style');
  style.textContent =
    '#onyx-toasts{position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:99999;' +
    'display:flex;flex-direction:column;gap:10px;align-items:center;pointer-events:none;}' +
    '.onyx-toast{position:relative;min-width:220px;max-width:82vw;padding:13px 28px 16px;' +
    'border-radius:8px;color:#fff;font-size:14px;font-weight:500;text-align:center;' +
    'box-shadow:0 10px 34px rgba(0,0,0,.45);background:#b05252;' +
    'opacity:0;transform:translateY(-18px) scale(.96);' +
    'transition:opacity .22s ease,transform .22s cubic-bezier(.2,.9,.25,1);' +
    'font-family:"Microsoft YaHei UI","PingFang SC","Segoe UI",sans-serif;letter-spacing:.5px;}' +
    '.onyx-toast.show{opacity:1;transform:translateY(0) scale(1);}' +
    '.onyx-toast.ok{background:#2f9e6b;}' +
    '.onyx-toast.info{background:#3b3b46;}' +
    '.onyx-progress{position:absolute;left:12px;right:12px;bottom:4px;height:2px;border-radius:2px;' +
    'background:#f06470;transform-origin:left center;transform:scaleX(1);' +
    'transition:transform ' + (DURATION / 1000) + 's linear;}' +
    '.onyx-toast.ok .onyx-progress{background:#7dffb0;}' +
    '.onyx-toast.info .onyx-progress{background:#9a9aa4;}';
  document.head.appendChild(style);

  window.onyxToast = function (text, kind) {
    if (!text) return;
    var wrap = document.getElementById('onyx-toasts');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'onyx-toasts';
      document.body.appendChild(wrap);
    }

    var el = document.createElement('div');
    el.className = 'onyx-toast ' + (kind === 'ok' ? 'ok' : kind === 'err' ? 'err' : 'info');
    el.textContent = text;

    var bar = document.createElement('div');
    bar.className = 'onyx-progress';
    el.appendChild(bar);

    wrap.appendChild(el);

    requestAnimationFrame(function () {
      el.classList.add('show');
      requestAnimationFrame(function () {
        bar.style.transform = 'scaleX(0)';
      });
    });

    setTimeout(function () {
      el.classList.remove('show');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    }, DURATION);
  };
})();
