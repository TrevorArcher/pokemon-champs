// Roster Ranch — app logic

function artworkUrl(name){
  const id = POKEAPI_ID[name];
  if(!id) return null;
  const b64 = ARTWORK_DATA[id];
  if(!b64) return null;
  return `data:image/webp;base64,${b64}`;
}

document.getElementById('poolCount').textContent = POKEMON.length;

const MIN_SIZE = 1;
const MAX_SIZE = 10;
let teamSize = 6;

const sizeInput = document.getElementById('sizeInput');
const decBtn = document.getElementById('dec');
const incBtn = document.getElementById('inc');
const generateBtn = document.getElementById('generateBtn');
const guaranteeMegaCheckbox = document.getElementById('guaranteeMegaCheckbox');
const gymLeaderCheckbox = document.getElementById('gymLeaderChallenge');
const teamGrid = document.getElementById('teamGrid');
const emptyState = document.getElementById('emptyState');
const gymLeaderTypeIndicator = document.getElementById('gymLeaderTypeIndicator');
const selectedGymLeaderType = document.getElementById('selectedGymLeaderType');
const selectedGymLeaderTypeIcon = document.getElementById('selectedGymLeaderTypeIcon');

function clampSize(n){
  return Math.min(MAX_SIZE, Math.max(MIN_SIZE, n));
}

function renderSize(){
  sizeInput.value = teamSize;
  decBtn.disabled = teamSize <= MIN_SIZE;
  incBtn.disabled = teamSize >= MAX_SIZE || teamSize >= POKEMON.length;
}

decBtn.addEventListener('click', () => {
  teamSize = clampSize(teamSize - 1);
  renderSize();
});

incBtn.addEventListener('click', () => {
  teamSize = clampSize(teamSize + 1);
  renderSize();
});

function shuffledSample(arr, n){
  const pool = arr.slice();
  for(let i = pool.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

function getTypeOptionsForName(name){
  const baseTypes = POKEMON_TYPES[name] || [];
  const megaTypes = MEGA_POKEMON_TYPES[name];

  if(!megaTypes){
    return [baseTypes];
  }

  if(Array.isArray(megaTypes)){
    return [megaTypes];
  }

  return Object.values(megaTypes);
}

function hasRequestedType(name, targetType){
  return getTypeOptionsForName(name).some(types => Array.isArray(types) && types.includes(targetType));
}

function typeIconUrl(typeName){
  const normalized = String(typeName || '').trim();
  if(!normalized) return '';

  const candidates = [
    `https://play.pokemonshowdown.com/sprites/types/${normalized}.png`,
    `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/types/${normalized.toLowerCase()}.png`
  ];

  return candidates[0];
}

function updateGymLeaderIndicator(typeName){
  if(!gymLeaderTypeIndicator || !selectedGymLeaderType || !selectedGymLeaderTypeIcon){
    return;
  }

  if(!typeName){
    gymLeaderTypeIndicator.classList.add('hidden');
    selectedGymLeaderType.textContent = '—';
    selectedGymLeaderTypeIcon.src = '';
    selectedGymLeaderTypeIcon.alt = '';
    return;
  }

  gymLeaderTypeIndicator.classList.remove('hidden');
  selectedGymLeaderType.textContent = typeName;
  selectedGymLeaderTypeIcon.src = typeIconUrl(typeName);
  selectedGymLeaderTypeIcon.alt = `${typeName} type`;
  selectedGymLeaderTypeIcon.onerror = () => {
    selectedGymLeaderTypeIcon.style.display = 'none';
  };
}

function pickGymLeaderType(){
  const allTypes = Array.from(new Set(
    Object.keys(POKEMON_TYPES).flatMap(name => POKEMON_TYPES[name])
      .concat(
        Object.keys(MEGA_POKEMON_TYPES).flatMap(name => {
          const opts = getTypeOptionsForName(name);
          return opts.flat();
        })
      )
  ));

  return allTypes[Math.floor(Math.random() * allTypes.length)];
}

function pickTeam(n, guaranteeMega, gymLeaderChallenge, fixedType){
  // returns { team: string[], guaranteedIndex: number, commonType?: string }
  if(gymLeaderChallenge){
    const targetType = fixedType || pickGymLeaderType();
    const commonPool = POKEMON.filter(name => hasRequestedType(name, targetType));

    if(commonPool.length === 0){
      return { team: shuffledSample(POKEMON, n), guaranteedIndex: -1, commonType: targetType };
    }

    const sampleSize = Math.min(n, commonPool.length);
    const teamPool = shuffledSample(commonPool, sampleSize);

    if(!guaranteeMega){
      return { team: teamPool, guaranteedIndex: -1, commonType: targetType };
    }

    const megaMatches = teamPool.filter(name => MEGA_CAPABLE[name] && hasRequestedType(name, targetType));
    if(megaMatches.length > 0){
      const guaranteed = megaMatches[Math.floor(Math.random() * megaMatches.length)];
      const remaining = teamPool.filter(name => name !== guaranteed);
      const finalTeam = [guaranteed, ...shuffledSample(remaining, Math.max(0, sampleSize - 1))];
      return { team: finalTeam.slice(0, n), guaranteedIndex: 0, commonType: targetType };
    }

    const megaPool = commonPool.filter(name => MEGA_CAPABLE[name]);
    if(megaPool.length > 0){
      const guaranteed = megaPool[Math.floor(Math.random() * megaPool.length)];
      const remaining = commonPool.filter(name => name !== guaranteed);
      const finalTeam = [guaranteed, ...shuffledSample(remaining, Math.max(0, sampleSize - 1))];
      return { team: finalTeam.slice(0, n), guaranteedIndex: 0, commonType: targetType };
    }

    return { team: teamPool, guaranteedIndex: -1, commonType: targetType };
  }

  if(!guaranteeMega){
    return { team: shuffledSample(POKEMON, n), guaranteedIndex: -1 };
  }

  const megaPool = POKEMON.filter(name => MEGA_CAPABLE[name]);
  if(n <= 1){
    return { team: [megaPool[Math.floor(Math.random() * megaPool.length)]], guaranteedIndex: 0 };
  }

  const team = shuffledSample(POKEMON, n - 1);
  const hasMega = team.some(name => MEGA_CAPABLE[name]);
  if(hasMega){
    const remaining = POKEMON.filter(name => !team.includes(name));
    return { team: [...team, remaining[Math.floor(Math.random() * remaining.length)]], guaranteedIndex: -1 };
  }

  const remainingMega = megaPool.filter(name => !team.includes(name));
  if(remainingMega.length === 0){
    const remaining = POKEMON.filter(name => !team.includes(name));
    return { team: [...team, remaining[Math.floor(Math.random() * remaining.length)]], guaranteedIndex: -1 };
  }

  // last slot is guaranteed mega
  return { team: [...team, remainingMega[Math.floor(Math.random() * remainingMega.length)]], guaranteedIndex: team.length };
}

function splitName(full){
  const match = full.match(/^(.*?)(?:\s\((.*)\))?$/);
  return { base: match[1], form: match[2] || null };
}

function pokeballSVG(){
  return `<svg class="pokeball" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <circle cx="32" cy="32" r="29" fill="#eef0f5" stroke="#12142a" stroke-width="3"/>
    <path d="M3 32a29 29 0 0 1 58 0Z" fill="#e4572e" stroke="#12142a" stroke-width="3"/>
    <rect x="3" y="30" width="58" height="4" fill="#12142a"/>
    <circle cx="32" cy="32" r="9" fill="#eef0f5" stroke="#12142a" stroke-width="3"/>
    <circle cx="32" cy="32" r="4" fill="#eef0f5" stroke="#12142a" stroke-width="2"/>
  </svg>`;
}

function megastoneSVG(){
  return `<svg class="mega-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <path d="M12 2l3 4 5 1-3 4 3 5-5 1-3 4-3-4-5-1 3-5-3-4 5-1z" fill="#f4b942" stroke="#201400" stroke-width="0.5"/>
  </svg>`;
}

// Return a URL for the megastone icon. Use a single local image for all megas.
// Returns null if the species has no mapping so callers can use the generic SVG.
function stoneArtUrl(baseName){
  const key = (window.MEGASTONE_MAP && MEGASTONE_MAP[baseName]) || null;
  if(!key) return null;
  // Use the bundled local image for all mega icons.
  return './mega-evo.png';
}

function buildGrid(team, guaranteedIndex = -1){
  teamGrid.innerHTML = '';
  team.forEach((name, idx) => {
    const { base, form } = splitName(name);
    const artSrc = artworkUrl(name);
    const slot = document.createElement('div');
    slot.className = 'slot';
    if(idx === guaranteedIndex) slot.classList.add('guaranteed');
    slot.innerHTML = `
      <div class="slot-inner">
        <div class="slot-face slot-front">
          <span class="slot-number">${String(idx + 1).padStart(2, '0')}</span>
          ${pokeballSVG()}
        </div>
        <div class="slot-face slot-back">
          <div class="art-holder"></div>
          <div class="mon-name">${base}</div>
          ${form ? `<div class="mon-form">${form}</div>` : ''}
          ${MEGA_CAPABLE[base] ? (() => {
            // Always show the bundled mega evolution icon for any mega-capable species.
            const icon = `<img class="mega-icon" src="mega-evo.png" alt="${base} megastone">`;
            return `<div class="mega-badge">mega${icon}</div>`;
          })() : ''}
        </div>
      </div>
    `;
    const artHolder = slot.querySelector('.art-holder');
    if(artSrc){
      const img = document.createElement('img');
      img.className = 'mon-art';
      img.src = artSrc;
      img.alt = base;
      img.onerror = () => {
        artHolder.innerHTML = pokeballSVG().replace('pokeball"', 'pokeball mon-art-fallback"');
      };
      artHolder.appendChild(img);
    } else {
      artHolder.innerHTML = pokeballSVG().replace('pokeball"', 'pokeball mon-art-fallback"');
    }
    teamGrid.appendChild(slot);
    // If a per-pokemon megastone image was inserted, make it gracefully fall back to the generic SVG on error.
    const img = slot.querySelector('.mega-icon');
    if(img){
      img.onerror = () => {
        const parent = img.parentNode;
        if(!parent) return;
        // remove the broken image and insert the generic SVG
        parent.removeChild(img);
        parent.insertAdjacentHTML('beforeend', megastoneSVG());
      };
    }
  });
}

function revealSequence(){
  const slots = Array.from(teamGrid.querySelectorAll('.slot'));
  slots.forEach((slot, idx) => {
    const delay = idx * 140;
    setTimeout(() => {
      slot.classList.add('shaking');
      setTimeout(() => {
        slot.classList.remove('shaking');
        slot.classList.add('revealed');
      }, 420);
    }, delay);
  });
}

const tooltipTrigger = document.getElementById('guaranteeMegaTooltipTrigger');
const tooltipText = document.getElementById('guaranteeMegaTooltip');
const gymLeaderTooltipTrigger = document.getElementById('gymLeaderChallengeTooltipTrigger');
const gymLeaderTooltipText = document.getElementById('gymLeaderChallengeTooltip');

function closeTooltip(){
  if(!tooltipTrigger) return;
  tooltipTrigger.classList.remove('tooltip-open');
  tooltipTrigger.setAttribute('aria-expanded', 'false');
}

function closeGymLeaderTooltip(){
  if(!gymLeaderTooltipTrigger) return;
  gymLeaderTooltipTrigger.classList.remove('tooltip-open');
  gymLeaderTooltipTrigger.setAttribute('aria-expanded', 'false');
}

function toggleTooltip(event){
  if(!tooltipTrigger) return;
  event.stopPropagation();
  const isOpen = tooltipTrigger.classList.toggle('tooltip-open');
  tooltipTrigger.setAttribute('aria-expanded', String(isOpen));
}

function toggleGymLeaderTooltip(event){
  if(!gymLeaderTooltipTrigger) return;
  event.stopPropagation();
  const isOpen = gymLeaderTooltipTrigger.classList.toggle('tooltip-open');
  gymLeaderTooltipTrigger.setAttribute('aria-expanded', String(isOpen));
}

if(tooltipTrigger){
  tooltipTrigger.addEventListener('click', toggleTooltip);
}

if(gymLeaderTooltipTrigger){
  gymLeaderTooltipTrigger.addEventListener('click', toggleGymLeaderTooltip);
}

document.addEventListener('click', (event) => {
  if(tooltipTrigger && !(event.target instanceof Node && tooltipTrigger.contains(event.target))){
    closeTooltip();
  }
  if(gymLeaderTooltipTrigger && !(event.target instanceof Node && gymLeaderTooltipTrigger.contains(event.target))){
    closeGymLeaderTooltip();
  }
});

document.addEventListener('keydown', (event) => {
  if(event.key === 'Escape' || event.key === 'Esc'){
    closeTooltip();
    closeGymLeaderTooltip();
  }
});

generateBtn.addEventListener('click', () => {
  closeTooltip();
  closeGymLeaderTooltip();
  emptyState.style.display = 'none';
  const n = clampSize(teamSize);
  const guaranteeMega = guaranteeMegaCheckbox.checked;
  const gymLeaderChallenge = gymLeaderCheckbox && gymLeaderCheckbox.checked;

  if(gymLeaderChallenge){
    const selectedType = pickGymLeaderType();
    updateGymLeaderIndicator(selectedType);
    const res = pickTeam(n, guaranteeMega, gymLeaderChallenge, selectedType);
    buildGrid(res.team, res.guaranteedIndex);
    revealSequence();
    return;
  }

  updateGymLeaderIndicator(null);
  const res = pickTeam(n, guaranteeMega, false);
  buildGrid(res.team, res.guaranteedIndex);
  revealSequence();
});

renderSize();
