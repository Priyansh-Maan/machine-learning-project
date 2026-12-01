// NutriScan AI – history page (DEMO data)

document.addEventListener('DOMContentLoaded', () => {
  const list = document.getElementById('hist-list');
  const search = document.getElementById('hist-search');
  const select = document.getElementById('hist-cat');

  const cats = [...new Set(DEMO_PRODUCTS.map(p => p.category))];
  select.innerHTML = '<option value="">All categories</option>' +
    cats.map(c => `<option value="${c}">${c}</option>`).join('');

  function render() {
    const q = search.value.trim().toLowerCase();
    const cat = select.value;
    const items = DEMO_PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(q) && (!cat || p.category === cat));

    list.innerHTML = items.length ? items.map(p => `
      <div class="card hist-row">
        <div class="hist-thumb"><img src="${p.img}" alt=""></div>
        <div><div class="name">${p.name}</div><div class="sub">${p.brand}</div></div>
        <div class="muted small">${p.date}</div>
        <div><span class="accent">${p.kcal}</span> <span class="muted small">kcal</span></div>
        <div class="muted small">${p.category}</div>
        <a class="btn btn-ghost btn-sm" href="${window.NUTRISCAN.analysisUrl}?id=${p.id}">View report</a>
      </div>`).join('')
      : '<p class="empty">No products match your filters.</p>';
  }

  search.addEventListener('input', render);
  select.addEventListener('change', render);
  render();
});