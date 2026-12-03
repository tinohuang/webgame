(() => {
  'use strict';

  const gridEl = document.getElementById('game-grid');
  const countEl = document.getElementById('game-count');
  const toolbarEl = document.getElementById('portal-toolbar');
  const searchInputEl = document.getElementById('game-search-input');
  const emptyStateEl = document.getElementById('empty-state');
  const emptyTitleEl = document.getElementById('empty-state-title');
  const emptyDescEl = document.getElementById('empty-state-desc');

  let allGames = [];

  function sanitizeColor(color) {
    if (typeof color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(color.trim())) {
      return color.trim();
    }
    return '#2B7BB9';
  }

  function sanitizeRelativePath(value) {
    if (typeof value !== 'string') return '#';
    const trimmed = value.trim();
    if (trimmed.startsWith('./') || trimmed.startsWith('../') || trimmed.startsWith('/')) {
      return trimmed;
    }
    return `./${trimmed}`;
  }

  function createCoverElement(game) {
    const link = document.createElement('a');
    link.className = 'game-card-cover-link';
    link.href = sanitizeRelativePath(game.entry);
    link.setAttribute('aria-label', `前往遊玩 ${game.name}`);
    link.tabIndex = -1;

    if (game.cover) {
      const img = document.createElement('img');
      img.className = 'game-card-cover-img';
      img.src = sanitizeRelativePath(game.cover);
      img.alt = `${game.name} 遊戲封面`;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('error', () => {
        link.replaceChildren(buildFallbackCover(game));
      });
      link.appendChild(img);
    } else {
      link.appendChild(buildFallbackCover(game));
    }

    return link;
  }

  function buildFallbackCover(game) {
    const wrapper = document.createElement('div');
    wrapper.className = 'game-card-cover-fallback';

    const icon = document.createElement('span');
    icon.className = 'game-card-cover-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = game.icon || '🎮';

    const title = document.createElement('span');
    title.className = 'game-card-cover-title';
    title.textContent = game.subtitle || game.name;

    wrapper.append(icon, title);
    return wrapper;
  }

  function createGameCard(game) {
    const card = document.createElement('article');
    card.className = 'game-card';
    card.id = `game-card-${game.id}`;
    card.style.setProperty('--card-accent', sanitizeColor(game.accent));

    const coverEl = createCoverElement(game);

    const body = document.createElement('div');
    body.className = 'game-card-body';

    const head = document.createElement('div');
    head.className = 'game-card-head';

    const titles = document.createElement('div');
    titles.className = 'game-card-titles';

    const nameEl = document.createElement('h2');
    nameEl.className = 'game-card-name';
    nameEl.textContent = game.name;
    titles.appendChild(nameEl);

    if (game.subtitle) {
      const subEl = document.createElement('p');
      subEl.className = 'game-card-subtitle';
      subEl.textContent = game.subtitle;
      titles.appendChild(subEl);
    }

    const versionEl = document.createElement('span');
    versionEl.className = 'game-version-badge';
    versionEl.textContent = `v${String(game.version || '1.0.0').replace(/^v/i, '')}`;
    versionEl.setAttribute('aria-label', `版本 ${versionEl.textContent}`);

    head.append(titles, versionEl);

    const descEl = document.createElement('p');
    descEl.className = 'game-card-desc';
    descEl.textContent = game.description || '點擊開始遊玩這款網頁小遊戲。';

    body.append(head, descEl);

    const metaChips = [];
    if (game.players) {
      metaChips.push(game.players);
    }
    if (Array.isArray(game.tags)) {
      for (const tag of game.tags.slice(0, 3)) {
        if (tag) metaChips.push(tag);
      }
    }

    if (metaChips.length > 0) {
      const metaRow = document.createElement('div');
      metaRow.className = 'game-card-meta';
      for (const label of metaChips) {
        const chip = document.createElement('span');
        chip.className = 'meta-chip';
        chip.textContent = label;
        metaRow.appendChild(chip);
      }
      body.appendChild(metaRow);
    }

    const footer = document.createElement('div');
    footer.className = 'game-card-footer';

    const playBtn = document.createElement('a');
    playBtn.className = 'play-btn';
    playBtn.id = `btn-play-${game.id}`;
    playBtn.href = sanitizeRelativePath(game.entry);
    playBtn.innerHTML = '';

    const playText = document.createElement('span');
    playText.textContent = '開始遊玩';

    const playArrow = document.createElement('span');
    playArrow.className = 'play-btn-arrow';
    playArrow.setAttribute('aria-hidden', 'true');
    playArrow.textContent = '→';

    playBtn.append(playText, playArrow);
    footer.appendChild(playBtn);
    body.appendChild(footer);

    card.append(coverEl, body);
    return card;
  }

  function renderGames(games, query = '') {
    gridEl.replaceChildren();

    const trimmedQuery = query.trim().toLowerCase();
    const filtered = trimmedQuery
      ? games.filter((g) => {
          const haystack = [
            g.name,
            g.subtitle,
            g.description,
            g.players,
            ...(Array.isArray(g.tags) ? g.tags : []),
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return haystack.includes(trimmedQuery);
        })
      : games;

    countEl.textContent = `收錄 ${games.length} 款`;
    toolbarEl.classList.toggle('hidden', games.length < 4);
    gridEl.classList.toggle('is-single', filtered.length === 1);

    if (filtered.length === 0) {
      emptyStateEl.classList.remove('hidden');
      if (trimmedQuery) {
        emptyTitleEl.textContent = '找不到符合的遊戲';
        emptyDescEl.textContent = `沒有符合「${query.trim()}」的遊戲，試試其他關鍵字吧。`;
      } else {
        emptyTitleEl.textContent = '目前尚未收錄任何遊戲';
        emptyDescEl.textContent = '新增遊戲至 ./games/<資料夾名>/ 並同步清單後即可顯示於此。';
      }
      return;
    }

    emptyStateEl.classList.add('hidden');
    const fragment = document.createDocumentFragment();
    for (const game of filtered) {
      fragment.appendChild(createGameCard(game));
    }
    gridEl.appendChild(fragment);
  }

  async function loadCatalog() {
    if (Array.isArray(window.WEBGAME_CATALOG)) {
      allGames = window.WEBGAME_CATALOG;
      renderGames(allGames);
    }

    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      try {
        const res = await fetch('./games/games.json', { cache: 'no-cache' });
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.games)) {
            allGames = data.games;
            renderGames(allGames, searchInputEl ? searchInputEl.value : '');
          }
        }
      } catch {
        // Fallback to window.WEBGAME_CATALOG already rendered above.
      }
    }
  }

  if (searchInputEl) {
    searchInputEl.addEventListener('input', () => {
      renderGames(allGames, searchInputEl.value);
    });
  }

  loadCatalog();
})();
