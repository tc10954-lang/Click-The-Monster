// --- THE LOST CHRISTMAS EXPANSION (Phase 1 + Phase 2: Monsters, Bosses & Winter Survival) ---
(function () {
  const XMAS_SAVE_KEY = 'ctm_lost_christmas_v1';

  const DEFAULT_XMAS_STATE = {
    snowflakes: 25,
    totalSnowflakesEarned: 25,
    bestSurvivalWave: 0,
    unlockedOrnaments: [],
    purchasedItems: [],
    equippedTitle: null,
    starClicks: 0,
    secretsFound: [],
    kills: {},
    bossKills: {},
    contractsClaimed: [],
    achievementsUnlocked: []
  };

  function loadXmasState() {
    try {
      const raw = localStorage.getItem(XMAS_SAVE_KEY);
      if (!raw) return { ...DEFAULT_XMAS_STATE };
      return { ...DEFAULT_XMAS_STATE, ...JSON.parse(raw) };
    } catch (e) {
      return { ...DEFAULT_XMAS_STATE };
    }
  }

  const xmasState = loadXmasState();

  function saveXmasState() {
    localStorage.setItem(XMAS_SAVE_KEY, JSON.stringify(xmasState));
    updateXmasBadges();
  }

  function addSnowflakes(amount) {
    if (!amount || amount <= 0) return;
    xmasState.snowflakes += amount;
    xmasState.totalSnowflakesEarned += amount;
    saveXmasState();
  }

  // --- 15 Collectible Ornaments (Tiers 4-5 trigger The Hollowing!) ---
  const TREE_ORNAMENTS = [
    { id: 'orn_candy_cane',   tier: 1, icon: '🍬', name: 'Peppermint Hook',     cost: 15,  x: 110, y: 65,  color: '#ff4757', buff: '+5% Snowflake Gain' },
    { id: 'orn_gold_bell',    tier: 1, icon: '🔔', name: 'Jingle Bell',         cost: 20,  x: 92,  y: 88,  color: '#ffd32a', buff: '+1 Base Click DMG' },
    { id: 'orn_gingerbread',  tier: 1, icon: '🍪', name: 'Cookie Star',         cost: 25,  x: 128, y: 92,  color: '#e67e22', buff: '+5% Coin Find' },

    { id: 'orn_frost_bauble', tier: 2, icon: '🔵', name: 'Frostbite Bauble',    cost: 40,  x: 80,  y: 118, color: '#54a0ff', buff: '+0.5s Freeze Orb Duration' },
    { id: 'orn_holly_berry',  tier: 2, icon: '🍒', name: 'Evergreen Holly',     cost: 50,  x: 110, y: 114, color: '#2ed573', buff: '+2% Crit Chance' },
    { id: 'orn_toy_drum',     tier: 2, icon: '🥁', name: 'Toymaker Drum',       cost: 60,  x: 140, y: 120, color: '#ff6b81', buff: '+2 Bonus Boss DMG' },

    { id: 'orn_snowglobe',    tier: 3, icon: '🔮', name: 'Mini Snowglobe',      cost: 85,  x: 70,  y: 148, color: '#00d2d3', buff: '+10% Snowflake Gain' },
    { id: 'orn_candle',       tier: 3, icon: '🕯️', name: 'Solstice Candle',     cost: 100, x: 100, y: 144, color: '#ffa502', buff: '+2 Base Click DMG' },
    { id: 'orn_stocking',     tier: 3, icon: '🧦', name: 'Crimson Stocking',    cost: 115, x: 130, y: 146, color: '#ff4757', buff: '+5% Gear Drop Luck' },

    { id: 'orn_black_ice',    tier: 4, icon: '🧊', name: 'Shard of Black Ice',  cost: 150, x: 60,  y: 176, color: '#70a1ff', buff: 'Unlocks Hollowling Encounters' },
    { id: 'orn_cracked_mask', tier: 4, icon: '🎭', name: 'Cracked Porcelain',   cost: 175, x: 95,  y: 174, color: '#a55eea', buff: '+4% Crit Chance' },
    { id: 'orn_ash_wreath',   tier: 4, icon: '🥀', name: 'Wreath of Ash',       cost: 200, x: 132, y: 176, color: '#ced6e0', buff: '+5 Bonus Boss DMG' },

    { id: 'orn_music_box',    tier: 5, icon: '🎶', name: 'Cursed Music Box',    cost: 260, x: 75,  y: 202, color: '#a55eea', buff: '+15% Snowflake Gain' },
    { id: 'orn_hollow_heart', tier: 5, icon: '🖤', name: 'Hollow Saint Sigil',  cost: 320, x: 110, y: 200, color: '#ff4757', buff: 'Awakens The Hollow Saint' },
    { id: 'orn_eclipse_star', tier: 5, icon: '🌑', name: 'Star of Lost Winter', cost: 400, x: 145, y: 202, color: '#70a1ff', buff: '+5 All Damage' }
  ];

  const XMAS_STALL_ITEMS = [
    { id: 'title_elf',      icon: '🏷️', type: 'Title',  name: 'Title: Workshop Rookie',  cost: 30,  desc: 'Displays a festive holiday title in the Event Hub.' },
    { id: 'crate_festive',  icon: '🎁', type: 'Crate',  name: 'Wrapped Mystery Gift',    cost: 45,  desc: 'Unwrap for random Coins, Scrap, or rare RPG Gear!', repeatable: true },
    { id: 'title_krampus',  icon: '🏷️', type: 'Title',  name: 'Title: Bane of Krampus',  cost: 120, desc: 'A chilling seasonal title for veteran hunters.' },
    { id: 'title_hollow',   icon: '🏷️', type: 'Title',  name: 'Title: Hollow Survivor',  cost: 250, desc: 'Proof you faced the dark side of Lost Christmas.' }
  ];

  function getTreeTier() {
    const count = xmasState.unlockedOrnaments.length;
    if (count >= 12) return 5;
    if (count >= 9) return 4;
    if (count >= 6) return 3;
    if (count >= 3) return 2;
    if (count >= 1) return 1;
    return 0;
  }

  function syncTreeAtmosphere() {
    const tier = getTreeTier();
    if (window.ChristmasTheme) {
      window.ChristmasTheme.setHollowed(tier >= 4 || (winterSurvival.active && winterSurvival.wave >= 15));
    }
  }

  // --- 12 CHRISTMAS MONSTERS & 4 BOSSES DEFINITIONS ---
  const XMAS_MONSTERS = {
    xmas_gingerbread:    { name: 'Gingerbread Grunt',  hp: 2,  size: 68,  speed: 1.05, color: '#e67e22', flakes: 1, minWave: 1 },
    xmas_frostbite:      { name: 'Frostbite',          hp: 2,  size: 66,  speed: 1.15, color: '#54a0ff', flakes: 1, minWave: 1 },
    xmas_toy_soldier:    { name: 'Toy Soldier',        hp: 4,  size: 74,  speed: 0.85, color: '#ff4757', flakes: 2, minWave: 1 },
    xmas_gift_mimic:     { name: 'Gift Mimic',         hp: 3,  size: 70,  speed: 1.20, color: '#ffd32a', flakes: 3, minWave: 2 },
    xmas_peppermint:     { name: 'Peppermint Stalker', hp: 2,  size: 58,  speed: 1.55, color: '#ff6b81', flakes: 2, minWave: 2 },
    xmas_snowball_brute: { name: 'Snowball Brute',     hp: 5,  size: 76,  speed: 0.72, color: '#dfe4ea', flakes: 2, minWave: 3 },
    xmas_reindeer:       { name: 'Reindeer Rogue',     hp: 3,  size: 68,  speed: 1.38, color: '#cd6133', flakes: 2, minWave: 3 },
    xmas_icicle:         { name: 'Icicle Crawler',     hp: 3,  size: 66,  speed: 1.10, color: '#00d2d3', flakes: 2, minWave: 4 },
    xmas_carol_singer:   { name: 'Carol Singer',       hp: 4,  size: 72,  speed: 0.88, color: '#2ed573', flakes: 3, minWave: 4 },
    xmas_candy_golem:    { name: 'Candy Golem',        hp: 7,  size: 88,  speed: 0.65, color: '#ff9ff3', flakes: 3, minWave: 6 },
    xmas_drone:          { name: 'Workshop Drone',     hp: 3,  size: 64,  speed: 1.28, color: '#ffa502', flakes: 2, minWave: 6 },
    xmas_hollowling:     { name: 'Hollowling',         hp: 6,  size: 74,  speed: 1.35, color: '#a55eea', flakes: 4, minWave: 15 }
  };

  const XMAS_BOSSES = {
    boss_giftkeeper:      { name: '🎁 THE GIFTKEEPER',         hp: 45,  size: 145, speed: 0.95, color: '#ffd32a', flakes: 20 },
    boss_gingerbread_gen: { name: '👑 THE GINGERBREAD GENERAL',hp: 75,  size: 150, speed: 1.10, color: '#e67e22', flakes: 35 },
    boss_nutcracker:      { name: '⚔️ THE NUTCRACKER KING',    hp: 110, size: 158, speed: 0.92, color: '#ff4757', flakes: 50 },
    boss_hollow_saint:    { name: '🕯️ THE HOLLOW SAINT',       hp: 165, size: 165, speed: 1.15, color: '#a55eea', flakes: 85 }
  };

  function getChristmasSVG(species, stateFlag = 0) {
    switch (species) {
      case 'xmas_gingerbread':
        return `<svg viewBox="0 0 100 100">
          <circle cx="50" cy="28" r="18" fill="#c87533" stroke="#fff" stroke-width="3"/>
          <path d="M22,50 L78,50 L68,62 L74,90 L55,75 L45,75 L26,90 L32,62 Z" fill="#c87533" stroke="#fff" stroke-width="3"/>
          <circle cx="44" cy="25" r="3" fill="#ff4757"/><circle cx="56" cy="25" r="3" fill="#ff4757"/>
          <path d="M42,34 L50,30 L58,34" stroke="#fff" stroke-width="2.5" fill="none"/>
          <circle cx="50" cy="54" r="3.5" fill="#2ed573"/><circle cx="50" cy="65" r="3.5" fill="#ff4757"/>
        </svg>`;
      case 'xmas_frostbite':
        return `<svg viewBox="0 0 100 100">
          <polygon points="50,6 70,32 94,50 70,68 50,94 30,68 6,50 30,32" fill="#54a0ff" stroke="#dff9fb" stroke-width="3"/>
          <circle cx="38" cy="46" r="6" fill="#0a3d62"/><circle cx="62" cy="46" r="6" fill="#0a3d62"/>
          <path d="M35,64 L45,58 L50,65 L55,58 L65,64" stroke="#fff" stroke-width="3" fill="none"/>
        </svg>`;
      case 'xmas_toy_soldier':
        return `<svg viewBox="0 0 100 100">
          <rect x="30" y="8" width="40" height="22" rx="4" fill="#1e272e" stroke="#ffd32a" stroke-width="2.5"/>
          <rect x="28" y="30" width="44" height="58" rx="10" fill="#ff4757" stroke="#fff" stroke-width="3"/>
          <circle cx="40" cy="44" r="4" fill="#000"/><circle cx="60" cy="44" r="4" fill="#000"/>
          <rect x="38" y="54" width="24" height="10" fill="#fff" stroke="#000" stroke-width="2"/>
          ${stateFlag === 1 ? '<circle cx="50" cy="74" r="9" fill="#ffd32a" stroke="#fff" stroke-width="2"/>' : ''}
        </svg>`;
      case 'xmas_gift_mimic':
        if (stateFlag === 0) {
          return `<svg viewBox="0 0 100 100">
            <rect x="18" y="26" width="64" height="62" rx="8" fill="#ff4757" stroke="#ffd32a" stroke-width="3"/>
            <rect x="44" y="26" width="12" height="62" fill="#ffd32a"/>
            <rect x="18" y="50" width="64" height="12" fill="#ffd32a"/>
            <path d="M50,26 C34,8 22,22 44,26 M50,26 C66,8 78,22 56,26" fill="none" stroke="#ffd32a" stroke-width="5"/>
          </svg>`;
        }
        return `<svg viewBox="0 0 100 100">
          <rect x="16" y="42" width="68" height="48" rx="8" fill="#c23616" stroke="#ffd32a" stroke-width="3"/>
          <polygon points="16,42 84,42 74,16 26,16" fill="#ff4757" stroke="#ffd32a" stroke-width="3"/>
          <polygon points="24,42 32,56 40,42 50,58 60,42 68,56 76,42" fill="#fff"/>
          <circle cx="38" cy="30" r="5" fill="#ffd32a"/><circle cx="62" cy="30" r="5" fill="#ffd32a"/>
        </svg>`;
      case 'xmas_peppermint':
        return `<svg viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="#fff" stroke="#ff4757" stroke-width="4"/>
          <path d="M50,10 A40,40 0 0,1 88,38 L50,50 Z" fill="#ff4757"/>
          <path d="M88,62 A40,40 0 0,1 50,90 L50,50 Z" fill="#ff4757"/>
          <path d="M12,62 A40,40 0 0,1 12,38 L50,50 Z" fill="#ff4757"/>
          <circle cx="38" cy="46" r="5" fill="#000"/><circle cx="62" cy="46" r="5" fill="#000"/>
        </svg>`;
      case 'xmas_snowball_brute':
        return `<svg viewBox="0 0 100 100">
          <circle cx="50" cy="54" r="40" fill="#f1f2f6" stroke="#70a1ff" stroke-width="4"/>
          <circle cx="36" cy="46" r="6" fill="#2f3542"/><circle cx="64" cy="46" r="6" fill="#2f3542"/>
          <polygon points="50,52 74,58 50,62" fill="#ffa502"/>
          <path d="M34,72 Q50,64 66,72" stroke="#2f3542" stroke-width="4" fill="none"/>
        </svg>`;
      case 'xmas_reindeer':
        return `<svg viewBox="0 0 100 100">
          <path d="M30,28 L20,8 M24,18 L14,18 M70,28 L80,8 M76,18 L86,18" stroke="#ffd32a" stroke-width="4" stroke-linecap="round"/>
          <ellipse cx="50" cy="56" rx="28" ry="32" fill="#a0522d" stroke="#fff" stroke-width="3"/>
          <circle cx="38" cy="48" r="5" fill="#000"/><circle cx="62" cy="48" r="5" fill="#000"/>
          <circle cx="50" cy="64" r="8" fill="#ff4757"/>
        </svg>`;
      case 'xmas_icicle':
        return `<svg viewBox="0 0 100 100">
          <polygon points="15,25 85,25 68,85 50,55 32,85" fill="#00d2d3" stroke="#fff" stroke-width="3"/>
          <circle cx="38" cy="40" r="5" fill="#ff4757"/><circle cx="62" cy="40" r="5" fill="#ff4757"/>
        </svg>`;
      case 'xmas_carol_singer':
        return `<svg viewBox="0 0 100 100">
          <path d="M25,88 L35,34 L65,34 L75,88 Z" fill="#2ed573" stroke="#fff" stroke-width="3"/>
          <circle cx="50" cy="26" r="15" fill="#ffeaa7" stroke="#fff" stroke-width="2.5"/>
          <ellipse cx="50" cy="31" rx="5" ry="7" fill="#000"/>
          <text x="76" y="32" font-size="20" fill="#ffd32a">♪</text>
        </svg>`;
      case 'xmas_candy_golem':
        return `<svg viewBox="0 0 100 100">
          <rect x="14" y="14" width="72" height="74" rx="16" fill="${stateFlag === 1 ? '#ff4757' : '#ff9ff3'}" stroke="#fff" stroke-width="4"/>
          <circle cx="36" cy="44" r="7" fill="#1e272e"/><circle cx="64" cy="44" r="7" fill="#1e272e"/>
          <rect x="30" y="64" width="40" height="12" rx="4" fill="#1e272e"/>
        </svg>`;
      case 'xmas_drone':
        return `<svg viewBox="0 0 100 100">
          <line x1="15" y1="22" x2="85" y2="22" stroke="#ffd32a" stroke-width="5" stroke-linecap="round"/>
          <circle cx="50" cy="56" r="28" fill="#57606f" stroke="#ffa502" stroke-width="3.5"/>
          <circle cx="50" cy="56" r="11" fill="#ff4757"/>
        </svg>`;
      case 'xmas_hollowling':
        return `<svg viewBox="0 0 100 100">
          <path d="M20,90 C12,42 28,12 50,12 C72,12 88,42 80,90 L64,76 L50,92 L36,76 Z" fill="#1e1b2e" stroke="#a55eea" stroke-width="3.5"/>
          <circle cx="38" cy="45" r="6" fill="#70a1ff"/><circle cx="62" cy="45" r="6" fill="#70a1ff"/>
          <path d="M36,68 Q50,58 64,68" stroke="#a55eea" stroke-width="3.5" fill="none"/>
        </svg>`;
      case 'boss_giftkeeper':
        return `<svg viewBox="0 0 120 120">
          <rect x="14" y="28" width="92" height="80" rx="12" fill="#ff4757" stroke="#ffd32a" stroke-width="5"/>
          <rect x="52" y="28" width="16" height="80" fill="#ffd32a"/>
          <polygon points="32,12 60,28 88,12 76,28 44,28" fill="#ffd32a"/>
          <circle cx="40" cy="60" r="8" fill="#000"/><circle cx="80" cy="60" r="8" fill="#000"/>
          <path d="M36,86 L48,78 L60,86 L72,78 L84,86" stroke="#fff" stroke-width="4" fill="none"/>
        </svg>`;
      case 'boss_gingerbread_gen':
        return `<svg viewBox="0 0 120 120">
          <polygon points="36,24 46,8 60,22 74,8 84,24" fill="#ffd32a"/>
          <circle cx="60" cy="40" r="22" fill="#b86525" stroke="#fff" stroke-width="3.5"/>
          <path d="M20,64 L100,64 L88,80 L94,112 L68,94 L52,94 L26,112 L32,80 Z" fill="#b86525" stroke="${stateFlag === 1 ? '#ff4757' : '#fff'}" stroke-width="4"/>
          <circle cx="51" cy="37" r="4" fill="#ff4757"/><circle cx="69" cy="37" r="4" fill="#ff4757"/>
        </svg>`;
      case 'boss_nutcracker':
        return `<svg viewBox="0 0 120 120">
          <rect x="30" y="8" width="60" height="28" rx="6" fill="#1e272e" stroke="#ffd32a" stroke-width="3"/>
          <rect x="24" y="36" width="72" height="72" rx="12" fill="#ff4757" stroke="#ffd32a" stroke-width="4"/>
          <circle cx="44" cy="54" r="6" fill="#fff"/><circle cx="76" cy="54" r="6" fill="#fff"/>
          <rect x="42" y="72" width="36" height="20" rx="4" fill="#fff" stroke="#000" stroke-width="3"/>
          <line x1="42" y1="82" x2="78" y2="82" stroke="#000" stroke-width="3"/>
        </svg>`;
      case 'boss_hollow_saint':
        return `<svg viewBox="0 0 120 120">
          <path d="M18,108 C8,46 28,10 60,10 C92,10 112,46 102,108 L82,92 L60,112 L38,92 Z" fill="${stateFlag === 1 ? '#0c0a18' : '#7d1e2b'}" stroke="${stateFlag === 1 ? '#70a1ff' : '#fff'}" stroke-width="4"/>
          <circle cx="44" cy="48" r="7" fill="${stateFlag === 1 ? '#70a1ff' : '#ffd32a'}"/>
          <circle cx="76" cy="48" r="7" fill="${stateFlag === 1 ? '#70a1ff' : '#ffd32a'}"/>
          <path d="M36,78 L48,68 L60,78 L72,68 L84,78" stroke="#fff" stroke-width="4" fill="none"/>
        </svg>`;
      default:
        return typeof getMonsterSVG === 'function' ? getMonsterSVG('grunt') : '';
    }
  }
  // --- WINTER SURVIVAL MODE STATE & ENGINE ---
  const winterSurvival = {
    active: false,
    wave: 1,
    activeBossSpecies: null,
    subInterval: null
  };

  function setBossHudName(label) {
    const labelEl = document.querySelector('#boss-hud .boss-label span:first-child');
    if (labelEl) labelEl.textContent = label;
  }

  function clearSurvivalHazards() {
    document.querySelectorAll('.xmas-hazard').forEach(el => el.remove());
  }

  function spawnSurvivalHazard(icon, x, y, onClick, duration = 4500) {
    const el = document.createElement('div');
    el.className = 'powerup xmas-hazard';
    el.textContent = icon;
    el.style.color = '#ff4757';
    el.style.background = 'rgba(255,71,87,0.28)';
    el.style.left = `\${Math.min(Math.max(x, 24), window.innerWidth - 72)}px`;
    el.style.top = `\({Math.min(Math.max(y, 88), window.innerHeight - 72)}px`; el.addEventListener('mousedown', (e) => { e.stopPropagation(); el.remove(); if (onClick) onClick(e.clientX, e.clientY); }); playField.appendChild(el); setTimeout(() => { if (el.parentNode) el.remove(); }, duration); return el; }  function spawnChristmasMonster(species, overrideX = null, overrideY = null, isMini = false) { const isBoss = Boolean(XMAS_BOSSES[species]); const def = isBoss ? XMAS_BOSSES[species] : XMAS_MONSTERS[species]; if (!def) return null;  const waveScale = 1 + (winterSurvival.wave - 1) * 0.14; let hp = isMini ? 1 : Math.max(1, Math.round(def.hp * waveScale)); if (isBoss && typeof hasMastery === 'function' && (hasMastery('boss_giftkeeper') \vert{}\vert{} hasMastery('boss_nutcracker'))) { hp = Math.max(10, hp - 3); }  const size = isMini ? Math.round(def.size * 0.65) : def.size; const el = document.createElement('div'); el.className = 'monster'; el.style.width = `\){size}px`;
    el.style.height = `\({size}px`; el.innerHTML = getChristmasSVG(species, 0);  if (hp > 1 && !isBoss) { const hpBar = document.createElement('div'); hpBar.className = 'hp-bar'; hpBar.innerHTML = '<div class="hp-fill"></div>'; el.appendChild(hpBar); }  const x = overrideX !== null ? overrideX : Math.random() * (window.innerWidth - size); const y = overrideY !== null ? overrideY : 85 + Math.random() * (window.innerHeight - size - 85); const angle = Math.random() * Math.PI * 2; let speed = (3.4 + winterSurvival.wave * 0.1) * def.speed; if (species === 'xmas_peppermint' && typeof hasMastery === 'function' && hasMastery('xmas_peppermint')) { speed *= 0.85; }  const mObj = { el, type: isBoss ? 'boss' : 'grunt', xmasSpecies: species, isMini, hp, maxHp: hp, size, color: def.color, x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, armored: species === 'xmas_toy_soldier', mimicHidden: species === 'xmas_gift_mimic', golemHits: 0, phase2: false, gearsLocked: 0 };  if (species === 'xmas_toy_soldier') { el.innerHTML = getChristmasSVG(species, 1); setTimeout(() => { if (mObj.hp > 0) { mObj.armored = false; el.innerHTML = getChristmasSVG(species, 0); } }, 3500); }  el.addEventListener('mousedown', (e) => { e.stopPropagation(); spawnClickRing(e.clientX, e.clientY); handleMonsterClick(mObj, e.clientX, e.clientY); });  playField.appendChild(el); monsters.push(mObj); return mObj; }  function startWinterSurvivalWave(waveNum) { winterSurvival.wave = waveNum; winterSurvival.activeBossSpecies = null; clearSurvivalHazards(); syncTreeAtmosphere();  if (waveNum > xmasState.bestSurvivalWave) { xmasState.bestSurvivalWave = waveNum; saveXmasState(); }  const isBossWave = waveNum \% 5 === 0; if (isBossWave) { const bossOrder = ['boss_giftkeeper', 'boss_gingerbread_gen', 'boss_nutcracker', 'boss_hollow_saint']; const idx = Math.min(bossOrder.length - 1, Math.floor(waveNum / 5) - 1); const bossSpecies = bossOrder[idx]; const bossDef = XMAS_BOSSES[bossSpecies];  winterSurvival.activeBossSpecies = bossSpecies; activeCount = 1; counterDisplay.textContent = `W\){waveNum} BOSS`;
      if (typeof sfx !== 'undefined') sfx.bossSpawn();
      triggerScreenShake();

      const bossObj = spawnChristmasMonster(bossSpecies);
      setBossHudName(bossDef.name);
      bossHud.classList.add('active');
      bossBarFill.style.width = '100%';
      bossHpText.textContent = `bossObj.hp / {bossObj.maxHp}`;

      if (bossSpecies === 'boss_nutcracker') {
        bossObj.gearsLocked = 3;
        for (let g = 0; g < 3; g++) {
          spawnSurvivalHazard('⚙️', 140 + g * 180, 180 + (g % 2) * 140, (cx, cy) => {
            bossObj.gearsLocked = Math.max(0, bossObj.gearsLocked - 1);
            spawnFloatingText(cx, cy, '⚙️ GEAR SHATTERED!', '#ffd32a');
          }, 12000);
        }
      }
      return;
    }

    setBossHudName('👹 OVERLORD BOSS');
    bossHud.classList.remove('active');

    const count = Math.min(40, 10 + waveNum * 2);
    activeCount = count;
    counterDisplay.textContent = `WwaveNum: {activeCount}`;

    const allowed = Object.keys(XMAS_MONSTERS).filter(k => {
      if (k === 'xmas_hollowling') return waveNum >= 15 || getTreeTier() >= 4;
      return XMAS_MONSTERS[k].minWave <= waveNum;
    });

    for (let i = 0; i < count; i++) {
      const pick = allowed[Math.floor(Math.random() * allowed.length)];
      spawnChristmasMonster(pick);
    }

    spawnFloatingText(window.innerWidth / 2, 130, `❄️ WINTER SURVIVAL — WAVE \({waveNum}`, '#70a1ff'); }  function startWinterSurvival() { if (typeof sfx !== 'undefined') { sfx.init(); sfx.startMusic(false); }  const hubModal = document.getElementById('xmas-hub-modal'); if (hubModal) hubModal.classList.add('hidden'); startScreen.classList.add('hidden'); victoryScreen.classList.add('hidden'); milestoneToast.classList.remove('show'); bossHud.classList.remove('active'); document.body.classList.remove('frozen');  playField.innerHTML = ''; monsters = []; totalClicks = 0; successfulHits = 0; combo = 1; maxCombo = 1; isFrozen = false; bossSpawned = false;  winterSurvival.active = true; winterSurvival.wave = 1;  clearInterval(winterSurvival.subInterval); winterSurvival.subInterval = setInterval(() => { if (!isGameRunning \vert{}\vert{} !winterSurvival.active \vert{}\vert{} isFrozen) return;  monsters.forEach(m => { if (m.xmasSpecies === 'xmas_snowball_brute') { const growStep = (typeof hasMastery === 'function' && hasMastery('xmas_snowball_brute')) ? 0.5 : 1; m.hp += growStep; m.maxHp += growStep; m.size = Math.min(130, m.size + 4); m.el.style.width = `\){m.size}px`;
          m.el.style.height = `\({m.size}px`; } else if (m.xmasSpecies === 'xmas_carol_singer') { const healAmt = (typeof hasMastery === 'function' && hasMastery('xmas_carol_singer')) ? 1 : 2; monsters.forEach(ally => { if (ally !== m && ally.hp < ally.maxHp) { ally.hp = Math.min(ally.maxHp, ally.hp + healAmt); } }); } else if (m.xmasSpecies === 'xmas_icicle' && Math.random() < 0.35) { spawnSurvivalHazard('🧊', m.x, m.y, (cx, cy) => { spawnFloatingText(cx, cy, 'ICICLE SHATTERED!', '#00d2d3'); }, 3000); } else if (m.xmasSpecies === 'xmas_hollowling') { m.x = Math.random() * (window.innerWidth - m.size); m.y = 85 + Math.random() * (window.innerHeight - m.size - 85); } else if (m.xmasSpecies === 'boss_giftkeeper' && Math.random() < 0.55) { spawnSurvivalHazard('💣', m.x + 20, m.y + 20, (cx, cy) => { spawnFloatingText(cx, cy, 'DEFUSED! +2 ❄️', '#2ed573'); addSnowflakes(2); }, 3500); } }); }, 3000);  startTime = performance.now(); lastFrameTime = startTime; isGameRunning = true; startWinterSurvivalWave(1); requestAnimationFrame(gameLoop); }  // --- Hook Core Combat for Christmas Monsters, Bosses & Survival Waves --- const _p2OrigStartGame = startGame; startGame = function () { winterSurvival.active = false; clearInterval(winterSurvival.subInterval); clearSurvivalHazards(); setBossHudName('👹 OVERLORD BOSS'); _p2OrigStartGame(); };  const _p2OrigClick = handleMonsterClick; handleMonsterClick = function (monster, clickX, clickY) { if (!isGameRunning) return; const sp = monster.xmasSpecies;  if (sp) { if (sp === 'xmas_reindeer' && !isFrozen) { const dodgeChance = (typeof hasMastery === 'function' && hasMastery('xmas_reindeer')) ? 0.16 : 0.32; if (Math.random() < dodgeChance) { spawnFloatingText(clickX, clickY, '🦌 DODGED!', '#ffd32a'); return; } }  if (sp === 'xmas_gift_mimic' && monster.mimicHidden) { monster.mimicHidden = false; monster.el.innerHTML = getChristmasSVG(sp, 1); monster.vx *= 1.4; monster.vy *= 1.4; spawnFloatingText(clickX, clickY, '🎁 MIMIC AMBUSH!', '#ff4757'); }  if (sp === 'xmas_toy_soldier' && monster.armored && monster.hp > 1) { spawnFloatingText(clickX, clickY - 14, '🛡️ WIND-UP ARMOR!', '#ced6e0'); if (Math.random() < 0.5) return; } if (sp === 'boss_nutcracker' && monster.gearsLocked > 0 && monster.hp > 1) { spawnFloatingText(clickX, clickY - 14, `⚙️ \){monster.gearsLocked} GEARS LOCKED!`, '#ffa502');
        if (Math.random() < 0.55) return;
      }

      if (sp === 'xmas_candy_golem') {
        monster.golemHits++;
        const crackThreshold = (typeof hasMastery === 'function' && hasMastery('xmas_candy_golem')) ? 2 : 3;
        if (monster.golemHits >= crackThreshold) {
          monster.el.innerHTML = getChristmasSVG(sp, 1);
          monster.hp = Math.max(1, monster.hp - 2);
          spawnFloatingText(clickX, clickY - 14, '🍭 CORE EXPOSED! (3x)', '#ff6b81');
        }
      }

      if ((sp === 'boss_gingerbread_gen' || sp === 'boss_hollow_saint') && !monster.phase2 && monster.hp <= monster.maxHp * 0.5) {
        monster.phase2 = true;
        monster.el.innerHTML = getChristmasSVG(sp, 1);
        monster.vx *= 1.35;
        monster.vy *= 1.35;
        triggerScreenShake();

        if (sp === 'boss_gingerbread_gen') {
          spawnFloatingText(clickX, clickY, '👑 PHASE 2: SUGAR RAGE!', '#ff4757');
          spawnChristmasMonster('xmas_candy_golem');
          activeCount++;
        } else {
          spawnFloatingText(clickX, clickY, '🕯️ PHASE 2: TRUE HOLLOW FORM!', '#a55eea');
          if (window.ChristmasTheme) window.ChristmasTheme.setHollowed(true);
          spawnChristmasMonster('xmas_hollowling');
          spawnChristmasMonster('xmas_hollowling');
          activeCount += 2;
        }
      }
    }

    _p2OrigClick(monster, clickX, clickY);
  };

  const _p2OrigDefeat = defeatMonster;
  defeatMonster = function (monster, clickX, clickY) {
    const sp = monster.xmasSpecies;
    const isBoss = monster.type === 'boss';

    if (sp) {
      const def = isBoss ? XMAS_BOSSES[sp] : XMAS_MONSTERS[sp];
      if (def) {
        let flakes = def.flakes;
        if (sp === 'xmas_gift_mimic' && typeof hasMastery === 'function' && hasMastery('xmas_gift_mimic')) flakes += 2;
        addSnowflakes(flakes);
        spawnFloatingText(clickX, clickY - 34, `❄️ +\${flakes} Snowflakes`, '#70a1ff');
      }

      if (sp === 'xmas_gingerbread' && !monster.isMini) {
        spawnChristmasMonster('xmas_gingerbread', monster.x - 18, monster.y, true);
        spawnChristmasMonster('xmas_gingerbread', monster.x + 18, monster.y, true);
        activeCount += 2;
      }

      if (sp === 'xmas_drone') {
        const radius = (typeof hasMastery === 'function' && hasMastery('xmas_drone')) ? 190 : 140;
        monsters.forEach(other => {
          if (other !== monster && other.type !== 'boss' && Math.hypot(other.x - monster.x, other.y - monster.y) <= radius) {
            other.hp = 1;
          }
        });
        spawnFloatingText(clickX, clickY - 18, '💥 SCRAP BLAST!', '#ffa502');
      }
    }

    if (!winterSurvival.active) {
      _p2OrigDefeat(monster, clickX, clickY);
      return;
    }

    combo++;
    if (combo > maxCombo) maxCombo = combo;
    comboDisplay.textContent = `x\({combo}`; if (typeof sfx !== 'undefined') sfx.hit(combo); spawnParticles(clickX, clickY, monster.color, isBoss ? 40 : 14); spawnFloatingText(clickX, clickY, isBoss ? 'BOSS SLAIN!' : '+1', isBoss ? '#ffa502' : '#fff');  monster.el.remove(); monsters = monsters.filter(m => m !== monster); activeCount--;  if (activeCount > 0) { counterDisplay.textContent = `W\){winterSurvival.wave}: \({activeCount}`; return; }  const clearedWave = winterSurvival.wave; if (clearedWave \% 5 === 0) { const bonus = clearedWave * 4; addSnowflakes(bonus); milestoneText.textContent = `WAVE \){clearedWave} MILESTONE! +\({bonus} ❄️`; milestoneToast.classList.add('show'); setTimeout(() => milestoneToast.classList.remove('show'), 2200); }  setTimeout(() => { if (isGameRunning && winterSurvival.active) { startWinterSurvivalWave(clearedWave + 1); } }, 650); };  // --- Event Hub UI (Tree, Stall & Live Winter Survival Launcher) --- let activeTab = 'tree';  function updateXmasBadges() { const balEl = document.getElementById('xmas-snowflake-bal'); if (balEl) balEl.textContent = xmasState.snowflakes.toLocaleString();  const btnBadge = document.getElementById('xmas-hub-btn-badge'); if (btnBadge) btnBadge.textContent = `❄️ \){xmasState.snowflakes}`;
  }

  function buildTreeSVG() {
    const tier = getTreeTier();
    const hollowed = tier >= 4;
    const treeFill = hollowed ? '#1e375a' : '#1eae58';
    const treeStroke = hollowed ? '#70a1ff' : '#2ed573';
    const starFill = hollowed ? '#a55eea' : '#ffd32a';

    const placedPins = TREE_ORNAMENTS.filter(o => xmasState.unlockedOrnaments.includes(o.id))
      .map(o => `
        <g transform="translate(o.x, {o.y})">
          <circle r="8" fill="\${o.color}" stroke="#fff" stroke-width="1.5"/>
          <text y="3.5" text-anchor="middle" font-size="9">\${o.icon}</text>
        </g>
      `)
      .join('');

    return `
      <svg viewBox="0 0 220 245" style="width: 175px; height: 195px; margin: 0 auto; display: block;">
        <rect x="96" y="208" width="28" height="28" rx="4" fill="#6d4c41" stroke="#3e2723" stroke-width="2"/>
        <polygon points="110,32 45,105 175,105" fill="treeFill" stroke="{treeStroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="110,75 34,158 186,158" fill="treeFill" stroke="{treeStroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="110,120 22,212 198,212" fill="treeFill" stroke="{treeStroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon id="xmas-tree-star-svg" class="xmas-tree-star" points="110,6 115,19 129,19 118,27 122,40 110,32 98,40 102,27 91,19 105,19" fill="\${starFill}" stroke="#fff" stroke-width="1.5"/>
        \${placedPins}
      </svg>
    `;
  }

  function renderXmasHub() {
    updateXmasBadges();
    syncTreeAtmosphere();

    const bodyEl = document.getElementById('xmas-hub-body');
    if (!bodyEl) return;

    document.querySelectorAll('.xmas-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === activeTab);
    });

    const tier = getTreeTier();
    const hollowed = tier >= 4;

    if (activeTab === 'tree') {
      bodyEl.innerHTML = `
        <div style="display:grid; grid-template-columns: 1fr; gap:10px;">
          <div style="background:rgba(0,0,0,0.35); border:1px solid \${hollowed ? '#70a1ff' : 'rgba(46,213,115,0.35)'}; border-radius:12px; padding:10px; text-align:center;">
            <div style="font-size:0.75rem; font-weight:900; color:\${hollowed ? '#a55eea' : '#2ed573'}; letter-spacing:1px;">
              TREE TIER \${tier} / 5 • hollowed ? '🌑 THE HOLLOWING AWAKENED' : '🎄 FESTIVE WARMTH' ({xmasState.unlockedOrnaments.length}/15 Ornaments)
            </div>
            \${buildTreeSVG()}
            <div style="font-size:0.72rem; color:#a4b0be; margin-top:4px;">
              \${xmasState.equippedTitle ? `Active Title: <strong style="color:#ffd32a;">${xmasState.equippedTitle}</strong>` : 'Decorate the tree to unlock permanent winter buffs & sinister encounters.'}
            </div>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; max-height:190px; overflow-y:auto; padding-right:2px;">
            \${TREE_ORNAMENTS.map(orn => {
              const owned = xmasState.unlockedOrnaments.includes(orn.id);
              const canAfford = xmasState.snowflakes >= orn.cost;
              return `
                <div style="display:flex; justify-content:space-between; align-items:center; background:${owned ? 'rgba(46,213,115,0.14)' : 'rgba(255,255,255,0.05)'}; border:1px solid ${owned ? '#2ed573' : 'rgba(255,255,255,0.12)'}; border-radius:9px; padding:7px 10px;">
                  <div>
                    <div style="font-weight:900; font-size:0.8rem; color:#fff;">${orn.icon} ${orn.name} <span style="font-size:0.65rem; color:#a4b0be;">(Tier ${orn.tier})</span></div>
                    <div style="font-size:0.7rem; color:#2ed573;">${orn.buff}</div>
                  </div>
                  ${owned
                    ? `<span style="font-size:0.72rem; font-weight:900; color:#2ed573;">✅ PLACED</span>`
                    : `<button class="xmas-buy-orn-btn" data-id="orn.id" {canAfford ? '' : 'disabled'} style="padding:5px 10px; border:none; border-radius:7px; font-weight:900; font-size:0.74rem; background:\({canAfford ? '#54a0ff' : 'rgba(255,255,255,0.1)'}; color:\){canAfford ? '#07080c' : '#747d8c'}; cursor:canAfford ? 'pointer' : 'not-allowed';">❄️ {orn.cost}</button>`
                  }
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;

      const starEl = document.getElementById('xmas-tree-star-svg');
      if (starEl) {
        starEl.addEventListener('click', () => {
          xmasState.starClicks = (xmasState.starClicks || 0) + 1;
          if (xmasState.starClicks >= 12 && !xmasState.secretsFound.includes('star_wisher')) {
            xmasState.secretsFound.push('star_wisher');
            addSnowflakes(75);
            if (typeof sfx !== 'undefined') sfx.victory();
            alert('🌟 SECRET DISCOVERED: Star of Lost Winter! +75 Snowflakes!');
          }
          saveXmasState();
          renderXmasHub();
        });
      }

      bodyEl.querySelectorAll('.xmas-buy-orn-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const orn = TREE_ORNAMENTS.find(o => o.id === btn.dataset.id);
          if (!orn || xmasState.unlockedOrnaments.includes(orn.id) || xmasState.snowflakes < orn.cost) return;
          xmasState.snowflakes -= orn.cost;
          xmasState.unlockedOrnaments.push(orn.id);
          saveXmasState();
          if (typeof sfx !== 'undefined') sfx.powerup();
          renderXmasHub();
        });
      });
    } else if (activeTab === 'stall') {
      bodyEl.innerHTML = `
        <div style="font-size:0.76rem; color:#ced6e0; margin-bottom:8px;">
          Exchange <strong>❄️ Snowflakes</strong> for holiday rewards. Seasonal Weapons, Relics & Pets arrive in Phase 3!
        </div>
        <div style="display:flex; flex-direction:column; gap:8px; max-height:330px; overflow-y:auto;">
          \${XMAS_STALL_ITEMS.map(item => {
            const owned = !item.repeatable && xmasState.purchasedItems.includes(item.id);
            const canAfford = xmasState.snowflakes >= item.cost;
            return `
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.12); border-radius:10px; padding:9px 12px;">
                <div>
                  <div style="font-weight:900; font-size:0.84rem; color:#ffd32a;">${item.icon} ${item.name}</div>
                  <div style="font-size:0.72rem; color:#a4b0be;">${item.desc}</div>
                </div>
                ${owned
                  ? `<button class="xmas-equip-title-btn" data-title="\${item.name.replace('Title: ', '')}" style="padding:5px 10px; border:none; border-radius:7px; background:#2ed573; color:#07080c; font-weight:900; font-size:0.72rem; cursor:pointer;">Equip</button>`
                  : `<button class="xmas-buy-stall-btn" data-id="item.id" {canAfford ? '' : 'disabled'} style="padding:6px 12px; border:none; border-radius:7px; font-weight:900; font-size:0.75rem; background:\({canAfford ? '#ffa502' : 'rgba(255,255,255,0.1)'}; color:\){canAfford ? '#07080c' : '#747d8c'}; cursor:canAfford ? 'pointer' : 'not-allowed';">❄️ {item.cost}</button>`
                }
              </div>
            `;
          }).join('')}
        </div>
      `;

      bodyEl.querySelectorAll('.xmas-buy-stall-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = XMAS_STALL_ITEMS.find(i => i.id === btn.dataset.id);
          if (!item || xmasState.snowflakes < item.cost) return;
          xmasState.snowflakes -= item.cost;

          if (item.id === 'crate_festive') {
            if (typeof gearState !== 'undefined' && typeof generateRandomGear === 'function' && gearState.inventory.length < MAX_GEAR_BAG) {
              const gear = generateRandomGear('rare');
              gearState.inventory.push(gear);
              saveGearData();
              alert(`🎁 Unwrapped gear.rarityName {gear.name}!`);
            } else if (typeof shopState !== 'undefined') {
              shopState.coins += 600;
              saveShopData();
              alert('🎁 Unwrapped 600 Gold Coins!');
            } else {
              addSnowflakes(50);
              alert('🎁 Unwrapped a Bonus Pouch of 50 Snowflakes!');
            }
          } else {
            xmasState.purchasedItems.push(item.id);
            xmasState.equippedTitle = item.name.replace('Title: ', '');
          }

          saveXmasState();
          if (typeof sfx !== 'undefined') sfx.powerup();
          renderXmasHub();
        });
      });

      bodyEl.querySelectorAll('.xmas-equip-title-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          xmasState.equippedTitle = btn.dataset.title;
          saveXmasState();
          renderXmasHub();
        });
      });
    } else if (activeTab === 'activities') {
      bodyEl.innerHTML = `
        <div style="background:linear-gradient(135deg, rgba(84,160,255,0.18), rgba(46,213,115,0.18)); border:1.5px solid #54a0ff; border-radius:12px; padding:12px; margin-bottom:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
            <span style="font-weight:900; font-size:0.95rem; color:#fff;">❄️ Winter Survival (LIVE!)</span>
            <span style="font-size:0.75rem; font-weight:900; color:#ffd32a;">Best Wave: \${xmasState.bestSurvivalWave || 0}</span>
          </div>
          <div style="font-size:0.74rem; color:#dfe4ea; margin-bottom:8px;">
            Face all <strong>12 Christmas Monsters</strong> and battle <strong>4 Multi-Phase Bosses</strong> every 5 waves!
          </div>
          <button id="launch-winter-survival-btn" class="action-btn" style="padding:10px; font-size:0.92rem; background:linear-gradient(135deg, #54a0ff, #2ed573); color:#07080c;">
            ⚔️ Launch Winter Survival
          </button>
        </div>

        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px;">
          <div style="background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.12); border-radius:10px; padding:9px;">
            <div style="font-weight:900; font-size:0.8rem; color:#fff;">🎣 Ice Fishing <span style="color:#70a1ff; font-size:0.65rem;">(Phase 4)</span></div>
            <div style="font-size:0.69rem; color:#a4b0be; margin-top:3px;">Cast into frozen waters for 10 seasonal fish & sunken presents.</div>
          </div>
          <div style="background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.12); border-radius:10px; padding:9px;">
            <div style="font-weight:900; font-size:0.8rem; color:#fff;">🛷 Present Delivery <span style="color:#70a1ff; font-size:0.65rem;">(Phase 4)</span></div>
            <div style="font-size:0.69rem; color:#a4b0be; margin-top:3px;">Rapid gift sorting & sleigh defense under ticking timers.</div>
          </div>
          <div style="grid-column:1/-1; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.12); border-radius:10px; padding:9px;">
            <div style="font-weight:900; font-size:0.8rem; color:#fff;">🃏 Christmas TCG <span style="color:#70a1ff; font-size:0.65rem;">(Phase 4)</span></div>
            <div style="font-size:0.69rem; color:#a4b0be; margin-top:3px;">12 holiday cards & 3 seasonal duelists added to Monster TCG.</div>
          </div>
        </div>
      `;

      const launchBtn = document.getElementById('launch-winter-survival-btn');
      if (launchBtn) launchBtn.addEventListener('click', startWinterSurvival);
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    const startCard = document.querySelector('#start-screen .card');
    const startBtn = document.getElementById('start-btn');
    if (startCard && startBtn) {
      const hubBtn = document.createElement('button');
      hubBtn.id = 'lost-xmas-hub-btn';
      hubBtn.className = 'action-btn';
      hubBtn.style.cssText =
        'margin-top: 8px; background: linear-gradient(135deg, #ff4757, #2ed573); color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.65); display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; font-size: 1rem;';
      hubBtn.innerHTML = `<span>🎄 The Lost Christmas</span><span id="xmas-hub-btn-badge" style="background:rgba(0,0,0,0.45); padding:3px 9px; border-radius:20px; font-size:0.82rem;">❄️ \${xmasState.snowflakes}</span>`;
      hubBtn.addEventListener('click', () => {
        renderXmasHub();
        document.getElementById('xmas-hub-modal').classList.remove('hidden');
      });
      startBtn.insertAdjacentElement('afterend', hubBtn);
    }

    const modal = document.createElement('div');
    modal.id = 'xmas-hub-modal';
    modal.className = 'screen-overlay hidden';
    modal.style.zIndex = '155';
    modal.innerHTML = `
      <div class="card" style="max-width: 580px; width: 94vw; max-height: 88vh; display: flex; flex-direction: column; padding: 16px 18px; text-align: left; border-color: #2ed573;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <div>
            <h2 style="color: #2ed573; margin: 0; font-size: 1.45rem; letter-spacing: 1px;">🎄 The Lost Christmas</h2>
            <div style="font-size:0.72rem; color:#a4b0be;">Seasonal Expansion Hub</div>
          </div>
          <div style="background:rgba(84,160,255,0.16); border:1px solid #54a0ff; padding:4px 12px; border-radius:50px; font-size:0.88rem; font-weight:900; color:#70a1ff;">
            ❄️ <span id="xmas-snowflake-bal">0</span>
          </div>
        </div>

        <div style="display:flex; gap:6px; margin-bottom:10px;">
          <button class="xmas-tab-btn active" data-tab="tree">🎄 Lost Tree</button>
          <button class="xmas-tab-btn" data-tab="stall">🎅 Curio Stall</button>
          <button class="xmas-tab-btn" data-tab="activities">❄️ Activities</button>
        </div>

        <div id="xmas-hub-body" style="flex:1; overflow-y:auto; margin-bottom:12px;"></div>

        <button class="action-btn" id="close-xmas-hub-btn" style="background:linear-gradient(135deg, #ff4757, #ff6b81); color:#fff; padding:10px; font-size:1rem;">Return

`;
document.body.appendChild(modal);
modal.querySelectorAll('.xmas-tab-btn').forEach(btn => {
btn.addEventListener('click', () => {
activeTab = btn.dataset.tab;
renderXmasHub();
});
});
document.getElementById('close-xmas-hub-btn').addEventListener('click', () => {
modal.classList.add('hidden');
});
const hudGroup = document.querySelector('#hud .hud-group:last-child');
if (hudGroup) {
const quitBtn = document.createElement('button');
quitBtn.id = 'xmas-quit-survival-btn';
quitBtn.textContent = '🏳️ End Survival';
quitBtn.style.cssText =
'display:none; background:rgba(255,71,87,0.22); border:1px solid #ff4757; color:#fff; border-radius:8px; padding:6px 10px; font-size:0.76rem; font-weight:800; cursor:pointer;';
quitBtn.addEventListener('click', () => {
if (!winterSurvival.active) return;
isGameRunning = false;
winterSurvival.active = false;
clearInterval(winterSurvival.subInterval);
clearSurvivalHazards();
bossHud.classList.remove('active');
quitBtn.style.display = 'none';
startScreen.classList.remove('hidden');
renderXmasHub();
document.getElementById('xmas-hub-modal').classList.remove('hidden');
});
hudGroup.prepend(quitBtn);
setInterval(() => {
quitBtn.style.display = (isGameRunning && winterSurvival.active) ? 'inline-block' : 'none';
}, 250);
}
syncTreeAtmosphere();
});
window.LostChristmas = {
state: xmasState,
save: saveXmasState,
addSnowflakes,
getTreeTier,
startWinterSurvival,
openHub: () => {
renderXmasHub();
document.getElementById('xmas-hub-modal').classList.remove('hidden');
}
};
})();
