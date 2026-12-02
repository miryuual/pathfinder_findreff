"use strict";
/* ===== 14-admin-chat.js — live chat admin, router admin (adminView), polling notifikasi ===== */
const PF_SHARED_CHATS_KEY = "pf_shared_live_chats_v1";
const PF_ADMIN_CHAT_STYLE_ID = "pf-admin-wa-chat-style";

function pfHideKonsultasiMenu() {
  if (typeof document === "undefined") return;
  if (typeof ADMIN_MENU !== "undefined" && Array.isArray(ADMIN_MENU)) {
    for (let i = ADMIN_MENU.length - 1; i >= 0; i--) {
      const item = ADMIN_MENU[i];
      if (Array.isArray(item) && String(item[0]).toLowerCase() === "konsultasi") {
        ADMIN_MENU.splice(i, 1);
      }
    }
  }
  document.querySelectorAll('.adm-nav a[href*="/konsultasi"], .adm-menu a[href*="/konsultasi"], nav a[href*="/konsultasi"], [data-sec="konsultasi"]').forEach(elNode => {
    const target = elNode.closest("li, button, a") || elNode;
    target.remove();
  });
}

function pfEnsureAdminChatStyle() {
  if (typeof document === "undefined") return;
  if (document.getElementById(PF_ADMIN_CHAT_STYLE_ID)) return;
  const stEl = document.createElement("style");
  stEl.id = PF_ADMIN_CHAT_STYLE_ID;
  stEl.textContent = `
#main .achat{display:grid;grid-template-columns:320px 1fr;gap:12px;height:calc(100dvh - 130px);min-height:440px;padding-top:14px;padding-bottom:14px}
#main .achat aside,#main .achat .conv{border:1px solid var(--ln);border-radius:16px;background:var(--s2);display:flex;flex-direction:column;min-height:0;min-width:0;overflow:hidden;box-shadow:0 10px 24px -16px rgba(20,24,63,.35)}
#main .achat aside .tabs{padding:10px;background:var(--sf);border-bottom:1px solid var(--ln)}
#main .achat aside .tab{padding:.28em .75em;font-size:.8rem}
#main #clist{overflow-y:auto;flex:1;background:var(--sf)}
#main .citem{display:block;width:100%;text-align:left;border:0;border-bottom:1px solid var(--ln);background:var(--sf);color:var(--ink);font:inherit;padding:11px 14px;cursor:pointer;transition:background .15s ease}
#main .citem:hover{background:var(--s2)}
#main .citem.sel{background:var(--s2);border-left:4px solid var(--bl);padding-left:11px}
#main .citem b{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:.92rem}
#main .citem small{display:block;color:var(--mut);font-size:.8rem;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#main #cbox{display:flex;flex-direction:column;flex:1;min-height:0}
#main .ctop{display:flex;gap:10px;align-items:center;padding:12px 16px;background:var(--bl);color:var(--bi);border-bottom:1px solid var(--ln);flex-wrap:wrap}
#main .ctop div{flex:1;min-width:0;overflow-wrap:anywhere}
#main .ctop b{display:block;font-size:.98rem;line-height:1.25}
#main .ctop small{display:block;color:var(--bi);opacity:.88;font-size:.78rem;margin-top:2px}
#main .ctop .btn{border-color:var(--bi);color:var(--bi)}
#main .ctop .btn.danger{background:#fff;border-color:#fff;color:#b42318}
#main .achat .conv>div:not(.ctop):not(.quick):not(#crp),#main #cmsgs,#main .cmsgs{flex:1;min-height:140px;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:8px;background:var(--s2)}
#main .achat .conv .bb,#main .achat .conv .msg,#main .achat .conv [class*="bubble"]{display:flex;flex-direction:column;gap:2px;max-width:76%;padding:8px 12px 6px;border-radius:12px;font-size:.9rem;line-height:1.45;box-shadow:0 1px 2px rgba(20,24,63,.08);overflow-wrap:anywhere}
#main .achat .conv .bb.u,#main .achat .conv .msg.u,#main .achat .conv [data-from="user"],#main .achat .conv [class*="bubble"].u{align-self:flex-start;background:var(--sf);color:var(--ink);border:1px solid var(--ln);border-top-left-radius:3px}
#main .achat .conv .bb.a,#main .achat .conv .msg.a,#main .achat .conv [data-from="admin"],#main .achat .conv [class*="bubble"].a{align-self:flex-end;background:var(--bl);color:var(--bi);border:1px solid var(--bl);border-top-right-radius:3px}
#main .achat .conv .bb.s,#main .achat .conv .msg.s{align-self:center;background:#ffe2bd;color:#3a1c05;border-color:#f3c68f;font-size:.78rem;border-radius:9px;max-width:90%}
#main .achat .conv .bb small,#main .achat .conv .msg small,#main .achat .conv [class*="bubble"] small{font-size:.7rem;color:var(--mut)}
#main .achat .conv .bb.u small:first-child,#main .achat .conv .msg.u small:first-child{font-weight:700;color:var(--bl)}
#main .achat .conv .bb.a small,#main .achat .conv .msg.a small,#main .achat .conv [data-from="admin"] small,#main .achat .conv [class*="bubble"].a small{color:var(--bi);opacity:.85}
#main .achat .conv .bb small:last-child,#main .achat .conv .msg small:last-child{align-self:flex-end;font-size:.68rem;margin-top:2px}
#main .quick{display:flex;gap:6px;flex-wrap:wrap;padding:8px 12px 6px;background:var(--sf);border-top:1px solid var(--ln)}
#main .quick .tab{font-size:.75rem;padding:.28em .75em}
#main #crp{display:flex;flex-direction:row;align-items:center;gap:8px;padding:8px 12px 10px;background:var(--sf);border-top:1px solid var(--ln)}
#main #crp textarea{flex:1;min-width:0;min-height:42px;height:44px;max-height:110px;resize:none;border-radius:22px;padding:.58em 1em}
#main #crp .btn,#main #crp button[type="submit"]{align-self:center;border-radius:999px;white-space:nowrap;flex:0 0 auto}
#main #cback{display:none}
@media (max-width:760px){
 #main .achat{grid-template-columns:1fr;height:calc(100dvh - 170px);min-height:360px;padding-top:8px;padding-bottom:8px}
 #main .achat.view aside,#main .achat:not(.view) .conv{display:none}
 #main #cback{display:inline-flex}
 #main .quick{flex-wrap:nowrap;overflow-x:auto}
 #main .quick .tab{flex:none}
 #main .achat .conv .bb,#main .achat .conv .msg,#main .achat .conv [class*="bubble"]{max-width:86%}
}`;
  document.head.appendChild(stEl);
}

function pfReadSharedChats() {
  try {
    const raw = localStorage.getItem(PF_SHARED_CHATS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function pfWriteSharedChats(list) {
  try {
    localStorage.setItem(PF_SHARED_CHATS_KEY, JSON.stringify(Array.isArray(list) ? list : []));
  } catch (e) {}
}

function pfNormalizeAdminChat(raw) {
  if (!raw || !raw.id) return null;
  const msgs = Array.isArray(raw.messages) ? raw.messages.map(m => {
    const sender = m.from || m.sender || "system";
    const from = (sender === "admin" || sender === "pustakawan")
      ? "admin"
      : ((sender === "user" || sender === "pemustaka") ? "user" : "system");
    return {
      id: m.id || ("m_" + (m.at || m.created_at || Date.now()) + "_" + Math.random().toString(36).slice(2, 6)),
      from,
      name: m.name || (from === "admin" ? "Pustakawan" : (raw.name || "Pemustaka")),
      text: String(m.text ?? m.message_text ?? m.message ?? ""),
      at: m.at ?? m.created_at ?? Date.now()
    };
  }) : [];
  const done = !!(raw.done || raw.state === "selesai");
  const hasAdmin = msgs.some(m => m.from === "admin");
  const state = done ? "selesai" : (raw.state || (hasAdmin ? "aktif" : "menunggu"));
  const lastMsg = msgs.length ? msgs[msgs.length - 1] : null;
  return {
    id: String(raw.id),
    name: raw.name || "Pemustaka",
    prodi: raw.prodi || "",
    contact: raw.contact || "",
    offline: !!raw.offline,
    state,
    done,
    unread: Number(raw.unread || 0),
    updated: Number(raw.updated || raw.updatedAt || (lastMsg && lastMsg.at) || Date.now()),
    last: raw.last || (lastMsg ? lastMsg.text : ""),
    messages: msgs
  };
}

function pfMergeAdminChats(serverChats) {
  const shared = pfReadSharedChats().map(pfNormalizeAdminChat).filter(Boolean);
  const localPoc = (typeof pocChats !== "undefined" && Array.isArray(pocChats))
    ? pocChats.map(pfNormalizeAdminChat).filter(Boolean)
    : [];
  const srv = Array.isArray(serverChats)
    ? serverChats.map(pfNormalizeAdminChat).filter(Boolean)
    : [];

  const byId = new Map();
  for (const item of [...localPoc, ...srv, ...shared]) {
    const prev = byId.get(item.id);
    if (!prev) {
      byId.set(item.id, item);
    } else {
      const mergedMsgs = item.messages.length >= prev.messages.length ? item.messages : prev.messages;
      byId.set(item.id, {
        ...prev,
        ...item,
        name: item.name && item.name !== "Pemustaka" ? item.name : prev.name,
        prodi: item.prodi || prev.prodi,
        contact: item.contact || prev.contact,
        unread: Math.max(Number(prev.unread || 0), Number(item.unread || 0)),
        updated: Math.max(Number(prev.updated || 0), Number(item.updated || 0)),
        messages: mergedMsgs,
        last: item.last || prev.last || (mergedMsgs.length ? mergedMsgs[mergedMsgs.length - 1].text : "")
      });
    }
  }
  return Array.from(byId.values()).sort((a, b) => Number(b.updated || 0) - Number(a.updated || 0));
}

function chatPage(body) {
  pfEnsureAdminChatStyle();
  const wrapChat = el("div", "achat"), aside = el("aside");
  const tabs = el("div", "tabs"), listEl = el("div", "clist");
  listEl.id = "clist";
  aside.append(tabs, listEl);

  const conv = el("div", "conv"), ctop = el("div", "ctop");
  const cback = el("button", "btn sm", "← Daftar");
  cback.id = "cback";
  const cinfo = el("div");
  const ctitle = el("b", "", "Pilih percakapan");
  const csub = el("small", "mut", "Daftar chat pemustaka tampil di sebelah kiri.");
  cinfo.append(ctitle, csub);
  const cend = el("button", "btn sm", "Selesaikan");
  cend.disabled = true;
  const cdel = el("button", "btn sm danger", "Hapus");
  cdel.disabled = true;
  ctop.append(cback, cinfo, cend, cdel);

  const cbox = el("div");
  cbox.id = "cbox";
  const msgsEl = el("div", "cm");
  msgsEl.id = "cmsgs";
  const quick = el("div", "row quick");
  const QUICK = [
    "Halo, ada yang bisa kami bantu?",
    "Silakan akses lewat lib.um.ac.id → E-Resources menggunakan akun SSO UM.",
    "Nomor panggil dan lokasi rak silakan cek di OPAC UM atau sebutkan judul/subjeknya."
  ];
  const crp = el("form", "cfm");
  crp.id = "crp";
  const cta = el("textarea", "in");
  cta.placeholder = "Ketik balasan untuk pemustaka…";
  cta.required = true;
  const csb = el("button", "btn f sm", "Kirim");
  const cerr = el("p", "err");
  cerr.setAttribute("role", "alert");
  crp.append(cta, csb);
  cbox.append(msgsEl, quick, crp, cerr);
  conv.append(ctop, cbox);
  wrapChat.append(aside, conv);
  body.append(wrapChat);

  let chats = [], activeDetail = null, timer = null, busy = false, lastRenderedKey = "";
  const FILTERS = [["semua", "Semua"], ["menunggu", "Menunggu"], ["aktif", "Aktif"], ["selesai", "Selesai"]];

  function syncChatToShared(chatObj) {
    if (!chatObj || !chatObj.id) return;
    const norm = pfNormalizeAdminChat(chatObj);
    if (!norm) return;
    const list = pfReadSharedChats();
    const idx = list.findIndex(x => String(x.id) === String(norm.id));
    const payload = {
      id: norm.id,
      name: norm.name,
      prodi: norm.prodi,
      contact: norm.contact,
      state: norm.state,
      done: norm.done,
      unread: norm.unread,
      updatedAt: norm.updated,
      messages: norm.messages
    };
    if (idx >= 0) list[idx] = { ...list[idx], ...payload };
    else list.unshift(payload);
    pfWriteSharedChats(list);
  }

  function removeChatFromShared(id) {
    const list = pfReadSharedChats().filter(x => String(x.id) !== String(id));
    pfWriteSharedChats(list);
  }

  function drawTabs() {
    tabs.replaceChildren(...FILTERS.map(([k, l]) => {
      const b = el("button", "tab", l);
      b.setAttribute("aria-selected", String(A6.filter === k));
      b.onclick = () => { A6.filter = k; drawList(); };
      return b;
    }));
  }

  function drawList() {
    const items = A6.filter === "semua" ? chats : chats.filter(c => c.state === A6.filter);
    if (!items.length) {
      listEl.replaceChildren(el("p", "empty", "Tidak ada percakapan pada filter ini."));
      return;
    }
    listEl.replaceChildren(...items.map(c => {
      const btn = el("button", "citem" + (String(c.id) === String(A6.chat) ? " sel" : ""));
      const top = el("b");
      const nm = el("span", "", c.name + (c.offline ? " (pesan)" : ""));
      const bdg = c.unread ? el("span", "bdg", String(c.unread)) : el("span", "hint", c.state);
      top.append(nm, bdg);
      const sub = el("small", "", c.last || c.prodi || "");
      const tm = el("small", "hint", waktu(c.updated));
      btn.append(top, sub, tm);
      btn.onclick = () => openChatId(c.id);
      return btn;
    }));
  }

  function drawConv(force = false) {
    const d = activeDetail;
    wrapChat.classList.toggle("view", !!d);
    if (!d) {
      lastRenderedKey = "";
      ctitle.textContent = "Pilih percakapan";
      csub.textContent = "Klik salah satu percakapan pemustaka untuk membaca dan membalas.";
      cend.disabled = cdel.disabled = cta.disabled = csb.disabled = true;
      msgsEl.replaceChildren();
      quick.replaceChildren();
      return;
    }
    ctitle.textContent = d.name + (d.done ? " · Selesai" : " · Aktif");
    csub.textContent = [d.prodi, d.contact, d.offline ? "Luar jam layanan" : ""].filter(Boolean).join(" · ") || "Pemustaka";
    cend.disabled = !!d.done;
    cdel.disabled = false;
    cta.disabled = csb.disabled = !!d.done;

    const msgs = Array.isArray(d.messages) ? d.messages : [];
    const renderKey = String(d.id) + "|" + msgs.length + "|" + (msgs.length ? (msgs[msgs.length - 1].id || msgs[msgs.length - 1].at) : "") + "|" + String(!!d.done);
    if (force || renderKey !== lastRenderedKey) {
      lastRenderedKey = renderKey;
      const shouldStickBottom = (msgsEl.scrollTop + msgsEl.clientHeight) >= (msgsEl.scrollHeight - 48);
      msgsEl.replaceChildren(...msgs.map(m => {
        const roleCls = m.from === "user" ? "u" : (m.from === "admin" ? "a" : "s");
        const bubble = el("div", "bb " + roleCls);
        bubble.dataset.from = m.from;
        if (m.from === "user") {
          bubble.append(el("small", "", m.name || d.name || "Pemustaka"));
        } else if (m.from === "admin") {
          bubble.append(el("small", "", (m.name || "Pustakawan") + " · Pustakawan"));
        }
        bubble.append(el("span", "pre", m.text), el("small", "", jamWib(m.at)));
        return bubble;
      }));
      if (force || shouldStickBottom) {
        msgsEl.scrollTop = msgsEl.scrollHeight;
      }
    }

    if (!quick.childElementCount) {
      quick.replaceChildren(...QUICK.map(q => {
        const qb = el("button", "tab", q.length > 34 ? q.slice(0, 32) + "…" : q);
        qb.type = "button";
        qb.title = q;
        qb.disabled = !!d.done;
        qb.onclick = () => { cta.value = q; cta.focus(); };
        return qb;
      }));
    }
    quick.querySelectorAll("button").forEach(qb => { qb.disabled = !!d.done; });
  }

  async function refreshAll(forceConv = false) {
    if (busy) return;
    let serverList = [];
    if (MODE === "server" || MODE === "demo") {
      try {
        const l = await api("admin/chats");
        if (l && Array.isArray(l.chats)) serverList = l.chats;
      } catch (e) {}
    }

    chats = pfMergeAdminChats(serverList);
    A6.over = {
      ...A6.over,
      waiting: chats.filter(c => c.state === "menunggu").length,
      unread: chats.reduce((a, c) => a + (c.unread || 0), 0)
    };
    adminBar();
    drawTabs();
    drawList();

    if (A6.chat) {
      const mergedMatch = chats.find(x => String(x.id) === String(A6.chat)) || null;
      let detail = mergedMatch ? JSON.parse(JSON.stringify(mergedMatch)) : null;
      if (MODE === "server" || MODE === "demo") {
        try {
          const srvDetail = await api("admin/chats/" + A6.chat);
          const normSrv = pfNormalizeAdminChat(srvDetail);
          if (normSrv) {
            const sharedMatch = pfReadSharedChats().map(pfNormalizeAdminChat).find(x => x && String(x.id) === String(A6.chat));
            const bestMsgs = (sharedMatch && sharedMatch.messages.length > normSrv.messages.length)
              ? sharedMatch.messages
              : normSrv.messages;
            detail = { ...normSrv, messages: bestMsgs, last: bestMsgs.length ? bestMsgs[bestMsgs.length - 1].text : normSrv.last };
          }
        } catch (e) {}
      }
      activeDetail = detail;
      drawConv(forceConv);
    }
  }

  async function openChatId(id) {
    A6.chat = String(id);
    cerr.textContent = "";
    const target = chats.find(x => String(x.id) === String(id)) || pfReadSharedChats().map(pfNormalizeAdminChat).find(x => x && String(x.id) === String(id));
    if (target) {
      target.unread = 0;
      if (target.state === "menunggu" && !target.done) target.state = "aktif";
      syncChatToShared(target);
      activeDetail = JSON.parse(JSON.stringify(target));
    }
    drawList();
    drawConv(true);
    await refreshAll(true);
  }

  cback.onclick = () => { A6.chat = ""; activeDetail = null; drawList(); drawConv(true); };

  cend.onclick = async () => {
    if (!A6.chat || !confirm("Tandai percakapan ini sebagai selesai?")) return;
    const current = chats.find(x => String(x.id) === String(A6.chat));
    if (current) {
      const updated = { ...current, done: true, state: "selesai", unread: 0, updated: Date.now() };
      syncChatToShared(updated);
    }
    if (MODE === "server" || MODE === "demo") {
      try { await api("admin/chats/" + A6.chat + "/end", {}); } catch (e) {}
    }
    await refreshAll(true);
  };

  cdel.onclick = async () => {
    if (!A6.chat || !confirm("Hapus permanen percakapan ini?")) return;
    const targetId = String(A6.chat);
    if (typeof pocChats !== "undefined" && Array.isArray(pocChats)) {
      pocChats = pocChats.filter(x => String(x.id) !== targetId);
    }
    removeChatFromShared(targetId);
    if (MODE === "server" || MODE === "demo") {
      try { await api("admin/chats/" + targetId + "/delete", {}); } catch (e) {}
    }
    A6.chat = "";
    activeDetail = null;
    await refreshAll(true);
  };

  crp.onsubmit = async e => {
    e.preventDefault();
    const text = cta.value.trim();
    if (!text || !A6.chat || busy) return;
    busy = true;
    csb.disabled = true;
    cerr.textContent = "";

    const adminName = (typeof adm !== "undefined" && adm && adm.name) || "Pustakawan";
    const now = Date.now();
    const current = chats.find(x => String(x.id) === String(A6.chat))
      || pfReadSharedChats().map(pfNormalizeAdminChat).find(x => x && String(x.id) === String(A6.chat));

    if (current) {
      const nextMsgs = Array.isArray(current.messages) ? current.messages.slice() : [];
      nextMsgs.push({ id: "m_" + now + "_" + Math.random().toString(36).slice(2, 6), from: "admin", name: adminName, text, at: now });
      const updated = {
        ...current,
        messages: nextMsgs,
        state: current.done ? "selesai" : "aktif",
        unread: 0,
        updated: now,
        last: text
      };
      syncChatToShared(updated);
      activeDetail = JSON.parse(JSON.stringify(updated));
      drawConv(true);
    }

    if (MODE === "server" || MODE === "demo") {
      try { await api("admin/chats/" + A6.chat + "/msg", { text, name: adminName }); } catch (x) {}
    }

    cta.value = "";
    busy = false;
    await refreshAll(true);
    csb.disabled = !(activeDetail && !activeDetail.done);
  };

  drawTabs();
  drawConv(true);
  refreshAll(true);
  timer = setInterval(() => refreshAll(false), 1500);
  addEventListener("storage", e => {
    if (e.key === PF_SHARED_CHATS_KEY) refreshAll(false);
  });
  addEventListener("hashchange", () => clearInterval(timer), { once: true });
}

function adminView(sec) {
  if (!adm) { loginView(); return; }
  pfHideKonsultasiMenu();
  const validMenu = (typeof ADMIN_MENU !== "undefined" && Array.isArray(ADMIN_MENU))
    ? ADMIN_MENU.filter(m => String(m[0]).toLowerCase() !== "konsultasi")
    : [];
  const requested = String(sec || "").toLowerCase() === "konsultasi" ? "ringkasan" : sec;
  const target = validMenu.some(m => m[0] === requested) ? requested : "ringkasan";
  const body = adminShell(target);
  pfHideKonsultasiMenu();
  if (target === "ringkasan") dash(body);
  else if (target === "chat") chatPage(body);
  else if (target === "pengaturan") settingsPage(body);
  else if (SEKSI[target]) contentPage(body, SEKSI[target]);
}

async function adminTick() {
  if (!adm || MODE === "none") return;
  try {
    const o = await api("admin/overview");
    A6.over = o;
    adminBar();
    pfHideKonsultasiMenu();
  } catch (e) {}
}

setInterval(adminTick, 10000);