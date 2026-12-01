// NutriScan AI – calls the Decision Tree model on the server and renders its prediction

const FIELD_LABELS = {
  serving: 'serving size', price: 'price', kcal: 'calories', carbs: 'carbohydrates',
  protein: 'protein', fat: 'total fat', satFat: 'saturated fat', transFat: 'trans fat',
  sugar: 'sugar', sodium: 'sodium', fibre: 'dietary fibre', cholesterol: 'cholesterol',
  calcium: 'calcium', iron: 'iron'
};
const MODEL_FIELDS = Object.keys(FIELD_LABELS);

// Escapes text before it goes into innerHTML (product data can come from Open Food Facts)
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function getCookie(name) {
  const match = document.cookie.split('; ').find(row => row.startsWith(name + '='));
  return match ? decodeURIComponent(match.split('=')[1]) : '';
}

// Sends the 14 values (null = not known) and resolves with the model's answer
async function predictCategory(values) {
  const body = {};
  MODEL_FIELDS.forEach(f => {
    const v = values[f];
    body[f] = (v === undefined || v === null || Number.isNaN(v)) ? null : v;
  });

  const response = await fetch(window.NUTRISCAN.predictUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCookie('csrftoken') },
    credentials: 'same-origin',
    body: JSON.stringify(body)
  });

  let data = null;
  try { data = await response.json(); } catch (e) { /* not JSON */ }
  if (!response.ok) {
    const errors = (data && data.errors) || {};
    const err = new Error(errors.__all__ || 'Prediction failed (' + response.status + ')');
    err.fieldErrors = errors;
    throw err;
  }
  return data;
}

function renderPredictionLoading(box) {
  box.innerHTML = `
    <div class="prediction">
      <h3>Predicting category&hellip;</h3>
      <p class="muted small">Running the Decision Tree model on these values.</p>
    </div>`;
}

function renderPredictionError(box, err) {
  box.innerHTML = `
    <div class="pending">
      <h3>Category prediction unavailable</h3>
      <p class="muted small">${esc(err.message || 'Something went wrong.')}</p>
    </div>`;
}

function renderPrediction(box, result) {
  const pct = p => Math.round(p * 100) + '%';
  const alts = result.alternatives.length
    ? `<p class="muted small" style="margin-top:10px">Other possibilities: ${result.alternatives
        .map(a => `${esc(a.label)} (${pct(a.probability)})`).join(', ')}</p>`
    : '';
  const missing = result.missing.length
    ? `<p class="note">Not available, so the model treated ${result.missing.length === 1 ? 'it' : 'them'} as missing: ${result.missing
        .map(f => esc(FIELD_LABELS[f] || f)).join(', ')}. Fewer known values make the prediction less reliable.</p>`
    : '';

  box.innerHTML = `
    <div class="prediction" data-category="${esc(result.category)}">
      <span class="muted small">Predicted category</span>
      <div class="pred-row">
        <h2 class="pred-label">${esc(result.label)}</h2>
        <span class="badge ok">${pct(result.probability)} match</span>
      </div>
      <div class="bar"><span data-width="${Math.round(result.probability * 100)}"></span></div>
      ${alts}
      ${missing}
      <p class="note">Predicted by a Decision Tree trained on 852 Indian packaged foods (about 67% test accuracy). "Match" is the share of similar training products in that category, not a guarantee.</p>
    </div>`;

  // Animate the bar (main.js only animates bars present at page load)
  requestAnimationFrame(() => setTimeout(() => {
    box.querySelectorAll('.bar > span[data-width]').forEach(s => { s.style.width = s.dataset.width + '%'; });
  }, 50));
}
