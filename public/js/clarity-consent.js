/**
 * Tech Palm Beaches — analytics consent + Microsoft Clarity loader.
 * Clarity project ID lives in CLARITY_PROJECT_ID below (single source of truth).
 * Script loads only after Accept. Choice is stored in localStorage.
 */
(function () {
  'use strict';

  var CLARITY_PROJECT_ID = 'zrfhj2splw';
  var STORAGE_KEY = 'tpb-analytics-consent';
  var ACCEPTED = 'accepted';
  var DECLINED = 'declined';

  function readConsent() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function writeConsent(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch (e) { /* private mode / blocked storage */ }
  }

  function clearConsent() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) { /* ignore */ }
  }

  function prefersOptOut() {
    try {
      if (navigator.globalPrivacyControl === true) return true;
      var dnt = navigator.doNotTrack || window.doNotTrack || navigator.msDoNotTrack;
      if (dnt === '1' || dnt === 'yes') return true;
    } catch (e) { /* ignore */ }
    return false;
  }

  function ensureClarityStub() {
    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
  }

  function signalConsentGranted() {
    ensureClarityStub();
    // Consent API v2 only — the legacy boolean consent signal grants both
    // storages and would override ad_Storage: 'denied'.
    window.clarity('consentv2', {
      ad_Storage: 'denied',
      analytics_Storage: 'granted'
    });
  }

  function loadClarity() {
    if (document.getElementById('tpb-clarity-script')) return;
    ensureClarityStub();
    signalConsentGranted();
    var s = document.createElement('script');
    s.id = 'tpb-clarity-script';
    s.async = true;
    s.src = 'https://www.clarity.ms/tag/' + encodeURIComponent(CLARITY_PROJECT_ID);
    document.head.appendChild(s);
  }

  function removeBanner() {
    var el = document.getElementById('tpb-consent-banner');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function injectStyles() {
    if (document.getElementById('tpb-consent-styles')) return;
    var css = document.createElement('style');
    css.id = 'tpb-consent-styles';
    // Hardcoded light-on-dark text colors so contrast stays strong on every page
    // theme (including .section--sand light sections). Do not use theme text tokens.
    css.textContent = [
      '#tpb-consent-banner{position:fixed;z-index:10000;left:0;right:0;bottom:0;',
      'padding:1rem clamp(1rem,4vw,1.5rem);',
      'padding-bottom:calc(1rem + env(safe-area-inset-bottom,0px));',
      'background:#0d1a1d;color:#d5e4e1;',
      'border-top:1px solid rgba(255,255,255,.13);',
      'box-shadow:0 -12px 40px -20px rgba(0,0,0,.55);',
      'font-family:var(--font-body,Instrument Sans,system-ui,sans-serif);',
      'animation:tpb-consent-in .35s cubic-bezier(.22,.61,.36,1)}',
      '@keyframes tpb-consent-in{from{transform:translateY(100%);opacity:0}',
      'to{transform:translateY(0);opacity:1}}',
      '#tpb-consent-banner .tpb-consent-inner{max-width:1180px;margin:0 auto;',
      'display:flex;flex-wrap:wrap;align-items:center;gap:1rem 1.25rem}',
      '#tpb-consent-banner .tpb-consent-copy{flex:1 1 18rem;min-width:0}',
      '#tpb-consent-banner .tpb-consent-title{margin:0 0 .35rem;',
      'font-family:var(--font-display,Bricolage Grotesque,system-ui,sans-serif);',
      'font-weight:600;font-size:.95rem;letter-spacing:-.01em;color:#ffffff}',
      '#tpb-consent-banner .tpb-consent-text{margin:0;font-size:.875rem;line-height:1.55;',
      'color:#d5e4e1}',
      '#tpb-consent-banner .tpb-consent-text a{color:#ffffff;text-decoration-color:rgba(61,220,151,.7)}',
      '#tpb-consent-banner .tpb-consent-text a:hover{text-decoration-color:#3ddc97}',
      '#tpb-consent-banner .tpb-consent-actions{display:flex;flex-wrap:wrap;gap:.65rem}',
      '#tpb-consent-banner .tpb-consent-btn{appearance:none;cursor:pointer;',
      'font-family:var(--font-display,Bricolage Grotesque,system-ui,sans-serif);',
      'font-weight:600;font-size:.875rem;padding:.7rem 1.25rem;border-radius:100px;',
      'border:1.5px solid transparent;transition:transform .25s,background .2s,border-color .2s}',
      '#tpb-consent-banner .tpb-consent-btn:hover{transform:translateY(-1px)}',
      '#tpb-consent-banner .tpb-consent-btn:focus-visible{outline:3px solid #3ddc97;',
      'outline-offset:3px}',
      '#tpb-consent-banner .tpb-consent-accept{background:#3ddc97;color:#081113}',
      '#tpb-consent-banner .tpb-consent-accept:hover{background:#5fe6ad}',
      '#tpb-consent-banner .tpb-consent-decline{background:transparent;color:#ffffff;',
      'border-color:rgba(255,255,255,.35)}',
      '#tpb-consent-banner .tpb-consent-decline:hover{border-color:#ffffff}',
      '@media (prefers-reduced-motion:reduce){#tpb-consent-banner{animation:none}}'
    ].join('');
    document.head.appendChild(css);
  }

  function showBanner() {
    if (document.getElementById('tpb-consent-banner')) return;
    injectStyles();

    var banner = document.createElement('div');
    banner.id = 'tpb-consent-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-modal', 'false');
    banner.setAttribute('aria-labelledby', 'tpb-consent-title');
    banner.setAttribute('aria-describedby', 'tpb-consent-desc');

    banner.innerHTML =
      '<div class="tpb-consent-inner">' +
        '<div class="tpb-consent-copy">' +
          '<p class="tpb-consent-title" id="tpb-consent-title">Help us improve this site</p>' +
          '<p class="tpb-consent-text" id="tpb-consent-desc">' +
            'We use Microsoft Clarity for anonymous session analytics (heatmaps and replays). ' +
            'Form field values are masked. Accept to enable; Decline keeps Clarity off. ' +
            '<a href="/privacy/">Learn more</a>' +
          '</p>' +
        '</div>' +
        '<div class="tpb-consent-actions">' +
          '<button type="button" class="tpb-consent-btn tpb-consent-decline" data-tpb-consent="decline">Decline</button>' +
          '<button type="button" class="tpb-consent-btn tpb-consent-accept" data-tpb-consent="accept">Accept</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(banner);

    banner.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-tpb-consent]');
      if (!btn) return;
      var choice = btn.getAttribute('data-tpb-consent');
      if (choice === 'accept') {
        writeConsent(ACCEPTED);
        removeBanner();
        loadClarity();
      } else if (choice === 'decline') {
        writeConsent(DECLINED);
        removeBanner();
      }
    });

    var acceptBtn = banner.querySelector('.tpb-consent-accept');
    if (acceptBtn) acceptBtn.focus();
  }

  function init() {
    var stored = readConsent();

    // Global Privacy Control / Do Not Track: never load Clarity while active.
    if (prefersOptOut()) {
      if (stored !== ACCEPTED) writeConsent(DECLINED);
      removeBanner();
      return;
    }

    if (stored === ACCEPTED) {
      loadClarity();
      return;
    }
    if (stored === DECLINED) return;

    showBanner();
  }

  function resetConsent() {
    clearConsent();
    var tag = document.getElementById('tpb-clarity-script');
    if (tag && tag.parentNode) tag.parentNode.removeChild(tag);
    removeBanner();
    if (prefersOptOut()) {
      writeConsent(DECLINED);
      return;
    }
    showBanner();
  }

  document.addEventListener('click', function (e) {
    var resetBtn = e.target.closest('[data-tpb-consent-reset]');
    if (!resetBtn) return;
    e.preventDefault();
    resetConsent();
  });

  window.tpbResetAnalyticsConsent = resetConsent;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
