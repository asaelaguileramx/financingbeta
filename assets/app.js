// ---------- PASSWORD GATE ----------
// Client-side gate only: keeps casual visitors out, is not real security.
// To change the password, run in a browser console:
//   crypto.subtle.digest('SHA-256', new TextEncoder().encode('your-new-password'))
//     .then(b => console.log(Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2,'0')).join('')))
// then paste the result below.
const PASSWORD_HASH = "0689bae09cefcadb3c9151ca0437aec6d6c0eca83e4fe500aaa5c8e7324e8861"; // default: deasa2026

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function unlockApp() {
  document.getElementById('gate').style.display = 'none';
  document.getElementById('app').hidden = false;
  render();
}

document.getElementById('gate-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = document.getElementById('gate-password').value;
  const hash = await sha256(input);
  if (hash === PASSWORD_HASH) {
    sessionStorage.setItem('deasa-unlocked', '1');
    unlockApp();
  } else {
    document.getElementById('gate-error').style.display = 'block';
  }
});

if (sessionStorage.getItem('deasa-unlocked') === '1') {
  unlockApp();
}

// ---------- ROUTING ----------
function navigate(hash) { window.location.hash = hash; }
window.addEventListener('hashchange', render);

function currentRoute() {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  if (hash.startsWith('/lender/')) return { name: 'lender', id: hash.split('/lender/')[1] };
  if (hash === '/glossary') return { name: 'glossary' };
  return { name: 'list' };
}

// ---------- LABEL HELPERS ----------
const TIER_LABEL = { subprime: 'Subprime', 'near-prime': 'Near-prime', prime: 'Prime' };
const ITIN_LABEL = {
  verifies: { text: 'ITIN verified', cls: 'no' },
  'not-verified': { text: 'ITIN not verified', cls: 'yes' },
  documented: { text: 'ITIN with paperwork', cls: 'maybe' },
  checkbox: { text: 'ITIN/SSN/neither', cls: 'yes' },
  no: { text: 'No ITIN', cls: 'no' },
  yes: { text: 'ITIN OK', cls: 'yes' },
  'light-verification': { text: 'ITIN light verif.', cls: 'yes' },
  unknown: { text: 'ITIN unconfirmed', cls: 'maybe' },
};
const RIDESHARE_LABEL = {
  yes: { text: 'Rideshare OK', cls: 'yes' },
  never: { text: 'No rideshare', cls: 'no' },
  'personal-only': { text: 'Rideshare personal use only', cls: 'maybe' },
  'vehicle-excluded': { text: 'Rideshare vehicle excluded', cls: 'no' },
  unknown: { text: 'Rideshare unconfirmed', cls: 'maybe' },
};

function tagHTML(labelObj) {
  return `<span class="tag ${labelObj.cls}">${labelObj.text}</span>`;
}

// ---------- FILTER STATE ----------
let filters = { itin: 'any', rideshare: 'any', ghost: 'any', priority: 'any' };

function applyFilters(list) {
  return list.filter(l => {
    if (filters.itin === 'yes' && !['not-verified','documented','checkbox','yes','light-verification'].includes(l.itin)) return false;
    if (filters.itin === 'no-verify' && l.itin !== 'not-verified' && l.itin !== 'checkbox') return false;
    if (filters.rideshare === 'yes' && l.rideshare !== 'yes') return false;
    if (filters.ghost === 'yes' && !l.ghostCredit) return false;
    if (filters.priority !== 'any' && l.priority !== filters.priority) return false;
    return true;
  });
}

// ---------- RENDER: LIST ----------
function renderList() {
  const filtered = applyFilters(LENDERS);
  return `
    <h1 class="page-title">Lender roster</h1>
    <p class="page-sub">${LENDERS.length} lenders documented. Filter by customer criteria to find the best fit.</p>

    <div class="filters">
      <div class="filter-group">
        <label>ITIN</label>
        <select id="f-itin">
          <option value="any">Any</option>
          <option value="yes">Accepts ITIN</option>
          <option value="no-verify">Accepts ITIN without verifying</option>
        </select>
      </div>
      <div class="filter-group">
        <label>Rideshare / Gig</label>
        <select id="f-rideshare">
          <option value="any">Any</option>
          <option value="yes">Accepts rideshare</option>
        </select>
      </div>
      <div class="filter-group">
        <label>Ghost credit</label>
        <select id="f-ghost">
          <option value="any">Any</option>
          <option value="yes">Accepts ghost/no score</option>
        </select>
      </div>
      <div class="filter-group">
        <label>Deal priority</label>
        <select id="f-priority">
          <option value="any">Any</option>
          <option value="ltv">High LTV</option>
          <option value="rate">Low rate</option>
        </select>
      </div>
    </div>

    <p class="result-count">${filtered.length} of ${LENDERS.length} lenders match</p>

    <div class="lender-list">
      ${filtered.map(l => `
        <a href="#/lender/${l.id}" class="lender-card tier-${l.tier}">
          <div class="lender-card-main">
            <p class="lender-name">${l.name}</p>
            <p class="lender-tagline">${l.tagline}</p>
          </div>
          <div class="lender-tags">
            ${tagHTML(ITIN_LABEL[l.itin])}
            ${tagHTML(RIDESHARE_LABEL[l.rideshare])}
          </div>
        </a>
      `).join('')}
    </div>
  `;
}

function bindFilterEvents() {
  ['itin', 'rideshare', 'ghost', 'priority'].forEach(key => {
    const el = document.getElementById(`f-${key}`);
    if (!el) return;
    el.value = filters[key];
    el.addEventListener('change', () => {
      filters[key] = el.value;
      document.getElementById('view').innerHTML = renderList();
      bindFilterEvents();
    });
  });
}

// ---------- RENDER: DETAIL ----------
function renderDetail(id) {
  const l = LENDERS.find(x => x.id === id);
  if (!l) return `<p>Lender not found.</p><a class="back-link" href="#/">&larr; Back to roster</a>`;

  return `
    <a class="back-link" href="#/">&larr; Back to roster</a>
    <div class="detail-header">
      <h1 class="detail-title">${l.name}</h1>
      <span class="tier-badge">${TIER_LABEL[l.tier]}</span>
    </div>
    <p class="detail-tagline">${l.tagline}</p>

    <div class="spec-grid">
      <div class="spec-cell"><div class="spec-label">Max LTV</div><div class="spec-value">${l.ltv}</div></div>
      <div class="spec-cell"><div class="spec-label">Amount financed</div><div class="spec-value">${l.amountFinanced}</div></div>
      <div class="spec-cell"><div class="spec-label">Term</div><div class="spec-value">${l.term}</div></div>
      <div class="spec-cell"><div class="spec-label">Minimum income</div><div class="spec-value">${l.minIncome}</div></div>
      <div class="spec-cell"><div class="spec-label">Fees</div><div class="spec-value">${l.fees}</div></div>
      <div class="spec-cell"><div class="spec-label">ITIN</div><div class="spec-value">${ITIN_LABEL[l.itin].text}</div></div>
      <div class="spec-cell"><div class="spec-label">Rideshare / gig</div><div class="spec-value">${RIDESHARE_LABEL[l.rideshare].text}</div></div>
      <div class="spec-cell"><div class="spec-label">Ghost credit</div><div class="spec-value">${l.ghostCredit ? 'Yes' : 'Not confirmed'}</div></div>
    </div>

    <h2 class="section-heading">Operational notes</h2>
    <ul class="notes-list">
      ${l.notes.map(n => `<li>${n}</li>`).join('')}
    </ul>

    <h2 class="section-heading">Addresses</h2>
    <div class="address-grid">
      <div class="address-card">
        <div class="spec-label">Lienholder</div>
        <div class="addr-text">${l.addresses.lienholder}</div>
      </div>
      <div class="address-card">
        <div class="spec-label">Insurance</div>
        <div class="addr-text">${l.addresses.insurance}</div>
      </div>
    </div>

    <h2 class="section-heading">Contact</h2>
    <p class="contact-line">${l.contact}</p>
  `;
}

// ---------- RENDER: GLOSSARY ----------
function renderGlossary() {
  return `
    <h1 class="page-title">Glossary</h1>
    <p class="page-sub">Key terms used in financing analysis.</p>
    <div class="glossary-list">
      ${GLOSSARY.map(g => `
        <div class="glossary-item">
          <div class="glossary-term">${g.term}</div>
          <div class="glossary-full">${g.full}</div>
          <div class="glossary-def">${g.def}</div>
        </div>
      `).join('')}
    </div>
  `;
}

// ---------- MAIN RENDER ----------
function render() {
  if (sessionStorage.getItem('deasa-unlocked') !== '1') return;
  const route = currentRoute();
  const view = document.getElementById('view');

  document.querySelectorAll('.nav-link').forEach(a => a.classList.remove('active'));

  if (route.name === 'lender') {
    view.innerHTML = renderDetail(route.id);
  } else if (route.name === 'glossary') {
    view.innerHTML = renderGlossary();
    document.querySelector('[data-route="/glossary"]').classList.add('active');
  } else {
    view.innerHTML = renderList();
    document.querySelector('[data-route="/"]').classList.add('active');
    bindFilterEvents();
  }
  window.scrollTo(0, 0);
}
