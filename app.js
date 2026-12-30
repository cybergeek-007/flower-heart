(() => {
  'use strict';
  const canvas = document.getElementById('art');
  const ctx = canvas.getContext('2d', { alpha: false });
  const story = document.getElementById('story');
  const pauseButton = document.getElementById('sound-toggle');
  const replayButton = document.getElementById('replay');
  const fullscreenButton = document.getElementById('fullscreen');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TWO_PI = Math.PI * 2;
  const FLOWERS = 5736;
  let seed = 2907;
  const random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
  const flowers = [];
  const dust = Array.from({ length: 180 }, () => ({ x: random(), y: random(), r: .3 + random() * 1.5, phase: random() * TWO_PI }));
  let width = 0, height = 0, pixelRatio = 1, start = performance.now(), pausedAt = null, previousStage = -1;

  // Seed points inside the classic implicit heart curve. Its floral surface is
  // generated in the browser; no images, video, or packages are required.
  while (flowers.length < FLOWERS) {
    const x = random() * 2.7 - 1.35;
    const y = random() * 2.6 - 1.25;
    const a = x * x + y * y - 1;
    if (a * a * a - x * x * y * y * y > 0) continue;
    flowers.push({ x, y, depth: random(), spin: random() * TWO_PI,
      size: .6 + random() * .9, color: random(), phase: random() * TWO_PI });
  }
  flowers.sort((a, b) => a.depth - b.depth);
  const layer = document.createElement('canvas');
  layer.width = layer.height = 1200;
  const layerContext = layer.getContext('2d');

  function resize() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function bloom(target, x, y, radius, flower, glow) {
    const hue = flower.color > .965 ? 42 : flower.color > .88 ? 322 : 347;
    const light = 45 + flower.depth * 24;
    const saturation = flower.color > .965 ? 84 : 76;
    target.save();
    target.translate(x, y);
    target.rotate(flower.spin);
    target.strokeStyle = `hsla(${hue}, ${saturation}%, ${light}%, ${.48 + flower.depth * .45})`;
    target.lineWidth = Math.max(.5, radius * .19);
    target.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const angle = i * TWO_PI / 6;
      const dx = Math.cos(angle), dy = Math.sin(angle);
      target.beginPath();
      target.moveTo(0, 0);
      target.quadraticCurveTo(dx * radius * .5 - dy * radius * .32,
        dy * radius * .5 + dx * radius * .32, dx * radius * 1.35, dy * radius * 1.35);
      target.stroke();
    }
    if (glow) {
      target.fillStyle = `rgba(255, 186, 165, ${.4 + flower.depth * .5})`;
      target.beginPath(); target.arc(0, 0, Math.max(.55, radius * .18), 0, TWO_PI); target.fill();
    }
    target.restore();
  }

  for (const f of flowers) {
    const scale = layer.width * .39;
    const x = layer.width / 2 + f.x * scale * (1 + .055 * (f.depth - .5));
    const y = layer.height / 2 - f.y * scale * (1 + .055 * (f.depth - .5));
    const radius = layer.width * .0039 * f.size * (.65 + f.depth * .55);
    bloom(layerContext, x, y, radius, f, f.depth > .7);
  }

  function blueFlower(x, y, size, opacity, t) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(x, y);
    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, size * 3.5);
    halo.addColorStop(0, 'rgba(65, 160, 255, .48)');
    halo.addColorStop(.5, 'rgba(35, 86, 220, .13)');
    halo.addColorStop(1, 'rgba(35, 86, 220, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, 0, size * 3.5, 0, TWO_PI); ctx.fill();
    ctx.rotate(Math.sin(t * .45) * .05);
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate(i * TWO_PI / 8);
      const grad = ctx.createLinearGradient(0, 0, 0, -size * 1.25);
      grad.addColorStop(0, '#2d56aa'); grad.addColorStop(.6, '#347de1'); grad.addColorStop(1, '#b9dbff');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-size * .58, -size * .34, -size * .46, -size * 1.06, 0, -size * 1.22);
      ctx.bezierCurveTo(size * .46, -size * 1.06, size * .58, -size * .34, 0, 0);
      ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = '#e5f5ff'; ctx.beginPath(); ctx.arc(0, 0, size * .18, 0, TWO_PI); ctx.fill();
    ctx.restore();
  }

  function updateStory(seconds) {
    const stage = seconds < 4 ? 0 : seconds < 8 ? 1 : 2;
    if (stage === previousStage) return;
    previousStage = stage;
    story.textContent = [
      '5,736 flowers, planted one by one...',
      'deep inside, one rare bloom waits...',
      'this heart only beats for you ♥'
    ][stage];
  }

  function draw(now) {
    requestAnimationFrame(draw);
    if (pausedAt !== null) return;
    const t = reduceMotion ? 10 : (now - start) / 1000;
    updateStory(t);
    const mobile = width <= 800;
    const size = Math.min(height * (mobile ? .58 : .72), width * (mobile ? .83 : .50), 690);
    const centerX = width * (mobile ? .52 : .69);
    const centerY = height * (mobile ? .39 : .50);
    const beat = 1 + .025 * Math.exp(-Math.pow((t % 1 - .13) / .075, 2))
      + .014 * Math.exp(-Math.pow((t % 1 - .35) / .08, 2));

    ctx.fillStyle = '#09040b'; ctx.fillRect(0, 0, width, height);
    const background = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, size * 1.15);
    background.addColorStop(0, '#301020'); background.addColorStop(.36, '#1b0917');
    background.addColorStop(1, '#09040b');
    ctx.fillStyle = background; ctx.fillRect(0, 0, width, height);

    for (const mote of dust) {
      const x = mote.x * width, y = mote.y * height;
      const alpha = .1 + .25 * (.5 + .5 * Math.sin(t * .8 + mote.phase));
      ctx.fillStyle = `rgba(255, 159, 195, ${alpha})`;
      ctx.beginPath(); ctx.arc(x, y, mote.r, 0, TWO_PI); ctx.fill();
    }

    ctx.save(); ctx.translate(centerX, centerY);
    ctx.scale(size * .39 * beat, -size * .39 * beat);
    // A faint silhouette under the blooms makes the heart read clearly at small sizes.
    ctx.beginPath();
    for (let i = 0; i <= 360; i++) {
      const a = i * TWO_PI / 360;
      const x = 16 * Math.sin(a) ** 3 / 18;
      const y = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 18;
      if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fillStyle = 'rgba(78, 13, 38, .34)'; ctx.fill();
    ctx.restore();

    const appear = Math.min(1, t / 2.5);
    ctx.globalAlpha = appear;
    ctx.drawImage(layer, centerX - size * beat / 2, centerY - size * beat / 2, size * beat, size * beat);
    ctx.globalAlpha = 1;

    const reveal = Math.max(0, Math.min(1, (t - 5.3) / 2.2));
    if (reveal) blueFlower(centerX, centerY + size * .10, size * .07 * reveal, reveal, t);
  }

  pauseButton.addEventListener('click', () => {
    if (pausedAt === null) { pausedAt = performance.now(); pauseButton.textContent = '▶'; pauseButton.title = 'Resume animation'; pauseButton.setAttribute('aria-label', 'Resume animation'); }
    else { start += performance.now() - pausedAt; pausedAt = null; pauseButton.textContent = 'Ⅱ'; pauseButton.title = 'Pause animation'; pauseButton.setAttribute('aria-label', 'Pause animation'); }
  });
  replayButton.addEventListener('click', () => { start = performance.now(); pausedAt = null; previousStage = -1; pauseButton.textContent = 'Ⅱ'; pauseButton.setAttribute('aria-label', 'Pause animation'); });
  fullscreenButton.addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else document.getElementById('experience').requestFullscreen(); });
  document.addEventListener('keydown', event => {
    if (event.key.toLowerCase() === 'r') replayButton.click();
    if (event.key.toLowerCase() === 'f') fullscreenButton.click();
    if (event.key === 'Escape' && document.fullscreenElement) document.exitFullscreen();
  });
  window.addEventListener('resize', resize);
  resize(); requestAnimationFrame(draw);
})();
