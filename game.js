const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const scoreEl = document.querySelector('#score');
const bestEl = document.querySelector('#best');
const startPanel = document.querySelector('#startPanel');
const gameOver = document.querySelector('#gameOver');
const finalScore = document.querySelector('#finalScore');
const startButton = document.querySelector('#startButton');
const restartButton = document.querySelector('#restartButton');

const state = { running: false, score: 0, best: Number(localStorage.getItem('neonDriftBest') || 0), playerX: 450, targetX: 450, rocks: [], particles: [], last: 0, spawnClock: 0, shake: 0 };
const keys = new Set();
bestEl.textContent = String(state.best).padStart(4, '0');

function fitCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(bounds.width * ratio); canvas.height = Math.round(bounds.height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}
function reset() {
  state.score = 0; state.playerX = canvas.clientWidth / 2; state.targetX = state.playerX;
  state.rocks = []; state.particles = []; state.spawnClock = 0; state.shake = 0;
  scoreEl.textContent = '0000'; gameOver.hidden = true; startPanel.hidden = true; state.running = true;
}
function asteroid() {
  const r = 18 + Math.random() * 32;
  state.rocks.push({ x: r + Math.random() * (canvas.clientWidth - r * 2), y: -r - 8, r, vy: 150 + Math.random() * 105 + Math.min(state.score * 1.1, 200), spin: Math.random() * 6.3, turn: (Math.random() - .5) * 2, hue: Math.random() > .5 ? 276 : 205 });
}
function burst(x, y, color, count = 22) { for (let i = 0; i < count; i++) state.particles.push({ x, y, vx: (Math.random() - .5) * 280, vy: (Math.random() - .5) * 280, life: .35 + Math.random() * .5, color }); }
function drawShip(x, y) {
  ctx.save(); ctx.translate(x, y); ctx.shadowBlur = 24; ctx.shadowColor = '#50e5ff';
  const ship = new Path2D('M 0 -28 L 17 22 L 0 14 L -17 22 Z'); ctx.fillStyle = '#88f2ff'; ctx.fill(ship); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.stroke(ship);
  ctx.fillStyle = '#0e63bd'; ctx.beginPath(); ctx.moveTo(0,-18); ctx.lineTo(7,10); ctx.lineTo(-7,10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a8f7ff'; ctx.fillRect(-3, -10, 6, 14); ctx.restore();
}
function drawRock(rock) {
  ctx.save(); ctx.translate(rock.x, rock.y); ctx.rotate(rock.spin); ctx.shadowBlur = 14; ctx.shadowColor = `hsl(${rock.hue} 100% 58%)`;
  ctx.fillStyle = '#1b1235'; ctx.strokeStyle = `hsl(${rock.hue} 100% 69%)`; ctx.lineWidth = 2; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const radius = rock.r * (.72 + (Math.sin(i * 11 + rock.r) + 1) * .13); i ? ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius) : ctx.moveTo(Math.cos(a) * radius, Math.sin(a) * radius); } ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.globalAlpha = .35; ctx.fillStyle = '#05021b'; ctx.beginPath(); ctx.arc(-rock.r*.18, -rock.r*.1, rock.r*.23, 0, Math.PI*2); ctx.fill(); ctx.restore();
}
function draw(now) {
  const width = canvas.clientWidth, height = canvas.clientHeight;
  ctx.clearRect(0, 0, width, height);
  ctx.save(); ctx.translate((Math.random()-.5)*state.shake, (Math.random()-.5)*state.shake);
  for (let i = 0; i < 75; i++) { const x = (i * 73) % width, y = (i * 137 + now * .018 * (1 + i % 3)) % height; ctx.fillStyle = `rgba(170,220,255,${.22 + (i%5)*.09})`; ctx.fillRect(x, y, i%4 ? 1 : 2, i%4 ? 1 : 2); }
  state.rocks.forEach(drawRock); drawShip(state.playerX, height - 70);
  state.particles.forEach(p => { ctx.globalAlpha = Math.max(p.life, 0); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, 3, 3); }); ctx.restore();
}
function gameLoop(timestamp) {
  const delta = Math.min((timestamp - state.last) / 1000 || 0, .04); state.last = timestamp;
  if (state.running) {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    const direction = (keys.has('ArrowLeft') || keys.has('a')) ? -1 : (keys.has('ArrowRight') || keys.has('d')) ? 1 : 0;
    if (direction) state.targetX += direction * 430 * delta;
    state.targetX = Math.max(29, Math.min(width - 29, state.targetX)); state.playerX += (state.targetX - state.playerX) * Math.min(1, delta * 10);
    state.spawnClock += delta; if (state.spawnClock > Math.max(.32, .9 - state.score / 750)) { asteroid(); state.spawnClock = 0; }
    state.score += delta * 10; scoreEl.textContent = String(Math.floor(state.score)).padStart(4, '0');
    state.rocks.forEach(r => { r.y += r.vy * delta; r.spin += r.turn * delta; }); state.rocks = state.rocks.filter(r => r.y < height + r.r);
    const shipY = height - 70;
    for (const rock of state.rocks) if (Math.hypot(rock.x - state.playerX, rock.y - shipY) < rock.r + 17) { endRun(); break; }
  }
  state.particles.forEach(p => { p.x += p.vx * delta; p.y += p.vy * delta; p.life -= delta; }); state.particles = state.particles.filter(p => p.life > 0); state.shake *= .86;
  draw(timestamp); requestAnimationFrame(gameLoop);
}
function endRun() { state.running = false; state.shake = 15; burst(state.playerX, canvas.clientHeight - 70, '#b35cff', 42); const score = Math.floor(state.score); if (score > state.best) { state.best = score; localStorage.setItem('neonDriftBest', score); bestEl.textContent = String(score).padStart(4, '0'); } finalScore.textContent = `Score: ${String(score).padStart(4, '0')}`; gameOver.hidden = false; }
document.addEventListener('keydown', event => { if (['ArrowLeft','ArrowRight','a','d'].includes(event.key)) { keys.add(event.key); event.preventDefault(); } if (event.key === ' ' && !state.running) reset(); });
document.addEventListener('keyup', event => keys.delete(event.key));
canvas.addEventListener('pointerdown', e => { state.targetX = e.offsetX; if (!state.running && startPanel.hidden) reset(); }); canvas.addEventListener('pointermove', e => { if (e.buttons) state.targetX = e.offsetX; });
startButton.addEventListener('click', reset); restartButton.addEventListener('click', reset); window.addEventListener('resize', fitCanvas); fitCanvas(); requestAnimationFrame(gameLoop);
