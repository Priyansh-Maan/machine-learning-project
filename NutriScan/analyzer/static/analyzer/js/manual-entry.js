// NutriScan AI – manual entry: screening flags plus a category prediction from the model

document.addEventListener('DOMContentLoaded', () => {

  // The 14 features the Decision Tree model expects
  const FIELDS = [
    { id: 'serving',     label: 'Serving size',    unit: 'g',    group: 'Basics', min: 1 },
    { id: 'price',       label: 'Price',           unit: 'INR',  group: 'Basics' },
    { id: 'kcal',        label: 'Calories',        unit: 'kcal', group: 'Energy & macros' },
    { id: 'carbs',       label: 'Carbohydrates',   unit: 'g',    group: 'Energy & macros' },
    { id: 'protein',     label: 'Protein',         unit: 'g',    group: 'Energy & macros' },
    { id: 'sugar',       label: 'Sugar',           unit: 'g',    group: 'Energy & macros' },
    { id: 'fibre',       label: 'Dietary fibre',   unit: 'g',    group: 'Energy & macros' },
    { id: 'fat',         label: 'Total fat',       unit: 'g',    group: 'Fats' },
    { id: 'satFat',      label: 'Saturated fat',   unit: 'g',    group: 'Fats' },
    { id: 'transFat',    label: 'Trans fat',       unit: 'g',    group: 'Fats' },
    { id: 'cholesterol', label: 'Cholesterol',     unit: 'mg',   group: 'Fats' },
    { id: 'sodium',      label: 'Sodium',          unit: 'mg',   group: 'Minerals' },
    { id: 'calcium',     label: 'Calcium',         unit: 'mg',   group: 'Minerals' },
    { id: 'iron',        label: 'Iron',            unit: 'mg',   group: 'Minerals' }
  ];

  const form = document.getElementById('entry-form');
  const groups = [...new Set(FIELDS.map(f => f.group))];

  form.querySelector('#fields').innerHTML = groups.map(g => `
    <div class="form-group">
      <h3>${g}</h3>
      <div class="form-grid">
        ${FIELDS.filter(f => f.group === g).map(f => `
          <div class="field">
            <label for="f-${f.id}">${f.label}</label>
            <div class="input-unit">
              <input class="input" id="f-${f.id}" type="number" inputmode="decimal" step="any" min="${f.min || 0}" placeholder="0">
              <span class="unit-tag">${f.unit}</span>
            </div>
            <div class="err" id="e-${f.id}" role="alert"></div>
          </div>`).join('')}
      </div>
    </div>`).join('');

  const result = document.getElementById('result');

  function validate() {
    let ok = true, values = {};
    FIELDS.forEach(f => {
      const el = document.getElementById('f-' + f.id);
      const err = document.getElementById('e-' + f.id);
      const raw = el.value.trim();
      const num = Number(raw);
      let msg = '';
      if (raw === '') msg = 'Required';
      else if (isNaN(num) || num < (f.min || 0)) msg = f.min ? 'Must be at least ' + f.min : 'Must be 0 or more';
      el.classList.toggle('invalid', !!msg);
      err.textContent = msg;
      if (msg) ok = false; else values[f.id] = num;
    });
    return ok ? values : null;
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = validate();
    if (!v) { result.hidden = true; return; }

    const flags = getFlags(v);
    result.innerHTML = `
      <h2>Your nutrition summary</h2>
      <p class="muted small" style="margin:4px 0 14px">${v.kcal} kcal per ${v.serving} g serving</p>
      <div class="flag-list">
        ${flags.length
          ? flags.map(f => `<div class="flag-item"><span class="badge flag">&#9873; ${f.label}</span><span class="muted small">${f.rule}</span></div>`).join('')
          : '<div class="flag-item"><span class="badge ok">No project flags triggered</span></div>'}
      </div>
      <p class="note">Screening flags use project-defined thresholds, not medical guidelines.</p>
      <div id="prediction" style="margin-top:16px" aria-live="polite"></div>`;
    result.hidden = false;
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });

    const box = document.getElementById('prediction');
    const submitBtn = form.querySelector('button[type="submit"]');
    renderPredictionLoading(box);
    submitBtn.disabled = true;
    predictCategory(v)
      .then(r => renderPrediction(box, r))
      .catch(err => {
        // Show server-side field errors next to the matching inputs
        Object.entries(err.fieldErrors || {}).forEach(([field, msg]) => {
          const el = document.getElementById('f-' + field);
          const e = document.getElementById('e-' + field);
          if (el && e) { el.classList.add('invalid'); e.textContent = msg; }
        });
        renderPredictionError(box, err);
      })
      .finally(() => { submitBtn.disabled = false; });
  });

  form.addEventListener('reset', () => {
    result.hidden = true;
    setTimeout(() => FIELDS.forEach(f => {
      document.getElementById('f-' + f.id).classList.remove('invalid');
      document.getElementById('e-' + f.id).textContent = '';
    }), 0);
  });

  // Convenience: fill with demo values
  document.getElementById('fill-sample').addEventListener('click', () => {
    const p = DEMO_PRODUCTS[1];
    FIELDS.forEach(f => { document.getElementById('f-' + f.id).value = p[f.id]; });
  });
});