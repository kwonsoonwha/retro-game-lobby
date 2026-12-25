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

  // ── 게임 정보 정리 ──
  const str = v => (typeof v === 'string' || typeof v === 'number') ? String(v).trim() : '';
  const arr = v => (Array.isArray(v) ? v : str(v).split(/[·,\/]/)).map(str).filter(Boolean);

  function colors(hex) {
    const c = /^#[0-9a-f]{6}$/i.test(hex) ? hex : '#1d5c4d';
    const lum = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255)
      .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
      .reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
    const white = lum < .18;
    return { c, on: white ? '#fff' : '#15130f', beam: white ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.3)' };
  }
  // 한글은 1칸, 영문·숫자는 0.62칸, 빈칸은 0.3칸으로 어림한 폭
  const width = s => Math.max(2, [...s].reduce((n, ch) => n + (ch === ' ' ? .3 : ch.charCodeAt(0) < 0x250 ? .62 : 1), 0));

  function coverUrl(base, cover) {
    const parts = cover.split('/');
    if (!cover || /[:\\?#]/.test(cover) || parts.some(p => !p || p.startsWith('.'))) return '';
    return base + parts.map(encodeURIComponent).join('/');
  }

  function normalize(g) {
    const title = str(g.title) || g.id, color = colors(str(g.color));
    return {
      id: g.id, url: g.url, ready: g.ready !== false, title, color, len: width(title),
      sub: str(g.subtitle), genre: arr(g.genre), players: str(g.players), controls: arr(g.controls),
      desc: str(g.description), cover: coverUrl(g.url, str(g.cover)), added: str(g.added)
    };
  }

  function paint(node, g) {
    node.style.setProperty('--c', g.color.c);
    node.style.setProperty('--on', g.color.on);
    node.style.setProperty('--beam', g.color.beam);
    node.style.setProperty('--len', g.len);
  }

  // ── 상태 ──
  let games = [], snapshot = null, genre = '', favOnly = false, opener = null;
  const findGame = id => games.find(g => g.id === id);

  function remember(g) {
    save('recent', [{ id: g.id, at: Date.now() }, ...load('recent').filter(r => r && r.id !== g.id)].slice(0, 12));
  }

  function ago(t) {
    const m = Math.floor((Date.now() - t) / 60000);
    if (!(m >= 1)) return '방금';
    if (m < 60) return m + '분 전';
    if (m < 1440) return Math.floor(m / 60) + '시간 전';
    return Math.floor(m / 1440) + '일 전';
  }

  // ── 버튼 ──
  function starButton(g) {
    const b = el('button', 'btn star');
    b.type = 'button';
    b.dataset.fav = g.id;
    b.setAttribute('aria-label', g.title + ' 즐겨찾기');
    b.title = '즐겨찾기';
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    p.setAttribute('d', 'm12 3 2.8 5.8 6.2.9-4.5 4.4 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.7l6.2-.9z');
    svg.append(p);
    b.append(svg);
    b.setAttribute('aria-pressed', load('fav').includes(g.id));
    b.addEventListener('click', () => {
      const f = load('fav'), on = !f.includes(g.id);
      save('fav', on ? [...f, g.id] : f.filter(x => x !== g.id));
      document.querySelectorAll('[data-fav]').forEach(x => {
        if (x.dataset.fav === g.id) x.setAttribute('aria-pressed', on);
      });
      if (favOnly) { renderList(); if (!b.isConnected) $('all-h').focus(); }
    });
    return b;
  }

  function actions(g) {
    const box = el('div', 'acts');
    if (g.ready) {
      const go = el('a', 'btn go', '게임 시작');
      go.href = g.url;
      go.setAttribute('aria-label', g.title + ' 게임 시작');
      go.addEventListener('click', () => remember(g));
      const full = el('button', 'btn', '전체 화면으로 시작');
      full.type = 'button';
      full.setAttribute('aria-label', g.title + ' 전체 화면으로 시작');
      full.addEventListener('click', () => play(g, full));
      box.append(go, full);
    } else {
      box.append(el('p', 'wait', '아직 준비 중인 게임'));
    }
    box.append(starButton(g));
    return box;
  }

  // ── 화면 그리기 ──
  function renderHero() {
    const hero = $('hero'), g = [...games].sort((a, b) => (b.ready - a.ready) || b.added.localeCompare(a.added))[0];
    hero.replaceChildren();
    hero.classList.remove('pic');
    paint(hero, g);
    const text = el('div', 'hero-text'), foot = el('div', 'hero-foot');
    const title = el('h2', 'hero-title' + (g.len <= 9 ? ' tall' : ''), g.title);
    title.id = 'hero-title';
    foot.append(title, actions(g));
    text.append(el('p', 'hero-sub', g.sub), foot);
    hero.append(el('div', 'beams'), text);
    if (g.cover) {
      const img = new Image();
      img.alt = '';
      img.className = 'hero-img';
      img.addEventListener('load', () => {
        const pic = el('div', 'hero-pic');
        pic.append(img);
        hero.append(pic);
        hero.classList.add('pic');
      });
      img.src = g.cover;
    }
  }

  function renderRecent() {
    const items = load('recent').map(r => ({ g: r && findGame(r.id), at: r && r.at })).filter(r => r.g && r.g.ready).slice(0, 4);
    $('recent').hidden = !items.length;
    $('recent-list').replaceChildren(...items.map(({ g, at }) => {
      const li = el('li'), a = el('a', 'btn', g.title);
      a.href = g.url;
      a.append(el('span', '', ago(at)));
      a.addEventListener('click', () => remember(g));
      li.append(a);
      return li;
    }));
  }

  function renderFilters() {
    const box = $('filters'), names = [...new Set(games.flatMap(g => g.genre))];
    box.hidden = games.length < 2;
    if (box.hidden) { genre = ''; favOnly = false; }
    if (!names.includes(genre)) genre = '';
    const chip = (label, isOn, click) => {
      const b = el('button', 'btn', label);
      b.type = 'button';
      b.isOn = isOn;
      b.addEventListener('click', () => { click(); sync(); renderList(); });
      return b;
    };
    const sync = () => [...box.children].forEach(b => b.setAttribute('aria-pressed', b.isOn()));
    box.replaceChildren(
      chip('모든 장르', () => !genre, () => { genre = ''; }),
      ...names.map(n => chip(n, () => genre === n, () => { genre = n; })),
      chip('즐겨찾기만', () => favOnly, () => { favOnly = !favOnly; }));
    sync();
  }

  function row(g) {
    const li = el('li', 'game'), thumb = el('div', 'thumb'), info = el('div');
    paint(thumb, g);
    thumb.setAttribute('aria-hidden', 'true');
    thumb.append(el('b', '', g.title));
    if (g.cover) {
      const img = new Image();
      img.alt = '';
      img.addEventListener('load', () => thumb.append(img));
      img.src = g.cover;
    }
    info.append(el('h3', '', g.title));
    if (g.sub) info.append(el('p', 'sub', g.sub));
    if (g.desc) info.append(el('p', 'desc', g.desc));
    const facts = el('dl', 'facts');
    [['장르', g.genre.join(', ')], ['인원', g.players], ['조작', g.controls.join(', ')]].forEach(([k, v]) => {
      if (!v) return;
      const d = el('div');
      d.append(el('dt', '', k), el('dd', '', v));
      facts.append(d);
    });
    info.append(facts);
    li.append(thumb, info, actions(g));
    return li;
  }

  function renderList() {
    const q = $('q').value.trim().toLowerCase(), fav = load('fav');
    const shown = games.filter(g =>
      (!genre || g.genre.includes(genre)) && (!favOnly || fav.includes(g.id)) &&
      (!q || [g.title, g.sub, g.desc, ...g.genre].join(' ').toLowerCase().includes(q)))
      .sort((a, b) => (fav.includes(b.id) - fav.includes(a.id)) || b.added.localeCompare(a.added) || a.title.localeCompare(b.title, 'ko'));
    $('list').replaceChildren(...shown.map(row));
    $('list').hidden = !shown.length;
    $('none').textContent = shown.length ? '' :
      q ? '찾는 게임이 없습니다. 다른 말로 검색해 보세요.' :
      favOnly ? '즐겨찾기한 게임이 없습니다. 별 버튼을 누르면 여기에 모입니다.' : '이 장르의 게임이 없습니다.';
  }

  function notice(kind, title, text) {
    $('notice').hidden = !kind;
    ['hero', 'recent', 'all'].forEach(id => { $(id).hidden = !!kind; });
    if (!kind) return;
    $('notice').className = 'notice ' + kind;
    $('notice-title').textContent = title;
    $('notice-text').textContent = text;
    $('retry').hidden = false;
    $('count').textContent = '';
  }

  async function refresh() {
    let data, skipped;
    try {
      const r = await fetch('games.json', { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      data = await r.json();
      if (!Array.isArray(data)) throw new Error('형식 오류');
      skipped = (r.headers.get('X-Lobby-Skipped') || '').split(',').filter(Boolean).map(decodeURIComponent);
    } catch (e) {
      snapshot = null;
      notice('fail', '게임 목록을 불러오지 못했습니다', '인터넷 연결을 확인하고 다시 불러오세요.');
      return;
    }
    $('skipped').hidden = !skipped.length;
    $('skipped').textContent = '목록에 넣지 못한 폴더: ' + skipped.join(', ') + '. game.json 이 있는지, 내용이 맞는지 확인해 주세요.';

    const now = JSON.stringify(data);
    if (now === snapshot) { if (games.length) renderRecent(); return; }
    snapshot = now;
    games = data.map(normalize);
    if (!games.length) {
      notice('empty', '아직 넣은 게임이 없습니다', 'games 폴더에 게임 폴더를 넣고 다시 불러오세요. 넣는 방법은 로비 사용법.md 에 있습니다.');
      return;
    }
    notice('');
    $('count').textContent = '게임 ' + games.length + '개';
    renderHero();
    renderRecent();
    renderFilters();
    renderList();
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
    f.allow = 'fullscreen; gamepad; autoplay';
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

  $('all-h').tabIndex = -1;
  $('q').addEventListener('input', renderList);
  $('retry').addEventListener('click', refresh);
  // 게임을 하고 돌아오거나 새 폴더를 넣고 돌아오면 다시 읽는다
  window.addEventListener('pageshow', e => { if (e.persisted) refresh(); });
  window.addEventListener('focus', () => { if (player.hidden) refresh(); });
  refresh();
})();
