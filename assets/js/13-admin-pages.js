"use strict";
/* ===== 13-admin-pages.js — halaman admin: login, shell, konsultasi, editor CRUD, pengaturan ===== */

if (typeof ADMIN_MENU !== "undefined" && Array.isArray(ADMIN_MENU)) {
  const cleanedAdminMenu = ADMIN_MENU.filter(item => {
    if (!Array.isArray(item)) return false;
    const k = String(item[0] || "").trim().toLowerCase();
    const l = String(item[1] || "").trim().toLowerCase();
    return k !== "ringkasan" && l !== "ringkasan";
  });
  ADMIN_MENU.length = 0;
  ADMIN_MENU.push(...cleanedAdminMenu);
}

const PF_ADMIN_STORAGE_KEY = "pf_admin_session_v1";
let __pfAdminMemSession = null;

function pfReadSavedAdmin() {
  if (__pfAdminMemSession && (__pfAdminMemSession.token || __pfAdminMemSession.name)) {
    return __pfAdminMemSession;
  }
  const stores = [];
  try { if (typeof sessionStorage !== "undefined") stores.push(sessionStorage); } catch (e) {}
  try { if (typeof localStorage !== "undefined") stores.push(localStorage); } catch (e) {}
  for (const st of stores) {
    try {
      const raw = st.getItem(PF_ADMIN_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          __pfAdminMemSession = parsed;
          return parsed;
        }
      }
    } catch (e) {}
  }
  return null;
}

function pfWriteSavedAdmin(sess) {
  __pfAdminMemSession = sess;
  const stores = [];
  try { if (typeof sessionStorage !== "undefined") stores.push(sessionStorage); } catch (e) {}
  try { if (typeof localStorage !== "undefined") stores.push(localStorage); } catch (e) {}
  for (const st of stores) {
    try {
      if (sess) st.setItem(PF_ADMIN_STORAGE_KEY, JSON.stringify(sess));
      else st.removeItem(PF_ADMIN_STORAGE_KEY);
    } catch (e) {}
  }
}

/* Bungkus setAdmin bawaan jika sudah ada agar tetap menyinkronkan token admin */
(function pfHookSetAdmin() {
  const prevSetAdmin = typeof window.setAdmin === "function" ? window.setAdmin.bind(window) : null;
  window.setAdmin = function pfSetAdmin(info) {
    if (!info) {
      pfWriteSavedAdmin(null);
      if (prevSetAdmin) return prevSetAdmin(null);
      return;
    }
    const existing = pfReadSavedAdmin() || {};
    const merged = {
      ...existing,
      ...info,
      token: info.token || existing.token || ""
    };
    pfWriteSavedAdmin(merged);
    if (prevSetAdmin) return prevSetAdmin(merged);
  };

  /* Pulihkan sesi admin saat script dimuat jika state admin kosong */
  const saved = pfReadSavedAdmin();
  if (saved && saved.token && prevSetAdmin) {
    try { prevSetAdmin(saved); } catch (e) {}
  }
})();

function pfAdminTabsList() {
  const fallback = [
    ["chat", "Live chat"],
    ["koleksi", "Koleksi & jurnal"],
    ["prodi", "Prodi & MK"],
    ["panduan", "Panduan & akses"],
    ["pengaturan", "Pengaturan"]
  ];
  const src = (typeof ADMIN_MENU !== "undefined" && Array.isArray(ADMIN_MENU) && ADMIN_MENU.length)
    ? ADMIN_MENU
    : fallback;
  const filtered = src.filter(item => {
    if (!Array.isArray(item)) return false;
    const k = String(item[0] || "").trim().toLowerCase();
    const l = String(item[1] || "").trim().toLowerCase();
    return k !== "ringkasan" && l !== "ringkasan";
  });
  return filtered.length ? filtered : fallback;
}

function loginView() {
  const box = el("div", "page"), w = el("div", "w"), p = el("div", "panel");
  p.style.maxWidth = "460px";
  p.style.margin = "24px auto";
  p.append(
    el("h1", "", "Masuk Pustakawan Referensi"),
    el("p", "mut", "Masuk ke panel layanan pustakawan untuk mengelola mata kuliah, koleksi, konsultasi, dan live chat pemustaka.")
  );

  const uGrp = el("div", "grp"), uLbl = el("label", "", "Nama pengguna pustakawan"), uInp = el("input", "in");
  uInp.value = "pustakawan";
  uInp.autocomplete = "username";
  uGrp.append(uLbl, uInp);

  const kGrp = el("div", "grp"), kLbl = el("label", "", "Kata sandi"), kInp = el("input", "in");
  kInp.type = "password";
  kInp.value = "";
  kInp.placeholder = "Masukkan kata sandi pustakawan";
  kInp.autocomplete = "current-password";
  kGrp.append(kLbl, kInp);

  const err = el("p", "err");
  err.setAttribute("role", "alert");

  const row = el("div", "row");
  const sub = el("button", "btn f", "Masuk sebagai Pustakawan");
  row.append(sub);

  p.append(uGrp, kGrp, err, row, el("p", "hint", "Gunakan kredensial pustakawan yang terdaftar untuk mengakses panel layanan."));
  w.append(p);
  box.append(w);
  $("main").replaceChildren(box);

  const submitLogin = async () => {
    err.textContent = "";
    sub.disabled = true;
    if (typeof ensurePocDefaults === "function") ensurePocDefaults();
    A6.sec = "chat";

    const rawUser = (uInp.value || "").trim() || "pustakawan";

    if (typeof MODE !== "undefined" && MODE === "server") {
      try {
        const res = await api("admin/login", {
          username: rawUser,
          name: rawUser,
          password: kInp.value
        });
        const tok = res && res.token ? String(res.token) : "";
        if (!tok) {
          throw new Error("Token sesi tidak diterima dari server.");
        }
        setAdmin({
          name: (res && res.name) || rawUser,
          role: "pustakawan",
          token: tok
        });
        if (typeof sync === "function") {
          try { await sync(); } catch (e) {}
        }
        if (location.hash === "" || location.hash === "#/admin" || location.hash === "#/admin/ringkasan") {
          location.hash = "#/admin/chat";
        }
        if (typeof view === "function") view();
        return;
      } catch (e) {
        sub.disabled = false;
        err.textContent = (e && typeof e.message === "string" && e.message)
          ? e.message
          : "Gagal masuk ke server admin. Periksa nama pengguna dan kata sandi.";
        return;
      }
    }

    setAdmin({
      name: rawUser,
      role: "pustakawan",
      token: "poc-token"
    });
    if (typeof MODE !== "undefined" && MODE === "demo" && typeof sync === "function") {
      try { await sync(); } catch (e) {}
    }
    if (location.hash === "" || location.hash === "#/admin" || location.hash === "#/admin/ringkasan") {
      location.hash = "#/admin/chat";
    }
    if (typeof view === "function") view();
  };

  sub.onclick = submitLogin;
}

function adminShell(secKey) {
  const safeSec = (!secKey || secKey === "ringkasan") ? "chat" : secKey;
  A6.sec = safeSec;
  const saved = pfReadSavedAdmin();
  if (saved && saved.token && typeof setAdmin === "function") {
    try { setAdmin(saved); } catch (e) {}
  }

  const tabsData = pfAdminTabsList();
  const pageWrap = el("div", "page"), w = el("div", "w");
  const top = el("div", "ph"), left = el("div");
  const activeMenu = tabsData.find(m => m[0] === safeSec) || tabsData[0];
  left.append(
    el("div", "crumb", "Panel Pustakawan / " + activeMenu[1]),
    el("h1", "", "Kelola Layanan & Konten Perpustakaan"),
    el("p", "mut", "Peran pustakawan: pantau antrean, balas pesan, tambah/ubah mata kuliah & koleksi, serta atur situs.")
  );
  top.append(left);

  const body = el("div", "adm-body");
  w.append(top, body);
  pageWrap.append(w);
  $("main").replaceChildren(pageWrap);
  return body;
}

async function formsLoad(container) {
  container.replaceChildren(el("p", "hint", "Memuat konsultasi…"));
  let list = Array.isArray(pocForms) ? [...pocForms] : [];
  if (MODE === "server" || MODE === "demo") {
    try {
      const data = await api("admin/konsultasi");
      if (data && Array.isArray(data.forms)) {
        list = data.forms;
        if (Array.isArray(pocForms)) {
          pocForms.length = 0;
          pocForms.push(...list);
        }
      }
    } catch (e) {}
  }
  A6.over = { ...A6.over, forms: list.length };
  if (typeof adminBar === "function") adminBar();
  container.replaceChildren();
  if (!list.length) {
    const p = el("div", "panel");
    p.append(el("p", "empty", "Belum ada konsultasi masuk."));
    container.replaceChildren(p);
    return;
  }
  const stack = el("div", "stack");
  list.forEach(item => {
    const card = el("div", "card");
    const badge = el("span", "tag or", item.jenis || "Konsultasi literatur");
    const meta = el("p", "hint", [item.nama || "Pemustaka", item.fakultas, item.kontak, waktu(item.at)].filter(Boolean).join(" · "));
    const isi = el("p", "d", "", item.isi || "");
    const del = el("button", "btn sm danger", "Hapus");
    del.onclick = async () => {
      if (!confirm("Hapus entri konsultasi ini?")) return;
      if (Array.isArray(pocForms)) {
        const idx = pocForms.findIndex(x => x.id === item.id);
        if (idx >= 0) pocForms.splice(idx, 1);
      }
      list = list.filter(x => x.id !== item.id);
      if (MODE === "server" || MODE === "demo") {
        try { await api("admin/konsultasi/" + item.id + "/delete", {}); } catch (e) {}
      }
      formsLoad(container);
    };
    card.append(el("div", "", badge), el("h3", "", item.nama || "Pemustaka"), meta, isi, el("div", "go", del));
    stack.append(card);
  });
  container.append(stack);
}

function fieldInput(f, val) {
  if (f.t === "bool") {
    const lbl = el("label", "check");
    const cb = el("input");
    cb.type = "checkbox";
    cb.checked = !!val;
    lbl.append(cb, el("span", "", f.l));
    lbl.get = () => cb.checked;
    return lbl;
  }
  if (f.t === "multi") {
    const fs = el("fieldset");
    fs.append(el("legend", "", f.l));
    const opts = [...CONTENT.fak.map(x => [x.id, `${x.id} — ${x.nama}`]), ["LINTAS", "LINTAS — Lintas fakultas / umum"]];
    const boxes = opts.map(([id, txt]) => {
      const lbl = el("label", "check");
      const cb = el("input");
      cb.type = "checkbox";
      cb.value = id;
      cb.checked = Array.isArray(val) && val.includes(id);
      lbl.append(cb, el("span", "", txt));
      fs.append(lbl);
      return cb;
    });
    fs.get = () => boxes.filter(b => b.checked).map(b => b.value);
    return fs;
  }
  if (f.t === "select") {
    const s = el("select", "in");
    (f.o === "FAK" ? CONTENT.fak.map(x => x.id) : f.o).forEach(o => {
      const opt = el("option", "", o);
      opt.selected = val === o;
      s.append(opt);
    });
    s.get = () => s.value;
    return s;
  }
  const inp = f.t === "area" ? el("textarea", "in") : el("input", "in");
  inp.value = val || "";
  inp.placeholder = f.l;
  inp.setAttribute("aria-label", f.l);
  inp.get = () => inp.value;
  return inp;
}

function safeFieldVal(f, raw) {
  if (raw === null || raw === undefined) return "";
  if (typeof raw === "object" && typeof raw.nodeType === "number") return "";
  if (f.t === "bool") return Boolean(raw);
  if (f.t === "multi") return Array.isArray(raw) ? raw.filter(v => typeof v === "string" || typeof v === "number").map(String) : [];
  return typeof raw === "string" || typeof raw === "number" ? String(raw) : "";
}

function editorPanel(col, item, onDone) {
  const S = admSchema[col], isNew = !item;
  const p = el("div", "panel editor");
  p.append(el("h3", "", String((isNew ? "Tambah " : "Ubah ") + S.label)));
  const controls = S.fields.map(f => {
    const grp = el("div", "grp");
    if (f.t !== "bool" && f.t !== "multi") grp.append(el("label", "", String(f.l || "")));
    const rawDefault = item ? item[f.k] : (
      f.k === "accessType" ? "UM"
      : f.k === "accreditation" ? "Sinta 3"
      : (f.k === "fak" && typeof st.w.fac === "string" ? st.w.fac : (f.k === "prodi" && typeof st.w.prodi === "string" ? st.w.prodi : ""))
    );
    const ctrl = fieldInput(f, safeFieldVal(f, rawDefault));
    grp.append(ctrl);
    p.append(grp);
    return [f.k, ctrl];
  });
  const msg = el("p", "err");
  msg.setAttribute("role", "alert");
  const save = el("button", "btn f", "Simpan");
  const cancel = el("button", "btn", "Batal");
  cancel.onclick = () => p.remove();
  save.onclick = async () => {
    save.disabled = true;
    msg.textContent = "";
    const data = item ? { id: item.id } : {};
    controls.forEach(([k, c]) => { data[k] = c.get(); });
    try {
      if (MODE === "server" || MODE === "demo") {
        await api("admin/content/" + col, { item: data });
        await sync();
      } else {
        pocSaveLocal(col, data);
      }
      A6.edit = null;
      A6.msg = "✓ Data tersimpan.";
      if (onDone) await onDone();
    } catch (e) {
      pocSaveLocal(col, data);
      A6.edit = null;
      A6.msg = "✓ Tersimpan di POC lokal.";
      if (onDone) await onDone();
    }
  };
  p.append(msg, el("div", "row", save, cancel));
  return p;
}

function contentPage(body, cols) {
  if (typeof ensurePocDefaults === "function") ensurePocDefaults();
  if (!A6.col || !cols.includes(A6.col)) A6.col = cols[0];

  const layout = el("div", "adm-split");
  layout.style.display = "grid";
  layout.style.gridTemplateColumns = "230px minmax(0, 1fr)";
  layout.style.gap = "20px";
  layout.style.alignItems = "start";

  const sidebar = el("aside", "adm-sidebar");
  sidebar.setAttribute("aria-label", "Navigasi bagian");
  sidebar.style.background = "#f8fafc";
  sidebar.style.border = "1px solid #e2e8f0";
  sidebar.style.borderRadius = "12px";
  sidebar.style.padding = "12px";
  sidebar.style.display = "flex";
  sidebar.style.flexDirection = "column";
  sidebar.style.gap = "6px";
  sidebar.append(el("div", "adm-sb-title", "Bagian"));

  const wrapCol = el("div", "stack");
  const tabButtons = new Map();

  function syncSidebarActive() {
    cols.forEach(c => {
      const b = tabButtons.get(c);
      if (!b) return;
      const active = A6.col === c;
      b.setAttribute("aria-selected", String(active));
      b.classList.toggle("f", active);
    });
  }

  cols.forEach(c => {
    const b = el("button", "btn sm", admSchema[c].label);
    b.type = "button";
    b.style.width = "100%";
    b.style.justifyContent = "flex-start";
    b.style.textAlign = "left";
    b.onclick = () => {
      A6.col = c;
      A6.edit = null;
      A6.q = "";
      A6.n = 30;
      syncSidebarActive();
      render();
    };
    tabButtons.set(c, b);
    sidebar.append(b);
  });

  function render() {
    syncSidebarActive();
    wrapCol.replaceChildren();
    const col = A6.col, S = admSchema[col], list = CONTENT[col] || [];
    const top = el("div", "bar");
    const srch = el("input", "in");
    srch.type = "search";
    srch.value = A6.q;
    srch.placeholder = `Cari di ${S.label.toLowerCase()}…`;
    srch.oninput = () => { A6.q = srch.value; A6.n = 30; drawList(); };
    top.append(srch);
    const add = el("button", "btn f sm", "+ Tambah");
    add.onclick = () => { A6.edit = { col, id: null }; drawEditor(null); };
    top.append(add);
    const edSlot = el("div");
    const infoLine = el("p", "hint");
    const listBox = el("div", "stack");
    const moreWrap = el("div", "moreb");
    wrapCol.append(top, edSlot, infoLine, listBox, moreWrap);
    if (A6.msg) { infoLine.textContent = A6.msg; infoLine.className = "okm"; A6.msg = ""; }
    function drawEditor(curItem) {
      edSlot.replaceChildren();
      if (A6.edit && A6.edit.col === col) {
        const ep = editorPanel(col, curItem, async () => { if (typeof adminBar === "function") adminBar(); render(); });
        edSlot.append(ep);
        ep.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
    function drawList() {
      const q = A6.q.trim().toLowerCase();
      const filtered = q ? list.filter(x => (labelOf(col, x) + " " + detailOf(col, x)).toLowerCase().includes(q)) : list;
      infoLine.textContent = `${filtered.length} data` + (q ? ` (dari ${list.length})` : "");
      if (!infoLine.className) infoLine.className = "hint";
      listBox.replaceChildren(...filtered.slice(0, A6.n).map(x => {
        const row = el("div", "item");
        const txt = el("div");
        txt.append(el("b", "", labelOf(col, x)), el("small", "", detailOf(col, x)));
        const eb = el("button", "btn sm", "Ubah");
        eb.onclick = () => { A6.edit = { col, id: x.id }; drawEditor(x); };
        const db = el("button", "btn sm danger", "Hapus");
        db.onclick = async () => {
          if (!confirm(`Hapus "${labelOf(col, x)}"?`)) return;
          if (MODE === "server" || MODE === "demo") {
            try { await api(`admin/content/${col}/${x.id}/delete`, {}); await sync(); } catch (e) { pocDeleteLocal(col, x.id); }
          } else {
            pocDeleteLocal(col, x.id);
          }
          if (typeof adminBar === "function") adminBar();
          render();
        };
        row.append(txt, eb, db);
        return row;
      }));
      moreWrap.replaceChildren();
      if (filtered.length > A6.n) {
        const mb = el("button", "btn sm", `Tampilkan lebih banyak (${filtered.length - A6.n} lagi)`);
        mb.onclick = () => { A6.n += 30; drawList(); };
        moreWrap.append(mb);
      }
    }
    if (A6.edit && A6.edit.col === col) drawEditor(list.find(x => x.id === A6.edit.id) || null);
    drawList();
  }

  layout.append(sidebar, wrapCol);
  render();
  body.append(layout);
}

function settingsPage(body) {
  const s = CONTENT.site;
  const p = el("div", "panel");
  p.append(el("h2", "", "Pengaturan situs & jam layanan"));
  const ctrls = admSite.map(f => {
    const grp = el("div", "grp");
    grp.append(el("label", "", f.l));
    const ctrl = fieldInput(f, s[f.k]);
    grp.append(ctrl);
    p.append(grp);
    return [f.k, ctrl];
  });
  const hariFs = el("fieldset");
  hariFs.append(el("legend", "", "Hari layanan"));
  const hariBoxes = HARI.map((nama, idx) => {
    const lbl = el("label", "check");
    const cb = el("input");
    cb.type = "checkbox";
    cb.checked = Array.isArray(s.hari) && s.hari.includes(idx);
    lbl.append(cb, el("span", "", nama));
    hariFs.append(lbl);
    return [idx, cb];
  });
  const libGrp = el("div", "grp");
  libGrp.append(el("label", "", "Tanggal libur khusus (YYYY-MM-DD, pisahkan koma atau spasi)"));
  const libInp = el("input", "in");
  libInp.value = (s.libur || []).join(", ");
  libGrp.append(libInp);
  p.append(hariFs, libGrp);
  const msg = el("p");
  msg.setAttribute("role", "status");
  const save = el("button", "btn f", "Simpan pengaturan");
  const rst = el("button", "btn danger sm", "Kembalikan semua konten ke bawaan");
  save.onclick = async () => {
    save.disabled = true;
    msg.textContent = "";
    const site = {};
    ctrls.forEach(([k, c]) => { site[k] = c.get(); });
    site.hari = hariBoxes.filter(([, cb]) => cb.checked).map(([idx]) => idx);
    site.libur = libInp.value;
    try {
      if (MODE === "server" || MODE === "demo") { await api("admin/site", { site }); await sync(); }
      else { CONTENT.site = { ...CONTENT.site, ...site }; apply(CONTENT); }
      if (typeof adminBar === "function") adminBar();
      msg.textContent = "✓ Pengaturan tersimpan.";
      msg.className = "okm";
    } catch (e) {
      CONTENT.site = { ...CONTENT.site, ...site };
      apply(CONTENT);
      msg.textContent = "✓ Tersimpan di POC lokal.";
      msg.className = "okm";
    }
    save.disabled = false;
  };
  rst.onclick = async () => {
    if (!confirm("Kembalikan seluruh konten dan pengaturan situs ke data bawaan awal?")) return;
    rst.disabled = true;
    msg.textContent = "";
    try {
      if (MODE === "server" || MODE === "demo") { await api("admin/reset", {}); await sync(); }
      else if (typeof DEFAULT !== "undefined") { apply(JSON.parse(JSON.stringify(DEFAULT))); }
      if (typeof adminBar === "function") adminBar();
      if (typeof view === "function") view();
    } catch (e) {
      msg.textContent = typeof e?.message === "string" ? e.message : "Terjadi kesalahan.";
      msg.className = "err";
      rst.disabled = false;
    }
  };
  p.append(msg, el("div", "row", save, rst));
  body.append(p);
}