// ===================================================
//  LUMBERMILL SIMULATOR  v2.2 — Bug-fix & Polish
//  Pixel Art | Animations | Achievement Toasts | Bulk Buy
// ===================================================

// ---- STATE ----
var state = {
  wood: 0,
  totalWood: 0,
  prestige: 0,
  prestigeMult: 1,
  clicks: 0,
  startTime: Date.now(),
  workers:   {},
  upgrades:  {},
  tools:     {},
  milestones:{},
};

// Active bulk-buy selection: 1 | 10 | 100 | 'max'
var bulkQty = 1;

// ===================================================
//  DATA — WORKERS
// ===================================================
var WORKERS = [
  { id:'apprentice',   name:'Apprentice Chopper',  icon:'🧑‍🌾', desc:'A fresh-faced worker with a blunt axe.',     wps:0.1,   baseCost:10,      costMult:1.15 },
  { id:'lumberjack',   name:'Lumberjack',           icon:'🪚',  desc:'Experienced wood-cutter, solid and fast.',   wps:0.5,   baseCost:75,      costMult:1.15 },
  { id:'chainsaw_op',  name:'Chainsaw Operator',    icon:'⛽',  desc:'Roars through logs with a gas-powered saw.', wps:2,     baseCost:400,     costMult:1.15 },
  { id:'foreman',      name:'Mill Foreman',          icon:'👷',  desc:'Oversees the crew and boosts morale.',       wps:8,     baseCost:2000,    costMult:1.15 },
  { id:'log_crane',    name:'Log Crane',             icon:'🏗️', desc:'Mechanised crane that lifts entire trees.',   wps:30,    baseCost:12000,   costMult:1.15 },
  { id:'sawmill',      name:'Automated Sawmill',     icon:'🏭',  desc:'Fully automated mill that never stops.',     wps:120,   baseCost:60000,   costMult:1.15 },
  { id:'lumber_drone', name:'Lumber Drone',          icon:'🚁',  desc:'AI-guided drone that chops from above.',     wps:500,   baseCost:350000,  costMult:1.15 },
  { id:'forest_titan', name:'Forest Titan',          icon:'🤖',  desc:'A giant mech that harvests entire forests.', wps:2500,  baseCost:2000000, costMult:1.15 },
];

// ===================================================
//  DATA — UPGRADES
// ===================================================
var UPGRADES = [
  { id:'sharp_axe',      name:'Sharp Axe',       icon:'🪓', type:'wpc',         value:1,   cost:50,     desc:'+1 wood per click',              req:null },
  { id:'iron_axe',       name:'Iron Axe',         icon:'⚒️', type:'wpc',         value:3,   cost:300,    desc:'+3 wood per click',              req:function(){ return state.totalWood>=100; } },
  { id:'steel_axe',      name:'Steel Axe',        icon:'🔩', type:'wpc',         value:10,  cost:2000,   desc:'+10 wood per click',             req:function(){ return state.totalWood>=500; } },
  { id:'diamond_axe',    name:'Diamond Axe',      icon:'💎', type:'wpc',         value:50,  cost:20000,  desc:'+50 wood per click',             req:function(){ return state.totalWood>=5000; } },
  { id:'titan_axe',      name:'Titan Axe',        icon:'⚡', type:'wpc',         value:250, cost:200000, desc:'+250 wood per click',            req:function(){ return state.totalWood>=50000; } },
  { id:'team_spirit',    name:'Team Spirit',      icon:'🤝', type:'wps_mult',    value:1.5, cost:500,    desc:'×1.5 all worker output',         req:function(){ return totalWorkers()>=5; } },
  { id:'coffee',         name:'Coffee Break',     icon:'☕', type:'wps_mult',    value:1.5, cost:3000,   desc:'×1.5 all worker output',         req:function(){ return totalWorkers()>=10; } },
  { id:'overtime',       name:'Overtime Pay',     icon:'💰', type:'wps_mult',    value:2,   cost:15000,  desc:'×2 all worker output',           req:function(){ return totalWorkers()>=20; } },
  { id:'union',          name:'Worker Union',     icon:'🏛️', type:'wps_mult',    value:2,   cost:80000,  desc:'×2 all worker output',           req:function(){ return totalWorkers()>=40; } },
  { id:'automation',     name:'Automation AI',    icon:'🤖', type:'wps_mult',    value:3,   cost:500000, desc:'×3 all worker output',           req:function(){ return totalWorkers()>=60; } },
  { id:'apprentice_hat', name:'Safety Helmet',    icon:'⛑️', type:'worker_mult', worker:'apprentice',  value:2, cost:100,    desc:'×2 Apprentice output',          req:function(){ return getWorkerCount('apprentice')>=5; } },
  { id:'lj_boots',       name:'Steel Boots',      icon:'🥾', type:'worker_mult', worker:'lumberjack',  value:2, cost:600,    desc:'×2 Lumberjack output',          req:function(){ return getWorkerCount('lumberjack')>=5; } },
  { id:'chainsaw_fuel',  name:'Premium Fuel',     icon:'⛽', type:'worker_mult', worker:'chainsaw_op', value:2, cost:3000,   desc:'×2 Chainsaw Operator output',   req:function(){ return getWorkerCount('chainsaw_op')>=5; } },
  { id:'foreman_radio',  name:'Radio System',     icon:'📻', type:'worker_mult', worker:'foreman',     value:2, cost:15000,  desc:'×2 Foreman output',             req:function(){ return getWorkerCount('foreman')>=5; } },
  { id:'crane_upgrade',  name:'Crane Upgrade',    icon:'🔧', type:'worker_mult', worker:'log_crane',   value:2, cost:80000,  desc:'×2 Log Crane output',           req:function(){ return getWorkerCount('log_crane')>=5; } },
  { id:'sawmill_ai',     name:'Sawmill AI',       icon:'💡', type:'worker_mult', worker:'sawmill',     value:2, cost:400000, desc:'×2 Automated Sawmill output',   req:function(){ return getWorkerCount('sawmill')>=5; } },
];

// ===================================================
//  DATA — TOOLS
// ===================================================
var TOOLS = [
  { id:'wheelbarrow',      name:'Wheelbarrow',      icon:'🛒', type:'wpc_mult', value:2,    cost:200,     desc:'×2 wood per click',         req:null },
  { id:'log_cart',         name:'Log Cart',         icon:'🛻', type:'wpc_mult', value:2,    cost:5000,    desc:'×2 wood per click',         req:function(){ return state.totalWood>=2000; } },
  { id:'conveyor',         name:'Conveyor Belt',    icon:'📦', type:'wps_flat', value:5,    cost:1500,    desc:'+5 wood/sec flat',          req:function(){ return state.totalWood>=500; } },
  { id:'log_pond',         name:'Log Pond',         icon:'🌊', type:'wps_flat', value:25,   cost:10000,   desc:'+25 wood/sec flat',         req:function(){ return state.totalWood>=3000; } },
  { id:'bark_stripper',    name:'Bark Stripper',    icon:'🌲', type:'wps_mult', value:1.25, cost:8000,    desc:'×1.25 all worker output',   req:function(){ return state.totalWood>=2000; } },
  { id:'planer',           name:'Wood Planer',      icon:'🔨', type:'wpc_mult', value:3,    cost:50000,   desc:'×3 wood per click',         req:function(){ return state.totalWood>=15000; } },
  { id:'kiln',             name:'Drying Kiln',      icon:'🔥', type:'wps_mult', value:1.5,  cost:120000,  desc:'×1.5 all worker output',    req:function(){ return state.totalWood>=40000; } },
  { id:'sawdust_recycler', name:'Sawdust Recycler', icon:'♻️', type:'wps_flat', value:100,  cost:600000,  desc:'+100 wood/sec flat',        req:function(){ return state.totalWood>=100000; } },
  { id:'forest_portal',    name:'Forest Portal',    icon:'🌀', type:'wpc_mult', value:5,    cost:1000000, desc:'×5 wood per click',         req:function(){ return state.totalWood>=500000; } },
  { id:'time_warp',        name:'Time Warp Drive',  icon:'⏰', type:'wps_mult', value:2,    cost:5000000, desc:'×2 all worker output',      req:function(){ return state.prestige>=1; } },
];

// ===================================================
//  DATA — MILESTONES / ACHIEVEMENTS
// ===================================================
var MILESTONES = [
  { id:'m_10',      name:'First Logs',      icon:'🪵', desc:'Collect 10 logs',              check:function(){ return state.totalWood>=10; } },
  { id:'m_100',     name:'Woodpile',        icon:'📦', desc:'Collect 100 logs',             check:function(){ return state.totalWood>=100; } },
  { id:'m_1000',    name:'Stack Attack',    icon:'🏗️', desc:'Collect 1,000 logs',           check:function(){ return state.totalWood>=1000; } },
  { id:'m_10k',     name:'Timber Baron',   icon:'💰', desc:'Collect 10,000 logs',          check:function(){ return state.totalWood>=10000; } },
  { id:'m_100k',    name:'Forest Tycoon',  icon:'👑', desc:'Collect 100,000 logs',         check:function(){ return state.totalWood>=100000; } },
  { id:'m_1m',      name:'Log Millionaire',icon:'🌟', desc:'Collect 1,000,000 logs',       check:function(){ return state.totalWood>=1000000; } },
  { id:'m_workers', name:'Hired Help',     icon:'👷', desc:'Hire your first worker',        check:function(){ return totalWorkers()>=1; } },
  { id:'m_10w',     name:'Work Crew',      icon:'👥', desc:'Have 10 workers',              check:function(){ return totalWorkers()>=10; } },
  { id:'m_50w',     name:'Mill Village',   icon:'🏘️', desc:'Have 50 workers',              check:function(){ return totalWorkers()>=50; } },
  { id:'m_click50', name:'Trigger Happy',  icon:'🖱️', desc:'Click 50 times',               check:function(){ return state.clicks>=50; } },
  { id:'m_click500',name:'Carpal Tunnel',  icon:'💪', desc:'Click 500 times',              check:function(){ return state.clicks>=500; } },
  { id:'m_upg5',    name:'Tool Time',      icon:'🔧', desc:'Own 5 upgrades',               check:function(){ return Object.keys(state.upgrades).length>=5; } },
  { id:'m_prestige',name:'Reborn!',        icon:'✨', desc:'Complete first prestige',       check:function(){ return state.prestige>=1; } },
  { id:'m_prestige3',name:'Legendary',     icon:'🌈', desc:'Complete 3 prestiges',          check:function(){ return state.prestige>=3; } },
];

// ===================================================
//  COMPUTED HELPERS
// ===================================================
function getWorkerCount(id) { return state.workers[id] || 0; }
function totalWorkers() {
  var t = 0;
  WORKERS.forEach(function(w){ t += getWorkerCount(w.id); });
  return t;
}

function getWPC() {
  var base = 1;
  UPGRADES.forEach(function(u){ if (state.upgrades[u.id] && u.type==='wpc') base += u.value; });
  var mult = 1;
  TOOLS.forEach(function(t){ if (state.tools[t.id] && t.type==='wpc_mult') mult *= t.value; });
  return Math.floor(base * mult * state.prestigeMult);
}

function getWPS() {
  var gm = 1;
  UPGRADES.forEach(function(u){ if (state.upgrades[u.id] && u.type==='wps_mult') gm *= u.value; });
  TOOLS.forEach(function(t){ if (state.tools[t.id] && t.type==='wps_mult') gm *= t.value; });
  var wps = 0;
  WORKERS.forEach(function(w){
    var cnt = getWorkerCount(w.id);
    if (!cnt) return;
    var wm = 1;
    UPGRADES.forEach(function(u){ if (state.upgrades[u.id] && u.type==='worker_mult' && u.worker===w.id) wm *= u.value; });
    wps += cnt * w.wps * wm;
  });
  TOOLS.forEach(function(t){ if (state.tools[t.id] && t.type==='wps_flat') wps += t.value; });
  return parseFloat((wps * gm * state.prestigeMult).toFixed(2));
}

// Cost of 1 unit starting from `startCount` owned
function workerCostAt(worker, startCount) {
  return Math.floor(worker.baseCost * Math.pow(worker.costMult, startCount));
}

// Total cost to buy n workers (from current count)
function workerBulkCost(worker, n) {
  var cur = getWorkerCount(worker.id);
  var total = 0;
  for (var i = 0; i < n; i++) total += workerCostAt(worker, cur + i);
  return Math.floor(total);
}

// Max affordable quantity of a worker
function workerMaxBuy(worker) {
  var cur = getWorkerCount(worker.id);
  var total = 0, n = 0;
  while (n < 10000) {
    var next = workerCostAt(worker, cur + n);
    if (total + next > state.wood) break;
    total += next;
    n++;
  }
  return n;
}

// Resolve bulk quantity number from current selection
function resolveQty(worker) {
  if (bulkQty === 'max') return workerMaxBuy(worker);
  return bulkQty;
}

function formatNum(n) {
  if (n >= 1e12) return (n/1e12).toFixed(2)+'T';
  if (n >= 1e9)  return (n/1e9).toFixed(2)+'B';
  if (n >= 1e6)  return (n/1e6).toFixed(2)+'M';
  if (n >= 1e3)  return (n/1e3).toFixed(1)+'K';
  return Math.floor(n).toString();
}

// ===================================================
//  DOM HELPERS
// ===================================================
function $id(id) { return document.getElementById(id); }

// ===================================================
//  CHOP BUTTON + ANIMATION
// ===================================================
var _chopBtn  = $id('chopBtn');
var _ljArmR   = $id('ljArmR');
var _sceneTree= $id('sceneTree');
var _lj       = $id('lumberjack');
var _logChunks= $id('logChunks');

_chopBtn.addEventListener('click', function(e) {
  var gain = getWPC();
  state.wood      += gain;
  state.totalWood += gain;
  state.clicks++;

  playChopAnim();
  spawnChunks();
  spawnClickFloat(e.clientX, e.clientY, '+' + formatNum(gain) + ' 🪵');

  var wc = $id('woodCount');
  wc.classList.remove('bump');
  void wc.offsetWidth; // force reflow so animation restarts
  wc.classList.add('bump');
  wc.addEventListener('animationend', function onBumpEnd() {
    wc.removeEventListener('animationend', onBumpEnd);
    wc.classList.remove('bump');
  });

  updateDisplay();
  checkMilestones();
});

function playChopAnim() {
  // Arm swing — remove idle, play chop, restore idle
  _ljArmR.style.animation = 'none';
  void _ljArmR.offsetWidth;
  _ljArmR.classList.add('chopping');
  _ljArmR.addEventListener('animationend', function onEnd() {
    _ljArmR.removeEventListener('animationend', onEnd);
    _ljArmR.classList.remove('chopping');
    _ljArmR.style.animation = '';
  });

  // Tree shake
  _sceneTree.classList.remove('shaking');
  void _sceneTree.offsetWidth;
  _sceneTree.classList.add('shaking');
  _sceneTree.addEventListener('animationend', function onEnd() {
    _sceneTree.removeEventListener('animationend', onEnd);
    _sceneTree.classList.remove('shaking');
  });
}

function spawnChunks() {
  var count = 3 + Math.floor(Math.random() * 3);
  for (var i = 0; i < count; i++) {
    (function(idx) {
      setTimeout(function() {
        var el = document.createElement('div');
        el.className = 'log-chunk';
        var angle = Math.random() * Math.PI;
        var dist  = 18 + Math.random() * 28;
        el.style.setProperty('--cx', (Math.cos(angle) * dist) + 'px');
        el.style.setProperty('--cy', (-Math.sin(angle) * dist) + 'px');
        el.style.left = (Math.random() * 8) + 'px';
        el.style.top  = (Math.random() * 6) + 'px';
        _logChunks.appendChild(el);
        setTimeout(function(){ if (el.parentNode) el.parentNode.removeChild(el); }, 600);
      }, idx * 45);
    })(i);
  }
}

// Particle bursts from scene
function spawnClickFloat(x, y, text) {
  var el = document.createElement('div');
  el.className   = 'click-float';
  el.textContent = text;
  el.style.left  = (x - 24) + 'px';
  el.style.top   = (y - 24) + 'px';
  document.body.appendChild(el);
  setTimeout(function(){ if (el.parentNode) el.parentNode.removeChild(el); }, 1050);

  // Extra emoji particles near chop scene
  var scene = $id('chopScene');
  if (scene) {
    var r = scene.getBoundingClientRect();
    var emojis = ['🪵','🌿','🍃','✨','🌲'];
    for (var i = 0; i < 4; i++) {
      (function(ii) {
        setTimeout(function() {
          var p = document.createElement('div');
          p.className   = 'particle';
          p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
          p.style.left  = (r.right - 60 + (Math.random()-0.5)*30) + 'px';
          p.style.top   = (r.bottom - 50 + (Math.random()-0.5)*20) + 'px';
          $id('particles').appendChild(p);
          setTimeout(function(){ if (p.parentNode) p.parentNode.removeChild(p); }, 1300);
        }, ii * 70);
      })(i);
    }
  }
}

// Update mini worker sprites in scene
function updateSceneWorkers() {
  var container = $id('autoWorkers');
  if (!container) return;
  var count = Math.min(totalWorkers(), 8);
  container.innerHTML = '';
  for (var i = 0; i < count; i++) {
    var el = document.createElement('div');
    el.className = 'mini-worker';
    el.style.animationDelay = (i * 0.18) + 's';
    container.appendChild(el);
  }
}

// ===================================================
//  BULK BUY BAR
// ===================================================
document.querySelectorAll('.bulk-btn').forEach(function(btn) {
  btn.addEventListener('click', function() {
    document.querySelectorAll('.bulk-btn').forEach(function(b){ b.classList.remove('active'); });
    btn.classList.add('active');
    var q = btn.dataset.qty;
    bulkQty = (q === 'max') ? 'max' : parseInt(q, 10);
    renderWorkers();
  });
});

// ===================================================
//  BUY WORKERS (bulk)
// ===================================================
function buyWorkerBulk(id) {
  var worker = null;
  for (var i = 0; i < WORKERS.length; i++) { if (WORKERS[i].id === id) { worker = WORKERS[i]; break; } }
  if (!worker) return;

  var qty  = resolveQty(worker);
  if (qty <= 0) return;

  var cost = workerBulkCost(worker, qty);
  if (state.wood < cost) return;

  state.wood -= cost;
  var prev = getWorkerCount(worker.id);
  state.workers[id] = prev + qty;

  var label = qty > 1 ? ('×' + qty + ' ') : '';
  addNews('👷 Hired ' + label + worker.name + ' (total: ' + state.workers[id] + ')', 'good');

  updateSceneWorkers();
  updateDisplay();
  renderWorkers();
  renderUpgrades();
  checkMilestones();
}

// ===================================================
//  BUY UPGRADES
// ===================================================
function buyUpgrade(id) {
  var u = null;
  for (var i = 0; i < UPGRADES.length; i++) { if (UPGRADES[i].id === id) { u = UPGRADES[i]; break; } }
  if (!u || state.upgrades[id] || state.wood < u.cost) return;
  state.wood -= u.cost;
  state.upgrades[id] = true;
  addNews('⬆ Unlocked: ' + u.name + '!', 'great');
  updateDisplay();
  renderUpgrades();
  checkMilestones();
}

// ===================================================
//  BUY TOOLS
// ===================================================
function buyTool(id) {
  var t = null;
  for (var i = 0; i < TOOLS.length; i++) { if (TOOLS[i].id === id) { t = TOOLS[i]; break; } }
  if (!t || state.tools[id] || state.wood < t.cost) return;
  state.wood -= t.cost;
  state.tools[id] = true;
  addNews('🔧 Acquired: ' + t.name + '!', 'great');
  updateDisplay();
  renderTools();
  checkMilestones();
}

// ===================================================
//  PRESTIGE
// ===================================================
var PRESTIGE_BASE = 10000;

function calcPrestigeCost() {
  return Math.floor(PRESTIGE_BASE * Math.pow(3, state.prestige));
}

function updatePrestigeTab() {
  var needed = calcPrestigeCost();
  var next   = parseFloat((state.prestigeMult * 1.5).toFixed(2));
  $id('prestigeMultiplier').textContent     = state.prestigeMult + '×';
  $id('nextPrestigeMultiplier').textContent = next + '×';
  $id('prestigeRequired').textContent       = formatNum(needed);
  $id('prestigeCurrentWood').textContent    = formatNum(state.totalWood);
  $id('prestigeCount').textContent          = state.prestige;
  $id('prestigeBtn').disabled               = state.totalWood < needed;

  var rl = $id('prestigeRewardList');
  rl.innerHTML = '';
  var max = Math.min(state.prestige, 9);
  for (var i = 0; i <= max; i++) {
    var m   = parseFloat(Math.pow(1.5, i+1).toFixed(2));
    var div = document.createElement('div');
    div.className = 'prestige-reward-item';
    div.innerHTML = (i < state.prestige ? '✅' : '🔒') +
      ' Prestige ' + (i+1) + ': <b>×' + m + '</b>';
    rl.appendChild(div);
  }
}

$id('prestigeBtn').addEventListener('click', function() {
  var needed = calcPrestigeCost();
  if (state.totalWood < needed) return;
  state.prestige++;
  state.prestigeMult = parseFloat(Math.pow(1.5, state.prestige).toFixed(2));
  state.wood = 0; state.totalWood = 0;
  state.workers = {}; state.upgrades = {}; state.tools = {};
  addNews('✨ PRESTIGE! Now ×' + state.prestigeMult + ' multiplier!', 'prestige-news');
  showToast('✨', 'Prestige!', '×' + state.prestigeMult + ' permanent bonus');
  updateSceneWorkers();
  updateDisplay();
  renderAll();
  checkMilestones();
});

// ===================================================
//  MILESTONES
// ===================================================
function checkMilestones() {
  var changed = false;
  MILESTONES.forEach(function(m) {
    if (!state.milestones[m.id] && m.check()) {
      state.milestones[m.id] = true;
      addNews('🏅 Achievement: ' + m.name + '!', 'great');
      showToast(m.icon, m.name, m.desc);
      changed = true;
      // Flash row in sidebar
      var row = document.querySelector('[data-mid="' + m.id + '"]');
      if (row) {
        row.classList.add('done');
        row.classList.add('flash');
        var chk = row.querySelector('.milestone-check');
        if (chk) chk.textContent = '✓';
        var nm  = row.querySelector('.milestone-name');
        if (nm)  nm.style.color = '';
        setTimeout(function(){ row.classList.remove('flash'); }, 1600);
      }
    }
  });
  if (changed) renderMilestones();
}

function renderMilestones() {
  var list = $id('milestoneList');
  list.innerHTML = '';
  MILESTONES.forEach(function(m) {
    var done = !!state.milestones[m.id];
    var div  = document.createElement('div');
    div.className = 'milestone-item' + (done ? ' done' : '');
    div.dataset.mid = m.id;
    div.title = m.desc;
    div.innerHTML =
      '<span class="milestone-icon">' + m.icon + '</span>' +
      '<span class="milestone-name">' + m.name + '</span>' +
      '<span class="milestone-check">' + (done ? '✓' : '') + '</span>';
    list.appendChild(div);
  });
}

// ===================================================
//  ACHIEVEMENT TOASTS — TOP RIGHT QUEUE
// ===================================================
var _toastQueue  = [];
var _toastBusy   = false;

function showToast(icon, title, desc) {
  _toastQueue.push({ icon: icon, title: title, desc: desc });
  if (!_toastBusy) drainToasts();
}

function drainToasts() {
  if (!_toastQueue.length) { _toastBusy = false; return; }
  _toastBusy = true;
  var data  = _toastQueue.shift();
  var stack = $id('achievementStack');

  var el = document.createElement('div');
  el.className = 'achievement-toast';
  el.innerHTML =
    '<div class="toast-icon">' + data.icon + '</div>' +
    '<div class="toast-body">' +
      '<div class="toast-label">Achievement!</div>' +
      '<div class="toast-title">' + data.title + '</div>' +
      '<div class="toast-desc">'  + data.desc  + '</div>' +
    '</div>';
  stack.appendChild(el);

  // Remove after animation completes (~3.7s)
  setTimeout(function() {
    if (el.parentNode) el.parentNode.removeChild(el);
    setTimeout(drainToasts, 150);
  }, 3700);
}

// ===================================================
//  RENDER — WORKERS
// ===================================================
function renderWorkers() {
  var list = $id('workerList');
  list.innerHTML = '';

  WORKERS.forEach(function(w) {
    var count    = getWorkerCount(w.id);
    var qty      = resolveQty(w);
    var cost     = (qty > 0) ? workerBulkCost(w, qty) : workerCostAt(w, count);
    var maxQ     = workerMaxBuy(w);
    var canAfford= (state.wood >= cost && qty > 0);

    var qtyLabelText = (bulkQty === 'max')
      ? ('Buy ×' + maxQ)
      : ('Buy ×' + bulkQty);
    var btnText = (bulkQty === 'max') ? 'Max' : ('+' + bulkQty);
    var costClass = canAfford ? 'affordable' : 'unaffordable';

    var card = document.createElement('div');
    card.className = 'card';
    card.innerHTML =
      '<span class="card-icon">' + w.icon + '</span>' +
      '<div class="card-body">' +
        '<div class="card-name">' + w.name + '</div>' +
        '<div class="card-desc">' + w.desc + '</div>' +
        '<div class="card-effect">+' + w.wps + '/sec each</div>' +
        '<div class="card-count">Owned: <span class="worker-qty">' + count + '</span></div>' +
      '</div>' +
      '<div class="card-side">' +
        '<span class="card-cost ' + costClass + '">🪵 ' + formatNum(cost) + '</span>' +
        '<span class="bulk-qty-label">' + qtyLabelText + '</span>' +
        '<button class="card-buy-btn" data-id="' + w.id + '"' + (canAfford ? '' : ' disabled') + '>' + btnText + '</button>' +
      '</div>';

    list.appendChild(card);

    // Safe event listener attachment
    var btn = card.querySelector('.card-buy-btn');
    if (btn) {
      btn.addEventListener('click', (function(wid) {
        return function() { buyWorkerBulk(wid); };
      })(w.id));
    }
  });
}

// ===================================================
//  RENDER — UPGRADES
// ===================================================
function renderUpgrades() {
  var list = $id('upgradeList');
  list.innerHTML = '';

  UPGRADES.forEach(function(u) {
    var owned   = !!state.upgrades[u.id];
    var visible = (!u.req || u.req());
    if (!visible && !owned) return;

    var canAfford = !owned && state.wood >= u.cost;
    var card = document.createElement('div');
    card.className = 'card' + (owned ? ' card-owned' : '');

    var sideHTML = owned
      ? '<span class="card-owned-badge">✓ Owned</span>'
      : '<span class="card-cost ' + (canAfford ? 'affordable' : 'unaffordable') + '">🪵 ' + formatNum(u.cost) + '</span>' +
        '<button class="card-buy-btn" data-id="' + u.id + '"' + (canAfford ? '' : ' disabled') + '>Buy</button>';

    card.innerHTML =
      '<span class="card-icon">' + u.icon + '</span>' +
      '<div class="card-body">' +
        '<div class="card-name">' + u.name + '</div>' +
        '<div class="card-desc">' + u.desc + '</div>' +
        '<div class="card-effect">' + upgradeEffectLabel(u) + '</div>' +
      '</div>' +
      '<div class="card-side">' + sideHTML + '</div>';

    list.appendChild(card);

    if (!owned) {
      var btn = card.querySelector('.card-buy-btn');
      if (btn) {
        btn.addEventListener('click', (function(uid) {
          return function() { buyUpgrade(uid); };
        })(u.id));
      }
    }
  });
}

function upgradeEffectLabel(u) {
  if (u.type === 'wpc')         return '+' + u.value + ' wood/click';
  if (u.type === 'wps_mult')    return '×' + u.value + ' all workers';
  if (u.type === 'worker_mult') {
    var wn = '';
    for (var i = 0; i < WORKERS.length; i++) { if (WORKERS[i].id === u.worker) { wn = WORKERS[i].name; break; } }
    return '×' + u.value + ' ' + wn;
  }
  return '';
}

// ===================================================
//  RENDER — TOOLS
// ===================================================
function renderTools() {
  var list = $id('toolList');
  list.innerHTML = '';

  TOOLS.forEach(function(t) {
    var owned   = !!state.tools[t.id];
    var visible = (!t.req || t.req());
    if (!visible && !owned) return;

    var canAfford = !owned && state.wood >= t.cost;
    var card = document.createElement('div');
    card.className = 'card' + (owned ? ' card-owned' : '');

    var sideHTML = owned
      ? '<span class="card-owned-badge">✓ Owned</span>'
      : '<span class="card-cost ' + (canAfford ? 'affordable' : 'unaffordable') + '">🪵 ' + formatNum(t.cost) + '</span>' +
        '<button class="card-buy-btn" data-id="' + t.id + '"' + (canAfford ? '' : ' disabled') + '>Buy</button>';

    card.innerHTML =
      '<span class="card-icon">' + t.icon + '</span>' +
      '<div class="card-body">' +
        '<div class="card-name">' + t.name + '</div>' +
        '<div class="card-desc">' + t.desc + '</div>' +
        '<div class="card-effect">' + toolEffectLabel(t) + '</div>' +
      '</div>' +
      '<div class="card-side">' + sideHTML + '</div>';

    list.appendChild(card);

    if (!owned) {
      var btn = card.querySelector('.card-buy-btn');
      if (btn) {
        btn.addEventListener('click', (function(tid) {
          return function() { buyTool(tid); };
        })(t.id));
      }
    }
  });
}

function toolEffectLabel(t) {
  if (t.type === 'wpc_mult') return '×' + t.value + ' wood/click';
  if (t.type === 'wps_mult') return '×' + t.value + ' all workers';
  if (t.type === 'wps_flat') return '+' + t.value + '/sec flat';
  return '';
}

// ===================================================
//  RENDER ALL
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
//  UPDATE DISPLAY
// ===================================================
function updateDisplay() {
  $id('woodCount').textContent    = formatNum(state.wood);
  $id('woodPerClick').textContent = formatNum(getWPC());
  $id('woodPerSec').textContent   = formatNum(getWPS());
  $id('totalWood').textContent    = formatNum(state.totalWood);
  updatePrestigeTab();
  renderStats();
}

// ===================================================
//  STATS
// ===================================================
function renderStats() {
  var elapsed = Math.floor((Date.now() - state.startTime) / 1000);
  var hh = Math.floor(elapsed / 3600);
  var mm = Math.floor((elapsed % 3600) / 60);
  var ss = elapsed % 60;
  var pad = function(n){ return n < 10 ? '0'+n : n; };
  var timeStr = hh + 'h ' + pad(mm) + 'm ' + pad(ss) + 's';

  var rows = [
    ['🪵 Per click',   formatNum(getWPC())],
    ['⏱ Per second',  formatNum(getWPS())],
    ['👷 Workers',     totalWorkers()],
    ['🖱 Clicks',      formatNum(state.clicks)],
    ['📦 Total logs',  formatNum(state.totalWood)],
    ['⬆ Upgrades',    Object.keys(state.upgrades).length],
    ['🔧 Tools',       Object.keys(state.tools).length],
    ['✨ Prestiges',   state.prestige],
    ['⏳ Time',        timeStr],
  ];
  $id('statsList').innerHTML = rows.map(function(r){
    return '<div class="stat-row"><span>' + r[0] + '</span><span>' + r[1] + '</span></div>';
  }).join('');
}

// ===================================================
//  AFFORDABILITY REFRESH  (lightweight, no re-render)
// ===================================================
function refreshAffordability() {
  var btns = document.querySelectorAll('.card-buy-btn');
  for (var i = 0; i < btns.length; i++) {
    var btn    = btns[i];
    var id     = btn.dataset.id;
    if (!id) continue;

    var card   = btn.closest ? btn.closest('.card') : null;
    var costEl = card ? card.querySelector('.card-cost') : null;
    var k, can;

    // Workers
    var worker = null;
    for (k = 0; k < WORKERS.length; k++) { if (WORKERS[k].id === id) { worker = WORKERS[k]; break; } }
    if (worker) {
      var qty  = resolveQty(worker);
      var cost = (qty > 0) ? workerBulkCost(worker, qty) : workerCostAt(worker, getWorkerCount(worker.id));
      can = state.wood >= cost && qty > 0;
      btn.disabled = !can;
      if (costEl) {
        costEl.textContent = '🪵 ' + formatNum(cost);
        costEl.className   = 'card-cost ' + (can ? 'affordable' : 'unaffordable');
      }
      // Update qty label & button text
      var qLabel = card ? card.querySelector('.bulk-qty-label') : null;
      if (qLabel) {
        var maxQ = workerMaxBuy(worker);
        qLabel.textContent = (bulkQty === 'max') ? ('Buy ×' + maxQ) : ('Buy ×' + bulkQty);
        btn.textContent    = (bulkQty === 'max') ? 'Max' : ('+' + bulkQty);
      }
      continue;
    }

    // Upgrades
    var upg = null;
    for (k = 0; k < UPGRADES.length; k++) { if (UPGRADES[k].id === id) { upg = UPGRADES[k]; break; } }
    if (upg && !state.upgrades[id]) {
      can = state.wood >= upg.cost;
      btn.disabled = !can;
      if (costEl) costEl.className = 'card-cost ' + (can ? 'affordable' : 'unaffordable');
      continue;
    }

    // Tools
    var tool = null;
    for (k = 0; k < TOOLS.length; k++) { if (TOOLS[k].id === id) { tool = TOOLS[k]; break; } }
    if (tool && !state.tools[id]) {
      can = state.wood >= tool.cost;
      btn.disabled = !can;
      if (costEl) costEl.className = 'card-cost ' + (can ? 'affordable' : 'unaffordable');
    }
  }
}

// ===================================================
//  NEWS LOG
// ===================================================
function addNews(msg, type) {
  var log  = $id('newsLog');
  var item = document.createElement('div');
  item.className   = 'news-item ' + (type || '');
  item.textContent = msg;
  log.insertBefore(item, log.firstChild);
  while (log.children.length > 50) log.removeChild(log.lastChild);
}

// ===================================================
//  TABS
// ===================================================
document.querySelectorAll('.tab-btn').forEach(function(btn) {
  btn.addEventListener('click', function() {
    document.querySelectorAll('.tab-btn').forEach(function(b){ b.classList.remove('active'); });
    document.querySelectorAll('.tab-content').forEach(function(c){ c.classList.remove('active'); });
    btn.classList.add('active');
    var tab = $id('tab-' + btn.dataset.tab);
    if (tab) tab.classList.add('active');
    // Re-render the newly shown tab
    var t = btn.dataset.tab;
    if (t === 'workers')  renderWorkers();
    if (t === 'upgrades') renderUpgrades();
    if (t === 'tools')    renderTools();
  });
});

// Show bulk bar only on workers tab
document.querySelectorAll('.tab-btn').forEach(function(btn) {
  btn.addEventListener('click', function() {
    var bulkBar = $id('bulkBar');
    if (bulkBar) bulkBar.style.display = (btn.dataset.tab === 'workers') ? 'flex' : 'none';
  });
});

// ===================================================
//  GAME LOOP — ticks every 100ms for smooth WPS
//  milestone check runs every 1s (less overhead)
// ===================================================
var _lastTick      = Date.now();
var _milestoneTimer = 0;

setInterval(function() {
  var now = Date.now();
  var dt  = (now - _lastTick) / 1000;
  _lastTick = now;

  var wps = getWPS();
  if (wps > 0) {
    state.wood      += wps * dt;
    state.totalWood += wps * dt;
  }

  updateDisplay();
  refreshAffordability();

  // Only check milestones once per second to reduce overhead
  _milestoneTimer += dt;
  if (_milestoneTimer >= 1) {
    _milestoneTimer = 0;
    checkMilestones();
  }
}, 100);

// ===================================================
//  SAVE / LOAD
// ===================================================
var SAVE_KEY = 'lumbermill_v2';
function saveGame() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch(e) {}
}
function loadGame() {
  try {
    var raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      var saved = JSON.parse(raw);
      // Merge safely
      if (typeof saved.wood         === 'number') state.wood         = saved.wood;
      if (typeof saved.totalWood    === 'number') state.totalWood    = saved.totalWood;
      if (typeof saved.prestige     === 'number') state.prestige     = saved.prestige;
      if (typeof saved.prestigeMult === 'number') state.prestigeMult = saved.prestigeMult;
      if (typeof saved.clicks       === 'number') state.clicks       = saved.clicks;
      if (typeof saved.startTime    === 'number') state.startTime    = saved.startTime;
      if (saved.workers   && typeof saved.workers   === 'object') state.workers   = saved.workers;
      if (saved.upgrades  && typeof saved.upgrades  === 'object') state.upgrades  = saved.upgrades;
      if (saved.tools     && typeof saved.tools     === 'object') state.tools     = saved.tools;
      if (saved.milestones&& typeof saved.milestones=== 'object') state.milestones= saved.milestones;
    }
  } catch(e) {}
}

setInterval(saveGame, 5000);
window.addEventListener('beforeunload', saveGame);

// ===================================================
//  INIT
// ===================================================
loadGame();
renderAll();
updateDisplay();
updateSceneWorkers();
addNews('🌲 Your lumbermill awaits — start chopping!', 'intro');
setTimeout(function(){ addNews('💾 Game auto-saves every 5 seconds.', ''); }, 3000);
setTimeout(function(){ addNews('💡 Use ×10, ×100 or Max to bulk-hire workers!', ''); }, 6500);
