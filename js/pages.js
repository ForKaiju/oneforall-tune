/* OneForAll Tune prototype — profiles, CPU and GPU. */
(function () {
  const OT = window.OT;
  const data = OT.data;
  const state = () => OT.state;
  const esc = OT.esc;
  const icon = OT.icon;
  const stateNow = OT.state;
  OT.pages = OT.pages || {};

  function pageHeader(opts) {
    return `<div class="page-header">
      <div class="page-header-copy">
        <h1 class="page-title">${opts.title || ''}</h1>
      </div>
      ${opts.actions ? `<div class="page-actions">${opts.actions}</div>` : ''}
    </div>`;
  }

  function infoDot(title, description) {
    if (!description) return '';
    return `<button type="button" class="info-dot" aria-label="About ${esc(title)}" data-tip="${esc(description)}">${icon('info')}</button>`;
  }

  function countDiffs(current, applied) {
    return Object.keys(current).filter((key) => current[key] !== applied[key]).length;
  }

  function dockMarkup(scope, count, resetAction, inline) {
    const plural = count === 1 ? 'change' : 'changes';
    return `<div class="apply-dock ${inline ? 'is-inline' : ''}" data-dock="${scope}">
      <span class="apply-dock-icon">${icon('shield')}</span>
      <div class="apply-dock-copy">
        <strong data-dock-title>${count ? `${count} unsaved ${plural}` : 'All changes saved'}</strong>
        <span data-dock-sub>${count ? 'You will review every before-and-after value.' : 'Your current settings match what is active on this PC.'}</span>
      </div>
      <div class="apply-dock-actions">
        <button class="btn btn-ghost btn-sm" data-action="${resetAction}" data-dock-reset ${count ? '' : 'disabled'}>Reset</button>
        <button class="btn btn-lime btn-sm" data-action="review-${scope}" data-dock-apply ${count ? '' : 'disabled'}>
          Review changes ${icon('arrowRight')}
        </button>
      </div>
    </div>`;
  }

  function initials(name) {
    return String(name).split(/\s+/).map((word) => word[0]).slice(0, 2).join('').toUpperCase();
  }

  function profileById(id) {
    return data.profiles.find((profile) => profile.id === id);
  }

  const profileAppIds = {
    'PowerToys': 'powertoys',
    'Windows Terminal': 'terminal',
    'Blender': 'blender',
    'OBS Studio': 'obs',
    'Discord': 'discord',
    'Brave': 'brave'
  };

  function profileAppNames(profile) {
    const group = (profile.changes || []).find((entry) => entry.group === 'Applications');
    return group ? group.items.map((item) => item[0]) : [];
  }

  function profileAppMark(name) {
    const id = profileAppIds[name];
    const src = data.appLogos[id];
    if (!src) return '';
    const light = data.appLogosLight[id];
    return `<span class="profile-app-logo" title="${esc(name)}">
      <img class="logo-base${light ? ' has-alt' : ''}" src="${src}" alt="" loading="lazy" />
      ${light ? `<img class="logo-alt" src="${light}" alt="" loading="lazy" />` : ''}
    </span>`;
  }

  function tagList(tags, cls) {
    return (tags || []).map((tag) => `<span class="${cls || 'tag'}">${esc(tag)}</span>`).join('');
  }

  function installedDriverVersion(id, fallback) {
    const driver = (OT.data.driverCatalog || []).find((item) => item.id === id);
    return driver ? driver.installed : fallback;
  }

  OT.pages.profiles = function () {
    const filters = ['All', 'Gaming', 'Creative', 'Everyday', 'Community'];
    const current = stateNow.profileFilter || 'All';
    const filtered = data.profiles.filter((profile) => {
      if (current === 'All') return true;
      if (current === 'Community') return !profile.author.startsWith('OneForAll Tune');
      return profile.category === current;
    });
    const active = profileById(stateNow.activeProfile) || data.profiles[0];
    return `${pageHeader({
      title: 'Profiles',
      actions: `<button class="btn btn-secondary" data-action="import-profile">${icon('upload')} Import</button>
        <button class="btn btn-primary" data-action="create-profile">${icon('plus')} New profile</button>`
    })}
    <div class="active-strip">
      <span class="active-strip-icon">${icon(active.icon)}</span>
      <div class="active-strip-copy"><strong>${esc(active.name)} is active</strong></div>
      <div class="active-strip-actions">
        <button class="btn btn-secondary btn-sm" data-action="open-profile" data-id="${active.id}">Review active profile</button>
      </div>
    </div>
    <div class="profiles-toolbar">
      <div class="filter-tabs" role="tablist" aria-label="Filter profiles">
        ${filters.map((filter) => `<button class="filter-tab ${filter === current ? 'is-active' : ''}" data-action="filter-profiles" data-filter="${filter}" role="tab" aria-selected="${filter === current}">${filter}</button>`).join('')}
      </div>
    </div>
    <div class="profiles-grid">
      ${filtered.length ? filtered.map((profile) => {
        const activeCard = profile.id === stateNow.activeProfile;
        const fitWarn = profile.compatibility.includes('Requires') || profile.compatibility.includes('needed');
        const appNames = profileAppNames(profile);
        return `<article class="profile-card ${activeCard ? 'is-active' : ''}">
          <div class="profile-art art-${(profile.category || 'Everyday').toLowerCase()}">
            <div class="profile-art-top">
              <span class="profile-icon">${icon(profile.icon)}</span>
              <span class="profile-category">${activeCard ? 'Active · ' : ''}${esc(profile.category)}</span>
            </div>
            ${appNames.length ? `<div class="profile-app-row">${appNames.map(profileAppMark).join('')}</div>` : ''}
          </div>
          <div class="profile-card-body">
            <div class="profile-card-head"><h3>${esc(profile.name)}</h3><span class="pill ${activeCard ? 'success' : 'neutral'}" style="font-size:6.5px;min-height:17px">v${esc(profile.version)}</span></div>
            <p class="profile-card-desc">${esc(profile.description)}</p>
            <div class="profile-card-tags">${tagList(profile.tags)}</div>
            <div class="profile-fit ${fitWarn ? 'warn' : ''}">${icon(fitWarn ? 'warning' : 'checkCircle')} ${esc(profile.compatibility)}</div>
            <div class="profile-card-foot">
              <span class="profile-author"><span class="avatar ${profile.author.startsWith('OneForAll Tune') ? 'dark' : ''}">${initials(profile.author)}</span><span>${esc(profile.author)}</span></span>
              <div class="profile-card-actions">
                ${activeCard ? `<span class="profile-active-label">${icon('check')} Applied</span>` : ''}
                <button class="btn btn-secondary" data-action="open-profile" data-id="${profile.id}">${activeCard ? 'Review' : 'Preview'}</button>
              </div>
            </div>
          </div>
        </article>`;
      }).join('') : `<div class="empty-state">No profiles in this category yet. Create one from your current setup.</div>`}
    </div>`;
  };

  function systemCard(type, title, subtitle, tags, metaLabel, metaValue, pillText, pillClass) {
    const iconName = type === 'gpu' ? 'gpu' : type === 'bios' ? 'sliders' : 'cpu';
    return `<div class="system-card">
      <span class="system-art ${type === 'gpu' ? 'gpu' : type === 'bios' ? 'bios' : ''}">${icon(iconName)}</span>
      <div class="system-copy">
        <h2>${esc(title)}</h2>
        <p>${esc(subtitle)}</p>
        <div class="system-specs">${tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>
      </div>
      <div class="system-meta">
        <span class="meta-label">${esc(metaLabel)}<strong>${esc(metaValue)}</strong></span>
        <span class="pill ${pillClass || 'success'}">${esc(pillText)}</span>
      </div>
    </div>`;
  }

  function toggleRow(path, title, description, checked, note, advanced) {
    return `<div class="setting-row ${advanced ? 'is-advanced-row' : ''}">
      <div class="setting-copy">
        <div class="setting-title-row"><span class="setting-title">${esc(title)}</span>${infoDot(title, description)}${note ? `<span class="setting-note">${esc(note)}</span>` : ''}</div>
      </div>
      <div class="setting-control">
        <button class="switch ${checked ? 'is-on' : ''}" data-kind="bool" data-path="${path}" role="switch" aria-checked="${checked}" aria-label="${esc(title)}"></button>
      </div>
    </div>`;
  }

  function sliderRow(path, title, description, min, max, step, value, unit, recommended, note, advanced) {
    const fill = ((value - min) / (max - min)) * 100;
    return `<div class="setting-row ${advanced ? 'is-advanced-row' : ''}">
      <div class="setting-copy">
        <div class="setting-title-row"><span class="setting-title">${esc(title)}</span>${infoDot(title, description)}${note ? `<span class="setting-note">${esc(note)}</span>` : ''}</div>
      </div>
      <div class="range-control">
        <div class="range-value-row"><span class="range-value" data-range-output="${path}">${value}</span><span class="range-unit">${esc(unit)}</span></div>
        <input class="range" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-kind="range" data-path="${path}" aria-label="${esc(title)}" style="--fill:${fill}%"/>
        <div class="range-ends"><span>${min}${unit}</span><span class="recommended">recommended ${recommended}${unit}</span><span>${max}${unit}</span></div>
      </div>
    </div>`;
  }

  function advancedHint(count) {
    return `<div class="advanced-hint">
      ${icon('lock')}
      <span>${count} advanced ${count === 1 ? 'control is' : 'controls are'} hidden for a simpler view.</span>
      <button class="text-link" data-action="toggle-advanced">Show advanced ${icon('arrowRight')}</button>
    </div>`;
  }

  function choiceRow(path, title, description, options, value) {
    return `<div class="setting-row">
      <div class="setting-copy"><div class="setting-title-row"><span class="setting-title">${esc(title)}</span>${infoDot(title, description)}</div></div>
      <div class="choice-row">${options.map((option) => `<button class="${option === value ? 'is-active' : ''}" data-kind="choice" data-path="${path}" data-value="${esc(option)}">${esc(option)}</button>`).join('')}</div>
    </div>`;
  }

  OT.pages.cpu = function () {
    const count = countDiffs(stateNow.cpu, stateNow.cpuApplied);
    const chipsetVersion = installedDriverVersion('amd-chipset', '7.01.08');
    return `${pageHeader({
      title: 'CPU tuning',
      actions: `<button class="btn btn-secondary" data-action="restore-defaults-cpu">${icon('rotate')} Restore defaults</button>`
    })}
    <div class="tuning-layout">
      <div class="tuning-main">
        ${systemCard('cpu', 'AMD Ryzen 7 7800X3D', '8 cores / 16 threads · AM5 · 96 MB 3D V-Cache', ['Zen 4', 'Chipset 7.01', 'Windows 11 24H2'], 'COMPATIBILITY', '21 / 24 controls', 'Supported')}
        <section class="settings-panel">
          <div class="settings-panel-head">
            <div><span class="panel-kicker">Tuning controls</span><h3>Performance & power</h3><p>Nothing changes until you review and apply your selection.</p></div>
            <span class="pill success">${icon('shield')} Driver detected</span>
          </div>
          <div class="settings-group-label">${icon('zap')} Power management <span class="badge">5 available</span></div>
          ${toggleRow('cpu.boost', 'CPU boost', 'Let the processor raise clocks above its base frequency when there is thermal headroom.', stateNow.cpu.boost, 'Recommended')}
          ${toggleRow('cpu.coreParking', 'Core parking', 'Allow Windows to park unused cores. Turning this off can help maintain responsiveness during short bursts.', stateNow.cpu.coreParking, '', true)}
          ${toggleRow('cpu.cstates', 'Deep C-states', 'Let idle cores enter low-power states. Disable only if you need the lowest possible wake latency.', stateNow.cpu.cstates, '', true)}
          ${sliderRow('cpu.ppt', 'Package power limit', 'Sets the long-term power ceiling for the processor package. Higher limits can sustain more performance if cooling allows.', 65, 162, 1, stateNow.cpu.ppt, 'W', 120, 'PPT')}
          ${sliderRow('cpu.tempLimit', 'Thermal limit', 'OneForAll Tune watches this temperature and backs off before your CPU throttles on its own.', 75, 95, 1, stateNow.cpu.tempLimit, '°C', 89, 'Tjmax')}
          ${advancedHint(2)}
          <div class="settings-group-label">${icon('lock')} Managed by firmware <span class="badge">Unsupported</span></div>
          <div class="setting-row is-locked">
            <div class="setting-copy">
              <div class="setting-title-row"><span class="setting-title">Curve Optimizer</span><span class="locked-chip">${icon('lock')} BIOS only</span></div>
              <p>This motherboard exposes per-core voltage offsets in firmware. OneForAll Tune will not emulate them.</p>
            </div>
            <div class="setting-control"><span class="locked-chip">Managed by BIOS</span></div>
          </div>
          <div class="setting-row is-locked">
            <div class="setting-copy">
              <div class="setting-title-row"><span class="setting-title">Preferred cores</span><span class="locked-chip">${icon('lock')} Driver unavailable</span></div>
              <p>The current chipset driver does not expose the interface safely, so this control is hidden.</p>
            </div>
            <div class="setting-control"><span class="locked-chip">Unavailable</span></div>
          </div>
          <div class="settings-footer-note">${icon('info')} CPU changes apply at the Windows level unless a restart is noted. ${`<span style="margin-left:auto"></span>`}<button class="text-link" data-action="tuning-safety">Safety details ${icon('arrowRight')}</button></div>
        </section>
      </div>
      <details class="tuning-more">
        <summary>Details, safety &amp; hardware</summary>
      <aside class="tuning-side">
        <div class="guided-suggestion">
          <span class="pill success">${icon('sparkles')} Guided suggestion</span>
          <h3>Sustain 142 W for long Blender sessions</h3>
          <p>Keeps clocks steadier through renders while holding your 89 °C thermal target. Your cooler has headroom.</p>
          <button class="btn btn-primary btn-sm" data-action="use-cpu-recommendation">Use this starting point ${icon('arrowRight')}</button>
        </div>
        <div class="side-panel">
          <div class="side-panel-head"><h3>Detected hardware</h3>${icon('cpu')}</div>
          <div class="compat-grid">
            <div class="compat-item"><span>Processor</span><strong>7800X3D</strong></div>
            <div class="compat-item"><span>Motherboard</span><strong>B650E-F</strong></div>
            <div class="compat-item"><span>Chipset driver</span><strong>${esc(chipsetVersion)}</strong></div>
            <div class="compat-item"><span>Thermal headroom</span><strong>18 °C</strong></div>
          </div>
          <div class="side-divider"></div>
          <div class="safety-list">
            <div class="safety-item">${icon('shield')}<div><strong>Restore point ready</strong><span>A snapshot is saved before applying.</span></div></div>
            <div class="safety-item">${icon('rotate')}<div><strong>Undo in one click</strong><span>Previous values are kept locally.</span></div></div>
          </div>
        </div>
        <div class="side-panel">
          <div class="side-panel-head"><h3>Why these limits?</h3>${icon('info')}</div>
          <p class="panel-copy">Power and thermal limits work together. OneForAll Tune checks both so one change does not quietly undo another.</p>
          <div class="side-divider"></div>
          <button class="side-link" data-action="tuning-safety">Read the safety guide ${icon('arrowRight')}</button>
        </div>
      </aside>
      </details>
    </div>
    ${dockMarkup('cpu', count, 'reset-cpu')}`;
  };

  function fanCurveMarkup(mode) {
    const presets = {
      Auto: [24, 36, 53, 82],
      Quiet: [18, 26, 43, 69],
      Performance: [34, 52, 74, 96]
    };
    const values = presets[mode] || presets.Auto;
    const heights = values.map((value) => 96 - (value / 100) * 72);
    const xs = [22, 100, 192, 281];
    let line = `M ${xs[0]} ${heights[0]}`;
    for (let i = 1; i < xs.length; i++) {
      const midX = (xs[i - 1] + xs[i]) / 2;
      line += ` C ${midX} ${heights[i - 1]}, ${midX} ${heights[i]}, ${xs[i]} ${heights[i]}`;
    }
    const area = `${line} L 281 104 L 22 104 Z`;
    return `<div class="fan-curve-card">
      <div class="fan-curve-head">
        <div><h4>Fan response curve</h4><p>How fan speed follows GPU temperature in this mode.</p></div>
        <span class="pill neutral">${esc(mode)} mode</span>
      </div>
      <div class="fan-curve-wrap">
        <svg viewBox="0 0 300 126" preserveAspectRatio="none" aria-label="Fan curve preview">
          <defs><linearGradient id="fanFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2f8f88" stop-opacity=".26"/><stop offset="100%" stop-color="#2f8f88" stop-opacity="0"/></linearGradient></defs>
          <line class="fan-axis" x1="22" y1="25" x2="285" y2="25"/>
          <line class="fan-axis" x1="22" y1="51" x2="285" y2="51"/>
          <line class="fan-axis" x1="22" y1="78" x2="285" y2="78"/>
          <line class="fan-axis" x1="22" y1="104" x2="285" y2="104"/>
          <text class="fan-curve-label" x="0" y="28">100%</text>
          <text class="fan-curve-label" x="6" y="54">60%</text>
          <text class="fan-curve-label" x="6" y="81">30%</text>
          <text class="fan-curve-label" x="12" y="107">0%</text>
          <path class="fan-curve-area" d="${area}"/>
          <path class="fan-curve-line" d="${line}"/>
          ${xs.map((x, i) => `<circle cx="${x}" cy="${heights[i]}" r="2.7" fill="#fffdf8" stroke="#2f8f88" stroke-width="1.8"/>`).join('')}
          <text class="fan-curve-label" x="18" y="119">50°C</text>
          <text class="fan-curve-label" x="90" y="119">65°C</text>
          <text class="fan-curve-label" x="178" y="119">80°C</text>
          <text class="fan-curve-label" x="262" y="119">90°C</text>
        </svg>
      </div>
      <div class="fan-curve-foot"><span>${icon('wind')} ${esc(mode)} profile · zero RPM below 50 °C</span><span>Last checked 1 min ago</span></div>
    </div>`;
  }

  OT.pages.gpu = function () {
    const count = countDiffs(stateNow.gpu, stateNow.gpuApplied);
    const gpuDriverVersion = installedDriverVersion('nvidia-grd', '572.83');
    return `${pageHeader({
      title: 'GPU tuning',
      actions: `<button class="btn btn-secondary" data-action="restore-defaults-gpu">${icon('rotate')} Restore defaults</button>`
    })}
    <div class="tuning-layout">
      <div class="tuning-main">
        ${systemCard('gpu', 'NVIDIA GeForce RTX 4070 Ti', `12 GB GDDR6X · AD104 · NVIDIA driver ${gpuDriverVersion}`, ['12 GB', 'PCIe 4.0', 'Fan sensors', 'Undervolt ready'], 'DRIVER STATUS', `${gpuDriverVersion} Game Ready`, 'Supported')}
        <section class="settings-panel">
          <div class="settings-panel-head">
            <div><span class="panel-kicker">Graphics controls</span><h3>Performance & cooling</h3><p>Changes use NVIDIA’s supported driver interface and can be reverted from Activity if stability suffers.</p></div>
            <span class="pill success">${icon('shield')} Vendor API</span>
          </div>
          <div class="settings-group-label">${icon('zap')} Clocks & power <span class="badge">4 available</span></div>
          ${sliderRow('gpu.powerLimit', 'Power limit', 'The maximum power the GPU can draw. Lower limits usually improve efficiency; higher limits can sustain clocks longer.', 80, 110, 1, stateNow.gpu.powerLimit, '%', 100, 'TDP')}
          ${sliderRow('gpu.coreOffset', 'Core clock offset', 'A small offset can improve consistency. Most cards hit diminishing returns quickly, so start modest.', -200, 200, 5, stateNow.gpu.coreOffset, 'MHz', 0, 'offset')}
          ${sliderRow('gpu.memOffset', 'Memory clock offset', 'Raises the memory clock ceiling. Test for artefacts after applying; memory stability varies by card.', 0, 1500, 50, stateNow.gpu.memOffset, 'MHz', 0, 'offset', true)}
          ${sliderRow('gpu.voltage', 'Voltage target', 'Undervolting can lower temperatures without losing much clock speed. Lower values are more experimental.', 875, 1050, 5, stateNow.gpu.voltage, 'mV', 1000, 'curve', true)}
          ${advancedHint(2)}
          <div class="settings-group-label">${icon('wind')} Cooling & stability <span class="badge">3 available</span></div>
          ${choiceRow('gpu.fanMode', 'Fan profile', 'Choose how aggressively the fans respond as temperatures rise.', ['Auto', 'Quiet', 'Performance'], stateNow.gpu.fanMode)}
          ${fanCurveMarkup(stateNow.gpu.fanMode)}
          ${sliderRow('gpu.tempTarget', 'Temperature target', 'OneForAll Tune uses this as the point where it begins protecting clocks and fan curves.', 70, 90, 1, stateNow.gpu.tempTarget, '°C', 83, 'target')}
          ${toggleRow('gpu.stabilityAlerts', 'Stability monitoring', 'Watch for driver resets and artefacts after changes, and offer a one-click revert.', stateNow.gpu.stabilityAlerts, 'Recommended')}
          <div class="settings-footer-note">${icon('info')} Fan curves follow the vendor’s safe range and never override hardware shutdown protection. <button class="text-link" data-action="tuning-safety">Safety details ${icon('arrowRight')}</button></div>
        </section>
      </div>
      <details class="tuning-more">
        <summary>Details, safety &amp; hardware</summary>
      <aside class="tuning-side">
        <div class="gpu-art-card">
          ${icon('gpu')}
          <div><strong>RTX 4070 Ti</strong><span>51 °C · 1,180 rpm · 118 W</span></div>
          <span class="gpu-fan">${icon('wind')}</span>
        </div>
        <div class="guided-suggestion">
          <span class="pill success">${icon('sparkles')} Guided suggestion</span>
          <h3>Try a modest undervolt</h3>
          <p>Your card is running 14 °C below target. A 25 mV reduction with a +50 MHz core offset may keep performance while using less power.</p>
          <button class="btn btn-primary btn-sm" data-action="use-gpu-recommendation">Preview suggestion ${icon('arrowRight')}</button>
        </div>
        <div class="side-panel">
          <div class="side-panel-head"><h3>Stability check</h3>${icon('activity')}</div>
          <p class="panel-copy">A 10-minute supported workload check gives you a safer signal before you keep a new profile.</p>
          <div class="side-divider"></div>
          <button class="btn btn-secondary btn-sm" style="width:100%" data-action="stability-check">${icon('play')} Run 10-minute check</button>
          <div class="safety-list" style="margin-top:10px">
            <div class="safety-item">${icon('shield')}<div><strong>Driver-level rollback</strong><span>Original values saved before apply.</span></div></div>
          </div>
        </div>
        <div class="side-panel">
          <div class="side-panel-head"><h3>Supported interfaces</h3>${icon('info')}</div>
          <div class="safety-list">
            <div class="safety-item">${icon('checkCircle')}<div><strong>NVAPI clock & fan access</strong><span>Verified on driver ${esc(gpuDriverVersion)}.</span></div></div>
            <div class="safety-item">${icon('checkCircle')}<div><strong>Temperature & power sensors</strong><span>6 sensors detected.</span></div></div>
            <div class="safety-item">${icon('lock')}<div><strong>Voltage floor</strong><span>Limited to the vendor-supported range.</span></div></div>
          </div>
        </div>
      </aside>
      </details>
    </div>
    ${dockMarkup('gpu', count, 'reset-gpu')}`;
  };

  OT.pageHelpers = {
    pageHeader, infoDot, countDiffs, dockMarkup, initials, profileById, tagList,
    systemCard, toggleRow, sliderRow, choiceRow, advancedHint
  };
  OT.changeCount = {
    tweaks: () => Object.keys(stateNow.tweaks).filter((key) => stateNow.tweaks[key] !== stateNow.tweaksApplied[key]).length,
    cpu: () => countDiffs(stateNow.cpu, stateNow.cpuApplied),
    gpu: () => countDiffs(stateNow.gpu, stateNow.gpuApplied),
    bios: () => countDiffs(stateNow.bios, stateNow.biosApplied),
    customize: () => countDiffs(stateNow.customize, stateNow.customizeApplied)
  };
})();
