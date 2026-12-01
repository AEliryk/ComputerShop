import { useEffect, useRef } from 'react';

export default function Background3D() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx    = canvas.getContext('2d');
    let raf;
    let t = 0;

    // ── Mouse parallax (smoothed with lerp) ─────────────
    let mx = 0.5, my = 0.5;
    let targetMx = 0.5, targetMy = 0.5;
    const onMouse = e => {
      targetMx = e.clientX / window.innerWidth;
      targetMy = e.clientY / window.innerHeight;
    };
    window.addEventListener('mousemove', onMouse);

    // ── Resize ───────────────────────────────────────────
    function resize() {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // ── Color palette ────────────────────────────────────
    const COLORS = [
      { r: 209, g: 254, b: 23  },   // acid yellow-green (accent)
      { r: 209, g: 254, b: 23  },   // accent × 2 (more weight)
      { r: 180, g: 255, b: 50  },   // slightly warmer green
      { r: 100, g: 255, b: 180 },   // cyan-mint
      { r: 255, g: 255, b: 255 },   // white
    ];

    function pickColor() {
      return COLORS[Math.floor(Math.random() * COLORS.length)];
    }

    function rgba(c, a) {
      return `rgba(${c.r},${c.g},${c.b},${a})`;
    }

    // ── Particles ────────────────────────────────────────
    const N = 130;
    const particles = Array.from({ length: N }, () => {
      const col = pickColor();
      return {
        x:    Math.random(),
        y:    Math.random() * 0.75,
        z:    Math.random(),
        vx:   (Math.random() - 0.5) * 0.00028,
        vy:   (Math.random() - 0.5) * 0.00022,
        vz:   (Math.random() - 0.5) * 0.00035,
        size: Math.random() * 2.2 + 0.6,
        col,
        phase: Math.random() * Math.PI * 2,
      };
    });

    // ── Shooting stars ───────────────────────────────────
    const STARS = 4;
    const stars = Array.from({ length: STARS }, () => newStar());

    function newStar() {
      return {
        x: Math.random(),
        y: Math.random() * 0.6,
        len:  0.08 + Math.random() * 0.14,
        speed: 0.004 + Math.random() * 0.006,
        alpha: 0,
        fade: 'in',
        col: pickColor(),
      };
    }

    // ── Orbital rings (3D-projected torus slices) ────────
    const RINGS = [
      { cx: 0.22, cy: 0.38, r: 0.09, tilt: 0.55, speed:  0.008, col: { r:209,g:254,b:23  }, phase: 0 },
      { cx: 0.78, cy: 0.42, r: 0.07, tilt: 0.4,  speed: -0.011, col: { r:100,g:255,b:180 }, phase: 2 },
      { cx: 0.5,  cy: 0.32, r: 0.12, tilt: 0.3,  speed:  0.006, col: { r:209,g:254,b:23  }, phase: 4 },
    ];

    // ── 3D Perspective grid ───────────────────────────────
    const GCOLS = 14, GROWS = 10;

    function projGrid(gx, gy, W, H, offX) {
      const horizon = H * 0.54;
      const fov     = 1.5;
      const depth   = gy;
      const scale   = fov / (fov + depth + 0.001);
      const sx = W * 0.5 + (gx - 0.5 + offX * 0.06) * W * scale * 1.5;
      const sy = horizon + (1 - scale) * H * 0.95;
      return { sx, sy, scale };
    }

    // ── Draw ─────────────────────────────────────────────
    function draw() {
      t += 0.004;
      mx += (targetMx - mx) * 0.05;
      my += (targetMy - my) * 0.05;
      const W = canvas.width;
      const H = canvas.height;

      ctx.clearRect(0, 0, W, H);

      // === FLOOR GRID ====================================
      const scroll = (t * 0.09) % (1 / GROWS);
      const parallaxX = (mx - 0.5) * 0.08;

      // Horizontal lines
      for (let r = 0; r <= GROWS + 1; r++) {
        const gy = r / GROWS - scroll;
        if (gy < 0 || gy > 1) continue;
        const p0 = projGrid(0, gy, W, H, parallaxX);
        const p1 = projGrid(1, gy, W, H, parallaxX);
        const alpha = Math.pow(gy, 1.1) * 0.55;
        const grd = ctx.createLinearGradient(p0.sx, p0.sy, p1.sx, p1.sy);
        grd.addColorStop(0,   `rgba(209,254,23,0)`);
        grd.addColorStop(0.3, `rgba(209,254,23,${alpha})`);
        grd.addColorStop(0.7, `rgba(100,255,180,${alpha * 0.8})`);
        grd.addColorStop(1,   `rgba(209,254,23,0)`);
        ctx.strokeStyle = grd;
        ctx.lineWidth   = 0.8 + gy * 0.6;
        ctx.beginPath();
        ctx.moveTo(p0.sx, p0.sy);
        ctx.lineTo(p1.sx, p1.sy);
        ctx.stroke();
      }

      // Vertical lines
      for (let c = 0; c <= GCOLS; c++) {
        const gx   = c / GCOLS;
        const pNear = projGrid(gx, 0.0, W, H, parallaxX);
        const pFar  = projGrid(gx, 1.0, W, H, parallaxX);
        const grd = ctx.createLinearGradient(pNear.sx, pNear.sy, pFar.sx, pFar.sy);
        grd.addColorStop(0,   'rgba(209,254,23,0.0)');
        grd.addColorStop(0.4, 'rgba(209,254,23,0.35)');
        grd.addColorStop(1,   'rgba(100,255,180,0.08)');
        ctx.strokeStyle = grd;
        ctx.lineWidth   = 0.6;
        ctx.beginPath();
        ctx.moveTo(pNear.sx, pNear.sy);
        ctx.lineTo(pFar.sx,  pFar.sy);
        ctx.stroke();
      }

      // Grid intersection glows
      for (let r = 1; r <= GROWS; r++) {
        const gy = r / GROWS - scroll;
        if (gy < 0.1 || gy > 1) continue;
        for (let c = 0; c <= GCOLS; c++) {
          if (Math.random() > 0.012) continue;   // sparse sparkles
          const gx = c / GCOLS;
          const pt = projGrid(gx, gy, W, H, parallaxX);
          const alpha = Math.pow(gy, 1.5) * 0.9;
          const grd2 = ctx.createRadialGradient(pt.sx, pt.sy, 0, pt.sx, pt.sy, 6);
          grd2.addColorStop(0, `rgba(209,254,23,${alpha})`);
          grd2.addColorStop(1, 'rgba(209,254,23,0)');
          ctx.fillStyle = grd2;
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // === HORIZON GLOW ==================================
      const hGrad = ctx.createLinearGradient(0, H * 0.44, 0, H * 0.62);
      hGrad.addColorStop(0,    'rgba(209,254,23,0.0)');
      hGrad.addColorStop(0.35, 'rgba(209,254,23,0.14)');
      hGrad.addColorStop(0.5,  'rgba(100,255,180,0.08)');
      hGrad.addColorStop(1,    'rgba(209,254,23,0.0)');
      ctx.fillStyle = hGrad;
      ctx.fillRect(0, H * 0.44, W, H * 0.18);

      // Wide horizon bloom
      const bloom = ctx.createRadialGradient(W * 0.5, H * 0.52, 0, W * 0.5, H * 0.52, W * 0.55);
      bloom.addColorStop(0,   'rgba(209,254,23,0.08)');
      bloom.addColorStop(0.4, 'rgba(100,255,180,0.03)');
      bloom.addColorStop(1,   'rgba(0,0,0,0)');
      ctx.fillStyle = bloom;
      ctx.fillRect(0, H * 0.3, W, H * 0.5);

      // === ORBITAL RINGS =================================
      RINGS.forEach(ring => {
        ring.phase += ring.speed * 0.016;
        const cx = ring.cx * W + (mx - 0.5) * W * 0.025;
        const cy = ring.cy * H + (my - 0.5) * H * 0.025;
        const rx = ring.r * W;
        const ry = rx * ring.tilt;

        const pts = 72;
        for (let i = 0; i < pts; i++) {
          const a0 = (i / pts) * Math.PI * 2 + ring.phase;
          const a1 = ((i + 1) / pts) * Math.PI * 2 + ring.phase;
          const x0 = cx + Math.cos(a0) * rx;
          const y0 = cy + Math.sin(a0) * ry;
          const x1 = cx + Math.cos(a1) * rx;
          const y1 = cy + Math.sin(a1) * ry;

          // Brightness based on angle — back half darker
          const brightness = Math.sin(a0 + ring.phase) * 0.5 + 0.5;
          const alpha = 0.15 + brightness * 0.65;

          ctx.strokeStyle = rgba(ring.col, alpha);
          ctx.lineWidth   = 1.5 + brightness * 1.5;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();

          // Bright dot at top of ring
          if (brightness > 0.95) {
            const grd = ctx.createRadialGradient(x0, y0, 0, x0, y0, 10);
            grd.addColorStop(0, rgba(ring.col, 0.9));
            grd.addColorStop(1, rgba(ring.col, 0));
            ctx.fillStyle = grd;
            ctx.beginPath();
            ctx.arc(x0, y0, 10, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });

      // === PARTICLES =====================================
      particles.forEach(p => {
        p.x += p.vx + (mx - 0.5) * 0.00008;
        p.y += p.vy + (my - 0.5) * 0.00006;
        p.z += p.vz;
        p.phase += 0.012;
        if (p.x < 0) p.x = 1; if (p.x > 1) p.x = 0;
        if (p.y < 0) p.y = 0.75; if (p.y > 0.75) p.y = 0;
        if (p.z < 0) p.z = 1; if (p.z > 1) p.z = 0;

        const pz   = 0.4 + p.z * 0.6;
        const px   = (p.x - 0.5) * W * pz + W * 0.5;
        const py   = p.y * H * 0.75;
        const r    = p.size * pz;
        const flicker = 0.75 + Math.sin(p.phase) * 0.25;
        const alpha   = (p.z * 0.7 + 0.15) * flicker;

        // Outer glow
        const gr = r * (p.col.r === 209 ? 9 : 6);
        const grd = ctx.createRadialGradient(px, py, 0, px, py, gr);
        grd.addColorStop(0,   rgba(p.col, alpha * 0.9));
        grd.addColorStop(0.25, rgba(p.col, alpha * 0.4));
        grd.addColorStop(1,   rgba(p.col, 0));
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(px, py, gr, 0, Math.PI * 2);
        ctx.fill();

        // Core dot
        ctx.beginPath();
        ctx.arc(px, py, Math.max(r, 0.5), 0, Math.PI * 2);
        ctx.fillStyle = rgba(p.col, Math.min(alpha * 1.4, 1));
        ctx.fill();
      });

      // === CONNECTIONS ===================================
      for (let i = 0; i < particles.length; i++) {
        const a  = particles[i];
        const az = 0.4 + a.z * 0.6;
        const ax = (a.x - 0.5) * W * az + W * 0.5;
        const ay = a.y * H * 0.75;

        for (let j = i + 1; j < particles.length; j++) {
          const b  = particles[j];
          const bz = 0.4 + b.z * 0.6;
          const bx = (b.x - 0.5) * W * bz + W * 0.5;
          const by = b.y * H * 0.75;

          const dx   = ax - bx;
          const dy   = ay - by;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const MAX  = 120;

          if (dist < MAX) {
            const alpha = (1 - dist / MAX) * 0.3;
            // Pick color based on closer particle
            const c = a.z > b.z ? a.col : b.col;
            ctx.strokeStyle = rgba(c, alpha);
            ctx.lineWidth   = (1 - dist / MAX) * 1.2;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();
          }
        }
      }

      // === SHOOTING STARS =================================
      stars.forEach((s, idx) => {
        if (s.fade === 'in') {
          s.alpha += 0.06;
          if (s.alpha >= 1) { s.alpha = 1; s.fade = 'move'; }
        } else if (s.fade === 'move') {
          s.x += s.speed;
          s.y += s.speed * 0.3;
          if (s.x > 1.1) { s.fade = 'out'; }
        } else {
          s.alpha -= 0.04;
          if (s.alpha <= 0) { stars[idx] = newStar(); return; }
        }

        const sx0 = s.x * W;
        const sy0 = s.y * H;
        const sx1 = (s.x - s.len) * W;
        const sy1 = (s.y - s.len * 0.3) * H;

        const grd = ctx.createLinearGradient(sx1, sy1, sx0, sy0);
        grd.addColorStop(0,   rgba(s.col, 0));
        grd.addColorStop(0.6, rgba(s.col, s.alpha * 0.5));
        grd.addColorStop(1,   rgba(s.col, s.alpha));
        ctx.strokeStyle = grd;
        ctx.lineWidth   = 1.5;
        ctx.beginPath();
        ctx.moveTo(sx0, sy0);
        ctx.lineTo(sx1, sy1);
        ctx.stroke();

        // Head flash
        const hGrd = ctx.createRadialGradient(sx0, sy0, 0, sx0, sy0, 8);
        hGrd.addColorStop(0, rgba(s.col, s.alpha));
        hGrd.addColorStop(1, rgba(s.col, 0));
        ctx.fillStyle = hGrd;
        ctx.beginPath();
        ctx.arc(sx0, sy0, 8, 0, Math.PI * 2);
        ctx.fill();
      });

      // === VIGNETTE ======================================
      const vg = ctx.createRadialGradient(W/2, H/2, H*0.15, W/2, H/2, H*0.95);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.82)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);

      raf = requestAnimationFrame(draw);
    }

    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize',    resize);
      window.removeEventListener('mousemove', onMouse);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        display: 'block',
      }}
    />
  );
}
