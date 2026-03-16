/* ============================================
   CURSOR PERSONALIZADO
   ============================================ */
const cursor = document.getElementById('cursor');
document.addEventListener('mousemove', e => {
  cursor.style.left = e.clientX + 'px';
  cursor.style.top  = e.clientY + 'px';
});


/* ============================================
   PARTÍCULAS (canvas)
   ============================================ */
const canvas = document.getElementById('particleCanvas');
const ctx    = canvas.getContext('2d');

canvas.width  = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
});

const colors = ['#D4AF37','#F5D060','#C0C0C0','#E8E8E8','#A8830A','#FFFFFF','#FFD700'];

class Particle {
  constructor() { this.reset(); }

  reset() {
    this.x        = Math.random() * canvas.width;
    this.y        = Math.random() * canvas.height;
    this.size     = Math.random() * 3 + 1;
    this.color    = colors[Math.floor(Math.random() * colors.length)];
    this.vx       = (Math.random() - 0.5) * 0.4;
    this.vy       = -Math.random() * 0.8 - 0.2;
    this.alpha    = Math.random() * 0.6 + 0.2;
    this.shape    = Math.random() > 0.5 ? 'circle' : 'diamond';
    this.rotation = Math.random() * Math.PI * 2;
    this.rotSpeed = (Math.random() - 0.5) * 0.03;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle   = this.color;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    if (this.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(0, 0, this.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Diamante
      ctx.beginPath();
      ctx.moveTo(0, -this.size * 1.5);
      ctx.lineTo(this.size, 0);
      ctx.lineTo(0, this.size * 1.5);
      ctx.lineTo(-this.size, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  update() {
    this.x        += this.vx;
    this.y        += this.vy;
    this.rotation += this.rotSpeed;
    if (this.y < -10 || this.x < -10 || this.x > canvas.width + 10) {
      this.reset();
    }
  }
}

const particles = [];
for (let i = 0; i < 120; i++) particles.push(new Particle());

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(animate);
}
animate();


/* ============================================
   GLOBOS FLOTANTES
   ============================================ */
const balloonEmojis = ['🎈','🎊','✨','🎉','⭐','💫'];

function spawnBalloon() {
  const el        = document.createElement('div');
  el.className    = 'balloon';
  el.textContent  = balloonEmojis[Math.floor(Math.random() * balloonEmojis.length)];
  el.style.left   = Math.random() * 95 + 'vw';
  el.style.fontSize = (1.5 + Math.random() * 2) + 'rem';

  const dur = 8 + Math.random() * 10;
  el.style.animationDuration = dur + 's';
  el.style.animationDelay    = Math.random() * 2 + 's';

  document.getElementById('balloons').appendChild(el);
  setTimeout(() => el.remove(), (dur + 2) * 1000);
}

setInterval(spawnBalloon, 1500);


/* ============================================
   ANIMACIÓN DE TARJETAS (scroll)
   ============================================ */
const cards = document.querySelectorAll('.wish-card');
const observer = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 200);
    }
  });
}, { threshold: 0.2 });

cards.forEach(card => observer.observe(card));


/* ============================================
   MÚSICA — Web Audio API "Feliz Cumpleaños"
   ============================================ */
let audioCtx  = null;
let isPlaying = false;
let gainNode  = null;

// Notas: [frecuencia Hz, duración en segundos]
const happyBirthday = [
  [392,0.4],[392,0.2],[440,0.6],[392,0.6],[523,0.6],[494,1.2],
  [392,0.4],[392,0.2],[440,0.6],[392,0.6],[587,0.6],[523,1.2],
  [392,0.4],[392,0.2],[784,0.6],[659,0.6],[523,0.6],[494,0.6],[440,1],
  [698,0.4],[698,0.2],[659,0.6],[523,0.6],[587,0.6],[523,1.4]
];

function playTone(freq, duration, time, ac, gain) {
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.connect(env);
  env.connect(gain);
  osc.frequency.value = freq;
  osc.type = 'triangle';
  env.gain.setValueAtTime(0, time);
  env.gain.linearRampToValueAtTime(0.4, time + 0.02);
  env.gain.exponentialRampToValueAtTime(0.001, time + duration - 0.05);
  osc.start(time);
  osc.stop(time + duration);
}

function playSong() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  gainNode = audioCtx.createGain();
  gainNode.gain.value = 0.6;
  gainNode.connect(audioCtx.destination);

  let t = audioCtx.currentTime + 0.1;
  happyBirthday.forEach(([freq, dur]) => {
    playTone(freq, dur * 0.85, t, audioCtx, gainNode);
    t += dur;
  });

  // Repetir en bucle
  const totalDur = happyBirthday.reduce((acc, n) => acc + n[1], 0);
  setTimeout(() => { if (isPlaying) playSong(); }, totalDur * 1000);
}

function toggleMusic() {
  const btn   = document.getElementById('musicBtn');
  const label = document.getElementById('musicLabel');

  if (!isPlaying) {
    isPlaying = true;
    btn.textContent = '🎶';
    btn.classList.add('playing');
    label.textContent = '♪ Sonando';
    playSong();
  } else {
    isPlaying = false;
    btn.textContent = '🎵';
    btn.classList.remove('playing');
    label.textContent = '▶ Reproducir';
    if (audioCtx) {
      gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.3);
      setTimeout(() => { audioCtx.close(); audioCtx = null; }, 400);
    }
  }
}


/* ============================================
   EXPLOSIÓN DE PARTÍCULAS AL HACER CLIC
   ============================================ */
document.addEventListener('click', e => {
  for (let i = 0; i < 15; i++) {
    const burst = new Particle();
    burst.x     = e.clientX;
    burst.y     = e.clientY;
    burst.vx    = (Math.random() - 0.5) * 4;
    burst.vy    = (Math.random() - 0.5) * 4;
    burst.alpha = 0.9;
    burst.size  = Math.random() * 4 + 2;
    particles.push(burst);
  }
  // Limpiar el exceso después de 3 segundos
  setTimeout(() => particles.splice(120), 3000);
});