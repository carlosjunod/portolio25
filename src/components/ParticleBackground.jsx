import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';

export default function ParticleBackground() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // ═══════════════════════════════════════════════════════════════
    // SCENE SETUP
    // ═══════════════════════════════════════════════════════════════
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      mount.clientWidth / mount.clientHeight,
      0.1,
      2000
    );
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    // ═══════════════════════════════════════════════════════════════
    // PARAMETERS
    // ═══════════════════════════════════════════════════════════════
    const LAYER_COUNT = 3;
    const PARTICLES_PER_LAYER = [1800, 900, 500]; // far, mid, near — sparse for real space feel
    const LAYER_DEPTHS = [400, 150, 40]; // z-spread per layer
    const LAYER_BASE_Z = [-200, -80, -15]; // base z offset
    const LAYER_SPREAD = [60, 35, 18]; // xy spread
    const LAYER_SIZES = [0.6, 1.0, 1.8]; // point sizes — crisp star points
    const LAYER_SCROLL_RESPONSE = [0.15, 0.5, 1.0]; // parallax multipliers
    const MAX_STREAK_LENGTH = 25; // max trail length at full warp

    // Colors per layer (deep → near) — desaturated deep space palette
    const LAYER_COLORS = [
      [
        new THREE.Color('#14142a'), // very dark navy
        new THREE.Color('#1a1a35'), // dark indigo
        new THREE.Color('#222244'), // muted blue-gray
        new THREE.Color('#2a2a50'), // dim slate
      ],
      [
        new THREE.Color('#2a3a50'), // dark steel blue
        new THREE.Color('#3a5570'), // muted blue
        new THREE.Color('#4a7090'), // cool blue
        new THREE.Color('#5a90b5'), // soft blue
      ],
      [
        new THREE.Color('#c8c0b0'), // warm gray-white
        new THREE.Color('#e0dcd4'), // soft white
        new THREE.Color('#ffffff'), // pure white
        new THREE.Color('#d4e0f0'), // cool white-blue (star color)
      ],
    ];

    // Nebula noise parameters — very subtle
    const NEBULA_PARTICLES = 150;
    const NEBULA_SIZE = 12;

    // ═══════════════════════════════════════════════════════════════
    // SPRITE TEXTURE
    // ═══════════════════════════════════════════════════════════════
    const spriteSize = 64;
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = spriteCanvas.height = spriteSize;
    const spriteCtx = spriteCanvas.getContext('2d');
    const gradient = spriteCtx.createRadialGradient(
      spriteSize / 2, spriteSize / 2, 0,
      spriteSize / 2, spriteSize / 2, spriteSize / 2
    );
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.08, 'rgba(255,255,255,0.9)');
    gradient.addColorStop(0.2, 'rgba(255,255,255,0.2)');
    gradient.addColorStop(0.5, 'rgba(255,255,255,0.03)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    spriteCtx.fillStyle = gradient;
    spriteCtx.fillRect(0, 0, spriteSize, spriteSize);
    const spriteTexture = new THREE.CanvasTexture(spriteCanvas);

    // Streak texture (elongated glow for warp trails)
    const streakCanvas = document.createElement('canvas');
    streakCanvas.width = 256;
    streakCanvas.height = 8;
    const streakCtx = streakCanvas.getContext('2d');
    const streakGrad = streakCtx.createLinearGradient(0, 0, 256, 0);
    streakGrad.addColorStop(0, 'rgba(255,255,255,0)');
    streakGrad.addColorStop(0.3, 'rgba(255,255,255,0.3)');
    streakGrad.addColorStop(0.7, 'rgba(255,255,255,0.8)');
    streakGrad.addColorStop(1, 'rgba(255,255,255,1)');
    streakCtx.fillStyle = streakGrad;
    streakCtx.fillRect(0, 0, 256, 8);
    const streakTexture = new THREE.CanvasTexture(streakCanvas);

    // ═══════════════════════════════════════════════════════════════
    // PARTICLE LAYERS
    // ═══════════════════════════════════════════════════════════════
    const layers = [];
    const layerData = []; // store per-particle metadata

    for (let l = 0; l < LAYER_COUNT; l++) {
      const count = PARTICLES_PER_LAYER[l];
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const sizes = new Float32Array(count);
      const phases = new Float32Array(count); // breathing phase offset
      const origPositions = new Float32Array(count * 3);

      const palette = LAYER_COLORS[l];
      for (let i = 0; i < count; i++) {
        const x = (Math.random() - 0.5) * LAYER_SPREAD[l] * 2;
        const y = (Math.random() - 0.5) * LAYER_SPREAD[l] * 2;
        const z = LAYER_BASE_Z[l] + (Math.random() - 0.5) * LAYER_DEPTHS[l];

        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
        origPositions[i * 3] = x;
        origPositions[i * 3 + 1] = y;
        origPositions[i * 3 + 2] = z;

        // Pick color from layer palette
        const col = palette[Math.floor(Math.random() * palette.length)];
        colors[i * 3] = col.r;
        colors[i * 3 + 1] = col.g;
        colors[i * 3 + 2] = col.b;

        // Power distribution: most stars tiny, few bright ones
        const sizeRand = Math.pow(Math.random(), 2.5);
        sizes[i] = LAYER_SIZES[l] * (0.3 + sizeRand * 1.5);
        phases[i] = Math.random() * Math.PI * 2;
      }

      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

      const material = new THREE.PointsMaterial({
        size: LAYER_SIZES[l],
        map: spriteTexture,
        transparent: true,
        opacity: l === 0 ? 0.15 : l === 1 ? 0.4 : 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
        vertexColors: true,
      });

      const points = new THREE.Points(geometry, material);
      scene.add(points);

      layers.push(points);
      layerData.push({
        geometry,
        material,
        positions,
        origPositions,
        colors,
        sizes,
        phases,
        count,
        velocities: new Float32Array(count * 3).fill(0),
      });
    }

    // ═══════════════════════════════════════════════════════════════
    // NEBULA LAYER (volumetric depth clouds)
    // ═══════════════════════════════════════════════════════════════
    const nebulaGeometry = new THREE.BufferGeometry();
    const nebulaPositions = new Float32Array(NEBULA_PARTICLES * 3);
    const nebulaColors = new Float32Array(NEBULA_PARTICLES * 3);
    const nebulaSizes = new Float32Array(NEBULA_PARTICLES);

    const nebulaColorPalette = [
      new THREE.Color('#0a0e1a'),
      new THREE.Color('#0c1020'),
      new THREE.Color('#080c18'),
      new THREE.Color('#0e1225'),
      new THREE.Color('#0a1422'),
    ];

    for (let i = 0; i < NEBULA_PARTICLES; i++) {
      nebulaPositions[i * 3] = (Math.random() - 0.5) * 120;
      nebulaPositions[i * 3 + 1] = (Math.random() - 0.5) * 80;
      nebulaPositions[i * 3 + 2] = -100 + Math.random() * -300;

      const col = nebulaColorPalette[Math.floor(Math.random() * nebulaColorPalette.length)];
      nebulaColors[i * 3] = col.r;
      nebulaColors[i * 3 + 1] = col.g;
      nebulaColors[i * 3 + 2] = col.b;

      nebulaSizes[i] = NEBULA_SIZE * (2 + Math.random() * 4);
    }

    nebulaGeometry.setAttribute('position', new THREE.BufferAttribute(nebulaPositions, 3));
    nebulaGeometry.setAttribute('color', new THREE.BufferAttribute(nebulaColors, 3));

    const nebulaMaterial = new THREE.PointsMaterial({
      size: NEBULA_SIZE,
      map: spriteTexture,
      transparent: true,
      opacity: 0.02,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
      vertexColors: true,
    });

    const nebula = new THREE.Points(nebulaGeometry, nebulaMaterial);
    scene.add(nebula);

    // ═══════════════════════════════════════════════════════════════
    // WARP STREAK LINES (appear during fast scroll)
    // ═══════════════════════════════════════════════════════════════
    const STREAK_COUNT = 200;
    const streakGeometry = new THREE.BufferGeometry();
    const streakPositions = new Float32Array(STREAK_COUNT * 6); // 2 vertices per line
    const streakColors = new Float32Array(STREAK_COUNT * 6);
    const streakOrigPositions = new Float32Array(STREAK_COUNT * 3);

    for (let i = 0; i < STREAK_COUNT; i++) {
      const x = (Math.random() - 0.5) * 30;
      const y = (Math.random() - 0.5) * 30;
      const z = -5 + Math.random() * -50;
      // Start point
      streakPositions[i * 6] = x;
      streakPositions[i * 6 + 1] = y;
      streakPositions[i * 6 + 2] = z;
      // End point (same as start initially)
      streakPositions[i * 6 + 3] = x;
      streakPositions[i * 6 + 4] = y;
      streakPositions[i * 6 + 5] = z;

      streakOrigPositions[i * 3] = x;
      streakOrigPositions[i * 3 + 1] = y;
      streakOrigPositions[i * 3 + 2] = z;

      // White to blue-shift
      const brightness = 0.5 + Math.random() * 0.5;
      streakColors[i * 6] = brightness;
      streakColors[i * 6 + 1] = brightness;
      streakColors[i * 6 + 2] = 1.0;
      streakColors[i * 6 + 3] = brightness * 0.3;
      streakColors[i * 6 + 4] = brightness * 0.3;
      streakColors[i * 6 + 5] = brightness * 0.6;
    }

    streakGeometry.setAttribute('position', new THREE.BufferAttribute(streakPositions, 3));
    streakGeometry.setAttribute('color', new THREE.BufferAttribute(streakColors, 3));

    const streakMaterial = new THREE.LineBasicMaterial({
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true,
    });

    const streakLines = new THREE.LineSegments(streakGeometry, streakMaterial);
    scene.add(streakLines);

    // ═══════════════════════════════════════════════════════════════
    // SHOOTING STARS
    // ═══════════════════════════════════════════════════════════════
    const shootingStars = [];
    const MAX_SHOOTING_STARS = 3;
    let nextShootingStarTime = 2 + Math.random() * 4;

    class ShootingStar {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = (Math.random() - 0.5) * 40;
        this.y = (Math.random() - 0.5) * 20 + 5;
        this.z = -5 + Math.random() * -20;
        const angle = -Math.PI / 4 + (Math.random() - 0.5) * 0.5;
        this.vx = Math.cos(angle) * (2 + Math.random() * 3);
        this.vy = Math.sin(angle) * (2 + Math.random() * 3);
        this.life = 0;
        this.maxLife = 0.4 + Math.random() * 0.6;
        this.active = true;
        this.trail = [];
        this.trailLength = 8 + Math.floor(Math.random() * 8);
      }
      update(dt) {
        if (!this.active) return;
        this.life += dt;
        if (this.life > this.maxLife) {
          this.active = false;
          return;
        }
        this.trail.unshift({ x: this.x, y: this.y, z: this.z });
        if (this.trail.length > this.trailLength) this.trail.pop();
        this.x += this.vx * dt * 30;
        this.y += this.vy * dt * 30;
      }
    }

    // Shooting star geometry (lines)
    const ssGeometry = new THREE.BufferGeometry();
    const ssMaxVerts = MAX_SHOOTING_STARS * 20 * 2; // trail segments * 2 verts
    const ssPositions = new Float32Array(ssMaxVerts * 3);
    const ssColors = new Float32Array(ssMaxVerts * 3);
    ssGeometry.setAttribute('position', new THREE.BufferAttribute(ssPositions, 3));
    ssGeometry.setAttribute('color', new THREE.BufferAttribute(ssColors, 3));
    ssGeometry.setDrawRange(0, 0);

    const ssMaterial = new THREE.LineBasicMaterial({
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true,
    });
    const ssLines = new THREE.LineSegments(ssGeometry, ssMaterial);
    scene.add(ssLines);

    // ═══════════════════════════════════════════════════════════════
    // INTERACTION STATE
    // ═══════════════════════════════════════════════════════════════
    let mouseX = 0;
    let mouseY = 0;
    let mouseScreenX = 0;
    let mouseScreenY = 0;
    let scrollY = 0;
    let prevScrollY = 0;
    let scrollVelocity = 0;
    let smoothScrollVelocity = 0;
    let warpIntensity = 0; // 0 = calm, 1 = full warp

    const handlePointerMove = (e) => {
      mouseScreenX = e.clientX;
      mouseScreenY = e.clientY;
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handleScroll = () => {
      scrollY = window.scrollY || window.pageYOffset || 0;
    };

    // Also capture scroll from FullPageScroller which uses wheel events
    const handleWheel = (e) => {
      scrollVelocity += Math.abs(e.deltaY) * 0.01;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: true });

    // ═══════════════════════════════════════════════════════════════
    // GRAVITATIONAL LENSING HELPERS
    // ═══════════════════════════════════════════════════════════════
    const gravityRadius = 8;
    const gravityStrength = 0.3;
    const timeDilationRadius = 5;

    function applyGravitationalLensing(px, py, pz, vx, vy, vz, dt) {
      // Project mouse to world space at particle's Z
      const mouseWorldX = mouseX * 15;
      const mouseWorldY = mouseY * 10;

      const dx = px - mouseWorldX;
      const dy = py - mouseWorldY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < gravityRadius && dist > 0.1) {
        // Inverse-square gravitational deflection
        const force = gravityStrength / (dist * dist + 1);
        // Perpendicular deflection (geodesic curving, not attraction)
        const perpX = -dy / dist;
        const perpY = dx / dist;
        const deflection = force * dt * 60;

        vx += perpX * deflection;
        vy += perpY * deflection;

        // Time dilation near cursor: slow particle velocity
        if (dist < timeDilationRadius) {
          const dilationFactor = 0.3 + 0.7 * (dist / timeDilationRadius);
          vx *= dilationFactor;
          vy *= dilationFactor;
        }
      }

      return { vx, vy };
    }

    // ═══════════════════════════════════════════════════════════════
    // ANIMATION LOOP
    // ═══════════════════════════════════════════════════════════════
    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      const dt = Math.min(clock.getDelta(), 0.05); // cap delta
      const elapsed = clock.getElapsedTime();

      // ─── Scroll velocity tracking ───
      const currentScrollDelta = Math.abs(scrollY - prevScrollY);
      scrollVelocity = Math.max(scrollVelocity, currentScrollDelta * 0.05);
      prevScrollY = scrollY;

      // Smooth scroll velocity with exponential decay
      smoothScrollVelocity += (scrollVelocity - smoothScrollVelocity) * 0.08;
      scrollVelocity *= 0.92; // decay raw velocity

      // Warp intensity: 0 → 1 based on smooth scroll velocity
      const targetWarp = Math.min(smoothScrollVelocity * 0.8, 1.0);
      warpIntensity += (targetWarp - warpIntensity) * 0.06;

      // ─── Camera parallax from mouse ───
      camera.position.x += (mouseX * 2 - camera.position.x) * 0.03;
      camera.position.y += (mouseY * 1.5 - camera.position.y) * 0.03;
      camera.lookAt(0, 0, -50);

      // ─── Update particle layers ───
      for (let l = 0; l < LAYER_COUNT; l++) {
        const data = layerData[l];
        const { positions, origPositions, colors, phases, count, velocities } = data;
        const scrollResponse = LAYER_SCROLL_RESPONSE[l];
        const palette = LAYER_COLORS[l];

        for (let i = 0; i < count; i++) {
          const idx = i * 3;

          // Breathing oscillation (seeded phase)
          const breathe = Math.sin(elapsed * 0.3 + phases[i]) * 0.02;
          const breatheY = Math.cos(elapsed * 0.2 + phases[i] * 1.3) * 0.015;

          // Base drift toward original position
          const attractX = (origPositions[idx] - positions[idx]) * 0.005;
          const attractY = (origPositions[idx + 1] - positions[idx + 1]) * 0.005;
          const attractZ = (origPositions[idx + 2] - positions[idx + 2]) * 0.003;

          velocities[idx] += attractX + breathe;
          velocities[idx + 1] += attractY + breatheY;
          velocities[idx + 2] += attractZ;

          // Warp effect: pull particles toward camera along Z
          if (warpIntensity > 0.01) {
            const warpForce = warpIntensity * scrollResponse * 0.5;
            velocities[idx + 2] += warpForce;

            // When particles pass camera, reset them behind
            if (positions[idx + 2] > camera.position.z + 5) {
              positions[idx] = origPositions[idx] + (Math.random() - 0.5) * 5;
              positions[idx + 1] = origPositions[idx + 1] + (Math.random() - 0.5) * 5;
              positions[idx + 2] = LAYER_BASE_Z[l] - LAYER_DEPTHS[l] * 0.5;
              velocities[idx] = 0;
              velocities[idx + 1] = 0;
              velocities[idx + 2] = 0;
            }
          }

          // Gravitational lensing from mouse
          const lensed = applyGravitationalLensing(
            positions[idx], positions[idx + 1], positions[idx + 2],
            velocities[idx], velocities[idx + 1], velocities[idx + 2],
            dt
          );
          velocities[idx] = lensed.vx;
          velocities[idx + 1] = lensed.vy;

          // Apply velocities with friction
          positions[idx] += velocities[idx];
          positions[idx + 1] += velocities[idx + 1];
          positions[idx + 2] += velocities[idx + 2];
          velocities[idx] *= 0.96;
          velocities[idx + 1] *= 0.96;
          velocities[idx + 2] *= 0.96;

          // ─── Doppler color shift during warp ───
          if (warpIntensity > 0.05 && l === 2) {
            // Near layer: subtle blue-shift forward, warm-shift trailing
            const relZ = (positions[idx + 2] - LAYER_BASE_Z[l]) / LAYER_DEPTHS[l];
            const shift = warpIntensity * 0.25;
            if (relZ > 0) {
              // Moving toward camera → blue shift
              colors[idx] = Math.max(0, colors[idx] - shift * 0.15);
              colors[idx + 1] = Math.min(1, colors[idx + 1] + shift * 0.05);
              colors[idx + 2] = Math.min(1, colors[idx + 2] + shift * 0.2);
            } else {
              // Behind → warm shift (gold, not red)
              colors[idx] = Math.min(1, colors[idx] + shift * 0.15);
              colors[idx + 1] = Math.min(1, colors[idx + 1] + shift * 0.05);
              colors[idx + 2] = Math.max(0, colors[idx + 2] - shift * 0.1);
            }
          }
        }

        data.geometry.attributes.position.needsUpdate = true;
        data.geometry.attributes.color.needsUpdate = true;

        // Pulse opacity with warp
        const baseOpacity = l === 0 ? 0.15 : l === 1 ? 0.4 : 0.85;
        data.material.opacity = baseOpacity + warpIntensity * 0.15 * (1 - baseOpacity);
      }

      // ─── Warp streaks ───
      streakMaterial.opacity = warpIntensity * 0.7;
      if (warpIntensity > 0.05) {
        for (let i = 0; i < STREAK_COUNT; i++) {
          const si = i * 6;
          const oi = i * 3;
          const len = warpIntensity * MAX_STREAK_LENGTH * (0.5 + Math.random() * 0.5);

          // Direction from origin toward camera (radial from center)
          const ox = streakOrigPositions[oi];
          const oy = streakOrigPositions[oi + 1];
          const oz = streakOrigPositions[oi + 2];
          const dirLen = Math.sqrt(ox * ox + oy * oy) || 1;
          const nx = ox / dirLen;
          const ny = oy / dirLen;

          // Head (bright end, closer to camera)
          streakPositions[si] = ox + nx * len * 0.3;
          streakPositions[si + 1] = oy + ny * len * 0.3;
          streakPositions[si + 2] = oz + len * 0.5;

          // Tail (dim end)
          streakPositions[si + 3] = ox - nx * len * 0.3;
          streakPositions[si + 4] = oy - ny * len * 0.3;
          streakPositions[si + 5] = oz - len * 0.5;
        }
        streakGeometry.attributes.position.needsUpdate = true;
      }

      // ─── Nebula drift ───
      for (let i = 0; i < NEBULA_PARTICLES; i++) {
        const idx = i * 3;
        nebulaPositions[idx] += Math.sin(elapsed * 0.05 + i * 0.1) * 0.01;
        nebulaPositions[idx + 1] += Math.cos(elapsed * 0.04 + i * 0.13) * 0.008;
        // Warp pushes nebula too
        if (warpIntensity > 0.05) {
          nebulaPositions[idx + 2] += warpIntensity * 0.15 * 0.3;
          if (nebulaPositions[idx + 2] > 10) {
            nebulaPositions[idx + 2] = -400;
          }
        }
      }
      nebulaGeometry.attributes.position.needsUpdate = true;
      nebulaMaterial.opacity = 0.02 + warpIntensity * 0.01;

      // ─── Shooting stars ───
      if (elapsed > nextShootingStarTime && shootingStars.length < MAX_SHOOTING_STARS) {
        shootingStars.push(new ShootingStar());
        nextShootingStarTime = elapsed + 3 + Math.random() * 6;
      }

      let ssVertIndex = 0;
      for (let s = shootingStars.length - 1; s >= 0; s--) {
        const star = shootingStars[s];
        star.update(dt);

        if (!star.active) {
          shootingStars.splice(s, 1);
          continue;
        }

        // Render trail as line segments
        for (let t = 0; t < star.trail.length - 1 && ssVertIndex < ssMaxVerts - 2; t++) {
          const p0 = star.trail[t];
          const p1 = star.trail[t + 1];
          const vi = ssVertIndex * 3;

          ssPositions[vi] = p0.x;
          ssPositions[vi + 1] = p0.y;
          ssPositions[vi + 2] = p0.z;
          ssPositions[vi + 3] = p1.x;
          ssPositions[vi + 4] = p1.y;
          ssPositions[vi + 5] = p1.z;

          const fade = 1 - t / star.trail.length;
          ssColors[vi] = fade;
          ssColors[vi + 1] = fade * 0.9;
          ssColors[vi + 2] = fade * 0.7;
          ssColors[vi + 3] = fade * 0.5;
          ssColors[vi + 4] = fade * 0.4;
          ssColors[vi + 5] = fade * 0.3;

          ssVertIndex += 2;
        }
      }
      ssGeometry.setDrawRange(0, ssVertIndex);
      ssGeometry.attributes.position.needsUpdate = true;
      ssGeometry.attributes.color.needsUpdate = true;

      // ─── Render ───
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };

    animate();

    // ═══════════════════════════════════════════════════════════════
    // RESIZE
    // ═══════════════════════════════════════════════════════════════
    const handleResize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // ═══════════════════════════════════════════════════════════════
    // CLEANUP
    // ═══════════════════════════════════════════════════════════════
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', handleWheel);

      // Dispose layers
      for (const data of layerData) {
        data.geometry.dispose();
        data.material.dispose();
      }
      nebulaGeometry.dispose();
      nebulaMaterial.dispose();
      streakGeometry.dispose();
      streakMaterial.dispose();
      ssGeometry.dispose();
      ssMaterial.dispose();
      spriteTexture.dispose();
      streakTexture.dispose();
      renderer.dispose();

      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        zIndex: -1,
      }}
    />
  );
}
