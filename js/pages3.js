/* OneForAll Tune prototype — Tweaks hub and Updates. */
(function () {
  const OT = window.OT;
  const data = OT.data;
  const state = OT.state;
  const esc = OT.esc;
  const icon = OT.icon;
  const H = OT.pageHelpers;
  OT.pages = OT.pages || {};


  function tweakOn(item) {
    return Boolean(state.tweaks && state.tweaks[item.id]);
  }

  function tweakGroupEnabled(group) {
    return group.items.reduce((total, item) => {
      if (item.kind === 'choice') return total + (state.tweaks[item.id] !== 'Automatic' ? 1 : 0);
      return total + (tweakOn(item) ? 1 : 0);
    }, 0);
  }

  function tweakTip(item) {
    const parts = [item.desc];
    if (item.risk) parts.push(`Risky: ${item.risk}`);
    if (item.restart) parts.push('Needs a restart or sign-out to take effect.');
    return parts.join(' ');
  }

  function tweakMarker(item) {
    const open = (state.tweakNotes || []).includes(item.id);
    const risk = Boolean(item.risk);
    return `<button type="button" class="info-dot tweak-info ${risk ? 'is-risk' : ''}" data-action="toggle-tweak-note" data-note="${esc(item.id)}" aria-expanded="${open}" aria-controls="tweak-note-${esc(item.id)}" aria-label="${risk ? 'Risk details' : 'Details'} for ${esc(item.name)}" data-tip="${esc(tweakTip(item))}">${risk ? '!' : '?'}</button>`;
  }

  function tweakNote(item) {
    if (!(state.tweakNotes || []).includes(item.id)) return '';
    const risk = item.risk ? `<p class="tweak-note-risk"><strong>Risky:</strong> ${esc(item.risk)}</p>` : '';
    const restart = item.restart ? `<p class="tweak-note-meta">${icon('refresh')} Restart or sign out to finish.</p>` : '';
    return `<div class="tweak-note ${item.risk ? 'has-risk' : ''}" id="tweak-note-${esc(item.id)}" role="note">
      <p>${esc(item.desc)}</p>${risk}${restart}
    </div>`;
  }

  function tweakRow(item) {
    const restart = item.restart ? `<span class="tweak-restart" title="Restart or sign-out required" aria-label="Restart required">${icon('refresh')}</span>` : '';
    if (item.kind === 'choice') {
      const current = state.tweaks[item.id];
      return `<div class="tweak-item">
        <div class="tweak-row is-choice">
          <span class="tweak-check-spacer" aria-hidden="true"></span>
          <span class="tweak-label is-static">${esc(item.name)}</span>${tweakMarker(item)}
          <select class="tweak-select" data-tweak-choice="${esc(item.id)}" aria-label="${esc(item.name)}">
            ${item.options.map((option) => `<option value="${esc(option)}" ${current === option ? 'selected' : ''}>${esc(option)}</option>`).join('')}
          </select>
        </div>
        ${tweakNote(item)}
      </div>`;
    }
    const on = tweakOn(item);
    return `<div class="tweak-item">
      <div class="tweak-row ${on ? 'is-on' : ''}">
        <button type="button" class="tweak-check ${on ? 'is-on' : ''}" data-kind="bool" data-path="tweaks.${esc(item.id)}" role="checkbox" aria-checked="${on}" aria-label="${esc(item.name)}">${icon('check')}</button>
        <span class="tweak-label" data-kind="bool" data-path="tweaks.${esc(item.id)}">${esc(item.name)}</span>${restart}${tweakMarker(item)}
      </div>
      ${tweakNote(item)}
    </div>`;
  }

  function tweakBlock(group) {
    const enabled = tweakGroupEnabled(group);
    const open = (state.tweaksOpen || []).includes(group.id);
    return `<details class="tweak-block" data-tweak-group="${esc(group.id)}" ${open ? 'open' : ''}>
      <summary class="tweak-block-head">
        <h3>${esc(group.name)}</h3>
        <span class="tweak-block-count">${enabled}/${group.items.length}</span>
        <span class="tweak-chevron" aria-hidden="true"></span>
      </summary>
      <div class="tweak-list">${group.items.map(tweakRow).join('')}</div>
    </details>`;
  }

  OT.pages.tweaks = function () {
    const count = OT.changeCount.tweaks ? OT.changeCount.tweaks() : 0;
    const leftIds = ['essential', 'performance', 'privacy'];
    const leftGroups = data.tweakGroups.filter((group) => leftIds.includes(group.id));
    const rightGroups = data.tweakGroups.filter((group) => !leftIds.includes(group.id));
    const noun = count === 1 ? 'change' : 'changes';
    const toolbar = `<div class="tweak-toolbar">
      <div class="tweak-preset-group">
        <span class="tweak-toolbar-label">Presets</span>
        <div class="tweak-preset-row" role="group" aria-label="Tweak presets">
          <button class="tweak-preset" data-action="apply-tweak-preset" data-preset="recommended">Standard</button>
          <button class="tweak-preset" data-action="apply-tweak-preset" data-preset="minimal">Minimal</button>
          <button class="tweak-preset" data-action="apply-tweak-preset" data-preset="clear">Clear</button>
        </div>
      </div>
      <div class="tweak-actions">
        <span class="tweak-actions-count">${count ? `${count} unsaved ${noun}` : 'No unsaved changes'}</span>
        <button class="btn btn-ghost btn-sm" data-action="reset-tweaks" ${count ? '' : 'disabled'}>Reset</button>
        ${count
          ? `<button class="btn btn-lime btn-sm" data-action="review-tweaks">Review ${noun} ${icon('arrowRight')}</button>`
          : `<button class="btn btn-ghost btn-sm" disabled>Review changes ${icon('arrowRight')}</button>`}
      </div>
    </div>`;
    return `${H.pageHeader({ title: 'Tweaks' })}
    ${toolbar}
    <div class="tweak-board">
      <div class="tweak-col">${leftGroups.map(tweakBlock).join('')}</div>
      <div class="tweak-col">${rightGroups.map(tweakBlock).join('')}</div>
    </div>`;
  };

  function updateModeOptions() {
    const current = state.settings.updateMode;
    return `<div class="update-options">
      ${data.updateModes.map((mode) => `<button class="update-option ${current === mode.value ? 'is-selected' : ''}" data-action="set-update-mode" data-mode="${esc(mode.value)}">
        <span class="radio-mark"></span>
        <span class="update-option-copy"><strong>${esc(mode.title)}</strong><span>${esc(mode.desc)}</span></span>
      </button>`).join('')}
    </div>`;
  }

  function updateHighlights() {
    const notes = OT.releaseNotes;
    return `<div class="update-highlight-grid">
      ${notes.highlights.map((highlight, index) => `<div class="update-highlight">
        <span class="update-highlight-index">${String(index + 1).padStart(2, '0')}</span>
        <span>${esc(highlight)}</span>
      </div>`).join('')}
    </div>`;
  }

  function availableUpdatePanel() {
    const notes = OT.releaseNotes;
    const active = OT.core.isUpdateAvailable();
    if (!active) {
      return `<section class="update-panel is-current">
        <div class="update-panel-head">
          <div class="update-brand">${OT.logo(28)}<div><strong>OneForAll Tune</strong><span>Stable channel</span></div></div>
          <span class="pill success">${icon('checkCircle')} Up to date</span>
        </div>
        <div class="update-current-body">
          <span class="update-current-mark">${icon('checkCircle')}</span>
          <div>
            <span class="panel-kicker">Installed version</span>
            <h2>OneForAll Tune ${esc(state.version)} is <span class="serif">current.</span></h2>
            <p>${state.updateAvailable ? 'You chose to stay on this version. It will remain available here whenever you want it.' : 'No newer stable release is available right now. Your active profile and recovery history are unchanged.'}</p>
          </div>
        </div>
        <div class="update-panel-actions">
          <button class="btn btn-primary" data-action="check-updates">${icon('refresh')} Check again</button>
          <button class="btn btn-secondary" data-action="release-notes">${icon('external')} Release notes</button>
          ${state.updateAvailable ? `<button class="btn btn-ghost" data-action="update-now">Review v${esc(notes.version)} ${icon('arrowRight')}</button>` : ''}
        </div>
      </section>`;
    }
    return `<section class="update-panel">
      <div class="update-panel-head">
        <div class="update-brand">${OT.logo(28)}<div><strong>OneForAll Tune</strong><span>Stable channel · signed release</span></div></div>
        <span class="pill success">${icon('shield')} Verified</span>
      </div>
      <div class="update-version-row">
        <div class="update-version"><span>Installed</span><strong>v${esc(state.version)}</strong></div>
        <span class="update-version-arrow">${icon('arrowRight')}</span>
        <div class="update-version is-new"><span>Available</span><strong>v${esc(notes.version)}</strong></div>
        <span class="update-version-meta">${esc(notes.size)} · ${esc(notes.date)}</span>
      </div>
      <div class="update-panel-body">
        <span class="panel-kicker">What’s new</span>
        <h2>${esc(notes.title)}</h2>
        ${updateHighlights()}
      </div>
      <div class="update-panel-actions">
        <button class="btn btn-primary" data-action="update-now">${icon('download')} Update now</button>
        <button class="btn btn-secondary" data-action="update-later">${icon('clock')} Remind me later</button>
        <button class="btn btn-ghost" data-action="update-stay">Stay on ${esc(state.version)}</button>
      </div>
      <div class="update-panel-foot">${icon('info')} Updates never change your tuning profile. A restore point is kept separately.</div>
    </section>`;
  }

  function installCard() {
    return `<section class="settings-card">
      <div class="settings-card-head"><span class="settings-card-icon">${icon('drive')}</span><div class="settings-card-head-copy"><h3>This install</h3><p>OneForAll Tune for Windows · personal workspace</p></div></div>
      <div class="settings-card-body">
        <div class="settings-row"><div class="settings-row-copy"><strong>Version</strong><p>Installed on This PC</p></div><div class="settings-row-control"><span class="pill neutral">v${esc(state.version)}</span></div></div>
        <div class="settings-row"><div class="settings-row-copy"><strong>Channel</strong><p>${state.settings.betaChannel ? 'Preview builds, clearly labeled' : 'Stable releases only'}</p></div><div class="settings-row-control"><span class="pill ${state.settings.betaChannel ? 'warning' : 'success'}">${state.settings.betaChannel ? 'Beta' : 'Stable'}</span></div></div>
        <div class="settings-row"><div class="settings-row-copy"><strong>Automatic checks</strong><p>${state.settings.autoCheck ? 'Windows notifications are used for new releases.' : 'You check for updates manually.'}</p></div><div class="settings-row-control"><span class="inline-note">${icon(state.settings.autoCheck ? 'checkCircle' : 'clock')} ${state.settings.autoCheck ? 'On' : 'Manual'}</span></div></div>
      </div>
      <div class="settings-card-foot"><span class="inline-note">${icon('lock')} Signed packages only</span><button class="text-link" data-page="settings">Update settings ${icon('arrowRight')}</button></div>
    </section>`;
  }

  function dataCard() {
    return `<section class="settings-card">
      <div class="settings-card-head"><span class="settings-card-icon">${icon('download')}</span><div class="settings-card-head-copy"><h3>Installation & data</h3><p>Install on another PC or remove local data.</p></div></div>
      <div class="settings-card-body">
        <div class="settings-row"><div class="settings-row-copy"><strong>Install from PowerShell</strong><p>The same signed release as the desktop installer.</p>
          <div class="install-command"><code>${esc(OT.repo.install)}</code><button data-action="copy-install" aria-label="Copy install command">${icon('copy')}</button></div>
        </div></div>
        <div class="settings-row"><div class="settings-row-copy"><strong>Local data</strong><p>Profiles and restore snapshots stay on this PC.</p></div><div class="settings-row-control"><button class="btn btn-ghost btn-sm" data-action="copy-uninstall-path">${icon('copy')} Copy path</button></div></div>
        <div class="settings-row"><div class="settings-row-copy"><strong>Remove OneForAll Tune</strong><p>Uninstall the app and optionally remove local profiles.</p></div><div class="settings-row-control"><button class="btn btn-secondary btn-sm" data-action="uninstall">Uninstall…</button></div></div>
      </div>
      <div class="settings-card-foot"><span class="inline-note">${icon('shield')} MIT licensed · open source</span><button class="text-link" data-action="open-repo">View source ${icon('external')}</button></div>
    </section>`;
  }

  const driverFilters = [
    { value: 'All', label: 'All' },
    { value: 'Available', label: 'Updates' },
    { value: 'Graphics', label: 'Graphics' },
    { value: 'Chipset', label: 'Chipset' },
    { value: 'Audio', label: 'Audio' },
    { value: 'Network', label: 'Network' }
  ];

  const driverHardware = [
    { kind: 'Graphics', name: 'RTX 4070 Ti', vendor: 'NVIDIA · 12 GB', icon: 'gpu', tone: 'sky', category: 'Graphics' },
    { kind: 'Chipset', name: 'B650E', vendor: 'AMD · Ryzen 7 7800X3D', icon: 'cpu', tone: 'lime', category: 'Chipset' },
    { kind: 'Audio', name: 'ALC4080', vendor: 'Realtek HD Audio', icon: 'headphones', tone: 'mint', category: 'Audio' },
    { kind: 'Network', name: 'RZ616 + RTL8125', vendor: 'MediaTek · Realtek', icon: 'network', tone: 'peach', category: 'Network' }
  ];

  function driverMatches(driver, filter) {
    if (filter === 'All') return true;
    if (filter === 'Available') return OT.driverAvailable(driver);
    return driver.category === filter;
  }

  function driverDownloadLabel(items) {
    return OT.driverSizeLabel(items.reduce((total, driver) => total + (Number(driver.size) || 0), 0));
  }

  function updatesTabs(active) {
    const driverCount = (data.driverCatalog || []).filter((driver) => OT.driverAvailable(driver)).length;
    const softwareReady = state.updateAvailable && !state.updateDismissed;
    return `<div class="updates-tabs" role="tablist" aria-label="Update category">
      <button class="updates-tab ${active === 'software' ? 'is-active' : ''}" data-action="updates-tab" data-tab="software" role="tab" aria-selected="${active === 'software'}">
        ${icon('download')}<span>Software</span>${softwareReady ? '<span class="updates-tab-dot" aria-hidden="true"></span>' : ''}
      </button>
      <button class="updates-tab ${active === 'drivers' ? 'is-active' : ''}" data-action="updates-tab" data-tab="drivers" role="tab" aria-selected="${active === 'drivers'}">
        ${icon('gpu')}<span>Drivers</span>${driverCount ? `<span class="updates-tab-count">${driverCount}</span>` : ''}
      </button>
    </div>`;
  }

  function driverRow(driver) {
    const available = OT.driverAvailable(driver);
    const selected = state.drivers.selected.includes(driver.id);
    const selectable = available
      ? `data-action="driver-toggle" data-id="${esc(driver.id)}" role="checkbox" aria-checked="${selected}" title="Select for review"`
      : 'type="button" aria-disabled="true" title="Already current"';
    return `<button class="driver-row ${available ? '' : 'is-current'} ${selected ? 'is-selected' : ''}" ${selectable}>
      <span class="check ${selected ? 'is-checked' : ''}" aria-hidden="true">${selected ? icon('check') : ''}</span>
      <span class="driver-icon tone-${esc(driver.tone || 'sky')}">${icon(driver.icon || 'gpu')}</span>
      <span class="driver-row-copy">
        <span class="driver-row-title"><strong>${esc(driver.name)}</strong>${driver.recommended && available ? '<span class="driver-rec">Recommended</span>' : ''}</span>
        <span class="driver-row-meta">${esc(driver.device)} <span class="driver-dot">·</span> ${esc(driver.vendor)}</span>
      </span>
      <span class="driver-versions">
        <span><small>Installed</small><strong>${esc(driver.installed)}</strong></span>
        ${available ? `<span class="driver-v-arrow">${icon('arrowRight')}</span><span><small>Available</small><strong class="is-new">${esc(driver.available)}</strong></span>` : ''}
      </span>
      <span class="driver-row-side">
        <span class="pill ${available ? 'warning' : 'success'}">${available ? 'Update' : 'Current'}</span>
        <span class="driver-size">${available ? `${driver.size} MB` : esc(driver.date)}</span>
      </span>
    </button>`;
  }

  function driversView() {
    const catalog = data.driverCatalog || [];
    const available = catalog.filter((driver) => OT.driverAvailable(driver));
    const filter = state.drivers.filter || 'All';
    const filtered = catalog.filter((driver) => driverMatches(driver, filter));
    const selected = catalog.filter((driver) => state.drivers.selected.includes(driver.id) && OT.driverAvailable(driver));
    const restart = selected.some((driver) => driver.restart);
    const pct = available.length ? Math.round((selected.length / available.length) * 100) : 0;
    const breakdown = ['Graphics', 'Chipset', 'Audio', 'Network'].map((category) => ({
      category,
      count: selected.filter((driver) => driver.category === category).length
    })).filter((entry) => entry.count);
    return `${H.pageHeader({
      title: 'Drivers',
      actions: `<button class="btn btn-secondary" data-action="driver-report">${icon('info')} Device report</button>
        <button class="btn btn-primary" data-action="check-drivers">${icon('refresh')} Check for drivers</button>`
    })}
    ${updatesTabs('drivers')}
    <div class="drivers-layout">
      <div class="drivers-main">
        <section class="driver-hardware">
          <div class="driver-hardware-head">
            <div><span class="panel-kicker">Detected hardware</span><h2>4 components recognized</h2></div>
            <span class="pill success">${icon('checkCircle')} Device IDs verified</span>
          </div>
          <div class="driver-hardware-grid">
            ${driverHardware.map((hardware) => {
              const count = available.filter((driver) => driver.category === hardware.category).length;
              return `<div class="driver-hw">
                <span class="driver-hw-icon tone-${hardware.tone}">${icon(hardware.icon)}</span>
                <div class="driver-hw-copy"><span>${esc(hardware.kind)}</span><strong>${esc(hardware.name)}</strong><span>${esc(hardware.vendor)}</span></div>
                <span class="driver-hw-status ${count ? 'is-attention' : ''}">${count ? `${count} update${count === 1 ? '' : 's'}` : 'Current'}</span>
              </div>`;
            }).join('')}
          </div>
        </section>
        <div class="drivers-toolbar">
          <div class="filter-tabs" role="tablist" aria-label="Filter driver updates">
            ${driverFilters.map((entry) => {
              const count = catalog.filter((driver) => driverMatches(driver, entry.value)).length;
              return `<button class="filter-tab ${filter === entry.value ? 'is-active' : ''}" data-action="driver-filter" data-filter="${entry.value}" role="tab" aria-selected="${filter === entry.value}">${entry.label}<span class="driver-filter-count">${count}</span></button>`;
            }).join('')}
          </div>
        </div>
        <section class="drivers-panel">
          ${filtered.length ? filtered.map(driverRow).join('') : `<div class="drivers-empty">${icon('checkCircle')}<div><strong>Nothing in this view</strong><span>Every driver in this category is current.</span></div><button class="text-link" data-action="driver-filter" data-filter="All">Show all drivers</button></div>`}
        </section>
      </div>
      <aside class="drivers-side">
        ${available.length ? `<div class="drivers-summary">
          <div class="drivers-summary-head"><div><span class="panel-kicker">Your driver pass</span><h3>${selected.length ? 'Ready to review' : 'Choose what to update'}</h3></div><span class="pill ${selected.length ? 'warning' : 'neutral'}">${selected.length}/${available.length}</span></div>
          <div class="drivers-count"><strong>${selected.length}</strong><span>of ${available.length} updates selected</span></div>
          <div class="drivers-progress"><span style="width:${pct}%"></span></div>
          <div class="drivers-summary-meta">
            <div><span>Download</span><strong>${selected.length ? driverDownloadLabel(selected) : '—'}</strong></div>
            <div><span>Restart</span><strong>${selected.length ? (restart ? 'Required' : 'Not required') : '—'}</strong></div>
          </div>
          ${breakdown.length ? `<div class="drivers-breakdown">${breakdown.map((entry) => `<div><span>${entry.category}</span><strong>${entry.count}</strong></div>`).join('')}</div>` : ''}
          <button class="btn btn-primary" data-action="review-drivers" ${selected.length ? '' : 'disabled'}>${selected.length ? `Review ${selected.length} update${selected.length === 1 ? '' : 's'}` : 'Select drivers to review'} ${icon('arrowRight')}</button>
          <div class="drivers-summary-tools">
            <button class="text-link" data-action="drivers-select-all" ${selected.length === available.length ? 'disabled' : ''}>Select all${available.length ? ` (${available.length})` : ''}</button>
            <button class="text-link" data-action="drivers-clear" ${selected.length ? '' : 'disabled'}>Clear</button>
          </div>
          <div class="drivers-summary-note">${icon('shield')} Signed vendor packages. Previous driver versions are kept for rollback.</div>
        </div>` : `<div class="drivers-summary is-current">
          <div class="drivers-summary-head"><div><span class="panel-kicker">Driver status</span><h3>Everything current</h3></div><span class="pill success">${icon('checkCircle')} Up to date</span></div>
          <div class="drivers-current">
            <span class="drivers-current-icon">${icon('checkCircle')}</span>
            <strong>No driver updates found</strong>
            <p>All ${catalog.length} detected devices are using current signed drivers. Previous versions stay available for rollback.</p>
          </div>
          <div class="drivers-summary-meta">
            <div><span>Last check</span><strong>${esc(state.drivers.lastChecked)}</strong></div>
            <div><span>Rollback</span><strong>Kept</strong></div>
          </div>
          <button class="btn btn-secondary" data-action="check-drivers">${icon('refresh')} Check again</button>
          <div class="drivers-summary-note">${icon('shield')} Signed vendor packages. Nothing was changed automatically.</div>
        </div>`}
        <div class="drivers-policy">
          <div class="drivers-policy-head"><h3>How this works</h3>${icon('shield')}</div>
          <div class="drivers-policy-row"><span>Source</span><strong>Vendor + WHQL</strong></div>
          <div class="drivers-policy-row"><span>Review</span><strong>Always</strong></div>
          <div class="drivers-policy-row"><span>Rollback</span><strong>Previous version</strong></div>
          <p>Device IDs and installed versions are checked locally. Unrecognized hardware is never offered a generic driver.</p>
        </div>
      </aside>
    </div>`;
  }

  OT.pages.updates = function () {
    if (state.updatesTab === 'drivers') return driversView();
    const notes = OT.releaseNotes;
    const active = OT.core.isUpdateAvailable();
    return `${H.pageHeader({
      title: 'Updates',
      actions: `<button class="btn btn-secondary" data-action="check-updates">${icon('refresh')} Check for updates</button>
        <button class="btn btn-ghost" data-action="release-notes">${icon('external')} Release notes</button>`
    })}
    ${updatesTabs('software')}
    <div class="updates-layout">
      <div class="updates-main">
        ${availableUpdatePanel()}
        <section class="settings-card updates-prefs">
          <div class="settings-card-head"><span class="settings-card-icon">${icon('bell')}</span><div class="settings-card-head-copy"><h3>How should updates arrive?</h3><p>No silent installs. These preferences only control notifications and downloads.</p></div></div>
          ${updateModeOptions()}
          <div class="settings-row">
            <div class="settings-row-copy"><strong>Check automatically</strong><p>Look for releases in the background without downloading them.</p></div>
            <div class="settings-row-control"><button class="switch ${state.settings.autoCheck ? 'is-on' : ''}" data-kind="bool" data-path="settings.autoCheck" role="switch" aria-checked="${state.settings.autoCheck}" aria-label="Check automatically" ${state.settings.updateMode === 'Manual checks' ? 'disabled' : ''}></button></div>
          </div>
          <div class="settings-row">
            <div class="settings-row-copy"><strong>Beta channel</strong><p>Try preview builds with larger tuning experiments labeled clearly.</p></div>
            <div class="settings-row-control"><span class="pill warning">Experimental</span><button class="switch ${state.settings.betaChannel ? 'is-on' : ''}" data-kind="bool" data-path="settings.betaChannel" role="switch" aria-checked="${state.settings.betaChannel}" aria-label="Beta channel"></button></div>
          </div>
          <div class="settings-card-foot"><span class="inline-note">${icon('info')} Update checks send no hardware details</span><button class="text-link" data-page="settings">All preferences ${icon('arrowRight')}</button></div>
        </section>
      </div>
      <aside class="updates-side">
        ${installCard()}
        ${dataCard()}
        <div class="update-promise">${icon('shield')}<div><strong>Updates stay separate from tuning.</strong><p>Installing a release never applies a profile, changes BIOS values, or clears recovery snapshots.</p></div></div>
      </aside>
    </div>`;
  };
})();
