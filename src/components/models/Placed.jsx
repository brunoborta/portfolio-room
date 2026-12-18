// Moves its children so the point `center` (x, z) lands on (x, z), raises
// them by `y` and turns them `degrees` about it. The debug panel (#debug) uses it to try out where
// a model should stand; the values found go into the bake script, since the
// baked light and shadows don't move with the model.
export function Placed({ center, x, y = 0, z, degrees, children }) {
  return (
    <group position={[x, y, z]} rotation={[0, (degrees * Math.PI) / 180, 0]}>
      <group position={[-center.x, 0, -center.z]}>{children}</group>
    </group>
  );
}
