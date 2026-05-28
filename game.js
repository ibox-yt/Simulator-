// ===================================================
//   LUMBERMILL SIMULATOR — PIXEL ART EDITION
//   v2.0 — Bulk Buy | Animations | Achievement Toasts
// ===================================================

// ---- STATE ----
let state = {
  wood: 0,
  totalWood: 0,
  prestige: 0,
  prestigeMult: 1,
  clicks: 0,
  startTime: Date.now(),
  workers: {},
  upgrades: {},
  tools: {},
  milestones: {},
};

// Current bulk-buy quantity selection
let bulkQty = 1; // 1 | 10 | 100 | 'max'

// ---- WORKER DEFINITIONS ----
const WORKERS = [
  { id: 'apprentice',   name: 'Apprentice Chopper',  icon: '🧑‍🌾', desc: 'A fresh-faced worker with a blunt axe.',    wps: 0.1,   baseCost: 10,      costMult: 1.15 },
  { id: 'lumberjack',   name: 'Lumberjack',           icon: '🪚',  desc: 'Experienced wood-cutter, solid and fast.',  wps: 0.5,   baseCost: 75,      costMult: 1.15 },
  { id: 'chainsaw_op',  name: 'Chainsaw Operator',    icon: '⛽',  desc: 'Roars through logs with a gas-powered saw.',wps: 2,     baseCost: 400,     costMult: 1.15 },
  { id: 'foreman',      name: 'Mill Foreman',          icon: '👷',  desc: 'Oversees the crew and boosts morale.',      wps: 8,     baseCost: 2000,    costMult: 1.15 },
  { id: 'log_crane',    name: 'Log Crane',             icon: '🏗️', desc: 'Mechanised crane that lifts entire trees.',  wps: 30,    baseCost: 12000,   costMult: 1.15 },
  { id: 'sawmill',      name: 'Automated Sawmill',     icon: '🏭',  desc: 'Fully automated mill that never stops.',    wps: 120,   baseCost: 60000,   costMult: 1.15 },
  { id: 'lumber_drone', name: 'Lumber Drone',          icon: '🚁',  desc: 'AI-guided drone that chops from above.',    wps: 500,   baseCost: 350000,  costMult: 1.15 },
  { id: 'forest_titan', name: 'Forest Titan',          icon: '🤖',  desc: 'A giant mech that harvests entire forests.',wps: 2500,  baseCost: 2000000, costMult: 1.15 },
];

// ---- UPGRADE DEFINITIONS ----
const UPGRADES = [
  { id: 'sharp_axe',       name: 'Sharp Axe',        icon: '🪓', type: 'wpc',         value: 1,   cost: 50,     desc: '+1 wood per click',              req: null },
  { id: 'iron_axe',        name: 'Iron Axe',          icon: '⚒️', type: 'wpc',         value: 3,   cost: 300,    desc: '+3 wood per click',              req: () => state.totalWood >= 100 },
  { id: 'steel_axe',       name: 'Steel Axe',         icon: '🔩', type: 'wpc',         value: 10,  cost: 2000,   desc: '+10 wood per click',             req: () => state.totalWood >= 500 },
  { id: 'diamond_axe',     name: 'Diamond Axe',       icon: '💎', type: 'wpc',         value: 50,  cost: 20000,  desc: '+50 wood per click',             req: () => state.totalWood >= 5000 },
  { id: 'titan_axe',       name: 'Titan Axe',         icon: '⚡', type: 'wpc',         value: 250, cost: 200000, desc: '+250 wood per click',            req: () => state.totalWood >= 50000 },
  { id: 'team_spirit',     name: 'Team Spirit',       icon: '🤝', type: 'wps_mult',    value: 1.5, cost: 500,    desc: '×1.5 all worker output',         req: () => totalWorkers() >= 5 },
  { id: 'coffee',          name: 'Coffee Break',      icon: '☕', type: 'wps_mult',    value: 1.5, cost: 3000,   desc: '×1.5 all worker output',         req: () => totalWorkers() >= 10 },
  { id: 'overtime',        name: 'Overtime Pay',      icon: '💰', type: 'wps_mult',    value: 2,   cost: 15000,  desc: '×2 all worker output',           req: () => totalWorkers() >= 20 },
  { id: 'union',           name: 'Worker Union',      icon: '🏛️', type: 'wps_mult',    value: 2,   cost: 80000,  desc: '×2 all worker output',           req: () => totalWorkers() >= 40 },
  { id: 'automation',      name: 'Automation AI',     icon: '🤖', type: 'wps_mult',    value: 3,   cost: 500000, desc: '×3 all worker output',           req: () => totalWorkers() >= 60 },
  { id: 'apprentice_hat',  name: 'Safety Helmet',     icon: '⛑️', type: 'worker_mult', worker: 'apprentice',  value: 2, cost: 100,    desc: '×2 Apprentice output',        req: () => getWorkerCount('apprentice') >= 5 },
  { id: 'lj_boots',        name: 'Steel Boots',       icon: '🥾', type: 'worker_mult', worker: 'lumberjack',  value: 2, cost: 600,    desc: '×2 Lumberjack output',        req: () => getWorkerCount('lumberjack') >= 5 },
  { id: 'chainsaw_fuel',   name: 'Premium Fuel',      icon: '⛽', type: 'worker_mult', worker: 'chainsaw_op', value: 2, cost: 3000,   desc: '×2 Chainsaw Operator output', req: () => getWorkerCount('chainsaw_op') >= 5 },
  { id: 'foreman_radio',   name: 'Radio System',      icon: '📻', type: 'worker_mult', worker: 'foreman',     value: 2, cost: 15000,  desc: '×2 Foreman output',           req: () => getWorkerCount('foreman') >= 5 },
  { id: 'crane_upgrade',   name: 'Crane Upgrade',     icon: '🔧', type: 'worker_mult', worker: 'log_crane',   value: 2, cost: 80000,  desc: '×2 Log Crane output',         req: () => getWorkerCount('log_crane') >= 5 },
  { id: 'sawmill_ai',      name: 'Sawmill AI',        icon: '💡', type: 'worker_mult', worker: 'sawmill',     value: 2, cost: 400000, desc: '×2 Automated Sawmill output', req: () => getWorkerCount('sawmill') >= 5 },
];

// ---- TOOL DEFINITIONS ----
const TOOLS = [
  { id: 'wheelbarrow',      name: 'Wheelbarrow',      icon: '🛒', type: 'wpc_mult',  value: 2,    cost: 200,     desc: '×2 wood per click',           req: null },
  { id: 'log_cart',         name: 'Log Cart',         icon: '🛻', type: 'wpc_mult',  value: 2,    cost: 5000,    desc: '×2 wood per click',           req: () => state.totalWood >= 2000 },
  { id: 'conveyor',         name: 'Conveyor Belt',    icon: '📦', type: 'wps_flat',  value: 5,    cost: 1500,    desc: '+5 wood/sec flat',            req: () => state.totalWood >= 500 },
  { id: 'log_pond',         name: 'Log Pond',         icon: '🌊', type: 'wps_flat',  value: 25,   cost: 10000,   desc: '+25 wood/sec flat',           req: () => state.totalWood >= 3000 },
  { id: 'bark_stripper',    name: 'Bark Stripper',    icon: '🌲', type: 'wps_mult',  value: 1.25, cost: 8000,    desc: '×1.25 all worker output',     req: () => state.totalWood >= 2000 },
  { id: 'planer',           name: 'Wood Planer',      icon: '🔨', type: 'wpc_mult',  value: 3,    cost: 50000,   desc: '×3 wood per click',           req: () => state.totalWood >= 15000 },
  { id: 'kiln',             name: 'Drying Kiln',      icon: '🔥', type: 'wps_mult',  value: 1.5,  cost: 120000,  desc: '×1.5 all worker output',      req: () => state.totalWood >= 40000 },
  { id: 'sawdust_recycler', name: 'Sawdust Recycler', icon: '♻️', type: 'wps_flat',  value: 100,  cost: 600000,  desc: '+100 wood/sec flat',          req: () => state.totalWood >= 100000 },
  { id: 'forest_portal',    name: 'Forest Portal',    icon: '🌀', type: 'wpc_mult',  value: 5,    cost: 1000000, desc: '×5 wood per click',           req: () => state.totalWood >= 500000 },
  { id: 'time_warp',        name: 'Time Warp Drive',  icon: '⏰', type: 'wps_mult',  value: 2,    cost: 5000000, desc: '×2 all worker output',        req: () => state.prestige >= 1 },
];

// ---- MILESTONE / ACHIEVEMENT DEFINITIONS ----
const MILESTONES = [
  { id: 'm_10',      name: 'First Logs',       icon: '🪵', desc: 'Collect 10 logs',                       check: () => state.totalWood >= 10 },
  { id: 'm_100',     name: 'Woodpile',         icon: '📦', desc: 'Collect 100 logs',                      check: () => state.totalWood >= 100 },
  { id: 'm_1000',    name: 'Stack Attack',     icon: '🏗️', desc: 'Collect 1,000 logs',                   check: () => state.totalWood >= 1000 },
  { id: 'm_10k',     name: 'Timber Baron',     icon: '💰', desc: 'Collect 10,000 logs',                   check: () => state.totalWood >= 10000 },
  { id: 'm_100k',    name: 'Forest Tycoon',    icon: '👑', desc: 'Collect 100,000 logs',                  check: () => state.totalWood >= 100000 },
  { id: 'm_1m',      name: 'Log Millionaire',  icon: '🌟', desc: 'Collect 1,000,000 logs',                check: () => state.totalWood >= 1000000 },
  { id: 'm_workers', name: 'Hired Help',       icon: '👷', desc: 'Hire your first worker',                check: () => totalWorkers() >= 1 },
  { id: 'm_10w',     name: 'Work Crew',        icon: '👥', desc: 'Have 10 workers total',                 check: () => totalWorkers() >= 10 },
  { id: 'm_50w',     name: 'Mill Village',     icon: '🏘️', desc: 'Have 50 workers total',                check: () => totalWorkers() >= 50 },
  { id: 'm_click50', name: 'Trigger Happy',    icon: '🖱️', desc: 'Click 50 times',                       check: () => state.clicks >= 50 },
  { id: 'm_click500',name: 'Carpal Tunnel',    icon: '💪', desc: 'Click 500 times',                      check: () => state.clicks >= 500 },
  { id: 'm_upg5',    name: 'Tool Time',        icon: '🔧', desc: 'Own 5 upgrades',                        check: () => Object.keys(state.upgrades).length >= 5 },
  { id: 'm_prestige',name: 'Reborn!',          icon: '✨', desc: 'Complete your first prestige',          check: () => state.prestige >= 1 },
  { id: 'm_prestige3',name: 'Legendary',       icon: '🌈', desc: 'Complete 3 prestiges',                  check: () => state.prestige >= 3 },
];

// ===================================================
//   COMPUTED HELPERS
// ===================================================
function getWorkerCount(id) { return state.workers[id] || 0; }
function totalWorkers() { return WORKERS.reduce((s, w) => s + getWorkerCount(w.id), 0); }

function getWPC() {
  let base = 1;
  UPGRADES.forEach(u => { if (state.upgrades[u.id] && u.type === 'wpc') base += u.value; });
  let mult = 1;
  TOOLS.forEach(t => { if (state.tools[t.id] && t.type === 'wpc_mult') mult *= t.value; });
  return Math.floor(base * mult * state.prestigeMult);
}

function getWPS() {
  let globalMult = 1;
  UPGRADES.forEach(u => { if (state.upgrades[u.id] && u.type === 'wps_mult') globalMult *= u.value; });
  TOOLS.forEach(t => { if (state.tools[t.id] && t.type === 'wps_mult') globalMult *= t.value; });

  let wps = 0;
  WORKERS.forEach(w => {
    const cnt = getWorkerCount(w.id);
    if (!cnt) return;
    let wm = 1;
    UPGRADES.forEach(u => { if (state.upgrades[u.id] && u.type === 'worker_mult' && u.worker === w.id) wm *= u.value; });
    wps += cnt * w.wps * wm;
  });
  TOOLS.forEach(t => { if (state.tools[t.id] && t.type === 'wps_flat') wps += t.value; });
  return +(wps * globalMult * state.prestigeMult).toFixed(2);
}

// Cost for 1 unit starting from current count
function getWorkerCostN(worker, startCount) {
  return Math.floor(worker.baseCost * Math.pow(worker.costMult, startCount));
}

// Total cost to buy `n` of a worker
function getWorkerBulkCost(worker, n) {
  const cur = getWorkerCount(worker.id);
  let total = 0;
  for (let i = 0; i < n; i++) {
    total += getWorkerCostN(worker, cur + i);
  }
  return Math.floor(total);
}

// Max affordable quantity for a worker
function getWorkerMaxBuy(worker) {
  const cur = getWorkerCount(worker.id);
  let total = 0, n = 0;
  while (true) {
    const next = getWorkerCostN(worker, cur + n);
    if (total + next > state.wood) break;
    total += next;
    n++;
    if (n > 9999) break;
  }
  return n;
}

// Resolve qty: number or 'max'
function resolveQty(worker) {
  if (bulkQty === 'max') return getWorkerMaxBuy(worker);
  return bulkQty;
}

function formatNum(n) {
  if (n >= 1e12) return (n / 1e12).toFixed(2) + 'T';
  if (n >= 1e9)  return (n / 1e9).toFixed(2)  + 'B';
  if (n >= 1e6)  return (n / 1e6).toFixed(2)  + 'M';
  if (n >= 1e3)  return (n / 1e3).toFixed(1)  + 'K';
  return Math.floor(n).toString();
}

// ===================================================
//   CHOP BUTTON + ANIMATION
// ===================================================
const chopBtn  = document.getElementById('chopBtn');
const ljArmR   = document.getElementById('ljArmR');
const sceneTree = document.getElementById('sceneTree');
const lj        = document.getElementById('lumberjack');
const logChunks = document.getElementById('logChunks');

// Idle animation
lj.classList.add('idle-bounce');
ljArmR.classList.add('idle-chop');

chopBtn.addEventListener('click', (e) => {
  const gain = getWPC();
  state.wood      += gain;
  state.totalWood += gain;
  state.clicks++;

  // Pixel-art chop animation
  triggerChopAnim();
  spawnChipParticles();

  // Click float
  spawnClickFloat(e.clientX, e.clientY, '+' + formatNum(gain) + ' 🪵');

  // Bump wood counter
  const wc = document.getElementById('woodCount');
  wc.classList.remove('bump');
  void wc.offsetWidth;
  wc.classList.add('bump');

  updateDisplay();
  checkMilestones();
});

function triggerChopAnim() {
  // Arm swing
  ljArmR.classList.remove('idle-chop', 'chop-swing');
  void ljArmR.offsetWidth;
  ljArmR.classList.add('chop-swing');
  ljArmR.addEventListener('animationend', () => {
    ljArmR.classList.remove('chop-swing');
    ljArmR.classList.add('idle-chop');
  }, { once: true });

  // Tree shake
  sceneTree.classList.remove('chop-shake');
  void sceneTree.offsetWidth;
  sceneTree.classList.add('chop-shake');
  sceneTree.addEventListener('animationend', () => sceneTree.classList.remove('chop-shake'), { once: true });

  // Log chunks
  spawnLogChunks();
}

function spawnLogChunks() {
  const count = 3 + Math.floor(Math.random() * 3);
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'log-chunk';
      const angle = Math.random() * Math.PI;
      const dist  = 20 + Math.random() * 30;
      el.style.setProperty('--cx', Math.cos(angle) * dist + 'px');
      el.style.setProperty('--cy', -Math.sin(angle) * dist + 'px');
      el.style.left = (Math.random() * 10) + 'px';
      el.style.top  = (Math.random() * 10) + 'px';
      logChunks.appendChild(el);
      setTimeout(() => el.remove(), 550);
    }, i * 40);
  }
}

function spawnChipParticles() {
  const scene = document.getElementById('chopScene');
  const rect  = scene.getBoundingClientRect();
  const cx = rect.right - 60;
  const cy = rect.bottom - 50;
  const emojis = ['🪵', '🌿', '🍃', '✨'];
  for (let i = 0; i < 4; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'particle';
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.left = (cx + (Math.random() - 0.5) * 30) + 'px';
      el.style.top  = (cy + (Math.random() - 0.5) * 20) + 'px';
      document.getElementById('particles').appendChild(el);
      setTimeout(() => el.remove(), 1400);
    }, i * 60);
  }
}

// Auto-worker mini figures in the scene
function updateSceneWorkers() {
  const container = document.getElementById('autoWorkers');
  const count = Math.min(totalWorkers(), 8);
  container.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'mini-worker';
    el.style.animationDelay = (i * 0.15) + 's';
    container.appendChild(el);
  }
}

// ===================================================
//   BULK BUY BAR
// ===================================================
document.querySelectorAll('.bulk-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.bulk-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const q = btn.dataset.qty;
    bulkQty = q === 'max' ? 'max' : parseInt(q);
    renderWorkers();
  });
});

// ===================================================
//   WORKERS
// ===================================================
function buyWorkerBulk(id) {
  const w = WORKERS.find(x => x.id === id);
  const qty = resolveQty(w);
  if (qty <= 0) return;
  const cost = getWorkerBulkCost(w, qty);
  if (state.wood < cost) return;

  state.wood -= cost;
  const prev = getWorkerCount(w.id);
  state.workers[id] = prev + qty;

  if (prev === 0 && qty === 1) addNews(`👷 Hired first ${w.name}!`, 'good');
  else addNews(`👷 Hired ${qty > 1 ? 'x' + qty + ' ' : ''}${w.name} (total: ${state.workers[id]})`, 'good');

  updateSceneWorkers();
  updateDisplay();
  renderWorkers();
  renderUpgrades();
  checkMilestones();
}

// ===================================================
//   UPGRADES
// ===================================================
function buyUpgrade(id) {
  const u = UPGRADES.find(x => x.id === id);
  if (state.upgrades[id] || state.wood < u.cost) return;
  state.wood -= u.cost;
  state.upgrades[id] = true;
  addNews(`⬆️ Unlocked: ${u.name}!`, 'great');
  updateDisplay();
  renderUpgrades();
  checkMilestones();
}

// ===================================================
//   TOOLS
// ===================================================
function buyTool(id) {
  const t = TOOLS.find(x => x.id === id);
  if (state.tools[id] || state.wood < t.cost) return;
  state.wood -= t.cost;
  state.tools[id] = true;
  addNews(`🔧 Acquired: ${t.name}!`, 'great');
  updateDisplay();
  renderTools();
  checkMilestones();
}

// ===================================================
//   PRESTIGE
// ===================================================
const PRESTIGE_BASE = 10000;

function updatePrestigeTab() {
  const needed = Math.floor(PRESTIGE_BASE * Math.pow(3, state.prestige));
  const next   = +(state.prestigeMult * 1.5).toFixed(2);
  document.getElementById('prestigeMultiplier').textContent      = state.prestigeMult + '×';
  document.getElementById('nextPrestigeMultiplier').textContent  = next + '×';
  document.getElementById('prestigeRequired').textContent        = formatNum(needed);
  document.getElementById('prestigeCurrentWood').textContent     = formatNum(state.totalWood);
  document.getElementById('prestigeCount').textContent           = state.prestige;
  document.getElementById('prestigeBtn').disabled                = state.totalWood < needed;

  const rl = document.getElementById('prestigeRewardList');
  rl.innerHTML = '';
  for (let i = 0; i <= Math.min(state.prestige, 9); i++) {
    const m = +(Math.pow(1.5, i + 1)).toFixed(2);
    const d = document.createElement('div');
    d.className = 'prestige-reward-item';
    d.innerHTML = `<span>${i < state.prestige ? '✅' : '🔒'}</span><span>Prestige ${i + 1}: <b>×${m}</b></span>`;
    rl.appendChild(d);
  }
}

document.getElementById('prestigeBtn').addEventListener('click', () => {
  const needed = Math.floor(PRESTIGE_BASE * Math.pow(3, state.prestige));
  if (state.totalWood < needed) return;
  state.prestige++;
  state.prestigeMult = +(Math.pow(1.5, state.prestige)).toFixed(2);
  state.wood = 0; state.totalWood = 0;
  state.workers = {}; state.upgrades = {}; state.tools = {};
  addNews(`✨ PRESTIGE! Now at ×${state.prestigeMult} multiplier!`, 'prestige-news');
  showAchievementToast('✨', 'Prestige!', `×${state.prestigeMult} permanent bonus`);
  updateSceneWorkers();
  updateDisplay();
  renderAll();
  checkMilestones();
});

// ===================================================
//   MILESTONES + ACHIEVEMENT TOASTS
// ===================================================
function checkMilestones() {
  let changed = false;
  MILESTONES.forEach(m => {
    if (!state.milestones[m.id] && m.check()) {
      state.milestones[m.id] = true;
      addNews(`🏅 Achievement: ${m.name}!`, 'great');
      showAchievementToast(m.icon, m.name, m.desc);
      // Flash milestone in list
      flashMilestone(m.id);
      changed = true;
    }
  });
  if (changed) renderMilestones();
}

function flashMilestone(id) {
  const el = document.querySelector(`[data-milestone="${id}"]`);
  if (el) {
    el.classList.add('just-earned');
    setTimeout(() => el.classList.remove('just-earned'), 1600);
  }
}

function renderMilestones() {
  const list = document.getElementById('milestoneList');
  list.innerHTML = '';
  MILESTONES.forEach(m => {
    const done = !!state.milestones[m.id];
    const div = document.createElement('div');
    div.className = 'milestone-item' + (done ? ' done' : '');
    div.dataset.milestone = m.id;
    div.title = m.desc;
    div.innerHTML = `
      <span class="milestone-icon">${m.icon}</span>
      <span class="milestone-name">${m.name}</span>
      <span class="milestone-check">${done ? '✓' : ''}</span>`;
    list.appendChild(div);
  });
}

// ===================================================
//   ACHIEVEMENT TOAST (top-right stack)
// ===================================================
const toastQueue = [];
let toastActive  = false;

function showAchievementToast(icon, title, desc) {
  toastQueue.push({ icon, title, desc });
  if (!toastActive) drainToastQueue();
}

function drainToastQueue() {
  if (!toastQueue.length) { toastActive = false; return; }
  toastActive = true;
  const { icon, title, desc } = toastQueue.shift();

  const stack = document.getElementById('achievementStack');
  const el = document.createElement('div');
  el.className = 'achievement-toast';
  el.innerHTML = `
    <div class="achievement-toast-icon">${icon}</div>
    <div class="achievement-toast-body">
      <div class="achievement-toast-label">Achievement Unlocked!</div>
      <div class="achievement-toast-title">${title}</div>
      <div class="achievement-toast-desc">${desc}</div>
    </div>`;
  stack.appendChild(el);

  // Remove after animation
  setTimeout(() => {
    el.remove();
    setTimeout(drainToastQueue, 200);
  }, 3600);
}

// ===================================================
//   RENDER WORKERS
// ===================================================
function renderWorkers() {
  const list = document.getElementById('workerList');
  list.innerHTML = '';

  WORKERS.forEach(w => {
    const count = getWorkerCount(w.id);
    const qty   = resolveQty(w);
    const cost  = qty > 0 ? getWorkerBulkCost(w, qty) : getWorkerCostN(w, count);
    const maxQ  = getWorkerMaxBuy(w);
    const canAfford = state.wood >= cost && qty > 0;

    const singleCost = getWorkerCostN(w, count);
    const costClass  = canAfford ? 'affordable' : 'unaffordable';

    const qtyLabel = bulkQty === 'max'
      ? (maxQ > 0 ? `Buy ×${maxQ}` : 'Buy ×0')
      : `Buy ×${bulkQty}`;

    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `
      <span class="card-icon">${w.icon}</span>
      <div class="card-body">
        <div class="card-name">${w.name}</div>
        <div class="card-desc">${w.desc}</div>
        <div class="card-effect">+${w.wps}/sec each</div>
        <div class="card-count">Owned: <span class="worker-qty">${count}</span></div>
      </div>
      <div class="card-side">
        <span class="card-cost ${costClass}">🪵 ${formatNum(cost)}</span>
        <span class="bulk-qty-label">${qtyLabel}</span>
        <button class="card-buy-btn" ${!canAfford ? 'disabled' : ''} data-id="${w.id}">
          ${bulkQty === 'max' ? 'Max' : '+' + bulkQty}
        </button>
      </div>`;
    list.appendChild(div);
    div.querySelector('.card-buy-btn').addEventListener('click', () => buyWorkerBulk(w.id));
  });
}

// ===================================================
//   RENDER UPGRADES
// ===================================================
function renderUpgrades() {
  const list = document.getElementById('upgradeList');
  list.innerHTML = '';
  UPGRADES.forEach(u => {
    const owned   = !!state.upgrades[u.id];
    const visible = !u.req || u.req();
    if (!visible && !owned) return;
    const canAfford = !owned && state.wood >= u.cost;
    const div = document.createElement('div');
    div.className = 'card' + (owned ? ' owned' : '');
    div.innerHTML = `
      <span class="card-icon">${u.icon}</span>
      <div class="card-body">
        <div class="card-name">${u.name}</div>
        <div class="card-desc">${u.desc}</div>
        <div class="card-effect">${upgradeEffectLabel(u)}</div>
      </div>
      <div class="card-side">
        ${owned
          ? '<span class="card-owned-badge">✓ Owned</span>'
          : `<span class="card-cost ${canAfford ? 'affordable' : 'unaffordable'}">🪵 ${formatNum(u.cost)}</span>
             <button class="card-buy-btn" ${!canAfford ? 'disabled' : ''} data-id="${u.id}">Buy</button>`}
      </div>`;
    list.appendChild(div);
    if (!owned) div.querySelector('.card-buy-btn')?.addEventListener('click', () => buyUpgrade(u.id));
  });
}
function upgradeEffectLabel(u) {
  if (u.type === 'wpc')         return `+${u.value} wood/click`;
  if (u.type === 'wps_mult')    return `×${u.value} all workers`;
  if (u.type === 'worker_mult') return `×${u.value} ${WORKERS.find(w => w.id === u.worker)?.name}`;
  return '';
}

// ===================================================
//   RENDER TOOLS
// ===================================================
function renderTools() {
  const list = document.getElementById('toolList');
  list.innerHTML = '';
  TOOLS.forEach(t => {
    const owned   = !!state.tools[t.id];
    const visible = !t.req || t.req();
    if (!visible && !owned) return;
    const canAfford = !owned && state.wood >= t.cost;
    const div = document.createElement('div');
    div.className = 'card' + (owned ? ' owned' : '');
    div.innerHTML = `
      <span class="card-icon">${t.icon}</span>
      <div class="card-body">
        <div class="card-name">${t.name}</div>
        <div class="card-desc">${t.desc}</div>
        <div class="card-effect">${toolEffectLabel(t)}</div>
      </div>
      <div class="card-side">
        ${owned
          ? '<span class="card-owned-badge">✓ Owned</span>'
          : `<span class="card-cost ${canAfford ? 'affordable' : 'unaffordable'}">🪵 ${formatNum(t.cost)}</span>
             <button class="card-buy-btn" ${!canAfford ? 'disabled' : ''} data-id="${t.id}">Buy</button>`}
      </div>`;
    list.appendChild(div);
    if (!owned) div.querySelector('.card-buy-btn')?.addEventListener('click', () => buyTool(t.id));
  });
}
function toolEffectLabel(t) {
  if (t.type === 'wpc_mult') return `×${t.value} wood/click`;
  if (t.type === 'wps_mult') return `×${t.value} all workers`;
  if (t.type === 'wps_flat') return `+${t.value}/sec flat`;
  return '';
}

// ===================================================
//   RENDER ALL
// ===================================================
function renderAll() {
  renderWorkers();
  renderUpgrades();
  renderTools();
  renderMilestones();
  updatePrestigeTab();
  renderStats();
}

// ===================================================
//   UPDATE DISPLAY
// ===================================================
function updateDisplay() {
  document.getElementById('woodCount').textContent    = formatNum(state.wood);
  document.getElementById('woodPerClick').textContent = formatNum(getWPC());
  document.getElementById('woodPerSec').textContent   = formatNum(getWPS());
  document.getElementById('totalWood').textContent    = formatNum(state.totalWood);
  updatePrestigeTab();
  renderStats();
}

// ===================================================
//   STATS
// ===================================================
function renderStats() {
  const elapsed = Math.floor((Date.now() - state.startTime) / 1000);
  const hh = Math.floor(elapsed / 3600);
  const mm = Math.floor((elapsed % 3600) / 60);
  const ss = elapsed % 60;
  const timeStr = `${hh}h ${mm}m ${ss}s`;
  const rows = [
    ['🪵 Per click',    formatNum(getWPC())],
    ['⏱ Per second',   formatNum(getWPS())],
    ['👷 Workers',      totalWorkers()],
    ['🖱 Clicks',       formatNum(state.clicks)],
    ['📦 Total logs',   formatNum(state.totalWood)],
    ['⬆️ Upgrades',    Object.keys(state.upgrades).length],
    ['🔧 Tools',        Object.keys(state.tools).length],
    ['✨ Prestiges',    state.prestige],
    ['⏳ Play time',    timeStr],
  ];
  document.getElementById('statsList').innerHTML =
    rows.map(([k, v]) => `<div class="stat-row"><span>${k}</span><span>${v}</span></div>`).join('');
}

// ===================================================
//   AFFORDABILITY REFRESH (no full re-render)
// ===================================================
function refreshAffordability() {
  document.querySelectorAll('.card-buy-btn').forEach(btn => {
    const id = btn.dataset.id;
    if (!id) return;
    const worker  = WORKERS.find(w => w.id === id);
    const upgrade = UPGRADES.find(u => u.id === id);
    const tool    = TOOLS.find(t => t.id === id);
    const card    = btn.closest('.card');
    const costEl  = card?.querySelector('.card-cost');

    if (worker) {
      const qty  = resolveQty(worker);
      const cost = qty > 0 ? getWorkerBulkCost(worker, qty) : getWorkerCostN(worker, getWorkerCount(worker.id));
      const can  = state.wood >= cost && qty > 0;
      btn.disabled = !can;
      if (costEl) {
        costEl.textContent = '🪵 ' + formatNum(cost);
        costEl.className   = 'card-cost ' + (can ? 'affordable' : 'unaffordable');
      }
      // Update qty label
      const qLabel = card?.querySelector('.bulk-qty-label');
      if (qLabel) {
        const maxQ = getWorkerMaxBuy(worker);
        qLabel.textContent = bulkQty === 'max'
          ? (maxQ > 0 ? `Buy ×${maxQ}` : 'Buy ×0')
          : `Buy ×${bulkQty}`;
        btn.textContent = bulkQty === 'max' ? 'Max' : '+' + bulkQty;
      }
    }
    if (upgrade && !state.upgrades[id]) {
      btn.disabled = state.wood < upgrade.cost;
      if (costEl) costEl.className = 'card-cost ' + (state.wood >= upgrade.cost ? 'affordable' : 'unaffordable');
    }
    if (tool && !state.tools[id]) {
      btn.disabled = state.wood < tool.cost;
      if (costEl) costEl.className = 'card-cost ' + (state.wood >= tool.cost ? 'affordable' : 'unaffordable');
    }
  });
}

// ===================================================
//   GAME LOOP
// ===================================================
let lastTick = Date.now();
setInterval(() => {
  const now = Date.now();
  const dt  = (now - lastTick) / 1000;
  lastTick  = now;
  const wps = getWPS();
  if (wps > 0) {
    state.wood      += wps * dt;
    state.totalWood += wps * dt;
  }
  updateDisplay();
  checkMilestones();
  refreshAffordability();
}, 100);

// ===================================================
//   NEWS LOG
// ===================================================
function addNews(msg, type = '') {
  const log  = document.getElementById('newsLog');
  const item = document.createElement('div');
  item.className = 'news-item ' + type;
  item.textContent = msg;
  log.prepend(item);
  while (log.children.length > 50) log.lastChild.remove();
}

// ===================================================
//   CLICK FLOAT
// ===================================================
function spawnClickFloat(x, y, text) {
  const el = document.createElement('div');
  el.className   = 'click-float';
  el.textContent = text;
  el.style.left  = (x - 20) + 'px';
  el.style.top   = (y - 20) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1000);
}

// ===================================================
//   TABS
// ===================================================
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    const t = btn.dataset.tab;
    if (t === 'workers')  renderWorkers();
    if (t === 'upgrades') renderUpgrades();
    if (t === 'tools')    renderTools();
  });
});

// ===================================================
//   SAVE / LOAD
// ===================================================
const SAVE_KEY = 'lumbermill_v2';
function saveGame() { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }
function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) Object.assign(state, JSON.parse(raw));
  } catch (_) {}
}
setInterval(saveGame, 5000);
window.addEventListener('beforeunload', saveGame);

// ===================================================
//   INIT
// ===================================================
loadGame();
renderAll();
updateDisplay();
updateSceneWorkers();
addNews('🌲 Your lumbermill awaits — start chopping!', 'intro');
setTimeout(() => addNews('💾 Game auto-saves every 5 seconds.', ''), 3000);
setTimeout(() => addNews('💡 Use ×10, ×100 or Max to bulk-hire workers!', ''), 6000);

// Periodically re-render workers to keep bulk cost display fresh
setInterval(() => {
  const workersTab = document.getElementById('tab-workers');
  if (workersTab.classList.contains('active')) {
    // lightweight — just refresh affordability
    refreshAffordability();
  }
}, 500);
