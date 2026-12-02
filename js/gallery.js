// Each thumbnail remains a direct link to its full-size image without JavaScript.
(() => {
  "use strict";
  const viewer = document.getElementById("art-viewer");
  if (!viewer || typeof viewer.showModal !== "function") return;

  const title = document.getElementById("art-title");
  const fullImage = document.getElementById("art-full");

  document.querySelectorAll(".art-link").forEach(link => {
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      title.textContent = link.dataset.artTitle;
      fullImage.alt = link.querySelector("img").alt;
      fullImage.src = link.href;
      viewer.showModal();
    });
  });

  // Only clicks outside the artwork and toolbar should dismiss the backdrop.
  viewer.addEventListener("click", event => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) viewer.close();
  });
  viewer.addEventListener("close", () => fullImage.removeAttribute("src"));
})();
