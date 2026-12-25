/* ============================================================
   وكالة الوسيط أون لاين — محرك لوحة التحكم التنفيذية (Pure ES5)
   - Zero-Server Hybrid Data Pattern (works 100% offline via file:/// and online)
   - Zero alert() on XHR failure; PIN Gate always initializes immediately
   - Section Master Switches + Hero Custom Buttons Builder + Live staffId Sync
   - Per-Item enabled iOS Toggles + Services linkType & showStaff Compact Toggle
   - Export data.json + Export default-data.js + 1-Click GitHub Publish (both files)
   - Built-in Offline QR Code Generator (AlWaseetQR.renderToCanvas)
   ============================================================ */
(function () {
  'use strict';

  var PREVIEW_STORAGE_KEY = 'alwaseet_preview_data';
  var GH_CONFIG_KEY = 'alwaseet_gh_config_v1';
  var draftData = null;
  var originalData = null;
  var dataSourceMode = 'offline'; // 'live' | 'local-draft' | 'offline'
  var toastTimer = null;

  var VISIBILITY_META = [
    { key: 'announcement', title: 'شريط الإعلانات العاجلة', desc: 'الشريط العلوي الخاص بالتنبيهات العاجلة وعروض المواعيد' },
    { key: 'professions', title: 'مكتبة أدلة الفحص المهني (PDF)', desc: 'قسم تحميل الملفات والاختبار السريع وبحث المهن' },
    { key: 'services', title: 'خدمات الوكالة', desc: 'بطاقات خدمات الوكالة بجانب المكتبة (التأشيرات، الطيران، البرنتات...)' },
    { key: 'checklist', title: 'قائمة التجهيز قبل الحجز', desc: 'قائمة متطلبات الجواز والصورة قبل التواصل (مخفية افتراضياً)' },
    { key: 'about', title: 'قسم من نحن (خبرة منذ 2000)', desc: 'نبذة تعريفية عن وكالة الوسيط أون لاين وإنجازاتها' },
    { key: 'team', title: 'فريق العمل والمختصين', desc: 'بطاقات الموظفين والمختصين وأزرار التواصل المباشر معهم' },
    { key: 'testimonials', title: 'آراء وتجارب العملاء', desc: 'تقييمات وشهادات العملاء السابقين' },
    { key: 'faqs', title: 'الأسئلة الشائعة', desc: 'إجابات سريعة قابلة للفتح والإغلاق حول الأدلة والحجز' },
    { key: 'channels', title: 'القنوات والروابط الرسمية', desc: 'روابط قناة الواتساب وفيسبوك وإنستغرام وتيليجرام' }
  ];

  var ICON_OPTIONS = [
    { value: 'car', label: 'سيارة (سائق خاص)' },
    { value: 'motorcycle', label: 'دراجة نارية' },
    { value: 'truck', label: 'شاحنة صغيرة' },
    { value: 'trailer', label: 'قاطرة / نقل ثقيل' },
    { value: 'box', label: 'صندوق (تحميل وتنزيل)' },
    { value: 'shelf', label: 'رفوف (تعبئة الرفوف)' },
    { value: 'store', label: 'متجر (منسق منتجات)' },
    { value: 'flower', label: 'زهرة (منسق زهور)' },
    { value: 'scissors', label: 'مقص (حلاق)' },
    { value: 'certificate', label: 'شهادة / فحص مهني' },
    { value: 'passport', label: 'جواز / تأشيرات' },
    { value: 'plane', label: 'طائرة / تذاكر' },
    { value: 'filecheck', label: 'مستند / برنتات' },
    { value: 'kaaba', label: 'الكعبة / حج وعمرة' },
    { value: 'briefcase', label: 'حقيبة / إدارة واستشارات' }
  ];

  var CHANNEL_TYPES = [
    { value: 'whatsapp-channel', label: 'قناة واتساب' },
    { value: 'facebook', label: 'فيسبوك' },
    { value: 'instagram', label: 'إنستغرام' },
    { value: 'telegram', label: 'تيليجرام' },
    { value: 'globe', label: 'موقع / رابط عام' }
  ];

  var HERO_STYLES = [
    { value: 'emerald', label: 'أخضر زمردي متدرج (رئيسي)' },
    { value: 'teal', label: 'أخضر بحري عميق (Teal)' },
    { value: 'navy', label: 'زمردي غابي داكن (Deep Pine)' },
    { value: 'outline-emerald', label: 'إطار زمردي زجاجي (Outline)' }
  ];

  var DEFAULT_THEME = {
    preset: 'royal-emerald',
    heroStart: '#041F18',
    heroMid: '#063B2D',
    heroEnd: '#0C5E49',
    primaryStart: '#047857',
    primaryEnd: '#0F766E',
    accentColor: '#10B981',
    pageBg: '#F4F9F7',
    cardBg: '#FFFFFF',
    gradientAngle: 135
  };

  var THEME_PRESETS = [
    {
      id: 'royal-emerald',
      name: 'الأخضر الزمردي الملكي (الافتراضي)',
      heroStart: '#041F18', heroMid: '#063B2D', heroEnd: '#0C5E49',
      primaryStart: '#047857', primaryEnd: '#0F766E', accentColor: '#10B981',
      pageBg: '#F4F9F7', cardBg: '#FFFFFF', gradientAngle: 135
    },
    {
      id: 'forest-jade',
      name: 'أخضر الغابات واليشم الهادئ',
      heroStart: '#052E16', heroMid: '#14532D', heroEnd: '#166534',
      primaryStart: '#15803D', primaryEnd: '#0D9488', accentColor: '#22C55E',
      pageBg: '#F3FAF5', cardBg: '#FFFFFF', gradientAngle: 135
    },
    {
      id: 'ocean-emerald',
      name: 'زمردي بحري فاخر',
      heroStart: '#042F2E', heroMid: '#115E59', heroEnd: '#0F766E',
      primaryStart: '#0F766E', primaryEnd: '#059669', accentColor: '#14B8A6',
      pageBg: '#F2FBF9', cardBg: '#FFFFFF', gradientAngle: 120
    },
    {
      id: 'olive-prestige',
      name: 'زيتوني ملكي راقٍ',
      heroStart: '#1A2E05', heroMid: '#2D4A10', heroEnd: '#3F6212',
      primaryStart: '#4D7C0F', primaryEnd: '#15803D', accentColor: '#65A30D',
      pageBg: '#F7FAF3', cardBg: '#FFFFFF', gradientAngle: 135
    },
    {
      id: 'midnight-pine',
      name: 'صنوبري ليلي مع نعناع ناعم',
      heroStart: '#021A14', heroMid: '#083328', heroEnd: '#0F4C3A',
      primaryStart: '#065F46', primaryEnd: '#047857', accentColor: '#34D399',
      pageBg: '#F0F7F5', cardBg: '#FFFFFF', gradientAngle: 145
    },
    {
      id: 'navy-emerald',
      name: 'كحلي تنفيذي بلمسة زمردية',
      heroStart: '#0B172A', heroMid: '#0F293A', heroEnd: '#114B47',
      primaryStart: '#047857', primaryEnd: '#0E7490', accentColor: '#10B981',
      pageBg: '#F5F8FA', cardBg: '#FFFFFF', gradientAngle: 135
    }
  ];

  function $(id) {
    return document.getElementById(id);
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

  function cleanDigits(num) {
    return String(num || '').replace(/[^\d]/g, '');
  }

  function buildWaLink(phone, text) {
    var clean = cleanDigits(phone);
    if (!clean) clean = cleanDigits(draftData && draftData.site ? draftData.site.defaultBookingWhatsApp : '');
    var url = 'https://wa.me/' + clean;
    if (text) url += '?text=' + encodeURIComponent(text);
    return url;
  }

  function cloneDeep(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function buildToggleHtml(attrs, isChecked, onText, offText) {
    var labelText = isChecked ? (onText || 'مفعّل') : (offText || 'مخفي');
    return (
      '<label class="toggle-label' + (isChecked ? '' : ' off') + '">' +
        '<input type="checkbox" ' + attrs + (isChecked ? ' checked' : '') + ' />' +
        '<span class="toggle-track"><span class="toggle-thumb"></span></span>' +
        '<span class="toggle-text">' + escapeHtml(labelText) + '</span>' +
      '</label>'
    );
  }

  function showToast(msg, type) {
    var el = $('adminToast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'admin-toast show' + (type ? ' ' + type : '');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.className = 'admin-toast';
    }, 3400);
  }

  function updateStatusBar() {
    var pill = $('adminStatusPill');
    var textEl = $('adminStatusText');
    var metaEl = $('adminStatusMeta');
    if (!pill || !textEl) return;

    var hasLocal = false;
    try {
      hasLocal = !!window.localStorage.getItem(PREVIEW_STORAGE_KEY);
    } catch (e) {}

    if (hasLocal) {
      pill.className = 'status-pill mode-local';
      textEl.textContent = 'وضع المعاينة المحلية (تعديلاتك محفوظة على جهازك)';
      if (metaEl) metaEl.textContent = 'افتح معاينة الموقع لرؤية التعديلات فوراً، أو انشرها على GitHub';
    } else if (dataSourceMode === 'live') {
      pill.className = 'status-pill mode-live';
      textEl.textContent = 'متصل بالملف المباشر (data.json)';
      if (metaEl) metaEl.textContent = 'تعرض اللوحة أحدث نسخة منشورة حالياً';
    } else {
      pill.className = 'status-pill mode-offline';
      textEl.textContent = 'وضع العمل المحلي الأوفلاين (default-data.js)';
      if (metaEl) metaEl.textContent = 'يعمل بدون إنترنت أو خادم — أي تعديل يُحفظ محلياً فوراً';
    }
  }

  function copyTextToClipboard(text, successMsg) {
    if (!text) {
      showToast('لا يوجد رابط لنسخه.', 'error');
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg || 'تم نسخ الرابط بنجاح', 'success');
      }, function () {
        fallbackCopy(text, successMsg);
      });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(successMsg || 'تم نسخ الرابط بنجاح', 'success');
    } catch (e) {
      showToast('تعذر النسخ التلقائي — انسخ الرابط يدوياً.', 'error');
    }
  }

  function findStaffById(id) {
    if (!draftData || !draftData.team || !id) return null;
    for (var i = 0; i < draftData.team.length; i++) {
      if (draftData.team[i].id === id) return draftData.team[i];
    }
    return null;
  }

  function buildStaffOptionsHtml(selectedId) {
    var html = '<option value="">-- بدون ربط بموظف --</option>';
    var team = draftData && draftData.team ? draftData.team : [];
    for (var i = 0; i < team.length; i++) {
      var m = team[i];
      var sel = (m.id === selectedId) ? ' selected' : '';
      var waLabel = m.whatsapp ? ' (' + m.whatsapp + ')' : '';
      html += '<option value="' + escapeHtml(m.id) + '"' + sel + '>' + escapeHtml(m.name || m.id) + escapeHtml(waLabel) + '</option>';
    }
    return html;
  }

  function buildIconOptionsHtml(selectedIcon) {
    var html = '';
    for (var i = 0; i < ICON_OPTIONS.length; i++) {
      var opt = ICON_OPTIONS[i];
      var sel = (opt.value === selectedIcon) ? ' selected' : '';
      html += '<option value="' + escapeHtml(opt.value) + '"' + sel + '>' + escapeHtml(opt.label) + '</option>';
    }
    return html;
  }

  function ensureDataDefaults(d) {
    var safe = d || {};
    if (!safe.site) safe.site = {};
    if (!safe.site.theme) safe.site.theme = cloneDeep(DEFAULT_THEME);
    if (!safe.site.visibility) {
      safe.site.visibility = {
        announcement: true,
        professions: true,
        services: true,
        checklist: false,
        about: true,
        team: true,
        testimonials: true,
        faqs: true,
        channels: true
      };
    }
    if (!safe.site.announcement) {
      safe.site.announcement = { enabled: true, text: '', linkText: '', linkUrl: '#booking' };
    }
    if (!safe.heroButtons) safe.heroButtons = [];
    if (!safe.team) safe.team = [];
    if (!safe.services) safe.services = [];
    if (!safe.professions) safe.professions = [];
    if (!safe.checklist) safe.checklist = [];
    if (!safe.faqs) safe.faqs = [];
    if (!safe.testimonials) safe.testimonials = [];
    if (!safe.channels) safe.channels = [];
    return safe;
  }

  function persistDraft() {
    try {
      window.localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(draftData));
    } catch (e) {}
    updateStatusBar();
  }

  function getEmbeddedDefaultData() {
    if (window.ALWASEET_DEFAULT_DATA) {
      try {
        return cloneDeep(window.ALWASEET_DEFAULT_DATA);
      } catch (e) {
        return window.ALWASEET_DEFAULT_DATA;
      }
    }
    return ensureDataDefaults({});
  }

  /* ============================================================
     Zero-Server Hybrid Data Loader (Silent Fallback Chain)
     ============================================================ */
  function loadHybridData(cb) {
    var isFileProtocol = window.location.protocol === 'file:';
    if (isFileProtocol) {
      dataSourceMode = 'offline';
      cb(getEmbeddedDefaultData());
      return;
    }

    try {
      var xhr = new XMLHttpRequest();
      var done = false;
      xhr.open('GET', 'data.json?v=' + (new Date().getTime()), true);
      xhr.onreadystatechange = function () {
        if (xhr.readyState === 4 && !done) {
          done = true;
          if (xhr.status >= 200 && xhr.status < 300 && xhr.responseText) {
            try {
              var parsed = JSON.parse(xhr.responseText);
              dataSourceMode = 'live';
              cb(parsed);
              return;
            } catch (err) {}
          }
          dataSourceMode = 'offline';
          cb(getEmbeddedDefaultData());
        }
      };
      xhr.onerror = function () {
        if (!done) {
          done = true;
          dataSourceMode = 'offline';
          cb(getEmbeddedDefaultData());
        }
      };
      xhr.send();
    } catch (ex) {
      dataSourceMode = 'offline';
      cb(getEmbeddedDefaultData());
    }
  }

  function buildDefaultDataJsContent(dataObj) {
    return (
      '/* ============================================================\n' +
      '   وكالة الوسيط أون لاين — البيانات الافتراضية المدمجة (Zero-Server Offline Fallback)\n' +
      '   متطابق 100% مع data.json ليعمل الموقع ولوحة التحكم محلياً عبر file:/// بدون خادم\n' +
      '   ============================================================ */\n' +
      'window.ALWASEET_DEFAULT_DATA = ' + JSON.stringify(dataObj, null, 2) + ';\n'
    );
  }

  function downloadFile(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /* ============================================================
     1. Visibility Master Switches
     ============================================================ */

  /* ============================================================
     0. Theme, Colors & Luxury Gradients Studio
     ============================================================ */
  function applyAdminTheme(theme) {
    var t = theme || DEFAULT_THEME;
    var root = document.documentElement;
    if (!root || !root.style || !root.style.setProperty) return;
    var angle = (t.gradientAngle !== undefined && t.gradientAngle !== null) ? (String(t.gradientAngle) + 'deg') : '135deg';
    var hStart = t.heroStart || DEFAULT_THEME.heroStart;
    var hMid = t.heroMid || DEFAULT_THEME.heroMid;
    var hEnd = t.heroEnd || DEFAULT_THEME.heroEnd;
    var pStart = t.primaryStart || DEFAULT_THEME.primaryStart;
    var pEnd = t.primaryEnd || DEFAULT_THEME.primaryEnd;
    var accent = t.accentColor || DEFAULT_THEME.accentColor;
    var pageBg = t.pageBg || DEFAULT_THEME.pageBg;
    var cardBg = t.cardBg || DEFAULT_THEME.cardBg;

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

  function renderThemeStudio() {
    var t = draftData.site.theme || cloneDeep(DEFAULT_THEME);
    draftData.site.theme = t;
    applyAdminTheme(t);

    var grid = $('themePresetsGrid');
    if (grid) {
      var html = '';
      for (var i = 0; i < THEME_PRESETS.length; i++) {
        var pr = THEME_PRESETS[i];
        var grad = 'linear-gradient(' + pr.gradientAngle + 'deg, ' + pr.heroStart + ' 0%, ' + pr.primaryStart + ' 58%, ' + pr.accentColor + ' 100%)';
        html +=
          '<button type="button" class="theme-preset-btn' + (t.preset === pr.id ? ' active' : '') + '" data-preset-id="' + pr.id + '">' +
            '<span class="theme-preset-swatch" style="background:' + grad + ';"></span>' +
            '<strong>' + escapeHtml(pr.name) + '</strong>' +
          '</button>';
      }
      grid.innerHTML = html;

      var btns = grid.querySelectorAll('[data-preset-id]');
      for (var b = 0; b < btns.length; b++) {
        btns[b].onclick = function () {
          var pid = this.getAttribute('data-preset-id');
          for (var k = 0; k < THEME_PRESETS.length; k++) {
            if (THEME_PRESETS[k].id === pid) {
              var chosen = THEME_PRESETS[k];
              draftData.site.theme = {
                preset: chosen.id,
                heroStart: chosen.heroStart,
                heroMid: chosen.heroMid,
                heroEnd: chosen.heroEnd,
                primaryStart: chosen.primaryStart,
                primaryEnd: chosen.primaryEnd,
                accentColor: chosen.accentColor,
                pageBg: chosen.pageBg,
                cardBg: chosen.cardBg,
                gradientAngle: chosen.gradientAngle
              };
              persistDraft();
              renderThemeStudio();
              showToast('تم تطبيق قالب «' + chosen.name + '» بنجاح!', 'success');
              break;
            }
          }
        };
      }
    }

    var pairs = [
      ['thHeroStart', 'thHeroStartHex', 'heroStart'],
      ['thHeroMid', 'thHeroMidHex', 'heroMid'],
      ['thHeroEnd', 'thHeroEndHex', 'heroEnd'],
      ['thPrimaryStart', 'thPrimaryStartHex', 'primaryStart'],
      ['thPrimaryEnd', 'thPrimaryEndHex', 'primaryEnd'],
      ['thAccent', 'thAccentHex', 'accentColor'],
      ['thPageBg', 'thPageBgHex', 'pageBg'],
      ['thCardBg', 'thCardBgHex', 'cardBg']
    ];

    function bindColorPair(colorId, hexId, key) {
      var cEl = $(colorId);
      var hEl = $(hexId);
      if (!cEl || !hEl) return;
      var val = t[key] || DEFAULT_THEME[key];
      cEl.value = val;
      hEl.value = val;
      cEl.oninput = function () {
        draftData.site.theme[key] = this.value;
        draftData.site.theme.preset = 'custom';
        hEl.value = this.value;
        applyAdminTheme(draftData.site.theme);
        persistDraft();
      };
      hEl.oninput = function () {
        var v = this.value.trim();
        if (/^#[0-9a-fA-F]{6}$/.test(v)) {
          draftData.site.theme[key] = v;
          draftData.site.theme.preset = 'custom';
          cEl.value = v;
          applyAdminTheme(draftData.site.theme);
          persistDraft();
        }
      };
    }

    for (var p = 0; p < pairs.length; p++) {
      bindColorPair(pairs[p][0], pairs[p][1], pairs[p][2]);
    }

    var angleEl = $('thAngle');
    var angleVal = $('thAngleVal');
    if (angleEl) {
      angleEl.value = t.gradientAngle !== undefined ? t.gradientAngle : 135;
      if (angleVal) angleVal.textContent = angleEl.value + '°';
      angleEl.oninput = function () {
        draftData.site.theme.gradientAngle = parseInt(this.value, 10) || 135;
        if (angleVal) angleVal.textContent = this.value + '°';
        applyAdminTheme(draftData.site.theme);
        persistDraft();
      };
    }

    var resetBtn = $('resetThemeBtn');
    if (resetBtn) {
      resetBtn.onclick = function () {
        draftData.site.theme = cloneDeep(DEFAULT_THEME);
        persistDraft();
        renderThemeStudio();
        showToast('تمت استعادة تدرجات الأخضر الزمردي الافتراضية.', 'success');
      };
    }
  }

  function renderVisibilitySwitches() {
    var container = $('visibilitySwitchesList');
    if (!container) return;
    var vis = draftData.site.visibility;
    var html = '';
    for (var i = 0; i < VISIBILITY_META.length; i++) {
      var item = VISIBILITY_META[i];
      var isOn = vis[item.key] !== false;
      html +=
        '<div class="switch-card' + (isOn ? ' on' : '') + '">' +
          '<div>' +
            '<strong>' + escapeHtml(item.title) + '</strong>' +
            '<span>' + escapeHtml(item.desc) + '</span>' +
          '</div>' +
          buildToggleHtml('data-vis-key="' + escapeHtml(item.key) + '"', isOn, 'ظاهر', 'مخفي') +
        '</div>';
    }
    container.innerHTML = html;

    var inputs = container.getElementsByTagName('input');
    for (var j = 0; j < inputs.length; j++) {
      inputs[j].onchange = function () {
        var key = this.getAttribute('data-vis-key');
        draftData.site.visibility[key] = !!this.checked;
        if (key === 'announcement' && draftData.site.announcement) {
          draftData.site.announcement.enabled = !!this.checked;
          if ($('setAnnEnabled')) $('setAnnEnabled').checked = !!this.checked;
        }
        persistDraft();
        renderVisibilitySwitches();
        showToast('تم تحديث حالة ظهور القسم.', 'success');
      };
    }
  }

  /* ============================================================
     2. Hero Custom Buttons Builder
     ============================================================ */
  function renderHeroButtonsEditor() {
    var container = $('heroButtonsEditorList');
    if (!container) return;
    var list = draftData.heroButtons || [];
    if (!list.length) {
      container.innerHTML = '<div class="empty-state">لا توجد أزرار حالياً — اضغط «+ إضافة زر جديد» للبدء.</div>';
      return;
    }

    var html = '';
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      var enabled = b.enabled !== false;
      var targetType = b.targetType || 'staff';
      var liveStaff = findStaffById(b.staffId);
      var liveHint = liveStaff ? ('مرتبط حياً بـ: ' + liveStaff.name + ' (' + (liveStaff.whatsapp || '') + ')') : 'اختر موظفاً للمزامنة التلقائية';

      var styleOpts = '';
      for (var s = 0; s < HERO_STYLES.length; s++) {
        var st = HERO_STYLES[s];
        styleOpts += '<option value="' + st.value + '"' + (b.style === st.value ? ' selected' : '') + '>' + st.label + '</option>';
      }

      html +=
        '<div class="admin-item-card' + (enabled ? '' : ' item-disabled') + '">' +
          '<div class="admin-item-head">' +
            '<strong>زر #' + (i + 1) + ': ' + escapeHtml(b.label || 'بدون عنوان') + '</strong>' +
            '<div class="admin-item-actions">' +
              buildToggleHtml('data-hb-idx="' + i + '" data-hb-field="enabled"', enabled, 'مفعّل', 'مخفي') +
              '<button type="button" class="btn-mini" data-hb-move="up" data-hb-idx="' + i + '" title="تحريك لأعلى">↑</button>' +
              '<button type="button" class="btn-mini" data-hb-move="down" data-hb-idx="' + i + '" title="تحريك لأسفل">↓</button>' +
              (targetType === 'staff' || targetType === 'whatsapp' ? '<button type="button" class="btn-copy-wa" data-hb-copy="' + i + '">نسخ رابط واتساب</button>' : '') +
              '<button type="button" class="btn-danger-sm" data-hb-del="' + i + '">حذف</button>' +
            '</div>' +
          '</div>' +
          '<div class="form-grid">' +
            '<div class="form-group">' +
              '<label>نص الزر (2-3 كلمات تسويقية)</label>' +
              '<input type="text" class="form-control" data-hb-idx="' + i + '" data-hb-field="label" value="' + escapeHtml(b.label || '') + '" />' +
            '</div>' +
            '<div class="form-group">' +
              '<label>لون / تصميم الزر</label>' +
              '<select class="form-control" data-hb-idx="' + i + '" data-hb-field="style">' + styleOpts + '</select>' +
            '</div>' +
            '<div class="form-group">' +
              '<label>وجهة الزر عند الضغط</label>' +
              '<select class="form-control" data-hb-idx="' + i + '" data-hb-field="targetType">' +
                '<option value="staff"' + (targetType === 'staff' ? ' selected' : '') + '>ربط حي بموظف من الفريق</option>' +
                '<option value="whatsapp"' + (targetType === 'whatsapp' ? ' selected' : '') + '>رقم واتساب مخصص مستقل</option>' +
                '<option value="url"' + (targetType === 'url' ? ' selected' : '') + '>رابط خارجي أو قسم بالموقع</option>' +
                '<option value="modal"' + (targetType === 'modal' ? ' selected' : '') + '>فتح نافذة اختيار المختص</option>' +
              '</select>' +
            '</div>' +
            (targetType === 'staff'
              ? '<div class="form-group">' +
                  '<label>الموظف المرتبط (مزامنة حية للرقم)</label>' +
                  '<select class="form-control" data-hb-idx="' + i + '" data-hb-field="staffId">' + buildStaffOptionsHtml(b.staffId) + '</select>' +
                  '<small class="live-sync-hint">' + escapeHtml(liveHint) + '</small>' +
                '</div>'
              : '') +
            (targetType === 'whatsapp'
              ? '<div class="form-group">' +
                  '<label>رقم الواتساب المخصص (بالمفتاح الدولي)</label>' +
                  '<input type="text" dir="ltr" class="form-control" data-hb-idx="' + i + '" data-hb-field="customWhatsapp" value="' + escapeHtml(b.customWhatsapp || '') + '" placeholder="967779773567" />' +
                '</div>'
              : '') +
            (targetType === 'url'
              ? '<div class="form-group">' +
                  '<label>الرابط المستهدف (URL أو #professions)</label>' +
                  '<input type="text" dir="ltr" class="form-control" data-hb-idx="' + i + '" data-hb-field="customUrl" value="' + escapeHtml(b.customUrl || '') + '" placeholder="https://..." />' +
                '</div>'
              : '') +
            (targetType === 'staff' || targetType === 'whatsapp'
              ? '<div class="form-group full-width">' +
                  '<label>رسالة الواتساب الجاهزة عند الضغط</label>' +
                  '<input type="text" class="form-control" data-hb-idx="' + i + '" data-hb-field="whatsappText" value="' + escapeHtml(b.whatsappText || '') + '" />' +
                '</div>'
              : '') +
          '</div>' +
        '</div>';
    }
    container.innerHTML = html;

    bindHeroButtonsEvents(container);
  }

  function bindHeroButtonsEvents(container) {
    var controls = container.querySelectorAll('[data-hb-field]');
    for (var i = 0; i < controls.length; i++) {
      var el = controls[i];
      var evName = (el.tagName === 'SELECT' || el.type === 'checkbox') ? 'onchange' : 'oninput';
      el[evName] = function () {
        var idx = parseInt(this.getAttribute('data-hb-idx'), 10);
        var field = this.getAttribute('data-hb-field');
        var item = draftData.heroButtons[idx];
        if (!item) return;
        item[field] = (this.type === 'checkbox') ? !!this.checked : this.value;
        persistDraft();
        if (field === 'enabled' || field === 'targetType' || field === 'staffId') {
          renderHeroButtonsEditor();
        }
      };
    }

    var moveBtns = container.querySelectorAll('[data-hb-move]');
    for (var m = 0; m < moveBtns.length; m++) {
      moveBtns[m].onclick = function () {
        var idx = parseInt(this.getAttribute('data-hb-idx'), 10);
        var dir = this.getAttribute('data-hb-move');
        var targetIdx = dir === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= draftData.heroButtons.length) return;
        var tmp = draftData.heroButtons[idx];
        draftData.heroButtons[idx] = draftData.heroButtons[targetIdx];
        draftData.heroButtons[targetIdx] = tmp;
        persistDraft();
        renderHeroButtonsEditor();
      };
    }

    var copyBtns = container.querySelectorAll('[data-hb-copy]');
    for (var c = 0; c < copyBtns.length; c++) {
      copyBtns[c].onclick = function () {
        var idx = parseInt(this.getAttribute('data-hb-copy'), 10);
        var item = draftData.heroButtons[idx];
        if (!item) return;
        var waNum = '';
        if (item.targetType === 'whatsapp' && item.customWhatsapp) {
          waNum = item.customWhatsapp;
        } else {
          var st = findStaffById(item.staffId);
          waNum = st && st.whatsapp ? st.whatsapp : draftData.site.defaultBookingWhatsApp;
        }
        copyTextToClipboard(buildWaLink(waNum, item.whatsappText || ''), 'تم نسخ رابط واتساب الزر المباشر');
      };
    }

    var delBtns = container.querySelectorAll('[data-hb-del]');
    for (var d = 0; d < delBtns.length; d++) {
      delBtns[d].onclick = function () {
        var idx = parseInt(this.getAttribute('data-hb-del'), 10);
        if (!confirm('هل تريد حذف هذا الزر من الواجهة الرئيسية؟')) return;
        draftData.heroButtons.splice(idx, 1);
        persistDraft();
        renderHeroButtonsEditor();
        showToast('تم حذف الزر.', 'success');
      };
    }
  }

  /* ============================================================
     3. Team & Numbers Editor (Live Source of Truth)
     ============================================================ */
  function compressAvatarFile(file, cb) {
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var size = 240;
        var canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        var ctx = canvas.getContext('2d');
        var minSide = Math.min(img.width, img.height);
        var sx = (img.width - minSide) / 2;
        var sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        cb(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function renderTeamEditor() {
    var container = $('teamEditorList');
    if (!container) return;
    var team = draftData.team || [];
    var html = '';
    for (var i = 0; i < team.length; i++) {
      var m = team[i];
      var enabled = m.enabled !== false;
      var initial = m.name ? String(m.name).trim().charAt(0) : 'و';
      var avatarHtml = m.photo
        ? '<img src="' + escapeHtml(m.photo) + '" alt="' + escapeHtml(m.name || '') + '" />'
        : '<span>' + escapeHtml(initial) + '</span>';

      html +=
        '<div class="admin-item-card' + (enabled ? '' : ' item-disabled') + '">' +
          '<div class="admin-item-head">' +
            '<strong>' + escapeHtml(m.name || 'موظف جديد') + ' <small class="item-id-tag">(' + escapeHtml(m.id || '') + ')</small></strong>' +
            '<div class="admin-item-actions">' +
              buildToggleHtml('data-tm-idx="' + i + '" data-tm-field="enabled"', enabled, 'ظاهر', 'مخفي') +
              '<button type="button" class="btn-copy-wa" data-tm-copy="' + i + '">نسخ رابط واتساب</button>' +
              '<button type="button" class="btn-danger-sm" data-tm-del="' + i + '">حذف</button>' +
            '</div>' +
          '</div>' +
          '<div class="form-grid">' +
            '<div class="form-group">' +
              '<label>اسم المختص</label>' +
              '<input type="text" class="form-control" data-tm-idx="' + i + '" data-tm-field="name" value="' + escapeHtml(m.name || '') + '" />' +
            '</div>' +
            '<div class="form-group">' +
              '<label>المسمى الوظيفي</label>' +
              '<input type="text" class="form-control" data-tm-idx="' + i + '" data-tm-field="role" value="' + escapeHtml(m.role || '') + '" />' +
            '</div>' +
            '<div class="form-group">' +
              '<label>القسم</label>' +
              '<input type="text" class="form-control" data-tm-idx="' + i + '" data-tm-field="department" value="' + escapeHtml(m.department || '') + '" />' +
            '</div>' +
            '<div class="form-group">' +
              '<label>رقم العرض المحلي (مثل 779773567)</label>' +
              '<input type="text" dir="ltr" class="form-control" data-tm-idx="' + i + '" data-tm-field="phone" value="' + escapeHtml(m.phone || '') + '" />' +
            '</div>' +
            '<div class="form-group">' +
              '<label>رقم الواتساب الدولي (يتزامن تلقائياً مع الخدمات والمهن)</label>' +
              '<input type="text" dir="ltr" class="form-control" data-tm-idx="' + i + '" data-tm-field="whatsapp" value="' + escapeHtml(m.whatsapp || '') + '" placeholder="967779773567" />' +
            '</div>' +
            '<div class="form-group">' +
              '<label>صورة المختص (اختياري — تُضغط تلقائياً)</label>' +
              '<div class="avatar-preview-row">' +
                '<div class="avatar-thumb">' + avatarHtml + '</div>' +
                '<label class="btn-mini admin-file-btn">رفع صورة<input type="file" accept="image/*" data-tm-photo="' + i + '" style="display:none;" /></label>' +
                (m.photo ? '<button type="button" class="btn-danger-sm" data-tm-rmphoto="' + i + '">إزالة الصورة</button>' : '') +
              '</div>' +
            '</div>' +
            '<div class="form-group full-width">' +
              '<label>نبذة قصيرة (سطر واحد دبلوماسي)</label>' +
              '<input type="text" class="form-control" data-tm-idx="' + i + '" data-tm-field="bio" value="' + escapeHtml(m.bio || '') + '" />' +
            '</div>' +
          '</div>' +
        '</div>';
    }
    container.innerHTML = html;

    var controls = container.querySelectorAll('[data-tm-field]');
    for (var j = 0; j < controls.length; j++) {
      var el = controls[j];
      var evName = (el.type === 'checkbox') ? 'onchange' : 'oninput';
      el[evName] = function () {
        var idx = parseInt(this.getAttribute('data-tm-idx'), 10);
        var field = this.getAttribute('data-tm-field');
        var member = draftData.team[idx];
        if (!member) return;
        member[field] = (this.type === 'checkbox') ? !!this.checked : this.value;
        persistDraft();
        if (field === 'enabled') {
          renderTeamEditor();
        }
        if (field === 'name' || field === 'whatsapp') {
          renderHeroButtonsEditor();
          renderServicesEditor();
          renderProfessionsEditor();
        }
      };
    }

    var copyBtns = container.querySelectorAll('[data-tm-copy]');
    for (var c = 0; c < copyBtns.length; c++) {
      copyBtns[c].onclick = function () {
        var idx = parseInt(this.getAttribute('data-tm-copy'), 10);
        var m = draftData.team[idx];
        if (!m) return;
        var msg = 'مرحباً أستاذ ' + (m.name || '') + '، أتواصل معكم عبر منصة وكالة الوسيط أون لاين.';
        copyTextToClipboard(buildWaLink(m.whatsapp || m.phone, msg), 'تم نسخ رابط واتساب ' + (m.name || 'الموظف'));
      };
    }

    var photoInputs = container.querySelectorAll('[data-tm-photo]');
    for (var p = 0; p < photoInputs.length; p++) {
      photoInputs[p].onchange = function () {
        var idx = parseInt(this.getAttribute('data-tm-photo'), 10);
        if (!this.files || !this.files[0]) return;
        compressAvatarFile(this.files[0], function (dataUrl) {
          draftData.team[idx].photo = dataUrl;
          persistDraft();
          renderTeamEditor();
          showToast('تم حفظ صورة المختص بنجاح.', 'success');
        });
      };
    }

    var rmPhotoBtns = container.querySelectorAll('[data-tm-rmphoto]');
    for (var r = 0; r < rmPhotoBtns.length; r++) {
      rmPhotoBtns[r].onclick = function () {
        var idx = parseInt(this.getAttribute('data-tm-rmphoto'), 10);
        draftData.team[idx].photo = '';
        persistDraft();
        renderTeamEditor();
      };
    }

    var delBtns = container.querySelectorAll('[data-tm-del]');
    for (var d = 0; d < delBtns.length; d++) {
      delBtns[d].onclick = function () {
        var idx = parseInt(this.getAttribute('data-tm-del'), 10);
        if (!confirm('هل تريد حذف هذا الموظف من القائمة؟')) return;
        draftData.team.splice(idx, 1);
        persistDraft();
        renderTeamEditor();
        renderHeroButtonsEditor();
        renderServicesEditor();
        renderProfessionsEditor();
        showToast('تم حذف الموظف.', 'success');
      };
    }
  }

  /* ============================================================
     4. Services Editor (linkType + showStaff + Live Sync + Copy WA)
     ============================================================ */
  function getServiceStaffIds(srv) {
    if (srv.staffIds && srv.staffIds.length) return srv.staffIds;
    if (srv.staffId) return [srv.staffId];
    return [];
  }

  function renderServicesEditor() {
    var container = $('servicesEditorList');
    if (!container) return;
    var services = draftData.services || [];
    var team = draftData.team || [];
    var html = '';

    for (var i = 0; i < services.length; i++) {
      var s = services[i];
      var enabled = s.enabled !== false;
      var linkType = s.linkType || 'staff';
      var showStaff = s.showStaff !== false;
      var selectedIds = getServiceStaffIds(s);

      var multiStaffHtml = '';
      for (var t = 0; t < team.length; t++) {
        var mem = team[t];
        var isSel = selectedIds.indexOf(mem.id) !== -1;
        multiStaffHtml +=
          '<label class="staff-multi-chip' + (isSel ? ' selected' : '') + '">' +
            '<input type="checkbox" data-srv-staff-idx="' + i + '" value="' + escapeHtml(mem.id) + '"' + (isSel ? ' checked' : '') + ' />' +
            '<span>' + escapeHtml(mem.name) + ' (' + escapeHtml(mem.phone || mem.whatsapp || '') + ')</span>' +
          '</label>';
      }

      html +=
        '<div class="admin-item-card' + (enabled ? '' : ' item-disabled') + '">' +
          '<div class="admin-item-head">' +
            '<strong>' + (i + 1) + '. ' + escapeHtml(s.title || 'خدمة جديدة') + '</strong>' +
            '<div class="admin-item-actions">' +
              buildToggleHtml('data-srv-idx="' + i + '" data-srv-field="enabled"', enabled, 'مفعّلة', 'مخفية') +
              (linkType !== 'url' ? '<button type="button" class="btn-copy-wa" data-srv-copy="' + i + '">نسخ رابط واتساب</button>' : '') +
              '<button type="button" class="btn-danger-sm" data-srv-del="' + i + '">حذف</button>' +
            '</div>' +
          '</div>' +
          '<div class="form-grid">' +
            '<div class="form-group">' +
              '<label>اسم الخدمة</label>' +
              '<input type="text" class="form-control" data-srv-idx="' + i + '" data-srv-field="title" value="' + escapeHtml(s.title || '') + '" />' +
            '</div>' +
            '<div class="form-group">' +
              '<label>الشارة التسويقية (Badge)</label>' +
              '<input type="text" class="form-control" data-srv-idx="' + i + '" data-srv-field="badge" value="' + escapeHtml(s.badge || '') + '" />' +
            '</div>' +
            '<div class="form-group">' +
              '<label>الأيقونة</label>' +
              '<select class="form-control" data-srv-idx="' + i + '" data-srv-field="icon">' + buildIconOptionsHtml(s.icon) + '</select>' +
            '</div>' +
            '<div class="form-group">' +
              '<label>طريقة الربط والوجهة</label>' +
              '<select class="form-control" data-srv-idx="' + i + '" data-srv-field="linkType">' +
                '<option value="staff"' + (linkType === 'staff' ? ' selected' : '') + '>ربط بموظف أو أكثر (تزامن حي للأرقام)</option>' +
                '<option value="whatsapp"' + (linkType === 'whatsapp' ? ' selected' : '') + '>رقم واتساب مخصص مستقل</option>' +
                '<option value="url"' + (linkType === 'url' ? ' selected' : '') + '>رابط خارجي</option>' +
              '</select>' +
            '</div>' +
            (linkType === 'staff'
              ? '<div class="form-group full-width">' +
                  '<label>اختر الموظف أو الموظفين المسؤولين عن هذه الخدمة (يمكن اختيار أكثر من موظف):</label>' +
                  '<div class="staff-multi-grid">' + multiStaffHtml + '</div>' +
                '</div>' +
                '<div class="form-group full-width">' +
                  buildToggleHtml('data-srv-idx="' + i + '" data-srv-field="showStaff"', showStaff, 'إظهار بطاقة الموظف في الخدمة', 'إخفاء بطاقة الموظف (زر مباشر فقط)') +
                '</div>'
              : '') +
            (linkType === 'whatsapp'
              ? '<div class="form-group">' +
                  '<label>رقم الواتساب المستقل (بالمفتاح الدولي)</label>' +
                  '<input type="text" dir="ltr" class="form-control" data-srv-idx="' + i + '" data-srv-field="customWhatsapp" value="' + escapeHtml(s.customWhatsapp || '') + '" placeholder="967783183888" />' +
                '</div>'
              : '') +
            (linkType === 'url'
              ? '<div class="form-group">' +
                  '<label>الرابط الخارجي</label>' +
                  '<input type="text" dir="ltr" class="form-control" data-srv-idx="' + i + '" data-srv-field="customUrl" value="' + escapeHtml(s.customUrl || '') + '" placeholder="https://..." />' +
                '</div>'
              : '') +
            '<div class="form-group full-width">' +
              '<label>وصف الخدمة</label>' +
              '<textarea class="form-control" data-srv-idx="' + i + '" data-srv-field="description">' + escapeHtml(s.description || '') + '</textarea>' +
            '</div>' +
            (linkType !== 'url'
              ? '<div class="form-group full-width">' +
                  '<label>رسالة الواتساب التلقائية</label>' +
                  '<input type="text" class="form-control" data-srv-idx="' + i + '" data-srv-field="whatsappText" value="' + escapeHtml(s.whatsappText || '') + '" />' +
                '</div>'
              : '') +
          '</div>' +
        '</div>';
    }
    container.innerHTML = html;

    var controls = container.querySelectorAll('[data-srv-field]');
    for (var j = 0; j < controls.length; j++) {
      var el = controls[j];
      var evName = (el.tagName === 'SELECT' || el.type === 'checkbox') ? 'onchange' : 'oninput';
      el[evName] = function () {
        var idx = parseInt(this.getAttribute('data-srv-idx'), 10);
        var field = this.getAttribute('data-srv-field');
        var srv = draftData.services[idx];
        if (!srv) return;
        srv[field] = (this.type === 'checkbox') ? !!this.checked : this.value;
        persistDraft();
        if (field === 'enabled' || field === 'linkType' || field === 'showStaff') {
          renderServicesEditor();
        }
      };
    }

    var staffBoxes = container.querySelectorAll('[data-srv-staff-idx]');
    for (var sb = 0; sb < staffBoxes.length; sb++) {
      staffBoxes[sb].onchange = function () {
        var idx = parseInt(this.getAttribute('data-srv-staff-idx'), 10);
        var sid = this.value;
        var srv = draftData.services[idx];
        if (!srv) return;
        var current = getServiceStaffIds(srv).slice();
        var pos = current.indexOf(sid);
        if (this.checked && pos === -1) current.push(sid);
        else if (!this.checked && pos !== -1) current.splice(pos, 1);
        srv.staffIds = current;
        srv.staffId = current.length ? current[0] : '';
        persistDraft();
        renderServicesEditor();
      };
    }

    var copyBtns = container.querySelectorAll('[data-srv-copy]');
    for (var c = 0; c < copyBtns.length; c++) {
      copyBtns[c].onclick = function () {
        var idx = parseInt(this.getAttribute('data-srv-copy'), 10);
        var srv = draftData.services[idx];
        if (!srv) return;
        var waNum = '';
        if (srv.linkType === 'whatsapp' && srv.customWhatsapp) {
          waNum = srv.customWhatsapp;
        } else {
          var ids = getServiceStaffIds(srv);
          var st = ids.length ? findStaffById(ids[0]) : null;
          waNum = st && st.whatsapp ? st.whatsapp : draftData.site.defaultBookingWhatsApp;
        }
        copyTextToClipboard(buildWaLink(waNum, srv.whatsappText || ''), 'تم نسخ رابط واتساب خدمة «' + (srv.title || '') + '»');
      };
    }

    var delBtns = container.querySelectorAll('[data-srv-del]');
    for (var d = 0; d < delBtns.length; d++) {
      delBtns[d].onclick = function () {
        var idx = parseInt(this.getAttribute('data-srv-del'), 10);
        if (!confirm('هل تريد حذف هذه الخدمة؟')) return;
        draftData.services.splice(idx, 1);
        persistDraft();
        renderServicesEditor();
        showToast('تم حذف الخدمة.', 'success');
      };
    }
  }

  /* ============================================================
     5. Professions & PDFs & Quiz Editor
     ============================================================ */
  function renderProfessionsEditor() {
    var container = $('professionsEditorList');
    if (!container) return;
    var list = draftData.professions || [];
    var html = '';
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      var enabled = p.enabled !== false;
      var useCustom = !!p.useCustomPhone;
      var liveStaff = findStaffById(p.staffId);
      var liveHint = liveStaff ? ('متزامن حياً مع: ' + liveStaff.name + ' (' + (liveStaff.whatsapp || '') + ')') : 'يستخدم الرقم الافتراضي';
      var quiz = p.quiz || [];

      var quizHtml = '';
      for (var q = 0; q < quiz.length; q++) {
        var qq = quiz[q];
        var opts = qq.options || ['', '', '', ''];
        quizHtml +=
          '<div class="quiz-editor-card">' +
            '<div class="quiz-editor-head">' +
              '<strong>سؤال #' + (q + 1) + '</strong>' +
              '<button type="button" class="btn-danger-sm" data-pq-del="' + i + ':' + q + '">حذف السؤال</button>' +
            '</div>' +
            '<input type="text" class="form-control" style="margin-bottom:8px;" data-pq-p="' + i + '" data-pq-q="' + q + '" data-pq-field="q" value="' + escapeHtml(qq.q || '') + '" placeholder="نص السؤال" />' +
            '<div class="form-grid">' +
              '<input type="text" class="form-control" data-pq-p="' + i + '" data-pq-q="' + q + '" data-pq-opt="0" value="' + escapeHtml(opts[0] || '') + '" placeholder="الخيار 1" />' +
              '<input type="text" class="form-control" data-pq-p="' + i + '" data-pq-q="' + q + '" data-pq-opt="1" value="' + escapeHtml(opts[1] || '') + '" placeholder="الخيار 2" />' +
              '<input type="text" class="form-control" data-pq-p="' + i + '" data-pq-q="' + q + '" data-pq-opt="2" value="' + escapeHtml(opts[2] || '') + '" placeholder="الخيار 3" />' +
              '<input type="text" class="form-control" data-pq-p="' + i + '" data-pq-q="' + q + '" data-pq-opt="3" value="' + escapeHtml(opts[3] || '') + '" placeholder="الخيار 4" />' +
            '</div>' +
            '<div class="quiz-answer-row">' +
              '<label>الإجابة الصحيحة:</label>' +
              '<select class="form-control form-control-inline" data-pq-p="' + i + '" data-pq-q="' + q + '" data-pq-field="answer">' +
                '<option value="0"' + (qq.answer === 0 ? ' selected' : '') + '>الخيار 1</option>' +
                '<option value="1"' + (qq.answer === 1 ? ' selected' : '') + '>الخيار 2</option>' +
                '<option value="2"' + (qq.answer === 2 ? ' selected' : '') + '>الخيار 3</option>' +
                '<option value="3"' + (qq.answer === 3 ? ' selected' : '') + '>الخيار 4</option>' +
              '</select>' +
            '</div>' +
          '</div>';
      }

      html +=
        '<div class="admin-item-card' + (enabled ? '' : ' item-disabled') + '">' +
          '<div class="admin-item-head">' +
            '<strong>' + escapeHtml(p.title || 'مهنة جديدة') + '</strong>' +
            '<div class="admin-item-actions">' +
              buildToggleHtml('data-pr-idx="' + i + '" data-pr-field="enabled"', enabled, 'ظاهرة', 'مخفية') +
              '<button type="button" class="btn-danger-sm" data-pr-del="' + i + '">حذف</button>' +
            '</div>' +
          '</div>' +
          '<div class="form-grid">' +
            '<div class="form-group">' +
              '<label>اسم المهنة</label>' +
              '<input type="text" class="form-control" data-pr-idx="' + i + '" data-pr-field="title" value="' + escapeHtml(p.title || '') + '" />' +
            '</div>' +
            '<div class="form-group">' +
              '<label>التصنيف</label>' +
              '<input type="text" class="form-control" data-pr-idx="' + i + '" data-pr-field="category" value="' + escapeHtml(p.category || '') + '" />' +
            '</div>' +
            '<div class="form-group">' +
              '<label>مسار ملف الـ PDF</label>' +
              '<input type="text" dir="ltr" class="form-control" data-pr-idx="' + i + '" data-pr-field="pdfPath" value="' + escapeHtml(p.pdfPath || '') + '" />' +
            '</div>' +
            '<div class="form-group">' +
              '<label>الأيقونة</label>' +
              '<select class="form-control" data-pr-idx="' + i + '" data-pr-field="icon">' + buildIconOptionsHtml(p.icon) + '</select>' +
            '</div>' +
            '<div class="form-group">' +
              '<label>عدد الصفحات</label>' +
              '<input type="number" class="form-control" data-pr-idx="' + i + '" data-pr-field="pages" value="' + escapeHtml(p.pages || 0) + '" />' +
            '</div>' +
            '<div class="form-group">' +
              '<label>شارة الملحق / الأسئلة</label>' +
              '<input type="text" class="form-control" data-pr-idx="' + i + '" data-pr-field="extraBadge" value="' + escapeHtml(p.extraBadge || '') + '" />' +
            '</div>' +
            '<div class="form-group">' +
              '<label>المختص المسؤول (تزامن حي للرقم)</label>' +
              '<select class="form-control" data-pr-idx="' + i + '" data-pr-field="staffId">' + buildStaffOptionsHtml(p.staffId) + '</select>' +
              '<small class="live-sync-hint">' + escapeHtml(liveHint) + '</small>' +
            '</div>' +
            '<div class="form-group form-group-center">' +
              buildToggleHtml('data-pr-idx="' + i + '" data-pr-field="useCustomPhone"', useCustom, 'رقم مخصص بديل', 'يستخدم رقم المختص') +
            '</div>' +
            (useCustom
              ? '<div class="form-group">' +
                  '<label>اسم المختص البديل</label>' +
                  '<input type="text" class="form-control" data-pr-idx="' + i + '" data-pr-field="customName" value="' + escapeHtml(p.customName || '') + '" />' +
                '</div>' +
                '<div class="form-group">' +
                  '<label>رقم الواتساب البديل (بالمفتاح الدولي)</label>' +
                  '<input type="text" dir="ltr" class="form-control" data-pr-idx="' + i + '" data-pr-field="customWhatsapp" value="' + escapeHtml(p.customWhatsapp || '') + '" />' +
                '</div>'
              : '') +
            '<div class="form-group full-width">' +
              '<label>وصف الدليل</label>' +
              '<textarea class="form-control" data-pr-idx="' + i + '" data-pr-field="description">' + escapeHtml(p.description || '') + '</textarea>' +
            '</div>' +
          '</div>' +
          '<details class="quiz-details">' +
            '<summary class="quiz-summary">إدارة أسئلة الاختبار السريع (' + quiz.length + ' أسئلة)</summary>' +
            '<div class="quiz-editor-body">' +
              quizHtml +
              '<button type="button" class="btn-mini" style="margin-top:10px;" data-pq-add="' + i + '">+ إضافة سؤال جديد لهذه المهنة</button>' +
            '</div>' +
          '</details>' +
        '</div>';
    }
    container.innerHTML = html;

    var controls = container.querySelectorAll('[data-pr-field]');
    for (var j = 0; j < controls.length; j++) {
      var el = controls[j];
      var evName = (el.tagName === 'SELECT' || el.type === 'checkbox') ? 'onchange' : 'oninput';
      el[evName] = function () {
        var idx = parseInt(this.getAttribute('data-pr-idx'), 10);
        var field = this.getAttribute('data-pr-field');
        var pr = draftData.professions[idx];
        if (!pr) return;
        if (this.type === 'checkbox') {
          pr[field] = !!this.checked;
        } else if (field === 'pages') {
          pr[field] = parseInt(this.value, 10) || 0;
        } else {
          pr[field] = this.value;
        }
        persistDraft();
        if (field === 'enabled' || field === 'useCustomPhone' || field === 'staffId') {
          renderProfessionsEditor();
        }
      };
    }

    var pqFields = container.querySelectorAll('[data-pq-field]');
    for (var f = 0; f < pqFields.length; f++) {
      var fel = pqFields[f];
      fel[fel.tagName === 'SELECT' ? 'onchange' : 'oninput'] = function () {
        var pIdx = parseInt(this.getAttribute('data-pq-p'), 10);
        var qIdx = parseInt(this.getAttribute('data-pq-q'), 10);
        var field = this.getAttribute('data-pq-field');
        var qObj = draftData.professions[pIdx].quiz[qIdx];
        if (!qObj) return;
        qObj[field] = (field === 'answer') ? (parseInt(this.value, 10) || 0) : this.value;
        persistDraft();
      };
    }

    var pqOpts = container.querySelectorAll('[data-pq-opt]');
    for (var o = 0; o < pqOpts.length; o++) {
      pqOpts[o].oninput = function () {
        var pIdx = parseInt(this.getAttribute('data-pq-p'), 10);
        var qIdx = parseInt(this.getAttribute('data-pq-q'), 10);
        var oIdx = parseInt(this.getAttribute('data-pq-opt'), 10);
        draftData.professions[pIdx].quiz[qIdx].options[oIdx] = this.value;
        persistDraft();
      };
    }

    var pqAdds = container.querySelectorAll('[data-pq-add]');
    for (var a = 0; a < pqAdds.length; a++) {
      pqAdds[a].onclick = function () {
        var pIdx = parseInt(this.getAttribute('data-pq-add'), 10);
        if (!draftData.professions[pIdx].quiz) draftData.professions[pIdx].quiz = [];
        draftData.professions[pIdx].quiz.push({ q: 'سؤال جديد؟', options: ['خيار 1', 'خيار 2', 'خيار 3', 'خيار 4'], answer: 0 });
        persistDraft();
        renderProfessionsEditor();
      };
    }

    var pqDels = container.querySelectorAll('[data-pq-del]');
    for (var d = 0; d < pqDels.length; d++) {
      pqDels[d].onclick = function () {
        var parts = this.getAttribute('data-pq-del').split(':');
        var pIdx = parseInt(parts[0], 10);
        var qIdx = parseInt(parts[1], 10);
        draftData.professions[pIdx].quiz.splice(qIdx, 1);
        persistDraft();
        renderProfessionsEditor();
      };
    }

    var delBtns = container.querySelectorAll('[data-pr-del]');
    for (var x = 0; x < delBtns.length; x++) {
      delBtns[x].onclick = function () {
        var idx = parseInt(this.getAttribute('data-pr-del'), 10);
        if (!confirm('هل تريد حذف هذه المهنة؟')) return;
        draftData.professions.splice(idx, 1);
        persistDraft();
        renderProfessionsEditor();
        showToast('تم حذف المهنة.', 'success');
      };
    }
  }

  /* ============================================================
     6. General Settings & Announcement
     ============================================================ */
  function bindSettingsForm() {
    var s = draftData.site;
    $('setAgencyName').value = s.agencyName || '';
    if ($('setAddress')) $('setAddress').value = s.address || '';
    $('setShortName').value = s.shortName || '';
    $('setHeroBadge').value = s.heroBadge || '';
    $('setHeroTitle').value = s.heroTitle || '';
    $('setHeroSubtitle').value = s.heroSubtitle || '';
    $('setTrustItems').value = (s.trustItems || []).join(' , ');
    $('setDefaultWA').value = s.defaultBookingWhatsApp || '';
    $('setBookingMode').value = s.mainBookingMode || 'modal';
    $('setModalTitle').value = s.bookingModalTitle || '';
    $('setModalSubtitle').value = s.bookingModalSubtitle || '';
    $('setAdminPin').value = s.adminPin || '1234';
    $('setAboutBadge').value = s.aboutBadge || '';
    $('setAboutTitle').value = s.aboutTitle || '';
    $('setAboutText').value = s.aboutText || '';
    $('setFooterAbout').value = s.footerAbout || '';
    $('setDisclaimer').value = s.disclaimer || '';

    var annOn = !!(s.announcement && s.announcement.enabled);
    $('setAnnEnabled').checked = annOn;
    if ($('annEnabledWrap')) $('annEnabledWrap').className = 'toggle-label' + (annOn ? '' : ' off');
    $('setAnnText').value = (s.announcement && s.announcement.text) || '';
    $('setAnnLinkText').value = (s.announcement && s.announcement.linkText) || '';
    $('setAnnLinkUrl').value = (s.announcement && s.announcement.linkUrl) || '#booking';

    function bindInput(id, setter) {
      var el = $(id);
      if (!el) return;
      el[el.tagName === 'SELECT' || el.type === 'checkbox' ? 'onchange' : 'oninput'] = function () {
        setter(el.type === 'checkbox' ? !!el.checked : el.value);
        persistDraft();
      };
    }

    bindInput('setAgencyName', function (v) { draftData.site.agencyName = v; });
    bindInput('setAddress', function (v) { draftData.site.address = v; });
    bindInput('setShortName', function (v) { draftData.site.shortName = v; });
    bindInput('setHeroBadge', function (v) { draftData.site.heroBadge = v; });
    bindInput('setHeroTitle', function (v) { draftData.site.heroTitle = v; });
    bindInput('setHeroSubtitle', function (v) { draftData.site.heroSubtitle = v; });
    bindInput('setTrustItems', function (v) {
      var parts = v.split(/[,،\n]/);
      var clean = [];
      for (var i = 0; i < parts.length; i++) {
        var t = parts[i].trim();
        if (t) clean.push(t);
      }
      draftData.site.trustItems = clean;
    });
    bindInput('setDefaultWA', function (v) { draftData.site.defaultBookingWhatsApp = cleanDigits(v); });
    bindInput('setBookingMode', function (v) { draftData.site.mainBookingMode = v; });
    bindInput('setModalTitle', function (v) { draftData.site.bookingModalTitle = v; });
    bindInput('setModalSubtitle', function (v) { draftData.site.bookingModalSubtitle = v; });
    bindInput('setAdminPin', function (v) { draftData.site.adminPin = v.trim() || '1234'; });
    bindInput('setAboutBadge', function (v) { draftData.site.aboutBadge = v; });
    bindInput('setAboutTitle', function (v) { draftData.site.aboutTitle = v; });
    bindInput('setAboutText', function (v) { draftData.site.aboutText = v; });
    bindInput('setFooterAbout', function (v) { draftData.site.footerAbout = v; });
    bindInput('setDisclaimer', function (v) { draftData.site.disclaimer = v; });

    bindInput('setAnnEnabled', function (v) {
      draftData.site.announcement.enabled = v;
      draftData.site.visibility.announcement = v;
      if ($('annEnabledWrap')) $('annEnabledWrap').className = 'toggle-label' + (v ? '' : ' off');
      renderVisibilitySwitches();
    });
    bindInput('setAnnText', function (v) { draftData.site.announcement.text = v; });
    bindInput('setAnnLinkText', function (v) { draftData.site.announcement.linkText = v; });
    bindInput('setAnnLinkUrl', function (v) { draftData.site.announcement.linkUrl = v; });
  }

  /* ============================================================
     7. Checklist, FAQs, Testimonials, Channels
     ============================================================ */
  function renderChecklistEditor() {
    var container = $('checklistEditorList');
    if (!container) return;
    var list = draftData.checklist || [];
    var html = '';
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      html +=
        '<div class="admin-item-card">' +
          '<div class="admin-item-head">' +
            '<strong>بند #' + (i + 1) + '</strong>' +
            '<button type="button" class="btn-danger-sm" data-chk-del="' + i + '">حذف</button>' +
          '</div>' +
          '<div class="form-grid">' +
            '<div class="form-group">' +
              '<label>العنوان</label>' +
              '<input type="text" class="form-control" data-chk-idx="' + i + '" data-chk-field="title" value="' + escapeHtml(item.title || '') + '" />' +
            '</div>' +
            '<div class="form-group">' +
              '<label>التفصيل</label>' +
              '<input type="text" class="form-control" data-chk-idx="' + i + '" data-chk-field="note" value="' + escapeHtml(item.note || '') + '" />' +
            '</div>' +
          '</div>' +
        '</div>';
    }
    container.innerHTML = html;

    var controls = container.querySelectorAll('[data-chk-field]');
    for (var j = 0; j < controls.length; j++) {
      controls[j].oninput = function () {
        var idx = parseInt(this.getAttribute('data-chk-idx'), 10);
        draftData.checklist[idx][this.getAttribute('data-chk-field')] = this.value;
        persistDraft();
      };
    }
    var dels = container.querySelectorAll('[data-chk-del]');
    for (var d = 0; d < dels.length; d++) {
      dels[d].onclick = function () {
        draftData.checklist.splice(parseInt(this.getAttribute('data-chk-del'), 10), 1);
        persistDraft();
        renderChecklistEditor();
      };
    }
  }

  function renderFaqsEditor() {
    var container = $('faqsEditorList');
    if (!container) return;
    var list = draftData.faqs || [];
    var html = '';
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var enabled = item.enabled !== false;
      html +=
        '<div class="admin-item-card' + (enabled ? '' : ' item-disabled') + '">' +
          '<div class="admin-item-head">' +
            '<strong>سؤال #' + (i + 1) + '</strong>' +
            '<div class="admin-item-actions">' +
              buildToggleHtml('data-faq-idx="' + i + '" data-faq-field="enabled"', enabled, 'ظاهر', 'مخفي') +
              '<button type="button" class="btn-danger-sm" data-faq-del="' + i + '">حذف</button>' +
            '</div>' +
          '</div>' +
          '<div class="form-grid">' +
            '<div class="form-group full-width">' +
              '<label>السؤال</label>' +
              '<input type="text" class="form-control" data-faq-idx="' + i + '" data-faq-field="q" value="' + escapeHtml(item.q || '') + '" />' +
            '</div>' +
            '<div class="form-group full-width">' +
              '<label>الإجابة</label>' +
              '<textarea class="form-control" data-faq-idx="' + i + '" data-faq-field="a">' + escapeHtml(item.a || '') + '</textarea>' +
            '</div>' +
          '</div>' +
        '</div>';
    }
    container.innerHTML = html;

    var controls = container.querySelectorAll('[data-faq-field]');
    for (var j = 0; j < controls.length; j++) {
      var el = controls[j];
      el[el.type === 'checkbox' ? 'onchange' : 'oninput'] = function () {
        var idx = parseInt(this.getAttribute('data-faq-idx'), 10);
        var field = this.getAttribute('data-faq-field');
        draftData.faqs[idx][field] = (this.type === 'checkbox') ? !!this.checked : this.value;
        persistDraft();
        if (field === 'enabled') renderFaqsEditor();
      };
    }
    var dels = container.querySelectorAll('[data-faq-del]');
    for (var d = 0; d < dels.length; d++) {
      dels[d].onclick = function () {
        draftData.faqs.splice(parseInt(this.getAttribute('data-faq-del'), 10), 1);
        persistDraft();
        renderFaqsEditor();
      };
    }
  }

  function renderTestimonialsEditor() {
    var container = $('testimonialsEditorList');
    if (!container) return;
    var list = draftData.testimonials || [];
    var html = '';
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var enabled = item.enabled !== false;
      html +=
        '<div class="admin-item-card' + (enabled ? '' : ' item-disabled') + '">' +
          '<div class="admin-item-head">' +
            '<strong>' + escapeHtml(item.name || 'عميل') + '</strong>' +
            '<div class="admin-item-actions">' +
              buildToggleHtml('data-tst-idx="' + i + '" data-tst-field="enabled"', enabled, 'ظاهر', 'مخفي') +
              '<button type="button" class="btn-danger-sm" data-tst-del="' + i + '">حذف</button>' +
            '</div>' +
          '</div>' +
          '<div class="form-grid">' +
            '<div class="form-group">' +
              '<label>اسم العميل</label>' +
              '<input type="text" class="form-control" data-tst-idx="' + i + '" data-tst-field="name" value="' + escapeHtml(item.name || '') + '" />' +
            '</div>' +
            '<div class="form-group">' +
              '<label>المهنة / الخدمة</label>' +
              '<input type="text" class="form-control" data-tst-idx="' + i + '" data-tst-field="profession" value="' + escapeHtml(item.profession || '') + '" />' +
            '</div>' +
            '<div class="form-group full-width">' +
              '<label>نص الرأي</label>' +
              '<textarea class="form-control" data-tst-idx="' + i + '" data-tst-field="text">' + escapeHtml(item.text || '') + '</textarea>' +
            '</div>' +
          '</div>' +
        '</div>';
    }
    container.innerHTML = html;

    var controls = container.querySelectorAll('[data-tst-field]');
    for (var j = 0; j < controls.length; j++) {
      var el = controls[j];
      el[el.type === 'checkbox' ? 'onchange' : 'oninput'] = function () {
        var idx = parseInt(this.getAttribute('data-tst-idx'), 10);
        var field = this.getAttribute('data-tst-field');
        draftData.testimonials[idx][field] = (this.type === 'checkbox') ? !!this.checked : this.value;
        persistDraft();
        if (field === 'enabled') renderTestimonialsEditor();
      };
    }
    var dels = container.querySelectorAll('[data-tst-del]');
    for (var d = 0; d < dels.length; d++) {
      dels[d].onclick = function () {
        draftData.testimonials.splice(parseInt(this.getAttribute('data-tst-del'), 10), 1);
        persistDraft();
        renderTestimonialsEditor();
      };
    }
  }

  function renderChannelsEditor() {
    var container = $('channelsEditorList');
    if (!container) return;
    var list = draftData.channels || [];
    var html = '';
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var enabled = item.enabled !== false;
      var typeOpts = '';
      for (var t = 0; t < CHANNEL_TYPES.length; t++) {
        var ct = CHANNEL_TYPES[t];
        typeOpts += '<option value="' + ct.value + '"' + (item.type === ct.value ? ' selected' : '') + '>' + ct.label + '</option>';
      }
      html +=
        '<div class="admin-item-card' + (enabled ? '' : ' item-disabled') + '">' +
          '<div class="admin-item-head">' +
            '<strong>' + escapeHtml(item.name || 'قناة') + '</strong>' +
            '<div class="admin-item-actions">' +
              buildToggleHtml('data-ch-idx="' + i + '" data-ch-field="enabled"', enabled, 'ظاهرة', 'مخفية') +
              '<button type="button" class="btn-danger-sm" data-ch-del="' + i + '">حذف</button>' +
            '</div>' +
          '</div>' +
          '<div class="form-grid">' +
            '<div class="form-group">' +
              '<label>اسم القناة</label>' +
              '<input type="text" class="form-control" data-ch-idx="' + i + '" data-ch-field="name" value="' + escapeHtml(item.name || '') + '" />' +
            '</div>' +
            '<div class="form-group">' +
              '<label>النوع</label>' +
              '<select class="form-control" data-ch-idx="' + i + '" data-ch-field="type">' + typeOpts + '</select>' +
            '</div>' +
            '<div class="form-group">' +
              '<label>المعرّف أو العنوان المختصر</label>' +
              '<input type="text" class="form-control" data-ch-idx="' + i + '" data-ch-field="handle" value="' + escapeHtml(item.handle || '') + '" />' +
            '</div>' +
            '<div class="form-group">' +
              '<label>الرابط الكامل</label>' +
              '<input type="text" dir="ltr" class="form-control" data-ch-idx="' + i + '" data-ch-field="url" value="' + escapeHtml(item.url || '') + '" />' +
            '</div>' +
            '<div class="form-group full-width">' +
              '<label>وصف قصير</label>' +
              '<input type="text" class="form-control" data-ch-idx="' + i + '" data-ch-field="description" value="' + escapeHtml(item.description || '') + '" />' +
            '</div>' +
          '</div>' +
        '</div>';
    }
    container.innerHTML = html;

    var controls = container.querySelectorAll('[data-ch-field]');
    for (var j = 0; j < controls.length; j++) {
      var el = controls[j];
      el[el.tagName === 'SELECT' || el.type === 'checkbox' ? 'onchange' : 'oninput'] = function () {
        var idx = parseInt(this.getAttribute('data-ch-idx'), 10);
        var field = this.getAttribute('data-ch-field');
        draftData.channels[idx][field] = (this.type === 'checkbox') ? !!this.checked : this.value;
        persistDraft();
        if (field === 'enabled') renderChannelsEditor();
      };
    }
    var dels = container.querySelectorAll('[data-ch-del]');
    for (var d = 0; d < dels.length; d++) {
      dels[d].onclick = function () {
        draftData.channels.splice(parseInt(this.getAttribute('data-ch-del'), 10), 1);
        persistDraft();
        renderChannelsEditor();
      };
    }
  }

  /* ============================================================
     8. QR Generator (Unified API) & GitHub Direct API Publish (Both Files)
     ============================================================ */
  function renderQrCode() {
    var canvas = $('qrCanvas');
    var urlInput = $('qrUrlInput');
    var capInput = $('qrCaptionInput');
    var capOut = $('qrPreviewCaption');
    if (!canvas || !window.AlWaseetQR || typeof window.AlWaseetQR.renderToCanvas !== 'function') return;
    var defaultUrl = window.location.protocol === 'file:'
      ? 'https://alwaseet-online.github.io/alwaseet-platform/'
      : window.location.href.replace(/admin\.html.*$/i, '');
    var url = (urlInput && urlInput.value.trim()) || defaultUrl;
    if (urlInput && !urlInput.value.trim()) urlInput.value = url;
    if (capOut && capInput) capOut.textContent = capInput.value || '';
    try {
      window.AlWaseetQR.renderToCanvas(canvas, url, {
        scale: 7,
        fg: '#063B2D',
        bg: '#FFFFFF'
      });
    } catch (e) {
      showToast('تعذر توليد الباركود: تأكد أن الرابط ليس طويلاً جداً.', 'error');
    }
  }

  function loadGithubConfig() {
    try {
      var raw = window.localStorage.getItem(GH_CONFIG_KEY);
      if (!raw) return;
      var cfg = JSON.parse(raw);
      if ($('ghOwner')) $('ghOwner').value = cfg.owner || '';
      if ($('ghRepo')) $('ghRepo').value = cfg.repo || '';
      if ($('ghBranch')) $('ghBranch').value = cfg.branch || 'main';
      if ($('ghPath')) $('ghPath').value = cfg.path || 'data.json';
      if ($('ghToken')) $('ghToken').value = cfg.token || '';
    } catch (e) {}
  }

  function saveGithubConfig() {
    var cfg = {
      owner: $('ghOwner').value.trim(),
      repo: $('ghRepo').value.trim(),
      branch: $('ghBranch').value.trim() || 'main',
      path: $('ghPath').value.trim() || 'data.json',
      token: $('ghToken').value.trim()
    };
    try {
      window.localStorage.setItem(GH_CONFIG_KEY, JSON.stringify(cfg));
      showToast('تم حفظ إعدادات GitHub محلياً.', 'success');
    } catch (e) {}
    return cfg;
  }

  function toBase64Utf8(str) {
    return window.btoa(unescape(encodeURIComponent(str)));
  }

  function pushSingleFileToGithub(cfg, filePath, contentStr, commitMsg, cb) {
    var apiUrl = 'https://api.github.com/repos/' + encodeURIComponent(cfg.owner) + '/' + encodeURIComponent(cfg.repo) + '/contents/' + filePath;
    var xhrGet = new XMLHttpRequest();
    xhrGet.open('GET', apiUrl + '?ref=' + encodeURIComponent(cfg.branch), true);
    xhrGet.setRequestHeader('Authorization', 'token ' + cfg.token);
    xhrGet.setRequestHeader('Accept', 'application/vnd.github.v3+json');
    xhrGet.onreadystatechange = function () {
      if (xhrGet.readyState !== 4) return;
      var sha = null;
      if (xhrGet.status >= 200 && xhrGet.status < 300) {
        try {
          sha = JSON.parse(xhrGet.responseText).sha;
        } catch (e) {}
      }
      var payload = {
        message: commitMsg,
        content: toBase64Utf8(contentStr),
        branch: cfg.branch
      };
      if (sha) payload.sha = sha;

      var xhrPut = new XMLHttpRequest();
      xhrPut.open('PUT', apiUrl, true);
      xhrPut.setRequestHeader('Authorization', 'token ' + cfg.token);
      xhrPut.setRequestHeader('Accept', 'application/vnd.github.v3+json');
      xhrPut.setRequestHeader('Content-Type', 'application/json');
      xhrPut.onreadystatechange = function () {
        if (xhrPut.readyState !== 4) return;
        if (xhrPut.status >= 200 && xhrPut.status < 300) {
          cb(null);
        } else {
          cb(new Error('HTTP ' + xhrPut.status));
        }
      };
      xhrPut.onerror = function () { cb(new Error('Network error')); };
      xhrPut.send(JSON.stringify(payload));
    };
    xhrGet.onerror = function () { cb(new Error('Network error')); };
    xhrGet.send();
  }

  function publishToGithub() {
    var cfg = saveGithubConfig();
    var statusEl = $('ghPublishStatus');
    if (!cfg.owner || !cfg.repo || !cfg.token) {
      showToast('يرجى إدخال اسم المستخدم والمستودع ورمز الوصول أولاً.', 'error');
      return;
    }
    if (statusEl) {
      statusEl.className = 'gh-publish-status is-info';
      statusEl.textContent = 'جاري تحديث data.json على GitHub... (1/2)';
    }

    var jsonStr = JSON.stringify(draftData, null, 2);
    var jsStr = buildDefaultDataJsContent(draftData);
    var jsonPath = cfg.path || 'data.json';

    pushSingleFileToGithub(cfg, jsonPath, jsonStr, 'Update data.json via Al-Waseet Admin Panel', function (err1) {
      if (err1) {
        if (statusEl) {
          statusEl.className = 'gh-publish-status is-error';
          statusEl.textContent = 'فشل تحديث ' + jsonPath + ' (' + err1.message + '). تأكد من التوكن وصلاحية Contents: Write.';
        }
        showToast('فشل النشر على GitHub.', 'error');
        return;
      }

      if (statusEl) {
        statusEl.className = 'gh-publish-status is-info';
        statusEl.textContent = 'تم تحديث data.json — جاري تحديث js/default-data.js... (2/2)';
      }

      pushSingleFileToGithub(cfg, 'js/default-data.js', jsStr, 'Sync js/default-data.js via Al-Waseet Admin Panel', function (err2) {
        if (err2) {
          if (statusEl) {
            statusEl.className = 'gh-publish-status is-error';
            statusEl.textContent = 'تم تحديث data.json لكن تعذر تحديث js/default-data.js (' + err2.message + ').';
          }
          showToast('تم تحديث data.json فقط.', 'error');
          return;
        }
        if (statusEl) {
          statusEl.className = 'gh-publish-status is-success';
          statusEl.textContent = 'تم نشر data.json و js/default-data.js بنجاح! سيظهر التحديث على الموقع خلال 30-60 ثانية.';
        }
        showToast('تم النشر الكامل على GitHub بنجاح!', 'success');
      });
    });
  }

  /* ============================================================
     9. Render All & Wire Global Admin Actions
     ============================================================ */
  function activateTab(targetId) {
    var tabs = $('adminTabs').getElementsByTagName('button');
    for (var j = 0; j < tabs.length; j++) {
      var isActive = tabs[j].getAttribute('data-tab') === targetId;
      tabs[j].className = 'admin-tab' + (isActive ? ' active' : '');
    }
    var panels = document.querySelectorAll('.admin-panel');
    for (var p = 0; p < panels.length; p++) {
      panels[p].className = 'admin-panel' + (panels[p].id === targetId ? ' active' : '');
    }
    if (targetId === 'panel-publish') renderQrCode();
  }

  function renderAllPanels() {
    updateStatusBar();
    renderThemeStudio();
    renderVisibilitySwitches();
    renderHeroButtonsEditor();
    renderTeamEditor();
    renderServicesEditor();
    renderProfessionsEditor();
    bindSettingsForm();
    renderChecklistEditor();
    renderFaqsEditor();
    renderTestimonialsEditor();
    renderChannelsEditor();
    loadGithubConfig();
    renderQrCode();
  }

  function wireGlobalEvents() {
    var tabs = $('adminTabs').getElementsByTagName('button');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].onclick = function () {
        activateTab(this.getAttribute('data-tab'));
      };
    }

    $('addHeroBtn').onclick = function () {
      var firstStaff = draftData.team.length ? draftData.team[0].id : '';
      draftData.heroButtons.push({
        id: 'hbtn-' + (new Date().getTime()),
        enabled: true,
        label: 'تواصل فوري',
        style: 'gold',
        targetType: 'staff',
        staffId: firstStaff,
        staffIds: firstStaff ? [firstStaff] : [],
        customWhatsapp: '',
        customUrl: '',
        whatsappText: 'مرحباً، أرغب في الاستفسار عن خدمات وكالة الوسيط أون لاين.'
      });
      persistDraft();
      renderHeroButtonsEditor();
      showToast('تمت إضافة زر جديد.', 'success');
    };

    $('addStaffBtn').onclick = function () {
      draftData.team.push({
        id: 'staff-' + (new Date().getTime()),
        enabled: true,
        name: 'مختص جديد',
        role: 'مختص خدمات',
        department: 'قسم الخدمات',
        phone: '779773567',
        whatsapp: '967779773567',
        photo: '',
        bio: 'خدمة ومتابعة فورية للعملاء.'
      });
      persistDraft();
      renderTeamEditor();
      renderHeroButtonsEditor();
      renderServicesEditor();
      renderProfessionsEditor();
      showToast('تمت إضافة مختص جديد.', 'success');
    };

    $('addServiceBtn').onclick = function () {
      var firstStaff = draftData.team.length ? draftData.team[0].id : '';
      draftData.services.push({
        id: 'srv-' + (new Date().getTime()),
        enabled: true,
        title: 'خدمة جديدة',
        badge: 'إنجاز سريع',
        icon: 'briefcase',
        linkType: 'staff',
        staffId: firstStaff,
        staffIds: firstStaff ? [firstStaff] : [],
        showStaff: true,
        customWhatsapp: '',
        customUrl: '',
        description: 'وصف دبلوماسي مختصر يوضح ميزة الخدمة في سطر واحد.',
        whatsappText: 'مرحباً، أرغب في الاستفسار عن هذه الخدمة.'
      });
      persistDraft();
      renderServicesEditor();
      showToast('تمت إضافة خدمة جديدة.', 'success');
    };

    $('addProfessionBtn').onclick = function () {
      var firstStaff = draftData.team.length ? draftData.team[0].id : '';
      draftData.professions.push({
        id: 'prof-' + (new Date().getTime()),
        enabled: true,
        title: 'مهنة جديدة',
        category: 'المهن الحرفية',
        pages: 33,
        questionsCount: 150,
        extraBadge: '150 سؤالاً محلولاً',
        pdfPath: 'pdfs/new-guide.pdf',
        icon: 'certificate',
        staffId: firstStaff,
        staffIds: firstStaff ? [firstStaff] : [],
        useCustomPhone: false,
        customName: '',
        customWhatsapp: '',
        description: 'دليل مراجعة شامل للاستعداد لاختبار الفحص المهني.',
        quiz: []
      });
      persistDraft();
      renderProfessionsEditor();
      showToast('تمت إضافة مهنة جديدة.', 'success');
    };

    $('addChecklistBtn').onclick = function () {
      draftData.checklist.push({ id: 'chk-' + (new Date().getTime()), title: 'بند تجهيز جديد', note: 'تفصيل مختصر.' });
      persistDraft();
      renderChecklistEditor();
    };

    $('addFaqBtn').onclick = function () {
      draftData.faqs.push({ id: 'faq-' + (new Date().getTime()), enabled: true, q: 'سؤال جديد؟', a: 'الإجابة الواضحة هنا.' });
      persistDraft();
      renderFaqsEditor();
    };

    $('addTestimonialBtn').onclick = function () {
      draftData.testimonials.push({ id: 'rev-' + (new Date().getTime()), enabled: true, name: 'عميل جديد', profession: 'الفحص المهني', rating: 5, text: 'تجربة ممتازة وخدمة سريعة.' });
      persistDraft();
      renderTestimonialsEditor();
    };

    $('addChannelBtn').onclick = function () {
      draftData.channels.push({ id: 'ch-' + (new Date().getTime()), enabled: true, name: 'قناة جديدة', handle: 'وكالة الوسيط أون لاين', url: 'https://', type: 'globe', description: 'تابع أحدث أخبارنا وعروضنا.' });
      persistDraft();
      renderChannelsEditor();
    };

    // Topbar actions
    $('saveLocalBtn').onclick = function () {
      persistDraft();
      showToast('تم حفظ جميع التعديلات محلياً بنجاح!', 'success');
    };

    $('previewSiteBtn').onclick = function () {
      persistDraft();
      window.open('index.html?preview=1', '_blank');
    };

    $('downloadJsonBtn').onclick = function () {
      persistDraft();
      downloadFile('data.json', JSON.stringify(draftData, null, 2), 'application/json;charset=utf-8');
      showToast('تم تصدير ملف data.json بنجاح.', 'success');
    };

    $('downloadJsBtn').onclick = function () {
      persistDraft();
      downloadFile('default-data.js', buildDefaultDataJsContent(draftData), 'application/javascript;charset=utf-8');
      showToast('تم تصدير ملف default-data.js بنجاح.', 'success');
    };

    $('jumpPublishBtn').onclick = function () {
      activateTab('panel-publish');
    };

    $('importJsonInput').onchange = function () {
      if (!this.files || !this.files[0]) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        try {
          var parsed = JSON.parse(ev.target.result);
          draftData = ensureDataDefaults(parsed);
          persistDraft();
          renderAllPanels();
          showToast('تم استيراد ملف data.json بنجاح.', 'success');
        } catch (err) {
          showToast('ملف JSON غير صالح.', 'error');
        }
      };
      reader.readAsText(this.files[0]);
      this.value = '';
    };

    $('resetDraftBtn').onclick = function () {
      if (!confirm('هل تريد تجاهل التعديلات المحلية واستعادة الإعدادات الافتراضية؟')) return;
      try { window.localStorage.removeItem(PREVIEW_STORAGE_KEY); } catch (e) {}
      draftData = ensureDataDefaults(cloneDeep(originalData));
      renderAllPanels();
      showToast('تمت استعادة الإعدادات الافتراضية.', 'success');
    };

    // QR & GitHub actions
    $('generateQrBtn').onclick = renderQrCode;
    $('downloadQrBtn').onclick = function () {
      renderQrCode();
      var canvas = $('qrCanvas');
      if (!canvas) return;
      try {
        var a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = 'alwaseet-qr.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast('تم تحميل صورة الباركود PNG.', 'success');
      } catch (e) {
        showToast('تعذر تحميل صورة الباركود.', 'error');
      }
    };
    $('printQrBtn').onclick = function () {
      renderQrCode();
      var canvas = $('qrCanvas');
      if (!canvas) return;
      try {
        var dataUrl = canvas.toDataURL('image/png');
        var cap = $('qrCaptionInput').value || '';
        var win = window.open('', '_blank', 'width=520,height=640');
        if (!win) { showToast('يرجى السماح بالنوافذ المنبثقة للطباعة.', 'error'); return; }
        win.document.write(
          '<html dir="rtl" lang="ar"><head><title>طباعة باركود وكالة الوسيط أون لاين</title></head>' +
          '<body style="font-family:Cairo,Tahoma,Arial,sans-serif;text-align:center;padding:30px;">' +
          '<img src="' + dataUrl + '" style="width:280px;height:280px;border:2px solid #0F172A;padding:10px;border-radius:14px;" />' +
          '<h2 style="color:#0F172A;margin:18px 0 8px;">' + escapeHtml(cap) + '</h2>' +
          '<p style="color:#475569;font-size:14px;">' + escapeHtml($('qrUrlInput').value || '') + '</p>' +
          '<script>window.onload=function(){window.print();};<\/script></body></html>'
        );
        win.document.close();
      } catch (e) {
        showToast('تعذر تجهيز الطباعة.', 'error');
      }
    };

    $('saveGithubCfgBtn').onclick = saveGithubConfig;
    $('publishGithubBtn').onclick = publishToGithub;
  }

  /* ============================================================
     10. PIN Gate & Initialization (Always runs — Zero Blocking Alerts)
     ============================================================ */
  function initPinGate() {
    var pinInput = $('pinInput');
    var pinBtn = $('pinSubmitBtn');
    var pinErr = $('pinError');
    if (!pinInput || !pinBtn) return;

    function tryUnlock() {
      var expected = (draftData && draftData.site && draftData.site.adminPin) ? String(draftData.site.adminPin) : '1234';
      var val = (pinInput.value || '').trim();
      if (val === expected) {
        $('pinGate').style.display = 'none';
        $('adminApp').style.display = 'block';
        renderAllPanels();
      } else {
        if (pinErr) pinErr.textContent = 'رمز الحماية غير صحيح. جرّب الرمز الافتراضي 1234.';
        pinInput.focus();
      }
    }

    pinBtn.onclick = tryUnlock;
    pinInput.onkeydown = function (ev) {
      var e = ev || window.event;
      if (e.keyCode === 13 || e.key === 'Enter') tryUnlock();
    };
    pinInput.focus();
  }

  function init() {
    // Initialize immediately with embedded fallback so PIN gate works instantaneously
    originalData = ensureDataDefaults(getEmbeddedDefaultData());
    var saved = null;
    try {
      var raw = window.localStorage.getItem(PREVIEW_STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (e) {}
    draftData = ensureDataDefaults(saved ? saved : cloneDeep(originalData));

    applyAdminTheme(draftData.site.theme);
    wireGlobalEvents();
    initPinGate();

    // Load live data.json silently when served over http/https
    loadHybridData(function (loadedData) {
      originalData = ensureDataDefaults(cloneDeep(loadedData));
      var localSaved = null;
      try {
        var r = window.localStorage.getItem(PREVIEW_STORAGE_KEY);
        if (r) localSaved = JSON.parse(r);
      } catch (e) {}
      if (!localSaved) {
        draftData = ensureDataDefaults(cloneDeep(originalData));
        if ($('adminApp') && $('adminApp').style.display === 'block') {
          renderAllPanels();
        }
      } else {
        updateStatusBar();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
