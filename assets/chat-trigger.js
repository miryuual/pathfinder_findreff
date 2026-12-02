document.addEventListener("click", (e) => {
  const trigger = e.target.closest("[data-chat]");
  if (!trigger) return;
  const bot = document.querySelector("pf-chatbot");
  if (bot && typeof bot.setOpen === "function") {
    e.preventDefault();
    bot.setOpen(true);
  }
});