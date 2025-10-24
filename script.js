(() => {
  const canvas = document.getElementById("bgCanvas");
  const ctx = canvas.getContext("2d");
  const envelope = document.getElementById("envelope");
  const seal = document.getElementById("seal");

  window.addEventListener("load", () => {
    const bgAudio = new Audio("audio/whispers-of-eternity-ambient-piano-424923.mp3");
    bgAudio.volume = 0.7;
    bgAudio.loop = true;

    const playPromise = bgAudio.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        const resumeAudio = () => {
          bgAudio.play().catch(() => {});
          window.removeEventListener("click", resumeAudio);
          window.removeEventListener("keydown", resumeAudio);
        };
        window.addEventListener("click", resumeAudio);
        window.addEventListener("keydown", resumeAudio);
      });
    }
  });

  let w, h, particles = [];
  function resize() {
    w = canvas.width = innerWidth;
    h = canvas.height = innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);
  for (let i = 0; i < 80; i++) {
    particles.push({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 2 + 1,
      dx: (Math.random() - .5) * 0.6,
      dy: (Math.random() - .5) * 0.6,
      hue: Math.random() * 360
    });
  }
  function draw() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.x += p.dx; p.y += p.dy;
      if (p.x < 0 || p.x > w) p.dx *= -1;
      if (p.y < 0 || p.y > h) p.dy *= -1;
      ctx.beginPath();
      ctx.fillStyle = `hsla(${p.hue},80%,60%,.5)`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();


  let audioCtx, ready = false;
  function initAudio() {
    if (ready) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    ready = true;
  }
  function pop() {
    if (!ready) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(90, audioCtx.currentTime + 0.2);
    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.3, audioCtx.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + 0.3);
  }


  let opened = false;
  function openEnvelope() {
    if (opened) return;
    initAudio();
    opened = true;
    envelope.classList.add('open');
    pop();
    setTimeout(rustle, 150);
  }

  envelope.addEventListener('click', e => {
    const rect = envelope.getBoundingClientRect();
    const cx = e.clientX, cy = e.clientY;
    const inCenter = Math.hypot(cx - (rect.left + rect.width / 2), cy - (rect.top + rect.height * 0.48)) < 100;
    if (inCenter || e.target === seal) openEnvelope();
  });
  envelope.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openEnvelope();
    }
  });
  ['pointerdown', 'keydown'].forEach(ev => {
    window.addEventListener(ev, () => initAudio(), { once: true, passive: true });
  });
})();
