/* Original Point to Point drawing primitives. Canvas units follow the caller's layout. */
(() => {
  const colors = Object.freeze({
    navy: '#061d31', panel: '#0c2b42', paper: '#f3f6f7',
    ink: '#102b3b', muted: '#bdcfd5', cyan: '#65d1e3'
  });

  // Original 64-unit service glyphs: instrument, drone, sounding, plan discussion.
  const symbols = {
    land: 'M24 21h17v11H24z M28 21v-5h9v5 M20 34h25 M32 34v18 M30 34L17 54 M35 34l13 20 M37 25h7',
    aerial: 'M26 27h12v10H26z M26 28l-9-8 M38 28l9-8 M38 36l9 8 M26 36l-9 8 M10 19h14 M40 19h14 M10 45h14 M40 45h14 M30 37v6h5v-6',
    water: 'M9 25h36l-5 8H16z M18 25l3-8h12l5 8 M8 37q5-3 10 0t10 0t10 0t10 0t9 0 M31 41l-6 9 M34 41l7 9 M9 55l12-4 14 3 20-8',
    consultation: 'M9 13h26v19H21l-7 6v-6H9z M15 20h14 M15 25h9 M31 38l8-4 9 4 8-4v17l-8 4-9-4-8 4z M39 34v17 M48 38v17'
  };
  function icon(ctx, service, x, y, size, color = colors.cyan) {
    if (!Object.hasOwn(symbols, service)) throw new RangeError('Unknown survey service: ' + service);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 64, size / 64);
    ctx.lineWidth = 2.4;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.stroke(new Path2D(symbols[service]));
    ctx.restore();
  }

  // Constant drawing speed even when the boundary segments have different lengths.
  function trace(ctx, points, progress, color = colors.cyan, width = 5) {
    if (points.length < 2) return;
    const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
    let remaining = lengths.reduce((sum, length) => sum + length, 0) * Math.max(0, Math.min(1, progress));
    ctx.save();
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 0; i < lengths.length && remaining > 0; i++) {
      if (!lengths[i]) continue;
      const k = Math.min(1, remaining / lengths[i]);
      const [x, y] = points[i], [nextX, nextY] = points[i + 1];
      ctx.lineTo(x + (nextX - x) * k, y + (nextY - y) * k);
      remaining -= lengths[i];
    }
    ctx.stroke();
    ctx.restore();
  }
  window.P2P = Object.freeze({ colors, icon, trace });
})();
