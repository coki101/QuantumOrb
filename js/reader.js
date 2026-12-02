/* Educational diagrams use fixed example data. The real scanner runs in the app. */
(() => {
  "use strict";
  function shape(parent, tag, attributes, label) {
    const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    if (label !== undefined) element.textContent = label;
    parent.append(element);
    return element;
  }
  function dot(parent, x, y, radius, attributes) {
    return shape(parent, "circle", {cx: x, cy: y, r: radius, ...attributes});
  }
  const map = document.getElementById("map");
  const groups = [
    {x: 86, y: 80, color: "#78d8ff"}, {x: 219, y: 140, color: "#ecc371"},
    {x: 345, y: 75, color: "#81a3ff"}, {x: 465, y: 137, color: "#8cdcc9"}
  ];
  const captions = {
    wallets: "20 wallet addresses in the sample",
    links: "Transfers connect five wallets in each colour group",
    operators: "4 groups of linked wallets in the sample"
  };
  const mapViews = ["wallets", "links", "operators"];
  const mapNotes = {
    wallets: "An address count alone cannot show how many people control the supply.",
    links: "Transfers link the addresses into four groups. Shared services alone would be insufficient evidence.",
    operators: "Twenty addresses now represent four possible operators. On-chain attribution remains uncertain."
  };
  let currentView = 0;
  function renderMap(view) {
    currentView = mapViews.indexOf(view);
    document.getElementById("case-count").textContent = view === "operators" ? "4" : "20";
    document.getElementById("case-caption").textContent = view === "operators" ? "Illustrative operators" : "Wallet addresses";
    document.getElementById("case-next").textContent = ["Reveal links", "Reveal operators", "Replay case"][currentView];
    document.getElementById("case-text").textContent = mapNotes[view];
    const fragment = document.createDocumentFragment();
    for (let x = 7; x < 540; x += 16) {
      for (let y = 8; y < 220; y += 16) dot(fragment, x, y, .7, {fill: "#294052"});
    }
    groups.forEach((group, groupIndex) => {
      if (view === "operators") {
        dot(fragment, group.x, group.y, 37, {fill: group.color, "fill-opacity": .035, stroke: group.color, "stroke-dasharray": "2 6", "stroke-opacity": .55});
        dot(fragment, group.x, group.y, 21, {fill: group.color, "fill-opacity": .14, stroke: group.color});
        shape(fragment, "text", {x: group.x, y: group.y + 5, "text-anchor": "middle", fill: "#ebf5ff", "font-family": "monospace", "font-size": 14}, String.fromCharCode(65 + groupIndex));
        return;
      }
      const points = Array.from({length: 5}, (_, index) => {
        if (view === "wallets") return {x: 58 + index * 106, y: 35 + groupIndex * 50};
        const angle = index * 2 * Math.PI / 5 + groupIndex * .7;
        const radius = index % 2 ? 40 : 54;
        return {x: group.x + Math.cos(angle) * radius, y: group.y + Math.sin(angle) * radius};
      });
      const color = view === "links" ? group.color : "#8bcfff";
      if (view === "links") {
        // Each segment represents a transfer between two sample addresses.
        for (const [a, b] of [[0, 1], [1, 2], [1, 3], [3, 4], [4, 0]]) {
          shape(fragment, "line", {x1: points[a].x, y1: points[a].y, x2: points[b].x, y2: points[b].y, stroke: color, "stroke-opacity": .55});
        }
      }
      points.forEach(({x, y}, index) => {
        dot(fragment, x, y, 10, {fill: color, "fill-opacity": .10});
        const point = dot(fragment, x, y, index === 1 ? 5 : 3.8, {fill: color});
        shape(point, "title", {}, "Sample wallet " + (groupIndex * 5 + index + 1));
      });
    });
    map.replaceChildren(fragment);
    map.setAttribute("aria-label", captions[view]);
    document.getElementById("map-caption").textContent = captions[view];
    document.querySelectorAll("[data-map]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.map === view)));
  }
  document.querySelectorAll("[data-map]").forEach(button => button.addEventListener("click", () => renderMap(button.dataset.map)));
  document.getElementById("case-next").addEventListener("click", () => renderMap(mapViews[(currentView + 1) % mapViews.length]));
  renderMap("wallets");

  // Constant-product pool with zero fees. Relative marginal price after a sale = (1 + q)^-2.
  const chart = document.getElementById("curve");
  const slider = document.getElementById("sell-size");
  const decline = q => 1 - 1 / (1 + q) ** 2;
  const x = q => 9 + q * 454;
  const y = q => 12 + decline(q) * 157;
  [0, .25, .5, .75].forEach(tick => shape(chart, "line", {x1: 9, x2: 463, y1: 12 + tick * 157, y2: 12 + tick * 157, stroke: "#2b3c4d", "stroke-dasharray": "2 5"}));
  const path = Array.from({length: 81}, (_, i) => (i ? "L" : "M") + x(i / 80) + "," + y(i / 80)).join(" ");
  shape(chart, "path", {d: path + " L463,148 L9,148 Z", fill: "#80c9ff", "fill-opacity": .065});
  shape(chart, "path", {d: path, fill: "none", stroke: "#8ad7fc", "stroke-width": 2.5});
  const marker = dot(chart, 0, 0, 5, {fill: "#ecc371", stroke: "#101824", "stroke-width": 2});
  function updateScenario() {
    const q = Number(slider.value) / 100;
    const value = (q ? "−" : "") + (decline(q) * 100).toFixed(1) + "%";
    document.getElementById("sale-value").value = slider.value + "%";
    document.getElementById("impact").textContent = value;
    marker.setAttribute("cx", x(q));
    marker.setAttribute("cy", y(q));
    chart.setAttribute("aria-label", "Example change in spot price: " + value);
    slider.setAttribute("aria-valuetext", slider.value + "% of reserve, price change " + value);
  }
  slider.addEventListener("input", updateScenario);
  updateScenario();
})();

