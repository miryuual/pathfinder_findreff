/* ---------- live chat dengan pustakawan (sinkron dua arah pemustaka <-> admin) ---------- */
(function () {
  const K = "pfLive";
  const SHARED_KEY = "pf_shared_live_chats_v1";
  const TANYA_HASH = "#/bantuan";
  const TANYA_ROUTES = new Set(["#/bantuan", "#/tanya-pustakawan", "#/konsultasi"]);

  let ses = null, timer, count = -1, lastSig = "", sending = false, online = true, tab = "live", done = false;
  try { ses = JSON.parse(localStorage.getItem(K) || "null"); } catch (e) {}

  const keepSes = () => {
    try { ses ? localStorage.setItem(K, JSON.stringify(ses)) : localStorage.removeItem(K); } catch (e) {}
  };

  function detectLoggedInUser() {
    const candidates = [];
    try {
      if (typeof st !== "undefined" && st && typeof st === "object") {
        candidates.push(
          st.userName,
          st.nama,
          st.name,
          st.user && st.user.name,
          st.user && st.user.nama,
          st.auth && st.auth.name
        );
      }
    } catch (e) {}
    try {
      if (typeof window !== "undefined") {
        candidates.push(
          window.PF_USER_NAME,
          window.USER_NAME,
          window.currentUser && window.currentUser.name,
          window.currentUser && window.currentUser.nama
        );
      }
    } catch (e) {}
    try {
      if (typeof pfReadSavedAdmin === "function") {
        const adm = pfReadSavedAdmin();
        if (adm && adm.name) candidates.push(adm.name);
      }
    } catch (e) {}
    try {
      const keys = ["pf_user_v1", "pf_user", "findreff_user", "user", "pf_admin_session_v1"];
      for (const key of keys) {
        const rawS = typeof sessionStorage !== "undefined" ? sessionStorage.getItem(key) : null;
        const rawL = typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
        for (const raw of [rawS, rawL]) {
          if (!raw) continue;
          const obj = JSON.parse(raw);
          if (obj && typeof obj === "object") {
            candidates.push(obj.name, obj.nama, obj.username, obj.user && obj.user.name);
          }
        }
      }
    } catch (e) {}

    for (const val of candidates) {
      if (typeof val === "string" && val.trim()) {
        return val.trim();
      }
    }
    return "Pemustaka";
  }

  function readSharedChats() {
    try {
      const raw = localStorage.getItem(SHARED_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeSharedChats(list) {
    try { localStorage.setItem(SHARED_KEY, JSON.stringify(Array.isArray(list) ? list : [])); } catch (e) {}
  }

  const byId = id => (typeof document !== "undefined" ? document.getElementById(id) : null);
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const jam = t => new Date(t || Date.now()).toLocaleTimeString("id-ID", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit"
  });
  const getMode = () => {
    if (typeof window !== "undefined" && typeof window.MODE === "string") return window.MODE;
    if (typeof globalThis !== "undefined" && typeof globalThis.MODE === "string") return globalThis.MODE;
    return "none";
  };
  const call = (p, body) => {
    if (typeof api === "function") return api(p, body, ses ? ses.key : "");
    return Promise.reject(Object.assign(new Error("API tidak tersedia."), { noServer: true }));
  };
  const getJamText = () => (typeof jamText === "function" ? jamText() : "Senin–Jumat, 08.00–16.00 WIB");
  const getProdi = () => {
    if (typeof PR !== "undefined" && PR) return PR;
    if (typeof cur !== "undefined" && cur !== "ALL" && typeof F !== "undefined" && F && F[cur]) return F[cur][0];
    return "";
  };

  function isTanyaPustakawanPage() {
    if (typeof location === "undefined") return false;
    return TANYA_ROUTES.has(String(location.hash || "").toLowerCase());
  }

  function isLiveVisible() {
    const cp = byId("cp");
    const livep = byId("livep");
    const lroom = byId("lroom");
    const panelOpen = !!(cp && !cp.hidden);
    const liveSectionOpen = !!(livep && !livep.hidden) || !!(lroom && !lroom.hidden);
    return isTanyaPustakawanPage() || (panelOpen && tab === "live") || liveSectionOpen;
  }

  function normalizeMessages(rawMsgs) {
    if (!Array.isArray(rawMsgs)) return [];
    return rawMsgs.map(m => {
      const sender = m.from || m.sender || "system";
      const from = (sender === "admin" || sender === "pustakawan")
        ? "admin"
        : ((sender === "user" || sender === "pemustaka") ? "user" : "system");
      const at = m.at ?? m.created_at ?? Date.now();
      return {
        id: m.id || ("m_" + at + "_" + Math.random().toString(36).slice(2, 6)),
        from,
        name: m.name || (from === "admin" ? "Pustakawan" : detectLoggedInUser()),
        text: String(m.text ?? m.message_text ?? m.message ?? ""),
        at
      };
    });
  }

  function mergeMessageLists(listA, listB) {
    const a = normalizeMessages(listA || []);
    const b = normalizeMessages(listB || []);
    const seen = new Set();
    const out = [];
    for (const m of [...a, ...b]) {
      const key = m.id
        ? String(m.id)
        : (m.from + "|" + String(m.at) + "|" + m.text);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(m);
    }
    return out.sort((x, y) => Number(x.at || 0) - Number(y.at || 0));
  }

  function upsertSharedSession(sessionObj) {
    if (!sessionObj || !sessionObj.id) return null;
    const list = readSharedChats();
    const idStr = String(sessionObj.id);
    const idx = list.findIndex(x => String(x.id) === idStr);
    const incomingMsgs = normalizeMessages(sessionObj.messages || []);
    if (idx >= 0) {
      const mergedMsgs = mergeMessageLists(list[idx].messages || [], incomingMsgs);
      const lastMsg = mergedMsgs.length ? mergedMsgs[mergedMsgs.length - 1] : null;
      const isDone = !!(sessionObj.done || sessionObj.state === "selesai" || list[idx].state === "selesai");
      list[idx] = {
        ...list[idx],
        ...sessionObj,
        id: idStr,
        name: sessionObj.name || list[idx].name || detectLoggedInUser(),
        state: isDone ? "selesai" : (sessionObj.state || list[idx].state || "menunggu"),
        done: isDone,
        messages: mergedMsgs,
        last: lastMsg ? lastMsg.text : (sessionObj.last || list[idx].last || ""),
        updatedAt: Math.max(Number(list[idx].updatedAt || 0), Number(sessionObj.updatedAt || 0), Number(lastMsg && lastMsg.at || 0), Date.now())
      };
      writeSharedChats(list);
      return list[idx];
    }

    const lastMsg = incomingMsgs.length ? incomingMsgs[incomingMsgs.length - 1] : null;
    const isDone = !!(sessionObj.done || sessionObj.state === "selesai");
    const created = {
      id: idStr,
      key: sessionObj.key || "",
      name: sessionObj.name || detectLoggedInUser(),
      contact: sessionObj.contact || "",
      prodi: sessionObj.prodi || getProdi(),
      state: isDone ? "selesai" : (sessionObj.state || "menunggu"),
      done: isDone,
      unread: Number(sessionObj.unread || 0),
      updatedAt: Number(sessionObj.updatedAt || (lastMsg && lastMsg.at) || Date.now()),
      last: lastMsg ? lastMsg.text : "",
      messages: incomingMsgs
    };
    list.unshift(created);
    writeSharedChats(list);
    return created;
  }

  function appendSharedMessage(sessionId, msgObj) {
    if (!sessionId || !msgObj) return null;
    const idStr = String(sessionId);
    const list = readSharedChats();
    let idx = list.findIndex(x => String(x.id) === idStr);
    if (idx < 0) {
      upsertSharedSession({
        id: idStr,
        key: ses ? ses.key : "",
        name: detectLoggedInUser(),
        contact: ses ? ses.contact : "",
        prodi: (ses && ses.prodi) || getProdi(),
        state: "menunggu",
        unread: 0,
        updatedAt: Date.now(),
        messages: []
      });
      return appendSharedMessage(idStr, msgObj);
    }

    const from = msgObj.from === "admin" ? "admin" : (msgObj.from === "system" ? "system" : "user");
    const at = Number(msgObj.at || Date.now());
    const normalized = {
      id: msgObj.id || ("m_" + at + "_" + Math.random().toString(36).slice(2, 7)),
      from,
      name: msgObj.name || (from === "admin" ? "Pustakawan" : detectLoggedInUser()),
      text: String(msgObj.text || ""),
      at
    };

    const msgs = mergeMessageLists(list[idx].messages || [], [normalized]);
    const nextState = list[idx].state === "selesai"
      ? "selesai"
      : (from === "admin" ? "aktif" : (list[idx].state || "menunggu"));

    list[idx] = {
      ...list[idx],
      name: from === "user" ? (normalized.name || list[idx].name) : (list[idx].name || detectLoggedInUser()),
      messages: msgs,
      last: normalized.text,
      updatedAt: at,
      state: nextState,
      done: nextState === "selesai",
      unread: from === "user" ? (Number(list[idx].unread || 0) + 1) : Number(list[idx].unread || 0)
    };
    writeSharedChats(list);
    return list[idx];
  }

  function ensureActiveSession() {
    const currentName = detectLoggedInUser();
    if (!ses || !ses.id) {
      const newId = "ses_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
      ses = {
        id: newId,
        key: "",
        name: currentName,
        contact: "",
        prodi: getProdi(),
        admin: 0,
        shown: 0
      };
      keepSes();
      upsertSharedSession({
        id: newId,
        key: "",
        name: currentName,
        contact: "",
        prodi: getProdi(),
        state: "menunggu",
        unread: 0,
        updatedAt: Date.now(),
        messages: [
          {
            id: "m_welcome_" + Date.now(),
            from: "admin",
            name: "Pustakawan",
            text: "Halo " + currentName + ", silakan tulis pertanyaan referensi atau kebutuhan literatur Anda.",
            at: Date.now()
          }
        ]
      });
    } else {
      if (!ses.name || ses.name === "Pemustaka") {
        ses.name = currentName;
        keepSes();
      }
      const existing = readSharedChats().find(x => String(x.id) === String(ses.id));
      if (!existing) {
        upsertSharedSession({
          id: ses.id,
          key: ses.key || "",
          name: ses.name || currentName,
          contact: ses.contact || "",
          prodi: ses.prodi || getProdi(),
          state: "menunggu",
          unread: 0,
          updatedAt: Date.now(),
          messages: [
            {
              id: "m_welcome_" + Date.now(),
              from: "admin",
              name: "Pustakawan",
              text: "Halo " + (ses.name || currentName) + ", silakan tulis pertanyaan referensi atau kebutuhan literatur Anda.",
              at: Date.now()
            }
          ]
        });
      }
    }
    return ses;
  }

  function banner(s) {
    const b = byId("lstat"), st = byId("lstatt"), od = byId("lod"), nt = byId("lnote"), sb = byId("lstart");
    if (!b) return;
    const activeUser = detectLoggedInUser();
    let t, on = true;
    if (s && s.open === false) {
      t = s.closedByAdmin ? "Layanan sedang ditutup sementara" : "Di luar jam layanan";
      on = false;
    } else if (s && s.adminOnline === false) {
      t = "Jam layanan buka · pustakawan akan membalas";
    } else {
      t = "Pustakawan online";
    }
    if (s && s.testMode) t += " (mode uji)";
    if (st) st.textContent = t + " · " + activeUser;
    if (od) od.className = "od" + (on ? " on" : "");
    if (nt) nt.textContent = "Layanan " + getJamText() + ".";
    if (sb) sb.textContent = "Mulai chat";
  }

  function layout() {
    const s = byId("lsetup"), f = byId("lform"), r = byId("lroom");
    if (s) s.hidden = true;
    if (f) f.hidden = true;
    if (r) r.hidden = false;
  }

  async function poll() {
    clearTimeout(timer);
    ensureActiveSession();
    const mode = getMode();
    const sharedFound = readSharedChats().find(x => String(x.id) === String(ses.id));
    let mergedMsgs = normalizeMessages((sharedFound && sharedFound.messages) || []);
    let sessionDone = !!(sharedFound && (sharedFound.done || sharedFound.state === "selesai"));
    let bannerData = { open: true, adminOnline: true };

    if ((mode === "server" || mode === "demo") && ses && ses.id && !String(ses.id).startsWith("ses_")) {
      try {
        const id = ses.id;
        const d = await call("chat/" + id);
        if (!ses || ses.id !== id) return;
        online = true;
        bannerData = d || bannerData;
        const srvMsgs = normalizeMessages((d && d.messages) || []);
        const latestShared = readSharedChats().find(x => String(x.id) === String(id));
        mergedMsgs = mergeMessageLists(srvMsgs, (latestShared && latestShared.messages) || []);
        sessionDone = !!(d && d.done) || !!(latestShared && (latestShared.done || latestShared.state === "selesai"));
        upsertSharedSession({
          id,
          key: ses.key || (d && d.key) || "",
          name: (d && d.name) || ses.name || detectLoggedInUser(),
          contact: (d && d.contact) || ses.contact || "",
          prodi: (d && d.prodi) || ses.prodi || "",
          state: sessionDone ? "selesai" : ((d && d.state) || (mergedMsgs.some(x => x.from === "admin") ? "aktif" : "menunggu")),
          done: sessionDone,
          messages: mergedMsgs,
          updatedAt: Date.now()
        });
      } catch (e) {
        if (e && e.code === 404 && ses) {
          ses = null;
          keepSes();
          ensureActiveSession();
          count = -1;
          lastSig = "";
        }
      }
    }

    done = sessionDone;
    banner(bannerData);
    render(mergedMsgs);
    layout();
    badge();

    const cp = byId("cp");
    const open = !!(cp && !cp.hidden);
    clearTimeout(timer);
    if (ses || open || isLiveVisible()) {
      timer = setTimeout(poll, (open && tab === "live") || isLiveVisible() ? 1500 : 6000);
    }
  }

  function render(ms) {
    const cp = byId("cp"), ltx = byId("ltx"), lsend = byId("lsend"), lend = byId("lend"), lnew = byId("lnew"), lerr = byId("lerr"), lmsgs = byId("lmsgs");
    const open = !!((cp && !cp.hidden && tab === "live") || isLiveVisible());
    if (ses) {
      ses.admin = ms.filter(m => m.from === "admin").length;
      ses.shown = open ? ses.admin : (ses.shown || 0);
      keepSes();
    }
    if (lerr && lerr.textContent.startsWith("Koneksi")) lerr.textContent = "";
    if (ltx) ltx.disabled = done;
    if (lsend) lsend.disabled = done;
    if (lend) lend.hidden = done;
    if (lnew) lnew.hidden = !done;
    if (!lmsgs) return;

    const sig = ms.length + "|" + (ms.length ? (ms[ms.length - 1].id || "") + ":" + ms[ms.length - 1].at + ":" + ms[ms.length - 1].text : "") + "|" + String(done);
    if (ms.length === count && sig === lastSig && lmsgs.childElementCount === ms.length) return;
    count = ms.length;
    lastSig = sig;

    lmsgs.replaceChildren(...ms.map(m => {
      const roleCls = m.from === "user" ? "u" : (m.from === "admin" ? "a" : "s");
      const d = el("div", "wa-msg " + roleCls);
      if (m.from === "admin") {
        d.append(el("span", "wa-sender", (m.name || "Pustakawan") + " · Pustakawan"));
      } else if (m.from === "user") {
        d.append(el("span", "wa-sender", m.name || detectLoggedInUser()));
      }
      d.append(el("span", "wa-text", m.text), el("span", "wa-time", jam(m.at)));
      return d;
    }));
    lmsgs.scrollTop = lmsgs.scrollHeight;
  }

  function badge() {
    const b = byId("lbadge");
    if (!b) return;
    const n = ses ? Math.max(0, (ses.admin || 0) - (ses.shown || 0)) : 0;
    b.textContent = n || "";
    b.hidden = !n;
  }

  function setTab(t) {
    tab = t === "bot" ? "bot" : "live";
    const livep = byId("livep"), botp = byId("botp");
    if (livep) livep.hidden = tab !== "live";
    if (botp) botp.hidden = tab === "live";
    document.querySelectorAll("[data-ctab]").forEach(b => {
      b.hidden = false;
      b.setAttribute("aria-selected", String(b.dataset.ctab === tab));
    });
    count = -1;
    lastSig = "";
    if (tab === "bot" && typeof window.drawBot === "function") {
      window.drawBot();
    } else {
      poll();
    }
  }

  window.openChat = (targetTab = "live") => {
    tab = targetTab === "bot" ? "bot" : "live";
    ensureActiveSession();
    layout();
    count = -1;
    lastSig = "";
    poll();
  };

  const chatbtn = byId("chatbtn");
  if (chatbtn) chatbtn.onclick = () => {
    if (!isTanyaPustakawanPage()) location.hash = TANYA_HASH;
    window.openChat("live");
  };

  const cx = byId("cx");
  if (cx) cx.onclick = () => {
    const cp = byId("cp");
    if (cp) cp.hidden = true;
  };

  document.addEventListener("click", e => {
    const t = e.target.closest("[data-ctab]");
    if (t) setTab(t.dataset.ctab);
  });

  const lsf = byId("lsf");
  if (lsf) lsf.onsubmit = async e => {
    e.preventDefault();
    ensureActiveSession();
    const ltx = byId("ltx"), lerr = byId("lerr");
    const v = ltx ? ltx.value.trim() : "";
    if (!v || sending || !ses || !ses.id) return;
    sending = true;
    const senderName = detectLoggedInUser();
    ses.name = senderName;
    keepSes();

    appendSharedMessage(ses.id, {
      from: "user",
      name: senderName,
      text: v,
      at: Date.now()
    });

    if ((getMode() === "server" || getMode() === "demo") && !String(ses.id).startsWith("ses_")) {
      try {
        await call("chat/" + ses.id + "/msg", { text: v, name: senderName });
        if (lerr) lerr.textContent = "";
      } catch (x) {
        if (lerr) lerr.textContent = (x && x.message) || "Pesan tersimpan di antrean lokal.";
      }
    }

    if (ltx) ltx.value = "";
    count = -1;
    lastSig = "";
    await poll();
    sending = false;
  };

  const lend = byId("lend");
  if (lend) lend.onclick = async () => {
    if (!ses || !ses.id || !confirm("Akhiri percakapan ini?")) return;
    const lerr = byId("lerr");
    if ((getMode() === "server" || getMode() === "demo") && !String(ses.id).startsWith("ses_")) {
      try { await call("chat/" + ses.id + "/end", {}); } catch (x) {
        if (lerr) lerr.textContent = (x && x.message) || "Gagal mengakhiri chat di server.";
      }
    }
    const list = readSharedChats();
    const idx = list.findIndex(x => String(x.id) === String(ses.id));
    if (idx >= 0) {
      list[idx].state = "selesai";
      list[idx].done = true;
      writeSharedChats(list);
    }
    done = true;
    count = -1;
    lastSig = "";
    await poll();
  };

  const lnew = byId("lnew");
  if (lnew) lnew.onclick = () => {
    ses = null;
    count = -1;
    lastSig = "";
    done = false;
    keepSes();
    ensureActiveSession();
    const lerr = byId("lerr");
    if (lerr) lerr.textContent = "";
    poll();
  };

  addEventListener("storage", e => {
    if (e.key === SHARED_KEY && ses && ses.id) {
      count = -1;
      lastSig = "";
      poll();
    }
  });

  addEventListener("hashchange", () => {
    if (ses || isLiveVisible()) {
      ensureActiveSession();
      count = -1;
      lastSig = "";
      poll();
    }
  });

  addEventListener("pfmode", () => {
    ensureActiveSession();
    count = -1;
    lastSig = "";
    if (ses || isLiveVisible()) poll();
  });

  if (typeof document !== "undefined") {
    const initLiveChat = () => {
      document.querySelectorAll('[data-ctab="live"]').forEach(b => { b.hidden = false; });
      const livep = byId("livep");
      const botp = byId("botp");
      if (livep && botp && livep.hidden && botp.hidden) {
        livep.hidden = false;
        tab = "live";
      }
      ensureActiveSession();
      layout();
      setTimeout(poll, 50);
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initLiveChat);
    } else {
      initLiveChat();
    }
  }
})();