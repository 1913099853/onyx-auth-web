(function () {
  var PAGES = [
    {
      id: 'home', group: '开始', title: '文档首页',
      html:
        '<h1>ONYX 文档</h1>' +
        '<p>欢迎来到 ONYX 文档。这里整理了安装、菜单、账号与卡密，以及常见问题的处理方式。</p>' +
        '<div class="callout">ONYX 是面向单机模式的脚本平台，不涉及 GTA Online。</div>' +
        '<h2>快速开始</h2>' +
        '<div class="card-grid">' +
        '<a class="doc-card" href="#install"><b>安装启动器</b><p>下载、运行、首次登录</p></a>' +
        '<a class="doc-card" href="#menu"><b>菜单使用</b><p>进故事模式按 F6</p></a>' +
        '<a class="doc-card" href="#account"><b>账号与卡密</b><p>注册、登录、激活</p></a>' +
        '<a class="doc-card" href="#faq"><b>常见问题</b><p>登录失败、F6 没反应</p></a>' +
        '</div>'
    },
    {
      id: 'install', group: '开始', title: '安装启动器',
      html:
        '<h1>安装启动器</h1>' +
        '<h2>下载</h2>' +
        '<p>打开 <a href="/download">下载页</a>，下载 <code>OnyxLauncher.exe</code>（约 68 MB）。</p>' +
        '<h2>运行</h2>' +
        '<ul>' +
        '<li>把下载的 <code>OnyxLauncher.exe</code> 放到任意目录，例如 <code>D:/ONYX</code>。</li>' +
        '<li>双击 <code>OnyxLauncher.exe</code>，不需要额外安装运行时。</li>' +
        '</ul>' +
        '<h2>登录</h2>' +
        '<p>启动器使用网站账号。首次使用请先在 <a href="/panel">注册页面</a> 创建账号，再回到启动器登录。</p>' +
        '<h2>单机菜单的文件</h2>' +
        '<p>把下面这些文件放进游戏根目录（<code>GTA5_Enhanced.exe</code> 同级）：</p>' +
        '<pre><code>ScriptHookV.dll\n' +
        'dinput8.dll\n' +
        'ScriptHookVDotNet.asi\n' +
        'ScriptHookVDotNet3.dll\n' +
        'ScriptHookVDotNet2.dll\n' +
        'ScriptHookVDotNet.ini\n' +
        'MinHook.x64.dll</code></pre>' +
        '<p>然后在启动器点「安装脚本」，或手动把 <code>MyFirstMod.dll</code> 放进游戏目录下的 <code>scripts</code> 文件夹。</p>'
    },
    {
      id: 'menu', group: '开始', title: '菜单使用',
      html:
        '<h1>菜单使用</h1>' +
        '<h2>打开菜单</h2>' +
        '<ol>' +
        '<li>在 Rockstar Launcher 的设置里关闭 BattlEye。</li>' +
        '<li>启动游戏，选择故事模式。</li>' +
        '<li>进入游戏后按 <code>F6</code>。</li>' +
        '</ol>' +
        '<h2>按键</h2>' +
        '<table>' +
        '<tr><th>按键</th><th>功能</th></tr>' +
        '<tr><td>↑ / ↓</td><td>选择项目</td></tr>' +
        '<tr><td>← / →</td><td>调整数值</td></tr>' +
        '<tr><td>Enter</td><td>确认 / 开关</td></tr>' +
        '<tr><td>Q / E</td><td>切换页签</td></tr>' +
        '<tr><td>Backspace</td><td>关闭菜单</td></tr>' +
        '</table>' +
        '<h2>功能分类（共 31 项）</h2>' +
        '<ul>' +
        '<li>人物：无敌模式、无限体力、隐身、回满血量和护甲、清除通缉、超级跳、无限氧气、快速奔跑、传送到地图标记点</li>' +
        '<li>载具：选择车辆（15 种车型）、刷车、载具无敌、修理当前载具、删除当前载具、引擎动力倍率、清除周围交通</li>' +
        '<li>武器：无限弹夹、无限弹药、爆炸子弹、选择武器、刷枪、刷全部武器、伤害倍率</li>' +
        '<li>世界：天气、时间、警察无视、行人密度、通缉等级、清理周围行人</li>' +
        '<li>设置：保存设置、关于 ONYX</li>' +
        '</ul>' +
        '<div class="callout">只用于故事模式。不要进入 GTA Online，进入线上后游戏会自动关闭。</div>'
    },
    {
      id: 'account', group: '账号', title: '注册与登录',
      html:
        '<h1>注册与登录</h1>' +
        '<h2>注册</h2>' +
        '<p>打开 <a href="/panel">https://onyx-auth-web.netlify.app/panel</a>，点「创建一个」：</p>' +
        '<ul>' +
        '<li>账号 3–20 个字符</li>' +
        '<li>密码至少 6 位</li>' +
        '</ul>' +
        '<h2>登录</h2>' +
        '<p>网站和启动器使用同一个账号，启动器默认连接线上站点。</p>' +
        '<h2>修改密码</h2>' +
        '<p>登录网站后，在 <a href="/settings">设置</a> 页面修改密码。</p>'
    },
    {
      id: 'key', group: '账号', title: '卡密激活',
      html:
        '<h1>卡密激活</h1>' +
        '<p>卡密由管理员生成，一张只能使用一次。支持月卡（增加天数）和永久卡。</p>' +
        '<h2>激活方法</h2>' +
        '<ol>' +
        '<li>登录网站，进入控制台。</li>' +
        '<li>在卡密输入框粘贴卡密并点激活。</li>' +
        '<li>激活后账号会显示对应有效期。</li>' +
        '</ol>' +
        '<h2>管理员生成卡密</h2>' +
        '<p>网页：打开 <a href="/admin">/admin</a>，输入管理员令牌（环境变量 <code>ONYX_ADMIN_TOKEN</code>）后生成。</p>' +
        '<p>桌面：打开 ONYX 卡密生成器，服务器和令牌已保存，直接点「生成」即可，生成的卡密会立即写入线上。</p>'
    },
    {
      id: 'faq', group: '帮助', title: '常见问题',
      html:
        '<h1>常见问题</h1>' +
        '<h2>登录提示「服务器错误」</h2>' +
        '<p>通常是网络问题，稍等几秒重试；如果一直不行，确认地址是 <code>https://onyx-auth-web.netlify.app</code>。</p>' +
        '<h2>启动器登录不了</h2>' +
        '<p>启动器账号必须是在线上网站注册的。本机旧版 <code>users.json</code> 里的账号不会同步过去，需要重新注册一次。</p>' +
        '<h2>按 F6 没反应</h2>' +
        '<p>检查 ScriptHookV 和 SHVDN Enhanced 是否已放进游戏根目录、BattlEye 是否关闭。还可以查看游戏目录的 <code>ScriptHookVDotNet.log</code>。</p>' +
        '<h2>卡密提示已被使用</h2>' +
        '<p>卡密是一次性的，激活后不能重复使用。</p>' +
        '<h2>网站或启动器打不开</h2>' +
        '<p>Netlify 免费站点偶尔会慢，刷新或稍后重试即可。</p>'
    },
    {
      id: 'changelog', group: '帮助', title: '更新日志',
      html:
        '<h1>更新日志</h1>' +
        '<h2>v1.0 · 2026-12-14</h2>' +
        '<ul>' +
        '<li>ONYX 官网、账号系统、卡密系统上线，托管在 Netlify。</li>' +
        '<li>启动器、卡密生成器接入线上站点。</li>' +
        '<li>新增本套文档。</li>' +
        '<li>自定义光标、细滚动条、Logo 与 favicon。</li>' +
        '</ul>'
    }
  ];

  var sidebar = document.getElementById('sidebar');
  var article = document.getElementById('article');
  var search = document.getElementById('search');
  var pop = document.getElementById('searchPop');
  var toggle = document.getElementById('menuToggle');

  // 侧边栏
  var groups = [];
  PAGES.forEach(function (p) {
    var g = groups.filter(function (x) { return x.name === p.group; })[0];
    if (!g) { g = { name: p.group, items: [] }; groups.push(g); }
    g.items.push(p);
  });
  sidebar.innerHTML = groups.map(function (g) {
    return '<div class="side-group"><div class="side-title">' + g.name + '</div>' +
      g.items.map(function (p) {
        return '<a class="side-link" data-id="' + p.id + '" href="#' + p.id + '">' + p.title + '</a>';
      }).join('') + '</div>';
  }).join('') +
    '<div class="foot">© ONYX v1.0</div>';

  function plain(p) {
    return (p.title + ' ' + p.group + ' ' + p.html.replace(/<[^>]+>/g, ' ')).toLowerCase();
  }

  function currentId() {
    var id = (location.hash || '').replace(/^#/, '');
    return PAGES.some(function (p) { return p.id === id; }) ? id : 'home';
  }

  function render() {
    var id = currentId();
    var page = PAGES.filter(function (p) { return p.id === id; })[0] || PAGES[0];
    article.innerHTML = page.html;
    document.title = page.title + ' · ONYX 文档';
    var links = sidebar.querySelectorAll('.side-link');
    for (var i = 0; i < links.length; i++) {
      links[i].classList.toggle('active', links[i].getAttribute('data-id') === id);
    }
    sidebar.classList.remove('open');
    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', render);
  sidebar.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('.side-link') : null;
    if (a) sidebar.classList.remove('open');
  });

  if (toggle) {
    toggle.addEventListener('click', function () { sidebar.classList.toggle('open'); });
  }

  // 搜索
  function updateSearch() {
    var q = (search.value || '').trim().toLowerCase();
    if (!q) { pop.classList.remove('open'); pop.innerHTML = ''; return; }
    var hits = PAGES.filter(function (p) { return plain(p).indexOf(q) >= 0; });
    pop.innerHTML = hits.length
      ? hits.map(function (p) {
          return '<a data-id="' + p.id + '" href="#' + p.id + '">' + p.title + '</a>';
        }).join('')
      : '<div class="none">没有找到相关页面</div>';
    pop.classList.add('open');
  }

  search.addEventListener('input', updateSearch);
  search.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      var first = pop.querySelector('a');
      if (first) { location.hash = '#' + first.getAttribute('data-id'); pop.classList.remove('open'); search.blur(); }
    } else if (e.key === 'Escape') {
      pop.classList.remove('open'); search.blur();
    }
  });
  pop.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (a) { pop.classList.remove('open'); search.value = ''; }
  });
  document.addEventListener('click', function (e) {
    if (!pop.contains(e.target) && e.target !== search) pop.classList.remove('open');
  });

  // 快捷键 Ctrl+K
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault(); search.focus();
    }
  });

  render();
})();
