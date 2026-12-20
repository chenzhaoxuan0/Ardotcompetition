/* ============================================================================
 * 折行 2026 · 全 15 城纸雕资产库 & 四套自适应叙事引擎数据 (cities-data.js)
 * 数据严格对齐 docs/research/city-landmarks.json 与 docs/narrative-storyboard-v1.md
 * ============================================================================ */

window.ALL_15_CITIES = {
  beijing: {
    id: 'beijing', nameZh: '北京', enName: 'BEIJING', seal: '京', typo: 'heritage', iata: 'PEK', coords: '39.90°N 116.41°E', lat: 39.9,
    color: '#A8382B', tier: 'deep', heroClass: '',
    spot: { x: 252, y: 412 },
    motion: { l2Delay: 0.045, l3Delay: 0.045, l2Rot: 0, l3Rot: 0, l4Rot: 0, arcX: 0.04, overshoot: 1.008, fgSplit: false, flyDir: 'rtl' },
    assets: {
      l1: 'assets/cities/beijing/l1_far.png',
      l2: 'assets/cities/beijing/l2_mid_left.png',
      l3: 'assets/cities/beijing/l3_mid_right.png',
      l4: 'assets/cities/beijing/l4_hero.png',
      l5: 'assets/cities/beijing/l5_fg.png',
      l6: 'assets/cities/beijing/l6_fly.png', l6Mode: 'bird'
    }
  },
  shanghai: {
    id: 'shanghai', nameZh: '上海', enName: 'SHANGHAI', seal: '沪', typo: 'deco', iata: 'SHA', coords: '31.23°N 121.47°E', lat: 31.2,
    color: '#234A6E', tier: 'deep', heroClass: 'hero-tall',
    spot: { x: 266, y: 416 },
    motion: { l2Delay: 0.035, l3Delay: 0.055, l2Rot: -3, l3Rot: 3, l4Rot: 0, arcX: 0.08, overshoot: 1.010, fgSplit: false, flyDir: 'ltr' },
    assets: {
      l1: 'assets/cities/shanghai/l1_far_v5.png',
      l2: 'assets/cities/shanghai/l2_mid_left_v2.png',
      l3: 'assets/cities/shanghai/l3_mid_right_v3.png',
      l4: 'assets/cities/shanghai/l4_hero.png',
      l5: 'assets/cities/shanghai/l5_fg.png',
      l6: null
    }
  },
  hangzhou: {
    id: 'hangzhou', nameZh: '杭州', enName: 'HANGZHOU', seal: '杭', typo: 'jiangnan', iata: 'HGH', coords: '30.27°N 120.15°E', lat: 30.3,
    color: '#3F8B7F', tier: 'deep', heroClass: '',
    spot: { x: 274, y: 418 },
    motion: { l2Delay: 0.04, l3Delay: 0.06, l2Rot: -2.5, l3Rot: 2.5, l4Rot: -1, arcX: 0.10, overshoot: 1.008, fgSplit: true, flyDir: 'ltr' },
    assets: {
      l1: 'assets/cities/hangzhou/l1_far.png',
      l2: 'assets/cities/hangzhou/l2_mid_left.png',
      l3: 'assets/cities/hangzhou/l3_mid_right.png',
      l4: 'assets/cities/hangzhou/l4_hero.png',
      l5: 'assets/cities/hangzhou/l5_fg.png',
      l5Left: 'assets/cities/hangzhou/l5_fg_left.png',
      l5Right: 'assets/cities/hangzhou/l5_fg_right.png',
      l6: 'assets/cities/hangzhou/l6_fly.png', l6Mode: 'leaves'
    }
  },
  chongqing: {
    id: 'chongqing', nameZh: '重庆', enName: 'CHONGQING', seal: '渝', typo: 'kinetic', iata: 'CKG', coords: '29.56°N 106.55°E', lat: 29.6,
    color: '#D9832E', tier: 'deep', heroClass: '',
    spot: { x: 52, y: 418 },
    motion: { l2Delay: 0.025, l3Delay: 0.055, l2Rot: -5, l3Rot: 5, l4Rot: -2, arcX: 0.14, overshoot: 1.015, fgSplit: false, flyDir: 'ltr' },
    assets: {
      l1: 'assets/cities/chongqing/l1_far.png',
      l2: 'assets/cities/chongqing/l2_mid_left.png',
      l3: 'assets/cities/chongqing/l3_mid_right.png',
      l4: 'assets/cities/chongqing/l4_hero.png',
      l5: 'assets/cities/chongqing/l5_fg.png',
      l6: 'assets/cities/chongqing/l6_fly.png', l6Mode: 'cableway'
    }
  },
  chengdu: {
    id: 'chengdu', nameZh: '成都', enName: 'CHENGDU', seal: '蓉', typo: 'jiangnan', iata: 'CTU', coords: '30.57°N 104.07°E', lat: 30.6,
    color: '#C63A2F', tier: 'deep', heroClass: '',
    spot: { x: 268, y: 416 },
    motion: { l2Delay: 0.03, l3Delay: 0.06, l2Rot: -3, l3Rot: 3, l4Rot: -1, arcX: 0.14, overshoot: 1.014, fgSplit: false, flyDir: 'ltr' },
    assets: {
      l1: 'assets/cities/chengdu/l1_far.png',
      l2: 'assets/cities/chengdu/l2_mid_left.png',
      l3: 'assets/cities/chengdu/l3_mid_right.png',
      l4: 'assets/cities/chengdu/l4_hero.png',
      l5: 'assets/cities/chengdu/l5_fg.png',
      l6: null
    }
  },
  xian: {
    id: 'xian', nameZh: '西安', enName: 'XI’AN', seal: '陕', typo: 'heritage', iata: 'XIY', coords: '34.34°N 108.94°E', lat: 34.3,
    color: '#465B6B', tier: 'deep', heroClass: '',
    spot: { x: 64, y: 414 },
    motion: { l2Delay: 0.05, l3Delay: 0.05, l2Rot: 0, l3Rot: 0, l4Rot: 0, arcX: 0.04, overshoot: 1.008, fgSplit: false, flyDir: 'ltr' },
    assets: {
      l1: 'assets/cities/xian/l1_far.png',
      l2: 'assets/cities/xian/l2_mid_left.png',
      l3: 'assets/cities/xian/l3_mid_right.png',
      l4: 'assets/cities/xian/l4_hero.png',
      l5: 'assets/cities/xian/l5_fg.png',
      l6: null
    }
  },
  guangzhou: {
    id: 'guangzhou', nameZh: '广州', enName: 'GUANGZHOU', seal: '穗', typo: 'deco', iata: 'CAN', coords: '23.13°N 113.26°E', lat: 23.1,
    color: '#C63C2F', tier: 'deep', heroClass: 'hero-tall',
    spot: { x: 268, y: 418 },
    motion: { l2Delay: 0.03, l3Delay: 0.05, l2Rot: -2.5, l3Rot: 2.5, l4Rot: 0, arcX: 0.11, overshoot: 1.015, fgSplit: false, flyDir: 'ltr' },
    assets: {
      l1: 'assets/cities/guangzhou/l1_far.png',
      l2: 'assets/cities/guangzhou/l2_mid_left_v2.png',
      l3: 'assets/cities/guangzhou/l3_mid_right.png',
      l4: 'assets/cities/guangzhou/l4_hero_v2.png',
      l5: 'assets/cities/guangzhou/l5_fg.png',
      l6: null
    }
  },
  nanjing: {
    id: 'nanjing', nameZh: '南京', enName: 'NANJING', seal: '宁', typo: 'heritage', iata: 'NKG', coords: '32.06°N 118.80°E', lat: 32.1,
    color: '#4F7F52', tier: 'deep', heroClass: '',
    spot: { x: 56, y: 416 },
    motion: { l2Delay: 0.045, l3Delay: 0.045, l2Rot: -2, l3Rot: 2, l4Rot: 0, arcX: 0.06, overshoot: 1.008, fgSplit: false, flyDir: 'rtl' },
    assets: {
      l1: 'assets/cities/nanjing/l1_far.png',
      l2: 'assets/cities/nanjing/l2_mid_left.png',
      l3: 'assets/cities/nanjing/l3_mid_right.png',
      l4: 'assets/cities/nanjing/l4_hero.png',
      l5: 'assets/cities/nanjing/l5_fg.png',
      l6: null
    }
  },
  changsha: {
    id: 'changsha', nameZh: '长沙', enName: 'CHANGSHA', seal: '长', typo: 'kinetic', iata: 'CSX', coords: '28.23°N 112.94°E', lat: 28.2,
    color: '#B8392E', tier: 'deep', heroClass: '',
    spot: { x: 264, y: 416 },
    motion: { l2Delay: 0.025, l3Delay: 0.05, l2Rot: -4, l3Rot: 4, l4Rot: -1.5, arcX: 0.13, overshoot: 1.016, fgSplit: false, flyDir: 'ltr' },
    assets: {
      l1: 'assets/cities/changsha/l1_far.png',
      l2: 'assets/cities/changsha/l2_mid_left.png',
      l3: 'assets/cities/changsha/l3_mid_right.png',
      l4: 'assets/cities/changsha/l4_hero.png',
      l5: 'assets/cities/changsha/l5_fg.png',
      l6: null
    }
  },
  shenzhen: {
    id: 'shenzhen', nameZh: '深圳', enName: 'SHENZHEN', seal: '深', typo: 'swiss', iata: 'SZX', coords: '22.54°N 114.06°E', lat: 22.5,
    color: '#2378A0', tier: 'deep', heroClass: 'hero-tall',
    spot: { x: 268, y: 422 },
    motion: { l2Delay: 0.02, l3Delay: 0.04, l2Rot: 0, l3Rot: 0, l4Rot: 0, arcX: 0.05, overshoot: 1.006, fgSplit: false, flyDir: 'ltr' },
    assets: {
      l1: 'assets/cities/shenzhen/l1_far.png',
      l2: 'assets/cities/shenzhen/l2_mid_left_v8.png',
      l3: 'assets/cities/shenzhen/l3_mid_right_v6.png',
      l4: 'assets/cities/shenzhen/l4_hero_v5.png',
      l5: 'assets/cities/shenzhen/l5_fg_v5.png',
      l6: null
    }
  },
  wuhan: {
    id: 'wuhan', nameZh: '武汉', enName: 'WUHAN', seal: '汉', typo: 'jiangnan', iata: 'WUH', coords: '30.59°N 114.31°E', lat: 30.6,
    color: '#D47B8E', tier: 'light', heroClass: 'hero-solo',
    spot: { x: 266, y: 416 },
    motion: { l2Delay: 0.04, l3Delay: 0.06, l2Rot: 0, l3Rot: 0, l4Rot: -1, arcX: 0.10, overshoot: 1.010, fgSplit: false, flyDir: 'rtl' },
    assets: {
      l1: 'assets/cities/wuhan/l1_far.png',
      l2: null, l3: null,
      l4: 'assets/cities/wuhan/l4_hero.png',
      l5: 'assets/cities/wuhan/l5_fg.png',
      l6: 'assets/cities/wuhan/l6_fly.png', l6Mode: 'leaves'
    }
  },
  kunming: {
    id: 'kunming', nameZh: '昆明', enName: 'KUNMING', seal: '昆', typo: 'jiangnan', iata: 'KMG', coords: '25.04°N 102.71°E', lat: 25.0,
    color: '#6F7B76', tier: 'light', heroClass: 'hero-solo',
    spot: { x: 58, y: 418 },
    motion: { l2Delay: 0.04, l3Delay: 0.06, l2Rot: 0, l3Rot: 0, l4Rot: 0, arcX: 0.10, overshoot: 1.010, fgSplit: false, flyDir: 'ltr' },
    assets: {
      l1: 'assets/cities/kunming/l1_far.png',
      l2: 'assets/cities/kunming/l2_mid_left.png', l3: 'assets/cities/kunming/l3_mid_right.png',
      l4: 'assets/cities/kunming/l4_hero.png',
      l5: 'assets/cities/kunming/l5_fg.png',
      l6: 'assets/cities/kunming/l6_fly.png', l6Mode: 'bird'
    }
  },
  xiamen: {
    id: 'xiamen', nameZh: '厦门', enName: 'XIAMEN', seal: '厦', typo: 'horizon', iata: 'XMN', coords: '24.48°N 118.09°E', lat: 24.5,
    color: '#B5533C', tier: 'light', heroClass: 'hero-solo',
    spot: { x: 268, y: 418 },
    motion: { l2Delay: 0.04, l3Delay: 0.06, l2Rot: 0, l3Rot: 0, l4Rot: -1, arcX: 0.10, overshoot: 1.010, fgSplit: true, flyDir: 'ltr' },
    assets: {
      l1: 'assets/cities/xiamen/l1_far.png',
      l2: 'assets/cities/xiamen/l2_mid_left.png', l3: 'assets/cities/xiamen/l3_mid_right.png',
      l4: 'assets/cities/xiamen/l4_hero.png',
      l5: 'assets/cities/xiamen/l5_fg_v2.png',
      l5Left: 'assets/cities/xiamen/l5_fg_v2_left.png',
      l5Right: 'assets/cities/xiamen/l5_fg_v2_right.png',
      l6: null
    }
  },
  harbin: {
    id: 'harbin', nameZh: '哈尔滨', enName: 'HARBIN', seal: '冰', typo: 'horizon', iata: 'HRB', coords: '45.80°N 126.53°E', lat: 45.8,
    color: '#6BAED3', tier: 'light', heroClass: 'hero-solo',
    spot: { x: 56, y: 418 },
    motion: { l2Delay: 0.05, l3Delay: 0.05, l2Rot: 0, l3Rot: 0, l4Rot: 0, arcX: 0.06, overshoot: 1.004, fgSplit: false, flyDir: 'rtl' },
    assets: {
      l1: 'assets/cities/harbin/l1_far.png',
      l2: 'assets/cities/harbin/l2_mid_left.png', l3: 'assets/cities/harbin/l3_mid_right.png',
      l4: 'assets/cities/harbin/l4_hero.png',
      l5: 'assets/cities/harbin/l5_fg.png',
      l6: null
    }
  },
  sanya: {
    id: 'sanya', nameZh: '三亚', enName: 'SANYA', seal: '琼', typo: 'horizon', iata: 'SYX', coords: '18.25°N 109.51°E', lat: 18.3,
    color: '#2A8C72', tier: 'light', heroClass: 'hero-tall',
    spot: { x: 270, y: 420 },
    motion: { l2Delay: 0.05, l3Delay: 0.05, l2Rot: 0, l3Rot: 0, l4Rot: 0, arcX: 0.06, overshoot: 1.004, fgSplit: true, flyDir: 'ltr' },
    assets: {
      l1: 'assets/cities/sanya/l1_far.png',
      l2: null, l3: null,
      l4: 'assets/cities/sanya/l4_hero.png',
      l5: 'assets/cities/sanya/l5_fg.png',
      l5Left: 'assets/cities/sanya/l5_fg_left.png',
      l5Right: 'assets/cities/sanya/l5_fg_right.png',
      l6: null
    }
  }
};

window.NARRATIVE_MODES = {
  /* ====== Mode A：15 城完整四季折痕达人版 ====== */
  a: {
    id: 'a',
    topMeta: 'MODE A · 四季折痕 · 15城全量',
    defaultAnnualCity: 'chongqing',
    landingStats: [
      { v: '15', k: '点亮城市' },
      { v: '23,860', k: '年度公里' },
      { v: '48', k: '在路天数' }
    ],
    landingArt: {
      left: 'assets/cities/chongqing/l4_hero.png',
      hero: 'assets/cities/beijing/l4_hero.png',
      right: 'assets/cities/hangzhou/l4_hero.png',
      fg: 'assets/cities/beijing/l5_fg.png'
    },
    cover: { tag: '15 CITIES', sub: '林川的 15 城立体剪纸档案', badge: '15 城', img: 'assets/cities/beijing/l4_hero.png', bg: '#A8382B' },
    introTitle: '2026，你把 12 个月<br>折进了 15 座城。',
    introLead: '不用地球仪，也不用成绩单。按春夏秋冬四道折痕往下滑，让今年走过的 15 座地标一张张从纸里立起来。',
    introBigNum: '23,860 <span style="font-size:15px;font-weight:500;">km</span>',
    introBigUnit: '全年总步数 684,200 步 · 约等于把南京明城墙来回走 13 圈',
    introSubRow: '18 次出发 · 48 天在路上 · 36 晚异乡落脚',
    scrollCue: '向下连续滑动 · 展开 15 城四季纸卷',
    latTicks: null,
    transitions: [
      {
        afterCityIdx: 2, id: 't_a1_spring_summer', theme: 'warm-ember', climax: 'fireworks',
        headline: '把微凉的春风收好，一头扎进滚烫的夏夜。'
      },
      {
        afterCityIdx: 5, id: 't_a2_summer_autumn', theme: 'amber-leaf', climax: 'autumn-leaves',
        headline: '把夏夜的沸腾调小一格，去梧桐下走慢一点。'
      },
      {
        afterCityIdx: 8, id: 't_a3_autumn_coast', theme: 'coast-breeze', climax: 'ocean-tide',
        headline: '告别北方转凉的城墙，向南钻进暖海的风。'
      },
      {
        afterCityIdx: 11, id: 't_a4_frost_to_sun', theme: 'frost-to-sun', climax: 'snow-to-sun',
        headline: '在最后的日子里，把真雪与暖海一起走完。'
      }
    ],
    citySeq: [
      {
        baseId: 'beijing', index: '01', total: '15', chapter: '第一组 · 早春启程',
        stay: '到访 2 次 · 5 天 4 晚', persona: '六百年中轴线上，红墙黄瓦接住京华的每一道斜阳。',
        metric: '18,420', metricTag: '日均步数'
      },
      {
        baseId: 'hangzhou', index: '02', total: '15', chapter: '第一组 · 早春启程',
        stay: '到访 2 次 · 4 天 3 晚', persona: '一半山水一半诗，断桥残雪与西湖烟雨长驻江南。',
        metric: '14.8 km', metricTag: '环西湖骑行'
      },
      {
        baseId: 'wuhan', index: '03', total: '15', chapter: '第一组 · 早春启程',
        stay: '到访 1 次 · 2 天 1 晚', persona: '大江大湖汇荆楚，黄鹤楼前吹过一城春樱与江涛。',
        metric: '48 h', metricTag: '周末快闪'
      },
      {
        baseId: 'chongqing', index: '04', total: '15', chapter: '第二组 · 盛夏烟火',
        stay: '到访 2 次 · 5 天 4 晚', persona: '两江交汇起巴渝，千阶山城把吊脚楼叠进了云雾里。',
        metric: '31,420', metricTag: '单日暴走峰值'
      },
      {
        baseId: 'changsha', index: '05', total: '15', chapter: '第二组 · 盛夏烟火',
        stay: '到访 1 次 · 3 天 3 晚', persona: '岳麓书院承千年文脉，橘子洲头江风吹亮星城夜色。',
        metric: '01:20', metricTag: '最晚宵夜时刻'
      },
      {
        baseId: 'chengdu', index: '06', total: '15', chapter: '第二组 · 盛夏烟火',
        stay: '到访 1 次 · 5 天 4 晚', persona: '锦官城里竹影重重，三千年巴蜀烟火慢在盖碗茶香中。',
        metric: '6 碗茶', metricTag: '人民公园慢饮'
      },
      {
        baseId: 'shanghai', index: '07', total: '15', chapter: '第三组 · 金秋漫步',
        stay: '到访 1 次 · 4 天 3 晚', persona: '万国钟声与浦江潮信之间，海派风华绵延百年。',
        metric: '18,400', metricTag: '武康路步数'
      },
      {
        baseId: 'nanjing', index: '08', total: '15', chapter: '第三组 · 金秋漫步',
        stay: '到访 1 次 · 3 天 2 晚', persona: '六朝金粉沉淀成紫金松涛，明城墙下淌着秦淮月色。',
        metric: '392 级', metricTag: '中山陵石阶'
      },
      {
        baseId: 'xian', index: '09', total: '15', chapter: '第三组 · 金秋漫步',
        stay: '到访 1 次 · 4 天 3 晚', persona: '十三朝古都的风，至今仍在六百年青砖城墙上回响。',
        metric: '13.7 km', metricTag: '明城墙环骑'
      },
      {
        baseId: 'shenzhen', index: '10', total: '15', chapter: '第四组 · 暖海微风',
        stay: '到访 1 次 · 2 天 2 晚', persona: '南海潮涌四十年，山海湾畔立起最年轻的天际线。',
        metric: '45 min', metricTag: '深圳湾听海'
      },
      {
        baseId: 'guangzhou', index: '11', total: '15', chapter: '第四组 · 暖海微风',
        stay: '到访 1 次 · 3 天 2 晚', persona: '千年商都临珠水，骑楼花影与一盅两件藏尽岭南温情。',
        metric: '9 家老店', metricTag: '岭南寻味'
      },
      {
        baseId: 'xiamen', index: '12', total: '15', chapter: '第四组 · 暖海微风',
        stay: '到访 1 次 · 2 天 1 晚', persona: '红砖古厝听涛声，鼓浪屿的琴韵伴着鹭岛海风轻扬。',
        metric: '19:08', metricTag: '日光岩日落'
      },
      {
        baseId: 'kunming', index: '13', total: '15', chapter: '第五组 · 冰与海终章',
        stay: '到访 1 次 · 2 天 1 晚', persona: '云贵高原四季如春，滇池碧波年年迎候万里红嘴鸥。',
        metric: '20℃', metricTag: '暖冬晴温'
      },
      {
        baseId: 'harbin', index: '14', total: '15', chapter: '第五组 · 冰与海终章',
        stay: '到访 1 次 · 2 天 2 晚', persona: '松花江畔冰雕玉砌，洋葱穹顶下藏着北国百年浪漫。',
        metric: '-19℃', metricTag: '极寒刻度'
      },
      {
        baseId: 'sanya', index: '15', total: '15', chapter: '第五组 · 冰与海终章',
        stay: '到访 1 次 · 2 天 1 晚', persona: '天涯海角逐碧浪，北纬十八度的椰风把冬日吹成盛夏。',
        metric: '+43℃', metricTag: '跨海温差'
      }
    ],
    outro: {
      kicker: 'MODE A · 四季折痕全量结语',
      title: '有人替你记得这一年',
      badge: '2026 年度旅人称号',
      personaName: '临门起飞型 P 人',
      personaProof: '平均提前 2.4 天订票 · 6 次 24h 内说走就走',
      cardType: 'grid15',
      totalNum: '15 城 · 23,860 km',
      totalSub: '林川的 2026 折行纸卷 · 48 天 / 36 晚',
      nextLabel: '收藏夹里躺了 214 天还没去的城',
      nextDest: '2027 下一站 → 敦煌'
    }
  },

  /* ====== Mode B：6 城真实南北纵贯纬度版（-19℃ 哈尔滨 → 24℃ 三亚） ====== */
  b: {
    id: 'b',
    topMeta: 'MODE B · 纬度纵贯 · 6城经线',
    defaultAnnualCity: 'sanya',
    landingStats: [
      { v: '6', k: '经线城市' },
      { v: '27.5°', k: '纬度跨度' },
      { v: '43℃', k: '体感温差' }
    ],
    landingArt: {
      left: 'assets/cities/beijing/l4_hero.png',
      hero: 'assets/cities/harbin/l4_hero.png',
      right: 'assets/cities/sanya/l4_hero.png',
      fg: 'assets/cities/harbin/l5_fg.png'
    },
    cover: { tag: '27.5° SPAN', sub: '从 -19℃ 到 24℃ 的南北经纬纸卷', badge: '43℃', img: 'assets/cities/harbin/l4_hero.png', bg: '#234A6E' },
    introTitle: '2026，你用脚步<br>量过 27.5° 纬度。',
    introLead: '打破日历，按真实地理纬度自北向南展开——往下滑，从北纬 45.8° 的冰城暴雪一路滑到 18.3° 的翡翠海浪。',
    introBigNum: '43℃ <span style="font-size:15px;font-weight:500;">极致温差跨度</span>',
    introBigUnit: '最北哈尔滨 45.8°N (-19℃) → 最南三亚 18.3°N (24℃)',
    introSubRow: '6 城南北纵贯线 · 单程最远直飞 3,380 km',
    scrollCue: '沿北纬 45.80° 向下滑 · 丈量你的南北经线',
    latTicks: ['45.8°N 哈', '39.9°N 京', '34.3°N 陕', '29.6°N 渝', '25.0°N 昆', '18.3°N 琼'],
    transitions: [
      {
        afterCityIdx: 2, id: 't_b1_cold_to_warm', theme: 'frost-to-sun', climax: 'snow-to-sun',
        headline: '翻过秦岭分界线，把冷空气留在身后。'
      }
    ],
    citySeq: [
      {
        baseId: 'harbin', index: '45.8°N', total: '极北', chapter: '北纬 45.80°',
        stay: '到访 1 次 · 2 天 2 晚', persona: '松花江畔冰雕玉砌，洋葱穹顶下藏着北国百年浪漫。',
        metric: '-19℃', metricTag: '极北极寒刻度'
      },
      {
        baseId: 'beijing', index: '39.9°N', total: '华北', chapter: '北纬 39.90°',
        stay: '到访 2 次 · 5 天 4 晚', persona: '六百年中轴线上，红墙黄瓦接住京华的每一道斜阳。',
        metric: '1,058 km', metricTag: '南下跨度'
      },
      {
        baseId: 'xian', index: '34.3°N', total: '关中', chapter: '北纬 34.34°',
        stay: '到访 1 次 · 4 天 3 晚', persona: '十三朝古都的风，至今仍在六百年青砖城墙上回响。',
        metric: '13.7 km', metricTag: '明城墙环骑'
      },
      {
        baseId: 'chongqing', index: '29.6°N', total: '巴渝', chapter: '北纬 29.56°',
        stay: '到访 2 次 · 5 天 4 晚', persona: '两江交汇起巴渝，千阶山城把吊脚楼叠进了云雾里。',
        metric: '31,420', metricTag: '单日暴走峰值'
      },
      {
        baseId: 'kunming', index: '25.0°N', total: '云贵', chapter: '北纬 25.04°',
        stay: '到访 1 次 · 2 天 1 晚', persona: '云贵高原四季如春，滇池碧波年年迎候万里红嘴鸥。',
        metric: '1,891 m', metricTag: '最高城市海拔'
      },
      {
        baseId: 'sanya', index: '18.3°N', total: '极南', chapter: '北纬 18.25°',
        stay: '到访 1 次 · 2 天 1 晚', persona: '天涯海角逐碧浪，北纬十八度的椰风把冬日吹成盛夏。',
        metric: '+43℃', metricTag: '南北温差跨度'
      }
    ],
    outro: {
      kicker: 'MODE B · 6 城南北纵贯档案',
      title: '你的脚步，是一把量中国的尺',
      badge: '2026 地理跨度称号',
      personaName: '跨度丈量者',
      personaProof: '纵跨 27.5° 纬度 · 经历 43℃ 极致体感温差',
      cardType: 'latitude',
      totalNum: '6 城 · 27.5°N · 43℃',
      totalSub: '哈尔滨 45.8°N → 三亚 18.3°N 纵贯纸卷',
      nextLabel: '下一道想去丈量的东西经度坐标',
      nextDest: '2027 向西 → 敦煌 40.14°N 94.66°E'
    }
  },

  /* ====== Mode C：8 城情绪出逃动机切片版 ====== */
  c: {
    id: 'c',
    topMeta: 'MODE C · 出逃动机 · 8城切片',
    defaultAnnualCity: 'chongqing',
    landingStats: [
      { v: '8', k: '出逃城市' },
      { v: '3', k: '真实念头' },
      { v: '4', k: '凌晨觅食' }
    ],
    landingArt: {
      left: 'assets/cities/shanghai/l4_hero.png',
      hero: 'assets/cities/chongqing/l4_hero.png',
      right: 'assets/cities/hangzhou/l4_hero.png',
      fg: 'assets/cities/chongqing/l5_fg.png'
    },
    cover: { tag: '3 MOTIVES', sub: '为 3 种真实念头买过的 8 城车票', badge: '8 城', img: 'assets/cities/chongqing/l4_hero.png', bg: '#B84A24' },
    introTitle: '2026，你为 3 种<br>念头买过车票。',
    introLead: '不按日历，也不按地图。我们把今年 8 座城市的机票和车票，按你下单那一刻最真实的念头重新理了一遍。',
    introBigNum: '3 种 <span style="font-size:15px;font-weight:500;">高频出逃动机</span>',
    introBigUnit: '出差顺手偷一天（3城）· 想被烟火吞没（4城）· 想一个人静静（1城）',
    introSubRow: '3 次临时改签留宿 · 4 次凌晨觅食 · 2 次 05:30 起床',
    scrollCue: '往下滑 · 看看你今年最真实的 8 次出逃',
    latTicks: null,
    transitions: [
      {
        afterCityIdx: 2, id: 't_c1_work_to_fire', theme: 'warm-ember', climax: 'fireworks',
        headline: '离开喧嚣白昼，去最热的夜里接住自己。'
      },
      {
        afterCityIdx: 6, id: 't_c2_fire_to_quiet', theme: 'coast-breeze', climax: 'ocean-tide',
        headline: '看过所有热闹之后，留一片清晨的湖给自己。'
      }
    ],
    citySeq: [
      {
        baseId: 'beijing', index: '01', total: '08', chapter: '切片 ①',
        stay: '到访 2 次 · 5 天 4 晚', persona: '六百年中轴线上，红墙黄瓦接住京华的每一道斜阳。',
        metric: '18,420', metricTag: '日均步数'
      },
      {
        baseId: 'shanghai', index: '02', total: '08', chapter: '切片 ①',
        stay: '到访 1 次 · 4 天 3 晚', persona: '万国钟声与浦江潮信之间，海派风华绵延百年。',
        metric: '18,400', metricTag: '武康路步数'
      },
      {
        baseId: 'shenzhen', index: '03', total: '08', chapter: '切片 ①',
        stay: '到访 1 次 · 2 天 2 晚', persona: '南海潮涌四十年，山海湾畔立起最年轻的天际线。',
        metric: '45 min', metricTag: '深圳湾听海'
      },
      {
        baseId: 'chongqing', index: '04', total: '08', chapter: '切片 ②',
        stay: '到访 2 次 · 5 天 4 晚', persona: '两江交汇起巴渝，千阶山城把吊脚楼叠进了云雾里。',
        metric: '31,420', metricTag: '单日暴走峰值'
      },
      {
        baseId: 'changsha', index: '05', total: '08', chapter: '切片 ②',
        stay: '到访 1 次 · 3 天 3 晚', persona: '岳麓书院承千年文脉，橘子洲头江风吹亮星城夜色。',
        metric: '01:20', metricTag: '最晚宵夜时刻'
      },
      {
        baseId: 'chengdu', index: '06', total: '08', chapter: '切片 ②',
        stay: '到访 1 次 · 5 天 4 晚', persona: '锦官城里竹影重重，三千年巴蜀烟火慢在盖碗茶香中。',
        metric: '6 碗茶', metricTag: '人民公园慢饮'
      },
      {
        baseId: 'guangzhou', index: '07', total: '08', chapter: '切片 ②',
        stay: '到访 1 次 · 3 天 2 晚', persona: '千年商都临珠水，骑楼花影与一盅两件藏尽岭南温情。',
        metric: '9 家老店', metricTag: '岭南寻味'
      },
      {
        baseId: 'hangzhou', index: '08', total: '08', chapter: '切片 ③',
        stay: '到访 2 次 · 4 天 3 晚', persona: '一半山水一半诗，断桥残雪与西湖烟雨长驻江南。',
        metric: '06:10', metricTag: '独享断桥晨雾'
      }
    ],
    outro: {
      kicker: 'MODE C · 出逃动机结语',
      title: '每一次买票，都是你在照顾自己',
      badge: '2026 出逃人格切片',
      personaName: '精准出逃选手',
      personaProof: '3 城出差偷闲 · 4 城烟火治愈 · 1 城清晨独处',
      cardType: 'motive',
      totalNum: '3 种念头 · 8 城出逃',
      totalSub: '不为了打卡，只为了喘一口气',
      nextLabel: '留给下一次“突然想消失三天”的备选地',
      nextDest: '2027 出逃清单 → 敦煌大漠'
    }
  },

  /* ====== Mode D：少城 / 轻出行专属温柔版（全年仅去 2 城 · 0 灰色空格） ====== */
  d: {
    id: 'd',
    topMeta: 'MODE D · 一城深耕 · 轻出行专版',
    defaultAnnualCity: 'hangzhou',
    landingStats: [
      { v: '2', k: '珍藏城市' },
      { v: '3', k: '出发次数' },
      { v: '9', k: '在路天数' }
    ],
    landingArt: {
      left: 'assets/cities/chongqing/l4_hero.png',
      hero: 'assets/cities/hangzhou/l4_hero.png',
      right: 'assets/cities/hangzhou/l3_mid_right.png',
      fg: 'assets/cities/hangzhou/l5_fg.png'
    },
    cover: { tag: '2 CITIES', sub: '去得少，但每一程都很深', badge: '2 城', img: 'assets/cities/hangzhou/l4_hero.png', bg: '#3F8B7F' },
    introTitle: '2026，你只去了<br>2 座城。',
    introLead: '去得少，不代表这一年很轻。有的人走过 20 个地方，也没记住一场 06:10 的晨雾和一碗凌晨小面。',
    introBigNum: '2 座城 <span style="font-size:15px;font-weight:500;">· 3 次出发</span>',
    introBigUnit: '9 天在路上 · 7 晚异乡好眠 · 留白多，但每一程都很深',
    introSubRow: '杭州重游 2 次 · 重庆全年唯一远行 · 零凑数',
    scrollCue: '慢慢往下滑 · 重温这两座你真正记住的城市',
    latTicks: null,
    transitions: [
      {
        afterCityIdx: 0, id: 't_d1_lake_to_mountain', theme: 'amber-leaf', climax: 'autumn-leaves',
        headline: '同一片湖看熟了，想去陌生的山河走一回。'
      }
    ],
    citySeq: [
      {
        baseId: 'hangzhou', index: '01', total: '02', chapter: '双城深耕',
        stay: '到访 2 次 · 4 天 3 晚', persona: '一半山水一半诗，断桥残雪与西湖烟雨长驻江南。',
        metric: '14.8 km', metricTag: '环西湖骑行'
      },
      {
        baseId: 'chongqing', index: '02', total: '02', chapter: '双城深耕',
        stay: '到访 1 次 · 5 天 4 晚', persona: '两江交汇起巴渝，千阶山城把吊脚楼叠进了云雾里。',
        metric: '31,420', metricTag: '单日暴走峰值'
      }
    ],
    outro: {
      kicker: 'MODE D · 少城人群专属珍藏卡',
      title: '不必去满 15 城，记住 2 城就够了',
      badge: '2026 慢行珍藏',
      personaName: '深耕记忆的慢行者',
      personaProof: '全年 2 城 · 3 次出发 · 每一程都记得很清楚',
      cardType: 'collector2',
      totalNum: '2 城 · 9 天 · 7 晚',
      totalSub: '2026 折行珍藏双邮票 · 不凑数，只记真瞬间',
      nextLabel: '不着急赶路，明年慢慢去解锁第 3 座城',
      nextDest: '2027 心愿单 → 敦煌'
    }
  },

  /* ====== Mode E：一城深境 · 全年仅去 1 城独行珍藏版 ====== */
  e: {
    id: 'e',
    topMeta: 'MODE E · 一城深境 · 独行珍藏',
    defaultAnnualCity: 'hangzhou',
    landingStats: [
      { v: '1', k: '唯一深耕城' },
      { v: '2', k: '重返次数' },
      { v: '06:10', k: '独享断桥' }
    ],
    landingArt: {
      left: 'assets/cities/hangzhou/l2_mid_left.png',
      hero: 'assets/cities/hangzhou/l4_hero.png',
      right: 'assets/cities/hangzhou/l3_mid_right.png',
      fg: 'assets/cities/hangzhou/l5_fg.png'
    },
    cover: { tag: '1 CITY', sub: '一整年只偏爱一座城', badge: '1 城', img: 'assets/cities/hangzhou/l4_hero.png', bg: '#3F8B7F' },
    introTitle: '2026，你只去了<br>1 座城。',
    introLead: '不必用城市数量丈量丰盈。这一年你把两场最完整的晴天与晨雾，全都留给了同一片湖。',
    introBigNum: '1 座城 <span style="font-size:15px;font-weight:500;">· 重返 2 次</span>',
    introBigUnit: '共 4 天 3 晚 · 14.8 公里环湖骑行 · 真正认识了一座城的晨与昏',
    introSubRow: '1 座城 · 2 次重返 · 06:10 无人断桥',
    scrollCue: '慢慢往下滑 · 收藏你这一年独有的湖光',
    latTicks: null,
    transitions: [],
    citySeq: [
      {
        baseId: 'hangzhou', index: '01', total: '01', chapter: '一城深境',
        stay: '到访 2 次 · 4 天 3 晚', persona: '一半山水一半诗，断桥残雪与西湖烟雨长驻江南。',
        metric: '06:10', metricTag: '独享断桥晨雾'
      }
    ],
    outro: {
      kicker: 'MODE E · 独城珍藏结语',
      title: '一座城，也装得下一整年',
      badge: '2026 独城珍藏',
      personaName: '一城深境的独行者',
      personaProof: '全年 1 城 · 重返 2 次 · 记住每一寸晨雾与晚风',
      cardType: 'solo1',
      totalNum: '1 城 · 4 天 · 3 晚',
      totalSub: '2026 折行独城诗笺 · 把深情留给同一片湖',
      nextLabel: '不急着收集地图，明年再去遇见第 2 座城',
      nextDest: '2027 心愿单 → 敦煌'
    }
  }
};
