// --- THE LOST CHRISTMAS EXPANSION (Phase 1: Core Hub, Snowflakes & Tree Progression) ---
(function () {
  const XMAS_SAVE_KEY = 'ctm_lost_christmas_v1';

  const DEFAULT_XMAS_STATE = {
    snowflakes: 25, // Welcome gift so players can immediately test the Tree & Stall
    totalSnowflakesEarned: 25,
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

  // 15 Collectible Ornaments across 5 Tree Tiers (Tiers 4-5 trigger The Hollowing!)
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

    // Tier 4 & 5: Sinister / Hollowing Ornaments
    { id: 'orn_black_ice',    tier: 4, icon: '🧊', name: 'Shard of Black Ice',  cost: 150, x: 60,  y: 176, color: '#70a1ff', buff: 'Unlocks Hollowling Encounters' },
    { id: 'orn_cracked_mask', tier: 4, icon: '🎭', name: 'Cracked Porcelain',   cost: 175, x: 95,  y: 174, color: '#a55eea', buff: '+4% Crit Chance' },
    { id: 'orn_ash_wreath',   tier: 4, icon: '🥀', name: 'Wreath of Ash',       cost: 200, x: 132, y: 176, color: '#ced6e0', buff: '+5 Bonus Boss DMG' },

    { id: 'orn_music_box',    tier: 5, icon: '🎶', name: 'Cursed Music Box',    cost: 260, x: 75,  y: 202, color: '#a55eea', buff: '+15% Snowflake Gain' },
    { id: 'orn_hollow_heart', tier: 5, icon: '🖤', name: 'Hollow Saint Sigil',  cost: 320, x: 110, y: 200, color: '#ff4757', buff: 'Awakens The Hollow Saint' },
    { id: 'orn_eclipse_star', tier: 5, icon: '🌑', name: 'Star of Lost Winter', cost: 400, x: 145, y: 202, color: '#70a1ff', buff: '+5 All Damage' }
  ];

  // Phase 1 Stall Stock (Expanded in Phase 3 with full weapons/armor/relics/pets)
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
      window.ChristmasTheme.setHollowed(tier >= 4);
    }
  }

  let activeTab = 'tree';

  function updateXmasBadges() {
    const balEl = document.getElementById('xmas-snowflake-bal');
    if (balEl) balEl.textContent = xmasState.snowflakes.toLocaleString();

    const btnBadge = document.getElementById('xmas-hub-btn-badge');
    if (btnBadge) btnBadge.textContent = `❄️ ${xmasState.snowflakes}`;
  }

  function buildTreeSVG() {
    const tier = getTreeTier();
    const hollowed = tier >= 4;
    const treeFill = hollowed ? '#1e375a' : '#1eae58';
    const treeStroke = hollowed ? '#70a1ff' : '#2ed573';
    const starFill = hollowed ? '#a55eea' : '#ffd32a';

    const placedPins = TREE_ORNAMENTS.filter(o => xmasState.unlockedOrnaments.includes(o.id))
      .map(o => `
        <g transform="translate(${o.x}, ${o.y})">
          <circle r="8" fill="${o.color}" stroke="#fff" stroke-width="1.5"/>
          <text y="3.5" text-anchor="middle" font-size="9">${o.icon}</text>
        </g>
      `)
      .join('');

    return `
      <svg viewBox="0 0 220 245" style="width: 185px; height: 205px; margin: 0 auto; display: block;">
        <rect x="96" y="208" width="28" height="28" rx="4" fill="#6d4c41" stroke="#3e2723" stroke-width="2"/>
        <polygon points="110,32 45,105 175,105" fill="${treeFill}" stroke="${treeStroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="110,75 34,158 186,158" fill="${treeFill}" stroke="${treeStroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="110,120 22,212 198,212" fill="${treeFill}" stroke="${treeStroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon id="xmas-tree-star-svg" class="xmas-tree-star" points="110,6 115,19 129,19 118,27 122,40 110,32 98,40 102,27 91,19 105,19" fill="${starFill}" stroke="#fff" stroke-width="1.5"/>
        ${placedPins}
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
          <div style="background:rgba(0,0,0,0.35); border:1px solid ${hollowed ? '#70a1ff' : 'rgba(46,213,115,0.35)'}; border-radius:12px; padding:10px; text-align:center;">
            <div style="font-size:0.75rem; font-weight:900; color:${hollowed ? '#a55eea' : '#2ed573'}; letter-spacing:1px;">
              TREE TIER ${tier} / 5 • ${hollowed ? '🌑 THE HOLLOWING AWAKENED' : '🎄 FESTIVE WARMTH'} (${xmasState.unlockedOrnaments.length}/15 Ornaments)
            </div>
            ${buildTreeSVG()}
            <div style="font-size:0.72rem; color:#a4b0be; margin-top:4px;">
              ${xmasState.equippedTitle ? `Active Title: <strong style="color:#ffd32a;">${xmasState.equippedTitle}</strong>` : 'Decorate the tree to unlock permanent winter buffs & sinister encounters.'}
            </div>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px; max-height:210px; overflow-y:auto; padding-right:2px;">
            ${TREE_ORNAMENTS.map(orn => {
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
                    : `<button class="xmas-buy-orn-btn" data-id="${orn.id}" ${canAfford ? '' : 'disabled'} style="padding:5px 10px; border:none; border-radius:7px; font-weight:900; font-size:0.74rem; background:${canAfford ? '#54a0ff' : 'rgba(255,255,255,0.1)'}; color:${canAfford ? '#07080c' : '#747d8c'}; cursor:${canAfford ? 'pointer' : 'not-allowed'};">❄️ ${orn.cost}</button>`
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
          Exchange <strong>❄️ Snowflakes</strong> for holiday rewards. Seasonal Weapons, Relics & Pets arrive in the next supply sleigh!
        </div>
        <div style="display:flex; flex-direction:column; gap:8px; max-height:330px; overflow-y:auto;">
          ${XMAS_STALL_ITEMS.map(item => {
            const owned = !item.repeatable && xmasState.purchasedItems.includes(item.id);
            const canAfford = xmasState.snowflakes >= item.cost;
            return `
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.12); border-radius:10px; padding:9px 12px;">
                <div>
                  <div style="font-weight:900; font-size:0.84rem; color:#ffd32a;">${item.icon} ${item.name}</div>
                  <div style="font-size:0.72rem; color:#a4b0be;">${item.desc}</div>
                </div>
                ${owned
                  ? `<button class="xmas-equip-title-btn" data-title="${item.name.replace('Title: ', '')}" style="padding:5px 10px; border:none; border-radius:7px; background:#2ed573; color:#07080c; font-weight:900; font-size:0.72rem; cursor:pointer;">Equip</button>`
                  : `<button class="xmas-buy-stall-btn" data-id="${item.id}" ${canAfford ? '' : 'disabled'} style="padding:6px 12px; border:none; border-radius:7px; font-weight:900; font-size:0.75rem; background:${canAfford ? '#ffa502' : 'rgba(255,255,255,0.1)'}; color:${canAfford ? '#07080c' : '#747d8c'}; cursor:${canAfford ? 'pointer' : 'not-allowed'};">❄️ ${item.cost}</button>`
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
              alert(`🎁 Unwrapped ${gear.rarityName} ${gear.name}!`);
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
      const activities = [
        { icon: '❄️', title: 'Winter Survival', status: 'Phase 2', desc: 'Endless seasonal waves with milestone rewards & bosses every 5 waves.' },
        { icon: '🎣', title: 'Ice Fishing', status: 'Phase 4', desc: 'Cast into frozen waters for 10 seasonal fish & sunken presents.' },
        { icon: '🛷', title: 'Present Delivery', status: 'Phase 4', desc: 'Rapid gift sorting & sleigh defense under ticking timers.' },
        { icon: '🃏', title: 'Christmas TCG', status: 'Phase 4', desc: '12 holiday cards & 3 seasonal duelists added to Monster TCG.' }
      ];

      bodyEl.innerHTML = `
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px;">
          ${activities.map(act => `
            <div style="background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.12); border-radius:10px; padding:10px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                <span style="font-weight:900; font-size:0.82rem; color:#fff;">${act.icon} ${act.title}</span>
                <span style="font-size:0.62rem; font-weight:900; padding:2px 6px; border-radius:5px; background:rgba(112,161,255,0.2); color:#70a1ff;">${act.status}</span>
              </div>
              <div style="font-size:0.7rem; color:#a4b0be; line-height:1.35;">${act.desc}</div>
            </div>
          `).join('')}
        </div>
        <div style="margin-top:10px; padding:8px 10px; border-radius:8px; background:rgba(46,213,115,0.1); border:1px solid rgba(46,213,115,0.3); font-size:0.72rem; color:#2ed573;">
          💡 Tip: Monsters in Standard Hunts already drop <strong>❄️ Snowflakes</strong> right now!
        </div>
      `;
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
      hubBtn.innerHTML = `<span>🎄 The Lost Christmas</span><span id="xmas-hub-btn-badge" style="background:rgba(0,0,0,0.45); padding:3px 9px; border-radius:20px; font-size:0.82rem;">❄️ ${xmasState.snowflakes}</span>`;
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

        <button class="action-btn" id="close-xmas-hub-btn" style="background:linear-gradient(135deg, #ff4757, #ff6b81); color:#fff; padding:10px; font-size:1rem;">Return to Menu</button>
      </div>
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

    syncTreeAtmosphere();
  });

  // --- Hook into defeatMonster so monsters drop Snowflakes ---
  if (typeof defeatMonster === 'function') {
    const _xmasOrigDefeat = defeatMonster;
    defeatMonster = function (monster, clickX, clickY) {
      const isBoss = monster.type === 'boss';
      _xmasOrigDefeat(monster, clickX, clickY);

      if (!isGameRunning) return;
      const dropChance = isBoss ? 1.0 : 0.22;
      if (Math.random() < dropChance) {
        const baseGain = isBoss ? 15 : 1;
        addSnowflakes(baseGain);
        if (typeof spawnFloatingText === 'function') {
          spawnFloatingText(clickX, clickY - 34, `❄️ +${baseGain} Snowflake`, '#70a1ff');
        }
      }
    };
  }

  // Expose API for Phases 2, 3 & 4
  window.LostChristmas = {
    state: xmasState,
    save: saveXmasState,
    addSnowflakes,
    getTreeTier,
    openHub: () => {
      renderXmasHub();
      document.getElementById('xmas-hub-modal').classList.remove('hidden');
    }
  };
})();
