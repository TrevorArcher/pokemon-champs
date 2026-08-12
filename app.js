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
const teamGrid = document.getElementById('teamGrid');
const emptyState = document.getElementById('emptyState');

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

function pickTeam(n, guaranteeMega){
  // returns { team: string[], guaranteedIndex: number }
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

function closeTooltip(){
  if(!tooltipTrigger) return;
  tooltipTrigger.classList.remove('tooltip-open');
  tooltipTrigger.setAttribute('aria-expanded', 'false');
}

function toggleTooltip(event){
  if(!tooltipTrigger) return;
  event.stopPropagation();
  const isOpen = tooltipTrigger.classList.toggle('tooltip-open');
  tooltipTrigger.setAttribute('aria-expanded', String(isOpen));
}

if(tooltipTrigger){
  tooltipTrigger.addEventListener('click', toggleTooltip);
}

document.addEventListener('click', (event) => {
  if(!tooltipTrigger) return;
  if(event.target instanceof Node && tooltipTrigger.contains(event.target)) return;
  closeTooltip();
});

document.addEventListener('keydown', (event) => {
  if(event.key === 'Escape' || event.key === 'Esc'){
    closeTooltip();
  }
});

generateBtn.addEventListener('click', () => {
  closeTooltip();
  emptyState.style.display = 'none';
  const n = clampSize(teamSize);
  const guaranteeMega = guaranteeMegaCheckbox.checked;
  const res = pickTeam(n, guaranteeMega);
  buildGrid(res.team, res.guaranteedIndex);
  revealSequence();
});

renderSize();
