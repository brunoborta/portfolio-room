const INNER_RADIUS = 110;
const MARGIN = 16;

// Concentric rings of arrows, all pointing at `center` (contact-me.exe).
// Outer rings get more arrows so the spacing stays even; arrows that would
// fall off the desktop are dropped, which leaves the corners sparser.
export function arrowField(center, { rings, perRing, width, height }) {
  const outer = Math.hypot(width, height) / 2;
  const step = (outer - INNER_RADIUS) / Math.max(rings - 1, 1);
  const arrows = [];

  for (let ring = 0; ring < rings; ring++) {
    const radius = INNER_RADIUS + ring * step;
    const count = Math.round(perRing * (radius / INNER_RADIUS) ** 0.6);
    const offset = ring % 2 ? Math.PI / count : 0;
    for (let i = 0; i < count; i++) {
      const theta = offset + (i / count) * Math.PI * 2;
      const x = center.x + Math.cos(theta) * radius;
      const y = center.y + Math.sin(theta) * radius;
      if (x < MARGIN || x > width - MARGIN) continue;
      if (y < MARGIN || y > height - MARGIN) continue;
      arrows.push({ x, y, angle: Math.atan2(center.y - y, center.x - x) });
    }
  }
  return arrows;
}
