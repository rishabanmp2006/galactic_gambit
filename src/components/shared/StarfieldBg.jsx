import { useRef, useEffect } from 'react';

/**
 * Cinematic 3D Starfield Background
 * ---------------------------------
 * Layered canvas scene combining:
 *  - Deep-space nebula field (animated radial gradients, organic drift)
 *  - Parallax star layers with subpixel twinkle + cross-sparkle
 *  - Flowing aurora ribbons (bezier curves, additive blend)
 *  - Perspective horizon grid (Tron-style receding floor)
 *  - Volumetric light shafts (soft god-rays from above)
 *  - Shooting stars + occasional comet trails
 *
 * Fully GPU-friendly via `globalCompositeOperation` + cached offscreen math.
 */
export default function StarfieldBg() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationId;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let stars = [];
    let shootingStars = [];
    let nebulae = [];
    let auroraBands = [];
    let lightShafts = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initNebulae();
      initStars();
      initAurora();
      initShafts();
    }

    const W = () => window.innerWidth;
    const H = () => window.innerHeight;

    /* ---------- Nebulae ---------- */
    function initNebulae() {
      nebulae = [];
      const palette = [
        [99, 102, 241],   // indigo
        [0, 212, 255],    // cyan
        [168, 85, 247],   // violet
        [56, 189, 248],   // sky
        [14, 165, 233],   // cyan-2
      ];
      const count = 6;
      for (let i = 0; i < count; i++) {
        nebulae.push({
          x: Math.random() * W(),
          y: Math.random() * H() * 0.85,
          radius: Math.random() * 520 + 280,
          color: palette[i % palette.length],
          phase: Math.random() * Math.PI * 2,
          drift: Math.random() * 0.0008 + 0.0003,
          intensity: Math.random() * 0.025 + 0.015,
        });
      }
    }

    /* ---------- Stars ---------- */
    function initStars() {
      stars = [];
      const density = Math.floor((W() * H()) / 1800);
      const colors = [
        '#ffffff', '#e0e7ff', '#c7d2fe', '#a5b4fc',
        '#bae6fd', '#99f6e4', '#f0abfc', '#fde68a',
      ];
      for (let i = 0; i < density; i++) {
        const layer = Math.random();
        stars.push({
          x: Math.random() * W(),
          y: Math.random() * H(),
          size: Math.random() * 2.2 + 0.25,
          speed: Math.random() * 0.18 + 0.02,
          opacity: Math.random() * 0.85 + 0.15,
          twinkleSpeed: Math.random() * 0.025 + 0.004,
          twinklePhase: Math.random() * Math.PI * 2,
          layer: layer < 0.55 ? 0 : layer < 0.85 ? 1 : 2,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
    }

    /* ---------- Aurora ribbons ---------- */
    function initAurora() {
      auroraBands = [
        {
          y: 0.22,
          amp: 60,
          freq: 0.0025,
          speed: 0.00018,
          color: 'rgba(79, 195, 247, 0.045)',
          thickness: 160,
          phase: 0,
        },
        {
          y: 0.38,
          amp: 90,
          freq: 0.0018,
          speed: -0.00013,
          color: 'rgba(167, 139, 250, 0.038)',
          thickness: 210,
          phase: Math.PI / 2,
        },
        {
          y: 0.62,
          amp: 70,
          freq: 0.002,
          speed: 0.00022,
          color: 'rgba(99, 102, 241, 0.032)',
          thickness: 180,
          phase: Math.PI,
        },
      ];
    }

    /* ---------- Light shafts ---------- */
    function initShafts() {
      lightShafts = Array.from({ length: 3 }, (_, i) => ({
        x: 0.2 + i * 0.3,
        angle: -0.25 + (Math.random() - 0.5) * 0.1,
        width: 180 + Math.random() * 120,
        phase: Math.random() * Math.PI * 2,
        color: i % 2 === 0 ? 'rgba(79, 195, 247, 0.035)' : 'rgba(168, 85, 247, 0.035)',
      }));
    }

    /* ---------- Shooting stars ---------- */
    function maybeSpawnShootingStar() {
      if (Math.random() < 0.0035 && shootingStars.length < 3) {
        const fromLeft = Math.random() > 0.5;
        shootingStars.push({
          x: fromLeft ? -20 : W() + 20,
          y: Math.random() * H() * 0.6,
          speedX: (fromLeft ? 1 : -1) * (Math.random() * 7 + 5),
          speedY: Math.random() * 2.5 + 1.5,
          length: Math.random() * 100 + 60,
          life: 1,
          decay: Math.random() * 0.012 + 0.008,
          hue: Math.random() > 0.5 ? '212, 255' : '200, 230',
        });
      }
    }

    /* ---------- Draw helpers ---------- */
    function drawNebulae(t) {
      ctx.globalCompositeOperation = 'screen';
      nebulae.forEach(n => {
        const driftX = Math.sin(t * n.drift * 1.2 + n.phase) * 70;
        const driftY = Math.cos(t * n.drift + n.phase * 1.3) * 50;
        const breathe = 0.7 + Math.sin(t * 0.0009 + n.phase) * 0.3;
        const grad = ctx.createRadialGradient(
          n.x + driftX, n.y + driftY, 0,
          n.x + driftX, n.y + driftY, n.radius
        );
        const [r, g, b] = n.color;
        grad.addColorStop(0, `rgba(${r},${g},${b},${n.intensity * breathe})`);
        grad.addColorStop(0.45, `rgba(${r},${g},${b},${n.intensity * 0.35 * breathe})`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W(), H());
      });
      ctx.globalCompositeOperation = 'source-over';
    }

    function drawAurora(t) {
      ctx.globalCompositeOperation = 'screen';
      auroraBands.forEach(b => {
        const baseY = b.y * H();
        ctx.beginPath();
        ctx.moveTo(-50, baseY);
        for (let x = -50; x <= W() + 50; x += 14) {
          const y =
            baseY +
            Math.sin(x * b.freq + t * b.speed + b.phase) * b.amp +
            Math.sin(x * b.freq * 2.3 + t * b.speed * 1.4) * (b.amp * 0.35);
          ctx.lineTo(x, y);
        }
        // Gradient stroke for the ribbon
        const grad = ctx.createLinearGradient(0, baseY - b.thickness, 0, baseY + b.thickness);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(0.5, b.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = b.thickness;
        ctx.lineCap = 'round';
        ctx.filter = 'blur(20px)';
        ctx.stroke();
        ctx.filter = 'none';
      });
      ctx.globalCompositeOperation = 'source-over';
    }

    function drawLightShafts(t) {
      ctx.globalCompositeOperation = 'screen';
      lightShafts.forEach(s => {
        const cx = s.x * W() + Math.sin(t * 0.0004 + s.phase) * 40;
        const sway = Math.sin(t * 0.0006 + s.phase) * 0.05;
        const angle = s.angle + sway;
        ctx.save();
        ctx.translate(cx, -40);
        ctx.rotate(angle);
        const grad = ctx.createLinearGradient(0, 0, 0, H() * 1.4);
        grad.addColorStop(0, s.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.filter = 'blur(32px)';
        ctx.fillRect(-s.width / 2, 0, s.width, H() * 1.4);
        ctx.filter = 'none';
        ctx.restore();
      });
      ctx.globalCompositeOperation = 'source-over';
    }

    function drawPerspectiveGrid(t) {
      const horizonY = H() * 0.86;
      const vanishX = W() / 2 + Math.sin(t * 0.0003) * 14;
      const gridDepth = 18;
      const lineAlpha = 0.08;

      ctx.strokeStyle = `rgba(0, 212, 255, ${lineAlpha})`;
      ctx.lineWidth = 1;

      // Horizontal lines (depth)
      for (let i = 1; i <= gridDepth; i++) {
        const progress = Math.pow(i / gridDepth, 2.2);
        const y = horizonY + progress * (H() - horizonY);
        const alpha = lineAlpha * (1 - i / gridDepth) * 1.8;
        ctx.strokeStyle = `rgba(0, 212, 255, ${Math.max(alpha, 0.015)})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W(), y);
        ctx.stroke();
      }

      // Radial lines (toward vanishing point)
      const radialCount = 28;
      const offset = (t * 0.008) % (W() / radialCount);
      for (let i = -2; i <= radialCount + 2; i++) {
        const xBottom = (i * (W() / radialCount)) + offset;
        const dx = xBottom - vanishX;
        const alpha = 0.05 * (1 - Math.abs(dx) / (W() * 0.9));
        if (alpha <= 0) continue;
        ctx.strokeStyle = `rgba(0, 212, 255, ${alpha})`;
        ctx.beginPath();
        ctx.moveTo(vanishX, horizonY);
        ctx.lineTo(xBottom, H() + 20);
        ctx.stroke();
      }

      // Horizon glow
      const glow = ctx.createLinearGradient(0, horizonY - 60, 0, horizonY + 60);
      glow.addColorStop(0, 'rgba(0, 212, 255, 0)');
      glow.addColorStop(0.5, 'rgba(79, 195, 247, 0.12)');
      glow.addColorStop(1, 'rgba(0, 212, 255, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, horizonY - 60, W(), 120);

      // Horizon line itself
      ctx.strokeStyle = 'rgba(79, 195, 247, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(W(), horizonY);
      ctx.stroke();
    }

    function drawStars(t) {
      stars.forEach(star => {
        const twinkle = Math.sin(t * star.twinkleSpeed + star.twinklePhase);
        const currentOpacity = star.opacity * (0.35 + twinkle * 0.65);
        const layerMultiplier = [0.25, 0.55, 1][star.layer];
        const parallaxX = Math.sin(t * 0.0008) * 2 * layerMultiplier;

        star.y += star.speed * layerMultiplier;
        if (star.y > H() + 5) {
          star.y = -5;
          star.x = Math.random() * W();
        }

        const drawX = star.x + parallaxX;
        const drawSize = star.size * (star.layer === 2 ? 1.7 : star.layer === 1 ? 1.15 : 0.75);

        // Glow for brighter stars
        if (drawSize > 1.1) {
          ctx.beginPath();
          ctx.arc(drawX, star.y, drawSize * 4.5, 0, Math.PI * 2);
          ctx.fillStyle = star.color;
          ctx.globalAlpha = currentOpacity * 0.07;
          ctx.fill();
        }

        // Star core
        ctx.beginPath();
        ctx.arc(drawX, star.y, drawSize, 0, Math.PI * 2);
        ctx.fillStyle = star.color;
        ctx.globalAlpha = currentOpacity;
        ctx.fill();

        // Diffraction spikes for bright stars
        if (drawSize > 1.7 && twinkle > 0.25) {
          ctx.globalAlpha = currentOpacity * 0.35 * twinkle;
          ctx.strokeStyle = star.color;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(drawX - drawSize * 3.5, star.y);
          ctx.lineTo(drawX + drawSize * 3.5, star.y);
          ctx.moveTo(drawX, star.y - drawSize * 3.5);
          ctx.lineTo(drawX, star.y + drawSize * 3.5);
          ctx.stroke();
        }
      });
      ctx.globalAlpha = 1;
    }

    function drawShootingStars() {
      maybeSpawnShootingStar();
      shootingStars = shootingStars.filter(ss => ss.life > 0);
      shootingStars.forEach(ss => {
        const tailX = ss.x - (ss.speedX * ss.length) / 8;
        const tailY = ss.y - (ss.speedY * ss.length) / 8;

        const grad = ctx.createLinearGradient(ss.x, ss.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255,${ss.hue},${ss.life})`);
        grad.addColorStop(1, `rgba(255,${ss.hue},0)`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.8;
        ctx.globalAlpha = ss.life;
        ctx.beginPath();
        ctx.moveTo(ss.x, ss.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        // Head
        ctx.beginPath();
        ctx.arc(ss.x, ss.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.globalAlpha = ss.life;
        ctx.fill();

        // Head glow
        const headGrad = ctx.createRadialGradient(ss.x, ss.y, 0, ss.x, ss.y, 14);
        headGrad.addColorStop(0, `rgba(255,255,255,${ss.life * 0.8})`);
        headGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = headGrad;
        ctx.beginPath();
        ctx.arc(ss.x, ss.y, 14, 0, Math.PI * 2);
        ctx.fill();

        ss.x += ss.speedX;
        ss.y += ss.speedY;
        ss.life -= ss.decay;
      });
      ctx.globalAlpha = 1;
    }

    /* ---------- Master loop ---------- */
    let t = 0;
    function frame() {
      t += 16;
      ctx.clearRect(0, 0, W(), H());

      // Deep space base tint
      const base = ctx.createRadialGradient(
        W() * 0.5, H() * 0.45, 0,
        W() * 0.5, H() * 0.5, Math.max(W(), H()) * 0.8
      );
      base.addColorStop(0, 'rgba(8, 10, 32, 0.0)');
      base.addColorStop(1, 'rgba(2, 2, 10, 0.45)');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W(), H());

      drawNebulae(t);
      drawAurora(t);
      drawLightShafts(t);
      drawStars(t);
      drawPerspectiveGrid(t);
      drawShootingStars();

      animationId = requestAnimationFrame(frame);
    }

    resize();
    frame();
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
}
