(function () {
  if (window.onyxToast) return;

  var style = document.createElement('style');
  style.textContent =
    '#onyx-toasts{position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:99999;' +
    'display:flex;flex-direction:column;gap:10px;align-items:center;pointer-events:none;}' +
    '.onyx-toast{min-width:220px;max-width:82vw;padding:13px 28px;border-radius:8px;color:#fff;' +
    'font-size:14px;font-weight:500;text-align:center;box-shadow:0 10px 34px rgba(0,0,0,.45);' +
    'opacity:0;transform:translateY(-10px);transition:opacity .18s ease,transform .18s ease;' +
    'font-family:"Microsoft YaHei UI","PingFang SC","Segoe UI",sans-serif;letter-spacing:.5px;}' +
    '.onyx-toast.show{opacity:1;transform:translateY(0);}' +
    '.onyx-toast.err{background:#b05252;}' +
    '.onyx-toast.ok{background:#2f9e6b;}' +
    '.onyx-toast.info{background:#3b3b46;}';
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
    wrap.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    setTimeout(function () {
      el.classList.remove('show');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 250);
    }, 3200);
  };
})();
