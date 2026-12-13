/* OneForAll Tune — optional local Windows backend.
   When the app is opened through server/Start-OneForAllTune.cmd, every apply
   flow talks to the loopback PowerShell server. When it is opened as a normal
   static page, the app stays in preview mode and keeps its original demo flows. */
(function () {
  const OT = window.OT;
  if (!OT) return;

  const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
  let token = null;
  let health = null;
  let ready = false;
  let demoReason = 'Opened without the local Windows server.';
  let bannerDismissed = false;

  try { bannerDismissed = sessionStorage.getItem('ot.backend.banner') === 'off'; } catch (_) {}

  function backendLabel() {
    if (!ready) return 'Preview mode';
    return health && health.elevated ? 'Windows connected' : 'Windows connected';
  }

  function backendTitle() {
    if (!ready) return 'Preview mode — start Start-OneForAllTune.cmd for live Windows changes.';
    return `Connected to ${health.os || 'Windows'}${health.elevated ? ' · administrator' : ' · limited rights'} · port ${health.port}`;
  }

  function paintStatus() {
    document.documentElement.dataset.backend = ready ? 'live' : 'demo';
    document.querySelectorAll('[data-backend-status]').forEach((el) => {
      el.classList.toggle('is-live', ready);
      el.classList.toggle('is-demo', !ready);
      el.title = backendTitle();
      el.setAttribute('aria-label', backendTitle());
      const label = el.querySelector('[data-backend-label]');
      if (label) label.textContent = backendLabel();
    });
    paintBanner();
  }

  function paintBanner() {
    let banner = document.getElementById('backend-banner');
    if (ready || bannerDismissed) {
      if (banner) banner.remove();
      return;
    }
    if (banner) return;
    if (!document.body) return;
    banner = document.createElement('div');
    banner.id = 'backend-banner';
    banner.className = 'backend-banner';
    banner.innerHTML = `<span class="backend-banner-dot" aria-hidden="true"></span>
      <span class="backend-banner-copy"><strong>Preview mode.</strong> Start the Windows launcher to apply changes for real. <span class="backend-banner-reason">${OT.esc ? OT.esc(demoReason) : demoReason}</span></span>
      <button class="backend-banner-link" data-action="backend-info">How to enable</button>
      <button class="backend-banner-close" aria-label="Dismiss preview notice" title="Dismiss">&times;</button>`;
    banner.querySelector('.backend-banner-close').addEventListener('click', () => {
      bannerDismissed = true;
      try { sessionStorage.setItem('ot.backend.banner', 'off'); } catch (_) {}
      banner.remove();
    });
    document.body.appendChild(banner);
  }

  class BackendError extends Error {
    constructor(message, status) {
      super(message);
      this.name = 'BackendError';
      this.status = status;
    }
  }

  async function request(path, options) {
    const opts = options || {};
    const headers = { 'Accept': 'application/json' };
    if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers['X-OT-Token'] = token;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), opts.timeout || 90000);
    let response;
    try {
      response = await fetch(path, {
        method: opts.method || 'GET',
        headers,
        body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
        cache: 'no-store',
        credentials: 'same-origin',
        signal: controller.signal
      });
    } catch (error) {
      window.clearTimeout(timer);
      throw new BackendError('The local OneForAll Tune server did not respond.', 0);
    }
    window.clearTimeout(timer);
    const type = response.headers.get('content-type') || '';
    const payload = type.includes('application/json') ? await response.json().catch(() => null) : null;
    if (!response.ok) {
      throw new BackendError((payload && payload.error) || `Request failed (${response.status}).`, response.status);
    }
    return payload;
  }

  async function init() {
    if (location.protocol === 'file:') {
      demoReason = 'This page was opened as a file.';
      paintStatus();
      return false;
    }
    try {
      const probe = await request('/api/health', { timeout: 3500 });
      if (!probe || probe.ok !== true) {
        demoReason = (probe && probe.message) || 'The local server is running in preview mode.';
        health = probe || null;
        paintStatus();
        return false;
      }
      health = probe;
      token = probe.token;
      ready = true;
      paintStatus();
      document.dispatchEvent(new CustomEvent('ot:backend-ready', { detail: probe }));
      return true;
    } catch (error) {
      demoReason = 'The local Windows server is not running.';
      paintStatus();
      return false;
    }
  }

  async function waitForJob(id, onProgress) {
    for (let attempt = 0; attempt < 1200; attempt++) {
      const job = await request(`/api/jobs/${encodeURIComponent(id)}`, { timeout: 10000 });
      if (onProgress) onProgress(job);
      if (!job || job.missing) throw new BackendError('That job no longer exists.', 404);
      if (job.done) return job;
      await sleep(700);
    }
    throw new BackendError('The job took too long. Check the server window for details.', 408);
  }

  const api = {
    get ready() { return ready; },
    get health() { return health; },
    get demoReason() { return demoReason; },
    get system() { return health && health.system ? health.system : null; },
    init,
    refresh: paintStatus,
    request,
    applyTuning(scope, values) {
      return request('/api/tuning/apply', { method: 'POST', body: { scope, values } });
    },
    applyCleanup(ids, restorePoint) {
      return request('/api/cleanup/apply', {
        method: 'POST',
        body: { ids, restorePoint: Boolean(restorePoint) }
      });
    },
    restorePoint() {
      return request('/api/restorepoint', { method: 'POST', body: {} });
    },
    scan() {
      return request('/api/scan', { method: 'POST', body: {} });
    },
    undo(batchId) {
      return request('/api/undo', { method: 'POST', body: { batchId } });
    },
    async install(items, onProgress) {
      const created = await request('/api/apps/apply', { method: 'POST', body: { items } });
      if (!created || !created.jobId) throw new BackendError('The server did not create an install job.', 500);
      return waitForJob(created.jobId, onProgress);
    },
    async refreshApps() {
      const list = await request('/api/apps/installed', { timeout: 45000 });
      if (!list || !list.ok) return null;
      const installed = list.installed || {};
      (OT.data && OT.data.appCatalog ? OT.data.appCatalog : []).forEach((app) => {
        if (!list.mapped || !list.mapped.includes(app.id)) return;
        const record = installed[app.id];
        if (record) {
          app.installed = true;
          if (record.version) app.current = record.version;
        } else {
          app.installed = false;
          app.current = null;
        }
      });
      return list;
    },
    stopServer() {
      return request('/api/shutdown', { method: 'POST', body: {}, timeout: 5000 });
    }
  };

  OT.backend = api;
  init();
})();
