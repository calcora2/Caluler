(function () {
  'use strict';

  var configs = {
    'add-days-to-date-calculator.html': ['Date Shift Timeline', 'Starting date, day offset and resulting date', 'add-days'],
    'age-calculator.html': ['Age Passport', 'A keepsake view of your age today', 'age'],
    'age-at-date-calculator.html': ['Age Chronograph', 'Completed age on a selected date', 'age-at-date'],
    'business-days-calculator.html': ['Weekday Calendar Map', 'A date range split into working days and weekends', 'business-days'],
    'countdown-calculator.html': ['Countdown Clock', 'Time remaining until your target', 'countdown'],
    'date-calculator.html': ['Calendar Span', 'A calendar-to-calendar view of elapsed days', 'date-span'],
    'date-difference-calculator.html': ['Date Difference Bridge', 'Two dates connected by an elapsed-day range', 'date-difference'],
    'hours-to-minutes-calculator.html': ['Hour-to-Minute Converter', 'A clock-unit conversion from hours and minutes', 'hours-minutes'],
    'seconds-converter.html': ['Seconds Time Cascade', 'Seconds organized into hours, minutes and seconds', 'seconds'],
    'time-calculator.html': ['24-Hour Time Arc', 'Start and end times connected across the clock', 'time-span'],
    'unix-timestamp-converter.html': ['Epoch Decoder', 'UNIX TIMESTAMP CONVERTER', 'unix']
  };
  var filename = location.pathname.split('/').pop();
  var config = configs[filename];
  if (!config) return;

  var svgNS = 'http://www.w3.org/2000/svg';
  var calculator = document.querySelector('.calculator');
  var result = document.getElementById('result');
  if (!calculator || !result) return;
  var inputPanel = calculator;
  var isDateJourney = config[2] === 'date-difference';
  var isAgeJourney = config[2] === 'age';
  var diagramTitle = isDateJourney ? 'Date Journey' : config[0];

  var workspace = document.createElement('div');
  workspace.className = 'caluler-date-workspace calculator';
  calculator.parentNode.insertBefore(workspace, calculator);
  inputPanel.classList.remove('calculator');
  inputPanel.classList.add('caluler-date-inputs');
  workspace.appendChild(inputPanel);

  var panel = document.createElement('section');
  panel.className = 'caluler-date-diagram';
  panel.dataset.diagramKind = config[2];
  panel.setAttribute('aria-label', diagramTitle + ' diagram');
  var headingMarkup = isDateJourney
    ? '<div class="caluler-date-diagram__heading caluler-date-diagram__heading--journey"><svg class="caluler-date-diagram__journey-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="6" width="24" height="22" rx="4"/><path d="M10 3v6M22 3v6M4 13h24M10 18h4M18 18h4M10 23h4"/></svg><div class="caluler-date-diagram__heading-copy"><h2><span>Date</span> <span class="caluler-date-diagram__journey-accent">Journey</span></h2><p>Date Difference Calculator <span class="caluler-date-diagram__status">Preview</span></p></div></div>'
    : isAgeJourney
      ? ''
    : config[2] === 'date-span'
      ? ''
    : config[2] === 'time-span'
      ? '<div class="caluler-date-diagram__heading caluler-date-diagram__heading--time"><svg class="caluler-date-diagram__time-icon" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="20" cy="20" r="16"/><path d="M20 10v11l7 4"/></svg><div class="caluler-date-diagram__heading-copy"><h2>24-Hour Time Arc</h2><p>Start and end times connected across the clock</p></div></div>'
    : config[2] === 'unix'
      ? '<div class="caluler-date-diagram__heading caluler-date-diagram__heading--epoch"><svg class="caluler-date-diagram__epoch-icon" viewBox="0 0 40 40" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="8" width="22" height="25" rx="5" stroke="currentColor" stroke-width="2.4"/><rect x="13" y="4" width="22" height="25" rx="5" stroke="#a38bff" stroke-width="2.4"/><path d="M19 12h10M19 18h10M19 24h6" stroke="currentColor" stroke-width="2.2"/></svg><div class="caluler-date-diagram__heading-copy"><h2 class="caluler-date-diagram__epoch-title">Epoch Decoder</h2><p class="caluler-date-diagram__epoch-subtitle">UNIX TIMESTAMP CONVERTER <span class="caluler-date-diagram__status">Preview</span></p></div></div>'
    : config[2] === 'countdown'
      ? '<div class="caluler-date-diagram__heading"><h2>' + config[0] + '</h2><p>' + config[1] + '</p></div>'
    : '<div class="caluler-date-diagram__heading"><h2>' + config[0] + '</h2><p>' + config[1] + '<span class="caluler-date-diagram__status">Preview</span></p></div>';
  panel.innerHTML =
    '<div class="caluler-date-diagram__head">' + headingMarkup +
    '<div class="caluler-date-diagram__actions" aria-label="Diagram actions">' +
    '<button type="button" data-export="png" aria-label="Download diagram as PNG" title="Download PNG"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v3h14v-3"/></svg></button>' +
    '<button type="button" data-export="print" aria-label="Print diagram" title="Print"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 8V3h10v5M6 17H4V9h16v8h-2M7 14h10v7H7zM17 11h1"/></svg></button></div></div>' +
    '<div class="caluler-date-diagram__body"><svg class="caluler-date-diagram__svg" role="img" aria-label="' + esc(diagramTitle) + '" viewBox="0 0 920 390" preserveAspectRatio="xMidYMid meet"></svg></div>' +
    '<div class="caluler-date-diagram__message" aria-live="polite"></div>';
  workspace.appendChild(panel);
  workspace.appendChild(result);
  calculator = workspace;

  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = new URL('date-time-diagrams.css', document.currentScript.src).href;
  document.head.appendChild(css);

  var svg = panel.querySelector('.caluler-date-diagram__body > .caluler-date-diagram__svg');
  var status = panel.querySelector('.caluler-date-diagram__status');
  var message = panel.querySelector('.caluler-date-diagram__message');
  var currentState = null;
  var lastBusinessDiagramWidth = 0;
  var lastCountdownDiagramWidth = 0;
  var lastResult = '';
  var pendingCalculate = false;
  var animateTimer = 0;
  var secondsAnimationFrame = 0;
  var timeHandAnimationFrame = 0;
  var timeHandAnimation = null;
  var timeHandDisplayedAngles = null;

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }
  function el(tag, attrs, content) {
    var out = '<' + tag;
    Object.keys(attrs || {}).forEach(function (key) { out += ' ' + key + '="' + esc(attrs[key]) + '"'; });
    return out + (content == null ? '/>' : '>' + content + '</' + tag + '>');
  }
  function text(x, y, value, size, cls, anchor, priorityFontSize) {
    var attrs = { x: x, y: y, class: cls || 'dt-label', 'font-size': size || 18, 'text-anchor': anchor || 'middle' };
    if (priorityFontSize) attrs.style = 'font-size:' + (size || 18) + 'px!important';
    return el('text', attrs, esc(value));
  }
  function rect(x, y, w, h, rx, cls, extra) {
    var a = { x: x, y: y, width: w, height: h, rx: rx, class: cls };
    Object.keys(extra || {}).forEach(function (k) { a[k] = extra[k]; });
    return el('rect', a);
  }
  function circle(x, y, r, cls, extra) {
    var a = { cx: x, cy: y, r: r, class: cls };
    Object.keys(extra || {}).forEach(function (k) { a[k] = extra[k]; });
    return el('circle', a);
  }
  function line(x1, y1, x2, y2, cls, extra) {
    var a = { x1: x1, y1: y1, x2: x2, y2: y2, class: cls };
    Object.keys(extra || {}).forEach(function (k) { a[k] = extra[k]; });
    return el('line', a);
  }
  function hot(x, y, w, h, color, value) {
    if (!value) return '';
    return el('rect', {
      x: x, y: y, width: w, height: h, rx: Math.min(18, h / 2), class: 'dt-hot',
      fill: 'transparent', 'data-tip': value, 'data-tip-color': color, tabindex: '0',
      role: 'button', 'aria-label': 'Show calculated value: ' + value
    });
  }
  function dateLabel(raw) {
    if (!raw) return 'Selected date';
    var bits = raw.split('-');
    return bits.length === 3 ? bits[1] + '/' + bits[2] + '/' + bits[0] : raw;
  }
  function values() {
    var data = {};
    calculator.querySelectorAll('input,select').forEach(function (input) { data[input.id] = input.value; });
    return data;
  }
  function validState() {
    var data = values();
    var required = {
      'add-days': ['date'], 'age': ['dob'], 'age-at-date': ['dob', 'asof'],
      'business-days': ['start', 'end'], 'countdown': ['target'], 'date-span': ['start', 'end'],
      'date-difference': ['start', 'end'], 'hours-minutes': [],
      'seconds': [], 'time-span': ['start', 'end'], 'unix': []
    }[config[2]];
    if (!required.every(function (key) { return data[key] != null && data[key] !== ''; })) return null;
    var output = result.textContent.replace(/\s+/g, ' ').trim();
    if (!output || /^(your result|please |enter |choose |target must|invalid|error)/i.test(output)) return null;
    if (config[2] === 'countdown' && new Date(data.target).getTime() <= Date.now()) return null;
    if (config[2] === 'age') {
      var today = new Date();
      var todayKey = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
      var ageMatch = output.match(/\bYou are\s+(\d+)\s+years?,\s*(\d+)\s+months?\s+and\s+(\d+)\s+days?\s+old\b/i);
      if (!ageMatch || !/^\d{4}-\d{2}-\d{2}$/.test(data.dob) || data.dob > todayKey) return null;
      var birthDate = new Date(data.dob + 'T00:00:00Z');
      if (!Number.isFinite(birthDate.getTime()) || birthDate.toISOString().slice(0, 10) !== data.dob) return null;
      return { inputs: data, result: output, age: { years: Number(ageMatch[1]), months: Number(ageMatch[2]), days: Number(ageMatch[3]) }, asOf: todayKey };
    }
    if (config[2] === 'age-at-date' && new Date(data.asof + 'T00:00:00Z') < new Date(data.dob + 'T00:00:00Z')) return null;
    if (config[2] === 'business-days' || config[2] === 'date-span' || config[2] === 'date-difference' || config[2] === 'age-at-date' || config[2] === 'add-days') {
      var dateKeys = config[2] === 'add-days' ? ['date'] : config[2] === 'age-at-date' ? ['dob', 'asof'] : ['start', 'end'];
      if (!dateKeys.every(function (key) { return !isNaN(new Date(data[key] + 'T00:00:00Z').getTime()); })) return null;
    }
    if (config[2] === 'hours-minutes' && !(Number(data.hours) >= 0 && Number(data.minutes) >= 0)) return null;
    if (config[2] === 'seconds' && !(Number(data.seconds) >= 0)) return null;
    if (config[2] === 'unix' && (!Number.isFinite(Number(data.timestamp)) || !Number.isFinite(new Date(Number(data.timestamp) * 1000).getTime()))) return null;
    return { inputs: data, result: output };
  }
  function countdownStateFromCalculation(calculation, isPreview) {
    if (!calculation || !calculation.inputs || calculation.status === 'invalid') return null;
    var valid = calculation.status === 'valid';
    var expired = calculation.status === 'expired';
    if (!valid && !expired) return null;
    return {
      inputs: calculation.inputs,
      result: calculation.resultText || '',
      countdown: {
        days: Number(calculation.days),
        hours: Number(calculation.hours),
        minutes: Number(calculation.minutes),
        summary: String(calculation.summary || '')
      },
      expired: expired,
      isPreview: Boolean(isPreview)
    };
  }

  function isDarkTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ||
      document.documentElement.classList.contains('dark-mode') || document.body.classList.contains('dark-mode');
  }
  function unixSvgThemeStyles(dark) {
    var surface = dark ? '#0b1730' : '#f8fbff';
    var border = dark ? '#43d7ff' : '#a9cbd9';
    var input = dark ? '#102744' : '#edf8fc';
    var inputBorder = dark ? '#58d9ff' : '#116f9f';
    var output = dark ? '#111f3c' : '#ffffff';
    var outputBorder = dark ? '#3e6682' : '#c8dbe6';
    var kicker = dark ? '#79e5ff' : '#116f9f';
    var ink = dark ? '#f1f7ff' : '#102a43';
    var muted = dark ? '#a9bfd2' : '#526b7c';
    var decode = dark ? '#302654' : '#eee9fb';
    var decodeBorder = dark ? '#aa91ff' : '#8871c9';
    var decodeInk = dark ? '#e8e0ff' : '#4f3d83';
    var accent = dark ? '#58d9ff' : '#1686b5';
    var accentIcon = dark ? '#58d9ff' : '#116f9f';
    var glow = dark ? 'rgba(88,217,255,.28)' : 'rgba(17,111,159,.12)';
    return '<style>' +
      '.dt-unix-surface{fill:' + surface + ';stroke:' + border + ';stroke-width:2;filter:drop-shadow(0 0 4px ' + glow + ')}' +
      '.dt-unix-input-card{fill:' + input + ';stroke:' + inputBorder + ';stroke-width:2;filter:drop-shadow(0 0 7px ' + glow + ')}' +
      '.dt-unix-output-card{fill:' + output + ';stroke:' + outputBorder + ';stroke-width:1.7}' +
      '.dt-unix-kicker{fill:' + kicker + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:700;letter-spacing:.12em;pointer-events:none}' +
      '.dt-unix-timestamp,.dt-unix-weekday,.dt-unix-date,.dt-unix-time{fill:' + ink + ';font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:750;font-variant-numeric:tabular-nums;pointer-events:none}' +
      '.dt-unix-note{fill:' + muted + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:600;letter-spacing:.08em;pointer-events:none}' +
      '.dt-unix-decode{fill:' + decode + ';stroke:' + decodeBorder + ';stroke-width:1.8;filter:drop-shadow(0 0 6px ' + glow + ')}' +
      '.dt-unix-decode-text{fill:' + decodeInk + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:750;letter-spacing:.11em;pointer-events:none}' +
      '.dt-unix-connector,.dt-unix-branch,.dt-unix-arrow,.dt-unix-icon-line{fill:none;stroke:' + accent + ';stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}' +
      '.dt-unix-branch{stroke-width:2;opacity:.78}.dt-unix-icon-frame{fill:none;stroke:' + accentIcon + ';stroke-width:1.8}.dt-unix-icon-dot{fill:' + (dark ? '#a38bff' : '#7456b8') + '}' +
      '</style>';
  }
  function agePassportSvgStyles() {
    return '<style>' +
      '.dt-age-passport-base{fill:url(#dtAgePassportSurface);stroke:url(#dtAgePassportEdge);stroke-width:3;filter:url(#dtAgeTicketShadow)}' +
      '.dt-passport-card{fill:url(#dtAgePassportSurface);stroke:url(#dtAgePassportEdge);stroke-width:2.8;filter:url(#dtAgeTicketShadow)}.dt-passport-inner-edge{fill:none;stroke:url(#dtAgeInnerEdge);stroke-width:1.15}' +
      '.dt-passport-texture{fill:url(#dtAgeLeatherTexture);opacity:.42;pointer-events:none}.dt-passport-light-wash{fill:url(#dtAgeCornerLight);opacity:.38;pointer-events:none}.dt-passport-map-halo{fill:url(#dtAgeMapHalo);opacity:.52}.dt-passport-map-dots{fill:url(#dtAgeMapDots);opacity:.68}.dt-passport-map-outline{fill:none;stroke:#49c9c5;stroke-opacity:.12;stroke-width:1.15}.dt-passport-globe{fill:none;stroke:url(#dtAgeGlobeLine);stroke-width:1.15;stroke-opacity:.33}' +
       '.dt-passport-divider{stroke:url(#dtAgeDivider);stroke-width:1.25;filter:url(#dtAgeFineGlow)}.dt-passport-title{fill:url(#dtAgeGoldLettering);font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:750;letter-spacing:.18em;filter:url(#dtAgeGoldTypeGlow)}.dt-passport-title-highlight{fill:none;stroke:#fff2c2;stroke-opacity:.32;stroke-width:.55;paint-order:stroke fill;font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:750;letter-spacing:.18em}.dt-passport-subtitle{fill:#a8c8cd;font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:650;letter-spacing:.13em}' +
      '.dt-passport-icon{fill:url(#dtAgeIconCover);stroke:url(#dtAgeGoldText);stroke-width:2;filter:url(#dtAgeGoldTextShadow)}.dt-passport-icon-edge{fill:none;stroke:#fff0bb;stroke-opacity:.72;stroke-width:.8}.dt-passport-icon-line{fill:none;stroke:url(#dtAgeGoldText);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.dt-passport-icon-globe{fill:none;stroke:#f2d58d;stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round}' +
        '.dt-passport-age{fill:url(#dtAgeNumberFace);stroke:url(#dtAgeNumberBevel);stroke-width:1.15;stroke-linejoin:round;paint-order:stroke fill;font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:800;font-variant-numeric:tabular-nums;filter:url(#dtAgeNumberExtrusion)}.dt-passport-age-glint{fill:none;stroke:#fff9dc;stroke-opacity:.1;stroke-width:.3;paint-order:stroke fill;font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:800;font-variant-numeric:tabular-nums}.dt-passport-age-brush{fill:url(#dtAgeGoldBrush);opacity:.06;pointer-events:none}.dt-passport-years{fill:url(#dtAgeGoldLettering);font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:750;letter-spacing:.24em;filter:url(#dtAgeGoldTypeGlow)}.dt-passport-years-rule{stroke:url(#dtAgeGoldLettering);stroke-width:1.3;stroke-linecap:round;filter:url(#dtAgeGoldTypeGlow)}.dt-passport-title-rule{fill:none;stroke:url(#dtAgeGoldLettering);stroke-width:1.25;stroke-linecap:round;filter:url(#dtAgeGoldTypeGlow);opacity:.88}.dt-passport-months{fill:#fff0c2;font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:700;font-variant-numeric:tabular-nums}' +
       '.dt-passport-pill{fill:url(#dtAgePillFace);stroke:url(#dtAgeGoldText);stroke-width:1.5;filter:url(#dtAgeInsetShadow)}.dt-passport-pill-highlight{fill:none;stroke:#fff2bd;stroke-opacity:.58;stroke-width:.8}.dt-passport-pill-reflection{stroke:url(#dtAgeGoldText);stroke-width:1.05;stroke-linecap:round;opacity:.68}.dt-passport-date-card{fill:url(#dtAgeCardFace);stroke:url(#dtAgeCardEdge);stroke-width:1.6;filter:url(#dtAgeCardShadow)}.dt-passport-card-rule{stroke:#d9b65e;stroke-opacity:.52;stroke-width:1}.dt-passport-card-highlight{fill:none;stroke:#fff2bd;stroke-opacity:.4;stroke-width:.85}.dt-passport-card-notch{fill:#07505a;stroke:#d5ab4f;stroke-width:1.05}.dt-passport-card-label{fill:url(#dtAgeGoldLettering);stroke:#201709;stroke-opacity:.28;stroke-width:.42;paint-order:stroke fill;font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:750;letter-spacing:.16em;filter:url(#dtAgeLabelGlow)}.dt-passport-date{fill:#f8f5e9;font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:750;font-variant-numeric:tabular-nums}' +
      '.dt-passport-route-shadow{fill:none;stroke:#001820;stroke-opacity:.62;stroke-width:8;stroke-linecap:round;filter:url(#dtAgeFineGlow)}.dt-passport-route{fill:none;stroke:url(#dtPassportCyan);stroke-width:3.5;stroke-linecap:round;filter:url(#dtAgeFineGlow)}.dt-passport-route-highlight{fill:none;stroke:#c7fff1;stroke-opacity:.56;stroke-width:.9;stroke-linecap:round}.dt-passport-card-connector{fill:none;stroke:#25d6d0;stroke-opacity:.65;stroke-width:1.5}.dt-passport-endpoint{fill:url(#dtAgeGoldFace);stroke:#fff0b2;stroke-width:1.4;filter:url(#dtAgeFineGlow)}.dt-passport-endpoint-ring{fill:#16353a;stroke:#dfb658;stroke-width:1}.dt-passport-endpoint-core{fill:#6df9e7;stroke:#e7fff3;stroke-width:.7}' +
       '.dt-passport-ribbon{fill:url(#dtAgeRibbonFace);stroke:#8f5a16;stroke-width:1.1;filter:url(#dtAgeMedalShadow)}.dt-passport-ribbon-edge{fill:none;stroke:#fff0b0;stroke-opacity:.86;stroke-width:1.15}.dt-passport-ribbon-fold{fill:#845519;stroke:#f2cf79;stroke-width:.8;opacity:.88}.dt-passport-medal-edge{fill:url(#dtAgeGoldFace);stroke:#fff6d1;stroke-width:1.65;stroke-linejoin:round;filter:url(#dtAgeMedalShadow)}.dt-passport-medal-contour{fill:none;stroke:#583b17;stroke-opacity:.72;stroke-width:.7;stroke-linejoin:round}.dt-passport-medal-rim{fill:url(#dtAgeMedalRim);stroke:#815117;stroke-width:1.5}.dt-passport-medal-rim-highlight{fill:none;stroke:#fff5c5;stroke-opacity:.96;stroke-width:1.05}.dt-passport-medal-face{fill:url(#dtAgeMedalFace);stroke:#6b461c;stroke-width:1.25}.dt-passport-medal-glint{fill:none;stroke:#fff1ba;stroke-opacity:.48;stroke-width:1;stroke-linecap:round}.dt-passport-seal-inner{fill:none;stroke:#f6dfa0;stroke-opacity:.92;stroke-width:1.15}.dt-passport-seal-inner-shadow{fill:none;stroke:#170f0a;stroke-opacity:.9;stroke-width:1.4}.dt-passport-seal-inner-light{fill:none;stroke:#fff0bd;stroke-opacity:.84;stroke-width:.8}.dt-passport-laurel{fill:none;stroke:#f0ce78;stroke-width:1.25;stroke-linecap:round;stroke-linejoin:round}.dt-passport-laurel-leaf{fill:url(#dtAgeLaurelGold);stroke:#fff0b2;stroke-width:.55;stroke-linejoin:round}.dt-passport-laurel-vein{fill:none;stroke:#fff0bc;stroke-opacity:.72;stroke-width:.55;stroke-linecap:round}.dt-passport-medal-divider{stroke:#f0d68a;stroke-opacity:.96;stroke-width:1.15;stroke-linecap:round}.dt-passport-seal-text{fill:#fff0bc;stroke:#17110b;stroke-opacity:.88;stroke-width:.65;paint-order:stroke fill;font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:800;letter-spacing:.015em}.dt-passport-seal-star{fill:url(#dtAgeGoldFace);stroke:#fff8d4;stroke-width:.85;paint-order:stroke fill;filter:url(#dtAgeFineGlow)}' +
      '.dt-passport-confetti{fill:#f4d274;stroke:#fff0b2;stroke-width:.7;transform-box:fill-box;transform-origin:center;pointer-events:none}.dt-passport-confetti--cyan{fill:#56e4de;stroke:#a9fffb}.svg-age-passport[data-animate="true"] .dt-passport-confetti{animation:dt-passport-celebrate .7s ease-out 2 alternate}' +
      '@keyframes dt-passport-celebrate{from{transform:translateY(-2px) rotate(-8deg);opacity:.45}to{transform:translateY(2px) rotate(8deg);opacity:.9}}@media(prefers-reduced-motion:reduce){.svg-age-passport .dt-passport-confetti{animation:none!important}}' +
      '.dt-passport-hot{fill:transparent;stroke:transparent;stroke-width:0;cursor:pointer}.dt-passport-hot:focus-visible{fill:#58d9ff22;stroke:#ffe08b;stroke-width:2;outline:none}' +
      '</style>';
  }
  function base(w, h, content, color) {
    var dark = isDarkTheme();
    var ink = dark ? '#e8f2fa' : '#102a43';
    var muted = dark ? '#b4c5d2' : '#5b7083';
    var bg = dark ? '#13293a' : '#ffffff';
    var soft = dark ? '#19384c' : '#eef7fc';
    var hotContent = content || text(w / 2, h - 28, 'Enter values, then select Calculate', 15, 'dt-muted');
    return '<svg xmlns="' + svgNS + '" class="caluler-date-diagram__svg' + (config[2] === 'age' ? ' svg-age-passport' : '') + '" role="group" aria-label="' + esc(config[0]) + '" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid meet" data-animate="false">' +
      '<style>.dt-label{fill:' + ink + ';font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:650;pointer-events:none}.dt-muted{fill:' + muted + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:500;pointer-events:none}.dt-small{fill:' + muted + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:600;pointer-events:none}.dt-card{fill:' + soft + ';stroke:#c6dfef;stroke-width:2}.dt-track{stroke:#d7e5ee;stroke-width:16;stroke-linecap:round;fill:none}.dt-blue{fill:url(#dtBlue)}.dt-orange{fill:url(#dtOrange)}.dt-teal{fill:url(#dtTeal)}.dt-white{fill:#fff;pointer-events:none}.dt-hot{stroke:' + (color || '#116f9f') + ';stroke-width:0;fill:transparent;cursor:pointer;transform-box:fill-box;transform-origin:center}.dt-tooltip rect{fill:' + bg + ';stroke:' + (color || '#116f9f') + ';stroke-width:2}.dt-tooltip text{fill:' + ink + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-size:14px;font-weight:600}.dt-rule{stroke:#c7d9e6;stroke-width:2;stroke-linecap:round}.dt-dot{fill:#fff;stroke:#1686b5;stroke-width:4}.dt-journey-card{fill:' + (dark ? '#173b43' : '#f5fcf9') + ';stroke:' + (dark ? '#4caa96' : '#b8e7dc') + ';stroke-width:2}.dt-journey-calendar{fill:none;stroke:' + (dark ? '#58d9ff' : '#116f9f') + ';stroke-width:2;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}.dt-journey-date{fill:' + ink + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:700;font-variant-numeric:tabular-nums;pointer-events:none}.dt-journey-label,.dt-journey-year{fill:' + muted + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:700;letter-spacing:.08em;pointer-events:none}.dt-journey-timeline,.dt-journey-arrow{fill:none;stroke:' + (dark ? '#58d9ff' : '#12a98f') + ';stroke-width:3;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}.dt-journey-start{fill:' + bg + ';stroke:' + (dark ? '#58d9ff' : '#12a98f') + ';stroke-width:3}.dt-journey-tick{stroke:' + (dark ? '#5e8290' : '#8cbdb4') + ';stroke-width:1.5;stroke-linecap:round}.dt-journey-year{letter-spacing:0;font-weight:600}.dt-shift-offset,.dt-shift-transition{fill:' + muted + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:600;pointer-events:none}.dt-shift-marker{stroke:' + (dark ? '#58d9ff' : '#12a98f') + ';stroke-width:2;stroke-linecap:round;pointer-events:none}.dt-shift-marker-dot{fill:' + bg + ';stroke:' + (dark ? '#58d9ff' : '#12a98f') + ';stroke-width:2;pointer-events:none}.dt-journey-corner{fill:' + (dark ? '#58d9ff' : '#55d8bd') + ';pointer-events:none}.dt-range-card{fill:' + (dark ? '#173b43' : '#f5fcf9') + ';stroke:' + (dark ? '#4caa96' : '#b8e7dc') + ';stroke-width:2}.dt-range-title{fill:' + muted + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:700;letter-spacing:.06em;pointer-events:none}.dt-range-date{fill:' + ink + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:700;font-variant-numeric:tabular-nums;pointer-events:none}.dt-calendar-work{fill:' + (dark ? '#17443f' : '#e7f7f3') + ';stroke:' + (dark ? '#45a793' : '#addfd3') + ';stroke-width:1.5}.dt-calendar-weekend{fill:' + (dark ? '#203441' : '#f1f5f7') + ';stroke:' + (dark ? '#455b68' : '#d6e0e6') + ';stroke-width:1.5}.dt-calendar-work-text{fill:' + (dark ? '#70dec7' : '#087f70') + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:700;pointer-events:none}.dt-calendar-weekend-text,.dt-calendar-legend,.dt-calendar-month,.dt-calendar-counts,.dt-calendar-day-date{fill:' + muted + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:600;pointer-events:none}.dt-calendar-year{fill:' + ink + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:700;font-variant-numeric:tabular-nums;pointer-events:none}.dt-calendar-summary-card{fill:' + (dark ? '#182d39' : '#fbfdfd') + ';stroke:' + (dark ? '#3d5663' : '#d8e4e8') + ';stroke-width:1.5}.dt-countdown-track{fill:none;stroke:' + (dark ? '#365264' : '#e3edf2') + ';stroke-width:74}.dt-countdown-segment{fill:none;stroke-width:74;stroke-linecap:butt}.dt-countdown-days{stroke:url(#dtTeal)}.dt-countdown-hours{stroke:url(#dtBlue)}.dt-countdown-minutes{stroke:url(#dtOrange)}.dt-countdown-value{fill:#fff;font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:800;font-variant-numeric:tabular-nums;pointer-events:none}.dt-countdown-unit{fill:#fff;font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:700;pointer-events:none}.dt-countdown-center{fill:' + bg + ';stroke:' + (dark ? '#31546a' : '#d6e5ef') + ';stroke-width:2}.dt-countdown-center-value{fill:' + ink + ';font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:800;font-variant-numeric:tabular-nums;pointer-events:none}.dt-countdown-center-label{fill:' + muted + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:600;pointer-events:none}.dt-countdown-target{fill:' + (dark ? '#19384c' : '#eef7fc') + ';stroke:' + (dark ? '#31546a' : '#c6dfef') + ';stroke-width:2}.dt-countdown-target-label{fill:' + muted + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:700;letter-spacing:.08em;pointer-events:none}.dt-countdown-target-value{fill:' + ink + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:750;font-variant-numeric:tabular-nums;pointer-events:none}.dt-countdown-status{fill:' + (dark ? '#153d35' : '#e4f7f1') + ';stroke:' + (dark ? '#3d927d' : '#b9e8da') + ';stroke-width:1.5}.dt-countdown-status-text{fill:' + (dark ? '#aaf0dc' : '#087f70') + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:700;pointer-events:none}.dt-countdown-status-check{fill:none;stroke:' + (dark ? '#70dec7' : '#0e9385') + ';stroke-width:3;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}.dt-countdown-hot{fill:none;stroke:transparent;stroke-width:88;stroke-linecap:round;pointer-events:stroke;cursor:pointer}.dt-countdown-hot:focus-visible{stroke:#f1a33a;stroke-width:4}.dt-hot:focus-visible{stroke:#f1a33a;stroke-width:3;outline:none}</style>' +
      (config[2] === 'unix' ? unixSvgThemeStyles(dark) : config[2] === 'age' ? agePassportSvgStyles() : '') +
      '<defs><linearGradient id="dtBlue" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1686b5"/><stop offset="1" stop-color="#116f9f"/></linearGradient><linearGradient id="dtOrange" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f4b23e"/><stop offset="1" stop-color="#d77c0b"/></linearGradient><linearGradient id="dtTeal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#32b8a5"/><stop offset="1" stop-color="#087f75"/></linearGradient><linearGradient id="dtPassportSurface" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#062630"/><stop offset=".52" stop-color="#073843"/><stop offset="1" stop-color="#041f29"/></linearGradient><linearGradient id="dtPassportEdge" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#30f7ee"/><stop offset=".52" stop-color="#6afff5"/><stop offset="1" stop-color="#11b8c9"/></linearGradient><linearGradient id="dtPassportGold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff2bb"/><stop offset=".42" stop-color="#dfbd69"/><stop offset=".72" stop-color="#fff0b1"/><stop offset="1" stop-color="#bc8735"/></linearGradient><linearGradient id="dtPassportRibbon" x1="0" y1="0" x2="0.9" y2="1"><stop stop-color="#fff0a3"/><stop offset=".28" stop-color="#d9a948"/><stop offset=".53" stop-color="#fff0b4"/><stop offset=".76" stop-color="#a9691f"/><stop offset="1" stop-color="#f3d67c"/></linearGradient><linearGradient id="dtPassportMedalRim" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff3bd"/><stop offset=".27" stop-color="#b7802b"/><stop offset=".52" stop-color="#f4d77d"/><stop offset=".78" stop-color="#86531c"/><stop offset="1" stop-color="#f4d680"/></linearGradient><linearGradient id="dtPassportDateCard" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0b3c45"/><stop offset="1" stop-color="#062b34"/></linearGradient><linearGradient id="dtPassportCyan" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#15c9c2"/><stop offset=".55" stop-color="#47fff0"/><stop offset="1" stop-color="#12aeb5"/></linearGradient><radialGradient id="dtPassportSeal"><stop stop-color="#8c682f"/><stop offset=".6" stop-color="#4a351e"/><stop offset="1" stop-color="#171c1a"/></radialGradient><filter id="dtPassportGlow" x="-15%" y="-20%" width="130%" height="140%"><feGaussianBlur stdDeviation="3" result="blur"/><feComposite in="SourceGraphic" in2="blur" operator="over"/></filter><filter id="dtPassportGoldGlow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#f4d274" flood-opacity=".32"/></filter><filter id="dtPassportAgeShadow" x="-18%" y="-18%" width="136%" height="145%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#000b0f" flood-opacity=".55"/><feDropShadow dx="0" dy="0" stdDeviation=".8" flood-color="#fff0ad" flood-opacity=".35"/></filter><filter id="dtPassportMedalShadow" x="-35%" y="-35%" width="170%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="2.4" flood-color="#020e12" flood-opacity=".62"/><feDropShadow dx="0" dy="0" stdDeviation=".7" flood-color="#ffe4a0" flood-opacity=".34"/></filter><filter id="dtPassportCardShadow" x="-12%" y="-20%" width="124%" height="150%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000b0f" flood-opacity=".34"/></filter><filter id="dtShadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#173f57" flood-opacity=".14"/></filter><marker id="dtArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M1 1 8 5 1 9" fill="none" stroke="#1686b5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>' +
      (config[2] === 'age' ? '<defs>' +
        '<linearGradient id="dtAgePassportSurface" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#001820"/><stop offset=".2" stop-color="#00303a"/><stop offset=".46" stop-color="#06434b"/><stop offset=".68" stop-color="#00313b"/><stop offset="1" stop-color="#00151c"/></linearGradient>' +
        '<linearGradient id="dtAgePassportEdge" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#00a9b2"/><stop offset=".14" stop-color="#8bfff0"/><stop offset=".52" stop-color="#00e5e7"/><stop offset=".82" stop-color="#45fff2"/><stop offset="1" stop-color="#008b99"/></linearGradient>' +
        '<linearGradient id="dtAgeInnerEdge" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b9fff1" stop-opacity=".6"/><stop offset=".45" stop-color="#1da7a5" stop-opacity=".15"/><stop offset="1" stop-color="#78f9eb" stop-opacity=".48"/></linearGradient>' +
        '<radialGradient id="dtAgeCornerLight" cx=".03" cy=".05" r=".82"><stop stop-color="#17858a" stop-opacity=".32"/><stop offset=".5" stop-color="#07616a" stop-opacity=".14"/><stop offset="1" stop-color="#00303a" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="dtAgeMapHalo" cx=".52" cy=".42" r=".62"><stop stop-color="#149aa0" stop-opacity=".27"/><stop offset="1" stop-color="#00303a" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="dtAgeGlobeLine" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#42d9d5" stop-opacity=".28"/><stop offset=".52" stop-color="#72efe0" stop-opacity=".1"/><stop offset="1" stop-color="#00bac0" stop-opacity=".3"/></linearGradient>' +
        '<linearGradient id="dtAgeDivider" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d0a446" stop-opacity="0"/><stop offset=".16" stop-color="#f2d58a" stop-opacity=".64"/><stop offset=".52" stop-color="#fff0bd" stop-opacity=".86"/><stop offset=".86" stop-color="#d1a74b" stop-opacity=".56"/><stop offset="1" stop-color="#8a5b1e" stop-opacity="0"/></linearGradient>' +
        '<linearGradient id="dtAgeGoldText" x1="0" y1="0" x2="1" y2=".22"><stop stop-color="#fff7d7"/><stop offset=".24" stop-color="#f4d47d"/><stop offset=".54" stop-color="#d8a744"/><stop offset=".78" stop-color="#fff0b9"/><stop offset="1" stop-color="#ba7b27"/></linearGradient>' +
        '<linearGradient id="dtAgeNumberFace" x1="0" y1="0" x2=".16" y2="1"><stop stop-color="#fff3c6"/><stop offset=".16" stop-color="#f0d181"/><stop offset=".36" stop-color="#d5a34c"/><stop offset=".56" stop-color="#edc46b"/><stop offset=".76" stop-color="#c58b32"/><stop offset=".91" stop-color="#e6bd62"/><stop offset="1" stop-color="#a36b25"/></linearGradient><linearGradient id="dtAgeNumberBevel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff9d9"/><stop offset=".28" stop-color="#e8c36b"/><stop offset=".62" stop-color="#b27a2b"/><stop offset="1" stop-color="#f5d887"/></linearGradient><linearGradient id="dtAgeGoldLettering" x1="0" y1=".05" x2=".92" y2=".7"><stop stop-color="#fff4c7"/><stop offset=".28" stop-color="#e8c16b"/><stop offset=".62" stop-color="#f5dfa0"/><stop offset="1" stop-color="#c28a35"/></linearGradient><linearGradient id="dtAgeGoldFace" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffbe7"/><stop offset=".055" stop-color="#fff1c2"/><stop offset=".16" stop-color="#f3cf69"/><stop offset=".31" stop-color="#c18a2d"/><stop offset=".43" stop-color="#f8df91"/><stop offset=".57" stop-color="#fff6d0"/><stop offset=".69" stop-color="#e5b94f"/><stop offset=".82" stop-color="#ba7c24"/><stop offset=".92" stop-color="#f2ce73"/><stop offset="1" stop-color="#8b5417"/></linearGradient>' +
        '<linearGradient id="dtAgeGoldSide" x1="0" y1="0" x2=".18" y2="1"><stop stop-color="#f5d57f"/><stop offset=".12" stop-color="#a86d20"/><stop offset=".38" stop-color="#63390f"/><stop offset=".72" stop-color="#754411"/><stop offset=".9" stop-color="#bd8428"/><stop offset="1" stop-color="#4b2b0d"/></linearGradient>' +
        '<linearGradient id="dtAgeGoldBevel" x1="0" y1="0" x2=".85" y2="1"><stop stop-color="#fffce8"/><stop offset=".17" stop-color="#fff0b7"/><stop offset=".42" stop-color="#e3b751"/><stop offset=".66" stop-color="#fff4c5"/><stop offset=".84" stop-color="#bf8428"/><stop offset="1" stop-color="#6f4516"/></linearGradient>' +
        '<linearGradient id="dtAgeGoldEdge" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffde9"/><stop offset=".19" stop-color="#fff0bd"/><stop offset=".48" stop-color="#c58a2b"/><stop offset=".76" stop-color="#f6d77e"/><stop offset="1" stop-color="#754716"/></linearGradient>' +
        '<pattern id="dtAgeGoldBrush" patternUnits="userSpaceOnUse" width="36" height="24" patternTransform="rotate(-8)"><path d="M3 7H19M24 7H32M10 17H27" stroke="#fff9df" stroke-opacity=".12" stroke-width=".34"/><path d="M1 12H9M23 21H35" stroke="#815315" stroke-opacity=".1" stroke-width=".3"/></pattern>' +
        '<pattern id="dtAgeLeatherTexture" patternUnits="userSpaceOnUse" width="16" height="16"><path d="M2 3h.4M11 7h.35M6 13h.35M15 15h.3M4 9h.25" stroke="#82e6dc" stroke-opacity=".2" stroke-width="1"/><path d="M0 0h16M0 8h16" stroke="#b0fff2" stroke-opacity=".035" stroke-width=".4"/></pattern>' +
        '<pattern id="dtAgeMapDots" patternUnits="userSpaceOnUse" width="5.5" height="5.5"><circle cx="1.4" cy="1.4" r=".82" fill="#55e0d4" fill-opacity=".68"/><circle cx="4.2" cy="4.2" r=".55" fill="#90fff0" fill-opacity=".3"/></pattern>' +
        '<linearGradient id="dtAgePillFace" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#001920"/><stop offset=".48" stop-color="#00323a"/><stop offset=".86" stop-color="#00252e"/><stop offset="1" stop-color="#00151b"/></linearGradient>' +
        '<linearGradient id="dtAgeCardFace" x1="0" y1="0" x2=".12" y2="1"><stop stop-color="#0b4a53"/><stop offset=".1" stop-color="#073d47"/><stop offset=".55" stop-color="#052f39"/><stop offset=".88" stop-color="#042a34"/><stop offset="1" stop-color="#03212a"/></linearGradient>' +
        '<linearGradient id="dtAgeCardEdge" x1="0" y1="0" x2=".85" y2="1"><stop stop-color="#fff4c7"/><stop offset=".24" stop-color="#e4bf6a"/><stop offset=".58" stop-color="#906321"/><stop offset=".82" stop-color="#bd8a38"/><stop offset="1" stop-color="#f6dc93"/></linearGradient>' +
        '<linearGradient id="dtAgeRibbonFace" x1="0" y1="0" x2=".92" y2="1"><stop stop-color="#fff1b2"/><stop offset=".17" stop-color="#d8a644"/><stop offset=".35" stop-color="#f6dc89"/><stop offset=".54" stop-color="#9d681f"/><stop offset=".72" stop-color="#f1d079"/><stop offset="1" stop-color="#a56c20"/></linearGradient>' +
        '<linearGradient id="dtAgeMedalRim" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fffce0"/><stop offset=".09" stop-color="#a96920"/><stop offset=".2" stop-color="#ffe7a0"/><stop offset=".34" stop-color="#bd832c"/><stop offset=".48" stop-color="#fff1b9"/><stop offset=".61" stop-color="#80501b"/><stop offset=".76" stop-color="#f4d77e"/><stop offset=".9" stop-color="#9b641e"/><stop offset="1" stop-color="#fff0b4"/></linearGradient>' +
        '<radialGradient id="dtAgeMedalFace" cx=".28" cy=".18" r=".9"><stop stop-color="#78572b"/><stop offset=".2" stop-color="#4c341b"/><stop offset=".52" stop-color="#2c2118"/><stop offset=".78" stop-color="#1a1916"/><stop offset="1" stop-color="#090f12"/></radialGradient>' +
        '<linearGradient id="dtAgeLaurelGold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff4c5"/><stop offset=".35" stop-color="#e2bb62"/><stop offset=".68" stop-color="#a87325"/><stop offset="1" stop-color="#f5dc8c"/></linearGradient>' +
        '<linearGradient id="dtAgeIconCover" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#12434b"/><stop offset=".52" stop-color="#052a34"/><stop offset="1" stop-color="#001a21"/></linearGradient>' +
        '<clipPath id="dtAgeMapClip"><path d="M438 164 446 154 461 151 476 156 490 153 503 161 500 170 510 178 506 187 497 190 491 200 482 202 478 211 470 205 467 196 458 193 451 184 442 182 436 173Z"/><path d="M492 143 503 139 515 144 514 154 505 160 496 156Z"/><path d="M487 207 498 204 506 210 505 222 500 234 497 247 491 262 487 252 486 238 480 225Z"/><path d="M535 164 544 157 555 159 561 166 570 166 573 173 564 178 555 174 548 181 539 176Z"/><path d="M548 179 563 178 574 185 576 198 571 211 565 226 558 220 553 207 547 196Z"/><path d="M570 159 588 153 607 158 618 155 637 160 654 159 672 167 681 176 671 185 656 182 647 192 635 190 625 198 612 196 598 187 585 187 574 179Z"/><path d="M597 197 607 197 615 207 609 216 603 209Z"/><path d="M645 223 658 219 670 225 667 234 657 238 647 233Z"/></clipPath>' +
        '<filter id="dtAgeTicketShadow" x="-5%" y="-8%" width="110%" height="118%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#00080b" flood-opacity=".72"/><feDropShadow dx="0" dy="0" stdDeviation="1.3" flood-color="#05dfdc" flood-opacity=".18"/></filter>' +
        '<filter id="dtAgeNumberShadow" x="-20%" y="-20%" width="150%" height="160%"><feDropShadow dx="1" dy="9" stdDeviation="5.5" flood-color="#00070a" flood-opacity=".86"/><feDropShadow dx="0" dy="2" stdDeviation="1.3" flood-color="#9a5e17" flood-opacity=".42"/></filter>' +
        '<filter id="dtAgeNumberExtrusion" x="-18%" y="-18%" width="136%" height="152%" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="5" stdDeviation="2.4" flood-color="#00070a" flood-opacity=".48" result="contactShadow"/><feMorphology in="SourceAlpha" operator="dilate" radius=".85" result="sideShape"/><feOffset in="sideShape" dx=".7" dy="5.8" result="sideOffset"/><feFlood flood-color="#684117" flood-opacity=".96" result="sideGold"/><feComposite in="sideGold" in2="sideOffset" operator="in" result="sideExtrusion"/><feDropShadow in="SourceAlpha" dx="-.35" dy="-.5" stdDeviation=".45" flood-color="#fff4c9" flood-opacity=".38" result="edgeLight"/><feMerge><feMergeNode in="contactShadow"/><feMergeNode in="sideExtrusion"/><feMergeNode in="edgeLight"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
        '<filter id="dtAgeGoldTextShadow" x="-15%" y="-20%" width="130%" height="150%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.1" flood-color="#120d08" flood-opacity=".58"/><feDropShadow dx="0" dy="-.45" stdDeviation=".35" flood-color="#fff0b5" flood-opacity=".3"/></filter>' +
        '<filter id="dtAgeGoldTypeGlow" x="-24%" y="-28%" width="148%" height="158%"><feDropShadow dx="0" dy="0" stdDeviation="2.2" flood-color="#e0b657" flood-opacity=".22"/><feDropShadow dx="0" dy="1.1" stdDeviation="1.1" flood-color="#160d07" flood-opacity=".58"/><feDropShadow dx="0" dy="-.45" stdDeviation=".35" flood-color="#fff0b5" flood-opacity=".38"/></filter><filter id="dtAgeLabelGlow" x="-20%" y="-30%" width="140%" height="165%"><feDropShadow dx="0" dy="0" stdDeviation="1.8" flood-color="#e6bf66" flood-opacity=".25"/><feDropShadow dx="0" dy=".65" stdDeviation=".65" flood-color="#160d07" flood-opacity=".68"/></filter><filter id="dtAgeNumberHighlight" x="-16%" y="-14%" width="136%" height="140%"><feDropShadow dx="0" dy="3.2" stdDeviation="2" flood-color="#000b0f" flood-opacity=".58"/><feDropShadow dx="-1.1" dy="-1.1" stdDeviation=".8" flood-color="#fff5c8" flood-opacity=".54"/></filter>' +
        '<filter id="dtAgeMedalShadow" x="-45%" y="-40%" width="190%" height="195%"><feDropShadow dx="0" dy="4" stdDeviation="3.3" flood-color="#00090d" flood-opacity=".8"/><feDropShadow dx="-1" dy="-1" stdDeviation=".7" flood-color="#fff0b4" flood-opacity=".5"/></filter>' +
        '<filter id="dtAgeCardShadow" x="-12%" y="-22%" width="124%" height="162%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#00090d" flood-opacity=".72"/><feDropShadow dx="0" dy="-1.1" stdDeviation=".8" flood-color="#fff2be" flood-opacity=".24"/></filter>' +
        '<filter id="dtAgeInsetShadow" x="-12%" y="-20%" width="124%" height="155%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#00090d" flood-opacity=".65"/></filter>' +
        '<filter id="dtAgeFineGlow" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="0" stdDeviation="1.15" flood-color="#39fff0" flood-opacity=".3"/></filter>' +
        '</defs>' : '') +
      (config[2] === 'age' ? '' : rect(1, 1, w - 2, h - 2, 18, '', { fill: bg, stroke: dark ? '#31546a' : '#d6e5ef', 'stroke-width': 2 })) + hotContent +
      '<g class="dt-tooltip" data-tooltip-layer="true" visibility="hidden"><path class="dt-tip-arrow" d="M0 0 8 14 16 0Z"/><rect x="-130" y="-54" width="260" height="42" rx="12"/><text text-anchor="middle" y="-28"/></g></svg>';
  }
  function withHot(markup, state, color) {
    if (!state) return markup;
    return markup.replace('data-hotspot', 'data-hotspot data-tip="' + esc(state.result) + '" data-tip-color="' + color + '" tabindex="0" role="button" aria-label="Show calculated value: ' + esc(state.result) + '"');
  }
  function journeyYearTicks(startMs, endMs, maxCount, trackLeft, trackRight) {
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || startMs === endMs) return [];
    var rangeStart = Math.min(startMs, endMs);
    var rangeEnd = Math.max(startMs, endMs);
    var firstYear = new Date(rangeStart).getUTCFullYear() + 1;
    var lastYear = new Date(rangeEnd).getUTCFullYear();
    var boundaries = [];
    for (var year = firstYear; year <= lastYear; year++) {
      var boundary = new Date(Date.UTC(year, 0, 1));
      var boundaryMs = boundary.getTime();
      if (rangeStart < boundaryMs && boundaryMs < rangeEnd) {
        boundaries.push({ date: boundary, timestamp: boundaryMs });
      }
    }
    var limit = Math.max(1, Math.floor(maxCount || 1));
    var selected = boundaries.length <= limit + 1 ? boundaries : Array.from({ length: limit }, function (_, slot) {
      var index = Math.floor((slot + 1) * boundaries.length / (limit + 1));
      return boundaries[index];
    });
    return selected.map(function (entry) {
      return {
        label: String(entry.date.getUTCFullYear()),
        x: trackLeft + (entry.timestamp - rangeStart) / (rangeEnd - rangeStart) * (trackRight - trackLeft)
      };
    });
  }

  function addDaysJourneyDetails(startRaw, daysRaw, resultText) {
    var resultMatch = String(resultText || '').match(/\b(\d{4}-\d{2}-\d{2})\b/);
    var startDate = new Date(String(startRaw || '') + 'T00:00:00Z');
    var resultDate = resultMatch ? new Date(resultMatch[1] + 'T00:00:00Z') : null;
    var offset = Number(daysRaw);
    if (!Number.isFinite(startDate.getTime()) || !resultDate || !Number.isFinite(resultDate.getTime()) || !Number.isFinite(offset)) return null;
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    function formatDate(date) {
      return date.getUTCDate() + ' ' + months[date.getUTCMonth()] + ' ' + date.getUTCFullYear();
    }
    var normalizedOffset = Object.is(offset, -0) ? 0 : offset;
    var offsetLabel = (normalizedOffset > 0 ? '+' : normalizedOffset < 0 ? '-' : '') +
      String(Math.abs(normalizedOffset)) + (Math.abs(normalizedOffset) === 1 ? ' day' : ' days');
    var transitionLabel = '';
    var transitionRatio = null;
    var startMs = startDate.getTime(), resultMs = resultDate.getTime();
    if (startMs !== resultMs) {
      var direction = resultMs > startMs ? 1 : -1;
      var boundaryMs = direction > 0
        ? Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth() + 1, 1)
        : Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), 1);
      var isInRange = direction > 0
        ? boundaryMs > startMs && boundaryMs <= resultMs
        : boundaryMs <= startMs && boundaryMs >= resultMs;
      if (isInRange) {
        var transitionDate = new Date(direction > 0 ? boundaryMs : boundaryMs - 86400000);
        transitionLabel = months[transitionDate.getUTCMonth()] +
          (transitionDate.getUTCFullYear() !== startDate.getUTCFullYear()
            ? ' ' + String.fromCharCode(8217) + String(transitionDate.getUTCFullYear()).slice(-2)
            : '');
        transitionRatio = (boundaryMs - startMs) / (resultMs - startMs);
      }
    }
    return {
      startLabel: formatDate(startDate),
      resultLabel: formatDate(resultDate),
      offsetLabel: offsetLabel,
      transitionLabel: transitionLabel,
      transitionRatio: transitionRatio
    };
  }

  function diagram(kind, state, mobile, textSize, availableWidth) {
    var w = mobile ? 440 : 920;
    var h = mobile ? 570 : 390;
    if (kind === 'age') { w = mobile ? 360 : 920; h = mobile ? 690 : 470; }
    if (kind === 'date-span') { w = mobile ? 440 : 1200; h = mobile ? 800 : 540; }
    if (kind === 'time-span') { w = mobile ? 440 : 1200; h = mobile ? 900 : 600; }
    var s = state && state.inputs;
    var result = state && state.result;
    var x1 = mobile ? 220 : 230;
    var x2 = mobile ? 220 : 690;
    var y1 = mobile ? 110 : 178;
    var y2 = mobile ? 440 : 178;
    var c = '';
    var primary = '#116f9f';
    if (kind === 'add-days') {
      h = mobile ? 430 : 245;
      var shift = s ? addDaysJourneyDetails(s.date, s.days, result) : null;
      var cardWidth = mobile ? 320 : 300, cardHeight = 88;
      var startCenter = mobile ? 220 : 230, resultCenter = mobile ? 220 : 690;
      var startTop = mobile ? 70 : 78, resultTop = mobile ? 286 : 78;
      var startLeft = startCenter - cardWidth / 2, resultLeft = resultCenter - cardWidth / 2;
      function shiftCalendarIcon(x, y) {
        return el('g', { class: 'dt-journey-calendar', transform: 'translate(' + x + ' ' + y + ')' },
          el('rect', { x: 0, y: 3, width: 22, height: 20, rx: 3 }) +
          el('path', { d: 'M6 0v7M16 0v7M0 10h22M6 15h3M13 15h3M6 19h3' }));
      }
      function shiftCard(left, top, center, label, value) {
        var dateX = left + (mobile ? 62 : 66);
        return text(center, top - 12, label, 12, 'dt-journey-label') +
          rect(left, top, cardWidth, cardHeight, 16, 'dt-journey-card', { filter: 'url(#dtShadow)' }) +
          shiftCalendarIcon(left + (mobile ? 22 : 24), top + (cardHeight - 23) / 2) +
          text(dateX, top + cardHeight / 2 + 6, value, mobile ? 17 : 19, 'dt-journey-date', 'start');
      }
      var arrowStartX = mobile ? 220 : startLeft + cardWidth + 8;
      var arrowTip = mobile ? 220 : resultLeft - 8;
      var arrowEndX = mobile ? 220 : arrowTip - 8;
      var arrowStartY = mobile ? startTop + cardHeight + 16 : startTop + cardHeight / 2;
      var arrowTipY = mobile ? resultTop - 8 : startTop + cardHeight / 2;
      var arrowEndY = mobile ? arrowTipY - 8 : arrowTipY;
      var arrowTipX = mobile ? 220 : arrowTip;
      var arrowLength = mobile ? arrowTipY - arrowStartY : arrowTipX - arrowStartX;
      var offsetX = mobile ? 192 : (arrowStartX + arrowTip) / 2;
      var offsetY = mobile ? (arrowStartY + arrowTipY) / 2 + 5 : arrowStartY - 14;
      c = shiftCard(startLeft, startTop, startCenter, 'START DATE', shift ? shift.startLabel : 'Choose a date') +
        shiftCard(resultLeft, resultTop, resultCenter, 'RESULT DATE', shift ? shift.resultLabel : 'Result date') +
        line(arrowStartX, arrowStartY, arrowEndX, arrowEndY, 'dt-journey-timeline') +
        (mobile
          ? '<path class="dt-journey-arrow" d="M214 ' + (arrowTipY - 8) + 'L220 ' + arrowTipY + 'L226 ' + (arrowTipY - 8) + '"/>'
          : '<path class="dt-journey-arrow" d="M' + (arrowTipX - 8) + ' ' + (arrowStartY - 6) + 'L' + arrowTipX + ' ' + arrowStartY + 'L' + (arrowTipX - 8) + ' ' + (arrowStartY + 6) + '"/>') +
        text(offsetX, offsetY, shift ? shift.offsetLabel : 'Enter day offset', mobile ? 12 : 13, 'dt-shift-offset');
      if (shift && shift.transitionLabel && shift.transitionRatio != null) {
        var markerX = mobile ? 220 : arrowStartX + arrowLength * shift.transitionRatio;
        var markerY = mobile ? arrowStartY + arrowLength * shift.transitionRatio : arrowStartY;
        var transitionLabelX = mobile ? markerX + 23 : (arrowStartX + arrowTipX) / 2;
        var transitionLabelY = mobile
          ? Math.max(arrowStartY + 17, Math.min(arrowTipY - 15, markerY + 5))
          : arrowStartY + 34;
        c += (mobile
          ? line(markerX - 6, markerY, markerX + 6, markerY, 'dt-shift-marker')
          : line(markerX, markerY - 7, markerX, markerY + 7, 'dt-shift-marker')) +
          circle(markerX, markerY, 3, 'dt-shift-marker-dot') +
          text(transitionLabelX, transitionLabelY, shift.transitionLabel,
            mobile ? 11 : 12, 'dt-shift-transition', mobile ? 'start' : 'middle');
      }
    } else if (kind === 'age') {
      h = mobile ? 690 : 470;
      var ageData = state && state.age;
      var birthRaw = s && s.dob;
      var birth = birthRaw ? new Date(birthRaw + 'T00:00:00Z') : null;
      var monthsShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      function passportDate(date) {
        return date && Number.isFinite(date.getTime())
          ? String(date.getUTCDate()).padStart(2, '0') + ' ' + monthsShort[date.getUTCMonth()].toUpperCase() + ' ' + date.getUTCFullYear()
          : 'DATE NOT SET';
      }
      var asOfDate = state && state.asOf ? new Date(state.asOf + 'T00:00:00Z') : null;
      var birthdayRollover = birth && birth.getUTCMonth() === 1 && birth.getUTCDate() === 29 && asOfDate &&
        asOfDate.getUTCMonth() === 2 && asOfDate.getUTCDate() === 1 &&
        new Date(Date.UTC(asOfDate.getUTCFullYear(), 1, 29)).getUTCMonth() !== 1;
      var birthdayMatch = Boolean(ageData && state && ageData.months === 0 && ageData.days === 0 && birth && asOfDate &&
        ((birth.getUTCMonth() === asOfDate.getUTCMonth() && birth.getUTCDate() === asOfDate.getUTCDate()) || birthdayRollover));
      var isPassportMobile = mobile;
      var yearsValue = ageData ? String(ageData.years) : '—';
      var ageSize = ageData ? Math.max(48, Math.min(isPassportMobile ? 140 : 220, Math.floor(274 / (String(ageData.years).length * 0.62)))) : (isPassportMobile ? 86 : 118);
      var remainderLabel = ageData
        ? ageData.months + ' month' + (ageData.months === 1 ? '' : 's') + ' · ' + ageData.days + ' day' + (ageData.days === 1 ? '' : 's')
        : 'Age appears when valid';
      function medalScallopPath(outer, inner, points) {
        var vertices = [];
        for (var point = 0; point < points * 2; point++) {
          var angle = -Math.PI / 2 + point * Math.PI / points;
          var radius = point % 2 === 0 ? outer : inner;
          vertices.push({ x: Math.cos(angle) * radius, y: Math.sin(angle) * radius });
        }
        function mid(a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
        var start = mid(vertices[vertices.length - 1], vertices[0]);
        var path = 'M' + start.x.toFixed(2) + ' ' + start.y.toFixed(2);
        vertices.forEach(function (vertex, index) {
          var nextMid = mid(vertex, vertices[(index + 1) % vertices.length]);
          path += 'Q' + vertex.x.toFixed(2) + ' ' + vertex.y.toFixed(2) + ' ' + nextMid.x.toFixed(2) + ' ' + nextMid.y.toFixed(2);
        });
        return path + 'Z';
      }
      function passportMedal(cx, cy, scale, mobileBadge) {
        var scallop = medalScallopPath(62, 56.5, 12);
        var milestoneFontSize = 12.8;
        var birthdayFontSize = 10.8;
        var passportSeal = birthdayMatch
          ? '<text x="0" y="1" text-anchor="middle" class="dt-passport-seal-text" font-size="' + birthdayFontSize + '">HAPPY</text><text x="0" y="13" text-anchor="middle" class="dt-passport-seal-text" font-size="' + birthdayFontSize + '">BIRTHDAY</text>'
          : '<text x="0" y="8" text-anchor="middle" class="dt-passport-seal-text" font-size="' + milestoneFontSize + '">MILESTONE</text>';
        var sealConfetti = birthdayMatch
          ? '<path d="M-34-7l3-4m-3 4 4 1M34-7l3-4m-3 4 4 1M-31 19l3 3m-3-3-2 3M31 19l3 3m-3-3 4-1" class="dt-passport-confetti"/><circle cx="-31" cy="7" r="1.25" class="dt-passport-confetti dt-passport-confetti--cyan"/><circle cx="31" cy="7" r="1.25" class="dt-passport-confetti dt-passport-confetti--cyan"/>' : '';
        var ribbon = mobileBadge
          ? '<path d="M-74-62-62-69 73 48 62 62Z" class="dt-passport-ribbon"/><path d="M-68-62-61-65 64 45" class="dt-passport-ribbon-edge"/>'
          : '<path d="M-87-73-72-80 88 60 75 75Z" class="dt-passport-ribbon"/><path d="M-80-72-71-77 78 56" class="dt-passport-ribbon-edge"/>';
        return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + scale + ')" aria-label="' + (birthdayMatch ? 'Happy Birthday' : 'Milestone') + '">' +
          ribbon +
          '<path d="M-37 33-22 39-29 75-9 61-8 36ZM37 33 22 39 29 75 9 61 8 36Z" class="dt-passport-ribbon"/><path d="M-22 42-27 68-12 57M22 42 27 68 12 57" class="dt-passport-ribbon-edge"/><path d="M-22 42-17 45M22 42 17 45" class="dt-passport-ribbon-fold"/>' +
          '<path d="' + scallop + '" class="dt-passport-medal-edge"/><path d="' + scallop + '" class="dt-passport-medal-contour"/><circle r="56.5" class="dt-passport-medal-rim"/><circle r="53.2" class="dt-passport-medal-rim-highlight"/><circle r="50.4" class="dt-passport-medal-face"/><circle r="47.4" class="dt-passport-seal-inner-shadow"/><circle r="45.6" class="dt-passport-seal-inner"/><circle r="43.7" class="dt-passport-seal-inner-light"/>' +
          '<path d="M-42 25C-49 8-47-10-41-27M42 25C49 8 47-10 41-27" class="dt-passport-laurel"/><path d="M-36-31Q0-48 36-31" class="dt-passport-medal-glint"/>' +
          '<path d="M-42 18Q-49 17-50 12Q-44 12-41 16M-45 8Q-51 6-51 1Q-45 2-43 6M-44-3Q-49-7-47-12Q-42-9-41-5M-41-14Q-46-19-42-24Q-38-20-39-16" class="dt-passport-laurel-leaf"/><path d="M42 18Q49 17 50 12Q44 12 41 16M45 8Q51 6 51 1Q45 2 43 6M44-3Q49-7 47-12Q42-9 41-5M41-14Q46-19 42-24Q38-20 39-16" class="dt-passport-laurel-leaf"/>' +
          '<path d="M-42 18Q-45 7-41-14M42 18Q45 7 41-14" class="dt-passport-laurel-vein"/>' +
          '<path d="M0-37 3-31 10-31 4-26 6-19 0-23-6-19-4-26-10-31-3-31Z" class="dt-passport-seal-star"/><path d="M-15-13H15M-16 18H16" class="dt-passport-medal-divider"/><path d="M0 29 2 33 6 33 3 36 4 40 0 38-4 40-3 36-6 33-2 33Z" class="dt-passport-seal-star"/>' +
          passportSeal + sealConfetti + '</g>';
      }
      function passportIcon(x, y, scale) {
        return '<g transform="translate(' + x + ' ' + y + ') scale(' + scale + ')" aria-hidden="true"><path d="M4 3Q4 1 7 1H39Q42 1 42 4V51Q42 53 39 53H7Q4 53 4 50Z" class="dt-passport-icon"/><path d="M7 3v47" class="dt-passport-icon-edge"/><circle cx="25" cy="20" r="11.5" class="dt-passport-icon-globe"/><ellipse cx="25" cy="20" rx="5" ry="11.5" class="dt-passport-icon-globe"/><path d="M14 20h22M16 14q9 4 18 0M16 26q9-4 18 0M14 38h22M18 43h14" class="dt-passport-icon-line"/></g>';
      }
      function passportDateCard(x, y, label, value, compact) {
        var width = compact ? 276 : 190;
        var height = compact ? 72 : 86;
        var notch = compact ? 11 : 12;
        var cardPath = 'M' + (x + 13) + ' ' + y + 'H' + (x + width - 13) + 'Q' + (x + width) + ' ' + y + ' ' + (x + width) + ' ' + (y + 13) + 'V' + (y + height - 13) + 'Q' + (x + width) + ' ' + (y + height) + ' ' + (x + width - 13) + ' ' + (y + height) + 'H' + (x + width / 2 + notch) + 'L' + (x + width / 2) + ' ' + (y + height + 8) + 'L' + (x + width / 2 - notch) + ' ' + (y + height) + 'H' + (x + 13) + 'Q' + x + ' ' + (y + height) + ' ' + x + ' ' + (y + height - 13) + 'V' + (y + 13) + 'Q' + x + ' ' + y + ' ' + (x + 13) + ' ' + y + 'Z';
        return '<path d="' + cardPath + '" class="dt-passport-date-card"/>' +
          '<path d="M' + (x + 13) + ' ' + (y + 1) + 'H' + (x + width - 13) + '" class="dt-passport-card-highlight"/>' +
          text(x + width / 2, y + (compact ? 25 : 29), label, compact ? 13 : 13, 'dt-passport-card-label') +
          '<path d="M' + (x + 15) + ' ' + (y + (compact ? 36 : 43)) + 'H' + (x + width - 15) + '" class="dt-passport-card-rule"/>' +
          text(x + width / 2, y + (compact ? 52 : 62), value, compact ? 16 : 17, 'dt-passport-date');
      }
      function passportAgeNumber(x, y, value, size) {
        return text(x, y, value, size, 'dt-passport-age') +
          text(x, y, value, size, 'dt-passport-age-brush').replace('<text ', '<text aria-hidden="true" ') +
          text(x, y, value, size, 'dt-passport-age-glint').replace('<text ', '<text aria-hidden="true" ');
      }

      function passportGlobe(cx, cy, rx, ry) {
        return '<g class="dt-passport-globe" aria-hidden="true"><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '"/><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (rx * .68) + '" ry="' + ry + '"/><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (rx * .34) + '" ry="' + ry + '"/><path d="M' + (cx - rx) + ' ' + cy + 'H' + (cx + rx) + 'M' + (cx - rx * .86) + ' ' + (cy - ry * .44) + 'Q' + cx + ' ' + (cy - ry * .12) + ' ' + (cx + rx * .86) + ' ' + (cy - ry * .44) + 'M' + (cx - rx * .94) + ' ' + (cy + ry * .38) + 'Q' + cx + ' ' + (cy + ry * .1) + ' ' + (cx + rx * .94) + ' ' + (cy + ry * .38) + '"/></g>';
      }
      function ageHot(x, y, width, height, color, value, label) {
        if (!value) return '';
        return el('rect', { x: x, y: y, width: width, height: height, rx: 12, class: 'dt-passport-hot', fill: 'transparent', 'data-tip': value, 'data-tip-color': color, tabindex: 0, role: 'button', 'aria-label': label + ': ' + value });
      }
      function passportMap() {
        return '<g class="dt-passport-map"><ellipse cx="574" cy="204" rx="179" ry="86" class="dt-passport-map-halo"/><rect x="418" y="136" width="330" height="138" class="dt-passport-map-dots" clip-path="url(#dtAgeMapClip)"/><path d="M439 164 446 154 461 151 476 156 490 153 503 161 500 170 510 178 506 187 497 190 491 200 482 202 478 211 470 205 467 196 458 193 451 184 442 182 436 173ZM492 143 503 139 515 144 514 154 505 160 496 156ZM487 207 498 204 506 210 505 222 500 234 497 247 491 262 487 252 486 238 480 225ZM535 164 544 157 555 159 561 166 570 166 573 173 564 178 555 174 548 181 539 176ZM548 179 563 178 574 185 576 198 571 211 565 226 558 220 553 207 547 196ZM570 159 588 153 607 158 618 155 637 160 654 159 672 167 681 176 671 185 656 182 647 192 635 190 625 198 612 196 598 187 585 187 574 179ZM597 197 607 197 615 207 609 216 603 209ZM645 223 658 219 670 225 667 234 657 238 647 233Z" class="dt-passport-map-outline"/></g>';
      }
      if (isPassportMobile) {
        var cardX = 12;
        c = '<defs><clipPath id="dtPassportClip"><path d="M24 8H336Q352 8 352 24V307C342 313 342 329 352 335V353C342 359 342 375 352 381V399C342 405 342 421 352 427V665Q352 681 336 681H24Q8 681 8 665V427C18 421 18 405 8 399V381C18 375 18 359 8 353V335C18 329 18 313 8 307V24Q8 8 24 8Z"/></clipPath></defs>' +
          '<path d="M24 8H336Q352 8 352 24V307C342 313 342 329 352 335V353C342 359 342 375 352 381V399C342 405 342 421 352 427V665Q352 681 336 681H24Q8 681 8 665V427C18 421 18 405 8 399V381C18 375 18 359 8 353V335C18 329 18 313 8 307V24Q8 8 24 8Z" class="dt-passport-card"/>' +
          '<path d="M24 14H336Q346 14 346 24V310C338 316 338 326 346 332V356C338 362 338 372 346 378V402C338 408 338 418 346 424V665Q346 675 336 675H24Q14 675 14 665V424C22 418 22 408 14 402V378C22 372 22 362 14 356V332C22 326 22 316 14 310V24Q14 14 24 14Z" class="dt-passport-inner-edge"/>' +
          '<g clip-path="url(#dtPassportClip)"><rect x="8" y="8" width="344" height="673" class="dt-passport-texture"/><ellipse cx="48" cy="48" rx="185" ry="196" class="dt-passport-light-wash"/><ellipse cx="326" cy="650" rx="150" ry="100" class="dt-passport-light-wash"/>' + passportGlobe(20, 90, 94, 142) + passportGlobe(345, 632, 140, 76) + '</g>' +
          passportIcon(27, 30, .66) + text(66, 53, 'AGE PASSPORT', 17, 'dt-passport-title', 'start') +
          passportMedal(299, 116, .68, true) +
          passportAgeNumber(180, 197, yearsValue, ageSize) +
           '<path d="M91 222h20M249 222h20" class="dt-passport-years-rule"/>' +
           text(180, 228, 'YEARS', 17, 'dt-passport-years') +
          rect(35, 247, 290, 38, 19, 'dt-passport-pill') +
           '<path d="M55 250H305" class="dt-passport-pill-highlight"/><path d="M58 282H302" class="dt-passport-pill-reflection"/>' +
           text(180, 272, remainderLabel, 15, 'dt-passport-months') +
          '<path d="M180 423V459" class="dt-passport-route-shadow"/><path d="M180 423V459" class="dt-passport-route"/><path d="M180 423V459" class="dt-passport-route-highlight"/>' +
          passportDateCard(cardX + 30, 343, 'BIRTH', passportDate(birth), true) +
          passportDateCard(cardX + 30, 459, 'TODAY', passportDate(asOfDate), true) +
          '<circle cx="180" cy="423" r="5" class="dt-passport-endpoint"/><circle cx="180" cy="459" r="5" class="dt-passport-endpoint"/><circle cx="180" cy="423" r="3.1" class="dt-passport-endpoint-ring"/><circle cx="180" cy="459" r="3.1" class="dt-passport-endpoint-ring"/><circle cx="180" cy="423" r="1.5" class="dt-passport-endpoint-core"/><circle cx="180" cy="459" r="1.5" class="dt-passport-endpoint-core"/>' +
          (ageData ? ageHot(35, 82, 290, 208, '#d7b45f', ageData.years + ' years', 'Age in years') +
            ageHot(48, 240, 264, 52, '#d7b45f', remainderLabel, 'Remaining age') +
            ageHot(41, 335, 278, 82, '#58d9ff', 'Birth · ' + passportDate(birth), 'Birth date') +
            ageHot(41, 451, 278, 82, '#58d9ff', 'Today · ' + passportDate(asOfDate), 'Today date') : '');
      } else {
        c = '<defs><clipPath id="dtPassportClip"><path d="M28 8H892Q912 8 912 28V150C898 158 898 174 912 182V204C898 212 898 228 912 236V258C898 266 898 282 912 290V442Q912 462 892 462H28Q8 462 8 442V290C22 282 22 266 8 258V236C22 228 22 212 8 204V182C22 174 22 158 8 150V28Q8 8 28 8Z"/></clipPath></defs>' +
          '<path d="M28 8H892Q912 8 912 28V150C898 158 898 174 912 182V204C898 212 898 228 912 236V258C898 266 898 282 912 290V442Q912 462 892 462H28Q8 462 8 442V290C22 282 22 266 8 258V236C22 228 22 212 8 204V182C22 174 22 158 8 150V28Q8 8 28 8Z" class="dt-passport-card"/>' +
          '<path d="M28 14H892Q906 14 906 28V154C896 160 896 172 906 178V208C896 214 896 226 906 232V262C896 268 896 280 906 286V442Q906 456 892 456H28Q14 456 14 442V286C24 280 24 268 14 262V232C24 226 24 214 14 208V178C24 172 24 160 14 154V28Q14 14 28 14Z" class="dt-passport-inner-edge"/>' +
          '<g clip-path="url(#dtPassportClip)"><rect x="8" y="8" width="904" height="454" class="dt-passport-texture"/><ellipse cx="82" cy="72" rx="270" ry="242" class="dt-passport-light-wash"/><ellipse cx="840" cy="438" rx="260" ry="130" class="dt-passport-light-wash"/>' + passportMap() +
          passportGlobe(82, 72, 112, 142) + passportGlobe(823, 431, 143, 81) + '</g>' +
          passportIcon(44, 33, 1) + '<path d="M104 34v60" class="dt-passport-divider"/>' +
          text(126, 68, 'AGE PASSPORT', 31, 'dt-passport-title', 'start') +
          text(126, 67.4, 'AGE PASSPORT', 31, 'dt-passport-title-highlight', 'start').replace('<text ', '<text aria-hidden="true" ') +
          '<path d="M126 82Q270 100 408 82" class="dt-passport-title-rule"/>' +
          passportMedal(820, 91, 1, false) +
          line(392, 132, 392, 425, 'dt-passport-divider') +
          passportAgeNumber(196, 294, yearsValue, ageSize) +
           '<path d="M112 327h28M252 327h28" class="dt-passport-years-rule"/>' +
           text(196, 334, 'YEARS', 20, 'dt-passport-years') +
          rect(46, 365, 300, 46, 23, 'dt-passport-pill') +
           '<path d="M68 368H324" class="dt-passport-pill-highlight"/><path d="M73 407H319" class="dt-passport-pill-reflection"/>' +
           text(196, 394, remainderLabel, 17, 'dt-passport-months') +
           '<path d="M547 310C615 335 719 335 787 310" class="dt-passport-route-shadow"/><path d="M547 310C615 335 719 335 787 310" class="dt-passport-route"/><path d="M547 309C615 333 719 333 787 309" class="dt-passport-route-highlight"/>' +
          passportDateCard(452, 216, 'BIRTH', passportDate(birth), false) +
          passportDateCard(692, 216, 'TODAY', passportDate(asOfDate), false) +
          '<circle cx="547" cy="310" r="6" class="dt-passport-endpoint"/><circle cx="787" cy="310" r="6" class="dt-passport-endpoint"/><circle cx="547" cy="310" r="3.8" class="dt-passport-endpoint-ring"/><circle cx="787" cy="310" r="3.8" class="dt-passport-endpoint-ring"/><circle cx="547" cy="310" r="2" class="dt-passport-endpoint-core"/><circle cx="787" cy="310" r="2" class="dt-passport-endpoint-core"/>' +
          (ageData ? ageHot(58, 142, 276, 278, '#d7b45f', ageData.years + ' years', 'Age in years') +
            ageHot(57, 355, 278, 62, '#d7b45f', remainderLabel, 'Remaining age') +
            ageHot(448, 212, 198, 94, '#58d9ff', 'Birth · ' + passportDate(birth), 'Birth date') +
            ageHot(688, 212, 198, 94, '#58d9ff', 'Today · ' + passportDate(asOfDate), 'Today date') : '');
      }
    } else if (kind === 'age-at-date') {
      h = mobile ? 650 : 450;
      var ageMatch = String(result || '').match(/\bAge:\s*(\d+)\s+years?,\s*(\d+)\s+months?,\s*(\d+)\s+days?\b/i);
      var ageMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      function ageDateLabel(raw) {
        var date = new Date(String(raw || '') + 'T00:00:00Z');
        return Number.isFinite(date.getTime())
          ? date.getUTCDate() + ' ' + ageMonths[date.getUTCMonth()] + ' ' + date.getUTCFullYear()
          : 'Choose a date';
      }
      var dialX = 220, dialY = mobile ? 190 : 225;
      var dialRadius = mobile ? 177 : 206;
      var dateCardX = mobile ? 42 : 555, dateCardWidth = mobile ? 356 : 335, dateCardHeight = mobile ? 86 : 96;
      var birthCardY = mobile ? 406 : 110, asOfCardY = mobile ? 536 : 244;
      c = circle(dialX, dialY, dialRadius, 'dt-age-dial', { filter: 'url(#dtShadow)' });
      for (var tick = 0; tick < 60; tick++) {
        var tickAngle = Math.PI * 2 * tick / 60 - Math.PI / 2;
        var majorTick = tick % 5 === 0;
        var tickOuter = dialRadius - 7, tickInner = majorTick ? dialRadius - 25 : dialRadius - 16;
        c += line(
          dialX + Math.cos(tickAngle) * tickInner,
          dialY + Math.sin(tickAngle) * tickInner,
          dialX + Math.cos(tickAngle) * tickOuter,
          dialY + Math.sin(tickAngle) * tickOuter,
          majorTick ? 'dt-age-tick dt-age-tick--major' : 'dt-age-tick'
        );
      }
      c += circle(dialX, dialY, 163, 'dt-age-arc dt-age-arc--teal', { fill: 'none', 'stroke-dasharray': '176 848', transform: 'rotate(-126 ' + dialX + ' ' + dialY + ')' }) +
        circle(dialX, dialY, 151, 'dt-age-arc dt-age-arc--cyan', { fill: 'none', 'stroke-dasharray': '166 783', transform: 'rotate(-18 ' + dialX + ' ' + dialY + ')' }) +
        circle(dialX, dialY, 139, 'dt-age-arc dt-age-arc--amber', { fill: 'none', 'stroke-dasharray': '145 728', transform: 'rotate(104 ' + dialX + ' ' + dialY + ')' }) +
        circle(dialX, dialY, 111, 'dt-age-core') +
        text(dialX, dialY - 22, ageMatch ? ageMatch[1] : '—', ageMatch ? 62 : 48, 'dt-age-years') +
        text(dialX, dialY + 4, 'years', 18, 'dt-age-center-label') +
        text(dialX, dialY + 38, ageMatch ? ageMatch[2] + ' months · ' + ageMatch[3] + ' days' : 'Months · Days', mobile ? 15 : 16, 'dt-age-remainder');
      function ageDateCard(y, label, raw) {
        return rect(dateCardX, y, dateCardWidth, dateCardHeight, 16, 'dt-age-date-card', { filter: 'url(#dtShadow)' }) +
          text(dateCardX + 22, y + (mobile ? 29 : 33), label, mobile ? 14 : 15, 'dt-age-date-label', 'start') +
          text(dateCardX + 22, y + (mobile ? 63 : 72), s ? ageDateLabel(raw) : 'Choose a date', mobile ? 22 : 24, 'dt-age-date-value', 'start');
      }
      c += ageDateCard(birthCardY, 'BIRTH DATE', s && s.dob) + ageDateCard(asOfCardY, 'AGE AS OF', s && s.asof);
      if (mobile) {
        var mobileConnectorTop = birthCardY + dateCardHeight, mobileConnectorBottom = asOfCardY;
        c += line(220, mobileConnectorTop + 2, 220, mobileConnectorBottom - 2, 'dt-age-connector') +
          circle(220, mobileConnectorTop, 4, 'dt-age-endpoint') + circle(220, mobileConnectorBottom, 4, 'dt-age-endpoint');
      } else {
        var connectorX = 520, birthMid = birthCardY + dateCardHeight / 2, asOfMid = asOfCardY + dateCardHeight / 2;
        c += line(connectorX, birthMid, connectorX, asOfMid, 'dt-age-connector') +
          line(connectorX, birthMid, dateCardX, birthMid, 'dt-age-connector') +
          line(connectorX, asOfMid, dateCardX, asOfMid, 'dt-age-connector') +
          circle(connectorX, birthMid, 4, 'dt-age-endpoint') + circle(connectorX, asOfMid, 4, 'dt-age-endpoint');
      }
    } else if (kind === 'business-days') {
      var rangeMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      var rangeWeekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      var calendarTextSize = textSize || (mobile ? 22 : 16);
      var calendarYearSize = calendarTextSize * 16 / 14;
      var rangeStartRaw = s && s.start, rangeEndRaw = s && s.end;
      function calendarYearLabel(year) {
        return year >= 0 && year < 1000 ? ('0000' + year).slice(-4) : String(year);
      }
      function rangeDate(raw) {
        if (!raw) return 'Choose a date';
        var date = new Date(raw + 'T00:00:00Z');
        return Number.isFinite(date.getTime())
          ? date.getUTCDate() + ' ' + rangeMonths[date.getUTCMonth()] + ' ' + calendarYearLabel(date.getUTCFullYear())
          : 'Choose a date';
      }
      function rangeCalendarIcon(x, y) {
        return el('g', { class: 'dt-journey-calendar', transform: 'translate(' + x + ' ' + y + ')' },
          el('rect', { x: 0, y: 3, width: 20, height: 18, rx: 3 }) +
          el('path', { d: 'M5 0v6M15 0v6M0 9h20M5 13h3M12 13h3M5 17h3' }));
      }
      function endpointCard(left, top, width, title, value) {
        return rect(left, top, width, 72, 15, 'dt-range-card', { filter: 'url(#dtShadow)' }) +
          rangeCalendarIcon(left + 18, top + 25) +
          text(left + 51, top + 29, title, calendarTextSize, 'dt-range-title', 'start') +
          text(left + 51, top + 54, value, calendarYearSize, 'dt-range-date', 'start');
      }
      var cardWidth = mobile ? 360 : 285;
      var cardLeft1 = mobile ? 40 : 72, cardLeft2 = mobile ? 40 : 563;
      var cardTop1 = mobile ? 22 : 24, cardTop2 = mobile ? 124 : 24;
      var legendY = mobile ? 222 : 130;
      var gridTop = mobile ? 250 : 154;
      var rangeStartMs = s ? new Date(s.start + 'T00:00:00Z').getTime() : NaN;
      var rangeEndMs = s ? new Date(s.end + 'T00:00:00Z').getTime() : NaN;
      var validRange = Number.isFinite(rangeStartMs) && Number.isFinite(rangeEndMs);
      var minRangeMs = validRange ? Math.min(rangeStartMs, rangeEndMs) : NaN;
      var maxRangeMs = validRange ? Math.max(rangeStartMs, rangeEndMs) : NaN;
      var rangeDayCount = validRange ? Math.floor((maxRangeMs - minRangeMs) / 86400000) + 1 : 0;
      var direction = validRange && rangeEndMs < rangeStartMs ? -1 : 1;
      var arrowStartX = mobile ? 220 : cardLeft1 + cardWidth + 12;
      var arrowEndX = mobile ? 220 : cardLeft2 - 10;
      var arrowY = cardTop1 + 36;
      c = endpointCard(cardLeft1, cardTop1, cardWidth, 'START DATE', rangeDate(rangeStartRaw)) +
        endpointCard(cardLeft2, cardTop2, cardWidth, 'END DATE', rangeDate(rangeEndRaw));
      if (mobile) {
        c += line(220, cardTop1 + 80, 220, cardTop2 - 10, 'dt-journey-timeline') +
          (direction > 0
            ? '<path class="dt-journey-arrow" d="M214 ' + (cardTop2 - 16) + 'L220 ' + (cardTop2 - 10) + 'L226 ' + (cardTop2 - 16) + '"/>'
            : '<path class="dt-journey-arrow" d="M214 ' + (cardTop1 + 86) + 'L220 ' + (cardTop1 + 80) + 'L226 ' + (cardTop1 + 86) + '"/>');
      } else {
        c += line(arrowStartX, arrowY, arrowEndX - 8, arrowY, 'dt-journey-timeline') +
          (direction > 0
            ? '<path class="dt-journey-arrow" d="M' + (arrowEndX - 14) + ' ' + (arrowY - 6) + 'L' + (arrowEndX - 8) + ' ' + arrowY + 'L' + (arrowEndX - 14) + ' ' + (arrowY + 6) + '"/>'
            : '<path class="dt-journey-arrow" d="M' + (arrowStartX + 6) + ' ' + (arrowY - 6) + 'L' + arrowStartX + ' ' + arrowY + 'L' + (arrowStartX + 6) + ' ' + (arrowY + 6) + '"/>');
      }
      var legendSize = calendarTextSize, legendSwatch = mobile ? 18 : 14;
      var legendTextGap = Math.max(8, calendarTextSize * .45);
      var legendGap = Math.max(18, calendarTextSize * 1.1);
      var weekdayLabelWidth = calendarTextSize * 4.3;
      var weekendLabelWidth = calendarTextSize * 4.8;
      var legendWidth = legendSwatch * 2 + legendTextGap * 2 + weekdayLabelWidth + weekendLabelWidth + legendGap;
      var legendX = ((mobile ? 440 : 920) - legendWidth) / 2;
      var weekdayLabelX = legendX + legendSwatch + legendTextGap;
      var weekendSwatchX = weekdayLabelX + weekdayLabelWidth + legendGap;
      var weekendLabelX = weekendSwatchX + legendSwatch + legendTextGap;
      c += rect(legendX, legendY - legendSwatch / 2, legendSwatch, legendSwatch, 4, 'dt-calendar-work') +
        text(weekdayLabelX, legendY + 5, 'Weekday', legendSize, 'dt-calendar-legend', 'start') +
        rect(weekendSwatchX, legendY - legendSwatch / 2, legendSwatch, legendSwatch, 4, 'dt-calendar-weekend') +
        text(weekendLabelX, legendY + 5, 'Weekend', legendSize, 'dt-calendar-legend', 'start');
      if (!validRange) {
        h = mobile ? 322 : 225;
        c += text(mobile ? 220 : 460, mobile ? 292 : 188, 'Select dates, then choose Calculate', calendarTextSize, 'dt-muted');
      } else if (rangeDayCount <= 14) {
        var dailyColumns = mobile ? 2 : 7;
        var dailyGap = mobile ? 8 : 8;
        var dailyLeft = mobile ? 20 : 48;
        var dailyAreaWidth = mobile ? 400 : 824;
        var dailyCellWidth = (dailyAreaWidth - dailyGap * (dailyColumns - 1)) / dailyColumns;
        var dailyCellHeight = mobile ? 72 : 64, dailyRowGap = mobile ? 12 : 10;
        var dayIndex = 0;
        for (var dayMs = minRangeMs; dayMs <= maxRangeMs; dayMs += 86400000, dayIndex++) {
          var dayDate = new Date(dayMs), weekday = dayDate.getUTCDay();
          var column = dayIndex % dailyColumns, row = Math.floor(dayIndex / dailyColumns);
          var cellX = dailyLeft + column * (dailyCellWidth + dailyGap);
          var cellY = gridTop + row * (dailyCellHeight + dailyRowGap);
          var dayType = weekday === 0 || weekday === 6 ? 'dt-calendar-weekend' : 'dt-calendar-work';
          c += rect(cellX, cellY, dailyCellWidth, dailyCellHeight, 12, dayType, { filter: 'url(#dtShadow)' }) +
            text(cellX + dailyCellWidth / 2, cellY + (mobile ? 29 : 25), rangeWeekdays[weekday], calendarTextSize, weekday === 0 || weekday === 6 ? 'dt-calendar-weekend-text' : 'dt-calendar-work-text') +
            text(cellX + dailyCellWidth / 2, cellY + (mobile ? 55 : 49), dayDate.getUTCDate() + ' ' + rangeMonths[dayDate.getUTCMonth()] + ' ' + calendarYearLabel(dayDate.getUTCFullYear()), calendarTextSize, 'dt-calendar-day-date');
        }
        h = Math.max(mobile ? 322 : 250, gridTop + Math.ceil(rangeDayCount / dailyColumns) * (dailyCellHeight + dailyRowGap) + 20);
      } else {
        var yearly = [];
        var firstYear = new Date(minRangeMs).getUTCFullYear();
        var lastYear = new Date(maxRangeMs).getUTCFullYear();
        for (var year = firstYear; year <= lastYear; year++) {
          var yearStartDate = new Date(0), nextYearDate = new Date(0);
          yearStartDate.setUTCFullYear(year, 0, 1);
          nextYearDate.setUTCFullYear(year + 1, 0, 1);
          yearStartDate.setUTCHours(0, 0, 0, 0);
          nextYearDate.setUTCHours(0, 0, 0, 0);
          var yearStart = yearStartDate.getTime();
          var nextYearStart = nextYearDate.getTime();
          var clippedYearStart = Math.max(minRangeMs, yearStart);
          var clippedYearEnd = Math.min(maxRangeMs, nextYearStart - 86400000);
          var yearWorkdays = 0, yearWeekends = 0;
          for (var yearDay = clippedYearStart; yearDay <= clippedYearEnd; yearDay += 86400000) {
            var yearWeekday = new Date(yearDay).getUTCDay();
            if (yearWeekday === 0 || yearWeekday === 6) yearWeekends++;
            else yearWorkdays++;
          }
          yearly.push({ year: year, workdays: yearWorkdays, weekends: yearWeekends });
        }
        var compactYearRows = mobile || (availableWidth > 0 && availableWidth < 520);
        var stackMobileCounts = mobile && availableWidth > 0 && availableWidth < 300;
        var yearLeft = mobile ? 16 : 48, yearAreaWidth = mobile ? 408 : 824;
        var yearRowHeight = mobile ? (stackMobileCounts ? 140 : 100) : compactYearRows ? 126 : 58, yearRowGap = 8;
        yearly.forEach(function (entry, index) {
          var x = yearLeft, y = gridTop + index * (yearRowHeight + yearRowGap);
          var totalDays = entry.workdays + entry.weekends;
          var barX, barWidth, barY, barHeight, workWidth;
          var yearX, yearY, workCountX, weekendCountX, countY, weekendCountY;
          if (mobile) {
            barX = x + 12; barWidth = yearAreaWidth - 24; barY = y + 42; barHeight = 14;
            yearX = x + 14; yearY = y + 27; workCountX = x + 16;
            weekendCountX = stackMobileCounts ? x + 16 : x + 206;
            countY = y + 82; weekendCountY = stackMobileCounts ? y + 114 : countY;
          } else if (compactYearRows) {
            barX = x + 18; barWidth = yearAreaWidth - 36; barY = y + 48; barHeight = 12;
            yearX = x + 18; yearY = y + 32; workCountX = x + 18; weekendCountX = x + 430; countY = y + 105; weekendCountY = countY;
          } else {
            var rowPadding = 18;
            var columnGap = Math.max(10, calendarTextSize * .5);
            var yearColumnWidth = Math.max(48, calendarYearSize * 2.9);
            var workCountWidth = calendarTextSize * 6.6;
            var weekendCountWidth = calendarTextSize * 8.8;
            yearX = x + rowPadding; yearY = y + 35;
            barX = yearX + yearColumnWidth + columnGap;
            barWidth = yearAreaWidth - rowPadding * 2 - yearColumnWidth - workCountWidth - weekendCountWidth - columnGap * 3;
            barY = y + 23; barHeight = 12;
            workCountX = barX + barWidth + columnGap;
            weekendCountX = workCountX + workCountWidth + columnGap;
            countY = y + 36; weekendCountY = countY;
          }
          workWidth = totalDays ? barWidth * entry.workdays / totalDays : 0;
          var workCountClass = 'dt-calendar-counts dt-calendar-work-text';
          var weekendCountClass = 'dt-calendar-counts dt-calendar-weekend-text';
          c += rect(x, y, yearAreaWidth, yearRowHeight, 12, 'dt-calendar-summary-card') +
            text(yearX, yearY, calendarYearLabel(entry.year), calendarYearSize, 'dt-calendar-year', 'start') +
            rect(barX, barY, barWidth, barHeight, barHeight / 2, 'dt-calendar-weekend') +
            (workWidth > 0 ? rect(barX, barY, workWidth, barHeight, barHeight / 2, 'dt-calendar-work') : '') +
            text(workCountX, countY, entry.workdays + ' workdays', calendarTextSize, workCountClass, 'start') +
            text(weekendCountX, weekendCountY, entry.weekends + ' weekend days', calendarTextSize, weekendCountClass, 'start');
        });
        h = Math.max(mobile ? 322 : 250, gridTop + yearly.length * (yearRowHeight + yearRowGap) + 12);
      }
    } else if (kind === 'countdown') {
      h = mobile ? 590 : 430;
      var countdownRadius = mobile ? 138 : 146;
      var countdownThickness = mobile ? 70 : 74;
      var countdownCx = mobile ? 220 : 245;
      var countdownCy = mobile ? 190 : 220;
      var countdownMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      function countdownTargetLabel(raw) {
        if (!raw) return 'Choose a date and time';
        var targetDate = new Date(raw);
        if (!Number.isFinite(targetDate.getTime())) return 'Choose a date and time';
        var hour = targetDate.getHours();
        var hour12 = hour % 12 || 12;
        var minute = String(targetDate.getMinutes()).padStart(2, '0');
        return targetDate.getDate() + ' ' + countdownMonths[targetDate.getMonth()] + ' ' + targetDate.getFullYear() +
          ' · ' + hour12 + ':' + minute + ' ' + (hour < 12 ? 'AM' : 'PM');
      }
      function countdownArcPath(startAngle, endAngle) {
        var startRadians = startAngle * Math.PI / 180;
        var endRadians = endAngle * Math.PI / 180;
        var startX = countdownCx + countdownRadius * Math.cos(startRadians);
        var startY = countdownCy + countdownRadius * Math.sin(startRadians);
        var endX = countdownCx + countdownRadius * Math.cos(endRadians);
        var endY = countdownCy + countdownRadius * Math.sin(endRadians);
        return 'M' + startX.toFixed(2) + ' ' + startY.toFixed(2) + ' A' + countdownRadius + ' ' + countdownRadius + ' 0 0 1 ' + endX.toFixed(2) + ' ' + endY.toFixed(2);
      }
      // Countdown state keeps its derived values beside `inputs`, not inside it.
      var countdownValues = state && state.countdown;
      var countdownHasValues = Boolean(countdownValues && Number.isFinite(countdownValues.days) && Number.isFinite(countdownValues.hours) && Number.isFinite(countdownValues.minutes) && countdownValues.summary);
      var countdownDays = countdownHasValues ? String(countdownValues.days) : '—';
      var countdownHours = countdownHasValues ? String(countdownValues.hours) : '—';
      var countdownMinutes = countdownHasValues ? String(countdownValues.minutes) : '—';
      var countdownTarget = s && s.inputs ? s.inputs.target : (s && s.target);
      var targetLabel = s ? countdownTargetLabel(countdownTarget) : 'Choose a date and time';
      var countdownReady = Boolean(s && countdownHasValues && countdownTarget && targetLabel !== 'Choose a date and time');
      var countdownCalculated = countdownReady && !state.isPreview;
      var countdownFont = textSize || (mobile ? 18 : 16);
      var countdownSummary = countdownHasValues ? countdownValues.summary : '—';
      var countdownCenterRadius = mobile ? 91 : 98;
      var summaryFont = Math.min(countdownFont * 1.55, countdownCenterRadius * 1.78 / (countdownSummary.length * .55));
      var summaryMaxWidth = countdownCenterRadius * 1.42;
      var unitFont = countdownFont * .94;
      var arcDefinitions = [
        { key: 'days', label: 'D', value: countdownDays, start: 214, end: 326, color: '#0e9385', tip: countdownDays + ' days', x: countdownCx, y: countdownCy - countdownRadius },
        { key: 'minutes', label: 'M', value: countdownMinutes, start: 334, end: 446, color: '#db850f', tip: countdownMinutes + ' minutes', x: countdownCx + countdownRadius * .9, y: countdownCy + countdownRadius * .5 },
        { key: 'hours', label: 'H', value: countdownHours, start: 94, end: 206, color: '#116f9f', tip: countdownHours + ' hours', x: countdownCx - countdownRadius * .9, y: countdownCy + countdownRadius * .5 }
      ];
      var visibleSegments = '';
      var segmentHotspots = '';
      arcDefinitions.forEach(function (segment) {
        var arcPath = countdownArcPath(segment.start, segment.end);
        visibleSegments += el('path', { d: arcPath, class: 'dt-countdown-segment dt-countdown-' + segment.key }) +
          text(segment.x, segment.y + countdownFont * .42, segment.label, unitFont, 'dt-countdown-unit');
        if (countdownHasValues) segmentHotspots += el('path', {
          d: arcPath, class: 'dt-hot dt-countdown-hot',
          'data-tip': segment.tip, 'data-tip-color': segment.color, tabindex: '0', role: 'button',
          'aria-label': 'Show calculated value: ' + segment.tip
        });
      });
      var targetX = mobile ? 40 : 470;
      var targetY = mobile ? 380 : 124;
      var targetWidth = mobile ? 360 : 430;
      var targetHeight = mobile ? 106 : 136;
      var targetFont = Math.min(countdownFont * 1.08, (targetWidth - 42) / (targetLabel.length * .58));
      var statusX = mobile ? 100 : 585;
      var statusY = mobile ? 510 : 300;
      var statusWidth = mobile ? 240 : 220;
      var statusHeight = mobile ? 50 : 52;
      var statusText = countdownCalculated ? 'Calculated' : 'Preview';
      var statusIcon = countdownCalculated ? '<path class="dt-countdown-status-check" d="M' + (statusX + 26) + ' ' + (statusY + 27) + 'l8 8 15-17"/>' : '';
      var statusMarkup = rect(statusX, statusY, statusWidth, statusHeight, 26, 'dt-countdown-status') +
        statusIcon + text(statusX + statusWidth / 2 + (countdownCalculated ? 16 : 0), statusY + 34, statusText, countdownFont * .94, 'dt-countdown-status-text');
      var countdownSummaryMarkup = el('text', {
        x: countdownCx, y: countdownCy - countdownFont * .38,
        class: 'dt-countdown-center-value', 'font-size': summaryFont, 'text-anchor': 'middle',
        'data-fit-width': summaryMaxWidth, 'data-base-font-size': summaryFont
      }, esc(countdownSummary));
      c = '<g class="dt-progress">' +
          circle(countdownCx, countdownCy, countdownRadius, 'dt-countdown-track') + visibleSegments +
        '</g>' + segmentHotspots +
        circle(countdownCx, countdownCy, countdownCenterRadius, 'dt-countdown-center', { filter: 'url(#dtShadow)' }) +
        countdownSummaryMarkup +
        text(countdownCx, countdownCy + countdownFont * 1.15, 'remaining', countdownFont * .94, 'dt-countdown-center-label') +
        rect(targetX, targetY, targetWidth, targetHeight, 20, 'dt-countdown-target', { filter: 'url(#dtShadow)' }) +
        text(targetX + 28, targetY + 40, 'TARGET DATE & TIME', countdownFont * .92, 'dt-countdown-target-label', 'start') +
        text(targetX + targetWidth / 2, targetY + (mobile ? 76 : 88), targetLabel, targetFont, 'dt-countdown-target-value') +
        statusMarkup;
    } else if (kind === 'date-span') {
      var spanDark = isDarkTheme();
      var spanStart = s && s.start ? s.start : '';
      var spanEnd = s && s.end ? s.end : '';
      function spanDate(raw, fallback) {
        var parts = String(raw || '').split('-');
        return parts.length === 3 ? parts[2] + '/' + parts[1] + '/' + parts[0] : fallback;
      }
      var spanResultMatch = String(result || '').match(/\bDifference:\s*([\d,]+)\s*days?\b/i);
      var spanDays = spanResultMatch ? Number(spanResultMatch[1].replace(/,/g, '')) : null;
      var spanDaysText = Number.isFinite(spanDays)
        ? String(spanDays).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (spanDays === 1 ? ' DAY' : ' DAYS')
        : 'Choose dates';
      var spanValueSize = Math.max(mobile ? 20 : 24, Math.min(mobile ? 38 : 46, (mobile ? 280 : 340) / Math.max(1, spanDaysText.length * .56)));
      function spanCalendarIcon(x, y, size, className) {
        var scale = size / 48;
        return '<g class="' + className + '" transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">' +
          '<rect x="4" y="8" width="40" height="36" rx="5"/><path d="M13 4v10M35 4v10M4 17h40"/>' +
          '<rect x="12" y="23" width="5" height="5" rx="1"/><rect x="22" y="23" width="5" height="5" rx="1"/><rect x="32" y="23" width="5" height="5" rx="1"/>' +
          '<rect x="12" y="33" width="5" height="5" rx="1"/><rect x="22" y="33" width="5" height="5" rx="1"/><rect x="32" y="33" width="5" height="5" rx="1"/></g>';
      }
      function spanRings(x, y, width) {
        var ringXs = [x + width * .27, x + width * .73];
        return ringXs.map(function (ringX) {
          return '<path class="dt-span-ring-shadow" d="M' + (ringX - 5) + ' ' + (y + 27) + 'C' + (ringX - 17) + ' ' + (y + 8) + ' ' + (ringX - 8) + ' ' + (y - 17) + ' ' + ringX + ' ' + (y - 21) + 'C' + (ringX + 9) + ' ' + (y - 16) + ' ' + (ringX + 16) + ' ' + (y + 8) + ' ' + (ringX + 5) + ' ' + (y + 27) + '"/><path class="dt-span-ring" d="M' + (ringX - 5) + ' ' + (y + 24) + 'C' + (ringX - 17) + ' ' + (y + 5) + ' ' + (ringX - 8) + ' ' + (y - 20) + ' ' + ringX + ' ' + (y - 24) + 'C' + (ringX + 9) + ' ' + (y - 19) + ' ' + (ringX + 16) + ' ' + (y + 5) + ' ' + (ringX + 5) + ' ' + (y + 24) + '"/><path class="dt-span-ring-highlight" d="M' + (ringX - 3) + ' ' + (y + 12) + 'C' + (ringX - 10) + ' ' + (y - 4) + ' ' + (ringX - 4) + ' ' + (y - 17) + ' ' + ringX + ' ' + (y - 19) + '"/><circle class="dt-span-ring-pin" cx="' + ringX + '" cy="' + (y + 23) + '" r="3"/>';
        }).join('');
      }
      function spanCard(x, y, width, height, label, date) {
        var headerHeight = mobile ? 52 : 64;
        var iconSize = mobile ? 27 : 42;
        var dateSize = mobile ? 20 : 29;
        var iconX = x + (mobile ? 20 : 25);
        var iconY = y + headerHeight + (height - headerHeight - iconSize) / 2;
        var dateX = iconX + iconSize + (mobile ? 12 : 17);
        return spanRings(x, y, width) +
          '<rect class="dt-span-card" x="' + x + '" y="' + y + '" width="' + width + '" height="' + height + '" rx="' + (mobile ? 20 : 27) + '"/>' +
          '<path class="dt-span-card-header" d="M' + (x + 27) + ' ' + y + 'H' + (x + width - 27) + 'Q' + (x + width) + ' ' + y + ' ' + (x + width) + ' ' + (y + 27) + 'V' + (y + headerHeight) + 'H' + x + 'V' + (y + 27) + 'Q' + x + ' ' + y + ' ' + (x + 27) + ' ' + y + 'Z"/>' +
          '<path class="dt-span-card-header-glint" d="M' + (x + 18) + ' ' + (y + 2) + 'H' + (x + width - 18) + '"/>' +
          text(x + width / 2, y + (mobile ? 35 : 44), label, mobile ? 20 : 27, 'dt-span-card-title') +
          spanCalendarIcon(iconX, iconY, iconSize, 'dt-span-date-icon') +
          text(dateX, y + headerHeight + (height - headerHeight) / 2 + dateSize * .34, date, dateSize, 'dt-span-date', 'start');
      }
      var defs = '<defs><linearGradient id="dtSpanSurface" x1="0" y1="0" x2="0.8" y2="1"><stop stop-color="' + (spanDark ? '#102c3b' : '#ffffff') + '"/><stop offset=".62" stop-color="' + (spanDark ? '#143749' : '#f5fbfd') + '"/><stop offset="1" stop-color="' + (spanDark ? '#0b2635' : '#e8f7fb') + '"/></linearGradient><linearGradient id="dtSpanFrame" x1="0" y1="0" x2="1" y2="1"><stop stop-color="' + (spanDark ? '#56d7e5' : '#9de0ee') + '"/><stop offset=".48" stop-color="' + (spanDark ? '#258ca2' : '#73c8df') + '"/><stop offset="1" stop-color="' + (spanDark ? '#7ee8ef' : '#c8f2f7') + '"/></linearGradient><linearGradient id="dtSpanTeal" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#079aaa"/><stop offset=".56" stop-color="#007c91"/><stop offset="1" stop-color="#00536c"/></linearGradient><linearGradient id="dtSpanGold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0b2"/><stop offset=".25" stop-color="#f4c653"/><stop offset=".52" stop-color="#d6a032"/><stop offset=".76" stop-color="#fff0b2"/><stop offset="1" stop-color="#a96d13"/></linearGradient><linearGradient id="dtSpanCapsuleRim" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff2bd"/><stop offset=".24" stop-color="#edc15a"/><stop offset=".58" stop-color="#ca9027"/><stop offset=".82" stop-color="#f3cc65"/><stop offset="1" stop-color="#9b6014"/></linearGradient><linearGradient id="dtSpanGoldPill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff4c5"/><stop offset=".42" stop-color="#f6d36f"/><stop offset=".74" stop-color="#e7ad35"/><stop offset="1" stop-color="#b97819"/></linearGradient><linearGradient id="dtSpanCapsule" x1="0" y1="0" x2="0.2" y2="1"><stop stop-color="' + (spanDark ? '#164c5a' : '#0a566b') + '"/><stop offset=".58" stop-color="' + (spanDark ? '#0c3a4c' : '#073f55') + '"/><stop offset="1" stop-color="' + (spanDark ? '#082b3b' : '#052f45') + '"/></linearGradient><linearGradient id="dtSpanCardBody" x1="0" y1="0" x2="0" y2="1"><stop stop-color="' + (spanDark ? '#e1f6fb' : '#ffffff') + '"/><stop offset="1" stop-color="' + (spanDark ? '#b9e3ec' : '#edf8fc') + '"/></linearGradient><clipPath id="dtSpanClip"><rect x="12" y="12" width="1176" height="516" rx="36"/></clipPath><filter id="dtSpanShadow" x="-12%" y="-14%" width="124%" height="138%"><feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#16465b" flood-opacity="' + (spanDark ? '.4' : '.16') + '"/></filter><filter id="dtSpanCapsuleShadow" x="-10%" y="-20%" width="120%" height="145%"><feDropShadow dx="0" dy="5" stdDeviation="3" flood-color="#234552" flood-opacity=".26"/></filter><filter id="dtSpanRingShadow" x="-80%" y="-35%" width="260%" height="180%"><feDropShadow dx="0" dy="2" stdDeviation="1" flood-color="#62420d" flood-opacity=".38"/></filter></defs>';
      var spanStyle = '<style>.dt-span-bg{fill:url(#dtSpanSurface)}.dt-span-frame{fill:none;stroke:url(#dtSpanFrame);stroke-width:4}.dt-span-inner{fill:none;stroke:' + (spanDark ? '#d5fbff' : '#ffffff') + ';stroke-opacity:.92;stroke-width:2}.dt-span-line{stroke:url(#dtSpanFrame);stroke-width:3;stroke-linecap:round}.dt-span-title{fill:' + (spanDark ? '#eaf8ff' : '#07354b') + ';font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:800;letter-spacing:-.025em}.dt-span-subtitle{fill:' + (spanDark ? '#c4dce7' : '#245a70') + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:550}.dt-span-header-icon{fill:none;stroke:' + (spanDark ? '#58d9ff' : '#00869d') + ';stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}.dt-span-card{fill:url(#dtSpanCardBody);stroke:' + (spanDark ? '#31c5d0' : '#39d1db') + ';stroke-width:3;filter:url(#dtSpanShadow)}.dt-span-card-header{fill:url(#dtSpanTeal)}.dt-span-card-header-glint{stroke:#b8f7f6;stroke-opacity:.58;stroke-width:1.5}.dt-span-card-title{fill:#fff;font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:750;letter-spacing:.015em}.dt-span-date-icon{fill:none;stroke:' + (spanDark ? '#087b8c' : '#006c83') + ';stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.dt-span-date-icon rect{fill:' + (spanDark ? '#d5eff3' : '#f9fdff') + ';stroke:' + (spanDark ? '#087b8c' : '#006c83') + '}.dt-span-date{fill:#07354b;font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:750;font-variant-numeric:tabular-nums;letter-spacing:.01em}.dt-span-ring-shadow{fill:none;stroke:#8b5c10;stroke-width:9;stroke-linecap:round;filter:url(#dtSpanRingShadow)}.dt-span-ring{fill:none;stroke:url(#dtSpanGold);stroke-width:7;stroke-linecap:round;filter:url(#dtSpanRingShadow)}.dt-span-ring-highlight{fill:none;stroke:#fff3c3;stroke-width:2;stroke-linecap:round}.dt-span-ring-pin{fill:#8a5a12;stroke:#fff0b2;stroke-width:1.5}.dt-span-connector-shadow{fill:none;stroke:' + (spanDark ? '#061c28' : '#ffffff') + ';stroke-width:9;stroke-linecap:round;opacity:.84}.dt-span-connector{fill:none;stroke:' + (spanDark ? '#35bfd0' : '#07859b') + ';stroke-width:4.5;stroke-dasharray:11 13;stroke-linecap:round}.dt-span-node{fill:' + (spanDark ? '#102c3b' : '#fff') + ';stroke:' + (spanDark ? '#58d9ff' : '#08aec0') + ';stroke-width:6}.dt-span-emblem-halo{fill:' + (spanDark ? '#22586a' : '#def5f9') + ';opacity:.88}.dt-span-emblem-shadow{fill:' + (spanDark ? '#061c28' : '#ffffff') + ';opacity:.58}.dt-span-calendar-body{fill:' + (spanDark ? '#eaf8fa' : '#f6fcfe') + ';stroke:#005d73;stroke-width:5;stroke-linejoin:round;filter:url(#dtSpanShadow)}.dt-span-calendar-top{fill:#009eae;stroke:#005d73;stroke-width:4}.dt-span-calendar-ring{stroke:#005d73;stroke-width:5;stroke-linecap:round}.dt-span-calendar-square{fill:#10aebd}.dt-span-capsule-shadow{fill:url(#dtSpanCapsule);stroke:url(#dtSpanCapsuleRim);stroke-width:3.5;filter:url(#dtSpanCapsuleShadow)}.dt-span-capsule-highlight{fill:none;stroke:#fff3c2;stroke-opacity:.92;stroke-width:2.2;stroke-linecap:round}.dt-span-result-title{fill:#f5fbff;font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:750;letter-spacing:.01em}.dt-span-result-pill{fill:url(#dtSpanGoldPill);stroke:#fff2bc;stroke-width:2;filter:url(#dtSpanShadow)}.dt-span-result-value{fill:#07354b;font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:-.015em}.dt-span-accent{stroke:#f4c653;stroke-width:5;stroke-linecap:round}.dt-span-wave-a{fill:' + (spanDark ? '#178ba0' : '#94e5ef') + ';opacity:.25}.dt-span-wave-b{fill:' + (spanDark ? '#4fcdd7' : '#b4edf3') + ';opacity:.34}.dt-span-hot{fill:transparent;stroke:transparent;cursor:pointer}.dt-span-hot:focus-visible{fill:#58d9ff22;stroke:#d6a032;stroke-width:3;outline:none}</style>';
      var spanFrame = '<rect x="12" y="12" width="1176" height="516" rx="36" class="dt-span-bg" filter="url(#dtSpanShadow)"/><g clip-path="url(#dtSpanClip)"><path class="dt-span-wave-a" d="M0 449C105 408 171 424 269 461s191 17 281 0 171 25 273 0 243-4 377-43v122H0Z"/><path class="dt-span-wave-b" d="M0 474c99-57 185-39 264 2 88 46 148 29 250 5s176-3 282 9c102 12 235-9 404-70v128H0Z"/></g><rect x="14" y="14" width="1172" height="512" rx="34" class="dt-span-frame"/><rect x="22" y="22" width="1156" height="496" rx="29" class="dt-span-inner"/>';
      if (mobile) {
        var mobileStartY = 164, mobileEndY = 478, mobileCardX = 45, mobileCardW = 350, mobileCardH = 126;
        var mobileCenterX = 220, mobileEmblemY = 388;
        c = defs + spanStyle + spanFrame +
          '<path class="dt-span-line" d="M58 91H112M328 91H382"/>' +
          spanCalendarIcon(75, 47, 44, 'dt-span-header-icon') +
          text(135, 83, 'Calendar Span', 32, 'dt-span-title', 'start') +
          text(220, 119, 'Elapsed calendar days between two dates', 16, 'dt-span-subtitle') +
          spanCard(mobileCardX, mobileStartY, mobileCardW, mobileCardH, 'START DATE', spanDate(spanStart, 'Choose start date')) +
          '<path class="dt-span-connector-shadow" d="M220 ' + (mobileStartY + mobileCardH) + 'C169 322 169 328 220 332M220 444C271 453 271 466 220 ' + mobileEndY + '"/><path class="dt-span-connector" d="M220 ' + (mobileStartY + mobileCardH) + 'C169 322 169 328 220 332M220 444C271 453 271 466 220 ' + mobileEndY + '"/>' +
          circle(mobileCenterX, 332, 7, 'dt-span-node') + circle(mobileCenterX, 444, 7, 'dt-span-node') +
          circle(mobileCenterX, mobileEmblemY, 70, 'dt-span-emblem-halo') +
          '<rect class="dt-span-calendar-body" x="170" y="352" width="100" height="82" rx="12"/><path class="dt-span-calendar-top" d="M182 352h76a12 12 0 0 1 12 12v13H170v-13a12 12 0 0 1 12-12Z"/><path class="dt-span-calendar-ring" d="M190 347v18M250 347v18"/><rect class="dt-span-calendar-square" x="186" y="388" width="12" height="11" rx="2"/><rect class="dt-span-calendar-square" x="209" y="388" width="12" height="11" rx="2"/><rect class="dt-span-calendar-square" x="232" y="388" width="12" height="11" rx="2"/><rect class="dt-span-calendar-square" x="186" y="410" width="12" height="11" rx="2"/><rect class="dt-span-calendar-square" x="209" y="410" width="12" height="11" rx="2"/><rect class="dt-span-calendar-square" x="232" y="410" width="12" height="11" rx="2"/>' +
          spanCard(mobileCardX, mobileEndY, mobileCardW, mobileCardH, 'END DATE', spanDate(spanEnd, 'Choose end date')) +
          '<rect class="dt-span-capsule-shadow" x="35" y="638" width="370" height="126" rx="62"/><path class="dt-span-capsule-highlight" d="M108 649H332"/>' +
          text(220, 674, 'ELAPSED CALENDAR DAYS', 20, 'dt-span-result-title', null, true) +
          '<rect class="dt-span-result-pill" x="58" y="692" width="324" height="58" rx="29"/>' +
          text(220, 733, spanDaysText, spanValueSize, 'dt-span-result-value', null, true) +
          '<path class="dt-span-accent" d="M23 685l-8-4M20 702H9M23 719l-8 4M417 685l8-4M420 702h11M417 719l8 4"/>' +
          (Number.isFinite(spanDays) ? el('rect', { x: 58, y: 692, width: 324, height: 58, rx: 29, class: 'dt-span-hot', 'data-tip': spanDays.toLocaleString('en-US') + (spanDays === 1 ? ' calendar day' : ' calendar days'), 'data-tip-color': '#07859b', tabindex: '0', role: 'button', 'aria-label': 'Elapsed calendar days: ' + spanDays }) : '');
      } else {
        var desktopStart = spanDate(spanStart, 'Choose start date'), desktopEnd = spanDate(spanEnd, 'Choose end date');
        var startX = 48, endX = 852, cardY = 226, cardW = 300, cardH = 166;
        c = defs + spanStyle + spanFrame +
          '<path class="dt-span-line" d="M185 126H304M896 126H1015"/>' +
          spanCalendarIcon(393, 82, 52, 'dt-span-header-icon') +
          text(461, 137, 'Calendar Span', 50, 'dt-span-title', 'start') +
          text(600, 174, 'Elapsed calendar days between two dates', 26, 'dt-span-subtitle') +
          '<path class="dt-span-connector-shadow" d="M354 316C420 267 493 267 536 285M664 285C707 267 780 267 846 316"/><path class="dt-span-connector" d="M354 316C420 267 493 267 536 285M664 285C707 267 780 267 846 316"/>' +
          circle(371, 304, 11, 'dt-span-node') + circle(829, 304, 11, 'dt-span-node') +
          spanCard(startX, cardY, cardW, cardH, 'START DATE', desktopStart) +
          spanCard(endX, cardY, cardW, cardH, 'END DATE', desktopEnd) +
          circle(600, 283, 82, 'dt-span-emblem-halo') +
          '<rect class="dt-span-calendar-body" x="552" y="237" width="96" height="91" rx="13"/><path class="dt-span-calendar-top" d="M565 237h70a13 13 0 0 1 13 13v17h-96v-17a13 13 0 0 1 13-13Z"/><path class="dt-span-calendar-ring" d="M572 226v24M628 226v24"/><rect class="dt-span-calendar-square" x="567" y="277" width="13" height="12" rx="2"/><rect class="dt-span-calendar-square" x="594" y="277" width="13" height="12" rx="2"/><rect class="dt-span-calendar-square" x="621" y="277" width="13" height="12" rx="2"/><rect class="dt-span-calendar-square" x="567" y="302" width="13" height="12" rx="2"/><rect class="dt-span-calendar-square" x="594" y="302" width="13" height="12" rx="2"/><rect class="dt-span-calendar-square" x="621" y="302" width="13" height="12" rx="2"/>' +
          '<rect class="dt-span-capsule-shadow" x="370" y="382" width="460" height="132" rx="66"/><path class="dt-span-capsule-highlight" d="M448 393H752"/>' +
          text(600, 424, 'ELAPSED CALENDAR DAYS', 24, 'dt-span-result-title', null, true) +
          '<rect class="dt-span-result-pill" x="407" y="438" width="386" height="62" rx="31"/>' +
          text(600, 483, spanDaysText, spanValueSize, 'dt-span-result-value', null, true) +
          '<path class="dt-span-accent" d="M351 425l-15-8M347 445h-19M351 465l-15 8M849 425l15-8M853 445h19M849 465l15 8"/>' +
          (Number.isFinite(spanDays) ? el('rect', { x: 407, y: 438, width: 386, height: 62, rx: 31, class: 'dt-span-hot', 'data-tip': spanDays.toLocaleString('en-US') + (spanDays === 1 ? ' calendar day' : ' calendar days'), 'data-tip-color': '#07859b', tabindex: '0', role: 'button', 'aria-label': 'Elapsed calendar days: ' + spanDays }) : '');
      }
    } else if (kind === 'date-difference') {
      h = 300;
      var calX1 = mobile ? 110 : 260, calX2 = mobile ? 330 : 660;
      var cardY = mobile ? 78 : 76, cardW = mobile ? 198 : 300, cardH = mobile ? 72 : 82;
      function bridgeDateLabel(raw) {
        if (!raw) return 'Choose a date';
        var parts = raw.split('-');
        var month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(parts[1]) - 1];
        return parts.length === 3 && month ? parts[2] + ' ' + month + ' ' + parts[0] : raw;
      }
      function journeyCalendarIcon(x, y) {
        return el('g', { class: 'dt-journey-calendar', transform: 'translate(' + x + ' ' + y + ')' },
          el('rect', { x: 0, y: 3, width: 20, height: 18, rx: 3 }) +
          el('path', { d: 'M5 0v6M15 0v6M0 9h20M5 13h3M12 13h3M5 17h3' }));
      }
      function calendar(cx, label, value) {
        var left = cx - cardW / 2;
        var iconX = left + (mobile ? 13 : 23);
        var iconY = cardY + (cardH - 21) / 2;
        var dateX = left + (mobile ? 43 : 61);
        return text(cx, cardY - 12, label, 12, 'dt-journey-label') +
          rect(left, cardY, cardW, cardH, 14, 'dt-journey-card', { filter: 'url(#dtShadow)' }) +
          journeyCalendarIcon(iconX, iconY) +
          text(dateX, cardY + cardH / 2 + 6, value, mobile ? 15 : 18, 'dt-journey-date', 'start');
      }
      var trackLeft = mobile ? 54 : 92, trackRight = mobile ? 386 : 828, trackY = 214;
      c = (mobile
        ? '<path class="dt-journey-corner" d="M330 0h110v42c-30 2-48-8-68-17-16-8-28-18-42-25Z" opacity=".14"/>'
        : '<path class="dt-journey-corner" d="M690 0h230v42c-57 2-100-9-143-25-34-13-58-17-87-17Z" opacity=".14"/>') +
        '<path class="dt-journey-corner" d="M0 270c52-16 91-11 129 5 39 17 76 21 123 25H0Z" opacity=".12"/>' +
        calendar(calX1, 'START', s ? bridgeDateLabel(s.start) : 'Choose a date') +
        calendar(calX2, 'END', s ? bridgeDateLabel(s.end) : 'Choose a date') +
        line(trackLeft, trackY, trackRight - 8, trackY, 'dt-journey-timeline') +
        '<path class="dt-journey-arrow" d="M' + (trackRight - 15) + ' ' + (trackY - 6) + 'L' + (trackRight - 8) + ' ' + trackY + 'L' + (trackRight - 15) + ' ' + (trackY + 6) + '"/>' +
        circle(trackLeft, trackY, 6, 'dt-journey-start');
      if (s) {
        var startMs = new Date(s.start + 'T00:00:00Z').getTime();
        var endMs = new Date(s.end + 'T00:00:00Z').getTime();
        journeyYearTicks(startMs, endMs, mobile ? 4 : 8, trackLeft, trackRight).forEach(function (tick) {
          c += line(tick.x, trackY - 5, tick.x, trackY + 8, 'dt-journey-tick') +
            text(tick.x, trackY + 29, tick.label, mobile ? 11 : 13, 'dt-journey-year');
        });
      }
    } else if (kind === 'hours-minutes') {
      h = mobile ? 640 : 450;
      var hourValue = s ? (s.hours === '' ? '0' : String(s.hours)) : '—';
      var minuteValue = s ? (s.minutes === '' ? '0' : String(s.minutes)) : '—';
      var totalMatch = result && result.match(/Total\s+minutes:\s*([+-]?(?:\d[\d,]*\.?\d*|\.\d+))/i);
      var totalValue = totalMatch ? totalMatch[1] : s && Number.isFinite(Number(s.hours)) && Number(s.hours) >= 0 && Number.isFinite(Number(s.minutes)) && Number(s.minutes) >= 0
        ? (Number(s.hours) * 60 + Number(s.minutes)).toFixed(0)
        : '—';
      var hourTip = s ? hourValue + ' hours' : '';
      var minuteTip = s ? minuteValue + ' minutes' : '';
      function conversionValueSize(value, baseSize, maxWidth) {
        return Math.max(12, Math.min(baseSize, maxWidth / Math.max(1, String(value).length * .62)));
      }
      if (mobile) {
        c = rect(48, 36, 344, 128, 22, 'dt-conversion-hours-card', { filter: 'url(#dtShadow)' }) +
          circle(101, 100, 42, 'dt-conversion-hours-ring') +
          circle(101, 100, 31, 'dt-conversion-hours-core') +
          text(101, 106, 'H', 25, 'dt-conversion-hours-glyph') +
          text(164, 83, 'HOURS', 15, 'dt-conversion-hours-label', 'start') +
          text(164, 128, hourValue, conversionValueSize(hourValue, 36, 190), 'dt-conversion-hours-value', 'start') +
          hot(52, 40, 336, 120, '#1686b5', hourTip) +
          line(220, 168, 220, 235, 'dt-conversion-arrow', { 'marker-end': 'url(#dtArrow)' }) +
          rect(163, 190, 114, 38, 19, 'dt-conversion-operator') +
          text(220, 215, '× 60 +', 19, 'dt-conversion-operator-text') +
          rect(48, 254, 344, 128, 22, 'dt-conversion-minutes-card', { filter: 'url(#dtShadow)' }) +
          circle(101, 318, 42, 'dt-conversion-minutes-ring') +
          circle(101, 318, 31, 'dt-conversion-minutes-core') +
          text(101, 324, 'M', 25, 'dt-conversion-minutes-glyph') +
          text(164, 301, 'MINUTES', 15, 'dt-conversion-minutes-label', 'start') +
          text(164, 346, minuteValue, conversionValueSize(minuteValue, 36, 190), 'dt-conversion-minutes-value', 'start') +
          hot(52, 258, 336, 120, '#dc941d', minuteTip) +
          rect(40, 450, 360, 74, 20, 'dt-conversion-formula-card', { filter: 'url(#dtShadow)' }) +
          circle(78, 487, 18, 'dt-conversion-formula-clock') +
          line(78, 487, 78, 477, 'dt-conversion-formula-hand') +
          line(78, 487, 85, 491, 'dt-conversion-formula-hand') +
           text(234, 493, '1 HOUR = 60 MINUTES', 18, 'dt-conversion-formula-text') +
           rect(40, 540, 360, 80, 20, 'dt-conversion-total-card', { filter: 'url(#dtShadow)' }) +
           text(220, 560, 'TOTAL MINUTES', 16, 'dt-conversion-total-label') +
           text(220, 601, totalValue + ' minutes', conversionValueSize(totalValue + ' minutes', 26, 330), 'dt-conversion-total-value');
      } else {
        var hoursCx = 220, minutesCx = 700, dialCy = 151;
        c = circle(hoursCx, dialCy, 94, 'dt-conversion-hours-card', { filter: 'url(#dtShadow)' }) +
          circle(hoursCx, dialCy, 77, 'dt-conversion-hours-ring') +
          text(hoursCx, dialCy - 10, 'HOURS', 17, 'dt-conversion-hours-label') +
          text(hoursCx, dialCy + 34, hourValue, conversionValueSize(hourValue, 42, 140), 'dt-conversion-hours-value') +
          hot(hoursCx - 90, dialCy - 90, 180, 180, '#1686b5', hourTip) +
          circle(minutesCx, dialCy, 94, 'dt-conversion-minutes-card', { filter: 'url(#dtShadow)' }) +
          circle(minutesCx, dialCy, 77, 'dt-conversion-minutes-ring') +
          text(minutesCx, dialCy - 10, 'MINUTES', 17, 'dt-conversion-minutes-label') +
          text(minutesCx, dialCy + 34, minuteValue, conversionValueSize(minuteValue, 42, 140), 'dt-conversion-minutes-value') +
          hot(minutesCx - 90, dialCy - 90, 180, 180, '#dc941d', minuteTip) +
          line(326, 171, 386, 171, 'dt-conversion-arrow') +
          line(534, 171, 594, 171, 'dt-conversion-arrow', { 'marker-end': 'url(#dtArrow)' }) +
          rect(386, 151, 148, 40, 20, 'dt-conversion-operator') +
          text(460, 177, '× 60 +', 22, 'dt-conversion-operator-text') +
          rect(250, 278, 420, 76, 20, 'dt-conversion-formula-card', { filter: 'url(#dtShadow)' }) +
          circle(294, 316, 19, 'dt-conversion-formula-clock') +
          line(294, 316, 294, 305, 'dt-conversion-formula-hand') +
          line(294, 316, 302, 320, 'dt-conversion-formula-hand') +
          text(340, 322, '1 HOUR', 18, 'dt-conversion-formula-text', 'start') +
          text(460, 322, '=', 22, 'dt-conversion-formula-equals') +
           text(580, 322, '60 MINUTES', 18, 'dt-conversion-formula-text', 'middle') +
           rect(250, 362, 420, 76, 20, 'dt-conversion-total-card', { filter: 'url(#dtShadow)' }) +
           text(460, 382, 'TOTAL MINUTES', 18, 'dt-conversion-total-label') +
           text(460, 423, totalValue + ' minutes', conversionValueSize(totalValue + ' minutes', 28, 390), 'dt-conversion-total-value');
      }
    } else if (kind === 'seconds') {
      var labels = ['HOURS', 'MINUTES', 'SECONDS'];
      var totalSeconds = s && s.seconds !== '' ? Number(s.seconds) : NaN;
      var secondsMatch = result && result.match(/^\s*(\d+)\s*h\s+(\d+)\s*min\s+(\d+)\s*sec\s*$/i);
      var secondsParts = secondsMatch
        ? [secondsMatch[1], secondsMatch[2], secondsMatch[3]]
        : Number.isFinite(totalSeconds) && totalSeconds >= 0
          ? [Math.floor(totalSeconds / 3600), Math.floor(totalSeconds % 3600 / 60), Math.floor(totalSeconds % 60)]
          : ['—', '—', '—'];
      var secondsDisplayParts = secondsParts.map(function (part) {
        var value = String(part);
        return /^\d+$/.test(value) ? value.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : value;
      });
      var sx = mobile ? [82, 220, 358] : [235, 460, 685], sy = mobile ? 200 : 175;
      labels.forEach(function (label, i) {
        var x = sx[i], r = mobile ? 42 : 61;
        var arcRadius = r + (mobile ? 7 : 8);
        var circumference = 2 * Math.PI * arcRadius;
        var componentValue = Number(secondsParts[i]);
        var componentLimit = i === 0 ? 24 : 60;
        var componentProgress = Number.isFinite(componentValue)
          ? Math.min(1, Math.max(0, componentValue / componentLimit))
          : 0;
        var arcLength = state && Number.isFinite(componentValue)
          ? Math.max(circumference * .06, circumference * .84 * componentProgress)
          : 0;
        var arcAngle = arcLength / circumference * Math.PI * 2;
        var arcEndX = x + Math.cos(-Math.PI / 2 + arcAngle) * arcRadius;
        var arcEndY = sy + Math.sin(-Math.PI / 2 + arcAngle) * arcRadius;
        c += circle(x, sy, r, 'dt-track', { 'stroke-width': 12 }) +
          el('path', { d: 'M ' + x + ' ' + (sy - arcRadius) + ' A ' + arcRadius + ' ' + arcRadius + ' 0 ' + (arcAngle > Math.PI ? 1 : 0) + ' 1 ' + arcEndX.toFixed(2) + ' ' + arcEndY.toFixed(2), fill: 'none', stroke: ['#1686b5', '#d77c0b', '#0e9385'][i], 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-dasharray': arcLength.toFixed(2) + ' ' + circumference.toFixed(2), class: 'dt-progress dt-seconds-progress dt-seconds-progress-' + ['hours', 'minutes', 'seconds'][i] }) +
          text(x, sy - 10, label.slice(0, 1), mobile ? 14 : 17, 'dt-label') +
          el('text', { x: x, y: sy + 17, class: 'dt-label dt-seconds-value', 'font-size': mobile ? 20 : 25, 'text-anchor': 'middle', 'font-variant-numeric': 'tabular-nums', 'data-fit-width': Math.max(48, r * 2 - 24), 'data-mobile': mobile ? 'true' : 'false', 'aria-label': secondsDisplayParts[i] }, esc(secondsDisplayParts[i])) +
          text(x, sy + r + 36, label, mobile ? 13 : 15, 'dt-small');
      });
      c += (mobile ? line(138, sy, 158, sy, 'dt-rule', { 'marker-end': 'url(#dtArrow)' }) + line(278, sy, 298, sy, 'dt-rule', { 'marker-end': 'url(#dtArrow)' }) : line(313, sy, 378, sy, 'dt-rule', { 'marker-end': 'url(#dtArrow)' }) + line(543, sy, 603, sy, 'dt-rule', { 'marker-end': 'url(#dtArrow)' })) +
        text(mobile ? 220 : 460, mobile ? 330 : 302, '60 SEC = 1 MIN  ·  60 MIN = 1 HOUR', mobile ? 12 : 16, 'dt-small');
      h = mobile ? 395 : 330;
    } else if (kind === 'time-span') {
      var timeDark = isDarkTheme();
      var timeStartRaw = s && s.start ? s.start : '';
      var timeEndRaw = s && s.end ? s.end : '';
      var timeResultMatch = String(result || '').match(/\bDifference:\s*(\d+)\s*hours?\s*(\d+)\s*minutes?\b/i);
      var timeHours = timeResultMatch ? Number(timeResultMatch[1]) : null;
      var timeMinutes = timeResultMatch ? Number(timeResultMatch[2]) : null;
      var elapsedMinutes = timeResultMatch ? timeHours * 60 + timeMinutes : 0;
      var timeArcPercent = timeResultMatch ? Math.max(0, Math.min(100, elapsedMinutes / 1440 * 100)) : 0;
      function timeSpanLabel(raw) {
        var pieces = String(raw || '').split(':');
        if (pieces.length !== 2 || !/^\d{1,2}$/.test(pieces[0]) || !/^\d{2}$/.test(pieces[1])) return 'Choose time';
        var hour = Number(pieces[0]), minute = Number(pieces[1]);
        if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return 'Choose time';
        var hour12 = hour % 12 || 12;
        return String(hour12).padStart(2, '0') + ':' + String(minute).padStart(2, '0') + (hour < 12 ? ' AM' : ' PM');
      }
      var startTimeLabel = timeSpanLabel(timeStartRaw);
      var endTimeLabel = timeSpanLabel(timeEndRaw);
      var elapsedTimeLabel = timeResultMatch
        ? timeHours + ' ' + (timeHours === 1 ? 'HOUR' : 'HOURS') + ' ' + timeMinutes + ' ' + (timeMinutes === 1 ? 'MINUTE' : 'MINUTES')
        : 'AWAITING CALCULATION';
      var clockX = mobile ? 220 : 600, clockY = mobile ? 420 : 276, clockRadius = mobile ? 104 : 118;
      var startParts = timeStartRaw.split(':');
      var startClockValid = startParts.length === 2 && Number(startParts[0]) >= 0 && Number(startParts[0]) <= 23 && Number(startParts[1]) >= 0 && Number(startParts[1]) <= 59;
      var startHour = startClockValid ? Number(startParts[0]) : 0;
      var startMinute = startClockValid ? Number(startParts[1]) : 0;
      var hourHandDegrees = ((startHour % 12) + startMinute / 60) * 30;
      var minuteHandDegrees = startMinute * 6;
      var hourHandMarkup = '<g class="dt-time-hour-hand-rotor" data-angle="' + hourHandDegrees + '" data-pivot-x="' + clockX + '" data-pivot-y="' + clockY + '" transform="rotate(' + hourHandDegrees + ' ' + clockX + ' ' + clockY + ')">' + line(clockX, clockY, clockX, clockY - clockRadius * .44, 'dt-time-hour-hand') + '</g>';
      var minuteHandMarkup = '<g class="dt-time-minute-hand-rotor" data-angle="' + minuteHandDegrees + '" data-pivot-x="' + clockX + '" data-pivot-y="' + clockY + '" transform="rotate(' + minuteHandDegrees + ' ' + clockX + ' ' + clockY + ')">' + line(clockX, clockY, clockX, clockY - clockRadius * .66, 'dt-time-minute-hand') + '</g>';
      var timeArcPath = mobile
        ? 'M220 270C220 302 191 315 191 344C191 374 249 380 249 420C249 466 191 477 191 516C191 540 220 551 220 570'
        : 'M344 290C410 200 486 181 600 181C714 181 790 200 856 290';
      var timeDefs = '<defs><linearGradient id="dtTimeSurface" x1="0" y1="0" x2=".75" y2="1"><stop stop-color="' + (timeDark ? '#102b3a' : '#ffffff') + '"/><stop offset=".62" stop-color="' + (timeDark ? '#163b4d' : '#f3fbfd') + '"/><stop offset="1" stop-color="' + (timeDark ? '#0c2736' : '#dff4f9') + '"/></linearGradient><linearGradient id="dtTimeFrame" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#8be3f2"/><stop offset=".5" stop-color="#19acd0"/><stop offset="1" stop-color="#78dce9"/></linearGradient><linearGradient id="dtTimeTeal" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#19b8c6"/><stop offset=".52" stop-color="#07869b"/><stop offset="1" stop-color="#07556e"/></linearGradient><linearGradient id="dtTimeGold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff3bf"/><stop offset=".28" stop-color="#f1c34f"/><stop offset=".68" stop-color="#d59b2f"/><stop offset="1" stop-color="#9b5e13"/></linearGradient><linearGradient id="dtTimeGoldPill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff4c7"/><stop offset=".46" stop-color="#f5d36e"/><stop offset="1" stop-color="#d99321"/></linearGradient><filter id="dtTimeShadow" x="-16%" y="-20%" width="132%" height="148%"><feDropShadow dx="0" dy="7" stdDeviation="6" flood-color="#15526a" flood-opacity="' + (timeDark ? '.38' : '.2') + '"/></filter><filter id="dtTimeGoldShadow" x="-22%" y="-24%" width="144%" height="156%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#79520e" flood-opacity=".32"/></filter></defs>';
      var timeStyle = '<style>.dt-time-bg{fill:url(#dtTimeSurface)}.dt-time-border{fill:none;stroke:url(#dtTimeFrame);stroke-width:4}.dt-time-inner{fill:none;stroke:' + (timeDark ? '#bceff6' : '#ffffff') + ';stroke-opacity:.9;stroke-width:2}.dt-time-heading{fill:' + (timeDark ? '#eaf7ff' : '#092f48') + ';font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:800;letter-spacing:-.025em}.dt-time-subtitle{fill:' + (timeDark ? '#c5dce8' : '#174e68') + ';font-family:var(--caluler-font-body,Inter,sans-serif);font-weight:550}.dt-time-heading-icon{fill:' + (timeDark ? '#102b3a' : '#f8fdff') + ';stroke:#087f9e;stroke-width:5;filter:url(#dtTimeShadow)}.dt-time-heading-hand{stroke:#087b9a;stroke-width:4;stroke-linecap:round}.dt-time-rule{stroke:url(#dtTimeFrame);stroke-width:4;stroke-linecap:round}.dt-time-card{fill:' + (timeDark ? '#e7f4f7' : '#ffffff') + ';stroke:' + (timeDark ? '#28bacc' : '#27c5d2') + ';stroke-width:3;filter:url(#dtTimeShadow)}.dt-time-card-head{fill:url(#dtTimeTeal)}.dt-time-card-glint{stroke:#c5fbff;stroke-opacity:.72;stroke-width:2}.dt-time-card-title{fill:#fff;font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:750;letter-spacing:.015em}.dt-time-card-icon{fill:none;stroke:#effcff;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}.dt-time-value{fill:#082f49;font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:750;font-variant-numeric:tabular-nums;letter-spacing:-.01em}.dt-time-card-clock{fill:none;stroke:#116f9f;stroke-width:3.2}.dt-time-card-clock-hand{stroke:#116f9f;stroke-width:3;stroke-linecap:round}.dt-time-card-clock-center{fill:#116f9f}.dt-time-face{fill:' + (timeDark ? '#eaf4f7' : '#fbfeff') + ';stroke:#117e9c;stroke-width:5;filter:url(#dtTimeShadow)}.dt-time-bezel{fill:none;stroke:url(#dtTimeGold);stroke-width:13;filter:url(#dtTimeGoldShadow)}.dt-time-bezel-inner{fill:none;stroke:#fff0b2;stroke-width:2.5}.dt-time-inner-ring{fill:none;stroke:#27aebd;stroke-width:3}.dt-time-tick{stroke:#123e57;stroke-width:3;stroke-linecap:round}.dt-time-tick-major{stroke-width:5}.dt-time-hour-hand{stroke:#063e58;stroke-width:8;stroke-linecap:round}.dt-time-minute-hand{stroke:#0c5671;stroke-width:5;stroke-linecap:round}.dt-time-hub{fill:url(#dtTimeGold);stroke:#0a5871;stroke-width:3}.dt-time-24h{fill:' + (timeDark ? '#eaf7ff' : '#082f49') + ';font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:800;font-variant-numeric:tabular-nums}.dt-time-arc-track{fill:none;stroke:' + (timeDark ? '#235064' : '#bfeaf0') + ';stroke-width:18;stroke-linecap:round}.dt-time-arc-shadow{fill:none;stroke:#164b5e;stroke-width:12;stroke-linecap:round;opacity:.22}.dt-time-arc-progress{fill:none;stroke:url(#dtTimeTeal);stroke-width:12;stroke-linecap:round}.dt-time-arc-highlight{fill:none;stroke:#69e6ee;stroke-width:3;stroke-linecap:round;opacity:.9}.dt-time-arc-node{fill:url(#dtTimeGold);stroke:#fff2bc;stroke-width:3;filter:url(#dtTimeGoldShadow)}.dt-time-result-shell{fill:url(#dtTimeTeal);stroke:url(#dtTimeGold);stroke-width:5;filter:url(#dtTimeShadow)}.dt-time-result-glint{fill:none;stroke:#fff0b2;stroke-width:2;stroke-linecap:round;opacity:.85}.dt-time-result-title-bg{fill:url(#dtTimeTeal);stroke:url(#dtTimeGold);stroke-width:3;filter:url(#dtTimeGoldShadow)}.dt-time-result-title{fill:#fff;font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:750;letter-spacing:.02em}.dt-time-result-pill{fill:url(#dtTimeGoldPill);stroke:#fff0b2;stroke-width:2;filter:url(#dtTimeGoldShadow)}.dt-time-result-value{fill:#082f49;font-family:var(--caluler-font-heading,Manrope,sans-serif);font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:-.015em}.dt-time-hourglass{fill:none;stroke:#123e57;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}.dt-time-wave-a{fill:' + (timeDark ? '#13859b' : '#8de0ef') + ';opacity:.19}.dt-time-wave-b{fill:' + (timeDark ? '#35b9cc' : '#a9eaf2') + ';opacity:.3}.dt-time-hot{fill:none;stroke:transparent;stroke-width:28;cursor:pointer}.dt-time-hot:focus-visible{stroke:#d59b2f;stroke-opacity:.55;outline:none}</style>';
      var timeFrame = mobile
        ? '<rect x="5" y="5" width="430" height="890" rx="26" class="dt-time-bg" filter="url(#dtTimeShadow)"/><path class="dt-time-wave-a" d="M0 780c72-38 139-30 220 7s145 20 220-15v128H0Z"/><path class="dt-time-wave-b" d="M0 827c72-32 148-23 220 9s145 22 220-18v82H0Z"/><rect x="7" y="7" width="426" height="886" rx="24" class="dt-time-border"/><rect x="13" y="13" width="414" height="874" rx="20" class="dt-time-inner"/>'
        : '<rect x="8" y="8" width="1184" height="584" rx="34" class="dt-time-bg" filter="url(#dtTimeShadow)"/><path class="dt-time-wave-a" d="M0 472C118 429 200 447 305 485s188 16 292-1 187 19 295-4 201 11 308-31v151H0Z"/><path class="dt-time-wave-b" d="M0 512c126-49 209-43 307 8 97 50 182 21 284 2 106-20 187 20 293 20 111 0 198-26 316-78v136H0Z"/><rect x="12" y="12" width="1176" height="576" rx="31" class="dt-time-border"/><rect x="20" y="20" width="1160" height="560" rx="25" class="dt-time-inner"/>';
      var timeCard = function (x, y, width, height, label, timeText, isStart) {
        var headerHeight = mobile ? 43 : 58;
        var iconX = x + (mobile ? 26 : 28), iconY = y + headerHeight + (height - headerHeight) / 2;
        var valueX = x + (mobile ? 210 : 202);
        var labelTextSize = mobile ? 19 : 23;
        var timeTextSize = mobile ? 24 : 29;
        var icon = isStart
          ? '<path class="dt-time-card-icon" d="M' + (x + 18) + ' ' + (y + 17) + 'l22 14-22 14Z" fill="#eafcff" stroke="none"/>'
          : '<path class="dt-time-card-icon" d="M' + (x + 24) + ' ' + (y + 17) + 'v30M' + (x + 25) + ' ' + (y + 18) + 'l25 4-10 9 10 7-25-3Z"/>';
        return '<rect class="dt-time-card" x="' + x + '" y="' + y + '" width="' + width + '" height="' + height + '" rx="' + (mobile ? 20 : 25) + '"/><path class="dt-time-card-head" d="M' + (x + 25) + ' ' + y + 'H' + (x + width - 25) + 'Q' + (x + width) + ' ' + y + ' ' + (x + width) + ' ' + (y + 25) + 'V' + (y + headerHeight) + 'H' + x + 'V' + (y + 25) + 'Q' + x + ' ' + y + ' ' + (x + 25) + ' ' + y + 'Z"/><path class="dt-time-card-glint" d="M' + (x + 18) + ' ' + (y + 2) + 'H' + (x + width - 18) + '"/>' + icon + text(x + width / 2, y + (mobile ? 29 : 39), label, labelTextSize, 'dt-time-card-title') + circle(iconX, iconY, mobile ? 15 : 18, 'dt-time-card-clock') + line(iconX, iconY, iconX, iconY - (mobile ? 8 : 10), 'dt-time-card-clock-hand') + line(iconX, iconY, iconX + (mobile ? 7 : 9), iconY + (mobile ? 4 : 5), 'dt-time-card-clock-hand') + circle(iconX, iconY, mobile ? 2 : 2.5, 'dt-time-card-clock-center') + text(valueX, iconY + (mobile ? 8 : 10), timeText, timeTextSize, 'dt-time-value');
      };
      var timeJoint = function (x, y, radius) {
        return '<g class="dt-time-joint"><circle cx="' + x + '" cy="' + (y + 2) + '" r="' + (radius + 2) + '" class="dt-time-joint-shadow"/><circle cx="' + x + '" cy="' + y + '" r="' + radius + '" class="dt-time-joint-outer"/><circle cx="' + x + '" cy="' + y + '" r="' + (radius - 3) + '" class="dt-time-joint-gold"/><circle cx="' + x + '" cy="' + y + '" r="' + (radius - 7) + '" class="dt-time-joint-core"/><circle cx="' + x + '" cy="' + y + '" r="' + Math.max(2, radius * .19) + '" class="dt-time-joint-center"/></g>';
      };
      var desktopArc = 'M356 290C418 200 490 181 600 181C710 181 782 200 844 290';
      var mobileArc = 'M220 270C220 302 191 315 191 344C191 374 249 380 249 420C249 466 191 477 191 516C191 540 220 551 220 570';
      var activeArc = mobile ? mobileArc : desktopArc;
      var arcHotspot = timeResultMatch
        ? el('path', { d: activeArc, pathLength: '100', fill: 'none', stroke: 'transparent', 'stroke-width': mobile ? 28 : 32, class: 'dt-time-hot', 'data-tip': timeHours + ' hours ' + timeMinutes + ' minutes', 'data-tip-color': '#07869b', tabindex: '0', role: 'button', 'aria-label': 'Elapsed time: ' + timeHours + ' hours and ' + timeMinutes + ' minutes' })
        : '';
      var startNodeX = mobile ? 220 : 356, startNodeY = mobile ? 270 : 290;
      var endNodeX = mobile ? 220 : 844, endNodeY = mobile ? 570 : 290;
      var resultFont = Math.max(mobile ? 19 : 24, Math.min(mobile ? 28 : 46, (mobile ? 250 : 420) / Math.max(1, elapsedTimeLabel.length * .66)));
      c = timeDefs + timeStyle + timeFrame + '<g transform="translate(0,-70)">';
      if (mobile) {
        c += '<path class="dt-time-arc-shadow" d="' + activeArc + '"/><path class="dt-time-arc-track" d="' + activeArc + '"/><path class="dt-time-arc-progress dt-progress" pathLength="100" d="' + activeArc + '" stroke-dasharray="' + timeArcPercent.toFixed(3) + ' 100" stroke-dashoffset="0"/>' +
          timeCard(40, 152, 360, 108, 'START TIME', startTimeLabel, true);
        c += circle(clockX, clockY, clockRadius, 'dt-time-bezel') + circle(clockX, clockY, clockRadius - 10, 'dt-time-bezel-inner') + circle(clockX, clockY, clockRadius - 17, 'dt-time-face', { filter: 'url(#dtTimeShadow)' }) + circle(clockX, clockY, clockRadius - 24, 'dt-time-inner-ring');
        for (var timeTick = 0; timeTick < 24; timeTick++) {
          var tickAngle = timeTick / 24 * Math.PI * 2 - Math.PI / 2;
          var tickOuter = clockRadius - 31;
          var tickInner = tickOuter - (timeTick % 6 === 0 ? 15 : timeTick % 3 === 0 ? 10 : 6);
          c += line(clockX + Math.cos(tickAngle) * tickInner, clockY + Math.sin(tickAngle) * tickInner, clockX + Math.cos(tickAngle) * tickOuter, clockY + Math.sin(tickAngle) * tickOuter, timeTick % 6 === 0 ? 'dt-time-tick dt-time-tick-major' : 'dt-time-tick');
        }
        c += '<text class="dt-time-24h" x="' + clockX + '" y="' + (clockY + 58) + '" text-anchor="middle" font-size="21">24h</text>' +
          hourHandMarkup + minuteHandMarkup + circle(clockX, clockY, 9, 'dt-time-hub') +
          timeCard(40, 580, 360, 108, 'END TIME', endTimeLabel, false) +
          '<rect class="dt-time-result-title-bg" x="127" y="710" width="186" height="43" rx="21.5"/><text class="dt-time-result-title" x="220" y="739" text-anchor="middle" font-size="19" style="font-size:19px!important">TIME DIFFERENCE</text>' +
          '<rect class="dt-time-result-shell" x="30" y="739" width="380" height="121" rx="60"/><path class="dt-time-result-glint" d="M112 745H328"/><rect class="dt-time-result-pill" x="52" y="768" width="336" height="73" rx="36.5"/>' +
          '<path class="dt-time-hourglass" d="M80 784h30M80 825h30M84 785c0 13 4 14 11 20 7-6 11-7 11-20m-22 40c0-13 4-14 11-20 7 6 11 7 11 20"/>' +
          '<text class="dt-time-result-value" x="253" y="815" text-anchor="middle" font-size="' + resultFont + '" style="font-size:' + resultFont + 'px!important">' + esc(elapsedTimeLabel) + '</text>' + arcHotspot;
        c += timeJoint(startNodeX, startNodeY, 10) + timeJoint(endNodeX, endNodeY, 10);
      } else {
        c += '<path class="dt-time-arc-shadow" d="' + activeArc + '"/><path class="dt-time-arc-track" d="' + activeArc + '"/><path class="dt-time-arc-highlight" d="' + activeArc + '"/><path class="dt-time-arc-progress dt-progress" pathLength="100" d="' + activeArc + '" stroke-dasharray="' + timeArcPercent.toFixed(3) + ' 100" stroke-dashoffset="0"/>' +
          timeCard(34, 216, 300, 148, 'START TIME', startTimeLabel, true) + timeCard(866, 216, 300, 148, 'END TIME', endTimeLabel, false);
        c += circle(clockX, clockY, clockRadius, 'dt-time-bezel') + circle(clockX, clockY, clockRadius - 10, 'dt-time-bezel-inner') + circle(clockX, clockY, clockRadius - 17, 'dt-time-face', { filter: 'url(#dtTimeShadow)' }) + circle(clockX, clockY, clockRadius - 24, 'dt-time-inner-ring');
        for (var deskTick = 0; deskTick < 24; deskTick++) {
          var deskAngle = deskTick / 24 * Math.PI * 2 - Math.PI / 2;
          var deskOuter = clockRadius - 31;
          var deskInner = deskOuter - (deskTick % 6 === 0 ? 16 : deskTick % 3 === 0 ? 10 : 6);
          c += line(clockX + Math.cos(deskAngle) * deskInner, clockY + Math.sin(deskAngle) * deskInner, clockX + Math.cos(deskAngle) * deskOuter, clockY + Math.sin(deskAngle) * deskOuter, deskTick % 6 === 0 ? 'dt-time-tick dt-time-tick-major' : 'dt-time-tick');
        }
        c += '<text class="dt-time-24h" x="' + clockX + '" y="' + (clockY + 65) + '" text-anchor="middle" font-size="24">24h</text>' +
          hourHandMarkup + minuteHandMarkup + circle(clockX, clockY, 10, 'dt-time-hub') +
          '<rect class="dt-time-result-title-bg" x="410" y="400" width="380" height="52" rx="26"/><text class="dt-time-result-title" x="600" y="435" text-anchor="middle" font-size="27" style="font-size:27px!important">TIME DIFFERENCE</text>' +
          '<rect class="dt-time-result-shell" x="282" y="440" width="636" height="112" rx="56"/><path class="dt-time-result-glint" d="M404 446H796"/><rect class="dt-time-result-pill" x="306" y="462" width="588" height="72" rx="36"/>' +
          '<path class="dt-time-hourglass" d="M357 478h33M357 518h33M361 479c0 12 4 14 12 19 8-5 12-7 12-19m-24 38c0-12 4-14 12-19 8 5 12 7 12 19"/>' +
          '<text class="dt-time-result-value" x="645" y="510" text-anchor="middle" font-size="' + resultFont + '" style="font-size:' + resultFont + 'px!important">' + esc(elapsedTimeLabel) + '</text>' + arcHotspot;
        c += timeJoint(startNodeX, startNodeY, 20) + timeJoint(endNodeX, endNodeY, 20);
      }
      c += '</g>';
    } else if (kind === 'unix') {
      var unixSeconds = s && s.timestamp !== '' ? Number(s.timestamp) : NaN;
      var unixDate = Number.isFinite(unixSeconds) ? new Date(unixSeconds * 1000) : null;
      var unixDateValid = unixDate && Number.isFinite(unixDate.getTime());
      var unixMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      var unixWeekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      var padUtc = function (value) { return String(value).padStart(2, '0'); };
      var utcDateText = unixDateValid
        ? unixDate.getUTCDate() + ' ' + unixMonths[unixDate.getUTCMonth()] + ' ' + unixDate.getUTCFullYear()
        : 'Enter a valid timestamp';
      var utcWeekdayText = unixDateValid ? unixWeekdays[unixDate.getUTCDay()] : 'UTC weekday';
      var utcTimeText = unixDateValid
        ? padUtc(unixDate.getUTCHours()) + ':' + padUtc(unixDate.getUTCMinutes()) + ':' + padUtc(unixDate.getUTCSeconds()) +
          (unixDate.getUTCMilliseconds() ? '.' + String(unixDate.getUTCMilliseconds()).padStart(3, '0') : '') + ' UTC'
        : 'UTC date and time';
      var timestampText = s && s.timestamp !== '' ? String(s.timestamp).trim() : '—';
      var fitUnixSize = function (value, preferred, width) {
        return Math.max(14, Math.min(preferred, width / Math.max(1, String(value).length * .59)));
      };
      if (mobile) {
        c = rect(3, 3, 434, 514, 22, 'dt-unix-surface') +
          rect(38, 38, 364, 116, 20, 'dt-unix-input-card') +
          text(220, 70, 'UNIX EPOCH · 1970', 14, 'dt-unix-kicker') +
          text(220, 111, timestampText, fitUnixSize(timestampText, 26, 320), 'dt-unix-timestamp') +
          text(220, 137, 'SECONDS SINCE EPOCH', 14, 'dt-unix-note') +
          line(220, 154, 220, 174, 'dt-unix-connector') +
          rect(157, 174, 126, 42, 21, 'dt-unix-decode') +
          text(220, 201, 'DECODE', 15, 'dt-unix-decode-text') +
          line(220, 216, 220, 232, 'dt-unix-connector') +
          line(25, 293, 25, 443, 'dt-unix-branch') +
          line(25, 293, 44, 293, 'dt-unix-connector') +
          el('path', { d: 'M38 288 45 293 38 298', class: 'dt-unix-arrow' }) +
          line(25, 443, 44, 443, 'dt-unix-connector') +
          el('path', { d: 'M38 438 45 443 38 448', class: 'dt-unix-arrow' }) +
          line(220, 232, 25, 232, 'dt-unix-connector') +
          line(25, 232, 25, 293, 'dt-unix-connector') +
          rect(45, 241, 350, 112, 18, 'dt-unix-output-card') +
          el('rect', { x: 65, y: 262, width: 26, height: 27, rx: 4, class: 'dt-unix-icon-frame' }) +
          line(65, 270, 91, 270, 'dt-unix-icon-line') +
          line(72, 258, 72, 266, 'dt-unix-icon-line') + line(84, 258, 84, 266, 'dt-unix-icon-line') +
          circle(76, 279, 1.5, 'dt-unix-icon-dot') + circle(83, 279, 1.5, 'dt-unix-icon-dot') +
          text(107, 270, 'UTC DATE', 14, 'dt-unix-kicker', 'start') +
          text(107, 307, utcWeekdayText, fitUnixSize(utcWeekdayText, 21, 270), 'dt-unix-weekday', 'start') +
          text(107, 336, utcDateText, fitUnixSize(utcDateText, 21, 270), 'dt-unix-date', 'start') +
          rect(45, 391, 350, 112, 18, 'dt-unix-output-card') +
          circle(78, 447, 14, 'dt-unix-icon-frame') +
          line(78, 447, 78, 438, 'dt-unix-icon-line') + line(78, 447, 86, 451, 'dt-unix-icon-line') +
          text(107, 420, 'UTC TIME', 14, 'dt-unix-kicker', 'start') +
          text(107, 460, utcTimeText.replace(/ UTC$/, ''), fitUnixSize(utcTimeText.replace(/ UTC$/, ''), 26, 260), 'dt-unix-time', 'start') +
          text(107, 484, 'UTC', 15, 'dt-unix-note', 'start');
        h = 520;
      } else {
        c = rect(3, 3, 914, 354, 22, 'dt-unix-surface') +
          rect(43, 102, 295, 154, 20, 'dt-unix-input-card') +
          text(190, 139, 'UNIX EPOCH · 1970', 14, 'dt-unix-kicker') +
          text(190, 194, timestampText, fitUnixSize(timestampText, 28, 255), 'dt-unix-timestamp') +
          text(190, 229, 'SECONDS SINCE EPOCH', 12, 'dt-unix-note') +
          line(338, 180, 390, 180, 'dt-unix-connector') +
          rect(390, 157, 140, 46, 23, 'dt-unix-decode') +
          text(460, 186, 'DECODE', 16, 'dt-unix-decode-text') +
          line(530, 180, 574, 180, 'dt-unix-connector') +
          line(574, 112, 574, 248, 'dt-unix-branch') +
          line(574, 112, 612, 112, 'dt-unix-connector') + el('path', { d: 'M605 107 612 112 605 117', class: 'dt-unix-arrow' }) +
          line(574, 248, 612, 248, 'dt-unix-connector') + el('path', { d: 'M605 243 612 248 605 253', class: 'dt-unix-arrow' }) +
          rect(615, 66, 260, 100, 18, 'dt-unix-output-card') +
          el('rect', { x: 634, y: 84, width: 25, height: 26, rx: 4, class: 'dt-unix-icon-frame' }) +
          line(634, 92, 659, 92, 'dt-unix-icon-line') +
          line(641, 80, 641, 88, 'dt-unix-icon-line') + line(653, 80, 653, 88, 'dt-unix-icon-line') +
          circle(645, 101, 1.5, 'dt-unix-icon-dot') + circle(652, 101, 1.5, 'dt-unix-icon-dot') +
          text(674, 92, 'UTC DATE', 14, 'dt-unix-kicker', 'start') +
          text(674, 124, utcWeekdayText, fitUnixSize(utcWeekdayText, 18, 185), 'dt-unix-weekday', 'start') +
          text(674, 151, utcDateText, fitUnixSize(utcDateText, 18, 185), 'dt-unix-date', 'start') +
          rect(615, 198, 260, 100, 18, 'dt-unix-output-card') +
          circle(646, 248, 13, 'dt-unix-icon-frame') +
          line(646, 248, 646, 240, 'dt-unix-icon-line') + line(646, 248, 653, 252, 'dt-unix-icon-line') +
          text(674, 224, 'UTC TIME', 14, 'dt-unix-kicker', 'start') +
          text(674, 263, utcTimeText.replace(/ UTC$/, ''), fitUnixSize(utcTimeText.replace(/ UTC$/, ''), 23, 185), 'dt-unix-time', 'start') +
          text(674, 285, 'UTC', 14, 'dt-unix-note', 'start');
        h = 360;
      }
    }
    var color = kind === 'business-days' || kind === 'hours-minutes' ? '#db850f' : kind === 'date-difference' || kind === 'unix' ? '#116f9f' : '#0e9385';
    var markup = base(w, h, c, color);
    return markup;
  }

  function diagramLayout() {
    var availableWidth = 0;
    var mobile = config[2] === 'date-difference'
      ? window.innerWidth < 1240
      : config[2] === 'business-days'
        ? window.matchMedia('(max-width: 720px)').matches
        : window.matchMedia('(max-width: 900px)').matches;
    var textSize = null;
    if (config[2] === 'date-span') {
      var spanBody = panel.querySelector('.caluler-date-diagram__body');
      var spanBodyStyle = spanBody ? window.getComputedStyle(spanBody) : null;
      availableWidth = spanBody ? spanBody.clientWidth - (parseFloat(spanBodyStyle.paddingLeft) || 0) - (parseFloat(spanBodyStyle.paddingRight) || 0) : 0;
      mobile = availableWidth > 0 ? availableWidth < 520 : window.innerWidth < 560;
    }
    if (config[2] === 'time-span') {
      var timeBody = panel.querySelector('.caluler-date-diagram__body');
      var timeBodyStyle = timeBody ? window.getComputedStyle(timeBody) : null;
      availableWidth = timeBody ? timeBody.clientWidth - (parseFloat(timeBodyStyle.paddingLeft) || 0) - (parseFloat(timeBodyStyle.paddingRight) || 0) : 0;
      mobile = availableWidth > 0 ? availableWidth < 440 : window.innerWidth < 560;
    }
    if (config[2] === 'business-days' || config[2] === 'countdown') {
      var body = panel.querySelector('.caluler-date-diagram__body');
      if (body) {
        var bodyStyle = window.getComputedStyle(body);
        availableWidth = body.clientWidth - (parseFloat(bodyStyle.paddingLeft) || 0) - (parseFloat(bodyStyle.paddingRight) || 0);
      }
      if (config[2] === 'countdown') mobile = availableWidth > 0 ? availableWidth < 560 : window.innerWidth < 1240;
      var viewBoxWidth = mobile ? 440 : 920;
      textSize = availableWidth > 0 ? Math.max(14, 14 * viewBoxWidth / availableWidth) : (mobile ? 22 : 16);
    }
    return { mobile: mobile, textSize: textSize, availableWidth: availableWidth };
  }
  function render(state, animate) {
    var layout = diagramLayout();
    if (config[2] === 'business-days') lastBusinessDiagramWidth = layout.availableWidth;
    if (config[2] === 'countdown') lastCountdownDiagramWidth = layout.availableWidth;
    var view = diagram(config[2], state, layout.mobile, layout.textSize, layout.availableWidth);
    var temp = document.createElement('div');
    temp.innerHTML = view;
    var next = temp.firstElementChild;
    var shouldAnimate = animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (shouldAnimate) {
      next.setAttribute('data-animate', 'true');
    }
    if (config[2] === 'seconds' && secondsAnimationFrame) {
      window.cancelAnimationFrame(secondsAnimationFrame);
      secondsAnimationFrame = 0;
    }
    if (config[2] !== 'seconds' && shouldAnimate) {
      window.clearTimeout(animateTimer);
      animateTimer = window.setTimeout(function () {
        var liveSvg = panel.querySelector('.caluler-date-diagram__body > .caluler-date-diagram__svg');
        if (liveSvg) liveSvg.setAttribute('data-animate', 'false');
      }, 1800);
    }
    svg.replaceWith(next);
    svg = next;
    if (config[2] === 'time-span') renderTimeHands(next, animate);
    if (config[2] === 'seconds') {
      fitSecondsValueLabels(next);
      if (shouldAnimate) animateSecondsProgress(next);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { if (svg === next && next.isConnected) fitSecondsValueLabels(next); });
      }
    }
    if (config[2] === 'countdown') {
      fitCountdownSummary(svg);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { if (svg === next && next.isConnected) fitCountdownSummary(next); });
      }
    }
    if (status) status.textContent = state && !((config[2] === 'hours-minutes' || config[2] === 'seconds' || config[2] === 'unix' || config[2] === 'age') && state.isPreview) ? 'Calculated' : 'Preview';
    message.textContent = '';
    if (state) lastResult = state.result;
    attachTooltipEvents();
  }

  function readTimeHandAngles(targetSvg) {
    var hour = targetSvg.querySelector('.dt-time-hour-hand-rotor');
    var minute = targetSvg.querySelector('.dt-time-minute-hand-rotor');
    if (!hour || !minute) return null;
    return { hour: Number(hour.getAttribute('data-angle')), minute: Number(minute.getAttribute('data-angle')) };
  }

  function applyTimeHandAngles(targetSvg, angles) {
    ['hour', 'minute'].forEach(function (hand) {
      var rotor = targetSvg.querySelector('.dt-time-' + hand + '-hand-rotor');
      if (!rotor) return;
      var pivotX = Number(rotor.getAttribute('data-pivot-x'));
      var pivotY = Number(rotor.getAttribute('data-pivot-y'));
      rotor.setAttribute('transform', 'rotate(' + angles[hand] + ' ' + pivotX + ' ' + pivotY + ')');
    });
  }

  function timeHandAnglesAt(animation, timestamp) {
    var progress = Math.max(0, Math.min(1, (timestamp - animation.startedAt) / 1800));
    var low = 0, high = 1;
    for (var i = 0; i < 12; i++) {
      var t = (low + high) / 2;
      var inv = 1 - t;
      var x = 3 * inv * inv * t * .22 + 3 * inv * t * t * .36 + t * t * t;
      if (x < progress) low = t; else high = t;
    }
    var tEase = (low + high) / 2, invEase = 1 - tEase;
    var eased = 3 * invEase * invEase * tEase * .61 + 3 * invEase * tEase * tEase + tEase * tEase * tEase;
    return {
      hour: animation.from.hour + (animation.to.hour - animation.from.hour) * eased,
      minute: animation.from.minute + (animation.to.minute - animation.from.minute) * eased
    };
  }

  function scheduleTimeHandAnimation(targetSvg, animation) {
    function step(timestamp) {
      if (!targetSvg.isConnected || timeHandAnimation !== animation) return;
      var progress = (timestamp - animation.startedAt) / 1800;
      if (progress >= 1) {
        timeHandDisplayedAngles = animation.to;
        applyTimeHandAngles(targetSvg, animation.to);
        timeHandAnimation = null;
        timeHandAnimationFrame = 0;
        return;
      }
      timeHandDisplayedAngles = timeHandAnglesAt(animation, timestamp);
      applyTimeHandAngles(targetSvg, timeHandDisplayedAngles);
      timeHandAnimationFrame = window.requestAnimationFrame(step);
    }
    timeHandAnimationFrame = window.requestAnimationFrame(step);
  }

  function renderTimeHands(targetSvg, animate) {
    var target = readTimeHandAngles(targetSvg);
    if (!target) return;
    var now = performance.now();
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (timeHandAnimationFrame) window.cancelAnimationFrame(timeHandAnimationFrame);
    timeHandAnimationFrame = 0;

    if (animate && !reducedMotion) {
      var from = timeHandAnimation ? timeHandAnglesAt(timeHandAnimation, now) : timeHandDisplayedAngles || target;
      function shortestDelta(start, end) { return ((end - start + 540) % 360) - 180; }
      timeHandAnimation = {
        startedAt: now,
        from: from,
        to: {
          hour: from.hour + shortestDelta(from.hour, target.hour),
          minute: from.minute + shortestDelta(from.minute, target.minute)
        }
      };
      timeHandDisplayedAngles = from;
      applyTimeHandAngles(targetSvg, from);
      scheduleTimeHandAnimation(targetSvg, timeHandAnimation);
      return;
    }

    if (!animate && timeHandAnimation && !reducedMotion) {
      timeHandDisplayedAngles = timeHandAnglesAt(timeHandAnimation, now);
      applyTimeHandAngles(targetSvg, timeHandDisplayedAngles);
      scheduleTimeHandAnimation(targetSvg, timeHandAnimation);
      return;
    }

    timeHandAnimation = null;
    timeHandDisplayedAngles = target;
    applyTimeHandAngles(targetSvg, target);
  }

  function animateSecondsProgress(targetSvg) {
    var arcs = Array.prototype.slice.call(targetSvg.querySelectorAll('.dt-seconds-progress'));
    if (!arcs.length) return;
    var targets = arcs.map(function (arc) {
      var values = (arc.getAttribute('stroke-dasharray') || '0 390').split(/[ ,]+/).map(Number);
      return { length: values[0] || 0, gap: values[1] || 390 };
    });
    arcs.forEach(function (arc, index) {
      arc.setAttribute('stroke-dasharray', '0 ' + targets[index].gap);
    });
    var start = performance.now();
    function step(now) {
      if (!targetSvg.isConnected || svg !== targetSvg) {
        secondsAnimationFrame = 0;
        return;
      }
      var progress = Math.min(1, (now - start) / 1800);
      var eased = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      arcs.forEach(function (arc, index) {
        var target = targets[index];
        arc.setAttribute('stroke-dasharray', (target.length * eased).toFixed(2) + ' ' + target.gap);
      });
      if (progress < 1) {
        secondsAnimationFrame = window.requestAnimationFrame(step);
      } else {
        arcs.forEach(function (arc, index) {
          arc.setAttribute('stroke-dasharray', targets[index].length + ' ' + targets[index].gap);
        });
        targetSvg.setAttribute('data-animate', 'false');
        secondsAnimationFrame = 0;
      }
    }
    secondsAnimationFrame = window.requestAnimationFrame(step);
  }

  function fitSecondsValueLabels(targetSvg) {
    Array.prototype.forEach.call(targetSvg.querySelectorAll('.dt-seconds-value'), function (label) {
      var maxWidth = Number(label.getAttribute('data-fit-width')) || 96;
      var mobileValue = label.getAttribute('data-mobile') === 'true';
      var minFontSize = mobileValue ? 10 : 11;
      var baseFontSize = Number(label.getAttribute('font-size')) || 20;
      var groups = (label.textContent || '').split(',');
      var useTwoLines = groups.length >= (mobileValue ? 3 : 4);
      var measure = function (node) {
        return typeof node.getComputedTextLength === 'function'
          ? node.getComputedTextLength()
          : node.textContent.length * Number(label.getAttribute('font-size')) * .58;
      };
      var naturalWidth = measure(label);
      if (naturalWidth <= maxWidth && !useTwoLines) return;

      if (!useTwoLines) {
        var fittedSize = Math.max(minFontSize, baseFontSize * maxWidth / naturalWidth);
        label.setAttribute('font-size', fittedSize.toFixed(2));
        if (measure(label) <= maxWidth + 1) return;
      }

      if (groups.length < 2) return;
      var splitAt = Math.ceil(groups.length / 2);
      var lines = [groups.slice(0, splitAt).join(',') + ',', groups.slice(splitAt).join(',')];
      var fontSize = mobileValue ? 12 : 15;
      label.setAttribute('font-size', String(fontSize));
      while (label.firstChild) label.removeChild(label.firstChild);
      lines.forEach(function (lineText, index) {
        if (!lineText) return;
        var tspan = document.createElementNS(svgNS, 'tspan');
        tspan.setAttribute('x', label.getAttribute('x'));
        tspan.setAttribute('y', Number(label.getAttribute('y')) + (index === 0 ? -7 : 9));
        tspan.textContent = lineText;
        label.appendChild(tspan);
      });
      var longestLine = Array.prototype.reduce.call(label.querySelectorAll('tspan'), function (longest, line) {
        return Math.max(longest, measure(line));
      }, 0);
      if (longestLine > maxWidth) {
        label.setAttribute('font-size', String(Math.max(minFontSize, fontSize * maxWidth / longestLine)));
      }
    });
  }

  function fitCountdownSummary(svgElement) {
    var summary = svgElement && svgElement.querySelector('.dt-countdown-center-value');
    if (!summary) return;
    var baseSize = Number(summary.getAttribute('data-base-font-size'));
    var maxWidth = Number(summary.getAttribute('data-fit-width'));
    if (!(baseSize > 0) || !(maxWidth > 0)) return;
    summary.setAttribute('font-size', String(baseSize));
    if (typeof summary.getComputedTextLength !== 'function') return;
    var renderedWidth = summary.getComputedTextLength();
    if (Number.isFinite(renderedWidth) && renderedWidth > maxWidth) {
      summary.setAttribute('font-size', String(baseSize * maxWidth / renderedWidth));
    }
  }

  function pointInSvg(event) {
    var point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    return point.matrixTransform(svg.getScreenCTM().inverse());
  }
  function showTip(target, point) {
    var group = svg.querySelector('[data-tooltip-layer]');
    if (!group || !target || !target.dataset.tip) return;
    var vb = svg.viewBox.baseVal;
    var maxWidth = Math.max(220, vb.width - 28);
    var maxChars = Math.max(18, Math.floor((maxWidth - 28) / 7.2));
    var words = target.dataset.tip.split(/\s+/);
    var rows = [];
    var row = '';
    words.forEach(function (word) {
      var candidate = row ? row + ' ' + word : word;
      if (candidate.length > maxChars && row) { rows.push(row); row = word; }
      else row = candidate;
    });
    if (row) rows.push(row);
    var longest = rows.reduce(function (n, value) { return Math.max(n, value.length); }, 0);
    var width = Math.min(maxWidth, Math.max(188, longest * 7.2 + 30));
    var height = Math.max(42, rows.length * 17 + 14);
    var x = Math.max(width / 2 + 8, Math.min(vb.width - width / 2 - 8, point.x));
    var y = Math.max(height + 25, Math.min(vb.height - 20, point.y - 18));
    group.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
    var bubble = group.querySelector('rect');
    bubble.setAttribute('x', -width / 2);
    bubble.setAttribute('y', -height - 12);
    bubble.setAttribute('width', width);
    bubble.setAttribute('height', height);
    bubble.setAttribute('stroke', target.dataset.tipColor || '#116f9f');
    group.querySelector('.dt-tip-arrow').setAttribute('fill', target.dataset.tipColor || '#116f9f');
    var label = group.querySelector('text');
    while (label.firstChild) label.removeChild(label.firstChild);
    rows.forEach(function (value, index) {
      var tspan = document.createElementNS(svgNS, 'tspan');
      tspan.setAttribute('x', '0');
      tspan.setAttribute('y', String(-height + 10 + index * 17));
      tspan.textContent = value;
      label.appendChild(tspan);
    });
    group.setAttribute('visibility', 'visible');
  }
  function hideTip() {
    var group = svg.querySelector('[data-tooltip-layer]');
    if (group) group.setAttribute('visibility', 'hidden');
  }
  function attachTooltipEvents() {
    svg.addEventListener('pointermove', function (event) {
      var target = event.target.closest('[data-tip]');
      if (target && target.ownerSVGElement === svg) showTip(target, pointInSvg(event));
      else hideTip();
    });
    svg.addEventListener('pointerleave', hideTip);
    svg.addEventListener('click', function (event) {
      var target = event.target.closest('[data-tip]');
      if (target && target.ownerSVGElement === svg) showTip(target, pointInSvg(event));
    });
    svg.addEventListener('focusin', function (event) {
      var target = event.target.closest('[data-tip]');
      if (target) {
        var box = target.getBBox();
        showTip(target, { x: box.x + box.width / 2, y: box.y + box.height / 2 });
      }
    });
    svg.addEventListener('focusout', hideTip);
    svg.addEventListener('keydown', function (event) { if (event.key === 'Escape') hideTip(); });
  }

  function exportMarkup() {
    var source = svg.cloneNode(true);
    source.querySelectorAll('[data-tooltip-layer]').forEach(function (node) { node.remove(); });
    var exportWidth = 920;
    var exportBodyHeight = exportWidth * svg.viewBox.baseVal.height / svg.viewBox.baseVal.width;
    var exportHeaderHeight = config[2] === 'time-span' ? 76 : config[2] === 'age' || config[2] === 'date-span' ? 0 : isDateJourney ? 92 : 88;
    var exportHeight = exportBodyHeight + exportHeaderHeight;
    var exportPixelWidth = config[2] === 'age' ? 2628 : 1600;
    var dark = isDarkTheme();
    var exportSurface = config[2] === 'unix' ? (dark ? '#0b1730' : '#f8fbff') : config[2] === 'age' ? '#062630' : config[2] === 'time-span' && dark ? '#102b3a' : '#fff';
    var exportStatus = currentState && currentState.isPreview ? 'Preview' : currentState ? 'Calculated' : 'Preview';
    var exportHeader = config[2] === 'date-span'
      ? ''
      : config[2] === 'time-span'
        ? '<rect width="920" height="76" fill="' + (dark ? '#102b3a' : '#ffffff') + '"/><g fill="none" stroke="' + (dark ? '#58d9ff' : '#116f9f') + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="43" cy="34" r="15"/><path d="M43 25v10l7 5"/></g><text x="70" y="34" fill="' + (dark ? '#eaf7ff' : '#092f48') + '" font-family="Manrope,Inter,sans-serif" font-size="23" font-weight="750">24-Hour Time Arc</text><text x="70" y="56" fill="' + (dark ? '#c5dce8' : '#174e68') + '" font-family="Inter,Manrope,sans-serif" font-size="13" font-weight="500">Start and end times connected across the clock</text>'
      : isDateJourney
      ? '<rect x="0" y="0" width="920" height="' + exportHeaderHeight + '" rx="20" fill="#fff"/><path d="M0 72h920v20H0z" fill="#fff"/><g fill="none" stroke="#116f9f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="30" y="23" width="26" height="25" rx="4"/><path d="M37 19v7M49 19v7M30 31h26M37 37h4M45 37h4"/></g><text x="68" y="40" fill="#102a43" font-family="Manrope,Inter,sans-serif" font-size="24" font-weight="700">Date</text><text x="122" y="40" fill="#116f9f" font-family="Manrope,Inter,sans-serif" font-size="24" font-weight="700">Journey</text><text x="68" y="66" fill="#5b7083" font-family="Inter,Manrope,sans-serif" font-size="15">Date Difference Calculator ' + String.fromCharCode(183) + ' ' + (currentState ? 'Calculated' : 'Preview') + '</text>'
      : config[2] === 'countdown'
        ? '<rect x="0" y="0" width="920" height="' + exportHeaderHeight + '" rx="20" fill="#fff"/><text x="30" y="37" fill="#102a43" font-family="Manrope,Inter,sans-serif" font-size="23" font-weight="700">Countdown Clock</text><text x="30" y="65" fill="#5b7083" font-family="Inter,Manrope,sans-serif" font-size="14">Time remaining until your target</text>'
      : config[2] === 'age'
        ? ''
      : config[2] === 'unix'
        ? '<path d="M20 0h880q20 0 20 20v67H0V20Q0 0 20 0" fill="' + exportSurface + '" stroke="' + (dark ? '#43d7ff' : '#a9cbd9') + '" stroke-width="1"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="30" y="23" width="25" height="27" rx="5" stroke="' + (dark ? '#58d9ff' : '#116f9f') + '" stroke-width="2.2"/><rect x="40" y="18" width="25" height="27" rx="5" stroke="#a38bff" stroke-width="2.2"/><path d="M47 27h11M47 33h11M47 39h7" stroke="' + (dark ? '#58d9ff' : '#116f9f') + '" stroke-width="2"/></g><text x="78" y="38" fill="url(#expEpochTitle)" font-family="Manrope,Inter,sans-serif" font-size="23" font-weight="750">Epoch Decoder</text><text x="78" y="65" fill="' + (dark ? '#b8c9df' : '#526b7c') + '" font-family="Inter,Manrope,sans-serif" font-size="11" font-weight="650" letter-spacing="1.6">UNIX TIMESTAMP CONVERTER · ' + exportStatus.toUpperCase() + '</text>'
      : '<path d="M20 0h880q20 0 20 20v67H0V20Q0 0 20 0" fill="url(#expHead)"/><text x="30" y="37" fill="#fff" font-family="Manrope,Inter,sans-serif" font-size="23" font-weight="700">' + esc(config[0]) + '</text><text x="30" y="65" fill="#e9f5fb" font-family="Inter,Manrope,sans-serif" font-size="14">' + esc(config[1]) + ' ' + String.fromCharCode(183) + ' ' + (currentState ? 'Calculated' : 'Preview') + '</text>';
    var head = '<svg xmlns="' + svgNS + '" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + exportPixelWidth + '" height="' + Math.round(exportPixelWidth * exportHeight / exportWidth) + '" viewBox="0 0 ' + exportWidth + ' ' + exportHeight + '">' +
      '<defs><linearGradient id="expHead" x1="0" x2="1"><stop stop-color="#116f9f"/><stop offset="1" stop-color="#1686b5"/></linearGradient><linearGradient id="expEpochTitle" x1="0" x2="1"><stop stop-color="' + (dark ? '#58d9ff' : '#116f9f') + '"/><stop offset="1" stop-color="' + (dark ? '#a38bff' : '#6d52aa') + '"/></linearGradient></defs>' +
      '<rect width="920" height="' + exportHeight + '" rx="20" fill="' + exportSurface + '"/>' + exportHeader +
      '<svg x="0" y="' + exportHeaderHeight + '" width="920" height="' + exportBodyHeight + '" viewBox="' + svg.viewBox.baseVal.x + ' ' + svg.viewBox.baseVal.y + ' ' + svg.viewBox.baseVal.width + ' ' + svg.viewBox.baseVal.height + '" preserveAspectRatio="xMidYMid meet">' + source.innerHTML + '</svg></svg>';
    return head;
  }
  function downloadPng() {
    message.textContent = '';
    var serialized = exportMarkup();
    var blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var image = new Image();
    image.onload = function () {
      var canvas = document.createElement('canvas');
      canvas.width = config[2] === 'age' ? 2628 : 1600;
      canvas.height = image.naturalHeight;
      var context = canvas.getContext('2d');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob(function (png) {
        if (!png) return exportError('PNG image could not be created.');
        var anchor = document.createElement('a');
        anchor.href = URL.createObjectURL(png);
        anchor.download = filename.replace('.html', '-diagram.png');
        anchor.click();
        window.setTimeout(function () { URL.revokeObjectURL(anchor.href); }, 1000);
        message.textContent = 'PNG downloaded.';
      }, 'image/png');
    };
    image.onerror = function () { URL.revokeObjectURL(url); exportError('Diagram export failed.'); };
    image.src = url;
  }
  function printDiagram() {
    message.textContent = '';
    var printWindow = window.open('', '_blank', 'width=980,height=780');
    if (!printWindow) return exportError('Print window was blocked by the browser.');
    var data = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(exportMarkup());
    printWindow.onload = function () { printWindow.focus(); printWindow.print(); };
    printWindow.document.open();
    printWindow.document.write('<!doctype html><html><head><title>' + esc(diagramTitle) + '</title><style>html,body{margin:0;padding:20px;background:#fff}img{display:block;width:100%;height:auto}@page{size:landscape;margin:12mm}</style></head><body><img src="' + data + '" alt="' + esc(config[0]) + '"></body></html>');
    printWindow.document.close();
  }
  function exportError(messageText) {
    message.textContent = messageText;
  }
  panel.querySelector('[data-export="png"]').addEventListener('click', downloadPng);
  panel.querySelector('[data-export="print"]').addEventListener('click', printDiagram);

  function commitPending() {
    if (!pendingCalculate) return;
    pendingCalculate = false;
    var next = config[2] === 'countdown'
      ? countdownStateFromCalculation(window.calulerCountdownCalculation, false)
      : validState();
    if (!next) return;
    currentState = next;
    if (config[2] === 'countdown') next.isPreview = false;
    lastResult = next.result;
    try { sessionStorage.setItem('caluler-date-diagram:' + filename, JSON.stringify(next)); } catch (ignore) {}
    if (config[2] === 'age' && !next.isPreview) next.birthdayCheck = true;
    render(currentState, true);
  }
  var observer = new MutationObserver(commitPending);
  observer.observe(result, { childList: true, subtree: true, characterData: true });

  var calculateButton = calculator.querySelector('button.btn, input.btn, button[type="submit"]');
  function scheduleCommit() {
    pendingCalculate = true;
    window.setTimeout(commitPending, 0);
  }
  if (config[2] === 'countdown') {
    document.addEventListener('caluler:countdown-calculated', function (event) {
      var next = countdownStateFromCalculation(event.detail, false);
      if (!next) return;
      currentState = next;
      lastResult = next.result;
      try { sessionStorage.setItem('caluler-date-diagram:' + filename, JSON.stringify(next)); } catch (ignore) {}
      render(currentState, true);
    });
  } else {
    if (calculateButton) calculateButton.addEventListener('click', scheduleCommit);
    calculator.querySelectorAll('input,select').forEach(function (input) {
      input.addEventListener('keydown', function (event) { if (event.key === 'Enter') scheduleCommit(); });
    });
  }
  try {
    var saved = JSON.parse(sessionStorage.getItem('caluler-date-diagram:' + filename) || 'null');
    if (config[2] !== 'countdown' && saved && saved.inputs && saved.result &&
        (config[2] !== 'age' || !values().dob || saved.inputs.dob === values().dob)) {
      currentState = saved;
      lastResult = saved.result;
    }
  } catch (ignore) {}
  if (config[2] === 'age' && values().dob) {
    var initialBirthRaw = values().dob;
    var originalAgeResultNodes = Array.prototype.slice.call(result.childNodes);
    var initialAgeState = null;
    try {
      if (typeof window.calculateAge === 'function') {
        window.calculateAge();
        var calculatedPreview = validState();
        if (calculatedPreview && calculatedPreview.inputs.dob === initialBirthRaw) {
          calculatedPreview.isPreview = true;
          initialAgeState = calculatedPreview;
        }
      }
    } catch (ignore) {
      initialAgeState = null;
    } finally {
      result.replaceChildren.apply(result, originalAgeResultNodes);
    }
    if (initialAgeState) currentState = initialAgeState;
  }
  if (config[2] === 'hours-minutes' && !currentState) {
    var initialHoursMinutes = values();
    var initialHoursNumber = Number(initialHoursMinutes.hours);
    var initialMinutesNumber = Number(initialHoursMinutes.minutes);
    if (Number.isFinite(initialHoursNumber) && initialHoursNumber >= 0 &&
        Number.isFinite(initialMinutesNumber) && initialMinutesNumber >= 0) {
      currentState = { inputs: initialHoursMinutes, result: '', isPreview: true };
    }
  }
  if (config[2] === 'seconds' && !currentState) {
    var initialSeconds = values();
    var initialSecondsNumber = initialSeconds.seconds === '' ? NaN : Number(initialSeconds.seconds);
    if (Number.isFinite(initialSecondsNumber) && initialSecondsNumber >= 0) {
      currentState = { inputs: initialSeconds, result: '', isPreview: true };
    }
  }
  if (config[2] === 'unix') {
    var initialUnix = values();
    var initialUnixSeconds = initialUnix.timestamp === '' ? NaN : Number(initialUnix.timestamp);
    if (Number.isFinite(initialUnixSeconds) && Number.isFinite(new Date(initialUnixSeconds * 1000).getTime())) {
      currentState = { inputs: initialUnix, result: '', isPreview: true };
    }
  }
  if (config[2] === 'countdown') {
    var initialTarget = values().target;
    if (initialTarget) {
      var originalResultNodes = Array.prototype.slice.call(result.childNodes);
      var initialCountdownState = null;
      try {
        if (typeof window.calculate === 'function') {
          var initialCalculation = window.calculate();
          if (initialCalculation && initialCalculation.inputs && initialCalculation.inputs.target === initialTarget) {
            initialCountdownState = countdownStateFromCalculation(initialCalculation, true);
          }
        }
      } catch (ignore) {
        initialCountdownState = null;
      } finally {
        result.replaceChildren.apply(result, originalResultNodes);
      }
      currentState = initialCountdownState;
    }
  }
  render(currentState, false);
  if (config[2] === 'business-days' && window.ResizeObserver) {
    var businessDiagramBody = panel.querySelector('.caluler-date-diagram__body');
    if (businessDiagramBody) {
      var businessDiagramResizeObserver = new ResizeObserver(function () {
        var availableWidth = diagramLayout().availableWidth;
        if (availableWidth > 0 && Math.abs(availableWidth - lastBusinessDiagramWidth) > 1) {
          render(currentState, false);
        }
      });
      businessDiagramResizeObserver.observe(businessDiagramBody);
    }
  }
  if (config[2] === 'countdown' && window.ResizeObserver) {
    var countdownDiagramBody = panel.querySelector('.caluler-date-diagram__body');
    if (countdownDiagramBody) {
      var countdownDiagramResizeObserver = new ResizeObserver(function () {
        var availableWidth = diagramLayout().availableWidth;
        if (availableWidth > 0 && Math.abs(availableWidth - lastCountdownDiagramWidth) > 1) {
          render(currentState, false);
        }
      });
      countdownDiagramResizeObserver.observe(countdownDiagramBody);
    }
  }
  var themeObserver = new MutationObserver(function () { render(currentState, false); });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  var diagramResizeTimer = 0;
  window.addEventListener('resize', function () {
    if (config[2] === 'business-days') {
      window.clearTimeout(diagramResizeTimer);
      diagramResizeTimer = window.setTimeout(function () { render(currentState, false); }, 80);
      return;
    }
    var isMobile = config[2] === 'date-difference'
      ? window.innerWidth < 1240
      : config[2] === 'countdown' || config[2] === 'date-span' || config[2] === 'time-span'
        ? diagramLayout().mobile
        : window.matchMedia('(max-width: 900px)').matches;
    var renderedMobile = svg.viewBox.baseVal.width < 500;
    if (isMobile !== renderedMobile) render(currentState, false);
  }, { passive: true });
})();
