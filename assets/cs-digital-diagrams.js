(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const ids = {
    "ascii-unicode-converter": ["auMode", "auInput", "toolResult"],
    "binary-fraction-converter": ["bfMode", "bfValue", "bfPrecision", "toolResult"],
    "bitwise-and-calculator": ["v0", "v1", "calcResult"],
    "data-transfer-speed-calculator": ["v0", "v1", "calcResult"],
    "download-time-calculator": ["v0", "v1", "calcResult"],
    "ieee-754-converter": ["ieeeMode", "ieeeValue", "toolResult"],
    "ipv4-cidr-host-count-calculator": ["v0", "calcResult"],
    "number-system-converter": ["nsValue", "nsSecond", "nsFrom", "nsTo", "nsOperation", "toolResult"],
    "subnet-mask-from-prefix-calculator": ["v0", "calcResult"],
    "twos-complement-converter": ["tcValue", "tcBits", "toolResult"]
  };
  const titles = {
    "ascii-unicode-converter": ["Character to code point", "See how a character maps to Unicode and numeric forms."],
    "binary-fraction-converter": ["Binary fraction map", "Follow each binary place value through the selected conversion."],
    "bitwise-and-calculator": ["Bitwise AND", "Compare two integer inputs and the committed AND result."],
    "data-transfer-speed-calculator": ["Data rate path", "Connect transferred data and elapsed time to the calculated rate."],
    "download-time-calculator": ["Download time path", "See the file size and connection speed behind the time estimate."],
    "ieee-754-converter": ["Float32 bit fields", "Inspect the sign, exponent and fraction fields of this 32-bit value."],
    "ipv4-cidr-host-count-calculator": ["IPv4 address space", "See how a CIDR prefix divides network and host bits."],
    "number-system-converter": ["Number base path", "Trace the selected input through the requested base or operation."],
    "subnet-mask-from-prefix-calculator": ["Subnet mask map", "Read the prefix as four octets of mask bits."],
    "twos-complement-converter": ["Signed integer bits", "See the fixed-width pattern and its sign bit."]
  };
  const key = location.pathname.split("/").pop().replace(/\.html$/i, "");
  if (!ids[key]) return;

  const output = document.getElementById(ids[key][ids[key].length - 1]);
  const calculator = output && output.closest(".calculator");
  const mountHost = calculator && calculator.querySelector("[data-csdd-mount]");
  if (!calculator || !output || !mountHost) return;

  const mount = document.createElement("section");
  mount.className = "csdd-panel";
  mount.setAttribute("aria-labelledby", "csdd-title");
  mount.innerHTML =
    '<header class="csdd-header"><div><h3 id="csdd-title"></h3><p></p></div>' +
    '<div class="csdd-actions" aria-label="Diagram actions">' +
    '<button type="button" data-csdd-download aria-label="Download diagram as PNG" title="Download PNG"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0 5-5m-5 5-5-5M5 17v3h14v-3"/></svg></button>' +
    '<button type="button" data-csdd-print aria-label="Print diagram" title="Print diagram"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8V3h10v5M6 17H4V9h16v8h-2M7 14h10v7H7zM17 11h.01"/></svg></button>' +
    '</div></header><div class="csdd-artwork"><svg class="csdd-svg" viewBox="0 0 960 360" role="img" aria-labelledby="csdd-svg-title csdd-svg-desc"></svg>' +
    '<div class="csdd-mobile-view" aria-label="Diagram details for narrow screens"></div>' +
    '<div class="csdd-tooltip" role="tooltip" hidden><span></span><i aria-hidden="true"></i></div></div>' +
    '<p class="csdd-status" aria-live="polite">Enter values and select Calculate to update this diagram.</p>';
  mountHost.appendChild(mount);

  const title = titles[key][0];
  const subtitle = titles[key][1];
  mount.querySelector(".csdd-header h3").textContent = title;
  mount.querySelector(".csdd-header p").textContent = subtitle;
  const svg = mount.querySelector(".csdd-svg");
  const artwork = mount.querySelector(".csdd-artwork");
  const tooltip = mount.querySelector(".csdd-tooltip");
  const tooltipText = tooltip.querySelector("span");
  let committed = false;
  let touchTooltipOpen = false;
  let touchTooltipTimer = 0;

  function escape(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function short(value, max) {
    const text = String(value == null || value === "" ? "—" : value).replace(/\s+/g, " ").trim();
    return text.length > max ? text.slice(0, max - 1) + "…" : text;
  }
  function fieldValue(id) {
    const node = document.getElementById(id);
    return node ? String(node.value || "").trim() : "";
  }
  function numText(text, pattern, fallback) {
    const match = String(text || "").match(pattern);
    return match ? match[1] : fallback;
  }
  function text(x, y, value, cls, size, anchor) {
    return '<text x="' + x + '" y="' + y + '" class="' + (cls || "csdd-ink") +
      '" font-size="' + (size || 32) + '" text-anchor="' + (anchor || "middle") + '">' +
      escape(value) + "</text>";
  }
  function node(x, y, w, h, label, shown, exact, tone) {
    const interactive = committed && exact != null && exact !== "";
    const description = label + ": " + String(exact == null || exact === "" ? "not calculated" : exact);
    const valueLimit = w < 280 ? 15 : w < 400 ? 22 : 36;
    const valueSize = w < 280 ? 24 : w < 400 ? 28 : 31;
    return '<g class="csdd-node' + (interactive ? " csdd-value" : "") + '" ' +
      (interactive ? 'tabindex="0" role="button" aria-label="' + escape(description) +
        '" data-csdd-value="' + escape(description) + '"' : "") + '>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h +
      '" rx="20" class="csdd-node-bg ' + (tone || "") + '"/>' +
      text(x + w / 2, y + h * 0.39, label, "csdd-label", 23) +
      text(x + w / 2, y + h * 0.73, short(shown, valueLimit), "csdd-value-text", valueSize) + "</g>";
  }
  function arrow(x1, y1, x2, y2) {
    return '<path d="M' + x1 + " " + y1 + " H" + x2 +
      '" class="csdd-arrow" marker-end="url(#csdd-arrowhead)"/>';
  }
  function bitCells(value, x, y, width, cellH, focus, maxBits) {
    const bits = String(value || "");
    if (!bits || bits === "—") return text(x + width / 2, y + cellH / 2 + 8, "Calculate to reveal bit values", "csdd-muted", 23);
    const max = maxBits || 24;
    let display = bits;
    if (bits.length > max) display = bits.slice(0, Math.floor(max / 2)) + "…" + bits.slice(-Math.ceil(max / 2));
    const chars = Array.from(display);
    const gap = 4, cellW = Math.min(38, (width - gap * (chars.length - 1)) / chars.length);
    const total = chars.length * cellW + (chars.length - 1) * gap;
    const start = x + (width - total) / 2;
    return chars.map(function (bit, index) {
      if (bit === "…") return text(start + index * (cellW + gap) + cellW / 2, y + cellH / 2 + 8, "…", "csdd-muted", 24);
      const exact = focus ? focus + " · displayed bit " + bit : "Bit value: " + bit;
      const interactive = committed;
      return '<g class="' + (interactive ? "csdd-value " : "") + 'csdd-bit" ' +
        (interactive ? 'tabindex="0" role="button" aria-label="' + escape(exact) +
          '" data-csdd-value="' + escape(exact) + '"' : "") + '>' +
        '<rect x="' + (start + index * (cellW + gap)) + '" y="' + y + '" width="' + cellW +
        '" height="' + cellH + '" rx="7" class="' + (bit === "1" ? "csdd-bit-one" : "csdd-bit-zero") + '"/>' +
        text(start + index * (cellW + gap) + cellW / 2, y + cellH / 2 + 8, bit, "csdd-bit-text", Math.min(21, cellW * .68)) +
        "</g>";
    }).join("");
  }
  function startSvg(description) {
    svg.innerHTML = '<title id="csdd-svg-title">' + escape(title) + '</title><desc id="csdd-svg-desc">' +
      escape(description) + '</desc><defs><marker id="csdd-arrowhead" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" class="csdd-arrow-tip"/></marker></defs>' +
      '<rect class="csdd-bg" x="0" y="0" width="960" height="360" rx="22"/>';
  }
  function finishSvg(markup) {
    svg.insertAdjacentHTML("beforeend", markup);
  }
  function mobileSteps(snapshot) {
    const ready = !!snapshot;
    const waiting = "Calculate to reveal";
    const outputText = ready ? snapshot.output : waiting;
    let rows = [];
    if (key === "ascii-unicode-converter") {
      rows = [["Input text / code points", ready ? fieldValue("auInput") : waiting],
        ["Conversion mode", fieldValue("auMode") || "—"], ["Unicode output", outputText]];
    } else if (key === "binary-fraction-converter") {
      rows = [["Input value", ready ? fieldValue("bfValue") : waiting],
        ["Fractional-bit precision", fieldValue("bfPrecision") ? fieldValue("bfPrecision") + " bits" : "—"],
        ["Converted value", outputText]];
    } else if (key === "ieee-754-converter") {
      rows = [["Input value", ready ? fieldValue("ieeeValue") : waiting],
        ["Sign bit", ready ? numText(snapshot.output, /Sign bit:\s*([01])/, "—") : "1 bit"],
        ["Exponent", ready ? numText(snapshot.output, /Exponent bits:\s*([01]{8})/, "—") : "8 bits"],
        ["Fraction", ready ? short(numText(snapshot.output, /Fraction bits:\s*([01]{23})/, "—"), 26) : "23 bits"],
        ["Float32 output", outputText]];
    } else if (key === "number-system-converter") {
      rows = [["Input", ready ? fieldValue("nsValue") + " · base " + fieldValue("nsFrom") : waiting],
        ["Operation", fieldValue("nsOperation") || "convert"],
        ["Converted result", outputText]];
      if (fieldValue("nsOperation") !== "convert" && fieldValue("nsSecond")) rows.splice(1, 0, ["Second input", ready ? fieldValue("nsSecond") : waiting]);
    } else if (key === "twos-complement-converter") {
      rows = [["Signed value", ready ? fieldValue("tcValue") : waiting],
        ["Bit width", fieldValue("tcBits") ? fieldValue("tcBits") + " bits" : "—"],
        ["Bit pattern and hex", outputText]];
    } else if (key === "bitwise-and-calculator") {
      rows = [["Integer A", ready ? fieldValue("v0") : waiting], ["Operation", "AND"],
        ["Integer B", ready ? fieldValue("v1") : waiting], ["Result", outputText]];
    } else if (key === "data-transfer-speed-calculator") {
      rows = [["Transferred data", ready ? fieldValue("v0") + " MB" : waiting],
        ["Elapsed time", ready ? fieldValue("v1") + " seconds" : waiting], ["Calculated rate", outputText]];
    } else if (key === "download-time-calculator") {
      rows = [["File size", ready ? fieldValue("v0") + " MB" : waiting],
        ["Connection speed", ready ? fieldValue("v1") + " Mbps" : waiting], ["Estimated time", outputText]];
    } else if (key === "ipv4-cidr-host-count-calculator") {
      rows = [["CIDR prefix", ready ? "/" + fieldValue("v0") : waiting],
        ["Address size", "32 IPv4 bits"], ["Usable hosts", outputText]];
    } else {
      const mask = ready ? numText(outputText, /Result:\s*([0-9.]+)/, "") : "";
      const effectivePrefix = mask ? mask.split(".").map(function (part) {
        return Number(part).toString(2).padStart(8, "0");
      }).join("").match(/^1*/)[0].length : null;
      rows = [["Effective prefix", effectivePrefix == null ? waiting : "/" + effectivePrefix],
        ["Mask layout", "Network bits → host bits"], ["Dotted-decimal mask", outputText]];
    }
    mount.querySelector(".csdd-mobile-view").innerHTML = '<ol class="csdd-mobile-steps">' +
      rows.map(function (row) {
        const exact = row[0] + ": " + row[1];
        return '<li class="csdd-mobile-step"><span>' + escape(row[0]) +
          '</span><strong' + (ready ? ' class="csdd-value" tabindex="0" role="button" aria-label="' +
          escape(exact) + '" data-csdd-value="' + escape(exact) + '"' : "") + '>' +
          escape(short(row[1], 84)) + "</strong></li>";
      }).join("") + "</ol>";
  }
  function render(snapshot) {
    committed = !!snapshot;
    const result = snapshot ? snapshot.output : "";
    const hold = snapshot ? "" : "—";
    let body = "";
    let desc = title + ". Values appear after a successful Calculate action.";
    if (key === "ascii-unicode-converter") {
      const mode = fieldValue("auMode");
      const raw = snapshot ? fieldValue("auInput") : "";
      const transformed = snapshot ? short(result, 54) : hold;
      desc = "A character or code-point input flows to the current Unicode conversion output.";
      body = node(35, 100, 235, 130, mode === "codesToText" ? "CODE POINTS" : "CHARACTER", short(raw, 24) || hold, raw, "csdd-node-a") +
        arrow(280, 165, 365, 165) +
        '<circle cx="480" cy="165" r="66" class="csdd-orbit"/>' +
        text(480, 157, "U+", "csdd-primary-text", 34) +
        text(480, 192, "CODE POINT", "csdd-muted", 15) +
        arrow(594, 165, 679, 165) +
        node(690, 100, 235, 130, mode === "codesToText" ? "TEXT OUTPUT" : "UNICODE OUTPUT", transformed, result, "csdd-node-b");
      body += text(480, 290, snapshot ? "Committed conversion" : "Select Calculate to show the conversion", "csdd-muted", 22);
    } else if (key === "binary-fraction-converter") {
      const mode = fieldValue("bfMode");
      const raw = snapshot ? fieldValue("bfValue") : "";
      const binary = snapshot ? (mode === "toDecimal" ? raw : numText(result, /Binary approximation:\s*([^\n]+)/, hold)) : hold;
      const decimal = snapshot ? (mode === "toDecimal" ? numText(result, /Decimal value:\s*([^\n]+)/, hold) : raw) : hold;
      body = text(480, 65, mode === "toDecimal" ? "BINARY PLACE VALUES" : "FRACTIONAL-BIT APPROXIMATION", "csdd-label", 24);
      body += '<rect x="90" y="95" width="780" height="104" rx="18" class="csdd-track"/>';
      body += bitCells(binary, 115, 113, 730, 60, "Binary pattern", 18);
      body += arrow(310, 235, 650, 235);
      body += node(250, 255, 460, 78, "DECIMAL VALUE", decimal, snapshot ? result : "", "csdd-node-b");
      if (snapshot && /\u2026/.test(binary)) body += text(480, 330, "Ellipsis marks the selected precision limit.", "csdd-muted", 17);
      desc = "Binary digits are shown as a bit row; the committed conversion value is displayed below.";
    } else if (key === "ieee-754-converter") {
      const bits = snapshot ? numText(result, /32-bit binary:\s*([01]{32})/, hold) : hold;
      const sign = snapshot ? numText(result, /Sign bit:\s*([01])/, "—") : "—";
      const exp = snapshot ? numText(result, /Exponent bits:\s*([01]{8})/, "—") : "—";
      const fraction = snapshot ? numText(result, /Fraction bits:\s*([01]{23})/, "—") : "—";
      body = '<rect x="32" y="72" width="88" height="112" rx="15" class="csdd-field-sign"/>' +
        '<rect x="132" y="72" width="292" height="112" rx="15" class="csdd-field-exp"/>' +
        '<rect x="436" y="72" width="492" height="112" rx="15" class="csdd-field-frac"/>' +
        text(76, 103, "SIGN", "csdd-label csdd-field-label", 18) + text(76, 151, sign, "csdd-value-text csdd-field-value", 35) +
        text(278, 103, "EXPONENT · 8 BITS", "csdd-label csdd-field-label", 20) + text(278, 151, short(exp, 12), "csdd-value-text csdd-field-value", 30) +
        text(682, 103, "FRACTION · 23 BITS", "csdd-label", 20) + text(682, 151, short(fraction, 26), "csdd-value-text", 26) +
        node(220, 220, 520, 78, "HEX BIT PATTERN", snapshot ? numText(result, /Hexadecimal:\s*(0x[0-9A-F]+)/i, hold) : hold,
          snapshot ? result : "", "csdd-node-b");
      if (snapshot) body += '<g class="csdd-value" tabindex="0" role="button" aria-label="' + escape("32-bit binary: " + bits) +
        '" data-csdd-value="' + escape("32-bit binary: " + bits) + '">' +
        text(480, 333, short(bits, 40), "csdd-muted", 18) + "</g>";
      desc = "The 32-bit IEEE 754 Float32 layout separates one sign bit, eight exponent bits and 23 fraction bits.";
    } else if (key === "number-system-converter") {
      const from = fieldValue("nsFrom") || "input base";
      const to = fieldValue("nsTo") || "output base";
      const op = fieldValue("nsOperation") || "convert";
      const a = snapshot ? fieldValue("nsValue") : "";
      const b = snapshot && op !== "convert" ? fieldValue("nsSecond") : "";
      const outputValue = snapshot ? numText(result, /Result in base \d+:\s*([^\n]+)/, hold) : hold;
      body = node(38, 105, 250, 126, "BASE " + from, short(a, 23) || hold, a, "csdd-node-a") +
        arrow(300, 168, 398, 168) +
        '<circle cx="480" cy="168" r="62" class="csdd-orbit"/>' +
        text(480, 160, op === "convert" ? "↔" : op === "add" ? "+" : op === "subtract" ? "−" : "×", "csdd-primary-text", 46) +
        text(480, 194, op.toUpperCase(), "csdd-muted", 16) +
        arrow(562, 168, 660, 168) +
        node(672, 105, 250, 126, "BASE " + to, outputValue, snapshot ? result : "", "csdd-node-b");
      if (b) body += node(354, 252, 252, 78, "SECOND INPUT", short(b, 24), b, "csdd-node-a");
      desc = "The selected input base and operation connect to the displayed output base.";
    } else if (key === "twos-complement-converter") {
      const bits = snapshot ? numText(result, /\d+-bit binary:\s*([01]+)/, hold) : hold;
      const width = fieldValue("tcBits") || "bit width";
      const hex = snapshot ? numText(result, /Hexadecimal:\s*(0x[0-9A-F]+)/i, hold) : hold;
      body = text(480, 55, width + "-BIT TWO’S COMPLEMENT", "csdd-label", 23);
      body += bitCells(bits, 50, 88, 860, 68, "Two's-complement bit pattern", 24);
      body += text(64, 205, "SIGN BIT", "csdd-muted", 17, "start");
      body += '<path d="M74 180 V192 H141 V180" class="csdd-bracket"/>';
      body += node(90, 235, 350, 90, "SIGNED DECIMAL", snapshot ? fieldValue("tcValue") : hold,
        snapshot ? fieldValue("tcValue") : "", "csdd-node-a");
      body += node(520, 235, 350, 90, "HEX REPRESENTATION", hex, snapshot ? result : "", "csdd-node-b");
      desc = "A fixed-width signed integer is shown with its binary pattern, sign bit and hexadecimal form.";
    } else if (key === "bitwise-and-calculator") {
      const a = snapshot ? fieldValue("v0") : "";
      const b = snapshot ? fieldValue("v1") : "";
      const out = snapshot ? numText(result, /Result:\s*([^\n]+)/, hold) : hold;
      body = node(48, 85, 235, 118, "INTEGER A", a || hold, a, "csdd-node-a") +
        text(480, 152, "&", "csdd-primary-text", 56) +
        node(677, 85, 235, 118, "INTEGER B", b || hold, b, "csdd-node-a") +
        arrow(285, 225, 675, 225) +
        node(270, 244, 420, 86, "BITWISE RESULT", out, snapshot ? result : "", "csdd-node-b");
      desc = "Two integer operands feed a bitwise AND operation, followed by its displayed result.";
    } else if (key === "data-transfer-speed-calculator") {
      const amount = snapshot ? fieldValue("v0") : "";
      const seconds = snapshot ? fieldValue("v1") : "";
      const rate = snapshot ? numText(result, /Result:\s*([^\n]+)/, hold) : hold;
      body = node(45, 105, 245, 128, "TRANSFERRED DATA", amount ? amount + " MB" : hold, amount + " MB", "csdd-node-a") +
        arrow(303, 169, 382, 169) +
        '<circle cx="480" cy="169" r="61" class="csdd-orbit"/>' +
        text(480, 160, "÷", "csdd-primary-text", 48) +
        text(480, 194, "ELAPSED TIME", "csdd-muted", 16) +
        arrow(578, 169, 657, 169) +
        node(670, 105, 245, 128, "DATA RATE", rate || hold, snapshot ? result : "", "csdd-node-b") +
        node(345, 255, 270, 68, "ELAPSED", seconds ? seconds + " s" : hold, seconds + " seconds", "");
      desc = "Transferred megabytes and elapsed seconds lead to the calculated megabits-per-second rate.";
    } else if (key === "download-time-calculator") {
      const size = snapshot ? fieldValue("v0") : "";
      const speed = snapshot ? fieldValue("v1") : "";
      const duration = snapshot ? numText(result, /Result:\s*([^\n]+)/, hold) : hold;
      body = node(48, 100, 248, 120, "FILE SIZE", size ? size + " MB" : hold, size + " MB", "csdd-node-a") +
        arrow(306, 160, 390, 160) +
        '<circle cx="480" cy="160" r="60" class="csdd-orbit"/>' +
        text(480, 153, "↗", "csdd-primary-text", 44) +
        text(480, 188, "TRANSFER", "csdd-muted", 16) +
        arrow(570, 160, 654, 160) +
        node(665, 100, 248, 120, "DOWNLOAD SPEED", speed ? speed + " Mbps" : hold, speed + " Mbps", "csdd-node-a") +
        node(245, 250, 470, 82, "ESTIMATED TIME", duration || hold, snapshot ? result : "", "csdd-node-b");
      desc = "The file size and connection speed connect to the estimated download duration.";
    } else if (key === "ipv4-cidr-host-count-calculator") {
      const raw = snapshot ? fieldValue("v0") : "";
      const hosts = snapshot ? numText(result, /Result:\s*([^\n]+)/, hold) : hold;
      const parsedPrefix = snapshot ? Number(raw) : NaN;
      const prefix = Number.isInteger(parsedPrefix) && parsedPrefix >= 0 && parsedPrefix <= 32 ? parsedPrefix : null;
      const x = 85, y = 112, cellW = 24, gap = 1;
      for (let i = 0; i < 32; i++) {
        const left = x + i * (cellW + gap);
        const isNetwork = prefix != null && i < prefix;
        const interactive = committed && prefix != null;
        body += '<g class="' + (interactive ? "csdd-value" : "") + '" ' +
          (interactive ? 'tabindex="0" role="button" aria-label="' + escape((isNetwork ? "Network" : "Host") + " bit " + (i + 1) + " of 32; CIDR /" + raw) +
            '" data-csdd-value="' + escape((isNetwork ? "Network" : "Host") + " bits for /" + raw + ": " + (isNetwork ? prefix : 32 - prefix) + " of 32") + '"' : "") + '>' +
          '<rect x="' + left + '" y="' + y + '" width="' + cellW + '" height="66" rx="4" class="' +
          (isNetwork ? "csdd-bit-one" : prefix == null ? "csdd-bit-zero" : "csdd-host-bit") + '"/></g>';
      }
      body += text(85, 88, "32-BIT IPV4 ADDRESS", "csdd-label", 22, "start");
      body += text(276, 221, prefix == null ? "NETWORK PREFIX" : "NETWORK /" + raw, "csdd-primary-text", 20, "middle");
      body += text(686, 221, prefix == null ? "HOST BITS" : "HOST BITS · " + (32 - prefix), "csdd-secondary-text", 20, "middle");
      body += node(204, 253, 552, 80, "USABLE HOSTS", hosts, snapshot ? result : "", "csdd-node-b");
      desc = "A 32-bit address bar divides into network-prefix and host bits, with the calculator's usable-host result below.";
    } else if (key === "subnet-mask-from-prefix-calculator") {
      const mask = snapshot ? numText(result, /Result:\s*([0-9.]+)/, "") : "";
      const octets = mask ? mask.split(".") : [];
      const effectivePrefix = octets.length === 4 ? octets.map(function (part) {
        return Number(part).toString(2).padStart(8, "0");
      }).join("").match(/^1*/)[0].length : null;
      const xPositions = [35, 270, 505, 740];
      for (let i = 0; i < 4; i++) {
        const octet = octets[i] || "—";
        const binary = octets[i] ? Number(octets[i]).toString(2).padStart(8, "0") : "────────";
        body += node(xPositions[i], 94, 185, 118, "OCTET " + (i + 1), octet, snapshot ? "Subnet mask: " + mask : "", i % 2 ? "csdd-node-b" : "csdd-node-a");
        body += text(xPositions[i] + 92, 250, binary, "csdd-muted", 19);
        if (i < 3) body += text(xPositions[i] + 215, 165, "·", "csdd-primary-text", 40);
      }
      body += text(480, 315, snapshot ? "Effective prefix /" + effectivePrefix + " → dotted-decimal mask" : "Calculate to reveal all 32 mask bits", "csdd-muted", 21);
      desc = "The dotted-decimal mask is displayed as four octets, with each octet's binary bits shown below.";
    }
    startSvg(desc);
    finishSvg(body);
    mobileSteps(snapshot);
    mount.dataset.ready = snapshot ? "true" : "false";
    mount.querySelector(".csdd-status").textContent = snapshot
      ? "Diagram reflects the latest successful calculation."
      : "Enter values and select Calculate to update this diagram.";
    hideTooltip();
  }

  function hideTooltip() {
    tooltip.hidden = true;
    mount.removeAttribute("data-tooltip-open");
    mount.removeAttribute("data-tooltip-below");
  }
  function showTooltip(target, clientX, clientY) {
    if (!target || !target.hasAttribute("data-csdd-value")) return;
    const rect = artwork.getBoundingClientRect();
    const x = Number.isFinite(clientX) ? clientX - rect.left : target.getBoundingClientRect().left + target.getBoundingClientRect().width / 2 - rect.left;
    const y = Number.isFinite(clientY) ? clientY - rect.top : target.getBoundingClientRect().top - rect.top;
    const width = artwork.clientWidth;
    const left = Math.max(10, Math.min(width - 250, x + 12));
    const above = y > 70;
    tooltipText.textContent = target.getAttribute("data-csdd-value");
    tooltip.style.left = left + "px";
    tooltip.style.top = Math.max(10, Math.min(artwork.clientHeight - 70, above ? y - 58 : y + 18)) + "px";
    tooltip.style.setProperty("--csdd-arrow-x", Math.max(12, Math.min(220, x - left)) + "px");
    mount.dataset.tooltipBelow = above ? "false" : "true";
    tooltip.hidden = false;
    mount.dataset.tooltipOpen = "true";
  }
  mount.addEventListener("pointerover", function (event) {
    const target = event.target.closest && event.target.closest("[data-csdd-value]");
    if (target) showTooltip(target, event.clientX, event.clientY);
  });
  mount.addEventListener("pointermove", function (event) {
    const target = event.target.closest && event.target.closest("[data-csdd-value]");
    if (target && !tooltip.hidden) showTooltip(target, event.clientX, event.clientY);
  });
  mount.addEventListener("pointerout", function (event) {
    if (event.relatedTarget && mount.contains(event.relatedTarget)) return;
    if (touchTooltipOpen) return;
    if (!mount.querySelector(":focus[data-csdd-value]")) hideTooltip();
  });
  mount.addEventListener("pointerdown", function (event) {
    if (event.pointerType !== "touch") return;
    const target = event.target.closest && event.target.closest("[data-csdd-value]");
    if (!target) return;
    touchTooltipOpen = true;
    showTooltip(target, event.clientX, event.clientY);
    window.clearTimeout(touchTooltipTimer);
    touchTooltipTimer = window.setTimeout(function () {
      touchTooltipOpen = false;
      if (!mount.querySelector(":focus[data-csdd-value]")) hideTooltip();
    }, 2800);
  });
  mount.addEventListener("focusin", function (event) {
    const target = event.target.closest && event.target.closest("[data-csdd-value]");
    if (target) showTooltip(target);
  });
  mount.addEventListener("focusout", function (event) {
    if (!event.relatedTarget || !mount.contains(event.relatedTarget)) hideTooltip();
  });
  mount.addEventListener("click", function (event) {
    const target = event.target.closest && event.target.closest("[data-csdd-value]");
    if (target) showTooltip(target);
  });
  mount.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      touchTooltipOpen = false;
      window.clearTimeout(touchTooltipTimer);
      hideTooltip();
    }
  });

  function standaloneSvg() {
    const clone = svg.cloneNode(true);
    clone.setAttribute("xmlns", NS);
    clone.setAttribute("width", "1920");
    clone.setAttribute("height", "720");
    clone.style.background = document.documentElement.dataset.theme === "dark" ? "#111c2e" : "#ffffff";
    const styles = document.createElementNS(NS, "style");
    const dark = document.documentElement.dataset.theme === "dark";
    const fontFamily = getComputedStyle(mount).fontFamily;
    styles.textContent = ".csdd-bg{fill:" + (dark ? "#111c2e" : "#f6fbff") + "}.csdd-ink{fill:" + (dark ? "#e5edf8" : "#13233a") +
      "}.csdd-label{fill:" + (dark ? "#b5cadc" : "#42647c") + "}.csdd-muted{fill:" + (dark ? "#b5cadc" : "#5c7488") +
      "}.csdd-node-bg{fill:" + (dark ? "#172b3d" : "#ffffff") + ";stroke:" + (dark ? "#58d9ff" : "#116f9f") +
      "}.csdd-node-b{fill:" + (dark ? "#173447" : "#eaf7fc") + ";stroke:" + (dark ? "#58d9ff" : "#1686b5") +
      "}.csdd-primary-text{fill:" + (dark ? "#58d9ff" : "#116f9f") + "}.csdd-secondary-text{fill:" + (dark ? "#58d9ff" : "#1686b5") +
      "}.csdd-arrow{stroke:" + (dark ? "#58d9ff" : "#1686b5") + ";fill:none;stroke-width:5}.csdd-arrow-tip{fill:" +
      (dark ? "#58d9ff" : "#1686b5") + "}.csdd-orbit{fill:" + (dark ? "#183449" : "#e4f6fb") + ";stroke:" +
      (dark ? "#58d9ff" : "#116f9f") + ";stroke-width:3}.csdd-track,.csdd-bit-zero{fill:" +
      (dark ? "#1a3144" : "#eaf2f7") + ";stroke:" + (dark ? "#38556a" : "#cbdbe5") +
      "}.csdd-bit-one,.csdd-field-sign{fill:" + (dark ? "#145d76" : "#116f9f") + (dark ? ";stroke:#58d9ff;stroke-width:2" : "") +
      "}.csdd-host-bit,.csdd-field-exp{fill:" + (dark ? "#1c4e68" : "#1686b5") + (dark ? ";stroke:#58d9ff;stroke-width:2" : "") +
      "}.csdd-field-frac{fill:" + (dark ? "#1c4057" : "#d9f0f7") +
      "}.csdd-bracket{fill:none;stroke:" + (dark ? "#58d9ff" : "#116f9f") +
      ";stroke-width:3}.csdd-bit-text,.csdd-value-text{fill:" + (dark ? "#eaf8ff" : "#13233a") +
      ";font-family:" + fontFamily + ";font-weight:700}.csdd-label,.csdd-muted,.csdd-primary-text,.csdd-secondary-text{font-family:" + fontFamily + ";font-weight:600}.csdd-field-label,.csdd-field-value{fill:#fff}";
    clone.insertBefore(styles, clone.firstChild);
    return new XMLSerializer().serializeToString(clone);
  }
  mount.querySelector("[data-csdd-download]").addEventListener("click", function () {
    const blobUrl = URL.createObjectURL(new Blob([standaloneSvg()], { type: "image/svg+xml;charset=utf-8" }));
    const image = new Image();
    image.onload = function () {
      const canvas = document.createElement("canvas");
      canvas.width = 1920;
      canvas.height = 720;
      const context = canvas.getContext("2d");
      context.fillStyle = document.documentElement.dataset.theme === "dark" ? "#111c2e" : "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(blobUrl);
      const link = document.createElement("a");
      link.download = key + "-diagram.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
    image.onerror = function () { URL.revokeObjectURL(blobUrl); };
    image.src = blobUrl;
  });
  mount.querySelector("[data-csdd-print]").addEventListener("click", function () {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.opener = null;
    const data = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(standaloneSvg());
    printWindow.document.write('<!doctype html><html><head><title>' + escape(title) +
      '</title><style>html,body{margin:0;width:100%;height:100%;display:grid;place-items:center}img{width:100%;max-height:100vh;object-fit:contain}@media print{img{width:100%}}</style></head><body><img alt="' +
      escape(title) + '" src="' + data + '"><script>window.onload=function(){window.print()}<\/script></body></html>');
    printWindow.document.close();
  });

  function isCommittedResult(value) {
    const textValue = String(value || "").trim();
    return textValue && !/^(enter\b|choose\b|please\b|cannot\b|input error\b)/i.test(textValue);
  }
  function updateFromResult() {
    const textValue = output.innerText || output.textContent || "";
    if (!isCommittedResult(textValue)) return;
    render({ output: textValue.trim() });
  }
  render(null);
  const observer = new MutationObserver(updateFromResult);
  observer.observe(output, { childList: true, characterData: true, subtree: true });
})();
