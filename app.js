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

function buildGrid(team){
  teamGrid.innerHTML = '';
  team.forEach((name, idx) => {
    const { base, form } = splitName(name);
    const artSrc = artworkUrl(name);
    const slot = document.createElement('div');
    slot.className = 'slot';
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

generateBtn.addEventListener('click', () => {
  emptyState.style.display = 'none';
  const n = clampSize(teamSize);
  const team = shuffledSample(POKEMON, n);
  buildGrid(team);
  revealSequence();
});

renderSize();
