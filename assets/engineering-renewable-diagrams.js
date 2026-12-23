(function () {
  "use strict";
  const tools = {
    "battery-charging-time-calculator": {
      title: "Battery charging path", subtitle: "Follow capacity and charging current to the estimated charge time.",
      flow: "CHARGER  →  BATTERY  →  CHARGE TIME",
      fields: [["v0", "Capacity", "Ah"], ["v1", "Charging current", "A"], ["v2", "Charge factor", "×"]],
      symbol: "charge"
    },
    "battery-energy-calculator": {
      title: "Stored battery energy", subtitle: "See the voltage and capacity behind the energy estimate.",
      flow: "VOLTAGE  ×  CAPACITY  →  ENERGY",
      fields: [["v0", "Nominal voltage", "V"], ["v1", "Capacity", "Ah"]],
      symbol: "battery"
    },
    "cable-voltage-drop-calculator": {
      title: "Cable voltage path", subtitle: "Trace current through the cable run to its estimated voltage drop.",
      flow: "SOURCE  →  CABLE RUN  →  VOLTAGE DROP",
      fields: [["v0", "Current", "A"], ["v1", "One-way length", "m"], ["v2", "Cable area", "mm²"]],
      symbol: "cable"
    },
    "dc-motor-speed-calculator": {
      title: "DC motor speed", subtitle: "Connect back EMF and the speed constant to estimated shaft speed.",
      flow: "BACK EMF  ×  SPEED CONSTANT  →  RPM",
      fields: [["v0", "Back EMF", "V"], ["v1", "Speed constant", "rpm/V"]],
      symbol: "motor"
    },
    "fuse-size-estimator": {
      title: "Fuse sizing path", subtitle: "See how continuous current and design factor inform the estimate.",
      flow: "CONTINUOUS CURRENT  ×  DESIGN FACTOR  →  FUSE ESTIMATE",
      fields: [["v0", "Continuous current", "A"], ["v1", "Design factor", "×"]],
      symbol: "fuse"
    },
    "gear-ratio-calculator": {
      title: "Gear relationship", subtitle: "Compare driver and driven tooth counts with the resulting ratio.",
      flow: "DRIVER GEAR  →  DRIVEN GEAR  →  RATIO",
      fields: [["v0", "Driven gear teeth", "teeth"], ["v1", "Driver gear teeth", "teeth"]],
      symbol: "gears"
    },
    "hydraulic-pressure-calculator": {
      title: "Hydraulic pressure path", subtitle: "See force acting across piston area to produce pressure.",
      flow: "FORCE  ÷  PISTON AREA  →  PRESSURE",
      fields: [["v0", "Force", "N"], ["v1", "Area", "m²"]],
      symbol: "piston"
    },
    "inverter-runtime-calculator": {
      title: "Inverter power path", subtitle: "Follow battery energy through inverter efficiency to the load runtime.",
      flow: "BATTERY  →  INVERTER  →  LOAD",
      fields: [["v0", "Battery voltage", "V"], ["v1", "Capacity", "Ah"], ["v2", "Load", "W"], ["v3", "Efficiency", ""]],
      symbol: "inverter"
    },
    "mechanical-efficiency-calculator": {
      title: "Mechanical power flow", subtitle: "Compare useful output power with the input power supplied.",
      flow: "INPUT POWER  →  MACHINE  →  USEFUL OUTPUT",
      fields: [["v0", "Output power", "W"], ["v1", "Input power", "W"]],
      symbol: "efficiency"
    },
    "motor-torque-calculator": {
      title: "Motor torque path", subtitle: "Connect motor power and rotational speed to shaft torque.",
      flow: "POWER  +  ROTATION SPEED  →  TORQUE",
      fields: [["v0", "Power", "W"], ["v1", "Speed", "rpm"]],
      symbol: "torque"
    },
    "pump-hydraulic-power-calculator": {
      title: "Pump power path", subtitle: "Relate pressure difference and flow rate to hydraulic power.",
      flow: "PRESSURE  ×  FLOW  →  HYDRAULIC POWER",
      fields: [["v0", "Pressure difference", "Pa"], ["v1", "Flow rate", "m³/s"]],
      symbol: "pump"
    },
    "solar-battery-backup-calculator": {
      title: "Solar battery backup", subtitle: "Connect load, backup duration and usable battery energy.",
      flow: "LOAD  +  BACKUP TIME  →  BATTERY CAPACITY",
      fields: [["v0", "Load power", "W"], ["v1", "Backup time", "h"], ["v2", "Battery voltage", "V"], ["v3", "Usable fraction", ""]],
      symbol: "solarBattery"
    },
    "solar-charge-controller-calculator": {
      title: "Solar charging path", subtitle: "Follow array power through the controller to battery current.",
      flow: "SOLAR ARRAY  →  CONTROLLER  →  BATTERY",
      fields: [["v0", "Array power", "W"], ["v1", "Battery voltage", "V"], ["v2", "Safety factor", "×"]],
      symbol: "controller"
    },
    "solar-panel-size-calculator": {
      title: "Solar array sizing", subtitle: "Relate daily energy, sun hours and system efficiency to array power.",
      flow: "DAILY ENERGY  →  SUN HOURS  →  ARRAY SIZE",
      fields: [["v0", "Daily energy", "Wh/day"], ["v1", "Peak sun hours", "h/day"], ["v2", "System efficiency", ""]],
      symbol: "solarPanel"
    }
  };
  const slug = location.pathname.split("/").pop().replace(/\.html$/i, "");
  const config = tools[slug];
  if (!config) return;

  const result = document.getElementById("calcResult");
  const calculator = result && result.closest(".calculator");
  if (!calculator) return;
  const anchor = document.createElement("div");
  anchor.setAttribute("data-renewable-diagram", "true");
  calculator.insertBefore(anchor, result.nextSibling);

  const panel = document.createElement("section");
  panel.className = "er-diagram";
  panel.setAttribute("aria-labelledby", "er-diagram-title");
  panel.innerHTML =
    '<header class="er-diagram-head"><div><h2 id="er-diagram-title"></h2><p></p></div>' +
    '<div class="er-diagram-actions" aria-label="Diagram actions">' +
    '<button type="button" data-er-download aria-label="Download diagram as PNG" title="Download PNG"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0 5-5m-5 5-5-5M5 17v3h14v-3"/></svg></button>' +
    '<button type="button" data-er-print aria-label="Print diagram" title="Print diagram"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8V3h10v5M6 17H4V9h16v8h-2M7 14h10v7H7zM17 11h.01"/></svg></button>' +
    '</div></header><div class="er-art"><svg class="er-svg" viewBox="0 0 760 440" role="img" aria-labelledby="er-svg-title er-svg-desc"></svg>' +
    '<div class="er-mobile-flow"></div><div class="er-tooltip" role="tooltip" hidden><span></span><i aria-hidden="true"></i></div></div>' +
    '<p class="er-diagram-status" aria-live="polite">Enter values and select Calculate to populate the diagram.</p>';
  anchor.appendChild(panel);
  panel.querySelector("h2").textContent = config.title;
  panel.querySelector(".er-diagram-head p").textContent = config.subtitle;

  const svg = panel.querySelector(".er-svg");
  const art = panel.querySelector(".er-art");
  const tip = panel.querySelector(".er-tooltip");
  const tipText = tip.querySelector("span");
  let touchActive = false;
  let touchTimer = 0;
  const esc = function (value) {
    return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  };
  const short = function (value, max) {
    const clean = String(value == null || value === "" ? "—" : value).replace(/\s+/g, " ").trim();
    return clean.length > max ? clean.slice(0, max - 1) + "…" : clean;
  };
  const input = function (id) {
    const field = document.getElementById(id);
    return field ? String(field.value || "").trim() : "";
  };
  const resultText = function () {
    return String(result.innerText || result.textContent || "").trim();
  };
  const text = function (x, y, value, cls, size, anchorText) {
    return '<text x="' + x + '" y="' + y + '" class="' + (cls || "er-ink") + '" font-size="' +
      (size || 24) + '" text-anchor="' + (anchorText || "middle") + '">' + esc(value) + "</text>";
  };
  const valueGroup = function (x, y, w, h, label, shown, exact, secondary) {
    const desc = label + ": " + String(exact == null || exact === "" ? "not calculated" : exact);
    const active = exact != null && exact !== "";
    return '<g class="' + (active ? "er-value " : "") + 'er-value-card' + (secondary ? " er-secondary-card" : "") + '"' +
      (active ? ' tabindex="0" role="group" aria-label="' + esc(desc) + '" data-er-value="' + esc(desc) + '"' : "") + '>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="17" class="er-card-bg"/>' +
      text(x + w / 2, y + 29, label.toUpperCase(), "er-label", 15) +
      text(x + w / 2, y + 61, short(shown, w < 190 ? 15 : 24), "er-value-text", w < 190 ? 21 : 24) +
      "</g>";
  };
  const line = function (x1, y1, x2, y2, cls) {
    return '<path d="M' + x1 + " " + y1 + " L" + x2 + " " + y2 + '" class="' + (cls || "er-flow-line") + '"/>';
  };
  const processVisual = function () {
    const commonStart = '<g class="er-schematic">';
    const visuals = {
      charge: '<path d="M180 179h62v53h-62zM196 165v14m30-14v14m-15 53v18m-12 13h24" class="er-outline"/><path d="M211 190l-9 18h11l-6 15 19-23h-12l6-10z" class="er-primary-fill"/><rect x="472" y="173" width="92" height="86" rx="14" class="er-outline"/><rect x="504" y="164" width="28" height="9" rx="3" class="er-primary-fill"/><path d="M489 211h58" class="er-energy-line"/><path d="M489 229h40" class="er-energy-line"/>' +
        text(211, 290, "CHARGER", "er-label", 16) + text(518, 290, "BATTERY", "er-label", 16),
      battery: '<rect x="275" y="163" width="210" height="105" rx="19" class="er-outline"/><rect x="337" y="148" width="85" height="15" rx="5" class="er-primary-fill"/><path d="M380 178l-27 39h27l-12 29 46-48h-29l16-20z" class="er-primary-fill"/>' +
        text(380, 302, "VOLTAGE  ·  CAPACITY", "er-label", 17),
      cable: '<path d="M124 193h86c28 0 28 54 56 54h226c28 0 28-54 56-54h88" class="er-cable"/><path d="M154 180v26m-12-13h24M606 180v26m-12-13h24" class="er-outline"/><path d="M274 223h198" class="er-energy-line"/><path d="M310 216l-8 7 8 7m125-14 8 7-8 7" class="er-primary-stroke"/>' +
        text(380, 301, "CURRENT THROUGH CABLE RUN", "er-label", 16),
      motor: '<rect x="279" y="167" width="192" height="112" rx="28" class="er-outline"/><circle cx="375" cy="223" r="41" class="er-secondary-fill"/><circle cx="375" cy="223" r="19" class="er-outline"/><path d="M471 207h42v32h-42m-192-18h-35m324 0h28" class="er-outline"/><path d="M375 182v-22m0 104v16" class="er-energy-line"/>' +
        text(375, 306, "DC MOTOR  ·  SHAFT SPEED", "er-label", 16),
      fuse: '<path d="M112 220h200m136 0h200" class="er-cable"/><rect x="312" y="189" width="136" height="62" rx="29" class="er-outline"/><path d="M334 220h92m-72-17 20 17-20 17m48-34-20 17 20 17" class="er-energy-line"/><circle cx="112" cy="220" r="8" class="er-primary-fill"/><circle cx="648" cy="220" r="8" class="er-primary-fill"/>' +
        text(380, 294, "PROTECTIVE FUSE", "er-label", 16),
      gears: '<circle cx="301" cy="220" r="76" class="er-gear"/><circle cx="301" cy="220" r="27" class="er-outline"/><circle cx="458" cy="220" r="54" class="er-gear er-gear-small"/><circle cx="458" cy="220" r="20" class="er-outline"/><path d="M290 137v24m22-24v24m-92 72h24m-24 22h24m58 53v-24m22 24v-24m90-99h23m-23 22h23m-77 78v-20m20 20v-20" class="er-gear-tooth"/>' +
        text(301, 225, "DRIVER", "er-label", 14) + text(458, 225, "DRIVEN", "er-label", 13),
      piston: '<path d="M250 155h260v25H250zm30 25h200v89H280z" class="er-outline"/><rect x="297" y="216" width="166" height="28" rx="4" class="er-primary-fill"/><path d="M380 244v43m-20 0h40m-105-111-18-23m206 23 18-23" class="er-energy-line"/><path d="M380 206v-22m-10 10 10-10 10 10" class="er-primary-stroke"/>' +
        text(380, 319, "PISTON AREA", "er-label", 16),
      inverter: '<rect x="96" y="177" width="117" height="86" rx="15" class="er-outline"/><rect x="124" y="165" width="60" height="12" rx="4" class="er-primary-fill"/><rect x="321" y="160" width="118" height="113" rx="16" class="er-outline"/><path d="M350 191h60m-60 23h60m-60 23h38" class="er-energy-line"/><path d="M526 186v77m27-77v77m-40-54h53m-53 27h53" class="er-outline"/><path d="M213 220h94m132 0h74" class="er-flow-line"/>' +
        text(154, 300, "BATTERY", "er-label", 15) + text(380, 300, "INVERTER", "er-label", 15) + text(553, 300, "LOAD", "er-label", 15),
      efficiency: '<path d="M104 220h145m262 0h145" class="er-flow-line"/><rect x="248" y="166" width="264" height="108" rx="28" class="er-outline"/><circle cx="380" cy="220" r="35" class="er-secondary-fill"/><path d="M380 199v42m-21-21h42" class="er-outline"/><path d="M164 205l16 15-16 15m432-30-16 15 16 15" class="er-primary-stroke"/>' +
        text(176, 285, "INPUT", "er-label", 15) + text(584, 285, "OUTPUT", "er-label", 15),
      torque: '<path d="M155 221h450" class="er-shaft"/><circle cx="380" cy="221" r="56" class="er-outline"/><circle cx="380" cy="221" r="16" class="er-primary-fill"/><path d="M380 165v-37m0 186v-37m-56-56h-37m186 0h-37" class="er-energy-line"/><path d="M329 172a72 72 0 0 1 96-5m6 13 2-19-17 7" class="er-primary-stroke"/>' +
        text(380, 309, "ROTATING SHAFT", "er-label", 16),
      pump: '<path d="M125 186h128v68H125zm382 0h128v68H507z" class="er-outline"/><circle cx="380" cy="220" r="67" class="er-outline"/><path d="M380 177c35 0 53 37 27 62-18 17-47 9-50-12-2-17 14-30 29-25m-6-25v-24" class="er-primary-stroke"/><path d="M253 220h60m134 0h60" class="er-flow-line"/>' +
        text(189, 293, "PRESSURE", "er-label", 15) + text(571, 293, "FLOW", "er-label", 15),
      solarBattery: '<circle cx="169" cy="190" r="26" class="er-sun"/><path d="M169 148v-14m0 112v-14m-42-42h-14m112 0h-14m-71-29-10-10m79 79-10-10m0-59 10-10m-79 79 10-10" class="er-sun-ray"/><path d="M229 204l56 0m178 0h75" class="er-flow-line"/><path d="M299 176h134v69H299z" class="er-outline"/><path d="M319 192h94m-94 17h94m-94 17h94" class="er-energy-line"/><rect x="544" y="178" width="93" height="75" rx="12" class="er-outline"/><rect x="573" y="168" width="35" height="10" rx="4" class="er-primary-fill"/>' +
        text(366, 292, "SOLAR ARRAY", "er-label", 15) + text(590, 292, "BATTERY", "er-label", 15),
      controller: '<path d="M104 220h111m430 0h110" class="er-flow-line"/><path d="M230 182h104l20 76H210z" class="er-outline"/><path d="M248 198h69m-61 18h53m-44 18h36" class="er-energy-line"/><rect x="353" y="165" width="132" height="108" rx="17" class="er-outline"/><rect x="374" y="186" width="90" height="39" rx="8" class="er-secondary-fill"/><circle cx="378" cy="246" r="5" class="er-primary-fill"/><circle cx="397" cy="246" r="5" class="er-primary-fill"/><rect x="526" y="183" width="104" height="73" rx="12" class="er-outline"/><rect x="561" y="173" width="34" height="10" rx="4" class="er-primary-fill"/>' +
        text(277, 300, "ARRAY", "er-label", 14) + text(419, 300, "CONTROLLER", "er-label", 14) + text(578, 300, "BATTERY", "er-label", 14),
      solarPanel: '<circle cx="380" cy="165" r="36" class="er-sun"/><path d="M380 112v-22m0 128v-20m-53-33h-23m129 0h-22m-90-38-16-16m91 91-16-16m0-59 16-16m-91 91 16-16" class="er-sun-ray"/><path d="M169 223h420l-34 70H203z" class="er-panel"/><path d="M221 239h337m-321 17h305m-289 17h273m-226-49-18 66m88-66-8 66m78-66 3 66m78-66 13 66" class="er-panel-grid"/><path d="M250 302h260" class="er-outline"/>' +
        text(380, 325, "SOLAR ARRAY", "er-label", 16)
    };
    return commonStart + (visuals[config.symbol] || "") + "</g>";
  };
  function buildSVG(snapshot) {
    const svgTitle = config.title;
    const desc = config.flow + (snapshot ? ". Diagram reflects the latest successful calculation." : ". Values appear after Calculate.");
    const count = config.fields.length;
    const cardW = count === 4 ? 166 : count === 3 ? 215 : 290;
    const gap = count === 4 ? 18 : count === 3 ? 28 : 40;
    const total = count * cardW + (count - 1) * gap;
    const startX = (760 - total) / 2;
    let content = "";
    config.fields.forEach(function (field, index) {
      const raw = snapshot ? input(field[0]) : "";
      const display = raw ? raw + (field[2] ? " " + field[2] : "") : "—";
      const exact = snapshot ? field[1] + ": " + display : "";
      content += valueGroup(startX + index * (cardW + gap), 25, cardW, 80, field[1], display, exact, index % 2 === 1);
    });
    content += processVisual();
    const resultValue = snapshot ? resultText() : "Calculate to show result";
    content += '<g class="' + (snapshot ? "er-value " : "") + 'er-result-card"' +
      (snapshot ? ' tabindex="0" role="group" aria-label="' + esc("Calculated result: " + resultValue) +
        '" data-er-value="' + esc("Calculated result: " + resultValue) + '"' : "") + '>' +
      '<rect x="135" y="337" width="490" height="82" rx="18" class="er-result-bg"/>' +
      text(380, 363, "CALCULATED RESULT", "er-result-label", 15) +
      text(380, 399, snapshot ? short(resultValue, 34) : "Press Calculate", "er-result-text", 22) + "</g>";
    svg.innerHTML = '<title id="er-svg-title">' + esc(svgTitle) + '</title><desc id="er-svg-desc">' +
      esc(desc) + '</desc><defs><marker id="er-arrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">' +
      '<path d="M0 0 L10 5 L0 10z" class="er-arrow-tip"/></marker></defs><rect x="0" y="0" width="760" height="440" rx="20" class="er-bg"/>' +
      '<path d="M30 121 H730" class="er-divider"/>' + content;
    const rows = config.fields.map(function (field) {
      const raw = snapshot ? input(field[0]) : "";
      return { label: field[1], value: raw ? raw + (field[2] ? " " + field[2] : "") : "—",
        exact: snapshot ? field[1] + ": " + raw + (field[2] ? " " + field[2] : "") : "" };
    });
    rows.push({ label: "Calculated result", value: snapshot ? short(resultValue, 84) : "Press Calculate to reveal", exact: snapshot ? "Calculated result: " + resultValue : "" });
    panel.querySelector(".er-mobile-flow").innerHTML = '<div class="er-mobile-steps">' +
      rows.map(function (row, index) {
        const active = !!row.exact;
        return '<div class="er-mobile-step"><span>' + esc(row.label) + '</span><strong' +
          (active ? ' class="er-value" tabindex="0" role="group" aria-label="' + esc(row.exact) +
            '" data-er-value="' + esc(row.exact) + '"' : "") + '>' + esc(short(row.value, 80)) +
          '</strong></div>' + (index < rows.length - 1 ? '<div class="er-mobile-connector" aria-hidden="true"></div>' : "");
      }).join("") + '<p class="er-mobile-flow-label">' + esc(config.flow) + "</p></div>";
  }
  function hideTip() {
    tip.hidden = true;
    panel.removeAttribute("data-er-tooltip-below");
    panel.removeAttribute("data-er-tooltip-open");
  }
  function showTip(target, clientX, clientY) {
    if (!target || !target.hasAttribute("data-er-value")) return;
    const box = art.getBoundingClientRect();
    const targetBox = target.getBoundingClientRect();
    const x = Number.isFinite(clientX) ? clientX - box.left : targetBox.left + targetBox.width / 2 - box.left;
    const y = Number.isFinite(clientY) ? clientY - box.top : targetBox.top - box.top;
    const left = Math.max(8, Math.min(art.clientWidth - 238, x + 12));
    const above = y > 72;
    tipText.textContent = target.getAttribute("data-er-value");
    tip.style.left = left + "px";
    tip.style.top = Math.max(8, Math.min(art.clientHeight - 62, above ? y - 54 : y + 18)) + "px";
    tip.style.setProperty("--er-arrow-x", Math.max(12, Math.min(210, x - left)) + "px");
    panel.dataset.erTooltipBelow = above ? "false" : "true";
    panel.dataset.erTooltipOpen = "true";
    tip.hidden = false;
  }
  panel.addEventListener("pointerover", function (event) {
    const target = event.target.closest && event.target.closest("[data-er-value]");
    if (target) showTip(target, event.clientX, event.clientY);
  });
  panel.addEventListener("pointermove", function (event) {
    const target = event.target.closest && event.target.closest("[data-er-value]");
    if (target && !tip.hidden) showTip(target, event.clientX, event.clientY);
  });
  panel.addEventListener("pointerout", function (event) {
    if (event.relatedTarget && panel.contains(event.relatedTarget)) return;
    if (touchActive) return;
    if (!panel.querySelector(":focus[data-er-value]")) hideTip();
  });
  panel.addEventListener("pointerdown", function (event) {
    if (event.pointerType !== "touch") return;
    const target = event.target.closest && event.target.closest("[data-er-value]");
    if (!target) return;
    touchActive = true;
    showTip(target, event.clientX, event.clientY);
    window.clearTimeout(touchTimer);
    touchTimer = window.setTimeout(function () {
      touchActive = false;
      if (!panel.querySelector(":focus[data-er-value]")) hideTip();
    }, 2800);
  });
  panel.addEventListener("focusin", function (event) {
    const target = event.target.closest && event.target.closest("[data-er-value]");
    if (target) showTip(target);
  });
  panel.addEventListener("focusout", function (event) {
    if (!event.relatedTarget || !panel.contains(event.relatedTarget)) hideTip();
  });
  panel.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      touchActive = false;
      window.clearTimeout(touchTimer);
      hideTip();
    }
  });

  function svgDocument() {
    const clone = svg.cloneNode(true);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", "1520");
    clone.setAttribute("height", "880");
    const dark = document.documentElement.dataset.theme === "dark";
    const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
    const font = getComputedStyle(panel).fontFamily;
    style.textContent = ".er-bg{fill:" + (dark ? "#111c2e" : "#f7fbfe") + "}.er-ink{fill:" + (dark ? "#e5edf8" : "#13233a") +
      "}.er-label,.er-result-label{fill:" + (dark ? "#b9d2e2" : "#527084") + "}.er-value-text,.er-result-text{fill:" +
      (dark ? "#e5edf8" : "#13233a") + "}.er-card-bg{fill:" + (dark ? "#172b3d" : "#ffffff") + ";stroke:" +
      (dark ? "#58d9ff" : "#116f9f") + ";stroke-width:2.5}.er-secondary-card .er-card-bg{fill:" + (dark ? "#18384c" : "#eaf6fb") +
      ";stroke:" + (dark ? "#58d9ff" : "#1686b5") + "}.er-outline{fill:" + (dark ? "#172b3d" : "#ffffff") +
      ";stroke:" + (dark ? "#58d9ff" : "#116f9f") + ";stroke-width:4;stroke-linecap:round;stroke-linejoin:round}.er-primary-fill{fill:" + (dark ? "#58d9ff" : "#116f9f") +
      "}.er-secondary-fill{fill:" + (dark ? "#1c4e68" : "#d9f0f7") + ";stroke:" + (dark ? "#58d9ff" : "#1686b5") +
      "}.er-flow-line,.er-energy-line,.er-primary-stroke{fill:none;stroke:" + (dark ? "#58d9ff" : "#1686b5") +
      ";stroke-width:4;stroke-linecap:round;stroke-linejoin:round}.er-cable,.er-shaft{fill:none;stroke:" +
      (dark ? "#58d9ff" : "#116f9f") + ";stroke-width:12;stroke-linecap:round}.er-gear{fill:" +
      (dark ? "#18384c" : "#eaf6fb") + ";stroke:" + (dark ? "#58d9ff" : "#116f9f") +
      ";stroke-width:8}.er-gear-small{stroke:" + (dark ? "#58d9ff" : "#1686b5") + "}.er-gear-tooth{fill:none;stroke:" +
      (dark ? "#58d9ff" : "#1686b5") + ";stroke-width:9;stroke-linecap:round}.er-panel{fill:" +
      (dark ? "#18384c" : "#eaf6fb") + ";stroke:" + (dark ? "#58d9ff" : "#116f9f") +
      ";stroke-width:3}.er-panel-grid{fill:none;stroke:" + (dark ? "#58d9ff" : "#1686b5") +
      ";stroke-width:2}.er-sun{fill:#f5c95c;stroke:#d89d22;stroke-width:3}.er-sun-ray{fill:none;stroke:#e4ad32;stroke-width:4;stroke-linecap:round}.er-divider{stroke:" +
      (dark ? "#315168" : "#d5e5ed") + ";stroke-width:2}.er-result-bg{fill:" + (dark ? "#17364a" : "#eaf6fb") +
      ";stroke:" + (dark ? "#58d9ff" : "#116f9f") + ";stroke-width:3}.er-arrow-tip{fill:" +
      (dark ? "#58d9ff" : "#1686b5") + "}.er-label,.er-result-label,.er-ink,.er-value-text,.er-result-text{font-family:" +
      font + "}.er-label,.er-result-label{font-weight:700}.er-value-text,.er-result-text{font-weight:700}";
    clone.insertBefore(style, clone.firstChild);
    return new XMLSerializer().serializeToString(clone);
  }
  panel.querySelector("[data-er-download]").addEventListener("click", function () {
    const url = URL.createObjectURL(new Blob([svgDocument()], { type: "image/svg+xml;charset=utf-8" }));
    const image = new Image();
    image.onload = function () {
      const canvas = document.createElement("canvas");
      canvas.width = 1520;
      canvas.height = 880;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = document.documentElement.dataset.theme === "dark" ? "#111c2e" : "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      const link = document.createElement("a");
      link.download = slug + "-diagram.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
    image.onerror = function () { URL.revokeObjectURL(url); };
    image.src = url;
  });
  panel.querySelector("[data-er-print]").addEventListener("click", function () {
    const win = window.open("", "_blank");
    if (!win) return;
    win.opener = null;
    const src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgDocument());
    win.document.write('<!doctype html><html><head><title>' + esc(config.title) +
      '</title><style>html,body{margin:0;width:100%;height:100%;display:grid;place-items:center}img{width:100%;max-height:100vh;object-fit:contain}</style></head><body><img alt="' +
      esc(config.title) + '" src="' + src + '"><script>window.onload=function(){window.print()}<\/script></body></html>');
    win.document.close();
  });

  function success(textValue) {
    return !!textValue && !/^(enter\b|please\b|cannot\b|input error\b)/i.test(textValue);
  }
  function update() {
    const value = resultText();
    if (!success(value)) return;
    buildSVG({ output: value });
    panel.querySelector(".er-diagram-status").textContent = "Diagram reflects the latest successful calculation.";
    hideTip();
  }
  buildSVG(null);
  const observer = new MutationObserver(update);
  observer.observe(result, { childList: true, characterData: true, subtree: true });
})();
