const dataPetani = [
  {
    idPetani: "GM-001",
    namaPetani: "Asep Suryana",
    alamat: "Kp. Giri Mekar RT 01/RW 02",
    luasLahan: 1.5,
    panenKg: 850,
    periodePanen: "2026-Q2"
  },
  {
    idPetani: "GM-002",
    namaPetani: "Dedi Kurniawan",
    alamat: "Kp. Babakan Kopi RT 03/RW 04",
    luasLahan: 2.2,
    panenKg: 1240,
    periodePanen: "2026-Q2"
  },
  {
    idPetani: "GM-003",
    namaPetani: "Siti Aminah",
    alamat: "Kp. Pasir Luhur RT 02/RW 06",
    luasLahan: 1.1,
    panenKg: 620,
    periodePanen: "2026-Q2"
  }
];

const formPetani = document.getElementById("form-petani");
const inputNama = document.getElementById("nama-petani");
const inputId = document.getElementById("id-petani");
const inputAlamat = document.getElementById("alamat-petani");
const inputLuas = document.getElementById("luas-lahan");
const inputCariNama = document.getElementById("cari-nama");
const btnResetCari = document.getElementById("btn-reset-cari");
const tbodyPetani = document.getElementById("tbody-petani");
const tbodyPanen = document.getElementById("tbody-panen");
const notifBox = document.getElementById("notifikasi");

let chartLuasLahan = null;
let chartDataPanen = null;

function tampilkanPesan(pesan, tipe = "success") {
  notifBox.textContent = pesan;
  notifBox.className = `alert ${tipe}`;
}

function sembunyikanPesan() {
  notifBox.textContent = "";
  notifBox.className = "alert hidden";
}

function renderTabelPetani(daftar = dataPetani) {
  tbodyPetani.innerHTML = "";

  if (daftar.length === 0) {
    tbodyPetani.innerHTML = `
      <tr>
        <td colspan="5" style="text-align:center; color:#5d534e;">
          Data petani tidak ditemukan.
        </td>
      </tr>
    `;
    return;
  }

  daftar.forEach((item, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHTML(item.idPetani)}</td>
      <td>${escapeHTML(item.namaPetani)}</td>
      <td>${escapeHTML(item.alamat)}</td>
      <td>${Number(item.luasLahan).toFixed(2)} ha</td>
    `;
    tbodyPetani.appendChild(tr);
  });
}

function renderTabelPanen() {
  tbodyPanen.innerHTML = "";

  dataPetani.forEach((item, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHTML(item.idPetani)}</td>
      <td>${escapeHTML(item.namaPetani)}</td>
      <td>${escapeHTML(item.periodePanen || "2026-Q2")}</td>
      <td>${Number(item.panenKg || 0).toLocaleString("id-ID")} kg</td>
    `;
    tbodyPanen.appendChild(tr);
  });
}

function updateRingkasan() {
  const totalPetaniEl = document.getElementById("total-petani");
  const totalLuasEl = document.getElementById("total-luas");
  const totalPanenEl = document.getElementById("total-panen");

  const totalLuas = dataPetani.reduce((acc, p) => acc + Number(p.luasLahan || 0), 0);
  const totalPanen = dataPetani.reduce((acc, p) => acc + Number(p.panenKg || 0), 0);

  totalPetaniEl.textContent = dataPetani.length;
  totalLuasEl.textContent = `${totalLuas.toFixed(2)} ha`;
  totalPanenEl.textContent = `${totalPanen.toLocaleString("id-ID")} kg`;
}

function renderGrafik() {
  if (typeof Chart === "undefined") return;

  const labels = dataPetani.map((p) => p.namaPetani);
  const nilaiLuas = dataPetani.map((p) => Number(p.luasLahan || 0));
  const nilaiPanen = dataPetani.map((p) => Number(p.panenKg || 0));

  const ctxLuas = document.getElementById("grafik-luas-lahan").getContext("2d");
  const ctxPanen = document.getElementById("grafik-data-panen").getContext("2d");

  if (chartLuasLahan) chartLuasLahan.destroy();
  if (chartDataPanen) chartDataPanen.destroy();

  chartLuasLahan = new Chart(ctxLuas, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Luas Lahan (ha)",
          data: nilaiLuas,
          backgroundColor: "#2d5a3c",
          borderColor: "#1b3b2b",
          borderWidth: 1,
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true }
      }
    }
  });

  chartDataPanen = new Chart(ctxPanen, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Hasil Panen (kg)",
          data: nilaiPanen,
          backgroundColor: "#6d4c41",
          borderColor: "#3e2723",
          borderWidth: 1,
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true }
      }
    }
  });
}

function escapeHTML(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function kirimKeDatabase(payload) {
  if (window.location.protocol === "file:") return;

  try {
    await fetch("../database/tambah_petani.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    console.warn("Endpoint PHP belum aktif atau tidak terjangkau:", err.message);
  }
}

formPetani.addEventListener("submit", async (e) => {
  e.preventDefault();
  sembunyikanPesan();

  const namaPetani = inputNama.value.trim();
  const idPetani = inputId.value.trim();
  const alamat = inputAlamat.value.trim();
  const luasLahan = parseFloat(inputLuas.value);

  // Validasi wajib: Nama Petani dan ID Petani tidak boleh kosong
  if (!namaPetani || !idPetani) {
    tampilkanPesan("Validasi gagal: Nama Petani dan ID Petani tidak boleh kosong!", "error");
    return;
  }

  if (!alamat) {
    tampilkanPesan("Validasi gagal: Alamat petani wajib diisi!", "error");
    return;
  }

  if (Number.isNaN(luasLahan) || luasLahan <= 0) {
    tampilkanPesan("Validasi gagal: Luas lahan harus berupa angka lebih dari 0!", "error");
    return;
  }

  // Estimasi awal hasil panen berdasarkan luas lahan (misal 550 kg/ha) agar grafik panen ikut terupdate
  const estimasiPanen = Math.round(luasLahan * 550);

  const petaniBaru = {
    idPetani,
    namaPetani,
    alamat,
    luasLahan,
    panenKg: estimasiPanen,
    periodePanen: "2026-Q2"
  };

  dataPetani.push(petaniBaru);
  await kirimKeDatabase(petaniBaru);

  renderTabelPetani(dataPetani);
  renderTabelPanen();
  updateRingkasan();
  renderGrafik();

  formPetani.reset();
  tampilkanPesan(`Data petani "${namaPetani}" berhasil ditambahkan.`, "success");
});

inputCariNama.addEventListener("input", () => {
  const kataKunci = inputCariNama.value.trim().toLowerCase();
  const hasilFilter = dataPetani.filter((p) =>
    p.namaPetani.toLowerCase().includes(kataKunci)
  );
  renderTabelPetani(hasilFilter);
});

btnResetCari.addEventListener("click", () => {
  inputCariNama.value = "";
  renderTabelPetani(dataPetani);
});

// Inisialisasi awal
renderTabelPetani(dataPetani);
renderTabelPanen();
updateRingkasan();
renderGrafik();