/* OneForAll Tune icon set — lightweight line icons drawn for the prototype. */
(function () {
  const paths = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/>',
    layers: '<path d="m12 2.7 9 4.8-9 4.8-9-4.8 9-4.8Z"/><path d="m3 12.2 9 4.8 9-4.8"/><path d="m3 16.8 9 4.8 9-4.8"/>',
    cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    gpu: '<rect x="2.5" y="6.5" width="19" height="11" rx="2.2"/><circle cx="8.5" cy="12" r="2.6"/><circle cx="15.5" cy="12" r="2.6"/><path d="M5.5 17.5v2M18.5 17.5v2M21 10h1.5M21 14h1.5"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3"/><path d="M1.5 14h5M9.5 8h5M17.5 16h5"/>',
    sparkles: '<path d="m12 3-1.2 3.4a3 3 0 0 1-1.8 1.8L5.5 9.5l3.5 1.3a3 3 0 0 1 1.8 1.8L12 16l1.2-3.4a3 3 0 0 1 1.8-1.8l3.5-1.3-3.5-1.3a3 3 0 0 1-1.8-1.8L12 3Z"/><path d="m5 16-.5 1.4a2 2 0 0 1-1.1 1.1L2 19l1.4.5a2 2 0 0 1 1.1 1.1L5 22l.5-1.4a2 2 0 0 1 1.1-1.1L8 19l-1.4-.5a2 2 0 0 1-1.1-1.1L5 16Z"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18h1.4a2.1 2.1 0 0 0 1.2-3.8 2.1 2.1 0 0 1 1.2-3.8H18A3 3 0 0 0 21 10c0-4-4-7-9-7Z"/><circle cx="7.6" cy="10" r=".8" fill="currentColor" stroke="none"/><circle cx="10" cy="6.7" r=".8" fill="currentColor" stroke="none"/><circle cx="14.2" cy="6.5" r=".8" fill="currentColor" stroke="none"/><circle cx="17.3" cy="9.1" r=".8" fill="currentColor" stroke="none"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3.5 2"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/>',
    search: '<circle cx="11" cy="11" r="7.5"/><path d="m20.5 20.5-4.1-4.1"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    bell: '<path d="M6.2 8.4a5.8 5.8 0 0 1 11.6 0c0 5.8 2.7 7.4 2.7 7.4H3.5s2.7-1.6 2.7-7.4"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    arrowRight: '<path d="M4 12h16M14 6l6 6-6 6"/>',
    arrowLeft: '<path d="M20 12H4M10 18l-6-6 6-6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronRight: '<path d="m9 6 6 6-6 6"/>',
    chevronUp: '<path d="m6 15 6-6 6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.7 2.7L16.5 9"/>',
    shield: '<path d="M20 12.8c0 4.8-3.4 7.3-7.6 8.8a1.2 1.2 0 0 1-.8 0C7.4 20.1 4 17.6 4 12.8V5.8a1 1 0 0 1 1-1c2 0 4.4-1.1 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.6 3.7 17 4.8 19 4.8a1 1 0 0 1 1 1Z"/><path d="m9 12 2 2 4-4"/>',
    thermometer: '<path d="M14 4.5v9.8a4.2 4.2 0 1 1-4 0V4.5a2 2 0 0 1 4 0Z"/><path d="M12 9v7.5"/>',
    zap: '<path d="M13.2 2.7 4.7 13a.6.6 0 0 0 .5 1h5.3l-1 7.3a.6.6 0 0 0 1.1.4l8.5-10.3a.6.6 0 0 0-.5-1h-5.3l1-7.3a.6.6 0 0 0-1.1-.4Z"/>',
    wind: '<path d="M3 8h10.5a2.5 2.5 0 1 0-2.3-3.5M3 12h15a2.5 2.5 0 1 1-2.3 3.5M3 16h6.5a2.2 2.2 0 1 1-2 3.1"/>',
    activity: '<path d="M3 12h4l2.4-7 4.2 14 2.4-7H21"/>',
    wifi: '<path d="M2.5 8.8a13.6 13.6 0 0 1 19 0M5.6 12.2a9.2 9.2 0 0 1 12.8 0M8.8 15.6a4.7 4.7 0 0 1 6.4 0"/><circle cx="12" cy="19" r=".9" fill="currentColor" stroke="none"/>',
    network: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.4 4 5.6 4 9s-1.4 6.6-4 9c-2.6-2.4-4-5.6-4-9s1.4-6.6 4-9Z"/>',
    scan: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M4 12h16"/>',
    rotate: '<path d="M3.5 12a8.5 8.5 0 1 0 2.8-6.3L3 9"/><path d="M3 3.5V9h5.5"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m16 6-4-4-4 4M12 2v13"/>',
    share: '<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="m16 6-4-4-4 4M12 2v13"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20.7 14.2A8.5 8.5 0 0 1 9.8 3.3 8.5 8.5 0 1 0 20.7 14.2Z"/>',
    monitor: '<rect x="2.5" y="3.5" width="19" height="13" rx="2"/><path d="M8 21h8M12 16.5V21"/>',
    laptop: '<rect x="4" y="4" width="16" height="11" rx="2"/><path d="M2 19h20"/>',
    trash: '<path d="M3 6h18M8 6V3.8A.8.8 0 0 1 8.8 3h6.4a.8.8 0 0 1 .8.8V6M19 6l-1 14a2 2 0 0 1-2 1.7H8A2 2 0 0 1 6 20L5 6"/><path d="M10 11v6M14 11v6"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    more: '<circle cx="5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
    warning: '<path d="m10.3 4.2-8 13.5A1.8 1.8 0 0 0 3.8 21h16.4a1.8 1.8 0 0 0 1.5-3.3l-8-13.5a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    gamepad: '<path d="M7.5 7.5h9c2.4 0 4.2 1.8 4.5 4.2l.6 4.3a2.5 2.5 0 0 1-4.3 2.2L15 16H9l-2.3 2.2a2.5 2.5 0 0 1-4.3-2.2l.6-4.3c.3-2.4 2.1-4.2 4.5-4.2Z"/><path d="M8 10v4M6 12h4M15.5 11h.01M17.5 13h.01"/>',
    cube: '<path d="m12 2.5 8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3L12 2.5Z"/><path d="M3.7 7.4 12 12l8.3-4.6M12 12v9.3"/>',
    video: '<rect x="2.5" y="6" width="13.5" height="12" rx="2"/><path d="m16 10 5.5-3v10L16 14"/>',
    code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
    headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.5" y="13" width="5" height="8" rx="2"/><rect x="16.5" y="13" width="5" height="8" rx="2"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8.5 7V5A2 2 0 0 1 10.5 3h3A2 2 0 0 1 15.5 5v2M3 12.5h18"/>',
    gauge: '<path d="M4.2 18.4a9 9 0 1 1 15.6 0"/><path d="m12 14 4.2-4.2"/><circle cx="12" cy="14" r="1.4"/>',
    memory: '<rect x="2" y="6" width="20" height="11" rx="1.6"/><path d="M6 9.5v4M10 9.5v4M14 9.5v4M18 9.5v4M5 17v3M9 17v3M15 17v3M19 17v3"/>',
    power: '<path d="M12 2v9"/><path d="M18.4 6.2a9 9 0 1 1-12.8 0"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.3l3.4 2"/>',
    command: '<path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6Z"/>',
    external: '<path d="M14 3h7v7M10 14 21 3"/><path d="M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6"/>',
    refresh: '<path d="M20.5 12a8.5 8.5 0 1 1-2.8-6.3L21 9"/><path d="M21 3.5V9h-5.5"/>',
    play: '<path d="m7 4 13 8-13 8V4Z"/>',
    star: '<path d="m12 2.8 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.4l6.2-.9L12 2.8Z"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z"/>',
    eye: '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    folder: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-12Z"/>',
    leaf: '<path d="M20.5 3.5c0 9-4.5 15-12 15h-5c0-9 4.5-15 12-15h5Z"/><path d="M3 21c2.5-6 7-9 13-12"/>',
    scale: '<path d="M12 3v18M5 7h14M5 7 2.5 13a3 3 0 0 0 5 0L5 7ZM19 7l-2.5 6a3 3 0 0 0 5 0L19 7Z"/><path d="M8 21h8"/>',
    drive: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01M17 7.5h.01M17 16.5h.01"/>',
    package: '<path d="m12 2.6 8.4 4.7v9.4L12 21.4l-8.4-4.7V7.3L12 2.6Z"/><path d="M3.9 7.4 12 11.9l8.1-4.5M12 11.9v9.2"/><path d="M7.9 4.9l8.2 4.5"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    mouse: '<rect x="6" y="2.5" width="12" height="19" rx="6"/><path d="M12 2.5v6"/>',
    dot: '<circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>'
  };

  function icon(name, cls) {
    const body = paths[name] || paths.info;
    return `<svg class="icon ${cls || ''}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">${body}</svg>`;
  }

  function logo(size) {
    const s = size || 30;
    return `<svg class="brand-mark" width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="currentColor"/>
      <path d="M9 20.5v-8M14.7 23V9M20.3 20.5v-8M26 18.5v-4" stroke="#122018" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`;
  }

  window.OT = window.OT || {};
  window.OT.icon = icon;
  window.OT.logo = logo;
  window.OT.Icons = paths;
})();
