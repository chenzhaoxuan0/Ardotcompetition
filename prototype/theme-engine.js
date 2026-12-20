/* ============================================================================
 * 折行 2026 · 全局动态主题背景引擎 (theme-engine.js)
 * 为 Landing、序章、15 城、4 套转折页、间奏页与超级纪念尾页提供矿染宣纸 / 黑金漆器
 * 主题配色，并支持滚动连续色彩插值与顶栏明暗自适应。
 * ============================================================================ */
(function (root) {
  'use strict';

  function hexToRgb(hex) {
    var s = String(hex || '#F7F1E3').replace('#', '').trim();
    if (s.length === 3) {
      s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    }
    var n = parseInt(s, 16);
    if (isNaN(n)) return [247, 241, 227];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgbToHex(r, g, b) {
    var to = function (v) {
      var c = Math.max(0, Math.min(255, Math.round(v)));
      var h = c.toString(16);
      return h.length === 1 ? '0' + h : h;
    };
    return '#' + to(r) + to(g) + to(b);
  }

  function lerpHex(c1, c2, t) {
    var k = Math.max(0, Math.min(1, t));
    var a = hexToRgb(c1);
    var b = hexToRgb(c2);
    return rgbToHex(
      a[0] + (b[0] - a[0]) * k,
      a[1] + (b[1] - a[1]) * k,
      a[2] + (b[2] - a[2]) * k
    );
  }

  function parseRgba(str) {
    var m = String(str || '').match(/rgba?\s*\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (!m) {
      var rgb = hexToRgb(str);
      return [rgb[0], rgb[1], rgb[2], 0.14];
    }
    return [parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3]), m[4] === undefined ? 1 : parseFloat(m[4])];
  }

  function lerpRgba(c1, c2, t) {
    var k = Math.max(0, Math.min(1, t));
    var a = parseRgba(c1);
    var b = parseRgba(c2);
    return 'rgba(' +
      Math.round(a[0] + (b[0] - a[0]) * k) + ',' +
      Math.round(a[1] + (b[1] - a[1]) * k) + ',' +
      Math.round(a[2] + (b[2] - a[2]) * k) + ',' +
      (a[3] + (b[3] - a[3]) * k).toFixed(3) + ')';
  }

  function luminance(hex) {
    var rgb = hexToRgb(hex).map(function (v) {
      var c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }

  var PAGE_THEMES = {
    /* 封面黑金漆器典藏画册 */
    landing: {
      id: 'landing',
      top: '#181210',
      mid: '#241714',
      bottom: '#140F0E',
      glow: 'rgba(218,176,108,0.22)',
      surface: 'dark',
      accent: '#DFBE82',
      outerBg: '#1C1613'
    },
    /* 序章暖阳展陈宣纸 */
    intro: {
      id: 'intro',
      top: '#F2DFC8',
      mid: '#F8EFE2',
      bottom: '#F2E5D3',
      glow: 'rgba(168,56,43,0.13)',
      surface: 'light',
      accent: '#A8382B',
      outerBg: '#E6DBCC'
    },

    /* 全 15 城矿染棉纸主题色（顶天微染、中段柔和、底层稳重，衬托真实多层纸雕） */
    beijing: {
      id: 'beijing', top: '#F3DDD3', mid: '#FAF0E9', bottom: '#F5E7DD',
      glow: 'rgba(168,56,43,0.14)', surface: 'light', accent: '#A8382B', outerBg: '#E7DCD4'
    },
    shanghai: {
      id: 'shanghai', top: '#DBE7F2', mid: '#EDF3F8', bottom: '#E5EEF6',
      glow: 'rgba(35,74,110,0.14)', surface: 'light', accent: '#234A6E', outerBg: '#D8E1E9'
    },
    hangzhou: {
      id: 'hangzhou', top: '#D8EBE5', mid: '#EBF5F2', bottom: '#E3F0EC',
      glow: 'rgba(63,139,127,0.14)', surface: 'light', accent: '#3F8B7F', outerBg: '#D6E3DF'
    },
    chongqing: {
      id: 'chongqing', top: '#F7E1C6', mid: '#FBF2E6', bottom: '#F6E9D7',
      glow: 'rgba(217,131,46,0.15)', surface: 'light', accent: '#D9832E', outerBg: '#EAE0D2'
    },
    chengdu: {
      id: 'chengdu', top: '#F6DDD7', mid: '#FBF0ED', bottom: '#F6E6E1',
      glow: 'rgba(198,58,47,0.14)', surface: 'light', accent: '#C63A2F', outerBg: '#EADCD7'
    },
    xian: {
      id: 'xian', top: '#DDE4EA', mid: '#EEF2F5', bottom: '#E6EBF0',
      glow: 'rgba(70,91,107,0.13)', surface: 'light', accent: '#465B6B', outerBg: '#D9DFE4'
    },
    guangzhou: {
      id: 'guangzhou', top: '#F7DED6', mid: '#FCF0EC', bottom: '#F7E6DF',
      glow: 'rgba(198,60,47,0.14)', surface: 'light', accent: '#C63C2F', outerBg: '#EBDCD6'
    },
    nanjing: {
      id: 'nanjing', top: '#DDECE0', mid: '#EEF5EF', bottom: '#E6EFE7',
      glow: 'rgba(79,127,82,0.14)', surface: 'light', accent: '#4F7F52', outerBg: '#DAE4DC'
    },
    changsha: {
      id: 'changsha', top: '#F6DDD5', mid: '#FBF0EB', bottom: '#F6E5DD',
      glow: 'rgba(184,57,46,0.14)', surface: 'light', accent: '#B8392E', outerBg: '#E9DCD6'
    },
    shenzhen: {
      id: 'shenzhen', top: '#D6E9F4', mid: '#EAF4F9', bottom: '#E1EFF7',
      glow: 'rgba(35,120,160,0.14)', surface: 'light', accent: '#2378A0', outerBg: '#D4E1E9'
    },
    wuhan: {
      id: 'wuhan', top: '#F6DFE5', mid: '#FCF1F4', bottom: '#F8E8EC',
      glow: 'rgba(212,123,142,0.16)', surface: 'light', accent: '#D47B8E', outerBg: '#E9DDE0'
    },
    kunming: {
      id: 'kunming', top: '#DFE8E4', mid: '#EFF4F2', bottom: '#E7EEEB',
      glow: 'rgba(111,123,118,0.13)', surface: 'light', accent: '#6F7B76', outerBg: '#DBE2DF'
    },
    xiamen: {
      id: 'xiamen', top: '#F5E0D7', mid: '#FAF1EC', bottom: '#F5E6DF',
      glow: 'rgba(181,83,60,0.14)', surface: 'light', accent: '#B5533C', outerBg: '#E8DDD7'
    },
    harbin: {
      id: 'harbin', top: '#D5EAF7', mid: '#EBF5FB', bottom: '#E1EFF8',
      glow: 'rgba(78,143,182,0.15)', surface: 'light', accent: '#4E8FB6', outerBg: '#D5E2EA'
    },
    sanya: {
      id: 'sanya', top: '#D4EEE6', mid: '#E8F6F1', bottom: '#DFF1EB',
      glow: 'rgba(42,140,114,0.15)', surface: 'light', accent: '#2A8C72', outerBg: '#D3E4DF'
    },

    /* 4 套转折页黑金高奢暗调画布（60% 巨字竖滑 + 主题意象升起） */
    'tr_warm-ember': {
      id: 'tr_warm-ember', top: '#0D0A09', mid: '#18110E', bottom: '#090707',
      glow: 'rgba(226,158,72,0.22)', surface: 'dark', accent: '#E5BF78', outerBg: '#120E0C'
    },
    'tr_amber-leaf': {
      id: 'tr_amber-leaf', top: '#0E0C09', mid: '#19140E', bottom: '#090806',
      glow: 'rgba(222,182,102,0.20)', surface: 'dark', accent: '#E6C27D', outerBg: '#13100C'
    },
    'tr_coast-breeze': {
      id: 'tr_coast-breeze', top: '#090E14', mid: '#101B26', bottom: '#070B10',
      glow: 'rgba(116,184,218,0.20)', surface: 'dark', accent: '#C8D8E6', outerBg: '#0D141C'
    },
    'tr_frost-to-sun': {
      id: 'tr_frost-to-sun', top: '#0A0F14', mid: '#111E22', bottom: '#080D0F',
      glow: 'rgba(164,212,232,0.20)', surface: 'dark', accent: '#D8C794', outerBg: '#0E1518'
    },

    /* 间奏页主题（longscroll.html） */
    im_thatday: {
      id: 'im_thatday', top: '#231917', mid: '#30201C', bottom: '#1C1412',
      glow: 'rgba(232,142,70,0.20)', surface: 'dark', accent: '#E88E46', outerBg: '#211917'
    },
    im_dunhuang: {
      id: 'im_dunhuang', top: '#EFE1C8', mid: '#F7EFE0', bottom: '#EAD9BC',
      glow: 'rgba(185,122,59,0.16)', surface: 'light', accent: '#B97A3B', outerBg: '#E3D7C2'
    }
  };

  function getTheme(key) {
    return PAGE_THEMES[key] || PAGE_THEMES.intro;
  }

  function getTransitionTheme(themeName) {
    return PAGE_THEMES['tr_' + themeName] || PAGE_THEMES['tr_warm-ember'];
  }

  function getOutroTheme(cityColorHex, posterMode) {
    var col = cityColorHex || '#C83E2B';
    var rgb = hexToRgb(col);
    if (posterMode === 'light') {
      return {
        id: 'outro_light',
        top: lerpHex('#F5ECDE', col, 0.14),
        mid: lerpHex('#FCF8F0', col, 0.05),
        bottom: lerpHex('#EFE3D0', col, 0.11),
        glow: 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0.14)',
        surface: 'light',
        accent: col,
        outerBg: lerpHex('#E4DCD0', col, 0.09)
      };
    }
    /* 默认黑金典藏漆底 + 年度城市色微醺 */
    return {
      id: 'outro_dark',
      top: lerpHex('#171211', col, 0.18),
      mid: lerpHex('#211917', col, 0.16),
      bottom: lerpHex('#110D0C', col, 0.12),
      glow: 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0.28)',
      surface: 'dark',
      accent: lerpHex(col, '#DFBE82', 0.56),
      outerBg: lerpHex('#191413', col, 0.10)
    };
  }

  function blendThemes(themeA, themeB, t) {
    var a = themeA || PAGE_THEMES.intro;
    var b = themeB || a;
    var k = Math.max(0, Math.min(1, t));
    if (k <= 0.001) return a;
    if (k >= 0.999) return b;
    var mid = lerpHex(a.mid, b.mid, k);
    return {
      id: k < 0.5 ? a.id : b.id,
      top: lerpHex(a.top, b.top, k),
      mid: mid,
      bottom: lerpHex(a.bottom, b.bottom, k),
      glow: lerpRgba(a.glow, b.glow, k),
      accent: lerpHex(a.accent, b.accent, k),
      outerBg: lerpHex(a.outerBg || a.mid, b.outerBg || b.mid, k),
      surface: luminance(mid) < 0.28 ? 'dark' : 'light'
    };
  }

  function applyThemeToRoot(targetEl, theme, workspaceEl) {
    if (!targetEl || !theme) return;
    var st = targetEl.style;
    st.setProperty('--bg-top', theme.top);
    st.setProperty('--bg-mid', theme.mid);
    st.setProperty('--bg-bottom', theme.bottom);
    st.setProperty('--bg-glow', theme.glow);
    st.setProperty('--theme-accent', theme.accent);
    var isDark = theme.surface === 'dark';
    targetEl.setAttribute('data-surface', isDark ? 'dark' : 'light');
    if (isDark) {
      st.setProperty('--chrome-ink', 'rgba(247,241,227,0.92)');
      st.setProperty('--chrome-muted', 'rgba(247,241,227,0.58)');
    } else {
      st.setProperty('--chrome-ink', '#1F1C18');
      st.setProperty('--chrome-muted', '#7D7466');
    }
    if (workspaceEl) {
      var wsOuter = theme.outerBg || theme.mid;
      workspaceEl.style.setProperty('--ws-bg-a', lerpHex(wsOuter, '#FFFFFF', isDark ? 0.04 : 0.16));
      workspaceEl.style.setProperty('--ws-bg-b', lerpHex(wsOuter, '#000000', isDark ? 0.18 : 0.06));
      workspaceEl.setAttribute('data-ws-surface', isDark ? 'dark' : 'light');
    }
  }

  root.ThemeEngine = {
    PAGE_THEMES: PAGE_THEMES,
    hexToRgb: hexToRgb,
    rgbToHex: rgbToHex,
    lerpHex: lerpHex,
    blendThemes: blendThemes,
    getTheme: getTheme,
    getTransitionTheme: getTransitionTheme,
    getOutroTheme: getOutroTheme,
    applyThemeToRoot: applyThemeToRoot
  };
})(window);
