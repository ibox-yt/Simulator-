// ===========================
//   LUMBERMILL SIMULATOR
//   Full game logic
// ===========================

// ---- STATE ----
let state = {
  wood: 0,
  totalWood: 0,
  prestige: 0,
  prestigeMult: 1,
  clicks: 0,
  startTime: Date.now(),
  workers: {},    // id -> count
  upgrades: {},   // id -> bool (purchased)
  tools: {},      // id -> bool (purchased)
  milestones: {}, // id -> bool
};

// ---- WORKER DEFINITIONS ----
const WORKERS = [
  {
    id: 'apprentice',
    name: 'Apprentice Chopper',
    icon: '🧑‍🌾',
    desc: 'A fresh-faced worker who swings an axe slowly.',
    wps: 0.1,
    baseCost: 10,
    costMult: 1.15,
    maxCount: 999,
  },
  {
    id: 'lumberjack',
    name: 'Lumberjack',
    icon: '🪚',
    desc: 'Experienced wood-cutter, solid and reliable.',
    wps: 0.5,
    baseCost: 75,
    costMult: 1.15,
    maxCount: 999,
  },
  {
    id: 'chainsaw_op',
    name: 'Chainsaw Operator',
    icon: '⛽',
    desc: 'Roars through logs with a gas-powered saw.',
    wps: 2,
    baseCost: 400,
    costMult: 1.15,
    maxCount: 999,
  },
  {
    id: 'foreman',
    name: 'Mill Foreman',
    icon: '👷',
    desc: 'Oversees workers and boosts their output.',
    wps: 8,
    baseCost: 2000,
    costMult: 1.15,
    maxCount: 999,
  },
  {
    id: 'log_crane',
    name: 'Log Crane',
    icon: '🏗️',
    desc: 'Mechanised crane that lifts entire trees.',
    wps: 30,
    baseCost: 12000,
    costMult: 1.15,
    maxCount: 999,
  },
  {
    id: 'sawmill',
    name: 'Automated Sawmill',
    icon: '🏭',
    desc: 'Fully automated mill that never stops.',
    wps: 120,
    baseCost: 60000,
    costMult: 1.15,
    maxCount: 999,
  },
  {
    id: 'lumber_drone',
    name: 'Lumber Drone',
    icon: '🚁',
    desc: 'AI-guided drone that chops from above.',
    wps: 500,
    baseCost: 350000,
    costMult: 1.15,
    maxCount: 999,
  },
  {
    id: 'forest_titan',
    name: 'Forest Titan',
    icon: '🤖',
    desc: 'A giant mech that harvests entire forests.',
    wps: 2500,
    baseCost: 2000000,
    costMult: 1.15,
    maxCount: 999,
  },
];

// ---- UPGRADE DEFINITIONS ----
// type: 'wpc' = wood per click, 'wps_mult' = WPS multiplier, 'wps_flat' = flat WPS
const UPGRADES = [
  // Click upgrades
  { id: 'sharp_axe',    name: 'Sharp Axe',       icon: '🪓', type: 'wpc',      value: 1,   cost: 50,     desc: '+1 wood per click',             req: null },
  { id: 'iron_axe',     name: 'Iron Axe',         icon: '⚒️', type: 'wpc',      value: 3,   cost: 300,    desc: '+3 wood per click',             req: () => state.totalWood >= 100 },
  { id: 'steel_axe',    name: 'Steel Axe',         icon: '🔩', type: 'wpc',      value: 10,  cost: 2000,   desc: '+10 wood per click',            req: () => state.totalWood >= 500 },
  { id: 'diamond_axe',  name: 'Diamond Axe',       icon: '💎', type: 'wpc',      value: 50,  cost: 20000,  desc: '+50 wood per click',            req: () => state.totalWood >= 5000 },
  { id: 'titan_axe',    name: 'Titan Axe',         icon: '⚡', type: 'wpc',      value: 250, cost: 200000, desc: '+250 wood per click',           req: () => state.totalWood >= 50000 },
  // WPS multipliers (all workers)
  { id: 'team_spirit',  name: 'Team Spirit',       icon: '🤝', type: 'wps_mult', value: 1.5, cost: 500,    desc: '×1.5 all worker output',        req: () => totalWorkers() >= 5 },
  { id: 'coffee',       name: 'Coffee Break',      icon: '☕', type: 'wps_mult', value: 1.5, cost: 3000,   desc: '×1.5 all worker output',        req: () => totalWorkers() >= 10 },
  { id: 'overtime',     name: 'Overtime Pay',      icon: '💰', type: 'wps_mult', value: 2,   cost: 15000,  desc: '×2 all worker output',          req: () => totalWorkers() >= 20 },
  { id: 'union',        name: 'Worker Union',      icon: '🏛️', type: 'wps_mult', value: 2,   cost: 80000,  desc: '×2 all worker output',          req: () => totalWorkers() >= 40 },
  { id: 'automation',   name: 'Automation AI',     icon: '🤖', type: 'wps_mult', value: 3,   cost: 500000, desc: '×3 all worker output',          req: () => totalWorkers() >= 60 },
  // Specific worker boosts
  { id: 'apprentice_hat',  name: 'Safety Helmet',  icon: '⛑️', type: 'worker_mult', worker: 'apprentice', value: 2, cost: 100,    desc: '×2 Apprentice output',      req: () => getWorkerCount('apprentice') >= 5 },
  { id: 'lj_boots',        name: 'Steel Boots',    icon: '🥾', type: 'worker_mult', worker: 'lumberjack', value: 2, cost: 600,    desc: '×2 Lumberjack output',      req: () => getWorkerCount('lumberjack') >= 5 },
  { id: 'chainsaw_fuel',   name: 'Premium Fuel',   icon: '⛽', type: 'worker_mult', worker: 'chainsaw_op', value: 2, cost: 3000,  desc: '×2 Chainsaw Operator output', req: () => getWorkerCount('chainsaw_op') >= 5 },
  { id: 'foreman_radio',   name: 'Radio System',   icon: '📻', type: 'worker_mult', worker: 'foreman', value: 2, cost: 15000,   desc: '×2 Foreman output',          req: () => getWorkerCount('foreman') >= 5 },
  { id: 'crane_upgrade',   name: 'Crane Upgrade',  icon: '🔧', type: 'worker_mult', worker: 'log_crane', value: 2, cost: 80000,  desc: '×2 Log Crane output',        req: () => getWorkerCount('log_crane') >= 5 },
  { id: 'sawmill_ai',      name: 'Sawmill AI',     icon: '💡', type: 'worker_mult', worker: 'sawmill',  value: 2, cost: 400000,  desc: '×2 Automated Sawmill output', req: () => getWorkerCount('sawmill') >= 5 },
];

// ---- TOOL DEFINITIONS ----
const TOOLS = [
  { id: 'wheelbarrow',  name: 'Wheelbarrow',       icon: '🛒', type: 'wpc_mult',  value: 2,    cost: 200,      desc: '×2 wood per click',             req: null },
  { id: 'log_cart',     name: 'Log Cart',          icon: '🛻', type: 'wpc_mult',  value: 2,    cost: 5000,     desc: '×2 wood per click',             req: () => state.totalWood >= 2000 },
  { id: 'conveyor',     name: 'Conveyor Belt',     icon: '📦', type: 'wps_flat',  value: 5,    cost: 1500,     desc: '+5 wood/sec flat',              req: () => state.totalWood >= 500 },
  { id: 'log_pond',     name: 'Log Pond',          icon: '🌊', type: 'wps_flat',  value: 25,   cost: 10000,    desc: '+25 wood/sec flat',             req: () => state.totalWood >= 3000 },
  { id: 'bark_stripper',name: 'Bark Stripper',     icon: '🌲', type: 'wps_mult',  value: 1.25, cost: 8000,     desc: '×1.25 all worker output',       req: () => state.totalWood >= 2000 },
  { id: 'planer',       name: 'Wood Planer',       icon: '🔨', type: 'wpc_mult',  value: 3,    cost: 50000,    desc: '×3 wood per click',             req: () => state.totalWood >= 15000 },
  { id: 'kiln',         name: 'Drying Kiln',       icon: '🔥', type: 'wps_mult',  value: 1.5,  cost: 120000,   desc: '×1.5 all worker output',        req: () => state.totalWood >= 40000 },
  { id: 'sawdust_recycler', name: 'Sawdust Recycler', icon: '♻️', type: 'wps_flat', value: 100, cost: 600000, desc: '+100 wood/sec flat',             req: () => state.totalWood >= 100000 },
  { id: 'forest_portal',    name: 'Forest Portal',    icon: '🌀', type: 'wpc_mult', value: 5,  cost: 1000000,  desc: '×5 wood per click',             req: () => state.totalWood >= 500000 },
  { id: 'time_warp',        name: 'Time Warp Drive',  icon: '⏰', type: 'wps_mult', value: 2,  cost: 5000000,  desc: '×2 all worker output',          req: () => state.prestige >= 1 },
];

// ---- MILESTONE DEFINITIONS ----
const MILESTONES = [
  { id: 'm_10',      name: 'First Logs',       icon: '🪵', desc: 'Collect 10 logs',           check: () => state.totalWood >= 10 },
  { id: 'm_100',     name: 'Woodpile',         icon: '📦', desc: 'Collect 100 logs',          check: () => state.totalWood >= 100 },
  { id: 'm_1000',    name: 'Stack Attack',     icon: '🏗️', desc: 'Collect 1,000 logs',        check: () => state.totalWood >= 1000 },
  { id: 'm_10k',     name: 'Timber Baron',     icon: '💰', desc: 'Collect 10,000 logs',       check: () => state.totalWood >= 10000 },
  { id: 'm_100k',    name: 'Forest Tycoon',    icon: '👑', desc: 'Collect 100,000 logs',      check: () => state.totalWood >= 100000 },
  { id: 'm_1m',      name: 'Log Millionaire',  icon: '🌟', desc: 'Collect 1,000,000 logs',    check: () => state.totalWood >= 1000000 },
  { id: 'm_workers', name: 'Hired Help',       icon: '👷', desc: 'Hire your first worker',    check: () => totalWorkers() >= 1 },
  { id: 'm_10w',     name: 'Work Crew',        icon: '👥', desc: 'Have 10 workers',           check: () => totalWorkers() >= 10 },
  { id: 'm_50w',     name: 'Mill Village',     icon: '🏘️', desc: 'Have 50 workers',           check: () => totalWorkers() >= 50 },
  { id: 'm_prestige',name: 'Reborn!',          icon: '✨', desc: 'Complete your first prestige', check: () => state.prestige >= 1 },
];

// ---- COMPUTED ----
function getWorkerCount(id) { return state.workers[id] || 0; }
function totalWorkers() { return WORKERS.reduce((s, w) => s + getWorkerCount(w.id), 0); }

function getWPC() {
  let base = 1;
  UPGRADES.forEach(u => {
    if (state.upgrades[u.id] && u.type === 'wpc') base += u.value;
  });
  let mult = 1;
  TOOLS.forEach(t => {
    if (state.tools[t.id] && t.type === 'wpc_mult') mult *= t.value;
  });
  return Math.floor(base * mult * state.prestigeMult);
}

function getWPS() {
  let globalMult = 1;
  UPGRADES.forEach(u => {
    if (state.upgrades[u.id] && u.type === 'wps_mult') globalMult *= u.value;
  });
  TOOLS.forEach(t => {
    if (state.tools[t.id] && t.type === 'wps_mult') globalMult *= t.value;
  });

  let wps = 0;
  WORKERS.forEach(w => {
    let cnt = getWorkerCount(w.id);
    if (cnt === 0) return;
    let workerMult = 1;
    UPGRADES.forEach(u => {
      if (state.upgrades[u.id] && u.type === 'worker_mult' && u.worker === w.id) workerMult *= u.value;
    });
    wps += cnt * w.wps * workerMult;
  });

  // Flat tools
  TOOLS.forEach(t => {
    if (state.tools[t.id] && t.type === 'wps_flat') wps += t.value;
  });

  return +(wps * globalMult * state.prestigeMult).toFixed(2);
}

function getWorkerCost(worker) {
  let count = getWorkerCount(worker.id);
  return Math.floor(worker.baseCost * Math.pow(worker.costMult, count));
}

function formatNum(n) {
  if (n >= 1e12) return (n/1e12).toFixed(2) + 'T';
  if (n >= 1e9)  return (n/1e9).toFixed(2)  + 'B';
  if (n >= 1e6)  return (n/1e6).toFixed(2)  + 'M';
  if (n >= 1e3)  return (n/1e3).toFixed(1)  + 'K';
  return Math.floor(n).toString();
}

// ---- CHOP ----
document.getElementById('chopBtn').addEventListener('click', (e) => {
  const gain = getWPC();
  state.wood += gain;
  state.totalWood += gain;
  state.clicks++;
  spawnClickFloat(e.clientX, e.clientY, '+' + formatNum(gain) + ' 🪵');
  spawnParticle(e.clientX, e.clientY);
  document.getElementById('woodCount').classList.remove('bump');
  void document.getElementById('woodCount').offsetWidth;
  document.getElementById('woodCount').classList.add('bump');
  updateDisplay();
  checkMilestones();
});

// ---- WORKERS ----
function buyWorker(id) {
  const w = WORKERS.find(x => x.id === id);
  const cost = getWorkerCost(w);
  if (state.wood < cost) return;
  state.wood -= cost;
  state.workers[id] = (state.workers[id] || 0) + 1;
  if (state.workers[id] === 1) addNews(`👷 Hired first ${w.name}!`, 'good');
  else addNews(`👷 Hired ${w.name} #${state.workers[id]}`, 'good');
  updateDisplay();
  renderWorkers();
  renderUpgrades();
  checkMilestones();
}

// ---- UPGRADES ----
function buyUpgrade(id) {
  const u = UPGRADES.find(x => x.id === id);
  if (state.upgrades[id]) return;
  if (state.wood < u.cost) return;
  state.wood -= u.cost;
  state.upgrades[id] = true;
  addNews(`⬆️ Unlocked: ${u.name}!`, 'great');
  updateDisplay();
  renderUpgrades();
}

// ---- TOOLS ----
function buyTool(id) {
  const t = TOOLS.find(x => x.id === id);
  if (state.tools[id]) return;
  if (state.wood < t.cost) return;
  state.wood -= t.cost;
  state.tools[id] = true;
  addNews(`🔧 Acquired: ${t.name}!`, 'great');
  updateDisplay();
  renderTools();
}

// ---- PRESTIGE ----
const PRESTIGE_COST = 10000;

function updatePrestigeTab() {
  const mult = state.prestigeMult;
  const next = +(mult * 1.5).toFixed(2);
  const needed = Math.floor(PRESTIGE_COST * Math.pow(3, state.prestige));
  document.getElementById('prestigeMultiplier').textContent = mult + '×';
  document.getElementById('nextPrestigeMultiplier').textContent = next + '×';
  document.getElementById('prestigeRequired').textContent = formatNum(needed);
  document.getElementById('prestigeCurrentWood').textContent = formatNum(state.totalWood);
  document.getElementById('prestigeCount').textContent = state.prestige;

  const btn = document.getElementById('prestigeBtn');
  btn.disabled = state.totalWood < needed;

  const rewardList = document.getElementById('prestigeRewardList');
  rewardList.innerHTML = '';
  for (let i = 0; i <= Math.min(state.prestige, 9); i++) {
    const div = document.createElement('div');
    div.className = 'prestige-reward-item';
    const m = +(1 * Math.pow(1.5, i+1)).toFixed(2);
    div.innerHTML = `<span>${i < state.prestige ? '✅' : '🔒'}</span><span>Prestige ${i+1}: <b>×${m} all output</b></span>`;
    rewardList.appendChild(div);
  }
}

document.getElementById('prestigeBtn').addEventListener('click', () => {
  const needed = Math.floor(PRESTIGE_COST * Math.pow(3, state.prestige));
  if (state.totalWood < needed) return;
  state.prestige++;
  state.prestigeMult = +(1 * Math.pow(1.5, state.prestige)).toFixed(2);
  // Reset progress
  state.wood = 0;
  state.totalWood = 0;
  state.workers = {};
  state.upgrades = {};
  state.tools = {};
  addNews(`✨ PRESTIGE! Now at ×${state.prestigeMult} multiplier!`, 'prestige-news');
  showPopup(`🌟 Prestige #${state.prestige}! Multiplier: ×${state.prestigeMult}`);
  updateDisplay();
  renderAll();
  checkMilestones();
});

// ---- MILESTONES ----
function checkMilestones() {
  let changed = false;
  MILESTONES.forEach(m => {
    if (!state.milestones[m.id] && m.check()) {
      state.milestones[m.id] = true;
      addNews(`🎯 Milestone: ${m.name}!`, 'great');
      showPopup(`🎯 Milestone Unlocked: ${m.name}`);
      changed = true;
    }
  });
  if (changed) renderMilestones();
}

function renderMilestones() {
  const list = document.getElementById('milestoneList');
  list.innerHTML = '';
  MILESTONES.forEach(m => {
    const done = !!state.milestones[m.id];
    const div = document.createElement('div');
    div.className = 'milestone-item' + (done ? ' done' : '');
    div.innerHTML = `<span class="milestone-icon">${m.icon}</span><span class="milestone-name">${m.name}</span><span class="milestone-check">${done ? '✓' : ''}</span>`;
    div.title = m.desc;
    list.appendChild(div);
  });
}

// ---- RENDER WORKERS ----
function renderWorkers() {
  const list = document.getElementById('workerList');
  list.innerHTML = '';
  WORKERS.forEach(w => {
    const cost = getWorkerCost(w);
    const count = getWorkerCount(w.id);
    const canAfford = state.wood >= cost;
    const div = document.createElement('div');
    div.className = 'card' + (!canAfford && count === 0 ? '' : '');
    div.innerHTML = `
      <span class="card-icon">${w.icon}</span>
      <div class="card-body">
        <div class="card-name">${w.name}</div>
        <div class="card-desc">${w.desc}</div>
        <div class="card-effect">+${w.wps} logs/sec each</div>
        <div class="card-count">Owned: <span class="worker-qty">${count}</span></div>
      </div>
      <div class="card-side">
        <span class="card-cost ${canAfford ? 'affordable' : 'unaffordable'}">🪵 ${formatNum(cost)}</span>
        <button class="card-buy-btn" ${!canAfford ? 'disabled' : ''} data-id="${w.id}">Hire</button>
      </div>`;
    list.appendChild(div);
    div.querySelector('.card-buy-btn').addEventListener('click', () => buyWorker(w.id));
  });
}

// ---- RENDER UPGRADES ----
function renderUpgrades() {
  const list = document.getElementById('upgradeList');
  list.innerHTML = '';
  UPGRADES.forEach(u => {
    const owned = !!state.upgrades[u.id];
    const visible = !u.req || u.req();
    if (!visible && !owned) return;
    const canAfford = !owned && state.wood >= u.cost;
    const div = document.createElement('div');
    div.className = 'card ' + (owned ? 'owned' : !canAfford ? '' : '');
    div.innerHTML = `
      <span class="card-icon">${u.icon}</span>
      <div class="card-body">
        <div class="card-name">${u.name}</div>
        <div class="card-desc">${u.desc}</div>
        <div class="card-effect">${getUpgradeEffectLabel(u)}</div>
      </div>
      <div class="card-side">
        ${owned
          ? '<span class="card-owned-badge">✓ Owned</span>'
          : `<span class="card-cost ${canAfford ? 'affordable' : 'unaffordable'}">🪵 ${formatNum(u.cost)}</span>
             <button class="card-buy-btn" ${!canAfford ? 'disabled' : ''} data-id="${u.id}">Buy</button>`
        }
      </div>`;
    list.appendChild(div);
    if (!owned) div.querySelector('.card-buy-btn')?.addEventListener('click', () => buyUpgrade(u.id));
  });
}

function getUpgradeEffectLabel(u) {
  if (u.type === 'wpc')         return `+${u.value} wood per click`;
  if (u.type === 'wps_mult')    return `×${u.value} all workers`;
  if (u.type === 'worker_mult') return `×${u.value} ${WORKERS.find(w=>w.id===u.worker)?.name}`;
  return '';
}

// ---- RENDER TOOLS ----
function renderTools() {
  const list = document.getElementById('toolList');
  list.innerHTML = '';
  TOOLS.forEach(t => {
    const owned = !!state.tools[t.id];
    const visible = !t.req || t.req();
    if (!visible && !owned) return;
    const canAfford = !owned && state.wood >= t.cost;
    const div = document.createElement('div');
    div.className = 'card ' + (owned ? 'owned' : '');
    div.innerHTML = `
      <span class="card-icon">${t.icon}</span>
      <div class="card-body">
        <div class="card-name">${t.name}</div>
        <div class="card-desc">${t.desc}</div>
        <div class="card-effect">${getToolEffectLabel(t)}</div>
      </div>
      <div class="card-side">
        ${owned
          ? '<span class="card-owned-badge">✓ Owned</span>'
          : `<span class="card-cost ${canAfford ? 'affordable' : 'unaffordable'}">🪵 ${formatNum(t.cost)}</span>
             <button class="card-buy-btn" ${!canAfford ? 'disabled' : ''} data-id="${t.id}">Buy</button>`
        }
      </div>`;
    list.appendChild(div);
    if (!owned) div.querySelector('.card-buy-btn')?.addEventListener('click', () => buyTool(t.id));
  });
}

function getToolEffectLabel(t) {
  if (t.type === 'wpc_mult') return `×${t.value} wood per click`;
  if (t.type === 'wps_mult') return `×${t.value} all workers`;
  if (t.type === 'wps_flat') return `+${t.value} wood/sec (flat)`;
  return '';
}

// ---- RENDER ALL ----
function renderAll() {
  renderWorkers();
  renderUpgrades();
  renderTools();
  renderMilestones();
  updatePrestigeTab();
  renderStats();
}

// ---- UPDATE DISPLAY ----
function updateDisplay() {
  document.getElementById('woodCount').textContent = formatNum(state.wood);
  document.getElementById('woodPerClick').textContent = formatNum(getWPC());
  document.getElementById('woodPerSec').textContent = formatNum(getWPS());
  document.getElementById('totalWood').textContent = formatNum(state.totalWood);
  updatePrestigeTab();
  renderStats();
}

// ---- STATS ----
function renderStats() {
  const elapsed = Math.floor((Date.now() - state.startTime) / 1000);
  const hh = Math.floor(elapsed/3600);
  const mm = Math.floor((elapsed%3600)/60);
  const ss = elapsed%60;
  const timeStr = `${hh}h ${mm}m ${ss}s`;

  const rows = [
    ['🪵 Wood/click', formatNum(getWPC())],
    ['⏱️ Wood/sec', formatNum(getWPS())],
    ['👷 Total workers', totalWorkers()],
    ['🖱️ Total clicks', formatNum(state.clicks)],
    ['📦 Total collected', formatNum(state.totalWood)],
    ['⬆️ Upgrades owned', Object.keys(state.upgrades).length],
    ['🔧 Tools owned', Object.keys(state.tools).length],
    ['✨ Prestiges', state.prestige],
    ['⏳ Play time', timeStr],
  ];
  const list = document.getElementById('statsList');
  list.innerHTML = rows.map(([k,v]) => `<div class="stat-row"><span>${k}</span><span>${v}</span></div>`).join('');
}

// ---- GAME LOOP ----
let lastTick = Date.now();
setInterval(() => {
  const now = Date.now();
  const dt = (now - lastTick) / 1000;
  lastTick = now;
  const wps = getWPS();
  if (wps > 0) {
    const gain = wps * dt;
    state.wood += gain;
    state.totalWood += gain;
  }
  updateDisplay();
  checkMilestones();
  // Refresh affordability every tick
  refreshAffordability();
}, 100);

function refreshAffordability() {
  document.querySelectorAll('.card-buy-btn').forEach(btn => {
    const id = btn.dataset.id;
    if (!id) return;
    const worker = WORKERS.find(w => w.id === id);
    const upgrade = UPGRADES.find(u => u.id === id);
    const tool = TOOLS.find(t => t.id === id);
    if (worker) {
      const cost = getWorkerCost(worker);
      btn.disabled = state.wood < cost;
      const costEl = btn.closest('.card')?.querySelector('.card-cost');
      if (costEl) {
        costEl.textContent = '🪵 ' + formatNum(cost);
        costEl.className = 'card-cost ' + (state.wood >= cost ? 'affordable' : 'unaffordable');
      }
    }
    if (upgrade && !state.upgrades[id]) {
      btn.disabled = state.wood < upgrade.cost;
      const costEl = btn.closest('.card')?.querySelector('.card-cost');
      if (costEl) costEl.className = 'card-cost ' + (state.wood >= upgrade.cost ? 'affordable' : 'unaffordable');
    }
    if (tool && !state.tools[id]) {
      btn.disabled = state.wood < tool.cost;
      const costEl = btn.closest('.card')?.querySelector('.card-cost');
      if (costEl) costEl.className = 'card-cost ' + (state.wood >= tool.cost ? 'affordable' : 'unaffordable');
    }
  });
}

// ---- NEWS LOG ----
function addNews(msg, type = '') {
  const log = document.getElementById('newsLog');
  const item = document.createElement('div');
  item.className = 'news-item ' + type;
  item.textContent = msg;
  log.prepend(item);
  while (log.children.length > 40) log.lastChild.remove();
}

// ---- POPUP ----
function showPopup(msg) {
  const existing = document.querySelector('.popup-notif');
  if (existing) existing.remove();
  const el = document.createElement('div');
  el.className = 'popup-notif';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

// ---- CLICK FLOAT ----
function spawnClickFloat(x, y, text) {
  const el = document.createElement('div');
  el.className = 'click-float';
  el.textContent = text;
  el.style.left = (x - 20) + 'px';
  el.style.top  = (y - 20) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1000);
}

// ---- PARTICLE ----
const WOOD_EMOJIS = ['🪵','🌲','🌳','🪓','🍃','✨'];
function spawnParticle(x, y) {
  const el = document.createElement('div');
  el.className = 'particle';
  el.textContent = WOOD_EMOJIS[Math.floor(Math.random() * WOOD_EMOJIS.length)];
  el.style.left = (x + (Math.random()-0.5)*40) + 'px';
  el.style.top  = (y + (Math.random()-0.5)*20) + 'px';
  document.getElementById('particles').appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

// ---- TABS ----
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    if (btn.dataset.tab === 'upgrades') renderUpgrades();
    if (btn.dataset.tab === 'tools')    renderTools();
    if (btn.dataset.tab === 'workers')  renderWorkers();
  });
});

// ---- SAVE / LOAD ----
const SAVE_KEY = 'lumbermill_save';
function saveGame() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}
function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    Object.assign(state, saved);
  } catch(e) { /* ignore */ }
}
setInterval(saveGame, 5000);
window.addEventListener('beforeunload', saveGame);

// ---- INIT ----
loadGame();
renderAll();
updateDisplay();
addNews('🌲 Your lumbermill awaits — start chopping!', 'intro');

// Autosave reminder
setTimeout(() => addNews('💾 Game auto-saves every 5 seconds.', ''), 3000);
