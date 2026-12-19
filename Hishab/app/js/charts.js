export function renderDonutChart(
  container,
  items,
  totalAmount,
  formatMoney,
  emptyLabel = 'No expense data',
  onCategorySelect = null
) {
  if (!items || items.length === 0 || totalAmount <= 0) {
    container.innerHTML = `<div class="chart-empty">${emptyLabel}</div>`;
    return;
  }

  const size = 220;
  const stroke = 30;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  const circles = items
    .map((item) => {
      const fraction = item.total / totalAmount;
      const dash = fraction * circumference;
      const seg = `
        <circle
          class="donut-slice"
          data-cat-id="${escapeHtml(item.categoryId)}"
          cx="${size / 2}"
          cy="${size / 2}"
          r="${radius}"
          fill="transparent"
          stroke="${item.color}"
          stroke-width="${stroke}"
          stroke-dasharray="${dash.toFixed(2)} ${(circumference - dash).toFixed(2)}"
          stroke-dashoffset="${(-offset).toFixed(2)}"
          transform="rotate(-90 ${size / 2} ${size / 2})"
          style="cursor:pointer; transition: opacity 0.15s;"
        >
          <title>${escapeHtml(item.categoryName)}: ${formatMoney(item.total)} (${item.percentage}%)</title>
        </circle>
      `;
      offset += dash;
      return seg;
    })
    .join('');

  const legend = items
    .slice(0, 7)
    .map(
      (item) => `
      <button type="button" class="legend-item legend-btn" data-cat-id="${escapeHtml(item.categoryId)}">
        <span class="legend-dot" style="background:${item.color}"></span>
        <span class="legend-name">${escapeHtml(item.icon)} ${escapeHtml(item.categoryName)}</span>
        <span class="legend-val">${item.percentage}%</span>
      </button>`
    )
    .join('');

  container.innerHTML = `
    <div class="donut-layout">
      <div class="donut-svg-wrap">
        <svg viewBox="0 0 ${size} ${size}" class="donut-svg" aria-label="Category breakdown chart">
          <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="transparent" stroke="var(--border)" stroke-width="${stroke}"/>
          ${circles}
        </svg>
        <div class="donut-center">
          <span class="donut-center-label">Total</span>
          <strong>${formatMoney(totalAmount)}</strong>
        </div>
      </div>
      <div class="legend-list">${legend}</div>
    </div>
  `;

  if (onCategorySelect) {
    container.querySelectorAll('[data-cat-id]').forEach((el) => {
      el.addEventListener('click', () => onCategorySelect(el.getAttribute('data-cat-id')));
    });
  }
}

export function renderMonthlyBarChart(container, monthlyTrend, formatMoney, emptyLabel = 'No monthly history yet') {
  if (!monthlyTrend || monthlyTrend.length === 0) {
    container.innerHTML = `<div class="chart-empty">${emptyLabel}</div>`;
    return;
  }

  const maxVal = Math.max(
    1,
    ...monthlyTrend.flatMap((m) => [m.income, m.expense])
  );

  const width = 520;
  const height = 220;
  const padBottom = 32;
  const padTop = 16;
  const chartHeight = height - padBottom - padTop;
  const groupWidth = width / monthlyTrend.length;
  const barWidth = Math.min(22, groupWidth * 0.28);

  const bars = monthlyTrend
    .map((m, i) => {
      const cx = i * groupWidth + groupWidth / 2;
      const incH = (m.income / maxVal) * chartHeight;
      const expH = (m.expense / maxVal) * chartHeight;
      const incY = padTop + chartHeight - incH;
      const expY = padTop + chartHeight - expH;
      const label = m.month;

      return `
        <g>
          <rect x="${(cx - barWidth - 3).toFixed(1)}" y="${incY.toFixed(1)}" width="${barWidth.toFixed(1)}" height="${incH.toFixed(1)}" rx="4" fill="#10b981">
            <title>${label} Income: ${formatMoney(m.income)}</title>
          </rect>
          <rect x="${(cx + 3).toFixed(1)}" y="${expY.toFixed(1)}" width="${barWidth.toFixed(1)}" height="${expH.toFixed(1)}" rx="4" fill="#f97316">
            <title>${label} Expense: ${formatMoney(m.expense)}</title>
          </rect>
          <text x="${cx.toFixed(1)}" y="${height - 10}" text-anchor="middle" class="bar-label">${label}</text>
        </g>
      `;
    })
    .join('');

  container.innerHTML = `
    <div class="bar-chart-wrap">
      <svg viewBox="0 0 ${width} ${height}" class="bar-svg" aria-label="Monthly cashflow chart">
        <line x1="8" y1="${padTop + chartHeight}" x2="${width - 8}" y2="${padTop + chartHeight}" stroke="var(--border)" stroke-width="1"/>
        ${bars}
      </svg>
      <div class="bar-legend">
        <span><i class="dot-inc"></i> Income</span>
        <span><i class="dot-exp"></i> Expense</span>
      </div>
    </div>
  `;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
