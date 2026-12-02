/* All token references are populated from config.js at startup. */
(() => {
  "use strict";
  const config = window.QUANTUMORB_CONFIG;
  const address = document.getElementById("contract-value");
  const copy = document.getElementById("copy-ca");
  const toast = document.getElementById("toast");
  let toastTimer;
  let iconTimer;

  function notify(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("shown");
    toastTimer = setTimeout(() => toast.classList.remove("shown"), 2600);
  }
  window.addEventListener("orb-notice", event => notify(event.detail));

  const validContract = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(config.contract);
  function configureLinks(selector, value) {
    let url;
    try { url = new URL(value); } catch { /* Leave unconfigured destinations disabled. */ }
    document.querySelectorAll(selector).forEach(link => {
      if (url && url.protocol === "https:") link.href = url.href;
      else {
        link.removeAttribute("href");
        link.setAttribute("aria-disabled", "true");
      }
    });
  }

  address.textContent = validContract ? config.contract : "Contract address not configured";
  copy.disabled = !validContract;
  document.querySelectorAll("[data-ticker]").forEach(el => {
    el.textContent = "$" + config.ticker.replace(/^\$/, "");
  });
  configureLinks("[data-app]", config.appUrl);
  configureLinks("[data-buy]", validContract ? config.buyUrl : "");

  const progress = document.querySelector(".scroll-progress");
  function updateProgress() {
    const distance = document.documentElement.scrollHeight - innerHeight;
    const fraction = distance > 0 ? Math.max(0, Math.min(1, scrollY / distance)) : 0;
    progress.style.transform = "scaleX(" + fraction + ")";
  }
  window.addEventListener("scroll", updateProgress, {passive: true});
  window.addEventListener("resize", updateProgress);
  updateProgress();

  // The selection fallback also works on local HTTP where Clipboard API may be absent.
  copy.addEventListener("click", async () => {
    let written = false;
    try {
      await navigator.clipboard.writeText(config.contract);
      written = true;
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(address);
      selection.removeAllRanges();
      selection.addRange(range);
      try { written = document.execCommand("copy"); } catch { /* Leave the text selected. */ }
      if (written) selection.removeAllRanges();
    }
    if (written) {
      clearTimeout(iconTimer);
      copy.querySelector("use").setAttribute("href", "#check");
      iconTimer = setTimeout(() => copy.querySelector("use").setAttribute("href", "#copy"), 2000);
    }
    notify(written ? "Contract address copied" : "Address selected. Use your device’s Copy command.");
  });
})();

