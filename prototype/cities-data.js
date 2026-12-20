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
        afterCityIdx: 2, id: 't_a1_spring_summer', chapterNum: '01', tag: '转折 · 01 / 春风入夏',
        theme: 'warm-ember', fromCityId: 'wuhan', toCityId: 'chongqing',
        metricShift: '16℃ → 35℃', fromLabel: '16℃ 江南春风', toLabel: '35℃ 盛夏夜色',
        fromColor: '#3F8B7F', toColor: '#D9832E',
        headline: '把微凉的春风收好，<br>一头扎进滚烫的夏夜。',
        sub: '告别春日的清晨薄雾与樱花雨，接下来三座城，把步频交给辣椒、茶汤与江风。',
        nextGroupTitle: '第二组 · 盛夏烟火',
        nextCities: ['重庆', '长沙', '成都']
      },
      {
        afterCityIdx: 5, id: 't_a2_summer_autumn', chapterNum: '02', tag: '转折 · 02 / 盛夏入秋',
        theme: 'amber-leaf', fromCityId: 'chengdu', toCityId: 'shanghai',
        metricShift: '32℃ → 18℃', fromLabel: '沸腾市井烟火', toLabel: '18℃ 梧桐清秋',
        fromColor: '#C63A2F', toColor: '#C9964D',
        headline: '把夏夜的沸腾调小一格，<br>去城墙与梧桐下走慢一点。',
        sub: '从巴蜀的松弛与夜宵热浪抽身，九月开始，风里有了落叶和青砖的味道。',
        nextGroupTitle: '第三组 · 金秋漫步',
        nextCities: ['上海', '南京', '西安']
      },
      {
        afterCityIdx: 8, id: 't_a3_autumn_coast', chapterNum: '03', tag: '转折 · 03 / 由冷入暖',
        theme: 'coast-breeze', fromCityId: 'xian', toCityId: 'shenzhen',
        metricShift: '11℃ → 25℃', fromLabel: '11℃ 北方深秋', toLabel: '25℃ 岭南暖海',
        fromColor: '#6F8FA6', toColor: '#56A3C7',
        headline: '告别北方转凉的城墙，<br>一路向南钻进 25℃ 的海风。',
        sub: '当长安夜风开始需要添外套，你南下追上还在穿短袖的海岸天际线与骑楼烟火。',
        nextGroupTitle: '第四组 · 暖海微风',
        nextCities: ['深圳', '广州', '厦门']
      },
      {
        afterCityIdx: 11, id: 't_a4_frost_to_sun', chapterNum: '04', tag: '转折 · 04 / 跨季终章',
        theme: 'frost-to-sun', fromCityId: 'harbin', toCityId: 'sanya',
        metricShift: '-19℃ → +24℃', fromLabel: '极寒雪原', toLabel: '翡翠暖海',
        fromColor: '#7AC4E6', toColor: '#3DB393',
        headline: '在一年最后的日子里，<br>把真雪与暖海一起走完。',
        sub: '先去高原晒一场暖冬，再偏要看一次零下 19℃ 的真雪，最后把整年风尘交给碧波。',
        nextGroupTitle: '第五组 · 冰与海终章',
        nextCities: ['昆明', '哈尔滨', '三亚']
      }
    ],
    citySeq: [
      {
        baseId: 'beijing', index: '01', total: '15', chapter: '第一组 · 早春启程',
        stay: '5天4晚 · 到访2次', persona: '开年先把自己从工位里拔出来',
        metric: '18,420', metricNote: '日均步数 · 在祈年殿前等过午后 15:00 的斜光',
        stories: ['04.12 下午 · 在故宫角楼护城河边等了 1 次日落，拍下 3 张倒影', '骑共享单车穿过长安街 4 回，听过 2 场胡同口鸽子哨'],
        whisperBefore: '开年第一趟出门，包里还塞着没合上的电脑'
      },
      {
        baseId: 'hangzhou', index: '02', total: '15', chapter: '第一组 · 早春启程',
        stay: '4天3晚 · 到访2次', persona: '三月逃出会议室，独自去接一场江南晨雾',
        metric: '14.8 km', metricNote: '环西湖骑行 · 06:10 独自走过还没醒来的断桥',
        stories: ['03.24 清晨 · 赶在人潮之前看完雷峰塔晨雾，买了 2 盒明前龙井', '去了 2 回依然没打卡完所有茶馆，决定把慢节奏留给下一次'],
        whisperBefore: '三月加班到周五，你临时买了张去江南的早班票'
      },
      {
        baseId: 'wuhan', index: '03', total: '15', chapter: '第一组 · 早春启程',
        stay: '2天1晚 · 周末闪现', persona: '赶在樱花落尽前 48 小时，走过长江大桥',
        metric: '48 h', metricNote: '周末高铁往返 · 老斋舍檐下接住一整场粉色风',
        stories: ['清晨 07:20 在粮道街捧着热干面边走边看黄鹤楼飞檐', '傍晚走完武汉长江大桥人行道，看橘色江面驶过鸣笛轮渡'],
        whisperBefore: '听说樱花只剩最后两天，你把双肩包一背就上了高铁'
      },
      {
        baseId: 'chongqing', index: '04', total: '15', chapter: '第二组 · 盛夏烟火',
        stay: '5天4晚 · 年度最常去', persona: '把夏夜和 8D 山城的热浪过到最满',
        metric: '31,420', metricNote: '05.02 单日暴走 · 导航第 3 次说已到达，你在 11 楼马路',
        stories: ['08.16 · 00:42 全年最晚到站重庆北，出站吃了碗 14 块豌杂面', '坐长江索道跨江 2 趟，在千厮门大桥吹了半小时江风'],
        whisperBefore: '五一前夜，你突然想在 8D 山城走丢一回'
      },
      {
        baseId: 'changsha', index: '05', total: '15', chapter: '第二组 · 盛夏烟火',
        stay: '3天3晚 · 深夜觅食', persona: '越夜越清醒，凌晨一点还在湘江边排队',
        metric: '01:20', metricNote: '坡子街夜宵打卡 · 3 天喝掉 7 杯茶颜，走了 6.2 km 橘子洲',
        stories: ['傍晚爬完岳麓山在爱晚亭避了一场夏阵雨', '江风配臭豆腐和冰绿豆沙，把白天的暑气全部冲散'],
        whisperBefore: '意犹未尽的辣意，把你直接送进了湘江边的夏夜'
      },
      {
        baseId: 'chengdu', index: '06', total: '15', chapter: '第二组 · 盛夏烟火',
        stay: '5天4晚 · 停留最慢', persona: '在竹影红墙与盖碗茶里，把夏天彻底过慢',
        metric: '6 碗茶', metricNote: '人民公园竹椅发呆 3 小时 · 顺便拍了 47 张熊猫打盹',
        stories: ['在武侯祠红墙竹影间避开正午日头，傍晚散步到安顺廊桥', '终于学会在一座城市里什么都不赶，只等晚饭开锅'],
        whisperBefore: '盛夏尾巴，你挑了一座最适合发呆的城市把步频降下来'
      },
      {
        baseId: 'shanghai', index: '07', total: '15', chapter: '第三组 · 金秋漫步',
        stay: '4天3晚 · 出差顺路', persona: '一半出差，一半顺手偷出两天的法租界咖啡香',
        metric: '5 杯手冲', metricNote: '武康路暴走 18,400 步 · 外滩海关钟声听见 2 回',
        stories: ['周五散会后合上电脑，沿着梧桐树影连逛 3 家独立书店', '晚上在浦东江边看东方明珠与三件套一起亮起暖灯'],
        whisperBefore: '九月开始出差变多，你学会了周五顺手多留一个周末'
      },
      {
        baseId: 'nanjing', index: '08', total: '15', chapter: '第三组 · 金秋漫步',
        stay: '3天2晚 · 秋叶慢行', persona: '爬完 392 级台阶，把秋天走成满眼松绿与金黄',
        metric: '392 级', metricNote: '中山陵石阶一步没歇 · 傍晚走过中华门明城墙',
        stories: ['在鸡鸣寺药师塔下避开人潮，吃掉 4 碗滚烫鸭血粉丝汤', '秦淮河画舫灯影晃起来的时候，觉得秋风刚好不冷'],
        whisperBefore: '趁着梧桐叶子刚变黄，你坐 1 小时高铁拐去了金陵'
      },
      {
        baseId: 'xian', index: '09', total: '15', chapter: '第三组 · 金秋漫步',
        stay: '4天3晚 · 古都尺度', persona: '在 600 年青砖城墙上，把长安城骑完一整圈',
        metric: '13.7 km', metricNote: '永宁门明城墙完整环骑 · 22:30 还在大唐不夜城看灯',
        stories: ['在大雁塔北广场看暮色一点点沉进青灰飞檐', '回民街深巷里一碗热腾腾的羊肉泡馍，自己掰了整整二十分钟'],
        whisperBefore: '秋意深了，你想去看看城墙最厚重的那座古都'
      },
      {
        baseId: 'shenzhen', index: '10', total: '15', chapter: '第四组 · 暖海微风',
        stay: '2天2晚 · 24h 闪现', persona: '日程最满的一次出差，还是偷出了 45 分钟看海',
        metric: '45 min', metricNote: '深圳湾海风散步 · 看完春笋与湾区之光再赶夜班机',
        stories: ['白天连开 4 场会，傍晚直接打车冲向深圳湾日落栈道', '海面泛起微蓝时觉得，再忙的城市也留着给人的透风口'],
        whisperBefore: '十月底临时加急出差，24 小时里你仍挤出 45 分钟去看海'
      },
      {
        baseId: 'guangzhou', index: '11', total: '15', chapter: '第四组 · 暖海微风',
        stay: '3天2晚 · 老字号巡礼', persona: '从早茶吃到深夜糖水，在沙面躲过一场午后阵雨',
        metric: '9 家老店', metricNote: '3 天打卡陈家祠灰塑、镇海楼与珠江畔小蛮腰夜景',
        stories: ['在沙面骑楼下躲了 40 分钟阵雨，顺手喝完一碗姜撞奶', '珠江夜风吹过小蛮腰镂空塔身，才发现南方十一月还穿着短袖'],
        whisperBefore: '出差结束不想立刻回家，干脆坐半小时城轨去广州喝早茶'
      },
      {
        baseId: 'xiamen', index: '12', total: '15', chapter: '第四组 · 暖海微风',
        stay: '2天1晚 · 听海放空', persona: '沿着环岛路骑进咸咸的海风里',
        metric: '19:08', metricNote: '鼓浪屿日光岩斜坡日落 · 红砖老楼被海风吹软了边角',
        stories: ['没有做任何景点清单，只在老巷口听了一下午钢琴和海浪', '傍晚在椰风寨踩完水，决定下次把年假留给海岛'],
        whisperBefore: '喝完早茶意犹未尽，又顺势拐去海风里吹了吹晚霞'
      },
      {
        baseId: 'kunming', index: '13', total: '15', chapter: '第五组 · 冰与海终章',
        stay: '2天1晚 · 滇池喂鸥', persona: '十一月末逃离阴冷，去滇池边看红嘴鸥掠过肩头',
        metric: '20℃ 暖冬', metricNote: '石林剑峰与滇池碧波 · 站在海埂大坝喂了一上午鸥群',
        stories: ['阳光直晒在脸上的那一刻，彻底忘了北方已经开始供暖', '买了一束 10 块钱的斗南洋桔梗，抱着上了回程航班'],
        whisperBefore: '收藏夹里躺了 214 天的敦煌留给明年，冬天先去云南晒个太阳'
      },
      {
        baseId: 'harbin', index: '14', total: '15', chapter: '第五组 · 冰与海终章',
        stay: '2天2晚 · 零下 19℃', persona: '不看一场真雪，总觉得这一年少了一页',
        metric: '-19℃', metricNote: '圣·索菲亚绿穹顶飘雪 · 睫毛结霜也要走完中央大街',
        stories: ['在零下 19℃ 咬下第一口马迭尔冰棍，手冻红了却笑得很开心', '冰雪大世界亮灯那一瞬，像一头撞进了透明的折纸城堡'],
        whisperBefore: '晒完暖阳，你偏想体验一次零下 19℃ 的真冬天'
      },
      {
        baseId: 'sanya', index: '15', total: '15', chapter: '第五组 · 冰与海终章',
        stay: '2天1晚 · 跨海收官', persona: '从暴雪直飞海浪，用 43℃ 温差给 2026 一个交代',
        metric: '+43℃ 跨越', metricNote: '12.05 哈尔滨 → 三亚 · 横跨 27.5° 纬度落进亚龙湾翡翠浪',
        stories: ['昨天还在穿羽绒服看索菲亚教堂，今天站在南山海上观音前吹海风', '把一年的奔波都交给三层海浪，准备轻装走进 2027'],
        whisperBefore: '零下 19℃ 撑不住了，你连夜买了一张最南的票直飞 24℃'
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
        afterCityIdx: 2, id: 't_b1_cold_to_warm', chapterNum: '01', tag: '地理转折 · 翻越秦岭',
        theme: 'frost-to-sun', fromCityId: 'xian', toCityId: 'chongqing',
        metricShift: '-19℃ → +24℃', fromLabel: '-19℃ 北方干冷', toLabel: '+24℃ 南方暖海',
        fromColor: '#7AC4E6', toColor: '#3DB393',
        headline: '翻过秦岭分界线，<br>冷空气被留在了身后。',
        sub: '离开哈尔滨的暴雪与关中的干燥晚风，海拔与暖意一起升高，一直延伸向热带翡翠浪。',
        nextGroupTitle: '南段 · 立体山河与暖海',
        nextCities: ['重庆', '昆明', '三亚']
      }
    ],
    citySeq: [
      {
        baseId: 'harbin', index: '45.8°N', total: '极北', chapter: '松嫩平原 · 北纬 45.80° · -19℃',
        stay: '最北坐标 · 零下 19℃', persona: '整条中国经线的冰雪起点',
        metric: '-19℃', metricNote: '全年最北最冷刻度 · 圣·索菲亚绿穹顶落满新雪',
        stories: ['呼出的白气瞬间凝在围巾上，踩着嘎吱作响的积雪走过中央大街', '从这里一路向南，前方还有 3,380 公里等待展开'],
        whisperBefore: '北纬 45.80° · 从零下 19℃ 的松花江畔出发，一路向南'
      },
      {
        baseId: 'beijing', index: '39.9°N', total: '华北', chapter: '华北平原 · 北纬 39.90°',
        stay: '南下 1,058 km · 干燥晴朗', persona: '华北中轴线上的方正尺度',
        metric: '1,058 km', metricNote: '告别冰原南下华北 · 在祈年殿等午后 15:00 的干爽斜光',
        stories: ['空气依然清冽，长安街东西笔直骑行 4 回', '夕阳照在故宫角楼护城河上，气温回升了整整 15℃'],
        whisperBefore: '向南跨越 1,058 km · 离开雪原，落进华北中轴线晴空'
      },
      {
        baseId: 'xian', index: '34.3°N', total: '关中', chapter: '关中盆地 · 北纬 34.34°',
        stay: '西南行 912 km · 秦岭北麓', persona: '跨过黄河与关中，撞见最厚重的青灰城墙',
        metric: '13.7 km', metricNote: '永宁门明城墙完整环骑 · 脚下是秦岭以北最后的干燥晚风',
        stories: ['在大雁塔下抬头看暮色沉落，再往南翻过秦岭就是湿润南方', '南北地理分界线就在眼前，风味已经开始悄悄变化'],
        whisperBefore: '再向西南 912 km · 抵达秦岭北麓，骑完一圈明城墙'
      },
      {
        baseId: 'chongqing', index: '29.6°N', total: '巴渝', chapter: '四川盆地东缘 · 北纬 29.56°',
        stay: '翻越秦岭 580 km · 立体高差', persona: '翻过秦岭与大巴山，地形突然从平面变成 8D',
        metric: '68 层楼', metricNote: '05.02 单日 31,420 步累计爬升 · 长江索道凌空横渡雾色两江',
        stories: ['空气湿度骤升，凌晨 00:42 到站的江风里全是花椒与热气', '李子坝轻轨穿楼而过，彻底颠覆北方平原的空间直觉'],
        whisperBefore: '翻过秦岭山脉 580 km · 地形突然立体成 8D 山城'
      },
      {
        baseId: 'kunming', index: '25.0°N', total: '云贵', chapter: '云贵高原 · 北纬 25.04° · 海拔 1,891m',
        stay: '攀升海拔 +1,600m · 20℃ 暖阳', persona: '爬上近两千米云贵高原，撞进一整片蓝天与鸥群',
        metric: '1,891 m', metricNote: '全年最高城市海拔 · 滇池畔红嘴鸥从肩头掠过',
        stories: ['石林剑峰在高原直射阳光下投出锐利纸雕阴影', '外套彻底脱掉，空气轻得像随时能飘起来'],
        whisperBefore: '向西南攀升海拔 1,600 米 · 闯进北纬 25° 的高原暖阳'
      },
      {
        baseId: 'sanya', index: '18.3°N', total: '极南', chapter: '热带海岸 · 北纬 18.25° · +24℃',
        stay: '跨海抵达 · 全年最南坐标', persona: '27.5° 纬度的终点，是亚龙湾涌来的三层翡翠海浪',
        metric: '+43℃ 温差', metricNote: '从 -19℃ 哈尔滨一路滑到 +24℃ 三亚 · 南山海上观音静立碧波',
        stories: ['双脚踩进温热海水的瞬间，这一年的纵贯经线终于闭合', '从冰雪到椰风，你用一年时间把中国从头走到尾'],
        whisperBefore: '最后 1,100 km 跨海向南 · 从雪国彻底降落进 24℃ 翡翠海浪'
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
        afterCityIdx: 2, id: 't_c1_work_to_fire', chapterNum: '01', tag: '心境转折 · 01 / 离开工位',
        theme: 'warm-ember', fromCityId: 'shenzhen', toCityId: 'chongqing',
        metricShift: '偷闲 → 烟火', fromLabel: '出差顺手偷闲', toLabel: '投身热辣烟火',
        fromColor: '#6EA8C8', toColor: '#EE8B4E',
        headline: '合上电脑之后，<br>去最热闹的夜里接住自己。',
        sub: '前三程是工位缝隙里的短逃，接下来的四张票，只为彻底被市井热闹拥抱。',
        nextGroupTitle: '切片 ② · 想被烟火吞没',
        nextCities: ['重庆', '长沙', '成都', '广州']
      },
      {
        afterCityIdx: 6, id: 't_c2_fire_to_quiet', chapterNum: '02', tag: '心境转折 · 02 / 热闹散场',
        theme: 'coast-breeze', fromCityId: 'guangzhou', toCityId: 'hangzhou',
        metricShift: '01:20 → 06:10', fromLabel: '烟火喧嚣', toLabel: '06:10 独自安静',
        fromColor: '#EE9E52', toColor: '#69C2B2',
        headline: '看过所有热闹之后，<br>留一片清晨的湖给自己。',
        sub: '不发朋友圈，也不找机位，把闹钟调到五点半，走一座还没醒来的城。',
        nextGroupTitle: '切片 ③ · 想一个人静静',
        nextCities: ['杭州']
      }
    ],
    citySeq: [
      {
        baseId: 'beijing', index: '动机 1/3', total: '偷闲', chapter: '切片 ① · 出差顺手偷一天 · 北京',
        stay: '周四散会 · 改签留宿', persona: '成年人的浪漫，是散会后改签偷出来的 3 小时',
        metric: '15:00', metricNote: '合上笔记本去祈年殿等斜光 · 假装自己不是来出差的',
        stories: ['开完会已是两点，顺手把返程票往后改了 24 小时', '去角楼拍完 3 张日落倒影，晚上回酒店才继续回消息'],
        whisperBefore: '开完会已经是下午两点，你把返程票改签到了明天'
      },
      {
        baseId: 'shanghai', index: '动机 1/3', total: '偷闲', chapter: '切片 ① · 出差顺手偷一天 · 上海',
        stay: '周五延住 · 梧桐咖啡', persona: '把报销单之外的周末，全花在 5 杯手冲上',
        metric: '5 杯手冲', metricNote: '武康路暴走 18,400 步 · 外滩听完两回整点钟声再飞走',
        stories: ['周五晚把电脑锁进酒店保险箱，周末 48 小时完全失联', '在街角小店发完呆，觉得这趟差出得一点都不亏'],
        whisperBefore: '同样的出差偷闲术，九月你在上海又用了一次'
      },
      {
        baseId: 'shenzhen', index: '动机 1/3', total: '偷闲', chapter: '切片 ① · 出差顺手偷一天 · 深圳',
        stay: '24h 闪现 · 偷 45 分钟海风', persona: '就算只有 24 小时，也要去海边透一口气',
        metric: '45 min', metricNote: '会议间隙打车冲去深圳湾 · 看完天际线直接奔机场',
        stories: ['连开 4 场会后什么都不想说，只在栈道吹海风听浪', '登机前裤脚还沾着一点海风湿气，心里却松快了一大截'],
        whisperBefore: '哪怕只剩 45 分钟空档，你也没放过深圳湾的晚风'
      },
      {
        baseId: 'chongqing', index: '动机 2/3', total: '烟火', chapter: '切片 ② · 想被烟火吞没 · 重庆',
        stay: '凌晨 00:42 · 热辣出逃', persona: '有时候不需要安静，只需要一碗滚烫的小面',
        metric: '14 元', metricNote: '08.16 · 00:42 出站口那碗豌杂面，比任何攻略都治愈',
        stories: ['导航第 3 次提示到达时你站在 11 楼马路，索性关掉导航乱逛', '单日 31,420 步走废双腿，千厮门江风吹散一整月的累'],
        whisperBefore: '有时候不需要安静，只需要一碗凌晨 00:42 的滚烫小面'
      },
      {
        baseId: 'changsha', index: '动机 2/3', total: '烟火', chapter: '切片 ② · 想被烟火吞没 · 长沙',
        stay: '凌晨 01:20 · 坡子街排队', persona: '凌晨一点还亮着灯的街道，最擅长接住疲惫',
        metric: '7 杯茶颜', metricNote: '3 天把夜宵街走穿 · 橘子洲晚风配滚烫小吃',
        stories: ['没人催你早睡的夜晚，凌晨一点端着冰饮在街角笑出声', '热闹本身就是一种解药，把脑子里的待办全清零'],
        whisperBefore: '想继续泡在热腾腾的夜里，下一站自然选了长沙'
      },
      {
        baseId: 'chengdu', index: '动机 2/3', total: '烟火', chapter: '切片 ② · 想被烟火吞没 · 成都',
        stay: '竹椅发呆 · 6 碗盖碗茶', persona: '不用急着赶景点，在茶馆里把一下午浪费掉',
        metric: '6 碗茶', metricNote: '人民公园晒太阳 + 拍 47 张熊猫 · 终于允许自己什么都不干',
        stories: ['红墙竹影间慢慢晃到安顺廊桥，晚上吃一顿不用看表的火锅', '在这里，“浪费时间”突然变得理直气壮'],
        whisperBefore: '闹腾够了，换一种更松弛的市井烟火慢下来'
      },
      {
        baseId: 'guangzhou', index: '动机 2/3', total: '烟火', chapter: '切片 ② · 想被烟火吞没 · 广州',
        stay: '早茶到糖水 · 9 家老店', persona: '用一顿接一顿的好吃的，认真哄自己开心',
        metric: '9 家老店', metricNote: '在沙面骑楼躲 40 分钟雨，顺手喝完一碗姜撞奶',
        stories: ['上午陈家祠看灰塑，下午钻进老巷找最地道的煲仔饭', '认真吃好每一顿饭，就是普通人最高级的重启'],
        whisperBefore: '还有什么比连吃 9 家老字号更能哄好自己呢'
      },
      {
        baseId: 'hangzhou', index: '动机 3/3', total: '独处', chapter: '切片 ③ · 想一个人静静 · 杭州',
        stay: '06:10 · 独占整座断桥', persona: '人挤人的假期里，你调早闹钟去独占一座城',
        metric: '06:10', metricNote: '比游客早起 2 小时 · 独自走完还没醒来的西湖断桥',
        stories: ['没发朋友圈，也没找网红机位，只是安静骑完 14.8 公里', '买了 2 盒明前龙井带回工位，提醒自己随时能再出发'],
        whisperBefore: '所有热闹散场之后，你调了 05:30 的闹钟去独占一片湖'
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
        afterCityIdx: 0, id: 't_d1_lake_to_mountain', chapterNum: '01', tag: '节奏转折 · 由慢入烈',
        theme: 'amber-leaf', fromCityId: 'hangzhou', toCityId: 'chongqing',
        metricShift: '2 次 → 远行', fromLabel: '江南慢游 2 次', toLabel: '年度唯一远行',
        fromColor: '#69C2B2', toColor: '#EE9E52',
        headline: '同一片湖看熟了，<br>年底想去彻底陌生的地形。',
        sub: '从反复重返的温柔水波出发，把全年唯一一次长途冒险留给 8D 立交与凌晨小面。',
        nextGroupTitle: '年度唯一远行',
        nextCities: ['重庆']
      }
    ],
    citySeq: [
      {
        baseId: 'hangzhou', index: '01', total: '02', chapter: '深耕之城 · 一年重游 2 次',
        stay: '春夏各 1 次 · 共 4 天 3 晚', persona: '今年没贪多，把两趟假期都留给了同一片湖',
        metric: '2 次重返', metricNote: '第一次 06:10 走断桥看晨雾，第二次干脆收起攻略发呆',
        stories: ['春去时还在认真打卡雷峰塔与灵隐，秋来只安静环湖骑了 14.8 公里', '同一座城去到第二遍，才真正算认识了它的清晨和风'],
        whisperBefore: '今年你没有贪多，把两趟假期都留给了同一片湖'
      },
      {
        baseId: 'chongqing', index: '02', total: '02', chapter: '年度唯一远行 · 记忆满格',
        stay: '全年最远 · 5 天 4 晚', persona: '把一整年的热烈，全都攒给了这一次出发',
        metric: '00:42', metricNote: '08.16 深夜到站吃碗 14 块豌杂面 · 一年只远行一回，够回味好久',
        stories: ['在 11 楼马路上迷路 3 次、单日暴走 31,420 步，像一场痛快的冒险', '坐长江索道滑过嘉陵江雾色时，觉得这一年值了'],
        whisperBefore: '年底前唯一一次远行，你想去看看完全不一样的地形'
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
        baseId: 'hangzhou', index: '01', total: '01', chapter: '唯一深耕之城 · 一年重返 2 次',
        stay: '春夏与深秋 · 共 4 天 3 晚', persona: '一整年只偏爱这一片湖，却看得比任何人都仔细',
        metric: '06:10', metricNote: '比游客早起 2 小时 · 独自走完还没醒来的断桥与白堤',
        stories: ['春去时赶在人潮之前看完雷峰塔晨雾，买了 2 盒明前龙井', '秋来干脆收起攻略，只环西湖骑行 14.8 公里等一场日落'],
        whisperBefore: '一整年只把机票和早班高铁，留给了同一座城'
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
