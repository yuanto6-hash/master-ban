const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxql0hp7iD28_ntx_SNUuTY7uwhZWKrHTrz5G_RHKeiEkdbM0aYgMg0aqn1CddZkm6c/exec';

let allTires = [];

function formatRupiah(angka) {
  return 'Rp ' + Number(angka).toLocaleString('id-ID');
}

function extractTireSize(partName) {
  const match = partName.match(/\b\d{3}\/\d{2}\s*R\d{2}\b/i);
  return match ? match[0].toUpperCase() : '-';
}

function extractBrand(partName) {
  const upper = partName.toUpperCase();
  const brands = ['BRIDGESTONE', 'DUNLOP', 'GT RADIAL', 'HANKOOK', 'MICHELIN', 'YOKOHAMA', 'GOODYEAR', 'CONTINENTAL', 'PIRELLI', 'ACHILLES', 'ACCELERA', 'FORCEUM', 'MAXXIS', 'TOYO'];
  for (const b of brands) {
    if (upper.startsWith(b)) return b;
  }
  return null;
}

async function loadData() {
  const badge = document.getElementById('statusBadge');
  badge.textContent = "⏳ Memuat data...";

  if (SCRIPT_URL === "MASUKKAN_URL_APPS_SCRIPT_DISINI" || !SCRIPT_URL) {
    badge.textContent = "⚠️ URL Script belum diisi";
    return;
  }

  try {
    const response = await fetch(SCRIPT_URL);
    const data = await response.json();
    if (data.error) throw new Error(data.error);

    allTires = data;
    badge.textContent = `✅ ${allTires.length} Item Terhubung`;
    filterTires();
  } catch (err) {
    badge.textContent = "❌ Gagal memuat";
    alert("Gagal mengambil data: " + err.message);
  }
}

function filterTires() {
  const input = document.getElementById('searchInput');
  const clearBtn = document.getElementById('clearBtn');
  const initialState = document.getElementById('initialState');
  const emptyState = document.getElementById('emptyState');
  const infoBar = document.getElementById('infoBar');
  const tableWrapper = document.getElementById('tableWrapper');
  const container = document.getElementById('resultsContainer');

  const query = input.value.trim().toLowerCase();
  clearBtn.style.display = query.length > 0 ? 'block' : 'none';

  // Jika kotak pencarian kosong, biarkan layar tetap bersih
  if (!query) {
    container.innerHTML = '';
    tableWrapper.style.display = 'none';
    infoBar.style.display = 'none';
    emptyState.style.display = 'none';
    initialState.style.display = 'block';
    return;
  }

  initialState.style.display = 'none';

  const keywords = query.split(/\s+/);
  const filtered = allTires.filter(item => {
    const text = `${item.pno} ${item.partName}`.toLowerCase();
    return keywords.every(kw => text.includes(kw));
  });

  renderTires(filtered);
}

function renderTires(list) {
  const container = document.getElementById('resultsContainer');
  const tableWrapper = document.getElementById('tableWrapper');
  const emptyState = document.getElementById('emptyState');
  const infoBar = document.getElementById('infoBar');
  const resultCount = document.getElementById('resultCount');

  if (list.length === 0) {
    container.innerHTML = '';
    tableWrapper.style.display = 'none';
    infoBar.style.display = 'none';
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';
  tableWrapper.style.display = 'block';
  infoBar.style.display = 'flex';
  resultCount.textContent = `✓ Ditemukan ${list.length} item ban yang sesuai`;

  container.innerHTML = list.map((item, index) => {
    const sizeBadge = extractTireSize(item.partName);
    const formattedPrice = formatRupiah(item.price);
    const brand = extractBrand(item.partName);
    
    let displayPartName = item.partName;
    if (brand) {
      displayPartName = `<span class="brand-tag">${brand}</span>` + item.partName.substring(brand.length).trim();
    }

    return `
      <tr>
        <td class="td-no">${index + 1}</td>
        <td><span class="pno-badge">${item.pno}</span></td>
        <td><span class="size-badge">${sizeBadge}</span></td>
        <td class="td-name">${displayPartName}</td>
        <td class="td-price"><span class="price-pill">${formattedPrice}</span></td>
      </tr>
    `;
  }).join('');
}

function clearSearch() {
  const input = document.getElementById('searchInput');
  input.value = '';
  filterTires();
  input.focus();
}

window.onload = loadData;
