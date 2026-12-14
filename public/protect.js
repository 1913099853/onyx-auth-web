(function () {
  // 前端防误触：拦截常见打开开发者工具的快捷键
  function blocked(e) {
    var key = (e.key || '').toLowerCase();
    var devtools =
      e.key === 'F12' ||
      (e.ctrlKey && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) ||
      (e.metaKey && e.altKey && (key === 'i' || key === 'j' || key === 'c')) ||
      (e.ctrlKey && key === 'u');

    if (devtools) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  }

  document.addEventListener('keydown', blocked, true);
})();
