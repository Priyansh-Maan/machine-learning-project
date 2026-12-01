// NutriScan AI – scanner page
// Live barcode scanning (ZXing) + real product lookup (Open Food Facts)

document.addEventListener('DOMContentLoaded', () => {
  const states = ['idle', 'camera', 'loading', 'notfound', 'denied', 'found'];

  const video = document.getElementById('video');
  const frame = document.getElementById('frame');
  const note = document.getElementById('camera-note');
  const stopBtn = document.getElementById('stop-camera');

  const form = document.getElementById('manual-form');
  const input = document.getElementById('barcode-input');
  const errorBox = document.getElementById('barcode-error');

  const SAMPLE_BARCODE = '3017620422003';   // Nutella: a product known to be in Open Food Facts
  const STORAGE_KEY = 'nutriscan_live_product';
  const API_FIELDS = [
    'code', 'product_name', 'product_name_en', 'brands', 'quantity',
    'serving_quantity', 'categories', 'image_front_url', 'image_front_small_url', 'nutriments'
  ].join(',');

  let controls = null;   // ZXing scanner controls
  let session = 0;       // changes every time we start or stop, so old callbacks are ignored
  let handled = false;   // true once a barcode has been accepted

  // ---------- Screen states ----------
  function setState(name) {
    states.forEach(state => {
      const el = document.getElementById('state-' + state);
      if (el) el.hidden = state !== name;
    });
    frame.hidden = ['denied', 'notfound', 'found'].includes(name);
    note.hidden = name !== 'camera';
    stopBtn.hidden = name !== 'camera';
    document.querySelectorAll('.chip').forEach(chip => {
      chip.classList.toggle('active', chip.dataset.state === name);
    });
  }

  function showProblem(title, text) {
    const t = document.getElementById('denied-title');
    const d = document.getElementById('denied-text');
    if (t) t.textContent = title;
    if (d) d.textContent = text;
    setState('denied');
  }

  // ---------- Camera ----------
  function stopCamera() {
    if (controls) {
      try { controls.stop(); } catch (e) { /* already stopped */ }
      controls = null;
    }
    if (video.srcObject) {
      video.srcObject.getTracks().forEach(track => track.stop());
      video.srcObject = null;
    }
  }

  // Loads the barcode reader from a backup CDN if the first one failed
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error('Could not load ' + src));
      document.head.appendChild(s);
    });
  }

  async function ensureReader() {
    if (typeof ZXingBrowser !== 'undefined') return true;
    try {
      if (typeof ZXing === 'undefined') {
        await loadScript('https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js');
      }
      await loadScript('https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/umd/zxing-browser.min.js');
    } catch (e) {
      console.error(e);
    }
    return typeof ZXingBrowser !== 'undefined';
  }

  async function startCamera() {
    stopCamera();

    if (!(await ensureReader())) {
      showProblem('Scanner not loaded',
        'The barcode reader could not be loaded. Check your internet connection and refresh, or type the barcode instead.');
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showProblem('Camera unavailable',
        'This page cannot use the camera. Open it through localhost or https (for example with VS Code Live Server), or type the barcode instead.');
      return;
    }

    const mySession = ++session;
    handled = false;

    try {
      const reader = new ZXingBrowser.BrowserMultiFormatReader(undefined, {
        delayBetweenScanAttempts: 200
      });

      const ctrl = await reader.decodeFromConstraints(
        { video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } },
        video,
        (result, err, c) => {
          if (!result || handled || mySession !== session) return;
          const text = result.getText();
          if (!/^\d{8,14}$/.test(text)) return;   // ignore QR codes and other non-product codes
          handled = true;
          if (c) c.stop();
          lookup(text);
        }
      );

      // User may have pressed Stop (or a code was read) while the camera was starting
      if (mySession !== session) { ctrl.stop(); return; }
      controls = ctrl;
      setState('camera');

    } catch (err) {
      console.error('Camera error:', err);
      if (err && err.name === 'NotAllowedError') {
        showProblem('Camera unavailable', 'Camera access was blocked. Allow it from the lock icon in the address bar, then try again.');
      } else if (err && err.name === 'NotFoundError') {
        showProblem('Camera unavailable', 'No camera was found on this device. You can type the barcode instead.');
      } else if (err && err.name === 'NotReadableError') {
        showProblem('Camera unavailable', 'The camera is being used by another app. Close it (Zoom, Teams, Meet) and try again.');
      } else {
        showProblem('Camera unavailable',
          'The camera could not be started (' + ((err && err.name) || 'unknown error') + '). You can type the barcode instead.');
      }
    }
  }

  // ---------- Turning API data into our own format ----------
  const num = v => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : null;
  };
  const round1 = v => (v === null ? null : Math.round(v * 10) / 10);
  const toMg = v => (v === null ? null : v * 1000);   // Open Food Facts stores these minerals in grams

  function buildProduct(code, p) {
    const n = p.nutriments || {};
    const per100 = key => num(n[key + '_100g']);

    // Calories: use kcal if listed, otherwise convert from kJ
    let kcal = per100('energy-kcal');
    if (kcal === null) {
      const kj = per100('energy');
      if (kj !== null) kcal = kj / 4.184;
    }

    // Sodium: use sodium if listed, otherwise estimate from salt (salt = sodium x 2.5)
    let sodiumG = per100('sodium');
    if (sodiumG === null) {
      const salt = per100('salt');
      if (salt !== null) sodiumG = salt / 2.5;
    }

    const categories = p.categories ? p.categories.split(',').map(s => s.trim()).filter(Boolean) : [];

    return {
      source: 'openfoodfacts',
      barcode: p.code || code,
      name: p.product_name || p.product_name_en || 'Unnamed product',
      brand: p.brands ? p.brands.split(',')[0].trim() : 'Brand not listed',
      quantity: p.quantity || '',
      category: categories.length ? categories[categories.length - 1] : '',
      serving: num(p.serving_quantity),
      image: p.image_front_url || p.image_front_small_url || '',
      per: 100,   // every value below is per 100 g
      kcal: round1(kcal),
      protein: round1(per100('proteins')),
      carbs: round1(per100('carbohydrates')),
      fat: round1(per100('fat')),
      satFat: round1(per100('saturated-fat')),
      transFat: round1(per100('trans-fat')),
      sugar: round1(per100('sugars')),
      sodium: round1(toMg(sodiumG)),
      fibre: round1(per100('fiber')),
      cholesterol: round1(toMg(per100('cholesterol'))),
      calcium: round1(toMg(per100('calcium'))),
      iron: round1(toMg(per100('iron'))),
      scannedAt: new Date().toISOString()
    };
  }

  const show = (v, unit) => (v === null ? 'not listed' : v + ' ' + unit);

  // ---------- Product lookup (Open Food Facts) ----------
  async function lookup(code) {
    session++;            // cancels any camera callbacks still waiting
    stopCamera();
    setState('loading');

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);

    try {
      const url = 'https://world.openfoodfacts.org/api/v2/product/' +
        encodeURIComponent(code) + '.json?fields=' + API_FIELDS;

      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);

      if (response.status === 404) { setState('notfound'); return; }
      if (!response.ok) throw new Error('API request failed: ' + response.status);

      const data = await response.json();
      if (data.status !== 1 || !data.product) { setState('notfound'); return; }

      const product = buildProduct(code, data.product);

      try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(product)); }
      catch (e) { console.warn('Could not save the product for the report page', e); }

      // Fill the "found" screen
      document.getElementById('found-title').textContent = product.name;
      const hasNutrition = [product.kcal, product.protein, product.carbs, product.fat].some(v => v !== null);
      document.getElementById('found-text').textContent = hasNutrition
        ? product.brand + (product.quantity ? ' (' + product.quantity + ')' : '') +
          '. Per 100 g: ' + show(product.kcal, 'kcal') + ', protein ' + show(product.protein, 'g') +
          ', carbs ' + show(product.carbs, 'g') + ', fat ' + show(product.fat, 'g') + '.'
        : product.brand + '. This product has no nutrition values in the database. Open the report to see what is listed, or enter the values manually.';

      setState('found');

    } catch (err) {
      clearTimeout(timer);
      console.error('Open Food Facts lookup error:', err);
      showProblem(
        err.name === 'AbortError' ? 'Lookup timed out' : 'Could not reach the database',
        err.name === 'AbortError'
          ? 'The product database took too long to answer. Try again in a moment.'
          : 'Check your internet connection and try again, or enter the nutrition values manually.'
      );
    }
  }

  // ---------- Manual barcode entry ----------
  form.addEventListener('submit', event => {
    event.preventDefault();
    const code = input.value.trim();
    if (!/^\d{8,13}$/.test(code)) {
      errorBox.textContent = 'Enter 8 to 13 digits, numbers only.';
      return;
    }
    errorBox.textContent = '';
    lookup(code);
  });

  input.addEventListener('input', () => { errorBox.textContent = ''; });

  // ---------- Buttons ----------
  document.getElementById('start-camera').addEventListener('click', startCamera);

  stopBtn.addEventListener('click', () => {
    session++;
    stopCamera();
    setState('idle');
  });

  document.querySelectorAll('[data-retry]').forEach(button => {
    button.addEventListener('click', () => {
      session++;
      stopCamera();
      setState('idle');
    });
  });

  document.getElementById('use-demo').addEventListener('click', () => {
    input.value = SAMPLE_BARCODE;
    errorBox.textContent = '';
  });

  // Screen-state preview chips
  document.querySelectorAll('.chip[data-state]').forEach(chip => {
    chip.addEventListener('click', () => {
      session++;
      stopCamera();
      setState(chip.dataset.state);
    });
  });

  window.addEventListener('beforeunload', stopCamera);

  setState('idle');
});