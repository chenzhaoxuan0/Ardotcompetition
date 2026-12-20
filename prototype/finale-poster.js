/* ============================================================================
 * 折行 2026 · 超级纪念尾页、分级成就系统与高清海报导出引擎 (finale-poster.js)
 * 支持：
 *  1) 5 档城市数成就（>=15 / 6-14 / 3-5 / 2 / 1）与专属几何金箔徽章 SVG
 *  2) 自选「2026 年度城市」实时联动立体纸雕拱门展窗、主题色与金句
 *  3) 黑金典藏 / 宣纸雅白双版式切换
 *  4) 1170×2080 (@3x) 高清 Canvas 海报 PNG 导出（file:/// 严格源自动无报错降级）
 * ============================================================================ */
(function (root) {
  'use strict';

  function esc(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function hexToRgb(hex) {
    if (root.ThemeEngine && root.ThemeEngine.hexToRgb) return root.ThemeEngine.hexToRgb(hex);
    var s = String(hex || '#C83E2B').replace('#', '').trim();
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    var n = parseInt(s, 16);
    if (isNaN(n)) return [200, 62, 43];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function lerpHex(c1, c2, t) {
    if (root.ThemeEngine && root.ThemeEngine.lerpHex) return root.ThemeEngine.lerpHex(c1, c2, t);
    var a = hexToRgb(c1), b = hexToRgb(c2);
    var to = function (v) { var h = Math.max(0, Math.min(255, Math.round(v))).toString(16); return h.length === 1 ? '0' + h : h; };
    return '#' + to(a[0] + (b[0] - a[0]) * t) + to(a[1] + (b[1] - a[1]) * t) + to(a[2] + (b[2] - a[2]) * t);
  }

  /* 1. 分级成就定义 */
  function getAchievementTier(cityCount) {
    var n = Math.max(0, parseInt(cityCount, 10) || 0);
    if (n >= 15) {
      return {
        id: 'grand15',
        tierCode: 'TIER XV+',
        badge: '顶级成就 · 15城以上',
        title: '山河折卷 · 大藏家',
        enTitle: 'GRAND ARCHIVIST',
        seal: '山河',
        accent: '#DFBE82',
        accent2: '#C83E2B',
        copy: '踏遍十五城以上，你的票根与步履已折成一部中国地理志。'
      };
    }
    if (n >= 6) {
      return {
        id: 'meridian6',
        tierCode: 'TIER VI–XIV',
        badge: '进阶成就 · 6–14城',
        title: '经纬行者 · 巡游志',
        enTitle: 'MERIDIAN VOYAGER',
        seal: '经纬',
        accent: '#7EB6D9',
        accent2: '#D8A462',
        copy: '穿行于六至十四座城池之间，脚步自成一条清晰的山河经线。'
      };
    }
    if (n >= 3) {
      return {
        id: 'flaneur3',
        tierCode: 'TIER III–V',
        badge: '风物成就 · 3–5城',
        title: '季风拾城 · 漫游家',
        enTitle: 'SEASONAL FLANEUR',
        seal: '拾风',
        accent: '#5CA89B',
        accent2: '#D9832E',
        copy: '不追逐数量，只顺着季节的风，收藏三五座有故事的城。'
      };
    }
    if (n === 2) {
      return {
        id: 'dual2',
        tierCode: 'TIER II',
        badge: '双城成就 · 2城深耕',
        title: '双城共振 · 珍藏者',
        enTitle: 'DUAL-CITY CURATOR',
        seal: '双城',
        accent: '#5CA89B',
        accent2: '#E5954A',
        copy: '不必贪多，两座城的一慢一烈，就足以把一整年装满回响。'
      };
    }
    return {
      id: 'solo1',
      tierCode: 'TIER I',
      badge: '独城成就 · 1城珍藏',
      title: '一城深境 · 独行诗',
      enTitle: 'SOLO-CITY POET',
      seal: '一城',
      accent: '#6EB5A7',
      accent2: '#DFBE82',
      copy: '这一年只把心交给了一座城，也正因此记住了它每一寸晨雾与晚风。'
    };
  }

  /* 2. 专属几何成就徽章 SVG */
  function renderTierCrestSVG(tier, isDark) {
    var col = isDark ? tier.accent : lerpHex(tier.accent, '#3C2F24', 0.42);
    var col2 = tier.accent2 || '#C83E2B';
    var innerBg = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(31,28,24,0.04)';
    if (tier.id === 'grand15') {
      return '<svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">' +
        '<circle cx="32" cy="32" r="29" fill="' + innerBg + '" stroke="' + col + '" stroke-width="1.2"/>' +
        '<circle cx="32" cy="32" r="24" fill="none" stroke="' + col + '" stroke-width="0.6" stroke-dasharray="2.5 2.5" opacity="0.8"/>' +
        '<polygon points="32,7 37,24 55,24 40,34 45,51 32,41 19,51 24,34 9,24 27,24" fill="none" stroke="' + col + '" stroke-width="1.15" stroke-linejoin="round"/>' +
        '<circle cx="32" cy="32" r="6" fill="' + col2 + '" opacity="0.92"/>' +
        '<circle cx="32" cy="32" r="2.2" fill="' + (isDark ? '#FDFBF5' : '#FFF7E8') + '"/>' +
      '</svg>';
    }
    if (tier.id === 'meridian6') {
      return '<svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">' +
        '<circle cx="32" cy="32" r="28" fill="' + innerBg + '" stroke="' + col + '" stroke-width="1.2"/>' +
        '<ellipse cx="32" cy="32" rx="13" ry="27" fill="none" stroke="' + col + '" stroke-width="0.8" opacity="0.8"/>' +
        '<line x1="5" y1="32" x2="59" y2="32" stroke="' + col + '" stroke-width="0.7" opacity="0.7"/>' +
        '<polygon points="32,10 36,32 32,54 28,32" fill="' + col + '" opacity="0.88"/>' +
        '<polygon points="10,32 32,28 54,32 32,36" fill="' + col2 + '" opacity="0.72"/>' +
        '<circle cx="32" cy="32" r="3.5" fill="' + (isDark ? '#181412' : '#FDFBF5') + '" stroke="' + col + '" stroke-width="1.2"/>' +
      '</svg>';
    }
    if (tier.id === 'flaneur3') {
      return '<svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">' +
        '<circle cx="32" cy="32" r="28" fill="' + innerBg + '" stroke="' + col + '" stroke-width="1.1"/>' +
        '<path d="M12,42 A22,22 0 0,1 52,42 L32,46 Z" fill="none" stroke="' + col + '" stroke-width="1.3"/>' +
        '<line x1="32" y1="46" x2="18" y2="26" stroke="' + col + '" stroke-width="0.9"/>' +
        '<line x1="32" y1="46" x2="32" y2="20" stroke="' + col + '" stroke-width="0.9"/>' +
        '<line x1="32" y1="46" x2="46" y2="26" stroke="' + col + '" stroke-width="0.9"/>' +
        '<circle cx="32" cy="14" r="3.2" fill="' + col2 + '"/>' +
      '</svg>';
    }
    if (tier.id === 'dual2') {
      return '<svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">' +
        '<circle cx="32" cy="32" r="28" fill="' + innerBg + '" stroke="' + col + '" stroke-width="1" opacity="0.65"/>' +
        '<circle cx="25" cy="32" r="14" fill="none" stroke="' + col + '" stroke-width="1.6"/>' +
        '<circle cx="39" cy="32" r="14" fill="none" stroke="' + col2 + '" stroke-width="1.6"/>' +
        '<circle cx="32" cy="32" r="3" fill="' + (isDark ? '#FDFBF5' : '#1F1C18') + '"/>' +
      '</svg>';
    }
    return '<svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">' +
      '<circle cx="32" cy="32" r="28" fill="' + innerBg + '" stroke="' + col + '" stroke-width="1.2"/>' +
      '<circle cx="32" cy="32" r="20" fill="none" stroke="' + col + '" stroke-width="0.7" stroke-dasharray="2 3"/>' +
      '<path d="M18,43 Q32,14 46,43 Z" fill="none" stroke="' + col + '" stroke-width="1.5"/>' +
      '<circle cx="32" cy="24" r="4.5" fill="' + col2 + '" opacity="0.92"/>' +
      '<line x1="16" y1="45" x2="48" y2="45" stroke="' + col + '" stroke-width="1.2"/>' +
    '</svg>';
  }

  function findSelectedCity(visitedCities, selectedCityId) {
    if (!visitedCities || !visitedCities.length) return null;
    for (var i = 0; i < visitedCities.length; i++) {
      if (visitedCities[i].id === selectedCityId) return visitedCities[i];
    }
    return visitedCities[0];
  }

  /* 3. 尾页超级纪念卡 DOM 渲染 */
  function renderFinaleCardHTML(opts) {
    var visited = opts.visitedCities || [];
    var city = findSelectedCity(visited, opts.selectedCityId) || {
      id: 'hangzhou', nameZh: '杭州', enName: 'HANGZHOU', iata: 'HGH', seal: '杭',
      coords: '30.27°N 120.15°E', color: '#3F8B7F', persona: '把一年的晨雾与风都藏在这里',
      assets: { l4: 'assets/cities/hangzhou/l4_hero.png' }
    };
    var tier = getAchievementTier(visited.length);
    var isDark = opts.posterTheme !== 'light';
    var modeMeta = opts.modeMeta || {};
    var cColor = city.color || '#C83E2B';
    var cDark = lerpHex('#141110', cColor, 0.34);
    var cSoft = lerpHex('#F6EFE3', cColor, 0.24);
    var archBg = isDark
      ? 'radial-gradient(ellipse 80% 70% at 50% 42%, ' + lerpHex(cColor, '#DFBE82', 0.26) + '55, ' + cDark + ' 78%)'
      : 'radial-gradient(ellipse 85% 75% at 50% 40%, ' + lerpHex('#FFFFFF', cColor, 0.14) + ', ' + cSoft + ' 82%)';
    var ra = city.assets || {};
    var l1Img = ra.l1 ? '<img class="fc-arch-l1" src="' + esc(ra.l1) + '" alt=""/>' : '';
    var l4Img = ra.l4 ? '<img class="fc-arch-l4" src="' + esc(ra.l4) + '" alt="' + esc(city.nameZh) + '"/>' : '';
    var l5Img = ra.l5 ? '<img class="fc-arch-l5" src="' + esc(ra.l5) + '" alt=""/>' : '';
    var quoteText = String(city.persona || (city.copy && city.copy.persona) || '把这一年最好的一阵风折进了这座城').replace(/\n+/g, ' ').trim();
    var shortQuote = quoteText.length > 26 ? quoteText.slice(0, 25) + '…' : quoteText;

    /* 自适应足迹邮票星图 */
    var footWallHTML = '';
    if (visited.length >= 10) {
      footWallHTML = '<div class="fc-stamps-grid fc-cols-5">' + visited.map(function (c) {
        var active = c.id === city.id;
        return '<button type="button" class="fc-stamp-btn' + (active ? ' is-selected' : '') + '" data-pick-city="' + esc(c.id) + '" style="--st-col:' + esc(c.color) + '">' +
          '<span class="fc-st-zh">' + esc(c.nameZh) + '</span>' +
          '<span class="fc-st-iata">' + esc(c.iata) + '</span>' +
          (active ? '<i class="fc-st-star">★</i>' : '') +
        '</button>';
      }).join('') + '</div>';
    } else if (visited.length >= 3) {
      var cols = visited.length <= 4 ? visited.length : (visited.length === 6 ? 3 : 4);
      footWallHTML = '<div class="fc-stamps-grid fc-cols-' + cols + '">' + visited.map(function (c) {
        var active = c.id === city.id;
        return '<button type="button" class="fc-stamp-btn fc-stamp-tall' + (active ? ' is-selected' : '') + '" data-pick-city="' + esc(c.id) + '" style="--st-col:' + esc(c.color) + '">' +
          '<span class="fc-st-zh">' + esc(c.nameZh) + '</span>' +
          '<span class="fc-st-iata">' + esc(c.iata) + (c.lat ? ' · ' + c.lat + '°N' : '') + '</span>' +
          (active ? '<i class="fc-st-star">★</i>' : '') +
        '</button>';
      }).join('') + '</div>';
    } else if (visited.length === 2) {
      footWallHTML = '<div class="fc-dual-grid">' + visited.map(function (c) {
        var active = c.id === city.id;
        var img = (c.assets && c.assets.l4) ? '<img src="' + esc(c.assets.l4) + '" alt="' + esc(c.nameZh) + '"/>' : '';
        return '<button type="button" class="fc-dual-card' + (active ? ' is-selected' : '') + '" data-pick-city="' + esc(c.id) + '" style="--st-col:' + esc(c.color) + '">' +
          img +
          '<div class="fc-dual-meta"><strong>' + esc(c.nameZh) + ' · ' + esc(c.iata) + '</strong><span>' + esc(c.stay || c.metric || '年度珍藏') + '</span></div>' +
          (active ? '<i class="fc-dual-tag">年度城市</i>' : '') +
        '</button>';
      }).join('') + '</div>';
    } else {
      footWallHTML = '<div class="fc-solo-strip" style="--st-col:' + esc(city.color) + '">' +
        '<div class="fc-solo-left"><span class="fc-solo-k">SOLO ARCHIVE · 2026</span><strong>' + esc(city.stay || '全年深耕 · 唯一目的地') + '</strong></div>' +
        '<div class="fc-solo-right">' + esc(city.metric || '06:10') + '</div>' +
      '</div>';
    }

    var crestSVG = renderTierCrestSVG(tier, isDark);

    return '<div class="fc-card ' + (isDark ? 'fc-dark' : 'fc-light') + '" style="--fc-city:' + esc(cColor) + ';--fc-tier:' + esc(tier.accent) + '">' +
      '<div class="fc-frame-inner"></div>' +
      '<div class="fc-head">' +
        '<div class="fc-head-left">' +
          '<div class="fc-tier-pill">' + esc(tier.tierCode) + ' · ' + esc(tier.badge) + '</div>' +
          '<div class="fc-tier-title">' + esc(tier.title) + '</div>' +
          '<div class="fc-tier-sub">' + esc(tier.enTitle) + ' · ' + esc(modeMeta.personaName || '') + '</div>' +
        '</div>' +
        '<div class="fc-crest">' + crestSVG + '</div>' +
      '</div>' +

      '<div class="fc-arch-stage" style="background:' + archBg + '">' +
        '<div class="fc-arch-border"></div>' +
        '<div class="fc-arch-watermark">' + esc(city.iata) + '</div>' +
        '<div class="fc-arch-art">' + l1Img + l4Img + l5Img + '</div>' +
        '<div class="fc-arch-scrim"></div>' +
        '<div class="fc-arch-caption">' +
          '<div class="fc-arch-kicker"><span>★ 2026 年度城市</span><span>' + esc(city.coords || '') + '</span></div>' +
          '<div class="fc-arch-title-row">' +
            '<span class="fc-arch-zh">' + esc(city.nameZh) + '</span>' +
            (city.seal ? '<span class="fc-arch-seal">' + esc(city.seal) + '</span>' : '') +
            '<span class="fc-arch-en">' + esc(city.enName || city.iata) + '</span>' +
          '</div>' +
          '<div class="fc-arch-quote">「' + esc(shortQuote) + '」</div>' +
        '</div>' +
      '</div>' +

      '<div class="fc-footwall">' +
        '<div class="fc-wall-label"><span>MY 2026 FOOTPRINTS · ' + visited.length + ' ' + (visited.length === 1 ? 'CITY' : 'CITIES') + '</span><span class="fc-wall-cta-pill">✦ 点邮票切换年度城市 · ' + esc(city.nameZh) + '</span></div>' +
        footWallHTML +
      '</div>' +

      '<div class="fc-bottom">' +
        '<div class="fc-total">' +
          '<div class="fc-total-num">' + esc(modeMeta.totalNum || (visited.length + ' 城')) + '</div>' +
          '<div class="fc-total-sub">' + esc(modeMeta.totalSub || '折行 2026 年度旅行纸卷') + '</div>' +
        '</div>' +
        '<div class="fc-stamp-mark">' +
          '<span>折行</span><small>\'26</small>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* 4. Canvas 海报高清导出（1170 × 2080 @3x） */
  function loadImageSafe(src) {
    return new Promise(function (resolve) {
      if (!src) return resolve(null);
      var img = new Image();
      if (/^https?:/i.test(location.protocol)) img.crossOrigin = 'anonymous';
      var timer = setTimeout(function () { resolve(null); }, 4500);
      img.onload = function () { clearTimeout(timer); resolve(img); };
      img.onerror = function () { clearTimeout(timer); resolve(null); };
      img.src = src;
    });
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function archPath(ctx, x, y, w, h) {
    var r = w / 2;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.arc(x + r, y + r, r, Math.PI, 0, false);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  }

  function drawProceduralCitySilhouette(ctx, x, y, w, h, cColor, isDark) {
    /* 用于 file:/// 严格跨域回退时的博物馆多层纸雕几何山峦拱门 */
    var sunGrad = ctx.createRadialGradient(x + w * 0.52, y + h * 0.34, 18, x + w * 0.52, y + h * 0.34, w * 0.44);
    sunGrad.addColorStop(0, lerpHex(cColor, '#FFF3D4', 0.55));
    sunGrad.addColorStop(0.55, cColor);
    sunGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(x + w * 0.52, y + h * 0.34, w * 0.42, 0, Math.PI * 2);
    ctx.fill();

    var layers = [
      { base: 0.58, amp: 0.14, freq: 1.4, phase: 0.4, col: lerpHex(cColor, isDark ? '#181414' : '#FAF3E7', 0.52) },
      { base: 0.68, amp: 0.10, freq: 2.1, phase: 1.7, col: lerpHex(cColor, isDark ? '#141010' : '#E7DAC6', 0.34) },
      { base: 0.78, amp: 0.08, freq: 2.8, phase: 3.1, col: lerpHex(cColor, '#0E0B0A', isDark ? 0.52 : 0.22) },
      { base: 0.87, amp: 0.04, freq: 3.4, phase: 0.9, col: isDark ? '#161110' : '#2D251E' }
    ];
    layers.forEach(function (L) {
      ctx.fillStyle = L.col;
      ctx.beginPath();
      ctx.moveTo(x, y + h);
      for (var px = 0; px <= w; px += 12) {
        var t = px / w;
        var yy = y + h * L.base - Math.sin(t * Math.PI * L.freq + L.phase) * h * L.amp - Math.cos(t * Math.PI * (L.freq * 0.7)) * h * (L.amp * 0.45);
        ctx.lineTo(x + px, yy);
      }
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
      ctx.fill();
    });
  }

  function drawImageContain(ctx, img, dx, dy, dw, dh, alignBottom) {
    if (!img || !img.naturalWidth || !img.naturalHeight) return;
    var scale = Math.min(dw / img.naturalWidth, dh / img.naturalHeight);
    var w = img.naturalWidth * scale;
    var h = img.naturalHeight * scale;
    var x = dx + (dw - w) / 2;
    var y = alignBottom ? (dy + dh - h) : (dy + (dh - h) / 2);
    ctx.drawImage(img, x, y, w, h);
  }

  function drawPaperGrain(ctx, W, H, isDark) {
    ctx.save();
    for (var i = 0; i < 1600; i++) {
      var x = Math.random() * W;
      var y = Math.random() * H;
      var s = 1 + Math.random() * 2;
      ctx.fillStyle = isDark ? 'rgba(255,245,225,0.028)' : 'rgba(60,42,26,0.026)';
      ctx.fillRect(x, y, s, s);
    }
    ctx.restore();
  }

  function drawPosterCrestCanvas(ctx, cx, cy, r, tier, isDark) {
    var col = isDark ? tier.accent : lerpHex(tier.accent, '#3C2F24', 0.42);
    var col2 = tier.accent2 || '#C83E2B';
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    if (tier.id === 'grand15') {
      ctx.beginPath();
      for (var i = 0; i < 10; i++) {
        var ang = -Math.PI / 2 + i * Math.PI / 5;
        var rad = i % 2 === 0 ? r * 0.72 : r * 0.34;
        var px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.6;
      ctx.stroke();
    } else if (tier.id === 'meridian6') {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.68); ctx.lineTo(r * 0.14, 0); ctx.lineTo(0, r * 0.68); ctx.lineTo(-r * 0.14, 0); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = col2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.68, 0); ctx.lineTo(0, -r * 0.14); ctx.lineTo(r * 0.68, 0); ctx.lineTo(0, r * 0.14); ctx.closePath();
      ctx.fill();
    } else if (tier.id === 'dual2') {
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = col;
      ctx.beginPath(); ctx.arc(-r * 0.22, 0, r * 0.42, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = col2;
      ctx.beginPath(); ctx.arc(r * 0.22, 0, r * 0.42, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.lineWidth = 3;
      ctx.strokeStyle = col;
      ctx.beginPath();
      ctx.moveTo(-r * 0.44, r * 0.34);
      ctx.quadraticCurveTo(0, -r * 0.72, r * 0.44, r * 0.34);
      ctx.closePath();
      ctx.stroke();
    }

    ctx.fillStyle = col2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function wrapChineseText(ctx, text, maxW, maxLines) {
    var chars = String(text || '').split('');
    var lines = [];
    var cur = '';
    for (var i = 0; i < chars.length; i++) {
      var test = cur + chars[i];
      if (ctx.measureText(test).width > maxW && cur.length > 0) {
        lines.push(cur);
        cur = chars[i];
        if (maxLines && lines.length >= maxLines) break;
      } else {
        cur = test;
      }
    }
    if (cur && (!maxLines || lines.length < maxLines)) lines.push(cur);
    return lines;
  }

  function renderPosterCanvas(opts, useExternalImages) {
    var W = 1170, H = 2080;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');
    var visited = opts.visitedCities || [];
    var city = findSelectedCity(visited, opts.selectedCityId) || {
      id: 'hangzhou', nameZh: '杭州', enName: 'HANGZHOU', iata: 'HGH', seal: '杭',
      coords: '30.27°N 120.15°E', color: '#3F8B7F', persona: '把一年的晨雾与风都藏在这里'
    };
    var tier = getAchievementTier(visited.length);
    var isDark = opts.posterTheme !== 'light';
    var modeMeta = opts.modeMeta || {};
    var cColor = city.color || '#C83E2B';

    var bgTop = isDark ? lerpHex('#171211', cColor, 0.20) : lerpHex('#F5ECDE', cColor, 0.14);
    var bgMid = isDark ? lerpHex('#211917', cColor, 0.16) : lerpHex('#FCF8F0', cColor, 0.05);
    var bgBot = isDark ? lerpHex('#110D0C', cColor, 0.12) : lerpHex('#EEE1CC', cColor, 0.12);
    var ink = isDark ? '#F7F1E3' : '#1F1C18';
    var muted = isDark ? 'rgba(247,241,227,0.62)' : '#6C6255';
    var gold = isDark ? '#DFBE82' : lerpHex(cColor, '#7E5724', 0.45);

    /* 背景底 */
    var bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, bgTop);
    bgGrad.addColorStop(0.5, bgMid);
    bgGrad.addColorStop(1, bgBot);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    var glowGrad = ctx.createRadialGradient(W / 2, 760, 80, W / 2, 760, 680);
    var rgb = hexToRgb(cColor);
    glowGrad.addColorStop(0, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + (isDark ? '0.32' : '0.16') + ')');
    glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glowGrad;
    ctx.fillRect(0, 0, W, H);

    drawPaperGrain(ctx, W, H, isDark);

    /* 双线金箔外框与四角准星 */
    ctx.strokeStyle = isDark ? 'rgba(223,190,130,0.42)' : 'rgba(31,28,24,0.18)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.strokeStyle = isDark ? 'rgba(223,190,130,0.18)' : 'rgba(31,28,24,0.10)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(64, 64, W - 128, H - 128);

    /* 顶部档案条 */
    ctx.fillStyle = gold;
    ctx.font = '600 24px "DINPro", "Inter", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ZHEXING 2026 · ANNUAL TRAVEL ARCHIVE', 102, 128);
    ctx.textAlign = 'right';
    ctx.fillText('NO. ' + String(visited.length).padStart(2, '0') + ' CITIES', W - 102, 128);

    /* 成就冠冕区 */
    ctx.strokeStyle = isDark ? 'rgba(223,190,130,0.28)' : 'rgba(31,28,24,0.12)';
    ctx.beginPath(); ctx.moveTo(102, 158); ctx.lineTo(W - 102, 158); ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = gold;
    ctx.font = '700 24px "Source Han Sans SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(tier.tierCode + '  ·  ' + tier.badge, 102, 224);

    ctx.fillStyle = ink;
    ctx.font = '700 66px "Source Han Serif SC", "Songti SC", Georgia, serif';
    ctx.fillText(tier.title, 102, 312);

    ctx.fillStyle = muted;
    ctx.font = '400 26px "Source Han Sans SC", "Microsoft YaHei", sans-serif';
    var copyLines = wrapChineseText(ctx, tier.copy, 730, 2);
    copyLines.forEach(function (ln, idx) {
      ctx.fillText(ln, 102, 366 + idx * 38);
    });

    drawPosterCrestCanvas(ctx, W - 180, 286, 78, tier, isDark);

    /* 中央核心：立体纸雕拱门展窗 */
    var ax = 128, ay = 456, aw = W - 256, ah = 842;
    ctx.save();
    archPath(ctx, ax, ay, aw, ah);
    var archGrad = ctx.createLinearGradient(ax, ay, ax, ay + ah);
    archGrad.addColorStop(0, isDark ? lerpHex('#121010', cColor, 0.36) : lerpHex('#FFFFFF', cColor, 0.16));
    archGrad.addColorStop(0.65, isDark ? lerpHex('#1B1513', cColor, 0.28) : lerpHex('#F4ECE0', cColor, 0.22));
    archGrad.addColorStop(1, isDark ? '#120E0D' : lerpHex('#E6D8C2', cColor, 0.26));
    ctx.fillStyle = archGrad;
    ctx.fill();
    ctx.clip();

    /* 大号 IATA 水印 */
    ctx.fillStyle = isDark ? 'rgba(247,241,227,0.08)' : 'rgba(31,28,24,0.06)';
    ctx.font = '700 240px "DINPro", "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(city.iata || '2026', ax + aw / 2, ay + 290);

    var drewRealImg = false;
    if (useExternalImages && opts._imgs) {
      var imgs = opts._imgs;
      if (imgs.l1) {
        ctx.save();
        ctx.globalAlpha = isDark ? 0.65 : 0.85;
        drawImageContain(ctx, imgs.l1, ax, ay + 140, aw, 420, true);
        ctx.restore();
      }
      if (imgs.l4) {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.38)';
        ctx.shadowBlur = 40;
        ctx.shadowOffsetY = 18;
        drawImageContain(ctx, imgs.l4, ax + 68, ay + 120, aw - 136, ah - 230, true);
        ctx.restore();
        drewRealImg = true;
      }
      if (imgs.l5) {
        ctx.save();
        var l5Scale = Math.max((aw + 12) / imgs.l5.naturalWidth, 200 / imgs.l5.naturalHeight);
        var l5W = imgs.l5.naturalWidth * l5Scale;
        var l5H = imgs.l5.naturalHeight * l5Scale;
        ctx.drawImage(imgs.l5, ax + (aw - l5W) / 2, ay + ah - l5H + 4, l5W, l5H);
        ctx.restore();
      }
    }
    if (!drewRealImg) {
      drawProceduralCitySilhouette(ctx, ax, ay, aw, ah, cColor, isDark);
    }

    /* 底部渐暗承托文字 */
    var scrim = ctx.createLinearGradient(ax, ay + ah - 360, ax, ay + ah);
    scrim.addColorStop(0, 'rgba(10,8,8,0)');
    scrim.addColorStop(0.38, isDark ? 'rgba(12,9,8,0.58)' : 'rgba(18,16,14,0.48)');
    scrim.addColorStop(1, isDark ? 'rgba(12,9,8,0.92)' : 'rgba(18,16,14,0.86)');
    ctx.fillStyle = scrim;
    ctx.fillRect(ax, ay + ah - 360, aw, 360);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#DFBE82';
    ctx.font = '600 24px "DINPro", "Source Han Sans SC", sans-serif';
    ctx.fillText('★ 2026 年度城市  ·  ' + (city.coords || ''), ax + 54, ay + ah - 188);

    ctx.fillStyle = '#FBF6EB';
    ctx.font = '700 84px "Source Han Serif SC", "Songti SC", Georgia, serif';
    ctx.fillText(city.nameZh, ax + 54, ay + ah - 96);

    var zhW = ctx.measureText(city.nameZh).width;
    ctx.fillStyle = 'rgba(251,246,235,0.75)';
    ctx.font = '600 28px "DINPro", "Inter", sans-serif';
    ctx.fillText((city.enName || city.iata), ax + 82 + zhW, ay + ah - 102);

    ctx.fillStyle = 'rgba(251,246,235,0.90)';
    ctx.font = '400 28px "Source Han Sans SC", "Microsoft YaHei", sans-serif';
    var cleanPersona = String(city.persona || '把这一年最好的一阵风折进这座城').replace(/\n+/g, ' ').trim();
    var qLines = wrapChineseText(ctx, '「' + cleanPersona + '」', aw - 108, 2);
    qLines.forEach(function (ln, idx) {
      ctx.fillText(ln, ax + 54, ay + ah - 42 + idx * 34);
    });
    ctx.restore();

    /* 拱门双金线勾边 */
    ctx.save();
    archPath(ctx, ax, ay, aw, ah);
    ctx.strokeStyle = isDark ? 'rgba(223,190,130,0.68)' : lerpHex(cColor, '#4A3620', 0.35);
    ctx.lineWidth = 3.5;
    ctx.stroke();
    archPath(ctx, ax - 14, ay - 14, aw + 28, ah + 28);
    ctx.strokeStyle = isDark ? 'rgba(223,190,130,0.22)' : 'rgba(31,28,24,0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    /* 下半区：足迹邮票陈列 */
    var sy = 1368;
    ctx.textAlign = 'left';
    ctx.fillStyle = gold;
    ctx.font = '600 22px "DINPro", "Inter", sans-serif';
    ctx.fillText('MY 2026 FOOTPRINTS  ·  ' + visited.length + ' ' + (visited.length === 1 ? 'CITY' : 'CITIES'), 102, sy);

    var gx = 102, gw = W - 204;
    var cols = visited.length >= 10 ? 5 : (visited.length >= 6 ? 4 : Math.max(1, visited.length));
    if (visited.length === 6) cols = 3;
    var gap = 16;
    var rows = Math.ceil(visited.length / cols);
    var cellW = (gw - gap * (cols - 1)) / cols;
    var cellH = rows >= 3 ? 76 : (rows === 2 ? 96 : 112);

    visited.forEach(function (c, i) {
      var colIdx = i % cols;
      var rowIdx = Math.floor(i / cols);
      var cx = gx + colIdx * (cellW + gap);
      var cy = sy + 28 + rowIdx * (cellH + 14);
      var isSel = c.id === city.id;

      ctx.save();
      roundRectPath(ctx, cx, cy, cellW, cellH, 10);
      ctx.fillStyle = c.color || '#C83E2B';
      ctx.globalAlpha = isSel ? 1 : (isDark ? 0.86 : 0.90);
      ctx.fill();
      if (isSel) {
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#DFBE82';
        ctx.lineWidth = 4.5;
        ctx.stroke();
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.font = '700 ' + (cellH < 84 ? 26 : 30) + 'px "Source Han Serif SC", "Microsoft YaHei", serif';
      ctx.fillText((isSel ? '★ ' : '') + c.nameZh, cx + cellW / 2, cy + cellH * 0.52);
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.font = '500 16px "DINPro", "Inter", sans-serif';
      ctx.fillText(c.iata || '', cx + cellW / 2, cy + cellH * 0.80);
      ctx.restore();
    });

    /* 底栏总账与签章 */
    var fy = 1786;
    ctx.strokeStyle = isDark ? 'rgba(223,190,130,0.32)' : 'rgba(31,28,24,0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(102, fy); ctx.lineTo(W - 102, fy); ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = ink;
    ctx.font = '700 54px "DINPro", "Inter", sans-serif';
    ctx.fillText(modeMeta.totalNum || (visited.length + ' 城'), 102, fy + 82);

    ctx.fillStyle = muted;
    ctx.font = '400 24px "Source Han Sans SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(modeMeta.totalSub || '折行 2026 年度旅行纸卷', 102, fy + 128);

    ctx.fillStyle = gold;
    ctx.font = '600 24px "Source Han Serif SC", "Microsoft YaHei", sans-serif';
    ctx.fillText((opts.nextDest || '2027 下一站 · 未完待续'), 102, fy + 178);

    /* 朱砂/鎏金方印 */
    ctx.save();
    ctx.translate(W - 178, fy + 108);
    ctx.rotate(-0.07);
    roundRectPath(ctx, -64, -64, 128, 128, 14);
    ctx.fillStyle = 'rgba(200,62,43,0.14)';
    ctx.fill();
    ctx.strokeStyle = isDark ? '#E86A54' : '#C83E2B';
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.fillStyle = isDark ? '#F3907D' : '#C83E2B';
    ctx.textAlign = 'center';
    ctx.font = '700 38px "Source Han Serif SC", serif';
    ctx.fillText('折行', 0, -4);
    ctx.fillText('纸卷', 0, 38);
    ctx.restore();

    return canvas;
  }

  async function generatePosterDataURL(opts) {
    var visited = opts.visitedCities || [];
    var city = findSelectedCity(visited, opts.selectedCityId) || {};
    var ra = city.assets || {};
    var imgs = {};
    try {
      var res = await Promise.all([
        loadImageSafe(ra.l1),
        loadImageSafe(ra.l4),
        loadImageSafe(ra.l5)
      ]);
      imgs = { l1: res[0], l4: res[1], l5: res[2] };
    } catch (e) {
      imgs = {};
    }

    var optsWithImgs = Object.assign({}, opts, { _imgs: imgs });
    var canvas = renderPosterCanvas(optsWithImgs, true);
    try {
      var url = canvas.toDataURL('image/png');
      return { dataUrl: url, width: canvas.width, height: canvas.height, mode: 'full-photo' };
    } catch (err) {
      /* file:/// 严格跨域保护：自动回退无污染矢量纸雕海报，零 SecurityError */
      var safeCanvas = renderPosterCanvas(opts, false);
      var safeUrl = safeCanvas.toDataURL('image/png');
      return { dataUrl: safeUrl, width: safeCanvas.width, height: safeCanvas.height, mode: 'vector-safe' };
    }
  }

  async function exportPosterPNG(opts) {
    var result = await generatePosterDataURL(opts);
    var city = findSelectedCity(opts.visitedCities || [], opts.selectedCityId);
    var fileName = 'zhexing-2026-' + (city ? city.id : 'archive') + '-' + (opts.posterTheme === 'light' ? 'paper' : 'gold') + '.png';
    var a = document.createElement('a');
    a.href = result.dataUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return Object.assign({ fileName: fileName }, result);
  }

  function buildShareCaption(opts) {
    var visited = opts.visitedCities || [];
    var city = findSelectedCity(visited, opts.selectedCityId);
    var tier = getAchievementTier(visited.length);
    var cleanCaptionPersona = String(city && city.persona ? city.persona : '把一年的风折进这一页').replace(/\n+/g, ' ').trim();
    return '我的 2026 折行年度旅行成就：「' + tier.title + '」（点亮 ' + visited.length + ' 座城）\n' +
      '我选的 2026 年度城市是【' + (city ? city.nameZh : '杭州') + '】——「' + cleanCaptionPersona + '」\n' +
      ((opts.modeMeta && opts.modeMeta.totalNum) ? opts.modeMeta.totalNum + ' · ' : '') + '#折行2026 #年度旅行纸卷';
  }

  root.FinalePoster = {
    getAchievementTier: getAchievementTier,
    renderTierCrestSVG: renderTierCrestSVG,
    renderFinaleCardHTML: renderFinaleCardHTML,
    generatePosterDataURL: generatePosterDataURL,
    exportPosterPNG: exportPosterPNG,
    buildShareCaption: buildShareCaption,
    findSelectedCity: findSelectedCity
  };
})(window);
