window.STRUKTUR_AKADEMIK = {
  "Fakultas Vokasi": {
    "D4 Perpustakaan Digital": [
      "Pendidikan Agama",
      "Pendidikan Pancasila",
      "Pendidikan Kewarganegaraan",
      "Pendidikan Bahasa Indonesia",
      "Layanan Perpustakaan",
      "Bahasa Inggris Perpustakaan",
      "Pengantar Perpustakaan dan Informasi",
      "Statistika",
      "Pengantar Literasi",
      "Pemasaran Jasa Layanan Perpustakaan Digital",
      "Pengolahan Sumber Daya Informasi",
      "Katalogisasi Bahan Pustaka",
      "Literasi Informasi",
      "Pengembangan Sumber Daya Informasi",
      "Profesi Pustakawan",
      "Preservasi dan Konservasi Media Informasi",
      "Pemrograman Web",
      "Klasifikasi Bahan Pustaka",
      "Referensi Digital",
      "Literasi Digital",
      "Automasi Perpustakaan",
      "Manajemen Inovasi",
      "Teknologi Asistif",
      "Open Access",
      "Manajemen Perpustakaan",
      "Komunikasi Digital",
      "Metadata",
      "Guru-Pustakawan",
      "Bacaan Anak dan Remaja",
      "Bimbingan Pembaca",
      "Menulis Kreatif",
      "Penciptaan Konten Kreatif",
      "Keterampilan Bercerita",
      "Metode Pengembangan Proyek",
      "Hak Cipta Digital",
      "Pengembangan Sistem Perpustakaan Digital",
      "Visualisasi Informasi",
      "Kurasi Digital",
      "Etika Digital",
      "Pengelolaan E-Resource",
      "Membaca-Menulis Fiksi",
      "Membaca-Menulis Esai",
      "Publikasi Produk Literasi",
      "Produksi Media Digital",
      "Pengembangan Program Literasi Digital",
      "Pengembangan Produk Multimedia"
    ]
  }
};

window.isiDropdownMataKuliah = function (mkSelect, prodi, fakultas = "Fakultas Vokasi") {
  if (!mkSelect) return;
  const daftarMK = (window.STRUKTUR_AKADEMIK[fakultas] && window.STRUKTUR_AKADEMIK[fakultas][prodi]) || [];
  mkSelect.innerHTML = '<option value="">Semua mata kuliah (opsional)</option>';
  mkSelect.disabled = !prodi || daftarMK.length === 0;

  daftarMK.forEach((mk) => {
    const opt = document.createElement("option");
    opt.value = mk;
    opt.textContent = mk;
    mkSelect.appendChild(opt);
  });
};

window.sambungkanProdiKeMataKuliah = function (prodiSelect, mkSelect, onPilih, fakultas = "Fakultas Vokasi") {
  if (!prodiSelect || !mkSelect) return;

  window.isiDropdownMataKuliah(mkSelect, prodiSelect.value, fakultas);

  prodiSelect.addEventListener("change", () => {
    window.isiDropdownMataKuliah(mkSelect, prodiSelect.value, fakultas);
    if (typeof onPilih === "function") {
      onPilih({ prodi: prodiSelect.value, mataKuliah: "" });
    }
  });

  mkSelect.addEventListener("change", () => {
    if (typeof onPilih === "function") {
      onPilih({ prodi: prodiSelect.value, mataKuliah: mkSelect.value });
    }
  });
};

document.addEventListener("change", (e) => {
  const el = e.target.closest("[data-f]");
  if (!el || typeof st === "undefined" || typeof formHTML !== "function") return;
  const key = el.getAttribute("data-f");
  if (!["fk", "pd", "mk"].includes(key)) return;

  st.form = st.form || {};
  st.form[key] = el.value;
  if (key === "fk") {
    st.form.pd = "";
    st.form.mk = "";
  } else if (key === "pd") {
    st.form.mk = "";
  }

  const host = el.closest(".fm")?.parentElement;
  if (host) {
    const y = window.scrollY;
    host.innerHTML = formHTML();
    window.scrollTo(0, y);
  }
});