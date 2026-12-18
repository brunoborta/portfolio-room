// The steam's puffs, kept outside the component so the React Compiler lint
// rules don't read the Math.random calls as impure render work.
export function createParticles(count) {
  const temp = [];
  for (let i = 0; i < count; i++) {
    temp.push({
      x: Math.random() * 0.3,
      y: 0,
      z: Math.random() * 0.3,
      scale: Math.random() * 0.5 + 0.1,
      speed: Math.random() * 0.01 + 0.005,
      opacity: Math.random() * 0.5 + 0.5,
      invisible: true,
      spawnDelay: i * 50, // Stagger spawn by 50ms per particle
      hasSpawned: false,
      active: false,
    });
  }
  return temp;
}

// Advances the puffs one frame. While on, each puff starts after its delay
// (elapsedMs since turning on) and loops back down when it reaches the top.
// Once off, no puff starts again: the ones in the air rise out and hide.
export function stepSteam(particles, isOn, elapsedMs) {
  for (const particle of particles) {
    if (isOn && !particle.hasSpawned && elapsedMs > particle.spawnDelay) {
      particle.hasSpawned = true;
      particle.active = true;
      particle.invisible = false;
    }
    if (!isOn) particle.hasSpawned = false;

    if (particle.active) {
      particle.y += particle.speed;
      if (particle.y > 1.2) {
        particle.y = 0;
        if (!isOn) {
          particle.invisible = true;
          particle.active = false;
        }
      }
    }
  }
}
