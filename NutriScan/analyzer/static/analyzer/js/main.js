// NutriScan AI – shared JavaScript

document.addEventListener('DOMContentLoaded', () => {

  // 1. Draw barcode stripes inside every .barcode element
  document.querySelectorAll('.barcode').forEach(box => {
    for (let i = 0; i < 38; i++) {
      box.appendChild(document.createElement('i'));
    }
  });

  // 2. Animate progress bars: each bar reads its target from data-width
  setTimeout(() => {
    document.querySelectorAll('.bar > span[data-width]').forEach(fill => {
      fill.style.width = fill.dataset.width + '%';
    });
  }, 300);

  // 3. Footer year
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

});
