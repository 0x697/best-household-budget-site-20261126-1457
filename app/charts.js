// Hearth — small canvas chart helpers. No libraries: two hand-drawn charts,
// a spending donut and a monthly income-vs-spending bar chart, both drawn
// from the same numbers the tables show.

export function drawDonut(canvas, slices) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = w / 2;
  const cy = h / 2;
  const outer = Math.min(w, h) / 2 - 6;
  const inner = outer * 0.62;
  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, Math.PI * 2);
    ctx.fillStyle = '#e5e0d3';
    ctx.fill();
    return;
  }
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  // Punch the hole and label the middle.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1f2a24';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`$${Math.round(total).toLocaleString('en-US')}`, cx, cy - 9);
  ctx.fillStyle = '#6b7280';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('spent in November', cx, cy + 13);
}

export function drawBars(canvas, months) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const pad = { left: 46, right: 10, top: 14, bottom: 26 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;
  const max = Math.max(...months.flatMap((m) => [m.income, m.spent])) * 1.08;

  // Gridlines + y labels.
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#8a8f88';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#e5e0d3';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const value = (max / 4) * i;
    const y = pad.top + plotH - (value / max) * plotH;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(w - pad.right, y);
    ctx.stroke();
    ctx.fillText(`$${Math.round(value / 1000)}k`, pad.left - 6, y);
  }

  const groupW = plotW / months.length;
  const barW = Math.min(26, (groupW - 18) / 2);
  months.forEach((m, i) => {
    const gx = pad.left + i * groupW + groupW / 2;
    const incomeH = (m.income / max) * plotH;
    const spentH = (m.spent / max) * plotH;
    ctx.fillStyle = '#2e7d5b';
    ctx.fillRect(gx - barW - 2, pad.top + plotH - incomeH, barW, incomeH);
    ctx.fillStyle = '#c65d3b';
    ctx.fillRect(gx + 2, pad.top + plotH - spentH, barW, spentH);
    ctx.fillStyle = '#1f2a24';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(m.label, gx, pad.top + plotH + 8);
  });

  // Legend.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2e7d5b';
  ctx.fillRect(pad.left, 2, 10, 10);
  ctx.fillStyle = '#1f2a24';
  ctx.fillText('Income', pad.left + 15, 7);
  ctx.fillStyle = '#c65d3b';
  ctx.fillRect(pad.left + 78, 2, 10, 10);
  ctx.fillStyle = '#1f2a24';
  ctx.fillText('Spending', pad.left + 93, 7);
}
