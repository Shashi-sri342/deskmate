window.DeskmateCharts = (() => {
  function renderSparkline(color = '#6324e6', points = [12, 18, 14, 22, 19, 28]) {
    const w = 88;
    const h = 26;
    const max = Math.max(...points);
    const min = Math.min(...points);
    const coords = points.map((v, i) => {
      const x = (i / (points.length - 1)) * w;
      const y = h - 4 - ((v - min) / (max - min || 1)) * (h - 8);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const d = `M ${coords.join(' L ')}`;
    const area = `${d} L ${w},${h} L 0,${h} Z`;
    return `
      <svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">
        <path d="${area}" fill="${color}" fill-opacity="0.14" />
        <path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    `;
  }

  function renderWeeklyBarChart(daysData) {
    const maxHours = 4;
    const chartH = 148;
    const barW = 30;
    const gap = 22;
    const padLeft = 28;
    const totalW = padLeft + daysData.length * (barW + gap);

    const gridLines = [0, 1, 2, 3, 4].map((h) => {
      const y = chartH - (h / maxHours) * (chartH - 22);
      return `
        <line x1="${padLeft - 6}" y1="${y}" x2="${totalW}" y2="${y}" stroke="#eef2f8" stroke-width="1" />
        <text x="2" y="${y + 4}" font-size="10.5" fill="#94a3b8" font-weight="600">${h}h</text>
      `;
    }).join('');

    const bars = daysData.map((d, idx) => {
      const barHeight = Math.max(8, (d.hours / maxHours) * (chartH - 22));
      const x = padLeft + idx * (barW + gap);
      const y = chartH - barHeight;
      return `
        <g class="chart-bar-group">
          <title>${d.day}: ${d.hours.toFixed(1)}h focused</title>
          <text x="${x + barW / 2}" y="${y - 6}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#475569">${d.hours.toFixed(1)}h</text>
          <rect x="${x}" y="${y}" width="${barW}" height="${barHeight}" rx="8" fill="url(#barPurpleGrad)" />
          <text x="${x + barW / 2}" y="${chartH + 17}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#64748b">${d.day}</text>
        </g>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 ${totalW + 8} ${chartH + 26}" width="100%" style="max-height:210px; display:block;">
        <defs>
          <linearGradient id="barPurpleGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6324e6" />
            <stop offset="100%" stop-color="#a78bfa" />
          </linearGradient>
        </defs>
        ${gridLines}
        ${bars}
      </svg>
    `;
  }

  function renderDonutChart(pct = 68) {
    const r = 46;
    const c = 2 * Math.PI * r;
    const focusDash = (pct / 100) * c;
    const breakDash = ((100 - pct) / 100) * c;
    return `
      <svg viewBox="0 0 120 120" width="126" height="126" style="flex-shrink:0;">
        <circle cx="60" cy="60" r="${r}" fill="none" stroke="#e2e8f0" stroke-width="14" />
        <circle cx="60" cy="60" r="${r}" fill="none" stroke="#6324e6" stroke-width="14"
          stroke-dasharray="${focusDash.toFixed(1)} ${c.toFixed(1)}"
          stroke-linecap="round"
          transform="rotate(-90 60 60)" />
        <circle cx="60" cy="60" r="${r}" fill="none" stroke="#38bdf8" stroke-width="14"
          stroke-dasharray="${(breakDash * 0.72).toFixed(1)} ${c.toFixed(1)}"
          stroke-dashoffset="-${(focusDash + 4).toFixed(1)}"
          stroke-linecap="round"
          transform="rotate(-90 60 60)" />
        <text x="60" y="57" text-anchor="middle" font-size="20" font-weight="800" fill="#0f172a">${pct}%</text>
        <text x="60" y="73" text-anchor="middle" font-size="10.5" font-weight="600" fill="#64748b">Goal Met</text>
      </svg>
    `;
  }

  function renderHeroStudentSvg() {
    return `
      <svg viewBox="0 0 210 130" width="100%" aria-hidden="true">
        <defs>
          <linearGradient id="laptopGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#8b5cf6" />
            <stop offset="100%" stop-color="#38bdf8" />
          </linearGradient>
        </defs>
        <!-- Glow behind student -->
        <circle cx="130" cy="65" r="54" fill="rgba(139,92,246,0.22)" />
        <!-- Sparks -->
        <line x1="184" y1="30" x2="195" y2="20" stroke="#c084fc" stroke-width="3" stroke-linecap="round" />
        <line x1="188" y1="42" x2="201" y2="39" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" />
        <!-- Chair -->
        <rect x="148" y="54" width="32" height="62" rx="10" fill="#1e293b" stroke="#475569" stroke-width="2" />
        <!-- Hoodie Torso -->
        <path d="M96 122 C96 86, 152 86, 154 122 Z" fill="#6d28d9" />
        <!-- Head & Hair -->
        <circle cx="122" cy="54" r="21" fill="#fde68a" />
        <path d="M100 50 C100 28, 142 26, 144 48 C134 39, 114 39, 100 50 Z" fill="#0f172a" />
        <!-- Headphones -->
        <path d="M101 52 A22 22 0 0 1 143 52" fill="none" stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round" />
        <rect x="96" y="47" width="8" height="16" rx="4" fill="#6324e6" stroke="#ffffff" stroke-width="1.5" />
        <rect x="140" y="47" width="8" height="16" rx="4" fill="#6324e6" stroke="#ffffff" stroke-width="1.5" />
        <!-- Laptop -->
        <polygon points="36,80 96,80 106,120 46,120" fill="url(#laptopGlow)" stroke="#e2e8f0" stroke-width="2" />
        <rect x="86" y="116" width="52" height="7" rx="3.5" fill="#94a3b8" />
        <!-- Focus screen dot -->
        <circle cx="71" cy="100" r="6" fill="#ffffff" opacity="0.35" />
      </svg>
    `;
  }

  return { renderSparkline, renderWeeklyBarChart, renderDonutChart, renderHeroStudentSvg };
})();
