// NutriScan AI – analysis page
// ?live=1 shows the product last found by the scanner (per 100 g, from Open Food Facts);
// ?id=N shows a demo product from data.js. Both are sent to the model for a category prediction.

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(location.search);
  const live = params.get('live') === '1';
  const predictionBox = document.getElementById('prediction');

  let p = null;
  if (live) {
    try { p = JSON.parse(sessionStorage.getItem('nutriscan_live_product')); } catch (e) { p = null; }
    if (!p || typeof p !== 'object') {
      document.getElementById('data-badge').hidden = true;
      document.getElementById('p-name').textContent = 'No scanned product';
      document.getElementById('p-brand').textContent = 'Scan a barcode first, then open its report.';
      document.querySelectorAll('[data-needs-product]').forEach(el => { el.hidden = true; });
      return;
    }
  } else {
    const id = Number(params.get('id')) || 1;
    p = DEMO_PRODUCTS.find(x => x.id === id) || DEMO_PRODUCTS[0];
  }

  const val = v => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  const show = (v, unit) => (val(v) === null ? 'not listed' : v + ' ' + unit);

  // Header
  const badge = document.getElementById('data-badge');
  if (live) {
    badge.textContent = 'OPEN FOOD FACTS';
    badge.classList.remove('demo');
  }
  const imgSrc = live ? (/^https:\/\//.test(p.image || '') ? p.image : '') : p.img;
  document.getElementById('p-img').innerHTML = imgSrc ? `<img src="${esc(imgSrc)}" alt="${esc(p.name)}">` : '';
  document.getElementById('p-name').textContent = p.name;
  document.getElementById('p-brand').textContent = live ? p.brand : p.brand + ' (sample)';
  document.title = p.name + ' – NutriScan AI';

  const facts = live
    ? [['Barcode', p.barcode], ['Database category', p.category || 'not listed'],
       ['Pack size', p.quantity || 'not listed'], ['Values shown', 'per 100 g']]
    : [['Barcode', p.barcode], ['Category (demo label)', p.category],
       ['Serving size', p.serving + ' g'], ['Price', '₹' + p.price]];
  document.getElementById('facts').innerHTML = facts.map(f =>
    `<div class="fact"><div class="k">${esc(f[0])}</div><div class="v">${esc(f[1])}</div></div>`).join('');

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
    const v = val(p[n.key]);
    const warn = n.limit !== undefined && v !== null && v > n.limit ? ' warn' : '';
    const width = v === null ? 0 : Math.min(100, (v / n.max) * 100).toFixed(0);
    return `<div class="card metric">
      <div class="metric-head"><span class="name">${n.name}</span><span class="unit">${esc(show(v, n.unit))}</span></div>
      <div class="bar${warn}"><span data-width="${width}"></span></div>
    </div>`;
  }).join('');

  // Macro donut: share of carbohydrate, protein and fat grams
  const carbs = val(p.carbs) || 0, protein = val(p.protein) || 0, fat = val(p.fat) || 0;
  const total = carbs + protein + fat || 1;
  const c = (carbs / total) * 100, pr = (protein / total) * 100;
  document.getElementById('donut').style.background =
    `conic-gradient(#f28c18 0 ${c}%, #8f9d8a ${c}% ${c + pr}%, #f3efe2 ${c + pr}% 100%)`;
  document.getElementById('legend').innerHTML = [
    ['#f28c18', 'Carbohydrates', p.carbs], ['#8f9d8a', 'Protein', p.protein], ['#f3efe2', 'Total fat', p.fat]
  ].map(l => val(l[2]) === null
    ? `<li><i style="background:${l[0]}"></i>${l[1]}: not listed`
    : `<li><i style="background:${l[0]}"></i>${l[1]}: ${l[2]} g (${((l[2] / total) * 100).toFixed(0)}%)`).join('');

  // Screening flags (only for values that are known)
  const flags = getFlags({ sugar: val(p.sugar), sodium: val(p.sodium), satFat: val(p.satFat) });
  document.getElementById('flags').innerHTML = flags.length
    ? flags.map(f => `<div class="flag-item"><span class="badge flag">&#9873; ${f.label}</span><span class="muted small">${f.rule}</span></div>`).join('')
    : '<div class="flag-item"><span class="badge ok">No project flags triggered</span></div>';

  // Category prediction. Scanned values are per 100 g, so the serving size is 100 g;
  // Open Food Facts has no price, so the model treats it as missing.
  const values = {};
  MODEL_FIELDS.forEach(f => { values[f] = val(p[f]); });
  if (live) { values.serving = 100; values.price = null; }

  renderPredictionLoading(predictionBox);
  predictCategory(values)
    .then(result => renderPrediction(predictionBox, result))
    .catch(err => renderPredictionError(predictionBox, err));
});
