/* Tiny SVG helpers for the animated explainer clips.
   Every element can take {d: delay in seconds, a: animation class, c: shape class}.
   Animation classes (see css): pop, up, mv (from --fx/--fy), fall, fade, draw, blink. */
window.ART = (() => {
  const W = 640, H = 320;
  const st = o => `style="--d:${o.d || 0}s${o.fx != null ? `;--fx:${o.fx}px;--fy:${o.fy || 0}px` : ''}${o.s ? ';' + o.s : ''}"`;
  const lines = (s, x, y, size) => {
    const a = Array.isArray(s) ? s : [s];
    const lh = size * 1.25, y0 = y - (a.length - 1) * lh / 2;
    return a.map((l, i) => `<tspan x="${x}" y="${y0 + i * lh}">${l}</tspan>`).join('');
  };
  const txt = (x, y, s, o = {}) =>
    `<text class="a ${o.a || 'up'} ${o.c || 't'}" ${st(o)} x="${x}" y="${y}" font-size="${o.z || 16}" text-anchor="${o.al || 'middle'}" dominant-baseline="middle">${lines(s, x, y, o.z || 16)}</text>`;
  const box = (x, y, w, h, s, o = {}) =>
    `<g class="a ${o.a || 'pop'}" ${st(o)}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 10}" class="${o.c || 'bx'}"/>` +
    (s ? `<text class="${o.tc || 't'}" x="${x + w / 2}" y="${y + h / 2}" font-size="${o.z || 16}" text-anchor="middle" dominant-baseline="middle">${lines(s, x + w / 2, y + h / 2, o.z || 16)}</text>` : '') + '</g>';
  const arrow = (x1, y1, x2, y2, o = {}) =>
    `<line class="a draw ar ${o.c || ''}" ${st(o)} x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" pathLength="1" marker-end="url(#ah)"/>`;
  const code = (x, y, rows, o = {}) =>
    `<g class="a ${o.a || 'up'}" ${st(o)}><rect x="${x}" y="${y}" width="${o.w || 300}" height="${rows.length * 22 + 20}" rx="10" class="cd"/>` +
    rows.map((r, i) => `<text class="ct" x="${x + 14}" y="${y + 24 + i * 22}" font-size="14">${r}</text>`).join('') + '</g>';
  const svg = inner =>
    `<svg viewBox="0 0 ${W} ${H}" role="img" xmlns="http://www.w3.org/2000/svg"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs>${inner}</svg>`;
  return { txt, box, arrow, code, svg, W, H };
})();
