import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';

// --- Neon color palette (RGB normalized 0–1) ---
const NEON_PALETTE = [
  [0 / 255, 191 / 255, 255 / 255], // #00bfff cyan
  [0 / 255, 255 / 255, 0 / 255],   // #00ff00 green
  [128 / 255, 0 / 255, 255 / 255], // #8000ff purple
];

// --- Idle base color (soft white/gray) ---
const BASE_COLOR = [0.55, 0.55, 0.55];

// --- Layer configurations ---
const LAYER_CONFIGS = [
  {
    name: 'FAR',
    desktopCount: 975,
    mobileCount: 455,
    zMin: -14,
    zMax: -5,
    size: 0.015,
    parallaxFactor: 0.3,
    gravityScale: 0.4,
    lineRadius: 1.0,
    maxConnections: 4,
    xySpread: 30,
  },
  {
    name: 'MID',
    desktopCount: 975,
    mobileCount: 390,
    zMin: -4,
    zMax: 2,
    size: 0.028,
    parallaxFactor: 0.7,
    gravityScale: 0.75,
    lineRadius: 1.5,
    maxConnections: 4,
    xySpread: 20,
  },
  {
    name: 'NEAR',
    desktopCount: 325,
    mobileCount: 130,
    zMin: 1,
    zMax: 3.5,
    size: 0.05,
    parallaxFactor: 1.2,
    gravityScale: 1.0,
    lineRadius: 2.5,
    maxConnections: 6,
    xySpread: 12,
  },
];

// --- Physics constants (calm, not energetic) ---
const GRAVITY_RADIUS = 3.5;
const GRAVITY_STRENGTH = 0.0006;
const ORBITAL_STRENGTH = 0.0003;
const SCATTER_THRESHOLD = 0.2;
const SCATTER_STRENGTH = 0.025;
const SPRING_STRENGTH = 0.001;
const FRICTION = 0.985;
const MAX_VELOCITY = 0.06;

// --- Color activation ---
const COLOR_ACTIVATION_RADIUS = 5.0;
const ACTIVATION_SPEED = 0.035;
const ACTIVATION_DECAY = 0.006;

// --- Idle drift (always-on subtle movement) ---
const IDLE_DRIFT_FORCE = 0.00025;

// --- Visual constants ---
const MAX_LINE_SEGMENTS = 12000;
const LINE_OPACITY = 0.35;
const TWINKLE_FREQUENCY = 0.004;
const TWINKLE_DURATION = 1800;
const FLASH_DURATION = 500;
const FLASH_INTENSITY = 2.5;

// --- Mobile drift ---
const MOBILE_DRIFT_SPEED = 0.002;

export default function ParticleBackground({ currentPage = 0, isMobile = false }) {
  const mountRef = useRef(null);
  const currentPageRef = useRef(currentPage);

  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // ================================================================
    // Scene, camera, renderer
    // ================================================================
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      mount.clientWidth / mount.clientHeight,
      0.1,
      100
    );
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    // ================================================================
    // Circular sprite texture
    // ================================================================
    const spriteSize = 64;
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = spriteCanvas.height = spriteSize;
    const spriteCtx = spriteCanvas.getContext('2d');
    spriteCtx.fillStyle = '#ffffff';
    spriteCtx.beginPath();
    spriteCtx.arc(spriteSize / 2, spriteSize / 2, spriteSize / 2 - 1, 0, Math.PI * 2);
    spriteCtx.fill();
    const spriteTexture = new THREE.CanvasTexture(spriteCanvas);

    // ================================================================
    // Create three particle layers
    // ================================================================
    const layers = [];
    const allDisposables = [];

    for (let li = 0; li < LAYER_CONFIGS.length; li++) {
      const cfg = LAYER_CONFIGS[li];
      const count = isMobile ? cfg.mobileCount : cfg.desktopCount;

      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const origPositions = new Float32Array(count * 3);
      const velocities = new Float32Array(count * 3);

      // Neon target colors (what particles become when activated)
      const neonColors = new Float32Array(count * 3);
      // Per-particle activation level (0 = gray, 1 = full neon)
      const activation = new Float32Array(count);
      // Per-particle phase for idle sinusoidal drift
      const idlePhases = new Float32Array(count);
      // Mobile-only: fixed drift angles
      const driftAngles = isMobile ? new Float32Array(count) : null;

      for (let i = 0; i < count; i++) {
        const x = (Math.random() - 0.5) * cfg.xySpread;
        const y = (Math.random() - 0.5) * cfg.xySpread;
        const z = cfg.zMin + Math.random() * (cfg.zMax - cfg.zMin);

        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
        origPositions[i * 3] = x;
        origPositions[i * 3 + 1] = y;
        origPositions[i * 3 + 2] = z;

        // Start as gray/white
        colors[i * 3] = BASE_COLOR[0];
        colors[i * 3 + 1] = BASE_COLOR[1];
        colors[i * 3 + 2] = BASE_COLOR[2];

        // Store neon target (round-robin)
        const neon = NEON_PALETTE[i % 3];
        neonColors[i * 3] = neon[0];
        neonColors[i * 3 + 1] = neon[1];
        neonColors[i * 3 + 2] = neon[2];

        idlePhases[i] = Math.random() * Math.PI * 2;

        if (driftAngles) {
          driftAngles[i] = Math.random() * Math.PI * 2;
        }
      }

      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const material = new THREE.PointsMaterial({
        size: cfg.size,
        map: spriteTexture,
        transparent: true,
        opacity: 0.55,
        sizeAttenuation: true,
        vertexColors: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const points = new THREE.Points(geometry, material);
      scene.add(points);
      allDisposables.push(geometry, material);

      layers.push({
        config: cfg,
        count,
        geometry,
        material,
        points,
        positions,
        colors,
        neonColors,
        activation,
        idlePhases,
        origPositions,
        velocities,
        driftAngles,
        twinklingParticles: new Map(),
        flashingParticles: new Map(),
        nextFlashTime: 3 + Math.random(),
      });
    }

    // ================================================================
    // Connection lines — desktop only
    // ================================================================
    let lineSegments = null;
    let linePositions = null;
    let lineColors = null;
    let lineGeometry = null;
    let lineMaterial = null;

    if (!isMobile) {
      lineGeometry = new THREE.BufferGeometry();
      const maxVertices = MAX_LINE_SEGMENTS * 2;
      linePositions = new Float32Array(maxVertices * 3);
      lineColors = new Float32Array(maxVertices * 3);
      lineGeometry.setAttribute(
        'position',
        new THREE.BufferAttribute(linePositions, 3)
      );
      lineGeometry.setAttribute(
        'color',
        new THREE.BufferAttribute(lineColors, 3)
      );
      lineGeometry.setDrawRange(0, 0);

      lineMaterial = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: LINE_OPACITY,
        depthWrite: false,
      });

      lineSegments = new THREE.LineSegments(lineGeometry, lineMaterial);
      scene.add(lineSegments);
      allDisposables.push(lineGeometry, lineMaterial);
    }

    // ================================================================
    // Spatial hash helpers
    // ================================================================
    const spatialHash = new Map();

    function buildSpatialHash(layerPositions, layerCount, cellSize) {
      spatialHash.clear();
      for (let i = 0; i < layerCount; i++) {
        const cx = Math.floor(layerPositions[i * 3] / cellSize);
        const cy = Math.floor(layerPositions[i * 3 + 1] / cellSize);
        const key = (cx + 500) * 1000 + (cy + 500);
        let bucket = spatialHash.get(key);
        if (!bucket) {
          bucket = [];
          spatialHash.set(key, bucket);
        }
        bucket.push(i);
      }
    }

    function getNeighborBuckets(cx, cy) {
      const buckets = [];
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const key = (cx + dx + 500) * 1000 + (cy + dy + 500);
          const bucket = spatialHash.get(key);
          if (bucket) buckets.push(bucket);
        }
      }
      return buckets;
    }

    // ================================================================
    // Mouse state — ray-plane intersection at z=0
    // ================================================================
    let mouseNormX = 0;
    let mouseNormY = 0;
    const mouseWorld = new THREE.Vector3();
    const prevMouseWorld = new THREE.Vector3();
    const mouseVelocity = new THREE.Vector3();
    let mouseInWindow = false;

    const raycaster = new THREE.Raycaster();
    const mouseNDC = new THREE.Vector2();
    const zPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const planeHit = new THREE.Vector3();

    function projectMouseToWorld() {
      raycaster.setFromCamera(mouseNDC, camera);
      if (raycaster.ray.intersectPlane(zPlane, planeHit)) {
        prevMouseWorld.copy(mouseWorld);
        mouseWorld.copy(planeHit);
        mouseVelocity.subVectors(mouseWorld, prevMouseWorld);
      }
    }

    const handlePointerMove = (e) => {
      mouseNormX = (e.clientX / mount.clientWidth) * 2 - 1;
      mouseNormY = -(e.clientY / mount.clientHeight) * 2 + 1;
      mouseNDC.set(mouseNormX, mouseNormY);
      mouseInWindow = true;
      projectMouseToWorld();
    };

    const handlePointerLeave = () => {
      mouseInWindow = false;
      mouseVelocity.set(0, 0, 0);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    // ================================================================
    // Touch state — mobile camera tilt
    // ================================================================
    let touchNormX = 0;
    let touchNormY = 0;

    const handleTouchMove = (e) => {
      if (e.touches.length > 0) {
        touchNormX = (e.touches[0].clientX / mount.clientWidth) * 2 - 1;
        touchNormY = -(e.touches[0].clientY / mount.clientHeight) * 2 + 1;
      }
    };

    if (isMobile) {
      window.addEventListener('touchmove', handleTouchMove, { passive: true });
    }

    // ================================================================
    // Mobile scroll listener
    // ================================================================
    let mobileScrollPage = 0;

    const handleMobileScroll = () => {
      mobileScrollPage = window.scrollY / window.innerHeight;
    };

    if (isMobile) {
      window.addEventListener('scroll', handleMobileScroll, { passive: true });
      handleMobileScroll();
    }

    // ================================================================
    // Scroll parallax
    // ================================================================
    let smoothScroll = 0;

    // ================================================================
    // Animation loop
    // ================================================================
    let frameId;
    const clock = new THREE.Clock();
    let frameCount = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      frameCount++;

      // --- Scroll parallax interpolation ---
      const targetScroll = isMobile ? mobileScrollPage : currentPageRef.current;
      smoothScroll += (targetScroll - smoothScroll) * 0.04;

      for (const layer of layers) {
        layer.points.position.y = -smoothScroll * layer.config.parallaxFactor * 2.0;
      }

      // --- Per-layer physics & visuals ---
      for (const layer of layers) {
        const {
          count,
          positions,
          origPositions,
          velocities,
          colors,
          neonColors,
          activation,
          idlePhases,
          config,
        } = layer;

        if (!isMobile) {
          // ==========================================================
          // DESKTOP — Idle drift + gentle gravity well
          // ==========================================================

          // Always-on idle drift: sinusoidal forces for ambient movement
          for (let i = 0; i < count; i++) {
            const idx = i * 3;
            const phase = idlePhases[i];
            velocities[idx] +=
              Math.sin(elapsed * 0.2 + phase) * IDLE_DRIFT_FORCE;
            velocities[idx + 1] +=
              Math.cos(elapsed * 0.15 + phase * 1.3) * IDLE_DRIFT_FORCE;
          }

          // Gravity well (calm interaction)
          if (mouseInWindow) {
            const gravRadius2 = GRAVITY_RADIUS * GRAVITY_RADIUS;
            const pointerSpeed = mouseVelocity.length();

            for (let i = 0; i < count; i++) {
              const idx = i * 3;
              const dx = positions[idx] - mouseWorld.x;
              const dy = positions[idx + 1] - mouseWorld.y;
              const dist2 = dx * dx + dy * dy;

              if (dist2 < gravRadius2 && dist2 > 0.01) {
                const dist = Math.sqrt(dist2);
                const nx = dx / dist;
                const ny = dy / dist;
                const gScale = config.gravityScale;

                // Gentle pull toward cursor
                const gravForce = GRAVITY_STRENGTH * gScale / dist;
                velocities[idx] -= nx * gravForce;
                velocities[idx + 1] -= ny * gravForce;

                // Soft orbital swirl
                const orbForce = ORBITAL_STRENGTH * gScale / dist;
                velocities[idx] += -ny * orbForce;
                velocities[idx + 1] += nx * orbForce;

                // Gentle scatter on faster movement
                if (pointerSpeed > SCATTER_THRESHOLD) {
                  const falloff = (GRAVITY_RADIUS - dist) / GRAVITY_RADIUS;
                  const scatterForce =
                    SCATTER_STRENGTH * pointerSpeed * gScale * falloff;
                  velocities[idx] += nx * scatterForce;
                  velocities[idx + 1] += ny * scatterForce;
                }
              }
            }
          }

          // Spring restoration
          for (let i = 0; i < count; i++) {
            const idx = i * 3;
            velocities[idx] +=
              (origPositions[idx] - positions[idx]) * SPRING_STRENGTH;
            velocities[idx + 1] +=
              (origPositions[idx + 1] - positions[idx + 1]) * SPRING_STRENGTH;
            velocities[idx + 2] +=
              (origPositions[idx + 2] - positions[idx + 2]) * SPRING_STRENGTH;
          }

          // Apply velocity, clamp, friction
          for (let i = 0; i < count; i++) {
            const idx = i * 3;
            const vx = velocities[idx];
            const vy = velocities[idx + 1];
            const vz = velocities[idx + 2];
            const speed2 = vx * vx + vy * vy + vz * vz;
            if (speed2 > MAX_VELOCITY * MAX_VELOCITY) {
              const scale = MAX_VELOCITY / Math.sqrt(speed2);
              velocities[idx] *= scale;
              velocities[idx + 1] *= scale;
              velocities[idx + 2] *= scale;
            }
            positions[idx] += velocities[idx];
            positions[idx + 1] += velocities[idx + 1];
            positions[idx + 2] += velocities[idx + 2];
            velocities[idx] *= FRICTION;
            velocities[idx + 1] *= FRICTION;
            velocities[idx + 2] *= FRICTION;
          }
        } else {
          // ==========================================================
          // MOBILE — Gentle autonomous drift
          // ==========================================================
          const halfSpread = config.xySpread / 2;
          for (let i = 0; i < count; i++) {
            const idx = i * 3;
            const angle = layer.driftAngles[i];
            positions[idx] += Math.cos(angle) * MOBILE_DRIFT_SPEED;
            positions[idx + 1] += Math.sin(angle) * MOBILE_DRIFT_SPEED;

            if (positions[idx] > halfSpread) positions[idx] = -halfSpread;
            if (positions[idx] < -halfSpread) positions[idx] = halfSpread;
            if (positions[idx + 1] > halfSpread) positions[idx + 1] = -halfSpread;
            if (positions[idx + 1] < -halfSpread) positions[idx + 1] = halfSpread;
          }
        }

        layer.geometry.attributes.position.needsUpdate = true;

        // ==========================================================
        // Color activation: gray at rest → neon near cursor
        // ==========================================================
        if (!isMobile && mouseInWindow) {
          const actRadius2 = COLOR_ACTIVATION_RADIUS * COLOR_ACTIVATION_RADIUS;
          for (let i = 0; i < count; i++) {
            const idx = i * 3;
            const dx = positions[idx] - mouseWorld.x;
            const dy = positions[idx + 1] - mouseWorld.y;
            const dist2 = dx * dx + dy * dy;

            if (dist2 < actRadius2) {
              const dist = Math.sqrt(dist2);
              const proximity = 1 - dist / COLOR_ACTIVATION_RADIUS;
              activation[i] = Math.min(1, activation[i] + proximity * ACTIVATION_SPEED);
            }
          }
        }

        // Decay all activations slowly (creates a trailing color wake)
        for (let i = 0; i < count; i++) {
          activation[i] = Math.max(0, activation[i] - ACTIVATION_DECAY);
        }

        // Blend colors: base gray → neon based on activation
        for (let i = 0; i < count; i++) {
          const ci = i * 3;
          const a = activation[i];
          colors[ci] = BASE_COLOR[0] + (neonColors[ci] - BASE_COLOR[0]) * a;
          colors[ci + 1] = BASE_COLOR[1] + (neonColors[ci + 1] - BASE_COLOR[1]) * a;
          colors[ci + 2] = BASE_COLOR[2] + (neonColors[ci + 2] - BASE_COLOR[2]) * a;
        }

        // ==========================================================
        // Twinkling (subtle)
        // ==========================================================
        if (Math.random() < TWINKLE_FREQUENCY) {
          const pi = Math.floor(Math.random() * count);
          if (
            !layer.twinklingParticles.has(pi) &&
            !layer.flashingParticles.has(pi)
          ) {
            layer.twinklingParticles.set(pi, elapsed);
          }
        }

        layer.twinklingParticles.forEach((startTime, pi) => {
          const progress = ((elapsed - startTime) * 1000) / TWINKLE_DURATION;
          const ci = pi * 3;
          if (progress > 1) {
            layer.twinklingParticles.delete(pi);
          } else {
            const brightness = 1 + Math.sin(progress * Math.PI) * 0.7;
            colors[ci] *= brightness;
            colors[ci + 1] *= brightness;
            colors[ci + 2] *= brightness;
          }
        });

        // ==========================================================
        // Bright flashes (softer)
        // ==========================================================
        if (elapsed > layer.nextFlashTime) {
          const pi = Math.floor(Math.random() * count);
          if (!layer.flashingParticles.has(pi)) {
            layer.twinklingParticles.delete(pi);
            layer.flashingParticles.set(pi, elapsed);
          }
          layer.nextFlashTime = elapsed + 4 + Math.random() * 3;
        }

        layer.flashingParticles.forEach((startTime, pi) => {
          const progress = ((elapsed - startTime) * 1000) / FLASH_DURATION;
          const ci = pi * 3;
          if (progress > 1) {
            layer.flashingParticles.delete(pi);
          } else {
            const pulse = 1 - Math.abs(progress * 2 - 1);
            const brightness = 1 + pulse * (FLASH_INTENSITY - 1);
            colors[ci] *= brightness;
            colors[ci + 1] *= brightness;
            colors[ci + 2] *= brightness;
          }
        });

        layer.geometry.attributes.color.needsUpdate = true;
      }

      // ============================================================
      // Connection lines — desktop only, every 2nd frame
      // ============================================================
      if (!isMobile && lineSegments && frameCount % 2 === 0) {
        let lineVertIdx = 0;
        const maxVerts = MAX_LINE_SEGMENTS * 2;

        for (const layer of layers) {
          if (lineVertIdx >= maxVerts) break;

          const { count, positions: lPos, colors: lColors, config } = layer;
          const radius = config.lineRadius;
          const radius2 = radius * radius;
          const maxConn = config.maxConnections;
          const cellSize = radius;
          const layerOffsetY = layer.points.position.y;

          buildSpatialHash(lPos, count, cellSize);
          const connCount = new Uint8Array(count);

          for (let i = 0; i < count; i++) {
            if (connCount[i] >= maxConn) continue;
            if (lineVertIdx >= maxVerts) break;

            const ix = i * 3;
            const px = lPos[ix];
            const py = lPos[ix + 1];
            const pz = lPos[ix + 2];
            const cx = Math.floor(px / cellSize);
            const cy = Math.floor(py / cellSize);
            const buckets = getNeighborBuckets(cx, cy);

            for (let bi = 0; bi < buckets.length; bi++) {
              const bucket = buckets[bi];
              for (let bj = 0; bj < bucket.length; bj++) {
                const j = bucket[bj];
                if (j <= i) continue;
                if (connCount[j] >= maxConn) continue;
                if (lineVertIdx >= maxVerts) break;

                const jx = j * 3;
                const dx = lPos[jx] - px;
                const dy = lPos[jx + 1] - py;
                const d2 = dx * dx + dy * dy;

                if (d2 < radius2 && d2 > 0.001) {
                  const dist = Math.sqrt(d2);
                  const alpha = 1 - dist / radius;

                  const v1 = lineVertIdx * 3;
                  linePositions[v1] = px;
                  linePositions[v1 + 1] = py + layerOffsetY;
                  linePositions[v1 + 2] = pz;
                  lineColors[v1] = lColors[ix] * alpha;
                  lineColors[v1 + 1] = lColors[ix + 1] * alpha;
                  lineColors[v1 + 2] = lColors[ix + 2] * alpha;

                  const v2 = (lineVertIdx + 1) * 3;
                  linePositions[v2] = lPos[jx];
                  linePositions[v2 + 1] = lPos[jx + 1] + layerOffsetY;
                  linePositions[v2 + 2] = lPos[jx + 2];
                  lineColors[v2] = lColors[jx] * alpha;
                  lineColors[v2 + 1] = lColors[jx + 1] * alpha;
                  lineColors[v2 + 2] = lColors[jx + 2] * alpha;

                  lineVertIdx += 2;
                  connCount[i]++;
                  connCount[j]++;
                }
              }
              if (lineVertIdx >= maxVerts) break;
            }
          }
        }

        lineGeometry.attributes.position.needsUpdate = true;
        lineGeometry.attributes.color.needsUpdate = true;
        lineGeometry.setDrawRange(0, lineVertIdx);
      }

      // ============================================================
      // Subtle autonomous rotation per layer
      // ============================================================
      layers[0].points.rotation.z += 0.00008;
      layers[1].points.rotation.y += 0.00004;
      layers[2].points.rotation.x += 0.00002;

      // ============================================================
      // Camera parallax — gentle
      // ============================================================
      const pSrcX = isMobile ? touchNormX : mouseNormX;
      const pSrcY = isMobile ? touchNormY : mouseNormY;
      const pAmp = isMobile ? 0.2 : 0.6;

      camera.position.x += (pSrcX * pAmp - camera.position.x) * 0.03;
      camera.position.y += (pSrcY * pAmp - camera.position.y) * 0.02;
      camera.lookAt(scene.position);

      renderer.render(scene, camera);
    };

    animate();

    // ================================================================
    // Resize handler
    // ================================================================
    const handleResize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // ================================================================
    // Cleanup
    // ================================================================
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      if (isMobile) {
        window.removeEventListener('touchmove', handleTouchMove);
        window.removeEventListener('scroll', handleMobileScroll);
      }
      for (const d of allDisposables) d.dispose();
      spriteTexture.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [isMobile]);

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
