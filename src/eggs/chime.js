// The achievement sound: two quick rising notes, made on the spot, so
// there is no sound file to load. Silent where Web Audio is missing.
let context;

export function chime() {
  const Context = window.AudioContext ?? window.webkitAudioContext;
  if (!Context) return;
  context ??= new Context();
  const start = context.currentTime;
  [
    [880, 0],
    [1318.5, 0.11],
  ].forEach(([frequency, delay]) => {
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.type = "triangle";
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.0001, start + delay);
    volume.gain.exponentialRampToValueAtTime(0.18, start + delay + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + delay + 0.45);
    tone.connect(volume).connect(context.destination);
    tone.start(start + delay);
    tone.stop(start + delay + 0.5);
  });
}
