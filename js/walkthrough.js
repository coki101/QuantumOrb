/* Each schematic uses fixed illustrative values, independent of the token configuration. */
(() => {
  "use strict";
  const blue = "#92d2ff", gold = "#efc77d", teal = "#86d9c8";
  const stages = [
    {
      topic: "Distribution", title: "Read the largest holders.",
      detail: "Inspect the top 20 addresses against the tradable supply, excluding pools, lockers, burn addresses and the bonding curve.",
      question: "Who holds the supply that can actually be sold?",
      alt: "Illustrative distribution. Five example wallets hold 18, 12, 9, 6 and 4 percent.",
      art: holders
    },
    {
      topic: "Connections", title: "Connect related wallets.",
      detail: "Examine transfers between holders and look for evidence of common control. Busy shared services are excluded as linking evidence.",
      question: "Could several addresses belong to the same operator?",
      alt: "Two groups of example wallets with transfers drawn between members.", art: links
    },
    {
      topic: "Early activity", title: "Follow the first buyers.",
      detail: "Review the first 20 buyers and compare their initial purchases with the tokens they still hold, sold or transferred.",
      question: "How much of each early position remains?",
      alt: "Three sample buyers retained 70, 35 and 90 percent of their original positions.", art: buyers
    },
    {
      topic: "Creator history", title: "Investigate the creator.",
      detail: "Review previous launches, early supply purchases and remaining developer holdings to put the current launch in context.",
      question: "Has this creator launched other tokens?",
      alt: "One creator wallet is connected to two earlier launches and its current launch.", art: creator
    },
    {
      topic: "Token controls", title: "Check powers and liquidity.",
      detail: "Inspect mint and freeze authorities, token settings and the accounts that control pool liquidity.",
      question: "Which permissions remain active?",
      alt: "Illustrative permissions list. Mint revoked, freeze revoked and metadata mutable.", art: permissions
    },
    {
      topic: "Sell pressure", title: "Stress-test the distribution.",
      detail: "Compare concentrated positions with pool reserves to estimate the impact of a sale at different sizes.",
      question: "What happens to the pool price when a large holder sells?",
      alt: "Example constant-product pool at zero fees. A sale equal to 20 percent of reserves lowers the spot price by 30.6 percent.", art: scenario
    },
    {
      topic: "Explained verdict", title: "Read the reasons behind the score.",
      detail: "Review the rule-based score from 0 to 100 when enough information is available. Red flags can override the numerical result.",
      question: "Which evidence supports the verdict, and what remains unknown?",
      alt: "An illustrative score of 64 on a scale from 0 to 100.", art: score
    }
  ];
  // SVG fragments contain only the fixed demo data defined in this module.
  function label(x, y, value, color = "#c2d4e4", size = 14, anchor = "start") {
    return '<text x="' + x + '" y="' + y + '" fill="' + color + '" font-family="Consolas,monospace" font-size="' + size + '" text-anchor="' + anchor + '">' + value + '</text>';
  }
  function line(x1, y1, x2, y2, color = "#354d63", width = 1) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + color + '" stroke-width="' + width + '"/>';
  }
  function rect(x, y, width, height, color, radius = 3) {
    return '<rect x="' + x + '" y="' + y + '" width="' + width + '" height="' + height + '" rx="' + radius + '" fill="' + color + '"/>';
  }
  function node(x, y, r, color) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 6) + '" fill="' + color + '" opacity=".1"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>';
  }
  function holders() {
    return label(16, 23, "SHARE OF TRADABLE SUPPLY") + [18, 12, 9, 6, 4].map((share, i) => {
      const y = 48 + i * 31;
      return label(16, y + 10, "W0" + (i + 1)) + rect(68, y, 298, 11, "#223447") +
        rect(68, y, share * 16, 11, i === 0 ? gold : blue) + label(428, y + 10, share + "%", "#d9e7f2", 14, "end");
    }).join("");
  }
  function links() {
    const clusters = [
      {color: blue, points: [[112,108],[47,73],[64,154],[161,55],[181,144]]},
      {color: gold, points: [[326,98],[263,57],[253,146],[380,54],[402,139]]}
    ];
    return clusters.map(({color, points}, group) => {
      const [x,y] = points[0];
      return points.slice(1).map(([a,b]) => line(x,y,a,b,color,1.3)).join("") +
        line(...points[1],...points[2],color) + line(...points[3],...points[4],color) +
        points.map(([a,b], i) => node(a,b,i === 0 ? 9 : 5,color)).join("") +
        label(x,192,group === 0 ? "GROUP A" : "GROUP B",color,13,"middle");
    }).join("");
  }
  function buyers() {
    return label(16,26,"INITIAL PURCHASE STILL HELD") + [70,35,90].map((share, i) => {
      const y = 49 + i * 51;
      return label(16,y + 15,"Buyer " + (i + 1)) + rect(106,y,250,18,"#293c4c") +
        rect(106,y,share * 2.5,18,[blue,gold,teal][i]) + label(430,y + 15,share + "%","#e0eaf4",15,"end");
    }).join("");
  }
  function creator() {
    return label(225,27,"CREATOR WALLET",blue,15,"middle") +
      [84,225,366].map((x,i) => line(225,67,x,135,i === 2 ? gold : "#6490ab",1.5) + node(x,140,11,i === 2 ? gold : blue) +
        label(x,180,["Launch A","Launch B","Current"][i],"#d4e2eb",15,"middle")).join("") + node(225,62,15,blue);
  }
  function permissions() {
    return [["Mint authority","Revoked"],["Freeze authority","Revoked"],["Metadata","Mutable"]].map(([name,value],i) => {
      const y = 35 + i * 59;
      return rect(14,y - 15,422,43,"#182738",5) + node(35,y + 6,3,i === 2 ? gold : teal) +
        label(54,y + 11,name) + label(416,y + 11,value,i === 2 ? gold : teal,14,"end");
    }).join("");
  }
  function scenario() {
    const chartX = q => 28 + q * 392;
    const chartY = q => 47 + 136 * (1 - 1 / (1 + q) ** 2) / .75;
    const points = Array.from({length: 51}, (_,i) => chartX(i/50) + "," + chartY(i/50));
    return label(20,25,"SPOT PRICE AFTER SALE") + [60,100,140,180].map(y => line(25,y,424,y)).join("") +
      '<polyline points="' + points.join(" ") + '" fill="none" stroke="' + blue + '" stroke-width="3"/>' +
      node(chartX(.2),chartY(.2),6,gold) + label(124,chartY(.2) - 13,"−30.6%",gold,18) +
      label(27,203,"0% sold") + label(421,203,"100% sold","#c2d4e4",14,"end");
  }
  function score() {
    const ticks = Array.from({length: 35}, (_,i) => {
      const angle = Math.PI + Math.PI * i / 34;
      return line(225 + Math.cos(angle)*111,158 + Math.sin(angle)*111,225 + Math.cos(angle)*124,158 + Math.sin(angle)*124,i/34 <= .64 ? blue : "#384d61",3.5);
    }).join("");
    return ticks + label(225,145,"64",blue,56,"middle") + label(225,169,"SAMPLE SCORE","#c2d4e4",13,"middle") +
      label(101,188,"0") + label(349,188,"100","#c2d4e4",14,"end");
  }
  const buttons = Array.from(document.querySelectorAll("[data-walk]"));
  const visual = document.getElementById("walk-visual");
  const previous = document.getElementById("walk-prev"), next = document.getElementById("walk-next");
  let current = 0;
  function show(index) {
    current = index;
    const stage = stages[index];
    document.getElementById("walk-kicker").textContent = stage.topic;
    document.getElementById("walk-title").textContent = stage.title;
    document.getElementById("walk-description").textContent = stage.detail;
    document.getElementById("walk-question").textContent = stage.question;
    document.getElementById("walk-index").textContent = "0" + (index + 1) + " / 07";
    visual.innerHTML = stage.art();
    visual.setAttribute("aria-label", stage.alt);
    buttons.forEach((button,i) => button.setAttribute("aria-pressed", String(i === index)));
    previous.disabled = index === 0;
    next.textContent = index === stages.length - 1 ? "Restart walkthrough" : "Next stage";
  }
  buttons.forEach((button,index) => button.addEventListener("click", () => show(index)));
  previous.addEventListener("click", () => show(Math.max(0,current - 1)));
  next.addEventListener("click", () => show((current + 1) % stages.length));
  show(0);
})();
