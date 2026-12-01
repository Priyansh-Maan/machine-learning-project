// NutriScan AI – DEMO DATA ONLY (not real products, not model predictions)

const IMG = (window.NUTRISCAN && window.NUTRISCAN.imgBase) || "images/";   // folder that holds the product pictures

const DEMO_PRODUCTS = [
  { id: 1,  name: "Classic Tea Biscuits",   brand: "Sample Brand", category: "Biscuits",   img: IMG + "biscuits.png",  date: "28 Nov 2026", barcode: "8901234567890", serving: 25,  price: 10,
    kcal: 450, protein: 7,   carbs: 76, fat: 13, satFat: 6,   transFat: 0.1, sugar: 22, sodium: 380,  fibre: 2,   cholesterol: 0,  calcium: 40,  iron: 2 },
  { id: 2,  name: "Milk Chocolate Bar",     brand: "Sample Brand", category: "Chocolates", img: IMG + "chocolate.png", date: "27 Nov 2026", barcode: "8901234567891", serving: 40,  price: 80,
    kcal: 535, protein: 7,   carbs: 58, fat: 30, satFat: 18,  transFat: 0,   sugar: 55, sodium: 80,   fibre: 3,   cholesterol: 20, calcium: 190, iron: 2.5 },
  { id: 3,  name: "Chocolate Cake Slice",   brand: "Sample Brand", category: "Cakes",      img: IMG + "cake.png",      date: "26 Nov 2026", barcode: "8901234567892", serving: 80,  price: 60,
    kcal: 390, protein: 5,   carbs: 52, fat: 18, satFat: 8,   transFat: 0.2, sugar: 38, sodium: 290,  fibre: 3,   cholesterol: 45, calcium: 60,  iron: 2.8 },
  { id: 4,  name: "Full Cream Milk",        brand: "Sample Brand", category: "Dairy",      img: IMG + "dairy.png",     date: "25 Nov 2026", barcode: "8901234567893", serving: 200, price: 34,
    kcal: 62,  protein: 3.2, carbs: 4.8, fat: 3.5, satFat: 2.2, transFat: 0.1, sugar: 4.8, sodium: 45, fibre: 0,   cholesterol: 12, calcium: 120, iron: 0 },
  { id: 5,  name: "Swirl Ice Cream Cup",    brand: "Sample Brand", category: "Ice Cream",  img: IMG + "icecream.png",  date: "24 Nov 2026", barcode: "8901234567894", serving: 100, price: 120,
    kcal: 207, protein: 3.5, carbs: 24, fat: 11, satFat: 6.8, transFat: 0,   sugar: 21, sodium: 80,   fibre: 0.7, cholesterol: 44, calcium: 128, iron: 0.1 },
  { id: 6,  name: "Masala Instant Noodles", brand: "Sample Brand", category: "Noodles",    img: IMG + "noodles.png",   date: "23 Nov 2026", barcode: "8901234567895", serving: 70,  price: 45,
    kcal: 440, protein: 9,   carbs: 62, fat: 17, satFat: 8,   transFat: 0.1, sugar: 3,  sodium: 1350, fibre: 2.5, cholesterol: 0,  calcium: 40,  iron: 2.6 },
  { id: 7,  name: "Orange Juice Drink",     brand: "Sample Brand", category: "Beverages",  img: IMG + "juice.png",     date: "22 Nov 2026", barcode: "8901234567896", serving: 200, price: 30,
    kcal: 48,  protein: 0.5, carbs: 11, fat: 0,  satFat: 0,   transFat: 0,   sugar: 10, sodium: 12,   fibre: 0.2, cholesterol: 0,  calcium: 10,  iron: 0.2 },
  { id: 8,  name: "Tomato Ketchup",         brand: "Sample Brand", category: "Sauces",     img: IMG + "sauces.png",    date: "21 Nov 2026", barcode: "8901234567897", serving: 15,  price: 110,
    kcal: 110, protein: 1.2, carbs: 26, fat: 0.2, satFat: 0,  transFat: 0,   sugar: 22, sodium: 870,  fibre: 0.8, cholesterol: 0,  calcium: 10,  iron: 0.6 },
  { id: 9,  name: "Masala Potato Chips",    brand: "Sample Brand", category: "Snacks",     img: IMG + "snacks.png",    date: "20 Nov 2026", barcode: "8901234567898", serving: 30,  price: 20,
    kcal: 536, protein: 6,   carbs: 53, fat: 34, satFat: 12,  transFat: 0.1, sugar: 2,  sodium: 780,  fibre: 4,   cholesterol: 0,  calcium: 20,  iron: 1.8 },
  { id: 10, name: "Choco Hazelnut Spread",  brand: "Sample Brand", category: "Spreads",    img: IMG + "spreads.png",   date: "19 Nov 2026", barcode: "8901234567899", serving: 20,  price: 150,
    kcal: 540, protein: 6,   carbs: 58, fat: 31, satFat: 10,  transFat: 0,   sugar: 53, sodium: 45,   fibre: 3,   cholesterol: 0,  calcium: 90,  iron: 3 },
  { id: 11, name: "Assorted Sweets Box",    brand: "Sample Brand", category: "Sweets",     img: IMG + "sweets.png",    date: "18 Nov 2026", barcode: "8901234567900", serving: 40,  price: 220,
    kcal: 420, protein: 6,   carbs: 65, fat: 15, satFat: 8,   transFat: 0.1, sugar: 48, sodium: 60,   fibre: 1.5, cholesterol: 30, calcium: 120, iron: 1.5 },
  { id: 12, name: "Chocolate Cream Wafers", brand: "Sample Brand", category: "Wafers",     img: IMG + "wafers.png",    date: "17 Nov 2026", barcode: "8901234567901", serving: 40,  price: 20,
    kcal: 520, protein: 6,   carbs: 65, fat: 26, satFat: 14,  transFat: 0.1, sugar: 35, sodium: 130,  fibre: 2,   cholesterol: 0,  calcium: 50,  iron: 2 },
  { id: 13, name: "Belgian Style Waffles",  brand: "Sample Brand", category: "Waffles",    img: IMG + "waffles.png",   date: "16 Nov 2026", barcode: "8901234567902", serving: 75,  price: 90,
    kcal: 330, protein: 6,   carbs: 45, fat: 14, satFat: 7,   transFat: 0.1, sugar: 18, sodium: 330,  fibre: 1.5, cholesterol: 50, calcium: 80,  iron: 1.5 }
];

const DEMO_STATS = { scanned: 24, flagged: 9, manual: 5 };

// Project-defined screening thresholds (NOT medical guidelines)
const THRESHOLDS = { sugar: 15, sodium: 600, satFat: 5 };

// Returns the screening flags a product triggers
function getFlags(p) {
  const flags = [];
  if (p.sugar  > THRESHOLDS.sugar)  flags.push({ label: "High sugar",         rule: "Above project threshold (more than 15 g)" });
  if (p.sodium > THRESHOLDS.sodium) flags.push({ label: "High sodium",        rule: "Above project threshold (more than 600 mg)" });
  if (p.satFat > THRESHOLDS.satFat) flags.push({ label: "High saturated fat", rule: "Above project threshold (more than 5 g)" });
  return flags;
}