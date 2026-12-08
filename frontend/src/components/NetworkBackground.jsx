import { useEffect, useRef } from 'react';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/* Depth layers: [far, mid, near] — far is smaller/slower/dimmer, near is larger/faster */
const LAYERS = [
  { speed: 0.55, rMul: 0.72, aMul: 0.55, par: 0.35, weight: 0.32 },
  { speed: 1.0, rMul: 1.0, aMul: 0.85, par: 0.7, weight: 0.4 },
  { speed: 1.5, rMul: 1.3, aMul: 1.15, par: 1.0, weight: 0.28 },
];

const LINK_DIST = 140;
const POINTER_RADIUS = 160;
const POINTER_LINKS = 6;
const MAX_RIPPLES = 6;
const RIPPLE_SPEED = 3.4;
const RIPPLE_LIFE = 0.9;

const parseRGB = (value, fallback) => {
  const m = /(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(String(value || ''));
  return m ? [+m[1], +m[2], +m[3]] : fallback;
};

/* Interactive neural-network canvas — decorative, self-contained.
   pulseRef.current (optional): { type: 'typing' | 'error' | 'success', ts } | null */
const NetworkBackground = ({ pulseRef }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = reducedMQ.matches;

    let cssW = 0;
    let cssH = 0;
    let cols = 0;
    let rows = 0;
    let rafId = 0;
    let visible = true;
    let lastT = 0;

    // Theme palette — read from CSS vars so theme switching updates live
    let nodeRGB = [232, 234, 237];
    let lineRGB = [148, 163, 184];
    let accentRGB = [52, 195, 143];
    let errRGB = [229, 88, 75];
    let darkTheme = true;
    let lineMax = 0.32;

    const readColors = () => {
      const cs = getComputedStyle(canvas);
      nodeRGB = parseRGB(cs.getPropertyValue('--auth-node-rgb'), nodeRGB);
      lineRGB = parseRGB(cs.getPropertyValue('--auth-line-rgb'), lineRGB);
      accentRGB = parseRGB(cs.getPropertyValue('--auth-accent-rgb'), accentRGB);
      errRGB = parseRGB(cs.getPropertyValue('--auth-error-rgb'), errRGB);
      darkTheme = cs.colorScheme !== 'light';
      lineMax = darkTheme ? 0.32 : 0.5;
    };

    // ---- state ----
    const pointer = { x: -9999, y: -9999, active: false };
    const par = { x: 0, y: 0 };
    let nodes = [];
    let ripples = [];
    let gridHead = new Int32Array(0);
    let gridNext = new Int32Array(0);
    const nearIdx = new Int32Array(POINTER_LINKS);
    const nearD2 = new Float64Array(POINTER_LINKS);
    const lineCol = [0, 0, 0];
    const nodeCol = [0, 0, 0];
    const accentCol = [0, 0, 0];

    // pulse state — pulseRef.current is { type, ts } | null
    let pulseType = null;
    let pulseKey = 0;
    let pulseStart = 0;
    let frameEnergy = 0;
    let frameTime = 0;

    const pickLayer = () => {
      const r = Math.random();
      let acc = 0;
      for (let i = 0; i < LAYERS.length; i += 1) {
        acc += LAYERS[i].weight;
        if (r <= acc) return i;
      }
      return LAYERS.length - 1;
    };

    const seed = () => {
      const isMobile = cssW < 640;
      const count = isMobile
        ? 35 + Math.floor(Math.random() * 11) // 35-45
        : 80 + Math.floor(Math.random() * 31); // 80-110
      nodes = [];
      for (let i = 0; i < count; i += 1) {
        const layer = pickLayer();
        const p = LAYERS[layer];
        const speed = p.speed;
        nodes.push({
          x: Math.random() * cssW,
          y: Math.random() * cssH,
          bx: (Math.random() - 0.5) * 0.32 * speed,
          by: (Math.random() - 0.5) * 0.32 * speed,
          vx: 0,
          vy: 0,
          r: (1.5 + Math.random() * 1.5) * p.rMul,
          layer,
          phase: Math.random() * Math.PI * 2,
          tw: Math.random() < 0.2,
          glow: Math.random() < 0.14,
          cx: 0,
          cy: 0,
          rx: 0,
          ry: 0,
          near: false,
        });
      }
      gridNext = new Int32Array(nodes.length);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      cssW = Math.max(1, rect.width || window.innerWidth);
      cssH = Math.max(1, rect.height || window.innerHeight);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(cssW / LINK_DIST) + 1;
      rows = Math.ceil(cssH / LINK_DIST) + 1;
      gridHead = new Int32Array(cols * rows);
      if (nodes.length) gridNext = new Int32Array(nodes.length);
      readColors();
      if (reduced) renderStatic();
    };

    const spawnRipple = (x, y) => {
      ripples.push({ x, y, r: 8, life: 1 });
      if (ripples.length > MAX_RIPPLES) ripples.shift();
      const maxR = 240;
      for (const node of nodes) {
        const dx = node.x - x;
        const dy = node.y - y;
        const d = Math.hypot(dx, dy);
        if (d < maxR && d > 1) {
          const f = (1 - d / maxR) * (1 - d / maxR) * 2.1 * (0.75 + node.layer * 0.25);
          node.vx += (dx / d) * f;
          node.vy += (dy / d) * f;
        }
      }
    };

    // ---- per-frame update ----
    const step = (t) => {
      const dt = lastT ? Math.min(50, t - lastT) : 16.7;
      lastT = t;
      const time = t / 1000;

      // pulse envelope — { type, ts } objects retrigger on every flash
      const p = pulseRef ? pulseRef.current : null;
      const pType = p ? p.type : null;
      const pKey = p ? p.ts : 0;
      if (pType !== pulseType || pKey !== pulseKey) {
        pulseType = pType;
        pulseKey = pKey;
        pulseStart = performance.now();
      }
      const age = (performance.now() - pulseStart) / 1000;
      let energy = 0;
      if (pulseType === 'typing') energy = Math.max(0, 1 - age / 0.45);
      else if (pulseType === 'error') energy = Math.max(0, 1 - age / 1.3);
      else if (pulseType === 'success') energy = Math.max(0, 1 - age / 1.1);

      // parallax target from pointer (gentle autonomous drift when idle)
      let tx = 0;
      let ty = 0;
      if (pointer.active) {
        tx = clamp((pointer.x - cssW / 2) / (cssW / 2), -1, 1);
        ty = clamp((pointer.y - cssH / 2) / (cssH / 2), -1, 1);
      }
      tx += Math.sin(time * 0.12) * 0.12;
      ty += Math.cos(time * 0.09) * 0.1;
      par.x += (tx - par.x) * 0.035;
      par.y += (ty - par.y) * 0.035;

      // ripples expand & fade
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i];
        rp.r += RIPPLE_SPEED * (dt / 16.7);
        rp.life -= (dt / 1000) / RIPPLE_LIFE;
        if (rp.life <= 0) ripples.splice(i, 1);
      }

      const margin = 40;
      const pr = POINTER_RADIUS;
      const pr2 = pr * pr;
      for (const node of nodes) {
        node.near = false;

        // gentle pointer attraction
        if (pointer.active) {
          const dx = pointer.x - node.x;
          const dy = pointer.y - node.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < pr2 && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const f = 1 - d / pr;
            node.vx += (dx / d) * f * 0.045;
            node.vy += (dy / d) * f * 0.045;
            node.x += (dx / d) * f * 0.1;
            node.y += (dy / d) * f * 0.1;
            node.near = true;
          }
        }

        // drift toward base velocity + integrate
        node.vx = node.vx * 0.985 + node.bx * 0.02;
        node.vy = node.vy * 0.985 + node.by * 0.02;
        node.x += node.vx * (dt / 16.7);
        node.y += node.vy * (dt / 16.7);

        if (node.x < -margin) node.x = cssW + margin;
        else if (node.x > cssW + margin) node.x = -margin;
        if (node.y < -margin) node.y = cssH + margin;
        else if (node.y > cssH + margin) node.y = -margin;
      }

      // pulse outputs consumed by drawFrame
      frameEnergy = energy;
      frameTime = time;
    };

    // ---- render ----
    const drawFrame = () => {
      ctx.clearRect(0, 0, cssW, cssH);
      const time = frameTime;
      const energy = frameEnergy;

      // pulse tint target
      let tint = null;
      let tintK = 0;
      if (pulseType === 'typing') { tint = accentRGB; tintK = 0.5 * energy; }
      else if (pulseType === 'error') { tint = errRGB; tintK = 0.6 * energy; }
      else if (pulseType === 'success') { tint = [77, 209, 160]; tintK = 0.65 * energy; }

      const mixInto = (base, out) => {
        if (!tint || tintK <= 0) { out[0] = base[0]; out[1] = base[1]; out[2] = base[2]; return out; }
        out[0] = base[0] + (tint[0] - base[0]) * tintK;
        out[1] = base[1] + (tint[1] - base[1]) * tintK;
        out[2] = base[2] + (tint[2] - base[2]) * tintK;
        return out;
      };
      mixInto(lineRGB, lineCol);
      mixInto(nodeRGB, nodeCol);
      mixInto(accentRGB, accentCol);

      const lineBoost = pulseType === 'error' ? 1 - 0.15 * energy : 1 + (pulseType ? 0.35 * energy : 0);
      const px = par.x * 26;
      const py = par.y * 20;

      // render positions (per-layer parallax)
      for (const node of nodes) {
        const k = LAYERS[node.layer].par;
        node.rx = node.x + px * k;
        node.ry = node.y + py * k;
      }

      // spatial hash grid on render coords (matches distance checks below)
      gridHead.fill(-1);
      const inv = 1 / LINK_DIST;
      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];
        const cx = clamp(Math.floor(node.rx * inv), 0, cols - 1);
        const cy = clamp(Math.floor(node.ry * inv), 0, rows - 1);
        node.cx = cx;
        node.cy = cy;
        const cell = cy * cols + cx;
        gridNext[i] = gridHead[cell];
        gridHead[cell] = i;
      }

      const nodeAlphaBase = darkTheme ? 0.8 : 0.58;
      const linkAlphaBase = lineMax;

      // ---- links ----
      ctx.lineWidth = 1;
      const lr = Math.round(lineCol[0]);
      const lg = Math.round(lineCol[1]);
      const lb = Math.round(lineCol[2]);
      const linkDist2 = LINK_DIST * LINK_DIST;

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        const x0 = Math.max(0, a.cx - 1);
        const x1 = Math.min(cols - 1, a.cx + 1);
        const y0 = Math.max(0, a.cy - 1);
        const y1 = Math.min(rows - 1, a.cy + 1);
        for (let gy = y0; gy <= y1; gy += 1) {
          for (let gx = x0; gx <= x1; gx += 1) {
            let j = gridHead[gy * cols + gx];
            while (j !== -1) {
              if (j > i) {
                const b = nodes[j];
                const dx = a.rx - b.rx;
                const dy = a.ry - b.ry;
                const d2 = dx * dx + dy * dy;
                if (d2 < linkDist2 && d2 > 0.01) {
                  const d = Math.sqrt(d2);
                  const aMul = (LAYERS[a.layer].aMul + LAYERS[b.layer].aMul) * 0.5;
                  let alpha = (1 - d / LINK_DIST) * linkAlphaBase * aMul * lineBoost;
                  if (energy > 0 && (a.near || b.near)) alpha *= 1 + 0.4 * energy;
                  if (alpha > 0.02) {
                    ctx.strokeStyle = `rgba(${lr},${lg},${lb},${alpha.toFixed(3)})`;
                    ctx.beginPath();
                    ctx.moveTo(a.rx, a.ry);
                    ctx.lineTo(b.rx, b.ry);
                    ctx.stroke();
                  }
                }
              }
              j = gridNext[j];
            }
          }
        }
      }

      // ---- pointer → nearest nodes links ----
      if (pointer.active) {
        nearIdx.fill(-1);
        nearD2.fill(Infinity);
        for (let i = 0; i < nodes.length; i += 1) {
          const node = nodes[i];
          const dx = pointer.x - node.rx;
          const dy = pointer.y - node.ry;
          const d2 = dx * dx + dy * dy;
          if (d2 < nearD2[POINTER_LINKS - 1]) {
            let k = POINTER_LINKS - 1;
            while (k > 0 && nearD2[k - 1] > d2) {
              nearD2[k] = nearD2[k - 1];
              nearIdx[k] = nearIdx[k - 1];
              k -= 1;
            }
            nearD2[k] = d2;
            nearIdx[k] = i;
          }
        }
        const ar = Math.round(accentCol[0]);
        const ag = Math.round(accentCol[1]);
        const ab = Math.round(accentCol[2]);
        for (let k = 0; k < POINTER_LINKS; k += 1) {
          const idx = nearIdx[k];
          if (idx === -1) break;
          const node = nodes[idx];
          const d = Math.sqrt(nearD2[k]);
          const alpha = clamp(0.62 - d / 900, 0.18, 0.62) * (1 + 0.3 * energy);
          ctx.strokeStyle = `rgba(${ar},${ag},${ab},${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(pointer.x, pointer.y);
          ctx.lineTo(node.rx, node.ry);
          ctx.stroke();
        }
      }

      // ---- ripples ----
      for (const rp of ripples) {
        ctx.strokeStyle = `rgba(${lr},${lg},${lb},${(rp.life * 0.28).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.lineWidth = 1;

      // ---- nodes ----
      const nr = Math.round(nodeCol[0]);
      const ng = Math.round(nodeCol[1]);
      const nb = Math.round(nodeCol[2]);
      const acr = Math.round(accentCol[0]);
      const acg = Math.round(accentCol[1]);
      const acb = Math.round(accentCol[2]);

      for (const node of nodes) {
        const p = LAYERS[node.layer];
        const tw = node.tw ? 0.78 + 0.22 * Math.sin(time * 1.3 + node.phase) : 1;
        const isAccent = node.glow;
        const cr = isAccent ? acr : nr;
        const cg = isAccent ? acg : ng;
        const cb = isAccent ? acb : nb;
        let alpha = nodeAlphaBase * p.aMul * (0.72 + 0.28 * tw) * (1 + 0.4 * energy);
        if (node.near) alpha = Math.min(1, alpha + 0.28);
        const rad = node.r * (0.88 + 0.24 * tw) * (1 + 0.18 * energy);

        // soft halo for accent / pointer-near / high-energy nodes
        const haloK = isAccent ? 1 : node.near ? 0.8 : energy > 0.45 ? energy : 0;
        if (haloK > 0) {
          const ha = (darkTheme ? 0.12 : 0.07) * haloK * p.aMul;
          ctx.fillStyle = `rgba(${cr},${cg},${cb},${ha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(node.rx, node.ry, rad * 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${cr},${cg},${cb},${(ha * 1.9).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(node.rx, node.ry, rad * 1.8, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${cr},${cg},${cb},${Math.min(1, alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(node.rx, node.ry, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const renderStatic = () => {
      step(0);
      drawFrame();
    };

    // ---- loop control ----
    const frame = (t) => {
      rafId = 0;
      if (reduced || document.hidden || !visible) return;
      step(t);
      drawFrame();
      rafId = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!reduced && !rafId && !document.hidden && visible) {
        rafId = requestAnimationFrame(frame);
      }
    };

    // ---- events ----
    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const onPointerDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
      spawnRipple(x, y);
      kick();
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const onPointerEnd = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') pointer.active = false;
    };

    const onPointerOut = (e) => {
      if (!e.relatedTarget) onPointerLeave();
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        kick();
      }
    };

    const onMotionChange = (e) => {
      reduced = e.matches;
      if (reduced) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        renderStatic();
      } else {
        kick();
      }
    };

    const onThemeChange = () => {
      readColors();
      if (reduced) renderStatic();
    };

    const colorMQ = window.matchMedia('(prefers-color-scheme: light)');
    const themeObserver = new MutationObserver(onThemeChange);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    colorMQ.addEventListener('change', onThemeChange);
    reducedMQ.addEventListener('change', onMotionChange);

    let io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((entries) => {
        const entry = entries[0];
        visible = entry ? entry.isIntersecting : true;
        if (!visible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        } else {
          kick();
        }
      });
      io.observe(canvas);
    }

    let ro = null;
    if ('ResizeObserver' in window && canvas.parentElement) {
      ro = new ResizeObserver(resize);
      ro.observe(canvas.parentElement);
    }
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerup', onPointerEnd, { passive: true });
    window.addEventListener('pointercancel', onPointerEnd, { passive: true });
    window.addEventListener('pointerout', onPointerOut);
    document.addEventListener('visibilitychange', onVisibility);

    readColors();
    resize();
    seed();
    gridNext = new Int32Array(nodes.length);
    if (reduced) {
      renderStatic();
    } else {
      kick();
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerup', onPointerEnd);
      window.removeEventListener('pointercancel', onPointerEnd);
      window.removeEventListener('pointerout', onPointerOut);
      document.removeEventListener('visibilitychange', onVisibility);
      reducedMQ.removeEventListener('change', onMotionChange);
      colorMQ.removeEventListener('change', onThemeChange);
      themeObserver.disconnect();
      if (io) io.disconnect();
      if (ro) ro.disconnect();
    };
  }, [pulseRef]);

  return <canvas ref={canvasRef} className="auth-canvas" aria-hidden="true" />;
};

export default NetworkBackground;
