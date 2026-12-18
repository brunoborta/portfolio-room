import { shapes } from "./iconShapes";

const Icon = ({ kind, size = 48 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {(shapes[kind] ?? shapes.text).map(([fill, x, y, w, h], i) => (
      <rect key={i} fill={fill} x={x} y={y} width={w} height={h} />
    ))}
  </svg>
);

export default Icon;
