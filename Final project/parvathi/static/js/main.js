// Subtle emphasis when result appears
(function () {
  const box = document.getElementById('resultBox');
  if (!box) return;
  box.style.willChange = 'transform, opacity';
  box.animate(
    [
      { transform: 'scale(0.98)', opacity: 0 },
      { transform: 'scale(1.02)', opacity: 1 },
      { transform: 'scale(1)', opacity: 1 }
    ],
    { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' }
  );
})();

// Button ripple (no heavy libs)
document.addEventListener('click', function (e) {
  const btn = e.target.closest('.button');
  if (!btn) return;
  const circle = document.createElement('span');
  const diameter = Math.max(btn.clientWidth, btn.clientHeight);
  circle.style.width = circle.style.height = diameter + 'px';
  circle.style.position = 'absolute';
  circle.style.borderRadius = '50%';
  circle.style.left = e.clientX - btn.getBoundingClientRect().left - diameter / 2 + 'px';
  circle.style.top = e.clientY - btn.getBoundingClientRect().top - diameter / 2 + 'px';
  circle.style.background = 'rgba(255,255,255,0.25)';
  circle.style.transform = 'scale(0)';
  circle.style.pointerEvents = 'none';
  circle.style.animation = 'ripple .6s ease-out forwards';
  btn.style.position = 'relative';
  btn.style.overflow = 'hidden';
  btn.appendChild(circle);
  setTimeout(() => circle.remove(), 650);
});

// Inject ripple keyframes once
(function injectRipple() {
  const id = 'ripple-anim-style';
  if (document.getElementById(id)) return;
  const style = document.createElement('style');
  style.id = id;
  style.textContent = `@keyframes ripple { to { transform: scale(2.5); opacity: 0; } }`;
  document.head.appendChild(style);
})();

// Background popup particles
(function popSpawner() {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  const colors = ['c1','c2','c3'];
  const root = document.body;

  function spawn() {
    const el = document.createElement('div');
    const size = Math.floor(Math.random() * 14) + 8; // 8..22px
    const dur = (Math.random() * 0.9 + 1.2).toFixed(2); // 1.2..2.1s
    const color = colors[Math.floor(Math.random() * colors.length)];

    el.className = `pop ${color}`;
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.left = Math.floor(Math.random() * 100) + 'vw';
    el.style.top = Math.floor(Math.random() * 100) + 'vh';
    el.style.animationDuration = dur + 's';
    el.style.zIndex = 0; // stay behind content

    root.appendChild(el);
    setTimeout(() => el.remove(), parseFloat(dur) * 1000 + 80);
  }

  // Gentle cadence, small bursts
  setInterval(() => {
    const burst = Math.random() < 0.4 ? 3 : 1; // occasional burst
    for (let i = 0; i < burst; i++) {
      setTimeout(spawn, i * 90);
    }
  }, 700);
})();

// Charts removed per request

// Animate result value count-up if present
(function animateResult() {
  const box = document.getElementById('resultBox');
  if (!box) return;
  const text = box.textContent || '';
  const match = text.match(/([-+]?[0-9]*\.?[0-9]+)/);
  if (!match) return;
  const target = parseFloat(match[1]);
  if (isNaN(target)) return;

  const prefix = text.slice(0, match.index);
  const suffix = text.slice(match.index + match[1].length);

  const start = 0;
  const duration = 900;
  const startTime = performance.now();
  function tick(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = t < 0.5 ? 2*t*t : -1 + (4 - 2*t)*t; // easeInOutQuad
    const val = start + (target - start) * eased;
    box.textContent = `${prefix}${val.toFixed(2)}${suffix}`;
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

