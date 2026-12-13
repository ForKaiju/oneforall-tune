/* OneForAll Tune prototype — interactions, reviews and apply flows. */
(function () {
  const OT = window.OT;
  const state = OT.state;
  const data = OT.data;
  const esc = OT.esc;
  const icon = OT.icon;

  let createTint = 'lime';
  let pendingConfirm = null;
  let scanning = false;
  let updateTimer = null;
  let driverTimer = null;
  let driverScanning = false;

  const clone = (value) => JSON.parse(JSON.stringify(value));
  const titleCase = (value) => String(value || '').charAt(0).toUpperCase() + String(value || '').slice(1);
  const formatTime = () => {
    const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
    return `Today, ${clock}`;
  };
  const slugify = (value) => String(value || 'profile').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 42) || 'profile';
  const findProfile = (id) => data.profiles.find((profile) => profile.id === id);
  const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
  const initials = (name) => String(name || 'OP').split(/\s+/).map((word) => word[0]).slice(0, 2).join('').toUpperCase();

  function paint() {
    const y = window.scrollY;
    OT.core.renderPage({ scroll: false });
    window.scrollTo({ top: y, left: 0, behavior: 'auto' });
  }

  function addHistory(entry) {
    state.history.unshift(Object.assign({
      id: `h-${Date.now()}-${Math.floor(Math.random() * 900)}`,
      time: formatTime(),
      status: 'Applied',
      undoable: false,
      kind: 'system',
      icon: 'check',
      tone: 'lime'
    }, entry));
    if (state.history.length > 30) state.history.length = 30;
  }

  function syncUpdateIndicators() {
    const any = OT.core.isUpdateAvailable() || OT.core.driverUpdateCount() > 0;
    document.querySelectorAll('.notif-dot').forEach((dot) => { dot.hidden = !any; });
  }

  /* Values and labels --------------------------------------- */
  const settingLabels = {
    cpu: {
      boost: 'CPU boost', coreParking: 'Core parking', cstates: 'Deep C-states',
      ppt: 'Package power limit', tempLimit: 'Thermal limit'
    },
    gpu: {
      powerLimit: 'Power limit', coreOffset: 'Core clock offset', memOffset: 'Memory clock offset',
      voltage: 'Voltage target', fanMode: 'Fan profile', tempTarget: 'Temperature target',
      stabilityAlerts: 'Stability monitoring'
    },
    customize: {
      theme: 'Windows mode', accent: 'Accent color', transparency: 'Window transparency',
      taskbarAlign: 'Taskbar alignment', showSearch: 'Search on taskbar', showWidgets: 'Widgets panel',
      fileExtensions: 'Show file extensions', hiddenFiles: 'Show hidden files',
      compactView: 'Compact Explorer spacing', notificationBanners: 'Notification banners',
      suggestions: 'Tips & suggestions', animations: 'Interface animations'
    }
  };

  function formatSettingValue(scope, key, value) {
    if (typeof value === 'boolean') return value ? 'On' : 'Off';
    if (key === 'ppt') return `${value} W`;
    if (key === 'tempLimit' || key === 'tempTarget') return `${value} °C`;
    if (key === 'powerLimit') return `${value}%`;
    if (key === 'voltage') return `${value} mV`;
    if (key === 'coreOffset' || key === 'memOffset') return `${value > 0 ? '+' : ''}${value} MHz`;
    if (key === 'accent') return titleCase(value);
    return String(value);
  }

  function draftChanges(scope) {
    if (scope === 'tweaks') {
      return data.tweakGroups.flatMap((group) => group.items
        .filter((item) => state.tweaks[item.id] !== state.tweaksApplied[item.id])
        .map((item) => ({
          key: item.id, label: item.name,
          from: formatSettingValue('tweaks', item.id, state.tweaksApplied[item.id]),
          to: formatSettingValue('tweaks', item.id, state.tweaks[item.id]),
          restart: Boolean(item.restart)
        })));
    }
    if (scope === 'bios') {
      return OT.biosSettings
        .filter((setting) => !setting.locked && state.bios[setting.key] !== state.biosApplied[setting.key])
        .map((setting) => ({
          key: setting.key, label: setting.name,
          from: state.biosApplied[setting.key], to: state.bios[setting.key],
          restart: setting.restart
        }));
    }
    const labels = settingLabels[scope] || {};
    return Object.keys(labels)
      .filter((key) => state[scope][key] !== state[scope + 'Applied'][key])
      .map((key) => ({
        key, label: labels[key],
        from: formatSettingValue(scope, key, state[scope + 'Applied'][key]),
        to: formatSettingValue(scope, key, state[scope][key]),
        restart: false
      }));
  }

  const tuningMeta = {
    cpu: {
      icon: 'cpu', kicker: 'Review CPU changes', title: 'Every change, before it applies.',
      copy: 'Supported controls for your Ryzen 7 7800X3D through the Windows power interface.',
      action: 'Apply CPU changes', historyTitle: 'CPU settings updated', kind: 'cpu',
      toast: 'CPU changes applied', toastDetail: 'Previous values were saved. You can undo this from Activity.',
      notes: [
        'These changes apply at the Windows level. If a pending restart appears, restart before making further tuning changes.',
        'Results vary by cooling and workload. OneForAll Tune does not promise a specific performance gain.'
      ]
    },
    gpu: {
      icon: 'gpu', kicker: 'Review GPU changes', title: 'More control, with a way back.',
      copy: 'These values use the NVIDIA driver interface. Nothing is written until you confirm.',
      action: 'Apply GPU changes', historyTitle: 'GPU settings updated', kind: 'gpu',
      toast: 'GPU changes applied', toastDetail: 'Previous values were saved. Run a stability check if you changed clocks.',
      notes: [
        'Clock offsets, memory clocks, and undervolts are experimental on some cards. Run the stability check after applying, and revert if you see artefacts or driver resets.',
        'A higher power limit does not guarantee higher performance. Thermals, silicon quality, and the workload all matter.'
      ]
    },
    bios: {
      icon: 'sliders', kicker: 'Review BIOS changes', title: 'Firmware changes, on the record.',
      copy: 'OneForAll Tune verified these settings against your board and firmware before showing them.',
      action: 'Save BIOS changes', historyTitle: 'BIOS settings queued', kind: 'bios', status: 'Pending restart',
      toast: 'BIOS changes saved', toastDetail: 'Restart to finish applying. Previous firmware values were saved.',
      notes: [
        'A restart is required. Some boards ask you to confirm the change during POST.',
        'If the PC does not boot, clear CMOS and load optimized defaults. The recovery guide stays available in Activity.'
      ]
    },
    customize: {
      icon: 'palette', kicker: 'Review appearance changes', title: 'A preview, then the real thing.',
      copy: 'These are reversible Windows interface preferences. Your tuning settings are not affected.',
      action: 'Apply appearance changes', historyTitle: 'Windows appearance updated', kind: 'customize',
      toast: 'Appearance applied', toastDetail: 'Explorer may refresh briefly. Undo any change from Activity.',
      notes: [
        'Explorer can flash briefly while appearance settings refresh. Open windows are not closed.',
        'The live preview is illustrative; Windows may render some details slightly differently.'
      ]
    },
    tweaks: {
      icon: 'sliders', kicker: 'Review Windows tweaks', title: 'Every tweak, before it applies.',
      copy: 'These are staged Windows-level changes. Nothing is written until you confirm.',
      action: 'Apply tweaks', historyTitle: 'Windows tweaks updated', kind: 'tweaks',
      toast: 'Tweaks applied', toastDetail: 'Previous values were saved. Restart or sign out if a tweak asks for it.',
      notes: [
        'Some tweaks need a restart or sign-out before Windows shows the change.',
        'Tweaks marked with an info warning can affect apps, VPNs, older network shares, or security features. Review the risk note and test the result.',
        'Every changed value is saved locally first. Open Activity to undo the whole batch.'
      ]
    }
  };

  function reviewRows(changes) {
    return changes.map((change) => `<div class="review-change">
      <span class="review-change-label">${esc(change.label)}</span>
      <span class="review-change-values"><span class="from">${esc(change.from)}</span>${icon('arrowRight')}<span class="to">${esc(change.to)}</span></span>
    </div>`).join('');
  }

  function noteBox(text) {
    return `<div class="review-notes">${icon('warning')}<span>${text}</span></div>`;
  }

  function restoreLine(label) {
    return `<div class="review-restore">
      <span class="check is-checked">${icon('check')}</span>
      <div class="review-restore-copy"><strong>Create a restore point first</strong><span>${esc(label || 'A local snapshot of the previous values is saved before this change.')}</span></div>
    </div>`;
  }

  /* Tuning review and apply --------------------------------- */
  function openTuningReview(scope) {
    const meta = tuningMeta[scope];
    if (!meta) return;
    const changes = draftChanges(scope);
    if (!changes.length) {
      OT.core.toast('Nothing to review', 'Adjust at least one setting first.', 'info');
      return;
    }
    const restart = changes.some((change) => change.restart);
    const notes = meta.notes.map(noteBox).join('');
    OT.core.openModal(`<div class="modal-head">
        <div class="modal-head-copy">
          <span class="modal-kicker">${meta.kicker}</span>
          <h2 class="modal-title">${meta.title}</h2>
          <p class="modal-desc">Every value below is compared with what is currently active. Nothing changes until you confirm.</p>
        </div>
        <button class="modal-close" data-action="close-modal" aria-label="Close review">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <div class="review-hero">
          <span class="review-icon">${icon(meta.icon)}</span>
          <div class="review-hero-copy"><strong>${meta.copy}</strong><span>${plural(changes.length, 'setting')} will change${restart ? ' · restart required' : ''}.</span></div>
          <span class="pill ${restart ? 'warning' : 'success'}">${restart ? 'Restart needed' : 'Ready'}</span>
        </div>
        <div class="review-section">
          <div class="review-section-head"><h4>Before → after</h4><span class="pill neutral">${plural(changes.length, 'change')}</span></div>
          <div class="review-changes">${reviewRows(changes)}</div>
        </div>
        ${restoreLine(restart ? 'The previous firmware values are stored locally before writing.' : undefined)}
        ${notes}
        <div class="review-section">
          <div class="review-section-head"><h4>Safety check</h4><span class="pill success">${icon('shield')} Reversible</span></div>
          <div class="preview-info">${icon('info')}<span>OneForAll Tune will not run this in the background. If something feels unstable, open Activity and undo the last change.</span></div>
        </div>
      </div>
      <div class="modal-footer">
        <span class="review-footer-hint">${icon('shield')} Confirmation required</span>
        <div class="modal-footer-actions">
          <button class="btn btn-secondary" data-action="close-modal">Cancel</button>
          <button class="btn btn-primary" data-action="confirm-${scope}">${meta.action} ${icon('arrowRight')}</button>
        </div>
      </div>`, { className: 'modal-lg', label: meta.kicker });
  }

  function applyTuning(scope) {
    const meta = tuningMeta[scope];
    const changes = draftChanges(scope);
    if (!meta || !changes.length) return;
    if (OT.backend && OT.backend.ready) {
      applyTuningLive(scope, meta, changes);
      return;
    }
    const snapshot = {
      type: 'tuning', scope,
      draft: clone(state[scope]),
      applied: clone(state[scope + 'Applied'])
    };
    state[scope + 'Applied'] = clone(state[scope]);
    addHistory({
      icon: meta.icon, tone: scope === 'bios' ? 'sand' : scope === 'gpu' ? 'sky' : 'lime',
      title: meta.historyTitle,
      detail: `${plural(changes.length, 'setting')} changed · Restore point created`,
      status: meta.status || 'Applied', undoable: true, kind: meta.kind, snapshot
    });
    OT.core.closeModal();
    paint();
    OT.core.toast(meta.toast, meta.toastDetail, 'checkCircle');
  }

  async function applyTuningLive(scope, meta, changes) {
    const button = document.querySelector(`[data-action="confirm-${scope}"]`);
    const original = button ? button.innerHTML : '';
    if (button) {
      button.disabled = true;
      button.innerHTML = `<span class="btn-icon-spin">${icon('refresh')}</span> Applying…`;
    }
    const values = {};
    if (scope === 'tweaks') {
      Object.keys(state.tweaks).forEach((key) => {
        if (state.tweaks[key] !== state.tweaksApplied[key]) values[key] = state.tweaks[key];
      });
    } else {
      Object.assign(values, clone(state[scope]));
    }
    try {
      const result = await OT.backend.applyTuning(scope, values);
      const results = (result && result.results) || [];
      const ok = results.filter((item) => item.ok);
      const failed = results.filter((item) => !item.ok);
      if (scope === 'tweaks') {
        ok.forEach((item) => { state.tweaksApplied[item.id] = clone(state.tweaks[item.id]); });
      } else if (scope === 'customize') {
        ok.forEach((item) => { state.customizeApplied[item.id] = clone(state.customize[item.id]); });
      } else if (scope === 'cpu') {
        ok.forEach((item) => { state.cpuApplied[item.id] = clone(state.cpu[item.id]); });
      }
      if (ok.length) {
        const snapshot = {
          type: 'tuning', scope,
          draft: clone(state[scope]),
          applied: clone(state[scope + 'Applied'])
        };
        addHistory({
          icon: meta.icon, tone: scope === 'bios' ? 'sand' : scope === 'gpu' ? 'sky' : 'lime',
          title: meta.historyTitle,
          detail: `${plural(ok.length, 'setting')} changed${failed.length ? ` · ${failed.length} skipped` : ''} · ${result.undoable === false ? 'manual recovery may be needed' : 'undo available'}`,
          status: meta.status || 'Applied', undoable: result.undoable !== false, kind: meta.kind,
          snapshot, batchId: result.batchId
        });
        OT.core.closeModal();
        paint();
        OT.core.toast(meta.toast, failed.length
          ? `${plural(ok.length, 'setting')} applied. ${failed.length} skipped — ${failed[0].message || 'needs a manual step on this PC.'}`
          : meta.toastDetail, failed.length ? 'warning' : 'checkCircle');
        if (failed.length > 1) {
          OT.core.toast('Some settings need a manual step', failed.slice(0, 3).map((item) => `${item.id}: ${item.message}`).join(' · '), 'warning');
        }
        return;
      }
      OT.core.closeModal();
      addHistory({
        icon: meta.icon, tone: 'sand', title: meta.historyTitle,
        detail: failed.length ? (failed[0].message || 'Needs a manual step on this PC') : 'No supported controls on this PC',
        status: 'Guidance', undoable: false, kind: meta.kind
      });
      paint();
      OT.core.toast('Nothing was changed', failed.length ? (failed[0].message || 'These controls need a manual step on this PC.') : 'These controls need a manual step on this PC.', 'info');
    } catch (error) {
      if (button) {
        button.disabled = false;
        button.innerHTML = original;
      }
      OT.core.toast('Could not apply changes', error && error.message ? error.message : 'The local server did not respond.', 'warning');
    }
  }


  function applyTweakPreset(name) {
    const preset = data.tweakPresets[name] || [];
    Object.keys(state.tweaks).forEach((key) => {
      if (key === 'dns') return;
      state.tweaks[key] = preset.includes(key);
    });
    state.tweaks.dns = 'Automatic';
    paint();
    if (name === 'clear') {
      OT.core.toast('Tweaks cleared', 'All tweaks are staged as off. Nothing was applied.', 'info');
    } else {
      OT.core.toast(`${titleCase(name)} preset staged`, `${preset.length} tweaks staged. Review before applying.`, 'info');
    }
  }

  function discardDraft(scope) {
    state[scope] = clone(state[scope + 'Applied']);
    paint();
    OT.core.toast('Unsaved changes discarded', 'This page now matches what is active on the PC.', 'rotate');
  }

  function loadDefaults(scope) {
    const defaults = data[scope + 'Defaults'];
    if (!defaults) return;
    state[scope] = clone(defaults);
    paint();
    OT.core.toast('Defaults loaded', 'Review every change before you apply them.', 'rotate');
  }

  /* Profiles ------------------------------------------------ */
  function profileWarning(profile) {
    return profile.compatibility.includes('Requires') || profile.compatibility.includes('needed');
  }

  const profileAppIds = {
    'PowerToys': 'powertoys',
    'Windows Terminal': 'terminal',
    'Blender': 'blender',
    'OBS Studio': 'obs',
    'Discord': 'discord',
    'Brave': 'brave'
  };

  function profileAppLogo(name) {
    const id = profileAppIds[name];
    const src = data.appLogos[id];
    if (!src) return '';
    const light = data.appLogosLight[id];
    return `<span class="app-logo has-image profile-change-logo" title="${esc(name)}">
      <img class="logo-base${light ? ' has-alt' : ''}" src="${src}" alt="" loading="lazy" />
      ${light ? `<img class="logo-alt" src="${light}" alt="" loading="lazy" />` : ''}
    </span>`;
  }

  function profileSettingsCount(profile) {
    return profile.changes.reduce((total, group) => total + group.items.length, 0);
  }

  function openProfilePreview(id) {
    const profile = findProfile(id);
    if (!profile) return;
    const active = state.activeProfile === profile.id;
    const warn = profileWarning(profile);
    const groups = profile.changes.map((group) => `<div class="change-group">
      <div class="change-group-head">${icon(group.icon || 'sliders')}<strong>${esc(group.group)}</strong><span class="pill neutral">${group.items.length}</span></div>
      ${group.items.map((item) => `<div class="change-row">
        ${group.group === 'Applications' ? profileAppLogo(item[0]) : ''}
        <span class="change-row-label">${esc(item[0])}</span>
        <span class="change-row-value">${esc(item[1])}</span>
      </div>`).join('')}
    </div>`).join('');
    OT.core.openModal(`<div class="profile-preview-layout">
      <aside class="profile-preview-hero art-${esc((profile.category || 'Everyday').toLowerCase())}">
        <div class="profile-hero-top">
          <span class="profile-hero-icon">${icon(profile.icon)}</span>
          <span class="profile-hero-category">${esc(profile.category)}${active ? ' · Active' : ''}</span>
        </div>
        <div class="profile-hero-copy">
          <span class="profile-hero-kicker">${icon('layers')} ${esc(profile.reason || 'Community profile')}</span>
          <h2>${esc(profile.name)}</h2>
          <p>${esc(profile.useCase)}</p>
          <div class="profile-card-tags">${(profile.tags || []).map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>
        </div>
        <div class="profile-hero-meta">
          <div class="profile-hero-meta-row"><span>Author</span><strong>${esc(profile.author)}</strong></div>
          <div class="profile-hero-meta-row"><span>Version</span><strong>v${esc(profile.version)}</strong></div>
          <div class="profile-hero-meta-row"><span>Changes</span><strong>${profileSettingsCount(profile)} settings</strong></div>
          <div class="profile-hero-meta-row"><span>Restore point</span><strong>Included</strong></div>
        </div>
      </aside>
      <div class="profile-preview-content">
        <div class="profile-preview-head">
          <div class="profile-preview-head-copy">
            <h3>What this profile changes</h3>
            <p>Preview only — nothing has been written to your PC.</p>
          </div>
          <button class="modal-close" data-action="close-modal" aria-label="Close profile">${icon('x')}</button>
        </div>
        <div class="profile-preview-scroll">
          <div class="compat-banner ${warn ? 'warn' : ''}">
            ${icon(warn ? 'warning' : 'checkCircle')}
            <span>${esc(profile.compatibility)}</span>
            <span class="pill ${warn ? 'warning' : 'success'}">${warn ? 'Check fit' : 'Compatible'}</span>
          </div>
          <p class="preview-description">${esc(profile.description)}</p>
          <div class="change-groups">${groups}</div>
          <div class="preview-info">${icon('info')}<span>Profiles are a starting point, not a guarantee. You can refine every compatible control before or after applying.</span></div>
          <div class="preview-restore">
            <span class="check is-checked">${icon('check')}</span>
            <div class="preview-restore-copy"><strong>Create a restore point</strong><span>A snapshot of the previous values is saved locally before the profile is applied.</span></div>
          </div>
          ${warn ? `<div class="profile-mismatch-note">${icon('warning')}<span>This profile mentions hardware or a feature OneForAll Tune could not fully verify. You can still review the changes, but check the compatibility note first.</span></div>` : ''}
          ${active ? `<div class="preview-info">${icon('checkCircle')}<span>This profile is active now. Applying it again will re-run the same review and replace the current values for the controls it covers.</span></div>` : ''}
        </div>
        <div class="profile-preview-footer">
          <div class="left-actions">
            <button class="btn btn-ghost" data-action="share-profile" data-id="${profile.id}">${icon('share')} Share</button>
            <button class="btn btn-ghost" data-action="export-profile" data-id="${profile.id}">${icon('download')} Export</button>
          </div>
          <div class="right-actions">
            <button class="btn btn-secondary" data-action="close-modal">Cancel</button>
            <button class="btn btn-primary" data-action="review-profile" data-id="${profile.id}">${icon('shield')} ${active ? 'Re-apply' : 'Apply'} profile</button>
          </div>
        </div>
      </div>
    </div>`, { className: 'profile-preview-modal', label: profile.name });
  }

  function openProfileReview(id) {
    const profile = findProfile(id);
    if (!profile) return;
    const warn = profileWarning(profile);
    const pending = OT.changeCount.cpu() + OT.changeCount.gpu();
    const changes = profile.changes.map((group) => `<div class="change-group">
      <div class="change-group-head">${icon(group.icon || 'sliders')}<strong>${esc(group.group)}</strong><span class="pill neutral">${group.items.length}</span></div>
      ${group.items.map((item) => `<div class="change-row">
        ${group.group === 'Applications' ? profileAppLogo(item[0]) : ''}
        <span class="change-row-label">${esc(item[0])}</span>
        <span class="change-row-value">${esc(item[1])}</span>
      </div>`).join('')}
    </div>`).join('');
    OT.core.openModal(`<div class="modal-head">
        <div class="modal-head-copy">
          <span class="modal-kicker">Review profile</span>
          <h2 class="modal-title">Apply ${esc(profile.name)}?</h2>
          <p class="modal-desc">You are reviewing a profile from ${esc(profile.author)}. This is the last step before anything changes.</p>
        </div>
        <button class="modal-close" data-action="close-modal" aria-label="Close review">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <div class="review-hero">
          <span class="review-icon">${icon(profile.icon)}</span>
          <div class="review-hero-copy"><strong>${esc(profile.description)}</strong><span>${profileSettingsCount(profile)} settings · ${esc(profile.useCase)}</span></div>
          <span class="pill ${warn ? 'warning' : 'success'}">${warn ? 'Check fit' : 'Compatible'}</span>
        </div>
        <div class="review-section">
          <div class="review-section-head"><h4>What will change</h4><span class="pill neutral">${plural(profileSettingsCount(profile), 'setting')}</span></div>
          <div class="change-groups">${changes}</div>
        </div>
        ${restoreLine('Every affected value is saved locally before this profile is applied.')}
        ${pending ? noteBox(`You have ${plural(pending, 'unsaved change')} in the tuning pages. Applying this profile replaces those draft values.`) : ''}
        ${warn ? noteBox('This profile includes hardware or features OneForAll Tune could not fully verify on your PC. You can apply it, but review the compatibility warning and test the result.') : ''}
        ${noteBox('A profile never runs in the background. It only applies after you confirm this review. Results vary by hardware and workload.')}
      </div>
      <div class="modal-footer">
        <span class="review-footer-hint">${icon('shield')} Confirmation required</span>
        <div class="modal-footer-actions">
          <button class="btn btn-secondary" data-action="close-modal">Cancel</button>
          <button class="btn btn-primary" data-action="confirm-apply-profile" data-id="${profile.id}">Apply profile ${icon('arrowRight')}</button>
        </div>
      </div>`, { className: 'modal-lg', label: `Apply ${profile.name}` });
  }

  const profileEffects = {
    everyday: {
      cpu: { boost: true, coreParking: true, cstates: true, ppt: 120, tempLimit: 89 },
      gpu: { powerLimit: 100, fanMode: 'Auto', tempTarget: 83, stabilityAlerts: true }
    },
    creator: {
      cpu: { boost: true, ppt: 142, tempLimit: 89 },
      gpu: { powerLimit: 105, fanMode: 'Performance', tempTarget: 83 }
    },
    fortnite: {
      cpu: { coreParking: false, boost: true, ppt: 120 },
      gpu: { powerLimit: 105, fanMode: 'Auto', tempTarget: 83 }
    },
    quiet: {
      cpu: { ppt: 95, tempLimit: 89 },
      gpu: { powerLimit: 85, fanMode: 'Quiet', tempTarget: 80 }
    },
    blender: {
      cpu: { ppt: 130, tempLimit: 87 },
      gpu: { powerLimit: 100, fanMode: 'Performance', tempTarget: 80 }
    },
    stream: {
      cpu: { coreParking: false },
      gpu: { powerLimit: 100, fanMode: 'Auto', tempTarget: 83 }
    }
  };

  function applyProfile(profile) {
    if (OT.backend && OT.backend.ready) {
      applyProfileLive(profile);
      return;
    }
    const snapshot = {
      type: 'profile',
      activeProfile: state.activeProfile,
      cpu: clone(state.cpu), cpuApplied: clone(state.cpuApplied),
      gpu: clone(state.gpu), gpuApplied: clone(state.gpuApplied)
    };
    const effect = profileEffects[profile.id];
    if (effect) {
      if (effect.cpu) {
        state.cpu = Object.assign(clone(state.cpuApplied), effect.cpu);
        state.cpuApplied = clone(state.cpu);
      }
      if (effect.gpu) {
        state.gpu = Object.assign(clone(state.gpuApplied), effect.gpu);
        state.gpuApplied = clone(state.gpu);
      }
    }
    state.activeProfile = profile.id;
    addHistory({
      icon: 'layers', tone: 'lime', title: `${profile.name} applied`,
      detail: `${profileSettingsCount(profile)} settings changed · Restore point created`,
      status: 'Applied', undoable: true, kind: 'profile', snapshot
    });
    OT.core.closeModal();
    paint();
    OT.core.toast(`${profile.name} is now active`, 'Every changed value is listed in Activity with a one-click undo.', 'checkCircle');
  }

  async function applyProfileLive(profile) {
    const effect = profileEffects[profile.id];
    const snapshot = {
      type: 'profile',
      activeProfile: state.activeProfile,
      cpu: clone(state.cpu), cpuApplied: clone(state.cpuApplied),
      gpu: clone(state.gpu), gpuApplied: clone(state.gpuApplied)
    };
    let applied = 0;
    let batchId = null;
    let undoable = false;
    if (effect && effect.cpu) {
      try {
        const values = Object.assign(clone(state.cpuApplied), effect.cpu);
        const result = await OT.backend.applyTuning('cpu', values);
        const ok = ((result && result.results) || []).filter((item) => item.ok);
        ok.forEach((item) => {
          state.cpu[item.id] = clone(values[item.id]);
          state.cpuApplied[item.id] = clone(values[item.id]);
        });
        applied = ok.length;
        batchId = result.batchId;
        undoable = result.undoable !== false;
      } catch (error) {
        OT.core.toast('Could not apply the profile', error && error.message ? error.message : 'The local server did not respond.', 'warning');
        return;
      }
    }
    state.activeProfile = profile.id;
    addHistory({
      icon: 'layers', tone: 'lime', title: `${profile.name} applied`,
      detail: applied
        ? `${plural(applied, 'CPU control')} applied · GPU and BIOS entries are guidance only`
        : 'Workspace updated · GPU and BIOS entries are guidance only',
      status: applied ? 'Applied' : 'Guidance', undoable, kind: 'profile', snapshot,
      batchId
    });
    OT.core.closeModal();
    paint();
    OT.core.toast(`${profile.name} is now active`, applied
      ? `${plural(applied, 'CPU control')} applied. GPU and BIOS entries in this profile are guidance only — use your vendor tools or firmware.`
      : 'GPU and BIOS entries in this profile are guidance only — use your vendor tools or firmware.', 'checkCircle');
  }


  function buildProfileChanges() {
    return [
      {
        group: 'CPU', icon: 'cpu', items: [
          ['Package power limit', `${state.cpuApplied.ppt} W`],
          ['Thermal limit', `${state.cpuApplied.tempLimit} °C`],
          ['CPU boost', state.cpuApplied.boost ? 'On' : 'Off']
        ]
      },
      {
        group: 'GPU', icon: 'gpu', items: [
          ['Power limit', `${state.gpuApplied.powerLimit}%`],
          ['Fan profile', state.gpuApplied.fanMode],
          ['Temperature target', `${state.gpuApplied.tempTarget} °C`]
        ]
      },
      {
        group: 'Windows', icon: 'monitor', items: [
          ['Windows mode', state.customizeApplied.theme],
          ['Taskbar alignment', state.customizeApplied.taskbarAlign],
          ['Accent color', titleCase(state.customizeApplied.accent)]
        ]
      }
    ];
  }

  const tintColors = {
    lime: '#c9ebe5', peach: '#f1c7a8', sky: '#c4dced',
    lavender: '#d9cdec', mint: '#c8e4d6', rose: '#efc8c6'
  };

  function openCreateProfile() {
    createTint = 'lime';
    OT.core.openModal(`<div class="modal-head">
        <div class="modal-head-copy">
          <span class="modal-kicker">New profile</span>
          <h2 class="modal-title">Save your setup as a profile</h2>
          <p class="modal-desc">This captures your current applied CPU, GPU and Windows appearance values. Nothing is changed.</p>
        </div>
        <button class="modal-close" data-action="close-modal" aria-label="Close">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <div class="create-profile-form">
          <div class="field">
            <label for="cp-name">Profile name</label>
            <input class="input" id="cp-name" type="text" maxlength="50" placeholder="e.g. Blender evenings" data-autofocus />
          </div>
          <div class="field">
            <label for="cp-description">Description <span class="field-hint">(optional)</span></label>
            <textarea class="textarea" id="cp-description" maxlength="180" placeholder="What is this setup for?"></textarea>
          </div>
          <div class="form-row">
            <div class="field">
              <label for="cp-category">Category</label>
              <select class="select" id="cp-category">
                <option>Everyday</option><option>Gaming</option><option>Creative</option><option>Community</option>
              </select>
            </div>
            <div class="field">
              <label for="cp-usecase">Use case <span class="field-hint">(optional)</span></label>
              <input class="input" id="cp-usecase" type="text" maxlength="40" placeholder="3D modelling · Rendering" />
            </div>
          </div>
          <div class="create-profile-note">${icon('info')}<span>Profiles store the settings shown in this prototype. They do not include personal files, device identifiers, or anything from your account.</span></div>
          <div class="create-profile-note">${icon('shield')}<span>Sharing exports only the profile definition. Applying it on another PC always shows the same review step first.</span></div>
        </div>
      </div>
      <div class="modal-footer">
        <span class="review-footer-hint">${icon('checkCircle')} Current values captured</span>
        <div class="modal-footer-actions">
          <button class="btn btn-secondary" data-action="close-modal">Cancel</button>
          <button class="btn btn-primary" data-action="save-profile">Save profile ${icon('arrowRight')}</button>
        </div>
      </div>`, { className: 'modal-lg', label: 'Create profile' });
  }

  function saveProfile() {
    const nameInput = document.getElementById('cp-name');
    const name = nameInput ? nameInput.value.trim() : '';
    if (!name) {
      if (nameInput) nameInput.focus();
      OT.core.toast('Give the profile a name', 'A short name makes it easier to find later.', 'info');
      return;
    }
    const descriptionInput = document.getElementById('cp-description');
    const categoryInput = document.getElementById('cp-category');
    const useCaseInput = document.getElementById('cp-usecase');
    const category = categoryInput ? categoryInput.value : 'Everyday';
    const useCase = useCaseInput && useCaseInput.value.trim() ? useCaseInput.value.trim() : `${category} · Custom`;
    const description = descriptionInput && descriptionInput.value.trim()
      ? descriptionInput.value.trim()
      : 'A custom profile built from your current OneForAll Tune configuration.';
    const profile = {
      id: `${slugify(name)}-${Date.now().toString(36)}`,
      name: name.slice(0, 50), category, author: 'Alex Rivera', version: '1.0',
      icon: 'sliders', tint: createTint, description: description.slice(0, 180),
      reason: 'Created by you', tags: ['Custom', 'Your setup'],
      compatibility: 'Compatible with your hardware', useCase,
      changes: buildProfileChanges()
    };
    data.profiles.push(profile);
    OT.core.updateProfileCount();
    OT.core.closeModal();
    state.profileFilter = 'All';
    OT.core.navigate('profiles');
    OT.core.toast('Profile saved', `${profile.name} is in your library. Applying it always starts with a review.`, 'checkCircle');
  }

  function normalizeImportedProfile(raw) {
    const source = raw && raw.profile ? raw.profile : raw;
    if (!source || typeof source.name !== 'string' || !Array.isArray(source.changes)) {
      throw new Error('Not a OneForAll Tune profile');
    }
    const changes = source.changes.slice(0, 6).map((group) => {
      if (!group || !Array.isArray(group.items)) return null;
      const items = group.items.slice(0, 12).map((item) => {
        if (!Array.isArray(item) || item.length < 2) return null;
        return [String(item[0]).slice(0, 60), String(item[1]).slice(0, 80)];
      }).filter(Boolean);
      return items.length ? {
        group: String(group.group || 'Settings').slice(0, 24),
        icon: typeof group.icon === 'string' && OT.Icons[group.icon] ? group.icon : 'sliders',
        items
      } : null;
    }).filter(Boolean);
    if (!changes.length) throw new Error('Profile has no changes');
    const categories = ['Gaming', 'Creative', 'Everyday', 'Community'];
    const tints = Object.keys(tintColors);
    return {
      id: `${slugify(source.name)}-import-${Date.now().toString(36)}`,
      name: String(source.name).slice(0, 50),
      category: categories.includes(source.category) ? source.category : 'Community',
      author: String(source.author || 'Imported profile').slice(0, 30),
      version: String(source.version || '1.0').slice(0, 12),
      icon: typeof source.icon === 'string' && OT.Icons[source.icon] ? source.icon : 'layers',
      tint: tints.includes(source.tint) ? source.tint : 'sky',
      description: String(source.description || 'An imported OneForAll Tune profile. Review it before applying.').slice(0, 180),
      reason: 'Imported profile', tags: ['Imported', 'Community'],
      compatibility: 'Compatibility check needed',
      useCase: String(source.useCase || 'Imported profile').slice(0, 40),
      changes
    };
  }

  function importProfileFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const profile = normalizeImportedProfile(JSON.parse(String(reader.result)));
        data.profiles.push(profile);
        OT.core.updateProfileCount();
        state.profileFilter = 'All';
        OT.core.navigate('profiles');
        OT.core.toast('Profile imported', `${profile.name} is ready to review. Nothing was applied.`, 'download');
      } catch (error) {
        OT.core.toast('Could not import that file', 'Choose a OneForAll Tune profile JSON exported from this app.', 'warning');
      }
    };
    reader.onerror = () => OT.core.toast('Could not read the file', 'Try exporting the profile again.', 'warning');
    reader.readAsText(file);
  }

  function exportProfile(profile) {
    if (!profile) return;
    downloadFile(`${slugify(profile.name)}.oneforall-tune.json`, JSON.stringify({
      oneforallTune: 1, exportedAt: new Date().toISOString(), profile
    }, null, 2), 'application/json');
    OT.core.toast('Profile exported', 'Share the file or import it on another PC.', 'download');
  }

  function shareProfile(profile) {
    if (!profile) return;
    try {
      const packed = btoa(encodeURIComponent(JSON.stringify({ oneforallTune: 1, profile })));
      const url = `${location.href.split('#')[0]}#profile=${packed}`;
      copyText(url).then((ok) => {
        if (ok) OT.core.toast('Share link copied', 'It opens a compatibility review, never an automatic apply.', 'share');
        else OT.core.toast('Could not copy the link', 'Use Export to share the profile file instead.', 'warning');
      });
    } catch (error) {
      OT.core.toast('Could not create a link', 'Use Export to share the profile file instead.', 'warning');
    }
  }

  function importSharedProfile() {
    if (!location.hash.startsWith('#profile=')) return false;
    try {
      const raw = JSON.parse(decodeURIComponent(atob(location.hash.slice(9))));
      const profile = normalizeImportedProfile(raw);
      data.profiles.push(profile);
      history.replaceState(null, '', location.pathname + location.search);
      state.page = 'profiles';
      state.profileFilter = 'All';
      window.setTimeout(() => OT.core.toast('Shared profile added', `${profile.name} is ready to review. Nothing was applied.`, 'download'), 320);
      return true;
    } catch (error) {
      history.replaceState(null, '', location.pathname + location.search);
      window.setTimeout(() => OT.core.toast('That share link could not be opened', 'Ask the sender to export the profile file instead.', 'warning'), 320);
      return false;
    }
  }

  /* Cleanup ------------------------------------------------- */
  function toggleCleanup(id) {
    const selected = new Set(state.cleanup.selected);
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    state.cleanup.selected = Array.from(selected);
    paint();
  }

  function selectRecommendedCleanup() {
    const recommended = data.cleanupItems.filter((item) => item.recommended).map((item) => item.id);
    state.cleanup.selected = recommended;
    paint();
    OT.core.toast('Recommended set selected', `${recommended.length} low-risk items are ready for review.`, 'sparkles');
  }

  function openCleanupReview() {
    const selectedItems = data.cleanupItems.filter((item) => state.cleanup.selected.includes(item.id));
    if (!selectedItems.length) {
      OT.core.toast('Nothing selected', 'Choose at least one item to preview.', 'info');
      return;
    }
    const order = ['Preinstalled apps', 'Startup apps', 'Background activity', 'Privacy', 'Windows features'];
    const groups = order.map((category) => ({
      category,
      items: selectedItems.filter((item) => item.category === category)
    })).filter((group) => group.items.length);
    const irreversible = selectedItems.filter((item) => !item.reversible).length;
    const size = selectedItems.reduce((total, item) => {
      const match = /^(\d+)\s*MB/.exec(item.size);
      return total + (match ? Number(match[1]) : 0);
    }, 0);
    const groupMarkup = groups.map((group) => `<div class="cleanup-review-group">
      <div class="cleanup-review-group-head"><span>${esc(group.category)}</span><span>${group.items.length} selected</span></div>
      ${group.items.map((item) => `<div class="cleanup-review-row">
        ${icon(item.reversible ? 'checkCircle' : 'warning')}
        <span>${esc(item.name)}</span>
        <span class="tag">${item.reversible ? 'Restorable' : 'Not reversible'}</span>
      </div>`).join('')}
    </div>`).join('');
    OT.core.openModal(`<div class="modal-head">
        <div class="modal-head-copy">
          <span class="modal-kicker">Review cleanup</span>
          <h2 class="modal-title">Exactly what will change.</h2>
          <p class="modal-desc">OneForAll Tune will disable the selected items and keep a readable summary. Review the warnings before confirming.</p>
        </div>
        <button class="modal-close" data-action="close-modal" aria-label="Close review">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <div class="review-hero">
          <span class="review-icon">${icon('sparkles')}</span>
          <div class="review-hero-copy"><strong>${plural(selectedItems.length, 'item')} selected</strong><span>${groups.length} categories · ${size ? `${size} MB tracked` : 'Mostly Windows preferences'}</span></div>
          <span class="pill success">${state.cleanup.restorePoint ? 'Restore point on' : 'No restore point'}</span>
        </div>
        <div class="review-metric-row">
          <div class="review-metric"><span>ITEMS</span><strong>${selectedItems.length}</strong></div>
          <div class="review-metric"><span>RECLAIMABLE</span><strong>${size ? size + ' MB' : '—'}</strong></div>
          <div class="review-metric"><span>IRREVERSIBLE</span><strong>${irreversible}</strong></div>
        </div>
        <div class="cleanup-review-list">${groupMarkup}</div>
        ${state.cleanup.restorePoint ? restoreLine('A Windows restore point is created before any selected item changes.') : noteBox('You turned off the restore point for this pass. Reversible items can still be undone from Activity, but system-level features may need a manual repair.')}
        ${irreversible ? noteBox(`${plural(irreversible, 'item')} cannot be automatically reverted. Windows may need a restart or a manual feature reinstall.`) : ''}
        ${noteBox('Every item remains a reviewable choice. OneForAll Tune never removes apps or changes privacy settings in the background.')}
      </div>
      <div class="modal-footer">
        <span class="review-footer-hint">${icon('shield')} Confirmation required</span>
        <div class="modal-footer-actions">
          <button class="btn btn-secondary" data-action="close-modal">Back</button>
          <button class="btn btn-primary" data-action="confirm-cleanup">Apply cleanup ${icon('arrowRight')}</button>
        </div>
      </div>`, { className: 'modal-lg', label: 'Review cleanup' });
  }

  function applyCleanup() {
    const selectedItems = data.cleanupItems.filter((item) => state.cleanup.selected.includes(item.id));
    if (!selectedItems.length) return;
    if (OT.backend && OT.backend.ready) {
      applyCleanupLive(selectedItems);
      return;
    }
    const size = selectedItems.reduce((total, item) => {
      const match = /^(\d+)\s*MB/.exec(item.size);
      return total + (match ? Number(match[1]) : 0);
    }, 0);
    const restore = state.cleanup.restorePoint;
    const snapshot = { type: 'cleanup', selected: state.cleanup.selected.slice() };
    addHistory({
      icon: 'sparkles', tone: 'peach', title: 'Windows cleanup applied',
      detail: `${plural(selectedItems.length, 'item')} changed${size ? ` · ${size} MB reclaimed` : ''}${restore ? ' · Restore point created' : ''}`,
      status: 'Applied', undoable: true, kind: 'cleanup', snapshot
    });
    state.cleanup.selected = [];
    OT.core.closeModal();
    paint();
    OT.core.toast('Cleanup applied', `${plural(selectedItems.length, 'item')} changed${restore ? '. A restore point is available.' : '.'}`, 'checkCircle');
  }

  async function applyCleanupLive(selectedItems) {
    const button = document.querySelector('[data-action="confirm-cleanup"]');
    const original = button ? button.innerHTML : '';
    if (button) {
      button.disabled = true;
      button.innerHTML = `<span class="btn-icon-spin">${icon('refresh')}</span> Applying…`;
    }
    const restore = state.cleanup.restorePoint;
    try {
      const result = await OT.backend.applyCleanup(selectedItems.map((item) => item.id), restore);
      const results = (result && result.results) || [];
      const ok = results.filter((item) => item.ok);
      const failed = results.filter((item) => !item.ok);
      const snapshot = { type: 'cleanup', selected: state.cleanup.selected.slice() };
      if (ok.length) {
        addHistory({
          icon: 'sparkles', tone: 'peach', title: 'Windows cleanup applied',
          detail: `${plural(ok.length, 'item')} changed${failed.length ? ` · ${failed.length} skipped` : ''}${restore ? ' · Restore point requested' : ''}`,
          status: 'Applied', undoable: result.undoable !== false, kind: 'cleanup', snapshot,
          batchId: result.batchId
        });
      }
      state.cleanup.selected = [];
      OT.core.closeModal();
      paint();
      if (result && result.restorePoint && result.restorePoint.ok === false) {
        OT.core.toast('Cleanup applied without a restore point', result.restorePoint.message || 'Windows did not create the restore point. Check System Protection settings.', 'warning');
      } else if (ok.length) {
        OT.core.toast('Cleanup applied', `${plural(ok.length, 'item')} changed${failed.length ? `. ${failed.length} skipped.` : restore ? '. A restore point is available.' : '.'}`, failed.length ? 'warning' : 'checkCircle');
      } else {
        OT.core.toast('Nothing was changed', failed.length ? (failed[0].message || 'These items need a manual step on this PC.') : 'These items need a manual step on this PC.', 'info');
      }
    } catch (error) {
      if (button) {
        button.disabled = false;
        button.innerHTML = original;
      }
      OT.core.toast('Could not apply cleanup', error && error.message ? error.message : 'The local server did not respond.', 'warning');
    }
  }

  /* History and recovery ------------------------------------ */
  function restoreSnapshot(snapshot) {
    if (!snapshot) return;
    if (snapshot.type === 'profile') {
      state.activeProfile = snapshot.activeProfile;
      state.cpu = clone(snapshot.cpu);
      state.cpuApplied = clone(snapshot.cpuApplied);
      state.gpu = clone(snapshot.gpu);
      state.gpuApplied = clone(snapshot.gpuApplied);
    } else if (snapshot.type === 'tuning') {
      state[snapshot.scope] = clone(snapshot.applied);
      state[snapshot.scope + 'Applied'] = clone(snapshot.applied);
    } else if (snapshot.type === 'cleanup') {
      state.cleanup.selected = snapshot.selected.slice();
    } else if (snapshot.type === 'apps') {
      snapshot.apps.forEach((saved) => {
        const app = data.appCatalog.find((item) => item.id === saved.id);
        if (app) {
          app.installed = saved.installed;
          app.current = saved.current;
        }
      });
    } else if (snapshot.type === 'drivers') {
      snapshot.drivers.forEach((saved) => {
        const driver = findDriver(saved.id);
        if (driver) {
          driver.installed = saved.installed;
          driver.available = saved.available;
        }
      });
    }
  }

  function undoHistory(id) {
    const entry = state.history.find((item) => item.id === id);
    if (!entry || !entry.undoable) return;
    if (OT.backend && OT.backend.ready && entry.batchId) {
      undoHistoryLive(entry);
      return;
    }
    restoreSnapshot(entry.snapshot);
    entry.status = 'Reverted';
    entry.undoable = false;
    paint();
    OT.core.toast('Change reverted', `${entry.title} was rolled back.`, 'rotate');
  }

  async function undoHistoryLive(entry) {
    entry.status = 'Reverting';
    paint();
    try {
      const result = await OT.backend.undo(entry.batchId);
      restoreSnapshot(entry.snapshot);
      entry.status = result && result.ok ? 'Reverted' : 'Partly reverted';
      entry.undoable = false;
      paint();
      if (result && result.ok) {
        OT.core.toast('Change reverted', `${entry.title} was rolled back on this PC.`, 'rotate');
      } else {
        OT.core.toast('Partly reverted', `${result && result.restored ? plural(result.restored, 'change') + ' restored' : 'No changes'}${result && result.skipped ? `, ${result.skipped} skipped.` : '.'} Some items need a manual step.`, 'warning');
      }
    } catch (error) {
      entry.status = 'Undo failed';
      paint();
      OT.core.toast('Could not undo', error && error.message ? error.message : 'The local server did not respond.', 'warning');
    }
  }

  function undoLast() {
    const entry = state.history.find((item) => item.undoable && item.status !== 'Reverted');
    if (!entry) {
      OT.core.toast('Nothing to undo', 'The latest recorded changes are already reverted.', 'info');
      return;
    }
    undoHistory(entry.id);
  }

  function createRestorePoint(button) {
    if (button) {
      button.disabled = true;
      button.dataset.original = button.innerHTML;
      button.innerHTML = `<span class="btn-icon-spin">${icon('refresh')}</span> Saving snapshot…`;
    }
    if (OT.backend && OT.backend.ready) {
      createRestorePointLive(button);
      return;
    }
    window.setTimeout(() => {
      if (button && button.isConnected) {
        button.disabled = false;
        if (button.dataset.original) button.innerHTML = button.dataset.original;
      }
      addHistory({
        icon: 'shield', tone: 'lime', title: 'Restore point created',
        detail: 'Windows configuration snapshot · stored locally', status: 'Saved',
        undoable: false, kind: 'system'
      });
      paint();
      OT.core.toast('Restore point saved', 'A local snapshot is ready if you need to roll back.', 'shield');
    }, 900);
  }

  async function createRestorePointLive(button) {
    try {
      const result = await OT.backend.restorePoint();
      if (result && result.ok) {
        addHistory({
          icon: 'shield', tone: 'lime', title: 'Restore point created',
          detail: 'Windows System Protection snapshot · created on this PC', status: 'Saved',
          undoable: false, kind: 'system'
        });
        paint();
        OT.core.toast('Restore point saved', 'Windows System Protection now has a OneForAll Tune snapshot.', 'shield');
      } else {
        OT.core.toast('Restore point not created', (result && result.message) || 'Windows did not create the restore point. Check System Protection settings.', 'warning');
      }
    } catch (error) {
      OT.core.toast('Restore point not created', error && error.message ? error.message : 'The local server did not respond.', 'warning');
    } finally {
      if (button && button.isConnected) {
        button.disabled = false;
        if (button.dataset.original) button.innerHTML = button.dataset.original;
      }
    }
  }

  function exportLog() {
    const lines = [
      'OneForAll Tune activity log',
      `Generated: ${new Date().toLocaleString()}`,
      `Device: This PC · Windows 11 Pro · OneForAll Tune ${state.version}`,
      '',
      ...state.history.map((item) => `[${item.time}] ${item.title} — ${item.detail} (${item.status})`)
    ];
    downloadFile('oneforall-tune-activity-log.txt', lines.join('\n'), 'text/plain;charset=utf-8');
    OT.core.toast('Activity log exported', 'The file includes your local change history only.', 'download');
  }

  /* Updates ------------------------------------------------- */
  function openUpdateModal() {
    if (!OT.core.isUpdateAvailable()) {
      openInfoModal('You’re up to date', 'Software update', `
        <div class="review-hero">
          <span class="review-icon">${icon('checkCircle')}</span>
          <div class="review-hero-copy"><strong>OneForAll Tune ${esc(state.version)} is the latest stable release.</strong><span>Updates never change your tuning profile.</span></div>
          <span class="pill success">Latest</span>
        </div>
        <div class="preview-info">${icon('info')}<span>You can check again from the Updates page. Automatic checks look for releases without downloading or applying them.</span></div>`,
        { footer: 'Signed release channel', className: 'modal-lg' });
      return;
    }
    const notes = OT.releaseNotes;
    OT.core.openModal(`<div class="modal-head">
        <div class="modal-head-copy">
          <span class="modal-kicker">Update available</span>
          <h2 class="modal-title">OneForAll Tune ${esc(notes.version)} is ready</h2>
          <p class="modal-desc">${esc(notes.title)} · ${esc(notes.date)} · ${esc(notes.size)} download</p>
        </div>
        <button class="modal-close" data-action="close-modal" aria-label="Close update">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <div class="update-hero">
          <span class="update-version-mark">v${esc(notes.version)}</span>
          <div class="update-hero-copy"><strong>A calmer way to tune</strong><span>Stable release · Windows 10/11 · Signed package</span></div>
          <span class="pill success">Stable</span>
        </div>
        <div class="update-notes">
          <h4>What’s new</h4>
          <div class="update-note-list">
            ${notes.highlights.map((highlight) => `<div class="update-note">${icon('checkCircle')}<span>${esc(highlight)}</span></div>`).join('')}
          </div>
        </div>
        <div class="banner" style="margin-top:15px">
          ${icon('shield')}
          <div><strong>Your active profile stays untouched.</strong> App updates do not apply a profile, change tuning values, or run a cleanup. You will review any new features after the update.</div>
        </div>
        <div class="update-progress" id="update-progress">
          <div class="update-progress-track"><span data-update-bar></span></div>
          <div class="update-progress-label"><span data-update-status>Downloading signed package…</span><span data-update-percent>0%</span></div>
        </div>
      </div>
      <div class="modal-footer" data-update-footer>
        <button class="text-link" data-action="update-stay">Stay on ${esc(state.version)}</button>
        <div class="modal-footer-actions">
          <button class="btn btn-secondary" data-action="update-later">Remind me later</button>
          <button class="btn btn-primary" data-action="update-now">Update now ${icon('download')}</button>
        </div>
      </div>`, { className: 'modal-lg', label: 'Software update' });
  }

  function dismissUpdate(stay) {
    state.updateDismissed = true;
    if (stay) {
      state.settings.updateMode = 'Manual checks';
      state.settings.autoCheck = false;
    }
    state.notificationsOpen = false;
    OT.core.renderNotifications();
    syncUpdateIndicators();
    if (document.querySelector('.modal-backdrop')) OT.core.closeModal();
    paint();
    OT.core.toast(
      stay ? `Staying on ${state.version}` : 'We’ll remind you later',
      stay ? 'You can check for updates or switch channels any time in Updates.' : 'The update stays available in Updates and notifications.',
      'info'
    );
  }

  function finalizeUpdate() {
    if (!state.updateAvailable) return;
    const previous = state.version;
    state.version = OT.releaseNotes.version;
    state.updateAvailable = false;
    state.updateDismissed = false;
    addHistory({
      icon: 'download', tone: 'sky', title: 'OneForAll Tune updated',
      detail: `v${previous} → v${state.version} · Active profile unchanged`,
      status: 'Applied', undoable: false, kind: 'system'
    });
    OT.core.closeModal();
    OT.core.renderApp();
    syncUpdateIndicators();
    OT.core.toast('Update installed', `You’re on OneForAll Tune ${state.version}. Your active profile was not changed.`, 'checkCircle');
  }

  function startUpdate() {
    if (!state.updateAvailable) return;
    const progress = document.getElementById('update-progress');
    if (!progress) { openUpdateModal(); return; }
    const footer = document.querySelector('[data-update-footer]');
    if (footer) {
      footer.innerHTML = `<span class="review-footer-hint">${icon('shield')} Verifying the signed package</span>
        <div class="modal-footer-actions"><button class="btn btn-secondary" disabled>Installing…</button></div>`;
    }
    progress.classList.add('is-active');
    const bar = progress.querySelector('[data-update-bar]');
    const percent = progress.querySelector('[data-update-percent]');
    const status = progress.querySelector('[data-update-status]');
    let value = 0;
    if (updateTimer) window.clearInterval(updateTimer);
    updateTimer = window.setInterval(() => {
      value = Math.min(100, value + 7 + Math.round(Math.random() * 14));
      if (bar) bar.style.width = `${value}%`;
      if (percent) percent.textContent = `${value}%`;
      if (status) {
        status.textContent = value < 48 ? 'Downloading signed package…' : value < 82 ? 'Verifying signature…' : 'Installing…';
      }
      if (value >= 100) {
        window.clearInterval(updateTimer);
        updateTimer = null;
        window.setTimeout(finalizeUpdate, 520);
      }
    }, 210);
  }

  function checkForUpdates() {
    if (!state.updateAvailable) {
      openUpdateModal();
      return;
    }
    state.updateDismissed = false;
    state.notificationsOpen = false;
    OT.core.renderNotifications();
    syncUpdateIndicators();
    paint();
    openUpdateModal();
  }

  /* Driver updates ------------------------------------------ */
  function driverCatalog() {
    return data.driverCatalog || [];
  }

  function findDriver(id) {
    return driverCatalog().find((driver) => driver.id === id);
  }

  function driverUpdatesAvailable() {
    return driverCatalog().filter((driver) => OT.driverAvailable(driver));
  }

  function selectedDriverUpdates() {
    return driverCatalog().filter((driver) => state.drivers.selected.includes(driver.id) && OT.driverAvailable(driver));
  }

  function driverDownload(items) {
    return OT.driverSizeLabel(items.reduce((total, driver) => total + (Number(driver.size) || 0), 0));
  }

  function openDrivers() {
    state.updatesTab = 'drivers';
    state.notificationsOpen = false;
    OT.core.renderNotifications();
    OT.core.navigate('updates');
  }

  function toggleDriver(id) {
    const driver = findDriver(id);
    if (!driver || !OT.driverAvailable(driver)) return;
    const index = state.drivers.selected.indexOf(id);
    if (index === -1) state.drivers.selected.push(id);
    else state.drivers.selected.splice(index, 1);
    paint();
  }

  function selectAllDrivers() {
    state.drivers.selected = driverUpdatesAvailable().map((driver) => driver.id);
    paint();
  }

  function clearDrivers() {
    state.drivers.selected = [];
    paint();
  }

  function setDriverFilter(filter) {
    state.drivers.filter = filter || 'All';
    paint();
  }

  function openDriverReport() {
    const rows = driverCatalog().map((driver) => {
      const available = OT.driverAvailable(driver);
      return `<div class="review-change">
        <span class="driver-review-icon tone-${esc(driver.tone || 'sky')}">${icon(driver.icon || 'gpu')}</span>
        <span class="driver-review-copy"><strong>${esc(driver.device)}</strong><span>${esc(driver.vendor)} · ${esc(driver.category)} · Installed ${esc(driver.installed)}</span></span>
        <span class="pill ${available ? 'warning' : 'success'}">${available ? 'Update' : 'Current'}</span>
      </div>`;
    }).join('');
    openInfoModal('Detected hardware', 'Driver report', `
      <div class="review-hero">
        <span class="review-icon">${icon('scan')}</span>
        <div class="review-hero-copy"><strong>${plural(driverCatalog().length, 'device')} identified by ID and vendor.</strong><span>Only devices with a verified, signed driver path appear on the Drivers page.</span></div>
        <span class="pill success">${icon('shield')} Verified</span>
      </div>
      <div class="review-section">
        <div class="review-section-head"><h4>Devices and drivers</h4><span class="pill neutral">${plural(driverUpdatesAvailable().length, 'update')}</span></div>
        <div class="review-changes driver-report-list">${rows}</div>
      </div>
      <div class="preview-info">${icon('info')}<span>Device IDs, vendor names, and installed driver versions are read locally. Unrecognized hardware is never offered a generic package.</span></div>`,
      { footer: 'Hardware detected on This PC', className: 'modal-lg' });
  }

  function openDriverReview() {
    const items = selectedDriverUpdates();
    if (!items.length) {
      OT.core.toast('Select drivers first', 'Tick one or more driver updates, then choose Review.', 'info');
      return;
    }
    const restartCount = items.filter((driver) => driver.restart).length;
    const rows = items.map((driver) => `<div class="review-change">
      <span class="driver-review-icon tone-${esc(driver.tone || 'sky')}">${icon(driver.icon || 'gpu')}</span>
      <span class="driver-review-copy"><strong>${esc(driver.name)}</strong><span>${esc(driver.device)} · ${esc(driver.signed)} · ${driver.restart ? 'Restart required' : 'No restart expected'}</span></span>
      <span class="driver-review-values"><span class="from">${esc(driver.installed)}</span>${icon('arrowRight')}<span class="to">${esc(driver.available)}</span></span>
    </div>`).join('');
    OT.core.openModal(`<div class="modal-head">
        <div class="modal-head-copy">
          <span class="modal-kicker">Review driver updates</span>
          <h2 class="modal-title">Drivers, before they install.</h2>
          <p class="modal-desc">Every package below is matched to a detected device and compared with the version already installed. Nothing downloads until you confirm.</p>
        </div>
        <button class="modal-close" data-action="close-modal" aria-label="Close review">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <div class="review-hero">
          <span class="review-icon">${icon('gpu')}</span>
          <div class="review-hero-copy"><strong>${plural(items.length, 'signed driver')} selected</strong><span>${driverDownload(items)} download · ${restartCount ? plural(restartCount, 'restart') : 'No restart expected'} · previous versions kept.</span></div>
          <span class="pill success">${icon('shield')} Vendor signed</span>
        </div>
        <div class="review-metric-row driver-metrics">
          <div class="review-metric"><span>DRIVERS</span><strong>${items.length}</strong></div>
          <div class="review-metric"><span>DOWNLOAD</span><strong>${driverDownload(items)}</strong></div>
          <div class="review-metric"><span>RESTART</span><strong>${restartCount || 'No'}</strong></div>
          <div class="review-metric"><span>ROLLBACK</span><strong>Kept</strong></div>
        </div>
        <div class="review-section">
          <div class="review-section-head"><h4>Installed → available</h4><span class="pill neutral">${plural(items.length, 'package')}</span></div>
          <div class="review-changes driver-review-list">${rows}</div>
        </div>
        ${noteBox('Graphics drivers can briefly blank the display while Windows rebuilds the driver stack. Save open work and close games or Blender before continuing.')}
        ${restartCount ? noteBox(`${plural(restartCount, 'driver')} will ask for a restart. Your current Windows tuning stays applied while the driver installs.`) : ''}
        ${restoreLine('Previous driver versions are kept locally, so the last change can be rolled back from Activity.')}
        <div class="review-section">
          <div class="review-section-head"><h4>Source check</h4><span class="pill success">${icon('checkCircle')} Device matched</span></div>
          <div class="preview-info">${icon('info')}<span>Packages come from the device vendor and carry a WHQL or vendor signature. OneForAll Tune will not install a driver for hardware it cannot identify.</span></div>
        </div>
      </div>
      <div class="modal-footer">
        <span class="review-footer-hint">${icon('shield')} Confirmation required</span>
        <div class="modal-footer-actions">
          <button class="btn btn-secondary" data-action="close-modal">Back</button>
          <button class="btn btn-primary" data-action="apply-drivers">Install ${plural(items.length, 'update')} ${icon('download')}</button>
        </div>
      </div>`, { className: 'modal-lg', label: 'Review driver updates' });
  }

  function commitDriverUpdates(items, snapshot, download) {
    const restart = items.some((driver) => driver.restart);
    items.forEach((driver) => {
      driver.installed = driver.available;
      driver.available = null;
    });
    state.drivers.selected = [];
    state.drivers.lastChecked = 'Just now';
    syncUpdateIndicators();
    addHistory({
      icon: 'gpu', tone: 'sky', title: 'Driver updates installed',
      detail: `${plural(items.length, 'driver')} updated · ${download} · Previous versions kept`,
      status: 'Applied', undoable: true, kind: 'drivers', snapshot
    });
    OT.core.closeModal();
    paint();
    OT.core.toast(
      'Driver updates installed',
      restart ? 'Restart to finish installing. Previous driver versions are kept for rollback.' : 'Every selected driver is now current. Previous versions are kept for rollback.',
      'checkCircle'
    );
  }

  function applyDriverUpdates() {
    if (driverTimer) return;
    const items = selectedDriverUpdates();
    if (!items.length) return;
    const snapshot = {
      type: 'drivers',
      drivers: items.map((driver) => ({ id: driver.id, installed: driver.installed, available: driver.available }))
    };
    const download = driverDownload(items);
    const body = document.querySelector('.modal-body');
    const footer = document.querySelector('.modal-footer');
    const closeButton = document.querySelector('.modal-close');
    if (!body || !footer) {
      commitDriverUpdates(items, snapshot, download);
      return;
    }
    const progress = document.createElement('div');
    progress.className = 'update-progress is-active apps-apply-progress';
    progress.innerHTML = `<div class="update-progress-track"><span data-driver-bar></span></div>
      <div class="update-progress-label"><span data-driver-status>Preparing vendor packages…</span><span data-driver-percent>0%</span></div>`;
    body.appendChild(progress);
    if (closeButton) closeButton.disabled = true;
    footer.innerHTML = `<span class="review-footer-hint">${icon('shield')} Verifying WHQL and vendor signatures</span>
      <div class="modal-footer-actions"><button class="btn btn-primary" disabled>Installing…</button></div>`;
    const bar = progress.querySelector('[data-driver-bar]');
    const percent = progress.querySelector('[data-driver-percent]');
    const status = progress.querySelector('[data-driver-status]');
    let value = 0;
    driverTimer = window.setInterval(() => {
      value = Math.min(100, value + 4 + Math.round(Math.random() * 7));
      const current = items[Math.min(items.length - 1, Math.floor((value / 100) * items.length))];
      if (bar) bar.style.width = `${value}%`;
      if (percent) percent.textContent = `${value}%`;
      if (status) {
        status.textContent = value < 12
          ? 'Preparing vendor packages…'
          : value < 48
            ? `Downloading ${current.vendor} ${current.available}…`
            : value < 76
              ? 'Verifying signed packages…'
              : `Installing ${current.name}…`;
      }
      if (value >= 100) {
        window.clearInterval(driverTimer);
        driverTimer = null;
        window.setTimeout(() => commitDriverUpdates(items, snapshot, download), 520);
      }
    }, 120);
  }

  function checkDrivers(button) {
    if (driverScanning) return;
    driverScanning = true;
    if (button) {
      button.disabled = true;
      button.classList.add('scanning');
      button.dataset.original = button.innerHTML;
      button.innerHTML = `<span class="btn-icon-spin">${icon('refresh')}</span> Checking hardware…`;
    }
    window.setTimeout(() => {
      driverScanning = false;
      const count = driverUpdatesAvailable().length;
      state.drivers.lastChecked = 'Just now';
      addHistory({
        icon: 'gpu', tone: 'sky', title: 'Driver check complete',
        detail: count ? `${plural(count, 'update')} found · Signed vendor sources` : 'Every detected device is current',
        status: 'Checked', undoable: false, kind: 'system'
      });
      paint();
      OT.core.toast(
        'Driver check complete',
        count ? `${plural(count, 'driver update')} available. Review them before installing.` : 'Every detected device is on its current signed driver.',
        count ? 'download' : 'checkCircle'
      );
    }, 1100);
  }

  /* Info and confirmation modals ---------------------------- */
  function openInfoModal(title, kicker, body, options) {
    const opts = options || {};
    OT.core.openModal(`<div class="modal-head">
        <div class="modal-head-copy">
          <span class="modal-kicker">${esc(kicker || 'OneForAll Tune')}</span>
          <h2 class="modal-title">${esc(title)}</h2>
          ${opts.desc ? `<p class="modal-desc">${esc(opts.desc)}</p>` : ''}
        </div>
        <button class="modal-close" data-action="close-modal" aria-label="Close">${icon('x')}</button>
      </div>
      <div class="modal-body">${body}</div>
      <div class="modal-footer">
        <span class="review-footer-hint">${icon(opts.footerIcon || 'shield')} ${esc(opts.footer || 'OneForAll Tune')}</span>
        <div class="modal-footer-actions">${opts.actions || `<button class="btn btn-primary" data-action="close-modal">Got it</button>`}</div>
      </div>`, { className: opts.className || 'modal-lg', label: title });
  }

  function openConfirmDialog(options) {
    pendingConfirm = options.onConfirm;
    OT.core.openModal(`<div class="modal-head">
        <div class="modal-head-copy">
          <span class="modal-kicker">${esc(options.kicker || 'Please confirm')}</span>
          <h2 class="modal-title">${esc(options.title)}</h2>
        </div>
        <button class="modal-close" data-action="close-modal" aria-label="Close">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <p style="color:var(--muted-strong);font-size:12px;line-height:1.6">${esc(options.desc)}</p>
        ${options.note ? noteBox(options.note) : ''}
      </div>
      <div class="modal-footer">
        <span class="review-footer-hint">${icon('shield')} You can cancel safely</span>
        <div class="modal-footer-actions">
          <button class="btn btn-secondary" data-action="close-modal">Cancel</button>
          <button class="btn ${options.danger ? 'btn-danger' : 'btn-primary'}" data-action="confirm-dialog">${esc(options.confirmLabel || 'Continue')}</button>
        </div>
      </div>`, {
      className: 'modal-sm', label: options.title,
      onClose: () => { pendingConfirm = null; }
    });
  }

  function resetPreferences() {
    state.personalization = clone(OT.initialState.personalization);
    state.setup = clone(OT.initialState.setup);
    OT.core.navigate('apps');
    OT.core.toast('Personalization reset', 'Setup answers and suggestions are back to defaults. System settings were not changed.', 'rotate');
  }

  function openSafetyGuide() {
    openInfoModal('Tuning safety, plainly', 'Safety & recovery', `
      <div class="banner lime">${icon('shield')}<div><strong>No guaranteed performance gains.</strong> Results depend on your cooling, silicon, drivers, and workload. OneForAll Tune explains changes and keeps a route back; it does not promise a number.</div></div>
      <div class="review-section">
        <div class="review-section-head"><h4>Before any change</h4></div>
        <div class="safety-list">
          <div class="safety-item">${icon('eye')}<div><strong>Review before apply</strong><span>Every tuning change and profile is shown as a before-and-after review. Profiles never run silently.</span></div></div>
          <div class="safety-item">${icon('shield')}<div><strong>Restore point</strong><span>A local snapshot of the previous values is saved first.</span></div></div>
          <div class="safety-item">${icon('lock')}<div><strong>Unsupported controls stay hidden</strong><span>If the hardware or driver does not expose a safe interface, OneForAll Tune will not imitate it.</span></div></div>
        </div>
      </div>
      <div class="review-section">
        <div class="review-section-head"><h4>If something feels wrong</h4></div>
        <div class="safety-list">
          <div class="safety-item">${icon('rotate')}<div><strong>Undo the last change</strong><span>Open Activity & recovery and restore the previous values.</span></div></div>
          <div class="safety-item">${icon('warning')}<div><strong>BIOS did not boot?</strong><span>Clear CMOS, then load optimized defaults. The recovery guide is in Activity.</span></div></div>
        </div>
      </div>
      ${noteBox('Experimental controls are labelled. Start with a modest change, test stability, and keep the previous profile available.')}`,
      { footer: 'Review is always required', actions: `<button class="btn btn-secondary" data-action="close-modal">Close</button><button class="btn btn-primary" data-page="history">Open recovery ${icon('arrowRight')}</button>` });
  }

  function openBiosRecoveryGuide() {
    openInfoModal('BIOS recovery guide', 'Safety & recovery', `
      <div class="bios-banner" style="margin-bottom:0">
        ${icon('warning')}
        <div class="bios-banner-copy"><strong>If the PC does not boot after a firmware change</strong><p>Do not repeatedly power-cycle. Use the board’s documented recovery path and restore defaults.</p></div>
      </div>
      <div class="timeline-mini" style="margin-top:14px">
        <div class="timeline-mini-item"><strong>1 · Power off safely</strong><span>Hold the power button until the system is fully off, then unplug it.</span></div>
        <div class="timeline-mini-item"><strong>2 · Clear CMOS</strong><span>Use the Clear CMOS button or jumper described by ASUS for the B650E-F.</span></div>
        <div class="timeline-mini-item"><strong>3 · Boot to BIOS</strong><span>Load optimized defaults. Re-enable Secure Boot and your boot device if needed.</span></div>
        <div class="timeline-mini-item"><strong>4 · Recover in Windows</strong><span>Remove the OneForAll Tune BIOS entry from Activity if the values no longer match.</span></div>
      </div>
      <div class="preview-info">${icon('info')}<span>OneForAll Tune does not write firmware without a verified path. Clear CMOS always remains the final recovery option.</span></div>`,
      { footer: 'Keep this guide handy', actions: `<button class="btn btn-secondary" data-action="copy-bios-guide">${icon('copy')} Copy steps</button><button class="btn btn-primary" data-action="close-modal">Close</button>` });
  }

  function openRestoreGuide() {
    openInfoModal('How recovery works', 'Activity & recovery', `
      <div class="review-hero">
        <span class="review-icon">${icon('rotate')}</span>
        <div class="review-hero-copy"><strong>Every supported change keeps its previous values.</strong><span>Restore points and per-change undo work together.</span></div>
        <span class="pill success">Protected</span>
      </div>
      <div class="review-section">
        <div class="review-section-head"><h4>What is saved</h4></div>
        <div class="safety-list">
          <div class="safety-item">${icon('clock')}<div><strong>Change history</strong><span>What changed, when, and whether it can be undone.</span></div></div>
          <div class="safety-item">${icon('shield')}<div><strong>Restore points</strong><span>A local Windows snapshot before tuning or cleanup sessions.</span></div></div>
          <div class="safety-item">${icon('drive')}<div><strong>Previous values</strong><span>Kept locally so supported tuning changes can be reverted individually.</span></div></div>
        </div>
      </div>
      ${noteBox('Some Windows features and BIOS writes cannot be undone automatically. Those items are labelled before you apply them and require a restart or manual recovery.')}`,
      { footer: 'Local data stays on this PC' });
  }

  function openDiagnosticsInfo() {
    openInfoModal('What diagnostics share', 'Privacy & diagnostics', `
      <div class="banner">${icon('lock')}<div><strong>Off by default.</strong> Diagnostics are optional and never include app names, files, profile contents, or a personal identifier.</div></div>
      <div class="review-section">
        <div class="review-section-head"><h4>When enabled</h4></div>
        <div class="safety-list">
          <div class="safety-item">${icon('cpu')}<div><strong>Hardware compatibility</strong><span>CPU/GPU/board model, driver version, and whether a supported control is exposed.</span></div></div>
          <div class="safety-item">${icon('activity')}<div><strong>Crash summaries</strong><span>Which check failed and a technical trace. Detailed traces are a separate opt-in.</span></div></div>
          <div class="safety-item">${icon('x')}<div><strong>Never shared</strong><span>App names, window titles, files, device name, IP address, and profile contents.</span></div></div>
        </div>
      </div>
      <div class="preview-info">${icon('info')}<span>You can turn diagnostics off at any time. Turning it off also disables detailed crash reports.</span></div>`,
      { footer: 'You are in control', actions: `<button class="btn btn-secondary" data-action="close-modal">Close</button><button class="btn btn-primary" data-page="settings">Review settings ${icon('arrowRight')}</button>` });
  }

  function openCustomizePreviewInfo() {
    openInfoModal('How the preview works', 'Customization', `
      <p style="color:var(--muted-strong);font-size:11px;line-height:1.6">The mini desktop on this page is a visual preview. It updates as you change appearance options, but it does not touch Windows until you review and apply the changes.</p>
      <div class="review-section">
        <div class="review-section-head"><h4>What updates live</h4></div>
        <div class="safety-list">
          <div class="safety-item">${icon('palette')}<div><strong>Mode and accent</strong><span>Shown immediately in the preview.</span></div></div>
          <div class="safety-item">${icon('monitor')}<div><strong>Taskbar and Explorer</strong><span>Previewed as layout changes, applied through Windows preferences.</span></div></div>
          <div class="safety-item">${icon('bell')}<div><strong>Notifications and effects</strong><span>Previewed where the mini desktop can represent them.</span></div></div>
        </div>
      </div>
      ${noteBox('Windows may render some details slightly differently from the illustration. All appearance changes on this page are reversible.')}`,
      { footer: 'Preview only until applied' });
  }

  function openDeviceDetails() {
    const system = OT.backend && OT.backend.system ? OT.backend.system : null;
    const live = Boolean(system);
    const rows = live
      ? [
          ['Processor', system.cpu || 'Unknown'],
          ['Graphics', system.gpu || 'Unknown'],
          ['Memory', system.ram || 'Unknown'],
          ['Motherboard', system.board || 'Unknown'],
          ['Windows', system.windows || system.os || 'Windows'],
          ['Secure Boot', system.secureBoot || 'Unknown'],
          ['TPM', system.tpm || 'Unknown'],
          ['Power plan', system.powerPlan || 'Unknown']
        ]
      : [
          ['Processor', 'Ryzen 7 7800X3D'],
          ['Graphics', 'RTX 4070 Ti'],
          ['Memory', '32 GB DDR5'],
          ['Motherboard', 'B650E-F'],
          ['Windows', '11 Pro · 24H2'],
          ['OneForAll Tune', state.version]
        ];
    openInfoModal('This PC', 'This device', `
      <div class="compat-grid">
        ${rows.map((row) => `<div class="compat-item"><span>${esc(row[0])}</span><strong>${esc(row[1])}</strong></div>`).join('')}
      </div>
      <div class="preview-info">${icon('shield')}<span>${live ? 'Detected locally by the PowerShell server. Nothing is sent off this PC.' : 'Hardware support is checked locally. OneForAll Tune only exposes controls with a verified path on this device.'}</span></div>`,
      { footer: live ? 'Detected on this PC' : 'Demo device until the Windows launcher is running' });
  }

  function openUninstallInfo() {
    openInfoModal('Remove OneForAll Tune', 'Install & data', `
      <div class="banner">${icon('info')}<div><strong>Uninstalling removes the app, not the changes you already applied.</strong> Tuning values, Windows preferences, and BIOS settings stay as they are unless you undo them first.</div></div>
      <div class="review-section">
        <div class="review-section-head"><h4>Local data</h4></div>
        <div class="preview-restore"><span class="check is-checked">${icon('check')}</span><div class="preview-restore-copy"><strong>Profiles and recovery snapshots</strong><span>Stored in <code>%LOCALAPPDATA%\\OneForAllTune</code>. The uninstaller asks whether to keep or remove them.</span></div></div>
        <div class="preview-restore"><span class="check is-checked">${icon('check')}</span><div class="preview-restore-copy"><strong>Keep my custom profiles</strong><span>Choose this in the uninstaller to import them again later.</span></div></div>
      </div>
      <div class="review-section">
        <div class="review-section-head"><h4>Recommended before removing</h4></div>
        <div class="timeline-mini">
          <div class="timeline-mini-item"><strong>Undo changes you do not want</strong><span>Open Activity & recovery and revert supported tuning or cleanup changes.</span></div>
          <div class="timeline-mini-item"><strong>Export your profiles</strong><span>Use Export on any profile to keep a portable copy.</span></div>
          <div class="timeline-mini-item"><strong>Create a restore point</strong><span>Keep a Windows snapshot as a safety net.</span></div>
        </div>
      </div>
      ${noteBox('This prototype does not remove files. The production uninstaller opens from Windows Settings → Apps → OneForAll Tune → Uninstall.')}`,
      { footer: 'Windows Settings controls removal', actions: `<button class="btn btn-secondary" data-action="close-modal">Close</button><button class="btn btn-primary" data-action="copy-uninstall-path">${icon('copy')} Copy data path</button>` });
  }

  function openRepoInfo() {
    openInfoModal('Built in the open', 'Open source', `
      <div class="about-card" style="border:0;padding:0">
        <div class="about-brand">${OT.logo(30)}<strong>OneForAll Tune</strong><span>OPEN SOURCE</span></div>
        <p>Every tuning rule, compatibility check, and recovery step is meant to be reviewable. This prototype uses a static, dependency-free front end.</p>
        <div class="about-meta"><span>MIT licensed</span><span class="dot-sep"></span><span>${esc(OT.repo.owner)}</span></div>
        <div class="install-command" style="margin-top:10px"><code>${esc(OT.repo.slug)}</code><button data-action="copy-repo-link" aria-label="Copy repository link">${icon('copy')}</button></div>
      </div>
      <div class="preview-info">${icon('shield')}<span>Only signed releases should be installed on a real PC. Review the source and release notes before updating.</span></div>`,
      { footer: 'Community project', actions: `<button class="btn btn-secondary" data-action="close-modal">Close</button><button class="btn btn-primary" data-action="copy-repo-link">${icon('copy')} Copy link</button>` });
  }

  function openContributingInfo() {
    openInfoModal('Contributing', 'Open source', `
      <p style="color:var(--muted-strong);font-size:11px;line-height:1.6">OneForAll Tune is built with hardware owners, tuners, and cautious beginners. Good contributions explain the trade-off, not just the setting.</p>
      <div class="review-section">
        <div class="review-section-head"><h4>Useful ways to help</h4></div>
        <div class="safety-list">
          <div class="safety-item">${icon('cpu')}<div><strong>Hardware reports</strong><span>Confirm which controls are safely exposed on your board and driver.</span></div></div>
          <div class="safety-item">${icon('code')}<div><strong>Recovery paths</strong><span>Document the clear-CMOS steps for your motherboard.</span></div></div>
          <div class="safety-item">${icon('scale')}<div><strong>Honest copy</strong><span>Remove promises, explain experimental settings, and label risk.</span></div></div>
        </div>
      </div>
      ${noteBox('Never test an experimental voltage or firmware change without a recovery plan.')}`,
      { footer: 'Contributions are reviewed', actions: `<button class="btn btn-secondary" data-action="close-modal">Close</button><button class="btn btn-primary" data-action="copy-repo-link">${icon('copy')} Copy repository</button>` });
  }

  function openReleaseNotes() {
    const notes = OT.releaseNotes;
    const available = OT.core.isUpdateAvailable();
    openInfoModal(`OneForAll Tune ${notes.version}`, 'Release notes', `
      <div class="update-hero">
        <span class="update-version-mark">v${esc(notes.version)}</span>
        <div class="update-hero-copy"><strong>${esc(notes.title)}</strong><span>${esc(notes.date)} · ${esc(notes.size)} · Stable</span></div>
        <span class="pill ${available ? 'success' : 'neutral'}">${available ? 'Ready' : 'Installed'}</span>
      </div>
      <div class="update-notes">
        <h4>Highlights</h4>
        <div class="update-note-list">${notes.highlights.map((highlight) => `<div class="update-note">${icon('checkCircle')}<span>${esc(highlight)}</span></div>`).join('')}</div>
      </div>
      <div class="banner" style="margin-top:14px">${icon('shield')}<div><strong>No profile changes.</strong> Updating OneForAll Tune never applies tuning values or runs Windows cleanup.</div></div>`,
      {
        footer: 'Signed release notes',
        actions: available
          ? `<button class="btn btn-secondary" data-action="close-modal">Close</button><button class="btn btn-primary" data-action="update-now">Review update ${icon('arrowRight')}</button>`
          : `<button class="btn btn-primary" data-action="close-modal">Close</button>`
      });
  }

  /* Clipboard and downloads -------------------------------- */
  function fallbackCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (error) { ok = false; }
    area.remove();
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function downloadFile(name, content, mime) {
    const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  /* Scan, recommendations, stability ------------------------ */
  function runScan(button) {
    if (scanning) return;
    scanning = true;
    const original = button ? button.innerHTML : '';
    if (button) {
      button.disabled = true;
      button.innerHTML = `<span class="btn-icon-spin">${icon('refresh')}</span> Scanning…`;
    }
    if (OT.backend && OT.backend.ready) {
      runScanLive(button, original);
      return;
    }
    window.setTimeout(() => {
      scanning = false;
      if (button && button.isConnected) {
        button.disabled = false;
        button.innerHTML = original;
      }
      addHistory({
        icon: 'activity', tone: 'lime', title: 'System scan complete',
        detail: 'No thermal throttling or driver conflicts found · Two suggestions ready',
        status: 'Checked', undoable: false, kind: 'system'
      });
      if (state.page === 'tweaks') paint();
      OT.core.toast('Scan complete', 'No thermal or stability issues found. Two profile suggestions are ready.', 'checkCircle');
    }, 1300);
  }

  async function runScanLive(button, original) {
    try {
      const result = await OT.backend.scan();
      scanning = false;
      if (button && button.isConnected) {
        button.disabled = false;
        button.innerHTML = original;
      }
      const suggestions = (result && result.suggestions) || [];
      addHistory({
        icon: 'activity', tone: 'lime', title: 'System scan complete',
        detail: `${result && result.summary ? result.summary : 'Scan finished'} · ${plural(suggestions.length, 'suggestion')} ready`,
        status: 'Checked', undoable: false, kind: 'system'
      });
      if (state.page === 'tweaks') paint();
      OT.core.toast('Scan complete', suggestions.length
        ? `${suggestions[0].title}. ${suggestions[0].detail}`
        : (result && result.summary) || 'No issues were found.', 'checkCircle');
    } catch (error) {
      scanning = false;
      if (button && button.isConnected) {
        button.disabled = false;
        button.innerHTML = original;
      }
      OT.core.toast('Scan failed', error && error.message ? error.message : 'The local server did not respond.', 'warning');
    }
  }

  function loadCpuRecommendation() {
    state.cpu.ppt = 142;
    state.cpu.tempLimit = 89;
    state.cpu.boost = true;
    paint();
    OT.core.toast('CPU starting point loaded', 'Review the package power and thermal limit before applying.', 'sparkles');
  }

  function loadGpuRecommendation() {
    state.gpu.coreOffset = 50;
    state.gpu.voltage = 975;
    state.gpu.tempTarget = 83;
    paint();
    OT.core.toast('GPU starting point loaded', 'Run a stability check after applying. Undervolts are experimental on some cards.', 'sparkles');
  }

  function runStabilityCheck(button) {
    const original = button ? button.innerHTML : '';
    if (button) {
      button.disabled = true;
      button.innerHTML = `<span class="btn-icon-spin">${icon('refresh')}</span> Checking stability…`;
    }
    OT.core.toast('Stability check started', 'A short simulated workload is watching for driver resets and artefacts.', 'activity');
    window.setTimeout(() => {
      if (button && button.isConnected) {
        button.disabled = false;
        button.innerHTML = original;
      }
      OT.core.toast('Stability check passed', 'No driver resets or artefacts detected in this demo run.', 'checkCircle');
    }, 1700);
  }

  /* Update dock --------------------------------------------- */
  function refreshDock(scope) {
    const dock = document.querySelector(`[data-dock="${scope}"]`);
    if (!dock) return;
    const count = OT.changeCount[scope] ? OT.changeCount[scope]() : 0;
    const title = dock.querySelector('[data-dock-title]');
    const sub = dock.querySelector('[data-dock-sub]');
    const reset = dock.querySelector('[data-dock-reset]');
    const apply = dock.querySelector('[data-dock-apply]');
    if (title) title.textContent = count ? `${plural(count, 'unsaved change')}` : 'All changes saved';
    if (sub) sub.textContent = count ? 'You will review every before-and-after value.' : 'Your current settings match what is active on this PC.';
    if (reset) reset.disabled = !count;
    if (apply) {
      apply.disabled = !count;
      apply.innerHTML = `Review changes ${icon('arrowRight')}`;
    }
  }

  /* Event handling ------------------------------------------ */
  function handleAction(action, element) {
    switch (action) {
      case 'toggle-theme': {
        const dark = document.documentElement.dataset.theme === 'dark';
        state.settings.theme = dark ? 'Light' : 'Dark';
        paint();
        return true;
      }
      case 'toggle-advanced': state.settings.advanced = !state.settings.advanced; paint(); return true;
      case 'toggle-sidebar': OT.core.toggleMobileSidebar(); return true;
      case 'close-sidebar': OT.core.closeMobileSidebar(); return true;
      case 'device-details': openDeviceDetails(); return true;
      case 'open-search': OT.core.openSearch(); return true;
      case 'toggle-notifications': OT.core.toggleNotifications(); return true;
      case 'close-modal': OT.core.closeModal(); return true;
      case 'confirm-dialog': {
        const callback = pendingConfirm;
        pendingConfirm = null;
        OT.core.closeModal();
        if (callback) callback();
        return true;
      }
      case 'run-scan': runScan(element); return true;
      case 'filter-profiles': state.profileFilter = element.dataset.filter; paint(); return true;
      case 'open-profile': if (element.dataset.id) openProfilePreview(element.dataset.id); return true;
      case 'review-profile': if (element.dataset.id) openProfileReview(element.dataset.id); return true;
      case 'confirm-apply-profile': {
        const profile = findProfile(element.dataset.id);
        if (profile) applyProfile(profile);
        return true;
      }
      case 'create-profile': openCreateProfile(); return true;
      case 'import-profile': {
        const input = document.getElementById('profile-import');
        if (input) input.click();
        return true;
      }
      case 'export-profile': exportProfile(findProfile(element.dataset.id)); return true;
      case 'share-profile': shareProfile(findProfile(element.dataset.id)); return true;
      case 'pick-tint': {
        createTint = element.dataset.tint || 'lime';
        document.querySelectorAll('.tint-option').forEach((option) => {
          const selected = option.dataset.tint === createTint;
          option.classList.toggle('is-selected', selected);
          option.setAttribute('aria-pressed', selected);
        });
        return true;
      }
      case 'save-profile': saveProfile(); return true;
      case 'continue-setup': OT.wizard.open(); return true;
      case 'skip-setup':
        state.setup.dismissed = true;
        paint();
        OT.core.toast('Setup is optional', 'You can personalize OneForAll Tune any time from Settings.', 'info');
        return true;
      case 'wizard-pick': OT.wizard.pick(element.dataset.group, element.dataset.value); return true;
      case 'wizard-toggle-alert': OT.wizard.toggleAlert(element.dataset.alert); return true;
      case 'wizard-add-app': OT.wizard.addApp(); return true;
      case 'wizard-toggle-diagnostics': OT.wizard.toggleDiagnostics(); return true;
      case 'wizard-back': OT.wizard.back(); return true;
      case 'wizard-next': OT.wizard.next(); return true;
      case 'wizard-skip': OT.wizard.skip(); return true;
      case 'monitor-tab': state.monitorTab = element.dataset.tab; paint(); return true;
      case 'use-cpu-recommendation': loadCpuRecommendation(); return true;
      case 'use-gpu-recommendation': loadGpuRecommendation(); return true;
      case 'stability-check': runStabilityCheck(element); return true;
      case 'tuning-safety': openSafetyGuide(); return true;
      case 'review-tweaks': openTuningReview('tweaks'); return true;
      case 'confirm-tweaks': applyTuning('tweaks'); return true;
      case 'reset-tweaks': discardDraft('tweaks'); return true;
      case 'apply-tweak-preset': applyTweakPreset(element.dataset.preset); return true;
      case 'toggle-tweak-note': {
        const id = element.dataset.note;
        const notes = state.tweakNotes || (state.tweakNotes = []);
        const index = notes.indexOf(id);
        if (index === -1) notes.push(id); else notes.splice(index, 1);
        paint();
        return true;
      }
      case 'review-cpu': openTuningReview('cpu'); return true;
      case 'review-gpu': openTuningReview('gpu'); return true;
      case 'review-bios': openTuningReview('bios'); return true;
      case 'review-customize': openTuningReview('customize'); return true;
      case 'confirm-cpu': applyTuning('cpu'); return true;
      case 'confirm-gpu': applyTuning('gpu'); return true;
      case 'confirm-bios': applyTuning('bios'); return true;
      case 'confirm-customize': applyTuning('customize'); return true;
      case 'reset-cpu': discardDraft('cpu'); return true;
      case 'reset-gpu': discardDraft('gpu'); return true;
      case 'reset-bios': discardDraft('bios'); return true;
      case 'reset-customize': discardDraft('customize'); return true;
      case 'restore-defaults-cpu': loadDefaults('cpu'); return true;
      case 'restore-defaults-gpu': loadDefaults('gpu'); return true;
      case 'restore-defaults-bios': loadDefaults('bios'); return true;
      case 'restore-defaults-customize': loadDefaults('customize'); return true;
      case 'bios-recovery': openBiosRecoveryGuide(); return true;
      case 'cleanup-select-recommended': selectRecommendedCleanup(); return true;
      case 'cleanup-filter': state.cleanup.filter = element.dataset.filter; paint(); return true;
      case 'toggle-cleanup': if (element.dataset.id) toggleCleanup(element.dataset.id); return true;
      case 'toggle-cleanup-restore': state.cleanup.restorePoint = !state.cleanup.restorePoint; paint(); return true;
      case 'clear-cleanup': state.cleanup.selected = []; paint(); return true;
      case 'preview-cleanup': openCleanupReview(); return true;
      case 'confirm-cleanup': applyCleanup(); return true;
      case 'apps-filter': if (element.dataset.filter) OT.apps.setFilter(element.dataset.filter); return true;
      case 'app-toggle': if (element.dataset.id) OT.apps.toggleApp(element.dataset.id); return true;
      case 'apps-toggle-category': if (element.dataset.category) OT.apps.toggleCategory(element.dataset.category); return true;
      case 'apps-collapse-all': OT.apps.collapseAll(); return true;
      case 'apps-expand-all': OT.apps.expandAll(); return true;
      case 'apps-clear': OT.apps.clearSelection(); return true;
      case 'apps-review': OT.apps.reviewInstall(); return true;
      case 'apps-install-selected': OT.apps.reviewInstall(); return true;
      case 'apps-uninstall-selected': OT.apps.reviewUninstall(); return true;
      case 'apps-apply': OT.apps.applyChanges(); return true;
      case 'apps-update-all': OT.apps.updateAll(); return true;
      case 'apps-check-updates': OT.apps.checkUpdates(); return true;
      case 'apps-filter-installed': OT.apps.showInstalled(); return true;
      case 'apps-reset-view': OT.apps.resetView(); return true;
      case 'apps-clear-query': OT.apps.clearQuery(); return true;
      case 'set-accent': state.customize.accent = element.dataset.accent; paint(); return true;
      case 'customize-preview-info': openCustomizePreviewInfo(); return true;
      case 'export-log': exportLog(); return true;
      case 'create-restore-point': createRestorePoint(element); return true;
      case 'undo-history': if (element.dataset.id) undoHistory(element.dataset.id); return true;
      case 'undo-last': undoLast(); return true;
      case 'restore-point-guide': openRestoreGuide(); return true;
      case 'set-update-mode': {
        state.settings.updateMode = element.dataset.mode;
        if (element.dataset.mode === 'Manual checks') state.settings.autoCheck = false;
        paint();
        return true;
      }
      case 'toggle-alert': {
        const alert = element.dataset.alert;
        const alerts = state.personalization.alerts;
        state.personalization.alerts = alerts.includes(alert)
          ? alerts.filter((entry) => entry !== alert)
          : alerts.concat(alert);
        paint();
        return true;
      }
      case 'diagnostics-info': openDiagnosticsInfo(); return true;
      case 'reset-preferences':
        openConfirmDialog({
          kicker: 'Reset setup', title: 'Reset personalization?',
          desc: 'This clears your setup answers and returns the dashboard suggestions to their defaults. It does not change CPU, GPU, BIOS, cleanup, or appearance settings.',
          confirmLabel: 'Reset preferences',
          onConfirm: resetPreferences
        });
        return true;
      case 'check-updates': checkForUpdates(); return true;
      case 'updates-tab':
        state.updatesTab = element.dataset.tab === 'drivers' ? 'drivers' : 'software';
        paint();
        return true;
      case 'open-drivers': openDrivers(); return true;
      case 'driver-filter': setDriverFilter(element.dataset.filter); return true;
      case 'driver-toggle': if (element.dataset.id) toggleDriver(element.dataset.id); return true;
      case 'drivers-select-all': selectAllDrivers(); return true;
      case 'drivers-clear': clearDrivers(); return true;
      case 'review-drivers': openDriverReview(); return true;
      case 'apply-drivers': applyDriverUpdates(); return true;
      case 'check-drivers': checkDrivers(element); return true;
      case 'driver-report': openDriverReport(); return true;
      case 'update-now':
        if (document.getElementById('update-progress')) { startUpdate(); return true; }
        state.notificationsOpen = false;
        OT.core.renderNotifications();
        openUpdateModal();
        return true;
      case 'update-later': dismissUpdate(false); return true;
      case 'update-stay': dismissUpdate(true); return true;
      case 'release-notes': openReleaseNotes(); return true;
      case 'copy-install': copyText(OT.repo.install).then((ok) => OT.core.toast(ok ? 'Command copied' : 'Could not copy', ok ? 'Paste it into PowerShell on another PC.' : 'Select the command manually.', ok ? 'copy' : 'warning')); return true;
      case 'copy-repo-link': copyText(OT.repo.url).then((ok) => OT.core.toast(ok ? 'Repository link copied' : 'Could not copy', ok ? 'Review the source and signed releases.' : 'Select the link manually.', ok ? 'copy' : 'warning')); return true;
      case 'copy-uninstall-path': copyText('%LOCALAPPDATA%\\OneForAllTune').then((ok) => OT.core.toast(ok ? 'Data path copied' : 'Could not copy', ok ? 'Profiles and recovery snapshots live here.' : 'Select the path manually.', ok ? 'copy' : 'warning')); return true;
      case 'copy-bios-guide': copyText('OneForAll Tune BIOS recovery: 1. Power off and unplug. 2. Clear CMOS using the ASUS B650E-F procedure. 3. Boot to BIOS and load optimized defaults. 4. Re-enable Secure Boot and the boot device. 5. Recover or remove stale BIOS values in Activity.').then((ok) => OT.core.toast(ok ? 'Recovery steps copied' : 'Could not copy', 'Keep these steps available offline.', ok ? 'copy' : 'warning')); return true;
      case 'uninstall': openUninstallInfo(); return true;
      case 'open-repo': openRepoInfo(); return true;
      case 'open-contributing': openContributingInfo(); return true;
      default: return false;
    }
  }

  /* Keep the driver review open while packages are being installed. */
  document.addEventListener('click', (event) => {
    if (!driverTimer) return;
    const backdrop = event.target.closest('[data-modal-backdrop]');
    if (backdrop && event.target === backdrop) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
  document.addEventListener('toggle', (event) => {
    const details = event.target && event.target.closest ? event.target.closest('details[data-tweak-group]') : null;
    if (!details) return;
    const id = details.dataset.tweakGroup;
    const open = state.tweaksOpen || (state.tweaksOpen = []);
    const index = open.indexOf(id);
    if (details.open && index === -1) open.push(id);
    if (!details.open && index !== -1) open.splice(index, 1);
  }, true);

  document.addEventListener('keydown', (event) => {
    if (driverTimer && event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  document.addEventListener('click', (event) => {
    const actionElement = event.target.closest('[data-action]');
    const pageElement = event.target.closest('[data-page]');

    if (state.notificationsOpen && !event.target.closest('.popover') && !event.target.closest('[data-action="toggle-notifications"]')) {
      state.notificationsOpen = false;
      OT.core.renderNotifications();
    }

    if (actionElement) {
      const handled = handleAction(actionElement.dataset.action, actionElement);
      if (handled) {
        event.preventDefault();
        return;
      }
    }

    const bool = event.target.closest('[data-kind="bool"]');
    if (bool) {
      event.preventDefault();
      const path = bool.dataset.path;
      const keys = path.split('.');
      let target = state;
      for (let i = 0; i < keys.length - 1; i++) target = target[keys[i]];
      const key = keys[keys.length - 1];
      target[key] = !target[key];
      if (path === 'settings.diagnostics' && !target[key]) state.settings.crashReports = false;
      if (path.startsWith('settings.') || path.startsWith('customize.') || path.startsWith('tweaks.')) {
        paint();
      } else {
        bool.classList.toggle('is-on', target[key]);
        bool.setAttribute('aria-checked', target[key]);
        const scope = keys[0];
        if (OT.changeCount[scope]) refreshDock(scope);
      }
      return;
    }

    const choice = event.target.closest('[data-kind="choice"]');
    if (choice) {
      event.preventDefault();
      const path = choice.dataset.path;
      const keys = path.split('.');
      let target = state;
      for (let i = 0; i < keys.length - 1; i++) target = target[keys[i]];
      target[keys[keys.length - 1]] = choice.dataset.value;
      paint();
      return;
    }

    if (pageElement) {
      event.preventDefault();
      if (pageElement.dataset.searchQuery && pageElement.dataset.page === 'apps') {
        state.apps.filter = 'All';
        state.apps.query = pageElement.dataset.searchQuery;
        state.apps.collapsed = [];
      }
      if (pageElement.closest('.modal-backdrop')) OT.core.closeModal();
      OT.core.navigate(pageElement.dataset.page);
    }
  });

  document.addEventListener('input', (event) => {
    const range = event.target.closest('input[data-kind="range"]');
    if (!range) return;
    const path = range.dataset.path;
    const keys = path.split('.');
    let target = state;
    for (let i = 0; i < keys.length - 1; i++) target = target[keys[i]];
    const value = Number(range.value);
    target[keys[keys.length - 1]] = value;
    const min = Number(range.min);
    const max = Number(range.max);
    const fill = max === min ? 0 : ((value - min) / (max - min)) * 100;
    range.style.setProperty('--fill', `${fill}%`);
    const output = document.querySelector(`[data-range-output="${path}"]`);
    if (output) output.textContent = value;
    const scope = keys[0];
    if (OT.changeCount[scope]) refreshDock(scope);
  });

  document.addEventListener('change', (event) => {
    const tweakChoice = event.target.closest('[data-tweak-choice]');
    if (tweakChoice) {
      state.tweaks[tweakChoice.dataset.tweakChoice] = tweakChoice.value;
      paint();
      return;
    }
    const select = event.target.closest('select[data-kind="bios"]');
    if (select) {
      state.bios[select.dataset.biosKey] = select.value;
      paint();
      return;
    }
    if (event.target.id === 'profile-import') {
      const file = event.target.files && event.target.files[0];
      event.target.value = '';
      importProfileFile(file);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && event.target.id === 'wizard-custom-app') {
      event.preventDefault();
      OT.wizard.addApp();
      return;
    }
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[role="button"][data-action], [role="checkbox"][data-action]')) {
      event.preventDefault();
      event.target.click();
    }
  });

  /* Boot ---------------------------------------------------- */
  OT.addHistory = addHistory;
  importSharedProfile();
  OT.core.renderApp();
})();
