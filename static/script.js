let W, H, PRIZE, MAX_CHANCE;
let state = [], leftChance = MAX_CHANCE, gameOver = false;

// ==================== 加载外部 HTML 文件 ====================
let intactHTML = '';
let crackedHTML = '';
let nullHTML = '';
let prizeHTML = '';
let assetsLoaded = false;
let revealing = false;

function loadConfig() {
  return fetch('/static/config.json')
    .then(res => res.json())
    .then(cfg => {
      W = cfg.W;
      H = cfg.H;
      Gap = cfg.GAP
      EggSize = cfg.EGG_SIZE
      PRIZE = cfg.PRIZE;
      MAX_CHANCE = W * H - PRIZE;

      document.documentElement.style.setProperty('--cols', W);
      document.documentElement.style.setProperty('--gap', Gap + 'px');
      document.documentElement.style.setProperty('--egg-size', EggSize + 'px');
    });
}

function loadAssets() {
  const base = '/static/assets/';
  return Promise.all([
    fetch(base + 'intact.html').then(res => res.ok ? res.text() : Promise.reject()),
    fetch(base + 'cracked.html').then(res => res.ok ? res.text() : Promise.reject()),
    fetch(base + 'prize.html').then(res => res.ok ? res.text() : Promise.reject()),
    fetch(base + 'null.html').then(res => res.ok ? res.text() : Promise.reject())
  ]).then(([intact, cracked, prize, nullPage]) => {
    intactHTML = intact;
    crackedHTML = cracked;
    prizeHTML = prize;
    nullHTML = nullPage;
  });
}

function buildPips() {
  const row = document.getElementById('pipRow');
  row.innerHTML = '';
  for (let i = 0; i < MAX_CHANCE; i++) {
    const d = document.createElement('div');
    d.className = 'pip active';
    d.id = `pip-${i}`;
    row.appendChild(d);
  }
}

function updatePip(usedCount) {
  const pip = document.getElementById(`pip-${MAX_CHANCE - usedCount}`);
  if (pip) { pip.classList.remove('active'); pip.classList.add('used'); }
}

function buildGrid() {
  const grid = document.getElementById('eggGrid');
  grid.innerHTML = '';
  state = [];
  for (let r = 0; r < H; r++) {
    state.push([]);
    for (let c = 0; c < W; c++) {
      state[r].push(0);
      const cell = document.createElement('div');
      cell.className = 'egg-cell';
      cell.id = `cell-${r}-${c}`;
      const btn = document.createElement('button');
      btn.className = 'egg-btn';
      btn.id = `btn-${r}-${c}`;
      btn.innerHTML = intactHTML;
      btn.addEventListener('click', () => clickEgg(r, c));
      cell.appendChild(btn);
      grid.appendChild(cell);
    }
  }
}

function burstConfetti(cell) {
  const colors = ['#ffd700','#ff6b6b','#4ecdc4','#f9ca24','#f0932b','#a29bfe'];
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('div');
    const angle = (i / 18) * 360;
    const dist = 28 + Math.random() * 38;
    const dx = Math.cos(angle * Math.PI / 180) * dist;
    const dy = Math.sin(angle * Math.PI / 180) * dist;
    p.style.cssText = `position:absolute;left:50%;top:50%;width:${4+Math.random()*6}px;height:${4+Math.random()*6}px;border-radius:2px;background:${colors[i%colors.length]};pointer-events:none;z-index:5;`;
    cell.appendChild(p);
    p.animate([
      { opacity:1, transform:`translate(-50%,-50%) translate(0,0) rotate(0deg) scale(1)` },
      { opacity:0, transform:`translate(-50%,-50%) translate(${dx}px,${dy}px) rotate(${Math.random()*360}deg) scale(0.1)` }
    ], { duration:650, easing:'cubic-bezier(0,.9,.57,1)', fill:'forwards' });
    setTimeout(() => p.remove(), 700);
  }
}

function clickEgg(r, c) {
  if (state[r][c] !== 0 || leftChance <= 0 || gameOver) return;
  state[r][c] = -1;
  leftChance--;

  const btn = document.getElementById(`btn-${r}-${c}`);
  const cell = document.getElementById(`cell-${r}-${c}`);

  btn.disabled = true;

  const hammer = document.createElement('div');
  hammer.className = 'hammer-overlay';
  hammer.textContent = '🔨';
  btn.innerHTML = crackedHTML;
  cell.appendChild(hammer);

  cell.classList.add('shake');
  setTimeout(() => cell.classList.remove('shake'), 250);

  updatePip(MAX_CHANCE - leftChance);

  setTimeout(() => {
    hammer.remove();
    setTimeout(() => {
      btn.innerHTML = nullHTML;

      if (leftChance === 0) {
        gameOver = true;
        revealAll();
      }
    }, 250);
  }, 400);
}

function revealAll() {
  if (revealing) return;
  revealing = true;

  document.getElementById('resultMsg').textContent = '奖品就在未打开的蛋里……';

  for (let r = 0; r < H; r++) {
    for (let c = 0; c < W; c++) {
      const btn = document.getElementById(`btn-${r}-${c}`);
      const cell = document.getElementById(`cell-${r}-${c}`);

      btn.disabled = true;

      if (state[r][c] === 0) {
        btn.innerHTML = prizeHTML;
        burstConfetti(cell);
        setTimeout(() => {
          cell.classList.add('shake');
          setTimeout(() => cell.classList.remove('shake'), 500);
        }, 800);
      } else {
        btn.innerHTML = nullHTML;
      }
    }
  }

  setTimeout(() => document.getElementById('overlay').classList.add('show'), 1600);
}

function spawnParticles() {
  const p = document.getElementById('particles');
  p.innerHTML = '';
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('div');
    s.className = 'spark';
    s.style.cssText = `left:${Math.random()*100}%;bottom:${Math.random()*30}%;animation-delay:${Math.random()*3}s;animation-duration:${2+Math.random()*2}s;width:${2+Math.random()*4}px;height:${2+Math.random()*4}px;background:${Math.random()>.5?'#ffd700':'#ffaa00'};`;
    p.appendChild(s);
  }
}

function startGame() {
  gameOver = false;
  revealing = false;
  leftChance = MAX_CHANCE;

  document.getElementById('resultMsg').textContent = '点击金蛋，一锤定乾坤';
  document.getElementById('overlay').classList.remove('show');

  const shell = document.getElementById('gameShell');
  shell.style.opacity = '1';
  shell.style.pointerEvents = '';

  buildGrid();
  buildPips();
  spawnParticles();
}

document.getElementById('btnStart').onclick = () => {
  document.getElementById('startOverlay').classList.remove('show');
  startGame();
};

document.getElementById('btnRetry').onclick = () => startGame();

document.getElementById('btnQuit').onclick = () => {
  document.getElementById('overlay').classList.remove('show');

  const shell = document.getElementById('gameShell');
  shell.style.opacity = '1';
  shell.style.pointerEvents = '';

  document.getElementById('startOverlay').classList.add('show');
};

window.addEventListener("beforeunload", () => {
  navigator.sendBeacon("/shutdown");
});

Promise.all([
  loadConfig(),
  loadAssets()
]).then(() => {
  document.getElementById('overlayRules').innerHTML =
    `<div class="rules-title">游戏规则：</div>` +
    `<div class="rules-item">1. 您将会面对一个 ${W}X${H} 的网络；</div>` +
    `<div class="rules-item">2. 每个网格中都放置一枚金蛋，共 ${W * H} 个；</div>` +
    `<div class="rules-item">3. 其中有 ${PRIZE} 个金蛋里藏有奖品；</div>` +
    `<div class="rules-item">4. 您共有 ${MAX_CHANCE} 次砸蛋机会；</div>` +
    `<div class="rules-item">5. 砸到奖品即可于3日内兑换。</div>`;
});