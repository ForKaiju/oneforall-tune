/* OneForAll Tune prototype — BIOS, cleanup, customization, activity and settings. */
(function () {
  const OT = window.OT;
  const data = OT.data;
  const esc = OT.esc;
  const icon = OT.icon;
  const state = OT.state;
  const H = OT.pageHelpers;
  const infoDot = H.infoDot;
  OT.pages = OT.pages || {};

  /* BIOS --------------------------------------------------- */
  OT.pages.bios = function () {
    const count = H.countDiffs(state.bios, state.biosApplied);
    const rows = OT.biosSettings.map((setting) => {
      const current = state.biosApplied[setting.key];
      const proposed = state.bios[setting.key];
      const changed = current !== proposed;
      if (setting.locked) {
        return `<div class="setting-row bios-row is-locked">
          <div class="setting-copy">
            <div class="setting-title-row"><span class="setting-title">${esc(setting.name)}</span>${infoDot(setting.name, setting.desc)}<span class="group-pill">${esc(setting.group)}</span><span class="locked-chip">${icon('lock')} ${esc(setting.support)}</span></div>
          </div>
          <div class="setting-control"><span class="locked-chip">${esc(current)} · managed by Windows</span></div>
        </div>`;
      }
      return `<div class="setting-row bios-row ${setting.advanced ? 'is-advanced-row' : ''}">
        <div class="setting-copy">
          <div class="setting-title-row"><span class="setting-title">${esc(setting.name)}</span>${infoDot(setting.name, setting.desc)}<span class="group-pill">${esc(setting.group)}</span>${changed ? '<span class="pill warning" style="font-size:6.5px;min-height:16px">Pending restart</span>' : ''}</div>
          ${setting.restart ? `<span class="restart-note">${icon('refresh')} Restart required</span>` : ''}
        </div>
        <div class="setting-control">
          <span class="pill neutral">Current: ${esc(current)}</span>
          <span class="bios-arrow">${icon('arrowRight')}</span>
          <div class="bios-proposed">
            <span class="bios-proposed-label">Proposed</span>
            <select class="select" data-kind="bios" data-bios-key="${setting.key}" aria-label="Proposed ${esc(setting.name)}">
              ${setting.options.map((option) => `<option value="${esc(option)}" ${option === proposed ? 'selected' : ''}>${esc(option)}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>`;
    }).join('');
    return `${H.pageHeader({
      title: 'BIOS settings',
      actions: `<button class="btn btn-secondary" data-action="bios-recovery">${icon('shield')} Recovery guide</button>
        <button class="btn btn-ghost" data-page="history">${icon('history')} View history</button>`
    })}
    <div class="bios-banner">
      ${icon('warning')}
      <div class="bios-banner-copy"><strong>Firmware behavior varies by motherboard.</strong><p>Not every BIOS setting is exposed safely. Only settings with a verified write path are editable here. A restart is required when you apply a change.</p></div>
      <span class="pill neutral">SCEWIN detected</span>
    </div>
    <div class="tuning-layout">
      <div class="tuning-main">
        ${H.systemCard('bios', 'ASUS ROG STRIX B650E-F GAMING WIFI', 'BIOS 2611 · AMI UEFI · Secure Boot on · AM5', ['SCEWIN 1.0.2', 'TPM 2.0', 'Resizable BAR ready'], 'ACCESS', 'Read verified', 'Compatible')}
        <section class="settings-panel">
          <div class="settings-panel-head">
            <div><span class="panel-kicker">Verified BIOS settings</span><h3>Exposed controls</h3><p>Current values were read from your board. Proposed values are not written until you confirm.</p></div>
            <span class="pill success">${icon('shield')} Support verified</span>
          </div>
          <div class="settings-group-label">${icon('sliders')} Graphics & CPU <span class="badge">4 editable</span></div>
          ${rows}
          ${H.advancedHint(2)}
          <div class="settings-footer-note">${icon('info')} BIOS updates can reset settings. OneForAll Tune checks your board version before it writes anything. <button class="text-link" data-action="bios-recovery">Read the recovery guide ${icon('arrowRight')}</button></div>
        </section>
      </div>
      <aside class="tuning-side">
        <div class="bios-callout">
          <span class="bios-callout-icon">${icon('monitor')}</span>
          <div><strong>AMI SCEWIN is ready</strong><p>Verified against BIOS 2611</p></div>
          <span class="pill success">Connected</span>
        </div>
        <div class="side-panel">
          <div class="side-panel-head"><h3>What happens next</h3>${icon('arrowRight')}</div>
          <div class="timeline-mini">
            <div class="timeline-mini-item"><strong>Review every difference</strong><span>Nothing is written in the background.</span></div>
            <div class="timeline-mini-item"><strong>Save current values</strong><span>A local snapshot keeps the previous firmware state.</span></div>
            <div class="timeline-mini-item"><strong>Restart to apply</strong><span>Some boards ask for confirmation in BIOS.</span></div>
            <div class="timeline-mini-item"><strong>Recovery stays available</strong><span>Revert supported values from Activity.</span></div>
          </div>
        </div>
        <div class="side-panel">
          <div class="side-panel-head"><h3>Board checks</h3>${icon('checkCircle')}</div>
          <div class="compat-grid">
            <div class="compat-item"><span>Board</span><strong>B650E-F</strong></div>
            <div class="compat-item"><span>Firmware</span><strong>2611</strong></div>
            <div class="compat-item"><span>Secure Boot</span><strong>Enabled</strong></div>
            <div class="compat-item"><span>Write access</span><strong>Verified</strong></div>
          </div>
          <div class="side-divider"></div>
          <div class="safety-list">
            <div class="safety-item">${icon('lock')}<div><strong>Read-only by default</strong><span>Experimental options are not exposed.</span></div></div>
            <div class="safety-item">${icon('warning')}<div><strong>Unexpected boot behavior?</strong><span>Clear CMOS and restore defaults.</span></div></div>
          </div>
        </div>
      </aside>
    </div>
    ${H.dockMarkup('bios', count, 'reset-bios')}`;
  };

  /* Cleanup ------------------------------------------------ */
  const cleanupFilters = [
    { value: 'Recommended', label: 'Recommended' },
    { value: 'Apps', label: 'Apps' },
    { value: 'Startup', label: 'Startup' },
    { value: 'Background', label: 'Background' },
    { value: 'Privacy', label: 'Privacy' },
    { value: 'Features', label: 'Features' }
  ];

  function cleanupMatches(item, filter) {
    if (filter === 'Recommended') return item.recommended;
    if (filter === 'Apps') return item.category === 'Preinstalled apps';
    if (filter === 'Startup') return item.category === 'Startup apps';
    if (filter === 'Background') return item.category === 'Background activity';
    if (filter === 'Privacy') return item.category === 'Privacy';
    if (filter === 'Features') return item.category === 'Windows features';
    return true;
  }

  function cleanupRow(item) {
    const checked = state.cleanup.selected.includes(item.id);
    return `<div class="cleanup-row" data-action="toggle-cleanup" data-id="${item.id}" role="checkbox" aria-checked="${checked}" tabindex="0">
      <span class="cleanup-check ${checked ? 'is-checked' : ''}">${icon('check')}</span>
      <span class="cleanup-app-icon tone-${item.tone}">${icon(item.icon)}</span>
      <div class="cleanup-copy">
        <div class="cleanup-name-row"><span class="cleanup-name">${esc(item.name)}</span>${infoDot(item.name, item.desc)}${item.recommended ? `<span class="pill success" style="font-size:6px;min-height:15px;padding:0 5px">Recommended</span>` : ''}</div>
        <div class="cleanup-badges">
          <span class="cleanup-badge">${icon(item.reversible ? 'rotate' : 'lock')} ${item.reversible ? 'Restorable' : 'Not reversible'}</span>
          ${item.risk ? `<span class="cleanup-badge warn">${icon('warning')} ${esc(item.risk)}</span>` : ''}
        </div>
      </div>
      <span class="cleanup-size">${esc(item.size)}</span>
    </div>`;
  }

  OT.pages.cleanup = function () {
    const selected = new Set(state.cleanup.selected);
    const total = data.cleanupItems.length;
    const filter = state.cleanup.filter;
    const filtered = data.cleanupItems.filter((item) => cleanupMatches(item, filter));
    const categoryOrder = ['Preinstalled apps', 'Startup apps', 'Background activity', 'Privacy', 'Windows features'];
    const grouped = categoryOrder.map((category) => ({ category, items: filtered.filter((item) => item.category === category) })).filter((group) => group.items.length);
    const count = selected.size;
    const progress = total ? Math.round((count / total) * 100) : 0;
    const selectedByCategory = categoryOrder.map((category) => ({
      category,
      count: data.cleanupItems.filter((item) => item.category === category && selected.has(item.id)).length
    })).filter((entry) => entry.count);
    return `${H.pageHeader({
      title: 'Windows cleanup',
      actions: `<button class="btn btn-secondary" data-action="cleanup-select-recommended">${icon('sparkles')} Use recommended set</button>
        <button class="btn btn-ghost" data-page="history">${icon('history')} Change history</button>`
    })}
    <div class="cleanup-layout">
      <div class="cleanup-main">
        <div class="cleanup-toolbar">
          <div class="filter-tabs">
            ${cleanupFilters.map((entry) => {
              const itemCount = data.cleanupItems.filter((item) => cleanupMatches(item, entry.value)).length;
              return `<button class="filter-tab ${filter === entry.value ? 'is-active' : ''}" data-action="cleanup-filter" data-filter="${entry.value}">${entry.label}<span class="profiles-count" style="margin-left:5px">${entryCountLabel(entry, itemCount)}</span></button>`;
            }).join('')}
          </div>
        </div>
        <div class="cleanup-list">
          ${grouped.length ? grouped.map((group) => `<div class="cleanup-group-label">${esc(group.category)}<span class="count">${group.items.length} items</span></div>${group.items.map(cleanupRow).join('')}`).join('') : `<div class="empty-state">Nothing in this view. Choose another category.</div>`}
        </div>
      </div>
      <aside class="cleanup-side">
        <div class="cleanup-summary">
          <div class="cleanup-summary-head"><h3>Your cleanup</h3>${icon('sparkles')}</div>
          <div class="cleanup-count"><strong>${count}</strong><span>of ${total} selected</span></div>
          <p>Apps, startup entries, and privacy preferences included in this pass.</p>
          <div class="cleanup-summary-progress"><span style="width:${progress}%"></span></div>
          <div class="cleanup-breakdown">
            ${selectedByCategory.length ? selectedByCategory.map((entry) => `<div class="cleanup-breakdown-row"><span>${esc(entry.category.replace(' apps', ''))}</span><strong>${entry.count}</strong></div>`).join('') : `<div class="cleanup-breakdown-row"><span>Nothing selected yet</span><strong>0</strong></div>`}
          </div>
          <div class="restore-option">
            <button class="switch ${state.cleanup.restorePoint ? 'is-on' : ''}" data-action="toggle-cleanup-restore" role="switch" aria-checked="${state.cleanup.restorePoint}" aria-label="Create restore point"></button>
            <div><strong>Create a restore point</strong><span>Recommended · saved locally before changes.</span></div>
          </div>
          <button class="btn btn-primary" data-action="preview-cleanup" ${count ? '' : 'disabled'}>Preview cleanup ${icon('arrowRight')}</button>
          <button class="btn btn-ghost btn-sm cleanup-cancel" data-action="clear-cleanup" ${count ? '' : 'disabled'}>Clear selection</button>
          <div class="cleanup-footer-hint">${icon('lock')} Every item is reversible where supported</div>
        </div>
      </aside>
    </div>`;
  };

  function entryCountLabel(entry, count) {
    return count;
  }

  /* Customization ------------------------------------------ */
  const accentMap = {
    lime: '#d4f56a',
    sky: '#7fc4f5',
    coral: '#ff8469',
    lavender: '#b49bff',
    amber: '#f4c65a'
  };

  function customToggle(path, title, description, value) {
    return `<div class="custom-row">
      <div class="custom-row-copy"><div class="row-title"><h4>${esc(title)}</h4>${infoDot(title, description)}</div></div>
      <div class="custom-row-control"><button class="switch ${value ? 'is-on' : ''}" data-kind="bool" data-path="${path}" role="switch" aria-checked="${value}" aria-label="${esc(title)}"></button></div>
    </div>`;
  }

  function customChoice(path, title, description, options, value) {
    return `<div class="custom-row">
      <div class="custom-row-copy"><div class="row-title"><h4>${esc(title)}</h4>${infoDot(title, description)}</div></div>
      <div class="custom-row-control"><div class="segmented">${options.map((option) => `<button class="${option === value ? 'is-active' : ''}" data-kind="choice" data-path="${path}" data-value="${esc(option)}">${esc(option)}</button>`).join('')}</div></div>
    </div>`;
  }

  function miniDesktop() {
    const c = state.customize;
    const accent = accentMap[c.accent] || accentMap.lime;
    const themeClass = c.theme === 'Light' ? 'theme-light' : '';
    const alignClass = c.taskbarAlign === 'Left' ? 'align-left' : '';
    const widgetHidden = !c.showWidgets ? 'style="display:none"' : '';
    const extension = c.fileExtensions ? '<span class="file-ext">.blend</span>' : '';
    const hiddenFile = c.hiddenFiles ? `<div class="mini-file"><span class="mini-doc"></span>desktop.ini</div>` : '';
    const compactRows = c.compactView ? 'style="padding:2px 2px"' : '';
    const transparency = c.transparency ? '' : 'style="--mini-panel: rgba(21,35,27,.97);--mini-panel-2: rgba(255,255,255,.08)"';
    const notifications = c.notificationBanners ? `<div style="position:absolute;right:8%;bottom:24%;width:28%;height:12%;border-radius:4px;background:var(--mini-panel);border:1px solid var(--mini-panel-2);z-index:2"></div>` : '';
    const searchIcon = c.showSearch ? '<span class="mini-task-icon" style="border:1px solid var(--mini-text);border-radius:50%;background:transparent;opacity:.55"></span>' : '';
    return `<div class="mini-desktop ${themeClass}" style="--mini-accent:${accent}" ${transparency}>
      <span class="mini-glow-orb"></span>
      <div class="mini-window">
        <div class="mini-titlebar"><span></span><span></span><span></span></div>
        <div class="mini-window-body">
          <div class="mini-sidebar"><i></i><i></i><i></i><i></i><i></i></div>
          <div class="mini-files">
            <div class="mini-file" ${compactRows}><span class="mini-folder"></span>Projects</div>
            <div class="mini-file is-warm" ${compactRows}><span class="mini-doc"></span>render_final${extension}</div>
            <div class="mini-file" ${compactRows}><span class="mini-doc"></span>lighting_pass${extension}</div>
            <div class="mini-file-bar"></div>
            ${hiddenFile}
          </div>
        </div>
      </div>
      <div class="mini-widgets" ${widgetHidden}>
        <div class="mini-widget-title">SYSTEM</div>
        <div class="mini-widget-line accent"></div>
        <div class="mini-widget-line" style="width:82%"></div>
        <div class="mini-widget-spark"></div>
      </div>
      ${notifications}
      <div class="mini-taskbar ${alignClass}">
        <span class="mini-start"></span>
        ${searchIcon}
        <span class="mini-task-icon active"></span>
        <span class="mini-task-icon"></span>
        <span class="mini-task-icon"></span>
        <span class="mini-task-divider"></span>
        <span class="mini-tray"><i></i> 09:42</span>
      </div>
    </div>`;
  }

  OT.pages.customize = function () {
    const count = H.countDiffs(state.customize, state.customizeApplied);
    const c = state.customize;
    return `${H.pageHeader({
      title: 'Customization',
      actions: `<button class="btn btn-secondary" data-action="restore-defaults-customize">${icon('rotate')} Restore Windows defaults</button>`
    })}
    <div class="customize-layout">
      <div class="customize-main">
        <section class="custom-group">
          <div class="custom-group-head"><span class="custom-group-icon">${icon('palette')}</span><h3>Appearance</h3></div>
          ${customChoice('customize.theme', 'Windows mode', 'Switch the app preview and supported Windows appearance preferences.', ['Light', 'Dark'], c.theme)}
          <div class="custom-row">
            <div class="custom-row-copy"><div class="row-title"><h4>Accent color</h4>${infoDot('Accent color', 'Used across supported Windows surfaces and the preview.')}</div></div>
            <div class="custom-row-control"><div class="accent-swatches">${Object.keys(accentMap).map((name) => `<button class="accent-swatch ${c.accent === name ? 'is-active' : ''}" style="--swatch:${accentMap[name]}" data-action="set-accent" data-accent="${name}" aria-label="${name} accent" aria-pressed="${c.accent === name}"></button>`).join('')}</div></div>
          </div>
          ${customToggle('customize.transparency', 'Window transparency', 'Keep acrylic and transparency effects where Windows supports them.', c.transparency)}
        </section>
        <section class="custom-group">
          <div class="custom-group-head"><span class="custom-group-icon">${icon('monitor')}</span><h3>Taskbar & Start</h3></div>
          ${customChoice('customize.taskbarAlign', 'Taskbar alignment', 'Choose how app icons line up on the taskbar.', ['Left', 'Center'], c.taskbarAlign)}
          ${customToggle('customize.showSearch', 'Show search on taskbar', 'Keep the Windows search affordance visible in the taskbar.', c.showSearch)}
          ${customToggle('customize.showWidgets', 'Widgets panel', 'Allow the widgets surface in the taskbar. Off removes the entry point.', c.showWidgets)}
        </section>
        <section class="custom-group">
          <div class="custom-group-head"><span class="custom-group-icon">${icon('folder')}</span><h3>File Explorer</h3></div>
          ${customToggle('customize.fileExtensions', 'Show file extensions', 'Display extensions for known file types, like .blend or .exe.', c.fileExtensions)}
          ${customToggle('customize.hiddenFiles', 'Show hidden files', 'Reveal hidden system and configuration files in Explorer.', c.hiddenFiles)}
          ${customToggle('customize.compactView', 'Compact Explorer spacing', 'Fit more files on screen with tighter row spacing.', c.compactView)}
        </section>
        <section class="custom-group">
          <div class="custom-group-head"><span class="custom-group-icon">${icon('bell')}</span><h3>Notifications & effects</h3></div>
          ${customToggle('customize.notificationBanners', 'Show notification banners', 'Keep app banners visible while you work.', c.notificationBanners)}
          ${customToggle('customize.suggestions', 'Tips & suggestions', 'Allow Windows to suggest apps and features in the interface.', c.suggestions)}
          ${customToggle('customize.animations', 'Interface animations', 'Keep smooth transitions. Turn off if you prefer instant changes.', c.animations)}
        </section>
      </div>
      <aside class="customize-side">
        <div class="preview-panel">
          <div class="preview-panel-head"><div><h3>Live preview</h3><p>Not a system change until applied</p></div><span class="live-tag">Preview</span></div>
          ${miniDesktop()}
          <div class="mini-desktop-footer"><span>${c.theme} mode · ${c.taskbarAlign.toLowerCase()}-aligned taskbar</span><span>1920 × 1080</span></div>
          <div class="preview-actions"><span class="inline-note">${icon('shield')} Reversible</span><span class="inline-note">${icon('info')} Preview only</span></div>
        </div>
        <div class="side-panel">
          <div class="side-panel-head"><h3>What’s safe to change?</h3>${icon('shield')}</div>
          <div class="safety-list">
            <div class="safety-item">${icon('checkCircle')}<div><strong>Interface preferences</strong><span>All changes on this page can be reverted.</span></div></div>
            <div class="safety-item">${icon('info')}<div><strong>Some options need Explorer to refresh</strong><span>You may see a brief flash when applied.</span></div></div>
          </div>
          <div class="side-divider"></div>
          <button class="side-link" data-action="customize-preview-info">How previews work ${icon('arrowRight')}</button>
        </div>
      </aside>
    </div>
    ${H.dockMarkup('customize', count, 'reset-customize')}`;
  };

  /* Activity & recovery ------------------------------------ */
  OT.pages.history = function () {
    const undoableCount = state.history.filter((item) => item.undoable && item.status !== 'Reverted').length;
    const latest = state.history[0];
    const latestTime = latest ? latest.time.replace(/^Today,\s*/, '') : '—';
    const latestLabel = latest && latest.time.startsWith('Today') ? 'Last change today' : 'Last change';
    const latestProfile = state.history.find((item) => item.kind === 'profile');
    const restoreLabel = latestProfile ? `Before ${latestProfile.title.replace(/ applied$/, '')}` : 'Before Everyday Balance';
    return `${H.pageHeader({
      title: 'Activity & recovery',
      actions: `<button class="btn btn-secondary" data-action="export-log">${icon('download')} Export log</button>
        <button class="btn btn-primary" data-action="create-restore-point">${icon('shield')} Create restore point</button>`
    })}
    <div class="history-summary-grid">
      <div class="history-stat"><span class="history-stat-icon tone-lime">${icon('clock')}</span><div class="history-stat-copy"><strong>${esc(latestTime)}</strong><span>${esc(latestLabel)}</span></div></div>
      <div class="history-stat"><span class="history-stat-icon tone-sky">${icon('layers')}</span><div class="history-stat-copy"><strong>${state.history.length}</strong><span>Recorded actions · ${undoableCount} undoable</span></div></div>
      <div class="history-stat"><span class="history-stat-icon tone-peach">${icon('shield')}</span><div class="history-stat-copy"><strong class="status-ok">Protected</strong><span>Restore point available</span></div></div>
    </div>
    <div class="history-layout">
      <div class="history-panel">
        <div class="history-panel-head"><h3>Change history</h3><span class="pill neutral">${state.history.length} events</span></div>
        <div class="history-list">
          ${state.history.map((item) => `<div class="history-row ${item.status === 'Reverted' ? 'is-undone' : ''}">
            <span class="history-row-marker tone-${item.tone || 'lime'}">${icon(item.icon || 'check')}</span>
            <div class="history-row-copy">
              <div class="history-row-top"><strong>${esc(item.title)}</strong><span class="pill ${item.status === 'Reverted' ? 'neutral' : item.status === 'Pending restart' ? 'warning' : 'success'}" style="font-size:6.5px;min-height:16px">${esc(item.status)}</span></div>
              <p>${esc(item.detail)}</p>
              <div class="history-row-meta"><span>${esc(item.time)}</span><span class="dot-sep"></span><span>${item.kind === 'profile' ? 'Profile' : item.kind === 'cleanup' ? 'Windows cleanup' : item.kind === 'bios' ? 'BIOS' : item.kind === 'customize' ? 'Customization' : item.kind === 'cpu' ? 'CPU' : item.kind === 'gpu' ? 'GPU' : item.kind === 'drivers' ? 'Driver updates' : item.kind === 'apps' ? 'Applications' : 'System'}</span></div>
            </div>
            <div class="history-row-actions">
              ${item.undoable && item.status !== 'Reverted' ? `<button class="btn btn-secondary" data-action="undo-history" data-id="${item.id}">${icon('rotate')}<span>Undo</span></button>` : `<span class="pill neutral" style="font-size:6.5px">${item.status === 'Reverted' ? 'Reverted' : 'Reference'}</span>`}
            </div>
          </div>`).join('')}
        </div>
      </div>
      <aside class="history-side">
        <div class="history-safety">
          <span class="shield-big">${icon('shield')}</span>
          <h3>Roll back with confidence</h3>
          <p>OneForAll Tune keeps before-and-after values for supported changes. Undo the last change whenever you need a clean slate.</p>
          <button class="btn btn-lime btn-sm" data-action="undo-last" ${undoableCount ? '' : 'disabled'}>Restore last change ${icon('rotate')}</button>
        </div>
        <div class="snapshot-card">
          <h3>Latest restore point</h3>
          <div class="snapshot-info"><span class="snapshot-dot"></span><span>${esc(restoreLabel)}</span><strong>${esc(latestProfile ? latestProfile.time : 'Today, 09:42')}</strong></div>
          <div class="snapshot-info"><span class="snapshot-dot" style="background:var(--line-strong)"></span><span>Windows configuration</span><strong>Yesterday, 21:16</strong></div>
          <div class="snapshot-info"><span class="snapshot-dot" style="background:var(--line-strong)"></span><span>BIOS values</span><strong>3 days ago</strong></div>
          <div class="side-divider"></div>
          <button class="side-link" data-action="restore-point-guide">How recovery works ${icon('arrowRight')}</button>
        </div>
        <div class="side-panel">
          <div class="side-panel-head"><h3>Recovery guide</h3>${icon('info')}</div>
          <p class="panel-copy">PC won’t boot after a BIOS change? Clear CMOS and restore optimized defaults. OneForAll Tune never hides that step.</p>
          <div class="side-divider"></div>
          <button class="side-link" data-action="bios-recovery">Open BIOS recovery guide ${icon('arrowRight')}</button>
        </div>
      </aside>
    </div>`;
  };

  /* Settings ----------------------------------------------- */
  function settingsRowToggle(path, title, description, value, disabled) {
    return `<div class="settings-row">
      <div class="settings-row-copy"><div class="row-title"><strong>${esc(title)}</strong>${infoDot(title, description)}</div></div>
      <div class="settings-row-control"><button class="switch ${value ? 'is-on' : ''}" data-kind="bool" data-path="${path}" role="switch" aria-checked="${value}" aria-label="${esc(title)}" ${disabled ? 'disabled' : ''}></button></div>
    </div>`;
  }

  OT.pages.settings = function () {
    const p = state.personalization;
    const updateMode = state.settings.updateMode;
    return `${H.pageHeader({
      title: 'Settings',
      actions: `<button class="btn btn-secondary" data-action="check-updates">${icon('refresh')} Check for updates</button>`
    })}
    <div class="settings-overview">
      <span class="settings-avatar">AR</span>
      <div class="settings-overview-copy">
        <strong>Alex Rivera · Personal workspace</strong>
      </div>
      <button class="btn btn-secondary btn-sm" data-action="continue-setup">${icon('sparkles')} Edit preferences</button>
    </div>
    <div class="settings-grid">
      <section class="settings-card">
        <div class="settings-card-head"><span class="settings-card-icon">${icon('download')}</span><div class="settings-card-head-copy"><h3>Updates</h3><p>Choose how OneForAll Tune keeps itself current.</p></div></div>
        <div class="update-options">
          ${data.updateModes.map((mode) => `<button class="update-option ${updateMode === mode.value ? 'is-selected' : ''}" data-action="set-update-mode" data-mode="${esc(mode.value)}">
            <span class="radio-mark"></span>
            <span class="update-option-copy"><strong>${esc(mode.title)}</strong><span>${esc(mode.desc)}</span></span>
          </button>`).join('')}
        </div>
        <div class="settings-row">
          <div class="settings-row-copy"><div class="row-title"><strong>Check automatically</strong>${infoDot('Check automatically', 'Look for releases in the background without downloading them.')}</div></div>
          <div class="settings-row-control"><button class="switch ${state.settings.autoCheck ? 'is-on' : ''}" data-kind="bool" data-path="settings.autoCheck" role="switch" aria-checked="${state.settings.autoCheck}" aria-label="Check automatically" ${state.settings.updateMode === 'Manual checks' ? 'disabled' : ''}></button></div>
        </div>
        <div class="settings-row">
          <div class="settings-row-copy"><div class="row-title"><strong>Beta channel</strong>${infoDot('Beta channel', 'Try preview builds with larger tuning experiments labeled clearly.')}</div></div>
          <div class="settings-row-control"><span class="pill warning">Experimental</span><button class="switch ${state.settings.betaChannel ? 'is-on' : ''}" data-kind="bool" data-path="settings.betaChannel" role="switch" aria-checked="${state.settings.betaChannel}" aria-label="Beta channel"></button></div>
        </div>
        <div class="settings-card-foot">
          <span class="inline-note">${icon(state.updateAvailable ? 'sparkles' : 'checkCircle')} ${OT.core.isUpdateAvailable() ? `v${OT.releaseNotes.version} available` : 'You’re on the latest version'}</span>
          <button class="text-link" data-page="updates">Open updates ${icon('arrowRight')}</button>
        </div>
      </section>

      <section class="settings-card">
        <div class="settings-card-head"><span class="settings-card-icon">${icon('palette')}</span><div class="settings-card-head-copy"><h3>Appearance</h3><p>Light, dark, or follow Windows. Changes apply instantly.</p></div></div>
        <div class="settings-card-body">
          <div class="settings-row">
            <div class="settings-row-copy"><div class="row-title"><strong>Theme</strong>${infoDot('Theme', 'Use a light canvas, a dark workspace, or match Windows.')}</div></div>
            <div class="settings-row-control"><div class="choice-row">
              ${['Light', 'Dark', 'System'].map((theme) => `<button class="${(state.settings.theme || 'Dark') === theme ? 'is-active' : ''}" data-kind="choice" data-path="settings.theme" data-value="${theme}">${theme}</button>`).join('')}
            </div></div>
          </div>
          ${settingsRowToggle('settings.reducedMotion', 'Reduce motion', 'Turn down page and panel animations while keeping the layout intact.', state.settings.reducedMotion)}
          ${settingsRowToggle('settings.compactMode', 'Compact layout', 'Fit more rows on screen with tighter spacing on smaller windows.', state.settings.compactMode)}
        </div>
        <div class="settings-card-foot"><span class="inline-note">${icon('eye')} ${OT.core.resolvedTheme ? (OT.core.resolvedTheme() === 'dark' ? 'Dark theme active' : 'Light theme active') : 'Theme applies instantly'}</span><button class="text-link" data-action="toggle-theme">Switch theme ${icon('arrowRight')}</button></div>
      </section>

      <section class="settings-card">
        <div class="settings-card-head"><span class="settings-card-icon">${icon('sliders')}</span><div class="settings-card-head-copy"><h3>Advanced controls</h3><p>Deeper options for offsets, voltages, and firmware.</p></div></div>
        <div class="settings-card-body">
          <div class="settings-row">
            <div class="settings-row-copy"><div class="row-title"><strong>Show advanced settings</strong>${infoDot('Show advanced settings', 'Reveal experimental and lower-level rows inside Tweaks. Everything still requires review before it applies.')}</div></div>
            <div class="settings-row-control"><button class="switch ${state.settings.advanced ? 'is-on' : ''}" data-action="toggle-advanced" role="switch" aria-checked="${Boolean(state.settings.advanced)}" aria-label="Show advanced settings"></button></div>
          </div>
        </div>
        <div class="settings-card-foot"><span class="inline-note">${icon(state.settings.advanced ? 'eye' : 'lock')} ${state.settings.advanced ? 'Advanced rows are visible' : 'Advanced rows are hidden'}</span><button class="text-link" data-page="tweaks">Open Tweaks ${icon('arrowRight')}</button></div>
      </section>

      <section class="settings-card">
        <div class="settings-card-head"><span class="settings-card-icon">${icon('shield')}</span><div class="settings-card-head-copy"><h3>Privacy & diagnostics</h3><p>Optional data that helps us improve compatibility.</p></div></div>
        <div class="settings-card-body">
          ${settingsRowToggle('settings.diagnostics', 'Share anonymous diagnostics', 'Send hardware compatibility and crash summaries. No app names, files, or personal data.', state.settings.diagnostics)}
          ${settingsRowToggle('settings.crashReports', 'Detailed crash reports', 'Include a technical trace when a tuning session fails. Only used if diagnostics is on.', state.settings.crashReports, !state.settings.diagnostics)}
        </div>
        <div class="banner" style="margin:0 16px 14px;border-radius:8px">
          ${icon('lock')}
          <div><strong>Off by default.</strong> You can change or turn this off at any time. OneForAll Tune never shares profile contents or system identifiers.</div>
        </div>
        <div class="settings-card-foot"><span class="inline-note">${icon('info')} Diagnostics are optional</span><button class="text-link" data-action="diagnostics-info">What’s shared? ${icon('arrowRight')}</button></div>
      </section>

      <section class="settings-card">
        <div class="settings-card-head"><span class="settings-card-icon">${icon('bell')}</span><div class="settings-card-head-copy"><h3>Alerts & notifications</h3><p>Stay informed without unnecessary interruptions.</p></div></div>
        <div class="settings-card-body">
          ${data.alerts.map((alert) => {
            const enabled = p.alerts.includes(alert.value);
            return `<div class="settings-row">
              <div class="settings-row-copy"><div class="row-title"><strong>${esc(alert.value)}</strong>${infoDot(alert.value, alert.desc)}</div></div>
              <div class="settings-row-control"><button class="switch ${enabled ? 'is-on' : ''}" data-action="toggle-alert" data-alert="${esc(alert.value)}" role="switch" aria-checked="${enabled}" aria-label="${esc(alert.value)} alerts"></button></div>
            </div>`;
          }).join('')}
        </div>
        <div class="settings-card-foot"><span class="inline-note">${icon('bell')} ${p.alerts.length} of ${data.alerts.length} alert types on</span><button class="text-link" data-action="continue-setup">More preferences ${icon('arrowRight')}</button></div>
      </section>

      <section class="settings-card">
        <div class="settings-card-head"><span class="settings-card-icon">${icon('rotate')}</span><div class="settings-card-head-copy"><h3>Recovery & data</h3><p>Keep your system easy to get back to.</p></div></div>
        <div class="settings-card-body">
          <div class="settings-row"><div class="settings-row-copy"><div class="row-title"><strong>Restore points</strong>${infoDot('Restore points', 'Saved before every tuning or cleanup session. Stored locally.')}</div></div><div class="settings-row-control"><span class="pill success">${icon('checkCircle')} On</span></div></div>
          <div class="settings-row"><div class="settings-row-copy"><div class="row-title"><strong>Change history</strong>${infoDot('Change history', 'Review and undo supported changes from the last 30 days.')}</div></div><div class="settings-row-control"><button class="btn btn-secondary btn-sm" data-page="history">Open history</button></div></div>
          <div class="settings-row"><div class="settings-row-copy"><div class="row-title"><strong>Reset personalization</strong>${infoDot('Reset personalization', 'Clear your setup answers and return the dashboard to defaults. Does not change system settings.')}</div></div><div class="settings-row-control"><button class="reset-link" data-action="reset-preferences">Reset</button></div></div>
        </div>
        <div class="settings-card-foot"><span class="inline-note">${icon('shield')} All supported changes are reversible</span><button class="text-link" data-action="create-restore-point">Save a snapshot ${icon('arrowRight')}</button></div>
      </section>

      <section class="about-card">
        <div class="about-brand">${OT.logo(30)}<strong>OneForAll Tune</strong><span>OPEN SOURCE</span></div>
        <div class="about-meta"><span>v${state.version}</span><span class="dot-sep"></span><span>MIT licensed</span><span class="dot-sep"></span><span>Windows 10/11</span></div>
        <div class="about-links">
          <button class="btn btn-secondary" data-action="open-repo">${icon('code')} View source</button>
          <button class="btn btn-ghost" data-action="open-contributing">${icon('external')} Contributing</button>
        </div>
      </section>

      <section class="settings-card">
        <div class="settings-card-head"><span class="settings-card-icon">${icon('download')}</span><div class="settings-card-head-copy"><h3>Install & data</h3><p>OneForAll Tune can be installed on another PC from a signed release.</p></div></div>
        <div class="settings-card-body">
          <div class="settings-row">
            <div class="settings-row-copy"><div class="row-title"><strong>Install from PowerShell</strong>${infoDot('Install from PowerShell', 'The same signed release as the desktop installer.')}</div>
              <div class="install-command"><code>${esc(OT.repo.install)}</code><button data-action="copy-install" aria-label="Copy install command">${icon('copy')}</button></div>
            </div>
          </div>
          <div class="settings-row">
            <div class="settings-row-copy"><div class="row-title"><strong>Remove OneForAll Tune</strong>${infoDot('Remove OneForAll Tune', 'Uninstall the app and optionally remove local profiles and restore snapshots.')}</div></div>
            <div class="settings-row-control"><button class="btn btn-secondary btn-sm" data-action="uninstall">Uninstall…</button></div>
          </div>
        </div>
        <div class="settings-card-foot"><span class="inline-note">${icon('shield')} Signed releases only</span><button class="text-link" data-action="release-notes">Release notes ${icon('arrowRight')}</button></div>
      </section>
    </div>`;
  };
})();
