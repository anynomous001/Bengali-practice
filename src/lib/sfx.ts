// Two tiny sounds for the kids' games: a short chime when right, a soft low note when wrong. Made with the browser's audio,
// so there is no file to load; if audio is not available the games simply stay quiet.
let ctx: AudioContext | null = null;
function tone(freqs: number[], dur: number, type: OscillatorType = "sine", gain = 0.16) {
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const t0 = ctx.currentTime;
    freqs.forEach((f, i) => {
      const o = ctx!.createOscillator(), g = ctx!.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + i * dur); g.gain.exponentialRampToValueAtTime(gain, t0 + i * dur + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + (i + 1) * dur);
      o.connect(g).connect(ctx!.destination); o.start(t0 + i * dur); o.stop(t0 + (i + 1) * dur + 0.02);
    });
  } catch { /* no sound available: the game still works */ }
}
export const chime = () => tone([660, 880, 1175], 0.11);
export const nope = () => tone([220, 180], 0.12, "triangle", 0.1);
