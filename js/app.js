/* ============================================================
   وكالة الوسيط أون لاين — محرك النسخة الاحترافية (Pro ES5)
   - Live staffId Sync (Zero stale copied phone numbers!)
   - Master Section Visibility Switches + Per-Item enabled Toggles
   - Hero Custom Buttons Builder Renderer
   - Legacy Browser Safe (Android 6+ / iOS 11+ / FB & IG In-App Detect)
   ============================================================ */
(function () {
  'use strict';

  var PREVIEW_STORAGE_KEY = 'alwaseet_preview_data';
  var appData = null;
  var activeCategory = 'الكل';
  var searchQuery = '';
  var activeProfession = null;
  var quizState = { index: 0, score: 0, answered: false };

  var ICONS = {
    car: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14M5 17a2 2 0 0 1-2-2v-3l2.2-5A2 2 0 0 1 7 6h10a2 2 0 0 1 1.8 1l2.2 5v3a2 2 0 0 1-2 2"/><circle cx="7.5" cy="17.5" r="2"/><circle cx="16.5" cy="17.5" r="2"/></svg>',
    motorcycle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="17.5" r="3"/><circle cx="18.5" cy="17.5" r="3"/><path d="M15 6h3l2 5-3 2"/><path d="M5.5 17.5L9 11h5l2 6.5"/><path d="M9 11l-1.5-3H5"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="5" width="14" height="11" rx="1"/><path d="M15 9h4l3 3v4h-7V9z"/><circle cx="5.5" cy="18" r="2"/><circle cx="18.5" cy="18" r="2"/></svg>',
    trailer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="6" width="13" height="9" rx="1"/><path d="M14 10h4l3 2.5V15h-7v-5z"/><circle cx="4.5" cy="17.5" r="1.8"/><circle cx="9.5" cy="17.5" r="1.8"/><circle cx="18.5" cy="17.5" r="1.8"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
    shelf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="9"/><line x1="15" y1="9" x2="15" y2="15"/><line x1="11" y1="15" x2="11" y2="21"/></svg>',
    store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1-5h16l1 5"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/></svg>',
    flower: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="2.5"/><path d="M12 7.5C12 4.5 14.5 3 16 5c1.5 2-.5 4.5-2.5 4.5"/><path d="M12 7.5C12 4.5 9.5 3 8 5c-1.5 2 .5 4.5 2.5 4.5"/><path d="M12 12.5V21"/><path d="M12 17c-2.5 0-4-1.5-4-3.5"/><path d="M12 16c2.5 0 4-1.5 4-3.5"/></svg>',
    scissors: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>',
    certificate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="5"/><path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12"/></svg>',
    passport: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="10" r="3"/><line x1="8" y1="17" x2="16" y2="17"/></svg>',
    plane: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>',
    kaaba: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="1"/><line x1="4" y1="10" x2="20" y2="10"/><rect x="10" y="13" width="4" height="7"/></svg>',
    filecheck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><polyline points="9 15 11 17 15 13"/></svg>',
    briefcase: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    quiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>',
    chevron: '<svg class="faq-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.03 2C6.5 2 2 6.48 2 12c0 1.97.57 3.81 1.56 5.36L2 22l4.8-1.52A9.96 9.96 0 0 0 12.03 22C17.56 22 22 17.52 22 12S17.56 2 12.03 2zm5.79 14.12c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5.01-4.38-5.16-4.58-.15-.2-1.23-1.64-1.23-3.13s.78-2.22 1.06-2.52c.28-.3.61-.38.81-.38.2 0 .41.01.59.01.19.01.44-.07.69.53.25.61.86 2.11.94 2.26.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.31.31-.13.61.18.3.79 1.31 1.7 2.12 1.17 1.04 2.16 1.36 2.46 1.51.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.41-.25.69-.15.28.1 1.78.84 2.08.99.3.15.51.23.58.35.08.13.08.74-.16 1.42z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
    telegram: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.9 4.6L18.6 20c-.25 1.1-.9 1.37-1.82.85l-5.04-3.72-2.43 2.34c-.27.27-.5.5-1.02.5l.36-5.14 9.36-8.46c.4-.36-.09-.56-.63-.2L5.8 13.45 1.03 11.96c-1.04-.32-1.06-1.04.22-1.54L20.1 3.16c.86-.32 1.62.2 1.8 1.44z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>'
  };

  function getIcon(name) {
    return ICONS[name] || ICONS.certificate;
  }

  function hasClass(el, cls) {
    if (!el || !el.className || typeof el.className !== 'string') return false;
    return (' ' + el.className + ' ').indexOf(' ' + cls + ' ') !== -1;
  }

  function addClass(el, cls) {
    if (el && !hasClass(el, cls)) {
      el.className = (el.className ? el.className + ' ' : '') + cls;
    }
  }

  function removeClass(el, cls) {
    if (!el || !el.className) return;
    el.className = (' ' + el.className + ' ').replace(' ' + cls + ' ', ' ').trim();
  }

  function findAncestorByClass(el, cls) {
    var curr = el;
    while (curr && curr !== document) {
      if (hasClass(curr, cls)) return curr;
      curr = curr.parentNode;
    }
    return null;
  }

  function isEnabled(obj) {
    return !obj || obj.enabled !== false;
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeArabic(text) {
    if (!text) return '';
    return String(text)
      .toLowerCase()
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/[\u064B-\u065F]/g, '')
      .trim();
  }

  function cleanDigits(num) {
    return String(num || '').replace(/[^0-9]/g, '');
  }

  function buildWhatsAppUrl(phoneDigits, message) {
    var digits = cleanDigits(phoneDigits);
    var base = digits ? ('https://wa.me/' + digits) : 'https://wa.me/';
    if (!message) return base;
    return base + '?text=' + encodeURIComponent(message);
  }

  function buildShareGuideUrl(prof) {
    var pageUrl = window.location.href.split('#')[0];
    var agency = (appData && appData.site && appData.site.shortName) || 'وكالة الوسيط أون لاين';
    var msg = 'دليل مراجعة اختبار الفحص المهني المجاني لمهنة (' + prof.title + ') من ' + agency + ':\n' + pageUrl + '#professions';
    return 'https://wa.me/?text=' + encodeURIComponent(msg);
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function setText(id, val) {
    var el = byId(id);
    if (el && val !== undefined && val !== null) {
      el.textContent = val;
    }
  }

  function detectInAppBrowser() {
    try {
      var ua = navigator.userAgent || navigator.vendor || window.opera || '';
      var isFbOrIg = /FBAN|FBAV|FB_IAB|FBIOS|Instagram/i.test(ua);
      var forceTest = window.location.search.indexOf('inapp=1') !== -1;
      if (isFbOrIg || forceTest) {
        var banner = byId('inAppBanner');
        if (banner) banner.className = 'inapp-banner active';
      }
    } catch (e) {}
  }

  /* ============================================================
     LIVE staffId Synchronization (Zero Stale Numbers!)
     Always resolves staff name, photo & WhatsApp directly from appData.team
     ============================================================ */
  function findStaffLive(staffId) {
    var team = (appData && appData.team) || [];
    for (var i = 0; i < team.length; i++) {
      if (team[i].id === staffId) return team[i];
    }
    return null;
  }

  function getActiveTeam() {
    var team = (appData && appData.team) || [];
    var active = [];
    for (var i = 0; i < team.length; i++) {
      if (isEnabled(team[i])) active.push(team[i]);
    }
    return active;
  }

  function resolveProfessionContactLive(prof) {
    if (prof.useCustomPhone && cleanDigits(prof.customWhatsapp)) {
      return {
        name: prof.customName || 'المختص المسؤول',
        whatsapp: cleanDigits(prof.customWhatsapp),
        photo: ''
      };
    }
    var staff = prof.staffId ? findStaffLive(prof.staffId) : null;
    if (staff) {
      return {
        name: staff.name || 'المختص المسؤول',
        whatsapp: cleanDigits(staff.whatsapp),
        photo: staff.photo || ''
      };
    }
    return {
      name: 'المختص المسؤول',
      whatsapp: cleanDigits(appData && appData.site && appData.site.defaultBookingWhatsApp),
      photo: ''
    };
  }

  function resolveServiceTargetLive(srv) {
    var linkType = srv.linkType || 'staff';
    if (linkType === 'url') {
      return {
        mode: 'url',
        href: srv.customUrl || '#',
        staffList: [],
        ctaLabel: 'عرض الخدمة'
      };
    }
    if (linkType === 'whatsapp') {
      var msgDirect = srv.whatsappText || ('مرحباً، أرغب في الاستفسار عن خدمة: ' + srv.title);
      return {
        mode: 'whatsapp',
        href: buildWhatsAppUrl(srv.customWhatsapp || (appData && appData.site && appData.site.defaultBookingWhatsApp), msgDirect),
        staffList: [],
        ctaLabel: 'تواصل فوري'
      };
    }
    // Multi-staff support: staffIds[] with backwards compatibility for staffId
    var ids = [];
    if (srv.staffIds && srv.staffIds.length) {
      ids = srv.staffIds;
    } else if (srv.staffId) {
      ids = [srv.staffId];
    }
    var resolvedList = [];
    for (var i = 0; i < ids.length; i++) {
      var st = findStaffLive(ids[i]);
      if (st && isEnabled(st)) resolvedList.push(st);
    }
    var fallbackPhone = cleanDigits(appData && appData.site && appData.site.defaultBookingWhatsApp);
    var fallbackMsg = srv.whatsappText || ('مرحباً، أرغب في الاستفسار عن خدمة: ' + srv.title);
    return {
      mode: 'staff',
      href: buildWhatsAppUrl(fallbackPhone, fallbackMsg),
      staffList: resolvedList,
      ctaLabel: 'تواصل فوري'
    };
  }

  function resolveHeroButtonLive(btn) {
    var t = btn.targetType || 'staff';
    if (t === 'modal') {
      return { isModal: true, href: '#booking' };
    }
    if (t === 'url') {
      return { isModal: false, href: btn.customUrl || '#' };
    }
    if (t === 'whatsapp') {
      return {
        isModal: false,
        href: buildWhatsAppUrl(btn.customWhatsapp, btn.whatsappText || ('مرحباً، أرغب في الاستفسار عن: ' + btn.label))
      };
    }
    // Live staffId lookup
    var staff = btn.staffId ? findStaffLive(btn.staffId) : null;
    var phone = staff ? cleanDigits(staff.whatsapp) : cleanDigits(appData && appData.site && appData.site.defaultBookingWhatsApp);
    var msg = btn.whatsappText || ('مرحباً ' + (staff ? staff.name : '') + '، أرغب في الاستفسار عن: ' + btn.label);
    return {
      isModal: false,
      href: buildWhatsAppUrl(phone, msg)
    };
  }

  /* ============================================================
     Data Loader (Zero-Server Hybrid Data Pattern — Silent Fallback)
     ============================================================ */
  function readLocalDraft() {
    try {
      var cached = window.localStorage.getItem(PREVIEW_STORAGE_KEY);
      if (cached) return JSON.parse(cached);
    } catch (e) {}
    return null;
  }

  function cloneFallbackData() {
    if (window.ALWASEET_DEFAULT_DATA) {
      try {
        return JSON.parse(JSON.stringify(window.ALWASEET_DEFAULT_DATA));
      } catch (e) {
        return window.ALWASEET_DEFAULT_DATA;
      }
    }
    return null;
  }

  function applySilentFallback(showBanner) {
    var localDraft = readLocalDraft();
    if (localDraft) {
      appData = localDraft;
      if (showBanner) {
        var banner = byId('previewBanner');
        if (banner) banner.className = 'preview-banner active';
      }
      renderAll();
      return true;
    }
    var defData = cloneFallbackData();
    if (defData) {
      appData = defData;
      renderAll();
      return true;
    }
    showLoadError();
    return false;
  }

  function loadData() {
    var isPreview = window.location.search.indexOf('preview=1') !== -1;
    var isFileProtocol = window.location.protocol === 'file:';

    if (isPreview) {
      var draft = readLocalDraft();
      if (draft) {
        appData = draft;
        var banner = byId('previewBanner');
        if (banner) banner.className = 'preview-banner active';
        renderAll();
        return;
      }
    }

    // Offline / local file:/// mode: skip XHR completely, prefer saved local edits then default-data.js
    if (isFileProtocol) {
      applySilentFallback(isPreview);
      return;
    }

    // Online http/https mode: fetch live data.json with cache-buster, silent fallback on any error
    try {
      var xhr = new XMLHttpRequest();
      var handled = false;
      xhr.open('GET', 'data.json?v=' + new Date().getTime(), true);
      xhr.onreadystatechange = function () {
        if (xhr.readyState === 4 && !handled) {
          handled = true;
          if (xhr.status >= 200 && xhr.status < 300 && xhr.responseText) {
            try {
              appData = JSON.parse(xhr.responseText);
              renderAll();
              return;
            } catch (err) {}
          }
          applySilentFallback(false);
        }
      };
      xhr.onerror = function () {
        if (!handled) {
          handled = true;
          applySilentFallback(false);
        }
      };
      xhr.send();
    } catch (ex) {
      applySilentFallback(false);
    }
  }

  function showLoadError() {
    var grid = byId('professionsGrid');
    if (grid) {
      grid.innerHTML = '<div class="empty-state">تعذّر تحميل ملف البيانات <code>data.json</code>. يرجى تشغيل الموقع عبر خادم محلي أو رفعه على GitHub Pages.</div>';
    }
  }

  /* ============================================================
     Master Section Visibility Controller
     ============================================================ */

  /* ============================================================
     Live Theme & Gradient Applier (from site.theme in data.json)
     ============================================================ */
  function applyTheme(theme) {
    if (!theme) return;
    var root = document.documentElement;
    if (!root || !root.style || !root.style.setProperty) return;
    var angle = (theme.gradientAngle !== undefined && theme.gradientAngle !== null) ? (String(theme.gradientAngle) + 'deg') : '135deg';
    var hStart = theme.heroStart || '#041F18';
    var hMid = theme.heroMid || '#063B2D';
    var hEnd = theme.heroEnd || '#0C5E49';
    var pStart = theme.primaryStart || '#047857';
    var pEnd = theme.primaryEnd || '#0F766E';
    var accent = theme.accentColor || '#10B981';
    var pageBg = theme.pageBg || '#F4F9F7';
    var cardBg = theme.cardBg || '#FFFFFF';

    root.style.setProperty('--grad-angle', angle);
    root.style.setProperty('--hero-start', hStart);
    root.style.setProperty('--hero-mid', hMid);
    root.style.setProperty('--hero-end', hEnd);
    root.style.setProperty('--primary-start', pStart);
    root.style.setProperty('--primary-end', pEnd);
    root.style.setProperty('--accent', accent);
    root.style.setProperty('--bg', pageBg);
    root.style.setProperty('--card-bg', cardBg);
    root.style.setProperty('--hero-grad', 'linear-gradient(' + angle + ', ' + hStart + ' 0%, ' + hMid + ' 50%, ' + hEnd + ' 100%)');
    root.style.setProperty('--btn-primary-grad', 'linear-gradient(' + angle + ', ' + pStart + ' 0%, ' + accent + ' 52%, ' + pEnd + ' 100%)');
    root.style.setProperty('--btn-navy-grad', 'linear-gradient(' + angle + ', ' + hStart + ' 0%, ' + hEnd + ' 100%)');
  }

  function applySectionVisibility() {
    var vis = (appData.site && appData.site.visibility) || {};
    var showProf = vis.professions !== false;
    var showServ = vis.services !== false;

    function toggleEl(id, show) {
      var el = byId(id);
      if (!el) return;
      if (show) removeClass(el, 'is-hidden');
      else addClass(el, 'is-hidden');
    }

    toggleEl('professions', showProf);
    toggleEl('services', showServ);
    toggleEl('workspace', showProf || showServ);

    var layout = byId('workspaceLayout');
    if (layout) {
      if (!showProf || !showServ) addClass(layout, 'single-col');
      else removeClass(layout, 'single-col');
    }

    toggleEl('checklist', vis.checklist === true);
    toggleEl('about', vis.about !== false);
    toggleEl('team', vis.team !== false);
    toggleEl('testimonials', vis.testimonials !== false);
    toggleEl('faq', vis.faqs !== false);
    toggleEl('channels', vis.channels !== false);

    // Sync nav links with visibility
    var navItems = document.querySelectorAll('[data-nav-sec]');
    for (var i = 0; i < navItems.length; i++) {
      var key = navItems[i].getAttribute('data-nav-sec');
      var isShown = (key === 'checklist') ? (vis.checklist === true) : (vis[key] !== false);
      if (isShown) removeClass(navItems[i], 'is-hidden');
      else addClass(navItems[i], 'is-hidden');
    }
  }

  function renderAll() {
    if (!appData) return;
    var site = appData.site || {};
    var sections = site.sections || {};

    document.title = (site.shortName || 'وكالة الوسيط أون لاين') + ' | منصة الفحص المهني وخدمات السفر';
    setText('heroBadge', site.heroBadge);
    setText('heroTitle', site.heroTitle);
    setText('heroSubtitle', site.heroSubtitle);
    setText('professionsTitle', sections.professionsTitle);
    setText('professionsSubtitle', sections.professionsSubtitle);
    setText('servicesTitle', sections.servicesTitle);
    setText('servicesSubtitle', sections.servicesSubtitle);
    setText('checklistTitle', sections.checklistTitle);
    setText('checklistSubtitle', sections.checklistSubtitle);
    setText('aboutBadge', site.aboutBadge);
    setText('aboutTitle', site.aboutTitle);
    setText('aboutText', site.aboutText);
    setText('teamTitle', sections.teamTitle);
    setText('teamSubtitle', sections.teamSubtitle);
    setText('testimonialsTitle', sections.testimonialsTitle);
    setText('testimonialsSubtitle', sections.testimonialsSubtitle);
    setText('faqTitle', sections.faqTitle);
    setText('faqSubtitle', sections.faqSubtitle);
    setText('channelsTitle', sections.channelsTitle);
    setText('channelsSubtitle', sections.channelsSubtitle);
    setText('footerAbout', site.footerAbout);
    setText('footerDisclaimer', site.disclaimer);
    setText('footerAgencyName', site.agencyName);
    setText('bookingModalTitle', site.bookingModalTitle || 'اختر المختص المناسب');
    setText('bookingModalSubtitle', site.bookingModalSubtitle || 'تواصل فوري مع القسم المختص لإنجاز معاملتك');

    var yearEl = byId('currentYear');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    if (site.logo) {
      var hLogo = byId('headerLogo');
      var fLogo = byId('footerLogo');
      if (hLogo) hLogo.src = site.logo;
      if (fLogo) fLogo.src = site.logo;
    }

    applyTheme(site.theme);
    applySectionVisibility();
    renderAddress(site.address);
    renderAnnouncement();
    renderHeroButtons();
    renderTrustBar();
    renderCategories();
    renderProfessions();
    renderServices();
    renderChecklist();
    renderTeam();
    renderTestimonials();
    renderFaqs();
    renderChannels();
  }

  function renderAddress(address) {
    var addr = address || '';
    var aboutBox = byId('aboutAddressBox');
    var footerLine = byId('footerAddressLine');
    if (!addr) {
      if (aboutBox) aboutBox.style.display = 'none';
      if (footerLine) footerLine.style.display = 'none';
      return;
    }
    var mapsUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(addr);
    if (aboutBox) {
      aboutBox.style.display = 'flex';
      aboutBox.innerHTML =
        '<div class="address-box-text">' + ICONS.pin + '<span>' + escapeHtml(addr) + '</span></div>' +
        '<a class="btn btn-soft-teal btn-sm" href="' + escapeHtml(mapsUrl) + '" target="_blank" rel="noopener noreferrer">' + ICONS.external + '<span>الموقع على الخريطة</span></a>';
    }
    if (footerLine) {
      footerLine.style.display = 'flex';
      footerLine.innerHTML = ICONS.pin + '<span>' + escapeHtml(addr) + '</span>';
    }
  }

  function renderAnnouncement() {
    var bar = byId('announcementBar');
    if (!bar) return;
    var vis = (appData.site && appData.site.visibility) || {};
    var ann = (appData.site && appData.site.announcement) || {};
    if (vis.announcement !== false && ann.enabled && ann.text) {
      bar.className = 'announcement-bar active';
      setText('announcementText', ann.text);
      var linkEl = byId('announcementLink');
      if (linkEl) {
        if (ann.linkText) {
          linkEl.style.display = 'inline';
          linkEl.textContent = ann.linkText;
          linkEl.href = ann.linkUrl || '#professions';
          linkEl.onclick = function (e) {
            if (ann.linkUrl === '#booking') {
              e.preventDefault();
              handleMainBookingClick();
            }
          };
        } else {
          linkEl.style.display = 'none';
        }
      }
    } else {
      bar.className = 'announcement-bar';
    }
  }

  function renderHeroButtons() {
    var wrap = byId('heroButtonsContainer');
    if (!wrap) return;
    var list = appData.heroButtons || [];
    var html = '';

    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      if (!isEnabled(b)) continue;
      var styleCls = 'btn-emerald';
      if (b.style === 'gold') styleCls = 'btn-emerald';
      else if (b.style === 'outline-emerald') styleCls = 'btn-outline-emerald';
      if (b.style === 'teal') styleCls = 'btn-teal';
      else if (b.style === 'navy') styleCls = 'btn-navy';
      else if (b.style === 'outline-gold') styleCls = 'btn-outline-gold';

      var target = resolveHeroButtonLive(b);
      if (target.isModal) {
        html += '<button type="button" class="btn ' + styleCls + ' hero-modal-trigger">' + ICONS.chat + '<span>' + escapeHtml(b.label) + '</span></button>';
      } else {
        html += '<a class="btn ' + styleCls + '" href="' + escapeHtml(target.href) + '" target="_blank" rel="noopener noreferrer">' + ICONS.chat + '<span>' + escapeHtml(b.label) + '</span></a>';
      }
    }
    wrap.innerHTML = html;

    var triggers = wrap.querySelectorAll('.hero-modal-trigger');
    for (var j = 0; j < triggers.length; j++) {
      triggers[j].addEventListener('click', openBookingModal);
    }
  }

  function renderTrustBar() {
    var bar = byId('trustBar');
    if (!bar) return;
    var items = (appData.site && appData.site.trustItems) || [];
    var html = '';
    for (var i = 0; i < items.length; i++) {
      html += '<span class="trust-item">' + ICONS.check + '<span>' + escapeHtml(items[i]) + '</span></span>';
    }
    bar.innerHTML = html;
  }

  function renderCategories() {
    var wrap = byId('filterPills');
    if (!wrap) return;
    var cats = appData.categories && appData.categories.length ? appData.categories : ['الكل'];
    var html = '';
    for (var i = 0; i < cats.length; i++) {
      var cat = cats[i];
      var isAct = cat === activeCategory;
      html += '<button type="button" class="filter-pill' + (isAct ? ' active' : '') + '" data-cat="' + escapeHtml(cat) + '" role="tab" aria-selected="' + (isAct ? 'true' : 'false') + '">' + escapeHtml(cat) + '</button>';
    }
    wrap.innerHTML = html;

    var btns = wrap.querySelectorAll('.filter-pill');
    for (var j = 0; j < btns.length; j++) {
      btns[j].addEventListener('click', function () {
        activeCategory = this.getAttribute('data-cat');
        renderCategories();
        renderProfessions();
      });
    }
  }

  function renderProfessions() {
    var grid = byId('professionsGrid');
    var countEl = byId('resultsCount');
    if (!grid) return;

    var allList = appData.professions || [];
    var activeList = [];
    for (var x = 0; x < allList.length; x++) {
      if (isEnabled(allList[x])) activeList.push(allList[x]);
    }

    var normQ = normalizeArabic(searchQuery);
    var filtered = [];
    for (var i = 0; i < activeList.length; i++) {
      var item = activeList[i];
      var catMatch = (activeCategory === 'الكل') || (item.category === activeCategory);
      var textMatch = true;
      if (normQ) {
        var hay = normalizeArabic(item.title + ' ' + item.category + ' ' + item.description + ' ' + item.extraBadge);
        textMatch = hay.indexOf(normQ) !== -1;
      }
      if (catMatch && textMatch) filtered.push(item);
    }

    if (countEl) {
      countEl.textContent = 'يتم عرض ' + filtered.length + ' من أصل ' + activeList.length + ' مهنة';
    }

    if (!filtered.length) {
      grid.innerHTML = '<div class="empty-state">لم يتم العثور على مهنة مطابقة. جرّب كلمة أخرى أو اختر "الكل".</div>';
      return;
    }

    var html = '';
    for (var k = 0; k < filtered.length; k++) {
      var p = filtered[k];
      html +=
        '<article class="prof-card" data-prof-id="' + escapeHtml(p.id) + '" tabindex="0" role="button" aria-label="فتح خيارات مهنة ' + escapeHtml(p.title) + '">' +
          '<div>' +
            '<div class="prof-card-top">' +
              '<div class="prof-icon-wrap">' + getIcon(p.icon) + '</div>' +
              '<span class="prof-cat-badge">' + escapeHtml(p.category) + '</span>' +
            '</div>' +
            '<h3>' + escapeHtml(p.title) + '</h3>' +
            '<p class="prof-card-desc">' + escapeHtml(p.description) + '</p>' +
            '<div class="prof-meta-tags">' +
              '<span class="meta-tag">' + escapeHtml(p.extraBadge || '150 سؤالاً') + '</span>' +
              '<span class="meta-tag meta-tag-navy">' + escapeHtml(p.pages || 33) + ' صفحة</span>' +
            '</div>' +
          '</div>' +
          '<div class="prof-card-actions">' +
            '<a class="btn btn-teal card-direct-dl" href="' + escapeHtml(p.pdfPath) + '" download="' + escapeHtml(p.id + '.pdf') + '">' + ICONS.download + '<span>تحميل الدليل</span></a>' +
            '<button type="button" class="btn btn-soft-teal card-open-quiz" data-prof-id="' + escapeHtml(p.id) + '">' + ICONS.quiz + '<span>اختبر نفسك</span></button>' +
          '</div>' +
        '</article>';
    }
    grid.innerHTML = html;

    var cards = grid.querySelectorAll('.prof-card');
    for (var c = 0; c < cards.length; c++) {
      cards[c].addEventListener('click', function (e) {
        if (findAncestorByClass(e.target, 'card-direct-dl')) return;
        var pid = this.getAttribute('data-prof-id');
        if (findAncestorByClass(e.target, 'card-open-quiz')) {
          e.stopPropagation();
          openProfessionModal(pid, true);
        } else {
          openProfessionModal(pid, false);
        }
      });
      cards[c].addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.keyCode === 13 || e.keyCode === 32) {
          e.preventDefault();
          openProfessionModal(this.getAttribute('data-prof-id'), false);
        }
      });
    }
  }

  function renderServices() {
    var grid = byId('servicesGrid');
    if (!grid) return;
    var list = appData.services || [];
    var html = '';

    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (!isEnabled(s)) continue;
      var resolved = resolveServiceTargetLive(s);
      var staffList = resolved.staffList || [];
      var showStaffCard = (s.showStaff !== false) && resolved.mode === 'staff' && staffList.length > 0;
      var staffChipsHtml = '';
      var actionsHtml = '';

      if (resolved.mode === 'url' || resolved.mode === 'whatsapp' || staffList.length === 0) {
        actionsHtml = '<a class="btn btn-emerald btn-sm" href="' + escapeHtml(resolved.href) + '" target="_blank" rel="noopener noreferrer">' + ICONS.chat + '<span>' + escapeHtml(resolved.ctaLabel) + '</span></a>';
      } else if (staffList.length === 1) {
        var st1 = staffList[0];
        if (showStaffCard) {
          var av1 = st1.photo
            ? '<img src="' + escapeHtml(st1.photo) + '" alt="' + escapeHtml(st1.name) + '">'
            : escapeHtml((st1.name || 'و').charAt(0));
          staffChipsHtml =
            '<div class="service-staff-chip">' +
              '<div class="mini-avatar">' + av1 + '</div>' +
              '<div class="service-staff-meta">' +
                '<strong>' + escapeHtml(st1.name) + '</strong>' +
                '<span>' + escapeHtml(st1.role || st1.department || '') + '</span>' +
              '</div>' +
            '</div>';
        }
        var msg1 = s.whatsappText || ('مرحباً أستاذ ' + st1.name + '، أرغب في الاستفسار عن خدمة: ' + s.title);
        var href1 = buildWhatsAppUrl(st1.whatsapp, msg1);
        actionsHtml = '<a class="btn btn-emerald btn-sm" href="' + escapeHtml(href1) + '" target="_blank" rel="noopener noreferrer">' + ICONS.chat + '<span>تواصل مع ' + escapeHtml(st1.name) + '</span></a>';
      } else {
        // Multiple specialists assigned to the same service!
        for (var k = 0; k < staffList.length; k++) {
          var stk = staffList[k];
          var msgk = s.whatsappText || ('مرحباً أستاذ ' + stk.name + '، أرغب في الاستفسار عن خدمة: ' + s.title);
          var hrefk = buildWhatsAppUrl(stk.whatsapp, msgk);
          var btnCls = (k === 0) ? 'btn-emerald' : 'btn-teal';
          actionsHtml += '<a class="btn ' + btnCls + ' btn-sm" href="' + escapeHtml(hrefk) + '" target="_blank" rel="noopener noreferrer">' + ICONS.chat + '<span>' + escapeHtml(stk.name) + '</span></a>';
        }
      }

      html +=
        '<div class="service-card">' +
          '<div style="display:flex;flex-direction:column;gap:10px;">' +
            '<div class="service-top">' +
              '<div class="service-icon">' + getIcon(s.icon) + '</div>' +
              (s.badge ? '<span class="service-badge">' + escapeHtml(s.badge) + '</span>' : '') +
            '</div>' +
            '<h3>' + escapeHtml(s.title) + '</h3>' +
            '<p>' + escapeHtml(s.description) + '</p>' +
            staffChipsHtml +
          '</div>' +
          '<div class="service-multi-actions">' + actionsHtml + '</div>' +
        '</div>';
    }
    grid.innerHTML = html || '<div class="empty-state">لا توجد خدمات مفعّلة حالياً.</div>';
  }

  function renderChecklist() {
    var grid = byId('checklistGrid');
    if (!grid) return;
    var items = appData.checklist || [];
    var html = '';

    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      html +=
        '<label class="checklist-item">' +
          '<input type="checkbox" class="chk-box">' +
          '<div>' +
            '<strong>' + escapeHtml(item.title) + '</strong>' +
            (item.note ? '<span>' + escapeHtml(item.note) + '</span>' : '') +
          '</div>' +
        '</label>';
    }
    grid.innerHTML = html;

    var boxes = grid.querySelectorAll('.chk-box');
    function updateChecklistProgress() {
      var total = boxes.length;
      var done = 0;
      for (var k = 0; k < total; k++) {
        var parentLbl = boxes[k].parentNode;
        if (boxes[k].checked) {
          done += 1;
          if (parentLbl) parentLbl.className = 'checklist-item checked';
        } else {
          if (parentLbl) parentLbl.className = 'checklist-item';
        }
      }
      var pct = total ? Math.round((done / total) * 100) : 0;
      var fill = byId('checklistProgressFill');
      if (fill) fill.style.width = pct + '%';
      var badge = byId('checklistBadge');
      if (badge) {
        badge.textContent = (done === total && total > 0)
          ? 'جاهز بالكامل (' + done + '/' + total + ')'
          : 'تم تجهيز ' + done + ' من ' + total;
        badge.className = (done === total && total > 0) ? 'checklist-status-badge ready' : 'checklist-status-badge';
      }
    }

    for (var j = 0; j < boxes.length; j++) {
      boxes[j].addEventListener('change', updateChecklistProgress);
    }
    updateChecklistProgress();
  }

  function renderTeam() {
    var grid = byId('teamGrid');
    if (!grid) return;
    var list = getActiveTeam();
    var html = '';

    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      var initials = (m.name || 'و').trim().charAt(0);
      var waLink = buildWhatsAppUrl(m.whatsapp, 'مرحباً ' + m.name + '، أتواصل معكم عبر منصة وكالة الوسيط أون لاين.');
      var avatarHtml = m.photo
        ? '<div class="team-avatar"><img src="' + escapeHtml(m.photo) + '" alt="' + escapeHtml(m.name) + '"></div>'
        : '<div class="team-avatar" aria-hidden="true">' + escapeHtml(initials) + '</div>';

      html +=
        '<div class="team-card' + (m.isExecutive ? ' is-executive' : '') + '">' +
          '<div>' +
            avatarHtml +
            (m.isExecutive ? '<span class="team-exec-badge">الإدارة العليا</span>' : (m.department ? '<span class="team-dept">' + escapeHtml(m.department) + '</span>' : '')) +
            '<h3>' + escapeHtml(m.name) + '</h3>' +
            '<div class="team-role">' + escapeHtml(m.role) + '</div>' +
            '<p class="team-bio">' + escapeHtml(m.bio || '') + '</p>' +
          '</div>' +
          '<a class="btn btn-teal btn-sm" style="width:100%" href="' + escapeHtml(waLink) + '" target="_blank" rel="noopener noreferrer">' + ICONS.chat + '<span>تواصل فوري</span></a>' +
        '</div>';
    }
    grid.innerHTML = html;
  }

  function renderTestimonials() {
    var grid = byId('testimonialsGrid');
    if (!grid) return;
    var list = appData.testimonials || [];
    var html = '';

    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (!isEnabled(r)) continue;
      var rating = parseInt(r.rating, 10) || 5;
      if (rating < 1) rating = 1;
      if (rating > 5) rating = 5;
      var stars = '';
      for (var s = 0; s < rating; s++) stars += ICONS.star;

      html +=
        '<article class="testimonial-card">' +
          '<div>' +
            '<div class="stars-row" aria-label="تقييم ' + rating + ' من 5">' + stars + '</div>' +
            '<p class="testimonial-quote">«' + escapeHtml(r.text) + '»</p>' +
          '</div>' +
          '<div class="testimonial-author">' +
            '<strong>' + escapeHtml(r.name) + '</strong>' +
            (r.profession ? '<span class="testimonial-tag">' + escapeHtml(r.profession) + '</span>' : '') +
          '</div>' +
        '</article>';
    }
    grid.innerHTML = html;
  }

  function renderFaqs() {
    var listEl = byId('faqList');
    if (!listEl) return;
    var raw = appData.faqs || [];
    var faqs = [];
    for (var k = 0; k < raw.length; k++) {
      if (isEnabled(raw[k])) faqs.push(raw[k]);
    }

    var html = '';
    for (var i = 0; i < faqs.length; i++) {
      var item = faqs[i];
      html +=
        '<div class="faq-item' + (i === 0 ? ' open' : '') + '">' +
          '<button type="button" class="faq-btn" aria-expanded="' + (i === 0 ? 'true' : 'false') + '">' +
            '<span>' + escapeHtml(item.q) + '</span>' +
            ICONS.chevron +
          '</button>' +
          '<div class="faq-answer">' + escapeHtml(item.a) + '</div>' +
        '</div>';
    }
    listEl.innerHTML = html;

    var btns = listEl.querySelectorAll('.faq-btn');
    for (var j = 0; j < btns.length; j++) {
      btns[j].addEventListener('click', function () {
        var parent = this.parentNode;
        var isOpen = hasClass(parent, 'open');
        parent.className = isOpen ? 'faq-item' : 'faq-item open';
        this.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      });
    }

    injectFaqSchema(faqs);
  }

  function injectFaqSchema(faqs) {
    try {
      var existing = byId('faqSchema');
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      if (!faqs || !faqs.length) return;
      var entities = [];
      for (var i = 0; i < faqs.length; i++) {
        if (faqs[i].q && faqs[i].a) {
          entities.push({
            '@type': 'Question',
            'name': faqs[i].q,
            'acceptedAnswer': { '@type': 'Answer', 'text': faqs[i].a }
          });
        }
      }
      var script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'faqSchema';
      script.text = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': entities });
      document.head.appendChild(script);
    } catch (e) {}
  }

  function renderChannels() {
    var grid = byId('channelsGrid');
    if (!grid) return;
    var list = appData.channels || [];
    var html = '';

    for (var i = 0; i < list.length; i++) {
      var ch = list[i];
      if (!isEnabled(ch)) continue;
      var iconKey = ch.type === 'whatsapp-channel' ? 'whatsapp' : (ICONS[ch.type] ? ch.type : 'globe');
      html +=
        '<a class="channel-card" href="' + escapeHtml(ch.url) + '" target="_blank" rel="noopener noreferrer">' +
          '<div class="channel-icon type-' + escapeHtml(ch.type || 'website') + '">' + getIcon(iconKey) + '</div>' +
          '<div class="channel-info">' +
            '<h3>' + escapeHtml(ch.name) + '</h3>' +
            (ch.handle ? '<div class="channel-handle">' + escapeHtml(ch.handle) + '</div>' : '') +
            '<p>' + escapeHtml(ch.description || '') + '</p>' +
          '</div>' +
        '</a>';
    }
    grid.innerHTML = html;
  }

  /* ============================================================
     Booking Modal (Live Active Team)
     ============================================================ */
  function handleMainBookingClick() {
    var site = (appData && appData.site) || {};
    if (site.mainBookingMode === 'direct' && cleanDigits(site.defaultBookingWhatsApp)) {
      var msg = 'مرحباً ' + (site.shortName || 'وكالة الوسيط أون لاين') + '، أرغب في الحجز والاستفسار.';
      window.open(buildWhatsAppUrl(site.defaultBookingWhatsApp, msg), '_blank', 'noopener,noreferrer');
      return;
    }
    openBookingModal();
  }

  function openBookingModal() {
    var modal = byId('bookingModal');
    var body = byId('bookingModalBody');
    if (!modal || !body) return;

    var team = getActiveTeam();
    var html = '<div class="specialist-list">';

    if (!team.length) {
      html += '<div class="empty-state">لم يتم تفعيل مختصين بعد من لوحة التحكم.</div>';
    } else {
      for (var i = 0; i < team.length; i++) {
        var m = team[i];
        var avatarInner = m.photo
          ? '<img src="' + escapeHtml(m.photo) + '" alt="' + escapeHtml(m.name) + '">'
          : escapeHtml((m.name || 'و').charAt(0));
        var msg = 'مرحباً ' + m.name + '، أرغب في الحجز والاستفسار عبر منصة وكالة الوسيط أون لاين.';
        var link = buildWhatsAppUrl(m.whatsapp, msg);

        html +=
          '<div class="specialist-row">' +
            '<div class="specialist-info">' +
              '<div class="mini-avatar" style="width:44px;height:44px;font-size:16px">' + avatarInner + '</div>' +
              '<div>' +
                '<strong>' + escapeHtml(m.name) + '</strong>' +
                '<span>' + escapeHtml(m.role || m.department || '') + '</span>' +
                (m.phone ? '<div class="specialist-phone" dir="ltr" style="text-align:right">' + escapeHtml(m.phone) + '</div>' : '') +
              '</div>' +
            '</div>' +
            '<a class="btn btn-gold btn-sm" href="' + escapeHtml(link) + '" target="_blank" rel="noopener noreferrer">' + ICONS.chat + '<span>تواصل فوري</span></a>' +
          '</div>';
      }
    }
    html += '</div>';

    body.innerHTML = html;
    modal.className = 'modal-backdrop open';
    document.body.style.overflow = 'hidden';
  }

  function closeBookingModal() {
    var modal = byId('bookingModal');
    if (modal) modal.className = 'modal-backdrop';
    document.body.style.overflow = '';
  }

  /* ============================================================
     Profession Modal & Interactive Quiz
     ============================================================ */
  function findProfession(id) {
    var list = (appData && appData.professions) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function openProfessionModal(profId, startQuizImmediately) {
    var prof = findProfession(profId);
    if (!prof) return;
    activeProfession = prof;
    setText('modalTitle', 'مهنة: ' + prof.title);
    setText('modalSubtitle', prof.category + ' • ' + (prof.pages || 33) + ' صفحة • ' + (prof.extraBadge || '150 سؤالاً'));

    var modal = byId('profModal');
    if (modal) {
      modal.className = 'modal-backdrop open';
      document.body.style.overflow = 'hidden';
    }

    if (startQuizImmediately && prof.quiz && prof.quiz.length) {
      startQuiz();
    } else {
      renderModalOverview();
    }
  }

  function closeProfModal() {
    var modal = byId('profModal');
    if (modal) modal.className = 'modal-backdrop';
    document.body.style.overflow = '';
  }

  function renderModalOverview() {
    var body = byId('modalBody');
    var p = activeProfession;
    if (!body || !p) return;

    var hasQuiz = p.quiz && p.quiz.length > 0;
    var contact = resolveProfessionContactLive(p);
    var waMsg = 'مرحباً ' + contact.name + '، أرغب في حجز موعد اختبار الفحص المهني لمهنة: ' + p.title;
    var waLink = buildWhatsAppUrl(contact.whatsapp, waMsg);
    var shareLink = buildShareGuideUrl(p);

    body.innerHTML =
      '<div class="modal-info-box">' +
        '<p>' + escapeHtml(p.description) + '</p>' +
        '<div class="prof-meta-tags" style="margin-bottom:0">' +
          '<span class="meta-tag">' + escapeHtml(p.extraBadge || '150 سؤالاً') + '</span>' +
          '<span class="meta-tag meta-tag-navy">' + escapeHtml(p.pages || 33) + ' صفحة PDF</span>' +
        '</div>' +
      '</div>' +
      '<div class="modal-action-stack">' +
        '<a class="btn btn-teal" href="' + escapeHtml(p.pdfPath) + '" download="' + escapeHtml(p.id + '.pdf') + '">' +
          ICONS.download + '<span>تحميل الدليل (PDF)</span>' +
        '</a>' +
        '<div class="modal-action-row-2">' +
          '<a class="btn btn-outline" href="' + escapeHtml(p.pdfPath) + '" target="_blank" rel="noopener noreferrer">' +
            ICONS.external + '<span>معاينة مباشرة</span>' +
          '</a>' +
          '<a class="btn btn-soft-teal" href="' + escapeHtml(shareLink) + '" target="_blank" rel="noopener noreferrer">' +
            ICONS.share + '<span>شارك الدليل</span>' +
          '</a>' +
        '</div>' +
        (hasQuiz
          ? '<button type="button" id="startQuizBtn" class="btn btn-primary">' + ICONS.quiz + '<span>اختبر نفسك (' + p.quiz.length + ' أسئلة)</span></button>'
          : '') +
        '<a class="btn btn-gold" href="' + escapeHtml(waLink) + '" target="_blank" rel="noopener noreferrer">' +
          ICONS.chat + '<span>احجز موعدك — ' + escapeHtml(contact.name) + '</span>' +
        '</a>' +
      '</div>' +
      '<p class="modal-tip">في حال لم يبدأ التحميل تلقائياً، استخدم زر "معاينة مباشرة" أعلاه.</p>';

    var startBtn = byId('startQuizBtn');
    if (startBtn) startBtn.addEventListener('click', startQuiz);
  }

  function startQuiz() {
    quizState = { index: 0, score: 0, answered: false };
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    var body = byId('modalBody');
    var p = activeProfession;
    if (!body || !p || !p.quiz || !p.quiz.length) return;

    var total = p.quiz.length;
    var qObj = p.quiz[quizState.index];
    var pct = Math.round((quizState.index / total) * 100);
    var letters = ['أ', 'ب', 'ج', 'د'];

    var optsHtml = '';
    for (var i = 0; i < qObj.options.length; i++) {
      optsHtml +=
        '<button type="button" class="quiz-option" data-idx="' + i + '">' +
          '<span class="quiz-opt-letter">' + (letters[i] || (i + 1)) + '</span>' +
          '<span>' + escapeHtml(qObj.options[i]) + '</span>' +
        '</button>';
    }

    body.innerHTML =
      '<div class="quiz-meta">' +
        '<span>السؤال ' + (quizState.index + 1) + ' من ' + total + '</span>' +
        '<span>النتيجة: ' + quizState.score + ' / ' + total + '</span>' +
      '</div>' +
      '<div class="quiz-progress-bar"><div class="quiz-progress-fill" style="width:' + pct + '%"></div></div>' +
      '<h4 class="quiz-question">' + escapeHtml(qObj.q) + '</h4>' +
      '<div id="quizOptions" class="quiz-options">' + optsHtml + '</div>' +
      '<div id="quizFeedback" class="quiz-feedback" role="status"></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button type="button" id="quizNextBtn" class="btn btn-primary" style="flex:1;display:none">' +
          (quizState.index + 1 < total ? 'السؤال التالي' : 'عرض النتيجة') +
        '</button>' +
        '<button type="button" id="backToOverviewBtn" class="btn btn-outline">رجوع</button>' +
      '</div>';

    var optBtns = body.querySelectorAll('.quiz-option');
    for (var j = 0; j < optBtns.length; j++) {
      optBtns[j].addEventListener('click', function () {
        if (quizState.answered) return;
        quizState.answered = true;
        var chosen = parseInt(this.getAttribute('data-idx'), 10);
        var correctIdx = parseInt(qObj.answer, 10);
        var fb = byId('quizFeedback');

        for (var m = 0; m < optBtns.length; m++) {
          optBtns[m].disabled = true;
          var idx = parseInt(optBtns[m].getAttribute('data-idx'), 10);
          if (idx === correctIdx) optBtns[m].className = 'quiz-option correct';
          else if (idx === chosen && chosen !== correctIdx) optBtns[m].className = 'quiz-option wrong';
        }

        if (chosen === correctIdx) {
          quizState.score += 1;
          if (fb) {
            fb.className = 'quiz-feedback show ok';
            fb.textContent = 'إجابة صحيحة! أحسنت.';
          }
        } else {
          if (fb) {
            fb.className = 'quiz-feedback show err';
            fb.textContent = 'إجابة غير صحيحة — الإجابة الصحيحة محدّدة باللون الفيروزي.';
          }
        }

        var nextBtn = byId('quizNextBtn');
        if (nextBtn) nextBtn.style.display = 'inline-flex';
      });
    }

    var nextBtn = byId('quizNextBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        quizState.index += 1;
        quizState.answered = false;
        if (quizState.index < total) renderQuizQuestion();
        else renderQuizResult();
      });
    }

    var backBtn = byId('backToOverviewBtn');
    if (backBtn) backBtn.addEventListener('click', renderModalOverview);
  }

  function renderQuizResult() {
    var body = byId('modalBody');
    var p = activeProfession;
    if (!body || !p) return;

    var total = p.quiz.length;
    var score = quizState.score;
    var contact = resolveProfessionContactLive(p);
    var waLink = buildWhatsAppUrl(contact.whatsapp, 'مرحباً ' + contact.name + '، أتممت الاختبار السريع لمهنة (' + p.title + ') وأرغب في حجز موعد الاختبار المهني.');
    var shareLink = buildShareGuideUrl(p);
    var msg = score === total
      ? 'ممتاز! حمّل الدليل الكامل لمراجعة الـ 150 سؤالاً واحجز موعدك الآن.'
      : 'خطوة رائعة! حمّل الدليل الشامل لرفع جاهزيتك إلى 100% قبل الاختبار.';

    body.innerHTML =
      '<div class="quiz-result-box">' +
        '<div class="quiz-score-circle">' + score + ' / ' + total + '</div>' +
        '<h4>نتيجة الاختبار السريع</h4>' +
        '<p>' + escapeHtml(msg) + '</p>' +
        '<div class="modal-action-stack">' +
          '<a class="btn btn-teal" href="' + escapeHtml(p.pdfPath) + '" download="' + escapeHtml(p.id + '.pdf') + '">' +
            ICONS.download + '<span>تحميل الدليل الكامل</span>' +
          '</a>' +
          '<a class="btn btn-gold" href="' + escapeHtml(waLink) + '" target="_blank" rel="noopener noreferrer">' +
            ICONS.chat + '<span>احجز موعدك الآن</span>' +
          '</a>' +
          '<div class="modal-action-row-2">' +
            '<a class="btn btn-soft-teal" href="' + escapeHtml(shareLink) + '" target="_blank" rel="noopener noreferrer">' + ICONS.share + '<span>شارك الدليل</span></a>' +
            '<button type="button" id="retryQuizBtn" class="btn btn-outline">إعادة الاختبار</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var retryBtn = byId('retryQuizBtn');
    if (retryBtn) retryBtn.addEventListener('click', startQuiz);
  }

  function initEvents() {
    var inAppClose = byId('inAppCloseBtn');
    if (inAppClose) {
      inAppClose.addEventListener('click', function () {
        var b = byId('inAppBanner');
        if (b) b.className = 'inapp-banner';
      });
    }

    var searchInput = byId('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        searchQuery = this.value;
        renderProfessions();
      });
    }

    var menuToggle = byId('menuToggle');
    var mobileNav = byId('mobileNav');
    if (menuToggle && mobileNav) {
      menuToggle.addEventListener('click', function () {
        var isOpen = hasClass(mobileNav, 'open');
        mobileNav.className = isOpen ? 'mobile-nav' : 'mobile-nav open';
        menuToggle.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      });
      var mLinks = mobileNav.querySelectorAll('a');
      for (var i = 0; i < mLinks.length; i++) {
        mLinks[i].addEventListener('click', function () {
          mobileNav.className = 'mobile-nav';
          menuToggle.setAttribute('aria-expanded', 'false');
        });
      }
    }

    var bookingIds = ['headerBookingBtn', 'floatingBookingBtn', 'footerBookingBtn', 'checklistBookingBtn'];
    for (var b = 0; b < bookingIds.length; b++) {
      var btn = byId(bookingIds[b]);
      if (btn) btn.addEventListener('click', handleMainBookingClick);
    }

    var closeBtn = byId('modalCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeProfModal);
    var profModal = byId('profModal');
    if (profModal) {
      profModal.addEventListener('click', function (e) {
        if (e.target === profModal) closeProfModal();
      });
    }

    var bCloseBtn = byId('bookingModalCloseBtn');
    if (bCloseBtn) bCloseBtn.addEventListener('click', closeBookingModal);
    var bookingModal = byId('bookingModal');
    if (bookingModal) {
      bookingModal.addEventListener('click', function (e) {
        if (e.target === bookingModal) closeBookingModal();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.keyCode === 27) {
        closeProfModal();
        closeBookingModal();
      }
    });

    var exitPreview = byId('exitPreviewBtn');
    if (exitPreview) {
      exitPreview.addEventListener('click', function () {
        window.location.href = 'index.html';
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    detectInAppBrowser();
    initEvents();
    loadData();
  });
})();
