// Audio starts only after explicitly tapping the loudspeaker.
let ac,
  gain,
  noise,
  active = false,
  steps = 0,
  lastBird = 0;
function hiss(filter, freq, volume) {
  const source = ac.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  const eq = ac.createBiquadFilter();
  eq.type = filter;
  eq.frequency.value = freq;
  source.connect(eq);
  eq.connect(volume);
  volume.connect(gain);
  source.start();
  return source;
}
export async function toggleAudio() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    gain = ac.createGain();
    gain.gain.value = 0.58;
    gain.connect(ac.destination);
    noise = ac.createBuffer(1, 3 * ac.sampleRate, ac.sampleRate);
    const a = noise.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    const bg = ac.createGain();
    bg.gain.value = 0.052;
    hiss('lowpass', 740, bg);
  }
  active = !active;
  if (active) {
    await ac.resume();
    lastBird = ac.currentTime + 0.1;
  } else await ac.suspend();
  return active;
}
export function hush(pause) {
  if (active && ac) {
    if (pause) ac.suspend();
    else ac.resume();
  }
}
export function soundStep(travel) {
  if (!active || !ac) return;
  const t = ac.currentTime;
  steps += travel;
  if (steps > 0.8) {
    steps = 0;
    const vol = ac.createGain();
    vol.gain.setValueAtTime(0.001, t);
    vol.gain.exponentialRampToValueAtTime(0.46, t + 0.012);
    vol.gain.exponentialRampToValueAtTime(0.001, t + 0.159);
    const source = hiss('lowpass', 350 + 180 * Math.random(), vol);
    source.stop(t + 0.16);
    source.onended = () => {
      source.disconnect();
      vol.disconnect();
    };
  }
  if (t > lastBird) {
    lastBird = t + 2.7 + Math.random() * 6;
    const pitch = 1950 + 1400 * Math.random();
    for (let i = 0; i < 3; i++) {
      const ts = t + i * 0.18,
        tone = ac.createOscillator(),
        v = ac.createGain();
      tone.frequency.setValueAtTime(pitch * (1 + i * 0.045), ts);
      tone.frequency.exponentialRampToValueAtTime(pitch * 1.27, ts + 0.052);
      tone.frequency.exponentialRampToValueAtTime(pitch * 0.91, ts + 0.118);
      v.gain.setValueAtTime(0.0001, ts);
      v.gain.exponentialRampToValueAtTime(0.028, ts + 0.029);
      v.gain.exponentialRampToValueAtTime(0.0001, ts + 0.137);
      tone.connect(v);
      v.connect(gain);
      tone.start(ts);
      tone.stop(ts + 0.14);
    }
  }
}
