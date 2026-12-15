/* ============================================================================
 * 折行 2026 · 3D 潮玩手办旅伴引擎 v1 (figurine-3d.js)
 * 依赖本地离线 Three.js (vendor/three.min.js)，支持 file:/// 零依赖运行
 * 特性：2.3 头身软陶磨砂 + 亮面树脂双质感 / 2,304 实时换装 / 360° 拖拽转台 /
 *       一键生成透明底 3D 手办步态立绘并同步至长卷前景旅人 (L5.5) 与尾页分享卡
 * ============================================================================ */

(function () {
  if (typeof window === 'undefined') return;

  class Figurine3D {
    constructor(containerEl, palettes) {
      this.container = containerEl;
      this.palettes = palettes;
      this.ready = false;
      this.rotY = -0.22;
      this.targetRotY = -0.22;
      this.rotX = 0.06;
      this.targetRotX = 0.06;
      this.dragging = false;
      this.lastX = 0;
      this.lastY = 0;
      this.autoSpin = true;
      this.clockT = 0;
      this.currentState = null;
      this.sprites = { idle: '', walkA: '', walkB: '' };

      if (!window.THREE) {
        console.warn('[Figurine3D] THREE not loaded; falling back to 2D SVG.');
        return;
      }

      try {
        this._initScene();
        this._bindPointer();
        this.ready = true;
        this._animate();
      } catch (err) {
        console.warn('[Figurine3D] WebGL init failed; falling back to 2D SVG:', err);
        this.ready = false;
      }
    }

    _initScene() {
      const THREE = window.THREE;
      const w = Math.max(240, this.container.clientWidth || 330);
      const h = Math.max(200, this.container.clientHeight || 236);

      this.scene = new THREE.Scene();

      this.camera = new THREE.PerspectiveCamera(31, w / h, 0.1, 100);
      this.camera.position.set(0, 1.32, 4.95);
      this.camera.lookAt(0, 1.06, 0);

      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(w, h);
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 0.96;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      this.container.innerHTML = '';
      this.renderer.domElement.style.width = '100%';
      this.renderer.domElement.style.height = '100%';
      this.renderer.domElement.style.display = 'block';
      this.renderer.domElement.style.cursor = 'grab';
      this.container.appendChild(this.renderer.domElement);

      // 影棚三点柔光（对齐 45° 左上纸雕主光方向，保留浓郁潮玩手办饱和度与立体明暗）
      const hemi = new THREE.HemisphereLight(0xfff9f0, 0xcabca8, 0.72);
      hemi.position.set(0, 6, 0);
      this.scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xfff4e4, 1.18);
      keyLight.position.set(-3.2, 5.4, 4.4);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(512, 512);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 15;
      keyLight.shadow.camera.left = -2.2;
      keyLight.shadow.camera.right = 2.2;
      keyLight.shadow.camera.top = 3.2;
      keyLight.shadow.camera.bottom = -1.2;
      keyLight.shadow.bias = -0.0015;
      this.scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xc8e4ff, 0.55);
      rimLight.position.set(3.4, 2.8, -3.5);
      this.scene.add(rimLight);

      const bounceLight = new THREE.DirectionalLight(0xffd6b3, 0.28);
      bounceLight.position.set(1.8, -1.6, 2.6);
      this.scene.add(bounceLight);

      // 旋转展示总成（含手办底座 + 角色）
      this.turntable = new THREE.Group();
      this.scene.add(this.turntable);

      // 手办展示底座（宣纸暖白双层圆台 + 印泥朱描金环）
      this.plinth = new THREE.Group();
      const baseMat = this._matClay(0xe8decb, 0.58, 0.04);
      const rimMat = this._matClay(0xc83e2b, 0.34, 0.25);
      const topDiscMat = this._matClay(0xf6efe1, 0.70, 0.02);

      const plinthLower = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.98, 0.14, 48), baseMat);
      plinthLower.position.y = -0.07;
      plinthLower.receiveShadow = true;
      this.plinth.add(plinthLower);

      const plinthTop = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.86, 0.05, 48), topDiscMat);
      plinthTop.position.y = 0.025;
      plinthTop.receiveShadow = true;
      this.plinth.add(plinthTop);

      const plinthRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.018, 12, 48), rimMat);
      plinthRing.rotation.x = Math.PI / 2;
      plinthRing.position.y = 0.048;
      this.plinth.add(plinthRing);

      this.turntable.add(this.plinth);

      // 手办角色容器
      this.charRoot = new THREE.Group();
      this.charRoot.position.y = 0.05;
      this.turntable.add(this.charRoot);

      // 独立离屏截图相机（透明底、无底座、正面略偏 12° 立体感最佳）
      this.snapCamera = new THREE.PerspectiveCamera(30, 3 / 4, 0.1, 50);
      this.snapCamera.position.set(0, 1.18, 4.75);
      this.snapCamera.lookAt(0, 1.08, 0);
    }

    _bindPointer() {
      const dom = this.renderer.domElement;
      const onDown = (clientX, clientY) => {
        this.dragging = true;
        this.autoSpin = false;
        this.lastX = clientX;
        this.lastY = clientY;
        dom.style.cursor = 'grabbing';
      };
      const onMove = (clientX, clientY) => {
        if (!this.dragging) return;
        const dx = clientX - this.lastX;
        const dy = clientY - this.lastY;
        this.lastX = clientX;
        this.lastY = clientY;
        this.targetRotY += dx * 0.014;
        this.targetRotX = Math.max(-0.22, Math.min(0.32, this.targetRotX + dy * 0.008));
      };
      const onUp = () => {
        this.dragging = false;
        dom.style.cursor = 'grab';
      };

      dom.addEventListener('pointerdown', (e) => {
        dom.setPointerCapture && dom.setPointerCapture(e.pointerId);
        onDown(e.clientX, e.clientY);
      });
      dom.addEventListener('pointermove', (e) => onMove(e.clientX, e.clientY));
      dom.addEventListener('pointerup', onUp);
      dom.addEventListener('pointercancel', onUp);
    }

    setViewAngle(angleRad) {
      this.autoSpin = false;
      this.targetRotY = angleRad;
      this.targetRotX = 0.06;
    }

    _srgbColor(hex) {
      return new window.THREE.Color(hex).convertSRGBToLinear();
    }

    _matClay(hex, roughness = 0.58, metalness = 0.02) {
      return new window.THREE.MeshStandardMaterial({ color: this._srgbColor(hex), roughness, metalness });
    }

    _matGloss(hex, roughness = 0.08, metalness = 0.16) {
      return new window.THREE.MeshStandardMaterial({ color: this._srgbColor(hex), roughness, metalness });
    }

    _matMetal(hex, roughness = 0.26, metalness = 0.68) {
      return new window.THREE.MeshStandardMaterial({ color: this._srgbColor(hex), roughness, metalness });
    }

    _clearGroup(group) {
      while (group.children.length > 0) {
        const obj = group.children[0];
        group.remove(obj);
        if (obj.traverse) {
          obj.traverse((child) => {
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
              if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
              else child.material.dispose();
            }
          });
        }
      }
    }

    _makeCapsule(radius, length, mat) {
      const THREE = window.THREE;
      if (THREE.CapsuleGeometry) {
        return new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 10, 20), mat);
      }
      const g = new THREE.Group();
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 20), mat);
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 14), mat);
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 14), mat);
      s1.position.y = length / 2;
      s2.position.y = -length / 2;
      g.add(cyl, s1, s2);
      return g;
    }

    _enableShadows(obj) {
      obj.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
    }

    build(st) {
      if (!this.ready) return;
      const THREE = window.THREE;
      this.currentState = { ...st };
      this._clearGroup(this.charRoot);

      const p = this.palettes[st.palette] || this.palettes[0];
      const skinMat = this._matClay(0xfbeee0, 0.56, 0.02);
      const inkMat = this._matClay(p.ink, 0.54, 0.04);
      const primaryMat = this._matClay(p.primary, 0.60, 0.03);
      const secondaryMat = this._matClay(p.secondary, 0.64, 0.03);
      const accentMat = this._matClay(p.accent, 0.44, 0.06);
      const creamMat = this._matClay(0xf8f3e8, 0.64, 0.02);
      const soleMat = this._matClay(0xf5efe3, 0.52, 0.02);
      const eyeMat = this._matGloss(0x1f1b18, 0.06, 0.18);
      const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const blushMat = this._matClay(0xee9488, 0.72, 0.0);
      const brassMat = this._matMetal(0xdcb464, 0.26, 0.72);
      const lensGlassMat = this._matGloss(0x283848, 0.05, 0.35);

      // ================================================================
      // 1. 腿部与手办厚底潮鞋（保留左/右腿枢轴用于 3D 步态截图）
      // ================================================================
      const buildLeg = (side) => {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.165, 0.62, 0);

        if (st.bottom === 2) {
          // A字半裙：露小腿 + 玛丽珍圆头鞋
          const leg = this._makeCapsule(0.088, 0.34, skinMat);
          leg.position.y = -0.26;
          pivot.add(leg);

          const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.092, 0.14, 18), creamMat);
          sock.position.y = -0.45;
          pivot.add(sock);

          const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.135, 20, 16), inkMat);
          shoe.scale.set(0.95, 0.74, 1.38);
          shoe.position.set(0, -0.53, 0.05);
          pivot.add(shoe);

          const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.138, 0.05, 20), soleMat);
          sole.scale.set(0.96, 1, 1.34);
          sole.position.set(0, -0.59, 0.045);
          pivot.add(sole);
        } else {
          // 直筒裤或工装裤 + 厚底圆头手办鞋
          const pant = this._makeCapsule(0.118, 0.34, secondaryMat);
          pant.position.y = -0.23;
          pivot.add(pant);

          if (st.bottom === 1) {
            // 工装裤侧面贴袋 + 高帮工装靴
            const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.13, 0.11), inkMat);
            pocket.position.set(side * 0.105, -0.18, 0.01);
            pivot.add(pocket);

            const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.122, 0.16, 20), inkMat);
            bootShaft.position.y = -0.45;
            pivot.add(bootShaft);

            const bootToe = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 16), inkMat);
            bootToe.scale.set(0.96, 0.78, 1.36);
            bootToe.position.set(0, -0.53, 0.055);
            pivot.add(bootToe);

            const lugSole = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.148, 0.065, 20), this._matClay(0x3a322d, 0.75));
            lugSole.scale.set(0.98, 1, 1.34);
            lugSole.position.set(0, -0.59, 0.05);
            pivot.add(lugSole);
          } else {
            // 休闲复古厚底球鞋
            const sneaker = new THREE.Mesh(new THREE.SphereGeometry(0.136, 20, 16), inkMat);
            sneaker.scale.set(0.96, 0.74, 1.40);
            sneaker.position.set(0, -0.52, 0.055);
            pivot.add(sneaker);

            const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.144, 0.065, 20), soleMat);
            sole.scale.set(0.98, 1, 1.36);
            sole.position.set(0, -0.59, 0.05);
            pivot.add(sole);

            const heelTab = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.04), accentMat);
            heelTab.position.set(0, -0.49, -0.12);
            pivot.add(heelTab);
          }
        }
        return pivot;
      };

      this.legL = buildLeg(-1);
      this.legR = buildLeg(1);
      this.charRoot.add(this.legL, this.legR);

      // A字半裙实体裙摆
      if (st.bottom === 2) {
        const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.44, 0.34, 32), secondaryMat);
        skirt.position.y = 0.56;
        this.charRoot.add(skirt);
      }

      // ================================================================
      // 2. 上身躯干（4 款手办外套雕塑）
      // ================================================================
      const torsoGroup = new THREE.Group();
      this.charRoot.add(torsoGroup);

      if (st.top === 2) {
        // 长风衣：大 A 字微摆 + 双翻领 + 腰带金属扣
        const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.44, 0.76, 32), primaryMat);
        coat.position.y = 0.80;
        torsoGroup.add(coat);

        const collarL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.24, 0.08), creamMat);
        collarL.position.set(-0.10, 1.07, 0.23);
        collarL.rotation.set(0.15, 0.2, 0.32);
        const collarR = collarL.clone();
        collarR.position.x = 0.10;
        collarR.rotation.set(0.15, -0.2, -0.32);
        torsoGroup.add(collarL, collarR);

        const belt = new THREE.Mesh(new THREE.TorusGeometry(0.345, 0.036, 12, 36), secondaryMat);
        belt.rotation.x = Math.PI / 2;
        belt.position.y = 0.76;
        torsoGroup.add(belt);

        const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.04), brassMat);
        buckle.position.set(0, 0.76, 0.365);
        torsoGroup.add(buckle);
      } else {
        // 卫衣 / 冲锋衣 / 针织马甲标准圆润手办躯干
        const bodyMat = primaryMat;
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.36, 0.58, 32), bodyMat);
        body.position.y = 0.90;
        torsoGroup.add(body);

        const hem = new THREE.Mesh(new THREE.TorusGeometry(0.352, 0.045, 12, 36), bodyMat);
        hem.rotation.x = Math.PI / 2;
        hem.position.y = 0.63;
        torsoGroup.add(hem);

        if (st.top === 0) {
          // 连帽卫衣：背后连帽 + 袋鼠兜 + 双抽绳珠
          const hood = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.085, 16, 32), primaryMat);
          hood.rotation.x = Math.PI / 2 + 0.28;
          hood.position.set(0, 1.18, -0.06);
          torsoGroup.add(hood);

          const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.17, 0.08), this._matClay(p.primary, 0.72));
          pocket.position.set(0, 0.74, 0.32);
          torsoGroup.add(pocket);

          [-0.075, 0.075].forEach((xOff) => {
            const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.18, 10), creamMat);
            cord.position.set(xOff, 1.02, 0.30);
            const tip = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), accentMat);
            tip.position.set(xOff, 0.93, 0.305);
            torsoGroup.add(cord, tip);
          });
        } else if (st.top === 1) {
          // 拼色冲锋衣：撞色肩部 + 立领 + 金属拉链
          const yoke = new THREE.Mesh(new THREE.CylinderGeometry(0.278, 0.312, 0.22, 32), secondaryMat);
          yoke.position.y = 1.07;
          torsoGroup.add(yoke);

          const standCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.13, 28), primaryMat);
          standCollar.position.y = 1.21;
          torsoGroup.add(standCollar);

          const zip = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.56, 0.04), brassMat);
          zip.position.set(0, 0.91, 0.33);
          zip.rotation.x = -0.14;
          torsoGroup.add(zip);
        } else if (st.top === 3) {
          // 针织马甲：米白衬衫领 + V 领口
          const shirtV = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 4), creamMat);
          shirtV.rotation.z = Math.PI;
          shirtV.rotation.y = Math.PI / 4;
          shirtV.position.set(0, 1.12, 0.24);
          torsoGroup.add(shirtV);

          const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.045, 12, 28), creamMat);
          collarRing.rotation.x = Math.PI / 2;
          collarRing.position.y = 1.19;
          torsoGroup.add(collarRing);
        }
      }

      // 脖子短圆过渡
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.14, 20), skinMat);
      neck.position.y = 1.22;
      this.charRoot.add(neck);

      // ================================================================
      // 3. 左右手臂 + 可爱小圆手（带摆臂枢轴）
      // ================================================================
      const sleeveMat = st.top === 3 ? creamMat : primaryMat;
      const buildArm = (side) => {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.32, 1.10, 0);

        const arm = this._makeCapsule(0.095, 0.28, sleeveMat);
        arm.position.set(side * 0.06, -0.18, 0);
        arm.rotation.z = side * 0.26;
        pivot.add(arm);

        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 16), skinMat);
        hand.position.set(side * 0.12, -0.37, 0.02);
        pivot.add(hand);

        return pivot;
      };
      this.armL = buildArm(-1);
      this.armR = buildArm(1);
      this.charRoot.add(this.armL, this.armR);

      // ================================================================
      // 4. 2.3 头身盲盒手办大头 + 亮面树脂五官 + 腮红
      // ================================================================
      this.headGroup = new THREE.Group();
      this.headGroup.position.set(0, 1.66, 0);
      this.charRoot.add(this.headGroup);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 36, 32), skinMat);
      head.scale.set(1.06, 0.96, 0.98);
      this.headGroup.add(head);

      // 小耳朵
      [-0.47, 0.47].forEach((ex) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.092, 16, 14), skinMat);
        ear.position.set(ex, -0.02, -0.02);
        this.headGroup.add(ear);
      });

      // 小鼻尖 + 暖粉腮红
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 12), skinMat);
      nose.position.set(0, -0.04, 0.45);
      this.headGroup.add(nose);

      [-0.25, 0.25].forEach((bx) => {
        const blush = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 12), blushMat);
        blush.scale.set(1.3, 0.72, 0.35);
        blush.position.set(bx, -0.10, 0.40);
        this.headGroup.add(blush);
      });

      // 3 款手办表情（亮面树脂高光眼神，置于前额下方黄金萌点！）
      if (st.face === 0) {
        // 平静豆眼
        [-0.16, 0.16].forEach((ex) => {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.062, 18, 16), eyeMat);
          eye.scale.set(1.0, 1.14, 0.62);
          eye.position.set(ex, 0.00, 0.435);
          this.headGroup.add(eye);

          const spark = new THREE.Mesh(new THREE.SphereGeometry(0.020, 10, 10), catchMat);
          spark.position.set(ex - 0.018, 0.024, 0.472);
          this.headGroup.add(spark);
        });
        const smile = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.015, 10, 20, Math.PI * 0.8), eyeMat);
        smile.rotation.z = Math.PI * 1.1;
        smile.position.set(0, -0.11, 0.436);
        this.headGroup.add(smile);
      } else if (st.face === 1) {
        // 弯眼大笑
        [-0.16, 0.16].forEach((ex) => {
          const arc = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.018, 10, 18, Math.PI * 0.85), eyeMat);
          arc.rotation.z = 0.24;
          arc.position.set(ex, -0.01, 0.438);
          this.headGroup.add(arc);
        });
        const openMouth = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), accentMat);
        openMouth.scale.set(1.25, 0.95, 0.42);
        openMouth.position.set(0, -0.125, 0.434);
        this.headGroup.add(openMouth);
      } else {
        // 圆眼惊叹（大眼双高光 + 惊叹小圆嘴）
        [-0.16, 0.16].forEach((ex) => {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.072, 20, 18), eyeMat);
          eye.scale.set(1, 1.15, 0.65);
          eye.position.set(ex, 0.005, 0.432);
          this.headGroup.add(eye);

          const sp1 = new THREE.Mesh(new THREE.SphereGeometry(0.023, 10, 10), catchMat);
          sp1.position.set(ex - 0.019, 0.032, 0.474);
          const sp2 = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), catchMat);
          sp2.position.set(ex + 0.019, -0.018, 0.474);
          this.headGroup.add(sp1, sp2);
        });
        const oMouth = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.016, 10, 20), eyeMat);
        oMouth.position.set(0, -0.14, 0.440);
        this.headGroup.add(oMouth);
      }

      // ================================================================
      // 5. 4 款软陶立体发型 / 针织冷帽（严格留出眉眼区，绝不遮挡亮面树脂眼！）
      // ================================================================
      if (st.hair === 0) {
        // 清爽短发：立体圆帽壳 + 眉上蓬松雕塑刘海团
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.495, 32, 26, 0, Math.PI * 2, 0, Math.PI * 0.54), inkMat);
        dome.scale.set(1.06, 0.98, 1.02);
        dome.position.set(0, 0.06, -0.03);
        this.headGroup.add(dome);

        const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.47, 28, 22), inkMat);
        backHair.scale.set(1.04, 0.88, 0.72);
        backHair.position.set(0, -0.04, -0.18);
        this.headGroup.add(backHair);

        [[-0.22, 0.28, 0.34, 0.14, 0.14], [0, 0.31, 0.36, 0.15, 0.14], [0.22, 0.28, 0.34, 0.14, 0.14]].forEach(([x, y, z, r, sy]) => {
          const tuft = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), inkMat);
          tuft.scale.set(1.18, sy / r, 0.72);
          tuft.position.set(x, y, z);
          this.headGroup.add(tuft);
        });
      } else if (st.hair === 1) {
        // 齐肩中短 Bob：圆润钟形包发 + 眉上齐整雕塑刘海 + 两侧护颊发束
        const bobTop = new THREE.Mesh(new THREE.SphereGeometry(0.502, 32, 26, 0, Math.PI * 2, 0, Math.PI * 0.52), inkMat);
        bobTop.scale.set(1.07, 1.0, 1.03);
        bobTop.position.set(0, 0.07, -0.03);
        this.headGroup.add(bobTop);

        const bobShell = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.54, 0.56, 30, 1, false, Math.PI * 0.42, Math.PI * 1.16), inkMat);
        bobShell.position.set(0, -0.15, -0.05);
        this.headGroup.add(bobShell);

        // 两侧脸颊垂发束（靠耳侧，绝不遮脸）
        [-0.45, 0.45].forEach((sx) => {
          const lock = this._makeCapsule(0.115, 0.34, inkMat);
          lock.position.set(sx, -0.14, 0.08);
          lock.rotation.z = sx > 0 ? -0.14 : 0.14;
          this.headGroup.add(lock);
        });

        // 眉上空气齐刘海（严守 y>=0.24，完整露出亮面树脂大眼！）
        [[-0.25, 0.25, 0.34, 0.125], [-0.09, 0.28, 0.38, 0.125], [0.09, 0.28, 0.38, 0.125], [0.25, 0.25, 0.34, 0.125]].forEach(([bx, by, bz, br]) => {
          const lock = new THREE.Mesh(new THREE.SphereGeometry(br, 16, 14), inkMat);
          lock.scale.set(1.12, 0.88, 0.72);
          lock.position.set(bx, by, bz);
          this.headGroup.add(lock);
        });
      } else if (st.hair === 2) {
        // 高马尾：利落丸子感顶发 + 亮色发圈 + 饱满曲线马尾
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.492, 32, 26, 0, Math.PI * 2, 0, Math.PI * 0.54), inkMat);
        dome.scale.set(1.06, 0.98, 1.02);
        dome.position.set(0, 0.06, -0.03);
        this.headGroup.add(dome);

        const scrunchy = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.045, 14, 24), accentMat);
        scrunchy.position.set(0.06, 0.36, -0.36);
        scrunchy.rotation.x = -0.6;
        this.headGroup.add(scrunchy);

        const tail1 = new THREE.Mesh(new THREE.SphereGeometry(0.20, 20, 18), inkMat);
        tail1.scale.set(0.92, 1.35, 0.92);
        tail1.position.set(0.12, 0.30, -0.52);
        tail1.rotation.x = 0.45;
        const tail2 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 16), inkMat);
        tail2.scale.set(0.85, 1.4, 0.85);
        tail2.position.set(0.18, 0.08, -0.60);
        this.headGroup.add(tail1, tail2);

        [-0.21, 0.21].forEach((bx) => {
          const bang = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), inkMat);
          bang.scale.set(1.2, 0.82, 0.72);
          bang.position.set(bx, 0.29, 0.34);
          this.headGroup.add(bang);
        });
      } else {
        // 针织冷帽：圆顶软陶毛线帽 + 翻边罗纹 + 超可爱圆毛球
        const beanie = new THREE.Mesh(new THREE.SphereGeometry(0.515, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.52), secondaryMat);
        beanie.scale.set(1.06, 1.05, 1.02);
        beanie.position.set(0, 0.10, -0.02);
        this.headGroup.add(beanie);

        const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.082, 16, 36), inkMat);
        cuff.rotation.x = Math.PI / 2 - 0.16;
        cuff.scale.set(1.04, 1.0, 1.06);
        cuff.position.set(0, 0.21, -0.02);
        this.headGroup.add(cuff);

        const pom = new THREE.Mesh(new THREE.SphereGeometry(0.145, 22, 18), accentMat);
        pom.position.set(0, 0.65, -0.04);
        this.headGroup.add(pom);

        // 帽檐两侧露出一点碎发
        [-0.42, 0.42].forEach((sx) => {
          const peek = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), inkMat);
          peek.scale.set(0.8, 1.25, 0.85);
          peek.position.set(sx, 0.05, 0.08);
          this.headGroup.add(peek);
        });
      }

      // ================================================================
      // 6. 4 款立体手办旅途配饰（真 3D 挂件）
      // ================================================================
      if (st.gear === 0) {
        // 复古胶片相机（挂绳 + 机身 + 金属镜头环 + 红快门）
        const camGroup = new THREE.Group();
        camGroup.position.set(0, 0.86, 0.37);
        const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.12), inkMat);
        const topPlate = new THREE.Mesh(new THREE.BoxGeometry(0.285, 0.055, 0.124), creamMat);
        topPlate.position.y = 0.072;
        const lensRing = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.072, 0.09, 24), brassMat);
        lensRing.rotation.x = Math.PI / 2;
        lensRing.position.z = 0.08;
        const lensGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.02, 22), lensGlassMat);
        lensGlass.rotation.x = Math.PI / 2;
        lensGlass.position.z = 0.122;
        const shutter = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 14), accentMat);
        shutter.position.set(-0.08, 0.11, 0);
        camGroup.add(camBody, topPlate, lensRing, lensGlass, shutter);
        this.charRoot.add(camGroup);

        // 挂绳
        const strap = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.016, 10, 28, Math.PI * 1.15), inkMat);
        strap.position.set(0, 1.11, 0.14);
        strap.rotation.set(0.65, 0, Math.PI * 0.92);
        this.charRoot.add(strap);
      } else if (st.gear === 1) {
        // 圆鼓鼓双肩包（背侧立体大包 + 前兜 + 铜扣 + 双肩带）
        const pack = new THREE.Group();
        pack.position.set(0, 0.92, -0.39);
        const mainBag = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.24), secondaryMat);
        const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.24, 20), secondaryMat);
        topCap.rotation.x = Math.PI / 2;
        topCap.position.y = 0.24;
        const frontPouch = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.09), accentMat);
        frontPouch.position.set(0, -0.10, -0.14);
        const tag = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.04), brassMat);
        tag.position.set(0, 0.04, -0.15);
        pack.add(mainBag, topCap, frontPouch, tag);
        this.charRoot.add(pack);

        [-0.22, 0.22].forEach((sx) => {
          const strap = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.034, 10, 24), inkMat);
          strap.position.set(sx, 0.96, 0.02);
          strap.rotation.y = Math.PI / 2;
          strap.scale.set(1.38, 1.05, 0.8);
          this.charRoot.add(strap);
        });
      } else if (st.gear === 2) {
        // 斜挎邮差包
        const crossStrap = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.028, 10, 36), inkMat);
        crossStrap.position.set(0.02, 0.90, 0.02);
        crossStrap.rotation.set(0.18, 0.45, 0.68);
        this.charRoot.add(crossStrap);

        const bag = new THREE.Group();
        bag.position.set(0.36, 0.66, 0.16);
        bag.rotation.y = 0.45;
        const bagBody = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.12), secondaryMat);
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.11, 0.13), inkMat);
        flap.position.y = 0.06;
        const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.04), brassMat);
        clasp.position.set(0, 0.01, 0.075);
        bag.add(bagBody, flap, clasp);
        this.charRoot.add(bag);
      } else {
        // 手持 3D 折叠纸地图（装在右手上随步态轻晃！）
        const mapGroup = new THREE.Group();
        mapGroup.position.set(0.14, -0.37, 0.14);
        mapGroup.rotation.set(-0.35, -0.32, 0.18);
        [-0.11, 0, 0.11].forEach((mx, idx) => {
          const panel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, 0.016), creamMat);
          panel.position.set(mx, 0, idx === 1 ? -0.02 : 0.01);
          panel.rotation.y = idx === 0 ? 0.35 : idx === 2 ? -0.35 : 0;
          mapGroup.add(panel);
        });
        const pin = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), accentMat);
        pin.position.set(0, 0.03, 0.01);
        mapGroup.add(pin);
        this.armR.add(mapGroup);
      }

      this._enableShadows(this.charRoot);
      this._captureSprites();
    }

    _setPose(walkPhase) {
      if (!this.legL || !this.legR) return;
      const swing = Math.sin(walkPhase) * 0.42;
      this.legL.rotation.x = swing;
      this.legR.rotation.x = -swing;
      this.armL.rotation.x = -swing * 0.82;
      this.armR.rotation.x = swing * 0.82;
      this.charRoot.position.y = 0.05 + Math.abs(Math.sin(walkPhase)) * 0.035;
    }

    _captureSprites() {
      if (!this.ready) return;
      // 暂存当前展示态参数，以干净透明底（隐藏底座）离屏截取 3 帧步态立绘给 L5.5 与尾页分享卡
      const prevW = this.renderer.domElement.width / this.renderer.getPixelRatio();
      const prevH = this.renderer.domElement.height / this.renderer.getPixelRatio();
      const prevRotY = this.turntable.rotation.y;
      const prevRotX = this.turntable.rotation.x;
      const prevPlinthVis = this.plinth.visible;

      this.plinth.visible = false;
      this.turntable.rotation.set(0.05, -0.18, 0);
      this.renderer.setSize(240, 320, false);

      const snapPose = (phase) => {
        this._setPose(phase);
        this.renderer.render(this.scene, this.snapCamera);
        return this.renderer.domElement.toDataURL('image/png');
      };

      this.sprites.idle = snapPose(0);
      this.sprites.walkA = snapPose(1.1);
      this.sprites.walkB = snapPose(-1.1);

      // 恢复展示台状态
      this._setPose(0);
      this.plinth.visible = prevPlinthVis;
      this.turntable.rotation.set(prevRotX, prevRotY, 0);
      this.renderer.setSize(prevW, prevH, false);
      this.renderer.render(this.scene, this.camera);
    }

    getSpriteHTML(walkPhase = 0) {
      if (!this.ready || !this.sprites.idle) return null;
      let src = this.sprites.idle;
      if (walkPhase !== 0) {
        src = Math.sin(walkPhase) >= 0 ? this.sprites.walkA : this.sprites.walkB;
      }
      return `<img src="${src}" alt="3D手办旅伴" style="width:100%;height:100%;object-fit:contain;display:block;pointer-events:none;user-select:none;" />`;
    }

    _animate() {
      requestAnimationFrame(() => this._animate());
      if (!this.ready) return;
      this.clockT += 0.025;

      // 仅在工坊可见时全速渲染，隐藏时节省 GPU
      const modal = document.getElementById('workshopModal');
      if (modal && (modal.classList.contains('hidden') || modal.classList.contains('hidden-instant'))) {
        return;
      }

      if (this.autoSpin) {
        this.targetRotY = -0.22 + Math.sin(this.clockT * 0.65) * 0.36;
      }
      this.rotY += (this.targetRotY - this.rotY) * 0.12;
      this.rotX += (this.targetRotX - this.rotX) * 0.12;

      this.turntable.rotation.y = this.rotY;
      this.turntable.rotation.x = this.rotX;

      // 微微的呼吸浮动，让手办像活在展台里
      if (this.headGroup) {
        this.headGroup.rotation.z = Math.sin(this.clockT * 1.1) * 0.025;
        this.charRoot.position.y = 0.05 + Math.sin(this.clockT * 1.6) * 0.012;
      }

      this.renderer.render(this.scene, this.camera);
    }
  }

  window.Figurine3D = Figurine3D;
})();
