// --- The Lost Christmas: Snowfall Particle Canvas & Seasonal Theme Manager ---
(function () {
  const XMAS_THEME_KEY = 'ctm_xmas_theme_enabled';
  let snowCanvas = null;
  let snowCtx = null;
  let flakes = [];
  let animId = null;
  let isEnabled = localStorage.getItem(XMAS_THEME_KEY) !== 'false'; // Default ON for seasonal expansion
  let isHollowed = false;

  function createFlake(randomY = false) {
    const isMobile = window.innerWidth < 680;
    return {
      x: Math.random() * window.innerWidth,
      y: randomY ? Math.random() * window.innerHeight : -10,
      r: (isMobile ? 1.2 : 1.5) + Math.random() * 2.8,
      speedY: 0.55 + Math.random() * 1.35,
      driftX: -0.35 + Math.random() * 0.7,
      wobble: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.55
    };
  }

  function resizeCanvas() {
    if (!snowCanvas) return;
    snowCanvas.width = window.innerWidth;
    snowCanvas.height = window.innerHeight;
  }

  function initSnowCanvas() {
    if (snowCanvas) return;
    snowCanvas = document.createElement('canvas');
    snowCanvas.id = 'xmas-snow-canvas';
    document.body.appendChild(snowCanvas);
    snowCtx = snowCanvas.getContext('2d');
    resizeCanvas();

    const count = window.innerWidth < 680 ? 42 : 85;
    flakes = Array.from({ length: count }, () => createFlake(true));

    window.addEventListener('resize', resizeCanvas);
  }

  function renderSnow() {
    if (!isEnabled || !snowCtx) return;
    snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.wobble += 0.02;
      f.y += f.speedY * (isHollowed ? 1.3 : 1);
      f.x += f.driftX + Math.sin(f.wobble) * 0.35;

      if (f.y > snowCanvas.height + 10) {
        flakes[i] = createFlake(false);
      } else if (f.x > snowCanvas.width + 10) {
        f.x = -10;
      } else if (f.x < -10) {
        f.x = snowCanvas.width + 10;
      }

      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fillStyle = isHollowed
        ? `rgba(140, 195, 255, ${f.alpha})`
        : `rgba(255, 255, 255, ${f.alpha})`;
      snowCtx.fill();
    }

    animId = requestAnimationFrame(renderSnow);
  }

  function applyChristmasTheme(enabled, hollowed = isHollowed) {
    isEnabled = Boolean(enabled);
    isHollowed = Boolean(hollowed);
    localStorage.setItem(XMAS_THEME_KEY, isEnabled ? 'true' : 'false');

    document.body.classList.toggle('xmas-theme', isEnabled);
    document.body.classList.toggle('xmas-hollowed', isEnabled && isHollowed);

    if (isEnabled) {
      initSnowCanvas();
      snowCanvas.style.display = 'block';
      if (!animId) animId = requestAnimationFrame(renderSnow);
    } else {
      if (snowCanvas) snowCanvas.style.display = 'none';
      if (animId) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    }

    const toggleBtn = document.getElementById('xmas-theme-toggle-btn');
    if (toggleBtn) {
      toggleBtn.textContent = isEnabled ? '❄️ Winter Theme: ON' : '❄️ Winter Theme: OFF';
    }
  }

  window.ChristmasTheme = {
    apply: applyChristmasTheme,
    toggle: () => applyChristmasTheme(!isEnabled, isHollowed),
    setHollowed: (val) => applyChristmasTheme(isEnabled, val),
    isEnabled: () => isEnabled,
    isHollowed: () => isHollowed
  };

  window.addEventListener('DOMContentLoaded', () => {
    // Inject compact Winter Theme toggle into HUD
    const hudGroup = document.querySelector('#hud .hud-group:last-child');
    if (hudGroup) {
      const btn = document.createElement('button');
      btn.id = 'xmas-theme-toggle-btn';
      btn.style.cssText =
        'background:rgba(46,213,115,0.16); border:1px solid rgba(46,213,115,0.45); color:#fff; border-radius:8px; padding:6px 10px; font-size:0.76rem; font-weight:800; cursor:pointer;';
      btn.addEventListener('click', () => window.ChristmasTheme.toggle());
      hudGroup.prepend(btn);
    }

    applyChristmasTheme(isEnabled, false);
  });
})();
