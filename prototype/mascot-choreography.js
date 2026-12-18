/* ============================================================================
 * 折行 2026 · 3D 连帽小旅伴 · 15 城专属动作、景深穿插与跨城转场编排引擎
 * - 为每座城分配独立站位（anchorLayer + footX/footY）、透视朝向（yaw/pitch）、
 *   景深层位（zIndex 35 藏入前景之后 / 48 立于前景之前）与记忆骨骼动作；
 * - 跨城阶段根据出口性格（fg_swoop / bg_mist_glide / leap_8d / wave_surf / ice_slide 等）
 *   形成近大远小透视曲线、前景穿插/退入远景的变化衔接。
 * ============================================================================ */
(function () {
  'use strict';

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (t) => {
    const x = clamp(t);
    return x * x * (3 - 2 * x);
  };
  const easeCubicOut = (t) => 1 - Math.pow(1 - clamp(t), 3);

  const EMPTY_POSE = {
    yaw: 0, pitch: 0, roll: 0,
    pelvisY: 0, pelvisRx: 0, pelvisRz: 0,
    torsoRx: 0, torsoRy: 0, torsoRz: 0,
    neckRx: 0, neckRy: 0, neckRz: 0,
    armLRx: 0, armLRz: 0, armRRx: 0, armRRz: 0,
    legLRx: 0, legRRx: 0, legLRz: 0, legRRz: 0,
    earWiggle: 0
  };

  /* 15 城专属站位、景深层与动作剧本（footX/footY 为停稳态 p=0.34 时双脚落地像素） */
  const CITIES = {
    beijing: {
      footX: 288, footY: 466, scale: 0.90, zIndex: 35, anchorLayer: 'l5',
      yaw: -0.34, pitch: 0.04,
      action: 'arch_peek_wave', actionLabel: '白栏内探身挥手',
      depthLabel: '栏杆内中景 z=35',
      transitionOut: 'fg_stroll', transitionLabel: '跨入前景步往江南'
    },
    hangzhou: {
      footX: 244, footY: 418, scale: 0.78, zIndex: 35, anchorLayer: 'l4',
      yaw: -0.24, pitch: 0.04,
      action: 'bridge_wave', actionLabel: '断桥拱顶轻柔招手',
      depthLabel: '断桥桥面层 z=35',
      transitionOut: 'bg_mist_glide', transitionLabel: '隐入晨雾退向中景'
    },
    wuhan: {
      footX: 302, footY: 498, scale: 0.96, zIndex: 48, anchorLayer: 'l5',
      yaw: -0.36, pitch: -0.14,
      action: 'catch_petals', actionLabel: '仰望飞檐伸手接樱',
      depthLabel: '江堤前景层 z=48',
      transitionOut: 'fg_swoop', transitionLabel: '超近景弧线掠向山城'
    },
    chongqing: {
      footX: 102, footY: 446, scale: 0.86, zIndex: 35, anchorLayer: 'l4',
      yaw: 0.42, pitch: -0.15,
      action: 'amazed_lookaround', actionLabel: '11楼吊脚楼东张西望',
      depthLabel: '山城错层 z=35',
      transitionOut: 'leap_8d', transitionLabel: '8D高空纵跃切入前景'
    },
    changsha: {
      footX: 304, footY: 500, scale: 0.98, zIndex: 48, anchorLayer: 'l5',
      yaw: -0.18, pitch: -0.07,
      action: 'cheer_bounce', actionLabel: '湘江夜色举臂欢呼',
      depthLabel: '湘江前景层 z=48',
      transitionOut: 'fg_dash', transitionLabel: '前景快步奔向海风'
    },
    xiamen: {
      footX: 304, footY: 484, scale: 0.88, zIndex: 35, anchorLayer: 'l5',
      yaw: -0.28, pitch: -0.05,
      action: 'breeze_sway', actionLabel: '张臂迎海风听琴摇曳',
      depthLabel: '浪峰后侧层 z=35',
      transitionOut: 'wave_surf', transitionLabel: '乘前景海浪滑入慢城'
    },
    chengdu: {
      footX: 304, footY: 500, scale: 0.96, zIndex: 48, anchorLayer: 'l5',
      yaw: -0.26, pitch: 0.04,
      action: 'chill_snap', actionLabel: '竹影举手定格拍熊猫',
      depthLabel: '茶馆前景层 z=48',
      transitionOut: 'bg_stroll', transitionLabel: '慢步穿入深景走向金秋'
    },
    shanghai: {
      footX: 304, footY: 464, scale: 0.90, zIndex: 35, anchorLayer: 'l5',
      yaw: -0.42, pitch: -0.10,
      action: 'railing_admire', actionLabel: '外滩石栏后凭栏致意',
      depthLabel: '石栏后中景 z=35',
      transitionOut: 'fg_stroll', transitionLabel: '跃出石栏前景漫步'
    },
    nanjing: {
      footX: 98, footY: 498, scale: 0.94, zIndex: 48, anchorLayer: 'l5',
      yaw: 0.36, pitch: -0.06,
      action: 'climb_proud', actionLabel: '登顶392级石阶舒展',
      depthLabel: '城墙前景层 z=48',
      transitionOut: 'bg_arch_pass', transitionLabel: '穿过城门退入古都远景'
    },
    xian: {
      footX: 104, footY: 498, scale: 0.94, zIndex: 48, anchorLayer: 'l5',
      yaw: 0.32, pitch: 0.02,
      action: 'ancient_salute', actionLabel: '青砖城头抱拳作揖',
      depthLabel: '明城墙前景 z=48',
      transitionOut: 'fg_swoop', transitionLabel: '夜骑疾掠奔赴深圳湾'
    },
    shenzhen: {
      footX: 304, footY: 494, scale: 0.89, zIndex: 35, anchorLayer: 'l5',
      yaw: -0.34, pitch: -0.09,
      action: 'bay_look_and_wave', actionLabel: '栈道仰望摩天轮招手',
      depthLabel: '亲水栈道层 z=35',
      transitionOut: 'bg_coastal', transitionLabel: '沿湾漫步退入中景赴广'
    },
    guangzhou: {
      footX: 308, footY: 500, scale: 0.94, zIndex: 48, anchorLayer: 'l5',
      yaw: -0.38, pitch: -0.18,
      action: 'tower_gaze_cheer', actionLabel: '珠江畔仰望小蛮腰致意',
      depthLabel: '珠江前景层 z=48',
      transitionOut: 'fg_swoop', transitionLabel: '跃入超近景飞往春城'
    },
    kunming: {
      footX: 102, footY: 498, scale: 0.94, zIndex: 48, anchorLayer: 'l5',
      yaw: 0.44, pitch: -0.14,
      action: 'feed_seagulls', actionLabel: '海埂大坝高举手喂鸥',
      depthLabel: '滇池前景层 z=48',
      transitionOut: 'leap_8d', transitionLabel: '乘暖风跃升飞往雪国'
    },
    harbin: {
      footX: 98, footY: 456, scale: 0.89, zIndex: 35, anchorLayer: 'l5',
      yaw: 0.28, pitch: 0.04,
      action: 'snow_shiver_hug', actionLabel: '冰城堡后抱臂轻颤跺脚',
      depthLabel: '冰墙后中景 z=35',
      transitionOut: 'ice_slide', transitionLabel: '滑出冰墙超近景奔三亚'
    },
    sanya: {
      footX: 304, footY: 502, scale: 0.98, zIndex: 48, anchorLayer: 'l5',
      yaw: -0.14, pitch: -0.06,
      action: 'ocean_embrace', actionLabel: '翡翠海浪张臂拥抱终章',
      depthLabel: '海浪前景层 z=48',
      transitionOut: 'outro_bow', transitionLabel: '终章挥手致谢融入尾页'
    }
  };

  /* 城市专属骨骼动作函数（仅输出相对姿态增量；arm*Rz 会在 Rig 上叠加基础 ±0.502） */
  function evalCityAction(action, t) {
    const breath = Math.sin(t * 2.0);
    switch (action) {
      case 'arch_peek_wave': {
        // 北京：探身斜倚，右臂高举向观众大幅度温和招手，左臂微抬保持平衡
        const wave = Math.sin(t * 5.2);
        return {
          pelvisY: 0.015 * Math.abs(Math.sin(t * 2.6)),
          torsoRz: -0.06,
          torsoRy: 0.14 + Math.sin(t * 1.4) * 0.05,
          neckRx: -0.04,
          neckRy: 0.18,
          neckRz: 0.08 + wave * 0.04,
          armRRz: 1.72 + wave * 0.34,
          armRRx: -0.38,
          armLRz: -0.18,
          armLRx: 0.10,
          earWiggle: 0.05 * wave
        };
      }
      case 'bridge_wave': {
        // 杭州：断桥晨雾里微侧身，左手扶风、右手轻摆招手，耳微摇
        const wave = Math.sin(t * 4.2);
        return {
          pelvisY: 0.01 * breath,
          torsoRy: 0.10,
          torsoRz: 0.04 * Math.sin(t * 1.5),
          neckRx: 0.03,
          neckRy: 0.14 + Math.sin(t * 1.2) * 0.06,
          neckRz: -0.07,
          armRRz: 1.58 + wave * 0.28,
          armRRx: -0.32,
          armLRz: -0.22 + Math.sin(t * 1.5) * 0.08,
          armLRx: 0.08,
          earWiggle: 0.06 * Math.sin(t * 2.4)
        };
      }
      case 'catch_petals': {
        // 武汉：仰头看樱花飘落，双手一高一低张开接花瓣
        const sway = Math.sin(t * 2.6);
        return {
          pelvisY: 0.018 * Math.abs(sway),
          torsoRx: -0.06,
          neckRx: -0.24 + Math.sin(t * 1.8) * 0.05,
          neckRy: 0.16 * Math.sin(t * 1.1),
          armLRx: -0.92,
          armLRz: -0.68 + sway * 0.14,
          armRRx: -1.08,
          armRRz: 0.85 - sway * 0.14,
          legLRx: 0.06,
          legRRx: -0.06,
          earWiggle: 0.07 * sway
        };
      }
      case 'amazed_lookaround': {
        // 重庆：11楼马路东张西望，头左右大转看索道和洪崖洞，双手惊讶微张
        const look = Math.sin(t * 2.1);
        return {
          pelvisY: 0.012 * Math.abs(look),
          torsoRy: look * 0.16,
          torsoRz: -look * 0.05,
          neckRx: -0.14,
          neckRy: look * 0.34,
          neckRz: look * 0.06,
          armLRz: -0.52 - Math.abs(look) * 0.18,
          armLRx: -0.34,
          armRRz: 0.56 + Math.abs(look) * 0.18,
          armRRx: -0.34,
          earWiggle: 0.08 * look
        };
      }
      case 'cheer_bounce': {
        // 长沙：小跳步欢呼，双手高举过肩摆动，双腿轻快交替点地
        const jump = Math.abs(Math.sin(t * 4.8));
        const alt = Math.sin(t * 4.8);
        return {
          pelvisY: 0.085 * jump,
          torsoRx: -0.04,
          torsoRz: alt * 0.06,
          neckRx: -0.08,
          neckRz: -alt * 0.05,
          armLRz: -1.45 - Math.sin(t * 4.8) * 0.22,
          armLRx: -0.25,
          armRRz: 1.45 + Math.cos(t * 4.8) * 0.22,
          armRRx: -0.25,
          legLRx: alt * 0.22,
          legRRx: -alt * 0.22,
          earWiggle: 0.11 * alt
        };
      }
      case 'breeze_sway': {
        // 厦门：微仰头闭目听海风钢琴，双臂向两侧舒展随海风轻晃
        const sway = Math.sin(t * 1.9);
        return {
          pelvisY: 0.012 * Math.sin(t * 3.8),
          torsoRz: sway * 0.08,
          torsoRx: -0.05,
          neckRx: -0.12,
          neckRz: sway * 0.10,
          armLRz: -0.95 + sway * 0.14,
          armLRx: -0.14,
          armRRz: 0.95 + sway * 0.14,
          armRRx: -0.14,
          earWiggle: 0.09 * sway
        };
      }
      case 'chill_snap': {
        // 成都：双手前抬模拟举相机对准熊猫/画面拍照，周期性轻微按快门点头
        const snapPulse = Math.pow(Math.max(0, Math.sin(t * 2.2)), 6);
        return {
          pelvisY: -0.015 * snapPulse,
          torsoRx: 0.06 + snapPulse * 0.05,
          torsoRy: 0.08,
          neckRx: 0.05 + snapPulse * 0.06,
          neckRz: -0.08,
          armLRx: -1.08,
          armLRz: 0.16,
          armRRx: -1.16 - snapPulse * 0.14,
          armRRz: -0.16,
          earWiggle: 0.08 * snapPulse
        };
      }
      case 'railing_admire': {
        // 上海：左手搭栏姿态、右手优雅抬起向对面陆家嘴与观众挥手致意
        const wave = Math.sin(t * 4.0);
        return {
          pelvisY: 0.01 * breath,
          torsoRy: 0.18,
          torsoRx: 0.04,
          neckRx: -0.14,
          neckRy: -0.10,
          armLRx: -0.45,
          armLRz: -0.12,
          armRRz: 1.56 + wave * 0.28,
          armRRx: -0.42,
          earWiggle: 0.04 * wave
        };
      }
      case 'climb_proud': {
        // 南京：登顶 392 级台阶后双手叉腰/伸懒腰再展开，得意歪头
        const phase = (Math.sin(t * 2.2) + 1) * 0.5;
        return {
          pelvisY: 0.03 * phase,
          torsoRx: -0.08 * phase,
          neckRx: -0.10,
          neckRz: 0.09 * Math.sin(t * 1.4),
          armLRz: -0.45 - phase * 0.85,
          armLRx: -0.20,
          armRRz: 0.45 + phase * 0.85,
          armRRx: -0.20,
          legLRx: -0.08,
          legRRx: 0.08,
          earWiggle: 0.06 * Math.sin(t * 2.8)
        };
      }
      case 'ancient_salute': {
        // 西安：长安城头微倾身拱手作揖（双臂前屈合拢 + 轻俯首礼）
        const bow = (Math.sin(t * 2.0) + 1) * 0.5;
        return {
          pelvisY: -0.01 * bow,
          torsoRx: 0.10 + bow * 0.12,
          neckRx: 0.08 + bow * 0.08,
          armLRx: -1.12 - bow * 0.14,
          armLRz: 0.28,
          armRRx: -1.12 - bow * 0.14,
          armRRz: -0.28,
          earWiggle: 0.04 * bow
        };
      }
      case 'bay_look_and_wave': {
        // 深圳：先仰望右侧摩天轮、再回头向观众热情招手（连续循环演出）
        const cyc = Math.sin(t * 1.5);
        const lookWheel = clamp((cyc + 1) * 0.5);
        const wave = Math.sin(t * 5.6);
        return {
          pelvisY: 0.014 * Math.abs(breath),
          torsoRy: lerp(0.16, -0.24, lookWheel),
          torsoRx: lerp(0, -0.06, lookWheel),
          neckRx: lerp(-0.04, -0.22, lookWheel),
          neckRy: lerp(0.22, -0.22, lookWheel),
          armRRz: lerp(1.68 + wave * 0.30, 0.42, lookWheel * 0.65),
          armRRx: lerp(-0.36, -0.58, lookWheel),
          armLRz: -0.26,
          armLRx: -0.18,
          earWiggle: 0.06 * wave
        };
      }
      case 'tower_gaze_cheer': {
        // 广州：仰望小蛮腰（脖子大幅度后仰看塔尖）同时举臂致意
        const sway = Math.sin(t * 3.4);
        return {
          pelvisY: 0.018 * Math.abs(sway),
          torsoRx: -0.10,
          torsoRy: -0.08,
          neckRx: -0.26 + Math.sin(t * 1.7) * 0.04,
          neckRy: 0.10,
          armRRz: 1.55 + sway * 0.22,
          armRRx: -0.40,
          armLRz: -0.35,
          armLRx: -0.25,
          earWiggle: 0.06 * sway
        };
      }
      case 'feed_seagulls': {
        // 昆明：海埂大坝单手高举举起鸥粮，另一手展开，头随盘旋红嘴鸥轻轻摆动
        const track = Math.sin(t * 2.5);
        return {
          pelvisY: 0.02 * Math.abs(track),
          torsoRx: -0.06,
          torsoRy: track * 0.12,
          neckRx: -0.22,
          neckRy: track * 0.26,
          armRRz: 1.62 + Math.sin(t * 3.8) * 0.18,
          armRRx: -0.68,
          armLRz: -0.65 + track * 0.14,
          armLRx: -0.20,
          legLRx: 0.10,
          legRRx: -0.10,
          earWiggle: 0.08 * track
        };
      }
      case 'snow_shiver_hug': {
        // 哈尔滨：零下 19℃ 抱臂缩肩小抖，双脚在雪地里交替原地轻剁暖脚
        const shiver = Math.sin(t * 22.0);
        const stomp = Math.sin(t * 5.8);
        return {
          pelvisY: 0.022 * Math.abs(stomp),
          torsoRx: 0.10,
          torsoRz: shiver * 0.045,
          neckRx: 0.10,
          neckRz: shiver * 0.03,
          armLRx: -1.04,
          armLRz: 0.34,
          armRRx: -1.04,
          armRRz: -0.34,
          legLRx: Math.max(0, stomp) * -0.30,
          legRRx: Math.max(0, -stomp) * -0.30,
          earWiggle: 0.05 * shiver
        };
      }
      case 'ocean_embrace':
      default: {
        // 三亚：迎着 24℃ 海浪张开双臂拥抱终点，愉快轻摇
        const sway = Math.sin(t * 2.4);
        return {
          pelvisY: 0.035 * Math.abs(sway),
          torsoRx: -0.08,
          torsoRz: sway * 0.06,
          neckRx: -0.10,
          neckRz: -sway * 0.05,
          armLRz: -1.28 + sway * 0.18,
          armLRx: -0.32,
          armRRz: 1.28 + sway * 0.18,
          armRRx: -0.32,
          legLRx: sway * 0.12,
          legRRx: -sway * 0.12,
          earWiggle: 0.10 * sway
        };
      }
    }
  }

  /* 跨城移行时的骨骼与透视姿态（区分前景穿行 / 隐入中景 / 飞跃 / 滑行） */
  function evalTransitionMotion(kind, wt, dx, t) {
    const stride = Math.sin(t * 9.5);
    const bell = Math.sin(clamp(wt) * Math.PI);
    const faceDir = clamp(dx / 120, -1, 1);

    if (kind === 'leap_8d' || kind === 'fg_swoop') {
      // 超近景 / 高空腾跃：双臂大张或前伸滑翔，双腿微屈腾空
      return {
        yawOffset: faceDir * 0.45,
        pitchOffset: -0.06 * bell,
        pose: {
          pelvisY: 0.05 * bell,
          torsoRx: 0.12 * bell,
          torsoRz: -faceDir * 0.10 * bell,
          neckRx: -0.10 * bell,
          armLRz: -1.05 * bell - stride * 0.15,
          armLRx: -0.30,
          armRRz: 1.05 * bell + stride * 0.15,
          armRRx: -0.30,
          legLRx: -0.34 * bell + stride * 0.18,
          legRRx: 0.24 * bell - stride * 0.18,
          earWiggle: 0.14 * bell
        }
      };
    }

    if (kind === 'ice_slide' || kind === 'wave_surf') {
      // 冰雪滑行 / 海浪冲浪：侧身压低重心、双臂张开平衡
      return {
        yawOffset: faceDir * 0.55,
        pitchOffset: 0.04,
        pose: {
          pelvisY: -0.02 * bell,
          torsoRx: 0.14,
          torsoRz: -faceDir * 0.16 * bell,
          neckRz: faceDir * 0.10 * bell,
          armLRz: -0.92,
          armLRx: -0.20,
          armRRz: 0.92,
          armRRx: -0.20,
          legLRx: -0.24,
          legRRx: 0.28,
          earWiggle: 0.10 * Math.sin(t * 7.0)
        }
      };
    }

    if (kind === 'bg_mist_glide' || kind === 'bg_stroll' || kind === 'bg_arch_pass' || kind === 'bg_coastal') {
      // 隐入中后景穿行：背侧斜向迈步走入下一城的架构深度中
      const signTurn = faceDir !== 0 ? faceDir * 0.65 : 0.55;
      return {
        yawOffset: signTurn * bell,
        pitchOffset: 0.03,
        pose: {
          pelvisY: 0.025 * Math.abs(stride),
          torsoRx: 0.08,
          torsoRz: stride * 0.04,
          neckRy: -signTurn * 0.22 * bell,
          armLRx: stride * 0.48,
          armRRx: -stride * 0.48,
          legLRx: -stride * 0.52,
          legRRx: stride * 0.52,
          earWiggle: 0.06 * stride
        }
      };
    }

    if (kind === 'outro_bow') {
      return {
        yawOffset: 0,
        pitchOffset: 0.02,
        pose: {
          pelvisY: 0.01 * breathWave(t),
          torsoRx: 0.14 * bell,
          armRRz: 1.50 + Math.sin(t * 5.0) * 0.28,
          armRRx: -0.35,
          earWiggle: 0.06 * Math.sin(t * 5.0)
        }
      };
    }

    // 默认前景漫步（fg_stroll / fg_dash）：欢快迈步，手臂前后甩动
    const spd = kind === 'fg_dash' ? 1.28 : 1.0;
    const walkS = Math.sin(t * 8.5 * spd);
    return {
      yawOffset: faceDir * 0.52 * bell,
      pitchOffset: 0.03,
      pose: {
        pelvisY: 0.035 * Math.abs(walkS),
        torsoRx: 0.09,
        torsoRz: walkS * 0.05,
        neckRz: -walkS * 0.04,
        armLRx: walkS * 0.58,
        armLRz: -0.18,
        armRRx: -walkS * 0.58,
        armRRz: 0.18,
        legLRx: -walkS * 0.56,
        legRRx: walkS * 0.56,
        earWiggle: 0.08 * walkS
      }
    };
  }

  function breathWave(t) {
    return Math.sin(t * 2.4);
  }

  function shadowClassFor(z, scale) {
    if (scale >= 1.12 || z >= 51) return 'depth-closeup';
    if (z >= 44) return 'depth-fg';
    if (z >= 30) return 'depth-mid';
    return 'depth-bg';
  }

  /* ============================================================================
   * 总调度入口：根据滚动位置 y 与实时时间 clockSec 计算旅伴的位置、景深、缩放与骨骼姿态
   * ============================================================================ */
  function evaluateTraveler(params) {
    const {
      y, cities, CITIES_START, STEP, S, OUTRO_START,
      clockSec, scrollRatio
    } = params;

    if (!cities || cities.length === 0) {
      return { visible: false };
    }

    const travEnter = clamp((y - (CITIES_START - 100)) / 240);
    const travExit = clamp((y - (OUTRO_START - 160)) / 200);
    if (travEnter <= 0.01 || travExit >= 0.99) {
      return { visible: false };
    }

    const opacity = travEnter * (1 - travExit);
    const seg = (p, start, dur) => clamp((p - start) / dur, 0, 1);

    const cityFloat = (y - CITIES_START) / STEP;
    const firstId = cities[0].id;
    const firstCfg = CITIES[firstId] || CITIES.beijing;

    // 1) 序章 -> 第 1 城入场段：从舞台下方中央（前景近大）迈步入画并站定第 1 城机位
    if (cityFloat <= 0.24) {
      const t = easeCubicOut(clamp((cityFloat + 0.14) / 0.38));
      const isWalking = t > 0.04 && t < 0.95;
      const stride = Math.sin(clockSec * 8.2);
      const footX = lerp(195, firstCfg.footX, t);
      const footY = lerp(552, firstCfg.footY, t) - Math.sin(t * Math.PI) * 14;
      const scale = lerp(1.10, firstCfg.scale, t);
      const zIndex = t < 0.55 ? 49 : firstCfg.zIndex;

      let pose;
      if (isWalking) {
        const dx = firstCfg.footX - 195;
        pose = {
          ...EMPTY_POSE,
          yaw: lerp(dx >= 0 ? 0.52 : -0.52, firstCfg.yaw, smoothstep(t)),
          pitch: lerp(0.02, firstCfg.pitch, t),
          pelvisY: 0.03 * Math.abs(stride),
          torsoRx: 0.08,
          armLRx: stride * 0.52,
          armRRx: -stride * 0.52,
          legLRx: -stride * 0.48,
          legRRx: stride * 0.48,
          earWiggle: 0.06 * stride
        };
      } else {
        const act = evalCityAction(firstCfg.action, clockSec);
        pose = { ...EMPTY_POSE, ...act, yaw: firstCfg.yaw + (act.yawOffset || 0), pitch: firstCfg.pitch + (act.pitchOffset || 0) };
      }

      return {
        visible: true,
        opacity,
        footX,
        footY,
        scale,
        zIndex,
        shadowClass: shadowClassFor(zIndex, scale),
        pose,
        modeLabel: isWalking ? '步入首城' : firstCfg.actionLabel,
        depthLabel: isWalking ? `入场全景 z=${zIndex}` : firstCfg.depthLabel,
        cityId: firstId,
        inTransition: isWalking
      };
    }

    // 2) 城市群与跨城段（以 STEP 接缝为中心对齐过渡：outgoing localStepP ∈ [0.85, 1.00) ∪ incoming localStepP ∈ [0.00, 0.16]）
    const idx = clamp(Math.floor(cityFloat), 0, cities.length - 1);
    const localStepP = cityFloat - idx;
    const isOutgoingTrans = (idx < cities.length - 1) && (localStepP >= 0.85);
    const isIncomingTrans = (idx > 0) && (localStepP < 0.16);

    if (isOutgoingTrans || isIncomingTrans) {
      const fromIdx = isOutgoingTrans ? idx : (idx - 1);
      const toIdx = fromIdx + 1;
      const fromCity = cities[fromIdx];
      const toCity = cities[toIdx];
      const curCfg = CITIES[fromCity.id] || CITIES.shenzhen;
      const nextCfg = CITIES[toCity.id] || curCfg;

      const rawWt = isOutgoingTrans
        ? clamp((localStepP - 0.85) / 0.31)
        : clamp((localStepP + 0.15) / 0.31);
      const wt = easeCubicOut(rawWt);
      const bell = Math.sin(rawWt * Math.PI);

      const startParallaxK = curCfg.anchorLayer === 'l4' ? 1.00 : 1.20;
      const startX = curCfg.footX;
      const startY = curCfg.footY - startParallaxK * 28;
      const endX = nextCfg.footX;
      const endY = nextCfg.footY;

      const kind = curCfg.transitionOut || 'fg_stroll';
      const isBgDive = kind.startsWith('bg_');
      const isLeap = kind === 'leap_8d' || kind === 'fg_swoop' || kind === 'ice_slide' || kind === 'wave_surf';

      const midSwingX = (startX < 195 ? -18 : 18) * bell;
      const arcLiftY = isLeap ? -92 * bell : isBgDive ? -44 * bell : -32 * bell;
      const fgDipY = (!isBgDive && !isLeap) ? 26 * bell : 0;

      const footX = clamp(lerp(startX, endX, wt) + midSwingX, 52, 338);
      const footY = clamp(lerp(startY, endY, wt) + arcLiftY + fgDipY, 270, 548);

      let midScale = 1.16;
      let midZ = 52;
      if (isBgDive) {
        midScale = 0.70;
        midZ = 24;
      } else if (kind === 'fg_swoop' || kind === 'ice_slide' || kind === 'leap_8d') {
        midScale = 1.24;
        midZ = 53;
      } else if (kind === 'wave_surf') {
        midScale = 1.10;
        midZ = 49;
      }

      const baseScale = lerp(curCfg.scale, nextCfg.scale, wt);
      const scale = lerp(baseScale, midScale, bell);
      const zIndex = bell > 0.28 ? midZ : (wt < 0.5 ? curCfg.zIndex : nextCfg.zIndex);

      const tMotion = evalTransitionMotion(kind, rawWt, endX - startX, clockSec);
      const blendBell = Math.sin(rawWt * Math.PI);
      const baseYaw = lerp(curCfg.yaw, nextCfg.yaw, wt);
      const basePitch = lerp(curCfg.pitch, nextCfg.pitch, wt);
      const prevAct = evalCityAction(curCfg.action, clockSec);
      const nextAct = evalCityAction(nextCfg.action, clockSec);

      const motionWeight = smoothstep(Math.min(rawWt * 3.2, (1 - rawWt) * 3.2, 1));
      const pose = { ...EMPTY_POSE };
      for (const k of Object.keys(EMPTY_POSE)) {
        if (k === 'yaw' || k === 'pitch' || k === 'roll') continue;
        const idleV = (wt < 0.5 ? prevAct[k] : nextAct[k]) || 0;
        const moveV = tMotion.pose[k] || 0;
        pose[k] = lerp(idleV, moveV, motionWeight);
      }
      pose.yaw = baseYaw + (tMotion.yawOffset || 0) * blendBell;
      pose.pitch = basePitch + (tMotion.pitchOffset || 0) * blendBell;

      return {
        visible: true,
        opacity,
        footX,
        footY,
        scale,
        zIndex,
        shadowClass: shadowClassFor(zIndex, scale),
        pose,
        modeLabel: curCfg.transitionLabel,
        depthLabel: isBgDive ? `退入深景 z=${zIndex}` : `前景穿行 z=${zIndex}`,
        cityId: `${fromCity.id}->${toCity.id}`,
        inTransition: true,
        transitionKind: kind
      };
    }

    // 2a) 当前城内（localStepP ∈ [0.16, 0.85)，覆盖 p ∈ [0.135, 0.714]）：稳立专属机位演出该城记忆动作
    const curCity = cities[idx];
    const curCfg = CITIES[curCity.id] || CITIES.shenzhen;
    const cityP = (y - (CITIES_START + idx * STEP)) / S;
    const holdLocal = seg(cityP, 0.28, 0.44);
    const parallaxK = curCfg.anchorLayer === 'l4' ? 1.00 : 1.20;

    const footX = curCfg.footX;
    const footY = curCfg.footY - holdLocal * (parallaxK * 28);
    const arriveT = smoothstep(seg(cityP, 0.04, 0.24));
    const settleScale = lerp(0.94, 1.0, arriveT);
    const act = evalCityAction(curCfg.action, clockSec);
    const pose = {
      ...EMPTY_POSE,
      ...act,
      yaw: curCfg.yaw + (act.yawOffset || 0),
      pitch: curCfg.pitch + (act.pitchOffset || 0)
    };

    let finalLabel = curCfg.actionLabel;
    if (idx === cities.length - 1 && cityP > 0.74) {
      const bowT = smoothstep(seg(cityP, 0.74, 0.16));
      pose.yaw = lerp(pose.yaw, -0.05, bowT);
      pose.armRRz = lerp(pose.armRRz, 1.65 + Math.sin(clockSec * 5.4) * 0.30, bowT);
      finalLabel = '挥手致谢融入尾页';
    }

    return {
      visible: true,
      opacity,
      footX,
      footY,
      scale: curCfg.scale * settleScale,
      zIndex: curCfg.zIndex,
      shadowClass: shadowClassFor(curCfg.zIndex, curCfg.scale),
      pose,
      modeLabel: finalLabel,
      depthLabel: curCfg.depthLabel,
      cityId: curCity.id,
      inTransition: false
    };
  }

  window.MASCOT_CHOREOGRAPHY = {
    CITIES,
    evalCityAction,
    evaluateTraveler
  };
})();
