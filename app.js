(function () {
  'use strict';

  var OWNER = 'AJS1597';
  var OWNER_SLUG = OWNER.toLowerCase();
  var DEFAULT_BASE = 'https://ajs1597.github.io/';
  var CUSTOM_HOST = 'www.kordindustries.com';
  var SELF_REPO = (OWNER + '.github.io').toLowerCase();
  var hostname = window.location.hostname.toLowerCase();
  var onCustomDomain = hostname === CUSTOM_HOST || hostname === 'kordindustries.com';
  var PAGES_BASE = onCustomDomain ? '/' : DEFAULT_BASE;
  var API_URL = 'https://api.github.com/users/' + encodeURIComponent(OWNER) + '/repos?per_page=100&sort=pushed';
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* Titles and fallback descriptions for repos with no description (or no API). */
  var CURATED = {
    'tea-shop-simulator': {
      title: 'Tea Shop Simulator',
      description: 'A cozy first-person tea shop game with 10 levels, farming, and automation.'
    },
    'sleigh-bells-over-baghdad': {
      title: 'Sleigh Bells Over Baghdad',
      description: 'First-person Three.js Santa sleigh game over Baghdad, Fallujah, and Tel Aviv.'
    },
    'deja-mew': {
      title: 'Deja Mew',
      description: 'A puzzle platformer based around death and rebirth in Godot 4.'
    },
    'GreenHood_64': {
      title: 'GreenHood 64',
      description: 'A first-person Robin Hood stealth-archer dungeon crawler built with Babylon.js, TypeScript, Vite and pnpm.'
    },
    'The_Labrynth': {
      title: 'The Labrynth',
      description: 'A browser maze game built with HTML.'
    },
    'EP-racers': {
      title: 'EP Racers',
      description: 'Night street-racing free roam in East Providence, Rumford, Riverside and Barrington, RI, built with three.js.'
    }
  };

  var root = document.documentElement;
  var site = document.getElementById('site');
  var list = document.getElementById('unit-list');
  var unitCount = document.getElementById('unit-count');
  var unitTotal = document.getElementById('unit-total');
  var syncState = document.getElementById('sync-state');
  var dirStatus = document.getElementById('dir-status');
  var clockEl = document.getElementById('clock');
  var yearEl = document.getElementById('year');

  var boot = document.getElementById('boot');
  var bootSkip = document.getElementById('boot-skip');
  var bootLines = Array.prototype.slice.call(document.querySelectorAll('.boot-line'));
  var bootStatus = document.getElementById('boot-status');
  var BOOT_LINE_DELAYS = [140, 360, 580, 800, 1020, 1240];
  var BOOT_FINISH_DELAY = 1900;
  var bootActive = false;
  var bootTimers = [];

  var statusTimer = 0;
  var snapshotSyncedAt = '';
  var isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  var defaultStatus = isTouch ? 'TAP A UNIT TO OPEN' : 'SELECT A UNIT';

  /* ---------- Helpers ---------- */
  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function createEl(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function humanizeRepoName(name) {
    return String(name)
      .replace(/[._-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .map(function (word) {
        return word ? word.charAt(0).toUpperCase() + word.slice(1) : word;
      })
      .join(' ');
  }

  function pageUrlFor(name) {
    return PAGES_BASE + name + '/';
  }

  function safePageUrl(candidate, name) {
    var fallback = pageUrlFor(name);
    if (typeof candidate !== 'string' || !candidate) return fallback;
    try {
      var parsed = new URL(candidate, window.location.href);
      var expected = new URL(fallback, window.location.href);
      var prefix = '/' + name.toLowerCase() + '/';
      if (parsed.hostname === expected.hostname &&
          parsed.pathname.toLowerCase().indexOf(prefix) === 0) {
        return onCustomDomain ? parsed.pathname + parsed.search + parsed.hash : parsed.href;
      }
    } catch (error) {}
    return fallback;
  }

  function makeRepo(raw) {
    if (!raw || typeof raw.name !== 'string') return null;
    var name = raw.name.trim();
    if (!name || name.toLowerCase() === SELF_REPO) return null;

    var extra = CURATED[name] || {};
    var rawTitle = typeof raw.title === 'string' ? raw.title.trim() : '';
    var rawDescription = typeof raw.description === 'string' ? raw.description.trim() : '';
    var rawLanguage = typeof raw.language === 'string' ? raw.language.trim() : '';
    var pushedAt = (typeof raw.pushedAt === 'string' && raw.pushedAt) ||
      (typeof raw.pushed_at === 'string' && raw.pushed_at) ||
      extra.pushedAt || '';

    return {
      name: name,
      title: extra.title || rawTitle || humanizeRepoName(name),
      description: rawDescription || extra.description || 'No description logged.',
      language: rawLanguage || extra.language || '',
      pushedAt: pushedAt,
      pageUrl: safePageUrl(raw.pageUrl, name)
    };
  }

  function sortRepos(repos) {
    return repos.slice().sort(function (a, b) {
      var timeA = Date.parse(a.pushedAt) || 0;
      var timeB = Date.parse(b.pushedAt) || 0;
      if (timeA !== timeB) return timeB - timeA;
      return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
    });
  }

  function formatClockUtc(date) {
    return pad2(date.getUTCHours()) + ':' + pad2(date.getUTCMinutes()) + ':' + pad2(date.getUTCSeconds());
  }

  function formatDateUtc(value) {
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.getUTCDate() + ' ' + MONTHS[date.getUTCMonth()] + ' ' + date.getUTCFullYear();
  }

  function setSync(state, text, detail) {
    if (!syncState) return;
    syncState.dataset.state = state;
    syncState.textContent = text;
    if (detail) syncState.title = detail;
    else syncState.removeAttribute('title');
  }

  function setStatus(text) {
    if (dirStatus) dirStatus.textContent = text;
  }

  function updateClock() {
    if (!clockEl) return;
    var now = new Date();
    clockEl.textContent = formatClockUtc(now);
    clockEl.setAttribute('datetime', now.toISOString());
  }

  /* ---------- Repo list ---------- */
  function renderRepos(repos) {
    if (!list) return;
    var active = document.activeElement && document.activeElement.closest ? document.activeElement.closest('.unit') : null;
    var focusedRepo = active ? active.dataset.repo : null;
    var fragment = document.createDocumentFragment();

    repos.forEach(function (repo, index) {
      var item = createEl('li', 'unit-item');
      var link = createEl('a', 'unit');
      link.href = repo.pageUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.dataset.repo = repo.name;
      link.setAttribute('aria-label', 'Open ' + repo.title + ' GitHub Page in a new tab');

      link.appendChild(createEl('span', 'unit-id', pad2(index + 1)));

      var body = createEl('span', 'unit-body');
      var titleRow = createEl('span', 'unit-title-row');
      titleRow.appendChild(createEl('span', 'unit-title', repo.title));
      if (repo.language) titleRow.appendChild(createEl('span', 'unit-lang', repo.language));
      body.appendChild(titleRow);
      body.appendChild(createEl('span', 'unit-desc', repo.description));
      body.appendChild(createEl('span', 'unit-slug', OWNER_SLUG + '/' + repo.name));

      var go = createEl('span', 'unit-go');
      go.appendChild(createEl('span', 'unit-open', 'OPEN'));
      var arrow = createEl('span', 'unit-arrow', '\u2197');
      arrow.setAttribute('aria-hidden', 'true');
      go.appendChild(arrow);

      link.appendChild(body);
      link.appendChild(go);
      item.appendChild(link);
      fragment.appendChild(item);
    });

    if (!repos.length) {
      fragment.appendChild(createEl('li', 'unit-empty', 'No deployed pages found. Try again after the next launch.'));
    }

    list.replaceChildren(fragment);

    var count = pad2(repos.length);
    if (unitCount) unitCount.textContent = count;
    if (unitTotal) unitTotal.textContent = count;

    if (focusedRepo) {
      var rows = Array.prototype.slice.call(list.querySelectorAll('.unit'));
      var again = rows.find(function (row) { return row.dataset.repo === focusedRepo; });
      if (again) again.focus({ preventScroll: true });
    }
  }

  /* ---------- Boot sequence ---------- */
  function onBootKey(event) {
    if (!bootActive) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'Shift' || event.key === 'Control' || event.key === 'Alt' || event.key === 'Meta') return;
    if (/^F\d+$/.test(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    finishBoot();
  }

  function onBootClick() {
    if (bootActive) finishBoot();
  }

  function finishBoot() {
    if (!bootActive) return;
    bootActive = false;
    bootTimers.forEach(function (timer) { window.clearTimeout(timer); });
    bootTimers = [];
    window.removeEventListener('keydown', onBootKey, true);
    if (boot) boot.removeEventListener('click', onBootClick);
    root.classList.remove('boot-lock');
    if (site) site.inert = false;
    try { sessionStorage.setItem('magi-booted', '1'); } catch (error) {}
    if (bootSkip && document.activeElement === bootSkip) bootSkip.blur();

    if (!boot) {
      root.classList.add('booted');
      return;
    }

    boot.classList.add('boot--leaving');
    boot.setAttribute('aria-hidden', 'true');
    window.setTimeout(function () {
      root.classList.add('booted');
      boot.classList.remove('boot--leaving');
    }, 420);
  }

  function startBoot() {
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!boot || root.classList.contains('booted') || reduced) {
      root.classList.add('booted');
      if (site) site.inert = false;
      return;
    }

    bootActive = true;
    root.classList.add('boot-lock');
    if (site) site.inert = true;
    if (bootSkip) bootSkip.focus({ preventScroll: true });

    bootLines.forEach(function (line, index) {
      var delay = BOOT_LINE_DELAYS[index] !== undefined ? BOOT_LINE_DELAYS[index] : 0;
      bootTimers.push(window.setTimeout(function () { line.classList.add('is-on'); }, delay));
    });

    bootTimers.push(window.setTimeout(function () {
      if (bootStatus) bootStatus.textContent = 'LINK START';
    }, BOOT_LINE_DELAYS[BOOT_LINE_DELAYS.length - 1]));

    bootTimers.push(window.setTimeout(finishBoot, BOOT_FINISH_DELAY));
    window.addEventListener('keydown', onBootKey, true);
    boot.addEventListener('click', onBootClick);
  }

  /* ---------- Keyboard selection ---------- */
  function onDirectoryKey(event) {
    if (bootActive) return;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;

    var target = event.target;
    if (target && target.tagName) {
      var tag = target.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable) return;
    }

    if (!list) return;
    var rows = Array.prototype.slice.call(list.querySelectorAll('.unit'));
    if (!rows.length) return;

    var active = document.activeElement && document.activeElement.closest ? document.activeElement.closest('.unit') : null;
    var current = rows.indexOf(active);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      rows[current < 0 ? 0 : (current + 1) % rows.length].focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      rows[current < 0 ? rows.length - 1 : (current - 1 + rows.length) % rows.length].focus();
    } else if (/^[1-9]$/.test(event.key)) {
      var index = Number(event.key) - 1;
      if (index < rows.length) {
        event.preventDefault();
        rows[index].click();
      }
    }
  }

  /* ---------- Live GitHub Pages sync ---------- */
  function syncLive() {
    if (!window.fetch || !syncState) {
      setSync('snapshot', 'SNAPSHOT', 'Live sync is off in this browser. Showing the saved list.');
      return;
    }

    var controller = new AbortController();
    var timeout = window.setTimeout(function () { controller.abort(); }, 7000);

    fetch(API_URL, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
      signal: controller.signal
    }).then(function (response) {
      if (!response.ok) throw new Error('GitHub API ' + response.status);
      return response.json();
    }).then(function (data) {
      if (!Array.isArray(data)) throw new Error('Unexpected GitHub API response');

      var liveRepos = sortRepos(
        data
          .filter(function (repo) { return repo && repo.has_pages === true; })
          .map(makeRepo)
          .filter(Boolean)
      );

      renderRepos(liveRepos);
      setSync('live', 'LIVE SYNC', 'Synced from GitHub at ' + formatClockUtc(new Date()) + ' UTC.');

      var count = pad2(liveRepos.length);
      if (liveRepos.length) {
        setStatus('LINK READY // ' + count + (liveRepos.length === 1 ? ' CHANNEL' : ' CHANNELS'));
      } else {
        setStatus('NO CHANNELS ONLINE');
      }
      window.clearTimeout(statusTimer);
      statusTimer = window.setTimeout(function () { setStatus(defaultStatus); }, 4200);
    }).catch(function () {
      var saved = snapshotSyncedAt ? ' from ' + formatDateUtc(snapshotSyncedAt) : '';
      setSync('snapshot', 'SNAPSHOT', 'Live sync is off. Showing the saved list' + saved + '.');
    }).finally(function () {
      window.clearTimeout(timeout);
    });
  }

  /* ---------- Init ---------- */
  function init() {
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
    updateClock();
    window.setInterval(updateClock, 1000);

    if (window.PAGES_SNAPSHOT && Array.isArray(window.PAGES_SNAPSHOT.repos)) {
      snapshotSyncedAt = window.PAGES_SNAPSHOT.syncedAt || '';
      var snapshotRepos = sortRepos(window.PAGES_SNAPSHOT.repos.map(makeRepo).filter(Boolean));
      renderRepos(snapshotRepos);
    }

    setStatus(defaultStatus);
    setSync('loading', 'SYNCING');
    startBoot();

    if (!list || !syncState) return;
    document.addEventListener('keydown', onDirectoryKey);
    syncLive();
  }

  init();
})();
