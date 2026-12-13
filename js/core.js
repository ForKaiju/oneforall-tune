/* OneForAll Tune prototype — shell, navigation, modals and shared UI. */
(function () {
  const OT = window.OT;
  const state = OT.state;
  const icon = OT.icon;
  const logo = OT.logo;
  const appRoot = document.getElementById('app');
  const modalRoot = document.getElementById('modal-root');
  const toastRoot = document.getElementById('toast-root');

  const pageMeta = {
    tweaks: { label: 'Tweaks', title: 'Tweaks' },
    apps: { label: 'Apps', title: 'Apps' },
    profiles: { label: 'Profiles', title: 'Profiles' },
    cpu: { label: 'CPU tuning', title: 'CPU tuning' },
    gpu: { label: 'GPU tuning', title: 'GPU tuning' },
    bios: { label: 'BIOS settings', title: 'BIOS settings' },
    cleanup: { label: 'Windows cleanup', title: 'Windows cleanup' },
    customize: { label: 'Customization', title: 'Customization' },
    updates: { label: 'Updates', title: 'Updates' },
    history: { label: 'Activity & recovery', title: 'Activity & recovery' },
    settings: { label: 'Settings', title: 'Settings' }
  };

  const tweakPages = ['tweaks', 'cpu', 'gpu', 'bios', 'cleanup', 'customize'];
  const isTweakPage = (page) => tweakPages.includes(page);

  const esc = (value) => String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const getPath = (path) => path.split('.').reduce((obj, key) => obj && obj[key], state);
  const setPath = (path, value) => {
    const keys = path.split('.');
    let target = state;
    for (let i = 0; i < keys.length - 1; i++) target = target[keys[i]];
    target[keys[keys.length - 1]] = value;
  };

  const formatValue = (value) => {
    if (typeof value === 'boolean') return value ? 'On' : 'Off';
    return value;
  };

  const isUpdateAvailable = () => state.updateAvailable && !state.updateDismissed;
  const isUpdatePending = () => Boolean(state.updateAvailable);
  const appUpdateCount = () => (OT.data.appCatalog || []).filter((app) => app.installed && app.current !== app.latest).length;
  const driverUpdateCount = () => (OT.data.driverCatalog || []).filter((driver) => OT.driverAvailable(driver)).length;
  const hasAnyUpdate = () => isUpdateAvailable() || driverUpdateCount() > 0;

  function resolvedTheme() {
    const mode = state.settings.theme || 'Dark';
    if (mode === 'System' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return mode === 'Dark' ? 'dark' : 'light';
  }

  function applyTheme() {
    const theme = resolvedTheme();
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#07131b' : '#f1f0ea');
  }

  function updateThemeButton() {
    const button = document.querySelector('[data-action="toggle-theme"]');
    if (!button) return;
    const dark = resolvedTheme() === 'dark';
    button.innerHTML = icon(dark ? 'sun' : 'moon');
    button.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    button.setAttribute('title', dark ? 'Light theme' : 'Dark theme');
  }

  const tabForPage = (page) => (page === 'updates' ? 'apps' : page);
  function topNavItem(page, label, iconName, extra) {
    const active = tabForPage(state.page) === page || (page === 'tweaks' && isTweakPage(state.page));
    return `<button class="app-tab ${active ? 'is-active' : ''}" data-page="${page}" role="tab" aria-label="${esc(label)}" aria-selected="${active}" ${active ? 'aria-current="page"' : ''} title="${esc(label)}">
      ${icon(iconName)}<span>${esc(label)}</span>${extra || ''}
    </button>`;
  }

  function appbarMarkup() {
    return `<header class="appbar">
      <button class="appbar-brand" data-page="apps" title="OneForAll Tune apps" aria-label="Go to Apps">
        ${logo(25)}
        <span class="brand-word">OneForAll<span class="brand-word-sub"> Tune</span></span>
      </button>
      <nav class="app-tabs" role="tablist" aria-label="Main sections">
        ${topNavItem('tweaks', 'Tweaks', 'sliders')}
        ${topNavItem('apps', 'Apps', 'package')}
        ${topNavItem('profiles', 'Profiles', 'layers')}
        ${topNavItem('settings', 'Settings', 'settings')}
      </nav>
      <div class="appbar-tools">
        <button class="backend-pill ${Boolean(OT.backend && OT.backend.ready) ? 'is-live' : 'is-demo'}" data-backend-status data-action="backend-info" title="${Boolean(OT.backend && OT.backend.ready) ? 'Connected to the local Windows server' : 'Preview mode — launch Start-OneForAllTune.cmd for live changes'}" aria-label="Backend status">
          <span class="status-dot" aria-hidden="true"></span><span data-backend-label>${Boolean(OT.backend && OT.backend.ready) ? 'Windows connected' : 'Preview mode'}</span>
        </button>
        <button class="icon-button" data-action="open-search" aria-label="Search OneForAll Tune" title="Search">
          ${icon('search')}
        </button>
        <button class="icon-button theme-toggle" data-action="toggle-theme" aria-label="${resolvedTheme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}" title="${resolvedTheme() === 'dark' ? 'Light theme' : 'Dark theme'}">
          ${icon(resolvedTheme() === 'dark' ? 'sun' : 'moon')}
        </button>
        <button class="icon-button" data-action="toggle-notifications" aria-label="Notifications" aria-expanded="${state.notificationsOpen}">
          ${icon('bell')}<span class="notif-dot" ${hasAnyUpdate() ? '' : 'hidden'}></span>
        </button>
      </div>
    </header>`;
  }

  function windowStatusMarkup() {
    if (state.page === 'apps') return '';
    const undoable = state.history.find((item) => item.undoable && item.status !== 'Reverted');
    const drivers = driverUpdateCount();
    const apps = appUpdateCount();
    return `<footer class="window-status" aria-label="Application status">
      <span class="ws-item"><span class="status-dot"></span>Ready</span>
      <span class="ws-sep"></span>
      <span class="ws-item ws-backend ${Boolean(OT.backend && OT.backend.ready) ? 'is-live' : 'is-demo'}" data-backend-status title="${Boolean(OT.backend && OT.backend.ready) ? 'Connected to the local Windows server' : 'Preview mode — launch Start-OneForAllTune.cmd for live changes'}"><span class="status-dot"></span><span data-backend-label>${Boolean(OT.backend && OT.backend.ready) ? 'Windows connected' : 'Preview mode'}</span></span>
      <span class="ws-sep"></span>
      <span class="ws-item ws-muted">${undoable ? `Last change: ${esc(undoable.title)}` : 'No unsaved changes'}</span>
      <div class="ws-actions">
        ${apps ? `<button class="ws-link" data-page="updates">${apps} app update${apps === 1 ? '' : 's'}</button>` : ''}
        ${drivers ? `<button class="ws-link" data-action="open-drivers">${drivers} driver update${drivers === 1 ? '' : 's'}</button>` : ''}
        ${undoable ? `<button class="ws-link" data-action="undo-last">${icon('rotate')} Undo last change</button>` : ''}
        <span class="ws-version">v${esc(state.version)}</span>
      </div>
    </footer>`;
  }

  function tweaksBarMarkup() {
    const tabs = [
      ['tweaks', 'Tweaks', 'sliders'],
      ['cpu', 'CPU', 'cpu'], ['gpu', 'GPU', 'gpu'], ['bios', 'BIOS', 'sliders'],
      ['cleanup', 'Cleanup', 'sparkles'], ['customize', 'Appearance', 'palette']
    ];
    const advanced = Boolean(state.settings.advanced);
    const showAdvanced = ['cpu', 'gpu', 'bios'].includes(state.page);
    return `<div class="tweaks-bar">
      <div class="tweaks-bar-inner">
        <span class="tweaks-bar-label"><span class="tweaks-mark">${icon('sliders')}</span>Tweaks</span>
        <div class="tweaks-tabs" role="tablist" aria-label="Tweak categories">
          ${tabs.map(([page, label, iconName]) => `<button class="tweaks-tab ${state.page === page ? 'is-active' : ''}" data-page="${page}" role="tab" aria-selected="${state.page === page}">${icon(iconName)}<span>${label}</span></button>`).join('')}
        </div>
        ${showAdvanced ? `<button class="advanced-toggle ${advanced ? 'is-on' : ''}" data-action="toggle-advanced" aria-pressed="${advanced}" aria-label="${advanced ? 'Hide advanced controls' : 'Show advanced controls'}" title="${advanced ? 'Hide advanced controls' : 'Show advanced controls'}">
          ${icon(advanced ? 'eye' : 'lock')}<span>${advanced ? 'Advanced on' : 'Advanced'}</span>
        </button>` : ''}
      </div>
    </div>`;
  }

  function renderApp() {
    appRoot.classList.remove('app-loading');
    appRoot.classList.add('app');
    applyTheme();
    const hashPage = (location.hash || '').replace(/^#\/?/, '');
    if (hashPage && OT.pages && OT.pages[hashPage]) state.page = hashPage;
    appRoot.innerHTML = `<div class="main">
        ${appbarMarkup()}
        <div id="page-content"></div>
      </div>`;
    renderPage({ scroll: false });
    document.body.classList.add('app-ready');
  }

  function renderPage(options) {
    const opts = options || {};
    const content = document.getElementById('page-content');
    if (!content || !OT.pages || !OT.pages[state.page]) return;
    applyTheme();
    document.documentElement.classList.toggle('advanced-mode', Boolean(state.settings.advanced));
    document.documentElement.classList.toggle('reduced-motion', Boolean(state.settings.reducedMotion));
    document.documentElement.classList.toggle('compact-mode', Boolean(state.settings.compactMode));
    const inTweaks = isTweakPage(state.page) || state.page === 'tweaks';
    const bar = inTweaks ? tweaksBarMarkup() : '';
    content.innerHTML = `${bar}<div class="page-wrap page-${state.page}">${OT.pages[state.page]()}</div>${windowStatusMarkup()}`;
    document.title = `${pageMeta[state.page].title} · OneForAll Tune`;
    document.querySelectorAll('.app-tabs .app-tab').forEach((el) => {
      const active = el.dataset.page === tabForPage(state.page) || (el.dataset.page === 'tweaks' && isTweakPage(state.page));
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-selected', String(active));
      if (active) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });
    const historyTool = document.querySelector('.appbar-tools [data-page="history"]');
    if (historyTool) historyTool.classList.toggle('is-active', state.page === 'history');
    document.querySelectorAll('[data-update-dot]').forEach((dot) => { dot.hidden = !hasAnyUpdate(); });
    document.querySelectorAll('[data-app-update-dot]').forEach((dot) => { dot.hidden = appUpdateCount() === 0; });
    updateThemeButton();
    closeMobileSidebar();
    if (opts.scroll !== false) window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  function navigate(page) {
    if (!OT.pages[page]) return;
    state.page = page;
    state.notificationsOpen = false;
    try { history.replaceState(null, '', location.pathname + location.search + '#' + page); } catch (_) {}
    renderNotifications();
    renderPage({ scroll: true });
  }

  function updateProfileCount() {
    document.querySelectorAll('[data-profile-count]').forEach((el) => { el.textContent = OT.data.profiles.length; });
  }

  function closeMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const scrim = document.querySelector('.sidebar-scrim');
    if (!sidebar) return;
    sidebar.classList.remove('is-mobile-open');
    if (scrim) scrim.classList.remove('is-open');
  }

  function toggleMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const scrim = document.querySelector('.sidebar-scrim');
    if (!sidebar) return;
    const open = !sidebar.classList.contains('is-mobile-open');
    sidebar.classList.toggle('is-mobile-open', open);
    if (scrim) scrim.classList.toggle('is-open', open);
  }

  /* Modals ------------------------------------------------- */
  let previousFocus = null;
  let modalOnClose = null;

  function openModal(content, options) {
    const opts = options || {};
    previousFocus = document.activeElement;
    modalOnClose = opts.onClose || null;
    modalRoot.innerHTML = `<div class="modal-backdrop" data-modal-backdrop>
      <div class="modal ${opts.className || ''}" role="dialog" aria-modal="true" aria-label="${esc(opts.label || 'OneForAll Tune dialog')}" tabindex="-1">
        ${content}
      </div>
    </div>`;
    document.body.classList.add('modal-open');
    const modal = modalRoot.querySelector('.modal');
    const backdrop = modalRoot.querySelector('.modal-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', (event) => {
        if (event.target === backdrop) closeModal();
      });
    }
    window.requestAnimationFrame(() => {
      const candidate = modal.querySelector('[data-autofocus], input:not([type="hidden"]), textarea');
      (candidate || modal).focus({ preventScroll: true });
    });
  }

  function closeModal() {
    if (!modalRoot.firstElementChild) return;
    modalRoot.innerHTML = '';
    document.body.classList.remove('modal-open');
    const callback = modalOnClose;
    modalOnClose = null;
    state.searchOpen = false;
    if (previousFocus && typeof previousFocus.focus === 'function') {
      try { previousFocus.focus({ preventScroll: true }); } catch (_) {}
    }
    previousFocus = null;
    if (callback) callback();
  }

  /* Toasts -------------------------------------------------- */
  function toast(title, detail, iconName) {
    const node = document.createElement('div');
    node.className = 'toast';
    node.innerHTML = `<span class="toast-icon">${icon(iconName || 'check')}</span>
      <div class="toast-copy"><strong>${esc(title)}</strong>${detail ? `<span>${esc(detail)}</span>` : ''}</div>
      <button class="toast-close" aria-label="Dismiss notification">${icon('x')}</button>`;
    toastRoot.appendChild(node);
    const remove = () => {
      if (!node.isConnected) return;
      node.classList.add('is-leaving');
      window.setTimeout(() => node.remove(), 260);
    };
    node.querySelector('.toast-close').addEventListener('click', remove);
    window.setTimeout(remove, 4200);
  }

  /* Notifications ------------------------------------------ */
  function notificationsMarkup() {
    const update = isUpdateAvailable();
    const version = OT.releaseNotes.version;
    const driverCount = driverUpdateCount();
    const totalUpdates = (update ? 1 : 0) + driverCount;
    return `<div class="popover" role="dialog" aria-label="Notifications">
      <div class="popover-head">
        <h3>Notifications</h3>
        <span class="pill neutral">${totalUpdates ? `${totalUpdates} update${totalUpdates === 1 ? '' : 's'}` : 'Up to date'}</span>
      </div>
      <div class="popover-body">
        ${update ? `<div class="update-notice">
          <div class="update-notice-top">${icon('sparkles')}<h4>OneForAll Tune ${version} is ready</h4></div>
          <div class="update-versions"><span>v${state.version}</span>${icon('arrowRight')}<b>v${version}</b><span class="pill" style="font-size:6.5px;min-height:16px">Stable</span></div>
          <p>${OT.releaseNotes.title}. Read the release notes before you install.</p>
          <div class="update-actions">
            <button class="btn btn-primary" data-action="update-now">Update now</button>
            <button class="btn btn-secondary" data-action="update-later">Remind me</button>
            <button class="btn btn-ghost" data-action="update-stay">Stay on this version</button>
          </div>
        </div>` : ''}
        ${driverCount ? `<div class="notice-row">
          <span class="notice-icon sky">${icon('gpu')}</span>
          <div class="notice-copy"><strong>${driverCount} driver update${driverCount === 1 ? '' : 's'} ready</strong><p>Graphics, chipset, and device drivers are matched to your hardware. Review them before installing.</p></div>
          <button class="text-link notice-link" data-action="open-drivers">Review</button>
        </div>` : ''}
        <div class="notice-row">
          <span class="notice-icon lime">${icon('checkCircle')}</span>
          <div class="notice-copy"><strong>Scan complete</strong><p>No thermal or stability issues found. Two profile suggestions are ready.</p></div>
          <span class="notice-time">2m</span>
        </div>
        ${appUpdateCount() ? `<div class="notice-row">
          <span class="notice-icon">${icon('package')}</span>
          <div class="notice-copy"><strong>${appUpdateCount()} app update${appUpdateCount() === 1 ? '' : 's'} ready</strong><p>Review and install from Apps. Nothing updates automatically.</p></div>
          <button class="text-link notice-link" data-page="apps">Review</button>
        </div>` : ''}
        <div class="notice-row">
          <span class="notice-icon peach">${icon('thermometer')}</span>
          <div class="notice-copy"><strong>GPU temperatures are normal</strong><p>Average 51 °C this session, 14 °C below your alert threshold.</p></div>
          <span class="notice-time">1h</span>
        </div>
        <div class="notice-row">
          <span class="notice-icon">${icon('rotate')}</span>
          <div class="notice-copy"><strong>Restore point saved</strong><p>Before the Everyday Balance profile was applied.</p></div>
          <span class="notice-time">2h</span>
        </div>
      </div>
      <div class="popover-foot"><button class="text-link" data-page="settings">Notification settings ${icon('arrowRight')}</button></div>
    </div>`;
  }

  function renderNotifications() {
    document.querySelectorAll('.popover').forEach((el) => el.remove());
    const bell = document.querySelector('[data-action="toggle-notifications"]');
    if (bell) {
      bell.classList.toggle('is-active', state.notificationsOpen);
      bell.setAttribute('aria-expanded', String(state.notificationsOpen));
    }
    if (!state.notificationsOpen) return;
    document.body.insertAdjacentHTML('beforeend', notificationsMarkup());
  }

  function toggleNotifications() {
    state.notificationsOpen = !state.notificationsOpen;
    renderNotifications();
  }

  /* Search palette ----------------------------------------- */
  const searchActions = [
    { label: 'Run a system scan', desc: 'Look for tuning opportunities', icon: 'activity', action: 'run-scan', group: 'Actions' },
    { label: 'Personalize OneForAll Tune', desc: 'Review your setup preferences', icon: 'sparkles', action: 'continue-setup', group: 'Actions' },
    { label: 'Create a profile', desc: 'Save your current configuration', icon: 'plus', action: 'create-profile', group: 'Actions' },
    { label: 'Manage installed apps', desc: 'Install, update, or remove applications', icon: 'package', page: 'apps', group: 'Actions' },
    { label: 'Review driver updates', desc: 'NVIDIA, AMD, Realtek, and other detected hardware', icon: 'gpu', action: 'open-drivers', group: 'Actions' },
    { label: 'Check for updates', desc: 'Version and release notes', icon: 'refresh', action: 'check-updates', group: 'Actions' },
    { label: 'Open recovery history', desc: 'Undo recent changes', icon: 'history', page: 'history', group: 'Actions' }
  ];

  function searchItems(query) {
    const nav = Object.keys(pageMeta).map((page) => ({
      label: pageMeta[page].label, desc: 'Go to ' + pageMeta[page].label.toLowerCase(), icon: {
        tweaks: 'sliders', apps: 'package', profiles: 'layers', cpu: 'cpu', gpu: 'gpu', bios: 'sliders',
        cleanup: 'sparkles', customize: 'palette', updates: 'download', history: 'history', settings: 'settings'
      }[page], page, group: 'Navigate'
    }));
    const q = (query || '').trim().toLowerCase();
    const appResults = q ? (OT.data.appCatalog || []).map((app) => ({
      label: app.name, desc: `${app.category} · ${app.installed ? 'Installed' : 'Not installed'}`,
      icon: 'package', page: 'apps', query: app.name, group: 'Apps'
    })) : [];
    const profileResults = OT.data.profiles.map((profile) => ({
      label: profile.name, desc: `${profile.category} profile · ${profile.author}`,
      icon: profile.icon, action: 'open-profile', id: profile.id, group: 'Profiles'
    }));
    return nav.concat(appResults, profileResults, searchActions);
  }

  function searchResultsMarkup(query) {
    const q = (query || '').trim().toLowerCase();
    const matches = searchItems(query).filter((item) => !q || `${item.label} ${item.desc}`.toLowerCase().includes(q));
    if (!matches.length) return `<div class="search-empty">No results for “${esc(query)}”. Try “tweak”, “profile”, “app”, or “update”.</div>`;
    const groups = ['Navigate', 'Apps', 'Profiles', 'Actions'];
    return groups.map((group) => {
      const items = matches.filter((item) => item.group === group);
      if (!items.length) return '';
      return `<div class="search-group">
        <div class="search-group-label">${group}</div>
        ${items.map((item) => {
          const attrs = item.page
            ? `data-page="${item.page}"${item.query ? ` data-search-query="${esc(item.query)}"` : ''}`
            : `data-action="${item.action}"${item.id ? ` data-id="${item.id}"` : ''}`;
          return `<button class="search-result" ${attrs} data-close-search>
            <span class="search-result-icon">${icon(item.icon)}</span>
            <span class="search-result-copy"><strong>${esc(item.label)}</strong><span>${esc(item.desc)}</span></span>
            <kbd class="kbd">↵</kbd>
          </button>`;
        }).join('')}
      </div>`;
    }).join('');
  }

  function openSearch() {
    state.notificationsOpen = false;
    renderNotifications();
    state.searchOpen = true;
    openModal(`<div class="search-box">${icon('search')}
        <input id="ot-search" type="text" placeholder="Search settings, profiles, and actions…" autocomplete="off" spellcheck="false" aria-label="Search OneForAll Tune" data-autofocus />
        <kbd class="kbd">ESC</kbd>
      </div>
      <div class="search-results" id="ot-search-results">${searchResultsMarkup('')}</div>
      <div class="search-hint"><span><kbd class="kbd">↑</kbd><kbd class="kbd">↓</kbd> navigate</span><span><kbd class="kbd">↵</kbd> open</span><span style="margin-left:auto">OneForAll Tune search</span></div>`,
      { className: 'search-modal', label: 'Search OneForAll Tune', onClose: () => { state.searchOpen = false; } });
    const input = document.getElementById('ot-search');
    const results = document.getElementById('ot-search-results');
    if (input && results) {
      const handle = () => { results.innerHTML = searchResultsMarkup(input.value); };
      input.addEventListener('input', handle);
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          const first = results.querySelector('.search-result');
          if (first) first.click();
        }
      });
      window.setTimeout(() => input.focus(), 40);
    }
    if (results) {
      results.addEventListener('click', (event) => {
        if (event.target.closest('[data-close-search]')) closeModal();
      });
    }
  }

  /* Keyboard shortcuts ------------------------------------- */
  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (!modalRoot.firstElementChild) openSearch();
    }
    if (event.key === 'Escape') {
      if (modalRoot.firstElementChild) closeModal();
      else if (state.notificationsOpen) {
        state.notificationsOpen = false;
        renderNotifications();
      }
    }
  });

  if (window.matchMedia) {
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemTheme = () => {
      if (state.settings.theme === 'System' && OT.pages && OT.pages[state.page]) renderPage({ scroll: false });
    };
    if (systemTheme.addEventListener) systemTheme.addEventListener('change', handleSystemTheme);
  }

  window.addEventListener('hashchange', () => {
    const page = (location.hash || '').replace(/^#\/?/, '');
    if (page && OT.pages && OT.pages[page] && page !== state.page) navigate(page);
  });

  OT.core = {
    esc, icon, logo, pageMeta, getPath, setPath, formatValue, isUpdateAvailable, driverUpdateCount,
    renderApp, renderPage, navigate, updateProfileCount, toast, openModal, closeModal,
    renderNotifications, toggleNotifications, openSearch, closeMobileSidebar, toggleMobileSidebar,
    resolvedTheme, applyTheme, updateThemeButton
  };
  OT.esc = esc;
})();
