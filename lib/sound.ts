let audio: AudioContext | undefined;

export function beep(freq: number, dur = 0.12) {
  audio ??= new AudioContext();
  const o = audio.createOscillator(), v = audio.createGain();
  o.frequency.value = freq;
  v.gain.setValueAtTime(0.1, audio.currentTime);
  v.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
  o.connect(v).connect(audio.destination);
  o.start();
  o.stop(audio.currentTime + dur);
}