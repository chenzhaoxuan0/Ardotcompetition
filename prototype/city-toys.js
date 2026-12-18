/* ============================================================================
 * 折行 2026 · 全 15 城专属小玩意儿趣味微动画库 (city-toys.js)
 * 纯 GPU CSS transform/opacity 驱动，60fps 零卡顿，仅在当前城停留区柔和显隐
 * ============================================================================ */

window.CITY_TOYS = {
  beijing: () => `
    <svg viewBox="0 0 390 420" width="100%" height="100%">
      <!-- 沙燕风筝轻曳 -->
      <g class="toy-kite" transform="translate(68, 44)">
        <path d="M0,18 L18,0 L36,18 L18,28 Z" fill="#C83E2B" stroke="#F7F1E3" stroke-width="1.3"/>
        <path d="M9,9 L27,9 M18,0 L18,28" stroke="#F7F1E3" stroke-width="1" opacity="0.85"/>
        <circle cx="13" cy="14" r="2.2" fill="#D9A441"/>
        <circle cx="23" cy="14" r="2.2" fill="#D9A441"/>
        <path class="toy-kite-tail" d="M18,28 Q12,48 22,68 Q28,84 16,102" fill="none" stroke="#A8382B" stroke-width="1.4" stroke-dasharray="4 3"/>
      </g>
      <!-- 祈年殿金顶微星芒 -->
      <g class="toy-twinkle" style="transform-origin:195px 62px">
        <path d="M195,52 L197,60 L205,62 L197,64 L195,72 L193,64 L185,62 L193,60 Z" fill="#E8B84B"/>
      </g>
    </svg>`,

  shanghai: () => `
    <svg viewBox="0 0 390 420" width="100%" height="100%">
      <!-- 外滩复古钟表微徽章（真实走动指针） -->
      <g transform="translate(52, 68)">
        <circle cx="0" cy="0" r="19" fill="#FDF8EE" stroke="#234A6E" stroke-width="2" filter="drop-shadow(0 3px 6px rgba(28,25,22,0.16))"/>
        <circle cx="0" cy="0" r="15" fill="none" stroke="#D9A441" stroke-width="1" stroke-dasharray="2 4"/>
        <line class="toy-clock-h" x1="0" y1="0" x2="0" y2="-8" stroke="#234A6E" stroke-width="2" stroke-linecap="round"/>
        <line class="toy-clock-m" x1="0" y1="0" x2="9" y2="0" stroke="#C83E2B" stroke-width="1.4" stroke-linecap="round"/>
        <circle cx="0" cy="0" r="2" fill="#C83E2B"/>
      </g>
      <!-- 街角手冲咖啡杯 + 袅袅热气（v4：移到武康大楼街角，原先被旅伴挡住） -->
      <!-- 旧位 translate(324, 336) 回滚即可 -->
      <g transform="translate(257, 341)">
        <path class="toy-steam s1" d="M-4,-12 Q-9,-22 -3,-32" fill="none" stroke="#F7F1E3" stroke-width="1.8" stroke-linecap="round"/>
        <path class="toy-steam s2" d="M4,-14 Q9,-25 3,-36" fill="none" stroke="#F7F1E3" stroke-width="1.6" stroke-linecap="round"/>
        <rect x="-11" y="-8" width="22" height="17" rx="4" fill="#F7F1E3" stroke="#234A6E" stroke-width="1.5"/>
        <path d="M11,-4 C17,-4 17,5 11,5" fill="none" stroke="#234A6E" stroke-width="1.5"/>
        <rect x="-11" y="-1" width="22" height="5" fill="#C99D6B" opacity="0.85"/>
      </g>
    </svg>`,

  hangzhou: () => `
    <svg viewBox="0 0 390 420" width="100%" height="100%">
      <!-- 西湖慢摇纸折乌篷小船 -->
      <g class="toy-boat-glide">
        <g transform="translate(0, 356)">
          <path d="M0,10 Q22,22 48,10 L42,16 L6,16 Z" fill="#1F564E" stroke="#F7F1E3" stroke-width="1"/>
          <path d="M12,10 Q24,-3 36,10 Z" fill="#3F8B7F" stroke="#F7F1E3" stroke-width="1"/>
          <circle cx="17" cy="6" r="1.8" fill="#FFE082"/>
        </g>
      </g>
      <!-- 湖面浮光星点 -->
      <circle class="toy-twinkle" cx="116" cy="366" r="2.6" fill="#FFE8A3" style="transform-origin:116px 366px"/>
      <circle class="toy-twinkle t2" cx="242" cy="378" r="2.2" fill="#FFE8A3" style="transform-origin:242px 378px"/>
    </svg>`,

  chongqing: () => `
    <svg viewBox="0 0 390 420" width="100%" height="100%">
      <!-- 洪崖洞暖金灯火呼吸闪烁点 -->
      <circle class="toy-lantern-glow" cx="152" cy="182" r="4.5" fill="#FFE082"/>
      <circle class="toy-lantern-glow g2" cx="222" cy="212" r="5" fill="#FFCA62"/>
      <circle class="toy-lantern-glow g3" cx="176" cy="256" r="4.5" fill="#FFE082"/>
      <circle class="toy-lantern-glow g2" cx="238" cy="272" r="4" fill="#FFCA62"/>
      <circle class="toy-lantern-glow" cx="132" cy="288" r="4" fill="#FFE082"/>
    </svg>`,

  chengdu: () => `
    <svg viewBox="0 0 390 420" width="100%" height="100%">
      <!-- 青瓷盖碗茶 + 悠闲热气 -->
      <g transform="translate(64, 344)">
        <path class="toy-steam s1" d="M-5,-14 Q-12,-28 -4,-42" fill="none" stroke="#F7F1E3" stroke-width="2" stroke-linecap="round"/>
        <path class="toy-steam s2" d="M4,-16 Q11,-30 3,-44" fill="none" stroke="#F7F1E3" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M-16,-6 L16,-6 Q12,10 0,10 Q-12,10 -16,-6 Z" fill="#E6EFEA" stroke="#3F7A68" stroke-width="1.5"/>
        <path d="M-14,-8 Q0,-15 14,-8 Z" fill="#F7F1E3" stroke="#3F7A68" stroke-width="1.3"/>
        <rect x="-18" y="9" width="36" height="4" rx="2" fill="#8C4915"/>
      </g>
      <!-- 右上飘落绿竹叶 -->
      <g class="toy-leaf-fall lf1" transform="translate(308, 42)">
        <path d="M0,0 Q12,-5 22,3 Q10,8 0,0 Z" fill="#4E8B57"/>
      </g>
      <g class="toy-leaf-fall lf2" transform="translate(78, 62)">
        <path d="M0,0 Q10,-4 18,3 Q8,7 0,0 Z" fill="#6AA86D"/>
      </g>
    </svg>`,

  xian: () => `
    <svg viewBox="0 0 390 420" width="100%" height="100%">
      <!-- 两盏盛唐朱红宫灯轻晃 -->
      <g class="toy-swing" style="transform-origin:66px 38px">
        <line x1="66" y1="38" x2="66" y2="54" stroke="#D9A441" stroke-width="1.6"/>
        <ellipse cx="66" cy="68" rx="13" ry="15" fill="#C83E2B" stroke="#D9A441" stroke-width="1.5"/>
        <line x1="66" y1="53" x2="66" y2="83" stroke="#FFE082" stroke-width="1" opacity="0.65"/>
        <line x1="66" y1="83" x2="66" y2="95" stroke="#D9A441" stroke-width="2"/>
      </g>
      <g class="toy-swing sw2" style="transform-origin:326px 52px">
        <line x1="326" y1="52" x2="326" y2="66" stroke="#D9A441" stroke-width="1.5"/>
        <ellipse cx="326" cy="78" rx="11" ry="13" fill="#C83E2B" stroke="#D9A441" stroke-width="1.4"/>
        <line x1="326" y1="91" x2="326" y2="101" stroke="#D9A441" stroke-width="1.8"/>
      </g>
    </svg>`,

  guangzhou: () => `
    <svg viewBox="0 0 390 420" width="100%" height="100%">
      <!-- 广式竹编早茶小蒸笼 + 袅袅热气（v3：随五羊放大，移到旅人右侧的珠江浪面上） -->
      <g transform="translate(356, 394)">
        <path class="toy-steam s1" d="M-6,-14 Q-12,-28 -5,-40" fill="none" stroke="#F7F1E3" stroke-width="2" stroke-linecap="round"/>
        <path class="toy-steam s2" d="M5,-16 Q11,-30 4,-42" fill="none" stroke="#F7F1E3" stroke-width="1.8" stroke-linecap="round"/>
        <rect x="-17" y="-8" width="34" height="16" rx="3" fill="#DEB887" stroke="#8C5A2B" stroke-width="1.4"/>
        <line x1="-17" y1="0" x2="17" y2="0" stroke="#8C5A2B" stroke-width="1.2"/>
        <circle cx="-6" cy="-10" r="4.5" fill="#FDFBF5"/>
        <circle cx="5" cy="-10" r="4.5" fill="#FDFBF5"/>
      </g>
      <!-- 珠江塔尖柔光星芒（v3：小蛮腰下沉后贴回塔尖） -->
      <g class="toy-twinkle" style="transform-origin:195px 70px">
        <path d="M195,60 L197,68 L205,70 L197,72 L195,80 L193,72 L185,70 L193,68 Z" fill="#FFE082"/>
      </g>
    </svg>`,

  nanjing: () => `
    <svg viewBox="0 0 390 420" width="100%" height="100%">
      <!-- 金陵秋日旋转飘落梧桐叶 -->
      <g class="toy-leaf-fall lf1" transform="translate(74, 48)">
        <path d="M10,0 L13,7 L20,6 L14,12 L17,19 L10,15 L3,19 L6,12 L0,6 L7,7 Z" fill="#D98B32"/>
      </g>
      <g class="toy-leaf-fall lf2" transform="translate(292, 66)">
        <path d="M9,0 L12,6 L18,5 L13,11 L15,17 L9,13 L3,17 L5,11 L0,5 L6,6 Z" fill="#E3A842"/>
      </g>
      <g class="toy-leaf-fall lf3" transform="translate(148, 36)">
        <path d="M7,0 L9,5 L14,4 L10,9 L12,14 L7,11 L2,14 L4,9 L0,4 L5,5 Z" fill="#C86D2B"/>
      </g>
    </svg>`,

  changsha: () => `
    <svg viewBox="0 0 390 420" width="100%" height="100%">
      <!-- 湘江迷你纸雕烟花微绽 -->
      <g class="toy-firework fw1" style="transform-origin:78px 72px">
        <g stroke="#E86A33" stroke-width="2" stroke-linecap="round">
          <line x1="78" y1="54" x2="78" y2="62"/><line x1="78" y1="82" x2="78" y2="90"/>
          <line x1="60" y1="72" x2="68" y2="72"/><line x1="88" y1="72" x2="96" y2="72"/>
          <line x1="65" y1="59" x2="71" y2="65"/><line x1="85" y1="79" x2="91" y2="85"/>
          <line x1="91" y1="59" x2="85" y2="65"/><line x1="71" y1="79" x2="65" y2="85"/>
        </g>
        <circle cx="78" cy="72" r="3" fill="#FFE082"/>
      </g>
      <g class="toy-firework fw2" style="transform-origin:314px 86px">
        <g stroke="#D9A441" stroke-width="1.8" stroke-linecap="round">
          <line x1="314" y1="70" x2="314" y2="77"/><line x1="314" y1="95" x2="314" y2="102"/>
          <line x1="298" y1="86" x2="305" y2="86"/><line x1="323" y1="86" x2="330" y2="86"/>
          <line x1="303" y1="75" x2="308" y2="80"/><line x1="320" y1="92" x2="325" y2="97"/>
          <line x1="325" y1="75" x2="320" y2="80"/><line x1="308" y1="92" x2="303" y2="97"/>
        </g>
        <circle cx="314" cy="86" r="2.6" fill="#C83E2B"/>
      </g>
    </svg>`,

  shenzhen: () => `
    <svg viewBox="0 0 390 420" width="100%" height="100%">
      <!-- 深圳湾天际编队无人机微光弧线掠过 -->
      <g class="toy-drone-sweep">
        <g transform="translate(0, 62)">
          <circle cx="0" cy="0" r="3.2" fill="#2378A0"/>
          <circle cx="14" cy="-8" r="2.6" fill="#5CB8E4"/>
          <circle cx="28" cy="-2" r="3.0" fill="#D9A441"/>
          <path d="M-26,4 Q-8,2 0,0" fill="none" stroke="#5CB8E4" stroke-width="1.2" opacity="0.55"/>
        </g>
      </g>
      <!-- 春笋塔尖夕阳暖金微光（v7：贴合 l4_hero_v5 塔尖） -->
      <circle class="toy-twinkle" cx="195" cy="46" r="3.2" fill="#F6D58E" style="transform-origin:195px 46px"/>
      <!-- 深圳湾浪脊夕阳暖金波光 -->
      <circle class="toy-twinkle t2" cx="98" cy="382" r="2.4" fill="#FFE6A8" style="transform-origin:98px 382px"/>
      <circle class="toy-twinkle" cx="212" cy="396" r="2.2" fill="#FFE6A8" style="transform-origin:212px 396px"/>
      <circle class="toy-twinkle t2" cx="318" cy="386" r="2.4" fill="#FFE6A8" style="transform-origin:318px 386px"/>
    </svg>`,

  wuhan: () => `
    <svg viewBox="0 0 390 420" width="100%" height="100%">
      <!-- 樱花瓣多速飘落 -->
      <g class="toy-petal p1" transform="translate(62, 54)"><path d="M0,6 Q6,0 12,6 Q6,14 0,6 Z" fill="#F2A7B8"/></g>
      <g class="toy-petal p2" transform="translate(302, 72)"><path d="M0,5 Q5,0 10,5 Q5,12 0,5 Z" fill="#F7C2CE"/></g>
      <g class="toy-petal p3" transform="translate(128, 34)"><path d="M0,4 Q4,0 9,4 Q4,10 0,4 Z" fill="#E88DA2"/></g>
      <g class="toy-petal p4" transform="translate(260, 42)"><path d="M0,5 Q5,0 11,5 Q5,12 0,5 Z" fill="#F2A7B8"/></g>
    </svg>`,

  kunming: () => `
    <svg viewBox="0 0 390 420" width="100%" height="100%">
      <!-- 滇池暖阳碎金波光 + 轻飘洁白鸥羽 -->
      <g class="toy-petal p2" transform="translate(296, 62)">
        <path d="M0,8 Q10,0 22,4 Q12,12 0,8 Z" fill="#FDFBF5" stroke="#CBD5D0" stroke-width="0.9"/>
      </g>
      <circle class="toy-twinkle" cx="130" cy="368" r="2.8" fill="#FFF3C4" style="transform-origin:130px 368px"/>
      <circle class="toy-twinkle t2" cx="256" cy="376" r="2.4" fill="#FFF3C4" style="transform-origin:256px 376px"/>
      <circle class="toy-twinkle" cx="192" cy="382" r="2.2" fill="#FFF3C4" style="transform-origin:192px 382px"/>
    </svg>`,

  xiamen: () => `
    <svg viewBox="0 0 390 420" width="100%" height="100%">
      <!-- 鼓浪屿飘出的钢琴音符 ♪ ♫（v3：随八卦楼下移 44px，仍从红砖穹顶飘出） -->
      <text class="toy-note n1" x="78" y="182" font-size="20" fill="#B5533C" font-weight="700">♪</text>
      <text class="toy-note n2" x="288" y="166" font-size="22" fill="#2A7B9B" font-weight="700">♫</text>
      <text class="toy-note n3" x="116" y="140" font-size="16" fill="#D9832E" font-weight="700">♩</text>
    </svg>`,

  harbin: () => `
    <svg viewBox="0 0 390 420" width="100%" height="100%">
      <!-- 哈尔滨多层次剪纸六角雪花轻柔飘落 -->
      <text class="toy-snow sn1" x="54" y="42" font-size="16" fill="#FFFFFF" opacity="0.92">❄</text>
      <text class="toy-snow sn2" x="132" y="28" font-size="12" fill="#E3F2FD" opacity="0.85">❄</text>
      <text class="toy-snow sn3" x="246" y="38" font-size="17" fill="#FFFFFF" opacity="0.92">❄</text>
      <text class="toy-snow sn4" x="318" y="54" font-size="13" fill="#E3F2FD" opacity="0.88">❄</text>
      <text class="toy-snow sn2" x="88" y="96" font-size="11" fill="#FFFFFF" opacity="0.80">❄</text>
      <text class="toy-snow sn3" x="286" y="102" font-size="14" fill="#FFFFFF" opacity="0.85">❄</text>
    </svg>`,

  sanya: () => `
    <svg viewBox="0 0 390 420" width="100%" height="100%">
      <!-- 热带海面小纸帆船摇曳 + 阳光金斑 -->
      <g class="toy-boat-glide">
        <g transform="translate(0, 350)">
          <path d="M12,14 L12,-4 L26,12 Z" fill="#FDFBF5" stroke="#2A8C72" stroke-width="1"/>
          <path d="M10,14 L10,0 L2,12 Z" fill="#FFE082"/>
          <path d="M0,14 L28,14 L23,20 L5,20 Z" fill="#C83E2B"/>
        </g>
      </g>
      <g class="toy-twinkle" style="transform-origin:84px 74px">
        <circle cx="84" cy="74" r="14" fill="#FFE8A3" opacity="0.28"/>
        <circle cx="84" cy="74" r="6" fill="#FFF7D6" opacity="0.72"/>
      </g>
    </svg>`
};
