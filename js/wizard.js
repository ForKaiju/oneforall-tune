/* OneForAll Tune prototype — optional personalization wizard. */
(function () {
  const OT = window.OT;
  const data = OT.data;
  const state = OT.state;
  const esc = OT.esc;
  const icon = OT.icon;

  const stepMeta = [
    { label: 'Your focus', desc: 'What matters and what you use' },
    { label: 'Your control', desc: 'How suggestions work' },
    { label: 'Signals', desc: 'Alerts, updates, and privacy' },
    { label: 'Ready', desc: 'Review your setup' }
  ];

  function progressBars(step) {
    return Array.from({ length: 4 }, (_, index) => `<span class="${index < step ? 'is-filled' : index === step ? 'is-current' : ''}"></span>`).join('');
  }

  function asideMarkup(step) {
    return `<aside class="wizard-aside">
      <div class="wizard-aside-top">${OT.logo(27)}<strong>OneForAll Tune</strong></div>
      <h2>A PC that works the way <em>you do.</em></h2>
      <p>A few optional answers shape your dashboard. Technical detail stays where you want it.</p>
      <div class="wizard-steps">
        ${stepMeta.map((entry, index) => `<div class="wizard-step ${index === step ? 'is-active' : index < step ? 'is-done' : ''}">
          <span class="wizard-step-num">${index < step ? '✓' : index + 1}</span>
          <span class="wizard-step-copy"><strong>${entry.label}</strong><span>${entry.desc}</span></span>
        </div>`).join('')}
      </div>
      <div class="wizard-aside-note">${icon('shield')}<span>Every system change is still reviewed and applied by you. Setup only changes suggestions.</span></div>
    </aside>`;
  }

  function priorityOptions(answers) {
    return `<div class="wizard-priorities">
      ${data.priorities.map((entry) => `<button class="priority-option ${answers.priority === entry.value ? 'is-selected' : ''}" data-action="wizard-pick" data-group="priority" data-value="${esc(entry.value)}">
        <span class="icon-wrap">${icon(entry.icon)}</span>
        <span class="priority-option-copy"><strong>${esc(entry.label)}</strong><span>${esc(entry.desc)}</span></span>
        <span class="selection-tick">${icon('check')}</span>
      </button>`).join('')}
    </div>`;
  }

  function stepFocus(answers) {
    return `<h2>What matters most to <em>your PC?</em></h2>
      <p class="wizard-lead">Choose the balance you want OneForAll Tune to aim for. We’ll explain trade-offs and never promise performance gains.</p>
      <div class="wizard-section">
        <div class="wizard-section-label"><span>Priority</span><span class="optional">Choose one</span></div>
        ${priorityOptions(answers)}
      </div>
      <div class="wizard-section">
        <div class="wizard-section-label"><span>What do you mostly use this PC for?</span><span class="optional">Optional</span></div>
        <div class="chip-select">
          ${data.useCases.map((entry) => `<button class="select-chip ${answers.useCase === entry.value ? 'is-selected' : ''}" data-action="wizard-pick" data-group="useCase" data-value="${esc(entry.value)}">${icon(entry.icon)} ${esc(entry.value)}</button>`).join('')}
        </div>
      </div>
      <div class="wizard-section">
        <div class="wizard-section-label"><span>Anything specific we should tune for?</span><span class="optional">Optional</span></div>
        <div class="chip-select">
          ${data.appSuggestions.map((app) => `<button class="select-chip ${answers.apps.includes(app) ? 'is-selected' : ''}" data-action="wizard-pick" data-group="apps" data-value="${esc(app)}">${esc(app)}</button>`).join('')}
          ${answers.apps.filter((app) => !data.appSuggestions.includes(app)).map((app) => `<button class="select-chip is-selected" data-action="wizard-pick" data-group="apps" data-value="${esc(app)}">${esc(app)} ×</button>`).join('')}
        </div>
        <div class="app-suggestion-input" style="margin-top:7px">
          <input class="input" id="wizard-custom-app" type="text" maxlength="40" placeholder="Add a game or app…" aria-label="Add a custom app" />
          <button class="btn btn-secondary btn-sm" data-action="wizard-add-app">Add</button>
        </div>
      </div>`;
  }

  function stepControl(answers) {
    return `<h2>How hands-on do <em>you want to be?</em></h2>
      <p class="wizard-lead">Pick a starting point. You can always open individual settings or switch approaches later.</p>
      <div class="wizard-section">
        <div class="wizard-section-label"><span>Control level</span><span class="optional">Change anytime</span></div>
        <div class="wizard-choice-list">
          ${data.controls.map((entry) => `<button class="wizard-choice ${answers.control === entry.value ? 'is-selected' : ''}" data-action="wizard-pick" data-group="control" data-value="${esc(entry.value)}">
            <span class="radio-mark"></span>
            <span class="wizard-choice-icon">${icon(entry.icon)}</span>
            <span class="wizard-choice-copy"><strong>${esc(entry.title)}</strong><span>${esc(entry.desc)}</span></span>
            ${answers.control === entry.value ? `<span class="pill success" style="font-size:6.5px">Selected</span>` : ''}
          </button>`).join('')}
        </div>
      </div>
      <div class="wizard-section">
        <div class="wizard-section-label"><span>Windows cleanup</span><span class="optional">Always reviewed first</span></div>
        <div class="chip-select">
          ${data.cleanupPreferences.map((entry) => `<button class="select-chip ${answers.cleanup === entry.value ? 'is-selected' : ''}" data-action="wizard-pick" data-group="cleanup" data-value="${esc(entry.value)}" title="${esc(entry.desc)}">${esc(entry.title)}</button>`).join('')}
        </div>
        <p class="field-hint" style="margin-top:6px">Nothing is removed without your review. Cleanup remains in your control.</p>
      </div>
      <div class="wizard-section">
        <div class="wizard-section-label"><span>Alerts you want to see</span><span class="optional">Optional</span></div>
        <div class="chip-select">
          ${data.alerts.map((entry) => `<button class="select-chip ${answers.alerts.includes(entry.value) ? 'is-selected' : ''}" data-action="wizard-toggle-alert" data-alert="${esc(entry.value)}">${icon(entry.icon)} ${esc(entry.value)}</button>`).join('')}
        </div>
      </div>`;
  }

  function stepSignals(answers) {
    return `<h2>Stay in the loop, <em>your way.</em></h2>
      <p class="wizard-lead">Choose how updates work and whether OneForAll Tune may share optional diagnostics. You can change all of this from Settings.</p>
      <div class="wizard-section">
        <div class="wizard-section-label"><span>How should updates work?</span><span class="optional">Release notes always available</span></div>
        <div class="wizard-choice-list">
          ${data.updateModes.map((entry) => `<button class="wizard-choice ${answers.updates === entry.value ? 'is-selected' : ''}" data-action="wizard-pick" data-group="updates" data-value="${esc(entry.value)}">
            <span class="radio-mark"></span>
            <span class="wizard-choice-copy"><strong>${esc(entry.title)}</strong><span>${esc(entry.desc)}</span></span>
          </button>`).join('')}
        </div>
      </div>
      <div class="wizard-section">
        <div class="wizard-section-label"><span>Anonymous diagnostics</span><span class="optional">Off by default</span></div>
        <div class="wizard-toggle-line">
          <button class="switch ${answers.diagnostics ? 'is-on' : ''}" data-action="wizard-toggle-diagnostics" role="switch" aria-checked="${answers.diagnostics}" aria-label="Share anonymous diagnostics"></button>
          <div><strong>Help improve hardware compatibility</strong><span>Share crash and compatibility summaries only. No personal data, app names, or profile contents.</span></div>
        </div>
      </div>
      <div class="banner" style="margin-top:14px">
        ${icon('info')}
        <div><strong>Your setup is optional.</strong> You can skip any question and update these answers later from Settings.</div>
      </div>`;
  }

  function recommendedProfile(answers) {
    if (answers.useCase === 'Gaming') return OT.data.profiles.find((profile) => profile.id === 'fortnite');
    if (answers.useCase === '3D modelling') return OT.data.profiles.find((profile) => profile.id === 'creator');
    if (answers.useCase === 'Streaming') return OT.data.profiles.find((profile) => profile.id === 'stream');
    if (answers.priority === 'Quieter operation') return OT.data.profiles.find((profile) => profile.id === 'quiet');
    if (answers.useCase === 'Programming' || answers.useCase === 'Everyday use') return OT.data.profiles.find((profile) => profile.id === 'everyday');
    return OT.data.profiles.find((profile) => profile.id === 'creator');
  }

  function stepReady(answers) {
    const profile = recommendedProfile(answers);
    return `<span class="wizard-done-mark">${icon('check')}</span>
      <h2 style="margin-top:12px">You’re all <em>set up.</em></h2>
      <p class="wizard-lead">OneForAll Tune will use these answers to shape your dashboard, recommendations, and alerts. Nothing has been changed on your PC.</p>
      <div class="wizard-summary">
        <div class="wizard-summary-card">
          <h4>Your priorities</h4>
          <div class="summary-chips">
            <span class="summary-chip">${icon('scale')} ${esc(answers.priority)}</span>
            <span class="summary-chip">${icon('monitor')} ${esc(answers.useCase)}</span>
            <span class="summary-chip">${icon('sparkles')} ${esc(answers.control)}</span>
            ${answers.apps.slice(0, 3).map((app) => `<span class="summary-chip">${esc(app)}</span>`).join('')}
          </div>
        </div>
        <div class="wizard-summary-card">
          <h4>Alerts, updates & privacy</h4>
          <div class="summary-chips">
            ${answers.alerts.map((alert) => `<span class="summary-chip">${icon('bell')} ${esc(alert)}</span>`).join('') || '<span class="summary-chip">No alerts selected</span>'}
            <span class="summary-chip">${icon('download')} ${esc(answers.updates)}</span>
            <span class="summary-chip">${icon('shield')} Diagnostics ${answers.diagnostics ? 'on' : 'off'}</span>
          </div>
        </div>
        <div class="wizard-recommend">
          <span class="wizard-recommend-icon">${icon(profile.icon)}</span>
          <div class="wizard-recommend-copy"><strong>Suggested starting point: ${esc(profile.name)}</strong><span>${esc(profile.description)}</span></div>
          <span class="pill success">Compatible</span>
        </div>
        <p class="field-hint">This is only a suggestion. You can review every change before applying a profile.</p>
      </div>`;
  }

  function wizardContent() {
    if (!state.wizard) return '';
    const { step, answers } = state.wizard;
    const stepContent = step === 0 ? stepFocus(answers) : step === 1 ? stepControl(answers) : step === 2 ? stepSignals(answers) : stepReady(answers);
    return `<div class="wizard-layout">
      ${asideMarkup(step)}
      <div class="wizard-main">
        <div class="wizard-main-head">
          <div class="wizard-progress" aria-label="Setup progress">${progressBars(step)}</div>
          <button class="wizard-skip" data-action="wizard-skip">Skip for now</button>
        </div>
        <div class="wizard-scroll">${stepContent}</div>
        <div class="wizard-footer">
          <span class="wizard-footer-note">${icon('shield')} Optional · changes only your experience</span>
          <div class="wizard-footer-actions">
            ${step > 0 ? `<button class="btn btn-secondary" data-action="wizard-back">${icon('arrowLeft')} Back</button>` : ''}
            <button class="btn btn-primary" data-action="wizard-next">${step === 3 ? `Finish setup ${icon('check')}` : `Continue ${icon('arrowRight')}`}</button>
          </div>
        </div>
      </div>
    </div>`;
  }

  function paint(scrollTop) {
    const scroller = document.querySelector('.wizard-scroll');
    const previousScroll = scrollTop == null ? (scroller ? scroller.scrollTop : 0) : scrollTop;
    OT.core.openModal(wizardContent(), {
      className: 'wizard-modal',
      label: 'Personalize OneForAll Tune',
      onClose: () => { state.wizard = null; }
    });
    const nextScroller = document.querySelector('.wizard-scroll');
    if (nextScroller) nextScroller.scrollTop = previousScroll;
  }

  function openWizard() {
    const base = JSON.parse(JSON.stringify(state.personalization));
    state.wizard = { step: 0, answers: base };
    paint(0);
  }

  function pick(group, value) {
    if (!state.wizard) return;
    const answers = state.wizard.answers;
    if (group === 'apps') {
      if (answers.apps.includes(value)) answers.apps = answers.apps.filter((app) => app !== value);
      else answers.apps = answers.apps.concat(value);
    } else if (group === 'alerts') {
      if (answers.alerts.includes(value)) answers.alerts = answers.alerts.filter((alert) => alert !== value);
      else answers.alerts = answers.alerts.concat(value);
    } else {
      answers[group] = value;
    }
    paint();
  }

  function toggleAlert(value) {
    pick('alerts', value);
  }

  function toggleDiagnostics() {
    if (!state.wizard) return;
    state.wizard.answers.diagnostics = !state.wizard.answers.diagnostics;
    paint();
  }

  function addApp() {
    if (!state.wizard) return;
    const input = document.getElementById('wizard-custom-app');
    const value = input ? input.value.trim() : '';
    if (!value) return;
    if (!state.wizard.answers.apps.some((app) => app.toLowerCase() === value.toLowerCase())) {
      state.wizard.answers.apps.push(value);
    }
    paint();
    const nextInput = document.getElementById('wizard-custom-app');
    if (nextInput) nextInput.focus();
  }

  function next() {
    if (!state.wizard) return;
    if (state.wizard.step === 3) {
      finish();
      return;
    }
    state.wizard.step += 1;
    paint(0);
  }

  function back() {
    if (!state.wizard || state.wizard.step === 0) return;
    state.wizard.step -= 1;
    paint(0);
  }

  function finish() {
    if (!state.wizard) return;
    state.personalization = JSON.parse(JSON.stringify(state.wizard.answers));
    state.setup.progress = 5;
    state.setup.complete = true;
    state.setup.dismissed = false;
    state.wizard = null;
    OT.core.closeModal();
    OT.core.renderPage({ scroll: false });
    OT.core.toast('Your setup is ready', 'OneForAll Tune will use these preferences for suggestions, alerts, and updates.', 'sparkles');
  }

  function skip() {
    if (state.setup.progress < 5) state.setup.dismissed = true;
    state.wizard = null;
    OT.core.closeModal();
    OT.core.renderPage({ scroll: false });
    OT.core.toast('You can personalize later', 'Your answers are always available in Settings.', 'info');
  }

  OT.wizard = { open: openWizard, pick, toggleAlert, toggleDiagnostics, addApp, next, back, finish, skip };
})();
