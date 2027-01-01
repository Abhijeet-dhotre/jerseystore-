// =========================================================================
// PEREIRA JERSEYS — ISOLATED 3D CLOTH RAIL ENGINE (Deferred + Safe Fallback)
// Failure of Three.js or WebGL will NEVER affect login, bag, or checkout.
// =========================================================================
(function initPereira3DRail() {
  function enable2DFallback(reason) {
    console.warn('[Pereira3D] Falling back to 2D preview:', reason);
    const railScene = document.getElementById('railScene');
    if (railScene) railScene.classList.add('fallback-2d');
    const fbImg = document.getElementById('rail2dFallbackImg');
    const app = window.PereiraApp;
    if (fbImg && app) {
      const t = app.getTeam();
      if (t) {
        fbImg.src = (app.EXTRA_PREVIEWS[t.textureKey] && app.EXTRA_PREVIEWS[t.textureKey][0]) || app.JERSEY_TEXTURES[t.textureKey] || '';
        fbImg.alt = t.name;
      }
    }
  }

  try {
    if (typeof window.THREE === 'undefined') {
      enable2DFallback('Three.js library unavailable');
      return;
    }
    const app = window.PereiraApp;
    if (!app) {
      enable2DFallback('PereiraApp not initialized');
      return;
    }

    const {
      RACKS,
      JERSEY_TEXTURES,
      JERSEY_BACK_TEXTURES,
      state,
      getRack,
      getTeam
    } = app;
    const heroStage = app.getHeroStage();
    const railScene = app.getRailScene();
    const canvasEl = app.getCanvasEl();
    const giantWordEl = app.getGiantWordEl();

// =======================================================================
      // 3. REAL-TIME VERLET CLOTH PHYSICS JERSEY ENGINE (PBD + Inertia)
      // =======================================================================
      let renderer, scene, camera;
      let hemiLight, keyLight, fillLight, rimLight;
      let raycaster = null;
      let jerseySlots = [];
      let fabricMicroNormalTex = null;
      let fabricMicroDetailTex = null;
      let garmentNormalTex = null;
      let garmentDetailTex = null;
      let defaultPhotoDetailTex = null;
      let studioEnvTex = null;
      let shadowTex = null;
      let curCamZ = 6.6;
      let targetCamZ = 6.6;
      let curCamY = 0;
      let targetCamY = 0;

      function setLinearColor(targetColor, hex) {
        targetColor.set(hex);
        targetColor.convertSRGBToLinear();
      }

      function createStudioEnvMap(webglRenderer) {
        if (!THREE.PMREMGenerator) return null;
        const pmrem = new THREE.PMREMGenerator(webglRenderer);
        pmrem.compileEquirectangularShader();
        const envScene = new THREE.Scene();
        envScene.background = new THREE.Color(0x161920);

        const addPanel = (colHex, intensity, w, h, pos, lookAt) => {
          const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(colHex).multiplyScalar(intensity) });
          const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
          mesh.position.set(pos[0], pos[1], pos[2]);
          mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
          envScene.add(mesh);
        };

        // Overhead studio softbox strip
        addPanel(0xFFF6E8, 2.5, 10, 4.5, [0, 7.5, 1.5], [0, 0, 0]);
        // Warm key softbox (front-left)
        addPanel(0xFFF1DC, 2.2, 6.5, 7.0, [-7.0, 2.5, 5.5], [0, 0, 0]);
        // Cool fill reflector (front-right)
        addPanel(0xC8DCFF, 1.15, 6.5, 6.5, [7.5, 1.2, 4.5], [0, 0, 0]);
        // Warm golden rim strip (rear-top)
        addPanel(0xFFE3B3, 2.1, 9.0, 3.2, [0.5, 4.2, -7.2], [0, 0, 0]);
        // Subtle neutral floor bounce
        addPanel(0x363A44, 0.65, 16, 16, [0, -6.5, 0], [0, 0, 0]);

        const envRT = pmrem.fromScene(envScene, 0.045);
        pmrem.dispose();
        return envRT.texture;
      }

      function createDefaultPhotoDetailTexture() {
        const data = new Uint8Array([
          128, 128, 0, 255,  128, 128, 0, 255,
          128, 128, 0, 255,  128, 128, 0, 255
        ]);
        const tex = new THREE.DataTexture(data, 2, 2, THREE.RGBAFormat);
        tex.needsUpdate = true;
        return tex;
      }

      // Seamlessly tileable 512x512 athletic jacquard/pique micro-knit normal + detail maps
      function createFabricMicroTextures() {
        const size = 512;
        const hField = new Float32Array(size * size);
        const poreField = new Float32Array(size * size);

        const hash2 = (x, y) => {
          const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
          return s - Math.floor(s);
        };

        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            const idx = y * size + x;
            // Fine interlock polyester knit wales & courses (period = 8px)
            const wx = (x / 8) * Math.PI * 2;
            const wy = (y / 8) * Math.PI * 2;
            const interlock = Math.sin(wx) * 0.36 + Math.sin(wy + (Math.floor(x / 4) % 2) * Math.PI) * 0.28;
            // Diagonal yarn twist micro-grain (period = 4px)
            const twist = Math.sin(((x + y) / 4) * Math.PI * 2) * 0.14;

            // Staggered breathable athletic pique micro-pores (period = 16px)
            const cellX = ((x + (Math.floor(y / 16) % 2) * 8) % 16) / 16 - 0.5;
            const cellY = (y % 16) / 16 - 0.5;
            const r2 = cellX * cellX * 1.15 + cellY * cellY * 1.45;
            const pore = Math.exp(-r2 * 16.5); // 1 at pore center, 0 outside

            // Subtle jacquard micro-diamond rib (period = 32px)
            const dx = Math.abs(((x % 32) / 32) - 0.5) * 2;
            const dy = Math.abs(((y % 32) / 32) - 0.5) * 2;
            const jacquard = Math.cos((dx + dy) * Math.PI * 2) * 0.18;

            const grain = (hash2(x, y) - 0.5) * 0.08;
            hField[idx] = 0.5 + interlock * 0.26 + twist * 0.16 + jacquard * 0.20 - pore * 0.44 + grain;
            poreField[idx] = pore;
          }
        }

        // Convert heightfield to tangent-space RGB normal map via seamless Sobel
        const normCanvas = document.createElement('canvas');
        normCanvas.width = size;
        normCanvas.height = size;
        const nCtx = normCanvas.getContext('2d');
        const nImg = nCtx.createImageData(size, size);
        const nd = nImg.data;

        const detCanvas = document.createElement('canvas');
        detCanvas.width = size;
        detCanvas.height = size;
        const dCtx = detCanvas.getContext('2d');
        const dImg = dCtx.createImageData(size, size);
        const dd = dImg.data;

        const strength = 3.2;
        for (let y = 0; y < size; y++) {
          const ym = (y - 1 + size) % size;
          const yp = (y + 1) % size;
          for (let x = 0; x < size; x++) {
            const xm = (x - 1 + size) % size;
            const xp = (x + 1) % size;

            const tl = hField[ym * size + xm], tc = hField[ym * size + x], tr = hField[ym * size + xp];
            const ml = hField[y * size + xm],                               mr = hField[y * size + xp];
            const bl = hField[yp * size + xm], bc = hField[yp * size + x], br = hField[yp * size + xp];

            const gx = (tr + 2 * mr + br) - (tl + 2 * ml + bl);
            const gy = (bl + 2 * bc + br) - (tl + 2 * tc + tr);

            let nx = -gx * strength;
            let ny = gy * strength;
            let nz = 1.0;
            const invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);
            nx *= invLen; ny *= invLen; nz *= invLen;

            const p = (y * size + x) * 4;
            nd[p]     = Math.round((nx * 0.5 + 0.5) * 255);
            nd[p + 1] = Math.round((ny * 0.5 + 0.5) * 255);
            nd[p + 2] = Math.round((nz * 0.5 + 0.5) * 255);
            nd[p + 3] = 255;

            const hVal = Math.max(0, Math.min(1, hField[y * size + x]));
            const pore = poreField[y * size + x];
            // R = weave luminance, G = pore depth (1=surface, 0=pore), B = micro-roughness
            dd[p]     = Math.round(hVal * 255);
            dd[p + 1] = Math.round(Math.max(0, Math.min(1, 1.0 - pore * 0.92)) * 255);
            dd[p + 2] = Math.round(Math.max(0, Math.min(1, 0.35 + (1.0 - hVal) * 0.55 + pore * 0.25)) * 255);
            dd[p + 3] = 255;
          }
        }
        nCtx.putImageData(nImg, 0, 0);
        dCtx.putImageData(dImg, 0, 0);

        const maxAniso = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4;
        const normalTex = new THREE.CanvasTexture(normCanvas);
        normalTex.wrapS = THREE.RepeatWrapping;
        normalTex.wrapT = THREE.RepeatWrapping;
        normalTex.anisotropy = maxAniso;

        const detailTex = new THREE.CanvasTexture(detCanvas);
        detailTex.wrapS = THREE.RepeatWrapping;
        detailTex.wrapT = THREE.RepeatWrapping;
        detailTex.anisotropy = maxAniso;

        return { normalTex, detailTex };
      }

      // 1:1 UV-aligned 1024x1024 garment structural normal + detail maps:
      // Ribbed crew collar, twin-needle shoulder/armhole seams, stitched hem & cuffs,
      // side ventilation mesh zones, and organic fabric micro-drape creases.
      function createGarmentStructuralTextures() {
        const W = 512;
        const H = 512;
        const hMap = new Float32Array(W * H);
        const roughMap = new Float32Array(W * H);
        const aoMap = new Float32Array(W * H);
        const meshMask = new Float32Array(W * H);

        for (let py = 0; py < H; py++) {
          const v = 1.0 - py / (H - 1); // 1 = top/collar, 0 = bottom hem
          for (let px = 0; px < W; px++) {
            const u = px / (W - 1);     // 0 = left sleeve cuff, 0.5 = center chest, 1 = right sleeve cuff
            const idx = py * W + px;

            let h = 0.5;
            let rough = 0.50; // 0.5 = neutral multiplier
            let ao = 1.0;
            let sideMesh = 0.0;

            // 1. Organic high-frequency micro-drape creases across torso & sleeves
            const cx = u - 0.5;
            const distArmL = Math.hypot(u - 0.22, v - 0.67);
            const distArmR = Math.hypot(u - 0.78, v - 0.67);
            const creaseL = Math.sin(distArmL * 46.0 + Math.atan2(v - 0.67, u - 0.22) * 5.0) * Math.exp(-distArmL * 5.2);
            const creaseR = Math.sin(distArmR * 46.0 + Math.atan2(v - 0.67, u - 0.78) * 5.0) * Math.exp(-distArmR * 5.2);
            const drapeV = Math.sin(cx * 34.0 + Math.sin(v * 7.5) * 1.4) * (1.0 - v) * 0.45
                         + Math.cos(cx * 58.0 - v * 11.0) * (1.0 - v) * 0.22;
            h += (creaseL + creaseR) * 0.095 + drapeV * 0.065;

            // 2. Ribbed crew-neck collar band along top center
            if (Math.abs(cx) < 0.16 && v > 0.80) {
              const neckCurveV = 0.90 + Math.pow(Math.abs(cx) / 0.16, 2.0) * 0.075;
              const dCollar = Math.abs(v - neckCurveV);
              if (dCollar < 0.036) {
                const rib = Math.sin(u * 290.0) * 0.12;
                const bandProfile = Math.cos((dCollar / 0.036) * Math.PI * 0.5);
                h += (0.14 + rib) * bandProfile;
                rough = Math.max(rough, 0.82); // ribbed knit is more matte
                if (Math.abs(dCollar - 0.030) < 0.005) {
                  // Stitched collar seam trench
                  h -= 0.16;
                  ao *= 0.82;
                }
              }
            }

            // 3. Shoulder & armhole raglan seams (u ~ 0.215 and u ~ 0.785, upper torso)
            const dSeamL = Math.abs(u - 0.215);
            const dSeamR = Math.abs(u - 0.785);
            const dArmSeam = Math.min(dSeamL, dSeamR);
            if (v > 0.62 && v < 0.96 && dArmSeam < 0.014) {
              const seamT = 1.0 - dArmSeam / 0.014;
              const stitch = Math.sin(v * 340.0) * 0.05;
              const trench = Math.exp(-Math.pow(dArmSeam / 0.0035, 2));
              h += (-0.18 * trench + 0.08 * seamT + stitch * seamT);
              ao *= (1.0 - 0.20 * trench);
              rough = Math.max(rough, 0.72);
            }

            // 4. Side-body breathable athletic ventilation mesh panels
            if (v > 0.06 && v < 0.64) {
              if ((u > 0.215 && u < 0.285) || (u > 0.715 && u < 0.785)) {
                const edgeDist = u < 0.5 ? (u - 0.215) / 0.07 : (0.785 - u) / 0.07;
                sideMesh = Math.sin(Math.min(1, Math.max(0, edgeDist)) * Math.PI);
                rough = Math.max(rough, 0.68);
                ao *= (1.0 - sideMesh * 0.06);
              }
            }

            // 5. Double-needle stitched bottom hem (v ~ 0.018..0.058)
            if (u > 0.20 && u < 0.80 && v < 0.062) {
              if (v > 0.016 && v < 0.054) {
                h += 0.06;
                rough = Math.max(rough, 0.72);
              }
              const stitch1 = Math.exp(-Math.pow((v - 0.046) / 0.0028, 2));
              const stitch2 = Math.exp(-Math.pow((v - 0.054) / 0.0028, 2));
              const stDash = 0.5 + 0.5 * Math.sin(u * 420.0);
              h -= (stitch1 + stitch2) * 0.14 * stDash;
              ao *= (1.0 - (stitch1 + stitch2) * 0.14);
            }

            // 6. Ribbed & stitched sleeve cuffs (outer sleeve ends)
            if ((u < 0.085 || u > 0.915) && v > 0.46 && v < 0.78) {
              const cuffDist = u < 0.5 ? u : (1.0 - u);
              if (cuffDist < 0.065) {
                const rib = Math.sin(v * 260.0) * 0.09;
                h += 0.08 + rib;
                rough = Math.max(rough, 0.80);
              }
              const cuffSeam = Math.exp(-Math.pow((cuffDist - 0.065) / 0.004, 2));
              h -= cuffSeam * 0.16;
              ao *= (1.0 - cuffSeam * 0.18);
            }

            hMap[idx] = h;
            roughMap[idx] = rough;
            aoMap[idx] = ao;
            meshMask[idx] = sideMesh;
          }
        }

        const normCanvas = document.createElement('canvas');
        normCanvas.width = W;
        normCanvas.height = H;
        const nCtx = normCanvas.getContext('2d');
        const nImg = nCtx.createImageData(W, H);
        const nd = nImg.data;

        const detCanvas = document.createElement('canvas');
        detCanvas.width = W;
        detCanvas.height = H;
        const dCtx = detCanvas.getContext('2d');
        const dImg = dCtx.createImageData(W, H);
        const dd = dImg.data;

        const strength = 2.6;
        for (let y = 0; y < H; y++) {
          const ym = Math.max(0, y - 1);
          const yp = Math.min(H - 1, y + 1);
          for (let x = 0; x < W; x++) {
            const xm = Math.max(0, x - 1);
            const xp = Math.min(W - 1, x + 1);

            const gx = hMap[y * W + xp] - hMap[y * W + xm];
            const gy = hMap[yp * W + x] - hMap[ym * W + x];
            let nx = -gx * strength;
            let ny = gy * strength;
            let nz = 1.0;
            const invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);
            nx *= invLen; ny *= invLen; nz *= invLen;

            const p = (y * W + x) * 4;
            nd[p]     = Math.round((nx * 0.5 + 0.5) * 255);
            nd[p + 1] = Math.round((ny * 0.5 + 0.5) * 255);
            nd[p + 2] = Math.round((nz * 0.5 + 0.5) * 255);
            nd[p + 3] = 255;

            dd[p]     = Math.round(Math.max(0, Math.min(1, roughMap[y * W + x])) * 255);
            dd[p + 1] = Math.round(Math.max(0, Math.min(1, aoMap[y * W + x])) * 255);
            dd[p + 2] = Math.round(Math.max(0, Math.min(1, meshMask[y * W + x])) * 255);
            dd[p + 3] = 255;
          }
        }
        nCtx.putImageData(nImg, 0, 0);
        dCtx.putImageData(dImg, 0, 0);

        const normalTex = new THREE.CanvasTexture(normCanvas);
        normalTex.wrapS = THREE.ClampToEdgeWrapping;
        normalTex.wrapT = THREE.ClampToEdgeWrapping;

        const detailTex = new THREE.CanvasTexture(detCanvas);
        detailTex.wrapS = THREE.ClampToEdgeWrapping;
        detailTex.wrapT = THREE.ClampToEdgeWrapping;

        return { normalTex, detailTex };
      }

      // Automatically synthesize embossed crest/sponsor/stripe relief & vinyl gloss mask
      // from any uploaded front or back jersey photo so graphics feel physically integrated!
      function generatePhotoDetailTexture(img) {
        const W = 256;
        const H = 320;
        const c = document.createElement('canvas');
        c.width = W;
        c.height = H;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, W, H);
        const src = ctx.getImageData(0, 0, W, H).data;

        const luma = new Float32Array(W * H);
        const sat = new Float32Array(W * H);
        for (let i = 0; i < W * H; i++) {
          const r = src[i * 4] / 255;
          const g = src[i * 4 + 1] / 255;
          const b = src[i * 4 + 2] / 255;
          luma[i] = 0.299 * r + 0.587 * g + 0.114 * b;
          const mx = Math.max(r, g, b);
          const mn = Math.min(r, g, b);
          sat[i] = mx > 0.001 ? (mx - mn) / mx : 0;
        }

        const outImg = ctx.createImageData(W, H);
        const od = outImg.data;
        for (let y = 0; y < H; y++) {
          const ym = Math.max(0, y - 1);
          const yp = Math.min(H - 1, y + 1);
          for (let x = 0; x < W; x++) {
            const xm = Math.max(0, x - 1);
            const xp = Math.min(W - 1, x + 1);

            const tl = luma[ym * W + xm], tc = luma[ym * W + x], tr = luma[ym * W + xp];
            const ml = luma[y * W + xm],  mc = luma[y * W + x],  mr = luma[y * W + xp];
            const bl = luma[yp * W + xm], bc = luma[yp * W + x], br = luma[yp * W + xp];

            // Sobel gradient -> subtle embossed normal perturbation along crests, logos, stripes & knit patterns
            const gx = ((tr + 2 * mr + br) - (tl + 2 * ml + bl)) * 0.42;
            const gy = ((bl + 2 * bc + br) - (tl + 2 * tc + tr)) * 0.42;
            const edgeMag = Math.min(1.0, Math.hypot(gx, gy) * 2.2);

            // Detect crisp printed/woven decals (high local edge contrast or bright white/gold logos)
            const avgLocal = (tl + tc + tr + ml + mr + bl + bc + br) * 0.125;
            const localDiff = Math.abs(mc - avgLocal);
            const decalSignal = Math.min(1.0, edgeMag * 0.65 + localDiff * 3.2 + (mc > 0.84 && sat[y * W + x] < 0.22 ? 0.22 : 0));

            const p = (y * W + x) * 4;
            od[p]     = Math.max(0, Math.min(255, Math.round((-gx * 0.85 + 0.5) * 255)));
            od[p + 1] = Math.max(0, Math.min(255, Math.round((gy * 0.85 + 0.5) * 255)));
            od[p + 2] = Math.max(0, Math.min(255, Math.round(decalSignal * 255)));
            od[p + 3] = 255;
          }
        }
        ctx.putImageData(outImg, 0, 0);
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.needsUpdate = true;
        return tex;
      }

      // Build physically-inspired realistic athletic jersey material with:
      // 1) Independent high-frequency micro-knit normal + thread luminance + breathable pores
      // 2) 1:1 UV garment seams, ribbed collar, stitched hem/cuffs & micro-drape creases
      // 3) Per-jersey photo-derived embossed crest/sponsor relief + vinyl sheen contrast
      // 4) Grazing-angle cloth Fresnel polyester/velvet sheen
      function createRealisticJerseyMaterial(initColor, isBackPanel) {
        const mat = new THREE.MeshPhysicalMaterial({
          color: initColor.clone(),
          roughness: isBackPanel ? 0.93 : 0.90,
          metalness: 0.0,
          envMapIntensity: isBackPanel ? 0.22 : 0.26,
          normalMap: garmentNormalTex,
          normalScale: new THREE.Vector2(0.72, 0.72),
          vertexColors: true,
          side: THREE.DoubleSide
        });

        const uniforms = {
          uMicroNormalMap: { value: fabricMicroNormalTex },
          uMicroDetailMap: { value: fabricMicroDetailTex },
          uGarmentDetailMap: { value: garmentDetailTex },
          uPhotoDetailMap: { value: defaultPhotoDetailTex },
          uHasPhoto: { value: 0.0 },
          uSheenStrength: { value: isBackPanel ? 0.075 : 0.09 }
        };
        mat.userData.jerseyUniforms = uniforms;
        mat.customProgramCacheKey = () => 'avventura_realistic_jersey_v1';

        mat.onBeforeCompile = (shader) => {
          Object.assign(shader.uniforms, uniforms);

          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <common>',
            `#include <common>
            uniform sampler2D uMicroNormalMap;
            uniform sampler2D uMicroDetailMap;
            uniform sampler2D uGarmentDetailMap;
            uniform sampler2D uPhotoDetailMap;
            uniform float uHasPhoto;
            uniform float uSheenStrength;`
          );

          // Weave crisp fine knit luminance & subtle seam/pore AO directly into albedo
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <map_fragment>',
            `#include <map_fragment>
            {
              vec2 jMicroUv = vUv * vec2(38.0, 46.0);
              vec4 jMicroD = texture2D(uMicroDetailMap, jMicroUv);
              vec4 jGarmD = texture2D(uGarmentDetailMap, vUv);
              float jWeaveMod = mix(0.93, 1.05, jMicroD.r);
              float jSeamAO = mix(0.84, 1.01, jGarmD.g);
              float jPoreAO = mix(1.0, mix(0.86, 1.01, jMicroD.g), jGarmD.b * 0.8 + 0.12);
              diffuseColor.rgb *= jWeaveMod * jSeamAO * jPoreAO;
            }`
          );

          // Blend tangent-space normal layers cleanly (fine athletic knit weave + subtle seams, zero thick sticker bevel)
          const origNormalMaps = THREE.ShaderChunk.normal_fragment_maps;
          const patchedNormalMaps = origNormalMaps.replace(
            /vec3\s+mapN\s*=\s*texture2D\(\s*normalMap\s*,\s*vUv\s*\)\.xyz\s*\*\s*2\.0\s*-\s*1\.0\s*;/,
            `vec3 mapN = texture2D( normalMap, vUv ).xyz * 2.0 - 1.0;
            vec3 jMicroN = texture2D( uMicroNormalMap, vUv * vec2(38.0, 46.0) ).xyz * 2.0 - 1.0;
            vec4 jPhotoD = texture2D( uPhotoDetailMap, vUv );
            vec2 jPhotoN = (jPhotoD.rg * 2.0 - 1.0) * (uHasPhoto * 0.08);
            mapN.xy = mapN.xy + jMicroN.xy * 0.56 + jPhotoN;
            mapN = normalize(mapN);`
          );
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <normal_fragment_maps>',
            patchedNormalMaps
          );

          // Keep authentic matte-satin athletic knit roughness with only a whisper of print satin contrast
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <roughnessmap_fragment>',
            `#include <roughnessmap_fragment>
            {
              vec2 jMicroUvR = vUv * vec2(38.0, 46.0);
              vec4 jMicroDR = texture2D(uMicroDetailMap, jMicroUvR);
              vec4 jGarmDR = texture2D(uGarmentDetailMap, vUv);
              vec4 jPhotoDR = texture2D(uPhotoDetailMap, vUv);
              float jRoughMod = mix(0.92, 1.08, jMicroDR.b) * mix(0.94, 1.08, jGarmDR.r);
              roughnessFactor = clamp(roughnessFactor * jRoughMod, 0.58, 0.99);
              float jDecalGloss = jPhotoDR.b * uHasPhoto;
              roughnessFactor = mix(roughnessFactor, 0.68, jDecalGloss * 0.24);
            }`
          );

          // Subtle soft textile grazing-angle Fresnel sheen (natural fabric fuzz, never waxy plastic)
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <tonemapping_fragment>',
            `{
              vec3 jViewDir = normalize(vViewPosition);
              float jNdotV = clamp(dot(normalize(normal), jViewDir), 0.0, 1.0);
              float jFresnel = pow(1.0 - jNdotV, 3.2);
              vec4 jMicroDS = texture2D(uMicroDetailMap, vUv * vec2(38.0, 46.0));
              vec3 jSheenCol = mix(diffuseColor.rgb * 1.15 + vec3(0.06), vec3(0.96, 0.94, 0.90), 0.25);
              float jFiber = mix(0.78, 1.22, jMicroDS.r);
              gl_FragColor.rgb += jSheenCol * jFresnel * uSheenStrength * jFiber;
            }
            #include <tonemapping_fragment>`
          );
        };

        return mat;
      }

      function createSoftShadowTexture() {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 128;
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(128, 64, 4, 128, 64, 124);
        g.addColorStop(0, 'rgba(0, 0, 0, 0.44)');
        g.addColorStop(0.36, 'rgba(0, 0, 0, 0.22)');
        g.addColorStop(0.70, 'rgba(0, 0, 0, 0.06)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 128);
        return new THREE.CanvasTexture(c);
      }

      // Unified Sewn Double-Layer Verlet Cloth Simulation for a single Football Jersey
      class ClothJerseySim {
        constructor(seed) {
          this.seed = seed;
          const COLS = 25; // 0..5 left sleeve, 6..18 torso, 19..24 right sleeve
          const ROWS = 23; // 0 = shoulder/collar top, 22 = bottom hem
          const SLEEVE_ROWS = 7; // sleeves occupy rows 0..6
          this.COLS = COLS;
          this.ROWS = ROWS;

          const isActive = (c, r) => {
            if (c >= 6 && c <= 18) return true;
            return r < SLEEVE_ROWS;
          };

          // Build particle list: front panel (side=0) & back panel (side=1)
          // Sewn seams merge front & back vertices along:
          // - Top shoulder/sleeve seam (r === 0, outside neck cutout c in 9..15)
          // - Side torso seams (c === 6 or c === 18, r >= SLEEVE_ROWS - 1)
          // - Underarm sleeve bottom seams (r === SLEEVE_ROWS - 1, c <= 6 or c >= 18)
          // Open edges stay separate: crew neck (r===0, c 9..15), sleeve cuffs (c===0, c===24), bottom hem (r===ROWS-1)
          const isSeam = (c, r) => {
            if (r === 0 && (c < 9 || c > 15)) return true;
            if ((c === 6 || c === 18) && r >= SLEEVE_ROWS - 1) return true;
            if (r === SLEEVE_ROWS - 1 && (c <= 6 || c >= 18)) return true;
            return false;
          };

          // Hanger pins: shoulder top where the matte black trapezoid hanger supports the jersey
          const isPinned = (c, r) => {
            if (r === 0 && ((c >= 6 && c <= 9) || (c >= 15 && c <= 18))) return true;
            return false;
          };

          const frontIdx = new Int32Array(COLS * ROWS).fill(-1);
          const backIdx = new Int32Array(COLS * ROWS).fill(-1);

          const initPos = [];
          const uvs = [];
          const pinned = [];
          const isBackFlag = [];
          const rowFrac = [];
          const colNorm = [];

          const getCoords = (c, r, side) => {
            // Map col -> x, y, and natural down-forward sleeve drape
            const v = r / (ROWS - 1);
            let x, y, sleeveForwardZ = 0;

            if (c < 6 || c > 18) {
              // True orthogonal hanging short-sleeve cylinder (down ~18 deg + gently forward +z)
              // Zero degenerate/crumpled triangles and zero torso clipping!
              const sideSign = c < 6 ? -1 : 1;
              const slT = c < 6 ? (6 - c) / 6 : (c - 18) / 6; // 0 = armhole seam, 1 = sleeve cuff
              const sv = r / (SLEEVE_ROWS - 1);               // 0 = outer sleeve top, 1 = underarm seam

              // Armhole origin points on torso edge (slT = 0)
              const armholeTopX = 0.44;
              const armholeTopY = -0.35;
              const armholeBotX = 0.44;
              const armholeBotY = -0.70;

              // Cuff endpoints perpendicular to the ~18 deg downward sleeve axis
              const cuffOuterX = 0.655;
              const cuffOuterY = -0.745;
              const cuffInnerX = 0.485;
              const cuffInnerY = -0.805;

              // Smooth shoulder-cap curve along outer sleeve edge (rounds naturally from shoulder)
              const capArc = Math.sin(slT * Math.PI * 0.5);
              const topX = armholeTopX + (cuffOuterX - armholeTopX) * (0.28 * capArc + 0.72 * slT);
              const topY = armholeTopY + (cuffOuterY - armholeTopY) * Math.pow(slT, 1.12);

              const botX = armholeBotX + (cuffInnerX - armholeBotX) * slT;
              const botY = armholeBotY + (cuffInnerY - armholeBotY) * slT;

              // Bilinear interpolation across clean orthogonal cross-section
              x = sideSign * (topX + (botX - topX) * sv);
              y = topY + (botY - topY) * sv;

              // Gentle natural forward drape (+z) toward the cuff
              sleeveForwardZ = Math.pow(slT, 1.15) * 0.075;
            } else {
              // Torso: x from -0.44 to +0.44, subtle tailored relaxation to ±0.458 at hem
              const u = (c - 6) / 12;
              const hemFlare = 1 + Math.pow(v, 1.8) * 0.04;
              x = (-0.44 + u * 0.88) * hemFlare;

              const absX = Math.abs(x);
              // Smooth anatomical collar-to-shoulder profile (zero pointy collar spikes)
              const shoulderSlope = Math.pow(Math.max(0, (absX - 0.15) / 0.29), 1.35) * 0.125;
              const neckNorm = Math.min(1, absX / 0.205);
              const neckCurve = Math.pow(Math.cos(neckNorm * Math.PI * 0.5), 1.5);
              const scoop = (side === 0 ? 0.145 : 0.032) * neckCurve;
              const topY = -0.228 - shoulderSlope - scoop;
              const targetBottomY = -1.64;
              y = topY + v * (targetBottomY - topY);
            }

            // Z thickness (front +z, back -z, seam = 0) + forward sleeve drape + organic fold seed
            let z = sleeveForwardZ;
            if (!isSeam(c, r)) {
              const dir = side === 0 ? 1 : -1;
              const isSleeve = (c < 6 || c > 18);
              const edgeFade = isSleeve
                ? Math.sin((r / (SLEEVE_ROWS - 1)) * Math.PI)
                : Math.sin(((c - 6) / 12) * Math.PI);
              // Smoothly taper neck corner vertices (r===0, c===9 or c===15) so zero pointy horns appear
              const neckCornerFade = (r === 0 && (c === 9 || c === 15)) ? 0.15 : 1.0;
              const baseThick = isSleeve
                ? 0.064
                : (0.052 + 0.036 * Math.sin(v * Math.PI * 0.85));
              const hemTaper = 1.0 - Math.max(0, (v - 0.82) / 0.18) * 0.45;
              const organicBias = isSleeve
                ? (Math.sin(y * 14.0 + seed * 2.1) * 0.008)
                : (Math.sin(x * 9.5 + seed * 2.3) * 0.036 * Math.pow(v, 0.85) * hemTaper
                  + Math.cos(x * 15.0 - seed * 1.7) * 0.016 * Math.pow(v, 1.0) * hemTaper);
              z += dir * (0.018 + baseThick * Math.pow(Math.max(0.10, edgeFade), 0.55)) * neckCornerFade + organicBias;
            }

            return [x, y, z];
          };

          const addParticle = (c, r, side) => {
            const idx = initPos.length / 3;
            const [x, y, z] = getCoords(c, r, side);
            initPos.push(x, y, z);
            // Tailored front-photo UV projection: torso maps cleanly to center [0.21..0.79],
            // sleeves map to outer photo sleeve regions so crests, sponsors & stripes align cleanly!
            let uTex, vTex;
            if (c >= 6 && c <= 18) {
              const tu = (c - 6) / 12; // 0..1 across torso
              uTex = 0.22 + tu * 0.56;
              const normY = Math.max(0, Math.min(1, (y - (-1.64)) / ((-0.228) - (-1.64))));
              vTex = 0.045 + normY * 0.935;
            } else {
              const isLeft = c < 6;
              const slT = isLeft ? (6 - c) / 6 : (c - 18) / 6; // 0 = armhole, 1 = cuff
              const sv = r / (SLEEVE_ROWS - 1);               // 0 = outer top, 1 = underarm
              // Follow the natural sleeve strip in straight-on hanging jersey photos
              uTex = isLeft
                ? (0.22 - slT * 0.18 + sv * 0.045)
                : (0.78 + slT * 0.18 - sv * 0.045);
              vTex = 0.91 - slT * 0.24 - sv * 0.16;
            }
            uvs.push(Math.max(0.005, Math.min(0.995, uTex)), Math.max(0.005, Math.min(0.995, vTex)));
            pinned.push(isPinned(c, r) ? 1 : 0);
            isBackFlag.push(side === 1 ? 1 : 0);
            rowFrac.push(r / (ROWS - 1));
            colNorm.push((c - 12) / 12);
            return idx;
          };

          for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
              if (!isActive(c, r)) continue;
              const fId = addParticle(c, r, 0);
              frontIdx[r * COLS + c] = fId;
              if (isSeam(c, r)) {
                backIdx[r * COLS + c] = fId;
              } else {
                backIdx[r * COLS + c] = addParticle(c, r, 1);
              }
            }
          }

          this.count = initPos.length / 3;
          this.pos = new Float32Array(initPos);
          this.prev = new Float32Array(initPos);
          this.pinPos = new Float32Array(initPos);
          this.pinned = new Uint8Array(pinned);
          this.isBack = new Uint8Array(isBackFlag);
          this.rowFrac = new Float32Array(rowFrac);
          this.colNorm = new Float32Array(colNorm);

          // Build separate front & back triangle index ranges for 2-material rendering
          // Group 0 = Front panel (receives uploaded jersey photo texture)
          // Group 1 = Back panel (clean matching base fabric color, no backwards sponsor)
          const frontTris = [];
          const backTris = [];
          for (let r = 0; r < ROWS - 1; r++) {
            for (let c = 0; c < COLS - 1; c++) {
              const f00 = frontIdx[r * COLS + c];
              const f10 = frontIdx[r * COLS + (c + 1)];
              const f01 = frontIdx[(r + 1) * COLS + c];
              const f11 = frontIdx[(r + 1) * COLS + (c + 1)];
              if (f00 >= 0 && f10 >= 0 && f01 >= 0 && f11 >= 0) {
                frontTris.push(f00, f01, f10, f10, f01, f11);
              }
              const b00 = backIdx[r * COLS + c];
              const b10 = backIdx[r * COLS + (c + 1)];
              const b01 = backIdx[(r + 1) * COLS + c];
              const b11 = backIdx[(r + 1) * COLS + (c + 1)];
              if (b00 >= 0 && b10 >= 0 && b01 >= 0 && b11 >= 0) {
                backTris.push(b00, b10, b01, b10, b11, b01);
              }
            }
          }
          const triIndices = frontTris.concat(backTris);
          const frontTriCount = frontTris.length;
          const backTriCount = backTris.length;

          // Build distance constraints: structural, shear, bending, and front-back pillowing
          const cA = [];
          const cB = [];
          const cRest = [];
          const cStiff = [];
          const seen = new Set();

          const addConstraint = (a, b, stiff, restScale = 1.0) => {
            if (a < 0 || b < 0 || a === b) return;
            const lo = a < b ? a : b;
            const hi = a < b ? b : a;
            const key = (lo << 14) | hi;
            if (seen.has(key)) return;
            seen.add(key);
            const dx = initPos[a * 3] - initPos[b * 3];
            const dy = initPos[a * 3 + 1] - initPos[b * 3 + 1];
            const dz = initPos[a * 3 + 2] - initPos[b * 3 + 2];
            const dist = Math.hypot(dx, dy, dz) * restScale;
            if (dist < 1e-5) return;
            cA.push(a);
            cB.push(b);
            cRest.push(dist);
            cStiff.push(stiff);
          };

          const addPanelConstraints = (grid) => {
            for (let r = 0; r < ROWS; r++) {
              for (let c = 0; c < COLS; c++) {
                const i = grid[r * COLS + c];
                if (i < 0) continue;
                // Structural horizontal (very slight gather 0.975 on mid-lower torso for rich natural vertical drape!)
                const gather = (c >= 6 && c < 18 && r > 2) ? 0.945 : 1.0;
                if (c + 1 < COLS) addConstraint(i, grid[r * COLS + (c + 1)], 0.92, gather);
                // Structural vertical (keeps jersey length accurate under gravity)
                if (r + 1 < ROWS) addConstraint(i, grid[(r + 1) * COLS + c], 0.96, 1.0);
                // Shear diagonal (prevents cloth collapse while allowing silky creases)
                if (c + 1 < COLS && r + 1 < ROWS) {
                  addConstraint(i, grid[(r + 1) * COLS + (c + 1)], 0.52, 1.0);
                }
                if (c - 1 >= 0 && r + 1 < ROWS) {
                  addConstraint(i, grid[(r + 1) * COLS + (c - 1)], 0.52, 1.0);
                }
                // Bending constraints (2-step) — soft fabric drape, NOT stiff cardboard!
                const bendStiffX = (c < 6 || c > 18) ? 0.18 : 0.08;
                if (c + 2 < COLS) addConstraint(i, grid[r * COLS + (c + 2)], bendStiffX, 1.0);
                if (r + 2 < ROWS) addConstraint(i, grid[(r + 2) * COLS + c], 0.12, 1.0);
              }
            }
          };

          addPanelConstraints(frontIdx);
          addPanelConstraints(backIdx);

          // Front-to-back soft thickness springs (keeps front & back from clipping through each other)
          this.pairF = [];
          this.pairB = [];
          this.pairMinDist = [];
          for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
              const f = frontIdx[r * COLS + c];
              const b = backIdx[r * COLS + c];
              if (f >= 0 && b >= 0 && f !== b) {
                addConstraint(f, b, 0.09, 1.0);
                this.pairF.push(f);
                this.pairB.push(b);
                this.pairMinDist.push(0.036);
              }
            }
          }

          this.cCount = cA.length;
          this.cA = new Int32Array(cA);
          this.cB = new Int32Array(cB);
          this.cRest = new Float32Array(cRest);
          this.cStiff = new Float32Array(cStiff);

          // Create Three.js BufferGeometry directly backed by this.pos!
          this.colors = new Float32Array(this.count * 3);
          this.colors.fill(1.0);

          this.geometry = new THREE.BufferGeometry();
          this.posAttr = new THREE.BufferAttribute(this.pos, 3);
          this.posAttr.setUsage(THREE.DynamicDrawUsage);
          this.colAttr = new THREE.BufferAttribute(this.colors, 3);
          this.colAttr.setUsage(THREE.DynamicDrawUsage);

          this.geometry.setAttribute('position', this.posAttr);
          this.geometry.setAttribute('color', this.colAttr);
          this.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
          this.geometry.setIndex(triIndices);
          this.geometry.clearGroups();
          this.geometry.addGroup(0, frontTriCount, 0);
          this.geometry.addGroup(frontTriCount, backTriCount, 1);

          // Pre-warm: settle gravity, sleeve droop & organic vertical pleats before frame 0!
          for (let step = 0; step < 68; step++) {
            this.step(1 / 60, 0, 0, 0, 0, step * 0.016, true, null);
          }
          // Zero out residual velocity so it loads completely composed and serene
          this.prev.set(this.pos);
          this.updateNormalsAndShading();
        }

        step(dt, localAx, localAz, angVelY, angAccY, timeSec, isPrewarm, brush, isMobileSteady) {
          const pos = this.pos;
          const prev = this.prev;
          const pinned = this.pinned;
          const pinPos = this.pinPos;
          const n = this.count;

          // Fixed timestep prevents frame-rate-dependent vertical bouncing/wobble on 30/60/120Hz phones
          const subDt = 1 / 120;
          const dt2 = subDt * subDt;
          const damping = isPrewarm ? 0.90 : (isMobileSteady ? 0.86 : 0.945);
          const gravity = -11.5;

          // Subtle ambient boutique air current (disabled on mobile for rock-steady drape)
          const breezePhase = timeSec * 1.05 + this.seed * 2.1;

          for (let i = 0; i < n; i++) {
            const i3 = i * 3;
            if (pinned[i]) {
              pos[i3] = pinPos[i3];
              pos[i3 + 1] = pinPos[i3 + 1];
              pos[i3 + 2] = pinPos[i3 + 2];
              prev[i3] = pinPos[i3];
              prev[i3 + 1] = pinPos[i3 + 1];
              prev[i3 + 2] = pinPos[i3 + 2];
              continue;
            }

            const x = pos[i3];
            const y = pos[i3 + 1];
            const z = pos[i3 + 2];

            let vx = (x - prev[i3]) * damping;
            let vy = (y - prev[i3 + 1]) * damping;
            let vz = (z - prev[i3 + 2]) * damping;

            // Clamp extreme impulses for rock-solid numerical stability
            const maxV = 0.14;
            if (vx > maxV) vx = maxV; else if (vx < -maxV) vx = -maxV;
            if (vy > maxV) vy = maxV; else if (vy < -maxV) vy = -maxV;
            if (vz > maxV) vz = maxV; else if (vz < -maxV) vz = -maxV;

            prev[i3] = x;
            prev[i3 + 1] = y;
            prev[i3 + 2] = z;

            // Inertial forces from rail sliding + Y-axis swinging/turning!
            // Tangential inertia when turning around Y: a_tang = (-angAccY * z, 0, +angAccY * x)
            // Centrifugal outward billow when spinning fast: a_cent = (angVelY^2 * x, 0, angVelY^2 * z)
            const angV2 = Math.min(18, angVelY * angVelY) * 0.22;
            const rotDragZ = -angVelY * x * 1.35; // air catching the fabric as it turns!
            const rotDragX = angVelY * z * 1.35;

            let fx = localAx + (-angAccY * z) * 0.42 + angV2 * x + rotDragX;
            let fy = gravity;
            let fz = localAz + (angAccY * x) * 0.42 + angV2 * z + rotDragZ;

            // Gentle living air draft on desktop only; completely still on mobile phones
            if (!isPrewarm && !isMobileSteady) {
              const rf = this.rowFrac[i];
              const breeze = Math.sin(breezePhase + x * 3.4 + y * 2.1) * 0.14
                           + Math.cos(breezePhase * 0.65 - x * 2.2) * 0.08;
              fz += breeze * (0.20 + rf * 0.75);
              fx += Math.sin(breezePhase * 0.8 + y * 2.6) * 0.06 * rf;
            }

            // Interactive mouse/touch cloth brush impulse!
            if (brush) {
              const bdx = x - brush.lx;
              const bdy = y - brush.ly;
              const dist2 = bdx * bdx + bdy * bdy;
              if (dist2 < 0.14) {
                const falloff = 1.0 - dist2 / 0.14;
                fx += brush.vx * falloff * 18.0;
                fy += brush.vy * falloff * 10.0;
                fz += brush.vz * falloff * 24.0;
              }
            }

            pos[i3] = x + vx + fx * dt2;
            pos[i3 + 1] = y + vy + fy * dt2;
            pos[i3 + 2] = z + vz + fz * dt2;
          }

          // Constraint relaxation iterations (3 passes for crisp cloth behavior)
          const iters = isPrewarm ? 5 : (isMobileSteady ? 3 : 4);
          const cCount = this.cCount;
          const cA = this.cA;
          const cB = this.cB;
          const cRest = this.cRest;
          const cStiff = this.cStiff;

          for (let it = 0; it < iters; it++) {
            for (let k = 0; k < cCount; k++) {
              const a = cA[k];
              const b = cB[k];
              const a3 = a * 3;
              const b3 = b * 3;
              const dx = pos[b3] - pos[a3];
              const dy = pos[b3 + 1] - pos[a3 + 1];
              const dz = pos[b3 + 2] - pos[a3 + 2];
              const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-6;
              const diff = ((dist - cRest[k]) / dist) * cStiff[k];

              const pinA = pinned[a];
              const pinB = pinned[b];
              if (pinA && pinB) continue;
              if (pinA) {
                pos[b3] -= dx * diff;
                pos[b3 + 1] -= dy * diff;
                pos[b3 + 2] -= dz * diff;
              } else if (pinB) {
                pos[a3] += dx * diff;
                pos[a3 + 1] += dy * diff;
                pos[a3 + 2] += dz * diff;
              } else {
                const h = diff * 0.5;
                pos[a3] += dx * h;
                pos[a3 + 1] += dy * h;
                pos[a3 + 2] += dz * h;
                pos[b3] -= dx * h;
                pos[b3 + 1] -= dy * h;
                pos[b3 + 2] -= dz * h;
              }
            }

            // Prevent front & back cloth layers from inverting through each other
            const pLen = this.pairF.length;
            for (let p = 0; p < pLen; p++) {
              const f = this.pairF[p] * 3;
              const b = this.pairB[p] * 3;
              const sepZ = pos[f + 2] - pos[b + 2];
              const minSep = this.pairMinDist[p];
              if (sepZ < minSep) {
                const push = (minSep - sepZ) * 0.45;
                pos[f + 2] += push;
                pos[b + 2] -= push;
              }
            }
          }
        }

        updateNormalsAndShading() {
          this.posAttr.needsUpdate = true;
          this.geometry.computeVertexNormals();

          const norm = this.geometry.attributes.normal.array;
          const pos = this.pos;
          const col = this.colors;
          const isBack = this.isBack;
          const rowFrac = this.rowFrac;
          const colNorm = this.colNorm;
          const n = this.count;

          for (let i = 0; i < n; i++) {
            const i3 = i * 3;
            const nx = norm[i3];
            const nz = norm[i3 + 2];
            const rf = rowFrac[i];
            const cn = Math.abs(colNorm[i]);

            // Rich live cloth fold crevice shading + dark hollow interior behind crew neck
            const foldCurvature = 0.78 + 0.26 * Math.abs(nz) - 0.13 * Math.abs(nx);
            const underArmAO = (cn > 0.36 && cn < 0.62 && rf > 0.14 && rf < 0.38) ? 0.82 : 1.0;
            const backNeckShadow = (isBack[i] && rf < 0.18 && cn < 0.34)
              ? (0.34 + (rf / 0.18) * 0.66)
              : 1.0;
            const hemAO = 1.0 - rf * 0.06;

            const shade = Math.max(0.28, Math.min(1.06, foldCurvature * underArmAO * backNeckShadow * hemAO));
            col[i3] = shade;
            col[i3 + 1] = shade;
            col[i3 + 2] = shade;
          }
          this.colAttr.needsUpdate = true;
        }
      }

      // Matte black trapezoid hanger + metallic gold hook over the brass rail
      function buildHangerGroup() {
        const hangerGroup = new THREE.Group();

        const blackCol = new THREE.Color('#191B1F').convertSRGBToLinear();
        const blackMat = new THREE.MeshStandardMaterial({
          color: blackCol,
          roughness: 0.72,
          metalness: 0.08
        });

        const goldCol = new THREE.Color('#E2BE62').convertSRGBToLinear();
        const goldMat = new THREE.MeshStandardMaterial({
          color: goldCol,
          roughness: 0.26,
          metalness: 0.88
        });

        // Gold hook curving neatly over the brass rail at y = 0
        const hookCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, -0.188, 0),
          new THREE.Vector3(0, -0.095, 0),
          new THREE.Vector3(0, -0.025, 0.015),
          new THREE.Vector3(0, 0.028, 0.030),
          new THREE.Vector3(0, 0.050, 0.0),
          new THREE.Vector3(0, 0.025, -0.032),
          new THREE.Vector3(0, -0.020, -0.028)
        ]);
        const hookGeom = new THREE.TubeGeometry(hookCurve, 30, 0.012, 10, false);
        hangerGroup.add(new THREE.Mesh(hookGeom, goldMat));

        const nutGeom = new THREE.CylinderGeometry(0.018, 0.022, 0.024, 12);
        const nutMesh = new THREE.Mesh(nutGeom, goldMat);
        nutMesh.position.set(0, -0.188, 0);
        hangerGroup.add(nutMesh);

        // Matte black trapezoid hanger sized to sit neatly inside the cloth shoulders
        const shape = new THREE.Shape();
        shape.moveTo(0, -0.188);
        shape.lineTo(0.35, -0.360);
        shape.lineTo(0.33, -0.392);
        shape.lineTo(0, -0.244);
        shape.lineTo(-0.33, -0.392);
        shape.lineTo(-0.35, -0.360);
        shape.closePath();

        const hangerGeom = new THREE.ExtrudeGeometry(shape, {
          depth: 0.015,
          bevelEnabled: true,
          bevelThickness: 0.005,
          bevelSize: 0.004,
          bevelSegments: 2
        });
        hangerGeom.translate(0, 0, -0.0075);
        hangerGroup.add(new THREE.Mesh(hangerGeom, blackMat));

        const barGeom = new THREE.BoxGeometry(0.50, 0.016, 0.012);
        const barMesh = new THREE.Mesh(barGeom, blackMat);
        barMesh.position.set(0, -0.362, 0);
        hangerGroup.add(barMesh);

        return hangerGroup;
      }

      function createJerseySlot(index) {
        const root = new THREE.Group();
        const seed = index * 1.43 + 0.7;
        const initColor = new THREE.Color('#B8131E').convertSRGBToLinear();

        const frontMat = createRealisticJerseyMaterial(initColor, false);
        const backMat = createRealisticJerseyMaterial(initColor, true);

        const clothSim = new ClothJerseySim(seed);
        const clothMesh = new THREE.Mesh(clothSim.geometry, [frontMat, backMat]);
        clothMesh.userData.slotIndex = index;
        const hangerGroup = buildHangerGroup();

        const shirtGroup = new THREE.Group();
        shirtGroup.add(clothMesh, hangerGroup);
        root.add(shirtGroup);

        const shadowMat = new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          opacity: 0.56,
          depthWrite: false
        });
        const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.34), shadowMat);
        shadowPlane.position.set(0, -1.78, -0.22);
        root.add(shadowPlane);

        return {
          index,
          root,
          shirtGroup,
          clothSim,
          fabricMat: frontMat,
          backMat,
          hasPhotoTexture: false,
          baseLinearColor: initColor.clone(),
          shadowPlane,
          shadowMat,
          curX: 0,
          curY: 0,
          curZ: 0,
          curRotY: 0,
          curScale: 1,
          prevX: 0,
          prevVx: 0,
          prevRotY: 0,
          prevAngVelY: 0,
          targetX: 0,
          targetY: 0,
          targetZ: 0,
          targetRotY: 0,
          targetScale: 1
        };
      }

      function initThree() {
        renderer = new THREE.WebGLRenderer({
          canvas: canvasEl,
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance'
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, (window.innerWidth <= 820 ? 1.5 : 1.75)));
        renderer.outputEncoding = THREE.sRGBEncoding;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.04;

        scene = new THREE.Scene();

        camera = new THREE.PerspectiveCamera(25, 16 / 9, 0.1, 50);
        camera.position.set(0, 0, 6.6);

        raycaster = new THREE.Raycaster();

        hemiLight = new THREE.HemisphereLight(0xFFFBF0, 0x1D212B, 0.45);
        scene.add(hemiLight);

        keyLight = new THREE.DirectionalLight(0xFFF6E8, 1.45);
        keyLight.position.set(-3.8, 3.2, 4.4);
        scene.add(keyLight);

        fillLight = new THREE.DirectionalLight(0xDCE8FF, 0.42);
        fillLight.position.set(4.2, 0.8, 3.2);
        scene.add(fillLight);

        rimLight = new THREE.DirectionalLight(0xFFF0D0, 0.58);
        rimLight.position.set(0.6, 2.8, -4.5);
        scene.add(rimLight);

        studioEnvTex = createStudioEnvMap(renderer);
        if (studioEnvTex) {
          scene.environment = studioEnvTex;
        }
        const microPack = createFabricMicroTextures();
        fabricMicroNormalTex = microPack.normalTex;
        fabricMicroDetailTex = microPack.detailTex;
        const garmPack = createGarmentStructuralTextures();
        garmentNormalTex = garmPack.normalTex;
        garmentDetailTex = garmPack.detailTex;
        defaultPhotoDetailTex = createDefaultPhotoDetailTexture();
        shadowTex = createSoftShadowTexture();

        const maxSlots = Math.max(...RACKS.map(r => r.teams.length));
        for (let i = 0; i < maxSlots; i++) {
          const slot = createJerseySlot(i);
          jerseySlots.push(slot);
          scene.add(slot.root);
        }

        resizeThree();
        applyRackColors();
        computeTargets(true);
        renderLoop();
      }

      const bottomControlsEl = document.querySelector('.bottom-controls');
      const brassRailWrapEl = document.querySelector('.brass-rail-wrap');
      const swingTagPanelEl = document.querySelector('.swing-tag-panel');

      function isPortraitMobileLayout(w, h) {
        if (typeof window !== 'undefined' && window.matchMedia) {
          return window.matchMedia('(max-width: 820px) and (orientation: portrait), (max-width: 540px)').matches;
        }
        return (w <= 820 && h >= w) || w <= 540;
      }

      function getActiveCanvasHost() {
        const mbpSlot = document.getElementById('mbpCanvasSlot');
        if (document.body.classList.contains('mob-buy-open') && mbpSlot && canvasEl && canvasEl.parentElement === mbpSlot) {
          return document.getElementById('mbpHero') || mbpSlot;
        }
        return railScene;
      }

      let cachedSceneMetrics = null;
      function getSceneMetrics() {
        const rect = getActiveCanvasHost().getBoundingClientRect();
        const w = Math.max(1, rect.width);
        const h = Math.max(1, rect.height);
        const aspect = w / h;
        const fovRad = THREE.MathUtils.degToRad(camera.fov);
        const refZ = 6.6;
        const visH = 2 * refZ * Math.tan(fovRad / 2);
        const visW = visH * aspect;
        const isPortraitMobile = isPortraitMobileLayout(w, h);
        const isLandscapePhone = h <= 520 && w > h;
        const isPhone = isPortraitMobile;

        // Read actual brass rail position so the hook aligns on every phone aspect ratio
        const railTopPx = brassRailWrapEl ? brassRailWrapEl.offsetTop : h * (isPortraitMobile ? 0.08 : 0.11);
        const railTopFrac = Math.max(0.04, Math.min(0.16, railTopPx / h));
        const railY = (0.5 - railTopFrac) * visH;

        const baseScale = (0.765 * visH) / 1.78;
        const widthFit = Math.min(1.0, visW / 6.45);
        let scale;
        if (isPortraitMobile) {
          // Measure actual bottom controls height so rail jersey never clips on short phones or leaves gaps on tall phones
          const ctrlH = bottomControlsEl ? bottomControlsEl.getBoundingClientRect().height : h * 0.22;
          const availPx = Math.max(h * 0.34, h - railTopPx - ctrlH - Math.max(8, h * 0.018));
          const availFrac = availPx / h;
          const scaleByH = (availFrac * 0.96 * visH) / 1.78;
          const scaleByW = (visW * 0.72) / 1.04;
          scale = Math.min(scaleByH, scaleByW);
        } else if (isLandscapePhone) {
          const scaleByH = (0.66 * visH) / 1.78;
          const scaleByW = (visW * 0.42) / 1.04;
          scale = Math.min(scaleByH, scaleByW);
        } else {
          scale = baseScale * Math.max(0.48, widthFit);
        }
        cachedSceneMetrics = { w, h, aspect, visH, visW, railY, scale, isPhone, isPortraitMobile, isLandscapePhone };
        return cachedSceneMetrics;
      }

      function updateGiantWordSize() {
        const word = giantWordEl.textContent || '';
        const wordLen = word.length;
        const rect = railScene.getBoundingClientRect();
        const w = Math.max(1, rect.width || window.innerWidth);
        const h = Math.max(1, rect.height || window.innerHeight);
        if (isPortraitMobileLayout(w, h)) {
          const fitPx = Math.round(h * Math.min(0.30, Math.max(0.145, 1.56 / Math.max(5, wordLen))));
          // Also cap font size against viewport width so vertical letters never clip horizontally on 320-360px phones
          const maxWidthPx = Math.round(w * 0.56);
          giantWordEl.style.fontSize = Math.min(fitPx, maxWidthPx) + 'px';
        } else {
          const fitVw = Math.min(30.5, Math.max(15.5, Math.round((168 / Math.max(5, wordLen)) * 10) / 10));
          giantWordEl.style.fontSize = fitVw + 'vw';
        }
      }

      function resizeThree() {
        const rect = getActiveCanvasHost().getBoundingClientRect();
        const w = Math.max(1, Math.floor(rect.width));
        const h = Math.max(1, Math.floor(rect.height));
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, (window.innerWidth <= 820 ? 1.5 : 1.75)));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        computeTargets(false);
        updateGiantWordSize();
      }

      const loadedJerseyTextures = {};
      const loadedBackTextures = {};
      function loadCachedTex(cache, dict, key, priority) {
        if (!key || !dict[key]) return null;
        if (cache[key]) return cache[key];
        const img = new Image();
        const tex = new THREE.Texture(img);
        tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        const entry = { map: tex, detail: defaultPhotoDetailTex, ready: false };
        img.onload = () => {
          tex.needsUpdate = true;
          (window.requestIdleCallback || function(cb){ setTimeout(cb, 50); })(function(){ entry.detail = generatePhotoDetailTexture(img); jerseySlots.forEach((slot)=>{ if(slot.fabricMat.map===tex && slot.fabricMat.userData.jerseyUniforms) slot.fabricMat.userData.jerseyUniforms.uPhotoDetailMap.value=entry.detail; if(slot.backMat.map===tex && slot.backMat.userData.jerseyUniforms) slot.backMat.userData.jerseyUniforms.uPhotoDetailMap.value=entry.detail; }); }, { timeout: 800 });
          entry.ready = true;
          // Refresh any slots currently displaying this texture so embossed relief binds immediately
          jerseySlots.forEach((slot) => {
            if (slot.fabricMat.map === tex && slot.fabricMat.userData.jerseyUniforms) {
              slot.fabricMat.userData.jerseyUniforms.uPhotoDetailMap.value = entry.detail;
            }
            if (slot.backMat.map === tex && slot.backMat.userData.jerseyUniforms) {
              slot.backMat.userData.jerseyUniforms.uPhotoDetailMap.value = entry.detail;
            }
          });
        };
        img.decoding = 'async';
        if ('fetchPriority' in img) img.fetchPriority = priority || 'auto';
        img.src = dict[key];
        cache[key] = entry;
        return entry;
      }

      const WHITE_LINEAR = new THREE.Color(0xFFFFFF);


      function applyRackColors() {
        const rack = getRack();
        jerseySlots.forEach((slot, idx) => {
          slot.root.visible = idx < rack.teams.length;
        });
        const order = rack.teams.map((_, i) => i).sort((a, b) => (a === state.teamIndex ? -1 : b === state.teamIndex ? 1 : a - b));
        order.forEach((idx, pos) => {
          const team = rack.teams[idx];
          const alreadyCached = team.textureKey && loadedJerseyTextures[team.textureKey];
          const isMobileStagger = window.innerWidth <= 820 && !window.__pjStaggerDone;
          if (pos > 0 && !alreadyCached && !state.detailOpen && isMobileStagger) {
            if (jerseySlots[idx]) jerseySlots[idx].root.visible = false;
            setTimeout(() => { window.__pjStaggerDone = true; if (getRack() === rack) { if (jerseySlots[idx]) jerseySlots[idx].root.visible = true; applyOneTeam(team, idx); } }, pos * 150);
            return;
          }
          applyOneTeam(team, idx);
        });
        function applyOneTeam(team, idx) {
          const slot = jerseySlots[idx];
          if (!slot) return;
          const isKitOverride = (idx === state.teamIndex && state.detailOpen && state.selectedKitIndex > 0 && team.kits[state.selectedKitIndex]);
          const activeHex = isKitOverride
            ? team.kits[state.selectedKitIndex].color
            : team.jerseyColor;
          setLinearColor(slot.baseLinearColor, activeHex);

          const frontEntry = (!isKitOverride && team.textureKey) ? loadCachedTex(loadedJerseyTextures, JERSEY_TEXTURES, team.textureKey, idx === state.teamIndex ? 'high' : 'low') : null;
          const backEntry = (!isKitOverride && team.textureKey && (state.detailOpen || loadedBackTextures[team.textureKey])) ? loadCachedTex(loadedBackTextures, JERSEY_BACK_TEXTURES, team.textureKey, 'low') : null;

          const fUni = slot.fabricMat.userData.jerseyUniforms;
          if (frontEntry) {
            slot.hasPhotoTexture = true;
            slot.fabricMat.map = frontEntry.map;
            slot.fabricMat.color.copy(WHITE_LINEAR);
            if (fUni) {
              fUni.uPhotoDetailMap.value = frontEntry.detail || defaultPhotoDetailTex;
              fUni.uHasPhoto.value = 1.0;
            }
          } else {
            slot.hasPhotoTexture = false;
            slot.fabricMat.map = null;
            slot.fabricMat.color.copy(slot.baseLinearColor);
            if (fUni) {
              fUni.uPhotoDetailMap.value = defaultPhotoDetailTex;
              fUni.uHasPhoto.value = 0.0;
            }
          }
          slot.fabricMat.needsUpdate = true;

          const bUni = slot.backMat.userData.jerseyUniforms;
          if (backEntry) {
            slot.hasBackPhotoTexture = true;
            slot.backMat.map = backEntry.map;
            slot.backMat.color.copy(WHITE_LINEAR);
            if (bUni) {
              bUni.uPhotoDetailMap.value = backEntry.detail || defaultPhotoDetailTex;
              bUni.uHasPhoto.value = 1.0;
            }
          } else {
            slot.hasBackPhotoTexture = false;
            slot.backMat.map = null;
            slot.backMat.color.copy(slot.baseLinearColor);
            if (bUni) {
              bUni.uPhotoDetailMap.value = defaultPhotoDetailTex;
              bUni.uHasPhoto.value = 0.0;
            }
          }
          slot.backMat.needsUpdate = true;
        }
      }

      function computeTargets(immediate = false) {
        const m = getSceneMetrics();
        const sel = state.teamIndex;

        if (state.detailOpen) {
          if (m.isPortraitMobile && document.body.classList.contains('mob-buy-open')) {
            // Mobile editorial buying page: center 3D jersey full-size inside #mbpHero
            targetCamZ = 6.2;
            targetCamY = 0;
            const visHd = m.visH * ((targetCamZ - 0.18) / 6.6);
            const visWd = visHd * m.aspect;
            const scaleByH = (0.84 * visHd) / 1.72;
            const scaleByW = (0.80 * visWd) / 1.08;
            const detailScale = Math.min(scaleByH, scaleByW);
            jerseySlots.forEach((slot, i) => {
              if (i === sel) {
                slot.targetX = 0;
                slot.targetY = 0.80 * detailScale;
                slot.targetZ = 0.18;
                slot.targetRotY = state.detailRotY;
                slot.targetScale = detailScale;
              } else {
                const dir = i < sel ? -1 : 1;
                slot.targetX = dir * (m.visW * 1.4 + Math.abs(i - sel) * 0.9);
                slot.targetY = m.railY;
                slot.targetZ = -1.2;
                slot.targetRotY = dir * -1.25;
                slot.targetScale = m.scale * 0.82;
              }
            });
          } else if (m.isPortraitMobile) {
            // Measure actual bottom sheet height so both 3D jersey and 2D stage sit dead-center above it
            const wrapEl = document.getElementById('swingTagWrap');
            const sheetH = wrapEl ? wrapEl.getBoundingClientRect().height : (swingTagPanelEl ? swingTagPanelEl.getBoundingClientRect().height + 36 : m.h * 0.50);
            railScene.style.setProperty('--mob-sheet-h', Math.round(sheetH) + 'px');
            const openH = Math.max(m.h * 0.30, m.h - sheetH);
            const padY = Math.max(10, openH * 0.055);
            const availH = Math.max(m.h * 0.28, openH - padY * 2);
            const availHFrac = availH / m.h;
            if (previewRailEl && previewRailEl.classList.contains('has-previews')) {
              const maxRailH = Math.max(120, openH - 18);
              const naturalH = previewRailEl.scrollHeight || 220;
              const s = Math.min(1, maxRailH / Math.max(1, naturalH));
              previewRailEl.style.setProperty('--preview-rail-scale', s.toFixed(3));
            }
            const centerYFrac = (openH * 0.5) / m.h;

            targetCamZ = 6.5;
            targetCamY = 0;
            const visHd = m.visH * ((targetCamZ - 0.18) / 6.6);
            const visWd = visHd * m.aspect;
            const scaleByH = (availHFrac * 0.92 * visHd) / 1.72;
            const scaleByW = (0.74 * visWd) / 1.08;
            const detailScale = Math.min(scaleByH, scaleByW);
            const ndcY = 1 - 2 * centerYFrac;

            // Always horizontally dead-center (x = 0) on portrait mobile, matching symmetric .detail-photo-stage
            const mobTargetX = 0;
            jerseySlots.forEach((slot, i) => {
              if (i === sel) {
                slot.targetX = mobTargetX;
                slot.targetY = ndcY * (visHd * 0.5) + 0.80 * detailScale;
                slot.targetZ = 0.18;
                slot.targetRotY = state.detailRotY;
                slot.targetScale = detailScale;
              } else {
                const dir = i < sel ? -1 : 1;
                slot.targetX = dir * (m.visW * 0.95 + Math.abs(i - sel) * 0.85);
                slot.targetY = m.railY;
                slot.targetZ = -1.2;
                slot.targetRotY = dir * -1.25;
                slot.targetScale = m.scale * 0.82;
              }
            });
          } else {
            // Desktop & Landscape phone: align 3D jersey dead-center in the open stage area
            targetCamZ = m.isLandscapePhone ? 5.8 : 5.38;
            targetCamY = m.isLandscapePhone ? -0.10 : -0.16;
            const visWdDesktop = m.visW * ((targetCamZ - 0.18) / 6.6);
            let desktopTargetX = m.isLandscapePhone ? -visWdDesktop * 0.22 : -visWdDesktop * 0.16;
            const stageElDesk = document.getElementById('detailPhotoStage');
            if (m.isLandscapePhone) {
              const wrapEl = document.getElementById('swingTagWrap');
              const sRect = railScene.getBoundingClientRect();
              const wRect = wrapEl ? wrapEl.getBoundingClientRect() : null;
              if (sRect.width > 0 && wRect && wRect.width > 40) {
                const openW = Math.max(80, sRect.width - wRect.width - 10);
                const cFrac = (openW * 0.5) / sRect.width;
                desktopTargetX = (cFrac * 2 - 1) * (visWdDesktop * 0.5);
              }
            } else if (stageElDesk) {
              const sRect = railScene.getBoundingClientRect();
              const pRect = stageElDesk.getBoundingClientRect();
              if (sRect.width > 0 && pRect.width > 40) {
                const cFrac = ((pRect.left + pRect.width * 0.5) - sRect.left) / sRect.width;
                desktopTargetX = (cFrac * 2 - 1) * (visWdDesktop * 0.5);
              }
            }
            jerseySlots.forEach((slot, i) => {
              if (i === sel) {
                slot.targetX = desktopTargetX;
                slot.targetY = m.railY * 0.96;
                slot.targetZ = 0.18;
                slot.targetRotY = state.detailRotY;
                slot.targetScale = m.scale * (m.isLandscapePhone ? 1.15 : 0.96);
              } else {
              const dir = i < sel ? -1 : 1;
              slot.targetX = dir * (m.visW * 0.95 + Math.abs(i - sel) * 0.85);
              slot.targetY = m.railY;
              slot.targetZ = -1.2;
                slot.targetRotY = dir * -1.25;
                slot.targetScale = m.scale * 0.82;
              }
            });
          }
        } else {
          targetCamZ = 6.6;
          targetCamY = 0;
          // Cleanly separated hanging jerseys with zero overlap between sleeves or bodies
          const gapAdjacent = 1.08 * m.scale;
          const gapProfile = 0.74 * m.scale;

          const count = Math.max(1, getRack().teams.length);
          const rawX = [0];
          for (let i = 1; i < jerseySlots.length; i++) {
            const step = (i === sel || i - 1 === sel) ? gapAdjacent : gapProfile;
            rawX.push(rawX[i - 1] + step);
          }
          const midX = (count > 6 || m.isPhone) ? rawX[Math.min(sel, count - 1)] : (rawX[0] + rawX[count - 1]) * 0.5;

          jerseySlots.forEach((slot, i) => {
            const isSel = (i === sel);
            const rel = i - sel;
            slot.targetX = rawX[i] - midX;
            const targetZ = isSel ? 0.20 : -0.04 - Math.abs(rel) * 0.02;
            const perspRatio = (6.6 - targetZ) / 6.6;
            slot.targetY = m.railY * perspRatio;
            slot.targetZ = targetZ;
            slot.targetRotY = isSel ? 0 : (rel < 0 ? 1.22 : -1.22);
            slot.targetScale = isSel ? m.scale * perspRatio : m.scale * 0.94 * perspRatio;
          });
        }

        if (immediate) {
          jerseySlots.forEach(slot => {
            slot.curX = slot.targetX;
            slot.curY = slot.targetY;
            slot.curZ = slot.targetZ;
            slot.curRotY = slot.targetRotY;
            slot.curScale = slot.targetScale;
            slot.prevX = slot.curX;
            slot.prevRotY = slot.curRotY;
            slot.prevVx = 0;
            slot.prevAngVelY = 0;
            syncSlotTransform(slot);
          });
        }
      }

      function syncSlotTransform(slot) {
        slot.root.position.set(slot.curX, slot.curY, slot.curZ);
        slot.root.scale.setScalar(slot.curScale);
        slot.shirtGroup.rotation.y = slot.curRotY;

        const frontFactor = Math.abs(Math.cos(slot.curRotY));
        const depthDim = state.detailOpen ? 1.0 : (0.86 + 0.14 * frontFactor);
        if (slot.hasPhotoTexture) {
          slot.fabricMat.color.copy(WHITE_LINEAR).multiplyScalar(depthDim);
        } else {
          slot.fabricMat.color.copy(slot.baseLinearColor).multiplyScalar(depthDim);
        }
        if (slot.hasBackPhotoTexture) {
          slot.backMat.color.copy(WHITE_LINEAR).multiplyScalar(depthDim);
        } else {
          slot.backMat.color.copy(slot.baseLinearColor).multiplyScalar(depthDim);
        }

        slot.shadowPlane.scale.set(0.42 + 0.64 * frontFactor, 0.82 + 0.22 * frontFactor, 1);
        slot.shadowMat.opacity = 0.24 + 0.34 * frontFactor;
      }

      let heroStageVisible = true;
      if (typeof IntersectionObserver !== 'undefined' && heroStage) {
        const heroObs = new IntersectionObserver((entries) => {
          heroStageVisible = entries.some(e => e.isIntersecting);
        }, { threshold: 0.01 });
        heroObs.observe(heroStage);
      }

      let lastTime = performance.now();
      function renderLoop(now = performance.now()) {
        requestAnimationFrame(renderLoop);
        const dt = Math.min(0.033, Math.max(0.004, (now - lastTime) / 1000));
        lastTime = now;

        // Pause WebGL + cloth physics when tab is hidden, scrolled below hero, or showing a 2D photo
        const mobBuyOpen = document.body.classList.contains('mob-buy-open');
        const mobPhotoActive = mobBuyOpen && document.getElementById('mbpPhotoLayer')?.classList.contains('active');
        if (document.hidden || railScene.classList.contains('photo-mode') || mobPhotoActive || (document.querySelector('.pj-modal-backdrop.open') || document.querySelector('.modal-backdrop.open')) || (!heroStageVisible && !mobBuyOpen)) {
          return;
        }

        const timeSec = now * 0.001;
        const lerpRate = 1 - Math.exp(-8.6 * dt);
        const camLerp = 1 - Math.exp(-6.8 * dt);
        curCamZ += (targetCamZ - curCamZ) * camLerp;
        curCamY += (targetCamY - curCamY) * camLerp;
        camera.position.set(0, curCamY, curCamZ);
        camera.lookAt(0, curCamY * 0.5, 0);

        // Smoothly shift lighting between bright rail gallery and dramatic studio spotlight
        const targetKey = state.detailOpen ? 1.52 : 1.38;
        const targetHemi = state.detailOpen ? 0.34 : 0.46;
        const targetRim = state.detailOpen ? 0.82 : 0.55;
        keyLight.intensity += (targetKey - keyLight.intensity) * camLerp;
        hemiLight.intensity += (targetHemi - hemiLight.intensity) * camLerp;
        rimLight.intensity += (targetRim - rimLight.intensity) * camLerp;
        const m = cachedSceneMetrics || getSceneMetrics();

        // Decay pointer brush velocity smoothly
        state.pointerVelX *= 0.82;
        state.pointerVelY *= 0.82;

        const isMobileSteady = m.isPortraitMobile || m.isLandscapePhone;
        const mobScale = isMobileSteady ? 0.28 : 1.0;

        for (let i = 0; i < jerseySlots.length; i++) {
          const slot = jerseySlots[i];
          const isSelected = (i === state.teamIndex);
          const oldX = slot.curX;
          const oldRotY = slot.curRotY;

          slot.curX += (slot.targetX - slot.curX) * lerpRate;
          slot.curY += (slot.targetY - slot.curY) * lerpRate;
          slot.curZ += (slot.targetZ - slot.curZ) * lerpRate;
          slot.curRotY += (slot.targetRotY - slot.curRotY) * lerpRate;
          slot.curScale += (slot.targetScale - slot.curScale) * lerpRate;

          // Skip heavy cloth simulation for off-screen / non-selected detail jerseys
          const offScreen = Math.abs(slot.curX) > m.visW * (isMobileSteady ? 0.82 : 0.96);
          const skipCloth = (state.detailOpen && !isSelected) || (!isSelected && offScreen);

          if (!skipCloth) {
            const vx = (slot.curX - oldX) / dt;
            const axWorld = Math.max(-28, Math.min(28, (vx - slot.prevVx) / dt));
            slot.prevVx = vx;

            const angVelY = (slot.curRotY - oldRotY) / dt;
            const angAccY = Math.max(-36, Math.min(36, (angVelY - slot.prevAngVelY) / dt));
            slot.prevAngVelY = angVelY;

            const cosR = Math.cos(-slot.curRotY);
            const sinR = Math.sin(-slot.curRotY);
            const localAx = (-axWorld * cosR) * 0.52;
            const localAz = (-axWorld * sinR) * 0.52;

            let brush = null;
            if (isSelected && !isMobileSteady && state.pointerInside && (Math.abs(state.pointerVelX) > 0.002 || Math.abs(state.pointerVelY) > 0.002)) {
              const worldPtrX = state.pointerNDCX * (m.visW * 0.5);
              const worldPtrY = state.pointerNDCY * (m.visH * 0.5);
              const lx = (worldPtrX - slot.curX) / Math.max(0.2, slot.curScale);
              const ly = (worldPtrY - slot.curY) / Math.max(0.2, slot.curScale);
              if (Math.abs(lx) < 0.85 && ly < -0.2 && ly > -1.85) {
                brush = {
                  lx,
                  ly,
                  vx: state.pointerVelX * 1.4,
                  vy: state.pointerVelY * 1.1,
                  vz: -Math.min(1.0, Math.hypot(state.pointerVelX, state.pointerVelY) * 1.6)
                };
              }
            }

            if (isMobileSteady) {
              // Single lightweight substep on mobile for butter-smooth 60fps
              slot.clothSim.step(dt * 0.72, localAx * mobScale, localAz * mobScale, angVelY * mobScale, angAccY * mobScale, timeSec, false, null, true);
            } else {
              slot.clothSim.step(dt * 0.5, localAx, localAz, angVelY, angAccY, timeSec, false, brush, false);
              slot.clothSim.step(dt * 0.5, localAx, localAz, angVelY, angAccY, timeSec + dt * 0.5, false, null, false);
            }
            slot.clothSim.updateNormalsAndShading();
          }

          syncSlotTransform(slot);
        }

        renderer.render(scene, camera);
      }

      


      function hitTestJersey(clientX, clientY) {
        if (!raycaster || !camera) return -1;
        const count = getRack().teams.length;
        const rect = canvasEl.getBoundingClientRect();
        const ndc = new THREE.Vector2(((clientX-rect.left)/rect.width)*2-1, -(((clientY-rect.top)/rect.height)*2-1));
        raycaster.setFromCamera(ndc, camera);
        const meshes=[];
        for(let i=0;i<count && i<jerseySlots.length;i++){ if(jerseySlots[i].root.visible && jerseySlots[i].shirtGroup.children[0]) meshes.push(jerseySlots[i].shirtGroup.children[0]); }
        const hits=raycaster.intersectObjects(meshes,false);
        return (hits.length && typeof hits[0].object.userData.slotIndex==='number') ? hits[0].object.userData.slotIndex : -1;
      }
      function pickJerseyAtPointer(clientX, clientY) {
        const count=getRack().teams.length;
        if(count<=0) return -1; if(count===1) return 0;
        const direct=hitTestJersey(clientX,clientY);
        if(direct>=0 && direct<count) return direct;
        if(!camera) return -1;
        const rect=canvasEl.getBoundingClientRect(); const m=getSceneMetrics();
        const gapProfile=0.74*m.scale, gapAdjacent=1.08*m.scale;
        const half=((count-1)*gapProfile+(gapAdjacent-gapProfile))*0.5+0.52*m.scale;
        const lv=new THREE.Vector3(-half,0,0).project(camera), rv=new THREE.Vector3(half,0,0).project(camera);
        const leftPx=rect.left+(lv.x*0.5+0.5)*rect.width, rightPx=rect.left+(rv.x*0.5+0.5)*rect.width;
        if(clientX<leftPx-24||clientX>rightPx+24) return -1;
        const t=Math.max(0,Math.min(0.9999,(clientX-leftPx)/Math.max(1,rightPx-leftPx)));
        return Math.floor(t*count);
      }
      function slideInOffset(slideDir) {
        const m=getSceneMetrics(); const enterOffset=slideDir*1.18*m.scale;
        jerseySlots.forEach((slot)=>{ slot.curX=slot.targetX+enterOffset; slot.curY=slot.targetY; slot.curZ=slot.targetZ; slot.curRotY=slot.targetRotY+(-slideDir*0.85); slot.curScale=slot.targetScale; slot.prevX=slot.curX; slot.prevRotY=slot.curRotY; slot.prevVx=0; slot.prevAngVelY=0; syncSlotTransform(slot); });
      }

    window.Pereira3D = {
      init: () => {
        try {
          initThree();
        } catch (err) {
          enable2DFallback(err?.message || 'WebGL init error');
        }
      },
      resizeThree: () => {
        try { if (renderer) resizeThree(); } catch (_) {}
      },
      applyRackColors: () => {
        try { if (renderer) applyRackColors(); } catch (_) {}
      },
      computeTargets: (immediate = false) => {
        try { if (renderer) computeTargets(immediate); } catch (_) {}
      },
      hitTestJersey: (x,y) => { try { return hitTestJersey(x,y); } catch(_){ return -1; } },
      pickJerseyAtPointer: (x,y) => { try { return pickJerseyAtPointer(x,y); } catch(_){ return -1; } },
      slideInOffset: (d) => { try { slideInOffset(d); } catch(_){} },
      updateGiantWordSize: () => {
        try { updateGiantWordSize(); } catch (_) {}
      }
    };

    // Boot 3D scene now that deferred scripts have loaded
    window.Pereira3D.init();
  } catch (err) {
    enable2DFallback(err?.message || 'Unexpected 3D error');
  }
})();
