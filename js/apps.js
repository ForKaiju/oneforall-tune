/* OneForAll Tune prototype — app catalog, installs and updates. */
(function () {
  const OT = window.OT;
  const state = OT.state;
  const data = OT.data;
  const esc = OT.esc;
  const icon = OT.icon;

  const categories = ['Browsers', 'Communication', 'Development', 'AI', 'Runtimes', 'Media', 'Utilities', 'Gaming'];
  const categoryTone = {
    Browsers: 'sky', Communication: 'lavender', Development: 'mint', AI: 'lavender', Runtimes: 'sand',
    Media: 'peach', Utilities: 'sand', Gaming: 'rose'
  };
  const actionLabel = { install: 'Install', update: 'Update', remove: 'Uninstall' };

  let pendingReview = null;
  let applyTimer = null;

  const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
  const noteBox = (text) => `<div class="review-notes">${icon('warning')}<span>${text}</span></div>`;

  const findApp = (id) => data.appCatalog.find((app) => app.id === id);
  const isUpdate = (app) => app.installed && app.current !== app.latest;
  const appUpdates = () => data.appCatalog.filter(isUpdate);
  const installedCount = () => data.appCatalog.filter((app) => app.installed).length;
  const isSelected = (id) => state.apps.selected.includes(id);
  const selectedApps = () => state.apps.selected.map(findApp).filter(Boolean);
  const collapsedCategories = () => state.apps.collapsed || [];

  function paint() {
    const y = window.scrollY;
    OT.core.renderPage({ scroll: false });
    window.scrollTo({ top: y, left: 0, behavior: 'auto' });
  }

  function monogram(name) {
    const words = String(name || 'App').split(/[^A-Za-z0-9]+/).filter(Boolean);
    if (words.length > 1) return (words[0][0] + words[1][0]).toUpperCase();
    return String(words[0] || 'A').slice(0, 2).toUpperCase();
  }

  const appLogos = data.appLogos;

  function logoMark(app, sizeClass) {
    const tone = `tone-${categoryTone[app.category] || 'sky'}`;
    const src = appLogos[app.id];
    if (src) {
      const light = data.appLogosLight[app.id];
      return `<span class="app-logo has-image ${sizeClass}">
        <img class="logo-base${light ? ' has-alt' : ''}" src="${src}" alt="" loading="lazy" />
        ${light ? `<img class="logo-alt" src="${light}" alt="" loading="lazy" />` : ''}
      </span>`;
    }
    return `<span class="app-logo ${sizeClass} ${tone}">${esc(monogram(app.name))}</span>`;
  }

  function installPlan() {
    return selectedApps()
      .map((app) => ({
        app,
        action: !app.installed ? 'install' : (isUpdate(app) ? 'update' : 'current')
      }))
      .filter((item) => item.action !== 'current');
  }

  function uninstallPlan() {
    return selectedApps().filter((app) => app.installed).map((app) => ({ app, action: 'remove' }));
  }

  function filteredApps() {
    let list = data.appCatalog.slice();
    const filter = state.apps.filter;
    if (filter === 'Installed') list = list.filter((app) => app.installed);
    else if (filter === 'Updates') list = list.filter(isUpdate);
    else if (categories.includes(filter)) list = list.filter((app) => app.category === filter);
    const q = state.apps.query.trim().toLowerCase();
    if (q) list = list.filter((app) => `${app.name} ${app.publisher} ${app.category}`.toLowerCase().includes(q));
    return list;
  }

  /* Tiles ---------------------------------------------------- */
  function statusDot(app) {
    if (isUpdate(app)) return `<span class="app-dot is-update" title="Update ready"></span>`;
    if (app.installed) return `<span class="app-dot is-installed" title="Installed"></span>`;
    return `<span class="app-dot is-missing" title="Not installed"></span>`;
  }

  function tileMeta(app) {
    const publisher = `<span class="app-tile-publisher">${esc(app.publisher)}</span><span class="app-tile-sep">·</span>`;
    if (isUpdate(app)) {
      return `${publisher}<span class="app-version-old">v${esc(app.current)}</span><span class="app-version-arrow">${icon('arrowRight')}</span><span class="app-version-new">v${esc(app.latest)}</span>`;
    }
    if (app.installed) return `${publisher}<span>v${esc(app.current)}</span>`;
    return `${publisher}<span>Latest v${esc(app.latest)}</span>`;
  }

  function appTile(app) {
    const selected = isSelected(app.id);
    return `<article class="app-tile ${selected ? 'is-selected' : ''}" role="checkbox" aria-checked="${selected}" tabindex="0"
      data-action="app-toggle" data-id="${esc(app.id)}"
      title="${esc(app.name)} — ${esc(app.desc)} (${esc(app.size)})">
      <span class="check ${selected ? 'is-checked' : ''}" aria-hidden="true">${icon('check')}</span>
      ${logoMark(app, 'app-tile-logo')}
      <span class="app-tile-copy">
        <span class="app-tile-name">${esc(app.name)}${statusDot(app)}</span>
        <span class="app-tile-meta">${tileMeta(app)}</span>
      </span>
    </article>`;
  }

  function resultsMarkup() {
    const list = filteredApps();
    if (!list.length) {
      return `<div class="apps-empty">
        <span class="apps-empty-icon">${icon('package')}</span>
        <strong>No apps match this view</strong>
        <p>Try a different search or clear the filters to see the full catalog.</p>
        <button class="btn btn-secondary btn-sm" data-action="apps-reset-view">Show all apps ${icon('arrowRight')}</button>
      </div>`;
    }
    const collapsed = collapsedCategories();
    return categories.map((category) => {
      const group = list.filter((app) => app.category === category);
      if (!group.length) return '';
      const isCollapsed = collapsed.includes(category);
      return `<section class="apps-group" aria-label="${esc(category)}">
        <div class="apps-group-head">
          <button class="apps-group-toggle" data-action="apps-toggle-category" data-category="${esc(category)}" aria-expanded="${!isCollapsed}">
            ${icon(isCollapsed ? 'plus' : 'minus')}
            <h2>${esc(category)}</h2>
            <span class="apps-group-count">${group.length}</span>
          </button>
        </div>
        ${isCollapsed ? '' : `<div class="apps-grid">${group.map(appTile).join('')}</div>`}
      </section>`;
    }).join('');
  }

  function updateShownCount() {
    const count = filteredApps().length;
    document.querySelectorAll('[data-apps-shown]').forEach((el) => { el.textContent = count; });
  }

  function filterTabs() {
    const updates = appUpdates().length;
    const installed = installedCount();
    const tabs = [
      ['All', 'All', null],
      ['Installed', 'Installed', installed],
      ['Updates', 'Updates', updates],
      ...categories.map((category) => [category, category, null])
    ];
    return tabs.map(([value, label, count]) => `<button class="filter-tab ${state.apps.filter === value ? 'is-active' : ''}" data-action="apps-filter" data-filter="${esc(value)}" role="tab" aria-selected="${state.apps.filter === value}">${esc(label)}${count === null ? '' : ` <span class="filter-count">${count}</span>`}</button>`).join('');
  }

  /* Rail ----------------------------------------------------- */
  function railMarkup() {
    const updates = appUpdates().length;
    const selected = state.apps.selected.length;
    const canRemove = selectedApps().some((app) => app.installed);
    const collapsed = collapsedCategories();
    const allCollapsed = categories.every((category) => collapsed.includes(category));
    return `<aside class="apps-rail">
      <div class="apps-rail-panel">
        <section class="apps-rail-section">
          <h2 class="apps-rail-title">Actions</h2>
          <div class="apps-rail-actions">
            <button class="btn btn-primary apps-rail-btn" data-action="apps-install-selected" ${selected ? '' : 'disabled'}>${icon('download')} Install / upgrade</button>
            <button class="btn btn-secondary apps-rail-btn" data-action="apps-uninstall-selected" ${canRemove ? '' : 'disabled'}>${icon('trash')} Uninstall selected</button>
            <button class="btn btn-secondary apps-rail-btn" data-action="apps-update-all" ${updates ? '' : 'disabled'}>${icon('refresh')} Upgrade all${updates ? ` (${updates})` : ''}</button>
          </div>
        </section>
        <section class="apps-rail-section">
          <h2 class="apps-rail-title">Package manager</h2>
          <div class="apps-radio is-selected">
            <span class="radio-mark" aria-hidden="true"></span>
            <span>winget</span>
            <small>Windows Package Manager</small>
          </div>
        </section>
        <section class="apps-rail-section">
          <h2 class="apps-rail-title">Selection</h2>
          <p class="apps-rail-note"><span class="dot" aria-hidden="true"></span> Signed vendor sources</p>
          <p class="apps-rail-selected">Selected apps: <strong>${selected}</strong></p>
          <div class="apps-rail-tools">
            <button class="apps-rail-tool" data-action="apps-clear" ${selected ? '' : 'disabled'}>Clear selection</button>
            <button class="apps-rail-tool" data-action="apps-collapse-all" ${allCollapsed ? 'disabled' : ''}>Collapse all categories</button>
            <button class="apps-rail-tool" data-action="apps-expand-all" ${collapsed.length ? '' : 'disabled'}>Expand all categories</button>
            <button class="apps-rail-tool" data-action="apps-filter-installed">Show installed apps</button>
          </div>
        </section>
        <div class="apps-rail-foot">
          <span class="apps-rail-ready"><span class="status-dot"></span> winget ready</span>
          <button class="side-link" data-page="history">Activity &amp; recovery ${icon('arrowRight')}</button>
          <p>${icon('shield')}<span>Official vendor sources only. Nothing runs without a review.</span></p>
        </div>
      </div>
    </aside>`;
  }

  function statuslineMarkup() {
    const updates = appUpdates().length;
    const installed = installedCount();
    const selected = state.apps.selected.length;
    const plan = installPlan().length;
    const removable = uninstallPlan().length;
    const live = Boolean(OT.backend && OT.backend.ready);
    const winget = live && OT.backend.system ? OT.backend.system.winget : null;
    const wingetReady = Boolean(winget && /\d/.test(String(winget)));
    const wingetLabel = live
      ? (wingetReady ? `winget ${String(winget).replace(/^v/i, '')}` : 'winget not detected')
      : 'winget ready';
    return `<div class="apps-statusline">
      <span class="apps-status-item ${live && !wingetReady ? 'is-attention' : ''}"><span class="status-dot"></span> ${esc(wingetLabel)}</span>
      <span class="apps-status-sep" aria-hidden="true"></span>
      <span class="apps-status-item apps-status-installed">${installed} installed</span>
      <span class="apps-status-sep" aria-hidden="true"></span>
      <span class="apps-status-item apps-status-updates ${updates ? 'is-attention' : ''}">${updates ? plural(updates, 'update') : 'Everything current'}</span>
      <div class="apps-status-actions">
        ${selected ? `
          <span class="apps-status-count">${plural(selected, 'app')} selected</span>
          <button class="apps-status-btn" data-action="apps-clear">Clear</button>
          ${removable ? `<button class="apps-status-btn" data-action="apps-uninstall-selected">${icon('trash')} Uninstall</button>` : ''}
          ${plan
            ? `<button class="apps-status-review" data-action="apps-install-selected">${icon('download')} Review ${plural(plan, 'change')}</button>`
            : `<span class="apps-status-muted">Already current</span>`}
        ` : `${updates ? `<button class="apps-status-btn" data-action="apps-update-all">${icon('refresh')} Upgrade all (${updates})</button>` : ''}<span class="apps-status-hint">Select apps to install, update, or remove</span>`}
      </div>
    </div>`;
  }

  OT.pages.apps = function () {
    const updates = appUpdates().length;
    const query = state.apps.query;
    return `<div class="apps-head">
      <div class="apps-head-copy">
        <h1 class="apps-title">Apps</h1>
      </div>
      <div class="apps-head-actions">
        <button class="btn btn-ghost" data-page="updates">${icon('download')} Updates &amp; drivers</button>
        <button class="btn btn-secondary" data-action="apps-check-updates">${icon('refresh')} Check for updates</button>
      </div>
    </div>
    <div class="apps-toolbar">
      <div class="apps-filters">
        <div class="filter-tabs" role="tablist" aria-label="App filters">${filterTabs()}</div>
      </div>
      <div class="apps-toolbar-sub">
        <label class="apps-search">
          ${icon('search')}
          <input type="search" value="${esc(query)}" placeholder="Search apps, publishers, or categories…" aria-label="Search apps" autocomplete="off" spellcheck="false" data-app-search />
          <button type="button" class="apps-search-clear" data-action="apps-clear-query" aria-label="Clear search" ${query ? '' : 'hidden'}>${icon('x')}</button>
        </label>
      </div>
    </div>
    <div class="apps-layout">
      ${railMarkup()}
      <div class="apps-main">
        <div class="apps-panel" id="apps-results">${resultsMarkup()}</div>
      </div>
    </div>
    ${statuslineMarkup()}`;
  };

  /* Selection ------------------------------------------------ */
  function toggleApp(id) {
    if (!findApp(id)) return;
    const index = state.apps.selected.indexOf(id);
    if (index >= 0) state.apps.selected.splice(index, 1);
    else state.apps.selected.push(id);
    paint();
  }

  function toggleCategory(category) {
    const index = state.apps.collapsed.indexOf(category);
    if (index >= 0) state.apps.collapsed.splice(index, 1);
    else state.apps.collapsed.push(category);
    paint();
  }

  function collapseAll() {
    state.apps.collapsed = categories.slice();
    paint();
  }

  function expandAll() {
    state.apps.collapsed = [];
    paint();
  }

  function clearSelection() {
    state.apps.selected = [];
    paint();
  }

  function setFilter(filter) {
    state.apps.filter = filter;
    state.apps.query = '';
    paint();
  }

  function showInstalled() {
    state.apps.filter = 'Installed';
    state.apps.query = '';
    paint();
  }

  function resetView() {
    state.apps.filter = 'All';
    state.apps.query = '';
    state.apps.collapsed = [];
    paint();
  }

  function clearQuery() {
    state.apps.query = '';
    const input = document.querySelector('[data-app-search]');
    if (input) {
      input.value = '';
      input.focus();
    }
    const clear = document.querySelector('[data-action="apps-clear-query"]');
    if (clear) clear.hidden = true;
    const results = document.getElementById('apps-results');
    if (results) results.innerHTML = resultsMarkup();
    updateShownCount();
  }

  function checkUpdates() {
    if (OT.backend && OT.backend.ready) {
      checkUpdatesLive();
      return;
    }
    const updates = appUpdates().length;
    state.apps.lastChecked = 'Just now';
    paint();
    OT.core.toast(
      updates ? `${plural(updates, 'app update')} ready` : 'Apps are up to date',
      updates ? 'Review them below. Nothing installs automatically.' : 'Every installed app is on its newest known version.',
      updates ? 'download' : 'checkCircle'
    );
  }

  async function checkUpdatesLive() {
    OT.core.toast('Checking installed apps', 'winget is reading the packages on this PC…', 'refresh');
    try {
      const list = await OT.backend.refreshApps();
      if (!list) {
        OT.core.toast('Could not check apps', 'winget is not available on this PC.', 'warning');
        return;
      }
      const installed = Object.keys(list.installed || {}).length;
      state.apps.lastChecked = 'Just now';
      paint();
      OT.core.toast(
        'winget is connected',
        `${installed} of ${ (list.mapped || []).length } supported apps are installed on this PC. Use Install / update to change one.`,
        'checkCircle'
      );
    } catch (error) {
      OT.core.toast('Could not check apps', error && error.message ? error.message : 'The local server did not respond.', 'warning');
    }
  }

  function updateAll() {
    const updates = appUpdates();
    if (!updates.length) {
      OT.core.toast('Apps are up to date', 'Every installed app is on its newest known version.', 'checkCircle');
      return;
    }
    state.apps.selected = updates.map((app) => app.id);
    paint();
    openReview(updates.map((app) => ({ app, action: 'update' })), 'install');
  }

  /* Review and apply ---------------------------------------- */
  function reviewGroup(action, items) {
    if (!items.length) return '';
    return `<div class="app-review-group">
      <div class="app-review-group-head"><span>${actionLabel[action]}</span><span>${plural(items.length, 'app')}</span></div>
      ${items.map(({ app }) => `<div class="app-review-row">
        ${logoMark(app, 'app-review-logo')}
        <div class="app-review-copy">
          <strong>${esc(app.name)}</strong>
          <span>${action === 'update' ? `v${esc(app.current)} → v${esc(app.latest)}` : action === 'install' ? `Latest v${esc(app.latest)}` : `Currently v${esc(app.current)} · personal files kept`}</span>
        </div>
        <span class="tag app-review-tag">${esc(app.size)}</span>
      </div>`).join('')}
    </div>`;
  }

  function countActions(items) {
    return items.reduce((totals, item) => {
      totals[item.action] = (totals[item.action] || 0) + 1;
      return totals;
    }, { install: 0, update: 0, remove: 0 });
  }

  function reviewSummary(counts) {
    return [
      counts.install ? `${counts.install} install${counts.install === 1 ? '' : 's'}` : '',
      counts.update ? `${counts.update} update${counts.update === 1 ? '' : 's'}` : '',
      counts.remove ? `${counts.remove} removal${counts.remove === 1 ? '' : 's'}` : ''
    ].filter(Boolean).join(' · ');
  }

  function openReview(items, mode) {
    if (!items.length) {
      OT.core.toast('Nothing to review', 'Select at least one app first.', 'info');
      return;
    }
    const counts = countActions(items);
    const removing = mode === 'uninstall';
    pendingReview = { items, mode, counts };
    const download = items
      .filter((item) => item.action !== 'remove')
      .reduce((total, item) => total + (parseFloat(item.app.size) || 0), 0);
    const groups = ['install', 'update', 'remove']
      .map((action) => reviewGroup(action, items.filter((item) => item.action === action)))
      .join('');
    OT.core.openModal(`<div class="modal-head">
        <div class="modal-head-copy">
          <span class="modal-kicker">${removing ? 'Review app removal' : 'Review app changes'}</span>
          <h2 class="modal-title">${removing ? 'Remove without surprises.' : 'Exactly what will change.'}</h2>
          <p class="modal-desc">${removing
            ? 'OneForAll Tune uninstalls through the Windows package manager. Your personal files and app settings stay where they are.'
            : 'OneForAll Tune uses the Windows package manager for every step. Nothing is downloaded, installed, or removed until you confirm.'}</p>
        </div>
        <button class="modal-close" data-action="close-modal" aria-label="Close review">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <div class="review-hero">
          <span class="review-icon">${icon(removing ? 'trash' : 'package')}</span>
          <div class="review-hero-copy"><strong>${plural(items.length, 'app')} selected</strong><span>${esc(reviewSummary(counts))} · nothing runs in the background.</span></div>
          <span class="pill success">${icon('shield')} winget</span>
        </div>
        <div class="review-metric-row app-metrics">
          <div class="review-metric"><span>INSTALLS</span><strong>${counts.install}</strong></div>
          <div class="review-metric"><span>UPDATES</span><strong>${counts.update}</strong></div>
          <div class="review-metric"><span>REMOVALS</span><strong>${counts.remove}</strong></div>
          <div class="review-metric"><span>DOWNLOAD</span><strong>${download ? download + ' MB' : '—'}</strong></div>
        </div>
        <div class="app-review-groups">${groups}</div>
        <div class="review-section">
          <div class="review-section-head"><h4>Where these come from</h4><span class="pill success">${icon('checkCircle')} Signed packages</span></div>
          <div class="preview-info">${icon('info')}<span>Apps install from their official vendor source through winget. OneForAll Tune does not bundle installers, and no app is changed without this review.</span></div>
        </div>
        ${removing ? noteBox('Uninstalling removes the application but keeps your personal files and settings unless the vendor asks otherwise. You can undo this from Activity.') : ''}
        ${counts.install || counts.update ? noteBox('Installing or updating an app may ask the vendor for a restart. Close open documents before continuing.') : ''}
      </div>
      <div class="modal-footer">
        <span class="review-footer-hint">${icon('shield')} Confirmation required</span>
        <div class="modal-footer-actions">
          <button class="btn btn-secondary" data-action="close-modal">Back</button>
          <button class="btn btn-primary" data-action="apps-apply">Apply ${plural(items.length, 'change')} ${icon('arrowRight')}</button>
        </div>
      </div>`, { className: 'modal-lg', label: removing ? 'Review app removal' : 'Review app changes' });
  }

  function reviewInstall() {
    if (!state.apps.selected.length) {
      OT.core.toast('Select apps first', 'Tick one or more apps, then choose Install / update.', 'info');
      return;
    }
    const plan = installPlan();
    if (!plan.length) {
      OT.core.toast('Already up to date', 'Every selected app is installed and current. Choose Uninstall to remove one.', 'checkCircle');
      return;
    }
    openReview(plan, 'install');
  }

  function reviewUninstall() {
    const plan = uninstallPlan();
    if (!plan.length) {
      OT.core.toast('Nothing to uninstall', 'Select an installed app to remove it.', 'info');
      return;
    }
    openReview(plan, 'uninstall');
  }

  function commitChanges(items, counts, snapshot) {
    items.forEach(({ app, action }) => {
      if (action === 'install') {
        app.installed = true;
        app.current = app.latest;
      } else if (action === 'update') {
        app.current = app.latest;
      } else if (action === 'remove') {
        app.installed = false;
        app.current = null;
      }
    });
    const parts = [];
    if (counts.install) parts.push(`${counts.install} installed`);
    if (counts.update) parts.push(`${counts.update} updated`);
    if (counts.remove) parts.push(`${counts.remove} removed`);
    state.apps.selected = [];
    state.apps.lastChecked = 'Just now';
    pendingReview = null;
    if (OT.addHistory) {
      OT.addHistory({
        icon: 'package', tone: 'mint', title: 'App changes applied',
        detail: `${parts.join(' · ')} · Signed sources only`,
        status: 'Applied', undoable: true, kind: 'apps', snapshot
      });
    }
    OT.core.closeModal();
    paint();
    OT.core.toast('App changes applied', `${parts.join(' · ')}. Undo is available in Activity.`, 'checkCircle');
  }

  function applyChanges() {
    if (applyTimer || !pendingReview) return;
    const { items, counts } = pendingReview;
    const snapshot = {
      type: 'apps',
      apps: items.map(({ app }) => ({ id: app.id, installed: app.installed, current: app.current }))
    };
    const body = document.querySelector('.modal-body');
    const footer = document.querySelector('.modal-footer');
    const closeButton = document.querySelector('.modal-close');
    if (!body || !footer) {
      if (OT.backend && OT.backend.ready) {
        applyChangesLive(items, counts, snapshot, null);
      } else {
        commitChanges(items, counts, snapshot);
      }
      return;
    }
    const progress = document.createElement('div');
    progress.className = 'update-progress is-active apps-apply-progress';
    progress.innerHTML = `<div class="update-progress-track"><span data-apps-bar></span></div>
      <div class="update-progress-label"><span data-apps-status>Preparing winget…</span><span data-apps-percent>0%</span></div>`;
    body.appendChild(progress);
    if (closeButton) closeButton.disabled = true;
    footer.innerHTML = `<span class="review-footer-hint">${icon('shield')} Signed vendor sources</span>
      <div class="modal-footer-actions"><button class="btn btn-primary" disabled>Applying…</button></div>`;
    if (OT.backend && OT.backend.ready) {
      applyChangesLive(items, counts, snapshot, progress);
      return;
    }
    const bar = progress.querySelector('[data-apps-bar]');
    const percent = progress.querySelector('[data-apps-percent]');
    const status = progress.querySelector('[data-apps-status]');
    const verbs = { install: 'Installing', update: 'Updating', remove: 'Removing' };
    let value = 0;
    applyTimer = window.setInterval(() => {
      value = Math.min(100, value + 5 + Math.round(Math.random() * 8));
      const current = items[Math.min(items.length - 1, Math.floor((value / 100) * items.length))];
      if (bar) bar.style.width = `${value}%`;
      if (percent) percent.textContent = `${value}%`;
      if (status) {
        status.textContent = value < 12
          ? 'Preparing winget…'
          : `${verbs[current.action]} ${current.app.name}…`;
      }
      if (value >= 100) {
        window.clearInterval(applyTimer);
        applyTimer = null;
        window.setTimeout(() => commitChanges(items, counts, snapshot), 420);
      }
    }, 90);
  }

  async function applyChangesLive(items, counts, snapshot, progress) {
    const bar = progress ? progress.querySelector('[data-apps-bar]') : null;
    const percent = progress ? progress.querySelector('[data-apps-percent]') : null;
    const status = progress ? progress.querySelector('[data-apps-status]') : null;
    const setProgress = (value, label) => {
      if (bar) bar.style.width = `${Math.max(0, Math.min(100, value))}%`;
      if (percent) percent.textContent = `${Math.round(Math.max(0, Math.min(100, value)))}%`;
      if (status && label) status.textContent = label;
    };
    setProgress(3, 'Starting winget…');
    try {
      const job = await OT.backend.install(
        items.map(({ app, action }) => ({ id: app.id, action })),
        (update) => {
          const list = (update && update.lines) || [];
          const last = list.length ? list[list.length - 1] : '';
          const done = (update && update.completed) || 0;
          const total = (update && update.total) || items.length;
          const value = total ? Math.min(96, (done / total) * 100) : 10;
          const label = last
            ? String(last).slice(0, 110)
            : update && update.current
              ? `Working on ${update.current}…`
              : 'Installing with winget…';
          setProgress(value, label);
        }
      );
      const results = (job && job.results) || [];
      const ok = results.filter((item) => item.ok);
      const failed = results.filter((item) => !item.ok);
      items.forEach(({ app, action }) => {
        const result = results.find((item) => item.id === app.id);
        if (!result || !result.ok) return;
        if (action === 'remove') {
          app.installed = false;
          app.current = null;
        } else {
          app.installed = true;
          app.current = app.latest;
        }
      });
      const parts = [];
      if (counts.install) parts.push(`${counts.install} installed`);
      if (counts.update) parts.push(`${counts.update} updated`);
      if (counts.remove) parts.push(`${counts.remove} removed`);
      state.apps.selected = [];
      state.apps.lastChecked = 'Just now';
      pendingReview = null;
      if (ok.length && OT.addHistory) {
        OT.addHistory({
          icon: 'package', tone: 'mint', title: 'App changes applied',
          detail: `${plural(ok.length, 'app')} changed with winget${failed.length ? ` · ${failed.length} failed` : ''}`,
          status: 'Applied', undoable: false, kind: 'apps', snapshot
        });
      }
      applyTimer = null;
      OT.core.closeModal();
      paint();
      if (ok.length) {
        OT.core.toast('App changes applied', `${plural(ok.length, 'app')} changed with winget${failed.length ? `. ${failed.length} failed — ${failed[0].message || 'see the server window.'}` : '.'}`, failed.length ? 'warning' : 'checkCircle');
      } else {
        OT.core.toast('Nothing was installed', failed.length ? (failed[0].message || 'winget could not complete the request.') : 'winget did not report a result.', 'warning');
      }
    } catch (error) {
      applyTimer = null;
      OT.core.closeModal();
      paint();
      OT.core.toast('winget failed', error && error.message ? error.message : 'The local server did not respond.', 'warning');
    }
  }

  /* Events --------------------------------------------------- */
  document.addEventListener('input', (event) => {
    const input = event.target.closest('[data-app-search]');
    if (!input) return;
    state.apps.query = input.value;
    if (input.value) state.apps.collapsed = [];
    if (input.value && state.apps.filter !== 'All') {
      state.apps.filter = 'All';
      document.querySelectorAll('[data-action="apps-filter"]').forEach((tab) => {
        const active = tab.dataset.filter === 'All';
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });
    }
    const clear = document.querySelector('[data-action="apps-clear-query"]');
    if (clear) clear.hidden = !input.value;
    const results = document.getElementById('apps-results');
    if (results) results.innerHTML = resultsMarkup();
    updateShownCount();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !event.target.closest('[data-app-search]')) return;
    if (state.apps.query) {
      event.preventDefault();
      clearQuery();
    }
  });

  /* Keep the review open while a change is being applied. */
  document.addEventListener('click', (event) => {
    if (!applyTimer) return;
    const backdrop = event.target.closest('[data-modal-backdrop]');
    if (backdrop && event.target === backdrop) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
  document.addEventListener('keydown', (event) => {
    if (applyTimer && event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  /* Live winget state ---------------------------------------- */
  let syncedInstalled = false;
  async function syncInstalledApps() {
    if (syncedInstalled || !(OT.backend && OT.backend.ready)) return;
    syncedInstalled = true;
    try {
      const list = await OT.backend.refreshApps();
      if (list && state.page === 'apps') paint();
    } catch (error) {
      syncedInstalled = false;
    }
  }
  document.addEventListener('ot:backend-ready', () => {
    if (state.page === 'apps') paint();
    window.setTimeout(syncInstalledApps, 500);
  });

  OT.apps = {
    toggleApp, toggleCategory, collapseAll, expandAll, clearSelection, setFilter,
    showInstalled, resetView, clearQuery, updateAll, checkUpdates, reviewInstall,
    reviewUninstall, applyChanges
  };
})();
