// NutriScan AI – dashboard logic (uses DEMO data from data.js)

document.addEventListener('DOMContentLoaded', () => {

  // 1. Stat tiles
  document.getElementById('stat-scanned').textContent = DEMO_STATS.scanned;
  document.getElementById('stat-flagged').textContent = DEMO_STATS.flagged;
  document.getElementById('stat-manual').textContent  = DEMO_STATS.manual;

  // 2. Recently scanned strip (with live search filter)
  const list = document.getElementById('recent-list');

  function renderRecent(items) {
    if (items.length === 0) {
      list.innerHTML = '<p class="empty">No products match your search.</p>';
      return;
    }
    list.innerHTML = items.map(p => `
      <a class="card" href="${window.NUTRISCAN.analysisUrl}?id=${p.id}">
        <div class="thumb"><img src="${p.img}" alt=""></div>
        <h3>${p.name}</h3>
        <div class="meta">${p.date}</div>
        <div class="kcal">${p.kcal} kcal</div>
      </a>
    `).join('');
  }
  renderRecent(DEMO_PRODUCTS.slice(0, 6));

  document.getElementById('search').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    renderRecent(DEMO_PRODUCTS.filter(p => p.name.toLowerCase().includes(q)).slice(0, 6));
  });

  // 3. Nutrition overview: average of the recent scans
  const avg = key => DEMO_PRODUCTS.reduce((sum, p) => sum + p[key], 0) / DEMO_PRODUCTS.length;

  const metrics = [
    { name: 'Calories',      value: avg('kcal'),    unit: 'kcal', max: 600 },
    { name: 'Protein',       value: avg('protein'), unit: 'g',    max: 30  },
    { name: 'Carbohydrates', value: avg('carbs'),   unit: 'g',    max: 100 },
    { name: 'Total fat',     value: avg('fat'),     unit: 'g',    max: 40  }
  ];

  document.getElementById('overview').innerHTML = metrics.map(m => `
    <div class="metric">
      <div class="metric-head">
        <span class="name">${m.name}</span>
        <span class="unit">${m.value.toFixed(0)} ${m.unit}</span>
      </div>
      <div class="bar"><span data-width="${Math.min(100, (m.value / m.max) * 100).toFixed(0)}"></span></div>
    </div>
  `).join('');

});