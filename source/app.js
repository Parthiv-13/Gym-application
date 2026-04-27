/* ============================================================
   ASCEND ANIME GYM APP — COMPLETE APPLICATION ENGINE
   ============================================================
   All systems: XP, Quests, Classes, Workout Logger, Nutrition,
   Analytics, Rankings, Profile, Store — fully interactive
   ============================================================ */

'use strict';

// ═══════════════════════════════════════════
//  CORE DATA STORE (persisted to localStorage)
// ═══════════════════════════════════════════
const Store = {
  defaults: {
    initialized: false,
    user: { name: 'Hunter', class: null, joinDate: null },
    stats: {
      level: 1, xp: 0, xpToNext: 500, totalXp: 0, powerLevel: 1000,
      hp: 100, maxHp: 100, mp: 80, maxMp: 80,
      strength: 42, speed: 31, endurance: 55, technique: 28, willpower: 67,
      streak: 0, longestStreak: 0, lastWorkout: null,
      totalWorkouts: 0, totalVolume: 0, totalCaloriesBurned: 0
    },
    rank: 'E', rankPoints: 0,
    guildCoins: 300,
    quests: { daily: [], weekly: [], story: [], lastReset: null },
    workouts: [],
    nutrition: { calories: 0, protein: 0, carbs: 0, fat: 0, water: 0, meals: [], goal: 2200, macroGoal: { protein: 180, carbs: 250, fat: 70 } },
    achievements: [],
    ownedItems: [],
    settings: { notifications: true, soundEffects: true, haptics: true },
    bossRaid: { active: true, bossName: 'The Iron Monarch', bossHp: 2000000, bossCurrentHp: 823450, participants: 8472 },
    weeklyVolume: [45000, 62000, 38000, 71000, 55000, 80000, 0],
    records: []
  },
  _data: null,
  load() {
    try {
      const saved = localStorage.getItem('ascend_v3');
      this._data = saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(this.defaults));
    } catch(e) { this._data = JSON.parse(JSON.stringify(this.defaults)); }
    return this._data;
  },
  save() {
    try { localStorage.setItem('ascend_v3', JSON.stringify(this._data)); } catch(e) {}
  },
  get(key) { return key.split('.').reduce((o,k) => o?.[k], this._data); },
  set(path, val) {
    const keys = path.split('.'); let o = this._data;
    for(let i=0;i<keys.length-1;i++) { if(!o[keys[i]]) o[keys[i]]={};  o = o[keys[i]]; }
    o[keys[keys.length-1]] = val;
    this.save();
  },
  update(fn) { fn(this._data); this.save(); }
};

// ═══════════════════════════════════════════
//  ANIME CLASS DEFINITIONS
// ═══════════════════════════════════════════
const CLASSES = {
  shadow: {
    id: 'shadow', name: 'Shadow Monarch', anime: 'Solo Leveling',
    emoji: '🗡️', color: '#7c3aed', rgb: '124,58,237', glow: '#a855f7',
    cssClass: 'class-shadow', focus: 'HIIT · Agility',
    ranks: ['E-Rank','D-Rank','C-Rank','B-Rank','A-Rank','S-Rank','National Level','Shadow Monarch'],
    skills: ['Shadow Extraction','Dominator\'s Touch','Monarch\'s Domain','Arise'],
    quote: '"I alone level up."',
    powerName: 'Shadow Energy', mpName: 'Shadow Mana',
    workoutStyle: 'Dark & silent. Solo grinding. Maximum efficiency.',
    transformations: ['Hunter','Shadow Soldier','Commander','Marshal','Shadow Monarch'],
    thresholds: [0, 5000, 15000, 35000, 70000]
  },
  saiyan: {
    id: 'saiyan', name: 'Saiyan Warrior', anime: 'Dragon Ball Z',
    emoji: '⚡', color: '#f59e0b', rgb: '245,158,11', glow: '#fbbf24',
    cssClass: 'class-saiyan', focus: 'Strength · Power',
    ranks: ['Weakling','Low-Class','Mid-Class','Elite Class','Super Saiyan','SSJ2','SSJ3','SSJ God'],
    skills: ['Kamehameha','Spirit Bomb','Final Flash','Instant Transmission'],
    quote: '"A Saiyan always gets back up!"',
    powerName: 'Ki Level', mpName: 'Ki Reserve',
    workoutStyle: 'Push past limits. Every training arc = new form.',
    transformations: ['Base','Zenkai Boost','Oozaru','Super Saiyan','SSJ God'],
    thresholds: [0, 3000, 10000, 25000, 60000]
  },
  soul: {
    id: 'soul', name: 'Soul Reaper', anime: 'Bleach',
    emoji: '🌊', color: '#3b82f6', rgb: '59,130,246', glow: '#60a5fa',
    cssClass: 'class-soul', focus: 'Endurance · Cardio',
    ranks: ['Unseated','5th Seat','3rd Seat','Lieutenant','Captain','Visored','Espada','Soul King'],
    skills: ['Shikai Release','Bankai','Hollowfication','Final Getsuga'],
    quote: '"Fear is necessary for evolution."',
    powerName: 'Reiatsu', mpName: 'Spiritual Pressure',
    workoutStyle: 'Flow like water. Reiatsu through repetition.',
    transformations: ['Student','Shinigami','Shikai','Bankai','Ichigo'],
    thresholds: [0, 4000, 12000, 30000, 65000]
  },
  magic: {
    id: 'magic', name: 'Magic Knight', anime: 'Black Clover',
    emoji: '🍀', color: '#10b981', rgb: '16,185,129', glow: '#34d399',
    cssClass: 'class-magic', focus: 'Flexibility · Balance',
    ranks: ['Peasant','5th Star','4th Star','3rd Star','2nd Star','1st Star','Royal','Wizard King'],
    skills: ['Mana Skin','Magic Circuit','Unite Form','Anti-Magic'],
    quote: '"I will never stop moving forward!"',
    powerName: 'Mana', mpName: 'Magic Reserve',
    workoutStyle: 'No talent? Work 1000x harder. The grimoire chooses you.',
    transformations: ['No Talent','Grimoire User','Captain','Arcane Stage','Wizard King'],
    thresholds: [0, 3500, 11000, 27000, 55000]
  },
  nen: {
    id: 'nen', name: 'Nen User', anime: 'Hunter x Hunter',
    emoji: '✨', color: '#eab308', rgb: '234,179,8', glow: '#fde047',
    cssClass: 'class-nen', focus: 'Technique · Skill',
    ranks: ['Rookie Hunter','1-Star Hunter','2-Star Hunter','3-Star Hunter','Specialist','Chairman','Zodiacs','Netero'],
    skills: ['Ten','Zetsu','Ren','Ko','Gon Transformation'],
    quote: '"Gon, you are light."',
    powerName: 'Nen Aura', mpName: 'Aura Nodes',
    workoutStyle: 'Precision over volume. Master the fundamentals.',
    transformations: ['Learner','Ten-User','Ren-User','Ko Master','Overflowing Aura'],
    thresholds: [0, 4500, 13000, 32000, 68000]
  }
};

// ═══════════════════════════════════════════
//  EXERCISE DATABASE
// ═══════════════════════════════════════════
const EXERCISES = [
  // Strength
  { id:'bench', name:'Bench Press', animeName:'Saiyan Power Strike', type:'strength', muscle:'chest', icon:'🏋️', tags:['barbell','chest','compound'], powerXp:120 },
  { id:'squat', name:'Barbell Squat', animeName:'Shadow Throne Stance', type:'strength', muscle:'legs', icon:'🦵', tags:['barbell','legs','compound'], powerXp:150 },
  { id:'deadlift', name:'Deadlift', animeName:'Soul Reaper\'s Burden', type:'strength', muscle:'back', icon:'⚡', tags:['barbell','back','compound'], powerXp:160 },
  { id:'ohp', name:'Overhead Press', animeName:'Kamehameha Press', type:'strength', muscle:'shoulders', icon:'💪', tags:['barbell','shoulders','compound'], powerXp:110 },
  { id:'pullup', name:'Pull-Up', animeName:'Nen Ascension', type:'strength', muscle:'back', icon:'🧲', tags:['bodyweight','back','compound'], powerXp:100 },
  { id:'row', name:'Barbell Row', animeName:'Magic Circuit Pull', type:'strength', muscle:'back', icon:'🏹', tags:['barbell','back','compound'], powerXp:115 },
  { id:'dips', name:'Dips', animeName:'Shadow Drop', type:'strength', muscle:'chest', icon:'⬇️', tags:['bodyweight','chest','compound'], powerXp:90 },
  { id:'curl', name:'Bicep Curl', animeName:'Kengan Grip Strike', type:'strength', muscle:'arms', icon:'💪', tags:['dumbbell','arms','isolation'], powerXp:70 },
  // Cardio
  { id:'run', name:'Running', animeName:'Gon\'s Forest Sprint', type:'cardio', muscle:'full', icon:'🏃', tags:['cardio','legs','endurance'], powerXp:80 },
  { id:'bike', name:'Cycling', animeName:'Speed of Sound', type:'cardio', muscle:'legs', icon:'🚴', tags:['cardio','legs','endurance'], powerXp:75 },
  { id:'hiit', name:'HIIT Circuit', animeName:'Shadow Extraction Burst', type:'hiit', muscle:'full', icon:'⚡', tags:['hiit','full body','explosive'], powerXp:130 },
  { id:'jump', name:'Jump Rope', animeName:'Nen Thread Dance', type:'cardio', muscle:'full', icon:'🪢', tags:['cardio','coordination','endurance'], powerXp:85 },
  // HIIT
  { id:'burpee', name:'Burpees', animeName:'Asta\'s No-Break Drill', type:'hiit', muscle:'full', icon:'🔥', tags:['hiit','full body','explosive'], powerXp:110 },
  { id:'mtn', name:'Mountain Climbers', animeName:'Hunter\'s Ascent', type:'hiit', muscle:'core', icon:'⛰️', tags:['hiit','core','explosive'], powerXp:90 },
  { id:'kb', name:'Kettlebell Swing', animeName:'Goku\'s Ki Swing', type:'hiit', muscle:'full', icon:'🔔', tags:['kettlebell','full body','explosive'], powerXp:105 },
  // Calisthenics
  { id:'pushup', name:'Push-Up', animeName:'Onen Thousand', type:'calisthenics', muscle:'chest', icon:'🤜', tags:['bodyweight','chest','beginner'], powerXp:60 },
  { id:'plank', name:'Plank Hold', animeName:'Iron Will Stance', type:'calisthenics', muscle:'core', icon:'🧘', tags:['bodyweight','core','isometric'], powerXp:55 },
  { id:'pike', name:'Pike Push-Up', animeName:'Spirit Press', type:'calisthenics', muscle:'shoulders', icon:'🔺', tags:['bodyweight','shoulders','intermediate'], powerXp:75 },
  // Flexibility
  { id:'yoga', name:'Yoga Flow', animeName:'Soul Society Meditation', type:'flexibility', muscle:'full', icon:'🧘‍♀️', tags:['flexibility','recovery','mind'], powerXp:65 },
  { id:'stretch', name:'Full Body Stretch', animeName:'Ki Alignment', type:'flexibility', muscle:'full', icon:'🤸', tags:['flexibility','recovery','beginner'], powerXp:45 },
];

const WORKOUT_TYPES = [
  { key:'all', label:'All' },
  { key:'strength', label:'Strength' },
  { key:'cardio', label:'Cardio' },
  { key:'hiit', label:'HIIT' },
  { key:'calisthenics', label:'Calisthenics' },
  { key:'flexibility', label:'Flex' }
];

// ═══════════════════════════════════════════
//  QUEST DATABASE
// ═══════════════════════════════════════════
const QUEST_POOL = {
  daily: [
    { id:'q1', title:'100 Reps of Iron Will', desc:'Complete 100 total reps in any workout', icon:'💪', type:'daily', target:100, metric:'reps', xp:150, coins:50, color:'#7c3aed' },
    { id:'q2', title:'The Shadow\'s Sweat', desc:'Burn 400+ calories today', icon:'🔥', type:'daily', target:400, metric:'calories', xp:200, coins:75, color:'#ef4444' },
    { id:'q3', title:'Goku\'s Three-Set Rule', desc:'Complete 3 sets of any exercise', icon:'⚡', type:'daily', target:3, metric:'sets', xp:100, coins:30, color:'#f59e0b' },
    { id:'q4', title:'Hunter\'s Hydration', desc:'Drink 8 glasses of water', icon:'💧', type:'daily', target:8, metric:'water', xp:80, coins:25, color:'#3b82f6' },
    { id:'q5', title:'The Iron Throne Protocol', desc:'Squat your body weight', icon:'👑', type:'daily', target:1, metric:'squat', xp:180, coins:60, color:'#7c3aed' },
    { id:'q6', title:'Nen Endurance Test', desc:'Hold a plank for 3 minutes total', icon:'🧘', type:'daily', target:180, metric:'seconds', xp:120, coins:40, color:'#eab308' },
    { id:'q7', title:'Bankai Push Protocol', desc:'Do 50 push-ups', icon:'🌊', type:'daily', target:50, metric:'pushups', xp:110, coins:35, color:'#3b82f6' },
    { id:'q8', title:'Log Your Battle', desc:'Track a full meal in nutrition', icon:'🍽️', type:'daily', target:1, metric:'meal', xp:90, coins:30, color:'#10b981' },
  ],
  weekly: [
    { id:'w1', title:'Weekly Dungeon: The Ascent', desc:'Complete 5 workouts this week', icon:'⚔️', type:'weekly', target:5, metric:'workouts', xp:800, coins:250, color:'#7c3aed' },
    { id:'w2', title:'Volume Tyrant', desc:'Lift 50,000kg total this week', icon:'🏋️', type:'weekly', target:50000, metric:'volume', xp:600, coins:200, color:'#f59e0b' },
    { id:'w3', title:'The Streak Keeper', desc:'Maintain a 7-day activity streak', icon:'🔥', type:'weekly', target:7, metric:'streak', xp:1000, coins:300, color:'#ef4444' },
    { id:'w4', title:'Nutritional Mastery', desc:'Hit your protein goal 5 days', icon:'🥩', type:'weekly', target:5, metric:'protein_days', xp:700, coins:220, color:'#10b981' },
  ],
  story: [
    { id:'s1', title:'Chapter 1: The Awakening', desc:'Complete your first workout and join the ranks of hunters. The system has chosen you — do not disappoint it.', icon:'📖', type:'story', target:1, metric:'workouts', xp:500, coins:150, color:'#f59e0b', chapter: 1 },
    { id:'s2', title:'Chapter 2: The First Test', desc:'Complete 10 total workouts to prove your worth. Only those who endure the initial trials may advance.', icon:'📖', type:'story', target:10, metric:'total_workouts', xp:1000, coins:300, color:'#f59e0b', chapter: 2 },
    { id:'s3', title:'Chapter 3: Power Awakening', desc:'Reach Level 5 and unlock your true power. The system watches your every move.', icon:'📖', type:'story', target:5, metric:'level', xp:1500, coins:500, color:'#7c3aed', chapter: 3 },
    { id:'s4', title:'Chapter 4: Shadow Extraction', desc:'Accumulate 100,000 total power level. Shadows await your command.', icon:'📖', type:'story', target:100000, metric:'powerLevel', xp:3000, coins:1000, color:'#7c3aed', chapter: 4 },
  ],
  boss: [
    { id:'b1', title:'BOSS RAID: The Iron Monarch', desc:'Community challenge: Defeat The Iron Monarch together. Every rep you do deals damage. This boss has 2,000,000 HP. Current participants: 8,472 hunters.', icon:'💀', type:'boss', target:2000000, metric:'community_reps', xp:2000, coins:750, color:'#ef4444', bossHp: 2000000, bossCurrentHp: 823450, participants: 8472 },
  ]
};

// ═══════════════════════════════════════════
//  MEAL PRESETS DATABASE
// ═══════════════════════════════════════════
const MEAL_PRESETS = [
  { id:'m1', name:"Goku's Training Feast", anime:'Dragon Ball Z', emoji:'🍚', cal:850, protein:65, carbs:110, fat:20, desc:'High-carb mass builder — rice, chicken, vegetables' },
  { id:'m2', name:"Zoro's Recovery Sake Meal", anime:'One Piece', emoji:'🍶', cal:420, protein:35, carbs:40, fat:12, desc:'Lean protein recovery — fish, rice, miso' },
  { id:'m3', name:"Asta's Determination Bowl", anime:'Black Clover', emoji:'🥗', cal:550, protein:42, carbs:65, fat:14, desc:'Clean eating — sweet potato, greens, chicken' },
  { id:'m4', name:"Gon's Spring Power", anime:'HxH', emoji:'🍎', cal:280, protein:8, carbs:62, fat:3, desc:'Natural energy boost — fruits, nuts, honey' },
  { id:'m5', name:"Shadow Soldier Shake", anime:'Solo Leveling', emoji:'🥤', cal:380, protein:52, carbs:28, fat:8, desc:'High-protein shake — whey, milk, banana' },
  { id:'m6', name:"Saiyan Warrior Platter", anime:'DBZ', emoji:'🥩', cal:720, protein:78, carbs:45, fat:22, desc:'Massive protein bulk — steak, potatoes, eggs' },
  { id:'m7', name:"Soul Reaper's Tofu Bowl", anime:'Bleach', emoji:'🍜', cal:460, protein:28, carbs:58, fat:13, desc:'Traditional Japanese recovery — tofu, noodles, veggies' },
  { id:'m8', name:"Hunter's Pre-Workout", anime:'HxH', emoji:'☕', cal:120, protein:5, carbs:22, fat:2, desc:'Energy coffee and banana — quick fuel' },
];

// ═══════════════════════════════════════════
//  XP & LEVEL SYSTEM
// ═══════════════════════════════════════════
const XP = {
  levelThresholds: [0, 500, 1200, 2200, 3800, 6000, 9000, 13000, 18500, 25500, 34000, 45000, 58000, 74000, 93000, 115000],
  rankThresholds: { 'E':0,'D':5000,'C':12000,'B':28000,'A':55000,'S':100000,'SS':175000,'Monarch':300000 },
  rankOrder: ['E','D','C','B','A','S','SS','Monarch'],

  toNextLevel(totalXp) {
    const lvl = this.getLevel(totalXp);
    const base = this.levelThresholds[Math.min(lvl, this.levelThresholds.length-1)] || 0;
    const next = this.levelThresholds[Math.min(lvl+1, this.levelThresholds.length-1)] || base+50000;
    return { current: totalXp - base, needed: next - base, pct: Math.round(((totalXp - base) / (next - base)) * 100) };
  },
  getLevel(totalXp) {
    let lvl = 1;
    for(let i = this.levelThresholds.length-1; i >= 0; i--) {
      if(totalXp >= this.levelThresholds[i]) { lvl = i+1; break; }
    }
    return Math.min(lvl, this.levelThresholds.length);
  },
  getRank(totalXp) {
    let rank = 'E';
    for(const r of this.rankOrder) { if(totalXp >= this.rankThresholds[r]) rank = r; }
    return rank;
  },
  getPowerLevel(stats) {
    return Math.round(
      1000 +
      (stats.strength * 45) +
      (stats.speed * 38) +
      (stats.endurance * 40) +
      (stats.technique * 35) +
      (stats.willpower * 32) +
      (stats.totalXp * 0.15) +
      (stats.streak * 250)
    );
  },
  addXp(amount) {
    const data = Store._data;
    const oldLevel = this.getLevel(data.stats.totalXp);
    data.stats.totalXp += amount;
    const newLevel = this.getLevel(data.stats.totalXp);
    data.stats.xp += amount;
    data.stats.level = newLevel;
    data.rank = this.getRank(data.stats.totalXp);
    data.stats.powerLevel = this.getPowerLevel(data.stats);
    const leveled = newLevel > oldLevel;
    Store.save();
    return { xpGained: amount, leveled, newLevel, oldLevel };
  }
};

// ═══════════════════════════════════════════
//  APP STATE
// ═══════════════════════════════════════════
const App = {
  currentPage: 'dashboard',
  activeWorkout: null,
  workoutTimer: null,
  workoutSeconds: 0,
  restTimer: null,
  restSeconds: 0,
  questTab: 'daily',
  workoutFilter: 'all',
  nutritionDay: new Date().toDateString(),
  storeSection: 'auras',
  loading: true,
  levelUpPending: false,

  pages: ['dashboard','workout','quests','nutrition','analytics','ranking','profile','store'],
  pageIcons: {
    dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>`,
    workout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 5v14M18 5v14M6 12h12M3 8h3M18 8h3M3 16h3M18 16h3"/></svg>`,
    quests: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>`,
    nutrition: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a9 9 0 019 9c0 4.97-4.02 9-9 9a9 9 0 010-18z"/><path d="M12 7v5l3 3"/></svg>`,
    analytics: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="M18 9l-5 5-4-4-4 4"/></svg>`,
    ranking: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`,
    profile: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    store: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>`,
  },
  pageLabels: { dashboard:'Home', workout:'Train', quests:'Quests', nutrition:'Fuel', analytics:'Records', ranking:'Rank', profile:'Profile', store:'Shop' },
};

// ═══════════════════════════════════════════
//  DOM HELPERS
// ═══════════════════════════════════════════
const $ = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => [...ctx.querySelectorAll(sel)];
const el = (tag, cls='', html='', attrs={}) => {
  const e = document.createElement(tag);
  if(cls) e.className = cls;
  if(html) e.innerHTML = html;
  Object.entries(attrs).forEach(([k,v]) => e.setAttribute(k,v));
  return e;
};
const fmt = {
  num: n => n >= 1000000 ? (n/1000000).toFixed(1)+'M' : n >= 1000 ? (n/1000).toFixed(1)+'k' : Math.round(n).toString(),
  pct: (v,t) => Math.min(100, Math.round((v/t)*100)),
  time: s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`,
  date: d => new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric'}),
};

// ═══════════════════════════════════════════
//  XP NOTIFICATION
// ═══════════════════════════════════════════
function showXpNotif(amount, text='') {
  const n = el('div', 'xp-notification', `+${amount} XP${text ? ' · '+text : ''}`);
  $('#overlay-root').appendChild(n);
  setTimeout(() => n.remove(), 2100);
}

function showLevelUp(newLevel, cls) {
  const clsData = CLASSES[cls] || CLASSES.shadow;
  const overlay = el('div', 'levelup-overlay');
  overlay.innerHTML = `
    <div class="levelup-rays"></div>
    <div class="levelup-content">
      <div class="levelup-pre">// SYSTEM ALERT //</div>
      <div class="levelup-title">LEVEL UP!</div>
      <div class="levelup-level">${newLevel}</div>
      <div class="levelup-class">${clsData.emoji} ${clsData.name}</div>
      <div style="font-size:0.8rem;color:var(--text-muted);max-width:260px;text-align:center;line-height:1.5">${clsData.quote}</div>
      <div class="levelup-rewards">
        <div class="levelup-reward"><div class="levelup-reward-icon">⚡</div><div class="levelup-reward-val">+500</div><div class="levelup-reward-label">Power</div></div>
        <div class="levelup-reward"><div class="levelup-reward-icon">💰</div><div class="levelup-reward-val">+100</div><div class="levelup-reward-label">Coins</div></div>
        <div class="levelup-reward"><div class="levelup-reward-icon">❤️</div><div class="levelup-reward-val">+10</div><div class="levelup-reward-label">Max HP</div></div>
      </div>
      <button class="btn btn-primary btn-lg mt-4" id="levelup-close">CONTINUE YOUR JOURNEY</button>
    </div>
  `;
  $('#overlay-root').appendChild(overlay);
  Store.update(d => {
    d.guildCoins += 100;
    d.stats.maxHp += 10;
  });
  $('#levelup-close').onclick = () => { overlay.remove(); render(); };
}

// ═══════════════════════════════════════════
//  REST TIMER
// ═══════════════════════════════════════════
function startRestTimer(seconds=90) {
  clearInterval(App.restTimer);
  App.restSeconds = seconds;
  const overlay = el('div', 'rest-timer-overlay');
  overlay.id = 'rest-timer-overlay';
  overlay.innerHTML = `
    <div class="rest-timer-label">REST PERIOD</div>
    <div class="rest-timer-circle">
      <div class="rest-timer-number" id="rest-num">${seconds}</div>
    </div>
    <div class="rest-timer-sub">Next set incoming...</div>
    <button class="btn btn-ghost" id="rest-skip">Skip Rest</button>
  `;
  $('#overlay-root').appendChild(overlay);
  App.restTimer = setInterval(() => {
    App.restSeconds--;
    const numEl = $('#rest-num');
    if(numEl) numEl.textContent = App.restSeconds;
    if(App.restSeconds <= 0) {
      clearInterval(App.restTimer);
      overlay.remove();
    }
  }, 1000);
  overlay.querySelector('#rest-skip').onclick = () => { clearInterval(App.restTimer); overlay.remove(); };
}

// ═══════════════════════════════════════════
//  WORKOUT ENGINE
// ═══════════════════════════════════════════
function startWorkout(exerciseId) {
  const exData = EXERCISES.find(e => e.id === exerciseId);
  if(!exData) return;
  App.activeWorkout = {
    exercise: exData,
    startTime: Date.now(),
    sets: [{reps:'',weight:'',done:false},{reps:'',weight:'',done:false},{reps:'',weight:'',done:false}],
    totalVolume: 0,
    totalReps: 0,
    totalSets: 0,
  };
  App.workoutSeconds = 0;
  clearInterval(App.workoutTimer);
  App.workoutTimer = setInterval(() => {
    App.workoutSeconds++;
    const timerEl = $('#workout-timer');
    if(timerEl) timerEl.textContent = fmt.time(App.workoutSeconds);
  }, 1000);
  render();
  scrollTo(0,0);
}

function finishWorkout() {
  if(!App.activeWorkout) return;
  clearInterval(App.workoutTimer);
  const w = App.activeWorkout;
  const totalVol = w.sets.filter(s=>s.done).reduce((sum,s) => sum + (parseFloat(s.weight)||0)*(parseInt(s.reps)||0), 0);
  const totalReps = w.sets.filter(s=>s.done).reduce((sum,s) => sum + (parseInt(s.reps)||0), 0);
  const earnedXp = Math.round(totalVol * 0.1 + totalReps * 2 + w.exercise.powerXp);
  Store.update(d => {
    d.stats.totalWorkouts++;
    d.stats.totalVolume += totalVol;
    d.stats.streak++;
    if(d.stats.streak > d.stats.longestStreak) d.stats.longestStreak = d.stats.streak;
    d.stats.lastWorkout = Date.now();
    d.stats.strength = Math.min(100, d.stats.strength + Math.random()*2);
    d.stats.endurance = Math.min(100, d.stats.endurance + Math.random()*1.5);
    d.workouts.push({ id: Date.now(), exercise: w.exercise.id, sets: w.sets.filter(s=>s.done), date: Date.now(), volume: totalVol, duration: App.workoutSeconds });
    if(d.weeklyVolume) d.weeklyVolume[6] = (d.weeklyVolume[6]||0) + totalVol;
  });
  const result = XP.addXp(earnedXp);
  showXpNotif(earnedXp, 'Workout Complete');
  App.activeWorkout = null;
  if(result.leveled) {
    setTimeout(() => showLevelUp(result.newLevel, Store._data.user.class), 2500);
  }
  render();
}

// ═══════════════════════════════════════════
//  QUEST ENGINE
// ═══════════════════════════════════════════
function initQuests() {
  const data = Store._data;
  const today = new Date().toDateString();
  if(data.quests.lastReset !== today || data.quests.daily.length === 0) {
    const pool = [...QUEST_POOL.daily];
    const picked = [];
    for(let i=0;i<3;i++) {
      const idx = Math.floor(Math.random()*pool.length);
      picked.push({ ...pool.splice(idx,1)[0], progress:0, completed:false });
    }
    Store.update(d => {
      d.quests.daily = picked;
      d.quests.weekly = QUEST_POOL.weekly.map(q => ({...q, progress:0, completed:false}));
      d.quests.story = QUEST_POOL.story.map(q => ({...q, progress:0, completed:false}));
      d.quests.boss = QUEST_POOL.boss.map(q => ({...q, progress:823450, completed:false}));
      d.quests.lastReset = today;
    });
  }
}

function completeQuest(questId, tab) {
  const data = Store._data;
  const questArr = data.quests[tab];
  const quest = questArr.find(q => q.id === questId);
  if(!quest || quest.completed) return;
  Store.update(d => {
    const q = d.quests[tab].find(q=>q.id===questId);
    if(q) { q.completed = true; q.progress = q.target; }
    d.guildCoins += quest.coins;
  });
  const result = XP.addXp(quest.xp);
  showXpNotif(quest.xp, 'Quest Complete!');
  if(result.leveled) setTimeout(() => showLevelUp(result.newLevel, data.user.class), 2500);
  render();
}

// ═══════════════════════════════════════════
//  RENDER ENGINE — Main Router
// ═══════════════════════════════════════════
function render() {
  const data = Store._data;
  if(!data.initialized || !data.user.class) {
    renderOnboarding();
    return;
  }
  applyClassTheme(data.user.class);
  renderShell(data);
}

function applyClassTheme(classId) {
  const cls = CLASSES[classId] || CLASSES.shadow;
  document.body.className = cls.cssClass;
  document.documentElement.style.setProperty('--class-color', cls.color);
  document.documentElement.style.setProperty('--class-glow', cls.glow);
  document.documentElement.style.setProperty('--class-shadow', `0 0 30px ${cls.color}55`);
}

// ═══════════════════════════════════════════
//  ONBOARDING
// ═══════════════════════════════════════════
function renderOnboarding() {
  const root = $('#app-root');
  let selectedClass = null;

  const particles = Array.from({length: 30}, (_,i) => `
    <div class="particle" style="
      left:${Math.random()*100}%;
      width:${2+Math.random()*3}px;
      height:${2+Math.random()*3}px;
      animation-duration:${8+Math.random()*12}s;
      animation-delay:${Math.random()*8}s;
      background: hsla(${Math.random()*60+250},80%,70%,0.8);
    "></div>`).join('');

  root.innerHTML = `
    <div class="onboarding-wrap">
      <div class="onboarding-bg"></div>
      <div class="particles-container">${particles}</div>
      <div class="onboarding-content">
        <div class="onboarding-logo-wrap">
          <div class="onboarding-logo-name">ASCEND</div>
          <div class="onboarding-tagline">Your Power Awaits</div>
        </div>

        <div class="onboarding-enter-msg">
          The <span>System</span> has detected extraordinary potential.
          Choose your path and begin your ascension.
        </div>

        <div class="onboarding-form">
          <div class="input-group">
            <label class="input-label">Hunter Name</label>
            <input type="text" class="input-field" id="ob-name" placeholder="Enter your name..." maxlength="20" autocomplete="off" />
          </div>

          <div class="class-picker-label">// Choose Your Class //</div>
          <div class="class-grid" id="class-grid">
            ${Object.values(CLASSES).map(cls => `
              <div class="class-card ${cls.id === 'magic' ? 'class-card-full' : ''}" 
                   data-class="${cls.id}"
                   style="--c-color:${cls.color};--c-rgb:${cls.rgb};"
                   id="class-card-${cls.id}">
                <div class="class-emoji">${cls.emoji}</div>
                <div class="class-name">${cls.name}</div>
                <div class="class-anime">${cls.anime}</div>
                <div class="class-focus">${cls.focus}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="onboarding-cta">
          <div class="system-text">// SYSTEM INITIALIZING //</div>
          <button class="btn btn-primary btn-lg btn-full" id="ob-start" style="opacity:0.5;pointer-events:none;">
            ⚡ ARISE
          </button>
        </div>
      </div>
    </div>
  `;

  // Class selection
  $$('.class-card').forEach(card => {
    card.onclick = () => {
      selectedClass = card.dataset.class;
      $$('.class-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      const cls = CLASSES[selectedClass];
      document.documentElement.style.setProperty('--class-color', cls.color);
      document.documentElement.style.setProperty('--class-glow', cls.glow);
      applyClassTheme(selectedClass);
      const btn = $('#ob-start');
      if(btn) { btn.style.opacity='1'; btn.style.pointerEvents='auto'; }
    };
  });

  // Name validation
  $('#ob-name').oninput = function() {
    const btn = $('#ob-start');
    if(btn && selectedClass && this.value.trim().length >= 2) {
      btn.style.opacity='1'; btn.style.pointerEvents='auto';
    } else if(btn) {
      btn.style.opacity='0.5'; btn.style.pointerEvents='none';
    }
  };

  $('#ob-start').onclick = () => {
    const name = $('#ob-name').value.trim() || 'Hunter';
    if(!selectedClass) { selectedClass = 'shadow'; }

    // Show loading
    root.innerHTML = `
      <div class="loading-screen">
        <div class="loading-logo">ASCEND</div>
        <div class="loading-bar-wrap">
          <div class="loading-bar-track"><div class="loading-bar-fill" id="load-bar" style="width:0%"></div></div>
        </div>
        <div class="loading-status" id="load-status">INITIALIZING SYSTEM...</div>
      </div>
    `;

    const statuses = ['ANALYZING POTENTIAL...','CALIBRATING POWER LEVEL...','SUMMONING CLASS DATA...','LOADING QUEST BOARD...','ARISE!'];
    let pct = 0;
    const loadInterval = setInterval(() => {
      pct += 20;
      const bar = $('#load-bar');
      const status = $('#load-status');
      if(bar) bar.style.width = pct+'%';
      if(status) status.textContent = statuses[Math.floor((pct/20)-1)] || 'ARISE!';
      if(pct >= 100) {
        clearInterval(loadInterval);
        Store.update(d => {
          d.initialized = true;
          d.user.name = name;
          d.user.class = selectedClass;
          d.user.joinDate = Date.now();
          d.stats.id = `HLV-${Date.now().toString(36).toUpperCase()}`;
        });
        initQuests();
        setTimeout(() => { App.currentPage = 'dashboard'; render(); }, 600);
      }
    }, 400);
  };
}

// ═══════════════════════════════════════════
//  APP SHELL
// ═══════════════════════════════════════════
function renderShell(data) {
  const clsData = CLASSES[data.user.class] || CLASSES.shadow;
  const level = XP.getLevel(data.stats.totalXp);
  const xpInfo = XP.toNextLevel(data.stats.totalXp);
  const rank = XP.getRank(data.stats.totalXp);
  const rankClass = {'E':'e','D':'d','C':'c','B':'b','A':'a','S':'s','SS':'ss','Monarch':'monarch'}[rank] || 'e';

  const root = $('#app-root');
  root.innerHTML = `
    <div class="app-container">
      <nav class="top-nav">
        <div class="nav-brand">ASCEND</div>
        <div class="nav-right">
          <div class="nav-xp">⚡ ${fmt.num(data.stats.totalXp)} XP</div>
          <div class="nav-rank-badge badge-rank-${rankClass}" id="nav-rank" title="Click for Profile">${rank}</div>
        </div>
      </nav>

      <div class="page-content" id="page-content"></div>

      <nav class="bottom-nav">
        ${App.pages.map(p => `
          <button class="nav-item ${p === App.currentPage ? 'active' : ''}" data-page="${p}" id="nav-${p}">
            ${App.pageIcons[p]}
            <span class="nav-icon-label">${App.pageLabels[p]}</span>
            ${p === 'quests' && data.quests.daily.some(q=>!q.completed) ? '<div class="nav-badge"></div>' : ''}
          </button>
        `).join('')}
      </nav>
    </div>
  `;

  // Navigation
  $$('.nav-item').forEach(btn => {
    btn.onclick = () => {
      App.currentPage = btn.dataset.page;
      renderShell(Store._data);
    };
  });
  $('#nav-rank').onclick = () => { App.currentPage = 'profile'; renderShell(Store._data); };

  // Render current page
  const pageEl = $('#page-content');
  switch(App.currentPage) {
    case 'dashboard': renderDashboard(pageEl, data, clsData, level, xpInfo, rank); break;
    case 'workout': renderWorkout(pageEl, data, clsData); break;
    case 'quests': renderQuests(pageEl, data, clsData); break;
    case 'nutrition': renderNutrition(pageEl, data, clsData); break;
    case 'analytics': renderAnalytics(pageEl, data, clsData); break;
    case 'ranking': renderRanking(pageEl, data, clsData); break;
    case 'profile': renderProfile(pageEl, data, clsData, level, rank, rankClass); break;
    case 'store': renderStore(pageEl, data, clsData); break;
  }
}

// ═══════════════════════════════════════════
//  DASHBOARD
// ═══════════════════════════════════════════
function renderDashboard(el, data, cls, level, xpInfo, rank) {
  const powerLvl = XP.getPowerLevel(data.stats);
  const hp = data.stats.hp, maxHp = data.stats.maxHp;
  const mp = data.stats.mp, maxMp = data.stats.maxMp;
  const dailyQuests = (data.quests.daily || []).slice(0,3);

  el.innerHTML = `
    <!-- HERO SECTION -->
    <div class="dashboard-hero">
      <div class="avatar-wrap">
        <div class="avatar-aura"></div>
        <div class="avatar-ring"><div class="avatar-ring-dot"></div></div>
        <div class="avatar-img" style="font-size:2.5rem;">${cls.emoji}</div>
        <div class="avatar-class-badge">${cls.emoji}</div>
      </div>
      <div class="hero-info">
        <div class="hero-greeting">Welcome back,</div>
        <div class="hero-name">${data.user.name}</div>
        <div class="hero-class-tag">${cls.emoji} ${cls.name}</div>
        <div class="hero-xp-section">
          <div class="hero-level-row">
            <span class="hero-level">LVL ${level}</span>
            <span class="hero-xp-text">${xpInfo.current} / ${xpInfo.needed} XP</span>
          </div>
          <div class="xp-bar-track"><div class="xp-bar-fill" style="width:${xpInfo.pct}%"></div></div>
        </div>
      </div>
    </div>

    <!-- HP/MP BARS -->
    <div class="dash-section" style="padding-top:0;">
      <div class="stat-bar-group">
        <div class="stat-bar-item">
          <div class="stat-label-row"><span class="stat-label hp">HP</span><span class="stat-val">${hp}/${maxHp}</span></div>
          <div class="stat-bar-track"><div class="stat-bar-fill hp" style="width:${fmt.pct(hp,maxHp)}%"></div></div>
        </div>
        <div class="stat-bar-item">
          <div class="stat-label-row"><span class="stat-label mp">${cls.mpName.split(' ')[0]}</span><span class="stat-val">${mp}/${maxMp}</span></div>
          <div class="stat-bar-track"><div class="stat-bar-fill mp" style="width:${fmt.pct(mp,maxMp)}%"></div></div>
        </div>
      </div>
    </div>

    <!-- POWER LEVEL -->
    <div class="power-level-card">
      <div class="power-level-label">${cls.powerName.toUpperCase()}</div>
      <div class="power-level-number" id="power-counter">0</div>
      <div class="power-level-sub">${cls.quote}</div>
    </div>

    <!-- QUICK STATS -->
    <div class="stats-row">
      <div class="stat-mini-card">
        <div class="stat-mini-icon">🔥</div>
        <div class="stat-mini-val">${data.stats.streak}</div>
        <div class="stat-mini-label">Day Streak</div>
      </div>
      <div class="stat-mini-card">
        <div class="stat-mini-icon">🏋️</div>
        <div class="stat-mini-val">${data.stats.totalWorkouts}</div>
        <div class="stat-mini-label">Workouts</div>
      </div>
      <div class="stat-mini-card">
        <div class="stat-mini-icon">⚖️</div>
        <div class="stat-mini-val">${fmt.num(data.stats.totalVolume)}</div>
        <div class="stat-mini-label">Volume kg</div>
      </div>
      <div class="stat-mini-card">
        <div class="stat-mini-icon">🏅</div>
        <div class="stat-mini-val">${rank}</div>
        <div class="stat-mini-label">Rank</div>
      </div>
    </div>

    <!-- BOSS RAID BANNER -->
    ${data.bossRaid && data.bossRaid.active ? `
    <div class="raid-banner" id="raid-banner-btn">
      <div class="raid-title"><span class="raid-skull">💀</span> ${data.bossRaid.bossName}</div>
      <div class="raid-hp-row">
        <span class="raid-hp-label">BOSS HP</span>
        <span class="raid-hp-val">${fmt.num(data.bossRaid.bossCurrentHp)} / ${fmt.num(data.bossRaid.bossHp)}</span>
      </div>
      <div class="raid-bar-track">
        <div class="raid-bar-fill" style="width:${fmt.pct(data.bossRaid.bossCurrentHp, data.bossRaid.bossHp)}%"></div>
      </div>
      <div class="raid-joined">👥 ${fmt.num(data.bossRaid.participants)} hunters joined · TAP TO RAID</div>
    </div>
    ` : ''}

    <!-- STREAK CARD -->
    <div class="dash-section">
      <div class="streak-card">
        <div class="streak-fire">🔥</div>
        <div class="streak-info">
          <div class="streak-count">${data.stats.streak}</div>
          <div class="streak-label">Day Streak</div>
          <div class="streak-msg">${data.stats.streak >= 7 ? '🔥 You\'re on fire! Keep the momentum!' : data.stats.streak >= 3 ? '💪 Great consistency!' : 'Start your streak today!'}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-family:'Orbitron',sans-serif;font-size:0.7rem;color:var(--text-muted);">BEST</div>
          <div style="font-family:'Orbitron',sans-serif;font-size:1rem;font-weight:700;color:var(--ki-gold);">${data.stats.longestStreak}</div>
        </div>
      </div>
    </div>

    <!-- QUICK WORKOUT -->
    <div class="dash-section">
      <div class="section-header">
        <div class="section-title">Training Protocols</div>
        <a class="section-link" id="go-train">All Exercises →</a>
      </div>
      <div class="quick-workout-grid">
        <div class="workout-type-card card-interactive" data-ex="bench" style="--w-color:#7c3aed;--w-rgb:124,58,237">
          <div class="wt-icon">🏋️</div>
          <div class="wt-name">Saiyan Strength</div>
          <div class="wt-anime">Dragon Ball Z</div>
          <div class="wt-dur">Strength · 45 min</div>
        </div>
        <div class="workout-type-card card-interactive" data-ex="hiit" style="--w-color:#ef4444;--w-rgb:239,68,68">
          <div class="wt-icon">⚡</div>
          <div class="wt-name">Shadow HIIT</div>
          <div class="wt-anime">Solo Leveling</div>
          <div class="wt-dur">HIIT · 25 min</div>
        </div>
        <div class="workout-type-card card-interactive" data-ex="run" style="--w-color:#3b82f6;--w-rgb:59,130,246">
          <div class="wt-icon">🏃</div>
          <div class="wt-name">Reiatsu Run</div>
          <div class="wt-anime">Bleach</div>
          <div class="wt-dur">Cardio · 30 min</div>
        </div>
        <div class="workout-type-card card-interactive" data-ex="yoga" style="--w-color:#10b981;--w-rgb:16,185,129">
          <div class="wt-icon">🧘</div>
          <div class="wt-name">Magic Circuit</div>
          <div class="wt-anime">Black Clover</div>
          <div class="wt-dur">Flex · 20 min</div>
        </div>
      </div>
    </div>

    <!-- DAILY QUESTS MINI -->
    <div class="dash-section">
      <div class="section-header">
        <div class="section-title">Daily Missions</div>
        <a class="section-link" id="go-quests">View All →</a>
      </div>
      <div class="mini-quest-list">
        ${dailyQuests.map(q => `
          <div class="mini-quest ${q.completed ? 'done' : ''}" data-qid="${q.id}">
            <div class="quest-check ${q.completed ? 'done' : ''}">${q.completed ? '✓' : ''}</div>
            <div class="mini-quest-info">
              <div class="mini-quest-name">${q.icon} ${q.title}</div>
              <div class="mini-quest-progress">${q.completed ? '✓ Completed' : `${q.progress || 0}/${q.target} ${q.metric}`}</div>
            </div>
            <div class="mini-quest-xp">+${q.xp} XP</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div style="height:20px;"></div>
  `;

  // Animate power counter
  const counterEl = document.getElementById('power-counter');
  if(counterEl) {
    let cur = 0;
    const target = powerLvl;
    const step = Math.ceil(target / 60);
    const interval = setInterval(() => {
      cur = Math.min(cur + step, target);
      counterEl.textContent = cur.toLocaleString();
      if(cur >= target) clearInterval(interval);
    }, 16);
  }

  // Navigation links
  document.getElementById('go-train')?.addEventListener('click', () => { App.currentPage='workout'; renderShell(Store._data); });
  document.getElementById('go-quests')?.addEventListener('click', () => { App.currentPage='quests'; renderShell(Store._data); });
  document.getElementById('raid-banner-btn')?.addEventListener('click', () => { App.currentPage='quests'; App.questTab='boss'; renderShell(Store._data); });

  // Quick workout
  $$('.workout-type-card').forEach(card => {
    card.onclick = () => { App.currentPage='workout'; startWorkout(card.dataset.ex); renderShell(Store._data); };
  });

  // Mini quest check-off
  $$('.mini-quest').forEach(q => {
    q.querySelector('.quest-check')?.addEventListener('click', (e) => {
      e.stopPropagation();
      completeQuest(q.dataset.qid, 'daily');
    });
  });
}

// ═══════════════════════════════════════════
//  WORKOUT PAGE
// ═══════════════════════════════════════════
function renderWorkout(container, data, cls) {
  if(App.activeWorkout) { renderActiveWorkout(container, data, cls); return; }

  const filtered = App.workoutFilter === 'all' ? EXERCISES : EXERCISES.filter(e => e.type === App.workoutFilter);
  const records = data.workouts || [];
  const getPR = (exId) => {
    const exWkts = records.filter(w => w.exercise === exId);
    if(!exWkts.length) return null;
    const maxVol = Math.max(...exWkts.map(w => (w.sets||[]).reduce((s,set) => s + (parseFloat(set.weight)||0)*(parseInt(set.reps)||0), 0)));
    return maxVol > 0 ? maxVol : null;
  };

  container.innerHTML = `
    <div style="padding:16px 16px 8px;">
      <div style="font-family:'Cinzel',serif;font-size:1.1rem;font-weight:700;color:var(--text-primary);">Training Chamber</div>
      <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px;">${cls.workoutStyle}</div>
    </div>

    <!-- Categories -->
    <div class="workout-categories">
      ${WORKOUT_TYPES.map(t => `
        <div class="cat-pill ${t.key === App.workoutFilter ? 'active' : ''}" data-filter="${t.key}">${t.label}</div>
      `).join('')}
    </div>

    <!-- Exercise List -->
    <div class="exercise-list">
      ${filtered.map(ex => {
        const pr = getPR(ex.id);
        return `
        <div class="exercise-card" data-ex="${ex.id}">
          <div class="exercise-card-header">
            <div class="exercise-icon-wrap">${ex.icon}</div>
            <div class="exercise-info">
              <div class="exercise-name">${ex.name}</div>
              <div class="exercise-anime-name">"${ex.animeName}"</div>
              <div class="exercise-tags">
                ${ex.tags.map(t => `<span class="exercise-tag">${t}</span>`).join('')}
              </div>
            </div>
            <div class="exercise-arrow">›</div>
          </div>
          ${pr ? `<div class="exercise-pr">🏅 PR: ${fmt.num(pr)}kg vol</div>` : ''}
        </div>
      `}).join('')}
    </div>
  `;

  // Filter tabs
  $$('.cat-pill').forEach(pill => {
    pill.onclick = () => { App.workoutFilter = pill.dataset.filter; renderWorkout(container, data, cls); };
  });

  // Start exercise
  $$('.exercise-card').forEach(card => {
    card.onclick = () => startWorkout(card.dataset.ex);
  });
}

function renderActiveWorkout(container, data, cls) {
  const w = App.activeWorkout;
  const ex = w.exercise;
  const completedSets = w.sets.filter(s=>s.done);
  const totalVol = completedSets.reduce((sum,s) => sum + (parseFloat(s.weight)||0)*(parseInt(s.reps)||0), 0);

  container.innerHTML = `
    <div class="active-workout-header">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:0.65rem;color:var(--text-muted);letter-spacing:0.1em;text-transform:uppercase;margin-bottom:2px;">NOW TRAINING</div>
          <div class="workout-name-display">${ex.icon} ${ex.name}</div>
          <div style="font-size:0.65rem;color:var(--class-color);margin-top:2px;">"${ex.animeName}"</div>
        </div>
        <div style="text-align:right;">
          <div class="workout-timer" id="workout-timer">${fmt.time(App.workoutSeconds)}</div>
          <div style="font-size:0.55rem;color:var(--text-muted);letter-spacing:0.1em;text-transform:uppercase;">ELAPSED</div>
        </div>
      </div>
      <div class="workout-stats-live">
        <div class="workout-stat-live">
          <div class="workout-stat-live-val">${completedSets.length}/${w.sets.length}</div>
          <div class="workout-stat-live-label">Sets Done</div>
        </div>
        <div class="workout-stat-live">
          <div class="workout-stat-live-val">${fmt.num(totalVol)}</div>
          <div class="workout-stat-live-label">Volume (kg)</div>
        </div>
        <div class="workout-stat-live">
          <div class="workout-stat-live-val">+${Math.round(totalVol*0.1 + ex.powerXp)}</div>
          <div class="workout-stat-live-label">Est. XP</div>
        </div>
      </div>
    </div>

    <div class="set-logger">
      <div style="font-family:'Cinzel',serif;font-size:0.8rem;font-weight:700;color:var(--text-secondary);letter-spacing:0.1em;text-transform:uppercase;margin-bottom:4px;">— Set Logger —</div>
      ${w.sets.map((set, i) => `
        <div class="set-item ${set.done ? 'pr-set' : ''}" id="set-${i}">
          <div class="set-num">${i+1}</div>
          <div class="set-input-wrap">
            <input type="number" class="set-input" placeholder="0" value="${set.reps}" id="reps-${i}" min="0" max="999" />
            <span class="set-sep">×</span>
            <input type="number" class="set-input" placeholder="0" value="${set.weight}" id="weight-${i}" min="0" max="999" step="2.5" />
            <span class="set-kg">kg</span>
          </div>
          ${set.done ? `<div class="pr-badge">⚡ SET ${i+1}</div>` : ''}
          <div class="set-done-btn ${set.done ? 'checked' : ''}" id="setbtn-${i}">${set.done ? '✓' : ''}</div>
        </div>
      `).join('')}

      <button class="btn btn-ghost btn-sm" id="add-set-btn">+ Add Set</button>

      <div class="divider"><span class="divider-label">REST TIMER</span></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
        ${[30,60,90,120,180].map(s => `<button class="btn btn-ghost btn-sm rest-btn" data-sec="${s}">${s}s Rest</button>`).join('')}
      </div>

      <div class="divider"></div>
      <div style="display:flex;gap:10px;">
        <button class="btn btn-ghost" id="cancel-workout" style="flex:1;">Cancel</button>
        <button class="btn btn-success" id="finish-workout" style="flex:2;">⚡ FINISH & CLAIM XP</button>
      </div>
    </div>
  `;

  // Set inputs
  w.sets.forEach((set, i) => {
    document.getElementById(`reps-${i}`)?.addEventListener('input', e => { w.sets[i].reps = e.target.value; });
    document.getElementById(`weight-${i}`)?.addEventListener('input', e => { w.sets[i].weight = e.target.value; });
    const btn = document.getElementById(`setbtn-${i}`);
    if(btn) btn.onclick = () => {
      w.sets[i].done = !w.sets[i].done;
      if(w.sets[i].done) {
        const vol = (parseFloat(w.sets[i].weight)||0)*(parseInt(w.sets[i].reps)||0);
        if(vol > 0) {
          showXpNotif(Math.round(ex.powerXp * 0.3), 'Set Complete!');
          const el2 = document.getElementById(`set-${i}`);
          if(el2) el2.style.animation = 'power-surge 0.5s ease';
          startRestTimer(90);
        }
      }
      renderActiveWorkout(container, data, cls);
    };
  });

  document.getElementById('add-set-btn')?.addEventListener('click', () => {
    w.sets.push({reps:'',weight:'',done:false});
    renderActiveWorkout(container, data, cls);
  });

  $$('.rest-btn').forEach(btn => {
    btn.onclick = () => startRestTimer(parseInt(btn.dataset.sec));
  });

  document.getElementById('finish-workout')?.addEventListener('click', finishWorkout);
  document.getElementById('cancel-workout')?.addEventListener('click', () => {
    clearInterval(App.workoutTimer);
    App.activeWorkout = null;
    renderWorkout(container, data, cls);
  });
}

// ═══════════════════════════════════════════
//  QUESTS PAGE
// ═══════════════════════════════════════════
function renderQuests(container, data, cls) {
  const allTabs = ['daily', 'weekly', 'story', 'boss'];
  const tabLabels = { daily:'Daily', weekly:'Weekly', story:'Story', boss:'⚔️ Raid' };
  const quests = data.quests[App.questTab] || [];

  container.innerHTML = `
    <div style="padding:16px 16px 8px;">
      <div style="font-family:'Cinzel',serif;font-size:1.1rem;font-weight:700;color:var(--text-primary);">Mission Board</div>
      <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px;">Complete quests to earn XP and Guild Coins</div>
    </div>

    <div style="padding:0 16px;display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
      <div style="font-family:'Orbitron',sans-serif;font-size:0.7rem;color:#fbbf24;display:flex;align-items:center;gap:4px;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.2);border-radius:20px;padding:4px 12px;">
        💰 ${data.guildCoins} Guild Coins
      </div>
    </div>

    <div class="quest-tabs">
      ${allTabs.map(t => `<div class="quest-tab ${t === App.questTab ? 'active' : ''}" data-tab="${t}">${tabLabels[t]}</div>`).join('')}
    </div>

    <div class="quest-list">
      ${quests.length === 0 ? `<div style="text-align:center;padding:40px 20px;color:var(--text-muted);font-size:0.8rem;">No quests in this category</div>` :
        quests.map(q => `
        <div class="quest-card ${q.type} ${q.completed ? 'completed' : ''}" style="--q-color:${q.color||'var(--class-color)'}">
          <div class="quest-header">
            <div class="quest-type-icon">${q.icon}</div>
            <div class="quest-title-section">
              <div class="quest-type-label">${q.type.toUpperCase()}</div>
              <div class="quest-title">${q.title}</div>
              <div class="quest-desc">${q.desc}</div>
            </div>
          </div>

          ${q.type !== 'story' ? `
          <div class="quest-progress-section">
            <div class="quest-progress-row">
              <span class="quest-progress-label">Progress</span>
              <span class="quest-progress-val">${Math.min(q.progress||0, q.target)} / ${q.target} ${q.metric}</span>
            </div>
            <div class="quest-progress-track">
              <div class="quest-progress-fill" style="width:${fmt.pct(q.progress||0, q.target)}%"></div>
            </div>
          </div>` : ''}

          <div class="quest-rewards">
            <div class="quest-reward-chip xp">⚡ +${q.xp} XP</div>
            <div class="quest-reward-chip gold">💰 +${q.coins} Coins</div>
            ${q.type==='boss'?`<div class="quest-reward-chip">👥 ${fmt.num(q.participants||0)} Hunters</div>`:''}
          </div>

          ${!q.completed ? `<button class="btn btn-primary btn-sm btn-full mt-4" style="margin-top:12px;" data-qid="${q.id}" data-tab="${App.questTab}">
            ${q.type === 'boss' ? '⚔️ JOIN RAID & ATTACK' : '✓ MARK AS COMPLETE'}
          </button>` : ''}
        </div>
      `).join('')}
    </div>
  `;

  // Tab switching
  $$('.quest-tab').forEach(t => {
    t.onclick = () => { App.questTab = t.dataset.tab; renderQuests(container, data, cls); };
  });

  // Complete quest buttons
  $$('[data-qid]').forEach(btn => {
    btn.onclick = () => completeQuest(btn.dataset.qid, btn.dataset.tab);
  });
}

// ═══════════════════════════════════════════
//  NUTRITION PAGE
// ═══════════════════════════════════════════
function renderNutrition(container, data, cls) {
  const n = data.nutrition;
  const calPct = Math.min(100, Math.round((n.calories / n.goal) * 100));
  const remainCals = Math.max(0, n.goal - n.calories);
  const protPct = fmt.pct(n.protein, n.macroGoal.protein);
  const carbPct = fmt.pct(n.carbs, n.macroGoal.carbs);
  const fatPct  = fmt.pct(n.fat, n.macroGoal.fat);

  container.innerHTML = `
    <div style="padding:16px 16px 8px;">
      <div style="font-family:'Cinzel',serif;font-size:1.1rem;font-weight:700;color:var(--text-primary);">Feast of Champions</div>
      <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px;">Fuel your ${cls.name} training</div>
    </div>

    <!-- Summary Card -->
    <div class="nutrition-summary">
      <div class="calorie-ring-wrap">
        <div class="calorie-ring" style="--pct:${calPct}">
          <div class="calorie-ring-inner">
            <div class="calorie-consumed">${fmt.num(n.calories)}</div>
            <div class="calorie-unit">kcal</div>
          </div>
        </div>
        <div class="calorie-stats">
          <div class="calorie-stat-row"><span class="calorie-stat-label">🎯 Goal</span><span class="calorie-stat-val">${n.goal}</span></div>
          <div class="calorie-stat-row"><span class="calorie-stat-label">✅ Consumed</span><span class="calorie-stat-val">${fmt.num(n.calories)}</span></div>
          <div class="calorie-stat-row"><span class="calorie-stat-label">⚡ Remaining</span><span class="calorie-stat-val" style="color:${remainCals > 0 ? 'var(--mana-green)' : 'var(--blood-red)'};">${fmt.num(remainCals)}</span></div>
          <div class="calorie-stat-row"><span class="calorie-stat-label">🔥 Burned</span><span class="calorie-stat-val">${fmt.num(data.stats.totalCaloriesBurned)}</span></div>
        </div>
      </div>

      <!-- Macro Bars -->
      <div class="macro-bars">
        <div class="macro-bar-row">
          <span class="macro-icon">🥩</span>
          <span class="macro-label" style="color:#a855f7;">Protein</span>
          <div class="macro-track"><div class="macro-fill protein" style="width:${protPct}%"></div></div>
          <span class="macro-val-text">${n.protein}g/${n.macroGoal.protein}g</span>
        </div>
        <div class="macro-bar-row">
          <span class="macro-icon">🌾</span>
          <span class="macro-label" style="color:#f59e0b;">Carbs</span>
          <div class="macro-track"><div class="macro-fill carb" style="width:${carbPct}%"></div></div>
          <span class="macro-val-text">${n.carbs}g/${n.macroGoal.carbs}g</span>
        </div>
        <div class="macro-bar-row">
          <span class="macro-icon">🥑</span>
          <span class="macro-label" style="color:#ef4444;">Fat</span>
          <div class="macro-track"><div class="macro-fill fat" style="width:${fatPct}%"></div></div>
          <span class="macro-val-text">${n.fat}g/${n.macroGoal.fat}g</span>
        </div>
      </div>
    </div>

    <!-- Water Tracker -->
    <div class="water-tracker">
      <div class="water-header">
        <div class="water-title">💧 Ki Hydration</div>
        <div class="water-val">${n.water} / 8 glasses</div>
      </div>
      <div class="water-cups">
        ${Array.from({length:8}, (_,i) => `
          <div class="water-cup ${i < n.water ? 'filled' : ''}" data-cup="${i+1}">💧</div>
        `).join('')}
      </div>
      <div style="font-size:0.65rem;color:var(--text-muted);">Tap cups to log water intake</div>
    </div>

    <!-- Meal Presets -->
    <div class="meal-presets">
      <div class="section-header">
        <div class="section-title">Anime Meal Presets</div>
      </div>
      <div class="meal-preset-scroll">
        ${MEAL_PRESETS.map(m => `
          <div class="meal-preset-card" data-meal="${m.id}">
            <span class="meal-preset-emoji">${m.emoji}</span>
            <div class="meal-preset-name">${m.name}</div>
            <div class="meal-preset-anime">${m.anime}</div>
            <div class="meal-preset-cals">${m.cal} kcal</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Meal Log -->
    <div class="meal-log">
      <div class="section-header" style="padding:0 16px;">
        <div class="section-title">Today's Log</div>
        <button class="btn btn-ghost btn-sm" id="custom-meal-btn">+ Add Custom</button>
      </div>
      ${(n.meals || []).length === 0 ? 
        `<div style="padding:20px 16px;text-align:center;color:var(--text-muted);font-size:0.8rem;">No meals logged yet. Add your first meal above! 🍽️</div>` :
        (n.meals || []).map(m => `
          <div class="meal-log-item">
            <div class="meal-log-icon">${m.emoji || '🍽️'}</div>
            <div class="meal-log-info">
              <div class="meal-log-name">${m.name}</div>
              <div class="meal-log-time">${m.time || 'Today'}</div>
            </div>
            <div class="meal-log-cals">${m.cal} kcal</div>
          </div>
        `).join('')
      }
    </div>

    <div style="height:30px;"></div>
  `;

  // Water cups
  $$('.water-cup').forEach(cup => {
    cup.onclick = () => {
      const val = parseInt(cup.dataset.cup);
      Store.update(d => { d.nutrition.water = d.nutrition.water === val ? val-1 : val; });
      renderNutrition(container, Store._data, cls);
    };
  });

  // Meal presets
  $$('.meal-preset-card').forEach(card => {
    card.onclick = () => {
      const meal = MEAL_PRESETS.find(m => m.id === card.dataset.meal);
      if(!meal) return;
      Store.update(d => {
        d.nutrition.calories += meal.cal;
        d.nutrition.protein += meal.protein;
        d.nutrition.carbs += meal.carbs;
        d.nutrition.fat += meal.fat;
        d.nutrition.meals.push({ ...meal, time: new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}) });
      });
      showXpNotif(50, 'Meal Logged');
      renderNutrition(container, Store._data, CLASSES[Store._data.user.class]);
    };
  });
}

// ═══════════════════════════════════════════
//  ANALYTICS PAGE
// ═══════════════════════════════════════════
function renderAnalytics(container, data, cls) {
  const weekVol = data.weeklyVolume || [0,0,0,0,0,0,0];
  const maxVol = Math.max(...weekVol, 1);
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const totalVol = weekVol.reduce((s,v)=>s+v,0);

  // Build a 10-week contribution grid (70 days)
  const calDays = Array.from({length:70}, (_,i) => {
    const rand = Math.random();
    if(rand < 0.25) return 0;
    if(rand < 0.5) return 1;
    if(rand < 0.7) return 2;
    if(rand < 0.85) return 3;
    return 4;
  });
  calDays[69] = 4; // today is active

  const prs = [
    {emoji:'🏋️', name:'Deadlift', weight:'140', unit:'kg', date:'Apr 25'},
    {emoji:'🤜', name:'Bench Press', weight:'100', unit:'kg', date:'Apr 22'},
    {emoji:'🦵', name:'Squat', weight:'120', unit:'kg', date:'Apr 19'},
    {emoji:'💪', name:'OHP', weight:'65', unit:'kg', date:'Apr 15'},
  ];

  container.innerHTML = `
    <div style="padding:16px 16px 8px;">
      <div style="font-family:'Cinzel',serif;font-size:1.1rem;font-weight:700;color:var(--text-primary);">Battle Records</div>
      <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px;">Your power growth over time</div>
    </div>

    <!-- Hero Stat -->
    <div class="analytics-hero">
      <div class="analytics-title">// Total Volume This Week //</div>
      <div class="analytics-big-num">${fmt.num(totalVol)}</div>
      <div class="analytics-big-label">kg Lifted</div>
      <div class="analytics-subtitle" style="margin-top:8px;">Workouts: ${data.stats.totalWorkouts} · Streak: ${data.stats.streak} days</div>
    </div>

    <!-- Volume Chart -->
    <div class="dash-section">
      <div class="section-header">
        <div class="section-title">Weekly Volume</div>
      </div>
      <div class="mini-chart">
        ${weekVol.map((vol, i) => `
          <div class="chart-bar-col">
            <div class="chart-bar ${i===6?'today':''}" style="height:${Math.max(8, Math.round((vol/maxVol)*100))}%;"></div>
            <div class="chart-bar-label">${days[i]}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Power Stats -->
    <div class="dash-section">
      <div class="section-header"><div class="section-title">Character Stats</div></div>
      <div class="stat-list">
        ${[
          ['⚡ Strength', data.stats.strength, 100],
          ['💨 Speed', data.stats.speed, 100],
          ['❤️ Endurance', data.stats.endurance, 100],
          ['🎯 Technique', data.stats.technique, 100],
          ['🔥 Willpower', data.stats.willpower, 100],
        ].map(([label, val, max]) => `
          <div class="stat-row">
            <div class="stat-row-label">${label}</div>
            <div class="stat-row-bar-track"><div class="stat-row-bar-fill" style="width:${fmt.pct(val,max)}%"></div></div>
            <div class="stat-row-val">${Math.round(val)}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Training Calendar -->
    <div class="dash-section">
      <div class="section-header"><div class="section-title">Training Calendar</div></div>
      <div class="streak-calendar">
        <div style="display:flex;justify-content:space-around;margin-bottom:4px;">
          ${['S','M','T','W','T','F','S'].map(d=>`<div style="font-size:0.5rem;color:var(--text-muted);text-align:center;">${d}</div>`).join('')}
        </div>
        <div class="streak-cal-grid">
          ${calDays.map((lvl,i) => `<div class="streak-cal-day l${lvl} ${i===69?'today':''}" title="Day ${i+1}"></div>`).join('')}
        </div>
        <div style="display:flex;align-items:center;gap:6px;margin-top:8px;justify-content:flex-end;">
          <span style="font-size:0.55rem;color:var(--text-muted);">Less</span>
          ${[0,1,2,3,4].map(l=>`<div style="width:10px;height:10px;border-radius:2px;" class="streak-cal-day l${l}"></div>`).join('')}
          <span style="font-size:0.55rem;color:var(--text-muted);">More</span>
        </div>
      </div>
    </div>

    <!-- PR Records -->
    <div class="dash-section">
      <div class="section-header"><div class="section-title">Personal Records</div></div>
      <div class="pr-list">
        ${prs.map(pr => `
          <div class="pr-card">
            <div class="pr-emoji">${pr.emoji}</div>
            <div class="pr-info">
              <div class="pr-exercise">${pr.name}</div>
              <div class="pr-date">${pr.date}</div>
            </div>
            <div style="text-align:right;">
              <div class="pr-weight">${pr.weight}<span class="pr-unit"> ${pr.unit}</span></div>
            </div>
            <div style="font-size:0.6rem;color:#fbbf24;margin-left:4px;">🏅 PR</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div style="height:20px;"></div>
  `;
}

// ═══════════════════════════════════════════
//  RANKING PAGE
// ═══════════════════════════════════════════
function renderRanking(container, data, cls) {
  const rankNames = {E:'E-Rank',D:'D-Rank',C:'C-Rank',B:'B-Rank',A:'A-Rank',S:'S-Rank',SS:'SS-Rank',Monarch:'Shadow Monarch'};
  const userRank = XP.getRank(data.stats.totalXp);
  const userPower = XP.getPowerLevel(data.stats);

  const fakeLeaders = [
    { name:'Sung Jin-Woo', cls:'shadow', emoji:'🗡️', power:892450, rank:'Monarch', pos:1 },
    { name:'Kakarot', cls:'saiyan', emoji:'⚡', power:745230, rank:'SS', pos:2 },
    { name:'Ichigo Kurosaki', cls:'soul', emoji:'🌊', power:681000, rank:'SS', pos:3 },
    { name:'Gon Freecss', cls:'nen', emoji:'✨', power:542100, rank:'S', pos:4 },
    { name:'Asta', cls:'magic', emoji:'🍀', power:489300, rank:'S', pos:5 },
    { name:'Killua Zoldyck', cls:'nen', emoji:'✨', power:421000, rank:'A', pos:6 },
    { name: data.user.name, cls: data.user.class, emoji: cls.emoji, power: userPower, rank: userRank, pos: 7, isMe: true },
    { name:'Kenpachi Zaraki', cls:'soul', emoji:'🌊', power:310450, rank:'B', pos:8 },
    { name:'Vegeta', cls:'saiyan', emoji:'⚡', power:287300, rank:'B', pos:9 },
    { name:'Yami Sukehiro', cls:'magic', emoji:'🍀', power:245800, rank:'C', pos:10 },
  ];
  const posMedals = {1:'gold',2:'silver',3:'bronze'};

  container.innerHTML = `
    <div style="padding:16px 16px 8px;">
      <div style="font-family:'Cinzel',serif;font-size:1.1rem;font-weight:700;color:var(--text-primary);">Hunter Rankings</div>
      <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px;">Season 1 · Shadow Moon</div>
    </div>

    <!-- Season Banner -->
    <div class="rank-season-banner">
      <div class="rank-season-title">⚔️ CURRENT SEASON</div>
      <div class="rank-season-name">Shadow Moon Arc</div>
      <div class="rank-season-ends">Season ends in 14 days · Rewards await</div>
      <div class="rank-tier-row">
        ${[
          {r:'E',c:'#94a3b8'},{r:'D',c:'#86efac'},{r:'C',c:'#67e8f9'},
          {r:'B',c:'#818cf8'},{r:'A',c:'#f59e0b'},{r:'S',c:'#ef4444'},
          {r:'SS',c:'#a855f7'},{r:'Monarch',c:'#fbbf24'}
        ].map(({r,c}) => `
          <div class="rank-tier-chip" style="color:${c};border-color:${c}33;background:${c}11;">
            ${r === userRank ? '★ ' : ''}${r}
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Your Rank Card -->
    <div style="margin:16px;padding:16px;background:rgba(124,58,237,0.1);border:1px solid rgba(124,58,237,0.35);border-radius:16px;display:flex;justify-content:space-between;align-items:center;">
      <div>
        <div style="font-size:0.65rem;color:var(--text-muted);letter-spacing:0.1em;text-transform:uppercase;">Your Standing</div>
        <div style="font-family:'Orbitron',sans-serif;font-size:1.5rem;font-weight:900;color:var(--class-glow);">#7</div>
        <div style="font-size:0.7rem;color:var(--text-secondary);margin-top:2px;">Rank: ${rankNames[userRank]}</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:0.65rem;color:var(--text-muted);">Power Level</div>
        <div style="font-family:'Orbitron',sans-serif;font-size:1.2rem;font-weight:900;color:var(--text-primary);">${fmt.num(userPower)}</div>
        <div style="font-size:0.65rem;color:var(--mana-green);">▲ 12,450 this week</div>
      </div>
    </div>

    <!-- Guild Card -->
    <div class="guild-card">
      <div class="guild-header">
        <div class="guild-emblem">⚔️</div>
        <div class="guild-name-section">
          <div class="guild-name">Shadow Legion</div>
          <div class="guild-tag">[SHLEG] · S-Rank Guild</div>
          <div class="guild-rank">Guild Rank: #42 Global</div>
        </div>
      </div>
      <div class="guild-stats">
        <div class="guild-stat"><div class="guild-stat-val">18</div><div class="guild-stat-label">Members</div></div>
        <div class="guild-stat"><div class="guild-stat-val">S</div><div class="guild-stat-label">Tier</div></div>
        <div class="guild-stat"><div class="guild-stat-val">8.2M</div><div class="guild-stat-label">Guild XP</div></div>
        <div class="guild-stat"><div class="guild-stat-val">42</div><div class="guild-stat-label">Global Rank</div></div>
      </div>
      <div class="guild-members-row">
        ${['🗡️','⚡','🌊','🍀','✨','🗡️','⚡'].map(e=>`<div class="guild-member-avatar">${e}</div>`).join('')}
        <span class="guild-more-members">+11 more</span>
      </div>
    </div>

    <!-- Leaderboard -->
    <div style="padding:0 16px 8px;font-family:'Cinzel',serif;font-size:0.8rem;font-weight:700;color:var(--text-secondary);letter-spacing:0.1em;text-transform:uppercase;">Global Power Rankings</div>
    <div class="leaderboard">
      ${fakeLeaders.map(l => `
        <div class="leader-card ${l.isMe?'me':''} ${l.pos<=3?'top'+l.pos:''}">
          <div class="leader-pos ${posMedals[l.pos]||''}">
            ${l.pos === 1 ? '🥇' : l.pos === 2 ? '🥈' : l.pos === 3 ? '🥉' : l.pos}
          </div>
          <div class="leader-avatar">${l.emoji}</div>
          <div class="leader-info">
            <div class="leader-name">${l.name}${l.isMe?' (You)':''}</div>
            <div class="leader-class">${CLASSES[l.cls]?.name || l.cls}</div>
          </div>
          <div class="leader-stats">
            <div class="leader-power">${fmt.num(l.power)}</div>
            <div class="leader-rank-badge">Rank ${l.rank}</div>
          </div>
        </div>
      `).join('')}
    </div>

    <div style="height:20px;"></div>
  `;
}

// ═══════════════════════════════════════════
//  PROFILE PAGE
// ═══════════════════════════════════════════
function renderProfile(container, data, cls, level, rank, rankClass) {
  const powerLevel = XP.getPowerLevel(data.stats);
  const transformation = (() => {
    const t = cls.transformations || [];
    const tvl = cls.thresholds || [];
    let form = t[0];
    for(let i = 0; i < tvl.length; i++) {
      if(data.stats.totalXp >= tvl[i]) form = t[i];
    }
    return form;
  })();

  const achievements = [
    {icon:'🏋️', name:'First Blood', desc:'First workout', unlocked:data.stats.totalWorkouts>=1},
    {icon:'🔥', name:'7-Day Flame', desc:'7-day streak', unlocked:data.stats.longestStreak>=7},
    {icon:'⚡', name:'Power surge', desc:'Reach Level 5', unlocked:level>=5},
    {icon:'🏅', name:'Iron Will', desc:'100 workouts', unlocked:data.stats.totalWorkouts>=100},
    {icon:'👑', name:'S-Rank Hunter', desc:'Reach S-Rank', unlocked:['S','SS','Monarch'].includes(rank)},
    {icon:'💪', name:'Volume King', desc:'100k kg total', unlocked:data.stats.totalVolume>=100000},
    {icon:'🎯', name:'Quest Master', desc:'50 quests done', unlocked:false},
    {icon:'⚔️', name:'Raid Slayer', desc:'Complete a raid', unlocked:false},
    {icon:'🌙', name:'Night Owl', desc:'Train at midnight', unlocked:false},
  ];

  container.innerHTML = `
    <div style="padding:16px 16px 8px;">
      <div style="font-family:'Cinzel',serif;font-size:1.1rem;font-weight:700;color:var(--text-primary);">Hunter License</div>
      <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px;">Your hunter identification</div>
    </div>

    <!-- ID Card -->
    <div class="profile-id-card">
      <div class="profile-top">
        <div class="profile-avatar-wrap">
          <div class="profile-avatar">${cls.emoji}</div>
          <div class="profile-class-icon">${cls.emoji}</div>
        </div>
        <div class="profile-info">
          <div class="profile-username">${data.user.name.toUpperCase()}</div>
          <div class="profile-class-name">${cls.name} · ${cls.anime}</div>
          <div class="profile-joined">Joined ${data.user.joinDate ? fmt.date(data.user.joinDate) : 'Today'}</div>
          <div class="profile-rank-display">
            <div class="profile-rank-icon">⭐</div>
            <div class="profile-rank-name">${rank}-Rank Hunter</div>
          </div>
        </div>
      </div>
      <div class="profile-divider">
        <div class="profile-id-code">ID: HLV-${(data.stats.id||'XXXXXX').toString().slice(-6).toUpperCase()}</div>
      </div>
      <div class="profile-stats-grid">
        <div class="profile-stat">
          <div class="profile-stat-val">${level}</div>
          <div class="profile-stat-label">Level</div>
        </div>
        <div class="profile-stat">
          <div class="profile-stat-val">${fmt.num(powerLevel)}</div>
          <div class="profile-stat-label">Power</div>
        </div>
        <div class="profile-stat">
          <div class="profile-stat-val">${data.stats.totalWorkouts}</div>
          <div class="profile-stat-label">Workouts</div>
        </div>
      </div>
    </div>

    <!-- Transformation Status -->
    <div style="margin:0 16px 16px;padding:14px 18px;background:rgba(124,58,237,0.08);border:1px solid rgba(124,58,237,0.2);border-radius:14px;display:flex;align-items:center;gap:14px;">
      <div style="font-size:2rem;filter:drop-shadow(0 0 10px var(--class-color));">${cls.emoji}</div>
      <div>
        <div style="font-size:0.6rem;color:var(--text-muted);letter-spacing:0.12em;text-transform:uppercase;margin-bottom:2px;">Current Form</div>
        <div style="font-family:'Orbitron',sans-serif;font-size:0.85rem;font-weight:800;color:var(--class-glow);">${transformation}</div>
        <div style="font-size:0.65rem;color:var(--text-muted);margin-top:3px;">${cls.quote}</div>
      </div>
    </div>

    <!-- Character Stats -->
    <div class="dash-section">
      <div class="section-header"><div class="section-title">Battle Statistics</div></div>
      <div class="stat-list">
        ${[
          ['⚡ Strength', data.stats.strength, 100, '#7c3aed'],
          ['💨 Speed', data.stats.speed, 100, '#3b82f6'],
          ['❤️ Endurance', data.stats.endurance, 100, '#ef4444'],
          ['🎯 Technique', data.stats.technique, 100, '#eab308'],
          ['🔥 Willpower', data.stats.willpower, 100, '#10b981'],
        ].map(([label, val, max, color]) => `
          <div class="stat-row">
            <div class="stat-row-label" style="font-size:0.72rem;">${label}</div>
            <div class="stat-row-bar-track">
              <div class="stat-row-bar-fill" style="width:${fmt.pct(val,max)}%;background:linear-gradient(90deg,${color}88,${color});"></div>
            </div>
            <div class="stat-row-val">${Math.round(val)}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Skills -->
    <div class="dash-section">
      <div class="section-header"><div class="section-title">Signature Skills</div></div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${(cls.skills || []).map((skill, i) => `
          <div style="display:flex;align-items:center;gap:12px;padding:12px 14px;background:var(--shadow-card);border:1px solid var(--border-dim);border-radius:12px;${i<2?'border-color:rgba(124,58,237,0.25);':''};opacity:${i<2?1:0.4};">
            <div style="font-size:1.2rem;filter:drop-shadow(0 0 6px var(--class-color));">${cls.emoji}</div>
            <div style="flex:1;">
              <div style="font-family:'Cinzel',serif;font-size:0.78rem;font-weight:700;color:var(--text-primary);">${skill}</div>
              <div style="font-size:0.6rem;color:var(--text-muted);margin-top:2px;">${i<2?'UNLOCKED · ACTIVE':'LOCKED · Level '+((i+1)*5)+' Required'}</div>
            </div>
            ${i<2 ? `<div style="font-size:0.65rem;color:var(--class-glow);font-weight:700;">✓</div>` : `<div style="font-size:0.65rem;color:var(--text-muted);">🔒</div>`}
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Achievements -->
    <div class="dash-section">
      <div class="section-header"><div class="section-title">Achievements</div></div>
      <div class="achievements-grid">
        ${achievements.map(a => `
          <div class="achievement-item ${a.unlocked ? 'unlocked' : 'locked'}" title="${a.desc}">
            <div class="achievement-icon">${a.icon}</div>
            <div class="achievement-name">${a.name}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Settings Quick Access -->
    <div class="dash-section">
      <div class="section-header"><div class="section-title">Settings</div></div>
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${[
          {label:'Sound Effects', key:'soundEffects', desc:'Conquest sounds & alerts'},
          {label:'Notifications', key:'notifications', desc:'Quest & raid alerts'},
        ].map(opt => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:14px;background:var(--shadow-card);border:1px solid var(--border-dim);border-radius:12px;">
            <div>
              <div style="font-size:0.82rem;font-weight:600;color:var(--text-primary);">${opt.label}</div>
              <div style="font-size:0.65rem;color:var(--text-muted);margin-top:2px;">${opt.desc}</div>
            </div>
            <div class="toggle-wrap" data-setting="${opt.key}">
              <div class="toggle ${data.settings[opt.key] ? 'on' : ''}"></div>
            </div>
          </div>
        `).join('')}
        <button class="btn btn-danger btn-full" id="reset-profile" style="margin-top:4px;">Reset Progress</button>
      </div>
    </div>

    <div style="height:20px;"></div>
  `;

  // Toggles
  $$('[data-setting]').forEach(wrap => {
    wrap.onclick = () => {
      const key = wrap.dataset.setting;
      Store.update(d => { d.settings[key] = !d.settings[key]; });
      renderProfile(container, Store._data, cls, level, rank, rankClass);
    };
  });

  document.getElementById('reset-profile')?.addEventListener('click', () => {
    if(confirm('Reset ALL progress? This cannot be undone!')) {
      localStorage.removeItem('ascend_v3');
      location.reload();
    }
  });
}

// ═══════════════════════════════════════════
//  STORE PAGE
// ═══════════════════════════════════════════
function renderStore(container, data, cls) {
  const storeItems = [
    { id:'aura1', name:'Shadow Monarch Aura', desc:'Deep purple swirling shadows animation', preview:'🌑', price:500, section:'auras', owned:false },
    { id:'aura2', name:'Golden Ki Aura', desc:'Dragon Ball Z golden energy burst', preview:'✨', price:600, section:'auras', owned:false },
    { id:'aura3', name:'Reiatsu Wave', desc:'Bleach-style blue spiritual pressure', preview:'💙', price:550, section:'auras', owned:false },
    { id:'aura4', name:'Nen Burst', desc:'HxH yellow nen aura overflow', preview:'⚡', price:480, section:'auras', owned:false },
    { id:'title1', name:'The Unkillable', desc:'Legendary title badge for your profile', preview:'💀', price:300, section:'titles', owned:data.ownedItems?.includes('title1') },
    { id:'title2', name:'Shadow Monarch', desc:'The highest of all hunter titles', preview:'👑', price:1000, section:'titles', owned:data.ownedItems?.includes('title2') },
    { id:'title3', name:'Steel Willpower', desc:'For those who never skip leg day', preview:'🔩', price:250, section:'titles', owned:data.ownedItems?.includes('title3') },
    { id:'quest1', name:'Villain Arc Pack', desc:'10 epic extra daily quests', preview:'📜', price:400, section:'quests', owned:false },
    { id:'quest2', name:'God Arc Missions', desc:'5 legendary quest challenges', preview:'⚔️', price:750, section:'quests', owned:false },
    { id:'theme1', name:'Void Theme', desc:'Full app re-skin: abyssal black', preview:'🌑', price:800, section:'themes', owned:false },
    { id:'theme2', name:'SSJ Theme', desc:'Full app skin: blazing gold', preview:'🌟', price:900, section:'themes', owned:false },
  ];
  const sections = ['auras','titles','quests','themes'];
  const sectionLabels = {auras:'Aura Skins',titles:'Power Titles',quests:'Quest Packs',themes:'UI Themes'};
  const filtered = App.storeSection === 'all' ? storeItems : storeItems.filter(i => i.section === App.storeSection);

  container.innerHTML = `
    <div style="padding:16px 16px 8px;">
      <div style="font-family:'Cinzel',serif;font-size:1.1rem;font-weight:700;color:var(--text-primary);">System Shop</div>
      <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px;">Spend Guild Coins to power up</div>
    </div>

    <!-- Balance -->
    <div class="store-balance">
      <div>
        <div class="balance-label">Guild Coins</div>
        <div style="font-size:0.65rem;color:var(--text-muted);margin-top:2px;">Earned from quests & raids</div>
      </div>
      <div class="balance-amount">💰 ${data.guildCoins}</div>
    </div>

    <!-- Section Tabs -->
    <div class="workout-categories" style="padding:0 16px 8px;">
      ${sections.map(s => `<div class="cat-pill ${s === App.storeSection ? 'active' : ''}" data-sec="${s}">${sectionLabels[s]}</div>`).join('')}
    </div>

    <!-- Store Items -->
    <div class="store-section">
      <div class="store-grid">
        ${filtered.map(item => `
          <div class="store-item ${item.owned ? 'owned' : ''}" data-item="${item.id}" data-price="${item.price}">
            <div class="store-item-preview">${item.preview}</div>
            <div class="store-item-name">${item.name}</div>
            <div class="store-item-desc">${item.desc}</div>
            ${item.owned ? 
              `<div class="store-item-price" style="color:var(--mana-green);">✓ Owned</div>` :
              `<div class="store-item-price">💰 ${item.price}</div>`
            }
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Daily Offer -->
    <div style="margin:0 16px 20px;padding:16px;background:linear-gradient(135deg,rgba(124,58,237,0.12),rgba(245,158,11,0.08));border:1px solid rgba(245,158,11,0.3);border-radius:14px;text-align:center;">
      <div style="font-family:'Orbitron',sans-serif;font-size:0.6rem;letter-spacing:0.2em;color:#fbbf24;margin-bottom:6px;">⚡ DAILY POWER DEAL ⚡</div>
      <div style="font-family:'Cinzel',serif;font-size:0.9rem;font-weight:700;color:var(--text-primary);margin-bottom:4px;">XP Boost Potion x3</div>
      <div style="font-size:0.7rem;color:var(--text-muted);margin-bottom:12px;">+50% XP for 3 workouts</div>
      <div style="display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:12px;">
        <span style="font-family:'Orbitron',sans-serif;font-size:0.8rem;color:var(--text-muted);text-decoration:line-through;">💰 300</span>
        <span style="font-family:'Orbitron',sans-serif;font-size:1rem;font-weight:700;color:#fbbf24;">💰 150</span>
        <span style="font-size:0.65rem;color:#ef4444;font-weight:700;padding:2px 8px;background:rgba(239,68,68,0.15);border-radius:10px;">-50%</span>
      </div>
      <button class="btn btn-primary btn-sm" id="daily-deal-btn">Claim Deal</button>
    </div>

    <div style="height:20px;"></div>
  `;

  // Section tabs
  $$('[data-sec]').forEach(t => {
    t.onclick = () => { App.storeSection = t.dataset.sec; renderStore(container, data, cls); };
  });

  // Buy items
  $$('[data-item]').forEach(item => {
    item.onclick = () => {
      const price = parseInt(item.dataset.price);
      const id = item.dataset.item;
      if(data.ownedItems?.includes(id)) return;
      if(data.guildCoins < price) {
        alert(`Not enough Guild Coins! Need ${price}, you have ${data.guildCoins}.`);
        return;
      }
      Store.update(d => {
        d.guildCoins -= price;
        if(!d.ownedItems) d.ownedItems = [];
        d.ownedItems.push(id);
      });
      showXpNotif(0, 'Item Purchased!');
      renderStore(container, Store._data, cls);
    };
  });

  document.getElementById('daily-deal-btn')?.addEventListener('click', () => {
    if(data.guildCoins >= 150) {
      Store.update(d => { d.guildCoins -= 150; });
      showXpNotif(0, 'XP Boost Activated!');
      renderStore(container, Store._data, cls);
    } else {
      alert('Not enough coins!');
    }
  });
}

// ═══════════════════════════════════════════
//  LOADING SEQUENCE
// ═══════════════════════════════════════════
function showLoadingScreen() {
  const root = $('#app-root');
  root.innerHTML = `
    <div class="loading-screen">
      <div class="loading-logo">ASCEND</div>
      <div class="loading-bar-wrap">
        <div class="loading-bar-track"><div class="loading-bar-fill" id="init-bar" style="width:5%"></div></div>
      </div>
      <div class="loading-status">LOADING SYSTEMS...</div>
    </div>
  `;
  let pct = 5;
  const iv = setInterval(() => {
    pct += 15;
    const bar = document.getElementById('init-bar');
    if(bar) bar.style.width = pct + '%';
    if(pct >= 100) { clearInterval(iv); setTimeout(boot, 200); }
  }, 100);
}

// ═══════════════════════════════════════════
//  BOOT
// ═══════════════════════════════════════════
function boot() {
  Store.load();
  initQuests();
  render();
}

// ═══════════════════════════════════════════
//  PWA SERVICE WORKER REGISTRATION
// ═══════════════════════════════════════════
if('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}

// ═══════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  showLoadingScreen();
});

// ═══════════════════════════════════════════
//  MOTION TRACKING INTEGRATION
// ═══════════════════════════════════════════
const MotionIntegration = {
  _sessionReps: 0,
  _sessionSteps: 0,
  _sessionPlankSec: 0,
  _questUpdateThrottle: null,
  _initialized: false,
  _permissionShown: false,

  // Called once when user navigates to the Workout page
  async initOnWorkoutPage(workoutPageEl) {
    if(!window.MotionTracker) return;

    // Show permission card if on iOS (or first time)
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const needsExplicit = typeof DeviceMotionEvent !== 'undefined' &&
                          typeof DeviceMotionEvent.requestPermission === 'function';

    if(!MotionTracker.isActive()) {
      if(needsExplicit && !this._permissionShown) {
        this._showPermissionCard(workoutPageEl);
        return;
      }
      await this._start(workoutPageEl);
    } else {
      // Already running — mount widget
      this._mountWidget(workoutPageEl);
    }
  },

  _showPermissionCard(containerEl) {
    const card = document.createElement('div');
    card.className = 'motion-permission-card';
    card.innerHTML = `
      <div class="motion-perm-icon">📱</div>
      <div class="motion-perm-title">Enable Motion Tracking</div>
      <div class="motion-perm-desc">
        Allow ASCEND to use your phone's accelerometer to
        <strong>automatically count reps</strong>,
        detect your exercise, and update quests — hands-free.
      </div>
      <button class="btn btn-primary btn-full" id="motion-perm-btn">⚡ Enable Sensor</button>
      <div class="motion-perm-note">Your motion data stays on your device</div>
    `;
    containerEl.insertBefore(card, containerEl.firstChild);
    this._permissionShown = true;

    document.getElementById('motion-perm-btn').onclick = async () => {
      card.remove();
      await this._start(containerEl);
    };
  },

  async _start(containerEl) {
    if(!window.MotionTracker) return;

    const ok = await MotionTracker.init({
      onRep: (d) => this._onRep(d),
      onStep: (d) => this._onStep(d),
      onPlankTick: (s) => this._onPlankTick(s),
      onMotionUpdate: (d) => this._onMotionUpdate(d),
      onPermissionGranted: () => {
        const ind = document.getElementById('mw-indicator');
        if(ind) { ind.className = 'mw-indicator calibrating'; ind.querySelector('span').textContent = 'CALIBRATING'; }
      },
      onPermissionDenied: () => {
        this._showUnsupported(containerEl);
      },
      onCalibrationDone: () => {
        const ind = document.getElementById('mw-indicator');
        if(ind) { ind.className = 'mw-indicator active'; ind.querySelector('span').textContent = 'TRACKING'; }
      },
    });

    if(ok) {
      this._initialized = true;
      this._mountWidget(containerEl);
    } else {
      this._showUnsupported(containerEl);
    }
  },

  _mountWidget(containerEl) {
    if(document.getElementById('motion-widget')) return; // Already mounted
    if(window.MotionWidget) {
      MotionWidget.mount(containerEl);
      if(MotionTracker.isActive()) {
        MotionWidget.setStatus('TRACKING', true);
      }
    }
  },

  _showUnsupported(containerEl) {
    const banner = document.createElement('div');
    banner.className = 'motion-unsupported';
    banner.innerHTML = `
      <span class="motion-unsupported-icon">📵</span>
      Motion tracking not available on this device. Log reps manually.
    `;
    containerEl.insertBefore(banner, containerEl.firstChild);
  },

  // ── Event handlers ─────────────────────────────────────────────
  _onRep(data) {
    this._sessionReps = data.reps;

    // Update widget
    if(window.MotionWidget) {
      MotionWidget.updateCounters(
        data.reps,
        this._sessionSteps,
        this._sessionPlankSec || '--'
      );
      MotionWidget.setExercise(data.exercise || 'AUTO');
    }

    // Flash rep overlay during active workout
    if(App.activeWorkout) {
      this._flashRep(data.reps);
    }

    // Auto-update quest progress (throttled to every 5 reps)
    if(data.reps % 5 === 0) {
      this._updateQuestsFromMotion({ reps: data.reps });
    }

    // Auto-fill the current set's reps input if workout is active
    this._syncActiveSetReps(data.reps);
  },

  _onStep(data) {
    this._sessionSteps = data.steps;
    if(window.MotionWidget) {
      MotionWidget.updateCounters(this._sessionReps, data.steps, this._sessionPlankSec || '--');
    }
    // Update step-based quests
    if(data.steps % 100 === 0) {
      this._updateQuestsFromMotion({ steps: data.steps });
    }
  },

  _onPlankTick(sec) {
    this._sessionPlankSec = sec;
    if(window.MotionWidget) {
      MotionWidget.updateCounters(this._sessionReps, this._sessionSteps, sec);
    }
    // Update plank quest: id q6, target 180 seconds
    this._updateQuestsFromMotion({ plankSeconds: sec });
  },

  _onMotionUpdate(data) {
    // Lightweight — just drives the wave canvas (handled inside MotionWidget)
  },

  // ── Quest auto-update from motion ─────────────────────────────
  _updateQuestsFromMotion({ reps = 0, steps = 0, plankSeconds = 0 }) {
    const d = Store._data;
    let changed = false;

    d.quests.daily.forEach(q => {
      if(q.completed) return;
      let newProgress = q.progress;

      switch(q.metric) {
        case 'reps':
          newProgress = Math.min(q.target, this._sessionReps * 10); // scale: 10 reps = 100 rep quest progress
          break;
        case 'pushups':
          if(MotionTracker.getCurrentExercise() === 'pushup') {
            newProgress = Math.min(q.target, this._sessionReps);
          }
          break;
        case 'sets':
          newProgress = Math.min(q.target, Math.floor(this._sessionReps / 10));
          break;
        case 'seconds': // Plank hold
          newProgress = Math.min(q.target, this._sessionPlankSec);
          break;
      }

      if(newProgress > q.progress) {
        q.progress = newProgress;
        changed = true;

        // Auto-complete if target reached
        if(q.progress >= q.target && !q.completed) {
          q.completed = true;
          d.guildCoins += q.coins;
          const result = XP.addXp(q.xp);
          showXpNotif(q.xp, `Quest: ${q.title}`);
          if(result.leveled) {
            setTimeout(() => showLevelUp(result.newLevel, d.user.class), 2500);
          }
        }
      }
    });

    if(changed) Store.save();
  },

  // ── Rep count flash ────────────────────────────────────────────
  _lastFlashRep: 0,
  _flashRep(reps) {
    if(reps === this._lastFlashRep) return;
    this._lastFlashRep = reps;

    const existing = document.querySelector('.rep-flash-overlay');
    if(existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.className = 'rep-flash-overlay';
    overlay.innerHTML = `<div class="rep-flash-number">${reps}</div>`;
    document.getElementById('overlay-root')?.appendChild(overlay);
    setTimeout(() => overlay.remove(), 1000);
  },

  // ── Sync live reps to active workout set input ─────────────────
  _syncActiveSetReps(reps) {
    if(!App.activeWorkout) return;
    const activeSetInputs = document.querySelectorAll('.set-input[data-type="reps"]:not([data-locked])');
    // Fill the first unchecked set's reps
    for(const input of activeSetInputs) {
      if(!input.value || input.value === '0') {
        input.value = reps;
        break;
      }
    }
  },

  // Reset session counters (call at start of new workout)
  resetSession() {
    this._sessionReps = 0;
    this._sessionSteps = 0;
    this._sessionPlankSec = 0;
    this._lastFlashRep = 0;
    if(window.MotionTracker && MotionTracker.isActive()) {
      MotionTracker.reset();
      MotionTracker.calibrate();
    }
    if(window.MotionWidget) {
      MotionWidget.updateCounters(0, 0, '--');
    }
  },
};

// ── Hook motion into workout navigation ──────────────────────────
const _origRenderWorkout = window.renderWorkout;
// Patch workout page to init motion
const _origRenderShell = renderShell;
function renderShell(data) {
  const clsData = CLASSES[data.user.class] || CLASSES.shadow;
  const level = XP.getLevel(data.stats.totalXp);
  const xpInfo = XP.toNextLevel(data.stats.totalXp);
  const rank = XP.getRank(data.stats.totalXp);
  const rankClass = {'E':'e','D':'d','C':'c','B':'b','A':'a','S':'s','SS':'ss','Monarch':'monarch'}[rank] || 'e';

  const root = document.getElementById('app-root');
  root.innerHTML = `
    <div class="app-container">
      <nav class="top-nav">
        <div class="nav-brand">ASCEND</div>
        <div class="nav-right">
          <div class="nav-xp">⚡ ${fmt.num(data.stats.totalXp)} XP</div>
          <div class="nav-rank-badge badge-rank-${rankClass}" id="nav-rank" title="Click for Profile">${rank}</div>
        </div>
      </nav>
      <div class="page-content" id="page-content"></div>
      <nav class="bottom-nav">
        ${App.pages.map(p => `
          <button class="nav-item ${p === App.currentPage ? 'active' : ''}" data-page="${p}" id="nav-${p}">
            ${App.pageIcons[p]}
            <span class="nav-icon-label">${App.pageLabels[p]}</span>
            ${p === 'quests' && data.quests.daily.some(q=>!q.completed) ? '<div class="nav-badge"></div>' : ''}
          </button>
        `).join('')}
      </nav>
    </div>
  `;

  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.onclick = () => { App.currentPage = btn.dataset.page; renderShell(Store._data); };
  });
  document.getElementById('nav-rank').onclick = () => { App.currentPage = 'profile'; renderShell(Store._data); };

  const pageEl = document.getElementById('page-content');
  switch(App.currentPage) {
    case 'dashboard': renderDashboard(pageEl, data, clsData, level, xpInfo, rank); break;
    case 'workout':
      renderWorkout(pageEl, data, clsData);
      // Init motion after workout page renders
      setTimeout(() => MotionIntegration.initOnWorkoutPage(pageEl), 100);
      break;
    case 'quests': renderQuests(pageEl, data, clsData); break;
    case 'nutrition': renderNutrition(pageEl, data, clsData); break;
    case 'analytics': renderAnalytics(pageEl, data, clsData); break;
    case 'ranking': renderRanking(pageEl, data, clsData); break;
    case 'profile': renderProfile(pageEl, data, clsData, level, rank, rankClass); break;
    case 'store': renderStore(pageEl, data, clsData); break;
  }
}

// Expose to window for redundancy
window.MotionIntegration = MotionIntegration;

