(function () {
  "use strict";

  const FINDBOT_FAQS = [
    {
      q: "Cara akses e-resources & jurnal langganan UM",
      a: "Akses jurnal dan database langganan UM lewat Wi-Fi kampus UM atau dari luar kampus melalui <b>lib.um.ac.id</b> menggunakan akun SSO UM.",
      links: [["Panduan & Akses", "#/panduan"], ["Koleksi Langganan", "#/koleksi/langganan"]]
    },
    {
      q: "Cari buku cetak, skripsi & nomor rak di OPAC",
      a: "Gunakan katalog OPAC UM untuk mengecek ketersediaan koleksi dan nomor panggil, lalu sesuaikan kelas DDC dengan acuan rak per prodi.",
      links: [["Katalog OPAC & Rak", "#/opac"], ["Penelusuran Subjek", "#/penelusuran"]]
    },
    {
      q: "Susun rumus pencarian Boolean (AND, OR, NOT)",
      a: 'Gabungkan sinonim dengan <b>OR</b>, antar konsep berbeda dengan <b>AND</b>, gunakan tanda kutip <b>"frasa"</b> untuk frasa persis, dan <b>NOT</b> untuk mengecualikan kata.',
      links: [["Perakit Boolean", "#/boolean"]]
    },
    {
      q: "Konsultasi lanjut dengan pustakawan referensi",
      a: "Untuk bantuan penelusuran mendalam, cek akses, atau kendala literatur, Anda dapat mengirim formulir konsultasi atau menghubungi layanan referensi.",
      links: [["Tanya Pustakawan", "#/bantuan"]]
    }
  ];

  const esc = (s) =>
    typeof window.E === "function"
      ? window.E(s)
      : String(s ?? "").replace(/[&<>"]/g, (c) => ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;"
        }[c]));

  function findbotReply(query) {
    const q = String(query || "").trim().toLowerCase();
    if (!q) {
      return {
        text: "Halo! Saya <b>FindBot</b>, asisten penelusuran Perpustakaan UM. Pilih topik cepat di bawah atau ketik pertanyaan Anda tentang OPAC, akses e-resources, rumus Boolean, atau koleksi prodi.",
        links: [["Mulai Penelusuran", "#/penelusuran"], ["Katalog OPAC", "#/opac"], ["Boolean", "#/boolean"]]
      };
    }
    if (/sso|wifi|wi-fi|luar kampus|akses|login|lib\.um|jurnal|sciencedirect|springer|wiley|taylor/.test(q)) {
      return {
        text: "Untuk membuka e-resources langganan UM, gunakan jaringan Wi-Fi UM atau akses dari luar kampus melalui portal perpustakaan dengan akun <b>SSO UM</b>.",
        links: [["Panduan & Akses", "#/panduan"], ["Koleksi Langganan", "#/koleksi/langganan"]]
      };
    }
    if (/opac|rak|ddc|buku|skripsi|nomor panggil|katalog/.test(q)) {
      return {
        text: "Cari judul/topik di <b>Katalog OPAC UM</b> untuk melihat status ketersediaan dan nomor panggil, lalu gunakan acuan kelas DDC/rak per program studi.",
        links: [["Katalog OPAC & Rak", "#/opac"], ["Koleksi OPAC", "#/koleksi/opac"]]
      };
    }
    if (/boolean|and |or |not |rumus|kata kunci|keyword|frasa|wildcard/.test(q)) {
      return {
        text: 'Gunakan <b>OR</b> untuk sinonim (mis. <code>("digital literacy" OR "information literacy")</code>) dan <b>AND</b> untuk menggabungkan konsep berbeda. Coba langsung di halaman Boolean atau Penelusuran Subjek.',
        links: [["Perakit Boolean", "#/boolean"], ["Penelusuran Subjek", "#/penelusuran"]]
      };
    }
    if (/pustakawan|bantuan|konsultasi|admin|lapor|error|rusak|tautan/.test(q)) {
      return {
        text: "Anda dapat mengajukan konsultasi literatur atau laporan tautan pada halaman <b>Tanya Pustakawan</b>.",
        links: [["Tanya Pustakawan", "#/bantuan"]]
      };
    }
    const matchedMk = (typeof MK !== "undefined" && Array.isArray(MK) ? MK : [])
      .filter((m) => [m.nama, m.kataKunci, m.p, m.k].filter(Boolean).join(" ").toLowerCase().includes(q))
      .slice(0, 3);
    if (matchedMk.length) {
      const listTxt = matchedMk
        .map(
          (m) =>
            `<b>${esc(m.nama)}</b> (${esc(m.k)} · ${esc(m.p)})${m.kataKunci ? ` — <i>${esc(m.kataKunci)}</i>` : ""}`
        )
        .join("<br>");
      return {
        text: `Saya menemukan mata kuliah yang relevan dengan "<b>${esc(query)}</b>":<br>${listTxt}`,
        links: [["Penelusuran Subjek", "#/penelusuran"], ["Cari Lengkap", "#/cari"]]
      };
    }
    return {
      text: `Untuk topik "<b>${esc(query)}</b>", Anda bisa menelusurinya lewat <b>Penelusuran Subjek</b>, menyusun rumus di <b>Boolean</b>, atau membuka hasil pencarian situs.`,
      links: [["Penelusuran Subjek", "#/penelusuran"], ["Boolean", "#/boolean"], ["Tanya Pustakawan", "#/bantuan"]]
    };
  }

  const ICON_BOT = `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="4" y="6" width="16" height="13" rx="3"></rect>
      <path d="M12 2v4M9 12h.01M15 12h.01M9 16h6"></path>
    </svg>
  `;

  const ICON_CLOSE = `
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
      <path d="M18 6L6 18M6 6l12 12"></path>
    </svg>
  `;

  const ICON_SEND = `
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"></path>
    </svg>
  `;

  class PfChatbot extends HTMLElement {
    constructor() {
      super();
      this.isOpen = false;
      this.mounted = false;
      this.faqUsed = false;
    }

    connectedCallback() {
      if (!this.mounted) {
        this.render();
        this.bind();
        this.mounted = true;
      }
      this.sync();
    }

    setOpen(open) {
      this.isOpen = Boolean(open);
      if (this.isOpen) {
        this.setAttribute("open", "");
      } else {
        this.removeAttribute("open");
      }
      this.sync();
    }

    render() {
      this.innerHTML = `
        <style>
          pf-chatbot {
            position: fixed;
            right: 18px;
            bottom: 18px;
            z-index: 9999;
            display: block;
            font-family: inherit;
          }
          pf-chatbot .fb-fab {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 10px 16px;
            border-radius: 999px;
            border: 1px solid #334155;
            background: #0f172a;
            color: #f8fafc;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            box-shadow: 0 12px 28px rgba(2, 6, 23, 0.5);
          }
          pf-chatbot .fb-fab:hover {
            background: #1e293b;
            border-color: #60a5fa;
          }
          pf-chatbot .fb-win {
            display: none;
            position: fixed;
            right: 18px;
            bottom: 72px;
            width: min(385px, calc(100vw - 24px));
            max-height: 76vh;
            flex-direction: column;
            background: #0f172a;
            color: #f8fafc;
            border: 1px solid #334155;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 20px 44px rgba(2, 6, 23, 0.7);
          }
          pf-chatbot[open] .fb-win {
            display: flex;
          }
          pf-chatbot .fb-hd {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding: 12px 14px;
            background: #1e293b;
            border-bottom: 1px solid #334155;
          }
          pf-chatbot .fb-brand {
            display: flex;
            align-items: center;
            gap: 9px;
          }
          pf-chatbot .fb-brand strong {
            display: block;
            font-size: 14px;
            line-height: 1.2;
          }
          pf-chatbot .fb-brand small {
            display: block;
            font-size: 12px;
            color: #94a3b8;
          }
          pf-chatbot .fb-x {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 30px;
            height: 30px;
            border-radius: 8px;
            border: 1px solid #475569;
            background: #0f172a;
            color: #f8fafc;
            cursor: pointer;
          }
          pf-chatbot .fb-x:hover {
            background: #334155;
          }
          pf-chatbot .fb-body {
            padding: 12px;
            display: flex;
            flex-direction: column;
            gap: 10px;
            overflow-y: auto;
          }
          pf-chatbot .fb-log {
            display: flex;
            flex-direction: column;
            gap: 8px;
            max-height: 290px;
            overflow-y: auto;
          }
          pf-chatbot .fb-msg {
            padding: 9px 12px;
            border-radius: 12px;
            font-size: 13.5px;
            line-height: 1.5;
            max-width: 92%;
            overflow-wrap: anywhere;
          }
          pf-chatbot .fb-msg.bot {
            align-self: flex-start;
            background: #1e293b;
            color: #f1f5f9;
            border: 1px solid #334155;
          }
          pf-chatbot .fb-msg.user {
            align-self: flex-end;
            background: #2563eb;
            color: #ffffff;
            border: 1px solid #3b82f6;
          }
          pf-chatbot .fb-msg code {
            background: #0f172a;
            padding: 1px 5px;
            border-radius: 5px;
            font-size: 12px;
          }
          pf-chatbot .fb-links {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            margin-top: 8px;
          }
          pf-chatbot .fb-link {
            display: inline-flex;
            align-items: center;
            padding: 4px 9px;
            border-radius: 8px;
            background: #0f172a;
            color: #93c5fd;
            border: 1px solid #475569;
            font-size: 12px;
            font-weight: 600;
            text-decoration: none;
          }
          pf-chatbot .fb-link:hover {
            border-color: #93c5fd;
            color: #dbeafe;
          }
          pf-chatbot .fb-faqs {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            margin-top: 10px;
          }
          pf-chatbot .fb-faq {
            padding: 5px 10px;
            border-radius: 999px;
            border: 1px solid #475569;
            background: #0f172a;
            color: #e2e8f0;
            font-size: 12px;
            cursor: pointer;
            text-align: left;
          }
          pf-chatbot .fb-faq:hover {
            border-color: #60a5fa;
          }
          pf-chatbot .fb-form {
            display: flex;
            gap: 6px;
          }
          pf-chatbot .fb-in {
            flex: 1;
            min-width: 0;
            padding: 8px 11px;
            border-radius: 10px;
            border: 1px solid #475569;
            background: #1e293b;
            color: #f8fafc;
            font-size: 13.5px;
          }
          pf-chatbot .fb-send {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            padding: 8px 12px;
            border-radius: 10px;
            border: none;
            background: #2563eb;
            color: #ffffff;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
          }
          pf-chatbot .fb-send:hover {
            background: #1d4ed8;
          }
        </style>

        <button type="button" class="fb-fab" aria-label="Buka FindBot">
          ${ICON_BOT}
          <span>FindBot</span>
        </button>

        <div class="fb-win" role="dialog" aria-label="FindBot Perpustakaan UM">
          <div class="fb-hd">
            <div class="fb-brand">
              ${ICON_BOT}
              <div>
                <strong>FindBot</strong>
                <small>Asisten Perpustakaan UM</small>
              </div>
            </div>
            <button type="button" class="fb-x" aria-label="Tutup">
              ${ICON_CLOSE}
            </button>
          </div>

          <div class="fb-body">
            <div class="fb-log"></div>
            <form class="fb-form">
              <input type="text" class="fb-in" placeholder="Ketik pertanyaan Anda…" aria-label="Ketik pertanyaan Anda">
              <button type="submit" class="fb-send">
                ${ICON_SEND}
                <span>Kirim</span>
              </button>
            </form>
          </div>
        </div>
      `;

      const greet = findbotReply("");
      this.push("bot", greet.text, greet.links, true);
    }

    hideInitialFaqs() {
      if (this.faqUsed) return;
      this.faqUsed = true;
      this.querySelector(".fb-faqs")?.remove();
    }

    push(role, content, links = [], showFaqs = false) {
      const log = this.querySelector(".fb-log");
      if (!log) return;
      const div = document.createElement("div");
      div.className = `fb-msg ${role}`;

      if (role === "user") {
        div.textContent = String(content || "").trim();
      } else {
        const linksHtml = Array.isArray(links) && links.length
          ? `<div class="fb-links">${links.map(([lbl, href]) => `<a class="fb-link" href="${esc(href)}">${esc(lbl)} →</a>`).join("")}</div>`
          : "";
        const faqsHtml = showFaqs && !this.faqUsed
          ? `<div class="fb-faqs">${FINDBOT_FAQS.map((item, idx) => `<button type="button" class="fb-faq" data-idx="${idx}">${esc(item.q)}</button>`).join("")}</div>`
          : "";
        div.innerHTML = `<div>${content}</div>${linksHtml}${faqsHtml}`;
      }

      log.appendChild(div);
      log.scrollTop = log.scrollHeight;
    }

    ask(text) {
      const clean = String(text || "").trim();
      if (!clean) return;
      this.hideInitialFaqs();
      this.push("user", clean);
      const reply = findbotReply(clean);
      this.push("bot", reply.text, reply.links, false);
    }

    bind() {
      this.querySelector(".fb-fab")?.addEventListener("click", () => {
        this.setOpen(!this.isOpen);
      });

      this.querySelector(".fb-x")?.addEventListener("click", () => {
        this.setOpen(false);
      });

      this.addEventListener("click", (e) => {
        const faqBtn = e.target.closest(".fb-faq[data-idx]");
        if (faqBtn) {
          const item = FINDBOT_FAQS[Number(faqBtn.getAttribute("data-idx"))];
          if (!item) return;
          this.hideInitialFaqs();
          this.push("user", item.q);
          this.push("bot", item.a, item.links, false);
          return;
        }

        if (window.innerWidth < 600 && e.target.closest('.fb-link[href^="#"]')) {
          this.setOpen(false);
        }
      });

      const form = this.querySelector(".fb-form");
      const input = this.querySelector(".fb-in");
      form?.addEventListener("submit", (e) => {
        e.preventDefault();
        const val = input?.value.trim() || "";
        if (!val) return;
        this.ask(val);
        if (input) {
          input.value = "";
          input.focus();
        }
      });
    }

    sync() {
      const win = this.querySelector(".fb-win");
      if (win) {
        win.hidden = !this.isOpen;
      }
    }
  }

  if (!customElements.get("pf-chatbot")) {
    customElements.define("pf-chatbot", PfChatbot);
  }

  window.findbotReply = findbotReply;
  window.FINDBOT_FAQS = FINDBOT_FAQS;
  window.openChat = function () {
    document.querySelector("pf-chatbot")?.setOpen(true);
  };
  window.drawBot = function () {
    document.querySelector("pf-chatbot")?.setOpen(true);
  };
})();