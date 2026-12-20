/* ==========================================================================
   RODEAS — Minimal Vanilla JavaScript Application
   No frameworks. Pure DOM APIs + real Roblox community catalog.
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'rodeas_saved_games_v1';
  const RECENT_KEY = 'rodeas_recently_viewed_v1';
  const HERO_BG_KEY = 'rodeas_last_devforum_bg_v1';
  const MAX_RECENT = 12;
  const PAGE_SIZE = 36;

  const GENRES = [
    { id: 'horror', label: 'Horror' },
    { id: 'fashion', label: 'Fashion / Dress Up' },
    { id: 'simulator', label: 'Simulator' },
    { id: 'cozy', label: 'Cozy' },
    { id: 'roleplay', label: 'Roleplay' },
    { id: 'action', label: 'Action' },
    { id: 'obby', label: 'Obby & Platformer' },
    { id: 'mystery', label: 'Mystery & Deduction' },
    { id: 'tycoon', label: 'Tycoon & Building' },
    { id: 'survival', label: 'Survival & Escape' },
    { id: 'social', label: 'Social Hangout' },
    { id: 'fighting', label: 'Anime & Fighting' },
    { id: 'sports', label: 'Sports & Racing' }
  ];

  const MOODS = [
    { id: 'feeling pretty', label: 'Feeling Pretty', note: 'Glam runways, avatar styling, and dreamy outfit combos.' },
    { id: 'being scared together', label: 'Being Scared Together', note: 'Scream-worthy horror runs built for brave squads.' },
    { id: 'feeling adventurous', label: 'Feeling Adventurous', note: 'Big quests, open seas, and high-stakes escapes.' },
    { id: 'chill out', label: 'Chill Out', note: 'Slow farming, fishing, decorating, and zero stress.' },
    { id: 'solve a case', label: 'Solve a Case', note: 'Bluffing, clues, mysteries, and sharp detective work.' },
    { id: 'play with friends', label: 'Play with Friends', note: 'Shared chaos, hangouts, and team rounds.' },
    { id: 'competitive rush', label: 'Competitive Rush', note: 'Fast reflexes, duels, and climb-the-ranks energy.' },
    { id: 'unleash creativity', label: 'Unleash Creativity', note: 'Build, design, paint, and craft your own world.' },
    { id: 'grind & collect', label: 'Grind & Collect', note: 'Rare drops, upgrades, pets, and satisfying loops.' },
    { id: 'chaotic laughs', label: 'Chaotic Laughs', note: 'Unhinged physics, memes, and instant comedy moments.' }
  ];

  const GENRE_MAP = Object.fromEntries(GENRES.map((g) => [g.id, g.label]));
  const MOOD_MAP = Object.fromEntries(MOODS.map((m) => [m.id, m]));

  const state = {
    games: [],
    heroBackdrops: [],
    query: '',
    genre: null,
    mood: null,
    sort: 'playing',
    savedOnly: false,
    visibleCount: PAGE_SIZE,
    savedIds: loadSavedIds(),
    recentIds: loadRecentIds(),
    spotlightPair: null,
    isSpinning: false,
    lastFocusEl: null
  };

  const els = {};

  function cacheElements() {
    els.searchForm = document.getElementById('heroSearchForm');
    els.searchInput = document.getElementById('searchInput');
    els.clearSearchBtn = document.getElementById('clearSearchBtn');
    els.heroCollage = document.getElementById('heroCollage');
    els.heroBgImg = document.getElementById('heroBgImg');
    els.openCreditsBtn = document.getElementById('openCreditsBtn');
    els.tickerTrack = document.getElementById('tickerTrack');
    els.statTotalGames = document.getElementById('statTotalGames');
    els.statTotalGenres = document.getElementById('statTotalGenres');
    els.statTotalMoods = document.getElementById('statTotalMoods');

    els.genreGrid = document.getElementById('genreGrid');
    els.resetGenreBtn = document.getElementById('resetGenreBtn');
    els.moodGrid = document.getElementById('moodGrid');
    els.moodLeadText = document.getElementById('moodLeadText');
    els.resetMoodBtn = document.getElementById('resetMoodBtn');

    els.recentlyViewedSection = document.getElementById('recentlyViewedSection');
    els.recentTrack = document.getElementById('recentTrack');
    els.clearRecentBtn = document.getElementById('clearRecentBtn');

    els.catalogHeading = document.getElementById('catalogHeading');
    els.resultCount = document.getElementById('resultCount');
    els.savedOnlyBtn = document.getElementById('savedOnlyBtn');
    els.savedCountBadge = document.getElementById('savedCountBadge');
    els.sortSelect = document.getElementById('sortSelect');
    els.activeFilters = document.getElementById('activeFilters');
    els.activeFiltersList = document.getElementById('activeFiltersList');
    els.clearAllFiltersBtn = document.getElementById('clearAllFiltersBtn');
    els.gamesGrid = document.getElementById('gamesGrid');
    els.emptyState = document.getElementById('emptyState');
    els.emptyResetBtn = document.getElementById('emptyResetBtn');
    els.emptySurpriseBtn = document.getElementById('emptySurpriseBtn');
    els.loadMoreWrap = document.getElementById('loadMoreWrap');
    els.loadMoreBtn = document.getElementById('loadMoreBtn');

    els.matchFiltersCheck = document.getElementById('matchFiltersCheck');
    els.bandSpinBtn = document.getElementById('bandSpinBtn');
    els.surpriseStage = document.getElementById('surpriseStage');

    els.headerSurpriseBtn = document.getElementById('headerSurpriseBtn');
    els.themeToggleBtn = document.getElementById('themeToggleBtn');
    els.heroSurpriseBtn = document.getElementById('heroSurpriseBtn');
    els.drawerSurpriseBtn = document.getElementById('drawerSurpriseBtn');
    els.mobileMenuBtn = document.getElementById('mobileMenuBtn');
    els.mobileNavDrawer = document.getElementById('mobileNavDrawer');
    els.navSavedLink = document.getElementById('navSavedLink');
    els.mobileSavedLink = document.getElementById('mobileSavedLink');

    els.gameModal = document.getElementById('gameModal');
    els.modalPanel = document.getElementById('modalPanel');
    els.modalCloseBtn = document.getElementById('modalCloseBtn');
    els.modalBody = document.getElementById('modalBody');
    els.toast = document.getElementById('toast');
  }

  /* ========================================================================
     Utilities
     ======================================================================== */
  function loadSavedIds() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed.map(Number) : []);
    } catch {
      return new Set();
    }
  }

  function loadRecentIds() {
    try {
      const raw = window.localStorage.getItem(RECENT_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.map(Number).filter(Number.isFinite).slice(0, MAX_RECENT) : [];
    } catch {
      return [];
    }
  }

  function persistRecentIds() {
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(state.recentIds));
    } catch {
      // ignore storage quota failures
    }
  }

  function recordRecentView(gameId) {
    const id = Number(gameId);
    if (!Number.isFinite(id)) return;
    state.recentIds = [id, ...state.recentIds.filter((x) => x !== id)].slice(0, MAX_RECENT);
    persistRecentIds();
    renderRecentlyViewed();
  }

  function getSimilarGames(game, count = 4) {
    if (!game || !state.games.length) return [];
    const genreSet = new Set(game.genres || []);
    const moodSet = new Set(game.moods || []);
    const official = game.officialGenre || '';

    const scored = [];
    for (const candidate of state.games) {
      if (candidate.id === game.id) continue;
      let score = 0;
      for (const g of candidate.genres || []) {
        if (genreSet.has(g)) score += 3;
      }
      for (const m of candidate.moods || []) {
        if (moodSet.has(m)) score += 2;
      }
      if (official && candidate.officialGenre === official) score += 1;
      if (score === 0) continue;

      // Subtle quality tie-breaker favoring well-liked & active games
      const tie = ((candidate.rating || 50) / 100) * 0.6 + Math.min(Math.log10((candidate.playing || 1) + 1) / 10, 0.5);
      scored.push({ game: candidate, score: score + tie });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, count).map((item) => item.game);
  }

  function renderRecentlyViewed() {
    if (!els.recentlyViewedSection || !els.recentTrack) return;
    const gameMap = new Map(state.games.map((g) => [g.id, g]));
    const items = state.recentIds.map((id) => gameMap.get(id)).filter(Boolean);

    if (!items.length) {
      els.recentlyViewedSection.hidden = true;
      els.recentTrack.innerHTML = '';
      return;
    }

    els.recentlyViewedSection.hidden = false;
    els.recentTrack.innerHTML = items
      .map((game) => {
        const primaryGenre = GENRE_MAP[game.genres[0]] || game.officialGenre || 'Roblox';
        return `
          <button
            type="button"
            class="recent-card"
            data-open-id="${game.id}"
            aria-label="Reopen ${escapeHtml(game.name)}"
          >
            <span class="recent-media">
              <img
                src="${safeUrl(game.thumbnail)}"
                alt="${escapeHtml(game.name)}"
                loading="lazy"
                referrerpolicy="no-referrer"
                data-fallback="true"
              />
            </span>
            <span class="recent-info">
              <span class="recent-name">${escapeHtml(game.name)}</span>
              <span class="recent-meta">${escapeHtml(primaryGenre)}</span>
            </span>
          </button>
        `;
      })
      .join('');

    attachImageFallback(els.recentTrack, 'Roblox Game');
  }

  function persistSavedIds() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.savedIds]));
    } catch {
      // ignore storage quota failures
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
    } catch {
      // fall through
    }
    return 'https://www.roblox.com/discover';
  }

  function formatCompact(num) {
    const n = Number(num) || 0;
    if (n >= 1e9) return `${(n / 1e9).toFixed(n >= 10e9 ? 0 : 1)}B`;
    if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 10e6 ? 0 : 1)}M`;
    if (n >= 1e3) return `${(n / 1e3).toFixed(n >= 10e3 ? 0 : 1)}K`;
    return String(n);
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  let toastTimer = null;
  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.hidden = true;
    }, 2400);
  }

  function attachImageFallback(container, fallbackTitle) {
    const imgs = container.querySelectorAll('img[data-fallback="true"]');
    imgs.forEach((img) => {
      img.addEventListener(
        'error',
        () => {
          const fallback = document.createElement('div');
          fallback.className = 'img-fallback';
          fallback.textContent = img.getAttribute('alt') || fallbackTitle || 'Roblox Game';
          img.replaceWith(fallback);
        },
        { once: true }
      );
    });
  }

  /* ========================================================================
     Filtering & Sorting
     ======================================================================== */
  function getFilteredGames() {
    const q = state.query.trim().toLowerCase();

    const filtered = state.games.filter((game) => {
      if (state.savedOnly && !state.savedIds.has(game.id)) return false;
      if (state.genre && !game.genres.includes(state.genre)) return false;
      if (state.mood && !game.moods.includes(state.mood)) return false;
      if (q) {
        const hay = [
          game.name,
          game.creator,
          game.description,
          game.officialGenre,
          ...game.genres.map((g) => GENRE_MAP[g] || g),
          ...game.moods
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (state.sort === 'visits') return b.visits - a.visits;
      if (state.sort === 'rating') return (b.rating || 0) - (a.rating || 0);
      if (state.sort === 'name') return a.name.localeCompare(b.name);
      return b.playing - a.playing;
    });

    return filtered;
  }

  function pickMatchingPair(respectFilters) {
    let pool = respectFilters ? getFilteredGames() : state.games;
    if (pool.length < 2) pool = state.games;
    if (pool.length < 2) return null;

    const prevIds = new Set(
      state.spotlightPair ? [state.spotlightPair.gameA.id, state.spotlightPair.gameB.id] : []
    );

    // Shuffle indices to find a fresh anchor game
    const candidates = pool.filter((g) => !prevIds.has(g.id));
    const anchors = candidates.length >= 2 ? candidates : pool;
    const gameA = anchors[Math.floor(Math.random() * anchors.length)];

    const genreSet = new Set(gameA.genres || []);
    const moodSet = new Set(gameA.moods || []);

    // Priority 1: shares at least 1 genre AND at least 1 mood
    const exactMatches = pool.filter(
      (g) =>
        g.id !== gameA.id &&
        (g.genres || []).some((gen) => genreSet.has(gen)) &&
        (g.moods || []).some((mood) => moodSet.has(mood))
    );

    let gameB = null;
    if (exactMatches.length) {
      gameB = exactMatches[Math.floor(Math.random() * exactMatches.length)];
    } else {
      // Fallback: try full catalog for exact genre + mood match if pool is too narrow
      const globalExact = state.games.filter(
        (g) =>
          g.id !== gameA.id &&
          (g.genres || []).some((gen) => genreSet.has(gen)) &&
          (g.moods || []).some((mood) => moodSet.has(mood))
      );
      if (globalExact.length) {
        gameB = globalExact[Math.floor(Math.random() * globalExact.length)];
      } else {
        const partial = pool.filter(
          (g) =>
            g.id !== gameA.id &&
            ((g.genres || []).some((gen) => genreSet.has(gen)) ||
              (g.moods || []).some((mood) => moodSet.has(mood)))
        );
        const fallbackPool = partial.length ? partial : pool.filter((g) => g.id !== gameA.id);
        gameB = fallbackPool[Math.floor(Math.random() * fallbackPool.length)];
      }
    }

    const sharedGenres = (gameA.genres || []).filter((gen) => (gameB.genres || []).includes(gen));
    const sharedMoods = (gameA.moods || []).filter((mood) => (gameB.moods || []).includes(mood));

    const sharedGenre =
      respectFilters && state.genre && sharedGenres.includes(state.genre)
        ? state.genre
        : sharedGenres[0] || gameA.genres[0] || gameA.officialGenre || 'roblox';

    const sharedMood =
      respectFilters && state.mood && sharedMoods.includes(state.mood)
        ? state.mood
        : sharedMoods[0] || gameA.moods[0] || 'play with friends';

    return { gameA, gameB, sharedGenre, sharedMood };
  }

  /* ========================================================================
     Rendering
     ======================================================================== */
  function renderHeroCollage() {
    const preferred = ['Dress To Impress', 'Brookhaven', 'DOORS', 'Blox Fruits'];
    const picks = [];
    for (const key of preferred) {
      const found = state.games.find((g) => g.name.toLowerCase().includes(key.toLowerCase()));
      if (found && !picks.some((p) => p.id === found.id)) picks.push(found);
    }
    for (const g of state.games) {
      if (picks.length >= 4) break;
      if (!picks.some((p) => p.id === g.id)) picks.push(g);
    }

    els.heroCollage.innerHTML = picks
      .map(
        (game) => `
        <button type="button" class="collage-card" data-open-id="${game.id}" aria-label="View details for ${escapeHtml(game.name)}">
          <img
            src="${safeUrl(game.thumbnail)}"
            alt="${escapeHtml(game.name)}"
            referrerpolicy="no-referrer"
            data-fallback="true"
            loading="eager"
          />
          <span class="collage-caption">${escapeHtml(game.name)}</span>
        </button>
      `
      )
      .join('');

    attachImageFallback(els.heroCollage, 'Roblox');
    return new Set(picks.map((p) => p.id));
  }

  function renderHeroBackdrop() {
    if (!els.heroBgImg || !state.heroBackdrops.length) return;

    let lastId = null;
    try {
      const saved = window.localStorage.getItem(HERO_BG_KEY);
      if (saved) lastId = Number(saved);
    } catch {
      // ignore storage access issues
    }

    const triedIds = new Set();

    const tryPick = () => {
      const available = state.heroBackdrops.filter((item) => item.image && !triedIds.has(item.id));
      if (!available.length) {
        els.heroBgImg.style.display = 'none';
        return;
      }
      const fresh = available.filter((item) => item.id !== lastId);
      const pool = fresh.length ? fresh : available;
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      if (!chosen) return;

      triedIds.add(chosen.id);
      try {
        window.localStorage.setItem(HERO_BG_KEY, String(chosen.id));
      } catch {
        // ignore storage access issues
      }

      els.heroBgImg.classList.remove('is-loaded');
      els.heroBgImg.style.display = '';
      els.heroBgImg.src = safeUrl(chosen.image);
    };

    els.heroBgImg.addEventListener('load', () => {
      els.heroBgImg.classList.add('is-loaded');
    });
    els.heroBgImg.addEventListener('error', () => {
      if (triedIds.size < Math.min(5, state.heroBackdrops.length)) {
        tryPick();
      } else {
        els.heroBgImg.style.display = 'none';
      }
    });

    tryPick();
  }

  function openCreditsModal() {
    if (!state.heroBackdrops.length) return;
    if (els.gameModal.hidden) {
      state.lastFocusEl = document.activeElement;
    }
    els.modalPanel.classList.add('modal-panel--wide');
    const itemsHtml = state.heroBackdrops
      .map(
        (item) => `
        <a
          href="${safeUrl(item.topicUrl)}"
          target="_blank"
          rel="noopener noreferrer"
          class="credit-item"
        >
          <img
            class="credit-thumb"
            src="${safeUrl(item.image)}"
            alt="${escapeHtml(item.title)}"
            loading="lazy"
            referrerpolicy="no-referrer"
            data-fallback="true"
          />
          <span class="credit-info">
            <span class="credit-author">@${escapeHtml(item.author)}</span>
            <span class="credit-title">${escapeHtml(item.title)}</span>
            <span class="credit-source">DevForum Showcase &#8599;</span>
          </span>
        </a>
      `
      )
      .join('');

    els.modalBody.innerHTML = `
      <div class="credits-modal-wrap">
        <span class="modal-kicker">Roblox Developer Forum</span>
        <h2 class="modal-pair-heading" id="modalTitle">Background Image Credits</h2>
        <p class="modal-pair-sub">
          Every rotating hero background is a low-poly map showcase shared by a developer on
          devforum.roblox.com. Click any card to visit their original post.
        </p>
        <div class="credits-grid">${itemsHtml}</div>
      </div>
    `;
    attachImageFallback(els.modalBody, 'DevForum Map');
    els.gameModal.hidden = false;
    els.modalPanel.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    els.modalCloseBtn.focus();
  }

  function renderTicker() {
    const items = [
      'Brookhaven RP',
      'Dress To Impress',
      'DOORS',
      'Blox Fruits',
      '99 Nights in the Forest',
      "Dandy's World",
      'Adopt Me!',
      'Murder Mystery 2',
      'Fisch',
      'Grow a Garden',
      'RIVALS',
      'The Strongest Battlegrounds',
      'Evade',
      'Royale High'
    ];
    const loop = [...items, ...items];
    els.tickerTrack.innerHTML = loop
      .map(
        (title) => `<span class="ticker-item">${escapeHtml(title)}</span><span class="ticker-dot"></span>`
      )
      .join('');
  }

  function renderGenres() {
    const counts = {};
    for (const g of state.games) {
      for (const id of g.genres) counts[id] = (counts[id] || 0) + 1;
    }

    const allBtn = `
      <button type="button" class="filter-btn ${state.genre === null ? 'is-active' : ''}" data-genre="">
        <span>All Genres</span>
        <span class="count">${state.games.length}</span>
      </button>
    `;

    const genreBtns = GENRES.filter((g) => counts[g.id] > 0)
      .map(
        (genre) => `
        <button
          type="button"
          class="filter-btn ${state.genre === genre.id ? 'is-active' : ''}"
          data-genre="${escapeHtml(genre.id)}"
          aria-pressed="${state.genre === genre.id ? 'true' : 'false'}"
        >
          <span>${escapeHtml(genre.label)}</span>
          <span class="count">${counts[genre.id]}</span>
        </button>
      `
      )
      .join('');

    els.genreGrid.innerHTML = allBtn + genreBtns;
    els.resetGenreBtn.hidden = !state.genre;
  }

  function renderMoods() {
    const counts = {};
    for (const g of state.games) {
      for (const id of g.moods) counts[id] = (counts[id] || 0) + 1;
    }

    els.moodGrid.innerHTML = MOODS.filter((m) => counts[m.id] > 0)
      .map(
        (mood) => `
        <button
          type="button"
          class="mood-btn ${state.mood === mood.id ? 'is-active' : ''}"
          data-mood="${escapeHtml(mood.id)}"
          aria-pressed="${state.mood === mood.id ? 'true' : 'false'}"
        >
          <span>${escapeHtml(mood.label)}</span>
          <span class="count">${counts[mood.id]}</span>
        </button>
      `
      )
      .join('');

    if (state.mood && MOOD_MAP[state.mood]) {
      els.moodLeadText.textContent = MOOD_MAP[state.mood].note;
    } else {
      els.moodLeadText.textContent = 'Match a Roblox world to your exact energy right now.';
    }
    els.resetMoodBtn.hidden = !state.mood;
  }

  function renderActiveFilters() {
    const chips = [];
    if (state.query.trim()) {
      chips.push({ type: 'query', label: `Search: "${state.query.trim()}"` });
    }
    if (state.genre) {
      chips.push({ type: 'genre', label: `Genre: ${GENRE_MAP[state.genre] || state.genre}` });
    }
    if (state.mood) {
      chips.push({ type: 'mood', label: `Mood: ${MOOD_MAP[state.mood]?.label || state.mood}` });
    }
    if (state.savedOnly) {
      chips.push({ type: 'saved', label: 'Saved Games Only' });
    }

    if (!chips.length) {
      els.activeFilters.hidden = true;
      els.activeFiltersList.innerHTML = '';
      return;
    }

    els.activeFilters.hidden = false;
    els.activeFiltersList.innerHTML = chips
      .map(
        (c) => `
        <span class="active-filter-item">
          <span>${escapeHtml(c.label)}</span>
          <button type="button" data-remove-filter="${c.type}" aria-label="Remove ${escapeHtml(c.label)}">&times;</button>
        </span>
      `
      )
      .join('');
  }

  function renderCatalog() {
    const filtered = getFilteredGames();

    els.savedCountBadge.textContent = String(state.savedIds.size);
    els.savedOnlyBtn.setAttribute('aria-pressed', state.savedOnly ? 'true' : 'false');
    els.clearSearchBtn.hidden = !state.query;

    if (state.savedOnly) {
      els.catalogHeading.textContent = 'Your Saved Picks';
    } else if (state.mood && MOOD_MAP[state.mood]) {
      els.catalogHeading.textContent = MOOD_MAP[state.mood].label;
    } else if (state.genre && GENRE_MAP[state.genre]) {
      els.catalogHeading.textContent = GENRE_MAP[state.genre];
    } else if (state.query.trim()) {
      els.catalogHeading.textContent = 'Search Results';
    } else {
      els.catalogHeading.textContent = 'Popular Right Now';
    }

    els.resultCount.textContent =
      filtered.length === 1
        ? 'Showing 1 game'
        : `Showing ${filtered.length.toLocaleString()} games`;

    renderActiveFilters();

    if (!filtered.length) {
      els.gamesGrid.innerHTML = '';
      els.emptyState.hidden = false;
      els.loadMoreWrap.hidden = true;
      return;
    }

    els.emptyState.hidden = true;
    const slice = filtered.slice(0, state.visibleCount);

    els.gamesGrid.innerHTML = slice
      .map((game) => {
        const isSaved = state.savedIds.has(game.id);
        const primaryGenre = GENRE_MAP[game.genres[0]] || game.officialGenre || 'Roblox';
        const ratingPart = game.rating != null ? `<span class="sep" aria-hidden="true">&middot;</span><span>${game.rating}% liked</span>` : '';

        return `
          <article class="game-card">
            <div class="card-media" data-open-id="${game.id}" role="button" tabindex="0" aria-label="Open details for ${escapeHtml(game.name)}">
              <img
                src="${safeUrl(game.thumbnail)}"
                alt="${escapeHtml(game.name)} screenshot"
                loading="lazy"
                referrerpolicy="no-referrer"
                data-fallback="true"
              />
              <button
                type="button"
                class="save-card-btn ${isSaved ? 'is-saved' : ''}"
                data-save-id="${game.id}"
                aria-label="${isSaved ? 'Remove from saved' : 'Save game'}: ${escapeHtml(game.name)}"
                aria-pressed="${isSaved ? 'true' : 'false'}"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                </svg>
              </button>
            </div>

            <div class="card-body">
              <div class="card-meta">
                <span>${escapeHtml(primaryGenre)}</span>
                ${ratingPart}
              </div>

              <button type="button" class="card-title-btn" data-open-id="${game.id}">
                ${escapeHtml(game.name)}
              </button>

              <p class="card-creator">by ${escapeHtml(game.creator)}</p>

              <div class="card-stats">
                <div class="card-stat-pair">
                  <span>${formatCompact(game.playing)} playing</span>
                  <span class="card-stat-muted">${formatCompact(game.visits)} visits</span>
                </div>
                <a
                  href="${safeUrl(game.url)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="card-play-link"
                >Play &#8599;</a>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    attachImageFallback(els.gamesGrid, 'Roblox Game');

    const remaining = filtered.length - slice.length;
    if (remaining > 0) {
      els.loadMoreWrap.hidden = false;
      els.loadMoreBtn.textContent = `Load More Games (${remaining.toLocaleString()} left)`;
    } else {
      els.loadMoreWrap.hidden = true;
    }
  }

  function renderPairCard(game) {
    return `
      <article class="pair-card">
        <div class="pair-card-media">
          <img
            src="${safeUrl(game.thumbnail)}"
            alt="${escapeHtml(game.name)}"
            referrerpolicy="no-referrer"
            data-fallback="true"
          />
        </div>
        <div class="pair-card-body">
          <div class="pair-card-head">
            <img
              class="pair-card-icon"
              src="${safeUrl(game.icon)}"
              alt=""
              referrerpolicy="no-referrer"
            />
            <div class="pair-card-titles">
              <h3 class="pair-card-title">${escapeHtml(game.name)}</h3>
              <p class="pair-card-creator">by ${escapeHtml(game.creator)}</p>
            </div>
          </div>
          <p class="pair-card-desc">${escapeHtml(game.description)}</p>
          <div class="pair-card-stats">
            ${formatCompact(game.playing)} playing &middot; ${formatCompact(game.visits)} visits${
              game.rating != null ? ` &middot; ${game.rating}% liked` : ''
            }
          </div>
          <div class="pair-card-actions">
            <button type="button" class="btn btn-scarlet btn-sm pair-pick-btn" data-pick-id="${game.id}">
              Pick This Game
            </button>
            <a
              href="${safeUrl(game.url)}"
              target="_blank"
              rel="noopener noreferrer"
              class="pair-play-link"
              aria-label="Play ${escapeHtml(game.name)} on Roblox"
            >Play &#8599;</a>
          </div>
        </div>
      </article>
    `;
  }

  function renderPairMatchHeader(pair) {
    const genreLabel = GENRE_MAP[pair.sharedGenre] || pair.sharedGenre;
    const moodLabel = MOOD_MAP[pair.sharedMood]?.label || pair.sharedMood;
    return `
      <div class="pair-match-header">
        <span class="pair-match-label">Shared Genre &amp; Mood</span>
        <span class="pair-match-values">
          ${escapeHtml(genreLabel)}<span class="sep" aria-hidden="true">&middot;</span>${escapeHtml(moodLabel)}
        </span>
      </div>
    `;
  }

  function renderSpotlight(pair) {
    if (!pair) return;
    state.spotlightPair = pair;
    els.surpriseStage.innerHTML = `
      ${renderPairMatchHeader(pair)}
      <div class="surprise-pair-grid">
        ${renderPairCard(pair.gameA)}
        ${renderPairCard(pair.gameB)}
      </div>
    `;
    attachImageFallback(els.surpriseStage, 'Roblox Game');
  }

  function renderSurprisePairModal(pair) {
    if (!pair) return;
    els.modalBody.innerHTML = `
      <div class="modal-pair-wrap">
        <span class="modal-kicker">Surprise Matchup</span>
        <h2 class="modal-pair-heading" id="modalTitle">Pick Your Winner</h2>
        <p class="modal-pair-sub">
          Both games share the same genre and mood — choose the one you want to explore.
        </p>
        ${renderPairMatchHeader(pair)}
        <div class="surprise-pair-grid">
          ${renderPairCard(pair.gameA)}
          ${renderPairCard(pair.gameB)}
        </div>
        <div class="modal-pair-footer">
          <button type="button" class="btn btn-ink" id="modalSpinAgainBtn">
            Spin New Pair
          </button>
        </div>
      </div>
    `;
    attachImageFallback(els.modalBody, 'Roblox Game');
  }

  function renderModalContent(game, isSurprise = false) {
    const isSaved = state.savedIds.has(game.id);
    const genreBtns = game.genres
      .map(
        (g) =>
          `<button type="button" class="modal-tax-btn" data-modal-genre="${escapeHtml(g)}">${escapeHtml(GENRE_MAP[g] || g)}</button>`
      )
      .join('');
    const moodBtns = game.moods
      .map(
        (m) =>
          `<button type="button" class="modal-tax-btn mood" data-modal-mood="${escapeHtml(m)}">${escapeHtml(MOOD_MAP[m]?.label || m)}</button>`
      )
      .join('');

    els.modalBody.innerHTML = `
      <div class="modal-hero">
        <img
          src="${safeUrl(game.thumbnail)}"
          alt="${escapeHtml(game.name)}"
          referrerpolicy="no-referrer"
          data-fallback="true"
        />
      </div>
      <div class="modal-content">
        ${isSurprise ? '<span class="modal-kicker">Surprise Pick</span>' : ''}
        <div class="modal-header-row">
          <img
            class="modal-icon"
            src="${safeUrl(game.icon)}"
            alt=""
            referrerpolicy="no-referrer"
          />
          <div>
            <h2 class="modal-title" id="modalTitle">${escapeHtml(game.name)}</h2>
            <p class="modal-creator">by ${escapeHtml(game.creator)}${game.verified ? ' (Verified)' : ''}</p>
          </div>
        </div>

        <p class="modal-desc">${escapeHtml(game.description)}</p>

        <div class="modal-stats-grid">
          <div>
            <span class="modal-stat-label">Active Players</span>
            <span class="modal-stat-value">${formatCompact(game.playing)}</span>
          </div>
          <div>
            <span class="modal-stat-label">Total Visits</span>
            <span class="modal-stat-value">${formatCompact(game.visits)}</span>
          </div>
          <div>
            <span class="modal-stat-label">Rating</span>
            <span class="modal-stat-value">${game.rating != null ? `${game.rating}%` : 'N/A'}</span>
          </div>
          <div>
            <span class="modal-stat-label">Favorites</span>
            <span class="modal-stat-value">${formatCompact(game.favorites)}</span>
          </div>
        </div>

        <div class="modal-tax-group">
          <span class="modal-tax-label">Genres (click to filter)</span>
          <div class="modal-tax-links">${genreBtns}</div>
        </div>

        <div class="modal-tax-group">
          <span class="modal-tax-label">Moods (click to filter)</span>
          <div class="modal-tax-links">${moodBtns}</div>
        </div>

        <div class="modal-actions">
          <a href="${safeUrl(game.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-scarlet">
            Play on Roblox &#8599;
          </a>
          <button type="button" class="btn btn-outline" data-modal-save="${game.id}">
            ${isSaved ? 'Saved' : 'Save Game'}
          </button>
          ${
            isSurprise
              ? '<button type="button" class="btn btn-ink" id="modalSpinAgainBtn">Spin Again</button>'
              : `<button type="button" class="btn btn-ink" data-copy-url="${safeUrl(game.url)}">Copy Link</button>`
          }
        </div>

        ${renderSimilarMarkup(game)}
      </div>
    `;
    attachImageFallback(els.modalBody, game.name);
  }

  function renderSimilarMarkup(game) {
    const similar = getSimilarGames(game, 4);
    if (!similar.length) return '';
    const cards = similar
      .map((item) => {
        const primaryGenre = GENRE_MAP[item.genres[0]] || item.officialGenre || 'Roblox';
        const ratingText = item.rating != null ? ` &middot; ${item.rating}%` : '';
        return `
          <button
            type="button"
            class="similar-card"
            data-open-id="${item.id}"
            aria-label="View similar game ${escapeHtml(item.name)}"
          >
            <span class="similar-media">
              <img
                src="${safeUrl(item.thumbnail)}"
                alt="${escapeHtml(item.name)}"
                loading="lazy"
                referrerpolicy="no-referrer"
                data-fallback="true"
              />
            </span>
            <span class="similar-info">
              <span class="similar-name">${escapeHtml(item.name)}</span>
              <span class="similar-meta">${escapeHtml(primaryGenre)}${ratingText}</span>
            </span>
          </button>
        `;
      })
      .join('');

    return `
      <div class="modal-similar">
        <div class="modal-similar-head">
          <h3 class="modal-similar-title">More Like This</h3>
          <span class="modal-similar-sub">Matched by genre &amp; mood</span>
        </div>
        <div class="similar-grid">${cards}</div>
      </div>
    `;
  }

  /* ========================================================================
     Interactions & Surprise Me
     ======================================================================== */
  function openGameModal(game, isSurprise = false) {
    if (!game) return;
    if (els.gameModal.hidden) {
      state.lastFocusEl = document.activeElement;
    }
    if (!isSurprise) {
      recordRecentView(game.id);
    }
    els.modalPanel.classList.remove('modal-panel--wide');
    renderModalContent(game, isSurprise);
    els.gameModal.hidden = false;
    els.modalPanel.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    els.modalCloseBtn.focus();
  }

  function closeModal() {
    els.gameModal.hidden = true;
    els.modalPanel.classList.remove('modal-panel--wide');
    document.body.style.overflow = '';
    if (state.lastFocusEl && typeof state.lastFocusEl.focus === 'function') {
      state.lastFocusEl.focus();
      state.lastFocusEl = null;
    }
  }

  function toggleSave(gameId) {
    const id = Number(gameId);
    if (state.savedIds.has(id)) {
      state.savedIds.delete(id);
      showToast('Removed from saved picks');
    } else {
      state.savedIds.add(id);
      showToast('Saved to your picks');
    }
    persistSavedIds();
    renderCatalog();
    // Sync modal save button if open
    const modalSaveBtn = els.modalBody.querySelector(`[data-modal-save="${id}"]`);
    if (modalSaveBtn) {
      modalSaveBtn.textContent = state.savedIds.has(id) ? 'Saved' : 'Save Game';
    }
  }

  function triggerSurpriseModal(respectFilters = false) {
    if (state.isSpinning || state.games.length < 2) return;

    if (els.gameModal.hidden) {
      state.lastFocusEl = document.activeElement;
    }
    els.modalPanel.classList.add('modal-panel--wide');

    if (prefersReducedMotion()) {
      const landedPair = pickMatchingPair(respectFilters);
      state.spotlightPair = landedPair;
      renderSurprisePairModal(landedPair);
      els.gameModal.hidden = false;
      els.modalPanel.scrollTop = 0;
      document.body.style.overflow = 'hidden';
      els.modalCloseBtn.focus();
      return;
    }

    state.isSpinning = true;
    let ticks = 0;
    const totalTicks = 7;

    let currentPair = pickMatchingPair(respectFilters);
    state.spotlightPair = currentPair;
    renderSurprisePairModal(currentPair);
    els.gameModal.hidden = false;
    els.modalPanel.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    els.modalCloseBtn.focus();

    const timer = window.setInterval(() => {
      ticks += 1;
      currentPair = pickMatchingPair(respectFilters);
      state.spotlightPair = currentPair;
      renderSurprisePairModal(currentPair);
      if (ticks >= totalTicks) {
        window.clearInterval(timer);
        state.isSpinning = false;
      }
    }, 90);
  }

  function spinSpotlightBand() {
    if (state.isSpinning || state.games.length < 2) return;
    const respectFilters = Boolean(els.matchFiltersCheck.checked);

    if (prefersReducedMotion()) {
      renderSpotlight(pickMatchingPair(respectFilters));
      return;
    }

    state.isSpinning = true;
    els.surpriseStage.classList.add('is-spinning');
    let ticks = 0;
    const timer = window.setInterval(() => {
      ticks += 1;
      renderSpotlight(pickMatchingPair(respectFilters));
      if (ticks >= 7) {
        window.clearInterval(timer);
        els.surpriseStage.classList.remove('is-spinning');
        state.isSpinning = false;
      }
    }, 90);
  }

  function resetAllFilters() {
    state.query = '';
    state.genre = null;
    state.mood = null;
    state.savedOnly = false;
    state.visibleCount = PAGE_SIZE;
    els.searchInput.value = '';
    renderGenres();
    renderMoods();
    renderCatalog();
  }

  function scrollToCatalog() {
    const target = document.getElementById('discover');
    if (target) target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  function bindEvents() {
    // Search (debounced live filtering + instant submit)
    let searchTimer = null;
    els.searchInput.addEventListener('input', () => {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(() => {
        state.query = els.searchInput.value;
        state.visibleCount = PAGE_SIZE;
        renderCatalog();
      }, 120);
    });

    els.searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      state.query = els.searchInput.value;
      renderCatalog();
      scrollToCatalog();
    });

    els.clearSearchBtn.addEventListener('click', () => {
      state.query = '';
      els.searchInput.value = '';
      els.searchInput.focus();
      renderCatalog();
    });

    // Genres
    els.genreGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-genre]');
      if (!btn) return;
      const g = btn.getAttribute('data-genre') || null;
      state.genre = state.genre === g ? null : g;
      state.visibleCount = PAGE_SIZE;
      renderGenres();
      renderCatalog();
      if (state.genre) scrollToCatalog();
    });

    els.resetGenreBtn.addEventListener('click', () => {
      state.genre = null;
      renderGenres();
      renderCatalog();
    });

    // Moods
    els.moodGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mood]');
      if (!btn) return;
      const m = btn.getAttribute('data-mood') || null;
      state.mood = state.mood === m ? null : m;
      state.visibleCount = PAGE_SIZE;
      renderMoods();
      renderCatalog();
      if (state.mood) scrollToCatalog();
    });

    els.resetMoodBtn.addEventListener('click', () => {
      state.mood = null;
      renderMoods();
      renderCatalog();
    });

    // Active filter chips removal
    els.activeFiltersList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remove-filter]');
      if (!btn) return;
      const type = btn.getAttribute('data-remove-filter');
      if (type === 'query') {
        state.query = '';
        els.searchInput.value = '';
      } else if (type === 'genre') {
        state.genre = null;
      } else if (type === 'mood') {
        state.mood = null;
      } else if (type === 'saved') {
        state.savedOnly = false;
      }
      renderGenres();
      renderMoods();
      renderCatalog();
    });

    els.clearAllFiltersBtn.addEventListener('click', resetAllFilters);
    els.emptyResetBtn.addEventListener('click', resetAllFilters);

    // Saved toggle & nav links
    els.savedOnlyBtn.addEventListener('click', () => {
      state.savedOnly = !state.savedOnly;
      renderCatalog();
    });

    const openSavedView = (e) => {
      e.preventDefault();
      state.savedOnly = true;
      renderCatalog();
      scrollToCatalog();
      closeMobileDrawer();
    };
    els.navSavedLink.addEventListener('click', openSavedView);
    els.mobileSavedLink.addEventListener('click', openSavedView);

    // Sort
    els.sortSelect.addEventListener('change', () => {
      state.sort = els.sortSelect.value;
      renderCatalog();
    });

    // Load more
    els.loadMoreBtn.addEventListener('click', () => {
      state.visibleCount += PAGE_SIZE;
      renderCatalog();
    });

    // Surprise triggers
    els.headerSurpriseBtn.addEventListener('click', () => triggerSurpriseModal(false));
    els.heroSurpriseBtn.addEventListener('click', () => triggerSurpriseModal(false));
    els.drawerSurpriseBtn.addEventListener('click', () => {
      closeMobileDrawer();
      triggerSurpriseModal(false);
    });
    els.emptySurpriseBtn.addEventListener('click', () => triggerSurpriseModal(false));
    els.bandSpinBtn.addEventListener('click', spinSpotlightBand);

    // Delegated card & hero & spotlight click handlers
    document.addEventListener('click', (e) => {
      const saveBtn = e.target.closest('[data-save-id]');
      if (saveBtn) {
        e.stopPropagation();
        toggleSave(saveBtn.getAttribute('data-save-id'));
        return;
      }

      const pickBtn = e.target.closest('[data-pick-id]');
      if (pickBtn) {
        const id = Number(pickBtn.getAttribute('data-pick-id'));
        const game = state.games.find((g) => g.id === id);
        if (game) {
          openGameModal(game, false);
          showToast(`You picked ${game.name}!`);
        }
        return;
      }

      const openEl = e.target.closest('[data-open-id]');
      if (openEl) {
        const id = Number(openEl.getAttribute('data-open-id'));
        const game = state.games.find((g) => g.id === id);
        if (game) openGameModal(game, false);
        return;
      }
    });

    // Keyboard open on card media
    els.gamesGrid.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const media = e.target.closest('.card-media[data-open-id]');
      if (!media) return;
      e.preventDefault();
      const id = Number(media.getAttribute('data-open-id'));
      const game = state.games.find((g) => g.id === id);
      if (game) openGameModal(game, false);
    });

    // Modal internal events
    els.modalCloseBtn.addEventListener('click', closeModal);
    els.gameModal.addEventListener('click', (e) => {
      if (e.target === els.gameModal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !els.gameModal.hidden) closeModal();
    });

    els.modalBody.addEventListener('click', (e) => {
      const saveBtn = e.target.closest('[data-modal-save]');
      if (saveBtn) {
        toggleSave(saveBtn.getAttribute('data-modal-save'));
        return;
      }

      const spinBtn = e.target.closest('#modalSpinAgainBtn');
      if (spinBtn) {
        triggerSurpriseModal(false);
        return;
      }

      const copyBtn = e.target.closest('[data-copy-url]');
      if (copyBtn) {
        const url = copyBtn.getAttribute('data-copy-url');
        if (navigator.clipboard && url) {
          navigator.clipboard
            .writeText(url)
            .then(() => showToast('Roblox game link copied!'))
            .catch(() => showToast('Could not copy link'));
        }
        return;
      }

      const gBtn = e.target.closest('[data-modal-genre]');
      if (gBtn) {
        state.genre = gBtn.getAttribute('data-modal-genre');
        state.mood = null;
        state.savedOnly = false;
        closeModal();
        renderGenres();
        renderMoods();
        renderCatalog();
        scrollToCatalog();
        return;
      }

      const mBtn = e.target.closest('[data-modal-mood]');
      if (mBtn) {
        state.mood = mBtn.getAttribute('data-modal-mood');
        state.genre = null;
        state.savedOnly = false;
        closeModal();
        renderGenres();
        renderMoods();
        renderCatalog();
        scrollToCatalog();
      }
    });

    // Theme toggle (dark <-> light)
    if (els.themeToggleBtn) {
      els.themeToggleBtn.addEventListener('click', toggleTheme);
    }

    // Clear recently viewed history
    if (els.clearRecentBtn) {
      els.clearRecentBtn.addEventListener('click', () => {
        state.recentIds = [];
        persistRecentIds();
        renderRecentlyViewed();
        showToast('Cleared recently viewed history');
      });
    }

    // Open DevForum background image credits modal
    if (els.openCreditsBtn) {
      els.openCreditsBtn.addEventListener('click', openCreditsModal);
    }

    // Mobile drawer
    els.mobileMenuBtn.addEventListener('click', () => {
      const isOpen = !els.mobileNavDrawer.hidden;
      els.mobileNavDrawer.hidden = isOpen;
      els.mobileMenuBtn.classList.toggle('is-open', !isOpen);
      els.mobileMenuBtn.setAttribute('aria-expanded', String(!isOpen));
    });

    els.mobileNavDrawer.querySelectorAll('a').forEach((link) => {
      if (link.id !== 'mobileSavedLink') {
        link.addEventListener('click', closeMobileDrawer);
      }
    });
  }

  function applyTheme(theme) {
    const mode = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', mode);
    if (els.themeToggleBtn) {
      const isDark = mode === 'dark';
      els.themeToggleBtn.setAttribute('aria-pressed', String(isDark));
      els.themeToggleBtn.setAttribute(
        'aria-label',
        isDark ? 'Switch to light mode' : 'Switch to dark mode'
      );
      els.themeToggleBtn.setAttribute(
        'title',
        isDark ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
    try {
      window.localStorage.setItem('rodeas_theme', mode);
    } catch {
      // ignore storage quota errors
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    showToast(next === 'dark' ? 'Dark mode enabled' : 'Light mode enabled');
  }

  function closeMobileDrawer() {
    els.mobileNavDrawer.hidden = true;
    els.mobileMenuBtn.classList.remove('is-open');
    els.mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  /* ========================================================================
     Boot
     ======================================================================== */
  async function init() {
    cacheElements();
    applyTheme(document.documentElement.getAttribute('data-theme') || 'dark');
    bindEvents();

    els.resultCount.textContent = 'Loading games...';
    let loaded = [];
    let backdrops = [];
    try {
      const [gamesRes, bgRes] = await Promise.all([
        fetch('/data/games.json'),
        fetch('/data/devforum-lowpoly.json').catch(() => null)
      ]);
      if (gamesRes && gamesRes.ok) loaded = await gamesRes.json();
      if (bgRes && bgRes.ok) backdrops = await bgRes.json();
    } catch {
      loaded = [];
    }

    state.heroBackdrops = Array.isArray(backdrops) ? backdrops : [];
    renderHeroBackdrop();

    state.games = Array.isArray(loaded) ? loaded : [];
    els.statTotalGames.textContent = `${state.games.length.toLocaleString()} Games`;
    els.statTotalGenres.textContent = `${GENRES.length} Genres`;
    els.statTotalMoods.textContent = `${MOODS.length} Moods`;

    if (!state.games.length) {
      els.resultCount.textContent = 'Could not load game catalog. Refresh to retry.';
      return;
    }

    renderHeroCollage();
    renderTicker();
    renderGenres();
    renderMoods();
    renderRecentlyViewed();
    renderCatalog();
    renderSpotlight(pickMatchingPair(false));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
