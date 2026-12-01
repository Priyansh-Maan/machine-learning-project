// NutriScan AI – analysis page (DEMO data from data.js)

document.addEventListener('DOMContentLoaded', () => {
  const id = Number(new URLSearchParams(location.search).get('id')) || 1;
  const p = DEMO_PRODUCTS.find(x => x.id === id) || DEMO_PRODUCTS[0];

  // Header
  document.getElementById('p-img').innerHTML = `<img src="${p.img}" alt="${p.name}">`;
  document.getElementById('p-name').textContent = p.name;
  document.getElementById('p-brand').textContent = p.brand + ' (sample)';
  document.title = p.name + ' – NutriScan AI';

  const facts = [
    ['Barcode', p.barcode], ['Category (demo label)', p.category],
    ['Serving size', p.serving + ' g'], ['Price', '₹' + p.price]
  ];
  document.getElementById('facts').innerHTML = facts.map(f =>
    `<div class="fact"><div class="k">${f[0]}</div><div class="v">${f[1]}</div></div>`).join('');

  // Nutrient cards with progress bars (warn = has a project threshold and exceeds it)
  const nutrients = [
    { name: 'Calories',        key: 'kcal',        unit: 'kcal', max: 600 },
    { name: 'Protein',         key: 'protein',     unit: 'g',    max: 30 },
    { name: 'Carbohydrates',   key: 'carbs',       unit: 'g',    max: 100 },
    { name: 'Total fat',       key: 'fat',         unit: 'g',    max: 50 },
    { name: 'Saturated fat',   key: 'satFat',      unit: 'g',    max: 15, limit: THRESHOLDS.satFat },
    { name: 'Trans fat',       key: 'transFat',    unit: 'g',    max: 2 },
    { name: 'Sugar',           key: 'sugar',       unit: 'g',    max: 40, limit: THRESHOLDS.sugar },
    { name: 'Sodium',          key: 'sodium',      unit: 'mg',   max: 1000, limit: THRESHOLDS.sodium },
    { name: 'Dietary fibre',   key: 'fibre',       unit: 'g',    max: 15 },
    { name: 'Cholesterol',     key: 'cholesterol', unit: 'mg',   max: 100 },
    { name: 'Calcium',         key: 'calcium',     unit: 'mg',   max: 300 },
    { name: 'Iron',            key: 'iron',        unit: 'mg',   max: 10 }
  ];
  document.getElementById('nutrients').innerHTML = nutrients.map(n => {
    const v = p[n.key];
    const warn = n.limit !== undefined && v > n.limit ? ' warn' : '';
    const width = Math.min(100, (v / n.max) * 100).toFixed(0);
    return `<div class="card metric">
      <div class="metric-head"><span class="name">${n.name}</span><span class="unit">${v} ${n.unit}</span></div>
      <div class="bar${warn}"><span data-width="${width}"></span></div>
    </div>`;
  }).join('');

  // Macro donut: share of carbohydrate, protein and fat grams
  const total = p.carbs + p.protein + p.fat || 1;
  const c = (p.carbs / total) * 100, pr = (p.protein / total) * 100;
  document.getElementById('donut').style.background =
    `conic-gradient(#f28c18 0 ${c}%, #8f9d8a ${c}% ${c + pr}%, #f3efe2 ${c + pr}% 100%)`;
  document.getElementById('legend').innerHTML = [
    ['#f28c18', 'Carbohydrates', p.carbs], ['#8f9d8a', 'Protein', p.protein], ['#f3efe2', 'Total fat', p.fat]
  ].map(l => `<li><i style="background:${l[0]}"></i>${l[1]}: ${l[2]} g (${((l[2] / total) * 100).toFixed(0)}%)`).join('');

  // Screening flags
  const flags = getFlags(p);
  document.getElementById('flags').innerHTML = flags.length
    ? flags.map(f => `<div class="flag-item"><span class="badge flag">&#9873; ${f.label}</span><span class="muted small">${f.rule}</span></div>`).join('')
    : '<div class="flag-item"><span class="badge ok">No project flags triggered</span></div>';
});