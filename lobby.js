// 게임 로비 화면. game.json 에서 온 글자는 모두 textContent 로만 넣는다.
'use strict';
(() => {
  // 게임 안에서 로비 주소로 이동하면 로비가 겹쳐 열리지 않게 바깥 창을 로비로 되돌린다
  if (window.top !== window) { try { window.top.location.replace(location.href); return; } catch (e) {} }

  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  // ── 언어 ──
  const LANGS = { ko: '한국어', en: 'English', ja: '日本語', zh: '中文', es: 'Español' };
  const ALL = {
    lobby: ['게임 로비', 'Game Lobby', 'ゲームロビー', '游戏大厅', 'Sala de juegos'],
    start: ['게임 시작', 'Play', 'ゲーム開始', '开始游戏', 'Jugar'],
    full: ['전체 화면으로 시작', 'Play full screen', '全画面で開始', '全屏开始', 'Pantalla completa'],
    fav: ['즐겨찾기', 'Favorite', 'お気に入り', '收藏', 'Favorito'],
    favs: ['즐겨찾기', 'Favorites', 'お気に入り', '收藏', 'Favoritos'],
    all: ['모든 게임', 'All games', 'すべてのゲーム', '全部游戏', 'Todos los juegos'],
    any: ['전체', 'All', 'すべて', '全部', 'Todos'],
    recent: ['이어서 하기', 'Jump back in', '続けて遊ぶ', '继续玩', 'Seguir jugando'],
    search: ['게임 찾기', 'Find a game', 'ゲームを探す', '查找游戏', 'Buscar un juego'],
    lang: ['언어', 'Language', '言語', '语言', 'Idioma'],
    genre: ['장르', 'Genre', 'ジャンル', '类型', 'Género'],
    players: ['인원', 'Players', '人数', '人数', 'Jugadores'],
    controls: ['조작', 'Controls', '操作', '操作', 'Controles'],
    soon: ['준비 중', 'Coming soon', '準備中', '准备中', 'Próximamente'],
    back: ['로비로 돌아가기', 'Back to lobby', 'ロビーに戻る', '返回大厅', 'Volver a la sala'],
    screen: ['전체 화면', 'Full screen', '全画面', '全屏', 'Pantalla completa'],
    loading: ['게임을 불러오는 중', 'Loading games', 'ゲームを読み込み中', '正在加载游戏', 'Cargando juegos'],
    retry: ['다시 불러오기', 'Try again', '再読み込み', '重新加载', 'Reintentar'],
    down: ['로비가 꺼져 있습니다', 'The lobby is not running', 'ロビーが起動していません', '大厅未启动', 'La sala no está activa'],
    downT: ['lobby 폴더의 LobbyServer.exe 를 실행한 뒤 다시 불러오세요.', 'Run LobbyServer.exe in the lobby folder, then try again.', 'lobby フォルダーの LobbyServer.exe を起動してから再読み込みしてください。', '请运行 lobby 文件夹中的 LobbyServer.exe，然后重新加载。', 'Ejecuta LobbyServer.exe en la carpeta lobby y vuelve a intentarlo.'],
    net: ['로비를 불러오지 못했습니다', 'The lobby could not load', 'ロビーを読み込めませんでした', '无法加载大厅', 'No se pudo cargar la sala'],
    netT: ['인터넷 연결을 확인한 뒤 다시 불러오세요.', 'Check your connection, then try again.', '接続を確認してから再読み込みしてください。', '请检查网络后重新加载。', 'Comprueba tu conexión y vuelve a intentarlo.'],
    rights: ['© 2026 모든 권리 보유. 허락 없이 복사하거나 재배포할 수 없습니다.', '© 2026 All rights reserved. No copying or redistribution without permission.', '© 2026 無断複製・再配布を禁じます。', '© 2026 版权所有，未经许可不得复制或转载。', '© 2026 Todos los derechos reservados. Prohibida la copia o redistribución sin permiso.'],
    empty: ['아직 게임이 없습니다', 'No games yet', 'まだゲームがありません', '还没有游戏', 'Aún no hay juegos'],
    emptyT: ['games 폴더에 게임 폴더를 넣고 다시 불러오세요.', 'Put a game folder in the games folder, then try again.', 'games フォルダーにゲームのフォルダーを入れて再読み込みしてください。', '请把游戏文件夹放入 games 文件夹，然后重新加载。', 'Pon una carpeta de juego en games y vuelve a intentarlo.'],
    noFind: ['찾는 게임이 없습니다. 다른 말로 검색해 보세요.', 'No match. Try another word.', '見つかりません。別の言葉で探してください。', '没有找到，请换个词。', 'Sin resultados. Prueba otra palabra.'],
    noFav: ['즐겨찾기한 게임이 없습니다. 별 버튼을 누르면 여기에 모입니다.', 'No favorites yet. Press the star on a game to keep it here.', 'お気に入りはまだありません。星を押すとここに集まります。', '还没有收藏。按星标即可收藏到这里。', 'Aún no hay favoritos. Pulsa la estrella de un juego.'],
    skip: ['목록에 넣지 못한 폴더: ', 'Folders that could not be listed: ', '一覧に入らなかったフォルダー：', '未能列出的文件夹：', 'Carpetas que no se pudieron mostrar: '],
    now: ['방금', 'just now', 'たった今', '刚刚', 'ahora'],
    min: ['#분 전', '# min ago', '#分前', '#分钟前', 'hace # min'],
    hour: ['#시간 전', '# h ago', '#時間前', '#小时前', 'hace # h'],
    day: ['#일 전', '# d ago', '#日前', '#天前', 'hace # d']
  };
  let lang = 'ko';
  try { lang = localStorage.getItem('lobby.lang') || (navigator.language || '').slice(0, 2).toLowerCase(); } catch (e) {}
  if (!LANGS[lang]) lang = 'en';
  const t = (k, n) => ALL[k][Object.keys(LANGS).indexOf(lang)].replace('#', n);

  // ── 저장 (브라우저가 막아 두면 이번 화면에서만 기억) ──
  const memory = {};
  const load = key => {
    try { const v = JSON.parse(localStorage.getItem('lobby.' + key)); if (Array.isArray(v)) return v; } catch (e) {}
    return memory[key] || [];
  };
  const save = (key, v) => {
    memory[key] = v;
    try { localStorage.setItem('lobby.' + key, JSON.stringify(v)); } catch (e) {}
  };

  // ── 게임 정보 정리. game.json 의 i18n.<언어> 에 있는 값이 먼저다 ──
  const str = v => (typeof v === 'string' || typeof v === 'number') ? String(v).trim() : '';
  const arr = v => (Array.isArray(v) ? v : str(v).split(/[·,\/]/)).map(str).filter(Boolean);
  const hex = v => /^#[0-9a-f]{6}$/i.test(v) ? v : '#8a2a1c';
  const ink = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255)
    .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
    .reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0) < .2 ? '#fff' : '#120f0e';
  function file(base, path) {
    const parts = path.split('/');
    if (!path || /[:\\?#]/.test(path) || parts.some(p => !p || p.startsWith('.'))) return '';
    return base + parts.map(encodeURIComponent).join('/');
  }
  function normalize(g) {
    const tr = g.i18n && typeof g.i18n === 'object' && g.i18n[lang] || {}, v = k => tr[k] || g[k], c = hex(str(g.color));
    return {
      id: g.id, url: g.url, ready: g.ready !== false, title: str(v('title')) || g.id, c, on: ink(c),
      sub: str(v('subtitle')), genre: arr(v('genre')), players: str(v('players')), controls: arr(v('controls')),
      desc: str(v('description')), cover: file(g.url, str(g.cover)), hero: file(g.url, str(g.hero)), logo: file(g.url, str(g.logo)), added: str(g.added)
    };
  }
  const paint = (n, g) => { n.style.setProperty('--c', g.c); n.style.setProperty('--on', g.on); };

  // ── 상태 ──
  let raw = [], games = [], snapshot = null, genre = '', favOnly = false, opener = null, top = '', state = ['', '', ''], skipped = [];
  const findGame = id => games.find(g => g.id === id);
  const byNew = (a, b) => (b.ready - a.ready) || b.added.localeCompare(a.added) || a.title.localeCompare(b.title);
  const remember = g => save('recent', [{ id: g.id, at: Date.now() }, ...load('recent').filter(r => r && r.id !== g.id)].slice(0, 12));
  function ago(at) {
    const m = Math.floor((Date.now() - at) / 60000);
    return !(m >= 1) ? t('now') : m < 60 ? t('min', m) : m < 1440 ? t('hour', Math.floor(m / 60)) : t('day', Math.floor(m / 1440));
  }

  // ── 버튼 ──
  function starButton(g) {
    const b = el('button', 'btn star'), ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
    b.type = 'button';
    b.dataset.fav = g.id;
    b.title = t('fav');
    b.setAttribute('aria-label', g.title + ', ' + t('fav'));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    p.setAttribute('d', 'm12 3 2.8 5.8 6.2.9-4.5 4.4 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.7l6.2-.9z');
    svg.append(p);
    b.append(svg);
    b.setAttribute('aria-pressed', load('fav').includes(g.id));
    b.addEventListener('click', () => {
      const f = load('fav'), on = !f.includes(g.id);
      save('fav', on ? [...f, g.id] : f.filter(x => x !== g.id));
      document.querySelectorAll('[data-fav]').forEach(x => { if (x.dataset.fav === g.id) x.setAttribute('aria-pressed', on); });
      if (favOnly) { renderList(); if (!b.isConnected) $('all-h').focus(); }
    });
    return b;
  }
  function actions(g, big) {
    const box = el('div', 'acts');
    if (g.ready) {
      const go = el('a', 'btn go', t('start'));
      go.href = g.url;
      go.setAttribute('aria-label', g.title + ', ' + t('start'));
      go.addEventListener('click', () => remember(g));
      box.append(go);
      if (big) {
        const full = el('button', 'btn', t('full'));
        full.type = 'button';
        full.addEventListener('click', () => play(g, full));
        box.append(full);
      }
    } else box.append(el('p', 'wait', t('soon')));
    box.append(starButton(g));
    return box;
  }
  function facts(g) {
    const d = el('dl', 'facts');
    [['genre', g.genre.join(', ')], ['players', g.players], ['controls', g.controls.join(', ')]].forEach(([k, v]) => {
      if (!v) return;
      const r = el('div');
      r.append(el('dt', '', t(k)), el('dd', '', v));
      d.append(r);
    });
    return d;
  }
  function art(src, cls) {
    const img = new Image();
    img.alt = '';
    img.className = cls;
    img.addEventListener('error', () => img.remove());
    img.src = src;
    return img;
  }

  // ── 화면 그리기 ──
  function renderHero() {
    const hero = $('hero'), sorted = [...games].sort(byNew), g = findGame(top) || sorted[0], text = el('div', 'hero-text'), title = el('h2', 'hero-title');
    top = g.id;
    hero.replaceChildren();
    paint(document.documentElement, g);
    title.id = 'hero-title';
    const plain = () => { title.className = 'hero-title'; title.textContent = g.title; };
    if (g.logo) {
      const img = new Image();
      img.alt = g.title;
      img.addEventListener('error', plain);
      img.src = g.logo;
      title.classList.add('mark');
      title.append(img);
    } else plain();
    if (g.hero || g.cover) hero.append(art(g.hero || g.cover, 'hero-img'));
    text.append(title, el('p', 'hero-sub', g.sub), actions(g, true));
    hero.append(text);
    if (games.length > 1) {
      const strip = el('div', 'strip');
      sorted.slice(0, 6).forEach(x => {
        const b = el('button', 'pick');
        b.type = 'button';
        b.setAttribute('aria-label', x.title);
        b.setAttribute('aria-pressed', x.id === g.id);
        paint(b, x);
        b.append(el('b', '', x.title));
        if (x.cover) b.append(art(x.cover, ''));
        b.addEventListener('click', () => { top = x.id; renderHero(); const n = [...document.querySelectorAll('.pick')].find(p => p.getAttribute('aria-pressed') === 'true'); if (n) n.focus(); });
        strip.append(b);
      });
      hero.append(strip);
    }
  }
  function renderRecent() {
    const items = load('recent').map(r => ({ g: r && findGame(r.id), at: r && r.at })).filter(r => r.g && r.g.ready).slice(0, 4);
    $('recent').hidden = items.length < 1 || games.length < 2;
    $('recent-list').replaceChildren(...items.map(({ g, at }) => {
      const li = el('li'), a = el('a', 'back');
      a.href = g.url;
      if (g.cover) a.append(art(g.cover, ''));
      a.append(el('b', '', g.title), el('span', '', ago(at)));
      a.addEventListener('click', () => remember(g));
      li.append(a);
      return li;
    }));
  }
  function renderFilters() {
    const box = $('filters'), names = [...new Set(games.flatMap(g => g.genre))];
    box.hidden = $('find').hidden = games.length < 2;
    if (box.hidden) { genre = ''; favOnly = false; $('q').value = ''; }
    if (!names.includes(genre)) genre = '';
    const chip = (label, isOn, click) => {
      const b = el('button', 'chip', label);
      b.type = 'button';
      b.isOn = isOn;
      b.addEventListener('click', () => { click(); sync(); renderList(); });
      return b;
    };
    const sync = () => [...box.children].forEach(b => b.setAttribute('aria-pressed', b.isOn()));
    box.replaceChildren(
      chip(t('any'), () => !genre && !favOnly, () => { genre = ''; favOnly = false; }),
      ...names.map(n => chip(n, () => genre === n, () => { genre = genre === n ? '' : n; })),
      chip(t('favs'), () => favOnly, () => { favOnly = !favOnly; }));
    sync();
  }
  function card(g) {
    const li = el('li', 'game'), pic = el(g.ready ? 'a' : 'div', 'pic'), info = el('div', 'info');
    paint(li, g);
    if (g.ready) { pic.href = g.url; pic.tabIndex = -1; pic.addEventListener('click', () => remember(g)); }
    pic.setAttribute('aria-hidden', 'true');
    pic.append(el('b', '', g.title));
    if (g.cover) pic.append(art(g.cover, ''));
    info.append(el('h3', '', g.title));
    if (g.sub) info.append(el('p', 'sub', g.sub));
    if (g.desc) info.append(el('p', 'desc', g.desc));
    info.append(facts(g), actions(g));
    li.append(pic, info);
    return li;
  }
  function renderList() {
    const q = $('q').value.trim().toLowerCase(), fav = load('fav');
    const shown = games.filter(g =>
      (!genre || g.genre.includes(genre)) && (!favOnly || fav.includes(g.id)) &&
      (!q || [g.title, g.sub, g.desc, ...g.genre].join(' ').toLowerCase().includes(q)))
      .sort((a, b) => (fav.includes(b.id) - fav.includes(a.id)) || byNew(a, b));
    $('list').replaceChildren(...shown.map(card));
    $('list').hidden = !shown.length;
    $('list').classList.toggle('few', games.length < 3);
    $('none').textContent = shown.length ? '' : favOnly && !q ? t('noFav') : t('noFind');
  }
  function notice() {
    const [kind, title, text] = state;
    $('notice').hidden = !kind;
    ['hero', 'all'].forEach(id => { $(id).hidden = !!kind; });
    if (!kind) return;
    $('recent').hidden = true;
    $('notice-title').textContent = t(title);
    $('notice-text').textContent = text ? t(text) : '';
    $('retry').hidden = !text;
  }
  function render() {
    document.documentElement.lang = lang;
    document.title = t('lobby');
    document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
    $('q').placeholder = t('search');
    $('q').setAttribute('aria-label', t('search'));
    $('lang').setAttribute('aria-label', t('lang'));
    $('skipped').hidden = !skipped.length;
    $('skipped').textContent = t('skip') + skipped.join(', ');
    games = raw.map(normalize);
    notice();
    if (state[0]) return;
    renderHero();
    renderRecent();
    renderFilters();
    renderList();
  }

  async function refresh() {
    let data;
    try {
      const r = await fetch(document.documentElement.dataset.games || '/api/games', { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      data = await r.json();
      if (!Array.isArray(data)) throw new Error('형식 오류');
      skipped = (r.headers.get('X-Lobby-Skipped') || '').split(',').filter(Boolean).map(decodeURIComponent);
    } catch (e) {
      snapshot = null;
      state = document.documentElement.dataset.games ? ['fail', 'net', 'netT'] : ['fail', 'down', 'downT'];
      render();
      return;
    }
    const now = JSON.stringify([data, skipped]);
    if (now === snapshot) { if (games.length) renderRecent(); return; }
    snapshot = now;
    raw = data;
    state = data.length ? ['', '', ''] : ['empty', 'empty', document.documentElement.dataset.games ? '' : 'emptyT'];
    render();
  }

  // ── 전체 화면 실행: 로비 위에 게임을 띄우고 그 화면을 전체 화면으로 만든다 ──
  const player = $('player');
  function goFull() {
    if (!player.requestFullscreen) return;
    player.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); // 막혀도 창 안에서 그대로 실행된다
  }
  function focusGame() {
    const f = $('player-frame').firstChild;
    if (f) f.focus();
  }
  function play(g, from) {
    opener = from;
    remember(g);
    $('player-title').textContent = g.title;
    $('player-full').hidden = !player.requestFullscreen;
    const f = el('iframe');
    f.title = g.title;
    f.allow = 'fullscreen; gamepad; autoplay; clipboard-write';
    f.addEventListener('load', focusGame);
    f.src = g.url;
    $('player-frame').replaceChildren(f);
    player.hidden = false;
    $('page').inert = true;
    document.body.classList.add('playing');
    history.pushState({ play: g.id }, '');
    goFull();
  }
  function closePlayer() {
    if (player.hidden) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    player.hidden = true;
    $('player-frame').replaceChildren(); // 게임과 소리를 멈춘다
    $('page').inert = false;
    document.body.classList.remove('playing');
    renderRecent();
    if (opener && opener.isConnected) opener.focus();
  }
  $('player-close').addEventListener('click', () => {
    closePlayer();
    if (history.state && history.state.play) history.back();
  });
  $('player-full').addEventListener('click', () => { goFull(); focusGame(); });
  window.addEventListener('popstate', closePlayer);
  if (history.state && history.state.play) history.replaceState(null, '');

  // ── 방향키와 게임패드: 가장 가까운 버튼으로 옮겨 간다 ──
  function move(dx, dy) {
    const all = [...document.querySelectorAll('#page a, #page button, #page input, #page select')].filter(e => e.tabIndex >= 0 && e.offsetParent);
    const cur = document.activeElement;
    if (!all.includes(cur)) { const go = document.querySelector('.hero .go') || all[0]; if (go) go.focus(); return; }
    const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best = null, bs = Infinity;
    for (const e of all) {
      if (e === cur) continue;
      const r = e.getBoundingClientRect(), x = r.left + r.width / 2 - ax, y = r.top + r.height / 2 - ay, m = dx ? x * dx : y * dy, s = Math.abs(dx ? y : x);
      if (m < 6 || (dx && s > 60)) continue;
      const k = m + s * (dx ? 2 : .5);
      if (k < bs) { bs = k; best = e; }
    }
    if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  }
  document.addEventListener('keydown', e => {
    if (!player.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], tag = e.target.tagName;
    if (!d || tag === 'SELECT' || (tag === 'INPUT' && d[0])) return;
    e.preventDefault();
    move(...d);
  });
  let held = '';
  function pad() {
    const p = player.hidden && document.hasFocus() && [...navigator.getGamepads()].find(Boolean);
    if (p) {
      const b = i => p.buttons[i] && p.buttons[i].pressed, x = b(15) || p.axes[0] > .6 ? 1 : b(14) || p.axes[0] < -.6 ? -1 : 0, y = b(13) || p.axes[1] > .6 ? 1 : b(12) || p.axes[1] < -.6 ? -1 : 0;
      const now = b(0) ? 'go' : x || y ? x + ',' + y : '';
      if (now && now !== held) { if (now === 'go') document.activeElement.click(); else move(x, x ? 0 : y); }
      held = now;
    }
    requestAnimationFrame(pad);
  }
  if (navigator.getGamepads) window.addEventListener('gamepadconnected', () => { held = 'go'; requestAnimationFrame(pad); }, { once: true });

  Object.entries(LANGS).forEach(([k, v]) => { const o = el('option', '', v); o.value = k; $('lang').append(o); });
  $('lang').value = lang;
  $('lang').addEventListener('change', () => { lang = $('lang').value; try { localStorage.setItem('lobby.lang', lang); } catch (e) {} genre = ''; render(); });
  $('all-h').tabIndex = -1;
  $('q').addEventListener('input', renderList);
  $('retry').addEventListener('click', refresh);
  // 게임을 하고 돌아오거나 새 폴더를 넣고 돌아오면 다시 읽는다
  window.addEventListener('pageshow', e => { if (e.persisted) refresh(); });
  window.addEventListener('focus', () => { if (player.hidden) refresh(); });
  state = ['load', 'loading', ''];
  render();
  refresh();
})();
